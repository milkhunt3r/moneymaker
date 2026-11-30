/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🃏 PLAY TOGETHER: a 7-seat blackjack table with your friends (Casino → Online casino → Play together)
   The database is the dealer (docs/supabase-bj.sql): it shuffles, deals, keeps the hole card secret,
   runs the 15-second timers and pays out. This page only shows the table and sends your decisions.
   Each round's result is collected once (bjt_settle) and added to your money here.
   ===================================================================== */
const BJT_TIERS = {
  low:   { name: "Classic table",      felt: "low",   t: BJ_TABLES.bjLow },
  high:  { name: "High rollers",       felt: "high",  t: BJ_TABLES.bjHigh },
  super: { name: "Super high rollers", felt: "super", t: BJ_TABLES.bjSuper },
};
// the 7 betting circles on each table picture, left to right: [x %, y %] (seat 1 is the dealer's left, on the right)
const BJT_SPOTS = {
  low:   [[13.9, 51.5], [24.7, 62.4], [36.9, 69.3], [50, 72.1], [63.1, 69.3], [75.3, 62.4], [86.1, 51.5]],
  high:  [[14.1, 51.2], [25.1, 62.3], [37.4, 68.3], [50, 70.8], [62.6, 68.1], [74.9, 62.3], [85.8, 51.2]],
  super: [[15.5, 58.4], [25.8, 67.1], [37.6, 72.4], [50, 74.4], [62.5, 72.3], [74.3, 66.8], [84.5, 58.1]],
};
// ⭐ Gambler XP: the same as the solo table of that game and tier (bet × its XP multiplier, 🔥 hot table bonus included)
const ptXp = (game, tier, wager) => Math.floor((wager || 0) * xpMult(game + ({ low: "Low", high: "High", super: "Super" }[tier] || "Low")));
const bjtSpot = (tier, seat) => (BJT_SPOTS[tier] || BJT_SPOTS.low)[7 - seat];
const bjtCard = (n) => ({ r: RANKS[n % 13], s: SUITS[Math.floor(n / 13) % 4] });
const bjtCv = (n) => (n % 13 === 0 ? 11 : n % 13 >= 9 ? 10 : n % 13 + 1);
function bjtVal(cards) {
  let t = 0, a = 0;
  for (const c of cards) { if (c < 0) continue; const v = bjtCv(c); t += v; if (v === 11) a++; }
  while (t > 21 && a) { t -= 10; a--; }
  return { t, soft: a > 0 };
}

if (!state.bjt || typeof state.bjt !== "object") state.bjt = { rounds: 0, won: 0, lost: 0, bjs: 0 };
const BJT = { t: null, tier: ["low", "high", "super"].includes(state.bjtTier) ? state.bjtTier : "low", chip: {}, invites: [], busy: false, err: "", off: false,
  pend: {}, sendT: {}, last: {}, land: new Map(), lastLand: 0, sig: "", tKey: "", tEnd: 0, ticking: false, pendAt: 0, shownInvite: null, seen: new Set(), settled: new Set() };
const bjtOn = () => typeof duOn === "function" && duOn();
const bjtVisible = () => state.view === "casino" && state.casinoPage === "online" && state.ocTab === "together" && !document.hidden;
function bjtErr(e) {
  const m = (e && e.message) || "";
  const map = { not_friends: "You can only invite your friends.", offline: "Your friend isn't online right now.", opp_busy: "Your friend is already at a table.",
    already: "You already invited this friend.", full: "The table is full (7 players).", no_money: "You don't have enough money for this.",
    bad_bet: "That bet is outside this table's limits.", max_seats: "You can take up to 3 seats.", taken: "Someone else took that seat.",
    not_now: "You can't do that right now.", busy_duel: "Finish your duel first.", busy: "You're already at a table.",
    expired: "This invite has expired.", gone: "This table is closed.", not_at_table: "You're not at this table any more." };
  for (const k in map) if (m.includes(k)) return map[k];
  if (e && (e.code === "PGRST202" || e.code === "42883" || e.code === "42P01")) return "The online casino isn't switched on yet. Please try again later.";
  return "Something went wrong. Please try again.";
}

/* ----- 🔄 talking to the dealer ----- */
async function bjtPending() {
  if (!bjtOn()) return;
  BJT.pendAt = Date.now();
  let p;
  try { p = await duRpc("bjt_pending"); BJT.off = false; }
  catch (e) { if (/switched on/.test(bjtErr(e))) { BJT.off = true; if (bjtVisible()) renderBjt(); } return; }
  for (const r of p.results || []) bjtSettle(r.id);
  BJT.invites = p.invites || [];
  if (p.table && (!BJT.t || BJT.t.id !== p.table.id)) bjtJoined(p.table);
  else if (!p.table && BJT.t && !BJT.busy) { BJT.t = null; }
  bjtShowInvite();
  const dot = $("ocDot"); if (dot) dot.hidden = !ptInvites().length || ptAtTable();
  if (bjtVisible()) renderBjt();
}
function bjtJoined(v) {   // you opened a table, accepted an invite, or came back to your table
  BJT.t = null; BJT.land.clear(); BJT.seen.clear(); BJT.pend = {};
  bjtUpdate(v);
  bjtLoop();
}
async function bjtLoop() {   // once a second at the table: "still here" + timers + the latest table
  if (BJT.ticking) return;
  BJT.ticking = true;
  while (BJT.t) {
    try { bjtUpdate(await duRpc("bjt_tick", { p_tid: BJT.t.id })); }
    catch (e) { if (/not_at_table/.test((e && e.message) || "")) { BJT.t = null; if (bjtVisible()) renderBjt(); } else console.warn("Table tick failed:", e); }
    await new Promise(r => setTimeout(r, 1000));
  }
  BJT.ticking = false;
}
// 🃏 when each new card lands on the table (cards that appear together are dealt one after another, like a real dealer)
function bjtLandTimes(v) {
  const now = Date.now(), fresh = [];
  const dl = v.dealer || [];
  const order = [];   // [key, card, kind]
  const seats = (v.seats || []).filter(s => s.hands && s.hands.length);
  const initial = dl.length >= 2 && !BJT.seen.has(`${v.round}|d|0|${dl[0]}`);
  if (initial) {   // the deal: one card to each seat in order, then the dealer, twice
    for (let i = 0; i < 2; i++) {
      for (const s of seats) { const hd = s.hands[0]; if (hd && hd.cards[i] != null && !hd.split) order.push([`${v.round}|${s.seat}|0|${i}|${hd.cards[i]}`, "deal"]); }
      order.push([`${v.round}|d|${i}|${dl[i]}`, "deal"]);
    }
  }
  for (const s of seats) for (const hd of s.hands) hd.cards.forEach((c, i) => order.push([`${v.round}|${s.seat}|${hd.h}|${i}|${c}`, "deal"]));
  dl.forEach((c, i) => order.push([`${v.round}|d|${i}|${c}`, i === 1 && BJT.seen.has(`${v.round}|d|1|-1`) && c >= 0 ? "flip" : i >= 2 ? "draw" : "deal"]));
  let at = Math.max(now, BJT.lastLand);
  for (const [k, kind] of order) {
    if (BJT.seen.has(k)) continue;
    BJT.seen.add(k);
    if (!BJT.started) { BJT.land.set(k, { at: 0, kind }); continue; }   // (the table as it was when you arrived: no animation)
    at += kind === "draw" ? 800 : kind === "flip" ? 500 : 300;
    BJT.land.set(k, { at, kind }); fresh.push(k);
  }
  BJT.started = true;
  if (fresh.length) BJT.lastLand = at;
}
function bjtUpdate(v) {
  if (!v) return;
  const old = BJT.t;
  if (old && old.id === v.id && old.round !== v.round) { BJT.land.clear(); BJT.seen.clear(); BJT.lastLand = 0; }
  if (old && old.id === v.id && old.phase === "bet" && v.phase !== "bet") {   // 🔁 remember your bets for "Repeat bets"
    const me = v.me, last = {};
    for (const s of v.seats || []) if (s.user === me && s.bet > 0) last[s.seat] = s.bet;
    if (Object.keys(last).length) { BJT.last = last; state.bjtLast = { tier: v.tier, bets: last }; }
    BJT.pend = {};
  }
  if (old && old.phase !== "done" && v.phase === "done") {
    setTimeout(bjtPending, 1500);   // 💰 collect this round's result
    ptCountRound(state.bjt, v, v.seats.some(s => s.user === v.me && (s.hands || []).length));
  }
  if (v.phase === "done") { const n = bjtMyResult(v); if (n != null) BJT.lastRes = { round: v.round, net: n }; }
  if (v.status === "closed") { BJT.t = null; if (bjtVisible()) renderBjt(); return; }
  bjtLandTimes(v);
  BJT.t = v;
  const tk = `${v.phase}|${v.round}|${v.turn_seat}|${v.turn_h}`, end = v.secs_left == null ? 0 : Date.now() + v.secs_left * 1000;
  if (tk !== BJT.tKey || Math.abs(end - BJT.tEnd) > 1500) { BJT.tKey = tk; BJT.tEnd = end; }
  if (bjtVisible()) renderBjt();
}
async function bjtSettle(id) {   // collect one round's result once
  if (BJT.settled.has(id)) return;
  BJT.settled.add(id);
  try {
    const r = await duRpc("bjt_settle", { p_id: id });
    if (!r || typeof r.net !== "number") return;
    const st = state.bjt;
    if (r.net > 0) { state.money += r.net; st.won += r.net; }
    else if (r.net < 0) { const lose = Math.min(-r.net, Math.max(0, state.money)); state.money -= lose; st.lost += lose; }
    st.rounds++;
    const xp = ptXp("bj", r.tier, r.wager);
    if (xp > 0 && typeof addXpRaw === "function") addXpRaw(xp);
    updateCounter(); save(); flushSave();
    if (!bjtVisible() || !BJT.t) showNotice(r.net > 0 ? `🃏 Blackjack table: you won +${fmt(r.net)}!` : r.net < 0 ? `🃏 Blackjack table: you lost −${fmt(-r.net)}.` : "🃏 Blackjack table: you broke even.");
    if (typeof checkAchievements === "function") checkAchievements();
  } catch (e) { BJT.settled.delete(id); console.warn("Table settle failed:", e); }
}
async function bjtDo(fn, args, after) {
  if (BJT.busy) return;
  BJT.busy = true; BJT.err = ""; if (bjtVisible()) renderBjt();
  try { const r = await duRpc(fn, args); if (after) after(r); }
  catch (e) { console.warn("Table:", e); BJT.err = bjtErr(e); }
  BJT.busy = false;
  if (bjtVisible()) renderBjt();
}
// 💰 a bet on one of your seats (sent a moment after your last tap, so several chips go together)
function bjtAddChip(seat, amount) {
  const v = BJT.t; if (!v || v.phase !== "bet") return;
  const s = v.seats.find(x => x.seat === seat); if (!s || s.user !== v.me) return;
  const tier = BJT_TIERS[v.tier].t, cur = BJT.pend[seat] ?? s.bet;
  let next = amount === 0 ? 0 : Math.min(tier.max, cur + amount);
  const others = v.seats.filter(x => x.user === v.me && x.seat !== seat).reduce((a, x) => a + (BJT.pend[x.seat] ?? x.bet), 0);
  if (next > 0 && others + next > state.money) { BJT.err = "You don't have enough money for this."; return renderBjt(); }
  if (next > 0 && next < tier.min) next = tier.min;
  BJT.err = ""; BJT.pend[seat] = next; renderBjt();
  clearTimeout(BJT.sendT[seat]);
  BJT.sendT[seat] = setTimeout(() => bjtSendBet(seat), 400);
}
async function bjtSendBet(seat) {
  const v = BJT.t; if (!v || !(seat in BJT.pend)) return;
  const amt = BJT.pend[seat];
  if (typeof profPushStats === "function") await profPushStats();   // the dealer checks the money on your profile
  try { const r = await duRpc("bjt_bet", { p_tid: v.id, p_seat: seat, p_bet: amt }); if (BJT.pend[seat] === amt) delete BJT.pend[seat]; bjtUpdate(r); }
  catch (e) { delete BJT.pend[seat]; BJT.err = bjtErr(e); renderBjt(); }
}

/* ----- 📨 an invite for you (pop-up anywhere in the game) ----- */
// 🏆 a round you played with friends at the table (for the achievements): 2+ players, and 3 = you and 2 friends
function ptCountRound(st, v, played) {
  const n = (v.members || []).length;
  if (!played || n < 2) return;
  st.withFr = (st.withFr || 0) + 1;
  if (n >= 3) state.stats.ptTrio = true;
  save();
  if (typeof checkAchievements === "function") checkAchievements();
}
const ptInvites = () => [...BJT.invites.map(i => ({ ...i, game: "bj" })), ...(typeof UTHM === "object" ? UTHM.invites : [])];   // 🃏 blackjack and 🤠 Hold'em invites
const ptAtTable = () => !!(BJT.t || (typeof UTHM === "object" && UTHM.t));
const PT_GAME = { bj: { name: "Blackjack", ico: "assets/duel/ico-bjm.webp", pic: "bjm/bjm" }, uth: { name: "Ultimate Texas Hold'em", ico: "assets/duel/ico-uthm.webp", pic: "uthm/uthm" } };
function bjtShowInvite() {
  const all = ptInvites();
  if (BJT.shownInvite && !all.some(i => `${i.game}${i.id}` === BJT.shownInvite)) {
    if (!$("modal").hidden && $("modalBox").querySelector("[data-bjt-inv]")) hideModal();
    BJT.shownInvite = null;
  }
  if (BJT.shownInvite || !all.length || ptAtTable() || (typeof DU === "object" && DU.cur) || !$("modal").hidden) return;
  const i = all[0], T = BJT_TIERS[i.tier] || BJT_TIERS.low, G = PT_GAME[i.game];
  BJT.shownInvite = `${i.game}${i.id}`;
  showModal(`<div class="duInvite" data-bjt-inv="${i.id}"><img class="duInvIco" src="${G.ico}" alt="">
    <h2>${i.game === "uth" ? "Join my Hold'em table!" : "Join my blackjack table!"}</h2>
    <div class="duInvWho">${profAvatarImg(i.avatar, "frAv")}<b data-noi18n>${escapeHtml(i.nick || "?")}</b></div>
    <p>${i.game === "uth" ? "invites you to Ultimate Texas Hold'em" : "invites you to blackjack"}: <b>${T.name}</b> (bets ${fmt(T.t.min)} – ${fmt(T.t.max)}).</p>
    <p class="muted">${i.players === 1 ? "1 player is at the table." : `${i.players} players are at the table.`} Everyone plays against the dealer.</p>
    <p class="muted">Expires in <b id="bjtInvT">${Math.ceil(i.secs_left || 0)}</b> s</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-bjt="decline" data-g="${i.game}" data-id="${i.id}">Decline</button>
      <button class="btn big" data-bjt="accept" data-g="${i.game}" data-id="${i.id}"><img class="ico" src="${G.ico}" alt="">Join the table</button></div></div>`);
  const until = Date.now() + (i.secs_left || 0) * 1000;
  const t = setInterval(() => { const el = $("bjtInvT"); if (!el) return clearInterval(t); const s = Math.max(0, Math.ceil((until - Date.now()) / 1000)); el.textContent = s;
    if (!s) { clearInterval(t); hideModal(); BJT.shownInvite = null; } }, 500);
}

/* ----- 🖼️ the page ----- */
function bjtLobbyHtml() {
  const game = state.ptGame === "uth" ? "uth" : "bj", st = game === "uth" ? state.uthm : state.bjt, G = PT_GAME[game];
  const games = Object.entries(PT_GAME).map(([k, g]) => `<button class="duGame ${game === k ? "on" : ""}" data-bjt="game" data-k="${k}"><img src="${g.ico}" alt=""><b>${g.name}</b>
    <span>${k === "uth" ? "5 seats · up to 3 players, 1 or 2 seats each. Check or bet in seat order; Ante, Blind and Trips like the solo table." : "7 seats · 1 to 3 seats each. Hit, stand, double, split, insurance and surrender."}</span></button>`).join("");
  const tiers = Object.entries(BJT_TIERS).map(([k, T]) => `<button class="bjtTier ${BJT.tier === k ? "on" : ""}" data-bjt="tier" data-k="${k}">
      <img src="assets/${G.pic}-table-${T.felt}.webp" alt=""><b>${T.name}</b><span>${game === "uth" ? "Ante" : "Bets"} ${fmt(T.t.min)} – ${fmt(T.t.max)}</span></button>`).join("");
  const inv = ptInvites().map(i => { const T = BJT_TIERS[i.tier] || BJT_TIERS.low; return `<div class="frRow"><span class="frWho">${profAvatarImg(i.avatar, "frAv")}<span class="frName" data-noi18n>${escapeHtml(i.nick || "?")}</span><span class="frMini"><img class="ico" src="${PT_GAME[i.game].ico}" alt="">${T.name}</span></span>
    <span class="frBtns"><button class="btn ghost small" data-bjt="decline" data-g="${i.game}" data-id="${i.id}">Decline</button><button class="btn small" data-bjt="accept" data-g="${i.game}" data-id="${i.id}">Join</button></span></div>`; }).join("");
  const T = BJT_TIERS[BJT.tier], need = game === "uth" ? T.t.min * 2 : T.t.min, can = state.money >= need;
  return `${inv ? `<div class="card"><h3 style="margin-top:0" class="icoH"><img class="ico" src="assets/duel/ico-bjm.webp" alt="">Invites for you</h3><div class="frList">${inv}</div></div>` : ""}
    <div class="card bjtIntro"><img src="${G.ico}" alt=""><div><h3 style="margin:0 0 4px">${game === "uth" ? "Hold'em with friends" : "Blackjack with friends"}</h3>
      <div class="muted">${game === "uth" ? "A real 5-seat Ultimate Texas Hold'em table: everyone plays against the dealer. Open a table, invite up to 2 friends and take 1 or 2 seats each. 30 seconds to bet, then decisions go in seat order, 15 seconds each. Same rules and pay tables as the solo table."
        : "A real 7-seat table: everyone plays against the dealer. Open a table, invite your friends and take 1 to 3 seats each. Decisions go in seat order, 15 seconds each. Blackjack pays 3:2, insurance 2:1, with doubles, splits and surrender."}</div></div></div>
    <div class="card"><h3 style="margin-top:0">1. Choose a game</h3><div class="duGames ptGames">${games}</div></div>
    <div class="card"><h3 style="margin-top:0">2. Choose a table</h3><div class="bjtTiers">${tiers}</div></div>
    <div class="card"><h3 style="margin-top:0">3. Open it and invite your friends</h3>
      <button class="btn big" data-bjt="create" ${BJT.busy || UTHM.busy || !can ? "disabled" : ""}><img class="ico" src="${G.ico}" alt="">Open the table</button>
      ${can ? "" : `<p class="profErr">You need at least ${fmt(need)} for this table.</p>`}</div>
    <div class="card duStats"><span>${ico(game === "uth" ? "cas-holdem" : "cas-blackjack")}Rounds played: <b>${st.rounds}</b></span><span>${ico("money")}Won <b>${fmt(st.won)}</b> · lost <b>${fmt(st.lost)}</b></span></div>`;
}
const bjtChipImg = (tier, amt) => { const ch = BJT_TIERS[tier].t.chips; let i = 0; ch.forEach((c, k) => { if (amt >= c) i = k; }); return `assets/bjm/bjm-chip-${i + 1}.webp`; };
function bjtCardHtml(key, c, x, y, cls = "", sc = 1) {   // one card on the table at (x, y) in table-width units (cqw)
  const l = BJT.land.get(key) || { at: 0, kind: "deal" }, now = Date.now();
  const anim = l.at && now < l.at + 100 ? (l.kind === "flip" ? "flip" : "deal") : "";
  const d = anim ? `--d:${Math.round(l.at - (l.kind === "flip" ? 500 : 350) - now)}ms;` : "";
  const pos = `left:${x}cqw;top:${y}cqw;${sc !== 1 ? `--sc:${sc};` : ""}${d}`;
  if (c < 0) return `<div class="pcard back bjtC ${cls} ${anim}" style="${pos}" role="img" aria-label="Face-down card"></div>`;
  const cc = bjtCard(c);
  return `<div class="pcard face bjtC ${cls} ${anim}" style="${pos}background-image:url('${cardSrc(cc)}')" role="img" aria-label="${cardName(cc)}"></div>`;
}
const bjtLanded = (key) => { const l = BJT.land.get(key); return !l || Date.now() >= l.at; };
const bjtTotLabel = (cards) => { const v = bjtVal(cards); return v.soft && v.t < 21 ? `${v.t - 10} / ${v.t}` : String(v.t); };
const BJT_RES = { bj: "Blackjack!", win: "Win", push: "Push", lose: "Lose", bust: "Bust", sur: "Surrender" };
function bjtSeatHtml(v, s) {
  const [x, y] = bjtSpot(v.tier, s.seat), me = v.me, mine = s.user === me, phase = v.phase;
  const W = 100 / 56.28;   // table height % → cqw
  const cx = x, cy = y / W;   // circle centre in cqw
  let out = "";
  // 💰 the bet in the circle
  const bet = mine && s.seat in BJT.pend ? BJT.pend[s.seat] : s.bet;
  const hands = s.hands || [];
  const staked = hands.length ? hands.reduce((a, h) => a + h.bet, 0) : bet;
  const canBet = mine && phase === "bet";
  out += `<button class="bjtSpot ${mine ? "mine" : ""} ${canBet ? "canBet" : ""}" style="left:${cx}cqw;top:${cy}cqw" ${canBet ? `data-bjt="chip" data-seat="${s.seat}"` : "tabindex='-1'"} aria-label="Seat ${s.seat}">
    ${staked > 0 ? `<img class="bjtChipI" src="${bjtChipImg(v.tier, staked)}" alt=""><b class="bjtAmt">${fmt(staked)}</b>` : canBet ? `<span class="bjtTap">+</span>` : ""}</button>`;
  if (s.ins > 0) out += `<span class="bjtIns" style="left:${cx + 4.2}cqw;top:${cy - 3.4}cqw"><img src="${bjtChipImg(v.tier, s.ins)}" alt=""><i>Insurance</i></span>`;
  // 🃏 the hands, above the circle (split hands side by side)
  const n = hands.length, sc = n > 2 ? 0.72 : n > 1 ? 0.85 : 1, gap = 6.2 * sc;
  hands.forEach((hd, k) => {
    const hx = cx + (k - (n - 1) / 2) * gap, base = cy - 13;
    const landedCards = hd.cards.filter((c, i) => bjtLanded(`${v.round}|${s.seat}|${hd.h}|${i}|${c}`));
    hd.cards.forEach((c, i) => { out += bjtCardHtml(`${v.round}|${s.seat}|${hd.h}|${i}|${c}`, c, hx - 2.5 * sc + i * 1.7 * sc, base - i * 1.1 * sc, `seatC ${hd.dbl && i === 2 ? "dbl" : ""}`, sc); });
    const allIn = landedCards.length === hd.cards.length;
    const turn = phase === "play" && v.turn_seat === s.seat && v.turn_h === hd.h;
    if (landedCards.length) {
      const nat = !hd.split && hd.cards.length === 2 && bjtVal(hd.cards).t === 21;
      const lab = nat && allIn ? "Blackjack" : bjtTotLabel(landedCards);
      const res = phase === "done" && allIn && bjtDealerLanded(v) && hd.res ? hd.res : hd.res === "bust" && allIn ? "bust" : hd.res === "sur" ? "sur" : "";
      out += `<span class="bjtTot ${turn ? "turn" : ""} ${res ? "r-" + res : ""}" style="left:${hx}cqw;top:${base + 8.4 * sc}cqw;--sc:${sc}">${res ? (n > 1 && hd.net ? `<b>${hd.net > 0 ? "+" : "−"}${fmt(Math.abs(hd.net))}</b>` : `${BJT_RES[res]}${hd.net ? ` <b>${hd.net > 0 ? "+" : "−"}${fmt(Math.abs(hd.net))}</b>` : ""}`) : lab}</span>`;   // (split hands: just the amount, there's little room)
    }
    if (turn) out += `<img class="bjtTurn" src="assets/bjm/bjm-turn.webp" alt="" style="left:${hx}cqw;top:${base - 3.8 - 1.1 * (hd.cards.length - 1) * sc}cqw"><span class="bjtClock" style="left:${hx + 3}cqw;top:${base - 3.4 - 1.1 * (hd.cards.length - 1) * sc}cqw"><b data-bjt-t="${BJT.tEnd}"></b></span>`;
  });
  // 🙂 who sits here (on the rail), or a free seat
  const tagY = cy + 5.4;
  if (s.user) {
    const memb = (v.members || []).find(m => m.user === s.user);
    out += `<div class="bjtWho ${mine ? "mine" : ""} ${memb && memb.away ? "away" : ""}" style="left:${cx}cqw;top:${tagY}cqw">${profAvatarImg(s.avatar, "bjtAv")}<span data-noi18n>${escapeHtml(s.nick || "?")}</span>
      ${phase === "bet" && memb && memb.ready ? `<i class="bjtReady" title="Ready">✔</i>` : ""}
      ${mine && phase === "bet" ? `<button class="bjtUp" data-bjt="unsit" data-seat="${s.seat}" title="Stand up" aria-label="Stand up">✕</button>` : ""}</div>`;
  } else if (phase === "bet") {
    const myN = v.seats.filter(x => x.user === me).length;
    out += `<button class="bjtSit" style="left:${cx}cqw;top:${tagY - 0.6}cqw" data-bjt="sit" data-seat="${s.seat}" ${myN >= 3 || BJT.busy ? "disabled" : ""}><img src="assets/bjm/bjm-seat.webp" alt=""><span>Sit</span></button>`;
  }
  return out;
}
const bjtDealerLanded = (v) => (v.dealer || []).every((c, i) => bjtLanded(`${v.round}|d|${i}|${c}`));
function bjtSay(v) {   // the line in the middle of the table
  const me = v.me, mySeats = v.seats.filter(s => s.user === me);
  if (v.phase === "bet") {
    const t = v.secs_left != null ? ` <span class="bjtSec">Cards in <b data-bjt-t="${BJT.tEnd}"></b> s</span>` : "";
    return (mySeats.length ? "Place your bets" : "Take a seat to play") + t;
  }
  if (v.phase === "insure") return `Insurance? <span class="bjtSec">The dealer shows an Ace · <b data-bjt-t="${BJT.tEnd}"></b> s</span>`;
  if (v.phase === "play") {
    const s = v.seats.find(x => x.seat === v.turn_seat);
    return s && s.user === me ? "Your turn!" : `<span data-noi18n>${escapeHtml((s && s.nick) || "?")}</span>'s turn`;
  }
  if (v.phase === "done") {
    if (!bjtDealerLanded(v)) return "The dealer plays…";
    const d = bjtVal(v.dealer).t;
    return v.dealer.length === 2 && d === 21 ? "Dealer has blackjack!" : d > 21 ? `Dealer busts with ${d}!` : `Dealer has ${d}.`;
  }
  return "";
}
function bjtMyResult(v) {   // what you won or lost this round
  let net = 0, any = false;
  const dbj = v.dealer.length === 2 && bjtVal(v.dealer).t === 21;
  for (const s of v.seats) if (s.user === v.me) {
    for (const h of s.hands || []) { net += h.net || 0; any = true; }
    if (s.ins > 0) net += dbj ? 2 * s.ins : -s.ins;
  }
  return any ? net : null;
}
function bjtControlsHtml(v) {
  const me = v.me, mine = v.seats.filter(s => s.user === me), T = BJT_TIERS[v.tier].t;
  if (v.phase === "bet") {
    const memb = (v.members || []).find(m => m.user === me), ready = memb && memb.ready;
    if (!mine.length) return `<div class="bjtCtl"><p class="muted">Tap a free seat to sit down. You can take up to 3 seats.</p>
      <div class="bjtBtns"><button class="btn ghost" data-bjt="ready" ${ready ? "disabled" : ""}>${ready ? "Watching this round" : "Skip this round"}</button></div></div>`;
    const chip = BJT.chip[v.tier] || T.chips[0];
    const chips = T.chips.map((c, i) => `<button class="bjtChip ${c === chip ? "on" : ""}" data-bjt="pickchip" data-v="${c}"><img src="assets/bjm/bjm-chip-${i + 1}.webp" alt=""><b>${fmt(c)}</b></button>`).join("");
    const myBets = mine.reduce((a, s) => a + (BJT.pend[s.seat] ?? s.bet), 0);
    const last = state.bjtLast && state.bjtLast.tier === v.tier ? state.bjtLast.bets : null;
    const canRepeat = last && Object.keys(last).some(k => mine.some(s => String(s.seat) === k));
    const lr = BJT.lastRes && BJT.lastRes.round === v.round - 1 ? BJT.lastRes.net : null;
    return `<div class="bjtCtl">${lr == null ? "" : `<p class="bjtLast">${lr > 0 ? `Last round: you won <b>+${fmt(lr)}</b>` : lr < 0 ? `Last round: you lost <b>−${fmt(-lr)}</b>` : "Last round: you broke even"}</p>`}<div class="bjtChips">${chips}</div>
      <p class="muted">Choose a chip, then tap your betting circle. Bets ${fmt(T.min)} – ${fmt(T.max)} per seat.</p>
      <p class="muted">Press Ready when you're done: when everyone is ready, the cards come at once.</p>
      <div class="bjtBtns"><button class="btn ghost" data-bjt="clear" ${myBets ? "" : "disabled"}>${ico("cs-clear")}Clear bets</button>
        <button class="btn ghost" data-bjt="repeat" ${canRepeat && !myBets ? "" : "disabled"}>${ico("cs-repeat")}Repeat last bets</button>
        <button class="btn big" data-bjt="ready" ${myBets && !ready ? "" : "disabled"}>${ready ? "Waiting for the others…" : `${ico("cs-deal")}Ready`}</button></div></div>`;
  }
  if (v.phase === "insure") {
    const rows = mine.filter(s => s.bet > 0).map(s => `<div class="bjtInsRow"><span>Seat ${s.seat}: insurance costs <b>${fmt(Math.floor(s.bet / 2))}</b></span>
      ${s.ins == null ? `<button class="btn ghost small" data-bjt="act" data-a="ins_no" data-seat="${s.seat}">No</button><button class="btn small" data-bjt="act" data-a="ins_yes" data-seat="${s.seat}">Yes</button>`
        : `<b>${s.ins > 0 ? "Insured" : "No insurance"}</b>`}</div>`).join("");
    return `<div class="bjtCtl"><h3 class="bjtCtlH">${ico("cs-insurance")}Insurance?</h3>${rows || `<p class="muted">The other players are deciding on insurance…</p>`}<p class="muted">Insurance pays 2:1 if the dealer has blackjack.</p></div>`;
  }
  if (v.phase === "play") {
    const s = v.seats.find(x => x.seat === v.turn_seat);
    if (!s || s.user !== me) return `<div class="bjtCtl"><p class="muted">⏳ Waiting for <span data-noi18n>${escapeHtml((s && s.nick) || "?")}</span>…</p></div>`;
    const hd = (s.hands || []).find(h => h.h === v.turn_h); if (!hd) return "";
    const two = hd.cards.length === 2, used = mine.reduce((a, x) => a + (x.hands || []).reduce((b, h) => b + h.bet, 0) + (x.ins || 0), 0), room = state.money - used;
    const canDbl = two && !hd.sa && room >= hd.bet, canSplit = two && !hd.sa && bjtCv(hd.cards[0]) === bjtCv(hd.cards[1]) && s.hands.length < 4 && room >= hd.bet;
    const canSur = two && !hd.split && s.hands.length === 1, dis = BJT.busy ? "disabled" : "";
    return `<div class="bjtCtl"><p class="bjtYour">Seat ${s.seat}${s.hands.length > 1 ? ` · hand ${hd.h + 1} of ${s.hands.length}` : ""}: <b>${bjtTotLabel(hd.cards)}</b> · <b data-bjt-t="${BJT.tEnd}"></b> s</p>
      <div class="bjtBtns acts"><button class="btn big" data-bjt="act" data-a="hit" ${dis}>Hit</button><button class="btn big" data-bjt="act" data-a="stand" ${dis}>Stand</button>
      <button class="btn" data-bjt="act" data-a="double" ${canDbl && !BJT.busy ? "" : "disabled"}>Double <small>+${fmt(hd.bet)}</small></button>
      <button class="btn" data-bjt="act" data-a="split" ${canSplit && !BJT.busy ? "" : "disabled"}>Split <small>+${fmt(hd.bet)}</small></button>
      <button class="btn ghost" data-bjt="act" data-a="surrender" ${canSur && !BJT.busy ? "" : "disabled"}>Surrender <small>½ back</small></button></div></div>`;
  }
  if (v.phase === "done") {
    const net = bjtMyResult(v);
    if (net == null || !bjtDealerLanded(v)) return `<div class="bjtCtl"><p class="muted">Next round soon…</p></div>`;
    return `<div class="bjtCtl"><p class="bjtRes ${net > 0 ? "win" : net < 0 ? "lose" : ""}">${net > 0 ? `${ico("cs-bigwin")}You won <b>+${fmt(net)}</b> this round!` : net < 0 ? `You lost <b>−${fmt(-net)}</b> this round.` : "You broke even this round."}</p></div>`;
  }
  return "";
}
function bjtPlayersHtml(v) {
  const inTable = new Set((v.members || []).map(m => m.user)), invited = new Set((v.invited || []).map(i => i.user));
  const mem = (v.members || []).map(m => `<div class="bjtMem ${m.away ? "away" : ""}">${profAvatarImg(m.avatar, "frAv")}<span data-noi18n>${escapeHtml(m.nick || "?")}</span>
    ${m.user === v.host ? `<i class="muted">host</i>` : ""}${m.away ? `<i class="muted">away</i>` : ""}${v.phase === "bet" && m.ready ? `<i class="bjtReady">✔</i>` : ""}</div>`).join("");
  const inv = (v.invited || []).map(i => `<div class="bjtMem inv">${profAvatarImg(i.avatar, "frAv")}<span data-noi18n>${escapeHtml(i.nick || "?")}</span><i class="muted">invited</i>
    <button class="btn ghost small" data-bjt="uninvite" data-id="${i.id}">Cancel</button></div>`).join("");
  let friends = "";
  if (typeof fr !== "undefined") {
    if (!fr.loaded && !fr.loading) frLoad(true);
    const list = fr.rows.filter(r => r.status === "accepted").map(r => fr.people[frOther(r)]).filter(p => p && !inTable.has(p.user_id) && !invited.has(p.user_id))
      .sort((a, b) => (frOnline(b) - frOnline(a)) || String(a.nickname).localeCompare(String(b.nickname)));
    const full = (v.members || []).length + (v.invited || []).length >= 7;
    friends = list.length ? `<div class="frList">${list.map(p => `<div class="frRow ${frOnline(p) ? "" : "off"}"><span class="frWho">${profAvatarImg(p.avatar, "frAv")}${frDot(p)}<span class="frName" data-noi18n>${escapeHtml(p.nickname)}</span></span>
      <span class="frBtns">${frOnline(p) ? `<button class="btn small" data-bjt="invite" data-id="${p.user_id}" ${BJT.busy || full ? "disabled" : ""}>Invite</button>` : `<span class="muted">Offline</span>`}</span></div>`).join("")}</div>`
      : `<p class="muted">No more friends to invite. Add some in Profile → Friends.</p>`;
  }
  return `<div class="card bjtPeople"><h3 style="margin-top:0" class="icoH">${ico("ac-friends")}At the table</h3><div class="bjtMems">${mem}${inv}</div>
    <h3 class="icoH">${ico("ac-addfriend")}Invite friends</h3>${friends}</div>`;
}
function bjtTableHtml(v) {
  const T = BJT_TIERS[v.tier] || BJT_TIERS.low, W = 100 / 56.28;
  const dl = v.dealer || [];
  let dealer = "";
  dl.forEach((c, i) => { dealer += bjtCardHtml(`${v.round}|d|${i}|${c}`, c, 50 - 2.8 + (i - (dl.length - 1) / 2) * 3.6, 10.8, "dealerC"); });
  const dLanded = dl.filter((c, i) => c >= 0 && bjtLanded(`${v.round}|d|${i}|${c}`));
  if (dLanded.length) dealer += `<span class="bjtTot dealerT" style="left:50cqw;top:20cqw">${bjtTotLabel(dLanded)}</span>`;
  const seats = (v.seats || []).map(s => bjtSeatHtml(v, s)).join("");
  return `<div class="card bjtTop"><img src="assets/duel/ico-bjm.webp" alt=""><div><b>${T.name}</b><div class="muted">Bets ${fmt(T.t.min)} – ${fmt(T.t.max)} · round ${v.round} · ${v.left_in_shoe} cards in the shoe</div></div>
      <button class="btn ghost small" data-bjt="leave">Leave the table</button></div>
    <div class="bjtWrap"><div class="bjtStage" style="background-image:url('assets/bjm/bjm-table-${T.felt}.webp')">
      <img class="bjtDealer" src="assets/bjm/bjm-dealer.webp" alt="Dealer"><img class="bjtShoe" src="assets/bjm/bjm-shoe.webp" alt=""><img class="bjtDiscard" src="assets/bjm/bjm-discard.webp" alt="">
      ${v.shuffled && v.phase === "bet" ? `<span class="bjtShuf">${ico("cs-shuffle")}New shoe shuffled</span>` : ""}
      ${dealer}<div class="bjtSay">${bjtSay(v)}</div>${seats}</div></div>
    ${bjtControlsHtml(v)}${bjtPlayersHtml(v)}`;
}
function renderBjt() {
  const box = $("bjtBox"); if (!box) return;
  let body = ocGate(BJT.off);
  const U = typeof UTHM === "object" && UTHM.t;
  if (!body) body = BJT.t ? bjtTableHtml(BJT.t) : U ? uthmTableHtml(UTHM.t) : bjtLobbyHtml();
  const err = BJT.err || (typeof UTHM === "object" && UTHM.err);
  const html = `${err ? `<div class="card profErr">❌ ${err}</div>` : ""}${body}`;
  if (html === BJT.html && box.firstChild) return;
  const oldWrap = box.querySelector(".bjtWrap"), sx = oldWrap ? oldWrap.scrollLeft : null;
  BJT.html = html; box.innerHTML = html;
  const wrap = box.querySelector(".bjtWrap");
  const tv = BJT.t || U;
  if (wrap && tv) {
    if (sx != null) wrap.scrollLeft = sx;
    const v = tv, mine = v.seats.find(s => s.user === v.me), playing = v.phase === "play" || ["pre", "flop", "river"].includes(v.phase);
    const focus = playing ? v.turn_seat : v.phase === "done" ? 0 : mine ? mine.seat : 0;   // whose seat to show when the table is wider than the screen
    const fk = `${v.game || "bj"}|${v.round}|${v.phase}|${focus}`;
    if (wrap.scrollWidth > wrap.clientWidth + 4 && BJT.focusKey !== fk) {
      BJT.focusKey = fk;
      const x = !focus ? 50 : v.game === "uth" ? UTHM_GEO[v.tier].seats[focus].d[0] / 16.72 : bjtSpot(v.tier, focus)[0], st = wrap.firstElementChild;
      wrap.scrollTo({ left: Math.max(0, st.offsetWidth * x / 100 - wrap.clientWidth / 2), behavior: sx == null ? "auto" : "smooth" });
    }
  }
  box.querySelectorAll("[data-bjt-t]").forEach(el => { el.textContent = Math.max(0, Math.ceil((Number(el.dataset.bjtT) - Date.now()) / 1000)); });
  // redraw when the next card lands (totals and results appear once their cards are on the table)
  const now = Date.now(); let next = Infinity;
  for (const l of BJT.land.values()) if (l.at > now && l.at < next) next = l.at;
  clearTimeout(BJT.landT);
  if (next < Infinity) BJT.landT = setTimeout(() => { if (bjtVisible()) renderBjt(); }, next - now + 30);
}
// ⏱️ the countdowns tick by themselves
setInterval(() => { document.querySelectorAll("[data-bjt-t]").forEach(el => { const s = Math.max(0, Math.ceil((Number(el.dataset.bjtT) - Date.now()) / 1000)); if (el.textContent !== String(s)) el.textContent = s; }); }, 250);

/* ----- 🔘 clicks ----- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-bjt]"); if (!b) return;
  const inPage = $("bjtBox") && $("bjtBox").contains(b), inModal = $("modalBox").contains(b);
  if (!inPage && !inModal) return;
  const k = b.dataset.bjt, id = Number(b.dataset.id), seat = Number(b.dataset.seat), v = BJT.t;
  if (k === "tier") { BJT.tier = b.dataset.k; state.bjtTier = BJT.tier; save(); renderBjt(); }
  if (k === "game") { state.ptGame = b.dataset.k; save(); renderBjt(); }
  if (k === "create") {
    if (typeof profPushStats === "function") profPushStats();
    if (state.ptGame === "uth") uthmDo("utht_create", { p_tier: BJT.tier }, (r) => uthmJoined(r));
    else bjtDo("bjt_create", { p_tier: BJT.tier }, (r) => bjtJoined(r));
  }
  if (k === "accept" || k === "decline") {
    if (inModal) hideModal();
    const uth = b.dataset.g === "uth";
    BJT.shownInvite = null;
    if (uth) UTHM.invites = UTHM.invites.filter(i => i.id !== id); else BJT.invites = BJT.invites.filter(i => i.id !== id);
    const go = (r) => { if (k === "accept" && r) { state.casinoPage = "online"; state.ocTab = "together"; showView("casino"); if (uth) uthmJoined(r); else bjtJoined(r); } };
    if (uth) uthmDo("utht_respond", { p_inv: id, p_accept: k === "accept" }, go); else bjtDo("bjt_respond", { p_inv: id, p_accept: k === "accept" }, go);
  }
  const ut = typeof UTHM === "object" && UTHM.t;
  if (k === "pickchip" && (v || ut)) { BJT.chip[(v || ut).tier] = Number(b.dataset.v); renderBjt(); }
  if (!v) return;
  if (k === "invite") bjtDo("bjt_invite", { p_tid: v.id, p_to: b.dataset.id }, () => setTimeout(() => duRpc("bjt_tick", { p_tid: v.id }).then(bjtUpdate).catch(() => {}), 50));
  if (k === "uninvite") bjtDo("bjt_uninvite", { p_inv: id }, () => duRpc("bjt_tick", { p_tid: v.id }).then(bjtUpdate).catch(() => {}));
  if (k === "sit" || k === "unsit") { if (typeof profPushStats === "function") profPushStats(); bjtDo("bjt_sit", { p_tid: v.id, p_seat: seat, p_sit: k === "sit" }, bjtUpdate); }
  if (k === "chip") bjtAddChip(seat, BJT.chip[v.tier] || BJT_TIERS[v.tier].t.chips[0]);
  if (k === "clear") v.seats.filter(s => s.user === v.me && (BJT.pend[s.seat] ?? s.bet) > 0).forEach(s => bjtAddChip(s.seat, 0));
  if (k === "repeat" && state.bjtLast) for (const [st, amt] of Object.entries(state.bjtLast.bets)) {
    const s = v.seats.find(x => String(x.seat) === st && x.user === v.me); if (s) { BJT.pend[s.seat] = 0; bjtAddChip(s.seat, amt); }
  }
  if (k === "ready") {
    if (Object.keys(BJT.pend).length) { for (const st of Object.keys(BJT.pend)) { clearTimeout(BJT.sendT[st]); } Promise.all(Object.keys(BJT.pend).map(st => bjtSendBet(Number(st)))).then(() => bjtDo("bjt_ready", { p_tid: v.id, p_ready: true }, bjtUpdate)); }
    else bjtDo("bjt_ready", { p_tid: v.id, p_ready: true }, bjtUpdate);
  }
  if (k === "act") bjtDo("bjt_act", { p_tid: v.id, p_seat: seat || v.turn_seat, p_act: b.dataset.a }, bjtUpdate);
  if (k === "leave") {
    const playing = v.phase !== "bet" && v.seats.some(s => s.user === v.me && (s.hands || []).length);
    showModal(`<h2>Leave the table?</h2>${playing ? `<p>Your hands this round will stand, and you still get their result.</p>` : `<p>Your seats will be freed for others.</p>`}
      <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-modal="close">Stay</button><button class="btn dangerBtn" data-bjt="leaveYes">Leave</button></div>`);
  }
  if (k === "leaveYes") { hideModal(); const tid = v.id; BJT.t = null; BJT.pend = {}; bjtDo("bjt_leave", { p_tid: tid }, () => setTimeout(bjtPending, 800)); }
});

/* ----- ⏱️ checking for invites and results ----- */
setInterval(() => {
  if (document.hidden || !bjtOn() || ptAtTable()) return;
  const every = bjtVisible() ? 2500 : 6000;
  if (Date.now() - BJT.pendAt >= every - 100) bjtPending();
}, 1000);
