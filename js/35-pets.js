/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🐾 PETS PAGE (top tab). Room for more pets later.
   - Top: your pet collection (owned pets in colour, unknown ones as "?"), and a reminder that pets stay through prestiges.
   - One card per pet: portrait, name (✏️ to rename), a live status line with "Go see", stats,
     an Active / Resting switch (resting = hidden and not working), its own settings, and "How it works" folded away.
   - The page is built once; every second only the live parts (status, numbers) are updated, so taps on the
     switches are never lost and the pictures don't reload.
   ===================================================================== */
const PET_SLOTS = 5;   // pets in the game (owned + still to find), for the "2 / 4" count
let petPageSig = "", petEditing = "";

const petHas = () => typeof petOwned === "function" && petOwned();
const pipHas = () => typeof pipOwned === "function" && pipOwned();
const petOn = () => petHas() && !state.pet.hidden;
const pipOn = () => pipHas() && !state.pip.off;
const digyHas = () => typeof digyOwned === "function" && digyOwned();
const baoHas = () => typeof baoOwned === "function" && baoOwned();
const nestHas = () => typeof nestOwned === "function" && nestOwned();

// 🔴 live parts (keyed by data-pv)
function petLive() {
  const v = {};
  if (petHas()) {
    const P = state.pet;
    const es = LANG === "es";
    v.mStatus = !petOn() ? (es ? `${pi("resting", "💤")} <b>Descansando.</b> Apagado: no está en la página de ${pi("income", "💰")} Ingresos y no compra bebidas ni toca la moneda.` : `${pi("resting", "💤")} <b>Resting.</b> Turned off: he isn't on the ${pi("income", "💰")} Income page and doesn't buy drinks or tap.`)
      : energyActive() ? (es ? `${pi("tap", "👆")} <b>Bebida energética activa</b> · quedan ${state.energyLeft} s. Toca la moneda mientras estás en la página de ${pi("income", "💰")} Ingresos.` : `${pi("tap", "👆")} <b>Energy drink active</b> · ${state.energyLeft} s left. He taps the coin while you're on the ${pi("income", "💰")} Income page.`)
      : state.energyCooldown > PET_WAKE_BEFORE ? (es ? `${pi("sleep", "😴")} <b>Durmiendo.</b> Se despierta en <b>${clockMs((state.energyCooldown - PET_WAKE_BEFORE) * 1000)}</b>, justo antes de la próxima bebida.` : `${pi("sleep", "😴")} <b>Sleeping.</b> Wakes up in <b>${clockMs((state.energyCooldown - PET_WAKE_BEFORE) * 1000)}</b>, just before the next drink.`)
      : state.money >= ENERGY_PRICE ? (es ? `${pi("awake", "⚡")} <b>Despierto.</b> Comprará la próxima bebida energética en cuanto abras la página de ${pi("income", "💰")} Ingresos.` : `${pi("awake", "⚡")} <b>Awake.</b> He'll buy the next energy drink as soon as you open the ${pi("income", "💰")} Income page.`)
      : (es ? `${pi("awake", "⚡")} <b>Despierto.</b> Esperando a que tengas ${fmt(ENERGY_PRICE)} para la próxima bebida energética.` : `${pi("awake", "⚡")} <b>Awake.</b> Waiting until you have ${fmt(ENERGY_PRICE)} for the next energy drink.`);
    v.mStats = `<span>${pi("money", "💰")} Earned: <b>${fmt(P.earned || 0)}</b></span><span>${pi("tap", "👆")} Coin taps: <b>${(P.taps || 0).toLocaleString()}</b></span><span>${pi("drink", "⚡")} Energy drinks: <b>${(P.drinks || 0).toLocaleString()}</b></span><span>${pi("heart", "❤️")} Petted: <b>${(P.pets || 0).toLocaleString()}</b></span>`;
  }
  if (pipHas()) {
    const Q = state.pip, now = Date.now(), ph = pipPhase(now);
    const es = LANG === "es";
    v.pStatus = !pipOn() ? (es ? `${pi("resting", "💤")} <b>Descansando.</b> Apagado: no está en la página de la ${pi("art", "🖼️")} Galería de arte y su reloj de pintura está en pausa.` : `${pi("resting", "💤")} <b>Resting.</b> Turned off: he isn't on the ${pi("art", "🖼️")} Art Gallery page and his painting clock is paused.`)
      : ph.painting ? (es ? `${pi("painting", "🎨")} <b>Pintando el cuadro n.º ${(Q.painted + 1).toLocaleString()}</b> · listo en <b>${clockMs(ph.next - now)}</b>` : `${pi("painting", "🎨")} <b>Painting #${(Q.painted + 1).toLocaleString()}</b> · done in <b>${clockMs(ph.next - now)}</b>`)
      : (es ? `${pi("sleep", "😴")} <b>Dormido.</b> El próximo cuadro empieza en <b>${clockMs(ph.next - PIP_PAINT - now)}</b>` : `${pi("sleep", "😴")} <b>Asleep.</b> Next painting starts in <b>${clockMs(ph.next - PIP_PAINT - now)}</b>`);
    v.pStats = `<span>${pi("money", "💰")} Earned: <b>${fmt(Q.earned || 0)}</b></span><span>${pi("paintings", "🖼️")} Paintings: <b>${(Q.painted || 0).toLocaleString()}</b></span><span>${pi("kept", "📥")} Kept: <b>${(Q.kept || 0).toLocaleString()}</b></span><span>${pi("sold", "💵")} Sold: <b>${(Q.sold || 0).toLocaleString()}</b></span><span>${pi("heart", "❤️")} Petted: <b>${(Q.pets || 0).toLocaleString()}</b></span><span>${pi("grumpy", "😤")} Disturbed: <b>${(Q.pokes || 0).toLocaleString()}</b></span>`;
  }
  if (digyHas()) {
    const D = state.digy, o = D.ores || {};
    v.dStatus = digyStatus();
    v.dStats = `<span>${pi("hauls", "⛏️")} Hauls: <b>${(D.hauls || 0).toLocaleString()}</b></span>${Object.keys(DIGY_HAUL).map(k => `<span class="digyOre">${oreIcon(k)}<b>${(o[k] || 0).toLocaleString()}</b></span>`).join("")}<span>⛏️ Mines bought: <b>${(D.mines || 0).toLocaleString()}</b></span><span>${pi("heart", "❤️")} Petted: <b>${(D.pets || 0).toLocaleString()}</b></span><span>${pi("grumpy", "😤")} Disturbed: <b>${(D.pokes || 0).toLocaleString()}</b></span>`;
  }
  if (baoHas()) {
    const B = state.bao, left = (B.next || 0) - Date.now();
    v.bStatus = B.off ? `${pi("resting", "💤")} <b>Resting.</b> He doesn't deliver gifts.`
      : left > 0 ? `${pi("sleep", "😴")} <b>At home.</b> Next delivery in <b>${typeof giftClock === "function" ? giftClock(left) : ""}</b>.`
      : `📮 <b>Ready to deliver.</b> He takes a gift to a friend as soon as one can get one (you need to be signed in).`;
    v.bStats = `<span>📮 Gifts delivered: <b>${(B.sent || 0).toLocaleString()}</b></span><span>❤️ Petted: <b>${(B.petted || 0).toLocaleString()}</b></span>`;
  }
  if (nestHas()) { v.nStatus = nestStatus(); v.nStats = nestStats(); }
  return v;
}

function petNameHtml(k, name) {
  if (petEditing === k) return `<input class="petNameInput" id="${k === "pet" ? "petName" : k === "digy" ? "digyName" : k === "bao" ? "baoName" : k === "nest" ? "nestName" : "pipName"}" maxlength="16" value="${escapeHtml(name)}" aria-label="Name" data-noi18n>`;
  return `<span data-noi18n>${escapeHtml(name)}</span><button class="petEdit" data-petedit="${k}" title="Rename" aria-label="Rename">✏️</button>`;
}
function petSwitchRow(attr, on, onText, offText) {
  return `<div class="orRow petOnRow"><span class="grow"><b>${on ? pi("awake", "🟢") : pi("resting", "💤")} <span>${on ? "Active" : "Resting"}</span></b><small>${on ? onText : offText}</small></span>
    <span class="orSwitch ${on ? "on" : ""}" ${attr} role="switch" tabindex="0" aria-checked="${on}"></span></div>`;
}

function renderPetPage() {
  const box = $("petPage"); if (!box) return;
  const has = petHas(), pip = pipHas(), P = state.pet || {}, Q = state.pip || {}, v = petLive();
  const dg = digyHas(), D = state.digy || {};
  const bh = baoHas(), Bo = state.bao || {};
  const nh = nestHas();
  const owned = (has ? 1 : 0) + (pip ? 1 : 0) + (dg ? 1 : 0) + (bh ? 1 : 0) + (nh ? 1 : 0);
  // 🐾 collection row
  const slot = (k, img, name, hint) => k ? `<button class="petPick" data-petgo="${k}"><img src="${img}" alt=""><span data-noi18n>${escapeHtml(name)}</span></button>`
    : `<div class="petPick unknown" title="${hint}"><span class="petQ">?</span><span>${hint}</span></div>`;
  const top = `<div class="card petTop"><div class="petTopHead"><h2 style="margin:0"><span>🐾 Your pets</span> <span class="muted" data-noi18n>${owned} / ${PET_SLOTS}</span></h2>
      <span class="muted">🔁 Pets stay with you through prestige resets.</span></div>
    <div class="petPicks">
      ${slot(has && "pet", "assets/pet/pet-portrait.webp", petCleanName(P.name) || "Mochi", "🏴‍☠️ Pirate loot boxes")}
      ${slot(pip && "pip", "assets/pip/pip-portrait.webp", pipHas() ? pipName() : "", "🎨 An art-loving alien race")}
      ${slot(dg && "digy", "assets/digy/digy-portrait.webp", dg ? digyName() : "", "🗿 The rock-eating Kragg")}
      ${slot(bh && "bao", "assets/icons/ico-pet-panda.webp", bh ? baoName() : "", "🎁 A gift from a friend")}
      ${slot(nh && "nest", "assets/nest/portrait.webp", nh ? nestName() : "", "🕸️ Something lives in the casino walls")}
    </div>
    ${owned < PET_SLOTS ? `<div class="muted petFind">${!has ? "<span>🏴‍☠️ Open pirate loot boxes in 🎮 Mini-games → 🚀 Nebula Strike (levels 4 and 5, or the pirate chest in the hangar). Every box has a small chance to hold a pet.</span>" : ""}
      ${!pip ? "<span>🎨 Rumour has it an art-loving alien race has a painter who'd love a new home.</span>" : ""}
      ${!dg ? "<span>🗿 The rock-eating Kragg are said to build little mining robots for their friends.</span>" : ""}
      ${!bh ? "<span>🎁 Gifts from your friends have a tiny chance to hold a pet.</span>" : ""}
      ${!nh ? "<span>🕸️ High rollers who have seen the Rift say something skitters in the casino walls.</span>" : ""}</div>` : ""}</div>`;
  const mine = has ? `<div class="card petCard" id="petCard-pet">
      <div class="petHero"><img class="petHeroPic" src="assets/pet/pet-portrait.webp" alt="">
        <div class="petHeroInfo"><h2 class="petNameH">${petNameHtml("pet", petCleanName(P.name) || "Mochi")}</h2>
          <div class="muted">Your baby dragon-moth${P.at ? ` · together since ${new Date(P.at).toLocaleDateString()}` : ""}</div>
          <div class="petStatus"><span data-pv="mStatus" data-noi18n>${v.mStatus}</span><button class="btn small" data-petvisit="pet">Go see him →</button></div>
          <div class="petStats" data-pv="mStats">${v.mStats}</div></div></div>
      ${petSwitchRow('data-pet="show"', petOn(), "Lives on the 💰 Income page and runs your ⚡ energy drink.", "Hidden. He doesn't buy energy drinks or tap the coin.")}
      <details class="petHow"><summary>ℹ️ How it works</summary>
      <ul class="petDoes">
        <li>⚡ Buys the energy drink by itself when it's ready and you can afford it.</li>
        <li>👆 While the drink is active, it taps the coin for you: 10 clicks per second, worth the same as yours (they count for 🏆 achievements too).</li>
        <li>😴 While the drink cools down it walks off and sleeps, and wakes up 10 seconds before the next drink.</li>
        <li>❤️ Click it to pet it. Pet it 5 times in a row and it jumps for joy!</li>
        <li>💰 "Earned" counts his coin taps from this update on.</li>
      </ul></details></div>` : "";
  const pipCard = pip ? `<div class="card petCard" id="petCard-pip">
      <div class="petHero"><img class="petHeroPic" src="assets/pip/pip-portrait.webp" alt="">
        <div class="petHeroInfo"><h2 class="petNameH">${petNameHtml("pip", pipName())}</h2>
          <div class="muted">Your Lumerian painter${Q.at ? ` · together since ${new Date(Q.at).toLocaleDateString()}` : ""}</div>
          <div class="petStatus"><span data-pv="pStatus" data-noi18n>${v.pStatus}</span><button class="btn small" data-petvisit="pip">Go see him →</button></div>
          <div class="petStats" data-pv="pStats">${v.pStats}</div></div></div>
      ${petSwitchRow('data-pip="toggle"', pipOn(), "Lives on the 🖼️ Art Gallery page and paints every 15 minutes.", "Hidden, and his painting clock is paused until you turn him back on.")}
      <div class="orRow petOnRow"><span class="grow"><b>Always sell his paintings</b><small>${Q.sellAll ? "Every painting is sold right away for money." : "Paintings go to your 🖼️ collection; he only sells when it's full."}</small></span>
        <span class="orSwitch ${Q.sellAll ? "on" : ""}" data-pip="sell" role="switch" tabindex="0" aria-checked="${!!Q.sellAll}"></span></div>
      <details class="petHow"><summary>ℹ️ How it works</summary>
      <ul class="petDoes">
        <li>🎮 Lives at the top of the Art Gallery page, next to his easel.</li>
        <li>🎨 Every 15 minutes he paints a 🟡 Normal painting: 14 minutes asleep, then 1 minute of painting. His copies are 85–95% matches.</li>
        <li>🖼️ The painting goes to your collection. If it's full (or "Always sell" is on), he sells it right away. Both count for 🏆 achievements.</li>
        <li>🌙 He keeps painting while the game is closed (up to 24 hours).</li>
        <li>❤️ Click him while he sleeps to pet him. Don't poke him while he's painting: he gets a bit grumpy!</li>
      </ul></details></div>` : "";
  const digyCard = dg ? `<div class="card petCard" id="petCard-digy">
      <div class="petHero"><img class="petHeroPic" src="assets/digy/digy-portrait.webp" alt="">
        <div class="petHeroInfo"><h2 class="petNameH">${petNameHtml("digy", digyName())}</h2>
          <div class="muted">Your Kragg mining robot${D.at ? ` · together since ${new Date(D.at).toLocaleDateString()}` : ""}</div>
          <div class="petStatus"><span data-pv="dStatus" data-noi18n>${v.dStatus}</span><button class="btn small" data-petvisit="digy">Go see him →</button></div>
          <div class="petStats" data-pv="dStats">${v.dStats}</div></div></div>
      ${petSwitchRow('data-digy="toggle"', !D.off, "Lives on the ⛏️ Gold Mine Dig page and digs when your mine energy is full.", "Hidden. He doesn't dig, and your mine energy is all yours.")}
      <details class="petHow"><summary>ℹ️ How it works</summary>
      <ul class="petDoes">
        <li>🔋 His battery is your ⛏️ mine energy. When it's full, he wakes up and digs for 30 seconds, using ⚡ 3 energy.</li>
        <li><span>⛏️ Every dig brings this haul to your vault:</span> ${digyHaulHtml()}</li>
        <li>⏸️ He never digs while you're in a run, and you can't start a run while he digs.</li>
        <li>🏭 He keeps your ⛏️ Gold Mines (Income → Special businesses) open: when one runs out of gold, he buys a new one as soon as you have the money.</li>
        <li>🌙 He keeps working while the game is closed (up to 24 hours).</li>
        <li>❤️ Click him to pet him (5 in a row and he jumps for joy). Don't poke him while he digs: he gets grumpy!</li>
      </ul></details></div>` : "";
  // keep the folded / unfolded "How it works" as it was
  const open = [...box.querySelectorAll("details.petHow")].map(d => d.open);
  const baoCard = bh ? `<div class="card petCard" id="petCard-bao">
      <div class="petHero"><img class="petHeroPic" src="assets/icons/ico-pet-panda.webp" alt="">
        <div class="petHeroInfo"><h2 class="petNameH">${petNameHtml("bao", baoName())}</h2>
          <div class="muted">Your panda mail carrier${Bo.at ? ` · together since ${new Date(Bo.at).toLocaleDateString()}` : ""}</div>
          <div class="petStatus"><span data-pv="bStatus" data-noi18n>${v.bStatus}</span><button class="btn small" data-petvisit="bao">Go see him →</button></div>
          <div class="petStats" data-pv="bStats">${v.bStats}</div></div></div>
      ${petSwitchRow('data-bao="toggle"', !Bo.off, "Lives in 👤 Profile → 👥 Friends → 🎁 Gifts and delivers a gift every 24 hours.", "Resting. He sleeps and doesn't deliver gifts.")}
      <details class="petHow"><summary>ℹ️ How it works</summary>
      <ul class="petDoes">
        <li>📮 Every 24 hours he takes a gift to the friend you haven't sent one to for the longest (that friend's 24-hour timer still counts). No Gift Factory needed.</li>
        <li>🐼 Between deliveries he sleeps, breaks bamboo and eats it.</li>
        <li>❤️ Click him to pet him.</li>
      </ul></details></div>` : "";
  box.innerHTML = top + mine + pipCard + digyCard + baoCard + (nh ? nestCardHtml() : "");
  box.querySelectorAll("details.petHow").forEach((d, i) => { if (open[i]) d.open = true; });
  petPageSig = petSig();
  const inp = box.querySelector(".petNameInput"); if (inp) { inp.focus(); inp.select(); }
}
// what decides the page's layout (anything else is a live part)
const petSig = () => [nestHas(), nestHas() && !state.nest.off, nestHas() && state.nest.name, baoHas(), baoHas() && !state.bao.off, baoHas() && state.bao.name, petHas(), pipHas(), digyHas(), digyHas() && !state.digy.off, digyHas() && state.digy.name, petOn(), pipOn(), !!(state.pip && state.pip.sellAll), state.pet && state.pet.name, state.pip && state.pip.name, petEditing, LANG].join("|");

// every second: update the live parts only (or rebuild if the layout changed)
setInterval(() => {
  if (state.view !== "pet" || $("petView").hidden) return;
  if (petEditing) return;   // typing a name: leave the page alone
  if (petSig() !== petPageSig) return renderPetPage();
  const v = petLive();
  document.querySelectorAll("#petPage [data-pv]").forEach(el => { const h = v[el.dataset.pv]; if (h != null && el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } });
}, 1000);

$("petPage").addEventListener("click", (e) => {
  const ed = e.target.closest("[data-petedit]");
  if (ed) { petEditing = ed.dataset.petedit; renderPetPage(); return; }
  const go = e.target.closest("[data-petgo]");
  if (go) { const c = $("petCard-" + go.dataset.petgo); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const vis = e.target.closest("[data-petvisit]");
  if (vis) { if (vis.dataset.petvisit === "bao") { prof.tab = "friends"; showView("profile"); } else if (vis.dataset.petvisit === "pet") showView("income"); else if (vis.dataset.petvisit === "digy") openGame("mine"); else if (vis.dataset.petvisit === "nest") { if (typeof nestAutoOn === "function" && !nestAutoOn() && casCanLeave()) currentGame = null; showView("casino"); } else openGame("art"); }
});
// ✏️ rename: Enter or leaving the field saves (the change handlers in js/33-pet.js and js/36-pip.js store the name)
$("petPage").addEventListener("keydown", (e) => { if (e.target.classList.contains("petNameInput") && (e.key === "Enter" || e.key === "Escape")) e.target.blur(); });
$("petPage").addEventListener("focusout", (e) => {
  if (!e.target.classList.contains("petNameInput")) return;
  setTimeout(() => { petEditing = ""; renderPetPage(); }, 0);
});
