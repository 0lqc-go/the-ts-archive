/* Cinema Lab research edition: opt-in study and collecting tools. */
(() => {
  'use strict';
  const M=window.ArchiveLabModel;
  if(!M)return;
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
  const modes=['atlas','threads','montage','reel'];
  const modeLabels={atlas:'Frame Atlas',threads:'Archive Threads',montage:'Montage Study',reel:'My Reel'};
  const route=(mode,params={})=>{
    const query=new URLSearchParams({mode});
    for(const [key,value] of Object.entries(params))if(value)query.set(key,value);
    return 'screening-room.html?'+query;
  };
  const atlasHref=(entry,other=null)=>route('atlas',{film:entry.film.key,frame:M.fileName(entry.frame),with:other?.film.key,'with-frame':M.fileName(other?.frame)});
  const personHref=(name,film='')=>window.ArchiveExplore?.personHref(name,film)||route('threads',{person:M.personKey(name),film});
  const threadHref=(film,credit='')=>credit?personHref(credit.split('/').at(-1),film.key):route('threads',{film:film.key});
  const reelHref=route('reel');
  const reelKey='ts-archive-lab-research-reel-v1';

  function create({archive,models,activity,data,esc,poster,imageAttrs,focusHeading,read}) {
    const initial=new URLSearchParams(location.search);
    const validFilm=key=>M.findFilm(archive,key);
    const withFrame=film=>M.frameEntry(archive,film.key);
    const initialEntry=(key,ref)=>M.frameEntry(archive,key,ref);
    const defaultEntry=initialEntry('blade-runner-2049','680fd3349108.webp')||withFrame(archive.filmList.find(film=>film.frames.length));
    let atlasSeed=initialEntry(initial.get('film'),initial.get('frame'))||defaultEntry;
    if(!atlasSeed.frame)atlasSeed=defaultEntry;
    let comparison=initialEntry(initial.get('with'),initial.get('with-frame'));
    if(!comparison?.frame||comparison.frame.path===atlasSeed.frame.path)comparison=null;
    let atlasLens=initial.get('lens')==='themes'?'themes':'palette',atlasScope='all',atlasLimit=6;
    let paletteIndex=null,indexPromise=null;
    let creditIndex=null,peopleProfiles=null,peopleProfileList=[],profilesPromise=null;
    const threadContext=validFilm(initial.get('film'));
    const requestedPerson=initial.get('person')||initial.get('credit')||'';
    let threadRole='all',worksScope='top',worksLimit=16,showAllDirectors=false,peopleQuery='',peopleLimit=18;
    let reel=readReel(),selectedForCard=null;
    let activeMode='',renderCounter=0;
    let montage={caseId:'nora',context:0,step:0,responses:{},timer:null,playing:false};

    function readReel(){
      try{return M.cleanReel(archive,JSON.parse(localStorage.getItem(reelKey)||'null'));}
      catch{return M.cleanReel(archive,null);}
    }
    function reloadReel(){
      try{const raw=localStorage.getItem(reelKey);if(raw!==null)reel=M.cleanReel(archive,JSON.parse(raw));}catch{}
    }
    function persist(){
      try{localStorage.setItem(reelKey,JSON.stringify(reel));return true;}
      catch{return false;}
    }
    function updateQuery(params){
      try{
        const url=new URL(location.href);
        for(const [key,value] of Object.entries(params)){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);}
        history.replaceState(history.state,'',url);
      }catch{}
    }
    const heading=(title,copy='',extra='')=>`<div class="lab-heading"><div><h2 tabindex="-1">${esc(title)}</h2>${copy?`<p>${esc(copy)}</p>`:''}</div>${extra}</div>`;
    const subnav=mode=>{
      const visibleModes = ['atlas','threads'];
      if (mode === 'reel' || mode === 'montage') visibleModes.push(mode);
      requestAnimationFrame(()=>{
        const strip=$('.lab-subnav',activity),current=strip?.querySelector('[aria-current="page"]');
        if(!current||strip.scrollWidth<=strip.clientWidth)return;
        const bounds=strip.getBoundingClientRect(),tab=current.getBoundingClientRect();
        if(tab.right>bounds.right)strip.scrollLeft+=tab.right-bounds.right;
        else if(tab.left<bounds.left)strip.scrollLeft-=bounds.left-tab.left;
      });
      return `<nav class="lab-subnav" aria-label="Discover Cinema Lab">${visibleModes.map(item=>`<a href="${route(item)}"${item===mode?' aria-current="page"':''}>${modeLabels[item]}${item==='reel'&&reel.items.length?` <small>${reel.items.length}</small>`:''}</a>`).join('')}</nav>`;
    };
    const live=()=>'<p class="lab-live" role="status" aria-live="polite"></p>';
    function announce(message){
      let status=$('.lab-live',activity);
      if(!status){status=document.createElement('p');status.className='lab-live';status.setAttribute('role','status');activity.append(status);}
      status.textContent=message;
    }
    function frameImage(entry,sizes='(max-width: 680px) 94vw, 62vw',eager=false,altText){
      if(!entry?.frame)return poster(entry?.film);
      const frame=entry.frame;
      return `<img ${imageAttrs(frame.path,sizes,eager?960:640)} width="${frame.width}" height="${frame.height}" alt="${esc(altText??entry.film.title)}" loading="${eager?'eager':'lazy'}" decoding="async">`;
    }
    function figure(entry,opts={}){
      return `<figure class="lab-frame ${opts.className||''}"><div class="lab-frame-art">${frameImage(entry,opts.sizes,opts.eager)}</div><figcaption><a href="${esc(entry.film.href)}">${esc(entry.film.title)}</a><span>${esc(entry.film.year)}</span></figcaption></figure>`;
    }
    function selectionRows(entries){
      const seen=new Set();
      return entries.flatMap(entry=>{
        const film=entry.film||entry;
        if(!film?.key||seen.has(film.key))return [];seen.add(film.key);
        return [{key:film.key,frame:entry.frame?.path||film.frames?.[0]?.path||''}];
      });
    }
    function keepButton(entry,origin,label='Keep'){
      const existing=reel.items.find(item=>item.key===entry.film.key), replace=Boolean(existing&&origin==='Frame Atlas'&&entry.frame?.path&&entry.frame.path!==existing.frame),saved=Boolean(existing&&!replace);
      return `<button type="button" class="lab-link-button" data-lab-keep-key="${esc(entry.film.key)}" data-lab-keep-frame="${esc(entry.frame?.path||'')}" data-lab-origin="${esc(origin)}"${replace?' data-lab-replace-frame="true"':''} aria-pressed="${saved}" aria-label="${saved?'Kept in My Reel: ':replace?'Use this still in My Reel: ':'Keep in My Reel: '}${esc(entry.film.title)}">${saved?'Kept':replace?'Use this still in My Reel':esc(label)}</button>`;
    }
    function bulkButton(entries,origin,label){
      const rows=selectionRows(entries);
      if(!rows.length)return '';
      return `<button class="lab-link-button" type="button" data-lab-bulk="${esc(JSON.stringify(rows))}" data-lab-origin="${esc(origin)}">${esc(label)}</button>`;
    }
    function bulkBridge(entries,origin,label,extra=''){
      return selectionRows(entries).length?`<div class="lab-bridge lab-bulk-bridge">${bulkButton(entries,origin,label)}<a href="${reelHref}">My Reel</a>${extra}</div>`:'';
    }
    function answerBridge(question,mode){
      if(mode!=='frame')return '';
      const entry={film:question.film,frame:question.frame||question.film.frames[0]};
      return `<div class="lab-bridge lab-answer-keep">${keepButton(entry,'Guess the Frame','Keep in My Reel')}</div>`;
    }
    function resultBridge(session,mode){
      if(mode!=='daily')return '';
      const missed=session.questions.filter((question,index)=>question.correct.key!==session.answers[index]);
      const chosen=missed.length?missed:session.questions;
      const entries=chosen.flatMap(question=>question.answerKind==='winner'?question.candidate.films:question.answerKind==='pair'?question.films:[{film:question.film,frame:question.frame||question.film.frames[0]}]);
      return bulkBridge(entries,'Daily Challenge · study reel',missed.length?'Keep films to revisit':'Keep the films from this round');
    }
    activity.addEventListener('click',event=>{
      const button=event.target.closest('[data-lab-keep-key],[data-lab-bulk]');
      if(!button||button.disabled)return;
      reloadReel();
      let rows=[];
      try{
        rows=button.dataset.labBulk?JSON.parse(button.dataset.labBulk):[{key:button.dataset.labKeepKey,frame:button.dataset.labKeepFrame}];
      }catch{return;}
      const replace=button.dataset.labReplaceFrame==='true';
      const added=M.keep(reel,archive,rows,button.dataset.labOrigin||'Cinema Lab',{replaceFrame:replace});
      const saved=persist();
      if(button.dataset.labKeepKey){
        for(const item of $$('[data-lab-keep-key]',activity).filter(item=>item.dataset.labKeepKey===button.dataset.labKeepKey)){
          item.setAttribute('aria-pressed','true');item.textContent='Kept';item.setAttribute('aria-label','Kept in My Reel: '+validFilm(item.dataset.labKeepKey)?.title);delete item.dataset.labReplaceFrame;
        }
      }else{button.textContent='Kept in My Reel';button.disabled=true;}
      const reelTab=$('.lab-subnav a[href*="mode=reel"]',activity);
      if(reelTab)reelTab.innerHTML='My Reel'+(reel.items.length?` <small>${reel.items.length}</small>`:'');
      announce(replace?'Still updated in My Reel.':added?`${added} ${added===1?'film':'films'} kept${saved?' in My Reel':' during this visit'}.`:'Already in My Reel.');
    });

    // Guess the Frame: one deliberate second still, labelled as assisted.
    // Daily scoring/rotation and the default difficulty are untouched.
    function secondLookMarkup(question,session){
      const second=M.secondLook(question);
      if(!second)return '';
      const used=Boolean(session.hints?.[question.key]);
      const answered=session.index<session.answers.length;
      const view=session.hintViews?.[question.key]===1?1:2;
      return `<div class="lab-second-look"><div id="lab-second-still"${used&&view===2?'':' hidden'}>${used?`<div class="lab-hint-art">${frameImage({film:question.film,frame:second},'(max-width: 680px) 94vw, 60vw',true,'Second film still for the same question')}</div>`:''}</div>${used?`<div class="lab-hint-controls" role="group" aria-label="View either film still"><button type="button" class="lab-link-button" data-lab-hint-view="1" aria-pressed="${view===1}">Frame 1</button><button type="button" class="lab-link-button" data-lab-hint-view="2" aria-pressed="${view===2}">Frame 2</button><small>Second look · assisted</small></div>`:`<button type="button" class="lab-link-button" data-lab-second-look aria-expanded="false" aria-controls="lab-second-still"${answered?' disabled':''}>Second look</button><small>Optional hint</small>`}</div>`;
    }
    function bindSecondLook(question,session){
      const first=$('.lab-frame-question > .sr-still',activity),second=$('#lab-second-still',activity);
      const setView=view=>{
        (session.hintViews||={})[question.key]=view;
        if(first)first.hidden=view===2;
        if(second)second.hidden=view===1;
        $$('[data-lab-hint-view]',activity).forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.labHintView)===view)));
      };
      if(session.hints?.[question.key]){
        setView(session.hintViews?.[question.key]||2);
        $$('[data-lab-hint-view]',activity).forEach(button=>button.addEventListener('click',()=>setView(Number(button.dataset.labHintView))));
      }
      $('[data-lab-second-look]',activity)?.addEventListener('click',()=>{
        if(session.index<session.answers.length||session.hints?.[question.key])return;
        (session.hints||={})[question.key]=true;
        const old=$('.lab-second-look',activity);old.outerHTML=secondLookMarkup(question,session);
        bindSecondLook(question,session);
        announce('Second still revealed. This solve will be marked as assisted.');
        $('[data-lab-hint-view="2"]',activity)?.focus({preventScroll:true});
      });
    }
    function hintResult(session){
      const used=session.questions.filter(q=>session.hints?.[q.key]).length;
      const assisted=session.questions.filter((q,i)=>session.hints?.[q.key]&&session.answers[i]===q.correct.key).length;
      return used? `${used} second look${used===1?'':'s'} · ${assisted} assisted correct.`:'';
    }
    function afterAnswer(question,session){
      const button=$('[data-lab-second-look]',activity);
      if(button&&!session.hints?.[question.key])button.closest('.lab-second-look').hidden=true;
    }
    function swatches(palette){
      if(!palette?.length)return '';
      const valid=palette.filter(item=>/^#[0-9a-f]{6}$/i.test(item.color)&&Number.isFinite(item.weight)&&item.weight>0);
      return `<div class="lab-swatches" aria-label="Sampled palette: ${valid.map(item=>esc(item.color)).join(', ')}" role="img">${valid.map(item=>`<span style="--swatch:${item.color};--weight:${Math.max(.055,item.weight).toFixed(5)}" title="${item.color}"></span>`).join('')}</div>`;
    }
    const paletteFor=entry=>paletteIndex?.frames?.[entry.frame?.path]?.palette||[];
    const noteMarkup=entry=>{
      const notes=M.notesFor(entry);
      return notes.length?`<details class="lab-reading"><summary>Look closer</summary><dl>${notes.map(([name,text])=>`<div><dt>${esc(name)}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl></details>`:'';
    };
    const filmOptions=(films,selected)=>films.map(film=>`<option value="${esc(film.key)}"${film.key===selected?' selected':''}>${esc(film.title)} · ${esc(film.year)}</option>`).join('');
    const filmSort=(a,b)=>a.title.localeCompare(b.title)||a.year-b.year;
    function atlasQuery(){
      updateQuery({film:atlasSeed.film.key,frame:M.fileName(atlasSeed.frame),lens:atlasLens==='themes'?'themes':'',with:comparison?.film.key,'with-frame':M.fileName(comparison?.frame)});
    }
    function setAtlasSeed(entry){
      atlasSeed=entry;comparison=null;atlasLimit=6;atlasQuery();drawAtlas();
      $('#lab-atlas-seed-heading',activity)?.focus({preventScroll:true});
    }
    async function renderAtlas(){
      if(!paletteIndex){
        activity.innerHTML=subnav('atlas')+heading('Frame Atlas','Follow colour or an editorial theme.')+'<p role="status" class="sr-empty">Preparing the archive’s stills…</p>';
        const ticket=++renderCounter;
        try{
          indexPromise??=read('content/lab-atlas.json').then(index=>{if(index?.schema!==1||!index.frames)throw new Error('Invalid palette index');return index;}).catch(error=>{indexPromise=null;throw error;});
          paletteIndex=await indexPromise;
        }catch{
          if(activeMode==='atlas'&&ticket===renderCounter){activity.innerHTML=subnav('atlas')+heading('Frame Atlas')+'<p class="sr-empty">The palette index could not be loaded.</p><button class="sr-secondary" type="button" id="lab-atlas-retry">Try again</button>';$('#lab-atlas-retry',activity).addEventListener('click',renderAtlas);}
          return;
        }
        if(activeMode!=='atlas'||ticket!==renderCounter)return;
      }
      drawAtlas();
    }
    function drawAtlas(){
      const films=archive.filmList.filter(film=>film.frames.some(frame=>paletteIndex.frames[frame.path])).sort(filmSort);
      if(!paletteFor(atlasSeed).length)atlasSeed=withFrame(films[0]);
      const list=M.rankFrames(archive,paletteIndex,atlasSeed,{lens:atlasLens,scope:atlasScope,limit:atlasLimit+1});
      const results=list.slice(0,atlasLimit);
      const frameIndex=atlasSeed.film.frames.findIndex(frame=>frame.path===atlasSeed.frame.path);
      const relatedHeading=atlasLens==='palette'?'Related palettes':'Related themes';
      const sameFilm=comparison?.film.key===atlasSeed.film.key;
      const common=comparison?M.sharedTags(atlasSeed.film,comparison.film):[];
      const compareMarkup=comparison?`<section class="lab-compare" aria-labelledby="lab-compare-title"><div class="lab-section-heading"><h3 id="lab-compare-title" tabindex="-1">Compare frames</h3><button class="lab-icon-action" id="lab-compare-close" type="button" aria-label="Close comparison" title="Close comparison">×</button></div><div class="lab-comparison-grid">${[atlasSeed,comparison].map(item=>`<div>${figure(item,{sizes:'(max-width:680px) 94vw, 46vw',eager:true})}${swatches(paletteFor(item))}${noteMarkup(item)}</div>`).join('')}</div>${common.length&&!sameFilm?`<p class="lab-fine">${esc(common.join(' · '))}</p>`:''}<div class="lab-bridge">${bulkButton([atlasSeed,comparison],'Frame Atlas · comparison',sameFilm?'Keep film':'Keep both films')}<button type="button" class="lab-link-button" id="lab-compare-seed">Use second frame</button></div></section>`:'';
      const compareIcon='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3v14" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 2"/><rect x="2.5" y="5" width="6.5" height="10" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="11" y="5" width="6.5" height="10" rx="1" stroke="currentColor" stroke-width="1.3"/></svg>';
      const lens=`<div class="lab-switch lab-atlas-lens" role="group" aria-label="Discovery lens"><button type="button" data-lab-lens="palette" aria-pressed="${atlasLens==='palette'}">Colour</button><button type="button" data-lab-lens="themes" aria-pressed="${atlasLens==='themes'}">Theme</button></div>`;
      const label=atlasSeed.frame.label&&!/^Film still$/i.test(atlasSeed.frame.label)?atlasSeed.frame.label:'';
      activity.innerHTML=subnav('atlas')+heading('Frame Atlas')+
        `<div class="lab-atlas-controls"><label><span>Choose a film</span><select id="lab-atlas-film">${filmOptions(films,atlasSeed.film.key)}</select></label></div>
        <section class="lab-atlas-seed">
          <div class="lab-atlas-art lab-frame-art">${frameImage(atlasSeed,'(max-width:760px) 94vw, 59vw',true)}</div>
          <div class="lab-atlas-frame-footer"><span class="lab-atlas-frame-credit"><a href="${esc(atlasSeed.film.href)}">${esc(atlasSeed.film.title)}</a> <small>${esc(atlasSeed.film.year)}</small></span><div class="lab-frame-steps"><button type="button" class="lab-link-button" data-lab-frame-step="-1"${frameIndex===0?' disabled':''} aria-label="Previous still">←</button><span>${frameIndex+1} / ${atlasSeed.film.frames.length}</span><button type="button" class="lab-link-button" data-lab-frame-step="1"${frameIndex===atlasSeed.film.frames.length-1?' disabled':''} aria-label="Next still">→</button></div></div>
          <div class="lab-seed-copy"><h3 id="lab-atlas-seed-heading" tabindex="-1"><a href="${esc(atlasSeed.film.href)}">${esc(atlasSeed.film.title)}</a> <small>${esc(atlasSeed.film.year)}</small></h3>${atlasLens==='palette'?swatches(paletteFor(atlasSeed)):`<p class="lab-fine">${esc(atlasSeed.film.tags.slice(0,4).join(' · '))}</p>`}${label?`<p class="lab-seed-frame-label">${esc(label)}</p>`:''}${noteMarkup(atlasSeed)}<div class="lab-atlas-tail"><div class="lab-bridge">${keepButton(atlasSeed,'Frame Atlas','Keep in My Reel')}<a href="${threadHref(atlasSeed.film)}">Cast &amp; crew</a></div>${lens}</div></div>
        </section>
        ${compareMarkup}<section class="lab-atlas-results" aria-labelledby="lab-related-title"><div class="lab-section-heading"><h3 id="lab-related-title">${relatedHeading}</h3><div class="lab-atlas-filters"><span class="lab-compare-legend">${compareIcon}<span>Compare</span></span><label class="lab-scope"><span class="lab-sr-only">Decade</span><select id="lab-atlas-scope" aria-label="Filter by decade"><option value="all">All decades</option>${[...archive.ballotEditions.values()].map(ed=>`<option value="${esc(ed.id)}"${atlasScope===ed.id?' selected':''}>${esc(ed.period)}</option>`).join('')}</select></label></div></div>
        <div class="lab-frame-grid">${results.map(item=>`<article class="lab-frame-card"><button class="lab-image-button" type="button" data-lab-atlas-seed="${esc(item.film.key)}" data-frame="${esc(item.frame.path)}" aria-label="Explore ${esc(item.film.title)} as the next frame">${frameImage(item,'(max-width:760px) 45vw, 27vw')}</button><div class="lab-card-line"><div class="lab-card-caption"><strong><a href="${esc(item.film.href)}">${esc(item.film.title)}</a></strong><small>${esc(item.film.year)}</small></div><button class="lab-icon-action lab-compare-action" type="button" data-lab-compare="${esc(item.film.key)}" data-frame="${esc(item.frame.path)}" aria-label="Compare with ${esc(item.film.title)}" title="Compare with ${esc(item.film.title)}">${compareIcon}</button></div>${atlasLens==='palette'?swatches(item.palette):`<p class="lab-card-themes">${esc(item.tags.slice(0,2).join(' · '))}</p>`}</article>`).join('')}</div>
        ${results.length?'':'<p class="sr-empty">No shared themes in this selection. Try colour or another film.</p>'}${list.length>atlasLimit?`<button class="sr-secondary lab-load-more" id="lab-atlas-more" type="button">Show more frames</button>`:''}</section><details class="lab-method"><summary>About this comparison</summary><p>Five weighted colour clusters are calculated from a small sample of each original archive still. Similarity compares those sampled colours in a perceptual colour space; it is not a measure of cinematography, emotion, or the whole film. Themes come from the archive’s editorial catalogue.</p>${atlasSeed.frame.source?`<p><a href="${esc(atlasSeed.frame.source)}" target="_blank" rel="noopener noreferrer">Source of the selected still</a></p>`:''}</details>${live()}`;
      $('#lab-atlas-film',activity).addEventListener('change',event=>{setAtlasSeed(initialEntry(event.target.value));$('#lab-atlas-film',activity)?.focus({preventScroll:true});});
      $$('[data-lab-lens]',activity).forEach(button=>button.addEventListener('click',()=>{atlasLens=button.dataset.labLens;atlasLimit=6;atlasQuery();drawAtlas();$('[data-lab-lens="'+atlasLens+'"]',activity)?.focus({preventScroll:true});}));
      $('#lab-atlas-scope',activity).addEventListener('change',event=>{atlasScope=event.target.value;atlasLimit=6;drawAtlas();$('#lab-atlas-scope',activity)?.focus({preventScroll:true});});
      $$('[data-lab-frame-step]',activity).forEach(button=>button.addEventListener('click',()=>{const next=atlasSeed.film.frames[frameIndex+Number(button.dataset.labFrameStep)];if(next){atlasSeed={film:atlasSeed.film,frame:next};comparison=null;atlasQuery();drawAtlas();$('[data-lab-frame-step="'+button.dataset.labFrameStep+'"]',activity)?.focus({preventScroll:true});}}));
      $$('[data-lab-atlas-seed]',activity).forEach(button=>button.addEventListener('click',()=>{setAtlasSeed(initialEntry(button.dataset.labAtlasSeed,button.dataset.frame));$('.lab-atlas-seed',activity)?.scrollIntoView({block:'start',behavior:'instant'});}));
      $$('[data-lab-compare]',activity).forEach(button=>button.addEventListener('click',()=>{comparison=initialEntry(button.dataset.labCompare,button.dataset.frame);atlasQuery();drawAtlas();const title=$('#lab-compare-title',activity);title?.focus({preventScroll:true});title?.scrollIntoView({block:'start',behavior:'instant'});}));
      $('#lab-compare-close',activity)?.addEventListener('click',()=>{comparison=null;atlasQuery();drawAtlas();$('#lab-related-title',activity)?.scrollIntoView({block:'start',behavior:'instant'});});
      $('#lab-compare-seed',activity)?.addEventListener('click',()=>{setAtlasSeed(comparison);$('.lab-atlas-seed',activity)?.scrollIntoView({block:'start',behavior:'instant'});});
      $('#lab-atlas-more',activity)?.addEventListener('click',()=>{atlasLimit+=6;drawAtlas();const next=$$('[data-lab-compare]',activity)[atlasLimit-6];next?.focus({preventScroll:true});});
    }

    const roleText=roles=>Object.keys(M.roleLabels).filter(role=>roles.has(role)).map(role=>M.roleLabels[role]).join(' · ');
    const peopleHome=()=>`<a class="lab-link lab-people-home" href="${route('threads')}">All people</a>`;
    function editorialEchoes(film,person=null){
      if(!film)return '';
      // Echoes refer to the source FILM, not the artist. Never mix them
      // into the filmography or duplicate the person's credited works.
      const echoes=data.connectionFilms(archive,film.key,8).filter(item=>!person?.items.has(item.film.key)).slice(0,3);
      if(!echoes.length)return '';
      return `<aside class="lab-echoes" aria-label="Editorial echoes for ${esc(film.title)}"><div class="lab-echo-heading"><h3>Editorial echoes</h3><span>Related to ${esc(film.title)}</span></div><div class="lab-echo-grid">${echoes.map(item=>`<a class="lab-echo-card" href="${esc(item.film.href)}"><span class="lab-echo-art">${frameImage(withFrame(item.film),'124px')}</span><span><strong>${esc(item.film.title)}</strong><small>${esc(item.film.year)} · ${esc(item.reason)}</small></span></a>`).join('')}</div></aside>`;
    }
    function personPoster(film){
      return film.poster?`<img ${imageAttrs(film.poster,'(max-width:760px) 32vw, 200px',320)} width="200" height="300" loading="lazy" decoding="async" alt="">`:frameImage(withFrame(film),'200px',false,'');
    }
    function miniPosters(person){
      const works=[...person.items.values()].sort((a,b)=>b.film.year-a.film.year||filmSort(a.film,b.film));
      const items=works.filter(w=>w.film.poster).slice(0,3);
      if(!items.length)return '';
      return `<span class="lab-person-mini-posters" aria-hidden="true">${items.map(w=>`<img ${imageAttrs(w.film.poster,'32px',120)} width="26" height="39" loading="lazy" decoding="async" alt="">`).join('')}</span>`;
    }
    async function ensureProfiles(){
      if(peopleProfiles)return;
      try{
        profilesPromise??=read('content/people-profiles.json').catch(()=>({profiles:[]}));
        const raw=await profilesPromise;
        const list=Array.isArray(raw?.profiles)?raw.profiles:[];
        peopleProfileList=list;
        peopleProfiles=new Map(list.map(p=>[p.id,p]));
      }catch{
        peopleProfileList=[];
        peopleProfiles=new Map();
      }
    }
    let rankedWorksCache=null;
    function getRankedWorks(){
      if(rankedWorksCache)return rankedWorksCache;
      const metaByKey=new Map();
      for(const model of models||[]){
        const ed=model.edition?.id;
        const spotlightSlugs=new Set([
          ...(model.data?.spotlights?.performances||[]).flatMap(x=>x.films||[]),
          ...(model.data?.spotlights?.actors||[]).flatMap(x=>x.films||[]),
          ...(model.data?.watch?.films||[])
        ]);
        for(const [slug,info] of Object.entries(model.data?.films||{})){
          metaByKey.set(`${ed}/${slug}`,{
            yearLabel:info.yearLabel||'',
            director:info.director||'',
            isShelf:Boolean(!spotlightSlugs.has(slug)&&info.credits?.length&&info.kind!=='award')
          });
        }
      }
      const dedup=new Map();
      for(const film of archive.filmList||[]){
        if(!film.poster)continue;
        const meta=metaByKey.get(film.key)||{};
        const isShelf=Boolean(meta.isShelf&&film.wins.length===0&&film.mentions.length===0);
        const score=film.wins.length*10+film.mentions.length*3+(isShelf?4:0)+Math.min(film.frames.length,5)*0.2;
        const dedupKey=M.personKey(film.title)+'|'+film.year;
        const prev=dedup.get(dedupKey);
        if(!prev||score>prev.score)dedup.set(dedupKey,{film,score,isShelf,yearLabel:meta.yearLabel||film.year,director:meta.director||''});
      }
      rankedWorksCache=[...dedup.values()].sort((a,b)=>b.score-a.score||b.film.year-a.film.year||filmSort(a.film,b.film));
      return rankedWorksCache;
    }
    const worksScopeLabels={top:'Top works','2020-2026':'2020–2026','2010-2019':'2010–2019',shelf:'Shelf'};
    function topWorksMarkup(){
      const q=M.personKey(peopleQuery);
      const qLower=peopleQuery.trim().toLowerCase();
      let list=getRankedWorks().filter(item=>{
        // Shelf entries have an internal edition key for their film-file route.
        // A date tab is about the actual release year, not that storage key.
        const year=Number(item.film.year);
        if(worksScope==='2020-2026'&&!(year>=2020&&year<=2026))return false;
        if(worksScope==='2010-2019'&&!(year>=2010&&year<=2019))return false;
        if(worksScope==='shelf'&&!item.isShelf)return false;
        if(!q)return true;
        return M.personKey(item.film.title).includes(q)||String(item.yearLabel).toLowerCase().includes(qLower)||M.personKey(item.director).includes(q);
      });
      if(!list.length)return '';
      const visible=q?list.slice(0,24):list.slice(0,worksLimit);
      const cards=visible.map(item=>{
        const f=item.film;
        const wins=f.wins.length;
        const badge=wins?`${wins} ${wins===1?'award':'awards'}`:(item.isShelf?'Archive file':(f.mentions.length?`${f.mentions.length} ${f.mentions.length===1?'mention':'mentions'}`:''));
        return `<article class="lab-work-tile">
          <a class="lab-person-poster" href="${esc(f.href)}" aria-label="${esc(f.title+' ('+item.yearLabel+')')}">${personPoster(f)}</a>
          <a class="lab-person-film-title" href="${esc(f.href)}">${esc(f.title)}</a>
          <div class="lab-work-sub"><small>${esc(item.yearLabel)}${badge?`<span class="lab-work-badge"> · ${esc(badge)}</span>`:''}</small><a class="lab-work-credits-link" href="${route('threads',{film:f.key})}" aria-label="Cast and crew for ${esc(f.title)}" title="Cast & crew">Credits</a></div>
        </article>`;
      }).join('');
      return `<section class="lab-works-section" aria-label="Top works in the archive"><div class="lab-person-works">${cards}</div>${!q&&list.length>visible.length?`<button class="sr-secondary lab-load-more" id="lab-works-more" type="button">Show more works</button>`:''}</section>`;
    }
    function artistStripRow(category,title,limit=6,canExpand=false){
      const key=M.personKey(peopleQuery);
      const all=peopleProfileList.filter(p=>{
        if(p.category!==category)return false;
        const person=creditIndex.forPerson(p.id);
        if(!person)return false;
        if(!key)return true;
        return p.id.includes(key)||M.personKey(p.name).includes(key)||[...creditIndex.aliases].some(([alias,id])=>id===p.id&&alias.includes(key));
      });
      if(!all.length)return '';
      const items=key||!canExpand||showAllDirectors?all:all.slice(0,limit);
      const toggleBtn=canExpand&&!key&&all.length>limit
        ? `<button type="button" class="lab-link-button lab-strip-toggle" data-lab-toggle-directors>${showAllDirectors?'Show top 6':`View all ${all.length}`}</button>`
        : `<span>${all.length} ${all.length===1?'artist':'artists'}</span>`;
      return `<section class="lab-artist-row-section" aria-labelledby="lab-row-${category}">
        <div class="lab-directory-heading"><h3 id="lab-row-${category}">${esc(title)}</h3>${toggleBtn}</div>
        <div class="lab-artist-strip">${items.map(p=>{
          const person=creditIndex.forPerson(p.id);
          const count=person?.items.size||0;
          return `<a class="lab-artist-pill" href="${personHref(p.id)}" aria-label="${esc(p.name)} — ${count} ${count===1?'work':'works'}">
            <span class="lab-artist-pill-thumb"><img src="${esc(p.portrait)}" width="${p.width||600}" height="${p.height||900}" alt="" loading="lazy" decoding="async"></span>
            <span class="lab-artist-pill-copy"><strong>${esc(p.name)}</strong><small>${count} ${count===1?'work':'works'}</small></span>
          </a>`;
        }).join('')}</div>
      </section>`;
    }
    function directoryMarkup(){
      const key=M.personKey(peopleQuery);
      const worksBlock=topWorksMarkup();
      const directorsRow=artistStripRow('directors','Top directors',6,true);
      const composersRow=artistStripRow('composers','Top composers',6,false);
      const filteredPeople=creditIndex.directory.filter(person=>{
        if(!key)return true;
        return person.id.includes(key)||M.personKey(person.name).includes(key)||[...creditIndex.aliases].some(([alias,id])=>id===person.id&&alias.includes(key));
      }).sort((a,b)=>b.items.size-a.items.size||a.name.localeCompare(b.name));
      const visiblePeople=filteredPeople.slice(0,peopleLimit);
      const peopleRows=visiblePeople.map(person=>{
        const prof=peopleProfiles?.get(person.id);
        const avatar=prof?`<span class="lab-row-avatar" aria-hidden="true"><img src="${esc(prof.portrait)}" width="30" height="40" loading="lazy" decoding="async" alt=""></span>`:'';
        return `<a class="lab-person-index-row" href="${personHref(person.id)}"><span class="lab-person-index-left">${avatar}<span class="lab-person-index-copy"><strong>${esc(person.name)}</strong><small>${esc(roleText(person.roles))} · ${person.items.size} ${person.items.size===1?'work':'works'}</small></span></span>${miniPosters(person)}</a>`;
      }).join('');
      const creditsBlock=visiblePeople.length
        ? (key
            ? `<section class="lab-directory-section" aria-labelledby="lab-all-credits-title"><div class="lab-directory-heading"><h3 id="lab-all-credits-title">Matching cast &amp; crew</h3><span>${filteredPeople.length} ${filteredPeople.length===1?'person':'people'}</span></div><div class="lab-people-directory">${peopleRows}</div>${filteredPeople.length>visiblePeople.length?`<button class="sr-secondary lab-load-more" id="lab-people-more" type="button">Show more people</button>`:''}</section>`
            : `<details class="lab-directory-section lab-credits-disclosure"><summary class="lab-directory-heading"><span class="lab-credits-summary-title">All cast &amp; crew</span><span class="lab-credits-summary-meta">${filteredPeople.length} people <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2 4 4 4 4-4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></summary><div class="lab-people-directory">${peopleRows}</div>${filteredPeople.length>visiblePeople.length?`<button class="sr-secondary lab-load-more" id="lab-people-more" type="button">Show more people</button>`:''}</details>`)
        : '';
      const combined=worksBlock+directorsRow+composersRow+creditsBlock;
      return combined||'<p class="sr-empty">No matching film or person in the archive.</p>';
    }
    function drawPeopleDirectory(unavailable=false){
      const tabs=['top','2020-2026','2010-2019','shelf'].map(scope=>`<button type="button" data-lab-scope="${scope}" aria-pressed="${worksScope===scope}">${worksScopeLabels[scope]}</button>`).join('');
      const hasCover=document.body.classList.contains('sr-threads-directory-page');
      activity.innerHTML=subnav('threads')+(hasCover?'':heading('Archive Threads','Top works, directors, composers and credits across the archive.'))+
        `<div class="lab-threads-toolbar"><div class="lab-artist-tabs" role="group" aria-label="Filter archive works">${tabs}</div><div class="lab-people-search"><label class="lab-sr-only" for="lab-people-query">Find a film or person</label><input type="search" id="lab-people-query" placeholder="Search films or people…" value="${esc(peopleQuery)}" autocomplete="off"></div></div>${unavailable?'<p class="lab-fine">No matching credit was found for this name.</p>':''}<div id="lab-people-results">${directoryMarkup()}</div>${live()}`;
      const results=$('#lab-people-results',activity);
      const bindResults=()=>{
        $('#lab-works-more',results)?.addEventListener('click',()=>{worksLimit+=16;results.innerHTML=directoryMarkup();bindResults();});
        $('#lab-people-more',results)?.addEventListener('click',()=>{peopleLimit+=24;results.innerHTML=directoryMarkup();const det=results.querySelector('.lab-credits-disclosure');if(det)det.open=true;bindResults();});
        $('[data-lab-toggle-directors]',results)?.addEventListener('click',()=>{showAllDirectors=!showAllDirectors;results.innerHTML=directoryMarkup();bindResults();});
      };
      $('#lab-people-query',activity).addEventListener('input',event=>{peopleQuery=event.target.value;peopleLimit=18;results.innerHTML=directoryMarkup();bindResults();});
      $$('[data-lab-scope]',activity).forEach(btn=>btn.addEventListener('click',()=>{
        worksScope=btn.dataset.labScope;worksLimit=16;
        $$('[data-lab-scope]',activity).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.labScope===worksScope)));
        results.innerHTML=directoryMarkup();bindResults();
      }));
      bindResults();
    }
    function filmCredits(film){
      const groups=creditIndex.forFilm(film.key),byRole=new Map();
      for(const group of groups){const list=byRole.get(group.role)||[];list.push(group);byRole.set(group.role,list);}
      activity.innerHTML=subnav('threads')+heading(film.title,'Cast & crew · '+film.year,peopleHome())+
        `<div class="lab-film-credits">${[...byRole.entries()].map(([role,items])=>`<div class="lab-film-credit-row"><small>${esc(role==='actors'?'Cast':M.roleLabels[role])}</small><div>${items.map(item=>`<a href="${personHref(item.id,film.key)}">${esc(item.name)}</a>`).join('')}</div></div>`).join('')||'<p class="sr-empty">No named credits are recorded for this film.</p>'}</div><div class="lab-film-credits-return"><a class="lab-link" href="${esc(film.href)}">Film file</a></div>${editorialEchoes(film)}${live()}`;
    }
    function creditDetails(works){
      return `<details class="lab-method lab-credit-sources"><summary>Credit details</summary><p>Recorded credits from the archive’s awards, film files, Oscar Snubs and curated film questions. This list is limited to the archive’s named credits.</p><ul>${works.map(item=>`<li><strong>${esc(item.film.title)}</strong><span>${[...item.roles].flatMap(([role,sources])=>sources.map(source=>source.href?`<a href="${esc(source.href)}">${esc(source.label)}</a>`:`<span>${esc(source.label)}</span>`)).join(' · ')}</span></li>`).join('')}</ul></details>`;
    }
    function drawPerson(person){
      const origin=threadContext&&person.items.has(threadContext.key)?threadContext:null;
      const works=[...person.items.values()].filter(item=>threadRole==='all'||item.roles.has(threadRole)).sort((a,b)=>b.film.year-a.film.year||filmSort(a.film,b.film));
      const roles=Object.keys(M.roleLabels).filter(role=>person.roles.has(role));
      const scopeText=works.length+(works.length===1?' work':' works')+' in the archive';
      const profile=peopleProfiles?.get(person.id)||null;
      const worksGrid=`<div class="lab-filmography-toolbar"><div><h3 id="lab-filmography-title">Films in the archive</h3><p class="lab-fine">${scopeText}</p></div>${roles.length>1?`<div class="lab-role-filter" role="group" aria-label="Filter roles"><button type="button" data-lab-role="all" aria-pressed="${threadRole==='all'}">All</button>${roles.map(role=>`<button type="button" data-lab-role="${role}" aria-pressed="${threadRole===role}">${esc(M.roleLabels[role])}</button>`).join('')}</div>`:''}</div>
        <div class="lab-person-works${profile?' is-lb-grid':''}">${works.map(item=>`<article class="lab-person-work" data-lab-person-film="${esc(item.film.key)}"><a class="lab-person-poster" href="${esc(item.film.href)}" aria-label="${esc(item.film.title+' ('+(item.film.yearLabel||item.film.year)+')')}">${personPoster(item.film)}</a><a class="lab-person-film-title" href="${esc(item.film.href)}">${esc(item.film.title)}</a><small>${esc(item.film.yearLabel||item.film.year)}${roles.length>1&&threadRole==='all'?' · '+esc(roleText(item.roles)):''}</small></article>`).join('')}</div>
        <div class="lab-person-foot">${bulkButton(works.map(item=>item.film),'Archive Threads · '+person.name,'Keep films')}${origin?`<a class="lab-link" href="${esc(origin.href)}">From ${esc(origin.title)}</a>`:''}</div>`;
      if(profile){
        activity.innerHTML=subnav('threads')+
          `<div class="lab-lb-person-head"><div><p class="eyebrow">${esc(roleText(person.roles))}</p><h2 tabindex="-1">${esc(person.name)}</h2></div>${peopleHome()}</div>
          <div class="lab-lb-person-layout">
            <section class="lab-lb-person-main" aria-labelledby="lab-filmography-title">${worksGrid}</section>
            <aside class="lab-lb-person-aside" aria-label="About ${esc(person.name)}">
              <div class="lab-lb-portrait"><img src="${esc(profile.portrait)}" width="${profile.width||600}" height="${profile.height||900}" alt="${esc(person.name)}" decoding="async"></div>
              <p class="lab-lb-bio">${esc(profile.bio)}</p>
              <div class="lab-lb-meta"><span>${scopeText}</span>${profile.letterboxd?`<a class="lab-link" href="${esc(profile.letterboxd)}" target="_blank" rel="noopener noreferrer">Letterboxd ↗</a>`:''}</div>
            </aside>
          </div>${creditDetails(works)}${editorialEchoes(origin,person)}${live()}`;
      }else{
        activity.innerHTML=subnav('threads')+heading(person.name,roleText(person.roles),peopleHome())+
          `<section class="lab-thread-results" aria-labelledby="lab-filmography-title">${worksGrid}</section>${creditDetails(works)}${editorialEchoes(origin,person)}${live()}`;
      }
      $$('[data-lab-role]',activity).forEach(button=>button.addEventListener('click',()=>{threadRole=button.dataset.labRole;drawPerson(person);$$('[data-lab-role]',activity).find(item=>item.dataset.labRole===threadRole)?.focus({preventScroll:true});}));
    }
    async function drawThreads(){
      creditIndex??=M.indexCredits(archive,models);
      const ticket=++renderCounter;
      await ensureProfiles();
      if(activeMode!=='threads'||ticket!==renderCounter)return;
      const person=creditIndex.forPerson(requestedPerson);
      if(person){
        // Preserve old film+credit links as a direct person page.
        if(initial.has('credit'))updateQuery({person:person.id,credit:''});
        drawPerson(person);
      }else if(!requestedPerson&&threadContext)filmCredits(threadContext);
      else drawPeopleDirectory(Boolean(requestedPerson));
    }

    // The montage is an authored still experiment, not a purported scene edit.
    const feelings=['Longing','Solitude','Unease','Curiosity','Other / no clear feeling'];
    const currentCase=()=>M.montageCases.find(item=>item.id===montage.caseId)||M.montageCases[0];
    const caseFace=item=>initialEntry(...item.face);
    const caseContext=(item,index)=>initialEntry(...item.contexts[index].film);
    function stopMontage(){
      if(montage.timer)clearTimeout(montage.timer);
      montage.timer=null;montage.playing=false;
    }
    function drawMontageStage(){
      if(activeMode!=='montage')return;
      const item=currentCase(),face=caseFace(item),context=caseContext(item,montage.context);
      const entry=montage.step===1?context:face;
      const stage=$('#lab-montage-stage',activity);
      if(!stage)return;
      stage.innerHTML=frameImage(entry,'(max-width:680px) 94vw, 58vw',true);
      $$('[data-lab-cut-step]',activity).forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.labCutStep)===montage.step)));
      const play=$('#lab-play-cut',activity);play.textContent=montage.playing?'Stop':'Play 3 shots';play.setAttribute('aria-pressed',String(montage.playing));
      const label=$('#lab-montage-step-label',activity);label.textContent=`${montage.step+1} of 3 · ${montage.step===1?'Context':montage.step===0?'The face':'The same face'}`;
      const credit=$('#lab-montage-credit',activity);credit.textContent=`${entry.film.title} · ${entry.film.year}`;
    }
    function playMontage(){
      if(montage.playing){stopMontage();drawMontageStage();return;}
      stopMontage();montage.playing=true;montage.step=0;drawMontageStage();
      const advance=()=>{
        if(!montage.playing||activeMode!=='montage')return;
        montage.step++;drawMontageStage();
        if(montage.step===2){montage.timer=setTimeout(()=>{stopMontage();drawMontageStage();},1300);}
        else montage.timer=setTimeout(advance,2200);
      };
      montage.timer=setTimeout(advance,1300);
    }
    function drawMontage(){
      stopMontage();
      const item=currentCase(),face=caseFace(item),context=caseContext(item,montage.context);
      const responses=montage.responses[item.id]||{};
      const choice=responses[montage.context]||'';
      activity.innerHTML=subnav('montage')+heading('Montage Study','Change the middle shot. Watch how the same face changes meaning.')+
        `<div class="lab-switch lab-cases" role="group" aria-label="Choose a portrait">${M.montageCases.map(c=>`<button type="button" data-lab-case="${esc(c.id)}" aria-pressed="${c.id===item.id}">${esc(caseFace(c).film.title)}</button>`).join('')}</div>
        <div class="lab-montage-grid"><section class="lab-montage-viewer" aria-label="Your three-frame montage"><div id="lab-montage-stage"></div><div class="lab-montage-controls"><div><span id="lab-montage-step-label" aria-live="polite"></span><span id="lab-montage-credit"></span></div><button type="button" id="lab-play-cut" class="sr-primary" aria-pressed="false">Play 3 shots</button></div><div class="lab-montage-strip" role="group" aria-label="Select a frame">${[face,context,face].map((entry,i)=>`<button type="button" data-lab-cut-step="${i}" aria-pressed="${i===montage.step}">${frameImage(entry,'(max-width:680px) 28vw, 220px')}<span>${['1 · Face','2 · Context','3 · Same face'][i]}</span></button>`).join('')}</div></section>
        <section class="lab-montage-tools"><h3>Choose the middle shot</h3><div class="lab-contexts" role="group" aria-label="Choose the context">${item.contexts.map((candidate,i)=>`<button type="button" data-lab-context="${i}" aria-pressed="${i===montage.context}">${frameImage(caseContext(item,i),'128px')}<span><strong>${esc(candidate.label)}</strong><small>${esc(caseContext(item,i).film.title)}</small></span></button>`).join('')}</div><h3>What does the face suggest?</h3><div class="lab-feelings" role="group" aria-label="Your reading">${feelings.map(feeling=>`<button type="button" data-lab-feeling="${esc(feeling)}" aria-pressed="${feeling===choice}">${esc(feeling)}</button>`).join('')}</div>${choice?`<div class="lab-montage-reading"><strong>One possible reading</strong><p>${esc(item.contexts[montage.context].reading)}</p></div>`:''}</section></div>
        ${Object.keys(responses).length>1?`<section class="lab-montage-record"><h3>Your interpretations</h3><dl>${item.contexts.map((ctx,i)=>responses[i]?`<div><dt>${esc(ctx.label)}</dt><dd>${esc(responses[i])}</dd></div>`:'').join('')}</dl></section>`:''}
        <div class="lab-bridge">${bulkButton([face,context],'Montage Study',face.film.key===context.film.key?'Keep this film':'Keep both films')}<a href="${atlasHref(face,context)}">Compare their colours</a></div>
        <details class="lab-method"><summary>How it works</summary><p>First choose a middle image, then play the three shots. Notice that the first and last portrait are identical. Change the middle image and play again: does that unchanged face now seem lonely, curious or uneasy? This is an imagined cut inspired by the Kuleshov effect, not the original film sequence. There is no score or correct answer.</p></details>${live()}`;
      drawMontageStage();
      $$('[data-lab-case]',activity).forEach(button=>button.addEventListener('click',()=>{montage.caseId=button.dataset.labCase;montage.context=0;montage.step=0;drawMontage();$('[data-lab-case="'+montage.caseId+'"]',activity)?.focus({preventScroll:true});}));
      $$('[data-lab-context]',activity).forEach(button=>button.addEventListener('click',()=>{montage.context=Number(button.dataset.labContext);montage.step=1;drawMontage();$('[data-lab-context="'+montage.context+'"]',activity)?.focus({preventScroll:true});}));
      $$('[data-lab-cut-step]',activity).forEach(button=>button.addEventListener('click',()=>{stopMontage();montage.step=Number(button.dataset.labCutStep);drawMontageStage();}));
      $$('[data-lab-feeling]',activity).forEach(button=>button.addEventListener('click',()=>{(montage.responses[item.id]||={})[montage.context]=button.dataset.labFeeling;drawMontage();$$('[data-lab-feeling]',activity).find(el=>el.dataset.labFeeling===button.dataset.labFeeling)?.focus({preventScroll:true});}));
      $('#lab-play-cut',activity).addEventListener('click',playMontage);
    }

    function selectedRows(){
      return reel.items.filter(item=>selectedForCard?.has(item.key)).slice(0,4);
    }
    function updateCardSelection(){
      const rows=selectedRows();
      const counter=$('#lab-reel-count',activity);if(counter)counter.textContent=`${rows.length} / 4 selected for image`;
      const exportButton=$('#lab-export-reel',activity);if(exportButton)exportButton.disabled=!rows.length;
      $$('[data-lab-reel-check]',activity).forEach(input=>{input.disabled=!input.checked&&rows.length>=4;});
    }
    function drawReel(){
      reloadReel();
      if(selectedForCard===null)selectedForCard=new Set(reel.items.slice(0,4).map(item=>item.key));
      else selectedForCard=new Set([...selectedForCard].filter(key=>reel.items.some(item=>item.key===key)));
      activity.innerHTML=subnav('reel')+heading('My Reel')+
        (reel.items.length?`<div class="lab-reel-tools"><label><span>Name your reel</span><input id="lab-reel-title" value="${esc(reel.title)}" maxlength="60"></label><div><span class="lab-fine" id="lab-reel-count"></span><button type="button" class="sr-primary" id="lab-export-reel">Save image</button><p id="lab-export-status" role="status"></p></div></div><ol class="lab-reel-list">${reel.items.map((item,i)=>{
          const entry=initialEntry(item.key,item.frame);
          return `<li><div class="lab-reel-number">${String(i+1).padStart(2,'0')}</div><a class="lab-reel-art" href="${esc(entry.film.href)}">${frameImage(entry,'(max-width:760px) 35vw, 220px',i<4)}</a><div class="lab-reel-copy"><h3><a href="${esc(entry.film.href)}">${esc(entry.film.title)}</a> <small>${esc(entry.film.year)}</small></h3><details><summary>Note &amp; links</summary><textarea aria-label="Note for ${esc(entry.film.title)}" data-lab-reel-note="${esc(item.key)}" maxlength="180" placeholder="Your note…">${esc(item.note)}</textarea><p class="lab-fine">${esc(item.origins.join(' · '))}</p><div class="lab-bridge"><a href="${atlasHref(entry)}">Frames</a><a href="${threadHref(entry.film)}">Cast &amp; crew</a></div></details></div><div class="lab-reel-item-tools"><label title="Include in image"><input type="checkbox" data-lab-reel-check="${esc(item.key)}" aria-label="Include ${esc(entry.film.title)} in image"${selectedForCard.has(item.key)?' checked':''}></label><div><button type="button" class="lab-link-button" data-lab-move="${esc(item.key)}" data-direction="-1" aria-label="Move ${esc(entry.film.title)} earlier"${i===0?' disabled':''}>↑</button><button type="button" class="lab-link-button" data-lab-move="${esc(item.key)}" data-direction="1" aria-label="Move ${esc(entry.film.title)} later"${i===reel.items.length-1?' disabled':''}>↓</button></div><button type="button" class="lab-icon-action" data-lab-remove="${esc(item.key)}" aria-label="Remove ${esc(entry.film.title)}" title="Remove">×</button></div></li>`;
        }).join('')}</ol><p class="lab-fine lab-reel-privacy">Saved on this device. Notes remain private.</p>`:
        `<div class="lab-reel-empty"><h3>No films kept yet.</h3><a class="sr-primary" href="${route('atlas')}">Explore frames</a></div>`)+live();
      updateCardSelection();
      $('#lab-reel-title',activity)?.addEventListener('input',event=>{reel.title=event.target.value.slice(0,60);persist();});
      $$('[data-lab-reel-note]',activity).forEach(field=>field.addEventListener('input',()=>{const item=reel.items.find(item=>item.key===field.dataset.labReelNote);if(item){item.note=field.value.slice(0,180);persist();}}));
      $$('[data-lab-reel-check]',activity).forEach(input=>input.addEventListener('change',()=>{if(input.checked&&selectedRows().length<4)selectedForCard.add(input.dataset.labReelCheck);else{selectedForCard.delete(input.dataset.labReelCheck);input.checked=false;}updateCardSelection();}));
      $$('[data-lab-move]',activity).forEach(button=>button.addEventListener('click',()=>{const current=reel.items.findIndex(item=>item.key===button.dataset.labMove),next=current+Number(button.dataset.direction);if(next<0||next>=reel.items.length)return;[reel.items[current],reel.items[next]]=[reel.items[next],reel.items[current]];persist();drawReel();$$('[data-lab-move]',activity).find(el=>el.dataset.labMove===button.dataset.labMove&&el.dataset.direction===button.dataset.direction&&!el.disabled)?.focus({preventScroll:true});}));
      $$('[data-lab-remove]',activity).forEach(button=>button.addEventListener('click',()=>{reel.items=reel.items.filter(item=>item.key!==button.dataset.labRemove);selectedForCard.delete(button.dataset.labRemove);persist();drawReel();announce('Removed from My Reel.');}));
      $('#lab-export-reel',activity)?.addEventListener('click',exportReel);
    }
    function loadImage(path){
      return new Promise(resolve=>{
        if(!path)return resolve(null);
        const img=new Image();
        img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=path;
      });
    }
    async function exportReel(){
      const button=$('#lab-export-reel',activity),status=$('#lab-export-status',activity),items=selectedRows();
      if(!items.length)return;
      button.disabled=true;status.textContent='Preparing the image…';
      try{
        await Promise.all([document.fonts.ready,document.fonts.load('400 64px "Instrument Serif"'),document.fonts.load('500 30px "DM Sans"')]);
        const entries=items.map(item=>initialEntry(item.key,item.frame));
        const images=await Promise.all(entries.map(async entry=>await loadImage(entry.frame?.path)||await loadImage(entry.film.poster)));
        if(images.some(img=>!img))throw new Error('Missing reel art');
        const cols=entries.length===1?1:2,w=cols===1?1332:653,h=cols===1?580:345,rowHeight=h+117;
        const canvas=document.createElement('canvas');
        canvas.width=1440;canvas.height=234+Math.ceil(entries.length/cols)*rowHeight;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#1b1917';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle='#bc9d7e';ctx.font='500 21px "DM Sans", sans-serif';ctx.fillText('THE T.S. ARCHIVE / MY REEL',54,50);
        ctx.fillStyle='#f2ebe2';ctx.font='400 64px "Instrument Serif", Georgia, serif';
        const shorten=(value,width)=>{let s=value;while(s.length&&ctx.measureText(s).width>width)s=s.slice(0,-1);return s===value?s:s.slice(0,-1)+'…';};
        ctx.fillText(shorten(reel.title.trim()||'My cinema reel',1320),54,126);
        ctx.fillStyle='#aa9780';ctx.fillRect(54,158,1332,1);
        entries.forEach((entry,i)=>{
          const x=cols===2&&i===entries.length-1&&i%2===0?(canvas.width-w)/2:54+(i%cols)*679,y=187+Math.floor(i/cols)*rowHeight,img=images[i];
          ctx.fillStyle='#111';ctx.fillRect(x,y,w,h);
          if(img){const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
          ctx.font='500 30px "DM Sans", sans-serif';ctx.fillStyle='#f2ebe2';ctx.fillText(shorten(entry.film.title,w),x,y+h+43);
          ctx.font='400 22px "DM Sans", sans-serif';ctx.fillStyle='#bc9d7e';ctx.fillText(String(entry.film.year),x,y+h+74);
        });
        const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('PNG unavailable')),'image/png'));
        if(!button.isConnected)return;
        const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='TS-Archive-My-Reel.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);
        status.textContent='Image ready.';
      }catch{if(status.isConnected)status.textContent='Could not create the image. Try again.';}
      finally{if(button.isConnected)updateCardSelection();}
    }
    function enter(mode){
      renderCounter++;
      if(activeMode==='montage'&&mode!=='montage')stopMontage();
      activeMode=mode;
      if(mode==='reel')reloadReel();
    }
    function render(mode){
      if(mode==='atlas')renderAtlas();
      else if(mode==='threads')drawThreads();
      else if(mode==='montage'){drawMontage();}
      else if(mode==='reel')drawReel();
    }
    return {enter,render,bulkBridge,answerBridge,resultBridge,secondLookMarkup,bindSecondLook,hintResult,afterAnswer,threadHref,atlasHref};
  }
  window.ArchiveLabResearch={create,modes,modeLabels,route,atlasHref,threadHref};
})();
