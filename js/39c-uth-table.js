/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🤠 PLAY TOGETHER: Ultimate Texas Hold'em with friends (5 seats, up to 3 players, 1–2 seats each)
   The database is the dealer (docs/supabase-uth.sql); this page shows the table and sends your decisions.
   Same rules and pay tables as the solo table (js/06-casino-cards.js). The lobby, invites and the page
   itself are shared with the blackjack table (js/39b-bj-table.js).
   ===================================================================== */
// where everything is painted on each table picture (pixels of the 1672 × 941 picture; ÷ 16.72 = table-width units)
// a = Ante circle, b = Blind circle, d = Trips diamond, p = Play box, r = how much the station is turned (°)
const UTHM_GEO = {
  low: { dealer: [[775, 212], [897, 212]], board: [[585, 362], [710, 362], [835, 362], [960, 362], [1087, 362]], ribbon: [836, 492],
    seats: { 5: { d: [300, 467], a: [230, 510], b: [308, 547], p: [230, 595], r: 25 }, 4: { d: [542, 587], a: [478, 645], b: [568, 665], p: [500, 732], r: 10 },
      3: { d: [835, 632], a: [787, 700], b: [885, 700], p: [835, 780], r: 0 }, 2: { d: [1128, 587], a: [1102, 665], b: [1192, 645], p: [1170, 732], r: -10 },
      1: { d: [1370, 467], a: [1362, 547], b: [1440, 510], p: [1437, 595], r: -25 } } },
  high: { dealer: [[767, 205], [903, 205]], board: [[587, 353], [711, 353], [836, 353], [960, 353], [1085, 353]], ribbon: [836, 492],
    seats: { 5: { d: [288, 455], a: [225, 498], b: [308, 525], p: [240, 575], r: 15 }, 4: { d: [528, 585], a: [473, 640], b: [565, 652], p: [505, 718], r: 8 },
      3: { d: [835, 620], a: [785, 687], b: [885, 687], p: [835, 762], r: 0 }, 2: { d: [1142, 585], a: [1105, 652], b: [1202, 640], p: [1169, 718], r: -8 },
      1: { d: [1382, 455], a: [1364, 525], b: [1447, 498], p: [1430, 575], r: -15 } } },
  super: { dealer: [[757, 208], [915, 208]], board: [[582, 355], [708, 355], [835, 355], [963, 355], [1090, 355]], ribbon: [836, 484],
    seats: { 5: { d: [315, 465], a: [245, 507], b: [340, 542], p: [260, 592], r: 20 }, 4: { d: [548, 585], a: [483, 642], b: [588, 660], p: [515, 725], r: 8 },
      3: { d: [835, 617], a: [780, 683], b: [890, 683], p: [835, 762], r: 0 }, 2: { d: [1124, 585], a: [1082, 660], b: [1190, 642], p: [1157, 725], r: -8 },
      1: { d: [1356, 462], a: [1334, 540], b: [1427, 507], p: [1410, 592], r: -20 } } },
};
const uq = (v) => Math.round(v / 16.72 * 100) / 100;   // picture pixels → table-width units (cqw)
const UTH_RAISE = { pre: [4, 3], flop: [2], river: [1] };
const UTHM = { t: null, invites: [], busy: false, err: "", off: false, pend: {}, sendT: {}, land: new Map(), seen: new Set(), settled: new Set(),
  lastLand: 0, tKey: "", tEnd: 0, ticking: false, pendAt: 0, started: false, html: "" };
if (!state.uthm || typeof state.uthm !== "object") state.uthm = { rounds: 0, won: 0, lost: 0 };
const uthmVisible = () => typeof bjtVisible === "function" && bjtVisible();

/* ----- 🔄 talking to the dealer ----- */
async function uthmPending() {
  if (!bjtOn()) return;
  UTHM.pendAt = Date.now();
  let p;
  try { p = await duRpc("utht_pending"); UTHM.off = false; }
  catch (e) { if (/switched on/.test(bjtErr(e))) UTHM.off = true; return; }
  for (const r of p.results || []) uthmSettle(r.id);
  UTHM.invites = (p.invites || []).map(i => ({ ...i, game: "uth" }));
  if (p.table && (!UTHM.t || UTHM.t.id !== p.table.id)) uthmJoined(p.table);
  else if (!p.table && UTHM.t && !UTHM.busy) UTHM.t = null;
  bjtShowInvite();
  const dot = $("ocDot"); if (dot) dot.hidden = !(BJT.invites.length + UTHM.invites.length) || !!(BJT.t || UTHM.t);
  if (uthmVisible()) renderBjt();
}
function uthmJoined(v) {
  UTHM.t = null; UTHM.land.clear(); UTHM.seen.clear(); UTHM.pend = {}; UTHM.started = false; UTHM.lastLand = 0;
  uthmUpdate(v);
  uthmLoop();
}
async function uthmLoop() {
  if (UTHM.ticking) return;
  UTHM.ticking = true;
  while (UTHM.t) {
    try { uthmUpdate(await duRpc("utht_tick", { p_tid: UTHM.t.id })); }
    catch (e) { if (/not_at_table/.test((e && e.message) || "")) { UTHM.t = null; if (uthmVisible()) renderBjt(); } else console.warn("Table tick failed:", e); }
    await new Promise(r => setTimeout(r, 1000));
  }
  UTHM.ticking = false;
}
// 🃏 when each new card lands (cards that appear together come one after another)
function uthmLandTimes(v) {
  const now = Date.now(), order = [], dealt = (v.seats || []).filter(s => s.dealt && s.cards.length);
  const dl = v.dealer || [], bd = v.board || [];
  const initial = dl.length >= 2 && !UTHM.seen.has(`${v.round}|d|0`);
  if (initial) for (let i = 0; i < 2; i++) { for (const s of dealt) order.push([`${v.round}|s${s.seat}|${i}|${s.cards[i] < 0 ? -1 : "x"}`, "deal"]); order.push([`${v.round}|d|${i}`, "deal"]); }
  // a hidden card that's now shown flips; the board comes card by card
  dl.forEach((c, i) => { if (c >= 0) order.push([`${v.round}|d|${i}|${c}`, "flip"]); });
  bd.forEach((c, i) => order.push([`${v.round}|b|${i}|${c}`, "deal"]));
  for (const s of dealt) s.cards.forEach((c, i) => { if (c >= 0 && UTHM.seen.has(`${v.round}|s${s.seat}|${i}|-1`)) order.push([`${v.round}|s${s.seat}|${i}|${c}`, "flip"]); });
  let at = Math.max(now, UTHM.lastLand);
  for (const [k, kind] of order) {
    if (UTHM.seen.has(k)) continue;
    UTHM.seen.add(k);
    if (!UTHM.started) { UTHM.land.set(k, { at: 0, kind }); continue; }
    at += kind === "flip" ? 350 : 300;
    UTHM.land.set(k, { at, kind });
    UTHM.lastLand = at;
  }
  UTHM.started = true;
}
const uthmKey = (v, who, i, c) => who === "d" ? (c >= 0 ? `${v.round}|d|${i}|${c}` : `${v.round}|d|${i}`)
  : who === "b" ? `${v.round}|b|${i}|${c}` : (UTHM.land.has(`${v.round}|s${who}|${i}|${c}`) ? `${v.round}|s${who}|${i}|${c}` : `${v.round}|s${who}|${i}|${c < 0 ? -1 : "x"}`);
const uthmLanded = (k) => { const l = UTHM.land.get(k); return !l || Date.now() >= l.at; };
function uthmUpdate(v) {
  if (!v) return;
  const old = UTHM.t;
  if (old && old.id === v.id && old.round !== v.round) { UTHM.land.clear(); UTHM.seen.clear(); UTHM.lastLand = 0; }
  if (old && old.id === v.id && old.phase === "bet" && v.phase !== "bet") {   // 🔁 remember your bets for "Repeat last bets"
    const last = {};
    for (const s of v.seats || []) if (s.user === v.me && s.ante > 0) last[s.seat] = { ante: s.ante, trips: s.trips };
    if (Object.keys(last).length) state.uthmLast = { tier: v.tier, bets: last };
    UTHM.pend = {};
  }
  if (old && old.phase !== "done" && v.phase === "done") { setTimeout(uthmPending, 1500); ptCountRound(state.uthm, v, v.seats.some(s => s.user === v.me && s.dealt)); }
  if (v.phase === "done") { const n = uthmMyNet(v); if (n != null) UTHM.lastRes = { round: v.round, net: n }; }
  if (v.status === "closed") { UTHM.t = null; if (uthmVisible()) renderBjt(); return; }
  uthmLandTimes(v);
  UTHM.t = v;
  const tk = `${v.phase}|${v.round}|${v.turn_seat}`, end = v.secs_left == null ? 0 : Date.now() + v.secs_left * 1000;
  if (tk !== UTHM.tKey || Math.abs(end - UTHM.tEnd) > 1500) { UTHM.tKey = tk; UTHM.tEnd = end; }
  if (uthmVisible()) renderBjt();
}
const uthmMyNet = (v) => { const m = (v.seats || []).filter(s => s.user === v.me && s.dealt); return m.length ? m.reduce((a, s) => a + (s.net || 0), 0) : null; };
async function uthmSettle(id) {
  if (UTHM.settled.has(id)) return;
  UTHM.settled.add(id);
  try {
    const r = await duRpc("utht_settle", { p_id: id });
    if (!r || typeof r.net !== "number") return;
    const st = state.uthm;
    if (r.net > 0) { state.money += r.net; st.won += r.net; }
    else if (r.net < 0) { const lose = Math.min(-r.net, Math.max(0, state.money)); state.money -= lose; st.lost += lose; }
    st.rounds++;
    if (r.best === 9) state.stats.royal = true;
    const xp = ptXp("uth", r.tier, r.wager);
    if (xp > 0 && typeof addXpRaw === "function") addXpRaw(xp);
    updateCounter(); save(); flushSave();
    if (!uthmVisible() || !UTHM.t) showNotice(r.net > 0 ? `🃏 Hold'em table: you won +${fmt(r.net)}!` : r.net < 0 ? `🃏 Hold'em table: you lost −${fmt(-r.net)}.` : "🃏 Hold'em table: you broke even.");
    if (typeof checkAchievements === "function") checkAchievements();
  } catch (e) { UTHM.settled.delete(id); console.warn("Table settle failed:", e); }
}
async function uthmDo(fn, args, after) {
  if (UTHM.busy) return;
  UTHM.busy = true; UTHM.err = ""; if (uthmVisible()) renderBjt();
  try { const r = await duRpc(fn, args); if (after) after(r); }
  catch (e) { console.warn("Table:", e); UTHM.err = bjtErr(e); }
  UTHM.busy = false;
  if (uthmVisible()) renderBjt();
}
// 💰 a chip on your Ante (the Blind matches it) or Trips, sent a moment after your last tap
function uthmAddChip(seat, spot, amount) {
  const v = UTHM.t; if (!v || v.phase !== "bet") return;
  const s = v.seats.find(x => x.seat === seat); if (!s || s.user !== v.me) return;
  const T = BJT_TIERS[v.tier].t, cur = UTHM.pend[seat] || { ante: s.ante, trips: s.trips }, next = { ...cur };
  if (amount === 0) { next.ante = 0; next.trips = 0; }
  else {
    let x = Math.min(T.max, next[spot] + amount); if (x < T.min) x = T.min;
    next[spot] = x;
    if (spot === "trips" && !next.ante) next.ante = T.min;   // Trips goes with an Ante
  }
  const cost = (b) => b.ante * 2 + b.trips + b.ante * 4;   // (keeps room for a 4× bet)
  const others = v.seats.filter(x => x.user === v.me && x.seat !== seat).reduce((a, x) => a + cost(UTHM.pend[x.seat] || x), 0);
  if (cost(next) > 0 && others + cost(next) > state.money) { UTHM.err = "You don't have enough money for this (keep room for a 4× bet)."; return renderBjt(); }
  UTHM.err = ""; UTHM.pend[seat] = next; renderBjt();
  clearTimeout(UTHM.sendT[seat]);
  UTHM.sendT[seat] = setTimeout(() => uthmSendBet(seat), 400);
}
async function uthmSendBet(seat) {
  const v = UTHM.t; if (!v || !UTHM.pend[seat]) return;
  const b = UTHM.pend[seat];
  if (typeof profPushStats === "function") await profPushStats();
  try { const r = await duRpc("utht_bet", { p_tid: v.id, p_seat: seat, p_ante: b.ante, p_trips: b.trips }); if (UTHM.pend[seat] === b) delete UTHM.pend[seat]; uthmUpdate(r); }
  catch (e) { delete UTHM.pend[seat]; UTHM.err = bjtErr(e); renderBjt(); }
}

/* ----- 🖼️ the table ----- */
function uthmCard(key, c, x, y, cls = "", rot = 0) {   // a card centred on (x, y) in cqw
  const l = UTHM.land.get(key) || { at: 0, kind: "deal" }, now = Date.now();
  const anim = l.at && now < l.at + 100 ? l.kind : "";
  const d = anim ? `--d:${Math.round(l.at - (anim === "flip" ? 350 : 350) - now)}ms;` : "";
  const st = `left:${x}cqw;top:${y}cqw;${rot ? `--r:${rot}deg;` : ""}${d}`;
  if (c < 0 || (anim === "flip" && now < l.at - 175)) return `<div class="pcard back uthC ${cls} ${anim}" style="${st}" role="img" aria-label="Face-down card"></div>`;
  const cc = bjtCard(c);
  return `<div class="pcard face uthC ${cls} ${anim}" style="${st}background-image:url('${cardSrc(cc)}')" role="img" aria-label="${cardName(cc)}"></div>`;
}
const uthmRot = (x, y, r) => { const a = r * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
function uthmChip(tier, amt, x, y, res, label) {
  if (!(amt > 0)) return "";
  return `<span class="uthChip ${res ? "r-" + res : ""}" style="left:${uq(x)}cqw;top:${uq(y)}cqw"><img src="${bjtChipImg(tier, amt)}" alt=""><b>${fmt(amt)}</b>${label ? `<i>${label}</i>` : ""}</span>`;
}
// your best hand right now (your 2 cards + the board so far)
function uthmHandName(cards, board) {
  const all = [...cards, ...board].filter(c => c >= 0).map(bjtCard);
  if (all.length < 5) { if (cards.length === 2 && cards[0] >= 0 && cards[0] % 13 === cards[1] % 13) return PK_NAMES[1]; return ""; }
  const sc = all.length === 7 ? pkBest(all) : Math.max(...uthmFives(all).map(pkScore5));
  return PK_NAMES[pkCat(sc)];
}
function uthmFives(cards) { const out = []; const n = cards.length; const pick = (i, cur) => { if (cur.length === 5) return out.push(cur); for (let k = i; k < n; k++) pick(k + 1, [...cur, cards[k]]); }; pick(0, []); return out; }
const UTHM_RES = { win: "Win", tie: "Push", lose: "Lose", fold: "Folded" };
function uthmSeatHtml(v, s, G) {
  const g = G.seats[s.seat], me = v.me, mine = s.user === me, bet = v.phase === "bet", sp = s.spots || {};
  const pend = mine && UTHM.pend[s.seat], ante = pend ? pend.ante : s.ante, trips = pend ? pend.trips : s.trips;
  const showRes = v.phase === "done" && uthmBoardLanded(v);
  let out = "";
  // 💰 the bets on the painted spots (tap Ante or Trips on your seat while betting)
  if (mine && bet) {
    out += `<button class="uthSpot c" style="left:${uq(g.a[0])}cqw;top:${uq(g.a[1])}cqw" data-uthm="chip" data-seat="${s.seat}" data-k="ante" aria-label="Ante"></button>`;
    out += `<button class="uthSpot d" style="left:${uq(g.d[0])}cqw;top:${uq(g.d[1])}cqw" data-uthm="chip" data-seat="${s.seat}" data-k="trips" aria-label="Trips"></button>`;
  }
  out += uthmChip(v.tier, ante, g.a[0], g.a[1], showRes && sp.ante) + uthmChip(v.tier, ante, g.b[0], g.b[1], showRes && sp.blind)
    + uthmChip(v.tier, trips, g.d[0], g.d[1], showRes && sp.trips) + uthmChip(v.tier, s.play, g.p[0], g.p[1], showRes && sp.play);
  if (mine && bet && !ante) out += `<span class="uthHint" style="left:${uq(g.a[0])}cqw;top:${uq(g.a[1])}cqw">Ante</span><span class="uthHint" style="left:${uq(g.b[0])}cqw;top:${uq(g.b[1])}cqw">Blind</span>`;
  if (mine && bet && !trips) out += `<span class="uthHint sm" style="left:${uq(g.d[0])}cqw;top:${uq(g.d[1])}cqw">Trips</span>`;
  if (mine && bet && !s.play) out += `<span class="uthHint" style="left:${uq(g.p[0])}cqw;top:${uq(g.p[1])}cqw">Play</span>`;
  const [tx, ty] = uthmRot(0, 66, g.r), wx = uq(g.p[0] + tx), wy = uq(g.p[1] + ty);   // (the name tag on the rail)
  // 🃏 the two cards, on the felt beside the Trips diamond (each seat's left, where there's room)
  if (s.dealt && s.cards.length) {
    const [ox, oy] = uthmRot(-132, 6, g.r), cx = g.d[0] + ox, cy = g.d[1] + oy;
    s.cards.forEach((c, i) => { const [dx, dy] = uthmRot((i - 0.5) * 44, 0, g.r); out += uthmCard(uthmKey(v, s.seat, i, c), c, uq(cx + dx), uq(cy + dy), `hole ${s.folded ? "folded" : ""}`, g.r); });
    const turn = ["pre", "flop", "river"].includes(v.phase) && v.turn_seat === s.seat;
    const lab = showRes ? `${UTHM_RES[s.res] || ""}${s.cat != null ? ` · ${PK_NAMES[s.cat]}` : ""}${s.net ? ` <b>${s.net > 0 ? "+" : "−"}${fmt(Math.abs(s.net))}</b>` : ""}`
      : s.folded ? "Folded" : s.cards[0] >= 0 ? uthmHandName(s.cards, (v.board || []).filter((c, i) => uthmLanded(uthmKey(v, "b", i, c)))) : "";
    if (lab) out += `<span class="bjtTot uthLab ${turn ? "turn" : ""} ${showRes ? "r-" + (s.res === "win" ? "win" : s.res === "tie" ? "push" : "lose") : ""}" style="left:${wx}cqw;top:calc(${wy}cqw + 2.4cqw)">${lab}</span>`;   // (under the name tag on the rail: the felt is full of cards and bets)
    if (turn) out += `<img class="bjtTurn" src="assets/bjm/bjm-turn.webp" alt="" style="left:${uq(cx)}cqw;top:${uq(cy - 72)}cqw"><span class="bjtClock" style="left:${uq(cx + 62)}cqw;top:${uq(cy - 58)}cqw"><b data-bjt-t="${UTHM.tEnd}"></b></span>`;
    if (!turn && ["pre", "flop", "river"].includes(v.phase) && (s.play > 0 || s.decided) && !s.folded) out += `<span class="uthDone" style="left:${uq(cx)}cqw;top:${uq(cy + 74)}cqw">${s.play > 0 ? "Bet" : "Check"}</span>`;
  }
  // 🙂 who sits here (on the rail below the Play box), or a free seat
  if (s.user) {
    const memb = (v.members || []).find(m => m.user === s.user);
    out += `<div class="bjtWho ${mine ? "mine" : ""} ${memb && memb.away ? "away" : ""}" style="left:${wx}cqw;top:${wy}cqw">${profAvatarImg(s.avatar, "bjtAv")}<span data-noi18n>${escapeHtml(s.nick || "?")}</span>
      ${bet && memb && memb.ready ? `<i class="bjtReady" title="Ready">✔</i>` : ""}
      ${mine && bet ? `<button class="bjtUp" data-uthm="unsit" data-seat="${s.seat}" title="Stand up" aria-label="Stand up">✕</button>` : ""}</div>`;
  } else if (bet) {
    const myN = v.seats.filter(x => x.user === me).length;
    out += `<button class="bjtSit" style="left:${uq((g.a[0] + g.b[0]) / 2)}cqw;top:${uq((g.a[1] + g.b[1]) / 2) - 2}cqw" data-uthm="sit" data-seat="${s.seat}" ${myN >= 2 || UTHM.busy ? "disabled" : ""}><img src="assets/bjm/bjm-seat.webp" alt=""><span>Sit</span></button>`;
  }
  return out;
}
const uthmBoardLanded = (v) => (v.board || []).every((c, i) => uthmLanded(uthmKey(v, "b", i, c))) && (v.dealer || []).every((c, i) => uthmLanded(uthmKey(v, "d", i, c)));
function uthmSay(v) {
  const me = v.me, mine = v.seats.filter(s => s.user === me);
  if (v.phase === "bet") return (mine.length ? "Place your bets" : "Take a seat to play") + (v.secs_left != null ? ` <span class="bjtSec">Cards in <b data-bjt-t="${UTHM.tEnd}"></b> s</span>` : "");
  if (v.phase === "done") {
    if (!uthmBoardLanded(v)) return "Showdown…";
    return v.dcat >= 1 ? `Dealer has ${PK_NAMES[v.dcat]}` : `Dealer has ${PK_NAMES[0]}: doesn't open, Antes push`;
  }
  const s = v.seats.find(x => x.seat === v.turn_seat);
  return s && s.user === me ? "Your turn!" : `<span data-noi18n>${escapeHtml((s && s.nick) || "?")}</span>'s turn`;
}
// 📋 a pay table sign: the sign shows its name and top payout; hover it (or tap it) for the whole table
function uthmSignHtml(side, title, pays, note) {
  const rows = [9, 8, 7, 6, 5, 4, 3].filter(c => pays[c]).map(c => `<tr><td>${PK_NAMES[c]}</td><td>${pays[c] === 1.5 ? "3:2" : pays[c] + ":1"}</td></tr>`).join("");
  return `<div class="uthSign ${side}" tabindex="0"><img src="assets/uthm/uthm-sign.webp" alt="">
    <div class="uthSignTxt"><b>${title}</b><span>up to ${pays[9]}:1</span><i>ⓘ</i></div>
    <div class="uthTip"><b>${title}</b><p>${note}</p><table>${rows}</table></div></div>`;
}
function uthmControlsHtml(v) {
  const me = v.me, mine = v.seats.filter(s => s.user === me), T = BJT_TIERS[v.tier].t;
  const memb = (v.members || []).find(m => m.user === me), ready = memb && memb.ready;
  if (v.phase === "bet") {
    if (!mine.length) return `<div class="bjtCtl"><p class="bjtYour">${uthmSay(v)}</p><p class="muted">Tap a free seat to sit down. You can take up to 2 seats.</p>
      <div class="bjtBtns"><button class="btn ghost" data-uthm="ready" ${ready ? "disabled" : ""}>${ready ? "Watching this round" : "Skip this round"}</button></div></div>`;
    const chip = BJT.chip[v.tier] || T.chips[0];
    const chips = T.chips.map((c, i) => `<button class="bjtChip ${c === chip ? "on" : ""}" data-bjt="pickchip" data-v="${c}"><img src="assets/bjm/bjm-chip-${i + 1}.webp" alt=""><b>${fmt(c)}</b></button>`).join("");
    const myBets = mine.reduce((a, s) => a + ((UTHM.pend[s.seat] || s).ante || 0), 0);
    const last = state.uthmLast && state.uthmLast.tier === v.tier ? state.uthmLast.bets : null;
    const canRepeat = last && Object.keys(last).some(k => mine.some(s => String(s.seat) === k));
    const lr = UTHM.lastRes && UTHM.lastRes.round === v.round - 1 ? UTHM.lastRes.net : null;
    return `<div class="bjtCtl"><p class="bjtYour">${uthmSay(v)}</p>${lr == null ? "" : `<p class="bjtLast">${lr > 0 ? `Last round: you won <b>+${fmt(lr)}</b>` : lr < 0 ? `Last round: you lost <b>−${fmt(-lr)}</b>` : "Last round: you broke even"}</p>`}<div class="bjtChips">${chips}</div>
      <p class="muted">Choose a chip, then tap the Ante circle (the Blind matches it) or the Trips diamond on your seat. Ante ${fmt(T.min)} – ${fmt(T.max)} per seat.</p>
      <div class="bjtBtns"><button class="btn ghost" data-uthm="clear" ${myBets ? "" : "disabled"}>${ico("cs-clear")}Clear bets</button>
        <button class="btn ghost" data-uthm="repeat" ${canRepeat && !myBets ? "" : "disabled"}>${ico("cs-repeat")}Repeat last bets</button>
        <button class="btn big" data-uthm="ready" ${myBets && !ready ? "" : "disabled"}>${ready ? "Waiting for the others…" : `${ico("cs-deal")}Ready`}</button></div></div>`;
  }
  if (["pre", "flop", "river"].includes(v.phase)) {
    const s = v.seats.find(x => x.seat === v.turn_seat);
    if (!s || s.user !== me) return `<div class="bjtCtl"><p class="muted">⏳ Waiting for <span data-noi18n>${escapeHtml((s && s.nick) || "?")}</span>…</p></div>`;
    const used = mine.reduce((a, x) => a + x.ante * 2 + x.trips + x.play, 0), dis = UTHM.busy ? "disabled" : "";
    const hand = uthmHandName(s.cards, v.board || []);
    const raise = UTH_RAISE[v.phase].map(x => `<button class="btn big uthAct" data-uthm="act" data-a="bet${x}" ${UTHM.busy || state.money - used < s.ante * x ? "disabled" : ""}><img src="assets/uthm/uthm-raise.webp" alt="">Bet ${x}× <small>+${fmt(s.ante * x)}</small></button>`).join("");
    const pass = v.phase === "river" ? `<button class="btn uthAct" data-uthm="act" data-a="fold" ${dis}><img src="assets/uthm/uthm-fold.webp" alt="">Fold</button>`
      : `<button class="btn uthAct" data-uthm="act" data-a="check" ${dis}><img src="assets/uthm/uthm-check.webp" alt="">Check</button>`;
    return `<div class="bjtCtl"><p class="bjtYour">Seat ${s.seat}${hand ? `: <b>${hand}</b>` : ""} · <b data-bjt-t="${UTHM.tEnd}"></b> s</p>
      <div class="bjtBtns acts">${pass}${raise}</div>
      <p class="muted">${v.phase === "pre" ? "Before the flop: check, or bet 3× or 4× your Ante." : v.phase === "flop" ? "After the flop: check, or bet 2× your Ante." : "After the river: bet 1× your Ante, or fold (you lose the Ante and Blind)."} You can only bet once per hand.</p></div>`;
  }
  if (v.phase === "done") {
    const net = uthmMyNet(v);
    if (net == null || !uthmBoardLanded(v)) return `<div class="bjtCtl"><p class="muted">Next round soon…</p></div>`;
    return `<div class="bjtCtl"><p class="bjtRes ${net > 0 ? "win" : net < 0 ? "lose" : ""}">${net > 0 ? `${ico("cs-bigwin")}You won <b>+${fmt(net)}</b> this round!` : net < 0 ? `You lost <b>−${fmt(-net)}</b> this round.` : "You broke even this round."}</p></div>`;
  }
  return "";
}
function uthmPlayersHtml(v) {
  const inTable = new Set((v.members || []).map(m => m.user)), invited = new Set((v.invited || []).map(i => i.user));
  const mem = (v.members || []).map(m => `<div class="bjtMem ${m.away ? "away" : ""}">${profAvatarImg(m.avatar, "frAv")}<span data-noi18n>${escapeHtml(m.nick || "?")}</span>
    ${m.user === v.host ? `<i class="muted">host</i>` : ""}${m.away ? `<i class="muted">away</i>` : ""}${v.phase === "bet" && m.ready ? `<i class="bjtReady">✔</i>` : ""}</div>`).join("");
  const inv = (v.invited || []).map(i => `<div class="bjtMem inv">${profAvatarImg(i.avatar, "frAv")}<span data-noi18n>${escapeHtml(i.nick || "?")}</span><i class="muted">invited</i>
    <button class="btn ghost small" data-uthm="uninvite" data-id="${i.id}">Cancel</button></div>`).join("");
  let friends = "";
  if (typeof fr !== "undefined") {
    if (!fr.loaded && !fr.loading) frLoad(true);
    const list = fr.rows.filter(r => r.status === "accepted").map(r => fr.people[frOther(r)]).filter(p => p && !inTable.has(p.user_id) && !invited.has(p.user_id))
      .sort((a, b) => (frOnline(b) - frOnline(a)) || String(a.nickname).localeCompare(String(b.nickname)));
    const full = (v.members || []).length + (v.invited || []).length >= 3;
    friends = list.length ? `<div class="frList">${list.map(p => `<div class="frRow ${frOnline(p) ? "" : "off"}"><span class="frWho">${profAvatarImg(p.avatar, "frAv")}${frDot(p)}<span class="frName" data-noi18n>${escapeHtml(p.nickname)}</span></span>
      <span class="frBtns">${frOnline(p) ? `<button class="btn small" data-uthm="invite" data-id="${p.user_id}" ${UTHM.busy || full ? "disabled" : ""}>Invite</button>` : `<span class="muted">Offline</span>`}</span></div>`).join("")}</div>`
      : `<p class="muted">No more friends to invite. Add some in Profile → Friends.</p>`;
  }
  return `<div class="card bjtPeople"><h3 style="margin-top:0" class="icoH">${ico("ac-friends")}At the table <span class="muted">(up to 3 players)</span></h3><div class="bjtMems">${mem}${inv}</div>
    <h3 class="icoH">${ico("ac-addfriend")}Invite friends</h3>${friends}</div>`;
}
function uthmTableHtml(v) {
  const T = BJT_TIERS[v.tier] || BJT_TIERS.low, G = UTHM_GEO[v.tier] || UTHM_GEO.low;
  let cards = "";
  (v.dealer || []).forEach((c, i) => { cards += uthmCard(uthmKey(v, "d", i, c), c, uq(G.dealer[i][0]), uq(G.dealer[i][1]), "big dlr"); });
  (v.board || []).forEach((c, i) => { cards += uthmCard(uthmKey(v, "b", i, c), c, uq(G.board[i][0]), uq(G.board[i][1]), "big"); });
  const seats = (v.seats || []).map(s => uthmSeatHtml(v, s, G)).join("");
  const dlab = v.phase === "done" && uthmBoardLanded(v) && v.dcat != null ? `<span class="bjtTot uthDLab" style="left:${uq(G.dealer[1][0] + 110)}cqw;top:${uq(G.dealer[1][1] - 14)}cqw">${PK_NAMES[v.dcat]}</span>` : "";
  return `<div class="card bjtTop"><img src="assets/duel/ico-uthm.webp" alt=""><div><b>Ultimate Texas Hold'em: ${T.name}</b><div class="muted">Ante ${fmt(T.t.min)} – ${fmt(T.t.max)} · round ${v.round}</div></div>
      <button class="btn ghost small" data-uthm="leave">Leave the table</button></div>
    <div class="bjtWrap"><div class="bjtStage uthStage" style="background-image:url('assets/uthm/uthm-table-${T.felt}.webp')">
      <img class="bjtDealer" src="assets/bjm/bjm-dealer.webp" alt="Dealer" style="left:23cqw"><img class="uthShuf" src="assets/uthm/uthm-shuffler.webp" alt="">
      ${uthmSignHtml("l", "Blind", UTH_BLIND_PAYS, "Pays when you beat the dealer with a Straight or better; any other win pushes.")}
      ${uthmSignHtml("r", "Trips", UTH_TRIPS_PAYS, "Pays on your own hand, whatever the dealer has (even if you fold).")}
      <div class="uthRibbon ${v.phase === "bet" ? "rule" : ""}" style="left:${uq(G.ribbon[0])}cqw;top:${uq(G.ribbon[1])}cqw">${v.phase === "bet" ? "Dealer needs a pair or better to open" : uthmSay(v)}</div>
      ${dlab}${cards}${seats}</div></div>
    ${uthmControlsHtml(v)}${uthmPlayersHtml(v)}`;
}

/* ----- 🔘 clicks ----- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-uthm]"); if (!b) return;
  if (!($("bjtBox") && $("bjtBox").contains(b)) && !$("modalBox").contains(b)) return;
  const k = b.dataset.uthm, id = Number(b.dataset.id), seat = Number(b.dataset.seat), v = UTHM.t;
  if (!v) return;
  if (k === "invite") uthmDo("utht_invite", { p_tid: v.id, p_to: b.dataset.id }, () => setTimeout(() => duRpc("utht_tick", { p_tid: v.id }).then(uthmUpdate).catch(() => {}), 50));
  if (k === "uninvite") uthmDo("utht_uninvite", { p_inv: id }, () => duRpc("utht_tick", { p_tid: v.id }).then(uthmUpdate).catch(() => {}));
  if (k === "sit" || k === "unsit") { if (typeof profPushStats === "function") profPushStats(); uthmDo("utht_sit", { p_tid: v.id, p_seat: seat, p_sit: k === "sit" }, uthmUpdate); }
  if (k === "chip") uthmAddChip(seat, b.dataset.k, BJT.chip[v.tier] || BJT_TIERS[v.tier].t.chips[0]);
  if (k === "clear") v.seats.filter(s => s.user === v.me).forEach(s => uthmAddChip(s.seat, "ante", 0));
  if (k === "repeat" && state.uthmLast) for (const [st, bb] of Object.entries(state.uthmLast.bets)) {
    const s = v.seats.find(x => String(x.seat) === st && x.user === v.me); if (!s) continue;
    UTHM.pend[s.seat] = { ante: 0, trips: 0 }; uthmAddChip(s.seat, "ante", bb.ante); if (bb.trips) uthmAddChip(s.seat, "trips", bb.trips);
  }
  if (k === "ready") {
    const keys = Object.keys(UTHM.pend);
    keys.forEach(st => clearTimeout(UTHM.sendT[st]));
    Promise.all(keys.map(st => uthmSendBet(Number(st)))).then(() => uthmDo("utht_ready", { p_tid: v.id, p_ready: true }, uthmUpdate));
  }
  if (k === "act") uthmDo("utht_act", { p_tid: v.id, p_seat: v.turn_seat, p_act: b.dataset.a }, uthmUpdate);
  if (k === "leave") {
    const playing = v.phase !== "bet" && v.seats.some(s => s.user === v.me && s.dealt);
    showModal(`<h2>Leave the table?</h2>${playing ? `<p>Your hands this round check (or fold on the river), and you still get their result.</p>` : `<p>Your seats will be freed for others.</p>`}
      <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-modal="close">Stay</button><button class="btn dangerBtn" data-uthm="leaveYes">Leave</button></div>`);
  }
  if (k === "leaveYes") { hideModal(); const tid = v.id; UTHM.t = null; UTHM.pend = {}; uthmDo("utht_leave", { p_tid: tid }, () => setTimeout(uthmPending, 800)); }
});
setInterval(() => {
  if (document.hidden || !bjtOn() || UTHM.t || BJT.t) return;
  const every = uthmVisible() ? 2500 : 6000;
  if (Date.now() - UTHM.pendAt >= every - 100) uthmPending();
}, 1000);
