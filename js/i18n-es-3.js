/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   🌐 ESPAÑOL (España), session 3: the 📖 Wiki, the ⭐ prestige screens and the special business details.
   Loaded after js/i18n-es-2.js. The generic fallbacks at the end must stay the last rules.
   ===================================================================== */
// vehicle names stay as they are (except the ones that are also words, e.g. Coral)
for (const n of ["Albatross", "Aurora", "Borealis", "Condor", "Falcon", "Meridian", "Nautilus", "Neptune", "Odyssey", "Osprey", "Pelican"]) if (ES[n] === undefined) ES[n] = n;
// people's names stay as they are
for (const n of ["Ben", "Nina", "Ivan", "Tom", "Jonas", "Leo", "Lena", "Zoe", "Maria", "Mia", "Sofia", "Max", "Emma", "Noah", "Liam", "Olivia", "Lucas", "Anna", "Elias", "Ella", "Finn", "Lea", "Paul", "Hanna", "Felix", "Clara", "Jan", "Sara", "Tim", "Lisa", "Eva", "Luca", "Mila", "Omar", "Yuki", "Kai", "Ava", "Sam", "Ali", "Ida", "Kate", "Igor", "Alex", "Dan"])
  if (ES[n] === undefined) ES[n] = n;

/* ===================== ⭐ PRESTIGE ===================== */
Object.assign(ES, {
  "Are you sure? This": "¿Seguro? Esto", "resets": "reinicia", "This can't be undone.": "No se puede deshacer.", "Prestige now": "Hacer prestigio ya", "Back": "Volver",
  "Kept: achievements, levels, cosmetics, statistics, Legacy bonuses, free bet chips, Art Gallery unlock, slots and paintings. 🛡️ No tax inspections for the first 10 minutes after the reset.":
    "Se conservan: logros, niveles, cosméticos, estadísticas, bonificaciones de Legado, fichas de apuesta gratis, el desbloqueo de la Galería de arte, sus huecos y los cuadros. 🛡️ Sin inspecciones de Hacienda durante los 10 primeros minutos tras el reinicio.",
  "Your Legacy": "Tu Legado", "next at": "el siguiente con", "Free chips: every 10 min → every 5 min": "Fichas gratis: cada 10 min → cada 5 min",
  "+25% income from businesses, special businesses and clicks": "+25% de ingresos de negocios, negocios especiales y clics",
  "Not picked yet: +25% income per pick": "Aún sin elegir: +25% de ingresos por elección", "Not picked yet: keep your logistics fleet on every reset": "Aún sin elegir: conserva tu flota logística en cada reinicio",
  "Not picked yet: free 500 scoin VIP chips": "Aún sin elegir: fichas VIP gratis de 500 scoin",
  "Fleet, warehouses, Trading Port and Logistics Center kept on every reset": "Flota, almacenes, Puerto comercial y Centro logístico se conservan en cada reinicio",
  "Fleet, warehouses, Trading Port and Logistics Center kept on every reset · contracts take half the time": "Flota, almacenes, Puerto comercial y Centro logístico se conservan en cada reinicio · los contratos duran la mitad",
  "All 4 prestiges done: you finished the game! You can keep playing.": "Has hecho los 4 prestigios: ¡has terminado el juego! Puedes seguir jugando.",
  "This is your final prestige.": "Este es tu último prestigio.", "After it, no more resets are possible, but you can keep playing.": "Después ya no se puede reiniciar más, pero puedes seguir jugando.",
});
const RESET_PARTS = {
  "your money, casino chips, businesses, workers, special businesses, investments and logistics fleet": "tu dinero, fichas del casino, negocios, trabajadores, negocios especiales, inversiones y flota logística",
  "your money, casino chips, businesses, workers, other special businesses and investments": "tu dinero, fichas del casino, negocios, trabajadores, el resto de negocios especiales e inversiones",
};
const resetEs = (a, b) => (RESET_PARTS[a] || a) + (/kept/.test(b) ? " (tus edificios de 🔬 Ciencia se conservan; el 🛰️ satélite no)" : " y 🔬 Ciencia");
hrx(String.raw`Are you sure\? This <b>resets<\/b> (.+?)( \(your 🔬 Science buildings are kept, the 🛰️ satellite is not\)| and 🔬 Science)\.`, (m, a, b) => `¿Seguro? Esto <b>reinicia</b> ${resetEs(a, b)}.`);
rx(String.raw`(your money, .+?)( \(your 🔬 Science buildings are kept, the 🛰️ satellite is not\)| and 🔬 Science)\.`, (m, a, b) => `${resetEs(a, b)}.`);
hrx(String.raw`(?:Prestige|Prestigio) <b>(\d) (?:of|de) (\d)<\/b> · next at <b>(${NUM})<\/b> \(you have (${NUM})\)`, "Prestigio <b>$1 de $2</b> · el siguiente con <b>$3</b> (tienes $4)");
rx(String.raw`(\d) of (\d)`, "$1 de $2");
rx(String.raw`\(you have (${NUM})\)`, "(tienes $1)");
rx(String.raw`Your picks: (.+)`, (m, l) => "Tus elecciones: " + l.replace(/💼 Tycoon's Legacy/g, "💼 Legado del magnate").replace(/🚢 Global Empire/g, "🚢 Imperio global").replace(/🎟️ VIP Coins/g, "🎟️ Monedas VIP"));
rx(String.raw`\+(\d+)% income from businesses, special businesses and clicks`, "+$1% de ingresos de negocios, negocios especiales y clics");
rx(String.raw`A free 500 scoin VIP chip every (\d+) minutes for the Super high roller tables( · up to 200 chips of 500 scoin)?`, (m, n, c) => `Una ficha VIP gratis de 500 scoin cada ${n} minutos para las mesas de apuestas súper altas${c ? " · hasta 200 fichas de 500 scoin" : ""}`);
rx(String.raw`Income \+(\d+)% for good`, "Ingresos +$1% para siempre");

/* ===================== 🏢 SPECIAL BUSINESSES (details and staffing plan) ===================== */
Object.assign(ES, {
  "Law Firm opened! Buy attorney slots to hire lawyers.": "¡Bufete abierto! Compra plazas de abogado para contratar letrados.",
  "Logistics Center opened! Choose its first upgrade.": "¡Centro logístico abierto! Elige su primera mejora.",
  "Choose the staff for every new hotel and casino. \"🎲 Random\" rolls a trait like normal hiring. Max 5 🛎️ Concierges per hotel.":
    "Elige el personal de cada hotel y casino nuevo. «🎲 Al azar» sortea un rasgo como en una contratación normal. Máximo 5 🛎️ conserjes por hotel.",
  "Save plan": "Guardar plan", "Apply staffing plan to all": "Aplicar el plan de personal a todos", "Random": "Al azar", "🎲 Random": "🎲 Al azar",
  "58 workers hired. Workers who fit the plan keep their pay; new workers get random pay.": "58 trabajadores contratados. Los que encajan en el plan mantienen su sueldo; los nuevos cobran un sueldo al azar.",
  "Hand": "Mano", "Slot": "Hueco", "Step": "Peldaño", "sell": "vender", "owned": "en propiedad", "1st prestige": "1.er prestigio", "2nd prestige": "2.º prestigio",
});
rx(String.raw`Worker (\d+)`, "Trabajador $1");
rx(String.raw`Amusement park #(\d) opened next to Hotel #(\d)!`, "¡Parque de atracciones n.º $1 abierto junto al hotel n.º $2!");
rx(String.raw`(\d+) places: accountant, HR and (\d+) workers · pay (\d+)–(\d+) \/ sec each \(random\)`, "$1 plazas: contable, RR. HH. y $2 trabajadores · sueldo $3–$4 / s cada uno (al azar)");
hrx(String.raw`<b>(\d+)<\/b> businesses? needs? changes to match your plan\. Total cost: <b>(${NUM})<\/b> \(1 scoin per business\)\.`,
  (m, n, c) => `<b>${n}</b> ${plural(n, "negocio necesita", "negocios necesitan")} cambios para ajustarse a tu plan. Coste total: <b>${c}</b> (1 scoin por negocio).`);
rx(String.raw`(Casino|Hotel) #(\d+): hire (\d+)`, (m, b, n, h) => `${b === "Casino" ? "Casino" : "Hotel"} n.º ${n}: contratar ${h}`);
rx(String.raw`(Casino|Hotel) #(\d+): (\d+) changes?`, (m, b, n, h) => `${b} n.º ${n}: ${h} ${plural(h, "cambio", "cambios")}`);
rx(String.raw`(\d+) workers hired\. Workers who fit the plan keep their pay; new workers get random pay\.`, "$1 trabajadores contratados. Los que encajan en el plan mantienen su sueldo; los nuevos cobran un sueldo al azar.");
rx(String.raw`Apply for (${NUM})`, "Aplicar por $1");

/* ===================== 📖 WIKI ===================== */
const TABLE_ES = { "Classic table": "mesa clásica", "High rollers": "apuestas altas", "Super high rollers": "apuestas súper altas" };
const GAME_ES = (g) => ES[g] || g;
rx(String.raw`(Roulette|Blackjack|Video Poker|Baccarat|Ultimate Texas Hold'em|Plinko|Sky Climb): (Classic table|High rollers|Super high rollers): (${NUM}) – (${NUM})(.*)`,
  (m, g, tb, a, b, rest) => { const r = rest ? esq(rest) : ""; return r == null ? null : `${GAME_ES(g)}: ${TABLE_ES[tb]}: ${a} – ${b}${r}`; });
Object.assign(ES, {
  // shared table heads
  "Effect": "Efecto", "Price": "Precio", "Always": "Siempre", "Pays": "Paga", "Achievement": "Logro", "Goal": "Objetivo", "Unlock": "Desbloqueo",
  "What it does": "Qué hace", "Levels": "Niveles", "Business": "Negocio", "coin": "moneda", "background": "fondo", "cards": "cartas", "Unit": "Unidad",
  "Where you see it": "Dónde lo ves", "Tab": "Pestaña", "What you do there": "Qué haces allí", "Level": "Nivel", "How you get XP": "Cómo ganas XP", "What it gives": "Qué te da",
  "Bonus": "Bonificación", "Staff": "Personal", "Worker income": "Ingresos por trabajador", "Trait": "Rasgo", "Chance": "Probabilidad", "Booster": "Potenciador",
  "Cooldown": "Recarga", "Attorney": "Abogado", "Attorneys": "Abogados", "Building": "Edificio", "Needs": "Requisitos", "Covers": "Cubre", "Jackpot": "Bote",
  "Fleet": "Flota", "Slots": "Plazas", "Trip length": "Duración del viaje", "Agent unlock": "Desbloqueo del agente", "Bonuses": "Bonificaciones", "Oil tankers": "Petroleros",
  "Tiers": "Niveles", "Tier": "Nivel", "Paintings": "Cuadros", "Full value": "Valor completo", "Tools": "Herramientas", "Tool": "Herramienta", "Grab": "Agarrar",
  "Eraser": "Goma", "Paints white": "Pinta de blanco", "Item": "Artículo", "How to unlock": "Cómo desbloquearla", "Effect per level": "Efecto por nivel",
  "Cost per level (money + ore)": "Coste por nivel (dinero + mineral)", "Classic": "Clásica", "Hot Tables": "Mesas calientes", "Insurance": "Seguro",
  "Street": "Transversal", "Corner": "Cuadro", "Six line": "Seisena", "Dozen / Column": "Docena / Columna", "Player Pair / Banker Pair": "Pareja del jugador / Pareja de la banca",
  // ⭐ general
  "Money units": "Unidades de dinero", "Normal amounts": "Cantidades normales", "scoin (sc)": "scoin (sc)",
  "Amounts from 1 million (your main counter switches at 100 scoin)": "Cantidades a partir de 1 millón (tu contador principal cambia a los 100 scoin)",
  "The biggest amounts": "Las cantidades más grandes", "1,000,000 bcoin": "1.000.000 bcoin", "1,000,000 scoin": "1.000.000 scoin",
  "Hover your money counter to see it in the other unit.": "Pasa el ratón por tu contador de dinero para verlo en la otra unidad.", "The tabs": "Las pestañas",
  "Click the coin, buy businesses and special businesses, hire workers, use boosters": "Haz clic en la moneda, compra negocios y negocios especiales, contrata trabajadores, usa potenciadores",
  "Move money into casino chips and play table games": "Pasa dinero a fichas del casino y juega en las mesas",
  "Real estate, ETFs, gold, Broker ETF and live crypto trading": "Inmuebles, ETF, oro, ETF del bróker y trading de criptomonedas en directo",
  "Trucks, oil tankers and cargo planes on contracts, with a world map": "Camiones, petroleros y aviones de carga con contratos, con un mapa del mundo",
  "Art Gallery: copy paintings and sell them or keep them · ⛏️ Gold Mine Dig: dig for ore (needs a gold mine)": "Galería de arte: copia cuadros y véndelos o guárdalos · ⛏️ Excavación en la mina de oro: excava en busca de mineral (necesita una mina de oro)",
  "Goals across the whole game": "Objetivos por todo el juego", "Cosmetics: backgrounds and coins": "Cosméticos: fondos y monedas", "This guide": "Esta guía",
  "Gambler (Casino)": "Jugador (Casino)", "Investor (Investing)": "Inversor (Inversiones)",
  "XP = bcoin you bet × the table's XP multiplier": "XP = bcoin que apuestas × el multiplicador de XP de la mesa",
  "0.1% cashback on lost bets per level, casino businesses, free bet chips": "0,1% de reembolso en apuestas perdidas por nivel, casinos, fichas de apuesta gratis",
  "XP every minute you have money invested, plus XP per crypto trade": "XP cada minuto que tienes dinero invertido, más XP por operación de cripto",
  "Lower ETF fee, +0.1% on property sales per level, hotels, Brokerage Firm, lower crypto fee": "Menor comisión del ETF, +0,1% en ventas de inmuebles por nivel, hoteles, Agencia de valores, menor comisión de cripto",
  "XP for every delivered contract (contract minutes × 1 truck / 3 tanker / 6 plane)": "XP por cada contrato entregado (minutos del contrato × 1 camión / 3 petrolero / 6 avión)",
  "Logistics agents: trucks at 5, tankers at 25, planes at 50": "Agentes logísticos: camiones en el 5, petroleros en el 25, aviones en el 50",
  "Each level card has a \"📋 All levels\" button with every level's XP and unlocks.": "Cada tarjeta de nivel tiene un botón «📋 Todos los niveles» con la XP y los desbloqueos de cada nivel.",
  "1st: keep trucks, tankers, planes, warehouses, Trading Port and Logistics Center on every reset (the satellite resets with Science). 2nd: all contracts take half the time (same pay)":
    "1.ª: conserva camiones, petroleros, aviones, almacenes, Puerto comercial y Centro logístico en cada reinicio (el satélite se reinicia con Ciencia). 2.ª: todos los contratos duran la mitad (misma paga)",
  "A free 500 scoin bet chip every 10 min for the Super high roller tables, and all other free bet chips come twice as fast (every 10 / 7.5 / 5 min instead of 20 / 15 / 10). You can hold up to 200 chips of 500 scoin instead of 100":
    "Una ficha de apuesta gratis de 500 scoin cada 10 min para las mesas de apuestas súper altas, y el resto de fichas gratis llegan el doble de rápido (cada 10 / 7,5 / 5 min en vez de 20 / 15 / 10). Puedes tener hasta 200 fichas de 500 scoin en vez de 100",
  "Tycoon's Legacy and VIP Coins can be picked once, Global Empire twice: 4 picks for 4 prestiges, so by the end you have every bonus, in the order you choose.":
    "Legado del magnate y Monedas VIP se pueden elegir una vez, Imperio global dos: 4 elecciones para 4 prestigios, así que al final tendrás todas las bonificaciones, en el orden que elijas.",
  "Saving": "Guardado", "The game saves automatically in your browser. Sign in with Google (👤 Profile) to keep a ☁️ cloud copy and play on other devices. In ⚙️ Settings you can also reset the game.":
    "El juego se guarda automáticamente en tu navegador. Inicia sesión con Google (👤 Perfil) para tener una copia en la ☁️ nube y jugar en otros dispositivos. En ⚙️ Ajustes también puedes reiniciar la partida.",
  "Tips and guided start": "Consejos e inicio guiado",
  "New players get a short guided start (click the coin, buy a business, hire staff). After that, a small tip appears the first time you meet something new, with a link to the matching Wiki page. ⚙️ Settings: turn tips on/off, show all tips again, or replay the guided start.":
    "Los jugadores nuevos tienen un breve inicio guiado (haz clic en la moneda, compra un negocio, contrata personal). Después aparece un pequeño consejo la primera vez que encuentras algo nuevo, con un enlace a la página correspondiente de la Wiki. ⚙️ Ajustes: activa o desactiva los consejos, vuelve a ver todos o repite el inicio guiado.",
  "Background and offline": "En segundo plano y sin conexión",
  "Art Gallery paintings are stored separately in the browser so a big collection never fills up the save. If the browser ever refuses to save, a red warning appears at the bottom of the screen.":
    "Los cuadros de la Galería de arte se guardan aparte en el navegador para que una colección grande nunca llene la partida guardada. Si el navegador se niega a guardar, aparece un aviso rojo en la parte inferior de la pantalla.",
  // 💰 income
  "Clicking": "Clics", "Every click on the coin gives 1 bcoin (up to 10 clicks per second). Boosters and Tycoon's Legacy increase it.":
    "Cada clic en la moneda da 1 bcoin (hasta 10 clics por segundo). Los potenciadores y el Legado del magnate lo aumentan.",
  "Buy a business, then hire workers. Each worker earns a random amount per second and has one trait. The first worker is free; each one after that costs more. You choose from 3 candidates, and \"New options\" refreshes them for a small growing price.":
    "Compra un negocio y contrata trabajadores. Cada trabajador gana una cantidad al azar por segundo y tiene un rasgo. El primero es gratis; cada uno de los siguientes cuesta más. Eliges entre 3 candidatos, y «Nuevas opciones» los renueva por un pequeño precio que va subiendo.",
  "2 workers (no accountant or HR)": "2 trabajadores (sin contable ni RR. HH.)", "Unlocks when you have 20 car wash workers": "Se desbloquea cuando tienes 20 trabajadores en lavaderos",
  "Unlocks when you own all 3 car washes and all 3 repair shops": "Se desbloquea cuando tienes los 3 lavaderos y los 3 talleres",
  "Casino #1 unlocks at Gambler level 5": "El casino n.º 1 se desbloquea en el nivel de jugador 5", "Hotel #1 unlocks at Investor level 5": "El hotel n.º 1 se desbloquea en el nivel de inversor 5",
  "Worker traits": "Rasgos de los trabajadores", "Accountants (one per business)": "Contables (uno por negocio)", "HR managers (one per business)": "Responsables de RR. HH. (uno por negocio)",
  "Boosters": "Potenciadores", "Clicks ×5 for 30 s": "Clics ×5 durante 30 s", "Each click also gives 10% of your income per second, for 30 s": "Cada clic da además el 10% de tus ingresos por segundo, durante 30 s",
  "Business income ×2 for 2 min": "Ingresos de negocios ×2 durante 2 min",
  "No workers, HR manager or accountant. Sorted from cheapest to most expensive.": "Sin trabajadores, responsable de RR. HH. ni contable. Ordenados del más barato al más caro.",
  "Max 5; slots open at 3, 6, 9, 12, 15 trucks": "Máx. 5; las plazas se abren con 3, 6, 9, 12 y 15 camiones", "+2% on truck contract payouts each": "+2% en los pagos de contratos de camiones cada uno",
  "Hire up to 10 attorneys (slot n costs 50.000 × n); pick 1 of 3 each time": "Contrata hasta 10 abogados (la plaza n cuesta 50.000 × n); elige 1 de 3 cada vez",
  "2 hotels and 2 casinos": "2 hoteles y 2 casinos",
  "Staffing plan: pick the accountant, HR and a trait for every worker place of a hotel and a casino. 👥 Hire staff fills every hotel and casino with no staff yet, 1 scoin per business (pay per second stays random). Businesses with staff are not touched. 🔄 Apply to all brings every hotel and casino in line with the plan, 1 scoin per business that needs changes (workers who fit the plan are kept). The plan is kept on prestige":
    "Plan de personal: elige el contable, RR. HH. y un rasgo para cada plaza de trabajador de un hotel y un casino. 👥 Contratar personal llena todos los hoteles y casinos que aún no tienen personal, 1 scoin por negocio (el sueldo por segundo sigue siendo al azar). Los negocios con personal no se tocan. 🔄 Aplicar a todos ajusta todos los hoteles y casinos al plan, 1 scoin por negocio que necesite cambios (se mantienen los trabajadores que encajan). El plan se conserva al hacer prestigio",
  "100.000 all-time real estate profit": "100.000 de beneficio inmobiliario total",
  "+2% on property sales; agents join as real estate profit grows: 1st at 100.000, 2nd at 300.000, 3rd at 600.000, 4th at 1 scoin… (each step 100.000 bigger; max 100, reached at 505 scoin), each earns 0/5/10/15 per second":
    "+2% en las ventas de inmuebles; se suman agentes a medida que crece el beneficio inmobiliario: el 1.º con 100.000, el 2.º con 300.000, el 3.º con 600.000, el 4.º con 1 scoin… (cada escalón 100.000 mayor; máx. 100, al llegar a 505 scoin), cada uno gana 0/5/10/15 por segundo",
  "One per hotel": "Uno por hotel", "Earns 50% of its paired hotel's income": "Gana el 50% de los ingresos de su hotel emparejado",
  "500.000 all-time gold profit; max 2": "500.000 de beneficio total en oro; máx. 2",
  "500 / sec until its 20–30 scoin of gold is mined, then it closes. 🔥 Gold rush: 1 in 1000 chance per second per mine (2 mines: 1 in 500) of 2× mine income for 10 sec":
    "500 / s hasta extraer sus 20–30 scoin de oro; después cierra. 🔥 Fiebre del oro: 1 probabilidad entre 1000 por segundo y mina (2 minas: 1 entre 500) de ×2 en los ingresos de la mina durante 10 s",
  "Own an oil tanker; max 1": "Ten un petrolero; máx. 1", "350 / sec per tanker and +2.5% on tanker contracts": "350 / s por petrolero y +2,5% en los contratos de petroleros",
  "20 paintings in your Art Gallery collection; max 1": "20 cuadros en tu colección de la Galería de arte; máx. 1", "250 / sec per painting in your collection, max 10.000 / sec": "250 / s por cuadro de tu colección, máx. 10.000 / s",
  "Logistics level 20; max 1": "Nivel de logística 20; máx. 1",
  "Choose 1 agent upgrade (fee 1%, best contract, or 3-second picks); the other two cost 1 scoin each": "Elige 1 mejora de agentes (comisión del 1%, mejor contrato o elección en 3 segundos); las otras dos cuestan 1 scoin cada una",
  "When all 10 slots are filled, you can fire any attorney and choose a replacement from 3 offers for 1 scoin.": "Cuando las 10 plazas están ocupadas, puedes despedir a cualquier abogado y elegir un sustituto entre 3 ofertas por 1 scoin.",
  "The 💰 Income tab has three pages: 🏢 Businesses, ⭐ Special and 🔬 Science. Science unlocks at Logistics level 30, Investor level 30 and Gambler level 20.":
    "La pestaña 💰 Ingresos tiene tres páginas: 🏢 Negocios, ⭐ Especiales y 🔬 Ciencia. Ciencia se desbloquea con nivel de logística 30, nivel de inversor 30 y nivel de jugador 20.",
  "Science unlocked": "Ciencia desbloqueada",
  "1 scientist every 2 min, up to 50. Costs 5 / sec per empty place (−250 / sec at first); full: +500 / sec": "1 científico cada 2 min, hasta 50. Cuesta 5 / s por plaza vacía (−250 / s al principio); llena: +500 / s",
  "Every second a 1 in 7,200 chance of a breakthrough (guaranteed after 2 hours): a Nobel Prize and 1000 scoin. The game pauses until you accept it (during a mini-game it waits until you finish). Offline: at most 1":
    "Cada segundo, 1 probabilidad entre 7.200 de un avance (garantizado tras 2 horas): un Premio Nobel y 1000 scoin. El juego se pausa hasta que lo aceptas (durante un minijuego espera a que termines). Sin conexión: como mucho 1",
  "2 breakthroughs": "2 avances", "A mission every 20 minutes: 2000 scoin – 5000 scoin, 20% chance to fail (15% with the satellite)": "Una misión cada 20 minutos: 2000 scoin – 5000 scoin, 20% de probabilidad de fracaso (15% con el satélite)",
  "Satellite (🚢 Logistics)": "Satélite (🚢 Logística)",
  "Missions fail 15% instead of 20% · cargo planes +5% pay · tankers 10% faster · broken trucks repaired for free after 5 sec": "Las misiones fracasan un 15% en vez de un 20% · aviones de carga +5% de paga · petroleros un 10% más rápidos · los camiones averiados se reparan gratis a los 5 s",
  "Nobel Prizes can be won in 10 fields: Physics, Chemistry, Medicine and Physiology, Biology, Genetics, Molecular Biology, Neuroscience, Astronomy and Astrophysics, Materials Science and Environmental Science. A prestige resets Science, unless you picked Tycoon's Legacy.":
    "Se pueden ganar Premios Nobel en 10 campos: Física, Química, Medicina y Fisiología, Biología, Genética, Biología molecular, Neurociencia, Astronomía y Astrofísica, Ciencia de materiales y Ciencias ambientales. Un prestigio reinicia la Ciencia, salvo si elegiste el Legado del magnate.",
  "2nd University": "2.ª universidad", "3rd University": "3.ª universidad", "University · 1st prestige": "Universidad · 1.er prestigio", "2nd University · 2nd prestige": "2.ª universidad · 2.º prestigio",
  "Trains its own scientists (1 every 2 min, up to 50) into the same shared pool, with the same running cost and full-house income": "Forma sus propios científicos (1 cada 2 min, hasta 50) para la misma reserva compartida, con el mismo coste y los mismos ingresos al llenarse",
  "Space missions launch 5 minutes sooner": "Las misiones espaciales salen 5 minutos antes", "1st prestige · both Universities full": "1.er prestigio · las dos universidades llenas",
  "Missions fail 5% less often and launch 5 minutes sooner · Research lab breakthroughs 1 in 3,600 (guaranteed within 1 hour)": "Las misiones fracasan un 5% menos y salen 5 minutos antes · avances del laboratorio 1 entre 3.600 (garantizado en menos de 1 hora)",
  "A third University for the shared pool: up to 150 scientists in total": "Una tercera universidad para la reserva compartida: hasta 150 científicos en total",
  "Orbital Space Station · 2nd prestige": "Estación Espacial Orbital · 2.º prestigio",
  "A deep space mission every 20 minutes: 50.000 scoin – 70.000 scoin, 20% chance to fail (not changed by the satellite, Astronomy center or station)": "Una misión al espacio profundo cada 20 minutos: 50.000 scoin – 70.000 scoin, 20% de probabilidad de fracaso (no la cambian el satélite, el centro astronómico ni la estación)",
  "Genetics Laboratory": "Laboratorio de genética", "Moon Base · 2nd prestige": "Base Lunar · 2.º prestigio", "+30% on every 🚀 space mission and 🌕 deep space mission reward": "+30% en cada premio de 🚀 misión espacial y 🌕 misión al espacio profundo",
  "Mars Base": "Base en Marte", "Moon Base + Genetics Laboratory · 2nd prestige": "Base Lunar + Laboratorio de genética · 2.º prestigio",
  "Its own deep space mission every 10 minutes: 50.000 scoin – 70.000 scoin, 10% chance to fail (+30% with the Genetics Laboratory). Moon Base missions launch 10 minutes sooner and fail 10% less often":
    "Su propia misión al espacio profundo cada 10 minutos: 50.000 scoin – 70.000 scoin, 10% de probabilidad de fracaso (+30% con el Laboratorio de genética). Las misiones de la Base Lunar salen 10 minutos antes y fracasan un 10% menos",
  "With both 🔭 and 🛸 a space mission launches every 10 minutes and fails 10% of the time with the satellite.": "Con 🔭 y 🛸 a la vez sale una misión espacial cada 10 minutos y fracasa el 10% de las veces con el satélite.",
  // 🎰 casino
  "Roulette (European, 0–36)": "Ruleta (europea, 0–36)", "1 number (incl. 0)": "1 número (incl. el 0)", "2 numbers next to each other (incl. 0–1/2/3)": "2 números juntos (incl. 0–1/2/3)",
  "3 numbers in a row (incl. 0-1-2, 0-2-3)": "3 números en fila (incl. 0-1-2, 0-2-3)", "4 numbers (incl. 0-1-2-3)": "4 números (incl. 0-1-2-3)", "2 rows, 6 numbers": "2 filas, 6 números",
  "12 numbers": "12 números", "Red / Black, Odd / Even, 1–18 / 19–36": "Rojo / Negro, Impar / Par, 1–18 / 19–36", "18 numbers": "18 números",
  "0 loses all outside bets. House edge 2.7%.": "Con el 0 pierden todas las apuestas exteriores. Ventaja de la casa: 2,7%.",
  "Video Poker (Jacks or Better + Joker)": "Videopóquer (Jotas o más + comodín)", "+100% of the jackpot (× your bet / max bet)": "+100% del bote (× tu apuesta / apuesta máx.)",
  "+20% of the jackpot (× your bet / max bet)": "+20% del bote (× tu apuesta / apuesta máx.)",
  "Bet on any spots you like: at least one bet on Player, Banker or Tie.": "Apuesta en las casillas que quieras: al menos una apuesta a Jugador, Banca o Empate.",
  "0.95:1 (5% commission)": "0,95:1 (5% de comisión)", "8:1 (Player and Banker bets are returned)": "8:1 (se devuelven las apuestas a Jugador y Banca)",
  "11:1 (first two cards of that hand are the same rank)": "11:1 (las dos primeras cartas de esa mano tienen el mismo valor)",
  "Before the flop: check or raise 3×/4× the ante. After the flop: check or raise 2×. After the river: raise 1× or fold. You can raise only once.":
    "Antes del flop: pasa o sube 3×/4× el ante. Después del flop: pasa o sube 2×. Después del river: sube 1× o retírate. Solo puedes subir una vez.",
  "Gene Cascade (slot)": "Gene Cascade (tragaperras)",
  "About 99% return (simulated over millions of spins): a win on about 41% of spins, free spins about once every 100 spins. Max win 5000× the bet. A spin is decided before it is shown, so leaving or reloading pays the same win.":
    "Devolución de cerca del 99% (simulada en millones de tiradas): premio en cerca del 41% de las tiradas, tiradas gratis más o menos una vez cada 100. Premio máximo 5000× la apuesta. La tirada se decide antes de mostrarse, así que salir o recargar paga el mismo premio.",
  "From Gambler level 5 you get free chips on timers (see the frame under the Gambler level). Use them at Roulette, Blackjack, Baccarat, Video Poker and Hold'em (not Plinko, Sky Climb or Gene Cascade). A free chip is a bet: whatever it wins goes to your casino chips. At Hold'em, a free Ante needs 2 chips (Ante + Blind).":
    "Desde el nivel de jugador 5 recibes fichas gratis con temporizador (mira el recuadro bajo el nivel de jugador). Úsalas en ruleta, blackjack, baccarat, videopóquer y Hold'em (no en Plinko, Sky Climb ni Gene Cascade). Una ficha gratis es una apuesta: lo que gane va a tus fichas del casino. En Hold'em, un ante gratis necesita 2 fichas (ante + ciega).",
  "Free chip": "Ficha gratis", "All timers 20 → 15 min": "Todos los temporizadores 20 → 15 min", "All timers 15 → 10 min": "Todos los temporizadores 15 → 10 min",
  // 📈 investing
  "Investor XP": "XP de inversor",
  "every minute you have money invested gives 4 XP (8 XP from 1 scoin invested, 16 XP from 100 scoin), plus XP per crypto trade. Each level lowers the ETF fee, adds +0.1% to property sales and lowers the crypto fee every 10 levels. Hotels unlock at levels 5, 15, 25…, the Brokerage Firm at 10.":
    "cada minuto que tienes dinero invertido da 4 XP (8 XP desde 1 scoin invertido, 16 XP desde 100 scoin), más XP por operación de cripto. Cada nivel baja la comisión del ETF y suma +0,1% a las ventas de inmuebles, y la comisión de cripto baja cada 10 niveles. Los hoteles se desbloquean en los niveles 5, 15, 25…; la Agencia de valores, en el 10.",
  "Live trading (crypto)": "Trading en vivo (cripto)", "Unlocks at Investor level 20.": "Se desbloquea en el nivel de inversor 20.",
  "Chart tools: Line or Candles (1 min, 5 min, 15 min, 4 hours), volume bars, and MA5 / MA10 / MA20 / MA50 moving averages. Hover the chart for details.":
    "Herramientas del gráfico: línea o velas (1 min, 5 min, 15 min, 4 horas), barras de volumen y medias móviles MA5 / MA10 / MA20 / MA50. Pasa el ratón por el gráfico para ver detalles.",
  // 🚢 logistics
  "Logistics unlocks when you buy your first 🚘 Car Salon.": "La logística se desbloquea cuando compras tu primer 🚘 concesionario.",
  "Buy vehicles, then pick one of 4 contract offers for each. When the trip ends, the contract is paid to your money and a new set of offers appears. Trips keep moving while the game is closed.":
    "Compra vehículos y elige una de las 4 ofertas de contrato para cada uno. Al terminar el viaje, el contrato se paga a tu dinero y aparecen ofertas nuevas. Los viajes siguen avanzando con el juego cerrado.",
  "Own 3 oil tankers": "Ten 3 petroleros",
  "Shows every vehicle moving along its route (trucks on roads, tankers on sea lanes, planes on flight paths), and every contract city as a dot in the fleet's color. Hover a vehicle or city for details. A glowing ring means a vehicle is on its way there.":
    "Muestra cada vehículo avanzando por su ruta (camiones por carretera, petroleros por rutas marítimas, aviones por rutas aéreas) y cada ciudad de contrato como un punto del color de la flota. Pasa el ratón por un vehículo o una ciudad para ver detalles. Un anillo brillante significa que un vehículo va hacia allí.",
  "Warehouses: +2% on truck contracts each (max 5).": "Almacenes: +2% en los contratos de camiones cada uno (máx. 5).",
  "Trading Port: +2.5% on tanker contracts and 350 / sec per tanker.": "Puerto comercial: +2,5% en los contratos de petroleros y 350 / s por petrolero.",
  "Global Empire prestige: keep your fleet on resets; level 2 halves every contract's time.": "Prestigio Imperio global: conserva tu flota en los reinicios; el nivel 2 reduce a la mitad el tiempo de cada contrato.",
  // 🎮 mini-games
  "The 🎮 Mini-games tab holds games you unlock with your buildings and achievements. Play them to earn extra money.": "La pestaña 🎮 Minijuegos reúne juegos que desbloqueas con tus edificios y logros. Juega para ganar dinero extra.",
  "Unlocks when you buy your first ⛏️ gold mine and stays unlocked even after the mine runs dry or a prestige. Each run costs ⚡ 1 energy: you have up to 5 (more with the ⚡ Energy tank), and 1 comes back every 20 minutes (faster with ⏱️ Fast recharge), also while the game is closed.":
    "Se desbloquea al comprar tu primera ⛏️ mina de oro y sigue desbloqueado aunque la mina se agote o hagas prestigio. Cada partida cuesta ⚡ 1 de energía: tienes hasta 5 (más con el ⚡ depósito de energía) y recuperas 1 cada 20 minutos (más rápido con ⏱️ recarga rápida), también con el juego cerrado.",
  "Dig with the arrow keys / WASD or the on-screen buttons. Every step burns lamp oil (100 at the start): walking through a tunnel 0.25, digging dirt 1, each hit on stone 1.25 (2 hits) and on granite 1.5 (3 hits). 🪨 Bedrock can't be dug. Your bag holds 25 ore. Walk back to the surface to sell; if the lamp runs out underground, the rescue team keeps you safe but you keep only 50% of your ore (more with 🆘 Rescue insurance).":
    "Excava con las flechas / WASD o con los botones de la pantalla. Cada paso gasta aceite de la lámpara (100 al principio): andar por un túnel 0,25, cavar tierra 1, cada golpe a la piedra 1,25 (2 golpes) y al granito 1,5 (3 golpes). 🪨 La roca madre no se puede excavar. En tu bolsa caben 25 de mineral. Vuelve andando a la superficie para vender; si la lámpara se apaga bajo tierra, el equipo de rescate te pone a salvo, pero solo conservas el 50% de tu mineral (más con 🆘 seguro de rescate).",
  "Ore is worth seconds of your income (your average business income over the last minute, at least 500 / sec)": "El mineral vale segundos de tus ingresos (tus ingresos medios de negocios en el último minuto, como mínimo 500 / s)",
  "Coal 8 sec": "Carbón 8 s", "Copper 20 sec": "Cobre 20 s", "Silver 45 sec": "Plata 45 s", "Gold 100 sec": "Oro 100 s", "Diamond 250 sec": "Diamante 250 s",
  "Ruby 500 sec. Deeper ore is rarer and worth more. 🔥 A gold rush in your real mines doubles ore value while it lasts.": "Rubí 500 s. El mineral más profundo es más raro y vale más. 🔥 Una fiebre del oro en tus minas reales duplica el valor del mineral mientras dura.",
  "Vault and ⬆️ upgrades": "Cámara y ⬆️ mejoras", "Upgrades and the vault are kept on prestige.": "Las mejoras y la cámara se conservan al hacer prestigio.",
  "Medium unlocks after you submit (sell or keep) 5 Easy paintings; 🔴 Hard unlocks after 10 Medium paintings.": "La dificultad media se desbloquea al entregar (vender o guardar) 5 cuadros fáciles; 🔴 la difícil, tras 10 cuadros de dificultad media.",
  "Paints with the selected color: round or square tip, 6 sizes from 1 px to 44 px": "Pinta con el color elegido: punta redonda o cuadrada, 6 tamaños de 1 px a 44 px",
  "Square / ⚫ Circle / 🔺 Triangle": "Cuadrado / ⚫ Círculo / 🔺 Triángulo",
  "Drag a box to draw a filled shape. Hold Shift for a perfect square or circle. Turn an oval or a triangle to any angle (180° = upside down) with the ↻ slider or the mouse wheel, while drawing it or right after":
    "Arrastra un recuadro para dibujar una forma rellena. Mantén Mayús para un cuadrado o un círculo perfecto. Gira un óvalo o un triángulo a cualquier ángulo (180° = boca abajo) con el control ↻ o la rueda del ratón, mientras lo dibujas o justo después",
  "Fills an area of one color": "Rellena una zona de un solo color",
  "Drag the last shape you drew to move it; pick a color to recolor it (works until you draw or paint something else)": "Arrastra la última forma que dibujaste para moverla; elige un color para cambiárselo (funciona hasta que dibujes o pintes otra cosa)",
  "Undo / 🗑️ Clear": "Deshacer / 🗑️ Borrar", "Takes back the last step / starts over": "Deshace el último paso / empieza de nuevo", "How the match is scored": "Cómo se puntúa el parecido",
  "Sell or keep": "Vender o guardar", "Art Gallery business": "Negocio Galería de arte",
  "With 20 paintings in your collection you can buy the 🏛️ Art Gallery special business (💰 Income tab) for 50 scoin. It earns 250 / sec for every painting in your collection, up to 10.000 / sec. Selling paintings lowers it.":
    "Con 20 cuadros en tu colección puedes comprar el negocio especial 🏛️ Galería de arte (pestaña 💰 Ingresos) por 50 scoin. Gana 250 / s por cada cuadro de tu colección, hasta 10.000 / s. Vender cuadros lo reduce.",
  // 🏆 achievements, 🛍️ shop
  "Finishing every achievement of a category unlocks a cosmetic collection that can't be bought in the Shop. Turn it on in 🏆 Achievements → 🎁 Rewards.":
    "Completar todos los logros de una categoría desbloquea una colección cosmética que no se puede comprar en la Tienda. Actívala en 🏆 Logros → 🎁 Recompensas.",
  "Cosmetics only: they change how the game looks, not how it plays. Each item belongs to a collection and a slot (background, coin or 🃏 cards, which changes the deck in every card game). You can wear one item per slot and switch any time in the Shop.":
    "Solo cosméticos: cambian el aspecto del juego, no cómo se juega. Cada artículo pertenece a una colección y a un hueco (fondo, moneda o 🃏 cartas, que cambia la baraja en todos los juegos de cartas). Puedes llevar un artículo por hueco y cambiarlo cuando quieras en la Tienda.",
  "Wearing the coin and background from the same collection unlocks the 🎨 \"Dressed to impress\" achievement.": "Llevar la moneda y el fondo de la misma colección desbloquea el logro 🎨 «Vestido para impresionar».",
  "Nothing found. Try another word, e.g. a game, a building or a vehicle.": "No se ha encontrado nada. Prueba con otra palabra, por ejemplo un juego, un edificio o un vehículo.",
});
rx(String.raw`(\d+) achievements in (\d+) categories\. They are checked every second, kept forever \(also through prestige\) and shown with progress bars in the 🏆 tab\.`,
  "$1 logros en $2 categorías. Se comprueban cada segundo, se conservan para siempre (también al hacer prestigio) y se muestran con barras de progreso en la pestaña 🏆.");
rx(String.raw`(\d+) workers \+ accountant \+ HR`, "$1 trabajadores + contable + RR. HH.");
rx(String.raw`(${NUM}), then ×2 each`, "$1, luego ×2 cada uno");
rx(String.raw`([\d–]+) \/ sec per worker`, "$1 / s por trabajador");
rx(String.raw`(\d+) min`, "$1 min");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists`, "$1 + 👩‍🔬 $2 científicos");
rx(String.raw`(\d+)–(\d+) min`, "$1–$2 min");
rx(String.raw`Free (\S+) chip`, "Ficha gratis de $1");
rx(String.raw`Plinko: (${NUM}) – (${NUM})`, "Plinko: $1 – $2");
rx(String.raw`Plinko: Super high rollers: (${NUM}) – (${NUM}) per ball, up to 20 balls at once\. Each ball falls through 12 rows into a slot \(about 98% return\)`,
  "Plinko: apuestas súper altas: $1 – $2 por bola, hasta 20 bolas a la vez. Cada bola cae por 12 filas hasta una casilla (devolución de cerca del 98%)");
rx(String.raw`(\d+) lamp oil( → .*)?`, (m) => m.replace(/(\d+) lamp oil/g, "$1 de aceite"));
rx(String.raw`(?:holds \d+ ore|stone \d|walking costs|\+\d+% ore value|up to \d+ energy|\+1 energy every|rescue keeps|survive one lava).* → .*`,
  (m) => { const parts = m.split(" → ").map(p => esq(p)); return parts.includes(null) ? null : parts.join(" → "); });
rx(String.raw`(\d+) (?:🔍 )?results?`, (m, n) => `${n} ${plural(n, "resultado", "resultados")}`);
rx(String.raw`(\d+)\+ results`, "Más de $1 resultados");
rx(String.raw`🔍 Results for “(.+)”`, "🔍 Resultados de «$1»");
rx(String.raw`Results for “(.+)”`, "Resultados de «$1»");
rx(String.raw`\+25% income from businesses, special businesses and clicks, once\. From the reset you pick it on, every reset keeps your Science buildings \((.+)\), but not the satellite`,
  (m, l) => `+25% de ingresos de negocios, negocios especiales y clics, una vez. Desde el reinicio en que lo eliges, todos los reinicios conservan tus edificios de Ciencia (${l.split(", ").map(x => ES[x] || x).join(", ")}), pero no el satélite`);
Object.assign(ES, { "Research lab": "Laboratorio de investigación", "Astronomy Research Center": "Centro de Investigación Astronómica" });

// wiki sentences with bold words
H("<b>Empire of Coins</b> is an idle tycoon game. Click the coin, build businesses, play the casino, invest, run a logistics empire, and grow your fortune up to <b>1 gcoin</b>, where you can prestige (then 5, 10 and 20 gcoin).",
  "<b>Empire of Coins</b> es un juego de magnates idle. Haz clic en la moneda, monta negocios, juega en el casino, invierte, dirige un imperio logístico y haz crecer tu fortuna hasta <b>1 gcoin</b>, donde puedes hacer prestigio (luego con 5, 10 y 20 gcoin).");
hrx(String.raw`Every second there is a 1 in (\d+) chance of a tax inspection \(and always after (\d+) minutes without one\)\. The bill is <b>(\d+%) of everything you earned in the last (\d+) minutes<\/b>\. You have <b>(\d+) minutes<\/b> to pay it with the red button on 💰 Income, or the red banner at the top of any other tab \(clicking it pays right there\)\. If you can't, the bill grows by (\d+%) and you get (\d+) more minutes\. Miss it again and you get a <b>final warning<\/b>: if your investments \(Broker ETF, ETF, gold, properties\) can cover the rest, you can sell them with a <b>20% fee<\/b> to pay \(only what's needed is sold\)\. If even that isn't enough, it's <b>game over<\/b>\. Bills stack, so keep some money ready\. A Debt &amp; financial lawyer gives part of every tax payment back\.`,
  "Cada segundo hay 1 probabilidad entre $1 de una inspección de Hacienda (y siempre tras $2 minutos sin ninguna). La factura es <b>el $3 de todo lo que has ganado en los últimos $4 minutos</b>. Tienes <b>$5 minutos</b> para pagarla con el botón rojo de 💰 Ingresos o con el aviso rojo de la parte superior de cualquier otra pestaña (al hacer clic se paga allí mismo). Si no puedes, la factura sube un $6 y tienes $7 minutos más. Si vuelves a fallar, recibes un <b>último aviso</b>: si tus inversiones (ETF del bróker, ETF, oro, inmuebles) cubren el resto, puedes venderlas con una <b>comisión del 20%</b> para pagar (solo se vende lo necesario). Si ni eso alcanza, <b>se acaba la partida</b>. Las facturas se acumulan, así que ten dinero preparado. Un abogado financiero te devuelve parte de cada pago de impuestos.");
hrx(String.raw`Every second there is a 1 in (\d+) chance of a tax inspection \(and always after (\d+) minutes without one\)\. The bill is <b>(\d+%) of everything you earned in the last (\d+) minutes<\/b>\. You have <b>(\d+) minutes<\/b> to pay it with the red button on 💰 Income, or the red banner at the top of any other tab \(clicking it pays right there\)\. If you can't, the bill grows by (\d+%) and you get (\d+) more minutes\. Miss it again and you get a <b>final warning<\/b>: if your investments \(Broker ETF, ETF, gold, properties\) can cover the rest, you can sell them with a <b>20% fee<\/b> to pay \(only what's needed is sold\)\. If even that isn't enough, it's <b>game over<\/b>\. Bills stack, so keep some money ready\. A Debt & financial lawyer gives part of every tax payment back\.`,
  "Cada segundo hay 1 probabilidad entre $1 de una inspección de Hacienda (y siempre tras $2 minutos sin ninguna). La factura es <b>el $3 de todo lo que has ganado en los últimos $4 minutos</b>. Tienes <b>$5 minutos</b> para pagarla con el botón rojo de 💰 Ingresos o con el aviso rojo de la parte superior de cualquier otra pestaña (al hacer clic se paga allí mismo). Si no puedes, la factura sube un $6 y tienes $7 minutos más. Si vuelves a fallar, recibes un <b>último aviso</b>: si tus inversiones (ETF del bróker, ETF, oro, inmuebles) cubren el resto, puedes venderlas con una <b>comisión del 20%</b> para pagar (solo se vende lo necesario). Si ni eso alcanza, <b>se acaba la partida</b>. Las facturas se acumulan, así que ten dinero preparado. Un abogado financiero te devuelve parte de cada pago de impuestos.");
H("When the money on hand reaches <b>1 gcoin</b> (1st prestige), <b>5 gcoin</b> (2nd), <b>10 gcoin</b> (3rd) or <b>20 gcoin</b> (4th), you can reset the game for a permanent Legacy bonus (max 4 prestiges; the 4th finishes the game, but you can keep playing). After every prestige there are <b>no tax inspections for the first 10 minutes</b>, whichever bonus you pick. <b>Always kept:</b> achievements, Gambler, Investor and Logistics levels, cosmetics, statistics, free bet chips, the 🖼️ Art Gallery unlock, its collection slots and your paintings.",
  "Cuando el dinero en mano llega a <b>1 gcoin</b> (1.er prestigio), <b>5 gcoin</b> (2.º), <b>10 gcoin</b> (3.º) o <b>20 gcoin</b> (4.º), puedes reiniciar la partida a cambio de una bonificación de Legado permanente (máx. 4 prestigios; el 4.º termina el juego, pero puedes seguir jugando). Tras cada prestigio <b>no hay inspecciones de Hacienda durante los 10 primeros minutos</b>, elijas la bonificación que elijas. <b>Siempre se conservan:</b> logros, niveles de jugador, inversor y logística, cosméticos, estadísticas, fichas de apuesta gratis, el desbloqueo de la 🖼️ Galería de arte, sus huecos de colección y tus cuadros.");
H("The game counts real time: in a background tab it earns at full speed (it catches up when the browser wakes it). When the game is closed (or the computer sleeps) for more than 5 minutes, you get <b>offline earnings</b> when you come back: up to 8 hours count, and businesses, special businesses, gold mines and rent pay 50%. Contracts on their way, free bet chips and VIP chips keep their timers running. Nothing random happens while you're away (no taxes, crashes, breakdowns or market moves), and Logistics agents only start new contracts while the game is open.",
  "El juego cuenta el tiempo real: en una pestaña en segundo plano gana a toda velocidad (se pone al día cuando el navegador la despierta). Si el juego está cerrado (o el ordenador en reposo) más de 5 minutos, al volver recibes <b>ganancias sin conexión</b>: cuentan hasta 8 horas, y los negocios, negocios especiales, minas de oro y alquileres pagan el 50%. Los contratos en camino, las fichas de apuesta gratis y las fichas VIP siguen con sus temporizadores. Mientras no estás no pasa nada al azar (ni impuestos, ni desplomes, ni averías, ni movimientos del mercado), y los agentes logísticos solo empiezan contratos nuevos con el juego abierto.");
H("👩‍🔬 <b>Scientists are a resource:</b> the Research lab costs 20 scientists and the Space Mission Center 50. They leave your University, which then trains new ones (1 every 2 minutes) and costs money again until it's back to 50.",
  "👩‍🔬 <b>Los científicos son un recurso:</b> el laboratorio de investigación cuesta 20 científicos y el Centro de Misiones Espaciales 50. Se van de tu universidad, que entonces forma otros nuevos (1 cada 2 minutos) y vuelve a costar dinero hasta llegar otra vez a 50.");
H("👩‍🔬 <b>Scientists are a resource:</b> the Research lab costs 20 scientists and the Space Mission Center 50, the 🔭 Astronomy Research Center 20 and the 🛸 Orbital Space Station 100, the 🌕 Moon Base 150 and the 🧬 Genetics Laboratory 75 and the 🔴 Mars Base 150. They leave your University, which then trains new ones (1 every 2 minutes) and costs money again until it's back to 50.",
  "👩‍🔬 <b>Los científicos son un recurso:</b> el laboratorio de investigación cuesta 20 científicos, el Centro de Misiones Espaciales 50, el 🔭 Centro de Investigación Astronómica 20, la 🛸 Estación Espacial Orbital 100, la 🌕 Base Lunar 150, el 🧬 Laboratorio de genética 75 y la 🔴 Base en Marte 150. Se van de tu universidad, que entonces forma otros nuevos (1 cada 2 minutos) y vuelve a costar dinero hasta llegar otra vez a 50.");
H("Move money into <b>casino chips</b> at the top of the Casino tab, play, then cash out. Most games have Classic, High roller and Super high roller tables. Bets give <b>Gambler XP</b> (bet × the table's XP multiplier) and you get <b>cashback</b> on lost bets (0.1% per Gambler level, +5% per Criminal defense lawyer). Random results use your browser's secure random generator.",
  "Pasa dinero a <b>fichas del casino</b> en la parte superior de la pestaña Casino, juega y luego retíralo. La mayoría de juegos tienen mesas clásicas, de apuestas altas y de apuestas súper altas. Las apuestas dan <b>XP de jugador</b> (apuesta × el multiplicador de XP de la mesa) y recibes un <b>reembolso</b> de las apuestas perdidas (0,1% por nivel de jugador, +5% por cada abogado penalista). Los resultados al azar usan el generador aleatorio seguro de tu navegador.");
hrx(String.raw`Every 20 minutes one game type becomes <b>hot<\/b>: for 10 minutes <b>all<\/b> its tables get a bonus on their XP multiplier, then there are 10 minutes with no bonus\. The bonus grows with your 🎲 Gambler level: <b>\+10<\/b> \(levels 1–49\), <b>\+20<\/b> from level 50, <b>\+40<\/b> from level 75 \(you get \+(\d+) now; High roller Blackjack ×4 becomes ×(\d+)\)\. The hot game is chosen at random and is never the same twice in a row\. The timer is shown under your Gambler level, together with the next hot game\.`,
  "Cada 20 minutos un tipo de juego se pone <b>caliente</b>: durante 10 minutos <b>todas</b> sus mesas reciben una bonificación en su multiplicador de XP, y luego hay 10 minutos sin bonificación. La bonificación crece con tu nivel de 🎲 jugador: <b>+10</b> (niveles 1–49), <b>+20</b> desde el nivel 50, <b>+40</b> desde el nivel 75 (ahora tienes +$1; el blackjack de apuestas altas ×4 pasa a ×$2). El juego caliente se elige al azar y nunca se repite dos veces seguidas. El temporizador se muestra bajo tu nivel de jugador, junto con el siguiente juego caliente.");
H("6-deck shoe, the dealer stands on 17. <b>Blackjack pays 3:2</b>, other wins 1:1, ties push.", "Zapato de 6 barajas, la banca se planta con 17. <b>El blackjack paga 3:2</b>, el resto de premios 1:1, los empates devuelven la apuesta.");
H("<b>Double</b> on any first two cards (one more card). <b>Split</b> pairs once per seat; split aces get one card each.", "<b>Doblar</b> con cualquiera de las dos primeras cartas (una carta más). <b>Separar</b> parejas una vez por asiento; los ases separados reciben una carta cada uno.");
H("<b>Surrender</b> a first-two-card hand to get half your bet back. <b>Insurance</b> (half your bet) pays 2:1 when the dealer shows an Ace and has blackjack.", "<b>Rendirse</b> con las dos primeras cartas para recuperar la mitad de tu apuesta. El <b>seguro</b> (la mitad de tu apuesta) paga 2:1 cuando la banca muestra un as y tiene blackjack.");
hrx(String.raw`Video Poker: Classic table: (${NUM}) – (${NUM})<br>Video Poker: High rollers: (${NUM}) – (${NUM})<br>Video Poker: Super high rollers: (${NUM}) – (${NUM})\. 53 cards with one wild joker\. Get 5 cards, hold the ones you like, draw new ones for the rest\. Pays from a pair of Jacks or better\. <b>Jackpot<\/b> = 50× the table's max bet; your share is your bet ÷ the max bet\. About 98% return with perfect play\.`,
  "Videopóquer: mesa clásica: $1 – $2<br>Videopóquer: apuestas altas: $3 – $4<br>Videopóquer: apuestas súper altas: $5 – $6. 53 cartas con un comodín. Recibes 5 cartas, guardas las que quieras y cambias el resto. Paga desde una pareja de jotas o más. <b>Bote</b> = 50× la apuesta máxima de la mesa; tu parte es tu apuesta ÷ la apuesta máxima. Devuelve cerca del 98% jugando perfecto.");
hrx(String.raw`🔒 Unlocks at <b>Gambler level 20<\/b>\. Baccarat: Classic table: (${NUM}) – (${NUM})<br>Baccarat: High rollers: (${NUM}) – (${NUM})<br>Baccarat: Super high rollers: (${NUM}) – (${NUM}) per betting spot\. 8-deck shoe\.`,
  "🔒 Se desbloquea en el <b>nivel de jugador 20</b>. Baccarat: mesa clásica: $1 – $2<br>Baccarat: apuestas altas: $3 – $4<br>Baccarat: apuestas súper altas: $5 – $6 por casilla. Zapato de 8 barajas.");
H("Two hands are dealt, <b>Player</b> and <b>Banker</b>. The one closest to 9 wins. A = 1, 2–9 count as shown, 10/J/Q/K = 0, and only the last digit counts (7 + 8 = 5).",
  "Se reparten dos manos, <b>Jugador</b> y <b>Banca</b>. Gana la que más se acerque a 9. A = 1, del 2 al 9 valen lo que marcan, 10/J/Q/K = 0, y solo cuenta la última cifra (7 + 8 = 5).");
H("Nobody makes choices: a third card is drawn by the standard casino rules. An 8 or 9 in the first two cards is a <b>natural</b> and ends the hand.",
  "Nadie decide nada: la tercera carta se saca según las reglas estándar del casino. Un 8 o un 9 con las dos primeras cartas es un <b>natural</b> y termina la mano.");
H("Best 5 of 7 cards vs the dealer. <b>Play</b> pays 1:1 if you win. <b>Ante</b> pays 1:1, but pushes if the dealer has less than a pair. <b>Blind</b> pays the table below when you win with a straight or better (otherwise pushes on a win). Ties push. Folding loses Ante and Blind.",
  "Las 5 mejores de 7 cartas contra la banca. <b>Jugar</b> paga 1:1 si ganas. El <b>ante</b> paga 1:1, pero empata si la banca tiene menos de una pareja. La <b>ciega</b> paga según la tabla de abajo cuando ganas con escalera o mejor (si no, empata al ganar). Los empates devuelven la apuesta. Retirarse pierde el ante y la ciega.");
H("<b>Trips</b> pays on your own hand, even if you fold.", "<b>Trips</b> paga según tu propia mano, aunque te retires.");
hrx(String.raw`🔒 Unlocks after your <b>1st prestige<\/b> and at <b>Gambler level 40<\/b>\. High rollers: (${NUM}) – (${NUM}) · Super high rollers: (${NUM}) – (${NUM}) per spin\. A 7×7 grid of specimens\.`,
  "🔒 Se desbloquea tras tu <b>1.er prestigio</b> y en el <b>nivel de jugador 40</b>. Apuestas altas: $1 – $2 · Apuestas súper altas: $3 – $4 por tirada. Una cuadrícula de 7×7 especímenes.");
H("<b>Clusters</b> of 5 or more of the same specimen touching up, down, left or right (not diagonal) pay. Winners pop, the rest fall and new ones drop in, which can win again (<b>tumbles</b>).",
  "Pagan los <b>grupos</b> de 5 o más especímenes iguales que se tocan arriba, abajo, a la izquierda o a la derecha (no en diagonal). Los ganadores explotan, el resto cae y entran otros nuevos, que pueden volver a ganar (<b>cascadas</b>).");
H("🔬 <b>Lab spots</b>: a square where a winner popped is marked; each later win popping there doubles it: ×2, ×4, ×8 … ×128. Spots inside one cluster are <b>added</b> and multiply that cluster's pay. They reset after each paid spin.",
  "🔬 <b>Casillas de laboratorio</b>: la casilla donde explota un ganador queda marcada; cada premio posterior que explote allí la duplica: ×2, ×4, ×8 … ×128. Las casillas de un mismo grupo <b>se suman</b> y multiplican el premio de ese grupo. Se reinician tras cada tirada pagada.");
H("🧪 <b>DNA vials</b>: 3 / 4 / 5 / 6 / 7 on the grid at the end of a spin give 10 / 12 / 15 / 20 / 30 <b>free spins</b>. In free spins the lab spots stay for the whole bonus, and vials can add more free spins.",
  "🧪 <b>Viales de ADN</b>: 3 / 4 / 5 / 6 / 7 en la cuadrícula al terminar una tirada dan 10 / 12 / 15 / 20 / 30 <b>tiradas gratis</b>. En las tiradas gratis las casillas de laboratorio se mantienen durante todo el bono, y los viales pueden sumar más tiradas.");
hrx(String.raw`🛒 <b>Buy free spins<\/b>: pay ([\d.,]+)× the bet to start the bonus at once \(mostly 10 free spins, sometimes more\)\. It also returns about 99% but swings a lot: half of bought bonuses pay under 15× the bet\.`,
  (m, x) => `🛒 <b>Comprar tiradas gratis</b>: paga ${decFix(x)}× la apuesta para empezar el bono enseguida (casi siempre 10 tiradas gratis, a veces más). También devuelve cerca del 99%, pero varía mucho: la mitad de los bonos comprados pagan menos de 15× la apuesta.`);
hrx(String.raw`Classic: (${NUM}) – (${NUM}) · High rollers: (${NUM}) – (${NUM})\. A bag has 28 balls: 19 green, 8 red, 1 gold, not put back during a round\. Green climbs one step, gold climbs one step and gives a shield against the next red, red pops your balloon \(you lose what is still riding\)\. After each step: <b>cash out<\/b>, <b>take half<\/b> \(once per round\), or <b>draw again<\/b>\. About 97\.7% return with perfect play\.`,
  "Clásica: $1 – $2 · Apuestas altas: $3 – $4. La bolsa tiene 28 bolas: 19 verdes, 8 rojas y 1 dorada, que no se devuelven durante la ronda. La verde sube un peldaño, la dorada sube un peldaño y da un escudo contra la siguiente roja, y la roja pincha tu globo (pierdes lo que siga en juego). Tras cada peldaño: <b>retirar</b>, <b>llevarte la mitad</b> (una vez por ronda) o <b>sacar otra</b>. Devuelve cerca del 97,7% jugando perfecto.");
H("XP for every delivered contract: contract minutes × 1 (truck), × 3 (tanker), × 6 (plane). The level unlocks the <b>Logistics agents</b>: turn one on and it picks a random contract 5 seconds after the offers appear, for 2% of that contract's profit. The 🏬 Logistics Center (Logistics level 20) upgrades all agents: 1% fee, the most profitable contract, and picks after 3 seconds.",
  "XP por cada contrato entregado: minutos del contrato × 1 (camión), × 3 (petrolero), × 6 (avión). El nivel desbloquea los <b>agentes logísticos</b>: activa uno y elegirá un contrato al azar 5 segundos después de que aparezcan las ofertas, por el 2% del beneficio de ese contrato. El 🏬 Centro logístico (nivel de logística 20) mejora a todos los agentes: comisión del 1%, el contrato más rentable y elección a los 3 segundos.");
H("At the end of a run you choose: <b>💰 sell</b> your ore, or <b>🏦 keep it in the vault</b>. Your vault (shown under the energy) pays for upgrades, and you can still sell vault ore later at its normal value (no gold rush bonus). If you're rescued, the team saves 50% of your ore (65% / 80% with insurance), starting with the most valuable piece.",
  "Al final de cada partida eliges: <b>💰 vender</b> tu mineral o <b>🏦 guardarlo en la cámara</b>. Tu cámara (debajo de la energía) paga las mejoras, y aún puedes vender su mineral más tarde a su valor normal (sin la bonificación de fiebre del oro). Si te rescatan, el equipo salva el 50% de tu mineral (65% / 80% con seguro), empezando por la pieza más valiosa.");
H("Copy a painting as closely as you can. The closer the match, the more your copy is worth. After you earn the 💵 Millionaire achievement (1 scoin on hand), the gallery can be opened for <b>500.000</b>.",
  "Copia un cuadro lo más fielmente que puedas. Cuanto más se parezca, más vale tu copia. Cuando consigues el logro 💵 Millonario (1 scoin en mano), puedes abrir la galería por <b>500.000</b>.");
H("Your copy is worth <b>match % × the full value</b>: an 80% copy of a Hard painting is worth 80 scoin. A copy under <b>50%</b> can't be sold or kept: keep working on it or start a new one. There is no timer.",
  "Tu copia vale <b>% de parecido × el valor completo</b>: una copia al 80% de un cuadro difícil vale 80 scoin. Una copia por debajo del <b>50%</b> no se puede vender ni guardar: sigue trabajando en ella o empieza otra. No hay límite de tiempo.");
H("Your copy is judged three ways: <b>🎨 Colors</b> (each part has the right color), <b>📐 Layout</b> (things are in the right places) and <b>🔷 Shapes found</b>: every separate shape in the original (each planet, star, sail, sun…) must appear in your copy in the same color, in about the same place and size. Brush strokes count as shapes too (a painted arm or branch is one shape), and if your whole drawing is a bit shifted, the shapes are lined up before they're compared. The shape count is worth the most, so painting only the background (sky, sea, space) scores low; drawing every object scores high. Extra scribbles cost points, small wobbles are forgiven, and an empty canvas scores 0%.",
  "Tu copia se juzga de tres formas: <b>🎨 Colores</b> (cada parte tiene el color correcto), <b>📐 Composición</b> (las cosas están en su sitio) y <b>🔷 Formas encontradas</b>: cada forma separada del original (cada planeta, estrella, vela, sol…) debe aparecer en tu copia con el mismo color y más o menos en el mismo sitio y tamaño. Los trazos de pincel también cuentan como formas (un brazo o una rama pintados son una forma), y si todo tu dibujo está un poco desplazado, las formas se alinean antes de compararlas. Las formas son lo que más cuenta, así que pintar solo el fondo (cielo, mar, espacio) puntúa poco; dibujar cada objeto puntúa mucho. Los garabatos de más restan puntos, los pequeños temblores se perdonan y un lienzo vacío puntúa 0%.");
H("After submitting, <b>sell</b> the copy for its value right away, or <b>keep</b> it in your 🖼️ Collection (no money now; sell it there any time for the same value). The collection starts with 10 slots; each +10 slots costs 500.000, then 750.000, 1 scoin… up to a maximum of 100 slots. A prestige keeps the gallery unlocked, your bought slots and all your paintings; only the 🏛️ Art Gallery business is reset (buy it again to earn from the paintings).",
  "Tras entregarla, <b>vende</b> la copia por su valor enseguida o <b>guárdala</b> en tu 🖼️ Colección (sin dinero ahora; véndela allí cuando quieras por el mismo valor). La colección empieza con 10 huecos; cada +10 huecos cuesta 500.000, luego 750.000, 1 scoin… hasta un máximo de 100 huecos. Un prestigio conserva la galería desbloqueada, los huecos comprados y todos tus cuadros; solo se reinicia el negocio 🏛️ Galería de arte (cómpralo otra vez para ganar con los cuadros).");
/* ---------- wiki: 🧬 Gene Splicer and leftovers ---------- */
Object.assign(ES, {
  "Straight up": "Pleno", "Split bet": "Caballo", "Taxes": "Impuestos", "Search the wiki (e.g. tanker, jackpot, Nobel)…": "Busca en la wiki (p. ej., petrolero, bote, Nobel)…", "Search the wiki": "Buscar en la wiki", "Rarity": "Rareza", "First discovery pays": "El primer descubrimiento paga",
  "Splicing a species you already know pays nothing, but gives you one more DNA sample of it. The reward uses the same income base as the Gold Mine Dig.":
    "Empalmar una especie que ya conoces no paga nada, pero te da una muestra más de su ADN. El premio usa la misma base de ingresos que la mina de oro.",
  "per spot.": "por casilla.", "per hand. Play up to 3 seats.": "por mano. Juega hasta 3 asientos.",
  "Ante per seat. Play 1 or 2 seats. Ante + equal Blind, optional Trips.": "de ante por asiento. Juega 1 o 2 asientos. Ante + una ciega igual, Trips opcional.",
});
rx(String.raw`(\d+) min of income`, "$1 min de ingresos");
hrx(String.raw`Opens when you buy the 🧬 Genetics Laboratory \(🔬 Science\) and stays open for good, even after a prestige\. You start with 5 DNA samples: 🧑 Human, 🐟 Fish, 🦎 Lizard, 🕷️ Spider and 🌱 Plant\. Put two samples in the splicer \(the same one twice works too\): if they make a species, it goes into your ❄️ freezer and becomes a new sample to splice with\. There are (\d+) species to find\.`,
  "Se abre al comprar el 🧬 Laboratorio de genética (🔬 Ciencia) y sigue abierto para siempre, incluso tras un prestigio. Empiezas con 5 muestras de ADN: 🧑 Humano, 🐟 Pez, 🦎 Lagarto, 🕷️ Araña y 🌱 Planta. Pon dos muestras en el empalmador (también vale la misma dos veces): si forman una especie, va a tu ❄️ congelador y se convierte en una muestra nueva para empalmar. Hay $1 especies por descubrir.");
hrx(String.raw`🧪 <b>DNA:<\/b> you can hold up to (\d+) samples of each species\. Every 10 minutes every species you know gets \+1 \(also while you are away\)\. A splice uses 1 of each sample \(2 if both are the same\)\.`,
  "🧪 <b>ADN:</b> puedes tener hasta $1 muestras de cada especie. Cada 10 minutos todas las especies que conoces reciben +1 (también mientras no estás). Un empalme usa 1 de cada muestra (2 si son la misma).");
hrx(String.raw`🧪 <b>Mutations:<\/b> two samples that don't make a real species make a <b>mutant<\/b> instead, named after its parents \(🕷️ Spider \+ 🌳 Tree = Spidree\)\. It pays (\d+) sec of income the first time and goes in your 🧪 Mutant jar\. Mutants can't be spliced again, and each pair makes its mutant only once\.`,
  "🧪 <b>Mutaciones:</b> dos muestras que no forman una especie real crean en su lugar un <b>mutante</b>, con un nombre sacado de sus padres (🕷️ Araña + 🌳 Árbol = Spidree). Paga $1 s de ingresos la primera vez y va a tu 🧪 tarro de mutantes. Los mutantes no se pueden volver a empalmar, y cada pareja crea su mutante una sola vez.");
H("🏆 <b>Species bonuses</b> (for good, +1% for every species you discover in that category): 🐟 Aquatic → tanker contracts, 🐦 Birds → cargo plane contracts, 🐾 Mammals → truck contracts, 🐉 Mythical → space and deep space mission rewards, 🦕 Extinct → Art Gallery income, 🕷️ Bugs → ore sold in the Gold Mine Dig.",
  "🏆 <b>Bonificaciones de especies</b> (para siempre, +1% por cada especie que descubras en esa categoría): 🐟 Acuáticos → contratos de petroleros, 🐦 Aves → contratos de aviones de carga, 🐾 Mamíferos → contratos de camiones, 🐉 Míticas → premios de misiones espaciales y al espacio profundo, 🦕 Extintas → ingresos de la Galería de arte, 🕷️ Bichos → mineral vendido en la mina de oro.");
H("🔎 <b>Unfound partners:</b> each sample in your freezer shows how many new species you can still make with it and the samples you already have (\"3 unfound\"), or \"🔒 later\" when the rest need a sample you haven't found yet. Mutants never count, and hints only show real recipes.",
  "🔎 <b>Parejas sin descubrir:</b> cada muestra de tu congelador indica cuántas especies nuevas puedes crear aún con ella y las muestras que ya tienes («3 sin descubrir»), o «🔒 más adelante» cuando el resto necesita una muestra que aún no has encontrado. Los mutantes nunca cuentan, y las pistas solo muestran recetas reales.");
hrx(String.raw`💡 <b>Hints:<\/b> spend (\d+) scientists from your Universities to reveal one recipe you can make right now\. The 📖 Codex shows every species you've found and how you made it\.`,
  "💡 <b>Pistas:</b> gasta $1 científicos de tus universidades para revelar una receta que puedas hacer ahora mismo. El 📖 Códice muestra todas las especies que has encontrado y cómo las creaste.");

rx(String.raw`Opens when you buy the 🧬 Genetics Laboratory \(🔬 Science\) and stays open for good, even after a prestige\. You start with 5 DNA samples: 🧑 Human, 🐟 Fish, 🦎 Lizard, 🕷️ Spider and 🌱 Plant\. Put two samples in the splicer \(the same one twice works too\): if they make a species, it goes into your ❄️ freezer and becomes a new sample to splice with\. There are (\d+) species to find\.`,
  "Se abre al comprar el 🧬 Laboratorio de genética (🔬 Ciencia) y sigue abierto para siempre, incluso tras un prestigio. Empiezas con 5 muestras de ADN: 🧑 Humano, 🐟 Pez, 🦎 Lagarto, 🕷️ Araña y 🌱 Planta. Pon dos muestras en el empalmador (también vale la misma dos veces): si forman una especie, va a tu ❄️ congelador y se convierte en una muestra nueva para empalmar. Hay $1 especies por descubrir.");
Object.assign(ES, { "High rollers": "Apuestas altas", "Super high rollers": "Apuestas súper altas" });

H("🌐 The 📖 Wiki, the ⭐ prestige screens and the special business details are now in <b>Español</b> too. The Wiki search finds Spanish words when the game is in Spanish.",
  "🌐 La 📖 Wiki, las pantallas de ⭐ prestigio y los detalles de los negocios especiales ya están también en <b>español</b>. El buscador de la Wiki encuentra palabras en español cuando el juego está en español.");

H("🎰 <b>Clear bets</b> now also empties the table after a finished hand (Baccarat and Blackjack), and <b>Repeat last bets</b> places your free bet chips again first when the last bet used them, paying only the rest from your chips.",
  "🎰 <b>Quitar apuestas</b> ahora también vacía la mesa tras una mano terminada (baccarat y blackjack), y <b>Repetir últimas apuestas</b> vuelve a usar primero tus fichas de apuesta gratis si la última apuesta las usó, y solo paga el resto con tus fichas.");

Object.assign(ES, {
  "Dealer shows an Ace. Insurance pays 2:1 if the dealer has blackjack.": "La banca muestra un as. El seguro paga 2:1 si la banca tiene blackjack.",
  "Only with recipes": "Solo con recetas", "No sample can make a new species right now.": "Ahora mismo ninguna muestra puede crear una especie nueva.",
  "Show only samples that can still make a new species with what you have (hides ✓ done and 🔒 later)": "Muestra solo las muestras que aún pueden crear una especie nueva con lo que tienes (oculta ✓ completo y 🔒 más adelante)",
});

rx(String.raw`You have: (.+)`, (m, h) => { const x = esq(h); return x == null ? null : `Tienes: ${x}`; });
H("🧬 <b>Gene Splicer</b>: a new <b>🔎 Only with recipes</b> button in the freezer shows only the samples that can still make a new species with what you have.",
  "🧬 <b>Empalmador genético</b>: un nuevo botón <b>🔎 Solo con recetas</b> en el congelador muestra solo las muestras que aún pueden crear una especie nueva con lo que tienes.");

Object.assign(ES, {
  "Win 500 Blackjack hands": "Gana 500 manos de blackjack",
  "Play 500 Ultimate Texas Hold'em hands (each seat you bet on counts)": "Juega 500 manos de Ultimate Texas Hold'em (cuenta cada asiento en el que apuestas)",
  "Unlock 🤠 Ultimate Texas Hold'em veteran (500 hands)": "Desbloquea 🤠 Veterano del Ultimate Texas Hold'em (500 manos)",
});
H("🏆 Easier goals: <b>Blackjack legend</b> now needs 500 won hands, and <b>Ultimate Texas Hold'em veteran</b> 500 hands played.",
  "🏆 Objetivos más fáciles: <b>Leyenda del blackjack</b> ahora pide 500 manos ganadas, y <b>Veterano del Ultimate Texas Hold'em</b>, 500 manos jugadas.");

rx(String.raw`🎫 VIP chip from the ⭐ VIP Coins prestige bonus: a free 500 scoin bet chip every (\d+) min\. It goes into the same 500 scoin pile as the slot next to it \(you have (\d+), max (\d+)\)\.`,
  "🎫 Ficha VIP de la bonificación de prestigio ⭐ Monedas VIP: una ficha de apuesta gratis de 500 scoin cada $1 min. Va al mismo montón de 500 scoin que la casilla de al lado (tienes $2, máx. $3).");

Object.assign(ES, {
  "🔒 Unlocks when you choose ⭐ VIP Coins as a prestige bonus (from 1 gcoin): a free 500 scoin bet chip every 10 min, all free chips twice as fast, and room for 200 chips of 500 scoin.":
    "🔒 Se desbloquea al elegir ⭐ Monedas VIP como bonificación de prestigio (desde 1 gcoin): una ficha de apuesta gratis de 500 scoin cada 10 min, todas las fichas gratis el doble de rápido y espacio para 200 fichas de 500 scoin.",
});
rx(String.raw`Free (\S+) bet chip: a new one every ([\d.,]+) min( \(🎟️ VIP: twice as fast\))?, even while the game is closed \(max (\d+)\)\. Unlocked at Gambler level (\d+)\.`,
  (m, c, g, v, x, l) => `Ficha de apuesta gratis de ${c}: una nueva cada ${decFix(g)} min${v ? " (🎟️ VIP: el doble de rápido)" : ""}, también con el juego cerrado (máx. ${x}). Desbloqueada en el nivel de jugador ${l}.`);
H("🎟️ <b>VIP Coins</b> prestige bonus: you can now hold up to <b>200</b> free 500 scoin chips instead of 100.",
  "🎟️ Bonificación de prestigio <b>Monedas VIP</b>: ahora puedes tener hasta <b>200</b> fichas gratis de 500 scoin en vez de 100.");

/* ===================== 📡 LIVE TRADING (positions, limit orders, take profit / stop loss) and 🚚 freight shares ===================== */
const SIDE_ES = (s) => (s === "Long" ? "Largo" : "Corto");
Object.assign(ES, {
  "Position": "Posición", "Size": "Tamaño", "Entry": "Entrada", "Now": "Ahora", "Liquidation": "Liquidación", "Auto-close": "Cierre automático",
  "Open for": "Abierta", "Live price": "Precio en vivo", "24h": "24 h", "Worth": "Valor", "Open profit / loss": "Beneficio / pérdida abierto",
  "Recent trades:": "Operaciones recientes:", "Crypto": "Cripto", "Market": "A mercado", "Limit": "Límite", "Limit price": "Precio límite",
  "Take profit": "Toma de beneficios", "Stop loss": "Stop loss", "Limit order": "Orden límite", "Opens at": "Se abre a", "Waiting for": "Esperando",
  "Save": "Guardar", "Set take profit / stop loss": "Fijar toma de beneficios / stop loss", "Take profit / 🛑 Stop loss": "Toma de beneficios / 🛑 Stop loss",
  "Open now at the live price": "Abrir ya al precio en vivo", "Open when the price reaches your limit": "Abrir cuando el precio llegue a tu límite",
  "Close by itself when the profit (after the closing fee) reaches this % of the money you put in": "Se cierra sola cuando el beneficio (tras la comisión de cierre) llega a este % del dinero que pusiste",
  "Close by itself when the loss (after the closing fee) reaches this % of the money you put in": "Se cierra sola cuando la pérdida (tras la comisión de cierre) llega a este % del dinero que pusiste",
  "The position closes by itself when its profit or loss (after the closing fee) reaches this % of the money you put in. Leave a box empty to turn it off.":
    "La posición se cierra sola cuando su beneficio o pérdida (tras la comisión de cierre) llega a este % del dinero que pusiste. Deja una casilla vacía para desactivarla.",
  "Enter the limit price.": "Escribe el precio límite.", "No live price right now: trading is paused.": "Ahora no hay precio en vivo: el trading está en pausa.",
  "You can have at most 10 limit orders.": "Puedes tener como máximo 10 órdenes límite.",
  "A Long limit must be below the current price (it opens when the price drops to it).": "Un límite en largo debe estar por debajo del precio actual (se abre cuando el precio baja hasta él).",
  "A Short limit must be above the current price (it opens when the price rises to it).": "Un límite en corto debe estar por encima del precio actual (se abre cuando el precio sube hasta él).",
  "The position is already past that profit: close it instead, or pick a higher %.": "La posición ya ha superado ese beneficio: ciérrala o elige un % más alto.",
  "The position is already past that loss: close it instead, or pick a bigger %.": "La posición ya ha superado esa pérdida: ciérrala o elige un % mayor.",
  "Take profit must be between 1% and 10000%.": "La toma de beneficios debe estar entre el 1% y el 10000%.", "Stop loss must be between 1% and 95%.": "El stop loss debe estar entre el 1% y el 95%.",
  "Minimum trade is": "La operación mínima es de", "no liquidation": "sin liquidación",
  // freight shares
  "Global Freight Co. shares": "Acciones de Global Freight Co.", "Freight shares": "Acciones de transporte", "Your shares": "Tus acciones",
  "Deliveries · last 20 s": "Entregas · últimos 20 s", "Buy shares": "Comprar acciones", "Sell all": "Vender todo", "No shares to sell.": "No tienes acciones que vender.",
  "Unlocks with 🚢 Logistics (buy your first Car Salon).": "Se desbloquea con 🚢 Logística (compra tu primer concesionario).",
});
rx(String.raw`(Long|Short) ×(\d+)`, (m, s, l) => `${SIDE_ES(s)} ×${l}`);
rx(String.raw`(Place limit|Open) (Long|Short) ×(\d+)`, (m, a, s, l) => `${a === "Open" ? "Abrir" : "Orden límite"} ${SIDE_ES(s).toLowerCase()} ×${l}`);
rx(String.raw`● Live \((Binance|Coinbase)\)`, "● En directo ($1)");
rx(String.raw`Live \((Binance|Coinbase)\)`, "En directo ($1)");
rx(String.raw`(\d+)-candle moving average`, "Media móvil de $1 velas");
rx(String.raw`Waiting for (1-minute|5-minute|15-minute|4-hour) candles…`, (m, t) => `Esperando velas de ${{ "1-minute": "1 minuto", "5-minute": "5 minutos", "15-minute": "15 minutos", "4-hour": "4 horas" }[t]}…`);
rx(String.raw`Opened (Long|Short) ×(\d+) at ([\d.,]+) \(fee (${NUM})\)( · \+(\d+) XP)?\.`, (m, s, l, p, f, x, n) => `Abierto ${SIDE_ES(s).toLowerCase()} ×${l} a ${p} (comisión ${f})${x ? ` · +${n} XP` : ""}.`);
rx(String.raw`(🎯 |🛑 )?Closed (Long|Short) ×(\d+) for (${NUM}) \(fee (${NUM})\) · (profit \+|loss −)(${NUM})( · \+(\d+) XP)?\.`,
  (m, w, s, l, g, f, k, r, x, n) => `${w || ""}Cerrado ${SIDE_ES(s).toLowerCase()} ×${l} por ${g} (comisión ${f}) · ${k === "profit +" ? "beneficio +" : "pérdida −"}${r}${x ? ` · +${n} XP` : ""}.`);
rx(String.raw`Position size (${NUM}) · fee (${NUM})(.*)`, (m, a, f, rest) => {
  const r = rest.replace(/ · liquidated at ([\d.,]+) \((\d+)% (drop|rise)\)/, (q, p, n, d) => ` · liquidación a ${p} (${d === "drop" ? "bajada" : "subida"} del ${n}%)`)
    .replace(" · no liquidation", " · sin liquidación").replace(/ · opens at ([\d.,]+)/, " · se abre a $1");
  return `Tamaño de la posición ${a} · comisión ${f}${r}`;
});
rx(String.raw`(?:⏳ )?(Enter a price below|Enter a price above) ([\d.,]+): the position opens when the price (drops|rises) to it\.`,
  (m, a, p, d) => `${/below/.test(a) ? "Escribe un precio por debajo de" : "Escribe un precio por encima de"} ${p}: la posición se abre cuando el precio ${d === "drops" ? "baja" : "sube"} hasta él.`);
rx(String.raw`Limit order placed: (Long|Short) ×(\d+) with (${NUM}) when the price reaches ([\d.,]+)\.`, (m, s, l, a, p) => `Orden límite colocada: ${SIDE_ES(s).toLowerCase()} ×${l} con ${a} cuando el precio llegue a ${p}.`);
rx(String.raw`Limit order cancelled: (${NUM}) back to your money\.`, "Orden límite cancelada: $1 vuelven a tu dinero.");
rx(String.raw`Limit order filled: (\w+) (Long|Short) ×(\d+)`, (m, c, s, l) => `Orden límite ejecutada: ${c} ${SIDE_ES(s).toLowerCase()} ×${l}`);
rx(String.raw`Opened at ([\d.,]+) with (${NUM}) \(fee (${NUM})\)\.`, "Abierta a $1 con $2 (comisión $3).");
rx(String.raw`(Take profit|Stop loss): (\w+) (Long|Short) ×(\d+) closed`, (m, k, c, s, l) => `${k === "Take profit" ? "Toma de beneficios" : "Stop loss"}: ${c} ${SIDE_ES(s).toLowerCase()} ×${l} cerrada`);
rx(String.raw`Closed at ([\d.,]+) for (${NUM}) · (profit \+|loss −)(${NUM})\.`, (m, p, g, k, r) => `Cerrada a ${p} por ${g} · ${k === "profit +" ? "beneficio +" : "pérdida −"}${r}.`);
rx(String.raw`Liquidated: (\w+) (Long|Short) ×(\d+)`, (m, c, s, l) => `Liquidada: ${c} ${SIDE_ES(s).toLowerCase()} ×${l}`);
rx(String.raw`Stop loss must be bigger than the trading fees \(([\d.,]+)%\)\.`, (m, f) => `El stop loss debe ser mayor que las comisiones de trading (${decFix(f)}%).`);
rx(String.raw`entry ([\d.,]+) · put in (${NUM})`, "entrada $1 · pusiste $2");
hrx(String.raw`<span>(?:▲ |▼ )?(?:Long|Short|Largo|Corto) ×\d+<\/span> <b>(\w+)<\/b> · entry ([\d.,]+) · put in (${NUM})`,
  (m) => m.replace(/(Long|Short) ×/, (q, s) => SIDE_ES(s) + " ×").replace(/ · entry ([\d.,]+) · put in /, " · entrada $1 · pusiste "));
rx(String.raw`(\d+) s before: (\d+)`, "$1 s antes: $2");
rx(String.raw`Bought (${NUM}) of Global Freight Co\. shares\.`, "Has comprado $1 en acciones de Global Freight Co.");
rx(String.raw`Sold (${NUM}) of shares \(fee (${NUM})\): \+(${NUM}) to your money\.`, "Has vendido $1 en acciones (comisión $2): +$3 a tu dinero.");
rx(String.raw`Shares need at least (${NUM})\.`, "Las acciones necesitan al menos $1.");
H("A shipping company that lives on <b>your logistics deliveries</b>. Every 10 seconds the share price moves: it compares the contracts your trucks, tankers and planes delivered in the <b>last 20 seconds</b> with the 20 seconds before. More deliveries than before: the price jumps up (+1% for every extra contract). Fewer: it drops (−1% for every missing one). The same number: a small move around +0.1%. A little random noise is added to every move (±0.5%), and one move is at most +8% / −6%. Over time the price rises, about +35% an hour on average; a bigger fleet makes bigger swings to time. Min. 1,000. Selling has the same fee as the ETF cash-out fee. The price doesn't move while the game is closed.",
  "Una naviera que vive de <b>tus entregas logísticas</b>. Cada 10 segundos se mueve el precio de la acción: compara los contratos que tus camiones, petroleros y aviones han entregado en los <b>últimos 20 segundos</b> con los 20 segundos anteriores. Más entregas que antes: el precio sube (+1% por cada contrato de más). Menos: baja (−1% por cada uno que falte). El mismo número: un pequeño movimiento de alrededor de +0,1%. A cada movimiento se le suma un poco de azar (±0,5%), y un movimiento es como mucho de +8% / −6%. Con el tiempo el precio sube, unos +35% por hora de media; una flota más grande da oscilaciones más grandes que aprovechar. Mín. 1.000. Vender tiene la misma comisión que la retirada del ETF. El precio no se mueve con el juego cerrado.");

Object.assign(ES, { "Unlocks with 🚢 Logistics.": "Se desbloquea con 🚢 Logística." });
H("📡 <b>Live trading</b>: <b>⏳ limit orders</b> (open a Long when the price drops to your price, or a Short when it rises to it) and <b>🎯 take profit / 🛑 stop loss</b> on every position.",
  "📡 <b>Trading en vivo</b>: <b>⏳ órdenes límite</b> (abre un largo cuando el precio baja a tu precio, o un corto cuando sube hasta él) y <b>🎯 toma de beneficios / 🛑 stop loss</b> en cada posición.");
H("🚚 New in 📈 Investing: <b>Global Freight Co. shares</b>. The price follows your logistics deliveries: more contracts delivered than in the 20 seconds before, and it goes up; fewer, and it goes down.",
  "🚚 Novedad en 📈 Inversiones: <b>acciones de Global Freight Co.</b> El precio sigue tus entregas logísticas: si entregas más contratos que en los 20 segundos anteriores, sube; si entregas menos, baja.");

/* ===================== ☁️ CLOUD SAVE (account) ===================== */
Object.assign(ES, {
  "G": "G", "Account": "Cuenta", "Cloud save": "Guardado en la nube", "Connecting…": "Conectando…", "Not available": "No disponible",
  "Sign in with Google": "Iniciar sesión con Google", "Sign in": "Iniciar sesión", "Save to the cloud now": "Guardar en la nube ahora",
  "Sign out": "Cerrar sesión", "Save now": "Guardar ahora", "Delete account": "Eliminar cuenta", "Last upload failed": "Falló la última subida", "Google account": "Cuenta de Google",
  "Loading your cloud save…": "Cargando tu partida de la nube…", "Which progress do you want to keep?": "¿Qué progreso quieres conservar?",
  "Your cloud save and this device have different progress.": "Tu partida en la nube y este dispositivo tienen un progreso distinto.",
  "This device": "Este dispositivo",
  "The other one is replaced.": "La otra se sustituye.",
  "Delete your account?": "¿Eliminar tu cuenta?", "Yes, delete my account": "Sí, eliminar mi cuenta",
  "The progress on this device stays (you can keep playing without an account).": "El progreso de este dispositivo se queda (puedes seguir jugando sin cuenta).",
  "The cloud service can't be reached right now.": "Ahora mismo no se puede conectar con la nube.",
  "Signed out. Playing on here as a guest won't change your account's cloud save.": "Sesión cerrada. Si sigues jugando aquí como invitado, tu partida en la nube no cambiará.",
  "Could not delete the account. Try again later.": "No se ha podido eliminar la cuenta. Inténtalo más tarde.",
  "Your account and cloud save were deleted.": "Se han eliminado tu cuenta y tu partida en la nube.",
  "Saved to the cloud.": "Guardado en la nube.", "Cloud save failed. Your progress is still saved on this device.": "Falló el guardado en la nube. Tu progreso sigue guardado en este dispositivo.",
});
rx(String.raw`Saved (\d.+)`, "Guardado: $1");
H("This deletes your account and your <b>cloud save</b> for good.", "Esto elimina tu cuenta y tu <b>partida en la nube</b> para siempre.");
H("☁️ <b>Cloud save</b>: sign in with Google (⚙️ Settings or the main menu) to keep your progress in your account and continue on another device. Playing without an account works as before.",
  "☁️ <b>Guardado en la nube</b>: inicia sesión con Google (⚙️ Ajustes o el menú principal) para guardar tu progreso en tu cuenta y seguir en otro dispositivo. Jugar sin cuenta funciona como antes.");

H("⚠️ <b>Your progress is not being saved</b>: this browser's storage for the game is full. Sign in (👤 Profile) to keep it in the ☁️ cloud. <button>OK</button>",
  "⚠️ <b>Tu progreso no se está guardando</b>: el almacenamiento del navegador para el juego está lleno. Inicia sesión (👤 Perfil) para guardarlo en la ☁️ nube. <button>OK</button>");

Object.assign(ES, {
  "The game is open in another tab": "El juego está abierto en otra pestaña", "Play here": "Jugar aquí",
  "Only one tab can play at a time, so your progress is never overwritten. Play here to move the game to this tab.":
    "Solo una pestaña puede jugar a la vez, así tu progreso nunca se sobrescribe. Pulsa «Jugar aquí» para pasar el juego a esta pestaña.",
  "You opened the game in another tab, so it was paused here. Your progress is saved.": "Has abierto el juego en otra pestaña, así que aquí se ha pausado. Tu progreso está guardado.",
});
H("🗂️ The game now runs in <b>one tab at a time</b>: opening it in a second tab no longer overwrites your progress. Click <b>Play here</b> to move it.",
  "🗂️ El juego ahora funciona en <b>una sola pestaña a la vez</b>: abrirlo en otra pestaña ya no sobrescribe tu progreso. Pulsa <b>Jugar aquí</b> para moverlo.");

Object.assign(ES, {
  "Keep your progress safe": "Protege tu progreso", "Play as guest": "Jugar como invitado", "Don't ask again on this device": "No volver a preguntar en este dispositivo",
  "Sign in with Google to save your progress in the cloud and play on any device.": "Inicia sesión con Google para guardar tu progreso en la nube y jugar en cualquier dispositivo.",
  "As a guest, your progress is saved only in this browser. It can be lost if you clear your browsing data, play in a private window or switch to another device.":
    "Como invitado, tu progreso solo se guarda en este navegador. Puede perderse si borras los datos de navegación, juegas en una ventana privada o cambias de dispositivo.",
  "Playing as a guest: your progress is saved only in this browser. It can be lost if you clear your browsing data, play in a private window or switch to another device.":
    "Jugando como invitado: tu progreso solo se guarda en este navegador. Puede perderse si borras los datos de navegación, juegas en una ventana privada o cambias de dispositivo.",
});
H("👤 You can keep playing as a <b>guest</b> without signing in. The game reminds you that guest progress is only saved in this browser.",
  "👤 Puedes seguir jugando como <b>invitado</b> sin iniciar sesión. El juego te recuerda que el progreso de invitado solo se guarda en este navegador.");

hrx(String.raw`⚠️ You already have \{i\} <b>([^<]+)<\/b>: this recipe gives no reward, only \+1 ([^<]+?) DNA( \(and it's already full\))?\.`,
  (m, a, b, f) => `⚠️ Ya tienes {i} <b>${es(a)}</b>: esta receta no da premio, solo +1 de ADN de ${es(b)}${f ? " (y ya está lleno)" : ""}.`);
hrx(String.raw`⚠️ You already have <b>([^<]+)<\/b>: this recipe gives no reward, only \+1 ([^<]+?) DNA( \(and it's already full\))?\.`,
  (m, a, b, f) => `⚠️ Ya tienes <b>${es(a)}</b>: esta receta no da premio, solo +1 de ADN de ${es(b)}${f ? " (y ya está lleno)" : ""}.`);

H("🚚 <b>Global Freight Co. shares</b>: up moves are now bigger than down moves, so the price rises over time (faster the more you deliver).",
  "🚚 <b>Acciones de Global Freight Co.</b>: ahora las subidas son mayores que las bajadas, así que el precio sube con el tiempo (más rápido cuanto más entregas).");

Object.assign(ES, { "Fix: after signing out, a guest game no longer replaces your account's cloud save when you sign in again (you choose which progress to keep), and signing in always lets you pick a Google account.":
  "Corrección: tras cerrar sesión, una partida de invitado ya no sustituye tu partida en la nube al volver a entrar (eliges qué progreso conservar), y al iniciar sesión siempre puedes elegir la cuenta de Google." });

/* ===================== 🚀 NEBULA STRIKE (mini-game) ===================== */
Object.assign(ES, {
  "Nebula Strike": "Nebula Strike", "Nebula Strike and Rush Hour": "Nebula Strike y Rush Hour", "Nebula Strike, Rush Hour and profiles": "Nebula Strike, Rush Hour y perfiles", "Sparrow": "Sparrow", "Dart": "Dart", "Bulwark": "Bulwark", "Sovereign": "Sovereign",
  "Scrap Belt": "Cinturón de Chatarra", "Hive Nebula": "Nebulosa Colmena", "Crimson Fortress": "Fortaleza Carmesí",
  "Scrap Crab": "Cangrejo Chatarra", "Hive Queen": "Reina de la Colmena", "The Taxman": "El Recaudador",
  "Speed": "Velocidad", "Lives": "Vidas", "Firepower": "Potencia de fuego", "Hangar": "Hangar", "First clear": "Primera victoria",
  "Stardust": "Polvo estelar", "stardust": "polvo estelar", "stardust.": "polvo estelar.", "Flying": "En vuelo", "Fly this ship": "Pilotar esta nave",
  "Balanced starter ship with one steady gun.": "Nave inicial equilibrada con un cañón constante.",
  "Very fast and small, with twin rapid-fire guns, but only 2 lives.": "Muy rápida y pequeña, con dos cañones de tiro rápido, pero solo 2 vidas.",
  "A slow flying fortress with a heavy double cannon and 5 lives.": "Una fortaleza voladora lenta con un cañón doble pesado y 5 vidas.",
  "The legendary golden ship: fast, 4 lives and an energy cannon with side bolts.": "La legendaria nave dorada: rápida, 4 vidas y un cañón de energía con disparos laterales.",
  "Damage": "Daño", "Fire rate": "Cadencia de tiro", "Hull armour": "Blindaje del casco", "Shield recharge": "Recarga del escudo",
  "Shield time": "Duración del escudo", "Special ammo": "Munición especial", "Stardust magnet": "Imán de polvo estelar",
  "normal damage": "daño normal", "normal fire rate": "cadencia normal", "no extra lives": "sin vidas extra", "normal special weapon ammo": "munición especial normal",
  "no magnet": "sin imán", "small pull range": "alcance pequeño", "medium pull range": "alcance medio", "large pull range": "alcance grande",
  "Fly through six sectors of space, shoot everything that moves, defeat the bosses, survive the pirates' graveyard and take on the Scrap King. Lose all your lives and the level starts over from the beginning.":
    "Vuela por seis sectores del espacio, dispara a todo lo que se mueva, derrota a los jefes, sobrevive al cementerio pirata y enfréntate al Rey Chatarra. Si pierdes todas tus vidas, el nivel empieza de nuevo desde el principio.",
  "Move: arrows or WASD · 🛡️ Shield: Shift or K · 🚀 Special weapon: X or L · ⏸️ Pause: P or Esc":
    "Moverse: flechas o WASD · 🛡️ Escudo: Shift o K · 🚀 Arma especial: X o L · ⏸️ Pausa: P o Esc",
  "Phone: drag anywhere on the screen to fly, and tap the buttons for the shield and special weapon.":
    "Móvil: arrastra el dedo por la pantalla para volar y toca los botones del escudo y del arma especial.",
  "Auto-fire (turn it off to shoot by holding Space)": "Disparo automático (desactívalo para disparar manteniendo la barra espaciadora)",
  "Pause": "Pausa", "Special weapon": "Arma especial", "Shield": "Escudo", "WARNING": "¡ATENCIÓN!", "BLOCKED!": "¡BLOQUEADO!", "+1 life": "+1 vida",
  "Homing missiles": "Misiles teledirigidos", "Laser beam": "Rayo láser", "Nova spread": "Abanico nova",
  "Paused": "En pausa", "Resume": "Continuar", "Quit level": "Abandonar el nivel", "If you quit, you keep the stardust you collected.": "Si abandonas, conservas el polvo estelar que has recogido.",
  "Your ship was destroyed": "Tu nave ha sido destruida", "Try again": "Reintentar", "Play again": "Jugar otra vez",
  "Enemies destroyed": "Enemigos destruidos", "Hits blocked": "Golpes bloqueados", "Lives lost": "Vidas perdidas",
  "Cleared": "Superado", "Beat level 1 first": "Supera antes el nivel 1", "Beat level 2 first": "Supera antes el nivel 2", "Beat level 3 first": "Supera antes el nivel 3", "Beat level 3": "Supera el nivel 3",
  "Build the 🚀 Space Mission Center (💰 Income → 🔬 Science)": "Construye el 🚀 Centro de misiones espaciales (💰 Ingresos → 🔬 Ciencia)",
  "Build the 🚀 Space Mission Center (💰 Income → 🔬 Science) first.": "Construye antes el 🚀 Centro de misiones espaciales (💰 Ingresos → 🔬 Ciencia).",
  "Fly a spaceship through 3 levels of enemy waves and defeat a boss at the end of each one.": "Pilota una nave por 3 niveles de oleadas enemigas y derrota a un jefe al final de cada uno.",
  "📱 Turn your phone sideways for a bigger screen.": "📱 Gira el móvil para ver la pantalla más grande.", "Turn your phone sideways for a bigger screen.": "Gira el móvil para ver la pantalla más grande.",
  "Drag anywhere to fly": "Arrastra para volar", "Shield button": "Botón del escudo", "Special weapon button": "Botón del arma especial", "Pause button": "Botón de pausa",
  "Move: arrows or WASD · ⏸️ Pause: P or Esc": "Moverse: flechas o WASD · ⏸️ Pausa: P o Esc", "Q": "Q", "E": "E",
  "Press a key…": "Pulsa una tecla…", "Default keys": "Teclas por defecto", "Right Shift": "Shift derecho", "Right Ctrl": "Ctrl derecho", "Enter": "Intro", "Backspace": "Retroceso", "Caps Lock": "Bloq Mayús",
  "That key is used to move, shoot or pause. Pick another one.": "Esa tecla se usa para moverse, disparar o pausar. Elige otra.",
  "That key is already used for the shield. Pick another one.": "Esa tecla ya se usa para el escudo. Elige otra.",
  "That key is already used for the special weapon. Pick another one.": "Esa tecla ya se usa para el arma especial. Elige otra.",
  "Mine ore": "Mineral de la mina",
  "The top upgrade levels also need 💎 diamonds or 🔴 rubies from your 🏦 vault in the ⛏️ Gold Mine Dig, on every ship. Keep ore after a dig instead of selling it to save up.":
    "Los niveles más altos de las mejoras también necesitan 💎 diamantes o 🔴 rubíes de tu 🏦 cámara en la ⛏️ mina de oro, en todas las naves. Guarda el mineral tras excavar en vez de venderlo para ahorrar.",
  "⛏️ Nebula Strike: the top upgrade levels now also need 💎 diamonds or 🔴 rubies from the Gold Mine Dig vault.":
    "⛏️ Nebula Strike: los niveles más altos de las mejoras ahora también necesitan 💎 diamantes o 🔴 rubíes de la cámara de la mina de oro.",
  "Score": "Puntuación", "New best score!": "¡Nueva mejor puntuación!", "Best score": "Mejor puntuación",
  "⭐ Nebula Strike: every destroyed enemy and boss now gives ⭐ points. Your best score for each level is shown next to its best time.":
    "⭐ Nebula Strike: cada enemigo y jefe destruido da ahora ⭐ puntos. Tu mejor puntuación de cada nivel aparece junto a su mejor tiempo.",
  "Score: every destroyed enemy gives points (100 for small ships, up to 1,000 for big gunships) and each boss gives a big bonus (Scrap Crab 5,000, Hive Queen 10,000, The Taxman 20,000). Your best score for each level is shown in the hangar.":
    "Puntuación: cada enemigo destruido da puntos (100 por las naves pequeñas, hasta 1.000 por las cañoneras grandes) y cada jefe da una gran bonificación (Cangrejo Chatarra 5.000, Reina de la Colmena 10.000, El Recaudador 20.000). Tu mejor puntuación de cada nivel aparece en el hangar.",
  "🪨 Nebula Strike: new hand-painted asteroids in three sizes (bigger ones are tougher and worth more points) and a new look for the spinning blade enemies.":
    "🪨 Nebula Strike: nuevos asteroides pintados a mano en tres tamaños (los grandes son más duros y dan más puntos) y un nuevo aspecto para los enemigos de cuchillas giratorias.",
  "🌌 Nebula Strike: new hand-painted backgrounds for all 3 levels, and each boss now has its own arena (the Scrap Crab's junkyard, the Hive Queen's nest and The Taxman's vault) that fades in when the boss arrives.":
    "🌌 Nebula Strike: nuevos fondos pintados a mano para los 3 niveles, y cada jefe tiene ahora su propia arena (el desguace del Cangrejo Chatarra, el nido de la Reina de la Colmena y la cámara acorazada de El Recaudador) que aparece cuando llega el jefe.",
  "🦀 Nebula Strike: the Scrap Crab has a new look: it now flies on three rocket jets.": "🦀 Nebula Strike: el Cangrejo Chatarra tiene un nuevo aspecto: ahora vuela con tres propulsores.",
  "👾 Nebula Strike: new hand-painted enemies: saucer drones (with their pilots), darters, gun pods, space mines, wasp hunters, swarm bugs, armoured gunships, supply ships and The Taxman's missiles.": "👾 Nebula Strike: nuevos enemigos pintados a mano: platillos (con sus pilotos), dardos, cápsulas cañón, minas espaciales, avispas cazadoras, bichos de enjambre, cañoneras blindadas, naves de suministros y los misiles de El Recaudador.",
  "Pirate's Cove": "Cala Pirata", "Captain Cutlass": "Capitán Sable", "Admiral Dreadmaw": "Almirante Fauces Negras",
  "💀 Very hard": "💀 Muy difícil", "Very hard": "Muy difícil", "and": "y", "Open the loot box": "Abrir el cofre del botín",
  "Common": "Común", "Rare": "Raro", "Epic": "Épico", "Legendary": "Legendario", "Pet": "Mascota", "Prize": "Premio",
  "You found a pet!": "¡Has encontrado una mascota!", "Your new friend now lives on your 💰 Income page. It drinks the ⚡ energy drink and taps the coin for you!": "Tu nuevo amigo ya vive en tu página de 💰 Ingresos. ¡Se bebe la ⚡ bebida energética y pulsa la moneda por ti!",
  "Pirate's bane": "Azote de piratas", "Treasure hunter": "Cazatesoros", "A new friend": "Un nuevo amigo",
  "Beat Admiral Dreadmaw in level 4 of Nebula Strike": "Derrota al Almirante Fauces Negras en el nivel 4 de Nebula Strike",
  "Open 10 pirate loot boxes": "Abre 10 cofres del botín pirata", "Find the pet in a pirate loot box": "Encuentra la mascota en un cofre del botín pirata",
  "Onwards!": "¡Adelante!", "The final boss is waiting further ahead…": "El jefe final te espera más adelante…",
  "Captain Cutlass + Admiral Dreadmaw": "Capitán Sable + Almirante Fauces Negras",
  "A pet that lives on your 💰 Income page (you can only have one; after that its chance goes to Epic)": "Una mascota que vive en tu página de 💰 Ingresos (solo puedes tener una; después, su probabilidad pasa a Épico)",
  "A side-scrolling space shooter. It opens when you build the 🚀 Space Mission Center (🔬 Science) and stays open for good, even after a prestige. Fly your ship through 6 levels of enemy waves; levels 1–4 end with a boss (level 4 has two), in level 5 you must survive for 5 minutes, and level 6 is one big fight against the Scrap King. Beating a level opens the next one. Levels are free to play, but if you lose all your lives, the level starts over from the beginning.":
    "Un matamarcianos de desplazamiento lateral. Se abre al construir el 🚀 Centro de misiones espaciales (🔬 Ciencia) y queda abierto para siempre, incluso tras un prestigio. Pilota tu nave por 6 niveles de oleadas enemigas; los niveles 1–4 terminan con un jefe (el nivel 4 tiene dos), en el nivel 5 debes sobrevivir 5 minutos y el nivel 6 es un gran combate contra el Rey Chatarra. Superar un nivel abre el siguiente. Jugar los niveles es gratis, pero si pierdes todas tus vidas, el nivel empieza de nuevo desde el principio.",
  "Fly a spaceship through 6 levels of enemy waves, defeat the bosses, survive the pirates' graveyard and beat the Scrap King.": "Pilota una nave por 6 niveles de oleadas enemigas, derrota a los jefes, sobrevive al cementerio pirata y vence al Rey Chatarra.",
  "Show on the Income page": "Mostrar en la página de Ingresos", "Name": "Nombre", "🐾 Pet": "🐾 Mascota", "The pet": "La mascota",
  "Best friends": "Mejores amigos", "Pet your pet 100 times": "Acaricia a tu mascota 100 veces", "Paw power": "Poder de patitas", "Let your pet tap the coin 10,000 times": "Deja que tu mascota pulse la moneda 10.000 veces",
  "Skip": "Saltar", "Support the game": "Apoya el juego", "Donate": "Donar", "Maybe later": "Quizás más tarde", "☕ Open Ko-fi": "☕ Abrir Ko-fi", "Open Ko-fi": "Abrir Ko-fi",
  "☕ Support Empire of Coins": "☕ Apoya Empire of Coins", "Support Empire of Coins": "Apoya Empire of Coins", "Thank you for playing! ❤️": "¡Gracias por jugar! ❤️", "Thank you for playing!": "¡Gracias por jugar!", "Support the game on Ko-fi": "Apoya el juego en Ko-fi",
  "Payment is handled securely by Ko-fi with PayPal or Stripe. The game never sees your payment details.": "El pago lo gestiona de forma segura Ko-fi con PayPal o Stripe. El juego nunca ve tus datos de pago.", "Report a bug": "Informar de un error", "🐞 Report a bug": "🐞 Informar de un error",
  "What kind of problem?": "¿Qué tipo de problema?", "What are you playing on?": "¿En qué dispositivo juegas?", "📱 Phone": "📱 Móvil", "📲 Tablet": "📲 Tableta", "💻 PC or laptop": "💻 PC o portátil", "Phone": "Móvil", "Tablet": "Tableta", "PC or laptop": "PC o portátil", "What happened? What did you expect?": "¿Qué ha pasado? ¿Qué esperabas?",
  "Something doesn't work": "Algo no funciona", "Wrong numbers or rewards": "Números o premios incorrectos", "Display or layout problem": "Problema de visualización o de diseño",
  "Translation error": "Error de traducción", "Lost progress": "Progreso perdido", "Other": "Otro",
  "📧 Send by email": "📧 Enviar por correo", "Send by email": "Enviar por correo", "Copy report": "Copiar informe", "Back to settings": "Volver a ajustes",
  "Report copied. Paste it into an email to contact@empireofcoins.com.": "Informe copiado. Pégalo en un correo para contact@empireofcoins.com.", "📋 Copy report": "📋 Copiar informe", "← Back to settings": "← Volver a ajustes",
  "For example: I won the level 4 boss but the loot box didn't open.": "Por ejemplo: gané al jefe del nivel 4 pero el cofre del botín no se abrió.",
  "Attach game details (version, page, browser and screen size). No save data or personal details are included.": "Adjuntar datos del juego (versión, página, navegador y tamaño de pantalla). No se incluyen datos de la partida ni datos personales.",
  "📧 Opening your email app… If nothing opens, use Copy report.": "📧 Abriendo tu aplicación de correo… Si no se abre nada, usa Copiar informe.",
  "📋 Select the text and copy it.": "📋 Selecciona el texto y cópialo.",
  "🐞 <b>Report a bug</b> is now open in ⚙️ Settings: describe the problem and send it by email (or copy the report) to contact@empireofcoins.com.": "🐞 <b>Informar de un error</b> ya está disponible en ⚙️ Ajustes: describe el problema y envíalo por correo (o copia el informe) a contact@empireofcoins.com.", "⚠️ Barrage incoming!": "⚠️ ¡Llega una andanada!", "Barrage incoming!": "¡Llega una andanada!", "Find the gaps!": "¡Busca los huecos!",
  "⚠️ Admiral Dreadmaw is back!": "⚠️ ¡El Almirante Fauces Negras ha vuelto!",
  "💀 Nebula Strike: before his last phase, a damaged Admiral Dreadmaw now sails off screen and sends walls of bullets from the right, the top and the bottom. Use the whole screen and slip through the gaps before he returns!":
    "💀 Nebula Strike: antes de su última fase, el Almirante Fauces Negras, ya dañado, sale de la pantalla y lanza muros de balas desde la derecha, desde arriba y desde abajo. ¡Usa toda la pantalla y cuélate por los huecos antes de que vuelva!", "Pirate chest": "Cofre pirata", "Beat Admiral Dreadmaw first": "Derrota antes al Almirante Fauces Negras", "Buy another": "Comprar otro", "Close": "Cerrar",
  "The same loot box as level 4: 40–180 min of income by rarity or the rare pet.": "El mismo cofre del botín que en el nivel 4: de 40 a 180 min de ingresos según la rareza o la mascota rara.",
  "The same loot box as level 4: 40–180 min of income by rarity.": "El mismo cofre del botín que en el nivel 4: de 40 a 180 min de ingresos según la rareza.",
  "🏴‍☠️ Nebula Strike: after beating Admiral Dreadmaw, you can buy a <b>pirate chest</b> in the hangar for ✨ 10,000 stardust. Same prizes and odds as the level 4 loot box, pet included.":
    "🏴‍☠️ Nebula Strike: tras derrotar al Almirante Fauces Negras, puedes comprar un <b>cofre pirata</b> en el hangar por ✨ 10.000 de polvo estelar. Mismos premios y probabilidades que el cofre del botín del nivel 4, mascota incluida.", "⏩ Skip": "⏩ Saltar",
  "/ WASD": "/ WASD", "Shift / K": "Shift / K", "X / L": "X / L", "P / Esc": "P / Esc", "Move": "Moverse", "Shoot": "Disparar", "Auto-fire on": "Disparo automático", "Space": "Espacio",
  "about 5 min": "unos 5 min", "about 6–7 min": "unos 6–7 min", "about 6 min": "unos 6 min",
  // achievements
  "Scrap metal": "Chatarra", "Hive buster": "Revienta colmenas", "Tax evasion": "Evasión fiscal", "Untouchable": "Intocable", "Perfect timing": "Sincronización perfecta",
  "Space exterminator": "Exterminador espacial", "Veteran pilot": "Piloto veterano", "Full hangar": "Hangar completo", "Fully loaded": "A tope", "Stardust collector": "Coleccionista de polvo estelar",
  "Beat the Scrap Crab in level 1 of Nebula Strike": "Derrota al Cangrejo Chatarra en el nivel 1 de Nebula Strike",
  "Beat the Hive Queen in level 2 of Nebula Strike": "Derrota a la Reina de la Colmena en el nivel 2 de Nebula Strike",
  "Beat The Taxman in level 3 of Nebula Strike": "Derrota a El Recaudador en el nivel 3 de Nebula Strike",
  "Beat a Nebula Strike level without losing a life": "Supera un nivel de Nebula Strike sin perder ninguna vida",
  "Block 50 hits with your shield": "Bloquea 50 golpes con tu escudo", "Destroy 1,000 enemies in Nebula Strike": "Destruye 1.000 enemigos en Nebula Strike",
  "Win 10 Nebula Strike levels": "Gana 10 niveles de Nebula Strike", "Own all 4 Nebula Strike ships": "Ten las 4 naves de Nebula Strike",
  "Max out every upgrade on one ship": "Lleva al máximo todas las mejoras de una nave", "Collect 5,000 stardust": "Recoge 5.000 de polvo estelar",
  // wiki
  "Difficulty": "Dificultad", "Length": "Duración", "Boss": "Jefe", "Later clears": "Siguientes victorias", "Ship": "Nave", "Gun": "Arma", "Free": "Gratis",
  "The income reward uses the same base as the Gold Mine Dig (business income over the last minute).": "El premio en ingresos usa la misma base que la mina de oro (ingresos de negocios del último minuto).",
  "Supply ships": "Naves de suministros",
  "A side-scrolling space shooter. It opens when you build the 🚀 Space Mission Center (🔬 Science) and stays open for good, even after a prestige. Fly your ship through 3 levels of enemy waves; each level ends with a boss. Beating a level opens the next one. Levels are free to play, but if you lose all your lives, the level starts over from the beginning.":
    "Un matamarcianos de desplazamiento lateral. Se abre al construir el 🚀 Centro de misiones espaciales (🔬 Ciencia) y queda abierto para siempre, incluso tras un prestigio. Pilota tu nave por 3 niveles de oleadas enemigas; cada nivel termina con un jefe. Superar un nivel abre el siguiente. Jugar los niveles es gratis, pero si pierdes todas tus vidas, el nivel empieza de nuevo desde el principio.",
  "Move with the arrows or WASD, 🛡️ shield with Shift or K, 🚀 special weapon with X or L, ⏸️ pause with P or Esc. You can change the shield and special weapon keys in the hangar. Auto-fire is on by default (turn it off in the hangar to shoot with Space). 📱 On a phone, drag anywhere on the screen to fly and tap the buttons for the shield and special weapon.":
    "Muévete con las flechas o WASD, 🛡️ escudo con Shift o K, 🚀 arma especial con X o L, ⏸️ pausa con P o Esc. Puedes cambiar las teclas del escudo y del arma especial en el hangar. El disparo automático está activado por defecto (desactívalo en el hangar para disparar con la barra espaciadora). 📱 En el móvil, arrastra el dedo por la pantalla para volar y toca los botones del escudo y del arma especial.",
  "Art Gallery: copy paintings and sell them or keep them · ⛏️ Gold Mine Dig: dig for ore (needs a gold mine) · 🚀 Nebula Strike: space shooter (needs the Space Mission Center)":
    "Galería de arte: copia cuadros y véndelos o guárdalos · ⛏️ Excavación en la mina de oro: excava en busca de mineral (necesita una mina de oro) · 🚀 Nebula Strike: matamarcianos espacial (necesita el Centro de misiones espaciales)",
  "Art Gallery: copy paintings and sell them or keep them · ⛏️ Gold Mine Dig: dig for ore (needs a gold mine) · 🚀 Nebula Strike: space shooter (needs the Space Mission Center) · 🏎️ Rush Hour: car race (needs a Car Repair Shop)":
    "Galería de arte: copia cuadros y véndelos o guárdalos · ⛏️ Excavación en la mina de oro: excava en busca de mineral (necesita una mina de oro) · 🚀 Nebula Strike: matamarcianos espacial (necesita el Centro de misiones espaciales) · 🏎️ Rush Hour: carreras de coches (necesita un taller mecánico)",
});
const shEsName = (n) => ES[n] || n;
H("🛡️ <b>Shield:</b> every 15 sec. It stays up 1.5 sec and blocks the next hit, so time it well. 📦 Shoot the glowing supply ships for special weapons: 🚀 homing missiles, ⚡ laser beam and 💠 nova spread.",
  "🛡️ <b>Escudo:</b> cada 15 s. Dura 1,5 s y bloquea el siguiente golpe, así que actívalo en el momento justo. 📦 Dispara a las naves de suministros brillantes para conseguir armas especiales: 🚀 misiles teledirigidos, ⚡ rayo láser y 💠 abanico nova.");
hrx(String.raw`🛡️ <b>Shield:<\/b> every (\d+) sec\. It stays up ([\d.]+) sec and blocks the next hit, so time it well\. (📦 .+)`, (m, a, b, rest) =>
  `🛡️ <b>Escudo:</b> cada ${a} s. Dura ${b.replace(".", ",")} s y bloquea el siguiente golpe, así que actívalo en el momento justo. 📦 Dispara a las naves de suministros brillantes para conseguir armas especiales: 🚀 misiles teledirigidos, ⚡ rayo láser y 💠 abanico nova.`);
H("Every ship has its own upgrades. They are paid with <span>✨</span> stardust.", "Cada nave tiene sus propias mejoras. Se pagan con <span>✨</span> polvo estelar.");
H("🛡️ <b>Shield:</b> usable every 15 sec. It stays up 1.5 sec and blocks the next hit (a shot, an enemy or a boss beam), then breaks. If nothing hits it in time, it's wasted.",
  "🛡️ <b>Escudo:</b> se puede usar cada 15 s. Dura 1,5 s y bloquea el siguiente golpe (un disparo, un enemigo o el rayo de un jefe); después se rompe. Si nada lo golpea a tiempo, se desperdicia.");
H("📦 <b>Supply ships</b> (glowing capsules) fly by every 20–28 sec. Shoot them for a special weapon or an extra life: 🚀 homing missiles (8 shots), ⚡ laser beam (3 shots, hits everything in a line and erases enemy shots) and 💠 nova spread (6 shots of 9 bullets that go through enemies). Picking up the same weapon adds ammo; a different one replaces it.",
  "📦 Las <b>naves de suministros</b> (cápsulas brillantes) pasan cada 20–28 s. Dispárales para conseguir un arma especial o una vida extra: 🚀 misiles teledirigidos (8 disparos), ⚡ rayo láser (3 disparos; daña todo lo que hay en línea y borra los disparos enemigos) y 💠 abanico nova (6 disparos de 9 balas que atraviesan a los enemigos). Recoger la misma arma añade munición; una distinta la sustituye.");
H("✨ <b>Stardust</b> drops from enemies and bosses and is paid for clearing a level (you keep what you collected even if you lose). It buys ships and upgrades in the 🛸 hangar. Every ship has its own upgrades.",
  "✨ El <b>polvo estelar</b> lo sueltan los enemigos y los jefes, y se paga al superar un nivel (conservas lo recogido aunque pierdas). Con él compras naves y mejoras en el 🛸 hangar. Cada nave tiene sus propias mejoras.");
// upgrade effects ("Now: …" / "Next: …" are handled by the rules in i18n-es-2.js)
rx(String.raw`\+(\d+)% damage( at max)?`, (m, n, x) => `+${n}% de daño${x ? " al máximo" : ""}`);
rx(String.raw`\+(\d+)% fire rate( at max)?`, (m, n, x) => `+${n}% de cadencia${x ? " al máximo" : ""}`);
rx(String.raw`\+(\d) (?:life|lives)( at max)?`, (m, n, x) => `+${n} ${n === "1" ? "vida" : "vidas"}${x ? " al máximo" : ""}`);
rx(String.raw`shield every (\d+) sec( at max)?`, (m, n, x) => `escudo cada ${n} s${x ? " al máximo" : ""}`);
rx(String.raw`shield stays up ([\d.]+) sec( at max)?`, (m, n, x) => `el escudo dura ${n.replace(".", ",")} s${x ? " al máximo" : ""}`);
rx(String.raw`\+(\d+)% special weapon ammo( at max)?`, (m, n, x) => `+${n}% de munición especial${x ? " al máximo" : ""}`);
rx(String.raw`large pull range at max`, "alcance grande al máximo");
// hangar and levels
rx(String.raw`Level (\d): (Scrap Belt|Hive Nebula|Crimson Fortress|Pirate's Cove|Pirates' Lost Treasure|The Boss Graveyard)( · (\d+:\d\d))?`, (m, n, l, c, tm) => `Nivel ${n}: ${shEsName(l)}${tm ? " · " + tm : ""}`);
rx(String.raw`(\d): (Scrap Belt|Hive Nebula|Crimson Fortress|Pirate's Cove|Pirates' Lost Treasure|The Boss Graveyard)`, (m, n, l) => `${n}: ${shEsName(l)}`);
rx(String.raw`Upgrades for the (Sparrow|Dart|Bulwark|Sovereign)`, "Mejoras de la $1");
rx(String.raw`(?:🟢 )?Easy · about 5 min · Boss`, "Fácil · unos 5 min · Jefe");
rx(String.raw`(?:🟠 )?Medium · about 6–7 min · Boss`, "Media · unos 6–7 min · Jefe");
rx(String.raw`(?:🔴 )?Hard · about 6–7 min · Boss`, "Difícil · unos 6–7 min · Jefe");
rx(String.raw`(?:🟠 )?Medium · about 6 min · Boss`, "Media · unos 6 min · Jefe");
rx(String.raw`(?:🔴 )?Hard · about 6 min · Boss`, "Difícil · unos 6 min · Jefe");
Object.assign(ES, { "🟢 Easy": "🟢 Fácil", "🟠 Medium": "🟠 Media", "🔴 Hard": "🔴 Difícil", "Easy": "Fácil", "Medium": "Media", "Hard": "Difícil" });
hrx(String.raw`First clear: 💰 <b>(${NUM})<\/b> \+ <span>✨<\/span> (\d+)`, "Primera victoria: 💰 <b>$1</b> + <span>✨</span> $2");
hrx(String.raw`✅ Cleared(?: · Best time (\d+:\d\d))?(?: · ⭐ Best score ([\d.,]+))?<br>Play again: 💰 (${NUM}) \+ <span>✨<\/span> (\d+)`, (m, tm, sc, a, d) =>
  `✅ Superado${tm ? " · Mejor tiempo " + tm : ""}${sc ? " · ⭐ Mejor puntuación " + sc : ""}<br>Otra vez: 💰 ${a} + <span>✨</span> ${d}`);
hrx(String.raw`First clear: 💰 <b>(${NUM})<\/b> \+ <span>✨<\/span> (\d+)<br>⭐ Best score ([\d.,]+)`, "Primera victoria: 💰 <b>$1</b> + <span>✨</span> $2<br>⭐ Mejor puntuación $3");
rx(String.raw`(?:⭐ )?Best score ([\d.,]+)`, "⭐ Mejor puntuación $1");
rx(String.raw`Cleared · Best time (\d+:\d\d) · ⭐ Best score ([\d.,]+)`, "Superado · Mejor tiempo $1 · ⭐ Mejor puntuación $2");
rx(String.raw`Cleared · Best time (\d+:\d\d)`, "Superado · Mejor tiempo $1");
rx(String.raw`Cleared · ⭐ Best score ([\d.,]+)`, "Superado · ⭐ Mejor puntuación $1");
rx(String.raw`Play again: 💰 (${NUM}) \+`, "Otra vez: 💰 $1 +");
hrx(String.raw`<span>✨<\/span> Stardust: <b>([\d.,]+)<\/b>`, "<span>✨</span> Polvo estelar: <b>$1</b>");
hrx(String.raw`🔒 Beat level (\d) · <span>✨<\/span> ([\d.,]+)`, "🔒 Supera el nivel $1 · <span>✨</span> $2");
hrx(String.raw`Buy · <span>✨<\/span> ([\d.,]+)`, "Comprar · <span>✨</span> $1");
hrx(String.raw`⬆️ Upgrade · <span>✨<\/span> ([\d.,]+)`, "⬆️ Mejorar · <span>✨</span> $1");
rx(String.raw`(\d) \/ (\d) levels cleared · ✨ ([\d.,]+)( · 🚀 level in progress)?`, (m, n, tot, d, p) => `${n} / ${tot} niveles superados · ✨ ${d}${p ? " · 🚀 nivel en curso" : ""}`);
hrx(String.raw`(🏁 )?(\d) \/ (\d) levels cleared · <span>✨<\/span> ([\d.,]+)( · 🚀 level in progress)?`, (m, f, n, tot, d, p) => `${f || ""}${n} / ${tot} niveles superados · <span>✨</span> ${d}${p ? " · 🚀 nivel en curso" : ""}`);
rx(String.raw`Runs: (\d+) · Levels won: (\d+) · Enemies destroyed: ([\d.,]+) · Hits blocked: (\d+) · Stardust earned: ([\d.,]+) · Money earned: (${NUM})`,
  "Partidas: $1 · Niveles ganados: $2 · Enemigos destruidos: $3 · Golpes bloqueados: $4 · Polvo estelar ganado: $5 · Dinero ganado: $6");
rx(String.raw`You bought the (Sparrow|Dart|Bulwark|Sovereign)!`, "¡Has comprado la $1!");
// in game
const shEsBoss = (n) => ({ "Scrap Crab": "el Cangrejo Chatarra", "Hive Queen": "la Reina de la Colmena", "The Taxman": "El Recaudador", "Captain Cutlass": "el Capitán Sable", "Admiral Dreadmaw": "el Almirante Fauces Negras", "Scrap King": "el Rey Chatarra" })[n] || n;
rx(String.raw`(Scrap Crab|Hive Queen|The Taxman|Captain Cutlass|Admiral Dreadmaw|Scrap King) is coming!`, (m, n) => `¡Se acerca ${shEsBoss(n)}!`);
rx(String.raw`(?:⚠️ )?(Scrap Crab|Hive Queen|The Taxman|Captain Cutlass|Admiral Dreadmaw|Scrap King) is back!`, (m, n) => { const a = shEsBoss(n); return `⚠️ ¡${a[0].toUpperCase() + a.slice(1)} ha vuelto!`; });
rx(String.raw`(?:⚠️ )?(Scrap Crab|Hive Queen|The Taxman|Captain Cutlass|Admiral Dreadmaw|Scrap King) is getting angry!`, (m, n) => { const a = shEsBoss(n); return `⚠️ ¡${a[0].toUpperCase() + a.slice(1)} se está enfadando!`; });
rx(String.raw`Level (\d) cleared!`, "¡Nivel $1 superado!");
hrx(String.raw`<b>(Scrap Crab|Hive Queen|The Taxman|Captain Cutlass|Admiral Dreadmaw|Scrap King)<\/b> was defeated in (\d+:\d\d)\.`, (m, n, tm) => `<b>${shEsName(n)}</b> ha sido derrotado en ${tm}.`);
rx(String.raw`was defeated in (\d+:\d\d)\.`, "ha sido derrotado en $1.");
hrx(String.raw`✨ <b>\+([\d.,]+)<\/b> stardust`, "✨ <b>+$1</b> de polvo estelar");
hrx(String.raw`<span>✨<\/span> <b>\+([\d.,]+)<\/b> stardust`, "<span>✨</span> <b>+$1</b> de polvo estelar");
rx(String.raw`First clear! Level (\d) is now open\.`, "¡Primera victoria! El nivel $1 ya está abierto.");
rx(String.raw`First clear! You beat every level!`, "¡Primera victoria! ¡Has superado todos los niveles!");
rx(String.raw`You made it (\d+)% of the way through level (\d)\. The level starts over from the beginning\.`, "Has llegado al $1% del nivel $2. El nivel empieza de nuevo desde el principio.");
hrx(String.raw`<span>✨<\/span> You keep the <b>([\d.,]+)<\/b> stardust you collected\. Spend it on upgrades in the hangar\.`, "<span>✨</span> Conservas los <b>$1</b> de polvo estelar que has recogido. Gástalos en mejoras en el hangar.");
rx(String.raw`(\d+) min of income \+ ✨ (\d+)`, "$1 min de ingresos + ✨ $2");
rx(String.raw`([\d.,]+) \(after level (\d)\)`, "$1 (tras el nivel $2)");
rx(String.raw`(Sparrow|Dart|Bulwark|Sovereign): (Damage|Fire rate|Hull armour|Shield recharge|Shield time|Special ammo|Stardust magnet) level (\d): (.+)!`, (m, s, u, l, e) => {
  const v = esq(e); return `${s}: ${ES[u]} nivel ${l}: ${v == null ? e : v}!`; });
// patch notes
H("🚀 New mini-game: <b>Nebula Strike</b>! A side-scrolling space shooter that opens when you build the 🚀 Space Mission Center. Fight through 3 levels of enemy waves and beat the <b>Scrap Crab</b>, the <b>Hive Queen</b> and <b>The Taxman</b>. Time your 🛡️ shield, grab special weapons from supply ships and collect ✨ stardust to buy 4 ships and their upgrades.",
  "🚀 Nuevo minijuego: ¡<b>Nebula Strike</b>! Un matamarcianos de desplazamiento lateral que se abre al construir el 🚀 Centro de misiones espaciales. Abre paso por 3 niveles de oleadas enemigas y derrota al <b>Cangrejo Chatarra</b>, a la <b>Reina de la Colmena</b> y a <b>El Recaudador</b>. Usa el 🛡️ escudo en el momento justo, consigue armas especiales de las naves de suministros y recoge ✨ polvo estelar para comprar 4 naves y sus mejoras.");
ES["⌨️ Nebula Strike: you can change the keys for the 🛡️ shield and 🚀 special weapon in the hangar."] = "⌨️ Nebula Strike: puedes cambiar las teclas del 🛡️ escudo y del 🚀 arma especial en el hangar.";
ES["🏴‍☠️ Nebula Strike level 4 is much busier: waves come faster, a new one arrives as soon as the screen empties, and space mines and asteroids keep drifting in the whole way to the bosses."] = "🏴‍☠️ El nivel 4 de Nebula Strike está mucho más movido: las oleadas llegan más rápido, aparece una nueva en cuanto la pantalla se vacía, y las minas espaciales y los asteroides no dejan de llegar durante todo el camino hasta los jefes.";
ES["🚀 Nebula Strike: The Taxman and Admiral Dreadmaw are a bit smaller, so you can fly further forward during their fights."] = "🚀 Nebula Strike: El Recaudador y el Almirante Fauces Negras son un poco más pequeños, así que puedes avanzar más durante sus combates.";
ES["🎰 Nebula Strike: opening the pirate loot box is now a spin! A reel of rarity cards races past and slowly stops on your prize. Can't wait? Press ⏩ Skip."] = "🎰 Nebula Strike: ¡abrir el cofre del botín pirata ahora es una tirada! Una tira de cartas de rareza pasa a toda velocidad y se detiene poco a poco en tu premio. ¿No puedes esperar? Pulsa ⏩ Saltar.";
H("🏴‍☠️ Nebula Strike level 4: two new pirate enemies! <b>Cannon Skiffs</b> come in pairs and lob arcing cannonballs from above and below, and <b>Grapple Raiders</b> throw a hook on a chain: if it catches you, you lose a life and get pulled in and slowed. Block it with your 🛡️ shield or shoot the hook to break it.",
  "🏴‍☠️ Nebula Strike nivel 4: ¡dos enemigos piratas nuevos! Las <b>lanchas cañoneras</b> llegan en parejas y lanzan balas de cañón en arco desde arriba y desde abajo, y los <b>asaltantes con garfio</b> lanzan un garfio con cadena: si te atrapa, pierdes una vida y te arrastra y te frena. Bloquéalo con tu 🛡️ escudo o dispara al garfio para romperlo.");
H("🐾 <b>The pet is here!</b> Find it in the pirate loot box (5%) and it moves into your 💰 Income page: it drinks the ⚡ energy drink for you, taps the coin 10 times per second while it lasts, sleeps during the cooldown and loves being petted. Rename or hide it in ⚙️ Settings. 2 new achievements: 💖 Best friends and 🐾 Paw power.",
  "🐾 <b>¡Llega la mascota!</b> Encuéntrala en el cofre del botín pirata (5%) y se mudará a tu página de 💰 Ingresos: se bebe la ⚡ bebida energética por ti, pulsa la moneda 10 veces por segundo mientras dura, duerme durante la recarga y le encanta que la acaricien. Cámbiale el nombre u ocúltala en ⚙️ Ajustes. 2 logros nuevos: 💖 Mejores amigos y 🐾 Poder de patitas.");
H("🐾 <b>The pet</b> (5% from the pirate loot box, only one): it lives on your 💰 Income page next to the coin. When the ⚡ energy drink is ready it drinks it for you (it pays the normal price), then taps the coin at the max speed of 10 clicks per second while the drink lasts (its taps count as clicks, also for achievements, and share the 10-per-second limit with your own clicks). During the drink's cooldown it sleeps and wakes up 10 seconds before the next one. It only works while the Income page is on screen. Click it to pet it; hide it or rename it in ⚙️ Settings.",
  "🐾 <b>La mascota</b> (5% en el cofre del botín pirata, solo una): vive en tu página de 💰 Ingresos junto a la moneda. Cuando la ⚡ bebida energética está lista, se la bebe por ti (paga el precio normal) y pulsa la moneda a la velocidad máxima de 10 clics por segundo mientras dura (sus pulsaciones cuentan como clics, también para los logros, y comparten el límite de 10 por segundo con tus propios clics). Durante la recarga de la bebida duerme y se despierta 10 segundos antes de la siguiente. Solo funciona mientras la página de Ingresos está en pantalla. Haz clic en ella para acariciarla; ocúltala o cámbiale el nombre en ⚙️ Ajustes.");
H("🏴‍☠️ Nebula Strike: new <b>level 4: Pirate's Cove</b> (very hard, opens after level 3). Two bosses: <b>Captain Cutlass</b> after 2 minutes, then 2 more minutes of waves and the final boss <b>Admiral Dreadmaw</b> in his treasure cave. Every clear opens a <b>pirate loot box</b>: 40–180 minutes of income by rarity (Common, Rare, Epic, Legendary), or a rare pet!",
  "🏴‍☠️ Nebula Strike: nuevo <b>nivel 4: Cala Pirata</b> (muy difícil, se abre tras el nivel 3). Dos jefes: el <b>Capitán Sable</b> a los 2 minutos, luego 2 minutos más de oleadas y el jefe final, el <b>Almirante Fauces Negras</b>, en su cueva del tesoro. Cada victoria abre un <b>cofre del botín pirata</b>: de 40 a 180 minutos de ingresos según la rareza (Común, Raro, Épico, Legendario) ¡o una mascota rara!");
ES["🏆 3 new Nebula Strike achievements: 🏴‍☠️ Pirate's bane, 💰 Treasure hunter and 🐾 A new friend."] = "🏆 3 logros nuevos de Nebula Strike: 🏴‍☠️ Azote de piratas, 💰 Cazatesoros y 🐾 Un nuevo amigo.";
H("🤖 Nebula Strike: two new enemies! <b>Junk Bots</b> (from level 1) charge straight at you when they line up with your ship, and <b>Laser Sentinels</b> (from level 2) park on the right and fire a beam across the screen after a red warning line. Dodge it or block it with your 🛡️ shield.", "🤖 Nebula Strike: ¡dos enemigos nuevos! Los <b>robots chatarra</b> (desde el nivel 1) cargan en línea recta contra ti cuando se alinean con tu nave, y los <b>centinelas láser</b> (desde el nivel 2) se colocan a la derecha y disparan un rayo de lado a lado de la pantalla tras una línea roja de aviso. Esquívalo o bloquéalo con tu 🛡️ escudo.");
H("🚀 Nebula Strike: the pause screen now shows the controls, and the 💠 nova spread is stronger (a tighter fan of bullets that go through enemies).", "🚀 Nebula Strike: la pantalla de pausa ahora muestra los controles y el 💠 abanico nova es más fuerte (un abanico más cerrado de balas que atraviesan a los enemigos).");
H("🏆 New <b>🚀 Nebula Strike</b> achievements section: 10 achievements.", "🏆 Nueva sección de logros <b>🚀 Nebula Strike</b>: 10 logros.");

hrx(String.raw`⛏️ The top levels also need 💎 diamonds or 🔴 rubies from your 🏦 vault in the Gold Mine Dig \(keep ore after a run instead of selling it\)\. You have (.+)`,
  "⛏️ Los niveles más altos también necesitan 💎 diamantes o 🔴 rubíes de tu 🏦 cámara de la mina de oro (guarda el mineral tras una excavación en vez de venderlo). Tienes $1");
rx(String.raw`Lv (\d): ((?:💎|🔴) \d+)( · Lv (\d): ((?:💎|🔴) \d+))?`, (m, a, b, c, d, e) => `Nv ${a}: ${b}${c ? ` · Nv ${d}: ${e}` : ""}`);
rx(String.raw`(?:💀 )?Very hard · about 5 min · Bosses`, "Muy difícil · unos 5 min · Jefes");
hrx(String.raw`💀 Very hard · about 5 min · Bosses: <b>Captain Cutlass<\/b> and <b>Admiral Dreadmaw<\/b>`, "💀 Muy difícil · unos 5 min · Jefes: <b>Capitán Sable</b> y <b>Almirante Fauces Negras</b>");
hrx(String.raw`🏴‍☠️ Every clear: a <b>pirate loot box<\/b> \(40–180 min of income( or a rare pet)?\) \+ <span>✨<\/span> (\d+)(<br>✅ Cleared(?: · Best time (\d+:\d\d))?)?(?:(?: · |<br>)⭐ Best score ([\d.,]+))?`,
  (m, pet, d, cl, tm, sc) => `🏴‍☠️ Cada victoria: un <b>cofre del botín pirata</b> (40–180 min de ingresos${pet ? " o una mascota rara" : ""}) + <span>✨</span> ${d}${cl ? `<br>✅ Superado${tm ? " · Mejor tiempo " + tm : ""}` : ""}${sc ? `${cl ? " · " : "<br>"}⭐ Mejor puntuación ${sc}` : ""}`);
H("<b>You found a pet!</b><br>Your new friend now lives on your 💰 Income page. It drinks the ⚡ energy drink and taps the coin for you!", "<b>¡Has encontrado una mascota!</b><br>Tu nuevo amigo ya vive en tu página de 💰 Ingresos. ¡Se bebe la ⚡ bebida energética y pulsa la moneda por ti!");
H("🏴‍☠️ <b>Pirate loot box</b> (levels 4 and 5, every clear): after Captain Cutlass, the waves continue for about 2 more minutes before Admiral Dreadmaw. Beat him to open a loot box (after your first win you can also buy one in the hangar for ✨ 10,000 stardust):",
  "🏴‍☠️ <b>Cofre del botín pirata</b> (niveles 4 y 5, en cada victoria): tras el Capitán Sable, las oleadas siguen unos 2 minutos más antes del Almirante Fauces Negras. Derrótalo para abrir un cofre del botín (tras tu primera victoria también puedes comprar uno en el hangar por ✨ 10.000 de polvo estelar):");
rx(String.raw`Loot box \+ ✨ (\d+)`, "Cofre del botín + ✨ $1");
rx(String.raw`(\d+)–(\d+) min of income`, "$1–$2 min de ingresos");
rx(String.raw`(\d+) min of income`, "$1 min de ingresos");
hrx(String.raw`🏴‍☠️ Buy another · <span>✨<\/span> ([\d.,]+)`, "🏴‍☠️ Comprar otro · <span>✨</span> $1");
/* ===================== 🔞 age and entertainment notice ===================== */
Object.assign(ES, {
  "Before you play": "Antes de jugar", "Al continuar, confirmas que": "Al continuar, confirmas que", "By continuing, you confirm that:": "Al continuar, confirmas que:",
  "I have read and agree to the above.": "He leído y acepto lo anterior.",
  "I have read and agree to the above and to the Terms of Use.": "He leído y acepto lo anterior y las Condiciones de uso.",
  "Please also read our Terms of Use and Privacy Policy:": "Lee también nuestras Condiciones de uso y nuestra Política de privacidad:",
  "Lee también nuestras Condiciones de uso y nuestra Política de privacidad": "Lee también nuestras Condiciones de uso y nuestra Política de privacidad",
  "📄 Terms of Use": "📄 Condiciones de uso", "🔒 Privacy Policy": "🔒 Política de privacidad", "Terms of Use": "Condiciones de uso", "Privacy Policy": "Política de privacidad",
  "results in the game do not indicate future results in real gambling or on real financial markets, and nothing in the game constitutes financial or investment advice.":
    "los resultados en el juego no indican resultados futuros en juegos de azar reales ni en los mercados financieros reales, y nada de lo que aparece en el juego constituye asesoramiento financiero o de inversión.", "I confirm, continue": "Lo confirmo, continuar", "I am under 18": "Soy menor de 18 años",
  "We are sorry, but Empire of Coins is only available to players aged 18 and over.": "Lo sentimos, pero Empire of Coins solo está disponible para jugadores mayores de 18 años.",
  "If gambling is causing problems for you or someone close to you, please contact a support service in your country.": "Si el juego te está causando problemas a ti o a alguien cercano, ponte en contacto con un servicio de ayuda de tu país.",
});
H("<b>Empire of Coins</b> is intended for adults. It contains <b>simulated gambling</b> (casino games such as roulette, blackjack, poker and slot-style games) and <b>simulated investing</b> (shares, real estate, precious metals and cryptocurrency trading).",
  "<b>Empire of Coins</b> está destinado a personas adultas. Contiene <b>juegos de azar simulados</b> (juegos de casino como la ruleta, el blackjack, el póquer y juegos de tipo tragaperras) e <b>inversiones simuladas</b> (acciones, inmuebles, metales preciosos y compraventa de criptomonedas).");
H("you are at least <b>18 years old</b>, or of the age of majority in your country of residence if that is higher;",
  "tienes al menos <b>18 años</b>, o la mayoría de edad de tu país de residencia si esta es superior;");
H("you understand that this game is provided <b>solely for entertainment purposes</b>;",
  "entiendes que este juego se ofrece <b>únicamente con fines de entretenimiento</b>;");
H("all coins, winnings, investments and other items in the game are <b>virtual</b>. They have <b>no monetary value</b>, cannot be purchased with real money, and cannot be exchanged, withdrawn or redeemed for real money, goods or services of any kind;",
  "todas las monedas, ganancias, inversiones y demás elementos del juego son <b>virtuales</b>. <b>No tienen valor monetario</b>, no pueden comprarse con dinero real y no pueden canjearse, retirarse ni cambiarse por dinero real, bienes ni servicios de ningún tipo;");
H("the game does <b>not</b> offer real-money gambling or real investing. Market prices shown in the game may be based on real market data, but every trade is simulated;",
  "el juego <b>no</b> ofrece juegos de azar con dinero real ni inversiones reales. Los precios de mercado que se muestran en el juego pueden basarse en datos reales del mercado, pero todas las operaciones son simuladas;");
H("results in the game do not indicate future results in real gambling or on real financial markets, and nothing in the game constitutes financial or investment advice.",
  "los resultados en el juego no indican resultados futuros en juegos de azar reales ni en los mercados financieros reales, y nada de lo que aparece en el juego constituye asesoramiento financiero o de inversión.");
hrx(String.raw`Tell us what went wrong\. Your report goes to <b>([^<]+)<\/b>\.`, "Cuéntanos qué ha fallado. Tu informe se envía a <b>$1</b>.");
hrx(String.raw`No email app\? Press <b>Copy report<\/b> and send it from your email to <b>([^<]+)<\/b>\.`, "¿No tienes aplicación de correo? Pulsa <b>Copiar informe</b> y envíalo desde tu correo a <b>$1</b>.");
rx(String.raw`📋 Report copied\. Paste it into an email to (\S+)\.`, "📋 Informe copiado. Pégalo en un correo para $1.");
H("Empire of Coins is made by one developer and is <b>free to play, with no ads and nothing to buy</b>. If you enjoy it, you can support its development with a small donation on Ko-fi.",
  "Empire of Coins lo crea un único desarrollador y es <b>gratis, sin anuncios y sin nada que comprar</b>. Si te gusta, puedes apoyar su desarrollo con una pequeña donación en Ko-fi.");
H("Donations are completely <b>voluntary</b> and go to the developer.", "Las donaciones son totalmente <b>voluntarias</b> y van al desarrollador.");
H("They <b>don't give anything in the game</b>: no coins, chips or items. Every player stays on equal terms.", "<b>No dan nada en el juego</b>: ni monedas, ni fichas, ni objetos. Todos los jugadores siguen en igualdad de condiciones.");
H("☕ You can now support Empire of Coins on Ko-fi: press <b>Donate</b> on the main menu or ⚙️ Settings → Support the game. Donations are completely voluntary and don't give anything in the game, so every player stays on equal terms. Thank you!",
  "☕ Ya puedes apoyar Empire of Coins en Ko-fi: pulsa <b>Donar</b> en el menú principal o ⚙️ Ajustes → Apoya el juego. Las donaciones son totalmente voluntarias y no dan nada en el juego, así que todos los jugadores siguen en igualdad de condiciones. ¡Gracias!");
hrx(String.raw`(<b>(?:[^<]|<img[^>]*>)*?)(\d+) vehicles here<\/b>`, "$1$2 vehículos aquí</b>");
rx(String.raw`… and (\d+) more`, "… y $1 más");
rx(String.raw`(\d+) vehicles here`, "$1 vehículos aquí");
rx(String.raw`(\d+)% · ([\dh :m]+) left`, "$1% · quedan $2");
/* 🗺️ Nebula Strike level 5 */
Object.assign(ES, { "Survivor of the graveyard": "Superviviente del cementerio", "Survive 5 minutes in level 5 of Nebula Strike": "Sobrevive 5 minutos en el nivel 5 de Nebula Strike",
  "🏆 New Nebula Strike achievement: 🗺️ Survivor of the graveyard.": "🏆 Nuevo logro de Nebula Strike: 🗺️ Superviviente del cementerio." });
H("🗺️ New Nebula Strike level 5: <b>Pirates' Lost Treasure</b>! Opens after you beat level 4. There's no boss: survive for 5 minutes as the pirates' graveyard gets busier and busier. Watch out for 🦈 sea sharks, powder monkeys with big cannonballs and skull asteroids, and fly around the cursed rocks and broken masts: they can't be destroyed. Survive to win a pirate loot box.",
  "🗺️ ¡Nuevo nivel 5 de Nebula Strike: <b>El tesoro perdido de los piratas</b>! Se abre al superar el nivel 4. No hay jefe: sobrevive 5 minutos mientras el cementerio pirata se llena cada vez más. Cuidado con los 🦈 tiburones espaciales, los monos de pólvora con sus grandes balas de cañón y los asteroides calavera, y esquiva las rocas malditas y los mástiles rotos: no se pueden destruir. Sobrevive para ganar un cofre del botín pirata.");
Object.assign(ES, { "Pirates' Lost Treasure": "El tesoro perdido de los piratas", "💀 Very hard": "💀 Muy difícil", "5 min": "5 min",
  "Survive for 5 minutes!": "¡Sobrevive 5 minutos!", "🏴‍☠️ You survived!": "🏴‍☠️ ¡Has sobrevivido!", "The treasure is yours!": "¡El tesoro es tuyo!",
  "None (survive 5 min)": "Ninguno (sobrevive 5 min)", "You survived!": "¡Has sobrevivido!", "Beat level 4 first": "Supera antes el nivel 4", "survive!": "¡sobrevive!", "You survived": "Has sobrevivido", "in the pirates' graveyard!": "en el cementerio pirata!", "Cleared · ⭐ Best score": "Superado · ⭐ Mejor puntuación", "✅ Cleared": "✅ Superado" });
H("No boss: <b>survive!</b>", "Sin jefe: <b>¡sobrevive!</b>");
hrx(String.raw`You survived <b>(\d+:\d+)<\/b> in the pirates' graveyard!`, "¡Has sobrevivido <b>$1</b> en el cementerio pirata!");
hrx(String.raw`💀 Very hard · 5 min · No boss: <b>survive!<\/b>`, "💀 Muy difícil · 5 min · Sin jefe: <b>¡sobrevive!</b>");
rx(String.raw`(?:💀 )?Very hard · 5 min · No boss`, "Muy difícil · 5 min · Sin jefe");
H("🗺️ <b>Level 5: Pirates' Lost Treasure</b> has no boss: survive for 5 minutes while it keeps getting busier. Watch out for 🦈 sea sharks, powder monkeys with big cannonballs, and cursed rocks and broken masts that can't be destroyed (your shots bounce off them, so fly around them). Survive to win the same pirate loot box.",
  "🗺️ <b>Nivel 5: El tesoro perdido de los piratas</b> no tiene jefe: sobrevive 5 minutos mientras la acción no deja de crecer. Cuidado con los 🦈 tiburones espaciales, los monos de pólvora con sus grandes balas de cañón y las rocas malditas y mástiles rotos que no se pueden destruir (tus disparos rebotan en ellos, así que esquívalos). Sobrevive para ganar el mismo cofre del botín pirata.");

/* 🌌 Space logistics (js/34-space.js) */
const SP_ES_NAME = { "Kragg": "Kragg", "Aurumites": "Aurumitas", "Glimmerkin": "Glimmerkin", "Vynari": "Vynari", "Lumerians": "Lumerianos", "Void Corsairs": "Corsarios del Vacío", "Oracles of Vael": "Oráculos de Vael", "Cogitarium": "Cogitarium", "First Ones": "Primeros", "Nyxari": "Nyxari" };
const SP_ES_GOOD = { "Star Crystals": "Cristales estelares", "Void Gold": "Oro del vacío", "Nebula Cores": "Núcleos de nebulosa", "Living Silk": "Seda viva", "Echo Pearls": "Perlas de eco", "Pirate Charts": "Cartas piratas", "Time Shards": "Fragmentos del tiempo", "Nano Parts": "Nanopiezas", "Ancient Relics": "Reliquias antiguas", "Aegis Plating": "Blindaje Égida", "Exotic Matter": "Materia exótica" };
const SP_ES_LV = { "Unknown": "Desconocida", "Contacted": "Contactada", "Acquainted": "Conocida", "Friendly": "Amistosa", "Trusted": "De confianza", "Allies": "Aliada" };
const SP_ES_TITLE = { "Rock-eaters": "Comerrocas", "Bankers": "Banqueros", "Star-chasers": "Cazaestrellas", "Bio-collectors": "Biocoleccionistas", "Art lovers": "Amantes del arte", "Space pirates": "Piratas espaciales", "Mystics": "Místicos", "Machines": "Máquinas", "Ancients": "Ancestrales", "Rift Wardens": "Guardianes de la Grieta" };
const spN = (n) => SP_ES_NAME[n] || n, spG = (g) => SP_ES_GOOD[g] || g, spL = (l) => SP_ES_LV[l] || l;
const SP_RX_NAME = Object.keys(SP_ES_NAME).join("|"), SP_RX_GOOD = Object.keys(SP_ES_GOOD).join("|"), SP_RX_LV = Object.keys(SP_ES_LV).join("|");
Object.assign(ES, SP_ES_NAME, SP_ES_GOOD, SP_ES_LV, SP_ES_TITLE, {
  "Earth": "Tierra", "Space": "Espacio", "Star map": "Mapa estelar", "Home": "Hogar", "Solar System": "Sistema Solar", "Out of range": "Fuera de alcance",
  "Unknown signal": "Señal desconocida", "Uncharted": "Sin cartografiar", "Explore": "Explorar", "Alien goods": "Bienes alienígenas",
  "Coming soon: trade routes, selling alien goods, and trading them with other races.": "Próximamente: rutas comerciales, venta de bienes alienígenas e intercambio con otras razas.",
  "Favourite": "Favorito", "Also likes": "También le gusta", "Their request": "Su petición", "They send back": "Te devuelven", "Distance": "Distancia",
  "A hidden building": "Un edificio oculto", "ship": "nave", "ships": "naves", "Ships": "Naves", "busy": "ocupadas", "Races met": "Razas conocidas",
  "Gifts delivered": "Regalos entregados", "Ships in flight": "Naves en vuelo", "Send gift": "Enviar regalo", "Ask for something else": "Pedir otra cosa",
  "Send": "Enviar", "Money": "Dinero", "Ore": "Mineral", "Paintings": "Cuadros", "DNA samples": "Muestras de ADN", "Stardust": "Polvo estelar",
  "Home: the Solar System": "Hogar: el Sistema Solar", "Uncharted system": "Sistema sin cartografiar", "Pick for me": "Elige por mí",
  "Your spaceport. Pick a system on the map to explore it or send gifts. Ships keep flying while the game is closed.": "Tu puerto espacial. Elige un sistema en el mapa para explorarlo o enviar regalos. Las naves siguen volando con el juego cerrado.",
  "Nothing yet. Races send their goods back with your ships.": "Nada todavía. Las razas devuelven sus bienes con tus naves.",
  "Samples refill over time in the Gene Splicer.": "Las muestras se recargan con el tiempo en el Empalmador genético.",
  "Paintings you give away leave your collection (they count as sold for 🏆 achievements).": "Los cuadros que regalas salen de tu colección (cuentan como vendidos para los 🏆 logros).",
  "Explore the galaxy, meet alien races and trade with them.": "Explora la galaxia, conoce razas alienígenas y comercia con ellas.",
  "You have no ships right now. Build the 🚀 Space Mission Center (💰 Income → 🔬 Science) to get your first one back.": "Ahora mismo no tienes naves. Construye el 🚀 Centro de Misiones Espaciales (💰 Ingresos → 🔬 Ciencia) para recuperar la primera.",
  "All your ships are busy.": "Todas tus naves están ocupadas.", "You don't have enough for this gift yet.": "Todavía no tienes suficiente para este regalo.",
  "Something you haven't discovered yet": "Algo que aún no has descubierto", "The gift couldn't be sent.": "No se ha podido enviar el regalo.",
  "Race": "Raza", "Lives": "Vive", "Sends back": "Devuelve", "Each way": "Cada trayecto", "Friendship": "Amistad", "Needed": "Necesario",
  // 🏆
  "First contact": "Primer contacto", "Meet your first alien race": "Conoce tu primera raza alienígena", "Star cartographer": "Cartógrafo estelar",
  "Meet 6 alien races": "Conoce 6 razas alienígenas", "Friends among the stars": "Amigos entre las estrellas", "Become Friendly with an alien race": "Logra una amistad Amistosa con una raza alienígena",
  "Interstellar alliance": "Alianza interestelar", "Become Allies with an alien race": "Hazte Aliado de una raza alienígena", "Generous empire": "Imperio generoso",
  "Deliver 50 gifts to alien races": "Entrega 50 regalos a razas alienígenas",
  // bios
  "Huge, slow stone beings who chew asteroids for breakfast. They respect heavy, honest gifts.": "Enormes y lentos seres de piedra que mastican asteroides para desayunar. Respetan los regalos pesados y sinceros.",
  "Polite, gold-plated traders who count everything twice. Coins are the only language they fully trust.": "Comerciantes educados y bañados en oro que lo cuentan todo dos veces. Las monedas son el único idioma en el que confían del todo.",
  "Tiny shimmering beings who ride the solar winds and collect starlight in jars.": "Diminutos seres relucientes que cabalgan los vientos solares y guardan luz de estrellas en tarros.",
  "One giant jungle mind that wants to collect every form of life in the galaxy.": "Una gigantesca mente selvática que quiere coleccionar todas las formas de vida de la galaxia.",
  "Dreamy artists who see colours we can't imagine. They would trade a moon for a good painting.": "Artistas soñadores que ven colores que no podemos imaginar. Cambiarían una luna por un buen cuadro.",
  "A rowdy pirate clan from a cursed red star. Pay them well and they might even call you friend.": "Un clan pirata alborotador de una estrella roja maldita. Págales bien y puede que hasta te llamen amigo.",
  "The second Logistics page. It opens when you build the 🚀 Space Mission Center: a star map with our Solar System in the middle and alien systems all around it.":
    "La segunda página de Logística. Se abre al construir el 🚀 Centro de Misiones Espaciales: un mapa estelar con nuestro Sistema Solar en el centro y sistemas alienígenas a su alrededor.",
  "A prestige never resets the races, your friendship or your goods. Ships come from your buildings, so you get them back as you rebuild them (or keep them with Tycoon's Legacy).":
    "Un prestigio nunca reinicia las razas, tu amistad ni tus bienes. Las naves vienen de tus edificios, así que las recuperas al reconstruirlos (o las conservas con el Legado del magnate).",
  "🏆 New <b>🪐 Space</b> achievements section: 5 achievements.": "🏆 Nueva sección de logros <b>🪐 Espacio</b>: 5 logros.",
  "Space": "Espacio",
});
const spWord = (n, one, many) => plural(n, one, many);
hrx(String.raw`(${SP_RX_NAME})<small>(\S+) (${SP_RX_LV})<\/small>`, (m, n, ic, l) => `${spN(n)}<small>${ic} ${spL(l)}</small>`);
hrx(String.raw`Unknown signal<small>❓ Explore<\/small>`, "Señal desconocida<small>❓ Explorar</small>");
hrx(String.raw`Home<small>🌍 Solar System<\/small>`, "Hogar<small>🌍 Sistema Solar</small>");
rx(String.raw`(\d+) of (\d+) ships? free`, (m, a, b) => `${a} de ${b} ${plural(b, "nave libre", "naves libres")}`);
hrx(String.raw`(\S+) <b>(\d+)<\/b> (${SP_RX_GOOD})`, (m, e, n, g) => `${e} <b>${n}</b> ${spG(g)}`);
hrx(String.raw`(${SP_RX_NAME}) <span>· (.+)<\/span>`, (m, n, tl) => `${spN(n)} <span>· ${SP_ES_TITLE[tl] || tl}</span>`);
hrx(String.raw`❤️ <b>Favourite:<\/b> (.+) <span>\(\+(\d+) friendship\)<\/span>`, (m, k, n) => `❤️ <b>Favorito:</b> ${ES[k.replace(/^\S+ /, "")] ? k.replace(/ .+$/, "") + " " + ES[k.replace(/^\S+ /, "")] : k} <span>(+${n} de amistad)</span>`);
hrx(String.raw`👍 <b>Also likes:<\/b> (.+) <span>\(\+(\d+)\)<\/span>`, (m, k, n) => `👍 <b>También le gusta:</b> ${ES[k.replace(/^\S+ /, "")] ? k.replace(/ .+$/, "") + " " + ES[k.replace(/^\S+ /, "")] : k} <span>(+${n})</span>`);
hrx(String.raw`📦 <b>They send back:<\/b> (\S+) (${SP_RX_GOOD}) <span>\((\d+) per gift, more when you level up\)<\/span>`, (m, e, g, n) => `📦 <b>Te devuelven:</b> ${e} ${spG(g)} <span>(${n} por regalo, más al subir de nivel)</span>`);
hrx(String.raw`🛣️ <b>Distance:<\/b> (\d+) min each way`, "🛣️ <b>Distancia:</b> $1 min por trayecto");
rx(String.raw`(\d+) min each way`, "$1 min por trayecto");
rx(String.raw`\((\d+) per gift, more when you level up\)`, "($1 por regalo, más al subir de nivel)");
hrx(String.raw`🔒 A hidden building: <b>\+(\d+)<\/b> ships?`, (m, n) => `🔒 Un edificio oculto: <b>+${n}</b> ${plural(n, "nave", "naves")}`);
hrx(String.raw`(✅|🔒) (.+): <b>\+(\d+)<\/b> ships?`, (m, ok, b, n) => `${ok} ${ES[b.replace(/^\S+ /, "")] ? b.replace(/ .+$/, "") + " " + ES[b.replace(/^\S+ /, "")] : b}: <b>+${n}</b> ${plural(n, "nave", "naves")}`);
hrx(String.raw`🚀 Ships: <b>(\d+) \/ (\d+)<\/b> busy`, "🚀 Naves: <b>$1 / $2</b> ocupadas");
hrx(String.raw`👽 Races met: <b>(\d+) \/ (\d+)<\/b>`, "👽 Razas conocidas: <b>$1 / $2</b>");
hrx(String.raw`(🎁 |\{i\})Gifts delivered: <b>(\d+)<\/b>`, "$1Regalos entregados: <b>$2</b>");
hrx(String.raw`(\+\d+) friendship( \(their favourite!\))? · a new request in <span>(.+)<\/span>`, (m, n, f, c) => `${n} de amistad${f ? " (¡su favorito!)" : ""} · nueva petición en <span>${c}</span>`);
rx(String.raw`([\d.,]+) \/ ([\d.,]+) friendship to (${SP_RX_LV})`, (m, a, b, l) => `${a} / ${b} de amistad para ${spL(l)}`);
rx(String.raw`([\d.,]+) friendship · best friends!`, "$1 de amistad · ¡mejores amigos!");
hrx(String.raw`<b>📜 Their request:<\/b> (.+)`, (m, r) => `<b>📜 Su petición:</b> ${spReqEs(r)}`);
hrx(String.raw`Send (.+)\?`, (m, r) => `¿Enviar ${spReqEs(r)}?`);
function spReqEs(r) {
  return r.replace(/<b>(\d+)<\/b> DNA samples \(you choose which\)/, "<b>$1</b> muestras de ADN (tú eliges cuáles)")
    .replace(/<b>(\d+)<\/b> paintings \(you choose which\)/, "<b>$1</b> cuadros (tú eliges cuáles)")
    .replace(/<b>([\d.,]+)<\/b> (stardust|polvo estelar)/, "<b>$1</b> de polvo estelar")
    .replace(/<b>(\d+)<\/b> ([A-Za-zíáéóú]+)/g, (m, n, o) => `<b>${n}</b> ${ES[o] || o}`);
}
hrx(String.raw`\{i\}(\{i\}Gift for the|Exploring:) ?(${SP_RX_NAME})? ?· (arrives in|coming home, back in) <b>([^<]+)<\/b>( · \{i\}cargo stolen)?`, (m, k, n, w, c, st) =>
  `{i}${k.startsWith("{i}") ? `{i}Regalo para los ${spN(n)}` : `Explorando: ${spN(n)}`} · ${w === "arrives in" ? "llega en" : "vuelve a casa, de vuelta en"} <b>${c}</b>${st ? " · {i}carga robada" : ""}`);
hrx(String.raw`\{i\}Exploring an unknown system · (arrives in|coming home, back in) <b>(.+)<\/b>`, (m, w, c) => `{i}Explorando un sistema desconocido · ${w === "arrives in" ? "llega en" : "vuelve a casa, de vuelta en"} <b>${c}</b>`);
hrx(String.raw`Something is out there\. Send a ship to explore it: <b>(\d+) min<\/b> there and <b>(\d+) min<\/b> back\.`, "Ahí fuera hay algo. Envía una nave a explorarlo: <b>$1 min</b> de ida y <b>$2 min</b> de vuelta.");
hrx(String.raw`Your scanners can't find this system yet\. Become <b>Acquainted<\/b> with (a nearby race|the <b>(${SP_RX_NAME})<\/b>) and they will tell you where it is\.`, (m, w, n) =>
  `Tus escáneres aún no encuentran este sistema. Logra el nivel <b>Conocida</b> con ${n ? `los <b>${spN(n)}</b>` : "una raza cercana"} y te dirán dónde está.`);
rx(String.raw`Gift for the (${SP_RX_NAME})`, (m, n) => `Regalo para los ${spN(n)}`);
rx(String.raw`Ask for something else \((.+)\)`, "Pedir otra cosa ($1)");
hrx(String.raw`Choose <b>(\d+)<\/b> (DNA samples|paintings) to send: <b>(\d+) \/ (\d+)<\/b> chosen\.`, (m, n, w, a, b) => `Elige <b>${n}</b> ${w === "paintings" ? "cuadros" : "muestras de ADN"} para enviar: <b>${a} / ${b}</b> elegidos.`);
rx(String.raw`Your ship flies (\d+) min there and (\d+) min back, and brings their goods home\.`, "Tu nave tarda $1 min en ir y $2 min en volver, y trae sus bienes a casa.");
hrx(String.raw`<b>Opens when you build the 🚀 Space Mission Center<\/b> \(💰 Income → 🔬 Science\)\.`, "<b>Se abre al construir el 🚀 Centro de Misiones Espaciales</b> (💰 Ingresos → 🔬 Ciencia).");
// notices
rx(String.raw`Gift on its way to the (${SP_RX_NAME}) \((\d+) min\)\.`, (m, n, x) => `Regalo de camino a los ${spN(n)} (${x} min).`);
rx(String.raw`A ship is on its way to explore an unknown system \((\d+) min there, (\d+) min back\)\.`, "Una nave va de camino a explorar un sistema desconocido ($1 min de ida, $2 de vuelta).");
rx(String.raw`Your ship is back from the (${SP_RX_NAME})( with (\S+) (\d+) (${SP_RX_GOOD}))?\.`, (m, n, w, e, x, g) => `Tu nave ha vuelto de los ${spN(n)}${w ? ` con ${e} ${x} ${spG(g)}` : ""}.`);
hrx(String.raw`First contact! Your ship met the <b>(${SP_RX_NAME})<\/b> \((.+)\)\. See 🚢 Logistics → 🌌 Space\.`, (m, n, tl) => `¡Primer contacto! Tu nave ha conocido a los <b>${spN(n)}</b> (${SP_ES_TITLE[tl] || tl}). Míralo en 🚢 Logística → 🌌 Espacio.`);
hrx(String.raw`(\S+) The <b>(${SP_RX_NAME})<\/b> are now <b>(${SP_RX_LV})<\/b>! They load a thank-you gift on your ship\.`, (m, ic, n, l) => `${ic} ¡Los <b>${spN(n)}</b> ya son <b>${spL(l)}</b>! Cargan un regalo de agradecimiento en tu nave.`);
hrx(String.raw`The <b>(${SP_RX_NAME})<\/b> loved your gift: \+(\d+) friendship\.`, (m, n, x) => `A los <b>${spN(n)}</b> les ha encantado tu regalo: +${x} de amistad.`);
rx(String.raw`The (${SP_RX_NAME}) told you where to find a new system\. Send a ship to explore it!`, (m, n) => `Los ${spN(n)} te han dicho dónde encontrar un sistema nuevo. ¡Envía una nave a explorarlo!`);
rx(String.raw`Space: (\d+) updates while you were away\. See 🚢 Logistics → 🌌 Space\.`, "Espacio: $1 novedades mientras no estabas. Míralo en 🚢 Logística → 🌌 Espacio.");
H("New in 🚢 Logistics: <b>Space</b>! Explore the galaxy and meet alien races.", "Novedad en 🚢 Logística: ¡<b>Espacio</b>! Explora la galaxia y conoce razas alienígenas.");
ES["New in 🚢 Logistics: <b>Space</b>! Explore the galaxy and meet alien races."] = "Novedad en 🚢 Logística: ¡<b>Espacio</b>! Explora la galaxia y conoce razas alienígenas.";
rx(String.raw`First contact! Your ship met the <b>(${SP_RX_NAME})</b> \((.+)\)\. See 🚢 Logistics → 🌌 Space\.`, (m, n, tl) => `¡Primer contacto! Tu nave ha conocido a los <b>${spN(n)}</b> (${SP_ES_TITLE[tl] || tl}). Míralo en 🚢 Logística → 🌌 Espacio.`);
rx(String.raw`The <b>(${SP_RX_NAME})</b> are now <b>(${SP_RX_LV})</b>! They load a thank-you gift on your ship\.`, (m, n, l) => `¡Los <b>${spN(n)}</b> ya son <b>${spL(l)}</b>! Cargan un regalo de agradecimiento en tu nave.`);
rx(String.raw`The <b>(${SP_RX_NAME})</b> loved your gift: \+(\d+) friendship\.`, (m, n, x) => `A los <b>${spN(n)}</b> les ha encantado tu regalo: +${x} de amistad.`);
// wiki
H("<b>Ships:</b> 🚀 Space Mission Center 1 ship, and more from other space buildings (up to 6). Ships keep flying while the game is closed.",
  "<b>Naves:</b> 🚀 Centro de Misiones Espaciales 1 nave, y más con otros edificios espaciales (hasta 6). Las naves siguen volando con el juego cerrado.");
H("<b>1. Explore:</b> send a ship to an unknown signal. It flies there and back (6–18 min each way) and meets the race that lives there. Three systems are reachable from the start; each of the others is revealed by its neighbour once you are <b>Acquainted</b>.",
  "<b>1. Explorar:</b> envía una nave a una señal desconocida. Va y vuelve (6–18 min por trayecto) y conoce a la raza que vive allí. Tres sistemas se pueden alcanzar desde el principio; cada uno de los demás te lo revela su vecino cuando llegas a <b>Conocida</b>.");
hrx(String.raw`<b>2\. Gifts:<\/b> each race asks for one gift at a time: money, ore from your 🏦 vault, (DNA samples, )?paintings or stardust\. Their favourite kind gives \+(\d+) friendship, the other \+(\d+)\. A request changes every 24 hours, or ask for something else every 4 hours\. Paintings you give away count as sold\. Only one gift per race can be on its way at a time\.`,
  (m, d, a, b) => `<b>2. Regalos:</b> cada raza pide un regalo cada vez: dinero, mineral de tu 🏦 cámara, ${d ? "muestras de ADN, " : ""}cuadros o polvo estelar. Su tipo favorito da +${a} de amistad; el otro, +${b}. Una petición cambia cada 24 horas, o puedes pedir otra cosa cada 4 horas. Los cuadros que regalas cuentan como vendidos. Solo puede haber un regalo por raza de camino a la vez.`);
H("<b>3. Alien goods:</b> your ship comes back with the race's own goods (more at higher friendship, plus a thank-you shipment at every new level). Trading them comes in a later update.",
  "<b>3. Bienes alienígenas:</b> tu nave vuelve con los bienes propios de la raza (más cuanto mayor sea la amistad, y un envío de agradecimiento en cada nivel nuevo). Comerciar con ellos llegará en una próxima actualización.");
rx(String.raw`(\S+) (${SP_RX_LV})`, (m, ic, l) => `${ic} ${spL(l)}`);
hrx(String.raw`🚚 <b>Logistics XP:<\/b> every gift trip gives (\d+) XP per minute of the round trip when the ship gets home\. Exploring gives no XP\.`,
  "🚚 <b>XP de logística:</b> cada viaje con un regalo da $1 XP por minuto de ida y vuelta cuando la nave llega a casa. Explorar no da XP.");
ES["🚚 Gift trips to alien races give Logistics XP (6 XP per minute of the trip). Exploring gives none."] = "🚚 Los viajes con regalos a razas alienígenas dan XP de logística (6 XP por minuto de viaje). Explorar no da XP.";
// 🆘 alien emergency, resources bar, exploring cost
const SP_ES_SOS = {
  "A quake is splitting their home asteroid apart!": "¡Un terremoto está partiendo en dos su asteroide natal!",
  "Their central vault computer crashed and nobody can count anything!": "¡El ordenador de su cámara central se ha colgado y nadie puede contar nada!",
  "A solar storm is blowing their starlight jars away!": "¡Una tormenta solar se está llevando sus tarros de luz estelar!",
  "A strange blight is spreading through their jungle world!": "¡Una plaga extraña se extiende por su mundo selvático!",
  "Their colour crystals went grey and they can't paint anymore!": "¡Sus cristales de color se han vuelto grises y ya no pueden pintar!",
  "Their flagship reactor is overheating!": "¡El reactor de su buque insignia se está sobrecalentando!",
};
Object.assign(ES, SP_ES_SOS, { "Money": "Dinero", "Earth resources": "Recursos de la Tierra", "Scientists": "Científicos", "Space resources": "Recursos espaciales", "Space Logistics": "Logística espacial",
  "none yet": "ninguno todavía", "Alien emergency": "Emergencia alienígena", "An alien race needs help: see 🚢 Logistics → 🌌 Space": "Una raza alienígena necesita ayuda: mira 🚢 Logística → 🌌 Espacio" });
const spSosEs = (x) => SP_ES_SOS[x] || x;
rx(String.raw`Explore · 🔬 (\d+) scientists`, "Explorar · 🔬 $1 científicos");
rx(String.raw`You need (\d+) scientists \(you have (\d+)\)\.`, "Necesitas $1 científicos (tienes $2).");
rx(String.raw`You have (\d+) scientists\.`, "Tienes $1 científicos.");
rx(String.raw`Send (\d+) scientists`, "Enviar $1 científicos");
rx(String.raw`The (${SP_RX_NAME}) need help!`, (m, n) => `¡Los ${spN(n)} necesitan ayuda!`);
rx(String.raw`(.+!) Send (\d+) 🔬 scientists within (\d+) minutes \(🚢 Logistics → 🌌 Space\)\.`, (m, x, n, t) => `${spSosEs(x)} Envía ${n} 🔬 científicos en ${t} minutos (🚢 Logística → 🌌 Espacio).`);
hrx(String.raw`<b>🆘 The (${SP_RX_NAME}) need help!<\/b>(.+!) Send (\d+) 🔬 scientists within (\d+) minutes \(🚢 Logistics → 🌌 Space\)\.<br><small>.+<\/small>`, (m, n, x, k, tm) =>
  `<b>🆘 ¡Los ${spN(n)} necesitan ayuda!</b>${spSosEs(x)} Envía ${k} 🔬 científicos en ${tm} minutos (🚢 Logística → 🌌 Espacio).<br><small>Haz clic para cerrar</small>`);
hrx(String.raw`Send <b>(\d+) 🔬 scientists<\/b> before the time runs out: <b>\+(\d+)<\/b> friendship\. If nobody comes, they lose <b>(\d+)<\/b> friendship with you\.`,
  "Envía <b>$1 🔬 científicos</b> antes de que se acabe el tiempo: <b>+$2</b> de amistad. Si nadie acude, perderán <b>$3</b> de amistad contigo.");
rx(String.raw`Too late for the (${SP_RX_NAME})`, (m, n) => `Demasiado tarde para los ${spN(n)}`);
rx(String.raw`Nobody came to help\. They lost (\d+) friendship with you\.`, "Nadie acudió a ayudar. Han perdido $1 de amistad contigo.");
hrx(String.raw`<b>💔 Too late for the (${SP_RX_NAME})<\/b>Nobody came to help\. They lost (\d+) friendship with you\.<br><small>.+<\/small>`, (m, n, x) =>
  `<b>💔 Demasiado tarde para los ${spN(n)}</b>Nadie acudió a ayudar. Han perdido ${x} de amistad contigo.<br><small>Haz clic para cerrar</small>`);
rx(String.raw`Your scientists saved the day! The (${SP_RX_NAME}) are grateful: \+(\d+) friendship\.`, (m, n, x) => `¡Tus científicos han salvado el día! Los ${spN(n)} te lo agradecen: +${x} de amistad.`);
rx(String.raw`The <b>(${SP_RX_NAME})</b> are now <b>(${SP_RX_LV})</b>!`, (m, n, l) => `¡Los <b>${spN(n)}</b> ya son <b>${spL(l)}</b>!`);
rx(String.raw`The (${SP_RX_NAME}) are now (${SP_RX_LV})!`, (m, n, l) => `¡Los ${spN(n)} ya son ${spL(l)}!`);   // (the plain-text notice)
H("🆘 <b>Alien emergencies:</b> while you play, a race you know may suddenly need help. Send 20 🔬 scientists within 15 minutes for +300 friendship; if nobody comes, they lose 200 friendship with you. Exploring takes 10 scientists.",
  "🆘 <b>Emergencias alienígenas:</b> mientras juegas, una raza que conoces puede necesitar ayuda de repente. Envía 20 🔬 científicos en 15 minutos para ganar +300 de amistad; si nadie acude, perderán 200 de amistad contigo. Explorar cuesta 10 científicos.");
ES["🆘 Space: alien races sometimes have an emergency while you play. Send 20 🔬 scientists within 15 minutes for extra friendship, or they lose friendship with you. Exploring now takes 10 scientists."] =
  "🆘 Espacio: a veces las razas alienígenas tienen una emergencia mientras juegas. Envía 20 🔬 científicos en 15 minutos para ganar amistad extra; si no, perderán amistad contigo. Explorar ahora cuesta 10 científicos.";
// 🛣️ trade routes and 🏪 market
Object.assign(ES, { "Market": "Mercado", "Trade route": "Ruta comercial", "Open trade route": "Abrir ruta comercial", "Stop the route": "Parar la ruta", "Keep it running": "Mantenerla activa",
  "Stops when the ship gets home.": "Se para cuando la nave llegue a casa.", "More goods and faster trips at 💛 Trusted and 💖 Allies.": "Más bienes y viajes más rápidos en 💛 De confianza y 💖 Aliada.",
  "Alien market": "Mercado alienígena", "Good": "Bien", "You have": "Tienes", "Price each": "Precio por unidad", "Last 6 hours": "Últimas 6 horas", "Sell": "Vender",
  "Unknown goods": "Bienes desconocidos", "Meet more alien races to trade their goods.": "Conoce más razas alienígenas para comerciar con sus bienes.", "Sold": "Vendidos", "Earned": "Ganado",
  "Sell the goods your ships bring home. Prices move every 30 minutes: sell when they are high. The further away a race lives, the more its goods are worth.":
    "Vende los bienes que traen tus naves. Los precios cambian cada 30 minutos: vende cuando estén altos. Cuanto más lejos viva una raza, más valen sus bienes.",
  "Sell them in 🌌 Space → Market, or give them to the races that want them (🔮 the Mystics, 🤖 the Machines and 👑 the Ancients).": "Véndelos en 🌌 Espacio → Mercado, o regálaselos a las razas que los quieren (🔮 los Místicos, 🤖 las Máquinas y 👑 los Ancestrales).",
  "Open for business": "Abierto al comercio", "Open your first trade route": "Abre tu primera ruta comercial", "Galactic merchant": "Mercader galáctico",
  "Sell 1,000 alien goods at the market": "Vende 1.000 bienes alienígenas en el mercado",
});
hrx(String.raw`🛣️ <b>Trade route:<\/b> opens when you are <b>😊 Friendly<\/b> with the (${SP_RX_NAME})\.`, (m, n) => `🛣️ <b>Ruta comercial:</b> se abre cuando tu amistad con los ${spN(n)} sea <b>😊 Amistosa</b>.`);
hrx(String.raw`🛣️ <b>Trade route:<\/b> one ship flies to the (${SP_RX_NAME}) and back <b>for good<\/b>, bringing (\S+) <b>(\d+)<\/b> (${SP_RX_GOOD}) every trip \((\d+) min round trip\)\. It keeps going while the game is closed\.`, (m, n, e, x, g, t) =>
  `🛣️ <b>Ruta comercial:</b> una nave va y vuelve de los ${spN(n)} <b>para siempre</b> y trae ${e} <b>${x}</b> ${spG(g)} en cada viaje (${t} min ida y vuelta). Sigue funcionando con el juego cerrado.`);
hrx(String.raw`🛣️ <b>Trade route open<\/b> · (\S+) <b>(\d+)<\/b> (${SP_RX_GOOD}) every trip \((\d+) min round trip\)`, (m, e, x, g, t) => `🛣️ <b>Ruta comercial abierta</b> · ${e} <b>${x}</b> ${spG(g)} en cada viaje (${t} min ida y vuelta)`);
hrx(String.raw`\{i\}\{i\}Trade route: (${SP_RX_NAME}) · (arrives in|coming home, back in) <b>([^<]+)<\/b>( · \{i\}cargo stolen)?`, (m, n, w, c, st) => `{i}{i}Ruta comercial: ${spN(n)} · ${w === "arrives in" ? "llega en" : "vuelve a casa, de vuelta en"} <b>${c}</b>${st ? " · {i}carga robada" : ""}`);
rx(String.raw`Trips so far: (\d+) · goods brought home: ([\d.,]+)`, "Viajes hasta ahora: $1 · bienes traídos: $2");
rx(String.raw`Trade route to the (${SP_RX_NAME}) is open! One ship now flies there and back for good\.`, (m, n) => `¡Ruta comercial con los ${spN(n)} abierta! Ahora una nave va y vuelve para siempre.`);
rx(String.raw`The trade route to the (${SP_RX_NAME}) has stopped\. Your ship is home\.`, (m, n) => `La ruta comercial con los ${spN(n)} se ha parado. Tu nave está en casa.`);
hrx(String.raw`⏱️ Prices change in <b>(.+)<\/b>`, "⏱️ Los precios cambian en <b>$1</b>");
rx(String.raw`from the (${SP_RX_NAME})`, (m, n) => `de los ${spN(n)}`);
rx(String.raw`Sell all \((.+)\)`, "Vender todo ($1)"); ES["Sell all"] = "Vender todo";
rx(String.raw`Sold (\S+) (\d+) (${SP_RX_GOOD}) for (.+)\.`, (m, e, n, g, x) => `Has vendido ${e} ${n} ${spG(g)} por ${x}.`);
hrx(String.raw`📦 Sold: <b>([\d.,]+)<\/b>`, "📦 Vendidos: <b>$1</b>"); hrx(String.raw`💰 Earned: <b>(.+)<\/b>`, "💰 Ganado: <b>$1</b>");
hrx(String.raw`🛣️ <b>Trade routes<\/b> \(from 😊 Friendly\): one ship flies to the race and back for good, bringing (\d+) goods every trip \((\d+) at 💛 Trusted and (\d+) at 💖 Allies, with trips 15% and 30% faster\)\. It keeps going while the game is closed and gives Logistics XP like a gift trip\. Stop it any time: the ship comes home after its trip\.`,
  "🛣️ <b>Rutas comerciales</b> (desde 😊 Amistosa): una nave va y vuelve de la raza para siempre y trae $1 bienes en cada viaje ($2 en 💛 De confianza y $3 en 💖 Aliada, con viajes un 15 % y un 30 % más rápidos). Sigue funcionando con el juego cerrado y da XP de logística como un viaje con regalo. Puedes pararla cuando quieras: la nave vuelve a casa tras su viaje.");
hrx(String.raw`🏪 <b>Market<\/b> \(🌌 Space → Market\): sell alien goods for money\. A good is worth about ([\d.]+) × the race's distance \(in minutes\) minutes of your business income, and every price moves up or down every 30 minutes\.( Once you are 💖 Allies with a race, you can also buy its goods there; buying always costs more than the best selling price\.)?`,
  (m, x, b) => `🏪 <b>Mercado</b> (🌌 Espacio → Mercado): vende bienes alienígenas por dinero. Un bien vale unos ${x.replace(".", ",")} × la distancia de la raza (en minutos) minutos de los ingresos de tus negocios, y cada precio sube o baja cada 30 minutos.${b ? " Cuando seas 💖 Aliada de una raza, también podrás comprar allí sus bienes; comprar siempre cuesta más que el mejor precio de venta." : ""}`);
H("<b>3. Alien goods:</b> your ship comes back with the race's own goods (more at higher friendship, plus a thank-you shipment at every new level). Sell them at the 🏪 Market.",
  "<b>3. Bienes alienígenas:</b> tu nave vuelve con los bienes propios de la raza (más cuanto mayor sea la amistad, y un envío de agradecimiento en cada nivel nuevo). Véndelos en el 🏪 Mercado.");
H("🛣️ Space: <b>trade routes</b>! Once you are 😊 Friendly with a race, give it a ship that flies back and forth for good and brings their goods home every trip (more and faster at Trusted and Allies).",
  "🛣️ Espacio: ¡<b>rutas comerciales</b>! Cuando tu amistad con una raza sea 😊 Amistosa, dale una nave que vaya y vuelva para siempre y traiga sus bienes en cada viaje (más y más rápido en De confianza y Aliada).");
H("🏪 New <b>Market</b> page under 🌌 Space: sell your alien goods. Prices move every 30 minutes, and goods from far-away races are worth more.",
  "🏪 Nueva página <b>Mercado</b> en 🌌 Espacio: vende tus bienes alienígenas. Los precios cambian cada 30 minutos, y los bienes de razas lejanas valen más.");
ES["🏆 2 new 🪐 Space achievements: 🛣️ Open for business and 🏪 Galactic merchant."] = "🏆 2 logros nuevos de 🪐 Espacio: 🛣️ Abierto al comercio y 🏪 Mercader galáctico.";
// 🔮 release 3: network races, events, alliance bonuses
Object.assign(ES, {
  "Ancient seers who read the future in crystals and sound. They only trade in things touched by other worlds.": "Antiguos videntes que leen el futuro en cristales y sonidos. Solo comercian con cosas que han tocado otros mundos.",
  "A planet-sized thinking machine with millions of little helpers. It wants rare materials to build an even bigger brain.": "Una máquina pensante del tamaño de un planeta con millones de pequeños ayudantes. Quiere materiales raros para construirse un cerebro aún mayor.",
  "The oldest beings in the galaxy, sleeping in their golden ruins. Only the most trusted traders may visit them.": "Los seres más antiguos de la galaxia, dormidos en sus ruinas doradas. Solo los comerciantes de más confianza pueden visitarlos.",
  "Your alliance bonuses": "Tus bonificaciones de alianza", "Alliance bonus": "Bonificación de alianza", "Wants a mix of": "Quiere una mezcla de",
  "Pirates!": "¡Piratas!", "Run for it": "Huir", "No answer in 1 minute: your captain runs for it.": "Sin respuesta en 1 minuto: tu capitán intentará huir.", "cargo stolen": "carga robada",
  "Galactic network": "Red galáctica", "Meet all 9 alien races": "Conoce las 9 razas alienígenas", "Friends forever": "Amigos para siempre", "Become Allies with 3 alien races": "Hazte Aliado de 3 razas alienígenas",
});
function spBonusEs(x) {
  return x.replace(/^\+(\d+)% ore value in the ⛏️ Gold Mine Dig$/, "+$1 % de valor del mineral en la ⛏️ Excavación de la mina de oro")
    .replace(/^\+(\d+)% income \(businesses, special businesses and clicks\)$/, "+$1 % de ingresos (negocios, negocios especiales y clics)")
    .replace(/^\+(\d+)% stardust in 🚀 Nebula Strike$/, "+$1 % de polvo estelar en 🚀 Nebula Strike")
    .replace(/^\+(\d+)% pay on every 🌍 Earth logistics contract$/, "+$1 % de pago en cada contrato de logística 🌍 Tierra")
    .replace(/^\+(\d+)% 🏛️ Art Gallery income$/, "+$1 % de ingresos de la 🏛️ Galería de arte")
    .replace(/^\+(\d+)% space mission rewards, and pirates leave your ships alone$/, "+$1 % en las recompensas de misiones espaciales, y los piratas dejan en paz a tus naves")
    .replace(/^Trade routes (\d+)% faster$/, "Rutas comerciales un $1 % más rápidas")
    .replace(/^Gift and exploring trips 15% faster$/, "Viajes de regalo y exploración un 15 % más rápidos")
    .replace(/^\+1 spaceship( \(and trips stay 15% faster\))?$/, (m, a) => `+1 nave espacial${a ? " (y los viajes siguen un 15 % más rápidos)" : ""}`)
    .replace(/^\+1 spaceship · trips 15% faster$/, "+1 nave espacial · viajes un 15 % más rápidos")
    .replace(/^\+(\d+)% on every 🏪 Market price$/, "+$1 % en todos los precios del 🏪 Mercado")
    .replace(/^\+(\d+)% Exotic Matter from the Rift's anomalies$/, "+$1 % de materia exótica de las anomalías de la Grieta");
}
rx(String.raw`(Trusted|Allies): (.+)`, (m, l, x) => { const o = spBonusEs(x); return o === x ? null : `${l === "Trusted" ? "De confianza" : "Aliada"}: ${o}`; });
rx(String.raw`(${SP_RX_NAME}): (.+)`, (m, n, x) => { const o = spBonusEs(x); return o === x ? null : `${spN(n)}: ${o}`; });
hrx(String.raw`❤️ <b>Wants a mix of:<\/b> (.+) <span>\(\+(\d+) friendship\)<\/span>`, (m, l, n) =>
  `❤️ <b>Quiere una mezcla de:</b> ${l.replace(new RegExp(SP_RX_GOOD, "g"), (g) => spG(g))} <span>(+${n} de amistad)</span>`);
rx(String.raw`Special request! Bring it in time for extra friendship and goods, or they will be offended \(−(\d+)\)\.`, "¡Petición especial! Llévala a tiempo para ganar amistad y bienes extra, o se ofenderán (−$1).");
hrx(String.raw`(\+\d+) friendship( \(their favourite!\))? · time left <span>(.+)<\/span>`, (m, n, f, c) => `${n} de amistad${f ? " (¡su favorito!)" : ""} · tiempo restante <span>${c}</span>`);
rx(String.raw`The (${SP_RX_NAME}) are offended: nobody brought their special request\. −(\d+) friendship\.`, (m, n, x) => `Los ${spN(n)} se han ofendido: nadie les llevó su petición especial. −${x} de amistad.`);
hrx(String.raw`Space pirates stopped your ship on its way to the <b>(${SP_RX_NAME})<\/b>\.`, (m, n) => `Unos piratas espaciales han parado tu nave de camino a los <b>${spN(n)}</b>.`);
hrx(String.raw`💰 Pay them <b>(.+)<\/b> to pass, or 🚀 run for it: a 50% chance they take your cargo( \(exploring ships carry nothing worth taking\))?\.`, (m, x, e) =>
  `💰 Págales <b>${x}</b> para pasar, o 🚀 huye: hay un 50 % de probabilidades de que se lleven tu carga${e ? " (las naves de exploración no llevan nada de valor)" : ""}.`);
rx(String.raw`Pay (.+)`, "Pagar $1");
rx(String.raw`You paid the pirates\. Your ship flies on to the (${SP_RX_NAME})\.`, (m, n) => `Has pagado a los piratas. Tu nave sigue hacia los ${spN(n)}.`);
rx(String.raw`Your ship to the (${SP_RX_NAME}) flew into an asteroid field: (\d+) min late\.`, (m, n, x) => `Tu nave hacia los ${spN(n)} ha atravesado un campo de asteroides: ${x} min de retraso.`);
rx(String.raw`Your ship found a lost ship of the (${SP_RX_NAME}) and towed it home: \+(\d+) friendship\.`, (m, n, x) => `Tu nave ha encontrado una nave perdida de los ${spN(n)} y la ha remolcado a casa: +${x} de amistad.`);
rx(String.raw`Pirates caught your ship to the (${SP_RX_NAME}) and took the cargo!`, (m, n) => `¡Los piratas han atrapado tu nave hacia los ${spN(n)} y se han llevado la carga!`);
rx(String.raw`Your ship to the (${SP_RX_NAME}) escaped the pirates!`, (m, n) => `¡Tu nave hacia los ${spN(n)} ha escapado de los piratas!`);
rx(String.raw`Pirates stole your gift for the (${SP_RX_NAME})\. They will ask for something new\.`, (m, n) => `Los piratas robaron tu regalo para los ${spN(n)}. Te pedirán algo nuevo.`);
hrx(String.raw`Only the most trusted traders may visit this system\. Become <b>\{i\}Trusted<\/b> with <b>(\d+)<\/b> races \(you have (\d+)\)\.`, "Solo los comerciantes de más confianza pueden visitar este sistema. Logra el nivel <b>{i}De confianza</b> con <b>$1</b> razas (tienes $2).");
hrx(String.raw`Your scanners can't find this system yet\. Become <b>\{i\}Friendly<\/b> with (a nearby race|the <b>(${SP_RX_NAME})<\/b>) and they will tell you where it is\.`, (m, w, n) =>
  `Tus escáneres aún no encuentran este sistema. Logra el nivel <b>{i}Amistosa</b> con ${n ? `los <b>${spN(n)}</b>` : "una raza cercana"} y te dirán dónde está.`);
H("<b>1. Explore:</b> send a ship to an unknown signal. It flies there and back (6–40 min each way) and meets the race that lives there. Three systems are reachable from the start; each of the others is revealed by its neighbour once you are <b>Acquainted</b>.",
  "<b>1. Explorar:</b> envía una nave a una señal desconocida. Va y vuelve (6–40 min por trayecto) y conoce a la raza que vive allí. Tres sistemas se pueden alcanzar desde el principio; cada uno de los demás te lo revela su vecino cuando llegas a <b>Conocida</b>.");
H("🔮 <b>Network races:</b> the Mystics and the Machines (found through a 😊 Friendly neighbour) and the Ancients (once 3 races trust you, 💛 Trusted) only want other races' goods.",
  "🔮 <b>Razas de la red:</b> los Místicos y las Máquinas (que encuentras gracias a un vecino 😊 Amistoso) y los Ancestrales (cuando 3 razas confían en ti, 💛 De confianza) solo quieren bienes de otras razas.");
hrx(String.raw`⭐ <b>Special requests:<\/b> sometimes a race asks for 50% more within 12 hours, for ([\d.]+)× friendship and extra goods\. Let it run out and they are offended \(−(\d+) friendship\)\.`,
  (m, x, o) => `⭐ <b>Peticiones especiales:</b> a veces una raza pide un 50 % más en 12 horas, a cambio de ${x.replace(".", ",")}× de amistad y bienes extra. Si se acaba el tiempo, se ofende (−${o} de amistad).`);
hrx(String.raw`☄️ <b>On the way:<\/b> an asteroid field can make a trip (\d+)% longer; your ship may rescue a lost alien ship \(\+(\d+) friendship\); and pirates may stop it: pay a toll \((\d+) min of income\) or run for it \(50% chance to lose the cargo\)\. Pirates leave you alone once the Void Corsairs are 💛 Trusted\.`,
  "☄️ <b>Por el camino:</b> un campo de asteroides puede alargar un viaje un $1 %; tu nave puede rescatar una nave alienígena perdida (+$2 de amistad); y los piratas pueden pararla: paga un peaje ($3 min de ingresos) o huye (50 % de probabilidades de perder la carga). Los piratas te dejan en paz cuando los Corsarios del Vacío son 💛 De confianza.");
H("🏅 Alliance bonuses last while you keep that friendship level.", "🏅 Las bonificaciones de alianza duran mientras mantengas ese nivel de amistad.");
ES["🏅 Alliance bonuses last while you keep that friendship level."] = "🏅 Las bonificaciones de alianza duran mientras mantengas ese nivel de amistad.";
ES["💛 Trusted"] = "💛 De confianza";
ES["Alliance bonuses last while you keep that friendship level."] = "Las bonificaciones de alianza duran mientras mantengas ese nivel de amistad.";
rx(String.raw`(\+\d+% .+|Trade routes \d+% faster|Gift and exploring trips 15% faster|\+1 spaceship)`, (m, x) => { const o = spBonusEs(x); return o === x ? null : o; }); ES["💖 Allies"] = "💖 Aliada";
ES["🔮 Space: 3 new alien races far out on the star map: the Mystics, the Machines and the Ancients. They only want goods from other races, so build your trading network to reach them."] =
  "🔮 Espacio: 3 razas alienígenas nuevas en los confines del mapa estelar: los Místicos, las Máquinas y los Ancestrales. Solo quieren bienes de otras razas, así que construye tu red comercial para llegar a ellos.";
H("🏅 <b>Alliance bonuses</b>: become 💛 Trusted and 💖 Allies with a race for a permanent bonus (more income, ore value, stardust, faster trade routes, an extra spaceship and more).",
  "🏅 <b>Bonificaciones de alianza</b>: llega a 💛 De confianza y 💖 Aliada con una raza para obtener una bonificación permanente (más ingresos, valor del mineral, polvo estelar, rutas comerciales más rápidas, una nave espacial extra y más).");
ES["☄️ Space events: special requests with a deadline, asteroid fields, lost alien ships to rescue, and pirates who want a toll."] = "☄️ Eventos espaciales: peticiones especiales con plazo, campos de asteroides, naves alienígenas perdidas que rescatar y piratas que piden peaje.";
ES["🏆 2 new 🪐 Space achievements: 🌌 Galactic network and 👑 Friends forever."] = "🏆 2 logros nuevos de 🪐 Espacio: 🌌 Red galáctica y 👑 Amigos para siempre.";
Object.assign(ES, { "Zoom in": "Acercar", "Zoom out": "Alejar", "Whole map": "Mapa completo" });
// 🐾 Pet page and collections as rewards
Object.assign(ES, { "Pet": "Mascota", "No pet yet": "Todavía no tienes mascota", "Pets live on your 💰 Income page, keep you company and help you out.": "Las mascotas viven en tu página de 💰 Ingresos, te hacen compañía y te ayudan.",
  "More pets are coming": "Llegarán más mascotas", "New friends will join in future updates.": "Nuevos amigos se unirán en próximas actualizaciones.", "Mochi": "Mochi",
  "Petted": "Caricias", "Coin taps": "Toques a la moneda", "Show on the 💰 Income page": "Mostrar en la página de 💰 Ingresos",
  "Buys the energy drink by itself when it's ready and you can afford it.": "Compra la bebida energética por su cuenta cuando está lista y te la puedes permitir.",
  "While the drink is active, it taps the coin for you: 10 clicks per second, worth the same as yours (they count for 🏆 achievements too).": "Mientras la bebida está activa, toca la moneda por ti: 10 clics por segundo, que valen lo mismo que los tuyos (también cuentan para los 🏆 logros).",
  "While the drink cools down it walks off and sleeps, and wakes up 10 seconds before the next drink.": "Mientras la bebida se recarga, se aparta y duerme, y se despierta 10 segundos antes de la siguiente bebida.",
  "Click it to pet it. Pet it 5 times in a row and it jumps for joy!": "Haz clic en ella para acariciarla. ¡Acaríciala 5 veces seguidas y saltará de alegría!",
  "Unlock your first cosmetic item (🏆 Achievements → 🎁 Rewards)": "Desbloquea tu primer objeto cosmético (🏆 Logros → 🎁 Recompensas)",
  "Unlock the whole 🦁 Emperor Collection and wear all 3 items at once (background, coin and cards)": "Desbloquea toda la 🦁 Colección Emperador y lleva sus 3 objetos a la vez (fondo, moneda y cartas)",
  "Finish the achievements a collection needs to unlock it. Then turn its items on or off here any time.": "Completa los logros que pide una colección para desbloquearla. Después, activa o desactiva sus objetos aquí cuando quieras.",
  "Unlock 💰 Multi-millionaire": "Desbloquea 💰 Multimillonario", "Unlock 🤑 Beat the house": "Desbloquea 🤑 Ganarle a la banca", "Unlock 🏦 Friends in high places": "Desbloquea 🏦 Amigos en las altas esferas",
  "Unlock 💸 Money fountain, 🎩 Lobbyist and 🧙 Feeling magical": "Desbloquea 💸 Fuente de dinero, 🎩 Lobista y 🧙 Sensación mágica", "Unlock 🏰 Coin emperor": "Desbloquea 🏰 Emperador de las monedas",
  "A pet lives on your 💰 Income page and helps you. Find one in a 🏴‍☠️ pirate loot box (🎮 Mini-games → 🚀 Nebula Strike, levels 4 and 5, or the pirate chest in the hangar). More pets are coming.":
    "Una mascota vive en tu página de 💰 Ingresos y te ayuda. Encuentra una en un 🏴‍☠️ cofre del botín pirata (🎮 Minijuegos → 🚀 Nebula Strike, niveles 4 y 5, o el cofre pirata del hangar). Llegarán más mascotas.",
  "It buys the energy drink by itself when it's ready and you can afford it.": "Compra la bebida energética por su cuenta cuando está lista y te la puedes permitir.",
  "While the drink is active, it taps the coin for you: 10 clicks per second, worth the same as yours (they count for 🏆 achievements).": "Mientras la bebida está activa, toca la moneda por ti: 10 clics por segundo, que valen lo mismo que los tuyos (cuentan para los 🏆 logros).",
  "During the cooldown it sleeps, and wakes up 10 seconds before the next drink.": "Mientras se recarga duerme, y se despierta 10 segundos antes de la siguiente bebida.",
  "Click it to pet it. On the 🐾 Pet page you can rename it or hide it.": "Haz clic en ella para acariciarla. En la página 🐾 Mascota puedes cambiarle el nombre u ocultarla.",
  "Your pet and how to find one": "Tu mascota y cómo encontrar una",
  "Cosmetic collections (backgrounds, coins and 🃏 card decks) are unlocked by achievements. Turn them on in 🏆 Achievements → 🎁 Rewards. You can wear one item per slot, and wearing the coin and background of the same collection unlocks 🎨 \"Dressed to impress\".":
    "Las colecciones cosméticas (fondos, monedas y barajas 🃏) se desbloquean con logros. Actívalas en 🏆 Logros → 🎁 Recompensas. Puedes llevar un objeto por hueco, y llevar la moneda y el fondo de la misma colección desbloquea 🎨 «Vestido para impresionar».",
});
rx(String.raw`Your baby dragon-moth( · together since (.+))?`, (m, a, d) => `Tu bebé dragón-polilla${a ? ` · juntos desde el ${d}` : ""}`);
hrx(String.raw`🏴‍☠️ <b>How to find one:<\/b> open pirate loot boxes in 🎮 Mini-games → 🚀 Nebula Strike \(levels 4 and 5, or the pirate chest in the hangar\)\. Every box has a small chance to hold a pet\.`,
  "🏴‍☠️ <b>Cómo encontrar una:</b> abre cofres del botín pirata en 🎮 Minijuegos → 🚀 Nebula Strike (niveles 4 y 5, o el cofre pirata del hangar). Cada cofre tiene una pequeña probabilidad de traer una mascota.");
rx(String.raw`Turn (.+) (on|off)`, (m, n, o) => `${o === "on" ? "Activar" : "Desactivar"} ${ES[n] || n}`);
H("🐾 The 🛍️ Shop is now the <b>🐾 Pet</b> page: see your pet, rename it, hide it, and check its stats. More pets are coming!",
  "🐾 La 🛍️ Tienda ahora es la página <b>🐾 Mascota</b>: mira a tu mascota, cámbiale el nombre, ocúltala y consulta sus estadísticas. ¡Llegarán más mascotas!");
ES["🎁 All cosmetic collections are now rewards in 🏆 Achievements → 🎁 Rewards: 🐕 Wow So Rich (💰 Multi-millionaire), ♟️ One Step Ahead (🤑 Beat the house), 👑 Royal (🏦 Friends in high places), 🐸 Make It Rain (💸 Money fountain, 🎩 Lobbyist and 🧙 Feeling magical) and 🦁 Emperor (🏰 Coin emperor). Items you already bought stay yours."] =
  "🎁 Todas las colecciones cosméticas son ahora recompensas en 🏆 Logros → 🎁 Recompensas: 🐕 Wow So Rich (💰 Multimillonario), ♟️ «Un paso por delante» (🤑 Ganarle a la banca), 👑 Realeza (🏦 Amigos en las altas esferas), 🐸 «Lluvia de billetes» (💸 Fuente de dinero, 🎩 Lobista y 🧙 Sensación mágica) y 🦁 Emperador (🏰 Emperador de las monedas). Los objetos que ya compraste siguen siendo tuyos.";
Object.assign(ES, { "Energy drinks": "Bebidas energéticas", "Coins": "Monedas", "Cards": "Cartas", "Backgrounds": "Fondos", "Unlocked": "Desbloqueadas", "Locked": "Bloqueadas",
  "Nothing matches these filters.": "Nada coincide con estos filtros." });
// 👽 alien card v2 (painted icons sit outside the text now)
const spKindsEs = (l) => l.replace(new RegExp(SP_RX_GOOD, "g"), (g) => spG(g)).replace(/(\{i\}|\S) (Money|Ore|Paintings|Stardust|DNA samples)\b/g, (m, i, w) => `${i} ${ES[w] || w}`);
const spReqEs2 = (r) => spReqEs(r.replace(new RegExp(SP_RX_GOOD, "g"), (g) => spG(g)));
hrx(String.raw`<b>Favourite:<\/b> (.+) <span>\(\+(\d+) friendship\)<\/span>`, (m, k, n) => `<b>Favorito:</b> ${spKindsEs(k)} <span>(+${n} de amistad)</span>`);
hrx(String.raw`<b>Also likes:<\/b> (.+) <span>\(\+(\d+)\)<\/span>`, (m, k, n) => `<b>También le gusta:</b> ${spKindsEs(k)} <span>(+${n})</span>`);
hrx(String.raw`<b>Wants a mix of:<\/b> (.+) <span>\(\+(\d+) friendship\)<\/span>`, (m, k, n) => `<b>Quiere una mezcla de:</b> ${spKindsEs(k)} <span>(+${n} de amistad)</span>`);
hrx(String.raw`<b>They send back:<\/b> (\S+) (${SP_RX_GOOD}) <span>\((\d+) per gift, more when you level up\)<\/span>`, (m, e, g, n) => `<b>Te devuelven:</b> ${e} ${spG(g)} <span>(${n} por regalo, más al subir de nivel)</span>`);
hrx(String.raw`<b>Distance:<\/b> (\d+) min each way`, "<b>Distancia:</b> $1 min por trayecto");
hrx(String.raw`<b>Their request:<\/b> (.+)`, (m, r) => `<b>Su petición:</b> ${spReqEs2(r)}`);
hrx(String.raw`<b>Trade route:<\/b> opens when you are <b>\{i\}Friendly<\/b> with the (${SP_RX_NAME})\.`, (m, n) => `<b>Ruta comercial:</b> se abre cuando tu amistad con los ${spN(n)} sea <b>{i}Amistosa</b>.`);
hrx(String.raw`<b>Trade route:<\/b> one ship flies to the (${SP_RX_NAME}) and back <b>for good<\/b>, bringing (\S+) <b>(\d+)<\/b> (${SP_RX_GOOD}) every trip \((\d+) min round trip\)\. It keeps going while the game is closed\.`, (m, n, e, x, g, t) =>
  `<b>Ruta comercial:</b> una nave va y vuelve de los ${spN(n)} <b>para siempre</b> y trae ${e} <b>${x}</b> ${spG(g)} en cada viaje (${t} min ida y vuelta). Sigue funcionando con el juego cerrado.`);
hrx(String.raw`<b>Trade route open<\/b> · (\S+) <b>(\d+)<\/b> (${SP_RX_GOOD}) every trip \((\d+) min round trip\)`, (m, e, x, g, t) => `<b>Ruta comercial abierta</b> · ${e} <b>${x}</b> ${spG(g)} en cada viaje (${t} min ida y vuelta)`);
ES["Alliance bonus"] = "Bonificación de alianza";
// 🎨 Art Gallery 2.0: tiers, masterpieces, new tools, heatmap, daily commission
const ART_ES_TIER = { Easy: "Fácil", Normal: "Normal", Masterpiece: "Obra maestra", Starter: "Inicial" };
const ART_ES_MASTER = { "The Starry Night": "La noche estrellada", "The Great Wave off Kanagawa": "La gran ola de Kanagawa", "Sunflowers": "Los girasoles", "The Scream": "El grito",
  "Mona Lisa": "La Gioconda", "Girl with a Pearl Earring": "La joven de la perla", "Impression, Sunrise": "Impresión, sol naciente", "Red Fuji (Fine Wind, Clear Morning)": "Fuji rojo (Viento del sur, cielo despejado)",
  "The Bedroom": "El dormitorio", "Poppy Field": "Campo de amapolas" };
const ART_RX_MASTER = Object.keys(ART_ES_MASTER).map(k => k.replace(/[()]/g, "\\$&")).join("|");
Object.assign(ES, ART_ES_MASTER, { "Normal": "Normal", "Masterpiece": "Obra maestra", "Eyedropper": "Cuentagotas", "Mirror": "Espejo", "Daily commission": "Encargo diario", "Paint it": "Pintarlo",
  "Delivered!": "¡Entregado!", "Where it differs": "Dónde difiere", "Click either picture to take its colour": "Haz clic en cualquiera de los dos cuadros para coger su color",
  "Mirror mode: everything you paint is copied to the other side (left ↔ right)": "Modo espejo: todo lo que pintas se copia al otro lado (izquierda ↔ derecha)",
  "Drag to draw a straight line in the brush size (hold Shift for straight 45° angles)": "Arrastra para trazar una línea recta del tamaño del pincel (mantén Mayús para ángulos de 45°)",
  "You're painting it now. Submit a copy of 50%+ to deliver it.": "Lo estás pintando ahora. Entrega una copia del 50 % o más para cumplirlo.",
  "Apprentice: Normal": "Aprendiz: normal", "Skilled copyist: Normal": "Copista hábil: normal", "Master forger: Normal": "Maestro falsificador: normal",
  "Apprentice: Masterpiece": "Aprendiz: obra maestra", "Skilled copyist: Masterpiece": "Copista hábil: obra maestra", "Master forger: Masterpiece": "Maestro falsificador: obra maestra",
  "Submit a 50%+ match on a Normal painting": "Entrega una copia de un cuadro normal con un 50 %+ de parecido", "Submit a 75%+ match on a Normal painting": "Entrega una copia de un cuadro normal con un 75 %+ de parecido",
  "Submit a 90%+ match on a Normal painting": "Entrega una copia de un cuadro normal con un 90 %+ de parecido",
  "Submit a 50%+ match on a Masterpiece": "Entrega una copia de una obra maestra con un 50 %+ de parecido", "Submit a 75%+ match on a Masterpiece": "Entrega una copia de una obra maestra con un 75 %+ de parecido",
  "Submit a 90%+ match on a Masterpiece": "Entrega una copia de una obra maestra con un 90 %+ de parecido",
  "white": "blanco", "black": "negro", "gray": "gris", "red": "rojo", "orange": "naranja", "yellow": "amarillo", "lime": "lima", "green": "verde", "teal": "verde azulado", "sky": "celeste",
  "blue": "azul", "navy": "azul marino", "purple": "morado", "pink": "rosa", "brown": "marrón", "beige": "beis",
  "slate": "gris pizarra", "tan": "canela", "maroon": "granate", "salmon": "salmón", "ochre": "ocre", "olive": "verde oliva", "turquoise": "turquesa", "lavender": "lavanda",
  "10 famous paintings, simplified: The Starry Night, The Great Wave, Mona Lisa, The Scream and more": "10 cuadros famosos, simplificados: La noche estrellada, La gran ola, La Gioconda, El grito y más",
  "Painting": "Cuadro", "Artist": "Artista", "Year": "Año" });
rx(String.raw`Brush size (\d+) px`, "Tamaño del pincel: $1 px");
rx(String.raw`(Easy|Normal|Masterpiece) · (${NUM})`, (m, t, v) => `${ART_ES_TIER[t]} · ${v}`);
rx(String.raw`(Easy|Normal|Masterpiece): (.+)\. You earn your match % of (${NUM}): an 85% copy is worth (${NUM})\. Under (\d+)% it can't be sold or kept\.`,
  (m, t, d, v, w, u) => `${ART_ES_TIER[t]}: ${ES[d] || esq(d) || d}. Ganas tu % de parecido de ${v}: una copia al 85 % vale ${w}. Por debajo del ${u} % no se puede vender ni guardar.`);
rx(String.raw`(Easy|Normal|Masterpiece) paintings are now unlocked in the Art studio!`, (m, t) => `¡Ya puedes pintar cuadros de nivel ${ART_ES_TIER[t].toLowerCase()} en el Estudio de arte!`);
rx(String.raw`Original · (\S+) (${ART_RX_MASTER}) \((.+), (\d+)\)`, (m, e, n, a, y) => `Original · ${e} ${ART_ES_MASTER[n]} (${a}, ${y})`);
hrx(String.raw`A collector wants a copy of (?:(\S+) <b>(${ART_RX_MASTER})<\/b> \((.+?)\)|this (\S+) <b>(Normal|Masterpiece)<\/b> painting) and pays <b>×(\d+)<\/b>: up to (${NUM})\. Time left: <b>(.+)<\/b>\.`,
  (m, e, n, a, e2, t, x, v, c) => `Un coleccionista quiere una copia de ${n ? `${e} <b>${ART_ES_MASTER[n]}</b> (${a})` : `este cuadro ${e2} <b>${ART_ES_TIER[t].toLowerCase()}</b>`} y paga <b>×${x}</b>: hasta ${v}. Tiempo restante: <b>${c}</b>.`);
hrx(String.raw`Thank you! A new commission in <b>(.+)<\/b>\.`, "¡Gracias! Nuevo encargo en <b>$1</b>.");
hrx(String.raw`📜 <b>Daily commission:<\/b> unlock 🟡 Normal paintings to get a daily commission \(×(\d+) value\)\.`, "📜 <b>Encargo diario:</b> desbloquea los cuadros 🟡 normales para recibir un encargo diario (×$1 de valor).");
hrx(String.raw`(.+) Worth <b>(${NUM})<\/b> \(([\d.,]+)% of (${NUM})(, 📜 commission ×(\d+))?\)\.`, (m, p, v, pc, f, c, x) => `${ES[p] || p} Valor <b>${v}</b> (${pc.replace(".", ",")} % de ${f}${c ? `, 📜 encargo ×${x}` : ""}).`);
hrx(String.raw`🔥 <b>Where it differs:<\/b> red marks the parts that don't match the original \((\d+)% of the picture\)\.`, "🔥 <b>Dónde difiere:</b> el rojo marca las partes que no coinciden con el original ($1 % del cuadro).");
rx(String.raw`Commission delivered! The collector paid ×(\d+): (${NUM})\.`, "¡Encargo entregado! El coleccionista ha pagado ×$1: $2.");
rx(String.raw`Keep in collection \((\d+)\/(\d+)\)`, "Guardar en la colección ($1/$2)");
rx(String.raw`(Starter|Easy|Normal|Masterpiece) painting`, (m, t) => `Cuadro ${ART_ES_TIER[t].toLowerCase()}`);
rx(String.raw`Easy (${NUM}) · 🟡 Normal (${NUM}) · 🏛️ Masterpiece (${NUM}) \(you earn your match %; at least (\d+)% to sell or keep\)`,
  (m, a, b, c, u) => `Fácil ${a} · 🟡 Normal ${b} · 🏛️ Obra maestra ${c} (ganas tu % de parecido; al menos el ${u} % para vender o guardar)`);
hrx(String.raw`🟡 Normal unlocks after you submit \(sell or keep\) (\d+) Easy paintings; 🏛️ Masterpiece unlocks after (\d+) Normal paintings\.`, "🟡 Normal se desbloquea al entregar (vender o guardar) $1 cuadros fáciles; 🏛️ Obra maestra, tras $2 cuadros normales.");
H("Simplified versions of famous old paintings (all old enough to be free for everyone to use), drawn in the game's 24 colours:", "Versiones simplificadas de cuadros antiguos famosos (todos tan antiguos que cualquiera puede usarlos), dibujadas con los 24 colores del juego:");
hrx(String.raw`Every 24 hours a collector asks for one specific painting \(🟡 Normal, or a 🏛️ Masterpiece once they are open\) and pays <b>×(\d+)<\/b> its value\. Press 🖌️ Paint it in the studio, then sell or keep a copy of at least (\d+)% before the time runs out\. One delivery per commission\.`,
  "Cada 24 horas un coleccionista pide un cuadro concreto (🟡 normal, o una 🏛️ obra maestra cuando estén abiertas) y paga <b>×$1</b> su valor. Pulsa 🖌️ Pintarlo en el estudio y después vende o guarda una copia de al menos el $2 % antes de que se acabe el tiempo. Una entrega por encargo.");
hrx(String.raw`Your copy is worth <b>match % × the full value<\/b>: an 80% copy of a Normal painting is worth (${NUM})\. A copy under <b>(\d+)%<\/b> can't be sold or kept: keep working on it or start a new one\. There is no timer\.`,
  "Tu copia vale <b>% de parecido × el valor completo</b>: una copia al 80 % de un cuadro normal vale $1. Una copia por debajo del <b>$2 %</b> no se puede vender ni guardar: sigue trabajando en ella o empieza otra. No hay límite de tiempo.");
ES["Drag to draw a straight line in the brush size and tip. Hold Shift for straight 45° angles"] = "Arrastra para trazar una línea recta con el tamaño y la punta del pincel. Mantén Mayús para ángulos de 45°";
ES["Click the original (or your copy) to take that colour"] = "Haz clic en el original (o en tu copia) para coger ese color";
ES["Turn it on and everything you paint is also painted on the other side, flipped left ↔ right"] = "Actívalo y todo lo que pintes se pinta también al otro lado, volteado izquierda ↔ derecha";
hrx(String.raw`🔥 After you submit, a <b>heatmap<\/b> shows in red where your copy doesn't match the original\.`, "🔥 Al entregar, un <b>mapa de calor</b> muestra en rojo dónde tu copia no coincide con el original.");
ES["Line"] = "Línea";
H("🎨 <b>Art Gallery update!</b> New tiers: 🟢 Easy (kid-style drawings), 🟡 Normal (detailed scenes) and the new 🏛️ <b>Masterpiece</b> tier: copy 10 famous paintings like The Starry Night, The Great Wave, Mona Lisa and The Scream (opens after 10 Normal paintings). The old 3-shape tier is retired.",
  "🎨 <b>¡Novedades en la Galería de arte!</b> Nuevos niveles: 🟢 Fácil (dibujos infantiles), 🟡 Normal (escenas detalladas) y el nuevo nivel 🏛️ <b>Obra maestra</b>: copia 10 cuadros famosos como La noche estrellada, La gran ola, La Gioconda y El grito (se abre tras 10 cuadros normales). El antiguo nivel de 3 formas se retira.");
ES["🖌️ New drawing tools: ➖ Line, 💧 Eyedropper and 🪞 Mirror mode. After you submit, a 🔥 heatmap shows where your copy differs from the original."] =
  "🖌️ Nuevas herramientas de dibujo: ➖ Línea, 💧 Cuentagotas y 🪞 Modo espejo. Al entregar, un 🔥 mapa de calor muestra dónde tu copia difiere del original.";
H("📜 <b>Daily commission</b>: every day a collector asks for one specific painting and pays ×3. You have 24 hours to deliver it.", "📜 <b>Encargo diario</b>: cada día un coleccionista pide un cuadro concreto y paga ×3. Tienes 24 horas para entregarlo.");
ES["🎨 8 new colours in the Art studio palette (24 in all): slate, tan, maroon, salmon, ochre, olive, turquoise and lavender. Every painting now uses them."] =
  "🎨 8 colores nuevos en la paleta del Estudio de arte (24 en total): gris pizarra, canela, granate, salmón, ocre, verde oliva, turquesa y lavanda. Todos los cuadros los usan ahora.";
ES["🏆 Art Gallery achievements now follow the new tiers (Easy, Normal and Masterpiece). Achievements you already have stay unlocked."] =
  "🏆 Los logros de la Galería de arte siguen ahora los nuevos niveles (Fácil, Normal y Obra maestra). Los logros que ya tienes siguen desbloqueados.";
Object.assign(ES, { "Masterpieces": "Obras maestras", "Vincent van Gogh": "Vincent van Gogh", "Katsushika Hokusai": "Katsushika Hokusai", "Edvard Munch": "Edvard Munch",
  "Leonardo da Vinci": "Leonardo da Vinci", "Johannes Vermeer": "Johannes Vermeer", "Claude Monet": "Claude Monet",
  "Simplified versions of famous old paintings (all old enough to be free for everyone to use), drawn in the game's 24 colours": "Versiones simplificadas de cuadros antiguos famosos (todos tan antiguos que cualquiera puede usarlos), dibujadas con los 24 colores del juego" });
rx(String.raw`Normal unlocks after you submit \(sell or keep\) (\d+) Easy paintings; 🏛️ Masterpiece unlocks after (\d+) Normal paintings\.`, "Normal se desbloquea al entregar (vender o guardar) $1 cuadros fáciles; 🏛️ Obra maestra, tras $2 cuadros normales.");
// 🐾🎨 Pip the painter pet
Object.assign(ES, { "A painter wants to join you": "Un pintor quiere vivir contigo", "Adopt Pip": "Adoptar a Pip", "Adopt": "Adoptar", "Pip joined you!": "¡Pip se ha unido a ti!",
  "He set up his easel at the top of the 🖼️ Art Gallery page. Every 15 minutes he paints a 🟡 Normal painting for your collection (he naps in between).":
    "Ha montado su caballete arriba del todo en la página de la 🖼️ Galería de arte. Cada 15 minutos pinta un cuadro 🟡 Normal para tu colección (entre medias, se echa la siesta).",
  "Go and see him": "Ir a verlo", "Later": "Más tarde", "Painted": "Pintados", "Auto-sold": "Vendidos solos", "Last": "Último", "Disturbed": "Molestado",
  "Click him to pet him (he doesn't like it while he's painting!).": "Haz clic en él para acariciarlo (¡no le gusta nada mientras pinta!).",
  "What he does": "Qué hace", "Another pet is out there": "Hay otra mascota por ahí",
  "Lives at the top of the Art Gallery page, next to his easel.": "Vive arriba del todo en la página de la Galería de arte, junto a su caballete.",
  "Every 15 minutes he paints a 🟡 Normal painting: 14 minutes asleep, then 1 minute of painting. His copies are 85–95% matches.":
    "Cada 15 minutos pinta un cuadro 🟡 Normal: 14 minutos dormido y después 1 minuto pintando. Sus copias tienen un parecido del 85–95 %.",
  "The painting goes to your collection. If it's full, he sells it right away. Both count for 🏆 achievements.":
    "El cuadro va a tu colección. Si está llena, lo vende al momento. Ambas cosas cuentan para los 🏆 logros.",
  "He keeps painting while the game is closed (up to 24 hours).": "Sigue pintando con el juego cerrado (hasta 24 horas).",
  "Click him while he sleeps to pet him. Don't poke him while he's painting: he gets a bit grumpy!": "Haz clic en él mientras duerme para acariciarlo. No lo molestes mientras pinta: ¡se pone un poco gruñón!",
  "Pip the painter": "Pip, el pintor",
  "A young alien painter from the Lumerians (🌌 Space Logistics). Once you are 😊 Friendly with them, you can adopt him for 10 paintings from your collection (they count as sold for 🏆 achievements).":
    "Un joven pintor alienígena de los lumerianos (🌌 Logística espacial). Cuando llegues al nivel 😊 Amistosa con ellos, podrás adoptarlo a cambio de 10 cuadros de tu colección (cuentan como vendidos para los 🏆 logros).",
  "He lives at the top of the Mini-games page, next to his easel.": "Vive arriba del todo en la página de la Galería de arte, junto a su caballete.",
  "Every 15 minutes he paints a 🟡 Normal painting: 14 minutes asleep, then 1 minute of painting. His copies are 85–95% matches, worth that part of 100M.":
    "Cada 15 minutos pinta un cuadro 🟡 Normal: 14 minutos dormido y después 1 minuto pintando. Sus copias tienen un parecido del 85–95 % y valen esa parte de 100 M.",
  "The painting goes to your collection; if it's full, he sells it right away. Both count for 🏆 achievements.":
    "El cuadro va a tu colección; si está llena, lo vende al momento. Ambas cosas cuentan para los 🏆 logros.",
  "He keeps painting while the game is closed (up to 24 hours of paintings).": "Sigue pintando con el juego cerrado (hasta 24 horas de cuadros).",
  "Click him while he sleeps to pet him. If you poke him while he's painting, he gets a bit grumpy. Rename him on the 🐾 Pet page.":
    "Haz clic en él mientras duerme para acariciarlo. Si lo molestas mientras pinta, se pone un poco gruñón. Cámbiale el nombre en la página 🐾 Mascota.",
  "Rumour has it an art-loving alien race has a painter who'd love a new home. New friends will also join in future updates.":
    "Se rumorea que una raza alienígena amante del arte tiene un pintor que busca un nuevo hogar. También se unirán nuevos amigos en próximas actualizaciones.",
  "A painter from the stars": "Un pintor de las estrellas" });
H("Become <b>😊 Friendly</b> with the Lumerians and one of their painters may want to come and live with you.",
  "Logra el nivel <b>😊 Amistosa</b> con los lumerianos y puede que uno de sus pintores quiera venirse a vivir contigo.");
H("Pip, a young Lumerian painter, would love to live with you and paint for you. The Lumerians ask <b>10 paintings</b> in return.",
  "A Pip, un joven pintor lumeriano, le encantaría vivir contigo y pintar para ti. Los lumerianos piden <b>10 cuadros</b> a cambio.");
rx(String.raw`Adopt Pip · 🖼️ (\d+) paintings`, "Adoptar a Pip · 🖼️ $1 cuadros");
const pipNumEs = (n) => n.replace(".", ",");
hrx(String.raw`😴 <b>Asleep\.<\/b> Next painting starts in <b>([\d:]+)<\/b>`, "😴 <b>Dormido.</b> El próximo cuadro empieza en <b>$1</b>");
hrx(String.raw`🎨 <b>Painting…<\/b> done in <b>([\d:]+)<\/b>`, "🎨 <b>Pintando…</b> termina en <b>$1</b>");
hrx(String.raw`💰 Auto-sold: <b>([\d.,]+)<\/b> \((.+)\)`, "💰 Vendidos solos: <b>$1</b> ($2)");
rx(String.raw`(\d+(?:\.\d)?)%`, (m, n) => `${pipNumEs(n)} %`);
rx(String.raw`(.+) finished a painting \((\d+\.\d)% match, worth (.+)\)\. It's in your 🖼️ collection\.`, (m, n, sc, v) => `${n} ha terminado un cuadro (parecido del ${pipNumEs(sc)} %, vale ${v}). Ya está en tu 🖼️ colección.`);
rx(String.raw`(.+) finished a painting \((\d+\.\d)%\)\. Your collection is full, so he sold it for (.+)\.`, (m, n, sc, v) => `${n} ha terminado un cuadro (${pipNumEs(sc)} %). Tu colección está llena, así que lo ha vendido por ${v}.`);
rx(String.raw`While you were away, (.+) painted (\d+) paintings?: (\d+) went to your 🖼️ collection(?:, (\d+) sold for (.+))?\.`, (m, n, c, k, sd, v) =>
  `Mientras no estabas, ${n} ha pintado ${c} cuadro${c === "1" ? "" : "s"}: ${k} a tu 🖼️ colección${sd ? `, ${sd} vendido${sd === "1" ? "" : "s"} por ${v}` : ""}.`);
rx(String.raw`Your Lumerian painter( · together since (.+))?`, (m, a, d) => `Tu pintor lumeriano${a ? ` · juntos desde el ${d}` : ""}`);
ES["❌ Pip couldn't be adopted."] = "❌ No se ha podido adoptar a Pip.";
H("🐾 <b>New pet: Pip the painter!</b> Become 😊 Friendly with the Lumerians in 🌌 Space Logistics and adopt him for 10 paintings. He lives at the top of the 🎮 Mini-games page and paints a 🟡 Normal painting (85–95% match) every 15 minutes for your collection, even while the game is closed. Rename him on the 🐾 Pet page.",
  "🐾 <b>Nueva mascota: ¡Pip, el pintor!</b> Logra el nivel 😊 Amistosa con los lumerianos en 🌌 Logística espacial y adóptalo a cambio de 10 cuadros. Vive arriba del todo en la página de 🎮 Minijuegos y pinta un cuadro 🟡 Normal (parecido del 85–95 %) cada 15 minutos para tu colección, incluso con el juego cerrado. Cámbiale el nombre en la página 🐾 Mascota.");
Object.assign(ES, { "A painter in the family": "Un pintor en la familia", "Adopt Pip from the Lumerians": "Adopta a Pip de los lumerianos",
  "Little artist": "Pequeño artista", "Let Pip paint 5 paintings": "Deja que Pip pinte 5 cuadros", "Prolific painter": "Pintor prolífico", "Let Pip paint 50 paintings": "Deja que Pip pinte 50 cuadros",
  "Muse": "Musa", "Pet Pip 100 times": "Acaricia a Pip 100 veces",
  "🏆 4 new 🖼️ Art Gallery achievements for Pip: 🐾 A painter in the family, 🖌️ Little artist, 🎨 Prolific painter and 💜 Muse.": "🏆 4 logros nuevos de 🖼️ Galería de arte para Pip: 🐾 Un pintor en la familia, 🖌️ Pequeño artista, 🎨 Pintor prolífico y 💜 Musa." });
// 🏪 buying alien goods at 💖 Allies
ES["Sell the goods your ships bring home. Prices move every 30 minutes: sell when they are high. The further away a race lives, the more its goods are worth. Once you are 💖 Allies with a race, you can buy its goods here too."] =
  "Vende los bienes que traen tus naves. Los precios cambian cada 30 minutos: vende cuando estén altos. Cuanto más lejos vive una raza, más valen sus bienes. Cuando seas 💖 Aliada de una raza, también podrás comprar aquí sus bienes.";
Object.assign(ES, { "Buy": "Comprar", "Buy here at 💖 Allies": "Compra aquí al llegar a 💖 Aliada", "Bought": "Comprados", "Spent": "Gastado" });
hrx(String.raw`(💖 |\{i\})Buy: <b>(.+)<\/b> each`, "$1Comprar: <b>$2</b> cada uno");
hrx(String.raw`🔒 Buy here at <b>\{i\}Allies<\/b>`, "🔒 Compra aquí al llegar a <b>{i}Aliada</b>");
hrx(String.raw`More goods and faster trips at <b>\{i\}Trusted<\/b> and <b>\{i\}Allies<\/b>\.`, "Más bienes y viajes más rápidos en <b>{i}De confianza</b> y <b>{i}Aliada</b>.");
rx(String.raw`Bought (\S+) (\d+) (${SP_RX_GOOD}) for (.+)\.`, (m, e, n, g, x) => `Has comprado ${e} ${n} ${spG(g)} por ${x}.`);
rx(String.raw`You need (.+) to buy (\d+) (${SP_RX_GOOD})\.`, (m, x, n, g) => `Necesitas ${x} para comprar ${n} ${spG(g)}.`);
ES["🏪 Alien market: once you are 💖 Allies with a race, you can also buy its goods there (handy for gifts to other races). Buying always costs more than selling."] =
  "🏪 Mercado alienígena: cuando seas 💖 Aliada de una raza, también podrás comprar allí sus bienes (útil para regalos a otras razas). Comprar siempre cuesta más que vender.";
ES["Active trade route"] = "Ruta comercial activa";
// 👤 player profile
Object.assign(ES, { "Profile": "Perfil", "Your profile": "Tu perfil", "Visible to other players": "Visible para otros jugadores", "Loading…": "Cargando…",
  "Nickname": "Apodo", "Your nickname": "Tu apodo", "Create profile": "Crear perfil", "Avatar": "Avatar", "Save": "Guardar",
  "Sign-in isn't available right now.": "Ahora mismo no se puede iniciar sesión.",
  "3–16 characters: letters, numbers, spaces and _ . - · Every nickname is unique. Rude names aren't allowed.": "De 3 a 16 caracteres: letras, números, espacios y _ . - · Cada apodo es único. No se permiten nombres groseros.",
  "Pick the emblem of one of your 🎁 reward collections. Unlock more collections (🏆 Achievements → 🎁 Rewards) to get more avatars.": "Elige el emblema de una de tus colecciones de 🎁 recompensas. Desbloquea más colecciones (🏆 Logros → 🎁 Recompensas) para tener más avatares.",
  "Unlock your first 🎁 reward collection (🏆 Achievements → 🎁 Rewards) to choose an avatar.": "Desbloquea tu primera colección de 🎁 recompensas (🏆 Logros → 🎁 Recompensas) para elegir un avatar.",
  "Signing in also keeps a ☁️ cloud copy of your progress, so you can play on other devices.": "Al iniciar sesión también se guarda una copia de tu progreso en la ☁️ nube, para que puedas jugar en otros dispositivos.",
  "Account": "Cuenta",
  "Choose a nickname and an avatar to create your profile.": "Elige un apodo y un avatar para crear tu perfil.",
  "Your nickname needs at least 3 characters.": "Tu apodo necesita al menos 3 caracteres.", "Your nickname can have at most 16 characters.": "Tu apodo puede tener como máximo 16 caracteres.",
  "Use only letters, numbers, spaces and _ . -": "Usa solo letras, números, espacios y _ . -",
  "That nickname isn't allowed. Please choose a friendly one.": "Ese apodo no está permitido. Elige uno amable, por favor.",
  "That nickname is already taken. Try another one.": "Ese apodo ya está cogido. Prueba con otro.",
  "Profiles aren't switched on yet. Please try again later.": "Los perfiles todavía no están activados. Inténtalo más tarde.",
  "Something went wrong. Please try again.": "Algo ha salido mal. Inténtalo de nuevo.",
  "Your profile couldn't be loaded. Check your connection and try again.": "No se ha podido cargar tu perfil. Comprueba tu conexión e inténtalo de nuevo.",
  "Nickname saved.": "Apodo guardado.", "Unlock achievements with a badge picture to choose an avatar.": "Desbloquea logros con insignia para elegir un avatar." });
H("Sign in with Google to create your player profile. Other players will see your <b>nickname</b>, your <b>avatar</b>, your <b>achievements</b> and your <b>prestige count</b>.",
  "Inicia sesión con Google para crear tu perfil de jugador. Otros jugadores verán tu <b>apodo</b>, tu <b>avatar</b>, tus <b>logros</b> y tu <b>número de prestigios</b>.");
hrx(String.raw`🏆 <b>(\d+\/\d+)<\/b> achievements`, "🏆 <b>$1</b> logros");
hrx(String.raw`⭐ Prestige <b>(\d+)<\/b>`, "⭐ Prestigio <b>$1</b>");
rx(String.raw`Show all (\d+)`, "Mostrar los $1");
H("👤 <b>Player profiles!</b> Click the round 👤 button next to ⚙️ Settings, sign in with Google and choose a nickname and an avatar (the emblem of one of your 🎁 reward collections). Other players will see your nickname, avatar, achievements and prestige count.",
  "👤 <b>¡Perfiles de jugador!</b> Pulsa el botón redondo 👤 junto a ⚙️ Ajustes, inicia sesión con Google y elige un apodo y un avatar (el emblema de una de tus colecciones de 🎁 recompensas). Otros jugadores verán tu apodo, tu avatar, tus logros y tu número de prestigios.");
H("👤 <b>Profile</b> (the round button next to ⚙️): once signed in, choose a nickname and an avatar (the emblem of one of your 🎁 reward collections). Other players see your nickname, avatar, achievements and prestige count. Nicknames are unique, and rude ones aren't allowed. Your first nickname is free; changing it later (✏️ next to your name) costs 100 gcoin.",
  "👤 <b>Perfil</b> (el botón redondo junto a ⚙️): con la sesión iniciada, elige un apodo y un avatar (el emblema de una de tus colecciones de 🎁 recompensas). Otros jugadores ven tu apodo, tu avatar, tus logros y tu número de prestigios. Los apodos son únicos y no se permiten los groseros. Tu primer apodo es gratis; cambiarlo después (✏️ junto a tu nombre) cuesta 100 gcoin.");
Object.assign(ES, { "Change nickname": "Cambiar apodo", "Cancel": "Cancelar",
  "Your first nickname is free. Changing it later costs 100 gcoin.": "Tu primer apodo es gratis. Cambiarlo después cuesta 100 gcoin." });
rx(String.raw`Change · (.+)`, "Cambiar · $1");
hrx(String.raw`Changing your nickname costs <b>(.+?)<\/b>\.( You have (.+)\.)?`, (m, c, y, h) => `Cambiar tu apodo cuesta <b>${c}</b>.${y ? ` Tienes ${h}.` : ""}`);
rx(String.raw`You need (.+) to change your nickname\.`, "Necesitas $1 para cambiar tu apodo.");
rx(String.raw`Nickname changed \(−(.+)\)\.`, "Apodo cambiado (−$1).");
ES["You can change your nickname only once a day. Please try again tomorrow."] = "Solo puedes cambiar tu apodo una vez al día. Inténtalo de nuevo mañana.";
Object.assign(ES, { "Your save couldn't be loaded": "No se ha podido cargar tu partida", "Your cloud save couldn't be loaded": "No se ha podido cargar tu partida en la nube",
  "The saved game in this browser was changed outside the game, so it was not loaded.": "La partida guardada en este navegador se ha modificado fuera del juego, así que no se ha cargado.",
  "Your last automatic backup was loaded instead.": "En su lugar se ha cargado tu última copia de seguridad automática.",
  "A new game was started. If you play with a Google account, sign in (👤 Profile) to get your ☁️ cloud save back.": "Se ha empezado una partida nueva. Si juegas con una cuenta de Google, inicia sesión (👤 Perfil) para recuperar tu partida de la ☁️ nube.",
  "The cloud save was changed outside the game, so it was not loaded. This device's progress is kept and saved to the cloud again.": "La partida en la nube se ha modificado fuera del juego, así que no se ha cargado. Se conserva el progreso de este dispositivo y se vuelve a guardar en la nube." });
// 👥 friends
Object.assign(ES, { "Friends": "Amigos", "Friend requests": "Solicitudes de amistad", "Friend code": "Código de amigo", "Copy": "Copiar", "Find players": "Buscar jugadores",
  "Your friend code": "Tu código de amigo", "Share it so friends can find you.": "Compártelo para que tus amigos te encuentren.", "Nickname or friend code": "Apodo o código de amigo",
  "Search": "Buscar", "Searching…": "Buscando…", "No players found.": "No se ha encontrado ningún jugador.", "Online": "En línea", "Offline": "Desconectado",
  "Accept": "Aceptar", "Decline": "Rechazar", "Add friend": "Añadir amigo", "Request sent": "Solicitud enviada", "Requests you sent": "Solicitudes que has enviado",
  "No friends yet. Search for a nickname or a friend code above.": "Todavía no tienes amigos. Busca un apodo o un código de amigo arriba.",
  "You are now friends!": "¡Ahora sois amigos!", "Request declined.": "Solicitud rechazada.", "Request cancelled.": "Solicitud cancelada.", "Friend removed.": "Amigo eliminado.",
  "Pets": "Mascotas", "No pets yet.": "Todavía no tiene mascotas.", "Baby dragon-moth": "Bebé dragón-polilla", "Remove friend": "Eliminar amigo", "Remove": "Eliminar",
  "You will no longer be friends. You can send a new request later.": "Dejaréis de ser amigos. Podrás enviar una nueva solicitud más adelante.",
  "Create your profile first (👤 Profile tab: choose a nickname). Then you can add friends.": "Primero crea tu perfil (pestaña 👤 Perfil: elige un apodo). Después podrás añadir amigos.",
  "Friends aren't switched on yet. Please try again later.": "Los amigos todavía no están activados. Inténtalo más tarde.",
  "You have too many requests waiting. Cancel some first.": "Tienes demasiadas solicitudes pendientes. Cancela algunas primero.",
  "Your friend list is full (200 friends).": "Tu lista de amigos está llena (200 amigos).", "There is already a request between you two.": "Ya hay una solicitud entre vosotros dos." });
hrx(String.raw`(👥 |\{i\})Friends <span>(\d+)<\/span>`, "$1Amigos <span>$2</span>");
hrx(String.raw`(📨 |\{i\})Friend requests <span>(\d+)<\/span>`, "$1Solicitudes de amistad <span>$2</span>");
hrx(String.raw`<span><\/span> Online`, "<span></span> En línea");
hrx(String.raw`<span><\/span> Offline`, "<span></span> Desconectado");
hrx(String.raw`<span><\/span> Last seen (\d+) (min|h|days) ago`, (m, n, u) => `<span></span> Visto por última vez hace ${n} ${u === "days" ? (n === "1" ? "día" : "días") : u}`);
rx(String.raw`Your friends \((\d+)\)`, "Tus amigos ($1)");
rx(String.raw`(\d+) online`, "$1 en línea");
rx(String.raw`(\d+) (min|h|days) ago`, (m, n, u) => `hace ${n} ${u === "days" ? (n === "1" ? "día" : "días") : u}`);
rx(String.raw`Friend request sent to (.+)\.`, "Solicitud de amistad enviada a $1.");
rx(String.raw`Remove (.+)\?`, "¿Eliminar a $1?");
rx(String.raw`Friend code (\w+) copied\.`, "Código de amigo $1 copiado.");
rx(String.raw`Your friend code: (\w+)`, "Tu código de amigo: $1");
H("👥 <b>Friends!</b> In 👤 Profile → 👥 Friends, find players by nickname or by their friend code, send requests, and see who is 🟢 online. Click a friend to see their avatar, achievements, prestige and pets.",
  "👥 <b>¡Amigos!</b> En 👤 Perfil → 👥 Amigos, busca jugadores por su apodo o su código de amigo, envía solicitudes y mira quién está 🟢 en línea. Pulsa en un amigo para ver su avatar, sus logros, sus prestigios y sus mascotas.");
H("👥 <b>Friends</b> (👤 Profile → 👥 Friends): find players by nickname or by their 8-letter friend code (yours is on your profile), send a friend request, and accept or decline the ones you get. 🟢 means the friend is playing right now. Click a friend to see their avatar, achievements, prestige and pets.",
  "👥 <b>Amigos</b> (👤 Perfil → 👥 Amigos): busca jugadores por su apodo o por su código de amigo de 8 caracteres (el tuyo está en tu perfil), envía solicitudes de amistad y acepta o rechaza las que recibas. 🟢 significa que ese amigo está jugando ahora mismo. Pulsa en un amigo para ver su avatar, sus logros, sus prestigios y sus mascotas.");
Object.assign(ES, { "You finished the game!": "¡Has terminado el juego!", "That was your 4th and final prestige. No more resets are possible.": "Ese ha sido tu 4.º y último prestigio. Ya no se puede reiniciar más.",
  "You can keep playing as long as you like: collect the remaining achievements and enjoy your empire!": "Puedes seguir jugando todo lo que quieras: consigue los logros que te faltan y disfruta de tu imperio.", "Keep playing": "Seguir jugando" });
Object.assign(ES, { "Game saved, also in the ☁️ cloud!": "¡Partida guardada, también en la ☁️ nube!", "Saved on this device. ❌ The cloud save failed.": "Guardada en este dispositivo. ❌ Ha fallado el guardado en la nube." });
// ⚔️ online casino (duels)
Object.assign(ES, { "Online casino": "Casino online", "Play against your friends. The winner takes the other player's bet.": "Juega contra tus amigos. El ganador se lleva la apuesta del otro.",
  "Rock Paper Scissors": "Piedra, papel o tijera", "Dice Battle": "Batalla de dados",
  "Best of 3. Rock beats scissors, scissors beat paper, paper beats rock. A tie is played again.": "Al mejor de 3. La piedra gana a la tijera, la tijera al papel y el papel a la piedra. Un empate se vuelve a jugar.",
  "Best of 3. Both roll 2 dice: the higher total wins the round. A tie is rolled again.": "Al mejor de 3. Ambos tiran 2 dados: gana la ronda el total más alto. Un empate se vuelve a tirar.",
  "1. Choose a game": "1. Elige un juego", "2. Your bet": "2. Tu apuesta", "3. Challenge a friend": "3. Reta a un amigo", "Challenge": "Retar", "Bet": "Apuesta",
  "You have no friends to challenge yet. Add some in 👤 Profile → 👥 Friends.": "Todavía no tienes amigos a los que retar. Añádelos en 👤 Perfil → 👥 Amigos.",
  "VS": "VS", "Pick your hand!": "¡Elige tu mano!", "Roll your dice!": "¡Tira tus dados!", "Rock": "Piedra", "Paper": "Papel", "Scissors": "Tijera", "Roll": "Tirar",
  "Give up": "Rendirse", "Give up?": "¿Rendirte?", "Keep playing": "Seguir jugando", "Draw! Play again.": "¡Empate! Otra vez.", "Same total! Roll again.": "¡Mismo total! Tira otra vez.",
  "You win this round!": "¡Ganas esta ronda!", "They win this round.": "Tu rival gana esta ronda.", "Back to the online casino": "Volver al casino online",
  "Your friend left the duel.": "Tu amigo ha abandonado el duelo.", "You were away for too long.": "Has estado fuera demasiado tiempo.", "Your friend gave up.": "Tu amigo se ha rendido.", "You gave up.": "Te has rendido.",
  "You've been challenged!": "¡Te han retado!", "Decline": "Rechazar", "Accept": "Aceptar", "Expires in": "Caduca en", "s": "s",
  "You can only challenge your friends.": "Solo puedes retar a tus amigos.", "Your friend isn't online right now.": "Tu amigo no está en línea ahora mismo.",
  "You don't have enough money for this bet.": "No tienes suficiente dinero para esta apuesta.", "Your friend doesn't have enough money for this bet.": "Tu amigo no tiene suficiente dinero para esta apuesta.",
  "You already have a challenge or a duel going.": "Ya tienes un reto o un duelo en marcha.", "Your friend is already in a duel.": "Tu amigo ya está en un duelo.", "Choose a bet of at least 1.": "Elige una apuesta de al menos 1.",
  "This challenge has expired.": "Este reto ha caducado.", "This challenge isn't open any more.": "Este reto ya no está disponible.",
  "The online casino isn't switched on yet. Please try again later.": "El casino online todavía no está activado. Inténtalo más tarde.",
  "Sign in with Google and create your profile to play against your friends.": "Inicia sesión con Google y crea tu perfil para jugar contra tus amigos.",
  "Create your profile first (👤 Profile: choose a nickname). Then add friends and challenge them.": "Primero crea tu perfil (👤 Perfil: elige un apodo). Después añade amigos y rétalos.",
  "Open my profile": "Abrir mi perfil",
  "First blood": "Primera sangre", "Win a Rock Paper Scissors duel against a friend": "Gana un duelo de piedra, papel o tijera contra un amigo",
  "Hand master": "Maestro de la mano", "Win 5 Rock Paper Scissors duels": "Gana 5 duelos de piedra, papel o tijera",
  "Untouchable hand": "Mano intocable", "Win 20 Rock Paper Scissors duels": "Gana 20 duelos de piedra, papel o tijera",
  "Lucky roll": "Tirada de suerte", "Win a Dice Battle against a friend": "Gana una batalla de dados contra un amigo",
  "High roller duel": "Duelo de altos vuelos", "Win 5 Dice Battles": "Gana 5 batallas de dados", "Dice king": "Rey de los dados", "Win 20 Dice Battles": "Gana 20 batallas de dados" });
const duGameEs = (g) => ES[g] || g;
rx(String.raw`You have (.+)\. Your friend must have at least the same\. The winner gets the other player's bet\.`, "Tienes $1. Tu amigo debe tener al menos lo mismo. El ganador se lleva la apuesta del otro.");
hrx(String.raw`✊ Rock Paper Scissors: <b>(\d+)<\/b> won · <b>(\d+)<\/b> lost`, "✊ Piedra, papel o tijera: <b>$1</b> ganados · <b>$2</b> perdidos");
hrx(String.raw`🎲 Dice Battle: <b>(\d+)<\/b> won · <b>(\d+)<\/b> lost`, "🎲 Batalla de dados: <b>$1</b> ganadas · <b>$2</b> perdidas");
hrx(String.raw`💰 Won <b>(.+?)<\/b> · lost <b>(.+?)<\/b>`, "💰 Ganado <b>$1</b> · perdido <b>$2</b>");
hrx(String.raw`⏳ Waiting for <span>(.+?)<\/span> to accept…`, "⏳ Esperando a que <span>$1</span> acepte…");
hrx(String.raw`⏳ Waiting for <span>(.+?)<\/span>…`, "⏳ Esperando a <span>$1</span>…");
hrx(String.raw`(Rock Paper Scissors|Dice Battle \(best of 5\)|Dice Battle|Bluff Chest|Race to 21|Race to 42|Safe Cracker) · bet (.+) · expires in <span>(\d*)<\/span> s`, (m, g, b, t) => `${duGameEs(g)} · apuesta ${b} · caduca en <span>${t}</span> s`);
rx(String.raw`Round (\d+) · Bet (.+)`, "Ronda $1 · Apuesta $2");
rx(String.raw`You won the duel! \+(.+)`, "¡Has ganado el duelo! +$1");
rx(String.raw`You lost the duel\. −(.+)`, "Has perdido el duelo. −$1");
hrx(String.raw`challenges you to <b>(.+?)<\/b> for <b>(.+?)<\/b>\.`, (m, g, b) => `te reta a <b>${duGameEs(g)}</b> por <b>${b}</b>.`);
rx(String.raw`(Best of 3\. .+?) The winner gets the other player's bet\.`, (m, r) => `${ES[r] || r} El ganador se lleva la apuesta del otro.`);
hrx(String.raw`You need (.+?) to accept \(you have (.+?)\)\.`, "Necesitas $1 para aceptar (tienes $2).");
hrx(String.raw`Your friend wins the duel and your bet of <b>(.+?)<\/b>\.`, "Tu amigo gana el duelo y tu apuesta de <b>$1</b>.");
rx(String.raw`Your duel with (.+) has started!`, "¡Tu duelo con $1 ha empezado!");
rx(String.raw`You won your (Rock Paper Scissors|Dice Battle \(best of 5\)|Dice Battle|Bluff Chest|Race to 21|Race to 42|Safe Cracker) duel against (.+): \+(.+)!`, (m, g, n, x) => `Has ganado tu duelo de ${duGameEs(g).toLowerCase()} contra ${n}: +${x}!`);
rx(String.raw`You lost your (Rock Paper Scissors|Dice Battle \(best of 5\)|Dice Battle|Bluff Chest|Race to 21|Race to 42|Safe Cracker) duel against (.+): −(.+)\.`, (m, g, n, x) => `Has perdido tu duelo de ${duGameEs(g).toLowerCase()} contra ${n}: −${x}.`);
H("⚔️ <b>Online casino!</b> In 🎰 Casino → ⚔️ Online casino, challenge a friend who is online to ✊ Rock Paper Scissors or 🎲 Dice Battle and choose your bet. Best of 3: the winner takes the other player's bet. 6 new achievements.",
  "⚔️ <b>¡Casino online!</b> En 🎰 Casino → ⚔️ Casino online, reta a un amigo que esté en línea a ✊ piedra, papel o tijera o a 🎲 batalla de dados y elige tu apuesta. Al mejor de 3: el ganador se lleva la apuesta del otro. 6 logros nuevos.");
Object.assign(ES, {
  "Rock Paper Scissors: best of 3 rounds; a tie is played again. Dice Battle: best of 3 or 5 (chosen when you challenge). Each round, both pick 2 to 5 dice in secret and roll: any 1 scores 0, otherwise the total counts, and the higher score wins the round (a tie is rolled again). More dice score more but roll a 1 more often, so there's no best choice. Hold Roll to shake the dice.": "Piedra, papel o tijera: al mejor de 3 rondas; un empate se vuelve a jugar. Batalla de dados: al mejor de 3 o de 5 (se elige al retar). En cada ronda, ambos eligen en secreto de 2 a 5 dados y tiran: si sale algún 1 se puntúa 0, si no cuenta el total, y gana la ronda la puntuación más alta (un empate se vuelve a tirar). Más dados suman más pero sacan un 1 más a menudo, así que no hay una elección mejor. Mantén pulsado Tirar para agitar los dados.",
  "You have 15 seconds per move: no pick in time means a random one. Leaving the duel for 30 seconds loses it.": "Tienes 15 segundos por jugada: si no eliges a tiempo, se elige al azar. Si abandonas el duelo 30 segundos, lo pierdes.",
  "The winner gets the other player's bet (paid from your money, not casino chips). The server keeps picks secret and rolls the dice, so nobody can cheat.": "El ganador se lleva la apuesta del otro (se paga con tu dinero, no con fichas del casino). El servidor mantiene en secreto las elecciones y tira los dados, así que nadie puede hacer trampas.",
  "A challenge expires after 60 seconds.": "Un reto caduca a los 60 segundos." });
H("On the left of the Casino, <b>Online casino</b> lets you play against your friends (👤 Profile → 👥 Friends). Pick a game (✊ Rock Paper Scissors, 🎲 Dice Battle, 💰 Bluff Chest, 🏁 Race to 42 or 🔐 Safe Cracker), choose a bet and challenge a friend who is 🟢 online; both of you need at least the bet in money.",
  "A la izquierda del Casino, el <b>Casino online</b> te permite jugar contra tus amigos (👤 Perfil → 👥 Amigos). Elige un juego (✊ piedra, papel o tijera, 🎲 batalla de dados, 💰 cofre farol, 🏁 carrera a 42 o 🔐 revientacajas), decide la apuesta y reta a un amigo que esté 🟢 en línea; los dos necesitáis tener al menos esa cantidad de dinero.");
ES["🪙 Every box where you type an amount of money now has a coin switch (bcoin, scoin or gcoin), so you don't have to count zeros. Your choice is remembered."] =
  "🪙 Todas las casillas donde escribes una cantidad de dinero tienen ahora un selector de moneda (bcoin, scoin o gcoin), para que no tengas que contar ceros. Se recuerda tu elección.";
Object.assign(ES, { "ship free": "nave libre", "ships free": "naves libres", "Free ships": "Naves libres" });
// ⚔️ duel fee
Object.assign(ES, { "Play against your friends. The winner takes both bets minus a 2% fee.": "Juega contra tus amigos. El ganador se lleva las dos apuestas menos una comisión del 2 %.",
  "⚔️ Online casino: duels now have a 2% fee. The winner takes both bets minus 2% (a win pays +96% of the bet, a loss costs the bet).": "⚔️ Casino online: los duelos tienen ahora una comisión del 2 %. El ganador se lleva las dos apuestas menos el 2 % (ganar paga +96 % de la apuesta y perder cuesta la apuesta).",
  "The winner takes both bets minus a 2% fee, so a win pays +96% of the bet and a loss costs the bet (paid from your money, not casino chips). The server keeps picks secret and rolls the dice, so nobody can cheat.": "El ganador se lleva las dos apuestas menos una comisión del 2 %, así que ganar paga +96 % de la apuesta y perder cuesta la apuesta (se paga con tu dinero, no con fichas del casino). El servidor mantiene en secreto las elecciones y tira los dados, así que nadie puede hacer trampas." });
rx(String.raw`You have (.+)\. Your friend must have at least the same\. The winner takes both bets minus a 2% fee\.`, "Tienes $1. Tu amigo debe tener al menos lo mismo. El ganador se lleva las dos apuestas menos una comisión del 2 %.");
rx(String.raw`((?:Best of 3\.|First to 3\.|Take turns) .+?) The winner takes both bets minus a 2% fee\.`, (m, r) => `${ES[r] || r} El ganador se lleva las dos apuestas menos una comisión del 2 %.`);
hrx(String.raw`🏆 Win: <b>(.+?)<\/b> · 💸 Lose: <b>(.+?)<\/b>( · ⭐ <b>(.+?)<\/b> Gambler XP)?`, (m, w, l, x, xp) => `🏆 Si ganas: <b>${w}</b> · 💸 Si pierdes: <b>${l}</b>${x ? ` · ⭐ <b>${xp}</b> de XP de jugador` : ""}`);
// 💰 Bluff Chest & 🏁 Race to 21
Object.assign(ES, { "Bluff Chest": "Cofre farol", "Race to 21": "Carrera a 21",
  "First to 3. Take turns hiding the coin in one of 3 chests while the other guesses. Found: the guesser scores. Missed: the hider scores.": "Gana quien llegue a 3. Por turnos, uno esconde la moneda en uno de los 3 cofres y el otro adivina. Si la encuentra, puntúa quien adivina; si falla, puntúa quien la esconde.",
  "Take turns rolling a die as often as you dare, then Bank your points. Rolling a 1 loses this turn's points. First to 21 wins.": "Por turnos, tira el dado tantas veces como te atrevas y después guarda tus puntos. Si sacas un 1, pierdes los puntos de ese turno. Gana quien llegue a 21.",
  "Hide your coin: pick a chest!": "Esconde tu moneda: ¡elige un cofre!", "Find the coin: pick a chest!": "Encuentra la moneda: ¡elige un cofre!",
  "They found your coin!": "¡Han encontrado tu moneda!", "You found the coin!": "¡Has encontrado la moneda!", "They missed: your coin stays hidden!": "Han fallado: ¡tu moneda sigue escondida!", "Empty! The coin was elsewhere.": "¡Vacío! La moneda estaba en otro cofre.",
  "Your turn: roll the die!": "Tu turno: ¡tira el dado!", "Bank": "Guardar",
  "Treasure hunter": "Cazatesoros", "Win a Bluff Chest duel against a friend": "Gana un duelo de cofre farol contra un amigo", "Master of bluff": "Maestro del farol", "Win 5 Bluff Chest duels": "Gana 5 duelos de cofre farol",
  "Pirate king": "Rey pirata", "Win 20 Bluff Chest duels": "Gana 20 duelos de cofre farol", "Off the line": "Buena salida", "Win a Race to 42 against a friend": "Gana una carrera a 42 contra un amigo",
  "Risk taker": "Amante del riesgo", "Win 5 Races to 42": "Gana 5 carreras a 42", "Race champion": "Campeón de carreras", "Win 20 Races to 42": "Gana 20 carreras a 42" });
hrx(String.raw`💰 Bluff Chest: <b>(\d+)<\/b> won · <b>(\d+)<\/b> lost`, "💰 Cofre farol: <b>$1</b> ganados · <b>$2</b> perdidos");
hrx(String.raw`🏁 Race to 42: <b>(\d+)<\/b> won · <b>(\d+)<\/b> lost`, "🏁 Carrera a 42: <b>$1</b> ganadas · <b>$2</b> perdidas");
rx(String.raw`First to (21|42) · Bet (.+)`, "Gana quien llegue a $1 · Apuesta $2");
hrx(String.raw`🎲 This turn: <b>(\d+)<\/b> points\. Roll again or Bank\?`, "🎲 Este turno: <b>$1</b> puntos. ¿Tiras otra vez o guardas?");
hrx(String.raw`⏳ <span>(.+?)<\/span>'s turn: <b>(\d+)<\/b> points this turn…`, "⏳ Turno de <span>$1</span>: <b>$2</b> puntos este turno…");
hrx(String.raw`⏳ <span>(.+?)<\/span>'s turn…`, "⏳ Turno de <span>$1</span>…");
rx(String.raw`You rolled a 1 and lost (\d+) points!`, "¡Has sacado un 1 y has perdido $1 puntos!");
hrx(String.raw`💥 <span>(.+?)<\/span> rolled a 1 and lost (\d+) points!`, "💥 <span>$1</span> ha sacado un 1 y ha perdido $2 puntos!");
rx(String.raw`You banked (\d+) points\.`, "Has guardado $1 puntos.");
hrx(String.raw`💰 <span>(.+?)<\/span> banked (\d+) points\.`, "💰 <span>$1</span> ha guardado $2 puntos.");
rx(String.raw`Bank \+(\d+)`, "Guardar +$1");
H("⚔️ <b>2 new online casino games!</b> 💰 <b>Bluff Chest</b>: hide the coin in one of 3 chests or find your friend's (first to 3). 🏁 <b>Race to 21</b>: roll as often as you dare, but a 1 loses the turn's points. 6 new achievements.",
  "⚔️ <b>¡2 juegos nuevos en el casino online!</b> 💰 <b>Cofre farol</b>: esconde la moneda en uno de 3 cofres o encuentra la de tu amigo (gana quien llegue a 3). 🏁 <b>Carrera a 21</b>: tira tantas veces como te atrevas, pero un 1 te hace perder los puntos del turno. 6 logros nuevos.");
H("💰 <b>Bluff Chest</b>: each round one player hides the coin in one of 3 chests and may put a sparkle on any chest (a tip or a trick); then the other guesses (roles swap every round). Found: the guesser scores; missed: the hider scores. First to 3 wins, but both always hide equally often: if the score is tied after a pair of rounds, keep going.",
  "💰 <b>Cofre farol</b>: en cada ronda un jugador esconde la moneda en uno de 3 cofres y puede poner un destello en cualquier cofre (una pista o una trampa); después el otro adivina (los papeles se cambian cada ronda). Si la encuentra, puntúa quien adivina; si falla, puntúa quien esconde. Gana quien llegue a 3, pero ambos esconden siempre las mismas veces: si hay empate tras un par de rondas, se sigue jugando.");
H("🏁 <b>Race to 42</b>: take turns. On your turn, roll the die as often as you like and press <b>Bank</b> to add the turn's points to your total. Rolling a 1 loses this turn's points and ends your turn. The first to 42 wins. To keep it fair, the second to roll starts with 4 points. If your 15 seconds run out, you bank automatically.",
  "🏁 <b>Carrera a 42</b>: por turnos. En tu turno, tira el dado tantas veces como quieras y pulsa <b>Guardar</b> para sumar los puntos del turno a tu total. Si sacas un 1, pierdes los puntos de ese turno y se acaba tu turno. Gana quien llegue a 42. Para que sea justo, quien tira en segundo lugar empieza con 4 puntos. Si se acaban tus 15 segundos, se guardan automáticamente.");
Object.assign(ES, { "Pick a starter avatar or the emblem of one of your 🎁 reward collections. Unlock more collections (🏆 Achievements → 🎁 Rewards) to get more avatars.": "Elige un avatar inicial o el emblema de una de tus colecciones de 🎁 recompensas. Desbloquea más colecciones (🏆 Logros → 🎁 Recompensas) para tener más avatares.",
  "Painter mouse": "Ratón pintor", "Champion bulldog": "Bulldog campeón", "Tycoon lion": "León magnate", "Rift Warden": "Guardián de la Grieta", "Ancient One": "Ancestral", "Street racer": "Piloto callejero", "Lucky cat": "Gato de la suerte", "Penguin banker": "Pingüino banquero", "Coin turtle": "Tortuga de monedas", "Bunny gambler": "Conejo apostador",
  "👤 6 new starter avatars for your profile: everyone can pick them, even without unlocked rewards.": "👤 6 avatares iniciales nuevos para tu perfil: todos pueden elegirlos, aunque no tengan recompensas desbloqueadas." });
// 🎰 casino: playing straight from your money
Object.assign(ES, { "Bet your money on table games": "Apuesta tu dinero en juegos de mesa", "money": "dinero",
  "Your money: you bet straight from it": "Tu dinero: apuestas directamente con él",
  "🎰 No more casino chips: you now bet straight from your money, and wins go straight back to it. Any chips you had were turned back into money.": "🎰 Se acabaron las fichas del casino: ahora apuestas directamente con tu dinero y las ganancias vuelven directamente a él. Las fichas que tenías se han convertido en dinero." });
rx(String.raw`Not enough money to repeat \((${NUM}) needed\)\.`, "No tienes suficiente dinero para repetir (hacen falta $1).");
rx(String.raw`Not enough money \(Ante \+ Blind = (${NUM})\)\.`, "No tienes suficiente dinero (ante + ciega = $1).");
rx(String.raw`Not enough money to raise (${NUM})\.`, "No tienes suficiente dinero para subir $1.");
rx(String.raw`Not enough money to buy the bonus \((${NUM})\)\.`, "No tienes suficiente dinero para comprar el bono ($1).");
rx(String.raw`Have (\d+) (scoin|gcoin|pcoin) on hand`, "Ten $1 $2 en mano");
Object.assign(ES, { "Shield active": "Escudo activo", "Gold ball! You climbed and got a shield against the next red ball.": "¡Bola dorada! Has subido y tienes un escudo contra la próxima bola roja." });
rx(String.raw`Red: ([\d.,]+)% \(blocked\)`, "Roja: $1 % (bloqueada)");
Object.assign(ES, { "bcoin (bronze)": "bcoin (bronce)", "scoin (silver, sc)": "scoin (plata, sc)", "gcoin (gold)": "gcoin (oro)", "pcoin (platinum)": "pcoin (platino)",
  "Very big amounts": "Cantidades muy grandes", "The biggest amounts (from 1,000,000 gcoin)": "Las cantidades más grandes (desde 1.000.000 gcoin)", "1,000,000 gcoin": "1.000.000 gcoin",
});
H("💎 New coin: <b>pcoin</b> (platinum). 1 pcoin = 1,000,000 gcoin; money switches to pcoin from 1,000,000 gcoin. The money boxes can be set to pcoin too.",
  "💎 Nueva moneda: <b>pcoin</b> (platino). 1 pcoin = 1.000.000 gcoin; el dinero pasa a mostrarse en pcoin desde 1.000.000 gcoin. Las casillas de dinero también se pueden poner en pcoin.");
Object.assign(ES, { "platinum": "platino", "gold": "oro", "silver": "plata", "bronze": "bronce" });
Object.assign(ES, { "bronze · the basic coin": "bronce · la moneda básica", "silver · = 1,000,000 bcoin": "plata · = 1.000.000 bcoin", "gold · = 1,000,000 scoin": "oro · = 1.000.000 scoin",
  "platinum · = 1,000,000 gcoin": "platino · = 1.000.000 gcoin", "= 1,000,000,000,000,000,000 bcoin": "= 1.000.000.000.000.000.000 bcoin",
  "Money is always shown in the biggest coin that fits, so 3,400,000 bcoin shows as 3.4 scoin. Hover over your money to see it in every coin.": "El dinero se muestra siempre en la moneda más grande que cabe: 3.400.000 bcoin aparecen como 3,4 scoin. Pasa el ratón por encima de tu dinero para verlo en todas las monedas." });
// 🌌 space politics & contracts (js/34c-space-politics.js)
Object.assign(ES, { "Contracts": "Contratos", "Contracts board": "Tablón de contratos", "Offers": "Ofertas", "Deliver": "Entregar", "Accept": "Aceptar", "Give up": "Renunciar", "Keep it": "Quedármelo",
  "Give up this contract?": "¿Renunciar a este contrato?", "Done": "Hechos", "Late": "Con retraso", "Failed": "Fallidos", "Delivered": "Entregado",
  "No offers right now.": "Ahora mismo no hay ofertas.", "Not enough goods yet.": "Todavía no tienes suficientes bienes.", "All ships are busy.": "Todas las naves están ocupadas.",
  "Meet at least 2 races (and be Acquainted with one) to get contracts.": "Conoce al menos 2 razas (y ten una amistad Conocida con una) para recibir contratos.",
  "Races pay well for goods from other worlds. Accept a contract (up to 2 at a time), then send a ship with the goods before the deadline: money and friendship. Late: half pay and no friendship. Missing the deadline or giving up: −50 friendship.":
    "Las razas pagan bien por bienes de otros mundos. Acepta un contrato (hasta 2 a la vez) y envía una nave con los bienes antes de que acabe el plazo: dinero y amistad. Con retraso: la mitad del pago y nada de amistad. Si se acaba el plazo o renuncias: −50 de amistad.",
  "A new contract arrives in": "Llega un contrato nuevo en", "Deliver within": "Entrégalo en", "On its way · arrives in": "En camino · llega en", "deadline in": "el plazo acaba en",
  "they start to cool off in": "empezarán a enfriarse en", "without a gift, a contract or a trade route.": "sin un regalo, un contrato o una ruta comercial.",
  "Rivals": "Rivales", "No rivals": "Sin rivales", "Warm": "Cálida", "Cooling off": "Enfriándose", "Contract cancelled.": "Contrato cancelado.",
  "Warm:": "Cálida:", "Rivals:": "Rivales:", "No rivals:": "Sin rivales:", "Cooling off:": "Enfriándose:",
  "your trade route keeps them happy.": "tu ruta comercial los mantiene contentos.",
  "−40 friendship an hour (never below 😊 Friendly). Send a gift or open a trade route.": "−40 de amistad por hora (nunca por debajo de 😊 Amistosa). Envía un regalo o abre una ruta comercial.",
  "You sold a lot of it lately. The price recovers by itself over a few hours.": "Has vendido mucho últimamente. El precio se recupera solo en unas horas.",
  "Sell the goods your ships bring home. Prices move every 30 minutes: sell when they are high. Selling a lot at once floods the market: every unit pays a little less, and the price recovers over a few hours. The further away a race lives, the more its goods are worth. Once you are 💖 Allies with a race, you can buy its goods here too.":
    "Vende los bienes que traen tus naves. Los precios cambian cada 30 minutos: vende cuando estén altos. Vender mucho de golpe satura el mercado: cada unidad se paga un poco menos, y el precio se recupera en unas horas. Cuanto más lejos vive una raza, más valen sus bienes. Cuando tu amistad con una raza sea 💖 Aliada, también podrás comprar aquí sus bienes.",
});
hrx(String.raw`<span>📜</span>Contracts`, "<span>📜</span>Contratos");
hrx(String.raw`<span class="ico">📜</span>Contracts`, `<span class="ico">📜</span>Contratos`);
rx(String.raw`\+(\d+) friendship`, "+$1 de amistad");
rx(String.raw`−(\d+)% flooded`, "−$1 % saturado");
rx(String.raw`(\d+) h to deliver once accepted · offer ends in`, "$1 h para entregarlo una vez aceptado · la oferta acaba en");
rx(String.raw`\(the ship needs (\d+) min to get there\)`, "(la nave tarda $1 min en llegar)");
rx(String.raw`Your contracts \((\d+)\/(\d+)\)`, "Tus contratos ($1/$2)");
hrx(String.raw`✍️ Your contracts \((\d+)\/(\d+)\)`, "✍️ Tus contratos ($1/$2)");
hrx(String.raw`✅ Done: <b>(\d+)<\/b>`, "✅ Hechos: <b>$1</b>"); hrx(String.raw`🐢 Late: <b>(\d+)<\/b>`, "🐢 Con retraso: <b>$1</b>"); hrx(String.raw`❌ Failed: <b>(\d+)<\/b>`, "❌ Fallidos: <b>$1</b>");
hrx(String.raw`<b>Rivals:<\/b> the (${SP_RX_NAME})\. Friendship you earn here costs (\d+)% of it with them \(never below 😊 Friendly\)\.`, (m, n, x) => `<b>Rivales:</b> los ${spN(n)}. La amistad que ganes aquí te cuesta un ${x} % de ella con ellos (nunca por debajo de 😊 Amistosa).`);
hrx(String.raw`<b>Rivals:<\/b> a race you haven't met yet\. Friendship you earn here costs (\d+)% of it with them \(never below 😊 Friendly\)\.`, "<b>Rivales:</b> una raza que aún no conoces. La amistad que ganes aquí te cuesta un $1 % de ella con ellos (nunca por debajo de 😊 Amistosa).");
hrx(String.raw`<b>No rivals:<\/b> everyone respects the (${SP_RX_NAME})\.`, (m, n) => `<b>Sin rivales:</b> todo el mundo respeta a los ${spN(n)}.`);
rx(String.raw`(😒 )?The (${SP_RX_NAME}) didn't like you helping their rivals, the (${SP_RX_NAME}): −(\d+) friendship\.`, (m, e, a, b, x) => `${e || ""}A los ${spN(a)} no les ha gustado que ayudes a sus rivales, los ${spN(b)}: −${x} de amistad.`);
hrx(String.raw`❄️ The (${SP_RX_NAME}) feel forgotten and are now only <b>(${SP_RX_LV})<\/b>\. Send a gift or keep a trade route running\.`, (m, n, l) => `❄️ Los ${spN(n)} se sienten olvidados y ahora vuestra amistad solo es <b>${spL(l)}</b>. Envíales un regalo o mantén una ruta comercial.`);
rx(String.raw`The (${SP_RX_NAME}) feel forgotten and are now only <b>(${SP_RX_LV})<\/b>\. Send a gift or keep a trade route running\.`, (m, n, l) => `Los ${spN(n)} se sienten olvidados y ahora vuestra amistad solo es <b>${spL(l)}</b>. Envíales un regalo o mantén una ruta comercial.`);
rx(String.raw`(📜 )?You missed the deadline of a contract for the (${SP_RX_NAME})(?:: −(\d+) friendship)?\.`, (m, e, n, x) => `${e || ""}Se ha acabado el plazo de un contrato para los ${spN(n)}${x ? `: −${x} de amistad` : ""}.`);
rx(String.raw`(📜 )?Contract cargo on its way to the (${SP_RX_NAME}) \((\d+) min\)\.`, (m, e, n, x) => `${e || ""}La carga del contrato va de camino a los ${spN(n)} (${x} min).`);
rx(String.raw`(📜 )?Contract cancelled: the (${SP_RX_NAME}) are disappointed \(−(\d+) friendship\)\.`, (m, e, n, x) => `${e || ""}Contrato cancelado: los ${spN(n)} están decepcionados (−${x} de amistad).`);
rx(String.raw`(🏴‍☠️ )?Pirates stole the contract cargo for the (${SP_RX_NAME})\. The contract is lost\.`, (m, e, n) => `${e || ""}Los piratas han robado la carga del contrato para los ${spN(n)}. El contrato se ha perdido.`);
rx(String.raw`(📜 )?Contract delivered late to the (${SP_RX_NAME}): half pay, (.+)\.`, (m, e, n, x) => `${e || ""}Contrato entregado con retraso a los ${spN(n)}: la mitad del pago, ${x}.`);
rx(String.raw`(📜 )?Contract done! The (${SP_RX_NAME}) paid (.+) and \+(\d+) friendship\.`, (m, e, n, x, p) => `${e || ""}¡Contrato cumplido! Los ${spN(n)} han pagado ${x} y +${p} de amistad.`);
rx(String.raw`(📜 )?Contract for the (${SP_RX_NAME})`, (m, e, n) => `${e || ""}Contrato para los ${spN(n)}`);
rx(String.raw`The (${SP_RX_NAME}) will be disappointed: −(\d+) friendship\.`, (m, n, x) => `Los ${spN(n)} se decepcionarán: −${x} de amistad.`);
H("⚔️ <b>Rivals:</b> some races dislike each other (Aurumites and Void Corsairs, Kragg and Lumerians, Glimmerkin and Vynari, Oracles of Vael and Cogitarium). Friendship you earn with one (gifts, contracts) costs 30% of it with its rival, but this never drops a race below 😊 Friendly. The First Ones have no rivals.",
  "⚔️ <b>Rivales:</b> algunas razas no se soportan (Aurumitas y Corsarios del Vacío, Kragg y Lumerianos, Glimmerkin y Vynari, Oráculos de Vael y Cogitarium). La amistad que ganes con una (regalos, contratos) te cuesta un 30 % de ella con su rival, pero así nunca bajará una raza de 😊 Amistosa. Los Primeros no tienen rivales.");
H("❄️ <b>Keeping friends:</b> once a race has been 💛 Trusted, it cools off after 24 hours without a gift, a contract or a rescue: −40 friendship an hour, never below 😊 Friendly. A running trade route keeps them warm.",
  "❄️ <b>Cuidar las amistades:</b> cuando una raza ha llegado a 💛 De confianza, se enfría tras 24 horas sin un regalo, un contrato o un rescate: −40 de amistad por hora, nunca por debajo de 😊 Amistosa. Una ruta comercial en marcha la mantiene cálida.");
H("📉 <b>Supply and demand:</b> selling a lot of one good at once floods the market: every unit pays a little less, and the price shows how flooded it is. It recovers by itself (half of the drop is gone after 3 hours).",
  "📉 <b>Oferta y demanda:</b> vender mucho de un mismo bien de golpe satura el mercado: cada unidad se paga un poco menos, y el precio muestra lo saturado que está. Se recupera solo (la mitad de la bajada desaparece en 3 horas).");
H("📜 <b>Contracts</b> (🌌 Space → Contracts): races you are Acquainted with post jobs: bring some goods from other worlds within a few hours. Accept up to 2, then send a ship with the goods: money and +150 friendship. Late: half pay and no friendship. Missing the deadline or giving up: −50 friendship. A new offer comes every hour (up to 3).",
  "📜 <b>Contratos</b> (🌌 Espacio → Contratos): las razas con las que tienes una amistad Conocida publican encargos: llévales bienes de otros mundos en unas horas. Acepta hasta 2 y envía una nave con los bienes: dinero y +150 de amistad. Con retraso: la mitad del pago y nada de amistad. Si se acaba el plazo o renuncias: −50 de amistad. Llega una oferta nueva cada hora (hasta 3).");
H("🌌 Space politics: races now have ⚔️ <b>rivals</b> (helping one makes its rival a little jealous), 💖 old allies slowly cool off unless you send a gift or keep a trade route running (never below 😊 Friendly), and selling lots of one good 📉 lowers its price for a few hours.",
  "🌌 Política espacial: ahora las razas tienen ⚔️ <b>rivales</b> (ayudar a una pone un poco celosa a su rival), 💖 los viejos aliados se enfrían poco a poco si no les envías un regalo o mantienes una ruta comercial (nunca por debajo de 😊 Amistosa), y vender mucho de un mismo bien 📉 baja su precio durante unas horas.");
H("📜 New in 🌌 Space: the <b>Contracts board</b>. Races post timed jobs: bring them goods from other worlds before the deadline for money and friendship.",
  "📜 Novedad en 🌌 Espacio: el <b>tablón de contratos</b>. Las razas publican encargos con plazo: llévales bienes de otros mundos antes de que se acabe para ganar dinero y amistad.");
Object.assign(ES, { "↶ Undo last bet": "↶ Deshacer última apuesta", "Undo last bet": "Deshacer última apuesta" });
H("🎡 Roulette: new <b>↶ Undo last bet</b> button. It takes back your last chip (or your last ↺ Repeat last bets), and you can press it again and again.",
  "🎡 Ruleta: nuevo botón <b>↶ Deshacer última apuesta</b>. Retira tu última ficha (o tu último ↺ Repetir últimas apuestas), y puedes pulsarlo una y otra vez.");
ES["Free bet chips: what the bet pays goes to your money."] = "Fichas de apuesta gratis: lo que pague la apuesta va a tu dinero.";
rx(String.raw`On the table now: (${NUM}) free\.`, "En la mesa ahora: $1 gratis.");
// 🔬 space research & crafting (js/34d-space-research.js)
const SP_ES_CRAFT = { "Resonance Prisms": "Prismas de resonancia", "Voidsteel Ingots": "Lingotes de acero del vacío", "Star Sails": "Velas estelares", "Chrono Chips": "Cronochips", "Phase Cells": "Células de fase" };
const SP_RX_CRAFT = Object.keys(SP_ES_CRAFT).join("|"), spC = (c) => SP_ES_CRAFT[c] || c;
const SP_ES_RES = { "Rift Navigation": "Navegación de la Grieta", "Anomaly Scanners": "Escáneres de anomalías", "Exotic Containment": "Contención exótica",
  "Opens the Shallow Rift": "Abre la Grieta superficial", "Opens the Deep Rift (also needs the Nyxari Acquainted)": "Abre la Grieta profunda (también necesita a los Nyxari Conocidos)",
  "Opens the Rift Core (also needs the Nyxari Trusted)": "Abre el Núcleo de la Grieta (también necesita a los Nyxari De confianza)",
  "3 anomalies per ring": "3 anomalías por anillo", "4 anomalies per ring": "4 anomalías por anillo", "5 anomalies per ring": "5 anomalías por anillo",
  "+25% Exotic Matter, and Phase Cell crafting": "+25 % de materia exótica, y artesanía de células de fase", "+50% Exotic Matter": "+50 % de materia exótica", "+100% Exotic Matter": "+100 % de materia exótica",
  "Space crafting": "Artesanía espacial", "Extra ship slots": "Hangares extra", "Cargo holds": "Bodegas de carga", "Ship engines": "Motores de nave", "Outposts": "Puestos avanzados",
  "Unlocks crafting: 60 s per unit": "Desbloquea la artesanía: 60 s por unidad", "Crafting: 45 s per unit": "Artesanía: 45 s por unidad", "Crafting: 30 s per unit": "Artesanía: 30 s por unidad", "Crafting: 30 s per unit, and batches of 150": "Artesanía: 30 s por unidad, y lotes de 150", "Space crafting level 3": "Artesanía espacial nivel 3",
  "+1 ship": "+1 nave", "+1 ship (2 in total)": "+1 nave (2 en total)", "+1 ship (3 in total)": "+1 nave (3 en total)",
  "+10 goods on every trip": "+10 bienes en cada viaje", "+10 goods on every trip (+20 in total)": "+10 bienes en cada viaje (+20 en total)", "+15 goods on every trip (+35 in total)": "+15 bienes en cada viaje (+35 en total)",
  "−5% trip time": "−5 % de tiempo de viaje", "−5% trip time (−10% in total)": "−5 % de tiempo de viaje (−10 % en total)", "−10% trip time (−20% in total)": "−10 % de tiempo de viaje (−20 % en total)",
  "+1 outpost": "+1 puesto avanzado", "+1 outpost (2 in total)": "+1 puesto avanzado (2 en total)", "+1 outpost (3 in total)": "+1 puesto avanzado (3 en total)" };
const SP_RX_RES = Object.keys(SP_ES_RES).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), spRs = (x) => SP_ES_RES[x] || x;
Object.assign(ES, SP_ES_CRAFT, SP_ES_RES, { "Research": "Investigación", "Space research": "Investigación espacial", "scientists": "científicos", "Crafting": "Artesanía", "Crafted": "Fabricado",
  "Each level costs 🔬 scientists, money and space resources. The last levels need resources you craft yourself.": "Cada nivel cuesta 🔬 científicos, dinero y recursos espaciales. Los últimos niveles necesitan recursos que fabricas tú.",
  "to unlock crafting.": "para desbloquear la artesanía.", "Fully researched": "Investigado del todo", "Cancel (get your goods back)": "Cancelar (recuperas tus bienes)",
  "No outposts yet.": "Todavía no hay puestos avanzados.", "Outpost": "Puesto avanzado", "Build outpost": "Construir puesto avanzado", "Close the outpost": "Cerrar el puesto avanzado",
  "Close this outpost?": "¿Cerrar este puesto avanzado?", "Close it": "Cerrarlo",
  "Crafting cancelled. Your goods are back.": "Artesanía cancelada. Has recuperado tus bienes.",
  "a base in this system that makes": "una base en este sistema que produce", "makes": "produce",
});
rx(String.raw`Research level (\d)`, "Investigar nivel $1");
hrx(String.raw`<span class="ico">🔬<\/span>Research`, `<span class="ico">🔬</span>Investigación`); hrx(String.raw`<span>🔬<\/span>Research`, "<span>🔬</span>Investigación");
hrx(String.raw`🔒 Research <b>\{i\}Space crafting<\/b> to unlock crafting\.`, "🔒 Investiga <b>{i}Artesanía espacial</b> para desbloquear la artesanía.");
hrx(String.raw`<b>Level (\d):<\/b> (${SP_RX_RES})`, (m, n, x) => `<b>Nivel ${n}:</b> ${spRs(x)}`);
rx(String.raw`(✅ )?Now: (${SP_RX_RES})`, (m, e, x) => `${e || ""}Ahora: ${spRs(x)}`);
rx(String.raw`(🔬 )?Research done: (\S+) <b>(${SP_RX_RES}) (\d)<\/b> · (${SP_RX_RES})\.`, (m, e, i, nm, n, x) => `${e || ""}Investigación terminada: ${i} <b>${spRs(nm)} ${n}</b> · ${spRs(x)}.`);
rx(String.raw`(🛠️ )?Crafting done: (\S+) (\d+) (${SP_RX_CRAFT})\.`, (m, e, i, n, c) => `${e || ""}Artesanía terminada: ${i} ${n} ${spC(c)}.`);
hrx(String.raw`Crafting <b>(\d+)<\/b> (${SP_RX_CRAFT}) · ready in <b>([\d:]+)<\/b>`, (m, n, c, t) => `Fabricando <b>${n}</b> ${spC(c)} · listo en <b>${t}</b>`);
rx(String.raw`(${SP_RX_CRAFT}) · ready in`, (m, c) => `${spC(c)} · listo en`);
rx(String.raw`Mix 2 \+ 2 alien goods into 1 crafted resource, in batches of 25, 50, 75 or 100\. One batch at a time: (\d+) seconds a unit\. It keeps going while the game is closed\.`,
  "Combina 2 + 2 bienes alienígenas en 1 recurso fabricado, en lotes de 25, 50, 75 o 100. Un lote a la vez: $1 segundos por unidad. Sigue funcionando con el juego cerrado.");
rx(String.raw`(🏗️ )?Outposts \((\d+) \/ (\d+)\)`, (m, e, a, b) => `${e || ""}Puestos avanzados (${a} / ${b})`);
rx(String.raw`Outposts: (\d+) \/ (\d+) built( · research more 🏗️ Outposts or close one to build here)?\.`, (m, a, b, x) => `Puestos avanzados: ${a} / ${b} construidos${x ? " · investiga más 🏗️ Puestos avanzados o cierra uno para construir aquí" : ""}.`);
rx(String.raw`Goods made so far: ([\d.,]+)`, "Bienes producidos hasta ahora: $1");
rx(String.raw`(${SP_RX_GOOD}) an hour, no ship needed\. One per system\.`, (m, g) => `${spG(g)} por hora, sin necesidad de nave. Uno por sistema.`);
rx(String.raw`(${SP_RX_GOOD}) an hour, even while the game is closed\.`, (m, g) => `${spG(g)} por hora, incluso con el juego cerrado.`);
rx(String.raw`(🏗️ )?Outpost built at the (${SP_RX_NAME})! It makes (\d+) (${SP_RX_GOOD}) an hour\.`, (m, e, n, x, g) => `${e || ""}¡Puesto avanzado construido en los ${spN(n)}! Produce ${x} ${spG(g)} por hora.`);
hrx(String.raw`<b>Outpost:<\/b> you can build one here when you are <b>\{i\}Friendly<\/b> with the (${SP_RX_NAME})\.`, (m, n) => `<b>Puesto avanzado:</b> podrás construir uno aquí cuando tu amistad con los ${spN(n)} sea <b>{i}Amistosa</b>.`);
rx(String.raw`(\S+) (${SP_RX_NAME}): (\S+) (\d+) (${SP_RX_GOOD}) an hour · ([\d.,]+) made`, (m, e, n, i, x, g, k) => `${e} ${spN(n)}: ${i} ${x} ${spG(g)} por hora · ${k} producidos`);
H("🔬 <b>Research</b> (🌌 Space → Research): 5 research lines with 3 levels each. Every level costs 🔬 scientists (10/20/30), money (250,000/500,000/750,000 scoin) and space resources; the last levels need crafted resources. 🛠️ Space crafting unlocks crafting (60/45/30 s per unit), 🚀 Extra ship slots give +1 ship each, 📦 Cargo holds add +10/+10/+15 goods to every gift and trade route trip, 🔥 Ship engines cut trip times by 5%/5%/10%, and 🏗️ Outposts let you build +1 outpost each.",
  "🔬 <b>Investigación</b> (🌌 Espacio → Investigación): 5 líneas de investigación con 3 niveles cada una. Cada nivel cuesta 🔬 científicos (10/20/30), dinero (250.000/500.000/750.000 scoin) y recursos espaciales; los últimos niveles necesitan recursos fabricados. 🛠️ Artesanía espacial desbloquea la artesanía (60/45/30 s por unidad), 🚀 Hangares extra da +1 nave por nivel, 📦 Bodegas de carga suma +10/+10/+15 bienes a cada viaje de regalo y de ruta comercial, 🔥 Motores de nave reduce los viajes un 5 %/5 %/10 %, y 🏗️ Puestos avanzados te deja construir +1 puesto avanzado por nivel.");
H("🛠️ <b>Crafting:</b> mix 2 + 2 alien goods into 1 crafted resource, in batches of 25, 50, 75 or 100 (one batch at a time; it keeps going while the game is closed). 🔷 Resonance Prisms = Star Crystals + Echo Pearls · 🔩 Voidsteel Ingots = Nebula Cores + Void Gold · ⛵ Star Sails = Pirate Charts + Living Silk · 💾 Chrono Chips = Time Shards + Nano Parts.",
  "🛠️ <b>Artesanía:</b> combina 2 + 2 bienes alienígenas en 1 recurso fabricado, en lotes de 25, 50, 75 o 100 (un lote a la vez; sigue funcionando con el juego cerrado). 🔷 Prismas de resonancia = Cristales estelares + Perlas de eco · 🔩 Lingotes de acero del vacío = Núcleos de nebulosa + Oro del vacío · ⛵ Velas estelares = Cartas piratas + Seda viva · 💾 Cronochips = Fragmentos del tiempo + Nanopiezas.");
H("🏗️ <b>Outposts:</b> build one in a system you are 😊 Friendly with (one per system) for 1 gcoin and 10 🔬 scientists. It makes 20 of that race's goods an hour, even while the game is closed. Close it any time to build it somewhere else.",
  "🏗️ <b>Puestos avanzados:</b> construye uno en un sistema con el que tengas una amistad 😊 Amistosa (uno por sistema) por 1 gcoin y 10 🔬 científicos. Produce 20 bienes de esa raza por hora, incluso con el juego cerrado. Ciérralo cuando quieras para construirlo en otro sitio.");
H("🔬 New in 🌌 Space: <b>Research</b>! 5 research lines (crafting, extra ships, cargo holds, engines and outposts), each with 3 levels.",
  "🔬 Novedad en 🌌 Espacio: ¡<b>Investigación</b>! 5 líneas de investigación (artesanía, naves extra, bodegas de carga, motores y puestos avanzados), cada una con 3 niveles.");
H("🛠️ Space <b>crafting</b>: mix alien goods into 4 new resources (🔷 Resonance Prisms, 🔩 Voidsteel Ingots, ⛵ Star Sails and 💾 Chrono Chips), in batches of 25 to 100. You need them for the top research levels.",
  "🛠️ <b>Artesanía</b> espacial: combina bienes alienígenas en 4 recursos nuevos (🔷 Prismas de resonancia, 🔩 Lingotes de acero del vacío, ⛵ Velas estelares y 💾 Cronochips), en lotes de 25 a 100. Los necesitas para los niveles más altos de investigación.");
H("🏗️ <b>Outposts</b>: build a base in a friendly system and it makes that race's goods on its own, no ship needed.",
  "🏗️ <b>Puestos avanzados</b>: construye una base en un sistema amistoso y producirá los bienes de esa raza por sí sola, sin necesidad de nave.");
rx(String.raw`Pick a system on the 🌌 star map you are 😊 Friendly with and build an outpost there \((${NUM}) \+ (\d+) 🔬 scientists\)\. Each one makes (\d+) of that race's goods an hour\.`,
  "Elige en el 🌌 mapa estelar un sistema con el que tengas una amistad 😊 Amistosa y construye allí un puesto avanzado ($1 + $2 🔬 científicos). Cada uno produce $3 bienes de esa raza por hora.");
rx(String.raw`It stops making goods\. You can build a new one in another system \(that costs (${NUM}) and (\d+) 🔬 scientists again\)\.`, "Deja de producir bienes. Puedes construir uno nuevo en otro sistema (vuelve a costar $1 y $2 🔬 científicos).");
rx(String.raw`(❌ )?An outpost costs (${NUM}) and (\d+) 🔬 scientists\.`, (m, e, a, b) => `${e || ""}Un puesto avanzado cuesta ${a} y ${b} 🔬 científicos.`);
rx(String.raw`Build outpost · (${NUM}) \+ 🔬 (\d+)`, "Construir puesto avanzado · $1 + 🔬 $2");
// 🎓 4th University (after the 4th prestige)
Object.assign(ES, { "4th University": "4.ª universidad" });
rx(String.raw`Your reward for all 4 prestiges: a fourth University for the same shared pool, up to (\d+) scientists in total\. −(\d+) \/ sec per empty place, \+(${NUM}) \/ sec when full\.`,
  "Tu recompensa por los 4 prestigios: una cuarta universidad para la misma reserva compartida, hasta $1 científicos en total. −$2 / s por cada plaza vacía, +$3 / s cuando está llena.");
rx(String.raw`Your reward for all 4 prestiges: a fourth University for (${NUM}), up to (\d+) scientists in your shared pool\.`, "Tu recompensa por los 4 prestigios: una cuarta universidad por $1, hasta $2 científicos en tu reserva compartida.");
rx(String.raw`(🎓 )?4th University built! Up to (\d+) scientists in your shared pool\.`, (m, e, n) => `${e || ""}¡4.ª universidad construida! Hasta ${n} científicos en tu reserva compartida.`);
// 🎓 Science page: University card and Space Mission Center lines
Object.assign(ES, { "1st": "1.ª", "2nd": "2.ª", "3rd": "3.ª", "4th": "4.ª", "next launch in": "próximo lanzamiento en",
  "Both Universities share one pool": "Las dos universidades comparten una reserva", "All three Universities share one pool": "Las tres universidades comparten una reserva",
  "All four Universities share one pool": "Las cuatro universidades comparten una reserva",
  "A satellite is now available in 🚢 Logistics.": "Ya hay un satélite disponible en 🚢 Logística." });
rx(String.raw`University ×(\d)`, "Universidad ×$1");
rx(String.raw`1 new scientist every 2 minutes · −(\d+) \/ sec for each empty place · \+(${NUM}) \/ sec when full`, "1 científico nuevo cada 2 minutos · −$1 / s por cada plaza vacía · +$2 / s cuando está llena");
rx(String.raw`Every (\d+) minutes: (${NUM}) – (${NUM})( \(🧬 \+30%\))?, or nothing if the mission fails \((\d+)% chance\)`, (m, n, a, b, g, f) => `Cada ${n} minutos: ${a} – ${b}${g ? " (🧬 +30 %)" : ""}, o nada si la misión fracasa (${f} % de probabilidad)`);
// 🛸 fleet & Stardust Drift (js/34e-space-fleet.js)
Object.assign(SP_ES_RES, { "Stardust Harvesters": "Cosechadoras de polvo estelar", "Escort Frigates": "Fragatas de escolta", "Extra courier ships": "Naves mensajeras extra",
  "+1 harvester · 5 stardust a minute": "+1 cosechadora · 5 de polvo estelar por minuto", "+1 harvester (2 in total) · 6 stardust a minute each": "+1 cosechadora (2 en total) · 6 de polvo estelar por minuto cada una",
  "+1 harvester (3 in total) · 7 stardust a minute each": "+1 cosechadora (3 en total) · 7 de polvo estelar por minuto cada una",
  "+1 frigate": "+1 fragata", "+2 frigates (3 in total)": "+2 fragatas (3 en total)", "+2 frigates (5 in total)": "+2 fragatas (5 en total)" });
const SP_RX_RES2 = Object.keys(SP_ES_RES).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
Object.assign(ES, SP_ES_RES, { "Free courier ships": "Naves mensajeras libres", "courier free": "mensajera libre", "couriers free": "mensajeras libres",
  "Stardust Drift": "Deriva de Polvo Estelar", "Pirate space": "Espacio pirata", "Pirates": "Piratas", "Farmed": "Cosechado", "Attacks": "Ataques", "Driven off": "Ahuyentados", "Frigates lost": "Fragatas perdidas",
  "Send with escort": "Enviar con escolta", "Send without escort": "Enviar sin escolta", "Harvesters at work": "Cosechadoras trabajando", "Harvester": "Cosechadora", "no escort": "sin escolta",
  "Courier ships": "Naves mensajeras", "(gifts, trade routes, contracts, exploring)": "(regalos, rutas comerciales, contratos, exploración)", "free": "libres",
  "A new Escort Frigate is ready.": "Una nueva fragata de escolta está lista.", "Fleet": "Flota",
  "Send a free frigate with every courier ship (pirates leave escorted ships alone)": "Enviar una fragata libre con cada nave mensajera (los piratas dejan en paz a las naves escoltadas)",
  "A glittering cloud of stardust left behind by dying stars. Harvesters can farm it, but wild pirates hunt here and nobody controls them, not even the Void Corsairs.":
    "Una nube brillante de polvo estelar que dejaron estrellas moribundas. Las cosechadoras pueden recogerlo, pero aquí cazan piratas salvajes que nadie controla, ni siquiera los Corsarios del Vacío.",
  "30% chance of an attack in the first half hour of farming, 50% in the second. Without an escort they take all the stardust farmed so far. A 🛡️ frigate drives them off, but has a 3% chance to be destroyed in each attack (and then the stardust is lost too).":
    "30 % de probabilidad de un ataque en la primera media hora de cosecha y 50 % en la segunda. Sin escolta se llevan todo el polvo estelar cosechado hasta entonces. Una 🛡️ fragata los ahuyenta, pero tiene un 3 % de probabilidad de ser destruida en cada ataque (y entonces también se pierde el polvo estelar).",
  "(🌌 Space → Research) to farm stardust here.": "(🌌 Espacio → Investigación) para cosechar polvo estelar aquí.",
  "Exploring the signal · back in": "Explorando la señal · vuelve en", "5 min each way · farming takes 1 hour": "5 min por trayecto · la cosecha dura 1 hora",
  "flying there · farming starts in": "de camino · la cosecha empieza en", "coming home · back in": "volviendo · llega en",
});
hrx(String.raw`A strange glittering cloud at the edge of your scanners\. Send a courier ship to explore it: <b>(\d+) min<\/b> there and <b>(\d+) min<\/b> back\.`, "Una extraña nube brillante en el borde de tus escáneres. Envía una nave mensajera a explorarla: <b>$1 min</b> de ida y <b>$2 min</b> de vuelta.");
rx(String.raw`(🚀 )?A courier ship is on its way to explore the strange signal \((\d+) min there, (\d+) min back\)\.`, (m, e, a, b) => `${e || ""}Una nave mensajera va de camino a explorar la extraña señal (${a} min de ida, ${b} min de vuelta).`);
rx(String.raw`(🌫️ )?Your courier ship found the <b>Stardust Drift<\/b>: a glittering cloud full of stardust, and full of pirates\. (Send a ✨ Stardust Harvester to farm it!|Research ✨ Stardust Harvesters \(🌌 Space → Research\) to farm it\.)`, (m, e, x) =>
  `${e || ""}Tu nave mensajera ha encontrado la <b>Deriva de Polvo Estelar</b>: una nube brillante llena de polvo estelar… y de piratas. ${x.startsWith("Send") ? "¡Envía una ✨ cosechadora de polvo estelar a recogerlo!" : "Investiga ✨ Cosechadoras de polvo estelar (🌌 Espacio → Investigación) para recogerlo."}`);
hrx(String.raw`Stardust Drift<small>(\{i\}Pirate space|(✨|🔁|<span>✨<\/span>) (\d+) harvesting)<\/small>`, (m, x, e, n) => `Deriva de Polvo Estelar<small>${n ? `${e} ${n} cosechando` : "{i}Espacio pirata"}</small>`);
rx(String.raw`(\d+) harvesting`, "$1 cosechando");
hrx(String.raw`(\{i\}|🌫️ )?Stardust Drift <span>· Pirate space<\/span>`, (m, i) => `${i || ""}Deriva de Polvo Estelar <span>· Espacio pirata</span>`);
hrx(String.raw`<b>Distance:<\/b> (\d+) min each way · farming takes 1 hour`, "<b>Distancia:</b> $1 min por trayecto · la cosecha dura 1 hora");
hrx(String.raw`<b>Pirates:<\/b> (.+)`, (m, x) => `<b>Piratas:</b> ${ES[x] || x}`);
hrx(String.raw`(?:Research|Investigación) <b>✨ Stardust Harvesters<\/b> \(🌌 Space → Research\) to farm stardust here\.`, "Investiga <b>✨ Cosechadoras de polvo estelar</b> (🌌 Espacio → Investigación) para cosechar polvo estelar aquí.");
hrx(String.raw`<b>Level (\d):<\/b> (${SP_RX_RES2})`, (m, n, x) => `<b>Nivel ${n}:</b> ${SP_ES_RES[x] || x}`);
rx(String.raw`(✅ )?Now: (${SP_RX_RES2})`, (m, e, x) => `${e || ""}Ahora: ${SP_ES_RES[x] || x}`);
rx(String.raw`(🔬 )?Research done: (\S+) <b>(${SP_RX_RES2}) (\d)<\/b> · (${SP_RX_RES2})\.`, (m, e, i, nm, n, x) => `${e || ""}Investigación terminada: ${i} <b>${SP_ES_RES[nm] || nm} ${n}</b> · ${SP_ES_RES[x] || x}.`);
rx(String.raw`(🔬 )?Research done: (\S+) (${SP_RX_RES2}) (\d) · (${SP_RX_RES2})\.`, (m, e, i, nm, n, x) => `${e || ""}Investigación terminada: ${i} ${SP_ES_RES[nm] || nm} ${n} · ${SP_ES_RES[x] || x}.`);   // (the plain-text notice)
hrx(String.raw`<b>Stardust Harvesters:<\/b> (\d+) \/ (\d+) out · each farms <b>(\d+)<\/b> stardust a minute \(✨ ([\d.,]+) an hour\)\.`, "<b>Cosechadoras de polvo estelar:</b> $1 / $2 fuera · cada una cosecha <b>$3</b> de polvo estelar por minuto (✨ $4 por hora).");
rx(String.raw`(🛡️ )?Frigates free: (\d+) \/ (\d+)`, (m, e, a, b) => `${e || ""}Fragatas libres: ${a} / ${b}`);
rx(String.raw`All your courier ships are busy\.`, "Todas tus naves mensajeras están ocupadas.");
rx(String.raw`All your harvesters are out\.`, "Todas tus cosechadoras están fuera.");
rx(String.raw`All your frigates are busy\.`, "Todas tus fragatas están ocupadas.");
rx(String.raw`No frigates: build one for (${NUM}) at 🌍 Home\.`, "No tienes fragatas: construye una por $1 en 🌍 Hogar.");
rx(String.raw`Research 🛡️ Escort Frigates \(🌌 Space → Research\) to protect your harvesters\.`, "Investiga 🛡️ Fragatas de escolta (🌌 Espacio → Investigación) para proteger tus cosechadoras.");
rx(String.raw`(✨ )?A Stardust Harvester is on its way to the Stardust Drift( with a 🛡️ frigate escort| \(no escort: watch out for pirates!\))\.`, (m, e, x) => `${e || ""}Una cosechadora de polvo estelar va de camino a la Deriva de Polvo Estelar${x.includes("with") ? " con una 🛡️ fragata de escolta" : " (sin escolta: ¡cuidado con los piratas!)"}.`);
hrx(String.raw`(\S+|\{i\}) Harvester( \+ (?:\S+|\{i\}) escort| · <span>no escort<\/span>) · (flying there · farming starts in|farming · (?:✨|<span>✨<\/span>) <b>[\d.,]+<\/b> so far · done in|coming home · back in) <b>([\d:]+)<\/b>( with (?:✨|<span>✨<\/span>) <b>[\d.,]+<\/b>)?`, (m, i, esc, st, t, w) => {
  const e2 = esc.includes("no escort") ? " · <span>sin escolta</span>" : esc.replace(" escort", " escolta");
  const st2 = st.startsWith("flying") ? "de camino · la cosecha empieza en" : st.startsWith("coming") ? "volviendo · llega en" : st.replace("farming · ", "cosechando · ").replace(" so far · done in", " hasta ahora · termina en");
  return `${i} Cosechadora${e2} · ${st2} <b>${t}</b>${w ? w.replace(" with ", " con ") : ""}`; });
rx(String.raw`(🛡️ )?Pirates attacked your harvester in the Stardust Drift, but your frigate drove them off!`, (m, e) => `${e || ""}¡Los piratas atacaron tu cosechadora en la Deriva de Polvo Estelar, pero tu fragata los ahuyentó!`);
rx(String.raw`(💥 )?Pirates destroyed your escort frigate in the Stardust Drift and took ✨ ([\d.,]+) stardust! Build a new frigate for (${NUM}) \(🌍 Home\)\.`, (m, e, n, x) => `${e || ""}¡Los piratas destruyeron tu fragata de escolta en la Deriva de Polvo Estelar y se llevaron ✨ ${n} de polvo estelar! Construye una fragata nueva por ${x} (🌍 Hogar).`);
rx(String.raw`(🏴‍☠️ )?Pirates raided your unprotected harvester in the Stardust Drift and took ✨ ([\d.,]+) stardust! It keeps farming\.`, (m, e, n) => `${e || ""}¡Los piratas asaltaron tu cosechadora sin protección en la Deriva de Polvo Estelar y se llevaron ✨ ${n} de polvo estelar! Sigue cosechando.`);
rx(String.raw`(✨ )?Your harvester is back from the Stardust Drift with <b>([\d.,]+)<\/b> stardust( \(pirates took ([\d.,]+)\))?\.`, (m, e, n, x, l) => `${e || ""}Tu cosechadora ha vuelto de la Deriva de Polvo Estelar con <b>${n}</b> de polvo estelar${l ? ` (los piratas se llevaron ${l})` : ""}.`);
rx(String.raw`(🛡️ )?Pirates spotted your courier ship to the (${SP_RX_NAME}), saw its frigate escort and flew away\.`, (m, e, n) => `${e || ""}Los piratas vieron tu nave mensajera hacia los ${spN(n)}, vieron su fragata de escolta y se marcharon.`);
hrx(String.raw`(🚀 |\{i\})Courier ships: <b>(\d+) \/ (\d+)<\/b> (?:busy|ocupadas)`, "$1Naves mensajeras: <b>$2 / $3</b> ocupadas");
hrx(String.raw`(\S+|\{i\}) Courier ships: <b>(\d+) \/ (\d+)<\/b> free <span>\(gifts, trade routes, contracts, exploring\)<\/span>`, "$1 Naves mensajeras: <b>$2 / $3</b> libres <span>(regalos, rutas comerciales, contratos, exploración)</span>");
hrx(String.raw`(\S+|\{i\}) Stardust Harvesters: <b>(\d+) \/ (\d+)<\/b> free`, "$1 Cosechadoras de polvo estelar: <b>$2 / $3</b> libres");
hrx(String.raw`(\S+|\{i\}) Escort Frigates: <b>(\d+) \/ (\d+)<\/b> free( · (\d+) destroyed)?`, (m, i, a, b, x, d) => `${i} Fragatas de escolta: <b>${a} / ${b}</b> libres${d ? ` · ${d} destruidas` : ""}`);
rx(String.raw`free · (\d+) destroyed`, "libres · $1 destruidas");
rx(String.raw`Build a frigate · (${NUM})`, "Construir una fragata · $1");
H("🛸 <b>Fleet:</b> 🚀 <b>courier ships</b> carry gifts, trade routes, contracts and explorers. ✨ <b>Stardust Harvesters</b> (research: up to 3) farm the 🌫️ Stardust Drift, and 🛡️ <b>Escort Frigates</b> (research: 1, then 2 and 2 more, up to 5) protect your other ships. Tick the box at 🌍 Home to send a free frigate with every courier ship: pirates leave escorted ships alone.",
  "🛸 <b>Flota:</b> las 🚀 <b>naves mensajeras</b> llevan regalos, rutas comerciales, contratos y exploradores. Las ✨ <b>cosechadoras de polvo estelar</b> (investigación: hasta 3) recogen polvo en la 🌫️ Deriva de Polvo Estelar, y las 🛡️ <b>fragatas de escolta</b> (investigación: 1, luego 2 y 2 más, hasta 5) protegen tus otras naves. Marca la casilla en 🌍 Hogar para enviar una fragata libre con cada nave mensajera: los piratas dejan en paz a las naves escoltadas.");
H("🌫️ <b>Stardust Drift:</b> an area at the top of the star map (explore it first, 5 min each way). A harvester flies there in 5 minutes, farms for 1 hour (5/6/7 stardust a minute, by research level) and flies home. Pirates: 30% chance of an attack in the first half hour of farming and 50% in the second. With no escort they take all the stardust farmed so far. A frigate drives them off, but each attack has a 3% chance to destroy it (and then the stardust is lost too). Build a new frigate for 10 gcoin at 🌍 Home.",
  "🌫️ <b>Deriva de Polvo Estelar:</b> una zona en la parte de arriba del mapa estelar (primero hay que explorarla, 5 min por trayecto). Una cosechadora tarda 5 minutos en llegar, cosecha durante 1 hora (5/6/7 de polvo estelar por minuto, según el nivel de investigación) y vuelve. Piratas: 30 % de probabilidad de un ataque en la primera media hora de cosecha y 50 % en la segunda. Sin escolta se llevan todo el polvo cosechado hasta entonces. Una fragata los ahuyenta, pero cada ataque tiene un 3 % de probabilidad de destruirla (y entonces también se pierde el polvo). Construye una fragata nueva por 10 gcoin en 🌍 Hogar.");
H("🛸 New spaceships! ✨ <b>Stardust Harvesters</b> farm stardust and 🛡️ <b>Escort Frigates</b> protect your ships from pirates. Research them in 🌌 Space → Research. Your old ships are now called 🚀 <b>courier ships</b>.",
  "🛸 ¡Naves nuevas! Las ✨ <b>cosechadoras de polvo estelar</b> recogen polvo estelar y las 🛡️ <b>fragatas de escolta</b> protegen tus naves de los piratas. Investígalas en 🌌 Espacio → Investigación. Tus naves de siempre ahora se llaman 🚀 <b>naves mensajeras</b>.");
H("🌫️ A new area on the star map: the <b>Stardust Drift</b>. Explore it, then send harvesters to farm stardust for an hour, but watch out for pirates!",
  "🌫️ Una zona nueva en el mapa estelar: la <b>Deriva de Polvo Estelar</b>. Explórala y envía cosechadoras a recoger polvo estelar durante una hora, ¡pero cuidado con los piratas!");
// 🔁 barter in the alien market
Object.assign(ES, { "Trade with friendly races": "Comerciar con razas amistosas", "You give": "Das", "You get": "Recibes", "How many to get": "Cuántos recibir", "Trade": "Intercambiar",
  "Pick two different goods.": "Elige dos bienes distintos.", "Goods received by trading": "Bienes recibidos intercambiando",
  "Swap your alien goods: you give 2, you get 1. You can get the goods of any race that is 😊 Friendly or better with you. 🏺 Ancient Relics can't be traded here.":
    "Intercambia tus bienes alienígenas: das 2 y recibes 1. Puedes conseguir los bienes de cualquier raza con la que tengas una amistad 😊 Amistosa o mejor. Las 🏺 Reliquias antiguas no se pueden intercambiar aquí." });
hrx(String.raw`🔒 Become <b>\{i\}Friendly<\/b> with a race to trade for its goods here\.`, "🔒 Consigue una amistad <b>{i}Amistosa</b> con una raza para intercambiar aquí sus bienes.");
rx(String.raw`You need at least (\d+) of an alien good to trade\.`, "Necesitas al menos $1 de un bien alienígena para intercambiar.");
rx(String.raw`(${SP_RX_GOOD}) \(([\d.,]+)\)`, (m, g, n) => `${spG(g)} (${n})`);
rx(String.raw`Max \(([\d.,]+)\)`, "Máx. ($1)");
hrx(String.raw`(🔁 |\{i\})Goods received by trading: <b>([\d.,]+)<\/b>`, "$1Bienes recibidos intercambiando: <b>$2</b>");
rx(String.raw`(🔁 )?Traded (\S+) ([\d.,]+) (${SP_RX_GOOD}) for (\S+) ([\d.,]+) (${SP_RX_GOOD}) with the (${SP_RX_NAME})\.`, (m, e, i1, a, g1, i2, b, g2, n) => `${e || ""}Has intercambiado ${i1} ${a} ${spG(g1)} por ${i2} ${b} ${spG(g2)} con los ${spN(n)}.`);
H("🔁 <b>Trading goods</b> (🌌 Space → Market): swap your alien goods with races that are 😊 Friendly or better: you give 2 of any good and get 1 of theirs. 🏺 Ancient Relics can't be traded.",
  "🔁 <b>Intercambio de bienes</b> (🌌 Espacio → Mercado): intercambia tus bienes alienígenas con razas con las que tengas una amistad 😊 Amistosa o mejor: das 2 de cualquier bien y recibes 1 del suyo. Las 🏺 Reliquias antiguas no se pueden intercambiar.");
H("🔁 Market: you can now <b>trade goods</b> with 😊 Friendly races. Give 2 of any alien good, get 1 of theirs (🏺 Ancient Relics can't be traded).",
  "🔁 Mercado: ahora puedes <b>intercambiar bienes</b> con razas 😊 Amistosas. Da 2 de cualquier bien alienígena y recibe 1 del suyo (las 🏺 Reliquias antiguas no se pueden intercambiar).");
// 🪧 compact race panel (chips + tabs)
Object.assign(ES, { "Relations & bonuses": "Relaciones y bonificaciones", "Distance: one way": "Distancia: solo ida", "Your trade route keeps them happy": "Tu ruta comercial los mantiene contentos",
  "They start to cool off without a gift, a contract or a trade route": "Empiezan a enfriarse sin un regalo, un contrato o una ruta comercial", "Close": "Cerrar" });
rx(String.raw`Favourite gift: \+(\d+) friendship`, "Regalo favorito: +$1 de amistad");
rx(String.raw`Also likes: \+(\d+) friendship`, "También le gusta: +$1 de amistad");
rx(String.raw`Wants a mix of these goods \(\+(\d+) friendship\)`, "Quiere una mezcla de estos bienes (+$1 de amistad)");
rx(String.raw`They send back (\d+) per gift \(more when you level up\)`, "Te devuelven $1 por regalo (más al subir de nivel)");
rx(String.raw`Rivals: friendship you earn here costs (\d+)% of it with them`, "Rivales: la amistad que ganes aquí te cuesta un $1 % de ella con ellos");
rx(String.raw`−(\d+) friendship an hour \(never below Friendly\)`, "−$1 de amistad por hora (nunca por debajo de Amistosa)");
rx(String.raw`You have (\d+) paintings? in your collection\.`, "Tienes $1 cuadros en tu colección.");
// 🔔 Space tab alerts
Object.assign(ES, { "Something is ready in 🌌 Space": "Hay algo listo en 🌌 Espacio", "A harvester is back from the Stardust Drift": "Una cosechadora ha vuelto de la Deriva de Polvo Estelar",
  "You already have the goods for a contract offer": "Ya tienes los bienes para una oferta de contrato", "A contract is ready to deliver": "Hay un contrato listo para entregar",
  "Crafting is done": "La artesanía ha terminado", "You can afford a research level": "Puedes pagar un nivel de investigación",
  "Crafting is done · You can afford a research level": "La artesanía ha terminado · Puedes pagar un nivel de investigación" });
H("🌌 Space is easier to use: the system panel now sits beside the star map (a slide-up sheet on phones), race panels are shorter, and a gold <b>!</b> on the Space tabs shows when a harvester is back, a contract can be delivered, crafting is done or you can afford research.",
  "🌌 El Espacio es más cómodo: el panel del sistema está ahora junto al mapa estelar (una hoja que sube desde abajo en el móvil), los paneles de las razas son más cortos y un <b>!</b> dorado en las pestañas del Espacio avisa cuando vuelve una cosechadora, puedes entregar un contrato, termina la artesanía o puedes pagar una investigación.");
// 🔁 auto-harvest
Object.assign(ES, { "when a frigate is free": "cuando haya una fragata libre", "always (wait for a free frigate)": "siempre (esperar a una fragata libre)", "never": "nunca",
  "Waiting for a free frigate.": "Esperando a una fragata libre.", "Escort:": "Escolta:", "Escort": "Escolta", "Escolta": "Escolta", "Keep harvesting": "Seguir cosechando",
  "harvesters fly out again on their own, also while the game is closed": "las cosechadoras vuelven a salir solas, también con el juego cerrado" });
hrx(String.raw`🔁 <b>Keep harvesting:<\/b> harvesters fly out again on their own, also while the game is closed`, "🔁 <b>Seguir cosechando:</b> las cosechadoras vuelven a salir solas, también con el juego cerrado");
rx(String.raw`(🔁 )?Your harvesters made (\d+) trips? to the Stardust Drift and brought home ✨ <b>([\d.,]+)<\/b> stardust( \(pirates took ([\d.,]+)\))?\.`, (m, e, n, d, x, l) =>
  `${e || ""}Tus cosechadoras han hecho ${n} viaje${n === "1" ? "" : "s"} a la Deriva de Polvo Estelar y han traído ✨ <b>${d}</b> de polvo estelar${l ? ` (los piratas se llevaron ${l})` : ""}.`);
H("🔁 Stardust Drift: new <b>Keep harvesting</b> switch. Harvesters fly out again on their own (also while the game is closed), with an escort when a frigate is free, always, or never.",
  "🔁 Deriva de Polvo Estelar: nuevo interruptor <b>Seguir cosechando</b>. Las cosechadoras vuelven a salir solas (también con el juego cerrado), con escolta cuando haya una fragata libre, siempre o nunca.");
H("🔁 <b>Keep harvesting:</b> tick the box in the Stardust Drift panel and free harvesters fly out again on their own, also while the game is closed. Choose the escort: when a frigate is free, always (they wait for a free frigate), or never.",
  "🔁 <b>Seguir cosechando:</b> marca la casilla en el panel de la Deriva de Polvo Estelar y las cosechadoras libres vuelven a salir solas, también con el juego cerrado. Elige la escolta: cuando haya una fragata libre, siempre (esperan a una fragata libre) o nunca.");
// 🎰 in-game bar + ↶ Undo on every chip table
Object.assign(ES, { "Lv": "Nv.", "XP multiplier at this table": "Multiplicador de XP en esta mesa", "Free bet chips you own": "Fichas de apuesta gratis que tienes", "↶ Undo": "↶ Deshacer", "Undo": "Deshacer",
  "Your money: you bet straight from it": "Tu dinero: apuestas directamente con él" });
hrx(String.raw`Lv <b>(\d+)<\/b>`, "Nv. <b>$1</b>");
rx(String.raw`Gambler level · (max level|([\d.,]+) \/ ([\d.,]+) XP)`, (m, x, a, b) => `Nivel de jugador · ${a ? `${a} / ${b} XP` : "nivel máximo"}`);
rx(String.raw`Hot Tables: (.+) · \+(\d+) XP multiplier`, (m, g, n) => `Mesas calientes: ${ES[g] || g} · +${n} al multiplicador de XP`);
rx(String.raw`Next hot game: (.+)`, (m, g) => `Próximo juego caliente: ${ES[g] || g}`);
H("🎰 Casino tables are easier to play: while a game is open, one slim bar shows your level, money, Hot Tables timer and free chips, so the table starts higher. Every chip table (Roulette, Blackjack, Baccarat, Hold'em) now has the same buttons in the same order, with <b>↶ Undo</b> everywhere; on phones they stay at the bottom of the screen.",
  "🎰 Las mesas del casino son más cómodas: con un juego abierto, una barra fina muestra tu nivel, tu dinero, el temporizador de mesas calientes y las fichas gratis, así la mesa empieza más arriba. Todas las mesas con fichas (ruleta, blackjack, baccarat y Hold'em) tienen ahora los mismos botones en el mismo orden, con <b>↶ Deshacer</b> en todas; en el móvil se quedan en la parte de abajo de la pantalla.");
// 🎰 lobby rework: one card per game + continue playing + table switch
Object.assign(ES, { "Continue playing": "Seguir jugando", "Classic": "Clásica", "High": "Altas", "Super": "Súper", "Switch table": "Cambiar de mesa", "Finish this round first.": "Termina primero esta ronda.",
  "European roulette: bet on numbers, colours, dozens and more.": "Ruleta europea: apuesta a números, colores, docenas y más.",
  "Beat the dealer to 21 with up to 3 hands at once.": "Gana a la banca llegando a 21 con hasta 3 manos a la vez.",
  "Bet on Player, Banker or a Tie: the hand closest to 9 wins.": "Apuesta a Jugador, Banca o Empate: gana la mano más cercana a 9.",
  "Jacks or Better with a joker, and a jackpot on every table.": "Jacks or Better con comodín, y un bote en cada mesa.",
  "Beat the dealer's poker hand with 1 or 2 seats.": "Gana a la mano de póquer de la banca con 1 o 2 asientos.",
  "Drop up to 20 balls into multipliers from 0.3× to 250×.": "Suelta hasta 20 bolas hacia multiplicadores de 0,3× a 250×.",
  "Climb a 20-step ladder up to 50,000×. Cash out before a red ball!": "Sube una escalera de 20 peldaños hasta 50.000×. ¡Cobra antes de que salga una bola roja!",
  "A 7×7 cluster slot with lab spots that grow up to ×128.": "Una tragaperras de grupos de 7×7 con casillas de laboratorio que crecen hasta ×128." });
rx(String.raw`(Classic|High rollers|Super high rollers) · (?:bets )?(${NUM}) – (${NUM})`, (m, t, a, b) => `${{ Classic: "Clásica", "High rollers": "Apuestas altas", "Super high rollers": "Apuestas súper altas" }[t]} · ${a} – ${b}`);
H("🎰 New casino lobby: one card per game with a quick table switch (Classic, High rollers, Super high rollers), a <b>▶ Continue playing</b> row with the 🔥 hot game and your last tables, and a table switch in the bar while you play.",
  "🎰 Nuevo vestíbulo del casino: una tarjeta por juego con un cambio rápido de mesa (clásica, apuestas altas, apuestas súper altas), una fila <b>▶ Seguir jugando</b> con el juego caliente 🔥 y tus últimas mesas, y un cambio de mesa en la barra mientras juegas.");
H("🎰 Shorter tables: empty Blackjack and Hold'em tables take less room between rounds, and the Video Poker and Hold'em payout tables start folded after your first 3 rounds (📋 Show opens them again).",
  "🎰 Mesas más cortas: las mesas vacías de blackjack y Hold'em ocupan menos espacio entre rondas, y las tablas de pagos del videopóquer y del Hold'em empiezan plegadas después de tus 3 primeras rondas (📋 Mostrar las vuelve a abrir).");
hrx(String.raw`(\{i\}|<img[^>]*>)?<span>(.+?)<\/span>&nbsp;in ([\d:]+)`, (m, i, g, t) => `${i || ""}<span>${ES[g] || g}</span>&nbsp;en ${t}`);
hrx(String.raw`(\{i\}|<img[^>]*>)?<span>(.+?)<\/span> in ([\d:]+)`, (m, i, g, t) => `${i || ""}<span>${ES[g] || g}</span> en ${t}`);
rx(String.raw`in ([\d:]+)`, "en $1");
// 🏢 compact businesses
Object.assign(ES, { "free worker slots earn nothing": "las plazas de trabajador libres no ganan nada", "Show ›": "Ver ›", "Full": "Completo", "Details": "Detalles", "▴ Fold": "▴ Plegar", "▴ Hide": "▴ Ocultar", "▴ Hide offers": "▴ Ocultar ofertas", "Hide offers": "Ocultar ofertas" });
rx(String.raw`(\d+) (business needs|businesses need) staff`, (m, n, x) => `${n} ${x.startsWith("business ") ? "negocio necesita" : "negocios necesitan"} personal`);
rx(String.raw`(\d+) (business|businesses) · (\d+) \/ (\d+) workers`, (m, n, x, a, b) => `${n} ${x === "business" ? "negocio" : "negocios"} · ${a} / ${b} trabajadores`);
rx(String.raw`Hire · (\d+) free`, "Contratar · $1 libres");
H("🏢 Businesses are easier to manage: the shop is wider on big screens, each business is one compact row (2 per line) with its workers bar, and a gold banner takes you straight to businesses that still have free worker slots. Tap <b>👷 Hire</b> or <b>Details</b> to open one.",
  "🏢 Los negocios son más fáciles de gestionar: la tienda es más ancha en pantallas grandes, cada negocio es una fila compacta (2 por línea) con su barra de trabajadores, y un aviso dorado te lleva directamente a los negocios que aún tienen plazas libres. Pulsa <b>👷 Contratar</b> o <b>Detalles</b> para abrir uno.");
// 💡 income hints
Object.assign(ES, { "Hire workers to start earning": "Contrata trabajadores para empezar a ganar", "A business has free worker slots": "Un negocio tiene plazas de trabajador libres",
  "The most worker income for each coin you spend": "Los mayores ingresos de trabajadores por cada moneda que gastas", "Best value": "Mejor valor" });
rx(String.raw`Need (${NUM}) more`, "Faltan $1");
rx(String.raw`Max ×(\d+) · (${NUM})`, "Máx. ×$1 · $2");
rx(String.raw`(🏢 )?Bought (\d+) × (.+) for (${NUM})\.`, (m, e, n, b, x) => `${e || ""}Has comprado ${n} × ${ES[b] || b} por ${x}.`);
H("💡 Income tips: a gold <b>!</b> on Income and Businesses when a business has free worker slots, a <b>⭐ Best value</b> tag on the business with the most income per coin, a <b>Max</b> button to buy several at once, and Buy buttons now say how much money is missing.",
  "💡 Ayudas en Ingresos: un <b>!</b> dorado en Ingresos y Negocios cuando un negocio tiene plazas libres, una etiqueta <b>⭐ Mejor valor</b> en el negocio con más ingresos por moneda, un botón <b>Máx.</b> para comprar varios a la vez, y los botones de compra ahora dicen cuánto dinero falta.");
// 📈 investing layout
Object.assign(ES, { "Profit": "Beneficio", "Worth": "Valor", "Stock market ETF": "ETF de bolsa", "Global Freight Co. shares": "Acciones de Global Freight Co.", "Broker ETF": "ETF del bróker",
  "needs a Brokerage Firm (Income, Investor level 10)": "necesita una Agencia de Bolsa (Ingresos, nivel de inversor 10)",
  "opens with Logistics (buy your first Car Salon)": "se abre con Logística (compra tu primer concesionario)", "All-time profits": "Beneficios totales" });
rx(String.raw`(\d+) (property|properties)`, (m, n, x) => `${n} ${x === "property" ? "propiedad" : "propiedades"}`);
rx(String.raw`Investor level · (max level|([\d.,]+) \/ ([\d.,]+) XP)`, (m, x, a, b) => `Nivel de inversor · ${a ? `${a} / ${b} XP` : "nivel máximo"}`);
H("📈 Investing is tidier: one slim bar shows your level, money and holdings, and the Investing page starts with a portfolio list (worth, profit and a mini chart for each investment). Pick one to open its chart and buy/sell controls.",
  "📈 Inversiones más ordenadas: una barra fina muestra tu nivel, tu dinero y tus inversiones, y la página de Inversiones empieza con una lista de cartera (valor, beneficio y un minigráfico de cada inversión). Elige una para abrir su gráfico y sus controles de compra y venta.");
// 🪙 live trading tabs and positions list
Object.assign(ES, { "Coin": "Moneda", "₿ BTC": "₿ BTC", "Ξ ETH": "Ξ ETH", "◎ SOL": "◎ SOL" });
rx(String.raw`Open positions \((\d+)\)`, "Posiciones abiertas ($1)");
hrx(String.raw`📋 Open positions \((\d+)\)( · ⏳ limit orders \((\d+)\))?`, (m, a, x, b) => `📋 Posiciones abiertas (${a})${x ? ` · ⏳ órdenes límite (${b})` : ""}`);
rx(String.raw`Your (BTC|ETH|SOL) positions are in the list at the top\.`, "Tus posiciones de $1 están en la lista de arriba.");
H("🪙 Live trading is easier: one coin at a time with tabs (price, 24h change and how many positions you have), a big Open button with its preview right under it, and all your open positions and limit orders together in one list at the top.",
  "🪙 El trading en vivo es más cómodo: una moneda a la vez con pestañas (precio, cambio en 24 h y cuántas posiciones tienes), un botón grande de Abrir con su vista previa justo debajo, y todas tus posiciones abiertas y órdenes límite juntas en una lista arriba.");
// 🔁 investing Buy | Sell
rx(String.raw`You put in (${NUM}) · (${NUM}) left`, "Inviertes $1 · te quedan $2");
rx(String.raw`You only have (${NUM})\.`, "Solo tienes $1.");
rx(String.raw`You get (${NUM}) \(no fee\)`, "Recibes $1 (sin comisión)");
H("🔁 Investing: each investment now has one <b>Buy | Sell</b> switch with a single amount row. In Sell mode the % buttons fill a share of what you hold, and a line tells you what you put in or get back.",
  "🔁 Inversiones: cada inversión tiene ahora un interruptor <b>Comprar | Vender</b> con una sola fila de cantidad. En modo Vender, los botones de % rellenan una parte de lo que tienes, y una línea te dice cuánto pones o recibes.");
rx(String.raw`Sold (${NUM}) of gold \(no fee\)\.`, "Has vendido $1 de oro (sin comisión).");
rx(String.raw`Next gold sale in ([\d:]+)`, "Próxima venta de oro en $1");
// 🚚 logistics compact rows
Object.assign(ES, { "Best": "Mejor", "Best per sec": "Mejor por segundo", "Send all on their best contract": "Enviar todos a su mejor contrato", "at the depot": "en el depósito", "in port": "en el puerto", "at the airport": "en el aeropuerto",
  "trucks waiting for a contract": "camiones esperando un contrato", "tankers waiting for a contract": "petroleros esperando un contrato", "planes waiting for a contract": "aviones esperando un contrato", "⭐ Best": "⭐ Mejor", "⭐ Best per sec": "⭐ Mejor por segundo", "🚀 Send": "🚀 Enviar", "⭐ Send all on their best contract": "⭐ Enviar todos a su mejor contrato", "EXPRESS": "EXPRÉS" });
rx(String.raw`Other offers \((\d+)\) ▸`, "Otras ofertas ($1) ▸");
rx(String.raw`(\d+) (trucks|tankers|planes) waiting for a contract`, (m, n, x) => `${n} ${{ trucks: "camiones", tankers: "petroleros", planes: "aviones" }[x]} esperando un contrato`);
rx(String.raw`(\S+ )?Sent (\d+) on their best contracts\.`, (m, e, n) => `${e || ""}${n} enviados a sus mejores contratos.`);
rx(String.raw`(${NUM}) left`, "Quedan $1");
H("🚚 Logistics is faster to run: every vehicle is one compact row, idle ones show their ⭐ best offer (most money per second) with a <b>Send</b> button, and <b>⭐ Send all</b> puts every waiting vehicle on its best contract at once. \"Other offers\" still opens all 4.",
  "🚚 La logística es más rápida: cada vehículo es una fila compacta, los que esperan muestran su ⭐ mejor oferta (más dinero por segundo) con un botón <b>Enviar</b>, y <b>⭐ Enviar todos</b> manda a cada vehículo libre a su mejor contrato de una vez. \"Otras ofertas\" sigue abriendo las 4.");
// 🌍 earth slim bar + fleet tabs
Object.assign(ES, { "Trucks": "Camiones", "Tankers": "Petroleros", "Planes": "Aviones", "locked": "bloqueado", "none yet": "ninguno todavía", "Waiting for a contract": "Esperando un contrato", "Broken down": "Averiado",
  "Contracts fulfilled": "Contratos cumplidos", "Delivered (all time)": "Entregado (total)" });
rx(String.raw`(\d+) on the road( · (\d+) waiting)?( · (\d+) broken)?`, (m, a, x, b, y, c) => `${a} en ruta${x ? ` · ${b} esperando` : ""}${y ? ` · ${c} averiados` : ""}`);
rx(String.raw`(Trucks|Tankers|Planes) on the road \/ owned`, (m, x) => `${{ Trucks: "Camiones", Tankers: "Petroleros", Planes: "Aviones" }[x]} en ruta / en propiedad`);
rx(String.raw`Logistics level · (max level|([\d.,]+) \/ ([\d.,]+) XP)`, (m, x, a, b) => `Nivel de logística · ${a ? `${a} / ${b} XP` : "nivel máximo"}`);
H("🌍 Earth logistics is tidier: one slim bar shows your level, money, vehicles on the road and contracts, and Trucks · Tankers · Planes tabs show one fleet at a time (with a <b>!</b> when vehicles wait or break down). The world map follows the tab you pick.",
  "🌍 La logística de la Tierra está más ordenada: una barra fina muestra tu nivel, tu dinero, los vehículos en ruta y los contratos, y las pestañas Camiones · Petroleros · Aviones muestran una flota a la vez (con un <b>!</b> cuando hay vehículos esperando o averiados). El mapa del mundo sigue la pestaña que elijas.");
hrx(String.raw`(\{i\}|<img[^>]*>)(${NUM}) · (\{i\}|<img[^>]*>)([\dhms: ]+) · <b>≈ (${NUM}) \/ sec<\/b>`, "$1$2 · $3$4 · <b>≈ $5 / s</b>");
Object.assign(ES, { "BROKEN DOWN": "AVERIADO", "This truck needs repairs before it can take new contracts.": "Este camión necesita reparaciones antes de aceptar contratos nuevos." });
// 🗺️ map size
Object.assign(ES, { "⤢ Full map": "⤢ Mapa completo", "⤡ Smaller map": "⤡ Mapa más pequeño", "How to read the map": "Cómo leer el mapa" });
H("🗺️ The world map is smaller by default (⤢ Full map makes it full width again), its help text moved into an ℹ️ button, and on phones it starts folded.",
  "🗺️ El mapa del mundo es más pequeño por defecto (⤢ Mapa completo lo vuelve a poner a todo el ancho), su texto de ayuda está ahora en un botón ℹ️, y en el móvil empieza plegado.");
// 🏆 achievements layout
Object.assign(ES, { "Almost there": "Casi lo tienes", "⭐ Almost there": "⭐ Casi lo tienes", "Fold ▴": "Plegar ▴" });
rx(String.raw`(\d+) \/ (\d+) · Show ▸`, "$1 / $2 · Ver ▸");
rx(String.raw`Unlocked (\d+\/\d+\/\d+)`, "Desbloqueado el $1");
H("🏆 Achievements are easier to browse: smaller cards (3 per row), finished categories fold into one line, and a new <b>⭐ Almost there</b> box shows the achievements you are closest to.",
  "🏆 Los logros son más fáciles de ver: tarjetas más pequeñas (3 por fila), las categorías terminadas se pliegan en una línea, y un nuevo recuadro <b>⭐ Casi lo tienes</b> muestra los logros que tienes más cerca.");
// 🎁 rewards layout
Object.assign(ES, { "Wearing now:": "Llevas ahora:", "Wearing now": "Llevas ahora", "🪙 Coin": "🪙 Moneda", "🃏 Cards": "🃏 Cartas", "🖼️ Background": "🖼️ Fondo", "Coin": "Moneda", "Cards": "Cartas", "Background": "Fondo", "Classic": "Clásica",
  "🎁 Collections": "🎁 Colecciones", "Collections": "Colecciones", "✅ Your collections": "✅ Tus colecciones", "Your collections": "Tus colecciones", "Still to unlock": "Por desbloquear", "closest first": "las más cercanas primero",
  "👕 Wear": "👕 Llevar", "Wear": "Llevar", "✓ Wearing · take off": "✓ Puesto · quitar", "Wearing · take off": "Puesto · quitar", "Nothing matches this filter.": "Nada coincide con este filtro." });
rx(String.raw`(\d+) \/ (\d+) collections unlocked`, "$1 / $2 colecciones desbloqueadas");
hrx(String.raw`🔒 Still to unlock <span>· closest first<\/span>`, "🔒 Por desbloquear <span>· las más cercanas primero</span>");
H("🎁 Rewards are easier to use: the page shows what you're wearing now, your unlocked collections come first with <b>👕 Wear</b> buttons, and locked collections are short rows sorted by how close you are (tap one to preview its items).",
  "🎁 Las recompensas son más cómodas: la página muestra lo que llevas ahora, tus colecciones desbloqueadas aparecen primero con botones <b>👕 Llevar</b>, y las bloqueadas son filas cortas ordenadas por lo cerca que estás (toca una para ver sus objetos).");
H("🗂️ Achievements: on big screens the categories are now a list in the left menu with a progress ring each; on phones they are one row you can swipe.",
  "🗂️ Logros: en pantallas grandes, las categorías son ahora una lista en el menú de la izquierda con un anillo de progreso cada una; en el móvil son una fila que puedes deslizar.");
// 🎰 casino slim bar in the lobby
Object.assign(ES, { "Cashback on lost bets": "Reembolso de apuestas perdidas", "Free bet chips: refill over time": "Fichas de apuesta gratis: se recargan con el tiempo", "All-time earnings": "Ganancias totales" });
Object.assign(ES, { "free chips ▾": "fichas gratis ▾", "free chips ▴": "fichas gratis ▴" });
rx(String.raw`All-time earnings · total bet (${NUM})`, "Ganancias totales · apostado en total $1");
H("🎰 The casino now matches the other pages: one slim bar (level, money, Hot Tables, cashback, all-time earnings and free chips) replaces the four big cards in the lobby and the Online casino. Tap the free chips to open their refill timers.",
  "🎰 El casino ya se parece a las demás páginas: una barra fina (nivel, dinero, mesas calientes, reembolso, ganancias totales y fichas gratis) sustituye a las cuatro tarjetas grandes en el vestíbulo y en el casino online. Toca las fichas gratis para ver sus temporizadores de recarga.");
rx(String.raw`in ([\d:]+)`, "en $1");
rx(String.raw`· ([\d:]+)`, "· $1");
// ⚖️ balance update (businesses, rent, ETF, GFC, Broker ETF cap, Science gate)
rx(String.raw`Income ×([\d.]+)`, (m, a) => `Ingresos ×${a.replace(".", ",")}`);
rx(String.raw`Income ×([\d.]+) · ×([\d.]+) at (\d+) owned`, (m, a, b, n) => `Ingresos ×${a.replace(".", ",")} · ×${b.replace(".", ",")} con ${n} en propiedad`);
rx(String.raw`(.*) · 🚀 ×2, \+0\.5 every 2 owned`, (m, a) => `${es(a)} · 🚀 ×2, +0,5 cada 2 en propiedad`);
rx(String.raw`(.*) · 🚀 ×2`, (m, a) => `${es(a)} · 🚀 ×2`);
rx(String.raw`Auto cash-out: \+(${NUM}), and (${NUM}) invested again\.`, "Retirada automática: +$1, y $2 invertidos de nuevo.");
rx(String.raw`Broker ETF hit (${NUM}): cashed out and bought back in with (${NUM})\.`, "El ETF del bróker llegó a $1: retirado y reinvertido con $2.");
rx(String.raw`At the (${NUM}) cap: it won't grow more\. Cash out to start again\.`, "En el tope de $1: no crecerá más. Retíralo para empezar de nuevo.");
Object.assign(ES, { "Auto cash-out at 10 gcoin, then invest 10,000,000 again": "Retirada automática a 10 gcoin, y volver a invertir 10.000.000" });
H("⚖️ Balance update: businesses matter for longer. 🚘 Car Salons earn <b>×2</b>. 🎰 Casinos and 🏨 Hotels earn <b>×2</b>, and <b>+0.5 more for every 2 you own</b> (2 owned ×2.5, 4 owned ×3 … 10 owned ×4.5).",
  "⚖️ Ajuste de equilibrio: los negocios importan durante más tiempo. Los 🚘 concesionarios ganan <b>×2</b>. Los 🎰 casinos y 🏨 hoteles ganan <b>×2</b>, y <b>+0,5 más por cada 2 que tengas</b> (con 2 ×2,5, con 4 ×3 … con 10 ×4,5).");
H("🏠 Real estate now pays <b>0.8% rent every 60 seconds</b> (was 1.2% every 45 seconds), about +48% an hour.",
  "🏠 Los inmuebles pagan ahora <b>un 0,8% de alquiler cada 60 segundos</b> (antes 1,2% cada 45 segundos), unos +48% por hora.");
H("📈 Stock market ETF: the small up move is now +1.2% (was +1.5%), about <b>+25% an hour</b> on average. It still swings a lot in the short term, so good timing can beat that.",
  "📈 ETF de bolsa: la subida pequeña es ahora +1,2% (antes +1,5%), unos <b>+25% por hora</b> de media. Sigue moviéndose mucho a corto plazo, así que con buen ojo puedes ganar más.");
H("🚚 Global Freight Co. shares rise about <b>+35% an hour</b> on average: ups and downs are now the same size (±1% per contract) with a small steady drift.",
  "🚚 Las acciones de Global Freight Co. suben unos <b>+35% por hora</b> de media: las subidas y bajadas son ahora del mismo tamaño (±1% por contrato) con una pequeña subida constante.");
H("💼 Broker ETF now grows up to <b>10 gcoin</b> at most. New <b>🔁 Auto cash-out</b>: at the cap it cashes out for you and invests 10,000,000 again.",
  "💼 El ETF del bróker crece ahora hasta <b>10 gcoin</b> como máximo. Nuevo <b>🔁 Retirada automática</b>: al llegar al tope lo retira por ti y vuelve a invertir 10.000.000.");
H("🔬 Science opens earlier: it now needs <b>Logistics 30, Investor 30 and Gambler 20</b> (was 50 / 50 / 25).",
  "🔬 La ciencia se abre antes: ahora pide <b>Logística 30, Inversor 30 y Jugador 20</b> (antes 50 / 50 / 25).");
H("🌌 Prestige resets no longer touch Space: friendships, goods, stardust, crafted items, research and contracts all stay. Ships in flight finish their trip, and friendships don't cool off while you have no ships.",
  "🌌 El prestigio ya no afecta al espacio: las amistades, los bienes, el polvo estelar, los objetos fabricados, la investigación y los contratos se mantienen. Las naves en vuelo terminan su viaje, y las amistades no se enfrían mientras no tengas naves.");
H("🎁 Free casino bet chips now go back to 0 on a prestige reset. 🎟️ VIP Coins keeps them: pick it and your free chips stay on that and every later reset.",
  "🎁 Las fichas de apuesta gratis del casino vuelven ahora a 0 al hacer un reinicio de prestigio. 🎟️ VIP Coins las conserva: elígelo y tus fichas gratis se mantienen en ese reinicio y en todos los siguientes.");
// ⚙️ Settings: save row, account, danger zone · 🏠 main menu badge
Object.assign(ES, { "Saved": "Guardado", "just now": "ahora mismo", "Save now": "Guardar ya", "Saves itself every 30 seconds and after every action.": "Se guarda solo cada 30 segundos y tras cada acción.",
  "Danger zone": "Zona de peligro", "Sync now": "Sincronizar ya", "NEW": "NUEVO" });
rx(String.raw`(\d+) s ago`, "hace $1 s");
rx(String.raw`(\d+) min ago`, "hace $1 min");
rx(String.raw`(\d+) h ago`, "hace $1 h");
// 📰 older patch notes that had no Spanish yet
H("🏆 New <b>🪐 Space</b> achievements section: 5 achievements.",
  "🏆 Nueva sección de logros <b>🪐 Espacio</b>: 5 logros.");
H("🐞 <b>Report a bug</b> is now open in ⚙️ Settings: describe the problem and send it by email (or copy the report) to contact@empireofcoins.com.",
  "🐞 <b>Informar de un error</b> ya está disponible en ⚙️ Ajustes: describe el problema y envíalo por correo (o copia el informe) a contact@empireofcoins.com.");
H("🏴‍☠️ Nebula Strike: after beating Admiral Dreadmaw, you can buy a <b>pirate chest</b> in the hangar for ✨ 10,000 stardust. Same prizes and odds as the level 4 loot box, pet included.",
  "🏴‍☠️ Nebula Strike: tras vencer al almirante Dreadmaw, puedes comprar un <b>cofre pirata</b> en el hangar por ✨ 10.000 de polvo estelar. Mismos premios y probabilidades que la caja de botín del nivel 4, mascota incluida.");
H("🌐 More of the game in <b>Español</b>: the rules in Investing, Logistics and Live trading, every casino game (buttons, rules, pay tables and results), the Gold Mine Dig and Art Gallery mini-games, all achievement names and descriptions, and the Shop and reward items.",
  "🌐 Más partes del juego en <b>español</b>: las reglas de Inversiones, Logística y Trading en vivo, todos los juegos del casino (botones, reglas, tablas de premios y resultados), los minijuegos Excavación en la mina de oro y Galería de arte, todos los nombres y descripciones de logros, y los objetos de la Tienda y de las recompensas.");
H("🎴 New card game: <b>Baccarat</b>! Bet on Player, Banker or a Tie, plus Pair side bets. Three tables with the same limits as Blackjack. Unlocks at <b>Gambler level 20</b>.",
  "🎴 Nuevo juego de cartas: ¡<b>Baccarat</b>! Apuesta por el Jugador, la Banca o el Empate, además de apuestas laterales de Pareja. Tres mesas con los mismos límites que el Blackjack. Se desbloquea con el <b>nivel 20 de Jugador</b>.");
H("🎈 New <b>Sky Climb: High rollers</b> table with bets from 5 to 500 scoin.",
  "🎈 Nueva mesa <b>Sky Climb: apuestas altas</b> con apuestas de 5 a 500 scoin.");
H("🧬 New slot: <b>Gene Cascade</b>! A 7×7 grid of specimens: clusters of 5+ pay and tumble, 🔬 lab spots grow from ×2 up to ×128, and 🧪 DNA vials give up to 30 free spins where the spots stay. High rollers and Super high rollers tables. Unlocks after your <b>1st prestige</b> at <b>Gambler level 40</b>. You can also 🛒 buy the free spins for 50.5× your bet.",
  "🧬 Nueva tragaperras: ¡<b>Gene Cascade</b>! Una cuadrícula de 7×7 especímenes: los grupos de 5 o más pagan y caen, las 🔬 casillas de laboratorio crecen de ×2 hasta ×128, y los 🧪 viales de ADN dan hasta 30 tiradas gratis en las que las casillas se mantienen. Mesas de apuestas altas y apuestas súper altas. Se desbloquea tras tu <b>1.er prestigio</b> con el <b>nivel 40 de Jugador</b>. También puedes 🛒 comprar las tiradas gratis por 50,5× tu apuesta.");
H("🐍🐉 New reward card decks: <b>Snake in a Top Hat</b> for 🃏 Blackjack veteran (1,000 hands) and <b>Dragon</b> for 🎴 Baccarat high society (500 hands), <b>Rat Hacker</b> for 🎴 Video Poker veteran (1,000 hands), <b>Cat Cowboy</b> for 🤠 Ultimate Texas Hold'em veteran (1,000 hands).",
  "🐍🐉 Nuevas barajas de recompensa: <b>Serpiente con chistera</b> por 🃏 Veterano del Blackjack (1.000 manos), <b>Dragón</b> por 🎴 Alta sociedad del Baccarat (500 manos), <b>Rata hacker</b> por 🎴 Veterano del Video Póker (1.000 manos) y <b>Gato vaquero</b> por 🤠 Veterano del Ultimate Texas Hold'em (1.000 manos).");
H("🏆 ♠️ Royal Flush! and 💰 Jackpot! are now one achievement, <b>Royal Flush or Jackpot!</b>: a Royal Flush in Video Poker or Hold'em, or the top of Sky Climb. If you had either one, you keep it.",
  "🏆 ♠️ ¡Escalera real! y 💰 ¡Bote! son ahora un solo logro, <b>¡Escalera real o bote!</b>: una escalera real en Video Póker o Hold'em, o la cima de Sky Climb. Si ya tenías alguno de los dos, lo conservas.");
H("🌐 New language: <b>Español</b> (Spain). Switch it in ⚙️ Settings or at the top of the main menu. This first part covers the menus, buttons, Income, taxes and the tab headers; the rest of the game follows in the next updates.",
  "🌐 Nuevo idioma: <b>español</b> (España). Cámbialo en ⚙️ Ajustes o arriba en el menú principal. Esta primera parte cubre los menús, los botones, Ingresos, los impuestos y las cabeceras de las pestañas; el resto del juego llegará en las próximas actualizaciones.");
H("⭐ Prestige: <b>🎟️ VIP Coins</b> now gives a free 500 scoin chip every <b>10 minutes</b> and makes <b>every other free chip come twice as fast</b>. VIP Coins and 💼 Tycoon's Legacy can each be picked <b>once</b> (Global Empire twice), so over 4 prestiges you collect every bonus, in the order you choose.",
  "⭐ Prestigio: <b>🎟️ Monedas VIP</b> da ahora una ficha gratis de 500 scoin cada <b>10 minutos</b> y hace que <b>todas las demás fichas gratis lleguen el doble de rápido</b>. Monedas VIP y 💼 Legado del magnate se pueden elegir <b>una vez</b> cada uno (Imperio global, dos), así que en 4 prestigios consigues todas las bonificaciones, en el orden que quieras.");
H("🔥 Hot Tables now run 10 minutes hot, 10 minutes cooldown. The bonus grows with your Gambler level: +10, <b>+20</b> from level 50, <b>+40</b> from level 75.",
  "🔥 Las mesas calientes duran ahora 10 minutos activas y 10 minutos de pausa. La bonificación crece con tu nivel de Jugador: +10, <b>+20</b> desde el nivel 50, <b>+40</b> desde el nivel 75.");
H("🧮 Accountant <b>Good with numbers</b> now gives <b>+15%</b> company profit instead of +5%.",
  "🧮 El contable <b>Bueno con los números</b> da ahora <b>+15%</b> de beneficio a la empresa en vez de +5%.");
H("⛏️ <b>Gold Mine Dig: the deep mine!</b> The mine is now <b>250 m</b> deep and 25 tiles wide (the view follows you sideways), in three layers: the old mine, the 🌋 <b>lava zone</b> (100–170 m, hard basalt) and the 💠 <b>crystal caves</b> (170–250 m, even harder rock).",
  "⛏️ <b>Excavación en la mina de oro: ¡la mina profunda!</b> La mina tiene ahora <b>250 m</b> de profundidad y 25 casillas de ancho (la vista te sigue de lado), en tres capas: la mina antigua, la 🌋 <b>zona de lava</b> (100–170 m, basalto duro) y las 💠 <b>cuevas de cristal</b> (170–250 m, roca aún más dura).");
H("🌋 Lava: pools block the way, and rocks with glowing red cracks hide <b>lava pockets</b> that flow down and sideways when you break them (never up). Getting caught saves only 30% of your ore. 🔥 Below 150 m the heat burns your lamp 25% faster.",
  "🌋 Lava: los charcos cortan el paso, y las rocas con grietas rojas brillantes esconden <b>bolsas de lava</b> que fluyen hacia abajo y hacia los lados al romperlas (nunca hacia arriba). Si te atrapa, solo salvas el 30% de tu mineral. 🔥 Por debajo de 150 m el calor gasta tu lámpara un 25% más rápido.");
H("📦 <b>Treasure chests</b> below 130 m (1–2 per map, 5 bag slots each). Bring them up yourself to open them: 🪙 small (2–5 min of income), 💵 good (5–15 min), 💰 big (50–60 min), or the 💎 <b>jackpot</b> (1 in 5,000: 50,000 scoin, or 8 hours of income if that is more).",
  "📦 <b>Cofres del tesoro</b> por debajo de 130 m (1–2 por mapa, 5 huecos de la bolsa cada uno). Súbelos tú mismo para abrirlos: 🪙 pequeño (2–5 min de ingresos), 💵 bueno (5–15 min), 💰 grande (50–60 min) o el 💎 <b>bote</b> (1 entre 5.000: 50.000 scoin, u 8 horas de ingresos si es más).");
H("🔴 New ore: <b>Ruby</b> (500 sec of income) below 150 m. New upgrades: 🧯 <b>Heat suit</b> (survive one lava touch per run; Lv 2 also removes the heat) and 🪔 Bigger lamp levels 6 and 7 (paid with rubies). 🛗 <b>Mine lifts</b>: buy them before a run, each one takes you straight back to the surface with everything you carry.",
  "🔴 Nuevo mineral: <b>rubí</b> (500 s de ingresos) por debajo de 150 m. Nuevas mejoras: 🧯 <b>Traje térmico</b> (sobrevive a un toque de lava por partida; el nv. 2 también elimina el calor) y 🪔 Lámpara más grande niveles 6 y 7 (se pagan con rubíes). 🛗 <b>Ascensores de mina</b>: cómpralos antes de una partida; cada uno te sube directamente a la superficie con todo lo que lleves.");
H("Achievement <b>🎩 Pulling the strings</b> now needs <b>50</b> political influences instead of 100.",
  "El logro <b>🎩 Moviendo los hilos</b> pide ahora <b>50</b> influencias políticas en vez de 100.");
H("Achievement <b>🌍 Global network</b> now needs <b>5,000</b> logistics contracts instead of 10,000.",
  "El logro <b>🌍 Red global</b> pide ahora <b>5.000</b> contratos de logística en vez de 10.000.");
H("⛏️ New Mining achievement <b>🏅 Master Miner</b>: max out every Gold Mine Dig upgrade.",
  "⛏️ Nuevo logro de Minería <b>🏅 Maestro minero</b>: mejora al máximo todas las mejoras de la Excavación en la mina de oro.");
H("⛏️ The Gold Rush Collection now also needs <b>🪨 Regular miner</b> and <b>🟡 Golden touch</b> (players who already own it keep it).",
  "⛏️ La Colección Fiebre del oro pide ahora también <b>🪨 Minero habitual</b> y <b>🟡 Toque de oro</b> (quien ya la tenga la conserva).");
H("🚢 Logistics: the tab shows a <b>red ❗ warning</b> while a truck is broken down and not repaired.",
  "🚢 Logística: la pestaña muestra un <b>aviso rojo ❗</b> mientras un camión esté averiado y sin reparar.");
H("Achievement <b>Art market mogul</b> now needs <b>250</b> paintings sold instead of 1,000.",
  "El logro <b>Magnate del mercado del arte</b> pide ahora <b>250</b> cuadros vendidos en vez de 1.000.");
H("The game has a new name: <b>Empire of Coins</b>, with a new logo, browser tab icon, loading screen and this main menu.",
  "El juego tiene un nuevo nombre: <b>Empire of Coins</b>, con nuevo logo, icono de pestaña, pantalla de carga y este menú principal.");
H("New first business: the <b>🌭 Hot Dog Stand</b> (100, 2 workers, no accountant or HR, up to 3). The guided start now begins with it.",
  "Nuevo primer negocio: el <b>🌭 Puesto de perritos</b> (100, 2 trabajadores, sin contable ni RR. HH., hasta 3). El inicio guiado empieza ahora con él.");
H("Hotels: at most <b>5 Concierges</b> per hotel. More Concierges stacked their bonus far too high.",
  "Hoteles: como máximo <b>5 conserjes</b> por hotel. Con más conserjes la bonificación se acumulaba demasiado.");
H("📱 <b>Phone mode</b>: on screens up to 760 px the tabs move to the bottom, the game no longer zooms out, the casino jumps straight to the table, and blur effects and endless glows are turned off so phones run smoother.",
  "📱 <b>Modo móvil</b>: en pantallas de hasta 760 px las pestañas pasan abajo, el juego ya no se aleja, el casino va directo a la mesa, y se desactivan los desenfoques y brillos continuos para que los móviles vayan más fluidos.");
H("New <b>⛏️ Mining</b> achievements section: 16 achievements for the Gold Mine Dig.",
  "Nueva sección de logros <b>⛏️ Minería</b>: 16 logros para la Excavación en la mina de oro.");
H("⛏️ Gold Mine Dig: <b>upgrades</b> (lamp, bag, pickaxe, boots, appraiser, energy tank, fast recharge, rescue insurance) paid with money and ore, and an <b>🏦 ore vault</b>: keep ore after a run or sell it.",
  "⛏️ Excavación en la mina de oro: <b>mejoras</b> (lámpara, bolsa, pico, botas, tasador, depósito de energía, recarga rápida, seguro de rescate) que se pagan con dinero y mineral, y una <b>🏦 cámara de mineral</b>: guarda el mineral tras una partida o véndelo.");
H("Art Gallery: a copy needs at least <b>50% match</b> to be sold or kept.",
  "Galería de arte: una copia necesita al menos un <b>50% de parecido</b> para venderla o conservarla.");
H("New <b>🎮 Mini-games</b> tab: the 🖼️ Art Gallery moved here, plus a new game, <b>⛏️ Gold Mine Dig</b> (test version): dig for ore with your mole miner, unlocked by your first gold mine.",
  "Nueva pestaña <b>🎮 Minijuegos</b>: la 🖼️ Galería de arte se ha trasladado aquí, además de un juego nuevo, <b>⛏️ Excavación en la mina de oro</b> (versión de prueba): excava en busca de mineral con tu topo minero; se desbloquea con tu primera mina de oro.");
H("New rewards: three <b>Master coins</b> for reaching level 99: 🦊 Gambler, 🦉 Investor and 🦅 Logistics.",
  "Nuevas recompensas: tres <b>monedas de maestro</b> por llegar al nivel 99: 🦊 Jugador, 🦉 Inversor y 🦅 Logística.");
H("New reward: <b>🦛 The Strongman Collection</b> (background and coin) for finishing ⚡ Wired for life and 🦾 Iron finger.",
  "Nueva recompensa: <b>🦛 La Colección del forzudo</b> (fondo y moneda) por completar ⚡ Enchufado de por vida y 🦾 Dedo de hierro.");
H("New special business: the <b>🧑‍💼 Recruitment Agency</b> (10 scoin, needs 2 hotels and 2 casinos). Save a staffing plan once, then staff every new hotel and casino in one click for 1 scoin each, or apply the plan to all of them.",
  "Nuevo negocio especial: la <b>🧑‍💼 Agencia de contratación</b> (10 scoin, necesita 2 hoteles y 2 casinos). Guarda un plan de plantilla una vez y luego llena cada hotel y casino nuevo con un clic por 1 scoin cada uno, o aplica el plan a todos.");
H("Shop: the new <b>🦁 Emperor Collection</b> (background, coin and card deck, 1 gcoin each), with the achievement <b>Hail, Emperor!</b> for wearing all 3 at once.",
  "Tienda: la nueva <b>🦁 Colección del emperador</b> (fondo, moneda y baraja, 1 gcoin cada uno), con el logro <b>¡Salve, emperador!</b> por llevar los 3 a la vez.");
H("Prestige: the 4 resets are now at <b>1, 5, 10 and 20 gcoin</b>, with new achievements for 5, 10 and 20 gcoin. 💼 Tycoon's Legacy also keeps your Science buildings (not the satellite), and every prestige gives a <b>10-minute tax holiday</b>.",
  "Prestigio: los 4 reinicios son ahora con <b>1, 5, 10 y 20 gcoin</b>, con nuevos logros para 5, 10 y 20 gcoin. 💼 Legado del magnate también conserva tus edificios de ciencia (no el satélite), y cada prestigio da <b>10 minutos sin impuestos</b>.");
H("<b>🎁 Rewards</b> in Achievements: 8 collections (backgrounds and coins) for finishing groups of achievements, plus a Hide / Show completed switch.",
  "<b>🎁 Recompensas</b> en Logros: 8 colecciones (fondos y monedas) por completar grupos de logros, además de un interruptor para ocultar o mostrar los completados.");
H("Casino: <b>🔥 Hot Tables</b> (+10 Gambler XP multiplier on one game for 15 minutes), per-table XP multipliers, new roulette wheel and fox card deck.",
  "Casino: <b>🔥 mesas calientes</b> (multiplicador de XP de Jugador +10 en un juego durante 15 minutos), multiplicadores de XP por mesa, nueva ruleta y baraja del zorro.");
H("Shop: new <b>🃏 Cards</b> slot with 4 themed card decks.",
  "Tienda: nuevo hueco de <b>🃏 Cartas</b> con 4 barajas temáticas.");
H("Gold mines hold 20–30 scoin and can start a <b>gold rush</b>.",
  "Las minas de oro contienen 20–30 scoin y pueden iniciar una <b>fiebre del oro</b>.");
Object.assign(ES, {
  "4 new Baccarat achievements: play 50, 100 and 500 hands, and win 3 hands in a row.": "4 nuevos logros de Baccarat: juega 50, 100 y 500 manos, y gana 3 manos seguidas.",
  "Sky Climb veteran now needs 500 rounds instead of 1,000.": "Veterano de Sky Climb pide ahora 500 rondas en vez de 1.000.",
  "Gold Mine Dig lava is dangerous now: flowing lava spreads on its own every 0.7 s, bursting pockets splash you (−20% lamp), standing next to lava burns 5% lamp per step, and lava can rise 1 tile. The 🧯 Heat suit softens all of it.": "La lava de la Excavación en la mina de oro ahora es peligrosa: la lava que fluye se extiende sola cada 0,7 s, las bolsas que revientan te salpican (−20% de lámpara), estar junto a la lava quema un 5% de lámpara por paso y la lava puede subir 1 casilla. El 🧯 Traje térmico lo suaviza todo.",
  "Final tax warning: if you can't pay a bill after the extension, you can now sell investments with a 20% fee to cover it instead of losing the game.": "Último aviso de impuestos: si no puedes pagar una factura tras la prórroga, ahora puedes vender inversiones con una comisión del 20% para cubrirla en vez de perder la partida.",
  "Tax debt can be paid from any tab: click the red banner at the top (it stays in view while you scroll).": "La deuda de impuestos se puede pagar desde cualquier pestaña: pulsa el aviso rojo de arriba (se queda a la vista mientras te desplazas).",
  "Easier achievements: 🏛️ Pillar of society needs 250 tax bills (was 500), 💰 Art market mogul 200 paintings sold (was 250), ⛏️ Mine foreman 200 runs (was 250).": "Logros más fáciles: 🏛️ Pilar de la sociedad pide 250 facturas de impuestos (antes 500), 💰 Magnate del mercado del arte 200 cuadros vendidos (antes 250), ⛏️ Capataz de mina 200 partidas (antes 250).",
  "5 Gene Cascade achievements in 🎰 Casino: play 50, 100 and 500 spins, trigger free spins, and buy free spins.": "5 logros de Gene Cascade en 🎰 Casino: juega 50, 100 y 500 tiradas, activa tiradas gratis y compra tiradas gratis.",
  "Real estate: each property shows a building that grows with its value: house (up to 500,000), apartment building (up to 5 scoin), castle (up to 50 scoin) and skyscraper (50 scoin and more).": "Inmuebles: cada propiedad muestra un edificio que crece con su valor: casa (hasta 500.000), bloque de pisos (hasta 5 scoin), castillo (hasta 50 scoin) y rascacielos (50 scoin o más).",
  "Collections now have painted emblems in the 🛍️ Shop and on the 🎁 Rewards page.": "Las colecciones tienen ahora emblemas pintados en la 🛍️ Tienda y en la página de 🎁 Recompensas.",
  "Every achievement now has a painted medal badge (grey until you earn them). Two-step achievements get a bronze badge first and a gold one for the bigger goal; the Art Gallery brushes show a 🟢 / 🟡 / 🔴 difficulty dot.": "Cada logro tiene ahora una medalla pintada (gris hasta que la consigues). Los logros de dos pasos dan primero una medalla de bronce y luego una de oro por la meta mayor; los pinceles de la Galería de arte muestran un punto de dificultad 🟢 / 🟡 / 🔴.",
  "Casino fix: refreshing the page no longer cancels a game. Blackjack, Video Poker and Hold'em hands come back exactly as they were (same cards, same deck), a roulette spin finishes with its result, Plinko balls land where they were heading, and a Sky Climb continues where you left it.": "Arreglo del casino: recargar la página ya no cancela una partida. Las manos de Blackjack, Video Póker y Hold'em vuelven tal cual (mismas cartas, misma baraja), una tirada de ruleta termina con su resultado, las bolas de Plinko caen donde iban y una partida de Sky Climb sigue donde la dejaste.",
  "Accountants and HR managers have painted portraits when you hire them and on your business cards.": "Los contables y los responsables de RR. HH. tienen retratos pintados al contratarlos y en las tarjetas de tus negocios.",
  "Casino lobby: every game has a painted picture, with 💎 badges for the High roller and Super high roller tables.": "Vestíbulo del casino: cada juego tiene una imagen pintada, con distintivos 💎 para las mesas de apuestas altas y apuestas súper altas.",
  "Science buildings, the satellite and your scientists have painted pictures too.": "Los edificios de ciencia, el satélite y tus científicos también tienen imágenes pintadas.",
  "Every business and special building now has its own painted picture (Hot Dog Stand to Trading Port).": "Cada negocio y edificio especial tiene ahora su propia imagen pintada (del Puesto de perritos al Puerto comercial).",
  "More painted icons: Businesses / Special / Science buttons, the settings gear, the padlock on locked tabs, the Prestige crown, tax debts and the \"While you were away\" pop-up.": "Más iconos pintados: los botones Negocios / Especiales / Ciencia, el engranaje de ajustes, el candado de las pestañas bloqueadas, la corona de Prestigio, las deudas de impuestos y la ventana «Mientras no estabas».",
  "New painted icons on the main tabs (Income, Casino, Investing, Logistics, Mini-games, Achievements, Shop, Wiki).": "Nuevos iconos pintados en las pestañas principales (Ingresos, Casino, Inversiones, Logística, Minijuegos, Logros, Tienda, Wiki).",
  "Gold Mine Dig: cleaner surface edge (the grass sits on the ground instead of covering the first row) and no more stray bedrock blocks right under the grass.": "Excavación en la mina de oro: borde de la superficie más limpio (la hierba queda sobre el suelo en vez de tapar la primera fila) y ya no hay bloques sueltos de roca madre justo debajo de la hierba.",
  "Wiki: the 🌌 secret Science buildings (2nd University, Astronomy Research Center, Orbital Space Station) are now listed once your first prestige has unlocked them.": "Wiki: los 🌌 edificios de ciencia secretos (2.ª universidad, Centro de Investigación Astronómica, Estación Espacial Orbital) aparecen ahora en la lista cuando tu primer prestigio los desbloquea.",
  "Selling vault ore: choose exactly how much of each ore to sell (slider, − / +, Max), see the total before you sell, and see how much each ore your next upgrades still need.": "Vender mineral de la cámara: elige exactamente cuánto vender de cada mineral (barra, − / +, Máx.), mira el total antes de vender y cuánto de cada mineral necesitan aún tus próximas mejoras.",
  "Gold Mine Dig: new surface with sunset hills, a wooden ⛏️ mine entrance and a 🛗 lift headframe (the lift now brings you up right into it).": "Excavación en la mina de oro: nueva superficie con colinas al atardecer, una entrada de mina ⛏️ de madera y una torre del 🛗 ascensor (ahora el ascensor te sube directamente a ella).",
  "Gold Mine Dig: ore now shows its painted picture everywhere (vault, values, upgrade costs, bag, pop-ups, wiki), and the 🛗 mine lift has its own bigger box at the top of the upgrades.": "Excavación en la mina de oro: el mineral muestra ahora su imagen pintada en todas partes (cámara, valores, costes de mejoras, bolsa, ventanas, wiki), y el 🛗 ascensor de mina tiene su propia caja más grande arriba en las mejoras.",
  "New treasure chest art: an old dusty chest in the rock, an ornate chest to open, a chest full of coins and gems for prizes, and a glowing diamond chest for the 💎 jackpot.": "Nuevo arte de los cofres del tesoro: un cofre viejo y polvoriento en la roca, un cofre ornamentado para abrir, un cofre lleno de monedas y gemas para los premios y un cofre de diamante brillante para el 💎 bote.",
  "Gold Mine Dig: new hand-painted ore: ⚫ coal, 🟠 copper, ⚪ silver, 🟡 gold, 💎 diamond and 🔴 ruby clusters.": "Excavación en la mina de oro: nuevo mineral pintado a mano: vetas de ⚫ carbón, 🟠 cobre, ⚪ plata, 🟡 oro, 💎 diamante y 🔴 rubí.",
  "Gold Mine Dig: 🪨 bedrock is now much darker with a thick black frame, so it is easy to see which rock can't be dug.": "Excavación en la mina de oro: la 🪨 roca madre es ahora mucho más oscura con un marco negro grueso, para que se vea fácilmente qué roca no se puede excavar.",
  "Gold Mine Dig: new 💠 crystal rock and hard crystal rock in the crystal caves, painted 🌋 lava and hot rock (lava pockets), and dark earth behind every tunnel you dig.": "Excavación en la mina de oro: nueva 💠 roca de cristal y roca de cristal dura en las cuevas de cristal, 🌋 lava y roca caliente pintadas (bolsas de lava) y tierra oscura detrás de cada túnel que excavas.",
  "Gold Mine Dig: new 🌋 basalt and hard basalt (hexagonal columns) in the lava zone, new bedrock everywhere, and hidden lava pockets now glow brighter so you can tell them apart.": "Excavación en la mina de oro: nuevo 🌋 basalto y basalto duro (columnas hexagonales) en la zona de lava, nueva roca madre en todas partes, y las bolsas de lava ocultas brillan ahora más para distinguirlas.",
  "Gold Mine Dig: new hand-painted dirt, stone and granite. The rock joins into one continuous rock face, darker and tinted in the 🌋 lava zone and 💠 crystal caves.": "Excavación en la mina de oro: nueva tierra, piedra y granito pintados a mano. La roca forma una sola pared continua, más oscura y teñida en la 🌋 zona de lava y las 💠 cuevas de cristal.",
  "Gold Mine Dig: the miner has new art! The mole miner stands, swings his pickaxe sideways, strikes down and climbs, depending on what you do.": "Excavación en la mina de oro: ¡el minero tiene nuevo arte! El topo minero se queda quieto, golpea con el pico de lado, pica hacia abajo y trepa, según lo que hagas.",
  "New Mining achievements: 🔥 Survive the lava (150 m), 🏁 Rock bottom (250 m), 📦 First chest, 💰 Treasure hunter (50 chests), 🛗 Going up (use a lift) and 🛗 Frequent rider (20 lifts).": "Nuevos logros de Minería: 🔥 Sobrevive a la lava (150 m), 🏁 Tocar fondo (250 m), 📦 Primer cofre, 💰 Cazatesoros (50 cofres), 🛗 Subiendo (usa un ascensor) y 🛗 Pasajero habitual (20 ascensores).",
  "Smoother clicking: the coin's shadow is drawn once instead of being re-blurred on every frame, so fast clicking no longer slows down other browser tabs.": "Clics más fluidos: la sombra de la moneda se dibuja una vez en vez de desenfocarse en cada fotograma, así que hacer clic rápido ya no ralentiza otras pestañas del navegador.",
  "Smoother clicking: the game no longer slows down other browser tabs (lighter booster glows, click numbers and background).": "Clics más fluidos: el juego ya no ralentiza otras pestañas del navegador (brillos de potenciadores, números de clic y fondo más ligeros).",
  "Your prestige level and Legacy bonuses are now shown in the 💰 Income tab: click the ⭐ Prestige badge for details.": "Tu nivel de prestigio y tus bonificaciones de Legado se muestran ahora en la pestaña 💰 Ingresos: pulsa el distintivo ⭐ Prestigio para ver los detalles.",
  "Achievements: 🏛️ Pillar of society needs 500 tax bills (was 1,000). Blackjack and Ultimate Texas Hold'em count one game per seat you bet on (splits don't add games).": "Logros: 🏛️ Pilar de la sociedad pide 500 facturas de impuestos (antes 1.000). El Blackjack y el Ultimate Texas Hold'em cuentan una partida por cada asiento en el que apuestas (las divisiones no suman partidas).",
  "Real estate agency: each new agent needs a bigger profit step (100k, +200k, +300k…). Agents you already have stay.": "Agencia inmobiliaria: cada agente nuevo necesita un salto de beneficio mayor (100k, +200k, +300k…). Los agentes que ya tienes se quedan.",
  "Art studio: fairer scoring with a new 🔷 shape count check. Easy copies that are a little off score higher; Medium and Hard need every shape, not just the background. Brush strokes count as shapes, and a drawing that is a bit shifted overall is lined up before comparing.": "Estudio de arte: puntuación más justa con una nueva comprobación del 🔷 número de formas. Las copias fáciles con pequeños fallos puntúan más; Medio y Difícil necesitan todas las formas, no solo el fondo. Las pinceladas cuentan como formas, y un dibujo un poco desplazado se alinea antes de compararlo.",
  "Lawyers: 🛂 Immigration lawyer now +25% (was 10%), 💼 Business lawyer now +10% (was 2%).": "Abogados: 🛂 Abogado de inmigración ahora +25% (antes 10%), 💼 Abogado mercantil ahora +10% (antes 2%).",
  "Plinko: new table limits, 5,000 – 5 scoin per ball (Super high rollers: 10 – 500 scoin).": "Plinko: nuevos límites de mesa, 5.000 – 5 scoin por bola (apuestas súper altas: 10 – 500 scoin).",
  "New look for ⚙️ Settings: a royal gold panel, a tips switch, a 🌗 background brightness slider and a 🐞 Report a bug button (coming soon).": "Nuevo aspecto de ⚙️ Ajustes: un panel dorado real, un interruptor de consejos, una barra de 🌗 brillo del fondo y un botón 🐞 Informar de un error (próximamente).",
  "Shop: new prices per item: One Step Ahead 25 scoin, Royal 100 scoin, Make It Rain 500 scoin (Wow So Rich stays 5 scoin). Items you already own stay yours.": "Tienda: nuevos precios por artículo: One Step Ahead 25 scoin, Royal 100 scoin, Make It Rain 500 scoin (Wow So Rich sigue a 5 scoin). Los artículos que ya tienes siguen siendo tuyos.",
  "Science: buildings now cost scientists (Research lab 20, Space Mission Center 50). Space missions run every 20 minutes and pay 2,000–5,000 scoin, with a 20% chance to fail (15% with the satellite).": "Ciencia: los edificios cuestan ahora científicos (Laboratorio de investigación 20, Centro de Misiones Espaciales 50). Las misiones espaciales salen cada 20 minutos y pagan 2.000–5.000 scoin, con un 20% de probabilidad de fallar (15% con el satélite).",
  "University, Research lab with Nobel Prizes, Space Mission Center and the Logistics satellite.": "Universidad, Laboratorio de investigación con Premios Nobel, Centro de Misiones Espaciales y el satélite de Logística.",
  "Guided start and one-time tips for new players, Wiki search, more investing amount buttons, booster achievements and the Art studio Grab tool.": "Inicio guiado y consejos únicos para jugadores nuevos, búsqueda en la Wiki, más botones de cantidad al invertir, logros de potenciadores y la herramienta Coger del estudio de arte.",
  "copy paintings in the studio, sell them or keep them in your collection.": "copia cuadros en el estudio, véndelos o guárdalos en tu colección.",
  "Offline earnings": "Ganancias sin conexión",
  "50% of your income for up to 8 hours while the game is closed, and background tabs now catch up.": "el 50% de tus ingresos durante hasta 8 horas con el juego cerrado, y las pestañas en segundo plano ahora se ponen al día.",
  "Safer saving, the Wiki, the live Logistics world map and Live trading improvements.": "Guardado más seguro, la Wiki, el mapa mundial de Logística en vivo y mejoras en el Trading en vivo.",
  "New unlocks!": "¡Nuevos desbloqueos!",
  "Your prestige opened doors that were hidden until now:": "Tu prestigio ha abierto puertas que hasta ahora estaban ocultas:",
  "Find them in 💰 Income → 🔬 Science. New hidden achievements have appeared in 🏆 Achievements → 🌌 Secrets.": "Encuéntralos en 💰 Ingresos → 🔬 Ciencia. Han aparecido nuevos logros ocultos en 🏆 Logros → 🌌 Secretos.",
  "Find them in 💰 Income → 🔬 Science. A new 🌌 Secrets section has appeared in 🏆 Achievements.": "Encuéntralos en 💰 Ingresos → 🔬 Ciencia. Ha aparecido una nueva sección 🌌 Secretos en 🏆 Logros.",
  "Find them in 💰 Income → 🔬 Science.": "Encuéntralos en 💰 Ingresos → 🔬 Ciencia.",
  "Great!": "¡Genial!",
  "Your prestige opened doors that were hidden until now": "Tu prestigio ha abierto puertas que hasta ahora estaban ocultas",
  "Tu prestigio ha abierto puertas que hasta ahora estaban ocultas": "Tu prestigio ha abierto puertas que hasta ahora estaban ocultas",
});
rx(String.raw`A second University for (${NUM})\. It trains its own scientists for the same shared pool\.`, "Una segunda universidad por $1. Forma a sus propios científicos para la misma reserva compartida.");
rx(String.raw`A third University for (${NUM}): up to (\d+) scientists in your shared pool\.`, "Una tercera universidad por $1: hasta $2 científicos en tu reserva compartida.");
rx(String.raw`Your reward for all 4 prestiges: a fourth University for (${NUM}), up to (\d+) scientists in your shared pool\.`, "Tu recompensa por los 4 prestigios: una cuarta universidad por $1, hasta $2 científicos en tu reserva compartida.");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists: space missions launch (\d+) minutes sooner\.`, "$1 + 👩‍🔬 $2 científicos: las misiones espaciales despegan $3 minutos antes.");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists, after the Moon Base and the Genetics Laboratory: its own deep space mission every (\d+) minutes \((\d+)% chance to fail\), and Moon Base missions launch (\d+) minutes sooner and fail (\d+)% less often\.`, "$1 + 👩‍🔬 $2 científicos, tras la Base Lunar y el Laboratorio de Genética: su propia misión al espacio profundo cada $3 minutos ($4% de probabilidad de fallar), y las misiones de la Base Lunar despegan $5 minutos antes y fallan un $6% menos.");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists, after the 🛸 Orbital Space Station: a deep space mission every (\d+) minutes worth (${NUM}) – (${NUM}) \((\d+)% chance to fail\)\.`, "$1 + 👩‍🔬 $2 científicos, tras la 🛸 Estación Espacial Orbital: una misión al espacio profundo cada $3 minutos que vale $4 – $5 ($6% de probabilidad de fallar).");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists, after the Moon Base: \+(\d+)% on every space and deep space mission\.`, "$1 + 👩‍🔬 $2 científicos, tras la Base Lunar: +$3% en cada misión espacial y al espacio profundo.");
rx(String.raw`(${NUM}) \+ 👩‍🔬 (\d+) scientists: missions fail (\d+)% less often and launch (\d+) minutes sooner; lab breakthroughs become 1 in ([\d,.]+) \(guaranteed within 1 hour\)\.`, "$1 + 👩‍🔬 $2 científicos: las misiones fallan un $3% menos y despegan $4 minutos antes; los avances del laboratorio pasan a ser 1 entre $5 (garantizado en 1 hora).");
H("🏠 Main menu: a line under Play shows your progress (money and prestige), a <b>NEW</b> badge on About marks patch notes you haven't read, Donate is now a small button, and the top corner shows whether your game is saved to the ☁️ cloud.",
  "🏠 Menú principal: una línea bajo Jugar muestra tu progreso (dinero y prestigio), una etiqueta <b>NUEVO</b> en Acerca de marca las notas de la versión que no has leído, Donar es ahora un botón pequeño, y la esquina superior muestra si tu partida está guardada en la ☁️ nube.");
H("⚙️ Settings: a new <b>Account</b> section (sign in, ☁️ Sync now, sign out), a \"Saved 12 s ago\" row with a Save now button, an About section, and 🗑️ Reset game moved to a small danger zone at the bottom.",
  "⚙️ Ajustes: nueva sección <b>Cuenta</b> (iniciar sesión, ☁️ Sincronizar ya, cerrar sesión), una fila «Guardado hace 12 s» con un botón Guardar ya, una sección Acerca de, y 🗑️ Reiniciar la partida pasa a una pequeña zona de peligro abajo del todo.");
// ⚙️ Settings step 5: numbers, reduce effects, pop-ups, backup
Object.assign(ES, { "Back up or restore your game": "Copia de seguridad o restaurar", "Numbers": "Números", "Reduce effects": "Reducir efectos", "Pop-ups": "Avisos emergentes",
  "Every pop-up in the corner: achievements, level-ups and warnings.": "Todos los avisos de la esquina: logros, subidas de nivel y alertas.",
  "Only warnings (breakdowns, failed missions, calls for help, trades closed at a loss).": "Solo alertas (averías, misiones fallidas, peticiones de ayuda, operaciones cerradas con pérdidas).",
  "No pop-ups in the corner. Tax bills and other choices still open as usual.": "Ningún aviso en la esquina. Las facturas de impuestos y otras decisiones se siguen abriendo como siempre.",
  "Keep a copy of your progress in a file, or move it to another browser without an account.": "Guarda una copia de tu progreso en un archivo o llévala a otro navegador sin cuenta.",
  "Download backup file": "Descargar copia de seguridad", "Copy backup code": "Copiar código de copia", "Restore": "Restaurar",
  "Load a backup file or paste a backup code.": "Carga un archivo de copia o pega un código de copia.", "It replaces the game on this device": "Sustituye la partida de este dispositivo",
  "(and your ☁️ cloud save at the next sync)": "(y tu partida en la ☁️ nube en la próxima sincronización)",
  "Choose a file": "Elegir un archivo", "← Settings": "← Ajustes", "Restore this backup": "Restaurar esta copia",
  "This isn't a valid Empire of Coins backup (or it was changed).": "No es una copia válida de Empire of Coins (o se ha modificado).",
  "Backup file downloaded.": "Copia de seguridad descargada.", "Backup code copied. Paste it somewhere safe.": "Código copiado. Pégalo en un lugar seguro.",
  "Select the code above and copy it.": "Selecciona el código de arriba y cópialo.", "Could not save: browser storage is full.": "No se pudo guardar: el almacenamiento del navegador está lleno." });
rx(String.raw`Backup found: (${NUM})\.`, "Copia encontrada: $1.");
rx(String.raw`Backup found: (${NUM}), ⭐ (\d+) prestiges?\.`, (m, a, n) => `Copia encontrada: ${a}, ⭐ ${n} ${n === "1" ? "prestigio" : "prestigios"}.`);
H("⚙️ More settings: <b>Numbers</b> (coins like 3.92 gcoin, short like 3.92T, or full), <b>Reduce effects</b> (no blur, glows play once, no floating click numbers) and <b>Pop-ups</b> (all, only warnings, or none).",
  "⚙️ Más ajustes: <b>Números</b> (en monedas como 3,92 gcoin, cortos como 3,92T o completos), <b>Reducir efectos</b> (sin desenfoque, los brillos se ven una vez, sin números flotantes al hacer clic) y <b>Avisos emergentes</b> (todos, solo alertas o ninguno).");
H("💾 <b>Back up or restore your game</b> in ⚙️ Settings: download a backup file or copy a backup code, and load it on any browser, no account needed. Backups can't be edited to cheat.",
  "💾 <b>Copia de seguridad o restaurar</b> en ⚙️ Ajustes: descarga un archivo de copia o copia un código, y cárgalo en cualquier navegador, sin cuenta. Las copias no se pueden modificar para hacer trampas.");
// 🐾 Pets page
Object.assign(ES, { "Your pets": "Tus mascotas", "Pets stay with you through prestige resets.": "Las mascotas se quedan contigo en los reinicios de prestigio.",
  "Coming in a future update": "Llegará en una futura actualización", "Rename": "Cambiar nombre", "Go see him →": "Ir a verlo →", "Active": "Activo", "Resting": "Descansando",
  "Lives on the 💰 Income page and runs your ⚡ energy drink.": "Vive en la página de 💰 Ingresos y se encarga de tu ⚡ bebida energética.",
  "Hidden. He doesn't buy energy drinks or tap the coin.": "Oculto. No compra bebidas energéticas ni toca la moneda.",
  "Lives on the 🖼️ Art Gallery page and paints every 15 minutes.": "Vive en la página de la 🖼️ Galería de arte y pinta cada 15 minutos.",
  "Hidden, and his painting clock is paused until you turn him back on.": "Oculto, y su reloj de pintura queda en pausa hasta que lo vuelvas a activar.",
  "Always sell his paintings": "Vender siempre sus cuadros", "Every painting is sold right away for money.": "Cada cuadro se vende al momento por dinero.",
  "Paintings go to your 🖼️ collection; he only sells when it's full.": "Los cuadros van a tu 🖼️ colección; solo vende cuando está llena.",
  "How it works": "Cómo funciona", "Earned": "Ganado", "Kept": "Guardados", "Sold": "Vendidos",
  "\"Earned\" counts his coin taps from this update on.": "«Ganado» cuenta sus toques a la moneda desde esta actualización.",
  "The painting goes to your collection. If it's full (or \"Always sell\" is on), he sells it right away. Both count for 🏆 achievements.": "El cuadro va a tu colección. Si está llena (o «Vender siempre» está activado), lo vende al momento. Ambas cosas cuentan para los 🏆 logros.",
  "Where to find a pet:": "Dónde encontrar una mascota:" });
rx(String.raw`🎨 (.+) finished a painting \(([\d.,]+)%\) and sold it for (${NUM})\.`, "🎨 $1 ha terminado un cuadro ($2%) y lo ha vendido por $3.");
H("🐾 The Pet tab is now <b>Pets</b>: your pet collection at the top (2 of 4 found so far), a live status line for each pet with a Go see him button, and earnings for both pets.",
  "🐾 La pestaña Mascota ahora es <b>Mascotas</b>: tu colección de mascotas arriba (2 de 4 encontradas por ahora), una línea de estado en directo para cada mascota con un botón Ir a verlo, y las ganancias de las dos.");
H("🐾 Every pet has an <b>Active / Resting</b> switch. Resting hides it and stops its work (Pip's painting clock pauses). Pip also has a new <b>Always sell his paintings</b> option. Rename a pet with the ✏️ next to its name.",
  "🐾 Cada mascota tiene un interruptor <b>Activo / Descansando</b>. Descansando la oculta y detiene su trabajo (el reloj de pintura de Pip se pausa). Pip tiene además la opción <b>Vender siempre sus cuadros</b>. Cambia el nombre de una mascota con el ✏️ junto a su nombre.");
// 👤 Profile and 👥 Friends updates
Object.assign(ES, { "Change avatar": "Cambiar avatar", "Investor": "Inversor", "Pick up to 3 achievements to show off": "Elige hasta 3 logros para presumir",
  "Show my money to other players": "Mostrar mi dinero a otros jugadores", "Friends see your money on your profile and in the ⚔️ Online casino.": "Tus amigos ven tu dinero en tu perfil y en el ⚔️ Casino online.",
  "Signed in as": "Sesión iniciada como", "Manage in ⚙️ Settings": "Gestionar en ⚙️ Ajustes", "hidden from others": "oculto para los demás",
  "Hidden: friends see 🙈 instead of your money.": "Oculto: tus amigos ven 🙈 en lugar de tu dinero.", "Your showcase": "Tu vitrina",
  "Pick up to 3 achievements. Other players see them on your profile.": "Elige hasta 3 logros. Los demás jugadores los verán en tu perfil.",
  "Change showcase": "Cambiar vitrina", "Add a friend": "Añadir un amigo", "Showcase": "Vitrina", "Money hidden": "Dinero oculto", "Your friend code": "Tu código de amigo",
  "Share": "Compartir", "No friends yet.": "Todavía no tienes amigos.", "Send your friend code to the people you play with, or search for their nickname below.": "Envía tu código de amigo a la gente con la que juegas, o busca su apodo abajo." });
rx(String.raw`Save \((\d)/3\)`, "Guardar ($1/3)");
H("👥 Friends: your friend requests and friends now come first, with a big friend code box (📋 Copy, 📤 Share) and an invite when you have no friends yet. Online friends have a <b>⚔️ Challenge</b> button that opens the Online casino with them picked.",
  "👥 Amigos: tus solicitudes y tus amigos aparecen ahora primero, con un recuadro grande para tu código de amigo (📋 Copiar, 📤 Compartir) y una invitación cuando aún no tienes amigos. Los amigos conectados tienen un botón <b>⚔️ Retar</b> que abre el Casino online con ellos elegidos.");
H("👤 Profile: tap your avatar to change it, see your 🦊🦉🦅 levels and your pets by name, pick a <b>🏅 showcase</b> of 3 achievements, and choose whether other players can see your money.",
  "👤 Perfil: toca tu avatar para cambiarlo, mira tus niveles 🦊🦉🦅 y tus mascotas por su nombre, elige una <b>🏅 vitrina</b> con 3 logros y decide si los demás jugadores pueden ver tu dinero.");
// 🤖 Digy, the mining robot pet
Object.assign(ES, { "Digy joined you!": "¡Digy se ha unido a ti!", "is digging…": "está excavando…", "Hauls": "Botines",
  "He set up his charging dock at the top of the ⛏️ Gold Mine Dig page. Every time your mine energy is full, he uses ⚡ 3 energy and digs for 30 seconds, then brings a haul to your 🏦 vault: 🔴 1 · 💎 3 · 🟡 10 · ⚪ 20 · 🟠 25 · ⚫ 25.": "Ha instalado su base de carga arriba en la página de ⛏️ Excavación en la mina de oro. Cada vez que la energía de la mina está llena, usa ⚡ 3 de energía y excava durante 30 segundos, y luego lleva un botín a tu 🏦 cámara: 🔴 1 · 💎 3 · 🟡 10 · ⚪ 20 · 🟠 25 · ⚫ 25.",
  "He never digs while you're in a run, and he keeps working while the game is closed (up to 24 hours).": "Nunca excava mientras estás en una partida, y sigue trabajando con el juego cerrado (hasta 24 horas).",
  "Pirate loot boxes": "Cajas de botín pirata", "An art-loving alien race": "Una raza alienígena amante del arte", "The rock-eating Kragg": "Los Kragg, comedores de rocas",
  "Open pirate loot boxes in 🎮 Mini-games → 🚀 Nebula Strike (levels 4 and 5, or the pirate chest in the hangar). Every box has a small chance to hold a pet.": "Abre cajas de botín pirata en 🎮 Minijuegos → 🚀 Nebula Strike (niveles 4 y 5, o el cofre pirata del hangar). Cada caja tiene una pequeña probabilidad de contener una mascota.",
  "The rock-eating Kragg are said to build little mining robots for their friends.": "Dicen que los Kragg, comedores de rocas, construyen pequeños robots mineros para sus amigos.",
  "Lives on the ⛏️ Gold Mine Dig page and digs when your mine energy is full.": "Vive en la página de ⛏️ Excavación en la mina de oro y excava cuando la energía de la mina está llena.",
  "Hidden. He doesn't dig, and your mine energy is all yours.": "Oculto. No excava, y toda la energía de la mina es para ti.",
  "His battery is your ⛏️ mine energy. When it's full, he wakes up and digs for 30 seconds, using ⚡ 3 energy.": "Su batería es la energía de tu ⛏️ mina. Cuando está llena, se despierta y excava durante 30 segundos, usando ⚡ 3 de energía.",
  "Every dig brings a fixed haul to your 🏦 vault: 🔴 1 ruby, 💎 3 diamonds, 🟡 10 gold, ⚪ 20 silver, 🟠 25 copper and ⚫ 25 coal.": "Cada excavación lleva un botín fijo a tu 🏦 cámara: 🔴 1 rubí, 💎 3 diamantes, 🟡 10 de oro, ⚪ 20 de plata, 🟠 25 de cobre y ⚫ 25 de carbón.",
  "He never digs while you're in a run, and you can't start a run while he digs.": "Nunca excava mientras estás en una partida, y no puedes empezar una partida mientras él excava.",
  "He keeps working while the game is closed (up to 24 hours).": "Sigue trabajando con el juego cerrado (hasta 24 horas).",
  "A digging robot for your mine": "Un robot excavador para tu mina",
  "Every dig brings this haul to your vault:": "Cada excavación lleva este botín a tu cámara:",
  "Cada excavación lleva este botín a tu cámara": "Cada excavación lleva este botín a tu cámara",
  "Digy": "Digy",
  "Click him to pet him (5 in a row and he jumps for joy). Don't poke him while he digs: he gets grumpy!": "Haz clic en él para acariciarlo (5 seguidas y salta de alegría). No lo molestes mientras excava: ¡se enfada!",
  "Rumour has it an art-loving alien race has a painter who'd love a new home.": "Se rumorea que una raza alienígena amante del arte tiene un pintor al que le encantaría un nuevo hogar.", "Get Digy": "Conseguir a Digy", "Go and see him": "Ir a verlo" });
rx(String.raw`(.+) ha llevado un botín a tu 🏦 cámara: (.*)`, (m) => m);   // already in Spanish (written by the game)
rx(String.raw`Your Kragg mining robot · together since (.+)`, "Tu robot minero de los Kragg · juntos desde el $1");
H("The Kragg built a little mining robot, <b>Digy</b>. When your ⛏️ mine energy is full, he digs for you and brings a haul of ore to your 🏦 vault. They ask <b>💎 50 diamonds and 🔴 10 rubies</b> for him.",
  "Los Kragg han construido un pequeño robot minero, <b>Digy</b>. Cuando la energía de tu ⛏️ mina está llena, excava por ti y lleva un botín de mineral a tu 🏦 cámara. Piden <b>💎 50 diamantes y 🔴 10 rubíes</b> por él.");
H("Become <b>😊 Friendly</b> with the Kragg and they may sell you one of their little mining robots.",
  "Hazte <b>😊 amigo</b> de los Kragg y puede que te vendan uno de sus pequeños robots mineros.");
H("🤖 New pet: <b>Digy</b>, a little Kragg mining robot! Get him from the 🗿 Kragg once you're 😊 Friendly (💎 50 diamonds + 🔴 10 rubies). When your ⛏️ mine energy is full, he digs for 30 seconds (⚡ 3 energy) and brings 🔴 1 · 💎 3 · 🟡 10 · ⚪ 20 · 🟠 25 · ⚫ 25 to your 🏦 vault, also while the game is closed (up to 24 hours).",
  "🤖 Nueva mascota: <b>Digy</b>, un pequeño robot minero de los Kragg. Consíguelo de los 🗿 Kragg cuando seáis 😊 amigos (💎 50 diamantes + 🔴 10 rubíes). Cuando la energía de tu ⛏️ mina está llena, excava durante 30 segundos (⚡ 3 de energía) y lleva 🔴 1 · 💎 3 · 🟡 10 · ⚪ 20 · 🟠 25 · ⚫ 25 a tu 🏦 cámara, también con el juego cerrado (hasta 24 horas).");
H("🤖 Digy reacts now: click him to pet him (5 in a row and he jumps for joy), he wakes up with a stretch and does a ta-da once he's clean. Don't poke him while he digs: he gets grumpy!",
  "🤖 Digy ya reacciona: haz clic en él para acariciarlo (5 seguidas y salta de alegría), se despierta estirándose y hace un «¡tachán!» cuando está limpio. No lo molestes mientras excava: ¡se enfada!");
// 🏆 pet achievements (Have 2 / 3 pets, Digy)
Object.assign(ES, { "Pet lover": "Amante de las mascotas", "Have 2 pets": "Ten 2 mascotas", "Full house": "Casa llena", "Have 3 pets": "Ten 3 mascotas",
  "Kragg engineering": "Ingeniería Kragg", "Adopt Digy from the Kragg": "Adopta a Digy de los Kragg", "Little helper": "Pequeño ayudante", "Let Digy dig 5 times": "Deja que Digy excave 5 veces",
  "Tireless digger": "Excavador incansable", "Let Digy dig 50 times": "Deja que Digy excave 50 veces", "Well oiled": "Bien engrasado", "Pet Digy 100 times": "Acaricia a Digy 100 veces" });
H("🏆 6 new achievements: <b>🐾 Pet lover</b> (have 2 pets) and <b>🏡 Full house</b> (have 3 pets), plus 4 Mining achievements for 🤖 Digy: adopt him, let him dig 5 and 50 times, and pet him 100 times.",
  "🏆 6 logros nuevos: <b>🐾 Amante de las mascotas</b> (ten 2 mascotas) y <b>🏡 Casa llena</b> (ten 3 mascotas), además de 4 logros de Minería para 🤖 Digy: adóptalo, deja que excave 5 y 50 veces, y acarícialo 100 veces.");
H("🛠️ Space crafting level 3 now also unlocks crafting in batches of <b>150</b>.",
  "🛠️ La artesanía espacial de nivel 3 desbloquea ahora también la fabricación en lotes de <b>150</b>.");
// 🎮 mini-games: shared header and "How to play"
Object.assign(ES, { "in your collection": "en tu colección", "levels": "niveles",
  "Copy the painting on the left onto your canvas on the right, with the brush, fill, shapes and the other tools.": "Copia el cuadro de la izquierda en tu lienzo de la derecha, con el pincel, el relleno, las formas y las demás herramientas.",
  "Sell a copy right away, or keep it in your collection (more room costs money). Kept paintings can be sold any time.": "Vende una copia al momento o guárdala en tu colección (más espacio cuesta dinero). Los cuadros guardados se pueden vender cuando quieras.",
  "Easy → 🟡 Normal → 🏛️ Masterpiece: finish paintings to unlock the harder, more valuable tiers.": "Fácil → 🟡 Normal → 🏛️ Obra maestra: termina cuadros para desbloquear los niveles más difíciles y valiosos.",
  "Once Normal is open, a daily commission pays ×3 for one painting a day.": "Cuando se abre Normal, un encargo diario paga ×3 por un cuadro al día.",
  "If the pair is a real recipe, you discover a new species: it goes into your freezer and pays minutes of income (the rarer, the more).": "Si la pareja es una receta real, descubres una especie nueva: va a tu congelador y paga minutos de ingresos (cuanto más rara, más).",
  "A pair that isn't a recipe makes a 🧪 mutant. They have their own tab.": "Una pareja que no es una receta crea un 🧪 mutante. Tienen su propia pestaña.",
  "Each species also raises a bonus elsewhere in the game (see Species bonuses).": "Cada especie también aumenta una bonificación en otra parte del juego (mira Bonificaciones de especies)." });
H("✅ Press <b>Submit copy</b> to score it: you earn your match % of the painting's value. Under 50% it can't be sold or kept.",
  "✅ Pulsa <b>Entregar copia</b> para puntuarla: ganas tu % de parecido del valor del cuadro. Por debajo del 50% no se puede vender ni guardar.");
H("🧪 Put two DNA samples from your ❄️ freezer into the splicer and press <b>Splice</b>. The same sample twice works too.",
  "🧪 Pon dos muestras de ADN de tu ❄️ congelador en el empalmador y pulsa <b>Empalmar</b>. La misma muestra dos veces también vale.");
rx(String.raw`Every species you know holds up to (\d+) DNA and gets \+1 every (\d+) minutes, also while the game is closed\.`, "Cada especie que conoces guarda hasta $1 de ADN y recibe +1 cada $2 minutos, también con el juego cerrado.");
rx(String.raw`Stuck\? A hint costs 👩‍🔬 (\d+) scientists and shows one recipe you can make right now\.`, "¿Atascado? Una pista cuesta 👩‍🔬 $1 científicos y te muestra una receta que puedes hacer ahora mismo.");
const ART_TIER_ES = { Easy: "Fácil", Normal: "Normal", Masterpiece: "Obra maestra" };
rx(String.raw`Submit \(sell or keep\) (\d+) (Easy|Normal|Masterpiece) paintings to unlock`, (m, n, t) => `Entrega (vende o guarda) ${n} cuadros de nivel ${ART_TIER_ES[t]} para desbloquearlo`);
rx(String.raw`(Easy|Normal|Masterpiece) · (\d+)/(\d+) (Easy|Normal|Masterpiece)`, (m, a, x, y, b) => `${ART_TIER_ES[a]} · ${x}/${y} ${ART_TIER_ES[b]}`);
H("🎮 Mini-games: every game now has the same header (← back, title and its key number: 🖼️ collection, ⚡ energy, 🏁 levels and ✨ stardust, or species found), and the rules are folded into <b>ℹ️ How to play</b> (open the first time, folded once you've played).",
  "🎮 Minijuegos: todos los juegos tienen ahora la misma cabecera (← volver, título y su dato clave: 🖼️ colección, ⚡ energía, 🏁 niveles y ✨ polvo estelar, o especies encontradas), y las reglas están plegadas en <b>ℹ️ Cómo se juega</b> (abierto la primera vez, plegado cuando ya has jugado).");
Object.assign(ES, { "Dig": "Excavar", "Freezer": "Congelador", "Bonuses": "Bonificaciones" });
H("🎮 Mini-games: side tabs keep each game tidy. ⛏️ Gold Mine Dig: Dig / Upgrades. 🚀 Nebula Strike: Levels / Hangar / Upgrades. 🧬 Gene Splicer: Freezer / Codex / Mutants / Bonuses, with the splicer always on top. A <b>!</b> shows when you can buy an upgrade or a ship.",
  "🎮 Minijuegos: pestañas laterales para ordenar cada juego. ⛏️ Excavación en la mina de oro: Excavar / Mejoras. 🚀 Nebula Strike: Niveles / Hangar / Mejoras. 🧬 Empalmador genético: Congelador / Códice / Mutantes / Bonificaciones, con el empalmador siempre arriba. Un <b>!</b> avisa cuando puedes comprar una mejora o una nave.");
Object.assign(ES, { "Today's commission is waiting (×3 value)": "El encargo de hoy te espera (×3 de valor)", "Energy full: time to dig!": "Energía llena: ¡a excavar!",
  "DNA is full: splice before new DNA goes to waste": "ADN lleno: empalma antes de que se desperdicie el nuevo ADN", "You can buy a ship or an upgrade": "Puedes comprar una nave o una mejora" });
H("🎮 Mini-games hub: 🎨 Pip now paints at the top of the 🖼️ Art Gallery page, a <b>!</b> on a game (and on the Mini-games tab) shows when it wants you: today's art commission, full mine energy, full DNA or something to buy in Nebula Strike. On phones the games sit two per row.",
  "🎮 Centro de minijuegos: 🎨 Pip pinta ahora arriba en la página de la 🖼️ Galería de arte, y un <b>!</b> en un juego (y en la pestaña Minijuegos) avisa cuando te necesita: el encargo de arte del día, la energía de la mina llena, el ADN lleno o algo que comprar en Nebula Strike. En el móvil los juegos van de dos en dos.");
Object.assign(ES, { "Start a new painting?": "¿Empezar un cuadro nuevo?", "Your copy of this painting will be lost.": "Tu copia de este cuadro se perderá.", "Keep painting": "Seguir pintando", "Start over": "Empezar de nuevo",
  "Vault": "Cámara", "Worth now:": "Vale ahora:", "Worth now": "Vale ahora", "Keep ore here to pay for ⬆️ upgrades, or sell it. Ore is worth seconds of your income, so it sells for more as you earn more.": "Guarda aquí el mineral para pagar ⬆️ mejoras, o véndelo. El mineral vale segundos de tus ingresos, así que se vende por más cuanto más ganas.",
  "All levels cleared! Play again for more stardust:": "¡Todos los niveles superados! Vuelve a jugar para ganar más polvo estelar:", "Play again": "Jugar otra vez", "Continue": "Continuar", "Start": "Empezar",
  "Start here:": "Empieza aquí:", "Try 🐟 Fish + 🐟 Fish!": "¡Prueba 🐟 Pez + 🐟 Pez!" });
rx(String.raw`(${NUM}) each`, "$1 cada uno");
rx(String.raw`Next: level (\d+) of (\d+)`, "Siguiente: nivel $1 de $2");
H("👋 <b>Start here:</b> tap a sample in your ❄️ Freezer below to put it in the splicer, then a second one (the same one twice works too), and press <b>🧬 Splice</b>. Try 🐟 Fish + 🐟 Fish!",
  "👋 <b>Empieza aquí:</b> toca una muestra de tu ❄️ Congelador de abajo para ponerla en el empalmador, luego una segunda (la misma dos veces también vale), y pulsa <b>🧬 Empalmar</b>. ¡Prueba 🐟 Pez + 🐟 Pez!");
H("🎮 Mini-game fixes: 🎨 Art Gallery: Submit copy and New painting sit apart, and New painting asks before throwing your copy away. ⛏️ Gold Mine: a 🏦 Vault box with your ore and what it's worth. 🚀 Nebula Strike: a big Continue button for the next level, and the pirate chest sits right under it. 🧬 Gene Splicer: a start guide for your first splice, and the DNA timer and Hint sit in the splicer box.",
  "🎮 Arreglos en los minijuegos: 🎨 Galería de arte: Entregar copia y Cuadro nuevo están separados, y Cuadro nuevo pregunta antes de tirar tu copia. ⛏️ Mina de oro: un recuadro de 🏦 Cámara con tu mineral y lo que vale. 🚀 Nebula Strike: un botón grande Continuar para el siguiente nivel, y el cofre pirata justo debajo. 🧬 Empalmador genético: una guía para tu primer empalme, y el temporizador de ADN y la Pista están en el recuadro del empalmador.");
H("⚙️ Settings: the <b>Display</b> section folds away (tap its header). Folded, it shows your language, brightness and number format at a glance.",
  "⚙️ Ajustes: la sección <b>Pantalla</b> se puede plegar (toca su cabecera). Plegada, muestra tu idioma, brillo y formato de números de un vistazo.");
Object.assign(ES, { "This file is far too big to be an Empire of Coins backup.": "Este archivo es demasiado grande para ser una copia de Empire of Coins." });
H("🚀 Nebula Strike: ✨ stardust is now a little see-through, so it's easier to tell apart from enemy bullets.",
  "🚀 Nebula Strike: el ✨ polvo estelar es ahora un poco transparente, para distinguirlo mejor de las balas enemigas.");
// 🛡️ prestige windows: the shield is a painted icon, so the text around it is translated in pieces
rx(String.raw`Always kept: achievements, levels, cosmetics, statistics and your 🖼️ Art Gallery \(unlock, slots and paintings\)( · Prestiges so far: (\d+))?\. After every prestige`,
  (m, x, n) => `Siempre se conservan: logros, niveles, cosméticos, estadísticas y tu 🖼️ Galería de arte (desbloqueo, huecos y cuadros)${x ? ` · Prestigios hasta ahora: ${n}` : ""}. Después de cada prestigio`);
Object.assign(ES, { "no tax inspections for the first 10 minutes.": "sin inspecciones de Hacienda durante los primeros 10 minutos.",
  "Kept: achievements, levels, cosmetics, statistics, Legacy bonuses, free bet chips, Art Gallery unlock, slots and paintings.": "Se conservan: logros, niveles, cosméticos, estadísticas, bonificaciones de Legado, fichas de apuesta gratis, el desbloqueo de la Galería de arte, sus huecos y los cuadros.",
  "No tax inspections for the first 10 minutes after the reset.": "Sin inspecciones de Hacienda durante los 10 primeros minutos tras el reinicio." });
H("🎨 More painted icons instead of emoji: the 🐾 Pets page, worker traits, statuses and buttons on 💰 Income (and the Wiki trait list), the buttons and payout tables in the 🎰 Casino, 🚚 Logistics (Send buttons, friendship levels, gifts, pirates, escorts, trade routes, trading, alliance bonuses, outposts and crafting), 📈 Investing (selling locks, auto cash-out, sale bonuses, take profit, stop loss, liquidation, open positions and chart buttons), ⚙️ Settings, 👤 Profile and 👥 Friends, the 🎨 Art Gallery studio, the 🏅 Nobel Prize window and 🚀 Nebula Strike results. The Nobel Prize window is now in Spanish too.",
  "🎨 Más iconos pintados en lugar de emojis: la página de 🐾 Mascotas, los rasgos, los estados de los trabajadores y los botones de 💰 Ingresos (y la lista de rasgos de la Wiki), los botones y tablas de pagos del 🎰 Casino, 🚚 Logística (botones de enviar, niveles de amistad, regalos, piratas, escoltas, rutas comerciales, intercambio, bonificaciones de alianza, puestos avanzados y artesanía), 📈 Inversiones (bloqueos de venta, retirada automática, bonificaciones de venta, toma de beneficios, stop loss, liquidación, posiciones abiertas y botones del gráfico), ⚙️ Ajustes, 👤 Perfil y 👥 Amigos, el estudio de la 🎨 Galería de arte, la ventana del 🏅 Premio Nobel y los resultados de 🚀 Nebula Strike. La ventana del Premio Nobel ya está también en español.");
rx(String.raw`Investor level up! Now level (\d+)\. ETF fee is now ([\d.,]+%)\.`, (m, n, f) => `¡Subes de nivel de inversor! Ahora eres nivel ${n}. La comisión del ETF ahora es del ${decFix(f)}.`);
rx(String.raw`liquidated (${NUM})`, "liquidada $1");
ES["as"] = "como";   // copycat: " as <trait icon> Gambler" (the trait name is its own piece)
// 🖼️ Art Gallery: buy more collection slots
rx(String.raw`(\d+) slots \((${NUM})\)`, "$1 huecos ($2)");
rx(String.raw`Maximum (\d+) slots`, "Máximo de $1 huecos");
// 🏅 the Nobel Prize window (was English only)
const NOBEL_FIELD_ES = { "Physics": "Física", "Chemistry": "Química", "Medicine and Physiology": "Medicina y Fisiología", "Biology": "Biología", "Genetics": "Genética",
  "Molecular Biology": "Biología molecular", "Neuroscience": "Neurociencia", "Astronomy and Astrophysics": "Astronomía y Astrofísica", "Materials Science": "Ciencia de materiales", "Environmental Science": "Ciencias ambientales" };
const NOBEL_FIND_ES = {
  "a way to keep quantum states stable at room temperature, opening the door to practical quantum computers": "una forma de mantener estables los estados cuánticos a temperatura ambiente, que abre la puerta a ordenadores cuánticos prácticos",
  "how dark matter interacts with ordinary matter, solving one of the biggest mysteries of the universe": "cómo interactúa la materia oscura con la materia ordinaria, resolviendo uno de los mayores misterios del universo",
  "a new particle that explains why time only moves forward": "una nueva partícula que explica por qué el tiempo solo avanza hacia delante",
  "a catalyst that turns CO₂ from the air into clean fuel using only sunlight": "un catalizador que convierte el CO₂ del aire en combustible limpio usando solo la luz del sol",
  "a new kind of chemical bond that makes unbreakable yet fully recyclable plastics possible": "un nuevo tipo de enlace químico que hace posibles plásticos irrompibles y a la vez totalmente reciclables",
  "a reaction that splits water into hydrogen at almost no energy cost": "una reacción que separa el hidrógeno del agua casi sin gastar energía",
  "a universal vaccine that protects against every strain of influenza": "una vacuna universal que protege contra todas las cepas de la gripe",
  "a treatment that teaches the body's own cells to repair damaged hearts": "un tratamiento que enseña a las propias células del cuerpo a reparar corazones dañados",
  "a simple blood test that detects over 50 diseases years before symptoms appear": "un sencillo análisis de sangre que detecta más de 50 enfermedades años antes de que aparezcan los síntomas",
  "how some animals regenerate lost limbs, and how the same process can be switched on in other species": "cómo algunos animales regeneran las extremidades perdidas, y cómo activar ese mismo proceso en otras especies",
  "the hidden language bacteria use to cooperate, changing how we fight infections": "el lenguaje oculto que usan las bacterias para cooperar, que cambia nuestra forma de combatir las infecciones",
  "how cells decide when to age, revealing the biological clock of life": "cómo deciden las células cuándo envejecer, revelando el reloj biológico de la vida",
  "a precise gene-editing method that safely fixes inherited diseases with a single treatment": "un método preciso de edición genética que cura de forma segura enfermedades hereditarias con un solo tratamiento",
  "the genes that make some people naturally immune to most viruses": "los genes que hacen que algunas personas sean inmunes por naturaleza a la mayoría de los virus",
  "how 'silent' DNA switches genes on and off, rewriting the textbooks on heredity": "cómo el ADN «silencioso» enciende y apaga genes, reescribiendo los libros de texto sobre la herencia",
  "the molecular motor cells use to repair their own DNA, and how to make it stronger": "el motor molecular que usan las células para reparar su propio ADN, y cómo hacerlo más fuerte",
  "how proteins fold in a microsecond, allowing new medicines to be designed in days": "cómo se pliegan las proteínas en un microsegundo, lo que permite diseñar nuevos medicamentos en días",
  "a molecule that clears the damaged proteins behind many age-related diseases": "una molécula que elimina las proteínas dañadas que causan muchas enfermedades del envejecimiento",
  "how the brain stores memories, and how lost memories can be restored": "cómo guarda el cerebro los recuerdos, y cómo recuperar los recuerdos perdidos",
  "the brain circuit that creates consciousness": "el circuito cerebral que crea la consciencia",
  "a way to regrow damaged nerves, helping paralyzed patients walk again": "una forma de regenerar nervios dañados que ayuda a pacientes con parálisis a volver a caminar",
  "clear signs of life in the atmosphere of a planet orbiting a nearby star": "señales claras de vida en la atmósfera de un planeta que orbita una estrella cercana",
  "what happens to information that falls into a black hole": "qué le pasa a la información que cae en un agujero negro",
  "the first light ever emitted in the universe, revealing how the very first stars were born": "la primera luz emitida en el universo, que revela cómo nacieron las primeras estrellas",
  "a superconductor that works at room temperature and normal pressure": "un superconductor que funciona a temperatura ambiente y presión normal",
  "a self-healing material that repairs cracks in bridges and aircraft on its own": "un material autorreparable que arregla solo las grietas de puentes y aviones",
  "a nanomaterial that stores ten times more energy than today's best batteries": "un nanomaterial que almacena diez veces más energía que las mejores baterías actuales",
  "a natural process that lets oceans absorb carbon ten times faster, slowing climate change": "un proceso natural que permite a los océanos absorber carbono diez veces más rápido, frenando el cambio climático",
  "how to restore dying coral reefs in just a few years": "cómo recuperar en solo unos años los arrecifes de coral que se están muriendo",
  "a way to turn deserts green using microbes that pull water from the air": "una forma de reverdecer los desiertos con microbios que extraen agua del aire" };
Object.assign(ES, { "Scientific breakthrough!": "¡Avance científico!", "Accept the Nobel Prize": "Aceptar el Premio Nobel" });
hrx(String.raw`Congratulations! Your researchers have discovered <b>(.+)<\/b>\.`, (m, x) => `¡Enhorabuena! Tus investigadores han descubierto <b>${NOBEL_FIND_ES[x] || x}</b>.`);
hrx(String.raw`This discovery will change the world, and you have won the <b>Nobel Prize in \{i\}(.+)<\/b>!`, (m, f) => `Este descubrimiento cambiará el mundo y has ganado el <b>Premio Nobel de {i}${NOBEL_FIELD_ES[f] || f}</b>.`);
// 🏁 Race: 21 or 42, ghost runner, turn history, tips
Object.assign(ES, { "Race to 42": "Carrera a 42",
  "Take turns rolling a die as often as you dare, then Bank your points. Rolling a 1 loses this turn's points. First to 42 wins. The second to roll starts with 4 points.": "Por turnos, tira el dado tantas veces como te atrevas y después guarda tus puntos. Si sacas un 1, pierdes los puntos de ese turno. Gana quien llegue a 42. Quien tira en segundo lugar empieza con 4 puntos." });
rx(String.raw`Bank → (\d+) \/ (21|42)`, "Guardar → $1 / $2");
hrx(String.raw`You need <b>(\d+)<\/b> more · each roll has a 1 in 6 chance to lose these <b>(\d+)<\/b> points\.`, "Te faltan <b>$1</b> · cada tirada tiene 1 posibilidad entre 6 de perder estos <b>$2</b> puntos.");
hrx(String.raw`You need <b>(\d+)<\/b> more · each roll has a 1 in 6 chance to lose this turn's points\.`, "Te faltan <b>$1</b> · cada tirada tiene 1 posibilidad entre 6 de perder los puntos de este turno.");
{ const DIE = String.raw`<span>((?:\{i\})*)<\/span>`;
  hrx(String.raw`\{i\} ?You banked (\d+) ` + DIE, "{i} Has guardado $1 <span>$2</span>");
  hrx(String.raw`\{i\} ?You lost (\d+) ` + DIE, "{i} Has perdido $1 <span>$2</span>");
  hrx(String.raw`\{i\} ?You won! ` + DIE, "{i} ¡Has ganado! <span>$1</span>");
  hrx(String.raw`\{i\}<span>(.+?)<\/span> banked (\d+) ` + DIE, "{i}<span>$1</span> ha guardado $2 <span>$3</span>");
  hrx(String.raw`\{i\}<span>(.+?)<\/span> lost (\d+) ` + DIE, "{i}<span>$1</span> ha perdido $2 <span>$3</span>");
  hrx(String.raw`\{i\}<span>(.+?)<\/span> won! ` + DIE, "{i}<span>$1</span> ¡ha ganado! <span>$2</span>");
  hrx(String.raw`\{i\} ?You start with (\d+) ` + DIE, "{i} Empiezas con $1 <span>$2</span>");
  hrx(String.raw`\{i\}<span>(.+?)<\/span> starts with (\d+) ` + DIE, "{i}<span>$1</span> empieza con $2 <span>$3</span>"); }
H("🏁 Online casino: <b>Race to 21</b> is now <b>Race to 42</b>, a longer race with more back-and-forth (the Race achievements count races to 42). To keep it fair, the second to roll starts with 4 points. While someone is rolling, a ghost runner shows where banking now would put them. The last turns are listed under the track with their dice, the die tumbles when it's rolled, a 1 shakes the screen, and on your turn a tip shows how much you still need. Bank shows your total after banking.",
  "🏁 Casino online: la <b>Carrera a 21</b> ahora es la <b>Carrera a 42</b>, una carrera más larga y con más idas y venidas (los logros de carreras cuentan las carreras a 42). Para que sea justo, quien tira en segundo lugar empieza con 4 puntos. Mientras alguien tira, un corredor fantasma muestra dónde quedaría si guardase ahora. Los últimos turnos aparecen bajo la pista con sus dados, el dado da vueltas al tirarlo, un 1 sacude la pantalla y, en tu turno, una pista te dice cuánto te falta. Guardar muestra tu total después de guardar.");
H("🤖 Digy: pet him on his charging station and he hops off happily, enjoys it beside the station and steps back on to charge. He also hops off and back on when he goes digging, and his station now looks the same whether he's on it or not.",
  "🤖 Digy: si lo acaricias en su base de carga, se baja de un salto muy contento, lo disfruta al lado de la base y vuelve a subirse para cargar. También se baja y se vuelve a subir cuando va a excavar, y su base ahora se ve igual esté él encima o no.");
// 🎲 Dice Battle: 2–5 dice, a 1 scores 0, best of 3 / 5
Object.assign(ES, { "Dice Battle (best of 5)": "Batalla de dados (al mejor de 5)", "Match length": "Duración del duelo", "Best of 3": "Al mejor de 3", "Best of 5": "Al mejor de 5",
  "Dice": "Dados", "Pick your dice and roll!": "¡Elige tus dados y tira!", "Hold the button to shake the dice, let go to roll.": "Mantén pulsado el botón para agitar los dados y suéltalo para tirar.",
  "Each round, both pick 2 to 5 dice in secret and roll. Any 1 scores 0, otherwise the total counts. The higher score wins the round; a tie is rolled again. Best of 3.":
    "En cada ronda, ambos eligen en secreto de 2 a 5 dados y tiran. Si sale algún 1, se puntúa 0; si no, cuenta el total. Gana la ronda la puntuación más alta; un empate se vuelve a tirar. Al mejor de 3.",
  "Each round, both pick 2 to 5 dice in secret and roll. Any 1 scores 0, otherwise the total counts. The higher score wins the round; a tie is rolled again. Best of 5.":
    "En cada ronda, ambos eligen en secreto de 2 a 5 dados y tiran. Si sale algún 1, se puntúa 0; si no, cuenta el total. Gana la ronda la puntuación más alta; un empate se vuelve a tirar. Al mejor de 5." });
rx(String.raw`Round (\d+) · Best of (3|5) · Bet (.+)`, "Ronda $1 · Al mejor de $2 · Apuesta $3");
rx(String.raw`Roll ([2-5]) dice`, "Tirar $1 dados");
rx(String.raw`Any 1 scores 0: with ([2-5]) dice that happens (\d+)% of the time\.`, "Un 1 puntúa 0: con $1 dados pasa el $2 % de las veces.");
H("🎲 Online casino, Dice Battle: each round both pick <b>2 to 5 dice</b> in secret, but any 1 scores 0, so more dice is a gamble. Choose <b>best of 3 or 5</b> when you challenge. Hold Roll to shake the dice, the dice now tumble in one by one with a short pause before your friend's are revealed, the winner glows, and dots show the rounds won.",
  "🎲 Casino online, batalla de dados: en cada ronda ambos eligen en secreto <b>de 2 a 5 dados</b>, pero cualquier 1 puntúa 0, así que más dados es una apuesta. Elige <b>al mejor de 3 o de 5</b> al retar. Mantén pulsado Tirar para agitar los dados; ahora los dados caen uno a uno con una breve pausa antes de revelar los de tu amigo, el ganador brilla y unos puntos muestran las rondas ganadas.");
// 📖 Wiki → Casino intro (betting straight from your money)
H("You bet straight from your money: wins go straight back to it. Most games have Classic, High roller and Super high roller tables. Bets give <b>Gambler XP</b> (bet × the table's XP multiplier) and you get <b>cashback</b> on lost bets (0.1% per Gambler level, +5% per Criminal defense lawyer). Random results use your browser's secure random generator.",
  "Apuestas directamente con tu dinero: las ganancias vuelven directamente a él. La mayoría de los juegos tienen mesas Clásica, de Grandes apostadores y de Super grandes apostadores. Las apuestas dan <b>XP de jugador</b> (apuesta × el multiplicador de XP de la mesa) y recibes un <b>reembolso</b> de las apuestas perdidas (0,1 % por nivel de jugador, +5 % por cada abogado penalista). Los resultados aleatorios usan el generador aleatorio seguro de tu navegador.");
Object.assign(ES, {
  "The winner takes both bets minus a 2% fee, so a win pays +96% of the bet and a loss costs the bet (paid from your money). Every duel also gives Gambler XP worth a quarter of your bet, won or lost. The server keeps picks secret and rolls the dice, so nobody can cheat.": "El ganador se lleva las dos apuestas menos una comisión del 2 %, así que ganar paga +96 % de la apuesta y perder cuesta la apuesta (se paga de tu dinero). Cada duelo también da XP de jugador por valor de una cuarta parte de tu apuesta, ganes o pierdas. El servidor mantiene las elecciones en secreto y tira los dados, así que nadie puede hacer trampas.",
  "From Gambler level 5 you get free chips on timers (see the frame under the Gambler level). Use them at Roulette, Blackjack, Baccarat, Video Poker and Hold'em (not Plinko, Sky Climb or Gene Cascade). A free chip is a bet: whatever it wins goes to your money. At Hold'em, a free Ante needs 2 chips (Ante + Blind).": "Desde el nivel 5 de jugador recibes fichas gratis con temporizador (mira el recuadro bajo el nivel de jugador). Úsalas en la ruleta, el blackjack, el baccarat, el video póker y el Hold'em (no en Plinko, Sky Climb ni Gene Cascade). Una ficha gratis es una apuesta: lo que gane va a tu dinero. En el Hold'em, un Ante gratis necesita 2 fichas (Ante + Ciega)." });
// 💰 Bluff Chest: sparkle hint, equal hides, role banner
Object.assign(ES, { "You hide": "Tú escondes", "You guess": "Tú adivinas", "Hide the coin": "Esconder la moneda", "Start over": "Empezar de nuevo",
  "Add a sparkle? (optional)": "¿Añades un destello? (opcional)",
  "Tap any chest to put a sparkle on it: the right one or a trick. Then press Hide the coin.": "Toca cualquier cofre para ponerle un destello: el bueno o una trampa. Después pulsa Esconder la moneda.", "Find the coin!": "¡Encuentra la moneda!",
  "Take turns: one hides the coin in one of 3 chests and may put a sparkle on any chest (a tip or a trick), then the other guesses. Found: the guesser scores. Missed: the hider scores. First to 3, but both always hide equally often: a tie keeps going.":
    "Por turnos: uno esconde la moneda en uno de 3 cofres y puede poner un destello en cualquier cofre (una pista o una trampa); después el otro adivina. Si la encuentra, puntúa quien adivina. Si falla, puntúa quien esconde. Gana quien llegue a 3, pero ambos esconden siempre las mismas veces: con empate se sigue jugando." });
hrx(String.raw`⏳ <span>(.+?)<\/span> is guessing…`, "⏳ <span>$1</span> está adivinando…");
hrx(String.raw`⏳ <span>(.+?)<\/span> is hiding the coin…`, "⏳ <span>$1</span> está escondiendo la moneda…");
hrx(String.raw`<span>(.+?)<\/span> put a sparkle on a chest\. A tip or a trick\?`, "<span>$1</span> ha puesto un destello en un cofre. ¿Pista o trampa?");
H("💰 Online casino, Bluff Chest: the hider now hides first and may put a <b>sparkle</b> on any chest (a tip or a trick), then the other guesses. Both players always hide equally often, so it's fair: first to 3, and a tie keeps going. A banner shows whether you hide or guess, and the chests now wobble and open one by one.",
  "💰 Casino online, cofre farol: ahora quien esconde lo hace primero y puede poner un <b>destello</b> en cualquier cofre (una pista o una trampa); después el otro adivina. Ambos esconden siempre las mismas veces, así que es justo: gana quien llegue a 3 y, con empate, se sigue jugando. Un cartel te dice si escondes o adivinas, y ahora los cofres se tambalean y se abren uno a uno.");
H("⛏️ Every haul Digy brings home now counts as a finished Gold Mine Dig run for the run achievements (his earlier hauls count too).",
  "⛏️ Cada botín que trae Digy cuenta ahora como una partida terminada de Excavación en la mina de oro para los logros de partidas (sus botines anteriores también cuentan).");
rx(String.raw`\+([\d.,]+) Gambler XP`, "+$1 de XP de jugador");
H("⭐ Online casino duels now give <b>Gambler XP</b>: a quarter of your bet, whether you win or lose.",
  "⭐ Los duelos del casino online ahora dan <b>XP de jugador</b>: una cuarta parte de tu apuesta, ganes o pierdas.");
// 🔐 Safe Cracker
Object.assign(ES, { "Safe Cracker": "Revientacajas", "Start cracking": "Empezar", "Stop": "Parar", "Perfect!": "¡Perfecto!",
  "Both crack the same safe: 3 tumblers, each spinning faster (the middle one backwards). Stop each needle on the gold mark: the closest total wins the round. Best of 3.":
    "Los dos abren la misma caja fuerte: 3 cilindros, cada uno gira más rápido (el del medio al revés). Detén cada aguja sobre la marca dorada: gana la ronda quien se acerque más en total. Al mejor de 3.",
  "3 tumblers, each faster (the middle one spins backwards). Tap Stop, the dial or Space when the needle reaches the gold mark.":
    "3 cilindros, cada uno más rápido (el del medio gira al revés). Pulsa Parar, el dial o la barra espaciadora cuando la aguja llegue a la marca dorada.",
  "Crack the safe: stop the needle on the gold mark!": "¡Abre la caja fuerte: detén la aguja en la marca dorada!",
  "Same score! Play again.": "¡Empate! Otra vez.", "This attempt was interrupted. Waiting for the next safe…": "Este intento se ha interrumpido. Esperando a la siguiente caja fuerte…" });
rx(String.raw`Tumbler ([1-3]) of 3: stop on the gold mark!`, "Cilindro $1 de 3: ¡detenlo en la marca dorada!");
rx(String.raw`Click! ([\d.]+)° off\.`, "¡Clic! A $1° de la marca.");
rx(String.raw`([\d.]+)° off\.`, "A $1° de la marca.");
rx(String.raw`Done: ([\d.]+)° off in total\.`, "Hecho: a $1° en total.");
rx(String.raw`You were ([\d.]+)° off in total, they were ([\d.]+)° off\.`, "Tú quedaste a $1° en total; tu rival, a $2°.");
hrx(String.raw`🔐 Safe Cracker: <b>(\d+)<\/b> won · <b>(\d+)<\/b> lost`, "🔐 Revientacajas: <b>$1</b> ganadas · <b>$2</b> perdidas");
H(`🔐 <b>Safe Cracker</b>: both players crack the same safe each round. It has 3 tumblers: a needle spins (each one faster, the middle one backwards) and you tap Stop when it passes the gold mark. The smallest total distance from the marks wins the round; best of 3. You only press Start when you're ready, and the server checks every stop, so nobody can cheat by changing the result.`,
  "🔐 <b>Revientacajas</b>: en cada ronda, los dos abren la misma caja fuerte. Tiene 3 cilindros: una aguja gira (cada una más rápido, la del medio al revés) y pulsas Parar cuando pasa por la marca dorada. Gana la ronda quien se quede más cerca de las marcas en total; al mejor de 3. Solo pulsas Empezar cuando estás listo, y el servidor comprueba cada parada, así que nadie puede hacer trampas cambiando el resultado.");
H("🔐 New online casino game: <b>Safe Cracker</b>! Both players crack the same safe: stop each spinning needle on the gold mark (3 tumblers, each faster, the middle one backwards). The closest total wins the round, best of 3. 3 new achievements: win 1, 5 and 20 Safe Cracker duels.",
  "🔐 Nuevo juego en el casino online: ¡<b>Revientacajas</b>! Los dos abren la misma caja fuerte: detén cada aguja que gira sobre la marca dorada (3 cilindros, cada uno más rápido, el del medio al revés). Gana la ronda quien se acerque más en total, al mejor de 3. 3 logros nuevos: gana 1, 5 y 20 duelos de revientacajas.");
Object.assign(ES, { "Click!": "¡Clic!", "Win a Safe Cracker duel against a friend": "Gana un duelo de revientacajas contra un amigo", "Steady hands": "Pulso firme",
  "Win 5 Safe Cracker duels": "Gana 5 duelos de revientacajas", "Master safecracker": "Maestro revientacajas", "Win 20 Safe Cracker duels": "Gana 20 duelos de revientacajas" });
// 🃏 Play together: the 7-seat blackjack table
Object.assign(ES, { "Play with your friends: duel them, or sit together at a blackjack table.": "Juega con tus amigos: rétalos a un duelo o sentaos juntos en una mesa de blackjack.",
  "Play with your friends: duel them, or sit together at a blackjack or Hold'em table.": "Juega con tus amigos: rétalos a un duelo o sentaos juntos en una mesa de blackjack o de Hold'em.",
  "Duels": "Duelos", "Play together": "Jugar juntos", "Blackjack with friends": "Blackjack con amigos",
  "A real 7-seat table: everyone plays against the dealer. Open a table, invite your friends and take 1 to 3 seats each. Decisions go in seat order, 15 seconds each. Blackjack pays 3:2, insurance 2:1, with doubles, splits and surrender.":
    "Una mesa de verdad con 7 plazas: todos juegan contra la banca. Abre una mesa, invita a tus amigos y ocupad de 1 a 3 plazas cada uno. Se decide por orden de plaza, 15 segundos cada uno. El blackjack paga 3:2 y el seguro 2:1, y se puede doblar, separar y rendirse.",
  "1. Choose a table": "1. Elige una mesa", "2. Open it and invite your friends": "2. Ábrela e invita a tus amigos", "Open the table": "Abrir la mesa",
  "Classic table": "Mesa clásica", "Rounds played": "Rondas jugadas", "Join my blackjack table!": "¡Únete a mi mesa de blackjack!", "Join the table": "Unirme a la mesa",
  "Invites for you": "Invitaciones para ti", "Join": "Unirme", "Leave the table": "Dejar la mesa", "Leave the table?": "¿Dejar la mesa?", "Leave": "Salir", "Stay": "Quedarme",
  "Your hands this round will stand, and you still get their result.": "Tus manos de esta ronda se plantan y aun así recibes su resultado.",
  "Your seats will be freed for others.": "Tus plazas quedarán libres para otros.",
  "New shoe shuffled": "Zapato nuevo barajado", "Take a seat to play": "Siéntate para jugar", "Place your bets": "Hagan sus apuestas", "Sit": "Sentarse",
  "Tap a free seat to sit down. You can take up to 3 seats.": "Toca una plaza libre para sentarte. Puedes ocupar hasta 3 plazas.",
  "Skip this round": "Saltar esta ronda", "Watching this round": "Mirando esta ronda", "Waiting for the others…": "Esperando a los demás…",
  "At the table": "En la mesa", "host": "anfitrión", "Invite friends": "Invitar a amigos", "Invite": "Invitar", "invited": "invitado", "away": "ausente",
  "No more friends to invite. Add some in Profile → Friends.": "No quedan amigos a los que invitar. Añade más en Perfil → Amigos.",
  "Ready": "Listo", "Press Ready when you're done: when everyone is ready, the cards come at once.": "Pulsa Listo cuando termines: cuando todos estén listos, se reparten las cartas al momento.", "Stand up": "Levantarse", "Face-down card": "Carta boca abajo", "Your turn!": "¡Te toca!", "½ back": "recuperas ½",
  "Insurance?": "¿Seguro?", "Insured": "Asegurada", "Insurance pays 2:1 if the dealer has blackjack.": "El seguro paga 2:1 si la banca tiene blackjack.",
  "The other players are deciding on insurance…": "Los demás jugadores están decidiendo el seguro…",
  "The dealer plays…": "La banca juega…", "Next round soon…": "La siguiente ronda empieza enseguida…",
  "You broke even this round.": "Esta ronda has quedado igual.", "Last round: you broke even": "Última ronda: has quedado igual",
  "You can only invite your friends.": "Solo puedes invitar a tus amigos.", "Your friend is already at a table.": "Tu amigo ya está en una mesa.",
  "You already invited this friend.": "Ya has invitado a este amigo.", "The table is full (7 players).": "La mesa está llena (7 jugadores).",
  "You don't have enough money for this.": "No tienes suficiente dinero para esto.", "That bet is outside this table's limits.": "Esa apuesta está fuera de los límites de esta mesa.",
  "You can take up to 3 seats.": "Puedes ocupar hasta 3 plazas.", "Someone else took that seat.": "Otra persona ha ocupado esa plaza.",
  "You can't do that right now.": "Ahora no puedes hacer eso.", "Finish your duel first.": "Termina primero tu duelo.", "You're already at a table.": "Ya estás en una mesa.",
  "This invite has expired.": "Esta invitación ha caducado.", "This table is closed.": "Esta mesa está cerrada.", "You're not at this table any more.": "Ya no estás en esta mesa.",
  "Blackjack table: you broke even.": "Mesa de blackjack: has quedado igual." });
rx(String.raw`Bets (${NUM}) – (${NUM})`, "Apuestas de $1 a $2");
Object.assign(ES, { "Yes": "Sí", "No": "No" });
hrx(String.raw`\{i\}Won <b>(.+?)<\/b> · lost <b>(.+?)<\/b>`, "{i}Ganado <b>$1</b> · perdido <b>$2</b>");
rx(String.raw`Bets (${NUM}) – (${NUM}) · round (\d+) · (\d+) cards in the shoe`, "Apuestas de $1 a $2 · ronda $3 · $4 cartas en el zapato");
rx(String.raw`Choose a chip, then tap your betting circle\. Bets (${NUM}) – (${NUM}) per seat\.`, "Elige una ficha y toca tu círculo de apuesta. Apuestas de $1 a $2 por plaza.");
rx(String.raw`You need at least (${NUM}) for this table\.`, "Necesitas al menos $1 para esta mesa.");
hrx(String.raw`invites you to blackjack: <b>(.+?)<\/b> \(bets (${NUM}) – (${NUM})\)\.`, (m, n, a, b) => `te invita al blackjack: <b>${es(n)}</b> (apuestas de ${a} a ${b}).`);
rx(String.raw`1 player is at the table\. Everyone plays against the dealer\.`, "Hay 1 jugador en la mesa. Todos juegan contra la banca.");
rx(String.raw`(\d+) players are at the table\. Everyone plays against the dealer\.`, "Hay $1 jugadores en la mesa. Todos juegan contra la banca.");
rx(String.raw`Seat (\d)`, "Plaza $1");
hrx(String.raw`(Place your bets|Take a seat to play) <span>Cards in <b>(\d*)<\/b> s<\/span>`, (m, a, t) => `${es(a)} <span>Cartas en <b>${t}</b> s</span>`);
hrx(String.raw`Cards in <b>(\d*)<\/b> s`, "Cartas en <b>$1</b> s");
hrx(String.raw`Insurance\? <span>The dealer shows an Ace · <b>(\d*)<\/b> s<\/span>`, "¿Seguro? <span>La banca muestra un as · <b>$1</b> s</span>");
hrx(String.raw`The dealer shows an Ace · <b>(\d*)<\/b> s`, "La banca muestra un as · <b>$1</b> s");
hrx(String.raw`<span>(.+?)<\/span>'s turn`, "Turno de <span>$1</span>");
hrx(String.raw`Seat (\d): <b>(.+?)<\/b> · <b>(\d*)<\/b> s`, (m, a, h, t) => `Plaza ${a}: <b>${es(h)}</b> · <b>${t}</b> s`);
hrx(String.raw`Seat (\d) · hand (\d) of (\d): <b>(.+?)<\/b> · <b>(\d*)<\/b> s`, "Plaza $1 · mano $2 de $3: <b>$4</b> · <b>$5</b> s");
hrx(String.raw`Seat (\d): insurance costs <b>(.+?)<\/b>`, "Plaza $1: el seguro cuesta <b>$2</b>");
rx(String.raw`Dealer busts with (\d+)!`, "¡La banca se pasa con $1!");
rx(String.raw`Dealer has (\d+)\.`, "La banca tiene $1.");
hrx(String.raw`\{i\}You won <b>(.+?)<\/b> this round!`, "{i}¡Has ganado <b>$1</b> en esta ronda!");
hrx(String.raw`You lost <b>(.+?)<\/b> this round\.`, "Has perdido <b>$1</b> en esta ronda.");
hrx(String.raw`Last round: you won <b>(.+?)<\/b>`, "Última ronda: has ganado <b>$1</b>");
hrx(String.raw`Last round: you lost <b>(.+?)<\/b>`, "Última ronda: has perdido <b>$1</b>");
hrx(String.raw`(Blackjack!|Win|Push|Lose|Bust|Surrender) <b>(.+?)<\/b>`, (m, r, x) => `${es(r)} <b>${x}</b>`);
rx(String.raw`Blackjack table: you won \+(.+)!`, "Mesa de blackjack: ¡has ganado +$1!");
rx(String.raw`Blackjack table: you lost −(.+)\.`, "Mesa de blackjack: has perdido −$1.");
H(`🃏 <b>Play together</b> (the second page of the Online casino): a real 7-seat blackjack table for you and your friends. Choose a table (Classic, High rollers or Super high rollers, with the same limits as the solo tables), open it and invite friends who are 🟢 online; anyone at the table can invite their own friends, up to 7 players.`,
  "🃏 <b>Jugar juntos</b> (la segunda página del Casino online): una mesa de blackjack de verdad con 7 plazas para ti y tus amigos. Elige una mesa (Clásica, Apuestas altas o Apuestas súper altas, con los mismos límites que las mesas individuales), ábrela e invita a amigos que estén 🟢 en línea; cualquiera en la mesa puede invitar a sus amigos, hasta 7 jugadores.");
H(`Each player takes 1 to 3 seats and plays against the dealer. Each round gives 30 seconds to bet; press Ready when you're done, and when everyone at the table is ready, the cards come at once. Decisions go in seat order, starting on the dealer's left, with 15 seconds each: if time runs out, the hand stands.`,
  "Cada jugador ocupa de 1 a 3 plazas y juega contra la banca. Cada ronda da 30 segundos para apostar; pulsa Listo cuando termines y, cuando todos los de la mesa estén listos, se reparten las cartas al momento. Se decide por orden de plaza, empezando a la izquierda de la banca, con 15 segundos cada uno: si se acaba el tiempo, la mano se planta.");
H(`Real casino rules: 6 decks (a fresh shoe after 75%), blackjack pays 3:2, the dealer stands on soft 17 and checks for blackjack. Insurance (pays 2:1) when the dealer shows an Ace, double on any two cards, split up to 4 hands (split aces get one card each) and surrender for half your bet back. Every round gives the same Gambler XP as the solo blackjack tables (including the 🔥 hot table bonus). The server deals and keeps the hidden cards secret, so nobody can cheat.`,
  "Reglas de casino de verdad: 6 barajas (zapato nuevo al llegar al 75 %), el blackjack paga 3:2, la banca se planta con 17 blando y comprueba si tiene blackjack. Seguro (paga 2:1) cuando la banca muestra un as, doblar con dos cartas cualesquiera, separar hasta 4 manos (los ases separados reciben una carta cada uno) y rendirse para recuperar la mitad de la apuesta. Cada ronda da la misma XP de jugador que las mesas individuales de blackjack (bonificación de 🔥 mesa caliente incluida). El servidor reparte y guarda en secreto las cartas ocultas, así que nadie puede hacer trampa.");
H("🃏 New in the Online casino: <b>Play together</b>! Sit at a real 7-seat blackjack table with your friends and play against the dealer. Open a Classic, High-roller or Super high-roller table, invite your friends and take 1 to 3 seats each. Decisions go in seat order with 15 seconds each, with real casino rules: blackjack pays 3:2, insurance, doubles, splits and surrender. The old online games are now under <b>Duels</b>.",
  "🃏 Novedad en el Casino online: ¡<b>Jugar juntos</b>! Siéntate con tus amigos en una mesa de blackjack de verdad con 7 plazas y jugad contra la banca. Abre una mesa Clásica, de Apuestas altas o de Apuestas súper altas, invita a tus amigos y ocupad de 1 a 3 plazas cada uno. Se decide por orden de plaza con 15 segundos cada uno y reglas de casino de verdad: el blackjack paga 3:2, con seguro, doblar, separar y rendirse. Los juegos online de antes están ahora en <b>Duelos</b>.");
// 🤠 Play together: Ultimate Texas Hold'em
const PK_RX = "Royal Flush|Straight Flush|Four of a Kind|Full House|Flush|Straight|Three of a Kind|Two Pair|Pair|High Card";
Object.assign(ES, { "7 seats · 1 to 3 seats each. Hit, stand, double, split, insurance and surrender.": "7 plazas · de 1 a 3 plazas cada uno. Pedir, plantarse, doblar, separar, seguro y rendirse.",
  "5 seats · up to 3 players, 1 or 2 seats each. Check or bet in seat order; Ante, Blind and Trips like the solo table.": "5 plazas · hasta 3 jugadores, 1 o 2 plazas cada uno. Pasar o apostar por orden de plaza; Ante, Ciega y Trips como en la mesa individual.",
  "2. Choose a table": "2. Elige una mesa", "3. Open it and invite your friends": "3. Ábrela e invita a tus amigos", "Hold'em with friends": "Hold'em con amigos",
  "A real 5-seat Ultimate Texas Hold'em table: everyone plays against the dealer. Open a table, invite up to 2 friends and take 1 or 2 seats each. 30 seconds to bet, then decisions go in seat order, 15 seconds each. Same rules and pay tables as the solo table.":
    "Una mesa de Ultimate Texas Hold'em de verdad con 5 plazas: todos juegan contra la banca. Abre una mesa, invita hasta a 2 amigos y ocupad 1 o 2 plazas cada uno. 30 segundos para apostar y luego se decide por orden de plaza, 15 segundos cada uno. Mismas reglas y tablas de pago que la mesa individual.",
  "Join my Hold'em table!": "¡Únete a mi mesa de Hold'em!", "Dealer needs a pair or better to open": "La banca necesita pareja o más para abrir",
  "Tap a free seat to sit down. You can take up to 2 seats.": "Toca una plaza libre para sentarte. Puedes ocupar hasta 2 plazas.", "(up to 3 players)": "(hasta 3 jugadores)",
  "Before the flop: check, or bet 3× or 4× your Ante. You can only bet once per hand.": "Antes del flop: pasa o apuesta 3× o 4× tu Ante. Solo puedes apostar una vez por mano.",
  "After the flop: check, or bet 2× your Ante. You can only bet once per hand.": "Después del flop: pasa o apuesta 2× tu Ante. Solo puedes apostar una vez por mano.",
  "After the river: bet 1× your Ante, or fold (you lose the Ante and Blind). You can only bet once per hand.": "Después del river: apuesta 1× tu Ante o retírate (pierdes el Ante y la Ciega). Solo puedes apostar una vez por mano.",
  "Showdown…": "Enseñando cartas…", "Folded": "Retirada",
  "Hold'em table: you broke even.": "Mesa de Hold'em: has quedado igual.",
  "You don't have enough money for this (keep room for a 4× bet).": "No tienes suficiente dinero para esto (deja margen para una apuesta 4×).",
  "Your hands this round check (or fold on the river), and you still get their result.": "Tus manos de esta ronda pasan (o se retiran en el river) y aun así recibes su resultado." });
rx(String.raw`Ante (${NUM}) – (${NUM})`, "Ante de $1 a $2");
rx(String.raw`Ante (${NUM}) – (${NUM}) · round (\d+)`, "Ante de $1 a $2 · ronda $3");
rx(String.raw`Choose a chip, then tap the Ante circle \(the Blind matches it\) or the Trips diamond on your seat\. Ante (${NUM}) – (${NUM}) per seat\.`,
  "Elige una ficha y toca el círculo del Ante (la Ciega se iguala sola) o el rombo de Trips de tu plaza. Ante de $1 a $2 por plaza.");
hrx(String.raw`invites you to Ultimate Texas Hold'em: <b>(.+?)<\/b> \(bets (${NUM}) – (${NUM})\)\.`, (m, n, a, b) => `te invita a Ultimate Texas Hold'em: <b>${es(n)}</b> (apuestas de ${a} a ${b}).`);
hrx(String.raw`\{i\}Bet ([1-4])× <small>(.+?)<\/small>`, "{i}Apostar $1× <small>$2</small>");
rx(String.raw`Bet ([1-4])×`, "Apostar $1×");
rx(String.raw`Dealer has (${PK_RX}): doesn't open, Antes push`, (m, h) => `La banca tiene ${ES[h].toLowerCase()}: no abre, los Antes empatan`);
rx(String.raw`Dealer has (${PK_RX})`, (m, h) => `La banca tiene ${ES[h].toLowerCase()}`);
const UTH_RES_ES = { Win: "Gana", Push: "Empate", Lose: "Pierde", Folded: "Retirada" };
rx(String.raw`(Win|Push|Lose|Folded)( · (${PK_RX}))?`, (m, r, x, h) => UTH_RES_ES[r] + (h ? " · " + ES[h] : ""));
hrx(String.raw`(Win|Push|Lose|Folded)( · (${PK_RX}))? <b>(.+?)<\/b>`, (m, r, x, h, n) => `${UTH_RES_ES[r]}${h ? " · " + ES[h] : ""} <b>${n}</b>`);
rx(String.raw`Hold'em table: you won \+(.+)!`, "Mesa de Hold'em: ¡has ganado +$1!");
rx(String.raw`Hold'em table: you lost −(.+)\.`, "Mesa de Hold'em: has perdido −$1.");
H(`🤠 <b>Ultimate Texas Hold'em</b> can also be played together: a 5-seat table for up to 3 friends, 1 or 2 seats each, with the same rules and pay tables as the solo table. Each round gives 30 seconds to bet the Ante (the Blind matches it) and optional Trips; press Ready to deal early. Then each seat in turn checks or bets: 3× or 4× before the flop, 2× after the flop, 1× or fold after the river (15 seconds each; if time runs out the hand checks, or folds on the river). Everyone at the table sees all players' cards; only the dealer's stay hidden until the showdown.`,
  "🤠 También se puede jugar juntos al <b>Ultimate Texas Hold'em</b>: una mesa de 5 plazas para hasta 3 amigos, con 1 o 2 plazas cada uno y las mismas reglas y tablas de pago que la mesa individual. Cada ronda da 30 segundos para apostar el Ante (la Ciega se iguala sola) y Trips opcional; pulsa Listo para repartir antes. Luego cada plaza, por turnos, pasa o apuesta: 3× o 4× antes del flop, 2× después del flop, 1× o retirarse después del river (15 segundos cada vez; si se acaba el tiempo, la mano pasa, o se retira en el river). Todos en la mesa ven las cartas de los demás jugadores; solo las de la banca quedan ocultas hasta el final.");
H("🤠 Play together now has <b>Ultimate Texas Hold'em</b>! A real 5-seat table for up to 3 friends, 1 or 2 seats each, with the solo table's rules, limits and pay tables. 30 seconds to bet (Ready deals early), then everyone checks or bets in seat order with 15 seconds each. Players see each other's cards; the dealer's stay hidden until the showdown.",
  "🤠 ¡Jugar juntos ya tiene <b>Ultimate Texas Hold'em</b>! Una mesa de verdad con 5 plazas para hasta 3 amigos, con 1 o 2 plazas cada uno y las reglas, límites y tablas de pago de la mesa individual. 30 segundos para apostar (Listo reparte antes) y luego todos pasan o apuestan por orden de plaza, con 15 segundos cada uno. Los jugadores ven las cartas de los demás; las de la banca quedan ocultas hasta el final.");
Object.assign(ES, { "Pays when you beat the dealer with a Straight or better; any other win pushes.": "Paga cuando ganas a la banca con escalera o más; cualquier otra victoria es empate.",
  "Pays on your own hand, whatever the dealer has (even if you fold).": "Paga por tu propia mano, tenga lo que tenga la banca (aunque te retires)." });
rx(String.raw`up to (\d+):1`, "hasta $1:1");
// 💡 one-time tips (js/20-tips.js)
Object.assign(ES, { "Got it": "Entendido", "Read more": "Más información", "Turn tips off": "Desactivar consejos",
  "Hiring staff": "Contratar personal", "The casino": "El casino", "A truck broke down": "Un camión se ha averiado", "Logistics agents": "Agentes de logística", "A new painting tier": "Un nuevo nivel de cuadros",
  "Bigger businesses need an accountant and an HR manager before they can hire workers. Pick the ones whose bonus suits you; you can't change them later.":
    "Los negocios más grandes necesitan un contable y un responsable de RR. HH. antes de poder contratar trabajadores. Elige los que tengan la bonificación que más te convenga; luego no se pueden cambiar.",
  "Special businesses need no workers. Most have a requirement first; they show 🔒 until you meet it, so check this page as you grow.":
    "Los negocios especiales no necesitan trabajadores. La mayoría tienen antes un requisito; muestran 🔒 hasta que lo cumples, así que vuelve a esta página a medida que creces.",
  "Your income is taxed. When a tax bill comes you have time to pay it; unpaid bills become debt that grows. Pay with the red banner at the top.":
    "Tus ingresos pagan impuestos. Cuando llega una factura tienes tiempo para pagarla; las facturas sin pagar se convierten en una deuda que crece. Paga con el aviso rojo de arriba.",
  "Pick a table and bet straight from your money. Bets give Gambler XP, and every Gambler level gives cashback on lost bets.":
    "Elige una mesa y apuesta directamente con tu dinero. Las apuestas dan XP de jugador, y cada nivel de jugador te devuelve una parte de las apuestas perdidas.",
  "Right now one game gets +10 on its XP multiplier for 10 minutes (+20 from Gambler level 50, +40 from level 75). The card under your Gambler level shows which game and how long.":
    "Ahora mismo un juego recibe +10 en su multiplicador de XP durante 10 minutos (+20 desde el nivel de jugador 50 y +40 desde el 75). La tarjeta bajo tu nivel de jugador muestra qué juego es y cuánto falta.",
  "You earn free chips on a timer. Place them on Roulette, Blackjack, Video Poker or Hold'em: you keep what they win, not the chip itself.":
    "Ganas fichas gratis cada cierto tiempo. Ponlas en la Ruleta, el Blackjack, el Videopóquer o el Hold'em: te quedas con lo que ganen, no con la ficha.",
  "Real estate pays rent and can be sold for profit, ETFs grow (and dip) over time, gold is a safe store of value. Money invested also earns Investor XP.":
    "Los inmuebles pagan alquiler y se pueden vender con beneficio, los ETF crecen (y bajan) con el tiempo y el oro es un valor refugio. El dinero invertido también da XP de inversor.",
  "These are real crypto prices. Long wins when the price goes up, Short when it goes down. Leverage multiplies profit AND loss: watch the liquidation price.":
    "Son precios reales de criptomonedas. Largo gana cuando el precio sube y Corto cuando baja. El apalancamiento multiplica las ganancias Y las pérdidas: vigila el precio de liquidación.",
  "Buy a truck, pick one of its contracts, and it pays when it arrives. Delivering earns Logistics XP, which unlocks agents and more.":
    "Compra un camión, elige uno de sus contratos y cobrarás cuando llegue. Las entregas dan XP de logística, que desbloquea agentes y más cosas.",
  "Broken trucks can't take contracts until repaired: pay the repair on the red truck. Later, a 🛰️ satellite repairs them for free.":
    "Los camiones averiados no pueden aceptar contratos hasta que se reparan: paga la reparación en el camión rojo. Más adelante, un 🛰️ satélite los repara gratis.",
  "Agents pick a contract for you a few seconds after a truck is free, for a small fee. Turn them on per vehicle type in Logistics.":
    "Los agentes eligen un contrato por ti unos segundos después de que un camión quede libre, a cambio de una pequeña comisión. Actívalos por tipo de vehículo en Logística.",
  "Copy the painting on the left. The Fill bucket and shape tools (Shift = perfect square/circle) are the fastest way to a high match %.":
    "Copia el cuadro de la izquierda. El bote de Relleno y las herramientas de formas (Mayús = cuadrado o círculo perfecto) son la forma más rápida de conseguir un buen % de parecido.",
  "Harder paintings are worth much more, but are also judged on more detail. Keep practicing on the easier tier if your match drops.":
    "Los cuadros más difíciles valen mucho más, pero también se juzgan con más detalle. Sigue practicando en el nivel más fácil si tu parecido baja.",
  "Start with the University: it costs money until it has 50 scientists, then earns. The Research lab and Space Mission Center come after it.":
    "Empieza por la Universidad: cuesta dinero hasta que tiene 50 científicos y después gana. El Laboratorio de investigación y el Centro de Misiones Espaciales vienen después.",
  "You can now reset the game for a permanent Legacy bonus. Achievements, levels, cosmetics and your paintings are kept. There's no rush.":
    "Ya puedes reiniciar la partida a cambio de una bonificación de Legado permanente. Conservas los logros, los niveles, los cosméticos y tus cuadros. No hay prisa.",
  "While the game is closed you earn at 50% for up to 8 hours. Keep the game open (even in a background tab) to earn at full speed.":
    "Con el juego cerrado ganas al 50% durante un máximo de 8 horas. Mantén el juego abierto (aunque sea en una pestaña de fondo) para ganar a toda velocidad.",
  "Achievements track your milestones in every part of the game. The counter on the tab shows how many you have.":
    "Los logros siguen tus hitos en todas las partes del juego. El contador de la pestaña muestra cuántos tienes." });
// 🏎️ Rush Hour (js/32b-rush.js)
Object.assign(ES, { "Rush Hour": "Rush Hour", "You can buy a new car": "Puedes comprar un coche nuevo",
  "Race through endless traffic, dodge the cars, grab coins and fuel, and drive as far as you can.": "Corre entre tráfico sin fin, esquiva los coches, coge monedas y gasolina y llega lo más lejos que puedas.",
  "Buy your first 🔧 Car Repair Shop (💰 Income → Businesses)": "Compra tu primer 🔧 taller mecánico (💰 Ingresos → Negocios)",
  "Buy your first 🔧 Car Repair Shop (💰 Income → Businesses) first.": "Compra primero tu primer 🔧 taller mecánico (💰 Ingresos → Negocios).",
  "race in progress": "carrera en curso", "Garage": "Garaje", "Race": "Carrera", "Start the race": "Empezar la carrera", "Best distance": "Mejor distancia", "Races": "Carreras",
  "Near misses": "Por los pelos", "Near miss!": "¡Por los pelos!", "Speed up!": "¡Más rápido!", "NITRO!": "¡NITRO!", "Shield!": "¡Escudo!", "Shield": "Escudo", "Magnet": "Imán",
  "+Fuel": "+Gasolina", "+Nitro": "+Nitro", "Slippery!": "¡Resbala!", "Bump! −Fuel": "¡Bache! −Gasolina", "Combo": "Combo", "Paused": "En pausa", "Press P or tap ▶ to go on": "Pulsa P o toca la carretera para seguir",
  "Out of fuel!": "¡Sin gasolina!", "Crashed!": "¡Accidente!", "Race over": "Carrera terminada", "New best!": "¡Nuevo récord!", "Record": "Récord", "Distance bonus": "Bonus de distancia", "Race again": "Otra carrera",
  "Driving": "Conduciendo", "Drive": "Conducir", "Arrows / WASD": "Flechas / WASD", "or drag to steer": "o arrastra para conducir", "nitro": "nitro", "pause": "pausa", "Give up": "Abandonar",
  "Hatchback": "Utilitario", "Sedan": "Berlina", "Pickup": "Pick-up", "Coupe": "Cupé", "Sports car": "Deportivo", "Supercar": "Superdeportivo",
  "A nimble little starter car.": "Un cochecito ágil para empezar.", "Comfortable and sturdy: one more dent.": "Cómodo y resistente: aguanta un golpe más.",
  "Big and tough, but slower to steer.": "Grande y duro, pero gira más despacio.", "Sporty handling and a better score.": "Manejo deportivo y mejor puntuación.",
  "Quick on its wheels, with racing stripes.": "Rápido sobre ruedas, con franjas de carreras.", "The fastest, toughest car: double score.": "El coche más rápido y resistente: puntuación doble.",
  "Red": "Rojo", "Blue": "Azul", "Green": "Verde", "Yellow": "Amarillo", "Orange": "Naranja", "Purple": "Morado", "Pink": "Rosa", "Black": "Negro", "White": "Blanco", "Gold": "Dorado",
  "Every Car Salon you own opens the next car. 🔧 Owning a Car Repair Shop gives every car +1 dent.": "Cada concesionario que tienes abre el siguiente coche. 🔧 Tener un taller mecánico da a todos los coches +1 golpe.",
  "Upgrades work for every car. They cost minutes of your income, so they stay fair as you grow.": "Las mejoras sirven para todos los coches. Cuestan minutos de tus ingresos, así que siguen siendo justas a medida que creces.",
  "Handling": "Manejo", "Armour": "Blindaje", "Nitro": "Nitro", "Fuel tank": "Depósito", "no nitro": "sin nitro", "no magnet": "sin imán",
  "Race through endless traffic: city streets, the highway, the desert and the neon city at night. Steer in every direction to dodge the cars, grab": "Corre entre tráfico sin fin: calles de la ciudad, la autopista, el desierto y la ciudad de neón de noche. Muévete en todas direcciones para esquivar los coches, coge",
  "coins and ⛽ fuel, and go as far as you can. The speed steps up every 12 seconds.": "monedas y ⛽ gasolina, y llega lo más lejos que puedas. La velocidad sube cada 12 segundos.",
  "The run ends when your car has no dents left or the fuel runs out. Coins and distance pay money, scaled to your income.": "La carrera termina cuando tu coche no aguanta más golpes o se acaba la gasolina. Las monedas y la distancia pagan dinero, según tus ingresos." });
hrx(String.raw`Passing a car very closely is a <b>near miss<\/b>: it scores extra and builds a combo\. 🛢️ Oil makes you slide, potholes cost fuel, roadworks block a lane\. Pick-ups: 🛡️ shield \(blocks one hit\), 🧲 magnet, and nitro \(Space\): a few seconds of super speed in which nothing can hit you\.`,
  "Pasar muy cerca de un coche es un <b>por los pelos</b>: da puntos extra y suma un combo. 🛢️ El aceite te hace resbalar, los baches gastan gasolina y las obras cierran un carril. Objetos: 🛡️ escudo (para un golpe), 🧲 imán y nitro (Espacio): unos segundos de supervelocidad en los que nada te puede golpear.");
hrx(String.raw`\{i\}(Race|Garage|Upgrades)( <span>!<\/span>)?`, (m, n, x) => `{i}${es(n)}${x || ""}`);
hrx(String.raw`Rush Hour <span>!<\/span>`, "Rush Hour <span>!</span>");
rx(String.raw`Best score ([\d.,]+) · 🏁 ([\d.,]+ k?m)( · 🏎️ race in progress)?`, (m, a, d, p) => `Mejor puntuación ${a} · 🏁 ${d}${p ? " · 🏎️ carrera en curso" : ""}`);
rx(String.raw`(\d+) dents?( \(\+1 from your 🔧 Car Repair Shop\))?`, (m, n, x) => `${n} golpe${n === "1" ? "" : "s"}${x ? " (+1 por tu 🔧 taller mecánico)" : ""}`);
rx(String.raw`steering ×([\d.,]+) · score ×([\d.,]+)`, "manejo ×$1 · puntuación ×$2");
rx(String.raw`Every coin pays ([\d.,]+) seconds of income and every 100 m pays (\d+) seconds? of income\.`, "Cada moneda paga $1 segundos de ingresos y cada 100 m, $2 segundo de ingresos.");
hrx(String.raw`(🏁 Best distance|🏎️ Races|⚡ Near misses|🏁 Distance|📏 Distance bonus) <b>(.+?)<\/b>( <span>Record<\/span>)?`, (m, k, v, r) => `${{ "🏁 Best distance": "🏁 Mejor distancia", "🏎️ Races": "🏎️ Carreras", "⚡ Near misses": "⚡ Por los pelos", "🏁 Distance": "🏁 Distancia", "📏 Distance bonus": "📏 Bonus de distancia" }[k]} <b>${v}</b>${r ? " <span>Récord</span>" : ""}`);
rx(String.raw`Paint: (.+)`, (m, c) => `Pintura: ${ES[c] || c}`);
rx(String.raw`Every 🚗 Car Wash you own opens 3 more colours \(you own (\d) \/ 3\)\.`, "Cada 🚗 lavadero de coches que tienes abre 3 colores más (tienes $1 / 3).");
rx(String.raw`Every 🚗 Car Wash you own opens 3 more colours \(you own (\d) \/ 3\)\. 🔥 Flames: drive 5 km in one run with this car, 🌌 Nebula: 10 km \(best: ([\d.,]+ k?m)\)\.`, "Cada 🚗 lavadero de coches que tienes abre 3 colores más (tienes $1 / 3). 🔥 Llamas: recorre 5 km en una carrera con este coche, 🌌 Nebulosa: 10 km (récord: $2).");
rx(String.raw`(?:🌌 )?Nebula paint unlocked for your (.+)! \(🛠️ Garage\)`, (m, c) => `¡Pintura nebulosa desbloqueada para tu ${(ES[c] || c).toLowerCase()}! (🛠️ Garaje)`);
rx(String.raw`(?:🌌 )?¡Pintura nebulosa desbloqueada para tu (.+)! \(🛠️ Garaje\)`, (m) => m);
Object.assign(ES, { "Nebula": "Nebulosa", "5 km": "5 km", "10 km": "10 km" });
rx(String.raw`(?:🔥 )?Flames paint unlocked for your (.+)! \(🛠️ Garage\)`, (m, c) => `¡Pintura de llamas desbloqueada para tu ${(ES[c] || c).toLowerCase()}! (🛠️ Garaje)`);
rx(String.raw`(?:🔥 )?¡Pintura de llamas desbloqueada para tu (.+)! \(🛠️ Garaje\)`, (m) => m);
Object.assign(ES, { "Flames": "Llamas" });
rx(String.raw`Buy · (.+)`, "Comprar · $1"); rx(String.raw`Upgrade · (.+)`, "Mejorar · $1");
rx(String.raw`Own (\d) Car Salons? \(you have (\d+)\)`, (m, n, h) => `Ten ${n} concesionario${n === "1" ? "" : "s"} (tienes ${h})`);
rx(String.raw`Reach (\d+) km in one run \(best: ([\d.,]+) km\)`, "Llega a $1 km en una carrera (récord: $2 km)");
rx(String.raw`Lv (\d+) \/ (\d+)`, "Nv. $1 / $2");
const RH_EFF_ES = (s) => s.replace(/^\+(\d+)% steering$/, "+$1% de manejo").replace(/^\+(\d+) dents?$/, (m, n) => `+${n} golpe${n === "1" ? "" : "s"}`).replace(/^\+(\d+)% fuel$/, "+$1% de gasolina")
  .replace(/^(\d) boosts? per run \((\d) s\)$/, (m, n, t) => `${n} turbo${n === "1" ? "" : "s"} por carrera (${t} s)`).replace(/^(small|medium|large) (?:coin|pick-up) pull range$/, (m, k) => `imán de objetos ${{ small: "pequeño", medium: "mediano", large: "grande" }[k]}`)
  .replace(/^no nitro$/, "sin nitro").replace(/^no magnet$/, "sin imán");
const RH_EFF_RX = String.raw`(\+\d+% steering|\+\d+ dents?|\+\d+% fuel|\d boosts? per run \(\d s\)|(?:small|medium|large) (?:coin|pick-up) pull range|no nitro|no magnet)`;
hrx(`${RH_EFF_RX} → <b>${RH_EFF_RX}<\\/b>`, (m, a, b) => `${RH_EFF_ES(a)} → <b>${RH_EFF_ES(b)}</b>`);
rx(RH_EFF_RX, (m, a) => RH_EFF_ES(a));
rx(`${RH_EFF_RX} →`, (m, a) => `${RH_EFF_ES(a)} →`);
rx(String.raw`¡Por los pelos! ×(\d+)`, "¡Por los pelos! ×$1");
rx(String.raw`(\d+)\.(\d\d) km(!?)`, "$1,$2 km$3");
rx(String.raw`You bought the (.+)!`, (m, c) => `¡Has comprado el ${(ES[c] || c).toLowerCase()}!`);
H(`🏎️ <b>Rush Hour</b> (unlocks with your first 🔧 Car Repair Shop): a vertical car race. Steer in every direction (arrows / WASD, or drag on a phone) to dodge the traffic, grab coins and fuel, and go as far as you can. The speed steps up every 12 seconds and a new road comes every 1.5 km (city, highway, desert, night city). Close passes are <b>near misses</b> that score extra and build a combo. The run ends when your car has no dents left or the fuel runs out. Every coin pays 0.5 s of income and every 100 m pays 1 s of income.`,
  "🏎️ <b>Rush Hour</b> (se desbloquea con tu primer 🔧 taller mecánico): una carrera de coches en vertical. Muévete en todas direcciones (flechas / WASD, o arrastrando en el móvil) para esquivar el tráfico, coge monedas y gasolina y llega lo más lejos que puedas. La velocidad sube cada 12 segundos y cada 1,5 km cambia la carretera (ciudad, autopista, desierto, ciudad de noche). Pasar muy cerca de un coche es un <b>por los pelos</b> que da puntos extra y suma un combo. La carrera termina cuando tu coche no aguanta más golpes o se acaba la gasolina. Cada moneda paga 0,5 s de ingresos y cada 100 m, 1 s de ingresos.");
H(`🛠️ <b>Garage</b>: 6 cars from the Hatchback to the Supercar, each with its own dents, steering and score multiplier, and 5 upgrades for every car (handling, armour, nitro, magnet, fuel tank), paid with minutes of income. Your car businesses help: every 🚗 Car Wash you own opens 3 paint colours, owning a 🔧 Car Repair Shop gives +1 dent, and every 🚘 Car Salon opens the next car (the Sports car and Supercar open at 8 km and 12 km in one run).`,
  "🛠️ <b>Garaje</b>: 6 coches, del utilitario al superdeportivo, cada uno con sus golpes, manejo y multiplicador de puntuación, y 5 mejoras para todos (manejo, blindaje, nitro, imán y depósito), que se pagan con minutos de ingresos. Tus negocios de coches ayudan: cada 🚗 lavadero que tienes abre 3 colores de pintura, tener un 🔧 taller mecánico da +1 golpe y cada 🚘 concesionario abre el siguiente coche (el deportivo y el superdeportivo se abren al llegar a 8 km y 12 km en una carrera).");
H("🏎️ New mini-game: <b>Rush Hour</b>! Race a car through endless traffic, dodge, grab coins and fuel and chase your high score. It unlocks with your first 🔧 Car Repair Shop. Buy cars and upgrades in the garage: Car Washes open paint colours, a Repair Shop gives +1 dent and Car Salons open new cars.",
  "🏎️ Nuevo minijuego: ¡<b>Rush Hour</b>! Conduce entre tráfico sin fin, esquiva, coge monedas y gasolina y bate tu récord. Se desbloquea con tu primer 🔧 taller mecánico. Compra coches y mejoras en el garaje: los lavaderos abren colores de pintura, un taller da +1 golpe y los concesionarios abren coches nuevos.");
H("✨ Stardust now shows the same painted stardust vial everywhere: Nebula Strike, the Mini-games list and Space.", "✨ El polvo estelar ahora muestra el mismo frasco pintado en todas partes: Nebula Strike, la lista de minijuegos y el Espacio.");
H("🔥 Rush Hour: a new <b>Flames</b> paint job for every car: a black hot rod with flame decals and gold rims. Drive 5 km in one run with a car to open its Flames.", "🔥 Rush Hour: nueva pintura <b>Llamas</b> para todos los coches: un hot rod negro con llamas y llantas doradas. Recorre 5 km en una carrera con un coche para abrir sus llamas.");
Object.assign(ES, { "Road tripper": "De viaje", "Drive 5 km in one Rush Hour race": "Recorre 5 km en una carrera de Rush Hour", "Highway star": "Estrella de la autopista",
  "Drive 10 km in one Rush Hour race": "Recorre 10 km en una carrera de Rush Hour", "Endless road": "Carretera sin fin", "Drive 12 km in one Rush Hour race": "Recorre 12 km en una carrera de Rush Hour",
  "Weekend racer": "Piloto de fin de semana", "Play 10 Rush Hour races": "Juega 10 carreras de Rush Hour", "Rush hour regular": "Habitual de la hora punta", "Play 50 Rush Hour races": "Juega 50 carreras de Rush Hour",
  "Road legend": "Leyenda de la carretera", "Play 100 Rush Hour races": "Juega 100 carreras de Rush Hour", "Fully tuned": "Tuneado al máximo", "Max out every Rush Hour upgrade": "Sube al máximo todas las mejoras de Rush Hour",
  "Hot rod": "Hot rod", "Unlock the Flames paint for a car (5 km with it)": "Desbloquea la pintura de llamas de un coche (5 km con él)", "On fire": "En llamas", "Unlock the Flames paint for 3 cars": "Desbloquea la pintura de llamas de 3 coches",
  "Play a round at a table with 2 friends at the same time": "Juega una ronda en una mesa con 2 amigos a la vez", "Blackjack buddies": "Colegas del blackjack", "Play 10 blackjack rounds with friends": "Juega 10 rondas de blackjack con amigos",
  "Table regulars": "Fijos de la mesa", "Play 50 blackjack rounds with friends": "Juega 50 rondas de blackjack con amigos", "Blackjack club": "Club del blackjack", "Play 100 blackjack rounds with friends": "Juega 100 rondas de blackjack con amigos",
  "Poker night": "Noche de póquer", "Play 10 Ultimate Texas Hold'em rounds with friends": "Juega 10 rondas de Ultimate Texas Hold'em con amigos", "Ante up": "Suban el Ante",
  "Play 50 Ultimate Texas Hold'em rounds with friends": "Juega 50 rondas de Ultimate Texas Hold'em con amigos", "Hold'em legends": "Leyendas del Hold'em", "Play 100 Ultimate Texas Hold'em rounds with friends": "Juega 100 rondas de Ultimate Texas Hold'em con amigos" });
H("🏆 New achievements: 9 for 🏎️ Rush Hour (distance, races, a fully tuned car and Flames paint) and 7 for 🃏 Play together (a table with 2 friends, and 10 / 50 / 100 rounds with friends in blackjack and in Hold'em).",
  "🏆 Nuevos logros: 9 de 🏎️ Rush Hour (distancia, carreras, coche tuneado al máximo y pintura de llamas) y 7 de 🃏 Jugar juntos (una mesa con 2 amigos, y 10 / 50 / 100 rondas con amigos en blackjack y en Hold'em).");
H("🃏 Play together tables now give the same Gambler XP as the matching solo tables (blackjack ×2 / ×4 / ×8, Hold'em ×5 / ×5 / ×10), including the 🔥 hot table bonus.", "🃏 Las mesas de Jugar juntos ahora dan la misma XP de jugador que sus mesas individuales (blackjack ×2 / ×4 / ×8, Hold'em ×5 / ×5 / ×10), bonificación de 🔥 mesa caliente incluida.");
H("👀 Rush Hour is easier on the eyes: the road scrolls more smoothly (your speed shows as speed lines and a blur on the lane lines), ⬇️ arrows warn you before a car drives in, your car stays in the lower half of the screen, and the flashing and shaking effects are softer.", "👀 Rush Hour cansa menos la vista: la carretera se desplaza con más suavidad (tu velocidad se nota con líneas de velocidad y un desenfoque en las líneas del carril), unas flechas ⬇️ avisan antes de que entre un coche, tu coche se queda en la mitad inferior de la pantalla y los destellos y temblores son más suaves.");
// 🏴‍☠️ 👽 Space Battle and Space Council collections
rx(String.raw`(?:The )?(Space Battle|Space Council) (Collection|Background|Coin)`, (m, n, k) => `${{ Collection: "Colección", Background: "Fondo", Coin: "Moneda" }[k]} ${{ "Space Battle": "de la Batalla espacial", "Space Council": "del Gran Consejo espacial" }[n]}`);
Object.assign(ES, { "Unlock 🏴‍☠️ Pirate's bane and 🛸 Full hangar": "Desbloquea 🏴‍☠️ Azote de piratas y 🛸 Hangar completo", "Unlock 👑 Friends forever": "Desbloquea 👑 Amigos para siempre",
  "A brave starfighter takes on the space pirate fleet and its golden-skull flagship, behind the whole game.": "Un valiente caza estelar se enfrenta a la flota de piratas espaciales y a su buque insignia de calavera dorada, detrás de todo el juego.",
  "Replaces the coin you click with the space pirates' golden skull doubloon.": "Cambia la moneda en la que haces clic por el doblón de calavera dorada de los piratas espaciales.",
  "The alien races of Space Logistics meet around the galaxy table of the Big Space Council, behind the whole game.": "Las razas alienígenas de la Logística espacial se reúnen alrededor de la mesa galáctica del Gran Consejo espacial, detrás de todo el juego.",
  "Replaces the coin you click with the council's golden galaxy-table medallion.": "Cambia la moneda en la que haces clic por el medallón dorado de la mesa galáctica del consejo." });
H("🎁 Two new reward collections (background, coin and profile picture): <b>🏴‍☠️ The Space Battle Collection</b> for 🏴‍☠️ Pirate's bane and 🛸 Full hangar, and <b>👽 The Space Council Collection</b> for 👑 Friends forever.",
  "🎁 Dos colecciones de recompensa nuevas (fondo, moneda e imagen de perfil): <b>🏴‍☠️ Colección de la Batalla espacial</b> por 🏴‍☠️ Azote de piratas y 🛸 Hangar completo, y <b>👽 Colección del Gran Consejo espacial</b> por 👑 Amigos para siempre.");
H("🏎️ Rush Hour: the Supercar now opens at 12 km in one run (was 15 km).", "🏎️ Rush Hour: el superdeportivo ahora se abre al llegar a 12 km en una carrera (antes 15 km).");
H("🌌 Rush Hour: a new <b>Nebula</b> paint job, a green galaxy with a ringed planet. Each car opens it at 10 km in one run with that car. The 🌙 Endless road achievement now asks for 12 km.", "🌌 Rush Hour: nueva pintura <b>Nebulosa</b>, una galaxia verde con un planeta con anillos. Cada coche la abre al recorrer 10 km en una carrera con ese coche. El logro 🌙 Carretera sin fin ahora pide 12 km.");
H("⛽ Rush Hour: a green ⬇️ arrow now shows which lane the next fuel can comes down, just before it appears.", "⛽ Rush Hour: ahora una flecha ⬇️ verde indica por qué carril va a bajar la próxima lata de gasolina, justo antes de que aparezca.");
H("👀 Rush Hour is calmer on the eyes: the roadside scenery is darker and softer, the night road's neon reflections are much fainter, the double-image blur is gone and there are fewer, fainter speed lines.", "👀 Rush Hour cansa menos la vista: el paisaje de los lados es más oscuro y suave, los reflejos de neón de la carretera de noche son mucho más tenues, ya no hay desenfoque doble y hay menos líneas de velocidad, y más suaves.");
H("🛣️ Rush Hour: the lanes now have soft solid lines instead of white dashes, which flickered and caused most of the dizziness at speed.", "🛣️ Rush Hour: los carriles ahora tienen líneas continuas suaves en lugar de rayas blancas discontinuas, que parpadeaban y causaban casi todo el mareo a alta velocidad.");
// 🎁 Gifts, the Gift Factory and 🐼 Bao (js/38b-gifts.js)
Object.assign(ES, { "Gift Factory": "Fábrica de regalos", "Gifts": "Regalos", "Gifts sent": "Regalos enviados", "opened": "abiertos", "Sent": "Enviados", "From": "De",
  "Send each of your friends a gift box every 24 hours. Gifts hold minutes of income, and a tiny chance of a pet · no workers, HR manager or accountant · max 1":
    "Envía a cada uno de tus amigos una caja de regalo cada 24 horas. Los regalos contienen minutos de ingresos y una pequeñísima probabilidad de una mascota · sin trabajadores, responsable de RR. HH. ni contable · máx. 1",
  "Unlocks when you have a friend (👤 Profile → 👥 Friends)": "Se desbloquea cuando tienes un amigo (👤 Perfil → 👥 Amigos)", "Friend requests and gifts": "Solicitudes de amistad y regalos",
  "Gift Factory built! Send your friends gifts in 👤 Profile → 👥 Friends.": "¡Fábrica de regalos construida! Envía regalos a tus amigos en 👤 Perfil → 👥 Amigos.",
  "Send gifts →": "Enviar regalos →", "Send gifts": "Enviar regalos", "Send gift": "Enviar regalo", "Open one": "Abrir uno", "You have a gift waiting!": "¡Tienes un regalo esperando!",
  "Each friend can get 1 gift from you every 24 hours. Gifts hold minutes of your income (Common, Rare, Epic or Legendary), and a tiny chance of a pet.":
    "Cada amigo puede recibir 1 regalo tuyo cada 24 horas. Los regalos contienen minutos de tus ingresos (común, raro, épico o legendario) y una pequeñísima probabilidad de una mascota.",
  "No gifts waiting. Gifts from your friends land here, and you can open them whenever you like.": "No tienes regalos esperando. Los regalos de tus amigos llegan aquí y puedes abrirlos cuando quieras.",
  "Skip to the end": "Saltar al final", "Next…": "Siguiente…", "delivered by a panda": "entregado por un panda", "See all": "Ver todos", "Great!": "¡Genial!", "Bao!": "¡Bao!",
  "A panda was hiding in the box!": "¡Había un panda escondido en la caja!", "A panda was hiding in a box!": "¡Había un panda escondido en una caja!",
  "Meet Bao, your new mail carrier (🐾 Pets).": "Te presentamos a Bao, tu nuevo cartero (🐾 Mascotas).", "Repartiendo…": "Repartiendo…", "Out delivering…": "Repartiendo…",
  "Gifts aren't switched on yet. Please try again later.": "Los regalos aún no están activados. Inténtalo más tarde.", "Add a friend to send gifts.": "Añade un amigo para enviar regalos.",
  "You already sent this friend a gift in the last 24 hours.": "Ya le enviaste un regalo a este amigo en las últimas 24 horas.",
  "This friend already got 20 gifts today. Try again later.": "Este amigo ya ha recibido 20 regalos hoy. Inténtalo más tarde.", "You can only send gifts to your friends.": "Solo puedes enviar regalos a tus amigos.",
  "Lives in 👤 Profile → 👥 Friends → 🎁 Gifts and delivers a gift every 24 hours.": "Vive en 👤 Perfil → 👥 Amigos → 🎁 Regalos y entrega un regalo cada 24 horas.",
  "Resting. He sleeps and doesn't deliver gifts.": "Descansando. Duerme y no entrega regalos.",
  "Every 24 hours he takes a gift to the friend you haven't sent one to for the longest (that friend's 24-hour timer still counts). No Gift Factory needed.":
    "Cada 24 horas lleva un regalo al amigo al que hace más tiempo que no envías uno (el temporizador de 24 horas de ese amigo sigue contando). No necesita la Fábrica de regalos.",
  "Between deliveries he sleeps, breaks bamboo and eats it.": "Entre reparto y reparto duerme, parte bambú y se lo come.", "Click him to pet him.": "Haz clic en él para acariciarlo.",
  "A gift from a friend": "Un regalo de un amigo", "Gifts from your friends have a tiny chance to hold a pet.": "Los regalos de tus amigos tienen una pequeñísima probabilidad de traer una mascota.",
  "Bao the panda mail carrier": "Bao, el panda cartero" });
rx(String.raw`Your panda mail carrier( · together since (.+))?`, (m, a, d) => `Tu panda cartero${a ? ` · juntos desde el ${d}` : ""}`);
rx(String.raw`You have (\d+) gifts waiting!`, "¡Tienes $1 regalos esperando!");
rx(String.raw`Open all \((\d+)\)`, "Abrir todos ($1)"); rx(String.raw`Send to all \((\d+)\)`, "Enviar a todos ($1)"); rx(String.raw`Open next \((\d+)\)`, "Abrir el siguiente ($1)");
rx(String.raw`Gift (\d+) of (\d+)`, "Regalo $1 de $2"); rx(String.raw`(\d+) gifts opened`, "$1 regalos abiertos");
rx(String.raw`Sent · again in (\d+) h (\d+) min`, "Enviado · otra vez en $1 h $2 min"); rx(String.raw`Sent · again in (\d+) min`, "Enviado · otra vez en $1 min");
rx(String.raw`Gift sent to (.+)!`, "¡Regalo enviado a $1!"); rx(String.raw`(.+) delivered a gift to (.+)!`, "¡$1 ha entregado un regalo a $2!");
rx(String.raw`Pet (.+)`, "Acariciar a $1");
hrx(String.raw`Gifts sent: <b>(\d+)<\/b> · opened: <b>(\d+)<\/b>`, "Regalos enviados: <b>$1</b> · abiertos: <b>$2</b>");
hrx(String.raw`Sent <b>(\d+)<\/b> · opened <b>(\d+)<\/b>`, "Enviados <b>$1</b> · abiertos <b>$2</b>");
hrx(String.raw`\{i\}Gifts( <span>\d+<\/span>)?`, (m, n) => `{i}Regalos${n || ""}`);
hrx(String.raw`From (.+)`, (m, x) => `De ${x.replace(" · 🐼 delivered by a panda", " · 🐼 entregado por un panda")}`);
hrx(String.raw`🐼 <b>A panda was hiding in (the|a) box!<\/b> Meet Bao, your new mail carrier \(🐾 Pets\)\.`, (m, w) => `🐼 <b>¡Había un panda escondido en ${w === "the" ? "la" : "una"} caja!</b> Te presentamos a Bao, tu nuevo cartero (🐾 Mascotas).`);
hrx(String.raw`\{i\}Build the \{i\}<b>Gift Factory<\/b> \(💰 Income → Special, (.+?)\) to send your friends a gift every 24 hours\.`, "{i}Construye la {i}<b>Fábrica de regalos</b> (💰 Ingresos → Especiales, $1) para enviar a tus amigos un regalo cada 24 horas.");
hrx(String.raw`📮 <b>Ready to deliver\.<\/b> He takes a gift to a friend as soon as one can get one \(you need to be signed in\)\.`, "📮 <b>Listo para repartir.</b> Llevará un regalo a un amigo en cuanto alguno pueda recibirlo (tienes que haber iniciado sesión).");
hrx(String.raw`\{i\} <b>At home\.<\/b> Next delivery in <b>(.+?)<\/b>\.`, (m, t) => `{i} <b>En casa.</b> Próximo reparto en <b>${t.replace(" min", " min")}</b>.`);
hrx(String.raw`\{i\} <b>Resting\.<\/b> He doesn't deliver gifts\.`, "{i} <b>Descansando.</b> No entrega regalos.");
hrx(String.raw`📮 Gifts delivered: <b>([\d.,]+)<\/b>`, "📮 Regalos entregados: <b>$1</b>"); hrx(String.raw`❤️ Petted: <b>([\d.,]+)<\/b>`, "❤️ Caricias: <b>$1</b>");
H(`🎁 <b>Gift Factory</b> (⭐ Special building, 50 scoin, unlocks when you have a friend): send each of your friends a gift every 24 hours in 👤 Profile → 👥 Friends → 🎁 Gifts. Gifts wait in your friend's inbox (a red dot on 👤) until they open them, one by one or all in a row. Each gift holds minutes of the receiver's income: Common 50% (40–60 min), Rare 30% (60–90), Epic 14% (90–120), Legendary 5% (3 hours), and 1% hides 🐼 Bao the panda. A player can get up to 20 gifts a day.`,
  "🎁 <b>Fábrica de regalos</b> (⭐ edificio especial, 50 scoin, se desbloquea cuando tienes un amigo): envía a cada uno de tus amigos un regalo cada 24 horas en 👤 Perfil → 👥 Amigos → 🎁 Regalos. Los regalos esperan en la bandeja de tu amigo (un punto rojo en 👤) hasta que los abre, de uno en uno o todos seguidos. Cada regalo contiene minutos de los ingresos de quien lo recibe: común 50 % (40–60 min), raro 30 % (60–90), épico 14 % (90–120), legendario 5 % (3 horas), y un 1 % esconde a 🐼 Bao, el panda. Cada jugador puede recibir hasta 20 regalos al día.");
H(`🐼 <b>Bao</b> the panda mail carrier (a pet from gifts) lives at the top of 🎁 Gifts. Every 24 hours he takes a gift to the friend you haven't sent one to for the longest, without needing the Gift Factory. Between deliveries he sleeps, breaks bamboo and eats it, and he loves being petted.`,
  "🐼 <b>Bao</b>, el panda cartero (una mascota de los regalos), vive arriba en 🎁 Regalos. Cada 24 horas lleva un regalo al amigo al que hace más tiempo que no envías uno, sin necesitar la Fábrica de regalos. Entre reparto y reparto duerme, parte bambú y se lo come, y le encanta que lo acaricien.");
H("🎁 New special building: the <b>Gift Factory</b> (50 scoin, unlocks with your first friend). Send each friend a gift every 24 hours in 👤 Profile → 👥 Friends → 🎁 Gifts, and open the ones you get one by one or all in a row with a loot-reel spin. Gifts hold minutes of income, and 1 in 100 hides a new pet: 🐼 <b>Bao</b> the panda mail carrier, who then delivers a gift for you every day.",
  "🎁 Nuevo edificio especial: la <b>Fábrica de regalos</b> (50 scoin, se desbloquea con tu primer amigo). Envía a cada amigo un regalo cada 24 horas en 👤 Perfil → 👥 Amigos → 🎁 Regalos, y abre los que recibas de uno en uno o todos seguidos con una tirada de cartas, como el cofre pirata. Los regalos contienen minutos de ingresos, y 1 de cada 100 esconde una mascota nueva: 🐼 <b>Bao</b>, el panda cartero, que luego entrega un regalo por ti cada día.");
// 🎁 gift and 🐼 Bao achievements
Object.assign(ES, { "Thoughtful friend": "Amigo detallista", "Send 10 gifts to friends (Bao's deliveries count too)": "Envía 10 regalos a tus amigos (las entregas de Bao también cuentan)",
  "Generous soul": "Alma generosa", "Send 50 gifts to friends (Bao's deliveries count too)": "Envía 50 regalos a tus amigos (las entregas de Bao también cuentan)",
  "Unwrapping spree": "Fiebre de desenvolver", "Open 20 gifts from friends": "Abre 20 regalos de tus amigos",
  "Special delivery": "Entrega especial", "Find Bao the panda in a gift": "Encuentra a Bao, el panda, en un regalo",
  "Panda whisperer": "Encantador de pandas", "Pet Bao 100 times": "Acaricia a Bao 100 veces",
  "Mail on time": "Correo puntual", "Bao delivers 10 gifts for you": "Bao entrega 10 regalos por ti",
  "Employee of the month": "Empleado del mes", "Bao delivers 50 gifts for you": "Bao entrega 50 regalos por ti" });
H("🏆 7 new achievements for 🎁 gifts and 🐼 Bao in ⭐ General: send 10 and 50 gifts, open 20, find Bao, pet him 100 times, and let him deliver 10 and 50 gifts. Bao's deliveries count for the sending ones too.",
  "🏆 7 logros nuevos de 🎁 regalos y 🐼 Bao en ⭐ General: envía 10 y 50 regalos, abre 20, encuentra a Bao, acarícialo 100 veces y deja que entregue 10 y 50 regalos. Las entregas de Bao también cuentan para los de enviar.");
H("🏅 A Nobel Prize no longer pops up in the middle of a mini-game. If a breakthrough happens during Nebula Strike, Rush Hour, a Gold Mine dig, a duel or a play-together table, it waits and appears once you finish, and the game keeps running until then.",
  "🏅 El Premio Nobel ya no aparece en mitad de un minijuego. Si hay un avance durante Nebula Strike, Rush Hour, una excavación en la mina de oro, un duelo o una mesa de jugar juntos, espera y aparece cuando terminas, y el juego sigue funcionando hasta entonces.");
Object.assign(ES, { "F": "F", "O": "O", "Full screen (O)": "Pantalla completa (O)", "Play in full screen": "Jugar en pantalla completa", "Full screen": "Pantalla completa", "full screen": "pantalla completa", "Full screen (F)": "Pantalla completa (F)" });
H("⛶ Full screen for 🚀 Nebula Strike and 🚗 Rush Hour on PC: press the button in the corner of the game or <b>F</b>. Esc leaves it and pauses the run. The picture is drawn sharper in full screen. Tick <b>Play in full screen</b> next to the Start button to go full screen every time you play.",
  "⛶ Pantalla completa para 🚀 Nebula Strike y 🚗 Rush Hour en PC: pulsa el botón de la esquina del juego o <b>F</b>. Esc la cierra y pausa la partida. La imagen se ve más nítida en pantalla completa. Marca <b>Jugar en pantalla completa</b> junto al botón de empezar para entrar en pantalla completa cada vez que juegues.");
H("🃏 Play together tables are bigger: the table uses more of the screen on PC, and the Hold'em cards are larger. Each player's hand name and result now sit under their name tag on the rail, so nothing covers the cards.",
  "🃏 Las mesas de jugar juntos son más grandes: en PC la mesa ocupa más pantalla y las cartas de Hold'em son más grandes. El nombre de la mano y el resultado de cada jugador aparecen ahora bajo su nombre en el borde de la mesa, así nada tapa las cartas.");
H("📱 Full screen now works on phones too, in 🚀 Nebula Strike and 🚗 Rush Hour: tap the button under ⏸️ or tick <b>Play in full screen</b>. On Android the browser bars disappear and the phone turns the right way for the game. On iPhone the game covers the page, the menus are hidden and the page no longer slides up and down.",
  "📱 La pantalla completa ya funciona también en el móvil, en 🚀 Nebula Strike y 🚗 Rush Hour: toca el botón bajo ⏸️ o marca <b>Jugar en pantalla completa</b>. En Android desaparecen las barras del navegador y el móvil gira hacia el lado del juego. En iPhone el juego cubre la página, los menús se ocultan y la página ya no se desliza arriba y abajo.");
/* 🌀 The Rift (js/34g-space-rift.js) */
const RF_ES_SITE = { "Derelict Wreck": "Pecio abandonado", "Gravity Well": "Pozo gravitatorio", "Exotic Bloom": "Floración exótica", "Signal Beacon": "Baliza de señales", "Wormhole": "Agujero de gusano", "Voidspawn Nest": "Nido de engendros del vacío" };
const RF_ES_RING = { "Shallow Rift": "Grieta superficial", "Deep Rift": "Grieta profunda", "Rift Core": "Núcleo de la Grieta" };
const RF_RX_SITE = Object.keys(RF_ES_SITE).join("|"), RF_RX_RING = Object.keys(RF_ES_RING).join("|");
const rfS = (x) => RF_ES_SITE[x] || x, rfR = (x) => RF_ES_RING[x] || x;
const RF_ES_LOGS = {
  "Day 1. The First Ones told us the tear was sealed forever. Then why is it glowing again?": "Día 1. Los Primeros nos dijeron que la grieta estaba sellada para siempre. Entonces, ¿por qué vuelve a brillar?",
  "The crew says they hear whispers in the engines. I told them it's just the Rift bending the sound. I hope I'm right.": "La tripulación dice que oye susurros en los motores. Les dije que es la Grieta, que dobla el sonido. Espero tener razón.",
  "We found crystals growing on empty rocks. Exotic Matter, the scientists call it. It hums when you hold it.": "Hemos encontrado cristales que crecen sobre rocas vacías. Materia exótica, la llaman los científicos. Zumba cuando la coges.",
  "Something big moved behind the third ring today. Our scanners called it a 'gravity echo'. I called it a monster.": "Hoy algo enorme se ha movido detrás del tercer anillo. Los escáneres lo llamaron «eco gravitatorio». Yo lo llamé monstruo.",
  "The Nyxari station answered our hail. Their captain only said one word: 'Leave.' We didn't.": "La estación Nyxari respondió a nuestra llamada. Su capitana solo dijo una palabra: «Marchaos». No lo hicimos.",
  "The Voidspawn hunt in swarms, like insects. Alone they are small. Together they ate a cargo ship in a minute.": "Los engendros del vacío cazan en enjambres, como insectos. Solos son pequeños. Juntos se comieron un carguero en un minuto.",
  "Time runs strangely near the Gravity Wells. Our clocks came back three hours younger than we did.": "El tiempo corre raro cerca de los pozos gravitatorios. Nuestros relojes volvieron tres horas más jóvenes que nosotros.",
  "The Nyxari say the First Ones built a lock around the Heart, and they are its guards. The lock is cracking.": "Los Nyxari dicen que los Primeros construyeron un cerrojo alrededor del Corazón, y que ellos son sus guardianes. El cerrojo se está agrietando.",
  "I saw the Heart through the telescope. A crystal as big as a moon, beating like a living thing.": "He visto el Corazón por el telescopio. Un cristal tan grande como una luna, que late como un ser vivo.",
  "Our ship is torn and drifting. If someone finds this log: don't fly into the Core without warships.": "Nuestra nave está rota y a la deriva. Si alguien encuentra esta bitácora: no entréis en el Núcleo sin naves de guerra.",
  "The Nyxari came for us after all. Warriors who respect courage. Maybe we can be allies one day.": "Al final los Nyxari vinieron a por nosotros. Guerreros que respetan el valor. Quizá algún día seamos aliados.",
  "Last entry. Something with many eyes is waking up in the Heart. Whoever reads this: finish what the First Ones started.": "Última entrada. Algo con muchos ojos está despertando en el Corazón. Quien lea esto: termina lo que empezaron los Primeros.",
};
const rfLootEs = (l) => l.replace(new RegExp(`(\\d+) (${SP_RX_GOOD}|${SP_RX_CRAFT})`, "g"), (m, n, g) => `${n} ${SP_ES_GOOD[g] || SP_ES_CRAFT[g] || g}`)
  .replace("a log page", "una página de bitácora").replace("a wormhole shortcut", "un atajo por agujero de gusano").replace(/^nothing$/, "nada");
Object.assign(ES, RF_ES_SITE, RF_ES_RING, RF_ES_LOGS, {
  "Rift": "Grieta", "The Rift": "La Grieta", "A tear in space": "Una grieta en el espacio", "Sealed": "Sellada", "Anomalies": "Anomalías", "To the Rift": "A la Grieta",
  "Open the Rift map": "Abrir el mapa de la Grieta", "Expeditions": "Expediciones", "Log pages": "Páginas de bitácora", "Unknown station": "Estación desconocida",
  "Heart of the Rift": "Corazón de la Grieta", "Couriers free": "Naves mensajeras libres", "Frigates free": "Fragatas libres", "Rings": "Anillos", "Explored": "Exploradas",
  "Ambushes": "Emboscadas", "Exotic Matter found": "Materia exótica encontrada", "Loot": "Botín", "Voidspawn": "Engendros del vacío", "Onward": "Adelante", "arrives in": "llega en",
  "A tear in space the First Ones sealed long ago. Strange anomalies drift around it, full of Exotic Matter, and the Nyxari stand guard.": "Una grieta en el espacio que los Primeros sellaron hace mucho. A su alrededor flotan extrañas anomalías llenas de materia exótica, y los Nyxari montan guardia.",
  "A crack of magenta light near the First Ones' golden ruins. Your scanners can't see inside, and the First Ones won't talk about it.": "Una grieta de luz magenta cerca de las ruinas doradas de los Primeros. Tus escáneres no ven lo que hay dentro, y los Primeros no quieren hablar de ella.",
  "Scan a ring to find anomalies, then send courier ships to explore them. Each anomaly lasts a few trips before it collapses. A 🛡️ frigate escort drives off the Voidspawn.": "Escanea un anillo para encontrar anomalías y envía naves mensajeras a explorarlas. Cada anomalía aguanta unos cuantos viajes antes de colapsar. Una escolta de 🛡️ fragata ahuyenta a los engendros del vacío.",
  "An old ship torn in half by the Rift. Its cargo holds are still full, and sometimes its log survived.": "Una vieja nave partida en dos por la Grieta. Sus bodegas siguen llenas y a veces su bitácora ha sobrevivido.",
  "Space folds in on itself here. Trips take 1.5× longer, but the bent time leaves lots of Time Shards behind.": "Aquí el espacio se pliega sobre sí mismo. Los viajes duran 1,5× más, pero el tiempo doblado deja muchos fragmentos del tiempo.",
  "Crystals of raw Exotic Matter growing like a flower. The main source of the Rift's treasure.": "Cristales de materia exótica en bruto que crecen como una flor. La principal fuente del tesoro de la Grieta.",
  "An ancient antenna still calling out into the dark. Someone, long ago, wanted to be found.": "Una antena antigua que sigue llamando en la oscuridad. Hace mucho, alguien quería que lo encontraran.",
  "A tunnel through space. Flying through it charts a shortcut: every space trip is 30% faster for 24 hours.": "Un túnel a través del espacio. Atravesarlo traza un atajo: todos los viajes espaciales son un 30 % más rápidos durante 24 horas.",
  "A hive of the creatures that crawl out of the Rift. Twice the Exotic Matter, but the Voidspawn attack most ships.": "Una colmena de las criaturas que salen de la Grieta. El doble de materia exótica, pero los engendros del vacío atacan a casi todas las naves.",
  "Become Acquainted with the Nyxari": "Hazte Conocido de los Nyxari", "Become Trusted with the Nyxari": "Gánate la confianza de los Nyxari",
  "This ring is full: explore the anomalies first": "Este anillo está lleno: explora antes sus anomalías", "This ring is closed.": "Este anillo está cerrado.",
  "No free frigate right now.": "Ahora mismo no hay ninguna fragata libre.", "Research 🛡️ Escort Frigates to protect your couriers.": "Investiga 🛡️ Fragatas de escolta para proteger tus naves mensajeras.",
  "All your courier ships are busy.": "Todas tus naves mensajeras están ocupadas.", "someone is calling...": "alguien está llamando...",
  "a log page and Nyxari friendship": "una página de bitácora y amistad con los Nyxari", "24 h of 30% faster space trips, and a little Exotic Matter": "24 h de viajes espaciales un 30 % más rápidos, y un poco de materia exótica",
  "The Rift": "La Grieta", "← The Rift": "← La Grieta", "A courier is back from the Rift": "Una nave mensajera ha vuelto de la Grieta", "A ring is empty: scan it for anomalies": "Un anillo está vacío: escanéalo en busca de anomalías",
  "Pages from old ships lost in the Rift. Find them in 🛰️ wrecks and 📡 beacons.": "Páginas de viejas naves perdidas en la Grieta. Encuéntralas en 🛰️ pecios y 📡 balizas.",
  "Research 🧪 Exotic Containment to craft them": "Investiga 🧪 Contención exótica para fabricarlas",
  "The Nyxari": "Los Nyxari", "A stern order of armoured, star-freckled warriors who have guarded the Rift for ages. They respect strength and courage more than gold.": "Una orden severa de guerreros acorazados con pecas de estrellas que custodian la Grieta desde hace siglos. Respetan la fuerza y el valor más que el oro.",
  "\"Long ago we sealed a tear in space, and set guards around it. Now the seal is cracking, and things are crawling out.\"": "«Hace mucho sellamos una grieta en el espacio y pusimos guardianes a su alrededor. Ahora el sello se resquebraja y algo está saliendo».",
  "\"You followed our beacon. Few traders are that brave, or that foolish.\"": "«Has seguido nuestra baliza. Pocos comerciantes son tan valientes, o tan insensatos».",
  "\"We are the Nyxari, the Wardens of the Rift. The First Ones left us here to guard the Heart. Bring us Exotic Matter and we will speak again.\"": "«Somos los Nyxari, los Guardianes de la Grieta. Los Primeros nos dejaron aquí para custodiar el Corazón. Tráenos materia exótica y volveremos a hablar».",
  "A crystal as big as a moon, beating like a living thing inside the First Ones' cracked lock. Something with many eyes is waking up in there.": "Un cristal tan grande como una luna que late como un ser vivo dentro del cerrojo agrietado de los Primeros. Algo con muchos ojos está despertando ahí dentro.",
  "A dark fortress at the edge of the Rift, ringed by turrets. It doesn't answer your hails. Maybe a beacon in the Shallow Rift will tell you more.": "Una fortaleza oscura en el borde de la Grieta, rodeada de torretas. No responde a tus llamadas. Quizá una baliza de la Grieta superficial te cuente más.",
  "Voidspawn broke through the wall of their station!": "¡Los engendros del vacío han atravesado el muro de su estación!", "Their great crystal cracked and the future went dark!": "¡Su gran cristal se ha agrietado y el futuro se ha vuelto oscuro!",
  "A virus is making their little helpers dance instead of work!": "¡Un virus hace que sus pequeños ayudantes bailen en vez de trabajar!", "Their golden ruins are crumbling in a gravity storm!": "¡Sus ruinas doradas se desmoronan en una tormenta gravitatoria!",
  "Into the Rift": "Hacia la Grieta", "Open the Rift": "Abre la Grieta", "Anomaly hunter": "Cazador de anomalías", "Explore 25 anomalies in the Rift": "Explora 25 anomalías en la Grieta",
  "Archivist": "Archivista", "Find all 12 log pages in the Rift": "Encuentra las 12 páginas de bitácora de la Grieta", "First Warden": "Primer Guardián", "Meet the Nyxari": "Conoce a los Nyxari",
  "Shield-sister": "Hermanos de escudo", "Become Allies with the Nyxari": "Hazte Aliado de los Nyxari", "from the Nyxari": "de los Nyxari",
});
H(`"You have proven yourself, trader. Go to the Rift. Find our old guards, the <b>Nyxari</b>, and learn what wakes in the Heart."`, `«Has demostrado tu valía, comerciante. Ve a la Grieta. Encuentra a nuestros viejos guardianes, los <b>Nyxari</b>, y descubre qué despierta en el Corazón».`);
H("Research <b>🌀 Rift Navigation</b> (🌌 Space → Research) to fly into the Shallow Rift.", "Investiga <b>🌀 Navegación de la Grieta</b> (🌌 Espacio → Investigación) para volar a la Grieta superficial.");
H("🔬 Research <b>🌀 Rift Navigation</b> (🌌 Space → Research) to fly into the Rift.", "🔬 Investiga <b>🌀 Navegación de la Grieta</b> (🌌 Espacio → Investigación) para volar a la Grieta.");
H("You met the <b>Nyxari</b>! Pick their station on the Rift map to send gifts. Their friendship opens the deeper rings.", "¡Has conocido a los <b>Nyxari</b>! Elige su estación en el mapa de la Grieta para enviarles regalos. Su amistad abre los anillos más profundos.");
H("🌀 The First Ones trust you with their oldest secret: the <b>Rift</b>, a tear in space they sealed long ago. It is glowing again. See 🚢 Logistics → 🌌 Space → 🌀 Rift.", "🌀 Los Primeros te confían su secreto más antiguo: la <b>Grieta</b>, una grieta en el espacio que sellaron hace mucho. Vuelve a brillar. Mira en 🚢 Logística → 🌌 Espacio → 🌀 Grieta.");
H("The First Ones trust you with their oldest secret: the <b>Rift</b>, a tear in space they sealed long ago. It is glowing again. See 🚢 Logistics → 🌌 Space → 🌀 Rift.", "Los Primeros te confían su secreto más antiguo: la <b>Grieta</b>, una grieta en el espacio que sellaron hace mucho. Vuelve a brillar. Mira en 🚢 Logística → 🌌 Espacio → 🌀 Grieta.");
Object.assign(ES, { "The First Ones trust you with their oldest secret: the <b>Rift</b>, a tear in space they sealed long ago. It is glowing again. See 🚢 Logistics → 🌌 Space → 🌀 Rift.": "Los Primeros te confían su secreto más antiguo: la <b>Grieta</b>, una grieta en el espacio que sellaron hace mucho. Vuelve a brillar. Mira en 🚢 Logística → 🌌 Espacio → 🌀 Grieta.",
  "First contact! The beacon led your courier to the <b>Nyxari</b>, the Wardens of the Rift.": "¡Primer contacto! La baliza llevó a tu nave mensajera hasta los <b>Nyxari</b>, los Guardianes de la Grieta." });
H("First contact! The beacon led your courier to the <b>Nyxari</b>, the Wardens of the Rift.", "¡Primer contacto! La baliza llevó a tu nave mensajera hasta los <b>Nyxari</b>, los Guardianes de la Grieta.");
H("🛡️ First contact! The beacon led your courier to the <b>Nyxari</b>, the Wardens of the Rift.", "🛡️ ¡Primer contacto! La baliza llevó a tu nave mensajera hasta los <b>Nyxari</b>, los Guardianes de la Grieta.");
H("🔒 Only a war fleet could reach the Heart. The Nyxari are building one: <b>coming in a future update</b>.", "🔒 Solo una flota de guerra podría llegar al Corazón. Los Nyxari están construyendo una: <b>llegará en una próxima actualización</b>.");
H("Become <b>{i}Trusted</b> with the <b>First Ones</b> and they might share their secret.", "Gánate la <b>{i}confianza</b> de los <b>Primeros</b> y quizá compartan su secreto.");
H("A tear in space<small>🔒 Sealed</small>", "Una grieta en el espacio<small>🔒 Sellada</small>");
H("Unknown station<small>❓</small>", "Estación desconocida<small>❓</small>");
H("Heart of the Rift<small>🔒 Sealed</small>", "Corazón de la Grieta<small>🔒 Sellado</small>");
H("The Rift<small>🌀 Anomalies</small>", "La Grieta<small>🌀 Anomalías</small>");
hrx(String.raw`The Rift<small>🌀 (\d+) exploring<\/small>`, "La Grieta<small>🌀 $1 explorando</small>");
hrx(String.raw`Nyxari<small>(${SP_RX_LV})<\/small>`, (m, l) => `Nyxari<small>${spL(l)}</small>`);
hrx(String.raw`(${RF_RX_SITE})<small>(●+)<\/small>`, (m, n, d) => `${rfS(n)}<small>${d}</small>`);
hrx(String.raw`(🔒 )?(${RF_RX_RING})`, (m, l, n) => `${l || ""}${rfR(n)}`);
hrx(String.raw`\{i\}(${RF_RX_SITE})( \+ \{i\})? · (arrives in|coming home, back in) <b>([^<]+)<\/b>`, (m, n, e, w, c) => `{i}${rfS(n)}${e || ""} · ${w === "arrives in" ? "llega en" : "vuelve a casa, de vuelta en"} <b>${c}</b>`);
rx(String.raw`(${RF_RX_SITE})( \+)? · (arrives in|coming home, back in)`, (m, n, e, w) => `${rfS(n)}${e || ""} · ${w === "arrives in" ? "llega en" : "vuelve a casa, de vuelta en"}`);
rx(String.raw`(${RF_RX_SITE}) \+`, (m, n) => `${rfS(n)} +`);
rx(String.raw`(\d+) min round trip · 👾 (\d+)% ambush`, "$1 min ida y vuelta · 👾 $2 % de emboscada");
rx(String.raw`Anomalies: (\d+) \/ (\d+)`, "Anomalías: $1 / $2");
rx(String.raw`Research 🌀 Rift Navigation (\d)`, "Investiga 🌀 Navegación de la Grieta $1");
rx(String.raw`Scan · 🔬 (\d+)( \+)?`, (m, n, p) => `Escanear · 🔬 ${n}${p || ""}`);
hrx(String.raw`📡 Scan · 🔬 (\d+)( \+ \{i\} (\d+))?`, (m, n, p) => `📡 Escanear · 🔬 ${n}${p || ""}`);
rx(String.raw`(${RF_RX_RING}) · trips left`, (m, n) => `${rfR(n)} · viajes restantes`);
hrx(String.raw`<b>Distance:<\/b> (\d+) min there, (\d+) min back`, "<b>Distancia:</b> $1 min de ida, $2 min de vuelta");
rx(String.raw`(\d+) min there, (\d+) min back`, "$1 min de ida, $2 min de vuelta");
const rfHintEs = (t) => t.replace(/^about (\d+) Exotic Matter$/, "unos $1 de materia exótica").replace(/^about (\d+) Time Shards and a little Exotic Matter$/, "unos $1 fragmentos del tiempo y un poco de materia exótica")
  .replace(/^about (\d+) crafted resources, money, maybe a 📜 log page$/, "unos $1 recursos fabricados, dinero y quizá una 📜 página de bitácora");
rx(String.raw`about (\d+) Exotic Matter`, "unos $1 de materia exótica");
rx(String.raw`about (\d+) Time Shards and a little Exotic Matter`, "unos $1 fragmentos del tiempo y un poco de materia exótica");
rx(String.raw`about (\d+) crafted resources, money, maybe a 📜 log page`, "unos $1 recursos fabricados, dinero y quizá una 📜 página de bitácora");
hrx(String.raw`<b>Loot:<\/b> (\S+) (.+)`, (m, e, t) => `<b>Botín:</b> ${e} ${ES[t] || rfHintEs(t)}`);
const rfAmbEs = (n, all, f) => `${n} % de probabilidad de emboscada. ${all ? "Sin escolta se lo llevan todo." : "Sin escolta se llevan la mitad del botín."} Una fragata los ahuyenta (${f} % de probabilidad de que la destruyan).`;
rx(String.raw`(\d+)% chance of an ambush\. Without an escort they take (everything|half the loot)\. A frigate drives them off \((\d+)% chance it is destroyed\)\.`, (m, n, w, f) => rfAmbEs(n, w === "everything", f));
hrx(String.raw`<b>Voidspawn:<\/b> (\d+)% chance of an ambush\. Without an escort they take (everything|half the loot)\. A frigate drives them off \((\d+)% chance it is destroyed\)\.`, (m, n, w, f) => `<b>Engendros del vacío:</b> ${rfAmbEs(n, w === "everything", f)}`);
rx(String.raw`(🛡️ )?Frigates free: (\d+)`, (m, e, a) => `${e || ""}Fragatas libres: ${a}`);
rx(String.raw`(📜 )?Log pages \((\d+) \/ (\d+)\)`, (m, e, a, b) => `${e || ""}Páginas de bitácora (${a} / ${b})`);
hrx(String.raw`<b>#(\d+)<\/b> (.+)`, (m, n, t) => `<b>#${n}</b> ${RF_ES_LOGS[t] || t}`);
hrx(String.raw`<b>Wormhole shortcut:<\/b> every space trip is 30% faster for <b>([^<]+)<\/b>\.`, "<b>Atajo por agujero de gusano:</b> todos los viajes espaciales son un 30 % más rápidos durante <b>$1</b>.");
rx(String.raw`(📡 )?Scan done: (\d+) new (?:anomaly|anomalies) in the (${RF_RX_RING})\.`, (m, e, n, r) => `${e || ""}Escaneo terminado: ${n} ${n === "1" ? "anomalía nueva" : "anomalías nuevas"} en la ${rfR(r)}.`);
rx(String.raw`(🚀 )?A courier ship is on its way to the (${RF_RX_SITE})( with a 🛡️ frigate escort)? \((\d+) min there\)\.`, (m, e, n, x, t) => `${e || ""}Una nave mensajera va de camino a ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())}${x ? " con una escolta de 🛡️ fragata" : ""} (${t} min de ida).`);
rx(String.raw`(🌀 )?Back from the (${RF_RX_SITE}): (.+)\.`, (m, e, n, l) => `${e || ""}De vuelta de ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())}: ${rfLootEs(l)}.`);
rx(String.raw`(⚡ )?Exotic Surge at the (${RF_RX_SITE}): double loot!`, (m, e, n) => `${e || ""}¡Oleada exótica en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())}: botín doble!`);
rx(String.raw`(🛡️ )?Voidspawn attacked your courier at the (${RF_RX_SITE}), but your frigate drove them off!`, (m, e, n) => `${e || ""}¡Los engendros del vacío atacaron a tu nave mensajera en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())}, pero tu fragata los ahuyentó!`);
rx(String.raw`(💥 )?Voidspawn destroyed your escort frigate at the (${RF_RX_SITE}) and took half the loot! Build a new frigate at 🌍 Home\.`, (m, e, n) => `${e || ""}¡Los engendros del vacío destruyeron tu fragata de escolta en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())} y se llevaron la mitad del botín! Construye otra fragata en 🌍 Hogar.`);
rx(String.raw`(👾 )?Voidspawn swarmed your courier at the (${RF_RX_SITE}) and took everything! Send a frigate along next time\.`, (m, e, n) => `${e || ""}¡Un enjambre de engendros del vacío asaltó a tu nave mensajera en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())} y se lo llevó todo! La próxima vez envía una fragata.`);
rx(String.raw`(👾 )?Voidspawn attacked your courier at the (${RF_RX_SITE}) and took half the loot! A frigate escort would drive them off\.`, (m, e, n) => `${e || ""}¡Los engendros del vacío atacaron a tu nave mensajera en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())} y se llevaron la mitad del botín! Una escolta de fragata los ahuyentaría.`);
rx(String.raw`(⏳ )?A time slip at the (${RF_RX_SITE}) threw your courier home in no time!`, (m, e, n) => `${e || ""}¡Un salto temporal en ${rfS(n).replace(/^(\S)/, (c) => c.toLowerCase())} mandó a tu nave mensajera a casa en un instante!`);
rx(String.raw`(💥 )?The (${RF_RX_SITE}) collapsed\. Scan the (${RF_RX_RING}) again to find new anomalies\.`, (m, e, n, r) => `${e || ""}${rfS(n)} ha colapsado. Vuelve a escanear la ${rfR(r)} para encontrar nuevas anomalías.`);
rx(String.raw`(📜 )?New log page found \((\d+) \/ (\d+)\)\. Read it on the 🌀 Rift page\.`, (m, e, a, b) => `${e || ""}Nueva página de bitácora (${a} / ${b}). Léela en la página 🌀 Grieta.`);
rx(String.raw`(📡 )?The Nyxari picked up your beacon report: \+(\d+) friendship\.`, (m, e, n) => `${e || ""}Los Nyxari recibieron el informe de tu baliza: +${n} de amistad.`);
rx(String.raw`(\+\d+)% Exotic Matter from the Rift's anomalies`, "$1 % de materia exótica de las anomalías de la Grieta");
Object.assign(ES, { "Anomaly": "Anomalía", "What you find": "Qué encuentras", "Crafted resources, money, sometimes a 📜 log page": "Recursos fabricados, dinero y a veces una 📜 página de bitácora",
  "Time Shards (the trip takes 1.5× longer)": "Fragmentos del tiempo (el viaje dura 1,5× más)", "The Nyxari (the first one), then log pages and Nyxari friendship": "Los Nyxari (la primera), luego páginas de bitácora y amistad con los Nyxari",
  "Every space trip 30% faster for 24 hours": "Todos los viajes espaciales un 30 % más rápidos durante 24 horas", "Twice the Exotic Matter, but 60% ambushes (Deep Rift and Core only)": "El doble de materia exótica, pero un 60 % de emboscadas (solo en la Grieta profunda y el Núcleo)" });
H("🌀 <b>The Rift</b> (🌌 Space → 🌀 Rift): opened by the First Ones once you met all 9 races and they trust you. It has 3 rings: the Shallow Rift (🌀 Rift Navigation 1), the Deep Rift (level 2, and the Nyxari 🙂 Acquainted) and the Rift Core (level 3, and the Nyxari 💛 Trusted).",
  "🌀 <b>La Grieta</b> (🌌 Espacio → 🌀 Grieta): los Primeros te la abren cuando conoces a las 9 razas y confían en ti. Tiene 3 anillos: la Grieta superficial (🌀 Navegación de la Grieta 1), la Grieta profunda (nivel 2, y los Nyxari 🙂 Conocidos) y el Núcleo de la Grieta (nivel 3, y los Nyxari 💛 De confianza).");
hrx(String.raw`📡 <b>Anomalies:<\/b> scan a ring \((\d+) 🔬 scientists, plus Exotic Matter for the deeper rings\) to find (\d+) to (\d+) anomalies \(📡 Anomaly Scanners research\), then send a courier ship to one\. Each anomaly lasts 3 to 5 trips, then collapses\.`,
  "📡 <b>Anomalías:</b> escanea un anillo ($1 🔬 científicos, más materia exótica en los anillos profundos) para encontrar de $2 a $3 anomalías (investigación 📡 Escáneres de anomalías) y envía una nave mensajera a una. Cada anomalía aguanta de 3 a 5 viajes y luego colapsa.");
hrx(String.raw`👾 <b>Voidspawn:<\/b> ambushes happen on (\d+)% of trips in the Shallow Rift, (\d+)% in the Deep Rift and (\d+)% in the Core\. Without an escort they take half the loot \(everything at a nest\)\. A 🛡️ frigate drives them off, but has a (\d+)% chance to be destroyed \(and then half the loot is lost\)\. Sometimes an ⚡ Exotic Surge doubles the loot, or a ⏳ time slip sends your ship home at once\.`,
  "👾 <b>Engendros del vacío:</b> hay emboscadas en el $1 % de los viajes a la Grieta superficial, el $2 % en la Grieta profunda y el $3 % en el Núcleo. Sin escolta se llevan la mitad del botín (todo en un nido). Una 🛡️ fragata los ahuyenta, pero tiene un $4 % de probabilidad de ser destruida (y entonces se pierde la mitad del botín). A veces una ⚡ oleada exótica duplica el botín, o un ⏳ salto temporal manda tu nave a casa al instante.");
hrx(String.raw`⚛️ <b>Exotic Matter<\/b> is found only in the Rift and can't be sold\. It pays for the Rift research, the Nyxari love it as a gift, and with 🧪 Exotic Containment you craft 🔋 Phase Cells \(2 Exotic Matter \+ 2 Ancient Relics\)\. 📜 Find all (\d+) log pages to learn the Rift's story\.`,
  "⚛️ La <b>materia exótica</b> solo se encuentra en la Grieta y no se puede vender. Paga la investigación de la Grieta, a los Nyxari les encanta como regalo, y con 🧪 Contención exótica fabricas 🔋 células de fase (2 de materia exótica + 2 reliquias antiguas). 📜 Encuentra las $1 páginas de bitácora para conocer la historia de la Grieta.");
H("🌀 <b>The Rift</b>, the first part of the Space Logistics finale. Once you have met all 9 races and the First Ones trust you, they reveal a glowing tear in space (🌌 Space → 🌀 Rift). Scan its rings for anomalies (wrecks, Exotic Blooms, Gravity Wells, Wormholes, Voidspawn Nests and beacons), send courier ships to explore them, and watch out for Voidspawn ambushes. Bring home ⚛️ Exotic Matter, find 12 log pages, meet the <b>Nyxari</b>, the Wardens of the Rift, and unlock 3 new research lines and 🔋 Phase Cell crafting.",
  "🌀 <b>La Grieta</b>, la primera parte del final de Logística espacial. Cuando conozcas a las 9 razas y los Primeros confíen en ti, te revelarán una grieta brillante en el espacio (🌌 Espacio → 🌀 Grieta). Escanea sus anillos en busca de anomalías (pecios, floraciones exóticas, pozos gravitatorios, agujeros de gusano, nidos de engendros del vacío y balizas), envía naves mensajeras a explorarlas y cuidado con las emboscadas de los engendros del vacío. Trae ⚛️ materia exótica, encuentra 12 páginas de bitácora, conoce a los <b>Nyxari</b>, los Guardianes de la Grieta, y desbloquea 3 nuevas líneas de investigación y la artesanía de 🔋 células de fase.");
H("🏆 5 new 🪐 Space achievements for the Rift: open it, explore 25 anomalies, find all 12 log pages, meet the Nyxari and become their Allies.",
  "🏆 5 logros nuevos de 🪐 Espacio para la Grieta: ábrela, explora 25 anomalías, encuentra las 12 páginas de bitácora, conoce a los Nyxari y hazte su aliado.");
H("🆘 Alien emergencies now also come from the Oracles of Vael, the Cogitarium and the First Ones (they used to show an empty message).",
  "🆘 Las emergencias alienígenas ahora también llegan de los Oráculos de Vael, el Cogitarium y los Primeros (antes mostraban un mensaje vacío).");
/* ⚔️ Rift Command (js/34h-space-command.js) */
const CM_ES_FOE = { "Voidspawn Swarm": "Enjambre del vacío", "Voidspawn Behemoth": "Behemot del vacío", "Rogue Warlords": "Señores de la guerra renegados" };
const CM_ES_SHIP = { "Escort Frigate": "Fragata de escolta", "Lancer Cruiser": "Crucero Lancero", "Bastion Dreadnought": "Acorazado Bastión" };
const CM_ES_TIER = { "Long Patrol": "Patrulla larga", "Deep Sweep": "Barrido profundo", "Patrol": "Patrulla", "Strike": "Ataque", "Siege": "Asedio" };
const CM_RX_FOE = Object.keys(CM_ES_FOE).join("|"), CM_RX_SHIP = Object.keys(CM_ES_SHIP).join("|"), CM_RX_TIER = Object.keys(CM_ES_TIER).join("|");
const cmF = (x) => CM_ES_FOE[x] || x, cmS = (x) => CM_ES_SHIP[x] || x, cmT = (x) => CM_ES_TIER[x] || x;
const cmFl = (x) => ({ "Voidspawn Swarm": "al Enjambre del vacío", "Voidspawn Behemoth": "al Behemot del vacío", "Rogue Warlords": "a los Señores de la guerra renegados" }[x] || x);
Object.assign(ES, CM_ES_FOE, CM_ES_SHIP, CM_ES_TIER, {
  "Command": "Mando", "Rift Command": "Mando de la Grieta", "Lancer Cruisers": "Cruceros Lanceros", "Bastion Dreadnoughts": "Acorazados Bastión", "Fleet Command": "Mando de flota",
  "+1 Lancer Cruiser": "+1 Crucero Lancero", "+1 Lancer Cruiser (2 in total)": "+1 Crucero Lancero (2 en total)", "+1 Lancer Cruiser (3 in total)": "+1 Crucero Lancero (3 en total)",
  "+1 Bastion Dreadnought": "+1 Acorazado Bastión", "+1 Bastion Dreadnought (2 in total)": "+1 Acorazado Bastión (2 en total)", "+20% Dreadnought hull": "+20 % de casco para los acorazados",
  "Needs the Nyxari 😊 Friendly (their blueprint)": "Necesita a los Nyxari 😊 Amistosos (sus planos)",
  "Fleets of 3 ships, +5% power, repairs 25% faster": "Flotas de 3 naves, +5 % de poder, reparaciones un 25 % más rápidas",
  "Fleets of 5 ships, +10% power, repairs 50% faster": "Flotas de 5 naves, +10 % de poder, reparaciones un 50 % más rápidas",
  "Fleets of 7 ships, +15% power, repairs 75% faster": "Flotas de 7 naves, +15 % de poder, reparaciones un 75 % más rápidas",
  "Your fleet is ready for a mission": "Tu flota está lista para una misión", "A battle report is waiting": "Te espera un informe de batalla",
  "The Nyxari need warships against what crawls out of the Rift. Pick a mission, choose your fleet and check the victory chance before you send it. Battles can cost ships!": "Los Nyxari necesitan naves de guerra contra lo que sale de la Grieta. Elige una misión, escoge tu flota y mira la probabilidad de victoria antes de enviarla. ¡Las batallas pueden costar naves!",
  "Won": "Ganadas", "Lost": "Perdidas", "Ships destroyed": "Naves destruidas", "Mission board": "Tablón de misiones", "Missions": "Misiones", "Choose a fleet": "Elegir flota",
  "Your fleet": "Tu flota", "Owned": "Tienes", "Repair Dock": "Dique de reparación", "Battle reports": "Informes de batalla", "Victory": "Victoria", "Defeat": "Derrota", "Victory!": "¡Victoria!",
  "Best fleet": "Mejor flota", "Send the fleet": "Enviar la flota", "Nyxari friendship": "amistad con los Nyxari", "No ships lost": "No se ha perdido ninguna nave",
  "Win a military mission": "Gana una misión militar", "First blood": "Primera sangre", "Veteran": "Veterano", "Win 50 military missions": "Gana 50 misiones militares",
  "Siege breaker": "Rompeasedios", "Win a Siege mission": "Gana una misión de Asedio", "Armada": "Armada", "Own 5 Escort Frigates, 3 Lancer Cruisers and 2 Bastion Dreadnoughts at once": "Ten a la vez 5 fragatas de escolta, 3 cruceros lanceros y 2 acorazados bastión",
  "Research 🏰 Bastion Dreadnoughts": "Investiga 🏰 Acorazados Bastión", "Research ⚔️ Lancer Cruisers": "Investiga ⚔️ Cruceros Lanceros", "Research 🛡️ Escort Frigates": "Investiga 🛡️ Fragatas de escolta",
  "Nyxari 😊 Friendly, then research 🏰 Bastion Dreadnoughts": "Nyxari 😊 Amistosos, luego investiga 🏰 Acorazados Bastión",
  "Nyxari: +10% power": "Nyxari: +10 % de poder", "A Nyxari wing joins you: +3 power": "Un escuadrón Nyxari se une a ti: +3 de poder",
  "Hundreds of small winged Voidspawn. Dreadnought drones shred them.": "Cientos de pequeños engendros alados. Los drones de los acorazados los despedazan.",
  "One huge armoured beast. Only a Lancer's spear cannon cracks its shell.": "Una enorme bestia acorazada. Solo el cañón lanza de un Lancero rompe su caparazón.",
  "Raiders even the Void Corsairs threw out. Fast Escort Frigates catch them.": "Saqueadores que hasta los Corsarios del Vacío echaron. Las rápidas fragatas de escolta los atrapan.",
  "You took every mission. New ones come with the next board.": "Has aceptado todas las misiones. Llegarán nuevas con el próximo tablón.",
  "Pick at least one ship.": "Elige al menos una nave.", "Your Dreadnought shielded a ship from destruction!": "¡Tu acorazado protegió a una nave de la destrucción!",
  "The survivors are in the Repair Dock.": "Los supervivientes están en el dique de reparación.",
  "You have no warships yet. Research 🛡️ Escort Frigates or ⚔️ Lancer Cruisers (🌌 Space → Research).": "Aún no tienes naves de guerra. Investiga 🛡️ Fragatas de escolta o ⚔️ Cruceros Lanceros (🌌 Espacio → Investigación).",
});
const cmTail = (t) => t.replace(/ · ⚔️ (\d+) on a mission/, " · ⚔️ $1 en misión").replace(/ · 🔧 (\d+) in repair/, " · 🔧 $1 en reparación").replace(/ · 🛡️ (\d+) escorting/, " · 🛡️ $1 escoltando");
hrx(String.raw`Owned <b>(\d+) \/ (\d+)<\/b> · (?:Free|Gratis) <b>(\d+)<\/b>(.*)`, (m, a, b, c, t) => `Tienes <b>${a} / ${b}</b> · Libres <b>${c}</b>${cmTail(t)}`);
rx(String.raw`(\d+) on a mission`, "$1 en misión"); rx(String.raw`(\d+) in repair`, "$1 en reparación"); rx(String.raw`(\d+) escorting`, "$1 escoltando");
rx(String.raw`Free: (\d+) \/ (\d+)`, "Libres: $1 / $2");
rx(String.raw`(\d+(?:\.\d+)?) · 🛡️ (\d+(?:\.\d+)?) · ×2 vs (${CM_RX_FOE})( ✅)?`, (m, a, h, f, ok) => `${a} · 🛡️ ${h} · ×2 contra ${cmF(f)}${ok || ""}`);
hrx(String.raw`\{i\}Your fleet <span>· up to (\d+) ships per mission<\/span>`, "{i}Tu flota <span>· hasta $1 naves por misión</span>");
rx(String.raw`up to (\d+) ships per mission`, "hasta $1 naves por misión");
hrx(String.raw`New missions in <b>([^<]+)<\/b>`, "Nuevas misiones en <b>$1</b>"); ES["New missions in"] = "Nuevas misiones en";
hrx(String.raw`\{i\}<b>(${CM_RX_TIER})<\/b> · ⏱️ (\d+) min`, (m, t, n) => `{i}<b>${cmT(t)}</b> · ⏱️ ${n} min`);
hrx(String.raw`Enemy power <b>([\d.]+)<\/b> · best fleet: <b>(\d+)%<\/b>`, "Poder enemigo <b>$1</b> · mejor flota: <b>$2 %</b>");
ES["Enemy power"] = "Poder enemigo"; ES["best fleet"] = "mejor flota";
rx(String.raw`Harder missions open with the deeper rings of the Rift: (.+)\.`, (m, l) => `Las misiones más duras se abren con los anillos profundos de la Grieta: ${l.replace(new RegExp(`(${CM_RX_TIER}) \\((${RF_RX_RING})\\)`, "g"), (x, t, r) => `${cmT(t)} (${rfR(r)})`)}.`);
rx(String.raw`🎖️ Fleet Command (\d): \+(\d+)% power`, "🎖️ Mando de flota $1: +$2 % de poder"); rx(String.raw`Fleet Command (\d): \+(\d+)% power`, "Mando de flota $1: +$2 % de poder");
rx(String.raw`(${CM_RX_TIER}): (${CM_RX_FOE})`, (m, t, f) => `${cmT(t)}: ${cmF(f)}`);
rx(String.raw`(\d+) min · Enemy power`, "$1 min · Poder enemigo");
hrx(String.raw`Your power: <b>([\d.,]+)<\/b> · (?:Fleet|Flota): <b>(\d+) \/ (\d+)<\/b>`, "Tu poder: <b>$1</b> · Flota: <b>$2 / $3</b>");
hrx(String.raw`Victory chance: <b>(\d+)%<\/b>`, "Probabilidad de victoria: <b>$1 %</b>"); ES["Your power"] = "Tu poder"; ES["Victory chance"] = "Probabilidad de victoria";
const cmRiskEs = (n, shield, time) => `💥 Riesgo: se pueden perder unas <b>${n}</b> naves${shield ? " (🏰 el acorazado protege a una)" : ""}. Las naves derrotadas que sobreviven van al 🔧 dique de reparación durante ${time}.`;
hrx(String.raw`💥 Risk: about <b>([\d.,]+)<\/b> ships? may be lost( \(🏰 the Dreadnought shields one\))?\. Defeated ships that survive go to the 🔧 Repair Dock for ([^.]+)\.`, (m, n, s, t) => cmRiskEs(n, s, t));
ES["Risk: about"] = "Riesgo: unas"; ES["If you win"] = "Si ganas";
rx(String.raw`ships? may be lost( \(🏰 the Dreadnought shields one\))?\. Defeated ships that survive go to the 🔧 Repair Dock for ([^.]+)\.`, (m, s, t) => `naves se pueden perder${s ? " (🏰 el acorazado protege a una)" : ""}. Las naves derrotadas que sobreviven van al 🔧 dique de reparación durante ${t}.`);
hrx(String.raw`🏆 <b>If you win:<\/b> 💰 ([^·]+) · \{i\} (\d+) Exotic Matter · 🛡️ \+(\d+) Nyxari friendship`, "🏆 <b>Si ganas:</b> 💰 $1 · {i} $2 de materia exótica · 🛡️ +$3 de amistad con los Nyxari");
rx(String.raw`(\d+) Exotic Matter · 🛡️ \+(\d+) Nyxari friendship`, "$1 de materia exótica · 🛡️ +$2 de amistad con los Nyxari");
rx(String.raw`(⚔️ )?Your fleet is on its way: (${CM_RX_TIER}) against the (${CM_RX_FOE})\.`, (m, e, t, f) => `${e || ""}Tu flota va de camino: ${cmT(t)} contra ${cmFl(f).replace(/^al /, "el ").replace(/^a los /, "los ")}.`);
rx(String.raw`(⚔️ )?(\d+) missions are already running\. Wait for one to come back\.`, "$1Ya hay $2 misiones en marcha. Espera a que vuelva una.");
rx(String.raw`Running \((\d+) \/ (\d+)\)`, "En marcha ($1 / $2)");
hrx(String.raw`<b>(${CM_RX_TIER}): (${CM_RX_FOE})<\/b> · (\d+)% · back in <b>([^<]+)<\/b>`, (m, t, f, c, w) => `<b>${cmT(t)}: ${cmF(f)}</b> · ${c} % · vuelve en <b>${w}</b>`);
rx(String.raw`(\d+)% · back in`, "$1 % · vuelve en");
const cmLostEs = (n, one) => `💥 ${n} ${one ? "nave perdida" : "naves perdidas"}`;
rx(String.raw`(🏆 )?Victory! Your fleet beat the (${CM_RX_FOE}): 💰 (.+?), ⚛️ (\d+) Exotic Matter, \+(\d+) Nyxari friendship\.(?: 💥 (\d+) (ship was|ships were) lost\.)?`,
  (m, e, f, mo, x, p, n, w) => `${e || ""}¡Victoria! Tu flota ha vencido ${cmFl(f)}: 💰 ${mo}, ⚛️ ${x} de materia exótica, +${p} de amistad con los Nyxari.${n ? ` ${cmLostEs(n, n === "1")}.` : ""}`);
rx(String.raw`(💔 )?Defeat against the (${CM_RX_FOE})\. (?:💥 (\d+) (?:ship was|ships were) lost; the|The) survivors are in the 🔧 Repair Dock\. The Nyxari respect your courage: \+(\d+) friendship\.`,
  (m, e, f, n, p) => `${e || ""}Derrota contra ${cmFl(f).replace(/^al /, "el ").replace(/^a los /, "los ")}. ${n ? `${cmLostEs(n, n === "1")}; los` : "Los"} supervivientes están en el 🔧 dique de reparación. Los Nyxari respetan tu valor: +${p} de amistad.`);
rx(String.raw`(🔧 )?(\d+) (ship is|ships are) repaired and ready\.`, (m, e, n, w) => `${e || ""}${n} ${w === "ship is" ? "nave reparada y lista" : "naves reparadas y listas"}.`);
hrx(String.raw`<b>Repair Dock:<\/b> (\d+) (ships?), all ready in <b>([^<]+)<\/b>`, (m, n, s, t) => `<b>Dique de reparación:</b> ${n} ${s === "ship" ? "nave" : "naves"}, todo listo en <b>${t}</b>`);
rx(String.raw`(\d+) (ships?), all ready in`, (m, n, s) => `${n} ${s === "ship" ? "nave" : "naves"}, todo listo en`);
rx(String.raw`Repair now · 💰 (.+)`, "Reparar ya · 💰 $1"); rx(String.raw`Build · 💰 (.+)`, "Construir · 💰 $1");
hrx(String.raw`<b>(Defeat|Victory)<\/b> · (${CM_RX_TIER}): (${CM_RX_FOE})( · 💥 (\d+) lost)?`, (m, w, t, f, l, n) => `<b>${w === "Victory" ? "Victoria" : "Derrota"}</b> · ${cmT(t)}: ${cmF(f)}${l ? ` · 💥 ${n} perdidas` : ""}`);
rx(String.raw`(${CM_RX_TIER}): (${CM_RX_FOE}) · 💥 (\d+) lost`, (m, t, f, n) => `${cmT(t)}: ${cmF(f)} · 💥 ${n} perdidas`);
rx(String.raw`(${CM_RX_TIER}) against the (${CM_RX_FOE}) \((\d+)% chance\)`, (m, t, f, c) => `${cmT(t)} contra ${cmFl(f).replace(/^al /, "el ").replace(/^a los /, "los ")} (${c} % de probabilidad)`);
hrx(String.raw`🛡️ <b>\+(\d+)<\/b> Nyxari friendship`, "🛡️ <b>+$1</b> de amistad con los Nyxari");
hrx(String.raw`\{i\} <b>(\d+)<\/b> Exotic Matter`, "{i} <b>$1</b> de materia exótica");
rx(String.raw`(💥 )?Lost: (.+)`, (m, e, l) => `${e || ""}Perdidas: ${l.replace(new RegExp(`(\\d+) (${CM_RX_SHIP})`, "g"), (x, n, s) => `${n} ${cmS(s)}`)}`);
rx(String.raw`(?:\S+ )?A new (${CM_RX_SHIP}) is ready\.`, (m, s) => `${m.startsWith("A ") ? "" : m.split(" ")[0] + " "}${{ "Escort Frigate": "Una nueva fragata de escolta está lista.", "Lancer Cruiser": "Un nuevo Crucero Lancero está listo.", "Bastion Dreadnought": "Un nuevo Acorazado Bastión está listo." }[s]}`);
hrx(String.raw`\{i\}Command <span>!<\/span>`, "{i}Mando <span>!</span>");
rx(String.raw`(🔬 )?Research done: (\S+) (Lancer Cruisers|Bastion Dreadnoughts|Fleet Command|Automation) (\d) · (.+)\.`, (m, e, i, nm, n, x) => `${e || ""}Investigación terminada: ${i} ${ES[nm]} ${n} · ${ES[x] || x}.`);
H("⚔️ <b>Rift Command</b>, part 2 of the Space Logistics finale (🌌 Space → ⚔️ Command, after you meet the Nyxari). Take Patrol, Strike and Siege missions against Voidspawn Swarms, Behemoths and Rogue Warlords, pick your fleet and see the victory chance before you send it. Two new warships: the ⚔️ <b>Lancer Cruiser</b> and the 🏰 <b>Bastion Dreadnought</b>, each strong against one enemy. Battles can destroy ships, defeats send the survivors to the 🔧 Repair Dock, and wins bring money, Exotic Matter and lots of Nyxari friendship. 3 new research lines and 4 new achievements.",
  "⚔️ <b>Mando de la Grieta</b>, la 2.ª parte del final de Logística espacial (🌌 Espacio → ⚔️ Mando, tras conocer a los Nyxari). Acepta misiones de Patrulla, Ataque y Asedio contra enjambres y behemots del vacío y señores de la guerra renegados, elige tu flota y mira la probabilidad de victoria antes de enviarla. Dos naves de guerra nuevas: el ⚔️ <b>Crucero Lancero</b> y el 🏰 <b>Acorazado Bastión</b>, cada uno fuerte contra un enemigo. Las batallas pueden destruir naves, las derrotas mandan a los supervivientes al 🔧 dique de reparación y las victorias dan dinero, materia exótica y mucha amistad con los Nyxari. 3 nuevas líneas de investigación y 4 logros nuevos.");
Object.assign(ES, { "Attack": "Ataque", "Hull": "Casco", "Double power against": "Doble poder contra", "How to get it": "Cómo conseguirla", "Mission": "Misión", "Time": "Tiempo",
  "Escort Frigates research (up to 5)": "Investigación 🛡️ Fragatas de escolta (hasta 5)", "Lancer Cruisers research (up to 3)": "Investigación ⚔️ Cruceros Lanceros (hasta 3)",
  "Bastion Dreadnoughts research, after the Nyxari 😊 Friendly (up to 2)": "Investigación 🏰 Acorazados Bastión, con los Nyxari 😊 Amistosos (hasta 2)", "Losses": "Pérdidas" });
rx(String.raw`(\d+) min of income, ⚛️ (\d+), 🛡️ \+(\d+)`, "$1 min de ingresos, ⚛️ $2, 🛡️ +$3");
hrx(String.raw`⚔️ <b>Rift Command<\/b> \(🌌 Space → ⚔️ Command\): the Nyxari post military missions: a new one every hour, up to (\d+) on the board \(they never expire\), including 🌙 long missions of 6 and 8 hours; (\d+) can run at once\. Strike missions open with the Deep Rift, Sieges with the Rift Core\.`,
  "⚔️ <b>Mando de la Grieta</b> (🌌 Espacio → ⚔️ Mando): los Nyxari publican misiones militares: una nueva cada hora, hasta $1 en el tablón (no caducan), incluidas 🌙 misiones largas de 6 y 8 horas; puede haber $2 en marcha a la vez. Las misiones de Ataque se abren con la Grieta profunda y los Asedios con el Núcleo de la Grieta.");
hrx(String.raw`🎯 <b>Victory chance<\/b> = 50% \+ \(your power ÷ enemy power − 1\) × 80%, between 5% and 95%\. Power = attack \+ hull of every ship, doubled against its favourite enemy\. 🎖️ Fleet Command research allows fleets of 3, 5 and 7 ships \(2 without it\) and adds 5 \/ 10 \/ 15% power; the Nyxari add 10% when 💛 Trusted and a \+3 wing when 💖 Allies\.`,
  "🎯 <b>Probabilidad de victoria</b> = 50 % + (tu poder ÷ poder enemigo − 1) × 80 %, entre el 5 % y el 95 %. Poder = ataque + casco de cada nave, el doble contra su enemigo favorito. La investigación 🎖️ Mando de flota permite flotas de 3, 5 y 7 naves (2 sin ella) y añade un 5 / 10 / 15 % de poder; los Nyxari añaden un 10 % cuando son 💛 De confianza y un escuadrón de +3 cuando son 💖 Aliados.");
hrx(String.raw`💥 <b>Losses:<\/b> after a win each ship has a (\d+)% chance to be destroyed, after a defeat (\d+)%\. A 🏰 Dreadnought shields the first ship that would be destroyed\. After a defeat the survivors spend 1 \/ 2 \/ 4 hours in the 🔧 Repair Dock \(shorter with Fleet Command, or pay gcoin to finish at once\), and the Nyxari still give a quarter of the friendship\. Rebuild lost ships on the ⚔️ Command page\.`,
  "💥 <b>Pérdidas:</b> tras una victoria cada nave tiene un $1 % de probabilidad de ser destruida, tras una derrota un $2 %. Un 🏰 acorazado protege a la primera nave que iba a ser destruida. Tras una derrota, los supervivientes pasan 1 / 2 / 4 horas en el 🔧 dique de reparación (menos con Mando de flota, o paga gcoin para terminar al instante), y los Nyxari dan igualmente una cuarta parte de la amistad. Reconstruye las naves perdidas en la página ⚔️ Mando.");
/* ❤️‍🔥 The Heart of the Rift (js/34i-space-heart.js) */
const HT_ES_T = { "Breach the Lock": "Romper el cerrojo", "The Behemoth Guard": "El Behemot guardián", "The Rift Titan": "El Titán de la Grieta" };
const HT_RX_T = Object.keys(HT_ES_T).join("|"), htT = (x) => HT_ES_T[x] || x;
Object.assign(CM_ES_FOE, { "Rift Titan": "Titán de la Grieta" });
Object.assign(ES, HT_ES_T, { "Rift Titan": "Titán de la Grieta",
  "Open the Rift Core (🌀 Rift Navigation 3 and the Nyxari 💛 Trusted) to fly into the Heart.": "Abre el Núcleo de la Grieta (🌀 Navegación de la Grieta 3 y los Nyxari 💛 De confianza) para volar al Corazón.",
  "The many-eyed giant waking in the Heart. No ship is made for it: only a full fleet stands a chance.": "El gigante de muchos ojos que despierta en el Corazón. Ninguna nave está hecha para él: solo una flota completa tiene alguna posibilidad.",
  "The lock is breached": "El cerrojo ha caído", "The guard has fallen": "El guardián ha caído", "The Rift is sealed": "La Grieta está sellada", "Rift sealed": "Grieta sellada",
  "\"The swarm is broken! Beyond it the First Ones' lock lies open. Something enormous guards the way to the Heart. Rest your crews, Warden-friend. We go again.\"": "«¡El enjambre está deshecho! Tras él, el cerrojo de los Primeros está abierto. Algo enorme guarda el camino al Corazón. Que descansen tus tripulaciones, amigo de los Guardianes. Volveremos a ir».",
  "\"The Behemoth is dead. The Heart beats faster now... it knows we are coming. Its master is waking. Bring every ship you have.\"": "«El Behemot ha muerto. El Corazón late más rápido... sabe que vamos. Su amo está despertando. Trae todas las naves que tengas».",
  "\"The Titan sleeps again, and the seal holds, stronger than we ever made it. You did what we could not, trader. The galaxy owes you its peace.\"": "«El Titán vuelve a dormir y el sello aguanta, más fuerte de lo que nunca lo hicimos. Has hecho lo que nosotros no pudimos, comerciante. La galaxia te debe su paz».",
  "+10% Market prices, Exotic Matter and Command money.": "+10 % en los precios del Mercado, la materia exótica y el dinero del Mando.",
  "The Rift stays open: its anomalies and the Nyxari's missions keep going.": "La Grieta sigue abierta: sus anomalías y las misiones de los Nyxari continúan.",
  "Glory to the Wardens!": "¡Gloria a los Guardianes!", "Defeat the Rift Titan and seal the Rift": "Derrota al Titán de la Grieta y sella la Grieta",
  "The great crystal beats slowly and calmly now, locked behind a seal stronger than the First Ones ever made. The Titan sleeps.": "El gran cristal late ahora lento y tranquilo, encerrado tras un sello más fuerte que el que hicieron los Primeros. El Titán duerme.",
  "Sealed!": "¡Sellada!", "To Command": "Al Mando", "The Rift Wardens Collection": "Colección de los Guardianes de la Grieta",
  "Win the 3 battles on the ⚔️ Command page to seal the Rift.": "Gana las 3 batallas de la página ⚔️ Mando para sellar la Grieta.",
  "The sealed Rift glows calmly behind the Nyxari terraces, guarded by Lancers and a Bastion Dreadnought, behind the whole game.": "La Grieta sellada brilla tranquila tras las terrazas Nyxari, custodiada por Lanceros y un Acorazado Bastión, detrás de todo el juego.",
  "Replaces the coin you click with the Wardens' seal: the sealed Rift on a gold-trimmed shield, guarded by a ring of starships and glowing runes.": "Cambia la moneda que pulsas por el sello de los Guardianes: la Grieta sellada sobre un escudo con bordes dorados, custodiada por un anillo de naves y runas brillantes.",
  "Unlock 🔒 Rift sealed": "Desbloquea 🔒 Grieta sellada",
});
rx(String.raw`(?:The )?Rift Wardens (Collection|Background|Coin)`, (m, k) => `${{ Collection: "Colección", Background: "Fondo", Coin: "Moneda" }[k]} de los Guardianes de la Grieta`);
rx(String.raw`Battle (\d) \/ 3`, "Batalla $1 / 3"); rx(String.raw`Battle (\d) of 3 is waiting on the ⚔️ Command page\.`, "La batalla $1 de 3 te espera en la página ⚔️ Mando.");
rx(String.raw`(❤️‍🔥 )?Your fleet flies into the Heart of the Rift: (${HT_RX_T})\.`, (m, e, t) => `${e || ""}Tu flota vuela al Corazón de la Grieta: ${htT(t)}.`);
rx(String.raw`(⚔️ )?Your fleet is fighting: (${HT_RX_T})\.`, (m, e, t) => `${e || ""}Tu flota está luchando: ${htT(t)}.`);
hrx(String.raw`<b>❤️‍🔥 (${HT_RX_T})<\/b> · (\d+)% · back in <b>([^<]+)<\/b>`, (m, t, c, w) => `<b>❤️‍🔥 ${htT(t)}</b> · ${c} % · vuelve en <b>${w}</b>`);
hrx(String.raw`<b>(Victory|Defeat)<\/b> · ❤️‍🔥 (${HT_RX_T})( · 💥 (\d+) lost)?`, (m, w, t, l, n) => `<b>${w === "Victory" ? "Victoria" : "Derrota"}</b> · ❤️‍🔥 ${htT(t)}${l ? ` · 💥 ${n} perdidas` : ""}`);
rx(String.raw`❤️‍🔥 (${HT_RX_T})( \((\d+)% chance\))?`, (m, t, x, c) => `❤️‍🔥 ${htT(t)}${x ? ` (${c} % de probabilidad)` : ""}`);
rx(String.raw`(🏆 )?Victory! Your fleet beat the Rift Titan: 💰 (.+?), ⚛️ (\d+) Exotic Matter, \+(\d+) Nyxari friendship\.(?: 💥 (\d+) (ship was|ships were) lost\.)?`,
  (m, e, mo, x, p, n) => `${e || ""}¡Victoria! Tu flota ha vencido al Titán de la Grieta: 💰 ${mo}, ⚛️ ${x} de materia exótica, +${p} de amistad con los Nyxari.${n ? ` ${cmLostEs(n, n === "1")}.` : ""}`);
rx(String.raw`(💔 )?Defeat against the Rift Titan\. (?:💥 (\d+) (?:ship was|ships were) lost; the|The) survivors are in the 🔧 Repair Dock\. The Nyxari respect your courage: \+(\d+) friendship\.`,
  (m, e, n, p) => `${e || ""}Derrota contra el Titán de la Grieta. ${n ? `${cmLostEs(n, n === "1")}; los` : "Los"} supervivientes están en el 🔧 dique de reparación. Los Nyxari respetan tu valor: +${p} de amistad.`);
hrx(String.raw`<b>(${HT_RX_T})<\/b> · (${CM_RX_FOE}|Rift Titan) · enemy power ~(\d+)`, (m, t, f, n) => `<b>${htT(t)}</b> · ${cmF(f)} · poder enemigo ~${n}`);
rx(String.raw`(${CM_RX_FOE}|Rift Titan) · enemy power ~(\d+)`, (m, f, n) => `${cmF(f)} · poder enemigo ~${n}`);
H("🔒 <b>Sealed!</b> +10% Market prices, Exotic Matter and Command money.", "🔒 <b>¡Sellada!</b> +10 % en los precios del Mercado, la materia exótica y el dinero del Mando.");
H("🔒 <b>The Rift is sealed!</b> The Titan sleeps again. Bonus: +10% Market prices, Exotic Matter and Command money.", "🔒 <b>¡La Grieta está sellada!</b> El Titán vuelve a dormir. Bonificación: +10 % en los precios del Mercado, la materia exótica y el dinero del Mando.");
ES["<b>The Rift is sealed!</b> The Titan sleeps again. Bonus: +10% Market prices, Exotic Matter and Command money."] = "<b>¡La Grieta está sellada!</b> El Titán vuelve a dormir. Bonificación: +10 % en los precios del Mercado, la materia exótica y el dinero del Mando.";
rx(String.raw`(❤️‍🔥 )?Heart of the Rift: battle (\d) of 3 won! The next one is waiting on the ⚔️ Command page\.`, "$1¡Corazón de la Grieta: batalla $2 de 3 ganada! La siguiente te espera en la página ⚔️ Mando.");
H("<b>Rewards:</b> +10% 🏪 Market prices, ⚛️ Exotic Matter and ⚔️ Command money, forever, and the 🛡️ <b>Rift Wardens collection</b> (🏆 Achievements → 🎁 Rewards).",
  "<b>Recompensas:</b> +10 % en los precios del 🏪 Mercado, la ⚛️ materia exótica y el dinero del ⚔️ Mando, para siempre, y la 🛡️ <b>colección de los Guardianes de la Grieta</b> (🏆 Logros → 🎁 Recompensas).");
H("Heart of the Rift<small>✨ Sealed</small>", "Corazón de la Grieta<small>✨ Sellado</small>");
H("Heart of the Rift<small>🔒 Rift Core</small>", "Corazón de la Grieta<small>🔒 Núcleo de la Grieta</small>");
hrx(String.raw`Heart of the Rift<small>⚔️ Battle (\d) \/ 3<\/small>`, "Corazón de la Grieta<small>⚔️ Batalla $1 / 3</small>");
H("🔒 Open the Rift Core (🌀 Rift Navigation 3 and the Nyxari 💛 Trusted) to fly into the Heart.", "🔒 Abre el Núcleo de la Grieta (🌀 Navegación de la Grieta 3 y los Nyxari 💛 De confianza) para volar al Corazón.");
H("Win the 3 battles on the ⚔️ Command page to seal the Rift. The Nyxari fight beside you: +10 power.", "Gana las 3 batallas de la página ⚔️ Mando para sellar la Grieta. Los Nyxari luchan a tu lado: +10 de poder.");
H("Win the 3 battles on the ⚔️ Command page to seal the Rift. At 💖 Allies the Nyxari fight beside you (+10 power).", "Gana las 3 batallas de la página ⚔️ Mando para sellar la Grieta. Como 💖 Aliados, los Nyxari luchan a tu lado (+10 de poder).");
hrx(String.raw`❤️‍🔥 <b>Heart of the Rift:<\/b> once the Rift Core is open, 3 story battles wait on the ⚔️ Command page, one after another: (.+)\. No ship counts double against the Titan\. At 💖 Allies the Nyxari fight beside you \(\+10 power\)\. Beating the Titan seals the Rift: \+10% 🏪 Market prices, ⚛️ Exotic Matter and ⚔️ Command money, and the 🛡️ Rift Wardens collection\.`,
  (m, l) => `❤️‍🔥 <b>Corazón de la Grieta:</b> cuando el Núcleo de la Grieta esté abierto, te esperan 3 batallas de historia en la página ⚔️ Mando, una tras otra: ${l.replace(new RegExp(HT_RX_T, "g"), htT)}. Ninguna nave hace doble daño al Titán. Como 💖 Aliados, los Nyxari luchan a tu lado (+10 de poder). Vencer al Titán sella la Grieta: +10 % en los precios del 🏪 Mercado, la ⚛️ materia exótica y el dinero del ⚔️ Mando, y la 🛡️ colección de los Guardianes de la Grieta.`);
H("🔒 <b>The Heart of the Rift</b>, the finale of Space Logistics! Once the Rift Core is open, 3 story battles wait on the ⚔️ Command page: break the First Ones' lock, defeat the Behemoth guard and face the many-eyed <b>Rift Titan</b>. At 💖 Allies the Nyxari fight beside you. Seal the Rift for +10% Market prices, Exotic Matter and Command money forever, the 🔒 Rift sealed achievement and the new 🛡️ <b>Rift Wardens collection</b> (background, coin and profile picture).",
  "🔒 <b>¡El Corazón de la Grieta</b>, el final de Logística espacial! Cuando el Núcleo de la Grieta esté abierto, te esperan 3 batallas de historia en la página ⚔️ Mando: rompe el cerrojo de los Primeros, derrota al Behemot guardián y enfréntate al <b>Titán de la Grieta</b> de muchos ojos. Como 💖 Aliados, los Nyxari luchan a tu lado. Sella la Grieta y gana para siempre un +10 % en los precios del Mercado, la materia exótica y el dinero del Mando, el logro 🔒 Grieta sellada y la nueva 🛡️ <b>colección de los Guardianes de la Grieta</b> (fondo, moneda y foto de perfil).");
/* 📜 Space log · 🗂️ research groups · 🤖 automation · 📱 phone lists */
Object.assign(ES, { "Space log": "Registro espacial", "Log": "Registro", "just now": "ahora mismo", "Nothing yet.": "Nada todavía.",
  "What happened in space on its own: ships coming home, battles, the Rift and your automation. The last 50 events.": "Lo que ha pasado en el espacio por sí solo: naves que vuelven, batallas, la Grieta y tu automatización. Los últimos 50 sucesos.",
  "Trade and ships": "Comercio y naves", "Fleet": "Flota", "Automation": "Automatización", "Military": "Militar", "Other": "Otras",
  "Auto-gifts: requests you can pay are sent on their own": "Regalos automáticos: las peticiones que puedes pagar se envían solas",
  "Auto-sell: the Market sells your extra goods at a good price": "Venta automática: el Mercado vende tus mercancías de sobra a buen precio",
  "Auto-explore the Rift and auto-send fleets in Command": "Exploración automática de la Grieta y envío automático de flotas en el Mando",
  "Auto-gifts": "Regalos automáticos", "Auto-sell": "Venta automática", "Auto-explore": "Exploración automática", "Fleet auto-send": "Envío automático de flotas",
  "send requests on their own when you can pay them and a ship is free": "envía las peticiones solas cuando puedas pagarlas y haya una nave libre",
  "Also pay money requests": "Pagar también las peticiones de dinero", "extra goods when the price is good": "las mercancías de sobra cuando el precio sea bueno",
  "Sell when the price is at least": "Vender cuando el precio sea al menos el", "of normal": "del normal", "of each good": "de cada mercancía",
  "free couriers fly to the best anomaly and empty rings are scanned, also while the game is closed": "las naves mensajeras libres vuelan a la mejor anomalía y los anillos vacíos se escanean, también con el juego cerrado",
  "courier for gifts and routes": "nave mensajera para regalos y rutas", "couriers for gifts and routes": "naves mensajeras para regalos y rutas",
  "when a slot is free, send the best fleet to the most rewarding mission, also while the game is closed": "cuando haya un hueco libre, envía la mejor flota a la misión más rentable, también con el juego cerrado",
  "Only with a victory chance of at least": "Solo con una probabilidad de victoria de al menos", "always (wait for a frigate)": "siempre (esperar a una fragata)",
  "Fleet ↓": "Flota ↓", "Long Patrol": "Patrulla larga", "Deep Sweep": "Barrido profundo" });
H("<span>!</span>", "<span>!</span>");
hrx(String.raw`(<span>!<\/span>)?(⭐ )?(\d+) \/ (\d+) done`, (m, w, s, a, b) => `${w || ""}${s || ""}${a} / ${b} hechas`); rx(String.raw`(\d+) \/ (\d+) done`, "$1 / $2 hechas");
rx(String.raw`(\d+) min ago`, "hace $1 min"); rx(String.raw`(\d+) h ago`, "hace $1 h"); rx(String.raw`(\d+) d ago`, "hace $1 d");
rx(String.raw`(🌌 )?Space: (\d+) updates while you were away\. Read them in the 📜 Space log\.`, "$1Espacio: $2 novedades mientras no estabas. Léelas en el 📜 registro espacial.");
rx(String.raw`(🤖 )?Auto-gift sent to the (.+)\.`, (m, e, l) => `${e || ""}Regalo automático enviado a: ${l.split(", the ").map(n => spN(n)).join(", ")}.`);
rx(String.raw`(🤖 )?Auto-sold (.+) for 💰 (.+)\.`, "$1Venta automática: $2 por 💰 $3.");
rx(String.raw`(🤖 )?Auto-explore scanned (\d+) rings? of the Rift\.`, (m, e, n) => `${e || ""}La exploración automática escaneó ${n} ${n === "1" ? "anillo" : "anillos"} de la Grieta.`);
rx(String.raw`(🤖 )?Auto-explore sent (\d+) couriers? into the Rift\.`, (m, e, n) => `${e || ""}La exploración automática envió ${n} ${n === "1" ? "nave mensajera" : "naves mensajeras"} a la Grieta.`);
rx(String.raw`(🤖 )?Fleet auto-send: (${CM_RX_TIER}) against the (${CM_RX_FOE}) \((\d+)%\)\.`, (m, e, t, f, c) => `${e || ""}Envío automático de flota: ${cmT(t)} contra ${cmFl(f).replace(/^al /, "el ").replace(/^a los /, "los ")} (${c} %).`);
hrx(String.raw`Checks every minute\. Earned so far: 💰 <b>([^<]+)<\/b>`, "Comprueba cada minuto. Ganado hasta ahora: 💰 <b>$1</b>");
ES["Checks every minute. Earned so far"] = "Comprueba cada minuto. Ganado hasta ahora";
hrx(String.raw`🖼️ Paintings are never sent on their own\. Gifts sent so far: <b>(\d+)<\/b>`, "🖼️ Los cuadros nunca se envían solos. Regalos enviados: <b>$1</b>");
ES["Paintings are never sent on their own. Gifts sent so far"] = "Los cuadros nunca se envían solos. Regalos enviados";
hrx(String.raw`Voidspawn Nests are only visited with an escort\. Trips sent so far: <b>(\d+)<\/b>`, "Los nidos de engendros del vacío solo se visitan con escolta. Viajes enviados: <b>$1</b>");
ES["Voidspawn Nests are only visited with an escort. Trips sent so far"] = "Los nidos de engendros del vacío solo se visitan con escolta. Viajes enviados";
hrx(String.raw`Never the Heart of the Rift: those battles are yours\. Fleets sent so far: <b>(\d+)<\/b>`, "Nunca al Corazón de la Grieta: esas batallas son tuyas. Flotas enviadas: <b>$1</b>");
ES["Never the Heart of the Rift: those battles are yours. Fleets sent so far"] = "Nunca al Corazón de la Grieta: esas batallas son tuyas. Flotas enviadas";
hrx(String.raw`<b>(Auto-gifts|Auto-sell|Auto-explore|Fleet auto-send)<\/b> · 🔒 Research 🤖 Automation (\d) \(🌌 Space → Research\)\.`, (m, w, n) => `<b>${ES[w]}</b> · 🔒 Investiga 🤖 Automatización ${n} (🌌 Espacio → Investigación).`);
rx(String.raw`(\d+) \/ (\d+) · next mission in`, "$1 / $2 · próxima misión en");
hrx(String.raw`(\d+) \/ (\d+) · next mission in <b>([^<]+)<\/b>`, "$1 / $2 · próxima misión en <b>$3</b>");
rx(String.raw`Board full \((\d+) \/ (\d+)\)`, "Tablón lleno ($1 / $2)");
ES["You took every mission. A new one comes every hour."] = "Has aceptado todas las misiones. Llega una nueva cada hora.";
rx(String.raw`(\d+) anomalies`, "$1 anomalías");
rx(String.raw`(${RF_RX_RING}) · 🚀`, (m, r) => `${rfR(r)} · 🚀`);
rx(String.raw`(\d+) (Long Patrol|Deep Sweep)`, (m, n, t) => `${n} ${cmT(t)}`);
H("🏛️ <b>Warden Legacy</b>, the new Space endgame (🌌 Space → 🏛️ Legacy, after you beat the Rift Titan): endless <b>Warden Ranks</b>, a <b>Rift Surge</b> every Friday to Sunday with double Nest loot and the ever-stronger <b>Surge Titan</b>, and 🏅 Warden Sigils to spend in the <b>Sigil Armory</b> on ship skins, a Titan Trophy profile frame your friends can see, more mission slots, Smart sell and handy tokens.",
  "🏛️ <b>Legado de los Guardianes</b>, el nuevo final del Espacio (🌌 Espacio → 🏛️ Legado, tras vencer al Titán de la Grieta): <b>rangos de Guardián</b> sin fin, una <b>Oleada de la Grieta</b> de viernes a domingo con el doble de botín en los nidos y el <b>Titán de la Oleada</b>, cada vez más fuerte, y 🏅 Sellos de Guardián para gastar en la <b>Armería de Sellos</b> en aspectos de naves, un marco de perfil Trofeo del Titán que ven tus amigos, más huecos de misión, venta inteligente y fichas útiles.");
H("🤖 <b>Space Automation</b>: a new research line (🌌 Space → Research) with 3 levels: <b>Auto-gifts</b> (requests you can pay go out on their own), <b>Auto-sell</b> at the Market when the price is good, and <b>Auto-explore</b> in the Rift plus <b>Fleet auto-send</b> in Command, which keep going while the game is closed. Every switch starts off.",
  "🤖 <b>Automatización espacial</b>: una nueva línea de investigación (🌌 Espacio → Investigación) con 3 niveles: <b>regalos automáticos</b> (las peticiones que puedes pagar salen solas), <b>venta automática</b> en el Mercado cuando el precio es bueno, y <b>exploración automática</b> en la Grieta más <b>envío automático de flotas</b> en el Mando, que siguen funcionando con el juego cerrado. Todo empieza apagado.");
H("📋 Rift Command: a new mission arrives every hour and they stack up to 6 (no more replacing the whole board), with new 🌙 <b>Long Patrol</b> (6 h) and <b>Deep Sweep</b> (8 h) missions for the night.",
  "📋 Mando de la Grieta: llega una misión nueva cada hora y se acumulan hasta 6 (ya no se cambia todo el tablón), con nuevas misiones 🌙 <b>Patrulla larga</b> (6 h) y <b>Barrido profundo</b> (8 h) para la noche.");
H("📜 New <b>Space log</b> (the button at the top of every Space page): the last 50 things that happened while you were away. Space research is now sorted into groups you can fold, and on phones the star map and the Rift map get a row of big buttons under the map, plus a compact fleet line at the top of Command.",
  "📜 Nuevo <b>registro espacial</b> (el botón de arriba en cada página del Espacio): lo último que ha pasado mientras no estabas. La investigación espacial se ordena ahora en grupos plegables y, en el móvil, el mapa estelar y el de la Grieta tienen una fila de botones grandes debajo, además de un resumen de la flota arriba en el Mando.");
hrx(String.raw`🤖 <b>Automation<\/b> \(research, 3 levels\): 1 · <b>Auto-gifts<\/b> \(🌍 Home\): requests you can pay are sent on their own when a ship is free, special requests and favourites first \(never paintings; money only if you allow it\)\. 2 · <b>Auto-sell<\/b> \(🏪 Market\): every minute, goods above the amount you keep are sold while the price is at least the level you pick\. 3 · <b>Auto-explore<\/b> \(🌀 Rift\) and <b>Fleet auto-send<\/b> \(⚔️ Command\): they keep going while the game is closed\. Every switch starts off\.`,
  "🤖 <b>Automatización</b> (investigación, 3 niveles): 1 · <b>Regalos automáticos</b> (🌍 Hogar): las peticiones que puedes pagar se envían solas cuando hay una nave libre, primero las especiales y las favoritas (nunca cuadros; dinero solo si lo permites). 2 · <b>Venta automática</b> (🏪 Mercado): cada minuto se venden las mercancías por encima de lo que guardas mientras el precio sea al menos el nivel que elijas. 3 · <b>Exploración automática</b> (🌀 Grieta) y <b>envío automático de flotas</b> (⚔️ Mando): siguen funcionando con el juego cerrado. Todo empieza apagado.");
hrx(String.raw`📜 <b>Space log:<\/b> the button in the corner of every Space page lists the last (\d+) things that happened on their own \(ships home, battles, automation\), so nothing is lost while you are away\.`,
  "📜 <b>Registro espacial:</b> el botón de la esquina de cada página del Espacio muestra las últimas $1 cosas que han pasado por sí solas (naves que vuelven, batallas, automatización), para que no te pierdas nada mientras no estás.");
hrx(String.raw`the Nyxari post military missions: a new one every hour, up to (\d+) on the board \(they never expire\), including 🌙 long missions of 6 and 8 hours; (\d+) can run at once\.`, "los Nyxari publican misiones militares: una nueva cada hora, hasta $1 en el tablón (no caducan), incluidas 🌙 misiones largas de 6 y 8 horas; puede haber $2 en marcha a la vez.");
/* 🏛️ Warden Legacy (js/34k-space-legacy.js) */
const LG_ES_RANK = { "Fleet Doctrine": "Doctrina de flota", "Hull Plating": "Blindaje de casco", "Trade Charters": "Cartas comerciales", "Deep Scanners": "Escáneres profundos", "Logistics Corps": "Cuerpo logístico" };
const LG_RX_RANK = Object.keys(LG_ES_RANK).join("|");
const lgTxtEs = (t) => t.replace(/([+−]\d+)% fleet power/, "$1 % de poder de flota").replace(/([+−]\d+)% chance to lose a ship/, "$1 % de probabilidad de perder una nave")
  .replace(/([+−]\d+)% Market prices/, "$1 % en los precios del Mercado").replace(/([+−]\d+)% Rift loot/, "$1 % de botín de la Grieta").replace(/([+−]\d+)% space trip time/, "$1 % de tiempo de viaje espacial");
Object.assign(ES, LG_ES_RANK, { "Legacy": "Legado", "Warden Legacy": "Legado de los Guardianes", "Warden Sigils": "Sellos de Guardián", "Sigils earned": "Sellos ganados", "Rift Surge": "Oleada de la Grieta",
  "Surge Titan": "Titán de la Oleada", "Best level": "Mejor nivel", "Titans beaten": "Titanes vencidos", "win": "victoria", "Warden Ranks": "Rangos de Guardián", "rank": "rango", "Rank up": "Subir de rango",
  "Sigil Armory": "Armería de Sellos", "Ship skins": "Aspectos de naves", "Profile": "Perfil", "Upgrades": "Mejoras", "Tokens": "Fichas", "Not started": "Sin empezar", "In use": "En uso", "Take it off": "Quitar", "Use": "Usar", "A free scan": "Un escaneo gratis",
  "The Surge Titan is waiting": "El Titán de la Oleada te espera", "You can afford a Warden rank": "Puedes pagar un rango de Guardián", "You can buy something in the Sigil Armory": "Puedes comprar algo en la Armería de Sellos",
  "The Rift is sealed, but the Wardens' work never ends. Grow your ranks, face the Surge Titan every weekend and spend your Sigils in the Armory.": "La Grieta está sellada, pero el trabajo de los Guardianes nunca termina. Sube tus rangos, enfréntate al Titán de la Oleada cada fin de semana y gasta tus Sellos en la Armería.",
  "Endless upgrades for everything the Rift and your fleet bring home. Each rank costs 18% more than the last. 👽 and 🛠️ costs are taken from your biggest piles.": "Mejoras sin fin para todo lo que traen la Grieta y tu flota. Cada rango cuesta un 18 % más que el anterior. Los costes 👽 y 🛠️ salen de tus montones más grandes.",
  "Spend 🏅 Warden Sigils from the Rift Surge.": "Gasta los 🏅 Sellos de Guardián de la Oleada de la Grieta.",
  "Golden Dreadnought": "Acorazado Dorado", "Flame Lancer": "Lancero en Llamas", "Royal Lancer": "Lancero Real", "Void Crystal Frigate": "Fragata de Cristal del Vacío", "Titan Trophy frame": "Marco Trofeo del Titán",
  "Extra mission slot": "Hueco de misión extra", "Bigger mission board": "Tablón de misiones más grande", "Smart sell": "Venta inteligente", "Repair token": "Ficha de reparación", "Scan token": "Ficha de escaneo",
  "A Bastion Dreadnought in polished gold.": "Un Acorazado Bastión de oro pulido.", "A black Lancer Cruiser with flames on the nose.": "Un Crucero Lancero negro con llamas en la proa.",
  "A royal-blue Lancer Cruiser with gold trim.": "Un Crucero Lancero azul real con adornos dorados.", "An Escort Frigate grown with magenta crystals.": "Una fragata de escolta cubierta de cristales magenta.",
  "A frame for your profile picture. Your friends see it too.": "Un marco para tu foto de perfil. Tus amigos también lo ven.", "One more mission can run at once in Command.": "Una misión más puede estar en marcha a la vez en el Mando.",
  "The mission board holds 8 missions instead of 6.": "El tablón de misiones guarda 8 misiones en vez de 6.", "An Automation option: Auto-sell only in the best half-hour of the day for each good.": "Una opción de Automatización: la venta automática solo vende en la mejor media hora del día de cada mercancía.",
  "Repairs every ship in the Repair Dock at once.": "Repara al instante todas las naves del dique de reparación.", "A free Rift scan: no scientists, no Exotic Matter.": "Un escaneo gratis de la Grieta: sin científicos ni materia exótica.",
  "The Titan's burning twin, back every weekend and stronger every time you beat it. No ship counts double against it.": "El gemelo ardiente del Titán: vuelve cada fin de semana y es más fuerte cada vez que lo vences. Ninguna nave hace doble daño contra él.",
  "You need more Exotic Matter and Phase Cells to face the Surge Titan.": "Necesitas más materia exótica y células de fase para enfrentarte al Titán de la Oleada.",
  "alien goods": "mercancías alienígenas", "crafted resources": "recursos fabricados" });
Object.assign(CM_ES_FOE, { "Surge Titan": "Titán de la Oleada" }); Object.assign(CM_ES_TIER, { "Rift Surge": "Oleada de la Grieta" });
rx(String.raw`(Not started|Now: [^·]+)( · ⭐ maxed| · next: (.+))?`, (m, a, b, n) => `${a === "Not started" ? "Sin empezar" : `Ahora: ${lgTxtEs(a.slice(5).trim())}`}${b ? (b.includes("maxed") ? " · ⭐ al máximo" : ` · siguiente: ${lgTxtEs(n)}`) : ""}`);
rx(String.raw`(⭐ )?(${LG_RX_RANK}) rank (\d+): (.+)\.`, (m, e, k, n, t) => `${e || ""}${LG_ES_RANK[k]} rango ${n}: ${lgTxtEs(t)}.`);
hrx(String.raw`(\{i\}|👽|🛠️) ([\d.,]+) (.+?) <small>\(([\d.,]+)\)<\/small>`, (m, i, n, g, h) => `${i} ${n} ${ES[g] || (typeof SP_ES_GOOD !== "undefined" && SP_ES_GOOD[g]) || (typeof SP_ES_CRAFT !== "undefined" && SP_ES_CRAFT[g]) || g} <small>(${h})</small>`);
rx(String.raw`([\d.,]+) (alien goods|crafted resources|Exotic Matter|Phase Cells|Aegis Plating|Voidsteel Ingots|Time Shards)`, (m, n, g) => `${n} ${ES[g] || g}`);
hrx(String.raw`\{i\} <b>([\d.,]+)<\/b> (Warden Sigils|Sigils earned)`, (m, n, w) => `{i} <b>${n}</b> ${ES[w]}`);
hrx(String.raw`The Rift is surging! Ends in <b>([^<]+)<\/b>\. Voidspawn Nests give twice the Exotic Matter, and every Command win gives 🏅 Sigils\.`, "¡La Grieta está en oleada! Termina en <b>$1</b>. Los nidos de engendros del vacío dan el doble de materia exótica y cada victoria en el Mando da 🏅 Sellos.");
hrx(String.raw`Every Friday, Saturday and Sunday\. Next Surge in <b>([^<]+)<\/b>\.`, "Cada viernes, sábado y domingo. Próxima oleada en <b>$1</b>.");
hrx(String.raw`🔒 The Surge Titan only shows up during a Surge\. Level <b>(\d+)<\/b> \(enemy power ~(\d+)\) is waiting\.`, "🔒 El Titán de la Oleada solo aparece durante una oleada. Te espera el nivel <b>$1</b> (poder enemigo ~$2).");
hrx(String.raw`⚔️ Your fleet is fighting the Surge Titan, level <b>(\d+)<\/b>\. Back in <b>([^<]+)<\/b>\.`, "⚔️ Tu flota está luchando contra el Titán de la Oleada, nivel <b>$1</b>. Vuelve en <b>$2</b>.");
hrx(String.raw`🌀 <b>Entry:<\/b> (.+) · 🏅 win: <b>(\d+)<\/b> Warden Sigils`, "🌀 <b>Entrada:</b> $1 · 🏅 victoria: <b>$2</b> Sellos de Guardián");
rx(String.raw`(🌀 )?Surge Titan level (\d+) defeated! \+(\d+) 🏅 Warden Sigils\. Level (\d+) is waiting\.`, "$1¡Titán de la Oleada nivel $2 vencido! +$3 🏅 Sellos de Guardián. Te espera el nivel $4.");
rx(String.raw`(🏅 )?Rift Surge: \+(\d+) Warden Sigils? for the win\.`, (m, e, n) => `${e || ""}Oleada de la Grieta: +${n} ${n === "1" ? "Sello" : "Sellos"} de Guardián por la victoria.`);
rx(String.raw`(🏅 )?(.+?)( \(you have (\d+)\))?!$`, (m, e, n, x, c) => ES[n] ? `${e || ""}¡${ES[n]}${x ? ` (tienes ${c})` : ""}!` : m);
rx(String.raw`you have (\d+)`, "tienes $1"); rx(String.raw`Owned \((\d+) \/ (\d+)\)`, "Comprado ($1 / $2)");
rx(String.raw`(🔧 )?Repair token: (\d+) (ship is|ships are) repaired and ready\.`, (m, e, n, w) => `${e || ""}Ficha de reparación: ${n} ${w === "ship is" ? "nave reparada y lista" : "naves reparadas y listas"}.`);
rx(String.raw`(📡 )?Scan token: (\d+) new (?:anomaly|anomalies) in the (${RF_RX_RING})\.`, (m, e, n, r) => `${e || ""}Ficha de escaneo: ${n} ${n === "1" ? "anomalía nueva" : "anomalías nuevas"} en la ${rfR(r)}.`);
rx(String.raw`(🎟️ )?Repair token \((\d+)\)`, "$1Ficha de reparación ($2)");
rx(String.raw`(🧠 )?Smart sell: only in the best half-hour of the day for each good`, "$1Venta inteligente: solo en la mejor media hora del día de cada mercancía");
ES["Smart sell:"] = "Venta inteligente:"; ES["only in the best half-hour of the day for each good"] = "solo en la mejor media hora del día de cada mercancía";
// 🔔 the "!" on the Space tabs lists one or more reasons joined by " · ": translate each
const SP_ALERT_RX = ["A battle report is waiting", "A contract is ready to deliver", "A courier is back from the Rift", "A harvester is back from the Stardust Drift", "A ring is empty: scan it for anomalies", "Crafting is done", "The Surge Titan is waiting", "You already have the goods for a contract offer", "You can afford a Warden rank", "You can afford a research level", "You can buy something in the Sigil Armory", "Your fleet is ready for a mission"].map(a => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
rx(`((?:${SP_ALERT_RX})(?: · (?:${SP_ALERT_RX}))+)`, (m) => m.split(" · ").map(x => ES[x] || x).join(" · "));
// 🌀 Surge Titan battle lines (the Command regexes were built before it existed)
ES["Rift Surge: Surge Titan"] = "Oleada de la Grieta: Titán de la Oleada";
rx(String.raw`(⚔️ )?Your fleet is on its way: Rift Surge against the Surge Titan\.`, "$1Tu flota va de camino: Oleada de la Grieta contra el Titán de la Oleada.");
rx(String.raw`(🏆 )?Victory! Your fleet beat the Surge Titan: 💰 (.+?), ⚛️ (\d+) Exotic Matter, \+(\d+) Nyxari friendship\.(?: 💥 (\d+) (ship was|ships were) lost\.)?`,
  (m, e, mo, x, p, n) => `${e || ""}¡Victoria! Tu flota ha vencido al Titán de la Oleada: 💰 ${mo}, ⚛️ ${x} de materia exótica, +${p} de amistad con los Nyxari.${n ? ` ${cmLostEs(n, n === "1")}.` : ""}`);
rx(String.raw`(💔 )?Defeat against the Surge Titan\. (?:💥 (\d+) (?:ship was|ships were) lost; the|The) survivors are in the 🔧 Repair Dock\. The Nyxari respect your courage: \+(\d+) friendship\.`,
  (m, e, n, p) => `${e || ""}Derrota contra el Titán de la Oleada. ${n ? `${cmLostEs(n, n === "1")}; los` : "Los"} supervivientes están en el 🔧 dique de reparación. Los Nyxari respetan tu valor: +${p} de amistad.`);
hrx(String.raw`<b>(Victory|Defeat)<\/b> · Rift Surge: Surge Titan( · 💥 (\d+) lost)?`, (m, w, l, n) => `<b>${w === "Victory" ? "Victoria" : "Derrota"}</b> · Oleada de la Grieta: Titán de la Oleada${l ? ` · 💥 ${n} perdidas` : ""}`);
H("🏛️ <b>Warden Legacy</b> (🌌 Space → 🏛️ Legacy, after the Rift Titan): <b>Warden Ranks</b> are endless upgrades (fleet power, fewer ship losses, Market prices, Rift loot, trip time) paid with ⚛️ Exotic Matter, alien goods and crafted resources, each rank 18% dearer. Every Friday, Saturday and Sunday the Rift <b>surges</b>: Voidspawn Nests give double Exotic Matter, Command wins give 🏅 Warden Sigils and the <b>Surge Titan</b> can be fought, one level stronger each time you win. Spend Sigils in the <b>Sigil Armory</b>: ship skins, a profile frame, an extra mission slot, a bigger mission board, Smart sell and repair or scan tokens.",
  "🏛️ <b>Legado de los Guardianes</b> (🌌 Espacio → 🏛️ Legado, tras el Titán de la Grieta): los <b>rangos de Guardián</b> son mejoras sin fin (poder de flota, menos naves perdidas, precios del Mercado, botín de la Grieta, tiempo de viaje) que se pagan con ⚛️ materia exótica, mercancías alienígenas y recursos fabricados; cada rango cuesta un 18 % más. Cada viernes, sábado y domingo la Grieta entra en <b>oleada</b>: los nidos de engendros del vacío dan el doble de materia exótica, las victorias del Mando dan 🏅 Sellos de Guardián y puedes luchar contra el <b>Titán de la Oleada</b>, que sube un nivel cada vez que lo vences. Gasta los Sellos en la <b>Armería de Sellos</b>: aspectos de naves, un marco de perfil, un hueco de misión extra, un tablón más grande, la venta inteligente y fichas de reparación o escaneo.");
/* 📋 Crafting automation (crafting queue) */
Object.assign(ES, { "Crafting automation": "Automatización de la artesanía", "Queue": "Cola", "Research 🛠️ Space crafting first": "Primero investiga 🛠️ Artesanía espacial",
  "Queue 1 more crafting batch": "Pon 1 lote más en la cola de artesanía", "Queue 2 more crafting batches": "Pon 2 lotes más en la cola de artesanía", "Queue 3 more crafting batches": "Pon 3 lotes más en la cola de artesanía",
  "Take it out (get your goods back)": "Quitarlo (recuperas tus bienes)", "The queue is full.": "La cola está llena.",
  "Start a batch, then pick more: they wait here and start one after another, even while the game is closed.": "Empieza un lote y elige más: esperan aquí y empiezan uno tras otro, incluso con el juego cerrado.",
  "Pick another batch below to add it to the queue. Goods are paid when you queue it.": "Elige otro lote abajo para añadirlo a la cola. Los bienes se pagan al ponerlo en la cola.",
  "Batch taken out of the queue. Your goods are back.": "Lote quitado de la cola. Has recuperado tus bienes." });
hrx(String.raw`ready in <b>([\d:]+)<\/b>`, "listo en <b>$1</b>");
rx(String.raw`(🔬 )?Research done: (\S+) Crafting automation (\d) · (.+)\.`, (m, e, i, n, x) => `${e || ""}Investigación terminada: ${i} Automatización de la artesanía ${n} · ${ES[x] || x}.`);
H("📋 <b>Crafting automation</b> (research, 3 levels, after 🛠️ Space crafting): each level lets you queue 1 more crafting batch (up to 3). The goods are paid when you queue a batch, and ✖ gives them back. When a batch ends, the next one starts straight away, even while the game is closed.",
  "📋 <b>Automatización de la artesanía</b> (investigación, 3 niveles, tras 🛠️ Artesanía espacial): cada nivel te deja poner 1 lote más en la cola de artesanía (hasta 3). Los bienes se pagan al poner el lote en la cola y ✖ te los devuelve. Cuando termina un lote, el siguiente empieza al momento, incluso con el juego cerrado.");
H("📋 New research in 🤖 Automation: <b>Crafting automation</b> (3 levels). Queue up to 3 more crafting batches, and each one starts the moment the last one ends, even while the game is closed. The first two levels cost alien goods, the last one crafted resources.",
  "📋 Nueva investigación en 🤖 Automatización: <b>Automatización de la artesanía</b> (3 niveles). Pon hasta 3 lotes más en la cola de artesanía y cada uno empieza en cuanto acaba el anterior, incluso con el juego cerrado. Los dos primeros niveles cuestan mercancías alienígenas y el último, recursos fabricados.");
/* 🚀 Nebula Strike: 🔥 combo and ⚡ overdrive */
Object.assign(ES, { "⚡ OVERDRIVE READY!": "⚡ ¡SOBRECARGA LISTA!", "⚡ OVERDRIVE!": "⚡ ¡SOBRECARGA!", "COMBO": "COMBO", "Streak lost": "Racha perdida",
  "Overdrive": "Sobrecarga", "⚡ Overdrive": "⚡ Sobrecarga", "no overdrive": "sin sobrecarga", "Overdrive button": "Botón de sobrecarga", "⚡ Overdrive button": "⚡ Botón de sobrecarga",
  "A bar that fills as you destroy enemies. When it is full: 3, 4 or 5 seconds of super-fire.": "Una barra que se llena al destruir enemigos. Cuando está llena: 3, 4 o 5 segundos de superdisparo.",
  "⌨️ That key is already used for overdrive. Pick another one.": "⌨️ Esa tecla ya se usa para la sobrecarga. Elige otra.", "new record!": "¡nuevo récord!" });
rx(String.raw`(\d) sec of super-fire when the bar is full`, "$1 s de superdisparo cuando la barra está llena");
rx(String.raw`(\d) sec of super-fire when the bar is full at max`, "$1 s de superdisparo cuando la barra está llena al máximo");
hrx(String.raw`🔥 Streak: <b>(\d+)<\/b> · ×(\d) score`, "🔥 Racha: <b>$1</b> · puntuación ×$2");
hrx(String.raw`🔥 Best streak: <b>(\d+)<\/b>( · 🏅 new record!)?`, (m, n, r) => `🔥 Mejor racha: <b>${n}</b>${r ? " · 🏅 ¡nuevo récord!" : ""}`);
hrx(String.raw`🔥 <b>Combo:<\/b> every enemy you destroy without losing a life adds to your streak\. The streak multiplies your score: ×2 from 10 kills, ×3 from 25, ×4 from 50 and ×5 from 100\. Losing a life resets it \(a shield block doesn't\)\.\s*(⚡ <b>Overdrive<\/b> \(upgrade\): its bar fills as you destroy enemies and hit bosses\. When it is full, press the key or button for a few seconds of super-fire\.)?`,
  (m, o) => `🔥 <b>Combo:</b> cada enemigo que destruyes sin perder una vida suma a tu racha. La racha multiplica tu puntuación: ×2 desde 10 enemigos, ×3 desde 25, ×4 desde 50 y ×5 desde 100. Perder una vida la reinicia (un bloqueo del escudo no).${o ? " ⚡ <b>Sobrecarga</b> (mejora): su barra se llena al destruir enemigos y golpear a los jefes. Cuando está llena, pulsa la tecla o el botón para tener unos segundos de superdisparo." : ""}`);
rx(String.raw`( · )?🔥 Best streak: (\d+)`, (m, a, n) => `${a || ""}🔥 Mejor racha: ${n}`); ES["Best streak"] = "Mejor racha"; rx(String.raw`Best streak: (\d+)`, "Mejor racha: $1");
H("🔥 <b>Combo:</b> every enemy you destroy without losing a life adds to your streak (shown under your score). The streak multiplies the points of every kill, bosses included: ×2 from 10 kills, ×3 from 25, ×4 from 50 and ×5 from 100. Losing a life resets it; a shield block doesn't. Your best streak ever is shown in the hangar.",
  "🔥 <b>Combo:</b> cada enemigo que destruyes sin perder una vida suma a tu racha (se ve bajo tu puntuación). La racha multiplica los puntos de cada enemigo, jefes incluidos: ×2 desde 10, ×3 desde 25, ×4 desde 50 y ×5 desde 100. Perder una vida la reinicia; un bloqueo del escudo no. Tu mejor racha se ve en el hangar.");
H("⚡ <b>Overdrive</b> (upgrade, opens after you beat level 4): a bar under your lives fills as you destroy enemies (bigger enemies fill it more) and damage bosses. When it is full, press C / U or the ⚡ button for 3, 4 or 5 seconds of super-fire: your gun fires 2.5 times faster, shoots two extra angled bolts and keeps firing even with auto-fire off. The bar doesn't fill while overdrive is running.",
  "⚡ <b>Sobrecarga</b> (mejora, se abre al superar el nivel 4): una barra bajo tus vidas se llena al destruir enemigos (los más grandes la llenan más) y al dañar a los jefes. Cuando está llena, pulsa C / U o el botón ⚡ para tener 3, 4 o 5 segundos de superdisparo: tu arma dispara 2,5 veces más rápido, lanza dos rayos extra en diagonal y sigue disparando aunque el disparo automático esté apagado. La barra no se llena mientras dura la sobrecarga.");
H("🚀 <b>Nebula Strike: combos and Overdrive.</b> Destroy enemies without losing a life to build a 🔥 streak that multiplies your score up to ×5. After beating level 4, unlock the new ⚡ <b>Overdrive</b> upgrade: fill the bar by destroying enemies, then unleash 3–5 seconds of super-fire.",
  "🚀 <b>Nebula Strike: combos y Sobrecarga.</b> Destruye enemigos sin perder una vida para hacer una 🔥 racha que multiplica tu puntuación hasta ×5. Tras superar el nivel 4, desbloquea la nueva mejora ⚡ <b>Sobrecarga</b>: llena la barra destruyendo enemigos y desata de 3 a 5 segundos de superdisparo.");
ES["C / U"] = "C / U";
hrx(String.raw`<b>([^<]+)<\/b> ⚡ (?:Overdrive|Sobrecarga)`, "<b>$1</b> ⚡ Sobrecarga");
rx(String.raw`(💀 )?Very hard · (about 5 min|5 min)( · Boss)?`, (m, e, t, b) => `${e || ""}Muy difícil · ${t === "5 min" ? "5 min" : "unos 5 min"}${b ? " · Jefe" : ""}`);
/* 🕷️ Nano Spider Nest (js/38c-nest.js) */
Object.assign(ES, { "Auto-play": "Juego automático", "Auto-rebet": "Reapuesta automática", "Stop": "Parar", "balls": "bolas", "spins": "tiradas", "Starting…": "Empezando…",
  "Auto-play:": "Juego automático:", "Auto-rebet:": "Reapuesta automática:", "Welcome home!": "¡Bienvenido a casa!",
  "🕷️ Spin once first: it repeats your last bets.": "🕷️ Haz una tirada primero: repite tus últimas apuestas.", "Spin once first: it repeats your last bets.": "Haz una tirada primero: repite tus últimas apuestas.",
  "🕷️ Auto-play is running. Stop it first.": "🕷️ El juego automático está en marcha. Páralo primero.", "Auto-play is running. Stop it first.": "El juego automático está en marcha. Páralo primero.",
  "🔻 Wait for the balls in the air to land first.": "🔻 Espera a que caigan las bolas que están en el aire.", "Wait for the balls in the air to land first.": "Espera a que caigan las bolas que están en el aire.",
  "Auto-play finished": "Juego automático terminado", "Auto-rebet finished": "Reapuesta automática terminada", "🕷️ Auto-play finished": "🕷️ Juego automático terminado", "🕷️ Auto-rebet finished": "🕷️ Reapuesta automática terminada",
  "Balls dropped": "Bolas lanzadas", "Spins played": "Tiradas jugadas", "Total bet": "Apuesta total", "Paid back (with cashback)": "Devuelto (con reembolso)", "Profit": "Beneficio", "Loss": "Pérdida",
  "🕷️ You found the Nano Spider Nest!": "🕷️ ¡Has encontrado el Nido de Nanoarañas!", "You found the Nano Spider Nest!": "¡Has encontrado el Nido de Nanoarañas!",
  "Pays your tax bills as soon as you have the money.": "Paga tus facturas de impuestos en cuanto tienes el dinero.",
  "Accepts your Nobel Prizes for you.": "Acepta tus premios Nobel por ti.",
  "Rename it or let it rest on the 🐾 Pets page. You can still poke the nest… but not while the head is out.": "Cámbiale el nombre o déjala descansar en la página 🐾 Mascotas. Puedes seguir tocando el nido… pero no mientras asoma la cabeza.",
  "Your nano spider": "Tu nanoaraña", "Go see it →": "Ir a verla →",
  "Lives in the 🎰 Casino lobby: pays taxes, accepts Nobel Prizes and auto-plays for you.": "Vive en la entrada del 🎰 Casino: paga impuestos, acepta premios Nobel y juega por ti.",
  "Resting. No tax paying, no prizes, no auto-play.": "Descansando. No paga impuestos, no acepta premios y no juega sola.",
  "Pays each tax bill as soon as you have the money for it, with no pop-up and no pause.": "Paga cada factura de impuestos en cuanto tienes el dinero, sin ventana y sin pausa.",
  "Accepts Nobel Prizes for you, with no pop-up and no pause.": "Acepta los premios Nobel por ti, sin ventana y sin pausa.",
  "Auto-play keeps going while you're on other tabs. It stops when all games are played or you run out of money, then shows your profit or loss.": "El juego automático sigue mientras estás en otras pestañas. Para cuando se han jugado todas las partidas o te quedas sin dinero, y luego te muestra lo que has ganado o perdido.",
  "Nano spiders run around the Casino now and then. Poke the nest and the big head peeks out, but don't poke it while the head is out!": "De vez en cuando, unas nanoarañas corren por el Casino. Toca el nido y asomará la cabeza grande, ¡pero no la toques mientras está fuera!",
  "Something lives in the casino walls": "Algo vive en las paredes del casino",
  "High rollers who have seen the Rift say something skitters in the casino walls.": "Los grandes apostadores que han visto la Grieta dicen que algo correteа por las paredes del casino.",
  "Something in the walls": "Algo en las paredes", "Find the Nano Spider Nest in the Casino": "Encuentra el Nido de Nanoarañas en el Casino",
  "Don't poke the spider": "No toques a la araña", "Annoy the nano spider by poking it while its head is out": "Enfada a la nanoaraña tocándola mientras asoma la cabeza",
  "Eight arms on the lever": "Ocho patas en la palanca", "Let the spider auto-play 500 Gene Cascade spins": "Deja que la araña juegue 500 tiradas automáticas de Gene Cascade",
  "Ball dropper": "Lanzabolas", "Let the spider auto-play 500 Plinko balls": "Deja que la araña lance 500 bolas automáticas de Plinko",
  "Same again, please": "Otra de lo mismo, por favor", "Let the spider auto-rebet 300 Roulette spins": "Deja que la araña reapueste 300 tiradas de Ruleta" });
ES["High rollers who have seen the Rift say something skitters in the casino walls."] = "Los grandes apostadores que han visto la Grieta dicen que algo corretea por las paredes del casino.";
rx(String.raw`(💤 )?(.+) is resting\. Turn it back on in 🐾 Pets\.`, "$1$2 está descansando. Vuelve a activarla en 🐾 Mascotas.");
rx(String.raw`(😠 )?(.+) is annoyed! It hides for a minute\.`, "$1¡$2 se ha enfadado! Se esconde durante un minuto.");
rx(String.raw`(🕷️ )?(.+) paid a tax bill: (.+)\.`, "$1$2 ha pagado una factura de impuestos: $3.");
rx(String.raw`(🏅 )?(.+) accepted a Nobel Prize for you: \+(.+)!`, "$1¡$2 ha aceptado un premio Nobel por ti: +$3!");
rx(String.raw`([+−][^ ]+) so far`, "$1 de momento");
rx(String.raw`plays one ball at a time at (.+)`, "lanza una bola cada vez, de $1");
rx(String.raw`plays at (.+) a spin`, "juega a $1 por tirada");
rx(String.raw`plays your last bets \((.+) a spin\)`, "repite tus últimas apuestas ($1 por tirada)");
rx(String.raw`Your nano spider · together since (.+)`, "Tu nanoaraña · juntas desde el $1");
rx(String.raw`(Plinko|Gene Cascade|Roulette) · (.+)`, (m, g, w) => `${g === "Roulette" ? "Ruleta" : g} · ${w
  .replace(/^All (\d+) balls played\.$/, "Se han jugado las $1 bolas.").replace(/^All (\d+) spins played\.$/, "Se han jugado las $1 tiradas.")
  .replace("Stopped early: not enough money for the next bet.", "Parado antes de tiempo: no hay dinero para la siguiente apuesta.")
  .replace(/^Stopped: (.+) went to rest\.$/, "Parado: $1 se ha ido a descansar.").replace("Stopped because something went wrong.", "Parado porque algo ha fallado.").replace(/^Stopped\.$/, "Parado.")}`);
hrx(String.raw`Something has been living in the casino walls all along\. Meet <b(?: data-noi18n)?>(.+?)<\/b>, a nano spider with a very tidy mind\. It's your pet now\.`,
  "Algo llevaba todo este tiempo viviendo en las paredes del casino. Te presentamos a <b data-noi18n>$1</b>, una nanoaraña muy ordenada. Ahora es tu mascota.");
hrx(String.raw`🧾 Pays your tax bills as soon as you have the money\.`, "🧾 Paga tus facturas de impuestos en cuanto tienes el dinero.");
hrx(String.raw`🏅 Accepts your Nobel Prizes for you\.`, "🏅 Acepta tus premios Nobel por ti.");
hrx(String.raw`🕷️ Adds <b>Auto-play<\/b> to Plinko and Gene Cascade, and <b>Auto-rebet<\/b> to Roulette\.`, "🕷️ Añade <b>Juego automático</b> a Plinko y Gene Cascade, y <b>Reapuesta automática</b> a la Ruleta.");
hrx(String.raw`🔻🧬 <b>Auto-play<\/b> in Plinko and Gene Cascade: pick 10 to 200 games; it plays them at your current bet\.`, "🔻🧬 <b>Juego automático</b> en Plinko y Gene Cascade: elige de 10 a 200 partidas y las juega con tu apuesta actual.");
hrx(String.raw`🎡 <b>Auto-rebet<\/b> in Roulette: repeats your last bets for 10 to 100 spins\.`, "🎡 <b>Reapuesta automática</b> en la Ruleta: repite tus últimas apuestas durante 10 a 100 tiradas.");
hrx(String.raw`💤 <b>Resting\.<\/b> It doesn't pay taxes, accept prizes or auto-play\.`, "💤 <b>Descansando.</b> No paga impuestos, no acepta premios y no juega sola.");
hrx(String.raw`🕷️ <b>(Auto-rebetting|Auto-playing) (Plinko|Gene Cascade|Roulette):<\/b> (\d+) \/ (\d+)`, (m, a, g, x, y) => `🕷️ <b>${a === "Auto-rebetting" ? "Reapostando" : "Jugando"} ${g === "Roulette" ? "a la Ruleta" : `a ${g}`}:</b> ${x} / ${y}`);
hrx(String.raw`🧾 <b>Waiting to pay a tax bill<\/b> \((.+?)\) as soon as you have the money\.`, "🧾 <b>Esperando para pagar una factura de impuestos</b> ($1) en cuanto tengas el dinero.");
hrx(String.raw`👀 <b>Watching the casino\.<\/b> Ready to pay taxes, accept prizes and auto-play\.`, "👀 <b>Vigilando el casino.</b> Lista para pagar impuestos, aceptar premios y jugar por ti.");
hrx(String.raw`\{i\} Taxes paid: <b>([\d.,]+)<\/b> \((.+?)\)`, "{i} Impuestos pagados: <b>$1</b> ($2)");
hrx(String.raw`\{i\} Nobel Prizes: <b>([\d.,]+)<\/b>`, "{i} Premios Nobel: <b>$1</b>");
hrx(String.raw`🔻 Plinko: <b>([\d.,]+)<\/b>`, "🔻 Plinko: <b>$1</b>"); hrx(String.raw`🧬 Slots: <b>([\d.,]+)<\/b>`, "🧬 Tragaperras: <b>$1</b>");
hrx(String.raw`🎡 Roulette: <b>([\d.,]+)<\/b>`, "🎡 Ruleta: <b>$1</b>"); hrx(String.raw`👆 Pokes: <b>([\d.,]+)<\/b>`, "👆 Toques: <b>$1</b>");
hrx(String.raw`(🕷️ )?<span>(.+?)<\/span> plays one ball at a time at (.+)`, "$1<span>$2</span> lanza una bola cada vez, de $3");
hrx(String.raw`(🕷️ )?<span>(.+?)<\/span> plays at (.+) a spin`, "$1<span>$2</span> juega a $3 por tirada");
hrx(String.raw`(🕷️ )?<span>(.+?)<\/span> plays your last bets \((.+) a spin\)`, "$1<span>$2</span> repite tus últimas apuestas ($3 por tirada)");
Object.assign(ES, { "Nobel Prizes": "Premios Nobel", "Pokes": "Toques", "Taxes paid": "Impuestos pagados", "Slots": "Tragaperras",
  "Auto-playing Plinko": "Jugando a Plinko", "Auto-playing Gene Cascade": "Jugando a Gene Cascade", "Auto-rebetting Roulette": "Reapostando a la Ruleta",
  "Auto-playing Plinko:": "Jugando a Plinko:", "Auto-playing Gene Cascade:": "Jugando a Gene Cascade:", "Auto-rebetting Roulette:": "Reapostando a la Ruleta:",
  "Something has been living in the casino walls all along. Meet": "Algo llevaba todo este tiempo viviendo en las paredes del casino. Te presentamos a",
  ", a nano spider with a very tidy mind. It's your pet now.": ", una nanoaraña muy ordenada. Ahora es tu mascota." });
rx(String.raw`Free chips: every ([\d.,]+) min → every ([\d.,]+) min`, (m, a, b) => `Fichas gratis: cada ${a.replace(".", ",")} min → cada ${b.replace(".", ",")} min`);
H("🕷️ <b>The last pet is here: the Nano Spider Nest!</b> Something lives in the 🎰 Casino walls, but only high rollers (Gambler level 50) who have opened the 🌀 Rift will find it. Poke the nest until the big head peeks out and it's yours. It pays your tax bills as soon as you have the money, accepts Nobel Prizes for you, and adds 🕷️ <b>Auto-play</b> to Plinko and Gene Cascade (up to 200 games) and <b>Auto-rebet</b> to Roulette (up to 100 spins), even while you're on other tabs. Tiny nano spiders now run around the Casino too.",
  "🕷️ <b>¡Llega la última mascota: el Nido de Nanoarañas!</b> Algo vive en las paredes del 🎰 Casino, pero solo los grandes apostadores (nivel de jugador 50) que han abierto la 🌀 Grieta lo encontrarán. Toca el nido hasta que asome la cabeza grande y será tuyo. Paga tus facturas de impuestos en cuanto tienes el dinero, acepta los premios Nobel por ti y añade 🕷️ <b>Juego automático</b> a Plinko y Gene Cascade (hasta 200 partidas) y <b>Reapuesta automática</b> a la Ruleta (hasta 100 tiradas), incluso mientras estás en otras pestañas. Ahora también corren nanoarañas por el Casino.");
H("🏆 5 new achievements for the Nano Spider Nest.",
  "🏆 5 logros nuevos para el Nido de Nanoarañas.");
H("🕷️ <b>Nano Spider Nest</b> (the 5th pet): it appears in the 🎰 Casino lobby once the 🌀 Rift is open and you are Gambler level 50. Poke it 10–20 times until the big head peeks out: the first peek makes it yours (poking while the head is out annoys it, and it hides for a minute). While Active it pays each tax bill as soon as you have the money for it, accepts Nobel Prizes for you (no pop-ups, no pauses), and adds <b>Auto-play</b> to Plinko and Gene Cascade (10–200 games at your current bet) and <b>Auto-rebet</b> to Roulette (your last bets, 10–100 spins). Auto-play keeps going on other tabs; it stops when the games are done or the money runs out and then shows your profit or loss. While it runs you can't play by hand or switch tables.",
  "🕷️ <b>Nido de Nanoarañas</b> (la 5.ª mascota): aparece en la entrada del 🎰 Casino cuando la 🌀 Grieta está abierta y tienes nivel de jugador 50. Tócalo de 10 a 20 veces hasta que asome la cabeza grande: la primera vez que asoma, es tuyo (si lo tocas mientras la cabeza está fuera, se enfada y se esconde durante un minuto). Mientras está activo, paga cada factura de impuestos en cuanto tienes el dinero, acepta los premios Nobel por ti (sin ventanas ni pausas) y añade <b>Juego automático</b> a Plinko y Gene Cascade (de 10 a 200 partidas con tu apuesta actual) y <b>Reapuesta automática</b> a la Ruleta (tus últimas apuestas, de 10 a 100 tiradas). El juego automático sigue en otras pestañas; para cuando se acaban las partidas o el dinero y luego te muestra lo que has ganado o perdido. Mientras está en marcha no puedes jugar a mano ni cambiar de mesa.");
/* 🔊 sound (js/22c-audio.js) */
Object.assign(ES, { "Sound": "Sonido", "Sound effects": "Efectos de sonido", "Mute all sound": "Silenciar todo el sonido", "Sound effects volume": "Volumen de los efectos de sonido" });
H("🔊 <b>The game has sound!</b> Buttons, tabs, pop-ups, the coin, purchases, money milestones, level-ups, achievements, warnings and tax bills; every 🎰 casino game (chips, cards, Plinko pegs, slot reels, the roulette ball, wins and jackpots); 🚀 Nebula Strike, 🏎️ Rush Hour and ⛏️ the Gold Mine; 🌌 space launches, Rift scans and warps; and your 🐾 pets. Change the volume or mute everything in ⚙️ Settings → Sound.",
  "🔊 <b>¡El juego tiene sonido!</b> Botones, pestañas, ventanas, la moneda, las compras, las cifras de dinero, las subidas de nivel, los logros, los avisos y las facturas de impuestos; todos los juegos del 🎰 casino (fichas, cartas, los clavos del Plinko, los rodillos, la bola de la ruleta, los premios y los botes); 🚀 Nebula Strike, 🏎️ Rush Hour y ⛏️ la Mina de oro; los lanzamientos 🌌 espaciales, los escaneos y saltos de la Grieta; y tus 🐾 mascotas. Cambia el volumen o silencia todo en ⚙️ Ajustes → Sonido.");
H("⚡ Smoother play: Plinko with many balls and casino auto-play use much less CPU, and the sound engine rests when nothing is playing.",
  "⚡ Juego más fluido: Plinko con muchas bolas y el juego automático del casino gastan mucha menos CPU, y el motor de sonido descansa cuando no suena nada.");
H("🪙 Cleaner coin lists: the money hover box, “How the coins work” and the Wiki show the coins without the small medal icons.",
  "🪙 Listas de monedas más limpias: el cuadro al pasar sobre tu dinero, «Cómo funcionan las monedas» y la Wiki muestran las monedas sin los pequeños iconos de medallas.");
/* 🤖 Digy restocks gold mines */
Object.assign(ES, { "He keeps your ⛏️ Gold Mines (Income → Special businesses) open: when one runs out of gold, he buys a new one as soon as you have the money.":
  "Mantiene abiertas tus ⛏️ minas de oro (Ingresos → Negocios especiales): cuando una se queda sin oro, compra una nueva en cuanto tengas el dinero." });
Object.assign(ES, { "Mines bought": "Minas compradas", "A gold mine ran out of gold and closed. You can buy a new one.": "Una mina de oro se ha quedado sin oro y ha cerrado. Puedes comprar una nueva." });
rx(String.raw`(.+) bought a new gold mine for (.+)\.`, "$1 ha comprado una mina de oro nueva por $2.");
rx(String.raw`(.+) bought (\d+) new gold mines for (.+)\.`, "$1 ha comprado $2 minas de oro nuevas por $3.");
H("🤖 <b>Digy</b> now also keeps your ⛏️ Gold Mines (💰 Income → Special businesses) open: when a mine runs out of gold, he buys a new one as soon as you have the money.",
  "🤖 <b>Digy</b> ahora también mantiene abiertas tus ⛏️ minas de oro (💰 Ingresos → Negocios especiales): cuando una mina se queda sin oro, compra una nueva en cuanto tengas el dinero.");
H("🚀 Nebula Strike: Levels 2 and 3 are 30 seconds shorter before the boss arrives.",
  "🚀 Nebula Strike: los niveles 2 y 3 son 30 segundos más cortos hasta que llega el jefe.");
H("🏎️ Rush Hour: the 🧲 magnet (the upgrade and the pick-up) now also pulls in fuel cans, shields and nitro, not just coins.",
  "🏎️ Rush Hour: el 🧲 imán (la mejora y el objeto) ahora también atrae bidones de gasolina, escudos y nitro, no solo monedas.");
H("🐶 Two new profile pictures: the Champion bulldog and the Tycoon lion (they replace the Painter mouse and the Bunny gambler).",
  "🐶 Dos fotos de perfil nuevas: el Bulldog campeón y el León magnate (sustituyen al Ratón pintor y al Conejo apostador).");
Object.assign(ES, { "No unlocked collections here yet.": "Aún no hay colecciones desbloqueadas aquí.", "Nothing left to unlock here!": "¡Aquí no queda nada por desbloquear!" });
H("🛡️ Three more profile pictures, free for everyone: the Rift Warden, the Ancient One and the Street racer.",
  "🛡️ Tres fotos de perfil más, gratis para todos: el Guardián de la Grieta, el Ancestral y el Piloto callejero.");
H("🎁 Rewards: new filter to show only the collections you've ✅ unlocked or the ones still 🔒 locked, with a count on each.",
  "🎁 Recompensas: nuevo filtro para ver solo las colecciones ✅ desbloqueadas o las que siguen 🔒 bloqueadas, con el número de cada una.");
/* 👑 Nebula Strike level 6 */
Object.assign(ES, { "The Boss Graveyard": "El cementerio de jefes", "Scrap King": "Rey Chatarra", "☠️ Extreme": "☠️ Extremo", "Extreme": "Extremo", "about 7 min": "unos 7 min",
  "Scrap King bolts on the Taxman's vault!": "¡El Rey Chatarra se atornilla la cámara acorazada del Recaudador!",
  "Scrap King raises the pirate flag!": "¡El Rey Chatarra iza la bandera pirata!", "Scrap King goes all in!": "¡El Rey Chatarra lo da todo!", "Scrap King is back!": "¡El Rey Chatarra ha vuelto!" });
rx(String.raw`(?:☠️ )?Extreme · about 7 min · Boss`, "Extremo · unos 7 min · Jefe");
rx(String.raw`([\d.,]+) stardust · 🎁 a special reward is coming soon`, "$1 de polvo estelar · 🎁 pronto habrá una recompensa especial");
rx(String.raw`(?:✨ )?([\d.,]+) \(🎁 special reward coming soon\)`, "$1 (🎁 recompensa especial muy pronto)");
H(`👑 <b>Level 6: The Boss Graveyard</b>: 2 minutes of busy waves among junk asteroids, wrecks and broken girders (they can't be destroyed), then the <b>Scrap King</b>: the Scrap Crab rebuilt from the wrecks of the other bosses. He has 4 phases and a new look in each; at 80%, 60% and 40% health he pulls back for 2 seconds to bolt on new parts (he can't be hurt meanwhile), and the last phase is twice as long as the others. All his attacks are a bit faster than the originals, and his claw dash reaches all the way to the left edge of the screen.`,
  `👑 <b>Nivel 6: El cementerio de jefes</b>: 2 minutos de oleadas intensas entre asteroides de chatarra, restos y vigas rotas (no se pueden destruir), y después el <b>Rey Chatarra</b>: el Cangrejo Chatarra reconstruido con los restos de los demás jefes. Tiene 4 fases y un aspecto nuevo en cada una; al 80 %, 60 % y 40 % de vida se retira 2 segundos para atornillarse piezas nuevas (mientras tanto no se le puede dañar), y la última fase dura el doble que las demás. Todos sus ataques son algo más rápidos que los originales y su embestida con las pinzas llega hasta el borde izquierdo de la pantalla.`);
H("🐝 Phase 1: the Hive Queen's acid attacks, plus a big wave of wasps.", "🐝 Fase 1: los ataques de ácido de la Reina de la Colmena, más una gran oleada de avispas.");
H("🧾 Phase 2: the Taxman's volleys, coins and gold laser. 8 rocks orbit him: 2 hits each, they block your shots and hurt to touch; break them all and they come back 3 seconds later. They drop stardust and fill ⚡ overdrive faster.",
  "🧾 Fase 2: las ráfagas, monedas y láser dorado del Recaudador. 8 rocas giran a su alrededor: aguantan 2 impactos, bloquean tus disparos y hacen daño al tocarlas; si las rompes todas, vuelven 3 segundos después. Sueltan polvo estelar y llenan la ⚡ sobrecarga más rápido.");
H("🏴‍☠️ Phase 3: starts with the barrage (find the gaps), then both pirate bosses' attacks, and he calls in a pirate gunboat from time to time.",
  "🏴‍☠️ Fase 3: empieza con el bombardeo (busca los huecos), luego usa los ataques de los dos jefes piratas y de vez en cuando llama a una cañonera pirata.");
H("🔥 Phase 4: everything at once, with the orbiting rocks back.", "🔥 Fase 4: todo a la vez, y vuelven las rocas en órbita.");
H("👑 <b>Nebula Strike: Level 6, The Boss Graveyard!</b> Fight through 2 minutes of junk and wrecks, then face the <b>Scrap King</b>: the Scrap Crab rebuilt from the wrecks of the other bosses, with 4 phases, a new look in each and the attacks of every boss you've beaten. Watch out for his orbiting rocks.",
  "👑 <b>Nebula Strike: ¡nivel 6, El cementerio de jefes!</b> Ábrete paso durante 2 minutos entre chatarra y restos, y enfréntate al <b>Rey Chatarra</b>: el Cangrejo Chatarra reconstruido con los restos de los demás jefes, con 4 fases, un aspecto nuevo en cada una y los ataques de todos los jefes que has vencido. Cuidado con sus rocas en órbita.");
/* 🗑️ Nebula Strike: the Junkyard */
Object.assign(ES, { "Junkyard upgrades": "Mejoras del Desguace", "Double shield": "Escudo doble", "Shield fury": "Furia del escudo", "Scrap hull": "Casco de chatarra", "Last stand": "Última resistencia",
  "Overcharged core": "Núcleo sobrecargado", "Opening shield": "Escudo inicial", "Bought": "Comprada", "Beat level 6 first": "Supera antes el nivel 6",
  "Two shield charges: use them one after the other; each recharges on its own, and when both are used up the first one recharges 2× faster": "Dos cargas de escudo: úsalas una tras otra; cada una se recarga por separado y, cuando gastas las dos, la primera se recarga el doble de rápido",
  "+35% damage while your shield is up and for 3 seconds after it ends": "+35 % de daño mientras tu escudo está activo y durante 3 segundos después",
  "+1 life": "+1 vida", "+8% damage for every life you have lost": "+8 % de daño por cada vida perdida",
  "Overdrive charges 1.5× faster": "La sobrecarga se llena 1,5 veces más rápido",
  "Every run starts with a shield that blocks the first hit (your normal shield stays ready)": "Cada partida empieza con un escudo que bloquea el primer golpe (tu escudo normal sigue listo)",
  "Scrap the King": "Destrona al Rey", "Beat the Scrap King in level 6 of Nebula Strike": "Derrota al Rey Chatarra en el nivel 6 de Nebula Strike",
  "Junkyard skin: On": "Aspecto del Desguace: activado", "Junkyard skin: Off": "Aspecto del Desguace: desactivado",
  "Junkyard ship skins and 🗑️ Junkyard upgrades unlocked! Find them in the 🛸 Hangar and ⬆️ Upgrades.": "¡Aspectos de nave y 🗑️ mejoras del Desguace desbloqueados! Están en el 🛸 Hangar y en ⬆️ Mejoras." });
rx(String.raw`(Dart|Bulwark|Sovereign): (Double shield|Shield fury|Scrap hull|Last stand|Overcharged core|Opening shield)!`, (m, a, b) => `${a}: ${ES[b]}!`);
rx(String.raw`The (Sparrow) has no Junkyard upgrades\. The Dart, Bulwark and Sovereign each have two\.`, "La $1 no tiene mejoras del Desguace. La Dart, la Bulwark y la Sovereign tienen dos cada una.");
hrx(String.raw`Unique upgrades for each ship, salvaged from the Boss Graveyard\. One level each: (.+)`, "Mejoras únicas para cada nave, rescatadas del Cementerio de jefes. Un nivel cada una: $1");
rx(String.raw`Buy · ([\d.,]+) \+ 🪙 (.+)`, "Comprar · $1 + 🪙 $2");
hrx(String.raw`First clear: 🎨 <b>3 Junkyard ship skins<\/b> \+ 🗑️ <b>Junkyard upgrades<\/b> \+ (.+)`, "Primera victoria: 🎨 <b>3 aspectos de nave del Desguace</b> + 🗑️ <b>mejoras del Desguace</b> + $1");
rx(String.raw`(?:🎨 )?3 ship skins \+ 🗑️ Junkyard upgrades \+ ✨ ([\d.,]+)`, "3 aspectos de nave + 🗑️ mejoras del Desguace + ✨ $1");
H(`🗑️ <b>Junkyard</b> (opens with the first clear of level 6): a 🎨 Junkyard skin for the Dart, Bulwark and Sovereign (turn it on or off in the 🛸 Hangar), and two unique upgrades for each of those ships in ⬆️ Upgrades. Each has one level and costs ✨ 5,000 stardust + 🪙 1 gcoin.`,
  `🗑️ <b>Desguace</b> (se abre con la primera victoria en el nivel 6): un 🎨 aspecto del Desguace para la Dart, la Bulwark y la Sovereign (actívalo o desactívalo en el 🛸 Hangar) y dos mejoras únicas para cada una de esas naves en ⬆️ Mejoras. Cada una tiene un nivel y cuesta ✨ 5.000 de polvo estelar + 🪙 1 gcoin.`);
H("🗑️ <b>Nebula Strike: the Junkyard!</b> Beat the Scrap King once to unlock 🎨 Junkyard skins for the Dart, Bulwark and Sovereign (on or off in the Hangar) and 2 unique upgrades for each of them: Double shield and Shield fury (Dart), Scrap hull and Last stand (Bulwark), Overcharged core and Opening shield (Sovereign). Plus a new achievement for beating the Scrap King.",
  "🗑️ <b>Nebula Strike: ¡el Desguace!</b> Vence una vez al Rey Chatarra para desbloquear 🎨 aspectos del Desguace para la Dart, la Bulwark y la Sovereign (actívalos o desactívalos en el Hangar) y 2 mejoras únicas para cada una: Escudo doble y Furia del escudo (Dart), Casco de chatarra y Última resistencia (Bulwark), Núcleo sobrecargado y Escudo inicial (Sovereign). Además, un logro nuevo por vencer al Rey Chatarra.");
H("⛶ Nebula Strike: the full-screen key is now <b>O</b> (Rush Hour still uses F).",
  "⛶ Nebula Strike: la tecla de pantalla completa ahora es la <b>O</b> (Rush Hour sigue usando la F).");
Object.assign(ES, { "Music": "Música", "Music volume": "Volumen de la música" });
H("🎵 <b>Music!</b> Nebula Strike level 6 now has its own music, with a separate track for the Scrap King fight. Set the music volume in ⚙️ Settings → Sound (Mute all sound mutes it too). More music is coming to the other levels and the game.",
  "🎵 <b>¡Música!</b> El nivel 6 de Nebula Strike ya tiene su propia música, con otra pista para el combate contra el Rey Chatarra. Ajusta el volumen de la música en ⚙️ Ajustes → Sonido (Silenciar todo el sonido también la silencia). Pronto habrá música en los demás niveles y en el resto del juego.");
H("🎵 Every Nebula Strike level has music now.",
  "🎵 Ahora todos los niveles de Nebula Strike tienen música.");
H("💰 Income page: business and worker earnings, and the trait a Copycat is copying, no longer disappear when you hire, fire or open a business. They keep the last value until the next update.",
  "💰 Página de ingresos: las ganancias de los negocios y trabajadores, y el rasgo que copia un Imitador, ya no desaparecen al contratar, despedir o abrir un negocio. Mantienen el último valor hasta la siguiente actualización.");
Object.assign(ES, { "Sort:": "Ordenar:", "Sort": "Ordenar", "Ordenar": "Ordenar", "/ sec": "/ s", "Hired": "Contratación", "Trait": "Rasgo", "Base": "Base", "Worker": "Trabajador" });
H("👷 Income page: workers now show their base value in its own column (next to their earnings), and you can sort them by hiring order, trait or base.",
  "👷 Página de ingresos: los trabajadores muestran ahora su valor base en una columna propia (junto a sus ganancias), y puedes ordenarlos por orden de contratación, rasgo o base.");
H("👷 Hiring cards now always keep the same size, so they don't jump around when you ask for new options.",
  "👷 Las tarjetas de contratación mantienen siempre el mismo tamaño, así que ya no saltan al pedir nuevas opciones.");
H("👑 Scrap King: his claw dash now reaches all the way to the left edge (no more hiding in the corner), and his last phase lasts twice as long.",
  "👑 Rey Chatarra: su embestida con las pinzas llega ahora hasta el borde izquierdo (ya no vale esconderse en la esquina) y su última fase dura el doble.");
Object.assign(ES, { "Change": "Cambiar", "Choose a new accountant (free)": "Elige un nuevo contable (gratis)", "Choose a new HR manager (free)": "Elige un nuevo responsable de RR. HH. (gratis)",
  "🔄 You can also replace the accountant or HR of any business: press Change next to them on its card.": "🔄 También puedes sustituir al contable o a RR. HH. de cualquier negocio: pulsa Cambiar junto a ellos en su tarjeta.",
  "🧑‍💼 Owning the Recruitment Agency also lets you replace the accountant or HR of any business: press 🔄 Change next to them on the business card and pick a new one (costs the same as hiring one worker there).":
    "🧑‍💼 Tener la Agencia de reclutamiento también te permite sustituir al contable o a RR. HH. de cualquier negocio: pulsa 🔄 Cambiar junto a ellos en la tarjeta del negocio y elige uno nuevo (cuesta lo mismo que contratar a un trabajador allí)." });
rx(String.raw`Choose a new accountant \((${NUM}) money\)`, "Elige un nuevo contable (cuesta $1)");
rx(String.raw`Choose a new HR manager \((${NUM}) money\)`, "Elige un nuevo responsable de RR. HH. (cuesta $1)");
rx(String.raw`New accountant: (.+)\.`, (m, n) => `Nuevo contable: ${ES[n] || n}.`);
rx(String.raw`New HR manager: (.+)\.`, (m, n) => `Nuevo responsable de RR. HH.: ${ES[n] || n}.`);
H("🧑‍💼 Recruitment Agency: once you own it, you can replace the accountant or HR of any business with 🔄 Change on its card (costs the same as hiring one worker there).",
  "🧑‍💼 Agencia de reclutamiento: cuando la tengas, podrás sustituir al contable o a RR. HH. de cualquier negocio con 🔄 Cambiar en su tarjeta (cuesta lo mismo que contratar a un trabajador allí).");
H("🕷️ Nano Spider Nest: fixed the nest sometimes missing from the Casino lobby (after loading the game or opening the Casino).",
  "🕷️ Nido de Nanoarañas: corregido que el nido a veces no apareciera en la sala del casino (al cargar el juego o abrir el Casino).");
Object.assign(ES, { "Rematch": "Revancha", "Change game": "Cambiar juego", "Leave": "Salir", "Send offer": "Enviar oferta", "Get ready!": "¡Prepárate!",
  "The lobby has closed.": "La sala se ha cerrado." });
H("⚔️ <b>Duel lobby!</b> After a duel you and your friend stay together: press 🔁 Rematch (same game and bet), 🎮 Change game (any game or bet) or 🚪 Leave. If you both press Rematch, the next game starts after a 3-second countdown. The lobby shows your session score and the money won or lost, and closes after a minute without a new game.",
  "⚔️ <b>¡Sala de duelos!</b> Después de un duelo, tu amigo y tú seguís juntos: pulsa 🔁 Revancha (mismo juego y apuesta), 🎮 Cambiar juego (cualquier juego o apuesta) o 🚪 Salir. Si los dos pulsáis Revancha, la siguiente partida empieza tras una cuenta atrás de 3 segundos. La sala muestra el marcador de la sesión y el dinero ganado o perdido, y se cierra tras un minuto sin nueva partida.");
H("🔁 After a duel you both stay in a lobby: 🔁 Rematch (same game and bet), 🎮 Change game (any game or bet) or 🚪 Leave. The other player accepts, or presses the same; the next game starts after a 3-second countdown. An offer expires after 30 seconds, and the lobby closes when someone leaves, is away for 30 seconds or after a minute without a new game. The lobby shows your session score and the money won or lost against that friend.",
  "🔁 Después de un duelo os quedáis los dos en una sala: 🔁 Revancha (mismo juego y apuesta), 🎮 Cambiar juego (cualquier juego o apuesta) o 🚪 Salir. El otro jugador acepta, o pulsa lo mismo; la siguiente partida empieza tras una cuenta atrás de 3 segundos. Una oferta caduca a los 30 segundos, y la sala se cierra cuando alguien sale, se ausenta 30 segundos o tras un minuto sin nueva partida. La sala muestra el marcador de la sesión y el dinero ganado o perdido contra ese amigo.");
H("🧬 Casino: Gene Cascade is now hidden in the lobby until you unlock it, and it's never your 🔥 Hot Table before then (you get another game instead).",
  "🧬 Casino: Gene Cascade ya no aparece en la sala hasta que lo desbloquees, y antes de eso nunca te sale en las 🔥 Mesas calientes (te toca otro juego)."); 
rx(String.raw`Table minimum: (${NUM}) per spot\.`, "Mínimo de la mesa: $1 por casilla.");
H("🎡 Roulette: free chips below the table's minimum bet can no longer be placed (they're hidden at that table).",
  "🎡 Ruleta: ya no se pueden poner fichas gratis por debajo de la apuesta mínima de la mesa (no aparecen en esa mesa).");
H("🎡 Roulette: the wheel now stays in place: the result panel next to it has a fixed size, so long messages (wins, cashback, level ups) no longer push it around.",
  "🎡 Ruleta: la rueda ya no se mueve: el panel de resultados tiene un tamaño fijo, así que los mensajes largos (premios, reembolso, subidas de nivel) ya no la desplazan.");
H("🧹 Steadier screens: the Investing page no longer jumps down a moment after opening, Blackjack and Hold'em tables keep their full size while you bet (the buttons don't move when the cards are dealt), and Plinko's buttons no longer shift when balls are in the air.",
  "🧹 Pantallas más estables: la página de Inversiones ya no salta hacia abajo un momento después de abrirla, las mesas de Blackjack y Hold'em mantienen su tamaño mientras apuestas (los botones no se mueven al repartir) y los botones de Plinko ya no se desplazan con bolas en el aire.");
H("Every ship has its own upgrades. They are paid with <span>✨</span> stardust. Switch any bought upgrade ⛔ off (and back on) for a challenge run.",
  "Cada nave tiene sus propias mejoras. Se pagan con <span>✨</span> polvo estelar. Desactiva ⛔ (y vuelve a activar) cualquier mejora comprada para una partida de desafío.");
Object.assign(ES, { "Switch this upgrade off for this ship": "Desactivar esta mejora en esta nave", "Switch this upgrade back on": "Volver a activar esta mejora" });
H("⛔ Nebula Strike: you can now switch any bought upgrade off (and back on) for each ship in ⬆️ Upgrades, including the Junkyard ones, for challenge runs.",
  "⛔ Nebula Strike: ahora puedes desactivar (y volver a activar) cualquier mejora comprada de cada nave en ⬆️ Mejoras, incluidas las del Desguace, para partidas de desafío.");
/* 🏷️ wiki: worker labels */
Object.assign(ES, {
  "Worker labels (what you see next to a worker)": "Etiquetas de los trabajadores (lo que ves junto a cada trabajador)",
  "Label": "Etiqueta",
  "Meaning": "Significado",
  "boosted": "potenciado",
  "A Leader doubled this worker\"s income this second.": "Un Líder ha duplicado los ingresos de este trabajador en este segundo.",
  "mentored": "tutelado",
  "A Mentor doubled the lowest-paid worker: this one.": "Un Mentor ha duplicado al trabajador que menos gana: este.",
  "served": "atendido",
  "A Concierge doubled this worker: each Concierge doubles the 2 best-paid co-workers, so the top earners can be doubled several times.": "Un Conserje ha duplicado a este trabajador: cada Conserje duplica a los 2 compañeros que más ganan, así que los que más ganan pueden duplicarse varias veces.",
  "off duty": "fuera de servicio",
  "Only 5 Concierges per hotel can work at once (Copycats copying a Concierge count too). A Copycat won't copy a Concierge when 5 are already working; it only does (and goes off duty) when there's nobody else to copy. Off duty means it earns its own pay but boosts nobody.": "Solo 5 Conserjes por hotel pueden trabajar a la vez (los Imitadores que copian a un Conserje también cuentan). Un Imitador no copia a un Conserje si ya hay 5 trabajando; solo lo hace (y queda fuera de servicio) cuando no hay nadie más a quien copiar. Fuera de servicio significa que cobra su sueldo pero no potencia a nadie.",
  "50–200%": "50–200 %",
  "An Apprentice: starts at half pay and gets better every minute, up to double.": "Un Aprendiz: empieza cobrando la mitad y mejora cada minuto, hasta el doble.",
  "awake or sleepy": "despierto o con sueño",
  "Night owls and morning people: double pay for 10 seconds, then half pay for 10 seconds.": "Nocturnos y madrugadores: sueldo doble durante 10 segundos y luego la mitad durante 10 segundos.",
  "quick!": "¡rápido!",
  "Quick hands: double pay every 5th second.": "Manos rápidas: sueldo doble cada 5 segundos.",
  "VIP tip!": "¡propina VIP!",
  "A VIP guest tipped: ×20 this second.": "Un cliente VIP ha dejado propina: ×20 en este segundo.",
  "scammed! / 🚔 caught!": "¡estafa! / 🚔 ¡pillado!",
  "A Scammer: sometimes triple pay, sometimes caught and losing three times the pay.": "Un Estafador: a veces cobra el triple y a veces lo pillan y pierde el triple de su sueldo.",
  "bullied": "acosado",
  "A Bully took this worker\"s pay this second.": "Un Matón se ha quedado con el sueldo de este trabajador en este segundo.",
  "slacking / 🧹 kept busy": "escaqueándose / 🧹 ocupado",
  "A Lazy worker earned nothing; a Cleaner kept a Lazy worker busy so they earned normally.": "Un Vago no ha ganado nada; un Limpiador ha mantenido ocupado a un Vago para que gane lo normal.",
  "burnt out": "quemado",
  "A Hard worker needs 10 seconds of rest and earns nothing.": "Un Currante necesita 10 segundos de descanso y no gana nada.",
  "complaint": "queja",
  "An Overcharger got a complaint: nothing for 15 seconds.": "Un Clavador ha recibido una queja: nada durante 15 segundos.",
  "as ⭐ Leader (Copycat)": "como ⭐ Líder (Imitador)",
  "A Copycat copies the trait of a co-worker and works exactly like it (it picks someone new every now and then).": "Un Imitador copia el rasgo de un compañero y funciona exactamente igual (de vez en cuando elige a otro)."
});
Object.assign(ES, { "A Leader doubled this worker's income this second.": "Un Líder ha duplicado los ingresos de este trabajador en este segundo.",
  "A Bully took this worker's pay this second.": "Un Matón se ha quedado con el sueldo de este trabajador en este segundo." });
H("🛎️ Hotels: a Copycat no longer copies a Concierge when 5 Concierges are already working. It copies someone else instead, and only goes 🛎️ off duty when there's nobody else to copy.",
  "🛎️ Hoteles: un Imitador ya no copia a un Conserje si ya hay 5 Conserjes trabajando. Copia a otro, y solo queda 🛎️ fuera de servicio cuando no hay nadie más a quien copiar.");
// 📰 patch note
H("🌌 New in 🚢 Logistics: <b>Space</b>! Logistics now has two pages, 🌍 Earth (everything you know) and 🌌 Space. Build the 🚀 Space Mission Center to get your first spaceship and open the star map.",
  "🌌 Novedad en 🚢 Logística: ¡<b>Espacio</b>! Logística tiene ahora dos páginas: 🌍 Tierra (todo lo que ya conoces) y 🌌 Espacio. Construye el 🚀 Centro de Misiones Espaciales para conseguir tu primera nave y abrir el mapa estelar.");
ES["👽 Send ships to explore unknown systems and meet 6 alien races. Each one has its own tastes: send them the gifts they ask for (money, ore, paintings, stardust and more) to grow your friendship from Contacted to Allies."] =
  "👽 Envía naves a explorar sistemas desconocidos y conoce a 6 razas alienígenas. Cada una tiene sus gustos: mándales los regalos que piden (dinero, mineral, cuadros, polvo estelar y más) para que vuestra amistad pase de Contactada a Aliada.";
ES["📦 Your ships come back with alien goods. Ships keep flying while the game is closed, and a prestige never resets your alien friends."] =
  "📦 Tus naves vuelven con bienes alienígenas. Las naves siguen volando con el juego cerrado, y un prestigio nunca reinicia a tus amigos alienígenas.";

/* 🛰️ satellite card */
Object.assign(ES, { "Satellite": "Satélite", "in orbit": "en órbita", "Max 1 · works on its own, no agent needed · permanent bonuses": "Máx. 1 · funciona solo, sin agente · bonificaciones permanentes",
  "Cargo plane contracts pay +5%": "Los contratos de avión de carga pagan un +5 %", "Tanker contracts take 10% less time": "Los contratos de petrolero tardan un 10 % menos",
  "Broken trucks repair themselves for free after 5 seconds": "Los camiones averiados se reparan solos y gratis a los 5 segundos" });
rx(String.raw`Space missions fail 5% less often \((\d+)% instead of (\d+)%\)`, "Las misiones espaciales fallan un 5 % menos ($1 % en vez de $2 %)");
rx(String.raw`Launch (.+)`, "Lanzar $1");

/* ===================== generic fallbacks (keep these last) ===================== */
// a message made of several sentences: each sentence on its own ("You lost 1000. Cashback +99.")
ES_RX.push([/^(.+?[.!?)])\s+(\S.*)$/s, (s) => {
  const parts = s.split(/(?<=[.!?)])\s+(?=\S)/);
  if (parts.length < 2) return null;
  const out = [];
  for (const p of parts) { const x = esq(p); if (x == null) return null; out.push(x); }
  return out.join(" ");
}]);
// markup with short pieces of text ("✖ Release<small>all cards</small>", "{i}All <span>26/182</span>"): each piece on its own
ES_HTML_RX.push([/^[\s\S]*$/, (key) => {
  const bits = key.split(/(<[^>]+>|\{i\})/);
  let any = false;
  for (let i = 0; i < bits.length; i += 2) {
    if (!LETTER.test(bits[i])) continue;
    const x = esq(bits[i]); if (x == null) return null;
    bits[i] = x; any = true;
  }
  return any ? bits.join("") : null;
}]);


// sentences stored with a leading emoji are looked up without it (the emoji sits outside the translated words)
(() => { const strip = (x) => x.replace(/^[^\p{L}\d]+/u, "");
  for (const k of Object.keys(ES)) { const sk = strip(k); if (sk !== k && sk && !/<[a-z]/i.test(k) && ES[sk] === undefined && typeof ES[k] === "string") ES[sk] = strip(ES[k]); } })();
I18N_READY = true;
i18nApply(document.body);
document.title = t(document.title);
