/* Interaction/visual audit for the local research edition. The two servers
 * may be compared with isolated browser storage. No production requests. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.argv[2]||'playwright');
const chrome=process.argv[3],proof=process.argv[4],dev=process.argv[5]||'http://127.0.0.1:8765',before=process.argv[6]||'http://127.0.0.1:8766';
const M=require('../1-Site/screening-lab-model.js'),data=require('../1-Site/screening-data.js');
const catalog=require('../1-Site/content/catalog.json'),media=require('../1-Site/content/artwork-variants.json'),palettes=require('../1-Site/content/lab-atlas.json');
const archive=data.makeArchive(catalog.editions.map(edition=>({edition,data:require('../1-Site/content/'+edition.id+'.json'),media})));
const assertFrame=(key,file)=>assert.equal(M.fileName(M.frameEntry(archive,key,file)?.frame),file,key+'/'+file);
for(const item of M.montageCases){
  assertFrame(...item.face);for(const ctx of item.contexts)assertFrame(...ctx.film);
}
const stills=archive.filmList.flatMap(film=>film.frames.map(frame=>({film,frame})));
assert.equal(stills.length,Object.keys(palettes.frames).length,'Palette corpus matches archive');
for(const {frame} of stills){
  const p=palettes.frames[frame.path].palette;
  assert.equal(p.length,5);assert.ok(Math.abs(p.reduce((a,b)=>a+b.weight,0)-1)<.005);
  assert.ok(M.paletteDistance(p,p)<1e-10);
}
const seed=M.frameEntry(archive,'blade-runner-2049','680fd3349108.webp');
const ranked=M.rankFrames(archive,palettes,seed,{limit:20});
assert.equal(new Set(ranked.map(x=>x.film.key)).size,ranked.length);
assert.ok(ranked.every((x,i)=>x.distance>=0&&(!i||ranked[i-1].distance<=x.distance)));
assert.ok(M.rankFrames(archive,palettes,seed,{lens:'themes',scope:'2020-2026'}).every(x=>x.tags.length&&x.film.editionId==='2020-2026'));
const reel=M.cleanReel(archive,null);
assert.equal(M.keep(reel,archive,[{key:seed.film.key,frame:seed.frame.path},{key:'not-a-film'}],'Test'),1);
assert.equal(M.keep(reel,archive,[{key:seed.film.key,frame:seed.frame.path}],'Test2'),0);
assert.equal(M.cleanReel(archive,reel).items.length,1);
assert.equal(reel.items[0].origins.length,2);
const reelKey='ts-archive-lab-research-reel-v1',dailyKey='ts-archive-screening-daily-quiz-v1',gamesKey='ts-archive-screening-games-v1';
const state=(page,key)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),key);
const current=(page,selector)=>page.locator(selector).first();
const visible=async(page,selector)=>{await current(page,selector).waitFor({state:'visible',timeout:12000});};
const assertFit=async(page,label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+' horizontal overflow');
const assertThumbs=async(page)=>assert.ok(await page.locator('.lab-montage-strip img,.lab-contexts img,.lab-reel-art img').evaluateAll(images=>images.every(img=>{const r=img.getBoundingClientRect();return r.width>0&&r.height/r.width<.8;})),'Thumbnails must not inherit original pixel heights');
const capture=async(page,name,fullPage=true)=>{
  if(!proof)return;
  fs.mkdirSync(proof,{recursive:true});
  await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0);document.activeElement?.blur();});
  // Screenshots should contain the actual archive art, including lazy cards.
  await page.locator('img').evaluateAll(images=>images.filter(img=>img.getClientRects().length).forEach(img=>{img.loading='eager';}));
  await page.waitForFunction(()=>[...document.querySelectorAll('img')].filter(img=>img.getClientRects().length).every(img=>img.complete&&img.naturalWidth>0),{},{timeout:12000});
  await page.locator('img').evaluateAll(async images=>{await Promise.all(images.filter(img=>img.getClientRects().length).map(img=>img.decode().catch(()=>{})));});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.screenshot({path:path.join(proof,'refined-'+name+'.png'),animations:'disabled',fullPage});
};
(async()=>{
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-background-networking','--disable-component-update']});
  const errors=[],broken=[],failures=[];
  async function context(viewport,mobile=false){
    const c=await browser.newContext({viewport,reducedMotion:'reduce',timezoneId:'Asia/Baghdad',isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
    await c.addInitScript(()=>{let s=20261128;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
    await c.route('**/*',route=>{const url=route.request().url();return url.startsWith(dev)||url.startsWith(before)||url.startsWith('data:')?route.continue():route.abort();});
    return c;
  }
  async function page(c){
    const p=await c.newPage(),requests=[];
    p.on('request',req=>requests.push(req.url()));
    p.on('pageerror',error=>errors.push(error.message));
    p.on('response',response=>{if(response.url().startsWith(dev)&&response.status()>=400)broken.push(response.url()+' '+response.status());});
    p.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('ERR_BLOCKED_BY_CLIENT'))failures.push(msg.text());});
    return {p,requests};
  }
  async function open(p,mode,params='',base=dev){
    await p.goto(base+'/screening-room.html'+(mode?'?mode='+mode+params:''));
    await visible(p,mode?'#screening-activity:not([hidden])':'#screening-landing:not([hidden])');
  }
  try {
    const c=await context({width:1440,height:900}),{p,requests}=await page(c);
    await open(p,'');
    assert.equal(await p.locator('.sr-land-card').count(),12);
    assert.equal(await p.locator('.sr-land-grid .sr-land-card').count(),6);
    assert.equal(await p.locator('.sr-land-card[href*="mode=daily"]').count(),0);
    assert.equal(await p.locator('.sr-land-hero-actions a[href*="mode=daily"]').count(),1);
    assert.ok(await p.locator('#screening-journey-cover').isHidden());
    assert.equal(await p.locator('.sr-journey-hero-art img').count(),0);
    assert.equal(await p.locator('.sr-land-research-grid a').count(),3);
    assert.ok(!requests.some(url=>url.includes('lab-atlas.json')||/content\/20\d\d-20\d\d\.json/.test(url)),'Landing remains lightweight');
    await capture(p,'after-landing');await capture(p,'after-landing-viewport',false);
    await p.locator('.sr-land-card[href*="mode=atlas"]').click();
    await visible(p,'.lab-atlas-seed');
    assert.equal(await p.locator('.lab-frame-card').count(),6);
    assert.equal(await p.locator('.lab-atlas-seed .lab-swatches span').count(),5);
    assert.match(await p.locator('#lab-atlas-seed-heading').innerText(),/Blade Runner/);
    assert.ok(requests.some(url=>url.includes('lab-atlas.json')));
    const seedAlignment=await p.locator('.lab-atlas-seed').evaluate(node=>({image:node.querySelector('.lab-atlas-art').getBoundingClientRect().bottom,copy:node.querySelector('.lab-seed-copy').getBoundingClientRect().bottom,lens:node.querySelector('.lab-atlas-lens').getBoundingClientRect().bottom}));
    assert.ok(Math.abs(seedAlignment.image-seedAlignment.copy)<3&&Math.abs(seedAlignment.image-seedAlignment.lens)<5,JSON.stringify(seedAlignment));
    assert.ok(await p.locator('.lab-frame-card .lab-swatches').evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height===4)));
    assert.ok(await p.locator('[data-lab-compare]').evaluateAll(nodes=>nodes.every(node=>!node.textContent.trim()&&node.getAttribute('aria-label').startsWith('Compare with '))));
    await assertFit(p,'Atlas');await capture(p,'atlas-desktop');
    await p.locator('[data-lab-lens="themes"]').click();
    assert.equal(await p.locator('[data-lab-lens="themes"]').getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('.lab-frame-card .lab-swatches').count(),0);
    await capture(p,'atlas-themes-desktop');
    await p.locator('#lab-atlas-scope').selectOption('2020-2026');
    assert.ok((await p.locator('[data-lab-compare]').evaluateAll(nodes=>nodes.map(node=>node.dataset.labCompare))).every(key=>key.startsWith('2020-2026/')));
    await p.locator('[data-lab-lens="palette"]').click();
    await p.locator('#lab-atlas-scope').selectOption('all');
    const oldFrame=await p.locator('.lab-atlas-seed .lab-frame-art img').getAttribute('src');
    await p.locator('[data-lab-frame-step="1"]').click();
    assert.notEqual(await p.locator('.lab-atlas-seed .lab-frame-art img').getAttribute('src'),oldFrame);
    await p.locator('[data-lab-frame-step="-1"]').click();
    await current(p,'[data-lab-compare]').click();
    await visible(p,'.lab-comparison-grid');
    assert.equal(await p.locator('.lab-comparison-grid figure').count(),2);
    const compareHref=p.url();
    await p.locator('.lab-compare [data-lab-bulk]').click();
    assert.equal((await state(p,reelKey)).items.length,2);
    await capture(p,'atlas-comparison-desktop');
    await p.goto(compareHref);await visible(p,'.lab-comparison-grid');
    await p.locator('#lab-compare-close').click();
    assert.equal(await p.locator('.lab-compare').count(),0);

    await open(p,'threads','&film=2010-2019%2Fprisoners');
    await visible(p,'.lab-film-credits');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Prisoners/);
    const credits=await p.locator('.lab-film-credit-row a').allTextContents();
    assert.ok(credits.some(x=>x.includes('Roger Deakins'))&&credits.some(x=>x.includes('Denis Villeneuve')),credits.join(', '));
    await p.locator('.lab-film-credit-row a').filter({hasText:'Denis Villeneuve'}).click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Denis Villeneuve/);
    const missingCreditNames=await p.evaluate(async()=>{
      const catalog=await ArchiveSite.catalog();
      const models=await ArchiveExplore.createEngine(catalog).load('all');
      const films=ArchiveScreeningData.makeArchive(models),credits=ArchiveLabModel.indexCredits(films,models);
      return models.flatMap(model=>model.records.flatMap(record=>record.names.filter(name=>!credits.forPerson(name))));
    });
    assert.deepEqual(missingCreditNames,[],'Every recorded name opens a valid person page');
    const directed=await p.locator('[data-lab-person-film]').evaluateAll(nodes=>nodes.map(node=>node.dataset.labPersonFilm));
    for(const film of ['2010-2019/prisoners','2010-2019/sicario-2015','2010-2019/arrival-2016','2010-2019/blade-runner-2049','2020-2026/dune-2021','2020-2026/dune-part-two'])assert.ok(directed.includes(film),directed.join(', '));
    await visible(p,'.lab-echoes');await assertFit(p,'Threads');
    assert.ok(await p.locator('.lab-echo-card').count()<=3);
    assert.ok(await p.locator('.lab-echo-card').first().evaluate(node=>node.getBoundingClientRect().height<document.querySelector('.lab-person-poster').getBoundingClientRect().height/2));
    assert.equal(await p.locator('.lab-credit-sources').getAttribute('open'),null);
    await capture(p,'threads-desktop');
    await p.locator('.lab-person-foot [data-lab-bulk]').click();
    await p.locator('.lab-people-home').click();
    await visible(p,'#lab-people-query');
    await p.locator('#lab-people-query').fill('Roger Deakins');
    await current(p,'.lab-person-index-row').click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Roger Deakins/);
    assert.ok(await p.locator('[data-lab-person-film]').count()>=2);
    assert.equal(await p.locator('.lab-echoes').count(),0);

    await open(p,'montage');await visible(p,'#lab-montage-stage img');
    const originalFace=await p.locator('#lab-montage-stage img').getAttribute('src');
    await p.locator('[data-lab-cut-step="2"]').click();
    assert.equal(await p.locator('#lab-montage-stage img').getAttribute('src'),originalFace);
    await p.locator('[data-lab-context="1"]').click();
    assert.notEqual(await p.locator('#lab-montage-stage img').getAttribute('src'),originalFace);
    await current(p,'[data-lab-feeling]').click();
    await visible(p,'.lab-montage-reading');
    assert.equal(await p.locator('.lab-montage-record dd').count(),0);
    await p.locator('[data-lab-context="2"]').click();
    await p.locator('[data-lab-feeling]').nth(1).click();
    assert.equal(await p.locator('.lab-montage-record dd').count(),2);
    await p.locator('[data-lab-cut-step="2"]').click();
    assert.equal(await p.locator('#lab-montage-stage img').getAttribute('src'),originalFace);
    await p.locator('#lab-play-cut').click();await p.waitForFunction(()=>document.querySelector('#lab-montage-step-label').textContent.startsWith('2 of 3'));
    await p.locator('#lab-play-cut').click();
    await p.locator('.lab-bridge [data-lab-bulk]').click();
    await p.locator('[data-lab-case="theodore"]').click();await assertFit(p,'Montage');await assertThumbs(p);
    await capture(p,'montage-desktop');
    // Confirm that a comparison of two stills from one film is also possible.
    await p.locator('.lab-bridge a[href*="mode=atlas"]').click();await visible(p,'.lab-comparison-grid');
    assert.equal(await p.locator('.lab-comparison-grid figure').count(),2);

    await open(p,'reel');await visible(p,'.lab-reel-list');
    const saved=await state(p,reelKey);
    assert.ok(saved.items.length>=4);
    assert.equal(new Set(saved.items.map(x=>x.key)).size,saved.items.length);
    assert.equal(await p.locator('[data-lab-reel-check]:checked').count(),4);
    assert.equal(await p.locator('[data-lab-reel-check]:disabled:not(:checked)').count(),Math.max(0,saved.items.length-4));
    await p.locator('#lab-reel-title').fill('Between light and memory');
    await current(p,'.lab-reel-copy details summary').click();
    await current(p,'[data-lab-reel-note]').fill('A private reflection in the archive.');
    await p.locator('.lab-reel-list li').first().locator('[data-direction="1"]').click();
    assert.equal((await state(p,reelKey)).items[1].key,saved.items[0].key);
    await p.reload();await visible(p,'.lab-reel-list');
    assert.equal(await p.locator('#lab-reel-title').inputValue(),'Between light and memory');
    assert.equal((await state(p,reelKey)).items[1].note,'A private reflection in the archive.');
    const downloadPromise=p.waitForEvent('download');
    await p.locator('#lab-export-reel').click();
    const download=await downloadPromise,buffer=fs.readFileSync(await download.path());
    assert.equal(buffer.subarray(1,4).toString(),'PNG');
    assert.equal(buffer.readUInt32BE(16),1440);assert.ok(buffer.length>10000);
    if(proof)await download.saveAs(path.join(proof,'refined-reel-export.png'));
    await assertFit(p,'Reel');await assertThumbs(p);await capture(p,'reel-desktop');
    const length=(await state(p,reelKey)).items.length;
    await current(p,'[data-lab-remove]').click();
    assert.equal((await state(p,reelKey)).items.length,length-1);

    await open(p,'frame');await visible(p,'.sr-still img');
    await visible(p,'[data-lab-second-look]');
    await capture(p,'frame-before-hint');
    await p.locator('[data-lab-second-look]').click();
    assert.equal(await p.locator('#lab-second-still img').getAttribute('alt'),'Second film still for the same question');
    assert.notEqual(await p.locator('#lab-second-still img').getAttribute('src'),await p.locator('.sr-still img').getAttribute('src'));
    assert.equal(await p.locator('.sr-still').isVisible(),false);
    await p.locator('[data-lab-hint-view="1"]').click();
    assert.equal(await p.locator('.sr-still').isVisible(),true);
    assert.equal(await p.locator('#lab-second-still').isVisible(),false);
    await p.locator('[data-lab-hint-view="2"]').click();
    await capture(p,'frame-after-hint');
    const bytes=await p.locator('.sr-still img').getAttribute('src');
    const target=archive.filmList.find(film=>film.frames.some(frame=>frame.path===bytes||bytes.includes(M.fileName(frame).replace('.webp',''))));
    if(target&&await p.locator('[data-answer]').filter({hasText:target.title}).count()===1)await p.locator('[data-answer]').filter({hasText:target.title}).click();
    else await current(p,'[data-answer]').click();
    await visible(p,'.sr-feedback .lab-bridge');
    assert.equal(await p.locator('.sr-feedback a').count(),0);
    await capture(p,'frame-feedback');
    await p.locator('.sr-feedback [data-lab-keep-key]').click();
    assert.equal(await p.locator('.sr-feedback [data-lab-keep-key]').getAttribute('aria-pressed'),'true');
    for(let i=0;i<5;i++){
      if(await p.locator('[data-quiz-next]:visible').count())await p.locator('[data-quiz-next]').click();
      if(await p.locator('.sr-results-header').count())break;
      await current(p,'[data-answer]').click();
    }
    await visible(p,'.sr-results-header');assert.equal(await p.locator('.lab-bulk-bridge').count(),0);
    assert.match(await p.locator('.sr-results-header p').first().innerText(),/1 second look/);
    await capture(p,'frame-results');

    await open(p,'memory','&category=pair');await visible(p,'.sr-pair-clue');await current(p,'[data-answer]').click();
    await visible(p,'.sr-feedback');assert.equal(await p.locator('.sr-feedback a,.sr-feedback .lab-bridge').count(),0);await capture(p,'memory-after');
    await open(p,'signature');await visible(p,'.sr-still');await current(p,'[data-answer]').click();
    await visible(p,'.sr-feedback');assert.equal(await p.locator('.sr-feedback a,.sr-feedback .lab-bridge').count(),0);await capture(p,'signature-after');

    await open(p,'winner');await current(p,'[data-answer]').click();await visible(p,'.sr-feedback');
    assert.equal(await p.locator('.sr-feedback a,.sr-feedback .lab-bridge').count(),0);
    await open(p,'ballot');await visible(p,'#sr-ballot-category');
    await current(p,'[data-ballot-pick]').click();await p.locator('[data-ballot-review]').click();
    assert.equal(await p.locator('.lab-bulk-bridge').count(),0);
    await capture(p,'ballot-after');

    await open(p,'matchup');
    for(let i=0;i<4;i++){
      await current(p,'[data-match-choice]').click();
      assert.equal(await p.locator('.sr-match-response').count(),0);
      assert.equal(await p.getByText('Skip any pair if you prefer.').count(),0);
      if(i===0)await capture(p,'matchup-selected');
      if(i<3)await p.locator('[data-match-next]').click();
    }
    await p.locator('[data-match-finish]').click();await visible(p,'.sr-taste-result');
    await visible(p,'.lab-bulk-bridge');await p.locator('.lab-bulk-bridge [data-lab-bulk]').click();
    await capture(p,'matchup-after');

    await open(p,'editor');await visible(p,'.sr-editor');assert.equal(await p.locator('.sr-editor .lab-bridge').count(),0);
    await capture(p,'editor-after');
    await p.locator('[data-editor-reveal]').click();await visible(p,'[data-editor-next]');
    assert.equal(await p.locator('.sr-editor a,.sr-editor .lab-bridge').count(),0);
    await open(p,'connections');await visible(p,'.sr-connections');
    const boardRecord=await state(p,gamesKey);
    const id=boardRecord.connections?.id||boardRecord.active?.connections?.id;
    const board=archive.connections.find(x=>x.id===id);
    if(board){
      const choice=[...board.groups[0].films.slice(0,2),board.groups[1].films[0]];
      for(const film of choice)await p.locator('[data-connection-tile]').filter({hasText:film.title}).click();
      await p.locator('[data-connection-check]').click();
      assert.match(await p.locator('.sr-game-actions [role=status]').innerText(),/One film away/);
    }
    await p.locator('[data-connection-reveal]').click();await visible(p,'.sr-connection-group');
    assert.equal(await p.locator('.sr-connection-group').count(),3);
    assert.equal(await p.locator('.sr-connection-group a,.sr-connection-group .lab-bridge').count(),0);
    await capture(p,'connections-after');

    await open(p,'journeys');await visible(p,'.sr-journey-grid');
    await visible(p,'#sr-journey-cover-title');
    assert.equal(await p.locator('#sr-journey-cover-title').innerText(),'Film Journeys');
    assert.match(await p.locator('.sr-journey-hero-art img').getAttribute('src'),/blade-runner-2049-ceremony-cinematography\.webp$/);
    assert.ok(await p.locator('.screening-intro').isHidden());
    const cover=await p.locator('#screening-journey-cover').boundingBox(),grid=await p.locator('.sr-journey-grid').boundingBox();
    assert.ok(cover.x===0&&cover.y<4&&grid.y-cover.y-cover.height>=65,'Full cover and clear separation before the cards');
    assert.equal(await p.locator('[data-open-journey]').count(),6);
    assert.equal(await p.locator('.ts-journey-lens,.sr-journey-tile-copy > span,.sr-journey-intro > p').count(),0);
    assert.ok(await p.locator('.sr-journey-tile').evaluateAll(cards=>cards.every(card=>getComputedStyle(card).borderBottomWidth==='0px'&&getComputedStyle(card.querySelector('.sr-journey-cover'),'::after').content==='none')));
    await capture(p,'journeys-directory');
    await current(p,'[data-open-journey]').click();await visible(p,'.sr-journey-stage');
    assert.ok(await p.locator('#screening-journey-cover').isHidden());
    assert.equal(await p.locator('.sr-journey-stage .lab-bridge').count(),0);
    assert.equal(await p.locator('.ts-journey-foot > span,.ts-journey-topic').count(),0);
    await capture(p,'journey-after');

    await open(p,'daily');await visible(p,'.sr-answer');
    assert.equal(await p.locator('[data-lab-second-look]').count(),0);
    await current(p,'[data-answer]').click();await visible(p,'.sr-feedback');
    assert.equal(await p.locator('.sr-feedback a,.sr-feedback .lab-bridge').count(),0);
    const daily=await state(p,dailyKey);
    await p.reload();await visible(p,'.sr-feedback');
    assert.deepEqual(await state(p,dailyKey),daily);
    for(let i=0;i<5;i++){
      if(await p.locator('[data-quiz-next]:visible').count())await p.locator('[data-quiz-next]').click();
      if(await p.locator('.sr-results-header').count())break;
      await current(p,'[data-answer]').click();
    }
    await visible(p,'.sr-results-header');await visible(p,'.lab-bulk-bridge');

    await p.goto(dev+'/awards.html?edition=2010-2019&film=prisoners');await visible(p,'#film-file-dialog[open]');
    await p.locator('details.file-connections summary').click();
    await visible(p,'.ts-file-journeys a[href*="mode=atlas"]');
    await visible(p,'.file-year a[data-archive-person]');
    await p.locator('.file-year a[data-archive-person]').filter({hasText:'Denis Villeneuve'}).click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Denis Villeneuve/);
    assert.equal(await p.locator('[data-lab-person-film]').count(),directed.length);
    await p.goto(dev+'/awards.html?edition=2010-2019&film=prisoners');await visible(p,'#film-file-dialog[open]');
    await p.locator('details.file-credits summary').click();
    await p.locator('details.file-credits a[data-archive-person]').filter({hasText:'Roger Deakins'}).first().click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Roger Deakins/);
    assert.ok(await p.locator('[data-lab-person-film="2010-2019/prisoners"]').count());
    await p.goto(dev+'/awards.html?edition=2010-2019&award=best-cinematography');
    await visible(p,'#award-dialog[open]');
    await p.locator('#award-dialog a[data-archive-person]').filter({hasText:'Roger Deakins'}).first().click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Roger Deakins/);
    await p.goto(dev+'/awards.html?edition=2010-2019&film=blade-runner-2049');
    await visible(p,'#film-file-dialog[open]');
    await p.locator('details.file-won-awards summary').click();
    await p.locator('details.file-won-awards a[data-archive-person]').filter({hasText:'Roger Deakins'}).first().click();
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Roger Deakins/);
    await p.goto(dev+'/index.html');
    await visible(p,'.archive-search-open');
    await p.locator('.archive-search-open').click();
    await visible(p,'#index-dialog[open]');
    await p.locator('#category-search').fill('Denis Villeneuve');
    const personSearch=p.locator('.person-index-row').filter({hasText:'Denis Villeneuve'});
    await personSearch.first().waitFor({state:'visible'});
    assert.equal(await personSearch.count(),1);
    await personSearch.click();
    await visible(p,'.lab-person-works');
    assert.equal(await p.locator('[data-lab-person-film]').count(),directed.length);
    // A film opened from a person works grid through the archive's layered
    // dossier is still able to navigate to the selected person.
    await p.locator('[data-lab-person-film="2010-2019/prisoners"] .lab-person-poster').click();
    const layer=p.frameLocator('dialog[open] iframe').first();
    await layer.locator('.file-year a[data-archive-person]').filter({hasText:'Denis Villeneuve'}).click({timeout:15000});
    await p.waitForURL(url=>url.pathname.endsWith('screening-room.html')&&url.searchParams.get('person')==='denisvilleneuve'&&url.searchParams.get('film')==='2010-2019/prisoners');
    await visible(p,'.lab-person-works');
    assert.match(await p.locator('.lab-heading h2').innerText(),/Denis Villeneuve/);
    for(const width of [1440,1879,2520]){
      await p.setViewportSize({width,height:1000});
      await p.goto(dev+'/cinema-profile.html?home=1');
      await visible(p,'.cp-intro-content');
      const profile=await p.locator('.cp-intro-content').boundingBox();
      await open(p,'atlas');await visible(p,'.lab-atlas-seed');
      const lab=await p.locator('.screening-page').boundingBox();
      assert.ok(Math.abs(profile.x-lab.x)<2&&Math.abs(profile.width-lab.width)<2,JSON.stringify({width,profile,lab}));
      if(width===1879){await capture(p,'atlas-wide',false);await capture(p,'atlas-wide-full');}
      await open(p,'');
      const programme=await p.locator('.sr-land-content').boundingBox();
      assert.ok(Math.abs(profile.x-programme.x)<2&&Math.abs(profile.width-programme.width)<2,JSON.stringify({width,profile,programme}));
    }
    await c.close();
    {
    const c=await context({width:1440,height:900}),{p}=await page(c);
    await open(p,'','',before);await capture(p,'before-landing');await capture(p,'before-landing-viewport',false);
    await open(p,'frame','',before);await visible(p,'.sr-still img');await capture(p,'before-frame');
    await open(p,'editor','',before);await visible(p,'.sr-editor');await capture(p,'before-editor');
    await open(p,'connections','',before);await visible(p,'.sr-connections');await p.locator('[data-connection-reveal]').click();await capture(p,'before-connections');
    await c.close();
    for(const width of [390,320,430]){
      const mc=await context({width,height:844},true),{p}=await page(mc);
      for(const [mode,selector,params] of [['','', ''],['atlas','.lab-atlas-seed',''],['threads','.lab-person-works','&person=denisvilleneuve&film=2010-2019%2Fprisoners'],['montage','.lab-montage-grid',''],['reel','.lab-reel-empty,.lab-reel-list',''],['frame','.sr-still',''],['editor','.sr-editor','']]){
        await open(p,mode,params||'');if(selector)await visible(p,selector);
        await assertFit(p,width+' '+(mode||'landing'));
        await assertThumbs(p);
        const active=await p.locator('.screening-navigation [aria-current="page"]').count();
        assert.equal(active,mode?1:0);
        if(await p.locator('.lab-subnav').count()){
          await p.locator('.lab-subnav').evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(resolve));});
          assert.ok(await p.locator('.lab-subnav').evaluate(nav=>{const r=nav.getBoundingClientRect(),a=nav.querySelector('[aria-current]').getBoundingClientRect();return a.left>=r.left-2&&a.right<=r.right+2;}),'Active Explore tab must fit');
        }
        if(width===390){
          await capture(p,(mode||'landing')+'-mobile');
          if(mode==='atlas'){
            await current(p,'[data-lab-compare]').click();await visible(p,'.lab-comparison-grid');
            await assertFit(p,'390 comparison');await capture(p,'atlas-compare-mobile');
            await p.locator('.lab-compare [data-lab-bulk]').click();
            await p.locator('.lab-subnav a[href*="mode=reel"]').click();await visible(p,'.lab-reel-list');
            await assertFit(p,'390 reel with items');await capture(p,'reel-kept-mobile');
          }
        }
      }
      await mc.close();
    }
    const bc=await context({width:390,height:844},true),{p:bp}=await page(bc);
    await open(bp,'','',before);await capture(bp,'before-landing-mobile');await bc.close();
    assert.deepEqual([...new Set(errors)],[],'Browser JavaScript errors');
    assert.deepEqual([...new Set(broken)],[],'Missing local assets');
    console.log('Verified '+stills.length+' indexed stills, 4 refined research experiences, PNG saving, cross-edition artist links, quiet quiz feedback, profile-aligned gutters, and 320/390/430px mobile layouts.');
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
