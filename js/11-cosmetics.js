/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   SHOP: cosmetic items (Wow So Rich Collection)
   ===================================================================== */
// slot: items in the same slot replace each other (only one background at a time)
const COLLECTIONS = [
  // 🎁 every collection is a reward now (the Shop became the 🐾 Pet page), unlocked in 🏆 Achievements → 🎁 Rewards
  { id: "wow",   name: "🐕 Wow So Rich Collection", reward: { ids: ["cash10s"], text: "Unlock 💰 Multi-millionaire" } },
  { id: "ahead", name: "♟️ One Step Ahead Collection", reward: { ids: ["casinoUp"], text: "Unlock 🤑 Beat the house" } },
  { id: "royal", name: "👑 Royal Collection", reward: { ids: ["petf10s"], text: "Unlock 🏦 Friends in high places" } },
  { id: "rain",  name: "🐸 Make It Rain Collection", reward: { ids: ["inc10k", "boost-influence-10", "boost-pill-10"], text: "Unlock 💸 Money fountain, 🎩 Lobbyist and 🧙 Feeling magical" } },
  { id: "emperor", name: "🦁 Emperor Collection", reward: { ids: ["cash10g"], text: "Unlock 🏰 Coin emperor" } },
  { id: "artist", name: "🎨 Artist Collection", reward: { cat: "art", text: "Unlock every 🖼️ Art Gallery achievement" } },
  { id: "bull", name: "🐂 Bull Run Collection", reward: { cat: "invest", text: "Unlock every 📈 Investments achievement" } },
  // a reward can also need a hand-picked list of achievements (ids)
  { id: "shark", name: "🦈 The Shark at the Table Collection", reward: { ids: ["glevel50", "quads4", "play-uth-1000", "play-vp-1000"],
    text: "Unlock 👑 Whale, 🀄 Four of a kind ×4, 🤠 Ultimate Texas Hold'em veteran and 🎴 Video Poker veteran" } },
  { id: "space", name: "🚀 The Space Race Collection", reward: { ids: ["satellite", "sciSpace", "spaceOk", "spaceFail"],
    text: "Unlock 🛰️ Eye in the sky, 🚀 Space race, 🌕 Lift-off! and 💥 Houston, we have a problem" } },
  { id: "global", name: "🌍 The Global Network Collection", reward: { cat: "logistics", text: "Unlock every 🚢 Logistics achievement" } },
  { id: "jackpot", name: "🎰 The Jackpot Collection", reward: { cat: "casino", text: "Unlock every 🎰 Casino achievement" } },
  { id: "goldrush", name: "⛏️ The Gold Rush Collection", reward: { ids: ["mine1", "mine4", "mineRun50", "mineGold"], text: "Unlock ⛏️ Gold digger, ⛏️ Mining magnate, 🪨 Regular miner and 🟡 Golden touch" } },
  { id: "gambler99", name: "🦊 Master Gambler Coin", reward: { ids: ["glevel99"], text: "Unlock 💎 Casino legend (Gambler level 99)" } },
  { id: "investor99", name: "🦉 Master Investor Coin", reward: { ids: ["ilevel99"], text: "Unlock 🏛️ Market maker (Investor level 99)" } },
  { id: "logistics99", name: "🦅 Master Logistics Coin", reward: { ids: ["llevel99"], text: "Unlock 🏆 Logistics legend (Logistics level 99)" } },
  // 🧬 secret like the Gene Splicer: hidden until the 2nd prestige
  { id: "mutant", name: "🧬 The Mad Lab Collection", hidden: () => !((state.legacy && state.legacy.count) >= 2),
    reward: { ids: ["gene1", "gene10", "gene50", "geneKraken", "geneElder", "geneUnicorn"],
      text: "Unlock every 🧬 Genetics achievement except 🧬 Master of life" } },
  // 🃏 veteran card decks: one per card game
  { id: "snake", name: "🐍 Snake in a Top Hat Deck", reward: { ids: ["play-blackjack-1000"], text: "Unlock 🃏 Blackjack veteran (1,000 hands)" } },
  { id: "dragon", name: "🐉 Dragon Deck", reward: { ids: ["bac500"], text: "Unlock 🎴 Baccarat high society (500 hands)" } },
  { id: "rat", name: "🐀 Rat Hacker Deck", reward: { ids: ["play-vp-1000"], text: "Unlock 🎴 Video Poker veteran (1,000 hands)" } },
  { id: "cowboy", name: "🤠 Cat Cowboy Deck", reward: { ids: ["play-uth-1000"], text: "Unlock 🤠 Ultimate Texas Hold'em veteran (500 hands)" } },
  { id: "strongman", name: "🦛 The Strongman Collection", reward: { ids: ["boost-energy-100", "click100k"], text: "Unlock ⚡ Wired for life and 🦾 Iron finger" } },
  { id: "spacebattle", name: "🏴‍☠️ The Space Battle Collection", reward: { ids: ["shLv4", "shFleet"], text: "Unlock 🏴‍☠️ Pirate's bane and 🛸 Full hangar" } },
  { id: "council", name: "👽 The Space Council Collection", reward: { ids: ["spAllies3"], text: "Unlock 👑 Friends forever" } },
  { id: "rift", name: "🛡️ The Rift Wardens Collection", reward: { ids: ["rfSealed"], text: "Unlock 🔒 Rift sealed" }, hidden: () => !(state.space && state.space.rift && state.space.rift.open) },
];
// 🛡️ painted collection emblems (assets/col/<id>.webp): the title shows the emblem instead of the leading emoji
const COL_EMBLEMS = new Set(["wow", "ahead", "royal", "rain", "emperor", "artist", "bull", "shark",
  "space", "global", "jackpot", "goldrush", "gambler99", "investor99", "logistics99", "strongman", "mutant", "snake", "dragon", "rat", "cowboy", "spacebattle", "council", "rift"]);
const colTitle = (col) => COL_EMBLEMS.has(col.id)
  ? `<img class="colEmblem" src="assets/col/${col.id}.webp" alt="">${col.name.replace(/^\S+\s/, "")}` : col.name;
const COSMETICS = [
  { id: "wowBg",   collection: "wow", slot: "background", name: "Wow So Rich Background", price: 5000000, desc: "A very rich Shiba Inu tycoon counts his cash in a glittering office, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/wow-background-thumb.jpg')"></div>` },
  { id: "wowCoin", collection: "wow", slot: "coin", name: "Wow So Rich Coin", price: 5000000, desc: "Replaces the golden coin you click with the Wow So Rich coin.",
    preview: `<div class="preview"><img src="assets/wow-coin.webp" alt="Wow So Rich coin"></div>` },
  { id: "snakeCards", collection: "snake", slot: "cards", name: "Snake in a Top Hat Cards", price: 0, desc: "A full deck with the top-hatted snake family on the Jacks, Queens, Kings and Joker, for every card game. Reward for 🃏 Blackjack veteran.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-snake/Jc.webp" alt=""><img src="assets/cards-snake/Qh.webp" alt=""><img src="assets/cards-snake/Ks.webp" alt="Snake in a Top Hat cards"></div>` },
  { id: "dragonCards", collection: "dragon", slot: "cards", name: "Dragon Cards", price: 0, desc: "A full deck with the dragon court on the Jacks, Queens, Kings and Joker, for every card game. Reward for 🎴 Baccarat high society.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-dragon/Jc.webp" alt=""><img src="assets/cards-dragon/Qh.webp" alt=""><img src="assets/cards-dragon/Ks.webp" alt="Dragon cards"></div>` },
  { id: "ratCards", collection: "rat", slot: "cards", name: "Rat Hacker Cards", price: 0, desc: "A full deck with the rat hacker crew on the Jacks, Queens, Kings and Joker, for every card game. Reward for 🎴 Video Poker veteran.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-rat/Jc.webp" alt=""><img src="assets/cards-rat/Qh.webp" alt=""><img src="assets/cards-rat/Ks.webp" alt="Rat Hacker cards"></div>` },
  { id: "cowboyCards", collection: "cowboy", slot: "cards", name: "Cat Cowboy Cards", price: 0, desc: "A full deck with the cat cowboy posse on the Jacks, Queens, Kings and Joker, for every card game. Reward for 🤠 Ultimate Texas Hold'em veteran.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-cowboy/Jc.webp" alt=""><img src="assets/cards-cowboy/Qh.webp" alt=""><img src="assets/cards-cowboy/Ks.webp" alt="Cat Cowboy cards"></div>` },
  { id: "wowCards", collection: "wow", slot: "cards", name: "Wow So Rich Cards", price: 5000000, desc: "A full deck with the Shiba tycoon on the Jacks, Queens, Kings and Joker, for every card game.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-wow/Jc.webp" alt=""><img src="assets/cards-wow/Qh.webp" alt=""><img src="assets/cards-wow/Ks.webp" alt="Wow So Rich cards"></div>` },
  { id: "aheadBg", collection: "ahead", slot: "background", name: "One Step Ahead Background", price: 25000000, desc: "A gentleman chimpanzee moves his golden knight in a grand chess library, always one step ahead, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/ahead-background-thumb.jpg')"></div>` },
  { id: "aheadCoin", collection: "ahead", slot: "coin", name: "One Step Ahead Coin", price: 25000000, desc: "Replaces the coin you click with the gentleman chimpanzee's gold medallion.",
    preview: `<div class="preview"><img src="assets/ahead-coin.webp" alt="One Step Ahead coin"></div>` },
  { id: "aheadCards", collection: "ahead", slot: "cards", name: "One Step Ahead Cards", price: 25000000, desc: "A full deck with the gentleman chimpanzee on the Jacks, Queens, Kings and Joker, for every card game.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-ahead/Jc.webp" alt=""><img src="assets/cards-ahead/Qh.webp" alt=""><img src="assets/cards-ahead/Ks.webp" alt="One Step Ahead cards"></div>` },
  { id: "royalBg", collection: "royal", slot: "background", name: "Royal Background", price: 100000000, desc: "His Majesty the Cat, glowing over the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/royal-background-thumb.jpg')"></div>` },
  { id: "royalCoin", collection: "royal", slot: "coin", name: "Royal Coin", price: 100000000, desc: "Replaces the coin you click with His Majesty's golden coin.",
    preview: `<div class="preview"><img src="assets/royal-coin.webp" alt="Royal coin"></div>` },
  { id: "royalCards", collection: "royal", slot: "cards", name: "Royal Cards", price: 100000000, desc: "A full deck with His Majesty the Cat on the Jacks, Queens, Kings and Joker, for every card game.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-royal/Jc.webp" alt=""><img src="assets/cards-royal/Qh.webp" alt=""><img src="assets/cards-royal/Ks.webp" alt="Royal cards"></div>` },
  { id: "rainBg", collection: "rain", slot: "background", name: "Make It Rain Background", price: 500000000, desc: "The frog wizard casts his golden coin spell behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/rain-background-thumb.jpg')"></div>` },
  { id: "rainCoin", collection: "rain", slot: "coin", name: "Make It Rain Coin", price: 500000000, desc: "Replaces the coin you click with the frog wizard's golden coin.",
    preview: `<div class="preview"><img src="assets/rain-coin.webp" alt="Make It Rain coin"></div>` },
  { id: "rainCards", collection: "rain", slot: "cards", name: "Make It Rain Cards", price: 500000000, desc: "A full deck with the frog wizard on the Jacks, Queens, Kings and Joker, for every card game.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-rain/Jc.webp" alt=""><img src="assets/cards-rain/Qh.webp" alt=""><img src="assets/cards-rain/Ks.webp" alt="Make It Rain cards"></div>` },
  { id: "emperorBg", collection: "emperor", slot: "background", name: "Emperor Background", price: 1e12, desc: "The Lion Emperor on his golden throne, looking over his whole empire: city, casino, harbor, gold mines and a rocket launch, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/emperor-background-thumb.jpg')"></div>` },
  { id: "emperorCoin", collection: "emperor", slot: "coin", name: "Emperor Coin", price: 1e12, desc: "Replaces the coin you click with the Lion Emperor's ruby-set gold medallion.",
    preview: `<div class="preview"><img src="assets/emperor-coin.webp" alt="Emperor coin"></div>` },
  { id: "emperorCards", collection: "emperor", slot: "cards", name: "Emperor Cards", price: 1e12, desc: "A full deck with the Lion Emperor as King, the Lioness Empress as Queen, the Lion Prince as Jack and the monkey jester as Joker, for every card game.",
    preview: `<div class="preview cardsPreview"><img src="assets/cards-emperor/Jc.webp" alt=""><img src="assets/cards-emperor/Qh.webp" alt=""><img src="assets/cards-emperor/Ks.webp" alt="Emperor cards"></div>` },
  { id: "artistBg", collection: "artist", slot: "background", name: "Artist Background", price: 0, desc: "The painter cat at work under a sky full of stars, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/artist-background-thumb.jpg')"></div>` },
  { id: "artistCoin", collection: "artist", slot: "coin", name: "Artist Coin", price: 0, desc: "Replaces the coin you click with the painter cat's golden medallion.",
    preview: `<div class="preview"><img src="assets/artist-coin.webp" alt="Artist coin"></div>` },
  { id: "bullBg", collection: "bull", slot: "background", name: "Bull Run Background", price: 0, desc: "A penguin investor watches the bull charge up the market, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/bull-background-thumb.jpg')"></div>` },
  { id: "bullCoin", collection: "bull", slot: "coin", name: "Bull Run Coin", price: 0, desc: "Replaces the coin you click with the penguin investor's Bull Run coin.",
    preview: `<div class="preview"><img src="assets/bull-coin.webp" alt="Bull Run coin"></div>` },
  { id: "sharkBg", collection: "shark", slot: "background", name: "Shark at the Table Background", price: 0, desc: "The tuxedo shark rakes in the pot under a deep-sea glass dome while his rivals sweat, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/shark-background-thumb.jpg')"></div>` },
  { id: "sharkCoin", collection: "shark", slot: "coin", name: "Shark at the Table Coin", price: 0, desc: "Replaces the coin you click with the shark's black-pearl medallion and his four aces.",
    preview: `<div class="preview"><img src="assets/shark-coin.webp" alt="Shark at the Table coin"></div>` },
  { id: "spaceBg", collection: "space", slot: "background", name: "Space Race Background", price: 0, desc: "A rocket blasts past the satellites toward the Moon, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/space-background-thumb.jpg')"></div>` },
  { id: "spaceCoin", collection: "space", slot: "coin", name: "Space Race Coin", price: 0, desc: "Replaces the coin you click with the golden rocket launch medallion.",
    preview: `<div class="preview"><img src="assets/space-coin.webp" alt="Space Race coin"></div>` },
  { id: "globalBg", collection: "global", slot: "background", name: "Global Network Background", price: 0, desc: "The walrus shipping tycoon runs the world's freight from his harbor control tower, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/global-background-thumb.jpg')"></div>` },
  { id: "globalCoin", collection: "global", slot: "coin", name: "Global Network Coin", price: 0, desc: "Replaces the coin you click with the walrus captain's golden shipping medallion.",
    preview: `<div class="preview"><img src="assets/global-coin.webp" alt="Global Network coin"></div>` },
  { id: "jackpotBg", collection: "jackpot", slot: "background", name: "Jackpot Background", price: 0, desc: "The lucky fox rolls double six on a glittering Las Vegas casino floor, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/jackpot-background-thumb.jpg')"></div>` },
  { id: "jackpotCoin", collection: "jackpot", slot: "coin", name: "Jackpot Coin", price: 0, desc: "Replaces the coin you click with the winking fox's golden casino medallion.",
    preview: `<div class="preview"><img src="assets/jackpot-coin.webp" alt="Jackpot coin"></div>` },
  { id: "mutantBg", collection: "mutant", slot: "background", name: "Mad Lab Background", price: 0, desc: "Two raccoon scientists watch in shock as a spilled flask brings a cute winged mutant to life, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/mutant-background-thumb.jpg')"></div>` },
  { id: "mutantCoin", collection: "mutant", slot: "coin", name: "Mad Lab Coin", price: 0, desc: "Replaces the coin you click with the raccoon scientist's golden medallion.",
    preview: `<div class="preview"><img src="assets/mutant-coin.webp" alt="Mad Lab coin"></div>` },
  { id: "goldrushBg", collection: "goldrush", slot: "background", name: "Gold Rush Background", price: 0, desc: "A happy mole miner strikes gold by lantern light deep in an old mine, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/goldrush-background-thumb.jpg')"></div>` },
  { id: "goldrushCoin", collection: "goldrush", slot: "coin", name: "Gold Rush Coin", price: 0, desc: "Replaces the coin you click with the mole miner's golden medallion.",
    preview: `<div class="preview"><img src="assets/goldrush-coin.webp" alt="Gold Rush coin"></div>` },
  { id: "gambler99Coin", collection: "gambler99", slot: "coin", name: "Master Gambler Coin", price: 0, desc: "An obsidian and platinum casino chip with the gentleman fox and his winning hand. Only for Gambler level 99.",
    preview: `<div class="preview"><img src="assets/gambler99-coin.webp" alt="Master Gambler coin"></div>` },
  { id: "investor99Coin", collection: "investor99", slot: "coin", name: "Master Investor Coin", price: 0, desc: "A glowing emerald crystal coin with the wise rose-gold owl and his rising chart. Only for Investor level 99.",
    preview: `<div class="preview"><img src="assets/investor99-coin.webp" alt="Master Investor coin"></div>` },
  { id: "logistics99Coin", collection: "logistics99", slot: "coin", name: "Master Logistics Coin", price: 0, desc: "A sapphire and silver badge with the captain sea eagle over a compass rose. Only for Logistics level 99.",
    preview: `<div class="preview"><img src="assets/logistics99-coin.webp" alt="Master Logistics coin"></div>` },
  { id: "spacebattleBg", collection: "spacebattle", slot: "background", name: "Space Battle Background", price: 0, desc: "A brave starfighter takes on the space pirate fleet and its golden-skull flagship, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/spacebattle-background-thumb.jpg')"></div>` },
  { id: "spacebattleCoin", collection: "spacebattle", slot: "coin", name: "Space Battle Coin", price: 0, desc: "Replaces the coin you click with the space pirates' golden skull doubloon.",
    preview: `<div class="preview"><img src="assets/spacebattle-coin.webp" alt="Space Battle coin"></div>` },
  { id: "councilBg", collection: "council", slot: "background", name: "Space Council Background", price: 0, desc: "The alien races of Space Logistics meet around the galaxy table of the Big Space Council, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/council-background-thumb.jpg')"></div>` },
  { id: "riftBg", collection: "rift", slot: "background", name: "Rift Wardens Background", price: 0, desc: "The sealed Rift glows calmly behind the Nyxari terraces, guarded by Lancers and a Bastion Dreadnought, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/rift-background-thumb.jpg')"></div>` },
  { id: "riftCoin", collection: "rift", slot: "coin", name: "Rift Wardens Coin", price: 0, desc: "Replaces the coin you click with the Wardens' seal: the sealed Rift on a gold-trimmed shield, guarded by a ring of starships and glowing runes.",
    preview: `<div class="preview"><img src="assets/rift-coin.webp?v=2" alt="Rift Wardens coin"></div>` },
  { id: "councilCoin", collection: "council", slot: "coin", name: "Space Council Coin", price: 0, desc: "Replaces the coin you click with the council's golden galaxy-table medallion.",
    preview: `<div class="preview"><img src="assets/council-coin.webp" alt="Space Council coin"></div>` },
  { id: "strongmanBg", collection: "strongman", slot: "background", name: "Strongman Background", price: 0, desc: "A hippo strongman loads the last Atlas stone onto its pillar while the crowd roars, behind the whole game.",
    preview: `<div class="preview" style="background-image:url('assets/strongman-background-thumb.jpg')"></div>` },
  { id: "strongmanCoin", collection: "strongman", slot: "coin", name: "Strongman Coin", price: 0, desc: "Replaces the coin you click with the hippo strongman's hammered iron medallion.",
    preview: `<div class="preview"><img src="assets/strongman-coin.webp" alt="Strongman coin"></div>` },
];
COSMETICS.forEach(c => { c.price = 0; });   // nothing is sold any more: items you already bought stay yours
if (!state.cosmetics) state.cosmetics = { owned: {}, on: {} };

// Turn an item on and turn off other items in the same slot
function turnOn(id) {
  const item = COSMETICS.find(c => c.id === id);
  COSMETICS.forEach(c => { if (c.slot === item.slot) state.cosmetics.on[c.id] = false; });
  state.cosmetics.on[id] = true;
}

function applyCosmetics() {
  document.body.classList.toggle("wowBg", !!state.cosmetics.on.wowBg);
  document.body.classList.toggle("royalBg", !!state.cosmetics.on.royalBg);
  document.body.classList.toggle("emperorBg", !!state.cosmetics.on.emperorBg);
  $("coin").classList.toggle("emperorCoin", !!state.cosmetics.on.emperorCoin);
  document.body.classList.toggle("rainBg", !!state.cosmetics.on.rainBg);
  if (typeof applyDeck === "function") {   // 🃏 card deck: redraw an open card table with the new cards
    applyDeck();
    if (state.view === "casino" && typeof currentGame === "string" && currentGame && typeof renderCasino === "function") renderCasino();
  }
  document.body.classList.toggle("aheadBg", !!state.cosmetics.on.aheadBg);
  document.body.classList.toggle("artistBg", !!state.cosmetics.on.artistBg);
  document.body.classList.toggle("bullBg", !!state.cosmetics.on.bullBg);
  document.body.classList.toggle("sharkBg", !!state.cosmetics.on.sharkBg);
  document.body.classList.toggle("spaceBg", !!state.cosmetics.on.spaceBg);
  document.body.classList.toggle("globalBg", !!state.cosmetics.on.globalBg);
  document.body.classList.toggle("jackpotBg", !!state.cosmetics.on.jackpotBg);
  document.body.classList.toggle("goldrushBg", !!state.cosmetics.on.goldrushBg);
  $("coin").classList.toggle("goldrushCoin", !!state.cosmetics.on.goldrushCoin);
  document.body.classList.toggle("mutantBg", !!state.cosmetics.on.mutantBg);
  $("coin").classList.toggle("mutantCoin", !!state.cosmetics.on.mutantCoin);
  document.body.classList.toggle("strongmanBg", !!state.cosmetics.on.strongmanBg);
  for (const n of ["spacebattle", "council", "rift"]) { document.body.classList.toggle(n + "Bg", !!state.cosmetics.on[n + "Bg"]); $("coin").classList.toggle(n + "Coin", !!state.cosmetics.on[n + "Coin"]); }
  ["gambler99", "investor99", "logistics99"].forEach(n => $("coin").classList.toggle(n + "Coin", !!state.cosmetics.on[n + "Coin"]));
  $("coin").classList.toggle("strongmanCoin", !!state.cosmetics.on.strongmanCoin);
  $("coin").classList.toggle("jackpotCoin", !!state.cosmetics.on.jackpotCoin);
  $("coin").classList.toggle("globalCoin", !!state.cosmetics.on.globalCoin);
  $("coin").classList.toggle("spaceCoin", !!state.cosmetics.on.spaceCoin);
  $("coin").classList.toggle("sharkCoin", !!state.cosmetics.on.sharkCoin);
  $("coin").classList.toggle("bullCoin", !!state.cosmetics.on.bullCoin);
  $("coin").classList.toggle("artistCoin", !!state.cosmetics.on.artistCoin);
  $("coin").classList.toggle("wowCoin", !!state.cosmetics.on.wowCoin);
  $("coin").classList.toggle("royalCoin", !!state.cosmetics.on.royalCoin);
  $("coin").classList.toggle("rainCoin", !!state.cosmetics.on.rainCoin);
  $("coin").classList.toggle("aheadCoin", !!state.cosmetics.on.aheadCoin);
  if (typeof syncBgLayer === "function") syncBgLayer();   // 📱 phone mode: background picture on its own layer
}

function cosmeticCard(c) {
    const owned = !!state.cosmetics.owned[c.id], on = !!state.cosmetics.on[c.id];
    const action = owned
      ? `<button class="btn ${on ? "ghost wearOn" : ""} small" data-cosmetic-toggle="${c.id}">${on ? "✓ Wearing · take off" : "👕 Wear"}</button>`
      : c.price === 0 ? `<span class="muted">🔒 Reward</span>`
      : `<span><b>${coins(c.price)}</b></span>
         <button class="btn" data-cosmetic-buy="${c.id}" data-cost="${c.price}" ${state.money < c.price ? "disabled" : ""}>Buy</button>`;
    return `<div class="cosmetic ${on ? "on" : ""}">${c.preview}
      <div class="info"><b>${c.name}</b><div class="muted">${c.desc}</div>
        <div class="row">${action}</div></div></div>`;
}
function renderCosmetics() {
  if (!$("cosmetics")) return;   // the old Shop page is gone
  const card = cosmeticCard;
  $("cosmetics").innerHTML = COLLECTIONS.filter(col => !col.reward).map(col => `
    <div class="card">
      <h2 style="margin:0">${colTitle(col)}</h2>
      <div class="cosmetics">${COSMETICS.filter(c => c.collection === col.id).map(card).join("")}</div>
    </div>`).join("");
}

if ($("cosmetics")) $("cosmetics").addEventListener("click", (e) => {
  if (isPaused()) return;
  const buy = e.target.closest("[data-cosmetic-buy]");
  if (buy) {
    const c = COSMETICS.find(x => x.id === buy.dataset.cosmeticBuy);
    if (!c || state.cosmetics.owned[c.id] || state.money < c.price) return;
    state.money -= c.price;
    state.cosmetics.owned[c.id] = true;
    turnOn(c.id);                             // switch it on right away
    showNotice("🛍️ Bought " + c.name + "!");
  }
  const tog = e.target.closest("[data-cosmetic-toggle]");
  if (tog) {
    const id = tog.dataset.cosmeticToggle;
    if (state.cosmetics.owned[id]) {
      if (state.cosmetics.on[id]) state.cosmetics.on[id] = false;
      else turnOn(id);
    }
  }
  if (buy || tog) { applyCosmetics(); renderCosmetics(); updateCounter(); save(); }
});
// the same on/off switches on the Rewards page
$("rewardList").addEventListener("click", (e) => {
  const f = e.target.closest("[data-rwt], [data-rws]");
  if (f) { if (f.dataset.rwt) state.rewardType = f.dataset.rwt; else state.rewardState = f.dataset.rws; save(); renderRewards(); return; }
  const ro = e.target.closest("[data-rwopen]");
  if (ro) { const k = ro.dataset.rwopen; rwOpen.has(k) ? rwOpen.delete(k) : rwOpen.add(k); renderRewards(); return; }
  const tog = e.target.closest("[data-cosmetic-toggle]");
  if (!tog) return;
  const id = tog.dataset.cosmeticToggle;
  if (!state.cosmetics.owned[id]) return;
  if (state.cosmetics.on[id]) state.cosmetics.on[id] = false; else turnOn(id);
  applyCosmetics(); renderRewards(); save();
});
