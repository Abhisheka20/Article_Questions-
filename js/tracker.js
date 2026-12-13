// Behaviour logging for the test page. Every event is saved to session state.
const Tracker = {
  state: null,
  hiddenAt: null,

  init(state) { this.state = state; },

  newTrack() {
    return { keystrokes: 0, pastes: 0, pastedChars: 0, copyAttempts: 0,
             tabAway: 0, awayMs: 0, blurs: 0, pauses: 0, lastKeyAt: 0 };
  },

  live() { return this.state && this.state.track; },
  save() { Store.set(this.state); },

  key(e) {
    const t = this.live();
    if (!t || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length > 1 && e.key !== "Backspace" && e.key !== "Enter") return;
    const now = Date.now();
    if (t.lastKeyAt && now - t.lastKeyAt > CONFIG.pauseThresholdMs) t.pauses++;
    t.lastKeyAt = now;
    t.keystrokes++;
    this.save();
  },

  paste(length) {
    const t = this.live();
    if (!t) return;
    t.pastes++;
    t.pastedChars += length;
    this.save();
  },

  copy() {
    const t = this.live();
    if (!t) return;
    t.copyAttempts++;
    this.save();
  },

  visibility(hidden) {
    if (hidden) { this.hiddenAt = Date.now(); return; }
    if (!this.hiddenAt) return;
    const ms = Date.now() - this.hiddenAt;
    this.hiddenAt = null;
    const t = this.live();
    if (!t) return;
    t.tabAway++;
    t.awayMs += ms;
    this.state.session.tabAway++;
    this.state.session.awayMs += ms;
    this.save();
  },

  blur() {
    const t = this.live();
    if (!t) return;
    t.blurs++;
    this.state.session.blurs++;
    this.save();
  },

  // Turns raw counts into a word count, typing speed and review flags.
  summarise(t, answer, ms) {
    const words = wordCount(answer);
    const wpm = Math.round(words / Math.max(ms / 60000, 0.1));
    const flags = [];
    if (t.pastedChars > 200) flags.push(`pasted ${t.pastedChars} chars`);
    if (t.tabAway > 0) flags.push(`left tab ${t.tabAway}x`);
    if (t.blurs > 2) flags.push(`focus lost ${t.blurs}x`);
    if (wpm > 100) flags.push(`fast typing ${wpm} wpm`);
    if (answer.length > 80 && t.pastes === 0 && t.keystrokes < answer.length * 0.5)
      flags.push("few keystrokes for the length of the answer");
    return { words, wpm, flags };
  }
};
