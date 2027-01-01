#!/usr/bin/env python3
"""Build and verify 1-Site/content/score-previews.json using Apple's official iTunes Search API.

Hybrid design:
- Films with curated seamless loops (film.ambience in edition JSON, e.g. Dune: Part Three) take
  priority automatically at runtime and are skipped here.
- Every other archive film is matched against Apple's official soundtrack/score catalog with strict
  anti-cover/anti-karaoke filtering and per-film curated composer/cue hints.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_DIR = ROOT / "1-Site"
OUTPUT_PATH = SITE_DIR / "content" / "score-previews.json"

# Per-film curated hints: slug -> (search_term, expected_artist_substrings, preferred_track_substrings, album_substrings)
# Keeping expected_artist_substrings strict guarantees we never pull karaoke, piano covers, or unrelated songs.
FILM_HINTS: dict[str, tuple[str, list[str], list[str], list[str]]] = {
    # --- 2020-2026 ---
    "a-complete-unknown": ("A Hard Rain's A-Gonna Fall Timothee Chalamet", ["chalamet", "dylan"], ["hard rain", "like a rolling", "blowin"], ["complete unknown"]),
    "aftersun": ("Aftersun Oliver Coates", ["oliver coates"], ["aftersun", "last dance", "closing"], ["aftersun"]),
    "anatomy-of-a-fall": ("P.I.M.P. Bacao Rhythm Steel Band", ["bacao rhythm"], ["p.i.m.p"], []),
    "asteroid-city": ("Dear Alien Asteroid City", ["desplat", "jarvis cocker"], ["dear alien", "asteroid city", "opening ceremony"], ["asteroid city"]),
    "babylon-2022": ("Manny and Nellie's Theme Justin Hurwitz", ["justin hurwitz"], ["manny and nellie", "voodoo mama", "welcome"], ["babylon"]),
    "challengers": ("Challengers Trent Reznor Atticus Ross", ["reznor", "ross"], ["challengers", "match point", "compress"], ["challengers"]),
    "decision-to-leave": ("Decision to Leave Jo Yeong Wook", ["jo yeong", "yeong-wook", "yeong wook", "조영욱"], ["mist", "decision to leave", "sea", "mountain"], ["decision to leave", "헤어질 결심"]),
    "dont-look-up-2021": ("Don't Look Up Nicholas Britell", ["nicholas britell"], ["don't look up", "main title", "comet", "ode"], ["don't look up"]),
    "drive-my-car": ("Drive My Car Eiko Ishibashi", ["eiko ishibashi"], ["drive my car", "we'll live"], ["drive my car"]),
    "dune-2021": ("Paul's Dream Hans Zimmer", ["hans zimmer"], ["paul's dream", "leaving caladan", "ripples"], ["dune"]),
    "dune-part-two": ("A Time of Quiet Between the Storms Hans Zimmer", ["hans zimmer"], ["time of quiet", "kiss the ring", "only i will remain", "beginnings"], ["dune: part two", "dune part two"]),
    "elvis-2022": ("Elvis Elliott Wheeler Original Motion Picture Score", ["elliott wheeler", "elvis presley", "austin butler"], ["if i can dream", "can't help", "suspicious", "vegas"], ["elvis"]),
    "extraction-2020": ("Extraction Henry Jackman", ["henry jackman", "alex belcher"], ["extraction", "dhaka", "tyler rake", "bridge"], ["extraction (soundtrack", "extraction (original", "extraction"]),
    "hamnet": ("Hamnet Max Richter", ["max richter"], ["hamnet", "nature of daylight", "agnes"], ["hamnet"]),
    "killers-of-the-flower-moon": ("Killers of the Flower Moon Robbie Robertson", ["robbie robertson"], ["osage oil boom", "mollie", "wahzhazhe", "heartbeats"], ["killers of the flower moon"]),
    "la-chimera": ("Gli Uccelli Franco Battiato", ["franco battiato", "monteverdi", "paolo conte"], ["gli uccelli", "uccelli"], []),
    "marty-supreme": ("Marty Supreme Daniel Lopatin", ["daniel lopatin", "oneohtrix"], ["marty", "supreme", "main"], ["marty supreme"]),
    "materialists": ("Materialists Daniel Pemberton", ["daniel pemberton", "japanese breakfast"], ["materialists", "my baby", "matchmaker"], ["materialists"]),
    "may-december": ("May December Marcelo Zarvos", ["marcelo zarvos", "michel legrand"], ["may december", "theme", "go-between"], ["may december"]),
    "mickey-17": ("Mickey 17 Jung Jae Il", ["jung jae", "jae-il", "jaeil", "정재일"], ["mickey", "nasha", "creeper", "bon voyage"], ["mickey 17"]),
    "nightmare-alley-2021": ("Nightmare Alley Nathan Johnson", ["nathan johnson"], ["nightmare alley", "carnival", "stanton"], ["nightmare alley"]),
    "no-other-choice-2025": ("Jo Yeong Wook No Other Choice", ["jo yeong", "yeong-wook", "yeong wook", "조영욱"], ["no other choice", "choice", "main"], ["no other choice", "어쩔수가없다"]),
    "one-battle-after-another": ("One Battle After Another Jonny Greenwood", ["jonny greenwood"], ["battle", "one battle", "trust"], ["one battle after another"]),
    "oppenheimer-2023": ("Can You Hear the Music Ludwig Goransson", ["ludwig"], ["can you hear the music", "oppenheimer", "destroyer of worlds"], ["oppenheimer"]),
    "past-lives": ("Quiet Eyes Past Lives Christopher Bear", ["christopher bear", "daniel rossen", "sharon van etten"], ["quiet eyes", "in-yun", "see you", "past lives"], ["past lives"]),
    "peaky-blinders-the-immortal-man": ("Peaky Blinders The Immortal Man Soundtrack", ["nick cave", "antony genn", "martin slattery", "anna calvi", "grian chatten"], ["red right hand", "immortal", "peaky"], ["immortal man", "peaky blinders"]),
    "poor-things-2023": ("Poor Things Jerskin Fendrix", ["jerskin fendrix"], ["bella", "lisbon", "poor things", "wee"], ["poor things"]),
    "promising-young-woman": ("Promising Young Woman Anthony Willis", ["anthony willis"], ["toxic", "promising", "cassie", "angel of the morning"], ["promising young woman"]),
    "sentimental-value-2025": ("Sentimental Value Hania Rani", ["hania rani"], ["sentimental", "nora", "house"], ["sentimental value"]),
    "tar-2022": ("For Petra Hildur Gudnadottir", ["hildur", "cate blanchett", "dresdner"], ["for petra", "mortar", "cures", "mahler"], ["tár", "tar"]),
    "tenet": ("POSTERITY Ludwig Goransson Tenet", ["ludwig"], ["posterity", "rainy night", "protagonist", "trucks in place"], ["tenet"]),
    "the-assessment-2024": ("The Assessment Emilie Levienaise-Farrouch", ["emilie levienaise", "levienaise-farrouch"], ["assessment", "virginia"], ["assessment"]),
    "the-banshees-of-inisherin": ("The Banshees of Inisherin Carter Burwell", ["carter burwell"], ["banshees", "my friends", "inisherin"], ["banshees of inisherin"]),
    "the-batman": ("The Batman Michael Giacchino", ["michael giacchino"], ["the batman", "can't fight city halloween", "sonata in darkness"], ["the batman"]),
    "the-beast-2023": ("La Bete Bertrand Bonello", ["bertrand bonello", "anna bonello"], ["bête", "beast", "gabrielle"], ["bête", "beast"]),
    "the-brutalist": ("The Brutalist Daniel Blumberg", ["daniel blumberg"], ["overture (ship)", "overture", "brutalist", "monument"], ["brutalist"]),
    "the-count-of-monte-cristo-2024": ("Le Comte de Monte-Cristo Jerome Rebotier", ["rebotier", "rébotier"], ["monte-cristo", "dantès", "edmond", "trésor"], ["monte-cristo", "monte cristo"]),
    "the-flash": ("The Flash Benjamin Wallfisch", ["benjamin wallfisch"], ["worlds collide", "run", "flash"], ["the flash"]),
    "the-french-dispatch-of-the-liberty-kansas": ("The French Dispatch Alexandre Desplat", ["desplat"], ["obituary", "french dispatch", "commandment"], ["french dispatch"]),
    "the-menu-2022": ("The Menu Colin Stetson", ["colin stetson"], ["all aboard", "menu", "cheeseburger", "nature is timeless"], ["the menu"]),
    "the-novice": ("The Novice Alex Weston", ["alex weston"], ["novice", "erg", "rowing", "alex"], ["the novice"]),
    "the-odyssey-2026": ("The Odyssey Ludwig Goransson", ["ludwig"], ["odyssey", "odysseus", "ithaca"], ["odyssey"]),
    "the-power-of-the-dog": ("The Power of the Dog Jonny Greenwood", ["jonny greenwood"], ["25 years", "west", "detuned", "power of the dog"], ["power of the dog"]),
    "the-worst-person-in-the-world": ("Ola Flottum Worst Person in the World", ["ola fløttum", "flottum", "art garfunkel"], ["worst person", "julie", "waters of march", "verdens verste"], ["worst person", "verdens verste"]),
    "tick-tick-boom-2021": ("30/90 Andrew Garfield", ["andrew garfield", "jonathan larson"], ["30/90", "louder than words", "boho days"], ["tick, tick", "tick tick"]),
    "wuthering-heights-2026": ("Wuthering Heights Charli xcx", ["charli", "anthony willis"], ["house", "wuthering", "cathy", "heathcliff"], ["wuthering heights"]),
    "succession": ("Succession Main Title Theme Nicholas Britell", ["nicholas britell"], ["main title", "andante", "succession"], ["succession"]),
    "f1-2025": ("Hans Zimmer F1", ["hans zimmer"], ["f1", "apex", "sonny", "driving"], ["f1"]),
    "all-of-a-sudden-2026": ("Samuel Andreyev", ["samuel andreyev"], ["sudden", "theme"], ["all of a sudden"]),
    "mother-mary-2026": ("Mother Mary Daniel Hart", ["daniel hart", "jack antonoff", "charli", "fka twigs"], ["mother mary", "mary"], ["mother mary"]),
    "the-only-living-pickpocket-in-new-york": ("The Only Living Pickpocket in New York Gary Lionelli", ["gary lionelli"], ["back to the bronx", "the last payphone", "pickpocket"], ["only living pickpocket"]),

    # --- 2010-2019 ---
    "1917": ("The Night Window Thomas Newman 1917", ["thomas newman"], ["night window", "sixteen hundred men", "1917"], ["1917"]),
    "columbus": ("Sinking Inside Yourself Hammock", ["hammock"], ["sinking inside yourself", "columbus", "modernist", "silence"], ["columbus", "silencia"]),
    "inception": ("Time Hans Zimmer Inception", ["hans zimmer"], ["time", "dream is collapsing", "mombasa"], ["inception"]),
    "phantom-thread": ("Phantom Thread II Jonny Greenwood", ["jonny greenwood"], ["phantom thread ii", "house of woodcock", "phantom thread"], ["phantom thread"]),
    "the-social-network": ("Hand Covers Bruise Trent Reznor", ["reznor", "ross"], ["hand covers bruise", "in motion", "intriguing possibilities"], ["social network"]),
    "oslo-august-31st": ("Oslo 31. august Ola Flottum", ["ola fløttum", "flottum", "torgny"], ["oslo", "anders", "morning"], ["oslo"]),
    "inside-llewyn-davis": ("Fare Thee Well Oscar Isaac", ["oscar isaac", "marcus mumford", "justin timberlake"], ["fare thee well", "hang me", "five hundred miles"], ["inside llewyn davis"]),
    "interstellar": ("Cornfield Chase Hans Zimmer Interstellar", ["hans zimmer"], ["cornfield chase", "stay", "no time for caution", "day one"], ["interstellar"]),
    "the-dark-knight-rises": ("Imagine the Fire Hans Zimmer Dark Knight Rises", ["hans zimmer"], ["imagine the fire", "why do we fall", "rise", "gotham's reckoning"], ["dark knight rises"]),
    "dunkirk-2017": ("Supermarine Hans Zimmer Dunkirk", ["hans zimmer"], ["supermarine", "the mole", "variation 15", "home"], ["dunkirk"]),
    "prisoners": ("Through Falling Snow Johann Johannsson Prisoners", ["jóhannsson", "johannsson"], ["through falling snow", "prisoners", "candlelight"], ["prisoners"]),
    "sicario-2015": ("The Beast Johann Johannsson Sicario", ["jóhannsson", "johannsson"], ["the beast", "convoy", "desert music", "target"], ["sicario"]),
    "arrival-2016": ("Heptapod B Johann Johannsson Arrival", ["jóhannsson", "johannsson", "max richter"], ["heptapod b", "first encounter", "arrival", "nature of daylight"], ["arrival"]),
    "blade-runner-2049": ("2049 Hans Zimmer Benjamin Wallfisch", ["hans zimmer", "wallfisch"], ["2049", "sea wall", "mesa", "tears in the rain"], ["blade runner 2049"]),
    "whiplash-2014": ("Whiplash Justin Hurwitz Overture", ["justin hurwitz", "hank levy", "john wassons"], ["overture", "caravan", "whiplash", "fletcher"], ["whiplash"]),
    "la-la-land": ("Mia & Sebastian's Theme Justin Hurwitz", ["justin hurwitz"], ["mia & sebastian", "epilogue", "planetarium", "city of stars"], ["la la land"]),
    "first-man": ("The Landing Justin Hurwitz First Man", ["justin hurwitz"], ["the landing", "quarantine", "crater", "armstrong cabin"], ["first man"]),
    "thelma-2017": ("Thelma Ola Flottum", ["ola fløttum", "flottum"], ["thelma", "anja", "lake"], ["thelma"]),
    "gone-girl": ("Sugar Storm Trent Reznor Atticus Ross Gone Girl", ["reznor", "ross"], ["sugar storm", "what have we done", "technically, missing"], ["gone girl"]),
    "shame-2011": ("Unravelling Harry Escott Shame", ["harry escott", "carey mulligan"], ["unravelling", "brandon", "new york", "shame"], ["shame"]),
    "manchester-by-the-sea": ("Manchester by the Sea Lesley Barber", ["lesley barber"], ["manchester by the sea", "plymouth", "lee", "adagio"], ["manchester by the sea"]),
    "the-wolf-of-wall-street": ("Mercy Mercy Mercy Cannonball Adderley", ["cannonball adderley", "elmore james", "bo diddley", "howlin' wolf"], ["mercy, mercy, mercy", "dust my broom", "smokestack"], ["wolf of wall street"]),
    "black-swan": ("A Swan Is Born Clint Mansell Black Swan", ["clint mansell"], ["swan is born", "perfection", "nina's dream", "night of terror"], ["black swan"]),
    "little-women-2019": ("Little Women Alexandre Desplat", ["desplat"], ["little women", "jo writes", "plumfield", "christmas morning"], ["little women"]),
    "certified-copy": ("Copie Conforme Soundtrack", ["copie conforme", "certified copy"], ["copie", "toscana"], ["copie conforme", "certified copy"]),
    "the-master-2012": ("Application 45 Version 1 Jonny Greenwood", ["jonny greenwood"], ["application 45", "overtones", "able-bodied seamen", "sweetness of freddie"], ["the master"]),
    "moonlight-2016": ("Middle of the World Nicholas Britell", ["nicholas britell"], ["middle of the world", "chiron's theme", "little's theme", "black's theme"], ["moonlight"]),
    "burning-2018": ("Burning Mowg Soundtrack", ["mowg", "모그"], ["burning", "ben's room", "haemi", "jongsu"], ["burning", "버닝"]),
    "nightcrawler": ("Nightcrawler James Newton Howard", ["james newton howard"], ["nightcrawler", "lou's philosophy", "first sale", "the bravest"], ["nightcrawler"]),
    "nocturnal-animals": ("Wayward Sisters Abel Korzeniowski", ["abel korzeniowski"], ["wayward sisters", "table for two", "revenge", "nocturnal"], ["nocturnal animals"]),
    "her": ("Song on the Beach Arcade Fire Her", ["arcade fire", "owen pallett"], ["song on the beach", "photograph", "dimensions", "some other place"], ["her"]),
    "before-midnight": ("Before Midnight Graham Reynolds", ["graham reynolds"], ["before midnight", "stepping out", "kardamyli", "greek"], ["before midnight"]),
    "steve-jobs": ("The Nature of People Daniel Pemberton", ["daniel pemberton"], ["nature of people", "the circus of machines", "revenge", "steve jobs"], ["steve jobs"]),
    "moneyball": ("The Mighty Rio Grande This Will Destroy You", ["mychael danna", "this will destroy you"], ["mighty rio grande", "it's a process", "streak", "moneyball"], ["moneyball", "young mountain"]),
    "the-tree-of-life-2011": ("Circles Alexandre Desplat", ["desplat"], ["circles", "childhood", "river", "city of glass"], ["tree of life"]),
    "anna-karenina-2012": ("Overture Dario Marianelli Anna Karenina", ["dario marianelli"], ["overture", "dance with me", "curtain", "moscow"], ["anna karenina"]),
    "the-grand-budapest-hotel": ("Mr. Moustafa Alexandre Desplat Grand Budapest", ["desplat"], ["mr. moustafa", "s'rotsche", "canto at gabelmeister", "daylight express"], ["grand budapest hotel"]),
    "avengers-infinity-war": ("Porch Alan Silvestri Infinity War", ["alan silvestri"], ["porch", "forge", "avengers", "infinity war"], ["infinity war"]),
    "the-souvenir": ("I Saw the Light Todd Rundgren", ["todd rundgren"], ["i saw the light"], []),
    "drive-2011": ("Nightcall Kavinsky", ["kavinsky", "cliff martinez", "college"], ["nightcall", "a real hero", "bride of deluxe"], ["drive", "outrun"]),
    "your-name": ("Katawaredoki RADWIMPS", ["radwimps"], ["katawaredoki", "sparkle (movie ver", "dream lantern"], ["your name", "kimi no na wa"]),
    "coco-2017": ("Remember Me Ernesto de la Cruz Coco", ["michael giacchino", "anthony gonzalez", "gael garcía", "benjamin bratt", "miguel"], ["remember me", "un poco loco", "crossing the marigold"], ["coco"]),
    "inside-out-2015": ("Bundle of Joy Michael Giacchino Inside Out", ["michael giacchino"], ["bundle of joy", "team building", "rainbow"], ["inside out"]),
    "midnight-in-paris": ("Si Tu Vois Ma Mere Sidney Bechet", ["sidney bechet", "stephane wrembel", "cole porter"], ["si tu vois ma mère", "bistro fada", "let's do it"], ["midnight in paris"]),
    "the-handmaiden": ("My Tamako My Sookee Jo Yeong Wook", ["jo yeong", "yeong-wook", "yeong wook", "조영욱"], ["my tamako", "tree from mount", "handmaiden", "wedding"], ["handmaiden", "아가씨"]),
    "uncut-gems": ("The Ballad of Howie Bling Daniel Lopatin", ["daniel lopatin"], ["ballad of howie bling", "uncut gems", "pure elation"], ["uncut gems"]),
    "avengers-endgame": ("Portals Alan Silvestri Avengers Endgame", ["alan silvestri"], ["portals", "main on end", "real hero", "totally fine"], ["endgame"]),
    "the-king-2019": ("Ballade in C# Minor Nicholas Britell The King", ["nicholas britell"], ["ballade", "hymn", "hal", "song of agincourt"], ["the king"]),
    "testament-of-youth": ("Testament of Youth Max Richter", ["max richter"], ["testament", "vera", "roland", "only on the outside"], ["testament of youth"]),
    "shutter-island": ("On the Nature of Daylight Max Richter", ["max richter"], ["nature of daylight"], ["blue notebooks", "shutter island"]),
    "if-beale-street-could-talk": ("Agape Nicholas Britell Beale Street", ["nicholas britell"], ["eros", "agape", "eden", "beale street"], ["beale street"]),
    "three-colours-red": ("Three Colours Red Zbigniew Preisner Finale", ["zbigniew preisner"], ["finale", "fashion show", "red", "bolero", "rouge"], ["red", "rouge", "trois couleurs", "three colours"]),
    "le-samourai": ("Le Samourai Francois de Roubaix", ["françois de roubaix", "francois de roubaix"], ["samouraï", "samourai", "jef", "solitude"], ["samouraï", "samourai", "roubaix"]),
    "the-blacklist": ("The Blacklist Dave Porter", ["dave porter"], ["blacklist", "reddington"], ["blacklist"]),
    "a-short-film-about-love": ("Zbigniew Preisner Dekalog VI", ["zbigniew preisner"], ["dekalog", "tomek", "magda", "miłości", "love"], ["dekalog", "preisner", "kieślowski", "kieslowski", "love"]),
    "pulp-fiction-1994": ("Misirlou Dick Dale Pulp Fiction", ["dick dale", "urge overkill", "chuck berry", "al green"], ["misirlou", "girl, you'll be a woman", "you never can tell"], ["pulp fiction"]),
    "titanic-1997": ("Rose James Horner Titanic", ["james horner"], ["rose", "southampton", "hymn to the sea", "a life so changed"], ["titanic"]),
    "tokyo-godfathers-2003": ("Tokyo Godfathers Keiichi Suzuki", ["keiichi suzuki", "moonriders"], ["tokyo godfathers", "no. 9", "christmas", "mau"], ["tokyo godfathers"]),
    "lost-in-translation-2003": ("Alone in Kyoto Air Lost in Translation", ["air", "kevin shields", "my bloody valentine", "phoenix"], ["alone in kyoto", "city girl", "sometimes", "just like honey"], ["lost in translation", "talkie walkie"]),
    "se7en-1995": ("Portrait of John Doe Howard Shore", ["howard shore"], ["portrait of john doe", "seven", "se7en", "detective somerset", "gluttony"], ["seven", "se7en"]),
    "rush-2013": ("Lost but Won Hans Zimmer Rush", ["hans zimmer"], ["lost but won", "1976", "stopwatch", "into the red"], ["rush"]),
}

REJECT_WORDS = (
    "karaoke",
    "tribute",
    "in the style of",
    "made famous by",
    "ringtone",
    "8-bit",
    "lullaby",
    "piano version",
    "piano cover",
    "guitar cover",
    "music box",
    "workout",
    "meditation version",
    "as heard in",
    "inspired by",
    "cover version",
    "instrumental cover",
    "lo-fi",
    "lofi",
    "slowed",
    "sped up",
    "nightcore",
)

REJECT_ARTISTS = (
    "london music works",
    "city of prague philharmonic",
    "vitamin string quartet",
    "piano tribute",
    "lullaby babies",
    "midnite string quartet",
    "movie sounds unlimited",
    "geek music",
    "patrik pietschmann",
    "jacob's piano",
    "the countdown singers",
    "royal philharmonic",
    "hollywood movie orchestra",
    "cinema orchestra",
    "movie score orchestra",
    "epic soundtrack",
    "soundtrack orchestra",
    "the piano guys",
    "music box mania",
)


def norm(text: str) -> str:
    s = unicodedata.normalize("NFKD", text or "")
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", s.lower()).strip()


def itunes_search(term: str, limit: int = 18) -> list[dict]:
    params = urllib.parse.urlencode(
        {
            "term": term,
            "media": "music",
            "entity": "song",
            "country": "US",
            "limit": str(limit),
        }
    )
    url = f"https://itunes.apple.com/search?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "TheTSArchive/1.0"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                return payload.get("results") or []
        except urllib.error.HTTPError as err:
            if err.code in (403, 429) and attempt < 3:
                time.sleep(8 * (attempt + 1))
                continue
            return []
        except Exception:
            if attempt == 3:
                return []
            time.sleep(1.5 * (attempt + 1))
    return []


def score_candidate(
    item: dict,
    expected_artists: list[str],
    preferred_tracks: list[str],
    album_hints: list[str],
    film_title: str,
    slug: str = "",
) -> int:
    if item.get("kind") != "song":
        return -999
    preview = item.get("previewUrl") or ""
    if not preview.startswith("https://"):
        return -999

    artist = norm(item.get("artistName", ""))
    track = norm(item.get("trackName", ""))
    album = norm(item.get("collectionName", ""))
    combined = f"{artist} {track} {album}"

    for bad in REJECT_WORDS:
        if bad in combined:
            return -999
    for bad_a in REJECT_ARTISTS:
        if bad_a in artist:
            return -999
    if slug == "extraction-2020" and "extraction 2" in album:
        return -999
    if slug == "your-name" and "english version" in track:
        return -999

    score = 0
    artist_matched = False
    if expected_artists:
        for ea in expected_artists:
            if norm(ea) in artist:
                score += 60
                artist_matched = True
                break
        if not artist_matched:
            return -500

    album_matched = False
    if album_hints:
        for ah in album_hints:
            if norm(ah) in album:
                score += 45
                album_matched = True
                break
    elif norm(film_title) in album:
        score += 35
        album_matched = True

    if any(k in album for k in ("original motion picture", "original score", "soundtrack", "motion picture", "original television", "bande originale")):
        score += 20

    for idx, pt in enumerate(preferred_tracks):
        if norm(pt) in track:
            score += max(20, 45 - idx * 8)
            break

    # Penalize remixes/edits unless requested
    if any(w in track for w in ("remix", "club mix", "radio edit", "live")) and not any(
        w in norm(" ".join(preferred_tracks)) for w in ("remix", "live")
    ):
        score -= 25

    # Require strict album match when album_hints are given (except standalone iconic cues matching artist + top cue)
    if album_hints and not album_matched:
        if slug in ("decision-to-leave", "no-other-choice-2025", "the-handmaiden", "extraction-2020"):
            return -500
        if not (artist_matched and any(norm(pt) in track for pt in preferred_tracks[:2])):
            return -200

    return score


def make_short_label(title: str) -> str:
    clean = re.sub(r"\s*[\(\[].*?[\)\]]\s*", " ", title).strip()
    clean = re.sub(r"\s*[-–—]\s*(From|Music from|Feat\.|feat\.).*$", "", clean, flags=re.I).strip()
    clean = re.sub(r"\s+", " ", clean)
    if not clean:
        clean = title.strip()
    if len(clean) <= 18:
        return clean
    cut = clean[:17].rsplit(" ", 1)[0].rstrip(",:;-–—")
    return (cut or clean[:16]) + "…"


def clean_track_title(title: str) -> str:
    t = re.sub(r'\s*\((?:From|Music from|Featured in|As Heard in|Bande originale)[^)]*\)', "", title, flags=re.I).strip()
    t = re.sub(r'\s*\[(?:From|Music from)[^\]]*\]', "", t, flags=re.I).strip()
    t = re.sub(r'\s*[-–—]\s*From\s+"[^"]+"', "", t, flags=re.I).strip()
    return t or title


def build_catalog(only_slugs: set[str] | None = None, delay: float = 2.2) -> None:
    catalog = json.loads((SITE_DIR / "content" / "catalog.json").read_text(encoding="utf-8"))
    existing = {}
    if OUTPUT_PATH.is_file() and only_slugs:
        existing = json.loads(OUTPUT_PATH.read_text(encoding="utf-8")).get("films") or {}
        # Normalize existing titles on partial refresh too.
        for entry in existing.values():
            if entry and entry.get("title"):
                entry["title"] = clean_track_title(entry["title"])
                entry["shortTitle"] = make_short_label(entry["title"])

    films_out: dict[str, dict] = dict(existing)
    skipped_loops: list[str] = []
    unmatched: list[tuple[str, str, int]] = []
    matched_rows: list[str] = []

    for ed in catalog.get("editions") or []:
        data = json.loads((SITE_DIR / ed["content"]).read_text(encoding="utf-8"))
        for slug, info in (data.get("films") or {}).items():
            if only_slugs and slug not in only_slugs:
                continue
            if (info.get("ambience") or {}).get("src"):
                skipped_loops.append(slug)
                films_out.pop(slug, None)
                continue

            title = str(info.get("title") or slug)
            year = int(info.get("year") or 0)
            hint = FILM_HINTS.get(slug)
            if hint:
                query, artists, tracks, albums = hint
            else:
                query, artists, tracks, albums = (f"{title} Original Motion Picture Soundtrack", [], [], [title])

            results = itunes_search(query, limit=20)
            best_item = None
            best_score = 40  # Strict minimum confidence threshold
            for item in results:
                s = score_candidate(item, artists, tracks, albums, title, slug=slug)
                if s > best_score:
                    best_score = s
                    best_item = item

            # Secondary fallback query if first query was too specific
            if best_item is None and hint and artists:
                fallback_q = f"{title} {artists[0]}"
                if norm(fallback_q) != norm(query):
                    time.sleep(delay)
                    for item in itunes_search(fallback_q, limit=20):
                        s = score_candidate(item, artists, tracks, albums, title, slug=slug)
                        if s > best_score:
                            best_score = s
                            best_item = item

            if best_item is not None:
                raw_track = str(best_item.get("trackName") or "")
                track_title = clean_track_title(raw_track)
                artist_name = str(best_item.get("artistName") or "")
                album_name = str(best_item.get("collectionName") or "")
                films_out[slug] = {
                    "kind": "preview",
                    "title": track_title,
                    "shortTitle": make_short_label(track_title),
                    "composer": artist_name,
                    "album": album_name,
                    "src": best_item["previewUrl"],
                    "trackId": best_item.get("trackId"),
                    "duration": 30,
                    "sourceUrl": best_item.get("trackViewUrl") or best_item.get("collectionViewUrl") or "",
                    "sourceName": "Apple Music",
                }
                row = f"  OK  [{best_score:3d}] {slug:40s} -> {track_title} — {artist_name} ({album_name})"
                matched_rows.append(row)
                print(row, flush=True)
            else:
                unmatched.append((slug, title, year))
                films_out.pop(slug, None)
                print(f"  MISS      {slug:40s} ({title}, {year})", flush=True)

            time.sleep(delay)

    payload = {
        "source": "Apple Music / iTunes Search API (official 30s previews)",
        "count": len(films_out),
        "films": dict(sorted(films_out.items())),
    }
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(
        f"\nTOTAL in score-previews.json: {len(films_out)} Apple 30s previews "
        f"| Skipped loops: {skipped_loops} | Unmatched this run: {len(unmatched)}",
        flush=True,
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slugs", nargs="*", help="Only refresh specific slugs")
    parser.add_argument("--delay", type=float, default=2.2, help="Delay between Apple API requests in seconds")
    args = parser.parse_args()
    only = set(args.slugs) if args.slugs else None
    build_catalog(only, delay=args.delay)
    return 0


if __name__ == "__main__":
    sys.exit(main())
