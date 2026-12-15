# ICT Written Assessment

A static, timed written test with an admin panel. Hosted on GitHub Pages.
Questions live in a Google Sheet (editable from admin.html, no code edits
needed). Answers are sent to the same Sheet through a small Apps Script
web app, along with signals that flag likely AI-assisted answers for
manual review (tab switches, pastes, typing speed, long pauses).

## Pages
- `index.html`: intro, name / ID entry. Loads the live question set here.
- `test.html`: the timed questions, one at a time.
- `done.html`: sends the answers and shows the result.
- `admin.html`: PIN-protected page to add, edit, reorder, enable/disable
  or delete questions. Changes take effect immediately on the live test,
  no redeploy needed.

## Files
- `css/`: one stylesheet per page, plus `base.css` for shared styles.
- `js/config.js`: the Apps Script URL and a fallback question list (used
  only if the live fetch fails or the URL isn't set yet).
- `js/common.js`: shared helpers, including the question-loading fetch.
- `js/tracker.js`: logs tab switches, pastes, typing speed and pauses.
- `js/index.js`, `js/test.js`, `js/done.js`, `js/admin.js`: page logic.
- `assets/`: the ICBT and IT Society logos.
- `apps-script-backend.gs`: the backend — see below.

## Backend setup (Google Sheet + Apps Script)
1. Create a Google Sheet. Extensions > Apps Script.
2. Paste in `apps-script-backend.gs`, replacing the default code. Save.
3. Project Settings (gear icon, left sidebar) > Script Properties >
   Add property: key `ADMIN_PIN`, value a PIN you choose (e.g. a
   6-digit number). This is what locks admin.html. It is never written
   into this repo.
4. Deploy > New deployment > Web app. Execute as: **Me**. Who has
   access: **Anyone**. Authorize when prompted (this is your own script,
   so the "unsafe" warning is expected — click through it).
5. Copy the URL ending in `/exec`.
6. Paste that URL into `appsScriptUrl` in `js/config.js`, then upload
   that file to GitHub (overwrite the old one, same path).

Whenever you edit the `.gs` file later, you must create a **new
deployment version** (Deploy > Manage deployments > edit (pencil icon)
> Version: New version > Deploy) for the live `/exec` URL to pick up the
change. A plain save in the editor is not enough — the deployed URL
keeps running the version it was last deployed with.

## Adding or changing questions
Open `admin.html` on the live site, enter the PIN, and edit the list:
- Type the question text, set minutes, toggle Active.
- Reorder with the ↑ / ↓ buttons.
- Click **Save changes**. The live test now uses this set immediately —
  nothing to redeploy or push to GitHub.

Only questions marked Active show up on the test, in the order shown.

## Test locally
Open `index.html` in a browser. With `appsScriptUrl` empty, the test
uses the placeholder questions in `js/config.js` and answers download
as a JSON file instead of being sent anywhere.

## Deploy on GitHub Pages
1. Upload the contents of this folder (not the folder itself) to a
   public GitHub repository.
2. Settings > Pages > Deploy from a branch > `main` / `(root)`.
3. The site is live at `https://YOURUSERNAME.github.io/REPO-NAME/`.

## On storage
A submission row is a couple of KB. Even with thousands of submissions
a year, you're nowhere near Google's free 15 GB. No need to delete old
data or rotate accounts for space. A separate Google account for the
society is still worth doing eventually, but for continuity (handing
off to the next admin), not storage.
