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
assert.equal(dailyQuiz.length,5);
assert.deepEqual(dailyQuiz.map(q=>[q.key,q.choices.map(c=>c.key)]),data.dailyQuiz(archive,date).map(q=>[q.key,q.choices.map(c=>c.key)]));
assert.ok(dailyQuiz[0].hard&&dailyQuiz[1].subtype==='dialogue'&&dailyQuiz[2].subtype==='signature'&&dailyQuiz[3].subtype==='details'&&dailyQuiz[4].answerKind==='palette');
assert.ok(dailyQuiz[4].thread?.label && dailyQuiz[4].choices.length===3 && dailyQuiz[4].choices.every(c=>localAssetExists(c.poster)));
const rotations=[counts.challenge.frame,counts.challenge.dialogue,counts.challenge.signature,counts.challenge.details,counts.palette.all];
const seen=rotations.map(()=>new Set());
for(let day=0;day<Math.max(...rotations);day++){
  const key=new Date(Date.parse(date+'T00:00:00Z')+day*86400000).toISOString().slice(0,10);
  data.dailyQuiz(archive,key).forEach((q,index)=>{
    if(day<rotations[index]){assert.ok(!seen[index].has(q.key),'Daily slot repeated before its rotation ended');seen[index].add(q.key);}
  });
}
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
  ['2026-12-01','anna-karenina-2012'],['2026-12-02','phantom-thread'],['2026-12-03','succession'],
  ['2026-12-04','le-samourai'],['2026-12-05','succession'],['2026-12-06','the-blacklist'],
  ['2026-12-07','three-colours-red'],['2026-12-08','f1-2025'],['2026-12-09','succession'],
  ['2026-12-10','nicholas-britell'],['2026-12-11','a-short-film-about-love']
];
for(const [d,slug] of decSchedule){
  const item=data.dailyFrame(archive,new Date(d+'T00:00:00+03:00'));
  assert.equal(item.film.slug,slug,d);
  assert.ok(!item.film.external,d);
}
assert.ok(!data.dailyFrame(archive,new Date('2026-12-12T00:00:00+03:00')).film.external);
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

// --- Cinema Night & The Final Cut verification ---
const nightBatch = data.drawCinemaNightQuestions(archive, {playerCount: 3, perPlayer: 6, history: {}});
assert.equal(nightBatch.length, 18, '3-player 6-round Cinema Night must draw 18 questions');
assert.equal(new Set(nightBatch.map(q => q.key)).size, 18, 'Cinema Night questions must not repeat');
assert.equal(new Set(nightBatch.map(q => q.nightMode)).size, 6, '6-round Cinema Night with all modes must include all 6 modes incl. Fragments');
assert.ok(nightBatch.some(q => q.nightMode === 'fragments'), 'Cinema Night must include Fragments');
assert.ok(nightBatch.every(q => q.maxPoints === 4), 'Every Cinema Night round must normalize maxPoints to 4');
// Each round slice of 3 players should share the same mode for fairness
for (let r = 0; r < 6; r++) {
  const slice = nightBatch.slice(r * 3, r * 3 + 3);
  assert.equal(new Set(slice.map(q => q.nightMode)).size, 1, 'Players in same Cinema Night round must play same challenge type');
}
const nightFiltered = data.drawCinemaNightQuestions(archive, {modes: ['fragments', 'palette'], playerCount: 2, perPlayer: 4, history: {}});
assert.equal(nightFiltered.length, 8);
assert.ok(nightFiltered.every(q => ['fragments', 'palette'].includes(q.nightMode)));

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
const fcUsedFilms = new Set(nightBatch.map(q => q.film.key));
const fcDrawn = data.drawFinalCutQuestions(archive, {excludeKeys: fcUsedKeys, excludeFilms: fcUsedFilms, count: 2, history: {}});
assert.equal(fcDrawn.length, 2, 'Final Cut must draw 2 challenges');
assert.notEqual(fcDrawn[0].key, fcDrawn[1].key, 'Final Cut challenges must be distinct');
assert.notEqual(fcDrawn[0].nightMode, fcDrawn[1].nightMode, 'Final Cut challenges should cover distinct categories when available');
assert.ok(fcDrawn.every(q => !fcUsedKeys.has(q.key) && !fcUsedFilms.has(q.film.key)), 'Final Cut must not repeat regular-round films');
fcDrawn.forEach(q => { fcUsedKeys.add(q.key); fcUsedFilms.add(q.film.key); });
const tbQ = data.drawTiebreakerQuestion(archive, {excludeKeys: fcUsedKeys, excludeFilms: fcUsedFilms, history: {}});
assert.ok(tbQ && !fcUsedKeys.has(tbQ.key) && !fcUsedFilms.has(tbQ.film.key), 'Tiebreaker must draw a fresh unseen question');

console.log('Verified complete quiz cycles, strict frames, all scopes, game banks, daily rotation, shared history, daily frame, '+archive.palettes.length+' full-film colour palettes, '+archive.fragments.length+' Fragments entries, Cinema Night, and The Final Cut.');
console.log('Editor: '+archive.editor.length+' sequences · Connections: '+archive.connections.length+' boards · Double Feature: '+archive.doubleFeatures.length+' programmes · Palettes: '+archive.palettes.length+' · Fragments: '+archive.fragments.length);
console.log(JSON.stringify(counts,null,2));
