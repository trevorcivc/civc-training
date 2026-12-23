# Deploy: CIVC Rolling Log on the Training Center site (v3.3, phones via QR code)

Target address: https://trevorcivc.github.io/civc-training/rolling-log/

## Add it (GitHub website, no tools needed)
1. Open the `civc-training` repository on GitHub.
2. Add file > Create new file.
3. In the name box type `rolling-log/index.html` (typing the slash creates the folder).
4. Paste the full contents of `index.html` from this package.
5. Commit to the branch GitHub Pages publishes (same one as the training site).
6. Wait about a minute, then open the address above on the roller tablet.

(VS Code instead: copy the `rolling-log` folder into the repo, then `git add rolling-log`, commit, push.)

The existing training pages are not touched. The folder is separate.

## First-time setup on each tablet (QA / Product Manager does this, not an operator)
1. Open the app, tap **Settings**, set a **manager PIN** (6-10 digits).
2. Write the **recovery code** on the screen and keep it with the Quality records. It is shown once.
3. Confirm product specs, operator names and the reminder time.
4. Optional: add the page to the home screen (Edge: ... > Add to phone / Pin).

## Test before floor use
- [ ] Operator cannot open Settings or bulk exports without the PIN
- [ ] Wrong PIN 5 times locks the screen for 5 minutes
- [ ] Settings locks itself after 5 minutes idle
- [ ] Start, check, adjust, end a run; export CSV as manager
- [ ] Open the page on a second device: it shows no records (records are per device)

## Things to know
- The repository and site are public if the repo is public. Do not put secrets in `index.html`. Enter the Power Automate URL in Settings on the tablet only; it is stored on that device, not in the file.
- The PIN keeps floor workers out of Settings. It is not strong security, because this is a static website. Anything needing real sign-in belongs in the SharePoint Quality Action Center.
- Records stay on the device that entered them. Use one shared tablet at the rollers, and export or sync each day.

## Send to Quality (v3.2)
- When a run ends, the summary screen shows **Send to Quality**. It opens the CIVC Rolling Run Summary Form with the run already filled in.
- The operator taps **Submit** in the form, comes back, and taps **I submitted it**. The app cannot see the Form's response, so that tap is what marks the run "Sent".
- Ended runs that are not confirmed show a **NOT SENT** tag in History and a banner on the home screen.
- The Form link and question IDs are in `CONFIG.qualityForm` at the top of the file. If the Form is rebuilt, its IDs change and the config must be updated.
- Very long check logs are shortened in the Form (full log stays in the app and CSV).


## Phones and QR code (v3.3)
Operators use their **own phones**, so each phone keeps its own records. Because of that:

- **Specs, products, names and button lists now live in `config.json`**, in the same GitHub folder as `index.html`. QA edits that one file; every phone picks up the change the next time the app opens with internet. Phones keep the last good copy for offline use. A broken or invalid file is ignored.
- To change a spec: edit `config.json` on GitHub, raise `version`, commit. Operators cannot change specs on a phone. Settings shows the version in use and a "Check for updated settings" button.
- Each run records the `configVersion` it started with, so you can tell which spec applied.
- The **finished-run submission through Send to Quality is the record of truth.** What stays on the phone is only a convenience copy. An unsent run shows NOT SENT in History and a banner on the home screen.
- **One operator starts and ends each run on the same phone.** There is no handoff between phones. At shift change, end the run and start a new one.
- The screen stays on while a run is open (setting: Settings > Keep screen on) so check reminders keep working. Reminders only work while the page is open on screen.
- Tell operators to tap Add to Home Screen, and not to clear browser data. The page needs internet to open the first time.
- The QR poster should be made only after the page is live and scanned once on a real phone.
