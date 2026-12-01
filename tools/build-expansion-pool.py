#!/usr/bin/env python3
"""Stage 1 — Build canonical merged film pool (T.S. Archive ∪ watched-pool.md)
and enrich with verified Letterboxd ratings, cast, directors, genres, and posters.
"""
from __future__ import annotations

import concurrent.futures
import html as html_lib
import json
import pathlib
import re
import subprocess
import time
import unicodedata

REPO = pathlib.Path(__file__).resolve().parent.parent
SITE = REPO / "1-Site"
WATCHED_MD = REPO / "tools" / "watched-pool.md"
CACHE_DIR = REPO / "tools" / "cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)
LB_CACHE_PATH = CACHE_DIR / "expansion-lb.json"
POOL_OUT_PATH = CACHE_DIR / "merged-pool-full.json"

COLLECTED_AT = "2026-12-01"

# Titles in watched.md / archive that are TV miniseries, anthology episodes, or OVA series
SERIES_OR_SHORT_EXCLUDES = {
    "the-blacklist",
    "succession",
    "the-queens-gambit",
    "11-22-63",
    "adolescence",
    "death-note",
    "takopis-original-sin",
    "black-mirror-white-christmas",
    "black-mirror-nosedive",
    "black-mirror-common-people",
    "black-mirror-beyond-the-sea",
    "black-mirror-eulogy",
    "black-mirror-the-entire-history-of-you",
    "mobile-suit-gundam-the-origin-i-blue-eyed-casval",
    "mobile-suit-gundam-the-origin-ii-artesias-sorrow",
    "mobile-suit-gundam-the-origin-iii-dawn-of-rebellion",
    "mobile-suit-gundam-the-origin-iv-eve-of-destiny",
    "mobile-suit-gundam-the-origin-v-clash-at-loum",
    "mobile-suit-gundam-the-origin-vi-rise-of-the-red-comet",
    "mobile-suit-gundam-the-origin-advent-of-the-red-comet",
    "amadeus-2025",  # TV miniseries
    "anima-2019",    # 15-min short
    "emilie-muller-1993",  # short
    "all-that-she-surveys-2012",  # short
    "summr-lovr-2025",  # short
    "nightshift-2020",  # short
    "cope-2025",  # short
    "6-days-2025",  # short
}

# Archive-only feature films not present in watched-pool.md (explicit Letterboxd URLs)
ARCHIVE_ONLY_URLS = {
    "2010-2019/the-dark-knight-rises": "https://letterboxd.com/film/the-dark-knight-rises/",
    "2020-2026/the-beast-2023": "https://letterboxd.com/film/the-beast-2023/",
}


def slugify(value: str) -> str:
    text = unicodedata.normalize("NFD", str(value or "")).encode("ascii", "ignore").decode("ascii").lower()
    text = text.replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def norm_title(value: str) -> str:
    text = unicodedata.normalize("NFD", str(value or "")).encode("ascii", "ignore").decode("ascii").lower()
    text = text.replace("&", " and ").replace("’", "'").replace("'", "")
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def local_asset_exists(rel: str) -> bool:
    if not rel:
        return False
    if (SITE / rel).exists():
        return True
    if rel.startswith("assets/films/"):
        return (REPO / "2-Artwork" / "films" / pathlib.Path(rel).name).exists()
    return False


def parse_watched() -> list[dict]:
    rows = []
    for line in WATCHED_MD.read_text(encoding="utf-8").splitlines():
        m = re.match(
            r"^\|\s*(\d+)\s*\|\s*([0-9-]+)\s*\|\s*(.+?)\s*\|\s*(\d{4})\s*\|\s*\[Link\]\((https://boxd\.it/[^\)]+)\)\s*\|$",
            line,
        )
        if m:
            rows.append(
                {
                    "watchedIndex": int(m.group(1)),
                    "watchedDate": m.group(2),
                    "title": m.group(3).strip(),
                    "year": int(m.group(4)),
                    "boxdUrl": m.group(5).strip(),
                }
            )
    return rows


def load_archive_films() -> list[dict]:
    out = []
    for ed in ["2010-2019", "2020-2026"]:
        data = json.loads((SITE / "content" / f"{ed}.json").read_text(encoding="utf-8"))
        for slug, info in data.get("films", {}).items():
            art = data.get("media", {}).get("films", {}).get(slug, {})
            out.append(
                {
                    "editionId": ed,
                    "slug": slug,
                    "archiveKey": f"{ed}/{slug}",
                    "title": info["title"],
                    "year": int(info["year"]) if info.get("year") else None,
                    "poster": art.get("poster", ""),
                }
            )
    return out


def merge_sources() -> list[dict]:
    watched = parse_watched()
    archive_films = load_archive_films()
    palette_data = json.loads((SITE / "content" / "palette-library.json").read_text(encoding="utf-8"))
    palette_by_ty = {}
    palette_by_arch = {}
    for row in palette_data.get("films", []):
        if row.get("archiveKey"):
            palette_by_arch[row["archiveKey"]] = row
        if row.get("year"):
            palette_by_ty[(norm_title(row["title"]), int(row["year"]))] = row

    # Index archive films by normalized (title, year) plus known title aliases
    arch_by_ty = {}
    for f in archive_films:
        if f["year"]:
            arch_by_ty[(norm_title(f["title"]), f["year"])] = f
    # Alias: "The French Dispatch of the Liberty, Kansas Evening Sun" -> Archive "The French Dispatch"
    for f in archive_films:
        if f["slug"] == "the-french-dispatch-of-the-liberty-kansas":
            arch_by_ty[(norm_title("The French Dispatch of the Liberty, Kansas Evening Sun"), 2021)] = f

    merged = []
    matched_arch_keys = set()

    for w in watched:
        key_ty = (norm_title(w["title"]), w["year"])
        arch = arch_by_ty.get(key_ty)
        pal = (palette_by_arch.get(arch["archiveKey"]) if arch else None) or palette_by_ty.get(key_ty)
        if arch:
            matched_arch_keys.add(arch["archiveKey"])

        # Canonical short display title (prefer Archive title if linked, else watched title)
        title = arch["title"] if arch else w["title"]
        if title == "Birdman or (The Unexpected Virtue of Ignorance)":
            short_title = "Birdman"
        elif title == "The French Dispatch of the Liberty, Kansas Evening Sun":
            short_title = "The French Dispatch"
        else:
            short_title = title

        # Stable unique ID
        base_slug = slugify(short_title)
        uid = arch["archiveKey"] if arch else f"watched/{base_slug}-{w['year']}"

        poster = ""
        if arch and local_asset_exists(arch["poster"]):
            poster = arch["poster"]
        elif pal and local_asset_exists(pal.get("poster", "")):
            poster = pal["poster"]

        check_slug = slugify(w["title"])
        check_slug_yr = f"{check_slug}-{w['year']}"
        is_excluded = check_slug in SERIES_OR_SHORT_EXCLUDES or check_slug_yr in SERIES_OR_SHORT_EXCLUDES

        merged.append(
            {
                "id": uid,
                "slug": arch["slug"] if arch else f"{base_slug}-{w['year']}",
                "title": short_title,
                "fullTitle": w["title"],
                "year": w["year"],
                "inArchive": bool(arch),
                "archiveKey": arch["archiveKey"] if arch else "",
                "inWatched": True,
                "boxdUrl": w["boxdUrl"],
                "paletteId": pal["id"] if pal else "",
                "poster": poster,
                "excluded": is_excluded,
            }
        )

    for f in archive_films:
        if f["archiveKey"] in matched_arch_keys:
            continue
        is_excluded = f["slug"] in SERIES_OR_SHORT_EXCLUDES
        pal = palette_by_arch.get(f["archiveKey"])
        poster = f["poster"] if local_asset_exists(f["poster"]) else (pal.get("poster", "") if pal and local_asset_exists(pal.get("poster", "")) else "")
        merged.append(
            {
                "id": f["archiveKey"],
                "slug": f["slug"],
                "title": f["title"],
                "fullTitle": f["title"],
                "year": f["year"],
                "inArchive": True,
                "archiveKey": f["archiveKey"],
                "inWatched": False,
                "boxdUrl": ARCHIVE_ONLY_URLS.get(f["archiveKey"], ""),
                "paletteId": pal["id"] if pal else "",
                "poster": poster,
                "excluded": is_excluded,
            }
        )

    # Deduplicate safety pass
    dedup = {}
    for item in merged:
        dedup[item["id"]] = item
    return list(dedup.values())


def fetch_lb_page(url: str) -> dict | None:
    if not url:
        return None
    for attempt in range(3):
        try:
            res = subprocess.run(
                [
                    "curl",
                    "-4",
                    "-sS",
                    "-L",
                    "-m",
                    "16",
                    "-A",
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
                    url,
                ],
                capture_output=True,
            )
            if res.returncode != 0 or not res.stdout:
                time.sleep(0.5 * (attempt + 1))
                continue
            body = res.stdout.decode("utf-8", "ignore")
            if "Just a moment" in body or "cf-mitigated" in body:
                time.sleep(1.0 * (attempt + 1))
                continue
            og_m = re.search(r'property="og:url"\s+content="([^"]+)"', body)
            lb_url = og_m.group(1) if og_m else url
            ld_m = re.search(r'<script type="application/ld\+json">(.*?)</script>', body, re.S)
            ld = {}
            if ld_m:
                raw_ld = re.sub(r"/\*.*?\*/", "", ld_m.group(1), flags=re.S).strip()
                try:
                    ld = json.loads(raw_ld)
                except Exception:
                    ld = {}
            agg = ld.get("aggregateRating") or {}
            rating = agg.get("ratingValue")
            rating_count = agg.get("ratingCount")
            review_count = agg.get("reviewCount")
            directors = [d.get("name", "").strip() for d in (ld.get("director") or []) if isinstance(d, dict) and d.get("name")]
            genres = [g for g in (ld.get("genre") or []) if isinstance(g, str)]
            poster_url = ld.get("image") or ""
            # Cast section from Letterboxd film page
            cast_block_m = re.search(r'<div id="tab-cast".*?<div class="cast-list[^"]*">(.*?)</div>', body, re.S)
            cast_src = cast_block_m.group(1) if cast_block_m else body
            cast = []
            seen_cast = set()
            for m in re.finditer(r'href="/actor/([^/"]+)/"[^>]*class="text-slug tooltip"[^>]*title="([^"]*)"[^>]*>([^<]+)</a>', cast_src):
                name = html_lib.unescape(m.group(3).strip())
                role = html_lib.unescape(m.group(2).strip())
                slug = m.group(1).strip()
                if name and slug not in seen_cast:
                    seen_cast.add(slug)
                    cast.append({"name": name, "slug": slug, "role": role})
            if not cast:
                for m in re.finditer(r'<a href="/actor/([^/"]+)/"[^>]*>([^<]+)</a>', cast_src):
                    name = html_lib.unescape(m.group(2).strip())
                    slug = m.group(1).strip()
                    if name and name != "Show All…" and slug not in seen_cast:
                        seen_cast.add(slug)
                        cast.append({"name": name, "slug": slug, "role": ""})
            runtime_m = re.search(r"(\d+)\s*&nbsp;mins", body)
            runtime = int(runtime_m.group(1)) if runtime_m else None
            tmdb_m = re.search(r"themoviedb\.org/movie/(\d+)", body)
            tmdb_id = int(tmdb_m.group(1)) if tmdb_m else None
            return {
                "letterboxdUrl": lb_url,
                "rating": float(rating) if rating is not None else None,
                "ratingCount": int(rating_count) if rating_count is not None else None,
                "reviewCount": int(review_count) if review_count is not None else None,
                "collectedAt": COLLECTED_AT,
                "directors": directors,
                "genres": genres,
                "cast": cast[:35],
                "runtime": runtime,
                "tmdbId": tmdb_id,
                "posterUrl": poster_url,
            }
        except Exception:
            time.sleep(0.5 * (attempt + 1))
    return None


def main() -> None:
    pool = merge_sources()
    cache = json.loads(LB_CACHE_PATH.read_text(encoding="utf-8")) if LB_CACHE_PATH.exists() else {}

    to_fetch = [item for item in pool if not item["excluded"] and item["boxdUrl"] and item["id"] not in cache]
    print(f"Total merged items: {len(pool)} | Active feature films: {sum(1 for x in pool if not x['excluded'])} | Need LB fetch: {len(to_fetch)}")

    if to_fetch:
        done = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
            fut_map = {ex.submit(fetch_lb_page, item["boxdUrl"]): item for item in to_fetch}
            for fut in concurrent.futures.as_completed(fut_map):
                item = fut_map[fut]
                info = fut.result()
                done += 1
                if info:
                    cache[item["id"]] = info
                if done % 25 == 0 or done == len(to_fetch):
                    print(f"  fetched {done}/{len(to_fetch)} (cached: {len(cache)})", flush=True)
                    LB_CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")

    LB_CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")

    # Merge cached metadata into pool
    enriched = []
    rated_count = 0
    cast_count = 0
    for item in pool:
        info = cache.get(item["id"]) or {}
        row = {**item, **info}
        if not row["excluded"]:
            if row.get("rating") is not None:
                rated_count += 1
            if row.get("cast"):
                cast_count += 1
        enriched.append(row)

    POOL_OUT_PATH.write_text(json.dumps({"collectedAt": COLLECTED_AT, "count": len(enriched), "films": enriched}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Saved {POOL_OUT_PATH}: {len(enriched)} total | {rated_count} with verified LB rating | {cast_count} with verified LB cast")


if __name__ == "__main__":
    main()
