// =====================================================================
// ⛶ Full screen for the arcade mini-games (🚀 Nebula Strike, 🚗 Rush Hour), PC / browser only
//   - the whole page goes full screen and everything but the game is hidden (so pop-ups still show on top)
//   - the canvas is drawn sharper while full screen (up to 1440p)
//   - leaving full screen (Esc or the button) pauses a run; leaving the game exits full screen
//   - "Play in full screen" (state.gameFull) enters it by itself when you press Play / Start
// =====================================================================
let gfOn = null, gfExitAt = 0;   // "sh" | "rh" while full screen; when we last left it
const gfCan = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen)
  && !(typeof isPhone === "function" && isPhone()) && !matchMedia("(pointer: coarse)").matches;
const GF_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
  d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>`;
const GF_SVG_OUT = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
  d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>`;
const gfBtnHtml = (g, cls) => gfCan() ? `<button class="${cls} gfBtn" data-gfbtn="${g}" aria-label="Full screen (F)" title="Full screen (F)">${gfOn ? GF_SVG_OUT : GF_SVG}</button>` : "";
const gfRememberHtml = () => gfCan() ? `<label class="gfRemember"><input type="checkbox" data-gf="remember" ${state.gameFull ? "checked" : ""}> ${GF_SVG} Play in full screen</label>` : "";
function gfEnter(g) {
  if (!gfCan() || gfOn) return;
  gfOn = g; document.body.classList.add("gameFull", "gf-" + g); gfRefresh();
  const p = document.fullscreenElement ? Promise.resolve() : document.documentElement.requestFullscreen({ navigationUI: "hide" });
  p.catch(() => gfClear());   // the browser said no (e.g. no click): stay in the window
}
function gfExit() { const was = gfOn; gfClear(); if (was && document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
function gfClear() {
  if (!gfOn) return;
  document.body.classList.remove("gameFull", "gf-sh", "gf-rh"); gfOn = null; gfExitAt = Date.now(); gfRefresh();
}
function gfRefresh() {
  document.querySelectorAll("[data-gfbtn]").forEach(b => b.innerHTML = gfOn ? GF_SVG_OUT : GF_SVG);
  requestAnimationFrame(() => { if (typeof shSizeCanvas === "function") shSizeCanvas(); if (typeof rhSizeCanvas === "function") rhSizeCanvas(); });
}
// a run that's still going is paused when you leave full screen (Esc, the button, or switching windows)
function gfPauseRun(g) {
  if (g === "sh" && typeof shR !== "undefined" && shR && !shR.end && !shR.paused) shPause(true);
  if (g === "rh" && typeof rhR !== "undefined" && rhR && !rhR.end && !rhR.paused) { rhR.paused = true; renderRush(); }
}
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && gfOn) { const g = gfOn; gfClear(); gfPauseRun(g); }
});
window.addEventListener("resize", () => { if (gfOn) gfRefresh(); });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-gfbtn]"); if (!b) return;
  const g = b.dataset.gfbtn;
  if (gfOn) { gfExit(); gfPauseRun(g); } else gfEnter(g);
});
document.addEventListener("change", (e) => {
  const c = e.target.closest("[data-gf=remember]"); if (!c) return;
  state.gameFull = c.checked; save();
  document.querySelectorAll("[data-gf=remember]").forEach(x => x.checked = c.checked);
});
// ⌨️ F: full screen on / off during a run (unless F is one of your Nebula Strike keys)
document.addEventListener("keydown", (e) => {
  if (e.code !== "KeyF" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select") || !gfCan()) return;
  let g = null;
  if (typeof shR !== "undefined" && shR && shVisible() && !shBindCodes("shield").includes("KeyF") && !shBindCodes("special").includes("KeyF")) g = "sh";
  else if (typeof rhR !== "undefined" && rhR && rhVisible()) g = "rh";
  if (!g) return;
  e.preventDefault();
  if (gfOn) { gfExit(); gfPauseRun(g); } else gfEnter(g);
});
// Esc while full screen only leaves full screen (the pause comes from that), so it doesn't also toggle the pause twice
const gfEscEaten = (e) => e.code === "Escape" && (!!gfOn || Date.now() - gfExitAt < 500);
