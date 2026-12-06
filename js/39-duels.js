/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   ⚔️ ONLINE CASINO: duels against friends (🎰 Casino → ⚔️ Online casino on the left).
   · ✊✋✌️ Rock Paper Scissors (best of 3) and 🎲 Dice Battle (each round both secretly pick 2–5 dice; any 1 scores 0; best of 3 or 5); a tie is played again.
   · 💰 Bluff Chest (hide the coin in 1 of 3 chests + an optional sparkle, then the other guesses; roles swap; first to 3 with equal hides) and 🏁 Race to 42 (push-your-luck dice, a 1 busts the turn).
   · Challenge a friend who is 🟢 online, with a bet of your choice (both must have it). The winner gets both bets minus a 2% fee
     (so a win pays +96% of the bet, a loss costs the bet: friends can't pass money around for free).
   · The database is the referee (docs/supabase-duels.sql): picks stay secret until both chose, it rolls the dice,
     runs the 15-second timers (no pick = a random one) and decides the winner. Leaving for 30 s = losing.
   · Money: nothing is taken at the start. When the duel ends, each player collects their result once
     (duel_settle): +bet for the winner, −bet for the loser (never below 0 money).
   · 🔁 Lobby: after a duel both players stay together on the result screen: 🔁 Rematch (same game and bet), 🎮 Change game
     (any game and bet) or 🚪 Leave. The other accepts, or offers exactly the same (it then starts at once); a 3-second
     countdown before each new game. Offers expire after 30 s; the lobby closes when someone leaves, is away for 30 s,
     or after 60 s without an offer. The session (wins, losses, money) against that friend shows at the top.
   ===================================================================== */
const DU_WIN = 0.96;   // the winner gets both bets minus a 2% fee: +96% of the bet (docs/supabase-duels.sql, duel_settle)
const duWinAmt = (bet) => Math.floor(bet * DU_WIN);
const DU_PICKS = ["rock", "paper", "scissors"];
const DU_GAMES = {
  rps: { name: "Rock Paper Scissors", ico: "assets/duel/ico-rps.webp", bg: "assets/duel/bg-arena.webp",
    rules: "Best of 3. Rock beats scissors, scissors beat paper, paper beats rock. A tie is played again." },
  dice: { name: "Dice Battle", ico: "assets/duel/ico-dice.webp", bg: "assets/duel/bg-table.webp",
    rules: "Each round, both pick 2 to 5 dice in secret and roll. Any 1 scores 0, otherwise the total counts. The higher score wins the round; a tie is rolled again. Best of 3." },
  chest: { name: "Bluff Chest", ico: "assets/duel/ico-chest.webp", bg: "assets/duel/bg-cave.webp",
    rules: "Take turns: one hides the coin in one of 3 chests and may put a sparkle on any chest (a tip or a trick), then the other guesses. Found: the guesser scores. Missed: the hider scores. First to 3, but both always hide equally often: a tie keeps going." },
  vault: { name: "Safe Cracker", ico: "assets/duel/ico-vault.webp", bg: "assets/duel/bg-vault.webp",
    rules: "Both crack the same safe: 3 tumblers, each spinning faster (the middle one backwards). Stop each needle on the gold mark: the closest total wins the round. Best of 3." },
  race: { name: "Race to 42", ico: "assets/duel/ico-race.webp", bg: "assets/duel/bg-race.webp",
    rules: "Take turns rolling a die as often as you dare, then Bank your points. Rolling a 1 loses this turn's points. First to 42 wins. The second to roll starts with 4 points." },
};
const DU_NEED = { rps: 2, dice: 2, chest: 3, race: 21 };
const DU_XP = 0.25;   // ⭐ a duel gives Gambler XP worth 1/4 of your bet
// 🏁 every race goes to 42 (a race started before the server update, or on an old server without "goal", goes to 21)
const duGoalOf = (v) => (v && Number(v.goal) === 42 ? 42 : 21);
// 🎲 Dice Battle: best of 3 or 5, chosen when you challenge; each round you pick 2–5 dice (a 1 scores 0)
const duBestOf = (v) => (v && Number(v.best) === 5 ? 5 : 3);
const DU_ZERO = { 2: 31, 3: 42, 4: 52, 5: 60 };   // % chance that n dice show at least one 1
const duDiceScore = (roll) => { const r = String(roll || "").split(",").map(Number); return r.includes(1) ? 0 : r.reduce((s, n) => s + n, 0); };
const duNeed = (v) => v.game === "chest" ? 3 : v.game === "dice" && duBestOf(v) === 5 ? 3 : 2;
const duName = (k, goal, best) => k === "race" && goal === 21 ? "Race to 21" : k === "dice" && best === 5 ? "Dice Battle (best of 5)" : DU_GAMES[k].name;
const duRules = (k, goal, best) => k === "race" && goal === 21 ? DU_GAMES.race.rules.replace("First to 42 wins. The second to roll starts with 4 points.", "First to 21 wins.")
  : k === "dice" && best === 5 ? DU_GAMES.dice.rules.replace("Best of 3.", "Best of 5.") : DU_GAMES[k].rules;
if (!state.duels || typeof state.duels !== "object") state.duels = {};
Object.keys(DU_GAMES).forEach(g => { state.duels[g] = state.duels[g] || { w: 0, l: 0 }; });
state.duels.won = state.duels.won || 0; state.duels.lost = state.duels.lost || 0;
const DU = { game: "rps", bet: "", cur: null, out: null, invites: {}, shownInvite: null, busy: false, err: "",
  best: state.duBest === 5 ? 5 : 3, diceN: [2, 3, 4, 5].includes(state.duDiceN) ? state.duDiceN : 3, shake: 0, myRollAt: 0, res: null, lastLog: 0, ticking: false, pendAt: 0, final: null };
const duOn = () => typeof profSignedIn === "function" && profSignedIn() && prof.row && prof.friendsOn !== false;
const duRpc = async (fn, args) => { const { data, error } = await cloud.sb.rpc(fn, args || {}); if (error) throw error; return data; };
function duErr(e) {
  const m = (e && e.message) || "";
  const map = { not_friends: "You can only challenge your friends.", offline: "Your friend isn't online right now.",
    no_money: "You don't have enough money for this bet.", opp_no_money: "Your friend doesn't have enough money for this bet.",
    busy: "You already have a challenge or a duel going.", opp_busy: "Your friend is already in a duel.", bad_bet: "Choose a bet of at least 1.",
    expired: "This challenge has expired.", gone: "This challenge isn't open any more.", lobby_closed: "The lobby has closed." };
  for (const k in map) if (m.includes(k)) return map[k];
  if (e && (e.code === "PGRST202" || e.code === "42883" || e.code === "42P01")) return "The online casino isn't switched on yet. Please try again later.";
  return "Something went wrong. Please try again.";
}
const duPerson = (v) => ({ nick: v.opp_nick || "?", avatar: v.opp_avatar || "" });
const duHand = (pick, flip) => DU_PICKS.includes(pick) ? `<img class="duHand ${flip ? "flip" : ""}" src="assets/duel/hand-${pick}.webp" alt="">` : `<div class="duHand ${flip ? "flip" : ""} wait">${pick === "?" ? "✔️" : "❔"}</div>`;

/* ----- 🔄 talking to the referee ----- */
async function duPending() {
  if (!duOn() || DU.busy) return;
  DU.pendAt = Date.now();
  let list;
  try { list = await duRpc("duel_pending"); DU.err = DU.err && DU.err.includes("switched on") ? "" : DU.err; }
  catch (e) { if (/switched on/.test(duErr(e))) DU.off = true; return; }
  DU.off = false;
  const me = cloud.user.id;
  DU.out = null; const inv = {};
  for (const v of list || []) {
    if (v.status === "done" && !v.settled) duSettle(v);
    else if (v.status === "invited" && v.prev) {}   // 🔁 lobby offers show in the lobby, not as a pop-up
    else if (v.status === "invited" && v.me === "b") inv[v.id] = v;
    else if (v.status === "invited") DU.out = v;
    else if (v.status === "active" && (!DU.cur || DU.cur.id !== v.id)) duStart(v);
  }
  DU.invites = inv;
  duShowInvite();
  if (duVisible()) renderDuels();
}
function duStart(v) {   // a duel begins (you accepted, or your friend accepted your challenge)
  DU.cur = v; DU.out = null; DU.final = null; DU.lastLog = (v.log || []).length; DU.res = null;
  DU.lobby = null; DU.cd = v.prev ? Date.now() + 3000 : 0;   // 🔁 from the lobby: 3, 2, 1…
  if (state.view !== "casino" || state.casinoPage !== "online") {
    showNotice(`⚔️ Your duel with ${duPerson(v).nick} has started!`);
    state.casinoPage = "online"; showView("casino");
  }
  if (state.ocTab !== "duels") { state.ocTab = "duels"; ocApplyTab(); }
  duLoop();
}
async function duLoop() {   // once a second during a duel: "still here" + timers + the latest state
  if (DU.ticking) return;
  DU.ticking = true;
  while (DU.cur && DU.cur.status === "active") {
    try { duUpdate(await duRpc("duel_tick", { p_id: DU.cur.id })); } catch (e) { console.warn("Duel tick failed:", e); }
    await new Promise(r => setTimeout(r, 1000));
  }
  DU.ticking = false;
}
function duUpdate(v) {
  if (!v || !DU.cur || v.id !== DU.cur.id) return;
  const n = (v.log || []).length;
  if (n > DU.lastLog) { DU.res = { e: v.log[n - 1], at: Date.now(), until: Date.now() + (v.game === "race" ? 1200 : v.game === "dice" ? 3400 : v.game === "chest" ? 3300 : v.game === "vault" ? 3600 : 3000) }; DU.lastLog = n; }
  if (v.game === "dice" && v.my_pick && !(DU.cur && DU.cur.my_pick && DU.cur.round === v.round)) { DU.myRollAt = Date.now(); DU.myRollRound = v.round; }   // 🎲 your dice just landed
  DU.cur = v;
  if (v.status === "done") { DU.final = v; duSettle(v); duLobbyOpen(v); }
  else if (v.status !== "active") { DU.cur = null; }
  if (duVisible()) renderDuels();
}
async function duSettle(v) {   // collect your result once
  if (v.settled || DU["settling" + v.id]) return;
  DU["settling" + v.id] = true;
  try {
    const amt = await duRpc("duel_settle", { p_id: v.id });
    if (typeof amt === "number") {
      const g = state.duels[v.game] || (state.duels[v.game] = { w: 0, l: 0 });
      if (!DU.sess || DU.sess.opp !== v.opp_id) DU.sess = { opp: v.opp_id, nick: duPerson(v).nick, w: 0, l: 0, money: 0 };   // 🔁 this session against this friend
      if (amt > 0) { state.money += amt; g.w++; state.duels.won += amt; DU.sess.w++; DU.sess.money += amt; }
      else { const lose = Math.min(-amt, Math.max(0, state.money)); state.money -= lose; g.l++; state.duels.lost += lose; DU.sess.l++; DU.sess.money -= lose; }
      const xp = Math.floor(v.bet * DU_XP);   // 🎲 Gambler XP: 1/4 of your bet, won or lost (collected once per duel)
      if (xp > 0 && typeof addXpRaw === "function") { addXpRaw(xp); v.xp = xp; if (DU.final && DU.final.id === v.id) DU.final.xp = xp; }
      v.settled = true; updateCounter(); save(); flushSave();
      if (!DU.final || DU.final.id !== v.id) showNotice(amt > 0 ? `⚔️ You won your ${duName(v.game, duGoalOf(v))} duel against ${duPerson(v).nick}: +${fmt(amt)}!` : `⚔️ You lost your ${duName(v.game, duGoalOf(v))} duel against ${duPerson(v).nick}: −${fmt(-amt)}.`);
      if (typeof checkAchievements === "function") checkAchievements();
    }
  } catch (e) { console.warn("Duel settle failed:", e); }
  DU["settling" + v.id] = false;
  if (duVisible()) renderDuels();
}
async function duDo(fn, args, after) {
  if (DU.busy) return;
  DU.busy = true; DU.err = ""; if (duVisible()) renderDuels();
  try { const r = await duRpc(fn, args); if (after) after(r); }
  catch (e) { console.warn("Duel:", e); DU.err = duErr(e); }
  DU.busy = false;
  if (duVisible()) renderDuels();
}
function duChallenge(oppId) {
  const bet = Math.floor(Number(DU.bet));
  if (!(bet >= 1)) { DU.err = "Choose a bet of at least 1."; return renderDuels(); }
  if (bet > state.money) { DU.err = "You don't have enough money for this bet."; return renderDuels(); }
  if (typeof profPushStats === "function") profPushStats();   // the referee checks the money on your profile
  const args = { p_opp: oppId, p_game: DU.game, p_bet: bet };
  if (DU.game === "race") args.p_goal = 42;
  if (DU.game === "dice") args.p_best = DU.best;
  duDo("duel_invite", args, () => { setTimeout(duPending, 300); });
}

/* ----- 📨 a challenge for you (pop-up anywhere in the game) ----- */
function duShowInvite() {
  const ids = Object.keys(DU.invites);
  if (DU.shownInvite && !DU.invites[DU.shownInvite]) {   // it expired or was cancelled
    if (!$("modal").hidden && $("modalBox").querySelector("[data-du-inv]")) hideModal();
    DU.shownInvite = null;
  }
  if (DU.shownInvite || !ids.length || DU.cur || !$("modal").hidden || (typeof ptAtTable === "function" && ptAtTable())) return;   // (not while you're at a 🃏 Play together table)
  const v = DU.invites[ids[0]], p = duPerson(v), g = DU_GAMES[v.game], can = state.money >= v.bet;
  DU.shownInvite = String(v.id);
  showModal(`<div class="duInvite" data-du-inv="${v.id}"><img class="duInvIco" src="${g.ico}" alt="">
    <h2>⚔️ You've been challenged!</h2>
    <div class="duInvWho">${profAvatarImg(p.avatar, "frAv")}<b data-noi18n>${escapeHtml(p.nick)}</b></div>
    <p>challenges you to <b>${duName(v.game, duGoalOf(v), duBestOf(v))}</b> for <b>${fmt(v.bet)}</b>.</p>
    <p class="muted">${duRules(v.game, duGoalOf(v), duBestOf(v))} The winner takes both bets minus a 2% fee.</p>
    <p>🏆 Win: <b>+${fmt(duWinAmt(v.bet))}</b> · 💸 Lose: <b>−${fmt(v.bet)}</b></p>
    ${can ? "" : `<p class="profErr">You need ${fmt(v.bet)} to accept (you have ${fmt(state.money)}).</p>`}
    <p class="muted">Expires in <b id="duInvT">${Math.ceil(v.secs_left || 0)}</b> s</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-du="decline" data-id="${v.id}">Decline</button>
      <button class="btn big" data-du="accept" data-id="${v.id}" ${can ? "" : "disabled"}>⚔️ Accept</button></div></div>`);
  const until = Date.now() + (v.secs_left || 0) * 1000;
  const t = setInterval(() => { const el = $("duInvT"); if (!el) return clearInterval(t); const s = Math.max(0, Math.ceil((until - Date.now()) / 1000)); el.textContent = s;
    if (!s) { clearInterval(t); hideModal(); DU.shownInvite = null; } }, 500);
}

/* ----- 🔁 THE LOBBY after a duel: rematch, another game, or leave ----- */
function duLobbyOpen(v) {
  if (DU.lobby && DU.lobby.prev === v.id) return;
  if (v.reason === "left") { DU.lobby = { prev: v.id, closed: v.won ? "away" : "you_away", game: v.game, bet: v.bet, best: duBestOf(v) }; return; }
  DU.lobby = { prev: v.id, game: v.game, bet: v.bet, best: duBestOf(v), view: null, closed: null, picking: false,
    pg: v.game, pb: duBestOf(v), pbet: String(v.bet), seenOffer: null };
  duLobbyLoop();
}
async function duLobbyLoop() {
  if (DU.lobbyTicking) return;
  DU.lobbyTicking = true;
  while (DU.lobby && !DU.lobby.closed) {
    const L = DU.lobby;
    if (!document.hidden) {
      try { duLobbyGot(L, await duRpc("duel_lobby", { p_prev: L.prev })); }
      catch (e) { if (e && (e.code === "PGRST202" || e.code === "42883")) { DU.lobby = null; if (duVisible()) renderDuels(); break; }   // (the server isn't updated yet: the old Back button)
        console.warn("Lobby:", e); }
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  DU.lobbyTicking = false;
}
function duLobbyGot(L, r) {
  if (!r || DU.lobby !== L) return;
  if (r.next && r.next.status === "active") return duStart(r.next);   // 🔁 the next game started
  if (!r.open) { L.closed = r.why || "gone"; L.view = null; }
  else {
    L.view = r;
    const o = r.offer;
    if (o && o.me === "b" && L.seenOffer !== o.id) {   // a new offer for you
      L.seenOffer = o.id;
      if (!duVisible()) showNotice(duES() ? `⚔️ ${duPerson(o).nick} quiere jugar a ${t(duName(o.game, 42, duBestOf(o)))} por ${fmt(o.bet)}. Abre el Casino online para responder.`
        : `⚔️ ${duPerson(o).nick} wants to play ${duName(o.game, 42, duBestOf(o))} for ${fmt(o.bet)}. Open the Online casino to answer.`);
    }
  }
  if (duVisible()) renderDuels();
}
async function duLobbyDo(fn) {
  if (DU.busy || !DU.lobby) return;
  const L = DU.lobby;
  DU.busy = true; DU.err = ""; if (duVisible()) renderDuels();
  try { const v = await fn(); if (v && v.status === "active") duStart(v); else { try { duLobbyGot(L, await duRpc("duel_lobby", { p_prev: L.prev })); } catch (e) {} } }
  catch (e) { console.warn("Lobby:", e); DU.err = duErr(e); if (/lobby_closed/.test((e && e.message) || "")) L.closed = "gone"; }
  DU.busy = false;
  if (duVisible()) renderDuels();
}
function duLobbyOffer(game, bet, best) {
  if (state.money < bet) { DU.err = "You don't have enough money for this bet."; return renderDuels(); }
  const L = DU.lobby; L.picking = false;
  duLobbyDo(async () => { if (typeof profPushStats === "function") await profPushStats();   // the referee checks the money on your profile
    return duRpc("duel_offer", { p_prev: L.prev, p_game: game, p_bet: bet, p_best: best }); });
}
const duES = () => LANG === "es";
const duSessHtml = () => {
  const S = DU.sess; if (!S) return `<div class="duSess" style="visibility:hidden">·</div>`;   // (the line is kept, so nothing jumps when it arrives)
  const m = `<b class="${S.money >= 0 ? "pos" : "neg"}">${S.money >= 0 ? "+" : "−"}${fmt(Math.abs(S.money))}</b>`, n = escapeHtml(S.nick);
  return `<div class="duSess" data-noi18n>${duES() ? `📊 Sesión: <b>Tú ${S.w} – ${S.l}</b> ${n} · ${m}` : `📊 Session: <b>You ${S.w} – ${S.l}</b> ${n} · ${m}`}</div>`;
};
// ⏱️ countdown ends are fixed once (per offer / per quiet spell), so the page doesn't change every second and isn't redrawn under your fingers
const duEnds = {};
const duEnd = (key, secs) => { const e = Date.now() + (secs || 0) * 1000; if (!duEnds[key] || Math.abs(duEnds[key] - e) > 2500) duEnds[key] = e; return duEnds[key]; };
const duSecs = (key, x) => { const e = duEnd(key, x); return `(<span data-du-t="${e}"></span> s)`; };   // (the number is filled in by the 0.25 s ticker)
function duLobbyBoxHtml(v) {
  const L = DU.lobby, nick = `<b>${escapeHtml(duPerson(v).nick)}</b>`, es = duES();
  if (!L) return `<button class="btn big" data-du="back">⚔️ Back to the online casino</button>`;
  const back = `<button class="btn ghost" data-du="back">🚪 Leave</button>`;
  if (L.closed) {
    const why = L.closed === "opp_left" ? (es ? `${nick} ha salido de la sala.` : `${nick} left the lobby.`)
      : L.closed === "away" ? (es ? `${nick} ya no está.` : `${nick} isn't here any more.`)
      : L.closed === "idle" ? (es ? "La sala se ha cerrado tras un minuto sin nueva partida." : "The lobby closed after a minute without a new game.")
      : (es ? "La sala se ha cerrado." : "The lobby has closed.");
    return `<div class="duLobby">${duSessHtml()}<p class="muted" data-noi18n>${why}</p><button class="btn big" data-du="back">⚔️ Back to the online casino</button></div>`;
  }
  const r = L.view || {}, o = r.offer, busy = DU.busy ? "disabled" : "";
  const what = (x) => `<b>${t(duName(x.game, 42, duBestOf(x)))}</b> · ${fmt(x.bet)}`;
  const same = (x) => x.game === L.game && x.bet === L.bet && duBestOf(x) === L.best;
  let offer = "";
  if (o && o.me === "b") offer = `<div class="duOffer in"><span data-noi18n>${same(o) ? (es ? `🔁 ¡${nick} quiere la revancha!` : `🔁 ${nick} wants a rematch!`) : (es ? `🎮 ${nick} propone ${what(o)}` : `🎮 ${nick} suggests ${what(o)}`)}
      <span class="muted">${duSecs("o" + o.id, o.secs_left)}</span></span>
      <div class="duOfferBtns"><button class="btn" data-du="laccept" ${busy}>✅ Accept</button><button class="btn ghost small" data-du="ldecline" ${busy}>Decline</button></div></div>`;
  else if (o) offer = `<div class="duOffer out"><span data-noi18n>${es ? `⏳ Esperando a ${nick}: ${same(o) ? "🔁 revancha" : what(o)}` : `⏳ Waiting for ${nick}: ${same(o) ? "🔁 rematch" : what(o)}`}
      <span class="muted">${duSecs("o" + o.id, o.secs_left)}</span></span>
      <button class="btn ghost small" data-du="lcancel" ${busy}>Cancel</button></div>`;
  const pick = L.picking ? `<div class="duLPick">
      <div class="duLGames">${Object.entries(DU_GAMES).map(([k, g]) => `<button class="duLGame ${L.pg === k ? "on" : ""}" data-du="lgame" data-g="${k}"><img src="${g.ico}" alt=""><span>${g.name}</span></button>`).join("")}</div>
      ${L.pg === "dice" ? `<div class="duBestPick"><span>Match length:</span>${[3, 5].map(n => `<button class="seg ${L.pb === n ? "on" : ""}" data-du="lbest" data-n="${n}">Best of ${n}</button>`).join("")}</div>` : ""}
      <div class="moneyRow"><input id="duLBet" type="number" min="1" value="${escapeHtml(L.pbet || "")}" aria-label="Bet"><button class="btn" data-du="lsend" ${busy}>📨 Send offer</button></div></div>` : "";
  const here = r.opp_here === false ? (es ? `⏳ Esperando a que vuelva ${nick}…` : `⏳ Waiting for ${nick} to come back…`) : (es ? `🟢 ${nick} está en la sala.` : `🟢 ${nick} is in the lobby.`);
  const ie = r.idle_left != null ? duEnd("idle" + L.prev, r.idle_left) : 0, il = "";
  const closes = r.idle_left != null ? (es ? ` · se cierra en <span data-du-t="${ie}">${il}</span> s` : ` · closes in <span data-du-t="${ie}">${il}</span> s`) : "";
  return `<div class="duLobby">${duSessHtml()}
    <div class="muted duLHere" data-noi18n>${here}${closes}</div>
    <div class="duOfferSlot">${DU.err ? `<div class="duOffer err">❌ ${DU.err}</div>` : offer}</div>
    <div class="duLBtns"><button class="btn big" data-du="rematch" ${busy || (o && o.me === "a" && same(o)) ? "disabled" : ""}>🔁 Rematch <small data-noi18n>${fmt(L.bet)}</small></button>
      <button class="btn ${L.picking ? "" : "ghost"}" data-du="lchange" ${busy}>🎮 Change game</button>${back}</div>
    ${pick}</div>`;
}

/* ----- 🖼️ the page ----- */
const duVisible = () => state.view === "casino" && state.casinoPage === "online" && state.ocTab !== "together" && !document.hidden;
function duFriendsHtml() {
  if (typeof fr === "undefined") return "";
  if (!fr.loaded && !fr.loading) frLoad(true);
  const list = fr.rows.filter(r => r.status === "accepted").map(r => fr.people[frOther(r)]).filter(Boolean)
    .sort((a, b) => ((b.user_id === DU.pick) - (a.user_id === DU.pick)) || (frOnline(b) - frOnline(a)) || String(a.nickname).localeCompare(String(b.nickname)));   // ⚔️ the friend picked on the Friends page comes first
  if (!list.length) return `<p class="muted">You have no friends to challenge yet. Add some in 👤 Profile → 👥 Friends.</p>`;
  const picked = list.find(p => p.user_id === DU.pick);
  return `${picked ? `<p class="duPickHint" data-noi18n>${LANG === "es" ? `⚔️ Elige un juego y una apuesta arriba, y pulsa <b>Retar</b> junto a <b>${escapeHtml(picked.nickname)}</b>.` : `⚔️ Choose a game and a bet above, then press <b>Challenge</b> next to <b>${escapeHtml(picked.nickname)}</b>.`}</p>` : ""}<div class="frList">${list.map(p => `<div class="frRow ${frOnline(p) ? "" : "off"} ${p.user_id === DU.pick ? "pick" : ""}"><span class="frWho">${profAvatarImg(p.avatar, "frAv")}${frDot(p)}<span class="frName" data-noi18n>${escapeHtml(p.nickname)}</span>
      ${"money" in p ? (p.hide_money ? `<span class="frMini muted">🙈 Money hidden</span>` : `<span class="frMini">${profCoinImg(p.coin, "duCoinS")} ${fmt(Number(p.money) || 0)}</span>`) : ""}</span>
    <span class="frBtns">${frOnline(p) ? `<button class="btn small" data-du="challenge" data-id="${p.user_id}" ${DU.busy || DU.out || (typeof ptAtTable === "function" && ptAtTable()) ? "disabled" : ""}><img class="ico" src="assets/duel/ico-duel.webp" alt="">Challenge</button>` : `<span class="muted">Offline</span>`}</span></div>`).join("")}</div>`;
}
function duOddsHtml() {   // what this bet wins or loses
  const b = Math.floor(Number(DU.bet));
  return b >= 1 ? `🏆 Win: <b>+${fmt(duWinAmt(b))}</b> · 💸 Lose: <b>−${fmt(b)}</b> · ⭐ <b>+${Math.floor(b * DU_XP).toLocaleString()}</b> Gambler XP` : "";
}
function duLobbyHtml() {
  const st = state.duels, typed = DU.bet;   // the box keeps DU.bet up to date (input event)
  const games = Object.entries(DU_GAMES).map(([k, g]) => `<button class="duGame ${DU.game === k ? "on" : ""}" data-du="game" data-g="${k}"><img src="${g.ico}" alt=""><b>${g.name}</b><span>${duRules(k, 42, k === "dice" ? DU.best : 3)}</span>
    <span class="duRec">🏆 ${st[k].w} · ❌ ${st[k].l}</span></button>`).join("");
  const best = DU.game === "dice" ? `<div class="duBestPick"><span>Match length:</span>${[3, 5].map(n =>
    `<button class="seg ${DU.best === n ? "on" : ""}" data-du="best" data-n="${n}">Best of ${n}</button>`).join("")}</div>` : "";
  return `<div class="card"><h3 style="margin-top:0">1. Choose a game</h3><div class="duGames">${games}</div>${best}</div>
    <div class="card"><h3 style="margin-top:0">2. Your bet</h3>
      <div class="moneyRow"><input id="duBet" type="number" min="1" placeholder="Amount" value="${escapeHtml(typed || "")}" aria-label="Bet">
        <button class="btn ghost small" data-du="pct" data-p="0.01">1%</button><button class="btn ghost small" data-du="pct" data-p="0.1">10%</button>
        <button class="btn ghost small" data-du="pct" data-p="0.25">25%</button><button class="btn ghost small" data-du="pct" data-p="0.5">50%</button></div>
      <div class="muted">You have ${fmt(state.money)}. Your friend must have at least the same. The winner takes both bets minus a 2% fee.</div>
      <div class="duOdds" id="duOdds">${duOddsHtml()}</div></div>
    ${DU.out ? `<div class="card duWait"><img src="${DU_GAMES[DU.out.game].ico}" alt=""><div><b>⏳ Waiting for <span data-noi18n>${escapeHtml(duPerson(DU.out).nick)}</span> to accept…</b>
        <div class="muted">${duName(DU.out.game, duGoalOf(DU.out), duBestOf(DU.out))} · bet ${fmt(DU.out.bet)} · expires in <span data-du-t="${Date.now() + (DU.out.secs_left || 0) * 1000}">${Math.ceil(DU.out.secs_left || 0)}</span> s</div></div>
        <button class="btn ghost small" data-du="cancel" data-id="${DU.out.id}">Cancel</button></div>` : ""}
    <div class="card"><h3 style="margin-top:0">3. Challenge a friend</h3>${duFriendsHtml()}</div>
    <div class="card duStats"><span>✊ Rock Paper Scissors: <b>${st.rps.w}</b> won · <b>${st.rps.l}</b> lost</span><span>🎲 Dice Battle: <b>${st.dice.w}</b> won · <b>${st.dice.l}</b> lost</span>
      <span>💰 Bluff Chest: <b>${st.chest.w}</b> won · <b>${st.chest.l}</b> lost</span><span>🏁 Race to 42: <b>${st.race.w}</b> won · <b>${st.race.l}</b> lost</span><span>🔐 Safe Cracker: <b>${st.vault.w}</b> won · <b>${st.vault.l}</b> lost</span>
      <span>💰 Won <b>${fmt(st.won)}</b> · lost <b>${fmt(st.lost)}</b></span></div>`;
}
// 💰 Bluff Chest: odd rounds a hides and b guesses, even rounds the other way round (both always hide equally often).
// The hider hides the coin and may put a ✨ sparkle on any chest (a tip or a trick); then the guesser guesses.
const duChestRole = (v) => ((v.round % 2 === 1) === (v.me === "a") ? "hide" : "guess");
const duChestPick = (p) => { const [c, h] = String(p || "").split(","); return { coin: c || "", hint: h && h !== "0" ? h : "" }; };
const duSpark = () => `<i class="duSpark"></i>`;
function duChestSel(v) {   // your choice while hiding (reset every round)
  const key = v.id + ":" + v.round;
  if (!DU.chest || DU.chest.key !== key) DU.chest = { key, coin: "", hint: "" };
  return DU.chest;
}
function duChestStage(v, last, fin, showing) {
  const role = duChestRole(v), now = Date.now(), K = ["1", "2", "3"];
  const banner = fin || showing ? "" : `<div class="duRole ${role}"><img src="assets/duel/chest-${role === "hide" ? "gold" : "glass"}.webp" alt=""><span>${role === "hide" ? "You hide" : "You guess"}</span></div>`;
  if (last && (showing || fin)) {   // 🎉 the result: the guessed chest wobbles and opens, then the others show where the coin was
    const hider = last.r % 2 === 1 ? "a" : "b", guesser = hider === "a" ? "b" : "a", { coin, hint } = duChestPick(last[hider]), guess = last[guesser];
    const age = showing && DU.res ? now - DU.res.at : 1e9, fresh = age < 2600;
    const d = (ms) => `--d:${ms - age}ms`;
    return `<div class="duChests reveal">${K.map(k => {
      const open = `assets/duel/chest-${k === coin ? "coin" : "empty"}.webp`, at = k === guess ? 750 : 1500;
      const fx = k === guess ? (k === coin ? `<i class="duBurst" style="${d(at)}"></i>` : `<i class="duDust" style="${d(at)}"></i>`) : "";
      return `<div class="duChest ${k === guess ? "guess" : ""} ${k === coin ? "coin" : ""}">
        ${fresh ? `<img class="duShut${k === guess ? " wob" : ""}" style="${d(at)}" src="assets/duel/chest-closed.webp" alt=""><img class="duOpen" style="${d(at)}" src="${open}" alt="">` : `<img src="${open}" alt="">`}
        ${fresh ? fx : ""}${k === hint ? duSpark() : ""}${k === guess ? `<img class="duGlass" src="assets/duel/chest-glass.webp" alt="">` : ""}</div>`; }).join("")}</div>`;
  }
  if (role === "hide") {
    const mine = duChestPick(v.my_pick), sel = duChestSel(v), done = !!v.my_pick, c = done ? mine.coin : sel.coin, h = done ? mine.hint : sel.hint;
    return `${banner}<div class="duChests">${K.map(k => `<button class="duChest ${k === c ? "on" : ""}" data-du="ccoin" data-k="${k}" ${done || DU.busy || fin ? "disabled" : ""}>
      <img src="assets/duel/chest-closed.webp" alt="">${k === c ? `<img class="duMark" src="assets/duel/chest-gold.webp" alt="">` : ""}${k === h ? duSpark() : ""}</button>`).join("")}</div>`;
  }
  const ready = !!v.opp_moved, hint = ready && v.hint && v.hint !== "0" ? String(v.hint) : "";
  return `${banner}<div class="duChests ${ready ? "" : "waiting"}">${K.map(k => `<button class="duChest ${v.my_pick === k ? "on" : ""}" data-du="pick" data-k="${k}" ${!ready || v.my_pick || DU.busy || fin ? "disabled" : ""}>
    <img src="assets/duel/chest-closed.webp" alt="">${k === hint ? duSpark() : ""}${v.my_pick === k ? `<img class="duMark" src="assets/duel/chest-glass.webp" alt="">` : ""}</button>`).join("")}</div>`;
}
function duChestControls(v, showing) {
  if (showing || duChestRole(v) !== "hide" || v.my_pick) return "";
  const sel = duChestSel(v);
  if (!sel.coin) return "";
  return `<div class="duPicks"><button class="btn big duRoll" data-du="chide" ${DU.busy ? "disabled" : ""}><img class="ico" src="assets/duel/chest-gold.webp" alt=""><span>Hide the coin</span></button>
    <button class="btn ghost" data-du="creset">Start over</button></div>`;
}
function duChestSay(v, showing) {
  const p = duPerson(v), who = `<span data-noi18n>${escapeHtml(p.nick)}</span>`;
  if (showing) { const hider = showing.r % 2 === 1 ? "a" : "b", found = duChestPick(showing[hider]).coin === showing[hider === "a" ? "b" : "a"];
    return found ? (hider === v.me ? "🔍 They found your coin!" : "🎉 You found the coin!") : (hider === v.me ? "😏 They missed: your coin stays hidden!" : "💨 Empty! The coin was elsewhere."); }
  if (duChestRole(v) === "hide") {
    if (v.my_pick) return `⏳ ${who} is guessing…`;
    return duChestSel(v).coin ? `<div>✨ Add a sparkle? (optional)</div><div class="duTip">Tap any chest to put a sparkle on it: the right one or a trick. Then press Hide the coin.</div>` : "🙈 Hide your coin: pick a chest!";
  }
  if (!v.opp_moved) return `⏳ ${who} is hiding the coin…`;
  if (v.my_pick) return null;
  return v.hint && v.hint !== "0" ? `<div>🔍 Find the coin!</div><div class="duTip">${who} put a sparkle on a chest. A tip or a trick?</div>` : "🔍 Find the coin: pick a chest!";
}
function duChestHide() {
  const v = DU.cur; if (!v || v.game !== "chest" || v.my_pick) return;
  const sel = duChestSel(v); if (!sel.coin) return;
  duDo("duel_move", { p_id: v.id, p_pick: `${sel.coin},${sel.hint || 0}` }, duUpdate);
}
// 🏁 Race to 42: totals are the scores, st = {turn, tp}
// the finished turns, from the log: [{who, dice: [..], kind: "bank" / "bust" / "win", pts}]
function duRaceTurns(log) {
  const out = []; let cur = null;
  for (const e of log || []) {
    if (e.start) { out.push({ who: e.who, dice: [], kind: "start", pts: e.start }); continue; }   // ⚖️ the second to roll starts with 4 points
    if (!cur || cur.who !== e.who) cur = { who: e.who, dice: [] };
    if (e.roll) cur.dice.push(e.roll);
    if (e.bust) { out.push({ ...cur, kind: "bust", pts: e.lost || 0 }); cur = null; }
    else if (e.win) { out.push({ ...cur, kind: "win" }); cur = null; }
    else if ("bank" in e) { out.push({ ...cur, kind: "bank", pts: e.bank }); cur = null; }
  }
  return out;
}
function duRaceHtml(v, fin) {
  const p = duPerson(v), me = prof.row || {}, st = v.st || {}, mine = st.turn === v.me, ev = (v.log || [])[(v.log || []).length - 1];
  const goal = duGoalOf(v), tp = st.tp || 0, now = Date.now();
  // ✨ a fresh event animates once; a redraw in the middle carries on where it was (negative delay)
  const age = DU.res && DU.res.e === ev && DU.res.at ? now - DU.res.at : 1e9, fresh = age < 900;
  const fx = (cls) => fresh ? ` ${cls}" style="animation-delay:-${age}ms` : "";
  const pct = (n) => Math.min(100, n / goal * 100);
  const lane = (who, total, name, av) => {
    const turn = !fin && st.turn === who && tp > 0, bust = fresh && ev && ev.bust && ev.who === who;
    return `<div class="duLane${bust ? fx("bust") : ""}">
      ${turn ? `<div class="duGhostBar" style="left:${pct(total)}%;width:${pct(total + tp) - pct(total)}%"></div>
        <div class="duRunner ghost" style="left:calc(${pct(total + tp)}% - 22px)"><img class="duGhostIco" src="assets/duel/race-ghost.webp" alt=""></div>` : ""}
      <div class="duRunner" style="left:calc(${pct(total)}% - 22px)">${profAvatarImg(av, "frAv")}</div>
      <span class="duLaneName" data-noi18n>${escapeHtml(name)}</span><b class="duLaneTot">${total}${turn ? `<small>+${tp}</small>` : ""}</b><img class="duFlag" src="assets/duel/race-flag.webp" alt=""></div>`;
  };
  const mineName = me.nickname || "You", oppSide = v.me === "a" ? "b" : "a";
  let pic = "", say;
  if (!fin && mine && DU.busy) pic = `<img class="duDie big spin" src="assets/duel/die-rolling.webp" alt="">`;   // 🎲 rolling…
  else if (ev && ev.bust) pic = `<img class="duBust${fx("fresh")}" src="assets/duel/race-bust.webp" alt="">`;
  else if (ev && ev.roll) pic = `<img class="duDie big${fx("tumble")}" src="assets/duel/die-${ev.roll}.webp" alt="${ev.roll}">`;
  else if (ev && "bank" in ev) pic = `<img class="duBank${fx("fresh")}" src="assets/duel/race-bank.webp" alt="">`;
  const whoEv = ev ? (ev.who === v.me ? "You" : p.nick) : "";
  const evWho = (txt) => whoEv === "You" ? txt.you : `<span data-noi18n>${escapeHtml(whoEv)}</span> ${txt.them}`;
  const parts = [];
  if (!fin && ev && ev.bust && !st.tp) parts.push(`💥 ${evWho({ you: "You rolled a 1 and lost", them: "rolled a 1 and lost" })} ${ev.lost} points!`);
  if (!fin && ev && "bank" in ev && !st.tp) parts.push(`💰 ${evWho({ you: "You banked", them: "banked" })} ${ev.bank} points.`);
  if (!fin) parts.push(mine ? (st.tp ? `🎲 This turn: <b>${st.tp}</b> points. Roll again or Bank?` : "🎲 Your turn: roll the die!")
    : `⏳ <span data-noi18n>${escapeHtml(p.nick)}</span>'s turn${st.tp ? `: <b>${st.tp}</b> points this turn` : ""}…`);
  const myTotal = v.my_score;
  if (!fin && mine) parts.push(`<span class="duTip">You need <b>${Math.max(0, goal - myTotal - tp)}</b> more · each roll has a 1 in 6 chance to lose ${tp ? `these <b>${tp}</b> points` : "this turn's points"}.</span>`);
  say = parts.length ? parts.map(x => `<div>${x}</div>`).join("") : null;
  // 📜 the last turns, newest first
  const turns = duRaceTurns(v.log).slice(-4).reverse();
  const hist = turns.length ? `<ul class="duHist">${turns.map(t => {
    const you = t.who === v.me, img = t.kind === "bust" ? "race-bust" : t.kind === "win" || t.kind === "start" ? "race-flag" : "race-bank";
    const txt = t.kind === "start" ? (you ? `You start with ${t.pts}` : `starts with ${t.pts}`) : t.kind === "bust" ? (you ? `You lost ${t.pts}` : `lost ${t.pts}`) : t.kind === "win" ? (you ? "You won!" : "won!") : (you ? `You banked ${t.pts}` : `banked ${t.pts}`);
    return `<li class="${t.kind}"><img class="duHIco" src="assets/duel/${img}.webp" alt="">${you ? "" : `<span class="duHWho" data-noi18n>${escapeHtml(p.nick)}</span>`} ${txt} <span class="duHDice">${t.dice.map(n => `<img src="assets/duel/die-${n}.webp" alt="${n}">`).join("")}</span></li>`; }).join("")}</ul>` : "";
  const bankTo = st.tp && mine ? ` → ${myTotal + tp} / ${goal}` : "";
  const controls = fin ? "" : `<div class="duPicks"><button class="btn big duRoll" data-du="roll" ${mine && !DU.busy ? "" : "disabled"}>🎲 Roll</button>
    <button class="btn big duBankBtn" data-du="bank" ${mine && !DU.busy ? "" : "disabled"}><img class="ico" src="assets/duel/race-bank.webp" alt=""><span>Bank${bankTo}</span></button></div>`;
  return { stage: `<div class="duRace">${lane(v.me, v.my_score, mineName, me.avatar)}${lane(oppSide, v.opp_score, p.nick, p.avatar)}<div class="duRacePic">${pic}</div>${hist}</div>`, say, controls };
}
// 🎲 Dice Battle: your dice (or the ones you're shaking) VS theirs; the result rolls in die by die, after a short pause
function duDiceImgs(roll, t0, age, step) {   // t0: first die's delay (ms); age: how long ago it happened (a redraw carries on where it was)
  const r = String(roll).split(","), end = t0 + r.length * step + 600, anim = age < end;
  const dice = r.map((n, i) => `<img class="duDie${n === "1" ? " one" : ""}${anim ? " land" : ""}"${anim ? ` style="--d:${t0 + i * step - age}ms"` : ""} src="assets/duel/die-${n}.webp" alt="${n}">`).join("");
  const sc = duDiceScore(roll);
  return { dice, n: r.length, sum: `<b class="duSum${sc ? "" : " bust"}${anim ? " land" : ""}"${anim ? ` style="--d:${t0 + r.length * step - age}ms"` : ""}>${sc}</b>`, sc, end: end - age };
}
function duDiceStage(v, showing, fin, last) {
  const now = Date.now(), opp = v.me === "a" ? "b" : "a", res = showing || (fin ? last : null);
  const side = (inner, n, cls) => `<div class="duSide duDice n${n} ${cls || ""}">${inner}</div>`;
  if (res && res[v.me] && res[opp]) {   // 🎉 a round result: theirs is revealed now (and yours, if the timer rolled for you)
    const age = showing && DU.res ? now - DU.res.at : 1e9;
    const sawMine = DU.myRollRound === res.r && DU.myRollAt && DU.res && DU.res.at - DU.myRollAt < 20000;
    const m = duDiceImgs(res[v.me], 0, sawMine ? 1e9 : age, 110), t = duDiceImgs(res[opp], 550, age, 150);
    const reveal = Math.max(0, t.end - 400);   // the winner lights up once the last die has landed
    const wl = (who) => !res.w ? "tie" : res.w === who ? "win" : "lose";
    const st = (who) => `${wl(who)}${age < 1e8 && reveal > 0 ? " later" : ""}`;
    const delay = age < 1e8 && reveal > 0 ? ` style="--duRev:${reveal}ms"` : "";
    return `<div class="duSide duDice n${m.n} ${st(v.me)}"${delay}>${m.dice}${m.sum}</div><div class="duVs">VS</div><div class="duSide duDice n${t.n} ${st(opp)}"${delay}>${t.dice}${t.sum}</div>`;
  }
  let mine;
  if (v.my_pick && /^[1-6](,[1-6])+$/.test(v.my_pick)) { const m = duDiceImgs(v.my_pick, 0, now - (DU.myRollAt || 0), 110); mine = side(m.dice + m.sum, m.n); }
  else { const n = DU.diceN; mine = side([6, 5, 4, 3, 2].slice(0, n).map((f, i) => `<img class="duDie ghost${DU.shake ? " shaking" : ""}" style="animation-delay:${-i * 37}ms" src="assets/duel/die-${f}.webp" alt="">`).join(""), n, DU.shake ? "shake" : ""); }
  const theirs = side(`<div class="duDie wait">${v.opp_moved ? "✔️" : "❔"}</div><div class="duDie wait">${v.opp_moved ? "✔️" : "❔"}</div>`, 2, v.opp_moved ? "ready" : "");
  return `${mine}<div class="duVs">VS</div>${theirs}`;
}
function duDiceControls(v, showing) {
  if (v.my_pick || showing) return `<div class="duPicks"><button class="btn big duRoll" data-du="roll" disabled>🎲 Roll</button></div>`;
  const n = DU.diceN;
  return `<div class="duDiceN"><span>Dice:</span>${[2, 3, 4, 5].map(k => `<button class="seg ${n === k ? "on" : ""}" data-du="dicen" data-n="${k}" ${DU.shake ? "disabled" : ""}>${k}</button>`).join("")}</div>
    <div class="duTip">Any 1 scores 0: with ${n} dice that happens ${DU_ZERO[n]}% of the time.</div>
    <div class="duPicks"><button class="btn big duRoll ${DU.shake ? "shaking" : ""}" data-du="roll" ${DU.busy ? "disabled" : ""}>🎲 Roll ${n} dice</button></div>
    <div class="duTip">Hold the button to shake the dice, let go to roll.</div>`;
}
function duRoll() {
  const v = DU.cur; DU.shake = 0;
  if (!v || v.status !== "active" || v.my_pick) return renderDuels();
  duDo("duel_move", { p_id: v.id, p_pick: v.game === "dice" ? String(DU.diceN) : "roll" }, duUpdate);
}
// ✋ hold to shake (dice only; it doesn't change the roll): pressing starts it, letting go anywhere rolls
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest('[data-du="roll"]');
  if (!b || b.disabled || e.button > 0 || !DU.cur || DU.cur.game !== "dice" || DU.cur.my_pick) return;
  DU.shake = Date.now(); renderDuels();
});
document.addEventListener("pointerup", () => { if (DU.shake) duRoll(); });
document.addEventListener("pointercancel", () => { if (DU.shake) { DU.shake = 0; renderDuels(); } });
// round dots (● won ○ to go) for the best-of games; Race to 42 keeps its points
const duScoreHtml = (v, n) => v.game === "race" ? `<span class="duScore">${n}</span>`
  : `<span class="duPips" title="${n} / ${duNeed(v)}">${Array.from({ length: v.game === "chest" ? Math.max(3, v.my_score, v.opp_score) : duNeed(v) }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
/* ----- 🔐 Safe Cracker: both crack the same safe (st = {t: [3 gold marks °], v: [3 speeds °/s, the 2nd negative]}).
   Start → each tumbler's needle spins from 12 o'clock; Stop (button, dial or Space) as it passes the gold mark.
   The game sends how long you waited before each stop; the server works out how far off you were. ----- */
const VAULT_MAX = 8000, VAULT_GOOD = 6;   // ms per tumbler before it stops by itself · ° off that still opens the pin
const duVaultAng = (st, i, ms) => ((((st.v[i] || 0) * ms / 1000) % 360) + 360) % 360;
const duVaultErr = (st, i, ms) => { const d = Math.abs(duVaultAng(st, i, Math.min(VAULT_MAX, ms)) - (st.t[i] || 0)); return Math.round(Math.min(d, 360 - d) * 10) / 10; };
const duVaultSum = (a) => Math.round(a.reduce((s, x) => s + Number(x), 0) * 10) / 10;
function duVaultSt(v) {   // your attempt this round (reset every round)
  const key = v.id + ":" + v.round;
  if (!DU.vt || DU.vt.key !== key) {
    DU.vt = { key, phase: "ready", i: 0, t0: 0, stops: [], errs: [], until: 0 };
    if (v.my_pick && /^\d+,\d+,\d+$/.test(v.my_pick) && v.st && v.st.v) {   // already sent (e.g. after a reload)
      DU.vt.stops = v.my_pick.split(",").map(Number); DU.vt.errs = DU.vt.stops.map((ms, i) => duVaultErr(v.st, i, ms)); DU.vt.phase = "done";
    } else if (v.my_pick && /^go:/.test(v.my_pick)) DU.vt.phase = "lost";   // started on another page load: that attempt can't be finished
  }
  return DU.vt;
}
const duPin = (err, cls = "") => `<span class="vPin ${cls}"><img src="assets/duel/vault-pin${err != null && err <= VAULT_GOOD ? "-open" : ""}.webp" alt="">${err != null ? `<b class="${err <= 1 ? "perfect" : err <= VAULT_GOOD ? "good" : "off"}">${err.toFixed(1)}°</b>` : "<b>&nbsp;</b>"}</span>`;
function duVaultStage(v, showing, fin, last) {
  const res = showing || (fin ? last : null), p = duPerson(v), opp = v.me === "a" ? "b" : "a";
  if (res && res.xa) {   // 🎉 the round's result: both attempts side by side
    const mine = res["x" + v.me] || [], theirs = res["x" + opp] || [], wl = (who) => !res.w ? "tie" : res.w === who ? "win" : "lose";
    const row = (name, x, who, noi) => `<div class="vRes ${wl(who)}"><span class="vName"${noi ? " data-noi18n" : ""}>${name}</span><span class="vPins">${x.map(e => duPin(Number(e))).join("")}</span><b class="vTot">${duVaultSum(x).toFixed(1)}°</b></div>`;
    return `<div class="vlt res">${row(escapeHtml((prof.row || {}).nickname || "You"), mine, v.me, true)}${row(escapeHtml(p.nick), theirs, opp, true)}</div>`;
  }
  const S = duVaultSt(v), st = v.st || { t: [0, 0, 0], v: [0, 0, 0] }, i = Math.min(2, S.i);
  const showT = S.phase === "play" || S.phase === "between";
  const pins = [0, 1, 2].map(k => duPin(S.errs[k] ?? null, k === S.i && S.phase === "play" ? "cur" : "")).join("");
  const oppSt = v.opp_done ? "✔️" : v.opp_moved ? "…" : "";
  return `<div class="vlt"><div class="vDial ${S.phase}" data-du="vstop">
      <img class="vDialImg" src="assets/duel/vault-dial.webp" alt="" draggable="false">
      ${showT ? `<div class="vRot" style="transform:rotate(${st.t[i]}deg)"><img class="vTarget" src="assets/duel/vault-target.webp" alt="" draggable="false"></div>` : ""}
      <div class="vRot" id="vNeedleRot"><img class="vNeedle" src="assets/duel/vault-needle.webp" alt="" draggable="false"></div></div>
    <div class="vSide"><div class="vPins">${pins}</div>${S.phase === "play" || S.phase === "between" ? `<div class="vTum">${i + 1} / 3</div>` : ""}
      <div class="vOpp"><span data-noi18n>${escapeHtml(p.nick)}</span> <span class="vOppSt">${oppSt}</span></div></div></div>`;
}
function duVaultControls(v, showing) {
  if (showing) return "";
  const S = duVaultSt(v);
  if (S.phase === "ready") return `<div class="duPicks"><button class="btn big duRoll" data-du="vgo" ${DU.busy ? "disabled" : ""}><img class="ico" src="assets/duel/vault-pin-open.webp" alt=""><span>Start cracking</span></button></div>
    <div class="duTip">3 tumblers, each faster (the middle one spins backwards). Tap Stop, the dial or Space when the needle reaches the gold mark.</div>`;
  if (S.phase === "play" || S.phase === "between") return `<div class="duPicks"><button class="btn big duRoll vStopBtn" data-du="vstop" ${S.phase === "play" ? "" : "disabled"}>Stop</button></div>`;
  return "";
}
function duVaultSay(v, showing) {
  const p = duPerson(v), who = `<span data-noi18n>${escapeHtml(p.nick)}</span>`;
  if (showing) { const me = duVaultSum(showing["x" + v.me] || []), th = duVaultSum(showing["x" + (v.me === "a" ? "b" : "a")] || []);
    return `<div>${!showing.w ? "🤝 Same score! Play again." : showing.w === v.me ? "✅ You win this round!" : "❌ They win this round."}</div><div class="duTip">You were ${me.toFixed(1)}° off in total, they were ${th.toFixed(1)}° off.</div>`; }
  const S = duVaultSt(v);
  if (S.phase === "ready") return "🔐 Crack the safe: stop the needle on the gold mark!";
  if (S.phase === "play") return `Tumbler ${S.i + 1} of 3: stop on the gold mark!`;
  if (S.phase === "between") { const e = S.errs[S.errs.length - 1]; return e <= 1 ? "✨ Perfect!" : e <= VAULT_GOOD ? `🔓 Click! ${e.toFixed(1)}° off.` : `🔒 ${e.toFixed(1)}° off.`; }
  if (S.phase === "lost") return "⏳ This attempt was interrupted. Waiting for the next safe…";
  return `<div>${S.errs.length ? `Done: ${duVaultSum(S.errs).toFixed(1)}° off in total.` : ""}</div><div class="duTip">⏳ Waiting for ${who}…</div>`;
}
// ⏱️ the needle: painted every frame from the time since this tumbler started (no redraw of the page)
function duVaultPaint() {
  const v = DU.cur, S = DU.vt, el = document.getElementById("vNeedleRot");
  if (!el || !v || v.game !== "vault" || !S || !v.st || !v.st.v) return;
  const now = performance.now();
  let ms = 0;
  if (S.phase === "play") { ms = now - S.t0; if (ms >= VAULT_MAX) return duVaultStop(S.t0 + VAULT_MAX); }
  else if (S.phase === "between") ms = S.stops[S.stops.length - 1];
  else if (S.phase === "ready" || S.phase === "lost") ms = 0;
  else ms = S.stops[2] || 0;
  const i = S.phase === "done" || S.phase === "sending" ? 2 : Math.min(2, S.i);
  el.style.transform = `rotate(${duVaultAng(v.st, i, ms)}deg)`;
  if (S.phase === "between" && now >= S.until) {   // next tumbler, or send the attempt
    if (S.i < 2) { S.i++; S.phase = "play"; S.t0 = performance.now(); renderDuels(); }
    else { S.phase = "sending"; renderDuels(); duDo("duel_move", { p_id: v.id, p_pick: S.stops.map(Math.round).join(",") }, (r) => { S.phase = "done"; duUpdate(r); }); }
  }
}
function duVaultLoop() { duVaultPaint(); if (DU.cur && DU.cur.game === "vault" && DU.cur.status === "active") requestAnimationFrame(duVaultLoop); else DU.vtLoop = false; }
function duVaultStop(at) {
  const v = DU.cur, S = DU.vt; if (!v || !S || S.phase !== "play") return;
  const ms = Math.max(0, Math.min(VAULT_MAX, at - S.t0));
  S.stops.push(ms); S.errs.push(duVaultErr(v.st, S.i, ms)); S.phase = "between"; S.until = performance.now() + 900;
  renderDuels();
}
function duVaultGo() {
  const v = DU.cur; if (!v || v.game !== "vault") return;
  const S = duVaultSt(v); if (S.phase !== "ready") return;
  duDo("duel_move", { p_id: v.id, p_pick: "go" }, (r) => {
    S.phase = "play"; S.i = 0; S.t0 = performance.now(); duUpdate(r);
    const st = document.querySelector(".duMatch.vault .duStage"); if (st) st.scrollIntoView({ block: "start", behavior: "auto" });   // 📱 dial and Stop on screen (no scrolling mid-spin)
    if (!DU.vtLoop) { DU.vtLoop = true; requestAnimationFrame(duVaultLoop); }
  });
}
// ✋ stop as soon as the finger / mouse goes down (not on release), or with Space
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest('[data-du="vstop"]') || e.button > 0) return;
  e.preventDefault(); duVaultStop(e.timeStamp || performance.now());
});
document.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || !DU.cur || DU.cur.game !== "vault" || !DU.vt || DU.vt.phase !== "play" || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) return;
  e.preventDefault(); duVaultStop(e.timeStamp || performance.now());
});
function duMatchHtml(v) {
  const g = DU_GAMES[v.game], p = duPerson(v), me = prof.row || {}, now = Date.now();
  const showing = DU.res && now < DU.res.until ? DU.res.e : null, fin = v.status === "done";
  const last = fin ? (v.log || [])[(v.log || []).length - 1] : showing;
  const mine = last ? last[v.me] : v.my_pick, theirs = last ? last[v.me === "a" ? "b" : "a"] : (v.opp_moved ? "?" : null);
  let say;
  if (fin) say = v.won ? `🏆 You won the duel! +${fmt(duWinAmt(v.bet))}` : `💸 You lost the duel. −${fmt(v.bet)}`;
  else if (v.game === "race") say = null;
  else if (v.game === "vault") say = duVaultSay(v, showing);
  else if (showing && v.game === "chest") say = duChestSay(v, showing);
  else if (showing) say = !showing.w ? (v.game === "rps" ? "🤝 Draw! Play again." : "🤝 Same total! Roll again.") : showing.w === v.me ? "✅ You win this round!" : "❌ They win this round.";
  else if (v.game === "chest") say = duChestSay(v, null);
  else if (v.my_pick) say = `⏳ Waiting for <span data-noi18n>${escapeHtml(p.nick)}</span>…`;
  else say = v.game === "rps" ? "Pick your hand!" : "Pick your dice and roll!";
  const tk = v.id + ":" + v.round + ":" + v.status + (v.game === "chest" ? ":" + !!(duChestRole(v) === "hide" ? v.my_pick : v.opp_moved) : "");   // (Bluff Chest: the guesser's 15 s start once the coin is hidden)   // the end of this round's timer, fixed once (so the page only changes when something happens)
  if (DU.tKey !== tk) { DU.tKey = tk; DU.tEnd = now + (v.secs_left || 0) * 1000; }
  const left = fin || (showing && v.game !== "race") ? "" : `<span class="duTimer">⏱️ <b data-du-t="${DU.tEnd}"></b></span>`;
  const race = v.game === "race" ? duRaceHtml(v, fin) : null;
  if (race && race.say) say = race.say;
  const stage = race ? race.stage : v.game === "vault" ? duVaultStage(v, showing, fin, last) : v.game === "chest" ? duChestStage(v, last, fin, showing) : v.game === "rps"
    ? `<div class="duSide">${duHand(mine)}</div><div class="duVs">VS</div><div class="duSide">${duHand(theirs, true)}</div>`
    : duDiceStage(v, showing, fin, last);
  const controls = fin
    ? `<div class="duEnd">${v.reason === "left" ? `<p>${v.won ? "Your friend left the duel." : "You were away for too long."}</p>` : v.reason === "resign" ? `<p>${v.won ? "Your friend gave up." : "You gave up."}</p>` : ""}
        <p class="duXp" id="duXp" ${v.xp ? "" : `style="visibility:hidden"`}>+${(v.xp || 0).toLocaleString()} Gambler XP</p>
        <div id="duLobbyBox">${duLobbyBoxHtml(v)}</div></div>`
    : race ? race.controls : v.game === "vault" ? duVaultControls(v, showing) : v.game === "chest" ? duChestControls(v, showing)
    : v.game === "rps"
      ? `<div class="duPicks">${DU_PICKS.map(k => `<button class="duPick ${v.my_pick === k ? "on" : ""}" data-du="pick" data-k="${k}" ${v.my_pick || showing || DU.busy ? "disabled" : ""}><img src="assets/duel/hand-${k}.webp" alt=""><span>${k[0].toUpperCase() + k.slice(1)}</span></button>`).join("")}</div>`
      : duDiceControls(v, showing);
  return `<div class="card duMatch ${v.game}" ${fin ? `data-fin="${v.id}"` : ""} style="background-image:url('${g.bg}')">
    <div class="duTop"><div class="duPl">${profAvatarImg(me.avatar, "frAv")}<b data-noi18n>${escapeHtml(me.nickname || "You")}</b>${duScoreHtml(v, v.my_score)}</div>
      <div class="duMid"><b>${DU_GAMES[v.game].name}</b><span>${v.game === "race" ? `First to ${duGoalOf(v)} · Bet ${fmt(v.bet)}` : v.game === "dice" ? `Round ${v.round} · Best of ${duBestOf(v)} · Bet ${fmt(v.bet)}` : `Round ${v.round} · Bet ${fmt(v.bet)}`}</span>${left}</div>
      <div class="duPl r">${duScoreHtml(v, v.opp_score)}<b data-noi18n>${escapeHtml(p.nick)}</b>${profAvatarImg(p.avatar, "frAv")}</div></div>
    <div class="duStage">${stage}</div>
    ${DU.cd && Date.now() < DU.cd && !fin ? `<div class="duCount"><b data-du-cd="${DU.cd}">${Math.ceil((DU.cd - Date.now()) / 1000)}</b><span>Get ready!</span></div>` : ""}
    <div class="duSay ${fin ? (v.won ? "win" : "lose") : ""}">${say}</div>
    ${controls}
    ${fin ? "" : `<button class="btn ghost small duGiveUp" data-du="resign">Give up</button>`}</div>`;
}
// 🔒 what stops you from playing online (not signed in, no profile, switched off): the card to show instead, or ""
function ocGate(off) {
  if (typeof cloud !== "object" || !cloud.sb || !cloud.user) return `<div class="card"><p>Sign in with Google and create your profile to play against your friends.</p><button class="btn" data-du="signin"><span class="gIcon">G</span>Sign in with Google</button></div>`;
  if (!prof.row) return `<div class="card"><p>Create your profile first (👤 Profile: choose a nickname). Then add friends and challenge them.</p><button class="btn" data-du="profile">👤 Open my profile</button></div>`;
  if (prof.friendsOn === false || off) return `<div class="card"><p>The online casino isn't switched on yet. Please try again later.</p></div>`;
  return "";
}
function renderDuels() {
  const box = $("duelsBox"); if (!box) return;
  const typing = document.activeElement && (document.activeElement.id === "duBet" || (document.activeElement.id === "duLBet" && Date.now() - (DU.typedAt || 0) < 1500));   // (lobby bet box: only while you're actually typing)
  let body = ocGate(DU.off);
  if (body) {}
  else if (DU.final) {
    if (typing) return;
    // 🔁 the result screen is already up: only the lobby part (and the XP line) change, the table and its background stay as they are
    const lb = $("duLobbyBox"), card = box.querySelector(`.duMatch[data-fin="${DU.final.id}"]`);
    if (lb && card) {
      const h = duLobbyBoxHtml(DU.final);
      if (h !== DU.lobbyHtml) { DU.lobbyHtml = h; lb.innerHTML = h; box.querySelectorAll("[data-du-t]").forEach(el => { el.textContent = Math.max(0, Math.ceil((Number(el.dataset.duT) - Date.now()) / 1000)); }); }
      const xp = $("duXp"); if (xp && DU.final.xp) { xp.textContent = `+${DU.final.xp.toLocaleString()} Gambler XP`; xp.style.visibility = ""; }
      return;
    }
    body = duMatchHtml(DU.final); DU.lobbyHtml = null;
  }
  else if (DU.cur) body = duMatchHtml(DU.cur);
  else { if (typing) return; body = duLobbyHtml(); }
  const html = `${DU.err && !DU.final ? `<div class="card profErr">❌ ${DU.err}</div>` : ""}${body}`;   // (in the 🔁 lobby the error shows inside it)
  if (html === DU.html && box.firstChild) return;   // nothing changed: don't redraw (keeps the dice and hands from popping again)
  DU.html = html; box.innerHTML = html;
  duVaultPaint();   // 🔐 put the needle where it is right now (it's painted every frame, not part of the page)
  duMoneyTick();
  box.querySelectorAll("[data-du-t]").forEach(el => { el.textContent = Math.max(0, Math.ceil((Number(el.dataset.duT) - Date.now()) / 1000)); });
}
// ⏱️ the countdowns on the page tick by themselves
setInterval(() => { if (DU.shake && DU.cur && DU.cur.status === "active" && DU.tEnd - Date.now() < 700) duRoll();   // ⏱️ still shaking when time runs out: roll
  if (DU.cur && DU.cur.game === "chest" && DU.cur.status === "active" && !DU.cur.my_pick && DU.chest && DU.chest.coin && !DU.busy && DU.tEnd - Date.now() < 700) duChestHide();   // ⏱️ coin chosen but Hide not pressed: hide it
  document.querySelectorAll("[data-du-t]").forEach(el => { const s = Math.max(0, Math.ceil((Number(el.dataset.duT) - Date.now()) / 1000)); if (el.textContent !== String(s)) el.textContent = s; });
  document.querySelectorAll("[data-du-cd]").forEach(el => { const s = Math.max(1, Math.ceil((Number(el.dataset.duCd) - Date.now()) / 1000)); if (el.textContent !== String(s)) el.textContent = s; });
  if (DU.cd && Date.now() >= DU.cd) { DU.cd = 0; if (duVisible()) renderDuels(); }   // 🔁 countdown over: play
  if (DU.res && Date.now() >= DU.res.until && duVisible()) { DU.res = null; renderDuels(); } }, 250);

/* ----- 🔘 clicks ----- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-du]"); if (!b) return;
  const inPage = $("onlineCasino") && $("onlineCasino").contains(b), inModal = $("modalBox").contains(b);
  if (!inPage && !inModal) return;
  const k = b.dataset.du, id = Number(b.dataset.id);
  if (k === "signin" && typeof cloudSignIn === "function") cloudSignIn();
  if (k === "profile") showView("profile");
  if (k === "game") { DU.game = b.dataset.g; renderDuels(); }
  if (k === "pct") { DU.bet = String(Math.max(1, Math.floor(state.money * Number(b.dataset.p)))); DU.err = ""; renderDuels(); }
  if (k === "challenge") duChallenge(b.dataset.id);
  if (k === "cancel") duDo("duel_cancel", { p_id: id }, () => { DU.out = null; });
  if (k === "accept" || k === "decline") {
    const inv = DU.invites[id]; hideModal(); DU.shownInvite = null; delete DU.invites[id];
    if (k === "accept" && inv && state.money < inv.bet) return;
    duDo("duel_respond", { p_id: id, p_accept: k === "accept" }, (v) => { if (v && v.status === "active") duStart(v); });
  }
  if (k === "pick" && DU.cur) duDo("duel_move", { p_id: DU.cur.id, p_pick: b.dataset.k }, duUpdate);
  if (k === "roll" && DU.cur) duRoll();
  if (k === "ccoin" && DU.cur && DU.cur.game === "chest") { const sel = duChestSel(DU.cur), c = b.dataset.k;   // 💰 1st tap: the coin; then taps place / move / remove the sparkle
    if (!sel.coin) sel.coin = c; else sel.hint = sel.hint === c ? "" : c; renderDuels(); }
  if (k === "chide") duChestHide();
  if (k === "vgo") duVaultGo();
  if (k === "vstop" && e.detail === 0) duVaultStop(performance.now());   // (keyboard Enter; taps stop on pointerdown)
  if (k === "creset" && DU.cur) { DU.chest = null; renderDuels(); }
  if (k === "best") { DU.best = Number(b.dataset.n) === 5 ? 5 : 3; state.duBest = DU.best; save(); renderDuels(); }
  if (k === "dicen") { DU.diceN = Math.max(2, Math.min(5, Number(b.dataset.n) || 3)); state.duDiceN = DU.diceN; save(); renderDuels(); }
  if (k === "bank" && DU.cur) duDo("duel_move", { p_id: DU.cur.id, p_pick: "bank" }, duUpdate);
  if (k === "resign" && DU.cur) showModal(`<h2>Give up?</h2><p>Your friend wins the duel and your bet of <b>${fmt(DU.cur.bet)}</b>.</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-modal="close">Keep playing</button><button class="btn dangerBtn" data-du="resignYes">Give up</button></div>`);
  if (k === "resignYes" && DU.cur) { hideModal(); duDo("duel_cancel", { p_id: DU.cur.id }, duUpdate); }
  if (k === "back") { if (DU.lobby && !DU.lobby.closed) duRpc("duel_lobby_leave", { p_prev: DU.lobby.prev }).catch(() => {});   // 🚪 leave the lobby
    DU.final = null; DU.cur = null; DU.res = null; DU.lobby = null; DU.sess = null; duPending(); renderDuels(); }
  if (k === "rematch" && DU.lobby) duLobbyOffer(DU.lobby.game, DU.lobby.bet, DU.lobby.best);
  if (k === "lchange" && DU.lobby) { DU.lobby.picking = !DU.lobby.picking; renderDuels(); }
  if (k === "lgame" && DU.lobby) { DU.lobby.pg = b.dataset.g; renderDuels(); }
  if (k === "lbest" && DU.lobby) { DU.lobby.pb = Number(b.dataset.n) === 5 ? 5 : 3; renderDuels(); }
  if (k === "lsend" && DU.lobby) { const bet = Math.floor(Number(DU.lobby.pbet));
    if (!(bet >= 1)) { DU.err = "Choose a bet of at least 1."; return renderDuels(); }
    if (bet > state.money) { DU.err = "You don't have enough money for this bet."; return renderDuels(); }
    duLobbyOffer(DU.lobby.pg, bet, DU.lobby.pg === "dice" ? DU.lobby.pb : 3); }
  if (k === "laccept" && DU.lobby && DU.lobby.view && DU.lobby.view.offer) { const o = DU.lobby.view.offer;
    if (state.money < o.bet) { DU.err = "You don't have enough money for this bet."; return renderDuels(); }
    duLobbyDo(async () => { if (typeof profPushStats === "function") await profPushStats(); return duRpc("duel_respond", { p_id: o.id, p_accept: true }); }); }
  if (k === "ldecline" && DU.lobby && DU.lobby.view && DU.lobby.view.offer) duLobbyDo(() => duRpc("duel_respond", { p_id: DU.lobby.view.offer.id, p_accept: false }));
  if (k === "lcancel" && DU.lobby && DU.lobby.view && DU.lobby.view.offer) duLobbyDo(() => duRpc("duel_cancel", { p_id: DU.lobby.view.offer.id }));
});
document.addEventListener("input", (e) => { if (e.target.id === "duLBet" && DU.lobby) { DU.lobby.pbet = e.target.value; DU.err = ""; DU.typedAt = Date.now(); return; }
  if (e.target.id === "duBet") { DU.bet = e.target.value; if (DU.err) { DU.err = ""; } const o = $("duOdds"); if (o) o.innerHTML = duOddsHtml(); } });

/* ----- 🎰 the page switch on the left of the Casino ----- */
function duApplyPage() {
  const online = state.casinoPage === "online";
  $("casinoView").classList.toggle("onlineMode", online);
  $("onlineCasino").hidden = !online;
  ocNav();
  if (online) ocApplyTab();
}
// the left menu: Casino · Online casino (open) › Duels / Play together (the one you're on is gold)
function ocNav() {
  const online = state.casinoPage === "online", tab = state.ocTab === "together" ? "together" : "duels";
  if ($("casTabs")) $("casTabs").classList.toggle("onl", online);   // (phone: Casino · Duels · Play together while you're online)
  document.querySelectorAll("#casTabs [data-caspage]").forEach(b => {
    const on = b.dataset.octab ? online && b.dataset.octab === tab : b.dataset.caspage === "casino" && !online;
    b.classList.toggle("active", on);
    b.classList.toggle("open", !b.dataset.octab && b.dataset.caspage === "online" && online);
  });
}
// ⚔️ Duels / 🃏 Play together: the two pages of the online casino
function ocApplyTab() {
  const tog = state.ocTab === "together";
  if (!$("duelsBox")) return;
  $("duelsBox").hidden = tog; $("bjtBox").hidden = !tog;
  ocNav();
  if (state.casinoPage !== "online") return;
  if (tog) { if (typeof renderBjt === "function") { renderBjt(); bjtPending(); } }
  else { renderDuels(); duPending(); }
}
(function duSetup() {
  const view = $("casinoView");
  if ($("casTabs")) return;
  const layout = document.createElement("div"); layout.className = "subLayout"; layout.id = "casLayout";
  layout.innerHTML = `<nav class="subNav" id="casTabs"><button class="subTab" data-caspage="casino"><img class="ico" src="assets/icons/ico-ui-casino.webp" alt="">Casino</button>
    <button class="subTab" data-caspage="online"><img class="ico" src="assets/duel/ico-duel.webp" alt="">Online casino</button>
    <button class="subTab subSub" data-caspage="online" data-octab="duels"><img class="ico" src="assets/duel/ico-duel.webp" alt="">Duels</button>
    <button class="subTab subSub" data-caspage="online" data-octab="together"><img class="ico" src="assets/duel/ico-bjm.webp" alt="">Play together<span class="ocDot" id="ocDot" hidden></span></button></nav><div class="subMain" id="casMain"></div>`;
  const main = layout.querySelector("#casMain");
  [...view.children].filter(el => !el.classList.contains("debtBanner")).forEach(el => main.appendChild(el));
  const oc = document.createElement("div"); oc.id = "onlineCasino"; oc.hidden = true; main.appendChild(oc);
  oc.innerHTML = `<div class="card duHead"><img src="assets/duel/ico-duel.webp" alt=""><div><h2 style="margin:0">Online casino</h2>
      <div class="muted">Play with your friends: duel them, or sit together at a blackjack or Hold'em table.</div></div>
      <div class="duMoney" title="Your money">${profCoinImg(profCoin(), "duMoneyI")}<b id="duMoney" data-noi18n></b></div></div>

    <div id="duelsBox"></div><div id="bjtBox" hidden></div>`;

  view.appendChild(layout);
  layout.querySelector("#casTabs").addEventListener("click", (e) => {
    const t = e.target.closest("[data-caspage]"); if (!t) return;
    state.casinoPage = t.dataset.caspage; if (t.dataset.octab) state.ocTab = t.dataset.octab; save(); duApplyPage();
  });
  duApplyPage();
})();
const duShowViewOrig = showView;
showView = function (v) { duShowViewOrig(v); if (v === "casino") duApplyPage(); };

/* ----- ⏱️ checking for challenges and results ----- */
setInterval(() => {
  if (document.hidden || !duOn() || DU.cur) return;
  const every = DU.out || duVisible() ? 2500 : 6000;   // faster while waiting for an answer or looking at the page
  if (Date.now() - DU.pendAt >= every - 100) duPending();
}, 1000);
// 💰 your money, live, at the top of the online casino (filled in here so the page itself doesn't redraw every second)
function duMoneyTick() { const m = $("duMoney"); if (m) { const t = fmt(state.money); if (m.textContent !== t) m.textContent = t; } }
setInterval(duMoneyTick, 500);
