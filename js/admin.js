(function () {
  if (!CONFIG.appsScriptUrl) {
    $("lockErr").textContent = "appsScriptUrl is empty in js/config.js. Set it up before using the admin panel.";
  }

  let pin = null;
  let rows = []; // { text, minutes, active }

  /* ---------- lock screen ---------- */

  async function unlock() {
    const entered = $("pin").value.trim();
    if (!entered) return;
    $("lockErr").textContent = "";
    $("unlock").disabled = true;
    try {
      const res = await fetch(`${CONFIG.appsScriptUrl}?action=admin_list&pin=${encodeURIComponent(entered)}`);
      const data = await res.json();
      if (data && data.error === "bad_pin") {
        $("lockErr").textContent = "Wrong PIN.";
        $("unlock").disabled = false;
        return;
      }
      if (!Array.isArray(data)) throw new Error("bad response");
      pin = entered;
      rows = data
        .sort((a, b) => a.order - b.order)
        .map(q => ({ text: q.text, minutes: q.minutes, active: q.active }));
      $("lock").hidden = true;
      $("editor").hidden = false;
      renderRows();
    } catch (err) {
      $("lockErr").textContent = "Could not reach the backend. Check appsScriptUrl and your connection.";
      $("unlock").disabled = false;
    }
  }

  $("unlock").addEventListener("click", unlock);
  $("pin").addEventListener("keydown", (e) => { if (e.key === "Enter") unlock(); });

  /* ---------- editor ---------- */

  function renderRows() {
    const wrap = $("rows");
    wrap.innerHTML = "";
    rows.forEach((row, i) => {
      const el = document.createElement("div");
      el.className = "qrow";
      el.innerHTML = `
        <div class="qrow-top">
          <span class="idx">Q${i + 1}</span>
          <span class="spacer"></span>
          <button type="button" class="iconbtn" data-act="up">↑</button>
          <button type="button" class="iconbtn" data-act="down">↓</button>
          <button type="button" class="iconbtn danger" data-act="delete">delete</button>
        </div>
        <textarea data-act="text" placeholder="Question text">${escapeHtml(row.text)}</textarea>
        <div class="qrow-meta">
          <label>minutes <input type="number" min="1" max="60" data-act="minutes" value="${row.minutes}"></label>
          <label><input type="checkbox" data-act="active" ${row.active ? "checked" : ""}> active</label>
        </div>
      `;
      el.querySelector('[data-act="text"]').addEventListener("input", (e) => { row.text = e.target.value; });
      el.querySelector('[data-act="minutes"]').addEventListener("input", (e) => { row.minutes = Number(e.target.value) || 1; });
      el.querySelector('[data-act="active"]').addEventListener("change", (e) => { row.active = e.target.checked; });
      el.querySelector('[data-act="delete"]').addEventListener("click", () => { rows.splice(i, 1); renderRows(); });
      el.querySelector('[data-act="up"]').addEventListener("click", () => { if (i > 0) { swap(i, i - 1); renderRows(); } });
      el.querySelector('[data-act="down"]').addEventListener("click", () => { if (i < rows.length - 1) { swap(i, i + 1); renderRows(); } });
      wrap.appendChild(el);
    });
  }

  function swap(i, j) { const t = rows[i]; rows[i] = rows[j]; rows[j] = t; }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  $("addRow").addEventListener("click", () => {
    rows.push({ text: "", minutes: CONFIG.minutesPerQuestion, active: true });
    renderRows();
  });

  $("save").addEventListener("click", async () => {
    $("editErr").textContent = "";
    const clean = rows.map(r => ({ ...r, text: r.text.trim() })).filter(r => r.text !== "");
    if (clean.length === 0) {
      $("editErr").textContent = "Add at least one question with text before saving.";
      return;
    }
    $("save").disabled = true;
    $("status").textContent = "Saving...";
    try {
      await fetch(CONFIG.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ type: "save_questions", pin, questions: clean })
      });
      // no-cors hides the response, so we can't confirm success directly;
      // re-fetch the list to check it actually landed.
      const check = await fetch(`${CONFIG.appsScriptUrl}?action=admin_list&pin=${encodeURIComponent(pin)}`);
      const data = await check.json();
      if (Array.isArray(data) && data.length === clean.length) {
        $("status").textContent = `Saved ${data.length} question${data.length === 1 ? "" : "s"}.`;
      } else {
        $("status").textContent = "";
        $("editErr").textContent = "Save may not have landed. Reopen the page and check before trusting this.";
      }
    } catch (err) {
      $("status").textContent = "";
      $("editErr").textContent = "Could not reach the backend. Check your connection and try again.";
    }
    $("save").disabled = false;
  });
})();
