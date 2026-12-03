/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🏛️ WARDEN LEGACY (loaded after js/34j-space-auto.js) · 🚢 Logistics → 🌌 Space → 🏛️ Legacy
   The endgame of Space, open once the Rift is sealed. It keeps every space resource useful forever.
   · ⭐ Warden Ranks: 5 tracks, each rank costs 18% more than the last:
       ⚔️ Fleet Doctrine (Exotic Matter + Phase Cells): +1% fleet power, no cap
       🛡️ Hull Plating (Aegis Plating + Voidsteel Ingots): −2% chance to lose a ship, up to −50%
       🏪 Trade Charters (alien goods, taken from your biggest piles): +1% Market prices, up to +50%
       📡 Deep Scanners (Exotic Matter + Time Shards): +1% Rift loot, no cap
       🚀 Logistics Corps (crafted resources from your biggest piles, never Phase Cells): −1% space trip time, up to −30%
   · 🌀 Rift Surge: every Friday, Saturday and Sunday (your clock). Voidspawn Nests give twice the Exotic Matter, and the
     Surge Titan can be fought on this page: enemy power 55 + 5 per level, it costs Exotic Matter and Phase Cells
     (+10% per level), one battle at a time, the usual fleet rules. A win: the next level and 5 + 2 × level 🏅 Warden Sigils.
     Every other win in Command during a Surge: +1 Sigil (+2 for a Siege or a long mission).
   · 🏅 Sigil Armory: ship skins, the Titan Trophy profile frame (friends see it), +1 / +1 mission slot, +2 board places,
     🧠 Smart sell for Automation, and tokens: 🔧 repair everything now, 📡 a free scan.
   ===================================================================== */
SP.legacy = SP.legacy || {};
const LG = SP.legacy;
LG.ranks = LG.ranks || {}; LG.surge = LG.surge || { level: 1, best: 0, wins: 0 }; LG.sigils = LG.sigils || 0; LG.sigilsAll = LG.sigilsAll || 0;
LG.arm = LG.arm || {}; LG.skin = LG.skin || {};
const LG_GROW = 1.18;
Object.assign(CM_FOE, { surgetitan: { name: "Surge Titan", desc: "The Titan's burning twin, back every weekend and stronger every time you beat it. No ship counts double against it." } });
Object.assign(CM_TIER, { surge: { name: "Rift Surge", surge: true, ico: "siege", min: 180, pow: 55, money: 300, exo: 600, pts: 500, repairH: 6, ring: 3 } });
const LG_RANKS = {
  doctrine: { name: "Fleet Doctrine",  ico: "doctrine", cost: { exotic: 150, c_phase: 40 },  per: 1, cap: 0,  txt: (n) => `+${n}% fleet power` },
  hull:     { name: "Hull Plating",    ico: "hull",     cost: { aegis: 60, c_alloy: 60 },    per: 2, cap: 25, txt: (n) => `−${n}% chance to lose a ship` },
  charter:  { name: "Trade Charters",  ico: "charter",  cost: { _goods: 300 },               per: 1, cap: 50, txt: (n) => `+${n}% Market prices` },
  scanner:  { name: "Deep Scanners",   ico: "scanner",  cost: { exotic: 120, shard: 120 },   per: 1, cap: 0,  txt: (n) => `+${n}% Rift loot` },
  corps:    { name: "Logistics Corps", ico: "corps",    cost: { _crafted: 150 },             per: 1, cap: 30, txt: (n) => `−${n}% space trip time` },
};
const lgOpen = () => !!(SP.cmd && SP.cmd.heart && SP.cmd.heart.sealed);
const lgRank = (k) => LG.ranks[k] || 0;
const lgPowBonus = () => lgRank("doctrine") / 100;
const lgLoseMult = () => 1 - lgRank("hull") * 0.02;
const lgTripMult = () => 1 - lgRank("corps") / 100;
const lgMaxed = (k) => LG_RANKS[k].cap && lgRank(k) >= LG_RANKS[k].cap;
function lgCost(k) { const n = lgRank(k), out = {}; for (const [g, v] of Object.entries(LG_RANKS[k].cost)) out[g] = Math.round(v * LG_GROW ** n); return out; }
// "_goods" / "_crafted": any of them, taken from your biggest piles first
const lgPool = (key) => key === "_goods" ? Object.keys(SP_GOODS).filter(g => !SP_GOODS[g].noMarket).map(g => ["g", g, SP.goods[g] || 0])
  : Object.keys(SP_CRAFT).filter(c => c !== "phase").map(c => ["c", c, SP.crafted[c] || 0]);
const lgHave = (key) => key.startsWith("_") ? lgPool(key).reduce((a, x) => a + x[2], 0) : spHave(key);
const lgCan = (c) => Object.entries(c).every(([g, n]) => lgHave(g) >= n);
function lgTake(key, n) {
  if (!key.startsWith("_")) { if (key.startsWith("c_")) SP.crafted[key.slice(2)] -= n; else SP.goods[key] -= n; return; }
  let left = n;
  for (let guard = 0; left > 0 && guard < 1000; guard++) {   // a small bite at a time from whatever pile is biggest, so the piles even out
    const top = lgPool(key).sort((a, b) => b[2] - a[2])[0]; if (!top || top[2] <= 0) break;
    const take = Math.min(left, top[2], Math.max(1, Math.ceil(n / 20)));
    if (top[0] === "g") SP.goods[top[1]] -= take; else SP.crafted[top[1]] -= take;
    left -= take;
  }
}
function lgRankUp(k) {
  if (isPaused() || !lgOpen() || lgMaxed(k)) return;
  const c = lgCost(k); if (!lgCan(c)) return;
  for (const [g, n] of Object.entries(c)) lgTake(g, n);
  LG.ranks[k] = lgRank(k) + 1;
  showNotice(`⭐ ${LG_RANKS[k].name} rank ${LG.ranks[k]}: ${LG_RANKS[k].txt(LG.ranks[k] * LG_RANKS[k].per)}.`);
  save(); renderSpace();
}
const lgCostIco = (g) => g === "_goods" ? "👽" : g === "_crafted" ? "🛠️" : spCostIco(g);
const lgCostName = (g) => g === "_goods" ? "alien goods" : g === "_crafted" ? "crafted resources" : g.startsWith("c_") ? SP_CRAFT[g.slice(2)].name : SP_GOODS[g].name;

/* ----- 🌀 Rift Surge ----- */
const lgSurgeOn = (t = Date.now()) => { if (!lgOpen()) return false; const d = new Date(t).getDay(); return d === 5 || d === 6 || d === 0; };
function lgSurgeNext() {   // when the next Surge starts (Friday 00:00, your clock)
  const d = new Date(); d.setHours(0, 0, 0, 0); let add = (5 - d.getDay() + 7) % 7; if (add === 0) add = 7; d.setDate(d.getDate() + add); return d.getTime();
}
function lgSurgeEnd() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + ((1 - d.getDay() + 7) % 7 || 7)); return d.getTime(); }
const lgSurgePow = (L = LG.surge.level) => 55 + 5 * (L - 1);
const lgSurgeCost = (L = LG.surge.level) => ({ exotic: Math.round(200 * 1.1 ** (L - 1)), c_phase: Math.round(30 * 1.1 ** (L - 1)) });
const lgSurgeRunning = () => CM.run.some(r => CM_TIER[r.tier].surge);
function lgSurgeOffer() {
  if (!lgSurgeOn() || lgSurgeRunning()) return null;
  return { id: -2, tier: "surge", foe: "surgetitan", pow: lgSurgePow(), level: LG.surge.level };
}
function lgSurgePay() {
  const c = lgSurgeCost(); if (!lgCan(c)) { showNotice(`🌀 You need more Exotic Matter and Phase Cells to face the Surge Titan.`); return false; }
  for (const [g, n] of Object.entries(c)) lgTake(g, n); return true;
}
const lgSurgeCostHtml = () => { const c = lgSurgeCost();
  return `<div class="cmReward lgEntry">🌀 <b>Entry:</b> ${Object.entries(c).map(([g, n]) => `<span class="${lgHave(g) >= n ? "" : "bad"}">${spCostIco(g)} ${n}</span>`).join(" + ")} · 🏅 win: <b>${5 + 2 * LG.surge.level}</b> Warden Sigils</div>`; };
function lgGive(n) { LG.sigils += n; LG.sigilsAll += n; }
// every Command win: Sigils for a Surge battle, and a few for any win during a Surge
function lgOnWin(r, msgs) {
  if (!lgOpen()) return;
  const T = CM_TIER[r.tier];
  if (T.surge) {
    const L = r.level || LG.surge.level, n = 5 + 2 * L;
    lgGive(n); LG.surge.wins++; LG.surge.best = Math.max(LG.surge.best, L); LG.surge.level = Math.max(LG.surge.level, L + 1);
    msgs.push(`🌀 Surge Titan level ${L} defeated! +${n} 🏅 Warden Sigils. Level ${L + 1} is waiting.`);
  } else if (lgSurgeOn(r.t1)) { const n = r.tier === "siege" || T.long ? 2 : 1; lgGive(n); msgs.push(`🏅 Rift Surge: +${n} Warden ${n === 1 ? "Sigil" : "Sigils"} for the win.`); }
}

/* ----- 🏅 Sigil Armory ----- */
const LG_ARM = {
  golddread:   { kind: "skin", ship: "dread",   name: "Golden Dreadnought", cost: 40, img: "assets/space/ship-skin-golddread.webp", desc: "A Bastion Dreadnought in polished gold." },
  flamelancer: { kind: "skin", ship: "lancer",  name: "Flame Lancer",       cost: 30, img: "assets/space/ship-skin-flamelancer.webp", desc: "A black Lancer Cruiser with flames on the nose." },
  royallancer: { kind: "skin", ship: "lancer",  name: "Royal Lancer",       cost: 35, img: "assets/space/ship-skin-royallancer.webp", desc: "A royal-blue Lancer Cruiser with gold trim." },
  crystalfrig: { kind: "skin", ship: "frigate", name: "Void Crystal Frigate", cost: 25, img: "assets/space/ship-skin-crystalfrig.webp", desc: "An Escort Frigate grown with magenta crystals." },
  frame:  { kind: "frame", name: "Titan Trophy frame", cost: 60, img: "assets/frames/titan.webp", desc: "A frame for your profile picture. Your friends see it too." },
  slot:   { kind: "up", name: "Extra mission slot", cost: [50, 100], max: 2, img: "assets/rift/arm-slot.webp", desc: "One more mission can run at once in Command." },
  board:  { kind: "up", name: "Bigger mission board", cost: [30], max: 1, img: "assets/rift/arm-board.webp", desc: "The mission board holds 8 missions instead of 6." },
  smart:  { kind: "up", name: "Smart sell", cost: [60], max: 1, img: "assets/rift/arm-smart.webp", desc: "An Automation option: Auto-sell only in the best half-hour of the day for each good." },
  repair: { kind: "token", name: "Repair token", cost: 3, img: "assets/rift/arm-repair.webp", desc: "Repairs every ship in the Repair Dock at once." },
  scan:   { kind: "token", name: "Scan token", cost: 2, img: "assets/rift/arm-scan.webp", desc: "A free Rift scan: no scientists, no Exotic Matter." },
};
const lgArmN = (k) => LG.arm[k] || 0;
const lgArmCost = (k) => { const A = LG_ARM[k]; return Array.isArray(A.cost) ? A.cost[lgArmN(k)] : A.cost; };
const lgArmOwned = (k) => { const A = LG_ARM[k]; return A.kind === "up" ? lgArmN(k) >= A.max : A.kind === "token" ? false : !!LG.arm[k]; };
function lgApplyArm() { CM_RUN = 2 + lgArmN("slot"); CM_BOARD_MAX = 6 + 2 * lgArmN("board"); }
lgApplyArm();
const lgSkinImg = (t) => { const k = LG.skin[t]; return k && LG.arm[k] ? `skin-${k}` : ""; };
function lgBuy(k) {
  const A = LG_ARM[k], c = lgArmCost(k);
  if (isPaused() || !lgOpen() || lgArmOwned(k) || c == null || LG.sigils < c) return;
  LG.sigils -= c;
  if (A.kind === "skin") { LG.arm[k] = 1; LG.skin[A.ship] = k; }
  else if (A.kind === "frame") { LG.arm.frame = 1; LG.frameOn = true; lgFrameSave(); }
  else LG.arm[k] = lgArmN(k) + 1;
  lgApplyArm();
  showNotice(`🏅 ${A.name}${A.kind === "token" ? ` (you have ${lgArmN(k)})` : ""}!`);
  save(); renderSpace();
}
// 🖼️ the frame travels with your profile picture's name (friends' games draw it around your picture)
function lgFrameSave() { if (typeof profSetAvatar === "function" && typeof prof !== "undefined" && prof.row && prof.row.avatar) profSetAvatar(avBase(prof.row.avatar)); }
function lgUseRepair() {
  if (isPaused() || !lgArmN("repair") || !CM.fix.length) return;
  LG.arm.repair--; const n = CM.fix.length; CM.fix = [];
  showNotice(`🔧 Repair token: ${n} ${n === 1 ? "ship is" : "ships are"} repaired and ready.`); save(); renderSpace();
}
function lgUseScan(n) {
  if (isPaused() || !lgArmN("scan") || !rfRingOpen(n) || rfRingSites(n).length >= rfMax()) return;
  LG.arm.scan--;
  const added = rfScanDo(n, true);
  showNotice(`📡 Scan token: ${added} new ${added === 1 ? "anomaly" : "anomalies"} in the ${RF_RINGS[n].name}.`); save(); renderSpace();
}

/* ----- 🖥️ the Legacy page ----- */
const lgSig = (n, cls = "lgSigI") => `<img class="${cls}" src="assets/rift/sigil.webp" alt="🏅">${n != null ? ` <b>${n}</b>` : ""}`;
function lgRanksHtml() {
  const rows = Object.entries(LG_RANKS).map(([k, D]) => { const n = lgRank(k), c = lgCost(k), max = lgMaxed(k);
    return `<div class="lgRank"><img class="lgRankI" src="assets/rift/wr-${D.ico}.webp" alt=""><div class="lgRankTxt"><b>${D.name}</b> · rank <b>${n}</b>${D.cap ? ` / ${D.cap}` : ""}
      <div class="lgNow">${n ? `Now: ${D.txt(n * D.per)}` : "Not started"}${max ? " · ⭐ maxed" : ` · next: ${D.txt((n + 1) * D.per)}`}</div>
      ${max ? "" : `<div class="spCosts">${Object.entries(c).map(([g, v]) => `<span class="spCost ${lgHave(g) >= v ? "" : "no"}">${lgCostIco(g)} ${v.toLocaleString()} ${lgCostName(g)} <small>(${lgHave(g).toLocaleString()})</small></span>`).join("")}</div>`}</div>
      ${max ? "" : `<button class="btn" data-lgr="${k}" ${lgCan(c) ? "" : "disabled"}>⭐ Rank up</button>`}</div>`; }).join("");
  return `<div class="card"><h2 style="margin-top:0">⭐ Warden Ranks</h2><p class="muted">Endless upgrades for everything the Rift and your fleet bring home. Each rank costs ${Math.round((LG_GROW - 1) * 100)}% more than the last. 👽 and 🛠️ costs are taken from your biggest piles.</p>${rows}</div>`;
}
function lgSurgeHtml() {
  const on = lgSurgeOn(), run = CM.run.find(r => CM_TIER[r.tier].surge), L = LG.surge.level;
  const head = `<div class="lgSurgeHead ${on ? "on" : ""}"><img class="lgSurgeI" src="assets/rift/surge.webp" alt=""><div><h2 style="margin:0">🌀 Rift Surge</h2>
    <div class="muted">${on ? `The Rift is surging! Ends in <b data-spt="${lgSurgeEnd()}">${spClock(lgSurgeEnd() - Date.now())}</b>. Voidspawn Nests give twice the Exotic Matter, and every Command win gives 🏅 Sigils.` : `Every Friday, Saturday and Sunday. Next Surge in <b data-spt="${lgSurgeNext()}">${spClock(lgSurgeNext() - Date.now())}</b>.`}</div>
    <div class="spStats"><span>🏆 Best level: <b>${LG.surge.best}</b></span><span>⚔️ Titans beaten: <b>${LG.surge.wins}</b></span><span>${lgSig(LG.sigilsAll)} Sigils earned</span></div></div></div>`;
  let body = "";
  if (!on) body = `<p class="muted">🔒 The Surge Titan only shows up during a Surge. Level <b>${L}</b> (enemy power ~${lgSurgePow(L)}) is waiting.</p>`;
  else if (run) body = `<p>⚔️ Your fleet is fighting the Surge Titan, level <b>${run.level}</b>. Back in <b data-spt="${run.t1}">${spClock(run.t1 - Date.now())}</b>.</p>`;
  else body = cmOfferHtml(lgSurgeOffer()) + lgSurgeCostHtml();
  return `<div class="card lgSurge ${on ? "on" : ""}">${head}${body}</div>`;
}
function lgArmHtml() {
  const card = (k) => { const A = LG_ARM[k], c = lgArmCost(k), own = lgArmOwned(k);
    let act = "";
    if (A.kind === "skin" && LG.arm[k]) act = LG.skin[A.ship] === k ? `<button class="btn ghost small" data-lgskin="${A.ship}" data-k="" title="Take it off">✅ In use</button>` : `<button class="btn small" data-lgskin="${A.ship}" data-k="${k}">Use</button>`;
    else if (A.kind === "frame" && LG.arm.frame) act = `<button class="btn ${LG.frameOn ? "ghost " : ""}small" data-lgframe="1">${LG.frameOn ? "✅ In use" : "Use"}</button>`;
    else if (own) act = `<span class="muted">✅ Owned${A.max > 1 ? ` (${lgArmN(k)} / ${A.max})` : ""}</span>`;
    else act = `<button class="btn small" data-lgbuy="${k}" ${LG.sigils >= c ? "" : "disabled"}>${lgSig(c)}</button>`;
    return `<div class="lgItem ${A.kind}"><img class="lgItemI" src="${A.img}" alt=""><div class="lgItemTxt"><b>${A.name}</b>${A.kind === "token" ? ` <span class="muted">· you have ${lgArmN(k)}</span>` : A.kind === "up" && A.max > 1 ? ` <span class="muted">· ${lgArmN(k)} / ${A.max}</span>` : ""}<div class="muted">${A.desc}</div></div><div class="lgItemAct">${act}</div></div>`; };
  const sec = (t, kinds) => `<h4>${t}</h4><div class="lgItems">${Object.keys(LG_ARM).filter(k => kinds.includes(LG_ARM[k].kind)).map(card).join("")}</div>`;
  return `<div class="card"><div class="row"><h2 style="margin:0">🏅 Sigil Armory</h2><span class="lgPurse">${lgSig(LG.sigils)}</span></div>
    <p class="muted">Spend 🏅 Warden Sigils from the Rift Surge.</p>
    ${sec("🚀 Ship skins", ["skin"])}${sec("🖼️ Profile", ["frame"])}${sec("⚙️ Upgrades", ["up"])}${sec("🎟️ Tokens", ["token"])}</div>`;
}
function lgPageHtml() {
  if (!lgOpen()) { state.logiPage = "space"; return ""; }
  return `<div class="card spResBar" id="spResBar">${spResHtml()}</div>
    <div class="card lgHero"><img class="lgHeroI" src="assets/col/rift.webp" alt=""><div><h2 style="margin:0">🏛️ Warden Legacy</h2>
      <p class="muted">The Rift is sealed, but the Wardens' work never ends. Grow your ranks, face the Surge Titan every weekend and spend your Sigils in the Armory.</p>
      <div class="lgPurse">${lgSig(LG.sigils)} Warden Sigils</div></div></div>
    <div class="lgLayout"><div>${lgSurgeHtml()}${lgRanksHtml()}</div><div>${lgArmHtml()}</div></div>`;
}
function lgTabAlerts() {
  const out = [];
  if (!lgOpen()) return out;
  if (lgSurgeOn() && !lgSurgeRunning() && CM.run.length < CM_RUN && lgCan(lgSurgeCost())) out.push("The Surge Titan is waiting");
  if (Object.keys(LG_RANKS).some(k => !lgMaxed(k) && lgCan(lgCost(k)))) out.push("You can afford a Warden rank");
  if (Object.keys(LG_ARM).some(k => !lgArmOwned(k) && LG_ARM[k].kind !== "token" && LG.sigils >= lgArmCost(k))) out.push("You can buy something in the Sigil Armory");
  return out;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("#spaceView") || isPaused()) return;
  const r = e.target.closest("[data-lgr]"); if (r) return lgRankUp(r.dataset.lgr);
  const b = e.target.closest("[data-lgbuy]"); if (b) return lgBuy(b.dataset.lgbuy);
  const s = e.target.closest("[data-lgskin]"); if (s) { LG.skin[s.dataset.lgskin] = s.dataset.k; save(); renderSpace(); return; }
  if (e.target.closest("[data-lgframe]")) { LG.frameOn = !LG.frameOn; lgFrameSave(); save(); renderSpace(); return; }
  if (e.target.closest("[data-lgrepair]")) return lgUseRepair();
  const sc = e.target.closest("[data-lgscan]"); if (sc) return lgUseScan(Number(sc.dataset.lgscan));
});
