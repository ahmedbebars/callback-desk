import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { appScript } from './app-script.mjs';

const script = appScript().replace('render();\nsetInterval(', [
  'globalThis.csvTest={parseLeadCsv:parseLeadCsv,S:S,UI:UI,addLead:addLead,phoneKey:phoneKey,render:render,persist:persist};',
  'render();', 'setInterval(',
].join('\n'));

function desk() {
  const listeners = {};
  const elements = new Map();
  const reads = [];
  const writes = [];
  let stored = JSON.stringify({ v: 1, lang: 'en', settings: {}, leads: [], dnc: {} });
  let failWrites = false;
  const el = (id = '') => ({
    id, innerHTML: '', textContent: '', value: '', setAttribute() {}, closest() { return null; },
    focus() { document.activeElement = this; },
  });
  const document = {
    documentElement: el(), activeElement: el(), body: el(),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, el(id));
      return elements.get(id);
    },
    addEventListener(name, f) { listeners[name] = f; },
  };
  const context = {
    document,
    localStorage: {
      getItem: () => stored,
      setItem(key, value) {
        if (failWrites) throw new Error('fictional storage failure');
        stored = value;
        writes.push([key, value]);
      },
    },
    setInterval() {},
    setTimeout() {},
    FileReader: class {
      readAsText(file) { reads.push(() => { this.result = file.text; this.onload(); }); }
    },
  };
  context.window = context;
  vm.runInNewContext(script, context);
  const engine = context.csvTest;
  engine.UI.tab = 'leads';
  engine.render();
  const click = act => listeners.click({
    target: { closest: () => ({ getAttribute: key => key === 'data-act' ? act : null }) },
  });
  const change = (id, values = {}) => listeners.change({
    target: {
      id, hasAttribute: key => key === 'data-csv-column' && values.column !== undefined,
      getAttribute: () => String(values.column), ...values,
    },
  });
  function pick(text) { change('csv-file', { files: [{ text }] }); return reads.pop(); }
  function state() { return JSON.stringify(engine.S); }
  return {
    engine, click, change, pick, writes, state, stored: () => stored,
    focused: () => document.activeElement.id,
    setWriteFailure(value) { failWrites = value; },
    freezeIdInputs() { vm.runInContext('Date.now = () => 1700000000000; Math.random = () => 0.5;', context); },
    html: () => document.getElementById('app').innerHTML,
  };
}

const normalized = value => JSON.parse(JSON.stringify(value));

test('CSV accepts BOM, CRLF, quoted comma, doubled quote and newline', () => {
  const d = desk();
  const rows = d.engine.parseLeadCsv('\uFEFFName,Phone,Address\r\n"Casey ""Sample""","512-555-0101","1 Oak,\r\nAustin TX"\r\n');
  assert.deepEqual(normalized(rows), [
    ['Name', 'Phone', 'Address'], ['Casey "Sample"', '512-555-0101', '1 Oak,\r\nAustin TX'],
  ]);
});

test('CSV preview and cancellation do not persist or add anything', () => {
  const d = desk(), before = d.state();
  d.click('toggle-csv');
  d.pick('Casey Sample,512-555-0101,"1 Oak, Austin TX"')();
  assert.match(d.html(), /1 ready to add/);
  assert.equal(d.state(), before);
  assert.equal(d.writes.length, 0);
  d.click('toggle-csv');
  d.click('csv-confirm');
  assert.equal(d.engine.UI.csv, null);
  assert.equal(d.state(), before);
  assert.equal(d.writes.length, 0);
});

test('CSV maps headers, reconciles DNC and duplicates, and reports its replay', () => {
  const d = desk();
  d.engine.addLead('Existing Example', '512-555-0111', '', '', '');
  d.engine.addLead('Blocked Example', '512-555-0112', '', '', '');
  d.engine.S.dnc[d.engine.phoneKey('512-555-0112')] = { t: 0, name: 'Blocked Example' };
  const file = [
    '\uFEFFAddress,Time zone,Phone number,Lead name',
    '"1 Oak, Tampa FL",CT,512-555-0101,Casey Sample',
    ',,+1 512.555.0111,Existing Format',
    ',,+1 512.555.0112,Still Blocked',
    ',,(512) 555-0101,Repeated In File',
    ',,,Without a Number',
  ].join('\r\n');
  d.click('toggle-csv');
  d.pick(file)();
  assert.deepEqual(normalized(d.engine.UI.csv.columns), [3, 2, 0, 1]);
  assert.match(d.html(), /1 ready to add · 2 already listed · 1 do not call · 1 skipped/);
  assert.equal(d.writes.length, 0);
  d.click('csv-confirm');
  assert.equal(d.writes.length, 1);
  assert.match(d.html(), /1 added · 2 already listed · 1 do not call · 1 skipped/);
  assert.equal(d.engine.S.leads.length, 3);
  const lead = d.engine.S.leads.find(row => row.name === 'Casey Sample');
  assert.deepEqual([lead.address, lead.st, lead.tz, lead.tzSet], ['1 Oak, Tampa FL', 'FL', 'CT', true]);

  d.pick(file)();
  assert.match(d.html(), /0 ready to add · 3 already listed · 1 do not call · 1 skipped/);
  d.click('csv-confirm');
  assert.match(d.html(), /0 added · 3 already listed · 1 do not call · 1 skipped/);
  assert.equal(d.writes.length, 1);
});

test('CSV lets users change the column assignments and header flag', () => {
  const d = desk();
  d.click('toggle-csv');
  d.pick('Street,Display,Telephone,Zone\n"1 Oak, Phoenix AZ",Casey Sample,512-555-0101,AZ')();
  assert.equal(d.engine.UI.csv.header, false);
  d.change('csv-header', { checked: true });
  d.change('csv-col-0', { column: 0, value: '1' });
  d.change('csv-col-1', { column: 1, value: '1' });
  d.change('csv-col-2', { column: 2, value: '0' });
  d.change('csv-col-3', { column: 3, value: '3' });
  assert.match(d.html(), /Choose separate columns/);
  d.click('csv-confirm');
  assert.equal(d.writes.length, 0);
  d.change('csv-col-1', { column: 1, value: '2' });
  assert.match(d.html(), /1 ready to add/);
  d.click('csv-confirm');
  const lead = d.engine.S.leads[0];
  assert.deepEqual([lead.name, lead.phone, lead.st, lead.tz, lead.tzSet], ['Casey Sample', '512-555-0101', 'AZ', 'AZ', true]);
});

test('headerless CSV follows the address when no zone is provided', () => {
  const d = desk();
  d.click('toggle-csv');
  d.pick('Casey Sample,512-555-0101,"1 Oak, Phoenix AZ"')();
  assert.equal(d.engine.UI.csv.header, false);
  d.click('csv-confirm');
  const lead = d.engine.S.leads[0];
  assert.deepEqual([lead.st, lead.tz, lead.tzSet], ['AZ', 'AZ', false]);
});

test('CSV rejects malformed quotes without modifying the lead list', () => {
  const d = desk(), before = d.state();
  d.click('toggle-csv');
  for (const file of ['Name,Phone\n"unterminated', 'Bad"quote,512-555-0101', '"Extra"x,512-555-0101']) {
    d.pick(file)();
    assert.match(d.html(), /could not be read/);
    d.click('csv-confirm');
    assert.equal(d.state(), before);
    assert.equal(d.writes.length, 0);
  }
});

test('stale pending CSV reads cannot replace a newer preview or undo cancel', () => {
  const d = desk();
  d.click('toggle-csv');
  const stale = d.pick('Old Example,512-555-0101');
  d.pick('New Example,512-555-0102')();
  stale();
  assert.match(d.html(), /New Example/);
  assert.doesNotMatch(d.html(), /Old Example/);
  const cancelled = d.pick('Cancelled Example,512-555-0103');
  d.click('toggle-csv');
  cancelled();
  assert.equal(d.engine.UI.csv, null);
  assert.equal(d.writes.length, 0);
});

test('CSV confirmation rechecks a do-not-call change after preview', () => {
  const d = desk();
  d.click('toggle-csv');
  d.pick('Casey Sample,512-555-0101')();
  assert.match(d.html(), /1 ready to add/);
  d.engine.S.dnc[d.engine.phoneKey('512-555-0101')] = { t: 0, name: 'Blocked Example' };
  d.click('csv-confirm');
  assert.match(d.html(), /0 added · 0 already listed · 1 do not call · 0 skipped/);
  assert.equal(d.engine.S.leads.length, 0);
  assert.equal(d.writes.length, 0);
});

test('CSV preview escapes file contents and provides Arabic labels', () => {
  const d = desk();
  d.engine.S.lang = 'ar';
  d.click('toggle-csv');
  d.pick('الاسم,الرقم,العنوان\n<draft>,512-555-0101,Example TX')();
  assert.match(d.html(), /استيراد CSV/);
  assert.match(d.html(), /&lt;draft&gt;/);
  assert.doesNotMatch(d.html(), /<draft>/);
  assert.equal(d.engine.UI.csv.header, true);
});

test('failed CSV save rolls back only its new rows and can retry the same preview', () => {
  const d = desk();
  d.engine.addLead('Existing Example', '512-555-0111', '', '', '');
  d.engine.S.dnc[d.engine.phoneKey('512-555-0112')] = { t: 0, name: 'Blocked Example' };
  d.engine.persist();
  const before = d.state();
  d.click('toggle-csv');
  d.pick('Phone,Name\n512-555-0101,Casey Sample\n512-555-0102,Dana Sample')();
  const preview = d.engine.UI.csv;
  assert.deepEqual(normalized(preview.columns), [1, 0, -1, -1]);

  d.setWriteFailure(true);
  d.click('csv-confirm');
  assert.equal(d.state(), before);
  assert.equal(d.stored(), before);
  assert.equal(d.writes.length, 1);
  assert.equal(d.engine.UI.csv, preview);
  assert.equal(d.focused(), 'csv-confirm');
  assert.deepEqual(normalized(preview.columns), [1, 0, -1, -1]);
  assert.match(d.html(), /Could not save the import/);
  assert.match(d.html(), /2 ready to add/);
  assert.doesNotMatch(d.html(), /id="csv-result"/);

  d.engine.S.lang = 'ar';
  d.engine.render();
  assert.match(d.html(), /مقدرناش نحفظ الاستيراد/);
  d.engine.S.lang = 'en';

  d.setWriteFailure(false);
  d.click('csv-confirm');
  assert.equal(d.writes.length, 2);
  assert.equal(d.stored(), d.state());
  assert.deepEqual(JSON.parse(d.stored()).leads.map(lead => lead.phone), [
    '512-555-0111', '512-555-0101', '512-555-0102',
  ]);
  assert.deepEqual(JSON.parse(d.stored()).dnc, JSON.parse(before).dnc);
  assert.match(d.html(), /2 added/);
  assert.doesNotMatch(d.html(), /Could not save the import/);
});

test('CSV allocates distinct IDs when new and existing leads get the same generated ID', () => {
  const d = desk();
  d.freezeIdInputs();
  d.engine.addLead('Existing Example', '512-555-0111', '', '', '');
  const existingId = d.engine.S.leads[0].id;
  d.click('toggle-csv');
  d.pick('Casey Sample,512-555-0101\nDana Sample,512-555-0102')();
  d.click('csv-confirm');
  const leads = JSON.parse(d.stored()).leads;
  assert.deepEqual(leads.map(lead => lead.phone), ['512-555-0111', '512-555-0101', '512-555-0102']);
  assert.equal(leads[0].id, existingId);
  assert.equal(new Set(leads.map(lead => lead.id)).size, 3);
});
