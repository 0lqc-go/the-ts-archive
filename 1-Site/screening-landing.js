/* The Cinema Lab hub — visual-first curated directory with bespoke game covers,
   4-pillar architecture (Play, Social, My Ballot & Discover), and Shuffle & Play. */
(() => {
  'use strict';
  const root = document.getElementById('screening-landing');
  const params = new URLSearchParams(location.search);
  const active = Boolean(root && (!params.get('mode') || params.get('mode') === 'landing'));
  window.ArchiveScreeningLanding = {active};
  if (!active) return;

  const art = {
    'babylon-2022-wide.webp': ['assets/films/babylon-2022-wide.webp', [1920, 1080], [['assets/gallery/2020-2026/thumbs/babylon-2022-63df61638bb0-320w.webp', 320], ['assets/films/babylon-2022-wide.webp', 1920]]],
    'tenet-alt-01.webp': ['assets/films/tenet-alt-01.webp', [1250, 703], [['assets/gallery/2020-2026/thumbs/tenet-fcc810d27c50-320w.webp', 320], ['assets/films/tenet-alt-01.webp', 1250]]],
    'eaf64409575d.webp': ['assets/gallery/2010-2019/1917/eaf64409575d.webp', [1280, 533], [['assets/gallery/2010-2019/thumbs/1917-eaf64409575d-320w.webp', 320], ['assets/gallery/2010-2019/1917/eaf64409575d-768w.webp', 768], ['assets/gallery/2010-2019/1917/eaf64409575d.webp', 1280]]],
    'palette-cover': ['assets/films/responsive/screening-palette-cover-960w.webp', [960, 540], [['assets/films/responsive/screening-palette-cover-320w.webp', 320], ['assets/films/responsive/screening-palette-cover-640w.webp', 640], ['assets/films/responsive/screening-palette-cover-960w.webp', 960]]],
    'connections-burning': ['assets/films/responsive/screening-connections-burning-960w.webp', [960, 540], [['assets/films/responsive/screening-connections-burning-320w.webp', 320], ['assets/films/responsive/screening-connections-burning-640w.webp', 640], ['assets/films/responsive/screening-connections-burning-960w.webp', 960]]],
    'matchup-llewyn-davis': ['assets/films/responsive/screening-matchup-llewyn-davis-960w.webp', [960, 540], [['assets/films/responsive/screening-matchup-llewyn-davis-320w.webp', 320], ['assets/films/responsive/screening-matchup-llewyn-davis-640w.webp', 640], ['assets/films/responsive/screening-matchup-llewyn-davis-960w.webp', 960]]],
    'anna-karenina-production-design-curator.webp': ['assets/films/anna-karenina-production-design-curator.webp', [1280, 536], [['assets/gallery/2010-2019/thumbs/anna-karenina-2012-bcd130d69534-320w.webp', 320], ['assets/films/responsive/anna-karenina-production-design-curator-640w.webp', 640], ['assets/films/responsive/anna-karenina-production-design-curator-960w.webp', 960], ['assets/films/anna-karenina-production-design-curator.webp', 1280]]],
    'lab-atlas': ['assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0.webp', [1920, 1033], [['assets/gallery/2020-2026/thumbs/nightmare-alley-2021-c982028b7ab0-320w.webp', 320], ['assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0-768w.webp', 768], ['assets/gallery/2020-2026/nightmare-alley-2021/c982028b7ab0.webp', 1920]]],
    'profile-cover': ['assets/films/responsive/blade-runner-2049-best-cinematography-640w.webp', [1280, 546], [['assets/films/responsive/blade-runner-2049-best-cinematography-640w.webp', 640], ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp', 1280]]],
    'fragments-cover': ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', [1920, 1080], [['assets/films/responsive/phantom-thread-daily-frame-20261128-640w.webp', 640], ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', 960]]],
    'night-cover': ['assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp', [1680, 945], [['assets/films/responsive/the-grand-budapest-hotel-wide-640w.webp', 640], ['assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp', 960], ['assets/films/responsive/the-grand-budapest-hotel-wide-1280w.webp', 1280]]],
    'daily-cover': ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp', [1920, 1080], [['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-640w.webp', 640], ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp', 960], ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-1280w.webp', 1280]]],
    'badly-cover': ['assets/films/responsive/poor-things-2023-film-file-960w.webp', [1920, 1080], [['assets/films/responsive/poor-things-2023-film-file-640w.webp', 640], ['assets/films/responsive/poor-things-2023-film-file-960w.webp', 960]]],
    'review-cover': ['assets/films/responsive/the-social-network-wide-960w.webp', [1920, 1080], [['assets/films/responsive/the-social-network-wide-640w.webp', 640], ['assets/films/responsive/the-social-network-wide-960w.webp', 960]]],
    'ranking-cover': ['assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp', [1920, 1080], [['assets/films/responsive/the-worst-person-in-the-world-wide-640w.webp', 640], ['assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp', 960]]]
  };

  const cover = {ref: 'babylon-2022-wide.webp', film: 'Babylon', year: 2022, slug: 'babylon-2022', edition: '2020-2026', position: '58% 45%'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const href = mode => 'screening-room.html?mode=' + mode;
  const movieHref = 'awards.html?edition=' + cover.edition + '&film=' + cover.slug;

  const img = (ref, {hero = false, sizes = '(max-width: 680px) 46vw, (max-width: 1050px) 46vw, 30vw', cls = ''} = {}) => {
    const [path, [width, height], variants] = art[ref];
    const preferred = variants.find(item => item[1] >= (hero ? 960 : 640))?.[0] || path;
    return `<img${cls ? ` class="${cls}"` : ''} src="${esc(preferred)}"${variants.length > 1 ? ` srcset="${variants.map(([src, w]) => esc(src) + ' ' + w + 'w').join(', ')}" sizes="${hero ? '100vw' : sizes}"` : ''} width="${width}" height="${height}" alt="" ${hero ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">`;
  };

  // Read lightweight Daily Mix streak + today's completion state from localStorage (non-blocking)
  function dailyStatus() {
    const out = {streak: 0, doneToday: false, score: null};
    try {
      const baghdad = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Baghdad', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
      const st = JSON.parse(localStorage.getItem('ts-archive-daily-streak-v1') || 'null');
      if (st && typeof st.current === 'number') out.streak = st.current;
      const saved = JSON.parse(localStorage.getItem('ts-archive-screening-daily-mix-v2') || 'null');
      if (saved && saved.date === baghdad && saved.complete) {
        out.doneToday = true;
        if (typeof saved.score === 'number') out.score = saved.score;
      }
    } catch {}
    return out;
  }

  // Bespoke visual cover art for each game — communicates mechanics immediately without text bloat.
  function bespokeCover(mode) {
    if (mode === 'frame') {
      return `<span class="sr-cover sr-cover-frame">${img('eaf64409575d.webp')}<span class="sr-cover-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>`;
    }
    if (mode === 'palette') {
      return `<span class="sr-cover sr-cover-palette">${img('palette-cover')}</span>`;
    }
    if (mode === 'fragments') {
      return `<span class="sr-cover sr-cover-fragments">${img('fragments-cover')}<span class="sr-cover-frag-tiles" aria-hidden="true"><span>🥁</span><span>🩸</span><span>⏱️</span></span></span>`;
    }
    if (mode === 'cast') {
      return `<span class="sr-cover sr-cover-cast">
        <span class="sr-cover-cast-trio">
          <img src="assets/expansion/cast/jeffrey-wright.webp" alt="" width="240" height="320" loading="lazy" decoding="async">
          <img src="assets/expansion/cast/john-turturro.webp" alt="" width="240" height="320" loading="lazy" decoding="async">
          <img src="assets/expansion/cast/andy-serkis.webp" alt="" width="240" height="320" loading="lazy" decoding="async">
        </span>
      </span>`;
    }
    if (mode === 'badly') {
      return `<span class="sr-cover sr-cover-badly">${img('badly-cover')}<span class="sr-cover-quote-overlay" aria-hidden="true"><i>“</i><span>A janitor solves math to avoid therapy.”</span></span></span>`;
    }
    if (mode === 'review') {
      return `<span class="sr-cover sr-cover-review">${img('review-cover')}<span class="sr-cover-review-overlay" aria-hidden="true"><b class="sr-cover-stars">★★★★½</b><span>“Five years of tension in one elevator.”</span></span></span>`;
    }
    if (mode === 'higher') {
      return `<span class="sr-cover sr-cover-higher">
        <span class="sr-cover-hl-split" aria-hidden="true">
          <span class="sr-cover-hl-side"><img src="assets/films/interstellar-poster.webp" alt="" width="180" height="270" loading="lazy" decoding="async"><b class="is-known">★ 4.46</b></span>
          <span class="sr-cover-hl-vs">▲▼</span>
          <span class="sr-cover-hl-side"><img src="assets/films/inception-poster.webp" alt="" width="180" height="270" loading="lazy" decoding="async"><b class="is-mystery">?.??</b></span>
        </span>
      </span>`;
    }
    if (mode === 'editor') {
      return `<span class="sr-cover sr-cover-editor">
        <span class="sr-cover-filmstrip" aria-hidden="true">
          <span><img src="assets/gallery/2010-2019/thumbs/inception-curator-frame-04-320w.webp" alt="" width="320" height="180" loading="lazy" decoding="async"><i>01</i></span>
          <span><img src="assets/gallery/2010-2019/thumbs/inception-curator-frame-05-320w.webp" alt="" width="320" height="180" loading="lazy" decoding="async"><i>02</i></span>
          <span><img src="assets/gallery/2010-2019/thumbs/inception-curator-frame-06-320w.webp" alt="" width="320" height="180" loading="lazy" decoding="async"><i>03</i></span>
        </span>
      </span>`;
    }
    if (mode === 'connections') {
      return `<span class="sr-cover sr-cover-connections">${img('connections-burning')}<span class="sr-cover-matrix" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span>`;
    }
    if (mode === 'matchup') {
      return `<span class="sr-cover sr-cover-matchup">${img('matchup-llewyn-davis')}<span class="sr-cover-ab" aria-hidden="true"><i>A</i><b>/</b><i>B</i></span></span>`;
    }
    if (mode === 'ranking') {
      return `<span class="sr-cover sr-cover-ranking">${img('ranking-cover')}<span class="sr-cover-ladder" aria-hidden="true"><i>#1</i><i>#2</i><i>#3</i><i>#4</i><i>#5</i></span></span>`;
    }
    if (mode === 'sacrifice') {
      return `<span class="sr-cover sr-cover-sacrifice">
        <span class="sr-cover-sac-triad" aria-hidden="true">
          <span class="sr-cover-sac-item"><img src="assets/palettes/se7en-1995.webp" alt="" width="180" height="270" loading="lazy" decoding="async"></span>
          <span class="sr-cover-sac-item is-cut"><img src="assets/expansion/posters/zodiac-2007.webp" alt="" width="180" height="270" loading="lazy" decoding="async"><b>✕</b></span>
          <span class="sr-cover-sac-item"><img src="assets/films/the-social-network-poster.webp" alt="" width="180" height="270" loading="lazy" decoding="async"></span>
        </span>
      </span>`;
    }
    return '';
  }

  const gameCard = ([mode, title, whisper]) => `<a class="sr-hub-card" href="${href(mode)}">${bespokeCover(mode)}<span class="sr-hub-card-copy"><strong>${esc(title)}</strong><small>${esc(whisper)}</small></span></a>`;

  const discoverCard = ([url, title, whisper, ref, extraCls = '']) => `<a class="sr-hub-card sr-discover-card${extraCls ? ' ' + extraCls : ''}" href="${esc(url)}"><span class="sr-cover sr-cover-editorial">${img(ref)}</span><span class="sr-hub-card-copy"><strong>${esc(title)}</strong><small>${esc(whisper)}</small></span></a>`;

  const visualGames = [
    ['frame', 'Guess the Frame', 'Single still · Visual Signature'],
    ['palette', 'Color Palette', 'Full-film chromatic barcode'],
    ['fragments', 'Fragments', 'Three clues, one film']
  ];
  const triviaGames = [
    ['cast', 'Guess the Cast', 'Three faces, one film'],
    ['badly', 'Badly Explained', 'Terrible plot summaries'],
    ['review', 'Guess the Review', 'One review, which film'],
    ['higher', 'Higher or Lower', 'Letterboxd ratings streak']
  ];
  const advancedGames = [
    ['editor', 'The Editor', 'Sequence order'],
    ['connections', 'Connections', 'Nine films, three threads']
  ];
  const socialGames = [
    ['matchup', 'This or That', 'Taste portrait'],
    ['ranking', 'Blind Ranking', 'Five slots, no redo'],
    ['sacrifice', 'One Has to Go', 'Three films, cut one']
  ];
  const discoverItems = [
    [href('ballot'), 'My Ballot', 'Vote · Guess the Winner', 'tenet-alt-01.webp', 'sr-ballot-cover-card'],
    [href('journeys'), 'Film Journeys', 'Visual essays', 'anna-karenina-production-design-curator.webp'],
    ['cinema-profile.html?home=1', 'Cinema Profile', 'Your film signature', 'profile-cover'],
    [href('atlas'), 'Frame Atlas', 'Frame & color discovery', 'lab-atlas']
  ];
  const themedNightPills = [
    ['auteurs', 'The Auteurs'],
    ['psychological', 'Psychological'],
    ['world', 'World Cinema'],
    ['love', 'Love & Longing'],
    ['modern', 'Modern Classics'],
    ['2010s', 'The 2010s'],
    ['2000s', 'The 2000s'],
    ['archive', 'Archive Only']
  ];

  const ds = dailyStatus();
  const dailyBadge = ds.doneToday
    ? `Done today${ds.score !== null ? ` · ${ds.score}/5` : ''}`
    : (ds.streak > 0 ? `${ds.streak}-day streak` : 'Today’s Five');

  root.dataset.layout = 'programme';
  root.dataset.cover = 'babylon';
  root.innerHTML = `
    <section class="sr-land-hero" aria-labelledby="sr-landing-title">
      <div class="sr-land-hero-art" style="--sr-cover-position:${cover.position}">${img(cover.ref, {hero: true})}</div>
      <div class="section-shell sr-land-hero-copy">
        <p class="sr-land-eyebrow">THE T.S. ARCHIVE</p>
        <h1 id="sr-landing-title">Cinema Lab</h1>
        <p class="sr-land-subtitle">Play, rank, compare.</p>
        <div class="sr-land-hero-actions">
          <a class="sr-primary" href="${href('daily')}">Daily Mix${ds.streak > 0 ? ` <span class="sr-hero-streak" aria-label="${ds.streak} day streak">${ds.streak}d</span>` : ''}</a>
          <a class="sr-land-hero-secondary" href="${href('night')}">Cinema Night</a>
          <button type="button" class="sr-land-hero-ghost" data-shuffle-play>Shuffle &amp; Play</button>
        </div>
      </div>
      <div class="section-shell sr-land-hero-credit"><a href="${movieHref}">${cover.film} · ${cover.year} <span aria-hidden="true">↗</span></a></div>
    </section>

    <div class="section-shell sr-land-content sr-hub-v2">
      <div class="sr-land-section-heading" id="sr-play">
        <h2>Play.</h2>
      </div>

      <div class="sr-hub-featured" aria-label="Featured sessions">
        <a class="sr-feat-card" href="${href('night')}">
          <span class="sr-feat-art">
            ${img('night-cover', {sizes: '(max-width: 680px) 94vw, 48vw'})}
            <span class="sr-feat-visual-tag" aria-hidden="true"><span>1–8P</span><span>10 Games</span><span>Final Cut</span></span>
          </span>
          <span class="sr-feat-copy">
            <strong>Cinema Night</strong>
            <small>Mixed multiplayer screening &amp; wager finale</small>
          </span>
        </a>
        <a class="sr-feat-card" href="${href('daily')}">
          <span class="sr-feat-art">
            ${img('daily-cover', {sizes: '(max-width: 680px) 94vw, 48vw'})}
            <span class="sr-feat-daily-dots" aria-hidden="true">
              <span class="sr-feat-daily-pill">${esc(dailyBadge)}</span>
              <span class="sr-feat-pips">${Array.from({length: 5}, () => `<i class="${ds.doneToday ? 'is-done' : ''}"></i>`).join('')}</span>
            </span>
          </span>
          <span class="sr-feat-copy">
            <strong>Daily Mix</strong>
            <small>Five games, five films, refreshed at midnight</small>
          </span>
        </a>
      </div>

      <div class="sr-themed-strip" role="navigation" aria-label="Themed Cinema Nights">
        <span class="sr-themed-strip-label">Themed Nights</span>
        <div class="sr-themed-strip-pills">
          ${themedNightPills.map(([id, label]) => `<a class="sr-themed-pill" href="screening-room.html?mode=night&amp;theme=${esc(id)}">${esc(label)}</a>`).join('')}
        </div>
      </div>

      <section class="sr-hub-group" aria-labelledby="sr-grp-visual">
        <div class="sr-hub-group-head"><h3 id="sr-grp-visual">Visual Games</h3></div>
        <div class="sr-hub-grid sr-hub-grid-3">${visualGames.map(gameCard).join('')}</div>
      </section>

      <section class="sr-hub-group" aria-labelledby="sr-grp-trivia">
        <div class="sr-hub-group-head"><h3 id="sr-grp-trivia">Quick Trivia</h3></div>
        <div class="sr-hub-grid sr-hub-grid-4">${triviaGames.map(gameCard).join('')}</div>
      </section>

      <section class="sr-hub-group" aria-labelledby="sr-grp-advanced">
        <div class="sr-hub-group-head"><h3 id="sr-grp-advanced">Advanced Challenges</h3></div>
        <div class="sr-hub-grid sr-hub-grid-2">${advancedGames.map(gameCard).join('')}</div>
      </section>

      <div class="sr-land-section-heading sr-land-explore-heading" id="sr-social">
        <h2>Social.</h2>
        <span class="sr-hub-unscored-tag">Unscored · Taste &amp; debate</span>
      </div>
      <div class="sr-hub-grid sr-hub-grid-3">${socialGames.map(gameCard).join('')}</div>

      <div class="sr-land-section-heading sr-land-explore-heading" id="sr-discover">
        <h2>Ballot &amp; Discover.</h2>
      </div>
      <div class="sr-hub-grid sr-hub-grid-4 sr-discover-grid">${discoverItems.map(discoverCard).join('')}</div>
    </div>`;

  // Shuffle & Play: pick a random standalone game and jump straight in
  root.querySelector('[data-shuffle-play]')?.addEventListener('click', () => {
    const pool = ['frame', 'palette', 'fragments', 'cast', 'badly', 'review', 'higher', 'editor', 'connections', 'ranking', 'sacrifice'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    location.href = href(pick);
  });

  root.hidden = false;
  document.body.classList.add('sr-landing-page');
  const syncMasthead = () => document.body.classList.toggle('sr-landing-scrolled', scrollY > 36);
  syncMasthead();
  addEventListener('scroll', syncMasthead, {passive: true});
})();
