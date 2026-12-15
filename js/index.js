(function () {
  const boot = $("boot");
  const form = $("entry");
  const existing = Store.get();
  const unfinished = existing && existing.student && Array.isArray(existing.questions)
    && existing.idx < existing.questions.length;

  if (unfinished) {
    $("resume").hidden = false;
    $("err").textContent = "A test is already in progress in this browser.";
  }

  const introLines = [
    "ICT SOCIETY // WRITTEN ASSESSMENT",
    "loading session module ............ ok"
  ];
  const closingLines = [
    "monitoring: focus, paste, input cadence ... enabled",
    "awaiting operator identification..."
  ];

  function typeLines(lines, onDone) {
    let i = 0;
    (function next() {
      if (i < lines.length) {
        boot.textContent += lines[i] + "\n";
        i++;
        setTimeout(next, 380);
      } else {
        onDone();
      }
    })();
  }

  let loadedQuestions = null;

  // Fetch runs in parallel with the boot animation so there's no extra wait.
  const fetchPromise = loadQuestions().then(qs => { loadedQuestions = qs; return qs; });

  typeLines(introLines, async () => {
    const qs = await fetchPromise;
    boot.textContent += `questions loaded .................. ${qs.length}\n`;
    const totalMin = qs.reduce((sum, q) => sum + (q.minutes || CONFIG.minutesPerQuestion), 0);
    boot.textContent += `estimated time ..................... ${totalMin} min\n`;
    typeLines(closingLines, () => {
      form.hidden = false;
      $("name").focus();
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (unfinished) return;
    const name = $("name").value.trim();
    const id = $("sid").value.trim();
    if (!name || !id) {
      $("err").textContent = "name and student_id are required.";
      return;
    }
    const qs = loadedQuestions || [];
    if (qs.length === 0) {
      $("err").textContent = "No active questions are set up yet. Tell your admin to add some in admin.html.";
      return;
    }
    Store.set({
      student: { name, id },
      startedAt: Date.now(),
      questions: qs,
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
