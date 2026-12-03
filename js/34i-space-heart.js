/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   ❤️‍🔥 THE HEART OF THE RIFT (loaded after js/34h-space-command.js): the finale of Space Logistics.
   · Opens with the Rift Core (🌀 Rift Navigation 3 and the Nyxari 💛 Trusted). On the ⚔️ Command page a story card shows
     the next of 3 battles, one at a time: 1 Breach the Lock (Voidspawn Swarm), 2 The Behemoth Guard (Voidspawn Behemoth),
     3 The Rift Titan (no ship counts double against it). They use the normal fleet rules (chance, losses, Repair Dock).
     At 💖 Allies the Nyxari fight beside you in these battles: +10 more power.
   · Beating the Titan seals the Rift: +10% 🏪 Market prices, Exotic Matter and Command money, the 🔒 Rift sealed achievement
     (it unlocks the 🛡️ Rift Wardens collection). The Rift, its anomalies and the mission board stay open afterwards.
   ===================================================================== */
CM.heart = CM.heart || { stage: 0, sealed: false };
const HT = CM.heart;
const HT_STORY = [
  { who: "nyxari", title: "The lock is breached", text: "\"The swarm is broken! Beyond it the First Ones' lock lies open. Something enormous guards the way to the Heart. Rest your crews, Warden-friend. We go again.\"" },
  { who: "nyxari", title: "The guard has fallen", text: "\"The Behemoth is dead. The Heart beats faster now... it knows we are coming. Its master is waking. Bring every ship you have.\"" },
  { who: "ancient", title: "The Rift is sealed", text: "\"The Titan sleeps again, and the seal holds, stronger than we ever made it. You did what we could not, trader. The galaxy owes you its peace.\"" },
];
const htTier = () => HT.sealed ? null : `heart${HT.stage + 1}`;
const htOpen = () => cmOpen() && typeof rfRingOpen === "function" && rfRingOpen(3);
const htRunning = () => CM.run.some(r => CM_TIER[r.tier].story);
// the story battle you can start now (−1: it has no place on the board)
function htOffer() {
  if (!htOpen() || HT.sealed || htRunning()) return null;
  const k = htTier(), T = CM_TIER[k];
  return { id: -1, tier: k, foe: T.foe, pow: T.pow };
}
function htWin(stage, now, msgs) {
  if (stage !== HT.stage + 1) return;
  HT.stage = stage;
  if (stage >= 3) { HT.sealed = true; HT.sealedAt = now; msgs.push(`🔒 <b>The Rift is sealed!</b> The Titan sleeps again. Bonus: +10% Market prices, Exotic Matter and Command money.`); }
  else msgs.push(`❤️‍🔥 Heart of the Rift: battle ${stage} of 3 won! The next one is waiting on the ⚔️ Command page.`);
  if (!document.hidden) setTimeout(() => htStory(stage), 400);
}
function htStory(stage) {
  if (!$("modal").hidden) hideModal();
  const S = HT_STORY[stage - 1], img = S.who === "ancient" ? "assets/space/aliens/alien-ancient-happy.webp" : "assets/space/aliens/alien-nyxari-happy.webp";
  showModal(`<div class="htStory ${stage >= 3 ? "final" : ""}">${stage >= 3 ? `<img class="htSeal" src="assets/space/sys-heart.webp" alt="">` : cmMI("win", "cmRepI")}
    <h2>${stage >= 3 ? "🔒 " : "❤️‍🔥 "}${S.title}</h2>
    <div class="rfStory"><img src="${img}" alt=""><div><p>${S.text}</p>
      ${stage >= 3 ? `<p><b>Rewards:</b> +10% 🏪 Market prices, ⚛️ Exotic Matter and ⚔️ Command money, forever, and the 🛡️ <b>Rift Wardens collection</b> (🏆 Achievements → 🎁 Rewards).</p>
        <p class="muted">The Rift stays open: its anomalies and the Nyxari's missions keep going.</p>` : `<p class="muted">Battle ${stage + 1} of 3 is waiting on the ⚔️ Command page.</p>`}</div></div></div>
    <div class="row" style="justify-content:center"><button class="btn big" data-modal="close">${stage >= 3 ? "Glory to the Wardens!" : "Onward"}</button></div>`);
  $("modalBox").classList.add("wide");
}
// the story card at the top of the mission board
function htCardHtml() {
  if (!cmOpen()) return "";
  const pips = [1, 2, 3].map(i => `<span class="htPip ${i <= HT.stage ? "on" : ""}">${i}</span>`).join("");
  if (HT.sealed) return `<div class="htCard sealed"><img class="htImg" src="assets/space/sys-heart.webp" alt=""><div><b>🔒 The Rift is sealed</b><div class="htPips">${pips}</div>
    <div class="muted">+10% Market prices, Exotic Matter and Command money.</div></div></div>`;
  if (!htOpen()) return `<div class="htCard locked"><img class="htImg" src="assets/space/sys-heart.webp" alt=""><div><b>❤️‍🔥 Heart of the Rift</b><div class="htPips">${pips}</div>
    <div class="muted">🔒 Open the Rift Core (🌀 Rift Navigation 3 and the Nyxari 💛 Trusted) to fly into the Heart.</div></div></div>`;
  const run = CM.run.find(r => CM_TIER[r.tier].story);
  if (run) return `<div class="htCard"><img class="htImg" src="assets/space/sys-heart.webp" alt=""><div><b>❤️‍🔥 Heart of the Rift</b><div class="htPips">${pips}</div>
    <div class="muted">⚔️ Your fleet is fighting: ${CM_TIER[run.tier].name}.</div></div></div>`;
  return `<h4>❤️‍🔥 Heart of the Rift</h4><div class="htPips big">${pips}</div>${cmOfferHtml(htOffer())}`;
}

/* ----- 🗺️ the Heart on the Rift map ----- */
function htMapLbl() {
  if (HT.sealed) return `Heart of the Rift<small>✨ Sealed</small>`;
  if (!htOpen()) return `Heart of the Rift<small>🔒 Rift Core</small>`;
  return `Heart of the Rift<small>⚔️ Battle ${HT.stage + 1} / 3</small>`;
}
function htPanel() {
  const pips = [1, 2, 3].map(i => `<span class="htPip ${i <= HT.stage ? "on" : ""}">${i}</span>`).join("");
  const steps = [1, 2, 3].map(i => { const T = CM_TIER[`heart${i}`];
    return `<div class="spRow">${i <= HT.stage ? "✅" : i === HT.stage + 1 && !HT.sealed ? "⚔️" : "🔒"}<span><b>${T.name}</b> · ${CM_FOE[T.foe].name} · enemy power ~${T.pow}</span></div>`; }).join("");
  return `<h3 class="spH"><img class="spI big" src="assets/space/sys-heart.webp" alt="">Heart of the Rift</h3>
    <p class="spBio">${HT.sealed ? "The great crystal beats slowly and calmly now, locked behind a seal stronger than the First Ones ever made. The Titan sleeps." :
      "A crystal as big as a moon, beating like a living thing inside the First Ones' cracked lock. Something with many eyes is waking up in there."}</p>
    <div class="htPips big">${pips}</div><div class="spInfo">${steps}</div>
    ${HT.sealed ? `<p>🔒 <b>Sealed!</b> +10% Market prices, Exotic Matter and Command money.</p>` : !htOpen() ? `<p>🔒 Open the Rift Core (🌀 Rift Navigation 3 and the Nyxari 💛 Trusted) to fly into the Heart.</p>` :
      `<p>Win the 3 battles on the ⚔️ Command page to seal the Rift. ${spLevel("nyxari") >= 5 ? "The Nyxari fight beside you: +10 power." : "At 💖 Allies the Nyxari fight beside you (+10 power)."}</p>
       <div class="spBtns"><button class="btn big" data-htgo="1">⚔️ To Command</button></div>`}
    <div class="spBtns"><button class="btn ghost small" data-rf="home">← The Rift</button></div>`;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-htgo]")) return;
  state.logiPage = "command"; spApplyPage(); save();
});
