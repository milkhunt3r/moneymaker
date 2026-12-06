/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🎵 MUSIC: real music files (assets/music/*.mp3), played through the same Web Audio as the sound effects
   (js/22c-audio.js), but with their own volume.
   · ⚙️ Settings → Sound: "Music" volume (0–100, default 40, state.musVol: a screen preference) and
     "Mute all sound" mutes the music too.
   · A track is only downloaded when it's needed (the next one is loaded a little before), and it loops.
   · Every 0.25 s the game asks "which track should play now?" (musWant) and fades over to it, so no other
     code has to start or stop music. Silent while the tab is hidden or a game is paused.
   · Now: 🚀 Nebula Strike, every level (1–6). A level without its own boss track keeps its music for the boss;
     level 6 switches to the Scrap King track at the ⚠️ warning.
   ===================================================================== */
const MUS = {
  sh1:     "assets/music/sh-level1.mp3",
  sh2:     "assets/music/sh-level2.mp3",
  sh3:     "assets/music/sh-level3.mp3",
  sh4:     "assets/music/sh-level4.mp3",
  sh5:     "assets/music/sh-level5.mp3",
  sh6:     "assets/music/sh-level6.mp3",
  sh6boss: "assets/music/sh-boss6.mp3",
};
// 🔉 per-track loudness (1 = normal): Nebula Strike music sits 10% lower under the shooting
const musTrackVol = (k) => k.startsWith("sh") ? 0.9 : 1;
const musVol = () => (typeof state.musVol === "number" ? Math.max(0, Math.min(100, state.musVol)) : 40);
const musOn = () => !state.sndMute && musVol() > 0;
let musOut = null, musCur = null;   // musCur = { k, el, g }
const musEls = {};                  // the <audio> of each track, made the first time it's needed

function musGainNow() { return musOn() ? Math.pow(musVol() / 100, 1.6) * 0.8 : 0; }
function musSetup() {
  if (musOut || !sndCtx) return !!musOut;
  musOut = sndCtx.createGain(); musOut.gain.value = musGainNow(); musOut.connect(sndCtx.destination);
  return true;
}
const musLevel = () => { if (musOut) musOut.gain.setTargetAtTime(musGainNow(), sndCtx.currentTime, 0.1); };
function musEl(k) {   // the track's <audio>, routed into the music volume
  let m = musEls[k];
  if (!m) {
    const el = new Audio(); el.src = MUS[k]; el.loop = true; el.preload = "auto";
    m = musEls[k] = { k, el, g: null };
    try { const src = sndCtx.createMediaElementSource(el), g = sndCtx.createGain(); g.gain.value = 0; src.connect(g); g.connect(musOut); m.g = g; } catch (e) {}
  }
  return m;
}
const musPreload = (k) => { if (MUS[k] && musSetup()) musEl(k); };
function musFade(m, to, sec) {
  if (!m || !m.g) return;
  const t = sndCtx.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(to, t + sec);
}
function musGo(k) {
  if ((musCur && musCur.k) === k) { if (musCur && musCur.el.paused) { musCur.el.play().catch(() => {}); musFade(musCur, musTrackVol(k), 0.4); } return; }
  const old = musCur;
  if (old) { musFade(old, 0, 1.2); setTimeout(() => { if (musCur !== old) old.el.pause(); }, 1300); }
  musCur = null;
  if (!k) return;
  const m = musEl(k);
  m.el.currentTime = 0; m.el.play().catch(() => {});
  musFade(m, musTrackVol(k), old ? 1.2 : 0.6);
  musCur = m;
}
function musHold() {   // a pause: quietly stop the current track where it is (it carries on from there)
  if (!musCur || musCur.el.paused) return;
  const m = musCur; musFade(m, 0, 0.3); setTimeout(() => { if (musCur === m && musWant() !== m.k) m.el.pause(); }, 350);
}

// 🎯 which track should play right now?
function musWant() {
  if (typeof shR !== "undefined" && shR && MUS["sh" + shR.lv] && !shR.end && typeof shVisible === "function" && shVisible()) {
    if (shR.paused) return "hold";
    const boss = "sh" + shR.lv + "boss";
    return MUS[boss] && ["warn", "boss", "dying", "won"].includes(shR.phase) ? boss : "sh" + shR.lv;
  }
  return null;
}
setInterval(() => {
  if (!sndReady || !sndCtx || document.hidden) return;
  const w = musWant();
  if (!musOut && !w) return;
  if (!musSetup()) return;
  if (w && MUS[w + "boss"]) musPreload(w + "boss");   // the boss music is ready before the boss
  if (w === "hold") return musHold();
  if (w && musOn() && sndCtx.state !== "running") sndCtx.resume().catch(() => {});
  musGo(w);
}, 250);
const musPlaying = () => !!(musCur && !musCur.el.paused);
