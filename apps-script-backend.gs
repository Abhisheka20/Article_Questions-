/*
 * Google Apps Script backend for the assessment prototype.
 *
 * Setup:
 * 1. Create a Google Sheet. Open Extensions > Apps Script.
 * 2. Paste this code, replacing the default code. Save.
 * 3. Deploy > New deployment > type: Web app.
 *    Execute as: Me.  Who has access: Anyone.
 * 4. Copy the Web app URL into CONFIG.appsScriptUrl in assessment-prototype.html.
 *
 * Each submission adds one row per question to the "Responses" sheet.
 */

const SHEET_NAME = "Responses";

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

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

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
