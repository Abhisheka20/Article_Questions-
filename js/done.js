(function () {
  const state = Store.get();
  const status = $("status");
  const actions = $("actions");

  if (!state || !state.results || state.results.length === 0) {
    status.textContent = "No completed answers were found in this browser.";
    return;
  }
  const total = Array.isArray(state.questions) ? state.questions.length : state.results.length;
  if (state.idx < total) {
    status.textContent = "The test is not finished yet.";
    $("back").hidden = false;
    return;
  }

  $("summary").textContent = `${state.results.length} answers · ${state.student.name} (${state.student.id})`;

  const payload = {
    type: "submit",
    submittedAt: new Date().toISOString(),
    student: state.student,
    startedAt: state.startedAt,
    session: state.session,
    questions: state.results,
    userAgent: navigator.userAgent
  };
  const backupName = `${state.student.id}_responses.json`;

  function fail() {
    status.textContent = "Sending failed.";
    $("err").textContent = "Check your connection and retry. Your answers are still saved on this device.";
    actions.hidden = false;
  }

  async function send() {
    actions.hidden = true;
    $("err").textContent = "";
    status.textContent = "Sending...";

    // Prototype mode: no backend yet, so save a file instead
    if (!CONFIG.appsScriptUrl) {
      downloadJson(payload, backupName);
      Store.clear();
      status.textContent = "Prototype mode: answers were downloaded as a file.";
      status.classList.add("ok");
      return;
    }

    try {
      // text/plain avoids a CORS preflight, which Apps Script does not handle
      await fetch(CONFIG.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      Store.clear();
      status.textContent = "Recorded. You can close this page.";
      status.classList.add("ok");
    } catch (err) {
      fail();
    }
  }

  $("retry").addEventListener("click", send);
  $("backup").addEventListener("click", () => downloadJson(payload, backupName));
  send();
})();
