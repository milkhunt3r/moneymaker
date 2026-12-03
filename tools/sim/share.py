import economy_sim as e, random, json, sys
extra = json.loads(sys.argv[1])
cfg = {**e.STRATS['E everything'], **extra}
run = e.Run(cfg, {'gxp': 0, 'ixp': 0, 'lxp': 0, 'legacy': 0}, random.Random(1))
marks = [2, 4, 6, 9, 12, 18, 24, 30, 40, 50]
while marks and run.worth() < 1e12:
    run.step()
    if run.t >= marks[0] * 3600:
        m = marks.pop(0)
        biz, fl = run.biz_income(), run.fleet_income()
        rent = sum(p[0] for p in run.re) * 0.012 / 45 * cfg.get('rent_mult', 1)
        ec = cfg.get('etf_cap'); etf = (min(run.etf, (ec[0] + ec[1] * run.i()) * 1e6) if ec else run.etf) * 0.000125 * cfg.get('etf_scale', 1)
        sci = (2.33e6 if 'space' in run.sci else 0) + (4e7 if 'moon' in run.sci else 0) + (9e7 if 'mars' in run.sci else 0)
        tot = biz + fl + rent + etf + sci
        print(f"{m:>3}h total {tot/1e6:>9,.2f} sc/s | biz {100*biz/tot:5.1f}% fleet {100*fl/tot:5.1f}% rent {100*rent/tot:5.1f}% etf {100*etf/tot:5.1f}% science {100*sci/tot:5.1f}%")
print("1 gcoin at", round(run.t / 3600, 1), "h")
