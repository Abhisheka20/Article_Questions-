(function () {
  const state = Store.get();
  if (!state || !state.student || !Array.isArray(state.questions)) { location.replace("index.html"); return; }
  if (state.idx >= state.questions.length) { location.replace("done.html"); return; }

  const N = state.questions.length;
  const ans = $("answer");
  let TOTAL = 0;          // set per question in startQuestionTiming()
  let timerId = null;
  let busy = false;
  let leaving = false;

  Tracker.init(state);

  function currentMinutes() {
    return state.questions[state.idx].minutes || CONFIG.minutesPerQuestion;
  }

  // First load of a question starts its clock. A refresh keeps the same start time.
  if (!state.qStart) {
    state.qStart = Date.now();
    state.track = Tracker.newTrack();
    Store.set(state);
  }
  TOTAL = currentMinutes() * 60000;

  function notice(msg) { $("notice").textContent = msg; }

  function updateCount() {
    const w = wordCount(ans.value);
    $("wc").textContent = `${w} word${w === 1 ? "" : "s"}`;
  }

  function render() {
    $("student").textContent = state.student.name;
    $("progress").textContent = `Q ${state.idx + 1} of ${N}`;
    $("prompt").textContent = state.questions[state.idx].text;
    $("next").textContent = state.idx === N - 1 ? "Submit test" : "Save and continue";
    ans.value = state.draft || "";
    updateCount();
    tick();
  }

  function tick() {
    const left = TOTAL - (Date.now() - state.qStart);
    if (left <= 0) { finish(true); return; }
    const low = left < 30000;
    $("clock").textContent = fmtTime(left);
    $("clock").classList.toggle("low", low);
    $("bar").textContent = blockBar(left / TOTAL);
    $("bar").classList.toggle("low", low);
  }

  function finish(fromTimeout) {
    if (busy || !state.track) return;
    const text = ans.value.trim();
    if (!fromTimeout && !text && !confirm("This answer is empty. Move on anyway?")) return;

    busy = true;
    clearInterval(timerId);

    const t = state.track;
    const ms = Math.min(Date.now() - state.qStart, TOTAL);
    const sum = Tracker.summarise(t, text, ms);

    state.results.push({
      question: state.idx + 1,
      prompt: state.questions[state.idx].text,
      answer: text,
      words: sum.words,
      timeMs: ms,
      keystrokes: t.keystrokes,
      pastes: t.pastes,
      pastedChars: t.pastedChars,
      copyAttempts: t.copyAttempts,
      tabAway: t.tabAway,
      awayMs: t.awayMs,
      blurs: t.blurs,
      pauses: t.pauses,
      wpm: sum.wpm,
      flags: sum.flags,
      timedOut: fromTimeout
    });

    state.idx++;
    state.draft = "";
    state.qStart = null;
    state.track = null;

    if (state.idx >= N) {
      Store.set(state);
      leaving = true;
      location.href = "done.html";
      return;
    }

    state.qStart = Date.now();
    state.track = Tracker.newTrack();
    TOTAL = currentMinutes() * 60000;
    Store.set(state);
    notice(fromTimeout ? "Time up. Answer saved, next question opened." : "Saved.");
    render();
    timerId = setInterval(tick, 250);
    ans.focus();
    busy = false;
  }

  // Wire up logging
  ans.addEventListener("keydown", (e) => Tracker.key(e));
  ans.addEventListener("paste", (e) => {
    const text = (e.clipboardData || window.clipboardData).getData("text") || "";
    Tracker.paste(text.length);
  });
  document.addEventListener("copy", () => Tracker.copy());
  ans.addEventListener("input", () => {
    state.draft = ans.value;
    Store.set(state);
    updateCount();
  });
  document.addEventListener("visibilitychange", () => Tracker.visibility(document.hidden));
  window.addEventListener("blur", () => { if (!document.hidden) Tracker.blur(); });
  window.addEventListener("beforeunload", (e) => {
    if (!leaving) { e.preventDefault(); e.returnValue = ""; }
  });
  $("next").addEventListener("click", () => finish(false));

  render();
  timerId = setInterval(tick, 250);
  ans.focus();
})();
