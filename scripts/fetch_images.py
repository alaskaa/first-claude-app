#!/usr/bin/env python3
"""Download the symbol images listed in data/symbols.json into assets/symbols/.

Usage:  python3 scripts/fetch_images.py

Wikimedia asks automated clients to send a User-Agent with contact info:
set FETCH_CONTACT to an email or URL of yours, e.g.
    FETCH_CONTACT="you@example.com" python3 scripts/fetch_images.py
Already-downloaded files are skipped, so it is safe to re-run.
"""
import json, os, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
contact = os.environ.get("FETCH_CONTACT", "no contact given")
UA = f"MusicSymbolQuiz/1.0 ({contact})"

data = json.load(open(os.path.join(ROOT, "data", "symbols.json"), encoding="utf-8"))
images = [im for s in data["symbols"] for im in s["images"]]
failed = []
for i, im in enumerate(images, 1):
    dest = os.path.join(ROOT, im["file"])
    if os.path.exists(dest):
        continue
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(im["download_url"], headers={"User-Agent": UA})
    for attempt in range(5):
        try:
            body = urllib.request.urlopen(req, timeout=30).read()
            with open(dest, "wb") as f:
                f.write(body)
            print(f"[{i}/{len(images)}] {im['file']}")
            break
        except urllib.error.HTTPError as e:
            if e.code != 429:
                print(f"[{i}/{len(images)}] FAILED {im['file']}: HTTP {e.code}"); failed.append(im["file"]); break
            wait = int(e.headers.get("Retry-After") or 10 * (attempt + 1))
            print(f"  rate limited, waiting {wait}s"); time.sleep(wait)
    else:
        failed.append(im["file"])
    time.sleep(1)  # be polite to Wikimedia
print(f"done, {len(failed)} failed" + (": " + ", ".join(failed) if failed else ""))
sys.exit(1 if failed else 0)
