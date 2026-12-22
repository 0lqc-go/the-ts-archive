#!/usr/bin/env python3
"""Generate static per-film Open Graph share pages (/f/<slug>/) and 1200x630 JPG preview images.

Chat apps (Telegram, WhatsApp, Instagram, Discord, iMessage, X) do not execute JavaScript when
fetching link previews; they read static <meta property="og:*"> tags directly from the HTML at
the shared URL. Generating lightweight static redirect pages under _site/f/<slug>/index.html with
each film's own JPEG cover and metadata gives every film in The T.S. Archive its own rich preview
card while seamlessly redirecting visitors into awards.html (with &score=1 when the film has an
ambient score).
"""

from __future__ import annotations

import argparse
import hashlib
import html
import io
import json
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

try:
    from PIL import Image, ImageOps
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

OG_WIDTH = 1200
OG_HEIGHT = 630
MAX_OG_BYTES = 240 * 1024  # Safely below WhatsApp's 300 KB og:image ceiling

# Matches film-file-backdrop.css headroom overrides so faces/hats aren't cropped off.
TOP_FOCAL_SLUGS = {
    "the-worst-person-in-the-world",
    "the-brutalist",
    "decision-to-leave",
    "aftersun",
    "dont-look-up-2021",
    "extraction-2020",
    "killers-of-the-flower-moon",
    "la-chimera",
    "marty-supreme",
    "past-lives",
    "promising-young-woman",
    "the-batman",
    "the-beast-2023",
    "tick-tick-boom-2021",
    "inside-llewyn-davis",
    "sicario-2015",
    "before-midnight",
    "moneyball",
    "nightcrawler",
    "the-king-2019",
    "if-beale-street-could-talk",
}

EDITORIAL_AWARD_IDS = {
    "biggest-disappointment",
    "most-overrated",
    "worst-film",
}


def render_og_jpeg_pil(src_path: Path, dst_path: Path, focal_y: float) -> bytes:
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode != "RGB":
            im = im.convert("RGB")
        fitted = ImageOps.fit(
            im,
            (OG_WIDTH, OG_HEIGHT),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, focal_y),
        )
        data = b""
        for quality in (84, 78, 72, 65):
            buf = io.BytesIO()
            fitted.save(buf, format="JPEG", quality=quality, optimize=True, progressive=False)
            data = buf.getvalue()
            if len(data) <= MAX_OG_BYTES:
                break
        dst_path.write_bytes(data)
        return data


def render_og_jpeg_ffmpeg(src_path: Path, dst_path: Path, focal_y: float) -> bytes:
    y_expr = f"(ih-{OG_HEIGHT})*{focal_y:.2f}"
    vf = (
        f"scale={OG_WIDTH}:{OG_HEIGHT}:force_original_aspect_ratio=increase:flags=lanczos,"
        f"crop={OG_WIDTH}:{OG_HEIGHT}:(iw-{OG_WIDTH})/2:{y_expr}"
    )
    for q in ("3", "5", "7"):
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(src_path),
                "-frames:v",
                "1",
                "-vf",
                vf,
                "-q:v",
                q,
                str(dst_path),
            ],
            check=True,
        )
        data = dst_path.read_bytes()
        if len(data) <= MAX_OG_BYTES:
            return data
    return dst_path.read_bytes()


def render_og_jpeg(src_path: Path, dst_path: Path, focal_y: float) -> bytes:
    if HAS_PIL:
        return render_og_jpeg_pil(src_path, dst_path, focal_y)
    if shutil.which("ffmpeg"):
        return render_og_jpeg_ffmpeg(src_path, dst_path, focal_y)
    raise RuntimeError("Neither Pillow (PIL) nor ffmpeg is available to render OG JPEG previews.")


def extract_directors(slug: str, info: dict, awards: list[dict]) -> list[str]:
    if info.get("director"):
        return [str(info["director"])]
    for credit in info.get("credits") or []:
        if str(credit.get("role", "")).lower() in ("director", "directed by"):
            names = [str(n) for n in (credit.get("names") or []) if n]
            if names:
                return names
    for award in awards:
        if award.get("id") not in ("best-director", "director-of-the-decade"):
            continue
        entries = [award.get("winner"), *(award.get("nominees") or [])]
        for entry in entries:
            if not entry or slug not in (entry.get("films") or []):
                continue
            name = entry.get("title") if entry.get("creditFirst") else entry.get("detail")
            if name:
                return [str(name)]
    return []


def build_description(
    slug: str,
    info: dict,
    edition_title: str,
    awards: list[dict],
    gallery_count: int,
) -> str:
    wins = 0
    mentions = 0
    portfolios = 0
    for award in awards:
        award_id = award.get("id", "")
        winner = award.get("winner") or {}
        nominees = award.get("nominees") or []
        is_winner = slug in (winner.get("films") or [])
        nom_count = sum(1 for n in nominees if slug in (n.get("films") or []))
        if award.get("honorsPortfolio"):
            if is_winner or nom_count:
                portfolios += 1
        else:
            if is_winner and award_id not in EDITORIAL_AWARD_IDS:
                wins += 1
            mentions += nom_count

    parts: list[str] = []
    directors = extract_directors(slug, info, awards)
    if directors:
        parts.append(" & ".join(directors))

    ambience = info.get("ambience") or {}
    if ambience.get("src") and ambience.get("title"):
        parts.append(str(ambience["title"]))

    if wins or mentions:
        if wins:
            parts.append(f"{wins} {'award won' if wins == 1 else 'awards won'}")
        if mentions:
            parts.append(f"{mentions} {'honorable mention' if mentions == 1 else 'honorable mentions'}")
        parts.append(edition_title)
    elif portfolios:
        parts.append(edition_title)
    else:
        kind = info.get("kind") or "Curator archive file"
        parts.append(str(kind))
        if gallery_count:
            parts.append(f"{gallery_count} {'still' if gallery_count == 1 else 'stills'}")

    return " · ".join(parts)


def resolve_cover_path(
    site_dir: Path,
    slug: str,
    movie_art: dict,
    galleries: dict,
    alternates: dict,
    presentation_stills: dict,
) -> Path | None:
    candidates: list[str] = []
    if movie_art.get("dossierCover"):
        candidates.append(movie_art["dossierCover"])
    curated = galleries.get(slug) or []
    if curated and curated[0].get("path"):
        candidates.append(curated[0]["path"])
    if movie_art.get("backdrop"):
        candidates.append(movie_art["backdrop"])
    for still in alternates.get(slug) or []:
        if still.get("path"):
            candidates.append(still["path"])
    for still in presentation_stills.values():
        if isinstance(still, dict) and still.get("film") == slug and still.get("path"):
            candidates.append(still["path"])
    if movie_art.get("poster"):
        candidates.append(movie_art["poster"])

    for rel in candidates:
        p = site_dir / rel
        if p.is_file():
            return p
    return None


def make_share_html(
    *,
    title: str,
    description: str,
    share_url: str,
    image_url: str,
    target_rel: str,
    film_title: str,
) -> str:
    esc_title = html.escape(title, quote=True)
    esc_desc = html.escape(description, quote=True)
    esc_share_url = html.escape(share_url, quote=True)
    esc_image_url = html.escape(image_url, quote=True)
    esc_target = html.escape(target_rel, quote=True)
    esc_film = html.escape(film_title, quote=True)
    js_target = json.dumps(target_rel)
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#14181c">
  <title>{esc_title}</title>
  <meta name="description" content="{esc_desc}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="The T.S. Archive">
  <meta property="og:url" content="{esc_share_url}">
  <meta property="og:title" content="{esc_title}">
  <meta property="og:description" content="{esc_desc}">
  <meta property="og:image" content="{esc_image_url}">
  <meta property="og:image:secure_url" content="{esc_image_url}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="{OG_WIDTH}">
  <meta property="og:image:height" content="{OG_HEIGHT}">
  <meta property="og:image:alt" content="{esc_title}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc_title}">
  <meta name="twitter:description" content="{esc_desc}">
  <meta name="twitter:image" content="{esc_image_url}">
  <link rel="canonical" href="{esc_share_url}">
  <link rel="icon" href="../../assets/mark.svg" type="image/svg+xml">
  <script>location.replace({js_target});</script>
  <style>
    html,body{{margin:0;height:100%;background:#14181c;color:#e5e2d8;font:400 15px/1.5 system-ui,-apple-system,sans-serif;display:grid;place-items:center}}
    a{{color:#c0b3a1;text-decoration:none;border:1px solid rgba(235,228,216,.22);padding:10px 18px;border-radius:999px}}
  </style>
</head>
<body>
  <a href="{esc_target}">Open {esc_film} in The T.S. Archive &rarr;</a>
</body>
</html>
"""


def build_share_pages(site_dir: Path, base_url: str) -> None:
    base_url = base_url.rstrip("/")
    catalog_path = site_dir / "content" / "catalog.json"
    if not catalog_path.is_file():
        raise FileNotFoundError(f"Missing catalog at {catalog_path}")

    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    previews_path = site_dir / "content" / "score-previews.json"
    score_previews = (
        json.loads(previews_path.read_text(encoding="utf-8")).get("films") or {}
        if previews_path.is_file()
        else {}
    )
    og_dir = site_dir / "assets" / "og"
    share_root = site_dir / "f"
    og_dir.mkdir(parents=True, exist_ok=True)
    share_root.mkdir(parents=True, exist_ok=True)

    seen_slugs: set[str] = set()
    generated = 0
    oversized = 0
    max_size = 0

    for ed in catalog.get("editions") or []:
        ed_id = ed["id"]
        ed_title = ed.get("title") or f"The {ed_id} Awards"
        ed_content = ed.get("content") or f"content/{ed_id}.json"
        data = json.loads((site_dir / ed_content).read_text(encoding="utf-8"))

        films = data.get("films") or {}
        media = data.get("media") or {}
        media_films = media.get("films") or {}
        alternates = media.get("alternates") or {}
        presentation_stills = ed.get("presentationStills") or {}
        galleries = data.get("galleries") or {}
        awards = [
            award
            for chapter in (data.get("chapters") or [])
            for award in (chapter.get("awards") or [])
        ]

        for slug, info in films.items():
            if slug in seen_slugs:
                continue
            seen_slugs.add(slug)

            movie_art = media_films.get(slug) or {}
            cover_src = resolve_cover_path(
                site_dir, slug, movie_art, galleries, alternates, presentation_stills
            )

            if cover_src is not None:
                og_file = og_dir / f"{slug}.jpg"
                focal_y = 0.08 if slug in TOP_FOCAL_SLUGS else 0.22
                jpeg_bytes = render_og_jpeg(cover_src, og_file, focal_y)
                max_size = max(max_size, len(jpeg_bytes))
                if len(jpeg_bytes) > MAX_OG_BYTES:
                    oversized += 1
                img_hash = hashlib.sha256(jpeg_bytes).hexdigest()[:10]
                image_url = f"{base_url}/assets/og/{quote(slug)}.jpg?v={img_hash}"
            else:
                image_url = f"{base_url}/assets/cover.jpg?v=20261119"

            film_title = str(info.get("title") or slug)
            year_label = str(info.get("yearLabel") or info.get("year") or "").strip()
            og_title = f"{film_title} ({year_label}) — The T.S. Archive" if year_label else f"{film_title} — The T.S. Archive"
            gallery_count = len(galleries.get(slug) or [])
            description = build_description(slug, info, ed_title, awards, gallery_count)

            has_score = bool((info.get("ambience") or {}).get("src") or (score_previews.get(slug) or {}).get("src"))
            score_q = "&score=1" if has_score else ""
            target_rel = f"../../awards.html?edition={quote(ed_id)}&film={quote(slug)}{score_q}"
            share_url = f"{base_url}/f/{quote(slug)}/"

            page_dir = share_root / slug
            page_dir.mkdir(parents=True, exist_ok=True)
            (page_dir / "index.html").write_text(
                make_share_html(
                    title=og_title,
                    description=description,
                    share_url=share_url,
                    image_url=image_url,
                    target_rel=target_rel,
                    film_title=film_title,
                ),
                encoding="utf-8",
            )
            generated += 1

    print(
        f"Share pages: {generated} films in {share_root} "
        f"(OG JPG max {max_size // 1024} KB, >240KB: {oversized}, encoder: {'PIL' if HAS_PIL else 'ffmpeg'})."
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-dir", default="_site", help="Assembled static site directory (default: _site)")
    parser.add_argument(
        "--base-url",
        default="https://0lqc-go.github.io/the-ts-archive",
        help="Public origin + base path for canonical and og:image URLs",
    )
    args = parser.parse_args()
    build_share_pages(Path(args.site_dir), args.base_url)
    return 0


if __name__ == "__main__":
    sys.exit(main())
