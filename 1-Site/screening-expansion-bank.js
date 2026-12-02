/* Curated Cinema Lab Expansion banks (Guess the Cast, Badly Explained,
   Guess the Review, Higher or Lower, Blind Ranking, One Has to Go).
   Every film is sourced exclusively from T.S. Archive ∪ watched.csv.
   All cast credits and Letterboxd ratings were verified programmatically on 2026-12-01. */
(() => {
  'use strict';
  const BANK = {
  "COLLECTED_AT": "2026-12-01",
  "CAST": [
    {
      "id": "cast-prisoners",
      "filmId": "2010-2019/prisoners",
      "actors": [
        {
          "name": "Paul Dano",
          "role": "Alex Jones",
          "portrait": "assets/expansion/cast/paul-dano.webp"
        },
        {
          "name": "Viola Davis",
          "role": "Nancy Birch",
          "portrait": "assets/expansion/cast/viola-davis.webp"
        },
        {
          "name": "Terrence Howard",
          "role": "Franklin Birch",
          "portrait": "assets/expansion/cast/terrence-howard.webp"
        }
      ],
      "distractors": [
        "2010-2019/nightcrawler",
        "watched/zodiac-2007"
      ],
      "connection": "Modern crime thrillers",
      "castTier": "leading"
    },
    {
      "id": "cast-sicario",
      "filmId": "2010-2019/sicario-2015",
      "actors": [
        {
          "name": "Benicio del Toro",
          "role": "Alejandro Gillick",
          "portrait": "assets/expansion/cast/benicio-del-toro.webp"
        },
        {
          "name": "Jon Bernthal",
          "role": "Ted",
          "portrait": "assets/expansion/cast/jon-bernthal.webp"
        },
        {
          "name": "Daniel Kaluuya",
          "role": "Reggie Wayne",
          "portrait": "assets/expansion/cast/daniel-kaluuya.webp"
        }
      ],
      "distractors": [
        "watched/wind-river-2017",
        "2010-2019/prisoners"
      ],
      "connection": "Taylor Sheridan & Denis Villeneuve thrillers",
      "castTier": "leading"
    },
    {
      "id": "cast-prestige",
      "filmId": "watched/the-prestige-2006",
      "actors": [
        {
          "name": "David Bowie",
          "role": "Tesla",
          "portrait": "assets/expansion/cast/david-bowie.webp"
        },
        {
          "name": "Rebecca Hall",
          "role": "Sarah",
          "portrait": "assets/expansion/cast/rebecca-hall.webp"
        },
        {
          "name": "Andy Serkis",
          "role": "Alley",
          "portrait": "assets/expansion/cast/andy-serkis.webp"
        }
      ],
      "distractors": [
        "2010-2019/inception",
        "watched/memento-2000"
      ],
      "connection": "Christopher Nolan mysteries",
      "castTier": "supporting"
    },
    {
      "id": "cast-oppenheimer",
      "filmId": "2020-2026/oppenheimer-2023",
      "actors": [
        {
          "name": "Josh Hartnett",
          "role": "Ernest Lawrence",
          "portrait": "assets/expansion/cast/josh-hartnett.webp"
        },
        {
          "name": "Rami Malek",
          "role": "David Hill",
          "portrait": "assets/expansion/cast/rami-malek.webp"
        },
        {
          "name": "Benny Safdie",
          "role": "Edward Teller",
          "portrait": "assets/expansion/cast/benny-safdie.webp"
        }
      ],
      "distractors": [
        "2010-2019/dunkirk-2017",
        "2010-2019/interstellar"
      ],
      "connection": "Christopher Nolan ensembles",
      "castTier": "supporting"
    },
    {
      "id": "cast-dune",
      "filmId": "2020-2026/dune-2021",
      "actors": [
        {
          "name": "Oscar Isaac",
          "role": "Duke Leto Atreides",
          "portrait": "assets/people/oscarisaac.webp"
        },
        {
          "name": "Jason Momoa",
          "role": "Duncan Idaho",
          "portrait": "assets/expansion/cast/jason-momoa.webp"
        },
        {
          "name": "Stellan Skarsgård",
          "role": "Baron Vladimir Harkonnen",
          "portrait": "assets/expansion/cast/stellan-skarsgard.webp"
        }
      ],
      "distractors": [
        "2010-2019/blade-runner-2049",
        "2010-2019/arrival-2016"
      ],
      "connection": "Denis Villeneuve sci-fi",
      "castTier": "leading"
    },
    {
      "id": "cast-zodiac",
      "filmId": "watched/zodiac-2007",
      "actors": [
        {
          "name": "Anthony Edwards",
          "role": "William Armstrong",
          "portrait": "assets/expansion/cast/anthony-edwards.webp"
        },
        {
          "name": "Chloë Sevigny",
          "role": "Melanie",
          "portrait": "assets/expansion/cast/chloe-sevigny.webp"
        },
        {
          "name": "Brian Cox",
          "role": "Melvin Belli",
          "portrait": "assets/expansion/cast/brian-cox.webp"
        }
      ],
      "distractors": [
        "watched/se7en-1995",
        "2010-2019/gone-girl"
      ],
      "connection": "David Fincher investigations",
      "castTier": "supporting"
    },
    {
      "id": "cast-social-network",
      "filmId": "2010-2019/the-social-network",
      "actors": [
        {
          "name": "Rooney Mara",
          "role": "Erica Albright",
          "portrait": "assets/expansion/cast/rooney-mara.webp"
        },
        {
          "name": "Rashida Jones",
          "role": "Marylin Delpy",
          "portrait": "assets/expansion/cast/rashida-jones.webp"
        },
        {
          "name": "Max Minghella",
          "role": "Divya Narendra",
          "portrait": "assets/expansion/cast/max-minghella.webp"
        }
      ],
      "distractors": [
        "2010-2019/steve-jobs",
        "2010-2019/moneyball"
      ],
      "connection": "Aaron Sorkin screenplays",
      "castTier": "mixed"
    },
    {
      "id": "cast-arrival",
      "filmId": "2010-2019/arrival-2016",
      "actors": [
        {
          "name": "Forest Whitaker",
          "role": "Colonel Weber",
          "portrait": "assets/expansion/cast/forest-whitaker.webp"
        },
        {
          "name": "Michael Stuhlbarg",
          "role": "Agent Halpern",
          "portrait": "assets/expansion/cast/michael-stuhlbarg.webp"
        },
        {
          "name": "Jeremy Renner",
          "role": "Ian Donnelly",
          "portrait": "assets/expansion/cast/jeremy-renner.webp"
        }
      ],
      "distractors": [
        "2010-2019/interstellar",
        "2010-2019/first-man"
      ],
      "connection": "2010s cerebral sci-fi",
      "castTier": "leading"
    },
    {
      "id": "cast-la-confidential",
      "filmId": "watched/l-a-confidential-1997",
      "actors": [
        {
          "name": "Guy Pearce",
          "role": "Edmund 'Ed' Exley",
          "portrait": "assets/expansion/cast/guy-pearce.webp"
        },
        {
          "name": "James Cromwell",
          "role": "Dudley Smith",
          "portrait": "assets/expansion/cast/james-cromwell.webp"
        },
        {
          "name": "Danny DeVito",
          "role": "Sid Hudgens",
          "portrait": "assets/expansion/cast/danny-devito.webp"
        }
      ],
      "distractors": [
        "watched/heat-1995",
        "watched/the-usual-suspects-1995"
      ],
      "connection": "1990s Los Angeles crime",
      "castTier": "leading"
    },
    {
      "id": "cast-departed",
      "filmId": "watched/the-departed-2006",
      "actors": [
        {
          "name": "Martin Sheen",
          "role": "Queenan",
          "portrait": "assets/expansion/cast/martin-sheen.webp"
        },
        {
          "name": "Vera Farmiga",
          "role": "Madolyn",
          "portrait": "assets/expansion/cast/vera-farmiga.webp"
        },
        {
          "name": "Alec Baldwin",
          "role": "Ellerby",
          "portrait": "assets/expansion/cast/alec-baldwin.webp"
        }
      ],
      "distractors": [
        "2010-2019/shutter-island",
        "watched/goodfellas-1990"
      ],
      "connection": "Martin Scorsese crime dramas",
      "castTier": "mixed"
    },
    {
      "id": "cast-inception",
      "filmId": "2010-2019/inception",
      "actors": [
        {
          "name": "Ken Watanabe",
          "role": "Saito",
          "portrait": "assets/expansion/cast/ken-watanabe.webp"
        },
        {
          "name": "Tom Berenger",
          "role": "Peter Browning",
          "portrait": "assets/expansion/cast/tom-berenger.webp"
        },
        {
          "name": "Pete Postlethwaite",
          "role": "Maurice Fischer",
          "portrait": "assets/expansion/cast/pete-postlethwaite.webp"
        }
      ],
      "distractors": [
        "2020-2026/tenet",
        "watched/the-prestige-2006"
      ],
      "connection": "Christopher Nolan puzzle films",
      "castTier": "supporting"
    },
    {
      "id": "cast-babylon",
      "filmId": "2020-2026/babylon-2022",
      "actors": [
        {
          "name": "Diego Calva",
          "role": "Manny Torres",
          "portrait": "assets/expansion/cast/diego-calva.webp"
        },
        {
          "name": "Jovan Adepo",
          "role": "Sidney Palmer",
          "portrait": "assets/expansion/cast/jovan-adepo.webp"
        },
        {
          "name": "Jean Smart",
          "role": "Elinor St. John",
          "portrait": "assets/expansion/cast/jean-smart.webp"
        }
      ],
      "distractors": [
        "2010-2019/la-la-land",
        "2010-2019/the-wolf-of-wall-street"
      ],
      "connection": "Maximalist rise-and-fall epics",
      "castTier": "leading"
    },
    {
      "id": "cast-kotfm",
      "filmId": "2020-2026/killers-of-the-flower-moon",
      "actors": [
        {
          "name": "John Lithgow",
          "role": "Prosecutor Peter Leaward",
          "portrait": "assets/expansion/cast/john-lithgow.webp"
        },
        {
          "name": "Brendan Fraser",
          "role": "W.S. Hamilton",
          "portrait": "assets/expansion/cast/brendan-fraser.webp"
        },
        {
          "name": "Jesse Plemons",
          "role": "Tom White",
          "portrait": "assets/expansion/cast/jesse-plemons.webp"
        }
      ],
      "distractors": [
        "watched/there-will-be-blood-2007",
        "2020-2026/the-power-of-the-dog"
      ],
      "connection": "American frontier tragedies",
      "castTier": "mixed"
    },
    {
      "id": "cast-budapest",
      "filmId": "2010-2019/the-grand-budapest-hotel",
      "actors": [
        {
          "name": "F. Murray Abraham",
          "role": "Mr. Moustafa",
          "portrait": "assets/expansion/cast/f-murray-abraham.webp"
        },
        {
          "name": "Jeff Goldblum",
          "role": "Deputy Kovacs",
          "portrait": "assets/expansion/cast/jeff-goldblum.webp"
        },
        {
          "name": "Saoirse Ronan",
          "role": "Agatha",
          "portrait": "assets/expansion/cast/saoirse-ronan.webp"
        }
      ],
      "distractors": [
        "2020-2026/the-french-dispatch-of-the-liberty-kansas",
        "2020-2026/asteroid-city"
      ],
      "connection": "Wes Anderson ensembles",
      "castTier": "mixed"
    },
    {
      "id": "cast-mulholland",
      "filmId": "watched/mulholland-drive-2001",
      "actors": [
        {
          "name": "Laura Harring",
          "role": "Rita / Camilla Rhodes",
          "portrait": "assets/expansion/cast/laura-harring.webp"
        },
        {
          "name": "Justin Theroux",
          "role": "Adam",
          "portrait": "assets/expansion/cast/justin-theroux.webp"
        },
        {
          "name": "Robert Forster",
          "role": "Detective McKnight",
          "portrait": "assets/expansion/cast/robert-forster.webp"
        }
      ],
      "distractors": [
        "watched/lost-highway-1997",
        "watched/eyes-wide-shut-1999"
      ],
      "connection": "Nocturnal psychological labyrinths",
      "castTier": "leading"
    },
    {
      "id": "cast-atonement",
      "filmId": "watched/atonement-2007",
      "actors": [
        {
          "name": "Vanessa Redgrave",
          "role": "Briony Tallis (Age 77)",
          "portrait": "assets/expansion/cast/vanessa-redgrave.webp"
        },
        {
          "name": "Juno Temple",
          "role": "Lola Quincey",
          "portrait": "assets/expansion/cast/juno-temple.webp"
        },
        {
          "name": "Benedict Cumberbatch",
          "role": "Paul Marshall",
          "portrait": "assets/expansion/cast/benedict-cumberbatch.webp"
        }
      ],
      "distractors": [
        "watched/pride-and-prejudice-2005",
        "2010-2019/anna-karenina-2012"
      ],
      "connection": "Joe Wright period dramas",
      "castTier": "supporting"
    },
    {
      "id": "cast-master",
      "filmId": "2010-2019/the-master-2012",
      "actors": [
        {
          "name": "Rami Malek",
          "role": "Clark",
          "portrait": "assets/expansion/cast/rami-malek.webp"
        },
        {
          "name": "Laura Dern",
          "role": "Helen Sullivan",
          "portrait": "assets/expansion/cast/laura-dern.webp"
        },
        {
          "name": "Jesse Plemons",
          "role": "Val Dodd",
          "portrait": "assets/expansion/cast/jesse-plemons.webp"
        }
      ],
      "distractors": [
        "2010-2019/phantom-thread",
        "watched/there-will-be-blood-2007"
      ],
      "connection": "Paul Thomas Anderson studies",
      "castTier": "supporting"
    },
    {
      "id": "cast-little-women",
      "filmId": "2010-2019/little-women-2019",
      "actors": [
        {
          "name": "Bob Odenkirk",
          "role": "Father March",
          "portrait": "assets/expansion/cast/bob-odenkirk.webp"
        },
        {
          "name": "Tracy Letts",
          "role": "Mr. Dashwood",
          "portrait": "assets/expansion/cast/tracy-letts.webp"
        },
        {
          "name": "Chris Cooper",
          "role": "Mr. Laurence",
          "portrait": "assets/expansion/cast/chris-cooper.webp"
        }
      ],
      "distractors": [
        "watched/pride-and-prejudice-2005",
        "watched/atonement-2007"
      ],
      "connection": "Literary period ensembles",
      "castTier": "supporting"
    },
    {
      "id": "cast-nightcrawler",
      "filmId": "2010-2019/nightcrawler",
      "actors": [
        {
          "name": "Riz Ahmed",
          "role": "Rick",
          "portrait": "assets/expansion/cast/riz-ahmed.webp"
        },
        {
          "name": "Rene Russo",
          "role": "Nina Romina",
          "portrait": "assets/expansion/cast/rene-russo.webp"
        },
        {
          "name": "Bill Paxton",
          "role": "Joe Loder",
          "portrait": "assets/expansion/cast/bill-paxton.webp"
        }
      ],
      "distractors": [
        "2010-2019/drive-2011",
        "2010-2019/nocturnal-animals"
      ],
      "connection": "Jake Gyllenhaal & LA neo-noir",
      "castTier": "leading"
    },
    {
      "id": "cast-drive",
      "filmId": "2010-2019/drive-2011",
      "actors": [
        {
          "name": "Bryan Cranston",
          "role": "Shannon",
          "portrait": "assets/expansion/cast/bryan-cranston.webp"
        },
        {
          "name": "Albert Brooks",
          "role": "Bernie Rose",
          "portrait": "assets/expansion/cast/albert-brooks.webp"
        },
        {
          "name": "Christina Hendricks",
          "role": "Blanche",
          "portrait": "assets/expansion/cast/christina-hendricks.webp"
        }
      ],
      "distractors": [
        "watched/baby-driver-2017",
        "2010-2019/nightcrawler"
      ],
      "connection": "Neon-lit getaway thrillers",
      "castTier": "mixed"
    },
    {
      "id": "cast-manchester",
      "filmId": "2010-2019/manchester-by-the-sea",
      "actors": [
        {
          "name": "Kyle Chandler",
          "role": "Joe Chandler",
          "portrait": "assets/expansion/cast/kyle-chandler.webp"
        },
        {
          "name": "Gretchen Mol",
          "role": "Elise Henderson",
          "portrait": "assets/expansion/cast/gretchen-mol.webp"
        },
        {
          "name": "Matthew Broderick",
          "role": "Jeffrey Garner",
          "portrait": "assets/expansion/cast/matthew-broderick.webp"
        }
      ],
      "distractors": [
        "watched/the-holdovers-2023",
        "watched/good-will-hunting-1997"
      ],
      "connection": "New England winter dramas",
      "castTier": "mixed"
    },
    {
      "id": "cast-eyes-wide-shut",
      "filmId": "watched/eyes-wide-shut-1999",
      "actors": [
        {
          "name": "Sydney Pollack",
          "role": "Victor Ziegler",
          "portrait": "assets/expansion/cast/sydney-pollack.webp"
        },
        {
          "name": "Todd Field",
          "role": "Nick Nightingale",
          "portrait": "assets/expansion/cast/todd-field.webp"
        },
        {
          "name": "Alan Cumming",
          "role": "Desk Clerk",
          "portrait": "assets/expansion/cast/alan-cumming.webp"
        }
      ],
      "distractors": [
        "watched/mulholland-drive-2001",
        "watched/american-beauty-1999"
      ],
      "connection": "1999 psychological classics",
      "castTier": "supporting"
    },
    {
      "id": "cast-ripley",
      "filmId": "watched/the-talented-mr-ripley-1999",
      "actors": [
        {
          "name": "Cate Blanchett",
          "role": "Meredith Logue",
          "portrait": "assets/people/cateblanchett.webp"
        },
        {
          "name": "Philip Seymour Hoffman",
          "role": "Freddie Miles",
          "portrait": "assets/expansion/cast/philip-seymour-hoffman.webp"
        },
        {
          "name": "Jack Davenport",
          "role": "Peter Smith-Kingsley",
          "portrait": "assets/expansion/cast/jack-davenport.webp"
        }
      ],
      "distractors": [
        "watched/saltburn-2023",
        "watched/catch-me-if-you-can-2002"
      ],
      "connection": "Deception & borrowed identities",
      "castTier": "mixed"
    },
    {
      "id": "cast-goodfellas",
      "filmId": "watched/goodfellas-1990",
      "actors": [
        {
          "name": "Lorraine Bracco",
          "role": "Karen Hill",
          "portrait": "assets/expansion/cast/lorraine-bracco.webp"
        },
        {
          "name": "Paul Sorvino",
          "role": "Paul Cicero",
          "portrait": "assets/expansion/cast/paul-sorvino.webp"
        },
        {
          "name": "Frank Vincent",
          "role": "Billy Batts",
          "portrait": "assets/expansion/cast/frank-vincent.webp"
        }
      ],
      "distractors": [
        "watched/the-godfather-1972",
        "watched/the-departed-2006"
      ],
      "connection": "Classic mob chronicles",
      "castTier": "leading"
    },
    {
      "id": "cast-heat",
      "filmId": "watched/heat-1995",
      "actors": [
        {
          "name": "Jon Voight",
          "role": "Nate",
          "portrait": "assets/expansion/cast/jon-voight.webp"
        },
        {
          "name": "Tom Sizemore",
          "role": "Michael Cheritto",
          "portrait": "assets/expansion/cast/tom-sizemore.webp"
        },
        {
          "name": "Ashley Judd",
          "role": "Charlene Shiherlis",
          "portrait": "assets/expansion/cast/ashley-judd.webp"
        }
      ],
      "distractors": [
        "watched/l-a-confidential-1997",
        "watched/se7en-1995"
      ],
      "connection": "1995 crime landmarks",
      "castTier": "mixed"
    },
    {
      "id": "cast-big-short",
      "filmId": "watched/the-big-short-2015",
      "actors": [
        {
          "name": "Marisa Tomei",
          "role": "Cynthia Baum",
          "portrait": "assets/expansion/cast/marisa-tomei.webp"
        },
        {
          "name": "Jeremy Strong",
          "role": "Vinny Daniel",
          "portrait": "assets/expansion/cast/jeremy-strong.webp"
        },
        {
          "name": "Melissa Leo",
          "role": "Georgia Hale",
          "portrait": "assets/expansion/cast/melissa-leo.webp"
        }
      ],
      "distractors": [
        "2010-2019/moneyball",
        "2010-2019/the-wolf-of-wall-street"
      ],
      "connection": "2010s finance & systems dramas",
      "castTier": "supporting"
    },
    {
      "id": "cast-moneyball",
      "filmId": "2010-2019/moneyball",
      "actors": [
        {
          "name": "Philip Seymour Hoffman",
          "role": "Art Howe",
          "portrait": "assets/expansion/cast/philip-seymour-hoffman.webp"
        },
        {
          "name": "Robin Wright",
          "role": "Sharon",
          "portrait": "assets/expansion/cast/robin-wright.webp"
        },
        {
          "name": "Chris Pratt",
          "role": "Scott Hatteberg",
          "portrait": "assets/expansion/cast/chris-pratt.webp"
        }
      ],
      "distractors": [
        "2010-2019/the-social-network",
        "watched/the-big-short-2015"
      ],
      "connection": "Michael Lewis & Aaron Sorkin adaptations",
      "castTier": "mixed"
    },
    {
      "id": "cast-interstellar",
      "filmId": "2010-2019/interstellar",
      "actors": [
        {
          "name": "Casey Affleck",
          "role": "Tom",
          "portrait": "assets/expansion/cast/casey-affleck.webp"
        },
        {
          "name": "John Lithgow",
          "role": "Donald",
          "portrait": "assets/expansion/cast/john-lithgow.webp"
        },
        {
          "name": "Ellen Burstyn",
          "role": "Murph (older)",
          "portrait": "assets/expansion/cast/ellen-burstyn.webp"
        }
      ],
      "distractors": [
        "2010-2019/arrival-2016",
        "2010-2019/first-man"
      ],
      "connection": "Space & time odysseys",
      "castTier": "supporting"
    },
    {
      "id": "cast-br2049",
      "filmId": "2010-2019/blade-runner-2049",
      "actors": [
        {
          "name": "Dave Bautista",
          "role": "Sapper Morton",
          "portrait": "assets/expansion/cast/dave-bautista.webp"
        },
        {
          "name": "Sylvia Hoeks",
          "role": "Luv",
          "portrait": "assets/expansion/cast/sylvia-hoeks.webp"
        },
        {
          "name": "Mackenzie Davis",
          "role": "Mariette",
          "portrait": "assets/expansion/cast/mackenzie-davis.webp"
        }
      ],
      "distractors": [
        "watched/blade-runner-1982",
        "2020-2026/dune-2021"
      ],
      "connection": "Denis Villeneuve & cyberpunk worlds",
      "castTier": "supporting"
    },
    {
      "id": "cast-magnolia",
      "filmId": "watched/magnolia-1999",
      "actors": [
        {
          "name": "Julianne Moore",
          "role": "Linda Partridge",
          "portrait": "assets/expansion/cast/julianne-moore.webp"
        },
        {
          "name": "William H. Macy",
          "role": "Quiz Kid Donnie Smith",
          "portrait": "assets/expansion/cast/william-h-macy.webp"
        },
        {
          "name": "John C. Reilly",
          "role": "Officer Jim Kurring",
          "portrait": "assets/expansion/cast/john-c-reilly.webp"
        }
      ],
      "distractors": [
        "watched/punch-drunk-love-2002",
        "2010-2019/the-master-2012"
      ],
      "connection": "Paul Thomas Anderson ensembles",
      "castTier": "leading"
    },
    {
      "id": "cast-poor-things",
      "filmId": "2020-2026/poor-things-2023",
      "actors": [
        {
          "name": "Ramy Youssef",
          "role": "Max McCandles",
          "portrait": "assets/expansion/cast/ramy-youssef.webp"
        },
        {
          "name": "Christopher Abbott",
          "role": "Alfie Blessington",
          "portrait": "assets/expansion/cast/christopher-abbott.webp"
        },
        {
          "name": "Kathryn Hunter",
          "role": "Swiney",
          "portrait": "assets/expansion/cast/kathryn-hunter.webp"
        }
      ],
      "distractors": [
        "watched/bugonia-2025",
        "2020-2026/the-banshees-of-inisherin"
      ],
      "connection": "2020s darkly comic fables",
      "castTier": "mixed"
    },
    {
      "id": "cast-nocturnal-animals",
      "filmId": "2010-2019/nocturnal-animals",
      "actors": [
        {
          "name": "Michael Shannon",
          "role": "Bobby Andes",
          "portrait": "assets/expansion/cast/michael-shannon.webp"
        },
        {
          "name": "Aaron Taylor-Johnson",
          "role": "Ray Marcus",
          "portrait": "assets/expansion/cast/aaron-taylor-johnson.webp"
        },
        {
          "name": "Isla Fisher",
          "role": "Laura Hastings",
          "portrait": "assets/expansion/cast/isla-fisher.webp"
        }
      ],
      "distractors": [
        "2010-2019/prisoners",
        "2010-2019/gone-girl"
      ],
      "connection": "2010s psychological neo-noirs",
      "castTier": "mixed"
    },
    {
      "id": "cast-steve-jobs",
      "filmId": "2010-2019/steve-jobs",
      "actors": [
        {
          "name": "Jeff Daniels",
          "role": "John Sculley",
          "portrait": "assets/expansion/cast/jeff-daniels.webp"
        },
        {
          "name": "Michael Stuhlbarg",
          "role": "Andy Hertzfeld",
          "portrait": "assets/expansion/cast/michael-stuhlbarg.webp"
        },
        {
          "name": "Sarah Snook",
          "role": "Andrea Cunningham",
          "portrait": "assets/expansion/cast/sarah-snook.webp"
        }
      ],
      "distractors": [
        "2010-2019/the-social-network",
        "2010-2019/moneyball"
      ],
      "connection": "Aaron Sorkin character portraits",
      "castTier": "mixed"
    },
    {
      "id": "cast-llewyn-davis",
      "filmId": "2010-2019/inside-llewyn-davis",
      "actors": [
        {
          "name": "Carey Mulligan",
          "role": "Jean",
          "portrait": "assets/expansion/cast/carey-mulligan.webp"
        },
        {
          "name": "Justin Timberlake",
          "role": "Jim",
          "portrait": "assets/expansion/cast/justin-timberlake.webp"
        },
        {
          "name": "John Goodman",
          "role": "Roland Turner",
          "portrait": "assets/expansion/cast/john-goodman.webp"
        }
      ],
      "distractors": [
        "2020-2026/a-complete-unknown",
        "2010-2019/whiplash-2014"
      ],
      "connection": "Musicians on the edge",
      "castTier": "leading"
    },
    {
      "id": "cast-shutter-island",
      "filmId": "2010-2019/shutter-island",
      "actors": [
        {
          "name": "Max von Sydow",
          "role": "Dr. Naehring",
          "portrait": "assets/expansion/cast/max-von-sydow.webp"
        },
        {
          "name": "Patricia Clarkson",
          "role": "Rachel 2",
          "portrait": "assets/expansion/cast/patricia-clarkson.webp"
        },
        {
          "name": "Jackie Earle Haley",
          "role": "George Noyce",
          "portrait": "assets/expansion/cast/jackie-earle-haley.webp"
        }
      ],
      "distractors": [
        "2010-2019/inception",
        "watched/memento-2000"
      ],
      "connection": "Unreliable memory thrillers",
      "castTier": "supporting"
    },
    {
      "id": "cast-basterds",
      "filmId": "watched/inglourious-basterds-2009",
      "actors": [
        {
          "name": "Mélanie Laurent",
          "role": "Shosanna",
          "portrait": "assets/expansion/cast/melanie-laurent.webp"
        },
        {
          "name": "Diane Kruger",
          "role": "Bridget von Hammersmark",
          "portrait": "assets/expansion/cast/diane-kruger.webp"
        },
        {
          "name": "Daniel Brühl",
          "role": "Fredrick Zoller",
          "portrait": "assets/expansion/cast/daniel-bruhl.webp"
        }
      ],
      "distractors": [
        "watched/pulp-fiction-1994",
        "watched/jojo-rabbit-2019"
      ],
      "connection": "Audacious WWII & Tarantino stories",
      "castTier": "leading"
    },
    {
      "id": "cast-gattaca",
      "filmId": "watched/gattaca-1997",
      "actors": [
        {
          "name": "Alan Arkin",
          "role": "Detective Hugo",
          "portrait": "assets/expansion/cast/alan-arkin.webp"
        },
        {
          "name": "Tony Shalhoub",
          "role": "\"German\"",
          "portrait": "assets/expansion/cast/tony-shalhoub.webp"
        },
        {
          "name": "Ernest Borgnine",
          "role": "Caesar",
          "portrait": "assets/expansion/cast/ernest-borgnine.webp"
        }
      ],
      "distractors": [
        "watched/blade-runner-1982",
        "2010-2019/her"
      ],
      "connection": "Retro-futuristic sci-fi",
      "castTier": "supporting"
    },
    {
      "id": "cast-power-dog",
      "filmId": "2020-2026/the-power-of-the-dog",
      "actors": [
        {
          "name": "Kodi Smit-McPhee",
          "role": "Peter Gordon",
          "portrait": "assets/expansion/cast/kodi-smit-mcphee.webp"
        },
        {
          "name": "Kirsten Dunst",
          "role": "Rose Gordon",
          "portrait": "assets/expansion/cast/kirsten-dunst.webp"
        },
        {
          "name": "Jesse Plemons",
          "role": "George Burbank",
          "portrait": "assets/expansion/cast/jesse-plemons.webp"
        }
      ],
      "distractors": [
        "2020-2026/killers-of-the-flower-moon",
        "watched/there-will-be-blood-2007"
      ],
      "connection": "Revisionist Westerns",
      "castTier": "leading"
    },
    {
      "id": "cast-gone-girl",
      "filmId": "2010-2019/gone-girl",
      "actors": [
        {
          "name": "Neil Patrick Harris",
          "role": "Desi Collings",
          "portrait": "assets/expansion/cast/neil-patrick-harris.webp"
        },
        {
          "name": "Tyler Perry",
          "role": "Tanner Bolt",
          "portrait": "assets/expansion/cast/tyler-perry.webp"
        },
        {
          "name": "Carrie Coon",
          "role": "Margo Dunne",
          "portrait": "assets/expansion/cast/carrie-coon.webp"
        }
      ],
      "distractors": [
        "watched/zodiac-2007",
        "2010-2019/prisoners"
      ],
      "connection": "2010s suburban mysteries",
      "castTier": "mixed"
    },
    {
      "id": "cast-usual-suspects",
      "filmId": "watched/the-usual-suspects-1995",
      "actors": [
        {
          "name": "Benicio del Toro",
          "role": "Fenster",
          "portrait": "assets/expansion/cast/benicio-del-toro.webp"
        },
        {
          "name": "Chazz Palminteri",
          "role": "Dave Kujan",
          "portrait": "assets/expansion/cast/chazz-palminteri.webp"
        },
        {
          "name": "Gabriel Byrne",
          "role": "Keaton",
          "portrait": "assets/expansion/cast/gabriel-byrne.webp"
        }
      ],
      "distractors": [
        "watched/se7en-1995",
        "watched/l-a-confidential-1997"
      ],
      "connection": "1990s twist crime classics",
      "castTier": "leading"
    },
    {
      "id": "cast-birdman",
      "filmId": "watched/birdman-2014",
      "actors": [
        {
          "name": "Zach Galifianakis",
          "role": "Jake",
          "portrait": "assets/expansion/cast/zach-galifianakis.webp"
        },
        {
          "name": "Naomi Watts",
          "role": "Lesley",
          "portrait": "assets/expansion/cast/naomi-watts.webp"
        },
        {
          "name": "Andrea Riseborough",
          "role": "Laura",
          "portrait": "assets/expansion/cast/andrea-riseborough.webp"
        }
      ],
      "distractors": [
        "2010-2019/black-swan",
        "2010-2019/whiplash-2014"
      ],
      "connection": "Backstage obsession dramas",
      "castTier": "leading"
    },
    {
      "id": "cast-the-batman",
      "filmId": "2020-2026/the-batman",
      "actors": [
        {
          "name": "Jeffrey Wright",
          "role": "Lt. James Gordon",
          "portrait": "assets/expansion/cast/jeffrey-wright.webp"
        },
        {
          "name": "John Turturro",
          "role": "Carmine Falcone",
          "portrait": "assets/expansion/cast/john-turturro.webp"
        },
        {
          "name": "Andy Serkis",
          "role": "Alfred",
          "portrait": "assets/expansion/cast/andy-serkis.webp"
        }
      ],
      "distractors": [
        "watched/the-dark-knight-2008",
        "2010-2019/the-dark-knight-rises"
      ],
      "connection": "Gotham in shadow",
      "castTier": "mixed"
    },
    {
      "id": "cast-black-swan",
      "filmId": "2010-2019/black-swan",
      "actors": [
        {
          "name": "Vincent Cassel",
          "role": "Thomas Leroy / The Gentleman",
          "portrait": "assets/expansion/cast/vincent-cassel.webp"
        },
        {
          "name": "Winona Ryder",
          "role": "Beth Macintyre / The Dying Swan",
          "portrait": "assets/expansion/cast/winona-ryder.webp"
        },
        {
          "name": "Sebastian Stan",
          "role": "Andrew / Suitor",
          "portrait": "assets/expansion/cast/sebastian-stan.webp"
        }
      ],
      "distractors": [
        "2010-2019/whiplash-2014",
        "2020-2026/tar-2022"
      ],
      "connection": "Perfectionism & breakdown",
      "castTier": "mixed"
    },
    {
      "id": "cast-wolf",
      "filmId": "2010-2019/the-wolf-of-wall-street",
      "actors": [
        {
          "name": "Kyle Chandler",
          "role": "Agent Patrick Denham",
          "portrait": "assets/expansion/cast/kyle-chandler.webp"
        },
        {
          "name": "Jon Bernthal",
          "role": "Brad",
          "portrait": "assets/expansion/cast/jon-bernthal.webp"
        },
        {
          "name": "Jon Favreau",
          "role": "Manny Riskin",
          "portrait": "assets/expansion/cast/jon-favreau.webp"
        }
      ],
      "distractors": [
        "watched/the-big-short-2015",
        "2020-2026/babylon-2022"
      ],
      "connection": "Excess & ambition ensembles",
      "castTier": "supporting"
    },
    {
      "id": "cast-catch-me",
      "filmId": "watched/catch-me-if-you-can-2002",
      "actors": [
        {
          "name": "Christopher Walken",
          "role": "Frank Abagnale",
          "portrait": "assets/expansion/cast/christopher-walken.webp"
        },
        {
          "name": "Martin Sheen",
          "role": "Roger Strong",
          "portrait": "assets/expansion/cast/martin-sheen.webp"
        },
        {
          "name": "Amy Adams",
          "role": "Brenda Strong",
          "portrait": "assets/expansion/cast/amy-adams.webp"
        }
      ],
      "distractors": [
        "watched/the-talented-mr-ripley-1999",
        "2010-2019/the-wolf-of-wall-street"
      ],
      "connection": "DiCaprio & charismatic con artists",
      "castTier": "mixed"
    },
    {
      "id": "cast-saving-private-ryan",
      "filmId": "watched/saving-private-ryan-1998",
      "actors": [
        {
          "name": "Vin Diesel",
          "role": "Private Caparzo",
          "portrait": "assets/expansion/cast/vin-diesel.webp"
        },
        {
          "name": "Giovanni Ribisi",
          "role": "T/4 Medic Wade",
          "portrait": "assets/expansion/cast/giovanni-ribisi.webp"
        },
        {
          "name": "Paul Giamatti",
          "role": "Sergeant Hill",
          "portrait": "assets/expansion/cast/paul-giamatti.webp"
        }
      ],
      "distractors": [
        "2010-2019/1917",
        "2010-2019/dunkirk-2017"
      ],
      "connection": "Landmark war epics",
      "castTier": "supporting"
    }
  ],
  "BADLY": [
    {
      "id": "badly-whiplash",
      "filmId": "2010-2019/whiplash-2014",
      "clue": "A music student learns the hard way that his jazz professor has strong opinions about tempo and chairs.",
      "tag": "Music School",
      "distractors": [
        "2010-2019/la-la-land",
        "2010-2019/black-swan"
      ]
    },
    {
      "id": "badly-interstellar",
      "filmId": "2010-2019/interstellar",
      "clue": "A farmer drives past a dust storm, crosses a wormhole, and spends decades arguing with math to get home for his daughter’s birthday.",
      "tag": "Long Commute",
      "distractors": [
        "2010-2019/arrival-2016",
        "watched/2001-a-space-odyssey-1968"
      ]
    },
    {
      "id": "badly-parasite",
      "filmId": "watched/parasite-2019",
      "clue": "A remarkably coordinated family solves unemployment through aggressive networking and creative peach-based HR tactics.",
      "tag": "Career Advice",
      "distractors": [
        "2020-2026/the-menu-2022",
        "watched/saltburn-2023"
      ]
    },
    {
      "id": "badly-ratatouille",
      "filmId": "watched/ratatouille-2007",
      "clue": "A severe health-code violation rescues a struggling Parisian restaurant by pulling a line cook’s hair.",
      "tag": "Fine Dining",
      "distractors": [
        "2020-2026/the-menu-2022",
        "2010-2019/midnight-in-paris"
      ]
    },
    {
      "id": "badly-inception",
      "filmId": "2010-2019/inception",
      "clue": "A corporate consultant takes a very long international flight so he can reorganize a competitor’s subconscious during a nap.",
      "tag": "Business Travel",
      "distractors": [
        "2020-2026/tenet",
        "2010-2019/shutter-island"
      ]
    },
    {
      "id": "badly-her",
      "filmId": "2010-2019/her",
      "clue": "A lonely writer updates his operating system and immediately gets dumped by his own software.",
      "tag": "Tech Support",
      "distractors": [
        "watched/eternal-sunshine-of-the-spotless-mind-2004",
        "watched/lost-in-translation-2003"
      ]
    },
    {
      "id": "badly-phantom-thread",
      "filmId": "2010-2019/phantom-thread",
      "clue": "A fussy tailor and his girlfriend discover that lightly foraging for mushrooms is the secret to a balanced relationship.",
      "tag": "Couples Therapy",
      "distractors": [
        "2010-2019/the-master-2012",
        "watched/there-will-be-blood-2007"
      ]
    },
    {
      "id": "badly-banshees",
      "filmId": "2020-2026/the-banshees-of-inisherin",
      "clue": "An Irishman decides he is too busy composing fiddle music to keep hanging out with his neighbour, and the breakup escalates wildly.",
      "tag": "Quiet Island",
      "distractors": [
        "watched/the-holdovers-2023",
        "2010-2019/manchester-by-the-sea"
      ]
    },
    {
      "id": "badly-arrival",
      "filmId": "2010-2019/arrival-2016",
      "clue": "A linguist stares at giant floating coffee-ring stains until she stops experiencing Tuesdays in the normal order.",
      "tag": "Office Hours",
      "distractors": [
        "2010-2019/interstellar",
        "watched/solaris-1972"
      ]
    },
    {
      "id": "badly-budapest",
      "filmId": "2010-2019/the-grand-budapest-hotel",
      "clue": "A relentlessly polite concierge escapes prison with the help of pastries and an alarming amount of perfume.",
      "tag": "Hospitality",
      "distractors": [
        "2020-2026/the-french-dispatch-of-the-liberty-kansas",
        "2020-2026/asteroid-city"
      ]
    },
    {
      "id": "badly-twbb",
      "filmId": "watched/there-will-be-blood-2007",
      "clue": "A competitive entrepreneur hates his neighbours so thoroughly that he delivers an aggressive lecture about milkshakes.",
      "tag": "Real Estate",
      "distractors": [
        "2020-2026/killers-of-the-flower-moon",
        "2020-2026/the-brutalist"
      ]
    },
    {
      "id": "badly-la-la-land",
      "filmId": "2010-2019/la-la-land",
      "clue": "Two Los Angeles creatives get stuck in traffic, argue about traditional jazz, and pursue their dreams separately.",
      "tag": "Traffic Jam",
      "distractors": [
        "2020-2026/tick-tick-boom-2021",
        "2020-2026/babylon-2022"
      ]
    },
    {
      "id": "badly-dune",
      "filmId": "2020-2026/dune-2021",
      "clue": "A teenager relocates to a very dry climate where everyone fights over luxury cinnamon and giant subterranean commuters.",
      "tag": "Desert Relocation",
      "distractors": [
        "2020-2026/dune-part-two",
        "2010-2019/blade-runner-2049"
      ]
    },
    {
      "id": "badly-social-network",
      "filmId": "2010-2019/the-social-network",
      "clue": "A college sophomore builds a website after a bad breakup and ends up spending several years in very expensive conference rooms.",
      "tag": "Startup Life",
      "distractors": [
        "2010-2019/steve-jobs",
        "2010-2019/moneyball"
      ]
    },
    {
      "id": "badly-uncut-gems",
      "filmId": "2010-2019/uncut-gems",
      "clue": "A Manhattan jeweller insists on making the worst possible financial decision every ninety seconds for two hours.",
      "tag": "Risk Management",
      "distractors": [
        "2010-2019/the-wolf-of-wall-street",
        "2010-2019/nightcrawler"
      ]
    },
    {
      "id": "badly-before-sunrise",
      "filmId": "watched/before-sunrise-1995",
      "clue": "Two strangers get off a train in Vienna and talk nonstop until sunrise without once checking their phones.",
      "tag": "Transit Delay",
      "distractors": [
        "watched/before-sunset-2004",
        "2020-2026/past-lives"
      ]
    },
    {
      "id": "badly-truman-alt-eternal",
      "filmId": "watched/eternal-sunshine-of-the-spotless-mind-2004",
      "clue": "A man pays a sketchy local clinic to delete his ex from his brain, then changes his mind halfway through the appointment.",
      "tag": "Post-Breakup",
      "distractors": [
        "2010-2019/her",
        "watched/500-days-of-summer-2009"
      ]
    },
    {
      "id": "badly-moneyball",
      "filmId": "2010-2019/moneyball",
      "clue": "A baseball executive ignores scouts, trusts a spreadsheet, and still eats continuously in every meeting.",
      "tag": "Data Science",
      "distractors": [
        "watched/the-big-short-2015",
        "2010-2019/the-social-network"
      ]
    },
    {
      "id": "badly-menu",
      "filmId": "2020-2026/the-menu-2022",
      "clue": "Foodies take a boat to an exclusive island tasting menu where the chef takes customer feedback far too personally.",
      "tag": "Reservation",
      "distractors": [
        "watched/parasite-2019",
        "watched/saltburn-2023"
      ]
    },
    {
      "id": "badly-prestige",
      "filmId": "watched/the-prestige-2006",
      "clue": "Two Victorian magicians let a workplace rivalry spiral way past acceptable HR boundaries.",
      "tag": "Workplace Rivalry",
      "distractors": [
        "watched/amadeus-1984",
        "2010-2019/inception"
      ]
    },
    {
      "id": "badly-tar",
      "filmId": "2020-2026/tar-2022",
      "clue": "A world-famous conductor loses control of her orchestra, her inbox, and a very loud metronome.",
      "tag": "Classical Music",
      "distractors": [
        "2010-2019/whiplash-2014",
        "2010-2019/black-swan"
      ]
    },
    {
      "id": "badly-holdovers",
      "filmId": "watched/the-holdovers-2023",
      "clue": "A grumpy history teacher and a stranded teenager spend Christmas break learning they actually tolerate each other.",
      "tag": "Boarding School",
      "distractors": [
        "watched/dead-poets-society-1989",
        "watched/good-will-hunting-1997"
      ]
    },
    {
      "id": "badly-nightcrawler",
      "filmId": "2010-2019/nightcrawler",
      "clue": "An intensely motivated freelancer buys a camcorder and takes the phrase ‘create your own opportunities’ much too literally.",
      "tag": "Freelancing",
      "distractors": [
        "2010-2019/drive-2011",
        "watched/taxi-driver-1976"
      ]
    },
    {
      "id": "badly-challengers",
      "filmId": "2020-2026/challengers",
      "clue": "Three ridiculously dramatic people refuse to communicate like adults, so they settle a decade-long love triangle with a tennis match.",
      "tag": "Sportsmanship",
      "distractors": [
        "watched/call-me-by-your-name-2017",
        "2020-2026/the-worst-person-in-the-world"
      ]
    },
    {
      "id": "badly-memento",
      "filmId": "watched/memento-2000",
      "clue": "A man relies entirely on Polaroids and bad tattoos because he refuses to buy a normal notebook.",
      "tag": "Note-Taking",
      "distractors": [
        "2010-2019/shutter-island",
        "2010-2019/inception"
      ]
    },
    {
      "id": "badly-gone-girl",
      "filmId": "2010-2019/gone-girl",
      "clue": "An anniversary scavenger hunt goes terribly off-script and ruins a husband’s entire media strategy.",
      "tag": "Anniversary",
      "distractors": [
        "2010-2019/prisoners",
        "2020-2026/anatomy-of-a-fall"
      ]
    },
    {
      "id": "badly-drive-my-car",
      "filmId": "2020-2026/drive-my-car",
      "clue": "A theatre director spends forty minutes before the opening credits just getting to Hiroshima so someone else can drive his Saab.",
      "tag": "Road Trip",
      "distractors": [
        "2020-2026/past-lives",
        "2010-2019/burning-2018"
      ]
    },
    {
      "id": "badly-amadeus",
      "filmId": "watched/amadeus-1984",
      "clue": "A respected court composer gets driven to madness by a giggling younger colleague who doesn’t even revise his first drafts.",
      "tag": "Peer Review",
      "distractors": [
        "watched/the-prestige-2006",
        "2020-2026/tar-2022"
      ]
    },
    {
      "id": "badly-2001",
      "filmId": "watched/2001-a-space-odyssey-1968",
      "clue": "An astronaut gets locked out of his own spacecraft by a polite smart-home assistant with a red camera lens.",
      "tag": "Smart Home",
      "distractors": [
        "2010-2019/interstellar",
        "watched/solaris-1972"
      ]
    },
    {
      "id": "badly-up",
      "filmId": "watched/up-2009",
      "clue": "A stubborn widower avoids moving into a retirement home by violating every single aviation regulation with helium balloons.",
      "tag": "Home Improvement",
      "distractors": [
        "watched/toy-story-1995",
        "watched/ratatouille-2007"
      ]
    },
    {
      "id": "badly-drive",
      "filmId": "2010-2019/drive-2011",
      "clue": "A stuntman who speaks roughly twelve words a week buys a scorpion jacket and tries to help his neighbour with errands.",
      "tag": "Quiet Neighbour",
      "distractors": [
        "watched/baby-driver-2017",
        "2010-2019/le-samourai"
      ]
    },
    {
      "id": "badly-poor-things",
      "filmId": "2020-2026/poor-things-2023",
      "clue": "A spirited young woman goes on a European gap year, discovers pastries, and ruins several Victorian men’s egos.",
      "tag": "Gap Year",
      "distractors": [
        "2020-2026/babylon-2022",
        "2010-2019/the-grand-budapest-hotel"
      ]
    },
    {
      "id": "badly-inside-llewyn",
      "filmId": "2010-2019/inside-llewyn-davis",
      "clue": "A broke folk singer spends one freezing week couch-surfing in Greenwich Village while repeatedly losing somebody else’s cat.",
      "tag": "Pet Sitting",
      "distractors": [
        "2020-2026/a-complete-unknown",
        "2020-2026/the-banshees-of-inisherin"
      ]
    },
    {
      "id": "badly-fight-club",
      "filmId": "watched/fight-club-1999",
      "clue": "An insomniac with too much IKEA furniture starts a small-batch artisanal soap company and an overly intense support group.",
      "tag": "Side Hustle",
      "distractors": [
        "watched/se7en-1995",
        "watched/american-beauty-1999"
      ]
    },
    {
      "id": "badly-good-will-hunting",
      "filmId": "watched/good-will-hunting-1997",
      "clue": "A Boston janitor solves chalkboard math problems to avoid going to therapy, until a professor makes him go to therapy.",
      "tag": "Campus Life",
      "distractors": [
        "watched/dead-poets-society-1989",
        "watched/a-beautiful-mind-2001"
      ]
    },
    {
      "id": "badly-1917",
      "filmId": "2010-2019/1917",
      "clue": "Two soldiers are asked to hand-deliver an urgent memo across France because nobody wants to walk back.",
      "tag": "Special Delivery",
      "distractors": [
        "2010-2019/dunkirk-2017",
        "watched/saving-private-ryan-1998"
      ]
    },
    {
      "id": "badly-your-name",
      "filmId": "2010-2019/your-name",
      "clue": "Two high-schoolers keep waking up in each other’s lives and leave increasingly passive-aggressive notes on their faces.",
      "tag": "Pen Pals",
      "distractors": [
        "watched/suzume-2022",
        "watched/weathering-with-you-2019"
      ]
    },
    {
      "id": "badly-anatomy",
      "filmId": "2020-2026/anatomy-of-a-fall",
      "clue": "A French courtroom plays an instrumental steel-drum cover of 50 Cent on loop while auditing a marriage.",
      "tag": "Courtroom",
      "distractors": [
        "2010-2019/gone-girl",
        "2020-2026/tar-2022"
      ]
    },
    {
      "id": "badly-oppenheimer",
      "filmId": "2020-2026/oppenheimer-2023",
      "clue": "A physicist builds a desert campus for a group project, then spends an hour in a tiny room getting grilled about his reading list.",
      "tag": "Group Project",
      "distractors": [
        "2020-2026/the-brutalist",
        "2010-2019/the-social-network"
      ]
    },
    {
      "id": "badly-catch-me",
      "filmId": "watched/catch-me-if-you-can-2002",
      "clue": "A teenager skips college entirely by bluffing his way into aviation, medicine, and law while exchanging Christmas phone calls with the FBI.",
      "tag": "Resume Padding",
      "distractors": [
        "watched/the-talented-mr-ripley-1999",
        "2010-2019/the-wolf-of-wall-street"
      ]
    },
    {
      "id": "badly-walter-mitty",
      "filmId": "watched/the-secret-life-of-walter-mitty-2013",
      "clue": "An office photo editor misplaces one negative and immediately flies to Greenland to track down his coworker.",
      "tag": "Lost Attachment",
      "distractors": [
        "2010-2019/her",
        "watched/500-days-of-summer-2009"
      ]
    },
    {
      "id": "badly-saltburn",
      "filmId": "watched/saltburn-2023",
      "clue": "An Oxford freshman accepts a summer invitation to his classmate’s country estate and becomes a deeply unsettling houseguest.",
      "tag": "Summer Break",
      "distractors": [
        "watched/the-talented-mr-ripley-1999",
        "watched/parasite-2019"
      ]
    }
  ],
  "REVIEWS": [
    {
      "id": "rev-whiplash",
      "filmId": "2010-2019/whiplash-2014",
      "review": "Not a single sports movie has ever made me sweat as hard as two men screaming over a jazz drum kit for 106 minutes.",
      "tone": "Breathless take",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Damien Chazelle’s percussion thriller plays like a boxing match cut at breakneck speed.",
      "distractors": [
        "2010-2019/black-swan",
        "2010-2019/uncut-gems"
      ]
    },
    {
      "id": "rev-la-la-land",
      "filmId": "2010-2019/la-la-land",
      "review": "You walk in smiling at a pastel musical in Los Angeles traffic and walk out staring silently at a piano chord for three business days.",
      "tone": "Bittersweet",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "The epilogue turns a Technicolor romance into one of the decade’s sharpest stories of roads not taken.",
      "distractors": [
        "2020-2026/past-lives",
        "2020-2026/babylon-2022"
      ]
    },
    {
      "id": "rev-aftersun",
      "filmId": "2020-2026/aftersun",
      "review": "Nothing happens for ninety minutes and then Queen & David Bowie start playing and I suddenly need to lie down on the floor.",
      "tone": "Quiet devastation",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Charlotte Wells turns MiniDV holiday memories into an unforgettable portrait of hindsight.",
      "distractors": [
        "2010-2019/manchester-by-the-sea",
        "2020-2026/past-lives"
      ]
    },
    {
      "id": "rev-dune2",
      "filmId": "2020-2026/dune-part-two",
      "review": "I would follow Hans Zimmer’s sound design into the deep desert even if everyone kept warning me it was a terrible idea.",
      "tone": "IMAX reverie",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Monumental scale meets tragic mythmaking across Arrakis.",
      "distractors": [
        "2020-2026/dune-2021",
        "2010-2019/blade-runner-2049"
      ]
    },
    {
      "id": "rev-social",
      "filmId": "2010-2019/the-social-network",
      "review": "Nobody has ever made coding in a dorm room and sitting through legal depositions feel this much like a high-stakes heist.",
      "tone": "Sharp & fast",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Fincher, Sorkin, and Reznor & Ross turned Silicon Valley litigation into modern tragedy.",
      "distractors": [
        "2010-2019/steve-jobs",
        "2010-2019/moneyball"
      ]
    },
    {
      "id": "rev-uncut",
      "filmId": "2010-2019/uncut-gems",
      "review": "Two hours of overlapping shouting, opal appraisals, and parlays that somehow doubles as a full cardiovascular workout.",
      "tone": "High blood pressure",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "The Safdie brothers built a relentless pressure cooker around Adam Sandler’s Howard Ratner.",
      "distractors": [
        "2010-2019/nightcrawler",
        "2010-2019/the-wolf-of-wall-street"
      ]
    },
    {
      "id": "rev-before-sunset",
      "filmId": "watched/before-sunset-2004",
      "review": "Eighty real-time minutes in Paris and the single best closing line about missing a plane in cinema history.",
      "tone": "Romantic perfection",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Richard Linklater’s second chapter unfolds in real time with aching intimacy.",
      "distractors": [
        "watched/before-sunrise-1995",
        "2010-2019/before-midnight"
      ]
    },
    {
      "id": "rev-in-the-mood",
      "filmId": "watched/in-the-mood-for-love-2000",
      "review": "Two neighbours buying noodles in slow motion with more romantic tension than ninety percent of films ever made.",
      "tone": "Longing",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Wong Kar-wai’s restraint, colour, and Shigeru Umebayashi’s waltz define cinematic yearning.",
      "distractors": [
        "watched/chungking-express-1994",
        "2020-2026/past-lives"
      ]
    },
    {
      "id": "rev-portrait",
      "filmId": "watched/portrait-of-a-lady-on-fire-2019",
      "review": "No score for almost the entire runtime — just waves, charcoal on canvas, crackling fireplaces, and page 28.",
      "tone": "Aesthetic awe",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Céline Sciamma turns every glance on a Brittany island into pure cinema.",
      "distractors": [
        "2010-2019/phantom-thread",
        "watched/call-me-by-your-name-2017"
      ]
    },
    {
      "id": "rev-parasite",
      "filmId": "watched/parasite-2019",
      "review": "Starts like a slick con-artist comedy, pivots on a doorbell, and becomes one of the sharpest architectural thrillers ever filmed.",
      "tone": "Genre alchemy",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Bong Joon Ho’s Palme d’Or and Best Picture landmark pivots effortlessly between farce and dread.",
      "distractors": [
        "2010-2019/the-handmaiden",
        "2020-2026/the-menu-2022"
      ]
    },
    {
      "id": "rev-br2049",
      "filmId": "2010-2019/blade-runner-2049",
      "review": "Every frame looks like it belongs in a museum, and Ryan Gosling staring quietly into orange haze has never hurt this much.",
      "tone": "Visual immersion",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Roger Deakins’ Oscar-winning cinematography turned Denis Villeneuve’s sequel into a modern monument.",
      "distractors": [
        "watched/blade-runner-1982",
        "2010-2019/drive-2011"
      ]
    },
    {
      "id": "rev-challengers",
      "filmId": "2020-2026/challengers",
      "review": "Trent Reznor & Atticus Ross dropped a club soundtrack over a New Rochelle tennis match and somehow made sweat high art.",
      "tone": "Pure pulse",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Luca Guadagnino turns a Challenger-level final into an electric three-way duel.",
      "distractors": [
        "watched/call-me-by-your-name-2017",
        "2010-2019/the-social-network"
      ]
    },
    {
      "id": "rev-twbb",
      "filmId": "watched/there-will-be-blood-2007",
      "review": "Daniel Day-Lewis spends 158 minutes glaring at oil derricks and bowling pins like he personally invented capitalism out of spite.",
      "tone": "Titan energy",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Paul Thomas Anderson’s operatic study of American greed and isolation.",
      "distractors": [
        "2010-2019/the-master-2012",
        "2010-2019/phantom-thread"
      ]
    },
    {
      "id": "rev-barry-lyndon",
      "filmId": "watched/barry-lyndon-1975",
      "review": "Three hours of NASA candle-lit oil paintings just to watch the most exquisitely dressed opportunist ruin his own luck.",
      "tone": "Candlelit satire",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Stanley Kubrick filmed every interior by natural light and candlelight with custom Zeiss lenses.",
      "distractors": [
        "watched/2001-a-space-odyssey-1968",
        "watched/amadeus-1984"
      ]
    },
    {
      "id": "rev-prisoners",
      "filmId": "2010-2019/prisoners",
      "review": "Cold rain, grey Pennsylvania skies, Jake Gyllenhaal blinking furiously, and a moral spiral that never lets you exhale.",
      "tone": "Relentless dread",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Denis Villeneuve and Roger Deakins crafted one of the 2010s’ bleakest, tightest thrillers.",
      "distractors": [
        "watched/zodiac-2007",
        "watched/se7en-1995"
      ]
    },
    {
      "id": "rev-ratatouille",
      "filmId": "watched/ratatouille-2007",
      "review": "Came for a cartoon rodent in a chef’s hat, stayed for the single most sincere speech about art criticism in modern cinema.",
      "tone": "Unexpectedly profound",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Anton Ego’s closing review elevates Brad Bird’s Parisian comedy into an ode to craft.",
      "distractors": [
        "watched/soul-2020",
        "2010-2019/coco-2017"
      ]
    },
    {
      "id": "rev-spiderverse",
      "filmId": "watched/spider-man-into-the-spider-verse-2018",
      "review": "An animated superhero movie dropped frame rates on purpose, blended comic halftone dots with graffiti, and reset the whole medium.",
      "tone": "Visual revolution",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Miles Morales’ leap of faith became an instant animation watershed.",
      "distractors": [
        "watched/spider-man-across-the-spider-verse-2023",
        "watched/spider-man-2-2004"
      ]
    },
    {
      "id": "rev-mulholland",
      "filmId": "watched/mulholland-drive-2001",
      "review": "I still cannot diagram the plot on a whiteboard, and yet that diner parking lot and Club Silencio live permanently in my nervous system.",
      "tone": "Dream logic",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "David Lynch’s nocturnal Hollywood mystery works on pure emotional and dreamlike resonance.",
      "distractors": [
        "watched/lost-highway-1997",
        "watched/eyes-wide-shut-1999"
      ]
    },
    {
      "id": "rev-drive",
      "filmId": "2010-2019/drive-2011",
      "review": "Synth-pop, an elevator kiss, long silences, and a protagonist who treats small talk like an extreme sport.",
      "tone": "Neon cool",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Nicolas Winding Refn’s LA fairytale pairs aching calm with sudden bursts of intensity.",
      "distractors": [
        "2010-2019/le-samourai",
        "2010-2019/nightcrawler"
      ]
    },
    {
      "id": "rev-manchester",
      "filmId": "2010-2019/manchester-by-the-sea",
      "review": "Refuses the tidy Hollywood healing arc — just frozen Massachusetts streets, quiet stubbornness, and the devastating honesty of ‘I can’t beat it.’",
      "tone": "Unflinching",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Kenneth Lonergan’s portrait of grief earned Casey Affleck and its screenplay Academy Awards.",
      "distractors": [
        "2020-2026/aftersun",
        "watched/the-holdovers-2023"
      ]
    },
    {
      "id": "rev-worst-person",
      "filmId": "2020-2026/the-worst-person-in-the-world",
      "review": "Twelve chapters, a prologue, an epilogue, and the entire city of Oslo freezing in place just so someone can run toward a terrible decision.",
      "tone": "Modern classic",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Joachim Trier captures modern indecision with disarming wit and tenderness.",
      "distractors": [
        "2010-2019/oslo-august-31st",
        "2020-2026/sentimental-value-2025"
      ]
    },
    {
      "id": "rev-handmaiden",
      "filmId": "2010-2019/the-handmaiden",
      "review": "Just when you think you’ve solved the con, Park Chan-wook flips the camera, rewinds the story, and pulls off a three-act masterpiece.",
      "tone": "Twisted elegance",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Lush production design and razor-sharp perspective shifts drive Park’s period thriller.",
      "distractors": [
        "2020-2026/decision-to-leave",
        "watched/parasite-2019"
      ]
    },
    {
      "id": "rev-holdovers",
      "filmId": "watched/the-holdovers-2023",
      "review": "Feels like a lost 1970s print discovered in a New England attic — warm, sharp-tongued, snowed-in, and instantly comforting.",
      "tone": "Instant classic",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Alexander Payne’s 1970 boarding-school trio feels timeless from its very first frame.",
      "distractors": [
        "watched/dead-poets-society-1989",
        "watched/good-will-hunting-1997"
      ]
    },
    {
      "id": "rev-zodiac",
      "filmId": "watched/zodiac-2007",
      "review": "A serial-killer procedural where the scariest villain is an unsolved filing cabinet and a basement with a squeaky floorboard.",
      "tone": "Obsessive craft",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "David Fincher turns journalism and archival obsession into three hours of creeping tension.",
      "distractors": [
        "watched/se7en-1995",
        "2010-2019/prisoners"
      ]
    },
    {
      "id": "rev-tar",
      "filmId": "2020-2026/tar-2022",
      "review": "Cate Blanchett’s performance is so alarmingly convincing that half the audience left the theatre trying to look up her real-world discography.",
      "tone": "Commanding",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Todd Field’s chilly portrait of power, ego, and institutional collapse.",
      "distractors": [
        "2010-2019/whiplash-2014",
        "2020-2026/anatomy-of-a-fall"
      ]
    },
    {
      "id": "rev-prestige",
      "filmId": "watched/the-prestige-2006",
      "review": "Every line in the first ten minutes is secretly telling you the trick, and you still don’t catch it until your second rewatch.",
      "tone": "Built to rewatch",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Christopher Nolan structures the film itself around the three acts of a magic trick.",
      "distractors": [
        "2010-2019/inception",
        "watched/memento-2000"
      ]
    },
    {
      "id": "rev-past-lives",
      "filmId": "2020-2026/past-lives",
      "review": "Two people sit quietly in an East Village bar while a whole parallel life hangs unspoken in the space between two languages.",
      "tone": "Quiet ache",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Celine Song’s debut turns the concept of in-yun into a deeply resonant farewell.",
      "distractors": [
        "watched/in-the-mood-for-love-2000",
        "watched/before-sunset-2004"
      ]
    },
    {
      "id": "rev-chungking",
      "filmId": "watched/chungking-express-1994",
      "review": "Expired canned pineapples, California Dreamin’ played fourteen times too loud, and the purest burst of midnight filmmaking energy ever put on 35mm.",
      "tone": "Electric whimsy",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Shot during a break in editing Ashes of Time, Wong Kar-wai’s Hong Kong diptych still feels brand new.",
      "distractors": [
        "watched/in-the-mood-for-love-2000",
        "watched/lost-in-translation-2003"
      ]
    },
    {
      "id": "rev-babylon",
      "filmId": "2020-2026/babylon-2022",
      "review": "Three hours of silent-era chaos, elephants, trumpets, and a montage at the end that basically dares you not to love cinema.",
      "tone": "Unapologetic",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Damien Chazelle’s fever-dream tribute to early Hollywood’s messy transition to sound.",
      "distractors": [
        "2010-2019/la-la-land",
        "2010-2019/the-wolf-of-wall-street"
      ]
    },
    {
      "id": "rev-eternal",
      "filmId": "watched/eternal-sunshine-of-the-spotless-mind-2004",
      "review": "Practical in-camera magic tricks, freezing Montauk beaches, and the realization that you’d still say ‘okay’ even knowing how it ends.",
      "tone": "Heartbreak & warmth",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Michel Gondry and Charlie Kaufman turned memory erasure into one of cinema’s truest romances.",
      "distractors": [
        "2010-2019/her",
        "watched/500-days-of-summer-2009"
      ]
    },
    {
      "id": "rev-brutalist",
      "filmId": "2020-2026/the-brutalist",
      "review": "Includes a built-in fifteen-minute intermission, towering VistaVision concrete, and a brass fanfare that shakes the seats.",
      "tone": "Monumental",
      "stars": 4.5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Brady Corbet’s postwar architectural epic revives roadshow cinema.",
      "distractors": [
        "2020-2026/oppenheimer-2023",
        "watched/there-will-be-blood-2007"
      ]
    },
    {
      "id": "rev-heat",
      "filmId": "watched/heat-1995",
      "review": "De Niro and Pacino share one quiet diner scene over coffee and then a downtown Los Angeles gunfight echoes for thirty years.",
      "tone": "Blueprint crime",
      "stars": 5,
      "sourceType": "editorial",
      "attribution": "Editorial review clue · The T.S. Archive",
      "context": "Michael Mann’s heist epic remains the gold standard for urban crime cinema.",
      "distractors": [
        "watched/the-dark-knight-2008",
        "watched/l-a-confidential-1997"
      ]
    }
  ],
  "HIGHER": [
    {
      "id": "hl-nolan-1",
      "leftId": "2010-2019/interstellar",
      "rightId": "2010-2019/inception",
      "theme": "Christopher Nolan sci-fi",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-nolan-2",
      "leftId": "watched/the-prestige-2006",
      "rightId": "2020-2026/oppenheimer-2023",
      "theme": "Christopher Nolan epics",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-nolan-3",
      "leftId": "watched/memento-2000",
      "rightId": "2010-2019/dunkirk-2017",
      "theme": "Nolan structural puzzles",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-nolan-4",
      "leftId": "2020-2026/tenet",
      "rightId": "watched/insomnia-2002",
      "theme": "Nolan deep cuts",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-villeneuve-1",
      "leftId": "2020-2026/dune-part-two",
      "rightId": "2010-2019/blade-runner-2049",
      "theme": "Denis Villeneuve sci-fi",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-villeneuve-2",
      "leftId": "2010-2019/prisoners",
      "rightId": "2010-2019/arrival-2016",
      "theme": "Villeneuve 2010s",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-villeneuve-3",
      "leftId": "2010-2019/sicario-2015",
      "rightId": "2020-2026/dune-2021",
      "theme": "Villeneuve tension",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-chazelle-1",
      "leftId": "2010-2019/whiplash-2014",
      "rightId": "2010-2019/la-la-land",
      "theme": "Damien Chazelle",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-chazelle-2",
      "leftId": "2020-2026/babylon-2022",
      "rightId": "2010-2019/first-man",
      "theme": "Chazelle follow-ups",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-pta-1",
      "leftId": "watched/there-will-be-blood-2007",
      "rightId": "2010-2019/phantom-thread",
      "theme": "Paul Thomas Anderson",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-pta-2",
      "leftId": "watched/magnolia-1999",
      "rightId": "2010-2019/the-master-2012",
      "theme": "PTA epics",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-pta-3",
      "leftId": "2020-2026/one-battle-after-another",
      "rightId": "watched/punch-drunk-love-2002",
      "theme": "PTA across eras",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-fincher-1",
      "leftId": "watched/se7en-1995",
      "rightId": "watched/fight-club-1999",
      "theme": "1990s David Fincher",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-fincher-2",
      "leftId": "2010-2019/gone-girl",
      "rightId": "watched/zodiac-2007",
      "theme": "Fincher mysteries",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-fincher-3",
      "leftId": "watched/zodiac-2007",
      "rightId": "2010-2019/the-social-network",
      "theme": "Fincher modern classics",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-scorsese-1",
      "leftId": "watched/goodfellas-1990",
      "rightId": "watched/taxi-driver-1976",
      "theme": "Martin Scorsese canon",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-scorsese-2",
      "leftId": "watched/the-departed-2006",
      "rightId": "2010-2019/shutter-island",
      "theme": "Scorsese & DiCaprio",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-scorsese-3",
      "leftId": "2020-2026/killers-of-the-flower-moon",
      "rightId": "2010-2019/the-wolf-of-wall-street",
      "theme": "Late-period Scorsese",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-kubrick-1",
      "leftId": "watched/barry-lyndon-1975",
      "rightId": "watched/2001-a-space-odyssey-1968",
      "theme": "Stanley Kubrick",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-kubrick-2",
      "leftId": "watched/2001-a-space-odyssey-1968",
      "rightId": "watched/eyes-wide-shut-1999",
      "theme": "Kubrick worlds",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-before-1",
      "leftId": "watched/before-sunset-2004",
      "rightId": "watched/before-sunrise-1995",
      "theme": "The Before Trilogy",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-before-2",
      "leftId": "watched/before-sunrise-1995",
      "rightId": "2010-2019/before-midnight",
      "theme": "Linklater chapters",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-wkw",
      "leftId": "watched/in-the-mood-for-love-2000",
      "rightId": "watched/chungking-express-1994",
      "theme": "Wong Kar-wai",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-korea-1",
      "leftId": "watched/parasite-2019",
      "rightId": "2010-2019/the-handmaiden",
      "theme": "Korean masterpieces",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-korea-2",
      "leftId": "2010-2019/burning-2018",
      "rightId": "2020-2026/decision-to-leave",
      "theme": "Korean mysteries",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-spiderverse",
      "leftId": "watched/spider-man-across-the-spider-verse-2023",
      "rightId": "watched/spider-man-into-the-spider-verse-2018",
      "theme": "Spider-Verse showdown",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-pixar-1",
      "leftId": "watched/ratatouille-2007",
      "rightId": "watched/toy-story-1995",
      "theme": "Pixar classics",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-pixar-2",
      "leftId": "2010-2019/coco-2017",
      "rightId": "watched/soul-2020",
      "theme": "Pixar & music",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-anime",
      "leftId": "2010-2019/your-name",
      "rightId": "watched/suzume-2022",
      "theme": "Makoto Shinkai",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-trier",
      "leftId": "2020-2026/sentimental-value-2025",
      "rightId": "2010-2019/oslo-august-31st",
      "theme": "Joachim Trier",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-trier-2",
      "leftId": "2010-2019/oslo-august-31st",
      "rightId": "2020-2026/the-worst-person-in-the-world",
      "theme": "Oslo trilogy",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-kieslowski",
      "leftId": "2010-2019/three-colours-red",
      "rightId": "watched/three-colours-blue-1993",
      "theme": "Three Colours",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-melville",
      "leftId": "watched/army-of-shadows-1969",
      "rightId": "2010-2019/le-samourai",
      "theme": "Jean-Pierre Melville",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-tarkovsky",
      "leftId": "watched/stalker-1979",
      "rightId": "watched/solaris-1972",
      "theme": "Andrei Tarkovsky",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-lynch",
      "leftId": "watched/mulholland-drive-2001",
      "rightId": "watched/lost-highway-1997",
      "theme": "David Lynch",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-wes",
      "leftId": "2010-2019/the-grand-budapest-hotel",
      "rightId": "2020-2026/the-french-dispatch-of-the-liberty-kansas",
      "theme": "Wes Anderson",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-wes-2",
      "leftId": "2020-2026/the-french-dispatch-of-the-liberty-kansas",
      "rightId": "2020-2026/asteroid-city",
      "theme": "Late Wes Anderson",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-tarantino",
      "leftId": "watched/inglourious-basterds-2009",
      "rightId": "watched/pulp-fiction-1994",
      "theme": "Quentin Tarantino",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-2023-1",
      "leftId": "watched/the-holdovers-2023",
      "rightId": "2020-2026/past-lives",
      "theme": "2023 favourites",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-2023-2",
      "leftId": "2020-2026/anatomy-of-a-fall",
      "rightId": "2020-2026/poor-things-2023",
      "theme": "2023 awards race",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-grief",
      "leftId": "2020-2026/aftersun",
      "rightId": "2010-2019/manchester-by-the-sea",
      "theme": "Memory & grief",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-gotham",
      "leftId": "2020-2026/the-batman",
      "rightId": "2010-2019/the-dark-knight-rises",
      "theme": "Visions of Gotham",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-heroes",
      "leftId": "watched/spider-man-2-2004",
      "rightId": "watched/batman-begins-2005",
      "theme": "2000s superhero landmarks",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-avengers",
      "leftId": "2010-2019/avengers-infinity-war",
      "rightId": "2010-2019/avengers-endgame",
      "theme": "Avengers finale",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-crime90s",
      "leftId": "watched/heat-1995",
      "rightId": "watched/l-a-confidential-1997",
      "theme": "1990s Los Angeles crime",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-ripley-duel",
      "leftId": "watched/purple-noon-1960",
      "rightId": "watched/the-talented-mr-ripley-1999",
      "theme": "Two Mr. Ripleys",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-wright",
      "leftId": "watched/pride-and-prejudice-2005",
      "rightId": "watched/atonement-2007",
      "theme": "Joe Wright romances",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-loneliness",
      "leftId": "2010-2019/her",
      "rightId": "watched/lost-in-translation-2003",
      "theme": "Modern loneliness",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-anxiety",
      "leftId": "2010-2019/nightcrawler",
      "rightId": "2010-2019/uncut-gems",
      "theme": "Sleepless thrillers",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-sorkin",
      "leftId": "2010-2019/moneyball",
      "rightId": "2010-2019/steve-jobs",
      "theme": "Aaron Sorkin scripts",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-obsession",
      "leftId": "2010-2019/black-swan",
      "rightId": "watched/birdman-2014",
      "theme": "Artistic obsession",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-war",
      "leftId": "2010-2019/1917",
      "rightId": "2010-2019/dunkirk-2017",
      "theme": "Immersive war cinema",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-guadagnino",
      "leftId": "watched/call-me-by-your-name-2017",
      "rightId": "2020-2026/challengers",
      "theme": "Luca Guadagnino",
      "collectedAt": "2026-12-01"
    },
    {
      "id": "hl-2024-epics",
      "leftId": "2020-2026/the-brutalist",
      "rightId": "2020-2026/the-count-of-monte-cristo-2024",
      "theme": "2024 grand canvases",
      "collectedAt": "2026-12-01"
    }
  ],
  "RANKINGS": [
    {
      "id": "rank-nolan",
      "title": "Christopher Nolan",
      "subtitle": "Time, memory, and monumental architecture.",
      "category": "Director Spotlight",
      "films": [
        "watched/the-dark-knight-2008",
        "2010-2019/interstellar",
        "2010-2019/inception",
        "watched/the-prestige-2006",
        "2020-2026/oppenheimer-2023"
      ]
    },
    {
      "id": "rank-villeneuve",
      "title": "Denis Villeneuve",
      "subtitle": "From quiet suburban dread to the sands of Arrakis.",
      "category": "Director Spotlight",
      "films": [
        "2020-2026/dune-part-two",
        "2010-2019/blade-runner-2049",
        "2010-2019/arrival-2016",
        "2010-2019/prisoners",
        "2010-2019/sicario-2015"
      ]
    },
    {
      "id": "rank-fincher",
      "title": "David Fincher",
      "subtitle": "Obsession, precision, and cold-blooded craft.",
      "category": "Director Spotlight",
      "films": [
        "watched/se7en-1995",
        "watched/zodiac-2007",
        "2010-2019/the-social-network",
        "2010-2019/gone-girl",
        "watched/fight-club-1999"
      ]
    },
    {
      "id": "rank-pta",
      "title": "Paul Thomas Anderson",
      "subtitle": "American titans, quiet tailors, and electric ensembles.",
      "category": "Director Spotlight",
      "films": [
        "watched/there-will-be-blood-2007",
        "2010-2019/phantom-thread",
        "2010-2019/the-master-2012",
        "watched/magnolia-1999",
        "watched/punch-drunk-love-2002"
      ]
    },
    {
      "id": "rank-scorsese",
      "title": "Martin Scorsese",
      "subtitle": "Five decades of tempo, guilt, and cinema history.",
      "category": "Director Spotlight",
      "films": [
        "watched/goodfellas-1990",
        "watched/taxi-driver-1976",
        "watched/the-departed-2006",
        "2010-2019/the-wolf-of-wall-street",
        "2020-2026/killers-of-the-flower-moon"
      ]
    },
    {
      "id": "rank-2020s",
      "title": "2020s Standouts",
      "subtitle": "Five defining films of the current decade.",
      "category": "Decade Set",
      "films": [
        "2020-2026/aftersun",
        "2020-2026/past-lives",
        "2020-2026/anatomy-of-a-fall",
        "2020-2026/the-banshees-of-inisherin",
        "2020-2026/the-worst-person-in-the-world"
      ]
    },
    {
      "id": "rank-2010s",
      "title": "2010s Modern Classics",
      "subtitle": "A decade of unforgettable visual and emotional landmarks.",
      "category": "Decade Set",
      "films": [
        "2010-2019/whiplash-2014",
        "2010-2019/la-la-land",
        "watched/parasite-2019",
        "2010-2019/moonlight-2016",
        "2010-2019/the-grand-budapest-hotel"
      ]
    },
    {
      "id": "rank-1990s",
      "title": "1990s Essentials",
      "subtitle": "Five pillars from cinema’s most electric decade.",
      "category": "Decade Set",
      "films": [
        "watched/pulp-fiction-1994",
        "watched/heat-1995",
        "watched/good-will-hunting-1997",
        "watched/before-sunrise-1995",
        "watched/the-shawshank-redemption-1994"
      ]
    },
    {
      "id": "rank-romance",
      "title": "Love & Roads Not Taken",
      "subtitle": "Longing, timing, and the lives we almost lived.",
      "category": "Thematic Set",
      "films": [
        "watched/in-the-mood-for-love-2000",
        "watched/eternal-sunshine-of-the-spotless-mind-2004",
        "watched/portrait-of-a-lady-on-fire-2019",
        "watched/before-sunset-2004",
        "2010-2019/her"
      ]
    },
    {
      "id": "rank-obsession",
      "title": "The Price of Obsession",
      "subtitle": "Artists pushed past the breaking point.",
      "category": "Thematic Set",
      "films": [
        "2010-2019/whiplash-2014",
        "2010-2019/black-swan",
        "2020-2026/tar-2022",
        "watched/birdman-2014",
        "2020-2026/the-brutalist"
      ]
    },
    {
      "id": "rank-neon",
      "title": "Night Drives & Sleepless Cities",
      "subtitle": "After-hours glow, speed, and urban solitude.",
      "category": "Thematic Set",
      "films": [
        "2010-2019/drive-2011",
        "2010-2019/nightcrawler",
        "2010-2019/uncut-gems",
        "watched/chungking-express-1994",
        "watched/lost-in-translation-2003"
      ]
    },
    {
      "id": "rank-scifi",
      "title": "Vast Worlds & Sci-Fi",
      "subtitle": "Cinema at cosmic scale and quiet wonder.",
      "category": "Genre Set",
      "films": [
        "watched/2001-a-space-odyssey-1968",
        "watched/blade-runner-1982",
        "watched/stalker-1979",
        "2010-2019/arrival-2016",
        "2020-2026/dune-2021"
      ]
    },
    {
      "id": "rank-asian",
      "title": "East Asian Masterworks",
      "subtitle": "Precision, poetry, and razor-sharp tension.",
      "category": "World Cinema",
      "films": [
        "watched/parasite-2019",
        "2010-2019/the-handmaiden",
        "2020-2026/drive-my-car",
        "2010-2019/burning-2018",
        "2020-2026/decision-to-leave"
      ]
    },
    {
      "id": "rank-europe",
      "title": "European Arthouse",
      "subtitle": "Intimate masterpieces across France, Poland, Italy, and Norway.",
      "category": "World Cinema",
      "films": [
        "2010-2019/three-colours-red",
        "2010-2019/le-samourai",
        "2020-2026/la-chimera",
        "2010-2019/oslo-august-31st",
        "watched/cold-war-2018"
      ]
    },
    {
      "id": "rank-animation",
      "title": "Animation With Soul",
      "subtitle": "Five animated worlds that hit just as hard as live action.",
      "category": "Genre Set",
      "films": [
        "watched/spider-man-into-the-spider-verse-2018",
        "watched/ratatouille-2007",
        "2010-2019/your-name",
        "watched/millennium-actress-2001",
        "2010-2019/coco-2017"
      ]
    },
    {
      "id": "rank-period",
      "title": "Period Elegance",
      "subtitle": "Candlelight, silk, wit, and sweeping romance.",
      "category": "Thematic Set",
      "films": [
        "watched/barry-lyndon-1975",
        "watched/amadeus-1984",
        "watched/pride-and-prejudice-2005",
        "watched/atonement-2007",
        "2010-2019/little-women-2019"
      ]
    },
    {
      "id": "rank-music",
      "title": "Lives in Music",
      "subtitle": "Jazz, folk, opera, and Broadway ambition.",
      "category": "Thematic Set",
      "films": [
        "2010-2019/inside-llewyn-davis",
        "2010-2019/la-la-land",
        "2020-2026/tick-tick-boom-2021",
        "2020-2026/a-complete-unknown",
        "2020-2026/babylon-2022"
      ]
    },
    {
      "id": "rank-mindbend",
      "title": "Labyrinths & Twists",
      "subtitle": "Films that rearrange themselves while you watch.",
      "category": "Genre Set",
      "films": [
        "watched/mulholland-drive-2001",
        "watched/memento-2000",
        "2010-2019/shutter-island",
        "watched/the-usual-suspects-1995",
        "watched/eyes-wide-shut-1999"
      ]
    },
    {
      "id": "rank-hero",
      "title": "Superheroes & Myth",
      "subtitle": "Five comic-book milestones with real directorial bite.",
      "category": "Genre Set",
      "films": [
        "watched/the-dark-knight-2008",
        "2020-2026/the-batman",
        "watched/spider-man-2-2004",
        "2010-2019/avengers-infinity-war",
        "watched/spider-man-across-the-spider-verse-2023"
      ]
    },
    {
      "id": "rank-wildcard",
      "title": "The Wildcard Five",
      "subtitle": "Five completely different wavelengths — rank without knowing what’s coming next.",
      "category": "Unexpected Mix",
      "films": [
        "watched/the-godfather-1972",
        "2020-2026/challengers",
        "watched/the-holdovers-2023",
        "watched/paris-texas-1984",
        "2020-2026/poor-things-2023"
      ]
    }
  ],
  "SACRIFICES": [
    {
      "id": "sac-chazelle",
      "category": "Director Dilemma",
      "prompt": "Damien Chazelle’s musical & Hollywood triptych.",
      "films": [
        "2010-2019/whiplash-2014",
        "2010-2019/la-la-land",
        "2020-2026/babylon-2022"
      ]
    },
    {
      "id": "sac-nolan",
      "category": "Director Dilemma",
      "prompt": "Three peaks of Christopher Nolan’s filmography.",
      "films": [
        "watched/the-dark-knight-2008",
        "2010-2019/interstellar",
        "2010-2019/inception"
      ]
    },
    {
      "id": "sac-villeneuve",
      "category": "Sci-Fi Triad",
      "prompt": "Denis Villeneuve’s three modern sci-fi monuments.",
      "films": [
        "2010-2019/arrival-2016",
        "2010-2019/blade-runner-2049",
        "2020-2026/dune-part-two"
      ]
    },
    {
      "id": "sac-fincher",
      "category": "Director Dilemma",
      "prompt": "David Fincher’s darkest obsessions.",
      "films": [
        "watched/se7en-1995",
        "watched/zodiac-2007",
        "2010-2019/the-social-network"
      ]
    },
    {
      "id": "sac-pta",
      "category": "Director Dilemma",
      "prompt": "Three titans of Paul Thomas Anderson.",
      "films": [
        "watched/there-will-be-blood-2007",
        "2010-2019/the-master-2012",
        "2010-2019/phantom-thread"
      ]
    },
    {
      "id": "sac-before",
      "category": "Trilogy Dilemma",
      "prompt": "Sacrifice one chapter of Jesse & Céline’s story.",
      "films": [
        "watched/before-sunrise-1995",
        "watched/before-sunset-2004",
        "2010-2019/before-midnight"
      ]
    },
    {
      "id": "sac-scorsese",
      "category": "Crime Canon",
      "prompt": "Three landmarks of American crime cinema.",
      "films": [
        "watched/the-godfather-1972",
        "watched/goodfellas-1990",
        "watched/taxi-driver-1976"
      ]
    },
    {
      "id": "sac-korea",
      "category": "Korean Cinema",
      "prompt": "Three dazzling South Korean masterworks.",
      "films": [
        "watched/parasite-2019",
        "2010-2019/the-handmaiden",
        "2010-2019/burning-2018"
      ]
    },
    {
      "id": "sac-kubrick",
      "category": "Director Dilemma",
      "prompt": "Three utterly distinct Stanley Kubrick worlds.",
      "films": [
        "watched/2001-a-space-odyssey-1968",
        "watched/barry-lyndon-1975",
        "watched/eyes-wide-shut-1999"
      ]
    },
    {
      "id": "sac-colours",
      "category": "Trilogy Dilemma",
      "prompt": "Krzysztof Kieślowski’s Three Colours trilogy.",
      "films": [
        "watched/three-colours-blue-1993",
        "watched/three-colours-white-1994",
        "2010-2019/three-colours-red"
      ]
    },
    {
      "id": "sac-heartbreak",
      "category": "Emotional Weight",
      "prompt": "Three devastating portraits of love and memory.",
      "films": [
        "2020-2026/aftersun",
        "2020-2026/past-lives",
        "2010-2019/manchester-by-the-sea"
      ]
    },
    {
      "id": "sac-longing",
      "category": "Modern Romance",
      "prompt": "Three timeless studies of longing and solitude.",
      "films": [
        "watched/in-the-mood-for-love-2000",
        "watched/eternal-sunshine-of-the-spotless-mind-2004",
        "2010-2019/her"
      ]
    },
    {
      "id": "sac-2023",
      "category": "Awards Season",
      "prompt": "Three beloved 2023 festival & awards triumphs.",
      "films": [
        "2020-2026/anatomy-of-a-fall",
        "watched/the-holdovers-2023",
        "2020-2026/poor-things-2023"
      ]
    },
    {
      "id": "sac-2024",
      "category": "Grand Ambition",
      "prompt": "Three towering contemporary epics.",
      "films": [
        "2020-2026/oppenheimer-2023",
        "2020-2026/the-brutalist",
        "2020-2026/killers-of-the-flower-moon"
      ]
    },
    {
      "id": "sac-animation",
      "category": "Animation Classics",
      "prompt": "Three animated masterpieces across three styles.",
      "films": [
        "watched/spider-man-into-the-spider-verse-2018",
        "watched/ratatouille-2007",
        "2010-2019/your-name"
      ]
    },
    {
      "id": "sac-thrillers",
      "category": "Edge of Your Seat",
      "prompt": "Three razor-sharp 2010s psychological thrillers.",
      "films": [
        "2010-2019/prisoners",
        "2010-2019/gone-girl",
        "2010-2019/nightcrawler"
      ]
    },
    {
      "id": "sac-melville",
      "category": "French Noir",
      "prompt": "Jean-Pierre Melville’s immaculate noir triptych.",
      "films": [
        "2010-2019/le-samourai",
        "watched/le-cercle-rouge-1970",
        "watched/army-of-shadows-1969"
      ]
    },
    {
      "id": "sac-trier",
      "category": "Oslo & Beyond",
      "prompt": "Three chapters of Joachim Trier’s cinema.",
      "films": [
        "2010-2019/oslo-august-31st",
        "2020-2026/the-worst-person-in-the-world",
        "2020-2026/sentimental-value-2025"
      ]
    },
    {
      "id": "sac-wes",
      "category": "Worlds by Design",
      "prompt": "Three meticulously crafted Wes Anderson dioramas.",
      "films": [
        "2010-2019/the-grand-budapest-hotel",
        "2020-2026/the-french-dispatch-of-the-liberty-kansas",
        "2020-2026/asteroid-city"
      ]
    },
    {
      "id": "sac-obsession",
      "category": "Artistic Madness",
      "prompt": "Three portraits of perfectionism devouring the artist.",
      "films": [
        "2010-2019/black-swan",
        "watched/birdman-2014",
        "2020-2026/tar-2022"
      ]
    },
    {
      "id": "sac-heroes",
      "category": "Masked Legends",
      "prompt": "Three landmark superhero films.",
      "films": [
        "watched/the-dark-knight-2008",
        "2020-2026/the-batman",
        "watched/spider-man-2-2004"
      ]
    },
    {
      "id": "sac-war",
      "category": "War & Immersion",
      "prompt": "Three visceral portraits of survival in war.",
      "films": [
        "watched/saving-private-ryan-1998",
        "2010-2019/1917",
        "2010-2019/dunkirk-2017"
      ]
    },
    {
      "id": "sac-school",
      "category": "Mentors & Youth",
      "prompt": "Three deeply human stories of teachers and students.",
      "films": [
        "watched/dead-poets-society-1989",
        "watched/good-will-hunting-1997",
        "watched/the-holdovers-2023"
      ]
    },
    {
      "id": "sac-period",
      "category": "Literary Romance",
      "prompt": "Three luminous literary period adaptations.",
      "films": [
        "watched/pride-and-prejudice-2005",
        "watched/atonement-2007",
        "2010-2019/little-women-2019"
      ]
    },
    {
      "id": "sac-queer-cinema",
      "category": "Tender Cinema",
      "prompt": "Three luminous portraits of desire and identity.",
      "films": [
        "2010-2019/moonlight-2016",
        "watched/portrait-of-a-lady-on-fire-2019",
        "watched/call-me-by-your-name-2017"
      ]
    },
    {
      "id": "sac-street",
      "category": "Electric Crime",
      "prompt": "Three kinetic, neon-drenched crime rides.",
      "films": [
        "2010-2019/drive-2011",
        "2010-2019/uncut-gems",
        "watched/heat-1995"
      ]
    },
    {
      "id": "sac-dream",
      "category": "Surreal Cinema",
      "prompt": "Three hypnotic journeys into dream logic.",
      "films": [
        "watched/mulholland-drive-2001",
        "watched/stalker-1979",
        "watched/lost-highway-1997"
      ]
    },
    {
      "id": "sac-wkw-jp",
      "category": "Poetic Cinema",
      "prompt": "Three quiet, unforgettable East Asian classics.",
      "films": [
        "watched/chungking-express-1994",
        "2020-2026/drive-my-car",
        "2020-2026/decision-to-leave"
      ]
    },
    {
      "id": "sac-90s-icons",
      "category": "1990s Titans",
      "prompt": "Three untouchable 1990s crowd favourites.",
      "films": [
        "watched/pulp-fiction-1994",
        "watched/fight-club-1999",
        "watched/the-shawshank-redemption-1994"
      ]
    },
    {
      "id": "sac-sorkin",
      "category": "Fast Talkers",
      "prompt": "Three electrifying scripts about ambition and genius.",
      "films": [
        "2010-2019/the-social-network",
        "2010-2019/moneyball",
        "2010-2019/steve-jobs"
      ]
    }
  ]
};
  // A second, manually curated reading of every plot/review clue. Challenge
  // omits celebrity names, conspicuous objects and direct title giveaways;
  // the original Classic questions remain available for casual players.
  const challengePlots = {
    'badly-whiplash': 'A student treats a car accident as a scheduling inconvenience and still tries to make the gig.',
    'badly-interstellar': 'A father takes a job so far from home that one unexpectedly short delay costs him his children’s entire youth.',
    'badly-parasite': 'One household turns a private tutoring appointment into a very ambitious family recruitment plan.',
    'badly-ratatouille': 'A restaurant puts its least qualified employee under the direction of a consultant who cannot appear in public.',
    'badly-inception': 'A team takes an extremely roundabout approach to convincing a businessman to make one ordinary career decision.',
    'badly-her': 'An employee who writes other people’s intimate letters discovers his own relationship has an unusually large mailing list.',
    'badly-phantom-thread': 'A perfectionist finally learns to accept being looked after, although his partner’s methods would alarm a restaurant inspector.',
    'badly-banshees': 'A man attempts a very small social reset; an avoidable argument becomes an island-wide problem.',
    'badly-arrival': 'An expert discovers that accepting a new grammar makes an earlier family decision impossible to change.',
    'badly-budapest': 'An expensive inheritance makes a hospitality worker responsible for a painting, an escape plan and a rather long job reference.',
    'badly-twbb': 'A businessman adopts a family-friendly public image and spends years competing with a local preacher over the same piece of ground.',
    'badly-la-la-land': 'Two ambitious people spend a season helping each other get the lives that will eventually separate them.',
    'badly-dune': 'A family accepts a new posting without reading the fine print; its youngest heir inherits a very complicated local dispute.',
    'badly-social-network': 'A college friendship becomes a series of meetings in which every percentage point has to be explained to a lawyer.',
    'badly-uncut-gems': 'A man receives an unexpectedly valuable delivery and immediately finds too many ways to borrow against it.',
    'badly-before-sunrise': 'A stranger proposes a temporary stopover; the resulting itinerary relies almost entirely on walking and conversation.',
    'badly-truman-alt-eternal': 'A customer tries to cancel a service midway through its overnight appointment by hiding parts of himself where the technicians will not look.',
    'badly-moneyball': 'A department with a shrinking budget stops hiring for appearances and discovers that its colleagues dislike the new performance metrics.',
    'badly-menu': 'A group arrives for a carefully sequenced event whose host has prepared highly personalized feedback for everyone.',
    'badly-prestige': 'Two entertainers respond to professional jealousy by investing in an unnecessarily punishing interpretation of the same impossible trick.',
    'badly-tar': 'A meticulous public figure finds that controlling a rehearsal is far easier than controlling the circulation of a few private incidents.',
    'badly-holdovers': 'An institution’s holiday staffing problem leaves three people stuck with one another and very little festive cheer.',
    'badly-nightcrawler': 'A job seeker discovers an industry that pays more when he arrives before everyone else, then starts helping the schedule along.',
    'badly-challengers': 'An exceptionally talented coach spends years trying to make two colleagues play their best against one another, for reasons that are not entirely professional.',
    'badly-memento': 'A man builds his entire investigation out of instructions left by a person he cannot reliably remember being.',
    'badly-gone-girl': 'A couple’s annual tradition turns into a negotiation over which version of their marriage the public will believe.',
    'badly-drive-my-car': 'A bereaved director gets an assigned driver and discovers that rehearsing someone else’s words can make a long commute surprisingly personal.',
    'badly-amadeus': 'A court employee gives an account of a rival whose easiest work made his own lifelong discipline feel like an insult.',
    'badly-2001': 'An expensive research assignment suffers from a supervisor who is a little too committed to protecting the mission briefing.',
    'badly-up': 'A retired homeowner refuses a relocation plan and finds himself responsible for a junior visitor and an overdue promise.',
    'badly-drive': 'A very punctual contractor makes an exception to his usual five-minute arrangement because he has become fond of the neighbours.',
    'badly-poor-things': 'A sheltered young person leaves an eccentric guardian, travels with a vain companion and insists on forming her own opinions about everything.',
    'badly-inside-llewyn': 'A musician with no fixed address repeatedly returns to the same few people, hoping that this time the performance will change his luck.',
    'badly-fight-club': 'A white-collar employee finally finds a community, only to discover that its offshoot has stopped asking him for permission.',
    'badly-good-will-hunting': 'A university cleaner receives an unexpected career opportunity but keeps finding ways to avoid the interviews.',
    'badly-1917': 'A pair of messengers must cross a landscape whose apparent retreat makes a deadline especially dangerous.',
    'badly-your-name': 'Two people start keeping records for one another, then discover their calendars do not agree about when their appointments occurred.',
    'badly-anatomy': 'An investigation turns ordinary household conversations into evidence and makes a child responsible for choosing which story to inhabit.',
    'badly-oppenheimer': 'An old group project returns to haunt its organizer after the people who asked for the work begin questioning his loyalties.',
    'badly-catch-me': 'A young runaway changes professions whenever his paperwork catches up with him, to the growing frustration of one persistent correspondent.',
    'badly-walter-mitty': 'A missing item forces an unadventurous employee to leave the office, and the idealized life he rehearses gradually becomes unnecessary.',
    'badly-saltburn': 'A scholarship student receives an invitation to spend the holidays with a fashionable classmate and takes the concept of belonging far too seriously.'
  };
  const challengeReviews = {
    'rev-whiplash': 'The cutting turns rehearsal into combat. Its last performance refuses to tell us whether technical perfection is a triumph or a surrender.',
    'rev-la-la-land': 'The fantasy of artistic success only becomes devastating once the film allows us to see the beautiful life that its achievement made impossible.',
    'rev-aftersun': 'A holiday becomes less a narrative than a fragment of memory, reexamined by a daughter who cannot recover everything the camera failed to capture.',
    'rev-dune2': 'What begins as the promise of a messiah becomes a disturbing study of the machinery that produces one. Scale never excuses the moral cost.',
    'rev-social': 'The film treats authorship as a contested legal event, while the speed of its conversations makes the isolation at its centre feel even more severe.',
    'rev-uncut': 'Its overlapping sound and relentless forward motion make even a locked door feel like a financial instrument. The ecstatic final release is terrifying.',
    'rev-before-sunset': 'The movement through a city is almost indistinguishable from a conversation running out of time. The smallest domestic gesture becomes a decision.',
    'rev-in-the-mood': 'Repetition, fabric and narrow corridors make longing visible. What stays unspoken matters more than any resolution the characters could have chosen.',
    'rev-portrait': 'The act of looking is both the film’s romance and its structure. A painting asks what memory can preserve after a person is no longer within reach.',
    'rev-parasite': 'The house is not a background but an instrument of class. Every new threshold alters the genre as well as the balance of power.',
    'rev-br2049': 'A manufactured life looks for meaning in memory rather than origin. Monumental spaces and tiny acts of tenderness finally reduce the question of identity to a choice.',
    'rev-challengers': 'It cuts across time as if passing momentum between competitors, turning a triangle of desire into a contest none of the three can win alone.',
    'rev-twbb': 'Its great subject is accumulation: land, capital, language and resentment. Every scene chips away at the possibility that the protagonist might still need another person.',
    'rev-barry-lyndon': 'A painstakingly lit world regards social ascent with the cool distance of a painted history. Its narrative voice makes ambition sound like an epitaph.',
    'rev-prisoners': 'The procedural becomes a trap for the viewer’s own moral certainty, with each narrowing circle of suspicion making an impatient decision feel more unbearable.',
    'rev-ratatouille': 'A story about creation finds its most generous argument in the person initially hired to judge it. Taste is treated as memory rather than status.',
    'rev-spiderverse': 'Movement, texture and the very rhythm of its animation turn coming-of-age into an aesthetic argument: a new hero must find his own way of moving.',
    'rev-mulholland': 'Its first dream of a city and its later disillusion seem to explain one another without ever quite fitting. The logic is emotional before it is narrative.',
    'rev-drive': 'The silence has a choreography all its own. Romantic restraint and abrupt violence belong to the same fantasy of being someone’s rescuer.',
    'rev-manchester': 'The screenplay is unusually brave about grief that cannot be converted into a revelation. Its withheld resolution is the point, not an omission.',
    'rev-worst-person': 'A chaptered portrait of indecision keeps refusing to freeze its heroine into the person she thought she would become. Its romantic exhilaration is inseparable from time.',
    'rev-handmaiden': 'The same rooms become different spaces each time the narration changes hands. Voyeurism is gradually redirected into an elaborate act of escape.',
    'rev-holdovers': 'Its period texture is less important than its modest generosity. A near-empty institution becomes a temporary home for people abandoned by ordinary holiday rituals.',
    'rev-zodiac': 'A film about obsession deliberately withholds the satisfaction usually promised by a procedural. Material evidence accumulates while certainty recedes.',
    'rev-tar': 'The long, confident sentences and carefully controlled public spaces establish authority before stray sounds and displaced details begin to dismantle it.',
    'rev-prestige': 'The structure performs the illusion itself. Artistic acclaim is purchased through repetition, secrecy and a willingness to sacrifice the life outside the stage.',
    'rev-past-lives': 'A reunion is allowed to remain an encounter rather than a solution. Distance, language and time inhabit the pauses between the three adults.',
    'rev-chungking': 'The city is experienced as overlapping rhythms of solitude: small shops, repeated songs and objects invested with the feelings no one quite admits.',
    'rev-babylon': 'Its excess is not simply nostalgia. The movie celebrates a medium while showing the human wreckage produced every time its industry reinvents itself.',
    'rev-eternal': 'The unstable physical spaces of memory make an intimate decision into a visual journey. The film finds romance in recognizing a cycle rather than escaping it.',
    'rev-brutalist': 'Architectural scale and the narrow demands of patronage are in constant tension. The question of who owns a work becomes inseparable from exile.',
    'rev-heat': 'The film locates an unexpected likeness between two men defined by opposing professions. Its empty urban spaces make their private attachments look precarious.'
  };
  BANK.BADLY.forEach(row => { row.challengeClue = challengePlots[row.id] || row.clue; });
  BANK.REVIEWS.forEach(row => { row.challengeReview = challengeReviews[row.id] || row.review; });
  if (typeof module !== 'undefined' && module.exports) module.exports = BANK;
  else window.ArchiveExpansionBank = BANK;
})();
