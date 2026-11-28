/* Research-only extension of the editorial archive. Nothing here claims
   a full filmography, whole-film palette, or a psychological diagnosis. */
(() => {
  'use strict';
  const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
  const personKey = name => normalize(name).replace(/[^\p{L}\p{N}]/gu,'');
  const fileName = frame => String(frame?.path || '').split('/').at(-1);
  const roleLabels = {directors:'Director', cinematographers:'Cinematographer', composers:'Composer', actors:'Performer', writers:'Writer', editors:'Editor', designers:'Designer'};
  const roleOrder = Object.keys(roleLabels);
  const verifiedAwards = new Set([
    'best-director','director-of-the-decade','best-cinematography',
    'best-original-score','best-original-score-of-the-decade','composer-of-the-decade',
    'best-actor','best-actress','best-supporting-actor','best-supporting-actress',
    'best-breakthrough-performance','actor-of-the-decade','best-performances-of-the-decade',
    'best-original-screenplay','best-adapted-screenplay','best-non-original-screenplay','best-film-editing',
    'best-production-design','best-costume-design'
  ]);
  function findFilm(archive, key) {
    return archive.films.get(key) || archive.filmList.find(film=>film.slug===key) || null;
  }
  function frameEntry(archive, key, ref) {
    const film=findFilm(archive,key);
    if(!film)return null;
    const frame=film.frames.find(item=>item.path===ref||fileName(item)===ref)||film.frames[0]||null;
    return {film,frame};
  }
  const sharedTags=(a,b)=>a.tags.filter(tag=>b.tags.includes(tag));
  const creditName=label=>String(label||'').replace(/^(?:Directed by |Photographed by |Music by |Featuring )/i,'').trim();
  function indexCredits(archive,models=[]) {
    const groups=new Map(), byFilm=new Map();
    function add(film,role,name,evidence) {
      if(!film||!roleLabels[role]||!name||!personKey(name))return;
      const key=role+'/'+personKey(name);
      const group=groups.get(key)||{key,role,name,items:new Map()};
      const item=group.items.get(film.key)||{film,sources:[]};
      if(!item.sources.some(source=>source.label===evidence.label&&source.href===evidence.href))item.sources.push(evidence);
      group.items.set(film.key,item);groups.set(key,group);
      const list=byFilm.get(film.key)||new Set();list.add(key);byFilm.set(film.key,list);
    }
    // Reuse the artist index's explicit award-credit relationships. Avoid
    // ambiguous details, generic nominees, songs and inferred cast lists.
    for(const model of models)for(const record of model.records||[]){
      if(record.kind!=='award'||!record.award||!verifiedAwards.has(record.award.id)||!roleLabels[record.role])continue;
      const award=archive.awards.get(model.edition.id+'/'+record.award.id);
      for(const slug of record.films||[])for(const name of record.names||[]){
        add(archive.films.get(model.edition.id+'/'+slug),record.role,name,{label:record.category,href:award?.href||''});
      }
    }
    for(const board of archive.connections||[]){
      const role={Directors:'directors',Cinematographers:'cinematographers',Composers:'composers',Cast:'actors'}[board.category];
      for(const group of board.groups)for(const film of group.films)add(film,role,creditName(group.label),{label:'Curated Connections board',href:''});
    }
    for(const question of archive.memory||[])if(question.subtype==='signature'){
      const role=question.prompt.startsWith('Who directed')?'directors':'cinematographers';
      add(question.film,role,question.correct.label,{label:'Curated Visual Signature',href:''});
    }
    const forFilm = key => [...(byFilm.get(key)||[])].map(id=>groups.get(id)).filter(group=>group.items.size>1)
      .sort((a,b)=>roleOrder.indexOf(a.role)-roleOrder.indexOf(b.role)||b.items.size-a.items.size||a.name.localeCompare(b.name));
    return {groups,forFilm,byFilm};
  }
  const delta=(a,b)=>Math.sqrt((a.lab[0]-b.lab[0])**2+(a.lab[1]-b.lab[1])**2+(a.lab[2]-b.lab[2])**2);
  function paletteDistance(a,b) {
    if(!a?.length||!b?.length)return Infinity;
    // Weighted, symmetric nearest-colour distance in OKLab. Similarity is
    // only between these stills. No labels of quality or emotional meaning.
    const dir=(source,target)=>source.reduce((sum,color)=>sum+color.weight*Math.min(...target.map(other=>delta(color,other))),0);
    return (dir(a,b)+dir(b,a))/2;
  }
  function rankFrames(archive,index,seed,{lens='palette',scope='all',limit=6}={}) {
    if(!seed?.frame||!index?.frames)return [];
    const selected=index.frames[seed.frame.path]?.palette;
    const rows=[];
    for(const film of archive.filmList) {
      if(film.key===seed.film.key||normalize(film.title)===normalize(seed.film.title)||(scope!=='all'&&film.editionId!==scope))continue;
      const tags=sharedTags(seed.film,film);
      if(lens==='themes'&&!tags.length)continue;
      let best=null;
      for(const frame of film.frames){
        const palette=index.frames[frame.path]?.palette;
        if(!palette?.length)continue;
        const distance=paletteDistance(selected,palette);
        if(!best||distance<best.distance)best={film,frame,palette,distance,tags};
      }
      if(best)rows.push(best);
    }
    return rows.sort((a,b)=>(lens==='themes'?b.tags.length-a.tags.length:0)||a.distance-b.distance||a.film.title.localeCompare(b.film.title)).slice(0,limit);
  }
  const notes={
    '680fd3349108.webp':[
      ['Light','An amber band cuts through the darkness; colour makes a horizontal horizon inside a building.'],
      ['Scale','The person occupies very little of the image. The lit architecture is the dominant form.']
    ],
    'c982028b7ab0.webp':[
      ['Framing','The arch and furniture nest another frame within the frame, drawing attention toward the small seated silhouettes.'],
      ['Light','The luminous opening separates the figures from the comparatively dark interior.']
    ],
    'ce9babcac378.webp':[
      ['Space','The shoreline and the vertical building divide the image into open and enclosed spaces.'],
      ['Colour','Warm clouds meet the cooler water and dark building; the contrast is visible without knowing the plot.']
    ],
    '5b65ceb780f1.webp':[
      ['Composition','Repeating desks and partitions create a rhythm, with a corridor through the busy office.'],
      ['Colour','Muted pink and cream soften the clearly modern, geometric environment.']
    ],
    'dee95a14efd0.webp':[
      ['Silhouette','The figure is nearly a dark shape beside a car, rather than an immediately identifiable character.'],
      ['Light','Blue-grey backlight in the haze separates the forms without flattening the dark foreground.']
    ],
    'eaf64409575d.webp':[
      ['Depth','The ruins make an uneven corridor around the small figure.'],
      ['Light','Bright areas in the distance pull the eye through the otherwise dark landscape.']
    ]
  };
  const notesFor=entry=>notes[fileName(entry?.frame)]||[];
  // Still-based thought experiments, not reconstructions of original edits.
  // The repeated portrait is identical; only the middle frame changes.
  const montageCases=[
    {
      id:'nora', name:'A look across distance',
      face:['past-lives','3d1ea1b03cbd.webp'],
      contexts:[
        {film:['past-lives','ce9babcac378.webp'],label:'A city at dusk',reading:'The fading light and broad water can turn the same look into expectation, or the memory of a place.'},
        {film:['inside-llewyn-davis','77f60df0563b.webp'],label:'An empty winter street',reading:'The empty pavement gives the look a possible sense of absence or departure.'},
        {film:['aftersun','72464abb1057.webp'],label:'A room full of people',reading:'A crowd in isolated pools of light can make the face seem disconnected, even in company.'}
      ]
    },
    {
      id:'theodore', name:'A private reflection',
      face:['her','her-curator-frame-20261126-33.webp'],
      contexts:[
        {film:['her','5b65ceb780f1.webp'],label:'A desk among many',reading:'An ordered workspace makes the reflection read as a pause inside ordinary routine.'},
        {film:['nightmare-alley-2021','c982028b7ab0.webp'],label:'Figures in a distant room',reading:'The remote silhouettes can suggest a relationship observed from outside.'},
        {film:['inside-llewyn-davis','dee95a14efd0.webp'],label:'A road at night',reading:'Darkness and the waiting car can make the unchanged face suggest uncertainty or a decision.'}
      ]
    }
  ].map(item=>({...item}));
  function secondLook(question) {
    if(!question?.frame)return null;
    const alternatives=question.film.frames.filter(frame=>frame.path!==question.frame.path);
    if(!alternatives.length)return null;
    // Do not use a title card, poster or spoiler: the verified pool has
    // already filtered them. Prefer alternate named stills over duplicates.
    return alternatives.find(frame=>frame.label&&!/^Film still$/i.test(frame.label))||alternatives[0];
  }
  function cleanReel(archive,raw) {
    const items=[],seen=new Set();
    for(const value of Array.isArray(raw?.items)?raw.items:[]){
      const entry=frameEntry(archive,value?.key,value?.frame);
      if(!entry||seen.has(entry.film.key))continue;seen.add(entry.film.key);
      const origins=[...new Set(Array.isArray(value.origins)?value.origins.filter(s=>typeof s==='string').map(s=>s.slice(0,70)):[])].slice(0,8);
      items.push({key:entry.film.key,frame:entry.frame?.path||'',origins,note:String(value.note||'').slice(0,180)});
    }
    return {version:1,title:String(raw?.title||'My cinema reel').slice(0,60),items};
  }
  function keep(reel,archive,entries,origin,{replaceFrame=false}={}) {
    let added=0;
    for(const value of entries) {
      const entry=frameEntry(archive,value.key,value.frame);
      if(!entry)continue;
      const existing=reel.items.find(item=>item.key===entry.film.key);
      if(existing){
        if(replaceFrame&&entry.frame)existing.frame=entry.frame.path;
        if(origin&&!existing.origins.includes(origin)&&existing.origins.length<8)existing.origins.push(origin);
      }else{
        reel.items.push({key:entry.film.key,frame:entry.frame?.path||'',origins:origin?[origin]:[],note:''});
        added++;
      }
    }
    return added;
  }
  const API={findFilm,frameEntry,fileName,roleLabels,personKey,creditName,indexCredits,sharedTags,paletteDistance,rankFrames,notesFor,montageCases,secondLook,cleanReel,keep};
  if(typeof module!=='undefined'&&module.exports)module.exports=API;
  else window.ArchiveLabModel=API;
})();
