/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🎁 GIFTS (👤 Profile → 👥 Friends → 🎁 Gifts) and 🐼 BAO the panda mail carrier.
   · 🎁 Gift Factory (⭐ special building, 50 scoin, unlocks with your first friend): send each friend 1 gift every 24 hours.
   · Gifts wait in the friend's inbox (a red dot on 👤) until they open them, one by one or all in a row.
     The database rolls each gift (docs/supabase-gifts.sql): Common 50% · Rare 30% · Epic 14% · Legendary 5% · 🐼 Bao 1%.
     The rarity pays minutes of the receiver's own income, like the pirate loot box. A player gets at most 20 gifts a day.
   · 🐼 Bao (a pet, stays through prestige): lives at the top of the Gifts section. Every 24 hours he takes a gift to the
     friend you haven't sent one to for the longest (no Gift Factory needed). Click him to pet him.
   ===================================================================== */
const GIFT_PRICE = 50000000;   // 50 scoin
const GIFT_TIERS = {
  common:    { name: "Common",    min: [40, 60] },
  rare:      { name: "Rare",      min: [60, 90] },
  epic:      { name: "Epic",      min: [90, 120] },
  legendary: { name: "Legendary", min: [180, 180] },
  pet:       { name: "Bao!" },
};
if (!state.gifts || typeof state.gifts !== "object") state.gifts = {};
for (const k of ["sent", "opened", "earned"]) state.gifts[k] = state.gifts[k] || 0;
if (!state.bao || typeof state.bao !== "object") state.bao = {};
const GF = { inbox: [], sent: {}, loaded: false, loading: false, off: false, busy: false, err: "", at: 0, skew: 0 };
const giftRpc = async (fn, args) => { const { data, error } = await cloud.sb.rpc(fn, args || {}); if (error) throw error; return data; };
const giftOwned = () => !!(state.special && state.special.giftfactory);
const giftSignedIn = () => typeof profSignedIn === "function" && profSignedIn() && prof.row && prof.friendsOn !== false;
const giftFriends = () => (typeof fr === "object" ? fr.rows.filter(r => r.status === "accepted").map(r => fr.people[frOther(r)] || { user_id: frOther(r), nickname: "…" }) : []);
function giftUnlocked() {
  if (!state.gifts.hadFriend && giftFriends().length) { state.gifts.hadFriend = true; save(); }
  return giftOwned() || !!state.gifts.hadFriend;
}
const giftWaiting = () => GF.inbox.length;
const baoOwned = () => !!state.bao.owned;
const baoOn = () => baoOwned() && !state.bao.off;
const baoName = () => String(state.bao.name || "").replace(/[<>"'`&]/g, "").trim().slice(0, 16) || "Bao";
// when you can send this friend the next gift (local time; the database's clock decides)
const giftNextAt = (uid) => GF.sent[uid] ? Date.parse(GF.sent[uid]) - GF.skew + 864e5 : 0;
const giftReady = (uid) => giftNextAt(uid) <= Date.now();
const giftClock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} h ${m} min` : `${Math.max(1, m)} min`; };
function giftErr(e) {
  const m = (e && e.message) || "";
  if (/cooldown/.test(m)) return "You already sent this friend a gift in the last 24 hours.";
  if (/their_inbox_full/.test(m)) return "This friend already got 20 gifts today. Try again later.";
  if (/not_friends/.test(m)) return "You can only send gifts to your friends.";
  if (e && (e.code === "PGRST202" || e.code === "42883" || e.code === "42P01")) return "Gifts aren't switched on yet. Please try again later.";
  return "Something went wrong. Please try again.";
}

/* ----- 🔄 the inbox and the 24-hour timers ----- */
async function giftLoad() {
  if (!giftSignedIn() || GF.loading) return;
  GF.loading = true;
  try {
    const s = await giftRpc("gift_status");
    if (s) {
      GF.inbox = s.inbox || []; GF.sent = s.sent || {};
      if (s.now) GF.skew = Date.parse(s.now) - Date.now();
      GF.loaded = true; GF.off = false; GF.at = Date.now();
    }
  } catch (e) { if (/switched on/.test(giftErr(e))) GF.off = true; else console.warn("Gifts load failed:", e); }
  GF.loading = false;
  if (typeof profUi === "function") profUi();
}
async function giftSend(uid, byBao) {
  const p = (typeof fr === "object" && fr.people[uid]) || {};
  try {
    await giftRpc("gift_send", { p_to: uid, p_bao: !!byBao });
    GF.sent[uid] = new Date(Date.now() + GF.skew).toISOString();
    state.gifts.sent++;
    if (byBao) state.bao.sent = (state.bao.sent || 0) + 1;
    save();
    if (baoOn()) baoDeliver();
    showNotice(byBao ? `🐼 ${baoName()} delivered a gift to ${p.nickname || "a friend"}!` : `🎁 Gift sent to ${p.nickname || "your friend"}!`);
    if (typeof checkAchievements === "function") checkAchievements();
    return true;
  } catch (e) {
    if (!byBao) GF.err = giftErr(e);
    if (/cooldown/.test((e && e.message) || "")) GF.sent[uid] = GF.sent[uid] || new Date(Date.now() + GF.skew).toISOString();
    return false;
  }
}
async function giftSendMany(uids) {
  if (GF.busy) return;
  GF.busy = true; GF.err = ""; profUi();
  for (const id of uids) await giftSend(id, false);
  GF.busy = false; profUi();
}

/* ----- 🎁 opening: the database rolls them all at once, then they're opened on screen one after another ----- */
async function giftOpen(n, fast) {
  if (GF.busy || !GF.inbox.length) return;
  GF.busy = true; GF.err = ""; profUi();
  const ids = GF.inbox.slice(0, n).map(g => g.id);
  let res;
  try { res = await giftRpc("gift_open", { p_ids: ids, p_has_pet: baoOwned() }); }
  catch (e) { GF.err = giftErr(e); GF.busy = false; return profUi(); }
  GF.inbox = GF.inbox.filter(g => !ids.includes(g.id));
  // 💰 everything is paid right away (closing the window early loses nothing)
  const base = mineBase();
  for (const r of res || []) {
    const T = GIFT_TIERS[r.tier] || GIFT_TIERS.common;
    if (r.tier === "pet") { r.money = 0; if (!baoOwned()) { Object.assign(state.bao, { owned: true, at: Date.now(), next: Date.now() + 60e3 }); } }
    else { const m = T.min[0] + Math.random() * (T.min[1] - T.min[0]); r.money = Math.round(m * 60 * base); state.money += r.money; state.gifts.earned += r.money; }
    state.gifts.opened++;
  }
  updateCounter(); save(); flushSave();
  if (typeof checkAchievements === "function") checkAchievements();
  GF.busy = false; profUi();
  if (res && res.length) giftShow(res, 0, fast);
}
const giftRarImg = (k) => `assets/gift/rar-${k === "pet" ? "bao" : k}.webp`;
const giftCardK = (k) => `<div class="shCard ${k} giftRar"><img src="${giftRarImg(k)}" alt=""><span>${GIFT_TIERS[k].name}</span></div>`;
const giftCard = (r) => giftCardK(r.tier).replace('class="shCard', 'class="shCard giftWon');
// 🎰 gacha reel, like the pirate loot box: random cards fly past and slow down onto the prize the server rolled
// (the panda shows up a little more often on the strip than its real 1%, to tease it; once you own Bao it's left out)
const GIFT_REEL = { len: 54, win: 46, gap: 8, ms: 5200, fastMs: 2300 };
function giftReelCards(win) {
  const odds = [["common", 50], ["rare", 30], ["epic", 14], ["legendary", 5], ["pet", baoOwned() ? 0 : 3]].filter(o => o[1] > 0);
  const sum = odds.reduce((a, o) => a + o[1], 0);
  const pick = () => { let r = Math.random() * sum; for (const o of odds) if ((r -= o[1]) < 0) return o[0]; return "common"; };
  const cards = Array.from({ length: GIFT_REEL.len }, pick);
  cards[GIFT_REEL.win] = win;
  // a "near miss": often put something better right next to the prize (the panda is the big tease)
  const better = { common: "rare", rare: "epic", epic: "legendary", legendary: baoOwned() ? "epic" : "pet", pet: "legendary" };
  if (Math.random() < 0.6) cards[GIFT_REEL.win + (Math.random() < 0.5 ? 1 : -1)] = better[win];
  return cards;
}
let giftT = [], giftAnim = null;
function giftStop() { giftT.forEach(clearTimeout); giftT = []; if (giftAnim) { giftAnim.onfinish = null; giftAnim.cancel(); giftAnim = null; } }
function giftShow(res, i, fast) {
  giftStop();
  if (i >= res.length) return giftSummary(res);
  const r = res[i], left = res.length - i - 1;
  const from = `<div class="muted giftFrom">From <b data-noi18n>${escapeHtml(r.nick || "?")}</b>${r.by_bao ? " · 🐼 delivered by a panda" : ""}</div>`;
  showModal(`<div class="giftOpen"><div class="giftCount muted">${res.length > 1 ? `Gift ${i + 1} of ${res.length}` : ""}</div>
    <div class="giftStage" id="giftStage"><img class="giftBox shake" id="giftBox" src="assets/gift/gift-shake.webp" alt=""></div>${from}
    <div class="giftOut" id="giftOut"></div>
    <div class="row giftBtns" id="giftBtns" style="justify-content:center;gap:10px">${left ? `<button class="btn ghost" data-gift="skip">Skip to the end</button>` : ""}<button class="btn" data-gift="reveal">⏩ Skip</button></div></div>`);
  GF.show = { res, i, fast, r, stage: "shake" };
  const step = (ms, fn) => giftT.push(setTimeout(() => { if (!$("modal").hidden) fn(); }, fast ? ms * 0.55 : ms));
  step(650, () => { const b = $("giftBox"); if (b) { b.src = "assets/gift/gift-burst.webp"; b.className = "giftBox burst"; } });
  step(950, () => giftSpin(GF.show));
}
function giftSpin(S) {
  const st = $("giftStage"); if (!st || !S || GF.show !== S) return;
  S.stage = "reel";
  const cards = giftReelCards(S.r.tier);
  st.classList.add("reel");
  st.innerHTML = `<div class="shReel giftReel"><div class="shReelStrip" id="giftStrip">${cards.map(giftCardK).join("")}</div><div class="shReelPointer"></div></div>`;
  const strip = $("giftStrip"), c0 = strip.children[0];
  const box = strip.parentElement.clientWidth, cw = c0.offsetWidth, step = cw + GIFT_REEL.gap;
  const inside = (Math.random() - 0.5) * cw * 0.8;
  const to = -(GIFT_REEL.win * step + cw / 2 + inside) + box / 2;
  giftAnim = strip.animate([{ transform: "translateX(0)" }, { transform: `translateX(${to}px)` }],
    { duration: S.fast ? GIFT_REEL.fastMs : GIFT_REEL.ms, easing: "cubic-bezier(0.08, 0.6, 0.12, 1)", fill: "forwards" });
  giftAnim.onfinish = () => {
    giftAnim = null;
    const w = strip.children[GIFT_REEL.win]; if (w) w.classList.add("won");
    giftT.push(setTimeout(() => { if (!$("modal").hidden) giftReveal(S); }, S.fast ? 450 : 850));
  };
}
function giftReveal(S) {
  if (!S || GF.show !== S || S.stage === "done") return;
  giftStop(); S.stage = "done";
  const { res, i, fast, r } = S, left = res.length - i - 1;
  const st = $("giftStage");
  if (st) { st.classList.remove("reel"); st.innerHTML = `<img class="giftBox open" src="assets/gift/gift-open.webp" alt="">`; }
  $("giftOut").innerHTML = `<img class="giftConfetti" src="assets/gift/gift-confetti.webp" alt="">${giftCard(r)}
    <div class="giftPrize ${r.tier === "pet" ? "petTxt" : ""}">${r.tier === "pet" ? `🐼 <b>A panda was hiding in the box!</b> Meet Bao, your new mail carrier (🐾 Pets).` : `${ico("money")}<b>+${fmt(r.money)}</b>`}</div>`;
  $("giftBtns").innerHTML = left ? `<button class="btn ghost" data-gift="skip">Skip to the end</button><button class="btn big" data-gift="next">${fast ? "Next…" : `Open next (${left})`}</button>`
    : `<button class="btn big" data-gift="done">${res.length > 1 ? "See all" : "Great!"}</button>`;
  // ⏸️ in "open all" a panda (or a legendary) pauses the run, so the big moment isn't rushed past
  if (fast && left && r.tier !== "pet" && r.tier !== "legendary") giftT.push(setTimeout(() => { if (!$("modal").hidden) giftShow(res, i + 1, true); }, 1100));
}
function giftSummary(res) {
  giftStop();
  if (res.length === 1) { hideModal(); return; }
  const total = res.reduce((a, r) => a + (r.money || 0), 0), cnt = {};
  res.forEach(r => cnt[r.tier] = (cnt[r.tier] || 0) + 1);
  showModal(`<div class="giftOpen"><h2>🎁 ${res.length} gifts opened</h2>
    <div class="giftSum">${["pet", "legendary", "epic", "rare", "common"].filter(k => cnt[k]).map(k => `<div class="giftSumRow"><img src="${giftRarImg(k)}" alt=""><span>${GIFT_TIERS[k].name}</span><b>× ${cnt[k]}</b></div>`).join("")}</div>
    <div class="giftPrize">${ico("money")}<b>+${fmt(total)}</b></div>
    ${cnt.pet ? `<p>🐼 <b>A panda was hiding in a box!</b> Meet Bao, your new mail carrier (🐾 Pets).</p>` : ""}
    <div class="row" style="justify-content:center"><button class="btn big" data-gift="done">Great!</button></div></div>`);
  GF.show = null;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-gift]"); if (!b) return;
  const k = b.dataset.gift, S = GF.show;
  if (k === "next" && S) giftShow(S.res, S.i + 1, S.fast);
  if (k === "skip" && S) giftSummary(S.res);
  if (k === "reveal" && S) giftReveal(S);
  if (k === "done") { giftStop(); GF.show = null; hideModal(); }
  if (k === "open1") giftOpen(1);
  if (k === "openAll") giftOpen(GF.inbox.length, true);
  if (k === "send") giftSendMany([b.dataset.id]);
  if (k === "sendAll") giftSendMany(giftFriends().filter(p => giftReady(p.user_id)).map(p => p.user_id));
  if (k === "go") { prof.tab = "friends"; showView("profile"); }
  if (k === "baoPet") baoPet();
});

/* ----- 🖼️ the Gifts section (👤 Profile → 👥 Friends) ----- */
function giftCardHtml(friends) {
  if (GF.off) return `<div class="card profWrap giftCard"><h3 style="margin-top:0" class="giftH"><img src="assets/gift/gift-closed.webp" alt="">Gifts</h3><p class="muted">Gifts aren't switched on yet. Please try again later.</p></div>`;
  if (!GF.loaded && !GF.loading) giftLoad();
  const n = GF.inbox.length, ready = friends.filter(p => giftReady(p.user_id));
  const inbox = n ? `<div class="giftInbox"><div class="giftPile">${GF.inbox.slice(0, 5).map((g, i) => `<img src="assets/gift/gift-closed.webp" alt="" style="--i:${i}">`).join("")}</div>
      <div><b>${n === 1 ? "You have a gift waiting!" : `You have ${n} gifts waiting!`}</b><div class="muted">From ${[...new Set(GF.inbox.map(g => g.nick || "?"))].slice(0, 3).map(s => `<span data-noi18n>${escapeHtml(s)}</span>`).join(", ")}${new Set(GF.inbox.map(g => g.nick)).size > 3 ? "…" : ""}</div>
      <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn" data-gift="open1" ${GF.busy ? "disabled" : ""}><img class="ico" src="assets/gift/gift-closed.webp" alt="">Open one</button>
        ${n > 1 ? `<button class="btn big" data-gift="openAll" ${GF.busy ? "disabled" : ""}><img class="ico" src="assets/gift/gift-burst.webp" alt="">Open all (${n})</button>` : ""}</div></div></div>`
    : `<p class="muted giftNone"><img class="ico" src="assets/gift/gift-letter.webp" alt="">No gifts waiting. Gifts from your friends land here, and you can open them whenever you like.</p>`;
  let send;
  if (!giftOwned()) send = `<p class="muted">${ico("lock", "lockS")}Build the ${bizIco("giftfactory")}<b>Gift Factory</b> (💰 Income → Special, ${fmt(GIFT_PRICE)}) to send your friends a gift every 24 hours.</p>`;
  else if (!friends.length) send = `<p class="muted">Add a friend to send gifts.</p>`;
  else send = `<div class="row"><b>Send gifts</b>${ready.length > 1 ? `<button class="btn small" data-gift="sendAll" ${GF.busy ? "disabled" : ""}><img class="ico" src="assets/gift/gift-mailbag.webp" alt="">Send to all (${ready.length})</button>` : ""}</div>
    <div class="frList">${friends.map(p => frPersonRow(p, giftReady(p.user_id)
      ? `<button class="btn small" data-gift="send" data-id="${p.user_id}" ${GF.busy || !GF.loaded ? "disabled" : ""}><img class="ico" src="assets/gift/gift-closed.webp" alt="">Send gift</button>`
      : `<span class="muted giftWait"><img class="ico" src="assets/gift/gift-stamp.webp" alt="">Sent · again in ${giftClock(giftNextAt(p.user_id) - Date.now())}</span>`)).join("")}</div>`;
  return `<div class="card profWrap giftCard"><div class="row"><h3 style="margin:0" class="giftH"><img src="assets/gift/gift-closed.webp" alt="">Gifts${n ? ` <span class="profBadge">${n}</span>` : ""}</h3>
      <span class="muted">Sent <b>${state.gifts.sent}</b> · opened <b>${state.gifts.opened}</b></span></div>
    ${baoOwned() ? baoSceneHtml() : ""}
    ${GF.err ? `<div class="profErr">${acI("error")}${GF.err}</div>` : ""}
    ${inbox}${send}
    <p class="muted giftRules">Each friend can get 1 gift from you every 24 hours. Gifts hold minutes of your income (Common, Rare, Epic or Legendary), and a tiny chance of a pet.</p></div>`;
}

/* ----- ⭐ the Gift Factory (💰 Income → Special) ----- */
function renderGiftFactory() {
  const desc = `<div class="muted">Send each of your friends a gift box every 24 hours. Gifts hold minutes of income, and a tiny chance of a pet · no workers, HR manager or accountant · max 1</div>`;
  if (giftOwned()) return `<div class="card specialCard"><div class="row"><div><h3>${bizIco("giftfactory")}Gift Factory</h3>
      <div class="muted">Gifts sent: <b>${state.gifts.sent}</b> · opened: <b>${state.gifts.opened}</b></div></div>
    <button class="btn" data-gift="go"><img class="ico" src="assets/gift/gift-closed.webp" alt="">Send gifts →</button></div></div>`;
  if (giftUnlocked()) return `<div class="card specialCard"><div class="row"><div><h3>${bizIco("giftfactory")}Gift Factory</h3>${desc}</div>
    <button class="btn" data-action="buySpecial" data-special="giftfactory" data-cost="${GIFT_PRICE}">Buy ${fmt(GIFT_PRICE)}</button></div></div>`;
  return `<div class="card specialCard" style="opacity:0.6"><div class="row"><div><h3>${ico("lock", "lockS")}${bizIco("giftfactory")}Gift Factory</h3>${desc}
      <div class="muted">Unlocks when you have a friend (👤 Profile → 👥 Friends)</div></div>
    <span class="muted">${fmt(GIFT_PRICE)}</span></div></div>`;
}
function giftBuy() {
  if (giftOwned() || !giftUnlocked() || state.money < GIFT_PRICE) return;
  state.money -= GIFT_PRICE;
  state.special.giftfactory = { bought: true };
  showNotice("🎁 Gift Factory built! Send your friends gifts in 👤 Profile → 👥 Friends.");
}

/* ===================================================================
   🐼 BAO: sleeps, breaks and eats bamboo, loves being petted, and goes out to deliver a gift
   =================================================================== */
const BAO = { mode: "sleep", t0: Date.now(), dur: 12000, i: 0 };
// what he does on his own, round and round (ms)
const BAO_IDLE = [["sleep", 12000], ["bamboo", 1600], ["eat", 6000], ["sleep", 14000], ["bamboo", 1600], ["eat", 4000]];
const BAO_NEXT = { pet: "sleep", pack: "walk", walk: "away", away: "back", back: "eat" };
const BAO_DUR = { pet: 2400, pack: 1400, walk: 2600, away: 6000, back: 1800, eat: 4000 };
function baoSceneHtml() {
  return `<div class="baoScene"><img class="baoHome" src="assets/panda/panda-home.webp" alt="">
    <button class="baoBtn" data-gift="baoPet" aria-label="Pet ${escapeHtml(baoName())}"><img class="baoPanda" src="assets/panda/panda-sleep-1.webp" alt=""></button>
    <span class="baoSign"></span><span class="baoName" data-noi18n>${escapeHtml(baoName())}</span></div>`;
}
function baoSet(mode, dur) { BAO.mode = mode; BAO.t0 = Date.now(); BAO.dur = dur || BAO_DUR[mode] || 8000; baoFrame(); }
function baoPet() {
  if (!baoOwned() || ["pack", "walk", "away", "back"].includes(BAO.mode)) return;
  // 💕 every pat counts (with a short pause between them, so a burst of clicks isn't 10 pets)
  const now = Date.now();
  if (now - (BAO.lastPat || 0) > 600) { BAO.lastPat = now; state.bao.petted = (state.bao.petted || 0) + 1; if (typeof checkAchievements === "function") checkAchievements(); }
  baoSet("pet");
}
function baoDeliver() { baoSet("pack"); }
function baoFrame() {
  const t = Date.now() - BAO.t0;
  if (t >= BAO.dur) {   // the next thing to do
    if (BAO_NEXT[BAO.mode]) return baoSet(BAO_NEXT[BAO.mode]);
    BAO.i = (BAO.i + 1) % BAO_IDLE.length; const [m, d] = BAO_IDLE[BAO.i]; return baoSet(m, d);
  }
  const els = document.querySelectorAll(".baoScene"); if (!els.length) return;
  const f = (a, b, ms) => Math.floor(t / ms) % 2 ? b : a;
  const M = !baoOn() && !["pack", "walk", "away", "back"].includes(BAO.mode) ? "sleep" : BAO.mode;   // (resting: he just sleeps)
  let src = "", x = 0, op = 1, sign = "";
  if (M === "sleep") src = f("sleep-1", "sleep-2", 1100);
  else if (M === "bamboo") src = t < 800 ? "bamboo-1" : "bamboo-2";
  else if (M === "eat") src = f("eat-1", "eat-2", 450);
  else if (M === "pet") src = f("pet-1", "pet-2", 350);
  else if (M === "pack") src = "pack";
  else if (M === "walk") { src = f("walk-1", "walk-2", 260); x = Math.min(1, t / 2600) * 160; op = 1 - Math.max(0, (t - 1800) / 800); }
  else if (M === "away") sign = "📮 Out delivering…";
  else if (M === "back") src = "back";
  els.forEach(el => {
    const im = el.querySelector(".baoPanda"), sg = el.querySelector(".baoSign");
    const want = src ? `assets/panda/panda-${src}.webp${/^pet-/.test(src) ? "?v=2" : ""}` : "";
    if (im) { if (want && !im.src.endsWith(want)) im.src = want; im.style.visibility = src ? "" : "hidden"; im.style.transform = `translateX(${x}%)`; im.style.opacity = op; }
    if (sg) { if (sg.dataset.s !== sign) { sg.dataset.s = sign; sg.textContent = sign ? (LANG === "es" ? "📮 Repartiendo…" : sign) : ""; } }
    el.classList.toggle("resting", !baoOn());
  });
}
setInterval(() => { if (!document.hidden) baoFrame(); }, 120);

// 📮 every 24 hours Bao takes a gift to the friend you haven't sent one to for the longest
setInterval(() => {
  if (!baoOn() || document.hidden || !giftSignedIn() || !GF.loaded || !(typeof fr === "object" && fr.loaded) || GF.busy) return;
  if (Date.now() < (state.bao.next || 0)) return;
  const pick = giftFriends().filter(p => giftReady(p.user_id)).sort((a, b) => (Date.parse(GF.sent[a.user_id] || 0) || 0) - (Date.parse(GF.sent[b.user_id] || 0) || 0))[0];
  state.bao.next = Date.now() + (pick ? 864e5 : 10 * 60e3);   // nobody ready: he looks again in 10 minutes
  save();
  if (pick) giftSend(pick.user_id, true).then(ok => { if (!ok) { state.bao.next = Date.now() + 10 * 60e3; save(); } profUi(); });
}, 20e3);
document.addEventListener("click", (e) => {   // 🐾 Pets page: Active / Resting
  const b = e.target.closest('[data-bao="toggle"]'); if (!b || !baoOwned()) return;
  state.bao.off = !state.bao.off; save(); if (typeof renderPetPage === "function") renderPetPage();
});
document.addEventListener("change", (e) => {
  if (e.target.id !== "baoName" || !baoOwned()) return;
  state.bao.name = petCleanName(e.target.value) || "Bao"; e.target.value = state.bao.name; save();
});

/* ----- ⏱️ checking for new gifts (the red dot on 👤) ----- */
setInterval(() => {
  if (document.hidden || !giftSignedIn()) return;
  const onPage = state.view === "profile" && prof.tab === "friends";
  if (Date.now() - GF.at > (onPage ? 45e3 : 120e3)) giftLoad();
}, 15e3);
const giftProfLoadOrig = profLoad;
profLoad = async function () { await giftProfLoadOrig(); if (prof.row && prof.friendsOn) giftLoad(); };
