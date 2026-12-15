// Shared helpers used by every page.
const $ = (id) => document.getElementById(id);

// Session state lives in sessionStorage: survives refresh, cleared when the tab closes.
const Store = {
  get() {
    try { return JSON.parse(sessionStorage.getItem(CONFIG.storageKey)); }
    catch (e) { return null; }
  },
  set(state) { sessionStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); },
  clear() { sessionStorage.removeItem(CONFIG.storageKey); }
};

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// A text progress bar, e.g. ████████░░░░░░░░
function blockBar(fraction, width = 24) {
  const f = Math.max(0, Math.min(1, fraction));
  const filled = Math.round(f * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

// Loads the current question set from the backend (action=questions).
// Falls back to CONFIG.questions if there's no URL set or the fetch fails,
// so the site still works offline or before the backend is wired up.
async function loadQuestions() {
  const fallback = CONFIG.questions.map(text => ({ text, minutes: CONFIG.minutesPerQuestion }));
  if (!CONFIG.appsScriptUrl) return fallback;
  try {
    const res = await fetch(`${CONFIG.appsScriptUrl}?action=questions`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) return data;
    return fallback;
  } catch (err) {
    return fallback;
  }
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
