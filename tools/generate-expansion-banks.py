#!/usr/bin/env python3
"""Curated bank builder, strict pool/cast/rating validator, and local WebP asset generator
for The T.S. Archive — Cinema Lab Expansion.

Outputs:
- 1-Site/content/expansion-pool.json   (deduplicated film metadata + verified LB ratings + local posters)
- 1-Site/screening-expansion-bank.js   (curated banks for all 6 new Cinema Lab games)
- 1-Site/assets/expansion/posters/*.webp
- 1-Site/assets/expansion/cast/*.webp
"""
from __future__ import annotations

import concurrent.futures
import io
import json
import pathlib
import re
import subprocess
import time
import unicodedata
import urllib.parse
from PIL import Image, ImageOps

REPO = pathlib.Path(__file__).resolve().parent.parent
SITE = REPO / "1-Site"
POOL_CACHE = REPO / "tools" / "cache" / "merged-pool-full.json"
POSTER_OUT_DIR = SITE / "assets" / "expansion" / "posters"
CAST_OUT_DIR = SITE / "assets" / "expansion" / "cast"
PEOPLE_DIR = SITE / "assets" / "people"
POSTER_OUT_DIR.mkdir(parents=True, exist_ok=True)
CAST_OUT_DIR.mkdir(parents=True, exist_ok=True)

POOL_JSON_OUT = SITE / "content" / "expansion-pool.json"
BANK_JS_OUT = SITE / "screening-expansion-bank.js"

# Explicit Wikipedia page titles for disambiguation when needed
WIKI_TITLE_OVERRIDES = {
    "Paul Dano": "Paul Dano",
    "Viola Davis": "Viola Davis",
    "Terrence Howard": "Terrence Howard",
    "Benicio del Toro": "Benicio del Toro",
    "Jon Bernthal": "Jon Bernthal",
    "Daniel Kaluuya": "Daniel Kaluuya",
    "David Bowie": "David Bowie",
    "Rebecca Hall": "Rebecca Hall",
    "Andy Serkis": "Andy Serkis",
    "Josh Hartnett": "Josh Hartnett",
    "Rami Malek": "Rami Malek",
    "Benny Safdie": "Benny Safdie",
    "Jason Clarke": "Jason Clarke (actor)",
    "Stellan Skarsgård": "Stellan Skarsgård",
    "Rebecca Ferguson": "Rebecca Ferguson",
    "Javier Bardem": "Javier Bardem",
    "Anthony Edwards": "Anthony Edwards (actor)",
    "Chloë Sevigny": "Chloë Sevigny",
    "Brian Cox": "Brian Cox (actor)",
    "Rooney Mara": "Rooney Mara",
    "Rashida Jones": "Rashida Jones",
    "Max Minghella": "Max Minghella",
    "Forest Whitaker": "Forest Whitaker",
    "Michael Stuhlbarg": "Michael Stuhlbarg",
    "Jeremy Renner": "Jeremy Renner",
    "Guy Pearce": "Guy Pearce",
    "James Cromwell": "James Cromwell",
    "Danny DeVito": "Danny DeVito",
    "Martin Sheen": "Martin Sheen",
    "Vera Farmiga": "Vera Farmiga",
    "Alec Baldwin": "Alec Baldwin",
    "Ken Watanabe": "Ken Watanabe",
    "Tom Berenger": "Tom Berenger",
    "Pete Postlethwaite": "Pete Postlethwaite",
    "Diego Calva": "Diego Calva",
    "Jovan Adepo": "Jovan Adepo",
    "Jean Smart": "Jean Smart",
    "John Lithgow": "John Lithgow",
    "Brendan Fraser": "Brendan Fraser",
    "Jesse Plemons": "Jesse Plemons",
    "F. Murray Abraham": "F. Murray Abraham",
    "Jeff Goldblum": "Jeff Goldblum",
    "Saoirse Ronan": "Saoirse Ronan",
    "Justin Theroux": "Justin Theroux",
    "Robert Forster": "Robert Forster",
    "Laura Harring": "Laura Harring",
    "Vanessa Redgrave": "Vanessa Redgrave",
    "Juno Temple": "Juno Temple",
    "Benedict Cumberbatch": "Benedict Cumberbatch",
    "Laura Dern": "Laura Dern",
    "Amy Adams": "Amy Adams",
    "Bob Odenkirk": "Bob Odenkirk",
    "Tracy Letts": "Tracy Letts",
    "Chris Cooper": "Chris Cooper",
    "Riz Ahmed": "Riz Ahmed",
    "Rene Russo": "Rene Russo",
    "Bill Paxton": "Bill Paxton",
    "Bryan Cranston": "Bryan Cranston",
    "Albert Brooks": "Albert Brooks",
    "Christina Hendricks": "Christina Hendricks",
    "Kyle Chandler": "Kyle Chandler",
    "Gretchen Mol": "Gretchen Mol",
    "Matthew Broderick": "Matthew Broderick",
    "Sydney Pollack": "Sydney Pollack",
    "Todd Field": "Todd Field",
    "Alan Cumming": "Alan Cumming",
    "Cate Blanchett": "Cate Blanchett",
    "Philip Seymour Hoffman": "Philip Seymour Hoffman",
    "Jack Davenport": "Jack Davenport",
    "Lorraine Bracco": "Lorraine Bracco",
    "Paul Sorvino": "Paul Sorvino",
    "Frank Vincent": "Frank Vincent",
    "Jon Voight": "Jon Voight",
    "Tom Sizemore": "Tom Sizemore",
    "Ashley Judd": "Ashley Judd",
    "Marisa Tomei": "Marisa Tomei",
    "Jeremy Strong": "Jeremy Strong",
    "Melissa Leo": "Melissa Leo",
    "Robin Wright": "Robin Wright",
    "Chris Pratt": "Chris Pratt",
    "Casey Affleck": "Casey Affleck",
    "Ellen Burstyn": "Ellen Burstyn",
    "Dave Bautista": "Dave Bautista",
    "Sylvia Hoeks": "Sylvia Hoeks",
    "Mackenzie Davis": "Mackenzie Davis",
    "Julianne Moore": "Julianne Moore",
    "William H. Macy": "William H. Macy",
    "John C. Reilly": "John C. Reilly",
    "Ramy Youssef": "Ramy Youssef",
    "Christopher Abbott": "Christopher Abbott",
    "Kathryn Hunter": "Kathryn Hunter",
    "Michael Shannon": "Michael Shannon",
    "Aaron Taylor-Johnson": "Aaron Taylor-Johnson",
    "Isla Fisher": "Isla Fisher",
    "Jeff Daniels": "Jeff Daniels",
    "Sarah Snook": "Sarah Snook",
    "Carey Mulligan": "Carey Mulligan",
    "Justin Timberlake": "Justin Timberlake",
    "John Goodman": "John Goodman",
    "Max von Sydow": "Max von Sydow",
    "Patricia Clarkson": "Patricia Clarkson",
    "Jackie Earle Haley": "Jackie Earle Haley",
    "Mélanie Laurent": "Mélanie Laurent",
    "Diane Kruger": "Diane Kruger",
    "Daniel Brühl": "Daniel Brühl",
    "Alan Arkin": "Alan Arkin",
    "Tony Shalhoub": "Tony Shalhoub",
    "Ernest Borgnine": "Ernest Borgnine",
    "Kodi Smit-McPhee": "Kodi Smit-McPhee",
    "Kirsten Dunst": "Kirsten Dunst",
    "Neil Patrick Harris": "Neil Patrick Harris",
    "Tyler Perry": "Tyler Perry",
    "Carrie Coon": "Carrie Coon",
    "Chazz Palminteri": "Chazz Palminteri",
    "Gabriel Byrne": "Gabriel Byrne",
    "Zach Galifianakis": "Zach Galifianakis",
    "Naomi Watts": "Naomi Watts",
    "Andrea Riseborough": "Andrea Riseborough",
    "Jeffrey Wright": "Jeffrey Wright",
    "John Turturro": "John Turturro",
    "Vincent Cassel": "Vincent Cassel",
    "Winona Ryder": "Winona Ryder",
    "Sebastian Stan": "Sebastian Stan",
    "Jon Favreau": "Jon Favreau",
    "Christopher Walken": "Christopher Walken",
    "Caitríona Balfe": "Caitríona Balfe",
    "Annette Bening": "Annette Bening",
    "Allison Janney": "Allison Janney",
    "Tilda Swinton": "Tilda Swinton",
    "Toni Collette": "Toni Collette",
    "Willem Dafoe": "Willem Dafoe",
    "Richard Jenkins": "Richard Jenkins",
    "Kevin Bacon": "Kevin Bacon",
    "Kiefer Sutherland": "Kiefer Sutherland",
    "Kevin Pollak": "Kevin Pollak",
    "Jack Lemmon": "Jack Lemmon",
    "Ed Harris": "Ed Harris",
    "Jonathan Pryce": "Jonathan Pryce",
    "Vin Diesel": "Vin Diesel",
    "Giovanni Ribisi": "Giovanni Ribisi",
    "Paul Giamatti": "Paul Giamatti",
    "Andrew Garfield": "Andrew Garfield",
    "Adam Driver": "Adam Driver",
    "Ciarán Hinds": "Ciarán Hinds",
    "Tom Hardy": "Tom Hardy",
    "Domhnall Gleeson": "Domhnall Gleeson",
    "Will Poulter": "Will Poulter",
    "Felicity Jones": "Felicity Jones",
    "Joe Alwyn": "Joe Alwyn",
    "Kerry Condon": "Kerry Condon",
    "Barry Keoghan": "Barry Keoghan",
    "Brendan Gleeson": "Brendan Gleeson",
    "Lesley Manville": "Lesley Manville",
    "Vicky Krieps": "Vicky Krieps",
    "Brian Gleeson": "Brian Gleeson (actor)",
    "Da'Vine Joy Randolph": "Da'Vine Joy Randolph",
    "Dominic Sessa": "Dominic Sessa",
    "Carrie Preston": "Carrie Preston",
}

# ==============================================================================
# 02 — GUESS THE CAST (46 curated medium-to-hard puzzles)
# Format: (id, filmId, [actor1, actor2, actor3], [distractor1, distractor2], connection)
# ==============================================================================
CAST_CURATED = [
    ("cast-prisoners", "2010-2019/prisoners", ["Paul Dano", "Viola Davis", "Terrence Howard"], ["2010-2019/nightcrawler", "watched/zodiac-2007"], "Modern crime thrillers"),
    ("cast-sicario", "2010-2019/sicario-2015", ["Benicio del Toro", "Jon Bernthal", "Daniel Kaluuya"], ["watched/wind-river-2017", "2010-2019/prisoners"], "Taylor Sheridan & Denis Villeneuve thrillers"),
    ("cast-prestige", "watched/the-prestige-2006", ["David Bowie", "Rebecca Hall", "Andy Serkis"], ["2010-2019/inception", "watched/memento-2000"], "Christopher Nolan mysteries"),
    ("cast-oppenheimer", "2020-2026/oppenheimer-2023", ["Josh Hartnett", "Rami Malek", "Benny Safdie"], ["2010-2019/dunkirk-2017", "2010-2019/interstellar"], "Christopher Nolan ensembles"),
    ("cast-dune", "2020-2026/dune-2021", ["Oscar Isaac", "Jason Momoa", "Stellan Skarsgård"], ["2010-2019/blade-runner-2049", "2010-2019/arrival-2016"], "Denis Villeneuve sci-fi"),
    ("cast-zodiac", "watched/zodiac-2007", ["Anthony Edwards", "Chloë Sevigny", "Brian Cox"], ["watched/se7en-1995", "2010-2019/gone-girl"], "David Fincher investigations"),
    ("cast-social-network", "2010-2019/the-social-network", ["Rooney Mara", "Rashida Jones", "Max Minghella"], ["2010-2019/steve-jobs", "2010-2019/moneyball"], "Aaron Sorkin screenplays"),
    ("cast-arrival", "2010-2019/arrival-2016", ["Forest Whitaker", "Michael Stuhlbarg", "Jeremy Renner"], ["2010-2019/interstellar", "2010-2019/first-man"], "2010s cerebral sci-fi"),
    ("cast-la-confidential", "watched/l-a-confidential-1997", ["Guy Pearce", "James Cromwell", "Danny DeVito"], ["watched/heat-1995", "watched/the-usual-suspects-1995"], "1990s Los Angeles crime"),
    ("cast-departed", "watched/the-departed-2006", ["Martin Sheen", "Vera Farmiga", "Alec Baldwin"], ["2010-2019/shutter-island", "watched/goodfellas-1990"], "Martin Scorsese crime dramas"),
    ("cast-inception", "2010-2019/inception", ["Ken Watanabe", "Tom Berenger", "Pete Postlethwaite"], ["2020-2026/tenet", "watched/the-prestige-2006"], "Christopher Nolan puzzle films"),
    ("cast-babylon", "2020-2026/babylon-2022", ["Diego Calva", "Jovan Adepo", "Jean Smart"], ["2010-2019/la-la-land", "2010-2019/the-wolf-of-wall-street"], "Maximalist rise-and-fall epics"),
    ("cast-kotfm", "2020-2026/killers-of-the-flower-moon", ["John Lithgow", "Brendan Fraser", "Jesse Plemons"], ["watched/there-will-be-blood-2007", "2020-2026/the-power-of-the-dog"], "American frontier tragedies"),
    ("cast-budapest", "2010-2019/the-grand-budapest-hotel", ["F. Murray Abraham", "Jeff Goldblum", "Saoirse Ronan"], ["2020-2026/the-french-dispatch-of-the-liberty-kansas", "2020-2026/asteroid-city"], "Wes Anderson ensembles"),
    ("cast-mulholland", "watched/mulholland-drive-2001", ["Laura Harring", "Justin Theroux", "Robert Forster"], ["watched/lost-highway-1997", "watched/eyes-wide-shut-1999"], "Nocturnal psychological labyrinths"),
    ("cast-atonement", "watched/atonement-2007", ["Vanessa Redgrave", "Juno Temple", "Benedict Cumberbatch"], ["watched/pride-and-prejudice-2005", "2010-2019/anna-karenina-2012"], "Joe Wright period dramas"),
    ("cast-master", "2010-2019/the-master-2012", ["Rami Malek", "Laura Dern", "Jesse Plemons"], ["2010-2019/phantom-thread", "watched/there-will-be-blood-2007"], "Paul Thomas Anderson studies"),
    ("cast-little-women", "2010-2019/little-women-2019", ["Bob Odenkirk", "Tracy Letts", "Chris Cooper"], ["watched/pride-and-prejudice-2005", "watched/atonement-2007"], "Literary period ensembles"),
    ("cast-nightcrawler", "2010-2019/nightcrawler", ["Riz Ahmed", "Rene Russo", "Bill Paxton"], ["2010-2019/drive-2011", "2010-2019/nocturnal-animals"], "Jake Gyllenhaal & LA neo-noir"),
    ("cast-drive", "2010-2019/drive-2011", ["Bryan Cranston", "Albert Brooks", "Christina Hendricks"], ["watched/baby-driver-2017", "2010-2019/nightcrawler"], "Neon-lit getaway thrillers"),
    ("cast-manchester", "2010-2019/manchester-by-the-sea", ["Kyle Chandler", "Gretchen Mol", "Matthew Broderick"], ["watched/the-holdovers-2023", "watched/good-will-hunting-1997"], "New England winter dramas"),
    ("cast-eyes-wide-shut", "watched/eyes-wide-shut-1999", ["Sydney Pollack", "Todd Field", "Alan Cumming"], ["watched/mulholland-drive-2001", "watched/american-beauty-1999"], "1999 psychological classics"),
    ("cast-ripley", "watched/the-talented-mr-ripley-1999", ["Cate Blanchett", "Philip Seymour Hoffman", "Jack Davenport"], ["watched/saltburn-2023", "watched/catch-me-if-you-can-2002"], "Deception & borrowed identities"),
    ("cast-goodfellas", "watched/goodfellas-1990", ["Lorraine Bracco", "Paul Sorvino", "Frank Vincent"], ["watched/the-godfather-1972", "watched/the-departed-2006"], "Classic mob chronicles"),
    ("cast-heat", "watched/heat-1995", ["Jon Voight", "Tom Sizemore", "Ashley Judd"], ["watched/l-a-confidential-1997", "watched/se7en-1995"], "1995 crime landmarks"),
    ("cast-big-short", "watched/the-big-short-2015", ["Marisa Tomei", "Jeremy Strong", "Melissa Leo"], ["2010-2019/moneyball", "2010-2019/the-wolf-of-wall-street"], "2010s finance & systems dramas"),
    ("cast-moneyball", "2010-2019/moneyball", ["Philip Seymour Hoffman", "Robin Wright", "Chris Pratt"], ["2010-2019/the-social-network", "watched/the-big-short-2015"], "Michael Lewis & Aaron Sorkin adaptations"),
    ("cast-interstellar", "2010-2019/interstellar", ["Casey Affleck", "John Lithgow", "Ellen Burstyn"], ["2010-2019/arrival-2016", "2010-2019/first-man"], "Space & time odysseys"),
    ("cast-br2049", "2010-2019/blade-runner-2049", ["Dave Bautista", "Sylvia Hoeks", "Mackenzie Davis"], ["watched/blade-runner-1982", "2020-2026/dune-2021"], "Denis Villeneuve & cyberpunk worlds"),
    ("cast-magnolia", "watched/magnolia-1999", ["Julianne Moore", "William H. Macy", "John C. Reilly"], ["watched/punch-drunk-love-2002", "2010-2019/the-master-2012"], "Paul Thomas Anderson ensembles"),
    ("cast-poor-things", "2020-2026/poor-things-2023", ["Ramy Youssef", "Christopher Abbott", "Kathryn Hunter"], ["watched/bugonia-2025", "2020-2026/the-banshees-of-inisherin"], "2020s darkly comic fables"),
    ("cast-nocturnal-animals", "2010-2019/nocturnal-animals", ["Michael Shannon", "Aaron Taylor-Johnson", "Isla Fisher"], ["2010-2019/prisoners", "2010-2019/gone-girl"], "2010s psychological neo-noirs"),
    ("cast-steve-jobs", "2010-2019/steve-jobs", ["Jeff Daniels", "Michael Stuhlbarg", "Sarah Snook"], ["2010-2019/the-social-network", "2010-2019/moneyball"], "Aaron Sorkin character portraits"),
    ("cast-llewyn-davis", "2010-2019/inside-llewyn-davis", ["Carey Mulligan", "Justin Timberlake", "John Goodman"], ["2020-2026/a-complete-unknown", "2010-2019/whiplash-2014"], "Musicians on the edge"),
    ("cast-shutter-island", "2010-2019/shutter-island", ["Max von Sydow", "Patricia Clarkson", "Jackie Earle Haley"], ["2010-2019/inception", "watched/memento-2000"], "Unreliable memory thrillers"),
    ("cast-basterds", "watched/inglourious-basterds-2009", ["Mélanie Laurent", "Diane Kruger", "Daniel Brühl"], ["watched/pulp-fiction-1994", "watched/jojo-rabbit-2019"], "Audacious WWII & Tarantino stories"),
    ("cast-gattaca", "watched/gattaca-1997", ["Alan Arkin", "Tony Shalhoub", "Ernest Borgnine"], ["watched/blade-runner-1982", "2010-2019/her"], "Retro-futuristic sci-fi"),
    ("cast-power-dog", "2020-2026/the-power-of-the-dog", ["Kodi Smit-McPhee", "Kirsten Dunst", "Jesse Plemons"], ["2020-2026/killers-of-the-flower-moon", "watched/there-will-be-blood-2007"], "Revisionist Westerns"),
    ("cast-gone-girl", "2010-2019/gone-girl", ["Neil Patrick Harris", "Tyler Perry", "Carrie Coon"], ["watched/zodiac-2007", "2010-2019/prisoners"], "2010s suburban mysteries"),
    ("cast-usual-suspects", "watched/the-usual-suspects-1995", ["Benicio del Toro", "Chazz Palminteri", "Gabriel Byrne"], ["watched/se7en-1995", "watched/l-a-confidential-1997"], "1990s twist crime classics"),
    ("cast-birdman", "watched/birdman-2014", ["Zach Galifianakis", "Naomi Watts", "Andrea Riseborough"], ["2010-2019/black-swan", "2010-2019/whiplash-2014"], "Backstage obsession dramas"),
    ("cast-the-batman", "2020-2026/the-batman", ["Jeffrey Wright", "John Turturro", "Andy Serkis"], ["watched/the-dark-knight-2008", "2010-2019/the-dark-knight-rises"], "Gotham in shadow"),
    ("cast-black-swan", "2010-2019/black-swan", ["Vincent Cassel", "Winona Ryder", "Sebastian Stan"], ["2010-2019/whiplash-2014", "2020-2026/tar-2022"], "Perfectionism & breakdown"),
    ("cast-wolf", "2010-2019/the-wolf-of-wall-street", ["Kyle Chandler", "Jon Bernthal", "Jon Favreau"], ["watched/the-big-short-2015", "2020-2026/babylon-2022"], "Excess & ambition ensembles"),
    ("cast-catch-me", "watched/catch-me-if-you-can-2002", ["Christopher Walken", "Martin Sheen", "Amy Adams"], ["watched/the-talented-mr-ripley-1999", "2010-2019/the-wolf-of-wall-street"], "DiCaprio & charismatic con artists"),
    ("cast-saving-private-ryan", "watched/saving-private-ryan-1998", ["Vin Diesel", "Giovanni Ribisi", "Paul Giamatti"], ["2010-2019/1917", "2010-2019/dunkirk-2017"], "Landmark war epics"),
]

# ==============================================================================
# 03 — BADLY EXPLAINED (42 original, witty, spoiler-free plot descriptions)
# Format: (id, filmId, prompt, [distractor1, distractor2], tag)
# ==============================================================================
BADLY_CURATED = [
    ("badly-whiplash", "2010-2019/whiplash-2014", "A music student learns the hard way that his jazz professor has strong opinions about tempo and chairs.", ["2010-2019/la-la-land", "2010-2019/black-swan"], "Music School"),
    ("badly-interstellar", "2010-2019/interstellar", "A farmer drives past a dust storm, crosses a wormhole, and spends decades arguing with math to get home for his daughter’s birthday.", ["2010-2019/arrival-2016", "watched/2001-a-space-odyssey-1968"], "Long Commute"),
    ("badly-parasite", "watched/parasite-2019", "A remarkably coordinated family solves unemployment through aggressive networking and creative peach-based HR tactics.", ["2020-2026/the-menu-2022", "watched/saltburn-2023"], "Career Advice"),
    ("badly-ratatouille", "watched/ratatouille-2007", "A severe health-code violation rescues a struggling Parisian restaurant by pulling a line cook’s hair.", ["2020-2026/the-menu-2022", "watched/midnight-in-paris-2011" if False else "2010-2019/midnight-in-paris"], "Fine Dining"),
    ("badly-inception", "2010-2019/inception", "A corporate consultant takes a very long international flight so he can reorganize a competitor’s subconscious during a nap.", ["2020-2026/tenet", "2010-2019/shutter-island"], "Business Travel"),
    ("badly-her", "2010-2019/her", "A lonely writer updates his operating system and immediately gets dumped by his own software.", ["watched/eternal-sunshine-of-the-spotless-mind-2004", "watched/lost-in-translation-2003"], "Tech Support"),
    ("badly-phantom-thread", "2010-2019/phantom-thread", "A fussy tailor and his girlfriend discover that lightly foraging for mushrooms is the secret to a balanced relationship.", ["2010-2019/the-master-2012", "watched/there-will-be-blood-2007"], "Couples Therapy"),
    ("badly-banshees", "2020-2026/the-banshees-of-inisherin", "An Irishman decides he is too busy composing fiddle music to keep hanging out with his neighbour, and the breakup escalates wildly.", ["watched/the-holdovers-2023", "2010-2019/manchester-by-the-sea"], "Quiet Island"),
    ("badly-arrival", "2010-2019/arrival-2016", "A linguist stares at giant floating coffee-ring stains until she stops experiencing Tuesdays in the normal order.", ["2010-2019/interstellar", "watched/solaris-1972"], "Office Hours"),
    ("badly-budapest", "2010-2019/the-grand-budapest-hotel", "A relentlessly polite concierge escapes prison with the help of pastries and an alarming amount of perfume.", ["2020-2026/the-french-dispatch-of-the-liberty-kansas", "2020-2026/asteroid-city"], "Hospitality"),
    ("badly-twbb", "watched/there-will-be-blood-2007", "A competitive entrepreneur hates his neighbours so thoroughly that he delivers an aggressive lecture about milkshakes.", ["2020-2026/killers-of-the-flower-moon", "2020-2026/the-brutalist"], "Real Estate"),
    ("badly-la-la-land", "2010-2019/la-la-land", "Two Los Angeles creatives get stuck in traffic, argue about traditional jazz, and pursue their dreams separately.", ["2020-2026/tick-tick-boom-2021", "2020-2026/babylon-2022"], "Traffic Jam"),
    ("badly-dune", "2020-2026/dune-2021", "A teenager relocates to a very dry climate where everyone fights over luxury cinnamon and giant subterranean commuters.", ["2020-2026/dune-part-two", "2010-2019/blade-runner-2049"], "Desert Relocation"),
    ("badly-social-network", "2010-2019/the-social-network", "A college sophomore builds a website after a bad breakup and ends up spending several years in very expensive conference rooms.", ["2010-2019/steve-jobs", "2010-2019/moneyball"], "Startup Life"),
    ("badly-uncut-gems", "2010-2019/uncut-gems", "A Manhattan jeweller insists on making the worst possible financial decision every ninety seconds for two hours.", ["2010-2019/the-wolf-of-wall-street", "2010-2019/nightcrawler"], "Risk Management"),
    ("badly-before-sunrise", "watched/before-sunrise-1995", "Two strangers get off a train in Vienna and talk nonstop until sunrise without once checking their phones.", ["watched/before-sunset-2004", "2020-2026/past-lives"], "Transit Delay"),
    ("badly-truman-alt-eternal", "watched/eternal-sunshine-of-the-spotless-mind-2004", "A man pays a sketchy local clinic to delete his ex from his brain, then changes his mind halfway through the appointment.", ["2010-2019/her", "watched/500-days-of-summer-2009"], "Post-Breakup"),
    ("badly-moneyball", "2010-2019/moneyball", "A baseball executive ignores scouts, trusts a spreadsheet, and still eats continuously in every meeting.", ["watched/the-big-short-2015", "2010-2019/the-social-network"], "Data Science"),
    ("badly-menu", "2020-2026/the-menu-2022", "Foodies take a boat to an exclusive island tasting menu where the chef takes customer feedback far too personally.", ["watched/parasite-2019", "watched/saltburn-2023"], "Reservation"),
    ("badly-prestige", "watched/the-prestige-2006", "Two Victorian magicians let a workplace rivalry spiral way past acceptable HR boundaries.", ["watched/amadeus-1984", "2010-2019/inception"], "Workplace Rivalry"),
    ("badly-tar", "2020-2026/tar-2022", "A world-famous conductor loses control of her orchestra, her inbox, and a very loud metronome.", ["2010-2019/whiplash-2014", "2010-2019/black-swan"], "Classical Music"),
    ("badly-holdovers", "watched/the-holdovers-2023", "A grumpy history teacher and a stranded teenager spend Christmas break learning they actually tolerate each other.", ["watched/dead-poets-society-1989", "watched/good-will-hunting-1997"], "Boarding School"),
    ("badly-nightcrawler", "2010-2019/nightcrawler", "An intensely motivated freelancer buys a camcorder and takes the phrase ‘create your own opportunities’ much too literally.", ["2010-2019/drive-2011", "watched/taxi-driver-1976"], "Freelancing"),
    ("badly-challengers", "2020-2026/challengers", "Three ridiculously dramatic people refuse to communicate like adults, so they settle a decade-long love triangle with a tennis match.", ["watched/call-me-by-your-name-2017", "2020-2026/the-worst-person-in-the-world"], "Sportsmanship"),
    ("badly-memento", "watched/memento-2000", "A man relies entirely on Polaroids and bad tattoos because he refuses to buy a normal notebook.", ["2010-2019/shutter-island", "2010-2019/inception"], "Note-Taking"),
    ("badly-gone-girl", "2010-2019/gone-girl", "An anniversary scavenger hunt goes terribly off-script and ruins a husband’s entire media strategy.", ["2010-2019/prisoners", "2020-2026/anatomy-of-a-fall"], "Anniversary"),
    ("badly-drive-my-car", "2020-2026/drive-my-car", "A theatre director spends forty minutes before the opening credits just getting to Hiroshima so someone else can drive his Saab.", ["2020-2026/past-lives", "2010-2019/burning-2018"], "Road Trip"),
    ("badly-amadeus", "watched/amadeus-1984", "A respected court composer gets driven to madness by a giggling younger colleague who doesn’t even revise his first drafts.", ["watched/the-prestige-2006", "2020-2026/tar-2022"], "Peer Review"),
    ("badly-2001", "watched/2001-a-space-odyssey-1968", "An astronaut gets locked out of his own spacecraft by a polite smart-home assistant with a red camera lens.", ["2010-2019/interstellar", "watched/solaris-1972"], "Smart Home"),
    ("badly-up", "watched/up-2009", "A stubborn widower avoids moving into a retirement home by violating every single aviation regulation with helium balloons.", ["watched/toy-story-1995", "watched/ratatouille-2007"], "Home Improvement"),
    ("badly-drive", "2010-2019/drive-2011", "A stuntman who speaks roughly twelve words a week buys a scorpion jacket and tries to help his neighbour with errands.", ["watched/baby-driver-2017", "2010-2019/le-samourai"], "Quiet Neighbour"),
    ("badly-poor-things", "2020-2026/poor-things-2023", "A spirited young woman goes on a European gap year, discovers pastries, and ruins several Victorian men’s egos.", ["2020-2026/babylon-2022", "2010-2019/the-grand-budapest-hotel"], "Gap Year"),
    ("badly-inside-llewyn", "2010-2019/inside-llewyn-davis", "A broke folk singer spends one freezing week couch-surfing in Greenwich Village while repeatedly losing somebody else’s cat.", ["2020-2026/a-complete-unknown", "2020-2026/the-banshees-of-inisherin"], "Pet Sitting"),
    ("badly-fight-club", "watched/fight-club-1999", "An insomniac with too much IKEA furniture starts a small-batch artisanal soap company and an overly intense support group.", ["watched/se7en-1995", "watched/american-beauty-1999"], "Side Hustle"),
    ("badly-good-will-hunting", "watched/good-will-hunting-1997", "A Boston janitor solves chalkboard math problems to avoid going to therapy, until a professor makes him go to therapy.", ["watched/dead-poets-society-1989", "watched/a-beautiful-mind-2001"], "Campus Life"),
    ("badly-1917", "2010-2019/1917", "Two soldiers are asked to hand-deliver an urgent memo across France because nobody wants to walk back.", ["2010-2019/dunkirk-2017", "watched/saving-private-ryan-1998"], "Special Delivery"),
    ("badly-your-name", "2010-2019/your-name", "Two high-schoolers keep waking up in each other’s lives and leave increasingly passive-aggressive notes on their faces.", ["watched/suzume-2022", "watched/weathering-with-you-2019"], "Pen Pals"),
    ("badly-anatomy", "2020-2026/anatomy-of-a-fall", "A French courtroom plays an instrumental steel-drum cover of 50 Cent on loop while auditing a marriage.", ["2010-2019/gone-girl", "2020-2026/tar-2022"], "Courtroom"),
    ("badly-oppenheimer", "2020-2026/oppenheimer-2023", "A physicist builds a desert campus for a group project, then spends an hour in a tiny room getting grilled about his reading list.", ["2020-2026/the-brutalist", "2010-2019/the-social-network"], "Group Project"),
    ("badly-catch-me", "watched/catch-me-if-you-can-2002", "A teenager skips college entirely by bluffing his way into aviation, medicine, and law while exchanging Christmas phone calls with the FBI.", ["watched/the-talented-mr-ripley-1999", "2010-2019/the-wolf-of-wall-street"], "Resume Padding"),
    ("badly-walter-mitty", "watched/the-secret-life-of-walter-mitty-2013", "An office photo editor misplaces one negative and immediately flies to Greenland to track down his coworker.", ["2010-2019/her", "watched/500-days-of-summer-2009"], "Lost Attachment"),
    ("badly-saltburn", "watched/saltburn-2023", "An Oxford freshman accepts a summer invitation to his classmate’s country estate and becomes a deeply unsettling houseguest.", ["watched/the-talented-mr-ripley-1999", "watched/parasite-2019"], "Summer Break"),
]

# ==============================================================================
# 04 — GUESS THE REVIEW (32 original Letterboxd-toned editorial review clues)
# Clearly distinguished as original Archive editorial clues — zero fake usernames/attribution.
# Format: (id, filmId, text, tone, stars, [distractor1, distractor2], context)
# ==============================================================================
REVIEWS_CURATED = [
    ("rev-whiplash", "2010-2019/whiplash-2014", "Not a single sports movie has ever made me sweat as hard as two men screaming over a jazz drum kit for 106 minutes.", "Breathless take", 5, ["2010-2019/black-swan", "2010-2019/uncut-gems"], "Damien Chazelle’s percussion thriller plays like a boxing match cut at breakneck speed."),
    ("rev-la-la-land", "2010-2019/la-la-land", "You walk in smiling at a pastel musical in Los Angeles traffic and walk out staring silently at a piano chord for three business days.", "Bittersweet", 5, ["2020-2026/past-lives", "2020-2026/babylon-2022"], "The epilogue turns a Technicolor romance into one of the decade’s sharpest stories of roads not taken."),
    ("rev-aftersun", "2020-2026/aftersun", "Nothing happens for ninety minutes and then Queen & David Bowie start playing and I suddenly need to lie down on the floor.", "Quiet devastation", 5, ["2010-2019/manchester-by-the-sea", "2020-2026/past-lives"], "Charlotte Wells turns MiniDV holiday memories into an unforgettable portrait of hindsight."),
    ("rev-dune2", "2020-2026/dune-part-two", "I would follow Hans Zimmer’s sound design into the deep desert even if everyone kept warning me it was a terrible idea.", "IMAX reverie", 5, ["2020-2026/dune-2021", "2010-2019/blade-runner-2049"], "Monumental scale meets tragic mythmaking across Arrakis."),
    ("rev-social", "2010-2019/the-social-network", "Nobody has ever made coding in a dorm room and sitting through legal depositions feel this much like a high-stakes heist.", "Sharp & fast", 5, ["2010-2019/steve-jobs", "2010-2019/moneyball"], "Fincher, Sorkin, and Reznor & Ross turned Silicon Valley litigation into modern tragedy."),
    ("rev-uncut", "2010-2019/uncut-gems", "Two hours of overlapping shouting, opal appraisals, and parlays that somehow doubles as a full cardiovascular workout.", "High blood pressure", 4.5, ["2010-2019/nightcrawler", "2010-2019/the-wolf-of-wall-street"], "The Safdie brothers built a relentless pressure cooker around Adam Sandler’s Howard Ratner."),
    ("rev-before-sunset", "watched/before-sunset-2004", "Eighty real-time minutes in Paris and the single best closing line about missing a plane in cinema history.", "Romantic perfection", 5, ["watched/before-sunrise-1995", "2010-2019/before-midnight"], "Richard Linklater’s second chapter unfolds in real time with aching intimacy."),
    ("rev-in-the-mood", "watched/in-the-mood-for-love-2000", "Two neighbours buying noodles in slow motion with more romantic tension than ninety percent of films ever made.", "Longing", 5, ["watched/chungking-express-1994", "2020-2026/past-lives"], "Wong Kar-wai’s restraint, colour, and Shigeru Umebayashi’s waltz define cinematic yearning."),
    ("rev-portrait", "watched/portrait-of-a-lady-on-fire-2019", "No score for almost the entire runtime — just waves, charcoal on canvas, crackling fireplaces, and page 28.", "Aesthetic awe", 5, ["2010-2019/phantom-thread", "watched/call-me-by-your-name-2017"], "Céline Sciamma turns every glance on a Brittany island into pure cinema."),
    ("rev-parasite", "watched/parasite-2019", "Starts like a slick con-artist comedy, pivots on a doorbell, and becomes one of the sharpest architectural thrillers ever filmed.", "Genre alchemy", 5, ["2010-2019/the-handmaiden", "2020-2026/the-menu-2022"], "Bong Joon Ho’s Palme d’Or and Best Picture landmark pivots effortlessly between farce and dread."),
    ("rev-br2049", "2010-2019/blade-runner-2049", "Every frame looks like it belongs in a museum, and Ryan Gosling staring quietly into orange haze has never hurt this much.", "Visual immersion", 5, ["watched/blade-runner-1982", "2010-2019/drive-2011"], "Roger Deakins’ Oscar-winning cinematography turned Denis Villeneuve’s sequel into a modern monument."),
    ("rev-challengers", "2020-2026/challengers", "Trent Reznor & Atticus Ross dropped a club soundtrack over a New Rochelle tennis match and somehow made sweat high art.", "Pure pulse", 4.5, ["watched/call-me-by-your-name-2017", "2010-2019/the-social-network"], "Luca Guadagnino turns a Challenger-level final into an electric three-way duel."),
    ("rev-twbb", "watched/there-will-be-blood-2007", "Daniel Day-Lewis spends 158 minutes glaring at oil derricks and bowling pins like he personally invented capitalism out of spite.", "Titan energy", 5, ["2010-2019/the-master-2012", "2010-2019/phantom-thread"], "Paul Thomas Anderson’s operatic study of American greed and isolation."),
    ("rev-barry-lyndon", "watched/barry-lyndon-1975", "Three hours of NASA candle-lit oil paintings just to watch the most exquisitely dressed opportunist ruin his own luck.", "Candlelit satire", 5, ["watched/2001-a-space-odyssey-1968", "watched/amadeus-1984"], "Stanley Kubrick filmed every interior by natural light and candlelight with custom Zeiss lenses."),
    ("rev-prisoners", "2010-2019/prisoners", "Cold rain, grey Pennsylvania skies, Jake Gyllenhaal blinking furiously, and a moral spiral that never lets you exhale.", "Relentless dread", 4.5, ["watched/zodiac-2007", "watched/se7en-1995"], "Denis Villeneuve and Roger Deakins crafted one of the 2010s’ bleakest, tightest thrillers."),
    ("rev-ratatouille", "watched/ratatouille-2007", "Came for a cartoon rodent in a chef’s hat, stayed for the single most sincere speech about art criticism in modern cinema.", "Unexpectedly profound", 5, ["watched/soul-2020", "2010-2019/coco-2017"], "Anton Ego’s closing review elevates Brad Bird’s Parisian comedy into an ode to craft."),
    ("rev-spiderverse", "watched/spider-man-into-the-spider-verse-2018", "An animated superhero movie dropped frame rates on purpose, blended comic halftone dots with graffiti, and reset the whole medium.", "Visual revolution", 5, ["watched/spider-man-across-the-spider-verse-2023", "watched/spider-man-2-2004"], "Miles Morales’ leap of faith became an instant animation watershed."),
    ("rev-mulholland", "watched/mulholland-drive-2001", "I still cannot diagram the plot on a whiteboard, and yet that diner parking lot and Club Silencio live permanently in my nervous system.", "Dream logic", 5, ["watched/lost-highway-1997", "watched/eyes-wide-shut-1999"], "David Lynch’s nocturnal Hollywood mystery works on pure emotional and dreamlike resonance."),
    ("rev-drive", "2010-2019/drive-2011", "Synth-pop, an elevator kiss, long silences, and a protagonist who treats small talk like an extreme sport.", "Neon cool", 4.5, ["2010-2019/le-samourai", "2010-2019/nightcrawler"], "Nicolas Winding Refn’s LA fairytale pairs aching calm with sudden bursts of intensity."),
    ("rev-manchester", "2010-2019/manchester-by-the-sea", "Refuses the tidy Hollywood healing arc — just frozen Massachusetts streets, quiet stubbornness, and the devastating honesty of ‘I can’t beat it.’", "Unflinching", 5, ["2020-2026/aftersun", "watched/the-holdovers-2023"], "Kenneth Lonergan’s portrait of grief earned Casey Affleck and its screenplay Academy Awards."),
    ("rev-worst-person", "2020-2026/the-worst-person-in-the-world", "Twelve chapters, a prologue, an epilogue, and the entire city of Oslo freezing in place just so someone can run toward a terrible decision.", "Modern classic", 4.5, ["2010-2019/oslo-august-31st", "2020-2026/sentimental-value-2025"], "Joachim Trier captures modern indecision with disarming wit and tenderness."),
    ("rev-handmaiden", "2010-2019/the-handmaiden", "Just when you think you’ve solved the con, Park Chan-wook flips the camera, rewinds the story, and pulls off a three-act masterpiece.", "Twisted elegance", 5, ["2020-2026/decision-to-leave", "watched/parasite-2019"], "Lush production design and razor-sharp perspective shifts drive Park’s period thriller."),
    ("rev-holdovers", "watched/the-holdovers-2023", "Feels like a lost 1970s print discovered in a New England attic — warm, sharp-tongued, snowed-in, and instantly comforting.", "Instant classic", 4.5, ["watched/dead-poets-society-1989", "watched/good-will-hunting-1997"], "Alexander Payne’s 1970 boarding-school trio feels timeless from its very first frame."),
    ("rev-zodiac", "watched/zodiac-2007", "A serial-killer procedural where the scariest villain is an unsolved filing cabinet and a basement with a squeaky floorboard.", "Obsessive craft", 5, ["watched/se7en-1995", "2010-2019/prisoners"], "David Fincher turns journalism and archival obsession into three hours of creeping tension."),
    ("rev-tar", "2020-2026/tar-2022", "Cate Blanchett’s performance is so alarmingly convincing that half the audience left the theatre trying to look up her real-world discography.", "Commanding", 4.5, ["2010-2019/whiplash-2014", "2020-2026/anatomy-of-a-fall"], "Todd Field’s chilly portrait of power, ego, and institutional collapse."),
    ("rev-prestige", "watched/the-prestige-2006", "Every line in the first ten minutes is secretly telling you the trick, and you still don’t catch it until your second rewatch.", "Built to rewatch", 5, ["2010-2019/inception", "watched/memento-2000"], "Christopher Nolan structures the film itself around the three acts of a magic trick."),
    ("rev-past-lives", "2020-2026/past-lives", "Two people sit quietly in an East Village bar while a whole parallel life hangs unspoken in the space between two languages.", "Quiet ache", 4.5, ["watched/in-the-mood-for-love-2000", "watched/before-sunset-2004"], "Celine Song’s debut turns the concept of in-yun into a deeply resonant farewell."),
    ("rev-chungking", "watched/chungking-express-1994", "Expired canned pineapples, California Dreamin’ played fourteen times too loud, and the purest burst of midnight filmmaking energy ever put on 35mm.", "Electric whimsy", 5, ["watched/in-the-mood-for-love-2000", "watched/lost-in-translation-2003"], "Shot during a break in editing Ashes of Time, Wong Kar-wai’s Hong Kong diptych still feels brand new."),
    ("rev-babylon", "2020-2026/babylon-2022", "Three hours of silent-era chaos, elephants, trumpets, and a montage at the end that basically dares you not to love cinema.", "Unapologetic", 4.5, ["2010-2019/la-la-land", "2010-2019/the-wolf-of-wall-street"], "Damien Chazelle’s fever-dream tribute to early Hollywood’s messy transition to sound."),
    ("rev-eternal", "watched/eternal-sunshine-of-the-spotless-mind-2004", "Practical in-camera magic tricks, freezing Montauk beaches, and the realization that you’d still say ‘okay’ even knowing how it ends.", "Heartbreak & warmth", 5, ["2010-2019/her", "watched/500-days-of-summer-2009"], "Michel Gondry and Charlie Kaufman turned memory erasure into one of cinema’s truest romances."),
    ("rev-brutalist", "2020-2026/the-brutalist", "Includes a built-in fifteen-minute intermission, towering VistaVision concrete, and a brass fanfare that shakes the seats.", "Monumental", 4.5, ["2020-2026/oppenheimer-2023", "watched/there-will-be-blood-2007"], "Brady Corbet’s postwar architectural epic revives roadshow cinema."),
    ("rev-heat", "watched/heat-1995", "De Niro and Pacino share one quiet diner scene over coffee and then a downtown Los Angeles gunfight echoes for thirty years.", "Blueprint crime", 5, ["watched/the-dark-knight-2008", "watched/l-a-confidential-1997"], "Michael Mann’s heist epic remains the gold standard for urban crime cinema."),
]

# ==============================================================================
# 05 — HIGHER OR LOWER (48 curated pairs using verified 2026-12-01 LB ratings!)
# Format: (id, leftFilmId, rightFilmId, theme)
# Note: Script strictly asserts rating(left) != rating(right) and saves real ratings.
# ==============================================================================
HIGHER_CURATED = [
    ("hl-nolan-1", "2010-2019/interstellar", "2010-2019/inception", "Christopher Nolan sci-fi"),
    ("hl-nolan-2", "watched/the-prestige-2006", "2020-2026/oppenheimer-2023", "Christopher Nolan epics"),
    ("hl-nolan-3", "watched/memento-2000", "2010-2019/dunkirk-2017", "Nolan structural puzzles"),
    ("hl-nolan-4", "2020-2026/tenet", "watched/insomnia-2002", "Nolan deep cuts"),
    ("hl-villeneuve-1", "2020-2026/dune-part-two", "2010-2019/blade-runner-2049", "Denis Villeneuve sci-fi"),
    ("hl-villeneuve-2", "2010-2019/prisoners", "2010-2019/arrival-2016", "Villeneuve 2010s"),
    ("hl-villeneuve-3", "2010-2019/sicario-2015", "2020-2026/dune-2021", "Villeneuve tension"),
    ("hl-chazelle-1", "2010-2019/whiplash-2014", "2010-2019/la-la-land", "Damien Chazelle"),
    ("hl-chazelle-2", "2020-2026/babylon-2022", "2010-2019/first-man", "Chazelle follow-ups"),
    ("hl-pta-1", "watched/there-will-be-blood-2007", "2010-2019/phantom-thread", "Paul Thomas Anderson"),
    ("hl-pta-2", "watched/magnolia-1999", "2010-2019/the-master-2012", "PTA epics"),
    ("hl-pta-3", "2020-2026/one-battle-after-another", "watched/punch-drunk-love-2002", "PTA across eras"),
    ("hl-fincher-1", "watched/se7en-1995", "watched/fight-club-1999", "1990s David Fincher"),
    ("hl-fincher-2", "2010-2019/gone-girl", "watched/zodiac-2007", "Fincher mysteries"),
    ("hl-fincher-3", "watched/zodiac-2007", "2010-2019/the-social-network", "Fincher modern classics"),
    ("hl-scorsese-1", "watched/goodfellas-1990", "watched/taxi-driver-1976", "Martin Scorsese canon"),
    ("hl-scorsese-2", "watched/the-departed-2006", "2010-2019/shutter-island", "Scorsese & DiCaprio"),
    ("hl-scorsese-3", "2020-2026/killers-of-the-flower-moon", "2010-2019/the-wolf-of-wall-street", "Late-period Scorsese"),
    ("hl-kubrick-1", "watched/barry-lyndon-1975", "watched/2001-a-space-odyssey-1968", "Stanley Kubrick"),
    ("hl-kubrick-2", "watched/2001-a-space-odyssey-1968", "watched/eyes-wide-shut-1999", "Kubrick worlds"),
    ("hl-before-1", "watched/before-sunset-2004", "watched/before-sunrise-1995", "The Before Trilogy"),
    ("hl-before-2", "watched/before-sunrise-1995", "2010-2019/before-midnight", "Linklater chapters"),
    ("hl-wkw", "watched/in-the-mood-for-love-2000", "watched/chungking-express-1994", "Wong Kar-wai"),
    ("hl-korea-1", "watched/parasite-2019", "2010-2019/the-handmaiden", "Korean masterpieces"),
    ("hl-korea-2", "2010-2019/burning-2018", "2020-2026/decision-to-leave", "Korean mysteries"),
    ("hl-spiderverse", "watched/spider-man-across-the-spider-verse-2023", "watched/spider-man-into-the-spider-verse-2018", "Spider-Verse showdown"),
    ("hl-pixar-1", "watched/ratatouille-2007", "watched/toy-story-1995", "Pixar classics"),
    ("hl-pixar-2", "2010-2019/coco-2017", "watched/soul-2020", "Pixar & music"),
    ("hl-anime", "2010-2019/your-name", "watched/suzume-2022", "Makoto Shinkai"),
    ("hl-trier", "2020-2026/sentimental-value-2025", "2010-2019/oslo-august-31st", "Joachim Trier"),
    ("hl-trier-2", "2010-2019/oslo-august-31st", "2020-2026/the-worst-person-in-the-world", "Oslo trilogy"),
    ("hl-kieslowski", "2010-2019/three-colours-red", "watched/three-colours-blue-1993", "Three Colours"),
    ("hl-melville", "watched/army-of-shadows-1969", "2010-2019/le-samourai", "Jean-Pierre Melville"),
    ("hl-tarkovsky", "watched/stalker-1979", "watched/solaris-1972", "Andrei Tarkovsky"),
    ("hl-lynch", "watched/mulholland-drive-2001", "watched/lost-highway-1997", "David Lynch"),
    ("hl-wes", "2010-2019/the-grand-budapest-hotel", "2020-2026/the-french-dispatch-of-the-liberty-kansas", "Wes Anderson"),
    ("hl-wes-2", "2020-2026/the-french-dispatch-of-the-liberty-kansas", "2020-2026/asteroid-city", "Late Wes Anderson"),
    ("hl-tarantino", "watched/inglourious-basterds-2009", "watched/pulp-fiction-1994", "Quentin Tarantino"),
    ("hl-2023-1", "watched/the-holdovers-2023", "2020-2026/past-lives", "2023 favourites"),
    ("hl-2023-2", "2020-2026/anatomy-of-a-fall", "2020-2026/poor-things-2023", "2023 awards race"),
    ("hl-grief", "2020-2026/aftersun", "2010-2019/manchester-by-the-sea", "Memory & grief"),
    ("hl-gotham", "2020-2026/the-batman", "2010-2019/the-dark-knight-rises", "Visions of Gotham"),
    ("hl-heroes", "watched/spider-man-2-2004", "watched/batman-begins-2005", "2000s superhero landmarks"),
    ("hl-avengers", "2010-2019/avengers-infinity-war", "2010-2019/avengers-endgame", "Avengers finale"),
    ("hl-crime90s", "watched/heat-1995", "watched/l-a-confidential-1997", "1990s Los Angeles crime"),
    ("hl-ripley-duel", "watched/purple-noon-1960", "watched/the-talented-mr-ripley-1999", "Two Mr. Ripleys"),
    ("hl-wright", "watched/pride-and-prejudice-2005", "watched/atonement-2007", "Joe Wright romances"),
    ("hl-loneliness", "2010-2019/her", "watched/lost-in-translation-2003", "Modern loneliness"),
    ("hl-anxiety", "2010-2019/nightcrawler", "2010-2019/uncut-gems", "Sleepless thrillers"),
    ("hl-sorkin", "2010-2019/moneyball", "2010-2019/steve-jobs", "Aaron Sorkin scripts"),
    ("hl-obsession", "2010-2019/black-swan", "watched/birdman-2014", "Artistic obsession"),
    ("hl-war", "2010-2019/1917", "2010-2019/dunkirk-2017", "Immersive war cinema"),
    ("hl-guadagnino", "watched/call-me-by-your-name-2017", "2020-2026/challengers", "Luca Guadagnino"),
    ("hl-2024-epics", "2020-2026/the-brutalist", "2020-2026/the-count-of-monte-cristo-2024", "2024 grand canvases"),
]

# ==============================================================================
# 06 — BLIND RANKING (20 curated 5-film themed sets — Unscored Social)
# Format: (id, title, subtitle, category, [film1, film2, film3, film4, film5])
# ==============================================================================
RANKING_CURATED = [
    ("rank-nolan", "Christopher Nolan", "Time, memory, and monumental architecture.", "Director Spotlight",
     ["watched/the-dark-knight-2008", "2010-2019/interstellar", "2010-2019/inception", "watched/the-prestige-2006", "2020-2026/oppenheimer-2023"]),
    ("rank-villeneuve", "Denis Villeneuve", "From quiet suburban dread to the sands of Arrakis.", "Director Spotlight",
     ["2020-2026/dune-part-two", "2010-2019/blade-runner-2049", "2010-2019/arrival-2016", "2010-2019/prisoners", "2010-2019/sicario-2015"]),
    ("rank-fincher", "David Fincher", "Obsession, precision, and cold-blooded craft.", "Director Spotlight",
     ["watched/se7en-1995", "watched/zodiac-2007", "2010-2019/the-social-network", "2010-2019/gone-girl", "watched/fight-club-1999"]),
    ("rank-pta", "Paul Thomas Anderson", "American titans, quiet tailors, and electric ensembles.", "Director Spotlight",
     ["watched/there-will-be-blood-2007", "2010-2019/phantom-thread", "2010-2019/the-master-2012", "watched/magnolia-1999", "watched/punch-drunk-love-2002"]),
    ("rank-scorsese", "Martin Scorsese", "Five decades of tempo, guilt, and cinema history.", "Director Spotlight",
     ["watched/goodfellas-1990", "watched/taxi-driver-1976", "watched/the-departed-2006", "2010-2019/the-wolf-of-wall-street", "2020-2026/killers-of-the-flower-moon"]),
    ("rank-2020s", "2020s Standouts", "Five defining films of the current decade.", "Decade Set",
     ["2020-2026/aftersun", "2020-2026/past-lives", "2020-2026/anatomy-of-a-fall", "2020-2026/the-banshees-of-inisherin", "2020-2026/the-worst-person-in-the-world"]),
    ("rank-2010s", "2010s Modern Classics", "A decade of unforgettable visual and emotional landmarks.", "Decade Set",
     ["2010-2019/whiplash-2014", "2010-2019/la-la-land", "watched/parasite-2019", "2010-2019/moonlight-2016", "2010-2019/the-grand-budapest-hotel"]),
    ("rank-1990s", "1990s Essentials", "Five pillars from cinema’s most electric decade.", "Decade Set",
     ["watched/pulp-fiction-1994", "watched/heat-1995", "watched/good-will-hunting-1997", "watched/before-sunrise-1995", "watched/the-shawshank-redemption-1994"]),
    ("rank-romance", "Love & Roads Not Taken", "Longing, timing, and the lives we almost lived.", "Thematic Set",
     ["watched/in-the-mood-for-love-2000", "watched/eternal-sunshine-of-the-spotless-mind-2004", "watched/portrait-of-a-lady-on-fire-2019", "watched/before-sunset-2004", "2010-2019/her"]),
    ("rank-obsession", "The Price of Obsession", "Artists pushed past the breaking point.", "Thematic Set",
     ["2010-2019/whiplash-2014", "2010-2019/black-swan", "2020-2026/tar-2022", "watched/birdman-2014", "2020-2026/the-brutalist"]),
    ("rank-neon", "Night Drives & Sleepless Cities", "After-hours glow, speed, and urban solitude.", "Thematic Set",
     ["2010-2019/drive-2011", "2010-2019/nightcrawler", "2010-2019/uncut-gems", "watched/chungking-express-1994", "watched/lost-in-translation-2003"]),
    ("rank-scifi", "Vast Worlds & Sci-Fi", "Cinema at cosmic scale and quiet wonder.", "Genre Set",
     ["watched/2001-a-space-odyssey-1968", "watched/blade-runner-1982", "watched/stalker-1979", "2010-2019/arrival-2016", "2020-2026/dune-2021"]),
    ("rank-asian", "East Asian Masterworks", "Precision, poetry, and razor-sharp tension.", "World Cinema",
     ["watched/parasite-2019", "2010-2019/the-handmaiden", "2020-2026/drive-my-car", "2010-2019/burning-2018", "2020-2026/decision-to-leave"]),
    ("rank-europe", "European Arthouse", "Intimate masterpieces across France, Poland, Italy, and Norway.", "World Cinema",
     ["2010-2019/three-colours-red", "2010-2019/le-samourai", "watched/la-chimera-2023" if False else "2020-2026/la-chimera", "2010-2019/oslo-august-31st", "watched/cold-war-2018"]),
    ("rank-animation", "Animation With Soul", "Five animated worlds that hit just as hard as live action.", "Genre Set",
     ["watched/spider-man-into-the-spider-verse-2018", "watched/ratatouille-2007", "2010-2019/your-name", "watched/millennium-actress-2001", "2010-2019/coco-2017"]),
    ("rank-period", "Period Elegance", "Candlelight, silk, wit, and sweeping romance.", "Thematic Set",
     ["watched/barry-lyndon-1975", "watched/amadeus-1984", "watched/pride-and-prejudice-2005", "watched/atonement-2007", "2010-2019/little-women-2019"]),
    ("rank-music", "Lives in Music", "Jazz, folk, opera, and Broadway ambition.", "Thematic Set",
     ["2010-2019/inside-llewyn-davis", "2010-2019/la-la-land", "2020-2026/tick-tick-boom-2021", "2020-2026/a-complete-unknown", "2020-2026/babylon-2022"]),
    ("rank-mindbend", "Labyrinths & Twists", "Films that rearrange themselves while you watch.", "Genre Set",
     ["watched/mulholland-drive-2001", "watched/memento-2000", "2010-2019/shutter-island", "watched/the-usual-suspects-1995", "watched/eyes-wide-shut-1999"]),
    ("rank-hero", "Superheroes & Myth", "Five comic-book milestones with real directorial bite.", "Genre Set",
     ["watched/the-dark-knight-2008", "2020-2026/the-batman", "watched/spider-man-2-2004", "2010-2019/avengers-infinity-war", "watched/spider-man-across-the-spider-verse-2023"]),
    ("rank-wildcard", "The Wildcard Five", "Five completely different wavelengths — rank without knowing what’s coming next.", "Unexpected Mix",
     ["watched/the-godfather-1972", "2020-2026/challengers", "watched/the-holdovers-2023", "watched/paris-texas-1984", "2020-2026/poor-things-2023"]),
]

# ==============================================================================
# 07 — ONE HAS TO GO (30 agonizing 3-film dilemmas — Unscored Social)
# Format: (id, category, prompt, [film1, film2, film3])
# ==============================================================================
SACRIFICE_CURATED = [
    ("sac-chazelle", "Director Dilemma", "Damien Chazelle’s musical & Hollywood triptych.", ["2010-2019/whiplash-2014", "2010-2019/la-la-land", "2020-2026/babylon-2022"]),
    ("sac-nolan", "Director Dilemma", "Three peaks of Christopher Nolan’s filmography.", ["watched/the-dark-knight-2008", "2010-2019/interstellar", "2010-2019/inception"]),
    ("sac-villeneuve", "Sci-Fi Triad", "Denis Villeneuve’s three modern sci-fi monuments.", ["2010-2019/arrival-2016", "2010-2019/blade-runner-2049", "2020-2026/dune-part-two"]),
    ("sac-fincher", "Director Dilemma", "David Fincher’s darkest obsessions.", ["watched/se7en-1995", "watched/zodiac-2007", "2010-2019/the-social-network"]),
    ("sac-pta", "Director Dilemma", "Three titans of Paul Thomas Anderson.", ["watched/there-will-be-blood-2007", "2010-2019/the-master-2012", "2010-2019/phantom-thread"]),
    ("sac-before", "Trilogy Dilemma", "Sacrifice one chapter of Jesse & Céline’s story.", ["watched/before-sunrise-1995", "watched/before-sunset-2004", "2010-2019/before-midnight"]),
    ("sac-scorsese", "Crime Canon", "Three landmarks of American crime cinema.", ["watched/the-godfather-1972", "watched/goodfellas-1990", "watched/taxi-driver-1976"]),
    ("sac-korea", "Korean Cinema", "Three dazzling South Korean masterworks.", ["watched/parasite-2019", "2010-2019/the-handmaiden", "2010-2019/burning-2018"]),
    ("sac-kubrick", "Director Dilemma", "Three utterly distinct Stanley Kubrick worlds.", ["watched/2001-a-space-odyssey-1968", "watched/barry-lyndon-1975", "watched/eyes-wide-shut-1999"]),
    ("sac-colours", "Trilogy Dilemma", "Krzysztof Kieślowski’s Three Colours trilogy.", ["watched/three-colours-blue-1993", "watched/three-colours-white-1994", "2010-2019/three-colours-red"]),
    ("sac-heartbreak", "Emotional Weight", "Three devastating portraits of love and memory.", ["2020-2026/aftersun", "2020-2026/past-lives", "2010-2019/manchester-by-the-sea"]),
    ("sac-longing", "Modern Romance", "Three timeless studies of longing and solitude.", ["watched/in-the-mood-for-love-2000", "watched/eternal-sunshine-of-the-spotless-mind-2004", "2010-2019/her"]),
    ("sac-2023", "Awards Season", "Three beloved 2023 festival & awards triumphs.", ["2020-2026/anatomy-of-a-fall", "watched/the-holdovers-2023", "2020-2026/poor-things-2023"]),
    ("sac-2024", "Grand Ambition", "Three towering contemporary epics.", ["2020-2026/oppenheimer-2023", "2020-2026/the-brutalist", "2020-2026/killers-of-the-flower-moon"]),
    ("sac-animation", "Animation Classics", "Three animated masterpieces across three styles.", ["watched/spider-man-into-the-spider-verse-2018", "watched/ratatouille-2007", "2010-2019/your-name"]),
    ("sac-thrillers", "Edge of Your Seat", "Three razor-sharp 2010s psychological thrillers.", ["2010-2019/prisoners", "2010-2019/gone-girl", "2010-2019/nightcrawler"]),
    ("sac-melville", "French Noir", "Jean-Pierre Melville’s immaculate noir triptych.", ["2010-2019/le-samourai", "watched/le-cercle-rouge-1970", "watched/army-of-shadows-1969"]),
    ("sac-trier", "Oslo & Beyond", "Three chapters of Joachim Trier’s cinema.", ["2010-2019/oslo-august-31st", "2020-2026/the-worst-person-in-the-world", "2020-2026/sentimental-value-2025"]),
    ("sac-wes", "Worlds by Design", "Three meticulously crafted Wes Anderson dioramas.", ["2010-2019/the-grand-budapest-hotel", "2020-2026/the-french-dispatch-of-the-liberty-kansas", "2020-2026/asteroid-city"]),
    ("sac-obsession", "Artistic Madness", "Three portraits of perfectionism devouring the artist.", ["2010-2019/black-swan", "watched/birdman-2014", "2020-2026/tar-2022"]),
    ("sac-heroes", "Masked Legends", "Three landmark superhero films.", ["watched/the-dark-knight-2008", "2020-2026/the-batman", "watched/spider-man-2-2004"]),
    ("sac-war", "War & Immersion", "Three visceral portraits of survival in war.", ["watched/saving-private-ryan-1998", "2010-2019/1917", "2010-2019/dunkirk-2017"]),
    ("sac-school", "Mentors & Youth", "Three deeply human stories of teachers and students.", ["watched/dead-poets-society-1989", "watched/good-will-hunting-1997", "watched/the-holdovers-2023"]),
    ("sac-period", "Literary Romance", "Three luminous literary period adaptations.", ["watched/pride-and-prejudice-2005", "watched/atonement-2007", "2010-2019/little-women-2019"]),
    ("sac-queer-cinema", "Tender Cinema", "Three luminous portraits of desire and identity.", ["2010-2019/moonlight-2016", "watched/portrait-of-a-lady-on-fire-2019", "watched/call-me-by-your-name-2017"]),
    ("sac-street", "Electric Crime", "Three kinetic, neon-drenched crime rides.", ["2010-2019/drive-2011", "2010-2019/uncut-gems", "watched/heat-1995"]),
    ("sac-dream", "Surreal Cinema", "Three hypnotic journeys into dream logic.", ["watched/mulholland-drive-2001", "watched/stalker-1979", "watched/lost-highway-1997"]),
    ("sac-wkw-jp", "Poetic Cinema", "Three quiet, unforgettable East Asian classics.", ["watched/chungking-express-1994", "2020-2026/drive-my-car", "2020-2026/decision-to-leave"]),
    ("sac-90s-icons", "1990s Titans", "Three untouchable 1990s crowd favourites.", ["watched/pulp-fiction-1994", "watched/fight-club-1999", "watched/the-shawshank-redemption-1994"]),
    ("sac-sorkin", "Fast Talkers", "Three electrifying scripts about ambition and genius.", ["2010-2019/the-social-network", "2010-2019/moneyball", "2010-2019/steve-jobs"]),
]


def slugify(value: str) -> str:
    text = unicodedata.normalize("NFD", str(value or "")).encode("ascii", "ignore").decode("ascii").lower()
    text = text.replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def compact_slug(value: str) -> str:
    text = unicodedata.normalize("NFD", str(value or "")).encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "", text)


def local_asset_exists(rel: str) -> bool:
    if not rel:
        return False
    if (SITE / rel).exists():
        return True
    if rel.startswith("assets/films/"):
        return (REPO / "2-Artwork" / "films" / pathlib.Path(rel).name).exists()
    return False


def curl_bytes(url: str, timeout: int = 16) -> bytes | None:
    if not url:
        return None
    for attempt in range(3):
        res = subprocess.run(
            [
                "curl",
                "-4",
                "-sS",
                "-L",
                "-f",
                "-m",
                str(timeout),
                "-A",
                "TSArchiveBot/1.0 (https://github.com/0lqc-go/the-ts-archive)",
                url,
            ],
            capture_output=True,
        )
        if res.returncode == 0 and res.stdout:
            return res.stdout
        time.sleep(0.4 * (attempt + 1))
    return None


def download_poster(film: dict) -> str:
    if film.get("poster") and local_asset_exists(film["poster"]):
        return film["poster"]
    slug = slugify(f"{film['title']}-{film['year']}")
    rel = f"assets/expansion/posters/{slug}.webp"
    out_file = SITE / rel
    if out_file.exists() and out_file.stat().st_size > 1500:
        return rel
    raw = curl_bytes(film.get("posterUrl", ""))
    if not raw:
        raise RuntimeError(f"Could not download poster for {film['id']}: {film.get('posterUrl')}")
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    im = ImageOps.fit(im, (260, 390), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    im.save(out_file, format="WEBP", quality=82, method=5)
    return rel


def fetch_wiki_portrait_url(actor_name: str) -> str | None:
    page = WIKI_TITLE_OVERRIDES.get(actor_name, actor_name)
    candidates = [page]
    if "(actor)" not in page:
        candidates.append(f"{actor_name} (actor)")
        candidates.append(f"{actor_name} (actress)")
    for cand in candidates:
        url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(cand.replace(" ", "_"))
        raw = curl_bytes(url, timeout=12)
        if not raw:
            continue
        try:
            j = json.loads(raw.decode("utf-8", "ignore"))
        except Exception:
            continue
        if j.get("type") == "disambiguation":
            continue
        thumb = (j.get("thumbnail") or {}).get("source") or (j.get("originalimage") or {}).get("source")
        if thumb:
            # Prefer a 400px thumb when Wikimedia thumb URL supports width scaling
            thumb = re.sub(r"/\d+px-", "/400px-", thumb)
            return thumb
    # Fallback: Wikipedia search API
    q = urllib.parse.quote(f"{actor_name} actor")
    s_raw = curl_bytes(f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={q}&srlimit=2&format=json", timeout=12)
    if s_raw:
        try:
            hits = json.loads(s_raw.decode("utf-8", "ignore")).get("query", {}).get("search", [])
            for h in hits:
                t = h.get("title")
                if not t:
                    continue
                url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(t.replace(" ", "_"))
                raw2 = curl_bytes(url, timeout=12)
                if not raw2:
                    continue
                j2 = json.loads(raw2.decode("utf-8", "ignore"))
                thumb = (j2.get("thumbnail") or {}).get("source") or (j2.get("originalimage") or {}).get("source")
                if thumb:
                    return re.sub(r"/\d+px-", "/400px-", thumb)
        except Exception:
            pass
    return None


def ensure_actor_portrait(actor_name: str) -> str:
    # 1. Reuse existing portrait in 1-Site/assets/people/ if available!
    cslug = compact_slug(actor_name)
    people_rel = f"assets/people/{cslug}.webp"
    if (SITE / people_rel).exists():
        return people_rel
    # 2. Check cached local expansion portrait
    slug = slugify(actor_name)
    rel = f"assets/expansion/cast/{slug}.webp"
    out_file = SITE / rel
    if out_file.exists() and out_file.stat().st_size > 1500:
        return rel
    # 3. Fetch verified Wikimedia Commons portrait via Wikipedia REST API
    img_url = fetch_wiki_portrait_url(actor_name)
    if not img_url:
        raise RuntimeError(f"No Wikipedia portrait URL found for actor: {actor_name}")
    raw = curl_bytes(img_url, timeout=18)
    if not raw:
        raw = curl_bytes(re.sub(r"/400px-", "/330px-", img_url), timeout=18)
    if not raw:
        # Fallback: fetch exact originalimage URL without thumb scaling
        page = WIKI_TITLE_OVERRIDES.get(actor_name, actor_name)
        meta_raw = curl_bytes("https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(page.replace(" ", "_")), timeout=12)
        if meta_raw:
            j = json.loads(meta_raw.decode("utf-8", "ignore"))
            for cand_u in [(j.get("thumbnail") or {}).get("source"), (j.get("originalimage") or {}).get("source")]:
                if cand_u:
                    raw = curl_bytes(cand_u, timeout=18)
                    if raw:
                        break
    if not raw:
        raise RuntimeError(f"Failed downloading portrait image for {actor_name}: {img_url}")
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    # Center slightly toward upper-middle (0.5, 0.22) so faces are never cropped
    im = ImageOps.fit(im, (260, 325), method=Image.Resampling.LANCZOS, centering=(0.5, 0.22))
    im.save(out_file, format="WEBP", quality=84, method=5)
    return rel


def main() -> None:
    pool_doc = json.loads(POOL_CACHE.read_text(encoding="utf-8"))
    collected_at = pool_doc["collectedAt"]
    active_films = [f for f in pool_doc["films"] if not f.get("excluded")]
    by_id = {f["id"]: f for f in active_films}

    # Build normalized actor-set per film across the ENTIRE 286-film combined pool!
    def norm_actor(n: str) -> str:
        return re.sub(r"[^a-z0-9]+", "", unicodedata.normalize("NFD", n).encode("ascii", "ignore").decode("ascii").lower())

    film_actor_sets = {
        fid: {norm_actor(c["name"]) for c in (f.get("cast") or [])}
        for fid, f in by_id.items()
    }
    film_actor_meta = {
        fid: {norm_actor(c["name"]): c for c in (f.get("cast") or [])}
        for fid, f in by_id.items()
    }

    referenced_film_ids = set()
    needed_actors = set()

    # 1. Validate CAST_CURATED strictly!
    cast_entries = []
    for qid, fid, actors, distractors, connection in CAST_CURATED:
        assert fid in by_id, f"CAST target not in approved pool: {fid}"
        assert len(actors) == 3 and len(set(actors)) == 3, f"CAST needs 3 distinct actors: {qid}"
        assert len(distractors) == 2 and fid not in distractors and len(set(distractors)) == 2, f"CAST distractors invalid: {qid}"
        for d in distractors:
            assert d in by_id, f"CAST distractor not in approved pool: {d}"
        norm_trio = [norm_actor(a) for a in actors]
        for a, na in zip(actors, norm_trio):
            assert na in film_actor_sets[fid], f"Actor '{a}' NOT verified in cast of {fid}!"
        # Uniqueness check across ENTIRE 286-film combined pool!
        matching_films = [other_id for other_id, aset in film_actor_sets.items() if all(na in aset for na in norm_trio)]
        assert matching_films == [fid], f"CAST trio {actors} matches multiple films in pool: {matching_films}!"
        referenced_film_ids.add(fid)
        referenced_film_ids.update(distractors)
        needed_actors.update(actors)
        cast_entries.append({
            "id": qid,
            "filmId": fid,
            "actors": [
                {
                    "name": a,
                    "role": film_actor_meta[fid][norm_actor(a)].get("role", ""),
                }
                for a in actors
            ],
            "distractors": list(distractors),
            "connection": connection,
        })
    print(f"Verified {len(cast_entries)} Guess the Cast puzzles (100% cast-verified & unique across all {len(by_id)} films).")

    # 2. Validate BADLY_CURATED
    badly_entries = []
    for qid, fid, text, distractors, tag in BADLY_CURATED:
        assert fid in by_id, f"BADLY target not in pool: {fid}"
        assert len(distractors) == 2 and fid not in distractors and len(set(distractors)) == 2
        for d in distractors:
            assert d in by_id, f"BADLY distractor not in pool: {d}"
        referenced_film_ids.add(fid)
        referenced_film_ids.update(distractors)
        badly_entries.append({
            "id": qid,
            "filmId": fid,
            "clue": text,
            "tag": tag,
            "distractors": list(distractors),
        })
    print(f"Verified {len(badly_entries)} Badly Explained puzzles.")

    # 3. Validate REVIEWS_CURATED
    review_entries = []
    for qid, fid, text, tone, stars, distractors, context in REVIEWS_CURATED:
        assert fid in by_id, f"REVIEW target not in pool: {fid}"
        assert len(distractors) == 2 and fid not in distractors and len(set(distractors)) == 2
        for d in distractors:
            assert d in by_id, f"REVIEW distractor not in pool: {d}"
        referenced_film_ids.add(fid)
        referenced_film_ids.update(distractors)
        review_entries.append({
            "id": qid,
            "filmId": fid,
            "review": text,
            "tone": tone,
            "stars": stars,
            "sourceType": "editorial",
            "attribution": "Editorial review clue · The T.S. Archive",
            "context": context,
            "distractors": list(distractors),
        })
    print(f"Verified {len(review_entries)} Guess the Review puzzles.")

    # 4. Validate HIGHER_CURATED against verified real Letterboxd ratings!
    higher_entries = []
    for qid, left_id, right_id, theme in HIGHER_CURATED:
        assert left_id in by_id and right_id in by_id, f"HIGHER film missing: {left_id}, {right_id}"
        assert left_id != right_id
        r_left = by_id[left_id].get("rating")
        r_right = by_id[right_id].get("rating")
        assert r_left is not None and r_right is not None, f"Missing verified LB rating on {qid}"
        assert f"{r_left:.2f}" != f"{r_right:.2f}", f"Identical displayed LB rating on {qid}: {left_id} ({r_left}) vs {right_id} ({r_right})"
        referenced_film_ids.add(left_id)
        referenced_film_ids.add(right_id)
        higher_entries.append({
            "id": qid,
            "leftId": left_id,
            "rightId": right_id,
            "theme": theme,
            "collectedAt": collected_at,
        })
    print(f"Verified {len(higher_entries)} Higher or Lower pairs (all distinct real LB ratings, snapshot {collected_at}).")

    # 5. Validate RANKING_CURATED
    ranking_entries = []
    for sid, title, subtitle, category, fids in RANKING_CURATED:
        assert len(fids) == 5 and len(set(fids)) == 5, f"RANKING needs 5 unique films: {sid}"
        for fid in fids:
            assert fid in by_id, f"RANKING film not in pool: {fid}"
        referenced_film_ids.update(fids)
        ranking_entries.append({
            "id": sid,
            "title": title,
            "subtitle": subtitle,
            "category": category,
            "films": list(fids),
        })
    print(f"Verified {len(ranking_entries)} Blind Ranking sets.")

    # 6. Validate SACRIFICE_CURATED
    sacrifice_entries = []
    for sid, category, prompt, fids in SACRIFICE_CURATED:
        assert len(fids) == 3 and len(set(fids)) == 3, f"SACRIFICE needs 3 unique films: {sid}"
        for fid in fids:
            assert fid in by_id, f"SACRIFICE film not in pool: {fid}"
        referenced_film_ids.update(fids)
        sacrifice_entries.append({
            "id": sid,
            "category": category,
            "prompt": prompt,
            "films": list(fids),
        })
    print(f"Verified {len(sacrifice_entries)} One Has to Go dilemmas.")
    print(f"Total unique approved films referenced across all 6 games: {len(referenced_film_ids)} | Total unique actors: {len(needed_actors)}")

    # 7. Download & optimize missing posters concurrently
    poster_map = {}
    need_posters = [by_id[fid] for fid in sorted(referenced_film_ids)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(download_poster, f): f["id"] for f in need_posters}
        for fut in concurrent.futures.as_completed(futs):
            fid = futs[fut]
            poster_map[fid] = fut.result()
    print(f"All {len(poster_map)} local film posters ready!")

    # 8. Download & optimize actor portraits concurrently (reusing assets/people/*.webp where present)
    portrait_map = {}
    failed_actors = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(ensure_actor_portrait, name): name for name in sorted(needed_actors)}
        for fut in concurrent.futures.as_completed(futs):
            name = futs[fut]
            try:
                portrait_map[name] = fut.result()
            except Exception as err:
                failed_actors.append((name, str(err)))
    if failed_actors:
        print("FAILED ACTORS:", failed_actors)
        raise SystemExit(1)
    print(f"All {len(portrait_map)} local actor portraits ready!")

    # Attach verified portrait paths to cast_entries
    for entry in cast_entries:
        for actor in entry["actors"]:
            actor["portrait"] = portrait_map[actor["name"]]

    # 9. Write 1-Site/content/expansion-pool.json
    pool_films_out = []
    for fid in sorted(referenced_film_ids):
        f = by_id[fid]
        ed, slug = (f["archiveKey"].split("/", 1) if f.get("archiveKey") else ("", f["slug"]))
        href = (
            f"awards.html?edition={urllib.parse.quote(ed)}&film={urllib.parse.quote(slug)}"
            if f.get("inArchive")
            else f.get("letterboxdUrl", "")
        )
        pool_films_out.append({
            "id": fid,
            "slug": f["slug"],
            "title": f["title"],
            "year": f["year"],
            "inArchive": bool(f.get("inArchive")),
            "archiveKey": f.get("archiveKey", ""),
            "inWatched": bool(f.get("inWatched")),
            "poster": poster_map[fid],
            "directors": (f.get("directors") or [])[:2],
            "genres": (f.get("genres") or [])[:3],
            "rating": round(float(f["rating"]), 2) if f.get("rating") is not None else None,
            "ratingCount": f.get("ratingCount"),
            "collectedAt": collected_at,
            "letterboxdUrl": f.get("letterboxdUrl", ""),
            "href": href,
        })

    POOL_JSON_OUT.write_text(
        json.dumps(
            {
                "version": 1,
                "source": "T.S. Archive database + watched.csv Letterboxd export",
                "collectedAt": collected_at,
                "count": len(pool_films_out),
                "films": pool_films_out,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    # 10. Write 1-Site/screening-expansion-bank.js
    bank_payload = {
        "COLLECTED_AT": collected_at,
        "CAST": cast_entries,
        "BADLY": badly_entries,
        "REVIEWS": review_entries,
        "HIGHER": higher_entries,
        "RANKINGS": ranking_entries,
        "SACRIFICES": sacrifice_entries,
    }
    js = (
        "/* Curated Cinema Lab Expansion banks (Guess the Cast, Badly Explained,\n"
        "   Guess the Review, Higher or Lower, Blind Ranking, One Has to Go).\n"
        "   Every film is sourced exclusively from T.S. Archive ∪ watched.csv.\n"
        "   All cast credits and Letterboxd ratings were verified programmatically on "
        + collected_at
        + ". */\n"
        "(() => {\n"
        "  'use strict';\n"
        "  const BANK = "
        + json.dumps(bank_payload, ensure_ascii=False, indent=2)
        + ";\n"
        "  if (typeof module !== 'undefined' && module.exports) module.exports = BANK;\n"
        "  else window.ArchiveExpansionBank = BANK;\n"
        "})();\n"
    )
    BANK_JS_OUT.write_text(js, encoding="utf-8")
    print(f"Wrote {POOL_JSON_OUT} ({len(pool_films_out)} films) and {BANK_JS_OUT}.")


if __name__ == "__main__":
    main()
