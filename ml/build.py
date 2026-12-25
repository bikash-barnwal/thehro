"""Collect the public datasets, remove label leaks, group near-copies and split by group."""
import sys, json, random, collections, hashlib
import pandas as pd, numpy as np, regex
from features import tokens
from templates import SCAM, GENUINE, SLOTS
D, OUT = sys.argv[1], sys.argv[2]; rng = random.Random(7)
def read(p, **k):
    for e in ("utf-8", "latin-1"):
        try: return pd.read_csv(f"{D}/{p}", encoding=e, on_bad_lines="skip", engine="python", **k)
        except UnicodeDecodeError: pass
rows = []
def add(text, y, src, sub=""):
    if not isinstance(text, str): return
    text = regex.sub(r"\s+", " ", text).strip()
    if 12 <= len(text) <= 1500 and len(tokens(text)) >= 3: rows.append((text, y, src, sub))
FAKE = ["http://bit.ly/3xK9a","https://secure-verify.top/a1","www.update-now.xyz","https://pay-info.online/in","http://track-help.shop/9"]
im = read("kemgp_messagecheck/data/raw/final_dataset_output.csv")
print("IMC languages", im.language.value_counts().head(6).to_dict(), "| India:", int((im.original_network_country.astype(str).str.lower().isin(["india","ind"])).sum()))
for r in im.itertuples():
    india = str(r.original_network_country).lower() in ("india", "ind")
    if r.language not in ("English", "Hindi") and not india: continue
    if r.scam_type in ("spam", "wrong number"): continue   # adverts, and openers with nothing to detect
    t = str(r.text).replace("<URL>", rng.choice(FAKE)).replace("<NAMED_ENTITY>", str(r.named_entity).split(",")[0] if isinstance(r.named_entity, str) else "")
    t = regex.sub(r"<[A-Z_ ]+>", " ", t)
    add(t, 1, "imc_reports", "india" if india or r.language == "Hindi" else "world")
m = read("kemgp_messagecheck/data/raw/Dataset_5971.csv")
for r in m.itertuples():
    l = r.LABEL.lower()
    if l != "spam": add(r.TEXT, int(l == "smishing"), "mendeley")
s = read("MarazMia_SMISH_DT/Dataset/smishtank.csv")
for t, c in zip(s["MainText"], s["Message Categories"]):
    if c not in ("Advertisement", "Wrong Number/Romance Scam"): add(t, 1, "smishtank")
for t in read("MarazMia_SMISH_DT/Refined Datasets/Refined_NUS_Corpus_Dataset.csv").Message: add(t, 0, "nus_chat")
i = read("junioralive_india-spam-sms-classification/dataset/spam_ham_india.csv")
for t, l in zip(i.Msg, i.Label): add(t, 0 if l == "ham" else -1, "india_sms" if l == "ham" else "india_adverts")
for r in read("theaayushpandey_email-spam-ham/whatsapp-bot/data/messages.csv").itertuples():
    if r.source != "uci_sms": add(r.text, int(r.label == "spam"), "llm_written_india" if r.source == "indian_scam_sms" else "hinglish_chat")
for r in read("theaayushpandey_email-spam-ham/whatsapp-bot/data/handwritten_test.csv").itertuples(): add(r.text, int(r.label == "spam"), "handwritten_india")
for r in read("kemgp_messagecheck/data/raw/Financial scams detection dataset.csv").itertuples():
    if not regex.search(r"\p{Bengali}", str(r.message)): add(r.message, int(r.label == "scam"), "financial_bd")
def fill(t):
    v = {k: rng.choice(x) for k, x in SLOTS.items()}
    n = lambda a, b: f"{rng.randint(a, b):,}"
    v.update(ref=str(rng.randint(100000, 99999999)), n=str(rng.randint(2, 9999 if "XX" in t or "OTP" in t else 9)), phone=str(rng.randint(6*10**9, 10**10-1)),
      link=rng.choice(FAKE), amt=rng.choice(["Rs ", "₹", "Rs."]) + n(10, 900) + ",000", small=rng.choice(["Rs ", "₹", "Rs."]) + n(99, 5000))
    return t.format(**v)
for y, book in ((1, SCAM), (0, GENUINE)):
    for topic, ts in book.items():
        for k, t in enumerate(ts):
            for _ in range(14): add(fill(t), y, "templates", f"{topic}:{k}")
seen, uniq = set(), []
for r in rows:
    key = " ".join(tokens(r[0]))
    if key in seen: continue
    seen.add(key); uniq.append(r)
# Group near-copies with MinHash so one campaign never sits on both sides of the split.
P = (1 << 61) - 1; R = np.random.RandomState(3)
A = R.randint(1, 2**31, 48).astype(np.uint64); B = R.randint(0, 2**31, 48).astype(np.uint64)
parent = list(range(len(uniq)))
def find(a):
    while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
    return a
buckets, tkey = {}, {}
for n, (t, y, src, sub) in enumerate(uniq):
    ws = tokens(t); sh = {" ".join(ws[k:k+2]) for k in range(len(ws)-1)}
    h = np.array([int(hashlib.md5(x.encode()).hexdigest()[:8], 16) for x in sh], dtype=np.uint64)
    sig = ((h[:, None] * A + B) % np.uint64(4294967291)).min(0)
    keys = [(b, sig[b*4:b*4+4].tobytes()) for b in range(12)]
    if src == "templates": keys.append(("t", y, sub))
    for k in keys:
        if k in buckets: parent[find(n)] = find(buckets[k])
        else: buckets[k] = n
groups = collections.defaultdict(list)
for n in range(len(uniq)): groups[find(n)].append(n)
external = {"handwritten_india", "smishtank", "financial_bd", "india_adverts"}
out = []
for g, ns in groups.items():
    u = int(hashlib.md5(" ".join(sorted(tokens(uniq[min(ns)][0]))).encode()).hexdigest()[:8], 16) / 2**32
    ext = any(uniq[n][2] in external for n in ns)
    part = "test" if ext or u < .3 else "val" if u < .4 else "train"
    out += [dict(text=uniq[n][0], y=uniq[n][1], src=uniq[n][2], sub=uniq[n][3], part=part) for n in ns]
df = pd.DataFrame(out); df.to_json(OUT, orient="records", lines=True, force_ascii=False)
print(len(rows), "usable ->", len(df), "unique in", len(groups), "groups"); print(df.groupby(["src", "y", "part"]).size().unstack(fill_value=0))
