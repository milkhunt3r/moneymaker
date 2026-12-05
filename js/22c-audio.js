/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🔊 SOUND: small sound effects made in code with the browser's Web Audio (no sound files).
   · ⚙️ Settings → Sound: "Sound effects" volume (0–100, default 50) and "Mute all sound" (per device: state.sndVol,
     state.sndMute are screen preferences, see PREF_KEYS in js/01-core.js).
   · Browsers only allow sound after the player's first click / key press: the audio starts then.
   · Silent while the tab is hidden, and each sound has a minimum gap, so offline catch-up, fast clicking or many
     achievements at once never make a wall of noise.
   · Sounds (sfx(name)): click (the coin), buy, upgrade (Income page purchases), milestone (money reaches a new
     ×1,000 for the first time this run: 1K, 1M, 1B…), prestige, ach (achievement unlocked), tax (a tax bill arrives).
   ===================================================================== */
const sndVol = () => (typeof state.sndVol === "number" ? Math.max(0, Math.min(100, state.sndVol)) : 50);
const sndOn = () => !state.sndMute && sndVol() > 0;
let sndCtx = null, sndOut = null, sndReady = false;
function sndStart() {   // after the first click / key press
  if (sndCtx) { if (sndCtx.state === "suspended" && !document.hidden) sndCtx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    sndCtx = new AC();
    const comp = sndCtx.createDynamicsCompressor();   // keeps loud moments (many sounds together) from clipping
    comp.threshold.value = -14; comp.ratio.value = 6;
    sndOut = sndCtx.createGain(); sndOut.connect(comp); comp.connect(sndCtx.destination);
    sndLevel(); sndReady = true;
  } catch (e) { sndCtx = null; }
}
const sndLevel = () => { if (sndOut) sndOut.gain.value = sndOn() ? Math.pow(sndVol() / 100, 1.6) * 0.9 : 0; };
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, sndStart, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => {
  if (!sndCtx) return;
  if (document.hidden) sndCtx.suspend().catch(() => {}); else sndCtx.resume().catch(() => {});
});

// 🎛️ building blocks
function sndTone(f, t, dur, { type = "sine", gain = 0.2, attack = 0.005, to = null, delay = 0 } = {}) {
  const c = sndCtx, t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(sndOut); o.start(t0); o.stop(t0 + dur + 0.05);
}
function sndNoise(dur, { gain = 0.15, hp = 3000, delay = 0 } = {}) {
  const c = sndCtx, t0 = c.currentTime + delay, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; f.type = "highpass"; f.frequency.value = hp; g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(sndOut); s.start(t0);
}
const sndJit = (f, p = 0.04) => f * (1 + (Math.random() * 2 - 1) * p);   // a little variety, so repeats don't sound robotic

// 🎵 the sounds
const SND = {
  click:   { gap: 35,   play: () => { const b = sndJit(1500, 0.05); sndTone(b, 0, 0.09, { type: "triangle", gain: 0.22 }); sndTone(b * 1.5, 0, 0.07, { gain: 0.08 }); } },
  buy:     { gap: 70,   play: () => { sndNoise(0.05, { gain: 0.1, hp: 4000 }); sndTone(1318, 0, 0.12, { gain: 0.16 }); sndTone(1760, 0, 0.28, { gain: 0.18, delay: 0.07 }); sndTone(2637, 0, 0.2, { gain: 0.05, delay: 0.07 }); } },
  upgrade: { gap: 70,   play: () => { [523, 659, 784].forEach((f, i) => sndTone(f, 0, 0.14, { type: "triangle", gain: 0.16, delay: i * 0.06 })); } },
  milestone: { gap: 1500, play: () => {
    [523, 659, 784, 1047].forEach((f, i) => sndTone(f, 0, 0.55, { type: "triangle", gain: 0.16, delay: i * 0.09 }));
    [2093, 2637, 3136].forEach((f, i) => sndTone(f, 0, 0.25, { gain: 0.05, delay: 0.4 + i * 0.07 })); } },
  prestige: { gap: 3000, play: () => {
    sndTone(180, 0, 1.0, { gain: 0.14, to: 1100, attack: 0.3 });
    [523, 659, 784, 1047, 1319].forEach((f, i) => sndTone(f, 0, 1.4, { type: "triangle", gain: 0.12, delay: 0.85 + i * 0.03, attack: 0.02 }));
    for (let i = 0; i < 8; i++) sndTone(sndJit(2400 + i * 260, 0.08), 0, 0.18, { gain: 0.04, delay: 0.9 + i * 0.06 }); } },
  ach:     { gap: 900,  play: () => { sndTone(988, 0, 0.35, { gain: 0.16 }); sndTone(1976, 0, 0.25, { gain: 0.04 });
    sndTone(1319, 0, 0.5, { gain: 0.18, delay: 0.12 }); sndTone(2637, 0, 0.35, { gain: 0.05, delay: 0.12 }); } },
  tax:     { gap: 1500, play: () => { sndTone(330, 0, 0.2, { type: "square", gain: 0.06 }); sndTone(262, 0, 0.32, { type: "square", gain: 0.06, delay: 0.2 });
    sndTone(165, 0, 0.45, { type: "triangle", gain: 0.12, delay: 0.2 }); } },
};
const sndLast = {};
function sfx(name) {
  const s = SND[name];
  if (!s || !sndReady || !sndOn() || document.hidden || sndCtx.state !== "running") return;
  const now = performance.now();
  if (sndLast[name] != null && now - sndLast[name] < s.gap) return;
  sndLast[name] = now;
  try { s.play(); } catch (e) {}
}

/* ----- ⤵️ where the sounds happen ----- */
// 🪙 the coin (only real clicks that count: the "too fast" shake stays silent)
$("coin").addEventListener("click", (e) => {
  if (!e.isTrusted || isPaused()) return;
  const before = state.stats.clicks;
  setTimeout(() => { if (state.stats.clicks > before) sfx("click"); }, 0);
}, true);
// 🛒 Income page purchases: buying businesses = "buy", hiring and upgrades = "upgrade" (only if money was really spent)
const SND_BUY = new Set(["buy", "buyMax", "buySpecial", "centerBuy", "lawSlot"]);
$("incomeView").addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]"); if (!b || !e.isTrusted) return;
  const before = state.money, kind = SND_BUY.has(b.dataset.action) ? "buy" : "upgrade";
  setTimeout(() => { if (state.money < before) sfx(kind); }, 0);
}, true);
// 💰 a new ×1,000 of money this run (1K, 1M, 1B…): never on load, so old saves don't celebrate everything at once
const sndExp = () => (state.money >= 1000 ? Math.floor(Math.log10(state.money) / 3) : 0);
setTimeout(() => {
  if (typeof state.sndMile !== "number") state.sndMile = sndExp();
  setInterval(() => {
    const x = sndExp();
    if (x > state.sndMile) { state.sndMile = x; sfx("milestone"); }
  }, 1000);
}, 2000);
// 🏆 achievements (not the batch an old save unlocks at load)
const sndLoadedAt = Date.now();
const checkAchievements0 = checkAchievements;
checkAchievements = function () {
  const before = Object.keys(state.achievements).length;
  const r = checkAchievements0.apply(this, arguments);
  if (Date.now() - sndLoadedAt > 4000 && Object.keys(state.achievements).length > before) sfx("ach");
  return r;
};
// 🧾 a tax bill arrives
const startTaxInspection0 = startTaxInspection;
startTaxInspection = function () {
  const before = state.taxDebts.length;
  const r = startTaxInspection0.apply(this, arguments);
  if (state.taxDebts.length > before) sfx("tax");
  return r;
};
// ⭐ prestige: the page reloads right after, so the sound gets a moment to play first
const doPrestige0 = doPrestige;
let sndPrestiging = false;
doPrestige = function () {
  if (sndPrestiging) return;
  if (!sndReady || !sndOn() || !canPrestige()) return doPrestige0.apply(this, arguments);
  sndPrestiging = true; sfx("prestige");
  const args = arguments;
  setTimeout(() => { sndPrestiging = false; doPrestige0.apply(this, args); }, 1300);
};

/* ----- ⚙️ the Settings rows (js/05-settings.js shows them) ----- */
function sndSettingsHtml(icon) {
  return `<div class="orSec">Sound</div>
    <div class="orRow slider">${icon("sound")}<span class="grow">Sound effects</span><span class="orVal" id="orSndVal">${sndVol()}%</span>
      <input type="range" class="orRange" id="orSnd" min="0" max="100" step="5" value="${sndVol()}" style="--p:${sndVol()}%" aria-label="Sound effects volume"></div>
    <button class="orRow" data-or="sndMute">${icon("mute")}<span class="grow">Mute all sound</span><span class="orSwitch ${state.sndMute ? "on" : ""}" id="orSndMute"></span></button>`;
}
$("modalBox").addEventListener("input", (e) => {
  if (e.target.id !== "orSnd") return;
  state.sndVol = Number(e.target.value);
  e.target.style.setProperty("--p", state.sndVol + "%");
  $("orSndVal").textContent = state.sndVol + "%";
  sndLevel(); save();
});
$("modalBox").addEventListener("change", (e) => { if (e.target.id === "orSnd") { sndStart(); setTimeout(() => sfx("buy"), 30); } });   // a sample at the new volume
function sndToggleMute() {
  state.sndMute = !state.sndMute; sndLevel(); save();
  const t = $("orSndMute"); if (t) t.classList.toggle("on", !!state.sndMute);
}
