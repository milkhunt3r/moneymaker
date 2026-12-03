#!/usr/bin/env python3
"""Empire of Coins economy simulator (rough model, active play, 10-second steps).

Money is in bcoin (1 scoin = 1e6, 1 gcoin = 1e12). Numbers come from js/01-core.js, 04-investing.js,
12-logistics.js, 19-science.js and 16-prestige.js. Simplifications:
- the player plays actively (vehicles never wait, clicks 3/s for the first 30 min of each run)
- workers earn their average income x1.32 (Motivator HR + "Good with numbers" accountant)
- tax inspections are a steady 8.6% drag on taxable income (20% of the last 5 min, about every 700 s)
- greedy buyer: always buys the affordable item with the shortest payback
"""
import random, statistics, sys, json

SC, GC = 1e6, 1e12
STEP = 10
GOALS = [1 * GC, 5 * GC, 10 * GC, 20 * GC]
TAX_DRAG = 0.086

BIZ = [  # id, price, maxOwned, mult, workers, avg income/worker, hire step, unlock
    ("hotdog", 100, 3, 2, 2, 2.5, 50, "always"),
    ("carwash", 1000, 3, 2, 8, 2.0, 100, "always"),
    ("repair", 1e4, 3, 2, 10, 4.5, 150, "carwash20"),
    ("salon", 1e5, 3, 2, 8, 6.5, 200, "cw3rp3"),
    ("casino", 1e6, 10, 2, 13, 7.5, 250, "gambler"),
    ("hotel", 2.5e6, 10, 2, 16, 10.5, 350, "investor"),
    ("broker", 5e6, 1, 1, 18, 13.5, 500, "inv10"),
]
FLEET = {"truck": (150_000, 15, 28.0, 1), "tanker": (75e6, 10, 6944.0, 3), "plane": (250e6, 5, 34722.0, 6)}


def xp_tables():
    L = [0, 0]
    for l in range(2, 100):
        raw = 3.738 * (l ** 6.728 - (l - 1) ** 6.728)
        p = 10 ** (len(str(int(raw))) - 3)
        L.append(L[-1] + round(raw / p) * p)
    I = [0, 0]
    for l in range(2, 100):
        I.append(max(I[-1] + 1, round(0.147 * l ** 2.76)))
    anchors = [(2, 8), (5, 100), (25, 3500), (50, 12000), (99, 145000)]
    G = [0, 0]
    for l in range(2, 100):
        i = 0
        while i < len(anchors) - 2 and l > anchors[i + 1][0]: i += 1
        (a, x0), (b, x1) = anchors[i], anchors[i + 1]
        t = (l - a) / (b - a)
        G.append(round(x0 * (x1 / x0) ** t))
    return L, I, G


GAMB, INV, LOGI = xp_tables()
lvl = lambda xp, tab: max(l for l in range(1, 100) if xp >= tab[l])


class Run:
    def __init__(self, cfg, carry, rng):
        self.c, self.r, self.k = cfg, rng, carry
        self.t = 0; self.cash = 0.0; self.biz = []; self.fleet = {"truck": 0, "tanker": 0, "plane": 0}
        self.re = []; self.etf = 0.0; self.sci = carry.get("sci_keep", {}) if carry.get("tycoon") else {}
        self.sci = dict(self.sci); self.scientists = 0; self.prizes = 0
        if carry.get("empire"): self.fleet = dict(carry.get("fleet", self.fleet))
        self.mult = 1.25 if carry.get("tycoon") else 1.0
        self.log = {}

    # ---------- levels ----------
    def g(self): return lvl(self.k["gxp"], GAMB)
    def i(self): return lvl(self.k["ixp"], INV)
    def lg(self): return lvl(self.k["lxp"], LOGI)

    def unlocked(self, rule, owned):
        if rule == "always": return 3
        if rule == "carwash20": return 3 if sum(w for b, w in self.biz if b == "carwash") >= 20 else 0
        if rule == "cw3rp3": return 3 if self.owned("carwash") >= 3 and self.owned("repair") >= 3 else 0
        if rule == "gambler": return 0 if self.g() < 5 else 1 + (self.g() - 5) // 10
        if rule == "investor": return 0 if self.i() < 5 else 1 + (self.i() - 5) // 10
        if rule == "inv10": return 1 if self.i() >= 10 else 0

    def owned(self, bid): return sum(1 for b, _ in self.biz if b == bid)

    # ---------- income ----------
    def biz_income(self):
        s = 0
        for bid, w in self.biz:
            d = next(x for x in BIZ if x[0] == bid)
            s += w * d[5] * (1 if bid == "hotdog" else 1.3225) * self.c.get("inc_mult", {}).get(bid, 1)
        return s * self.mult * self.c.get("biz_mult", 1)

    def fleet_income(self):
        if not self.c["logistics"]: return 0
        return sum(n * FLEET[k][2] for k, n in self.fleet.items()) * 0.95 * self.c.get("fleet_mult", 1)

    def logi_open(self): return self.owned("salon") > 0 or self.k.get("empire")
    def sci_open(self):
        L, I, G = self.c.get("sci_req", (50, 50, 25))
        ok = [self.lg() >= L, self.i() >= I, self.g() >= G]
        return self.c["science"] and (sum(ok) >= self.c.get("sci_need", 3))

    # ---------- buying ----------
    def options(self):
        ops = []
        for d in BIZ:
            bid, price, cap, pm, workers, avg, step, rule = d
            o = self.owned(bid)
            if o < min(cap, self.unlocked(rule, o)):
                p = price * pm ** o * self.c.get("price_mult", {}).get(bid, 1) + step * workers * (workers + 1) / 2
                ops.append((p, workers * avg * (1 if bid == "hotdog" else 1.3225) * self.mult * self.c.get("biz_mult", 1) * self.c.get("inc_mult", {}).get(bid, 1), ("biz", bid)))
        if self.c["logistics"] and self.logi_open():
            for k, (p, slots, inc, _) in FLEET.items():
                if self.fleet[k] < slots and (k != "plane" or self.fleet["tanker"] >= 3):
                    ops.append((p, inc * 0.95 * self.c.get("fleet_mult", 1), ("fleet", k)))
        return ops

    def buy(self, item):
        kind, x = item
        if kind == "biz": self.biz.append((x, next(d[4] for d in BIZ if d[0] == x)))
        elif kind == "hire": b, w = self.biz[x]; self.biz[x] = (b, w + 1)
        elif kind == "fleet": self.fleet[x] += 1

    def science_buys(self):
        if not self.sci_open(): return
        legacy = self.k["legacy"]
        order = [("uni", 1e8, 0), ("lab", 5e8, 20), ("space", 1e10, 50)]
        if legacy >= 1: order.insert(1, ("uni2", 1e8, 0))
        if legacy >= 2: order += [("uni3", 1e8, 0), ("moon", 1e11, 150), ("mars", 2e11, 150)]
        for name, price, sci in order:
            if name in self.sci: continue
            if name == "space" and self.prizes < 2 and "space_ok" not in self.sci: return
            if self.cash < price and self.scientists >= sci and price <= 0.6 * self.worth(): self.free_cash(price)
            if self.cash >= price and self.scientists >= sci:
                self.cash -= price; self.scientists -= sci; self.sci[name] = self.t
                self.log.setdefault("science", []).append((name, round(self.t / 3600, 1)))
            else: return

    def free_cash(self, need):   # sell unlocked property (smallest first), then ETF, to reach "need"
        for pr in sorted([p for p in self.re if p[1] <= self.t], key=lambda p: p[0]):
            if self.cash >= need: break
            self.cash += pr[0]; self.re.remove(pr)
        if self.cash < need and self.etf:
            fee = max(0, 0.10 - 0.001 * (self.i() - 1)); take = min(self.etf, (need - self.cash) / (1 - fee))
            self.etf -= take; self.cash += take * (1 - fee)

    def spend(self):
        self.science_buys()
        # an investment "pays back" in about 1 h (real estate rent) or 2.2 h (ETF growth); better items come first
        inv_pb = 3750 / self.c.get("rent_mult", 1) if self.c["realestate"] else 8000 / self.c.get("etf_scale", 1) if self.c["etf"] else self.c["max_payback"]
        save_for = 0
        for _ in range(500):
            capped = self.c.get("rent_cap") or self.c.get("etf_cap")
            ops = [o for o in self.options() if o[0] / max(o[1], 1e-9) < (self.c["max_payback"] if capped or not (self.c["realestate"] or self.c["etf"]) else inv_pb * 3)]
            if not ops: break
            p, inc, item = min(ops, key=lambda o: o[0] / o[1])
            if p <= self.cash: self.cash -= p; self.buy(item); continue
            if p <= 0.5 * self.worth() + self.cash: save_for = p   # 🐷 save up for it instead of investing (sell property if needed)
            break
        if save_for and self.cash < save_for:
            for pr in sorted([p for p in self.re if p[1] <= self.t], key=lambda p: p[0]):
                if self.cash >= save_for: break
                self.cash += pr[0]; self.re.remove(pr)
            if self.cash < save_for and self.etf:
                take = min(self.etf, save_for - self.cash); fee = max(0, 0.10 - 0.001 * (self.i() - 1))
                self.etf -= take; self.cash += take * (1 - fee)
            if self.cash >= save_for: return self.spend()
            return
        if self.sci_open() and self.k["legacy"] >= 0 and len(self.sci) < 99: pass
        # 💰 the rest goes into investments (keep a cushion for the next big buy and the tax bills)
        spare = self.cash - max(5e4, 0.1 * self.cash)
        if spare > 5e4:
            room = self.re_cap() - sum(p[0] for p in self.re) if self.c["realestate"] else 0
            if room > 5e4: put = min(spare, room); self.re.append([put, self.t + 1200, self.t + 45]); self.cash -= put; spare -= put
            if spare > 5e4 and self.c["etf"]:
                ec = self.c.get("etf_cap"); room2 = (ec[0] + ec[1] * self.i()) * SC * self.capm() - self.etf if ec else spare
                put = min(spare, max(0, room2))
                if put > 5e4: self.etf += put; self.cash -= put

    # ---------- one 10 s step ----------
    def step(self):
        r, dt = self.r, STEP
        taxable = 0
        if self.t < 1800: taxable += 3 * dt * self.mult
        taxable += (self.biz_income() + self.fleet_income()) * dt
        cap = self.re_cap(); total = sum(p[0] for p in self.re) or 1
        share = min(1, cap / total)   # 🏠 only the first "cap" of property value earns rent
        for p in self.re:
            while p[2] <= self.t + dt:
                taxable += p[0] * share * 0.012 * self.c.get("rent_mult", 1); p[2] += 45
        if self.re and r.random() < 1 - (1 - 1 / 21600) ** dt:
            for p in self.re: p[0] *= 0.30
        if self.etf:
            for _ in range(dt // 10):
                x = r.random()
                ec = self.c.get("etf_cap"); base = min(self.etf, (ec[0] + ec[1] * self.i()) * SC * self.capm()) if ec else self.etf
                self.etf += base * self.c.get("etf_scale", 1) * (0.004 if x < 0.24 else 0.002 if x < 0.65 else -0.0015)
        self.cash += taxable * (1 - TAX_DRAG)
        # 🔬 science
        unis = sum(1 for u in ("uni", "uni2", "uni3") if u in self.sci)
        if unis: self.scientists = min(50 * unis, self.scientists + unis * dt / 120)
        if "lab" in self.sci and r.random() < 1 - (1 - 1 / 7200) ** dt: self.cash += 1e9; self.prizes += 1
        for name, every, lo, hi, fail in (("space", 1200, 2000, 5000, 0.2), ("moon", 1200, 50000, 70000, 0.2), ("mars", 600, 50000, 70000, 0.1)):
            if name in self.sci and (self.t - self.sci[name]) % every < dt and self.t > self.sci[name]:
                if r.random() > fail: self.cash += r.uniform(lo, hi) * SC
        # ⭐ XP
        inv_total = sum(p[0] for p in self.re) + self.etf
        self.k["ixp"] += (16 if inv_total >= 100 * SC else 8 if inv_total >= SC else 4 if inv_total >= 1000 else 0) * dt / 60
        self.k["lxp"] += sum(n * FLEET[k][3] for k, n in self.fleet.items()) * dt / 60 * (1 if self.c["logistics"] else 0)
        wager = self.c["gamble_share"] * self.cash * dt / 60      # bet a share of your cash every minute
        self.k["gxp"] += wager * 4; self.cash -= wager * 0.015     # XP ×4 table, ~1.5% house edge after cashback
        self.t += dt
        self.spend()

    def re_cap(self):
        c = self.c.get("rent_cap")
        return float("inf") if not c else (c[0] + c[1] * self.i()) * SC * self.capm()

    def capm(self):
        return self.c.get("cap_prestige", 1) ** self.k["legacy"]

    def worth(self):
        fee = max(0, 0.10 - 0.001 * (self.i() - 1))
        return self.cash + sum(p[0] for p in self.re if p[1] <= self.t) + self.etf * (1 - fee)


def play(cfg, seed, hours=400):
    rng = random.Random(seed)
    carry = {"gxp": 0, "ixp": 0, "lxp": 0, "legacy": 0}
    out = []
    for goal in GOALS:
        run = Run(cfg, carry, rng)
        while run.worth() < goal and run.t < hours * 3600: run.step()
        out.append(run.t / 3600 if run.worth() >= goal else None)
        if out[-1] is None: break
        # 🔁 prestige: 1st Tycoon (keep science), then Global Empire (keep the fleet)
        carry["legacy"] += 1
        if carry["legacy"] == 1: carry["tycoon"] = True
        else: carry["empire"] = True
        carry["sci_keep"] = {k: 0 for k in run.sci}; carry["fleet"] = run.fleet
        carry.setdefault("levels", []).append((run.g(), run.i(), run.lg()))
        carry.setdefault("sci_log", []).append(run.log.get("science", []))
    return out, carry


BASE = {"max_payback": 6 * 3600, "logistics": True, "realestate": True, "etf": True, "science": True, "gamble_share": 0.02}
STRATS = {
    "A businesses only": {**BASE, "logistics": False, "realestate": False, "etf": False, "science": False, "gamble_share": 0.0},
    "B + logistics": {**BASE, "realestate": False, "etf": False, "science": False},
    "C + logistics + ETF": {**BASE, "realestate": False, "science": False},
    "D + logistics + real estate": {**BASE, "etf": False, "science": False},
    "E everything": BASE,
}


def report(strats, seeds=7):
    rows = {}
    for name, cfg in strats.items():
        res = [play(cfg, s) for s in range(seeds)]
        cols = []
        for gi in range(4):
            v = [r[0][gi] for r in res if len(r[0]) > gi and r[0][gi] is not None]
            cols.append(round(statistics.median(v), 1) if len(v) > seeds // 2 else None)
        rows[name] = {"hours": cols, "levels": res[0][1].get("levels"), "science": res[0][1].get("sci_log")}
    return rows


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "now"
    print(json.dumps(report(STRATS), indent=1))
