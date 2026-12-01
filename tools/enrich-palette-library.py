#!/usr/bin/env python3
"""Enrich 1-Site/content/palette-library.json with:
1. Additional verified auteur & T.S. Archive full-film colour timelines from Color of Cinema
2. Local 2:3 theatrical WebP posters (1-Site/assets/palettes/<slug>.webp) for all non-archive films
3. Verified Director, Lead/Featured Actor, Composer, and Cinematographer credit threads (`threads`)
   so every Color Palette quiz question links 3 films by a genuine shared artist credit.
"""
from __future__ import annotations

import base64
import collections
import concurrent.futures
import html as html_lib
import io
import json
import math
import pathlib
import re
import subprocess
import unicodedata
import urllib.parse
from PIL import Image, ImageOps

REPO = pathlib.Path(__file__).resolve().parent.parent
SITE = REPO / "1-Site"
LIB_PATH = SITE / "content" / "palette-library.json"
POSTER_DIR = SITE / "assets" / "palettes"
SLICES = 320

EXTRA_COC_FILMS = [
    # (coc_slug, optional_archive_key, optional_title_override)
    ("tar", "2020-2026/tar-2022", "TÁR"),
    ("before-sunrise", None, "Before Sunrise"),
    ("before-sunset", None, "Before Sunset"),
    ("boyhood", None, "Boyhood"),
    ("the-florida-project", None, "The Florida Project"),
    ("perfect-blue", None, "Perfect Blue"),
    ("tokyo-godfathers", None, "Tokyo Godfathers"),
    ("seven-samurai", None, "Seven Samurai"),
    ("high-and-low", None, "High and Low"),
    ("evil-does-not-exist", None, "Evil Does Not Exist"),
    ("wheel-of-fortune-and-fantasy", None, "Wheel of Fortune and Fantasy"),
    ("moonrise-kingdom", None, "Moonrise Kingdom"),
]

# Recognizable featured/supporting actors allowed beyond IMDb's top-2 billing & Archive credits
NOTABLE_ACTORS = {
    "ryan gosling", "emma stone", "timothee chalamet", "leonardo dicaprio", "joaquin phoenix",
    "christian bale", "cate blanchett", "amy adams", "brad pitt", "robert pattinson",
    "jake gyllenhaal", "scarlett johansson", "natalie portman", "florence pugh", "song kangho",
    "tony leung chiuwai", "willem dafoe", "oscar isaac", "cillian murphy", "saoirse ronan",
    "ethan hawke", "julie delpy", "ralph fiennes", "tilda swinton", "carey mulligan",
    "tom hardy", "matt damon", "robert de niro", "al pacino", "harrison ford",
    "sigourney weaver", "tom hanks", "samuel l jackson", "frances mcdormand", "colin farrell",
    "jesse plemons", "andrew garfield", "adam driver", "margot robbie", "anya taylorjoy",
    "barry keoghan", "paul dano", "rooney mara", "lea seydoux", "mahershala ali",
    "jk simmons", "austin butler", "philip seymour hoffman", "sandra huller", "paul mescal",
    "josh brolin", "javier bardem", "emily blunt", "rebecca ferguson", "zendaya",
    "benedict cumberbatch", "mark ruffalo", "robert downey jr", "chris evans", "michael fassbender",
    "kate winslet", "morgan freeman", "uma thurman", "christoph waltz", "harvey keitel",
    "bill murray", "edward norton", "owen wilson", "jason schwartzman", "jeff goldblum",
    "adrien brody", "gael garcia bernal", "benicio del toro", "dev patel", "michelle yeoh",
    "ke huy quan", "daniel craig", "mads mikkelsen", "ewan mcgregor", "jack nicholson",
    "keanu reeves", "laurence fishburne", "carrieanne moss", "viggo mortensen", "ian mckellen",
    "elijah wood", "daniel radcliffe", "emma watson", "rupert grint", "alan rickman",
    "gary oldman", "helena bonham carter", "johnny depp", "winona ryder", "anne hathaway",
    "matthew mcconaughey", "jessica chastain", "michael caine", "joseph gordonlevitt", "marion cotillard",
    "ken watanabe", "hugh jackman", "juliette binoche", "anders danielsen lie", "renate reinsve",
    "jessie buckley", "olivia colman", "rachel weisz", "nicholas hoult", "steven yeun",
    "john cho", "laura dern", "kirsten dunst", "elizabeth debicki", "lupita nyongo",
    "daniel kaluuya", "toni collette", "tatsuya nakadai", "toshiro mifune", "choi minsik",
    "lee byunghun", "kim minhee", "zoe saldana", "robin williams", "jennifer lawrence",
    "jonah hill", "channing tatum", "brie larson", "viola davis", "octavia spencer",
    "sam rockwell", "woody harrelson", "john goodman", "steve buscemi", "jeff bridges",
    "george clooney", "julia roberts", "nicole kidman", "charlize theron", "tom cruise",
}

NAME_ALIASES = {
    "Tony Leung": "Tony Leung Chiu-wai",
    "Chiu-wai Tony Leung": "Tony Leung Chiu-wai",
    "Hoyte Van Hoytema": "Hoyte van Hoytema",
    "Lukasz Zal": "Łukasz Żal",
    "Johann Johannsson": "Jóhann Jóhannsson",
    "Trent Reznor": "Trent Reznor & Atticus Ross",
    "Atticus Ross": "Trent Reznor & Atticus Ross",
    "Trent Reznor and Atticus Ross": "Trent Reznor & Atticus Ross",
    "Joel Coen": "Joel & Ethan Coen",
    "Ethan Coen": "Joel & Ethan Coen",
    "Anthony Russo": "Anthony & Joe Russo",
    "Joe Russo": "Anthony & Joe Russo",
    "Josh Safdie": "Safdie Brothers",
    "Benny Safdie": "Safdie Brothers",
    "Phil Lord": "Phil Lord & Christopher Miller",
    "Christopher Miller": "Phil Lord & Christopher Miller",
    "Daniel Kwan": "Daniels",
    "Daniel Scheinert": "Daniels",
    "Radwimps": "RADWIMPS",
    "Yimou Zhang": "Zhang Yimou",
    "Kar-Wai Wong": "Wong Kar-wai",
    "Kar Wai Wong": "Wong Kar-wai",
    "Chan-wook Park": "Park Chan-wook",
    "Joon-ho Bong": "Bong Joon-ho",
    "Chung-hoon Chung": "Chung Chung-hoon",
    "Kyung-pyo Hong": "Hong Kyung-pyo",
    "John Musker": "Ron Clements & John Musker",
    "Ron Clements": "Ron Clements & John Musker",
}

IMDB_OVERRIDES = {
    "2010-2019/1917": ("tt8579674", "George MacKay, Dean-Charles Chapman"),
}


def curl_bytes(url: str, timeout: int = 15) -> bytes | None:
    res = subprocess.run(
        ["curl", "-4", "-sS", "-L", "-f", "--retry", "2", "--retry-delay", "1", "-m", str(timeout), "-A", "Mozilla/5.0", url],
        capture_output=True,
    )
    if res.returncode != 0 or not res.stdout:
        return None
    return res.stdout


def norm_slug(value: str) -> str:
    text = unicodedata.normalize("NFD", value).encode("ascii", "ignore").decode("ascii").lower()
    text = text.replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def norm_words(value: str) -> str:
    return norm_slug(value).replace("-", " ").strip()


def clean_person_name(raw: str) -> str:
    s = re.sub(r"\s+", " ", raw or "").strip()
    s = re.sub(r"\s*\([^)]*\)\s*", " ", s).strip()
    s = re.sub(r"\s+", " ", s)
    return NAME_ALIASES.get(s, s)


def person_key(name: str) -> str:
    t = unicodedata.normalize("NFD", clean_person_name(name)).encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "", t)


def split_people(raw: str) -> list[str]:
    if not raw:
        return []
    s = re.sub(r"\s+", " ", raw).strip()
    if s in NAME_ALIASES:
        return [NAME_ALIASES[s]]
    parts = re.split(r"\s*(?:,|/|&|\band\b)\s*", s)
    out = []
    for p in parts:
        c = clean_person_name(p)
        if c and len(c) > 2 and not re.match(r"^Q\d+$", c):
            out.append(c)
    return out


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
    buckets = [[] for _ in centers]
    for _ in range(10):
        buckets = [[] for _ in centers]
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
    result.sort(key=lambda item: item[0])
    return [h for _, h in result]


def resample_row(colors: list[tuple[int, int, int]], target: int = SLICES) -> list[tuple[int, int, int]]:
    n = len(colors)
    if n == target:
        return colors
    out = []
    for i in range(target):
        start = i * n / target
        end = (i + 1) * n / target
        lo = int(math.floor(start))
        hi = max(lo + 1, int(math.ceil(end)))
        window = colors[lo:min(n, hi)]
        mr = sum(c[0] for c in window) / len(window)
        mg = sum(c[1] for c in window) / len(window)
        mb = sum(c[2] for c in window) / len(window)
        out.append((max(0, min(255, round(mr))), max(0, min(255, round(mg))), max(0, min(255, round(mb)))))
    return out


def fetch_coc_entry(coc_slug: str, archive_key: str | None, title_override: str | None) -> dict | None:
    raw_html = curl_bytes(f"https://www.colorofcinema.com/portfolio-type/{coc_slug}/")
    if not raw_html:
        return None
    page = raw_html.decode("utf-8", "ignore")
    title_m = re.search(r"<title>([^<]+)</title>", page)
    raw_title = html_lib.unescape(title_m.group(1)).strip() if title_m else ""
    tm = re.match(r"^(.+?)\s*\((\d{4})\)", raw_title)
    inline_clean = re.sub(r"</?(?:strong|b|em|i|a|span)[^>]*>", "", page, flags=re.I)
    plain = html_lib.unescape(re.sub(r"<[^<]+?>", "\n", inline_clean))
    if not tm:
        bm = re.search(r"\n([^\n]{1,110}?)\s*\((\d{4})\)\s*\n\s*Director:", plain)
        if not bm:
            return None
        parsed_title, parsed_year = bm.group(1).strip(), int(bm.group(2))
    else:
        parsed_title, parsed_year = tm.group(1).strip(), int(tm.group(2))
    if title_override:
        parsed_title = title_override
    elif "/" in parsed_title:
        parsed_title = parsed_title.split("/")[0].strip()

    dir_m = re.search(r"Director:\s*([^\n\r]+)", plain)
    dp_m = re.search(r"Cinematography:\s*([^\n\r]+)", plain)
    director = re.sub(r"\s+", " ", dir_m.group(1)).strip() if dir_m else ""
    dp = re.sub(r"\s+", " ", dp_m.group(1)).strip() if dp_m else ""
    is_anim = bool(re.search(r"/portfolio-category/(?:animation|anime|pixar|disney|studio-ghibli|dreamworks|sony-pictures-animation|stop-motion)/", page)) or coc_slug in ("perfect-blue", "tokyo-godfathers")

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
    chosen_img = primary_full
    stem = primary_full.rsplit(".", 1)[0]
    for candidate in imgs:
        if candidate.startswith(stem + "-") and any(w in candidate for w in ["-1200x500.", "-1024x427."]):
            chosen_img = candidate
            break
    raw_img = curl_bytes(chosen_img) or curl_bytes(primary_full)
    if not raw_img:
        return None
    im = Image.open(io.BytesIO(raw_img)).convert("RGB")
    w, h = im.size
    if w < 400 or h < 100:
        return None
    row = [im.getpixel((x, h // 2)) for x in range(w)]
    slices = resample_row(row, SLICES)
    mean_lum = sum(0.299 * r + 0.587 * g + 0.114 * b for r, g, b in slices) / len(slices)
    if mean_lum < 16.0:
        return None
    b64 = base64.b64encode(bytes(v for rgb in slices for v in rgb)).decode("ascii")
    era = "2020s" if parsed_year >= 2020 else ("2010s" if parsed_year >= 2010 else "classics")
    fid = archive_key if archive_key else f"cinema/{norm_slug(parsed_title)}-{parsed_year}"
    entry = {
        "id": fid,
        "title": parsed_title,
        "year": parsed_year,
        "era": era,
        "swatches": extract_swatches(slices, 6),
        "stripes": b64,
    }
    if archive_key:
        entry["archiveKey"] = archive_key
    if is_anim:
        entry["animated"] = True
    if director:
        entry["director"] = director
    if dp:
        entry["cinematographer"] = dp
    return entry


def decode_oklab_signature(b64: str) -> list[tuple[float, float, float]]:
    raw = base64.b64decode(b64)
    labs = [rgb_to_oklab(raw[i], raw[i + 1], raw[i + 2]) for i in range(0, len(raw), 3)]
    # Sort by lightness for distribution similarity + blend with chronological subsamples
    by_l = sorted(labs, key=lambda x: x[0])
    quantiles = [by_l[int(q * (len(by_l) - 1))] for q in [i / 23.0 for i in range(24)]]
    chrono = [labs[int(q * (len(labs) - 1))] for q in [i / 15.0 for i in range(16)]]
    return quantiles + chrono


def sig_distance(a: list[tuple[float, float, float]], b: list[tuple[float, float, float]]) -> float:
    q_dist = sum(math.sqrt(sq_dist(a[i], b[i])) for i in range(24)) / 24.0
    c_dist = sum(math.sqrt(sq_dist(a[24 + i], b[24 + i])) for i in range(16)) / 16.0
    return 0.72 * q_dist + 0.28 * c_dist


def match_imdb_and_poster(film: dict) -> dict:
    fid = film["id"]
    title = film["title"]
    year = int(film["year"])
    if fid in IMDB_OVERRIDES:
        tt, stars = IMDB_OVERRIDES[fid]
        return {"id": fid, "tt": tt, "stars": stars, "image": ""}

    for q in [f"{title} {year}", title]:
        clean_q = re.sub(r"[^a-z0-9 ]+", " ", norm_words(q)).strip()
        if not clean_q:
            continue
        url = f"https://v3.sg.media-imdb.com/suggestion/{clean_q[0]}/{urllib.parse.quote(clean_q[:45])}.json"
        raw = curl_bytes(url, timeout=10)
        if not raw:
            continue
        try:
            data = json.loads(raw.decode("utf-8", "ignore"))
        except Exception:
            continue
        candidates = [
            d for d in data.get("d", [])
            if str(d.get("id", "")).startswith("tt")
            and d.get("qid") in ("movie", "tvMovie", "short", "video", None)
        ]
        best, best_score = None, -999
        nt = norm_words(title)
        for d in candidates:
            dy = d.get("y")
            if dy is None or abs(int(dy) - year) > 2:
                continue
            ydiff = abs(int(dy) - year)
            dl = norm_words(d.get("l", ""))
            score = (50 if ydiff == 0 else 30) + (60 if dl == nt else (35 if (nt in dl or dl in nt) else 0))
            if d.get("i", {}).get("imageUrl"):
                score += 10
            if score > best_score:
                best_score, best = score, d
        if best and best_score >= 45:
            return {
                "id": fid,
                "tt": best["id"],
                "stars": best.get("s", ""),
                "image": best.get("i", {}).get("imageUrl", ""),
            }
    return {"id": fid, "tt": None, "stars": "", "image": ""}


def ensure_local_poster(film: dict, image_url: str) -> str:
    if film.get("archiveKey"):
        return ""
    slug = film["id"].split("/")[-1]
    rel = f"assets/palettes/{slug}.webp"
    dest = SITE / rel
    if dest.exists() and dest.stat().st_size > 1200:
        return rel
    if not image_url:
        return ""
    POSTER_DIR.mkdir(parents=True, exist_ok=True)
    resized_url = re.sub(r"\._V1_.*$", "._V1_QL82_UX300_.jpg", image_url)
    raw = curl_bytes(resized_url, timeout=15) or curl_bytes(image_url, timeout=15)
    if not raw:
        return ""
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    fitted = ImageOps.fit(im, (220, 330), method=Image.Resampling.LANCZOS, centering=(0.5, 0.35))
    fitted.save(dest, "WEBP", quality=80, method=6)
    return rel


def main() -> None:
    lib = json.loads(LIB_PATH.read_text())
    by_id = {f["id"]: f for f in lib["films"]}

    print("1. Fetching extra auteur & archive palettes...")
    for coc_slug, arch_key, title_ov in EXTRA_COC_FILMS:
        target_check = arch_key or f"cinema/{coc_slug}"
        if any(f.get("archiveKey") == arch_key and arch_key for f in by_id.values()):
            continue
        if any(norm_slug(f["title"]) == norm_slug(title_ov or coc_slug) for f in by_id.values()):
            continue
        added = fetch_coc_entry(coc_slug, arch_key, title_ov)
        if added:
            by_id[added["id"]] = added
            print(f"   + Added {added['id']} ({added['title']} · {added['year']})")

    films = sorted(by_id.values(), key=lambda x: x["id"])
    print(f"Total films in library: {len(films)} (Archive: {sum(1 for f in films if f.get('archiveKey'))})")

    print("2. Matching IMDb IDs & downloading local 2:3 WebP posters...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        imdb_list = list(ex.map(match_imdb_and_poster, films))
    imdb_by_id = {m["id"]: m for m in imdb_list}

    def dl_task(f: dict) -> tuple[str, str]:
        return f["id"], ensure_local_poster(f, imdb_by_id[f["id"]].get("image", ""))

    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        poster_results = dict(ex.map(dl_task, films))

    for f in films:
        if not f.get("archiveKey"):
            p = poster_results.get(f["id"], "")
            if not p:
                raise RuntimeError(f"Missing poster for non-archive film: {f['id']}")
            f["poster"] = p
        else:
            f.pop("poster", None)

    print("3. Fetching verified credits from Wikidata + Archive...")
    tts = sorted({m["tt"] for m in imdb_list if m.get("tt")})
    wd_credits = collections.defaultdict(lambda: {"director": set(), "actor": set(), "composer": set(), "dp": set()})
    for i in range(0, len(tts), 75):
        batch = tts[i:i + 75]
        values = " ".join(f'"{t}"' for t in batch)
        for role, prop in [("director", "P57"), ("composer", "P86"), ("dp", "P344"), ("actor", "P161")]:
            query = f"""
            SELECT ?imdb ?personLabel WHERE {{
              VALUES ?imdb {{ {values} }}
              ?film wdt:P345 ?imdb ; wdt:{prop} ?person .
              SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en". }}
            }}
            """
            url = "https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": query})
            res = subprocess.run(
                [
                    "curl", "-4", "-sS", "-m", "25",
                    "-H", "Accept: application/sparql-results+json",
                    "-H", "User-Agent: TSArchivePaletteBuilder/1.0",
                    url,
                ],
                capture_output=True,
            )
            if res.returncode == 0 and res.stdout:
                data = json.loads(res.stdout.decode("utf-8", "ignore"))
                for b in data.get("results", {}).get("bindings", []):
                    tt = b["imdb"]["value"]
                    name = clean_person_name(b["personLabel"]["value"])
                    if name and not re.match(r"^Q\d+$", name):
                        wd_credits[tt][role].add(name)

    # Load T.S. Archive credits from 2010-2019.json, 2020-2026.json, and connections
    arch_credits = collections.defaultdict(lambda: {"director": set(), "actor": set(), "composer": set(), "dp": set()})
    archive_known_actors = set(NOTABLE_ACTORS)
    for eid in ("2010-2019", "2020-2026"):
        ed = json.loads((SITE / f"content/{eid}.json").read_text())
        for slug, info in ed.get("films", {}).items():
            fk = f"{eid}/{slug}"
            for n in split_people(info.get("director", "")):
                arch_credits[fk]["director"].add(n)
            for cg in info.get("credits", []):
                r = cg.get("role", "")
                rk = (
                    "director" if r in ("Director", "Creator") else
                    "actor" if r in ("Cast", "Cast & Grid") else
                    "dp" if r == "Cinematography" else
                    "composer" if r in ("Original Score", "Music") else None
                )
                if rk:
                    for raw_n in cg.get("names", []):
                        for n in split_people(raw_n):
                            arch_credits[fk][rk].add(n)
                            if rk == "actor":
                                archive_known_actors.add(person_key(n))
        for ch in ed.get("chapters", []):
            for aw in ch.get("awards", []):
                aid = aw.get("id", "")
                for ent in [aw.get("winner"), *(aw.get("nominees") or [])]:
                    if not ent:
                        continue
                    fslugs = ent.get("films") or []
                    detail = (ent.get("detail") or "").strip()
                    title = (ent.get("title") or "").strip()
                    if aid in ("best-original-score", "best-original-score-of-the-decade", "composer-of-the-decade"):
                        person = detail if len(fslugs) == 1 and detail else title
                        for s in fslugs:
                            for n in split_people(person):
                                arch_credits[f"{eid}/{s}"]["composer"].add(n)
                    elif aid == "best-cinematography" and detail:
                        for s in fslugs:
                            for n in split_people(detail):
                                arch_credits[f"{eid}/{s}"]["dp"].add(n)
                    elif aid in ("best-actor", "best-actress", "best-supporting-actor", "best-supporting-actress", "best-breakthrough-performance") and detail:
                        for s in fslugs:
                            for n in split_people(detail):
                                arch_credits[f"{eid}/{s}"]["actor"].add(n)
                                archive_known_actors.add(person_key(n))

    # Also include top-billed IMDb stars in archive_known_actors so lead actors are always recognized
    for m in imdb_list:
        for n in split_people(m.get("stars", "")):
            archive_known_actors.add(person_key(n))

    print("4. Computing OKLab chromatic signatures & verified artist threads...")
    sigs = {f["id"]: decode_oklab_signature(f["stripes"]) for f in films}
    film_by_id = {f["id"]: f for f in films}

    canon_display = {}
    film_roles = {}
    group_members = collections.defaultdict(list)

    for f in films:
        fid = f["id"]
        tt = imdb_by_id[fid].get("tt")
        w = wd_credits.get(tt, {}) if tt else {}
        ac = arch_credits.get(f.get("archiveKey", ""), {})
        roles = {"director": set(), "actor": set(), "composer": set(), "dp": set()}

        for n in split_people(f.get("director", "")):
            roles["director"].add(n)
        for n in split_people(f.get("cinematographer", "")):
            roles["dp"].add(n)
        for n in split_people(imdb_by_id[fid].get("stars", "")):
            roles["actor"].add(n)
        for rk in ("director", "composer", "dp"):
            for n in w.get(rk, set()):
                roles[rk].add(n)
            for n in ac.get(rk, set()):
                roles[rk].add(n)
        # Actors: archive credits + IMDb top stars + notable/known actors in Wikidata
        for n in ac.get("actor", set()):
            roles["actor"].add(n)
        for n in w.get("actor", set()):
            if person_key(n) in archive_known_actors:
                roles["actor"].add(n)

        # Clean display strings on the film object too
        if not f.get("director") and roles["director"]:
            f["director"] = sorted(roles["director"])[0]
        elif f.get("director"):
            f["director"] = ", ".join(dict.fromkeys(split_people(f["director"])))
        if not f.get("cinematographer") and roles["dp"]:
            f["cinematographer"] = sorted(roles["dp"])[0]
        elif f.get("cinematographer"):
            f["cinematographer"] = ", ".join(dict.fromkeys(split_people(f["cinematographer"])))
        if roles["composer"]:
            f["composer"] = ", ".join(sorted(roles["composer"])[:2])

        dedup = {}
        for rk, names in roles.items():
            pkeys = set()
            for n in sorted(names):
                pk = person_key(n)
                if not pk:
                    continue
                pkeys.add(pk)
                if pk not in canon_display or ("&" in n and "&" not in canon_display[pk]) or (len(n) > len(canon_display[pk]) and "(" not in n):
                    canon_display[pk] = n
            dedup[rk] = pkeys
            for pk in pkeys:
                group_members[(rk, pk)].append(fid)
        film_roles[fid] = dedup

    ROLE_PREFIX = {
        "director": "Directed by",
        "actor": "Featuring",
        "composer": "Music by",
        "dp": "Photographed by",
    }
    ROLE_ORDER = {"director": 0, "composer": 1, "actor": 2, "dp": 3}

    for f in films:
        fid = f["id"]
        in_arch = bool(f.get("archiveKey"))
        threads = []
        for rk in ("director", "composer", "actor", "dp"):
            for pk in sorted(film_roles[fid][rk]):
                peers = [
                    pid for pid in group_members[(rk, pk)]
                    if pid != fid and norm_words(film_by_id[pid]["title"]) != norm_words(f["title"])
                ]
                # Deduplicate peers by normalized title
                seen_titles = set()
                uniq_peers = []
                for pid in peers:
                    nt = norm_words(film_by_id[pid]["title"])
                    if nt not in seen_titles:
                        seen_titles.add(nt)
                        uniq_peers.append(pid)
                if len(uniq_peers) < 2:
                    continue
                # Sort peers by OKLab chromatic closeness (with slight boost for archive peers when target is archive)
                uniq_peers.sort(
                    key=lambda pid: sig_distance(sigs[fid], sigs[pid]) - (0.012 if in_arch and film_by_id[pid].get("archiveKey") else 0.0)
                )
                arch_peer_count = sum(1 for pid in uniq_peers if film_by_id[pid].get("archiveKey"))
                disp = canon_display[pk]
                threads.append({
                    "_sort": (
                        0 if (in_arch and arch_peer_count >= 2) else 1,
                        ROLE_ORDER[rk],
                        -min(arch_peer_count, 4),
                        disp,
                    ),
                    "role": rk,
                    "name": disp,
                    "label": f"{ROLE_PREFIX[rk]} {disp}",
                    "peers": uniq_peers,
                })
        threads.sort(key=lambda t: t["_sort"])
        for t in threads:
            t.pop("_sort", None)
        f["threads"] = threads
        for old_k in ("close", "closeArchive", "closeEra", "closeAnim"):
            f.pop(old_k, None)

    out_payload = {
        "version": 2,
        "slices": SLICES,
        "count": len(films),
        "films": films,
    }
    LIB_PATH.write_text(json.dumps(out_payload, ensure_ascii=False, separators=(",", ":")))
    size_kb = LIB_PATH.stat().st_size / 1024
    print(f"5. Wrote {LIB_PATH} ({size_kb:.1f} KiB)")

    # Print verification stats per scope
    for scope_name, pred in [
        ("all", lambda x: True),
        ("archive", lambda x: bool(x.get("archiveKey"))),
        ("2020s", lambda x: x.get("era") == "2020s"),
        ("2010s", lambda x: x.get("era") == "2010s"),
        ("classics", lambda x: x.get("era") == "classics"),
        ("animation", lambda x: bool(x.get("animated"))),
    ]:
        sub = [f for f in films if pred(f)]
        sub_ids = {f["id"] for f in sub}
        elig = [
            f for f in sub
            if any(len([p for p in t["peers"] if p in sub_ids]) >= 2 for t in f.get("threads", []))
        ]
        print(f"   Scope {scope_name:10s}: {len(elig):3d} / {len(sub):3d} strictly credit-linked questions")


if __name__ == "__main__":
    main()
