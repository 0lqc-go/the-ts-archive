/* The Cinema Lab hub — pure archival photography, authentic editorial
   programme rows, and quiet visual indicators without text clutter. */
(() => {
  'use strict';
  const root = document.getElementById('screening-landing');
  const params = new URLSearchParams(location.search);
  const active = Boolean(root && (!params.get('mode') || params.get('mode') === 'landing'));
  window.ArchiveScreeningLanding = {active};
  if (!active) return;

  const art = {
    'hero-babylon': ['assets/films/responsive/babylon-2022-wide-1280w.webp', [1920, 1080], [
      ['assets/films/responsive/babylon-2022-wide-640w.webp', 640],
      ['assets/films/responsive/babylon-2022-wide-960w.webp', 960],
      ['assets/films/responsive/babylon-2022-wide-1280w.webp', 1280]
    ]],
    'daily-cover': ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp', [1920, 1080], [
      ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-640w.webp', 640],
      ['assets/films/responsive/la-la-land-lives-we-might-have-lived-curator-960w.webp', 960]
    ]],
    'night-cover': ['assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp', [1680, 945], [
      ['assets/films/responsive/the-grand-budapest-hotel-wide-640w.webp', 640],
      ['assets/films/responsive/the-grand-budapest-hotel-wide-960w.webp', 960]
    ]],
    'frame-cover': ['assets/gallery/2010-2019/1917/eaf64409575d-768w.webp', [1280, 533], [
      ['assets/gallery/2010-2019/thumbs/1917-eaf64409575d-320w.webp', 320],
      ['assets/gallery/2010-2019/1917/eaf64409575d-768w.webp', 768]
    ]],
    'palette-cover': ['assets/films/responsive/screening-palette-cover-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-palette-cover-640w.webp', 640],
      ['assets/films/responsive/screening-palette-cover-960w.webp', 960]
    ]],
    'fragments-cover': ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', [1920, 1080], [
      ['assets/films/responsive/phantom-thread-daily-frame-20261128-640w.webp', 640],
      ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', 960]
    ]],
    'cast-cover': ['assets/films/responsive/oppenheimer-2023-film-file-960w.webp', [1920, 1080], [
      ['assets/films/responsive/oppenheimer-2023-film-file-640w.webp', 640],
      ['assets/films/responsive/oppenheimer-2023-film-file-960w.webp', 960]
    ]],
    'badly-cover': ['assets/films/responsive/poor-things-2023-film-file-960w.webp', [1920, 1080], [
      ['assets/films/responsive/poor-things-2023-film-file-640w.webp', 640],
      ['assets/films/responsive/poor-things-2023-film-file-960w.webp', 960]
    ]],
    'review-cover': ['assets/films/responsive/the-social-network-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/the-social-network-wide-640w.webp', 640],
      ['assets/films/responsive/the-social-network-wide-960w.webp', 960]
    ]],
    'higher-cover': ['assets/films/responsive/interstellar-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/interstellar-wide-640w.webp', 640],
      ['assets/films/responsive/interstellar-wide-960w.webp', 960]
    ]],
    'signature-cover': ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp', [1280, 546], [
      ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108-768w.webp', 768],
      ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp', 1280]
    ]],
    'memory-cover': ['assets/films/responsive/screening-memory-her-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-memory-her-640w.webp', 640],
      ['assets/films/responsive/screening-memory-her-960w.webp', 960]
    ]],
    'winner-cover': ['assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8-1280w.webp', [1920, 801], [
      ['assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8-768w.webp', 768],
      ['assets/gallery/2020-2026/dune-part-two/9503aa1ca9e8-1280w.webp', 1280]
    ]],
    'editor-cover': ['assets/films/responsive/inception-curator-frame-14-960w.webp', [1920, 800], [
      ['assets/films/responsive/inception-curator-frame-14-640w.webp', 640],
      ['assets/films/responsive/inception-curator-frame-14-960w.webp', 960]
    ]],
    'connections-cover': ['assets/films/responsive/screening-connections-burning-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-connections-burning-640w.webp', 640],
      ['assets/films/responsive/screening-connections-burning-960w.webp', 960]
    ]],
    'matchup-cover': ['assets/films/responsive/screening-matchup-llewyn-davis-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-matchup-llewyn-davis-640w.webp', 640],
      ['assets/films/responsive/screening-matchup-llewyn-davis-960w.webp', 960]
    ]],
    'ranking-cover': ['assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/the-worst-person-in-the-world-wide-640w.webp', 640],
      ['assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp', 960]
    ]],
    'sacrifice-cover': ['assets/films/responsive/whiplash-2014-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/whiplash-2014-wide-640w.webp', 640],
      ['assets/films/responsive/whiplash-2014-wide-960w.webp', 960]
    ]],
    'ballot-cover': ['assets/gallery/2020-2026/tenet/2490d20d7dee.webp', [1280, 688], [
      ['assets/gallery/2020-2026/tenet/2490d20d7dee-768w.webp', 768],
      ['assets/gallery/2020-2026/tenet/2490d20d7dee.webp', 1280]
    ]],
    'journeys-cover': ['assets/films/responsive/anna-karenina-production-design-curator-960w.webp', [1280, 536], [
      ['assets/films/responsive/anna-karenina-production-design-curator-640w.webp', 640],
      ['assets/films/responsive/anna-karenina-production-design-curator-960w.webp', 960]
    ]],
    'profile-cover': ['assets/films/responsive/the-brutalist-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/the-brutalist-wide-640w.webp', 640],
      ['assets/films/responsive/the-brutalist-wide-960w.webp', 960]
    ]],
    'atlas-cover': ['assets/films/responsive/nightmare-alley-2021-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/nightmare-alley-2021-wide-640w.webp', 640],
      ['assets/films/responsive/nightmare-alley-2021-wide-960w.webp', 960]
    ]],
    'threads-cover': ['assets/films/responsive/past-lives-film-file-960w.webp', [1920, 1080], [
      ['assets/films/responsive/past-lives-film-file-640w.webp', 640],
      ['assets/films/responsive/past-lives-film-file-960w.webp', 960]
    ]],
    'reel-cover': ['assets/films/responsive/aftersun-film-file-960w.webp', [1920, 1080], [
      ['assets/films/responsive/aftersun-film-file-640w.webp', 640],
      ['assets/films/responsive/aftersun-film-file-960w.webp', 960]
    ]]
  };

  const cover = {ref: 'hero-babylon', film: 'Babylon', year: 2022, slug: 'babylon-2022', edition: '2020-2026', position: '58% 45%'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const href = mode => 'screening-room.html?mode=' + mode;
  const movieHref = 'awards.html?edition=' + cover.edition + '&film=' + cover.slug;

  const img = (ref, {hero = false, eager = false, sizes = '(max-width: 680px) 46vw, (max-width: 1050px) 46vw, 32vw'} = {}) => {
    const [path, [width, height], variants] = art[ref];
    const preferred = variants.find(item => item[1] >= (hero ? 960 : 640))?.[0] || path;
    const loadAttr = hero ? 'fetchpriority="high" loading="eager"' : (eager ? 'loading="eager"' : 'loading="lazy"');
    return `<img src="${esc(preferred)}"${variants.length > 1 ? ` srcset="${variants.map(([src, w]) => esc(src) + ' ' + w + 'w').join(', ')}" sizes="${hero ? '100vw' : sizes}"` : ''} width="${width}" height="${height}" alt="" ${loadAttr} decoding="async">`;
  };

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

  const programme = [
    ['frame', 'Guess the Frame', 'Single still', 'frame-cover'],
    ['palette', 'Color Palette', 'Chromatic timeline', 'palette-cover'],
    ['fragments', 'Fragments', 'Three clues, one film', 'fragments-cover'],
    ['cast', 'Guess the Cast', 'Three faces, one film', 'cast-cover'],
    ['badly', 'Badly Explained', 'Absurd summaries', 'badly-cover'],
    ['review', 'Guess the Review', 'Editorial clues', 'review-cover'],
    ['higher', 'Higher or Lower', 'Letterboxd ratings', 'higher-cover'],
    ['signature', 'Visual Signature', 'Eye behind the shot', 'signature-cover'],
    ['memory', 'Cinema Memory', 'Scenes, dialogue & score', 'memory-cover'],
    ['winner', 'Guess the Winner', 'Archive awards', 'winner-cover'],
    ['editor', 'The Editor', 'Sequence order', 'editor-cover'],
    ['connections', 'Connections', 'Nine films, three threads', 'connections-cover']
  ];

  const social = [
    ['matchup', 'This or That', 'Taste portrait', 'matchup-cover'],
    ['ranking', 'Blind Ranking', 'Five slots, no redo', 'ranking-cover'],
    ['sacrifice', 'One Has to Go', 'Three films, cut one', 'sacrifice-cover']
  ];

  const discover = [
    [href('ballot'), 'My Ballot', 'Your selections', 'ballot-cover'],
    [href('journeys'), 'Film Journeys', 'Visual essays', 'journeys-cover'],
    ['cinema-profile.html?home=1', 'Cinema Profile', 'Film signature', 'profile-cover'],
    [href('atlas'), 'Frame Atlas', 'Frame & colour index', 'atlas-cover'],
    [href('threads'), 'Archive Threads', 'Works & credits', 'threads-cover'],
    [href('reel'), 'My Reel', 'Saved frames', 'reel-cover']
  ];

  const programmeCard = ([mode, title, whisper, ref], idx) => `<a class="sr-land-card" href="${href(mode)}">
    <span class="sr-land-art">${img(ref, {eager: idx < 4})}</span>
    <span class="sr-land-card-copy">
      <span class="sr-land-card-title"><strong>${esc(title)}</strong></span>
      <small>${esc(whisper)}</small>
    </span>
  </a>`;

  const exploreCard = ([url, title, whisper, ref]) => `<a class="sr-land-card" href="${esc(url)}">
    <span class="sr-land-art">${img(ref, {sizes: '(max-width: 680px) 46vw, 30vw'})}</span>
    <span class="sr-land-card-copy">
      <span class="sr-land-card-title"><strong>${esc(title)}</strong></span>
      <small>${esc(whisper)}</small>
    </span>
  </a>`;

  const ds = dailyStatus();
  const dailyMeta = ds.doneToday
    ? (ds.score !== null ? `${ds.score}/5` : 'Done')
    : (ds.streak > 0 ? `${ds.streak}d` : '5/5');

  root.dataset.layout = 'programme';
  root.dataset.cover = 'babylon';
  root.innerHTML = `
    <section class="sr-land-hero" aria-labelledby="sr-landing-title" style="--sr-cover-position:${cover.position}">
      <div class="sr-land-hero-art">${img(cover.ref, {hero: true})}</div>
      <div class="section-shell sr-land-hero-copy">
        <p class="sr-land-eyebrow">THE T.S. ARCHIVE / CINEMA LAB</p>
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

    <section class="section-shell sr-land-content sr-hub-editorial" id="sr-play">
      <div class="sr-hub-featured" aria-label="Featured sessions">
        <a class="sr-land-card sr-feat-editorial" href="${href('daily')}">
          <span class="sr-land-art sr-feat-editorial-art">${img('daily-cover', {eager: true, sizes: '(max-width: 680px) 94vw, 48vw'})}</span>
          <span class="sr-land-card-copy">
            <span class="sr-land-card-title">
              <strong>Daily Mix</strong>
              <span class="sr-feat-ind" aria-hidden="true">
                <span class="sr-feat-pips-inline">${Array.from({length: 5}, () => `<i class="${ds.doneToday ? 'is-done' : ''}"></i>`).join('')}</span>
                <span class="sr-feat-ind-label">${esc(dailyMeta)}</span>
              </span>
            </span>
            <small>Five games · Five films · Refreshed daily</small>
          </span>
        </a>
        <a class="sr-land-card sr-feat-editorial" href="${href('night')}">
          <span class="sr-land-art sr-feat-editorial-art">${img('night-cover', {eager: true, sizes: '(max-width: 680px) 94vw, 48vw'})}</span>
          <span class="sr-land-card-copy">
            <span class="sr-land-card-title">
              <strong>Cinema Night</strong>
              <span class="sr-feat-ind" aria-hidden="true"><span class="sr-feat-ind-label">1–8P · Final Cut</span></span>
            </span>
            <small>Mixed screening · Rotating rounds</small>
          </span>
        </a>
      </div>

      <div class="sr-land-section-heading sr-land-explore-heading">
        <h2>The programme.</h2>
      </div>
      <div class="sr-land-grid">${programme.map(programmeCard).join('')}</div>

      <div class="sr-land-section-heading sr-land-explore-heading" id="sr-social">
        <h2>Beyond the quiz.</h2>
      </div>
      <div class="sr-land-explore-grid">${social.map(([mode, title, whisper, ref]) => exploreCard([href(mode), title, whisper, ref])).join('')}</div>

      <div class="sr-land-section-heading sr-land-explore-heading" id="sr-discover">
        <h2>Look closer.</h2>
      </div>
      <div class="sr-land-explore-grid sr-land-research-grid">${discover.map(exploreCard).join('')}</div>
    </section>`;

  root.querySelector('[data-shuffle-play]')?.addEventListener('click', () => {
    const pool = ['frame', 'palette', 'fragments', 'cast', 'badly', 'review', 'higher', 'signature', 'memory', 'winner', 'editor', 'connections'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    location.href = href(pick);
  });

  root.hidden = false;
  const playEl = document.getElementById('screening-play');
  if (playEl) playEl.hidden = true;
  document.body.classList.add('sr-landing-page');
  const syncMasthead = () => document.body.classList.toggle('sr-landing-scrolled', scrollY > 36);
  syncMasthead();
  addEventListener('scroll', syncMasthead, {passive: true});
})();
