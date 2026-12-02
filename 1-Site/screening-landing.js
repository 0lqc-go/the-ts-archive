/* The Cinema Lab hub — pure archival photography, authentic editorial
   programme rows, and quiet visual indicators without text clutter. */
(() => {
  'use strict';
  const root = document.getElementById('screening-landing');
  const params = new URLSearchParams(location.search);
  const active = Boolean(root && (!params.get('mode') || params.get('mode') === 'landing'));
  window.ArchiveScreeningLanding = {active};

  const art = {
    'hero-babylon': ['assets/films/responsive/babylon-cinema-lab-4096w.webp', [4096, 1716], [
      ['assets/films/responsive/babylon-cinema-lab-640w.webp', 640],
      ['assets/films/responsive/babylon-cinema-lab-960w.webp', 960],
      ['assets/films/responsive/babylon-cinema-lab-1280w.webp', 1280],
      ['assets/films/responsive/babylon-cinema-lab-1920w.webp', 1920],
      ['assets/films/responsive/babylon-cinema-lab-2560w.webp', 2560],
      ['assets/films/responsive/babylon-cinema-lab-4096w.webp', 4096]
    ]],
    'daily-cover': ['assets/films/the-worst-person-in-the-world-wide.webp', [2560, 1440], [
      ['assets/gallery/2020-2026/thumbs/the-worst-person-in-the-world-36108dc4d816-320w.webp', 320],
      ['assets/films/responsive/the-worst-person-in-the-world-wide-640w.webp', 640],
      ['assets/films/responsive/the-worst-person-in-the-world-wide-960w.webp', 960],
      ['assets/films/responsive/the-worst-person-in-the-world-wide-1280w.webp', 1280],
      ['assets/films/responsive/the-worst-person-in-the-world-wide-1920w.webp', 1920],
      ['assets/films/the-worst-person-in-the-world-wide.webp', 2560]
    ]],
    'night-cover': ['assets/films/the-handmaiden-wide.webp', [1680, 945], [
      ['assets/films/responsive/the-handmaiden-wide-640w.webp', 640],
      ['assets/films/responsive/the-handmaiden-wide-960w.webp', 960],
      ['assets/films/responsive/the-handmaiden-wide-1280w.webp', 1280],
      ['assets/films/the-handmaiden-wide.webp', 1680]
    ]],
    'frame-cover': ['assets/gallery/2010-2019/1917/eaf64409575d-768w.webp', [1280, 533], [
      ['assets/gallery/2010-2019/thumbs/1917-eaf64409575d-320w.webp', 320],
      ['assets/gallery/2010-2019/1917/eaf64409575d-768w.webp', 768],
      ['assets/gallery/2010-2019/1917/eaf64409575d.webp', 1280]
    ]],
    'palette-cover': ['assets/films/three-colours-red-daily-20261201.png', [1920, 957], [
      ['assets/gallery/2010-2019/thumbs/three-colours-red-daily-20261201-320w.webp', 320],
      ['assets/films/responsive/three-colours-red-daily-20261201-640w.webp', 640],
      ['assets/films/responsive/three-colours-red-daily-20261201-960w.webp', 960],
      ['assets/films/responsive/three-colours-red-daily-20261201-1280w.webp', 1280],
      ['assets/films/three-colours-red-daily-20261201.png', 1920]
    ]],
    'fragments-cover': ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', [1920, 1080], [
      ['assets/films/responsive/phantom-thread-daily-frame-20261128-640w.webp', 640],
      ['assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp', 960]
    ]],
    'cast-cover': ['assets/films/pulp-fiction-1994-lab-dance.webp', [1920, 1080], [
      ['assets/gallery/2010-2019/thumbs/pulp-fiction-1994-lab-dance-320w.webp', 320],
      ['assets/films/responsive/pulp-fiction-1994-lab-dance-640w.webp', 640],
      ['assets/films/responsive/pulp-fiction-1994-lab-dance-960w.webp', 960],
      ['assets/films/responsive/pulp-fiction-1994-lab-dance-1280w.webp', 1280],
      ['assets/films/pulp-fiction-1994-lab-dance.webp', 1920]
    ]],
    'badly-cover': ['assets/films/phantom-thread-lab-mushroom.webp', [2735, 1538], [
      ['assets/gallery/2010-2019/thumbs/phantom-thread-lab-mushroom-320w.webp', 320],
      ['assets/films/responsive/phantom-thread-lab-mushroom-640w.webp', 640],
      ['assets/films/responsive/phantom-thread-lab-mushroom-960w.webp', 960],
      ['assets/films/responsive/phantom-thread-lab-mushroom-1280w.webp', 1280],
      ['assets/films/responsive/phantom-thread-lab-mushroom-1920w.webp', 1920],
      ['assets/films/phantom-thread-lab-mushroom.webp', 2735]
    ]],
    'review-cover': ['assets/films/a-short-film-about-love-still-11.png', [1024, 768], [
      ['assets/gallery/2010-2019/thumbs/a-short-film-about-love-still-11-320w.webp', 320],
      ['assets/films/responsive/a-short-film-about-love-still-11-640w.webp', 640],
      ['assets/films/responsive/a-short-film-about-love-still-11-960w.webp', 960],
      ['assets/films/a-short-film-about-love-still-11.png', 1024]
    ]],
    'higher-cover': ['assets/films/interstellar-lab-bookshelf.webp', [1920, 1080], [
      ['assets/gallery/2010-2019/thumbs/interstellar-lab-bookshelf-320w.webp', 320],
      ['assets/films/responsive/interstellar-lab-bookshelf-640w.webp', 640],
      ['assets/films/responsive/interstellar-lab-bookshelf-960w.webp', 960],
      ['assets/films/responsive/interstellar-lab-bookshelf-1280w.webp', 1280],
      ['assets/films/interstellar-lab-bookshelf.webp', 1920]
    ]],
    'signature-cover': ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp', [1280, 546], [
      ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108-768w.webp', 768],
      ['assets/gallery/2010-2019/blade-runner-2049/680fd3349108.webp', 1280]
    ]],
    'memory-cover': ['assets/films/responsive/screening-memory-her-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-memory-her-640w.webp', 640],
      ['assets/films/responsive/screening-memory-her-960w.webp', 960]
    ]],
    'winner-cover': ['assets/films/black-swan-lab-black-swan.webp', [1920, 1080], [
      ['assets/gallery/2010-2019/thumbs/black-swan-lab-black-swan-320w.webp', 320],
      ['assets/films/responsive/black-swan-lab-black-swan-640w.webp', 640],
      ['assets/films/responsive/black-swan-lab-black-swan-960w.webp', 960],
      ['assets/films/responsive/black-swan-lab-black-swan-1280w.webp', 1280],
      ['assets/films/black-swan-lab-black-swan.webp', 1920]
    ]],
    'editor-cover': ['assets/films/lab-artwork/editor-the-fabelmans-1440w.webp', [1920, 1035], [
      ['assets/films/lab-artwork/editor-the-fabelmans-640w.webp', 640],
      ['assets/films/lab-artwork/editor-the-fabelmans-960w.webp', 960],
      ['assets/films/lab-artwork/editor-the-fabelmans-1440w.webp', 1440]
    ]],
    'connections-cover': ['assets/films/responsive/screening-connections-burning-960w.webp', [960, 540], [
      ['assets/films/responsive/screening-connections-burning-640w.webp', 640],
      ['assets/films/responsive/screening-connections-burning-960w.webp', 960]
    ]],
    'matchup-cover': ['assets/films/past-lives-lab-carousel.webp', [1920, 1080], [
      ['assets/gallery/2020-2026/thumbs/past-lives-lab-carousel-320w.webp', 320],
      ['assets/films/responsive/past-lives-lab-carousel-640w.webp', 640],
      ['assets/films/responsive/past-lives-lab-carousel-960w.webp', 960],
      ['assets/films/responsive/past-lives-lab-carousel-1280w.webp', 1280],
      ['assets/films/past-lives-lab-carousel.webp', 1920]
    ]],
    'ranking-cover': ['assets/films/se7en-1995-lab-detectives.webp', [1440, 810], [
      ['assets/gallery/2010-2019/thumbs/se7en-1995-lab-detectives-320w.webp', 320],
      ['assets/films/responsive/se7en-1995-lab-detectives-640w.webp', 640],
      ['assets/films/responsive/se7en-1995-lab-detectives-960w.webp', 960],
      ['assets/films/responsive/se7en-1995-lab-detectives-1280w.webp', 1280],
      ['assets/films/se7en-1995-lab-detectives.webp', 1440]
    ]],
    'sacrifice-cover': ['assets/films/hamnet-lab-audience.webp', [1920, 1080], [
      ['assets/gallery/2020-2026/thumbs/hamnet-lab-audience-320w.webp', 320],
      ['assets/films/responsive/hamnet-lab-audience-640w.webp', 640],
      ['assets/films/responsive/hamnet-lab-audience-960w.webp', 960],
      ['assets/films/responsive/hamnet-lab-audience-1280w.webp', 1280],
      ['assets/films/hamnet-lab-audience.webp', 1920]
    ]],
    'ballot-cover': ['assets/films/responsive/tar-2022-wide-960w.webp', [1920, 1080], [
      ['assets/films/responsive/tar-2022-wide-640w.webp', 640],
      ['assets/films/responsive/tar-2022-wide-960w.webp', 960]
    ]],
    'journeys-cover': ['assets/films/responsive/anna-karenina-production-design-curator-960w.webp', [1280, 536], [
      ['assets/films/responsive/anna-karenina-production-design-curator-640w.webp', 640],
      ['assets/films/responsive/anna-karenina-production-design-curator-960w.webp', 960]
    ]],
    'profile-cover': ['assets/films/lost-in-translation-2003-lab-karaoke.webp', [1920, 1080], [
      ['assets/gallery/2010-2019/thumbs/lost-in-translation-2003-lab-karaoke-320w.webp', 320],
      ['assets/films/responsive/lost-in-translation-2003-lab-karaoke-640w.webp', 640],
      ['assets/films/responsive/lost-in-translation-2003-lab-karaoke-960w.webp', 960],
      ['assets/films/responsive/lost-in-translation-2003-lab-karaoke-1280w.webp', 1280],
      ['assets/films/lost-in-translation-2003-lab-karaoke.webp', 1920]
    ]],
    'atlas-cover': ['assets/films/anna-karenina-2012-daily-frame-20261130.webp', [3840, 2160], [
      ['assets/gallery/2010-2019/thumbs/anna-karenina-2012-daily-frame-20261130-320w.webp', 320],
      ['assets/films/responsive/anna-karenina-2012-daily-frame-20261130-640w.webp', 640],
      ['assets/films/responsive/anna-karenina-2012-daily-frame-20261130-960w.webp', 960],
      ['assets/films/anna-karenina-2012-daily-frame-20261130.webp', 1024],
      ['assets/films/responsive/anna-karenina-2012-daily-frame-20261130-1280w.webp', 1280],
      ['assets/films/responsive/anna-karenina-2012-daily-frame-20261130-1920w.webp', 1920],
      ['assets/films/responsive/anna-karenina-2012-daily-frame-20261130-2560w.webp', 2560],
      ['assets/films/anna-karenina-2012-daily-frame-20261130.webp', 3840]
    ]],
    'threads-cover': ['assets/films/titanic-1997-lab-jack-rose.webp', [1920, 1080], [
      ['assets/gallery/2010-2019/thumbs/titanic-1997-lab-jack-rose-320w.webp', 320],
      ['assets/films/responsive/titanic-1997-lab-jack-rose-640w.webp', 640],
      ['assets/films/responsive/titanic-1997-lab-jack-rose-960w.webp', 960],
      ['assets/films/responsive/titanic-1997-lab-jack-rose-1280w.webp', 1280],
      ['assets/films/titanic-1997-lab-jack-rose.webp', 1920]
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

  const img = (ref, {hero = false, eager = false, sizes = '(max-width: 760px) 46vw, (max-width: 1100px) 24vw, 20vw'} = {}) => {
    const [path, [width, height], variants] = art[ref];
    const preferred = variants.find(item => item[1] >= (hero ? 960 : 640))?.[0] || path;
    const loadAttr = hero ? 'fetchpriority="high" loading="eager"' : (eager ? 'loading="eager"' : 'loading="lazy"');
    return `<img data-art="${esc(ref)}" src="${esc(preferred)}"${variants.length > 1 ? ` srcset="${variants.map(([src, w]) => esc(src) + ' ' + w + 'w').join(', ')}" sizes="${hero ? '100vw' : sizes}"` : ''} width="${width}" height="${height}" alt="" ${loadAttr} decoding="async">`;
  };

  // The same artwork identifies an activity in the hub and the Night programme.
  // Keep a single registry rather than maintaining a competing image list.
  window.ArchiveScreeningArtwork = {
    src(ref, minWidth = 640) {
      const entry = art[ref];
      return entry ? (entry[2].find(item => item[1] >= minWidth)?.[0] || entry[0]) : '';
    },
    image: img
  };
  if (!active) return;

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
  // No phantom 5/5 (or misleading streak-as-score) before today's game is done.
  const dailyMeta = ds.doneToday
    ? (ds.score !== null ? `${ds.score}/5` : 'Done')
    : '';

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
          <a class="sr-primary" href="${href('daily')}">Daily Mix</a>
          <button type="button" class="sr-land-hero-ghost" data-shuffle-play>Shuffle &amp; Play</button>
        </div>
      </div>
      <div class="section-shell sr-land-hero-credit"><a href="${movieHref}">${cover.film} · ${cover.year} <span aria-hidden="true">↗</span></a></div>
    </section>

    <section class="section-shell sr-land-content sr-hub-editorial" id="sr-play">
      <div class="sr-hub-featured" aria-label="Featured sessions">
        <a class="sr-land-card sr-feat-editorial" href="${href('daily')}"${dailyMeta ? ` aria-label="Daily Mix, completed today: ${esc(dailyMeta)}"` : ''}>
          <span class="sr-land-art sr-feat-editorial-art">${img('daily-cover', {eager: true, sizes: '(max-width: 760px) 94vw, 44vw'})}</span>
          <span class="sr-land-card-copy">
            <span class="sr-land-card-title">
              <strong>Daily Mix</strong>
              ${dailyMeta ? `<span class="sr-feat-ind-label">${esc(dailyMeta)}</span>` : ''}
            </span>
          </span>
        </a>
        <a class="sr-land-card sr-feat-editorial" href="${href('night')}">
          <span class="sr-land-art sr-feat-editorial-art">${img('night-cover', {eager: true, sizes: '(max-width: 760px) 94vw, 44vw'})}</span>
          <span class="sr-land-card-copy">
            <span class="sr-land-card-title">
              <strong>Cinema Night</strong>
            </span>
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
