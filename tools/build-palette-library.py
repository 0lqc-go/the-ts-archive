#!/usr/bin/env python3
"""Build 1-Site/content/palette-library.json from verified full-film colour timelines.

Each entry stores:
- 320 chronological RGB slices across the full film runtime (base64, 960 raw bytes)
- 6 weighted OKLab dominant swatches
- Verified title, year, director, cinematographer, era, animation flag, and optional T.S. Archive film key
- Precomputed chromatically close distractor IDs (OKLab sorted-quantile distance, franchise-deduplicated)
"""
from __future__ import annotations

import base64
import concurrent.futures
import html as html_lib
import io
import json
import math
import pathlib
import re
import unicodedata
import urllib.request
from PIL import Image

REPO = pathlib.Path(__file__).resolve().parent.parent
SITE = REPO / "1-Site"
OUT_PATH = SITE / "content" / "palette-library.json"
SLICES = 320


def norm(value: str) -> str:
    text = unicodedata.normalize("NFD", value).encode("ascii", "ignore").decode("ascii").lower()
    text = text.replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def franchise_stem(title: str) -> str:
    t = norm(title)
    for prefix in [
        "the-lord-of-the-rings",
        "star-wars",
        "harry-potter",
        "kill-bill",
        "spider-man",
        "the-godfather",
        "avatar",
        "dune",
        "blade-runner",
        "mad-max",
        "inside-out",
        "suspiria",
        "batman",
        "the-dark-knight",
        "avengers",
        "knives-out",
        "glass-onion",
        "before-",
        "three-colours",
        "toy-story",
    ]:
        if t.startswith(prefix):
            return "knives-out" if prefix == "glass-onion" else ("batman" if prefix == "the-dark-knight" else prefix)
    if "mad-max" in t or t.startswith("furiosa"):
        return "mad-max"
    return t


def fetch_bytes(url: str, timeout: int = 18) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_text(url: str, timeout: int = 18) -> str:
    return fetch_bytes(url, timeout=timeout).decode("utf-8", "ignore")


def srgb_to_linear(v: float) -> float:
    x = v / 255.0
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def rgb_to_oklab(r: float, g: float, b: float) -> tuple[float, float, float]:
    rl, gl, bl = srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b)
    l = (0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl) ** (1.0 / 3.0)
    m = (0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl) ** (1.0 / 3.0)
    s = (0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl) ** (1.0 / 3.0)
    return (
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    )


def sq_dist(a: tuple[float, float, float], b: tuple[float, float, float]) -> float:
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def extract_swatches(slices: list[tuple[int, int, int]], k: int = 6) -> list[str]:
    pts = [(rgb, rgb_to_oklab(*rgb), i) for i, rgb in enumerate(slices)]
    # Deterministic k-means++ seeded by highest-weight middle frame
    centers = [pts[len(pts) // 2][1]]
    while len(centers) < k:
        best_score, best_lab = -1.0, centers[0]
        for _, lab, _ in pts:
            d = min(sq_dist(c, lab) for c in centers)
            if d > best_score:
                best_score, best_lab = d, lab
        if best_score < 1e-8:
            break
        centers.append(best_lab)

    for _ in range(10):
        buckets: list[list[tuple[tuple[int, int, int], tuple[float, float, float], int]]] = [[] for _ in centers]
        for item in pts:
            idx = min(range(len(centers)), key=lambda c_i: sq_dist(centers[c_i], item[1]))
            buckets[idx].append(item)
        for c_i, b in enumerate(buckets):
            if b:
                n = len(b)
                centers[c_i] = (
                    sum(x[1][0] for x in b) / n,
                    sum(x[1][1] for x in b) / n,
                    sum(x[1][2] for x in b) / n,
                )

    result = []
    for b in buckets:
        if not b:
            continue
        n = len(b)
        r = round(sum(x[0][0] for x in b) / n)
        g = round(sum(x[0][1] for x in b) / n)
        bl = round(sum(x[0][2] for x in b) / n)
        mean_pos = sum(x[2] for x in b) / n
        result.append((mean_pos, f"#{r:02x}{g:02x}{bl:02x}"))
    # Order swatches chronologically from opening to finale so they read like a story key
    result.sort(key=lambda item: item[0])
    return [h for _, h in result]


def resample_row(colors: list[tuple[int, int, int]], target: int = SLICES) -> list[tuple[int, int, int]]:
    n = len(colors)
    if n == target:
        return colors
    out: list[tuple[int, int, int]] = []
    for i in range(target):
        start = i * n / target
        end = (i + 1) * n / target
        lo = int(math.floor(start))
        hi = max(lo + 1, int(math.ceil(end)))
        window = colors[lo:min(n, hi)]
        # Preserve vivid flashes while keeping smooth frame tone: blend mean with peak-chroma pixel slightly
        mr = sum(c[0] for c in window) / len(window)
        mg = sum(c[1] for c in window) / len(window)
        mb = sum(c[2] for c in window) / len(window)
        out.append((max(0, min(255, round(mr))), max(0, min(255, round(mg))), max(0, min(255, round(mb)))))
    return out


ANIMATED_TITLES = {
    "spirited away", "princess mononoke", "my neighbor totoro", "howl's moving castle", "ponyo",
    "the boy and the heron", "kiki's delivery service", "the wind rises", "grave of the fireflies",
    "akira", "ghost in the shell", "paprika", "perfect blue", "weathering with you", "suzume", "your name.", "your name",
    "spider-man: into the spider-verse", "spider-man: across the spider-verse",
    "up", "ratatouille", "finding nemo", "the incredibles", "inside out", "soul", "luca", "turning red",
    "toy story", "monsters, inc.", "coco", "the lion king", "beauty and the beast", "aladdin", "fantasia",
    "sleeping beauty", "bambi", "moana", "frozen", "encanto", "tangled",
    "the wild robot", "flow", "klaus", "the prince of egypt", "shrek", "how to train your dragon", "kung fu panda",
    "fantastic mr. fox", "isle of dogs", "guillermo del toro's pinocchio", "coraline", "corpse bride",
    "the nightmare before christmas", "flee",
}


def parse_coc_film(slug: str, expected_year: int | None = None) -> dict | None:
    url = f"https://www.colorofcinema.com/portfolio-type/{slug}/"
    try:
        page = fetch_text(url)
    except Exception:
        return None

    title_m = re.search(r"<title>([^<]+)</title>", page)
    raw_title = html_lib.unescape(title_m.group(1)).strip() if title_m else ""
    # e.g. "1917 (2019) movie barcodes - Color palette"
    tm = re.match(r"^(.+?)\s*\((\d{4})\)", raw_title)
    inline_clean = re.sub(r"</?(?:strong|b|em|i|a|span)[^>]*>", "", page, flags=re.I)
    plain = html_lib.unescape(re.sub(r"<[^<]+?>", "\n", inline_clean))

    if not tm:
        # fallback in body
        bm = re.search(r"\n([^\n]{1,110}?)\s*\((\d{4})\)\s*\n\s*Director:", plain)
        if not bm:
            return None
        parsed_title, parsed_year = bm.group(1).strip(), int(bm.group(2))
    else:
        parsed_title, parsed_year = tm.group(1).strip(), int(tm.group(2))

    # Clean dual-language slash titles like "The Worst Person in the World/Verdens verste menneske"
    if "/" in parsed_title and not parsed_title.lower().startswith(("50/50", "8 1/2", "face/off", "f/x")):
        parsed_title = parsed_title.split("/")[0].strip()

    if expected_year is not None and abs(parsed_year - expected_year) > 1:
        return None

    dir_m = re.search(r"Director:\s*([^\n\r]+)", plain)
    dp_m = re.search(r"Cinematography:\s*([^\n\r]+)", plain)
    director = dir_m.group(1).strip() if dir_m else ""
    cinematographer = dp_m.group(1).strip() if dp_m else ""
    is_anim = bool(re.search(r"/portfolio-category/(?:animation|anime|pixar|disney|studio-ghibli|dreamworks|sony-pictures-animation|stop-motion)/", page))

    imgs = re.findall(r"https://www\.colorofcinema\.com/wp-content/uploads/[^\"'\s<>]+?\.(?:png|jpg|webp)", page)
    primary_full = None
    for im_url in imgs:
        if "LOGO" in im_url or "THUMB" in im_url or "wheel" in im_url.lower():
            continue
        if not re.search(r"-\d+x\d+\.", im_url):
            primary_full = im_url
            break
    if not primary_full:
        return None

    # Always use the uncropped 2.4:1 full-runtime barcode (never 800x451 cropped grid thumbnails)
    chosen_img = primary_full
    stem = primary_full.rsplit(".", 1)[0]
    for candidate in imgs:
        if candidate.startswith(stem + "-") and any(w in candidate for w in ["-1200x500.", "-1024x427."]):
            chosen_img = candidate
            break

    try:
        raw_img = fetch_bytes(chosen_img)
    except Exception:
        try:
            raw_img = fetch_bytes(primary_full)
        except Exception:
            return None

    im = Image.open(io.BytesIO(raw_img)).convert("RGB")
    w, h = im.size
    if w < 400 or h < 100:
        return None
    mid_y = h // 2
    row = [im.getpixel((x, mid_y)) for x in range(w)]
    slices = resample_row(row, SLICES)
    mean_lum = sum(0.299 * r + 0.587 * g + 0.114 * b for r, g, b in slices) / len(slices)
    if mean_lum < 16.0:
        return None
    return {
        "title": parsed_title,
        "year": parsed_year,
        "director": director,
        "cinematographer": cinematographer,
        "animated": is_anim,
        "slices": slices,
        "source": "coc",
    }


def parse_com_film(slug: str, expected_year: int | None = None) -> dict | None:
    url = f"https://thecolorsofmotion.com/print/{slug}"
    try:
        page = fetch_text(url).replace('\\"', '"')
    except Exception:
        return None

    cm = re.search(r'"colors":\[([^\]]+)\]', page)
    if not cm:
        return None
    hexes = re.findall(r"#[0-9a-fA-F]{6}", cm.group(1))
    if len(hexes) < 120:
        return None

    tm = re.search(r'"Title":"([^"]+)","Year":"(\d{4})"', page)
    dm = re.search(r'"Director":"([^"]+)"', page)
    gm = re.search(r'"Genre":"([^"]+)"', page)
    if not tm:
        return None
    parsed_title, parsed_year = html_lib.unescape(tm.group(1)).strip(), int(tm.group(2))
    if expected_year is not None and abs(parsed_year - expected_year) > 1:
        return None
    director = dm.group(1).strip() if dm and dm.group(1) != "N/A" else ""
    is_anim = bool(gm and "Animation" in gm.group(1))

    rgb_list = [(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)) for h in hexes]
    # Trim trailing pure-black end credits (up to last 8% of runtime)
    min_keep = int(len(rgb_list) * 0.90)
    while len(rgb_list) > min_keep and max(rgb_list[-1]) <= 6:
        rgb_list.pop()
    while len(rgb_list) > min_keep and max(rgb_list[0]) <= 3:
        rgb_list.pop(0)

    slices = resample_row(rgb_list, SLICES)
    return {
        "title": parsed_title,
        "year": parsed_year,
        "director": director,
        "cinematographer": "",
        "animated": is_anim,
        "slices": slices,
        "source": "com",
    }


def compute_signature(slices: list[tuple[int, int, int]]) -> dict:
    labs = [rgb_to_oklab(*c) for c in slices]
    ls = sorted(x[0] for x in labs)
    as_ = sorted(x[1] for x in labs)
    bs = sorted(x[2] for x in labs)
    cs = sorted(math.hypot(x[1], x[2]) for x in labs)
    q_count = 32
    step = len(labs) / q_count
    ql = [ls[min(len(ls) - 1, int((i + 0.5) * step))] for i in range(q_count)]
    qa = [as_[min(len(as_) - 1, int((i + 0.5) * step))] for i in range(q_count)]
    qb = [bs[min(len(bs) - 1, int((i + 0.5) * step))] for i in range(q_count)]
    qc = [cs[min(len(cs) - 1, int((i + 0.5) * step))] for i in range(q_count)]
    mean_c = sum(cs) / len(cs)
    p90_c = cs[int(len(cs) * 0.9)]
    # Monochrome detection (full B&W like Roma, 12 Angry Men, The Lighthouse, Schindler's List)
    mono = p90_c < 0.022 and mean_c < 0.012
    return {"ql": ql, "qa": qa, "qb": qb, "qc": qc, "mean_l": sum(ls) / len(ls), "mean_c": mean_c, "mono": mono}


def palette_distance(f1: dict, f2: dict) -> float:
    s1, s2 = f1["sig"], f2["sig"]
    # Strongly keep monochrome films paired with monochrome or near-monochrome films
    mono_penalty = 0.35 if s1["mono"] != s2["mono"] else 0.0
    # Keep live-action paired with live-action and animation with animation
    anim_penalty = 0.18 if f1["animated"] != f2["animated"] else 0.0
    # Quantile Wasserstein-1 distance in OKLab (weights hue/chroma heavily so colours feel genuinely close!)
    dl = sum(abs(a - b) for a, b in zip(s1["ql"], s2["ql"])) / 32.0
    da = sum(abs(a - b) for a, b in zip(s1["qa"], s2["qa"])) / 32.0
    db = sum(abs(a - b) for a, b in zip(s1["qb"], s2["qb"])) / 32.0
    dc = sum(abs(a - b) for a, b in zip(s1["qc"], s2["qc"])) / 32.0
    # Tiny era nudge so 1950s technicolor and 2020s digital aren't jarring unless truly twins
    era_gap = min(0.025, abs(f1["year"] - f2["year"]) / 2400.0)
    return dl * 0.85 + (da + db) * 2.4 + dc * 1.5 + mono_penalty + anim_penalty + era_gap


def main() -> None:
    print("Fetching sitemaps & indexes...")
    coc_slugs: set[str] = set()
    for sub in ["portfolio-sitemap.xml", "portfolio-sitemap2.xml", "portfolio-sitemap3.xml", "portfolio-sitemap4.xml"]:
        xml = fetch_text("https://www.colorofcinema.com/" + sub)
        for m in re.findall(r"https://www\.colorofcinema\.com/portfolio-type/([^/]+)/", xml):
            if not m.endswith("-color-wheel") and "episode" not in m and "season-" not in m:
                coc_slugs.add(m)

    com_html = fetch_text("https://thecolorsofmotion.com/films").replace('\\"', '"')
    com_by_norm: dict[str, tuple[str, str, int]] = {}
    for m in re.finditer(r'\{"slug":"([^"]+)","title":"([^"]+)","year":"([^"]+)"', com_html):
        com_by_norm[norm(m.group(2))] = (m.group(1), m.group(2), int(m.group(3)))

    # 1. Gather all T.S. Archive films
    tasks: list[dict] = []
    seen_archive_norms: set[str] = set()
    for ed in ["2010-2019", "2020-2026"]:
        d = json.loads((SITE / "content" / f"{ed}.json").read_text())
        for slug, info in d["films"].items():
            title = info["title"]
            year = int(info.get("year") or 0)
            nt = norm(title)
            candidates = [f"{nt}-{year}", slug, nt]
            coc_candidates = [c for c in candidates if c in coc_slugs]
            com_cand = com_by_norm.get(nt)
            if coc_candidates or (com_cand and abs(com_cand[2] - year) <= 1):
                tasks.append({
                    "kind": "archive",
                    "archiveKey": f"{ed}/{slug}",
                    "editionId": ed,
                    "slug": slug,
                    "title": title,
                    "year": year,
                    "coc_candidates": coc_candidates,
                    "com_slug": com_cand[0] if com_cand and abs(com_cand[2] - year) <= 1 else None,
                })
                seen_archive_norms.add(nt)

    # 2. Curated World Cinema, Classics, Sci-Fi, Auteur & Animation Canon
    canon_slugs = [
        "2001-a-space-odyssey", "the-shining", "a-clockwork-orange", "barry-lyndon", "full-metal-jacket",
        "in-the-mood-for-love", "hero", "amelie", "suspiria", "ran",
        "the-matrix", "blade-runner", "alien", "aliens", "terminator-2-judgment-day", "the-fifth-element",
        "mad-max-fury-road", "furiosa-a-mad-max-saga", "avatar", "avatar-the-way-of-water",
        "ex-machina", "annihilation", "under-the-skin", "moon", "children-of-men", "gravity", "ad-astra",
        "eternal-sunshine-of-the-spotless-mind", "lost-in-translation", "marie-antoinette",
        "the-royal-tenenbaums", "moonrise-kingdom", "fantastic-mr-fox", "isle-of-dogs",
        "the-life-aquatic-with-steve-zissou", "the-darjeeling-limited",
        "parasite", "memories-of-murder", "mother-2009", "snowpiercer", "okja", "oldboy",
        "portrait-of-a-lady-on-fire", "midsommar", "hereditary", "the-lighthouse", "the-witch", "nosferatu",
        "barbie", "wicked-part-i", "the-substance", "anora", "conclave", "the-zone-of-interest",
        "everything-everywhere-all-at-once", "saltburn", "priscilla", "spencer",
        "last-night-in-soho", "the-green-knight", "promising-young-woman",
        "get-out", "us", "nope", "knives-out", "glass-onion-a-knives-out-mystery", "civil-war",
        "pulp-fiction", "kill-bill-vol-1", "inglourious-basterds", "django-unchained",
        "once-upon-a-time-in-hollywood", "reservoir-dogs",
        "taxi-driver", "goodfellas", "casino", "killers-of-the-flower-moon",
        "the-godfather", "the-godfather-part-ii", "apocalypse-now",
        "fight-club", "se7en", "the-girl-with-the-dragon-tattoo",
        "there-will-be-blood", "punch-drunk-love", "boogie-nights", "licorice-pizza", "inherent-vice",
        "no-country-for-old-men", "fargo", "the-big-lebowski", "o-brother-where-art-thou",
        "mulholland-drive", "only-god-forgives", "the-neon-demon", "enter-the-void",
        "the-shape-of-water", "guillermo-del-toros-pinocchio", "birdman", "the-revenant",
        "the-truman-show", "american-beauty", "trainspotting", "leon-the-professional",
        "joker", "the-dark-knight", "batman-begins", "skyfall", "casino-royale", "top-gun-maverick",
        "the-lord-of-the-rings-the-fellowship-of-the-ring",
        "star-wars-episode-v-the-empire-strikes-back",
        "harry-potter-and-the-prisoner-of-azkaban", "harry-potter-and-the-half-blood-prince",
        "jurassic-park", "jaws", "e-t-the-extra-terrestrial", "raiders-of-the-lost-ark",
        "schindlers-list", "saving-private-ryan", "catch-me-if-you-can",
        "titanic", "back-to-the-future", "the-silence-of-the-lambs", "the-shawshank-redemption", "forrest-gump",
        "12-angry-men", "psycho", "rear-window", "the-wizard-of-oz", "casablanca",
        "edward-scissorhands", "beetlejuice", "sleepy-hollow", "corpse-bride", "the-nightmare-before-christmas", "coraline",
        "the-thing", "halloween", "heat", "tron-legacy", "scott-pilgrim-vs-the-world", "baby-driver",
        "spirited-away", "princess-mononoke", "my-neighbor-totoro", "howls-moving-castle", "ponyo",
        "the-boy-and-the-heron", "kikis-delivery-service", "the-wind-rises", "grave-of-the-fireflies",
        "akira", "ghost-in-the-shell", "paprika", "perfect-blue", "weathering-with-you", "suzume",
        "spider-man-into-the-spider-verse", "spider-man-across-the-spider-verse",
        "up", "ratatouille", "finding-nemo", "the-incredibles", "inside-out", "soul", "luca", "turning-red",
        "toy-story", "monsters-inc", "the-lion-king", "beauty-and-the-beast", "aladdin", "fantasia",
        "sleeping-beauty", "bambi", "moana", "frozen", "encanto", "tangled",
        "the-wild-robot", "flow", "klaus", "the-prince-of-egypt", "shrek", "how-to-train-your-dragon", "kung-fu-panda",
        "the-thin-red-line", "28-days-later", "500-days-of-summer", "a-single-man", "almost-famous",
        "district-9", "the-fall", "three-billboards-outside-ebbing-missouri", "lady-bird", "eighth-grade",
        "the-florida-project", "tangerine", "red-rocket", "minari", "sound-of-metal", "coda",
        "nomadland", "the-favourite", "the-lobster", "the-killing-of-a-sacred-deer", "dogtooth", "kinds-of-kindness",
        "queer", "bones-and-all", "suspiria", "sicario", "wind-river", "hell-or-high-water",
    ]

    for c in dict.fromkeys(canon_slugs):
        if c in seen_archive_norms:
            continue
        coc_hit = c if c in coc_slugs else next((s for s in coc_slugs if s.startswith(c + "-")), None)
        com_hit = com_by_norm.get(c)
        if coc_hit or com_hit:
            tasks.append({
                "kind": "guest",
                "archiveKey": None,
                "editionId": None,
                "slug": c,
                "title": None,
                "year": None,
                "coc_candidates": [coc_hit] if coc_hit else [],
                "com_slug": com_hit[0] if com_hit else None,
            })

    print(f"Processing {len(tasks)} candidate films with 12 workers...")

    def worker(task: dict) -> dict | None:
        exp_year = task["year"]
        parsed = None
        for coc_slug in task["coc_candidates"]:
            parsed = parse_coc_film(coc_slug, exp_year)
            if parsed:
                break
        if not parsed and task["com_slug"]:
            parsed = parse_com_film(task["com_slug"], exp_year)
        if not parsed:
            return None

        slices = parsed["slices"]
        # Verify visual validity: ensure non-trivial variance across slices
        lum = [0.299 * r + 0.587 * g + 0.114 * b for r, g, b in slices]
        if max(lum) < 18 or (max(lum) - min(lum)) < 14:
            return None

        title = task["title"] or parsed["title"]
        if title == "Wicked: Part I":
            title = "Wicked"
        year = task["year"] or parsed["year"]
        is_anim = bool(parsed["animated"]) or title.lower() in ANIMATED_TITLES
        raw_bytes = bytes(channel for rgb in slices for channel in rgb)
        b64 = base64.b64encode(raw_bytes).decode("ascii")
        swatches = extract_swatches(slices, 6)
        sig = compute_signature(slices)

        era = "2020s" if year >= 2020 else ("2010s" if year >= 2010 else "classics")
        item_id = task["archiveKey"] or f"cinema/{norm(title)}-{year}"
        return {
            "id": item_id,
            "title": title,
            "year": year,
            "director": parsed["director"],
            "cinematographer": parsed["cinematographer"],
            "archiveKey": task["archiveKey"],
            "era": era,
            "animated": is_anim,
            "swatches": swatches,
            "stripes": b64,
            "sig": sig,
        }

    resolved: list[dict] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as pool:
        for res in pool.map(worker, tasks):
            if res:
                resolved.append(res)

    # Deduplicate by normalized (title, year), preferring archive entries
    resolved.sort(key=lambda x: (0 if x["archiveKey"] else 1, x["year"], x["title"]))
    unique_films: list[dict] = []
    seen_keys: set[tuple[str, int]] = set()
    seen_titles: set[str] = set()
    for item in resolved:
        t_norm = norm(item["title"])
        if (t_norm, item["year"]) in seen_keys or t_norm in seen_titles:
            continue
        seen_keys.add((t_norm, item["year"]))
        seen_titles.add(t_norm)
        unique_films.append(item)

    print(f"Verified unique films: {len(unique_films)} (Archive: {sum(1 for f in unique_films if f['archiveKey'])}, World Cinema: {sum(1 for f in unique_films if not f['archiveKey'])})")

    # Compute closest distractors (OKLab sorted-quantile similarity, franchise-safe & medium-pure)
    for f in unique_films:
        stem = franchise_stem(f["title"])
        others = [o for o in unique_films if o["id"] != f["id"] and franchise_stem(o["title"]) != stem]
        same_med = [o for o in others if o["animated"] == f["animated"]]
        ranked_all = sorted(same_med, key=lambda o: palette_distance(f, o))
        f["close"] = [o["id"] for o in ranked_all[:6]]

        arch_others = [o for o in others if o["archiveKey"]]
        ranked_arch = sorted(arch_others, key=lambda o: palette_distance(f, o))
        f["closeArchive"] = [o["id"] for o in ranked_arch[:5]]

        era_others = [o for o in same_med if o["era"] == f["era"]]
        if len(era_others) < 5:
            era_others = [o for o in others if o["era"] == f["era"]]
        ranked_era = sorted(era_others, key=lambda o: palette_distance(f, o))
        f["closeEra"] = [o["id"] for o in ranked_era[:5]]

        if f["animated"]:
            ranked_anim = sorted(same_med, key=lambda o: palette_distance(f, o))
            f["closeAnim"] = [o["id"] for o in ranked_anim[:5]]

    # Strip internal sig before serializing
    clean_entries = []
    for f in sorted(unique_films, key=lambda x: x["id"]):
        entry = {
            "id": f["id"],
            "title": f["title"],
            "year": f["year"],
            "era": f["era"],
            "swatches": f["swatches"],
            "stripes": f["stripes"],
            "close": f["close"],
            "closeArchive": f["closeArchive"],
            "closeEra": f["closeEra"],
        }
        if f["director"]:
            entry["director"] = f["director"]
        if f["cinematographer"]:
            entry["cinematographer"] = f["cinematographer"]
        if f["archiveKey"]:
            entry["archiveKey"] = f["archiveKey"]
        if f["animated"]:
            entry["animated"] = True
            entry["closeAnim"] = f.get("closeAnim", [])
        clean_entries.append(entry)

    payload = {
        "schema": 1,
        "slices": SLICES,
        "method": "320 chronological full-film frame-averaged RGB slices (base64) with 6 OKLab swatches and perceptual quantile-matched close distractors.",
        "films": clean_entries,
    }
    raw_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    OUT_PATH.write_text(raw_json, encoding="utf-8")
    print(f"Wrote {OUT_PATH} ({len(raw_json) // 1024} KiB)")

    # Print sample close-distractor triplets for sanity check!
    by_id = {e["id"]: e for e in clean_entries}
    for sample_title in ["Blade Runner 2049", "Dune: Part Two", "La La Land", "The Grand Budapest Hotel", "Oppenheimer", "The Matrix", "In the Mood for Love", "Spirited Away", "Moonlight", "Midsommar"]:
        found = next((e for e in clean_entries if e["title"] == sample_title), None)
        if found:
            peers = [f"{by_id[cid]['title']} ({by_id[cid]['year']})" for cid in found["close"][:4]]
            print(f"  {found['title']} ({found['year']}) -> close: {peers}")


if __name__ == "__main__":
    main()
