/* The Screening Room programme — lightweight directory with a curated cover. */
(() => {
  'use strict';
  const root=document.getElementById('screening-landing');
  const params=new URLSearchParams(location.search);
  const active=Boolean(root&&(!params.get('mode')||params.get('mode')==='landing'));
  window.ArchiveScreeningLanding={active};
  if(!active)return;
  const art={
    "babylon-2022-wide.webp": ["assets/films/babylon-2022-wide.webp",[1920,1080],[["assets/gallery/2020-2026/thumbs/babylon-2022-63df61638bb0-320w.webp",320],["assets/films/babylon-2022-wide.webp",1920]]],
    "tenet-alt-01.webp": ["assets/films/tenet-alt-01.webp",[1250,703],[["assets/gallery/2020-2026/thumbs/tenet-fcc810d27c50-320w.webp",320],["assets/films/tenet-alt-01.webp",1250]]],
    "eaf64409575d.webp": ["assets/gallery/2010-2019/1917/eaf64409575d.webp",[1280,533],[["assets/gallery/2010-2019/thumbs/1917-eaf64409575d-320w.webp",320],["assets/gallery/2010-2019/1917/eaf64409575d-768w.webp",768],["assets/gallery/2010-2019/1917/eaf64409575d.webp",1280]]],
    "palette-cover": ["assets/films/responsive/screening-palette-cover-960w.webp",[960,540],[["assets/films/responsive/screening-palette-cover-320w.webp",320],["assets/films/responsive/screening-palette-cover-640w.webp",640],["assets/films/responsive/screening-palette-cover-960w.webp",960]]],
    "memory-her": ["assets/films/responsive/screening-memory-her-960w.webp",[960,540],[["assets/films/responsive/screening-memory-her-320w.webp",320],["assets/films/responsive/screening-memory-her-640w.webp",640],["assets/films/responsive/screening-memory-her-960w.webp",960]]],
    "680fd3349108.webp": ["assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp",[1280,546],[["assets/gallery/2010-2019/thumbs/blade-runner-2049-680fd3349108-320w.webp",320],["assets/gallery/2010-2019/blade-runner-2049/680fd3349108-768w.webp",768],["assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp",1280]]],
    "inception-curator-frame-14.webp": ["assets/films/inception-curator-frame-14.webp",[3840,1600],[["assets/gallery/2010-2019/thumbs/inception-curator-frame-14-320w.webp",320],["assets/films/responsive/inception-curator-frame-14-640w.webp",640],["assets/films/responsive/inception-curator-frame-14-960w.webp",960],["assets/films/responsive/inception-curator-frame-14-1280w.webp",1280],["assets/films/responsive/screen-7110d0aa98a7-2560w.webp",2560],["assets/films/responsive/screen-7110d0aa98a7-3840w.webp",3840]]],
    "connections-burning": ["assets/films/responsive/screening-connections-burning-960w.webp",[960,540],[["assets/films/responsive/screening-connections-burning-320w.webp",320],["assets/films/responsive/screening-connections-burning-640w.webp",640],["assets/films/responsive/screening-connections-burning-960w.webp",960]]],
    "9503aa1ca9e8.webp": ["assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8.webp",[1920,801],[["assets/gallery/2020-2026/thumbs/dune-part-two-9503aa1ca9e8-320w.webp",320],["assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8-768w.webp",768],["assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8-1280w.webp",1280],["assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8.webp",1920]]],
    "matchup-llewyn-davis": ["assets/films/responsive/screening-matchup-llewyn-davis-960w.webp",[960,540],[["assets/films/responsive/screening-matchup-llewyn-davis-320w.webp",320],["assets/films/responsive/screening-matchup-llewyn-davis-640w.webp",640],["assets/films/responsive/screening-matchup-llewyn-davis-960w.webp",960]]],
    "anna-karenina-production-design-curator.webp": ["assets/films/anna-karenina-production-design-curator.webp",[1280,536],[["assets/gallery/2010-2019/thumbs/anna-karenina-2012-bcd130d69534-320w.webp",320],["assets/films/responsive/anna-karenina-production-design-curator-640w.webp",640],["assets/films/responsive/anna-karenina-production-design-curator-960w.webp",960],["assets/films/anna-karenina-production-design-curator.webp",1280]]],
    "lab-atlas": ["assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0.webp",[1920,1033],[["assets/gallery/2020-2026/thumbs/nightmare-alley-2021-c982028b7ab0-320w.webp",320],["assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0-768w.webp",768],["assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0.webp",1920]]],
    "lab-threads": ["assets/gallery/2020-2026/past-lives/ce9babcac378.webp",[1920,1038],[["assets/gallery/2020-2026/thumbs/past-lives-ce9babcac378-320w.webp",320],["assets/gallery/2020-2026/past-lives/ce9babcac378-768w.webp",768],["assets/gallery/2020-2026/past-lives/ce9babcac378.webp",1920]]],
    "lab-reel": ["assets/gallery/2010-2019/her/5b65ceb780f1.webp",[1280,688],[["assets/gallery/2010-2019/thumbs/her-5b65ceb780f1-320w.webp",320],["assets/gallery/2010-2019/her/5b65ceb780f1-768w.webp",768],["assets/gallery/2010-2019/her/5b65ceb780f1.webp",1280]]],
    "fragments-cover": ["assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp",[1920,1080],[["assets/films/responsive/phantom-thread-daily-frame-20261128-640w.webp",640],["assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp",960],["assets/films/responsive/phantom-thread-daily-frame-20261128-1280w.webp",1280],["assets/films/phantom-thread-daily-frame-20261128.webp",1920]]],
    "night-cover": ["assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp",[1680,945],[["assets/films/responsive/the-grand-budapest-hotel-wide-640w.webp",640],["assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp",960],["assets/films/responsive/the-grand-budapest-hotel-wide-1280w.webp",1280],["assets/films/the-grand-budapest-hotel-wide.webp",1680]]],
    "daily-cover": ["assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp",[1920,1080],[["assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-640w.webp",640],["assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp",960],["assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-1280w.webp",1280],["assets/films/la-la-land-lives-we-might-have-lived-curator.webp",1920]]],
    "cast-cover": ["assets/films/responsive/oppenheimer-2023-film-file-960w.webp",[1920,1080],[["assets/films/responsive/oppenheimer-2023-film-file-640w.webp",640],["assets/films/responsive/oppenheimer-2023-film-file-960w.webp",960],["assets/films/responsive/oppenheimer-2023-film-file-1280w.webp",1280],["assets/films/oppenheimer-2023-film-file.webp",1920]]],
    "badly-cover": ["assets/films/responsive/poor-things-2023-film-file-960w.webp",[1920,1080],[["assets/films/responsive/poor-things-2023-film-file-640w.webp",640],["assets/films/responsive/poor-things-2023-film-file-960w.webp",960],["assets/films/responsive/poor-things-2023-film-file-1280w.webp",1280],["assets/films/poor-things-2023-film-file.webp",1920]]],
    "review-cover": ["assets/films/responsive/the-social-network-wide-960w.webp",[1920,1080],[["assets/films/responsive/the-social-network-wide-640w.webp",640],["assets/films/responsive/the-social-network-wide-960w.webp",960],["assets/films/responsive/the-social-network-wide-1280w.webp",1280],["assets/films/the-social-network-wide.webp",1920]]],
    "higher-cover": ["assets/films/responsive/whiplash-decade-cover-960w.webp",[1280,720],[["assets/films/responsive/whiplash-decade-cover-640w.webp",640],["assets/films/responsive/whiplash-decade-cover-960w.webp",960],["assets/films/whiplash-decade-cover.webp",1280]]],
    "ranking-cover": ["assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp",[1920,1080],[["assets/films/responsive/the-worst-person-in-the-world-wide-640w.webp",640],["assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp",960],["assets/films/responsive/the-worst-person-in-the-world-wide-1280w.webp",1280],["assets/films/the-worst-person-in-the-world-wide.webp",1920]]],
    "sacrifice-cover": ["assets/films/responsive/challengers-film-file-960w.webp",[1920,1080],[["assets/films/responsive/challengers-film-file-640w.webp",640],["assets/films/responsive/challengers-film-file-960w.webp",960],["assets/films/responsive/challengers-film-file-1280w.webp",1280],["assets/films/challengers-film-file.webp",1920]]]
  };
  const cover={ref:'babylon-2022-wide.webp',film:'Babylon',year:2022,slug:'babylon-2022',edition:'2020-2026',position:'58% 45%'};

  const featured=[
    ['night','Cinema Night','Mix up to ten Cinema Lab games in one rotating match — with The Final Cut wager finale.','night-cover','Featured · Group & solo match','5 / 8 / 12 rounds · 1–8 players'],
    ['daily','Daily Mix','Today’s Five — five short questions from five different games, refreshed at midnight.','daily-cover','Today’s Five · Daily screening','5 distinct games · Shared daily seed']
  ];
  const visualGames=[
    ['frame','Guess the Frame','Recognize the film through a single curated still.','eaf64409575d.webp','Image recognition'],
    ['palette','Color Palette','Read the full film compressed into a colour timeline.','palette-cover','Chromatic timeline'],
    ['fragments','Fragments','Three clues. One film. Emojis, stickers, and objects.','fragments-cover','Progressive clues']
  ];
  const triviaGames=[
    ['cast','Guess the Cast','Three faces. One film. Match the ensemble.','cast-cover','Cast portraits'],
    ['badly','Badly Explained','Great films. Terrible explanations.','badly-cover','Humorous plot clues'],
    ['review','Guess the Review','One review. Which film? Read the hot take.','review-cover','Editorial review clues'],
    ['higher','Higher or Lower','Which film ranks higher on Letterboxd?','higher-cover','Ratings streak & duel']
  ];
  const moreChallenges=[
    ['memory','Cinema Memory','Scenes, dialogue, music and cinematic connections.','memory-her','Film knowledge'],
    ['signature','Visual Signature','Read the eye behind the camera.','680fd3349108.webp','Directors & cinematographers'],
    ['winner','Guess the Winner','Recall the archive’s award selections.','9503aa1ca9e8.webp','The archive awards'],
    ['editor','The Editor','Put the frames back in screen order.','inception-curator-frame-14.webp','Sequence puzzles'],
    ['connections','Connections','Discover the credits linking nine films.','connections-burning','Credit connections']
  ];
  const socialGames=[
    ['matchup','This or That','Choose between two cinematic moments and read your taste.','matchup-llewyn-davis','Taste portrait'],
    ['ranking','Blind Ranking','Five films. No second chances. Lock each slot before seeing what’s next.','ranking-cover','Unscored · Solo & group'],
    ['sacrifice','One Has to Go','Three films. Sacrifice one. Impossible cinema dilemmas.','sacrifice-cover','Unscored · Solo & group']
  ];
  const editorial=[
    ['ballot','My Ballot','Make your own selections across the decades.','tenet-alt-01.webp'],
    ['journeys','Film Journeys','Follow visual and thematic threads across the archive.','anna-karenina-production-design-curator.webp']
  ];
  const research=[
    ['atlas','Frame Atlas','','lab-atlas'],
    ['threads','Archive Threads','','lab-threads'],
    ['reel','My Reel','','lab-reel']
  ];
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const href=mode=>'screening-room.html?mode='+mode;
  const movieHref='awards.html?edition='+cover.edition+'&film='+cover.slug;
  const img=(ref,{hero=false,sizes='(max-width: 680px) 45vw, (max-width: 1050px) 45vw, 32vw'}={})=>{
    const [path,[width,height],variants]=art[ref];
    const preferred=variants.find(item=>item[1]>=(hero?960:640))?.[0]||path;
    return `<img src="${esc(preferred)}"${variants.length>1?` srcset="${variants.map(([src,w])=>esc(src)+' '+w+'w').join(', ')}" sizes="${hero?'100vw':sizes}"`:''} width="${width}" height="${height}" alt="" ${hero?'fetchpriority="high" loading="eager"':'loading="lazy"'} decoding="async">`;
  };
  const featuredCard=([mode,title,desc,ref,pill,footer])=>`<a class="sr-land-featured-card" href="${href(mode)}"><span class="sr-land-featured-art">${img(ref,{sizes:'(max-width: 680px) 94vw, 48vw'})}<span class="sr-land-featured-pill">${esc(pill)}</span></span><span class="sr-land-featured-copy"><strong>${esc(title)}</strong><p>${esc(desc)}</p><span class="sr-land-featured-footer"><span>${esc(footer)}</span><span aria-hidden="true">Play →</span></span></span></a>`;
  const card=([mode,title,desc,ref,meta])=>`<a class="sr-land-card" href="${href(mode)}"><span class="sr-land-art">${img(ref)}</span><span class="sr-land-card-copy"><span class="sr-land-card-title"><strong>${esc(title)}</strong></span>${desc?`<small>${esc(desc)}</small>`:''}${meta?`<span class="sr-land-card-meta">${esc(meta)}</span>`:''}</span></a>`;
  root.dataset.layout='programme';root.dataset.cover='babylon';
  root.innerHTML=`<section class="sr-land-hero" aria-labelledby="sr-landing-title" style="--sr-cover-position:${cover.position}">
    <div class="sr-land-hero-art">${img(cover.ref,{hero:true})}</div>
    <div class="section-shell sr-land-hero-copy">
      <p class="sr-land-eyebrow">THE T.S. ARCHIVE / INTERACTIVE CINEMA</p>
      <h1 id="sr-landing-title">Cinema Lab</h1>
      <p class="sr-land-subtitle">Play, rank, compare and explore the archive.</p>
      <p class="sr-land-framework">DAILY MIX · CINEMA NIGHT · VISUAL GAMES · FILM TRIVIA · SOCIAL</p>
      <div class="sr-land-hero-actions"><a class="sr-primary" href="screening-room.html?mode=daily">Play Daily Mix</a><a class="sr-land-hero-secondary" href="screening-room.html?mode=night">Start Cinema Night</a></div>
    </div>
    <div class="section-shell sr-land-hero-credit"><a href="${movieHref}">${cover.film} · ${cover.year} <span aria-hidden="true">↗</span></a></div>
  </section>
  <section class="section-shell sr-land-content" id="sr-game-directory">
    <div class="sr-land-section-heading"><h2>Play.</h2><p>Start with today’s mix, host a Cinema Night, or pick a challenge.</p></div>
    <div class="sr-land-featured-wrap">
      <div class="sr-land-featured-grid">${featured.map(featuredCard).join('')}</div>
    </div>
    <div class="sr-land-group">
      <div class="sr-land-group-head"><h3>Visual Games</h3><span>Frames, full-film palettes, and visual fragments</span></div>
      <div class="sr-land-grid">${visualGames.map(card).join('')}</div>
    </div>
    <div class="sr-land-group">
      <div class="sr-land-group-head"><h3>Film Trivia</h3><span>Cast faces, bad plots, hot takes, and Letterboxd ratings</span></div>
      <div class="sr-land-grid">${triviaGames.map(card).join('')}</div>
    </div>
    <div class="sr-land-group">
      <div class="sr-land-group-head"><h3>More Challenges</h3><span>Memory, craft signatures, archive awards, and puzzles</span></div>
      <div class="sr-land-grid">${moreChallenges.map(card).join('')}</div>
    </div>
    <div class="sr-land-section-heading sr-land-explore-heading" id="sr-social-directory"><h2>Social.</h2><p>Unscored taste games — no right answer, just your cinema.</p></div>
    <div class="sr-land-explore-grid sr-land-social-grid">${socialGames.map(card).join('')}</div>
    <div class="sr-land-section-heading sr-land-explore-heading"><h2>Beyond the quiz.</h2><p>Personal ballots and curated journeys through the collection.</p></div>
    <div class="sr-land-explore-grid">${editorial.map(card).join('')}</div>
    <div class="sr-land-section-heading sr-land-explore-heading"><h2>Look closer.</h2></div>
    <div class="sr-land-explore-grid sr-land-research-grid">${research.map(card).join('')}</div>
  </section>`;
  document.body.classList.add('sr-landing-page');
  root.hidden=false;
  document.getElementById('screening-play').hidden=true;
  const updateHeader=()=>document.body.classList.toggle('sr-landing-scrolled',scrollY>36);
  updateHeader();addEventListener('scroll',updateHeader,{passive:true});
})();
