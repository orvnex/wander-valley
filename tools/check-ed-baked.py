#!/usr/bin/env python3
"""HARD RULE (user 30 Dec 2026): jo save kiya woh kisi update me
kabhi nahi hatega. Push se pehle ye chalao: ED_BAKED counts
baseline se kam hue to FAIL — push mat karo, pehle union-merge karo.
Baseline badhe to yahan bhi badha do (kabhi ghatao mat)."""
import re, json, hashlib, sys, pathlib
BASE = {'edits': 105, 'trees': 179, 'props': 32, 'treeDel': 25, 'propDel': 108}
s = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').read_text(encoding='utf-8', errors='ignore')
m = re.search(r'ED_BAKED_START\*/var ED_BAKED=(\{.*?\});/\*ED_BAKED_END', s, re.S)
if not m:
    print('FAIL: ED_BAKED mila hi nahi'); sys.exit(1)
d = json.loads(m.group(1))
counts = {k: len(d.get(k) or []) for k in BASE}
print('ED_BAKED counts', counts, 'hash', hashlib.md5(m.group(1).encode()).hexdigest()[:12])
bad = {k: (counts[k], BASE[k]) for k in BASE if counts[k] < BASE[k]}
if bad:
    print('FAIL: save kam ho gaya', bad, '— PUSH MAT KARO'); sys.exit(1)
print('OK: save surakshit, baseline se kam nahi')
