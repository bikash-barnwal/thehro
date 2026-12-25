"""Train the on-device model. Usage: train.py set.jsonl outdir. Tunes on 'val' only."""
import warnings; warnings.filterwarnings("ignore")
import sys, json, base64, numpy as np, pandas as pd, scipy.sparse as sp
from sklearn.linear_model import LogisticRegression
from features import features, BITS
df = pd.read_json(sys.argv[1], lines=True); OUT = sys.argv[2]
def matrix(texts):
    ix, ptr, val = [], [0], []
    for t in texts:
        f = sorted(features(t)); ix += f; ptr.append(len(ix)); val += [1/np.sqrt(len(f) or 1)]*len(f)
    return sp.csr_matrix((val, ix, ptr), shape=(len(texts), 1 << BITS), dtype=np.float32)
X = matrix(df.text); y = df.y.values; tr = (df.part == "train").values; va = (df.part == "val").values
W = {"templates": 10, "llm_written_india": 4, "india_sms": 6, "hinglish_chat": 2, "mendeley": 1, "nus_chat": .6, "imc_reports": 1}
w = df.src.map(W).fillna(1).values * np.where(df["sub"] == "india", 1.5, 1)
best = None
for C in (3, 10, 30):
    m = LogisticRegression(C=C, max_iter=400, solver="liblinear").fit(X[tr], y[tr], sample_weight=w[tr])
    z = m.decision_function(X); s = []
    for src in ("india_sms", "llm_written_india", "mendeley", "nus_chat", "imc_reports"):
        k = va & (df.src == src).values; s.append(((z[k] > 0) == y[k]).mean())
    print("C", C, "val accuracy by source", np.round(s, 3)); score = np.mean(s)
    if best is None or score > best[0]: best = (score, C, m)
_, C, m = best; coef = m.coef_[0]; scale = np.abs(coef).max() / 127
q = np.round(coef / scale).astype(np.int8)
z = X @ (q * scale) + m.intercept_[0]; df["z"] = z
json.dump(dict(bits=BITS, scale=float(scale), bias=float(m.intercept_[0]), weights=base64.b64encode(q.tobytes()).decode()), open(OUT + "/model.json", "w"))
# Only synthetic messages: real ones can hold a person's details and must not be copied into the project.
pick = df[df.src.isin(["templates", "llm_written_india"])].sample(300, random_state=5)
json.dump([dict(text=a, z=round(float(b), 4)) for a, b in zip(pick.text, pick.z)], open(OUT + "/parity.json", "w"), ensure_ascii=False)
df.to_json(OUT + "/scored.jsonl", orient="records", lines=True, force_ascii=False)
print("picked C", C, "nonzero weights", int((q != 0).sum()))
neg = va & (y == 0); svc = neg & ~df.src.isin(["nus_chat", "hinglish_chat"]).values
for t in (-1, -.5, 0, .5, 1, 1.5, 2, 2.5, 3):
    print(f"t={t:>4} val: scams {(z[va&(y==1)]>t).mean():.3f}  all genuine flagged {(z[neg]>t).mean():.4f}  service/India genuine flagged {(z[svc]>t).mean():.4f}")
