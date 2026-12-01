/* Curated question bank & colorful illustrated SVG sticker library for Fragments ("Three clues. One film.").
   Visual distribution across 203 curated films:
   - 102 (50.2%) emoji-only (colorful native emojis)
   - 51 (25.1%) mixed emojis & words
   - 30 (14.8%) colorful illustrated visual stickers/objects
   - 20 (9.9%) word-only (abstract/editorial concepts)
   Kept separate from UI logic so entries can be audited, tested, and extended independently. */
(() => {
  'use strict';

  // 64x64 colorful cinema object stickers rendered with warm archival palette & crisp die-cut depth.
  const STICKERS = {
  "spinning_top": "<ellipse cx=\"32\" cy=\"54\" rx=\"16\" ry=\"3.5\" fill=\"#000\" opacity=\".32\"/><path d=\"M32 10v8\" stroke=\"#e4cfb1\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M16 24h32L32 52 16 24Z\" fill=\"#b9a388\" stroke=\"#231d18\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M32 24h16L32 52V24Z\" fill=\"#8b765f\" opacity=\".55\"/><ellipse cx=\"32\" cy=\"24\" rx=\"16\" ry=\"5\" fill=\"#e9d8be\" stroke=\"#231d18\" stroke-width=\"2\"/><path d=\"M22 24h20\" stroke=\"#856f59\" stroke-width=\"1.5\" opacity=\".7\"/>",
  "dream_briefcase": "<rect x=\"10\" y=\"20\" width=\"44\" height=\"30\" rx=\"4\" fill=\"#4f5761\" stroke=\"#1c1916\" stroke-width=\"2.2\"/><path d=\"M24 20v-5c0-2 1.5-3.5 3.5-3.5h9c2 0 3.5 1.5 3.5 3.5v5\" fill=\"none\" stroke=\"#c8b393\" stroke-width=\"3\"/><rect x=\"14\" y=\"25\" width=\"36\" height=\"20\" rx=\"2\" fill=\"#2d333a\"/><circle cx=\"23\" cy=\"35\" r=\"5\" fill=\"#d9a44a\" stroke=\"#1c1916\" stroke-width=\"1.6\"/><path d=\"M31 31h14M31 36h10M31 41h13\" stroke=\"#9ac2c9\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"44\" cy=\"36\" r=\"2.2\" fill=\"#e05c47\"/>",
  "folding_city": "<path d=\"M8 48L24 38h28L38 48H8Z\" fill=\"#708090\" stroke=\"#1e1a17\" stroke-width=\"2\"/><path d=\"M24 38V14l26-4v28H24Z\" fill=\"#c7b59a\" stroke=\"#1e1a17\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"29\" y=\"18\" width=\"5\" height=\"7\" fill=\"#3a4a5a\"/><rect x=\"38\" y=\"17\" width=\"5\" height=\"7\" fill=\"#3a4a5a\"/><rect x=\"29\" y=\"28\" width=\"5\" height=\"7\" fill=\"#3a4a5a\"/><rect x=\"38\" y=\"27\" width=\"5\" height=\"7\" fill=\"#d99a4e\"/><path d=\"M12 45h22\" stroke=\"#f0d9a8\" stroke-width=\"2\" stroke-dasharray=\"4 3\"/>",
  "monolith": "<rect x=\"19\" y=\"8\" width=\"26\" height=\"48\" rx=\"1.5\" fill=\"#171619\" stroke=\"#d8c3a2\" stroke-width=\"2\"/><path d=\"M23 12v40\" stroke=\"#ffffff\" stroke-width=\"1.4\" opacity=\".2\"/><circle cx=\"48\" cy=\"18\" r=\"5.5\" fill=\"#e5b869\"/><path d=\"M8 54h48\" stroke=\"#8f7c66\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
  "hal_eye": "<rect x=\"13\" y=\"8\" width=\"38\" height=\"48\" rx=\"6\" fill=\"#25272b\" stroke=\"#9ea4ad\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"30\" r=\"14\" fill=\"#111\" stroke=\"#b5bbc4\" stroke-width=\"2.5\"/><circle cx=\"32\" cy=\"30\" r=\"9.5\" fill=\"#b81d18\"/><circle cx=\"32\" cy=\"30\" r=\"5\" fill=\"#ff4d2e\"/><circle cx=\"32\" cy=\"30\" r=\"2.2\" fill=\"#ffe89c\"/><path d=\"M24 22c3-2.5 8-3 12-1\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".55\"/>",
  "space_helmet": "<path d=\"M14 36c0-13 7.5-22 18-22s18 9 18 22v10H14V36Z\" fill=\"#d94e34\" stroke=\"#1f1916\" stroke-width=\"2.2\"/><rect x=\"19\" y=\"23\" width=\"26\" height=\"15\" rx=\"6\" fill=\"#1d2b3a\" stroke=\"#e3d5bf\" stroke-width=\"2\"/><path d=\"M23 27c4-2 10-2 14 0\" stroke=\"#7ec8e3\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".75\"/><rect x=\"12\" y=\"45\" width=\"40\" height=\"7\" rx=\"3\" fill=\"#dcd3c6\" stroke=\"#1f1916\" stroke-width=\"2\"/>",
  "voight_eye": "<path d=\"M6 32c7-11 16-16 26-16s19 5 26 16c-7 11-16 16-26 16S13 43 6 32Z\" fill=\"#efe6d8\" stroke=\"#1e1a17\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"32\" r=\"12\" fill=\"#3b8298\" stroke=\"#1e1a17\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"5.5\" fill=\"#14181d\"/><circle cx=\"36\" cy=\"28\" r=\"2.5\" fill=\"#ff9f43\"/><circle cx=\"27\" cy=\"35\" r=\"1.4\" fill=\"#fff\"/>",
  "origami_unicorn": "<path d=\"M12 40l14-7 6-19 7 15 13 4-11 8 3 11-13-7-19-5Z\" fill=\"#d7dde6\" stroke=\"#1f2328\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M32 14l-5 24 14 3-9-27Z\" fill=\"#aeb9c7\"/><path d=\"M32 14l-9-6 7 10\" fill=\"#f6e7c1\" stroke=\"#1f2328\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>",
  "neon_umbrella": "<path d=\"M10 31c0-11 9.8-19 22-19s22 8 22 19H10Z\" fill=\"#2c7da0\" stroke=\"#162129\" stroke-width=\"2.2\"/><path d=\"M19 31c2-9 7-17 13-19 6 2 11 10 13 19\" fill=\"#56cfe1\" opacity=\".6\"/><path d=\"M32 12v36c0 3.5-2.5 5.5-5.5 5.5s-5-2-5-4.5\" fill=\"none\" stroke=\"#80ffdb\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M12 10l-2 5M52 12l-2 5M44 7l-2 5\" stroke=\"#72efdd\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
  "gold_briefcase": "<path d=\"M12 28L32 8l20 20H12Z\" fill=\"#ffd166\" opacity=\".48\"/><rect x=\"10\" y=\"26\" width=\"44\" height=\"28\" rx=\"3.5\" fill=\"#3a2c22\" stroke=\"#1a1410\" stroke-width=\"2.2\"/><path d=\"M24 26v-5c0-1.8 1.5-3 3.2-3h9.6c1.7 0 3.2 1.2 3.2 3v5\" fill=\"none\" stroke=\"#d4af37\" stroke-width=\"2.8\"/><rect x=\"14\" y=\"34\" width=\"36\" height=\"4\" fill=\"#ffb703\"/><rect x=\"28\" y=\"32\" width=\"8\" height=\"8\" rx=\"1.5\" fill=\"#ffd166\" stroke=\"#1a1410\" stroke-width=\"1.6\"/>",
  "gold_watch": "<rect x=\"25\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" fill=\"#6b4423\" stroke=\"#1b1510\" stroke-width=\"1.8\"/><rect x=\"25\" y=\"46\" width=\"14\" height=\"12\" rx=\"2\" fill=\"#6b4423\" stroke=\"#1b1510\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"16\" fill=\"#e6b84c\" stroke=\"#1b1510\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"32\" r=\"12\" fill=\"#fbf3df\"/><path d=\"M32 24v8l6 3.5\" stroke=\"#1b1510\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"32\" r=\"1.8\" fill=\"#c9402d\"/>",
  "cherry_shake": "<path d=\"M20 24h24l-3.5 30H23.5L20 24Z\" fill=\"#f7cad0\" stroke=\"#1f1816\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M18 24c2-6 7-9 14-9s12 3 14 9H18Z\" fill=\"#fff8f0\" stroke=\"#1f1816\" stroke-width=\"2\"/><path d=\"M36 16l6-9\" stroke=\"#e63946\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"31\" cy=\"13\" r=\"4\" fill=\"#d90429\" stroke=\"#1f1816\" stroke-width=\"1.6\"/><path d=\"M23 34h18\" stroke=\"#ff8fab\" stroke-width=\"2.5\"/>",
  "green_code": "<rect x=\"10\" y=\"10\" width=\"44\" height=\"44\" rx=\"5\" fill=\"#0c1a12\" stroke=\"#38b000\" stroke-width=\"2.2\"/><path d=\"M19 17v28M27 21v24M36 15v32M45 19v22\" stroke=\"#70e000\" stroke-width=\"2.4\" stroke-dasharray=\"4 4\" stroke-linecap=\"round\"/><circle cx=\"19\" cy=\"45\" r=\"2\" fill=\"#ccff33\"/><circle cx=\"36\" cy=\"47\" r=\"2\" fill=\"#ccff33\"/>",
  "red_blue_pills": "<g transform=\"rotate(-26 22 34)\"><rect x=\"13\" y=\"22\" width=\"14\" height=\"26\" rx=\"7\" fill=\"#e63946\" stroke=\"#1a1513\" stroke-width=\"2\"/><path d=\"M13 35h14\" stroke=\"#1a1513\" stroke-width=\"1.8\"/><path d=\"M17 26v6\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".6\"/></g><g transform=\"rotate(24 43 32)\"><rect x=\"36\" y=\"19\" width=\"14\" height=\"26\" rx=\"7\" fill=\"#219ebc\" stroke=\"#1a1513\" stroke-width=\"2\"/><path d=\"M36 32h14\" stroke=\"#1a1513\" stroke-width=\"1.8\"/><path d=\"M40 23v6\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".6\"/></g>",
  "dark_shades": "<ellipse cx=\"20\" cy=\"34\" rx=\"11\" ry=\"7.5\" fill=\"#121417\" stroke=\"#b8c0cc\" stroke-width=\"2\"/><ellipse cx=\"44\" cy=\"34\" rx=\"11\" ry=\"7.5\" fill=\"#121417\" stroke=\"#b8c0cc\" stroke-width=\"2\"/><path d=\"M31 33h2M9 32l4-8M55 32l-4-8\" stroke=\"#b8c0cc\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M14 31l7-2M38 31l7-2\" stroke=\"#52b788\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".85\"/>",
  "room_237_key": "<rect x=\"12\" y=\"14\" width=\"22\" height=\"36\" rx=\"4\" fill=\"#a43025\" stroke=\"#1d1614\" stroke-width=\"2.2\"/><text x=\"23\" y=\"36\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#f3d59b\" font-family=\"sans-serif\">237</text><circle cx=\"46\" cy=\"22\" r=\"7\" fill=\"#e0b45c\" stroke=\"#1d1614\" stroke-width=\"2\"/><path d=\"M46 29v21M46 43h6M46 48h5\" stroke=\"#e0b45c\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>",
  "vintage_typewriter": "<rect x=\"18\" y=\"10\" width=\"28\" height=\"19\" rx=\"1.5\" fill=\"#f4ebd9\" stroke=\"#1d1815\" stroke-width=\"2\"/><path d=\"M22 15h20M22 20h18M22 25h14\" stroke=\"#5a4f45\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><rect x=\"9\" y=\"27\" width=\"46\" height=\"25\" rx=\"4\" fill=\"#3c5a64\" stroke=\"#1d1815\" stroke-width=\"2.2\"/><circle cx=\"19\" cy=\"38\" r=\"2.2\" fill=\"#f0e3cc\"/><circle cx=\"27\" cy=\"38\" r=\"2.2\" fill=\"#f0e3cc\"/><circle cx=\"35\" cy=\"38\" r=\"2.2\" fill=\"#f0e3cc\"/><circle cx=\"43\" cy=\"38\" r=\"2.2\" fill=\"#f0e3cc\"/><rect x=\"21\" y=\"44\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#d9b26f\"/>",
  "fire_axe": "<path d=\"M16 52L43 15\" stroke=\"#c58f55\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><path d=\"M35 12c9 1 16 7 17 15-8 3-15 1-22-5l5-10Z\" fill=\"#c92a2a\" stroke=\"#1d1614\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M45 17c3 2.5 5 6 5 9\" stroke=\"#f0f4f8\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
  "coffee_cup": "<path d=\"M18 22h28l-4 32H22l-4-32Z\" fill=\"#f2e9dc\" stroke=\"#1d1815\" stroke-width=\"2.2\"/><rect x=\"15\" y=\"15\" width=\"34\" height=\"7\" rx=\"2\" fill=\"#d9cfc0\" stroke=\"#1d1815\" stroke-width=\"2\"/><rect x=\"19.5\" y=\"31\" width=\"25\" height=\"12\" fill=\"#2d6a4f\"/><circle cx=\"32\" cy=\"37\" r=\"4\" fill=\"#f2e9dc\"/>",
  "pink_soap": "<rect x=\"10\" y=\"18\" width=\"44\" height=\"28\" rx=\"9\" fill=\"#f2849e\" stroke=\"#24161a\" stroke-width=\"2.2\"/><rect x=\"15\" y=\"23\" width=\"34\" height=\"18\" rx=\"5\" fill=\"#f7a1b5\" stroke=\"#d45d79\" stroke-width=\"1.6\"/><path d=\"M22 32h20\" stroke=\"#fff0f3\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
  "boxing_ring": "<path d=\"M32 8v12\" stroke=\"#c9b497\" stroke-width=\"2.5\"/><path d=\"M22 24c0-5.5 4.5-10 10-10s10 4.5 10 10c0 4-2.5 7-4 9H26c-1.5-2-4-5-4-9Z\" fill=\"#ffd166\" stroke=\"#1d1815\" stroke-width=\"2\"/><rect x=\"26\" y=\"33\" width=\"12\" height=\"5\" rx=\"1.5\" fill=\"#9a9da3\" stroke=\"#1d1815\" stroke-width=\"1.6\"/><path d=\"M14 48h36M14 54h36\" stroke=\"#d94e34\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>",
  "flux_cap": "<rect x=\"13\" y=\"10\" width=\"38\" height=\"44\" rx=\"5\" fill=\"#464c54\" stroke=\"#1a1c1e\" stroke-width=\"2.2\"/><path d=\"M22 20l10 13 10-13M32 33v15\" fill=\"none\" stroke=\"#ffbe0b\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"22\" cy=\"20\" r=\"3.2\" fill=\"#e63946\"/><circle cx=\"42\" cy=\"20\" r=\"3.2\" fill=\"#e63946\"/><circle cx=\"32\" cy=\"48\" r=\"3.2\" fill=\"#e63946\"/>",
  "clock_tower": "<rect x=\"16\" y=\"16\" width=\"32\" height=\"40\" rx=\"2\" fill=\"#d9cbb6\" stroke=\"#1d1815\" stroke-width=\"2.2\"/><path d=\"M12 18L32 7l20 11H12Z\" fill=\"#7c5d47\" stroke=\"#1d1815\" stroke-width=\"2\"/><circle cx=\"32\" cy=\"34\" r=\"11\" fill=\"#fff8eb\" stroke=\"#1d1815\" stroke-width=\"2\"/><path d=\"M32 34l-6-4M32 34l4-7\" stroke=\"#1d1815\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M47 10l-6 10h6l-7 11\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
  "speed_88": "<rect x=\"8\" y=\"16\" width=\"48\" height=\"32\" rx=\"5\" fill=\"#18191c\" stroke=\"#8d99ae\" stroke-width=\"2.4\"/><text x=\"32\" y=\"39\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"700\" fill=\"#ff5400\" font-family=\"monospace\">88</text><path d=\"M14 52h36\" stroke=\"#ff9f1c\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
  "amber_fossil": "<ellipse cx=\"32\" cy=\"32\" rx=\"18\" ry=\"23\" fill=\"#e88d14\" stroke=\"#291704\" stroke-width=\"2.2\"/><ellipse cx=\"29\" cy=\"28\" rx=\"11\" ry=\"15\" fill=\"#ffbe3b\" opacity=\".55\"/><path d=\"M24 30l16 4M28 24l6 15M37 25l-9 13\" stroke=\"#3c1e05\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><ellipse cx=\"32\" cy=\"32\" rx=\"4\" ry=\"2.2\" fill=\"#3c1e05\"/>",
  "water_ripples": "<path d=\"M16 14h32l-4 38H20l-4-38Z\" fill=\"#8ecae6\" opacity=\".35\" stroke=\"#d8e8f2\" stroke-width=\"2.2\"/><ellipse cx=\"32\" cy=\"26\" rx=\"13\" ry=\"4.5\" fill=\"#48cae4\" stroke=\"#caf0f8\" stroke-width=\"1.8\"/><ellipse cx=\"32\" cy=\"26\" rx=\"7\" ry=\"2.2\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.8\"/>",
  "dino_track": "<path d=\"M32 48c-7 0-12-4-12-10 0-4 2-7 5-8l-8-14c-1-2 1-4 3-3l9 9 2-13c.5-2 3.5-2 4 0l2 13 9-9c2-1 4 1 3 3l-8 14c3 1 5 4 5 8 0 6-5 10-12 10Z\" fill=\"#7f5539\" stroke=\"#24170f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>",
  "tornado_house": "<path d=\"M14 14h36c-2 8-10 10-12 18s-4 14-6 22c-3-8-6-14-8-22s-10-10-10-18Z\" fill=\"#8d99ae\" stroke=\"#1f242c\" stroke-width=\"2.2\"/><path d=\"M18 22h28M22 31h20M26 40h12\" stroke=\"#edf2f4\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".7\"/><rect x=\"40\" y=\"13\" width=\"11\" height=\"9\" fill=\"#d4a373\" stroke=\"#1f1814\" stroke-width=\"1.8\"/><path d=\"M38 14l7.5-6 7.5 6\" fill=\"#bc4749\" stroke=\"#1f1814\" stroke-width=\"1.6\"/>",
  "yellow_brick": "<path d=\"M10 52C16 36 28 32 32 14h8c-2 18 10 22 14 38H10Z\" fill=\"#f4c430\" stroke=\"#241c08\" stroke-width=\"2.2\"/><path d=\"M22 36h20M16 44h32M27 26h12\" stroke=\"#b07d12\" stroke-width=\"2\"/><path d=\"M32 14v38\" stroke=\"#b07d12\" stroke-width=\"1.6\"/>",
  "ruby_slippers": "<path d=\"M10 38c6 0 11-5 14-14l6 3c2 7 7 11 16 11 4 0 8 2 8 6v4H10V38Z\" fill=\"#d90429\" stroke=\"#21060b\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M10 46h44v4H10z\" fill=\"#8d0801\"/><circle cx=\"38\" cy=\"36\" r=\"3\" fill=\"#ffccd5\"/><circle cx=\"24\" cy=\"39\" r=\"1.5\" fill=\"#fff\"/><circle cx=\"31\" cy=\"41\" r=\"1.5\" fill=\"#fff\"/>",
  "round_door": "<circle cx=\"32\" cy=\"32\" r=\"21\" fill=\"#4f772d\" stroke=\"#211a14\" stroke-width=\"2.5\"/><circle cx=\"32\" cy=\"32\" r=\"17\" fill=\"#6a994e\" stroke=\"#31572c\" stroke-width=\"2\"/><path d=\"M24 16v32M32 15v34M40 16v32\" stroke=\"#31572c\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"3.5\" fill=\"#f4c430\" stroke=\"#211a14\" stroke-width=\"1.6\"/>",
  "one_ring": "<circle cx=\"32\" cy=\"32\" r=\"18\" fill=\"none\" stroke=\"#e9b44c\" stroke-width=\"8\"/><circle cx=\"32\" cy=\"32\" r=\"22\" fill=\"none\" stroke=\"#231908\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"14\" fill=\"none\" stroke=\"#231908\" stroke-width=\"1.8\"/><path d=\"M21 20c5-4 14-4 20 0M22 44c6 4 14 4 20 0\" stroke=\"#ff5400\" stroke-width=\"2\" stroke-dasharray=\"3 2.5\" stroke-linecap=\"round\"/>",
  "elven_leaf": "<path d=\"M32 10c14 7 18 22 10 35-6 6-14 8-20 6-6-10-4-27 10-41Z\" fill=\"#52b788\" stroke=\"#14291d\" stroke-width=\"2.2\"/><path d=\"M32 13v39M32 24l9-4M32 33l10-3M32 30l-9-3\" stroke=\"#d8f3dc\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>",
  "red_lantern": "<rect x=\"18\" y=\"16\" width=\"28\" height=\"34\" rx=\"11\" fill=\"#d62828\" stroke=\"#240b0b\" stroke-width=\"2.2\"/><path d=\"M18 25h28M18 33h28M18 41h28\" stroke=\"#9b1b1b\" stroke-width=\"1.8\"/><rect x=\"24\" y=\"11\" width=\"16\" height=\"5\" rx=\"1.5\" fill=\"#2b2623\"/><rect x=\"24\" y=\"50\" width=\"16\" height=\"5\" rx=\"1.5\" fill=\"#2b2623\"/><circle cx=\"32\" cy=\"33\" r=\"5\" fill=\"#fcbf49\" opacity=\".85\"/>",
  "no_face_mask": "<path d=\"M18 16c0-4 6-7 14-7s14 3 14 7v28c0 7-6 11-14 11s-14-4-14-11V16Z\" fill=\"#1c1c21\" stroke=\"#c8c2ba\" stroke-width=\"1.8\"/><ellipse cx=\"32\" cy=\"28\" rx=\"9\" ry=\"12\" fill=\"#f8f4ec\"/><path d=\"M26 24h4M34 24h4M28 33h8\" stroke=\"#1c1c21\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M27 19v3M37 19v3M27 28v3M37 28v3\" stroke=\"#9b72aa\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
  "sea_tram": "<rect x=\"10\" y=\"16\" width=\"44\" height=\"26\" rx=\"4\" fill=\"#c84b31\" stroke=\"#1f1714\" stroke-width=\"2.2\"/><rect x=\"15\" y=\"21\" width=\"10\" height=\"10\" rx=\"1.5\" fill=\"#ffe599\"/><rect x=\"27\" y=\"21\" width=\"10\" height=\"10\" rx=\"1.5\" fill=\"#ffe599\"/><rect x=\"39\" y=\"21\" width=\"10\" height=\"10\" rx=\"1.5\" fill=\"#ffe599\"/><path d=\"M6 48c7-3 14-3 21 0s14 3 21 0 7-2 10 0\" stroke=\"#48cae4\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>",
  "adventure_book": "<rect x=\"13\" y=\"12\" width=\"38\" height=\"40\" rx=\"3\" fill=\"#b07d4f\" stroke=\"#22180f\" stroke-width=\"2.2\"/><rect x=\"18\" y=\"17\" width=\"28\" height=\"30\" rx=\"2\" fill=\"#f3e3c3\"/><path d=\"M22 25h20M22 32h16M22 39h12\" stroke=\"#8a5a36\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M16 12v40\" stroke=\"#6f4522\" stroke-width=\"3\"/>",
  "balloon_cluster": "<path d=\"M32 34v22M24 31l8 16M40 31l-8 16\" stroke=\"#e2d4be\" stroke-width=\"1.6\"/><circle cx=\"22\" cy=\"22\" r=\"9\" fill=\"#e63946\" stroke=\"#1e1715\" stroke-width=\"1.8\"/><circle cx=\"42\" cy=\"22\" r=\"9\" fill=\"#2a9d8f\" stroke=\"#1e1715\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"17\" r=\"9.5\" fill=\"#f4a261\" stroke=\"#1e1715\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"28\" r=\"8\" fill=\"#457b9d\" stroke=\"#1e1715\" stroke-width=\"1.8\"/>",
  "floating_house": "<path d=\"M18 32L32 18l14 14v18H18V32Z\" fill=\"#e9c46a\" stroke=\"#1e1714\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M14 32L32 15l18 17\" fill=\"none\" stroke=\"#e76f51\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"28\" y=\"37\" width=\"8\" height=\"13\" fill=\"#2a9d8f\"/><circle cx=\"32\" cy=\"26\" r=\"3\" fill=\"#fff8eb\"/>",
  "driving_gloves": "<path d=\"M18 48V24c0-2 1.8-3.5 3.5-3.5S25 22 25 24v9V18c0-2 1.8-3.5 3.5-3.5S32 16 32 18v15V17c0-2 1.8-3.5 3.5-3.5S39 15 39 17v16V22c0-2 1.8-3.5 3.5-3.5S46 20 46 22v26H18Z\" fill=\"#6f4518\" stroke=\"#1d140b\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><circle cx=\"32\" cy=\"39\" r=\"4.5\" fill=\"#d4a373\"/>",
  "neon_cassette": "<rect x=\"8\" y=\"18\" width=\"48\" height=\"28\" rx=\"4\" fill=\"#2b213a\" stroke=\"#ff4d8d\" stroke-width=\"2.2\"/><rect x=\"14\" y=\"22\" width=\"36\" height=\"10\" rx=\"2\" fill=\"#ff75a0\"/><circle cx=\"23\" cy=\"37\" r=\"4\" fill=\"#f6ede1\"/><circle cx=\"41\" cy=\"37\" r=\"4\" fill=\"#f6ede1\"/><path d=\"M27 37h10\" stroke=\"#72efdd\" stroke-width=\"2.2\"/>",
  "scorpion_jacket": "<path d=\"M20 14l12 5 12-5 9 11-7 7-3-4v24H21V28l-3 4-7-7 9-11Z\" fill=\"#ece6da\" stroke=\"#1f1b17\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M32 27v14M28 31h8M27 36h10M32 41c4 1 6-2 5-6\" stroke=\"#d4a024\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
  "yellow_suit": "<path d=\"M20 12h24l8 12-6 6-4-4v26H22V26l-4 4-6-6 8-12Z\" fill=\"#f4c430\" stroke=\"#1a1608\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M26 12v40M38 12v40\" stroke=\"#1a1608\" stroke-width=\"3.2\"/>",
  "katana_blade": "<path d=\"M12 50L50 12\" stroke=\"#dce3ea\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M12 50l11-11\" stroke=\"#1e1c1a\" stroke-width=\"6.5\" stroke-linecap=\"round\"/><path d=\"M20 36l8 8\" stroke=\"#e6b84c\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M26 36l22-22\" stroke=\"#ffffff\" stroke-width=\"1.5\" opacity=\".75\"/>",
  "red_shoes_sole": "<rect x=\"16\" y=\"10\" width=\"32\" height=\"44\" rx=\"3\" fill=\"#f8edeb\" stroke=\"#211818\" stroke-width=\"2.2\"/><path d=\"M22 20h20M22 28h20M22 36h16M22 44h14\" stroke=\"#3a3330\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M20 20l24 2M20 28l24-1\" stroke=\"#d90429\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
  "small_door": "<path d=\"M16 54V26c0-9 7.2-16 16-16s16 7 16 16v28H16Z\" fill=\"#4a4e69\" stroke=\"#1b1a24\" stroke-width=\"2.2\"/><path d=\"M21 54V27c0-6.2 5-11 11-11s11 4.8 11 11v27H21Z\" fill=\"#9a8c98\" stroke=\"#22223b\" stroke-width=\"1.8\"/><circle cx=\"38\" cy=\"36\" r=\"2.5\" fill=\"#ffd166\"/>",
  "coraline_doll": "<circle cx=\"32\" cy=\"22\" r=\"11\" fill=\"#f1d3b3\" stroke=\"#1d1815\" stroke-width=\"2\"/><path d=\"M21 20c1-8 6-11 11-11s10 3 11 11c-4-3-18-3-22 0Z\" fill=\"#277da1\"/><circle cx=\"28\" cy=\"22\" r=\"2.5\" fill=\"#18181b\"/><circle cx=\"36\" cy=\"22\" r=\"2.5\" fill=\"#18181b\"/><path d=\"M22 33h20l4 21H18l4-21Z\" fill=\"#f4c430\" stroke=\"#1d1815\" stroke-width=\"2\"/>",
  "black_button": "<circle cx=\"32\" cy=\"32\" r=\"19\" fill=\"#24232a\" stroke=\"#d4c7b4\" stroke-width=\"2.4\"/><circle cx=\"32\" cy=\"32\" r=\"13\" fill=\"none\" stroke=\"#52505e\" stroke-width=\"1.8\"/><circle cx=\"27\" cy=\"27\" r=\"2.4\" fill=\"#f6ede1\"/><circle cx=\"37\" cy=\"27\" r=\"2.4\" fill=\"#f6ede1\"/><circle cx=\"27\" cy=\"37\" r=\"2.4\" fill=\"#f6ede1\"/><circle cx=\"37\" cy=\"37\" r=\"2.4\" fill=\"#f6ede1\"/><path d=\"M27 27l10 10M37 27L27 37\" stroke=\"#d9534f\" stroke-width=\"2\"/>",
  "corn_field": "<rect x=\"10\" y=\"12\" width=\"44\" height=\"40\" rx=\"4\" fill=\"#c9a26d\" stroke=\"#241b10\" stroke-width=\"2.2\"/><path d=\"M10 36h44v16H10z\" fill=\"#6b705c\"/><circle cx=\"32\" cy=\"26\" r=\"7\" fill=\"#fff1d0\"/><path d=\"M18 52V32M27 52V30M37 52V30M46 52V32\" stroke=\"#d4a373\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>",
  "morse_watch": "<rect x=\"25\" y=\"7\" width=\"14\" height=\"11\" rx=\"2\" fill=\"#5c4738\" stroke=\"#1c1612\" stroke-width=\"1.8\"/><rect x=\"25\" y=\"46\" width=\"14\" height=\"11\" rx=\"2\" fill=\"#5c4738\" stroke=\"#1c1612\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"15\" fill=\"#252321\" stroke=\"#d4b483\" stroke-width=\"2.5\"/><path d=\"M32 22v10l7 4\" stroke=\"#f6ede1\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M22 39h4M29 39h8M40 39h2\" stroke=\"#e9b44c\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
  "tesseract_shelf": "<rect x=\"10\" y=\"10\" width=\"44\" height=\"44\" rx=\"3\" fill=\"#231c17\" stroke=\"#c9a26d\" stroke-width=\"2.2\"/><path d=\"M21 10v44M32 10v44M43 10v44M10 25h44M10 40h44\" stroke=\"#a67c52\" stroke-width=\"2\"/><rect x=\"14\" y=\"14\" width=\"4\" height=\"10\" fill=\"#e9c46a\"/><rect x=\"35\" y=\"28\" width=\"5\" height=\"11\" fill=\"#e76f51\"/><rect x=\"24\" y=\"42\" width=\"5\" height=\"10\" fill=\"#f4a261\"/>",
  "cassette_tape": "<rect x=\"8\" y=\"17\" width=\"48\" height=\"30\" rx=\"4\" fill=\"#d9c6a5\" stroke=\"#1f1914\" stroke-width=\"2.2\"/><rect x=\"13\" y=\"21\" width=\"38\" height=\"11\" rx=\"1.5\" fill=\"#c1121f\"/><circle cx=\"23\" cy=\"38\" r=\"4\" fill=\"#25211e\"/><circle cx=\"41\" cy=\"38\" r=\"4\" fill=\"#25211e\"/><path d=\"M27 38h10\" stroke=\"#25211e\" stroke-width=\"2.2\"/>",
  "red_saab": "<path d=\"M10 38l5-12h24l10 8 5 4v7H10v-7Z\" fill=\"#c1121f\" stroke=\"#200d0e\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M18 28h17l6 6H16l2-6Z\" fill=\"#a8dadc\"/><circle cx=\"20\" cy=\"46\" r=\"5.5\" fill=\"#252528\" stroke=\"#e5e5e5\" stroke-width=\"2\"/><circle cx=\"44\" cy=\"46\" r=\"5.5\" fill=\"#252528\" stroke=\"#e5e5e5\" stroke-width=\"2\"/>",
  "theatre_script": "<rect x=\"15\" y=\"10\" width=\"34\" height=\"44\" rx=\"2.5\" fill=\"#f4ebd9\" stroke=\"#211b16\" stroke-width=\"2.2\"/><path d=\"M21 18h22M21 25h18M21 32h20M21 39h14\" stroke=\"#4a4036\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"41\" cy=\"43\" r=\"5\" fill=\"#c1121f\"/>",
  "street_sign": "<rect x=\"8\" y=\"20\" width=\"48\" height=\"18\" rx=\"3\" fill=\"#2b9348\" stroke=\"#edf2f4\" stroke-width=\"2.2\"/><path d=\"M15 29h34\" stroke=\"#ffffff\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M32 38v16\" stroke=\"#adb5bd\" stroke-width=\"4\"/>",
  "blue_box": "<path d=\"M14 22l18-10 18 10v22L32 54 14 44V22Z\" fill=\"#1d4ed8\" stroke=\"#0c1b47\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M14 22l18 10 18-10M32 32v22\" fill=\"none\" stroke=\"#60a5fa\" stroke-width=\"2\"/><path d=\"M38 35l4 2.5-4 2.5z\" fill=\"#0a1026\"/>",
  "blue_key": "<polygon points=\"18,16 32,26 18,36\" fill=\"#2563eb\" stroke=\"#0d1b40\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M30 26h22M46 26v8M51 26v6\" stroke=\"#3b82f6\" stroke-width=\"4\" stroke-linecap=\"round\"/>",
  "walk_star": "<polygon points=\"32,8 39,23 55,25 43,36 46,52 32,44 18,52 21,36 9,25 25,23\" fill=\"#ff758f\" stroke=\"#ffd166\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M32 14l-3 14 5 7-4 13\" stroke=\"#1e1518\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
  "neon_vial": "<rect x=\"23\" y=\"14\" width=\"18\" height=\"38\" rx=\"4\" fill=\"#d8f3dc\" opacity=\".32\" stroke=\"#e9f5db\" stroke-width=\"2.2\"/><rect x=\"25\" y=\"24\" width=\"14\" height=\"26\" rx=\"2.5\" fill=\"#aacc00\"/><rect x=\"25\" y=\"9\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#9ea4ad\" stroke=\"#1e2124\" stroke-width=\"1.6\"/><circle cx=\"30\" cy=\"36\" r=\"2\" fill=\"#e9ff70\"/><circle cx=\"35\" cy=\"42\" r=\"1.5\" fill=\"#e9ff70\"/>",
  "seven_days": "<circle cx=\"32\" cy=\"32\" r=\"21\" fill=\"#1d1a1a\" stroke=\"#aacc00\" stroke-width=\"2.8\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" font-size=\"28\" font-weight=\"700\" fill=\"#d4ff00\" font-family=\"sans-serif\">7</text>",
  "cash_satchel": "<rect x=\"10\" y=\"18\" width=\"44\" height=\"32\" rx=\"4\" fill=\"#7f5539\" stroke=\"#1f140c\" stroke-width=\"2.2\"/><path d=\"M24 18v-5h16v5\" fill=\"none\" stroke=\"#4a2e1b\" stroke-width=\"3\"/><rect x=\"17\" y=\"26\" width=\"30\" height=\"16\" rx=\"2\" fill=\"#52b788\"/><circle cx=\"47\" cy=\"24\" r=\"3.5\" fill=\"#e63946\"/>",
  "air_tank": "<rect x=\"22\" y=\"16\" width=\"20\" height=\"36\" rx=\"6\" fill=\"#6c757d\" stroke=\"#1b1e21\" stroke-width=\"2.2\"/><rect x=\"27\" y=\"10\" width=\"10\" height=\"6\" rx=\"1.5\" fill=\"#adb5bd\" stroke=\"#1b1e21\" stroke-width=\"1.8\"/><path d=\"M42 24c6 0 9 5 9 11s-3 10-7 12\" fill=\"none\" stroke=\"#2b2d42\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>",
  "quarter_coin": "<circle cx=\"32\" cy=\"32\" r=\"19\" fill=\"#cfd6df\" stroke=\"#22262b\" stroke-width=\"2.4\"/><circle cx=\"32\" cy=\"32\" r=\"14\" fill=\"none\" stroke=\"#8d99ae\" stroke-width=\"1.8\" stroke-dasharray=\"3 2\"/><text x=\"32\" y=\"38\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" fill=\"#495057\" font-family=\"serif\">25¢</text>",
  "oil_derrick": "<path d=\"M22 52L29 12h6l7 40\" fill=\"none\" stroke=\"#b08968\" stroke-width=\"3.2\" stroke-linejoin=\"round\"/><path d=\"M24 40h16M26 28h12M23 52l15-16M41 52L26 36\" stroke=\"#b08968\" stroke-width=\"2\"/><path d=\"M32 10c-5-4-11-3-14 2M32 10c5-4 11-3 14 2\" stroke=\"#141313\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>",
  "tall_milkshake": "<path d=\"M21 24h22l-3 28H24l-3-28Z\" fill=\"#f3e5d0\" stroke=\"#1f1a16\" stroke-width=\"2.2\"/><path d=\"M36 24l10-14\" stroke=\"#e63946\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M23 32h18\" stroke=\"#c9a26d\" stroke-width=\"2.5\"/>",
  "bowling_pin": "<path d=\"M28 10h8c1 5-1.5 9-1.5 13 0 5 6.5 9 6.5 18 0 6.5-3.8 11-9 11s-9-4.5-9-11c0-9 6.5-13 6.5-18 0-4-2.5-8-1.5-13Z\" fill=\"#f8f4ec\" stroke=\"#1d1815\" stroke-width=\"2.2\"/><path d=\"M26.5 20h11M26.5 25h11\" stroke=\"#d62828\" stroke-width=\"2.6\"/>",
  "boardwalk_funhouse": "<rect x=\"10\" y=\"14\" width=\"44\" height=\"38\" rx=\"4\" fill=\"#1d3557\" stroke=\"#f4a261\" stroke-width=\"2.2\"/><path d=\"M22 14v38M42 14v38\" stroke=\"#457b9d\" stroke-width=\"2\"/><circle cx=\"32\" cy=\"30\" r=\"7\" fill=\"#e63946\"/><path d=\"M22 52c0-7 4.5-12 10-12s10 5 10 12\" fill=\"#e63946\"/>",
  "red_jumpsuit": "<path d=\"M21 12h22l6 11-5 5-3-3v27h-7V38h-4v14h-7V25l-3 3-5-5 6-11Z\" fill=\"#c1121f\" stroke=\"#1f0b0d\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M32 12v22\" stroke=\"#780000\" stroke-width=\"2\"/>",
  "brass_shears": "<circle cx=\"20\" cy=\"46\" r=\"6.5\" fill=\"none\" stroke=\"#e9b44c\" stroke-width=\"3.5\"/><circle cx=\"44\" cy=\"46\" r=\"6.5\" fill=\"none\" stroke=\"#e9b44c\" stroke-width=\"3.5\"/><path d=\"M24 41L46 12M40 41L18 12\" stroke=\"#f4cf77\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"29\" r=\"2.2\" fill=\"#231a0c\"/>",
  "midnight_sun": "<circle cx=\"32\" cy=\"32\" r=\"14\" fill=\"#ffb703\" stroke=\"#241905\" stroke-width=\"2.2\"/><path d=\"M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M49 15l-4 4M19 45l-4 4\" stroke=\"#ffd166\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
  "flower_crown": "<path d=\"M12 38c4-14 36-14 40 0\" fill=\"none\" stroke=\"#52b788\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"17\" cy=\"34\" r=\"5\" fill=\"#ff758f\"/><circle cx=\"26\" cy=\"28\" r=\"5.5\" fill=\"#ffd166\"/><circle cx=\"37\" cy=\"28\" r=\"5.5\" fill=\"#a2d2ff\"/><circle cx=\"47\" cy=\"34\" r=\"5\" fill=\"#ffafcc\"/><circle cx=\"32\" cy=\"26\" r=\"4\" fill=\"#ffffff\"/>",
  "yellow_temple": "<polygon points=\"32,10 54,50 10,50\" fill=\"#f4c430\" stroke=\"#241c08\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><rect x=\"27\" y=\"34\" width=\"10\" height=\"16\" fill=\"#432818\"/><path d=\"M24 50c1-6 4-9 8-12 4 3 7 6 8 12\" fill=\"#e85d04\" opacity=\".85\"/>",
  "teacup_spoon": "<path d=\"M14 26h28v8c0 9-6 15-14 15s-14-6-14-15v-8Z\" fill=\"#f8f4ec\" stroke=\"#1e1a17\" stroke-width=\"2.2\"/><path d=\"M42 29h4c3 0 5 2 5 5s-2 5-5 5h-4\" fill=\"none\" stroke=\"#f8f4ec\" stroke-width=\"2.5\"/><path d=\"M35 12l-7 25\" stroke=\"#adb5bd\" stroke-width=\"3\" stroke-linecap=\"round\"/><ellipse cx=\"36\" cy=\"12\" rx=\"3.5\" ry=\"2.2\" fill=\"#dee2e6\"/><path d=\"M12 52h34\" stroke=\"#d4c6b2\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>",
  "deer_antlers": "<path d=\"M32 48V34m0 0l-12-8-6-12m6 12l4-10m8 18l12-8 6-12m-6 12l-4-10\" fill=\"none\" stroke=\"#c9a26d\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"32\" cy=\"48\" r=\"6\" fill=\"#5c4033\" stroke=\"#1e1612\" stroke-width=\"2\"/>",
  "camera_flash": "<rect x=\"10\" y=\"22\" width=\"44\" height=\"30\" rx=\"4\" fill=\"#343a40\" stroke=\"#141618\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"37\" r=\"9\" fill=\"#212529\" stroke=\"#ced4da\" stroke-width=\"2.4\"/><circle cx=\"32\" cy=\"37\" r=\"4\" fill=\"#4cc9f0\"/><rect x=\"20\" y=\"13\" width=\"14\" height=\"9\" rx=\"2\" fill=\"#ffd166\" stroke=\"#141618\" stroke-width=\"1.8\"/>",
  "ballet_pointe": "<path d=\"M16 14h11v24c0 8-4 13-9 13s-7-5-7-12l5-25Z\" fill=\"#f7cad0\" stroke=\"#24181b\" stroke-width=\"2\"/><path d=\"M37 14h11l5 25c0 7-2 12-7 12s-9-5-9-13V14Z\" fill=\"#2b272c\" stroke=\"#d9cfc4\" stroke-width=\"1.8\"/><path d=\"M17 24l9 6M38 24l9 6\" stroke=\"#e5989b\" stroke-width=\"2\"/>",
  "cracked_mirror": "<ellipse cx=\"32\" cy=\"32\" rx=\"17\" ry=\"22\" fill=\"#a8dadc\" stroke=\"#d4b483\" stroke-width=\"3\"/><path d=\"M32 10l-4 14 9 6-11 11 6 13\" fill=\"none\" stroke=\"#1d3557\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>",
  "black_feather": "<path d=\"M48 12C33 14 21 25 16 44l-5 9M16 44c13-2 26-12 32-32\" fill=\"#232229\" stroke=\"#d8cfc2\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M24 35l12-3M20 41l10-2\" stroke=\"#8d99ae\" stroke-width=\"1.6\"/>",
  "laundry_receipt": "<path d=\"M16 10h32v44l-5-4-6 4-5-4-5 4-6-4-5 4V10Z\" fill=\"#f8f4ec\" stroke=\"#1d1815\" stroke-width=\"2.2\"/><path d=\"M22 20h20M22 28h16M22 36h18\" stroke=\"#495057\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"39\" r=\"6\" fill=\"none\" stroke=\"#d90429\" stroke-width=\"2.4\"/>",
  "googly_rock": "<path d=\"M12 44c-1-11 6-24 19-26 12-2 21 5 22 17 1 10-5 15-19 15-13 0-21-1-22-6Z\" fill=\"#8d8a84\" stroke=\"#221f1c\" stroke-width=\"2.2\"/><circle cx=\"25\" cy=\"33\" r=\"5\" fill=\"#fff\" stroke=\"#1c1917\" stroke-width=\"1.6\"/><circle cx=\"26.5\" cy=\"34\" r=\"2.3\" fill=\"#141414\"/><circle cx=\"38\" cy=\"32\" r=\"5\" fill=\"#fff\" stroke=\"#1c1917\" stroke-width=\"1.6\"/><circle cx=\"36.5\" cy=\"33\" r=\"2.3\" fill=\"#141414\"/>",
  "everything_bagel": "<circle cx=\"32\" cy=\"32\" r=\"20\" fill=\"#d4a373\" stroke=\"#24190d\" stroke-width=\"2.4\"/><circle cx=\"32\" cy=\"32\" r=\"8\" fill=\"#121010\" stroke=\"#24190d\" stroke-width=\"2\"/><circle cx=\"22\" cy=\"22\" r=\"1.8\" fill=\"#1d1815\"/><circle cx=\"42\" cy=\"24\" r=\"1.8\" fill=\"#fff8eb\"/><circle cx=\"40\" cy=\"42\" r=\"1.8\" fill=\"#1d1815\"/><circle cx=\"21\" cy=\"40\" r=\"1.8\" fill=\"#fff8eb\"/><circle cx=\"32\" cy=\"17\" r=\"1.8\" fill=\"#7f5539\"/>",
  "marigold_petal": "<circle cx=\"32\" cy=\"32\" r=\"18\" fill=\"#f77f00\" stroke=\"#2b1404\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"32\" r=\"12\" fill=\"#fcbf49\"/><circle cx=\"32\" cy=\"32\" r=\"5.5\" fill=\"#d62828\"/>",
  "white_guitar": "<path d=\"M36 10l8 8-12 12c4 5 3 13-3 18s-14 4-18-2-3-14 3-18c4-3 8-3 12-1l10-17Z\" fill=\"#f8f4ec\" stroke=\"#211a14\" stroke-width=\"2.2\"/><circle cx=\"24\" cy=\"40\" r=\"4.5\" fill=\"#211a14\"/><path d=\"M19 35l10 10\" stroke=\"#f4a261\" stroke-width=\"2\"/>",
  "torn_photo": "<path d=\"M14 12h36v40H14V12Z\" fill=\"#e9dcc9\" stroke=\"#211a14\" stroke-width=\"2.2\"/><rect x=\"19\" y=\"17\" width=\"26\" height=\"24\" fill=\"#8d6e63\"/><path d=\"M36 12l-4 16 5 9-3 15\" fill=\"none\" stroke=\"#1d1815\" stroke-width=\"2.2\" stroke-dasharray=\"3 2\"/>",
  "spray_can": "<rect x=\"21\" y=\"21\" width=\"22\" height=\"33\" rx=\"3.5\" fill=\"#e63946\" stroke=\"#1a1414\" stroke-width=\"2.2\"/><path d=\"M21 23c2-5 6-8 11-8s9 3 11 8\" fill=\"#ced4da\" stroke=\"#1a1414\" stroke-width=\"2\"/><rect x=\"29\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#fff\"/><circle cx=\"32\" cy=\"38\" r=\"6\" fill=\"#ffd166\"/>",
  "sneaker_laces": "<path d=\"M12 42l4-18 11 2 7 9 18 3v9H12v-5Z\" fill=\"#d90429\" stroke=\"#191416\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><rect x=\"12\" y=\"45\" width=\"40\" height=\"5\" rx=\"1.5\" fill=\"#f8f9fa\" stroke=\"#191416\" stroke-width=\"1.8\"/><path d=\"M27 31l7 3M25 36l8 3\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
  "halftone_web": "<circle cx=\"32\" cy=\"32\" r=\"21\" fill=\"#22223b\" stroke=\"#ff006e\" stroke-width=\"2.4\"/><path d=\"M32 11v42M11 32h42M17 17l30 30M47 17L17 47\" stroke=\"#00f5d4\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"12\" fill=\"none\" stroke=\"#f8f9fa\" stroke-width=\"1.8\"/>",
  "glass_cell": "<rect x=\"12\" y=\"10\" width=\"40\" height=\"44\" rx=\"3\" fill=\"#6c757d\" opacity=\".32\" stroke=\"#d8e2dc\" stroke-width=\"2.2\"/><circle cx=\"24\" cy=\"26\" r=\"2.2\" fill=\"#1b1a18\"/><circle cx=\"32\" cy=\"26\" r=\"2.2\" fill=\"#1b1a18\"/><circle cx=\"40\" cy=\"26\" r=\"2.2\" fill=\"#1b1a18\"/><circle cx=\"28\" cy=\"34\" r=\"2.2\" fill=\"#1b1a18\"/><circle cx=\"36\" cy=\"34\" r=\"2.2\" fill=\"#1b1a18\"/><rect x=\"22\" y=\"44\" width=\"20\" height=\"5\" rx=\"1.5\" fill=\"#adb5bd\"/>",
  "skull_moth": "<path d=\"M32 22C21 10 8 15 10 27c1.5 8 10 10 22 6 12 4 20.5 2 22-6 2-12-11-17-22-5Z\" fill=\"#bc6c25\" stroke=\"#1d140a\" stroke-width=\"2.2\"/><path d=\"M32 33c-9 3-15 10-12 16 3 5 9 2 12-5 3 7 9 10 12 5 3-6-3-13-12-16Z\" fill=\"#dda15e\" stroke=\"#1d140a\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"32\" rx=\"4.5\" ry=\"9\" fill=\"#281d13\"/><circle cx=\"32\" cy=\"29\" r=\"3\" fill=\"#fefae0\"/>",
  "fbi_badge": "<path d=\"M18 14h28v20c0 11-7 17-14 20-7-3-14-9-14-20V14Z\" fill=\"#e9b44c\" stroke=\"#241a08\" stroke-width=\"2.2\"/><polygon points=\"32,21 35,29 43,29 36.5,34 39,42 32,37 25,42 27.5,34 21,29 29,29\" fill=\"#1d3557\"/>"
};

  // Keep alias for backward compatibility in any helper referencing PICTOGRAMS.
  const PICTOGRAMS = STICKERS;

  const ENTRIES = [
  {
    "id": "cinema/eternal-sunshine-of-the-spotless-mind-2004",
    "aliases": [
      "Eternal Sunshine"
    ],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Memory"
      },
      {
        "type": "word",
        "value": "Snow"
      },
      {
        "type": "word",
        "value": "Erasure"
      }
    ],
    "distractors": [
      "2010-2019/her",
      "cinema/lost-in-translation-2003",
      "cinema/500-days-of-summer-2009"
    ],
    "explanations": [
      "A relationship reconstructed backwards inside the mind.",
      "Frozen Montauk beaches anchor its quietest scenes.",
      "A clinical night procedure wipes shared history away."
    ]
  },
  {
    "id": "2010-2019/whiplash-2014",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Blood"
      },
      {
        "type": "emoji",
        "value": "🥁",
        "label": "Snare drum"
      },
      {
        "type": "word",
        "value": "Tempo"
      }
    ],
    "distractors": [
      "2020-2026/tar-2022",
      "2010-2019/black-swan",
      "2020-2026/the-novice"
    ],
    "explanations": [
      "Practice pushed past physical exhaustion.",
      "Conservatory jazz drumming becomes a battleground.",
      "Every bar hinges on rushing or dragging the beat."
    ]
  },
  {
    "id": "2010-2019/phantom-thread",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Obsession"
      },
      {
        "type": "emoji",
        "value": "🪡",
        "label": "Sewing needle"
      },
      {
        "type": "emoji",
        "value": "🍄",
        "label": "Wild mushroom"
      }
    ],
    "distractors": [
      "cinema/the-favourite-2018",
      "2010-2019/the-master-2012",
      "2020-2026/tar-2022"
    ],
    "explanations": [
      "Exactitude governs every ritual at breakfast and work.",
      "1950s London couture sewn with hidden linings.",
      "Foraged woodland fungi reshape the marriage dynamic."
    ]
  },
  {
    "id": "2010-2019/the-grand-budapest-hotel",
    "aliases": [
      "Grand Budapest Hotel"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🗝️",
        "label": "Crossed keys"
      },
      {
        "type": "word",
        "value": "Pastry"
      },
      {
        "type": "word",
        "value": "Concierge"
      }
    ],
    "distractors": [
      "2020-2026/the-french-dispatch-of-the-liberty-kansas",
      "2020-2026/asteroid-city",
      "cinema/moonrise-kingdom-2012"
    ],
    "explanations": [
      "A secret society of Alpine hotel concierges.",
      "Courtesan au chocolat boxes from Mendl’s bakery.",
      "Monsieur Gustave H. presides with old-world grace."
    ]
  },
  {
    "id": "2010-2019/arrival-2016",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🌀",
        "label": "Ink logogram"
      },
      {
        "type": "word",
        "value": "Language"
      },
      {
        "type": "word",
        "value": "Time"
      }
    ],
    "distractors": [
      "2010-2019/interstellar",
      "cinema/annihilation-2018",
      "cinema/ad-astra-2019"
    ],
    "explanations": [
      "Circular ink sentences hang in mist behind glass.",
      "A linguist deciphers first contact word by word.",
      "Translating the script alters how time is perceived."
    ]
  },
  {
    "id": "2020-2026/aftersun",
    "aliases": [],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "📹",
        "label": "MiniDV camcorder"
      },
      {
        "type": "word",
        "value": "Resort"
      },
      {
        "type": "emoji",
        "value": "🪩",
        "label": "Strobe dance floor"
      }
    ],
    "distractors": [
      "2020-2026/past-lives",
      "2010-2019/moonlight-2016",
      "2010-2019/the-souvenir"
    ],
    "explanations": [
      "MiniDV holiday footage replayed years later.",
      "A father and daughter share a late-90s Turkish vacation.",
      "Flashing dance-floor light holds a fleeting memory."
    ]
  },
  {
    "id": "2020-2026/anatomy-of-a-fall",
    "aliases": [
      "Anatomie d’une chute"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏔️",
        "label": "Alpine chalet"
      },
      {
        "type": "emoji",
        "value": "🐕",
        "label": "Border collie"
      },
      {
        "type": "emoji",
        "value": "⚖️",
        "label": "Courtroom trial"
      }
    ],
    "distractors": [
      "2020-2026/decision-to-leave",
      "2010-2019/gone-girl",
      "2020-2026/may-december"
    ],
    "explanations": [
      "An isolated snowbound house high in the French Alps.",
      "Snoop the guide dog becomes a silent witness.",
      "A marriage is dissected aloud inside a courtroom."
    ]
  },
  {
    "id": "2020-2026/asteroid-city",
    "aliases": [],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "☄️",
        "label": "Desert crater"
      },
      {
        "type": "word",
        "value": "Quarantine"
      },
      {
        "type": "emoji",
        "value": "🛸",
        "label": "Desert visitor"
      }
    ],
    "distractors": [
      "2010-2019/the-grand-budapest-hotel",
      "cinema/moonrise-kingdom-2012",
      "2020-2026/the-french-dispatch-of-the-liberty-kansas"
    ],
    "explanations": [
      "Junior Stargazers gather beside a desert meteorite site.",
      "Grief-stricken strangers connect across motel windows.",
      "An unexpected visitor locks the pastel desert town down."
    ]
  },
  {
    "id": "2020-2026/babylon-2022",
    "aliases": [
      "Babylon"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Silent"
      },
      {
        "type": "word",
        "value": "Soundstage"
      },
      {
        "type": "word",
        "value": "Excess"
      }
    ],
    "distractors": [
      "2010-2019/la-la-land",
      "cinema/once-upon-a-time-in-hollywood-2019",
      "cinema/boogie-nights-1997"
    ],
    "explanations": [
      "1920s silent-era chaotic desert shoots.",
      "Microphones and hot studio lamps upend careers overnight.",
      "Hollywood’s feverish leap from silence into talkies."
    ]
  },
  {
    "id": "2020-2026/challengers",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💦",
        "label": "Intensity"
      },
      {
        "type": "emoji",
        "value": "🎾",
        "label": "Championship court"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Three-way rivalry"
      }
    ],
    "distractors": [
      "2020-2026/the-novice",
      "cinema/queer-2024",
      "2010-2019/black-swan"
    ],
    "explanations": [
      "Close-up physicality driven by a synth score.",
      "Years of rivalry converge in a Challenger final.",
      "Three players trade volleys across ambition and desire."
    ]
  },
  {
    "id": "2020-2026/decision-to-leave",
    "aliases": [
      "Heojil kyolshim"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Insomnia"
      },
      {
        "type": "emoji",
        "value": "⛰️",
        "label": "Mountain cliff"
      },
      {
        "type": "emoji",
        "value": "🌊",
        "label": "Rising tide"
      }
    ],
    "distractors": [
      "2010-2019/the-handmaiden",
      "cinema/oldboy-2003",
      "cinema/in-the-mood-for-love-2000"
    ],
    "explanations": [
      "A sleepless Busan detective watches his suspect by night.",
      "A mountaineer’s fatal fall opens the investigation.",
      "Fog and coastal surf blur obsession with alibi."
    ]
  },
  {
    "id": "2020-2026/drive-my-car",
    "aliases": [],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "cassette_tape",
        "label": "Rehearsal tape"
      },
      {
        "type": "sticker",
        "value": "red_saab",
        "label": "Red Saab 900"
      },
      {
        "type": "sticker",
        "value": "theatre_script",
        "label": "Chekhov script"
      }
    ],
    "distractors": [
      "cinema/wheel-of-fortune-and-fantasy-2021",
      "2010-2019/burning-2018",
      "2020-2026/past-lives"
    ],
    "explanations": [
      "Recorded lines play softly across long Hiroshima drives.",
      "A cherry-red Saab becomes a moving confessional.",
      "A multilingual Uncle Vanya unites grief and craft."
    ]
  },
  {
    "id": "2020-2026/dune-2021",
    "aliases": [
      "Dune Part One",
      "Dune: Part One"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏜️",
        "label": "Desert planet"
      },
      {
        "type": "emoji",
        "value": "👁️",
        "label": "Spice visions"
      },
      {
        "type": "emoji",
        "value": "🪱",
        "label": "Sandworm"
      }
    ],
    "distractors": [
      "2020-2026/dune-part-two",
      "2010-2019/blade-runner-2049",
      "cinema/mad-max-fury-road-2015"
    ],
    "explanations": [
      "Interstellar empire politics revolve around melange.",
      "Visions haunt a young duke arriving on Arrakis.",
      "Irregular sandwalk steps evade creatures beneath the dunes."
    ]
  },
  {
    "id": "2020-2026/dune-part-two",
    "aliases": [
      "Dune 2",
      "Dune II"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🏜️",
        "label": "Southern erg"
      },
      {
        "type": "word",
        "value": "Prophecy"
      },
      {
        "type": "emoji",
        "value": "🪱",
        "label": "Sandworm rider"
      }
    ],
    "distractors": [
      "2020-2026/dune-2021",
      "cinema/furiosa-a-mad-max-saga-2024",
      "2010-2019/blade-runner-2049"
    ],
    "explanations": [
      "Guerrilla survival deep in the southern erg of Arrakis.",
      "Maker hooks harness colossal sandworms into battle.",
      "Reluctant exile hardens into fanatical holy war."
    ]
  },
  {
    "id": "2020-2026/killers-of-the-flower-moon",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🛢️",
        "label": "Osage oil"
      },
      {
        "type": "emoji",
        "value": "💰",
        "label": "Conspiracy"
      },
      {
        "type": "emoji",
        "value": "💔",
        "label": "Marriage betrayal"
      }
    ],
    "distractors": [
      "cinema/there-will-be-blood-2007",
      "2020-2026/the-power-of-the-dog",
      "cinema/goodfellas-1990"
    ],
    "explanations": [
      "Black gold makes an Oklahoma nation the wealthiest on earth.",
      "Osage families face a quiet, systematic conspiracy.",
      "Greed corrodes intimacy from inside a marriage."
    ]
  },
  {
    "id": "2020-2026/la-chimera",
    "aliases": [],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Divining"
      },
      {
        "type": "emoji",
        "value": "🏺",
        "label": "Etruscan tombs"
      },
      {
        "type": "emoji",
        "value": "🧶",
        "label": "Red thread"
      }
    ],
    "distractors": [
      "2010-2019/certified-copy",
      "2020-2026/the-beast-2023",
      "cinema/the-fall-2006"
    ],
    "explanations": [
      "A forked twig trembles above buried Etruscan chambers.",
      "Midnight grave-robbers trade ancient relics in Tuscany.",
      "A lost love pulls an Englishman toward the underworld."
    ]
  },
  {
    "id": "2020-2026/may-december",
    "aliases": [],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🦋",
        "label": "Monarch chrysalis"
      },
      {
        "type": "word",
        "value": "Tabloid"
      },
      {
        "type": "emoji",
        "value": "🪞",
        "label": "Mirrored gestures"
      }
    ],
    "distractors": [
      "2020-2026/tar-2022",
      "2010-2019/black-swan",
      "2020-2026/anatomy-of-a-fall"
    ],
    "explanations": [
      "Monarch caterpillars hatch carefully in suburban Savannah.",
      "An old national scandal resurfaces decades later.",
      "An actress studies and mirrors her subject’s every gesture."
    ]
  },
  {
    "id": "2020-2026/nightmare-alley-2021",
    "aliases": [
      "Nightmare Alley"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🎪",
        "label": "Sideshow carnival"
      },
      {
        "type": "word",
        "value": "Mentalist"
      },
      {
        "type": "emoji",
        "value": "🔮",
        "label": "Fortune code"
      }
    ],
    "distractors": [
      "cinema/the-shape-of-water-2017",
      "2010-2019/shutter-island",
      "2010-2019/the-master-2012"
    ],
    "explanations": [
      "Mud-soaked sideshow tents hide dark secrets.",
      "Clever verbal codes turn parlor tricks into fortune.",
      "High-society mind-reading spirals into hubris."
    ]
  },
  {
    "id": "2020-2026/oppenheimer-2023",
    "aliases": [
      "Oppenheimer"
    ],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Fission"
      },
      {
        "type": "word",
        "value": "Trinity"
      },
      {
        "type": "word",
        "value": "Clearance"
      }
    ],
    "distractors": [
      "2010-2019/dunkirk-2017",
      "2020-2026/tenet",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Quantum visions keep a theoretical physicist awake.",
      "A desert tower counts down in pre-dawn New Mexico.",
      "A closed hearing strips away political standing."
    ]
  },
  {
    "id": "2020-2026/past-lives",
    "aliases": [],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Childhood"
      },
      {
        "type": "word",
        "value": "Migration"
      },
      {
        "type": "word",
        "value": "In-Yun"
      }
    ],
    "distractors": [
      "2010-2019/before-midnight",
      "2020-2026/materialists",
      "cinema/in-the-mood-for-love-2000"
    ],
    "explanations": [
      "Two twelve-year-olds part at a forked staircase in Seoul.",
      "Twelve-year intervals span Toronto, Seoul, and New York.",
      "Providence across lifetimes frames what might have been."
    ]
  },
  {
    "id": "2020-2026/poor-things-2023",
    "aliases": [
      "Poor Things"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "⚡",
        "label": "Reanimation"
      },
      {
        "type": "emoji",
        "value": "🚢",
        "label": "Lisbon voyage"
      },
      {
        "type": "emoji",
        "value": "🥧",
        "label": "Pastel de nata"
      }
    ],
    "distractors": [
      "cinema/the-favourite-2018",
      "cinema/the-lobster-2015",
      "cinema/edward-scissorhands-1990"
    ],
    "explanations": [
      "A Victorian surgeon fosters an unconventional rebirth.",
      "Monochrome London blooms into pastel-lit Lisbon.",
      "Pastéis de nata spark Bella Baxter’s appetite for the world."
    ]
  },
  {
    "id": "2020-2026/tar-2022",
    "aliases": [
      "TAR",
      "Tár"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "⏱️",
        "label": "Nocturnal metronome"
      },
      {
        "type": "emoji",
        "value": "🎼",
        "label": "Mahler score"
      },
      {
        "type": "emoji",
        "value": "🎻",
        "label": "Berlin orchestra"
      }
    ],
    "distractors": [
      "2010-2019/whiplash-2014",
      "2010-2019/phantom-thread",
      "2010-2019/black-swan"
    ],
    "explanations": [
      "Unexplained nocturnal ticking unsettles a Berlin apartment.",
      "A live Mahler recording crowns an exacting career.",
      "Authority unravels from the podium outward."
    ]
  },
  {
    "id": "2020-2026/tenet",
    "aliases": [],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Entropy"
      },
      {
        "type": "word",
        "value": "Turnstile"
      },
      {
        "type": "word",
        "value": "Pincer"
      }
    ],
    "distractors": [
      "2010-2019/inception",
      "2020-2026/oppenheimer-2023",
      "cinema/the-matrix-1999"
    ],
    "explanations": [
      "Bullets catch themselves back into gun barrels.",
      "Rotating chambers invert a traveller’s direction in time.",
      "Forward and backward teams converge on the same minute."
    ]
  },
  {
    "id": "2020-2026/the-banshees-of-inisherin",
    "aliases": [
      "Banshees of Inisherin"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎻",
        "label": "Folk fiddle"
      },
      {
        "type": "emoji",
        "value": "✂️",
        "label": "Severed bond"
      },
      {
        "type": "emoji",
        "value": "🫏",
        "label": "Miniature donkey"
      }
    ],
    "distractors": [
      "cinema/three-billboards-outside-ebbing-missouri-2017",
      "2010-2019/manchester-by-the-sea",
      "cinema/the-lighthouse-2019"
    ],
    "explanations": [
      "Civil-war cannon fire echoes dimly from the mainland.",
      "A folk composer abruptly ends a lifelong pub friendship.",
      "Miniature donkey Jenny trails Pádraic across stone lanes."
    ]
  },
  {
    "id": "2020-2026/the-batman",
    "aliases": [
      "Batman 2022"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌧️",
        "label": "Rainy Gotham"
      },
      {
        "type": "emoji",
        "value": "❓",
        "label": "Cipher riddles"
      },
      {
        "type": "emoji",
        "value": "🦇",
        "label": "Nocturnal vigilante"
      }
    ],
    "distractors": [
      "2010-2019/the-dark-knight-rises",
      "cinema/the-dark-knight-2008",
      "cinema/se7en-1995"
    ],
    "explanations": [
      "Endless October downpours drench Gotham in shadow.",
      "Envelopes of riddles expose civic corruption.",
      "A nocturnal detective learns fear alone cannot save a city."
    ]
  },
  {
    "id": "2020-2026/the-brutalist",
    "aliases": [
      "Brutalist"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Emigration"
      },
      {
        "type": "word",
        "value": "Marble"
      },
      {
        "type": "word",
        "value": "Concrete"
      }
    ],
    "distractors": [
      "2010-2019/the-master-2012",
      "cinema/there-will-be-blood-2007",
      "2020-2026/tar-2022"
    ],
    "explanations": [
      "A Bauhaus-trained survivor arrives beneath an inverted Liberty.",
      "Carrara quarries supply stone for a hilltop commission.",
      "Monumental postwar architecture exacts a personal toll."
    ]
  },
  {
    "id": "2020-2026/the-menu-2022",
    "aliases": [
      "The Menu"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🛥️",
        "label": "Private island"
      },
      {
        "type": "emoji",
        "value": "🍽️",
        "label": "Tasting courses"
      },
      {
        "type": "emoji",
        "value": "🍔",
        "label": "Cheeseburger"
      }
    ],
    "distractors": [
      "cinema/parasite-2019",
      "cinema/knives-out-2019",
      "2020-2026/promising-young-woman"
    ],
    "explanations": [
      "Twelve affluent diners boat to exclusive Hawthorne.",
      "Sharp claps introduce each conceptual tasting course.",
      "A simple diner classic cuts through haute pretension."
    ]
  },
  {
    "id": "2020-2026/the-power-of-the-dog",
    "aliases": [
      "Power of the Dog"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🤠",
        "label": "Montana ranch"
      },
      {
        "type": "word",
        "value": "Rawhide"
      },
      {
        "type": "emoji",
        "value": "🎻",
        "label": "Solitary banjo"
      }
    ],
    "distractors": [
      "cinema/there-will-be-blood-2007",
      "cinema/no-country-for-old-men-2007",
      "cinema/the-revenant-2015"
    ],
    "explanations": [
      "Shadowed Montana hills resemble a crouching hound.",
      "Braided leather rope carries unspoken menace.",
      "Quiet psychological warfare simmers across an isolated homestead."
    ]
  },
  {
    "id": "2020-2026/the-worst-person-in-the-world",
    "aliases": [
      "Worst Person in the World"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Chapters"
      },
      {
        "type": "word",
        "value": "Oslo"
      },
      {
        "type": "word",
        "value": "Freeze"
      }
    ],
    "distractors": [
      "2010-2019/oslo-august-31st",
      "cinema/lady-bird-2017",
      "2010-2019/thelma-2017"
    ],
    "explanations": [
      "Twelve chapters, prologue, and epilogue map indecisive youth.",
      "Summer light lingers over Oslo streets and cafés.",
      "The entire city stands motionless as Julie runs across town."
    ]
  },
  {
    "id": "2020-2026/tick-tick-boom-2021",
    "aliases": [
      "Tick Tick Boom"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🥞",
        "label": "SoHo diner"
      },
      {
        "type": "emoji",
        "value": "🎹",
        "label": "Workshop piano"
      },
      {
        "type": "word",
        "value": "Thirty"
      }
    ],
    "distractors": [
      "2010-2019/la-la-land",
      "2010-2019/inside-llewyn-davis",
      "2010-2019/whiplash-2014"
    ],
    "explanations": [
      "Waiting tables in SoHo funds years of theatrical drafts.",
      "Broadway workshop songs race against self-doubt.",
      "An approaching thirtieth birthday ticks in every scene."
    ]
  },
  {
    "id": "2010-2019/1917",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Trenches"
      },
      {
        "type": "emoji",
        "value": "🌸",
        "label": "Floating blossoms"
      },
      {
        "type": "emoji",
        "value": "✉️",
        "label": "Urgent dispatch"
      }
    ],
    "distractors": [
      "2010-2019/dunkirk-2017",
      "cinema/saving-private-ryan-1998",
      "2010-2019/testament-of-youth"
    ],
    "explanations": [
      "Unbroken movement threads across mud and barbed wire.",
      "Fallen cherry petals drift down an occupied river.",
      "Two lance corporals race to halt a doomed dawn attack."
    ]
  },
  {
    "id": "2010-2019/anna-karenina-2012",
    "aliases": [
      "Anna Karenina"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🎭",
        "label": "Stage theatre"
      },
      {
        "type": "emoji",
        "value": "🚂",
        "label": "Steam train"
      },
      {
        "type": "word",
        "value": "Ballroom"
      }
    ],
    "distractors": [
      "2010-2019/little-women-2019",
      "cinema/the-favourite-2018",
      "cinema/marie-antoinette-2006"
    ],
    "explanations": [
      "Imperial Russia unfolds inside a transforming stage theatre.",
      "Railway platforms frame fateful encounters.",
      "A shadowed waltz isolates two lovers from high society."
    ]
  },
  {
    "id": "2010-2019/before-midnight",
    "aliases": [],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Peloponnese"
      },
      {
        "type": "word",
        "value": "Sundown"
      },
      {
        "type": "word",
        "value": "Hotel"
      }
    ],
    "distractors": [
      "cinema/before-sunrise-1995",
      "cinema/before-sunset-2004",
      "2010-2019/certified-copy"
    ],
    "explanations": [
      "Summer residency conversations wind through southern Greece.",
      "Two decades after Vienna, romance meets middle-aged gravity.",
      "An evening hotel gift turns into an unsparing reckoning."
    ]
  },
  {
    "id": "2010-2019/black-swan",
    "aliases": [],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "ballet_pointe",
        "label": "Twin pointe shoes"
      },
      {
        "type": "sticker",
        "value": "cracked_mirror",
        "label": "Fractured mirror"
      },
      {
        "type": "sticker",
        "value": "black_feather",
        "label": "Dark swan feather"
      }
    ],
    "distractors": [
      "2010-2019/whiplash-2014",
      "cinema/perfect-blue-1997",
      "cinema/suspiria-2018"
    ],
    "explanations": [
      "Mastering both innocent and seductive roles consumes everything.",
      "Studio reflections splinter under perfectionist pressure.",
      "Physical metamorphosis creeps beneath stage makeup."
    ]
  },
  {
    "id": "2010-2019/blade-runner-2049",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Baseline"
      },
      {
        "type": "emoji",
        "value": "✨",
        "label": "Neon hologram"
      },
      {
        "type": "emoji",
        "value": "🐎",
        "label": "Carved wooden horse"
      }
    ],
    "distractors": [
      "cinema/blade-runner-the-final-cut-1982",
      "2020-2026/dune-2021",
      "2010-2019/her"
    ],
    "explanations": [
      "Rapid-fire recitation tests emotional drift after duty.",
      "Companionship shimmers through rain in neon Los Angeles.",
      "A tiny carved horse stamped with a date unlocks a mystery."
    ]
  },
  {
    "id": "2010-2019/burning-2018",
    "aliases": [
      "Burning",
      "Beoning"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🍊",
        "label": "Imaginary tangerine"
      },
      {
        "type": "emoji",
        "value": "🐈",
        "label": "Unseen cat"
      },
      {
        "type": "word",
        "value": "Greenhouse"
      }
    ],
    "distractors": [
      "2020-2026/drive-my-car",
      "cinema/parasite-2019",
      "cinema/memories-of-murder-2003"
    ],
    "explanations": [
      "Peeling an imaginary tangerine teaches forgetting.",
      "Feeding an unseen pet in a tiny apartment.",
      "Casual confessions about abandoned rural greenhouses."
    ]
  },
  {
    "id": "2010-2019/coco-2017",
    "aliases": [
      "Coco"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "marigold_petal",
        "label": "Marigold petals"
      },
      {
        "type": "sticker",
        "value": "white_guitar",
        "label": "Painted guitar"
      },
      {
        "type": "sticker",
        "value": "torn_photo",
        "label": "Folded ofrenda photo"
      }
    ],
    "distractors": [
      "cinema/encanto-2021",
      "2010-2019/inside-out-2015",
      "cinema/soul-2020"
    ],
    "explanations": [
      "Glowing orange petals bridge worlds on Día de Muertos.",
      "Forbidden music draws Miguel into his family’s past.",
      "A folded corner on the altar hides the real songwriter."
    ]
  },
  {
    "id": "2010-2019/columbus",
    "aliases": [],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Modernism"
      },
      {
        "type": "word",
        "value": "Symmetry"
      },
      {
        "type": "word",
        "value": "Indiana"
      }
    ],
    "distractors": [
      "2020-2026/past-lives",
      "cinema/lost-in-translation-2003",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Glass-and-brick landmarks frame quiet healing.",
      "Static architectural compositions balance every conversation.",
      "Two strangers pause their lives in a small Midwestern mecca."
    ]
  },
  {
    "id": "2010-2019/drive-2011",
    "aliases": [
      "Drive"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "driving_gloves",
        "label": "Leather gloves"
      },
      {
        "type": "sticker",
        "value": "neon_cassette",
        "label": "Synth soundtrack"
      },
      {
        "type": "sticker",
        "value": "scorpion_jacket",
        "label": "Scorpion satin jacket"
      }
    ],
    "distractors": [
      "2010-2019/nightcrawler",
      "cinema/baby-driver-2017",
      "cinema/the-neon-demon-2016"
    ],
    "explanations": [
      "Quiet precision gives criminals exactly five minutes.",
      "Dreamy neon synth glides through nocturnal Los Angeles.",
      "Gold embroidery gleams across an ivory quilted back."
    ]
  },
  {
    "id": "2010-2019/dunkirk-2017",
    "aliases": [
      "Dunkirk"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Mole"
      },
      {
        "type": "emoji",
        "value": "⏱️",
        "label": "Ticking timelines"
      },
      {
        "type": "emoji",
        "value": "✈️",
        "label": "Gliding Spitfire"
      }
    ],
    "distractors": [
      "2010-2019/1917",
      "cinema/saving-private-ryan-1998",
      "2020-2026/oppenheimer-2023"
    ],
    "explanations": [
      "Stranded troops line a narrow wooden breakwater.",
      "One week, one day, and one hour braided by relentless ticking.",
      "Gliding wings defend civilian boats across the Channel."
    ]
  },
  {
    "id": "2010-2019/first-man",
    "aliases": [],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Grief"
      },
      {
        "type": "emoji",
        "value": "🚀",
        "label": "Gemini capsule"
      },
      {
        "type": "emoji",
        "value": "🌕",
        "label": "Sea of Tranquility"
      }
    ],
    "distractors": [
      "2010-2019/interstellar",
      "cinema/gravity-2013",
      "cinema/ad-astra-2019"
    ],
    "explanations": [
      "Private grief travels silently millions of miles.",
      "Rattling tin capsules test nerves before triumph.",
      "Quiet stillness inside the Sea of Tranquility."
    ]
  },
  {
    "id": "2010-2019/gone-girl",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "📔",
        "label": "Curated diary"
      },
      {
        "type": "word",
        "value": "Anniversary"
      },
      {
        "type": "emoji",
        "value": "🩸",
        "label": "Staged crime scene"
      }
    ],
    "distractors": [
      "cinema/the-girl-with-the-dragon-tattoo-2011",
      "2010-2019/prisoners",
      "2020-2026/anatomy-of-a-fall"
    ],
    "explanations": [
      "A fifth wedding anniversary treasure hunt turns sinister.",
      "Handwritten entries curate a calculated marriage narrative.",
      "A razor-sharp monologue dissects performative perfection."
    ]
  },
  {
    "id": "2010-2019/her",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "✉️",
        "label": "Ghostwritten letters"
      },
      {
        "type": "emoji",
        "value": "🎧",
        "label": "Earpiece voice"
      },
      {
        "type": "emoji",
        "value": "❤️",
        "label": "Digital romance"
      }
    ],
    "distractors": [
      "cinema/eternal-sunshine-of-the-spotless-mind-2004",
      "cinema/ex-machina-2014",
      "cinema/lost-in-translation-2003"
    ],
    "explanations": [
      "Ghostwritten love notes composed for strangers.",
      "A warm voice whispers through sunlit future Los Angeles.",
      "Intimacy blossoms with an evolving artificial consciousness."
    ]
  },
  {
    "id": "2010-2019/inception",
    "aliases": [],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "folding_city",
        "label": "Folding street"
      },
      {
        "type": "sticker",
        "value": "dream_briefcase",
        "label": "Dream machine"
      },
      {
        "type": "sticker",
        "value": "spinning_top",
        "label": "Spinning totem"
      }
    ],
    "distractors": [
      "2020-2026/tenet",
      "cinema/paprika-2006",
      "2010-2019/shutter-island"
    ],
    "explanations": [
      "Impossible cities bend upward inside shared dreams.",
      "A silver case synchronises layered sleepers.",
      "A spinning pewter top tests reality against dream."
    ]
  },
  {
    "id": "2010-2019/inside-llewyn-davis",
    "aliases": [
      "Llewyn Davis"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🐈",
        "label": "Subway ginger cat"
      },
      {
        "type": "emoji",
        "value": "🎸",
        "label": "Folk guitar"
      },
      {
        "type": "word",
        "value": "Winter"
      }
    ],
    "distractors": [
      "2020-2026/a-complete-unknown",
      "cinema/o-brother-where-art-thou-2000",
      "2020-2026/tick-tick-boom-2021"
    ],
    "explanations": [
      "An escaped ginger cat rides the New York subway.",
      "Coatless winter nights couch-surfing across 1961.",
      "Acoustic ballads echo through smoky Greenwich Village clubs."
    ]
  },
  {
    "id": "2010-2019/inside-out-2015",
    "aliases": [
      "Inside Out"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🧠",
        "label": "Mind headquarters"
      },
      {
        "type": "emoji",
        "value": "🔮",
        "label": "Memory orbs"
      },
      {
        "type": "emoji",
        "value": "😢",
        "label": "Core sadness"
      }
    ],
    "distractors": [
      "cinema/soul-2020",
      "cinema/up-2009",
      "2010-2019/coco-2017"
    ],
    "explanations": [
      "Personality landmarks crumble during a cross-country move.",
      "Glowing glass spheres store core childhood memories.",
      "Growing up requires letting sorrow sit beside joy."
    ]
  },
  {
    "id": "2010-2019/interstellar",
    "aliases": [],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "corn_field",
        "label": "Dusty cornfields"
      },
      {
        "type": "sticker",
        "value": "morse_watch",
        "label": "Morse wristwatch"
      },
      {
        "type": "sticker",
        "value": "tesseract_shelf",
        "label": "Behind the bookshelf"
      }
    ],
    "distractors": [
      "2010-2019/arrival-2016",
      "cinema/2001-a-space-odyssey-1968",
      "cinema/gravity-2013"
    ],
    "explanations": [
      "Blight and dust storms shrink life on Earth.",
      "Gravity encodes quantum data on a ticking second hand.",
      "Love reaches across dimensions behind a bedroom wall."
    ]
  },
  {
    "id": "2010-2019/la-la-land",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚗",
        "label": "Freeway opening"
      },
      {
        "type": "emoji",
        "value": "🌌",
        "label": "Observatory waltz"
      },
      {
        "type": "emoji",
        "value": "🎹",
        "label": "Jazz piano"
      }
    ],
    "distractors": [
      "2020-2026/babylon-2022",
      "2010-2019/whiplash-2014",
      "2010-2019/midnight-in-paris"
    ],
    "explanations": [
      "Dreamers chase breaks beneath Los Angeles freeways.",
      "A twilight waltz floats among stars at Griffith.",
      "A bittersweet melody replays the life not lived."
    ]
  },
  {
    "id": "2010-2019/le-samourai",
    "aliases": [
      "Le Samourai",
      "The Samurai"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🧥",
        "label": "Trenchcoat & fedora"
      },
      {
        "type": "emoji",
        "value": "🐤",
        "label": "Caged canary"
      },
      {
        "type": "word",
        "value": "Alibi"
      }
    ],
    "distractors": [
      "2010-2019/drive-2011",
      "cinema/taxi-driver-1976",
      "cinema/heat-1995"
    ],
    "explanations": [
      "Fedora brim adjusted with ascetic precision in a mirror.",
      "A caged songbird is the hitman’s sole companion.",
      "A pianist’s gaze seals a code of solitude in Paris."
    ]
  },
  {
    "id": "2010-2019/little-women-2019",
    "aliases": [
      "Little Women"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "✍️",
        "label": "Attic writer"
      },
      {
        "type": "emoji",
        "value": "📚",
        "label": "Bound manuscript"
      },
      {
        "type": "emoji",
        "value": "🧣",
        "label": "Four sisters"
      }
    ],
    "distractors": [
      "cinema/lady-bird-2017",
      "2010-2019/anna-karenina-2012",
      "cinema/portrait-of-a-lady-on-fire-2019"
    ],
    "explanations": [
      "Childhood plays staged beneath sloped Massachusetts eaves.",
      "Pages laid across floorboards intercut past and adulthood.",
      "Four March sisters forge distinct artistic and domestic paths."
    ]
  },
  {
    "id": "2010-2019/manchester-by-the-sea",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Janitor"
      },
      {
        "type": "emoji",
        "value": "🚤",
        "label": "Fishing boat"
      },
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Frozen harbor"
      }
    ],
    "distractors": [
      "2020-2026/aftersun",
      "2020-2026/the-banshees-of-inisherin",
      "2010-2019/oslo-august-31st"
    ],
    "explanations": [
      "Shovelling snow in silence far from home.",
      "An inherited motorboat anchors a nephew’s guardianship.",
      "Frozen New England waters hold grief that refuses neat closure."
    ]
  },
  {
    "id": "2010-2019/moonlight-2016",
    "aliases": [
      "Moonlight"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Triptych"
      },
      {
        "type": "emoji",
        "value": "🌊",
        "label": "Atlantic swim"
      },
      {
        "type": "emoji",
        "value": "🍽️",
        "label": "Late-night diner"
      }
    ],
    "distractors": [
      "2010-2019/if-beale-street-could-talk",
      "2020-2026/aftersun",
      "cinema/boyhood-2014"
    ],
    "explanations": [
      "Three chapters trace Little, Chiron, and Black.",
      "Floating in Atlantic surf teaches trust and breath.",
      "A jukebox song bridges years of silence over a late meal."
    ]
  },
  {
    "id": "2010-2019/nightcrawler",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "📻",
        "label": "Police scanner"
      },
      {
        "type": "emoji",
        "value": "📹",
        "label": "Night camcorder"
      },
      {
        "type": "word",
        "value": "Ratings"
      }
    ],
    "distractors": [
      "2010-2019/drive-2011",
      "cinema/taxi-driver-1976",
      "cinema/se7en-1995"
    ],
    "explanations": [
      "Police radio chatter guides nocturnal freeway pursuits.",
      "Unblinking lenses arrive before ambulances do.",
      "Morning newsrooms reward spectacle over ethics."
    ]
  },
  {
    "id": "2010-2019/prisoners",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🚐",
        "label": "Parked RV"
      },
      {
        "type": "word",
        "value": "Thanksgiving"
      },
      {
        "type": "emoji",
        "value": "🌀",
        "label": "Maze pendant"
      }
    ],
    "distractors": [
      "cinema/se7en-1995",
      "cinema/memories-of-murder-2003",
      "2010-2019/sicario-2015"
    ],
    "explanations": [
      "Rainy suburban Pennsylvania turns frantic at dusk.",
      "A parked camper van sparks desperate suspicion.",
      "Circular labyrinth necklaces connect decades-old disappearances."
    ]
  },
  {
    "id": "2010-2019/shutter-island",
    "aliases": [],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "⛴️",
        "label": "Ashecliffe ferry"
      },
      {
        "type": "emoji",
        "value": "🌪️",
        "label": "Coastal storm"
      },
      {
        "type": "word",
        "value": "Lighthouse"
      }
    ],
    "distractors": [
      "2010-2019/inception",
      "2020-2026/nightmare-alley-2021",
      "cinema/the-shining-1980"
    ],
    "explanations": [
      "U.S. Marshals dock at cliff-walled Ashecliffe Hospital.",
      "A coastal storm cuts the island off from the mainland.",
      "All clues lead toward Ward C and the rocky lighthouse."
    ]
  },
  {
    "id": "2010-2019/the-handmaiden",
    "aliases": [
      "Ah-ga-ssi",
      "Handmaiden"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Pickpocket"
      },
      {
        "type": "emoji",
        "value": "🔔",
        "label": "Call bell"
      },
      {
        "type": "emoji",
        "value": "📚",
        "label": "Locked library"
      }
    ],
    "distractors": [
      "2020-2026/decision-to-leave",
      "cinema/portrait-of-a-lady-on-fire-2019",
      "cinema/the-favourite-2018"
    ],
    "explanations": [
      "A conman hires an orphan thief for an heiress’s estate.",
      "Intimate service turns conspiracy upside down.",
      "Locked Victorian-Japanese libraries conceal liberation."
    ]
  },
  {
    "id": "2010-2019/the-social-network",
    "aliases": [
      "Social Network"
    ],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Dorm"
      },
      {
        "type": "word",
        "value": "Rowing"
      },
      {
        "type": "word",
        "value": "Deposition"
      }
    ],
    "distractors": [
      "2010-2019/steve-jobs",
      "2010-2019/moneyball",
      "2010-2019/gone-girl"
    ],
    "explanations": [
      "Code written through a cold Harvard night goes viral.",
      "Henley Regatta oars slice water to electric bass.",
      "Two simultaneous lawsuits frame billion-dollar solitude."
    ]
  },
  {
    "id": "2010-2019/the-tree-of-life-2011",
    "aliases": [
      "Tree of Life"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Grace"
      },
      {
        "type": "word",
        "value": "Cosmos"
      },
      {
        "type": "word",
        "value": "Waco"
      }
    ],
    "distractors": [
      "cinema/the-thin-red-line-1998",
      "cinema/boyhood-2014",
      "cinema/2001-a-space-odyssey-1968"
    ],
    "explanations": [
      "Nature and grace whisper as competing ways through life.",
      "Nebulae and prehistoric seas answer a mother’s grief.",
      "Sun-dappled 1950s Texas lawns hold childhood wonder."
    ]
  },
  {
    "id": "2010-2019/the-wolf-of-wall-street",
    "aliases": [
      "Wolf of Wall Street"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "📞",
        "label": "Penny cold calls"
      },
      {
        "type": "emoji",
        "value": "🛥️",
        "label": "Superyacht"
      },
      {
        "type": "emoji",
        "value": "💸",
        "label": "Wall Street excess"
      }
    ],
    "distractors": [
      "cinema/goodfellas-1990",
      "2010-2019/uncut-gems",
      "2020-2026/babylon-2022"
    ],
    "explanations": [
      "Strip-mall cold calls launch Stratton Oakmont.",
      "Federal agents wait dockside on an Italian superyacht.",
      "Unchecked greed spirals into slapstick excess."
    ]
  },
  {
    "id": "2010-2019/three-colours-red",
    "aliases": [
      "Three Colors Red",
      "Trois couleurs Rouge"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "☎️",
        "label": "Wiretapped calls"
      },
      {
        "type": "emoji",
        "value": "🐕",
        "label": "Stray dog"
      },
      {
        "type": "word",
        "value": "Ferry"
      }
    ],
    "distractors": [
      "2010-2019/certified-copy",
      "cinema/in-the-mood-for-love-2000",
      "2010-2019/a-short-film-about-love"
    ],
    "explanations": [
      "A retired Geneva judge listens in on neighbours’ phone lines.",
      "Returning a struck dog sparks an unlikely bond.",
      "Chance threads converge aboard an English Channel crossing."
    ]
  },
  {
    "id": "2010-2019/uncut-gems",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💎",
        "label": "Black opal"
      },
      {
        "type": "emoji",
        "value": "🏀",
        "label": "Celtics parlay"
      },
      {
        "type": "emoji",
        "value": "🎰",
        "label": "High-stakes bets"
      }
    ],
    "distractors": [
      "2020-2026/marty-supreme",
      "2010-2019/nightcrawler",
      "2010-2019/the-wolf-of-wall-street"
    ],
    "explanations": [
      "A black Ethiopian stone arrives hidden inside a fish.",
      "Stacked Celtics bets escalate every debt at once.",
      "Buzzing security doors trap frantic deals on 47th Street."
    ]
  },
  {
    "id": "2010-2019/your-name",
    "aliases": [
      "Your Name",
      "Kimi no Na wa"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "☄️",
        "label": "Split comet"
      },
      {
        "type": "emoji",
        "value": "🎀",
        "label": "Red braided cord"
      },
      {
        "type": "emoji",
        "value": "🌅",
        "label": "Twilight reunion"
      }
    ],
    "distractors": [
      "cinema/weathering-with-you-2019",
      "cinema/suzume-2022",
      "cinema/spirited-away-2001"
    ],
    "explanations": [
      "A split comet streaks across Japan’s night sky.",
      "A braided red cord binds memory across years.",
      "Two teenagers wake in each other’s lives and meet at kataware-doki."
    ]
  },
  {
    "id": "cinema/amelie-2001",
    "aliases": [
      "Amélie"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥐",
        "label": "Montmartre café"
      },
      {
        "type": "emoji",
        "value": "📸",
        "label": "Photo booth strips"
      },
      {
        "type": "emoji",
        "value": "🧙",
        "label": "Travelling gnome"
      }
    ],
    "distractors": [
      "2010-2019/midnight-in-paris",
      "2010-2019/the-grand-budapest-hotel",
      "cinema/before-sunset-2004"
    ],
    "explanations": [
      "Secret acts of whimsy orchestrate Parisian lives.",
      "Torn photo-booth strips become a romantic scavenger hunt.",
      "A garden gnome sends postcards from landmarks around the globe."
    ]
  },
  {
    "id": "cinema/annihilation-2018",
    "aliases": [
      "Annihilation"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Shimmer"
      },
      {
        "type": "emoji",
        "value": "🧬",
        "label": "Refracted DNA"
      },
      {
        "type": "emoji",
        "value": "🗼",
        "label": "Coastal lighthouse"
      }
    ],
    "distractors": [
      "2010-2019/arrival-2016",
      "cinema/ex-machina-2014",
      "cinema/under-the-skin-2013"
    ],
    "explanations": [
      "An iridescent Shimmer mutates DNA, light, and sound.",
      "Five scientists walk into an uncharted quarantine zone.",
      "Everything converges inside the cratered lighthouse."
    ]
  },
  {
    "id": "cinema/anora-2024",
    "aliases": [
      "Anora"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "💍",
        "label": "Whirlwind ring"
      },
      {
        "type": "word",
        "value": "Brighton"
      },
      {
        "type": "emoji",
        "value": "🎰",
        "label": "Vegas weekend"
      }
    ],
    "distractors": [
      "cinema/the-florida-project-2017",
      "2010-2019/uncut-gems",
      "2020-2026/promising-young-woman"
    ],
    "explanations": [
      "Wintry Brooklyn streets follow an exhausting manhunt.",
      "An impulsive whirlwind ring triggers oligarch panic.",
      "Neon euphoria collides with snowy reality."
    ]
  },
  {
    "id": "cinema/barbie-2023",
    "aliases": [
      "Barbie"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎀",
        "label": "Pink Dreamland"
      },
      {
        "type": "emoji",
        "value": "👠",
        "label": "Flat heels"
      },
      {
        "type": "emoji",
        "value": "🚗",
        "label": "Real-world drive"
      }
    ],
    "distractors": [
      "cinema/the-truman-show-1998",
      "2020-2026/poor-things-2023",
      "cinema/lady-bird-2017"
    ],
    "explanations": [
      "Candy-coloured perfection repeats every morning.",
      "Arched feet suddenly touch the floor flat.",
      "Thoughts of mortality send a doll into the real world."
    ]
  },
  {
    "id": "cinema/birdman-or-the-unexpected-virtue-of-ignorance-2014",
    "aliases": [
      "Birdman"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🎭",
        "label": "Broadway stage"
      },
      {
        "type": "emoji",
        "value": "🥁",
        "label": "Hallway drums"
      },
      {
        "type": "word",
        "value": "Ego"
      }
    ],
    "distractors": [
      "2010-2019/whiplash-2014",
      "2010-2019/black-swan",
      "2020-2026/babylon-2022"
    ],
    "explanations": [
      "A fading actor gambles everything on St. James Theatre.",
      "Live snare rhythms propel a seamless backstage labyrinth.",
      "A gravelly superhero alter ego mocks him from midair."
    ]
  },
  {
    "id": "cinema/children-of-men-2006",
    "aliases": [
      "Children of Men"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Ceasefire"
      },
      {
        "type": "emoji",
        "value": "👶",
        "label": "Newborn cry"
      },
      {
        "type": "emoji",
        "value": "🚣",
        "label": "Foggy rowboat"
      }
    ],
    "distractors": [
      "cinema/28-days-later-2002",
      "cinema/snowpiercer-2013",
      "cinema/gravity-2013"
    ],
    "explanations": [
      "Eighteen childless years push Britain into grey collapse.",
      "Gunfire falls silent at the sound of a newborn’s cry.",
      "A tiny rowboat drifts toward the Tomorrow off Bexhill."
    ]
  },
  {
    "id": "cinema/conclave-2024",
    "aliases": [
      "Conclave"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Sequestered"
      },
      {
        "type": "emoji",
        "value": "🗳️",
        "label": "Paper ballots"
      },
      {
        "type": "emoji",
        "value": "💨",
        "label": "Chimney smoke"
      }
    ],
    "distractors": [
      "2020-2026/tar-2022",
      "cinema/12-angry-men-1957",
      "2020-2026/anatomy-of-a-fall"
    ],
    "explanations": [
      "Locked Vatican halls turn whispered alliances into suspense.",
      "Folded paper votes narrow rival cardinals round by round.",
      "Chimney plumes announce stalemate or a chosen pontiff."
    ]
  },
  {
    "id": "cinema/everything-everywhere-all-at-once-2022",
    "aliases": [
      "Everything Everywhere",
      "EEAAO"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "laundry_receipt",
        "label": "Audited receipts"
      },
      {
        "type": "sticker",
        "value": "googly_rock",
        "label": "Googly-eyed rock"
      },
      {
        "type": "sticker",
        "value": "everything_bagel",
        "label": "Everything bagel"
      }
    ],
    "distractors": [
      "2010-2019/inside-out-2015",
      "cinema/the-matrix-1999",
      "cinema/paprika-2006"
    ],
    "explanations": [
      "Tax-audit receipts pile atop a weary family laundromat.",
      "Two silent canyon stones share subtitled stillness.",
      "Every nihilistic impulse swirls onto one overloaded bagel."
    ]
  },
  {
    "id": "cinema/ex-machina-2014",
    "aliases": [
      "Ex Machina"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Turing"
      },
      {
        "type": "emoji",
        "value": "🤖",
        "label": "Sentient android"
      },
      {
        "type": "emoji",
        "value": "🪞",
        "label": "Glass bunker"
      }
    ],
    "distractors": [
      "2010-2019/her",
      "2010-2019/blade-runner-2049",
      "cinema/annihilation-2018"
    ],
    "explanations": [
      "A billionaire’s subterranean bunker hides in wild mountains.",
      "Seven sessions test whether empathy is simulated or real.",
      "Power cuts darken observation walls for unsupervised talks."
    ]
  },
  {
    "id": "cinema/get-out-2017",
    "aliases": [
      "Get Out"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "teacup_spoon",
        "label": "Teacup & spoon"
      },
      {
        "type": "sticker",
        "value": "deer_antlers",
        "label": "Stag trophy"
      },
      {
        "type": "sticker",
        "value": "camera_flash",
        "label": "Camera flash"
      }
    ],
    "distractors": [
      "cinema/us-2019",
      "cinema/nope-2022",
      "cinema/midsommar-2019"
    ],
    "explanations": [
      "Clinking silver stirs polite conversation into hypnosis.",
      "An eerie drive and wall mount foreshadow the trap.",
      "A sudden camera flash jolts a buried consciousness awake."
    ]
  },
  {
    "id": "cinema/hereditary-2018",
    "aliases": [
      "Hereditary"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🏠",
        "label": "Scale miniatures"
      },
      {
        "type": "word",
        "value": "Click"
      },
      {
        "type": "emoji",
        "value": "👑",
        "label": "Treehouse ritual"
      }
    ],
    "distractors": [
      "cinema/midsommar-2019",
      "cinema/the-witch-2015",
      "cinema/the-shining-1980"
    ],
    "explanations": [
      "Meticulous scale dioramas replicate family trauma.",
      "A sharp percussive click echoes through dark hallways.",
      "Generational dread rises toward a lit backyard attic."
    ]
  },
  {
    "id": "cinema/hero-2002",
    "aliases": [
      "Hero",
      "Ying xiong"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🖌️",
        "label": "Brush calligraphy"
      },
      {
        "type": "word",
        "value": "Colour"
      },
      {
        "type": "emoji",
        "value": "🏹",
        "label": "Rain of arrows"
      }
    ],
    "distractors": [
      "cinema/ran-1985",
      "cinema/seven-samurai-1954",
      "cinema/kill-bill-vol-1-2003"
    ],
    "explanations": [
      "Brushwork reveals swordsmanship inside a desert school.",
      "Red, blue, white, and green retell the same duel.",
      "Volleys darken palace eaves as a nameless warrior speaks."
    ]
  },
  {
    "id": "cinema/in-the-mood-for-love-2000",
    "aliases": [
      "In the Mood for Love",
      "Fa yeung nin wa"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🍜",
        "label": "Noodle thermos"
      },
      {
        "type": "word",
        "value": "Corridor"
      },
      {
        "type": "emoji",
        "value": "🏛️",
        "label": "Angkor secret"
      }
    ],
    "distractors": [
      "2020-2026/past-lives",
      "2020-2026/decision-to-leave",
      "cinema/lost-in-translation-2003"
    ],
    "explanations": [
      "Metal thermos canisters pass on narrow rain-lit stairs.",
      "Slow-motion glances brush inside 1962 Hong Kong apartments.",
      "An unspoken secret is whispered into ancient stone at Angkor."
    ]
  },
  {
    "id": "cinema/inglourious-basterds-2009",
    "aliases": [
      "Inglourious Basterds",
      "Inglorious Bastards"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🥧",
        "label": "Paris strudel"
      },
      {
        "type": "emoji",
        "value": "🤟",
        "label": "Three fingers"
      },
      {
        "type": "word",
        "value": "Nitrate"
      }
    ],
    "distractors": [
      "cinema/django-unchained-2012",
      "cinema/once-upon-a-time-in-hollywood-2019",
      "cinema/pulp-fiction-1994"
    ],
    "explanations": [
      "Fresh cream tops tense polite interrogation in Paris.",
      "Three raised fingers betray a disguise underground.",
      "Volatile 35mm nitrate turns a premiere into history rewritten."
    ]
  },
  {
    "id": "cinema/knives-out-2019",
    "aliases": [
      "Knives Out"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏡",
        "label": "Author’s mansion"
      },
      {
        "type": "emoji",
        "value": "🧶",
        "label": "Cable-knit sweater"
      },
      {
        "type": "emoji",
        "value": "🍩",
        "label": "Doughnut mystery"
      }
    ],
    "distractors": [
      "2020-2026/the-menu-2022",
      "cinema/parasite-2019",
      "2010-2019/the-grand-budapest-hotel"
    ],
    "explanations": [
      "An eccentric crime novelist’s family circles his estate.",
      "Cable-knit wool and autumn knives frame cosy deceit.",
      "Benoit Blanc unravels a hole inside a hole."
    ]
  },
  {
    "id": "cinema/lady-bird-2017",
    "aliases": [
      "Lady Bird"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🩷",
        "label": "Pink arm cast"
      },
      {
        "type": "word",
        "value": "Sacramento"
      },
      {
        "type": "emoji",
        "value": "👗",
        "label": "Thrift rack"
      }
    ],
    "distractors": [
      "2010-2019/little-women-2019",
      "cinema/eighth-grade-2018",
      "2020-2026/the-worst-person-in-the-world"
    ],
    "explanations": [
      "A hot-pink arm cast signed across senior year.",
      "Longing for East Coast culture turns back into love for home.",
      "Mother and daughter clash affectionately over dress racks."
    ]
  },
  {
    "id": "cinema/lost-in-translation-2003",
    "aliases": [
      "Lost in Translation"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Jetlag"
      },
      {
        "type": "emoji",
        "value": "🎤",
        "label": "Tokyo karaoke"
      },
      {
        "type": "emoji",
        "value": "🤫",
        "label": "Unheard whisper"
      }
    ],
    "distractors": [
      "2010-2019/her",
      "cinema/in-the-mood-for-love-2000",
      "2020-2026/past-lives"
    ],
    "explanations": [
      "High hotel windows overlook sleepless neon Tokyo.",
      "Pink wigs and brassy pop songs spark unexpected kinship.",
      "A parting embrace leaves its final words unheard."
    ]
  },
  {
    "id": "cinema/mad-max-fury-road-2015",
    "aliases": [
      "Mad Max Fury Road",
      "Fury Road"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏜️",
        "label": "Wasteland desert"
      },
      {
        "type": "emoji",
        "value": "🎸",
        "label": "Flame guitar"
      },
      {
        "type": "emoji",
        "value": "🚛",
        "label": "Armoured War Rig"
      }
    ],
    "distractors": [
      "cinema/furiosa-a-mad-max-saga-2024",
      "2020-2026/dune-part-two",
      "cinema/snowpiercer-2013"
    ],
    "explanations": [
      "Hoarded water cascades briefly onto desert Wastelanders.",
      "Flame-throwing guitars herald War Boys into sandstorms.",
      "An armoured tanker races out and straight back home."
    ]
  },
  {
    "id": "cinema/memories-of-murder-2003",
    "aliases": [
      "Memories of Murder",
      "Salinui chueok"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🌧️",
        "label": "Rainy rice fields"
      },
      {
        "type": "emoji",
        "value": "📻",
        "label": "Radio ballad"
      },
      {
        "type": "word",
        "value": "Tunnel"
      }
    ],
    "distractors": [
      "cinema/parasite-2019",
      "cinema/se7en-1995",
      "2010-2019/prisoners"
    ],
    "explanations": [
      "1980s provincial detectives fumble clues in sodden rice fields.",
      "A sad radio request precedes every rainy night.",
      "A train tunnel swallows certainty before one final stare."
    ]
  },
  {
    "id": "cinema/midsommar-2019",
    "aliases": [
      "Midsommar"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "midnight_sun",
        "label": "Endless solstice sun"
      },
      {
        "type": "sticker",
        "value": "flower_crown",
        "label": "May Queen crown"
      },
      {
        "type": "sticker",
        "value": "yellow_temple",
        "label": "Yellow timber temple"
      }
    ],
    "distractors": [
      "cinema/hereditary-2018",
      "cinema/the-witch-2015",
      "cinema/suspiria-2018"
    ],
    "explanations": [
      "Unbroken daylight leaves nowhere for grief to hide.",
      "Blooming garlands crown a dizzying village dance.",
      "Pastoral ritual culminates before a yellow triangle."
    ]
  },
  {
    "id": "cinema/mulholland-drive-2001",
    "aliases": [
      "Mulholland Drive",
      "Mulholland Dr"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "street_sign",
        "label": "Hillside road sign"
      },
      {
        "type": "sticker",
        "value": "blue_box",
        "label": "Blue velvet cube"
      },
      {
        "type": "sticker",
        "value": "blue_key",
        "label": "Triangular blue key"
      }
    ],
    "distractors": [
      "cinema/lost-in-translation-2003",
      "cinema/perfect-blue-1997",
      "cinema/under-the-skin-2013"
    ],
    "explanations": [
      "A winding Hollywood road crash erases identity.",
      "Club Silencio reveals the illusion behind the dream.",
      "Unlocking the blue cube collapses fantasy into truth."
    ]
  },
  {
    "id": "cinema/no-country-for-old-men-2007",
    "aliases": [
      "No Country for Old Men"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "cash_satchel",
        "label": "Cash transponder"
      },
      {
        "type": "sticker",
        "value": "air_tank",
        "label": "Captive cylinder"
      },
      {
        "type": "sticker",
        "value": "quarter_coin",
        "label": "Gas-station coin"
      }
    ],
    "distractors": [
      "cinema/there-will-be-blood-2007",
      "cinema/fargo-1996",
      "2010-2019/sicario-2015"
    ],
    "explanations": [
      "Desert scrub hides two million dollars and a beacon.",
      "Compressed air announces an unstoppable pursuer.",
      "Fate turns on calling heads or tails across a counter."
    ]
  },
  {
    "id": "cinema/nope-2022",
    "aliases": [
      "Nope"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🐎",
        "label": "Stunt horses"
      },
      {
        "type": "emoji",
        "value": "☁️",
        "label": "Stationary cloud"
      },
      {
        "type": "emoji",
        "value": "🛸",
        "label": "Sky predator"
      }
    ],
    "distractors": [
      "cinema/get-out-2017",
      "cinema/us-2019",
      "cinema/jaws-1975"
    ],
    "explanations": [
      "Hollywood stunt horses Bolt across dry Agua Dulce.",
      "One stationary cloud never moves above the valley.",
      "Refusing to look upward becomes the rule of survival."
    ]
  },
  {
    "id": "cinema/oldboy-2003",
    "aliases": [
      "Oldboy",
      "Oldeuboi"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥟",
        "label": "Prison dumplings"
      },
      {
        "type": "emoji",
        "value": "🔨",
        "label": "Corridor brawl"
      },
      {
        "type": "emoji",
        "value": "🐙",
        "label": "Sushi counter"
      }
    ],
    "distractors": [
      "2010-2019/the-handmaiden",
      "2020-2026/decision-to-leave",
      "cinema/memories-of-murder-2003"
    ],
    "explanations": [
      "Fried takeout traces the kitchen of a private prison.",
      "A single-shot hammer brawl unfolds sideways down a hall.",
      "Fifteen years locked away give way to five days for why."
    ]
  },
  {
    "id": "cinema/parasite-2019",
    "aliases": [
      "Parasite",
      "Gisaengchung"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🪨",
        "label": "Scholar’s rock"
      },
      {
        "type": "emoji",
        "value": "🍑",
        "label": "Peach allergy"
      },
      {
        "type": "emoji",
        "value": "🪜",
        "label": "Hidden stairs"
      }
    ],
    "distractors": [
      "cinema/snowpiercer-2013",
      "2010-2019/burning-2018",
      "2020-2026/the-menu-2022"
    ],
    "explanations": [
      "A gifted ornamental rock promises material fortune.",
      "Fuzzy peach skin weaponises a household allergy.",
      "Concrete steps divide sunlit lawns from flooded basements."
    ]
  },
  {
    "id": "cinema/portrait-of-a-lady-on-fire-2019",
    "aliases": [
      "Portrait of a Lady on Fire"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎨",
        "label": "Cliffside canvas"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Burning dress hem"
      },
      {
        "type": "emoji",
        "value": "🎻",
        "label": "Vivaldi concerto"
      }
    ],
    "distractors": [
      "2010-2019/the-handmaiden",
      "cinema/in-the-mood-for-love-2000",
      "2010-2019/little-women-2019"
    ],
    "explanations": [
      "A painter memorises her subject on wind-swept cliffs.",
      "Nighttime bonfire singing ignites the hem of a gown.",
      "Orpheus, Vivaldi, and a hidden sketch preserve love."
    ]
  },
  {
    "id": "cinema/saltburn-2023",
    "aliases": [
      "Saltburn"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Oxford"
      },
      {
        "type": "emoji",
        "value": "🛁",
        "label": "Estate bathtub"
      },
      {
        "type": "emoji",
        "value": "🌿",
        "label": "Hedge maze"
      }
    ],
    "distractors": [
      "2020-2026/promising-young-woman",
      "cinema/the-killing-of-a-sacred-deer-2017",
      "cinema/queer-2024"
    ],
    "explanations": [
      "Bicycles and formal gowns divide outsider from aristocrat.",
      "Voyeuristic desire courses through gothic country corridors.",
      "A hedge labyrinth centres a sprawling English summer estate."
    ]
  },
  {
    "id": "cinema/snowpiercer-2013",
    "aliases": [
      "Snowpiercer"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Frozen world"
      },
      {
        "type": "emoji",
        "value": "🚂",
        "label": "Perpetual train"
      },
      {
        "type": "emoji",
        "value": "🪓",
        "label": "Tail rebellion"
      }
    ],
    "distractors": [
      "cinema/parasite-2019",
      "cinema/children-of-men-2006",
      "cinema/mad-max-fury-road-2015"
    ],
    "explanations": [
      "Failed climate engineering locks Earth in white ice.",
      "Humanity circles the globe aboard non-stop carriages.",
      "Rebellion pushes car by car toward the Sacred Engine."
    ]
  },
  {
    "id": "cinema/the-favourite-2018",
    "aliases": [
      "The Favourite",
      "The Favorite"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "👑",
        "label": "Royal court"
      },
      {
        "type": "emoji",
        "value": "🐇",
        "label": "Seventeen rabbits"
      },
      {
        "type": "emoji",
        "value": "🦆",
        "label": "Palace intrigue"
      }
    ],
    "distractors": [
      "2020-2026/poor-things-2023",
      "2010-2019/phantom-thread",
      "cinema/marie-antoinette-2006"
    ],
    "explanations": [
      "Palace intrigue swirls around an ailing monarch.",
      "Seventeen pet rabbits inhabit the royal bedchamber.",
      "Two cousins wage merciless wit for courtly power."
    ]
  },
  {
    "id": "cinema/the-lighthouse-2019",
    "aliases": [
      "The Lighthouse"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌫️",
        "label": "Foghorn isolation"
      },
      {
        "type": "emoji",
        "value": "🐦",
        "label": "Cursed seagull"
      },
      {
        "type": "emoji",
        "value": "🗼",
        "label": "Hypnotic lens"
      }
    ],
    "distractors": [
      "cinema/the-witch-2015",
      "cinema/nosferatu-2024",
      "2010-2019/shutter-island"
    ],
    "explanations": [
      "Booming monochrome isolation traps two wickies on a rock.",
      "Superstition warns never to harm a one-eyed sea bird.",
      "Obsession climbs iron stairs toward the hypnotic lens."
    ]
  },
  {
    "id": "cinema/the-lobster-2015",
    "aliases": [
      "The Lobster"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🏨",
        "label": "Coastal hotel"
      },
      {
        "type": "word",
        "value": "Forty-Five"
      },
      {
        "type": "emoji",
        "value": "🦞",
        "label": "Animal choice"
      }
    ],
    "distractors": [
      "cinema/the-killing-of-a-sacred-deer-2017",
      "2020-2026/poor-things-2023",
      "2010-2019/her"
    ],
    "explanations": [
      "Single guests check into a rigid coastal resort.",
      "Forty-five days remain to find a matching partner or transform.",
      "Rebellious Loners forbid romance beneath forest trees."
    ]
  },
  {
    "id": "cinema/the-substance-2024",
    "aliases": [
      "The Substance"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "walk_star",
        "label": "Cracked Walk star"
      },
      {
        "type": "sticker",
        "value": "neon_vial",
        "label": "Activator vial"
      },
      {
        "type": "sticker",
        "value": "seven_days",
        "label": "Seven-day rule"
      }
    ],
    "distractors": [
      "2010-2019/black-swan",
      "cinema/the-neon-demon-2016",
      "cinema/perfect-blue-1997"
    ],
    "explanations": [
      "Fading Hollywood fame fractures underfoot.",
      "A glowing black-market serum births a younger self.",
      "Respect the balance: seven days on, seven days off."
    ]
  },
  {
    "id": "cinema/the-zone-of-interest-2023",
    "aliases": [
      "Zone of Interest"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Garden"
      },
      {
        "type": "word",
        "value": "Wall"
      },
      {
        "type": "word",
        "value": "Thermal"
      }
    ],
    "distractors": [
      "cinema/under-the-skin-2013",
      "cinema/schindler-s-list-1993",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Greenhouses and dahlias bloom in manicured domestic calm.",
      "A concrete perimeter separates family life from unspeakable sound.",
      "Night-vision apples glow like quiet acts of mercy."
    ]
  },
  {
    "id": "cinema/there-will-be-blood-2007",
    "aliases": [
      "There Will Be Blood"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "oil_derrick",
        "label": "California derrick"
      },
      {
        "type": "sticker",
        "value": "tall_milkshake",
        "label": "Milkshake & straw"
      },
      {
        "type": "sticker",
        "value": "bowling_pin",
        "label": "Bowling alley pin"
      }
    ],
    "distractors": [
      "2010-2019/the-master-2012",
      "cinema/no-country-for-old-men-2007",
      "2020-2026/killers-of-the-flower-moon"
    ],
    "explanations": [
      "Silver prospecting hardens into ruthless oil empire.",
      "Drainage becomes a fierce metaphor for conquest.",
      "An echoing private bowling lane seals the reckoning."
    ]
  },
  {
    "id": "cinema/under-the-skin-2013",
    "aliases": [
      "Under the Skin"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Van"
      },
      {
        "type": "word",
        "value": "Highlands"
      },
      {
        "type": "word",
        "value": "Void"
      }
    ],
    "distractors": [
      "cinema/annihilation-2018",
      "cinema/the-zone-of-interest-2023",
      "cinema/ex-machina-2014"
    ],
    "explanations": [
      "A lone driver offers lifts down wet Glasgow streets.",
      "Scottish mist slowly awakens unfamiliar human empathy.",
      "Glossy black floors swallow unsuspecting strangers."
    ]
  },
  {
    "id": "cinema/us-2019",
    "aliases": [
      "Us"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "boardwalk_funhouse",
        "label": "Mirror funhouse"
      },
      {
        "type": "sticker",
        "value": "red_jumpsuit",
        "label": "Crimson jumpsuit"
      },
      {
        "type": "sticker",
        "value": "brass_shears",
        "label": "Brass shears"
      }
    ],
    "distractors": [
      "cinema/get-out-2017",
      "cinema/nope-2022",
      "cinema/hereditary-2018"
    ],
    "explanations": [
      "A 1986 Santa Cruz hall of mirrors echoes decades later.",
      "Silent figures in red appear in the family driveway.",
      "Gleaming golden shears sever the tethered doubles."
    ]
  },
  {
    "id": "cinema/12-angry-men-1957",
    "aliases": [
      "Twelve Angry Men"
    ],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Heatwave"
      },
      {
        "type": "word",
        "value": "Doubt"
      },
      {
        "type": "word",
        "value": "Unanimous"
      }
    ],
    "distractors": [
      "cinema/rear-window-1954",
      "cinema/conclave-2024",
      "2020-2026/anatomy-of-a-fall"
    ],
    "explanations": [
      "A broken fan traps twelve jurors in sweltering summer air.",
      "A second pawnshop blade challenges eyewitness certainty.",
      "One dissenting vote turns eleven minds through reason."
    ]
  },
  {
    "id": "cinema/2001-a-space-odyssey-1968",
    "aliases": [
      "2001",
      "Space Odyssey"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "monolith",
        "label": "Black monolith"
      },
      {
        "type": "sticker",
        "value": "hal_eye",
        "label": "Red computer lens"
      },
      {
        "type": "sticker",
        "value": "space_helmet",
        "label": "EVA space helmet"
      }
    ],
    "distractors": [
      "2010-2019/interstellar",
      "cinema/alien-director-s-cut-1979",
      "cinema/blade-runner-the-final-cut-1982"
    ],
    "explanations": [
      "A towering black slab guides leaps in evolution.",
      "HAL 9000 watches calmly through a glowing red eye.",
      "Drifting beyond Jupiter opens the Stargate."
    ]
  },
  {
    "id": "cinema/a-clockwork-orange-1971",
    "aliases": [
      "Clockwork Orange"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥛",
        "label": "Korova milkbar"
      },
      {
        "type": "emoji",
        "value": "👁️",
        "label": "Forced cinema"
      },
      {
        "type": "emoji",
        "value": "🎼",
        "label": "Beethoven’s Ninth"
      }
    ],
    "distractors": [
      "cinema/the-shining-1980",
      "cinema/full-metal-jacket-1987",
      "cinema/trainspotting-1996"
    ],
    "explanations": [
      "Bowler-hatted droogs plot nights inside the Korova Milkbar.",
      "State conditioning strips free will on a cinema screen.",
      "The Ninth Symphony shifts from ecstasy into torment."
    ]
  },
  {
    "id": "cinema/alien-director-s-cut-1979",
    "aliases": [
      "Alien"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚀",
        "label": "Tug Nostromo"
      },
      {
        "type": "emoji",
        "value": "🐈",
        "label": "Ship cat Jonesy"
      },
      {
        "type": "emoji",
        "value": "👽",
        "label": "Airlock stowaway"
      }
    ],
    "distractors": [
      "cinema/aliens-1986",
      "cinema/the-thing-1982",
      "cinema/2001-a-space-odyssey-1968"
    ],
    "explanations": [
      "Commercial tug Nostromo wakes early to an unknown signal.",
      "Searching dark vents for an orange tabby cat.",
      "Sole survivor Ripley faces the stowaway in the shuttle."
    ]
  },
  {
    "id": "cinema/apocalypse-now-1979",
    "aliases": [
      "Apocalypse Now"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🚁",
        "label": "Dawn helicopters"
      },
      {
        "type": "emoji",
        "value": "🚤",
        "label": "Upriver patrol"
      },
      {
        "type": "word",
        "value": "Kurtz"
      }
    ],
    "distractors": [
      "cinema/full-metal-jacket-1987",
      "cinema/the-thin-red-line-1998",
      "cinema/saving-private-ryan-1998"
    ],
    "explanations": [
      "Helicopters crest coastal dawn to Wagner’s Valkyries.",
      "A patrol boat snakes deeper into surreal hallucination.",
      "A rogue colonel waits at the end of the river."
    ]
  },
  {
    "id": "cinema/back-to-the-future-1985",
    "aliases": [
      "Back to the Future"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "flux_cap",
        "label": "Flux capacitor"
      },
      {
        "type": "sticker",
        "value": "clock_tower",
        "label": "Courthouse clock"
      },
      {
        "type": "sticker",
        "value": "speed_88",
        "label": "88 mph gauge"
      }
    ],
    "distractors": [
      "cinema/jurassic-park-1993",
      "cinema/e-t-the-extra-terrestrial-1982",
      "cinema/the-truman-show-1998"
    ],
    "explanations": [
      "A glowing Y-shaped device makes time travel possible.",
      "Lightning strikes Hill Valley clock tower at 10:04 PM.",
      "Fire trails ignite the instant the dash hits eighty-eight."
    ]
  },
  {
    "id": "cinema/blade-runner-the-final-cut-1982",
    "aliases": [
      "Blade Runner"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "voight_eye",
        "label": "Empathy pupil test"
      },
      {
        "type": "sticker",
        "value": "origami_unicorn",
        "label": "Foil unicorn"
      },
      {
        "type": "sticker",
        "value": "neon_umbrella",
        "label": "Acid-rain umbrella"
      }
    ],
    "distractors": [
      "2010-2019/blade-runner-2049",
      "cinema/alien-director-s-cut-1979",
      "cinema/ghost-in-the-shell-1995"
    ],
    "explanations": [
      "Voight-Kampff lenses measure involuntary pupil response.",
      "Folded tinfoil figures hint at implanted memories.",
      "Fleeting life dissolves like tears in endless rain."
    ]
  },
  {
    "id": "cinema/casablanca-1942",
    "aliases": [
      "Casablanca"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Transit"
      },
      {
        "type": "emoji",
        "value": "🎹",
        "label": "Rick’s café"
      },
      {
        "type": "emoji",
        "value": "✈️",
        "label": "Foggy tarmac"
      }
    ],
    "distractors": [
      "cinema/rear-window-1954",
      "cinema/before-sunrise-1995",
      "cinema/in-the-mood-for-love-2000"
    ],
    "explanations": [
      "Signed letters of transit offer passage out of wartime Morocco.",
      "A forbidden song brings Paris flooding back to Rick’s.",
      "Foggy runway headlights frame sacrifice above romance."
    ]
  },
  {
    "id": "cinema/fargo-1996",
    "aliases": [
      "Fargo"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚗",
        "label": "Staged ransom"
      },
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Minnesota snow"
      },
      {
        "type": "emoji",
        "value": "💵",
        "label": "Buried cash"
      }
    ],
    "distractors": [
      "cinema/no-country-for-old-men-2007",
      "cinema/the-big-lebowski-1998",
      "2010-2019/prisoners"
    ],
    "explanations": [
      "A car salesman’s staged kidnapping spirals immediately.",
      "Buried cash vanishes along endless white Minnesota fence-lines.",
      "Pregnant Chief Marge Gunderson meets banality in the snow."
    ]
  },
  {
    "id": "cinema/fight-club-1999",
    "aliases": [
      "Fight Club"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "coffee_cup",
        "label": "Sleepless coffee"
      },
      {
        "type": "sticker",
        "value": "pink_soap",
        "label": "Pink soap bar"
      },
      {
        "type": "sticker",
        "value": "boxing_ring",
        "label": "Basement bulb"
      }
    ],
    "distractors": [
      "cinema/se7en-1995",
      "cinema/american-beauty-1999",
      "cinema/the-matrix-1999"
    ],
    "explanations": [
      "Insomnia blurs catalogue consumerism into a fog.",
      "Bars of Paper Street soap fund escalating chaos.",
      "First rule: you do not talk about what happens below."
    ]
  },
  {
    "id": "cinema/forrest-gump-1994",
    "aliases": [
      "Forrest Gump"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🪶",
        "label": "Floating feather"
      },
      {
        "type": "emoji",
        "value": "🍫",
        "label": "Box of chocolates"
      },
      {
        "type": "emoji",
        "value": "🦐",
        "label": "Shrimp boat"
      }
    ],
    "distractors": [
      "cinema/the-shawshank-redemption-1994",
      "cinema/the-truman-show-1998",
      "cinema/back-to-the-future-1985"
    ],
    "explanations": [
      "A breeze carries a white feather to a Savannah bus stop.",
      "Decades of American history unfold in conversation.",
      "Keeping a wartime promise builds a Gulf Coast fishing fleet."
    ]
  },
  {
    "id": "cinema/goodfellas-1990",
    "aliases": [
      "GoodFellas"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Copacabana"
      },
      {
        "type": "emoji",
        "value": "🍝",
        "label": "Sunday sauce"
      },
      {
        "type": "emoji",
        "value": "🚁",
        "label": "Circling helicopter"
      }
    ],
    "distractors": [
      "cinema/the-godfather-1972",
      "2010-2019/the-wolf-of-wall-street",
      "cinema/heat-1995"
    ],
    "explanations": [
      "Brooklyn boyhood dreams begin across the street.",
      "An unbroken steadicam glides through kitchen doors to front row.",
      "One paranoid Sunday Jugs sauce, errands, and circling skies."
    ]
  },
  {
    "id": "cinema/heat-1995",
    "aliases": [
      "Heat"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "⏱️",
        "label": "Thirty seconds"
      },
      {
        "type": "emoji",
        "value": "☕",
        "label": "Midnight diner"
      },
      {
        "type": "word",
        "value": "Tarmac"
      }
    ],
    "distractors": [
      "cinema/the-dark-knight-2008",
      "2010-2019/drive-2011",
      "cinema/reservoir-dogs-1992"
    ],
    "explanations": [
      "Stopwatch discipline governs thirty-second Los Angeles heists.",
      "Cop and thief share coffee across a midnight table.",
      "Airport runway floodlights cast long final shadows."
    ]
  },
  {
    "id": "cinema/jaws-1975",
    "aliases": [
      "Jaws"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏖️",
        "label": "Summer beach"
      },
      {
        "type": "emoji",
        "value": "🚤",
        "label": "Fishing boat"
      },
      {
        "type": "emoji",
        "value": "🦈",
        "label": "Dorsal fin"
      }
    ],
    "distractors": [
      "cinema/jurassic-park-1993",
      "cinema/alien-director-s-cut-1979",
      "cinema/nope-2022"
    ],
    "explanations": [
      "Amity Island keeps summer beaches open for holiday crowds.",
      "Three yellow barrels surface ominously behind the Orca.",
      "Two bass notes announce an unseen predator below."
    ]
  },
  {
    "id": "cinema/jurassic-park-1993",
    "aliases": [
      "Jurassic Park"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "amber_fossil",
        "label": "Mosquito in amber"
      },
      {
        "type": "sticker",
        "value": "water_ripples",
        "label": "Water cup ripples"
      },
      {
        "type": "sticker",
        "value": "dino_track",
        "label": "Giant mud footprint"
      }
    ],
    "distractors": [
      "cinema/jaws-1975",
      "cinema/raiders-of-the-lost-ark-1981",
      "cinema/aliens-1986"
    ],
    "explanations": [
      "Prehistoric DNA sleeps inside golden tree resin.",
      "Rhythmic vibrations ripple across a dashboard glass.",
      "Tropical storm failure unleashes apex predators."
    ]
  },
  {
    "id": "cinema/leon-the-professional-1994",
    "aliases": [
      "Leon",
      "Léon",
      "The Professional"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥛",
        "label": "Fresh milk"
      },
      {
        "type": "emoji",
        "value": "🪴",
        "label": "Potted plant"
      },
      {
        "type": "emoji",
        "value": "🕶️",
        "label": "Round dark shades"
      }
    ],
    "distractors": [
      "2010-2019/le-samourai",
      "2010-2019/drive-2011",
      "cinema/the-fifth-element-1997"
    ],
    "explanations": [
      "Cartons of fresh milk sustain a solitary Manhattan cleaner.",
      "An aglaonema pot has no roots, just like its owner.",
      "A twelve-year-old neighbour knocks for refuge down the hall."
    ]
  },
  {
    "id": "cinema/psycho-1960",
    "aliases": [
      "Psycho"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💵",
        "label": "Stolen cash"
      },
      {
        "type": "emoji",
        "value": "🏨",
        "label": "Vacant motel"
      },
      {
        "type": "emoji",
        "value": "🚿",
        "label": "Shower strings"
      }
    ],
    "distractors": [
      "cinema/rear-window-1954",
      "cinema/the-shining-1980",
      "cinema/the-silence-of-the-lambs-1991"
    ],
    "explanations": [
      "Forty thousand stolen dollars steer an impulse getaway.",
      "Rainy highway headlights pull off at twelve vacant cabins.",
      "Strings shriek across cinema’s sharpest midpoint rupture."
    ]
  },
  {
    "id": "cinema/pulp-fiction-1994",
    "aliases": [
      "Pulp Fiction"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "gold_briefcase",
        "label": "Glowing briefcase"
      },
      {
        "type": "sticker",
        "value": "gold_watch",
        "label": "Heirloom gold watch"
      },
      {
        "type": "sticker",
        "value": "cherry_shake",
        "label": "Five-dollar shake"
      }
    ],
    "distractors": [
      "cinema/reservoir-dogs-1992",
      "cinema/kill-bill-vol-1-2003",
      "cinema/inglourious-basterds-2009"
    ],
    "explanations": [
      "Combination 666 bathes onlookers in golden light.",
      "A boxer risks everything to recover his father’s watch.",
      "Diner shakes and twist contests loop out of order."
    ]
  },
  {
    "id": "cinema/ran-1985",
    "aliases": [
      "Ran"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏹",
        "label": "Three arrows"
      },
      {
        "type": "emoji",
        "value": "🚩",
        "label": "Warring banners"
      },
      {
        "type": "emoji",
        "value": "🏰",
        "label": "Burning castle"
      }
    ],
    "distractors": [
      "cinema/seven-samurai-1954",
      "cinema/hero-2002",
      "cinema/apocalypse-now-1979"
    ],
    "explanations": [
      "One arrow snaps easily while three bound together hold.",
      "Red, yellow, and blue armies clash in silent carnage.",
      "King Lear reimagined across burning Japanese castles."
    ]
  },
  {
    "id": "cinema/rear-window-1954",
    "aliases": [
      "Rear Window"
    ],
    "difficulty": "classic",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🦽",
        "label": "Broken leg"
      },
      {
        "type": "emoji",
        "value": "📷",
        "label": "Telephoto lens"
      },
      {
        "type": "word",
        "value": "Courtyard"
      }
    ],
    "distractors": [
      "cinema/psycho-1960",
      "cinema/12-angry-men-1957",
      "2010-2019/a-short-film-about-love"
    ],
    "explanations": [
      "A broken leg confines a photojournalist through summer heat.",
      "Open Greenwich Village windows stage miniature lives.",
      "Long-focus lenses catch midnight trips with a sample case."
    ]
  },
  {
    "id": "cinema/schindler-s-list-1993",
    "aliases": [
      "Schindlers List"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏭",
        "label": "Enamelware factory"
      },
      {
        "type": "emoji",
        "value": "🧥",
        "label": "Single red coat"
      },
      {
        "type": "emoji",
        "value": "📝",
        "label": "Typed roster"
      }
    ],
    "distractors": [
      "cinema/saving-private-ryan-1998",
      "cinema/the-zone-of-interest-2023",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Kraków factory pots become shields against deportation.",
      "One spot of red moves through monochrome streets.",
      "Pages of typed names become an absolute good."
    ]
  },
  {
    "id": "cinema/se7en-1995",
    "aliases": [
      "Seven"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌧️",
        "label": "Seven days rain"
      },
      {
        "type": "emoji",
        "value": "📚",
        "label": "Deadly research"
      },
      {
        "type": "emoji",
        "value": "📦",
        "label": "Desert delivery"
      }
    ],
    "distractors": [
      "cinema/fight-club-1999",
      "cinema/the-silence-of-the-lambs-1991",
      "2010-2019/prisoners"
    ],
    "explanations": [
      "Six days of bleak downpour precede a sun-bleached finale.",
      "Late-night research links Dante and Chaucer to crime scenes.",
      "A courier van approaches high-voltage desert towers."
    ]
  },
  {
    "id": "cinema/seven-samurai-1954",
    "aliases": [
      "Shichinin no samurai"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌾",
        "label": "Village harvest"
      },
      {
        "type": "emoji",
        "value": "⚔️",
        "label": "Seven swords"
      },
      {
        "type": "emoji",
        "value": "🌧️",
        "label": "Muddy battle"
      }
    ],
    "distractors": [
      "cinema/ran-1985",
      "cinema/high-and-low-1963",
      "cinema/saving-private-ryan-1998"
    ],
    "explanations": [
      "Hungry farmers offer three meals of rice for protection.",
      "Forty mounted raiders vow to return after harvest.",
      "Six circles and one triangle flutter over rain-swept mud."
    ]
  },
  {
    "id": "cinema/taxi-driver-1976",
    "aliases": [
      "Taxi Driver"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚕",
        "label": "Nightshift cab"
      },
      {
        "type": "emoji",
        "value": "🪞",
        "label": "Mirror rehearsal"
      },
      {
        "type": "emoji",
        "value": "🌃",
        "label": "Steaming streets"
      }
    ],
    "distractors": [
      "2010-2019/nightcrawler",
      "cinema/joker-2019",
      "cinema/goodfellas-1990"
    ],
    "explanations": [
      "Yellow checkers glide through steam vents after midnight.",
      "Practising a fast draw alone in a bare apartment.",
      "Alienation sharpens into vigilante fury."
    ]
  },
  {
    "id": "cinema/the-big-lebowski-1998",
    "aliases": [
      "Big Lebowski"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🧶",
        "label": "Tied-together rug"
      },
      {
        "type": "emoji",
        "value": "🥛",
        "label": "White Russian"
      },
      {
        "type": "emoji",
        "value": "🎳",
        "label": "Bowling league"
      }
    ],
    "distractors": [
      "cinema/fargo-1996",
      "cinema/inherent-vice-2014",
      "cinema/pulp-fiction-1994"
    ],
    "explanations": [
      "Mistaken identity ruins the rug that tied the room together.",
      "White Russians accompany sprawling L.A. detective tangents.",
      "Bowling-alley camaraderie anchors the Dude’s philosophy."
    ]
  },
  {
    "id": "cinema/the-dark-knight-2008",
    "aliases": [
      "Dark Knight"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🤡",
        "label": "Heist mask"
      },
      {
        "type": "emoji",
        "value": "🪙",
        "label": "Scarred coin"
      },
      {
        "type": "emoji",
        "value": "⛴️",
        "label": "Gotham ferries"
      }
    ],
    "distractors": [
      "2010-2019/the-dark-knight-rises",
      "2020-2026/the-batman",
      "cinema/heat-1995"
    ],
    "explanations": [
      "Accomplice masks open an audacious daylight heist.",
      "Gotham’s white knight flips chance into tragedy.",
      "Two harbor boats refuse a social experiment in chaos."
    ]
  },
  {
    "id": "cinema/the-godfather-1972",
    "aliases": [
      "Godfather"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💍",
        "label": "Family wedding"
      },
      {
        "type": "emoji",
        "value": "🍊",
        "label": "Rolling oranges"
      },
      {
        "type": "emoji",
        "value": "⛪",
        "label": "Solemn baptism"
      }
    ],
    "distractors": [
      "cinema/the-godfather-part-ii-1974",
      "cinema/goodfellas-1990",
      "cinema/apocalypse-now-1979"
    ],
    "explanations": [
      "Favours are granted in a darkened study during festivities.",
      "Rolling citrus fruits quietly foreshadow violence.",
      "Sacred organ vows intercut with consolidating power."
    ]
  },
  {
    "id": "cinema/the-godfather-part-ii-1974",
    "aliases": [
      "Godfather Part 2",
      "The Godfather Part 2",
      "Godfather II"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "word",
        "value": "Ellis"
      },
      {
        "type": "emoji",
        "value": "🇨🇺",
        "label": "Havana New Year"
      },
      {
        "type": "emoji",
        "value": "🚣",
        "label": "Tahoe boathouse"
      }
    ],
    "distractors": [
      "cinema/the-godfather-1972",
      "cinema/goodfellas-1990",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Young Vito gazes silently from quarantine in 1901.",
      "New Year’s Eve in Cuba exposes betrayal close to home.",
      "Lake Tahoe winter seals an unforgivable family order."
    ]
  },
  {
    "id": "cinema/the-lord-of-the-rings-the-fellowship-of-the-ring-2001",
    "aliases": [
      "The Fellowship of the Ring",
      "Fellowship of the Ring",
      "Lord of the Rings"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "round_door",
        "label": "Round green door"
      },
      {
        "type": "sticker",
        "value": "one_ring",
        "label": "Inscribed gold ring"
      },
      {
        "type": "sticker",
        "value": "elven_leaf",
        "label": "Elven cloak brooch"
      }
    ],
    "distractors": [
      "cinema/the-green-knight-2021",
      "cinema/princess-mononoke-1997",
      "cinema/harry-potter-and-the-prisoner-of-azkaban-2004"
    ],
    "explanations": [
      "Peaceful green hills of the Shire give way to shadow.",
      "Fiery script surfaces when gold touches hearth embers.",
      "Nine companions set south from Rivendell."
    ]
  },
  {
    "id": "cinema/the-matrix-1999",
    "aliases": [
      "Matrix"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "green_code",
        "label": "Falling green code"
      },
      {
        "type": "sticker",
        "value": "red_blue_pills",
        "label": "Red & blue pills"
      },
      {
        "type": "sticker",
        "value": "dark_shades",
        "label": "Dark sunglasses"
      }
    ],
    "distractors": [
      "2010-2019/inception",
      "cinema/ghost-in-the-shell-1995",
      "cinema/blade-runner-the-final-cut-1982"
    ],
    "explanations": [
      "Cascading emerald symbols hide beneath everyday reality.",
      "One capsule wakes you; the other restores the illusion.",
      "Time bends as bullets ripple through simulated air."
    ]
  },
  {
    "id": "cinema/the-shawshank-redemption-1994",
    "aliases": [
      "Shawshank Redemption",
      "Shawshank"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🔨",
        "label": "Rock hammer"
      },
      {
        "type": "emoji",
        "value": "🖼️",
        "label": "Wall poster"
      },
      {
        "type": "emoji",
        "value": "🏖️",
        "label": "Pacific escape"
      }
    ],
    "distractors": [
      "cinema/forrest-gump-1994",
      "cinema/12-angry-men-1957",
      "cinema/pulp-fiction-1994"
    ],
    "explanations": [
      "Mozart floats across stone prison yards from a locked office.",
      "Pin-up glamour conceals nineteen years of patient geology.",
      "Pacific blue waters await memory-free freedom."
    ]
  },
  {
    "id": "cinema/the-shining-1980",
    "aliases": [
      "Shining"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "room_237_key",
        "label": "Room 237 key"
      },
      {
        "type": "sticker",
        "value": "vintage_typewriter",
        "label": "Typed manifesto"
      },
      {
        "type": "sticker",
        "value": "fire_axe",
        "label": "Fire axe"
      }
    ],
    "distractors": [
      "cinema/psycho-1960",
      "cinema/hereditary-2018",
      "cinema/a-clockwork-orange-1971"
    ],
    "explanations": [
      "Forbidden Room 237 haunts the snowbound Overlook Hotel.",
      "Reams of paper repeat one chilling sentence.",
      "Splintered bathroom wood seals winter madness."
    ]
  },
  {
    "id": "cinema/the-silence-of-the-lambs-1991",
    "aliases": [
      "Silence of the Lambs"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "fbi_badge",
        "label": "Quantico trainee"
      },
      {
        "type": "sticker",
        "value": "glass_cell",
        "label": "Perforated glass"
      },
      {
        "type": "sticker",
        "value": "skull_moth",
        "label": "Death’s-head moth"
      }
    ],
    "distractors": [
      "cinema/se7en-1995",
      "2010-2019/prisoners",
      "cinema/psycho-1960"
    ],
    "explanations": [
      "A young FBI trainee descends into maximum security.",
      "Quid pro quo conversations pass through dotted glass.",
      "Metamorphosis pupae leave a haunting signature."
    ]
  },
  {
    "id": "cinema/the-thing-1982",
    "aliases": [
      "The Thing"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🧊",
        "label": "Antarctic outpost"
      },
      {
        "type": "emoji",
        "value": "🐕",
        "label": "Sled husky"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Blood test"
      }
    ],
    "distractors": [
      "cinema/alien-director-s-cut-1979",
      "cinema/annihilation-2018",
      "cinema/halloween-1978"
    ],
    "explanations": [
      "Twelve researchers winter at U.S. Outpost 31.",
      "A chased sled dog brings imitation inside the perimeter.",
      "Hot copper wire tests samples of crew blood."
    ]
  },
  {
    "id": "cinema/the-truman-show-1998",
    "aliases": [
      "Truman Show"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "📺",
        "label": "Live broadcast"
      },
      {
        "type": "emoji",
        "value": "⛵",
        "label": "Sailboat escape"
      },
      {
        "type": "emoji",
        "value": "🚪",
        "label": "Painted sky door"
      }
    ],
    "distractors": [
      "cinema/eternal-sunshine-of-the-spotless-mind-2004",
      "cinema/barbie-2023",
      "cinema/forrest-gump-1994"
    ],
    "explanations": [
      "Every friendly greeting on Seahaven Island hits its mark.",
      "Conquering fear of water steers past artificial storms.",
      "A painted sky stops at a staircase and exit door."
    ]
  },
  {
    "id": "cinema/the-wizard-of-oz-1939",
    "aliases": [
      "Wizard of Oz"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "tornado_house",
        "label": "Kansas cyclone"
      },
      {
        "type": "sticker",
        "value": "yellow_brick",
        "label": "Golden road"
      },
      {
        "type": "sticker",
        "value": "ruby_slippers",
        "label": "Ruby slippers"
      }
    ],
    "distractors": [
      "cinema/spirited-away-2001",
      "cinema/wicked-2024",
      "cinema/beauty-and-the-beast-1991"
    ],
    "explanations": [
      "A fierce prairie twister lifts Dorothy out of sepia.",
      "Golden stones wind straight toward Emerald City.",
      "Three clicks of glittering red heels lead home."
    ]
  },
  {
    "id": "cinema/akira-1988",
    "aliases": [
      "Akira"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏙️",
        "label": "Neo-Tokyo"
      },
      {
        "type": "emoji",
        "value": "🏍️",
        "label": "Crimson slide"
      },
      {
        "type": "emoji",
        "value": "💥",
        "label": "Psychic blast"
      }
    ],
    "distractors": [
      "cinema/ghost-in-the-shell-1995",
      "cinema/paprika-2006",
      "cinema/blade-runner-the-final-cut-1982"
    ],
    "explanations": [
      "Rebuilt metropolis pulses thirty-one years after catastrophe.",
      "A crimson futuristic motorcycle skids sideways in sparks.",
      "Psychic experiments awaken apocalyptic power beneath the stadium."
    ]
  },
  {
    "id": "cinema/coraline-2009",
    "aliases": [
      "Coraline"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "small_door",
        "label": "Tiny secret door"
      },
      {
        "type": "sticker",
        "value": "coraline_doll",
        "label": "Rag twin doll"
      },
      {
        "type": "sticker",
        "value": "black_button",
        "label": "Button & thread"
      }
    ],
    "distractors": [
      "cinema/the-nightmare-before-christmas-1993",
      "cinema/spirited-away-2001",
      "cinema/corpse-bride-2005"
    ],
    "explanations": [
      "A bricked-up wallpaper door opens into a midnight tunnel.",
      "A stitched twin watches every wishful sigh.",
      "Sewing black buttons over eyes is the price of staying."
    ]
  },
  {
    "id": "cinema/fantastic-mr-fox-2009",
    "aliases": [
      "Fantastic Mr Fox"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🦊",
        "label": "Corduroy fox"
      },
      {
        "type": "emoji",
        "value": "🍎",
        "label": "Sparkling cider"
      },
      {
        "type": "emoji",
        "value": "🚜",
        "label": "Three farmers"
      }
    ],
    "distractors": [
      "cinema/isle-of-dogs-2018",
      "2010-2019/the-grand-budapest-hotel",
      "cinema/ratatouille-2007"
    ],
    "explanations": [
      "Stop-motion fur rustles inside tailored autumn suits.",
      "Three mean farmers guard liquid gold cellars.",
      "Click-whistle trademarks punctuate underground ingenuity."
    ]
  },
  {
    "id": "cinema/flow-2024",
    "aliases": [
      "Flow",
      "Straume"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌊",
        "label": "Rising flood"
      },
      {
        "type": "emoji",
        "value": "🐈‍⬛",
        "label": "Solitary dark cat"
      },
      {
        "type": "emoji",
        "value": "⛵",
        "label": "Shared sailboat"
      }
    ],
    "distractors": [
      "cinema/the-wild-robot-2024",
      "cinema/the-boy-and-the-heron-2023",
      "cinema/spirited-away-2001"
    ],
    "explanations": [
      "Sudden floods submerge forests without a word of human speech.",
      "Rising waters force a cautious cat out of solitude.",
      "Capybara, lemur, dog, and secretarybird share one wooden hull."
    ]
  },
  {
    "id": "cinema/grave-of-the-fireflies-1988",
    "aliases": [
      "Grave of the Fireflies",
      "Hotaru no haka"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🍬",
        "label": "Fruit drop tin"
      },
      {
        "type": "emoji",
        "value": "🏞️",
        "label": "Lakeside shelter"
      },
      {
        "type": "emoji",
        "value": "✨",
        "label": "Summer fireflies"
      }
    ],
    "distractors": [
      "cinema/the-wind-rises-2013",
      "cinema/the-boy-and-the-heron-2023",
      "cinema/my-neighbor-totoro-1988"
    ],
    "explanations": [
      "Two siblings make a lakeside cave their wartime refuge.",
      "Fruit drops rattled with water stretch small comforts.",
      "Fleeting summer insects illuminate fragile memory."
    ]
  },
  {
    "id": "cinema/howl-s-moving-castle-2004",
    "aliases": [
      "Howls Moving Castle"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "👒",
        "label": "Hat-maker curse"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Hearth demon"
      },
      {
        "type": "emoji",
        "value": "🏰",
        "label": "Walking castle"
      }
    ],
    "distractors": [
      "cinema/spirited-away-2001",
      "cinema/kiki-s-delivery-service-1989",
      "cinema/the-boy-and-the-heron-2023"
    ],
    "explanations": [
      "A quiet hat-maker carries an ageing curse with resolve.",
      "Calcifer powers clanking chimneys on iron legs.",
      "Four coloured portal quadrants open one door onto four places."
    ]
  },
  {
    "id": "cinema/my-neighbor-totoro-1988",
    "aliases": [
      "My Neighbour Totoro",
      "Totoro"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌰",
        "label": "Forest acorns"
      },
      {
        "type": "emoji",
        "value": "☂️",
        "label": "Rainy bus stop"
      },
      {
        "type": "emoji",
        "value": "🚌",
        "label": "Forest spirit bus"
      }
    ],
    "distractors": [
      "cinema/kiki-s-delivery-service-1989",
      "cinema/ponyo-2008",
      "cinema/spirited-away-2001"
    ],
    "explanations": [
      "Tiny forest trails lead two sisters beneath roots.",
      "Drops drum loudly on borrowed umbrellas at dusk.",
      "Guardian spirits snooze inside an ancient shrine tree."
    ]
  },
  {
    "id": "cinema/paprika-2006",
    "aliases": [
      "Paprika"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💤",
        "label": "Dream device"
      },
      {
        "type": "emoji",
        "value": "🎺",
        "label": "Surreal parade"
      },
      {
        "type": "emoji",
        "value": "🌶️",
        "label": "Dream alter ego"
      }
    ],
    "distractors": [
      "cinema/perfect-blue-1997",
      "2010-2019/inception",
      "cinema/akira-1988"
    ],
    "explanations": [
      "Stolen DC Mini prototypes let dreamers enter others’ sleep.",
      "Marching appliances and dolls spill into waking streets.",
      "An alter ego navigates cinema and psyche."
    ]
  },
  {
    "id": "cinema/perfect-blue-1997",
    "aliases": [
      "Perfect Blue"
    ],
    "difficulty": "challenge",
    "format": "mixed",
    "clues": [
      {
        "type": "emoji",
        "value": "🎤",
        "label": "Pop idol"
      },
      {
        "type": "emoji",
        "value": "💻",
        "label": "Stalker diary"
      },
      {
        "type": "word",
        "value": "Double"
      }
    ],
    "distractors": [
      "2010-2019/black-swan",
      "cinema/paprika-2006",
      "cinema/mulholland-drive-2001"
    ],
    "explanations": [
      "Leaving pop stardom for dramatic acting fractures identity.",
      "An obsessive online diary knows every private detail.",
      "Stage persona smiles back from train windows and mirrors."
    ]
  },
  {
    "id": "cinema/princess-mononoke-1997",
    "aliases": [
      "Mononoke",
      "Mononoke-hime"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🐺",
        "label": "Wolf clan"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Ironworks forge"
      },
      {
        "type": "emoji",
        "value": "🦌",
        "label": "Forest spirit"
      }
    ],
    "distractors": [
      "cinema/spirited-away-2001",
      "cinema/the-boy-and-the-heron-2023",
      "cinema/flow-2024"
    ],
    "explanations": [
      "An Emishi prince rides west to see with eyes unclouded.",
      "Bellows-fed muskets clash with ancient wolf and boar clans.",
      "Life and death walk with the nocturnal Spirit of the Forest."
    ]
  },
  {
    "id": "cinema/ratatouille-2007",
    "aliases": [
      "Ratatouille"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🗼",
        "label": "Paris rooftops"
      },
      {
        "type": "emoji",
        "value": "👨‍🍳",
        "label": "Hidden toque"
      },
      {
        "type": "emoji",
        "value": "🐀",
        "label": "Gourmet rat"
      }
    ],
    "distractors": [
      "2020-2026/the-menu-2022",
      "cinema/fantastic-mr-fox-2009",
      "cinema/soul-2020"
    ],
    "explanations": [
      "Rooftop chimneys smell of saffron, thyme, and stock.",
      "Hidden tugs beneath a chef’s hat guide clumsy hands.",
      "One peasant vegetable dish transports Anton Ego to childhood."
    ]
  },
  {
    "id": "cinema/spider-man-into-the-spider-verse-2018",
    "aliases": [
      "Into the Spider-Verse",
      "Spider-Verse"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "spray_can",
        "label": "Graffiti spray can"
      },
      {
        "type": "sticker",
        "value": "sneaker_laces",
        "label": "Untied red sneakers"
      },
      {
        "type": "sticker",
        "value": "halftone_web",
        "label": "Comic halftone web"
      }
    ],
    "distractors": [
      "cinema/spider-man-across-the-spider-verse-2023",
      "cinema/scott-pilgrim-vs-the-world-2010",
      "cinema/the-incredibles-2004"
    ],
    "explanations": [
      "Subway spray-paint murals express Brooklyn identity.",
      "Choosing your own stride before a leap of faith.",
      "Comic-book dots collide across multiverses."
    ]
  },
  {
    "id": "cinema/spirited-away-2001",
    "aliases": [
      "Spirited Away",
      "Sen to Chihiro"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "red_lantern",
        "label": "Bathhouse lantern"
      },
      {
        "type": "sticker",
        "value": "no_face_mask",
        "label": "Spirit mask"
      },
      {
        "type": "sticker",
        "value": "sea_tram",
        "label": "Sea-skimming train"
      }
    ],
    "distractors": [
      "cinema/howl-s-moving-castle-2004",
      "cinema/the-boy-and-the-heron-2023",
      "2010-2019/your-name"
    ],
    "explanations": [
      "Glowing red lanterns illuminate a spirit bathhouse at dusk.",
      "A quiet masked wanderer mirrors human greed.",
      "Silent one-way tracks glide across shallow blue water."
    ]
  },
  {
    "id": "cinema/the-boy-and-the-heron-2023",
    "aliases": [
      "Boy and the Heron",
      "How Do You Live"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🪶",
        "label": "Grey heron"
      },
      {
        "type": "emoji",
        "value": "🗼",
        "label": "Sealed tower"
      },
      {
        "type": "emoji",
        "value": "🧱",
        "label": "Thirteen blocks"
      }
    ],
    "distractors": [
      "cinema/spirited-away-2001",
      "cinema/the-wind-rises-2013",
      "cinema/howl-s-moving-castle-2004"
    ],
    "explanations": [
      "A talking grey bird lures a grieving boy into a sealed ruin.",
      "Sea-bound worlds teem with spirits and parakeets.",
      "Thirteen stacked stone blocks hold a fragile creation upright."
    ]
  },
  {
    "id": "cinema/the-wild-robot-2024",
    "aliases": [
      "Wild Robot"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🤖",
        "label": "Shipwrecked unit"
      },
      {
        "type": "emoji",
        "value": "🪿",
        "label": "Adopted gosling"
      },
      {
        "type": "emoji",
        "value": "🏝️",
        "label": "Untamed island"
      }
    ],
    "distractors": [
      "cinema/flow-2024",
      "cinema/up-2009",
      "cinema/how-to-train-your-dragon-2010"
    ],
    "explanations": [
      "Unit ROZZUM 7134 washes ashore on an untamed island.",
      "Programming adapts into motherhood for runt Brightbill.",
      "Autumn wings must learn to fly south before winter."
    ]
  },
  {
    "id": "cinema/up-2009",
    "aliases": [
      "Up"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "adventure_book",
        "label": "Adventure album"
      },
      {
        "type": "sticker",
        "value": "balloon_cluster",
        "label": "Helium balloons"
      },
      {
        "type": "sticker",
        "value": "floating_house",
        "label": "Flying house"
      }
    ],
    "distractors": [
      "2010-2019/inside-out-2015",
      "2010-2019/coco-2017",
      "cinema/toy-story-1995"
    ],
    "explanations": [
      "Scrapbook pages hold a lifelong shared dream.",
      "Thousands of colourful balloons lift a porch skyward.",
      "Steering home toward misty Paradise Falls."
    ]
  },
  {
    "id": "2010-2019/certified-copy",
    "aliases": [
      "Copie conforme"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Tuscany"
      },
      {
        "type": "word",
        "value": "Original"
      },
      {
        "type": "word",
        "value": "Fifteen"
      }
    ],
    "distractors": [
      "2010-2019/before-midnight",
      "2010-2019/three-colours-red",
      "2020-2026/la-chimera"
    ],
    "explanations": [
      "An author and gallery owner tour hilltop Lucignano.",
      "Debating whether a good replica equals the masterpiece.",
      "Strangers slip seamlessly into fifteen years of marriage."
    ]
  },
  {
    "id": "2010-2019/if-beale-street-could-talk",
    "aliases": [
      "Beale Street"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎺",
        "label": "1970s Harlem"
      },
      {
        "type": "emoji",
        "value": "🪵",
        "label": "Carved sculpture"
      },
      {
        "type": "emoji",
        "value": "☂️",
        "label": "Yellow rain walk"
      }
    ],
    "distractors": [
      "2010-2019/moonlight-2016",
      "cinema/in-the-mood-for-love-2000",
      "2020-2026/past-lives"
    ],
    "explanations": [
      "Devoted young lovers fight a fabricated arrest in 1970s New York.",
      "Hand-carved wood expresses tenderness despite prison glass.",
      "Warm brass and amber colour hold hope together."
    ]
  },
  {
    "id": "2010-2019/midnight-in-paris",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🕰️",
        "label": "Midnight chimes"
      },
      {
        "type": "emoji",
        "value": "🚘",
        "label": "Vintage Peugeot"
      },
      {
        "type": "emoji",
        "value": "🗼",
        "label": "Golden Twenties"
      }
    ],
    "distractors": [
      "cinema/amelie-2001",
      "2010-2019/la-la-land",
      "cinema/before-sunset-2004"
    ],
    "explanations": [
      "Midnight church bells strike on quiet stone steps.",
      "A vintage touring car whisks a nostalgic writer backward.",
      "Every golden era longs wistfully for an even earlier one."
    ]
  },
  {
    "id": "2010-2019/moneyball",
    "aliases": [],
    "difficulty": "classic",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Spreadsheet"
      },
      {
        "type": "word",
        "value": "Oakland"
      },
      {
        "type": "word",
        "value": "Streak"
      }
    ],
    "distractors": [
      "2010-2019/the-social-network",
      "2010-2019/steve-jobs",
      "2020-2026/challengers"
    ],
    "explanations": [
      "Undervalued on-base percentages challenge old scouting lore.",
      "Rebuilding a small-market roster in the weight room.",
      "Twenty consecutive wins reshape modern sport."
    ]
  },
  {
    "id": "2010-2019/oslo-august-31st",
    "aliases": [
      "Oslo August 31st"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Furlough"
      },
      {
        "type": "word",
        "value": "Café"
      },
      {
        "type": "word",
        "value": "Dawn"
      }
    ],
    "distractors": [
      "2020-2026/the-worst-person-in-the-world",
      "2010-2019/manchester-by-the-sea",
      "2020-2026/aftersun"
    ],
    "explanations": [
      "One day’s leave from rehab brings a job interview in town.",
      "Eavesdropping on strangers’ hopes across sunlit tables.",
      "Twenty-four hours trace recovery, memory, and solitude."
    ]
  },
  {
    "id": "2010-2019/sicario-2015",
    "aliases": [
      "Sicario"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚙",
        "label": "Border convoy"
      },
      {
        "type": "emoji",
        "value": "🕳️",
        "label": "Desert tunnels"
      },
      {
        "type": "emoji",
        "value": "🌅",
        "label": "Blue-black dusk"
      }
    ],
    "distractors": [
      "2010-2019/prisoners",
      "cinema/no-country-for-old-men-2007",
      "cinema/heat-1995"
    ],
    "explanations": [
      "Black SUVs thread tense traffic across the Juárez border.",
      "Thermal goggles descend beneath desert scrub at sunset.",
      "Moral lines vanish into the blue-black horizon."
    ]
  },
  {
    "id": "2010-2019/steve-jobs",
    "aliases": [],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Backstage"
      },
      {
        "type": "word",
        "value": "Three"
      },
      {
        "type": "word",
        "value": "Symphony"
      }
    ],
    "distractors": [
      "2010-2019/the-social-network",
      "2010-2019/moneyball",
      "2020-2026/oppenheimer-2023"
    ],
    "explanations": [
      "Forty-minute countdowns unfold entirely before product launches.",
      "1984, 1988, and 1998 structure three distinct acts.",
      "Musicians play instruments; the visionary conducts the orchestra."
    ]
  },
  {
    "id": "2010-2019/the-dark-knight-rises",
    "aliases": [
      "Dark Knight Rises"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🕳️",
        "label": "Rope-less pit"
      },
      {
        "type": "emoji",
        "value": "🌉",
        "label": "Severed bridges"
      },
      {
        "type": "emoji",
        "value": "🦇",
        "label": "Winter Gotham"
      }
    ],
    "distractors": [
      "cinema/the-dark-knight-2008",
      "cinema/batman-begins-2005",
      "2020-2026/the-batman"
    ],
    "explanations": [
      "Eight quiet years keep Bruce Wayne secluded inside Wayne Manor.",
      "Climbing without a rope restores fear’s edge.",
      "Severed spans turn winter Gotham into a besieged island."
    ]
  },
  {
    "id": "2010-2019/the-master-2012",
    "aliases": [
      "The Master"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Torpedo"
      },
      {
        "type": "word",
        "value": "Yacht"
      },
      {
        "type": "word",
        "value": "Processing"
      }
    ],
    "distractors": [
      "cinema/there-will-be-blood-2007",
      "2010-2019/phantom-thread",
      "2020-2026/the-brutalist"
    ],
    "explanations": [
      "Fuel moonshine mixed restlessly after Pacific discharge.",
      "Stowing away aboard a wedding boat introduces Lancaster Dodd.",
      "Unblinking rapid questions forge hypnotic devotion."
    ]
  },
  {
    "id": "2010-2019/the-souvenir",
    "aliases": [
      "Souvenir"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎞️",
        "label": "Student 16mm"
      },
      {
        "type": "emoji",
        "value": "🏛️",
        "label": "Fragonard canvas"
      },
      {
        "type": "emoji",
        "value": "💔",
        "label": "First deception"
      }
    ],
    "distractors": [
      "2020-2026/aftersun",
      "2010-2019/phantom-thread",
      "cinema/portrait-of-a-lady-on-fire-2019"
    ],
    "explanations": [
      "1980s film school ideals collide with sheltered privilege.",
      "Autobiographical craft emerges from painful deception.",
      "A Wallace Collection painting gives memory its title."
    ]
  },
  {
    "id": "2020-2026/a-complete-unknown",
    "aliases": [
      "Complete Unknown"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎸",
        "label": "Greenwich folk"
      },
      {
        "type": "emoji",
        "value": "🎶",
        "label": "Harmonica"
      },
      {
        "type": "emoji",
        "value": "⚡",
        "label": "Electric Newport"
      }
    ],
    "distractors": [
      "2010-2019/inside-llewyn-davis",
      "2020-2026/elvis-2022",
      "cinema/almost-famous-2000"
    ],
    "explanations": [
      "Arriving in 1961 New York to visit an ailing Woody Guthrie.",
      "Spare acoustic anthems electrify a generation.",
      "Plugging in on stage splits folk purists in 1965."
    ]
  },
  {
    "id": "2020-2026/mickey-17",
    "aliases": [],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Ice colony"
      },
      {
        "type": "emoji",
        "value": "🖨️",
        "label": "Body printer"
      },
      {
        "type": "emoji",
        "value": "👥",
        "label": "Illegal double"
      }
    ],
    "distractors": [
      "cinema/snowpiercer-2013",
      "cinema/parasite-2019",
      "cinema/okja-2017"
    ],
    "explanations": [
      "Expendable labour funds passage to ice-world Niflheim.",
      "Bioprinting restores memories into a fresh body after death.",
      "Surviving one mission creates an illegal double."
    ]
  },
  {
    "id": "2020-2026/promising-young-woman",
    "aliases": [],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "☕",
        "label": "Coffee counter"
      },
      {
        "type": "emoji",
        "value": "📓",
        "label": "Tallied notebook"
      },
      {
        "type": "emoji",
        "value": "🍬",
        "label": "Pastel vengeance"
      }
    ],
    "distractors": [
      "cinema/saltburn-2023",
      "2010-2019/gone-girl",
      "2020-2026/the-menu-2022"
    ],
    "explanations": [
      "Medical-school promise stalls behind a quiet coffee counter.",
      "Colour-coded tally marks track nocturnal reckonings.",
      "Candy-bright aesthetics sharpen dark moral vengeance."
    ]
  },
  {
    "id": "2020-2026/the-french-dispatch-of-the-liberty-kansas",
    "aliases": [
      "The French Dispatch",
      "French Dispatch"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "📰",
        "label": "Expat magazine"
      },
      {
        "type": "emoji",
        "value": "⌨️",
        "label": "Obituary desk"
      },
      {
        "type": "emoji",
        "value": "🚲",
        "label": "Ennui-sur-Blasé"
      }
    ],
    "distractors": [
      "2010-2019/the-grand-budapest-hotel",
      "2020-2026/asteroid-city",
      "cinema/the-royal-tenenbaums-2001"
    ],
    "explanations": [
      "American expatriate journalists file from Ennui-sur-Blasé.",
      "Rule number one in the newsroom: try to make it sound intentional.",
      "Three longform articles and an obituary compose the final issue."
    ]
  },
  {
    "id": "2020-2026/the-novice",
    "aliases": [
      "Novice"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚣",
        "label": "Dawn sculling"
      },
      {
        "type": "emoji",
        "value": "🩹",
        "label": "Blistered hands"
      },
      {
        "type": "emoji",
        "value": "⏱️",
        "label": "Obsessive timer"
      }
    ],
    "distractors": [
      "2010-2019/whiplash-2014",
      "2020-2026/challengers",
      "2010-2019/black-swan"
    ],
    "explanations": [
      "A physics freshman fixates on earning a top-boat seat.",
      "Ergometer timers turn self-punishment into identity.",
      "Cold predawn river water reflects solitary drive."
    ]
  },
  {
    "id": "cinema/28-days-later-2002",
    "aliases": [
      "28 Days Later"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏥",
        "label": "Empty hospital"
      },
      {
        "type": "emoji",
        "value": "🌉",
        "label": "Deserted London"
      },
      {
        "type": "emoji",
        "value": "☣️",
        "label": "Viral rage"
      }
    ],
    "distractors": [
      "cinema/children-of-men-2006",
      "cinema/trainspotting-1996",
      "cinema/snowpiercer-2013"
    ],
    "explanations": [
      "Waking from a hospital coma into eerily deserted London.",
      "Scattered banknotes blow across an empty bridge.",
      "Digital video urgency redefines viral survival."
    ]
  },
  {
    "id": "cinema/500-days-of-summer-2009",
    "aliases": [
      "(500) Days of Summer",
      "Five Hundred Days of Summer"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💌",
        "label": "Greeting cards"
      },
      {
        "type": "emoji",
        "value": "📅",
        "label": "Non-linear days"
      },
      {
        "type": "emoji",
        "value": "🍂",
        "label": "After summer"
      }
    ],
    "distractors": [
      "cinema/eternal-sunshine-of-the-spotless-mind-2004",
      "2010-2019/la-la-land",
      "2020-2026/the-worst-person-in-the-world"
    ],
    "explanations": [
      "An aspiring architect writes Hallmark copy in Los Angeles.",
      "Split-screen frames fantasy directly beside reality.",
      "Non-linear calendar numbers trace heartbreak toward renewal."
    ]
  },
  {
    "id": "cinema/american-beauty-1999",
    "aliases": [
      "American Beauty"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏡",
        "label": "Suburban lawns"
      },
      {
        "type": "emoji",
        "value": "🌹",
        "label": "Scarlet petals"
      },
      {
        "type": "emoji",
        "value": "🛍️",
        "label": "Floating bag"
      }
    ],
    "distractors": [
      "cinema/fight-club-1999",
      "cinema/the-truman-show-1998",
      "cinema/lost-in-translation-2003"
    ],
    "explanations": [
      "Manicured lawns conceal quiet midlife disillusionment.",
      "Surreal scarlet petals punctuate daydream and satire.",
      "Wind dances a plastic bag for fifteen hypnotic minutes."
    ]
  },
  {
    "id": "cinema/avatar-2009",
    "aliases": [
      "Avatar"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌿",
        "label": "Glowing jungle"
      },
      {
        "type": "emoji",
        "value": "💙",
        "label": "Pandora link"
      },
      {
        "type": "emoji",
        "value": "🐉",
        "label": "Sky banshee"
      }
    ],
    "distractors": [
      "cinema/avatar-the-way-of-water-2022",
      "cinema/aliens-1986",
      "2020-2026/dune-2021"
    ],
    "explanations": [
      "Forest moss glows underfoot beneath floating mountains.",
      "Neural pods bridge a paraplegic marine into another body.",
      "Indigenous ecology resists corporate strip-mining."
    ]
  },
  {
    "id": "cinema/baby-driver-2017",
    "aliases": [
      "Baby Driver"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎧",
        "label": "Constant playlist"
      },
      {
        "type": "emoji",
        "value": "☕",
        "label": "Rhythmic run"
      },
      {
        "type": "emoji",
        "value": "🚘",
        "label": "Atlanta getaway"
      }
    ],
    "distractors": [
      "2010-2019/drive-2011",
      "cinema/scott-pilgrim-vs-the-world-2010",
      "cinema/heat-1995"
    ],
    "explanations": [
      "Childhood crash ringing drowned out by constant music.",
      "Every gearshift and gunshot cuts on the exact beat.",
      "One last Atlanta heist stands between debt and the open road."
    ]
  },
  {
    "id": "cinema/barry-lyndon-1975",
    "aliases": [
      "Barry Lyndon"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🔫",
        "label": "Twenty paces"
      },
      {
        "type": "emoji",
        "value": "🕯️",
        "label": "Pure candlelight"
      },
      {
        "type": "emoji",
        "value": "🏰",
        "label": "Aristocratic fall"
      }
    ],
    "distractors": [
      "cinema/the-favourite-2018",
      "cinema/2001-a-space-odyssey-1968",
      "cinema/portrait-of-a-lady-on-fire-2019"
    ],
    "explanations": [
      "Twenty paces with pistols launch an Irishman’s picaresque rise.",
      "NASA lenses film eighteenth-century salons by wax tapers alone.",
      "Good or bad, handsome or ugly, they are all equal now."
    ]
  },
  {
    "id": "cinema/before-sunrise-1995",
    "aliases": [
      "Before Sunrise"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🚆",
        "label": "Eurail encounter"
      },
      {
        "type": "emoji",
        "value": "🎡",
        "label": "Vienna night"
      },
      {
        "type": "emoji",
        "value": "🌅",
        "label": "Platform dawn"
      }
    ],
    "distractors": [
      "cinema/before-sunset-2004",
      "2010-2019/before-midnight",
      "cinema/lost-in-translation-2003"
    ],
    "explanations": [
      "An impulse invitation disembarks a train bound for Paris.",
      "Listening booths, Ferris wheels, and streets fill one night.",
      "Morning departure vows a reunion on Platform 9 in six months."
    ]
  },
  {
    "id": "cinema/before-sunset-2004",
    "aliases": [
      "Before Sunset"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "📚",
        "label": "Paris bookshop"
      },
      {
        "type": "emoji",
        "value": "🛥️",
        "label": "Seine afternoon"
      },
      {
        "type": "emoji",
        "value": "✈️",
        "label": "Missed flight"
      }
    ],
    "distractors": [
      "cinema/before-sunrise-1995",
      "2010-2019/before-midnight",
      "2020-2026/past-lives"
    ],
    "explanations": [
      "Nine years later, a Parisian book signing reunites two strangers.",
      "Real-time afternoon light ticks toward an evening flight.",
      "Nina Simone plays softly before an unhurried final line."
    ]
  },
  {
    "id": "cinema/boyhood-2014",
    "aliases": [
      "Boyhood"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🗓️",
        "label": "Twelve real years"
      },
      {
        "type": "emoji",
        "value": "🤠",
        "label": "Texas moves"
      },
      {
        "type": "emoji",
        "value": "📷",
        "label": "Darkroom youth"
      }
    ],
    "distractors": [
      "2010-2019/moonlight-2016",
      "2010-2019/the-tree-of-life-2011",
      "cinema/lady-bird-2017"
    ],
    "explanations": [
      "Filmed across twelve real years with the same cast ageing onscreen.",
      "Moves across Houston, San Marcos, and Austin mark growing up.",
      "Everyday moments seize us rather than the other way around."
    ]
  },
  {
    "id": "cinema/casino-royale-2006",
    "aliases": [
      "Casino Royale"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🍸",
        "label": "Vesper martini"
      },
      {
        "type": "emoji",
        "value": "♠️",
        "label": "High-stakes poker"
      },
      {
        "type": "emoji",
        "value": "🚤",
        "label": "Venice finale"
      }
    ],
    "distractors": [
      "cinema/skyfall-2012",
      "cinema/heat-1995",
      "2020-2026/tenet"
    ],
    "explanations": [
      "Monochrome prologue earns double-O status.",
      "High-stakes poker drains a terrorist financier.",
      "Trust and heartbreak forge emotional armour in Venice."
    ]
  },
  {
    "id": "cinema/catch-me-if-you-can-2002",
    "aliases": [
      "Catch Me If You Can"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💳",
        "label": "Forged cheques"
      },
      {
        "type": "emoji",
        "value": "✈️",
        "label": "Pan Am pilot"
      },
      {
        "type": "emoji",
        "value": "🎄",
        "label": "Holiday calls"
      }
    ],
    "distractors": [
      "2010-2019/the-wolf-of-wall-street",
      "cinema/goodfellas-1990",
      "cinema/knives-out-2019"
    ],
    "explanations": [
      "Model decals and magnetic ink fund teenage reinvention.",
      "Crisp pilot lapels charm airport bank tellers.",
      "Lonely holiday phone calls bind fugitive and FBI agent."
    ]
  },
  {
    "id": "cinema/django-unchained-2012",
    "aliases": [
      "Django Unchained",
      "Django"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🦷",
        "label": "Wagon tooth"
      },
      {
        "type": "emoji",
        "value": "🤠",
        "label": "Winter bounty"
      },
      {
        "type": "emoji",
        "value": "🐎",
        "label": "Southern rescue"
      }
    ],
    "distractors": [
      "cinema/inglourious-basterds-2009",
      "cinema/kill-bill-vol-1-2003",
      "cinema/no-country-for-old-men-2007"
    ],
    "explanations": [
      "A swaying wooden tooth tops a travelling wagon.",
      "Winter partnership turns fugitive into fastest draw in the South.",
      "German legend frames a rescue from Candyland."
    ]
  },
  {
    "id": "cinema/e-t-the-extra-terrestrial-1982",
    "aliases": [
      "ET",
      "E.T."
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🍬",
        "label": "Candy trail"
      },
      {
        "type": "emoji",
        "value": "🚲",
        "label": "Flying BMX"
      },
      {
        "type": "emoji",
        "value": "🌕",
        "label": "Full moon"
      }
    ],
    "distractors": [
      "cinema/jurassic-park-1993",
      "cinema/the-wild-robot-2024",
      "cinema/back-to-the-future-1985"
    ],
    "explanations": [
      "Candy trails lure a stranded botanist into a backyard shed.",
      "Handlebar baskets lift skyward above forestry roadblocks.",
      "A glowing fingertip bids farewell among redwoods."
    ]
  },
  {
    "id": "cinema/edward-scissorhands-1990",
    "aliases": [
      "Edward Scissorhands"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏰",
        "label": "Hilltop castle"
      },
      {
        "type": "emoji",
        "value": "✂️",
        "label": "Blade hands"
      },
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Carved ice snow"
      }
    ],
    "distractors": [
      "cinema/beetlejuice-1988",
      "cinema/the-shape-of-water-2017",
      "2020-2026/poor-things-2023"
    ],
    "explanations": [
      "A gothic hilltop castle overlooks uniform candy-toned suburbs.",
      "Topiary hedges and hairstyles bloom under gentle blades.",
      "Carved angel shavings fall over town like winter snow."
    ]
  },
  {
    "id": "cinema/finding-nemo-2003",
    "aliases": [
      "Finding Nemo"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🐠",
        "label": "Clownfish reef"
      },
      {
        "type": "emoji",
        "value": "🐢",
        "label": "Ocean current"
      },
      {
        "type": "emoji",
        "value": "🤿",
        "label": "Sydney mask"
      }
    ],
    "distractors": [
      "cinema/up-2009",
      "cinema/toy-story-1995",
      "cinema/ratatouille-2007"
    ],
    "explanations": [
      "An overprotective clownfish leaves his anemone behind.",
      "Sea turtles surf the East Australian Current.",
      "42 Wallaby Way guides a father across an entire ocean."
    ]
  },
  {
    "id": "cinema/ghost-in-the-shell-1995",
    "aliases": [
      "Ghost in the Shell",
      "Kôkaku Kidôtai"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🫥",
        "label": "Thermoptic cloak"
      },
      {
        "type": "emoji",
        "value": "🦾",
        "label": "Cyborg soul"
      },
      {
        "type": "emoji",
        "value": "🌐",
        "label": "Sentient net"
      }
    ],
    "distractors": [
      "cinema/akira-1988",
      "cinema/the-matrix-1999",
      "cinema/blade-runner-the-final-cut-1982"
    ],
    "explanations": [
      "Active camouflage dissolves into rain-slick canal water.",
      "Section 9 questions where machinery ends and soul begins.",
      "A sentient network entity seeks merger across the net."
    ]
  },
  {
    "id": "cinema/gravity-2013",
    "aliases": [
      "Gravity"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🛰️",
        "label": "Orbital debris"
      },
      {
        "type": "emoji",
        "value": "👩‍🚀",
        "label": "Drifting visor"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Fiery re-entry"
      }
    ],
    "distractors": [
      "2010-2019/interstellar",
      "2010-2019/first-man",
      "cinema/ad-astra-2019"
    ],
    "explanations": [
      "High-velocity shrapnel shatters orbital silence every ninety minutes.",
      "Tethered breath counts down inside a drifting suit.",
      "Standing upright in shoreline mud becomes rebirth."
    ]
  },
  {
    "id": "cinema/guillermo-del-toro-s-pinocchio-2022",
    "aliases": [
      "Pinocchio",
      "Del Toro Pinocchio"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌲",
        "label": "Carved pine"
      },
      {
        "type": "emoji",
        "value": "⏳",
        "label": "Spirit hourglass"
      },
      {
        "type": "emoji",
        "value": "🦗",
        "label": "Narrating cricket"
      }
    ],
    "distractors": [
      "cinema/the-shape-of-water-2017",
      "cinema/coraline-2009",
      "cinema/the-boy-and-the-heron-2023"
    ],
    "explanations": [
      "A grieving carpenter carves pine planted over a lost son.",
      "Disobedience becomes virtue in interwar Italy.",
      "Turned sand measures each return until mortality makes love real."
    ]
  },
  {
    "id": "cinema/high-and-low-1963",
    "aliases": [
      "High and Low",
      "Tengoku to jigoku"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏙️",
        "label": "Hilltop glass"
      },
      {
        "type": "emoji",
        "value": "💼",
        "label": "Ransom cases"
      },
      {
        "type": "emoji",
        "value": "👟",
        "label": "Shoe executive"
      }
    ],
    "distractors": [
      "cinema/seven-samurai-1954",
      "cinema/parasite-2019",
      "cinema/memories-of-murder-2003"
    ],
    "explanations": [
      "Air-conditioned glass overlooks sweltering Yokohama tenements.",
      "Chemically treated briefcases burn pink from a factory chimney.",
      "A shoe executive stakes his fortune to save his chauffeur’s son."
    ]
  },
  {
    "id": "cinema/joker-2019",
    "aliases": [
      "Joker"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🃏",
        "label": "Medical card"
      },
      {
        "type": "emoji",
        "value": "🪜",
        "label": "Bronx stairs"
      },
      {
        "type": "emoji",
        "value": "📺",
        "label": "Live broadcast"
      }
    ],
    "distractors": [
      "cinema/taxi-driver-1976",
      "cinema/the-dark-knight-2008",
      "2020-2026/the-batman"
    ],
    "explanations": [
      "A laminated medical card explains involuntary laughter.",
      "Steep Bronx steps transform trudge into defiant dance.",
      "Late-night talk television erupts into street unrest."
    ]
  },
  {
    "id": "cinema/kill-bill-vol-1-2003",
    "aliases": [
      "Kill Bill",
      "Kill Bill Volume 1",
      "Kill Bill 1"
    ],
    "difficulty": "classic",
    "format": "sticker",
    "clues": [
      {
        "type": "sticker",
        "value": "yellow_suit",
        "label": "Yellow tracksuit"
      },
      {
        "type": "sticker",
        "value": "katana_blade",
        "label": "Okinawa katana"
      },
      {
        "type": "sticker",
        "value": "red_shoes_sole",
        "label": "Crossed-off list"
      }
    ],
    "distractors": [
      "cinema/pulp-fiction-1994",
      "cinema/oldboy-2003",
      "cinema/hero-2002"
    ],
    "explanations": [
      "Black-striped yellow leaps through Tokyo’s House of Blue Leaves.",
      "Hattori Hanzō breaks his oath to forge one final steel.",
      "Five names crossed off one line at a time."
    ]
  },
  {
    "id": "cinema/moonrise-kingdom-2012",
    "aliases": [
      "Moonrise Kingdom"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "⛺",
        "label": "Runaway scouts"
      },
      {
        "type": "emoji",
        "value": "🔭",
        "label": "Binoculars"
      },
      {
        "type": "emoji",
        "value": "⛈️",
        "label": "Island storm"
      }
    ],
    "distractors": [
      "2010-2019/the-grand-budapest-hotel",
      "cinema/the-royal-tenenbaums-2001",
      "cinema/fantastic-mr-fox-2009"
    ],
    "explanations": [
      "A runaway Boy Scout packs watercolour supplies and canoe gear.",
      "Pen-pal sweethearts trek across 1965 New Penzance Island.",
      "Hurricane floods turn a church steeple into safe harbour."
    ]
  },
  {
    "id": "cinema/nosferatu-2024",
    "aliases": [
      "Nosferatu"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🏰",
        "label": "Carpathian deed"
      },
      {
        "type": "emoji",
        "value": "🐀",
        "label": "Plague rats"
      },
      {
        "type": "emoji",
        "value": "🧛",
        "label": "Creeping shadow"
      }
    ],
    "distractors": [
      "cinema/the-lighthouse-2019",
      "cinema/the-witch-2015",
      "cinema/sleepy-hollow-1999"
    ],
    "explanations": [
      "Carpathian deed papers summon an unwitting clerk.",
      "Shipwrecked rats carry dread into Wisborg canals.",
      "Clawed fingers stretch across moonlit bedroom walls until cockcrow."
    ]
  },
  {
    "id": "cinema/once-upon-a-time-in-hollywood-2019",
    "aliases": [
      "Once Upon a Time in Hollywood"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎬",
        "label": "Stunt double"
      },
      {
        "type": "emoji",
        "value": "🐕",
        "label": "Loyal pit bull"
      },
      {
        "type": "emoji",
        "value": "🔥",
        "label": "Poolside torch"
      }
    ],
    "distractors": [
      "2020-2026/babylon-2022",
      "cinema/inglourious-basterds-2009",
      "cinema/licorice-pizza-2021"
    ],
    "explanations": [
      "A fading TV cowboy leans on his loyal stuntman friend.",
      "Dusty Spahn Movie Ranch hides unsettling 1969 tenants.",
      "Fairy-tale revisionism rewrites a warm August night on Cielo Drive."
    ]
  },
  {
    "id": "cinema/punch-drunk-love-2002",
    "aliases": [
      "Punch Drunk Love"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎹",
        "label": "Street harmonium"
      },
      {
        "type": "emoji",
        "value": "🍮",
        "label": "Pudding miles"
      },
      {
        "type": "emoji",
        "value": "👔",
        "label": "Electric-blue suit"
      }
    ],
    "distractors": [
      "2010-2019/phantom-thread",
      "cinema/eternal-sunshine-of-the-spotless-mind-2004",
      "2010-2019/uncut-gems"
    ],
    "explanations": [
      "A dented street instrument anchors a lonely warehouse office.",
      "Cases of promotional pudding unlock a million frequent-flyer miles.",
      "An electric-blue suit finds strength in love."
    ]
  },
  {
    "id": "cinema/raiders-of-the-lost-ark-1981",
    "aliases": [
      "Raiders of the Lost Ark",
      "Indiana Jones"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🪨",
        "label": "Rolling boulder"
      },
      {
        "type": "emoji",
        "value": "🐍",
        "label": "Pit of snakes"
      },
      {
        "type": "emoji",
        "value": "📦",
        "label": "Secret warehouse"
      }
    ],
    "distractors": [
      "cinema/jurassic-park-1993",
      "cinema/back-to-the-future-1985",
      "cinema/star-wars-episode-v-the-empire-strikes-back-1980"
    ],
    "explanations": [
      "Swapping a golden idol triggers cinema’s briskest trap.",
      "Sunlight through the Staff of Ra pinpoints Tanis.",
      "Top men seal an ancient relic among endless wooden crates."
    ]
  },
  {
    "id": "cinema/reservoir-dogs-1992",
    "aliases": [
      "Reservoir Dogs"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥞",
        "label": "Diner tipping"
      },
      {
        "type": "emoji",
        "value": "🕶️",
        "label": "Colour aliases"
      },
      {
        "type": "emoji",
        "value": "🏭",
        "label": "Bloody warehouse"
      }
    ],
    "distractors": [
      "cinema/pulp-fiction-1994",
      "cinema/heat-1995",
      "cinema/goodfellas-1990"
    ],
    "explanations": [
      "Breakfast banter dissects Madonna and diner gratuities.",
      "Anonymous aliases keep strangers from naming one another.",
      "We never see the diamond heist — only its bloody aftermath."
    ]
  },
  {
    "id": "cinema/saving-private-ryan-1998",
    "aliases": [
      "Saving Private Ryan"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌊",
        "label": "Omaha Beach"
      },
      {
        "type": "emoji",
        "value": "🪖",
        "label": "Four brothers"
      },
      {
        "type": "emoji",
        "value": "🌉",
        "label": "Ruined bridge"
      }
    ],
    "distractors": [
      "2010-2019/1917",
      "2010-2019/dunkirk-2017",
      "cinema/schindler-s-list-1993"
    ],
    "explanations": [
      "Surf turns grey on the morning of June 6, 1944.",
      "One surviving paratrooper must be brought home to Iowa.",
      "Holding a ruined French crossing asks what it means to earn a life."
    ]
  },
  {
    "id": "cinema/soul-2020",
    "aliases": [
      "Soul"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎷",
        "label": "Half Note jazz"
      },
      {
        "type": "emoji",
        "value": "🎹",
        "label": "Transcendent flow"
      },
      {
        "type": "emoji",
        "value": "🍂",
        "label": "Maple seed"
      }
    ],
    "distractors": [
      "2010-2019/inside-out-2015",
      "2010-2019/coco-2017",
      "2010-2019/whiplash-2014"
    ],
    "explanations": [
      "Landing a dream gig precedes an untimely misstep in Queens.",
      "A bandteacher chases transcendent flow at the Half Note.",
      "Maple seeds and subway light reveal purpose is simply living."
    ]
  },
  {
    "id": "cinema/star-wars-episode-v-the-empire-strikes-back-1980",
    "aliases": [
      "The Empire Strikes Back",
      "Empire Strikes Back"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "❄️",
        "label": "Frozen Hoth"
      },
      {
        "type": "emoji",
        "value": "🐸",
        "label": "Misty swamp"
      },
      {
        "type": "emoji",
        "value": "⚔️",
        "label": "Cloud City duel"
      }
    ],
    "distractors": [
      "2020-2026/dune-part-two",
      "cinema/raiders-of-the-lost-ark-1981",
      "cinema/avatar-2009"
    ],
    "explanations": [
      "Armoured walkers march across frozen Hoth.",
      "Levitation lessons unfold beneath misty Dagobah roots.",
      "Cloud City betrayal ends in an unforgettable lineage truth."
    ]
  },
  {
    "id": "cinema/terminator-2-judgment-day-1991",
    "aliases": [
      "Terminator 2",
      "T2"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌹",
        "label": "Rose-box shotgun"
      },
      {
        "type": "emoji",
        "value": "🏍️",
        "label": "Canal chase"
      },
      {
        "type": "emoji",
        "value": "👍",
        "label": "Molten steel"
      }
    ],
    "distractors": [
      "cinema/aliens-1986",
      "cinema/the-matrix-1999",
      "cinema/mad-max-fury-road-2015"
    ],
    "explanations": [
      "Liquid metal reassembles seamlessly across Galleria tiles.",
      "Long-stemmed roses conceal protection in a corridor clash.",
      "Molten steel closes with a lowered thumbs-up."
    ]
  },
  {
    "id": "cinema/the-florida-project-2017",
    "aliases": [
      "Florida Project"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "💜",
        "label": "Lilac motel"
      },
      {
        "type": "emoji",
        "value": "🍦",
        "label": "Summer mischief"
      },
      {
        "type": "emoji",
        "value": "🎆",
        "label": "Theme-park fireworks"
      }
    ],
    "distractors": [
      "cinema/anora-2024",
      "2010-2019/moonlight-2016",
      "cinema/lady-bird-2017"
    ],
    "explanations": [
      "Lavender walls house families living week to week.",
      "Summer mischief unfolds in the shadow of Orlando theme parks.",
      "Childhood wonder outruns adult precarity for one final sprint."
    ]
  },
  {
    "id": "cinema/the-royal-tenenbaums-2001",
    "aliases": [
      "Royal Tenenbaums"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎾",
        "label": "Child prodigies"
      },
      {
        "type": "emoji",
        "value": "🧥",
        "label": "Fur & tracksuit"
      },
      {
        "type": "emoji",
        "value": "⛺",
        "label": "Indoor yellow tent"
      }
    ],
    "distractors": [
      "2010-2019/the-grand-budapest-hotel",
      "cinema/moonrise-kingdom-2012",
      "cinema/the-darjeeling-limited-2007"
    ],
    "explanations": [
      "Three former child geniuses reconvene under one New York roof.",
      "Sweatbands, fur coats, and red tracksuits become armour.",
      "Confessions unfold softly inside an indoor camping tent."
    ]
  },
  {
    "id": "cinema/the-shape-of-water-2017",
    "aliases": [
      "Shape of Water"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🥚",
        "label": "Boiled eggs"
      },
      {
        "type": "emoji",
        "value": "🛁",
        "label": "Flooded bathroom"
      },
      {
        "type": "emoji",
        "value": "🧜",
        "label": "Amphibious romance"
      }
    ],
    "distractors": [
      "2020-2026/nightmare-alley-2021",
      "cinema/edward-scissorhands-1990",
      "cinema/amelie-2001"
    ],
    "explanations": [
      "Sign language and old movie musicals brighten night-shift cleaning.",
      "Boiled eggs and vinyl records win trust beside a lab tank.",
      "Cold-War Baltimore rain overflows into fairy-tale romance."
    ]
  },
  {
    "id": "cinema/the-witch-2015",
    "aliases": [
      "The VVitch",
      "VVitch"
    ],
    "difficulty": "challenge",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🌽",
        "label": "Blighted crops"
      },
      {
        "type": "emoji",
        "value": "🍎",
        "label": "Poisoned apple"
      },
      {
        "type": "emoji",
        "value": "🐐",
        "label": "Black Phillip"
      }
    ],
    "distractors": [
      "cinema/the-lighthouse-2019",
      "cinema/hereditary-2018",
      "cinema/nosferatu-2024"
    ],
    "explanations": [
      "Puritan settlers build alone beside a dark New England wood.",
      "Blighted corn turns pious suspicion inward on eldest daughter Thomasin.",
      "A black billy goat whispers an invitation to live deliciously."
    ]
  },
  {
    "id": "cinema/titanic-1997",
    "aliases": [
      "Titanic"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🎨",
        "label": "Charcoal sketch"
      },
      {
        "type": "emoji",
        "value": "🚢",
        "label": "Ocean liner prow"
      },
      {
        "type": "emoji",
        "value": "🧊",
        "label": "Atlantic iceberg"
      }
    ],
    "distractors": [
      "cinema/avatar-2009",
      "cinema/casablanca-1942",
      "2010-2019/anna-karenina-2012"
    ],
    "explanations": [
      "Charcoal drawings bridge third-class energy and gilded cages.",
      "Outstretched arms meet Atlantic wind at sunset.",
      "Two-twenty A.M. freezes class and memory beneath icy stars."
    ]
  },
  {
    "id": "cinema/toy-story-1995",
    "aliases": [
      "Toy Story"
    ],
    "difficulty": "classic",
    "format": "emoji",
    "clues": [
      {
        "type": "emoji",
        "value": "🤠",
        "label": "Pull-string sheriff"
      },
      {
        "type": "emoji",
        "value": "🚀",
        "label": "Space ranger"
      },
      {
        "type": "emoji",
        "value": "🚚",
        "label": "Moving van"
      }
    ],
    "distractors": [
      "cinema/up-2009",
      "cinema/finding-nemo-2003",
      "cinema/monsters-inc-2001"
    ],
    "explanations": [
      "Plastic spacemen challenge pull-string cowboy seniority.",
      "Three-eyed aliens revere a glowing arcade crane.",
      "Falling with style reunites rivals before the moving van departs."
    ]
  },
  {
    "id": "cinema/trainspotting-1996",
    "aliases": [
      "Trainspotting"
    ],
    "difficulty": "challenge",
    "format": "word",
    "clues": [
      {
        "type": "word",
        "value": "Edinburgh"
      },
      {
        "type": "word",
        "value": "Sheets"
      },
      {
        "type": "word",
        "value": "Choose"
      }
    ],
    "distractors": [
      "cinema/a-clockwork-orange-1971",
      "cinema/fight-club-1999",
      "cinema/28-days-later-2002"
    ],
    "explanations": [
      "Sprinting down Princes Street to pulsing percussion.",
      "Locked bedroom withdrawal warps ceilings and walls.",
      "An iconic opening litany mocks conventional ambition."
    ]
  }
];

  const API = {STICKERS, PICTOGRAMS, ENTRIES};
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  globalThis.ArchiveFragmentsBank = API;
})();
