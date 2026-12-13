# ICT Written Assessment

A static, timed written test. Hosted on GitHub Pages. Answers are sent to a Google Sheet through a small Apps Script web app.

## Files
- `index.html`: intro and name / ID entry
- `test.html`: the timed questions
- `done.html`: sends the answers and shows the result
- `css/`: one stylesheet per page, plus `base.css` for shared styles
- `js/config.js`: questions, timer length, and backend URL (edit this)
- `js/common.js`: shared helpers
- `js/tracker.js`: logs tab switches, pastes, typing speed and pauses
- `js/index.js`, `js/test.js`, `js/done.js`: page logic

## Change the test
Edit `js/config.js`:
- `questions`: the question text
- `minutesPerQuestion`: time per question

## Connect the backend
1. Create a Google Sheet, then open Extensions > Apps Script.
2. Paste in `apps-script-backend.gs`, then Deploy > New deployment > Web app.
   Set "Execute as: Me" and "Who has access: Anyone".
3. Paste the URL into `appsScriptUrl` in `js/config.js`.

## Test locally
Open `index.html` in a browser. With `appsScriptUrl` empty, the answers download as a JSON file.

## Deploy on GitHub Pages
1. Create a public repository and upload the contents of this folder (not the folder itself).
2. Settings > Pages > Deploy from a branch > `main` / `(root)`.
3. The site is live at `https://YOURUSERNAME.github.io/REPO-NAME/`.
