/* Curated question bank & monochrome pictogram set for Fragments ("Three clues. One film.").
   Kept separate from UI logic so entries can be audited, tested, and extended independently. */
(() => {
  'use strict';

  // 48x48 fine-line monochrome pictograms rendered with currentColor stroke.
  const PICTOGRAMS = {
    drum: '<ellipse cx="24" cy="23" rx="14" ry="5.5"/><path d="M10 23v10c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5V23"/><path d="M14 27.5v10M24 28.5v10M34 27.5v10"/><path d="M11 10l15 11M37 10L22 21"/><circle cx="26" cy="21" r="1.4" fill="currentColor"/><circle cx="22" cy="21" r="1.4" fill="currentColor"/>',
    needle: '<path d="M35 9L13 39"/><ellipse cx="32.6" cy="12.3" rx="1.4" ry="2.8" transform="rotate(36 32.6 12.3)"/><path d="M33.5 11c6 2 7.5 8.5 2.5 12.5s-13 2-15 7.5 4.5 9 11 7.5"/>',
    mushroom: '<path d="M9 24c0-9 6.7-15 15-15s15 6 15 15H9Z"/><path d="M19 24v11c0 2.5 2.2 4 5 4s5-1.5 5-4V24"/><path d="M14 24l5-3M24 24v-4M34 24l-5-3"/>',
    keys: '<circle cx="15" cy="15" r="5.5"/><path d="M19 19l18 18M33 33l-3 3M36.5 36.5l-3 3"/><circle cx="33" cy="15" r="5.5"/><path d="M29 19L11 37M15 33l3 3M11.5 36.5l3 3"/>',
    spiral: '<path d="M24 10c8.3 0 14.5 6.2 14.5 14.2 0 7.6-5.8 13.3-13.2 13.3-6.8 0-12-5-12-11.6 0-5.8 4.4-10.2 10.1-10.2 4.8 0 8.5 3.6 8.5 8.3 0 3.9-3 6.8-6.8 6.8-3 0-5.2-2.2-5.2-5.1"/><circle cx="33" cy="13" r="1.5" fill="currentColor"/><circle cx="14" cy="33" r="1.3" fill="currentColor"/>',
    top: '<path d="M24 8v6M15 18h18l-9 22-9-22Z"/><ellipse cx="24" cy="18" rx="9" ry="2.8"/><path d="M16 41c4 1.5 12 1.5 16 0"/>',
    origami: '<path d="M9 29l11-5 5-14 6 13 9 3-8 6 2 8-10-6-15-5Z"/><path d="M20 24l12 12M25 10l-3 20"/>',
    watch: '<circle cx="24" cy="26" r="13"/><path d="M21 9h6M24 9v4M24 19v7l5 3"/><circle cx="24" cy="26" r="1.4" fill="currentColor"/>',
    scissors: '<circle cx="15" cy="34" r="4.5"/><circle cx="33" cy="34" r="4.5"/><path d="M18.5 31L35 11M29.5 31L13 11"/>',
    glasses: '<circle cx="15.5" cy="26" r="6.5"/><circle cx="32.5" cy="26" r="6.5"/><path d="M22 25.5c1.3-1.2 2.7-1.2 4 0M9 25l3-8M39 25l-3-8"/>',
    violin: '<path d="M24 8v29M21 9h6"/><path d="M24 15c-4 0-6 2.5-5 5.5.7 2 2 3 0 5-2.5 2.5-1 8.5 5 8.5s7.5-6 5-8.5c-2-2-.7-3 0-5 1-3-1-5.5-5-5.5Z"/><path d="M13 33L37 15"/>',
    chess: '<path d="M16 39h16M18 35h12l-1.5-11c3.5-2 4.5-6 2-9.5L26 11l-1 3-4-2-4 5c0 3 2.5 5 4 5.5L19.5 35"/><circle cx="23" cy="16.5" r="1" fill="currentColor"/>',
    umbrella: '<path d="M8 24c0-8.8 7.2-15 16-15s16 6.2 16 15H8Z"/><path d="M24 9v26c0 2.5-1.8 4-4 4s-3.8-1.5-3.8-3.5"/>',
    lighthouse: '<path d="M18 39h12M19.5 39l2-21h5l2 21M20.5 18h7v-4.5L24 10l-3.5 3.5V18Z"/><path d="M12 13l6 2.5M36 13l-6 2.5M10 39h28"/>',
    lantern: '<rect x="15" y="13" width="18" height="22" rx="6"/><path d="M20 10h8M20 38h8M24 7v3M24 35v5M15 20h18M15 28h18"/>',
    cassette: '<rect x="8" y="14" width="32" height="20" rx="2.5"/><circle cx="17.5" cy="23" r="3.2"/><circle cx="30.5" cy="23" r="3.2"/><path d="M20.7 23h6.6M14 34l2.5-4.5h15L34 34"/>',
    tennis: '<ellipse cx="21" cy="19" rx="9" ry="11" transform="rotate(-32 21 19)"/><path d="M27.5 27.5L38 38"/><circle cx="35" cy="15" r="4"/><path d="M32 13.5c2 1.2 2 3.8 0 5"/>',
    bicycle: '<circle cx="14" cy="30" r="6.5"/><circle cx="34" cy="30" r="6.5"/><path d="M14 30l7-11h9l-6 11H14ZM30 19l4 11M28 15h5M19 19h4"/>',
    balloon: '<ellipse cx="24" cy="18" rx="9.5" ry="11"/><path d="M22.5 29l1.5 2 1.5-2M24 31c0 4-2.5 5.5-1 9"/>',
    mask: '<path d="M9 17c5-3 25-3 30 0 0 11-6.5 19-15 21-8.5-2-15-10-15-21Z"/><ellipse cx="18" cy="23" rx="3" ry="1.8"/><ellipse cx="30" cy="23" rx="3" ry="1.8"/><path d="M20 31c2.5 1.6 5.5 1.6 8 0"/>',
    crown: '<path d="M9 34l3-17 7.5 7L24 13l4.5 11 7.5-7 3 17H9Z"/><path d="M10 38h28"/>',
    feather: '<path d="M36 10c-9 1-18 8-22 20l-4 8M14 30c8-1 16-7 22-20M20 24l7-1M17 28l6-.5"/>',
    hourglass: '<path d="M14 10h20M14 38h20M16 10c0 8 8 10 8 14s-8 6-8 14M32 10c0 8-8 10-8 14s8 6 8 14"/>',
    camera: '<rect x="8" y="15" width="32" height="21" rx="3"/><path d="M17 15l2.2-4h9.6l2.2 4"/><circle cx="24" cy="25.5" r="6"/><circle cx="34" cy="20" r="1.2" fill="currentColor"/>',
    knife: '<path d="M35 10L19 26l4 4L38 15c1-2 .5-4-3-5ZM19 26l-8 8 3 3 9-7"/>',
    ring: '<ellipse cx="24" cy="27" rx="11" ry="8.5"/><ellipse cx="24" cy="27" rx="7" ry="5"/><path d="M20 18.5l4-5.5 4 5.5"/>',
    mirror: '<ellipse cx="24" cy="19.5" rx="9.5" ry="11.5"/><path d="M24 31v9M20 40h8M20 15l6-3M19 19l8-4"/>',
    bathtub: '<path d="M9 24h30v4c0 5.5-4.5 9-10 9H19c-5.5 0-10-3.5-10-9v-4Z"/><path d="M13 24V13c0-2 1.5-3.5 3.5-3.5S20 11 20 13v1M15 37l-2 3M33 37l2 3"/>',
    briefcase: '<rect x="9" y="16" width="30" height="21" rx="2.5"/><path d="M19 16v-3.5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2V16M9 25h30"/><rect x="22" y="23" width="4" height="4" rx=".8"/>',
    cat: '<path d="M15 38c-2-5-1.5-12 2-16l-1-9 5 4h6l5-4-1 9c3.5 4 4 11 2 16H15Z"/><circle cx="21" cy="22" r="1.1" fill="currentColor"/><circle cx="27" cy="22" r="1.1" fill="currentColor"/><path d="M33 36c4 0 6-3 5-6"/>',
    dog: '<path d="M13 37v-9l5-6 3-8 4 3h5l4 4-3 4h-5l-3 4v8M18 29l6 8M13 28l-3 3"/>',
    hal: '<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="3" fill="currentColor"/><path d="M19 15c2-1.2 4.5-1.5 7-.8"/>',
    apple: '<path d="M24 16c-4-2-11 0-11 8.5C13 32 18.5 39 22 39c1.2 0 1.5-.6 2-.6s.8.6 2 .6c3.5 0 9-7 9-14.5C35 16 28 14 24 16Z"/><path d="M24 16c0-4 2.5-6.5 6-7-0.5 3.5-2.5 6-6 7Z"/>',
    rose: '<path d="M24 25v15M24 33c3-2 6-2 8 0-2 2-5 2-8 0ZM18 16c0-4.5 3-7 6-7s6 2.5 6 7c0 5-3 9-6 9s-6-4-6-9Z"/><path d="M19 13c3 2 7 2 10 0"/>',
    piano: '<rect x="9" y="13" width="30" height="22" rx="2"/><path d="M15 13v22M21 13v22M27 13v22M33 13v22"/><rect x="13.2" y="13" width="3.6" height="13" fill="currentColor"/><rect x="19.2" y="13" width="3.6" height="13" fill="currentColor"/><rect x="25.2" y="13" width="3.6" height="13" fill="currentColor"/><rect x="31.2" y="13" width="3.6" height="13" fill="currentColor"/>',
    typewriter: '<rect x="9" y="23" width="30" height="14" rx="2"/><path d="M15 23V11h18v12M18 15h12M18 19h9M13 30h22M15 34h18"/>',
    axe: '<path d="M13 38L31 12"/><path d="M26 11c5 1 9 4.5 10 9.5-4.5 2-8.5 1-13-2.5L26 11Z"/>',
    boat: '<path d="M9 27h30l-5 8H14l-5-8Z"/><path d="M24 11v16M24 12l10 12H24M8 39c3-1.5 6-1.5 9 0s6 1.5 9 0 6-1.5 9 0 5 1.5 6 0"/>',
    train: '<rect x="13" y="10" width="22" height="24" rx="4"/><path d="M13 22h22M17 34l-3 5M31 34l3 5"/><circle cx="18.5" cy="28.5" r="1.6"/><circle cx="29.5" cy="28.5" r="1.6"/>',
    flame: '<path d="M24 9c3 6 9 10 9 18a9 9 0 1 1-18 0c0-5 3-8.5 5-12 0 3 2 4.5 4 4.5-.8-3.5-.5-7 0-10.5Z"/>',
    wave: '<path d="M7 28c4-6 9-9 15-6 4 2 5 6 1 7-3 .7-5-2-3-4.5M7 35c5-3 11-3 16 0s11 3 18-1M14 19c4-5 12-6 18-1"/>',
    eye: '<path d="M7 24c4.5-7.5 10.5-11 17-11s12.5 3.5 17 11c-4.5 7.5-10.5 11-17 11S11.5 31.5 7 24Z"/><circle cx="24" cy="24" r="5.5"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
    bell: '<path d="M12 32h24M15 32c0-9 3-15 9-15s9 6 9 15M24 13v4M21 35a3 3 0 0 0 6 0"/>',
    book: '<path d="M9 13c4.5-1.5 10.5-1 15 2 4.5-3 10.5-3.5 15-2v22c-4.5-1.5-10.5-1-15 2-4.5-3-10.5-3.5-15-2V13Z"/><path d="M24 15v22"/>',
    coin: '<circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="9.5"/><path d="M24 18v12M21 20.5h5a2.2 2.2 0 0 1 0 4.4h-4a2.2 2.2 0 0 0 0 4.4h5"/>',
    earpiece: '<path d="M18 27a6 6 0 1 1 9.5 4.8C25.5 33.5 25 35 23 37"/><circle cx="20" cy="27" r="2.2"/><path d="M33 19c2 3 2 7 0 10M36.5 16c3.2 4.8 3.2 11.2 0 16"/>',
    rock: '<path d="M11 32c-1-6 3-14 11-16 7-1.8 14 2.5 15 9.5 1 6-3 10.5-12 10.5-8 0-13.2-.5-14-4Z"/><circle cx="22" cy="24" r="3"/><circle cx="22" cy="24" r="1.1" fill="currentColor"/>',
    helmet: '<path d="M12 27c0-8 5.2-14 12-14s12 6 12 14v6H12v-6Z"/><rect x="15.5" y="19" width="17" height="9.5" rx="4"/><path d="M10 33h28M15 37h18"/>',
    cloche: '<path d="M9 32h30M12 32c0-8 5.4-13.5 12-13.5S36 24 36 32"/><circle cx="24" cy="16" r="2.2"/><path d="M7 35.5h34"/>',
    syringe: '<path d="M31 11l6 6M34 14l-4 4M17 25l9-9 6 6-9 9-7 1 1-7ZM16 32l-6 6M23 19l3 3M20 22l3 3"/>',
    moth: '<path d="M24 15v19"/><path d="M24 19C17 12 9 14 10 22c.7 5 6 6.5 14 4M24 19c7-7 15-5 14 3-.7 5-6 6.5-14 4"/><path d="M24 26c-6 1.5-10 6-8 10 1.8 3.2 6 1.5 8-3M24 26c6 1.5 10 6 8 10-1.8 3.2-6 1.5-8-3"/>',
    shark: '<path d="M8 31c4-1.5 8-1.5 12 0s8 1.5 12 0 5-1.2 8 0"/><path d="M18 30c1-8 5-14 11-16-2 5-1.5 10 1 16"/><path d="M10 36c5-1.2 10-1.2 15 0s9 1.2 13 0"/>',
    milkshake: '<path d="M16 18h16l-2.2 20H18.2L16 18Z"/><path d="M15 18c1-4 4.5-6 9-6s8 2 9 6M27 12l3-5"/><path d="M17.2 25h13.6"/>',
    bowling: '<path d="M21 10h6c.6 3-.8 5.5-.8 8 0 3.5 3.8 6.5 3.8 12.5 0 4.5-2.5 7.5-6 7.5s-6-3-6-7.5c0-6 3.8-9 3.8-12.5 0-2.5-1.4-5-.8-8Z"/><path d="M20.5 16h7M20.5 19h7"/>',
    footprints: '<ellipse cx="18" cy="18" rx="3.2" ry="5.5" transform="rotate(-12 18 18)"/><circle cx="17" cy="26.5" r="2"/><ellipse cx="30" cy="26" rx="3.2" ry="5.5" transform="rotate(12 30 26)"/><circle cx="31" cy="34.5" r="2"/>',
    tape: '<rect x="8" y="13" width="32" height="22" rx="2.5"/><path d="M13 18h6M35 18h-4"/><circle cx="24" cy="24" r="4"/><path d="M12 31h10"/>'
  };

  const w = value => ({type: 'word', value});
  const p = (value, label) => ({type: 'pictogram', value, label});
  const s = (value, label) => ({type: 'symbol', value, label});
  const e = (value, label) => ({type: 'emoji', value, label});

  // 120 curated film entries across archive selections, modern auteurs, classics & animation.
  // Clue order moves from evocative/atmospheric (4 pts) -> structural motif (3 pts) -> signature anchor (2 pts).
  const ENTRIES = [
    // --- 5 Canonical Specification Examples ---
    {
      id: 'cinema/eternal-sunshine-of-the-spotless-mind-2004',
      aliases: ['Eternal Sunshine'],
      difficulty: 'classic',
      clues: [w('Memory'), w('Snow'), w('Erasure')],
      distractors: ['2010-2019/her', 'cinema/lost-in-translation-2003', 'cinema/500-days-of-summer-2009'],
      explanations: [
        'A relationship reconstructed backwards inside the mind.',
        'Frozen Montauk beaches anchor its quietest scenes.',
        'A clinical night procedure wipes shared history away.'
      ]
    },
    {
      id: '2010-2019/whiplash-2014',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Blood'), p('drum', 'Snare drum and sticks'), w('Tempo')],
      distractors: ['2020-2026/tar-2022', '2010-2019/black-swan', '2020-2026/the-novice'],
      explanations: [
        'Practice pushed past physical exhaustion.',
        'Conservatory jazz drumming becomes a battleground.',
        'Every bar hinges on rushing or dragging the beat.'
      ]
    },
    {
      id: '2010-2019/phantom-thread',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Obsession'), p('needle', 'Needle and thread'), p('mushroom', 'Wild mushroom')],
      distractors: ['cinema/the-favourite-2018', '2010-2019/the-master-2012', '2020-2026/tar-2022'],
      explanations: [
        'Exactitude governs every ritual at breakfast and work.',
        '1950s London couture sewn with hidden linings.',
        'Foraged woodland fungi reshape the marriage dynamic.'
      ]
    },
    {
      id: '2010-2019/the-grand-budapest-hotel',
      aliases: ['Grand Budapest Hotel'],
      difficulty: 'classic',
      clues: [p('keys', 'Crossed concierge keys'), w('Pastry'), w('Concierge')],
      distractors: ['2020-2026/the-french-dispatch-of-the-liberty-kansas', '2020-2026/asteroid-city', 'cinema/moonrise-kingdom-2012'],
      explanations: [
        'A secret society of Alpine hotel concierges.',
        'Courtesan au chocolat boxes from Mendl’s bakery.',
        'Monsieur Gustave H. presides with old-world grace.'
      ]
    },
    {
      id: '2010-2019/arrival-2016',
      aliases: [],
      difficulty: 'classic',
      clues: [p('spiral', 'Circular ink logogram'), w('Language'), w('Time')],
      distractors: ['2010-2019/interstellar', 'cinema/annihilation-2018', 'cinema/ad-astra-2019'],
      explanations: [
        'Circular ink sentences hang in mist behind glass.',
        'A linguist deciphers first contact word by word.',
        'Translating the script alters how time is perceived.'
      ]
    },

    // --- Archive 2020s ---
    {
      id: '2020-2026/aftersun',
      aliases: [],
      difficulty: 'challenge',
      clues: [p('tape', 'Camcorder viewfinder'), w('Resort'), w('Strobe')],
      distractors: ['2020-2026/past-lives', '2010-2019/moonlight-2016', '2010-2019/the-souvenir'],
      explanations: [
        'MiniDV holiday footage replayed years later.',
        'A father and daughter share a late-90s Turkish vacation.',
        'Flashing dance-floor light holds a fleeting memory.'
      ]
    },
    {
      id: '2020-2026/anatomy-of-a-fall',
      aliases: ['Anatomie d’une chute'],
      difficulty: 'classic',
      clues: [w('Chalet'), p('dog', 'Border collie'), w('Testimony')],
      distractors: ['2020-2026/decision-to-leave', '2010-2019/gone-girl', '2020-2026/may-december'],
      explanations: [
        'An isolated snowbound house high in the French Alps.',
        'Snoop the guide dog becomes a silent witness.',
        'A marriage is dissected aloud inside a courtroom.'
      ]
    },
    {
      id: '2020-2026/asteroid-city',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Crater'), p('camera', 'Rangefinder camera'), w('Quarantine')],
      distractors: ['2010-2019/the-grand-budapest-hotel', 'cinema/moonrise-kingdom-2012', '2020-2026/the-french-dispatch-of-the-liberty-kansas'],
      explanations: [
        'Junior Stargazers gather beside a desert meteorite site.',
        'Grief-stricken strangers connect across motel windows.',
        'An unexpected visitor locks the pastel desert town down.'
      ]
    },
    {
      id: '2020-2026/babylon-2022',
      aliases: ['Babylon'],
      difficulty: 'challenge',
      clues: [w('Silent'), w('Soundstage'), w('Excess')],
      distractors: ['2010-2019/la-la-land', 'cinema/once-upon-a-time-in-hollywood-2019', 'cinema/boogie-nights-1997'],
      explanations: [
        '1920s silent-era chaotic desert shoots.',
        'Microphones and hot studio lamps upend careers overnight.',
        'Hollywood’s feverish leap from silence into talkies.'
      ]
    },
    {
      id: '2020-2026/challengers',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Sweat'), p('tennis', 'Tennis racket and ball'), w('Trio')],
      distractors: ['2020-2026/the-novice', 'cinema/queer-2024', '2010-2019/black-swan'],
      explanations: [
        'Close-up physicality driven by a synth score.',
        'Years of rivalry converge in a Challenger final.',
        'Three players trade volleys across ambition and desire.'
      ]
    },
    {
      id: '2020-2026/decision-to-leave',
      aliases: ['Heojil kyolshim'],
      difficulty: 'challenge',
      clues: [w('Insomnia'), w('Cliff'), p('wave', 'Rising tide')],
      distractors: ['2010-2019/the-handmaiden', 'cinema/oldboy-2003', 'cinema/in-the-mood-for-love-2000'],
      explanations: [
        'A sleepless Busan detective watches his suspect by night.',
        'A mountaineer’s fatal fall opens the investigation.',
        'Fog and coastal surf blur obsession with alibi.'
      ]
    },
    {
      id: '2020-2026/drive-my-car',
      aliases: [],
      difficulty: 'classic',
      clues: [p('cassette', 'Audio cassette tape'), w('Saab'), w('Chekhov')],
      distractors: ['cinema/wheel-of-fortune-and-fantasy-2021', '2010-2019/burning-2018', '2020-2026/past-lives'],
      explanations: [
        'Rehearsal lines play from a recorded cassette on the road.',
        'A cherry-red Saab 900 glides along Hiroshima highways.',
        'A multilingual production of Uncle Vanya unites grief and art.'
      ]
    },
    {
      id: '2020-2026/dune-2021',
      aliases: ['Dune Part One', 'Dune: Part One'],
      difficulty: 'classic',
      clues: [w('Spice'), w('Prophecy'), p('footprints', 'Rhythmic desert steps')],
      distractors: ['2020-2026/dune-part-two', '2010-2019/blade-runner-2049', 'cinema/mad-max-fury-road-2015'],
      explanations: [
        'Interstellar empire politics revolve around melange.',
        'Visions haunt a young duke arriving on Arrakis.',
        'Irregular sandwalk steps evade creatures beneath the dunes.'
      ]
    },
    {
      id: '2020-2026/dune-part-two',
      aliases: ['Dune 2', 'Dune II'],
      difficulty: 'classic',
      clues: [w('Desert'), w('Hooks'), w('Messiah')],
      distractors: ['2020-2026/dune-2021', 'cinema/furiosa-a-mad-max-saga-2024', '2010-2019/blade-runner-2049'],
      explanations: [
        'Guerrilla survival deep in the southern erg of Arrakis.',
        'Maker hooks harness colossal sandworms into battle.',
        'Reluctant exile hardens into fanatical holy war.'
      ]
    },
    {
      id: '2020-2026/killers-of-the-flower-moon',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Oil'), w('Osage'), w('Betrayal')],
      distractors: ['cinema/there-will-be-blood-2007', '2020-2026/the-power-of-the-dog', 'cinema/goodfellas-1990'],
      explanations: [
        'Black gold makes an Oklahoma nation the wealthiest on earth.',
        'Osage families face a quiet, systematic conspiracy.',
        'Greed corrodes intimacy from inside a marriage.'
      ]
    },
    {
      id: '2020-2026/la-chimera',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Divining'), w('Tombs'), p('needle', 'Unraveled red thread')],
      distractors: ['2010-2019/certified-copy', '2020-2026/the-beast-2023', 'cinema/the-fall-2006'],
      explanations: [
        'A forked twig trembles above buried Etruscan chambers.',
        'Midnight grave-robbers trade ancient relics in Tuscany.',
        'A lost love pulls an Englishman toward the underworld.'
      ]
    },
    {
      id: '2020-2026/may-december',
      aliases: [],
      difficulty: 'challenge',
      clues: [p('moth', 'Chrysalis butterfly'), w('Tabloid'), p('mirror', 'Shared mirror')],
      distractors: ['2020-2026/tar-2022', '2010-2019/black-swan', '2020-2026/anatomy-of-a-fall'],
      explanations: [
        'Monarch caterpillars hatch carefully in suburban Savannah.',
        'An old national scandal resurfaces decades later.',
        'An actress studies and mirrors her subject’s every gesture.'
      ]
    },
    {
      id: '2020-2026/nightmare-alley-2021',
      aliases: ['Nightmare Alley'],
      difficulty: 'challenge',
      clues: [w('Carnival'), p('coin', 'Coded mentalist coin'), w('Mentalist')],
      distractors: ['cinema/the-shape-of-water-2017', '2010-2019/shutter-island', '2010-2019/the-master-2012'],
      explanations: [
        'Mud-soaked sideshow tents hide dark secrets.',
        'Clever verbal codes turn parlor tricks into fortune.',
        'High-society mind-reading spirals into hubris.'
      ]
    },
    {
      id: '2020-2026/oppenheimer-2023',
      aliases: ['Oppenheimer'],
      difficulty: 'classic',
      clues: [w('Fission'), w('Trinity'), w('Clearance')],
      distractors: ['2010-2019/dunkirk-2017', '2020-2026/tenet', '2020-2026/the-brutalist'],
      explanations: [
        'Quantum visions keep a theoretical physicist awake.',
        'A desert tower counts down in pre-dawn New Mexico.',
        'A closed hearing strips away political standing.'
      ]
    },
    {
      id: '2020-2026/past-lives',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Childhood'), w('Migration'), w('In-Yun')],
      distractors: ['2010-2019/before-midnight', '2020-2026/materialists', 'cinema/in-the-mood-for-love-2000'],
      explanations: [
        'Two twelve-year-olds part at a forked staircase in Seoul.',
        'Twelve-year intervals span Toronto, Seoul, and New York.',
        'Providence across lifetimes frames what might have been.'
      ]
    },
    {
      id: '2020-2026/poor-things-2023',
      aliases: ['Poor Things'],
      difficulty: 'classic',
      clues: [w('Reanimation'), w('Lisbon'), w('Tart')],
      distractors: ['cinema/the-favourite-2018', 'cinema/the-lobster-2015', 'cinema/edward-scissorhands-1990'],
      explanations: [
        'A Victorian surgeon fosters an unconventional rebirth.',
        'Monochrome London blooms into pastel-lit Lisbon.',
        'Pastéis de nata spark Bella Baxter’s appetite for the world.'
      ]
    },
    {
      id: '2020-2026/tar-2022',
      aliases: ['TAR', 'Tár'],
      difficulty: 'classic',
      clues: [w('Metronome'), s('♪\uFE0E', 'Symphonic score'), w('Baton')],
      distractors: ['2010-2019/whiplash-2014', '2010-2019/phantom-thread', '2010-2019/black-swan'],
      explanations: [
        'Unexplained nocturnal ticking unsettles a Berlin apartment.',
        'A live Mahler recording crowns an exacting career.',
        'Authority unravels from the podium outward.'
      ]
    },
    {
      id: '2020-2026/tenet',
      aliases: [],
      difficulty: 'classic',
      clues: [s('⇄', 'Inverted entropy'), w('Turnstile'), w('Pincer')],
      distractors: ['2010-2019/inception', '2020-2026/oppenheimer-2023', 'cinema/the-matrix-1999'],
      explanations: [
        'Bullets catch themselves back into gun barrels.',
        'Rotating chambers invert a traveller’s direction in time.',
        'Forward and backward teams converge on the same minute.'
      ]
    },
    {
      id: '2020-2026/the-banshees-of-inisherin',
      aliases: ['Banshees of Inisherin'],
      difficulty: 'classic',
      clues: [w('Island'), p('violin', 'Fiddle and shears'), w('Donkey')],
      distractors: ['cinema/three-billboards-outside-ebbing-missouri-2017', '2010-2019/manchester-by-the-sea', 'cinema/the-lighthouse-2019'],
      explanations: [
        'Civil-war cannon fire echoes dimly from the mainland.',
        'A folk composer abruptly ends a lifelong pub friendship.',
        'Miniature donkey Jenny trails Pádraic across stone lanes.'
      ]
    },
    {
      id: '2020-2026/the-batman',
      aliases: ['Batman 2022'],
      difficulty: 'classic',
      clues: [p('umbrella', 'Rain-soaked streets'), w('Cipher'), w('Vengeance')],
      distractors: ['2010-2019/the-dark-knight-rises', 'cinema/the-dark-knight-2008', 'cinema/se7en-1995'],
      explanations: [
        'Endless October downpours drench Gotham in shadow.',
        'Envelopes of riddles expose civic corruption.',
        'A nocturnal detective learns fear alone cannot save a city.'
      ]
    },
    {
      id: '2020-2026/the-brutalist',
      aliases: ['Brutalist'],
      difficulty: 'challenge',
      clues: [w('Emigration'), w('Marble'), w('Concrete')],
      distractors: ['2010-2019/the-master-2012', 'cinema/there-will-be-blood-2007', '2020-2026/tar-2022'],
      explanations: [
        'A Bauhaus-trained survivor arrives beneath an inverted Liberty.',
        'Carrara quarries supply stone for a hilltop commission.',
        'Monumental postwar architecture exacts a personal toll.'
      ]
    },
    {
      id: '2020-2026/the-menu-2022',
      aliases: ['The Menu'],
      difficulty: 'classic',
      clues: [w('Island'), p('cloche', 'Silver serving cloche'), w('Cheeseburger')],
      distractors: ['cinema/parasite-2019', 'cinema/knives-out-2019', '2020-2026/promising-young-woman'],
      explanations: [
        'Twelve affluent diners boat to exclusive Hawthorne.',
        'Sharp claps introduce each conceptual tasting course.',
        'A simple diner classic cuts through haute pretension.'
      ]
    },
    {
      id: '2020-2026/the-power-of-the-dog',
      aliases: ['Power of the Dog'],
      difficulty: 'challenge',
      clues: [w('Ranch'), w('Rawhide'), w('Anthrax')],
      distractors: ['cinema/there-will-be-blood-2007', 'cinema/no-country-for-old-men-2007', 'cinema/the-revenant-2015'],
      explanations: [
        'Shadowed Montana hills resemble a crouching hound.',
        'Braided leather rope carries unspoken menace.',
        'Quiet psychological warfare simmers across an isolated homestead.'
      ]
    },
    {
      id: '2020-2026/the-worst-person-in-the-world',
      aliases: ['Worst Person in the World'],
      difficulty: 'challenge',
      clues: [w('Chapters'), w('Oslo'), w('Freeze')],
      distractors: ['2010-2019/oslo-august-31st', 'cinema/lady-bird-2017', '2010-2019/thelma-2017'],
      explanations: [
        'Twelve chapters, prologue, and epilogue map indecisive youth.',
        'Summer light lingers over Oslo streets and cafés.',
        'The entire city stands motionless as Julie runs across town.'
      ]
    },
    {
      id: '2020-2026/tick-tick-boom-2021',
      aliases: ['Tick Tick Boom'],
      difficulty: 'challenge',
      clues: [w('Diner'), p('piano', 'Upright workshop keys'), w('Thirty')],
      distractors: ['2010-2019/la-la-land', '2010-2019/inside-llewyn-davis', '2010-2019/whiplash-2014'],
      explanations: [
        'Waiting tables in SoHo funds years of theatrical drafts.',
        'Broadway workshop songs race against self-doubt.',
        'An approaching thirtieth birthday ticks in every scene.'
      ]
    },

    // --- Archive 2010s ---
    {
      id: '2010-2019/1917',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Trenches'), w('Blossoms'), w('Dispatch')],
      distractors: ['2010-2019/dunkirk-2017', 'cinema/saving-private-ryan-1998', '2010-2019/testament-of-youth'],
      explanations: [
        'Unbroken movement threads across mud and barbed wire.',
        'Fallen cherry petals drift down an occupied river.',
        'Two lance corporals race to halt a doomed dawn attack.'
      ]
    },
    {
      id: '2010-2019/anna-karenina-2012',
      aliases: ['Anna Karenina'],
      difficulty: 'challenge',
      clues: [w('Footlights'), p('train', 'Steam locomotive'), w('Ballroom')],
      distractors: ['2010-2019/little-women-2019', 'cinema/the-favourite-2018', 'cinema/marie-antoinette-2006'],
      explanations: [
        'Imperial Russia unfolds inside a transforming stage theatre.',
        'Railway platforms frame fateful encounters.',
        'A shadowed waltz isolates two lovers from high society.'
      ]
    },
    {
      id: '2010-2019/before-midnight',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Peloponnese'), w('Sundown'), w('Hotel')],
      distractors: ['cinema/before-sunrise-1995', 'cinema/before-sunset-2004', '2010-2019/certified-copy'],
      explanations: [
        'Summer residency conversations wind through southern Greece.',
        'Two decades after Vienna, romance meets middle-aged gravity.',
        'An evening hotel gift turns into an unsparing reckoning.'
      ]
    },
    {
      id: '2010-2019/black-swan',
      aliases: [],
      difficulty: 'classic',
      clues: [p('mirror', 'Fractured dressing mirror'), p('feather', 'Dark emerging feather'), p('crown', 'Stage tiara')],
      distractors: ['2010-2019/whiplash-2014', 'cinema/perfect-blue-1997', 'cinema/suspiria-2018'],
      explanations: [
        'Rehearsal mirrors reflect a splintering perfectionist.',
        'Physical metamorphosis creeps beneath stage makeup.',
        'Mastering the twin ballet role demands total surrender.'
      ]
    },
    {
      id: '2010-2019/blade-runner-2049',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Baseline'), w('Hologram'), p('origami', 'Carved wooden horse')],
      distractors: ['cinema/blade-runner-the-final-cut-1982', '2020-2026/dune-2021', '2010-2019/her'],
      explanations: [
        'Rapid-fire recitation tests emotional drift after duty.',
        'Companionship shimmers through rain in neon Los Angeles.',
        'A tiny carved horse stamped with a date unlocks a mystery.'
      ]
    },
    {
      id: '2010-2019/burning-2018',
      aliases: ['Burning', 'Beoning'],
      difficulty: 'challenge',
      clues: [w('Pantomime'), w('Cat'), w('Greenhouse')],
      distractors: ['2020-2026/drive-my-car', 'cinema/parasite-2019', 'cinema/memories-of-murder-2003'],
      explanations: [
        'Peeling an imaginary tangerine teaches forgetting.',
        'Feeding an unseen pet in a tiny apartment.',
        'Casual confessions about abandoned rural greenhouses.'
      ]
    },
    {
      id: '2010-2019/coco-2017',
      aliases: ['Coco'],
      difficulty: 'classic',
      clues: [w('Marigold'), w('Guitar'), w('Photograph')],
      distractors: ['cinema/encanto-2021', '2010-2019/inside-out-2015', 'cinema/soul-2020'],
      explanations: [
        'Glowing orange petal bridges span worlds on Día de Muertos.',
        'Forbidden music draws a boy toward his family history.',
        'A torn portrait on the ofrenda holds the missing truth.'
      ]
    },
    {
      id: '2010-2019/columbus',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Modernism'), w('Symmetry'), w('Indiana')],
      distractors: ['2020-2026/past-lives', 'cinema/lost-in-translation-2003', '2020-2026/the-brutalist'],
      explanations: [
        'Glass-and-brick landmarks frame quiet healing.',
        'Static architectural compositions balance every conversation.',
        'Two strangers pause their lives in a small Midwestern mecca.'
      ]
    },
    {
      id: '2010-2019/drive-2011',
      aliases: ['Drive'],
      difficulty: 'classic',
      clues: [w('Toothpick'), w('Stuntman'), w('Scorpion')],
      distractors: ['2010-2019/nightcrawler', 'cinema/baby-driver-2017', 'cinema/the-neon-demon-2016'],
      explanations: [
        'A silent driver speaks mostly with glances.',
        'Hollywood car work by day, five-minute getaways by night.',
        'Gold embroidery gleams across a satin quilted jacket.'
      ]
    },
    {
      id: '2010-2019/dunkirk-2017',
      aliases: ['Dunkirk'],
      difficulty: 'classic',
      clues: [w('Mole'), p('watch', 'Ticking cockpit gauge'), w('Spitfire')],
      distractors: ['2010-2019/1917', 'cinema/saving-private-ryan-1998', '2020-2026/oppenheimer-2023'],
      explanations: [
        'Stranded troops line a narrow wooden breakwater.',
        'One week, one day, and one hour braided by relentless ticking.',
        'Gliding wings defend civilian boats across the Channel.'
      ]
    },
    {
      id: '2010-2019/first-man',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Bracelet'), w('Centrifuge'), p('helmet', 'Lunar visor')],
      distractors: ['2010-2019/interstellar', 'cinema/gravity-2013', 'cinema/ad-astra-2019'],
      explanations: [
        'Private grief travels silently millions of miles.',
        'Rattling tin capsules test nerves before triumph.',
        'Quiet stillness inside the Sea of Tranquility.'
      ]
    },
    {
      id: '2010-2019/gone-girl',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Anniversary'), w('Diary'), w('Cool')],
      distractors: ['cinema/the-girl-with-the-dragon-tattoo-2011', '2010-2019/prisoners', '2020-2026/anatomy-of-a-fall'],
      explanations: [
        'A fifth wedding anniversary treasure hunt turns sinister.',
        'Handwritten entries curate a calculated marriage narrative.',
        'A razor-sharp monologue dissects performative perfection.'
      ]
    },
    {
      id: '2010-2019/her',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Letters'), p('earpiece', 'Wireless earpiece'), w('Operating')],
      distractors: ['cinema/eternal-sunshine-of-the-spotless-mind-2004', 'cinema/ex-machina-2014', 'cinema/lost-in-translation-2003'],
      explanations: [
        'Ghostwritten love notes composed for strangers.',
        'A warm voice whispers through sunlit future Los Angeles.',
        'Intimacy blossoms with an evolving artificial consciousness.'
      ]
    },
    {
      id: '2010-2019/inception',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Architect'), w('Kick'), p('top', 'Spinning pewter totem')],
      distractors: ['2020-2026/tenet', 'cinema/paprika-2006', '2010-2019/shutter-island'],
      explanations: [
        'Impossible labyrinths folded inside sleeping minds.',
        'Synchronised musical cues jolt dreamers up through layers.',
        'A small spinning totem tests reality against dream.'
      ]
    },
    {
      id: '2010-2019/inside-llewyn-davis',
      aliases: ['Llewyn Davis'],
      difficulty: 'challenge',
      clues: [p('cat', 'Tabby cat on subway'), w('Slush'), w('Folk')],
      distractors: ['2020-2026/a-complete-unknown', 'cinema/o-brother-where-art-thou-2000', '2020-2026/tick-tick-boom-2021'],
      explanations: [
        'An escaped ginger cat rides the New York subway.',
        'Coatless winter nights couch-surfing across 1961.',
        'Acoustic ballads echo through smoky Greenwich Village clubs.'
      ]
    },
    {
      id: '2010-2019/inside-out-2015',
      aliases: ['Inside Out'],
      difficulty: 'classic',
      clues: [w('Islands'), w('Orbs'), w('Sadness')],
      distractors: ['cinema/soul-2020', 'cinema/up-2009', '2010-2019/coco-2017'],
      explanations: [
        'Personality landmarks crumble during a cross-country move.',
        'Glowing glass spheres store core childhood memories.',
        'Growing up requires letting sorrow sit beside joy.'
      ]
    },
    {
      id: '2010-2019/interstellar',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Blight'), p('watch', 'Morse dust watch'), w('Bookshelf')],
      distractors: ['2010-2019/arrival-2016', 'cinema/2001-a-space-odyssey-1968', 'cinema/gravity-2013'],
      explanations: [
        'Dust storms wither crops on a dying Earth.',
        'Gravity ticks across decades on a wristwatch second hand.',
        'Love reaches across dimensions behind a bedroom bookcase.'
      ]
    },
    {
      id: '2010-2019/la-la-land',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Audition'), w('Observatory'), p('piano', 'Jazz club keys')],
      distractors: ['2020-2026/babylon-2022', '2010-2019/whiplash-2014', '2010-2019/midnight-in-paris'],
      explanations: [
        'Dreamers chase breaks beneath Los Angeles freeways.',
        'A twilight waltz floats among stars at Griffith.',
        'A bittersweet melody replays the life not lived.'
      ]
    },
    {
      id: '2010-2019/le-samourai',
      aliases: ['Le Samourai', 'The Samurai'],
      difficulty: 'challenge',
      clues: [w('Trenchcoat'), w('Canary'), w('Alibi')],
      distractors: ['2010-2019/drive-2011', 'cinema/taxi-driver-1976', 'cinema/heat-1995'],
      explanations: [
        'Fedora brim adjusted with ascetic precision in a mirror.',
        'A caged songbird is the hitman’s sole companion.',
        'A pianist’s gaze seals a code of solitude in Paris.'
      ]
    },
    {
      id: '2010-2019/little-women-2019',
      aliases: ['Little Women'],
      difficulty: 'classic',
      clues: [w('Attic'), p('book', 'Ink-stained manuscript'), w('Sisters')],
      distractors: ['cinema/lady-bird-2017', '2010-2019/anna-karenina-2012', 'cinema/portrait-of-a-lady-on-fire-2019'],
      explanations: [
        'Childhood plays staged beneath sloped Massachusetts eaves.',
        'Pages laid across floorboards intercut past and adulthood.',
        'Four March sisters forge distinct artistic and domestic paths.'
      ]
    },
    {
      id: '2010-2019/manchester-by-the-sea',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Janitor'), p('boat', 'Winter fishing boat'), w('Harbor')],
      distractors: ['2020-2026/aftersun', '2020-2026/the-banshees-of-inisherin', '2010-2019/oslo-august-31st'],
      explanations: [
        'Shovelling snow in silence far from home.',
        'An inherited motorboat anchors a nephew’s guardianship.',
        'Frozen New England waters hold grief that refuses neat closure.'
      ]
    },
    {
      id: '2010-2019/moonlight-2016',
      aliases: ['Moonlight'],
      difficulty: 'classic',
      clues: [w('Triptych'), p('wave', 'Ocean swimming lesson'), w('Diner')],
      distractors: ['2010-2019/if-beale-street-could-talk', '2020-2026/aftersun', 'cinema/boyhood-2014'],
      explanations: [
        'Three chapters trace Little, Chiron, and Black.',
        'Floating in Atlantic surf teaches trust and breath.',
        'A jukebox song bridges years of silence over a late meal.'
      ]
    },
    {
      id: '2010-2019/nightcrawler',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Scanner'), p('camera', 'Handheld news camcorder'), w('Ratings')],
      distractors: ['2010-2019/drive-2011', 'cinema/taxi-driver-1976', 'cinema/se7en-1995'],
      explanations: [
        'Police radio chatter guides nocturnal freeway pursuits.',
        'Unblinking lenses arrive before ambulances do.',
        'Morning newsrooms reward spectacle over ethics.'
      ]
    },
    {
      id: '2010-2019/prisoners',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Thanksgiving'), w('RV'), w('Maze')],
      distractors: ['cinema/se7en-1995', 'cinema/memories-of-murder-2003', '2010-2019/sicario-2015'],
      explanations: [
        'Rainy suburban Pennsylvania turns frantic at dusk.',
        'A parked camper van sparks desperate suspicion.',
        'Circular labyrinth necklaces connect decades-old disappearances.'
      ]
    },
    {
      id: '2010-2019/shutter-island',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Ferry'), w('Hurricane'), p('lighthouse', 'Harbor lighthouse')],
      distractors: ['2010-2019/inception', '2020-2026/nightmare-alley-2021', 'cinema/the-shining-1980'],
      explanations: [
        'U.S. Marshals dock at cliff-walled Ashecliffe Hospital.',
        'A coastal storm cuts the island off from the mainland.',
        'All clues lead toward Ward C and the rocky lighthouse.'
      ]
    },
    {
      id: '2010-2019/the-handmaiden',
      aliases: ['Ah-ga-ssi', 'Handmaiden'],
      difficulty: 'challenge',
      clues: [w('Pickpocket'), p('bell', 'Bedside call bell'), p('book', 'Rare library readings')],
      distractors: ['2020-2026/decision-to-leave', 'cinema/portrait-of-a-lady-on-fire-2019', 'cinema/the-favourite-2018'],
      explanations: [
        'A conman hires an orphan thief for an heiress’s estate.',
        'Intimate service turns conspiracy upside down.',
        'Locked Victorian-Japanese libraries conceal liberation.'
      ]
    },
    {
      id: '2010-2019/the-social-network',
      aliases: ['Social Network'],
      difficulty: 'classic',
      clues: [w('Dorm'), w('Rowing'), w('Deposition')],
      distractors: ['2010-2019/steve-jobs', '2010-2019/moneyball', '2010-2019/gone-girl'],
      explanations: [
        'Code written through a cold Harvard night goes viral.',
        'Henley Regatta oars slice water to electric bass.',
        'Two simultaneous lawsuits frame billion-dollar solitude.'
      ]
    },
    {
      id: '2010-2019/the-tree-of-life-2011',
      aliases: ['Tree of Life'],
      difficulty: 'challenge',
      clues: [w('Grace'), w('Cosmos'), w('Waco')],
      distractors: ['cinema/the-thin-red-line-1998', 'cinema/boyhood-2014', 'cinema/2001-a-space-odyssey-1968'],
      explanations: [
        'Nature and grace whisper as competing ways through life.',
        'Nebulae and prehistoric seas answer a mother’s grief.',
        'Sun-dappled 1950s Texas lawns hold childhood wonder.'
      ]
    },
    {
      id: '2010-2019/the-wolf-of-wall-street',
      aliases: ['Wolf of Wall Street'],
      difficulty: 'classic',
      clues: [w('Penny'), w('Yacht'), w('Quaaludes')],
      distractors: ['cinema/goodfellas-1990', '2010-2019/uncut-gems', '2020-2026/babylon-2022'],
      explanations: [
        'Strip-mall cold calls launch Stratton Oakmont.',
        'Federal agents wait dockside on an Italian superyacht.',
        'Unchecked greed spirals into slapstick excess.'
      ]
    },
    {
      id: '2010-2019/three-colours-red',
      aliases: ['Three Colors Red', 'Trois couleurs Rouge'],
      difficulty: 'challenge',
      clues: [w('Wiretap'), p('dog', 'Injured stray dog'), w('Ferry')],
      distractors: ['2010-2019/certified-copy', 'cinema/in-the-mood-for-love-2000', '2010-2019/a-short-film-about-love'],
      explanations: [
        'A retired Geneva judge listens in on neighbours’ phone lines.',
        'Returning a struck dog sparks an unlikely bond.',
        'Chance threads converge aboard an English Channel crossing.'
      ]
    },
    {
      id: '2010-2019/uncut-gems',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Opal'), w('Parlay'), s('✦', 'Diamond District')],
      distractors: ['2020-2026/marty-supreme', '2010-2019/nightcrawler', '2010-2019/the-wolf-of-wall-street'],
      explanations: [
        'A black Ethiopian stone arrives hidden inside a fish.',
        'Stacked Celtics bets escalate every debt at once.',
        'Buzzing security doors trap frantic deals on 47th Street.'
      ]
    },
    {
      id: '2010-2019/your-name',
      aliases: ['Your Name', 'Kimi no Na wa'],
      difficulty: 'classic',
      clues: [w('Comet'), w('Ribbon'), w('Twilight')],
      distractors: ['cinema/weathering-with-you-2019', 'cinema/suzume-2022', 'cinema/spirited-away-2001'],
      explanations: [
        'A split comet streaks across Japan’s night sky.',
        'A braided red cord binds memory across years.',
        'Two teenagers wake in each other’s lives and meet at kataware-doki.'
      ]
    },

    // --- World Cinema: 2000s–2020s Acclaim & International Auteurs ---
    {
      id: 'cinema/amelie-2001',
      aliases: ['Amélie'],
      difficulty: 'classic',
      clues: [w('Montmartre'), w('Booth'), w('Gnome')],
      distractors: ['2010-2019/midnight-in-paris', '2010-2019/the-grand-budapest-hotel', 'cinema/before-sunset-2004'],
      explanations: [
        'Secret acts of whimsy orchestrate Parisian lives.',
        'Torn photo-booth strips become a romantic scavenger hunt.',
        'A garden gnome sends postcards from landmarks around the globe.'
      ]
    },
    {
      id: 'cinema/annihilation-2018',
      aliases: ['Annihilation'],
      difficulty: 'challenge',
      clues: [w('Refraction'), w('Expedition'), p('lighthouse', 'Coastal lighthouse')],
      distractors: ['2010-2019/arrival-2016', 'cinema/ex-machina-2014', 'cinema/under-the-skin-2013'],
      explanations: [
        'An iridescent Shimmer mutates DNA, light, and sound.',
        'Five scientists walk into an uncharted quarantine zone.',
        'Everything converges inside the cratered lighthouse.'
      ]
    },
    {
      id: 'cinema/anora-2024',
      aliases: ['Anora'],
      difficulty: 'challenge',
      clues: [w('Brighton'), p('ring', 'Four-carat diamond'), w('Vegas')],
      distractors: ['cinema/the-florida-project-2017', '2010-2019/uncut-gems', '2020-2026/promising-young-woman'],
      explanations: [
        'Wintry Brooklyn streets follow an exhausting manhunt.',
        'An impulsive whirlwind ring triggers oligarch panic.',
        'Neon euphoria collides with snowy reality.'
      ]
    },
    {
      id: 'cinema/barbie-2023',
      aliases: ['Barbie'],
      difficulty: 'classic',
      clues: [w('Plastic'), w('Heels'), w('Existential')],
      distractors: ['cinema/the-truman-show-1998', '2020-2026/poor-things-2023', 'cinema/lady-bird-2017'],
      explanations: [
        'Candy-coloured perfection repeats every morning.',
        'Arched feet suddenly touch the floor flat.',
        'Thoughts of mortality send a doll into the real world.'
      ]
    },
    {
      id: 'cinema/birdman-or-the-unexpected-virtue-of-ignorance-2014',
      aliases: ['Birdman'],
      difficulty: 'classic',
      clues: [w('Broadway'), p('drum', 'Hallway jazz percussion'), w('Wings')],
      distractors: ['2010-2019/whiplash-2014', '2010-2019/black-swan', '2020-2026/babylon-2022'],
      explanations: [
        'A fading actor gambles everything on St. James Theatre.',
        'Live snare rhythms propel a seamless backstage labyrinth.',
        'A gravelly superhero alter ego mocks him from midair.'
      ]
    },
    {
      id: 'cinema/children-of-men-2006',
      aliases: ['Children of Men'],
      difficulty: 'classic',
      clues: [w('Infertility'), w('Ceasefire'), p('boat', 'Rowboat in coastal fog')],
      distractors: ['cinema/28-days-later-2002', 'cinema/snowpiercer-2013', 'cinema/gravity-2013'],
      explanations: [
        'Eighteen childless years push Britain into grey collapse.',
        'Gunfire falls silent at the sound of a newborn’s cry.',
        'A tiny rowboat drifts toward the Tomorrow off Bexhill.'
      ]
    },
    {
      id: 'cinema/conclave-2024',
      aliases: ['Conclave'],
      difficulty: 'classic',
      clues: [w('Sequestered'), w('Ballot'), w('Smoke')],
      distractors: ['2020-2026/tar-2022', 'cinema/12-angry-men-1957', '2020-2026/anatomy-of-a-fall'],
      explanations: [
        'Locked Vatican halls turn whispered alliances into suspense.',
        'Folded paper votes narrow rival cardinals round by round.',
        'Chimney plumes announce stalemate or a chosen pontiff.'
      ]
    },
    {
      id: 'cinema/everything-everywhere-all-at-once-2022',
      aliases: ['Everything Everywhere', 'EEAAO'],
      difficulty: 'classic',
      clues: [w('Laundromat'), p('rock', 'Silent canyon stone'), w('Bagel')],
      distractors: ['2010-2019/inside-out-2015', 'cinema/the-matrix-1999', 'cinema/paprika-2006'],
      explanations: [
        'IRS tax receipts bury an exhausted immigrant family.',
        'Two googly-eyed rocks share subtitled stillness.',
        'Every nihilistic impulse swirls onto one overloaded bagel.'
      ]
    },
    {
      id: 'cinema/ex-machina-2014',
      aliases: ['Ex Machina'],
      difficulty: 'classic',
      clues: [w('Retreat'), w('Turing'), w('Glass')],
      distractors: ['2010-2019/her', '2010-2019/blade-runner-2049', 'cinema/annihilation-2018'],
      explanations: [
        'A billionaire’s subterranean bunker hides in wild mountains.',
        'Seven sessions test whether empathy is simulated or real.',
        'Power cuts darken observation walls for unsupervised talks.'
      ]
    },
    {
      id: 'cinema/get-out-2017',
      aliases: ['Get Out'],
      difficulty: 'classic',
      clues: [p('glasses', 'Silver teacup and spoon'), w('Sunken'), w('Auction')],
      distractors: ['cinema/us-2019', 'cinema/nope-2022', 'cinema/midsommar-2019'],
      explanations: [
        'Clinking porcelain stirs a weekend visit into hypnosis.',
        'Consciousness falls helplessly into the Sunken Place.',
        'Silent bingo cards mask a sinister garden gathering.'
      ]
    },
    {
      id: 'cinema/hereditary-2018',
      aliases: ['Hereditary'],
      difficulty: 'challenge',
      clues: [w('Miniatures'), w('Tongue'), w('Treehouse')],
      distractors: ['cinema/midsommar-2019', 'cinema/the-witch-2015', 'cinema/the-shining-1980'],
      explanations: [
        'Meticulous scale dioramas replicate family trauma.',
        'A sharp percussive click echoes through dark hallways.',
        'Generational dread rises toward a lit backyard attic.'
      ]
    },
    {
      id: 'cinema/hero-2002',
      aliases: ['Hero', 'Ying xiong'],
      difficulty: 'challenge',
      clues: [w('Calligraphy'), w('Colour'), w('Arrows')],
      distractors: ['cinema/ran-1985', 'cinema/seven-samurai-1954', 'cinema/kill-bill-vol-1-2003'],
      explanations: [
        'Brushwork reveals swordsmanship inside a desert school.',
        'Red, blue, white, and green retell the same duel.',
        'Volleys darken palace eaves as a nameless warrior speaks.'
      ]
    },
    {
      id: 'cinema/in-the-mood-for-love-2000',
      aliases: ['In the Mood for Love', 'Fa yeung nin wa'],
      difficulty: 'classic',
      clues: [w('Noodles'), w('Corridor'), w('Ruins')],
      distractors: ['2020-2026/past-lives', '2020-2026/decision-to-leave', 'cinema/lost-in-translation-2003'],
      explanations: [
        'Metal thermos canisters pass on narrow rain-lit stairs.',
        'Slow-motion glances brush inside 1962 Hong Kong apartments.',
        'An unspoken secret is whispered into ancient stone at Angkor.'
      ]
    },
    {
      id: 'cinema/inglourious-basterds-2009',
      aliases: ['Inglourious Basterds', 'Inglorious Bastards'],
      difficulty: 'classic',
      clues: [w('Strudel'), w('Tavern'), p('flame', 'Nitrate film reels')],
      distractors: ['cinema/django-unchained-2012', 'cinema/once-upon-a-time-in-hollywood-2019', 'cinema/pulp-fiction-1994'],
      explanations: [
        'Fresh cream tops tense polite interrogation in Paris.',
        'Three raised fingers betray a disguise underground.',
        'Volatile 35mm nitrate turns a premiere into history rewritten.'
      ]
    },
    {
      id: 'cinema/knives-out-2019',
      aliases: ['Knives Out'],
      difficulty: 'classic',
      clues: [w('Mansion'), w('Sweater'), w('Doughnut')],
      distractors: ['2020-2026/the-menu-2022', 'cinema/parasite-2019', '2010-2019/the-grand-budapest-hotel'],
      explanations: [
        'An eccentric crime novelist’s family circles his estate.',
        'Cable-knit wool and autumn knives frame cosy deceit.',
        'Benoit Blanc unravels a hole inside a hole.'
      ]
    },
    {
      id: 'cinema/lady-bird-2017',
      aliases: ['Lady Bird'],
      difficulty: 'classic',
      clues: [w('Cast'), w('Sacramento'), w('Thrift')],
      distractors: ['2010-2019/little-women-2019', 'cinema/eighth-grade-2018', '2020-2026/the-worst-person-in-the-world'],
      explanations: [
        'A hot-pink arm cast signed across senior year.',
        'Longing for East Coast culture turns back into love for home.',
        'Mother and daughter clash affectionately over dress racks.'
      ]
    },
    {
      id: 'cinema/lost-in-translation-2003',
      aliases: ['Lost in Translation'],
      difficulty: 'classic',
      clues: [w('Jetlag'), w('Karaoke'), w('Whisper')],
      distractors: ['2010-2019/her', 'cinema/in-the-mood-for-love-2000', '2020-2026/past-lives'],
      explanations: [
        'High hotel windows overlook sleepless neon Tokyo.',
        'Pink wigs and brassy pop songs spark unexpected kinship.',
        'A parting embrace leaves its final words unheard.'
      ]
    },
    {
      id: 'cinema/mad-max-fury-road-2015',
      aliases: ['Mad Max Fury Road', 'Fury Road'],
      difficulty: 'classic',
      clues: [w('Citadel'), w('Chrome'), w('Rig')],
      distractors: ['cinema/furiosa-a-mad-max-saga-2024', '2020-2026/dune-part-two', 'cinema/snowpiercer-2013'],
      explanations: [
        'Hoarded water cascades briefly onto desert Wastelanders.',
        'Flame-throwing guitars herald War Boys into sandstorms.',
        'An armoured tanker races out and straight back home.'
      ]
    },
    {
      id: 'cinema/memories-of-murder-2003',
      aliases: ['Memories of Murder', 'Salinui chueok'],
      difficulty: 'challenge',
      clues: [p('umbrella', 'Rainy rural ditches'), w('Ballad'), w('Tunnel')],
      distractors: ['cinema/parasite-2019', 'cinema/se7en-1995', '2010-2019/prisoners'],
      explanations: [
        '1980s provincial detectives fumble clues in sodden rice fields.',
        'A sad radio request precedes every rainy night.',
        'A train tunnel swallows certainty before one final stare.'
      ]
    },
    {
      id: 'cinema/midsommar-2019',
      aliases: ['Midsommar'],
      difficulty: 'classic',
      clues: [w('Solstice'), p('crown', 'May Queen flower crown'), p('flame', 'Yellow wooden temple')],
      distractors: ['cinema/hereditary-2018', 'cinema/the-witch-2015', 'cinema/suspiria-2018'],
      explanations: [
        'Unbroken midnight sun denies darkness to grief.',
        'Blooming garlands crown a dizzying village dance.',
        'Pastoral ritual culminates before a triangular timber hall.'
      ]
    },
    {
      id: 'cinema/mulholland-drive-2001',
      aliases: ['Mulholland Drive', 'Mulholland Dr'],
      difficulty: 'classic',
      clues: [w('Amnesia'), w('Silencio'), p('keys', 'Triangular blue key')],
      distractors: ['cinema/lost-in-translation-2003', 'cinema/perfect-blue-1997', 'cinema/under-the-skin-2013'],
      explanations: [
        'A palm-lined Hollywood road wreck erases a woman’s name.',
        'A midnight theatre reveals there is no band.',
        'A blue key opens a cube where dream collapses into guilt.'
      ]
    },
    {
      id: 'cinema/no-country-for-old-men-2007',
      aliases: ['No Country for Old Men'],
      difficulty: 'classic',
      clues: [p('briefcase', 'Transponder satchel'), w('Captive'), p('coin', 'Gas-station coin toss')],
      distractors: ['cinema/there-will-be-blood-2007', 'cinema/fargo-1996', '2010-2019/sicario-2015'],
      explanations: [
        'Desert brush hides two million dollars and a tracking beep.',
        'Compressed air hissed from a cattle cylinder.',
        'Fate hangs on calling heads or tails across a counter.'
      ]
    },
    {
      id: 'cinema/nope-2022',
      aliases: ['Nope'],
      difficulty: 'classic',
      clues: [w('Ranch'), w('Cloud'), p('balloon', 'Inflatable sky dancers')],
      distractors: ['cinema/get-out-2017', 'cinema/us-2019', 'cinema/jaws-1975'],
      explanations: [
        'Hollywood stunt horses Bolt across dry Agua Dulce.',
        'One stationary cloud never moves above the valley.',
        'Refusing to look upward becomes the rule of survival.'
      ]
    },
    {
      id: 'cinema/oldboy-2003',
      aliases: ['Oldboy', 'Oldeuboi'],
      difficulty: 'classic',
      clues: [w('Dumplings'), w('Corridor'), w('Fifteen')],
      distractors: ['2010-2019/the-handmaiden', '2020-2026/decision-to-leave', 'cinema/memories-of-murder-2003'],
      explanations: [
        'Fried takeout traces the kitchen of a private prison.',
        'A single-shot hammer brawl unfolds sideways down a hall.',
        'Fifteen years locked away give way to five days for why.'
      ]
    },
    {
      id: 'cinema/parasite-2019',
      aliases: ['Parasite', 'Gisaengchung'],
      difficulty: 'classic',
      clues: [p('rock', 'Scholar’s landscape stone'), w('Peach'), w('Staircase')],
      distractors: ['cinema/snowpiercer-2013', '2010-2019/burning-2018', '2020-2026/the-menu-2022'],
      explanations: [
        'A gifted ornamental rock promises material fortune.',
        'Fuzzy peach skin weaponises a household allergy.',
        'Concrete steps divide sunlit lawns from flooded basements.'
      ]
    },
    {
      id: 'cinema/portrait-of-a-lady-on-fire-2019',
      aliases: ['Portrait of a Lady on Fire'],
      difficulty: 'classic',
      clues: [w('Brittany'), p('flame', 'Skirt catching fire'), w('Page 28')],
      distractors: ['2010-2019/the-handmaiden', 'cinema/in-the-mood-for-love-2000', '2010-2019/little-women-2019'],
      explanations: [
        'A painter memorises her subject on wind-swept cliffs.',
        'Nighttime bonfire singing ignites the hem of a gown.',
        'Orpheus, Vivaldi, and a hidden sketch preserve love.'
      ]
    },
    {
      id: 'cinema/saltburn-2023',
      aliases: ['Saltburn'],
      difficulty: 'challenge',
      clues: [w('Oxford'), p('bathtub', 'Estate clawfoot tub'), w('Maze')],
      distractors: ['2020-2026/promising-young-woman', 'cinema/the-killing-of-a-sacred-deer-2017', 'cinema/queer-2024'],
      explanations: [
        'Bicycles and formal gowns divide outsider from aristocrat.',
        'Voyeuristic desire courses through gothic country corridors.',
        'A hedge labyrinth centres a sprawling English summer estate.'
      ]
    },
    {
      id: 'cinema/snowpiercer-2013',
      aliases: ['Snowpiercer'],
      difficulty: 'classic',
      clues: [w('Freeze'), p('train', 'Perpetual engine'), w('Tail')],
      distractors: ['cinema/parasite-2019', 'cinema/children-of-men-2006', 'cinema/mad-max-fury-road-2015'],
      explanations: [
        'Failed climate engineering locks Earth in white ice.',
        'Humanity circles the globe aboard non-stop carriages.',
        'Rebellion pushes car by car toward the Sacred Engine.'
      ]
    },
    {
      id: 'cinema/the-favourite-2018',
      aliases: ['The Favourite', 'The Favorite'],
      difficulty: 'classic',
      clues: [w('Gout'), w('Rabbits'), p('crown', 'Queen Anne’s court')],
      distractors: ['2020-2026/poor-things-2023', '2010-2019/phantom-thread', 'cinema/marie-antoinette-2006'],
      explanations: [
        'Palace intrigue swirls around an ailing monarch.',
        'Seventeen pet rabbits inhabit the royal bedchamber.',
        'Two cousins wage merciless wit for courtly power.'
      ]
    },
    {
      id: 'cinema/the-lighthouse-2019',
      aliases: ['The Lighthouse'],
      difficulty: 'classic',
      clues: [w('Foghorn'), w('Seagull'), p('lighthouse', 'Fresnel lantern')],
      distractors: ['cinema/the-witch-2015', 'cinema/nosferatu-2024', '2010-2019/shutter-island'],
      explanations: [
        'Booming monochrome isolation traps two wickies on a rock.',
        'Superstition warns never to harm a one-eyed sea bird.',
        'Obsession climbs iron stairs toward the hypnotic lens.'
      ]
    },
    {
      id: 'cinema/the-lobster-2015',
      aliases: ['The Lobster'],
      difficulty: 'challenge',
      clues: [w('Hotel'), w('Forty-Five'), w('Woods')],
      distractors: ['cinema/the-killing-of-a-sacred-deer-2017', '2020-2026/poor-things-2023', '2010-2019/her'],
      explanations: [
        'Single guests check into a rigid coastal resort.',
        'Forty-five days remain to find a matching partner or transform.',
        'Rebellious Loners forbid romance beneath forest trees.'
      ]
    },
    {
      id: 'cinema/the-substance-2024',
      aliases: ['The Substance'],
      difficulty: 'classic',
      clues: [w('Aerobics'), p('syringe', 'Fluorescent activator'), w('Seven')],
      distractors: ['2010-2019/black-swan', 'cinema/the-neon-demon-2016', 'cinema/perfect-blue-1997'],
      explanations: [
        'Fading television stardom cracks on a Hollywood Walk star.',
        'Black-market cell replication promises a younger self.',
        'Strict weekly alternation spirals when balance is broken.'
      ]
    },
    {
      id: 'cinema/the-zone-of-interest-2023',
      aliases: ['Zone of Interest'],
      difficulty: 'challenge',
      clues: [w('Garden'), w('Wall'), w('Thermal')],
      distractors: ['cinema/under-the-skin-2013', 'cinema/schindler-s-list-1993', '2020-2026/the-brutalist'],
      explanations: [
        'Greenhouses and dahlias bloom in manicured domestic calm.',
        'A concrete perimeter separates family life from unspeakable sound.',
        'Night-vision apples glow like quiet acts of mercy.'
      ]
    },
    {
      id: 'cinema/there-will-be-blood-2007',
      aliases: ['There Will Be Blood'],
      difficulty: 'classic',
      clues: [w('Derrick'), p('milkshake', 'Tall straw'), p('bowling', 'Private bowling alley')],
      distractors: ['2010-2019/the-master-2012', 'cinema/no-country-for-old-men-2007', '2020-2026/killers-of-the-flower-moon'],
      explanations: [
        'Silver prospecting hardens into ruthless California oil.',
        'Drainage becomes a fierce metaphor for capitalist conquest.',
        'An echoey mansion bowling lane stages the final confrontation.'
      ]
    },
    {
      id: 'cinema/under-the-skin-2013',
      aliases: ['Under the Skin'],
      difficulty: 'challenge',
      clues: [w('Van'), w('Highlands'), w('Void')],
      distractors: ['cinema/annihilation-2018', 'cinema/the-zone-of-interest-2023', 'cinema/ex-machina-2014'],
      explanations: [
        'A lone driver offers lifts down wet Glasgow streets.',
        'Scottish mist slowly awakens unfamiliar human empathy.',
        'Glossy black floors swallow unsuspecting strangers.'
      ]
    },
    {
      id: 'cinema/us-2019',
      aliases: ['Us'],
      difficulty: 'classic',
      clues: [w('Boardwalk'), p('scissors', 'Brass shears'), w('Tethered')],
      distractors: ['cinema/get-out-2017', 'cinema/nope-2022', 'cinema/hereditary-2018'],
      explanations: [
        'A 1986 Santa Cruz hall of mirrors sets fate in motion.',
        'Red jumpsuits and gleaming shears emerge in the driveway.',
        'Subterranean doubles rise hand in hand across the country.'
      ]
    },

    // --- Essential Cinema Classics (1939–1999) ---
    {
      id: 'cinema/12-angry-men-1957',
      aliases: ['Twelve Angry Men'],
      difficulty: 'classic',
      clues: [s('⚖\uFE0E', 'Scales of deliberation'), p('knife', 'Identical switchblade'), w('Unanimous')],
      distractors: ['cinema/rear-window-1954', 'cinema/conclave-2024', '2020-2026/anatomy-of-a-fall'],
      explanations: [
        'A broken fan traps twelve jurors in sweltering summer air.',
        'A second pawnshop blade challenges eyewitness certainty.',
        'One dissenting vote turns eleven minds through reason.'
      ]
    },
    {
      id: 'cinema/2001-a-space-odyssey-1968',
      aliases: ['2001', 'Space Odyssey'],
      difficulty: 'classic',
      clues: [w('Monolith'), p('hal', 'Glowing red camera lens'), w('Stargate')],
      distractors: ['2010-2019/interstellar', 'cinema/alien-director-s-cut-1979', 'cinema/blade-runner-the-final-cut-1982'],
      explanations: [
        'A black rectangular slab sparks leaps in evolution.',
        'A calm red lens reads lips aboard Discovery One.',
        'Beyond Jupiter, cosmic light gives way to rebirth.'
      ]
    },
    {
      id: 'cinema/a-clockwork-orange-1971',
      aliases: ['Clockwork Orange'],
      difficulty: 'challenge',
      clues: [w('Milk'), p('eye', 'Held-open eyelids'), w('Beethoven')],
      distractors: ['cinema/the-shining-1980', 'cinema/full-metal-jacket-1987', 'cinema/trainspotting-1996'],
      explanations: [
        'Bowler-hatted droogs plot nights inside the Korova Milkbar.',
        'State conditioning strips free will on a cinema screen.',
        'The Ninth Symphony shifts from ecstasy into torment.'
      ]
    },
    {
      id: 'cinema/alien-director-s-cut-1979',
      aliases: ['Alien'],
      difficulty: 'classic',
      clues: [w('Distress'), p('cat', 'Ship cat Jonesy'), w('Airlock')],
      distractors: ['cinema/aliens-1986', 'cinema/the-thing-1982', 'cinema/2001-a-space-odyssey-1968'],
      explanations: [
        'Commercial tug Nostromo wakes early to an unknown signal.',
        'Searching dark vents for an orange tabby cat.',
        'Sole survivor Ripley faces the stowaway in the shuttle.'
      ]
    },
    {
      id: 'cinema/apocalypse-now-1979',
      aliases: ['Apocalypse Now'],
      difficulty: 'classic',
      clues: [w('Napalm'), w('Upriver'), w('Kurtz')],
      distractors: ['cinema/full-metal-jacket-1987', 'cinema/the-thin-red-line-1998', 'cinema/saving-private-ryan-1998'],
      explanations: [
        'Helicopters crest coastal dawn to Wagner’s Valkyries.',
        'A patrol boat snakes deeper into surreal hallucination.',
        'A rogue colonel waits at the end of the river.'
      ]
    },
    {
      id: 'cinema/back-to-the-future-1985',
      aliases: ['Back to the Future'],
      difficulty: 'classic',
      clues: [w('Plutonium'), p('watch', 'Courthouse clock tower'), w('88')],
      distractors: ['cinema/jurassic-park-1993', 'cinema/e-t-the-extra-terrestrial-1982', 'cinema/the-truman-show-1998'],
      explanations: [
        'Mall parking-lot experiments launch 1985 straight into 1955.',
        'A single bolt of lightning strikes precisely at 10:04 PM.',
        'Stainless-steel gullwings ignite fire trails at eighty-eight mph.'
      ]
    },
    {
      id: 'cinema/blade-runner-the-final-cut-1982',
      aliases: ['Blade Runner'],
      difficulty: 'classic',
      clues: [p('eye', 'Empathy pupil test'), p('origami', 'Tinfoil unicorn'), p('umbrella', 'Perpetual acid rain')],
      distractors: ['2010-2019/blade-runner-2049', 'cinema/alien-director-s-cut-1979', 'cinema/ghost-in-the-shell-1995'],
      explanations: [
        'Voight-Kampff questions measure involuntary iris dilation.',
        'Folded paper figures hint at implanted memories.',
        'Fleeting life dissolves like tears in perpetual acid rain.'
      ]
    },
    {
      id: 'cinema/casablanca-1942',
      aliases: ['Casablanca'],
      difficulty: 'classic',
      clues: [w('Transit'), p('piano', 'Sam’s café upright'), w('Tarmac')],
      distractors: ['cinema/rear-window-1954', 'cinema/before-sunrise-1995', 'cinema/in-the-mood-for-love-2000'],
      explanations: [
        'Signed letters of transit offer passage out of wartime Morocco.',
        'A forbidden song brings Paris flooding back to Rick’s.',
        'Foggy runway headlights frame sacrifice above romance.'
      ]
    },
    {
      id: 'cinema/fargo-1996',
      aliases: ['Fargo'],
      difficulty: 'classic',
      clues: [w('Ransom'), w('Snowdrift'), w('Woodchipper')],
      distractors: ['cinema/no-country-for-old-men-2007', 'cinema/the-big-lebowski-1998', '2010-2019/prisoners'],
      explanations: [
        'A car salesman’s staged kidnapping spirals immediately.',
        'Buried cash vanishes along endless white Minnesota fence-lines.',
        'Pregnant Chief Marge Gunderson meets banality in the snow.'
      ]
    },
    {
      id: 'cinema/fight-club-1999',
      aliases: ['Fight Club'],
      difficulty: 'classic',
      clues: [w('Insomnia'), w('Soap'), w('Basement')],
      distractors: ['cinema/se7en-1995', 'cinema/american-beauty-1999', 'cinema/the-matrix-1999'],
      explanations: [
        'Support groups offer brief relief from catalogue consumerism.',
        'Pink bars of Paper Street soap fund escalating chaos.',
        'Bare-knuckle rules forbid speaking of what happens below.'
      ]
    },
    {
      id: 'cinema/forrest-gump-1994',
      aliases: ['Forrest Gump'],
      difficulty: 'classic',
      clues: [p('feather', 'Floating white feather'), w('Bench'), w('Shrimp')],
      distractors: ['cinema/the-shawshank-redemption-1994', 'cinema/the-truman-show-1998', 'cinema/back-to-the-future-1985'],
      explanations: [
        'A breeze carries a white feather to a Savannah bus stop.',
        'Decades of American history unfold in conversation.',
        'Keeping a wartime promise builds a Gulf Coast fishing fleet.'
      ]
    },
    {
      id: 'cinema/goodfellas-1990',
      aliases: ['GoodFellas'],
      difficulty: 'classic',
      clues: [w('Cabstand'), w('Copacabana'), w('Helicopter')],
      distractors: ['cinema/the-godfather-1972', '2010-2019/the-wolf-of-wall-street', 'cinema/heat-1995'],
      explanations: [
        'Brooklyn boyhood dreams begin across the street.',
        'An unbroken steadicam glides through kitchen doors to front row.',
        'One paranoid Sunday Jugs sauce, errands, and circling skies.'
      ]
    },
    {
      id: 'cinema/heat-1995',
      aliases: ['Heat'],
      difficulty: 'challenge',
      clues: [w('Armoured'), w('Diner'), w('Tarmac')],
      distractors: ['cinema/the-dark-knight-2008', '2010-2019/drive-2011', 'cinema/reservoir-dogs-1992'],
      explanations: [
        'Stopwatch discipline governs thirty-second Los Angeles heists.',
        'Cop and thief share coffee across a midnight table.',
        'Airport runway floodlights cast long final shadows.'
      ]
    },
    {
      id: 'cinema/jaws-1975',
      aliases: ['Jaws'],
      difficulty: 'classic',
      clues: [w('Fourth'), w('Barrels'), p('shark', 'Dorsal fin')],
      distractors: ['cinema/jurassic-park-1993', 'cinema/alien-director-s-cut-1979', 'cinema/nope-2022'],
      explanations: [
        'Amity Island keeps summer beaches open for holiday crowds.',
        'Three yellow barrels surface ominously behind the Orca.',
        'Two bass notes announce an unseen predator below.'
      ]
    },
    {
      id: 'cinema/jurassic-park-1993',
      aliases: ['Jurassic Park'],
      difficulty: 'classic',
      clues: [w('Amber'), w('Ripples'), p('footprints', 'Flooded paddock track')],
      distractors: ['cinema/jaws-1975', 'cinema/raiders-of-the-lost-ark-1981', 'cinema/aliens-1986'],
      explanations: [
        'Prehistoric mosquitoes preserved inside golden tree resin.',
        'Concentric tremors quiver in a dashboard cup of water.',
        'Tropical storm failure unleashes extinct apex predators.'
      ]
    },
    {
      id: 'cinema/leon-the-professional-1994',
      aliases: ['Leon', 'Léon', 'The Professional'],
      difficulty: 'classic',
      clues: [w('Milk'), w('Houseplant'), p('glasses', 'Round dark spectacles')],
      distractors: ['2010-2019/le-samourai', '2010-2019/drive-2011', 'cinema/the-fifth-element-1997'],
      explanations: [
        'Cartons of fresh milk sustain a solitary Manhattan cleaner.',
        'An aglaonema pot has no roots, just like its owner.',
        'A twelve-year-old neighbour knocks for refuge down the hall.'
      ]
    },
    {
      id: 'cinema/psycho-1960',
      aliases: ['Psycho'],
      difficulty: 'classic',
      clues: [w('Embezzlement'), w('Motel'), p('knife', 'Shower curtain shadow')],
      distractors: ['cinema/rear-window-1954', 'cinema/the-shining-1980', 'cinema/the-silence-of-the-lambs-1991'],
      explanations: [
        'Forty thousand stolen dollars steer an impulse getaway.',
        'Rainy highway headlights pull off at twelve vacant cabins.',
        'Strings shriek across cinema’s sharpest midpoint rupture.'
      ]
    },
    {
      id: 'cinema/pulp-fiction-1994',
      aliases: ['Pulp Fiction'],
      difficulty: 'classic',
      clues: [p('briefcase', 'Golden glowing briefcase'), p('watch', 'Heirloom gold watch'), p('milkshake', 'Five-dollar shake')],
      distractors: ['cinema/reservoir-dogs-1992', 'cinema/kill-bill-vol-1-2003', 'cinema/inglourious-basterds-2009'],
      explanations: [
        'Combination 666 bathes onlookers in unexplained gold.',
        'A prizefighter risks everything for his father’s timepiece.',
        'Twist contests and diner holdups loop out of chronological order.'
      ]
    },
    {
      id: 'cinema/ran-1985',
      aliases: ['Ran'],
      difficulty: 'challenge',
      clues: [w('Arrows'), w('Banners'), p('crown', 'Divided warlord realm')],
      distractors: ['cinema/seven-samurai-1954', 'cinema/hero-2002', 'cinema/apocalypse-now-1979'],
      explanations: [
        'One arrow snaps easily while three bound together hold.',
        'Red, yellow, and blue armies clash in silent carnage.',
        'King Lear reimagined across burning Japanese castles.'
      ]
    },
    {
      id: 'cinema/rear-window-1954',
      aliases: ['Rear Window'],
      difficulty: 'classic',
      clues: [w('Wheelchair'), w('Courtyard'), p('camera', 'Telephoto lens')],
      distractors: ['cinema/psycho-1960', 'cinema/12-angry-men-1957', '2010-2019/a-short-film-about-love'],
      explanations: [
        'A broken leg confines a photojournalist through summer heat.',
        'Open Greenwich Village windows stage miniature lives.',
        'Long-focus lenses catch midnight trips with a sample case.'
      ]
    },
    {
      id: 'cinema/schindler-s-list-1993',
      aliases: ['Schindlers List'],
      difficulty: 'classic',
      clues: [w('Enamelware'), w('Coat'), p('typewriter', 'Typed roster')],
      distractors: ['cinema/saving-private-ryan-1998', 'cinema/the-zone-of-interest-2023', '2020-2026/the-brutalist'],
      explanations: [
        'Kraków factory pots become shields against deportation.',
        'One spot of red moves through monochrome streets.',
        'Pages of typed names become an absolute good.'
      ]
    },
    {
      id: 'cinema/se7en-1995',
      aliases: ['Seven'],
      difficulty: 'classic',
      clues: [p('umbrella', 'Endless city rain'), w('Library'), w('Delivery')],
      distractors: ['cinema/fight-club-1999', 'cinema/the-silence-of-the-lambs-1991', '2010-2019/prisoners'],
      explanations: [
        'Six days of bleak downpour precede a sun-bleached finale.',
        'Late-night research links Dante and Chaucer to crime scenes.',
        'A courier van approaches high-voltage desert towers.'
      ]
    },
    {
      id: 'cinema/seven-samurai-1954',
      aliases: ['Shichinin no samurai'],
      difficulty: 'classic',
      clues: [w('Barley'), w('Bandits'), p('umbrella', 'Mud-soaked battle banner')],
      distractors: ['cinema/ran-1985', 'cinema/high-and-low-1963', 'cinema/saving-private-ryan-1998'],
      explanations: [
        'Hungry farmers offer three meals of rice for protection.',
        'Forty mounted raiders vow to return after harvest.',
        'Six circles and one triangle flutter over rain-swept mud.'
      ]
    },
    {
      id: 'cinema/taxi-driver-1976',
      aliases: ['Taxi Driver'],
      difficulty: 'classic',
      clues: [w('Nightshift'), p('mirror', 'Bedroom mirror rehearsal'), w('Mohawk')],
      distractors: ['2010-2019/nightcrawler', 'cinema/joker-2019', 'cinema/goodfellas-1990'],
      explanations: [
        'Yellow checkers glide through steam vents after midnight.',
        'Practising a fast draw alone in a bare apartment.',
        'Alienation sharpens into vigilante fury.'
      ]
    },
    {
      id: 'cinema/the-big-lebowski-1998',
      aliases: ['Big Lebowski'],
      difficulty: 'classic',
      clues: [w('Rug'), w('Russian'), p('bowling', 'League bowling pin')],
      distractors: ['cinema/fargo-1996', 'cinema/inherent-vice-2014', 'cinema/pulp-fiction-1994'],
      explanations: [
        'Mistaken identity ruins the rug that tied the room together.',
        'White Russians accompany sprawling L.A. detective tangents.',
        'Bowling-alley camaraderie anchors the Dude’s philosophy.'
      ]
    },
    {
      id: 'cinema/the-dark-knight-2008',
      aliases: ['Dark Knight'],
      difficulty: 'classic',
      clues: [p('mask', 'Bank heist clown mask'), p('coin', 'Scarred two-headed coin'), w('Ferries')],
      distractors: ['2010-2019/the-dark-knight-rises', '2020-2026/the-batman', 'cinema/heat-1995'],
      explanations: [
        'Accomplice masks open an audacious daylight heist.',
        'Gotham’s white knight flips chance into tragedy.',
        'Two harbor boats refuse a social experiment in chaos.'
      ]
    },
    {
      id: 'cinema/the-godfather-1972',
      aliases: ['Godfather'],
      difficulty: 'classic',
      clues: [w('Wedding'), w('Oranges'), w('Baptism')],
      distractors: ['cinema/the-godfather-part-ii-1974', 'cinema/goodfellas-1990', 'cinema/apocalypse-now-1979'],
      explanations: [
        'Favours are granted in a darkened study during festivities.',
        'Rolling citrus fruits quietly foreshadow violence.',
        'Sacred organ vows intercut with consolidating power.'
      ]
    },
    {
      id: 'cinema/the-godfather-part-ii-1974',
      aliases: ['Godfather Part 2', 'The Godfather Part 2', 'Godfather II'],
      difficulty: 'challenge',
      clues: [w('Ellis'), w('Havana'), w('Boathouse')],
      distractors: ['cinema/the-godfather-1972', 'cinema/goodfellas-1990', '2020-2026/the-brutalist'],
      explanations: [
        'Young Vito gazes silently from quarantine in 1901.',
        'New Year’s Eve in Cuba exposes betrayal close to home.',
        'Lake Tahoe winter seals an unforgivable family order.'
      ]
    },
    {
      id: 'cinema/the-lord-of-the-rings-the-fellowship-of-the-ring-2001',
      aliases: ['The Fellowship of the Ring', 'Fellowship of the Ring', 'Lord of the Rings'],
      difficulty: 'classic',
      clues: [w('Shire'), p('ring', 'Inscribed gold band'), w('Nine')],
      distractors: ['cinema/the-green-knight-2021', 'cinema/princess-mononoke-1997', 'cinema/harry-potter-and-the-prisoner-of-azkaban-2004'],
      explanations: [
        'Fireworks and green hills give way to ancient shadow.',
        'Fiery script surfaces when gold meets hearth embers.',
        'Nine companions set south from Rivendell.'
      ]
    },
    {
      id: 'cinema/the-matrix-1999',
      aliases: ['Matrix'],
      difficulty: 'classic',
      clues: [w('Cubicle'), w('Choice'), p('glasses', 'Rimless dark sunglasses')],
      distractors: ['2010-2019/inception', 'cinema/ghost-in-the-shell-1995', 'cinema/blade-runner-the-final-cut-1982'],
      explanations: [
        'Fluorescent office walls hide a simulated twentieth century.',
        'Red or blue offers waking truth over comfortable illusion.',
        'Time slows as bullets ripple through green-tinted air.'
      ]
    },
    {
      id: 'cinema/the-shawshank-redemption-1994',
      aliases: ['Shawshank Redemption', 'Shawshank'],
      difficulty: 'classic',
      clues: [w('Opera'), w('Poster'), w('Zihuatanejo')],
      distractors: ['cinema/forrest-gump-1994', 'cinema/12-angry-men-1957', 'cinema/pulp-fiction-1994'],
      explanations: [
        'Mozart floats across stone prison yards from a locked office.',
        'Pin-up glamour conceals nineteen years of patient geology.',
        'Pacific blue waters await memory-free freedom.'
      ]
    },
    {
      id: 'cinema/the-shining-1980',
      aliases: ['Shining'],
      difficulty: 'classic',
      clues: [p('keys', 'Room 237 key'), p('typewriter', 'Endless typed pages'), p('axe', 'Splintered bathroom door')],
      distractors: ['cinema/psycho-1960', 'cinema/hereditary-2018', 'cinema/a-clockwork-orange-1971'],
      explanations: [
        'Forbidden hotel doors unlock winter dread at the Overlook.',
        'Reams of paper repeat one chilling sentence.',
        'Hedge mazes and patterned carpets close around Room 237.'
      ]
    },
    {
      id: 'cinema/the-silence-of-the-lambs-1991',
      aliases: ['Silence of the Lambs'],
      difficulty: 'classic',
      clues: [w('Trainee'), p('moth', 'Death’s-head moth'), w('Quid')],
      distractors: ['cinema/se7en-1995', '2010-2019/prisoners', 'cinema/psycho-1960'],
      explanations: [
        'Quantico obstacle runs lead down to maximum-security stone.',
        'Metamorphosis pupae leave signatures behind.',
        'Case insights traded strictly for childhood memories.'
      ]
    },
    {
      id: 'cinema/the-thing-1982',
      aliases: ['The Thing'],
      difficulty: 'classic',
      clues: [w('Antarctica'), p('dog', 'Sled husky'), w('Petri')],
      distractors: ['cinema/alien-director-s-cut-1979', 'cinema/annihilation-2018', 'cinema/halloween-1978'],
      explanations: [
        'Twelve researchers winter at U.S. Outpost 31.',
        'A chased sled dog brings imitation inside the perimeter.',
        'Hot copper wire tests samples of crew blood.'
      ]
    },
    {
      id: 'cinema/the-truman-show-1998',
      aliases: ['Truman Show'],
      difficulty: 'classic',
      clues: [w('Suburb'), p('boat', 'Sailboat Santa Maria'), w('Horizon')],
      distractors: ['cinema/eternal-sunshine-of-the-spotless-mind-2004', 'cinema/barbie-2023', 'cinema/forrest-gump-1994'],
      explanations: [
        'Every friendly greeting on Seahaven Island hits its mark.',
        'Conquering fear of water steers past artificial storms.',
        'A painted sky stops at a staircase and exit door.'
      ]
    },
    {
      id: 'cinema/the-wizard-of-oz-1939',
      aliases: ['Wizard of Oz'],
      difficulty: 'classic',
      clues: [w('Cyclone'), w('Sepia'), w('Bricks')],
      distractors: ['cinema/spirited-away-2001', 'cinema/wicked-2024', 'cinema/beauty-and-the-beast-1991'],
      explanations: [
        'Kansas winds lift a farmhouse straight out of black-and-white.',
        'Opening the front door floods cinema with Technicolor.',
        'Ruby slippers follow golden stones toward Emerald City.'
      ]
    },

    // --- Animated Cinema ---
    {
      id: 'cinema/akira-1988',
      aliases: ['Akira'],
      difficulty: 'classic',
      clues: [w('Neo-Tokyo'), w('Slide'), w('28')],
      distractors: ['cinema/ghost-in-the-shell-1995', 'cinema/paprika-2006', 'cinema/blade-runner-the-final-cut-1982'],
      explanations: [
        'Rebuilt metropolis pulses thirty-one years after catastrophe.',
        'A crimson futuristic motorcycle skids sideways in sparks.',
        'Psychic experiments awaken apocalyptic power beneath the stadium.'
      ]
    },
    {
      id: 'cinema/coraline-2009',
      aliases: ['Coraline'],
      difficulty: 'classic',
      clues: [w('Crawlspace'), w('Doll'), w('Buttons')],
      distractors: ['cinema/the-nightmare-before-christmas-1993', 'cinema/spirited-away-2001', 'cinema/corpse-bride-2005'],
      explanations: [
        'A tiny wallpapered door opens onto a midnight tunnel.',
        'A rag twin spies quietly on wishful discontent.',
        'Needle-and-button eyes are the price of staying forever.'
      ]
    },
    {
      id: 'cinema/fantastic-mr-fox-2009',
      aliases: ['Fantastic Mr Fox'],
      difficulty: 'classic',
      clues: [w('Corduroy'), p('apple', 'Sparkling alcoholic cider'), w('Whistle')],
      distractors: ['cinema/isle-of-dogs-2018', '2010-2019/the-grand-budapest-hotel', 'cinema/ratatouille-2007'],
      explanations: [
        'Stop-motion fur rustles inside tailored autumn suits.',
        'Three mean farmers guard liquid gold cellars.',
        'Click-whistle trademarks punctuate underground ingenuity.'
      ]
    },
    {
      id: 'cinema/flow-2024',
      aliases: ['Flow', 'Straume'],
      difficulty: 'challenge',
      clues: [p('wave', 'Rising floodwaters'), p('cat', 'Solitary dark cat'), p('boat', 'Drifting sailboat')],
      distractors: ['cinema/the-wild-robot-2024', 'cinema/the-boy-and-the-heron-2023', 'cinema/spirited-away-2001'],
      explanations: [
        'Sudden floods submerge forests without a word of human speech.',
        'Rising waters force a cautious cat out of solitude.',
        'Capybara, lemur, dog, and secretarybird share one wooden hull.'
      ]
    },
    {
      id: 'cinema/grave-of-the-fireflies-1988',
      aliases: ['Grave of the Fireflies', 'Hotaru no haka'],
      difficulty: 'challenge',
      clues: [w('Shelter'), w('Tin'), p('lantern', 'Summer firefly glow')],
      distractors: ['cinema/the-wind-rises-2013', 'cinema/the-boy-and-the-heron-2023', 'cinema/my-neighbor-totoro-1988'],
      explanations: [
        'Two siblings make a lakeside cave their wartime refuge.',
        'Fruit drops rattled with water stretch small comforts.',
        'Fleeting summer insects illuminate fragile memory.'
      ]
    },
    {
      id: 'cinema/howl-s-moving-castle-2004',
      aliases: ['Howls Moving Castle'],
      difficulty: 'classic',
      clues: [w('Milliner'), p('flame', 'Hearth fire demon'), w('Dial')],
      distractors: ['cinema/spirited-away-2001', 'cinema/kiki-s-delivery-service-1989', 'cinema/the-boy-and-the-heron-2023'],
      explanations: [
        'A quiet hat-maker carries an ageing curse with resolve.',
        'Calcifer powers clanking chimneys on iron legs.',
        'Four coloured portal quadrants open one door onto four places.'
      ]
    },
    {
      id: 'cinema/my-neighbor-totoro-1988',
      aliases: ['My Neighbour Totoro', 'Totoro'],
      difficulty: 'classic',
      clues: [w('Acorn'), p('umbrella', 'Rainy bus-stop umbrella'), w('Camphor')],
      distractors: ['cinema/kiki-s-delivery-service-1989', 'cinema/ponyo-2008', 'cinema/spirited-away-2001'],
      explanations: [
        'Tiny forest trails lead two sisters beneath roots.',
        'Drops drum loudly on borrowed umbrellas at dusk.',
        'Guardian spirits snooze inside an ancient shrine tree.'
      ]
    },
    {
      id: 'cinema/paprika-2006',
      aliases: ['Paprika'],
      difficulty: 'challenge',
      clues: [w('Device'), w('Parade'), w('Subconscious')],
      distractors: ['cinema/perfect-blue-1997', '2010-2019/inception', 'cinema/akira-1988'],
      explanations: [
        'Stolen DC Mini prototypes let dreamers enter others’ sleep.',
        'Marching appliances and dolls spill into waking streets.',
        'An alter ego navigates cinema and psyche.'
      ]
    },
    {
      id: 'cinema/perfect-blue-1997',
      aliases: ['Perfect Blue'],
      difficulty: 'challenge',
      clues: [w('Idol'), w('Website'), p('mirror', 'Window reflection double')],
      distractors: ['2010-2019/black-swan', 'cinema/paprika-2006', 'cinema/mulholland-drive-2001'],
      explanations: [
        'Leaving pop stardom for dramatic acting fractures identity.',
        'An obsessive online diary knows every private detail.',
        'Stage persona smiles back from train windows and mirrors.'
      ]
    },
    {
      id: 'cinema/princess-mononoke-1997',
      aliases: ['Mononoke', 'Mononoke-hime'],
      difficulty: 'classic',
      clues: [w('Curse'), w('Ironworks'), w('Forest')],
      distractors: ['cinema/spirited-away-2001', 'cinema/the-boy-and-the-heron-2023', 'cinema/flow-2024'],
      explanations: [
        'An Emishi prince rides west to see with eyes unclouded.',
        'Bellows-fed muskets clash with ancient wolf and boar clans.',
        'Life and death walk with the nocturnal Spirit of the Forest.'
      ]
    },
    {
      id: 'cinema/ratatouille-2007',
      aliases: ['Ratatouille'],
      difficulty: 'classic',
      clues: [w('Paris'), w('Toque'), w('Critic')],
      distractors: ['2020-2026/the-menu-2022', 'cinema/fantastic-mr-fox-2009', 'cinema/soul-2020'],
      explanations: [
        'Rooftop chimneys smell of saffron, thyme, and stock.',
        'Hidden tugs beneath a chef’s hat guide clumsy hands.',
        'One peasant vegetable dish transports Anton Ego to childhood.'
      ]
    },
    {
      id: 'cinema/spider-man-into-the-spider-verse-2018',
      aliases: ['Into the Spider-Verse', 'Spider-Verse'],
      difficulty: 'classic',
      clues: [w('Graffiti'), w('Halftone'), w('Leap')],
      distractors: ['cinema/spider-man-across-the-spider-verse-2023', 'cinema/scott-pilgrim-vs-the-world-2010', 'cinema/the-incredibles-2004'],
      explanations: [
        'Subway spray-paint murals express Brooklyn teen identity.',
        'Comic-book Ben-Day dots collide across dimensions.',
        'Inverted skyline glass frames a leap of faith.'
      ]
    },
    {
      id: 'cinema/spirited-away-2001',
      aliases: ['Spirited Away', 'Sen to Chihiro'],
      difficulty: 'classic',
      clues: [w('Bathhouse'), p('lantern', 'Red river lanterns'), p('train', 'Sea-skimming railway')],
      distractors: ['cinema/howl-s-moving-castle-2004', 'cinema/the-boy-and-the-heron-2023', '2010-2019/your-name'],
      explanations: [
        'Remembering your true name is the key to returning home.',
        'Gods soak away river pollution beneath glowing eaves.',
        'Silent one-way tracks glide across shallow flooded plains.'
      ]
    },
    {
      id: 'cinema/the-boy-and-the-heron-2023',
      aliases: ['Boy and the Heron', 'How Do You Live'],
      difficulty: 'challenge',
      clues: [w('Tower'), w('Pelicans'), w('Blocks')],
      distractors: ['cinema/spirited-away-2001', 'cinema/the-wind-rises-2013', 'cinema/howl-s-moving-castle-2004'],
      explanations: [
        'A talking grey bird lures a grieving boy into a sealed ruin.',
        'Sea-bound worlds teem with spirits and parakeets.',
        'Thirteen stacked stone blocks hold a fragile creation upright.'
      ]
    },
    {
      id: 'cinema/the-wild-robot-2024',
      aliases: ['Wild Robot'],
      difficulty: 'classic',
      clues: [w('Shipwreck'), w('Gosling'), w('Migration')],
      distractors: ['cinema/flow-2024', 'cinema/up-2009', 'cinema/how-to-train-your-dragon-2010'],
      explanations: [
        'Unit ROZZUM 7134 washes ashore on an untamed island.',
        'Programming adapts into motherhood for runt Brightbill.',
        'Autumn wings must learn to fly south before winter.'
      ]
    },
    {
      id: 'cinema/up-2009',
      aliases: ['Up'],
      difficulty: 'classic',
      clues: [p('book', 'Scrapbook adventure album'), p('balloon', 'Thousands of helium balloons'), p('dog', 'Talking golden retriever')],
      distractors: ['2010-2019/inside-out-2015', '2010-2019/coco-2017', 'cinema/toy-story-1995'],
      explanations: [
        'Wordless montage pages chronicle a lifelong marriage.',
        'Helium lifts a holdout porch above city cranes.',
        'Unexpected companions greet the house in South America.'
      ]
    },

    // --- Additional Verified Gems ---
    {
      id: '2010-2019/certified-copy',
      aliases: ['Copie conforme'],
      difficulty: 'challenge',
      clues: [w('Tuscany'), w('Original'), w('Fifteen')],
      distractors: ['2010-2019/before-midnight', '2010-2019/three-colours-red', '2020-2026/la-chimera'],
      explanations: [
        'An author and gallery owner tour hilltop Lucignano.',
        'Debating whether a good replica equals the masterpiece.',
        'Strangers slip seamlessly into fifteen years of marriage.'
      ]
    },
    {
      id: '2010-2019/if-beale-street-could-talk',
      aliases: ['Beale Street'],
      difficulty: 'challenge',
      clues: [w('Harlem'), w('Sculpture'), p('umbrella', 'Yellow rain walk')],
      distractors: ['2010-2019/moonlight-2016', 'cinema/in-the-mood-for-love-2000', '2020-2026/past-lives'],
      explanations: [
        'Devoted young lovers fight a fabricated arrest in 1970s New York.',
        'Hand-carved wood expresses tenderness despite prison glass.',
        'Warm brass and amber colour hold hope together.'
      ]
    },
    {
      id: '2010-2019/midnight-in-paris',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Chimes'), w('Peugeot'), w('Twenties')],
      distractors: ['cinema/amelie-2001', '2010-2019/la-la-land', 'cinema/before-sunset-2004'],
      explanations: [
        'Midnight church bells strike on quiet stone steps.',
        'A vintage touring car whisks a nostalgic writer backward.',
        'Every golden era longs wistfully for an even earlier one.'
      ]
    },
    {
      id: '2010-2019/moneyball',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Spreadsheet'), w('Oakland'), w('Streak')],
      distractors: ['2010-2019/the-social-network', '2010-2019/steve-jobs', '2020-2026/challengers'],
      explanations: [
        'Undervalued on-base percentages challenge old scouting lore.',
        'Rebuilding a small-market roster in the weight room.',
        'Twenty consecutive wins reshape modern sport.'
      ]
    },
    {
      id: '2010-2019/oslo-august-31st',
      aliases: ['Oslo August 31st'],
      difficulty: 'challenge',
      clues: [w('Furlough'), w('Café'), w('Dawn')],
      distractors: ['2020-2026/the-worst-person-in-the-world', '2010-2019/manchester-by-the-sea', '2020-2026/aftersun'],
      explanations: [
        'One day’s leave from rehab brings a job interview in town.',
        'Eavesdropping on strangers’ hopes across sunlit tables.',
        'Twenty-four hours trace recovery, memory, and solitude.'
      ]
    },
    {
      id: '2010-2019/sicario-2015',
      aliases: ['Sicario'],
      difficulty: 'classic',
      clues: [w('Convoy'), w('Tunnels'), w('Dusk')],
      distractors: ['2010-2019/prisoners', 'cinema/no-country-for-old-men-2007', 'cinema/heat-1995'],
      explanations: [
        'Black SUVs thread tense traffic across the Juárez border.',
        'Thermal goggles descend beneath desert scrub at sunset.',
        'Moral lines vanish into the blue-black horizon.'
      ]
    },
    {
      id: '2010-2019/steve-jobs',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Backstage'), w('Three'), w('Symphony')],
      distractors: ['2010-2019/the-social-network', '2010-2019/moneyball', '2020-2026/oppenheimer-2023'],
      explanations: [
        'Forty-minute countdowns unfold entirely before product launches.',
        '1984, 1988, and 1998 structure three distinct acts.',
        'Musicians play instruments; the visionary conducts the orchestra.'
      ]
    },
    {
      id: '2010-2019/the-dark-knight-rises',
      aliases: ['Dark Knight Rises'],
      difficulty: 'classic',
      clues: [w('Exile'), w('Pit'), w('Bridges')],
      distractors: ['cinema/the-dark-knight-2008', 'cinema/batman-begins-2005', '2020-2026/the-batman'],
      explanations: [
        'Eight quiet years keep Bruce Wayne secluded inside Wayne Manor.',
        'Climbing without a rope restores fear’s edge.',
        'Severed spans turn winter Gotham into a besieged island.'
      ]
    },
    {
      id: '2010-2019/the-master-2012',
      aliases: ['The Master'],
      difficulty: 'challenge',
      clues: [w('Torpedo'), w('Yacht'), w('Processing')],
      distractors: ['cinema/there-will-be-blood-2007', '2010-2019/phantom-thread', '2020-2026/the-brutalist'],
      explanations: [
        'Fuel moonshine mixed restlessly after Pacific discharge.',
        'Stowing away aboard a wedding boat introduces Lancaster Dodd.',
        'Unblinking rapid questions forge hypnotic devotion.'
      ]
    },
    {
      id: '2010-2019/the-souvenir',
      aliases: ['Souvenir'],
      difficulty: 'challenge',
      clues: [w('Knightsbridge'), p('camera', 'Student 16mm lens'), w('Fragonard')],
      distractors: ['2020-2026/aftersun', '2010-2019/phantom-thread', 'cinema/portrait-of-a-lady-on-fire-2019'],
      explanations: [
        '1980s film school ideals collide with sheltered privilege.',
        'Autobiographical craft emerges from painful deception.',
        'A Wallace Collection painting gives memory its title.'
      ]
    },
    {
      id: '2020-2026/a-complete-unknown',
      aliases: ['Complete Unknown'],
      difficulty: 'classic',
      clues: [w('Hitchhiker'), w('Harmonica'), w('Newport')],
      distractors: ['2010-2019/inside-llewyn-davis', '2020-2026/elvis-2022', 'cinema/almost-famous-2000'],
      explanations: [
        'Arriving in 1961 New York to visit an ailing Woody Guthrie.',
        'Spare acoustic anthems electrify a generation.',
        'Plugging in on stage splits folk purists in 1965.'
      ]
    },
    {
      id: '2020-2026/mickey-17',
      aliases: [],
      difficulty: 'challenge',
      clues: [w('Colony'), w('Printer'), w('Multiples')],
      distractors: ['cinema/snowpiercer-2013', 'cinema/parasite-2019', 'cinema/okja-2017'],
      explanations: [
        'Expendable labour funds passage to ice-world Niflheim.',
        'Bioprinting restores memories into a fresh body after death.',
        'Surviving one mission creates an illegal double.'
      ]
    },
    {
      id: '2020-2026/promising-young-woman',
      aliases: [],
      difficulty: 'classic',
      clues: [w('Barista'), p('book', 'Tallied notebook'), w('Pastel')],
      distractors: ['cinema/saltburn-2023', '2010-2019/gone-girl', '2020-2026/the-menu-2022'],
      explanations: [
        'Medical-school promise stalls behind a quiet coffee counter.',
        'Colour-coded tally marks track nocturnal reckonings.',
        'Candy-bright aesthetics sharpen dark moral vengeance.'
      ]
    },
    {
      id: '2020-2026/the-french-dispatch-of-the-liberty-kansas',
      aliases: ['The French Dispatch', 'French Dispatch'],
      difficulty: 'challenge',
      clues: [w('Ennui'), p('typewriter', 'Magazine obituary desk'), w('Anthology')],
      distractors: ['2010-2019/the-grand-budapest-hotel', '2020-2026/asteroid-city', 'cinema/the-royal-tenenbaums-2001'],
      explanations: [
        'American expatriate journalists file from Ennui-sur-Blasé.',
        'Rule number one in the newsroom: try to make it sound intentional.',
        'Three longform articles and an obituary compose the final issue.'
      ]
    },
    {
      id: '2020-2026/the-novice',
      aliases: ['Novice'],
      difficulty: 'challenge',
      clues: [w('Varsity'), w('Blisters'), p('boat', 'Dawn sculling shell')],
      distractors: ['2010-2019/whiplash-2014', '2020-2026/challengers', '2010-2019/black-swan'],
      explanations: [
        'A physics freshman fixates on earning a top-boat seat.',
        'Ergometer timers turn self-punishment into identity.',
        'Cold predawn river water reflects solitary drive.'
      ]
    },
    {
      id: 'cinema/28-days-later-2002',
      aliases: ['28 Days Later'],
      difficulty: 'classic',
      clues: [w('Courier'), w('Westminster'), w('Rage')],
      distractors: ['cinema/children-of-men-2006', 'cinema/trainspotting-1996', 'cinema/snowpiercer-2013'],
      explanations: [
        'Waking from a hospital coma into eerily deserted London.',
        'Scattered banknotes blow across an empty bridge.',
        'Digital video urgency redefines viral survival.'
      ]
    },
    {
      id: 'cinema/500-days-of-summer-2009',
      aliases: ['(500) Days of Summer', 'Five Hundred Days of Summer'],
      difficulty: 'classic',
      clues: [w('Greeting'), w('Expectations'), w('Autumn')],
      distractors: ['cinema/eternal-sunshine-of-the-spotless-mind-2004', '2010-2019/la-la-land', '2020-2026/the-worst-person-in-the-world'],
      explanations: [
        'An aspiring architect writes Hallmark copy in Los Angeles.',
        'Split-screen frames fantasy directly beside reality.',
        'Non-linear calendar numbers trace heartbreak toward renewal.'
      ]
    },
    {
      id: 'cinema/american-beauty-1999',
      aliases: ['American Beauty'],
      difficulty: 'classic',
      clues: [w('Suburbia'), p('rose', 'Crimson rose petals'), w('Bag')],
      distractors: ['cinema/fight-club-1999', 'cinema/the-truman-show-1998', 'cinema/lost-in-translation-2003'],
      explanations: [
        'Manicured lawns conceal quiet midlife disillusionment.',
        'Surreal scarlet petals punctuate daydream and satire.',
        'Wind dances a plastic bag for fifteen hypnotic minutes.'
      ]
    },
    {
      id: 'cinema/avatar-2009',
      aliases: ['Avatar'],
      difficulty: 'classic',
      clues: [w('Bioluminescence'), w('Link'), w('Pandora')],
      distractors: ['cinema/avatar-the-way-of-water-2022', 'cinema/aliens-1986', '2020-2026/dune-2021'],
      explanations: [
        'Forest moss glows underfoot beneath floating mountains.',
        'Neural pods bridge a paraplegic marine into another body.',
        'Indigenous ecology resists corporate strip-mining.'
      ]
    },
    {
      id: 'cinema/baby-driver-2017',
      aliases: ['Baby Driver'],
      difficulty: 'classic',
      clues: [w('Tinnitus'), p('earpiece', 'Wired earbuds'), w('Getaway')],
      distractors: ['2010-2019/drive-2011', 'cinema/scott-pilgrim-vs-the-world-2010', 'cinema/heat-1995'],
      explanations: [
        'Childhood crash ringing drowned out by constant music.',
        'Every gearshift and gunshot cuts on the exact beat.',
        'One last Atlanta heist stands between debt and the open road.'
      ]
    },
    {
      id: 'cinema/barry-lyndon-1975',
      aliases: ['Barry Lyndon'],
      difficulty: 'challenge',
      clues: [w('Duel'), p('flame', 'Pure candlelight'), w('Countess')],
      distractors: ['cinema/the-favourite-2018', 'cinema/2001-a-space-odyssey-1968', 'cinema/portrait-of-a-lady-on-fire-2019'],
      explanations: [
        'Twenty paces with pistols launch an Irishman’s picaresque rise.',
        'NASA lenses film eighteenth-century salons by wax tapers alone.',
        'Good or bad, handsome or ugly, they are all equal now.'
      ]
    },
    {
      id: 'cinema/before-sunrise-1995',
      aliases: ['Before Sunrise'],
      difficulty: 'classic',
      clues: [p('train', 'Eurail carriage'), w('Vienna'), w('Dawn')],
      distractors: ['cinema/before-sunset-2004', '2010-2019/before-midnight', 'cinema/lost-in-translation-2003'],
      explanations: [
        'An impulse invitation disembarks a train bound for Paris.',
        'Listening booths, Ferris wheels, and streets fill one night.',
        'Morning departure vows a reunion on Platform 9 in six months.'
      ]
    },
    {
      id: 'cinema/before-sunset-2004',
      aliases: ['Before Sunset'],
      difficulty: 'challenge',
      clues: [p('book', 'Shakespeare and Company'), w('Seine'), w('Waltz')],
      distractors: ['cinema/before-sunrise-1995', '2010-2019/before-midnight', '2020-2026/past-lives'],
      explanations: [
        'Nine years later, a Parisian book signing reunites two strangers.',
        'Real-time afternoon light ticks toward an evening flight.',
        'Nina Simone plays softly before an unhurried final line.'
      ]
    },
    {
      id: 'cinema/boyhood-2014',
      aliases: ['Boyhood'],
      difficulty: 'classic',
      clues: [w('Twelve'), w('Texas'), p('camera', 'Darkroom photography')],
      distractors: ['2010-2019/moonlight-2016', '2010-2019/the-tree-of-life-2011', 'cinema/lady-bird-2017'],
      explanations: [
        'Filmed across twelve real years with the same cast ageing onscreen.',
        'Moves across Houston, San Marcos, and Austin mark growing up.',
        'Everyday moments seize us rather than the other way around.'
      ]
    },
    {
      id: 'cinema/casino-royale-2006',
      aliases: ['Casino Royale'],
      difficulty: 'classic',
      clues: [w('00'), w('Montenegro'), w('Hold’em')],
      distractors: ['cinema/skyfall-2012', 'cinema/heat-1995', '2020-2026/tenet'],
      explanations: [
        'Monochrome prologue earns double-O status.',
        'High-stakes poker drains a terrorist financier.',
        'Trust and heartbreak forge emotional armour in Venice.'
      ]
    },
    {
      id: 'cinema/catch-me-if-you-can-2002',
      aliases: ['Catch Me If You Can'],
      difficulty: 'classic',
      clues: [w('Cheques'), w('Pan Am'), w('Christmas')],
      distractors: ['2010-2019/the-wolf-of-wall-street', 'cinema/goodfellas-1990', 'cinema/knives-out-2019'],
      explanations: [
        'Model decals and magnetic ink fund teenage reinvention.',
        'Crisp pilot lapels charm airport bank tellers.',
        'Lonely holiday phone calls bind fugitive and FBI agent.'
      ]
    },
    {
      id: 'cinema/django-unchained-2012',
      aliases: ['Django Unchained', 'Django'],
      difficulty: 'classic',
      clues: [w('Dentist'), w('Bounty'), w('Broomhilda')],
      distractors: ['cinema/inglourious-basterds-2009', 'cinema/kill-bill-vol-1-2003', 'cinema/no-country-for-old-men-2007'],
      explanations: [
        'A swaying wooden tooth tops a travelling wagon.',
        'Winter partnership turns fugitive into fastest draw in the South.',
        'German legend frames a rescue from Candyland.'
      ]
    },
    {
      id: 'cinema/e-t-the-extra-terrestrial-1982',
      aliases: ['ET', 'E.T.'],
      difficulty: 'classic',
      clues: [w('Suburb'), p('bicycle', 'BMX silhouette'), p('balloon', 'Full harvest moon')],
      distractors: ['cinema/jurassic-park-1993', 'cinema/the-wild-robot-2024', 'cinema/back-to-the-future-1985'],
      explanations: [
        'Candy trails lure a stranded botanist into a backyard shed.',
        'Handlebar baskets lift skyward above forestry roadblocks.',
        'A glowing fingertip bids farewell among redwoods.'
      ]
    },
    {
      id: 'cinema/edward-scissorhands-1990',
      aliases: ['Edward Scissorhands'],
      difficulty: 'classic',
      clues: [w('Pastel'), p('scissors', 'Articulated blade hands'), w('Ice')],
      distractors: ['cinema/beetlejuice-1988', 'cinema/the-shape-of-water-2017', '2020-2026/poor-things-2023'],
      explanations: [
        'A gothic hilltop castle overlooks uniform candy-toned suburbs.',
        'Topiary hedges and hairstyles bloom under gentle blades.',
        'Carved angel shavings fall over town like winter snow.'
      ]
    },
    {
      id: 'cinema/finding-nemo-2003',
      aliases: ['Finding Nemo'],
      difficulty: 'classic',
      clues: [w('Reef'), w('Current'), w('Sydney')],
      distractors: ['cinema/up-2009', 'cinema/toy-story-1995', 'cinema/ratatouille-2007'],
      explanations: [
        'An overprotective clownfish leaves his anemone behind.',
        'Sea turtles surf the East Australian Current.',
        '42 Wallaby Way guides a father across an entire ocean.'
      ]
    },
    {
      id: 'cinema/ghost-in-the-shell-1995',
      aliases: ['Ghost in the Shell', 'Kôkaku Kidôtai'],
      difficulty: 'challenge',
      clues: [w('Thermoptic'), w('Cyborg'), w('Puppet')],
      distractors: ['cinema/akira-1988', 'cinema/the-matrix-1999', 'cinema/blade-runner-the-final-cut-1982'],
      explanations: [
        'Active camouflage dissolves into rain-slick canal water.',
        'Section 9 questions where machinery ends and soul begins.',
        'A sentient network entity seeks merger across the net.'
      ]
    },
    {
      id: 'cinema/gravity-2013',
      aliases: ['Gravity'],
      difficulty: 'classic',
      clues: [w('Debris'), p('helmet', 'Fogged EVA visor'), w('Re-entry')],
      distractors: ['2010-2019/interstellar', '2010-2019/first-man', 'cinema/ad-astra-2019'],
      explanations: [
        'High-velocity shrapnel shatters orbital silence every ninety minutes.',
        'Tethered breath counts down inside a drifting suit.',
        'Standing upright in shoreline mud becomes rebirth.'
      ]
    },
    {
      id: 'cinema/guillermo-del-toro-s-pinocchio-2022',
      aliases: ['Pinocchio', 'Del Toro Pinocchio'],
      difficulty: 'challenge',
      clues: [w('Pinecone'), w('Fascism'), p('hourglass', 'Blue spirit hourglass')],
      distractors: ['cinema/the-shape-of-water-2017', 'cinema/coraline-2009', 'cinema/the-boy-and-the-heron-2023'],
      explanations: [
        'A grieving carpenter carves pine planted over a lost son.',
        'Disobedience becomes virtue in interwar Italy.',
        'Turned sand measures each return until mortality makes love real.'
      ]
    },
    {
      id: 'cinema/high-and-low-1963',
      aliases: ['High and Low', 'Tengoku to jigoku'],
      difficulty: 'challenge',
      clues: [w('Hilltop'), p('briefcase', 'Pink-smoke ransom cases'), w('Shoes')],
      distractors: ['cinema/seven-samurai-1954', 'cinema/parasite-2019', 'cinema/memories-of-murder-2003'],
      explanations: [
        'Air-conditioned glass overlooks sweltering Yokohama tenements.',
        'Chemically treated briefcases burn pink from a factory chimney.',
        'A shoe executive stakes his fortune to save his chauffeur’s son.'
      ]
    },
    {
      id: 'cinema/joker-2019',
      aliases: ['Joker'],
      difficulty: 'classic',
      clues: [w('Card'), w('Stairs'), w('Broadcast')],
      distractors: ['cinema/taxi-driver-1976', 'cinema/the-dark-knight-2008', '2020-2026/the-batman'],
      explanations: [
        'A laminated medical card explains involuntary laughter.',
        'Steep Bronx steps transform trudge into defiant dance.',
        'Late-night talk television erupts into street unrest.'
      ]
    },
    {
      id: 'cinema/kill-bill-vol-1-2003',
      aliases: ['Kill Bill', 'Kill Bill Volume 1', 'Kill Bill 1'],
      difficulty: 'classic',
      clues: [w('Chapel'), w('Tracksuit'), w('Okinawa')],
      distractors: ['cinema/pulp-fiction-1994', 'cinema/oldboy-2003', 'cinema/hero-2002'],
      explanations: [
        'Two-tone rehearsal gunfire leaves a bride for dead.',
        'Yellow and black stripes slice through Tokyo’s House of Blue Leaves.',
        'Hattori Hanzō breaks his oath to forge one final katana.'
      ]
    },
    {
      id: 'cinema/moonrise-kingdom-2012',
      aliases: ['Moonrise Kingdom'],
      difficulty: 'classic',
      clues: [w('Khaki'), w('Binoculars'), p('lighthouse', 'Tidal cove storm')],
      distractors: ['2010-2019/the-grand-budapest-hotel', 'cinema/the-royal-tenenbaums-2001', 'cinema/fantastic-mr-fox-2009'],
      explanations: [
        'A runaway Boy Scout packs watercolour supplies and canoe gear.',
        'Pen-pal sweethearts trek across 1965 New Penzance Island.',
        'Hurricane floods turn a church steeple into safe harbour.'
      ]
    },
    {
      id: 'cinema/nosferatu-2024',
      aliases: ['Nosferatu'],
      difficulty: 'classic',
      clues: [w('Estate'), w('Plague'), w('Shadow')],
      distractors: ['cinema/the-lighthouse-2019', 'cinema/the-witch-2015', 'cinema/sleepy-hollow-1999'],
      explanations: [
        'Carpathian deed papers summon an unwitting clerk.',
        'Shipwrecked rats carry dread into Wisborg canals.',
        'Clawed fingers stretch across moonlit bedroom walls until cockcrow.'
      ]
    },
    {
      id: 'cinema/once-upon-a-time-in-hollywood-2019',
      aliases: ['Once Upon a Time in Hollywood'],
      difficulty: 'classic',
      clues: [w('Double'), w('Ranch'), p('flame', 'Poolside flamethrower')],
      distractors: ['2020-2026/babylon-2022', 'cinema/inglourious-basterds-2009', 'cinema/licorice-pizza-2021'],
      explanations: [
        'A fading TV cowboy leans on his loyal stuntman friend.',
        'Dusty Spahn Movie Ranch hides unsettling 1969 tenants.',
        'Fairy-tale revisionism rewrites a warm August night on Cielo Drive.'
      ]
    },
    {
      id: 'cinema/punch-drunk-love-2002',
      aliases: ['Punch Drunk Love'],
      difficulty: 'challenge',
      clues: [w('Harmonium'), w('Pudding'), w('Blue')],
      distractors: ['2010-2019/phantom-thread', 'cinema/eternal-sunshine-of-the-spotless-mind-2004', '2010-2019/uncut-gems'],
      explanations: [
        'A dented street instrument anchors a lonely warehouse office.',
        'Cases of promotional pudding unlock a million frequent-flyer miles.',
        'An electric-blue suit finds strength in love.'
      ]
    },
    {
      id: 'cinema/raiders-of-the-lost-ark-1981',
      aliases: ['Raiders of the Lost Ark', 'Indiana Jones'],
      difficulty: 'classic',
      clues: [w('Boulder'), w('Medallion'), w('Warehouse')],
      distractors: ['cinema/jurassic-park-1993', 'cinema/back-to-the-future-1985', 'cinema/star-wars-episode-v-the-empire-strikes-back-1980'],
      explanations: [
        'Swapping a golden idol triggers cinema’s briskest trap.',
        'Sunlight through the Staff of Ra pinpoints Tanis.',
        'Top men seal an ancient relic among endless wooden crates.'
      ]
    },
    {
      id: 'cinema/reservoir-dogs-1992',
      aliases: ['Reservoir Dogs'],
      difficulty: 'classic',
      clues: [w('Tipping'), w('Colours'), w('Warehouse')],
      distractors: ['cinema/pulp-fiction-1994', 'cinema/heat-1995', 'cinema/goodfellas-1990'],
      explanations: [
        'Breakfast banter dissects Madonna and diner gratuities.',
        'Anonymous aliases keep strangers from naming one another.',
        'We never see the diamond heist — only its bloody aftermath.'
      ]
    },
    {
      id: 'cinema/saving-private-ryan-1998',
      aliases: ['Saving Private Ryan'],
      difficulty: 'classic',
      clues: [w('Omaha'), w('Brothers'), w('Bridge')],
      distractors: ['2010-2019/1917', '2010-2019/dunkirk-2017', 'cinema/schindler-s-list-1993'],
      explanations: [
        'Surf turns grey on the morning of June 6, 1944.',
        'One surviving paratrooper must be brought home to Iowa.',
        'Holding a ruined French crossing asks what it means to earn a life.'
      ]
    },
    {
      id: 'cinema/soul-2020',
      aliases: ['Soul'],
      difficulty: 'classic',
      clues: [w('Manhole'), p('piano', 'Improvised jazz club solo'), w('Spark')],
      distractors: ['2010-2019/inside-out-2015', '2010-2019/coco-2017', '2010-2019/whiplash-2014'],
      explanations: [
        'Landing a dream gig precedes an untimely misstep in Queens.',
        'A bandteacher chases transcendent flow at the Half Note.',
        'Maple seeds and subway light reveal purpose is simply living.'
      ]
    },
    {
      id: 'cinema/star-wars-episode-v-the-empire-strikes-back-1980',
      aliases: ['The Empire Strikes Back', 'Empire Strikes Back'],
      difficulty: 'classic',
      clues: [w('Tundra'), w('Swamp'), w('Carbonite')],
      distractors: ['2020-2026/dune-part-two', 'cinema/raiders-of-the-lost-ark-1981', 'cinema/avatar-2009'],
      explanations: [
        'Armoured walkers march across frozen Hoth.',
        'Levitation lessons unfold beneath misty Dagobah roots.',
        'Cloud City betrayal ends in an unforgettable lineage truth.'
      ]
    },
    {
      id: 'cinema/terminator-2-judgment-day-1991',
      aliases: ['Terminator 2', 'T2'],
      difficulty: 'classic',
      clues: [w('Mercury'), p('rose', 'Shotgun in rose box'), w('Foundry')],
      distractors: ['cinema/aliens-1986', 'cinema/the-matrix-1999', 'cinema/mad-max-fury-road-2015'],
      explanations: [
        'Liquid metal reassembles seamlessly across Galleria tiles.',
        'Long-stemmed roses conceal protection in a corridor clash.',
        'Molten steel closes with a lowered thumbs-up.'
      ]
    },
    {
      id: 'cinema/the-florida-project-2017',
      aliases: ['Florida Project'],
      difficulty: 'challenge',
      clues: [w('Lilac'), w('Motel'), w('Fireworks')],
      distractors: ['cinema/anora-2024', '2010-2019/moonlight-2016', 'cinema/lady-bird-2017'],
      explanations: [
        'Lavender walls house families living week to week.',
        'Summer mischief unfolds in the shadow of Orlando theme parks.',
        'Childhood wonder outruns adult precarity for one final sprint.'
      ]
    },
    {
      id: 'cinema/the-royal-tenenbaums-2001',
      aliases: ['Royal Tenenbaums'],
      difficulty: 'classic',
      clues: [w('Prodigies'), w('Headband'), p('tent', 'Indoor yellow tent')],
      distractors: ['2010-2019/the-grand-budapest-hotel', 'cinema/moonrise-kingdom-2012', 'cinema/the-darjeeling-limited-2007'],
      explanations: [
        'Three former child geniuses reconvene under one New York roof.',
        'Sweatbands, fur coats, and red tracksuits become armour.',
        'Confessions unfold softly inside an indoor camping tent.'
      ]
    },
    {
      id: 'cinema/the-shape-of-water-2017',
      aliases: ['Shape of Water'],
      difficulty: 'classic',
      clues: [w('Mute'), w('Eggs'), p('bathtub', 'Flooded apartment bathroom')],
      distractors: ['2020-2026/nightmare-alley-2021', 'cinema/edward-scissorhands-1990', 'cinema/amelie-2001'],
      explanations: [
        'Sign language and old movie musicals brighten night-shift cleaning.',
        'Boiled eggs and vinyl records win trust beside a lab tank.',
        'Cold-War Baltimore rain overflows into fairy-tale romance.'
      ]
    },
    {
      id: 'cinema/the-witch-2015',
      aliases: ['The VVitch', 'VVitch'],
      difficulty: 'challenge',
      clues: [w('Banishment'), p('apple', 'Coughing poisoned apple'), w('Phillip')],
      distractors: ['cinema/the-lighthouse-2019', 'cinema/hereditary-2018', 'cinema/nosferatu-2024'],
      explanations: [
        'Puritan settlers build alone beside a dark New England wood.',
        'Blighted corn turns pious suspicion inward on eldest daughter Thomasin.',
        'A black billy goat whispers an invitation to live deliciously.'
      ]
    },
    {
      id: 'cinema/titanic-1997',
      aliases: ['Titanic'],
      difficulty: 'classic',
      clues: [w('Sketchbook'), w('Prow'), p('watch', 'Grand staircase clock')],
      distractors: ['cinema/avatar-2009', 'cinema/casablanca-1942', '2010-2019/anna-karenina-2012'],
      explanations: [
        'Charcoal drawings bridge third-class energy and gilded cages.',
        'Outstretched arms meet Atlantic wind at sunset.',
        'Two-twenty A.M. freezes class and memory beneath icy stars.'
      ]
    },
    {
      id: 'cinema/toy-story-1995',
      aliases: ['Toy Story'],
      difficulty: 'classic',
      clues: [w('Birthday'), w('Claw'), w('Moving')],
      distractors: ['cinema/up-2009', 'cinema/finding-nemo-2003', 'cinema/monsters-inc-2001'],
      explanations: [
        'Plastic spacemen challenge pull-string cowboy seniority.',
        'Three-eyed aliens revere a glowing arcade crane.',
        'Falling with style reunites rivals before the moving van departs.'
      ]
    },
    {
      id: 'cinema/trainspotting-1996',
      aliases: ['Trainspotting'],
      difficulty: 'challenge',
      clues: [w('Edinburgh'), w('Sheets'), w('Choose')],
      distractors: ['cinema/a-clockwork-orange-1971', 'cinema/fight-club-1999', 'cinema/28-days-later-2002'],
      explanations: [
        'Sprinting down Princes Street to pulsing percussion.',
        'Locked bedroom withdrawal warps ceilings and walls.',
        'An iconic opening litany mocks conventional ambition.'
      ]
    }
  ];

  // Add tent pictogram referenced by Royal Tenenbaums
  PICTOGRAMS.tent = '<path d="M8 36L24 11l16 25H8Z"/><path d="M24 11v25M18 36l6-11 6 11"/>';

  const API = {PICTOGRAMS, ENTRIES};
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  globalThis.ArchiveFragmentsBank = API;
})();
