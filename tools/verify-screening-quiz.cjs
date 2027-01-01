const assert = require('node:assert/strict');
const data = require('../1-Site/screening-data.js');
const bank = require('../1-Site/screening-challenge-bank.js');
const games = require('../1-Site/screening-games-bank.js');
const catalog = require('../1-Site/content/catalog.json');
const media = require('../1-Site/content/artwork-variants.json');
const archive = data.makeArchive(catalog.editions.map(edition=>({
  edition, data:require('../1-Site/content/'+edition.id+'.json'), media
})));
const counts = {};
const run = (mode, difficulty, scope='all', category='all') => {
  const options = {scope,category,difficulty};
  const pool = data.quizPool(archive,mode,options);
  const keys = new Set(pool.map(q=>q.key)), history = {};
  assert.equal(keys.size,pool.length);
  assert.ok(pool.length>0, JSON.stringify({mode,...options}));
  const choiceCount = difficulty==='classic'?3:4;
  for (const q of pool) {
    assert.equal(q.choices.length,choiceCount);
    assert.equal(new Set(q.choices.map(c=>c.key)).size,choiceCount);
    assert.equal(q.choices.filter(c=>c.key===q.correct.key).length,1);
    if (scope!=='all') assert.equal(q.film.editionId,scope);
    if (category!=='all') assert.equal(q.subtype,category);
  }
  let remaining = pool.length;
  while (remaining) {
    const round = data.makeQuiz(archive,mode,{...options,history});
    assert.equal(round.length,Math.min(remaining,5));
    for (const q of round) {
      assert.ok(keys.has(q.key));
      assert.equal(history[q.key],undefined,'Question repeated before cycle ended');
      history[q.key]=1;
    }
    remaining-=round.length;
  }
  const restart = data.makeQuiz(archive,mode,{...options,history});
  assert.equal(restart.length,Math.min(pool.length,5));
  assert.ok(restart.every(q=>history[q.key]===1));
  return pool.length;
};
for (const difficulty of ['classic','challenge']) {
  counts[difficulty]={};
  for (const mode of ['frame','memory','signature','winner']) {
    counts[difficulty][mode]=run(mode,difficulty);
    for (const edition of catalog.editions) run(mode,difficulty,edition.id);
  }
  for (const category of data.memoryTypes) counts[difficulty][category]=run('memory',difficulty,'all',category);
}
const hardCount=Object.values(games.hardFrames).flat().reduce((total,row)=>total+row[1].length,0);
assert.equal(counts.challenge.frame,hardCount);
assert.equal(counts.challenge.signature,games.signatures.length);
assert.ok(data.quizPool(archive,'memory',{difficulty:'challenge'}).every(q=>q.subtype!=='signature'));
assert.ok(data.quizPool(archive,'signature',{difficulty:'challenge'}).every(q=>q.subtype==='signature'));
assert.equal(counts.challenge.pair,games.pairs.length);
const strict=data.quizPool(archive,'frame',{difficulty:'challenge'}), classic=data.quizPool(archive,'frame',{difficulty:'classic'});
assert.ok(strict.every(question=>question.hard===true));
assert.ok(strict.every(question=>classic.some(item=>item.key===question.key)));
for(const [slug,label] of [['manchester-by-the-sea','On the boat'],['moneyball','The conversation in the clubhouse'],['before-midnight','The hotel room'],['her','Theodore alone above the city']]){
  assert.ok(classic.some(q=>q.film.slug===slug&&q.frame.label===label));
  assert.ok(!strict.some(q=>q.film.slug===slug&&q.frame.label===label),'An easy example leaked into Challenge');
}
assert.equal(archive.editor.length,games.editor.length);
assert.ok(!archive.editor.some(puzzle=>['thelma-2017','moonlight-2016'].includes(puzzle.film.slug)));
for(const slug of ['the-dark-knight-rises','dune-2021','dune-part-two','avengers-infinity-war','avengers-endgame','the-wolf-of-wall-street','coco-2017','your-name'])assert.ok(archive.editor.some(puzzle=>puzzle.film.slug===slug));
assert.equal(archive.connections.length,games.connections.length);
assert.equal(archive.doubleFeatures.length,games.pairs.length);
for(const puzzle of archive.editor){
  assert.ok(puzzle.frames.length>=3&&puzzle.frames.length<=4);
  assert.equal(new Set(puzzle.frames.map(item=>item.frame.path)).size,puzzle.frames.length);
}
for(const puzzle of archive.connections){
  assert.equal(puzzle.groups.length,3);
  assert.ok(puzzle.groups.every(group=>group.films.length===3));
  assert.equal(new Set(puzzle.groups.flatMap(group=>group.films.map(film=>film.key))).size,9);
}
for(const pair of data.quizPool(archive,'memory',{category:'pair',difficulty:'challenge'})){
  assert.equal(pair.answerKind,'pair');
  assert.equal(pair.films.length,2);
  assert.ok(pair.explanation&&pair.choices.length===4);
}
assert.ok(archive.doubleFeatures.every(pair=>pair.films[0].key!==pair.films[1].key));
for(const name of ['editor','connections']){
  const history={},pool=archive[name];
  for(let i=0;i<pool.length;i++){
    const puzzle=data.nextGamePuzzle(pool,history);
    assert.equal(history[puzzle.id],undefined);
    history[puzzle.id]=1;
  }
  assert.equal(history[data.nextGamePuzzle(pool,history).id],1);
}
const fs = require('node:fs'), path = require('node:path');
const repoDir = path.join(__dirname, '..'), siteDir = path.join(repoDir, '1-Site');
const localAssetExists = rel => Boolean(rel) && (
  fs.existsSync(path.join(siteDir, rel)) ||
  (/^assets\/films\/[^/]+\.(webp|jpg|png)$/.test(rel) && fs.existsSync(path.join(repoDir, '2-Artwork', 'films', path.basename(rel))))
);
assert.ok(archive.palettes.length>=275, 'Expected at least 275 full-film palettes');
assert.ok(archive.palettes.filter(p=>p.inArchive).length>=75, 'Expected >=75 archive palettes');
assert.ok(archive.palettes.filter(p=>!p.inArchive).length>=200, 'Expected >=200 world-cinema palettes');
assert.ok(archive.palettes.every(p => localAssetExists(p.film.poster)), 'Every palette film must have a local poster');
counts.palette={};
for(const [scope] of data.paletteScopes){
  const pool=data.quizPool(archive,'palette',{scope});
  assert.ok(pool.length>=30, 'Palette scope too small: '+scope);
  if(scope==='archive') assert.ok(pool.length>=55, 'Expected rich set of archive-together palette questions');
  const pKeys=new Set(pool.map(q=>q.key)), pHist={};
  assert.equal(pKeys.size,pool.length);
  for(const q of pool){
    assert.equal(q.answerKind,'palette');
    assert.equal(q.choices.length,3,'Color Palette must always offer 3 connected film cards');
    assert.ok(q.thread?.label && /^(Directed by|Featuring|Music by|Photographed by) /.test(q.thread.label), 'Missing verified credit thread on '+q.key);
    assert.equal(new Set(q.choices.map(c=>c.key)).size,3);
    assert.equal(new Set(q.choices.map(c=>c.label.toLowerCase())).size,3);
    assert.equal(q.choices.filter(c=>c.key===q.correct.key).length,1);
    assert.equal(Buffer.from(q.paletteEntry.stripes,'base64').length,960);
    assert.equal(q.paletteEntry.swatches.length,6);
    if(scope==='archive') assert.ok(q.choices.every(c=>c.inArchive), 'Archive scope choices must all belong to the archive');
    for(const c of q.choices){
      assert.equal(Buffer.from(c.stripes,'base64').length,960);
      assert.ok(localAssetExists(c.poster), 'Missing local poster on choice '+c.key);
    }
  }
  let rem=pool.length;
  while(rem){
    const round=data.makeQuiz(archive,'palette',{scope,history:pHist});
    assert.equal(round.length,Math.min(rem,5));
    for(const q of round){
      assert.equal(pHist[q.key],undefined,'Palette question repeated before cycle ended');
      pHist[q.key]=1;
    }
    rem-=round.length;
  }
  counts.palette[scope]=pool.length;
}
const date='2026-11-28', dailyQuiz=data.dailyQuiz(archive,date);
assert.equal(dailyQuiz.length,5,'Daily Mix must contain 5 questions');
assert.deepEqual(dailyQuiz.map(q=>[q.key,q.choices.map(c=>c.key)]),data.dailyQuiz(archive,date).map(q=>[q.key,q.choices.map(c=>c.key)]),'Daily Mix must be deterministic for a given date');
assert.equal(new Set(dailyQuiz.map(q=>q.dailyModeId)).size,5,'Daily Mix must draw from 5 distinct games');
const eligibleDailyIds=new Set(data.dailyMixEligibleModes.map(([id])=>id));
assert.equal(eligibleDailyIds.size,10,'Expected 10 eligible competitive Daily Mix games');
for (const forbidden of ['ranking','sacrifice','matchup']) {
  assert.ok(!eligibleDailyIds.has(forbidden),'Unscored social game must not appear in Daily Mix: '+forbidden);
}
const checkDailySet = (dayKey) => {
  const qs = data.dailyQuiz(archive, dayKey);
  assert.equal(qs.length, 5, 'Daily Mix length on ' + dayKey);
  assert.equal(new Set(qs.map(q => q.dailyModeId)).size, 5, 'Daily Mix distinct games on ' + dayKey);
  const usedFilmIds = new Set();
  for (const q of qs) {
    assert.ok(eligibleDailyIds.has(q.dailyModeId), 'Unexpected Daily Mix mode ' + q.dailyModeId);
    assert.equal(q.maxPoints, 1, 'Daily Mix must normalize every question to 1 point');
    const fKeys = data.questionFilmKeys(q);
    for (const fk of fKeys) {
      assert.ok(!usedFilmIds.has(fk), 'Repeated film ' + fk + ' in Daily Mix on ' + dayKey);
      usedFilmIds.add(fk);
    }
    if (q.answerKind === 'palette') {
      assert.ok(q.thread?.label && q.choices.length === 3 && q.choices.every(c => localAssetExists(c.poster)));
    }
  }
  return qs;
};
const dailyModesSeen = new Set();
for (let day = 0; day < 30; day++) {
  const key = new Date(Date.parse(date + 'T00:00:00Z') + day * 86400000).toISOString().slice(0, 10);
  checkDailySet(key).forEach(q => dailyModesSeen.add(q.dailyModeId));
}
assert.equal(dailyModesSeen.size, 10, 'Daily Mix should rotate across all 10 eligible competitive games within 30 days');
assert.equal(data.dailyDateKey(new Date('2026-11-28T20:59:59Z')),'2026-11-28');
assert.equal(data.dailyDateKey(new Date('2026-11-28T21:00:00Z')),'2026-11-29');
assert.equal(counts.challenge.details,Object.values(bank.details).flat().length);
for (const [id,rows] of Object.entries(bank.quotes)) for (const [slug,quote] of rows) {
  assert.ok(archive.memory.some(q=>q.film.key===id+'/'+slug&&q.clue.includes(quote)));
}
const history = {};
const first = data.makeQuiz(archive,'memory',{scope:catalog.editions[0].id,category:'dialogue',difficulty:'classic'});
for (const q of first) history[q.key]=1;
const second = data.makeQuiz(archive,'memory',{difficulty:'challenge',history});
assert.ok(second.every(q=>!history[q.key]),'Changing difficulty and category must not reset seen questions');
const narrow = data.makeQuiz(archive,'frame',{scope:catalog.editions[0].id,difficulty:'classic'});
const shared = Object.fromEntries(narrow.map(q=>[q.key,1]));
assert.ok(data.makeQuiz(archive,'frame',{difficulty:'challenge',history:shared}).every(q=>!shared[q.key]));
const schedule=[
  ['2026-11-28T12:00:00+03:00','chungking-express',1994],
  ['2026-11-29T00:00:00+03:00','dark-city',1998]
];
for(const [date,slug,year] of schedule){
  const daily=data.dailyFrame(archive,new Date(date));
  assert.equal(daily.film.slug,slug);assert.equal(daily.film.year,year);assert.equal(daily.film.external,true);
  assert.ok(daily.frame.path.includes('daily-'+slug));
  assert.ok(daily.frame.variants.some(v=>v.width===640));
}
const today=data.dailyFrame(archive,new Date('2026-11-30T00:00:00+03:00'));
assert.equal(today.film.slug,'three-colours-red');assert.equal(today.film.year,1994);assert.ok(!today.film.external);
assert.equal(today.frame.path,'assets/films/three-colours-red-daily-20261201.png');
assert.equal(data.dailyFrame(archive,new Date('2026-11-28T20:59:59Z')).film.slug,'chungking-express');
assert.equal(data.dailyFrame(archive,new Date('2026-11-28T21:00:00Z')).film.slug,'dark-city');
const decSchedule=[
  ['2026-12-01','anna-karenina-2012'],['2026-12-02','phantom-thread'],['2026-12-03','past-lives'],
  ['2026-12-04','succession'],['2026-12-05','le-samourai'],['2026-12-06','succession'],
  ['2026-12-07','the-count-of-monte-cristo-2024'],['2026-12-08','three-colours-red'],['2026-12-09','f1-2025'],
  ['2026-12-10','succession'],['2026-12-11','blade-runner-2049'],['2026-12-12','all-of-a-sudden-2026'],
  ['2026-12-13','all-of-a-sudden-2026'],['2026-12-14','mother-mary-2026'],['2026-12-15','la-la-land'],
  ['2026-12-16','blade-runner-2049'],['2026-12-17','dune-part-two'],['2026-12-18','dune-part-two'],
  ['2026-12-19','dune-part-three'],['2026-12-20','dune-part-three'],['2026-12-21','dune-part-three'],
  ['2026-12-22','dune-part-three'],['2026-12-23','the-souvenir'],['2026-12-24','dune-part-two'],
  ['2026-12-25','dune-part-two'],['2026-12-26','dune-part-two'],['2026-12-27','dune-part-two'],
  ['2026-12-28','dune-part-two'],['2026-12-29','a-short-film-about-love'],
  ['2027-01-02','the-only-living-pickpocket-in-new-york']
];
for(const [d,slug] of decSchedule){
  const item=data.dailyFrame(archive,new Date(d+'T00:00:00+03:00'));
  assert.equal(item.film.slug,slug,d);
  assert.ok(!item.film.external,d);
}
assert.ok(!data.dailyFrame(archive,new Date('2026-12-30T00:00:00+03:00')).film.external);
const multiBatch = data.drawQuizQuestions(archive, 'palette', {scope: 'archive', length: 15, history: {}});
assert.equal(multiBatch.length, 15, '3-player palette match must draw 15 unique questions');
assert.equal(new Set(multiBatch.map(q => q.key)).size, 15);
const excluded = new Set(multiBatch.map(q => q.key));
const multiHistory = Object.fromEntries(multiBatch.map(q => [q.key, 1]));
const [swapped] = data.drawQuizQuestions(archive, 'palette', {scope: 'archive', length: 1, history: multiHistory, excludeKeys: excluded});
assert.ok(swapped && !excluded.has(swapped.key), 'Replacement skip must draw a fresh unseen question');
const eightPlayerBatch = data.drawQuizQuestions(archive, 'palette', {scope: 'all', length: 40, history: {}});
assert.equal(eightPlayerBatch.length, 40, '8-player palette match must draw 40 unique questions');
assert.equal(new Set(eightPlayerBatch.map(q => q.key)).size, 40);

// --- Fragments verification ---
assert.ok(archive.fragments.length >= 100, 'Expected at least 100 curated Fragments entries');
assert.equal(new Set(archive.fragments.map(f => f.id)).size, archive.fragments.length, 'Fragment IDs must be unique');
counts.fragments = {};
for (const [scope] of data.fragmentScopes) {
  const fPool = data.quizPool(archive, 'fragments', {scope});
  assert.ok(fPool.length >= 15, 'Fragments scope too small: ' + scope);
  counts.fragments[scope] = fPool.length;
  for (const q of fPool) {
    assert.equal(q.answerKind, 'fragments');
    assert.equal(q.clues.length, 3);
    assert.equal(q.explanations.length, 3);
    assert.ok(q.explanations.every(e => typeof e === 'string' && e.length >= 10), 'Missing explanation on ' + q.key);
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices.map(c => c.key)).size, 4);
    assert.equal(q.choices.filter(c => c.key === q.correct.key).length, 1);
    for (const clue of q.clues) {
      if (clue.type === 'sticker') assert.ok(archive.fragmentStickers[clue.value], 'Missing sticker ' + clue.value);
      if (clue.type === 'pictogram') assert.ok(archive.fragmentPictograms[clue.value], 'Missing pictogram ' + clue.value);
      if (clue.type === 'emoji' || clue.type === 'sticker') assert.ok(clue.label && clue.label.length >= 2, 'Missing accessible label on ' + q.key);
    }
    assert.ok(localAssetExists(q.film.poster), 'Fragments film missing local poster: ' + q.key);
  }
}
const fmtCounts = {emoji: 0, mixed: 0, sticker: 0, word: 0};
for (const entry of archive.fragments) fmtCounts[entry.format] = (fmtCounts[entry.format] || 0) + 1;
const totalFrags = archive.fragments.length;
const pct = k => (fmtCounts[k] / totalFrags) * 100;
assert.ok(pct('emoji') >= 46 && pct('emoji') <= 54, 'Expected ~50% emoji-only Fragments, got ' + pct('emoji').toFixed(1) + '%');
assert.ok(pct('mixed') >= 21 && pct('mixed') <= 29, 'Expected ~25% mixed Fragments, got ' + pct('mixed').toFixed(1) + '%');
assert.ok(pct('sticker') >= 12 && pct('sticker') <= 18, 'Expected ~15% sticker Fragments, got ' + pct('sticker').toFixed(1) + '%');
assert.ok(pct('word') >= 7 && pct('word') <= 13, 'Expected ~10% word-only Fragments, got ' + pct('word').toFixed(1) + '%');
counts.fragmentFormats = fmtCounts;

const fAll = data.quizPool(archive, 'fragments', {scope: 'all'});
const fragByFilm = id => fAll.find(q => q.film.key === id);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2010-2019/whiplash-2014'), 'Whiplash').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2010-2019/whiplash-2014'), 'whiplsh').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2020-2026/tar-2022'), 'tar').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2010-2019/le-samourai'), 'samourai').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('cinema/eternal-sunshine-of-the-spotless-mind-2004'), 'Eternal Sunshine').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('cinema/spider-man-into-the-spider-verse-2018'), 'spiderman into the spiderverse').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2020-2026/dune-part-two'), 'Dune').matched, false);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2020-2026/dune-part-two'), 'Dune Part 2').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('cinema/the-godfather-part-ii-1974'), 'The Godfather').matched, false);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('cinema/the-godfather-part-ii-1974'), 'Godfather Part II').matched, true);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('2010-2019/her'), 'Heat').matched, false);
assert.equal(data.matchFragmentGuess(archive, fragByFilm('cinema/up-2009'), 'Us').matched, false);
const fragMulti = data.drawFragmentsQuestions(archive, {scope: 'all', playerCount: 4, perPlayer: 5, history: {}});
assert.equal(fragMulti.length, 20, '4-player Fragments match must draw 20 unique questions');
assert.equal(new Set(fragMulti.map(q => q.key)).size, 20);
assert.notEqual(fragMulti[0].format, 'word', 'Opening Fragments round should lead with a visual format');
// Catalog search must return broad matches (never only the answer)
const broadHits = data.searchCatalogTitles(archive, 'the', 5);
assert.equal(broadHits.length, 5);

// --- Cinema Lab Expansion verification (strictly T.S. Archive ∪ watched-pool.md) ---
const normTitle = s => data.normalizeFilmTitle(s || '');
const allowedTitles = new Set();
for (const edition of catalog.editions) {
  const ed = require('../1-Site/content/' + edition.id + '.json');
  for (const f of Object.values(ed.films || {})) allowedTitles.add(normTitle(f.title));
}
const watchedRaw = fs.readFileSync(path.join(repoDir, 'tools', 'watched-pool.md'), 'utf8');
for (const line of watchedRaw.split(/\r?\n/)) {
  const m = line.match(/^\|\s*\d+\s*\|\s*[^|]+\|\s*([^|]+?)\s*\|\s*(\d{4})\s*\|/);
  if (m) allowedTitles.add(normTitle(m[1]));
}
const inAllowedPool = title => {
  const n = normTitle(title);
  if (allowedTitles.has(n)) return true;
  for (const allowed of allowedTitles) {
    if (allowed.startsWith(n + ' or ')) return true;
  }
  return false;
};
assert.ok(archive.expansionFilms.size >= 140, 'Expected rich approved expansion film pool');
for (const film of archive.expansionFilms.values()) {
  assert.ok(inAllowedPool(film.title), 'Film outside approved pool (T.S. Archive ∪ watched.csv): ' + film.title);
  assert.ok(localAssetExists(film.poster), 'Missing local poster for expansion film: ' + film.title + ' -> ' + film.poster);
}

// 1. Guess the Cast
const castPool = data.quizPool(archive, 'cast');
assert.ok(castPool.length >= 40, 'Expected >=40 curated Guess the Cast questions, got ' + castPool.length);
counts.cast = castPool.length;
for (const q of castPool) {
  assert.equal(q.answerKind, 'cast');
  assert.equal(q.actors.length, 3);
  assert.equal(q.choices.length, 3);
  assert.equal(new Set(q.choices.map(c => c.key)).size, 3);
  assert.equal(q.choices.filter(c => c.key === q.correct.key).length, 1);
  for (const actor of q.actors) {
    assert.ok(actor.name && actor.portrait, 'Missing actor metadata on ' + q.key);
    assert.ok(localAssetExists(actor.portrait), 'Missing local portrait for ' + actor.name + ': ' + actor.portrait);
  }
}

// 2. Badly Explained
const badlyPool = data.quizPool(archive, 'badly');
assert.ok(badlyPool.length >= 40, 'Expected >=40 curated Badly Explained questions, got ' + badlyPool.length);
counts.badly = badlyPool.length;
for (const q of badlyPool) {
  assert.equal(q.answerKind, 'badly');
  assert.ok(q.clue && q.clue.length >= 20, 'Short/missing Badly Explained clue on ' + q.key);
  assert.equal(q.choices.length, 3);
  assert.equal(new Set(q.choices.map(c => c.key)).size, 3);
  assert.equal(q.choices.filter(c => c.key === q.correct.key).length, 1);
}

// 3. Guess the Review
const reviewPool = data.quizPool(archive, 'review');
assert.ok(reviewPool.length >= 30, 'Expected >=30 curated Guess the Review questions, got ' + reviewPool.length);
counts.review = reviewPool.length;
for (const q of reviewPool) {
  assert.equal(q.answerKind, 'review');
  assert.ok(q.review && q.review.length >= 20, 'Short/missing review text on ' + q.key);
  assert.equal(q.sourceType, 'editorial', 'Review clues must be honestly typed as editorial');
  assert.ok(q.attribution && q.attribution.includes('Editorial') && !q.attribution.includes('@'), 'Review attribution must not fabricate usernames: ' + q.attribution);
  assert.equal(q.choices.length, 3);
  assert.equal(new Set(q.choices.map(c => c.key)).size, 3);
  assert.equal(q.choices.filter(c => c.key === q.correct.key).length, 1);
}

// 4. Higher or Lower
const higherPool = data.quizPool(archive, 'higher');
assert.ok(higherPool.length >= 50, 'Expected >=50 verified Higher or Lower pairs, got ' + higherPool.length);
counts.higher = higherPool.length;
for (const q of higherPool) {
  assert.equal(q.answerKind, 'higher');
  assert.equal(typeof q.leftFilm.rating, 'number');
  assert.equal(typeof q.rightFilm.rating, 'number');
  assert.notEqual(q.leftFilm.rating.toFixed(2), q.rightFilm.rating.toFixed(2), 'Higher/Lower pair has equal rounded ratings: ' + q.key);
  assert.equal(q.correct.key, q.rightFilm.rating > q.leftFilm.rating ? 'higher' : 'lower');
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(q.collectedAt), 'Missing snapshot date on ' + q.key);
  assert.equal(q.choices.length, 2);
}

// Cycle integrity across all 4 new competitive quiz modes
for (const newMode of ['cast', 'badly', 'review', 'higher']) {
  const pool = data.quizPool(archive, newMode);
  const seenKeys = {};
  let remaining = pool.length;
  while (remaining) {
    const batch = data.makeQuiz(archive, newMode, {history: seenKeys});
    assert.equal(batch.length, Math.min(remaining, 5));
    for (const q of batch) {
      assert.equal(seenKeys[q.key], undefined, newMode + ' repeated before cycle ended');
      seenKeys[q.key] = 1;
    }
    remaining -= batch.length;
  }
}

// 5. Blind Ranking (Unscored Social)
assert.ok(archive.blindRankings.length >= 20, 'Expected >=20 Blind Ranking sets, got ' + archive.blindRankings.length);
counts.blindRankings = archive.blindRankings.length;
for (const set of archive.blindRankings) {
  assert.equal(set.films.length, 5);
  assert.equal(new Set(set.films.map(f => f.id)).size, 5, 'Duplicate film in Blind Ranking set ' + set.id);
  assert.ok(set.films.every(f => localAssetExists(f.poster)));
}

// 6. One Has to Go (Unscored Social)
assert.ok(archive.sacrifices.length >= 30, 'Expected >=30 One Has to Go dilemmas, got ' + archive.sacrifices.length);
counts.sacrifices = archive.sacrifices.length;
for (const dilemma of archive.sacrifices) {
  assert.equal(dilemma.films.length, 3);
  assert.equal(new Set(dilemma.films.map(f => f.id)).size, 3, 'Duplicate film in Sacrifice dilemma ' + dilemma.id);
  assert.ok(dilemma.films.every(f => localAssetExists(f.poster)));
}

// --- Cinema Night (10 competitive modes) & The Final Cut verification ---
const nightModeIds = data.cinemaNightModes.map(([id]) => id);
assert.equal(nightModeIds.length, 10, 'Cinema Night must include all 10 competitive modes');
for (const required of ['fragments','frame','palette','cast','badly','review','higher','memory','signature','winner']) {
  assert.ok(nightModeIds.includes(required), 'Cinema Night missing mode: ' + required);
}
for (const excluded of ['ranking','sacrifice','matchup']) {
  assert.ok(!nightModeIds.includes(excluded), 'Unscored social game must not appear in Cinema Night: ' + excluded);
}

for (const [pCount, perPlayer] of [[1, 5], [2, 8], [3, 10], [8, 12]]) {
  const batch = data.drawCinemaNightQuestions(archive, {playerCount: pCount, perPlayer, history: {}});
  assert.equal(batch.length, pCount * perPlayer, `${pCount}P x ${perPlayer} Cinema Night expected ${pCount * perPlayer} questions`);
  assert.equal(new Set(batch.map(q => q.key)).size, batch.length, `Cinema Night ${pCount}P x ${perPlayer} repeated a question`);
  assert.ok(batch.every(q => q.maxPoints === 4), 'Every Cinema Night round must normalize maxPoints to 4');
  // Verify no film repeats across the entire session (including both films of Higher/Lower pairs)
  const sessionFilms = new Set();
  for (const q of batch) {
    for (const fk of data.questionFilmKeys(q)) {
      assert.ok(!sessionFilms.has(fk), `Repeated film ${fk} in ${pCount}P x ${perPlayer} Cinema Night`);
      sessionFilms.add(fk);
    }
  }
  for (let r = 0; r < perPlayer; r++) {
    const slice = batch.slice(r * pCount, r * pCount + pCount);
    assert.equal(new Set(slice.map(q => q.nightMode)).size, 1, 'Players in same Cinema Night round must play same challenge type');
  }
}

const nightBatch = data.drawCinemaNightQuestions(archive, {playerCount: 3, perPlayer: 10, history: {}});
assert.equal(new Set(nightBatch.map(q => q.nightMode)).size, 10, '10-round Cinema Night with all modes must cover all 10 modes');
const nightFiltered = data.drawCinemaNightQuestions(archive, {modes: ['cast', 'badly', 'review', 'higher'], playerCount: 2, perPlayer: 4, history: {}});
assert.equal(nightFiltered.length, 8);
assert.ok(nightFiltered.every(q => ['cast', 'badly', 'review', 'higher'].includes(q.nightMode)));

// Final Cut wager bounds & comeback progression (5 -> 7 -> 10 overtaking 8)
assert.equal(data.finalCutMaxWager(0), 0);
assert.equal(data.finalCutMaxWager(1), 1);
assert.equal(data.finalCutMaxWager(2), 1);
assert.equal(data.finalCutMaxWager(3), 1);
assert.equal(data.finalCutMaxWager(4), 2);
assert.equal(data.finalCutMaxWager(5), 2);
assert.equal(data.finalCutMaxWager(7), 3);
assert.equal(data.finalCutMaxWager(8), 4);
let comebackScore = 5;
comebackScore += data.finalCutMaxWager(comebackScore);
assert.equal(comebackScore, 7);
comebackScore += data.finalCutMaxWager(comebackScore);
assert.equal(comebackScore, 10);
assert.ok(comebackScore > 8, 'Trailing player with 5 pts must be able to overtake leader with 8 pts across 2 Final Cut challenges');

const fcUsedKeys = new Set(nightBatch.map(q => q.key));
const fcUsedFilms = new Set(nightBatch.flatMap(q => data.questionFilmKeys(q)));
const fcDrawn = data.drawFinalCutQuestions(archive, {excludeKeys: fcUsedKeys, excludeFilms: fcUsedFilms, count: 2, history: {}});
assert.equal(fcDrawn.length, 2, 'Final Cut must draw 2 challenges');
assert.notEqual(fcDrawn[0].key, fcDrawn[1].key, 'Final Cut challenges must be distinct');
assert.notEqual(fcDrawn[0].nightMode, fcDrawn[1].nightMode, 'Final Cut challenges should cover distinct categories when available');
assert.ok(fcDrawn.every(q => !fcUsedKeys.has(q.key) && !data.questionFilmKeys(q).some(k => fcUsedFilms.has(k))), 'Final Cut must not repeat regular-round films');
fcDrawn.forEach(q => { fcUsedKeys.add(q.key); data.questionFilmKeys(q).forEach(k => fcUsedFilms.add(k)); });
const tbQ = data.drawTiebreakerQuestion(archive, {excludeKeys: fcUsedKeys, excludeFilms: fcUsedFilms, history: {}});
assert.ok(tbQ && !fcUsedKeys.has(tbQ.key) && !data.questionFilmKeys(tbQ).some(k => fcUsedFilms.has(k)), 'Tiebreaker must draw a fresh unseen question');

// Cinema Night uses a single bank across sessions and filters. Shared
// Classic/Challenge IDs always use their Challenge representation.
const challengeNightKeys = new Set(nightModeIds.flatMap(mode => data.quizPool(archive, mode, {difficulty:'challenge'}).map(q => q.key)));
const allNightKeys = new Set([...challengeNightKeys, ...nightModeIds.flatMap(mode => data.quizPool(archive, mode, {difficulty:'classic'}).map(q => q.key))]);
const cycleHistory = {};
let randomState = 987654321;
const cycleRandom = () => ((randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) / 4294967296);
function recordNightQuestions(questions) {
  for (const q of questions) {
    assert.ok(allNightKeys.has(q.key), 'Question must belong to the unified bank');
    assert.equal(cycleHistory[q.key], undefined, 'Cinema Night repeated a question before the entire bank was seen');
    assert.equal(q.nightDifficulty, challengeNightKeys.has(q.key) ? 'challenge' : 'classic', 'Shared question IDs must use Challenge');
    cycleHistory[q.key] = 1;
  }
}
const ratioBatch = data.drawCinemaNightQuestions(archive, {playerCount:2, perPlayer:10, history:cycleHistory, random:cycleRandom});
assert.equal(ratioBatch.length, 20);
assert.equal(ratioBatch.filter(q => q.nightDifficulty === 'classic').length, 6, 'A fresh ten-round night should use 30% unique Classic questions when available');
recordNightQuestions(ratioBatch);

let multiplayerNights = 0, soloNights = 0;
while (Object.keys(cycleHistory).length < allNightKeys.size) {
  let batch = data.drawCinemaNightQuestions(archive, {playerCount:8, perPlayer:12, history:cycleHistory, random:cycleRandom});
  if (batch.length) multiplayerNights++;
  else {
    batch = data.drawCinemaNightQuestions(archive, {playerCount:1, perPlayer:5, history:cycleHistory, random:cycleRandom});
    assert.ok(batch.length, 'Every remaining bank question must be reachable in solo');
    soloNights++;
  }
  recordNightQuestions(batch);
  if (Object.keys(cycleHistory).length === allNightKeys.size) break;
  const excludedKeys = new Set(batch.map(q => q.key));
  const excludedFilms = new Set(batch.flatMap(q => data.questionFilmKeys(q)));
  const finale = data.drawFinalCutQuestions(archive, {excludeKeys:excludedKeys, excludeFilms:excludedFilms, history:cycleHistory, random:cycleRandom});
  recordNightQuestions(finale);
  if (Object.keys(cycleHistory).length === allNightKeys.size) break;
  for (const q of finale) {excludedKeys.add(q.key); data.questionFilmKeys(q).forEach(key => excludedFilms.add(key));}
  const tie = data.drawTiebreakerQuestion(archive, {excludeKeys:excludedKeys, excludeFilms:excludedFilms, history:cycleHistory, random:cycleRandom});
  if (tie) recordNightQuestions([tie]);
}
assert.equal(Object.keys(cycleHistory).length, allNightKeys.size);
assert.equal(data.cinemaNightCycle(archive, cycleHistory).cycle, 2);
assert.equal(data.cinemaNightCycle(archive, cycleHistory).remaining, allNightKeys.size);
assert.ok(data.drawCinemaNightQuestions(archive, {playerCount:1, perPlayer:5, history:cycleHistory}).every(q => cycleHistory[q.key] === 1));

// One exhausted game or theme must not prematurely recycle the full bank.
const usedSignature = Object.fromEntries(data.quizPool(archive,'signature',{difficulty:'classic'}).map(q => [q.key,1]));
assert.equal(data.drawCinemaNightQuestions(archive,{modes:['signature'],playerCount:1,perPlayer:5,history:usedSignature}).length,0);
assert.equal(data.cinemaNightMaxRounds(archive,{modes:['signature'],playerCount:1,history:usedSignature}).maxRounds,0);
assert.ok(data.drawCinemaNightQuestions(archive,{modes:['signature','cast'],playerCount:1,perPlayer:5,history:usedSignature}).every(q => q.nightMode==='cast'));
const tailKey = [...allNightKeys][0];
const tailHistory = Object.fromEntries([...allNightKeys].filter(key => key !== tailKey).map(key => [key,1]));
assert.equal(data.drawCinemaNightQuestions(archive,{playerCount:8,perPlayer:12,history:tailHistory}).length,0);
assert.equal(data.drawFinalCutQuestions(archive,{history:tailHistory}).length,1, 'Final Cut should consume the last fresh question without recycling');
assert.equal(data.drawTiebreakerQuestion(archive,{history:tailHistory}).key,tailKey);
assert.equal(data.drawCinemaNightQuestions(archive,{playerCount:1,perPlayer:5,history:tailHistory})[0].key,tailKey);
// A shared standalone exposure is respected by Cinema Night. A skip in
// Cinema Night is deferred until all untouched questions in the cycle finish.
const playedPalette = data.quizPool(archive,'palette',{difficulty:'challenge'})[0].key;
assert.ok(data.drawCinemaNightQuestions(archive,{modes:['palette'],playerCount:1,perPlayer:12,history:{[playedPalette]:1}}).every(q => q.key !== playedPalette));
const [skippedA, skippedB] = [...allNightKeys].filter(key => key !== playedPalette).slice(0,2);
const deferred = {[skippedA]:1,[skippedB]:1};
const deferredHistory = Object.fromEntries([...allNightKeys].filter(key => key !== playedPalette).map(key => [key,1]));
assert.equal(data.cinemaNightCycle(archive,deferredHistory,deferred).remaining,3);
assert.equal(data.drawCinemaNightQuestions(archive,{playerCount:1,perPlayer:12,history:deferredHistory,deferred})[0].key,playedPalette);
assert.equal(data.drawFinalCutQuestions(archive,{history:deferredHistory,deferred})[0].key,playedPalette);
assert.equal(data.drawTiebreakerQuestion(archive,{history:deferredHistory,deferred}).key,playedPalette);
deferredHistory[playedPalette]=1;
assert.equal(data.cinemaNightCycle(archive,deferredHistory,deferred).cycle,1);
assert.equal(data.drawCinemaNightQuestions(archive,{playerCount:1,perPlayer:1,history:deferredHistory,deferred})[0].key,skippedA);
delete deferred[skippedA]; deferred[skippedA]=1;
assert.equal(data.drawCinemaNightQuestions(archive,{playerCount:1,perPlayer:1,history:deferredHistory,deferred})[0].key,skippedB, 'Skipping a deferred question moves it to the back of the queue');
delete deferred[skippedB]; delete deferred[skippedA];
assert.equal(data.cinemaNightCycle(archive,deferredHistory,deferred).cycle,2,'Every deferred question must be completed before the next cycle');
console.log(`Cinema Night cycle: ${allNightKeys.size} distinct questions (${challengeNightKeys.size} Challenge, ${allNightKeys.size-challengeNightKeys.size} Classic-only); consumed without repeats across ${multiplayerNights} multiplayer and ${soloNights} solo nights plus finales.`);

console.log('Verified complete quiz cycles, strict frames, all scopes, game banks, Daily Mix (Today\'s Five), shared history, daily frame, '+archive.palettes.length+' palettes, '+archive.fragments.length+' Fragments, 6 expansion games ('+castPool.length+' Cast, '+badlyPool.length+' Badly Explained, '+reviewPool.length+' Reviews, '+higherPool.length+' Higher/Lower, '+archive.blindRankings.length+' Blind Rankings, '+archive.sacrifices.length+' One Has to Go), 10-mode Cinema Night, and The Final Cut.');
console.log('Editor: '+archive.editor.length+' · Connections: '+archive.connections.length+' · Double Feature: '+archive.doubleFeatures.length+' · Palettes: '+archive.palettes.length+' · Fragments: '+archive.fragments.length+' · Expansion Pool: '+archive.expansionFilms.size+' films');
console.log(JSON.stringify(counts,null,2));
