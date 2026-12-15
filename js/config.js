// Edit this file to change the test. Nothing else needs touching for content.
const CONFIG = {
  // Paste the Apps Script web app URL here.
  // Leave empty to test locally: answers download as a JSON file instead.
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbz1BpjDOA8-D8axLApDRKo8QBWdqMa5MQJiVI6iO4PDd65_9-QA9KmKFpMTuDAPcAs_/exec",

  minutesPerQuestion: 3,
  pauseThresholdMs: 10000,   // a gap longer than this between keystrokes counts as a pause
  storageKey: "ict-assessment-v1",

  questions: [
    "Explain the difference between a process and a thread. Give one example of where you have seen each in a system you use daily.",
    "A library app is slow when many users search at once. Describe two possible causes and how you would find out which one is the real problem.",
    "Describe a bug you fixed recently, or one you would expect to find in a simple login form. How did you find it and what did you change?"
  ]
};
