"""Text -> hashed features. src/core/model.ts must match this exactly; ml/parity.json checks it."""
import unicodedata, regex
BITS = 16
URL = regex.compile(r"(?:https?://|www\.)\S+|(?<![\p{L}\p{N}_])(?:[a-z0-9-]+\.)+(?:com|in|net|org|info|xyz|top|online|site|club|shop|live|app|link|ly|me|cc|co|gd|icu|vip)(?![\p{L}\p{N}_])(?:/\S*)?")
# Exact official hosts only: "sbi.co.in.evil.top" and "gov.in-pay.com" must not match.
OFFICIAL = regex.compile(r"(?<![\p{L}\p{N}_.@/-])(?:https?://)?(?:[a-z0-9-]+\.)*(?:gov\.in|nic\.in|bank\.in|hdfcbank\.com|icicibank\.com|axisbank\.com|kotak\.com|sbi\.co\.in|onlinesbi\.sbi|pnbindia\.in|bankofbaroda\.in|irctc\.co\.in|npci\.org\.in|rbi\.org\.in|airtel\.in|jio\.com|amazon\.in|flipkart\.com|bluedart\.com|paytm\.com)(?![\p{L}\p{N}_.@:-]*[\p{L}\p{N}_@])(?:/\S*)?")
UPI = regex.compile(r"[a-z0-9._-]{2,}@[a-z][a-z0-9.-]*")
MONEY = regex.compile(r"(?:₹|(?<![\p{L}\p{N}_])(?:rs\.?|inr))\s*[0-9][0-9,.]*|[$£€]\s*[0-9][0-9,.]*")
PHONE = regex.compile(r"\+?[0-9](?:[\s-]?[0-9]){9,12}")
TOKEN = regex.compile(r"[\p{L}\p{M}]+|\p{Nd}+")
def tokens(text):
    t = unicodedata.normalize("NFKC", text).lower()
    for pattern, word in ((OFFICIAL, " zzofficial "), (URL, " zzurl "), (UPI, " zzid "), (MONEY, " zzmoney "), (PHONE, " zzphone ")): t = pattern.sub(word, t)
    return ["zznum" if x[0].isdecimal() else x for x in TOKEN.findall(t)][:400]
def fnv(s):
    h = 2166136261
    for ch in s: h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    h ^= h >> 15
    return h & ((1 << BITS) - 1)
def features(text):
    ws = tokens(text); out = set()
    for i, w in enumerate(ws):
        out.add(fnv("w:" + w))
        if i: out.add(fnv("b:" + ws[i-1] + " " + w))
        if w.startswith("zz"): continue
        p = "^" + w + "$"
        for j in range(len(p) - 3): out.add(fnv("c:" + p[j:j+4]))
    return out
