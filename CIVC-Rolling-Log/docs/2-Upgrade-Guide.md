# CIVC Rolling Log: Upgrade Guide (app v3.3)

The app works fully on its own today. Everything below is **built in but switched off** until you configure it.

> Note: operators use their own phones. Specs, products, names and button lists come from `config.json`. Run summaries go to Quality through the Microsoft Form (Send to Quality). Section 4 below is for the later, optional automatic sync.

## 1. How the app is organized (one file, clear sections)

| Section in the code | What it is for | Change it when you want to… |
|---|---|---|
| `CONFIG` (top) | Products and specs, operators, button lists, reminder time, rules, sync defaults, column renames | Adjust lists, thresholds or SharePoint column names |
| `migrate()` | Upgrades old saved data when `schemaVersion` changes | Add a field later without losing existing records |
| `bus` (events) | Announces `run:start`, `check:add`, `adjust:add`, `entry:void`, `run:close`, `sync:done` | Trigger new automation (Teams post, email, etc.) |
| `Rules` | Alerts on the run screen (2 checks out of spec in a row, run open too long) | Add rules such as "no check since adjustment" |
| `mapRun` / `mapEvent` | Turn records into flat, list-ready rows | Match real SharePoint column names (`CONFIG.fieldMap`) |
| `Adapters` + outbox | Send changed runs to a flow or API; retry on failure | Add a new destination (SharePoint direct, Azure, etc.) |
| `window.CIVCRolling` | Public hooks for add-ons: `on`, `registerRule`, `registerAdapter`, `getData`, `syncNow` | Extend without editing core code |

## 2. Data model (stable IDs make re-sends safe)

- **Run** = one rolling run (`RunId`). **Entry** = one check or adjustment (`EntryId`, `Seq`). IDs never change, so a flow can update an existing item instead of creating a duplicate.
- Voided entries are never deleted; they are flagged `Voided` with a reason.
- Every run has a sync state: **queued**, **sent** or **failed**. Any change (new check, void, end run) re-queues the run. Only **new or changed** checks are re-sent.

## 3. Proposed SharePoint lists (to confirm before building)

These are proposals. Compare with your existing lists first and reuse what exists. Do not create duplicate lots.

**Rolling Runs**: `RunId` (text, unique), Title (finished lot), Product, InputLot, FinishedLot, FinishedLotAuto (yes/no), WorkOrder, Operator, PreOpCheckedBy, SpecMin / SpecMax (number), Status (Open/Ended), StartedAt / EndedAt (date-time), CheckCount, AvgThickness, MinThickness, MaxThickness, OutOfSpecCount (numbers), FlakeAppearance, ForeignMaterial, Issues, CloseNotes, EndedBy, **NeedsReview** (yes/no), Device, DeviceId, AppVersion, UpdatedAt.

**Rolling Checks**: `EntryId` (text, unique), `RunId` (text, or lookup to Rolling Runs), Title, Seq, Type (Thickness check/Adjustment), EventTime, Operator, Readings (text), ReadingCount, AvgThickness, InSpec (yes/no), Observation, Adjustment, Reason, Voided (yes/no), VoidReason.

Suggested link: add a **Finished Lot** lookup to the existing Production Lots list. Check for the exact lot first; do not mark anything released.

## 4. Turning on SharePoint filling, step by step

**Option A: quickest (no coding).** In the app, go to History, then **Export for SharePoint lists**. Download *Runs CSV* and *Checks CSV* and import them. Because of the stable IDs, you can filter out rows you have already loaded.

**Option B: automatic.** Build small Power Automate flows:
1. Trigger: **When an HTTP request is received** (anyone with the link can post; keep the URL private).
2. Add a **Response** action that returns status 200 with the header `Access-Control-Allow-Origin` set to your site's address (for example your GitHub Pages address). Without this, the browser will show a failed send even if the flow ran.
3. Upsert by ID: get items where `RunId` equals the incoming value, then update it or create it.
4. In the app: Settings, then **Data sync**, choose *Power Automate / HTTPS*, paste the URL, **Save sync**, then **Send test**.

*Smaller flows:* paste a second URL in **Checks flow URL**. Flow 1 receives only the run summary (no loops). Flow 2 receives one check per call. This avoids a large nested flow.

If a field name differs in SharePoint, put the rename in `CONFIG.fieldMap`, for example `{ runs:{ InputLot:'Input_x0020_Lot' } }`.

## 5. Good next upgrades (in suggested order)

1. **Run the two small flows** and confirm records appear in the lists (verify by reading them back).
2. **Quality Action Center** shows Rolling Runs with `NeedsReview` for batch verification. Dashboard writes stay disabled until you decide otherwise.
3. **Teams alert** when the 2-in-a-row rule fires (use the `check:add` event or the flow).
4. **Lookups from SharePoint** (products, specs, operators) so Settings is no longer edited per tablet.
5. **Link the Daily Cleaning Log reference** after the run.
6. **Shared online record** so several phones can use one run (the biggest change; do it after the flows are proven).

## 6. Test checklist before the floor uses it

- [ ] Start, check, adjust, undo, end run on the real tablet
- [ ] Confirm spec numbers per product with Quality
- [ ] Export CSV and open it in Excel
- [ ] Sync: test button OK; one run appears once in each list; a second change updates (not duplicates)
- [ ] Turn off Wi-Fi: records still save; sync resumes when back online
- [ ] Backup file restores on a second device

## 7. Known limits

- Records live in the browser of the phone that entered them. The **Send to Quality** Form submission is the record of truth; export or sync regularly.
- Sync needs the flow to allow the app's website (CORS). The in-app **Send test** checks this.
- Anyone who has the flow URL can post to it. Treat it like a password.
