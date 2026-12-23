# CIVC Rolling Log: package (app v3.3)

| Folder | What it is |
|---|---|
| `website-upload/` | **Upload these two files** to the `civc-training` GitHub repo inside a new `rolling-log` folder: `index.html` (the app) and `config.json` (specs, names, buttons that QA edits). |
| `printables/` | One-page paper log (PDF) to keep at the roller as a backup, plus the earlier Excel version with the QR rollout plan. |
| `docs/` | `1-Deploy-to-GitHub.md` (steps, phone/QR notes, Send to Quality) and `2-Upgrade-Guide.md` (SharePoint lists, flows, next upgrades). |

## Quick start
1. Upload `website-upload/index.html` and `website-upload/config.json` into `rolling-log/` in GitHub, commit, wait about a minute.
2. Open the page on a phone. Set the manager PIN in Settings and write down the recovery code.
3. Confirm the real thickness specs in `config.json`. They are placeholders (0.020 to 0.035 in) from the existing thickness log.
4. Do one test run, tap **Send to Quality**, submit, and check **View responses** in the CIVC Rolling Run Summary Form.
5. Make the QR code only after the live address works on a real phone.

## Not done yet
- The Form-to-SharePoint flow and list columns.
- Offline support for opening the page with no signal.
- The Form link inside the app points at the Form created on Dec 23, 2026. If it is rebuilt, update `CONFIG.qualityForm` in `index.html`.
