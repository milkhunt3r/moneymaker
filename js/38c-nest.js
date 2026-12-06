/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🕷️ THE NANO SPIDER NEST (the 5th pet), in the 🎰 Casino lobby.
   · Appears once the 🌀 Rift is open and you are Gambler level 50 (once seen, it stays).
   · You can't pet it, you poke it. After 10–20 pokes the big spider head peeks out; the first peek makes it yours.
     Poking while the head is out annoys it (red eyes): it hides and ignores pokes for a minute.
   · Once yours, tiny nano spiders run around the Casino now and then (from the nest, or back into it).
   · While Active (🐾 Pets page switch) it:
       🧾 pays every tax bill as soon as you have the money for the whole bill (no pop-up, no pause);
       🏅 accepts Nobel Prizes for you (no pop-up, no pause);
       🕷️ adds Auto-play to Plinko and Gene Cascade (10–200 games, your current bet) and Auto-rebet to Roulette
          (your last bets, 10–100 spins). It keeps playing on other tabs, stops when the games are done or the money
          runs out, and then shows what you won or lost. While it runs you can't change the table or play by hand.
   · Art: assets/nest/ — nest-*.webp (all frames line up), spider-run-1..4 / spider-carry-1..4 (seen from above,
     facing up), btn-auto / btn-rebet / btn-stop, ico-tax / ico-nobel, portrait.
   ===================================================================== */
const NEST_V = "1";
const nestSrc = (f) => `assets/nest/${f}.webp?v=${NEST_V}`;
const NEST_LV = 50;
if (!state.nest) state.nest = {};
const NS = state.nest;
NS.auto = NS.auto || { plinko: 0, gc: 0, roulette: 0 };
const nestOwned = () => !!NS.owned;
const nestOn = () => nestOwned() && !NS.off;
const nestName = () => String(NS.name || "").replace(/[<>"'`&]/g, "").trim().slice(0, 16) || "Byte";
const nestNeed = () => 10 + secureRandomInt(11);   // pokes until the next peek: 10–20
function nestAvail() {
  if (NS.owned || NS.seen) return true;
  const rift = typeof RF !== "undefined" && RF.open;
  if (rift && levelInfo(state.casinoXp).level >= NEST_LV) { NS.seen = Date.now(); NS.need = NS.need || nestNeed(); save(); return true; }
  return false;
}
// 🖼️ load every frame once, so the animation never flickers
const NEST_FRAMES = ["idle", "poked", "peek-1", "peek-2", "peek-3", "retreat", "annoyed", "happy", "rest"];
const NEST_SPIDER = ["run-1", "run-2", "run-3", "run-4", "carry-1", "carry-2", "carry-3", "carry-4"];
let nestLoaded = false;
function nestPreload() {
  if (nestLoaded) return; nestLoaded = true;
  [...NEST_FRAMES.map(f => "nest-" + f), ...NEST_SPIDER.map(f => "spider-" + f)].forEach(f => { const i = new Image(); i.src = nestSrc(f); });
}

/* ----- 🕸️ the nest in the lobby: one element that is moved into each new lobby (so its animation isn't reset) ----- */
const nestEl = document.createElement("button");
nestEl.className = "nestBtn"; nestEl.type = "button";
nestEl.innerHTML = `<img class="nestPic" src="${nestSrc("nest-idle")}" alt="" draggable="false"><span class="nestTag" data-noi18n></span>`;
let nestFrame = "idle", nestBusy = false, nestSeq = 0;
const nestShow = (f) => { nestFrame = f; nestEl.querySelector(".nestPic").src = nestSrc("nest-" + f); };
const nestRestFrame = () => nestOwned() && NS.off ? "rest" : "idle";
function nestTagPaint() { const t = nestEl.querySelector(".nestTag"); t.textContent = nestOwned() ? nestName() : ""; t.hidden = !nestOwned(); }
const nestWait = (ms) => new Promise(r => setTimeout(r, ms));
// play a list of [frame, ms]; a newer sequence cancels an older one
async function nestPlay(steps, then) {
  const my = ++nestSeq; nestBusy = true;
  for (const [f, ms] of steps) { if (my !== nestSeq) return; nestShow(f); await nestWait(ms); }
  if (my !== nestSeq) return;
  nestBusy = false; nestShow(then || nestRestFrame());
}
const nestHeadOut = () => nestFrame === "peek-3" || nestFrame === "happy";

// a short happy look when it does a job (only if you're looking at it)
function nestHappy() { if (nestEl.isConnected && !nestBusy) nestPlay([["peek-1", 140], ["peek-2", 160], ["happy", 2200], ["retreat", 450]]); }

nestEl.addEventListener("click", () => {
  if (!nestAvail()) return;
  nestPreload();
  if (nestOwned() && NS.off) { showNotice(`💤 ${nestName()} is resting. Turn it back on in 🐾 Pets.`); return; }
  const now = Date.now();
  if (NS.hideUntil && now < NS.hideUntil) { nestPlay([["poked", 160]]); return; }   // annoyed: ignores you for a minute
  NS.pokes = (NS.pokes || 0) + 1;
  // 😠 poked while the head was out
  if (nestHeadOut()) {
    NS.annoys = (NS.annoys || 0) + 1; NS.hideUntil = now + 60000; save();
    showNotice(`😠 ${nestName()} is annoyed! It hides for a minute.`);
    nestPlay([["annoyed", 1900], ["retreat", 500]]);
    return;
  }
  NS.need = (NS.need || nestNeed()) - 1;
  if (NS.need > 0) {
    save();
    nestPlay([["poked", 220]]);
    if (nestOwned() && secureRandomInt(3) === 0) nestSpawn(true);
    return;
  }
  // 👀 the head peeks out
  NS.need = nestNeed(); NS.peeks = (NS.peeks || 0) + 1;
  const first = !nestOwned();
  if (first) { NS.owned = true; NS.at = now; NS.name = NS.name || "Byte"; }
  save();
  nestPlay([["poked", 200], ["peek-1", 260], ["peek-2", 300], ["peek-3", 2600], ["retreat", 500]]);
  if (first) setTimeout(nestFound, 1100);
  else if (secureRandomInt(2) === 0) setTimeout(() => nestSpawn(true), 700);
});

function nestFound() {
  nestTagPaint();
  showModal(`<div class="nestFound"><img class="nestFoundPic" src="${nestSrc("portrait")}" alt="">
    <h2>🕷️ You found the Nano Spider Nest!</h2>
    <p>Something has been living in the casino walls all along. Meet <b data-noi18n>${escapeHtml(nestName())}</b>, a nano spider with a very tidy mind. It's your pet now.</p>
    <ul class="petDoes">
      <li>🧾 Pays your tax bills as soon as you have the money.</li>
      <li>🏅 Accepts your Nobel Prizes for you.</li>
      <li>🕷️ Adds <b>Auto-play</b> to Plinko and Gene Cascade, and <b>Auto-rebet</b> to Roulette.</li>
    </ul>
    <p class="muted">Rename it or let it rest on the 🐾 Pets page. You can still poke the nest… but not while the head is out.</p>
    <button class="btn big" data-modal="close">Welcome home!</button></div>`);
  $("modalBox").classList.add("gold");
  if (typeof checkAchievements === "function") checkAchievements();
  if (typeof render === "function") render();
}

// ⤵️ put the nest into the lobby after every lobby redraw
const casLobbyHtml0 = casLobbyHtml;
casLobbyHtml = function () {
  const h = casLobbyHtml0();
  if (!nestAvail()) return h;
  return h.replace("<h2>Choose a game</h2>", `<div class="casLobbyTop"><h2>Choose a game</h2><span id="nestMount"></span></div>`);
};
const renderCasino0 = renderCasino;
renderCasino = function () {
  renderCasino0.apply(this, arguments);
  const m = $("nestMount");
  if (m) { nestPreload(); nestTagPaint(); if (!nestBusy) nestShow(nestRestFrame()); m.replaceWith(nestEl); }
};

// 🩹 the lobby may have been drawn before this file loaded (at start-up), or by a path that skipped the wrapper:
// whenever the lobby is on screen without the nest, put it back
function nestEnsure() {
  if (currentGame || nestEl.isConnected || !nestAvail() || state.view !== "casino" || $("casinoView").hidden) return;
  const h = $("casinoGame") && $("casinoGame").querySelector("h2");
  if (!h || h.closest(".casLobbyTop")) return;
  const top = document.createElement("div"); top.className = "casLobbyTop";
  h.replaceWith(top); top.appendChild(h);
  nestPreload(); nestTagPaint(); if (!nestBusy) nestShow(nestRestFrame()); top.appendChild(nestEl);
}
nestEnsure();
setInterval(nestEnsure, 1000);
const showView0n = showView;
showView = function () { const r = showView0n.apply(this, arguments); nestEnsure(); return r; };

/* ----- 🕷️ nano spiders running around the Casino ----- */
const nestLayer = document.createElement("div");
nestLayer.id = "nestSpiders"; nestLayer.setAttribute("aria-hidden", "true");
document.body.appendChild(nestLayer);
const nestCalm = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const nestCasinoShown = () => state.view === "casino" && !$("casinoView").hidden && !document.hidden;
let nestRunning = 0;
function nestSpawn(fromNest = false) {
  if (!nestOwned() || NS.off || !nestCasinoShown() || nestCalm() || nestRunning >= 4) return;
  nestPreload();
  const W = innerWidth, H = innerHeight, size = W < 600 ? 26 : 34;
  const edge = () => { const s = secureRandomInt(4), r = Math.random();
    return s === 0 ? [-size, r * H] : s === 1 ? [W + size, r * H] : s === 2 ? [r * W, -size] : [r * W, H + size]; };
  const nr = nestEl.isConnected ? nestEl.getBoundingClientRect() : null;
  const nestPt = nr && nr.bottom > 0 && nr.top < H ? [nr.left + nr.width * 0.5, nr.top + nr.height * 0.62] : null;
  let a, b, carry = false;
  if (nestPt && (fromNest || secureRandomInt(2) === 0)) {
    if (fromNest || secureRandomInt(2) === 0) { a = nestPt; b = edge(); }     // out of the nest
    else { a = edge(); b = nestPt; carry = secureRandomInt(2) === 0; }         // home, sometimes with a chip
  } else { a = edge(); b = edge(); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < W * 0.5) b = [W - a[0], H - a[1]]; }
  const dx = b[0] - a[0], dy = b[1] - a[1], dist = Math.hypot(dx, dy), ms = dist / (W < 600 ? 230 : 300) * 1000;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  const im = document.createElement("img");
  im.className = "nestSpider"; im.alt = ""; im.style.width = im.style.height = size + "px";
  const set = carry ? "carry" : "run";
  nestLayer.appendChild(im); nestRunning++;
  const t0 = performance.now();
  // little wiggle so they don't run on rails
  const wob = (Math.random() - 0.5) * 0.9, nx = -dy / (dist || 1), ny = dx / (dist || 1);
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), side = Math.sin(k * Math.PI) * wob * 60;
    const x = a[0] + dx * k + nx * side, y = a[1] + dy * k + ny * side;
    im.src = nestSrc(`spider-${set}-${1 + (Math.floor((now - t0) / 70) % 4)}`);
    im.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${ang}deg)`;
    if (k < 1 && nestCasinoShown()) requestAnimationFrame(step);
    else { im.remove(); nestRunning--; }
  };
  requestAnimationFrame(step);
}
// every 30–90 seconds while you're in the Casino
(function nestTimer() {
  setTimeout(() => { if (nestOwned() && nestCasinoShown()) { nestSpawn(); if (secureRandomInt(3) === 0) setTimeout(() => nestSpawn(), 600 + secureRandomInt(900)); } nestTimer(); },
    30000 + secureRandomInt(60000));
})();

/* ----- 🧾 taxes and 🏅 Nobel Prizes ----- */
function nestPayTaxes() {
  if (!nestOn() || state.gameOver) return;
  const bills = [...state.taxDebts].sort((a, b) => a.timeLeft - b.timeLeft);
  for (const d of bills) {
    if (state.money < d.amount) continue;
    state.money -= d.amount;
    if (typeof taxRefund === "function") taxRefund(d.amount);
    state.taxDebts = state.taxDebts.filter(x => x !== d);
    state.stats.taxPaid = (state.stats.taxPaid || 0) + 1;
    NS.taxN = (NS.taxN || 0) + 1; NS.taxSum = (NS.taxSum || 0) + d.amount;
    if (state.pendingTaxId === d.id) { state.pendingTaxId = null; hideModal(); }   // the "time is up" pop-up was open
    showNotice(`🕷️ ${nestName()} paid a tax bill: ${fmt(d.amount)}.`);
    nestHappy();
  }
  if (typeof updateDebt === "function") updateDebt();
}
const taxTick0 = taxTick;
taxTick = function () { nestPayTaxes(); taxTick0.apply(this, arguments); nestPayTaxes(); };

function nestNobel() {
  const lab = sci().lab;
  if (!nestOn() || !lab || !lab.pending) return false;
  lab.pending = null;
  lab.prizes = (lab.prizes || 0) + 1;
  state.stats.nobels = (state.stats.nobels || 0) + 1;
  state.money += LAB_REWARD;
  NS.nobels = (NS.nobels || 0) + 1;
  if (!$("modal").hidden && $("modalBox").querySelector("[data-nobel]")) hideModal();
  updateCounter(); save();
  showNotice(`🏅 ${nestName()} accepted a Nobel Prize for you: +${fmt(LAB_REWARD)}!`);
  nestHappy();
  return true;
}
const showNobel0 = showNobel;
showNobel = function () { if (nestNobel()) return; showNobel0.apply(this, arguments); };
setInterval(nestNobel, 2000);   // a prize that was already waiting (e.g. after a reload)

/* =====================================================================
   🕷️ AUTO-PLAY: Plinko, Gene Cascade (slots) and Roulette (auto-rebet)
   ===================================================================== */
const NEST_COUNTS = { plinko: [10, 25, 50, 100, 200], gc: [10, 25, 50, 100, 200], roulette: [10, 25, 50, 100] };
const NEST_GAME_NAME = { plinko: "Plinko", gc: "Gene Cascade", roulette: "Roulette" };
NS.pick = NS.pick || { plinko: 50, gc: 50, roulette: 25 };
let NA = null;   // the run: { game, table, n, done, bet, back, stop, reason }
const nestKind = (id = currentGame) => PLINKO_TABLES[id] ? "plinko" : (typeof GC_TABLES !== "undefined" && GC_TABLES[id]) ? "gc" : ROULETTE_TABLES[id] ? "roulette" : null;
const nestAutoOn = () => !!NA;
const nestVisible = () => nestCasinoShown();

// 💰 count only the bets and returns of the auto-played table
const casinoRecord0 = casinoRecord;
casinoRecord = function (w, r) { if (NA && currentGame === NA.table) { NA.bet += w; NA.back += r; } return casinoRecord0.apply(this, arguments); };

function nestAutoHtml(kind) {
  if (!nestOn()) return "";
  const rb = kind === "roulette", pic = rb ? "btn-rebet" : "btn-auto";
  if (NA && NA.table === currentGame) {
    const net = NA.back - NA.bet;
    return `<div class="nestAuto run"><img class="nestAutoSp" src="${nestSrc("spider-run-1")}" alt="">
      <span class="nestAutoTxt"><b>${rb ? "Auto-rebet" : "Auto-play"}: <span data-noi18n>${NA.done} / ${NA.n}</span></b>
        <small>${NA.bet ? `${net >= 0 ? "+" : "−"}${fmt(Math.abs(net))} so far` : "Starting…"}</small></span>
      <button class="nestAutoBtn stop" data-nestauto="stop"><img src="${nestSrc("btn-stop")}" alt=""><span>Stop</span></button></div>`;
  }
  const can = rb ? Object.keys(roulette.lastBets || {}).length > 0 : true;
  const opts = NEST_COUNTS[kind].map(n => `<option value="${n}" ${NS.pick[kind] === n ? "selected" : ""}>${n}</option>`).join("");
  const unit = kind === "plinko" ? "balls" : "spins";
  const what = kind === "plinko" ? `one ball at a time at ${fmt(plinko.bet)}` : kind === "gc" ? `at ${fmt(state.gc[currentGame].bet)} a spin` : can ? `your last bets (${fmt(Object.values(roulette.lastBets).reduce((a, b) => a + b, 0))} a spin)` : "";
  return `<div class="nestAuto"><button class="nestAutoBtn" data-nestauto="start" ${can ? "" : "disabled"}><img src="${nestSrc(pic)}" alt=""><span>${rb ? "Auto-rebet" : "Auto-play"}</span></button>
    <label class="nestAutoN"><select data-nestauto-n="${kind}">${opts}</select> ${unit}</label>
    <small class="muted nestAutoWhat">${can ? `🕷️ <span data-noi18n>${escapeHtml(nestName())}</span> plays ${what}` : "🕷️ Spin once first: it repeats your last bets."}</small></div>`;
}
// keep the bar fresh without redrawing the table
function nestAutoPaint() {
  document.querySelectorAll("#casinoGame .nestAuto").forEach(el => { const k = nestKind(); if (k) el.outerHTML = nestAutoHtml(k); });
}
// ⤵️ the bar goes under each game's buttons
const renderPlinkoControls0 = renderPlinkoControls;
renderPlinkoControls = function () {
  renderPlinkoControls0.apply(this, arguments);
  const box = $("plinkoControls"); if (box && isPlinko() && nestOn()) box.insertAdjacentHTML("beforeend", nestAutoHtml("plinko"));
};
const renderGeneCascade0 = renderGeneCascade;
renderGeneCascade = function () {
  renderGeneCascade0.apply(this, arguments);
  const a = document.querySelector("#casinoGame .gcActions"); if (a && nestOn()) a.insertAdjacentHTML("afterend", nestAutoHtml("gc"));
};
const renderRoulette0 = renderRoulette;
renderRoulette = function () {
  renderRoulette0.apply(this, arguments);
  const a = document.querySelector("#casinoGame .bjActions"); if (a && nestOn()) a.insertAdjacentHTML("afterend", nestAutoHtml("roulette"));
};

document.addEventListener("change", (e) => {
  const s = e.target.closest("[data-nestauto-n]"); if (!s) return;
  NS.pick[s.dataset.nestautoN] = Number(s.value); save();
});
// ⛔ while it runs: no hand play, no table switching
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-nestauto]");
  if (b) { e.preventDefault(); if (b.dataset.nestauto === "stop") { if (NA) { NA.stop = true; NA.reason = NA.reason || "stopped"; } } else nestAutoStart(); return; }
  if (!NA) return;
  const block = e.target.closest("#casinoGame [data-plinko], #casinoGame [data-plinkobet], #casinoGame [data-gc='spin'], #casinoGame [data-gc='buy'], #casinoGame [data-gcbet], #casinoGame [data-bet], #casinoGame [data-chip], #casinoGame [data-freechip], #casinoGame #spin, #casinoGame #rebet, #casinoGame #clearBets, #casinoGame #undoBet, #casinoGame [data-back], #casinoGame [data-game], [data-castier]");
  if (block) { e.preventDefault(); e.stopImmediatePropagation(); showNotice("🕷️ Auto-play is running. Stop it first."); }
}, true);
const casCanLeave0 = casCanLeave;
casCanLeave = function () { return !NA && casCanLeave0.apply(this, arguments); };

function nestAutoStart() {
  const kind = nestKind(); if (!kind || NA || !nestOn() || isPaused()) return;
  const id = currentGame, n = NS.pick[kind] || NEST_COUNTS[kind][0];
  if (kind === "plinko" && plinko.balls.length) return showNotice("🔻 Wait for the balls in the air to land first.");
  if (kind === "gc" && (gcBusy || state.gc[id].pending)) return;
  if (kind === "roulette") {
    if (roulette.spinning || !Object.keys(roulette.lastBets || {}).length) return;
    if (totalBets() > 0) { refundTo(id, totalBets() - freeReturn(id)); setBets(roulette, {}); }   // chips you placed by hand go back
  }
  NA = { game: kind, table: id, n, done: 0, bet: 0, back: 0, stop: false, reason: null, t0: Date.now() };
  nestAutoPaint();
  nestAutoLoop().catch(err => { console.error(err); nestAutoEnd("error"); });
}

async function nestAutoLoop() {
  const run = NA, id = run.table;
  const live = () => NA === run && !run.stop && nestOn() && currentGame === id;
  while (live() && run.done < run.n) {
    if (isPaused()) { await nestWait(500); continue; }
    if (run.game === "plinko") {
      if (plinko.balls.length >= PLINKO_MAX_BALLS) { await nestWait(120); continue; }
      if (purse(id) < plinko.bet) { run.reason = "money"; break; }
      const keep = plinko.count; plinko.count = 1;
      plinkoDrop(); plinko.count = keep;
      run.done++; NS.auto.plinko++;
      await nestWait(nestVisible() ? 220 : 140);
    } else if (run.game === "gc") {
      const st = state.gc[id];
      if (!gcUnlocked()) { run.reason = "stopped"; break; }
      if (gcBusy || st.pending) { await nestWait(150); continue; }
      if (state.casinoChips < st.bet) { run.reason = "money"; break; }
      const p = gcSpin();
      if (!nestVisible()) gcSkip = true;   // nobody is watching: skip the falling animation
      await p;
      if (st.pending) gcSettle(id, false);
      run.done++; NS.auto.gc++;
      await nestWait(nestVisible() ? 500 : 60);
    } else {
      const t = ROULETTE_TABLES[id];
      if (t.spinning) { await nestWait(200); continue; }
      const last = { ...t.lastBets }, need = Object.values(last).reduce((a, b) => a + b, 0);
      if (!need) { run.reason = "stopped"; break; }
      if (state.casinoChips < need) { run.reason = "money"; break; }
      roulette = t;
      state.casinoChips -= need;
      setBets(t, last);
      spinRoulette(!nestVisible());
      while (t.spinning) await nestWait(150);
      run.done++; NS.auto.roulette++;
      await nestWait(nestVisible() ? 900 : 80);
    }
    save(); nestAutoPaint();
    if (typeof checkAchievements === "function" && run.done % 10 === 0) checkAchievements();
  }
  if (!run.reason) run.reason = run.done >= run.n ? "done" : !nestOn() ? "rest" : currentGame !== id ? "left" : "stopped";
  // 🔻 let the last balls land before the summary
  if (run.game === "plinko") { let guard = 0; while (plinko.balls.length && guard++ < 300) await nestWait(100); }
  nestAutoEnd(run.reason);
}

function nestAutoEnd(reason) {
  const run = NA; if (!run) return;
  NA = null;
  const net = run.back - run.bet, rb = run.game === "roulette";
  const why = reason === "done" ? `All ${run.n} ${run.game === "plinko" ? "balls" : "spins"} played.`
    : reason === "money" ? "Stopped early: not enough money for the next bet."
    : reason === "rest" ? `Stopped: ${nestName()} went to rest.`
    : reason === "error" ? "Stopped because something went wrong." : "Stopped.";
  save(); render(); if (typeof checkAchievements === "function") checkAchievements();
  if (currentGame === run.table) { const k = nestKind(); if (k === "plinko") renderPlinkoControls(); else renderCasino(); }
  showModal(`<div class="nestEnd"><img class="nestEndPic" src="${nestSrc(net >= 0 ? "btn-auto" : "btn-stop")}" alt="">
    <h2>🕷️ ${rb ? "Auto-rebet" : "Auto-play"} finished</h2>
    <p class="muted">${NEST_GAME_NAME[run.game]} · ${why}</p>
    <table class="wikiTable nestEndTbl">
      <tr><td>${run.game === "plinko" ? "Balls dropped" : "Spins played"}</td><td><b>${run.done.toLocaleString()}</b></td></tr>
      <tr><td>Total bet</td><td><b>${fmt(run.bet)}</b></td></tr>
      <tr><td>Paid back (with cashback)</td><td><b>${fmt(run.back)}</b></td></tr>
      <tr class="${net >= 0 ? "up" : "down"}"><td>${net >= 0 ? "Profit" : "Loss"}</td><td><b>${net >= 0 ? "+" : "−"}${fmt(Math.abs(net))}</b></td></tr>
    </table>
    <button class="btn big" data-modal="close">OK</button></div>`);
}

// 🎡 Roulette: a quick spin (no wheel animation) when nobody is watching
const spinRoulette0 = spinRoulette;
spinRoulette = function (fast = false) {
  if (!fast) return spinRoulette0.apply(this, arguments);
  const table = roulette, result = secureRandomInt(37);
  table.spinning = true;
  table.lastBets = { ...table.bets };
  freeLast[table.id] = [...freeTbl(table.id).placed];
  state.rouletteSpin = { id: table.id, result };
  save();
  setTimeout(() => rouletteSettle(table, result), 500);
};

// 🔴 the run stops by itself if the pet is turned off
setInterval(() => { if (NA && !nestOn()) { NA.stop = true; NA.reason = "rest"; } }, 1000);

/* ----- 🐾 Pets page: name change ----- */
document.addEventListener("change", (e) => {
  if (e.target.id !== "nestName" || !nestOwned()) return;
  NS.name = petCleanName(e.target.value) || "Byte"; e.target.value = NS.name; save(); nestTagPaint();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest('[data-nest="toggle"]'); if (!b || !nestOwned()) return;
  NS.off = !NS.off; save(); nestShow(nestRestFrame());
  if (typeof renderPetPage === "function") renderPetPage();
});
function nestStatus() {
  if (NS.off) return `💤 <b>Resting.</b> It doesn't pay taxes, accept prizes or auto-play.`;
  if (NA) return `🕷️ <b>${NA.game === "roulette" ? "Auto-rebetting" : "Auto-playing"} ${NEST_GAME_NAME[NA.game]}:</b> ${NA.done} / ${NA.n}`;
  if (state.taxDebts.length) return `🧾 <b>Waiting to pay a tax bill</b> (${fmt(totalDebt())}) as soon as you have the money.`;
  return `👀 <b>Watching the casino.</b> Ready to pay taxes, accept prizes and auto-play.`;
}
function nestStats() {
  const a = NS.auto || {};
  return `<span><img class="ico pti" src="${nestSrc("ico-tax")}" alt=""> Taxes paid: <b>${(NS.taxN || 0).toLocaleString()}</b> (${fmt(NS.taxSum || 0)})</span>
    <span><img class="ico pti" src="${nestSrc("ico-nobel")}" alt=""> Nobel Prizes: <b>${(NS.nobels || 0).toLocaleString()}</b></span>
    <span>🔻 Plinko: <b>${(a.plinko || 0).toLocaleString()}</b></span><span>🧬 Slots: <b>${(a.gc || 0).toLocaleString()}</b></span><span>🎡 Roulette: <b>${(a.roulette || 0).toLocaleString()}</b></span>
    <span>👆 Pokes: <b>${(NS.pokes || 0).toLocaleString()}</b></span>`;
}
function nestCardHtml() {
  if (!nestOwned()) return "";
  return `<div class="card petCard" id="petCard-nest">
      <div class="petHero"><img class="petHeroPic" src="${nestSrc("portrait")}" alt="">
        <div class="petHeroInfo"><h2 class="petNameH">${petNameHtml("nest", nestName())}</h2>
          <div class="muted">Your nano spider${NS.at ? ` · together since ${new Date(NS.at).toLocaleDateString()}` : ""}</div>
          <div class="petStatus"><span data-pv="nStatus">${nestStatus()}</span><button class="btn small" data-petvisit="nest">Go see it →</button></div>
          <div class="petStats" data-pv="nStats">${nestStats()}</div></div></div>
      ${petSwitchRow('data-nest="toggle"', !NS.off, "Lives in the 🎰 Casino lobby: pays taxes, accepts Nobel Prizes and auto-plays for you.", "Resting. No tax paying, no prizes, no auto-play.")}
      <details class="petHow"><summary>ℹ️ How it works</summary>
      <ul class="petDoes">
        <li>🧾 Pays each tax bill as soon as you have the money for it, with no pop-up and no pause.</li>
        <li>🏅 Accepts Nobel Prizes for you, with no pop-up and no pause.</li>
        <li>🔻🧬 <b>Auto-play</b> in Plinko and Gene Cascade: pick 10 to 200 games; it plays them at your current bet.</li>
        <li>🎡 <b>Auto-rebet</b> in Roulette: repeats your last bets for 10 to 100 spins.</li>
        <li>🔄 Auto-play keeps going while you're on other tabs. It stops when all games are played or you run out of money, then shows your profit or loss.</li>
        <li>🕸️ Nano spiders run around the Casino now and then. Poke the nest and the big head peeks out, but don't poke it while the head is out!</li>
      </ul></details></div>`;
}
