import economy_sim as e, json, sys
name = sys.argv[1]; extra = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
cfg = {**e.STRATS[name], **extra}
import statistics
res = [e.play(cfg, s, hours=150) for s in range(int(sys.argv[3]) if len(sys.argv) > 3 else 5)]
cols = []
for gi in range(4):
    v = [r[0][gi] for r in res if len(r[0]) > gi and r[0][gi] is not None]
    cols.append(round(statistics.median(v), 1) if len(v) * 2 > len(res) else None)
print(json.dumps({"name": name, "extra": extra, "hours": cols, "all": [r[0] for r in res], "levels": res[0][1].get("levels"), "sci": res[0][1].get("sci_log")}))
