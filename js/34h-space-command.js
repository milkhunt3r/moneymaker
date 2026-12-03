/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   ⚔️ COMMAND (loaded after js/34g-space-rift.js) · 🚢 Logistics → 🌌 Space → ⚔️ Command
   Update 2 of the Space finale: military missions for the Nyxari, two warships, losing ships.
   · Opens with the Rift once you have met the Nyxari. They post 3 missions on a board, new ones every 2 hours; 2 can run at once.
   · Ships: 🛡️ Escort Frigate (the same frigates that escort couriers) · ⚔️ Lancer Cruiser · 🏰 Bastion Dreadnought.
     Power = attack + hull; each ship counts double against its favourite enemy (frigates vs Rogue Warlords, Lancers vs Behemoths,
     Dreadnoughts vs Swarms). 🎖️ Fleet Command research: bigger fleets, more power, faster repairs. Nyxari 💛 Trusted: +10% power,
     💖 Allies: a Nyxari wing joins every battle (+3 power).
   · Victory chance = 50% + (your power ÷ enemy power − 1) × 80%, between 5% and 95%. You see it before you send.
   · After a win each ship has a 3% chance to be destroyed; after a defeat 20%, and the survivors go to the 🔧 Repair Dock
     (1 / 2 / 4 h by mission, less with Fleet Command; or pay gcoin to finish at once). A Dreadnought shields the first ship that
     would be destroyed in each battle. Lost ships can be rebuilt.
   · Win: money (minutes of income), ⚛️ Exotic Matter and lots of Nyxari friendship. Defeat: a quarter of the friendship (they respect courage).
   ===================================================================== */
const CM_SHIP = {
  frigate: { name: "Escort Frigate",      img: "frigate",     emoji: "🛡️", atk: 1, hull: 1, vs: "warlord" },
  lancer:  { name: "Lancer Cruiser",      img: "lancer",      emoji: "⚔️", atk: 4, hull: 2, vs: "behemoth" },
  dread:   { name: "Bastion Dreadnought", img: "dreadnought", emoji: "🏰", atk: 3, hull: 6, vs: "swarm" },
};
const CM_FOE = {
  swarm:    { name: "Voidspawn Swarm",    desc: "Hundreds of small winged Voidspawn. Dreadnought drones shred them." },
  behemoth: { name: "Voidspawn Behemoth", desc: "One huge armoured beast. Only a Lancer's spear cannon cracks its shell." },
  warlord:  { name: "Rogue Warlords",     desc: "Raiders even the Void Corsairs threw out. Fast Escort Frigates catch them." },
  titan:    { name: "Rift Titan",         desc: "The many-eyed giant waking in the Heart. No ship is made for it: only a full fleet stands a chance." },
};
const CM_TIER = {
  patrol: { name: "Patrol", min: 15,  pow: 6,  money: 20,  exo: 30,  pts: 100, repairH: 1, ring: 1 },
  strike: { name: "Strike", min: 45,  pow: 22, money: 60,  exo: 90,  pts: 300, repairH: 2, ring: 2 },
  siege:  { name: "Siege",  min: 120, pow: 60, money: 180, exo: 250, pts: 800, repairH: 4, ring: 3 },
  // 🌙 long missions: for overnight and long breaks
  longpatrol: { name: "Long Patrol", ico: "patrol", long: true, min: 360, pow: 9,  money: 150, exo: 180, pts: 450,  repairH: 2, ring: 1 },
  deepsweep:  { name: "Deep Sweep",  ico: "strike", long: true, min: 480, pow: 28, money: 420, exo: 500, pts: 1200, repairH: 4, ring: 2 },
  // ❤️‍🔥 the Heart of the Rift: 3 story battles, one after another (js/34i-space-heart.js). The Nyxari fight beside you (+10 power at 💖 Allies).
  heart1: { name: "Breach the Lock",    story: 1, ico: "siege", foe: "swarm",    min: 180, pow: 55, money: 240, exo: 400,  pts: 1000, repairH: 6, ring: 3 },
  heart2: { name: "The Behemoth Guard", story: 2, ico: "siege", foe: "behemoth", min: 180, pow: 65, money: 240, exo: 400,  pts: 1000, repairH: 6, ring: 3 },
  heart3: { name: "The Rift Titan",     story: 3, ico: "siege", foe: "titan",    min: 240, pow: 70, money: 600, exo: 1000, pts: 2000, repairH: 6, ring: 3 },
};
const CM_N = { lancer: [0, 1, 2, 3], dread: [0, 1, 2, 2] };
const CM_PRICE = { lancer: { money: 15 * GCOIN, c_phase: 20, aegis: 20 }, dread: { money: 30 * GCOIN, c_phase: 40, aegis: 60 } };
const CM_FLEET = [2, 3, 5, 7], CM_POW = [0, 0.05, 0.1, 0.15], CM_REPAIR = [0, 0.25, 0.5, 0.75];
const CM_LOSE = { win: 0.03, lose: 0.2 }, CM_BOARD = 3, CM_REFRESH = 3600e3, CM_FIX_GCOIN_MIN = 15;
let CM_BOARD_MAX = 6, CM_RUN = 2;   // (🏅 the Sigil Armory adds mission slots and board places: js/34k-space-legacy.js)
const cmLoseP = (win) => (win ? CM_LOSE.win : CM_LOSE.lose) * (typeof lgLoseMult === "function" ? lgLoseMult() : 1);   // (🛡️ Hull Plating ranks)   // 1 gcoin per 15 min of repairs left
// 📋 the board starts with 3 missions and gets a new one every hour (also while the game is closed), up to 6. Missions don't expire.
Object.assign(SP_RESEARCH, {
  lancer:  { name: "Lancer Cruisers", icon: "⚔️", rift: true, money: [5, 10, 20].map(n => n * GCOIN),
             lv: ["+1 Lancer Cruiser", "+1 Lancer Cruiser (2 in total)", "+1 Lancer Cruiser (3 in total)"],
             cost: [{ exotic: 80, c_alloy: 80 }, { c_phase: 60, nano: 150 }, { c_phase: 120, aegis: 80 }] },
  dread:   { name: "Bastion Dreadnoughts", icon: "🏰", rift: true, money: [10, 20, 30].map(n => n * GCOIN),
             need: () => spLevel("nyxari") >= 3, needTxt: "Needs the Nyxari 😊 Friendly (their blueprint)",
             lv: ["+1 Bastion Dreadnought", "+1 Bastion Dreadnought (2 in total)", "+20% Dreadnought hull"],
             cost: [{ c_phase: 80, aegis: 60 }, { c_phase: 150, aegis: 120 }, { c_phase: 200, aegis: 200 }] },
  command: { name: "Fleet Command", icon: "🎖️", rift: true, money: [5, 10, 20].map(n => n * GCOIN),
             lv: ["Fleets of 3 ships, +5% power, repairs 25% faster", "Fleets of 5 ships, +10% power, repairs 50% faster", "Fleets of 7 ships, +15% power, repairs 75% faster"],
             cost: [{ exotic: 100, c_alloy: 100 }, { c_phase: 80, aegis: 60 }, { c_phase: 150, aegis: 150 }] },
});

SP.cmd = SP.cmd || {};
const CM = SP.cmd;
CM.ships = CM.ships || { lancer: 0, dread: 0 }; CM.got = CM.got || { lancer: 0, dread: 0 };
CM.board = CM.board || []; CM.run = CM.run || []; CM.fix = CM.fix || []; CM.log = CM.log || []; CM.stats = CM.stats || {};
let cmPick = null;   // the fleet being chosen in the send window
// research gives warships: new ones arrive ready
function cmSync() { for (const t of ["lancer", "dread"]) { const cap = CM_N[t][spRL(t)]; if ((CM.got[t] || 0) < cap) { CM.ships[t] += cap - (CM.got[t] || 0); CM.got[t] = cap; } } }
cmSync();
const cmOpen = () => !!(SP.rift && SP.rift.open && SP.races.nyxari && SP.races.nyxari.found);
const cmOwned = (t) => t === "frigate" ? SP.fleet.frigates : CM.ships[t] || 0;
const cmCap = (t) => t === "frigate" ? spFrigCap() : CM_N[t][spRL(t)];
const cmBusy = (t) => CM.run.reduce((a, r) => a + (r.ships[t] || 0), 0) + CM.fix.filter(f => f.t === t).length;
const cmFree = (t) => t === "frigate" ? spFrigFree() : Math.max(0, cmOwned(t) - cmBusy(t));
const cmMax = () => CM_FLEET[spRL("command")];
const cmSI = (t, cls = "cmShipI") => `<img class="${cls}" src="assets/space/ship-${(typeof lgSkinImg === "function" && lgSkinImg(t)) || CM_SHIP[t].img}.webp" alt="${CM_SHIP[t].emoji}" onerror="this.replaceWith(document.createTextNode(this.alt))">`;
const cmFI = (f, cls = "cmFoeI") => `<img class="${cls}" src="assets/rift/foe-${f}.webp" alt="">`;
const cmMI = (k, cls = "cmMI") => `<img class="${cls}" src="assets/rift/ms-${k}.webp" alt="">`;
const cmHull = (t) => CM_SHIP[t].hull * (t === "dread" && spRL("dread") >= 3 ? 1.2 : 1);
function cmPower(ships, foe, tier) {
  let p = 0;
  for (const t of Object.keys(CM_SHIP)) p += (ships[t] || 0) * (CM_SHIP[t].atk + cmHull(t)) * (CM_SHIP[t].vs === foe ? 2 : 1);
  if (!p) return 0;
  p *= 1 + CM_POW[spRL("command")] + (spLevel("nyxari") >= 4 ? 0.1 : 0) + (typeof lgPowBonus === "function" ? lgPowBonus() : 0);   // (⚔️ Fleet Doctrine ranks)
  if (spLevel("nyxari") >= 5) p += 3 + (tier && CM_TIER[tier] && CM_TIER[tier].story ? 10 : 0);
  return Math.round(p * 10) / 10;
}
const cmChance = (P, E) => P <= 0 ? 0 : Math.max(0.05, Math.min(0.95, 0.5 + (P / E - 1) * 0.8));
const cmCount = (ships) => Object.values(ships).reduce((a, b) => a + b, 0);
const cmTierOpen = (k) => typeof rfRingOpen === "function" && rfRingOpen(CM_TIER[k].ring);

/* ----- 📋 the mission board ----- */
function cmMake() {
  const tiers = Object.keys(CM_TIER).filter(k => !CM_TIER[k].story && !CM_TIER[k].surge && cmTierOpen(k)), w = { patrol: 5, strike: 3, siege: 2, longpatrol: 2, deepsweep: 2 };
  const sum = tiers.reduce((a, k) => a + w[k], 0); let r = Math.random() * sum, tier = tiers[0];
  for (const k of tiers) if ((r -= w[k]) < 0) { tier = k; break; }
  const foes = Object.keys(CM_FOE).filter(f => f !== "titan"), foe = foes[Math.floor(Math.random() * foes.length)];   // (the Titan only lives in the Heart)
  return { id: SP.nextId++, tier, foe, pow: Math.round(CM_TIER[tier].pow * (0.85 + Math.random() * 0.3) * 10) / 10 };
}
// add the missions that came in since the last check (one an hour, up to 6)
function cmFill(now) {
  if (!CM.board.length && !CM.next) { CM.board = Array.from({ length: CM_BOARD }, cmMake); CM.next = now + CM_REFRESH; return true; }
  if (!CM.next) CM.next = now + CM_REFRESH;
  let added = false;
  while (now >= CM.next) {
    if (CM.board.length < CM_BOARD_MAX) { CM.board.push(cmMake()); added = true; }
    CM.next += CM_REFRESH;
    if (CM.board.length >= CM_BOARD_MAX && now >= CM.next) CM.next = now + CM_REFRESH;   // (full: no point counting further)
  }
  return added;
}

/* ----- 🚀 sending a fleet ----- */
// the strongest fleet you can send right now (greedy: the ships worth most against this enemy first)
function cmBest(foe) {
  const out = { frigate: 0, lancer: 0, dread: 0 }, val = (t) => (CM_SHIP[t].atk + cmHull(t)) * (CM_SHIP[t].vs === foe ? 2 : 1);
  const order = Object.keys(CM_SHIP).sort((a, b) => val(b) - val(a));
  let left = cmMax();
  for (const t of order) { const n = Math.min(cmFree(t), left); out[t] = n; left -= n; }
  return out;
}
// the smallest fleet that reaches the target chance (strongest ships against this enemy first); null if even the best can't
function cmEnough(o, target) {
  const best = cmBest(o.foe); if (!cmCount(best)) return null;
  const top = cmChance(cmPower(best, o.foe, o.tier), o.pow), want = Math.min(target, top);
  const val = (t) => (CM_SHIP[t].atk + cmHull(t)) * (CM_SHIP[t].vs === o.foe ? 2 : 1), order = Object.keys(CM_SHIP).sort((a, b) => val(b) - val(a));
  const S = { frigate: 0, lancer: 0, dread: 0 };
  for (const t of order) for (let i = 0; i < best[t]; i++) { if (cmChance(cmPower(S, o.foe, o.tier), o.pow) >= want) return S; S[t]++; }
  return S;
}
function cmRisk(ships, ch) {
  const n = cmCount(ships), pw = cmLoseP(true), pl = cmLoseP(false); let lost = n * (ch * pw + (1 - ch) * pl);
  if (ships.dread) lost = Math.max(0, lost - (ch * (1 - (1 - pw) ** n) + (1 - ch) * (1 - (1 - pl) ** n)));   // (the shield saves one ship when any would be lost)
  return lost;
}
const cmFind = (id) => id === -1 ? (typeof htOffer === "function" ? htOffer() : null) : id === -2 ? (typeof lgSurgeOffer === "function" ? lgSurgeOffer() : null) : CM.board.find(b => b.id === id);   // (−2: the 🌀 Rift Surge)   // (−1: the Heart of the Rift)
function cmSendModal(id) {
  const o = cmFind(id); if (!o) return;
  if (CM.run.length >= CM_RUN) return showNotice(`⚔️ ${CM_RUN} missions are already running. Wait for one to come back.`);
  cmPick = { id, ships: cmBest(o.foe) };
  showModal(`<div class="cmSend" id="cmSend">${cmSendHtml()}</div>`);
  $("modalBox").classList.add("wide");
}
function cmSendHtml() {
  const o = cmFind(cmPick.id); if (!o) return "";
  const T = CM_TIER[o.tier], S = cmPick.ships, n = cmCount(S), P = cmPower(S, o.foe, o.tier), ch = cmChance(P, o.pow), risk = cmRisk(S, ch);
  const rows = Object.keys(CM_SHIP).filter(t => cmCap(t) > 0 || cmOwned(t) > 0).map(t => { const D = CM_SHIP[t];
    return `<div class="cmPickRow">${cmSI(t, "cmShipBig")}<div class="cmPickTxt"><b>${D.name}</b><div class="muted">⚔️ ${D.atk} · 🛡️ ${Math.round(cmHull(t) * 10) / 10} · ×2 vs ${CM_FOE[D.vs].name}${D.vs === o.foe ? " ✅" : ""}</div><div class="muted">Free: ${cmFree(t)} / ${cmOwned(t)}</div></div>
      <div class="cmStep"><button class="btn small" data-cmp="${t}" data-d="-1" ${S[t] ? "" : "disabled"}>−</button><b>${S[t]}</b><button class="btn small" data-cmp="${t}" data-d="1" ${S[t] < cmFree(t) && n < cmMax() ? "" : "disabled"}>+</button></div></div>`; }).join("")
    || `<p class="spWarn">You have no warships yet. Research 🛡️ Escort Frigates or ⚔️ Lancer Cruisers (🌌 Space → Research).</p>`;
  const col = ch >= 0.7 ? "good" : ch >= 0.4 ? "mid" : "bad";
  return `<div class="cmSendHead">${cmFI(o.foe, "cmFoeBig")}<div><h2>${T.story ? `❤️‍🔥 ${T.name}` : `${cmMI(T.ico || o.tier, "cmMI h")}${T.name}: ${CM_FOE[o.foe].name}`}</h2><div class="muted">${CM_FOE[o.foe].desc}</div>
      <div class="muted">⏱️ ${T.min} min · Enemy power: <b>${o.pow}</b></div></div></div>
    <div class="cmPick">${rows}</div>
    <div class="cmChance ${col}">${cmMI("chance", "cmMI")}<div class="cmBarWrap"><div class="cmBarTxt"><span>Your power: <b>${P}</b> · Fleet: <b>${n} / ${cmMax()}</b></span><span>Victory chance: <b>${Math.round(ch * 100)}%</b></span></div>
      <div class="cmBar"><div style="width:${ch * 100}%"></div></div>
      <div class="muted">${n ? `💥 Risk: about <b>${risk.toFixed(1)}</b> ${risk >= 0.95 && risk < 1.05 ? "ship" : "ships"} may be lost${S.dread ? " (🏰 the Dreadnought shields one)" : ""}. Defeated ships that survive go to the 🔧 Repair Dock for ${cmFixH(o.tier)}.` : "Pick at least one ship."}</div></div></div>
    ${T.surge && typeof lgSurgeCostHtml === "function" ? lgSurgeCostHtml() : ""}
    <div class="cmReward">🏆 <b>If you win:</b> 💰 ${fmt(cmMoney(o.tier))} · <img class="spGi" src="assets/space/good-exotic.webp" alt=""> ${T.exo} Exotic Matter · 🛡️ +${T.pts} Nyxari friendship</div>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-cmbest="1">⚡ Best fleet</button><button class="btn big" data-cmgo="1" ${n ? "" : "disabled"}>${cmMI("power", "cmMI btnI")}Send the fleet</button><button class="btn ghost" data-modal="close">Cancel</button></div>`;
}
const cmMoney = (tier) => Math.max(1e6, spRound(mineBase() * 60 * CM_TIER[tier].money * (CM.heart && CM.heart.sealed ? 1.1 : 1)));   // (🔒 Rift sealed: +10%)
const cmFixMs = (tier) => CM_TIER[tier].repairH * 3600e3 * (1 - CM_REPAIR[spRL("command")]);
const cmFixH = (tier) => { const m = Math.round(cmFixMs(tier) / 60e3); return m >= 60 && m % 60 === 0 ? `${m / 60} h` : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
// send a fleet (the send window, or 🤖 automation; t0 is earlier when it catches up on time the game was closed)
function cmLaunch(o, S, t0 = Date.now(), auto = false) {
  if (!o || CM.run.length >= CM_RUN || !cmCount(S) || cmCount(S) > cmMax() || Object.keys(S).some(t => S[t] > cmFree(t))) return false;
  if (CM_TIER[o.tier].surge && (typeof lgSurgePay !== "function" || !lgSurgePay())) return false;   // (🌀 a Surge battle costs its entry)
  const P = cmPower(S, o.foe, o.tier);
  CM.run.push({ ...o, ships: { ...S }, power: P, chance: cmChance(P, o.pow), t0, t1: t0 + CM_TIER[o.tier].min * 60e3, auto });
  CM.board = CM.board.filter(b => b.id !== o.id);
  return true;
}
function cmGo() {
  const o = cmFind(cmPick.id), S = cmPick.ships;
  if (isPaused() || !cmLaunch(o, S)) return;
  hideModal(); cmPick = null;
  showNotice(CM_TIER[o.tier].story ? `❤️‍🔥 Your fleet flies into the Heart of the Rift: ${CM_TIER[o.tier].name}.` : `⚔️ Your fleet is on its way: ${CM_TIER[o.tier].name} against the ${CM_FOE[o.foe].name}.`);
  save(); renderSpace();
}

/* ----- 💥 the battle ----- */
function cmResolve(r, now, msgs) {
  const win = Math.random() < r.chance, p = cmLoseP(win), T = CM_TIER[r.tier];
  const lost = { frigate: 0, lancer: 0, dread: 0 }; let shield = !!r.ships.dread, saved = false;
  for (const t of Object.keys(CM_SHIP)) for (let i = 0; i < (r.ships[t] || 0); i++) if (Math.random() < p) { if (shield) { shield = false; saved = true; } else lost[t]++; }
  for (const t of Object.keys(lost)) if (lost[t]) {
    if (t === "frigate") { SP.fleet.frigates = Math.max(0, SP.fleet.frigates - lost[t]); SP.fleet.lost = (SP.fleet.lost || 0) + lost[t]; }
    else CM.ships[t] = Math.max(0, CM.ships[t] - lost[t]);
    CM.stats.lost = (CM.stats.lost || 0) + lost[t];
  }
  if (!win) for (const t of Object.keys(CM_SHIP)) for (let i = 0; i < (r.ships[t] || 0) - lost[t]; i++) CM.fix.push({ t, until: now + cmFixMs(r.tier) });
  const rep = { id: r.id, tier: r.tier, foe: r.foe, win, lost, saved, at: now, chance: r.chance, money: 0, exo: 0, pts: 0 };
  if (win) {
    rep.money = cmMoney(r.tier); rep.exo = T.exo; rep.pts = T.pts;
    state.money += rep.money; clickedThisSecond += rep.money; SP.goods.exotic = (SP.goods.exotic || 0) + rep.exo;
    CM.stats.won = (CM.stats.won || 0) + 1; if (r.tier === "siege") CM.stats.siege = (CM.stats.siege || 0) + 1;
    if (T.story && typeof htWin === "function") htWin(T.story, now, msgs);
    if (typeof lgOnWin === "function") lgOnWin(r, msgs);   // (🏅 Sigils: Surge battles, and every win during a Surge)
  } else { rep.pts = Math.round(T.pts / 4); CM.stats.lostBattles = (CM.stats.lostBattles || 0) + 1; }
  const before = spLevel("nyxari"); SP.races.nyxari.pts += rep.pts; if (typeof spWarm === "function") spWarm("nyxari");
  CM.log.unshift(rep); CM.log = CM.log.slice(0, 8);
  const nLost = cmCount(lost);
  msgs.push(win ? `🏆 Victory! Your fleet beat the ${CM_FOE[r.foe].name}: 💰 ${fmt(rep.money)}, ⚛️ ${rep.exo} Exotic Matter, +${rep.pts} Nyxari friendship.${nLost ? ` 💥 ${nLost} ${nLost === 1 ? "ship was" : "ships were"} lost.` : ""}`
    : `💔 Defeat against the ${CM_FOE[r.foe].name}. ${nLost ? `💥 ${nLost} ${nLost === 1 ? "ship was" : "ships were"} lost; the` : "The"} survivors are in the 🔧 Repair Dock. The Nyxari respect your courage: +${rep.pts} friendship.`);
  if (spLevel("nyxari") > before) msgs.push(`${SP_LEVELS[spLevel("nyxari")].icon} The Nyxari are now ${SP_LEVELS[spLevel("nyxari")].name}!`);
  SP.alert.command = true;
  if (!document.hidden && spShown() && state.logiPage === "command" && !(win && T.story)) setTimeout(() => cmReport(rep), 300);
}
function cmReport(rep) {
  if (!$("modal").hidden) return;
  const T = CM_TIER[rep.tier], nLost = cmCount(rep.lost);
  showModal(`<div class="cmRep ${rep.win ? "win" : "lose"}">${cmMI(rep.win ? "win" : "lose", "cmRepI")}<h2>${rep.win ? "Victory!" : "Defeat"}</h2>
    <div class="muted">${T.story ? `❤️‍🔥 ${T.name}` : `${T.name} against the ${CM_FOE[rep.foe].name}`} (${Math.round(rep.chance * 100)}% chance)</div>
    <div class="cmRepList">${rep.win ? `<div>💰 <b>${fmt(rep.money)}</b></div><div><img class="spGi" src="assets/space/good-exotic.webp" alt=""> <b>${rep.exo}</b> Exotic Matter</div>` : ""}
      <div>🛡️ <b>+${rep.pts}</b> Nyxari friendship</div>
      ${nLost ? `<div class="bad">💥 Lost: ${Object.keys(rep.lost).filter(t => rep.lost[t]).map(t => `${rep.lost[t]} ${CM_SHIP[t].name}`).join(", ")}</div>` : `<div>✅ No ships lost</div>`}
      ${rep.saved ? `<div>🏰 Your Dreadnought shielded a ship from destruction!</div>` : ""}
      ${rep.win ? "" : `<div>🔧 The survivors are in the Repair Dock.</div>`}</div></div>
    <div class="row" style="justify-content:center"><button class="btn big" data-modal="close">OK</button></div>`);
}
// every second (from spProcess). Returns true when the page should redraw.
function cmTick(now, msgs) {
  if (!cmOpen()) return false;
  let changed = false;
  if (CM.board.some(b => b.foe === "titan" && !CM_TIER[b.tier].story)) CM.board = CM.board.filter(b => b.foe !== "titan" || CM_TIER[b.tier].story);
  cmSync();
  if (cmFill(now)) changed = true;
  // battles end in time order; 🤖 Fleet auto-send sends the next fleet the moment one comes home (also while the game was closed)
  for (let guard = 0; guard < 200; guard++) {
    const r = CM.run.filter(x => now >= x.t1).sort((a, b) => a.t1 - b.t1)[0];
    if (!r) break;
    CM.run = CM.run.filter(x => x !== r); cmResolve(r, now, msgs); changed = true;
    const fixed = CM.fix.filter(f => r.t1 >= f.until).length;
    if (fixed) CM.fix = CM.fix.filter(f => r.t1 < f.until);
    if (typeof auCmd === "function") auCmd(r.t1, msgs);
  }
  const fixed = CM.fix.filter(f => now >= f.until).length;
  if (fixed) { CM.fix = CM.fix.filter(f => now < f.until); msgs.push(`🔧 ${fixed} ${fixed === 1 ? "ship is" : "ships are"} repaired and ready.`); changed = true; }
  if (typeof auCmd === "function" && auCmd(now, msgs)) changed = true;
  return changed;
}
function cmTabAlerts() {
  if (spShown() && state.logiPage === "command") SP.alert.command = false;
  const out = [];
  if (!cmOpen()) return out;
  if (SP.alert.command) out.push("A battle report is waiting");
  if (CM.run.length < CM_RUN && CM.board.length && Object.keys(CM_SHIP).some(t => cmFree(t) > 0)) out.push("Your fleet is ready for a mission");
  return out;
}

/* ----- 🔧 repairs and building ----- */
const cmFixCost = () => Math.max(1, Math.ceil(CM.fix.reduce((a, f) => a + Math.max(0, f.until - Date.now()), 0) / 60e3 / CM_FIX_GCOIN_MIN)) * GCOIN;
function cmFixNow() {
  if (isPaused() || !CM.fix.length || state.money < cmFixCost()) return;
  state.money -= cmFixCost(); const n = CM.fix.length; CM.fix = [];
  showNotice(`🔧 ${n} ${n === 1 ? "ship is" : "ships are"} repaired and ready.`); save(); renderSpace();
}
const cmBuildCan = (t) => cmOwned(t) < cmCap(t) && Object.entries(CM_PRICE[t]).every(([k, n]) => k === "money" ? state.money >= n : spHave(k) >= n);
function cmBuild(t) {
  if (isPaused() || !cmBuildCan(t)) return;
  for (const [k, n] of Object.entries(CM_PRICE[t])) { if (k === "money") state.money -= n; else if (k.startsWith("c_")) SP.crafted[k.slice(2)] -= n; else SP.goods[k] -= n; }
  CM.ships[t]++; CM.stats.built = (CM.stats.built || 0) + 1;
  showNotice(`${CM_SHIP[t].emoji} A new ${CM_SHIP[t].name} is ready.`); save(); renderSpace();
}
const cmPriceHtml = (t) => Object.entries(CM_PRICE[t]).map(([k, n]) => k === "money" ? `💰 ${fmt(n)}` : `${spCostIco(k)} ${n}`).join(" + ");

/* ----- 🖥️ the Command page ----- */
function cmClock(ms) { return spClock(Math.max(0, ms)); }
function cmFleetHtml() {
  const rows = Object.keys(CM_SHIP).map(t => { const D = CM_SHIP[t], cap = cmCap(t), own = cmOwned(t);
    const run = CM.run.reduce((a, r) => a + (r.ships[t] || 0), 0), fix = CM.fix.filter(f => f.t === t).length;
    const build = t === "frigate" ? (own < cap ? `<button class="btn small" data-spf="build" ${state.money >= SP_FRIG_PRICE ? "" : "disabled"}>🔨 Build · 💰 ${fmt(SP_FRIG_PRICE)}</button>` : "")
      : own < cap ? `<button class="btn small" data-cmbuild="${t}" ${cmBuildCan(t) ? "" : "disabled"}>🔨 Build · ${cmPriceHtml(t)}</button>` : "";
    const lock = !cap ? `<span class="muted">🔒 ${t === "frigate" ? "Research 🛡️ Escort Frigates" : t === "lancer" ? "Research ⚔️ Lancer Cruisers" : SP_RESEARCH.dread.need() ? "Research 🏰 Bastion Dreadnoughts" : "Nyxari 😊 Friendly, then research 🏰 Bastion Dreadnoughts"}</span>` : "";
    return `<div class="cmShipRow ${cap ? "" : "locked"}">${cmSI(t, "cmShipBig")}<div class="cmShipTxt"><b>${D.name}</b>
      <div class="muted">⚔️ ${D.atk} · 🛡️ ${Math.round(cmHull(t) * 10) / 10} · ×2 vs ${CM_FOE[D.vs].name}</div>
      ${cap ? `<div>Owned <b>${own} / ${cap}</b> · Free <b>${cmFree(t)}</b>${run ? ` · ⚔️ ${run} on a mission` : ""}${fix ? ` · 🔧 ${fix} in repair` : ""}${t === "frigate" && spFrigBusy() - (cmBusy("frigate")) > 0 ? ` · 🛡️ ${spFrigBusy() - cmBusy("frigate")} escorting` : ""}</div>` : lock}</div>${build}</div>`; }).join("");
  const fx = CM.fix.length ? (() => { const end = Math.max(...CM.fix.map(f => f.until));
    return `<div class="cmFix">${cmMI("repair", "cmMI")}<span><b>Repair Dock:</b> ${CM.fix.length} ${CM.fix.length === 1 ? "ship" : "ships"}, all ready in <b data-spt="${end}">${cmClock(end - Date.now())}</b></span>
      <button class="btn small" data-cmfix="1" ${state.money >= cmFixCost() ? "" : "disabled"}>⚡ Repair now · 💰 ${fmt(cmFixCost())}</button>
      ${SP.legacy && SP.legacy.arm && SP.legacy.arm.repair ? `<button class="btn ghost small" data-lgrepair="1">🎟️ Repair token (${SP.legacy.arm.repair})</button>` : ""}</div>`; })() : "";
  const bonus = [spRL("command") ? `🎖️ Fleet Command ${spRL("command")}: +${CM_POW[spRL("command")] * 100}% power` : "", spLevel("nyxari") >= 4 ? "💛 Nyxari: +10% power" : "", spLevel("nyxari") >= 5 ? "💖 A Nyxari wing joins you: +3 power" : ""].filter(Boolean);
  return `<div class="card" id="cmFleet"><h2 style="margin-top:0">${cmMI("power", "ico h")}Your fleet <span class="muted cmMax">· up to ${cmMax()} ships per mission</span></h2>
    ${rows}${fx}${bonus.length ? `<div class="cmBonus">${bonus.map(b => `<span>${b}</span>`).join("")}</div>` : ""}</div>`;
}
function cmOfferHtml(o) {
  const T = CM_TIER[o.tier], best = cmBest(o.foe), P = cmPower(best, o.foe, o.tier), ch = cmChance(P, o.pow);
  const can = CM.run.length < CM_RUN && cmCount(best) > 0;
  return `<div class="cmCard t-${T.story ? "heart" : o.tier}">${cmFI(o.foe)}<div class="cmCardTxt"><div class="cmTier">${T.story ? `❤️‍🔥 <b>Battle ${T.story} / 3</b>` : `${cmMI(T.ico || o.tier)}<b>${T.name}</b>${T.long ? " 🌙" : ""}`}<span>&nbsp;· ⏱️ ${T.min} min</span></div>
      <div class="cmFoeName">${T.story ? T.name : CM_FOE[o.foe].name}</div><div class="muted">Enemy power <b>${o.pow}</b> · best fleet: <b>${Math.round(ch * 100)}%</b></div>
      <div class="cmCardRew">💰 ${fmt(cmMoney(o.tier))} · <img class="spGi" src="assets/space/good-exotic.webp" alt=""> ${T.exo} · 🛡️ +${T.pts}</div></div>
    <button class="btn ${T.story ? "big" : ""}" data-cmsend="${o.id}" ${can ? "" : "disabled"}>⚔️ Choose a fleet</button></div>`;
}
function cmRunHtml(r) {
  const now = Date.now(), T = CM_TIER[r.tier], pct = Math.min(100, (now - r.t0) / (r.t1 - r.t0) * 100);
  const ships = Object.keys(CM_SHIP).filter(t => r.ships[t]).map(t => `${cmSI(t)}×${r.ships[t]}`).join(" ");
  return `<div class="cmRun">${cmFI(r.foe, "cmFoeI sm")}<div class="cmRunTxt"><div><b>${T.story ? `❤️‍🔥 ${T.name}` : `${T.name}: ${CM_FOE[r.foe].name}`}</b> · ${Math.round(r.chance * 100)}% · back in <b data-spt="${r.t1}">${cmClock(r.t1 - now)}</b></div>
    <div class="cmRunShips">${ships}</div><div class="xpBar"><div class="xpFill" data-cmbar="${r.id}" style="width:${pct}%"></div></div></div></div>`;
}
// 📱 phones: the fleet card sits below the long mission board, so a compact fleet line goes on top
function cmStripHtml() {
  const ships = Object.keys(CM_SHIP).filter(t => cmCap(t) > 0).map(t => `<span class="cmStripI">${cmSI(t)}<b>${cmFree(t)}</b>/${cmOwned(t)}</span>`).join("");
  return `<div class="cmStrip">${ships}<span class="cmStripI">⚔️ <b>${CM.run.length}</b>/${CM_RUN}</span>${CM.fix.length ? `<span class="cmStripI">🔧 <b>${CM.fix.length}</b></span>` : ""}
    <button class="btn ghost small" data-cmfleet="1">Fleet ↓</button></div>`;
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-cmfleet]")) { const f = $("cmFleet"); if (f) f.scrollIntoView({ behavior: "smooth", block: "start" }); } });
function cmPageHtml() {
  if (!cmOpen()) { state.logiPage = "space"; return ""; }
  const now = Date.now(), tiersLocked = Object.keys(CM_TIER).filter(k => !CM_TIER[k].story && !cmTierOpen(k)).map(k => `${CM_TIER[k].name} (${RF_RINGS[CM_TIER[k].ring].name})`);
  const log = CM.log.map(l => `<div class="cmLog ${l.win ? "win" : "lose"}">${cmMI(l.win ? "win" : "lose", "cmMI")}<span><b>${l.win ? "Victory" : "Defeat"}</b> · ${CM_TIER[l.tier].story ? `❤️‍🔥 ${CM_TIER[l.tier].name}` : `${CM_TIER[l.tier].name}: ${CM_FOE[l.foe].name}`}${cmCount(l.lost) ? ` · 💥 ${cmCount(l.lost)} lost` : ""}</span></div>`).join("");
  return `<div class="card spResBar" id="spResBar">${spResHtml()}</div>
    <div class="cmLayout"><div class="cmMain">
      <div class="card cmHero"><img class="cmHeroImg" src="assets/space/aliens/alien-nyxari${spLevel("nyxari") >= 4 ? "-happy" : ""}.webp" alt=""><div>
        <h2 style="margin:0">⚔️ Rift Command</h2>${cmStripHtml()}<p class="muted cmIntro">The Nyxari need warships against what crawls out of the Rift. Pick a mission, choose your fleet and check the victory chance before you send it. Battles can cost ships!</p>
        <div class="spStats"><span>🏆 Won: <b>${CM.stats.won || 0}</b></span><span>💔 Lost: <b>${CM.stats.lostBattles || 0}</b></span><span>💥 Ships destroyed: <b>${CM.stats.lost || 0}</b></span><span>🛡️ Nyxari: <b>${SP_LEVELS[spLevel("nyxari")].icon} ${SP_LEVELS[spLevel("nyxari")].name}</b></span></div></div></div>
      <div class="card"><div class="row"><h2 style="margin:0">📋 Mission board</h2><span class="muted">${CM.board.length >= CM_BOARD_MAX ? `Board full (${CM_BOARD_MAX} / ${CM_BOARD_MAX})` : `${CM.board.length} / ${CM_BOARD_MAX} · next mission in <b data-spt="${CM.next}">${cmClock((CM.next || now) - now)}</b>`}</span></div>
        ${typeof auCmdHtml === "function" ? auCmdHtml() : ""}
        ${CM.run.length ? `<h4>⚔️ Running (${CM.run.length} / ${CM_RUN})</h4>${CM.run.map(cmRunHtml).join("")}` : ""}
        ${typeof htCardHtml === "function" ? htCardHtml() : ""}<h4>Missions</h4>${CM.board.length ? CM.board.map(cmOfferHtml).join("") : `<p class="muted">You took every mission. A new one comes every hour.</p>`}
        ${tiersLocked.length ? `<p class="muted">🔒 Harder missions open with the deeper rings of the Rift: ${tiersLocked.join(", ")}.</p>` : ""}</div>
    </div><div class="cmSide">${cmFleetHtml()}
      ${log ? `<div class="card"><h2 style="margin-top:0">📜 Battle reports</h2>${log}</div>` : ""}</div></div>`;
}
// every second: the mission bars
setInterval(() => {
  if (!spShown() || state.logiPage !== "command") return;
  const now = Date.now();
  for (const r of CM.run) { const b = document.querySelector(`[data-cmbar="${r.id}"]`); if (b) b.style.width = Math.min(100, (now - r.t0) / (r.t1 - r.t0) * 100) + "%"; }
}, 1000);

/* ----- 🔘 clicks ----- */
document.addEventListener("click", (e) => {
  if (e.target.closest("#cmSend")) {
    if (!cmPick) return;
    const st = e.target.closest("[data-cmp]");
    if (st) { const t = st.dataset.cmp, d = Number(st.dataset.d), S = cmPick.ships;
      if (d > 0 && S[t] < cmFree(t) && cmCount(S) < cmMax()) S[t]++; if (d < 0 && S[t] > 0) S[t]--; $("cmSend").innerHTML = cmSendHtml(); return; }
    if (e.target.closest("[data-cmbest]")) { const o = CM.board.find(b => b.id === cmPick.id); if (o) cmPick.ships = cmBest(o.foe); $("cmSend").innerHTML = cmSendHtml(); return; }
    if (e.target.closest("[data-cmgo]")) return cmGo();
    return;
  }
  if (!e.target.closest("#spaceView")) return;
  if (isPaused()) return;
  const s = e.target.closest("[data-cmsend]"); if (s) return cmSendModal(Number(s.dataset.cmsend));
  const b = e.target.closest("[data-cmbuild]"); if (b) return cmBuild(b.dataset.cmbuild);
  if (e.target.closest("[data-cmfix]")) cmFixNow();
});
// catch up on battles that ended while the game was closed
(() => { const msgs = []; if (cmTick(Date.now(), msgs)) save(); spLogAdd(msgs); msgs.slice(0, 3).forEach(m => showNotice(m)); })();
