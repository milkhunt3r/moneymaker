/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🤖 SPACE AUTOMATION (loaded after js/34i-space-heart.js) · research: 🤖 Automation (3 levels)
   1 · 🎁 Auto-gifts: a race's request is sent on its own when you can pay it and a courier is free (special requests first,
       then favourites). Paintings are never sent on their own; money requests only if you allow it. DNA: the fullest samples first.
   2 · 🏪 Auto-sell: every minute, goods above the amount you keep are sold while the price is at or above the level you pick
       (100% / 115% / 130% / 150% of the normal price). Selling floods the market as usual, so it stops by itself.
   3 · 🌀 Auto-explore: free couriers (minus the ones you keep for gifts) fly to the best anomaly, empty rings are scanned,
       with a frigate escort by your choice. ⚔️ Fleet auto-send: when a mission slot is free, the best fleet goes to the most
       rewarding mission with at least the victory chance you pick (never the Heart of the Rift).
       Both keep going while the game is closed (catching up in time order when you come back).
   Every switch is off until you turn it on. Everything that happens is written to the 📜 Space log.
   ===================================================================== */
Object.assign(SP_RESEARCH, {
  auto: { name: "Automation", icon: "🤖", money: [5, 10, 20].map(n => n * GCOIN),
          lv: ["Auto-gifts: requests you can pay are sent on their own", "Auto-sell: the Market sells your extra goods at a good price",
               "Auto-explore the Rift and auto-send fleets in Command"],
          cost: [{ c_prism: 100, c_sail: 100 }, { c_chip: 150, c_alloy: 150 }, { c_chip: 200, c_sail: 200 }] },
});
SP.auto = Object.assign({ gift: false, giftMoney: true, sell: false, sellAt: 1.15, keep: 150, rift: false, riftKeep: 1, riftEsc: "free", cmd: false, cmdMin: 0.8 }, SP.auto || {});
const AU = SP.auto;
const AU_SELL_AT = [1, 1.15, 1.3, 1.5], AU_KEEP = [0, 50, 150, 300, 500], AU_CMD_MIN = [0.6, 0.7, 0.8, 0.9];
const auL = () => spRL("auto");

/* ----- 🎁 auto-gifts ----- */
function auDnaPick(n) {   // the fullest samples first (like "✨ Pick for me")
  const pick = {}, dna = Object.entries(state.genetics.dna || {}).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
  let left = n;
  while (left > 0 && dna.some(([, c]) => c > 0)) for (const d of dna) { if (left <= 0) break; if (d[1] > 0) { pick[d[0]] = (pick[d[0]] || 0) + 1; d[1]--; left--; } }
  return left > 0 ? null : pick;
}
function auGift(msgs) {
  if (!AU.gift || auL() < 1) return false;
  const want = Object.keys(SP_RACES).filter(k => { const r = SP.races[k], q = r.req;
    return r.found && q && !spTripTo(k, "gift") && q.kind !== "art" && (q.kind !== "money" || AU.giftMoney) && spCanPay(q); })
    .sort((a, b) => (SP.races[b].req.special ? 2 : 0) + (SP.races[b].req.fav ? 1 : 0) - (SP.races[a].req.special ? 2 : 0) - (SP.races[a].req.fav ? 1 : 0));
  const sent = [];
  for (const k of want) {
    if (!spFree()) break;
    const q = SP.races[k].req, pick = q.kind === "dna" ? auDnaPick(q.amount) : undefined;
    if (q.kind === "dna" && !pick) continue;
    if (spSendGift(k, pick)) sent.push(SP_RACES[k].name);
  }
  if (sent.length) { SP.stats.autoGifts = (SP.stats.autoGifts || 0) + sent.length; msgs.push(`🤖 Auto-gift sent to the ${sent.join(", the ")}.`); }
  return sent.length > 0;
}

/* ----- 🏪 auto-sell ----- */
// 🧠 Smart sell (🏅 Sigil Armory): only in the best half-hour of the day for that good
const auBestSlot = (g) => { const s = spSlot(), d0 = s - (s % 48); let mx = 0; for (let i = d0; i < d0 + 48; i++) mx = Math.max(mx, spMult(g, i)); return spMult(g, s) >= mx * 0.98; };
const auSellOk = (g) => spPrice(g) >= spBase(g) * (1 + spAllyBonus("market")) * AU.sellAt && (!AU.smart || !(SP.legacy && SP.legacy.arm && SP.legacy.arm.smart) || auBestSlot(g));
function auSell(now, msgs) {
  if (!AU.sell || auL() < 2 || now - (AU.sellT || 0) < 60e3) return false;
  AU.sellT = now;
  const done = []; let total = 0;
  for (const g of Object.keys(SP_GOODS)) {
    if (SP_GOODS[g].noMarket || !SP.races[SP_GOOD_RACE[g]].found) continue;
    let sold = 0, pay = 0;
    for (let i = 0; i < 100 && (SP.goods[g] || 0) > AU.keep && auSellOk(g); i++) {
      const n = Math.min(10, SP.goods[g] - AU.keep), p = spSellPay(g, n);
      spFlood(g, n); SP.goods[g] -= n; sold += n; pay += p;
    }
    if (sold) { done.push(`${SP_GOODS[g].emoji} ${sold}`); total += pay; SP.stats.sold = (SP.stats.sold || 0) + sold; }
  }
  if (!done.length) return false;
  state.money += total; clickedThisSecond += total; SP.stats.soldMoney = (SP.stats.soldMoney || 0) + total; SP.stats.autoSold = (SP.stats.autoSold || 0) + total;
  msgs.push(`🤖 Auto-sold ${done.join(", ")} for 💰 ${fmt(total)}.`);
  return true;
}

/* ----- 🌀 auto-explore ----- */
function auSiteScore(s) {
  const n = s.ring;
  if (s.type === "beacon") return SP.races.nyxari.found ? 40 : 500;
  if (s.type === "bloom") return 50 * n;
  if (s.type === "nest") return 70 * n;
  if (s.type === "wormhole") return (RF.warpUntil || 0) > Date.now() ? 5 : 60;
  if (s.type === "wreck") return 30 * n;
  return 20 * n;   // gravity
}
function auRift(t, msgs) {
  if (!AU.rift || auL() < 3 || typeof rfOpen !== "function" || !rfOpen()) return false;
  let scanned = 0, sent = 0;
  for (const n of [3, 2, 1]) if (rfRingOpen(n) && !rfRingSites(n).length && !RF.exp.some(x => x.ring === n) && rfScanCan(n)) { rfScanDo(n); scanned++; }
  for (let guard = 0; guard < 20 && spFree() > AU.riftKeep; guard++) {
    const fr = spFrigFree() > 0;
    if (AU.riftEsc === "only" && !fr) break;
    const esc = AU.riftEsc !== "none" && fr;
    const site = RF.sites.filter(s => rfRingOpen(s.ring) && !rfExpTo(s.id) && (s.type !== "nest" || esc)).sort((a, b) => auSiteScore(b) - auSiteScore(a))[0];
    if (!site || !rfSend(site.id, esc, t, true)) break;
    sent++;
  }
  if (scanned) msgs.push(`🤖 Auto-explore scanned ${scanned} ${scanned === 1 ? "ring" : "rings"} of the Rift.`);
  if (sent) { RF.stats.auto = (RF.stats.auto || 0) + sent; msgs.push(`🤖 Auto-explore sent ${sent} ${sent === 1 ? "courier" : "couriers"} into the Rift.`); }
  return scanned + sent > 0;
}

/* ----- ⚔️ fleet auto-send ----- */
function auCmd(t, msgs) {
  if (!AU.cmd || auL() < 3 || typeof cmOpen !== "function" || !cmOpen()) return false;
  let sent = 0;
  for (let guard = 0; guard < CM_RUN && CM.run.length < CM_RUN; guard++) {
    // only as many ships as it takes to reach 95% (the rest stay free for the other slot); the best reward per hour wins
    const best = CM.board.filter(o => !CM_TIER[o.tier].story && !CM_TIER[o.tier].surge).map(o => { const S = cmEnough(o, 0.95); return S && { o, S, ch: cmChance(cmPower(S, o.foe, o.tier), o.pow) }; })
      .filter(x => x && cmCount(x.S) && x.ch >= AU.cmdMin).sort((a, b) => CM_TIER[b.o.tier].pts * b.ch / CM_TIER[b.o.tier].min - CM_TIER[a.o.tier].pts * a.ch / CM_TIER[a.o.tier].min)[0];
    if (!best || !cmLaunch(best.o, best.S, t, true)) break;
    sent++; CM.stats.auto = (CM.stats.auto || 0) + 1;
    msgs.push(`🤖 Fleet auto-send: ${CM_TIER[best.o.tier].name} against the ${CM_FOE[best.o.foe].name} (${Math.round(best.ch * 100)}%).`);
  }
  return sent > 0;
}

/* ----- ⏱️ every second (from spProcess) ----- */
function auTick(now, msgs) { let c = false; if (auGift(msgs)) c = true; if (auSell(now, msgs)) c = true; return c; }

/* ----- 🖥️ the switches (on the page each one belongs to) ----- */
const auSel = (key, opts, fmtO) => `<select data-au="${key}">${opts.map(v => `<option value="${v}" ${AU[key] === v ? "selected" : ""}>${fmtO(v)}</option>`).join("")}</select>`;
const auLock = (lv, what) => `<div class="auBox locked">🤖 <span><b>${what}</b> · 🔒 Research 🤖 Automation ${lv} (🌌 Space → Research).</span></div>`;
function auGiftHtml() {
  if (auL() < 1) return spRL("craft") ? auLock(1, "Auto-gifts") : "";
  return `<div class="auBox ${AU.gift ? "on" : ""}"><label class="spCheck"><input type="checkbox" data-au="gift" ${AU.gift ? "checked" : ""}> 🤖 <b>Auto-gifts:</b> send requests on their own when you can pay them and a ship is free</label>
    ${AU.gift ? `<label class="spCheck"><input type="checkbox" data-au="giftMoney" ${AU.giftMoney ? "checked" : ""}> 💰 Also pay money requests</label><div class="muted">🖼️ Paintings are never sent on their own. Gifts sent so far: <b>${SP.stats.autoGifts || 0}</b></div>` : ""}</div>`;
}
function auSellHtml() {
  if (auL() < 2) return auL() ? auLock(2, "Auto-sell") : "";
  return `<div class="auBox ${AU.sell ? "on" : ""}"><label class="spCheck"><input type="checkbox" data-au="sell" ${AU.sell ? "checked" : ""}> 🤖 <b>Auto-sell</b> extra goods when the price is good</label>
    ${AU.sell ? `<div class="auRow"><label>Sell when the price is at least ${auSel("sellAt", AU_SELL_AT, v => `${Math.round(v * 100)}%`)} of normal</label>
      <label>Keep ${auSel("keep", AU_KEEP, v => v.toLocaleString())} of each good</label></div>
      ${SP.legacy && SP.legacy.arm && SP.legacy.arm.smart ? `<label class="spCheck"><input type="checkbox" data-au="smart" ${AU.smart ? "checked" : ""}> 🧠 <b>Smart sell:</b> only in the best half-hour of the day for each good</label>` : ""}
      <div class="muted">Checks every minute. Earned so far: 💰 <b>${fmt(SP.stats.autoSold || 0)}</b></div>` : ""}</div>`;
}
function auRiftHtml() {
  if (auL() < 3) return auL() ? auLock(3, "Auto-explore") : "";
  return `<div class="auBox ${AU.rift ? "on" : ""}"><label class="spCheck"><input type="checkbox" data-au="rift" ${AU.rift ? "checked" : ""}> 🤖 <b>Auto-explore:</b> free couriers fly to the best anomaly and empty rings are scanned, also while the game is closed</label>
    ${AU.rift ? `<div class="auRow"><label>Keep ${auSel("riftKeep", [0, 1, 2, 3], v => v)} ${AU.riftKeep === 1 ? "courier" : "couriers"} for gifts and routes</label>
      <label>Escort: ${auSel("riftEsc", ["free", "only", "none"], v => ({ free: "when a frigate is free", only: "always (wait for a frigate)", none: "never" })[v])}</label></div>
      <div class="muted">Voidspawn Nests are only visited with an escort. Trips sent so far: <b>${RF.stats.auto || 0}</b></div>` : ""}</div>`;
}
function auCmdHtml() {
  if (auL() < 3) return auL() ? auLock(3, "Fleet auto-send") : "";
  return `<div class="auBox ${AU.cmd ? "on" : ""}"><label class="spCheck"><input type="checkbox" data-au="cmd" ${AU.cmd ? "checked" : ""}> 🤖 <b>Fleet auto-send:</b> when a slot is free, send the best fleet to the most rewarding mission, also while the game is closed</label>
    ${AU.cmd ? `<div class="auRow"><label>Only with a victory chance of at least ${auSel("cmdMin", AU_CMD_MIN, v => `${Math.round(v * 100)}%`)}</label></div>
      <div class="muted">Never the Heart of the Rift: those battles are yours. Fleets sent so far: <b>${CM.stats.auto || 0}</b></div>` : ""}</div>`;
}
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-au]"); if (!el) return;
  const k = el.dataset.au;
  AU[k] = el.type === "checkbox" ? el.checked : Number.isNaN(Number(el.value)) ? el.value : Number(el.value);
  save(); spProcess(); renderSpace();
});
