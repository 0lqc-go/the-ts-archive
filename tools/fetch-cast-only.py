#!/usr/bin/env python3
"""Fast pass to populate full verified Letterboxd cast lists for all 287 merged films."""
from __future__ import annotations

import concurrent.futures
import html as html_lib
import json
import pathlib
import re
import subprocess
import time

REPO = pathlib.Path(__file__).resolve().parent.parent
POOL_PATH = REPO / "tools" / "cache" / "merged-pool-full.json"
LB_CACHE_PATH = REPO / "tools" / "cache" / "expansion-lb.json"


def fetch_cast(url: str) -> list[dict] | None:
    if not url:
        return None
    for attempt in range(3):
        res = subprocess.run(
            ["curl", "-4", "-sS", "-L", "-m", "15", "-A", "Mozilla/5.0", url],
            capture_output=True,
        )
        if res.returncode != 0 or not res.stdout:
            time.sleep(0.4 * (attempt + 1))
            continue
        body = res.stdout.decode("utf-8", "ignore")
        if "Just a moment" in body or "cf-mitigated" in body:
            time.sleep(0.8 * (attempt + 1))
            continue
        m = re.search(r'<div id="tab-panel-cast"[^>]*>(.*?)</div>\s*</div>', body, re.S)
        if not m:
            m = re.search(r'<div class="cast-list[^"]*">(.*?)</div>', body, re.S)
        if not m:
            return []
        block = m.group(1)
        cast = []
        seen = set()
        for tag_m in re.finditer(r'(<a\b[^>]*href="/actor/([^/"]+)/"[^>]*>)([^<]+)</a>', block):
            open_tag, slug, name_raw = tag_m.group(1), tag_m.group(2).strip(), tag_m.group(3).strip()
            name = html_lib.unescape(name_raw)
            if not name or name.startswith("Show All") or slug in seen:
                continue
            seen.add(slug)
            title_m = re.search(r'title="([^"]*)"', open_tag)
            role = html_lib.unescape(title_m.group(1).strip()) if title_m else ""
            cast.append({"name": name, "slug": slug, "role": role})
        return cast[:40]
    return None


def main() -> None:
    pool_doc = json.loads(POOL_PATH.read_text(encoding="utf-8"))
    cache = json.loads(LB_CACHE_PATH.read_text(encoding="utf-8"))
    targets = [f for f in pool_doc["films"] if not f.get("excluded") and f.get("letterboxdUrl") and len(f.get("cast") or []) < 3]
    print(f"Fetching verified cast for {len(targets)} films...", flush=True)
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        futs = {ex.submit(fetch_cast, f["letterboxdUrl"]): f for f in targets}
        for fut in concurrent.futures.as_completed(futs):
            f = futs[fut]
            cast = fut.result()
            done += 1
            if cast is not None:
                f["cast"] = cast
                if f["id"] in cache:
                    cache[f["id"]]["cast"] = cast
            if done % 40 == 0 or done == len(targets):
                print(f"  cast {done}/{len(targets)}", flush=True)
    LB_CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    POOL_PATH.write_text(json.dumps(pool_doc, ensure_ascii=False, indent=1), encoding="utf-8")
    ok = sum(1 for f in pool_doc["films"] if not f.get("excluded") and len(f.get("cast") or []) >= 3)
    print(f"Done! {ok} films have >= 3 verified Letterboxd cast members.")


if __name__ == "__main__":
    main()
