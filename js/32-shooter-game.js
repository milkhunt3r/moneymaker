/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🚀 NEBULA STRIKE: the game (canvas 960 × 540, fixed 60 steps per second).
   - A level is a stream of enemy waves (picked at random from the level's list, closer together as it goes on),
     📦 supply ships every 20–28 s (special weapon or a life), then a ⚠️ boss.
   - The run is not saved: leaving the page pauses it, reloading drops it (levels are free to replay).
   ===================================================================== */
const SHW = 960, SHH = 540, SH_DT = 1 / 60;
let shR = null;                                  // the run in progress
const shKeys = {};
let shRaf = 0, shLast = 0, shAcc = 0, shCtx = null, shCanvas = null, shTouchUI = false;
const shRand = (a, b) => a + Math.random() * (b - a);
const shPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shClamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ----- per-level setup: waves [weight, from second], gap between waves (start → end), speed, enemy fire, enemy HP, bullet speed ----- */
const SH_CFG = [
  { waves: { line: [3, 0], junk: [2.5, 0], vee: [2, 20], sine: [2, 35], rocks: [2, 0], gunners: [1.5, 50], mines: [1, 110] },
    gap: [4.2, 2.8], spd: 1, fire: 0.6, hp: 1, bs: 210, boss: "crab" },
  { waves: { line: [2, 0], junk: [2, 0], sentinel: [1.2, 40], vee: [2, 0], sine: [2, 0], rocks: [1.5, 0], gunners: [2, 0], mines: [1.5, 0], column: [1.5, 30], brute: [1, 60], swarm: [1, 90] },
    gap: [3.6, 2.3], spd: 1.1, fire: 0.85, hp: 1.6, bs: 250, boss: "hive" },
  { waves: { line: [1.5, 0], junk: [1.5, 0], sentinel: [1.6, 0], vee: [2, 0], sine: [2, 0], rocks: [1, 0], gunners: [2, 0], mines: [1.5, 0], column: [1.5, 0], brute: [1.5, 40], swarm: [2, 0], homers: [2, 30] },
    gap: [3.0, 1.8], spd: 1.2, fire: 1.1, hp: 2.3, bs: 285, boss: "taxman" },
  // 🏴‍☠️ level 4: two bosses (Captain Cutlass after the first stretch of waves, Admiral Dreadmaw after the second)
  { waves: { skiff: [1.6, 0], raider: [1.6, 0], line: [1, 0], junk: [1.5, 0], sentinel: [1.6, 0], vee: [2, 0], sine: [1.5, 0], rocks: [2.2, 0], gunners: [2, 0], mines: [2.5, 0], column: [1.5, 0], brute: [1.6, 0], swarm: [2, 0], homers: [2, 0] },
    gap: [3.2, 2.4], spd: 1.25, fire: 1.85, hp: 2.6, bs: 300, bosses: ["cutlass", "dreadmaw"],
    minOnScreen: 4, filler: [1.6, 2.6] },   // never a quiet moment: a new wave comes early below 4 enemies, plus a steady drift of mines and asteroids,
  // 🗺️ level 5: survive 5 minutes, no boss. "ramp" sets how busy it gets over time:
  // [from second, refill below N enemies, seconds between waves, seconds between single mines/rocks]
  { waves: { shark: [1.6, 0], powder: [1.6, 0], skiff: [1.2, 0], raider: [1.2, 0], line: [1, 0], junk: [1.5, 0], sentinel: [1.4, 0], vee: [1.5, 0], sine: [1.2, 0],
      rocks: [2.2, 0], gunners: [1.6, 0], mines: [2.5, 0], column: [1, 0], brute: [1.2, 0], swarm: [1.6, 0], homers: [1.6, 0] },
    gap: [3.2, 3.2], spd: 1.25, fire: 1.85, hp: 2.6, bs: 300, survive: 300, filler: [1.6, 2.6], minOnScreen: 4, obstacles: true,
    ramp: [[0, 4, 3.2, 2.2], [60, 5, 2.6, 1.8], [120, 7, 2.1, 1.4], [240, 8, 1.85, 1.25], [270, 9, 1.6, 1.0]] },
  // 👑 level 6: the Boss Graveyard. 2 minutes as busy as level 5 between 120 and 240 s (about 8–9 enemies),
  // junk asteroids and wrecks you can't destroy, then the Scrap King (4 phases)
  { waves: { line: [1, 0], junk: [1.6, 0], sentinel: [1.3, 0], vee: [1.5, 0], sine: [1.2, 0], rocks: [2, 0], gunners: [1.6, 0], mines: [1.8, 0], column: [1, 0],
      brute: [1.2, 0], swarm: [1.6, 0], homers: [1.6, 0], skiff: [1.2, 0], raider: [1.2, 0], shark: [1, 0], powder: [1, 0] },
    gap: [2.1, 1.85], spd: 1.25, fire: 1.85, hp: 2.6, bs: 300, boss: "king", minOnScreen: 8, filler: [1.3, 2.1], obstacles: true,
    preload: ["boss-king2", "boss-king3", "boss-king4", "king-rock", "junk-small", "junk-medium", "junk-big", "obst-wreck", "obst-girder"] },
];
// enemy base stats (HP × the level's hp factor; ✨ stardust × 1 / 1.5 / 2 by level)
const SH_EN = {
  drone: { hp: 2, r: 18, dust: 1 }, darter: { hp: 1, r: 14, dust: 1 }, weaver: { hp: 2, r: 19, dust: 2 },
  gunner: { hp: 5, r: 24, dust: 4 }, mine: { hp: 3, r: 16, dust: 2 }, brute: { hp: 28, r: 38, dust: 12 },
  homer: { hp: 2, r: 15, dust: 2 }, tiny: { hp: 1, r: 11, dust: 1 }, carrier: { hp: 4, r: 24, dust: 3 },
  rock: { hp: 4, r: 24, dust: 1 }, tmissile: { hp: 2, r: 12, dust: 0 },
  junk: { hp: 2, r: 17, dust: 1 }, sentinel: { hp: 6, r: 22, dust: 4 },
  shark: { hp: 3, r: 18, dust: 2 }, powder: { hp: 5, r: 22, dust: 3 },
  orock: { hp: 1e9, r: 40, dust: 0 }, mast: { hp: 1e9, r: 24, dust: 0 },   // 🪨 indestructible obstacles (dodge them)
  wreck: { hp: 1e9, r: 46, dust: 0 }, girder: { hp: 1e9, r: 30, dust: 0 },   // 👑 level 6 wrecks
  orbit: { hp: 2, r: 15, dust: 1 },   // 👑 the Scrap King's orbiting rocks
  skiff: { hp: 6, r: 26, dust: 3 }, raider: { hp: 3, r: 22, dust: 2 }, hook: { hp: 1, r: 13, dust: 0 },
};
// ⭐ score: points for every destroyed enemy (asteroids by size) and boss
const SH_POINTS = { drone: 100, darter: 100, weaver: 150, gunner: 300, mine: 200, brute: 1000, homer: 200, tiny: 50, carrier: 250, tmissile: 100, junk: 120, sentinel: 400, skiff: 350, raider: 250, hook: 50, shark: 300, powder: 300 };
const SH_BOSS_POINTS = { crab: 5000, hive: 10000, taxman: 20000, cutlass: 15000, dreadmaw: 30000, king: 60000 };
const shPoints = (e) => e.type === "rock" ? Math.round(e.size * 3 / 10) * 10 : e.type === "orbit" ? 150 : SH_POINTS[e.type] || 0;
// 🎁 special weapons (ammo × the Special ammo upgrade)
const SH_SPECIAL = {
  missile: { ammo: 8, icon: "🚀", name: "Homing missiles", cd: 0.25 },
  laser:   { ammo: 3, icon: "⚡", name: "Laser beam", cd: 0.9 },
  spread:  { ammo: 6, icon: "💠", name: "Nova spread", cd: 0.35 },
};

/* 🔥 COMBO: enemies destroyed in a row without losing a life (a shield block keeps it).
   The streak sets the score multiplier: ×2 from 10 kills, ×3 from 25, ×4 from 50, ×5 from 100 (boss points too). */
const SH_COMBO = [0, 10, 25, 50, 100];
const shMult = (n) => SH_COMBO.filter(k => n >= k).length;
const SH_COMBO_COL = ["#ffffff", "#7ad7ff", "#8dff8a", "#ffd34d", "#ff7a3b"];
/* ⚡ OVERDRIVE (upgrade, after level 4): the bar fills as you kill (each kill adds its stardust value, 1–5;
   boss damage adds 1 per 2% of its health). Full at SH_OD_FULL: press the key / button for 3, 4 or 5 s of super-fire
   (fire rate × SH_OD_RATE plus two extra angled bolts every volley). The bar doesn't fill while overdrive runs. */
const SH_OD_FULL = 40, SH_OD_RATE = 2.5;
function shOdCharge(R, v) {
  if (!R.st.od || R.odT > 0 || R.od >= SH_OD_FULL) return;
  R.od = Math.min(SH_OD_FULL, R.od + v * (R.st.odMul || 1));
  if (R.od >= SH_OD_FULL) shText(R.p.x, R.p.y - 70, t("⚡ OVERDRIVE READY!"), "#ffb13b");
}
function shUseOverdrive(R) {
  if (!R || !R.st.od || R.od < SH_OD_FULL || R.odT > 0 || R.phase === "dead" || R.phase === "intro" || R.end) return;
  R.od = 0; R.odT = R.st.od; R.odUsed++;
  shRing(R.p.x, R.p.y, 90, "rgba(255,170,60,0.95)"); shFx(R.p.x, R.p.y, 22, "#ffb13b", 240, 3);
  shText(R.p.x, R.p.y - 46, t("⚡ OVERDRIVE!"), "#ffb13b");
}
const shBossList = (R) => R.cfg.bosses || (R.cfg.boss ? [R.cfg.boss] : []);
function shStats() {
  // (an upgrade switched ⛔ off in the upgrades page counts as not bought, for challenge runs)
  const id = SH.ship, s = SH_SHIPS[id], u = (k) => shUpOn(id, k) ? shUp(id, k) : 0, shJy = (ship, k) => shUpOn(ship, k) && shJy0(ship, k);
  return { id, speed: s.speed, hearts: s.hearts + u("hull") + (shJy(id, "life") ? 1 : 0), dmg: s.dmg * (1 + 0.15 * u("dmg")), dmgMul: 1 + 0.15 * u("dmg"),
    rate: s.rate * (1 + 0.1 * u("rate")), shieldCd: 15 - u("shieldCd"), shieldTime: 1.5 + 0.1 * u("shieldTime"),
    ammo: 1 + 0.25 * u("ammo"), magnet: [0, 90, 150, 220][u("magnet")], od: SH.done >= 4 ? [0, 3, 4, 5][u("overdrive")] : 0, gun: s.gun, w: s.w, hit: s.hit, img: shSkinImg(id),
    // 🗑️ Junkyard upgrades
    shields: shJy(id, "shield2") ? 2 : 1, fury: shJy(id, "fury"), rage: shJy(id, "rage"), odMul: shJy(id, "od2") ? 1.5 : 1, openShield: shJy(id, "openshield") };
}

/* ---------------------------------------------------------------------
   ▶ START / END
   --------------------------------------------------------------------- */
function shStart(lv) {
  if (!shUnlocked() || lv < 1 || lv > SH_LEVELS.length || lv > SH.done + 1) return;
  if (state.gameFull) gfEnter("sh");   // ⛶ "Play in full screen" (Play is a click, so the browser allows it)
  const st = shStats(), L = SH_LEVELS[lv - 1], cfg = SH_CFG[lv - 1];
  shR = { lv, L, cfg, st, t: 0, phase: "intro", bgX: 0,
    p: { x: 150, y: SHH / 2, hearts: st.hearts, inv: 2, cool: 0, shield: 0, shieldCd: 0, charges: st.shields, furyT: 0, open: st.openShield, special: null, ammo: 0, spCool: 0, tdx: 0, tdy: 0 },
    en: [], pb: [], eb: [], fx: [], pk: [], beams: [], laser: 0, boss: null,
    nextWave: 3, nextCarrier: 16, segStart: 0, bossIdx: 0, kills: 0, streak: 0, bestStreak: 0, mult: 1, od: 0, odT: 0, odUsed: 0, dust: 0, score: 0, hits: 0, blocks: 0, shake: 0, banner: null, paused: false, end: null,
    stars: Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * SHW, y: Math.random() * SHH, z: i % 3 })),
    planet: { x: SHW + 200, y: shRand(120, 420), r: Math.round(shRand(50, 90)), next: 40 } };
  shR.banner = cfg.survive ? { big: t(`Level ${lv}`), small: t("Survive for 5 minutes!"), life: 3 } : { big: t(`Level ${lv}`), small: t(L.name), life: 3 };
  SH.runs++; save();
  [st.img, L.img, `bg-level${lv}`, ...(cfg.survive ? ["rock-skull", "obst-rock", "obst-mast"] : [`bg-boss${lv}`]), ...(cfg.preload || []), "rock-small", "rock-medium", "rock-big", ...Object.values(SH_EN_PIC).map(p => p[0]),
    ...(cfg.bosses || (cfg.boss ? [cfg.boss] : [])).flatMap(k => [SH_BOSS[k].img, SH_BOSS[k].dmgImg || SH_BOSS[k].img])].forEach(shImg);
  renderShooter(); shKick();
}
// 🏅 best score per level (any run: won, lost or quit)
function shRecordScore(R) {
  if (!R || R.scored) return; R.scored = true;
  SH.bestScore = SH.bestScore || {};
  R.newBest = R.score > 0 && R.score > (SH.bestScore[R.lv] || 0);
  R.newStreak = R.bestStreak >= 10 && R.bestStreak > (SH.bestStreak || 0);
  if (R.bestStreak > (SH.bestStreak || 0)) SH.bestStreak = R.bestStreak;
  if (R.newBest) SH.bestScore[R.lv] = R.score;
}
function shQuit() {
  gfExit();
  shRecordScore(shR);
  shR = null; shStop(); save(); renderShooter();
}
function shWin() {
  const R = shR, L = R.L, first = SH.done < R.lv;
  // 🏴‍☠️ the pirate level opens a loot box instead (rolled and paid right away, revealed when you open it)
  const loot = L.loot ? shLootRoll() : null;
  const lootMin = loot && loot.min ? Math.round(shRand(loot.min[0], loot.min[1])) : 0;
  const money = loot ? (loot.k === "pet" ? 0 : Math.round(lootMin * 60 * mineBase())) : shReward(L, first), dust = Math.round((first ? L.dustFirst : L.dustAgain) * (1 + alienBonus("dust")));
  if (loot) { SH.loots = (SH.loots || 0) + 1; if (loot.k === "pet") state.pet = { owned: true, pending: true, at: Date.now(), name: "Mochi", pets: 0, taps: 0 }; }   // pet pending: revealed when the chest is opened
  state.money += money; clickedThisSecond += money; SH.earned += money;   // counts as income (taxes)
  SH.dust += dust; SH.dustAll += dust; R.dust += dust;
  if (first) SH.done = R.lv;
  SH.wins++; if (!R.cfg.survive) SH.bossKills++; SH.clears[R.lv] = (SH.clears[R.lv] || 0) + 1;
  if (!R.hits) SH.perfect++;
  if (!R.cfg.survive && (!SH.best[R.lv] || R.t < SH.best[R.lv])) SH.best[R.lv] = Math.round(R.t);
  shRecordScore(R);
  R.end = { win: true, first, money, bonus: dust, loot: loot && { k: loot.k, name: loot.name, min: lootMin }, opened: false };
  save(); updateCounter(); shShowEnd();
}
function shLose() {
  const R = shR;
  shRecordScore(R);
  if (R.cfg.survive) { R.end = { win: false, pct: Math.min(99, Math.floor(Math.max(0, R.t - 2.5) / R.cfg.survive * 100)) }; save(); return shShowEnd(); }
  const n = shBossList(R).length, seg = R.L.len + 60;
  R.end = { win: false, pct: Math.min(99, Math.floor((R.bossIdx * seg + Math.min(seg, R.t - R.segStart)) / (n * seg) * 100)) };
  save(); shShowEnd();
}

/* ---------------------------------------------------------------------
   👾 SPAWNING
   --------------------------------------------------------------------- */
function shAdd(type, x, y, o = {}) {
  const R = shR, d = SH_EN[type];
  const e = { type, x, y, y0: y, vx: -120, vy: 0, t: 0, hp: d.hp * (type === "carrier" ? 1 : R.cfg.hp), r: d.r, dust: d.dust, flash: 0, rot: 0, ph: 0, ...o };
  R.en.push(e); return e;
}
const SH_WAVES = {
  line(R, s) { const y = shRand(70, SHH - 70); for (let i = 0; i < 5; i++) shAdd("drone", SHW + 40 + i * 55, y, { vx: -150 * s, ph: i * 0.7 }); },
  vee(R, s) { const y = shRand(110, SHH - 110); [0, 1, -1, 2, -2].forEach((k) => shAdd("darter", SHW + 40 + Math.abs(k) * 42, y + k * 34, { vx: -280 * s })); },
  sine(R, s) { const y = shRand(150, SHH - 150), amp = shRand(70, 110); for (let i = 0; i < 6; i++) shAdd("weaver", SHW + 40 + i * 58, y, { vx: -130 * s, amp, ph: -i * 0.55 }); },
  gunners(R, s) {
    const n = R.lv === 3 ? 3 : 2, ys = [shRand(80, 200), shRand(340, 460), shRand(220, 320)];
    for (let i = 0; i < n; i++) shAdd("gunner", SHW + 50 + i * 30, ys[i], { vx: -160 * s, stopX: shRand(700, 830), stay: 5 + R.lv, fireAt: 0.8 + i * 0.5 });
  },
  rocks(R, s) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      // 🪨 small, medium or big (painted pictures); bigger rocks are tougher and worth more
      const tier = shPick(["small", "small", "small", "medium", "medium", "big"]);
      const size = Math.round({ small: 18, medium: 25, big: 34 }[tier] + shRand(-1, 1));
      shAdd("rock", SHW + 40 + i * shRand(40, 90), shRand(50, SHH - 50), { vx: -shRand(90, 170) * s, vy: shRand(-25, 25), r: size * 0.85, hp: Math.round(size / 6) * R.cfg.hp, size, tier, v: i % 4, spin: shRand(-1.5, 1.5) });
    }
  },
  // 🦈 sea shark: always alone, very fast, swims in a big wave
  shark(R, s) { shAdd("shark", SHW + 50, shRand(110, SHH - 110), { vx: -430 * s, amp: shRand(60, 110), ph: Math.random() * 6, freq: 3.2 }); },
  // 🐒 powder monkey: parks on the right, dashes up and down and fires one big aimed cannonball
  powder(R, s) { shAdd("powder", SHW + 50, shRand(80, SHH - 80), { vx: -240 * s, stopX: shRand(800, 880), vy: shPick([-260, 260]), stay: 9, fireT: 0.8 }); },
  rock1(R, s) {
    const tier = shPick(["small", "medium", "medium", "big", "big"]);
    const size = Math.round({ small: 18, medium: 25, big: 34 }[tier] + shRand(-1, 1));
    shAdd("rock", SHW + 40, shRand(50, SHH - 50), { vx: -shRand(90, 160) * s, vy: shRand(-20, 20), r: size * 0.85, hp: Math.round(size / 6) * R.cfg.hp, size, tier, v: Math.floor(Math.random() * 4), spin: shRand(-1.5, 1.5) });
  },
  mines(R, s) { for (let i = 0; i < 3 + (R.lv > 1 ? 1 : 0); i++) shAdd("mine", SHW + 40 + i * 70, shRand(70, SHH - 70), { vx: -75 * s }); },
  brute(R, s) { shAdd("brute", SHW + 70, shRand(140, SHH - 140), { vx: -110 * s, stopX: shRand(740, 800), stay: 9, fireAt: 1.2 }); },
  column(R, s) {
    const gap = Math.floor(shRand(1, 6));
    for (let i = 0; i < 8; i++) if (i !== gap && i !== gap + 1) shAdd("drone", SHW + 40, 40 + i * 65, { vx: -130 * s, ph: 0, still: true });
  },
  swarm(R, s) {
    const top = Math.random() < 0.5, y = top ? shRand(90, 200) : shRand(340, 450);
    for (let i = 0; i < 9; i++) shAdd("tiny", SHW + 30 + i * 34, y, { vx: -240 * s, amp: 60, ph: -i * 0.45, freq: 3.2 });
  },
  // 🤖 junk bots: drift in, and charge straight ahead when they line up with your ship
  junk(R, s) {
    const n = R.lv === 1 ? 2 + Math.floor(Math.random() * 2) : R.lv === 2 ? 3 : 4 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) shAdd("junk", SHW + 40 + i * 70, shRand(70, SHH - 70), { vx: -90 * s, ph: i * 1.3 });
  },
  // 🔴 laser sentinels: park on the right, show a warning line, then fire a beam across the screen (3 times)
  sentinel(R, s) {
    const n = R.lv === 3 ? 2 : 1;
    for (let i = 0; i < n; i++) shAdd("sentinel", SHW + 50, i ? SHH - 120 : 120, { vx: -170 * s, stopX: SHW - 70 - i * 80, wait: i * 0.9, shots: 0 });
  },
  // 🏴‍☠️ cannon skiffs: a pair (top and bottom) that stops and lobs arcing cannonballs, then sails away
  skiff(R, s) {
    [90, SHH - 70].forEach((y, i) => shAdd("skiff", SHW + 60 + i * 50, y, { vx: -150 * s, stopX: shRand(640, 800), volleys: 0, fireT: 0.8 + i * 0.6 }));
  },
  // 🪝 grapple raider: lines up with you and throws a hook on a chain (2 throws)
  raider(R, s) { shAdd("raider", SHW + 50, shRand(100, SHH - 100), { vx: -260 * s, stopX: shRand(780, 860), throws: 0, st: 0 }); },
  homers(R, s) { for (let i = 0; i < 3; i++) shAdd("homer", SHW + 40 + i * 60, shRand(60, SHH - 60), { vx: -200 * s, ang: Math.PI }); },
};
// 🪨 an indestructible obstacle drifting across (a cursed rock, or a long broken mast)
function shSpawnObstacle(R) {
  if (R.lv === 6) {   // 👑 a heavy wreck (vault door and hull) or a long broken girder
    if (Math.random() < 0.4) shAdd("girder", SHW + 170, shRand(90, SHH - 90), { vx: -shRand(70, 95), solid: true, box: [140, 30], hp: 1e9 });
    else shAdd("wreck", SHW + 70, shRand(80, SHH - 80), { vx: -shRand(75, 110), vy: shRand(-10, 10), solid: true, r: 46, hp: 1e9, spin: shRand(-0.4, 0.4) });
    return;
  }
  if (Math.random() < 0.4) shAdd("mast", SHW + 170, shRand(90, SHH - 90), { vx: -shRand(70, 95), solid: true, box: [138, 20], hp: 1e9 });
  else shAdd("orock", SHW + 60, shRand(70, SHH - 70), { vx: -shRand(80, 120), vy: shRand(-12, 12), solid: true, r: 42, hp: 1e9, spin: shRand(-0.5, 0.5) });
}
function shSpawnWave(R) {
  const list = Object.entries(R.cfg.waves).filter(([, [, from]]) => R.t >= from);
  let sum = list.reduce((a, [, [w]]) => a + w, 0), r = Math.random() * sum;
  for (const [k, [w]] of list) { r -= w; if (r <= 0) { SH_WAVES[k](R, R.cfg.spd); R.lastWave = k; return; } }
}

/* ---------------------------------------------------------------------
   🔫 SHOOTING
   --------------------------------------------------------------------- */
function shEnemyShot(x, y, ang, spd, kind = "eb", o = {}) {
  shR.eb.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: kind === "ebBig" ? 10 : kind === "coin" ? 8 : 6, kind, ...o });
}
const shAim = (x, y) => Math.atan2(shR.p.y - y, shR.p.x - x);
function shPlayerShot(x, y, vx, vy, dmg, kind, r) { shR.pb.push({ x, y, vx, vy, dmg, kind, r }); }
// 🗑️ Junkyard damage bonuses: Dart's shield fury (+35% with the shield up and 3 s after), Bulwark's last stand (+8% per lost life)
function shBuff(R) {
  const P = R.p, st = R.st;
  return (st.fury && (P.shield > 0 || P.furyT > 0) ? 1.35 : 1) * (st.rage ? 1 + 0.08 * Math.max(0, st.hearts - P.hearts) : 1);
}
function shGun(R) {
  const P = R.p, st = { ...R.st, dmg: R.st.dmg * shBuff(R) }, nx = P.x + st.w * 0.42;
  if (st.gun === "single") shPlayerShot(nx, P.y + 3, 760, 0, st.dmg, "single", 5);
  if (st.gun === "twin") { shPlayerShot(nx, P.y - 4, 900, 0, st.dmg, "twin", 4); shPlayerShot(nx, P.y + 6, 900, 0, st.dmg, "twin", 4); }
  if (st.gun === "heavy") { shPlayerShot(nx, P.y - 9, 620, 0, st.dmg, "heavy", 7); shPlayerShot(nx, P.y + 9, 620, 0, st.dmg, "heavy", 7); }
  if (st.gun === "royal") {
    shPlayerShot(nx + 4, P.y + 1, 820, 0, st.dmg, "royal", 6);
    [-0.14, 0.14].forEach(a => shPlayerShot(nx - 20, P.y, Math.cos(a) * 760, Math.sin(a) * 760, st.dmg * 0.32, "side", 4));
  }
  // ⚡ overdrive: two extra angled bolts every volley
  if (R.odT > 0) [-0.2, 0.2].forEach(a => shPlayerShot(nx - 10, P.y, Math.cos(a) * 820, Math.sin(a) * 820, st.dmg * 0.6, "side", 5));
}
function shUseSpecial(R) {
  const P = R.p; if (!P.special || P.ammo <= 0 || P.spCool > 0 || R.phase === "dead") return;
  const S = SH_SPECIAL[P.special], m = R.st.dmgMul * shBuff(R), nx = P.x + R.st.w * 0.4;
  P.spCool = S.cd; P.ammo--;
  if (P.special === "missile") shPlayerShot(nx, P.y, 420, 0, 8 * m, "missile", 8);
  if (P.special === "laser") R.laser = 0.6;
  // 💠 nova spread: 9 bullets in a fan that pierce through enemies (each bullet hits every enemy once)
  if (P.special === "spread") for (let i = 0; i < 9; i++) { const a = -0.28 + i * 0.07; shPlayerShot(nx, P.y, Math.cos(a) * 640, Math.sin(a) * 640, 5 * m, "spread", 7); R.pb[R.pb.length - 1].pierce = new Set(); }
  if (P.ammo <= 0) P.special = null;
}
function shUseShield(R) {
  const P = R.p; if (P.charges <= 0 || P.shield > 0 || R.phase === "dead" || R.end) return;
  P.charges--; P.shield = R.st.shieldTime;
  if (P.shieldCd <= 0) P.shieldCd = R.st.shieldCd;   // 🛡️ charges recharge one at a time (the Dart's Double shield has 2)
}

/* ---------------------------------------------------------------------
   💥 HITS
   --------------------------------------------------------------------- */
function shFx(x, y, n, col, spd = 160, size = 4) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = spd * (0.3 + Math.random());
    shR.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4 + Math.random() * 0.4, max: 0.8, r: size * (0.6 + Math.random()), c: col });
  }
}
function shRing(x, y, r, col) { shR.fx.push({ ring: true, x, y, r: r * 0.3, to: r, life: 0.4, max: 0.4, c: col }); }
function shText(x, y, text, col = "#fff") { shR.fx.push({ text, x, y, vy: -40, vx: 0, life: 1.1, max: 1.1, c: col }); }
function shBoom(x, y, r) {
  shFx(x, y, Math.round(8 + r / 2), "#ffd34d", 120 + r * 4, 3 + r / 10);
  shFx(x, y, Math.round(5 + r / 3), "#ff6a2b", 80 + r * 3, 4 + r / 8);
  shRing(x, y, r * 1.6, "rgba(255,220,120,0.9)");
}
const SH_DUST_ALPHA = 0.55;
function shDrop(k, x, y, v = 0) { shR.pk.push({ k, x, y, v, t: 0, vx: k === "dust" ? -70 + shRand(-30, 30) : -60, vy: k === "dust" ? shRand(-40, 40) : 0 }); }
function shKill(e) {
  const R = shR;
  e.dead = true; R.kills++; SH.kills++;
  // 🔥 streak and multiplier
  R.streak++; if (R.streak > R.bestStreak) R.bestStreak = R.streak;
  const m = shMult(R.streak);
  if (m > R.mult) { R.mult = m; R.multPop = 1; shText(R.p.x, R.p.y - 46, `🔥 ${t("COMBO")} ×${m}!`, SH_COMBO_COL[m - 1]); }
  shOdCharge(R, e.type === "orbit" ? 6 : shClamp(e.dust, 1, 5));   // 👑 the Scrap King's rocks charge overdrive faster
  const pts = shPoints(e) * R.mult; R.score += pts;
  if (pts >= 250) shText(e.x, e.y - e.r - 6, `+${pts}`, "#ffd34d");
  shBoom(e.x, e.y, e.r);
  if (e.type === "carrier") {
    const P = R.p, opts = ["missile", "missile", "spread", "spread", "laser", "laser"];
    if (P.hearts < R.st.hearts) opts.push("heart", R.lv === 1 ? "heart" : "laser");
    shDrop(shPick(opts), e.x, e.y);
  }
  if (e.type === "mine" && R.lv > 1) for (let i = 0; i < 8; i++) shEnemyShot(e.x, e.y, i * Math.PI / 4, R.cfg.bs * 0.6);
  const v = e.dust * (1 + 0.5 * (R.lv - 1));
  if (v && (e.dust > 1 || Math.random() < 0.55)) {
    const n = Math.min(4, Math.ceil(v / 2)), each = Math.max(1, Math.round(v / n));
    for (let i = 0; i < n; i++) shDrop("dust", e.x + shRand(-10, 10), e.y + shRand(-10, 10), each);
  }
}
// 🪨 touching test: long obstacles (the broken mast) use a box, everything else a circle
function shTouches(e, x, y, r) {
  if (e.box) return Math.abs(x - e.x) < e.box[0] + r && Math.abs(y - e.y) < e.box[1] + r;
  return shDist2(e.x, e.y, x, y) < (e.r + r) ** 2;
}
function shHitEnemy(e, dmg) {
  if (e.solid) return;   // indestructible obstacles
  e.hp -= dmg; e.flash = 0.07;
  if (e.hp <= 0 && !e.dead) shKill(e);
}
// returns false (no effect: invulnerable), "blocked" (the shield took it) or true (lost a life)
function shHurt(R) {
  const P = R.p;
  if (P.inv > 0 || R.phase === "dead" || R.end) return false;
  if (P.open) {   // 🏁 the Sovereign's opening shield: blocks the first hit of the run
    P.open = false; P.inv = 0.6; R.blocks++; SH.blocks++;
    shRing(P.x, P.y, 70, "rgba(255,215,90,0.95)"); shFx(P.x, P.y, 14, "#ffe08a", 200, 3);
    shText(P.x, P.y - 40, t("BLOCKED!"), "#ffe08a");
    return "blocked";
  }
  if (P.shield > 0) {
    P.shield = 0; P.inv = 0.6; R.blocks++; SH.blocks++;
    shRing(P.x, P.y, 70, "rgba(120,240,255,0.95)"); shFx(P.x, P.y, 14, "#8ff6ff", 200, 3);
    shText(P.x, P.y - 40, t("BLOCKED!"), "#8ff6ff");
    return "blocked";
  }
  P.hearts--; R.hits++; P.inv = 1.6; R.shake = 0.35;
  if (R.streak >= 10) shText(P.x, P.y + 46, t("Streak lost"), "#ff8a8a");
  R.streak = 0; R.mult = 1;
  shBoom(P.x, P.y, 22);
  if (P.hearts <= 0) {
    R.phase = "dead"; R.deadT = 0; shBoom(P.x, P.y, 60); shFx(P.x, P.y, 40, "#ffffff", 260, 3); R.shake = 0.7;
  }
  return true;
}
// boss hit circles in screen space
function shBossCircles(b) {
  const h = b.w * b.def.ar;
  return b.def.circles.map(([dx, dy, r]) => [b.x + dx * b.w, b.y + dy * h, r * b.w]);
}
const shDist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

/* ---------------------------------------------------------------------
   👹 BOSSES
   circles: [x, y, radius] as parts of the picture width/height (from the centre)
   --------------------------------------------------------------------- */
const SH_BOSS = {
  crab:   { name: "Scrap Crab", img: "boss-crab", w: 300, ar: 502 / 800, hp: 240, hx: SHW - 170, dust: 60,
    circles: [[0.13, 0.02, 0.21], [-0.33, -0.25, 0.1], [-0.33, 0.21, 0.1], [0.1, -0.42, 0.06], [0.26, -0.42, 0.06]] },
  hive:   { name: "Hive Queen", img: "boss-hive", w: 390, ar: 376 / 800, hp: 340, hx: SHW - 205, dust: 100,
    circles: [[-0.43, 0.06, 0.06], [-0.3, 0.12, 0.075], [-0.14, 0.17, 0.08], [0.03, 0.17, 0.085], [0.2, 0.16, 0.08], [0.36, 0.12, 0.065]] },
  taxman: { name: "The Taxman", img: "boss-taxman", w: 430, ar: 401 / 800, hp: 1200, hx: SHW - 220, dust: 160,
    phases: [0.66, 0.33], dmgImg: "boss-taxman-dmg", drift: true, noDrift: { beam: 1 },
    circles: [[-0.42, 0.04, 0.045], [-0.28, 0.02, 0.07], [-0.12, 0.0, 0.085], [0.06, 0.0, 0.11], [0.24, 0.02, 0.08], [0.39, 0.04, 0.06]] },
  // 🏴‍☠️ level 4
  cutlass: { name: "Captain Cutlass", img: "boss-cutlass", w: 430, ar: 398 / 800, hp: 900, hx: SHW - 235, dust: 120,
    phases: [0.5], drift: true, noDrift: { skullbeam: 1 },
    circles: [[-0.41, 0.17, 0.07], [-0.26, 0.24, 0.075], [-0.09, 0.25, 0.08], [0.08, 0.25, 0.08], [0.25, 0.22, 0.075], [0.4, 0.2, 0.06], [-0.05, -0.15, 0.08]] },
  dreadmaw: { name: "Admiral Dreadmaw", img: "boss-dreadmaw", w: 460, ar: 398 / 800, hp: 2000, hx: SHW - 235, dust: 220,
    phases: [0.66, 0.33], dmgImg: "boss-dreadmaw-dmg", drift: true, noDrift: { jaw: 1 }, retreat: true,   // retreats for a bullet-wall barrage before his last phase
    circles: [[-0.42, 0.14, 0.06], [-0.28, 0.17, 0.07], [-0.12, 0.18, 0.08], [0.02, 0.16, 0.09], [0.17, 0.18, 0.08], [0.32, 0.17, 0.07], [0.44, 0.12, 0.05], [-0.02, -0.2, 0.07]] },
  // 👑 level 6: the Scrap King, the Scrap Crab rebuilt from the wrecks of the other bosses. A new look every phase.
  king: { name: "Scrap King", img: "boss-king1", imgs: ["boss-king1", "boss-king2", "boss-king3", "boss-king4"], w: 360, ar: 600 / 800, hp: 4500, hx: SHW - 190, dust: 400,
    phases: [0.8, 0.6, 0.4],   // 900 health per phase, the last phase has 1,800 (twice as long) drift: true, noDrift: { dash: 1, beam: 1, skullbeam: 1, jaw: 1 }, retreat: true, retreatPh: 3, speed: 1.15,
    circles: [[0.06, 0.02, 0.2], [-0.17, -0.06, 0.08], [-0.4, -0.18, 0.075], [-0.4, 0.22, 0.075], [0.36, 0.02, 0.09], [-0.05, 0.25, 0.08]] },
};
function shBossMake(k) {
  const d = SH_BOSS[k];
  return { k, def: d, img: d.img, w: d.w, x: SHW + d.w / 2 + 30, y: SHH / 2, hp: d.hp, max: d.hp, t: 0, at: 0, act: null, i: -1, dur: 1,
    fired: 0, mem: {}, flash: 0, inv: 0, entering: true, phase: 1, lunge: 0 };
}
const shBossPt = (b, dx, dy) => [b.x + dx * b.w, b.y + dy * b.w * b.def.ar];
const shBossH = (b) => b.w * b.def.ar;
function shBossTrack(b, ty, v, dt) {
  const h = shBossH(b), lo = h * 0.35, hi = SHH - h * 0.35;
  b.y += shClamp(shClamp(ty, lo, hi) - b.y, -v * dt, v * dt);
}
// fire `n` times, one every `gap` sec, starting at `from` sec into the attack
function shEvery(b, from, gap, n, fn) { while (b.fired < n && b.at >= from + b.fired * gap) fn(b.fired++); }
const SH_BOSS_SEQ = {
  crab: (b) => b.phase === 1 ? ["spread", "idle", "eye", "idle", "claw", "idle"] : ["spread", "eye", "claw", "idle", "spread", "claw", "idle"],
  hive: (b) => b.phase === 1 ? ["stream", "idle", "brood", "idle", "ring", "idle"] : ["stream", "spiral", "brood", "ring", "idle"],
  cutlass: (b) => b.phase === 1 ? ["broadside", "idle", "grape", "idle", "skullbeam", "idle", "boarders", "idle"] : ["broadside", "grape", "skullbeam", "boarders", "idle"],
  dreadmaw: (b) => b.phase === 1 ? ["broadside", "idle", "core", "idle", "jaw", "idle", "treasure", "idle"]
    : b.phase === 2 ? ["broadside", "boarders", "core", "jaw", "treasure", "idle"] : ["curtain", "broadside", "jaw", "core", "boarders", "spiral", "jaw", "idle"],
  // 👑 phase 1 hive, 2 Taxman (+ orbiting rocks), 3 pirates (after the barrage; calls in gunboats), 4 everything (+ rocks).
  // A wasp swarm is never followed closely by a beam.
  king: (b) => [
    ["stream", "dash", "brood", "idle", "swarm", "ring", "dash", "spiral", "idle"],
    ["volley", "dash", "coins", "beam", "idle", "volley", "dash", "coins", "idle"],
    ["broadside", "dash", "gunboat", "grape", "skullbeam", "idle", "core", "dash", "treasure", "jaw", "boarders", "gunboat", "idle"],
    ["volley", "dash", "ring", "jaw", "idle", "grape", "swarm", "coins", "dash", "broadside", "spiral", "beam", "idle", "core", "gunboat", "treasure", "dash", "stream", "brood", "idle"],
  ][b.phase - 1],
  taxman: (b) => b.phase === 1 ? ["volley", "idle", "beam", "idle", "volley", "idle"]
    : b.phase === 2 ? ["volley", "coins", "idle", "beam", "missiles", "idle"] : ["curtain", "volley", "beam", "coins", "missiles", "beam", "idle"],
};
// a beam attack: the boss lines its muzzle up with you, shows a warning line, then fires
function shBossBeam(b, dt, R, dx, dy, tele, w, col) {
  b.dur = 1.0 + tele + 1.0;
  const muzzle = () => shBossPt(b, dx, dy);
  if (b.at < 1.0) { const [, my] = muzzle(); shBossTrack(b, b.y + (R.p.y - my), 190, dt); }
  else if (!b.mem.beam) { const [x, y] = muzzle(); b.mem.beam = true; R.beams.push({ x0: x, y, t: 0, tele, on: 1.0, w, col }); }
}
const SH_BOSS_ACT = {
  crab: {
    idle(b, dt, R) { b.dur = b.phase === 1 ? 1.1 : 0.8; shBossTrack(b, R.p.y, 55, dt); },
    spread(b, dt, R) {
      b.dur = 2.2; shBossTrack(b, R.p.y, 35, dt);
      const n = b.phase === 1 ? 3 : 5;
      shEvery(b, 0.3, 0.6, 3, () => [[0.1, -0.44], [0.26, -0.44]].forEach(([dx, dy]) => {
        const [x, y] = shBossPt(b, dx, dy), a = shAim(x, y);
        for (let i = 0; i < n; i++) shEnemyShot(x, y, a + (i - (n - 1) / 2) * 0.22, R.cfg.bs * 0.9);
      }));
    },
    eye(b, dt, R) {
      b.dur = 1.7; shBossTrack(b, R.p.y, 30, dt);
      shEvery(b, 0.3, b.phase === 1 ? 0.2 : 0.14, b.phase === 1 ? 6 : 9, () => { const [x, y] = shBossPt(b, -0.03, -0.08); shEnemyShot(x, y, shAim(x, y), R.cfg.bs * 1.1, "ebBig"); });
    },
    claw(b, dt, R) {
      b.dur = 2.4;
      const home = b.def.hx, far = 250;
      if (b.at < 0.8) { b.warn = true; shBossTrack(b, R.p.y, 160, dt); b.x = home; }
      else if (b.at < 1.25) { b.warn = false; const k = (b.at - 0.8) / 0.45; b.x = home + (far - home) * (1 - (1 - k) ** 2); }
      else if (b.at < 1.5) b.x = far;
      else { const k = Math.min(1, (b.at - 1.5) / 0.9); b.x = far + (home - far) * k; }
    },
  },
  hive: {
    idle(b, dt) { b.dur = b.phase === 1 ? 1.0 : 0.7; },
    stream(b, dt, R) {
      b.dur = 2.4;
      if (!b.mem.a) { const [x, y] = shBossPt(b, -0.47, 0.25); b.mem.a = shAim(x, y); }
      shEvery(b, 0.2, 0.1, 22, (i) => {
        const [x, y] = shBossPt(b, -0.47, 0.25), w = Math.sin(i * 0.7) * 0.35;
        shEnemyShot(x, y, b.mem.a + w, R.cfg.bs, "acid");
        if (b.phase === 2) shEnemyShot(x, y, b.mem.a - w, R.cfg.bs, "acid");
      });
    },
    brood(b, dt, R) {
      b.dur = 1.6;
      const pods = [-0.23, -0.13, -0.03, 0.08, 0.17];
      shEvery(b, 0.2, 0.2, b.phase === 1 ? 3 : 5, (i) => {
        const [x, y] = shBossPt(b, pods[i % 5], 0.36);
        shAdd("tiny", x, y, { home: true, vx: -120, vy: 60, ang: Math.PI * 0.8, hp: 2 * R.cfg.hp, dust: 1 });
      });
    },
    ring(b, dt, R) {
      b.dur = 1.3;
      shEvery(b, 0.3, 0.5, b.phase === 1 ? 1 : 2, (k) => {
        const [x, y] = shBossPt(b, 0, 0.1), n = 16;
        for (let i = 0; i < n; i++) shEnemyShot(x, y, (i + k * 0.5) / n * Math.PI * 2, R.cfg.bs * 0.7, "acid");
      });
    },
    spiral(b, dt, R) {
      b.dur = 2.6;
      shEvery(b, 0.2, 0.06, 40, (i) => { const [x, y] = shBossPt(b, 0, 0.1); shEnemyShot(x, y, i * 0.42 + Math.PI * 0.5, R.cfg.bs * 0.65, "acid"); });
    },
  },
  // 🏴‍☠️ Captain Cutlass: broadside cannons, grapeshot from the skull, a green skull beam and boarding parties
  cutlass: {
    idle(b) { b.dur = b.phase === 1 ? 1.0 : 0.6; },
    broadside(b, dt, R) {
      b.dur = b.phase === 1 ? 1.9 : 2.5;
      shEvery(b, 0.3, 0.6, b.phase === 1 ? 2 : 3, () => [-0.22, -0.11, 0, 0.11, 0.22].forEach(dx => {
        const [x, y] = shBossPt(b, dx, 0.17); shEnemyShot(x, y, shAim(x, y) + shRand(-0.08, 0.08), R.cfg.bs * 0.85, "ebBig");
      }));
    },
    grape(b, dt, R) {
      b.dur = 1.5;
      shEvery(b, 0.25, 0.45, b.phase === 1 ? 2 : 3, () => { const [x, y] = shBossPt(b, -0.4, 0.24), a = shAim(x, y);
        for (let i = -4; i <= 4; i++) shEnemyShot(x, y, a + i * 0.12, R.cfg.bs * 1.05); });
    },
    skullbeam(b, dt, R) { shBossBeam(b, dt, R, -0.38, 0.14, b.phase === 1 ? 0.85 : 0.6, 26, "green"); },
    boarders(b, dt, R) {
      b.dur = 1.3;
      shEvery(b, 0.2, 0.3, b.phase === 1 ? 3 : 4, (i) => { const [x, y] = shBossPt(b, 0.1 + i * 0.06, i % 2 ? 0.3 : -0.3);
        shAdd(b.phase === 1 ? "darter" : "junk", x, y, { vx: -300, ph: i }); });
    },
  },
  // 💀 Admiral Dreadmaw: broadsides, a ring from the green core, a huge jaw beam, treasure coins, boarders; then curtains and spirals
  dreadmaw: {
    idle(b) { b.dur = [1.1, 0.8, 0.5][b.phase - 1]; },
    broadside(b, dt, R) {
      b.dur = b.phase === 1 ? 1.9 : 2.5;
      shEvery(b, 0.3, 0.6, b.phase === 1 ? 2 : 3, () => [-0.25, -0.14, 0.2, 0.31].forEach(dx => {
        const [x, y] = shBossPt(b, dx, 0.2), a = shAim(x, y);
        shEnemyShot(x, y, a, R.cfg.bs * 0.9, "ebBig");
        if (b.phase === 3) { shEnemyShot(x, y, a - 0.18, R.cfg.bs * 0.9); shEnemyShot(x, y, a + 0.18, R.cfg.bs * 0.9); }
      }));
    },
    core(b, dt, R) {
      b.dur = 1.4;
      shEvery(b, 0.3, 0.5, 2, (k) => { const [x, y] = shBossPt(b, 0.02, 0.19), n = [18, 22, 26][b.phase - 1];
        for (let i = 0; i < n; i++) shEnemyShot(x, y, (i + k * 0.5) / n * Math.PI * 2, R.cfg.bs * 0.7, "acid"); });
    },
    jaw(b, dt, R) { shBossBeam(b, dt, R, -0.44, 0.22, [0.9, 0.75, 0.6][b.phase - 1], 40, "green"); },
    treasure(b, dt, R) {
      b.dur = 2.2;
      shEvery(b, 0.3, 0.9, 2, () => { const [x, y] = shBossPt(b, 0.05, -0.1);
        for (let i = 0; i < 10; i++) R.eb.push({ x, y, vx: -150 - i * 45 - Math.random() * 30, vy: -330 + Math.random() * 290, g: 320, r: 8, kind: "coin" }); });
    },
    boarders(b, dt, R) {
      b.dur = 1.3;
      shEvery(b, 0.2, 0.3, 4, (i) => { const [x, y] = shBossPt(b, 0.25, i % 2 ? 0.3 : -0.32);
        if (i < 2) shAdd("junk", x, y, { vx: -260, ph: i }); else shAdd("homer", x, y, { vx: -200, ang: Math.PI }); });
    },
    curtain(b, dt, R) { SH_BOSS_ACT.taxman.curtain(b, dt, R); },
    spiral(b, dt, R) {
      b.dur = 2.6;
      shEvery(b, 0.2, 0.06, 40, (i) => { const [x, y] = shBossPt(b, 0.02, 0.19); shEnemyShot(x, y, i * 0.42 + Math.PI * 0.5, R.cfg.bs * 0.65, "acid"); });
    },
  },
  // 👑 the Scrap King borrows the other bosses' attacks (their angrier versions) and keeps his own claw dash
  king: (() => {
    const from = (boss, act, ph) => (b, dt, R) => { const p = b.phase; b.phase = ph; SH_BOSS_ACT[boss][act](b, dt, R); b.phase = p; };
    return {
      idle(b, dt, R) { b.dur = [0.8, 0.7, 0.6, 0.45][b.phase - 1]; shBossTrack(b, R.p.y, 45, dt); },
      // 🦀 the claw dash, with a longer warning than the Scrap Crab's (about 1.7 s of shaking before he charges)
      dash(b, dt, R) {
        const W = 1.95;   // in his own (×1.15) time
        b.dur = 1.6 + W;
        const home = b.def.hx, far = b.w * 0.42;   // all the way: the claws reach the left edge of the screen
        if (b.at < W) { b.warn = true; shBossTrack(b, R.p.y, 160, dt); b.x = home; }
        else if (b.at < W + 0.45) { b.warn = false; const k = (b.at - W) / 0.45; b.x = home + (far - home) * (1 - (1 - k) ** 2); }
        else if (b.at < W + 0.7) b.x = far;
        else { const k = Math.min(1, (b.at - W - 0.7) / 0.9); b.x = far + (home - far) * k; }
      },
      stream: from("hive", "stream", 2), brood: from("hive", "brood", 2), ring: from("hive", "ring", 2), spiral: from("hive", "spiral", 2),
      // 🐝 a big wave of wasps from behind him
      swarm(b, dt, R) {
        b.dur = 2.0;
        shEvery(b, 0.2, 0.16, 8, (i) => shAdd("homer", SHW + 40, 60 + (i * 53) % (SHH - 120), { vx: -200, ang: Math.PI, hp: 2 * R.cfg.hp }));
      },
      volley: from("taxman", "volley", 2), coins: from("taxman", "coins", 2),
      beam(b, dt, R) { shBossBeam(b, dt, R, -0.36, 0.03, b.phase === 4 ? 0.65 : 0.85, 34); },   // the gold laser under his eye
      broadside: from("cutlass", "broadside", 2), grape: from("cutlass", "grape", 2), boarders: from("cutlass", "boarders", 2),
      skullbeam(b, dt, R) { shBossBeam(b, dt, R, -0.22, 0.05, b.phase === 4 ? 0.6 : 0.75, 26, "green"); },
      core(b, dt, R) { const p = b.phase; b.phase = 2; SH_BOSS_ACT.dreadmaw.core(b, dt, R); b.phase = p; },
      jaw(b, dt, R) { shBossBeam(b, dt, R, -0.22, 0.08, b.phase === 4 ? 0.6 : 0.75, 40, "green"); },
      treasure: from("dreadmaw", "treasure", 2),
      // ⛵ calls in one pirate gunboat (never two at a time)
      gunboat(b, dt, R) {
        b.dur = 0.8;
        if (!b.mem.done) { b.mem.done = true; if (!R.en.some(e => !e.dead && e.type === "skiff")) shAdd("skiff", SHW + 60, shPick([90, SHH - 70]), { vx: -170, stopX: shRand(560, 660), volleys: 0, fireT: 0.6, hp: 10 * R.cfg.hp }); }
      },
    };
  })(),
  taxman: {
    idle(b, dt) { b.dur = [1.2, 0.9, 0.6][b.phase - 1]; },
    volley(b, dt, R) {
      b.dur = 1.9;
      const tur = [[-0.3, -0.2], [-0.12, -0.26], [0.06, -0.32], [0.24, -0.24], [-0.25, 0.22], [-0.05, 0.28], [0.18, 0.24]];
      shEvery(b, 0.3, 0.8, 2, () => tur.forEach(([dx, dy]) => {
        const [x, y] = shBossPt(b, dx, dy), a = shAim(x, y);
        shEnemyShot(x, y, a, R.cfg.bs * 0.95);
        if (b.phase === 3) { shEnemyShot(x, y, a - 0.2, R.cfg.bs * 0.95); shEnemyShot(x, y, a + 0.2, R.cfg.bs * 0.95); }
      }));
    },
    beam(b, dt, R) {
      const tele = b.phase === 3 ? 0.65 : 0.95;
      b.dur = 1.0 + tele + 1.0;
      const muzzle = () => shBossPt(b, -0.47, -0.165);
      if (b.at < 1.0) { const [, my] = muzzle(); shBossTrack(b, b.y + (R.p.y - my), 170, dt); }
      else if (!b.mem.beam) { const [x, y] = muzzle(); b.mem.beam = true; R.beams.push({ x0: x, y, t: 0, tele, on: 1.0, w: 34 }); }
    },
    coins(b, dt, R) {
      b.dur = 2.2;
      shEvery(b, 0.3, 0.9, 2, () => {
        const [x, y] = shBossPt(b, -0.05, 0);
        for (let i = 0; i < 8; i++) R.eb.push({ x, y, vx: -150 - i * 45 - Math.random() * 30, vy: -320 + Math.random() * 280, g: 320, r: 8, kind: "coin" });
      });
    },
    missiles(b, dt, R) {
      b.dur = 1.4;
      shEvery(b, 0.2, 0.3, 3, (i) => { const [x, y] = shBossPt(b, 0.15 + i * 0.08, i === 1 ? 0.3 : -0.34); shAdd("tmissile", x, y, { vx: -150, ang: Math.PI, hp: 2 * R.cfg.hp }); });
    },
    curtain(b, dt, R) {
      b.dur = 3.2;
      shEvery(b, 0.2, 1.0, 3, () => {
        const g = b.mem.gap = shClamp((b.mem.gap || shRand(100, 440)) + shRand(-150, 150), 90, 450);
        const [x] = shBossPt(b, -0.5, 0);
        for (let y = 14; y < SHH; y += 26) if (Math.abs(y - g) > 58) R.eb.push({ x, y, vx: -R.cfg.bs * 0.8, vy: 0, r: 6, kind: "eb" });
      });
    },
  },
};
function shBossStep(R, b, dt) {
  b.t += dt; b.flash = Math.max(0, b.flash - dt); b.inv = Math.max(0, b.inv - dt);
  if (b.entering) {
    b.x -= 110 * dt; shBossTrack(b, SHH / 2, 60, dt);
    if (b.x <= b.def.hx) { b.x = b.def.hx; b.entering = false; }
    return;
  }
  // phases: crab and hive get angry at 50%, the Taxman at 66% and 33% (then he shows his battle damage)
  const f = b.hp / b.max;
  const ph = 1 + (b.def.phases || [0.5]).filter(x => f <= x).length;
  if (ph > b.phase && b.k === "king" && !b.bolt) return shKingPhase(R, b, b.phase + 1);   // one phase at a time
  if (b.bolt > 0) return shKingBolt(R, b, dt);
  if (ph > b.phase) {
    b.phase = ph; b.inv = 1.0; R.shake = 0.5;
    if (b.def.dmgImg && ph === (b.def.phases || [0.5]).length + 1) { b.img = b.def.dmgImg; for (let i = 0; i < 6; i++) shBoom(b.x + shRand(-0.4, 0.4) * b.w, b.y + shRand(-0.3, 0.3) * shBossH(b), 30); }
    R.banner = { big: t("⚠️ " + b.def.name + " is getting angry!"), small: "", life: 2, warn: true };
    if (b.def.retreat && ph === (b.def.retreatPh || (b.def.phases || [0.5]).length + 1)) { b.away = { stage: "out", t: 0, next: 0, n: 0 }; b.warn = false; R.beams = []; }
  }
  if (b.away) return shBossAway(R, b, dt);
  if (b.k === "hive") shBossTrack(b, SHH / 2 + 10 + Math.sin(b.t * (b.phase === 1 ? 0.8 : 1.1)) * 120, 120, dt);
  if (b.def.drift && !b.def.noDrift[b.act]) shBossTrack(b, SHH / 2 + Math.sin(b.t * 0.45) * 70, 45, dt);
  if (b.k === "king") shOrbitTick(R, b, dt);
  b.at += dt * (b.def.speed || 1);   // 👑 the Scrap King does everything a bit faster
  if (!b.act || b.at >= b.dur) {
    const seq = SH_BOSS_SEQ[b.k](b);
    b.i = (b.i + 1) % seq.length; b.act = seq[b.i]; b.at = 0; b.fired = 0; b.mem = {}; b.warn = false;
  }
  SH_BOSS_ACT[b.k][b.act](b, dt, R);
}
/* 👑 THE SCRAP KING: at 80%, 60% and 40% health (the last phase is twice as long) he pulls back for 2 seconds, bolts on another boss's wreck (new look,
   can't be hurt meanwhile) and starts the next phase. Phase 3 opens with the barrage (he leaves the screen).
   In phases 2 and 4, 8 rocks orbit him: 2 hits each, they block your shots and hurt to touch;
   break them all and they all come back 3 seconds later. */
const SH_KING_BANNER = ["", "Scrap King bolts on the Taxman's vault!", "Scrap King raises the pirate flag!", "Scrap King goes all in!"];
const SH_ORBIT_N = 8;
function shKingPhase(R, b, ph) {
  b.phase = ph; b.bolt = 2; b.inv = 2.2; b.act = null; b.warn = false; R.shake = 0.6; R.beams = [];
  shOrbitClear(R, b);
  R.banner = { big: t("⚠️ " + SH_KING_BANNER[ph - 1]), small: "", life: 2.2, warn: true };
}
function shKingBolt(R, b, dt) {
  b.bolt -= dt;
  b.x += shClamp((b.bolt > 0.6 ? b.def.hx + 60 : b.def.hx) - b.x, -160 * dt, 160 * dt); shBossTrack(b, SHH / 2, 90, dt);
  if (Math.random() < 0.35) shFx(b.x + shRand(-0.4, 0.4) * b.w, b.y + shRand(-0.35, 0.35) * shBossH(b), 6, shPick(["#ffd34d", "#ff8a2b", "#ff5cf0"]), 160, 3);
  if (b.bolt < 1 && !b.swapped) {   // 🔩 the new parts snap on
    b.swapped = true; b.img = b.def.imgs[b.phase - 1]; R.shake = 0.5;
    for (let i = 0; i < 5; i++) shBoom(b.x + shRand(-0.4, 0.4) * b.w, b.y + shRand(-0.3, 0.3) * shBossH(b), 26);
  }
  if (b.bolt <= 0) {
    b.bolt = 0; b.swapped = false; b.inv = 0.3;
    if (b.phase === b.def.retreatPh) { b.away = { stage: "out", t: 0, next: 0, n: 0 }; }
  }
}
const shOrbitOn = (b) => b.phase === 2 || b.phase === 4;
function shOrbitSpawn(R, b) {
  b.orbit = b.orbit || { a: 0 };
  for (let i = 0; i < SH_ORBIT_N; i++) {
    const e = shAdd("orbit", b.x, b.y, { slot: i, boss: b, hp: Math.max(1, R.st.dmg * 1.5), spin: shRand(-2, 2), born: 0 });
    shOrbitStep(R, e, 0);
    shFx(e.x, e.y, 5, "#ff5cf0", 90, 2);
  }
}
function shOrbitClear(R, b) {
  R.en.forEach(e => { if (e.type === "orbit" && !e.dead) { e.dead = true; e.gone = true; shFx(e.x, e.y, 6, "#ff5cf0", 120, 3); } });
  if (b.orbit) b.orbit.back = 0;
}
function shOrbitTick(R, b, dt) {
  if (!shOrbitOn(b) || b.away) return;
  const O = b.orbit = b.orbit || { a: 0 };
  O.a += dt * (b.phase === 4 ? 1.1 : 0.9);
  const alive = R.en.some(e => e.type === "orbit" && !e.dead);
  if (alive) { O.back = 0; return; }
  if (!O.back) O.back = R.t + (O.started ? 3 : 0);   // all broken: they come back 3 s later
  if (R.t >= O.back) { O.started = true; O.back = 0; shOrbitSpawn(R, b); }
}
function shOrbitStep(R, e, dt) {
  const b = e.boss; if (!b || b.dead) { e.dead = true; e.gone = true; return; }
  const a = (b.orbit ? b.orbit.a : 0) + e.slot / SH_ORBIT_N * Math.PI * 2;
  e.x = b.x + 0.05 * b.w + Math.cos(a) * b.w * 0.58; e.y = b.y + Math.sin(a) * b.w * 0.44;
  e.rot += e.spin * dt;
}
/* 💀 Admiral Dreadmaw's barrage: before his last phase he sails off screen and sends walls of bullets.
   "v" walls sweep in from the right (a column of shots with one gap), "h" walls drop from the top or rise from the bottom
   (a row of shots with one gap). You can use the whole screen. Then he comes back for the final phase. */
const SH_BARRAGE = [["v", 0], ["v", 1.6], ["h", 3.2], ["v", 4.9], ["h", 6.4], ["v", 7.8], ["h", 9.2], ["v", 10.4], ["h", 10.4], ["v", 12.2], ["h", 13.6], ["v", 13.6]];
const SH_BARRAGE_END = 17;   // seconds after the first wall before he returns
function shBarrageWall(R, kind, i) {
  const gap = kind === "v" ? 92 : 104;
  if (kind === "v") {
    const gy = shRand(70, SHH - 70);
    for (let y = 12; y < SHH; y += 22) if (Math.abs(y - gy) > gap / 2) R.eb.push({ x: SHW + 14, y, vx: -235, vy: 0, r: 6, kind: "acid" });
  } else {
    const gx = shRand(90, SHW - 160), down = i % 2 === 0, y0 = down ? -10 : SHH + 10;
    for (let x = 14; x < SHW; x += 24) if (Math.abs(x - gx) > gap / 2) R.eb.push({ x, y: y0, vx: 0, vy: down ? 150 : -150, r: 6, kind: "acid" });
  }
}
function shBossAway(R, b, dt) {
  const A = b.away; A.t += dt;
  if (A.stage === "out") {   // sails off to the right
    b.x += 260 * dt; shBossTrack(b, SHH / 2, 60, dt);
    if (b.x > SHW + b.w * 0.6) {
      A.stage = "walls"; A.t = 0;
      R.banner = { big: t("⚠️ Barrage incoming!"), small: t("Find the gaps!"), life: 2.5, warn: true };
    }
  } else if (A.stage === "walls") {
    while (A.n < SH_BARRAGE.length && A.t >= 2.2 + SH_BARRAGE[A.n][1]) { shBarrageWall(R, SH_BARRAGE[A.n][0], A.n); A.n++; }
    if (A.t >= 2.2 + SH_BARRAGE_END) { A.stage = "in"; R.banner = { big: t("⚠️ " + b.def.name + " is back!"), small: "", life: 2, warn: true }; }
  } else {   // comes back for the final phase
    b.x -= 200 * dt; shBossTrack(b, SHH / 2, 60, dt);
    if (b.x <= b.def.hx) { b.x = b.def.hx; b.away = null; b.act = null; b.inv = 0.5; }
  }
}
function shBossKilled(R, b) {
  R.phase = "dying"; R.dieT = 0; b.dead = true; R.eb = []; R.beams = [];
  R.en.forEach(e => { if (!e.dead) { e.dead = true; shBoom(e.x, e.y, e.r); } });
  const d = Math.round(b.def.dust);
  R.dust += d; SH.dust += d; SH.dustAll += d;
  const bp = SH_BOSS_POINTS[b.k] * R.mult;
  R.score += bp; shText(b.x, b.y - 90, `+${bp.toLocaleString()} ⭐${R.mult > 1 ? ` (×${R.mult})` : ""}`, "#ffd34d");
  shText(b.x, b.y - 60, `+${d} ✨`, "#ffe66b");
}

/* ---------------------------------------------------------------------
   ⏱️ ONE STEP (1/60 s)
   --------------------------------------------------------------------- */
function shUpdate(dt) {
  const R = shR; if (!R || R.paused) return;
  const P = R.p, st = R.st;
  R.t += dt; R.bgX += dt * (R.phase === "boss" ? 40 : 90);
  R.shake = Math.max(0, R.shake - dt);
  if (R.banner && (R.banner.life -= dt) <= 0) R.banner = null;
  for (const s of R.stars) { s.x -= [25, 60, 130][s.z] * dt * (R.phase === "boss" ? 0.5 : 1); if (s.x < 0) { s.x += SHW; s.y = Math.random() * SHH; } }
  const pl = R.planet; pl.x -= 12 * dt; if (pl.x < -pl.r * 2) { pl.x = SHW + pl.r + shRand(300, 900); pl.y = shRand(100, 440); pl.r = Math.round(shRand(45, 95)); }

  // 🚀 player
  if (R.phase !== "dead") {
    let mx = 0, my = 0;
    if (shKeys.ArrowLeft || shKeys.KeyA) mx--; if (shKeys.ArrowRight || shKeys.KeyD) mx++;
    if (shKeys.ArrowUp || shKeys.KeyW) my--; if (shKeys.ArrowDown || shKeys.KeyS) my++;
    const len = Math.hypot(mx, my) || 1;
    const slow = P.pull && P.pull.t > 0 ? 0.4 : 1;
    P.x += mx / len * st.speed * slow * dt; P.y += my / len * st.speed * slow * dt;
    if (P.pull && P.pull.t > 0) {
      P.pull.t -= dt; const o = P.pull.o;
      if (o && !o.dead) { P.x += Math.sign(o.x - P.x) * 140 * dt; P.y += shClamp(o.y - P.y, -90 * dt, 90 * dt); }
    }
    // 📱 drag: follow the finger, a little faster than the ship's own speed
    if (P.tdx || P.tdy) {
      const d = Math.hypot(P.tdx, P.tdy), step = Math.min(d, st.speed * 1.8 * slow * dt);
      P.x += P.tdx / d * step; P.y += P.tdy / d * step; P.tdx -= P.tdx / d * step; P.tdy -= P.tdy / d * step;
      if (d - step < 0.5) P.tdx = P.tdy = 0;
    }
    const maxX = R.boss && R.boss.away ? SHW - st.w * 0.45 : R.boss && !R.boss.dead ? Math.min(SHW * 0.7, R.boss.def.hx - R.boss.w * 0.5 - 40) : SHW * 0.7;   // the whole screen while the boss is away
    P.x = shClamp(P.x, st.w * 0.45, Math.max(st.w * 0.45, maxX)); P.y = shClamp(P.y, 48, SHH - 20);
    P.cool -= dt; P.spCool -= dt; P.inv -= dt;
    if (P.shield > 0) { P.shield -= dt; P.furyT = 3; } else if (P.furyT > 0) P.furyT -= dt;
    if (P.shieldCd > 0 && (P.shieldCd -= dt * (st.shields > 1 && P.charges === 0 ? 2 : 1)) <= 0) {   // Double shield: with no charges left, the first one recharges 2× faster
      P.charges = Math.min(st.shields, P.charges + 1); if (P.charges < st.shields) P.shieldCd = st.shieldCd; }
    if (R.odT > 0) R.odT = Math.max(0, R.odT - dt);
    if (R.multPop > 0) R.multPop = Math.max(0, R.multPop - dt * 2);
    const firing = (SH.auto || shKeys.Space || shKeys.KeyJ || R.touching || R.odT > 0) && R.phase !== "intro" && R.phase !== "won";
    if (firing && P.cool <= 0) { shGun(R); P.cool = 1 / (st.rate * (R.odT > 0 ? SH_OD_RATE : 1)); }
  } else if ((R.deadT += dt) > 1.8 && !R.end) shLose();

  // 🗺️ director
  if (R.phase === "intro" && R.t >= 2.5) R.phase = "waves";
  if (R.phase === "waves" && R.cfg.survive) {   // 🗺️ survival: the ramp sets how busy it is; the timer ends the level
    R.survT = R.t - 2.5;
    const row = R.cfg.ramp.filter(r => R.survT >= r[0]).pop();
    R.cfg.minOnScreen = row[1]; R.cfg.gap = [row[2], row[2]]; R.cfg.filler = [row[3], row[3] * 1.6];
    if (R.t >= (R.nextObst || 8)) { shSpawnObstacle(R); R.nextObst = R.t + shRand(6, 9) * (R.survT > 180 ? 0.8 : 1); }
    if (R.survT >= R.cfg.survive) {
      R.phase = "survived"; R.dieT = 0; R.eb = []; R.beams = [];
      R.en.forEach(e => { if (!e.dead) { e.dead = true; shBoom(e.x, e.y, Math.min(e.r, 40)); } });
      R.banner = { big: t("🏴‍☠️ You survived!"), small: t("The treasure is yours!"), life: 3 };
    }
  }
  if (R.phase === "survived" && (R.dieT += dt) >= 2.5 && !R.end) { R.phase = "won"; shWin(); }
  if (R.phase === "waves") {
    const segT = R.cfg.survive ? 0 : R.t - R.segStart;   // time in this stretch of waves (level 4 has two, one before each boss)
    if (R.cfg.minOnScreen && R.t > 4 && R.t - (R.lastWaveAt || 0) > 0.8) {   // too few enemies left: bring the next wave now
      const alive = R.en.reduce((a, e) => a + (!e.dead && !e.solid && e.x < SHW + 30 && e.type !== "hook" && e.type !== "carrier"), 0);
      if (alive < R.cfg.minOnScreen) R.nextWave = R.t;
    }
    if (R.cfg.minOnScreen && R.t > 4 && R.t - (R.lastNudge || 0) > 0.5) {   // almost empty right now: drop in a mine or asteroid at the edge
      const seen = R.en.reduce((a, e) => a + (!e.dead && !e.solid && e.x < SHW && e.type !== "hook"), 0);
      if (seen <= 2) { R.lastNudge = R.t; R.nextFill = 0; }
    }
    if (R.cfg.filler && R.t > 3 && R.t >= (R.nextFill || 0)) {   // 💣🪨 a single mine or asteroid drifting in
      R.nextFill = R.t + shRand(R.cfg.filler[0], R.cfg.filler[1]);
      const m = Math.random() < 0.45 ? shAdd("mine", SHW + 30, shRand(60, SHH - 60), { vx: -shRand(70, 110) * R.cfg.spd }) : SH_WAVES.rock1(R, R.cfg.spd);
      if (R.lastNudge === R.t) R.en[R.en.length - 1].x = SHW + 12;   // the "almost empty" one shows up right away
    }
    if (R.cfg.obstacles && !R.cfg.survive && R.t >= (R.nextObst || 10)) { shSpawnObstacle(R); R.nextObst = R.t + shRand(7, 10); }
    if (R.t >= R.nextWave) { shSpawnWave(R); R.lastWaveAt = R.t; const k = Math.min(1, segT / R.L.len); R.nextWave = R.t + (R.cfg.gap[0] + (R.cfg.gap[1] - R.cfg.gap[0]) * k) * shRand(0.85, 1.15); }
    if (R.t >= R.nextCarrier) { shAdd("carrier", SHW + 40, shRand(90, SHH - 90), { vx: -90 }); R.nextCarrier = R.t + shRand(20, 28); }
    if (!R.cfg.survive && segT >= R.L.len) { R.phase = "warn"; R.warnT = 0; R.banner = { big: t("⚠️ WARNING"), small: t(SH_BOSS[shBossList(R)[R.bossIdx]].name + " is coming!"), life: 3.5, warn: true }; }
  }
  if (R.phase === "warn" && (R.warnT += dt) > 3.5) { R.phase = "boss"; R.boss = shBossMake(shBossList(R)[R.bossIdx]); R.bossT0 = R.t; }
  if (R.phase === "boss" && R.boss) shBossStep(R, R.boss, dt);
  // during the boss fight supply ships drift down from the top, in front of the boss
  if (R.phase === "boss" && R.nextCarrier <= R.t) { shAdd("carrier", shRand(220, 420), -30, { vx: -15, fromTop: true }); R.nextCarrier = R.t + 26; }
  if (R.phase === "dying") {
    const b = R.boss; R.dieT += dt; R.shake = 0.3;
    if (R.dieT < 2.6 && Math.random() < 0.25) shBoom(b.x + shRand(-0.4, 0.4) * b.w, b.y + shRand(-0.35, 0.35) * shBossH(b), shRand(20, 45));
    if (R.dieT >= 2.6 && !b.gone) { b.gone = true; shBoom(b.x, b.y, 120); shFx(b.x, b.y, 60, "#ffffff", 400, 4); }
    const last = R.bossIdx >= shBossList(R).length - 1;
    if (!last && R.dieT >= 3.4) {   // a mid-level boss: back to the waves for the next stretch
      R.bossIdx++; R.boss = null; R.phase = "waves"; R.segStart = R.t; R.nextWave = R.t + 2;
      R.banner = { big: t("Onwards!"), small: t("The final boss is waiting further ahead…"), life: 2.5 };
    } else if (last && R.dieT >= 4 && !R.end) { R.phase = "won"; shWin(); }
  }

  // 👾 enemies
  for (const e of R.en) {
    if (e.dead) continue;
    e.t += dt; e.flash = Math.max(0, e.flash - dt);
    shEnemyStep(R, e, dt);
    if (e.x < -(e.box ? e.box[0] + 30 : 90) || e.x > SHW + 400 || e.y < -120 || e.y > SHH + 120) { e.dead = true; e.gone = true; continue; }
    if (R.phase !== "dead" && shTouches(e, P.x, P.y, st.hit)) {
      const hit = shHurt(R);
      if (e.solid) continue;   // obstacles stay where they are
      if (hit && e.type === "hook") {   // 🪝 caught: pulled towards the raider and slowed for a second (a shield block just knocks it away)
        if (hit === true && e.owner && !e.owner.dead) P.pull = { t: 1, o: e.owner };
        e.dead = true; e.gone = true; shFx(e.x, e.y, 8, "#ffd34d", 120, 3);
      } else if (hit) { if (e.type === "brute") e.hp -= 6; else shHitEnemy(e, 99); }
    }
  }

  // 💥 player shots
  const b = R.boss && !R.boss.dead && !R.boss.entering && !R.boss.away ? R.boss : null, bc = b ? shBossCircles(b) : [];
  for (const s of R.pb) {
    if (s.kind === "missile") {
      let tgt = null, best = 1e9;
      for (const e of R.en) if (!e.dead && !e.solid && e.x > s.x - 40) { const d = shDist2(e.x, e.y, s.x, s.y); if (d < best) { best = d; tgt = e; } }
      if (b && (!tgt || shDist2(b.x, b.y, s.x, s.y) < best)) tgt = { x: b.x, y: b.y };
      const a = Math.atan2(s.vy, s.vx), want = tgt ? Math.atan2(tgt.y - s.y, tgt.x - s.x) : 0;
      let da = ((want - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; da = shClamp(da, -5 * dt, 5 * dt);
      const sp = Math.min(620, Math.hypot(s.vx, s.vy) + 600 * dt);
      s.vx = Math.cos(a + da) * sp; s.vy = Math.sin(a + da) * sp;
      if (Math.random() < 0.5) R.fx.push({ x: s.x - 10, y: s.y, vx: -40, vy: 0, life: 0.3, max: 0.3, r: 3, c: "#ffb25c" });
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x > SHW + 30 || s.y < -30 || s.y > SHH + 30 || s.x < -30) { s.dead = true; continue; }
    for (const e of R.en) {
      if (e.dead || !shTouches(e, s.x, s.y, s.r)) continue;
      if (e.solid) { s.dead = true; shFx(s.x, s.y, 4, "#cfd6e6", 110, 2); break; }   // 🪨 shots bounce off obstacles
      if (s.pierce) { if (s.pierce.has(e)) continue; s.pierce.add(e); shHitEnemy(e, s.dmg); shFx(s.x, s.y, 3, "#ffb8f0", 90, 2); continue; }
      shHitEnemy(e, s.dmg); s.dead = true; shFx(s.x, s.y, 3, "#fff2a8", 90, 2); break;
    }
    if (!s.dead && b) for (const [cx, cy, cr] of bc) {
      if (shDist2(cx, cy, s.x, s.y) > (cr + s.r) ** 2) continue;
      s.dead = true; shFx(s.x, s.y, 3, "#fff2a8", 90, 2);
      if (b.inv <= 0) { b.hp -= s.dmg; b.flash = 0.06; shOdCharge(R, s.dmg / b.max * 50); if (b.hp <= 0) shBossKilled(R, b); }
      break;
    }
  }
  // ⚡ laser: everything on the ship's line takes damage; enemy shots on it are erased
  if (R.laser > 0) {
    R.laser -= dt;
    const dps = 60 * st.dmgMul * shBuff(R);
    for (const e of R.en) if (!e.dead && e.x > P.x && Math.abs(e.y - P.y) < e.r + 14) shHitEnemy(e, dps * dt);
    if (b && b.inv <= 0 && bc.some(([cx, cy, cr]) => cx > P.x && Math.abs(cy - P.y) < cr + 14)) { b.hp -= dps * dt; b.flash = 0.05; shOdCharge(R, dps * dt / b.max * 50); if (b.hp <= 0) shBossKilled(R, b); }
    for (const s of R.eb) if (s.x > P.x && Math.abs(s.y - P.y) < 18) s.dead = true;
  }
  if (b && R.phase === "boss" && !b.dead && b.hp > 0) {
    for (const [cx, cy, cr] of bc) if (shDist2(cx, cy, P.x, P.y) < (cr + st.hit * 0.8) ** 2) { shHurt(R); break; }
  }

  // 🔴 enemy shots
  for (const s of R.eb) {
    if (s.g) s.vy += s.g * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < -30 || s.x > SHW + 40 || s.y < -60 || s.y > SHH + 30) { s.dead = true; continue; }
    if (R.phase !== "dead" && shDist2(s.x, s.y, P.x, P.y) < (s.r + st.hit) ** 2 && shHurt(R)) s.dead = true;
  }
  // ☄️ the Taxman's beams
  for (const bm of R.beams) {
    bm.t += dt;
    if (bm.owner && bm.owner.dead) { bm.dead = true; continue; }   // destroying a sentinel stops its beam
    if (bm.t > bm.tele && bm.t < bm.tele + bm.on && !bm.done && P.x < bm.x0 && Math.abs(P.y - bm.y) < bm.w / 2 + st.hit * 0.6) {
      if (shHurt(R)) bm.done = true;   // one beam = one attack (a shield block uses it up too)
    }
    if (bm.t > bm.tele + bm.on) bm.dead = true;
  }

  // 🎁 pick-ups (✨ stardust is a little see-through, so it doesn't get mixed up with bullets)
  for (const k of R.pk) {
    k.t += dt;
    const d2 = shDist2(k.x, k.y, P.x, P.y), pull = k.k === "dust" ? st.magnet + 40 : 0;
    if (R.phase !== "dead" && pull && d2 < pull * pull) {
      const d = Math.sqrt(d2) || 1; k.x += (P.x - k.x) / d * 420 * dt; k.y += (P.y - k.y) / d * 420 * dt;
    } else { k.x += k.vx * dt; k.y += (k.vy + (k.k === "dust" ? 0 : Math.sin(k.t * 3) * 30)) * dt; k.vy *= 0.97; }
    if (k.x < -30) { k.dead = true; continue; }
    if (R.phase !== "dead" && d2 < (st.hit + 18) ** 2) { k.dead = true; shCollect(R, k); }
  }

  // ✨ effects
  for (const f of R.fx) { f.life -= dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; if (!f.text) { f.vx *= 0.96; f.vy *= 0.96; } } }
  R.en = R.en.filter(e => !e.dead); R.pb = R.pb.filter(s => !s.dead); R.eb = R.eb.filter(s => !s.dead);
  R.pk = R.pk.filter(k => !k.dead); R.fx = R.fx.filter(f => f.life > 0); R.beams = R.beams.filter(x => !x.dead);
  if (R.fx.length > 600) R.fx.splice(0, R.fx.length - 600);
}
function shCollect(R, k) {
  const P = R.p;
  if (k.k === "dust") { R.dust += k.v; SH.dust += k.v; SH.dustAll += k.v; return; }
  if (k.k === "heart") {
    if (P.hearts < R.st.hearts) { P.hearts++; shText(P.x, P.y - 40, t("+1 life"), "#ff8a9a"); }
    else { R.dust += 10; SH.dust += 10; SH.dustAll += 10; shText(P.x, P.y - 40, "+10 ✨", "#ffe66b"); }
    return;
  }
  const S = SH_SPECIAL[k.k], add = Math.round(S.ammo * R.st.ammo);
  if (P.special === k.k) P.ammo = Math.min(add * 2, P.ammo + add); else { P.special = k.k; P.ammo = add; }
  shText(P.x, P.y - 40, `${S.icon} ${t(S.name)}`, "#fff");
}
function shEnemyStep(R, e, dt) {
  const P = R.p, fire = R.cfg.fire, bs = R.cfg.bs;
  switch (e.type) {
    case "drone":
      e.x += e.vx * dt; e.y = e.y0 + (e.still ? 0 : Math.sin(e.t * 3 + e.ph) * 12);
      if (R.lv === 3 && !e.still && Math.random() < 0.12 * fire * dt) shEnemyShot(e.x - 15, e.y, Math.PI, bs * 0.8);
      break;
    case "darter": e.x += e.vx * dt; e.y += e.vy * dt; break;
    case "weaver":
      e.x += e.vx * dt; e.y = e.y0 + e.amp * Math.sin(2.2 * e.t + e.ph); e.rot += 5 * dt;
      if (R.lv > 1 && Math.random() < 0.15 * fire * dt) shEnemyShot(e.x, e.y, shAim(e.x, e.y), bs * 0.8);
      break;
    case "gunner": case "brute": {
      if (!e.parked) { e.x += e.vx * dt; if (e.x <= e.stopX) { e.parked = e.t; } }
      else if (e.t - e.parked < e.stay) {
        e.y += shClamp((e.type === "brute" ? e.y0 + Math.sin(e.t) * 60 : P.y) - e.y, -40 * dt, 40 * dt);
        e.fireT = (e.fireT ?? e.fireAt) - dt;
        if (e.fireT <= 0) {
          if (e.type === "gunner") { e.fireT = 1.8 / fire; e.burst = 3; }
          else { e.fireT = 2.2 / fire; const a = shAim(e.x - 50, e.y); for (let i = -2; i <= 2; i++) shEnemyShot(e.x - 50, e.y, a + i * 0.2, bs * 0.85, "ebBig"); }
        }
        if (e.burst > 0 && (e.burstT = (e.burstT || 0) - dt) <= 0) { e.burst--; e.burstT = 0.15; shEnemyShot(e.x - 32, e.y, shAim(e.x - 32, e.y), bs); }
      } else e.x -= 240 * dt;
      break;
    }
    case "mine": e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 1.5) * 20; e.rot += dt; break;
    case "homer": case "tmissile": {
      const spd = e.type === "homer" ? 230 * R.cfg.spd : 260, turn = e.type === "homer" ? 2.2 : 1.8;
      if (e.t < (e.type === "homer" ? 4 : 3)) {
        const want = Math.atan2(P.y - e.y, P.x - e.x);
        let da = ((want - e.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; e.ang += shClamp(da, -turn * dt, turn * dt);
      }
      e.x += Math.cos(e.ang) * spd * dt; e.y += Math.sin(e.ang) * spd * dt;
      if (e.type === "tmissile" && Math.random() < 0.6) R.fx.push({ x: e.x + 14, y: e.y, vx: 30, vy: 0, life: 0.35, max: 0.35, r: 3.5, c: "#ff8a3b" });
      break;
    }
    case "tiny":
      if (e.home) {
        if (e.t < 3.5) { const want = Math.atan2(P.y - e.y, P.x - e.x); let da = ((want - e.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; e.ang += shClamp(da, -2 * dt, 2 * dt); }
        e.x += Math.cos(e.ang) * 150 * dt; e.y += Math.sin(e.ang) * 150 * dt;
      } else { e.x += e.vx * dt; e.y = e.y0 + e.amp * Math.sin(e.freq * e.t + e.ph); }
      break;
    case "junk":
      if (e.charge) { e.x -= 520 * R.cfg.spd * dt; break; }
      if (e.windup != null) {   // eye flashes for half a second, then it charges
        e.windup -= dt; e.flash = Math.floor(e.windup * 12) % 2 ? 0.05 : 0;
        if (e.windup <= 0) { e.charge = true; e.flash = 0; }
        break;
      }
      e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 2 + e.ph) * 10;
      if (e.x < SHW - 40 && e.x > P.x + 120 && Math.abs(P.y - e.y) < 24) e.windup = 0.5;
      break;
    case "sentinel": {
      if (e.leaving) { e.x += 220 * dt; if (e.x > SHW + 60) { e.dead = true; e.gone = true; } break; }
      if (!e.parked) { e.x += e.vx * dt; if (e.x <= e.stopX) { e.parked = true; e.st = -e.wait; } break; }
      e.st += dt;
      const tele = R.lv === 3 ? 0.7 : 1.0, aim = 0.7, cycle = aim + tele + 0.7 + 0.3;
      if (e.st < 0) break;
      // the second sentinel of a pair aims just above or below you, so the two beams close you in
      const ty = e.wait ? shClamp(P.y + (P.y < SHH / 2 ? 85 : -85), 60, SHH - 30) : P.y;
      if (e.st < aim) e.y += shClamp(ty - e.y, -260 * dt, 260 * dt);
      else if (!e.fired) { e.fired = true; R.beams.push({ x0: e.x - 30, y: e.y + 4, t: 0, tele, on: 0.7, w: 18, owner: e, small: true }); }
      if (e.st >= cycle) { e.st = 0; e.fired = false; if (++e.shots >= 3) e.leaving = true; }
      break;
    }
    case "skiff": {
      if (e.leaving) { e.x += 200 * dt; if (e.x > SHW + 90) { e.dead = true; e.gone = true; } break; }
      if (!e.parked) { e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 1.5) * 6; if (e.x <= e.stopX) e.parked = true; break; }
      e.y = e.y0 + Math.sin(e.t * 1.5) * 6;
      if ((e.fireT -= dt) <= 0) {
        // a volley of 3 cannonballs that fly in an arc and come down around your ship
        const mx = e.x - 26, my = e.y - 18, g = 300;
        [1.3, 1.65, 2.0].forEach(T => {
          const tx = P.x + shRand(-40, 40), ty = P.y + shRand(-30, 30);
          R.eb.push({ x: mx, y: my, vx: (tx - mx) / T, vy: (ty - my - 0.5 * g * T * T) / T, g, r: 10, kind: "ebBig" });
        });
        shFx(mx, my, 6, "#cfcfcf", 80, 4);
        e.fireT = 2.4 / fire;
        if (++e.volleys >= 3) { e.leaving = true; }
      }
      break;
    }
    case "raider": {
      if (e.leaving) { e.x += 260 * dt; if (e.x > SHW + 80) { e.dead = true; e.gone = true; } break; }
      if (!e.parked) { e.x += e.vx * dt; if (e.x <= e.stopX) e.parked = true; break; }
      if (e.hook && !e.hook.dead) break;                 // waits for its hook to come back
      e.st += dt;
      if (e.st < 0.8) e.y += shClamp(P.y - 8 - e.y, -220 * dt, 220 * dt);   // aim
      else if (e.st < 1.25) e.flash = Math.floor(e.st * 14) % 2 ? 0.05 : 0;    // white flash: the hook is coming
      else {
        e.flash = 0; e.st = -0.6;
        e.hook = shAdd("hook", e.x - 30, e.y + 8, { owner: e, vx: -640, hp: 1 });
        if (++e.throws >= 2) e.lastThrow = true;
      }
      if (e.lastThrow && (!e.hook || e.hook.dead)) e.leaving = true;
      break;
    }
    case "hook": {
      const o = e.owner;
      if (!e.back) { e.x += e.vx * dt; if (e.x < 40 || (o && o.x - e.x > 820)) e.back = true; }
      else {
        if (!o || o.dead) { e.dead = true; e.gone = true; break; }
        const d = o.x - 30 - e.x; e.x += Math.min(d, 700 * dt); e.y += shClamp(o.y + 8 - e.y, -400 * dt, 400 * dt);
        if (d < 6) { e.dead = true; e.gone = true; }
      }
      if (o && o.dead && !e.back) e.back = true;
      break;
    }
    case "shark": e.x += e.vx * dt; e.y = e.y0 + e.amp * Math.sin(e.freq * e.t + e.ph); break;
    case "powder": {
      if (!e.parked) { e.x += e.vx * dt; if (e.x <= e.stopX) { e.parked = e.t; } break; }
      if (e.t - e.parked > e.stay) { e.x += 260 * dt; break; }
      e.y += e.vy * R.cfg.spd * dt;
      if (e.y < 60) { e.y = 60; e.vy = Math.abs(e.vy); } if (e.y > SHH - 50) { e.y = SHH - 50; e.vy = -Math.abs(e.vy); }
      if ((e.fireT -= dt) <= 0) {
        e.fireT = 1.6 / fire;
        const mx = e.x - 34, my = e.y - 2;
        R.eb.push({ x: mx, y: my, vx: Math.cos(shAim(mx, my)) * bs * 0.9, vy: Math.sin(shAim(mx, my)) * bs * 0.9, r: 11, kind: "ebBig" });
        shFx(mx, my, 6, "#cfcfcf", 80, 4);
      }
      break;
    }
    case "orock": case "wreck": e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.spin * dt; break;
    case "girder": e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 0.7) * 8; break;
    case "orbit": shOrbitStep(R, e, dt); break;
    case "mast": e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 0.8) * 10; break;
    case "carrier": e.x += e.vx * dt; if (e.fromTop) e.y += 60 * dt; else e.y = e.y0 + Math.sin(e.t * 2) * 30; break;
    case "rock": e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.spin * dt; break;
  }
}

/* ---------------------------------------------------------------------
   🎨 DRAWING
   --------------------------------------------------------------------- */
function shDrawSprite(g, spr, x, y, rot = 0, flip = false) {
  if (!rot && !flip) return g.drawImage(spr.c, x - spr.w / 2, y - spr.h / 2, spr.w, spr.h);
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
  g.drawImage(spr.c, -spr.w / 2, -spr.h / 2, spr.w, spr.h); g.restore();
}
function shDrawImg(g, name, x, y, w, alpha = 1) {
  const im = shImg(name); if (!im.complete || !im.naturalWidth) return 0;
  const h = w * im.naturalHeight / im.naturalWidth;
  if (alpha !== 1) g.globalAlpha = alpha;
  g.drawImage(im, x - w / 2, y - h / 2, w, h);
  g.globalAlpha = 1;
  return h;
}
// painted enemies: [picture, width on screen] (the height follows the picture)
const SH_EN_PIC = { weaver: ["enemy-spinner", 50], drone: ["enemy-saucer", 58], darter: ["enemy-darter", 62], gunner: ["enemy-gunpod", 64],
  mine: ["enemy-mine", 46], homer: ["enemy-wasp", 58], tiny: ["enemy-swarm", 32],
  brute: ["enemy-gunship", 116], shark: ["enemy-shark", 86], powder: ["enemy-powder", 72], orock: ["obst-rock", 100], mast: ["obst-mast", 300], wreck: ["obst-wreck", 112], girder: ["obst-girder", 300], orbit: ["king-rock", 40], skiff: ["enemy-skiff", 84], raider: ["enemy-raider", 66], hook: ["enemy-hook", 40], junk: ["enemy-junkbot", 54], sentinel: ["enemy-sentinel", 66], carrier: ["enemy-supply", 72], tmissile: ["enemy-tmissile", 44] };
// small painted icons (assets/icons/ico-sh-*.webp), loaded once; null until ready
const SH_ICON = {};
function shIcon(n) {
  let im = SH_ICON[n];
  if (!im) { im = SH_ICON[n] = new Image(); im.src = n === "dust" ? "assets/space/sp-kind-dust.webp" : `assets/icons/ico-sh-${n}.webp`; }   // (stardust: the same vial as everywhere else)
  return im.complete && im.naturalWidth ? im : null;
}
["dust", "pk-missile", "pk-laser", "pk-spread", "pk-heart", "btn-shield"].forEach(shIcon);
function shDrawImgRot(g, name, x, y, w, rot) {
  const im = shImg(name); if (!im.complete || !im.naturalWidth) return false;
  const h = w * im.naturalHeight / im.naturalWidth;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  return true;
}
function shHeart(g, x, y, s, full) {
  g.beginPath(); g.moveTo(x, y + s * 0.8);
  g.bezierCurveTo(x - s * 1.2, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.2, y - s * 0.1, x, y + s * 0.8);
  g.fillStyle = full ? "#ff3b5c" : "rgba(255,255,255,0.15)"; g.fill();
  g.strokeStyle = "#1a0f2e"; g.lineWidth = 2; g.stroke();
}
function shTextOut(g, s, x, y, size, col = "#fff", align = "center") {
  g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = "middle";
  g.lineWidth = Math.max(3, size / 6); g.strokeStyle = "rgba(10,5,30,0.9)"; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y);
}
function shDraw() {
  const g = shCtx, R = shR; if (!g || !R) return;
  const P = R.p, st = R.st, lv = R.lv;
  g.save();
  // 🌌 sky
  const sky = SH_SKY[lv - 1];
  const bg = g.createLinearGradient(0, 0, 0, SHH); bg.addColorStop(0, sky.top); bg.addColorStop(1, sky.bottom);
  g.fillStyle = bg; g.fillRect(0, 0, SHW, SHH);
  // 🖼️ painted level background: a strip that loops while it scrolls (drawn nebula until the picture has loaded)
  const lvBg = shImg(`bg-level${lv}`);
  if (lvBg.complete && lvBg.naturalWidth) {
    const w = lvBg.naturalWidth * SHH / lvBg.naturalHeight;
    for (let x = -((R.bgX * 0.35) % w); x < SHW; x += w) g.drawImage(lvBg, x, 0, w + 1, SHH);
    if (lv === 6) { g.fillStyle = "rgba(10,5,25,0.3)"; g.fillRect(0, 0, SHW, SHH); }   // 👑 the junkyard is busy: dim it so ships and junk stand out
  } else {
    const neb = shNebula(lv), nx = -((R.bgX * 0.3) % 1920);
    g.drawImage(neb.c, nx, 0, 1920, 540); g.drawImage(neb.c, nx + 1920, 0, 1920, 540);
  }
  // 👹 boss fight background: fades in during the ⚠️ warning and stays for the whole fight
  const lastBoss = R.bossIdx >= shBossList(R).length - 1;   // the arena background is for the final boss only
  const bossA = !lastBoss ? 0 : R.phase === "warn" ? Math.min(1, R.warnT / 3) : R.boss ? 1 : 0, bossBg = shImg(`bg-boss${lv}`);
  if (bossA > 0 && bossBg.complete && bossBg.naturalWidth) { g.globalAlpha = bossA; g.drawImage(bossBg, 0, 0, SHW, SHH); g.globalAlpha = 1; }
  if (R.shake > 0) g.translate(shRand(-1, 1) * 8 * R.shake, shRand(-1, 1) * 8 * R.shake);
  for (const s of R.stars) { g.fillStyle = ["rgba(255,255,255,0.35)", "rgba(255,255,255,0.6)", "#fff"][s.z]; const sz = s.z + 1; g.fillRect(s.x, s.y, s.z === 2 ? 5 : sz, s.z === 2 ? 2 : sz); }

  // 🎁 pick-ups
  for (const k of R.pk) {
    // painted pick-ups (drawn shapes until the pictures have loaded)
    const pic = shIcon(k.k === "dust" ? "dust" : "pk-" + k.k), sz = k.k === "dust" ? 24 : 40;
    if (pic) {
      g.save(); g.translate(k.x, k.y); if (k.k === "dust") g.rotate(k.t * 3);
      if (k.k !== "dust") { g.globalAlpha = 0.5 + 0.25 * Math.sin(k.t * 6); g.fillStyle = shRad(g, 0, 0, sz * 0.3, sz * 0.85, ["rgba(255,255,255,0.7)", "rgba(255,255,255,0)"]); g.fillRect(-sz, -sz, sz * 2, sz * 2); g.globalAlpha = 1; }
      if (k.k === "dust") g.globalAlpha = SH_DUST_ALPHA;
      g.drawImage(pic, -sz / 2, -sz / 2, sz, sz); g.restore();
    } else { if (k.k === "dust") { g.save(); g.globalAlpha = SH_DUST_ALPHA; } shDrawSprite(g, shPickSprite(k.k), k.x, k.y, k.k === "dust" ? k.t * 3 : 0); if (k.k === "dust") g.restore(); }
  }
  // 👹 boss
  const b = R.boss;
  if (b && !b.gone) {
    let bx = b.x, by = b.y;
    if (b.warn) { bx += shRand(-3, 3); by += shRand(-2, 2); }
    const h = shDrawImg(g, b.img, bx, by, b.w);
    if (h && (b.flash > 0 || b.warn && Math.floor(R.t * 10) % 2 || b.inv > 0 && Math.floor(R.t * 12) % 2)) {
      g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = b.warn ? 0.45 : 0.35;
      shDrawImg(g, b.img, bx, by, b.w); g.restore();
    }
    // 🦀 the Scrap Crab's three jets flicker
    if (h && b.k === "crab") {
      g.save(); g.globalCompositeOperation = "lighter";
      for (const dx of [-0.05, 0.15, 0.33]) {
        const fx = bx + dx * b.w, fy = by + 0.42 * h, r = 14 + Math.random() * 6;
        g.globalAlpha = 0.35 + Math.random() * 0.25; g.fillStyle = shRad(g, fx, fy, 1, r, ["rgba(255,230,140,0.9)", "rgba(255,120,40,0)"]);
        g.beginPath(); g.arc(fx, fy, r, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    if ((b.def.dmgImg && b.img === b.def.dmgImg || b.k === "king" && b.phase === 4) && Math.random() < 0.3) R.fx.push({ x: bx + shRand(-0.4, 0.4) * b.w, y: by - shRand(0, 0.3) * h, vx: -30, vy: -50, life: 0.9, max: 0.9, r: 8, c: "rgba(70,60,70,0.5)", smoke: true });
  }
  // ☄️ beams (red warning line, then the beam)
  for (const bm of R.beams) {
    if (bm.t < bm.tele) {
      if (Math.floor(bm.t * 12) % 2 === 0) { g.strokeStyle = "rgba(255,60,60,0.9)"; g.lineWidth = 2; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(0, bm.y); g.lineTo(bm.x0, bm.y); g.stroke(); g.setLineDash([]); }
    } else {
      const k = Math.min(1, (bm.t - bm.tele) / 0.12), w = bm.w * k * (0.9 + Math.random() * 0.2);
      g.save(); g.globalCompositeOperation = "lighter";
      const gr = g.createLinearGradient(0, bm.y - w, 0, bm.y + w);
      const c1 = bm.col === "green" ? "rgba(40,255,110," : bm.small ? "rgba(255,40,90," : "rgba(255,80,40,";
      const c2 = bm.col === "green" ? "rgba(140,255,150," : bm.small ? "rgba(255,70,120," : "rgba(255,120,40,";
      gr.addColorStop(0, c1 + "0)"); gr.addColorStop(0.35, c2 + "0.85)"); gr.addColorStop(0.5, "rgba(255,240,240,1)"); gr.addColorStop(0.65, c2 + "0.85)"); gr.addColorStop(1, c1 + "0)");
      g.fillStyle = gr; g.fillRect(0, bm.y - w, bm.x0, w * 2); g.restore();
    }
  }
  // 👾 enemies
  for (const e of R.en) if (e.type === "hook" && e.owner && !e.owner.dead) {   // 🪝 the chain
    g.save(); g.strokeStyle = "#3a3d4a"; g.lineWidth = 5; g.setLineDash([7, 4]); g.beginPath(); g.moveTo(e.x + 16, e.y); g.lineTo(e.owner.x - 26, e.owner.y + 8); g.stroke();
    g.strokeStyle = "#8a8fa3"; g.lineWidth = 2; g.stroke(); g.restore();
  }
  for (const e of R.en) {
    const rot = e.type === "weaver" || e.type === "rock" || e.type === "mine" || e.type === "orock" || e.type === "wreck" || e.type === "orbit" ? e.rot : (e.type === "homer" || e.type === "tmissile" || (e.type === "tiny" && e.home)) ? e.ang - Math.PI : 0;
    // painted pictures for asteroids and spinners (drawn shapes until the picture has loaded)
    const pic = e.type === "rock" ? (R.lv === 6 ? `junk-${e.tier || "medium"}` : e.tier === "medium" && R.lv === 5 ? "rock-skull" : `rock-${e.tier || "medium"}`) : SH_EN_PIC[e.type] ? SH_EN_PIC[e.type][0] : null;
    const picW = e.type === "rock" ? e.size * 2.25 : SH_EN_PIC[e.type] ? SH_EN_PIC[e.type][1] : 50;
    if (pic && shDrawImgRot(g, pic, e.x, e.y, picW, rot)) {
      if (e.flash > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.5; shDrawImgRot(g, pic, e.x, e.y, picW, rot); g.restore(); }
    } else {
      const spr = e.type === "rock" ? shRock(e.size, e.v) : shEnemySprite(e.type);
      shDrawSprite(g, spr, e.x, e.y, rot);
      if (e.flash > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.6; shDrawSprite(g, spr, e.x, e.y, rot); g.restore(); }
    }
    if (e.type === "mine" && Math.floor(e.t * 3) % 2) { g.fillStyle = "#ff4040"; g.beginPath(); g.arc(e.x, e.y, 3.5, 0, Math.PI * 2); g.fill(); }
    if (e.type === "carrier") { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.25 + 0.15 * Math.sin(e.t * 6); g.fillStyle = "#5ef2ff"; g.beginPath(); g.arc(e.x, e.y, 34, 0, Math.PI * 2); g.fill(); g.restore(); }
  }
  // 💥 player shots
  for (const s of R.pb) shDrawSprite(g, shShotSprite(s.kind), s.x, s.y, s.vy ? Math.atan2(s.vy, s.vx) : 0);
  // ⚡ laser
  if (R.laser > 0) {
    const x0 = P.x + st.w * 0.4, w = 13 * (0.85 + Math.random() * 0.3);
    g.save(); g.globalCompositeOperation = "lighter";
    const gr = g.createLinearGradient(0, P.y - w, 0, P.y + w);
    gr.addColorStop(0, "rgba(40,200,255,0)"); gr.addColorStop(0.4, "rgba(80,220,255,0.85)"); gr.addColorStop(0.5, "#ffffff"); gr.addColorStop(0.6, "rgba(80,220,255,0.85)"); gr.addColorStop(1, "rgba(40,200,255,0)");
    g.fillStyle = gr; g.fillRect(x0, P.y - w, SHW - x0, w * 2); g.restore();
  }
  // 🚀 player ship
  if (R.phase !== "dead" || R.deadT < 0.05) {
    if (!(P.inv > 0 && P.shield <= 0 && Math.floor(R.t * 14) % 2)) {
      g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.5 + Math.random() * 0.3;
      g.fillStyle = shRad(g, P.x - st.w * 0.5, P.y, 1, 16, ["rgba(255,200,120,0.9)", "rgba(255,100,40,0)"]);
      g.fillRect(P.x - st.w * 0.5 - 18, P.y - 16, 36, 32); g.restore();
      if (R.odT > 0) {   // ⚡ overdrive glow
        const r = st.w * (0.62 + 0.05 * Math.sin(R.t * 20));
        g.save(); g.globalCompositeOperation = "lighter";
        g.fillStyle = shRad(g, P.x, P.y, r * 0.2, r, ["rgba(255,190,80,0.45)", "rgba(255,110,30,0.2)", "rgba(255,80,20,0)"]);
        g.beginPath(); g.ellipse(P.x, P.y, r, r * 0.7, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      shDrawImg(g, st.img, P.x, P.y, st.w);
    }
    if (P.open && P.shield <= 0) {   // 🏁 opening shield: a thin gold bubble
      const r = st.w * 0.6;
      g.save(); g.globalAlpha = 0.55 + 0.15 * Math.sin(R.t * 4);
      g.fillStyle = shRad(g, P.x, P.y, r * 0.5, r, ["rgba(255,215,90,0.03)", "rgba(255,215,90,0.15)", "rgba(255,235,150,0.5)"]);
      g.beginPath(); g.ellipse(P.x, P.y, r, r * 0.72, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(255,225,120,0.9)"; g.lineWidth = 2; g.stroke(); g.restore();
    }
    if (P.shield > 0) {
      const k = P.shield < 0.4 ? (Math.floor(R.t * 16) % 2 ? 0.3 : 0.9) : 0.9, r = st.w * 0.62;
      g.save(); g.globalAlpha = k;
      g.fillStyle = shRad(g, P.x, P.y, r * 0.5, r, ["rgba(120,240,255,0.05)", "rgba(120,240,255,0.25)", "rgba(200,255,255,0.7)"]);
      g.beginPath(); g.ellipse(P.x, P.y, r, r * 0.72, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(200,255,255,0.95)"; g.lineWidth = 2.5; g.stroke(); g.restore();
    }
  }
  // 🔴 enemy shots
  for (const s of R.eb) shDrawSprite(g, shShotSprite(s.kind), s.x, s.y, s.kind === "coin" ? R.t * 6 : 0);
  // ✨ effects
  g.save();
  for (const f of R.fx) {
    const a = Math.max(0, f.life / f.max);
    if (f.text) { g.globalAlpha = Math.min(1, a * 1.5); shTextOut(g, f.text, f.x, f.y, 20, f.c); continue; }
    g.globalAlpha = a;
    if (f.ring) { const r = f.to - (f.to - f.r) * a; g.strokeStyle = f.c; g.lineWidth = 3 * a + 1; g.beginPath(); g.arc(f.x, f.y, r, 0, Math.PI * 2); g.stroke(); continue; }
    g.globalCompositeOperation = f.smoke ? "source-over" : "lighter";
    g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r * (f.smoke ? 2 - a : 1), 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.restore();
  shDrawHud(g, R);
}
function shDrawHud(g, R) {
  const P = R.p, st = R.st;
  g.fillStyle = "rgba(8,4,24,0.55)"; g.fillRect(0, 0, SHW, 40);
  for (let i = 0; i < st.hearts; i++) shHeart(g, 22 + i * 26, 21, 10, i < P.hearts);
  // 🛡️ shield
  let x = 30 + st.hearts * 26 + 14;
  const ready = P.charges > 0, k = P.shieldCd <= 0 ? 1 : 1 - P.shieldCd / st.shieldCd;
  g.beginPath(); g.arc(x, 20, 14, 0, Math.PI * 2); g.fillStyle = P.shield > 0 ? "rgba(120,240,255,0.6)" : ready ? "rgba(80,200,255,0.35)" : "rgba(255,255,255,0.08)"; g.fill();
  g.beginPath(); g.arc(x, 20, 14, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.strokeStyle = ready ? "#8ff6ff" : "#5c7a99"; g.lineWidth = 3; g.stroke();
  { const pic = shIcon("btn-shield"); if (pic) { g.globalAlpha = ready || P.shield > 0 ? 1 : 0.5; g.drawImage(pic, x - 10, 11, 20, 20); g.globalAlpha = 1; } else shTextOut(g, "🛡️", x, 21, 14); }
  if (P.shieldCd > 0) shTextOut(g, String(Math.ceil(P.shieldCd)), x + 26, 21, 15, "#b9d6ff");
  if (st.shields > 1) shTextOut(g, `×${P.charges}`, x + 14, 7, 11, P.charges ? "#8ff6ff" : "#7a8aa8");   // 🛡️ Double shield: charges left
  if (shBuff(R) > 1.001) shTextOut(g, `💥 +${Math.round((shBuff(R) - 1) * 100)}%`, 172, 52, 13, "#ffb13b", "left");   // 🗑️ Junkyard damage bonus right now
  x += 52;
  // 🎁 special weapon
  if (P.special) { const pic = shIcon("pk-" + P.special); if (pic) { g.drawImage(pic, x, 8, 26, 26); shTextOut(g, `×${P.ammo}`, x + 30, 21, 17, "#fff", "left"); } else shTextOut(g, `${SH_SPECIAL[P.special].icon} ×${P.ammo}`, x, 21, 17, "#fff", "left"); }
  // ✨ stardust
  shTextOut(g, `${R.dust}`, SHW - 70, 21, 17, "#ffe66b", "right");
  { g.font = "800 17px system-ui, sans-serif"; const w = g.measureText(String(R.dust)).width, pic = shIcon("dust");
    if (pic) g.drawImage(pic, SHW - 70 - w - 24, 10, 20, 20); else shTextOut(g, "✨", SHW - 70 - w - 4, 21, 17, "#ffe66b", "right"); }
  shTextOut(g, `⭐ ${R.score.toLocaleString()}`, SHW - 150, 21, 17, "#fff", "right");
  // 🔥 streak and multiplier (under the score)
  if (R.streak > 0 || R.mult > 1) {
    const m = R.mult, col = SH_COMBO_COL[m - 1], nx = SH_COMBO[m], sz = 15 + 6 * (R.multPop || 0);
    const cx = 510;   // centred under the progress / boss bar
    shTextOut(g, `🔥 ${R.streak}`, cx - 6, 52, 15, "#ffd9a8", "right");
    shTextOut(g, `×${m}`, cx + 6, 52, sz, col, "left");
    if (nx) {   // progress to the next multiplier
      const k = (R.streak - SH_COMBO[m - 1]) / (nx - SH_COMBO[m - 1]);
      g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(cx - 60, 64, 120, 4);
      g.fillStyle = SH_COMBO_COL[m]; g.fillRect(cx - 60, 64, 120 * k, 4);
    }
  }
  // ⚡ overdrive bar (under the hearts)
  if (st.od) {
    const full = R.od >= SH_OD_FULL, on = R.odT > 0, k = on ? R.odT / st.od : R.od / SH_OD_FULL, ox = 14, ow = 140;
    g.fillStyle = "rgba(8,4,24,0.55)"; g.fillRect(ox - 4, 44, ow + 8, 16);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(ox + 18, 48, ow - 18, 8);
    g.fillStyle = on ? (Math.floor(R.t * 10) % 2 ? "#ffd34d" : "#ff8a2b") : full ? (Math.floor(R.t * 4) % 2 ? "#ffb13b" : "#ffe08a") : "#ff9a3b";
    g.fillRect(ox + 18, 48, (ow - 18) * k, 8);
    shTextOut(g, "⚡", ox + 7, 52, 13, "#ffd34d");
    if (full && !on && !shTouchUI) shTextOut(g, shBindLabel("overdrive"), ox + ow + 10, 52, 12, "#ffe08a", "left");
  }
  // progress (waves) or boss health
  const bx = 360, bw = 300;
  if (R.boss && !R.boss.dead && !R.boss.entering) {
    const b = R.boss;
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(bx, 13, bw, 14);
    g.fillStyle = ["#ff4d6a", "#ff8a2b", "#ffd02e", "#ff4df0"][b.phase - 1] || "#ffd02e"; g.fillRect(bx, 13, bw * Math.max(0, b.hp / b.max), 14);
    for (const f of b.def.phases || []) { g.fillStyle = "rgba(10,5,30,0.7)"; g.fillRect(bx + bw * f - 1, 13, 2, 14); }   // where the next phase starts
    g.strokeStyle = "#1a0f2e"; g.lineWidth = 2; g.strokeRect(bx, 13, bw, 14);
    shTextOut(g, t(b.def.name), bx + bw / 2, 20, 13);
  } else if (R.cfg.survive) {   // ⏱️ survival timer: time left, with the chest at the end of the bar
    const left = Math.max(0, R.cfg.survive - Math.max(0, R.t - 2.5)), k = 1 - left / R.cfg.survive;
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(bx, 15, bw, 10);
    g.fillStyle = left < 30 ? "#ff8a3b" : "#ffd34d"; g.fillRect(bx, 15, bw * k, 10);
    g.strokeStyle = "#1a0f2e"; g.lineWidth = 2; g.strokeRect(bx, 15, bw, 10);
    shTextOut(g, `⏱️ ${shClock(Math.ceil(left))}`, bx - 8, 20, 14, "#fff", "right");
    shTextOut(g, "💰", bx + bw + 14, 20, 16);
  } else if (!R.boss) {
    const k = Math.min(1, (R.t - R.segStart) / R.L.len);
    if (shBossList(R).length > 1) shTextOut(g, `${R.bossIdx + 1}/${shBossList(R).length}`, bx - 22, 20, 13, "#ffd34d");
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(bx, 15, bw, 10);
    g.fillStyle = "#7ad7ff"; g.fillRect(bx, 15, bw * k, 10);
    g.strokeStyle = "#1a0f2e"; g.lineWidth = 2; g.strokeRect(bx, 15, bw, 10);
    shTextOut(g, "👹", bx + bw + 14, 20, 16);
    shTextOut(g, `🚀`, bx + bw * k, 20, 14);
  }
  // banners
  if (R.banner) {
    // boss warnings are see-through (the game keeps going behind them) and pulse gently
    const a = Math.min(1, R.banner.life * 2) * (R.banner.warn ? 0.42 + 0.12 * Math.sin(R.t * 8) : 1);
    g.globalAlpha = a;
    if (R.banner.warn) {
      const gr = g.createLinearGradient(0, SHH / 2 - 50, 0, SHH / 2 + 50);
      gr.addColorStop(0, "rgba(160,0,20,0)"); gr.addColorStop(0.5, "rgba(160,0,20,0.25)"); gr.addColorStop(1, "rgba(160,0,20,0)");
      g.fillStyle = gr; g.fillRect(0, SHH / 2 - 50, SHW, 100);
    }
    shTextOut(g, R.banner.big, SHW / 2, SHH / 2 - 12, 44, R.banner.warn ? "#ff6b6b" : "#ffd34d");
    if (R.banner.small) shTextOut(g, R.banner.small, SHW / 2, SHH / 2 + 30, 24, "#fff");
    g.globalAlpha = 1;
  }
}

/* ---------------------------------------------------------------------
   🔁 LOOP, PAUSE AND THE PLAY PAGE
   --------------------------------------------------------------------- */
const shVisible = () => state.view === "games" && state.gamePage === "shooter" && !document.hidden && $("mainMenu").hidden && $("modal").hidden;
function shLoop(ts) {
  shRaf = 0;
  if (!shR) return;
  if (!shVisible()) { if (!shR.end) shPause(true); return; }
  const dt = Math.min(0.1, Math.max(0, (ts - shLast) / 1000)); shLast = ts;
  if (!shR.paused) { shAcc += dt; let n = 0; while (shAcc >= SH_DT && n++ < 6) { shUpdate(SH_DT); shAcc -= SH_DT; } if (n >= 6) shAcc = 0; }
  shDraw();
  if (!shR.paused && !(shR.end && shR.fx.length === 0)) shRaf = requestAnimationFrame(shLoop);
}
function shKick() { if (!shRaf && shR && shCanvas) { shLast = performance.now(); shAcc = 0; shRaf = requestAnimationFrame(shLoop); } }
function shStop() { if (shRaf) cancelAnimationFrame(shRaf); shRaf = 0; }
function shPause(on) {
  const R = shR; if (!R || R.end) return;
  R.paused = on; for (const k in shKeys) shKeys[k] = false;
  const o = $("shOverlay");
  if (o) {
    o.hidden = !on;
    if (on) o.innerHTML = `<div class="shPanel"><h2>⏸️ Paused</h2>
      <p class="muted">Level ${R.lv}: ${R.L.name} · ${shClock(R.t)}</p>
      <div class="shScore">⭐ Score: <b>${R.score.toLocaleString()}</b></div>
      <p class="muted">🔥 Streak: <b>${R.streak}</b> · ×${R.mult} score</p>
      <div class="moneyRow" style="justify-content:center"><button class="btn big" data-shp="resume">▶ Resume</button>
      <button class="btn ghost" data-shp="quit">${sxI("quit")}<span>Quit level</span></button></div>
      <div class="shPauseKeys">${shTouchUI
        ? `<span>👆 Drag anywhere to fly</span><span>🛡️ Shield button</span><span>🚀 Special weapon button</span>${R.st.od ? "<span>⚡ Overdrive button</span>" : ""}<span>⏸️ Pause button</span>`
        : `<span><b>⬆️⬇️⬅️➡️ / WASD</b> Move</span><span><b>${shBindLabel("shield")}</b> 🛡️ Shield</span><span><b>${shBindLabel("special")}</b> 🚀 Special weapon</span>${R.st.od ? `<span><b>${shBindLabel("overdrive")}</b> ⚡ Overdrive</span>` : ""}
           <span><b>${SH.auto ? "Auto-fire on" : "Space"}</b> 🔫 Shoot</span><span><b>P / Esc</b> ⏸️ Pause</span>${gfCan() ? `<span><b>O</b> ${GF_SVG} Full screen</span>` : ""}`}</div>
      <p class="muted">If you quit, you keep the stardust you collected.</p></div>`;
  }
  if (on) { shDraw(); save(); } else shKick();
}
function shShowEnd() {
  const R = shR, E = R.end, o = $("shOverlay"); if (!o) return;
  o.hidden = false;
  o.innerHTML = E.win
    ? `<div class="shPanel win"><h2>🏆 Level ${R.lv} cleared!</h2>
        ${R.cfg.survive ? `<p>You survived <b>${shClock(R.cfg.survive)}</b> in the pirates' graveyard!</p>` : `<p><b>${R.L.boss}</b> was defeated in ${shClock(R.t)}.</p>`}
        <div class="shScore">⭐ Score: <b>${R.score.toLocaleString()}</b>${R.newBest ? ` <span class="shNewBest">${sxI("newbest")}New best score!</span>` : ""}</div>
        <div class="shEndStats"><span>${sxI("enemies")}Enemies destroyed: <b>${R.kills}</b></span><span>${sxI("lives")}Lives lost: <b>${R.hits}</b></span><span>🛡️ Hits blocked: <b>${R.blocks}</b></span><span>🔥 Best streak: <b>${R.bestStreak}</b>${R.newStreak ? " · 🏅 new record!" : ""}</span></div>
        ${E.loot ? shLootHtml(E) : `<div class="shEndReward">${E.money ? `<span>💰 <b>+${fmt(E.money)}</b></span>` : ""}<span>${shDustIco} <b>+${R.dust.toLocaleString()}</b> stardust</span></div>`}
        ${E.first ? `<p class="shFirst">⭐ First clear!${R.lv < SH_LEVELS.length ? ` Level ${R.lv + 1} is now open.` : " You beat every level!"}</p>` : ""}
        ${E.first && R.L.junk ? `<p class="shFirst">🎨 Junkyard ship skins and 🗑️ Junkyard upgrades unlocked! Find them in the 🛸 Hangar and ⬆️ Upgrades.</p>` : ""}
        <div class="moneyRow" style="justify-content:center" ${E.loot && !E.opened ? "hidden" : ""}>
          ${R.lv < SH_LEVELS.length ? `<button class="btn big" data-shp="next">▶ Level ${R.lv + 1}</button>` : ""}
          <button class="btn" data-shp="again">${sxI("again")}<span>Play again</span></button><button class="btn ghost" data-shp="hangar">🛸 Hangar</button></div></div>`
    : `<div class="shPanel lose"><h2>${sxI("destroyed")}Your ship was destroyed</h2>
        <p>You made it ${E.pct}% of the way through level ${R.lv}. The level starts over from the beginning.</p>
        <div class="shScore">⭐ Score: <b>${R.score.toLocaleString()}</b>${R.newBest ? ` <span class="shNewBest">${sxI("newbest")}New best score!</span>` : ""}</div>
        <div class="shEndStats"><span>${sxI("enemies")}Enemies destroyed: <b>${R.kills}</b></span><span>🛡️ Hits blocked: <b>${R.blocks}</b></span><span>🔥 Best streak: <b>${R.bestStreak}</b>${R.newStreak ? " · 🏅 new record!" : ""}</span></div>
        <p>${shDustIco} You keep the <b>${R.dust.toLocaleString()}</b> stardust you collected. Spend it on upgrades in the hangar.</p>
        <div class="moneyRow" style="justify-content:center"><button class="btn big" data-shp="again">${sxI("again")}<span>Try again</span></button>
          <button class="btn ghost" data-shp="hangar">🛸 Hangar</button></div></div>`;
}
// 🏴‍☠️ loot box on the win screen: closed chest → it shakes → a reel of rarity cards spins and slows down onto the prize
// (the prize was already rolled and paid in shWin; the reel only shows it)
const SH_REEL_CARD = () => (isPhone() ? 78 : 104), SH_REEL_GAP = 8, SH_REEL_WIN = 46, SH_REEL_LEN = 54, SH_REEL_MS = 5600;
const shLootCard = (k) => `<div class="shCard ${k}"><img src="assets/shooter/loot-${k}.webp" alt=""><span>${k === "pet" ? "Pet" : SH_LOOT.find(T => T.k === k).name}</span></div>`;
function shReelCards(win) {
  const odds = shLootOdds().filter(T => T.p > 0), sum = odds.reduce((a, T) => a + T.p, 0);
  const pick = () => { let r = Math.random() * sum; for (const T of odds) if ((r -= T.p) < 0) return T.k; return "common"; };
  const cards = Array.from({ length: SH_REEL_LEN }, pick);
  cards[SH_REEL_WIN] = win;
  // a "near miss": often put something better right next to the prize
  const better = { common: "rare", rare: "epic", epic: "legendary", legendary: shHasPet() ? "epic" : "pet", pet: "legendary" };
  if (Math.random() < 0.6) cards[SH_REEL_WIN + (Math.random() < 0.5 ? 1 : -1)] = better[win];
  return cards;
}
function shLootHtml(E) {
  const L = E.loot;
  if (E.reel) return `<div class="shReel"><div class="shReelStrip" id="shReelStrip">${E.reel.map(shLootCard).join("")}</div><div class="shReelPointer"></div></div>
    <button class="btn small" data-shp="lootskip">⏩ Skip</button>`;
  if (!E.opened) return `<div class="shLoot"><img class="shChest" src="assets/shooter/chest-closed.webp" alt="Loot box">
    <button class="btn big" data-shp="loot">🏴‍☠️ Open the loot box</button><div class="shEndReward small"><span>${shDustIco} <b>+${shR.dust.toLocaleString()}</b> stardust</span></div></div>`;
  return `<div class="shLoot open"><div class="shWinCard">${shLootCard(L.k)}</div>
    <div class="shLootTier ${L.k}">${L.k === "pet" ? "🐾 Pet" : L.name}</div>
    ${L.k === "pet"
      ? `<div class="shPetWin"><img src="assets/pet/pet-portrait.webp" alt="Pet"><div><b>You found a pet!</b><br>Your new friend now lives on your 💰 Income page. It drinks the ⚡ energy drink and taps the coin for you!</div></div>`
      : `<div class="shEndReward"><span>💰 <b>+${fmt(E.money)}</b></span><span class="muted">${L.min} min of income</span></div>`}
    <div class="shEndReward small"><span>${shDustIco} <b>+${shR.dust.toLocaleString()}</b> stardust</span></div></div>`;
}
function shOpenLoot() {
  const E = shR && shR.end; if (!E || !E.loot || E.opened || E.opening || E.reel) return;
  E.opening = true;
  const img = document.querySelector(".shChest"); if (img) img.classList.add("shake");
  setTimeout(() => {
    E.opening = false; if (!shR || shR.end !== E) return;
    E.reel = shReelCards(E.loot.k); shShowEnd(); shSpinReel(E);
  }, 700);
}
function shSpinReel(E) {
  const strip = $("shReelStrip"); if (!strip) return;
  const box = strip.parentElement.clientWidth, cw = SH_REEL_CARD() + SH_REEL_GAP;
  // stop somewhere inside the winning card (sometimes close to its edge, for tension)
  const inside = (Math.random() - 0.5) * SH_REEL_CARD() * 0.8;
  const to = -(SH_REEL_WIN * cw + SH_REEL_CARD() / 2 + inside) + box / 2;
  E.anim = strip.animate([{ transform: "translateX(0)" }, { transform: `translateX(${to}px)` }],
    { duration: SH_REEL_MS, easing: "cubic-bezier(0.08, 0.6, 0.12, 1)", fill: "forwards" });
  E.anim.onfinish = () => {
    const win = strip.children[SH_REEL_WIN]; if (win) win.classList.add("won");
    setTimeout(() => shReelDone(E), 900);
  };
}
function shReelDone(E) {
  if (!E || E.opened) return;
  if (E.anim) { E.anim.onfinish = null; E.anim.cancel(); }
  E.reel = null; E.opened = true; if (typeof petReveal === "function") petReveal();
  if (shR && shR.end === E) shShowEnd();
}
function shRenderPlay() {
  const v = $("shooterView");
  v.innerHTML = `<div class="shPlay">
      <div class="shStage" id="shStage">
        <canvas id="shCanvas" width="${SHW}" height="${SHH}"></canvas>
        <button class="shPauseBtn" data-shp="pause" aria-label="Pause">⏸️</button>${gfBtnHtml("sh", "shFsBtn")}
        <div class="shTouch ${shTouchUI ? "" : "off"}">
          <button class="shTBtn sp" data-shp="special" aria-label="Special weapon">${ico("sh-btn-special")}</button>
          <button class="shTBtn sh" data-shp="shield" aria-label="Shield">${ico("sh-btn-shield")}</button>
          ${shR.st.od ? `<button class="shTBtn od" data-shp="overdrive" aria-label="Overdrive"><img class="ico" src="assets/icons/ico-sh-btn-overdrive.webp" alt="" data-fb="⚡"></button>` : ""}
        </div>
        <div class="shOverlay" id="shOverlay" hidden></div>
      </div>
      <p class="muted shRotate">📱 Turn your phone sideways for a bigger screen.</p>
    </div>`;
  shCanvas = $("shCanvas"); shSizeCanvas(true);
  shBindTouch();
  if (shR.end) { shDraw(); if (shR.end.reel) { shR.end.reel = null; shR.end.opened = true; if (typeof petReveal === "function") petReveal(); } shShowEnd(); }
  else if (shR.paused) { shR.paused = false; shPause(true); }
  else shKick();
}
// 🖥️ canvas resolution: the screen's pixel ratio (max 2) in the window; in ⛶ full screen as sharp as the screen, up to 1440p
function shSizeCanvas(force) {
  if (!shCanvas || !shCanvas.isConnected) return;
  const dpr = window.devicePixelRatio || 1;
  const k = gfOn === "sh" ? Math.min(gfTouch() ? 2 : 2560 / SHW, Math.max(1, shCanvas.clientWidth * dpr / SHW)) : Math.min(2, Math.max(1, dpr));
  if (!force && Math.abs(shCanvas.width - Math.round(SHW * k)) < 2) return;
  shCanvas.width = Math.round(SHW * k); shCanvas.height = Math.round(SHH * k);
  shCtx = shCanvas.getContext("2d"); shCtx.setTransform(shCanvas.width / SHW, 0, 0, shCanvas.height / SHH, 0, 0);
  if (!force && shR && (shR.paused || shR.end)) shDraw();
}
function shBindTouch() {
  const c = shCanvas; let last = null;
  c.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" && !shTouchUI) { shTouchUI = true; document.querySelector(".shTouch")?.classList.remove("off"); }
    if (!shR || shR.paused || shR.end) return;
    last = { x: e.clientX, y: e.clientY, id: e.pointerId }; shR.touching = true;
    try { c.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  c.addEventListener("pointermove", (e) => {
    if (!last || e.pointerId !== last.id || !shR) return;
    const s = SHW / c.clientWidth;
    shR.p.tdx += (e.clientX - last.x) * s * 1.25; shR.p.tdy += (e.clientY - last.y) * s * 1.25;
    last = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.preventDefault();
  });
  const up = (e) => { if (last && e.pointerId === last.id) { last = null; if (shR) shR.touching = false; } };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
}
$("shooterView").addEventListener("pointerdown", (e) => {
  const b = e.target.closest("[data-shp]"); if (!b || !shR) return;
  const a = b.dataset.shp;
  if (a === "shield") { e.preventDefault(); shUseShield(shR); }
  if (a === "special") { e.preventDefault(); shUseSpecial(shR); }
  if (a === "overdrive") { e.preventDefault(); shUseOverdrive(shR); }
});
$("shooterView").addEventListener("click", (e) => {
  const b = e.target.closest("[data-shp]"); if (!b || !shR) return;
  const a = b.dataset.shp, lv = shR.lv;
  if (a === "loot") shOpenLoot();
  if (a === "lootskip") shReelDone(shR.end);
  if (a === "pause") shPause(!shR.paused);
  if (a === "resume") shPause(false);
  if (a === "quit" || a === "hangar") shQuit();
  if (a === "again") { shR = null; shStart(lv); }
  if (a === "next") { shR = null; shStart(lv + 1); }
});
const SH_GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space", "KeyJ", "KeyP", "Escape"]);
document.addEventListener("keydown", (e) => {
  const isShield = shBindCodes("shield").includes(e.code), isSpecial = shBindCodes("special").includes(e.code), isOd = shBindCodes("overdrive").includes(e.code);
  if (!shR || !shVisible() || !(SH_GAME_KEYS.has(e.code) || isShield || isSpecial || isOd) || e.target.closest("input, textarea, select")) return;
  e.preventDefault();
  if (e.code === "KeyP" || e.code === "Escape") { if (!e.repeat && !shR.end && !gfEscEaten(e)) shPause(!shR.paused); return; }
  if (shR.paused || shR.end) return;
  shKeys[e.code] = true;
  if (e.repeat) return;
  if (isShield) shUseShield(shR);
  if (isSpecial) shUseSpecial(shR);
  if (isOd) shUseOverdrive(shR);
});
document.addEventListener("keyup", (e) => { shKeys[e.code] = false; });
document.addEventListener("visibilitychange", () => { if (document.hidden && shR && !shR.end) shPause(true); });
window.addEventListener("blur", () => { for (const k in shKeys) shKeys[k] = false; });

/* ---------------------------------------------------------------------
   🏴‍☠️ PIRATE CHEST SHOP (hangar): after beating Admiral Dreadmaw, buy a pirate loot box for ✨ 10,000 stardust.
   Same prizes and odds as the level 4 loot box; the prize is rolled and paid at purchase, the reel just shows it.
   --------------------------------------------------------------------- */
const SH_CHEST_PRICE = 10000;
function shChestCard() {
  const open = SH.done >= 4;
  return `<div class="card shChestShop ${open ? "" : "locked"}">
    <img class="shChestShopImg" src="assets/shooter/chest-closed.webp" alt="">
    <div class="grow"><h3>🏴‍☠️ Pirate chest</h3>
      <div class="muted">The same loot box as level 4: 40–180 min of income by rarity${shHasPet() ? "" : " or the rare pet"}.</div></div>
    ${open ? `<button class="btn" data-sh-chest ${SH.dust >= SH_CHEST_PRICE ? "" : "disabled"}>Buy · ${shDustIco} ${SH_CHEST_PRICE.toLocaleString()}</button>`
      : `<button class="btn" disabled>🔒 Beat Admiral Dreadmaw first</button>`}
  </div>`;
}
let shChest = null;   // the chest being opened in the pop-up
function shBuyChest() {
  if (shChest && !$("modal").hidden) return;   // one chest at a time (a closed pop-up frees it)
  shChest = null;
  if (SH.done < 4 || SH.dust < SH_CHEST_PRICE) return;
  SH.dust -= SH_CHEST_PRICE;
  const loot = shLootRoll(), min = loot.min ? Math.round(shRand(loot.min[0], loot.min[1])) : 0;
  const money = loot.k === "pet" ? 0 : Math.round(min * 60 * mineBase());
  state.money += money; clickedThisSecond += money; SH.earned += money;
  SH.loots = (SH.loots || 0) + 1; SH.chestsBought = (SH.chestsBought || 0) + 1;
  if (loot.k === "pet") state.pet = { owned: true, pending: true, at: Date.now(), name: "Mochi", pets: 0, taps: 0 };   // pending: revealed when the chest is opened
  save(); updateCounter(); renderShooter();
  shChest = { k: loot.k, name: loot.name, min, money, stage: "closed" };
  shChestShow();
}
function shChestShow() {
  const C = shChest; if (!C) return;
  let body;
  if (C.stage === "closed") body = `<div class="shLoot"><img class="shChest" src="assets/shooter/chest-closed.webp" alt="Loot box">
    <button class="btn big" data-shc="open">🏴‍☠️ Open the loot box</button></div>`;
  else if (C.stage === "reel") body = `<div class="shReel"><div class="shReelStrip" id="shcStrip">${C.reel.map(shLootCard).join("")}</div><div class="shReelPointer"></div></div>
    <button class="btn small" data-shc="skip">⏩ Skip</button>`;
  else body = `<div class="shLoot open"><div class="shWinCard">${shLootCard(C.k)}</div>
    <div class="shLootTier ${C.k}">${C.k === "pet" ? "🐾 Pet" : C.name}</div>
    ${C.k === "pet"
      ? `<div class="shPetWin"><img src="assets/pet/pet-portrait.webp" alt="Pet"><div><b>You found a pet!</b><br>Your new friend now lives on your 💰 Income page. It drinks the ⚡ energy drink and taps the coin for you!</div></div>`
      : `<div class="shEndReward"><span>💰 <b>+${fmt(C.money)}</b></span><span class="muted">${C.min} min of income</span></div>`}
    <div class="moneyRow" style="justify-content:center">
      ${SH.dust >= SH_CHEST_PRICE ? `<button class="btn" data-shc="again">🏴‍☠️ Buy another · ${shDustIco} ${SH_CHEST_PRICE.toLocaleString()}</button>` : ""}
      <button class="btn ghost" data-shc="close">Close</button></div></div>`;
  showModal(`<div class="shChestModal"><h2>🏴‍☠️ Pirate chest</h2>${body}</div>`);
  $("modalBox").classList.add("wide");
  if (C.stage === "reel") shChestSpin();
}
function shChestSpin() {
  const C = shChest, strip = $("shcStrip"); if (!strip) return;
  const box = strip.parentElement.clientWidth, cw = SH_REEL_CARD() + SH_REEL_GAP;
  const to = -(SH_REEL_WIN * cw + SH_REEL_CARD() / 2 + (Math.random() - 0.5) * SH_REEL_CARD() * 0.8) + box / 2;
  C.anim = strip.animate([{ transform: "translateX(0)" }, { transform: `translateX(${to}px)` }],
    { duration: SH_REEL_MS, easing: "cubic-bezier(0.08, 0.6, 0.12, 1)", fill: "forwards" });
  C.anim.onfinish = () => { const w = strip.children[SH_REEL_WIN]; if (w) w.classList.add("won"); C.doneT = setTimeout(shChestDone, 900); };
}
function shChestDone() {
  const C = shChest; if (!C || C.stage === "done") return;
  if (C.anim) { C.anim.onfinish = null; C.anim.cancel(); }
  clearTimeout(C.doneT); C.stage = "done"; if (typeof petReveal === "function") petReveal(); shChestShow();
}
$("modalBox").addEventListener("click", (e) => {
  const b = e.target.closest("[data-shc]"); if (!b || !shChest) return;
  const a = b.dataset.shc, C = shChest;
  if (a === "open" && C.stage === "closed") {
    const img = document.querySelector(".shChestModal .shChest"); if (img) img.classList.add("shake");
    b.disabled = true;
    setTimeout(() => { if (shChest !== C) return; C.reel = shReelCards(C.k); C.stage = "reel"; shChestShow(); }, 700);
  }
  if (a === "skip") shChestDone();
  if (a === "close") { shChest = null; hideModal(); renderShooter(); }
  if (a === "again") { shChest = null; shBuyChest(); }
});
document.addEventListener("click", (e) => { if (e.target.closest("[data-sh-chest]") && !e.target.closest("[data-sh-chest]").disabled) shBuyChest(); });

// keep this last: if the game was left on the Nebula Strike page, draw it now (everything above must be defined first)
if (state.view === "games" && state.gamePage === "shooter") renderGames();
