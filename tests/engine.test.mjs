// The app's logic, run in Node: calling-hours rules, holidays, the 24-hour cap, the
// do-not-call list, duplicate numbers, backup and restore, and the shift report.
// The page script is taken from app/index.html as it is and run against a stub DOM.
//   node --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appScript } from './app-script.mjs';

const START = 'render();\nsetInterval(';
const app = appScript();
if (!app.includes(START)) throw new Error('hook point not found in the app script');
// Hand the inner functions to the tests just before the app draws itself.
const src = app.replace(START, 'globalThis.__t={parseState:parseState,isHoliday:isHoliday,closedWhy:closedWhy,callState:callState,' +
  'capUntil:capUntil,addLead:addLead,RULES:RULES,STATES:STATES,zonesFor:zonesFor,ruleText:ruleText,callAttrs:callAttrs,dncOf:dncOf,' +
  'canDial:canDial,logCall:logCall,undoLast:undoLast,readBackup:readBackup,mergeBackup:mergeBackup,backupJson:backupJson,' +
  'lastShift:lastShift,shiftCounts:shiftCounts,shiftReport:shiftReport,getS:function(){return S;}};\n' + START);

const el = () => ({ innerHTML: '', textContent: '', value: '', setAttribute() {}, closest() { return null; } });
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
globalThis.document = { getElementById: el, addEventListener() {}, documentElement: el(), activeElement: el(), body: el() };
globalThis.window = globalThis;
const realSetInterval = globalThis.setInterval;
globalThis.setInterval = () => 0;
new Function(src)();
globalThis.setInterval = realSetInterval;
const t = globalThis.__t;

// Each check is computed now, in order (some change the app's state), and reported as a test.
function eq(name, got, want) {
  test(name, () => assert.deepEqual(got, want));
}
const U = (s) => Date.parse(s); // ISO with Z


// parseState
eq('parse "Austin TX"', t.parseState('14 Oak St, Austin TX'), 'TX');
eq('parse "Phoenix, AZ 85001"', t.parseState('1 Main, Phoenix, AZ 85001'), 'AZ');
eq('parse "Boise, Idaho" (no code)', t.parseState('2210 Juniper Ln, Boise Idaho'), '');
eq('parse "Hartford CT."', t.parseState('9 Elm, Hartford CT.'), 'CT');

// federal holidays 2026
eq('Thanksgiving 2026-11-26', t.isHoliday(2026, 11, 26), true);
eq('July 3 2026 (observed, Jul 4 is Sat)', t.isHoliday(2026, 7, 3), true);
eq('Memorial Day 2026-05-25', t.isHoliday(2026, 5, 25), true);
eq('Columbus 2026-10-12', t.isHoliday(2026, 10, 12), true);
eq('ordinary 2026-10-29', t.isHoliday(2026, 10, 29), false);
eq('Dec 31 2027 (New Year 2028 is Sat, observed Fri)', t.isHoliday(2027, 12, 31), true);

// real rules table
const L = (st, tz, tzSet, log) => ({ id: 'x' + Math.random(), st, tz, tzSet, log: log || [], status: 'new' });
eq('20 states in the rules table', Object.keys(t.RULES).length, 20);
eq('every rules state exists', Object.keys(t.RULES).every(k => t.STATES[k]), true);
// Pennsylvania (Act 47 of 2026): 9-19, no Sunday, holidays incl. Election Day + Good Friday + Flag Day
eq('PA Mon 18:30 EST open', t.closedWhy(U('2026-11-02T23:30:00Z'), L('PA', 'ET', false)), '');
eq('PA Mon 19:30 EST closed', t.closedWhy(U('2026-11-03T00:30:00Z'), L('PA', 'ET', false)), 'hours');
eq('PA Election Day 2026-11-03', t.closedWhy(U('2026-11-03T15:00:00Z'), L('PA', 'ET', false)), 'hol');
eq('PA Good Friday 2026-04-03', t.closedWhy(U('2026-04-03T15:00:00Z'), L('PA', 'ET', false)), 'hol');
eq('PA Sunday', t.closedWhy(U('2026-11-08T15:00:00Z'), L('PA', 'ET', false)), 'day');
// Mississippi: 8-20 Central *Standard* Time -> in summer 08:30 CDT is 07:30 CST
eq('MS July 08:30 CDT closed (07:30 CST)', t.closedWhy(U('2026-07-15T13:30:00Z'), L('MS', 'CT', false)), 'hours');
eq('MS July 09:30 CDT open', t.closedWhy(U('2026-07-15T14:30:00Z'), L('MS', 'CT', false)), '');
eq('MS December 08:30 CST open', t.closedWhy(U('2026-12-15T14:30:00Z'), L('MS', 'CT', false)), '');
// Utah Pioneer Day, Rhode Island Saturday 10-17, Louisiana Mardi Gras 2027 (Feb 9)
eq('UT Pioneer Day 2026-07-24', t.closedWhy(U('2026-07-24T18:00:00Z'), L('UT', 'MT', false)), 'hol');
eq('RI Sat 12:30 open', t.closedWhy(U('2026-10-31T16:30:00Z'), L('RI', 'ET', false)), '');
eq('RI Sat 17:30 closed', t.closedWhy(U('2026-10-31T21:30:00Z'), L('RI', 'ET', false)), 'hours');
eq('LA Mardi Gras 2027-02-09', t.closedWhy(U('2027-02-09T18:00:00Z'), L('LA', 'CT', false)), 'hol');
eq('Easter-based: 2027 Good Friday is Mar 26 (PA)', t.closedWhy(U('2027-03-26T15:00:00Z'), L('PA', 'ET', false)), 'hol');
eq('OR cap 3', t.RULES.OR.cap, 3);

// Arizona has no DST: 2026-07-15 15:30Z = 08:30 Phoenix, 09:30 Denver
eq('AZ lead at 08:30 Phoenix is open', t.closedWhy(U('2026-07-15T15:30:00Z'), L('AZ', 'AZ', false)), '');
eq('AZ lead at 07:30 Phoenix (08:30 Denver) is closed', t.closedWhy(U('2026-07-15T14:30:00Z'), L('AZ', 'AZ', false)), 'hours');
// Florida 8-20 ET, split ET/CT: 20:30 ET closed; 08:30 ET = 07:30 CT closed while state zones both checked
eq('FL 20:30 ET closed', t.closedWhy(U('2026-10-28T00:30:00Z'), L('FL', 'ET', false)), 'hours');
eq('FL 08:30 ET / 07:30 CT closed (split state, auto zone)', t.closedWhy(U('2026-10-28T12:30:00Z'), L('FL', 'ET', false)), 'hours');
eq('FL 08:30 ET open when ET chosen', t.closedWhy(U('2026-10-28T12:30:00Z'), L('FL', 'ET', true)), '');
// Texas Sunday 12-21: Sunday 2026-11-01 16:30Z = 10:30 CST closed; 18:30Z = 12:30 open
eq('TX Sunday 10:30 closed', t.closedWhy(U('2026-11-01T16:30:00Z'), L('TX', 'CT', true)), 'hours');
eq('TX Sunday 12:30 open', t.closedWhy(U('2026-11-01T18:30:00Z'), L('TX', 'CT', true)), '');
eq('MS Sunday banned', t.closedWhy(U('2026-11-01T18:30:00Z'), L('MS', 'CT', true)), 'day');
eq('AL Thanksgiving banned', t.closedWhy(U('2026-11-26T18:30:00Z'), L('AL', 'CT', true)), 'hol');
eq('AL Confederate Memorial Day 2026-04-27', t.closedWhy(U('2026-04-27T18:30:00Z'), L('AL', 'CT', true)), 'hol');
eq('No-state lead uses federal 8-21', t.closedWhy(U('2026-10-28T00:30:00Z'), L('', 'ET', true)), '');
eq('Federal floor applies even if state says 7-22', (t.RULES.ZZ = { wk: [7, 22] }, t.closedWhy(U('2026-10-28T11:30:00Z'), L('ZZ', 'ET', true))), 'hours');

// 24h cap: three calls in the last 24h blocks; until = oldest of those + 24h, then next open slot
const now = Date.now(), H = 3600000;
const capped = L('FL', 'ET', true, [{ t: now - 20 * H }, { t: now - 5 * H }, { t: now - 1 * H }]);
const cs = t.callState(capped);
eq('FL 3 calls in 24h -> cap', cs.why, 'cap');
eq('cap lifts no earlier than oldest+24h', cs.until >= now + 4 * H - 60000, true);
const notCapped = L('FL', 'ET', true, [{ t: now - 30 * H }, { t: now - 5 * H }, { t: now - 1 * H }]);
eq('FL 2 calls in 24h -> not capped', t.capUntil(notCapped), 0);

// addLead / migration behaviour
t.addLead('A', '1', '1 Main St, Phoenix AZ', '', '');
t.addLead('B', '2', '1 Main St, Tampa FL', 'CT', '');
t.addLead('C', '3', 'no state here', '', '');
const S = t.getS().leads.slice(-3).map(l => [l.st, l.tz, l.tzSet]);
eq('addLead AZ auto', S[0], ['AZ', 'AZ', false]);
eq('addLead FL with chosen CT', S[1], ['FL', 'CT', true]);
eq('addLead no state -> ET federal', S[2], ['', 'ET', true]);
eq('ruleText FL', t.ruleText(t.RULES.FL), '8:00–20:00 · max 3 calls per 24h');

// Call links: Dialpad app by default, phone app or dialpad.com link when chosen on this device
const st = t.getS().settings;
eq('dialer default Dialpad app', t.callAttrs('1-512-555-0100'), 'href="dialpad:+15125550100"');
st.dialer = 'tel';
eq('dialer phone app', t.callAttrs('(512) 555-0100'), 'href="tel:+15125550100"');
st.dialer = 'dpweb';
eq('dialer Dialpad link', t.callAttrs('512.555.0100'), 'href="https://dialpad.com/launch?phone=%2B15125550100" target="_blank" rel="noopener"');
delete st.dialer;

// Do-not-call list and duplicate numbers
const S0 = t.getS();
eq('do-not-call list exists after load', typeof S0.dnc, 'object');
eq('add a new number', t.addLead('Dana', '(512) 555-0111', '1 Elm St, Austin TX', '', ''), 'ok');
eq('same number in another format is a duplicate', t.addLead('Dana 2', '+1 512.555.0111', '', '', ''), 'dup');
const dana = S0.leads.find(l => l.name === 'Dana');
t.logCall(dana.id, 'dnc', '');
eq('do-not-call outcome adds the number to the list', !!t.dncOf('5125550111'), true);
t.undoLast();
eq('undo takes it off again', t.dncOf('5125550111'), null);
t.logCall(dana.id, 'dnc', '');
S0.leads = S0.leads.filter(l => l !== dana);
eq('deleted lead stays blocked when added again', t.addLead('Dana', '512-555-0111', '', '', ''), 'dnc');

// Backup and restore
const count = S0.leads.length;
const own = t.readBackup(t.backupJson());
eq('backup reads back', own && own.leads.length, count);
eq('merging your own backup changes nothing', t.mergeBackup(own), [0, 0, 0]);
eq('not JSON is rejected', t.readBackup('not json'), null);
eq('JSON without leads is rejected', t.readBackup('{"leads":"x"}'), null);
const evil = t.readBackup(JSON.stringify({ leads: [{ id: '"><img src=x onerror=alert(1)>', name: 'Eve', phone: '(212) 555-0199', tz: 'Mars/Base', status: 'hacked', log: [{ t: 1, out: 'zz' }, { t: 2, out: 'vm' }] }] }));
eq('restored id is rebuilt when unsafe', /^[\w-]+$/.test(evil.leads[0].id), true);
eq('restored unknown zone falls back to ET', evil.leads[0].tz, 'ET');
eq('restored unknown status falls back to last call', evil.leads[0].status, 'vm');
eq('restored log drops unknown outcomes', evil.leads[0].log.length, 1);
const a = S0.leads.find(l => l.name === 'A');
const newer = t.readBackup(JSON.stringify({ leads: [{ id: 'other-device', name: 'A', phone: '1', notes: 'from phone', status: 'int', log: [{ t: now, out: 'int' }] }] }));
eq('same phone from another device merges, not duplicates', t.mergeBackup(newer), [0, 1, 0]);
eq('newer call wins the status and notes, id kept', [a.status, a.notes, a.log.length, a.id !== 'other-device'], ['int', 'from phone', 1, true]);
const withDnc = t.readBackup(JSON.stringify({ leads: [{ name: 'Ray', phone: '(512) 555-0122', status: 'new', log: [] }], dnc: { '+15125550122': { t: now, name: 'Ray' } } }));
eq('restore brings its do-not-call numbers', t.mergeBackup(withDnc), [1, 0, 1]);
eq('restored lead on the do-not-call list cannot be dialed', t.canDial(S0.leads.find(l => l.name === 'Ray')), false);

// Shift: calls with no 6-hour break form one shift, even across midnight
const kept = S0.leads, T0 = Date.now();
const mk = (name, st, tz, q, offs) => ({ id: name, name, phone: '(512) 555-01' + name.length, st, tz, tzSet: true, status: offs[offs.length - 1][1], next: null, notes: '', q, log: offs.map(([h, out]) => ({ t: T0 - h * H, out, note: '' })) });
S0.leads = [
  mk('Night', 'TX', 'CT', { motiv: '', cond: '', ask: '$150,000', time: 'asap' }, [[30, 'na'], [11, 'na'], [7, 'int'], [1, 'won']]),
  mk('Vee', 'TX', 'CT', { motiv: '', cond: '', ask: '', time: '' }, [[9, 'vm'], [4, 'ni']]),
];
const sh = t.lastShift();
eq('shift starts after the last 6-hour break', [sh.calls.length, sh.live], [5, true]);
const sc = t.shiftCounts(sh.calls);
eq('shift counts', [sc.dials, sc.convs, sc.won, sc.int, sc.ni], [5, 3, 1, 1, 1]);
const rep = t.shiftReport();
eq('report lists totals against targets', rep.includes('Calls: 5 / 60') && rep.includes('Qualified: 1 / 2'), true);
eq('report lists the qualified lead, not the one who said no', rep.includes('- Night, (512) 555-015, TX · Qualified · $150,000') && !rep.includes('- Vee'), true);
S0.leads.forEach(l => l.log.forEach(e => { e.t -= 6 * H; }));
eq('six quiet hours end the shift', t.lastShift().live, false);
S0.leads = [];
eq('no calls, no report', t.shiftReport(), '');
S0.leads = kept;
