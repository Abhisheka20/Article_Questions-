/*
 * Google Apps Script backend for the ICT written assessment.
 *
 * Does two jobs on one deployment:
 *  1. Stores each student submission as rows in the "Responses" sheet.
 *  2. Serves and saves the question list from a "Questions" sheet, so the
 *     admin panel (admin.html) can edit questions without touching code,
 *     and the test page always loads the current question set.
 *
 * SETUP
 * 1. Create a Google Sheet. Extensions > Apps Script. Paste this whole file in.
 * 2. Project Settings (gear icon) > Script Properties > Add property:
 *    key = ADMIN_PIN, value = a PIN you choose (e.g. a 6-digit number).
 *    This guards the admin panel. It is NOT stored in this file or in GitHub.
 * 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 4. Copy the /exec URL into js/config.js (appsScriptUrl) and into admin.html's
 *    config (same URL, admin.html keeps its own small config block).
 *
 * Whenever you edit this file, you must create a NEW deployment version
 * (Deploy > Manage deployments > edit > Version: New version) for the
 * live /exec URL to pick up the change. Saving alone is not enough.
 */

const RESPONSES_SHEET = "Responses";
const QUESTIONS_SHEET = "Questions";
const DEFAULT_MINUTES = 3;

/* ---------------- routing ---------------- */

function doGet(e) {
  const action = e.parameter.action;

  if (action === "questions") {
    // Public: the test page uses this. Only active questions, no admin fields.
    return jsonOut(getActiveQuestions());
  }

  if (action === "admin_list") {
    // Admin panel: needs the PIN, returns every question including inactive ones.
    if (!checkPin(e.parameter.pin)) return jsonOut({ error: "bad_pin" });
    return jsonOut(getAllQuestions());
  }

  return jsonOut({ error: "unknown_action" });
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);

  if (data.type === "save_questions") {
    if (!checkPin(data.pin)) return jsonOut({ error: "bad_pin" });
    saveQuestions(data.questions);
    return jsonOut({ ok: true });
  }

  // Anything else is treated as a student submission.
  saveSubmission(data);
  return jsonOut({ ok: true });
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function checkPin(pin) {
  const real = PropertiesService.getScriptProperties().getProperty("ADMIN_PIN");
  return !!real && !!pin && String(pin) === String(real);
}

/* ---------------- questions ---------------- */

function questionsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(QUESTIONS_SHEET);
  if (!sh) {
    sh = ss.insertSheet(QUESTIONS_SHEET);
    sh.appendRow(["Order", "Question", "Minutes", "Active"]);
  }
  return sh;
}

function getAllQuestions() {
  const sh = questionsSheet();
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  const rows = sh.getRange(2, 1, lastRow - 1, 4).getValues();
  return rows
    .map((r, i) => ({ row: i + 2, order: Number(r[0]) || 0, text: String(r[1] || ""), minutes: Number(r[2]) || DEFAULT_MINUTES, active: r[3] === true || String(r[3]).toUpperCase() === "TRUE" }))
    .filter(q => q.text.trim() !== "");
}

function getActiveQuestions() {
  return getAllQuestions()
    .filter(q => q.active)
    .sort((a, b) => a.order - b.order)
    .map(q => ({ text: q.text, minutes: q.minutes }));
}

// Admin panel sends the whole edited list each time; this replaces the sheet's content.
function saveQuestions(list) {
  const sh = questionsSheet();
  const lastRow = sh.getLastRow();
  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, 4).clearContent();
  if (!list || list.length === 0) return;
  const rows = list.map((q, i) => [i + 1, String(q.text || ""), Number(q.minutes) || DEFAULT_MINUTES, q.active !== false]);
  sh.getRange(2, 1, rows.length, 4).setValues(rows);
}

/* ---------------- submissions ---------------- */

function saveSubmission(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(RESPONSES_SHEET) || ss.insertSheet(RESPONSES_SHEET);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Submitted", "Name", "Student ID", "Question", "Answer", "Words",
      "Seconds", "Keystrokes", "Pastes", "Pasted chars", "Copy attempts",
      "Tab away (x)", "Away seconds", "Focus lost (x)", "Pauses", "WPM", "Flags"
    ]);
  }

  data.questions.forEach(q => {
    sheet.appendRow([
      data.submittedAt,
      data.student.name,
      data.student.id,
      q.question,
      q.answer,
      q.words,
      Math.round(q.timeMs / 1000),
      q.keystrokes,
      q.pastes,
      q.pastedChars,
      q.copyAttempts,
      q.tabAway,
      Math.round(q.awayMs / 1000),
      q.blurs,
      q.pauses,
      q.wpm,
      q.flags.join("; ")
    ]);
  });
}
