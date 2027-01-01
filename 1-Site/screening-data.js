/* The screening room reads the same curated source as the awards and film files.
   It never changes the editorial ballot or makes external requests for artwork. */
(() => {
  'use strict';
  const negativeAwards = new Set(['worst-picture', 'most-overrated-movie']);
  const actingAwards = new Set(['best-actor', 'best-actress', 'best-supporting-actor', 'best-supporting-actress', 'best-breakthrough-performance']);
  const memoryTypes = ['dialogue', 'music', 'scenes', 'details', 'pair'];
  const challengeBank = typeof module !== 'undefined' && module.exports
    ? require('./screening-challenge-bank.js') : globalThis.ArchiveScreeningChallenge;
  const gameBank = typeof module !== 'undefined' && module.exports
    ? require('./screening-games-bank.js') : globalThis.ArchiveScreeningGamesBank;
  const fragmentsBank = typeof module !== 'undefined' && module.exports
    ? require('./screening-fragments-bank.js') : globalThis.ArchiveFragmentsBank;
  const expansionBank = typeof module !== 'undefined' && module.exports
    ? require('./screening-expansion-bank.js') : globalThis.ArchiveExpansionBank;
  let defaultPaletteLibrary = globalThis.ArchivePaletteLibrary || null;
  if (!defaultPaletteLibrary && typeof module !== 'undefined' && module.exports) {
    try { defaultPaletteLibrary = require('./content/palette-library.json'); } catch {}
  }
  let defaultExpansionPool = globalThis.ArchiveExpansionPool || null;
  if (!defaultExpansionPool && typeof module !== 'undefined' && module.exports) {
    try { defaultExpansionPool = require('./content/expansion-pool.json'); } catch {}
  }
  const paletteScopes = [
    ['all', 'All cinema'],
    ['archive', 'In the archive'],
    ['osa', 'OSA'],
    ['2020s', '2020s'],
    ['2010s', '2010s'],
    ['classics', 'Classics'],
    ['animation', 'Animation']
  ];
  const fragmentScopes = paletteScopes;
  const sourceFilters = [
    ['all', 'Combined'],
    ['archive', 'Archive Only'],
    ['watched', 'Watched Library']
  ];
  const thematicCollections = [
    ['all', 'All Cinema'],
    ['osa', 'OSA'],
    ['world', 'World Cinema'],
    ['auteurs', 'The Auteurs'],
    ['love', 'Love & Longing'],
    ['psychological', 'Psychological Cinema'],
    ['modern', 'Modern Classics'],
    ['2020s', 'The 2020s'],
    ['2010s', 'The 2010s'],
    ['2000s', 'The 2000s'],
    ['classics', 'Classics (<2000)'],
    ['animation', 'Animation']
  ];
  const fragmentFormatFilters = [
    ['all', 'All Clues'],
    ['emoji', 'Emoji Only'],
    ['visual', 'Visual Only'],
    ['mixed', 'Mixed'],
    ['word', 'Words']
  ];
  const castTierFilters = [
    ['all', 'All Ensembles'],
    ['leading', 'Leading Cast'],
    ['mixed', 'Mixed Difficulty'],
    ['supporting', 'Supporting Cast']
  ];
  const ratingGapFilters = [
    ['all', 'All Comparisons'],
    ['razor', 'Razor Close (≤0.15★)'],
    ['close', 'Close (≤0.25★)'],
    ['wide', 'Surprise Gaps (>0.25★)']
  ];
  const rankingCategoryFilters = [
    ['all', 'All Sets'],
    ['directors', 'Directors'],
    ['decades', 'Decades'],
    ['genres', 'Genres'],
    ['themes', 'Themes'],
    ['world', 'World Cinema']
  ];
  const sacrificeCategoryFilters = [
    ['all', 'All Dilemmas'],
    ['directors', 'Directors'],
    ['genres', 'Genres'],
    ['themes', 'Themes'],
    ['trilogies', 'Trilogies & Eras']
  ];
  const themedNights = [
    ['all', 'All Cinema', 'Every film across archive & watched library', {source: 'all', collection: 'all'}],
    ['osa', 'OSA', 'Curated selection from the OSA watched list', {source: 'all', collection: 'osa'}],
    ['auteurs', 'The Auteurs', 'Nolan, Villeneuve, PTA, Fincher, Scorsese & Kubrick', {source: 'all', collection: 'auteurs'}],
    ['psychological', 'Psychological Cinema', 'Obsession, identity, paranoia & dark thrillers', {source: 'all', collection: 'psychological'}],
    ['world', 'World Cinema', 'International masters across Europe & Asia', {source: 'all', collection: 'world'}],
    ['love', 'Love & Longing', 'Yearning, heartbreak & romantic classics', {source: 'all', collection: 'love'}],
    ['modern', 'Modern Classics', 'Landmark 21st-century cinema', {source: 'all', collection: 'modern'}],
    ['2010s', 'The 2010s', 'A defining decade of modern film', {source: 'all', collection: '2010s'}],
    ['2000s', 'The 2000s', 'Turn-of-the-century essentials', {source: 'all', collection: '2000s'}],
    ['archive', 'Archive Only', 'Strictly films honoured in The T.S. Archive', {source: 'archive', collection: 'all'}]
  ];
  const AUTEUR_DIRECTORS = new Set([
    'christopher nolan','denis villeneuve','paul thomas anderson','martin scorsese','david fincher',
    'damien chazelle','stanley kubrick','wong kar-wai','wong kar wai','park chan-wook','bong joon ho',
    'quentin tarantino','wes anderson','joachim trier','krzysztof kieslowski','david lynch',
    'andrei tarkovsky','hayao miyazaki','satoshi kon','jean-pierre melville','celine sciamma',
    'greta gerwig','yorgos lanthimos','barry jenkins','joel coen','ethan coen','steven spielberg',
    'darren aronofsky','spike jonze','richard linklater','robert eggers','ari aster','sean baker',
    'francis ford coppola','ridley scott','akira kurosawa','ingmar bergman','federico fellini',
    'michael haneke','asghar farhadi','edward yang','wim wenders','lee chang-dong','hirokazu kore-eda',
    'ryusuke hamaguchi','thomas vinterberg','justine triet','jonathan glazer','milos forman',
    'alfonso cuaron','alejandro gonzalez inarritu','todd field','brady corbet','charlotte wells','celine song'
  ]);
  const WORLD_CINEMA_TITLES = new Set([
    'parasite','oldboy','memories of murder','burning','decision to leave','in the mood for love',
    'chungking express','fallen angels','the worst person in the world','oslo august 31st',
    'sentimental value','another round','the hunt','a separation','anatomy of a fall',
    'portrait of a lady on fire','three colours blue','three colours white','three colours red',
    'a short film about love','le samourai','le cercle rouge','army of shadows','cold war',
    'la haine','the piano teacher','amelie','cinema paradiso','la dolce vita','8 1 2','spirited away',
    'your name','millennium actress','perfect blue','grave of the fireflies','howls moving castle',
    'princess mononoke','the boy and the heron','solaris','stalker','come and see',
    'all quiet on the western front','godzilla minus one','the zone of interest','drive my car',
    'incendies','city of god','pans labyrinth','roma','purple noon','paris texas','seven samurai',
    'rashomon','ikiru','persona','bicycle thieves','the 400 blows','breathless','the lives of others',
    'the handmaiden','shoplifters','monster','past lives','close','akira','paprika','ghost in the shell',
    'my neighbor totoro','the wind rises','porco rosso','kikis delivery service','whisper of the heart',
    'the tale of the princess kaguya','life is beautiful','crouching tiger hidden dragon','yi yi'
  ]);
  const LOVE_LONGING_TITLES = new Set([
    'la la land','her','past lives','in the mood for love','chungking express',
    'eternal sunshine of the spotless mind','before sunrise','before sunset','before midnight',
    'portrait of a lady on fire','call me by your name','phantom thread','atonement',
    'pride and prejudice','little women','the worst person in the world','lost in translation',
    '500 days of summer','about time','marriage story','cold war','punch drunk love',
    'blue valentine','carol','brokeback mountain','aftersun','titanic','the notebook',
    'challengers','anora','amelie','your name','a short film about love','three colours red',
    'three colours white','the souvenir','anna karenina','moonlight','millennium actress',
    'paris texas','the shape of water','silver linings playbook','brief encounter','casablanca',
    'roman holiday','the apartment','wall e','up','sing street','once','the perks of being a wallflower',
    'good will hunting','dead poets society'
  ]);
  const PSYCHOLOGICAL_TITLES = new Set([
    'black swan','whiplash','shutter island','memento','fight club','se7en','zodiac','gone girl',
    'mulholland drive','lost highway','eyes wide shut','the shining','taxi driver','american psycho',
    'nightcrawler','prisoners','enemy','inception','the prestige','the lighthouse','perfect blue',
    'oldboy','burning','the master','there will be blood','tar','the piano teacher',
    'nocturnal animals','the talented mr ripley','joker','anatomy of a fall','parasite',
    'the power of the dog','uncut gems','good time','oslo august 31st','the truman show',
    'donnie darko','requiem for a dream','birdman','drive','the silence of the lambs','vertigo',
    'a clockwork orange','2001 a space odyssey','solaris','stalker','the usual suspects','insomnia',
    'american beauty','the novice','the banshees of inisherin','get out','hereditary','midsommar',
    'the menu','ex machina','annihilation','poor things','bugonia','blade runner 2049','blade runner',
    'tenet','oppenheimer','a beautiful mind','psycho','rear window','chinatown','blue velvet',
    'full metal jacket','apocalypse now','the machinist'
  ]);
  const OSA_FILMS = new Map([
    ['(500) Days of Summer', 2009], ['Fast & Furious', 2009], ['The Dark Knight Rises', 2012],
    ['Deadpool & Wolverine', 2024], ['Fair Play', 2023], ['Dune', 2021], ['Dune: Part One', 2021],
    ['Before Sunrise', 1995], ['My Sassy Girl', 2001], ['Joker', 2019], ['Home Alone', 1990],
    ['Squid Game', 2021], ['Dune: Part Two', 2024], ['12.12: The Day', 2023], ['Absolution', 2024],
    ['Gone Baby Gone', 2007], ['The Hunt', 2012], ['The Substance', 2024], ['Bicycle Thieves', 1948],
    ['Fury', 2014], ['A Quiet Place Part II', 2020], ['A Quiet Place', 2018], ['A Quiet Place: Day One', 2024],
    ['Dunkirk', 2017], ['Memories of Murder', 2003], ['Léon: The Professional', 1994], ['Léon', 1994],
    ['Tenet', 2020], ['Titanic', 1997], ['The Killer', 2023], ['Civil War', 2024], ['11.22.63', 2016],
    ['Cruella', 2021], ['Who Am I', 2014], ['Atonement', 2007], ['Ford v Ferrari', 2019],
    ['Gone Girl', 2014], ['Batman Begins', 2005], ['1917', 2019], ['Oppenheimer', 2023],
    ['The Prestige', 2006], ['The Departed', 2006], ['Back to the Future Part II', 1989],
    ['Back to the Future Part III', 1990], ['Back to the Future', 1985], ['Interstellar', 2014],
    ['Inception', 2010], ['The Godfather Part II', 1974], ['The Dark Knight', 2008],
    ['The Godfather', 1972], ['Messi', 2014], ['Eternal Sunshine of the Spotless Mind', 2004],
    ['Never Let Me Go', 2010], ['One Day', 2011], ['The English Patient', 1996],
    ['Saving Private Ryan', 1998], ['Se7en', 1995], ['Seven', 1995], ['The Sparrow', 2022],
    ['The Batman', 2022], ['Unbreakable', 2000], ['Shutter Island', 2010], ['The Notebook', 2004],
    ['Hamnet', 2025], ['The Sixth Sense', 1999], ['The King', 2019], ['Gattaca', 1997],
    ['Marty Supreme', 2025], ['Train Dreams', 2025], ['Zodiac', 2007], ['Sentimental Value', 2025],
    ['F1', 2025], ['F1: The Movie', 2025], ['The Color of Money', 1986], ['Arrival', 2016],
    ['Backrooms', 2026], ['No Other Choice', 2025], ['The Odyssey', 2026], ['Memento', 2000],
    ['Obsession', 2025], ['Nightshift', 2020], ["I Don't Care if the World Collapses", 2024],
    ['Catsaros', 2025], ['Uncut Gems', 2019], ['Parasite', 2019], ['About Time', 2013],
    ['Primetime', 2026], ['Decision to Leave', 2022], ['Possible Love', 2026],
    ['Nostalgia', 1983], ['Nostalghia', 1983], ['Rush', 2013], ['Whiplash', 2014], ['La La Land', 2016]
  ].map(([title, year]) => [normalizeFilmTitle(title), year]));
  const cinemaNightModes = [
    ['fragments', 'Fragments', 'Three clues, one film'],
    ['frame', 'Guess the Frame', 'Single film still'],
    ['palette', 'Color Palette', 'Chromatic timeline'],
    ['cast', 'Guess the Cast', 'Three faces, one film'],
    ['badly', 'Badly Explained', 'Terrible plot summaries'],
    ['review', 'Guess the Review', 'One review, which film'],
    ['higher', 'Higher or Lower', 'Letterboxd ratings duel'],
    ['memory', 'Cinema Memory', 'Dialogue, music & scenes'],
    ['signature', 'Visual Signature', 'Eye behind the camera'],
    ['winner', 'Guess the Winner', 'Archive award selections']
  ];
  const dailyMixEligibleModes = [
    ['frame', 'Guess the Frame'],
    ['palette', 'Color Palette'],
    ['fragments', 'Fragments'],
    ['cast', 'Guess the Cast'],
    ['badly', 'Badly Explained'],
    ['review', 'Guess the Review'],
    ['higher', 'Higher or Lower'],
    ['memory', 'Cinema Memory'],
    ['signature', 'Visual Signature'],
    ['winner', 'Guess the Winner']
  ];
  // Additional scene-specific stills already in the curated galleries.
  // These are explicit, not guessed from a film's generic background.
  const sceneArtwork = new Map([
    ['2010-2019/best-scene/anna-karenina-2012', 'assets/films/anna-karenina-production-design-curator.webp'],
    ['2010-2019/best-scene/oslo-august-31st', 'assets/gallery/2010-2019/oslo-august-31st/4b1df909d940.webp'],
    ['2010-2019/best-scene/little-women-2019', 'assets/gallery/2010-2019/little-women-2019/a4ccfd3b4261.webp'],
    ['2020-2026/best-opening-sequence/babylon-2022', 'assets/films/babylon-2022-wide.webp']
  ]);
  // These are editorially selected conversations between films, not randomly
  // generated pairings. The second value identifies a real still in the gallery.
  const journeyDefinitions = [
    {id:'obsession', title:'The price of obsession', description:'When devotion to art starts to cost more than the art itself.', entries:[
      ['whiplash-2014','whiplash-2014-best-film-editing-hd.webp'], ['phantom-thread','phantom-thread-best-actor-curator.webp'], ['the-novice','the-novice-film-file.webp'], ['tar-2022','tar-2022-best-picture.webp'], ['the-brutalist','the-brutalist-best-actor-cinematic-r2.webp']
    ]},
    {id:'silence', title:'The art of silence', description:'The moments where what remains unsaid carries the weight.', entries:[
      ['oslo-august-31st','4b1df909d940.webp'], ['aftersun','aftersun-film-file.webp'], ['manchester-by-the-sea','manchester-by-the-sea-wide.webp'], ['the-souvenir','the-souvenir-most-underrated-movie-hd.webp'], ['the-banshees-of-inisherin','the-banshees-of-inisherin-wide.webp']
    ]},
    {id:'music-memory', title:'Music & memory', description:'Songs, performances and the lives that music brings back.', entries:[
      ['inside-llewyn-davis','inside-llewyn-davis-music-as-memory.webp'], ['la-la-land','la-la-land-best-original-score-2010s.webp'], ['tick-tick-boom-2021','tick-tick-boom-2021-film-file.webp'], ['a-complete-unknown','a-complete-unknown-film-file.webp'], ['tar-2022','tar-2022-alt-04.webp']
    ]},
    {id:'unlived-lives', title:'Lives we might have lived', description:'Chance encounters, impossible romances and the roads not taken.', entries:[
      ['before-midnight','before-midnight-best-line-of-dialogue-cinematic-r2.webp'], ['past-lives','past-lives-film-file.webp'], ['the-worst-person-in-the-world','the-worst-person-in-the-world-wide.webp'], ['la-la-land','la-la-land-lives-we-might-have-lived-curator.webp'], ['her','her-the-cruellest-month-award-hd.webp']
    ]},
    {id:'other-worlds', title:'Light between worlds', description:'Cinema at its most immense, intimate and otherworldly.', entries:[
      ['arrival-2016','0e172ca0f41e.webp'], ['interstellar','f26b16f38f8a.webp'], ['blade-runner-2049','blade-runner-2049-best-cinematography.webp'], ['dune-part-two','dune-part-two-sardaukar.webp'], ['the-tree-of-life-2011','the-tree-of-life-2011-wide.webp']
    ]},
    {id:'worlds-by-design', title:'Worlds by design', description:'Architecture, costume and composition as a language of their own.', entries:[
      ['anna-karenina-2012','anna-karenina-production-design-curator.webp'], ['the-grand-budapest-hotel','the-grand-budapest-hotel-wide.webp'], ['asteroid-city','asteroid-city-film-file.webp'], ['poor-things-2023','poor-things-2023-film-file.webp'], ['the-brutalist','the-brutalist-the-tattoo-line-award-cinematic-r2.webp']
    ]}
  ];
  const matchupDefinitions = [
    ['artistic-obsession','The price of obsession','Which captures the cost of artistic obsession?', ['whiplash-2014','whiplash-decade-cover.webp'], ['tar-2022','tar-2022-lydia-conducting.webp']],
    ['roads-not-taken','Unlived lives','Which stays with you more as a story of the life not taken?', ['la-la-land','la-la-land-lives-we-might-have-lived-curator.webp'], ['the-worst-person-in-the-world','the-worst-person-in-the-world-wide.webp']],
    ['time-puzzle','Time & structure','Which makes time itself more compelling?', ['inception','inception-best-opening-sequence-hd.webp'], ['tenet','tenet-curator-editing.webp']],
    ['love-and-time','Love & time','Which finds more emotion in the passage of time?', ['arrival-2016','f175e61dd888.webp'], ['interstellar','interstellar-director-of-the-decade-2010s.webp']],
    ['visual-scale','Visual scale','Which creates the more unforgettable cinematic world?', ['blade-runner-2049','blade-runner-2049-ceremony-cinematography.webp'], ['dune-part-two','dune-part-two-sardaukar.webp']],
    ['artist-and-work','The artist & the work','Which explores the price of a singular creative vision more deeply?', ['phantom-thread','phantom-thread-best-actor-curator.webp'], ['the-brutalist','the-brutalist-best-actor-cinematic-r2.webp']],
    ['grief','Memory & grief','Which captures grief in the quieter, more lasting way?', ['manchester-by-the-sea','manchester-by-the-sea-wide.webp'], ['aftersun','aftersun-film-file.webp']],
    ['intimacy','Love & intimacy','Which feels more honest about the passing of love and time?', ['before-midnight','before-midnight-best-line-of-dialogue-cinematic-r2.webp'], ['past-lives','past-lives-film-file.webp']],
    ['musician','A life in music','Which film captures the changing life of a musician more vividly?', ['inside-llewyn-davis','inside-llewyn-davis-wide.webp'], ['a-complete-unknown','a-complete-unknown-film-file.webp']],
    ['period','Period detail','Which draws you further into its period through design?', ['anna-karenina-2012','anna-karenina-production-design-curator.webp'], ['the-count-of-monte-cristo-2024','the-count-of-monte-cristo-2024-costume.webp']],
    ['wes','Worlds by design','Which of these visual worlds would you rather revisit?', ['the-grand-budapest-hotel','the-grand-budapest-hotel-wide.webp'], ['asteroid-city','asteroid-city-film-file.webp']],
    ['desire','Desire & mystery','Which Park Chan-wook film lingers more in your memory?', ['the-handmaiden','the-handmaiden-wide.webp'], ['decision-to-leave','decision-to-leave-seo-rae.webp']],
    ['gotham','A city in shadow','Which vision of Gotham feels more cinematic to you?', ['the-dark-knight-rises','the-dark-knight-rises-wide.webp'], ['the-batman','the-batman-wide.webp']],
    ['immersive','Cinematic immersion','Which places you more fully inside the experience?', ['dunkirk-2017','22aec826112d.webp'], ['1917','eaf64409575d.webp']],
    ['competition','Driven to win','Which expresses the tension between ambition and competition?', ['the-novice','the-novice-film-file.webp'], ['challengers','challengers-film-file.webp']],
    ['uncertainty','The unknown','Which uses ambiguity more powerfully?', ['burning-2018','burning-2018-best-adapted-screenplay-hd.webp'], ['anatomy-of-a-fall','anatomy-of-a-fall-wide.webp']]
  ];
  // An editorial reading of film preferences, not a personality diagnosis.
  // Every pairing contrasts two different cinematic instincts. The labels
  // below describe how a choice was interpreted, never a right/wrong answer.
  const tasteDimensions = {
    rhythm: {label:'Rhythm & intensity', title:'The pulse seeker', description:'You respond to momentum: the tension of a cut, a performance pushed to its limits and a story that never loses its rhythm.', short:'Momentum, precision and mounting pressure.', tags:{Obsession:2,Unease:1,Music:1}, awards:['best-film-editing','best-opening-sequence','the-price-of-obsession','the-price-of-perfection']},
    intimacy: {label:'Intimacy & emotion', title:'The intimate observer', description:'You are drawn to the quiet truth between people: incomplete conversations, complicated relationships and the emotion carried in small details.', short:'Human contradictions and the things left unsaid.', tags:{Intimacy:3,Longing:2,Melancholy:1}, awards:['best-line-of-dialogue','lives-we-might-have-lived','the-silent-ending-award','best-actor','best-actress']},
    atmosphere: {label:'Atmosphere & mystery', title:'The atmosphere seeker', description:'You gravitate toward films that linger beyond their plot: an uneasy silence, a nocturnal world and the productive space of ambiguity.', short:'Immersive moods, silence and ambiguity.', tags:{Atmosphere:3,Nocturnal:3,Unease:2,Dreamlike:2}, awards:['best-atmosphere','best-cinematography','the-hollow-men-award','the-silent-ending-award']},
    craft: {label:'Visual craft & worlds', title:'The visual architect', description:'Cinema speaks to you through the frame itself: carefully constructed spaces, expressive colour and light, and the detail that makes an imagined world feel real.', short:'Composition, design and unforgettable worlds.', tags:{Visuals:3,Wonder:2,Dreamlike:1}, awards:['best-production-design','best-costume-design','best-visual-effects','best-cinematography']},
    memory: {label:'Memory & longing', title:'The collector of memories', description:'You tend to return to the films that turn time, music and fleeting possibilities into feelings that stay long after the final frame.', short:'Nostalgia, music and lives we might have lived.', tags:{Nostalgia:3,Music:3,Longing:2,Melancholy:1}, awards:['best-original-score','best-score-cue','best-song-in-a-film','music-as-power-memory','music-as-memory','animation-memory-longing','lives-we-might-have-lived']},
    structure: {label:'Structure & complexity', title:'The pattern seeker', description:'You enjoy a film that asks you to look twice: layered perspectives, narrative puzzles and ideas that invite you to piece together their meaning.', short:'Layered stories and the pleasure of interpretation.', tags:{Unease:2,Obsession:1,Dreamlike:1,'Dark comedy':1}, awards:['best-original-screenplay','best-non-original-screenplay','best-adapted-screenplay','best-film-editing','best-opening-sequence']}
  };
  const tasteReadings = {
    'artistic-obsession': [['rhythm','craft','Artistic pressure expressed through tempo, precision and escalating intensity.'],['atmosphere','structure','Power and obsession filtered through restraint, uncertainty and moral complexity.']],
    'roads-not-taken': [['memory','craft','Romance remembered through music, colour and the bittersweet possibility of another life.'],['intimacy','memory','An honest, imperfect portrait of relationships and the lives we imagine.']],
    'time-puzzle': [['structure','craft','A layered dream architecture that rewards following the shape of the story.'],['rhythm','structure','A puzzle experienced through pace, movement and the urgency of action.']],
    'love-and-time': [['intimacy','structure','An emotional story whose unusual structure gives loss and connection new meaning.'],['memory','craft','A sweeping cinematic scale made personal by distance, time and longing.']],
    'visual-scale': [['atmosphere','craft','A world whose light, silence and atmosphere invite you to inhabit it.'],['craft','rhythm','A monumental visual language shaped by scale, movement and texture.']],
    'artist-and-work': [['intimacy','craft','The private, intricate relationship behind the work of an exacting artist.'],['craft','structure','Creative ambition understood through architecture, time and the shape of a life.']],
    'grief': [['intimacy','atmosphere','Grief approached through everyday gestures and the weight of what remains unsaid.'],['memory','intimacy','Memory and fragmented tenderness as ways of understanding a person.']],
    'intimacy': [['intimacy','structure','The complications of love made visible through conversation and shared history.'],['memory','intimacy','An encounter shaped by time, distance and the possibility of other lives.']],
    'musician': [['atmosphere','memory','The melancholy atmosphere of a musician caught between art and ordinary life.'],['memory','rhythm','A life refracted through songs, performance and the momentum of artistic change.']],
    'period': [['craft','structure','A theatrical visual world in which costume, space and form tell the story.'],['rhythm','craft','The forward momentum of a grand adventure, enriched by its period detail.']],
    'wes': [['craft','memory','A meticulously constructed world with a nostalgic sense of place.'],['structure','craft','A playful, layered world where the construction of the story becomes part of its meaning.']],
    'desire': [['structure','craft','The pleasure of shifted perspectives, intricate design and narrative revelation.'],['atmosphere','intimacy','Desire and mystery expressed through atmosphere, restraint and emotional distance.']],
    'gotham': [['rhythm','structure','A sense of scale, urgency and the momentum of an unfolding conflict.'],['atmosphere','craft','A rain-dark visual world shaped by mood, shadow and an unhurried mystery.']],
    'immersive': [['structure','rhythm','Immersion built through intersecting patterns of time, tension and pacing.'],['rhythm','craft','Continuous movement and visual choreography that place you inside the experience.']],
    'competition': [['atmosphere','rhythm','Obsession expressed through vulnerability, unease and the pressure of competition.'],['rhythm','intimacy','Competitive rhythm intertwined with desire and relationships.']],
    'uncertainty': [['atmosphere','structure','A lingering uncertainty sustained by atmosphere and the unanswered question.'],['structure','intimacy','A layered reconstruction of events that leaves room for competing human truths.']]
  };
  const tasteRecommendations = {
    rhythm: {
      'uncut-gems':'A breathless accumulation of pressure and split-second decisions.',
      'the-social-network':'Conversation, music and editing turned into a relentless cinematic rhythm.',
      'black-swan':'The rhythm of performance gives artistic perfection an increasingly unsettling intensity.',
      'oppenheimer-2023':'A sweeping story shaped by an insistent rhythm of images, sound and memory.',
      'steve-jobs':'A rare film that turns the energy of a conversation into the momentum of an entire scene.'
    },
    intimacy: {
      'certified-copy':'A conversation whose emotional meaning shifts as the relationship between its characters changes.',
      'drive-my-car':'Patient conversations and small gestures that open up entire inner lives.',
      'her':'Intimacy, loneliness and connection expressed through unusually tender human detail.',
      'moonlight-2016':'The quiet emotional force of encounters across a life.',
      'if-beale-street-could-talk':'A romance carried by faces, gestures and the depth of a shared history.'
    },
    atmosphere: {
      'drive-2011':'A city at night whose silence, light and sound tell as much as its dialogue.',
      'the-beast-2023':'An atmosphere of unease and longing that stretches across different lives and worlds.',
      'oslo-august-31st':'A quiet day whose ordinary places and silences carry extraordinary emotional weight.',
      'la-chimera':'A dreamlike world in which the boundary between the present and what has been lost keeps shifting.',
      'the-power-of-the-dog':'A landscape and a series of restrained encounters charged with unspoken tension.'
    },
    craft: {
      'poor-things-2023':'An invented world in which architecture, costume and colour are inseparable from the story.',
      'the-tree-of-life-2011':'Visual composition and natural light used to connect the intimate with the immense.',
      'nightmare-alley-2021':'A carefully designed world of shadows, surfaces and period texture.',
      'the-beast-2023':'Distinct visual worlds that make shifts in time and feeling tangible.',
      'dune-2021':'A visual language of scale, texture and spatial composition.'
    },
    memory: {
      'the-souvenir':'A fragile reconstruction of memory, art and the relationship between them.',
      'your-name':'Longing and memory woven into the possibilities of time.',
      'sentimental-value-2025':'An exploration of personal history and the memories we carry into creative work.',
      'first-man':'Where music, vast distance and private loss meet.',
      'midnight-in-paris':'A wistful encounter with nostalgia and the worlds we imagine living in.'
    },
    structure: {
      'gone-girl':'A story that continually reshapes your interpretation through perspective and revelation.',
      'shutter-island':'A puzzle whose details invite a second reading of the entire experience.',
      'certified-copy':'An elegantly constructed ambiguity that makes the nature of its central relationship a question.',
      'the-social-network':'Interlocking perspectives and conversations give a familiar story its layered form.',
      'the-beast-2023':'A layered narrative that invites connections between apparently separate times and identities.'
    }
  };
  const normal = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  const filmKey = (edition, slug) => `${edition}/${slug}`;
  const hash = value => {
    let number = 2166136261;
    for (const char of String(value)) number = Math.imul(number ^ char.codePointAt(0), 16777619);
    return number >>> 0;
  };
  const shuffle = (items, random = Math.random) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const unique = (items, key = value => value) => {
    const seen = new Set();
    return items.filter(item => {
      const id = key(item);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  };
  const ranked = (items, salt) => [...items].sort((a, b) => hash(salt + a.key) - hash(salt + b.key) || a.key.localeCompare(b.key));

  function verifiedFrame(item, sizes) {
    const size = sizes?.[item.path];
    if (!item.path || !/^assets\/(?:gallery|films)\//.test(item.path) || !Array.isArray(size)) return null;
    const [width, height] = size;
    // Keep the composition, including narrower films. Do not upscale tiny stills.
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1200 || height < 450 || width / height < 1.18 || width / height > 3.1) return null;
    const description = `${item.label ?? ''} ${item.context ?? ''}`;
    if (/\b(?:poster|title card|title shot|behind the scenes|on set|cast portrait|credits|end credits|spoiler)\b/i.test(description)) return null;
    return {path: item.path, width, height, source: item.source || '', label: item.label || ''};
  }

  function makeArchive(models, paletteLibrary = defaultPaletteLibrary, expansionPool = defaultExpansionPool) {
    const films = new Map(), awards = new Map(), ballotEditions = new Map(), memory = [];
    for (const model of models) {
      const id = model.edition.id;
      const sizes = {...model.data.media?.sizes, ...model.media?.sizes};
      const discoveryTags = [...(model.data.discovery?.moods ?? []), ...(model.data.discovery?.topics ?? [])];
      for (const [slug, details] of Object.entries(model.data.films ?? {})) {
        const key = filmKey(id, slug);
        const art = model.data.media?.films?.[slug] ?? {};
        const gallery = model.data.galleries?.[slug] ?? [];
        const frames = unique(gallery.map(item => verifiedFrame(item, sizes)).filter(Boolean), frame => frame.path);
        films.set(key, {
          key, slug, editionId: id, period: model.edition.period, title: details.title,
          year: details.year, poster: art.poster || '', frames, wins: [], mentions: [], tags: discoveryTags.filter(topic => topic.films.includes(slug)).map(topic => topic.label),
          href: `awards.html?edition=${encodeURIComponent(id)}&film=${encodeURIComponent(slug)}`
        });
      }
      const editionAwards = (model.awards ?? model.data.chapters.flatMap(chapter => chapter.awards.map(award => ({...award, chapter}))));
      const ballotAwards = [];
      for (const award of editionAwards) {
        const awardKey = `${id}/${award.id}`;
        const href = `awards.html?edition=${encodeURIComponent(id)}&award=${encodeURIComponent(award.id)}`;
        const metadata = {key: awardKey, id: award.id, name: award.name, chapter: award.chapter?.name || '', href};
        awards.set(awardKey, metadata);
        const entries = [award.winner, ...(award.nominees ?? [])].filter(Boolean);
        for (const [index, entry] of entries.entries()) {
          for (const slug of entry.films ?? []) {
            const film = films.get(filmKey(id, slug));
            if (!film) continue;
            if (index > 0) film.mentions.push(metadata);
            else if (!negativeAwards.has(award.id)) film.wins.push(metadata);
          }
        }
        // A visitor can select any actual entry; the curator's pick is not
        // identified until the visitor opens the comparison. Single-entry awards
        // have no alternate choice and are therefore omitted.
        if (entries.length > 1) {
          const candidates = unique(entries.map(entry => ballotCandidate(entry, award, id, films)), candidate => candidate.key);
          if (candidates.length > 1) ballotAwards.push({...metadata, candidates: ranked(candidates, awardKey + '|'), archiveKey: candidates[0].key});
        }
        const group = unique(entries.flatMap(entry => (entry.films ?? []).map(slug => filmKey(id, slug))).filter(key => films.has(key)));
        for (const entry of entries) {
          if (entry.films?.length !== 1) continue;
          const slug = entry.films[0];
          const film = films.get(filmKey(id, slug));
          const clue = entry.detail?.trim();
          if (!film || !clue) continue;
          const context = {film, award: metadata, preferred: group, correct: {key:film.key, label:film.title}, answerKind: 'film'};
          const listening = (award.listen ?? []).find(item => item.film === slug && /^https:\/\/music\.apple\.com\//.test(item.url));
          if (/^(best-line-of-dialogue|the-tattoo-line-award)$/.test(award.id)) {
            memory.push({...context, key:`dialogue/${film.key}/${normal(clue)}`, subtype:'dialogue', marker:'Dialogue', prompt:'Which film is this line from?', clue, quote:true});
          } else if (/^(best-original-score|best-original-score-of-the-decade)$/.test(award.id)) {
            memory.push({...context, key:`music/score/${film.key}`, subtype:'music', marker:'Original score', prompt:'Who composed the original score?', clue:film.title, subclue:String(film.year || ''), answerKind:'composer', correct:{key:normal(clue), label:clue}, listening});
          } else if (/^(best-score-cue|best-song-in-a-film)$/.test(award.id)) {
            const track = clue.match(/^[“"](.+?)[”"](?:\s+·\s+(.+))?$/u);
            if (track) memory.push({...context, key:`music/cue/${film.key}/${normal(track[1])}`, subtype:'music', marker:award.id === 'best-score-cue' ? 'Score cue' : 'Film song', prompt:'Which film features this piece?', clue:`“${track[1]}”`, subclue:award.id === 'best-score-cue' ? track[2] || '' : '', quote:true, listening});
          } else if (/^(best-scene|best-opening-sequence)$/.test(award.id)) {
            // Only show an image if the award's still is specifically identified
            // for this film. A general backdrop is not evidence of this scene.
            const curated = sceneArtwork.get(`${id}/${award.id}/${slug}`);
            const exact = (model.data.stills?.[slug] ?? []).find(item => item.award === award.id)
              ?? (model.data.galleries?.[slug] ?? []).find(item => item.path === curated);
            const frame = exact && verifiedFrame(exact, sizes);
            memory.push({...context, key:`scenes/${award.id}/${film.key}`, subtype:'scenes', marker:award.id === 'best-scene' ? 'Scene' : 'Opening sequence', prompt:'Which film features this moment?', clue, frame:frame || null});
          }
        }
      }
      ballotEditions.set(id, {id, period:model.edition.period, title:model.edition.title, awards:ballotAwards});
    }
    const filmList = [...films.values()];
    const authoredArchive = {films};
    for (const [editionId, rows] of Object.entries(challengeBank?.quotes ?? {})) {
      for (const [slug, quote, alternatives] of rows) {
        const film = films.get(filmKey(editionId, slug));
        const challengeDistractors = film && challengeFilmOptions(authoredArchive,film,alternatives);
        if (!challengeDistractors) continue;
        memory.push({film,key:`dialogue/${film.key}/${normal(quote)}`,subtype:'dialogue',marker:'Dialogue',prompt:'Which film is this line from?',clue:`“${quote}”`,quote:true,answerKind:'film',correct:{key:film.key,label:film.title},challengeDistractors});
      }
    }
    for (const [editionId, rows] of Object.entries(challengeBank?.details ?? {})) {
      for (const [slug,id,prompt,answer,alternatives] of rows) {
        const film = films.get(filmKey(editionId, slug));
        if (!film) continue;
        const correct = {key:normal(answer),label:answer};
        const challengeDistractors = unique(alternatives.map(label=>({key:normal(label),label})).filter(option=>option.key!==correct.key),option=>option.key);
        if (challengeDistractors.length !== 3) continue;
        memory.push({film,key:`details/${film.key}/${id}`,subtype:'details',marker:'Story detail',prompt,clue:film.title,subclue:String(film.year||''),answerKind:'detail',correct,challengeDistractors});
      }
    }
    const filmsBySlug = new Map(filmList.map(film=>[film.slug,film]));
    for (const [slug,ref,role,answer,alternatives] of gameBank?.signatures ?? []) {
      const film = filmsBySlug.get(slug), frame = resolveFrame(film,ref);
      if (!frame) continue;
      const correct={key:normal(answer),label:answer};
      const challengeDistractors=unique(alternatives.map(label=>({key:normal(label),label})).filter(option=>option.key!==correct.key),option=>option.key);
      if (challengeDistractors.length!==3) continue;
      memory.push({key:`signature/${film.key}/${role}/${ref}`,film,frame,subtype:'signature',marker:'Visual signature',prompt:role==='director'?'Who directed this film?':'Who photographed this film?',correct,challengeDistractors,answerKind:'credit'});
    }
    const archive = {films, filmList, awards, ballotEditions, memory:unique(memory, question => question.key)};
    archive.editor = (gameBank?.editor ?? []).map(([slug,id,rows])=>{
      const film=filmsBySlug.get(slug);
      const frames=rows.map(([ref,caption],index)=>({id:String(index),frame:resolveFrame(film,ref),caption}));
      return film&&frames.length>=3&&frames.every(item=>item.frame)&&unique(frames,item=>item.frame.path).length===frames.length?{id,film,frames}:null;
    }).filter(Boolean);
    archive.connections = (gameBank?.connections ?? []).map(([id,groups])=>{
      const resolved=groups.map(([label,slugs],index)=>({id:String(index),label,films:slugs.map(slug=>filmsBySlug.get(slug))}));
      return resolved.length===3&&resolved.every(group=>group.films.length===3&&group.films.every(Boolean))&&unique(resolved.flatMap(group=>group.films),film=>film.key).length===9?{id,category:id.startsWith('directors')?'Directors':id.startsWith('cinematographers')?'Cinematographers':id.startsWith('scores')?'Composers':'Cast',groups:resolved}:null;
    }).filter(Boolean);
    archive.doubleFeatures=(gameBank?.pairs ?? []).map(([theme,first,second,note])=>({theme,films:[filmsBySlug.get(first),filmsBySlug.get(second)],note})).filter(pair=>pair.films.every(Boolean));
    // Double Feature is now an editorial memory question, not a separate
    // programme builder. The archive's intended connection is revealed.
    for(const pair of archive.doubleFeatures){
      const [answer,choices]=gameBank?.pairChoices?.[pair.theme]||[];
      if(!answer||!Array.isArray(choices))continue;
      const correct={key:normal(answer),label:answer};
      const challengeDistractors=unique(choices.map(label=>({key:normal(label),label})),item=>item.key);
      if(challengeDistractors.length!==3)continue;
      const [film,second]=pair.films;
      archive.memory.push({key:`pair/${film.key}/${second.key}/${normal(pair.theme)}`,film,films:pair.films,subtype:'pair',marker:'Double Feature',prompt:'What is shared by both films?',correct,challengeDistractors,answerKind:'pair',explanation:pair.note});
    }
    // Resolve only locally available curated artwork; an absent film never
    // becomes a placeholder or an unrelated image from another title.
    function curatedStill([slug, filename]) {
      const film = filmList.find(item => item.slug === slug);
      const frame = film?.frames.find(item => item.path.split('/').at(-1) === filename);
      return film && frame ? {film, frame} : null;
    }
    archive.journeys = journeyDefinitions.map(definition => ({id:definition.id,title:definition.title,description:definition.description,entries:definition.entries.map(curatedStill).filter(Boolean)})).filter(journey => journey.entries.length >= 3)
      .map(journey=>globalThis.ArchiveJourneyEditorial?.decorate(journey)||journey);
    archive.matchups = matchupDefinitions.map(([id,theme,prompt,left,right]) => ({id,theme,prompt,entries:[left,right].map((selection,index) => {
      const entry=curatedStill(selection), [primary,secondary,note]=tasteReadings[id][index];
      return entry ? {...entry, taste:{primary,secondary,note}} : null;
    }).filter(Boolean)})).filter(pair => pair.entries.length === 2);
    const paletteMap = new Map();
    for (const row of paletteLibrary?.films ?? []) {
      if (!row?.id || !row.title || !row.stripes) continue;
      const linked = row.archiveKey ? films.get(row.archiveKey) : null;
      const film = linked || {
        key: row.id,
        slug: row.id.split('/').at(-1),
        editionId: row.era || 'cinema',
        period: String(row.year || ''),
        title: row.title,
        year: row.year,
        poster: row.poster || '',
        frames: [],
        wins: [],
        mentions: [],
        tags: [],
        external: true,
        href: `https://letterboxd.com/search/${encodeURIComponent(`${row.title} ${row.year || ''}`.trim())}/`
      };
      paletteMap.set(row.id, {
        id: row.id,
        film,
        inArchive: Boolean(linked),
        era: row.era || (row.year >= 2020 ? '2020s' : row.year >= 2010 ? '2010s' : 'classics'),
        animated: Boolean(row.animated),
        director: row.director || '',
        cinematographer: row.cinematographer || '',
        composer: row.composer || '',
        swatches: Array.isArray(row.swatches) ? row.swatches : [],
        stripes: row.stripes,
        threads: Array.isArray(row.threads) ? row.threads : [],
        close: Array.isArray(row.close) ? row.close : [],
        closeArchive: Array.isArray(row.closeArchive) ? row.closeArchive : [],
        closeEra: Array.isArray(row.closeEra) ? row.closeEra : [],
        closeAnim: Array.isArray(row.closeAnim) ? row.closeAnim : []
      });
    }
    archive.palettes = [...paletteMap.values()];
    archive.paletteById = paletteMap;

    const allKnownFilms = new Map();
    for (const film of filmList) {
      allKnownFilms.set(film.key, {
        id: film.key,
        film,
        inArchive: true,
        era: film.editionId.startsWith('2020') ? '2020s' : (Number(film.year) < 2010 ? 'classics' : '2010s'),
        animated: ['your-name', 'coco-2017', 'inside-out-2015'].includes(film.slug),
        director: ''
      });
    }
    for (const pEntry of paletteMap.values()) {
      const targetId = pEntry.inArchive ? pEntry.film.key : pEntry.id;
      const existing = allKnownFilms.get(targetId);
      allKnownFilms.set(targetId, {
        id: targetId,
        film: existing ? existing.film : pEntry.film,
        inArchive: Boolean(existing || pEntry.inArchive),
        era: pEntry.era,
        animated: Boolean(pEntry.animated || existing?.animated),
        director: pEntry.director || existing?.director || ''
      });
    }

    // Keep existing curated question IDs/distractors valid when a film from
    // the cinema palette library later receives a full archive dossier.
    const resolveKnownFilm = id => allKnownFilms.get(id) || allKnownFilms.get(paletteMap.get(id)?.film?.key);
    const fragmentMap = new Map();
    for (const row of fragmentsBank?.ENTRIES ?? []) {
      const resolved = resolveKnownFilm(row.id);
      if (!resolved || !Array.isArray(row.clues) || row.clues.length !== 3) continue;
      const distractorEntries = unique(
        (row.distractors ?? []).map(resolveKnownFilm).filter(d => d && d.id !== resolved.id && normal(d.film.title) !== normal(resolved.film.title)),
        d => normal(d.film.title)
      );
      if (distractorEntries.length < 3) continue;
      fragmentMap.set(resolved.id, {
        id: resolved.id,
        film: resolved.film,
        inArchive: resolved.inArchive,
        era: resolved.era,
        animated: resolved.animated,
        director: resolved.director,
        format: row.format || 'mixed',
        difficulty: row.difficulty === 'challenge' ? 'challenge' : 'classic',
        aliases: Array.isArray(row.aliases) ? row.aliases : [],
        clues: row.clues.map(c => ({type: c.type, value: c.value, label: c.label || ''})),
        explanations: Array.isArray(row.explanations) ? row.explanations.slice(0, 3) : ['', '', ''],
        distractors: distractorEntries.slice(0, 3)
      });
    }
    archive.fragments = [...fragmentMap.values()];
    archive.fragmentById = fragmentMap;
    archive.fragmentStickers = fragmentsBank?.STICKERS || fragmentsBank?.PICTOGRAMS || {};
    archive.fragmentPictograms = fragmentsBank?.PICTOGRAMS || archive.fragmentStickers;

    // Shared Cinema Lab Expansion pool (exclusively T.S. Archive ∪ watched.csv)
    const expFilms = new Map();
    for (const row of expansionPool?.films ?? []) {
      if (!row?.id || !row.title) continue;
      const linked = row.archiveKey ? films.get(row.archiveKey) : null;
      const filmObj = {
        id: row.id,
        key: linked ? linked.key : row.id,
        slug: linked ? linked.slug : row.slug,
        editionId: linked ? linked.editionId : (row.year >= 2020 ? '2020-2026' : row.year >= 2010 ? '2010-2019' : 'classics'),
        period: linked ? linked.period : String(row.year || ''),
        title: row.title,
        year: row.year,
        poster: row.poster || linked?.poster || '',
        frames: linked?.frames || [],
        wins: linked?.wins || [],
        mentions: linked?.mentions || [],
        tags: linked?.tags || [],
        directors: Array.isArray(row.directors) ? row.directors : [],
        genres: Array.isArray(row.genres) ? row.genres : [],
        rating: typeof row.rating === 'number' ? row.rating : null,
        ratingCount: Number.isFinite(row.ratingCount) ? row.ratingCount : null,
        collectedAt: row.collectedAt || expansionPool?.collectedAt || expansionBank?.COLLECTED_AT || '2026-12-01',
        letterboxdUrl: row.letterboxdUrl || '',
        inArchive: Boolean(linked || row.inArchive),
        inWatched: Boolean(row.inWatched),
        external: !linked,
        href: linked ? linked.href : (row.href || row.letterboxdUrl || '')
      };
      expFilms.set(row.id, filmObj);
      if (!allKnownFilms.has(row.id)) {
        allKnownFilms.set(row.id, {
          id: row.id,
          film: filmObj,
          inArchive: filmObj.inArchive,
          era: row.year >= 2020 ? '2020s' : (row.year >= 2010 ? '2010s' : 'classics'),
          animated: (row.genres || []).includes('Animation'),
          director: filmObj.directors[0] || ''
        });
      }
    }
    archive.expansionFilms = expFilms;
    archive.expansionCollectedAt = expansionPool?.collectedAt || expansionBank?.COLLECTED_AT || '2026-12-01';

    // Cross-enrich archive, palette, and fragment films with verified genres/directors/inWatched/rating
    const expByCanonical = new Map();
    for (const f of expFilms.values()) {
      const cid = canonicalFilmId(f);
      if (cid) expByCanonical.set(cid, f);
    }
    const enrichFilm = (f, extraDirector = '') => {
      if (!f) return;
      const matched = expByCanonical.get(canonicalFilmId(f));
      if (matched) {
        if (!f.directors?.length) f.directors = [...matched.directors];
        if (!f.genres?.length) f.genres = [...matched.genres];
        if (typeof f.inWatched !== 'boolean') f.inWatched = matched.inWatched;
        if (typeof f.rating !== 'number' && typeof matched.rating === 'number') f.rating = matched.rating;
      } else {
        if (!f.directors?.length && extraDirector) f.directors = [extraDirector];
        if (!Array.isArray(f.genres)) f.genres = [];
        if (typeof f.inWatched !== 'boolean') f.inWatched = false;
      }
      if (typeof f.inArchive !== 'boolean') f.inArchive = !f.external;
    };
    for (const f of archive.filmList) enrichFilm(f);
    for (const p of archive.palettes) enrichFilm(p.film, p.director || '');
    for (const fr of archive.fragments) enrichFilm(fr.film, fr.director || '');

    archive.castPuzzles = (expansionBank?.CAST ?? []).map(row => {
      const film = expFilms.get(row.filmId);
      const distractors = (row.distractors ?? []).map(id => expFilms.get(id)).filter(Boolean);
      if (!film || distractors.length !== 2 || !Array.isArray(row.actors) || row.actors.length !== 3) return null;
      return {id: row.id, film, actors: row.actors, distractors, connection: row.connection || '', castTier: row.castTier || 'mixed'};
    }).filter(Boolean);

    archive.badlyExplained = (expansionBank?.BADLY ?? []).map(row => {
      const film = expFilms.get(row.filmId);
      const distractors = (row.distractors ?? []).map(id => expFilms.get(id)).filter(Boolean);
      if (!film || distractors.length !== 2 || !row.clue) return null;
      return {id: row.id, film, clue: row.clue, challengeClue: row.challengeClue || row.clue, tag: row.tag || 'Badly Explained', distractors};
    }).filter(Boolean);

    archive.reviewPuzzles = (expansionBank?.REVIEWS ?? []).map(row => {
      const film = expFilms.get(row.filmId);
      const distractors = (row.distractors ?? []).map(id => expFilms.get(id)).filter(Boolean);
      if (!film || distractors.length !== 2 || !row.review) return null;
      return {
        id: row.id,
        film,
        review: row.review,
        challengeReview: row.challengeReview || row.review,
        tone: row.tone || '',
        stars: row.stars || null,
        sourceType: row.sourceType || 'editorial',
        attribution: row.attribution || 'Editorial review clue · The T.S. Archive',
        context: row.context || '',
        distractors
      };
    }).filter(Boolean);

    archive.higherLower = (expansionBank?.HIGHER ?? []).map(row => {
      const left = expFilms.get(row.leftId);
      const right = expFilms.get(row.rightId);
      if (!left || !right || left.rating === null || right.rating === null) return null;
      if (left.rating.toFixed(2) === right.rating.toFixed(2)) return null;
      return {
        id: row.id,
        left,
        right,
        ratingGap: Number(Math.abs(left.rating - right.rating).toFixed(2)),
        theme: row.theme || 'Letterboxd comparison',
        collectedAt: row.collectedAt || archive.expansionCollectedAt
      };
    }).filter(Boolean);

    archive.blindRankings = (expansionBank?.RANKINGS ?? []).map(row => {
      const list = (row.films ?? []).map(id => expFilms.get(id)).filter(Boolean);
      if (list.length !== 5) return null;
      return {id: row.id, title: row.title, subtitle: row.subtitle || '', category: row.category || 'Curated Set', films: list};
    }).filter(Boolean);

    archive.sacrifices = (expansionBank?.SACRIFICES ?? []).map(row => {
      const list = (row.films ?? []).map(id => expFilms.get(id)).filter(Boolean);
      if (list.length !== 3) return null;
      return {id: row.id, category: row.category || 'Cinema Dilemma', prompt: row.prompt || '', films: list};
    }).filter(Boolean);

    archive.catalogDirectory = [...allKnownFilms.values()]
      .map(item => {
        const frag = fragmentMap.get(item.id);
        return {
          key: item.id,
          title: item.film.title,
          year: item.film.year,
          inArchive: item.inArchive,
          aliases: frag ? frag.aliases : []
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title) || (Number(a.year) - Number(b.year)));
    return archive;
  }

  function ballotCandidate(entry, award, editionId, films) {
    const selections = (entry.films ?? []).map(slug => films.get(filmKey(editionId, slug))).filter(Boolean);
    const filmTitles = selections.map(film => film.title).join(' / ');
    const identity = `${entry.title || ''}|${entry.detail || ''}|${selections.map(film => film.key).join(',')}`;
    let title = entry.title || filmTitles || entry.text || 'Selection';
    let detail = entry.detail || '';
    if (entry.creditFirst) {
      detail = filmTitles || detail;
    } else if (award.honorsPortfolio || (award.id === 'director-of-the-decade' || award.id === 'composer-of-the-decade') && selections.length > 1) {
      title = detail || title;
      detail = filmTitles;
    } else if (actingAwards.has(award.id) && detail) {
      title = detail;
      detail = filmTitles;
    } else if (!detail && selections.length === 1) {
      detail = String(selections[0].year || '');
    }
    return {key:`pick-${hash(identity).toString(36)}`, title, detail, films:selections};
  }

  function inScope(editionId, scope) { return !scope || scope === 'all' || scope === editionId; }

  function filmOptions(archive, question, scope, random) {
    const film = question.film;
    const others = archive.filmList.filter(item => item.key !== film.key && inScope(item.editionId, scope) && normal(item.title) !== normal(film.title));
    const sameEra = others.filter(item => item.editionId === film.editionId);
    const near = sameEra.filter(item => Math.abs(Number(item.year) - Number(film.year)) <= 3);
    const preferred = others.filter(item => question.preferred?.includes(item.key));
    return unique([...shuffle(preferred, random), ...shuffle(near, random), ...shuffle(sameEra, random), ...shuffle(others, random)], item => normal(item.title)).slice(0,2).map(item => ({key:item.key, label:item.title}));
  }

  function challengeFilmOptions(archive, film, slugs) {
    const alternatives = (slugs ?? []).map(slug => archive.films.get(filmKey(film.editionId,slug))).filter(item => item && item.key !== film.key && normal(item.title) !== normal(film.title));
    const distinct = unique(alternatives, item => normal(item.title));
    return distinct.length === 3 ? distinct.map(item=>({key:item.key,label:item.title})) : null;
  }

  function resolveFrame(film,ref) {
    return film?.frames.find(item=>item.label===ref||item.path.split('/').at(-1)===ref);
  }

  function challengeFramePool(archive, scope, hardOnly=false) {
    const strictRows=Object.entries(gameBank?.hardFrames ?? {}).flatMap(([id,rows])=>rows.flatMap(([slug,refs,alternatives])=>refs.map(ref=>[id,slug,ref,alternatives,true])));
    const classicRows=Object.entries(challengeBank?.frames ?? {}).flatMap(([id,rows])=>rows.map(([slug,ref,alternatives])=>[id,slug,ref,alternatives,false]));
    // The hard list is explicit: never infer difficulty from a filename or
    // bump an easy image into Challenge merely to complete a round.
    const rows=hardOnly?strictRows:[...strictRows,...classicRows];
    return unique(rows.filter(([id])=>inScope(id,scope)).flatMap(([editionId,slug,ref,alternatives,hard])=>{
      const film = archive.films.get(filmKey(editionId,slug));
      const frame = resolveFrame(film,ref);
      const challengeDistractors = film && challengeFilmOptions(archive,film,alternatives);
      if (!frame || !challengeDistractors) return [];
      return [{key:`frame/${film.key}/${frame.path.split('/').at(-1)}`, film, frame, hard,marker:'Film still', prompt:'Name the film.', answerKind:'film', correct:{key:film.key,label:film.title}, challengeDistractors}];
    }),question=>question.key);
  }

  function challengeMemoryQuestion(archive, question) {
    if (question.challengeDistractors) return question;
    if (question.answerKind === 'composer') {
      // Use actual score and composer credits in this archive (also across
      // decades if necessary). These are people, not out-of-scope films.
      const known = new Map(archive.memory.filter(item=>item.answerKind==='composer').map(item=>[item.correct.key,item.correct]));
      for (const edition of archive.ballotEditions.values()) for (const award of edition.awards.filter(item=>item.id==='composer-of-the-decade')) {
        for (const candidate of award.candidates) known.set(normal(candidate.title),{key:normal(candidate.title),label:candidate.title});
      }
      const alternatives = challengeBank?.composerAlternatives?.[question.correct.label] ?? [];
      const challengeDistractors = unique(alternatives.map(name=>known.get(normal(name))).filter(item=>item && item.key!==question.correct.key),item=>item.key);
      return challengeDistractors.length === 3 ? {...question,challengeDistractors} : null;
    }
    const slug=question.film.slug;
    // Exclude ambiguously short quotations and self-answering titles rather
    // than making a harder quiz unfair.
    if (question.subtype==='dialogue' && (slug==='little-women-2019'||slug==='the-brutalist')) return null;
    let clue=question.clue;
    if (question.subtype==='scenes') {
      clue=challengeBank?.scenePrompts?.[`${question.award.id}/${slug}`];
      if (!clue) return null;
    }
    const keys=challengeBank?.memoryAlternatives;
    const refs=question.subtype==='music' ? keys?.[`music/${slug}`] : keys?.[slug];
    const challengeDistractors=challengeFilmOptions(archive,question.film,refs);
    if (!challengeDistractors) return null;
    return {...question,clue,subclue:question.subtype==='music'?'':question.subclue,challengeDistractors};
  }

  function questionChoices(archive, question, scope, random, challenge = false) {
    if (question.challengeDistractors?.length===3) return {...question,choices:shuffle([question.correct,...shuffle(question.challengeDistractors,random).slice(0,challenge?3:2)],random)};
    if (challenge || question.answerKind==='detail') return null;
    let distractors;
    if (question.answerKind === 'composer') {
      const pool = archive.memory.filter(item => item.answerKind === 'composer' && inScope(item.film.editionId, scope));
      const fallback = archive.memory.filter(item => item.answerKind === 'composer');
      distractors = unique([...shuffle(pool, random), ...shuffle(fallback, random)].map(item => item.correct).filter(option => option.key !== question.correct.key), option => option.key).slice(0,2);
    } else distractors = filmOptions(archive, question, scope, random);
    if (distractors.length < 2) return null;
    return {...question, choices:shuffle([question.correct, ...distractors], random)};
  }

  function inPaletteScope(entry, scope) {
    if (!scope || scope === 'all') return true;
    if (scope === 'archive') return entry.inArchive;
    if (scope === 'animation') return entry.animated;
    if (['2020s', '2010s', 'classics'].includes(scope)) return entry.era === scope;
    if (['osa', 'world', 'auteurs', 'love', 'psychological', 'modern', '2000s'].includes(scope)) {
      return filmInCollection(entry.film, scope, entry.director || '', entry.animated);
    }
    return entry.inArchive && entry.film.editionId === scope;
  }

  function normKey(s) {
    return normalizeFilmTitle(s || '');
  }

  function filmInOsa(film) {
    if (!film) return false;
    const titleKey = normKey(film.title);
    if (!OSA_FILMS.has(titleKey)) return false;
    const expectedYear = OSA_FILMS.get(titleKey);
    const yr = Number(film.year) || 0;
    return !yr || Math.abs(yr - expectedYear) <= 1;
  }

  function filmInCollection(film, collection, extraDirector = '', isAnimated = false) {
    if (!collection || collection === 'all') return true;
    if (!film) return false;
    const yr = Number(film.year) || 0;
    const titleKey = normKey(film.title);
    const dirs = [...(film.directors || []), extraDirector].filter(Boolean).map(d => normKey(d));
    const genres = (film.genres || []).map(g => g.toLowerCase());
    if (collection === 'archive') return Boolean(film.inArchive);
    if (collection === 'watched') return Boolean(film.inWatched);
    if (collection === 'osa') return filmInOsa(film);
    if (collection === '2020s') return yr >= 2020;
    if (collection === '2010s') return yr >= 2010 && yr < 2020;
    if (collection === '2000s') return yr >= 2000 && yr < 2010;
    if (collection === 'classics') return yr > 0 && yr < 2000;
    if (collection === 'animation') return Boolean(isAnimated || genres.includes('animation'));
    if (collection === 'world') return WORLD_CINEMA_TITLES.has(titleKey);
    if (collection === 'auteurs') return dirs.some(d => AUTEUR_DIRECTORS.has(d));
    if (collection === 'love') return LOVE_LONGING_TITLES.has(titleKey) || genres.includes('romance');
    if (collection === 'psychological') return PSYCHOLOGICAL_TITLES.has(titleKey);
    if (collection === 'modern') return yr >= 2000 && (Boolean(film.inArchive) || (typeof film.rating === 'number' && film.rating >= 4.05));
    return film.editionId === collection;
  }

  function filmMatchesFilters(film, {source = 'all', collection = 'all', genre = 'all', director = 'all'} = {}, extra = {}) {
    if (!film) return false;
    if (source === 'archive' && !film.inArchive) return false;
    if (source === 'watched' && !film.inWatched) return false;
    if (collection && collection !== 'all' && !filmInCollection(film, collection, extra.director || '', extra.animated)) return false;
    if (genre && genre !== 'all') {
      const genres = (film.genres || []).map(g => g.toLowerCase());
      if (!genres.includes(genre.toLowerCase())) return false;
    }
    if (director && director !== 'all') {
      const dirs = [...(film.directors || []), extra.director || ''].filter(Boolean).map(d => d.toLowerCase());
      if (!dirs.includes(director.toLowerCase())) return false;
    }
    return true;
  }

  function canonicalFilmId(film) {
    if (!film) return '';
    const title = normalizeFilmTitle(film.title || '');
    return title ? `${title}|${film.year || ''}` : (film.key || '');
  }

  function questionFilmKeys(question) {
    if (!question) return [];
    const out = new Set();
    const addFilm = f => {
      if (!f) return;
      const cid = canonicalFilmId(f);
      if (cid) out.add(cid);
      if (f.key) out.add(f.key);
    };
    if (question.leftFilm || question.rightFilm) {
      addFilm(question.leftFilm);
      addFilm(question.rightFilm);
    } else if (Array.isArray(question.films) && question.films.length) {
      question.films.forEach(addFilm);
    } else {
      addFilm(question.film);
    }
    return [...out];
  }

  function quizPool(archive, mode, opts = {}) {
    const {
      scope = 'all',
      category = 'all',
      difficulty = 'classic',
      source = 'all',
      collection = 'all',
      genre = 'all',
      director = 'all',
      format = 'all',
      castTier = 'all',
      ratingGap = 'all',
      visualLens = 'frame',
      random = Math.random
    } = opts;
    const effectiveCollection = collection !== 'all' ? collection : (scope !== 'all' && !['2010-2019', '2020-2026'].includes(scope) ? scope : 'all');
    const filmFilter = {source: source !== 'all' ? source : (scope === 'archive' ? 'archive' : 'all'), collection: effectiveCollection === 'archive' ? 'all' : effectiveCollection, genre, director};

    if (mode === 'frame' && visualLens === 'signature') {
      return quizPool(archive, 'signature', {...opts, visualLens: 'frame'});
    }

    if (mode === 'cast') {
      const toChoice = f => ({key: f.key, label: f.title, year: f.year, poster: f.poster || '', film: f, inArchive: f.inArchive});
      const eligible = (archive.castPuzzles ?? []).filter(entry => {
        if (castTier !== 'all' && entry.castTier !== castTier) return false;
        return filmMatchesFilters(entry.film, filmFilter);
      });
      return unique(eligible.map(entry => {
        const correct = toChoice(entry.film);
        const choices = shuffle([correct, ...entry.distractors.map(toChoice)], random);
        return {
          key: `cast/${entry.id}`,
          film: entry.film,
          actors: entry.actors,
          castTier: entry.castTier || 'mixed',
          connection: entry.connection,
          marker: entry.connection || 'Three faces. One film.',
          prompt: 'Which film unites these three actors?',
          answerKind: 'cast',
          maxPoints: 4,
          correct,
          choices
        };
      }), q => q.key);
    }
    if (mode === 'badly') {
      const toChoice = f => ({key: f.key, label: f.title, year: f.year, poster: f.poster || '', film: f, inArchive: f.inArchive});
      const eligible = (archive.badlyExplained ?? []).filter(entry => filmMatchesFilters(entry.film, filmFilter));
      return unique(eligible.map(entry => {
        const correct = toChoice(entry.film);
        const choices = shuffle([correct, ...entry.distractors.map(toChoice)], random);
        return {
          key: `badly/${entry.id}`,
          film: entry.film,
          clue: difficulty === 'challenge' ? entry.challengeClue : entry.clue,
          tag: entry.tag,
          marker: entry.tag || 'Badly Explained',
          prompt: 'Which film is being badly explained?',
          answerKind: 'badly',
          maxPoints: 4,
          correct,
          choices
        };
      }), q => q.key);
    }
    if (mode === 'review') {
      const toChoice = f => ({key: f.key, label: f.title, year: f.year, poster: f.poster || '', film: f, inArchive: f.inArchive});
      const eligible = (archive.reviewPuzzles ?? []).filter(entry => filmMatchesFilters(entry.film, filmFilter));
      return unique(eligible.map(entry => {
        const correct = toChoice(entry.film);
        const choices = shuffle([correct, ...entry.distractors.map(toChoice)], random);
        return {
          key: `review/${entry.id}`,
          film: entry.film,
          review: difficulty === 'challenge' ? entry.challengeReview : entry.review,
          tone: entry.tone,
          stars: entry.stars,
          sourceType: entry.sourceType,
          attribution: entry.attribution,
          context: entry.context,
          marker: entry.tone || 'Editorial review clue',
          prompt: 'Which film is this review describing?',
          answerKind: 'review',
          maxPoints: 4,
          correct,
          choices
        };
      }), q => q.key);
    }
    if (mode === 'higher') {
      const eligible = (archive.higherLower ?? []).filter(entry => {
        const gap = typeof entry.ratingGap === 'number' ? entry.ratingGap : Math.abs(entry.left.rating - entry.right.rating);
        if (ratingGap === 'razor' && gap > 0.15) return false;
        if (ratingGap === 'close' && gap > 0.25) return false;
        if (ratingGap === 'wide' && gap <= 0.25) return false;
        if (filmFilter.source === 'archive' && !(entry.left.inArchive && entry.right.inArchive)) return false;
        if (filmFilter.source === 'watched' && !(entry.left.inWatched && entry.right.inWatched)) return false;
        const fSub = {source: 'all', collection: filmFilter.collection, genre: filmFilter.genre, director: filmFilter.director};
        if (fSub.collection !== 'all' || fSub.genre !== 'all' || fSub.director !== 'all') {
          return filmMatchesFilters(entry.left, fSub) || filmMatchesFilters(entry.right, fSub);
        }
        return true;
      });
      return unique(eligible.map(entry => {
        const swap = random() < 0.5;
        const leftFilm = swap ? entry.right : entry.left;
        const rightFilm = swap ? entry.left : entry.right;
        const isHigher = rightFilm.rating > leftFilm.rating;
        const correct = isHigher ? {key: 'higher', label: 'Higher'} : {key: 'lower', label: 'Lower'};
        return {
          key: `higher/${entry.id}`,
          film: rightFilm,
          leftFilm,
          rightFilm,
          ratingGap: entry.ratingGap,
          filmKeys: [leftFilm.key, rightFilm.key],
          theme: entry.theme,
          collectedAt: entry.collectedAt,
          marker: entry.theme || 'Letterboxd comparison',
          prompt: `Does ${rightFilm.title} rank higher or lower?`,
          answerKind: 'higher',
          maxPoints: 4,
          correct,
          choices: [{key: 'higher', label: 'Higher'}, {key: 'lower', label: 'Lower'}]
        };
      }), q => q.key);
    }
    if (mode === 'fragments') {
      const eligible = (archive.fragments ?? []).filter(entry => {
        if (!inPaletteScope(entry, scope)) return false;
        if (format === 'emoji' && entry.format !== 'emoji') return false;
        if (format === 'visual' && entry.format !== 'emoji' && entry.format !== 'sticker') return false;
        if (format === 'mixed' && entry.format !== 'mixed') return false;
        if (format === 'word' && entry.format !== 'word') return false;
        return filmMatchesFilters(entry.film, filmFilter, {director: entry.director, animated: entry.animated});
      });
      return unique(eligible.map(entry => {
        const toChoice = item => ({
          key: item.id,
          label: item.film.title,
          year: item.film.year,
          poster: item.film.poster || '',
          film: item.film,
          inArchive: item.inArchive
        });
        const correct = toChoice(entry);
        const choices = shuffle([correct, ...entry.distractors.slice(0, 3).map(toChoice)], random);
        return {
          key: `fragments/${entry.id}`,
          film: entry.film,
          fragmentEntry: entry,
          format: entry.format || 'mixed',
          clues: entry.clues,
          explanations: entry.explanations,
          aliases: entry.aliases,
          difficulty: entry.difficulty,
          marker: 'Fragments',
          prompt: 'Read the fragments. Find the film.',
          answerKind: 'fragments',
          maxPoints: 4,
          correct,
          choices
        };
      }), question => question.key);
    }
    if (mode === 'palette') {
      const allPalettes = archive.palettes ?? [];
      const isClassicScope = ['all', 'archive', '2020s', '2010s', 'classics', 'animation'].includes(scope) && filmFilter.source === (scope === 'archive' ? 'archive' : 'all') && filmFilter.collection === (['all','archive'].includes(scope) ? 'all' : scope) && filmFilter.genre === 'all' && filmFilter.director === 'all';
      const eligible = allPalettes.filter(entry => {
        if (!inPaletteScope(entry, scope)) return false;
        return filmMatchesFilters(entry.film, filmFilter, {director: entry.director, animated: entry.animated});
      });
      // For classic palette scopes keep peer scoping identical; for thematic/genre/director filters draw verified peers from full/source-valid pool so credit threads stay intact.
      const peerSource = isClassicScope
        ? eligible
        : allPalettes.filter(entry => filmFilter.source === 'archive' ? entry.inArchive : filmFilter.source === 'watched' ? entry.film.inWatched : true);
      const peerMap = new Map(peerSource.map(entry => [entry.id, entry]));
      return unique(eligible.flatMap(entry => {
        const validThreads = (entry.threads ?? []).map(thread => {
          const peers = unique(
            (thread.peers ?? [])
              .map(id => peerMap.get(id))
              .filter(peer => peer && peer.id !== entry.id && normal(peer.film.title) !== normal(entry.film.title)),
            peer => normal(peer.film.title)
          );
          const archivePeers = peers.filter(peer => peer.inArchive);
          return peers.length >= 2 ? {
            role: thread.role,
            name: thread.name,
            label: thread.label,
            peers,
            archivePeers
          } : null;
        }).filter(Boolean);
        if (!validThreads.length) return [];
        const pureArchiveThreads = entry.inArchive ? validThreads.filter(t => t.archivePeers.length >= 2) : [];
        const candidateThreads = pureArchiveThreads.length && (scope === 'archive' || filmFilter.source === 'archive' || random() < 0.78)
          ? pureArchiveThreads
          : validThreads;
        const chosenThread = shuffle(candidateThreads, random)[0];
        const peerPool = pureArchiveThreads.includes(chosenThread) ? chosenThread.archivePeers : chosenThread.peers;
        const pickedPeers = [...shuffle(peerPool.slice(0, 3), random), ...peerPool.slice(3)].slice(0, 2);
        if (pickedPeers.length < 2) return [];
        const toChoice = item => ({
          key: item.id,
          label: item.film.title,
          year: item.film.year,
          poster: item.film.poster || '',
          film: item.film,
          inArchive: item.inArchive,
          stripes: item.stripes,
          swatches: item.swatches
        });
        const correct = toChoice(entry);
        const choices = shuffle([correct, ...pickedPeers.map(toChoice)], random);
        return [{
          key: `palette/${entry.id}`,
          film: entry.film,
          paletteEntry: entry,
          thread: {
            role: chosenThread.role,
            name: chosenThread.name,
            label: chosenThread.label
          },
          marker: chosenThread.label,
          prompt: 'Read the colour timeline.',
          answerKind: 'palette',
          correct,
          choices
        }];
      }), question => question.key);
    }
    const challenge=difficulty==='challenge' && Boolean(challengeBank);
    const choiceCount=challenge?4:3;
    const editionScope = ['2010-2019', '2020-2026'].includes(scope) ? scope : 'all';
    const hasExtraArchiveFilter = filmFilter.collection !== 'all' || filmFilter.genre !== 'all' || filmFilter.director !== 'all' || filmFilter.source === 'watched';
    if (mode === 'winner') {
      const pool = [...archive.ballotEditions.values()].filter(edition => inScope(edition.id, editionScope)).flatMap(edition => edition.awards.filter(award => !negativeAwards.has(award.id) && award.candidates.length >= choiceCount).map(award => {
        const candidate = award.candidates.find(item => item.key === award.archiveKey);
        if (!candidate?.films.length) return null;
        if (hasExtraArchiveFilter && !candidate.films.some(f => filmMatchesFilters(f, filmFilter))) return null;
        const choices = shuffle([candidate, ...shuffle(award.candidates.filter(item => item.key !== award.archiveKey),random).slice(0,choiceCount-1)],random).map(item => ({key:item.key,label:item.title,candidate:item}));
        return {key:`winner/${award.key}`,award,film:candidate.films[0],candidate,marker:edition.period,prompt:'Guess the winner.',correct:{key:candidate.key,label:candidate.title},answerKind:'winner',choices};
      }).filter(Boolean));
      return unique(pool,question=>question.key);
    }
    let pool = [];
    if (mode === 'frame') {
      // Stable keys are shared where the two levels overlap. Challenge uses
      // the visually audited list, and Classic retains the wider old pool.
      pool = challengeFramePool(archive, editionScope, challenge&&Boolean(gameBank));
      if (hasExtraArchiveFilter) pool = pool.filter(q => filmMatchesFilters(q.film, filmFilter));
    } else if (mode === 'memory' || mode === 'signature') {
      const selected=mode==='signature'?'signature':category;
      const base = archive.memory.filter(question => (question.answerKind==='pair'?question.films.every(film=>inScope(film.editionId, editionScope)):inScope(question.film.editionId, editionScope)) && (selected === 'all' ? question.subtype!=='signature' : question.subtype === selected));
      pool = base.map(question=>challengeMemoryQuestion(archive,question) || (challenge?null:question)).filter(Boolean);
      if (challenge) {
        const hardPaths=new Set(challengeFramePool(archive, editionScope, true).map(question=>question.frame.path));
        pool=pool.map(question=>question.subtype==='scenes'&&question.frame&&!hardPaths.has(question.frame.path)?{...question,frame:null}:question);
      }
      // Never ask for a film whose own title gives away the answer.
      pool = pool.filter(question=>question.answerKind!=='film' || !normal(question.clue).includes(normal(question.film.title)));
      if (hasExtraArchiveFilter) {
        pool = pool.filter(q => q.answerKind === 'pair'
          ? q.films.some(f => filmMatchesFilters(f, filmFilter))
          : filmMatchesFilters(q.film, filmFilter));
      }
    }
    return unique(pool,question=>question.key).map(question=>questionChoices(archive,question, editionScope, random, challenge)).filter(Boolean);
  }

  function makeQuiz(archive, mode, opts = {}) {
    const {scope='all',category='all',length=5,random=Math.random,history={}} = opts;
    const pool = quizPool(archive, mode, {...opts, random});
    if (!pool.length || length<=0) return [];
    const exposure = question=>Number.isSafeInteger(history[question.key]) && history[question.key]>=0 ? history[question.key] : 0;
    const floor = Math.min(...pool.map(exposure));
    // Never fill a short final round with a question from the next cycle.
    const available = shuffle(pool.filter(question=>exposure(question)===floor),random), queue=[];
    const addWhere = predicate => {
      if (queue.length>=length) return;
      const question=available.find(item=>predicate(item)&&!queue.some(q=>q.key===item.key||q.film.key===item.film.key));
      if (question) queue.push(question);
    };
    if (mode==='memory' && category==='all') for (const type of shuffle(memoryTypes,random)) addWhere(q=>q.subtype===type);
    if (scope==='all') for (const id of shuffle(unique(available.map(q=>q.film.editionId)),random)) {
      if (!queue.some(q=>q.film.editionId===id)) addWhere(q=>q.film.editionId===id);
    }
    for (const question of available) addWhere(q=>q.key===question.key);
    for (const question of available) {
      if (queue.length>=length) break;
      if (!queue.some(q=>q.key===question.key)) queue.push(question);
    }
    return shuffle(queue,random);
  }

  function drawQuizQuestions(archive, mode, opts = {}) {
    const {scope='all',category='all',length=5,random=Math.random,history={},excludeKeys=null,allowCycleRollover=true} = opts;
    const pool = quizPool(archive, mode, {...opts, random});
    if (!pool.length || length<=0) return [];
    const excluded = excludeKeys instanceof Set ? excludeKeys : new Set(excludeKeys || []);
    const exposure = question=>Number.isSafeInteger(history[question.key]) && history[question.key]>=0 ? history[question.key] : 0;
    let remaining = pool.filter(question=>!excluded.has(question.key));
    const queue = [];
    while (queue.length < length && remaining.length) {
      const floor = Math.min(...remaining.map(exposure));
      const available = shuffle(remaining.filter(question=>exposure(question)===floor),random);
      const pickedKeys = new Set();
      const addWhere = predicate => {
        if (queue.length>=length) return;
        const question=available.find(item=>predicate(item)&&!pickedKeys.has(item.key)&&!queue.some(q=>q.key===item.key||q.film.key===item.film.key));
        if (question) { queue.push(question); pickedKeys.add(question.key); }
      };
      if (mode==='memory' && category==='all') for (const type of shuffle(memoryTypes,random)) addWhere(q=>q.subtype===type);
      if (scope==='all') for (const id of shuffle(unique(available.map(q=>q.film.editionId)),random)) {
        if (!queue.some(q=>q.film.editionId===id)) addWhere(q=>q.film.editionId===id);
      }
      for (const question of available) addWhere(q=>q.key===question.key);
      for (const question of available) {
        if (queue.length>=length) break;
        if (!pickedKeys.has(question.key)&&!queue.some(q=>q.key===question.key)) { queue.push(question); pickedKeys.add(question.key); }
      }
      if (!allowCycleRollover) break;
      remaining = remaining.filter(question=>!pickedKeys.has(question.key));
    }
    return shuffle(queue,random);
  }

  const dailyDateFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'});
  function dailyDateKey(date=new Date()) {
    const parts=Object.fromEntries(dailyDateFormatter.formatToParts(date).map(part=>[part.type,part.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  function seededRandom(seed) {
    let value=hash(seed)||1;
    return ()=>{
      value^=value<<13;value^=value>>>17;value^=value<<5;
      return (value>>>0)/4294967296;
    };
  }

  function dailyQuiz(archive,dateKey=dailyDateKey()) {
    const ordinal=Math.floor(Date.parse(dateKey+'T00:00:00Z')/86400000);
    if (!Number.isFinite(ordinal)) return [];
    const labelMap=Object.fromEntries(dailyMixEligibleModes);
    const visualPool=['frame','palette','fragments'];
    const triviaPool=['cast','badly','review','higher'];
    const classicPool=['memory','signature','winner'];
    const visualChoices=shuffle(visualPool,seededRandom('daily-mix-v2/vis/'+Math.floor(ordinal/3)));
    const visStart=((ordinal%3)+3)%3;
    const pickedVisual=[visualChoices[visStart%3],visualChoices[(visStart+1)%3]];
    const triviaChoices=shuffle(triviaPool,seededRandom('daily-mix-v2/tri/'+Math.floor(ordinal/4)));
    const triStart=((ordinal%4)+4)%4;
    const pickedTrivia=[triviaChoices[triStart%4],triviaChoices[(triStart+1)%4]];
    const fifthPool=[...classicPool,visualChoices[(visStart+2)%3],triviaChoices[(triStart+2)%4]];
    const fifthOrdered=shuffle(fifthPool,seededRandom('daily-mix-v2/fifth/'+Math.floor(ordinal/fifthPool.length)));
    const pickedFifth=fifthOrdered[((ordinal%fifthOrdered.length)+fifthOrdered.length)%fifthOrdered.length];
    const slotModes=shuffle([...pickedVisual,...pickedTrivia,pickedFifth],seededRandom('daily-mix-v2/order/'+dateKey));
    const fallbackModes=dailyMixEligibleModes.map(([id])=>id).filter(id=>!slotModes.includes(id));

    const usedFilms=new Set();
    const usedModes=new Set();
    const out=[];

    const drawForMode=(modeId)=>{
      const rndOpts=seededRandom('daily-mix-v2/opts/'+dateKey+'/'+modeId);
      const rawPool=modeId==='fragments'
        ? quizPool(archive,'fragments',{scope:'all',random:rndOpts}).filter(q=>q.format!=='word')
        : quizPool(archive,modeId,{scope:'all',category:'all',difficulty:modeId==='frame'||modeId==='memory'||modeId==='signature'?'challenge':'classic',random:rndOpts});
      const sorted=[...rawPool].sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
      const ordered=shuffle(sorted,seededRandom('daily-mix-v2/deck/'+modeId));
      if (!ordered.length) return null;
      const baseIdx=((ordinal%ordered.length)+ordered.length)%ordered.length;
      for (let step=0; step<ordered.length; step++) {
        const candidate=ordered[(baseIdx+step)%ordered.length];
        const fKeys=questionFilmKeys(candidate);
        if (fKeys.some(k=>usedFilms.has(k))) continue;
        for (const k of fKeys) usedFilms.add(k);
        usedModes.add(modeId);
        return {
          ...candidate,
          dailyModeId: modeId,
          dailyModeLabel: labelMap[modeId] || candidate.marker || modeId,
          maxPoints: 1
        };
      }
      return null;
    };

    for (const modeId of [...slotModes, ...fallbackModes]) {
      if (out.length >= 5) break;
      if (usedModes.has(modeId)) continue;
      const q=drawForMode(modeId);
      if (q) out.push(q);
    }
    return out;
  }

  function nextGamePuzzle(puzzles,history={},random=Math.random) {
    if(!puzzles.length)return null;
    const count=item=>Number.isSafeInteger(history[item.id])&&history[item.id]>=0?history[item.id]:0;
    const minimum=Math.min(...puzzles.map(count));
    return shuffle(puzzles.filter(item=>count(item)===minimum),random)[0];
  }

  // Hand-picked frames can also come from films outside the current editions.
  // They do not enter the quizzes or awards catalogue.
  function guestDailyFrame(date,slug,title,year,href,height,label) {
    const stem='assets/films/responsive/daily-'+slug+'-'+date.replaceAll('-','');
    return {
      externalFilm:{key:'daily/'+slug,slug,title,year,href,external:true},
      frame:{path:stem+'-1920w.webp',width:1920,height,label,credit:'Film still provided by the curator',
        variants:[640,960,1280,1920].map(width=>({src:stem+'-'+width+'w.webp',width}))}
    };
  }
  // A dated choice affects only that Baghdad calendar day; the rotation
  // resumes automatically when the curator's selections have ended.
  const dailyCuratorSelections = {
    '2026-11-26': {journey:'silence', film:'the-souvenir', frame:{
      path:'assets/films/the-souvenir-daily-frame.jpg', width:2000, height:1153,
      label:'Julie and Anthony at the table',
      source:'Sundance Institute · still supplied by the curator',
      credit:'Courtesy of Sundance Institute · Photo by Agatha A. Nitecka'
    }},
    '2026-11-27': {edition:'2020-2026', film:'sentimental-value-2025', frame:{
      path:'assets/films/sentimental-value-2025-curator-frame-20261126-16.webp', width:1916, height:1036,
      label:'Sunlight and shadows across the floor',
      credit:'Film still provided by the curator'
    }},
    '2026-11-28': guestDailyFrame('2026-11-28','chungking-express','Chungking Express',1994,'https://letterboxd.com/film/chungking-express/',1149,'A woman in sunglasses and Cop 223'),
    '2026-11-29': guestDailyFrame('2026-11-29','dark-city','Dark City',1998,'https://letterboxd.com/film/dark-city-1998/',808,'A street under the city lights'),
    '2026-11-30': {edition:'2010-2019', film:'three-colours-red', frame:{
      path:'assets/films/three-colours-red-daily-20261201.png', width:1024, height:510,
      label:'Valentine at the red photoshoot',
      credit:'Film still provided by the curator'
    }},
    '2026-12-01': {edition:'2010-2019', film:'anna-karenina-2012', frame:{
      path:'assets/films/anna-karenina-2012-daily-frame-20261130.webp', width:1024, height:576,
      label:'Anna arriving at the station',
      credit:'Film still provided by the curator'
    }},
    '2026-12-02': {edition:'2010-2019', film:'phantom-thread', frame:{
      path:'assets/films/phantom-thread-daily-20261202.jpg', width:1024, height:576,
      label:'Reynolds and Alma on New Year’s Eve',
      credit:'Film still provided by the curator'
    }},
    '2026-12-03': {edition:'2020-2026', film:'past-lives', frame:{
      path:'assets/films/past-lives-daily-20261203.webp', width:1024, height:576,
      label:'Hae Sung and Nora by the carousel',
      credit:'Film still provided by the curator'
    }},
    '2026-12-04': {edition:'2020-2026', film:'succession', frame:{
      path:'assets/films/succession-daily-20261203.jpg', width:1024, height:576,
      label:'Kendall Roy on the Waystar rooftop',
      credit:'Film still provided by the curator'
    }},
    '2026-12-05': {edition:'2010-2019', film:'le-samourai', frame:{
      path:'assets/films/le-samourai-daily-20261204.png', width:1024, height:642,
      label:'Jef Costello in shadow',
      credit:'Film still provided by the curator'
    }},
    '2026-12-06': {edition:'2020-2026', film:'succession', frame:{
      path:'assets/films/succession-daily-20261205.jpg', width:1024, height:576,
      label:'Kendall Roy at the ferry rail',
      credit:'Film still provided by the curator'
    }},
    '2026-12-07': {edition:'2020-2026', film:'the-count-of-monte-cristo-2024', frame:{
      path:'assets/films/the-count-of-monte-cristo-2024-daily-20261207.webp', width:1024, height:430,
      label:'Mercédès and Edmond',
      credit:'Film still provided by the curator'
    }},
    '2026-12-08': {edition:'2010-2019', film:'three-colours-red', frame:{
      path:'assets/films/three-colours-red-daily-20261207.jpg', width:1024, height:554,
      label:'The red billboard and the traffic light',
      credit:'Film still provided by the curator'
    }},
    '2026-12-09': {edition:'2020-2026', film:'f1-2025', frame:{
      path:'assets/films/f1-2025-george-russell-daily-20261208.jpg', width:1024, height:575,
      label:'George Russell under the paddock light',
      credit:'Photo provided by the curator'
    }},
    '2026-12-10': {edition:'2020-2026', film:'succession', frame:{
      path:'assets/films/succession-daily-20261209.jpg', width:736, height:414,
      label:'Kendall Roy along the dusk shore',
      credit:'Film still provided by the curator'
    }},
    '2026-12-11': {edition:'2010-2019', film:'blade-runner-2049', frame:{
      path:'assets/films/blade-runner-2049-daily-20261211.webp', width:1024, height:426,
      label:'K inside the Spinner',
      credit:'Film still provided by the curator'
    }},
    '2026-12-12': {
      externalFilm:{key:'2020-2026/all-of-a-sudden-2026', slug:'all-of-a-sudden-2026', title:'All of a Sudden', year:2026, href:'awards.html?edition=2020-2026&film=all-of-a-sudden-2026', external:false},
      frame:{
        path:'assets/films/all-of-a-sudden-2026-daily-20261212.webp', width:1900, height:1265,
        label:'Marie-Lou and Mari at dusk',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-13': {
      externalFilm:{key:'2020-2026/all-of-a-sudden-2026', slug:'all-of-a-sudden-2026', title:'All of a Sudden', year:2026, href:'awards.html?edition=2020-2026&film=all-of-a-sudden-2026', external:false},
      frame:{
        path:'assets/films/all-of-a-sudden-2026-daily-20261212.webp', width:1900, height:1265,
        label:'Marie-Lou and Mari at dusk',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-14': {
      externalFilm:{key:'2020-2026/mother-mary-2026', slug:'mother-mary-2026', title:'Mother Mary', year:2026, href:'awards.html?edition=2020-2026&film=mother-mary-2026', external:false},
      frame:{
        path:'assets/films/mother-mary-2026-daily-20261214.webp', width:2560, height:1064,
        label:'Mary and Sam in the lamplit studio',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-15': {edition:'2010-2019', film:'la-la-land', frame:{
      path:'assets/films/la-la-land-daily-20261215.webp', width:2559, height:1001,
      label:'Mia and Sebastian under the streetlamp',
      credit:'Film still provided by the curator'
    }},
    '2026-12-16': {edition:'2010-2019', film:'blade-runner-2049', frame:{
      path:'assets/films/blade-runner-2049-curator-frame-20261126-26.webp', width:3840, height:1600,
      label:'K and Joi with the wooden horse',
      credit:'Film still provided by the curator'
    }},
    '2026-12-17': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261217.webp', width:1914, height:803,
      label:'Harkonnen troopers ascending the amber ridge',
      credit:'Film still provided by the curator'
    }},
    '2026-12-18': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261218.webp', width:1918, height:803,
      label:'Silhouette in the Bene Gesserit hall',
      credit:'Film still provided by the curator'
    }},
    '2026-12-19': {
      externalFilm:{key:'2020-2026/dune-part-three', slug:'dune-part-three', title:'Dune: Part Three', year:2026, href:'awards.html?edition=2020-2026&film=dune-part-three', external:false},
      frame:{
        path:'assets/films/dune-part-three-daily-20261219.webp', width:3840, height:2160,
        label:'Fremen warriors by the dark sea',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-20': {
      externalFilm:{key:'2020-2026/dune-part-three', slug:'dune-part-three', title:'Dune: Part Three', year:2026, href:'awards.html?edition=2020-2026&film=dune-part-three', external:false},
      frame:{
        path:'assets/films/dune-part-three-daily-20261220.webp', width:1916, height:874,
        label:'Vision on the sunlit dunes',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-21': {
      externalFilm:{key:'2020-2026/dune-part-three', slug:'dune-part-three', title:'Dune: Part Three', year:2026, href:'awards.html?edition=2020-2026&film=dune-part-three', external:false},
      frame:{
        path:'assets/films/dune-part-three-daily-20261221.webp', width:3840, height:2160,
        label:'Alia beneath the temple dome',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-22': {
      externalFilm:{key:'2020-2026/dune-part-three', slug:'dune-part-three', title:'Dune: Part Three', year:2026, href:'awards.html?edition=2020-2026&film=dune-part-three', external:false},
      frame:{
        path:'assets/films/dune-part-three-daily-20261222.webp', width:1800, height:1000,
        label:'The imperial court at the monolith gate',
        credit:'Film still provided by the curator'
      }
    },
    '2026-12-23': {edition:'2010-2019', film:'the-souvenir', scoreFilm:{slug:'dune-part-three', title:'Dune: Part Three'}, frame:{
      path:'assets/films/the-souvenir-daily-20261223.webp', width:3840, height:2214,
      variants:[[640,360],[960,554],[1280,738],[1920,1107],[2560,1476]].map(([width,height])=>({src:'assets/films/responsive/the-souvenir-daily-20261223-'+width+'w.webp',width,height})).concat([{src:'assets/films/the-souvenir-daily-20261223.webp',width:3840,height:2214}]),
      label:'Julie and Anthony at the candlelit dinner table',
      credit:'Film still provided by the curator'
    }},
    '2026-12-24': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261219.webp', width:1525, height:858,
      label:'Paul and Chani on the dune crest',
      credit:'Film still provided by the curator'
    }},
    '2026-12-25': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261225.webp', width:1344, height:756,
      variants:[[640,360],[960,540],[1280,720]].map(([width,height])=>({src:'assets/films/responsive/dune-part-two-daily-20261225-'+width+'w.webp',width,height})).concat([{src:'assets/films/dune-part-two-daily-20261225.webp',width:1344,height:756}]),
      label:'Lady Jessica walking into the golden desert sunrise',
      credit:'Film still provided by the curator'
    }},
    '2026-12-26': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261226.webp', width:1600, height:900,
      variants:[[640,360],[960,540],[1280,720]].map(([width,height])=>({src:'assets/films/responsive/dune-part-two-daily-20261226-'+width+'w.webp',width,height})).concat([{src:'assets/films/dune-part-two-daily-20261226.webp',width:1600,height:900}]),
      label:'Paul and Chani against the pale Arrakis sky',
      credit:'Film still provided by the curator'
    }},
    '2026-12-27': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261227.webp', width:1914, height:801,
      variants:[[640,268],[960,402],[1280,536]].map(([width,height])=>({src:'assets/films/responsive/dune-part-two-daily-20261227-'+width+'w.webp',width,height})).concat([{src:'assets/films/dune-part-two-daily-20261227.webp',width:1914,height:801}]),
      label:'Reverend Mother Jessica among the Fremen',
      credit:'Film still provided by the curator'
    }},
    '2026-12-28': {edition:'2020-2026', film:'dune-part-two', frame:{
      path:'assets/films/dune-part-two-daily-20261228.webp', width:2041, height:1045,
      variants:[[640,328],[960,492],[1280,655],[1920,983]].map(([width,height])=>({src:'assets/films/responsive/dune-part-two-daily-20261228-'+width+'w.webp',width,height})).concat([{src:'assets/films/dune-part-two-daily-20261228.webp',width:2041,height:1045}]),
      label:'Paul and Chani on the ridge at dusk',
      credit:'Film still provided by the curator'
    }},
    '2026-12-29': {
      externalFilm:{key:'2010-2019/a-short-film-about-love', slug:'a-short-film-about-love', title:'A Short Film About Love', year:1988, href:'awards.html?edition=2010-2019&film=a-short-film-about-love', external:false},
      frame:{
        path:'assets/films/a-short-film-about-love-red-cover.jpg', width:1024, height:576,
        label:'Tomek and Magda by the red glass window',
        credit:'Film still provided by the curator'
      }
    },
    '2027-01-02': {
      externalFilm:{key:'2020-2026/the-only-living-pickpocket-in-new-york', slug:'the-only-living-pickpocket-in-new-york', title:'The Only Living Pickpocket in New York', year:2026, href:'awards.html?edition=2020-2026&film=the-only-living-pickpocket-in-new-york', external:false},
      frame:{
        path:'assets/films/the-only-living-pickpocket-in-new-york-daily-20270102.webp', width:2559, height:1374,
        variants:[[640,344],[960,515],[1280,687],[1920,1031]].map(([width,height])=>({src:'assets/films/responsive/the-only-living-pickpocket-in-new-york-daily-20270102-'+width+'w.webp',width,height})).concat([{src:'assets/films/the-only-living-pickpocket-in-new-york-daily-20270102.webp',width:2559,height:1374}]),
        label:'Lower Manhattan skyline at dusk',
        credit:'Film still provided by the curator'
      }
    }
  };

  function dailyFrame(archive, date = new Date()) {
    const dateKey=dailyDateKey(date);
    const ordinal = Math.floor(Date.parse(dateKey+'T00:00:00Z') / 86400000);
    const selection = dailyCuratorSelections[dateKey];
    if (selection) {
      const entry = archive.journeys?.find(journey => journey.id === selection.journey)
        ?.entries.find(item => item.film.slug === selection.film);
      const film = selection.externalFilm ?? entry?.film ?? (selection.edition
        ? archive.filmList?.find(item => item.key === `${selection.edition}/${selection.film}`)
        : null);
      const frame = selection.frame ?? entry?.frame;
      if (film && frame) return {film, frame, day:ordinal, scoreFilm:selection.scoreFilm};
    }
    // One film per day before the cycle repeats; each film may supply another
    // still on the next cycle. The result is deterministic across reloads.
    const pool = ranked(archive.filmList.filter(film => film.frames.some(frame => frame.width / frame.height >= 1.5)), 'screening-daily-v1/');
    if (!pool.length) return null;
    const film = pool[((ordinal % pool.length) + pool.length) % pool.length];
    const wide = film.frames.filter(frame => frame.width / frame.height >= 1.5);
    const strongest = wide.filter(frame => frame.width >= 1600);
    const frames = strongest.length ? strongest : wide;
    const frame = frames[hash(`${film.key}/${Math.floor(ordinal / pool.length)}`) % frames.length];
    return {film, frame, day:ordinal};
  }

  function cleanBallot(edition, saved) {
    const votes = {};
    for (const award of edition.awards) {
      const key = saved?.votes?.[award.id];
      if (award.candidates.some(candidate => candidate.key === key)) votes[award.id] = key;
    }
    const cursor = edition.awards.some(award => award.id === saved?.cursor) ? saved.cursor : edition.awards[0]?.id || '';
    return {votes, cursor};
  }

  function ballotSummary(edition, record) {
    const rows = edition.awards.flatMap(award => {
      const picked = award.candidates.find(candidate => candidate.key === record.votes[award.id]);
      const archive = award.candidates.find(candidate => candidate.key === award.archiveKey);
      return picked && archive ? [{award, picked, archive, match:picked.key === archive.key}] : [];
    });
    return {rows, total:rows.length, matches:rows.filter(row => row.match).length, eligible:edition.awards.length};
  }

  // A round is finite, and its saved state can only reference actual matchup
  // IDs and the two films in each matchup. Skip leaves no taste evidence.
  function cleanMatchupRound(archive, saved = null, random = Math.random, firstPair = true) {
    const pairs = new Map(archive.matchups.map(pair=>[pair.id,pair]));
    const validOrder = Array.isArray(saved?.order) && saved.order.length === pairs.size && new Set(saved.order).size === pairs.size && saved.order.every(id=>pairs.has(id));
    if (!validOrder) {
      const ids = [...pairs.keys()];
      const order = firstPair && ids.length ? [ids[0],...shuffle(ids.slice(1),random)] : shuffle(ids,random);
      return {order,index:0,choices:{},complete:false};
    }
    const choices = {};
    for (const id of saved.order) {
      const key = saved.choices?.[id];
      if (pairs.get(id).entries.some(entry=>entry.film.key===key)) choices[id]=key;
    }
    const index = Number.isInteger(saved.index) ? Math.max(0,Math.min(saved.order.length-1,saved.index)) : 0;
    return {order:[...saved.order],index,choices,complete:Boolean(saved.complete)};
  }

  function filmTasteAffinity(film, dimension) {
    const tags = film.tags.filter(tag=>Object.hasOwn(dimension.tags,tag));
    const relevant = unique([...film.wins,...film.mentions].filter(award=>dimension.awards.includes(award.id)),award=>award.id);
    const note=tasteRecommendations[dimension.id]?.[film.slug] || '';
    const score = (note?8:0) + tags.reduce((sum,tag)=>sum+dimension.tags[tag],0) + relevant.reduce((sum,award)=>sum+(film.wins.some(win=>win.id===award.id)?2:1),0);
    const evidence = [...tags.sort((a,b)=>dimension.tags[b]-dimension.tags[a]), ...relevant.map(award=>award.name)].slice(0,2);
    return {score,evidence,note};
  }

  function matchupSummary(archive, round) {
    const pairs = new Map(archive.matchups.map(pair=>[pair.id,pair]));
    const choices = round?.choices || {};
    const order = Array.isArray(round?.order) ? round.order : [...pairs.keys()];
    const picks = unique(order).flatMap(id=>{
      const pair=pairs.get(id), selection=pair?.entries.find(entry=>entry.film.key===choices[id]);
      return selection ? [{...selection,pair}] : [];
    });
    const eligible=pairs.size;
    if (!picks.length) return {picks,total:0,eligible,traits:[],profile:null,representative:null,recommendations:[]};

    // Compare what the viewer chose with the alternatives they actually saw.
    // Normalize availability so a trait offered more often can't win merely
    // by appearing in more curated matchups. A primary trait has three votes,
    // a secondary one has one, and sparse evidence receives less weight.
    const weight=(entry,id)=>entry.taste.primary===id?3:entry.taste.secondary===id?1:0;
    const traits=Object.entries(tasteDimensions).map(([id,dimension])=>{
      const support=picks.reduce((sum,pick)=>sum+weight(pick,id),0);
      const opportunity=picks.reduce((sum,pick)=>sum+Math.max(...pick.pair.entries.map(entry=>weight(entry,id))),0);
      const primary=picks.filter(pick=>pick.taste.primary===id).length;
      const score=opportunity&&support ? (support+.5)/(opportunity+1.5) * support/(support+2) : 0;
      const evidence=picks.find(pick=>pick.taste.primary===id) || picks.find(pick=>pick.taste.secondary===id);
      return {id,...dimension,support,primary,score,evidence};
    }).filter(trait=>trait.support>0).sort((a,b)=>b.score-a.score || b.support-a.support || b.primary-a.primary || a.label.localeCompare(b.label)).slice(0,picks.length<4?2:3);
    const profile=traits[0], representative=profile.evidence || picks[0];
    // Recommendations must be different films, with positive, verifiable
    // affinities from this archive's topics and award mentions. No film is
    // inferred to be unseen. The cards simply connect to other archive films.
    const compared = new Set(archive.matchups.flatMap(pair=>pair.entries.map(entry=>normal(entry.film.title))));
    const pool=archive.filmList.filter(film=>!compared.has(normal(film.title)) && film.poster);
    const recommended=new Set();
    const recommendations=[];
    for (const target of traits) {
      const options=pool.filter(film=>!recommended.has(normal(film.title))).map(film=>{
        const affinity=filmTasteAffinity(film,target);
        const combined=traits.reduce((sum,trait)=>sum+filmTasteAffinity(film,trait).score*trait.score,0);
        return {film,trait:target,evidence:affinity.evidence,note:affinity.note,fit:affinity.score,score:affinity.score*3+combined};
      }).filter(item=>item.fit>0).sort((a,b)=>b.score-a.score || a.film.title.localeCompare(b.film.title));
      if (options[0]) { recommendations.push(options[0]); recommended.add(normal(options[0].film.title)); }
    }
    // A short round can still supply three distinct suggestions, with a
    // different title rather than fabricating another trait.
    if (recommendations.length<3) {
      const extra=pool.filter(film=>!recommended.has(normal(film.title))).map(film=>{
        const affinity=filmTasteAffinity(film,profile);return {film,trait:profile,evidence:affinity.evidence,note:affinity.note,fit:affinity.score};
      }).filter(item=>item.fit>0).sort((a,b)=>b.fit-a.fit || a.film.title.localeCompare(b.film.title));
      recommendations.push(...extra.slice(0,3-recommendations.length));
    }
    return {picks,total:picks.length,eligible,traits,profile,representative,recommendations};
  }

  function connectionFilms(archive, filmKeyValue, limit = 3) {
    const current = archive.films.get(filmKeyValue);
    if (!current) return [];
    const relatedJourneys = archive.journeys.filter(journey=>journey.entries.some(entry=>entry.film.key===current.key));
    const currentPairs = archive.matchups.filter(pair=>pair.entries.some(entry=>entry.film.key===current.key));
    const currentCategories = new Set([...current.wins,...current.mentions].map(award=>award.id).filter(id=>!negativeAwards.has(id)&&id!=='best-picture'));
    const candidates = archive.filmList.filter(film=>film.key!==current.key && normal(film.title)!==normal(current.title)).map(film=>{
      const directPairs = currentPairs.filter(pair=>pair.entries.some(entry=>entry.film.key===film.key));
      const sameJourneys = relatedJourneys.filter(journey=>journey.entries.some(entry=>entry.film.key===film.key));
      const sharedTags = current.tags.filter(tag=>film.tags.includes(tag));
      const sharedCategories = unique([...film.wins,...film.mentions].filter(award=>currentCategories.has(award.id)),award=>award.id);
      const score = directPairs.length*13 + sameJourneys.length*9 + sharedTags.length*2 + sharedCategories.length*1.15;
      const reason = directPairs[0]?.theme || sameJourneys[0]?.title || sharedTags.slice(0,2).join(' · ') || sharedCategories[0]?.name;
      return {film,reason,score:score+(film.editionId!==current.editionId ? .45 : 0),relevant:score>0};
    }).filter(item=>item.relevant && item.reason).sort((a,b)=>b.score-a.score || a.film.title.localeCompare(b.film.title));
    const result = candidates.slice(0,limit);
    const cross = candidates.find(candidate=>candidate.film.editionId!==current.editionId);
    if (result.length && cross && !result.some(item=>item.film.editionId!==current.editionId)) result[result.length-1]=cross;
    return result;
  }

  function normalizeFilmTitle(value, {keepHyphenJoined = false} = {}) {
    let str = String(value ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’`]/g, '');
    if (keepHyphenJoined) str = str.replace(/([a-z0-9])-([a-z0-9])/g, '$1$2');
    str = str
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\bvolume\b/g, 'vol')
      .replace(/\b(part|vol|episode)\s+(?:ii|two)\b/g, '$1 2')
      .replace(/\b(part|vol|episode)\s+(?:iii|three)\b/g, '$1 3')
      .replace(/\b(part|vol|episode)\s+(?:iv|four)\b/g, '$1 4')
      .replace(/\b(part|vol|episode)\s+(?:v|five)\b/g, '$1 5')
      .replace(/\b(part|vol|episode)\s+(?:i|one)\b/g, '$1 1')
      .replace(/\s+/g, ' ')
      .trim();
    return str;
  }

  function stripLeadingArticle(norm) {
    const stripped = norm.replace(/^(?:the|a|an|le|la|les)\s+/, '').trim();
    return stripped.length >= 2 ? stripped : norm;
  }

  function titleTargetForms(title, aliases = [], year = '') {
    const forms = new Set();
    const rawList = [title, ...(aliases || [])].filter(Boolean);
    for (const raw of rawList) {
      for (const keepHyphenJoined of [false, true]) {
        const base = normalizeFilmTitle(raw, {keepHyphenJoined});
        if (!base) continue;
        forms.add(base);
        forms.add(stripLeadingArticle(base));
      }
    }
    if (year) {
      const y = String(year);
      for (const existing of [...forms]) {
        if (existing !== y) forms.add(`${existing} ${y}`);
      }
    }
    return [...forms];
  }

  function editDistance(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const dp = Array.from({length: m + 1}, () => new Uint16Array(n + 1));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = val;
      }
    }
    return dp[m][n];
  }

  function matchFragmentGuess(archive, question, rawInput) {
    const trimmed = String(rawInput ?? '').trim();
    if (!trimmed) return {matched: false, reason: 'empty'};
    const guessForms = unique([
      normalizeFilmTitle(trimmed, {keepHyphenJoined: false}),
      normalizeFilmTitle(trimmed, {keepHyphenJoined: true})
    ].flatMap(g => g ? [g, stripLeadingArticle(g)] : []));
    if (!guessForms.length) return {matched: false, reason: 'empty'};

    const targets = titleTargetForms(question.film.title, question.aliases, question.film.year);
    const targetSet = new Set(targets);
    for (const g of guessForms) {
      if (targetSet.has(g)) return {matched: true, exact: true, distance: 0};
    }

    // Never fuzzy-accept the exact title of a different film in the catalog (e.g. sequel/prequel).
    const otherFilms = (archive?.catalogDirectory ?? []).filter(item => item.key !== question.film.key && normal(item.title) !== normal(question.film.title));
    for (const other of otherFilms) {
      const otherForms = titleTargetForms(other.title, other.aliases, other.year);
      if (guessForms.some(g => otherForms.includes(g))) {
        return {matched: false, reason: 'other-film'};
      }
    }

    let bestDist = Infinity;
    let bestTarget = '';
    for (const g of guessForms) {
      for (const t of targets) {
        if (t.length <= 4) continue;
        if (Math.abs(g.length - t.length) > 3) continue;
        const d = editDistance(g, t);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = t;
        }
      }
    }
    if (!Number.isFinite(bestDist)) return {matched: false, reason: 'mismatch'};
    const len = bestTarget.length;
    const maxAllowed = len <= 4 ? 0 : len <= 9 ? 1 : len <= 18 ? 2 : 3;
    if (bestDist > maxAllowed) return {matched: false, reason: 'mismatch'};
    const similarity = 1 - bestDist / Math.max(len, guessForms[0].length);
    if (len >= 10 && similarity < 0.8) return {matched: false, reason: 'mismatch'};

    // Reject if another known film is strictly closer to the typed string.
    for (const other of otherFilms) {
      for (const oForm of titleTargetForms(other.title, other.aliases)) {
        if (Math.abs(guessForms[0].length - oForm.length) > 2) continue;
        if (editDistance(guessForms[0], oForm) < bestDist) {
          return {matched: false, reason: 'ambiguous'};
        }
      }
    }
    return {matched: true, exact: false, distance: bestDist};
  }

  function searchCatalogTitles(archive, rawQuery, limit = 5) {
    const q = stripLeadingArticle(normalizeFilmTitle(rawQuery));
    if (q.length < 3) return [];
    const directory = archive?.catalogDirectory ?? [];
    const starts = [], includes = [];
    for (const item of directory) {
      const forms = titleTargetForms(item.title, item.aliases);
      if (forms.some(f => f.startsWith(q))) starts.push(item);
      else if (forms.some(f => f.includes(q))) includes.push(item);
    }
    return [...starts, ...includes].slice(0, limit).map(item => ({
      title: item.title,
      year: item.year
    }));
  }

  function drawFragmentsQuestions(archive, opts = {}) {
    const {scope = 'all', source = 'all', collection = 'all', genre = 'all', director = 'all', format = 'all', playerCount = 1, perPlayer = 5, random = Math.random, history = {}, excludeKeys = null, excludeFilms = null, allowCycleRollover = true} = opts;
    const pool = quizPool(archive, 'fragments', {scope, source, collection, genre, director, format, random});
    const count = Math.max(1, playerCount);
    const totalNeeded = Math.max(0, perPlayer * count);
    if (!pool.length || !totalNeeded) return [];
    const excluded = excludeKeys instanceof Set ? new Set(excludeKeys) : new Set(excludeKeys || []);
    const exposure = q => Number.isSafeInteger(history[q.key]) && history[q.key] >= 0 ? history[q.key] : 0;
    const picked = [];
    const usedFilms = excludeFilms instanceof Set ? new Set(excludeFilms) : new Set(excludeFilms || []);

    const pickOne = (preferredDifficulty, avoidWord) => {
      let candidates = pool.filter(q => !excluded.has(q.key) && !questionFilmKeys(q).some(k => usedFilms.has(k)));
      if (!candidates.length && allowCycleRollover) {
        candidates = pool.filter(q => !picked.some(p => p.key === q.key));
      }
      if (!candidates.length) return null;
      const floor = Math.min(...candidates.map(exposure));
      const fresh = shuffle(candidates.filter(q => exposure(q) === floor), random);
      const isVisual = q => q.format !== 'word';
      const chosen =
        (preferredDifficulty && avoidWord && fresh.find(q => q.difficulty === preferredDifficulty && isVisual(q))) ||
        (avoidWord && fresh.find(isVisual)) ||
        (preferredDifficulty && fresh.find(q => q.difficulty === preferredDifficulty)) ||
        fresh[0];
      if (!chosen) return null;
      excluded.add(chosen.key);
      for (const k of questionFilmKeys(chosen)) usedFilms.add(k);
      picked.push(chosen);
      return chosen;
    };

    const rounds = Math.ceil(totalNeeded / count);
    for (let r = 0; r < rounds; r++) {
      // Comparable difficulty per round across all players: earlier rounds lean classic, final rounds include challenge.
      const targetDiff = rounds === 1 ? null : (r >= Math.max(1, Math.floor(rounds * 0.6)) ? 'challenge' : 'classic');
      for (let p = 0; p < count && picked.length < totalNeeded; p++) {
        const prevOverall = picked[picked.length - 1];
        const prevForPlayer = r > 0 ? picked[(r - 1) * count + p] : null;
        // Start with a visual fragment and avoid clustering text-only clues back-to-back.
        const avoidWord = format === 'word' ? false : (r === 0 || prevOverall?.format === 'word' || prevForPlayer?.format === 'word');
        if (!pickOne(targetDiff, avoidWord)) break;
      }
    }
    return picked;
  }

  function filterBlindRankings(archive, group = 'all') {
    const all = archive?.blindRankings ?? [];
    if (!group || group === 'all') return all;
    return all.filter(set => {
      const cat = String(set.category || '').toLowerCase();
      if (group === 'directors') return cat.includes('director');
      if (group === 'decades') return cat.includes('decade');
      if (group === 'genres') return cat.includes('genre');
      if (group === 'world') return cat.includes('world');
      if (group === 'themes') return cat.includes('thematic') || cat.includes('unexpected');
      return true;
    });
  }

  function filterSacrifices(archive, group = 'all') {
    const all = archive?.sacrifices ?? [];
    if (!group || group === 'all') return all;
    const genreCats = new Set(['sci-fi triad','crime canon','electric crime','modern romance','literary romance','animation classics','french noir','war & immersion','surreal cinema','edge of your seat']);
    const trilogyCats = new Set(['trilogy dilemma','masked legends','1990s titans']);
    const directorCats = new Set(['director dilemma','oslo & beyond']);
    return all.filter(d => {
      const cat = String(d.category || '').toLowerCase();
      if (group === 'directors') return directorCats.has(cat);
      if (group === 'genres') return genreCats.has(cat);
      if (group === 'trilogies') return trilogyCats.has(cat);
      if (group === 'themes') return !directorCats.has(cat) && !genreCats.has(cat) && !trilogyCats.has(cat);
      return true;
    });
  }

  function gameFilterOptions(archive, mode, currentOpts = {}) {
    const baseOpts = {difficulty: currentOpts.difficulty || 'classic', visualLens: currentOpts.visualLens || 'frame', random: () => 0.42};
    const basePool = quizPool(archive, mode, baseOpts);
    const currentPool = quizPool(archive, mode, {...currentOpts, random: () => 0.42});
    const films = basePool.flatMap(q => q.leftFilm ? [q.leftFilm, q.rightFilm] : (q.films || [q.film])).filter(Boolean);

    // Sources: only show source switcher when both archive and non-archive watched items exist in this game
    const hasArchive = basePool.some(q => q.leftFilm ? (q.leftFilm.inArchive && q.rightFilm.inArchive) : Boolean(q.film?.inArchive));
    const hasNonArchive = basePool.some(q => q.leftFilm ? (!q.leftFilm.inArchive || !q.rightFilm.inArchive) : !q.film?.inArchive);
    const sources = (hasArchive && hasNonArchive) ? sourceFilters : [];

    // Collections: only expose collections with >= 3 genuine questions in this game
    const collections = [['all', 'All Cinema']];
    for (const [key, label] of thematicCollections) {
      if (key === 'all') continue;
      const count = quizPool(archive, mode, {...baseOpts, collection: key}).length;
      if (count >= 3) collections.push([key, `${label} (${count})`]);
    }

    // Genres: only expose genres with >= 3 genuine questions
    const genreCounts = new Map();
    for (const q of basePool) {
      const qGenres = new Set((q.leftFilm ? [...(q.leftFilm.genres || []), ...(q.rightFilm.genres || [])] : (q.film?.genres || [])));
      for (const g of qGenres) genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
    }
    const genres = [['all', 'All Genres'], ...[...genreCounts.entries()]
      .filter(([, n]) => n >= 3)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([g, n]) => [g, `${g} (${n})`])];

    // Directors: only expose directors with >= 3 genuine questions
    const dirCounts = new Map();
    for (const q of basePool) {
      const qDirs = new Set((q.leftFilm ? [...(q.leftFilm.directors || []), ...(q.rightFilm.directors || [])] : (q.film?.directors || [])));
      for (const d of qDirs) dirCounts.set(d, (dirCounts.get(d) || 0) + 1);
    }
    const directors = [['all', 'All Directors'], ...[...dirCounts.entries()]
      .filter(([, n]) => n >= 3)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([d, n]) => [d, `${d} (${n})`])];

    return {
      totalBase: basePool.length,
      eligibleCount: currentPool.length,
      sources,
      collections: collections.length > 1 ? collections : [],
      genres: genres.length > 1 ? genres : [],
      directors: directors.length > 1 ? directors : []
    };
  }

  const cinemaNightBankCache = new WeakMap();
  const nightModeIds = cinemaNightModes.map(([id]) => id);
  const nightModeLabels = Object.fromEntries(cinemaNightModes.map(([id, label]) => [id, label]));

  function activeNightModes(modes) {
    return Array.isArray(modes) && modes.length ? nightModeIds.filter(id => modes.includes(id)) : nightModeIds;
  }

  function nightExposure(history, key) {
    const count = history[key];
    return Number.isSafeInteger(count) && count >= 0 ? count : 0;
  }

  // The complete, unfiltered bank defines the cycle. A theme, player count or
  // game selection cannot restart it prematurely. Shared IDs use Challenge;
  // Classic contributes only questions absent from Challenge.
  function cinemaNightBank(archive) {
    let bank = cinemaNightBankCache.get(archive);
    if (!bank) {
      const challenge = new Set(), keys = new Set();
      for (const mode of nightModeIds) {
        for (const q of quizPool(archive, mode, {difficulty: 'challenge', random: () => 0.42})) {
          challenge.add(q.key);
          keys.add(q.key);
        }
        for (const q of quizPool(archive, mode, {difficulty: 'classic', random: () => 0.42})) keys.add(q.key);
      }
      bank = {keys: [...keys], challenge};
      cinemaNightBankCache.set(archive, bank);
    }
    return bank;
  }

  function cinemaNightCycle(archive, history = {}, deferred = {}) {
    const bank = cinemaNightBank(archive);
    const pending = new Set(Object.keys(deferred).filter(key => deferred[key] > 0 && deferred[key] === nightExposure(history, key)));
    const exposure = key => nightExposure(history, key) - Number(pending.has(key));
    const floor = bank.keys.length ? Math.min(...bank.keys.map(exposure)) : 0;
    const remaining = bank.keys.filter(key => exposure(key) === floor);
    const unseen = remaining.filter(key => !pending.has(key));
    const remainingKeys = new Set(remaining);
    const queue = [...pending].filter(key => remainingKeys.has(key));
    // Skipped questions stay at the end of this cycle and do not advance it.
    const deferredPhase = !unseen.length && queue.length > 0;
    const fresh = new Set(deferredPhase ? queue : unseen);
    return {cycle: floor + 1, total: bank.keys.length, remaining: remaining.length, fresh, deferredPhase, queueOrder: new Map(queue.map((key, index) => [key, index]))};
  }

  function freshNightPools(archive, modes, filter, random, cycle) {
    const {challenge} = cinemaNightBank(archive);
    const options = {scope: 'all', category: 'all', ...filter, random};
    return new Map(modes.map(mode => [mode, {
      challenge: quizPool(archive, mode, {...options, difficulty: 'challenge'}).filter(q => cycle.fresh.has(q.key)),
      classic: quizPool(archive, mode, {...options, difficulty: 'classic'}).filter(q => !challenge.has(q.key) && cycle.fresh.has(q.key))
    }]));
  }

  function freshNightBatch(pool, count, usedKeys, usedFilms, random, cycle) {
    const batch = [], batchFilms = new Set();
    const ordered = cycle.deferredPhase ? [...pool].sort((a,b) => cycle.queueOrder.get(a.key) - cycle.queueOrder.get(b.key)) : shuffle(pool, random);
    for (const question of ordered) {
      const keys = questionFilmKeys(question);
      if (usedKeys.has(question.key) || keys.some(key => usedFilms.has(key) || batchFilms.has(key))) continue;
      batch.push(question);
      keys.forEach(key => batchFilms.add(key));
      if (batch.length === count) return batch;
    }
    return [];
  }

  function cinemaNightMaxRounds(archive, {modes = null, playerCount = 2, source = 'all', collection = 'all', genre = 'all', director = 'all', history = {}, deferred = {}} = {}) {
    const activeModes = activeNightModes(modes);
    const cycle = cinemaNightCycle(archive, history, deferred);
    const filter = {source, collection, genre, director};
    const pools = freshNightPools(archive, activeModes, filter, () => 0.42, cycle);
    const activeModeCounts = Object.fromEntries([...pools].map(([mode, pool]) => [mode, pool.challenge.length + pool.classic.length]));
    const totalEligible = Object.values(activeModeCounts).reduce((sum, count) => sum + count, 0);
    const sample = drawCinemaNightQuestions(archive, {modes: activeModes, playerCount, perPlayer: 12, ...filter, history, deferred, random: () => 0.42});
    return {maxRounds: playerCount > 0 ? Math.floor(sample.length / playerCount) : 0, totalEligible, activeModeCounts, cycle: cycle.cycle, remaining: cycle.remaining, total: cycle.total};
  }

  function drawCinemaNightQuestions(archive, {modes = null, playerCount = 2, perPlayer = 5, source = 'all', collection = 'all', genre = 'all', director = 'all', random = Math.random, history = {}, deferred = {}} = {}) {
    const activeModes = activeNightModes(modes);
    if (!activeModes.length || perPlayer <= 0 || playerCount <= 0) return [];
    const cycle = cinemaNightCycle(archive, history, deferred);
    const pools = freshNightPools(archive, activeModes, {source, collection, genre, director}, random, cycle);
    const rotation = shuffle(activeModes, random);
    const usage = new Map(activeModes.map(mode => [mode, 0]));
    const usedKeys = new Set(), usedFilms = new Set(), questions = [];

    for (let round = 0; round < perPlayer; round++) {
      // About three of every ten rounds are reserved for unique Classic IDs.
      // All players in a round receive the same game type and difficulty.
      const classicTurn = Math.round((round + 1) * 0.3) > Math.round(round * 0.3);
      const levels = classicTurn ? ['classic', 'challenge'] : ['challenge', 'classic'];
      let selected = null;
      for (const level of levels) {
        const orderedModes = [...rotation].sort((a, b) => {
          const byUsage = usage.get(a) - usage.get(b);
          if (byUsage || level === 'classic') return byUsage;
          // Reserve modes with unique Classic questions for those rounds when possible.
          return Number(pools.get(a).classic.length >= playerCount) - Number(pools.get(b).classic.length >= playerCount);
        });
        for (const mode of orderedModes) {
          const batch = freshNightBatch(pools.get(mode)[level], playerCount, usedKeys, usedFilms, random, cycle);
          if (!batch.length) continue;
          if (!selected || (cycle.deferredPhase && cycle.queueOrder.get(batch[0].key) < cycle.queueOrder.get(selected.batch[0].key))) selected = {mode, level, batch};
          if (!cycle.deferredPhase) break;
        }
        if (selected && !cycle.deferredPhase) break;
      }
      if (!selected) break; // Finish at a fair round boundary, never recycle early.
      usage.set(selected.mode, usage.get(selected.mode) + 1);
      for (const q of selected.batch) {
        usedKeys.add(q.key);
        questionFilmKeys(q).forEach(key => usedFilms.add(key));
        questions.push({...q, nightMode: selected.mode, nightModeLabel: nightModeLabels[selected.mode], nightDifficulty: selected.level, maxPoints: 4});
      }
    }
    return questions;
  }

  function finalCutMaxWager(score) {
    const balance = Math.max(0, Math.floor(Number(score) || 0));
    return balance > 0 ? Math.max(1, Math.floor(balance / 2)) : 0;
  }

  function drawSingleNightQuestion(pools, modeOrder, usedKeys, usedFilms, random, cycle) {
    let selected = null;
    for (const level of ['challenge', 'classic']) {
      for (const mode of modeOrder) {
        const [chosen] = freshNightBatch(pools.get(mode)[level], 1, usedKeys, usedFilms, random, cycle);
        if (!chosen) continue;
        if (!selected || (cycle.deferredPhase && cycle.queueOrder.get(chosen.key) < cycle.queueOrder.get(selected.key))) selected = {...chosen, nightMode: mode, nightModeLabel: nightModeLabels[mode], nightDifficulty: level};
        if (!cycle.deferredPhase) break;
      }
      if (selected && !cycle.deferredPhase) break;
    }
    if (selected) {
      usedKeys.add(selected.key);
      questionFilmKeys(selected).forEach(key => usedFilms.add(key));
    }
    return selected;
  }

  function drawFinalCutQuestions(archive, {modes = null, excludeKeys = null, excludeFilms = null, count = 2, source = 'all', collection = 'all', genre = 'all', director = 'all', random = Math.random, history = {}, deferred = {}} = {}) {
    const validModes = cinemaNightModes.map(([id]) => id);
    const preferred = Array.isArray(modes) && modes.length
      ? modes.filter(m => validModes.includes(m))
      : validModes;
    const modeOrder = [
      ...shuffle(preferred, random),
      ...shuffle(validModes.filter(m => !preferred.includes(m)), random)
    ];
    const usedKeys = excludeKeys instanceof Set ? new Set(excludeKeys) : new Set(excludeKeys || []);
    const usedFilms = excludeFilms instanceof Set ? new Set(excludeFilms) : new Set(excludeFilms || []);
    const cycle = cinemaNightCycle(archive, history, deferred);
    const pools = freshNightPools(archive, modeOrder, {source, collection, genre, director}, random, cycle);
    const picked = [];
    const usedModes = new Set();

    while (picked.length < count) {
      const q = drawSingleNightQuestion(pools, modeOrder.filter(mode => !usedModes.has(mode)), usedKeys, usedFilms, random, cycle)
        || drawSingleNightQuestion(pools, modeOrder, usedKeys, usedFilms, random, cycle);
      if (!q) break;
      picked.push({...q, finalCut: true});
      usedModes.add(q.nightMode);
    }
    return picked;
  }

  function drawTiebreakerQuestion(archive, {modes = null, excludeKeys = null, excludeFilms = null, source = 'all', collection = 'all', genre = 'all', director = 'all', random = Math.random, history = {}, deferred = {}} = {}) {
    const validModes = cinemaNightModes.map(([id]) => id);
    const preferred = Array.isArray(modes) && modes.length
      ? modes.filter(m => validModes.includes(m))
      : validModes;
    const modeOrder = [
      ...shuffle(preferred, random),
      ...shuffle(validModes.filter(m => !preferred.includes(m)), random)
    ];
    const usedKeys = excludeKeys instanceof Set ? new Set(excludeKeys) : new Set(excludeKeys || []);
    const usedFilms = excludeFilms instanceof Set ? new Set(excludeFilms) : new Set(excludeFilms || []);
    const cycle = cinemaNightCycle(archive, history, deferred);
    const pools = freshNightPools(archive, modeOrder, {source, collection, genre, director}, random, cycle);
    const q = drawSingleNightQuestion(pools, modeOrder, usedKeys, usedFilms, random, cycle);
    return q ? {...q, tiebreaker: true} : null;
  }

  const filmAmbience = {
    'dune-part-two': {
      title: 'A Time of Quiet',
      shortTitle: 'A Time of Quiet',
      composer: 'Hans Zimmer',
      src: 'assets/audio/dune-part-two-quiet.m4a',
      loopStart: 4.8,
      loopEnd: 96.832494,
      art: 'assets/films/dune-part-two-poster.webp',
      rights: 'Score excerpt · © Warner Bros. / Legendary / WaterTower Music'
    },
    'dune-part-three': {
      title: 'Desert Chant — Humming',
      shortTitle: 'Desert Chant',
      composer: 'Hans Zimmer',
      src: 'assets/audio/dune-part-three-desert-chant.m4a',
      loopEnd: 58.941995,
      art: 'assets/films/dune-part-three-shelf-poster.webp',
      rights: 'Score excerpt · © Warner Bros. / Legendary / WaterTower Music'
    }
  };
  function ambienceFor(film) {
    if (!film) return null;
    const slug = typeof film === 'string' ? film : film.slug;
    return slug ? (filmAmbience[slug] || null) : null;
  }
  function dailyAmbienceFor(date = new Date()) {
    const realKey = dailyDateKey(date);
    const earlyRelease = {
      '2026-12-18': '2026-12-19',
      '2026-12-23': '2026-12-24'
    };
    const sel = dailyCuratorSelections[earlyRelease[realKey] || realKey];
    if (!sel) return null;
    const slug = sel.scoreFilm?.slug || sel.externalFilm?.slug || sel.film || '';
    return slug ? ambienceFor(slug) : null;
  }

  const API = {
    makeArchive, makeQuiz, drawQuizQuestions, drawFragmentsQuestions, drawCinemaNightQuestions,
    cinemaNightMaxRounds, cinemaNightCycle, finalCutMaxWager, drawFinalCutQuestions, drawTiebreakerQuestion,
    quizPool, gameFilterOptions, filterBlindRankings, filterSacrifices, filmInCollection, filmMatchesFilters,
    dailyFrame, dailyDateKey, dailyQuiz, nextGamePuzzle, ambienceFor, dailyAmbienceFor,
    cleanBallot, ballotSummary, cleanMatchupRound, matchupSummary, connectionFilms,
    normalizeFilmTitle, matchFragmentGuess, searchCatalogTitles, questionFilmKeys,
    memoryTypes, paletteScopes, fragmentScopes, sourceFilters, thematicCollections,
    fragmentFormatFilters, castTierFilters, ratingGapFilters, rankingCategoryFilters, sacrificeCategoryFilters,
    themedNights, cinemaNightModes, dailyMixEligibleModes, shuffle
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else window.ArchiveScreeningData = API;
})();
