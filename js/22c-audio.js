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
const sndNoiseBufs = new Map();   // one noise buffer per length, made once and reused (no new buffer per sound)
function sndNoise(dur, { gain = 0.15, hp = 3000, delay = 0 } = {}) {
  const c = sndCtx, t0 = c.currentTime + delay, key = Math.round(dur * 100);
  let buf = sndNoiseBufs.get(key);
  if (!buf) {
    const n = Math.max(1, Math.floor(c.sampleRate * key / 100)); buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    sndNoiseBufs.set(key, buf);
  }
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
let sndAny = -1e9;   // when the last sound played (a plain button click stays silent if something else just played)
function sfx(name, arg) {
  const s = SND[name];
  if (!s || !sndReady || !sndOn() || document.hidden || sndCtx.state === "closed") return;
  if (s.cas && state.view !== "casino") return;   // 🎰 casino sounds only while you're in the Casino (not auto-play on other tabs)
  if (s.space && state.view !== "logistics") return;   // 🌌 space sounds only while Logistics is on screen (not auto-explore elsewhere)
  const now = performance.now();
  if (sndLast[name] != null && now - sndLast[name] < s.gap) return;
  sndLast[name] = now; sndAny = now;
  if (sndCtx.state !== "running") { sndCtx.resume().then(() => { try { s.play(arg); } catch (e) {} }).catch(() => {}); return; }   // woken from its rest
  try { s.play(arg); } catch (e) {}
}
// 💤 the audio engine rests after 8 s of silence (saves CPU and battery), and wakes up for the next sound
setInterval(() => { if (sndCtx && sndCtx.state === "running" && performance.now() - sndAny > 8000 && !(typeof musPlaying === "function" && musPlaying())) sndCtx.suspend().catch(() => {}); }, 3000);   // (not while 🎵 music plays)
// can a casino sound play right now? (checked before scheduling many timers, so nothing is queued for nothing)
const sndCasLive = () => sndReady && sndOn() && !document.hidden && sndCtx.state !== "closed" && state.view === "casino";
// a sound for a moment that happened before the first click (e.g. the "welcome back" pop-up): plays at the first click
let sndQueued = null;
function sfxSoon(name) { if (sndReady) sfx(name); else sndQueued = { name, at: Date.now() }; }
document.addEventListener("pointerdown", () => { if (sndQueued && Date.now() - sndQueued.at < 20000) { const n = sndQueued.name; setTimeout(() => sfx(n), 60); } sndQueued = null; }, true);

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
    <div class="orRow slider">${icon("sound")}<span class="grow">Music</span><span class="orVal" id="orMusVal">${musVol()}%</span>
      <input type="range" class="orRange" id="orMus" min="0" max="100" step="5" value="${musVol()}" style="--p:${musVol()}%" aria-label="Music volume"></div>
    <button class="orRow" data-or="sndMute">${icon("mute")}<span class="grow">Mute all sound</span><span class="orSwitch ${state.sndMute ? "on" : ""}" id="orSndMute"></span></button>`;
}
$("modalBox").addEventListener("input", (e) => {
  if (e.target.id === "orMus") {   // 🎵 js/22d-music.js
    state.musVol = Number(e.target.value); e.target.style.setProperty("--p", state.musVol + "%");
    $("orMusVal").textContent = state.musVol + "%"; musLevel(); save(); return;
  }
  if (e.target.id !== "orSnd") return;
  state.sndVol = Number(e.target.value);
  e.target.style.setProperty("--p", state.sndVol + "%");
  $("orSndVal").textContent = state.sndVol + "%";
  sndLevel(); save();
});
$("modalBox").addEventListener("change", (e) => { if (e.target.id === "orSnd") { sndStart(); setTimeout(() => sfx("buy"), 30); } });   // a sample at the new volume
function sndToggleMute() {
  state.sndMute = !state.sndMute; sndLevel(); if (typeof musLevel === "function") musLevel(); save();
  const t = $("orSndMute"); if (t) t.classList.toggle("on", !!state.sndMute);
}

/* =====================================================================
   🔊 MORE SOUNDS: UI, alerts, chimes, money (stage 1) and the 🎰 casino (stage 2)
   ===================================================================== */
Object.assign(SND, {
  // 🖱️ UI
  ui:        { gap: 40,   play: () => { sndTone(sndJit(950, 0.03), 0, 0.03, { type: "triangle", gain: 0.06 }); sndNoise(0.015, { gain: 0.03, hp: 5000 }); } },
  tab:       { gap: 60,   play: () => { sndTone(480, 0, 0.08, { gain: 0.08, to: 820 }); } },
  toggleOn:  { gap: 60,   play: () => { sndTone(660, 0, 0.06, { type: "triangle", gain: 0.09 }); sndTone(990, 0, 0.08, { type: "triangle", gain: 0.09, delay: 0.05 }); } },
  toggleOff: { gap: 60,   play: () => { sndTone(990, 0, 0.06, { type: "triangle", gain: 0.08 }); sndTone(560, 0, 0.08, { type: "triangle", gain: 0.08, delay: 0.05 }); } },
  open:      { gap: 90,   play: () => { sndTone(380, 0, 0.1, { gain: 0.07, to: 720 }); sndTone(1440, 0, 0.06, { gain: 0.02, delay: 0.05 }); } },
  close:     { gap: 90,   play: () => { sndTone(700, 0, 0.09, { gain: 0.06, to: 380 }); } },
  error:     { gap: 300,  play: () => { sndTone(150, 0, 0.12, { type: "sawtooth", gain: 0.05 }); sndTone(120, 0, 0.14, { type: "sawtooth", gain: 0.05, delay: 0.1 }); } },
  // 🔔 alerts
  warn:      { gap: 1500, play: () => { [880, 660, 880, 660].forEach((f, i) => sndTone(f, 0, 0.11, { type: "triangle", gain: 0.1, delay: i * 0.12 })); } },
  notify:    { gap: 800,  play: () => { sndTone(1175, 0, 0.18, { gain: 0.1 }); sndTone(1568, 0, 0.25, { gain: 0.08, delay: 0.08 }); } },
  countdown: { gap: 700,  play: () => { sndTone(880, 0, 0.09, { gain: 0.1 }); } },
  timeup:    { gap: 2000, play: () => { [988, 988, 740].forEach((f, i) => sndTone(f, 0, i === 2 ? 0.35 : 0.12, { type: "square", gain: 0.05, delay: i * 0.16 })); } },
  // 🎵 chimes
  reward:    { gap: 800,  play: () => { [784, 988, 1319, 1568].forEach((f, i) => sndTone(f, 0, 0.3, { gain: 0.11, delay: i * 0.06 })); } },
  levelup:   { gap: 1500, play: () => { [523, 659, 784].forEach((f, i) => sndTone(f, 0, 0.12, { type: "triangle", gain: 0.14, delay: i * 0.08 }));
    sndTone(1047, 0, 0.5, { type: "triangle", gain: 0.16, delay: 0.26 }); sndTone(2093, 0, 0.3, { gain: 0.04, delay: 0.26 }); } },
  // 💰 money
  coinrain:  { gap: 1500, play: () => { for (let i = 0; i < 16; i++) sndTone(sndJit(2200, 0.3), 0, 0.07, { type: "triangle", gain: 0.07, delay: i * 0.045 + Math.random() * 0.03 }); } },
  tick:      { gap: 1800, play: () => { sndTone(2600, 0, 0.02, { gain: 0.025 }); } },
  // 🎰 casino (only while the Casino is on screen)
  chip:      { gap: 45, cas: true, play: () => { sndNoise(0.03, { gain: 0.12, hp: 2500 }); sndTone(sndJit(2200, 0.06), 0, 0.03, { gain: 0.05 }); } },
  card:      { gap: 55, cas: true, play: () => { sndNoise(0.06, { gain: 0.1, hp: 1800 }); sndTone(260, 0, 0.04, { gain: 0.05 }); } },
  flip:      { gap: 80, cas: true, play: () => { sndNoise(0.04, { gain: 0.09, hp: 3000 }); sndTone(1200, 0, 0.02, { gain: 0.04 }); } },
  peg:       { gap: 18, cas: true, play: (row = 0) => { sndTone(sndJit(1300 + row * 85, 0.03), 0, 0.04, { gain: 0.06 }); } },
  plinkLow:  { gap: 60, cas: true, play: () => { sndTone(220, 0, 0.12, { gain: 0.08, to: 130 }); } },
  plinkOk:   { gap: 60, cas: true, play: () => { sndTone(1047, 0, 0.12, { gain: 0.08 }); sndTone(1319, 0, 0.16, { gain: 0.08, delay: 0.05 }); } },
  reel:      { gap: 40, cas: true, play: () => { sndNoise(0.02, { gain: 0.08, hp: 5000 }); sndTone(sndJit(1700, 0.05), 0, 0.015, { gain: 0.05 }); } },
  ball:      { gap: 25, cas: true, play: () => { sndTone(sndJit(2600, 0.08), 0, 0.012, { gain: 0.06 }); sndNoise(0.012, { gain: 0.05, hp: 4000 }); } },
  ballDrop:  { gap: 500, cas: true, play: () => { sndTone(3000, 0, 0.02, { gain: 0.08 }); sndTone(1800, 0, 0.03, { gain: 0.08, delay: 0.06 }); sndTone(140, 0, 0.12, { gain: 0.08, delay: 0.06 }); } },
  climb:     { gap: 100, cas: true, play: (step = 0) => { sndTone(400 + step * 60, 0, 0.1, { type: "triangle", gain: 0.1 }); } },
  win:       { gap: 600, cas: true, play: () => { [659, 784, 1047].forEach((f, i) => sndTone(f, 0, 0.16, { type: "triangle", gain: 0.12, delay: i * 0.08 })); } },
  lose:      { gap: 600, cas: true, play: () => { sndTone(392, 0, 0.16, { type: "triangle", gain: 0.08 }); sndTone(311, 0, 0.26, { type: "triangle", gain: 0.08, delay: 0.14 }); } },
  jackpot:   { gap: 2000, cas: true, play: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => sndTone(f, 0, 0.3, { type: "triangle", gain: 0.12, delay: i * 0.07 }));
    sndTone(2093, 0, 0.8, { type: "triangle", gain: 0.1, delay: 0.45 }); SND.coinrain.play(); } },
});

/* ----- 🖱️ UI ----- */
const SND_QUIET = "#coin, .shTBtn, .rhTBtn, canvas, [data-nestauto], .nestBtn";   // these have their own sounds (or none)
document.addEventListener("click", (e) => {
  if (!e.isTrusted) return;
  const el = e.target.closest("button, .btn, [role='button'], [role='switch'], .orSwitch, .orRow[data-or]");
  if (!el || el.disabled || el.closest(SND_QUIET)) return;
  const t = performance.now();
  const sw = el.matches(".orSwitch, [role='switch']") ? el : el.querySelector(".orSwitch, [role='switch']");
  if (el.closest("#tabs .tab")) return sfx("tab");
  setTimeout(() => {
    if (sndAny > t) return;                              // something louder already played for this click
    if (sw) { const s2 = sw.isConnected ? sw : document.querySelector(".orSwitch.on, .orSwitch"); return sfx(s2 && s2.classList.contains("on") ? "toggleOn" : "toggleOff"); }
    sfx("ui");
  }, 25);
}, true);
// 🪟 pop-ups
const showModal0 = showModal, hideModal0 = hideModal;
showModal = function () { const was = $("modal").hidden; const r = showModal0.apply(this, arguments); if (was) sfx("open"); return r; };
hideModal = function () { const was = !$("modal").hidden; const r = hideModal0.apply(this, arguments); if (was) sfx("close"); return r; };
// ❌ errors in the bottom notice
const showNotice0 = showNotice;
showNotice = function (text) {
  const r = showNotice0.apply(this, arguments);
  if (/^\s*(❌|⛔|🚫)|not enough|you need |can't |cannot /i.test(String(text || ""))) sfx("error");
  return r;
};
// 🔔 corner pop-ups: good news = chime, problems = warning, the rest = a soft ding (achievements and levels have their own)
const showAlert0 = showAlert;
showAlert = function (title, text, kind) {
  const r = showAlert0.apply(this, arguments), tt = String(title || "");
  if (/achievement|level/i.test(tt)) return r;
  if (kind === "good" || /^\s*🎁/.test(tt)) sfx("reward");
  else if (/fail|broke|liquidat|help|too late|crash/i.test(tt)) sfx("warn");
  else sfx("notify");
  return r;
};
// ⬆️ level-ups: 🦊 Gambler, 🦉 Investor, 🚚 Logistics
const addXpRaw0 = addXpRaw, addInvestXp0 = addInvestXp, addLogiXp0 = addLogiXp;
addXpRaw = function () { const b = levelInfo(state.casinoXp).level, r = addXpRaw0.apply(this, arguments); if (levelInfo(state.casinoXp).level > b) sfx("levelup"); return r; };
addInvestXp = function () { const b = investLevel(), r = addInvestXp0.apply(this, arguments); if (investLevel() > b) sfx("levelup"); return r; };
addLogiXp = function () { const b = logiLevel(), r = addLogiXp0.apply(this, arguments); if (logiLevel() > b) sfx("levelup"); return r; };
// 💰 the "welcome back" money (plays at the first click, since browsers stay silent until then)
const applyOffline0 = applyOffline;
applyOffline = function () { const r = applyOffline0.apply(this, arguments); sfxSoon("coinrain"); return r; };
// 🪙 a soft tick while money comes in on the Income page
let sndMoneyWas = state.money;
setInterval(() => { if (state.view === "income" && state.money > sndMoneyWas && !isPaused()) sfx("tick"); sndMoneyWas = state.money; }, 2000);
// ⏳ the last 10 seconds of a tax bill, and the moment time runs out
const taxTick0s = taxTick;
taxTick = function () {
  const wasPending = state.pendingTaxId;
  const r = taxTick0s.apply(this, arguments);
  if (wasPending == null && state.pendingTaxId != null) sfx("timeup");
  else if (state.taxDebts.some(d => d.timeLeft > 0 && d.timeLeft <= 10) && !isPaused()) sfx("countdown");
  return r;
};

/* ----- 🎰 casino ----- */
// 🪙 chips and bet spots
const SND_CHIP = ".chip, [data-seat], [data-bacspot], [data-bet], [data-chip], [data-freechip], [data-gcbet], [data-plinkobet], .spot";
$("casinoView").addEventListener("click", (e) => { if (e.isTrusted && e.target.closest(SND_CHIP)) sfx("chip"); }, true);
// 🃏 cards: one watcher for every card game (a new card = deal, a face-down card turned over = flip)
let sndCards = { n: 0, back: 0 };
let sndCardsPending = false;
new MutationObserver(() => {   // batched: counted once per frame, and only while the Casino is on screen
  if (sndCardsPending || state.view !== "casino") return;
  sndCardsPending = true;
  requestAnimationFrame(() => {
    sndCardsPending = false;
    const g = $("casinoGame"); if (!g) return;
    const n = g.getElementsByClassName("pcard").length, back = g.querySelectorAll(".pcard.back").length;
    if (sndCasLive()) {
      if (n > sndCards.n) { const k = Math.min(6, n - sndCards.n); for (let i = 0; i < k; i++) setTimeout(() => sfx("card"), i * 110); }
      else if (n === sndCards.n && back < sndCards.back) sfx("flip");
    }
    sndCards = { n, back };
  });
}).observe($("casinoGame"), { childList: true, subtree: true });
// 🔻 Plinko: a "plink" at every peg (higher as the ball falls), then a sound for the slot it lands in
const plinkoDrop0 = plinkoDrop;
let sndPegRun = -1e9;
plinkoDrop = function () {
  if (!sndCasLive()) return plinkoDrop0.apply(this, arguments);
  const n0 = plinko.balls.length, r = plinkoDrop0.apply(this, arguments), now = performance.now();
  // one ball's pegs at a time is enough (many balls at once would only be a blur of the same plinks)
  if (plinko.balls.length > n0 && now - sndPegRun > 140) {
    sndPegRun = now;
    for (let row = 0; row < PLINKO_ROWS; row++) setTimeout(() => sfx("peg", row), (row + 1) * SEG_MS);
  }
  return r;
};
const plinkoLand0 = plinkoLand;
plinkoLand = function (ball) {
  const r = plinkoLand0.apply(this, arguments), m = PLINKO_MULTS[ball.slot];
  sfx(m >= 10 ? "jackpot" : m >= 2 ? "win" : m >= 1 ? "plinkOk" : "plinkLow");
  return r;
};
// 🧬 Gene Cascade: reel ticks when a spin starts
const gcSpin0 = gcSpin;
gcSpin = function () { if (sndCasLive()) for (let i = 0; i < 7; i++) setTimeout(() => sfx("reel"), i * 55); return gcSpin0.apply(this, arguments); };
// 🎡 Roulette: the ball's clicks slow down with the wheel, then it drops into its pocket
const animateSpin0 = animateSpin;
animateSpin = function (table) {
  if (!sndCasLive()) return animateSpin0.apply(this, arguments);
  let t = 0, dt = 45;
  while (t < SPIN_MS - 700) { setTimeout(() => sfx("ball"), t); t += dt; dt = Math.min(420, dt * 1.07); }
  setTimeout(() => sfx("ballDrop"), SPIN_MS - 250);
  return animateSpin0.apply(this, arguments);
};
// 🪜 Sky Climb: a rising note for every step, a crash, and the cash-out
const climbDraw0 = climbDraw;
climbDraw = async function () {
  const r = await climbDraw0.apply(this, arguments);
  if (climb.crashed || !climb.active) { if (climb.crashed) sfx("lose"); } else sfx("climb", climb.step || 0);
  return r;
};
const climbCashOut0 = climbCashOut;
climbCashOut = function () { const was = climb.active, r = climbCashOut0.apply(this, arguments); if (was && !climb.active) sfx("win"); return r; };
// 🏆 every other game's result (roulette, blackjack, video poker, Hold'em, baccarat, Gene Cascade)
const casinoRecord0s = casinoRecord;
casinoRecord = function (w, r) {
  const res = casinoRecord0s.apply(this, arguments);
  if (w > 0 && !PLINKO_TABLES[currentGame] && !/^climb/.test(String(currentGame || ""))) {
    if (r >= w * 10) sfx("jackpot");
    else if (r > w * 1.01) sfx("win");
    else if (r < w * 0.99) sfx("lose");
  }
  return res;
};

/* =====================================================================
   🕹️ ARCADE (stage 3): 🚀 Nebula Strike, 🏎️ Rush Hour, ⛏️ Gold Mine. Retro sounds (square and noise).
   ===================================================================== */
Object.assign(SND, {
  laser:     { gap: 80,   play: () => { sndTone(sndJit(1400, 0.05), 0, 0.07, { type: "square", gain: 0.035, to: 600 }); } },
  hit:       { gap: 50,   play: () => { sndNoise(0.02, { gain: 0.05, hp: 2000 }); sndTone(300, 0, 0.03, { type: "square", gain: 0.03 }); } },
  // 💥 explosions: soft, short "poofs" (they happen a lot, so they stay in the background)
  boom:      { gap: 90,   play: () => { sndNoise(0.16, { gain: 0.05, hp: 500 }); sndTone(sndJit(140, 0.1), 0, 0.16, { gain: 0.05, to: 70, attack: 0.01 }); } },
  bigboom:   { gap: 250,  play: () => { sndNoise(0.45, { gain: 0.08, hp: 300 }); sndTone(100, 0, 0.5, { gain: 0.08, to: 45, attack: 0.02 }); sndNoise(0.2, { gain: 0.03, hp: 2000, delay: 0.15 }); } },
  hurt:      { gap: 300,  play: () => { sndTone(300, 0, 0.3, { type: "square", gain: 0.07, to: 80 }); sndNoise(0.15, { gain: 0.08, hp: 600 }); } },
  shieldUp:  { gap: 300,  play: () => { sndTone(400, 0, 0.25, { gain: 0.1, to: 1200 }); sndTone(1800, 0, 0.2, { gain: 0.03, delay: 0.15 }); } },
  shieldBreak: { gap: 300, play: () => { sndNoise(0.25, { gain: 0.12, hp: 4000 }); [2000, 2600, 1700].forEach((f, i) => sndTone(f, 0, 0.12, { type: "triangle", gain: 0.06, delay: i * 0.04 })); } },
  missile:   { gap: 200,  play: () => { sndTone(200, 0, 0.3, { type: "sawtooth", gain: 0.05, to: 900 }); sndNoise(0.3, { gain: 0.06, hp: 1200 }); } },
  overdrive: { gap: 1000, play: () => { sndTone(150, 0, 0.5, { type: "sawtooth", gain: 0.07, to: 1500 }); [523, 784, 1047, 1568].forEach((f, i) => sndTone(f, 0, 0.08, { type: "square", gain: 0.04, delay: 0.3 + i * 0.05 })); } },
  powerup:   { gap: 120,  play: () => { [523, 784, 1047, 1568].forEach((f, i) => sndTone(f, 0, 0.05, { type: "square", gain: 0.05, delay: i * 0.035 })); } },
  dust:      { gap: 40,   play: () => { sndTone(sndJit(2400, 0.08), 0, 0.03, { type: "square", gain: 0.025 }); } },
  alarm:     { gap: 3000, play: () => { [700, 500, 700, 500, 700, 500].forEach((f, i) => sndTone(f, 0, 0.14, { type: "square", gain: 0.05, delay: i * 0.17 })); } },
  arcadeWin: { gap: 2000, play: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => sndTone(f, 0, i === 5 ? 0.4 : 0.1, { type: "square", gain: 0.06, delay: i * 0.1 })); } },
  arcadeLose: { gap: 2000, play: () => { [392, 330, 262, 196].forEach((f, i) => sndTone(f, 0, i === 3 ? 0.45 : 0.16, { type: "square", gain: 0.05, delay: i * 0.17 })); } },
  // 🏎️ Rush Hour
  rcoin:     { gap: 40,   play: () => { sndTone(1568, 0, 0.05, { type: "square", gain: 0.04 }); sndTone(2093, 0, 0.1, { type: "square", gain: 0.04, delay: 0.05 }); } },
  near:      { gap: 80,   play: (combo = 1) => { sndNoise(0.12, { gain: 0.06, hp: 2500 }); sndTone(600 + Math.min(10, combo) * 60, 0, 0.12, { gain: 0.06, to: 900 + Math.min(10, combo) * 60 }); } },
  crash:     { gap: 300,  play: () => { sndNoise(0.35, { gain: 0.16, hp: 300 }); sndTone(110, 0, 0.3, { gain: 0.16, to: 45 }); sndNoise(0.1, { gain: 0.06, hp: 5000, delay: 0.05 }); } },
  nitro:     { gap: 500,  play: () => { sndTone(120, 0, 0.6, { type: "sawtooth", gain: 0.06, to: 600 }); sndNoise(0.6, { gain: 0.07, hp: 800 }); } },
  // ⛏️ Gold Mine
  dig:       { gap: 60,   play: () => { sndNoise(0.04, { gain: 0.08, hp: 800 }); sndTone(sndJit(180, 0.1), 0, 0.05, { gain: 0.06 }); } },
  step:      { gap: 60,   play: () => { sndTone(sndJit(250, 0.05), 0, 0.03, { type: "triangle", gain: 0.04 }); } },
  ore:       { gap: 80,   play: () => { sndTone(1800, 0, 0.1, { type: "triangle", gain: 0.08 }); sndTone(2700, 0, 0.14, { type: "triangle", gain: 0.06, delay: 0.04 }); } },
  thunk:     { gap: 300,  play: () => { sndTone(90, 0, 0.12, { gain: 0.1 }); } },
  lava:      { gap: 800,  play: () => { sndNoise(0.5, { gain: 0.12, hp: 300 }); sndTone(60, 0, 0.6, { gain: 0.12 }); } },
});

/* ----- 🚀 Nebula Strike ----- */
const shGun0 = shGun;               shGun = function () { const r = shGun0.apply(this, arguments); sfx("laser"); return r; };
const shHitEnemy0 = shHitEnemy;     shHitEnemy = function () { const r = shHitEnemy0.apply(this, arguments); sfx("hit"); return r; };
const shKill0 = shKill;             shKill = function (e) { const big = e && (e.boss || /brute|carrier|sentinel/.test(e.type || "")); const r = shKill0.apply(this, arguments); sfx(big ? "bigboom" : "boom"); return r; };
const shBoom0 = shBoom;             shBoom = function (x, y, rad) { const r = shBoom0.apply(this, arguments); sfx((rad || 0) >= 60 ? "bigboom" : "boom"); return r; };
const shHurt0 = shHurt;
shHurt = function (R) {
  const h = R.p.hearts, bl = R.blocks || 0, r = shHurt0.apply(this, arguments);
  if (R.p.hearts < h) sfx("hurt"); else if ((R.blocks || 0) > bl) sfx("shieldBreak");
  return r;
};
const shUseShield0 = shUseShield;   shUseShield = function (R) { const was = R && R.p.shield; const r = shUseShield0.apply(this, arguments); if (R && R.p.shield && !was) sfx("shieldUp"); return r; };
const shUseSpecial0 = shUseSpecial; shUseSpecial = function (R) { const n = R && R.p.ammo; const r = shUseSpecial0.apply(this, arguments); if (R && R.p.ammo < n) sfx("missile"); return r; };
const shUseOverdrive0 = shUseOverdrive; shUseOverdrive = function (R) { const t = R && R.odT; const r = shUseOverdrive0.apply(this, arguments); if (R && R.odT > (t || 0)) sfx("overdrive"); return r; };
const shCollect0 = shCollect;       shCollect = function (R, k) { const r = shCollect0.apply(this, arguments); sfx(k && k.k === "dust" ? "dust" : "powerup"); return r; };
const shBossMake0 = shBossMake;     shBossMake = function () { sfx("alarm"); return shBossMake0.apply(this, arguments); };
const shBossKilled0 = shBossKilled; shBossKilled = function () { const r = shBossKilled0.apply(this, arguments); sfx("bigboom"); setTimeout(() => sfx("arcadeWin"), 500); return r; };
const shWin0 = shWin;               shWin = function () { const r = shWin0.apply(this, arguments); setTimeout(() => sfx("arcadeWin"), 300); return r; };
const shLose0 = shLose;             shLose = function () { const r = shLose0.apply(this, arguments); sfx("arcadeLose"); return r; };

/* ----- 🏎️ Rush Hour: compare the race before and after each frame ----- */
const rhStep0 = rhStep;
rhStep = function (dt) {
  const R = rhR;
  const b = R ? { coins: R.coins, near: R.near, dents: R.dents, nitroT: R.nitroT, shieldT: R.shieldT, fuel: R.fuel, magnetT: R.magnetT, end: R.end } : null;
  const r = rhStep0.apply(this, arguments);
  if (R && b) {
    if (R.coins > b.coins) sfx("rcoin");
    if (R.near > b.near) sfx("near", R.combo);
    if (R.dents < b.dents) sfx("crash");
    else if (b.shieldT > 0 && !(R.shieldT > 0) && R.hurtT > 0) sfx("shieldBreak");
    if ((R.shieldT || 0) > (b.shieldT || 0) || (R.magnetT || 0) > (b.magnetT || 0) || (R.fuel || 0) > (b.fuel || 0) + 1) sfx("powerup");
    if (R.end && !b.end) setTimeout(() => sfx(R.dents <= 0 ? "arcadeLose" : "arcadeWin"), 400);
  }
  return r;
};
const rhNitro0 = rhNitro;           rhNitro = function () { const t = rhR && rhR.nitroT; const r = rhNitro0.apply(this, arguments); if (rhR && rhR.nitroT > (t || 0)) sfx("nitro"); return r; };

/* ----- ⛏️ Gold Mine ----- */
const mineStep0 = mineStep;
mineStep = function () {
  const R = M.run;
  const b = R ? { x: R.x, y: R.y, bag: R.bag.length, chests: R.chests || 0, flows: R.flows.length, hits: R.hits.reduce((a, v) => a + v, 0) } : null;
  const r = mineStep0.apply(this, arguments);
  if (R && b && M.run === R) {
    if (R.flows.length > b.flows) sfx("lava");
    else if ((R.chests || 0) > b.chests) sfx("reward");
    else if (R.bag.length > b.bag) sfx("ore");
    else if (R.x !== b.x || R.y !== b.y) sfx("step");
    else if (R.hits.reduce((a, v) => a + v, 0) > b.hits) sfx("dig");
    else if (/Bedrock|Lava!/.test(R.msg || "")) sfx("thunk");
  }
  return r;
};
const mineFinish0 = mineFinish;     mineFinish = function (rescued) { const r = mineFinish0.apply(this, arguments); sfx(rescued ? "arcadeWin" : "arcadeLose"); return r; };
const openChest0 = openChest;       openChest = function () { const r = openChest0.apply(this, arguments); sfx("coinrain"); return r; };

/* =====================================================================
   🌌 SPACE and 🐾 PETS (stage 4)
   ===================================================================== */
Object.assign(SND, {
  launch:  { gap: 400, space: true, play: () => { sndNoise(0.6, { gain: 0.08, hp: 600 }); sndTone(120, 0, 0.6, { gain: 0.08, to: 500, attack: 0.1 }); } },
  ping:    { gap: 400, space: true, play: () => { sndTone(1400, 0, 0.5, { gain: 0.1 }); sndTone(1400, 0, 0.4, { gain: 0.035, delay: 0.28 }); sndTone(1400, 0, 0.3, { gain: 0.015, delay: 0.52 }); } },
  hum:     { gap: 4000, space: true, play: () => { sndTone(55, 0, 1.8, { type: "sawtooth", gain: 0.03, attack: 0.4 }); sndTone(55.8, 0, 1.8, { type: "sawtooth", gain: 0.03, attack: 0.4 });
    sndTone(110, 0, 1.8, { gain: 0.05, attack: 0.5 }); sndTone(1760, 0, 0.9, { gain: 0.01, attack: 0.5, delay: 0.5 }); } },
  warp:    { gap: 1500, space: true, play: () => { sndTone(300, 0, 0.45, { gain: 0.08, to: 2400 }); sndTone(2400, 0, 0.4, { gain: 0.05, to: 400, delay: 0.4 }); sndNoise(0.5, { gain: 0.04, hp: 3000, delay: 0.1 }); } },
  // 🕷️ the Nano Spider Nest
  chirp:   { gap: 80,  play: () => { sndTone(sndJit(3000, 0.05), 0, 0.04, { type: "square", gain: 0.025, to: 2200 }); sndTone(2600, 0, 0.03, { type: "square", gain: 0.02, delay: 0.05 }); } },
  peek:    { gap: 600, play: () => { [2200, 2600, 3100].forEach((f, i) => sndTone(f, 0, 0.05, { type: "square", gain: 0.03, delay: i * 0.08 })); } },
  angry:   { gap: 800, play: () => { sndTone(420, 0, 0.12, { type: "sawtooth", gain: 0.05, to: 260 }); sndTone(400, 0, 0.16, { type: "sawtooth", gain: 0.05, to: 220, delay: 0.14 }); } },
  happy:   { gap: 600, play: () => { [2600, 3200, 3600].forEach((f, i) => sndTone(f, 0, 0.06, { type: "triangle", gain: 0.05, delay: i * 0.06 })); } },
  // 🤖 Digy and 🐼 Bao
  beep:    { gap: 200, play: () => { sndTone(880, 0, 0.06, { type: "square", gain: 0.045 }); sndTone(1320, 0, 0.07, { type: "square", gain: 0.045, delay: 0.08 }); } },
  pop:     { gap: 200, play: () => { sndTone(300, 0, 0.07, { gain: 0.14, to: 900 }); sndTone(1800, 0, 0.04, { gain: 0.04, delay: 0.05 }); } },
});

/* ----- 🌌 space ----- */
const spLaunch0 = spLaunch;         spLaunch = function () { const n = SP.trips.length, r = spLaunch0.apply(this, arguments); if (SP.trips.length > n) sfx("launch"); return r; };
const spSendGift0 = spSendGift;     spSendGift = function () { const n = SP.trips.length, r = spSendGift0.apply(this, arguments); if (SP.trips.length > n) sfx("launch"); return r; };
const spHarvLaunch0 = spHarvLaunch; spHarvLaunch = function () { const r = spHarvLaunch0.apply(this, arguments); sfx("launch"); return r; };
const spDriftExplore0 = spDriftExplore; spDriftExplore = function () { const b = SP.drift.scout; const r = spDriftExplore0.apply(this, arguments); if (SP.drift.scout && SP.drift.scout !== b) sfx("launch"); return r; };
const rfSend0 = rfSend;             rfSend = function (id, escort, t0, auto) { const r = rfSend0.apply(this, arguments); if (!auto) sfx("launch"); return r; };
const cmLaunch0 = cmLaunch;         cmLaunch = function (o, S, t0, auto) { const r = cmLaunch0.apply(this, arguments); if (!auto) sfx("launch"); return r; };
const rfScanDo0 = rfScanDo;         rfScanDo = function () { const r = rfScanDo0.apply(this, arguments); sfx("ping"); return r; };
// 🌀 the Rift hums when you open its page; a warp sweep when a ⚡ Warp Surge starts
let sndPage = null;
const spApplyPage0 = spApplyPage;
spApplyPage = function () { const r = spApplyPage0.apply(this, arguments); if (state.logiPage === "rift" && sndPage !== "rift" && typeof RF !== "undefined" && RF.open) sfx("hum"); sndPage = state.logiPage; return r; };
let sndWarp = typeof RF !== "undefined" ? RF.warpUntil || 0 : 0;
setInterval(() => { if (typeof RF === "undefined") return; const w = RF.warpUntil || 0; if (w > sndWarp && w > Date.now()) sfx("warp"); sndWarp = w; }, 1000);

/* ----- 🐾 pets ----- */
const nestPlay0 = nestPlay;
nestPlay = function (steps) {
  const f = (steps || []).map(x => x[0]);
  sfx(f.includes("annoyed") ? "angry" : f.includes("peek-3") ? "peek" : f.includes("happy") ? "happy" : "chirp");
  return nestPlay0.apply(this, arguments);
};
const digyPoke0 = digyPoke;         digyPoke = function () { const r = digyPoke0.apply(this, arguments); if (typeof digyOn === "function" && digyOn()) sfx("beep"); return r; };
const digyHaul0 = digyHaul;         digyHaul = function (t) { const r = digyHaul0.apply(this, arguments); if (Date.now() - t < 5000) sfx("beep"); return r; };
const baoDeliver0 = baoDeliver;     baoDeliver = function () { const r = baoDeliver0.apply(this, arguments); sfx("pop"); return r; };
