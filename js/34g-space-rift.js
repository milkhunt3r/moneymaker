/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🌀 THE RIFT (loaded after js/34e-space-fleet.js) · 🚢 Logistics → 🌌 Space → 🌀 Rift
   Update 1 of the Space finale: the Rift, its anomalies, Exotic Matter and the Nyxari.
   · Opens when you have met all 9 races and the First Ones (👑) are 💛 Trusted. It stays open.
   · The Rift has 3 rings. Each needs 🌀 Rift Navigation research; the Deep Rift also needs the Nyxari 🙂 Acquainted,
     the Rift Core needs them 💛 Trusted.
   · 📡 Scan a ring (scientists, and Exotic Matter for the deeper rings) to find anomalies: 2 + 📡 Anomaly Scanners level per ring.
   · Send a courier ship to an anomaly (a frigate can fly along). Each anomaly holds 3–5 trips, then collapses.
       🛰️ Derelict Wreck: crafted resources, money and sometimes a 📜 log page · 🌀 Gravity Well: Time Shards (the trip takes 1.5× longer)
       💎 Exotic Bloom: lots of ⚛️ Exotic Matter · 📡 Signal Beacon: the Nyxari (the first one), then log pages and Nyxari friendship
       🕳️ Wormhole: every space trip 30% faster for 24 h · 👾 Voidspawn Nest (Deep Rift and Core): twice the Exotic Matter, but 60% ambushes
   · On the way: 👾 ambush (Shallow 10%, Deep 18%, Core 28%): a frigate drives it off (3% chance it is destroyed, and then half the
     loot is lost), without one they take half the loot (all of it at a nest) · ⚡ Exotic Surge (10%): double loot ·
     ⏳ Time Slip (6%): home in no time.
   · 🔋 Phase Cells (crafting, after 🧪 Exotic Containment 1): 2 Exotic Matter + 2 Ancient Relics.
   · The Heart of the Rift (the middle of the map) is the finale of a later update.
   ===================================================================== */
const RF_RINGS = [null,
  { name: "Shallow Rift", min: 10, nav: 1, nyx: 0, scanExo: 0,  rx: 41, ry: 37, amb: 0.10, slots: [8, 45, 88, 128, 162, 292, 328] },
  { name: "Deep Rift",    min: 20, nav: 2, nyx: 2, scanExo: 25, rx: 30, ry: 27, amb: 0.18, slots: [18, 66, 112, 158, 200, 252, 312] },
  { name: "Rift Core",    min: 40, nav: 3, nyx: 4, scanExo: 60, rx: 19, ry: 19, amb: 0.28, slots: [0, 52, 128, 180, 232, 308] },
];
const RF_C = [52, 52], RF_NYX = [16, 20], RF_ENTRY = [97, 97];   // map: the Heart, the Nyxari station, where your ships come in
const RF_SITES = {
  wreck:    { name: "Derelict Wreck",  emoji: "🛰️", desc: "An old ship torn in half by the Rift. Its cargo holds are still full, and sometimes its log survived." },
  gravity:  { name: "Gravity Well",    emoji: "🌀", desc: "Space folds in on itself here. Trips take 1.5× longer, but the bent time leaves lots of Time Shards behind." },
  bloom:    { name: "Exotic Bloom",    emoji: "💎", desc: "Crystals of raw Exotic Matter growing like a flower. The main source of the Rift's treasure." },
  beacon:   { name: "Signal Beacon",   emoji: "📡", desc: "An ancient antenna still calling out into the dark. Someone, long ago, wanted to be found." },
  wormhole: { name: "Wormhole",        emoji: "🕳️", desc: "A tunnel through space. Flying through it charts a shortcut: every space trip is 30% faster for 24 hours." },
  nest:     { name: "Voidspawn Nest",  emoji: "👾", desc: "A hive of the creatures that crawl out of the Rift. Twice the Exotic Matter, but the Voidspawn attack most ships." },
};
const RF_W = { 1: { wreck: 30, bloom: 32, gravity: 20, wormhole: 10, beacon: 8 }, 2: { wreck: 24, bloom: 28, gravity: 14, wormhole: 8, nest: 18, beacon: 8 }, 3: { wreck: 20, bloom: 28, gravity: 12, wormhole: 6, nest: 26, beacon: 8 } };
const RF_SCAN_SCI = 10, RF_EXO = [0, 24, 55, 110], RF_CONTAIN = [0, 0.25, 0.5, 1], RF_WARP = { mult: 0.7, ms: 24 * 3600e3 };
const RF_EV = { surge: 0.10, slip: 0.06, nest: 0.6, frigLose: 0.03 };
const RF_LOGS = [
  "Day 1. The First Ones told us the tear was sealed forever. Then why is it glowing again?",
  "The crew says they hear whispers in the engines. I told them it's just the Rift bending the sound. I hope I'm right.",
  "We found crystals growing on empty rocks. Exotic Matter, the scientists call it. It hums when you hold it.",
  "Something big moved behind the third ring today. Our scanners called it a 'gravity echo'. I called it a monster.",
  "The Nyxari station answered our hail. Their captain only said one word: 'Leave.' We didn't.",
  "The Voidspawn hunt in swarms, like insects. Alone they are small. Together they ate a cargo ship in a minute.",
  "Time runs strangely near the Gravity Wells. Our clocks came back three hours younger than we did.",
  "The Nyxari say the First Ones built a lock around the Heart, and they are its guards. The lock is cracking.",
  "I saw the Heart through the telescope. A crystal as big as a moon, beating like a living thing.",
  "Our ship is torn and drifting. If someone finds this log: don't fly into the Core without warships.",
  "The Nyxari came for us after all. Warriors who respect courage. Maybe we can be allies one day.",
  "Last entry. Something with many eyes is waking up in the Heart. Whoever reads this: finish what the First Ones started.",
];
// 🔬 research (shown once the Rift is open)
Object.assign(SP_RESEARCH, {
  riftnav: { name: "Rift Navigation", icon: "🌀", rift: true, money: [5, 10, 20].map(n => n * GCOIN),
             lv: ["Opens the Shallow Rift", "Opens the Deep Rift (also needs the Nyxari Acquainted)", "Opens the Rift Core (also needs the Nyxari Trusted)"],
             cost: [{ relic: 100, c_chip: 100 }, { exotic: 150, c_chip: 150 }, { c_phase: 150, aegis: 100 }] },
  scan:    { name: "Anomaly Scanners", icon: "📡", rift: true, money: [5, 10, 20].map(n => n * GCOIN),
             lv: ["3 anomalies per ring", "4 anomalies per ring", "5 anomalies per ring"],
             cost: [{ exotic: 50, c_prism: 100 }, { exotic: 150, nano: 150 }, { c_phase: 100, aegis: 100 }] },
  contain: { name: "Exotic Containment", icon: "🧪", rift: true, money: [5, 10, 20].map(n => n * GCOIN),
             lv: ["+25% Exotic Matter, and Phase Cell crafting", "+50% Exotic Matter", "+100% Exotic Matter"],
             cost: [{ exotic: 60, shard: 100 }, { exotic: 200, c_alloy: 150 }, { c_phase: 150, aegis: 100 }] },
});
Object.assign(SP_CRAFT, { phase: { name: "Phase Cells", emoji: "🔋", from: ["exotic", "relic"], need: () => spRL("contain") >= 1, needTxt: "Research 🧪 Exotic Containment to craft them" } });

SP.rift = SP.rift || {};
const RF = SP.rift;
RF.sites = RF.sites || []; RF.exp = RF.exp || []; RF.logs = RF.logs || []; RF.stats = RF.stats || {};
let rfSel = "home";
const rfOpen = () => !!RF.open;
const rfWarp = () => (RF.warpUntil || 0) > Date.now() ? RF_WARP.mult : 1;
const rfMax = () => 2 + spRL("scan");
const rfExoMult = () => (1 + RF_CONTAIN[spRL("contain")]) * (1 + spAllyBonus("exotic")) * (1 + (typeof lgRank === "function" ? lgRank("scanner") / 100 : 0));   // (📡 Deep Scanners ranks)
const rfRingOpen = (n) => spRL("riftnav") >= RF_RINGS[n].nav && spLevel("nyxari") >= RF_RINGS[n].nyx;
const rfRingSites = (n) => RF.sites.filter(s => s.ring === n);
const rfSite = (id) => RF.sites.find(s => s.id === id);
const rfExpTo = (id) => RF.exp.find(x => x.site === id);
const rfPos = (ring, slot) => { const R = RF_RINGS[ring], a = R.slots[slot] * Math.PI / 180; return [RF_C[0] + R.rx * Math.cos(a), RF_C[1] + R.ry * Math.sin(a)]; };
const rfImg = (type, cls = "rfSiteImg") => `<img class="${cls}" src="assets/rift/site-${type}.webp" alt="${RF_SITES[type].emoji}" draggable="false" onerror="this.outerHTML='<span class=&quot;${cls} rfEmo&quot;>${RF_SITES[type].emoji}</span>'">`;
const rfOneWay = (ring, type) => RF_RINGS[ring].min * 60e3 * (1 - SP_R_ENGINE[spRL("engine")]) * rfWarp() * (type === "gravity" ? 1.5 : 1) * (typeof lgTripMult === "function" ? lgTripMult() : 1);
const rfAmb = (s) => s.type === "nest" ? RF_EV.nest : RF_RINGS[s.ring].amb;
const rfNine = () => Object.keys(SP_RACES).filter(k => !SP_RACES[k].rift && SP.races[k].found).length >= 9;

/* ----- 🔓 opening the Rift ----- */
function rfCheckOpen(msgs) {
  if (RF.open || !rfNine() || spLevel("ancient") < 4) return false;
  RF.open = true; RF.openAt = Date.now();
  msgs.push(`🌀 The First Ones trust you with their oldest secret: the <b>Rift</b>, a tear in space they sealed long ago. It is glowing again. See 🚢 Logistics → 🌌 Space → 🌀 Rift.`);
  if (!document.hidden) setTimeout(() => rfStory("open"), 400);
  return true;
}
function rfStory(kind) {
  if (!$("modal").hidden) return;
  if (kind === "open") showModal(`<div class="rfStory"><img src="assets/space/aliens/alien-ancient-happy.webp" alt=""><div>
    <h2>🌀 The Rift</h2><p>"Long ago we sealed a tear in space, and set guards around it. Now the seal is cracking, and things are crawling out."</p>
    <p>"You have proven yourself, trader. Go to the Rift. Find our old guards, the <b>Nyxari</b>, and learn what wakes in the Heart."</p>
    <p class="muted">Research <b>🌀 Rift Navigation</b> (🌌 Space → Research) to fly into the Shallow Rift.</p></div></div>
    <div class="row" style="justify-content:center"><button class="btn big" data-rfgo="1">🌀 To the Rift</button></div>`);
  if (kind === "nyxari") showModal(`<div class="rfStory"><img src="assets/space/aliens/alien-nyxari.webp" alt=""><div>
    <h2>🛡️ The Nyxari</h2><p>"You followed our beacon. Few traders are that brave, or that foolish."</p>
    <p>"We are the Nyxari, the Wardens of the Rift. The First Ones left us here to guard the Heart. Bring us Exotic Matter and we will speak again."</p>
    <p class="muted">You met the <b>Nyxari</b>! Pick their station on the Rift map to send gifts. Their friendship opens the deeper rings.</p></div></div>
    <div class="row" style="justify-content:center"><button class="btn big" data-modal="close">Onward</button></div>`);
}

/* ----- 📡 scanning ----- */
function rfScanCost(n) { return { sci: RF_SCAN_SCI, exo: RF_RINGS[n].scanExo }; }
const rfScanCan = (n) => rfOpen() && rfRingOpen(n) && rfRingSites(n).length < rfMax() && spSci2() >= RF_SCAN_SCI && (SP.goods.exotic || 0) >= RF_RINGS[n].scanExo;
function rfPickType(n, have) {
  if (n === 1 && !SP.races.nyxari.found && !RF.sites.some(s => s.type === "beacon") && !RF.exp.some(x => x.type === "beacon")) return "beacon";   // 📡 the first one: the Nyxari
  const w = Object.assign({}, RF_W[n]);
  if (have.includes("beacon") || (SP.races.nyxari.found && RF.logs.length >= RF_LOGS.length)) delete w.beacon;
  if (have.includes("wormhole")) delete w.wormhole;
  const sum = Object.values(w).reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (const [t, x] of Object.entries(w)) if ((r -= x) < 0) return t;
  return "bloom";
}
function rfScan(n) {
  if (isPaused() || !rfScanCan(n)) return;
  const added = rfScanDo(n);
  showNotice(`📡 Scan done: ${added} new ${added === 1 ? "anomaly" : "anomalies"} in the ${RF_RINGS[n].name}.`);
  updateCounter(); save(); renderSpace();
}
function rfScanDo(n, noCost) {   // (also used by 🤖 auto-explore; noCost: a 🏅 scan token)
  if (!noCost) { spendScientists(RF_SCAN_SCI); SP.goods.exotic = (SP.goods.exotic || 0) - RF_RINGS[n].scanExo; }
  const used = rfRingSites(n).map(s => s.slot).concat(RF.exp.filter(x => x.ring === n).map(x => x.slot));
  const free = RF_RINGS[n].slots.map((_, i) => i).filter(i => !used.includes(i)).sort(() => Math.random() - 0.5);
  let added = 0;
  while (rfRingSites(n).length < rfMax() && free.length) {
    const type = rfPickType(n, rfRingSites(n).map(s => s.type));
    RF.sites.push({ id: SP.nextId++, ring: n, type, slot: free.shift(), ch: type === "beacon" ? 1 : 3 + Math.floor(Math.random() * 3) });
    added++;
  }
  RF.stats.scans = (RF.stats.scans || 0) + 1;
  return added;
}

/* ----- 🚀 expeditions ----- */
function rfSend(id, escort, t0, auto) {   // (t0, auto: 🤖 auto-explore, also catching up on time the game was closed)
  const s = rfSite(id);
  if ((!auto && isPaused()) || !s || rfExpTo(id) || !spFree() || !rfRingOpen(s.ring)) return false;
  if (escort && !(typeof spFrigFree === "function" && spFrigFree() > 0)) escort = false;
  const now = t0 || Date.now(), ms = rfOneWay(s.ring, s.type), x = Math.random();
  const ev = { amb: Math.random() < rfAmb(s), surge: Math.random() < RF_EV.surge, slip: x < RF_EV.slip };
  RF.exp.push({ id: SP.nextId++, site: s.id, type: s.type, ring: s.ring, slot: s.slot, t0: now, t1: now + ms, t2: now + 2 * ms, escort: !!escort, ev, auto: !!auto });
  if (auto) return true;
  showNotice(`🚀 A courier ship is on its way to the ${RF_SITES[s.type].name}${escort ? " with a 🛡️ frigate escort" : ""} (${Math.max(1, Math.round(ms / 60e3))} min there).`);
  save(); renderSpace();
}
const rfRand = (a) => Math.round(a * (0.8 + Math.random() * 0.4));
// what an expedition brings back (rolled when it arrives)
function rfLoot(x) {
  const L = {}, n = x.ring, exo = (k) => Math.max(1, Math.round(rfRand(k) * rfExoMult()));
  if (x.type === "bloom") L.exotic = exo(RF_EXO[n]);
  if (x.type === "nest") L.exotic = exo(RF_EXO[n] * 2 * (typeof lgSurgeOn === "function" && lgSurgeOn() ? 2 : 1));   // (🌀 Rift Surge: twice as much)
  if (x.type === "gravity") { L.shard = Math.round(rfRand(30 * n) * (1 + (typeof lgRank === "function" ? lgRank("scanner") / 100 : 0))); L.exotic = exo(6 * n); }
  if (x.type === "wormhole") { L.exotic = exo(6 * n); L.warp = 1; }
  if (x.type === "wreck") {
    const c = Object.keys(SP_CRAFT).filter(k => !SP_CRAFT[k].need)[Math.floor(Math.random() * 4)];
    L["c_" + c] = rfRand(12 * n); L.money = Math.max(1e6, spRound(mineBase() * 60 * 15 * n));
    if (Math.random() < 0.4) L.log = 1;
  }
  if (x.type === "beacon") {
    if (!SP.races.nyxari.found) L.nyxari = 1;
    else { L.log = 1; L.pts = 60; }
  }
  if (L.log && RF.logs.length >= RF_LOGS.length) { delete L.log; L.exotic = (L.exotic || 0) + exo(10 * n); }
  if (x.ev.surge) for (const k of ["exotic", "shard", "c_prism", "c_alloy", "c_sail", "c_chip"]) if (L[k]) L[k] *= 2;
  return L;
}
const rfHalf = (L) => { for (const k of Object.keys(L)) if (typeof L[k] === "number" && !["log", "warp", "nyxari", "pts"].includes(k)) L[k] = Math.floor(L[k] / 2); };
function rfLootTxt(L) {
  const out = [];
  if (L.exotic) out.push(`⚛️ ${L.exotic} Exotic Matter`);
  if (L.shard) out.push(`⏳ ${L.shard} Time Shards`);
  for (const c of Object.keys(SP_CRAFT)) if (L["c_" + c]) out.push(`${SP_CRAFT[c].emoji} ${L["c_" + c]} ${SP_CRAFT[c].name}`);
  if (L.money) out.push(`💰 ${fmt(L.money)}`);
  if (L.log) out.push(`📜 a log page`);
  if (L.warp) out.push(`🕳️ a wormhole shortcut`);
  return out.join(", ") || "nothing";
}
function rfArrive(x, now, msgs) {
  const s = rfSite(x.site), name = RF_SITES[x.type].name;
  x.loot = rfLoot(x);
  if (x.ev.surge) msgs.push(`⚡ Exotic Surge at the ${name}: double loot!`);
  if (x.ev.amb) {
    RF.stats.ambush = (RF.stats.ambush || 0) + 1;
    if (x.escort && Math.random() >= RF_EV.frigLose) { RF.stats.ambushWon = (RF.stats.ambushWon || 0) + 1; msgs.push(`🛡️ Voidspawn attacked your courier at the ${name}, but your frigate drove them off!`); }
    else if (x.escort) {
      x.escort = false; SP.fleet.frigates = Math.max(0, SP.fleet.frigates - 1); SP.fleet.lost = (SP.fleet.lost || 0) + 1; rfHalf(x.loot);
      msgs.push(`💥 Voidspawn destroyed your escort frigate at the ${name} and took half the loot! Build a new frigate at 🌍 Home.`);
    } else if (x.type === "nest") { x.loot = {}; msgs.push(`👾 Voidspawn swarmed your courier at the ${name} and took everything! Send a frigate along next time.`); }
    else { rfHalf(x.loot); msgs.push(`👾 Voidspawn attacked your courier at the ${name} and took half the loot! A frigate escort would drive them off.`); }
  }
  if (x.ev.slip) { x.t2 = Math.min(x.t2, now + 5000); msgs.push(`⏳ A time slip at the ${name} threw your courier home in no time!`); }
  if (s) { s.ch--; if (s.ch <= 0) { RF.sites = RF.sites.filter(o => o !== s); RF.stats.collapsed = (RF.stats.collapsed || 0) + 1;
    if (x.type !== "beacon") msgs.push(`💥 The ${name} collapsed. Scan the ${RF_RINGS[x.ring].name} again to find new anomalies.`); } }
  x.arrived = true;
}
function rfHome(x, now, msgs) {
  const L = x.loot || {};
  if (L.exotic) { SP.goods.exotic = (SP.goods.exotic || 0) + L.exotic; RF.stats.exotic = (RF.stats.exotic || 0) + L.exotic; }
  if (L.shard) SP.goods.shard = (SP.goods.shard || 0) + L.shard;
  for (const c of Object.keys(SP_CRAFT)) if (L["c_" + c]) SP.crafted[c] = (SP.crafted[c] || 0) + L["c_" + c];
  if (L.money) { state.money += L.money; clickedThisSecond += L.money; }
  if (L.warp) RF.warpUntil = Math.max(RF.warpUntil || 0, now) + RF_WARP.ms;
  if (L.log && RF.logs.length < RF_LOGS.length) { const left = RF_LOGS.map((_, i) => i).filter(i => !RF.logs.includes(i)); RF.logs.push(left[0]); }
  RF.stats.exp = (RF.stats.exp || 0) + 1;
  if (typeof addLogiXp === "function") addLogiXp("ship", (x.t2 - x.t0) / 1000);
  if (L.nyxari && !SP.races.nyxari.found) {
    const r = SP.races.nyxari; r.found = true; r.foundAt = now; r.warmAt = now; SP.stats.explored = (SP.stats.explored || 0) + 1; spMakeReq("nyxari");
    msgs.push(`🛡️ First contact! The beacon led your courier to the <b>Nyxari</b>, the Wardens of the Rift.`);
    if (!document.hidden) setTimeout(() => rfStory("nyxari"), 400);
  } else if (L.pts && SP.races.nyxari.found) {
    const before = spLevel("nyxari"); SP.races.nyxari.pts += L.pts; if (typeof spWarm === "function") spWarm("nyxari");
    msgs.push(`📡 The Nyxari picked up your beacon report: +${L.pts} friendship.`);
    if (spLevel("nyxari") > before) msgs.push(`${SP_LEVELS[spLevel("nyxari")].icon} The Nyxari are now ${SP_LEVELS[spLevel("nyxari")].name}!`);
  }
  SP.alert.rift = true;
  msgs.push(`🌀 Back from the ${RF_SITES[x.type].name}: ${rfLootTxt(L)}.`);
  if (L.log) msgs.push(`📜 New log page found (${RF.logs.length} / ${RF_LOGS.length}). Read it on the 🌀 Rift page.`);
}
// every second (from spProcess). Returns true when the page should redraw.
function rfTick(now, msgs) {
  let changed = rfCheckOpen(msgs);
  // trips end in time order; 🤖 auto-explore sends the courier out again the moment it is home (also while the game was closed)
  for (let guard = 0; guard < 500; guard++) {
    const due = RF.exp.filter(x => (!x.arrived && now >= x.t1) || (x.arrived && now >= x.t2)).sort((a, b) => (a.arrived ? a.t2 : a.t1) - (b.arrived ? b.t2 : b.t1))[0];
    if (!due) break;
    changed = true;
    if (!due.arrived) { rfArrive(due, now, msgs); continue; }
    RF.exp = RF.exp.filter(x => x !== due); rfHome(due, now, msgs);
    if (typeof auRift === "function") auRift(due.t2, msgs);
  }
  if (typeof auRift === "function" && auRift(now, msgs)) changed = true;
  return changed;
}
function rfTabAlerts() {
  if (spShown() && state.logiPage === "rift") SP.alert.rift = false;
  const out = [];
  if (SP.alert.rift && spFree()) out.push("A courier is back from the Rift");
  if (rfOpen() && [1, 2, 3].some(n => rfRingOpen(n) && !rfRingSites(n).length && !RF.exp.some(x => x.ring === n) && rfScanCan(n))) out.push("A ring is empty: scan it for anomalies");
  return out;
}

/* ----- 🗺️ the star map: the tear near the First Ones ----- */
function rfStarNode() {
  if (!rfNine()) return "";
  const lbl = rfOpen() ? `The Rift<small>🌀 ${RF.exp.length ? `${RF.exp.length} exploring` : "Anomalies"}</small>` : `A tear in space<small>🔒 Sealed</small>`;
  return `<button class="spNode ${rfOpen() ? "found" : "fog"} rfStar ${spSel === "rift" ? "sel" : ""}" data-sp="rift" style="left:${RF_POS[0]}%;top:${RF_POS[1]}%">
    <img src="assets/space/sys-rift.webp" alt="" draggable="false"><span class="spLbl">${lbl}</span></button>`;
}
function rfStarPanel() {
  if (!rfOpen()) return `<h3 class="spH"><img class="spI big" src="assets/space/sys-rift.webp" alt="">A tear in space</h3>
    <p>A crack of magenta light near the First Ones' golden ruins. Your scanners can't see inside, and the First Ones won't talk about it.</p>
    <p>Become <b>${lgxI("trusted")}Trusted</b> with the <b>First Ones</b> and they might share their secret.</p>`;
  return `<div class="spCardHead"><div class="spCardSys" style="background-image:url(assets/space/sys-rift.webp)"></div>
      <div class="spHeadTxt"><h3 class="spH"><img class="spI big" src="assets/space/sys-rift.webp" alt="">The Rift</h3>
        <p class="spBio">A tear in space the First Ones sealed long ago. Strange anomalies drift around it, full of Exotic Matter, and the Nyxari stand guard.</p></div></div>
    <div class="spStats"><span><img class="spGi" src="assets/space/good-exotic.webp" alt=""> Exotic Matter: <b>${(SP.goods.exotic || 0).toLocaleString()}</b></span><span>🚀 Expeditions: <b>${RF.exp.length}</b></span><span>📜 Log pages: <b>${RF.logs.length} / ${RF_LOGS.length}</b></span></div>
    <div class="spBtns"><button class="btn big" data-rfgo="1">🌀 Open the Rift map</button></div>`;
}

/* ----- 🗺️ the Rift map ----- */
function rfShipPos(x, now) {
  const [sx, sy] = rfPos(x.ring, x.slot), out = now < x.t1;
  const p = Math.max(0, Math.min(1, out ? (now - x.t0) / (x.t1 - x.t0) : (now - x.t1) / Math.max(1, x.t2 - x.t1)));
  const t = 0.08 + 0.84 * (out ? p : 1 - p), X = RF_ENTRY[0] + (sx - RF_ENTRY[0]) * t, Y = RF_ENTRY[1] + (sy - RF_ENTRY[1]) * t;
  let ang = Math.atan2((sy - RF_ENTRY[1]), (sx - RF_ENTRY[0]) * spAsp()) * 180 / Math.PI; if (!out) ang += 180; if (ang > 180) ang -= 360;
  return { x: X, y: Y, ang, op: Math.max(0.15, Math.min(1, p / 0.05, (1 - p) / 0.05)) };
}
function rfMapHtml() {
  const now = Date.now();
  const rings = [3, 2, 1].map(n => { const R = RF_RINGS[n], on = rfRingOpen(n);
    return `<ellipse cx="${RF_C[0] * 1.6}" cy="${RF_C[1] * 0.9}" rx="${R.rx * 1.6}" ry="${R.ry * 0.9}" class="rfRing ${on ? "on" : ""}"/>`; }).join("");
  const ringLbl = "";   // (the rings are named in the panel: on the map their labels only crowded the anomalies)
  const sites = RF.sites.map(s => { const [x, y] = rfPos(s.ring, s.slot), busy = rfExpTo(s.id);
    return `<button class="rfSite ${busy ? "busy" : ""} ${rfSel === "site:" + s.id ? "sel" : ""} ${rfRingOpen(s.ring) ? "" : "off"}" data-rf="site:${s.id}" style="left:${x}%;top:${y}%">${rfImg(s.type)}<span class="spLbl"><span class="rfName">${RF_SITES[s.type].name}</span><small>${"●".repeat(s.ch)}</small></span></button>`; }).join("");
  const nyx = SP.races.nyxari.found;
  const ships = RF.exp.map(x => `<img class="spShip courier rfShip" data-rfs="${x.id}" src="assets/space/ship-courier.webp" alt="" draggable="false" style="${spShipCss(rfShipPos(x, now))}">`
    + (x.escort ? `<img class="spShip frigate rfShip" data-rfe="${x.id}" src="assets/space/ship-frigate.webp" alt="" draggable="false" style="${spShipCss(rfShipPos(x, now - 12e3))}">` : "")).join("");
  return `<div class="spMap rfMap" id="spMap"><div class="spWorld" id="spWorld"><svg viewBox="0 0 160 90" preserveAspectRatio="none">${rings}</svg>${ringLbl}
    <button class="rfSpot rfNyx ${rfSel === "nyxari" ? "sel" : ""}" data-rf="nyxari" style="left:${RF_NYX[0]}%;top:${RF_NYX[1]}%"><span class="spLbl">${nyx ? `Nyxari<small>${SP_LEVELS[spLevel("nyxari")].name}</small>` : `Unknown station<small>❓</small>`}</span></button>
    <button class="rfSpot rfHeart ${rfSel === "heart" ? "sel" : ""}" data-rf="heart" style="left:${RF_C[0]}%;top:${RF_C[1]}%"><span class="spLbl">${typeof htMapLbl === "function" ? htMapLbl() : "Heart of the Rift"}</span></button>
    ${sites}${ships}</div>
    <div class="spZoom"><button data-spz="in" title="Zoom in">+</button><button data-spz="out" title="Zoom out">−</button><button data-spz="reset" title="Whole map">⤢</button></div></div>`;
}
// 📱 phones: big buttons under the Rift map for every place on it
function rfChipsHtml() {
  const chip = (key, img, name, sub) => `<button class="spChip2 ${rfSel === key ? "sel" : ""}" data-rf="${key}"><img src="${img}" alt=""><span><b>${name}</b><small>${sub}</small></span></button>`;
  const out = [chip("home", "assets/space/sys-rift.webp", "The Rift", `📡 ${RF.sites.length} anomalies`),
    chip("nyxari", "assets/space/sys-nyxari.webp", SP.races.nyxari.found ? "Nyxari" : "Unknown station", SP.races.nyxari.found ? `${SP_LEVELS[spLevel("nyxari")].icon} ${SP_LEVELS[spLevel("nyxari")].name}` : "❓")];
  for (const s of RF.sites.slice().sort((a, b) => a.ring - b.ring)) out.push(chip("site:" + s.id, `assets/rift/site-${s.type}.webp`, RF_SITES[s.type].name, `${RF_RINGS[s.ring].name}${rfExpTo(s.id) ? " · 🚀" : ""}`));
  out.push(chip("heart", "assets/space/sys-heart.webp", "Heart of the Rift", typeof htMapLbl === "function" ? htMapLbl().replace(/^.*<small>|<\/small>$/g, "") : "🔒"));
  return `<div class="spChips2">${out.join("")}</div>`;
}
function rfExpLine(x) {
  const now = Date.now(), name = RF_SITES[x.type].name;
  const st = now < x.t1 ? `arrives in <b data-spt="${x.t1}">${spClock(x.t1 - now)}</b>` : `coming home, back in <b data-spt="${x.t2}">${spClock(x.t2 - now)}</b>`;
  return `<div class="spTrip">${lgxI("send")}${name}${x.escort ? ` + ${spSI("frigate")}` : ""} · ${st}</div>`;
}
function rfRingHtml(n) {
  const R = RF_RINGS[n], on = rfRingOpen(n), sites = rfRingSites(n).length, mins = Math.round(rfOneWay(n) * 2 / 60e3);
  let why = "";
  if (spRL("riftnav") < R.nav) why = `Research 🌀 Rift Navigation ${R.nav}`;
  else if (spLevel("nyxari") < R.nyx) why = R.nyx >= 4 ? "Become Trusted with the Nyxari" : "Become Acquainted with the Nyxari";
  const can = rfScanCan(n);
  return `<div class="rfRingRow ${on ? "" : "locked"}"><div><b>${on ? "" : "🔒 "}${R.name}</b> <span class="muted">· ${mins} min round trip · 👾 ${Math.round(R.amb * 100)}% ambush</span>
      <div class="muted">${on ? `Anomalies: ${sites} / ${rfMax()}` : why}</div></div>
    ${on && SP.legacy && SP.legacy.arm && SP.legacy.arm.scan && sites < rfMax() ? `<button class="btn ghost small" data-lgscan="${n}" title="A free scan">🎟️ ${SP.legacy.arm.scan}</button>` : ""}
    ${on ? `<button class="btn small" data-rfscan="${n}" ${can ? "" : "disabled"} title="${sites >= rfMax() ? "This ring is full: explore the anomalies first" : ""}">📡 Scan · 🔬 ${RF_SCAN_SCI}${R.scanExo ? ` + <img class="spGi" src="assets/space/good-exotic.webp" alt=""> ${R.scanExo}` : ""}</button>` : ""}</div>`;
}
function rfHomePanel() {
  const warp = (RF.warpUntil || 0) - Date.now();
  return `<h3 class="spH"><img class="spI big" src="assets/space/sys-rift.webp" alt="">The Rift</h3>
    <p>Scan a ring to find anomalies, then send courier ships to explore them. Each anomaly lasts a few trips before it collapses. A 🛡️ frigate escort drives off the Voidspawn.</p>
    <div class="spStats"><span><img class="spGi" src="assets/space/good-exotic.webp" alt=""> Exotic Matter: <b>${(SP.goods.exotic || 0).toLocaleString()}</b></span><span>${lgxI("send")}Couriers free: <b>${spFree()} / ${spShips()}</b></span>${spRL("frigate") ? `<span>${spSI("frigate")} Frigates free: <b>${spFrigFree()} / ${SP.fleet.frigates}</b></span>` : ""}</div>
    ${warp > 0 ? `<div class="spRow rfWarp">🕳️ <span><b>Wormhole shortcut:</b> every space trip is 30% faster for <b data-spt="${RF.warpUntil}">${spClock(warp)}</b>.</span></div>` : ""}
    ${!spRL("riftnav") ? `<p class="spWarn">🔬 Research <b>🌀 Rift Navigation</b> (🌌 Space → Research) to fly into the Rift.</p>` : ""}
    ${typeof auRiftHtml === "function" ? auRiftHtml() : ""}
    <h4>📡 Rings</h4>${[1, 2, 3].map(rfRingHtml).join("")}
    ${RF.exp.length ? `<h4>Expeditions</h4>${RF.exp.map(rfExpLine).join("")}` : ""}
    <div class="spBtns"><button class="btn ghost" data-rflogs="1">📜 Log pages (${RF.logs.length} / ${RF_LOGS.length})</button></div>
    <div class="spStats"><span>🚀 Explored: <b>${RF.stats.exp || 0}</b></span><span>👾 Ambushes: <b>${RF.stats.ambush || 0}</b></span><span>⚛️ Exotic Matter found: <b>${(RF.stats.exotic || 0).toLocaleString()}</b></span></div>`;
}
function rfLootHint(t, n) {
  const e = Math.round(RF_EXO[n] * rfExoMult());
  return { bloom: `⚛️ about ${e} Exotic Matter`, nest: `⚛️ about ${e * 2} Exotic Matter`, gravity: `⏳ about ${30 * n} Time Shards and a little Exotic Matter`,
    wormhole: `🕳️ 24 h of 30% faster space trips, and a little Exotic Matter`, wreck: `🛠️ about ${12 * n} crafted resources, money, maybe a 📜 log page`,
    beacon: SP.races.nyxari.found ? `📜 a log page and Nyxari friendship` : `📡 someone is calling...` }[t];
}
function rfSitePanel(s) {
  if (!s) { rfSel = "home"; return rfHomePanel(); }
  const D = RF_SITES[s.type], R = RF_RINGS[s.ring], x = rfExpTo(s.id), mins = Math.max(1, Math.round(rfOneWay(s.ring, s.type) / 60e3));
  const fr = typeof spFrigFree === "function" && spFrigFree() > 0, amb = Math.round(rfAmb(s) * 100), on = rfRingOpen(s.ring);
  return `<div class="rfSiteHead">${rfImg(s.type, "rfSiteBig")}<div><h3>${D.name}</h3><div class="muted">${R.name} · trips left: <b>${s.ch}</b></div></div></div>
    <p class="spBio">${D.desc}</p>
    <div class="spInfo"><div class="spRow">${spI("distance")}<span><b>Distance:</b> ${mins} min there, ${mins} min back</span></div>
      <div class="spRow">🎁 <span><b>Loot:</b> ${rfLootHint(s.type, s.ring)}</span></div>
      <div class="spRow">👾 <span><b>Voidspawn:</b> ${amb}% chance of an ambush. ${s.type === "nest" ? "Without an escort they take everything." : "Without an escort they take half the loot."} A frigate drives them off (${RF_EV.frigLose * 100}% chance it is destroyed).</span></div></div>
    ${x ? rfExpLine(x) : !on ? `<p class="muted">🔒 This ring is closed.</p>` : `<div class="spBtns"><button class="btn big" data-rfsend="1" ${spFree() && fr ? "" : "disabled"}>${spSI("frigate", "spShipI btnI")}Send with escort</button>
      <button class="btn ${s.type === "nest" ? "ghost dangerBtn" : "ghost"}" data-rfsend="0" ${spFree() ? "" : "disabled"}>${spSI("courier", "spShipI btnI")}Send without escort</button></div>
      <div class="muted">${!spFree() ? "All your courier ships are busy." : !fr ? (spRL("frigate") ? "No free frigate right now." : "Research 🛡️ Escort Frigates to protect your couriers.") : `🛡️ Frigates free: ${spFrigFree()}`}</div>`}
    <div class="spBtns"><button class="btn ghost small" data-rf="home">← The Rift</button></div>`;
}
function rfPanelHtml() {
  if (rfSel === "nyxari") {
    if (!SP.races.nyxari.found) return `<h3 class="spH"><img class="spI big" src="assets/space/sys-nyxari.webp" alt="">Unknown station</h3><p>A dark fortress at the edge of the Rift, ringed by turrets. It doesn't answer your hails. Maybe a beacon in the Shallow Rift will tell you more.</p><div class="spBtns"><button class="btn ghost small" data-rf="home">← The Rift</button></div>`;
    spSel = "nyxari"; return spPanelHtml() + `<div class="spBtns"><button class="btn ghost small" data-rf="home">← The Rift</button></div>`;
  }
  if (rfSel === "heart" && typeof htPanel === "function") return htPanel();
  if (rfSel === "heart") return `<h3 class="spH"><img class="spI big" src="assets/space/sys-heart.webp" alt="">Heart of the Rift</h3>
    <p class="spBio">A crystal as big as a moon, beating like a living thing inside the First Ones' cracked lock. Something with many eyes is waking up in there.</p>
    <p>🔒 Only a war fleet could reach the Heart. The Nyxari are building one: <b>coming in a future update</b>.</p><div class="spBtns"><button class="btn ghost small" data-rf="home">← The Rift</button></div>`;
  if (rfSel.startsWith("site:")) return rfSitePanel(rfSite(Number(rfSel.slice(5))));
  return rfHomePanel();
}
function rfPageHtml() {
  if (!rfOpen()) { state.logiPage = "space"; return ""; }
  return `<div class="card spResBar" id="spResBar">${spResHtml()}</div><div class="spMapLayout ${spSheet ? "sheetOpen" : ""}"><div class="card spMapCard"><div class="row"><h2 style="margin:0">🌀 The Rift</h2><span class="spFreeBadge ${spFree() ? "" : "none"}" title="Free courier ships">🚀 <b>${spFree()}</b><small>/ ${spShips()}</small><span>${spFree() === 1 ? "courier free" : "couriers free"}</span></span></div>${rfMapHtml()}${rfChipsHtml()}</div>
    <div class="card spPanel ${spSheet ? `sheet${spSheetNew ? " anim" : ""}` : ""}" data-sel="${rfSel}"><button class="spSheetX" data-spsheet="close" title="Close">✕</button>${rfPanelHtml()}</div></div>`;
}
function rfLogsModal() {
  showModal(`<h2>📜 Log pages (${RF.logs.length} / ${RF_LOGS.length})</h2>
    <p class="muted">Pages from old ships lost in the Rift. Find them in 🛰️ wrecks and 📡 beacons.</p>
    <div class="rfLogs">${RF_LOGS.map((t, i) => RF.logs.includes(i) ? `<div class="rfLog"><b>#${i + 1}</b> ${t}</div>` : `<div class="rfLog off"><b>#${i + 1}</b> ???</div>`).join("")}</div>
    <div class="row" style="justify-content:center"><button class="btn" data-modal="close">Close</button></div>`);
  $("modalBox").classList.add("wide");
}
// every second: move the Rift ships (no full rebuild)
setInterval(() => {
  if (!spShown() || state.logiPage !== "rift") return;
  const now = Date.now();
  for (const x of RF.exp) {
    const el = document.querySelector(`.rfShip[data-rfs="${x.id}"]`); if (el) el.style.cssText = spShipCss(rfShipPos(x, now));
    const es = document.querySelector(`.rfShip[data-rfe="${x.id}"]`); if (es) { if (!x.escort) es.remove(); else es.style.cssText = spShipCss(rfShipPos(x, now - 12e3)); }
  }
}, 1000);

/* ----- 🔘 clicks ----- */
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-rfgo]");
  if (go) { if (!$("modal").hidden) hideModal(); if (!rfOpen()) return; rfSel = "home"; state.logiPage = "rift"; if (state.view !== "logistics") showView("logistics"); spApplyPage(); save(); return; }
  if (!e.target.closest("#spaceView")) return;
  const n = e.target.closest("[data-rf]");
  if (n) { rfSel = n.dataset.rf; if (rfSel === "nyxari" && SP.races.nyxari.found) spSel = SP.sel = "nyxari";
    spSheetNew = spSheet = document.body.classList.contains("phone") && rfSel !== "home"; renderSpace(); return; }
  if (isPaused()) return;
  const sc = e.target.closest("[data-rfscan]"); if (sc) return rfScan(Number(sc.dataset.rfscan));
  const sd = e.target.closest("[data-rfsend]"); if (sd && rfSel.startsWith("site:")) return rfSend(Number(rfSel.slice(5)), sd.dataset.rfsend === "1");
  if (e.target.closest("[data-rflogs]")) rfLogsModal();
});
// catch up on what happened in the Rift while the game was closed
(() => { const msgs = []; if (rfTick(Date.now(), msgs)) save(); spLogAdd(msgs); msgs.slice(0, 3).forEach(m => showNotice(m)); spRefreshWarn(); })();
