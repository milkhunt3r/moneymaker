/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🏎️ RUSH HOUR (🎮 Mini-games): a vertical car race. Dodge the traffic, grab coins and fuel, go as far as you can.
   - Unlock: buy your first 🔧 Car Repair Shop. It stays unlocked for good (also after a prestige).
   - Move in every direction (arrows / WASD, or drag on a phone). The speed steps up every 12 seconds.
   - A run ends when your car has no dents left or the fuel runs out.
   - 💰 Pay-out (scaled to your income, like the other mini-games): every coin = RH_COIN_SEC seconds of income,
     every 100 m = RH_M100_SEC seconds of income.
   - 🛠️ Garage: 6 cars (hatchback → supercar) and 5 upgrades, paid with minutes of income.
   - 🔗 Car businesses: every 🚗 Car Wash you own opens 3 paint colours, owning a 🔧 Car Repair Shop gives +1 dent,
     and every 🚘 Car Salon you own opens the next car.
   ===================================================================== */
if (!state.rush || typeof state.rush !== "object") state.rush = {};
const RH = state.rush;
RH.car = RH.car || "hatch";
RH.owned = RH.owned || ["hatch"];
RH.up = RH.up || {};
RH.paint = RH.paint || {};          // { car: colour id }
RH.carBest = RH.carBest || (RH.bestM ? { [RH.car]: RH.bestM } : {});   // 🏁 best distance with each car (m): 5 km opens its 🔥 Flames paint
for (const k of ["runs", "best", "bestM", "coins", "earned", "near", "km", "crashes"]) RH[k] = RH[k] || 0;
const RH_COIN_SEC = 0.5, RH_M100_SEC = 1;

/* ----- 🚗 CARS: steer = sideways speed factor · dents = hits it can take · score = score multiplier · w = width (px) -----
   needs: { salons } = Car Salons you own, or { km } = your best distance */
const RH_CARS = {
  hatch:  { name: "Hatchback",   img: 1, steer: 1.0,  dents: 3, score: 1.0, w: 52, price: 0,   desc: "A nimble little starter car." },
  sedan:  { name: "Sedan",       img: 2, steer: 1.0,  dents: 4, score: 1.1, w: 52, price: 10,  needs: { salons: 1 }, desc: "Comfortable and sturdy: one more dent." },
  pickup: { name: "Pickup",      img: 3, steer: 0.88, dents: 6, score: 1.15, w: 56, price: 20, needs: { salons: 2 }, desc: "Big and tough, but slower to steer." },
  coupe:  { name: "Coupe",       img: 4, steer: 1.15, dents: 3, score: 1.3, w: 54, price: 40,  needs: { salons: 3 }, desc: "Sporty handling and a better score." },
  sports: { name: "Sports car",  img: 5, steer: 1.25, dents: 3, score: 1.5, w: 54, price: 80,  needs: { km: 8 }, desc: "Quick on its wheels, with racing stripes." },
  super:  { name: "Supercar",    img: 6, steer: 1.4,  dents: 4, score: 2.0, w: 58, price: 150, needs: { km: 12 }, desc: "The fastest, toughest car: double score." },
};
const RH_CAR_IDS = Object.keys(RH_CARS);
// 🎨 paint colours: every Car Wash you own opens the next 3 (hue shift of the red paint, s = saturation ×, l = lightness ±)
const RH_PAINTS = [
  { id: "red",    name: "Red",    h: 0,    s: 1,   l: 0,     wash: 0 },
  { id: "blue",   name: "Blue",   h: 215,  s: 1,   l: 0,     wash: 1 },
  { id: "green",  name: "Green",  h: 120,  s: 0.9, l: -0.02, wash: 1 },
  { id: "yellow", name: "Yellow", h: 52,   s: 1,   l: 0.1,   wash: 1 },
  { id: "orange", name: "Orange", h: 26,   s: 1,   l: 0.04,  wash: 2 },
  { id: "purple", name: "Purple", h: 275,  s: 0.85, l: -0.02, wash: 2 },
  { id: "pink",   name: "Pink",   h: 320,  s: 0.85, l: 0.12, wash: 2 },
  { id: "black",  name: "Black",  h: 0,    s: 0.05, l: -0.3, wash: 3 },
  { id: "white",  name: "White",  h: 0,    s: 0.05, l: 0.36, wash: 3 },
  { id: "gold",   name: "Gold",   h: 44,   s: 0.9, l: 0.02,  wash: 3, gold: true },
  { id: "flames", name: "Flames", wash: 0, carKm: 5, sprite: "flames" },   // 🔥 a painted hot-rod job (its own pictures): 5 km in one run with that car
  { id: "nebula", name: "Nebula", wash: 0, carKm: 10, sprite: "nebula" },  // 🌌 a green galaxy job: 10 km in one run with that car
];
/* ----- ⬆️ UPGRADES (for every car; cost = minutes of income, per level) ----- */
const RH_PULL = new Set(["coin", "fuel", "shield", "nitro"]);   // what the 🧲 magnet pulls in
const RH_UPS = {
  handling: { name: "Handling",   ico: "handling", costs: [3, 6, 12, 24, 48], eff: (l) => `+${l * 8}% steering` },
  armor:    { name: "Armour",     ico: "armor",    costs: [8, 25, 60],        eff: (l) => `+${l} dent${l === 1 ? "" : "s"}` },
  nitro:    { name: "Nitro",      ico: "nitro",    costs: [5, 15, 40],        eff: (l) => l ? `${l} boost${l > 1 ? "s" : ""} per run (${3 + l} s)` : "no nitro" },
  magnet:   { name: "Magnet",     ico: "magnet",   costs: [4, 10, 25],        eff: (l) => l ? `${["", "small", "medium", "large"][l]} pick-up pull range` : "no magnet" },
  fuel:     { name: "Fuel tank",  ico: "fuel",     costs: [3, 8, 20, 45],     eff: (l) => `+${l * 20}% fuel` },
};
const RH_UP_IDS = Object.keys(RH_UPS);
const rhUpL = (k) => RH.up[k] || 0;
const rhUpCost = (k) => { const c = RH_UPS[k].costs[rhUpL(k)]; return c ? Math.round(c * 60 * mineBase()) : null; };
const rhCarCost = (id) => Math.round(RH_CARS[id].price * 60 * mineBase());
const rhWashes = () => (typeof ownedOf === "function" ? ownedOf("carwash") : 0);
const rhSalons = () => (typeof ownedOf === "function" ? ownedOf("salon") : 0);
const rhRepairBonus = () => (typeof ownedOf === "function" && ownedOf("repair") > 0 ? 1 : 0);
function rhCarOpen(id) {   // can this car be bought?
  const n = RH_CARS[id].needs; if (!n) return true;
  if (n.salons) return rhSalons() >= n.salons;
  return RH.bestM >= n.km * 1000;
}
const rhCarNeed = (id) => { const n = RH_CARS[id].needs; return !n ? "" : n.salons ? `Own ${n.salons} Car Salon${n.salons > 1 ? "s" : ""} (you have ${rhSalons()})` : `Reach ${n.km} km in one run (best: ${(RH.bestM / 1000).toFixed(1)} km)`; };
const rhPaintOpen = (p, car = RH.car) => p.carKm ? (RH.carBest[car] || 0) >= p.carKm * 1000 : rhWashes() >= p.wash;
const rhFlames = () => RH_CAR_IDS.filter(id => (RH.carBest[id] || 0) >= 5000).length;   // cars with 🔥 Flames open
function rhUnlocked() {
  if (!RH.unlocked && typeof ownedOf === "function" && ownedOf("repair") > 0) RH.unlocked = true;
  return !!RH.unlocked;
}
const rhDents = () => RH_CARS[RH.car].dents + rhUpL("armor") + rhRepairBonus();
const rhFmtM = (m) => m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.floor(m)} m`;
const rhCarImg = (id) => `assets/rush/rh-car-${RH_CARS[id].img}.webp`;
// the "!" on the hub card: a car you can buy right now
const rhBuyable = () => RH_CAR_IDS.some(id => !RH.owned.includes(id) && rhCarOpen(id) && state.money >= rhCarCost(id));

/* ----- 🎨 recoloured car pictures (the red paint shifted to another colour), made once per car and colour ----- */
const RH_IMG = {};
function rhImg(name) {
  let im = RH_IMG[name];
  if (!im) { im = RH_IMG[name] = new Image(); im.src = `assets/rush/${name}.webp${name.startsWith("rh-road") ? "?v=2" : ""}`; }   // (?v: the roads were redrawn with solid lane lines)
  return im;
}
const RH_PAINTED = {};
function rhPainted(id, paint) {
  const P = RH_PAINTS.find(p => p.id === paint) || RH_PAINTS[0];
  const key = id + ":" + paint, im = rhImg(`rh-car-${RH_CARS[id].img}${P.sprite ? "-" + P.sprite : ""}`);
  if (RH_PAINTED[key]) return RH_PAINTED[key];
  if (!im.complete || !im.naturalWidth) return null;
  const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  if (P.id !== "red" && !P.sprite) {
    let d; try { d = g.getImageData(0, 0, c.width, c.height); } catch (e) { return (RH_PAINTED[key] = c); }   // (a page opened from a file can't read pictures: red then)
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 10) continue;
      const r = a[i] / 255, gg = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), L = (mx + mn) / 2, dd = mx - mn;
      if (dd < 0.18) continue;   // greys, white, black: windows, tyres, lights stay
      let h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h *= 60; if (h < 0) h += 360;
      if (h > 22 && h < 338) continue;   // only the red paint
      let S = dd / (1 - Math.abs(2 * L - 1)), nh = (h + P.h) % 360, nS = Math.min(1, S * P.s), nL = Math.max(0, Math.min(1, L + P.l));
      if (P.gold) { nS = 0.85; nL = Math.min(0.75, L + 0.08); }
      const C = (1 - Math.abs(2 * nL - 1)) * nS, X = C * (1 - Math.abs((nh / 60) % 2 - 1)), m = nL - C / 2;
      const [r1, g1, b1] = nh < 60 ? [C, X, 0] : nh < 120 ? [X, C, 0] : nh < 180 ? [0, C, X] : nh < 240 ? [0, X, C] : nh < 300 ? [X, 0, C] : [C, 0, X];
      a[i] = (r1 + m) * 255; a[i + 1] = (g1 + m) * 255; a[i + 2] = (b1 + m) * 255;
    }
    g.putImageData(d, 0, 0);
  }
  return (RH_PAINTED[key] = c);
}
// a car picture for the garage page (with its paint), as a data URL
function rhCarSrc(id, paint) {
  const c = rhPainted(id, paint || "red");
  const P = RH_PAINTS.find(p => p.id === paint);
  if (P && P.sprite) return `assets/rush/rh-car-${RH_CARS[id].img}-${P.sprite}.webp`;
  try { return c && (paint || "red") !== "red" ? (c.dataUrl || (c.dataUrl = c.toDataURL())) : rhCarImg(id); } catch (e) { return rhCarImg(id); }
}

/* ===================================================================
   🏁 THE GAME (canvas 480 × 800, the road scrolls down; you drive up)
   =================================================================== */
const RHW = 480, RHH = 800;
const RH_ROADS = [   // road pictures and where their 4 lanes are (share of the picture width)
  { n: "city", l: 0.160, r: 0.840 }, { n: "highway", l: 0.155, r: 0.848 }, { n: "desert", l: 0.159, r: 0.843 }, { n: "night", l: 0.186, r: 0.814 },
];
const RH_STAGE_M = 1500;   // a new road every 1.5 km
// traffic: w = width as a share of a lane; sp = its own speed (share of the starting speed); kind of behaviour
const RH_TRAFFIC = {
  sedan: { w: 0.6, sp: [0.45, 0.65] }, taxi: { w: 0.6, sp: [0.5, 0.7] }, van: { w: 0.66, sp: [0.4, 0.55] }, truck: { w: 0.58, sp: [0.3, 0.42] },
  bus: { w: 0.7, sp: [0.3, 0.4] }, bike: { w: 0.42, sp: [0.55, 0.75], weave: true }, police: { w: 0.62, sp: [0.6, 0.75], chase: true }, old: { w: 0.6, sp: [0.25, 0.35], wobble: true },
};
let rhR = null;   // the run in progress
const rhRand = (a, b) => a + Math.random() * (b - a);
const rhPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function rhRoad(i) { return RH_ROADS[i % RH_ROADS.length]; }
function rhLaneX(i) { const R = rhRoad(rhR ? rhR.stage : 0), L = R.l * RHW, W = (R.r - R.l) * RHW; return L + W * (i + 0.5) / 4; }
const rhLaneW = () => { const R = rhRoad(rhR ? rhR.stage : 0); return (R.r - R.l) * RHW / 4; };
function rhStart() {
  const car = RH_CARS[RH.car];
  const im = rhImg(`rh-car-${car.img}`), asp = im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1.45;
  rhR = {
    t: 0, m: 0, speed: 520, base: 520, vis: 520, step: 0, warns: [], fuelWarns: [], lines: [], stage: 0, fade: 0, scroll: 0,
    x: RHW / 2, y: RHH - 150, vx: 0, vy: 0, w: car.w, h: car.w * asp,
    dents: rhDents(), maxDents: rhDents(), fuel: 100 * (1 + rhUpL("fuel") * 0.2), fuelMax: 100 * (1 + rhUpL("fuel") * 0.2),
    nitro: rhUpL("nitro"), nitroT: 0, shieldT: 0, magnetT: 0, slipT: 0, hurtT: 0, shake: 0,
    coins: 0, near: 0, combo: 0, comboT: 0, nearPts: 0, score: 0,
    cars: [], items: [], fx: [], texts: [], nextCar: 0.5, nextItem: 1.2, nextFuel: 9, nextObs: 6, end: null, paused: false, started: Date.now(),
  };
  RH.runs++; save();
  renderRush();
}
// 🎯 the score: distance × the car's multiplier + near misses
const rhScore = (R) => Math.floor(R.m * RH_CARS[RH.car].score + R.nearPts);
function rhText(x, y, s, c = "#fff", big) { rhR.texts.push({ x, y, s: rhT(s), c, t: 0, big }); }
function rhSpawnCar(R) {
  const types = Object.keys(RH_TRAFFIC).filter(k => !(k === "police" && R.m < 600) && !(k === "bike" && R.m < 300));
  const k = rhPick(types), T = RH_TRAFFIC[k], im = rhImg(`rh-traffic-${k}`);
  const w = rhLaneW() * T.w, h = im.naturalWidth ? w * im.naturalHeight / im.naturalWidth : w * 1.75;
  // a lane where the newest car is far enough away, and never all 4 lanes blocked near the top
  const all = [...R.cars, ...R.warns.map(w => w.car)];   // (cars still waiting behind their warning arrow count too)
  const lanes = [0, 1, 2, 3].filter(l => !all.some(c => c.lane === l && c.y < h + 60));
  const busy = new Set(all.filter(c => c.y < 260).map(c => c.lane));
  const free = lanes.filter(l => busy.has(l) || busy.size < 3);
  if (!free.length) return;
  const lane = rhPick(free);
  // its own speed: a share of the road speed, a little lower as your speed climbs (so it comes at you faster)
  const sp = R.base * rhRand(T.sp[0], T.sp[1]) * Math.max(0.55, 1 - R.step * 0.035);
  // ⬇️ a warning arrow shows at the top of the lane first, then the car drives in
  R.warns.push({ t: 0.8, lane, car: { k, lane, x: rhLaneX(lane), y: -h, w, h, sp, tx: rhLaneX(lane), passed: false, flash: Math.random() * 6, wob: Math.random() * 6 } });
}
function rhSpawnItem(R, kind, atLane) {
  const lane = atLane ?? Math.floor(Math.random() * 4), x = rhLaneX(lane);
  if (R.cars.some(c => c.lane === lane && c.y < 120)) return;   // not on top of a car
  if (kind === "coins") { const n = 3 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) R.items.push({ k: "coin", x, y: -40 - i * 54, r: 15 }); return; }
  if (kind === "obs") {
    if (Math.random() < 0.35) {   // 🚧 roadworks: cones and a barrier close one lane for a while
      for (let i = 0; i < 3; i++) R.items.push({ k: "cone", x: x + rhRand(-12, 12), y: -40 - i * 70, r: 13 });
      R.items.push({ k: "barrier", x, y: -260, r: 26, wide: true });
    } else R.items.push({ k: Math.random() < 0.55 ? "oil" : "pothole", x: x + rhRand(-10, 10), y: -40, r: 22 });
    return;
  }
  R.items.push({ k: kind, x, y: -40, r: 18 });
}
function rhHit(R, what) {
  if (R.nitroT > 0 || R.hurtT > 0) return false;
  if (R.shieldT > 0) { R.shieldT = 0; R.hurtT = 0.8; rhText(R.x, R.y - 50, "Shield!", "#7fd7ff"); return true; }
  R.dents--; R.hurtT = 1.5; R.shake = 0.35; R.combo = 0; RH.crashes++;
  R.fx.push({ k: "crash", x: R.x, y: R.y - R.h * 0.3, t: 0 });
  if (R.dents <= 0) rhEnd("crash");
  return true;
}
function rhStep(dt) {
  const R = rhR; if (!R || R.end || R.paused) return;
  R.t += dt;
  // ⏫ the speed steps up every 12 seconds
  const step = Math.floor(R.t / 12);
  if (step > R.step) { R.step = step; R.vis = Math.min(1500, 520 * Math.pow(1.11, step)); rhText(RHW / 2, RHH * 0.36, "Speed up!", "#ffd34d", true); }
  // 👀 easy on the eyes: the road itself scrolls on a gentle curve up to 900 px/s; your real speed (R.vis: km/h, distance)
  // keeps climbing and shows as speed lines and a blur instead
  R.base = 520 + 380 * (1 - Math.exp(-R.t / 80));
  const target = R.base * (R.nitroT > 0 ? 1.35 : 1);
  R.speed += (target - R.speed) * Math.min(1, dt * 3);
  R.scroll += R.speed * dt;
  const mPerPx = 1 / 23;   // a lane is about 3.5 m
  R.m += R.speed * dt * mPerPx * (R.vis / R.base);
  const stage = Math.floor(R.m / RH_STAGE_M);
  if (stage > R.stage) { R.prevStage = R.stage; R.stage = stage; R.fade = 1; rhText(RHW / 2, RHH * 0.28, `${rhFmtM(stage * RH_STAGE_M)}!`, "#fff", true); }
  R.fade = Math.max(0, R.fade - dt);
  // ⛽ fuel
  R.fuel -= dt * (1.5 + R.step * 0.08);
  if (R.fuel <= 0) { R.fuel = 0; return rhEnd("fuel"); }
  // 🕹️ moving (keys or the finger)
  const car = RH_CARS[RH.car], steer = 420 * car.steer * (1 + rhUpL("handling") * 0.08);
  let ax = (RH_KEYS.right ? 1 : 0) - (RH_KEYS.left ? 1 : 0), ay = (RH_KEYS.down ? 1 : 0) - (RH_KEYS.up ? 1 : 0);
  if (rhDrag.on) { const dx = rhDrag.x - R.x, dy = rhDrag.y - R.y; ax = Math.max(-1, Math.min(1, dx / 40)); ay = Math.max(-1, Math.min(1, dy / 40)); }
  const slip = R.slipT > 0 ? 0.08 : 1;   // 🛢️ on oil the car keeps sliding
  R.vx += (ax * steer - R.vx) * Math.min(1, dt * 12 * slip); R.vy += (ay * steer * 0.75 - R.vy) * Math.min(1, dt * 12 * slip);
  R.x += R.vx * dt; R.y += R.vy * dt;
  const Rd = rhRoad(R.stage), minX = Rd.l * RHW + R.w / 2 + 4, maxX = Rd.r * RHW - R.w / 2 - 4;
  if (R.x < minX || R.x > maxX) { R.x = Math.max(minX, Math.min(maxX, R.x)); R.vx *= -0.3; }
  R.y = Math.max(RHH * 0.5, Math.min(RHH - R.h / 2 - 12, R.y));   // (the lower half: more time to see what's coming)
  for (const k of ["nitroT", "shieldT", "magnetT", "slipT", "hurtT", "shake"]) R[k] = Math.max(0, R[k] - dt);
  R.comboT -= dt; if (R.comboT <= 0) R.combo = 0;
  // 🚗 traffic
  for (const w of R.warns) { w.t -= dt; if (w.t <= 0) R.cars.push(w.car); }
  R.warns = R.warns.filter(w => w.t > 0);
  // 💨 speed lines along the road edges, more the faster you go
  const fast = Math.max(0, (R.vis - 560) / 940);
  if (fast > 0 && Math.random() < dt * 9 * fast) { const Rd2 = rhRoad(R.stage), side = Math.random() < 0.5; R.lines.push({ x: side ? Rd2.l * RHW + rhRand(4, 26) : Rd2.r * RHW - rhRand(4, 26), y: -60, len: rhRand(40, 90) }); }
  for (const l of R.lines) l.y += (R.speed * 2.4) * dt;
  R.lines = R.lines.filter(l => l.y < RHH + 100);
  R.nextCar -= dt;
  if (R.nextCar <= 0) { rhSpawnCar(R); R.nextCar = Math.max(0.3, 0.95 - R.t * 0.005) * rhRand(0.7, 1.3); }   // (more traffic as you go)
  const pw = R.w * 0.42, ph = R.h * 0.44;
  for (const c of R.cars) {
    const T = RH_TRAFFIC[c.k];
    c.y += (R.speed - c.sp) * dt;
    c.flash += dt; c.wob += dt;
    if (T.weave && Math.random() < dt * 0.35) { const nl = Math.max(0, Math.min(3, c.lane + (Math.random() < 0.5 ? -1 : 1))); if (!R.cars.some(o => o !== c && o.lane === nl && Math.abs(o.y - c.y) < (o.h + c.h) / 2 + 30)) { c.lane = nl; c.tx = rhLaneX(nl); } }
    if (T.chase && !c.chased && c.y > 40 && c.y < R.y - 220) {   // 🚓 the police swerve into your lane once
      const myLane = Math.max(0, Math.min(3, Math.round((R.x - rhLaneX(0)) / rhLaneW())));
      if (myLane !== c.lane && !R.cars.some(o => o !== c && o.lane === myLane && Math.abs(o.y - c.y) < (o.h + c.h) / 2 + 30)) { c.lane = myLane; c.tx = rhLaneX(myLane); }
      c.chased = true;
    }
    c.x += (c.tx - c.x) * Math.min(1, dt * 3) + (T.wobble ? Math.sin(c.wob * 3) * 12 * dt : 0);
    // 💥 crash / near miss
    const dx = Math.abs(c.x - R.x), dy = Math.abs(c.y - R.y), cw = c.w * 0.44, ch = c.h * 0.46;
    if (!c.hit && dx < pw + cw && dy < ph + ch) { if (rhHit(R)) { c.hit = true; c.y -= 30; } }
    if (!c.passed && c.y - c.h / 2 > R.y + R.h / 2) {
      c.passed = true;
      if (!c.hit && dx < pw + cw + 22) {   // ⚡ a near miss
        R.near++; R.combo++; R.comboT = 3; const pts = 25 * Math.min(10, R.combo) * car.score; R.nearPts += pts;
        R.fx.push({ k: "near", x: (R.x + c.x) / 2, y: R.y, t: 0 }); rhText(R.x, R.y - R.h, `${rhT("Near miss!")} ×${Math.min(10, R.combo)}`, "#ffe66b");
      }
    }
  }
  R.cars = R.cars.filter(c => c.y < RHH + 200 && !(c.hit && c.y < -300));
  // 💰⛽🛡️ items and 🚧 obstacles
  R.nextItem -= dt; R.nextFuel -= dt; R.nextObs -= dt;
  if (R.nextItem <= 0) { rhSpawnItem(R, Math.random() < 0.8 ? "coins" : rhPick(["shield", "magnet", "nitro"])); R.nextItem = rhRand(1.6, 2.8); }
  // ⛽ fuel: a green arrow shows its lane first (0.8 s), then the can comes (a little to the side of any car there)
  if (R.nextFuel <= 0) { R.fuelWarns.push({ t: 0.8, lane: Math.floor(Math.random() * 4) }); R.nextFuel = rhRand(9, 12) + R.step * 0.9; }
  for (const w of R.fuelWarns) { w.t -= dt; if (w.t <= 0) R.items.push({ k: "fuel", x: rhLaneX(w.lane), y: -40, r: 18 }); }
  R.fuelWarns = R.fuelWarns.filter(w => w.t > 0);
  if (R.nextObs <= 0 && R.m > 250) { rhSpawnItem(R, "obs"); R.nextObs = Math.max(2.5, rhRand(5, 8) - R.step * 0.3); }
  const mag = R.magnetT > 0 ? 170 : [0, 60, 100, 150][rhUpL("magnet")];
  for (const it of R.items) {
    // 🧲 a coin, fuel can, shield or nitro in magnet range flies straight to the car (and stops scrolling, so it can't get stuck trailing behind at high speed)
    if (RH_PULL.has(it.k) && mag && (it.mag || Math.hypot(it.x - R.x, it.y - R.y) < mag)) {
      it.mag = true;
      const ddx = R.x - it.x, ddy = R.y - it.y, dd = Math.hypot(ddx, ddy) || 1, stepLen = Math.min(dd, (900 + R.speed) * dt);
      it.x += ddx / dd * stepLen; it.y += ddy / dd * stepLen;
    } else it.y += R.speed * dt;
    const dx = it.x - R.x, dy = it.y - R.y, d = Math.hypot(dx, dy);
    const hitR = it.wide ? Math.abs(dx) < rhLaneW() * 0.48 + pw && Math.abs(dy) < 22 + ph : d < it.r + Math.min(pw, ph) + 6;
    if (it.gone || !hitR) continue;
    if (it.k === "coin") { it.gone = true; R.coins++; rhText(it.x, it.y - 20, "+1", "#ffd34d"); }
    else if (it.k === "fuel") { it.gone = true; R.fuel = Math.min(R.fuelMax, R.fuel + 35); rhText(it.x, it.y - 24, "+Fuel", "#ff9b6b"); }
    else if (it.k === "shield") { it.gone = true; R.shieldT = 8; rhText(it.x, it.y - 24, "Shield", "#7fd7ff"); }
    else if (it.k === "magnet") { it.gone = true; R.magnetT = 8; rhText(it.x, it.y - 24, "Magnet", "#ff8080"); }
    else if (it.k === "nitro") { it.gone = true; R.nitro++; rhText(it.x, it.y - 24, "+Nitro", "#8fb8ff"); }
    else if (it.k === "oil") { it.gone = true; if (R.nitroT <= 0) { R.slipT = 1.1; rhText(it.x, it.y - 24, "Slippery!", "#c9a0ff"); } }
    else if (it.k === "pothole") { it.gone = true; if (R.nitroT <= 0) { R.fuel = Math.max(0, R.fuel - 8); R.shake = 0.25; rhText(it.x, it.y - 24, "Bump! −Fuel", "#ffb06b"); } }
    else if (it.k === "cone") { it.gone = true; it.fly = true; R.nearPts = Math.max(0, R.nearPts - 20); }
    else if (it.k === "barrier") { if (rhHit(R)) it.gone = true; }
  }
  R.items = R.items.filter(it => !it.gone && it.y < RHH + 80);
  for (const f of R.fx) f.t += dt; R.fx = R.fx.filter(f => f.t < 0.6);
  for (const t of R.texts) t.t += dt; R.texts = R.texts.filter(t => t.t < (t.big ? 1.6 : 0.9));
  R.score = rhScore(R);
}
function rhNitro() {
  const R = rhR; if (!R || R.end || R.paused || R.nitro <= 0 || R.nitroT > 0) return;
  R.nitro--; R.nitroT = 3 + rhUpL("nitro"); rhText(R.x, R.y - R.h, "NITRO!", "#8fb8ff", true);
}
// 🏁 the end of a run: the money is paid at once
function rhEnd(why) {
  const R = rhR; if (!R || R.end) return;
  const base = mineBase(), coinMoney = Math.round(R.coins * RH_COIN_SEC * base), distMoney = Math.round(Math.floor(R.m / 100) * RH_M100_SEC * base);
  const money = coinMoney + distMoney, score = rhScore(R), newBest = score > RH.best, newBestM = R.m > RH.bestM;
  R.end = { why, coinMoney, distMoney, money, score, newBest, newBestM };
  state.money += money; RH.earned += money; RH.coins += R.coins; RH.near += R.near; RH.km += R.m / 1000;
  if (newBest) RH.best = score;
  if (newBestM) RH.bestM = Math.floor(R.m);
  const was = RH.carBest[RH.car] || 0;
  if (R.m > was) RH.carBest[RH.car] = Math.floor(R.m);
  R.end.flames = was < 5000 && R.m >= 5000;   // 🔥 this car's Flames paint just opened
  R.end.nebula = was < 10000 && R.m >= 10000;  // 🌌 …and its Nebula paint
  if (typeof updateCounter === "function") updateCounter();
  save();
  if (typeof checkAchievements === "function") checkAchievements();
  renderRush();
}

/* ----- 🎨 DRAWING ----- */
function rhDrawRoad(g, R) {
  const draw = (stage, alpha) => {
    const im = rhImg(`rh-road-${rhRoad(stage).n}`); if (!im.complete || !im.naturalWidth) { g.fillStyle = "#3a3d48"; g.fillRect(0, 0, RHW, RHH); return; }
    const th = im.naturalHeight * RHW / im.naturalWidth, off = R.scroll % th;
    g.globalAlpha = alpha;
    for (let y = off - th; y < RHH; y += th) g.drawImage(im, 0, y, RHW, th + 1);
    g.globalAlpha = 1;
  };
  draw(R.stage, 1);
  if (R.fade > 0 && R.prevStage != null) draw(R.prevStage, R.fade);
  // 👀 easy on the eyes: softer asphalt (much darker on the night road, so its neon reflections calm down),
  // and darker, softer roadside strips, so the scenery rushing past the edges of your view moves less
  const Rd = rhRoad(R.stage), night = Rd.n === "night", L = Rd.l * RHW, Rr = Rd.r * RHW;
  g.fillStyle = night ? "rgba(14, 14, 30, 0.5)" : "rgba(24, 26, 36, 0.14)"; g.fillRect(L, 0, Rr - L, RHH);
  const side = (x0, x1, inward) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, `rgba(10, 12, 22, ${night ? 0.68 : 0.55})`); gr.addColorStop(inward ? 0.75 : 0.25, `rgba(10, 12, 22, ${night ? 0.6 : 0.46})`); gr.addColorStop(1, "rgba(10, 12, 22, 0.25)");
    g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), RHH);
  };
  side(0, L, true); side(RHW, Rr, true);
  if (!night) { g.strokeStyle = "rgba(255,255,255,0.16)"; g.lineWidth = 1.5; for (const l of R.lines) { g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(l.x, l.y + l.len); g.stroke(); } }
  // ⬇️ warning arrows for cars about to drive in
  for (const w of R.warns) rhDrawImg(g, "rh-warn", rhLaneX(w.lane), 84, 26, 26, 0, Math.min(1, 0.35 + (0.8 - w.t) * 1.2));
  const gw = rhGreenArrow();   // ⛽ the green arrow for fuel
  if (gw) for (const w of R.fuelWarns) rhDrawImg(g, gw, rhLaneX(w.lane), 84, 30, 30, 0, Math.min(1, 0.4 + (0.8 - w.t) * 1.2));
}
function rhDrawImg(g, name, x, y, w, h, rot = 0, alpha = 1) {
  const im = name instanceof HTMLCanvasElement ? name : rhImg(name);
  if (!(im instanceof HTMLCanvasElement) && (!im.complete || !im.naturalWidth)) return;
  if (!h) h = w * (im.height || im.naturalHeight) / (im.width || im.naturalWidth);
  g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
}
function rhHud(g, R) {
  // top bar
  g.fillStyle = "rgba(10, 12, 24, 0.62)"; g.fillRect(0, 0, RHW, 58);
  g.textBaseline = "middle"; g.font = "900 22px system-ui, sans-serif"; g.fillStyle = "#ffd34d"; g.textAlign = "left";
  g.fillText(R.score.toLocaleString(), 12, 18);
  g.font = "700 13px system-ui, sans-serif"; g.fillStyle = "#cfd3ff";
  g.fillText(`${rhFmtM(R.m)} · ${Math.round(R.vis * (R.speed / R.base) * 3.6 / 23 * 1.6)} km/h`, 12, 42);
  // top right: 🪙 coins, then the ⛽ fuel bar (all inside the 480 px wide picture)
  const fw = 110, fx = RHW - 14 - fw, fy = 12, f = R.fuel / R.fuelMax;
  rhDrawImg(g, "rh-coin", fx - 92, 18, 22, 22); g.font = "800 16px system-ui, sans-serif"; g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(String(R.coins), fx - 78, 19);
  // dents
  // (the left ones are the dents you have left; lost ones fade out, and the icons pulse red right after a hit)
  const dw = 18, hit = R.hurtT > 0 && Math.floor(R.hurtT * 8) % 2;
  for (let i = 0; i < R.maxDents; i++) {
    const x = RHW - 14 - (R.maxDents - 1 - i) * (dw + 3) - dw / 2, left = i < R.dents;
    rhDrawImg(g, "rh-dent", x, 42, left && hit ? dw * 1.2 : dw, left && hit ? dw * 1.2 : dw, 0, left ? 1 : 0.18);
  }
  g.font = "900 13px system-ui, sans-serif"; g.textAlign = "right"; g.fillStyle = R.dents <= 1 ? "#ff5d6c" : "#fff";
  g.fillText(`${R.dents}/${R.maxDents}`, RHW - 14 - R.maxDents * (dw + 3) - 2, 43);
  g.textAlign = "left";
  // fuel bar
  g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(fx, fy, fw, 12);
  g.fillStyle = f < 0.25 ? "#ff5d6c" : f < 0.5 ? "#ffb347" : "#5ee08a"; g.fillRect(fx, fy, fw * f, 12);
  rhDrawImg(g, "rh-fuel", fx - 12, fy + 6, 18, 18);
  // nitro charges (bottom left) and power-ups
  for (let i = 0; i < R.nitro; i++) rhDrawImg(g, "rh-nitro", 26 + i * 30, RHH - 30, 26, 26);
  let px = RHW - 30;
  for (const [k, t] of [["shield", R.shieldT], ["magnet", R.magnetT]]) if (t > 0) { rhDrawImg(g, `rh-${k}`, px, RHH - 30, 28, 28, 0, t < 2 ? 0.55 : 1); px -= 34; }   // (fading = running out; no flicker)
  if (R.combo > 1) { g.font = "900 18px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffe66b"; g.fillText(`${rhT("Combo")} ×${Math.min(10, R.combo)}`, RHW / 2, 76); }
}
function rhDraw() {
  const cv = $("rhCanvas"); if (!cv || !rhR) return;
  const g = cv.getContext("2d"), R = rhR;
  g.save(); g.setTransform(cv.width / RHW, 0, 0, cv.height / RHH, 0, 0);   // (⛶ full screen draws the canvas sharper)
  if (R.shake > 0) g.translate(rhRand(-6, 6) * R.shake, rhRand(-6, 6) * R.shake);   // (a small shake)
  rhDrawRoad(g, R);
  for (const it of R.items) {
    const sz = { coin: 30, fuel: 36, shield: 36, magnet: 34, nitro: 34, oil: 54, pothole: 50, cone: 30, barrier: rhLaneW() * 0.95 }[it.k] || 34;
    rhDrawImg(g, `rh-${it.k}`, it.x, it.y, sz, it.k === "barrier" ? sz * 0.6 : null, it.k === "coin" ? 0 : 0);
  }
  for (const c of R.cars) {
    rhDrawImg(g, `rh-traffic-${c.k}`, c.x, c.y, c.w, c.h, (c.tx - c.x) * 0.004);
    if (c.k === "police" && Math.floor(c.flash * 2) % 2) { g.fillStyle = "rgba(80,140,255,0.22)"; /* (a slow, soft flash) */ g.beginPath(); g.arc(c.x, c.y - c.h * 0.05, c.w * 0.8, 0, Math.PI * 2); g.fill(); }
  }
  // your car (blinks after a hit), nitro flame, shield bubble
  const pic = rhPainted(RH.car, RH.paint[RH.car] || "red");
  if (R.nitroT > 0) rhDrawImg(g, "rh-flame", R.x, R.y + R.h * 0.62, R.w * 0.75, R.h * 0.6);
  const hurtA = R.hurtT > 0 ? 0.5 + 0.5 * (0.5 + 0.5 * Math.cos(R.hurtT * Math.PI * 5)) : 1;   // (after a hit the car gently fades in and out)
  rhDrawImg(g, pic || `rh-car-${RH_CARS[RH.car].img}`, R.x, R.y, R.w, R.h, R.vx * 0.0006 + (R.slipT > 0 ? Math.sin(R.t * 20) * 0.12 : 0), hurtA);
  if (R.shieldT > 0) rhDrawImg(g, "rh-shield", R.x, R.y, R.h * 1.25, R.h * 1.25, 0, 0.45);
  for (const f of R.fx) rhDrawImg(g, `rh-${f.k}`, f.x, f.y - f.t * 40, f.k === "near" ? 60 : 90, null, 0, 1 - f.t / 0.6);
  for (const t of R.texts) {
    g.globalAlpha = 1 - t.t / (t.big ? 1.6 : 0.9); g.textAlign = "center"; g.textBaseline = "middle";
    g.font = t.big ? "900 34px system-ui, sans-serif" : "800 16px system-ui, sans-serif";
    g.lineWidth = t.big ? 6 : 4; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(t.s, t.x, t.y - t.t * 40); g.fillStyle = t.c; g.fillText(t.s, t.x, t.y - t.t * 40);
  }
  g.globalAlpha = 1;
  g.restore();
  // the top bar and the pause screen use the same scale as the road (⛶ full screen draws everything bigger), without the shake
  g.save(); g.setTransform(cv.width / RHW, 0, 0, cv.height / RHH, 0, 0);
  rhHud(g, R);
  if (R.paused && !R.end) {
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, RHW, RHH); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 36px system-ui, sans-serif";
    g.fillText(rhT("Paused"), RHW / 2, RHH / 2 - 20); g.font = "600 16px system-ui, sans-serif"; g.fillText(rhT("Press P or tap ▶ to go on"), RHW / 2, RHH / 2 + 20);
  }
  g.restore();
}
const rhT = (s) => (typeof t === "function" ? t(s) : s);   // canvas text goes through the translations by hand
// the dent icon: the wrench + heart icon
RH_IMG["rh-warn"] = (() => { const im = new Image(); im.src = "assets/bjm/bjm-turn.webp"; return im; })();   // the gold ⬇️ arrow
// the same arrow, painted green (for fuel), made once
let rhGreenArrowC = null;
function rhGreenArrow() {
  if (rhGreenArrowC) return rhGreenArrowC;
  const im = rhImg("rh-warn"); if (!im.complete || !im.naturalWidth) return null;
  const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(40, 220, 100, 0.85)"; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.35; g.drawImage(im, 0, 0);   // (keep a little of the shading)
  return (rhGreenArrowC = c);
}
RH_IMG["rh-dent"] = (() => { const im = new Image(); im.src = "assets/icons/ico-rh-dents.webp"; return im; })();

/* ----- 🕹️ CONTROLS ----- */
const RH_KEYS = { left: false, right: false, up: false, down: false };
const rhDrag = { on: false, x: 0, y: 0 };
const rhVisible = () => state.view === "games" && state.gamePage === "rush" && !document.hidden && $("mainMenu").hidden && $("modal").hidden;
const RH_KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
document.addEventListener("keydown", (e) => {
  if (!rhR || rhR.end || !rhVisible() || e.target.closest("input, textarea, select")) return;
  if (RH_KEYMAP[e.code]) { RH_KEYS[RH_KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === "Space" || e.code === "KeyN") { e.preventDefault(); rhNitro(); }
  if ((e.code === "KeyP" || e.code === "Escape") && !gfEscEaten(e)) { e.preventDefault(); rhR.paused = !rhR.paused; renderRush(); }
});
document.addEventListener("keyup", (e) => { if (RH_KEYMAP[e.code]) RH_KEYS[RH_KEYMAP[e.code]] = false; });
function rhCanvasXY(e) { const cv = $("rhCanvas"), r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * RHW / r.width, (e.clientY - r.top) * RHH / r.height]; }
// 👆 on a phone: drag anywhere on the road and the car follows your finger (from where it is)
let rhDragFrom = null;
document.addEventListener("pointerdown", (e) => {
  if (!rhR || rhR.end || e.target.id !== "rhCanvas") return;
  e.preventDefault();
  if (rhR.paused) { rhR.paused = false; return; }   // a tap on the paused road goes on
  const [x, y] = rhCanvasXY(e); rhDragFrom = { x, y, cx: rhR.x, cy: rhR.y - 0 };
  rhDrag.on = true; rhDrag.x = rhR.x; rhDrag.y = rhR.y;
  e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!rhDrag.on || !rhDragFrom || !rhR) return;
  const [x, y] = rhCanvasXY(e); rhDrag.x = rhDragFrom.cx + (x - rhDragFrom.x) * 1.3; rhDrag.y = rhDragFrom.cy + (y - rhDragFrom.y) * 1.3;
});
["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { rhDrag.on = false; rhDragFrom = null; }));
let rhLast = 0;
function rhLoop(now) {
  requestAnimationFrame(rhLoop);
  if (!rhR) return;
  const dt = Math.min(0.05, (now - (rhLast || now)) / 1000); rhLast = now;
  if (!rhVisible()) { if (!rhR.end && !rhR.paused) { rhR.paused = true; } return; }
  rhStep(dt); rhDraw();
}
requestAnimationFrame(rhLoop);
// pictures used in the game: load them early
["rh-coin", "rh-fuel", "rh-shield", "rh-magnet", "rh-nitro", "rh-oil", "rh-pothole", "rh-cone", "rh-barrier", "rh-crash", "rh-flame", "rh-near",
  ...Object.keys(RH_TRAFFIC).map(k => `rh-traffic-${k}`), ...RH_ROADS.map(r => `rh-road-${r.n}`), ...[1, 2, 3, 4, 5, 6].map(i => `rh-car-${i}`)].forEach(rhImg);

/* ===================================================================
   🖥️ THE PAGE: Race · Garage · Upgrades (or the game while you drive)
   =================================================================== */
const rhIco = (n, cls = "ico") => `<img class="${cls}" src="assets/icons/ico-rh-${n}.webp" alt="">`;
function rhStatsHtml() {
  return `<div class="card rhStats"><span>${rhIco("best")}Best score <b>${RH.best.toLocaleString()}</b></span><span>🏁 Best distance <b>${rhFmtM(RH.bestM)}</b></span>
    <span>🏎️ Races <b>${RH.runs}</b></span><span>${ico("money")}Earned <b>${fmt(RH.earned)}</b></span><span>⚡ Near misses <b>${RH.near.toLocaleString()}</b></span></div>`;
}
function rhRaceHtml() {
  const car = RH_CARS[RH.car];
  return `<div class="card rhStart"><img class="rhStartCar" src="${rhCarSrc(RH.car, RH.paint[RH.car])}" alt="">
      <div><h3 style="margin:0 0 4px">${car.name}</h3>
        <div class="muted">${rhIco("dents")}${rhDents()} dents${rhRepairBonus() ? " (+1 from your 🔧 Car Repair Shop)" : ""} · ${rhIco("handling")}steering ×${(car.steer * (1 + rhUpL("handling") * 0.08)).toFixed(2)} · score ×${car.score}</div>
        <div class="muted">💰 Every coin pays ${RH_COIN_SEC} seconds of income and every 100 m pays ${RH_M100_SEC} second of income.</div>
        <button class="btn big rhGo" data-rh="start">🏁 Start the race</button>${gfRememberHtml()}</div></div>
    ${rhStatsHtml()}`;
}
function rhGarageHtml() {
  const cars = RH_CAR_IDS.map(id => {
    const C = RH_CARS[id], own = RH.owned.includes(id), open = rhCarOpen(id), cost = rhCarCost(id), sel = RH.car === id;
    return `<div class="card rhCar ${sel ? "on" : ""} ${!own && !open ? "locked" : ""}"><img src="${own ? rhCarSrc(id, RH.paint[id]) : rhCarImg(id)}" alt="">
      <div><b>${C.name}</b><div class="muted">${C.desc}</div>
        <div class="rhCarStats"><span>${rhIco("dents")}${C.dents}</span><span>${rhIco("handling")}×${C.steer}</span><span>${rhIco("best")}×${C.score}</span></div>
        ${own ? (sel ? `<span class="rhOn">✔ Driving</span>` : `<button class="btn small" data-rh="car" data-id="${id}">Drive</button>`)
          : open ? `<button class="btn small" data-rh="buy" data-id="${id}" ${state.money >= cost ? "" : "disabled"}>Buy · ${fmt(cost)}</button>`
          : `<div class="rhNeed">🔒 ${rhCarNeed(id)}</div>`}</div></div>`;
  }).join("");
  const cur = RH.paint[RH.car] || "red";
  const paints = RH_PAINTS.map(p => { const open = rhPaintOpen(p); return `<button class="rhPaint ${cur === p.id ? "on" : ""}" data-rh="paint" data-id="${p.id}" ${open ? "" : "disabled"} title="${p.name}">
      <img src="${open ? rhCarSrc(RH.car, p.id) : p.sprite ? `assets/rush/rh-car-${RH_CARS[RH.car].img}-${p.sprite}.webp` : rhCarImg(RH.car)}" alt=""><span>${open ? p.name : p.carKm ? `🔒 ${p.carKm} km` : `🔒 ${p.wash}`}</span></button>`; }).join("");
  return `<div class="card"><h3 style="margin-top:0">🎨 Paint: ${RH_CARS[RH.car].name}</h3>
      <p class="muted">Every 🚗 Car Wash you own opens 3 more colours (you own ${rhWashes()} / 3). 🔥 Flames: drive 5 km in one run with this car, 🌌 Nebula: 10 km (best: ${rhFmtM(RH.carBest[RH.car] || 0)}).</p><div class="rhPaints">${paints}</div></div>
    <div class="rhCars">${cars}</div>
    <p class="muted">🚘 Every Car Salon you own opens the next car. 🔧 Owning a Car Repair Shop gives every car +1 dent.</p>`;
}
function rhUpsHtml() {
  return `<p class="muted">Upgrades work for every car. They cost minutes of your income, so they stay fair as you grow.</p><div class="rhUps">${RH_UP_IDS.map(k => {
    const U = RH_UPS[k], l = rhUpL(k), cost = rhUpCost(k);
    return `<div class="card rhUp">${rhIco(U.ico, "rhUpIco")}<div><b>${U.name}</b> <span class="muted">Lv ${l} / ${U.costs.length}</span>
      <div class="muted">${U.eff(l)}${cost ? ` → <b>${U.eff(l + 1)}</b>` : ""}</div>
      <div class="rhPips">${U.costs.map((c, i) => `<i class="${i < l ? "on" : ""}"></i>`).join("")}</div>
      ${cost ? `<button class="btn small" data-rh="up" data-id="${k}" ${state.money >= cost ? "" : "disabled"}>Upgrade · ${fmt(cost)}</button>` : `<span class="rhOn">✔ Max</span>`}</div></div>`;
  }).join("")}</div>`;
}
function rhEndHtml() {
  const E = rhR.end, R = rhR;
  return `<div class="card rhEnd"><h2>${E.why === "fuel" ? "⛽ Out of fuel!" : E.why === "quit" ? "🏁 Race over" : "💥 Crashed!"}</h2>
    <div class="rhEndScore">${rhIco("best")}<b>${E.score.toLocaleString()}</b>${E.newBest ? `<span class="rhNew">New best!</span>` : ""}</div>
    <div class="rhEndRows"><span>🏁 Distance <b>${rhFmtM(R.m)}</b>${E.newBestM ? ` <span class="rhNew">Record</span>` : ""}</span><span>⚡ Near misses <b>${R.near}</b></span>
      <span><img class="ico" src="assets/rush/rh-coin.webp" alt="">Coins <b>${R.coins}</b> → <b>${fmt(E.coinMoney)}</b></span><span>📏 Distance bonus <b>${fmt(E.distMoney)}</b></span></div>
    <div class="rhEndMoney">${ico("money")}+${fmt(E.money)}</div>
    ${E.flames ? `<p class="rhNewPaint">🔥 Flames paint unlocked for your ${RH_CARS[RH.car].name}! (🛠️ Garage)</p>` : ""}
    ${E.nebula ? `<p class="rhNewPaint nebula">🌌 Nebula paint unlocked for your ${RH_CARS[RH.car].name}! (🛠️ Garage)</p>` : ""}
    <div class="row" style="justify-content:center;gap:10px"><button class="btn ghost" data-rh="leave">🛠️ Garage</button><button class="btn big" data-rh="start">🔁 Race again</button></div></div>`;
}
// 🖥️ canvas resolution: 480×800 in the window; in ⛶ full screen as sharp as the screen (up to 1440 px tall)
function rhSizeCanvas() {
  const cv = $("rhCanvas"); if (!cv) return;
  const k = gfOn === "rh" ? Math.min(1440 / RHH, Math.max(1, cv.clientHeight * (window.devicePixelRatio || 1) / RHH)) : 1;
  const w = Math.round(RHW * k), h = Math.round(RHH * k);
  if (Math.abs(cv.width - w) < 2) return;
  cv.width = w; cv.height = h; if (rhR) rhDraw();
}
function renderRush() {
  const v = $("rushView"); if (!v) return;
  const head = (stat) => mgHead(`<img class="mgIco" src="assets/icons/ico-rh-game.webp" alt="">`, "Rush Hour", stat);
  const stat = `<span class="rhHeadStat">${rhIco("best")}<b>${RH.best.toLocaleString()}</b> · 🏁 <b>${rhFmtM(RH.bestM)}</b></span>`;
  if (!rhUnlocked()) { v.innerHTML = `${head("")}<p>🔒 Buy your first 🔧 Car Repair Shop (💰 Income → Businesses) first.</p>`; return; }
  if (rhR) {
    const R = rhR;
    if (!v.querySelector("#rhCanvas") || !!R.end !== !!v.dataset.end) {
      v.dataset.end = R.end ? "1" : "";
      v.innerHTML = `${head(stat)}<div class="rhPlay"><div class="rhStage"><canvas id="rhCanvas" width="${RHW}" height="${RHH}"></canvas>${gfBtnHtml("rh", "rhFsBtn")}
        ${R.end ? `<div class="rhOver">${rhEndHtml()}</div>` : `<div class="rhBtns"><button class="rhBtn" data-rh="pause" aria-label="Pause">⏸</button>
          <button class="rhBtn nitro" data-rh="nitro" aria-label="Nitro">${rhIco("nitro")}</button></div>`}</div>
        <div class="rhSide muted">${R.end ? "" : `<b>Arrows / WASD</b> or drag to steer · <b>Space</b> nitro · <b>P</b> pause${gfCan() ? " · <b>F</b> full screen" : ""}`}${R.end ? "" : ` · <button class="btn ghost small" data-rh="quit">Give up</button>`}</div></div>`;
      rhSizeCanvas();
    }
    rhDraw();
    return;
  }
  const tab = mgTab("rh", "race");
  v.innerHTML = `${head(stat)}
    ${mgHow("rush", `<p>Race through endless traffic: city streets, the highway, the desert and the neon city at night. Steer in every direction to dodge the cars,
      grab ${`<img class="ico" src="assets/rush/rh-coin.webp" alt="">`} coins and ⛽ fuel, and go as far as you can. The speed steps up every 12 seconds.</p>
      <p>Passing a car very closely is a <b>near miss</b>: it scores extra and builds a combo. 🛢️ Oil makes you slide, potholes cost fuel, roadworks block a lane.
      Pick-ups: 🛡️ shield (blocks one hit), 🧲 magnet, and nitro (Space): a few seconds of super speed in which nothing can hit you.</p>
      <p>The run ends when your car has no dents left or the fuel runs out. Coins and distance pay money, scaled to your income.</p>`, RH.runs === 0)}
    <div class="subLayout">${mgNav("rh", [["race", `${rhIco("game")}Race`], ["garage", `${rhIco("handling")}Garage`, rhBuyable()], ["ups", `${rhIco("armor")}Upgrades`]], tab)}<div class="subMain">
    <div ${mgSec("rh", "race", tab)}>${rhRaceHtml()}</div>
    <div ${mgSec("rh", "garage", tab)}>${rhGarageHtml()}</div>
    <div ${mgSec("rh", "ups", tab)}>${rhUpsHtml()}</div></div></div>`;
}
// the garage pictures are recoloured once their car pictures have loaded
for (let i = 1; i <= 6; i++) { rhImg(`rh-car-${i}-flames`); rhImg(`rh-car-${i}-nebula`); }
for (let i = 1; i <= 6; i++) rhImg(`rh-car-${i}`).addEventListener("load", () => { if (state.view === "games" && state.gamePage === "rush" && !rhR) renderRush(); }, { once: true });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rh]"); if (!b || !$("rushView").contains(b) || b.disabled) return;
  const k = b.dataset.rh, id = b.dataset.id;
  if (k === "start") { if (state.gameFull) gfEnter("rh"); rhStart(); }
  if (k === "pause" && rhR) { rhR.paused = !rhR.paused; }
  if (k === "nitro") rhNitro();
  if (k === "quit" && rhR) rhEnd("quit");
  if (k === "leave") { gfExit(); rhR = null; state.mgTabs = state.mgTabs || {}; state.mgTabs.rh = "garage"; renderRush(); }
  if (k === "car" && RH.owned.includes(id)) { RH.car = id; save(); renderRush(); }
  if (k === "buy" && !RH.owned.includes(id) && rhCarOpen(id)) {
    const c = rhCarCost(id); if (state.money < c) return;
    state.money -= c; RH.owned.push(id); RH.car = id; updateCounter(); save(); showNotice(`🏎️ You bought the ${RH_CARS[id].name}!`); renderRush();
  }
  if (k === "paint") { const p = RH_PAINTS.find(x => x.id === id); if (p && rhPaintOpen(p)) { RH.paint[RH.car] = id; save(); renderRush(); } }
  if (k === "up") {
    const c = rhUpCost(id); if (!c || state.money < c) return;
    state.money -= c; RH.up[id] = rhUpL(id) + 1; updateCounter(); save(); renderRush();
  }
});
// "Give up" ends the run like a crash (you keep what you earned); leaving the page pauses the race
if (state.view === "games" && state.gamePage === "rush") renderRush();
