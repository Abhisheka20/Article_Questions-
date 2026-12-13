(function () {
  const lines = [
    "ICT SOCIETY // WRITTEN ASSESSMENT",
    "loading session module ............ ok",
    `questions loaded .................. ${CONFIG.questions.length}`,
    `time per question ................. ${CONFIG.minutesPerQuestion} min`,
    "monitoring: focus, paste, input cadence ... enabled",
    "awaiting operator identification..."
  ];

  const boot = $("boot");
  const form = $("entry");
  const existing = Store.get();
  const unfinished = existing && existing.student && existing.idx < CONFIG.questions.length;

  if (unfinished) {
    $("resume").hidden = false;
    $("err").textContent = "A test is already in progress in this browser.";
  }

  let i = 0;
  function typeNext() {
    if (i < lines.length) {
      boot.textContent += lines[i] + "\n";
      i++;
      setTimeout(typeNext, 380);
    } else {
      form.hidden = false;
      $("name").focus();
    }
  }
  typeNext();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (unfinished) return;
    const name = $("name").value.trim();
    const id = $("sid").value.trim();
    if (!name || !id) {
      $("err").textContent = "name and student_id are required.";
      return;
    }
    Store.set({
      student: { name, id },
      startedAt: Date.now(),
      idx: 0,
      results: [],
      session: { tabAway: 0, awayMs: 0, blurs: 0 },
      draft: "",
      qStart: null,
      track: null
    });
    location.href = "test.html";
  });
})();
