/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🚀 NEBULA STRIKE (🎮 Mini-games): a side-scrolling space shooter.
   - Unlock: build the 🚀 Space Mission Center once. It stays unlocked for good (also after a prestige).
   - 3 levels, each ending with a boss. Beating a level unlocks the next one. Levels are free to play.
     Lose every life and the level starts over from the beginning (the ✨ stardust you picked up is kept).
   - ✨ Stardust: dropped by enemies and paid for clearing a level. It buys ships and upgrades;
     every ship has its own upgrades.
   - 💰 Money: the first clear of a level pays SH_LEVELS[].first minutes of income, every later clear
     .again minutes (income = the Gold Mine Dig base: business income over the last minute).
   - 🛡️ Shield: usable every 15 s; it stays up 1.5 s and blocks the next hit, then breaks.
   - 🔥 Combo: kills in a row without losing a life raise the score multiplier (×1 → ×5). SH.bestStreak = best streak ever.
   - ⚡ Overdrive (upgrade, opens after level 4): a bar that fills as you kill; when full, 3 / 4 / 5 s of super-fire.
   This file: save data, ships, upgrades, levels and the 🛸 hangar page.
   js/31-shooter-art.js draws the pictures, js/32-shooter-game.js runs the game.
   ===================================================================== */
if (!state.shooter) state.shooter = {};
const SH = state.shooter;
SH.done = SH.done || 0;            // levels cleared (0–3); level n+1 is open
SH.dust = SH.dust || 0;            // ✨ stardust you have
SH.dustAll = SH.dustAll || 0;      // ✨ stardust earned in total
SH.ship = SH.ship || "sparrow";
SH.owned = SH.owned || ["sparrow"];
SH.up = SH.up || {};               // { ship: { upgrade: level } }
SH.best = SH.best || {};           // fastest clear per level (seconds)
SH.clears = SH.clears || {};       // clears per level
SH.bestScore = SH.bestScore || {};  // ⭐ best score per level
for (const k of ["runs", "wins", "kills", "blocks", "earned", "perfect", "bossKills"]) SH[k] = SH[k] || 0;
if (typeof SH.auto !== "boolean") SH.auto = true;   // 🔫 auto-fire (otherwise hold Space)
// ⌨️ key bindings for the shield and the special weapon: null = the default keys, otherwise { code, label } picked in the hangar
SH.bind = SH.bind || { shield: null, special: null };
if (SH.bind.overdrive === undefined) SH.bind.overdrive = null;
const SH_BIND_DEF = { shield: { codes: ["ShiftLeft", "ShiftRight", "KeyK"], label: "Shift / K" }, special: { codes: ["KeyX", "KeyL"], label: "X / L" }, overdrive: { codes: ["KeyC", "KeyU"], label: "C / U" } };
const SH_BIND_NAME = { shield: "🛡️ Shield", special: "🚀 Special weapon", overdrive: "⚡ Overdrive" };
const shBindKeys = () => ["shield", "special", ...(SH.done >= 4 ? ["overdrive"] : [])];
// keys that can't be used: moving, pausing and menu keys
const SH_BIND_BLOCK = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "KeyP", "Escape", "Space", "KeyJ", "KeyO", "Tab", "MetaLeft", "MetaRight", "ContextMenu"]);
const shBindCodes = (a) => (SH.bind[a] ? [SH.bind[a].code] : SH_BIND_DEF[a].codes);
const shBindLabel = (a) => (SH.bind[a] ? SH.bind[a].label : SH_BIND_DEF[a].label);
function shKeyLabel(e) {
  const names = { Space: "Space", ShiftLeft: "Shift", ShiftRight: "Right Shift", ControlLeft: "Ctrl", ControlRight: "Right Ctrl", AltLeft: "Alt", AltRight: "Alt Gr",
    Enter: "Enter", Backspace: "Backspace", CapsLock: "Caps Lock", Tab: "Tab" };
  if (names[e.code]) return names[e.code];
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3);
  if (/^Digit\d$/.test(e.code)) return e.code.slice(5);
  if (/^Numpad/.test(e.code)) return "Num " + e.code.slice(6);
  return e.key && e.key.length === 1 ? e.key.toUpperCase() : e.code;
}
let shBinding = null;   // the action waiting for a key press in the hangar

/* ----- 🛸 SHIPS -----
   speed: px / sec · hearts: lives · rate: shots / sec · dmg: damage per shot · hit: hitbox radius · cost: upgrade price factor */
const SH_SHIPS = {
  sparrow:   { name: "Sparrow",   price: 0,    speed: 300, hearts: 3, gun: "single", rate: 6,   dmg: 1,    w: 92,  hit: 14, cost: 1,
    desc: "Balanced starter ship with one steady gun." },
  dart:      { name: "Dart",      price: 600,  speed: 390, hearts: 2, gun: "twin",   rate: 8,   dmg: 0.55, w: 116, hit: 10, cost: 1.25,
    desc: "Very fast and small, with twin rapid-fire guns, but only 2 lives." },
  bulwark:   { name: "Bulwark",   price: 1500, speed: 225, hearts: 5, gun: "heavy",  rate: 3.5, dmg: 1.6,  w: 100, hit: 19, cost: 1.25,
    desc: "A slow flying fortress with a heavy double cannon and 5 lives." },
  sovereign: { name: "Sovereign", price: 5000, speed: 340, hearts: 4, gun: "royal",  rate: 7,   dmg: 1.4,  w: 126, hit: 12, cost: 1.75, needs: 3,
    desc: "The legendary golden ship: fast, 4 lives and an energy cannon with side bolts." },
};
const SH_SHIP_IDS = Object.keys(SH_SHIPS);
// shots per second × damage (side bolts included): used for the firepower bar
const shDps = (id) => { const s = SH_SHIPS[id]; return s.rate * s.dmg * (s.gun === "twin" || s.gun === "heavy" ? 2 : 1) + (s.gun === "royal" ? s.rate * s.dmg * 0.32 * 2 : 0); };

/* ----- ⬆️ UPGRADES (bought separately for every ship, paid with ✨ stardust; price × the ship's cost factor) ----- */
const SH_UPS = {
  dmg:        { icon: "💥", name: "Damage",          max: 5, costs: [40, 90, 160, 260, 400], eff: (l) => l ? `+${l * 15}% damage` : "normal damage" },
  rate:       { icon: "🔫", name: "Fire rate",       max: 5, costs: [40, 90, 160, 260, 400], eff: (l) => l ? `+${l * 10}% fire rate` : "normal fire rate" },
  hull:       { icon: "❤️", name: "Hull armour",     max: 2, costs: [200, 450],              eff: (l) => l ? `+${l} ${l === 1 ? "life" : "lives"}` : "no extra lives" },
  shieldCd:   { icon: "🛡️", name: "Shield recharge", max: 5, costs: [50, 110, 190, 300, 450], eff: (l) => `shield every ${15 - l} sec` },
  shieldTime: { icon: "⏱️", name: "Shield time",     max: 5, costs: [50, 110, 190, 300, 450], eff: (l) => `shield stays up ${(1.5 + l * 0.1).toFixed(1)} sec` },
  ammo:       { icon: "🚀", name: "Special ammo",    max: 3, costs: [80, 180, 320],          eff: (l) => l ? `+${l * 25}% special weapon ammo` : "normal special weapon ammo" },
  magnet:     { icon: "🧲", name: "Stardust magnet", max: 3, costs: [60, 150, 300],          eff: (l) => ["no magnet", "small pull range", "medium pull range", "large pull range"][l] },
  overdrive:  { icon: "⚡", name: "Overdrive",       max: 3, costs: [500, 900, 1400],        needs: 4,
                eff: (l) => l ? `${l + 2} sec of super-fire when the bar is full` : "no overdrive" },
};
const SH_UP_IDS = Object.keys(SH_UPS);
/* ----- 🗑️ JUNKYARD (opens with the first clear of level 6): a Junkyard skin for the Dart, Bulwark and Sovereign
   (on / off in the hangar) and 2 unique one-level upgrades per ship, each ✨ 5,000 stardust + 1 gcoin ----- */
SH.jy = SH.jy || {};       // { ship: { upgrade: true } }
SH.skin = SH.skin || {};   // { ship: true } = the Junkyard skin is on
const SH_JY_DUST = 5000, SH_JY_GC = 1;
const SH_JY = {
  dart:      [{ k: "shield2", icon: "🛡️", name: "Double shield",    eff: "Two shield charges: use them one after the other; each recharges on its own, and when both are used up the first one recharges 2× faster" },
              { k: "fury",    icon: "🔥", name: "Shield fury",      eff: "+35% damage while your shield is up and for 3 seconds after it ends" }],
  bulwark:   [{ k: "life",    icon: "❤️", name: "Scrap hull",       eff: "+1 life" },
              { k: "rage",    icon: "💢", name: "Last stand",       eff: "+8% damage for every life you have lost" }],
  sovereign: [{ k: "od2",     icon: "⚡", name: "Overcharged core", eff: "⚡ Overdrive charges 1.5× faster" },
              { k: "openshield", icon: "🏁", name: "Opening shield", eff: "Every run starts with a shield that blocks the first hit (your normal shield stays ready)" }],
};
const shJyOpen = () => SH.done >= 6;
const shJy = (ship, k) => !!(SH.jy[ship] && SH.jy[ship][k]);
const shJy0 = shJy;
// ⛔ any bought upgrade (normal or Junkyard) can be switched off per ship, e.g. for a challenge run: SH.off = { ship: { upgrade: true } }
SH.off = SH.off || {};
const shUpOn = (ship, k) => !(SH.off[ship] && SH.off[ship][k]);
const shOffBtn = (ship, k) => `<button class="shOffBtn ${shUpOn(ship, k) ? "" : "off"}" data-sh-off="${k}" title="${shUpOn(ship, k) ? "Switch this upgrade off for this ship" : "Switch this upgrade back on"}">${shUpOn(ship, k) ? "✅ On" : "⛔ Off"}</button>`;
const shJyCan = () => SH.dust >= SH_JY_DUST && state.money >= SH_JY_GC * GCOIN;
const shSkinImg = (id) => shJyOpen() && SH_JY[id] && SH.skin[id] ? `ship-${id}-junk` : `ship-${id}`;
const shUp = (ship, k) => ((SH.up[ship] || {})[k] || 0);
/* ⛏️ ore from the Gold Mine Dig 🏦 vault, needed on top of stardust for some levels (the same for every ship).
   Key = the level you are buying. */
const SH_UP_ORE = {
  dmg:        { 4: { diamond: 6 }, 5: { ruby: 3 } },
  rate:       { 4: { diamond: 5 }, 5: { ruby: 2 } },
  hull:       { 2: { diamond: 8 } },
  shieldCd:   { 5: { ruby: 2 } },
  shieldTime: { 5: { diamond: 6 } },
  ammo:       { 3: { ruby: 1 } },
  overdrive:  { 2: { diamond: 8 }, 3: { ruby: 3 } },
};
const shVault = () => (state.mine && state.mine.vault) || {};
const shUpOre = (ship, k) => { const l = shUp(ship, k); return l >= SH_UPS[k].max ? null : (SH_UP_ORE[k] || {})[l + 1] || null; };
const shHasOre = (ore) => !ore || Object.keys(ore).every(o => (shVault()[o] || 0) >= ore[o]);
const shOreTag = (o, n) => (typeof oreIcon === "function" ? oreIcon(o) : o === "ruby" ? "🔴" : "💎") + " " + n;
const shUpLocked = (k) => SH_UPS[k].needs && SH.done < SH_UPS[k].needs;
const shUpCost = (ship, k) => { const l = shUp(ship, k), U = SH_UPS[k]; return l >= U.max || shUpLocked(k) ? 0 : Math.round(U.costs[l] * SH_SHIPS[ship].cost / 5) * 5; };

/* ----- 🗺️ LEVELS (len = seconds of waves before the boss; first / again = minutes of income) ----- */
const SH_LEVELS = [
  { n: 1, name: "Scrap Belt",       boss: "Scrap Crab", img: "boss-crab",    diff: "🟢 Easy",   time: "about 5 min",   len: 255, first: 30,  again: 3, dustFirst: 100, dustAgain: 30 },
  { n: 2, name: "Hive Nebula",      boss: "Hive Queen", img: "boss-hive",    diff: "🟠 Medium", time: "about 6 min",   len: 315, first: 60,  again: 5, dustFirst: 200, dustAgain: 60 },
  { n: 3, name: "Crimson Fortress", boss: "The Taxman", img: "boss-taxman",  diff: "🔴 Hard",   time: "about 6 min",   len: 300, first: 120, again: 8, dustFirst: 400, dustAgain: 100 },
  // 🏴‍☠️ two bosses (len = each stretch of waves); every clear opens a pirate loot box instead of a fixed money reward
  { n: 4, name: "Pirate's Cove",    boss: "Admiral Dreadmaw", boss1: "Captain Cutlass", img: "boss-dreadmaw", diff: "💀 Very hard", time: "about 5 min", len: 120, loot: true, dustFirst: 600, dustAgain: 150 },
  // 🗺️ survive 5 minutes (no boss); the same pirate loot box as level 4
  { n: 5, name: "Pirates' Lost Treasure", boss: null, img: "level5-map", diff: "💀 Very hard", time: "5 min", len: 300, survive: true, loot: true, dustFirst: 800, dustAgain: 200 },
  // 👑 one big 4-phase boss fight after a short 2-minute stretch; the first clear opens the 🗑️ Junkyard (3 ship skins + unique upgrades)
  { n: 6, name: "The Boss Graveyard", boss: "Scrap King", img: "level6-graveyard", diff: "☠️ Extreme", time: "about 7 min", len: 120, first: 0, again: 0, junk: true, dustFirst: 1200, dustAgain: 300 },
];
/* ----- 🏴‍☠️ PIRATE LOOT BOX (level 4): minutes of income by rarity, or the pet -----
   Once you have the pet, its 5% goes to Epic (you can only have one pet). */
const SH_LOOT = [
  { k: "common",    name: "Common",    min: [40, 60],   p: 50 },
  { k: "rare",      name: "Rare",      min: [60, 90],   p: 30 },
  { k: "epic",      name: "Epic",      min: [90, 120],  p: 10 },
  { k: "legendary", name: "Legendary", min: [180, 180], p: 5 },
  { k: "pet",       name: "Pet",       p: 5 },
];
const shHasPet = () => !!(state.pet && state.pet.owned);
const shLootOdds = () => SH_LOOT.map(T => ({ ...T, p: T.k === "pet" ? (shHasPet() ? 0 : T.p) : T.k === "epic" && shHasPet() ? T.p + 5 : T.p }));
function shLootRoll() {
  let r = Math.random() * 100;
  for (const T of shLootOdds()) if ((r -= T.p) < 0) return T;
  return SH_LOOT[0];
}
const shReward = (L, first) => Math.round((first ? L.first : L.again) * 60 * mineBase());

function shUnlocked() {
  if (!SH.unlocked && state.science && state.science.space) SH.unlocked = true;
  return !!SH.unlocked;
}
const shClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const shDustIco = `<span class="shDustIco">✨</span>`;

/* ----- 🛸 HANGAR PAGE ----- */
// "!" on the side tabs: a ship you can buy now / an upgrade for your ship you can afford now
const shShipBuyable = () => SH_SHIP_IDS.some(id => { const s = SH_SHIPS[id]; return !SH.owned.includes(id) && !(s.needs && SH.done < s.needs) && SH.dust >= s.price; });
const shUpBuyable = () => SH_UP_IDS.some(k => { const c = shUpCost(SH.ship, k); return c && SH.dust >= c && shHasOre(shUpOre(SH.ship, k)); })
  || (shJyOpen() && (SH_JY[SH.ship] || []).some(U => !shJy(SH.ship, U.k)) && shJyCan());
function renderShooter() {
  const v = $("shooterView"); if (!v) return;
  if (!shUnlocked()) {
    v.innerHTML = `${mgHead(`<img class="mgIco" src="assets/icons/ico-sh-game.webp" alt="">`, "Nebula Strike")}<p>🔒 Build the 🚀 Space Mission Center (💰 Income → 🔬 Science) first.</p>`;
    return;
  }
  if (typeof shR !== "undefined" && shR) return shRenderPlay();
  const ship = SH.ship, shTabNow = mgTab("sh", "levels");
  v.innerHTML = `${mgHead(`<img class="mgIco" src="assets/icons/ico-sh-game.webp" alt="">`, "Nebula Strike", `<span class="shHeadStat">🏁 <b>${SH.done} / ${SH_LEVELS.length}</b> <span>levels</span> · ${shDustIco} <b>${SH.dust.toLocaleString()}</b></span>`)}
    ${mgHow("shooter", `
      <p>Fly through six sectors of space, shoot everything that moves, defeat the bosses, survive the pirates' graveyard and take on the Scrap King.
        Lose all your lives and the level starts over from the beginning.</p>
      <p class="muted">🛡️ <b>Shield:</b> every ${15 - (shUpOn(ship, "shieldCd") ? shUp(ship, "shieldCd") : 0)} sec. It stays up ${(1.5 + (shUpOn(ship, "shieldTime") ? shUp(ship, "shieldTime") : 0) * 0.1).toFixed(1)} sec and blocks the next hit, so time it well.
        📦 Shoot the glowing supply ships for special weapons: 🚀 homing missiles, ⚡ laser beam and 💠 nova spread.</p>
      <div class="shKeys muted">⌨️ Move: arrows or WASD · ⏸️ Pause: P or Esc<br>
        📱 Phone: drag anywhere on the screen to fly, and tap the buttons for the shield and special weapon.</div>
      <p class="muted">🔥 <b>Combo:</b> every enemy you destroy without losing a life adds to your streak. The streak multiplies your score: ×2 from 10 kills, ×3 from 25, ×4 from 50 and ×5 from 100. Losing a life resets it (a shield block doesn't).
        ${SH.done >= 4 ? "⚡ <b>Overdrive</b> (upgrade): its bar fills as you destroy enemies and hit bosses. When it is full, press the key or button for a few seconds of super-fire." : ""}</p>
      <div class="shBinds">${shBindKeys().map(k => `<div class="shBind">
          <span>${SH_BIND_NAME[k]}</span>
          <button class="btn small ${shBinding === k ? "waiting" : ""}" data-sh-bind="${k}">${shBinding === k ? "Press a key…" : `⌨️ ${shBindLabel(k)}`}</button>
        </div>`).join("")}
        ${SH.bind.shield || SH.bind.special || SH.bind.overdrive ? `<button class="btn ghost small" data-sh-bind="reset">↺ Default keys</button>` : ""}
      </div>
      <label class="shAuto"><input type="checkbox" data-sh="auto" ${SH.auto ? "checked" : ""}> ${ico("sh-auto", "shAutoIco")} Auto-fire (turn it off to shoot by holding Space)</label>`, !SH.runs)}
    <div class="subLayout">${mgNav("sh", [["levels", "🚀 Levels"], ["hangar", "🛸 Hangar", shShipBuyable()], ["ups", "⬆️ Upgrades", shUpBuyable()]], shTabNow)}<div class="subMain">
    <div ${mgSec("sh", "levels", shTabNow)}>
    ${(() => { const L = SH_LEVELS[Math.min(SH.done, SH_LEVELS.length - 1)], all = SH.done >= SH_LEVELS.length;   // ▶ the next level, big and on top
      return `<div class="card shNext"><img src="assets/shooter/${L.img}.webp" alt=""><div><div class="muted">${all ? "All levels cleared! Play again for more stardust:" : `Next: level ${L.n} of ${SH_LEVELS.length}`}</div>
        <h3>Level ${L.n}: ${L.name}</h3><div class="muted">${L.diff} · ${L.time}${L.boss ? ` · Boss: <b>${L.boss}</b>` : ""}</div></div>
        <button class="btn big" data-sh-play="${L.n}">▶ ${all ? "Play again" : SH.done ? "Continue" : "Start"}</button></div>`; })()}
    ${gfRememberHtml()}
    ${shChestCard()}
    <div class="shLevels">${SH_LEVELS.map(L => {
      const open = SH.done >= L.n - 1, done = SH.done >= L.n;
      return `<div class="card shLevel ${open ? "" : "locked"} ${done ? "done" : ""}">
        <div class="shBossPic"><img src="assets/shooter/${L.img}.webp" alt="${L.boss || L.name}"></div>
        <h3>Level ${L.n}: ${L.name}</h3>
        <div class="muted">${L.diff} · ${L.time} · ${L.survive ? "No boss: <b>survive!</b>" : L.boss1 ? `Bosses: <b>${L.boss1}</b> and <b>${L.boss}</b>` : `Boss: <b>${L.boss}</b>`}</div>
        <div class="shLvReward">${L.junk
          ? done ? `✅ Cleared${SH.best[L.n] ? ` · Best time ${shClock(SH.best[L.n])}` : ""}${SH.bestScore[L.n] ? ` · ⭐ Best score ${SH.bestScore[L.n].toLocaleString()}` : ""}<br>Play again: ${shDustIco} ${L.dustAgain}`
            : `First clear: 🎨 <b>3 Junkyard ship skins</b> + 🗑️ <b>Junkyard upgrades</b> + ${shDustIco} ${L.dustFirst}${SH.bestScore[L.n] ? `<br>⭐ Best score ${SH.bestScore[L.n].toLocaleString()}` : ""}`
          : L.loot
          ? `🏴‍☠️ Every clear: a <b>pirate loot box</b> (40–180 min of income${shHasPet() ? "" : " or a rare pet"}) + ${shDustIco} ${done ? L.dustAgain : L.dustFirst}${done ? (SH.best[L.n] ? `<br>✅ Cleared · Best time ${shClock(SH.best[L.n])}` : "<br>✅ Cleared") : ""}${SH.bestScore[L.n] ? `${done ? " · " : "<br>"}⭐ Best score ${SH.bestScore[L.n].toLocaleString()}` : ""}`
          : done
          ? `✅ Cleared${SH.best[L.n] ? ` · Best time ${shClock(SH.best[L.n])}` : ""}${SH.bestScore[L.n] ? ` · ⭐ Best score ${SH.bestScore[L.n].toLocaleString()}` : ""}<br>Play again: 💰 ${fmt(shReward(L, false))} + ${shDustIco} ${L.dustAgain}`
          : `First clear: 💰 <b>${fmt(shReward(L, true))}</b> + ${shDustIco} ${L.dustFirst}${SH.bestScore[L.n] ? `<br>⭐ Best score ${SH.bestScore[L.n].toLocaleString()}` : ""}`}</div>
        ${open ? `<button class="btn" data-sh-play="${L.n}">▶ Play</button>` : `<button class="btn" disabled>🔒 Beat level ${L.n - 1} first</button>`}
      </div>`;
    }).join("")}</div>
    </div>
    <div ${mgSec("sh", "hangar", shTabNow)}>
    <div class="card shHangar">
      <h3>🛸 Hangar</h3>
      <div class="shShips">${SH_SHIP_IDS.map(id => {
        const s = SH_SHIPS[id], own = SH.owned.includes(id), sel = id === ship, locked = s.needs && SH.done < s.needs;
        const bar = (label, val) => `<div class="shBar"><span>${label}</span><i><b style="width:${Math.round(Math.min(1, val) * 100)}%"></b></i></div>`;
        return `<div class="shShip ${sel ? "sel" : ""} ${own ? "" : "notOwned"}">
          <div class="shShipPic"><img src="assets/shooter/${shSkinImg(id)}.webp" alt="${s.name}"></div>
          <b>${s.name}</b><div class="muted shShipDesc">${s.desc}</div>
          ${bar("Speed", s.speed / 400)}${bar("Lives", s.hearts / 5)}${bar("Firepower", shDps(id) / 16)}
          ${own && shJyOpen() && SH_JY[id] ? `<button class="btn small ghost shSkinBtn ${SH.skin[id] ? "on" : ""}" data-sh-skin="${id}">🎨 Junkyard skin: ${SH.skin[id] ? "On" : "Off"}</button>` : ""}
          ${sel ? `<button class="btn small" disabled>✅ Flying</button>`
            : own ? `<button class="btn small" data-sh-ship="${id}">🛸 Fly this ship</button>`
            : locked ? `<button class="btn small" disabled>🔒 Beat level ${s.needs} · ${shDustIco} ${s.price.toLocaleString()}</button>`
            : `<button class="btn small" data-sh-buy="${id}" ${SH.dust >= s.price ? "" : "disabled"}>Buy · ${shDustIco} ${s.price.toLocaleString()}</button>`}
        </div>`;
      }).join("")}</div>
    </div></div>
    <div ${mgSec("sh", "ups", shTabNow)}>
    <div class="card shHangar">
      <h3 class="shUpTitle" style="margin-top:0">⬆️ Upgrades for the ${SH_SHIPS[ship].name}</h3>
      <p class="muted">Every ship has its own upgrades. They are paid with ${shDustIco} stardust. Switch any bought upgrade ⛔ off (and back on) for a challenge run.</p>
      <p class="muted shOreNote">⛏️ The top levels also need 💎 diamonds or 🔴 rubies from your 🏦 vault in the Gold Mine Dig (keep ore after a run instead of selling it).
        You have ${shOreTag("diamond", `<b>${shVault().diamond || 0}</b>`)} · ${shOreTag("ruby", `<b>${shVault().ruby || 0}</b>`)}</p>
      <div class="mineUpGrid">${SH_UP_IDS.map(k => {
        const U = SH_UPS[k], l = shUp(ship, k), c = shUpCost(ship, k), ore = shUpOre(ship, k);
        const pic = `<img class="ico mnUp" src="assets/icons/ico-sh-${k}.webp" alt="" data-fb="${U.icon}">`;
        if (shUpLocked(k)) return `<div class="mineUp locked">
          <div class="mineUpHead"><span class="mineUpIcon">${pic}</span><b>${U.name}</b><span class="mineUpLv">🔒</span></div>
          <div class="mineUpEff">A bar that fills as you destroy enemies. When it is full: 3, 4 or 5 seconds of super-fire.</div>
          <button class="btn small" disabled>🔒 Beat level ${U.needs} first</button></div>`;
        return `<div class="mineUp ${c ? "" : "maxed"} ${l && !shUpOn(ship, k) ? "upOff" : ""}">
          <div class="mineUpHead"><span class="mineUpIcon">${pic}</span><b>${U.name}</b><span class="mineUpLv">Lv ${l}/${U.max}</span></div>
          <div class="mineUpEff">Now: ${U.eff(l)}</div>
          ${c ? `<div class="mineUpEff next">Next: ${U.eff(l + 1)}</div>
            ${ore ? `<div class="mineUpCost">${Object.keys(ore).map(o => `<span class="${(shVault()[o] || 0) >= ore[o] ? "" : "short"}">${shOreTag(o, `${shVault()[o] || 0}/${ore[o]}`)}</span>`).join("")}</div>` : ""}
            <button class="btn small" data-sh-up="${k}" ${SH.dust >= c && shHasOre(ore) ? "" : "disabled"}>⬆️ Upgrade · ${shDustIco} ${c.toLocaleString()}</button>`
          : `<div class="mineUpEff next">✅ Max level</div>`}
          ${l ? `<div class="shOffRow">${shOffBtn(ship, k)}</div>` : ""}
        </div>`;
      }).join("")}</div>
      ${shJyHtml(ship)}
    </div></div></div></div>
    <p class="muted shStatsLine">Runs: ${SH.runs} · Levels won: ${SH.wins} · Enemies destroyed: ${SH.kills.toLocaleString()} · Hits blocked: ${SH.blocks} · Stardust earned: ${SH.dustAll.toLocaleString()} · Money earned: ${fmt(SH.earned)}${SH.bestStreak ? `<span class="shStreakRec"> · 🔥 Best streak: ${SH.bestStreak}</span>` : ""}</p>`;
}

// 🗑️ the ship's two Junkyard upgrades (under the normal ones)
function shJyHtml(ship) {
  const list = SH_JY[ship], open = shJyOpen();
  const head = `<h3 class="shUpTitle">🗑️ Junkyard upgrades</h3>
    <p class="muted">Unique upgrades for each ship, salvaged from the Boss Graveyard. One level each: ${shDustIco} ${SH_JY_DUST.toLocaleString()} + 🪙 ${fmt(SH_JY_GC * GCOIN)}.</p>`;
  if (!list) return head + `<p class="muted">The ${SH_SHIPS[ship].name} has no Junkyard upgrades. The Dart, Bulwark and Sovereign each have two.</p>`;
  return head + `<div class="mineUpGrid">${list.map(U => {
    const pic = `<img class="ico mnUp" src="assets/icons/ico-sh-jy-${U.k}.webp" alt="" data-fb="${U.icon}">`, got = shJy(ship, U.k);
    return `<div class="mineUp ${!open ? "locked" : got ? "maxed" : ""} ${got && !shUpOn(ship, U.k) ? "upOff" : ""}">
      <div class="mineUpHead"><span class="mineUpIcon">${pic}</span><b>${U.name}</b><span class="mineUpLv">${!open ? "🔒" : got ? "" : "Lv 0/1"}</span></div>
      <div class="mineUpEff">${U.eff}</div>
      ${!open ? `<button class="btn small" disabled>🔒 Beat level 6 first</button>`
        : got ? `<div class="mineUpEff next">✅ Bought</div><div class="shOffRow">${shOffBtn(ship, U.k)}</div>`
        : `<button class="btn small" data-sh-jy="${U.k}" ${shJyCan() ? "" : "disabled"}>⬆️ Buy · ${shDustIco} ${SH_JY_DUST.toLocaleString()} + 🪙 ${fmt(SH_JY_GC * GCOIN)}</button>`}
    </div>`;
  }).join("")}</div>`;
}
function shBuyJy(k) {
  const ship = SH.ship, U = (SH_JY[ship] || []).find(x => x.k === k);
  if (!U || !shJyOpen() || shJy(ship, k) || !shJyCan()) return;
  SH.dust -= SH_JY_DUST; state.money -= SH_JY_GC * GCOIN;
  SH.jy[ship] = SH.jy[ship] || {}; SH.jy[ship][k] = true;
  showNotice(`🗑️ ${SH_SHIPS[ship].name}: ${U.name}!`);
  save(); updateCounter(); renderShooter();
}
function shBuyShip(id) {
  const s = SH_SHIPS[id];
  if (!s || SH.owned.includes(id) || (s.needs && SH.done < s.needs) || SH.dust < s.price) return;
  SH.dust -= s.price; SH.owned.push(id); SH.ship = id;
  showNotice(`🛸 You bought the ${s.name}!`);
  save(); renderShooter();
}
function shBuyUp(k) {
  const ship = SH.ship, c = shUpCost(ship, k), ore = shUpOre(ship, k);
  if (!c || SH.dust < c || !shHasOre(ore)) return;
  SH.dust -= c;
  if (ore) for (const o in ore) state.mine.vault[o] -= ore[o];   // ⛏️ paid from the Gold Mine Dig vault
  SH.up[ship] = SH.up[ship] || {}; SH.up[ship][k] = shUp(ship, k) + 1;
  showNotice(`${SH_UPS[k].icon} ${SH_SHIPS[ship].name}: ${SH_UPS[k].name} level ${SH.up[ship][k]}: ${SH_UPS[k].eff(SH.up[ship][k])}!`);
  save(); renderShooter();
}
$("shooterView").addEventListener("click", (e) => {
  const t = e.target;
  const play = t.closest("[data-sh-play]"); if (play && !play.disabled) return shStart(+play.dataset.shPlay);
  const buy = t.closest("[data-sh-buy]"); if (buy && !buy.disabled) return shBuyShip(buy.dataset.shBuy);
  const sel = t.closest("[data-sh-ship]"); if (sel && SH.owned.includes(sel.dataset.shShip)) { SH.ship = sel.dataset.shShip; save(); return renderShooter(); }
  const up = t.closest("[data-sh-up]"); if (up && !up.disabled) return shBuyUp(up.dataset.shUp);
  const off = t.closest("[data-sh-off]"); if (off) { const k = off.dataset.shOff, o = SH.off[SH.ship] = SH.off[SH.ship] || {}; if (o[k]) delete o[k]; else o[k] = true; save(); return renderShooter(); }
  const jy = t.closest("[data-sh-jy]"); if (jy && !jy.disabled) return shBuyJy(jy.dataset.shJy);
  const sk = t.closest("[data-sh-skin]"); if (sk && shJyOpen()) { const id = sk.dataset.shSkin; SH.skin[id] = !SH.skin[id]; save(); return renderShooter(); }
});
// ⌨️ change a key: click the button, then press the new key (Esc cancels)
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sh-bind]"); if (!b) return;
  if (b.dataset.shBind === "reset") { SH.bind = { shield: null, special: null, overdrive: null }; shBinding = null; save(); return renderShooter(); }
  shBinding = shBinding === b.dataset.shBind ? null : b.dataset.shBind; renderShooter();
});
document.addEventListener("keydown", (e) => {
  if (!shBinding) return;
  if (state.view !== "games" || state.gamePage !== "shooter" || !$("modal").hidden) { shBinding = null; return; }
  e.preventDefault(); e.stopPropagation();
  if (e.repeat) return;
  const a = shBinding, other = Object.keys(SH_BIND_DEF).find(o => o !== a && shBindCodes(o).includes(e.code));
  if (e.code === "Escape") { shBinding = null; return renderShooter(); }
  if (SH_BIND_BLOCK.has(e.code)) return showNotice("⌨️ That key is used to move, shoot or pause. Pick another one.");
  if (other) return showNotice(other === "shield" ? "⌨️ That key is already used for the shield. Pick another one." : other === "special" ? "⌨️ That key is already used for the special weapon. Pick another one." : "⌨️ That key is already used for overdrive. Pick another one.");
  SH.bind[a] = { code: e.code, label: shKeyLabel(e) };
  shBinding = null; save(); renderShooter();
}, true);
$("shooterView").addEventListener("change", (e) => {
  if (e.target.matches("[data-sh=auto]")) { SH.auto = e.target.checked; save(); }
});
