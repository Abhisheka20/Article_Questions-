// Edit this file to change the test. Nothing else needs touching for content.
const CONFIG = {
  // Paste the Apps Script web app URL here. Used for submitting answers,
  // loading the live question set, and (on admin.html) editing it.
  // Leave empty to test locally: answers download as a JSON file instead.
  appsScriptUrl: "",

  minutesPerQuestion: 3,
  pauseThresholdMs: 10000,   // a gap longer than this between keystrokes counts as a pause
  storageKey: "ict-assessment-v1",

  // Fallback only. The live site loads questions from the Questions sheet
  // via admin.html. These are used only when appsScriptUrl is empty or the
  // fetch fails, so the site still works while offline or unconfigured.
  questions: [
    "Explain the difference between a process and a thread. Give one example of where you have seen each in a system you use daily.",
    "A library app is slow when many users search at once. Describe two possible causes and how you would find out which one is the real problem.",
    "Describe a bug you fixed recently, or one you would expect to find in a simple login form. How did you find it and what did you change?"
  ]
};
