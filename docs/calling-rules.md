# Calling rules

Before every call, Callback Desk checks whether the owner may be called now, in their own local time. This page lists what it checks and where each rule comes from. The rules live in `RULES` in [`app/index.html`](../app/index.html), with the citation next to each line, and [`tests/engine.test.mjs`](../tests/engine.test.mjs) checks them against real dates.

> [!IMPORTANT]
> Checked in October 2026. Laws change, courts read them differently, and this is not legal advice. Confirm the rules with a US lawyer or your client before relying on them.

## Everywhere: 8:00 to 21:00

Federal rules (the TCPA and the Telemarketing Sales Rule) allow calls between 8:00 and 21:00 in the called person's local time. The app applies this window to every lead, also when a state allows more.

## Which time zone

The owner's state comes from the end of the property address (`Austin TX`, `Phoenix, AZ 85001`), and can be changed on the lead when the owner lives elsewhere.

- **One zone:** the state's zone, with its daylight saving time, for example `America/Denver` for Colorado and `America/Phoenix` for Arizona, which has none.
- **Two zones:** Florida, Idaho, Indiana, Kansas, Kentucky, Michigan, Nebraska, North Dakota, Oregon, South Dakota, Tennessee and Texas reach into a second zone. Until the caller picks the owner's zone on the lead, the app allows only the hours open in both.
- **No state:** Eastern time and the federal window, until a state or zone is set.

## The 20 states with rules of their own

Hours are Monday to Saturday unless a Saturday or Sunday rule is given. *Holidays* means the federal holidays below plus the state's own extra ones. *Limit* is the most calls to one lead in any 24 hours, counted from the calls logged in the app.

| State | Hours | Saturday | Sunday | Holidays | Limit | Source |
|---|---|---|---|---|---|---|
| Alabama | 8:00–20:00 | | no calls | no calls; also Confederate Memorial Day (4th Monday of April), Jefferson Davis's Birthday (1st Monday of June), Mardi Gras | | Ala. Admin. Code r. 770-X-5-.17 |
| Connecticut | 9:00–20:00 | | | | | Conn. Gen. Stat. § 42-288a |
| Florida | 8:00–20:00 | | | | 3 | Fla. Stat. § 501.616(6) |
| Kentucky | 10:00–21:00 | | | | | KRS 367.46955(16) |
| Louisiana | 8:00–20:00 | | no calls | no calls; also Mardi Gras, Good Friday, All Saints' Day (1 November) | | La. R.S. 45:811; LPSC do-not-call order |
| Maryland | 8:00–20:00 | | | | 3 | Md. Code, Com. Law § 14-4502 |
| Massachusetts | 8:00–20:00 | | | | | 201 CMR 12.02 |
| Michigan | 9:00–21:00 | | | | | MCL 750.540e |
| Mississippi | 8:00–20:00 Central *Standard* Time all year | | no calls | | | Miss. Code § 77-3-723 |
| Nevada | 9:00–20:00 | | | | | NRS 598.0918 |
| New Mexico | 9:00–21:00 | | | | | NMSA § 57-12-22 |
| Oklahoma | 8:00–20:00 | | | | 3 | 15 O.S. § 775C.4 |
| Oregon | 8:00–20:00 | | | | 3 | ORS 646.563 (2025 ch. 580) |
| Pennsylvania | 9:00–19:00 | | no calls | no calls; also Good Friday, Flag Day (14 June), Election Day | | 73 P.S. § 2245, Act 47 of 2026 |
| Rhode Island | 9:00–18:00 | 10:00–17:00 | no calls | no calls; also Victory Day (2nd Monday of August) | | R.I. Gen. Laws § 5-61-3.6 |
| South Dakota | 9:00–21:00 | | no calls | | | SDCL 37-30A-3 |
| Texas | 9:00–21:00 | | 12:00–21:00 | | | Tex. Bus. & Com. Code § 301.051 |
| Utah | 8:00–21:00 | | no calls | no calls; also Pioneer Day (24 July) | | Utah Code § 13-25a-103 |
| Washington | 8:00–20:00 | | | | | RCW 80.36.390 |
| Wyoming | 8:00–20:00 | | | | | Wyo. Stat. § 40-12-302 |

Mississippi's law names Central Standard Time, so in summer its window is 9:00 to 21:00 on the clocks there. Every other state uses its local clock time.

Most of these laws are about calls that sell something to the person called. Applying them to calls that offer to buy the person's property is the cautious reading; Utah's law covers those calls expressly.

## Holidays

Where a state bans calls on holidays, the app blocks the federal holidays and the state's extra ones above:

- New Year's Day, Juneteenth (19 June), Independence Day (4 July), Veterans Day (11 November) and Christmas Day. When one falls on a Saturday, the Friday before is blocked too; on a Sunday, the Monday after.
- Martin Luther King Jr. Day (3rd Monday of January), Washington's Birthday (3rd Monday of February), Memorial Day (last Monday of May), Labor Day (1st Monday of September), Columbus Day (2nd Monday of October) and Thanksgiving (4th Thursday of November).
- Good Friday and Mardi Gras are worked out from the date of Easter; Election Day is the Tuesday after the first Monday of November.

A governor can declare more holidays; the app does not know about those.

## What the app does not check

- **The national Do Not Call Registry**, and state registries. The company you call for has to scrub its lists against them before the leads reach the callers.
- **Consent and the kind of phone.** Rules for autodialers, prerecorded messages and texts to mobile phones depend on how the call is made and what the owner agreed to. Callback Desk only opens a call that a person then makes by hand.
- **Calls made outside the app.** The 24-hour limit counts only the calls logged here, on this device.

## A rule is wrong or missing

Open an issue with the state, the rule, and a link to the law or regulation. See [CONTRIBUTING.md](../CONTRIBUTING.md#changing-a-calling-rule).
