(() => {
  'use strict';
  const site = window.ArchiveSite;
  const explore = window.ArchiveExplore;
  const data = window.ArchiveScreeningData;
  const editorialJourneys = window.ArchiveJourneyEditorial;
  const round2 = window.ArchiveFeatures;
  const refinedQuestions = round2?.enabled('12');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const nameOfMode = {frame:'Guess the Frame',fragments:'Fragments',palette:'Color Palette',cast:'Guess the Cast',badly:'Badly Explained',review:'Guess the Review',higher:'Higher or Lower',memory:'Cinema Memory',signature:'Visual Signature',winner:'Guess the Winner',editor:'The Editor',connections:'Connections',night:'Cinema Night',daily:'Daily Mix',matchup:'This or That',ranking:'Blind Ranking',sacrifice:'One Has to Go',ballot:'My Alternate Ballot',journeys:'Film Journeys',...(window.ArchiveLabResearch?.modeLabels||{})};
  const quizModes = new Set(['frame','fragments','palette','cast','badly','review','higher','memory','signature','winner','editor','connections','night','daily']);
  const socialModes = new Set(['matchup','ranking','sacrifice']);
  const researchModes = new Set(window.ArchiveLabResearch?.modes||[]);
  const storageKey = 'ts-archive-screening-ballot-v1';
  const quizHistoryStorageKey = 'ts-archive-screening-quiz-history-v2';
  const playersStorageKey = 'ts-archive-screening-players-v1';
  const nightStorageKey = 'ts-archive-cinema-night-v2';
  const dailyStorageKey = 'ts-archive-screening-daily-mix-v2';
  const matchupStorageKey = 'ts-archive-screening-matchup-v1';
  const prefsStorageKey = 'ts-archive-lab-prefs-v1';
  const dailyStreakStorageKey = 'ts-archive-daily-streak-v1';
  const recordsStorageKey = 'ts-archive-lab-records-v1';

  function prevDateKey(iso) {
    const ts = Date.parse(String(iso || '') + 'T12:00:00Z');
    if (!Number.isFinite(ts)) return '';
    return new Date(ts - 86400000).toISOString().slice(0, 10);
  }
  function readDailyStreak() {
    try {
      const st = JSON.parse(localStorage.getItem(dailyStreakStorageKey) || 'null');
      if (st && typeof st.current === 'number') {
        return {current: Math.max(0, st.current), best: Math.max(st.current, Number(st.best) || 0), lastDate: String(st.lastDate || '')};
      }
    } catch {}
    return {current: 0, best: 0, lastDate: ''};
  }
  function updateDailyStreak(dateKey) {
    if (!dateKey) return readDailyStreak();
    const st = readDailyStreak();
    if (st.lastDate === dateKey) return st;
    if (st.lastDate && st.lastDate === prevDateKey(dateKey)) st.current += 1;
    else st.current = 1;
    st.best = Math.max(st.best || 0, st.current);
    st.lastDate = dateKey;
    try { localStorage.setItem(dailyStreakStorageKey, JSON.stringify(st)); } catch {}
    return st;
  }
  function readRecords() {
    try {
      const raw = JSON.parse(localStorage.getItem(recordsStorageKey) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch {}
    return {};
  }
  function recordBest(modeKey, score, maxTotal) {
    if (!modeKey || !Number.isFinite(score) || score <= 0) return {isNewBest: false, best: 0};
    const recs = readRecords();
    const prev = recs[modeKey];
    const pct = maxTotal > 0 ? Math.round((score / maxTotal) * 100) : score;
    const prevScore = Number(prev?.best) || 0;
    const isNewBest = !prev || score > prevScore;
    if (isNewBest) {
      recs[modeKey] = {best: score, max: maxTotal || score, pct};
      try { localStorage.setItem(recordsStorageKey, JSON.stringify(recs)); } catch {}
    }
    return {isNewBest, best: Math.max(score, prevScore)};
  }
  function copyChallengeLink(params, statusEl) {
    try {
      const url = new URL(location.href);
      url.search = '';
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '' && v !== 'all') url.searchParams.set(k, String(v));
      }
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url.href).then(() => {
          if (statusEl) statusEl.textContent = 'Challenge link copied.';
        }, () => {
          if (statusEl) statusEl.textContent = url.href;
        });
      } else if (statusEl) {
        statusEl.textContent = url.href;
      }
    } catch {}
  }
  function strongRandom() {
    if (globalThis.crypto?.getRandomValues) {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }
  function ensureVisitorCookie() {
    try {
      if (!/(?:^|;\s*)ts_archive_quiz_vid=/.test(document.cookie)) {
        const id = Math.floor(strongRandom() * 1e12).toString(36) + '-' + Date.now().toString(36);
        document.cookie = `ts_archive_quiz_vid=${id}; max-age=31536000; path=/; SameSite=Lax`;
      }
    } catch {}
  }
  const MAX_PLAYERS = 8;
  function ordinal(n) {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  function earnedPointsAt(session, qIdx) {
    const q = session.questions[qIdx];
    if (!q || qIdx >= session.answers.length) return 0;
    if (session.scoringMode === 'points') {
      if (Array.isArray(session.points) && Number.isFinite(session.points[qIdx])) return session.points[qIdx];
      return q.correct.key === session.answers[qIdx] ? (q.maxPoints || 4) : 0;
    }
    return q.correct.key === session.answers[qIdx] ? 1 : 0;
  }
  function maxPointsAt(session, qIdx) {
    if (session.scoringMode === 'points') return session.questions[qIdx]?.maxPoints || 4;
    return 1;
  }
  function computeStandings(session) {
    const pointsMode = session.scoringMode === 'points';
    const players = session.players?.length > 1 ? session.players : ['Player 1'];
    const fc = session.finalCut;
    const hasFinalCut = Boolean(fc?.enabled && (fc.active || fc.completed));
    const tbWinner = fc?.tiebreaker?.winnerIndex;
    const standings = players.map((name, pIdx) => {
      const turns = [];
      session.questions.forEach((question, qIdx) => {
        if (qIdx % players.length === pIdx) {
          const answer = session.answers[qIdx];
          const points = earnedPointsAt(session, qIdx);
          const maxPoints = maxPointsAt(session, qIdx);
          turns.push({question, qIdx, answer, points, maxPoints, match: points > 0, fullHit: points === maxPoints});
        }
      });
      const regularScore = turns.reduce((sum, t) => sum + t.points, 0);
      const finalCutDelta = hasFinalCut
        ? ((fc.deltas?.[0]?.[pIdx] || 0) + (fc.deltas?.[1]?.[pIdx] || 0))
        : 0;
      const score = Math.max(0, regularScore + finalCutDelta);
      const maxTotal = turns.reduce((sum, t) => sum + t.maxPoints, 0);
      const tiebreakerWin = hasFinalCut && Number.isInteger(tbWinner) && tbWinner === pIdx;
      return {index: pIdx, name, regularScore, finalCutDelta, score, maxTotal, total: turns.length, turns, pointsMode, tiebreakerWin, rank: 1};
    });
    const topScore = standings.length ? Math.max(...standings.map(s => s.score)) : 0;
    const topGroup = standings.filter(s => s.score === topScore);
    const tbChamp = topGroup.find(s => s.tiebreakerWin);
    const winners = tbChamp ? [tbChamp] : topGroup;
    const ranked = [...standings].sort((a, b) =>
      b.score - a.score ||
      (b.tiebreakerWin ? 1 : 0) - (a.tiebreakerWin ? 1 : 0) ||
      a.index - b.index
    );
    ranked.forEach((player, idx) => {
      const prev = ranked[idx - 1];
      player.rank = idx > 0 && player.score === prev.score && Boolean(player.tiebreakerWin) === Boolean(prev.tiebreakerWin)
        ? prev.rank
        : idx + 1;
    });
    return {standings, ranked, winners, topScore, isTie: winners.length > 1, pointsMode, hasFinalCut};
  }
  let contextPromise;
  let imageMedia={sizes:{},variants:{}};
  const asset=window.ArchiveMedia;
  const imageAttrs=(path,sizes,fallback)=>asset.attributes(imageMedia,path,sizes,fallback);
  const getContext = () => contextPromise ??= Promise.all([
    site.catalog(),
    site.read('content/palette-library.json').catch(() => null),
    site.read('content/expansion-pool.json').catch(() => null)
  ]).then(async ([catalog, paletteLibrary, expansionPool]) => {
    const models=await explore.createEngine(catalog).load('all');
    imageMedia={sizes:Object.assign({},catalog.media?.sizes,...models.map(m=>m.media.sizes)),variants:Object.assign({},catalog.media?.variants,...models.map(m=>m.media.variants))};
    return {catalog,models,archive:data.makeArchive(models, paletteLibrary, expansionPool)};
  }).catch(error => { contextPromise = null; throw error; });

  const paletteSliceCache = new Map();
  function decodePaletteSlices(b64) {
    if (!b64) return [];
    let cached = paletteSliceCache.get(b64);
    if (cached) return cached;
    try {
      const bin = atob(b64);
      const out = [];
      for (let i = 0; i + 2 < bin.length; i += 3) {
        const r0 = bin.charCodeAt(i), g0 = bin.charCodeAt(i + 1), b0 = bin.charCodeAt(i + 2);
        const rf = Math.pow(r0 / 255, 0.8), gf = Math.pow(g0 / 255, 0.8), bf = Math.pow(b0 / 255, 0.8);
        const lum = 0.2126 * rf + 0.7152 * gf + 0.0722 * bf;
        const sat = 1.22;
        const r = Math.max(0, Math.min(255, Math.round((lum + (rf - lum) * sat) * 255)));
        const g = Math.max(0, Math.min(255, Math.round((lum + (gf - lum) * sat) * 255)));
        const b = Math.max(0, Math.min(255, Math.round((lum + (bf - lum) * sat) * 255)));
        const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
        out.push([r, g, b, hex]);
      }
      paletteSliceCache.set(b64, out);
      return out;
    } catch { return []; }
  }

  function paintPaletteCanvas(canvas, b64, vignette = true) {
    const slices = decodePaletteSlices(b64);
    if (!canvas || !slices.length) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round((rect.width || canvas.width || 640) * dpr));
    const h = Math.max(12, Math.round((rect.height || canvas.height || 240) * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const n = slices.length;
    for (let i = 0; i < n; i++) {
      const x0 = Math.floor(i * w / n);
      const x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / n));
      ctx.fillStyle = slices[i][3];
      ctx.fillRect(x0, 0, x1 - x0, h);
    }
    if (vignette && h >= 40) {
      const shade = ctx.createLinearGradient(0, 0, 0, h);
      shade.addColorStop(0, 'rgba(10, 9, 8, 0.22)');
      shade.addColorStop(0.08, 'rgba(10, 9, 8, 0)');
      shade.addColorStop(0.5, 'rgba(255, 250, 240, 0.025)');
      shade.addColorStop(0.92, 'rgba(10, 9, 8, 0)');
      shade.addColorStop(1, 'rgba(10, 9, 8, 0.24)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function paletteEmblem(entry, className = '') {
    const swatches = entry?.swatches?.length ? entry.swatches : ['#3a332c', '#5e5144', '#867462'];
    return `<span class="${className ? esc(className) + ' ' : ''}sr-palette-emblem" aria-hidden="true">${swatches.slice(0, 6).map(hex => `<i style="background:${esc(hex)}"></i>`).join('')}</span>`;
  }

  function poster(film, className = '') {
    return film?.poster ? `<img${className ? ` class="${className}"` : ''} ${imageAttrs(film.poster,'120px',176)} alt="" width="80" height="120" loading="lazy" decoding="async">` : `<span class="${className} sr-poster-placeholder" aria-hidden="true"></span>`;
  }

  function paletteCardPoster(film) {
    if (!film?.poster) return '<span class="sr-palette-card-poster sr-poster-placeholder" aria-hidden="true"></span>';
    return `<span class="sr-palette-card-poster"><img ${imageAttrs(film.poster,'(max-width: 680px) 30vw, 180px',220)} alt="" width="220" height="330" loading="eager" decoding="async"></span>`;
  }

  function still(frame) {
    // The filename, film title, caption and credits are not displayed before
    // answering. The complete image itself is visible and entirely static.
    return `<div class="sr-still"><img ${imageAttrs(frame.path,'(max-width: 680px) 94vw, (min-width: 1440px) 1050px, 84vw',960)} width="${frame.width}" height="${frame.height}" alt="Film still for the question" loading="eager" decoding="async" fetchpriority="high"><span class="sr-still-message" hidden>The frame could not be loaded. You can skip this question.</span></div>`;
  }

  function bindStillErrors(root) {
    for (const image of $$('.sr-still img', root)) {
      const showError = () => { $( '.sr-still-message', image.parentElement).hidden = false; };
      image.addEventListener('error', showError, {once:true});
      if (image.complete && !image.naturalWidth) showError();
    }
  }

  function focusHeading(root) {
    const heading = $('h2[tabindex="-1"]',root);
    if (!heading) return;
    if (!refinedQuestions) { heading.focus(); return; }
    heading.focus({preventScroll:true});
    const rect=heading.getBoundingClientRect(), mast=$('.masthead')?.getBoundingClientRect().bottom || 0;
    if(rect.top<mast || rect.bottom>innerHeight) heading.scrollIntoView({block:'start',behavior:'instant'});
  }

  function updateJourneyMasthead(){
    const hasHero=document.body.classList.contains('sr-journey-directory-page')||document.body.classList.contains('sr-threads-directory-page')||document.body.classList.contains('sr-palette-intro-page')||document.body.classList.contains('sr-fragments-intro-page')||document.body.classList.contains('sr-night-intro-page');
    document.body.classList.toggle('sr-journey-scrolled',hasHero&&scrollY>36);
  }
  function setJourneyDirectoryCover(show){
    const cover=$('#screening-journey-cover');
    if(!cover)return;
    cover.hidden=!show;
    document.body.classList.toggle('sr-journey-directory-page',show);
    if(show){
      const art=$('.sr-journey-hero-art',cover);
      if(!art.firstElementChild){
        art.innerHTML='<img src="assets/films/blade-runner-2049-ceremony-cinematography.webp" srcset="assets/films/responsive/blade-runner-2049-ceremony-cinematography-640w.webp 640w, assets/films/responsive/blade-runner-2049-ceremony-cinematography-960w.webp 960w, assets/films/blade-runner-2049-ceremony-cinematography.webp 1280w" sizes="(max-width:760px) 150vw, (min-width:2240px) 2240px, 100vw" width="1280" height="546" alt="" decoding="async" fetchpriority="high" loading="eager">';
      }
    }
    updateJourneyMasthead();
  }
  function setThreadsDirectoryCover(show){
    const cover=$('#screening-threads-cover');
    if(!cover)return;
    cover.hidden=!show;
    document.body.classList.toggle('sr-threads-directory-page',show);
    if(show){
      const art=$('.sr-journey-hero-art',cover);
      if(!art.firstElementChild){
        art.innerHTML='<img src="assets/films/responsive/the-brutalist-best-actor-cinematic-r2-1920w.webp" srcset="assets/films/responsive/the-brutalist-best-actor-cinematic-r2-640w.webp 640w, assets/films/responsive/the-brutalist-best-actor-cinematic-r2-960w.webp 960w, assets/films/responsive/the-brutalist-best-actor-cinematic-r2-1280w.webp 1280w, assets/films/responsive/the-brutalist-best-actor-cinematic-r2-1920w.webp 1920w, assets/films/responsive/the-brutalist-best-actor-cinematic-r2-2560w.webp 2560w, assets/films/the-brutalist-best-actor-cinematic-r2.webp 3840w" sizes="(max-width:760px) 150vw, (min-width:2240px) 2240px, 100vw" width="3840" height="2158" alt="" decoding="async" fetchpriority="high" loading="eager">';
      }
    }
    updateJourneyMasthead();
  }
  function setPaletteIntroCover(show){
    const cover=$('#screening-palette-cover');
    if(!cover)return;
    cover.hidden=!show;
    document.body.classList.toggle('sr-palette-intro-page',show);
    if(show){
      const art=$('.sr-journey-hero-art',cover);
      if(art&&!art.firstElementChild){
        art.innerHTML='<img src="assets/films/la-la-land-city-of-stars-curator.webp" srcset="assets/films/responsive/la-la-land-city-of-stars-curator-640w.webp 640w, assets/films/responsive/la-la-land-city-of-stars-curator-960w.webp 960w, assets/films/responsive/la-la-land-city-of-stars-curator-1280w.webp 1280w, assets/films/la-la-land-city-of-stars-curator.webp 1920w" sizes="(max-width:760px) 150vw, (min-width:2240px) 2240px, 100vw" width="1920" height="754" alt="" decoding="async" fetchpriority="high" loading="eager">';
      }
    }
    updateJourneyMasthead();
  }
  function setFragmentsIntroCover(show){
    const cover=$('#screening-fragments-cover');
    if(!cover)return;
    cover.hidden=!show;
    document.body.classList.toggle('sr-fragments-intro-page',show);
    if(show){
      const art=$('.sr-journey-hero-art',cover);
      if(art&&!art.firstElementChild){
        art.innerHTML='<img src="assets/films/phantom-thread-daily-frame-20261128.webp" srcset="assets/films/responsive/phantom-thread-daily-frame-20261128-640w.webp 640w, assets/films/responsive/phantom-thread-daily-frame-20261128-960w.webp 960w, assets/films/responsive/phantom-thread-daily-frame-20261128-1280w.webp 1280w, assets/films/phantom-thread-daily-frame-20261128.webp 1920w" sizes="(max-width:760px) 150vw, (min-width:2240px) 2240px, 100vw" width="1920" height="1080" alt="" decoding="async" fetchpriority="high" loading="eager">';
      }
    }
    updateJourneyMasthead();
  }
  function setNightIntroCover(show){
    const cover=$('#screening-night-cover');
    if(!cover)return;
    cover.hidden=!show;
    document.body.classList.toggle('sr-night-intro-page',show);
    if(show){
      const art=$('.sr-journey-hero-art',cover);
      if(art&&!art.firstElementChild){
        art.innerHTML='<img src="assets/films/the-handmaiden-wide.webp" srcset="assets/films/responsive/the-handmaiden-wide-640w.webp 640w, assets/films/responsive/the-handmaiden-wide-960w.webp 960w, assets/films/responsive/the-handmaiden-wide-1280w.webp 1280w, assets/films/the-handmaiden-wide.webp 1680w" sizes="(max-width:760px) 150vw, (min-width:2240px) 2240px, 100vw" width="1680" height="945" alt="" decoding="async" fetchpriority="high" loading="eager">';
      }
    }
    updateJourneyMasthead();
  }

  async function initDaily() {
    const section = $('#screening-daily');
    if (!section) return;
    try {
      // The home page needs only the daily rotation, not the award index,
      // games, ballots, or both full editions. Use the build-time projection.
      let archive;
      try {
        const [preview] = await Promise.all([
          site.read('content/home-daily.json'),
          window.ArchiveAudio?.loadPreviews?.()
        ]);
        archive = preview.archive;
        imageMedia = preview.media;
      } catch {
        const [ctx] = await Promise.all([getContext(), window.ArchiveAudio?.loadPreviews?.()]);
        archive = ctx.archive;
      }
      let lastDay, selectedOffset = 0, slots = [];
      const fmtDate = d => new Intl.DateTimeFormat('en', {timeZone:'Asia/Baghdad',day:'numeric',month:'short'}).format(d);
      const slotHint = slot => `${slot.offset === 0 ? 'Today' : slot.dateLabel} · ${slot.film.title}`;
      function buildScoreTrack(film, score) {
        if (!score?.src) return null;
        const fullTitle = score.title || 'Original Score';
        return {
          kind: score.kind === 'preview' ? 'preview' : 'loop',
          src: score.src,
          loopStart: Number(score.loopStart) || 0,
          loopEnd: Number(score.loopEnd) || 0,
          duration: Number(score.duration) || 0,
          trackId: score.trackId || '',
          title: fullTitle,
          shortTitle: score.shortTitle || fullTitle,
          composer: score.composer || '',
          film: film.title || '',
          art: score.art || film.poster || ''
        };
      }
      function tipMarkup(track) {
        return `<strong>${esc(track.title)}</strong>${track.composer ? `<span class="score-tip-sep" aria-hidden="true">·</span><small>${esc(track.composer)}</small>` : ''}`;
      }
      function syncHeroScore(track) {
        const wrap = document.querySelector('body[data-page="home"] .hero-score-wrap');
        if (!wrap) return;
        const btn = wrap.querySelector('.hero-score-pill');
        const label = wrap.querySelector('.hero-score-label');
        const tip = wrap.querySelector('.hero-score-tip');
        if (!track?.src || !btn) {
          wrap.hidden = true;
          return;
        }
        btn.dataset.scoreKind = track.kind;
        btn.dataset.scoreSrc = track.src;
        btn.dataset.scoreLoopStart = String(track.loopStart || 0);
        btn.dataset.scoreLoopEnd = String(track.loopEnd || 0);
        btn.dataset.scoreDuration = String(track.duration || 0);
        btn.dataset.scoreTrackId = String(track.trackId || '');
        btn.dataset.scoreTitle = track.title;
        btn.dataset.scoreComposer = track.composer;
        btn.dataset.scoreFilm = track.film;
        btn.dataset.scoreArt = track.art;
        const ariaTitle = `${track.title}${track.composer ? ` by ${track.composer}` : ''}${track.film ? ` from ${track.film}` : ''}`;
        btn.setAttribute('aria-label', `Play ${ariaTitle}`);
        if (label) label.textContent = track.shortTitle;
        if (tip) tip.innerHTML = tipMarkup(track);
        wrap.hidden = false;
      }
      function paintStage(animate = false, { autoScore = false, fromUser = false } = {}) {
        const active = slots.find(s => s.offset === selectedOffset) || slots[0];
        if (!active) return;
        const {film, frame, dateLabel, dateISO, offset, scoreFilm} = active;
        const credit = frame.credit ? ` data-photo-credit="${esc(frame.credit)}"` : '';
        const sizes = '(max-width: 760px) 96vw, (max-width: 960px) 88vw, 52vw';
        const attrs = frame.variants ? asset.attributes({sizes:{[frame.path]:[frame.width,frame.height]},variants:{[frame.path]:frame.variants}},frame.path,sizes,1280) : imageAttrs(frame.path,sizes,1280);
        const headingLabel = section.querySelector('.screening-daily-label');
        const resetBtn = section.querySelector('.screening-daily-reset');
        const timeEl = section.querySelector('.screening-daily-heading time');
        const card = section.querySelector('.screening-daily-card');
        if (headingLabel) headingLabel.textContent = offset === 0 ? 'Frame of the day' : 'Archive frame';
        if (resetBtn) resetBtn.hidden = offset === 0;
        if (timeEl) { timeEl.dateTime = dateISO; timeEl.textContent = dateLabel; }
        if (card) {
          card.href = film.href;
          if (film.external) { card.target = '_blank'; card.rel = 'noopener noreferrer'; }
          else { card.removeAttribute('target'); card.removeAttribute('rel'); }
          card.setAttribute('aria-label', `Explore ${film.title} (${film.year})`);
          card.innerHTML = `<img ${attrs} width="${frame.width}" height="${frame.height}" alt=""${credit} decoding="async"><span class="screening-daily-caption"><strong>${esc(film.title)}</strong><small>${esc(film.year)}</small></span>`;
          if (animate) {
            card.classList.remove('daily-stage-swap');
            void card.offsetWidth;
            card.classList.add('daily-stage-swap');
          }
          const img = $('img', card);
          img?.addEventListener('error', () => { img.hidden = true; });
        }
        section.querySelectorAll('.daily-recent-item').forEach(btn => {
          btn.setAttribute('aria-pressed', String(Number(btn.dataset.dailyOffset) === offset));
        });
        // A curated day may borrow another film's score (e.g. a frame paired with Humming).
        const scoreSource = scoreFilm || film;
        const score = window.ArchiveAudio?.scoreFor?.(scoreSource) || data.ambienceFor?.(scoreSource) || null;
        const track = buildScoreTrack(scoreSource, score);
        const scoreSlot = section.querySelector('[data-daily-score-slot]');
        if (scoreSlot) {
          if (track) {
            const ariaTitle = `${track.title}${track.composer ? ` by ${track.composer}` : ''}${track.film ? ` from ${track.film}` : ''}`;
            scoreSlot.dataset.scoreKind = track.kind;
            scoreSlot.innerHTML = `<button type="button" class="daily-score-pill" data-archive-score data-score-kind="${esc(track.kind)}" data-score-src="${esc(track.src)}" data-score-loop-start="${esc(String(track.loopStart || 0))}" data-score-loop-end="${esc(String(track.loopEnd || 0))}" data-score-duration="${esc(String(track.duration || 0))}" data-score-track-id="${esc(String(track.trackId || ''))}" data-score-title="${esc(track.title)}" data-score-composer="${esc(track.composer)}" data-score-film="${esc(track.film)}" data-score-art="${esc(track.art)}" aria-pressed="false" aria-label="Play ${esc(ariaTitle)}"><span class="score-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="daily-score-label">${esc(track.shortTitle)}</span></button><span class="daily-score-tip" role="tooltip">${tipMarkup(track)}</span>`;
            scoreSlot.hidden = false;
          } else {
            scoreSlot.hidden = true;
            scoreSlot.replaceChildren();
          }
        }
        syncHeroScore(track);
        window.ArchiveAudio?.syncUI();
        if (autoScore) {
          if (track) {
            if (fromUser) {
              if (!window.ArchiveAudio?.isPlaying?.(track.src)) {
                window.ArchiveAudio?.start?.(track);
              }
            } else {
              window.ArchiveAudio?.autoStart?.(track);
            }
          } else {
            window.ArchiveAudio?.stop?.();
          }
        }
      }
      function draw() {
        const realNow = new Date();
        const realDayKey = data.dailyDateKey(realNow);
        // Early-release curated frames when requested ahead of Baghdad midnight while preserving the prior day in Recent frames.
        const earlyReleaseDays = {
          '2026-12-18': '2026-12-19T12:00:00+03:00',
          '2026-12-23': '2026-12-24T12:00:00+03:00'
        };
        const now = earlyReleaseDays[realDayKey]
          ? new Date(Date.parse(earlyReleaseDays[realDayKey]))
          : realNow;
        const current = data.dailyFrame(archive, now);
        if (!current || current.day === lastDay) return;
        lastDay = current.day;
        selectedOffset = 0;
        slots = [];
        for (let offset = 0; offset <= 7; offset++) {
          const d = new Date(now.getTime() - offset * 86400000);
          const item = offset === 0 ? current : data.dailyFrame(archive, d);
          if (!item) continue;
          slots.push({
            offset,
            dateLabel: fmtDate(d),
            dateISO: data.dailyDateKey(d),
            film: item.film,
            frame: item.frame,
            scoreFilm: item.scoreFilm
          });
        }
        const recentButtons = slots.map(slot => {
          const pAttrs = slot.frame.variants
            ? asset.attributes({sizes:{[slot.frame.path]:[slot.frame.width,slot.frame.height]},variants:{[slot.frame.path]:slot.frame.variants}},slot.frame.path,'120px',320)
            : imageAttrs(slot.frame.path,'120px',320);
          const label = slotHint(slot);
          return `<button type="button" class="daily-recent-item" data-daily-offset="${slot.offset}" aria-pressed="${slot.offset === 0}" title="${esc(label)}" aria-label="Show ${esc(slot.film.title)} (${esc(slot.dateLabel)})">
            <span class="daily-recent-thumb"><img ${pAttrs} width="${slot.frame.width}" height="${slot.frame.height}" alt="" loading="lazy" decoding="async"></span>
          </button>`;
        }).join('');
        const recentToggle = slots.length > 1
          ? `<button type="button" class="daily-recent-toggle" aria-expanded="false" aria-controls="daily-recent-strip"><span class="daily-recent-title">Recent frames</span><svg class="daily-recent-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.5 4.25 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
          : '';
        const recentStrip = slots.length > 1
          ? `<div class="daily-recent-strip" id="daily-recent-strip" role="group" aria-label="Choose a recent daily frame" hidden>${recentButtons}</div>`
          : '';
        section.innerHTML = `<div class="screening-daily-heading"><div class="screening-daily-head-left"><span class="screening-daily-label">Frame of the day</span><button type="button" class="screening-daily-reset" hidden>Back to today ↺</button></div><time></time></div>
          <a class="screening-daily-card"></a>
          <div class="daily-recent" data-daily-recent>
            <div class="daily-recent-bar">${recentToggle}<div class="daily-score-wrap" data-daily-score-slot hidden></div></div>
            ${recentStrip}
          </div>`;
        paintStage(false, { autoScore: true });
      }
      section.addEventListener('click', event => {
        const toggleBtn = event.target.closest('.daily-recent-toggle');
        if (toggleBtn) {
          const recentBox = toggleBtn.closest('.daily-recent');
          const strip = section.querySelector('.daily-recent-strip');
          if (recentBox && strip) {
            const nextOpen = strip.hidden;
            strip.hidden = !nextOpen;
            recentBox.classList.toggle('is-open', nextOpen);
            toggleBtn.setAttribute('aria-expanded', String(nextOpen));
          }
          return;
        }
        const slotBtn = event.target.closest('.daily-recent-item');
        if (slotBtn) {
          const next = Number(slotBtn.dataset.dailyOffset);
          if (Number.isInteger(next) && next !== selectedOffset) {
            selectedOffset = next;
            paintStage(true, { autoScore: true, fromUser: true });
          }
          return;
        }
        if (event.target.closest('.screening-daily-reset')) {
          if (selectedOffset !== 0) {
            selectedOffset = 0;
            paintStage(true, { autoScore: true, fromUser: true });
          }
        }
      });
      draw();
      window.addEventListener('focus', draw);
      window.addEventListener('pageshow', draw);
      // Also handle midnight in a tab left open without changing visibility.
      setInterval(() => { if (!document.hidden) draw(); }, 60000);
    } catch {
      $('.screening-daily-loading', section).textContent = 'Today’s frame is temporarily unavailable.';
    }
  }

  function initRoom({catalog, archive, models}) {
    site.displayProfile(catalog);
    const activity = $('#screening-activity');
    const status = $('#content-status');
    const nav = $('.screening-navigation');
    const quizNav = $('.screening-quiz-navigation');
    const mobileQuizPicker = $('#sr-mobile-quiz-picker'), mobileQuizMode = $('#sr-mobile-quiz-mode');
    const initialParams = new URLSearchParams(location.search);
    const modeParam = initialParams.get('mode');
    let mode = modeParam==='double'?'memory':Object.hasOwn(nameOfMode, modeParam) ? modeParam : 'frame';
    let lastQuiz = quizModes.has(mode) ? mode : 'frame';
    const initialCategory=modeParam==='double'?'pair':initialParams.get('category');
    const initialPaletteScope = initialParams.get('scope');
    const validPaletteScope = (data.paletteScopes || []).some(([k]) => k === initialPaletteScope) ? initialPaletteScope : 'all';
    ensureVisitorCookie();
    const initialSource = (data.sourceFilters || []).some(([k]) => k === initialParams.get('source')) ? initialParams.get('source') : 'all';
    const initialCollection = (data.thematicCollections || []).some(([k]) => k === initialParams.get('collection')) ? initialParams.get('collection') : 'all';
    const initialGenre = initialParams.get('genre') || 'all';
    const initialDirector = initialParams.get('director') || 'all';
    const initialFormat = (data.fragmentFormatFilters || []).some(([k]) => k === initialParams.get('format')) ? initialParams.get('format') : 'all';
    const initialCastTier = (data.castTierFilters || []).some(([k]) => k === initialParams.get('tier')) ? initialParams.get('tier') : 'all';
    const initialGap = (data.ratingGapFilters || []).some(([k]) => k === initialParams.get('gap')) ? initialParams.get('gap') : 'all';
    const initialLens = initialParams.get('lens') === 'signature' ? 'signature' : 'frame';
    const defaultFilter = () => ({source: 'all', collection: 'all', genre: 'all', director: 'all', format: 'all', castTier: 'all', ratingGap: 'all', visualLens: 'frame'});
    const modeFilters = Object.fromEntries(
      ['frame','fragments','palette','cast','badly','review','higher','memory','signature','winner'].map(m => [m, defaultFilter()])
    );
    if (modeFilters[mode]) {
      Object.assign(modeFilters[mode], {
        source: initialSource,
        collection: initialCollection,
        genre: initialGenre,
        director: initialDirector,
        format: initialFormat,
        castTier: initialCastTier,
        ratingGap: initialGap,
        visualLens: initialLens
      });
    }
    let customizeOpen = false;
    function getModeFilter(forMode = mode) {
      return modeFilters[forMode] || defaultFilter();
    }
    function setModeFilter(forMode, patch) {
      if (!modeFilters[forMode]) modeFilters[forMode] = defaultFilter();
      Object.assign(modeFilters[forMode], patch);
    }
    const coreQuizModes = new Set(['frame', 'memory', 'signature', 'winner']);
    const difficultyQuizModes = new Set([...coreQuizModes, 'badly', 'review']);
    function scopeLabelFor(forMode, scopeVal) {
      if (!scopeVal || scopeVal === 'all') return '';
      if (forMode === 'palette' || forMode === 'fragments') {
        const list = forMode === 'fragments' ? (data.fragmentScopes || data.paletteScopes) : data.paletteScopes;
        return (list || []).find(([k]) => k === scopeVal)?.[1] || scopeVal;
      }
      return catalog.editions.find(ed => ed.id === scopeVal)?.period || scopeVal;
    }
    function hasCustomFilter(forMode = mode) {
      const f = getModeFilter(forMode);
      const scopeVal = settings[forMode]?.scope || 'all';
      const customDifficulty = refinedQuestions && difficultyQuizModes.has(forMode) && difficulty !== 'challenge';
      return scopeVal !== 'all' || customDifficulty || f.source !== 'all' || f.collection !== 'all' || f.genre !== 'all' || f.director !== 'all' || f.format !== 'all' || f.castTier !== 'all' || f.ratingGap !== 'all' || (forMode === 'frame' && f.visualLens !== 'frame');
    }
    function filterSummaryText(forMode = mode) {
      const f = getModeFilter(forMode);
      const parts = [];
      const scopeVal = settings[forMode]?.scope || 'all';
      if (scopeVal !== 'all') parts.push(scopeLabelFor(forMode, scopeVal));
      if (refinedQuestions && difficultyQuizModes.has(forMode) && difficulty !== 'challenge') parts.push('Classic');
      if (forMode === 'frame' && f.visualLens === 'signature') parts.push('Visual Signature');
      if (f.source !== 'all') parts.push((data.sourceFilters || []).find(([k]) => k === f.source)?.[1] || f.source);
      if (f.collection !== 'all') parts.push((data.thematicCollections || []).find(([k]) => k === f.collection)?.[1] || f.collection);
      if (f.genre !== 'all') parts.push(f.genre);
      if (f.director !== 'all') parts.push(f.director);
      if (forMode === 'fragments' && f.format !== 'all') parts.push((data.fragmentFormatFilters || []).find(([k]) => k === f.format)?.[1] || f.format);
      if (forMode === 'cast' && f.castTier !== 'all') parts.push((data.castTierFilters || []).find(([k]) => k === f.castTier)?.[1] || f.castTier);
      if (forMode === 'higher' && f.ratingGap !== 'all') parts.push((data.ratingGapFilters || []).find(([k]) => k === f.ratingGap)?.[1] || f.ratingGap);
      return parts.slice(0, 2).join(' · ');
    }
    const settings = {
      frame:{scope:'all', category:'all'},
      fragments:{scope:validPaletteScope, category:'all'},
      palette:{scope:validPaletteScope, category:'all'},
      cast:{scope:'all', category:'all'},
      badly:{scope:'all', category:'all'},
      review:{scope:'all', category:'all'},
      higher:{scope:'all', category:'all'},
      memory:{scope:'all',category:data.memoryTypes.includes(initialCategory)?initialCategory:'all'},
      signature:{scope:'all',category:'all'},
      winner:{scope:'all',category:'all'},
      night:{scope:'all', category:'all'}
    };
    let paletteStarted = mode === 'palette' && initialParams.get('play') === '1';
    let fragmentsStarted = mode === 'fragments' && initialParams.get('play') === '1' && initialParams.get('guide') !== '1';
    let nightStarted = mode === 'night' && initialParams.get('play') === '1';
    const allNightModes = (data.cinemaNightModes || []).map(([id]) => id);
    const validThemeIds = new Set((data.themedNights || []).map(([id]) => id));
    const urlTheme = initialParams.get('theme');
    let nightConfig = {modes: [...allNightModes], rounds: 5, solo: false, finalCut: true, theme: 'all'};
    try {
      const savedNight = JSON.parse(localStorage.getItem(nightStorageKey) || 'null');
      if (Array.isArray(savedNight?.modes)) {
        const valid = savedNight.modes.filter(id => allNightModes.includes(id));
        if (valid.length) nightConfig.modes = valid;
      }
      if ([5, 8, 12].includes(savedNight?.rounds)) nightConfig.rounds = savedNight.rounds;
      if (typeof savedNight?.solo === 'boolean') nightConfig.solo = savedNight.solo;
      if (typeof savedNight?.finalCut === 'boolean') nightConfig.finalCut = savedNight.finalCut;
      if (savedNight?.theme && validThemeIds.has(savedNight.theme)) nightConfig.theme = savedNight.theme;
    } catch {}
    if (urlTheme && validThemeIds.has(urlTheme)) {
      nightConfig.theme = urlTheme;
    }
    function activeNightTheme() {
      const entry = (data.themedNights || []).find(([id]) => id === nightConfig.theme) || (data.themedNights || [])[0];
      return entry ? {id: entry[0], label: entry[1], desc: entry[2], filter: entry[3] || {source: 'all', collection: 'all'}} : {id: 'all', label: 'All Cinema', desc: '', filter: {source: 'all', collection: 'all'}};
    }
    function persistNightConfig() {
      try { localStorage.setItem(nightStorageKey, JSON.stringify(nightConfig)); } catch {}
    }
    let difficulty = refinedQuestions && initialParams.get('difficulty') !== 'classic' ? 'challenge' : 'classic';
    const defaultPlayerNames = () => Array.from({length: MAX_PLAYERS}, (_, i) => `Player ${i + 1}`);
    const clampPlayers = value => {
      const n = Number(value);
      return Number.isInteger(n) && n >= 1 && n <= MAX_PLAYERS ? n : 1;
    };
    let playerConfig = {count: 1, names: defaultPlayerNames(), passAndPlay: true};
    try {
      const savedPlayers = JSON.parse(localStorage.getItem(playersStorageKey) || 'null');
      if (savedPlayers && Number.isInteger(savedPlayers.count)) playerConfig.count = clampPlayers(savedPlayers.count);
      if (typeof savedPlayers?.passAndPlay === 'boolean') playerConfig.passAndPlay = savedPlayers.passAndPlay;
      if (Array.isArray(savedPlayers?.names)) {
        playerConfig.names = Array.from({length: MAX_PLAYERS}, (_, i) => {
          const v = String(savedPlayers.names[i] ?? '').trim().slice(0, 22);
          return v || `Player ${i + 1}`;
        });
      }
    } catch {}
    const urlPlayers = Number(initialParams.get('players'));
    if (Number.isInteger(urlPlayers) && urlPlayers >= 1 && urlPlayers <= MAX_PLAYERS) {
      playerConfig.count = urlPlayers;
      if (mode === 'night') nightConfig.solo = urlPlayers === 1;
    }
    let renameOpen = false;
    function persistPlayers() {
      try { localStorage.setItem(playersStorageKey, JSON.stringify(playerConfig)); } catch {}
    }
    function effectivePlayerCount(forMode = mode) {
      if (forMode === 'night') {
        if (nightConfig.solo) return 1;
        return Math.max(2, playerConfig.count);
      }
      return playerConfig.count;
    }
    function activePlayers(forMode = mode) {
      const count = effectivePlayerCount(forMode);
      return Array.from({length: count}, (_, i) => (playerConfig.names[i] || '').trim() || `Player ${i + 1}`);
    }
    function setPlayerCount(next) {
      const count = clampPlayers(next);
      if (mode === 'night') {
        nightConfig.solo = count === 1;
        persistNightConfig();
      }
      if (playerConfig.count === count && mode !== 'night') return;
      playerConfig.count = count;
      renameOpen = false;
      persistPlayers();
      try {
        const url = new URL(location.href);
        if (count > 1) url.searchParams.set('players', String(count));
        else url.searchParams.delete('players');
        history.replaceState(history.state, '', url);
      } catch {}
    }
    function syncPlayerNameInputs(root) {
      for (const input of $$('[data-player-name-index]', root)) {
        const idx = Number(input.dataset.playerNameIndex);
        if (idx >= 0 && idx < MAX_PLAYERS) {
          const val = input.value.trim().slice(0, 22);
          playerConfig.names[idx] = val || `Player ${idx + 1}`;
        }
      }
      persistPlayers();
    }
    const sessions = new Map(), quizHistory = Object.create(null);
    const nightDeferred = Object.create(null);
    let activeQuizKey = '';
    let dailySession=null;
    const research=window.ArchiveLabResearch?.create({archive,models,activity,data,esc,poster,imageAttrs,focusHeading,read:site.read});
    const games=window.ArchiveScreeningGames?.make({archive,activity,data,esc,poster,imageAttrs,focusHeading,research});
    function bindPlayerControls(root, onChange) {
      for (const btn of $$('[data-players-set]', root)) {
        btn.addEventListener('click', () => {
          const next = Number(btn.dataset.playersSet);
          if (!next || effectivePlayerCount(mode) === next) return;
          setPlayerCount(next);
          if (onChange) onChange();
          else renderActivity();
          focusHeading(activity);
        });
      }
      $('#sr-players', root)?.addEventListener('change', event => {
        const next = Number(event.target.value);
        if (!next || effectivePlayerCount(mode) === next) return;
        setPlayerCount(next);
        if (onChange) onChange();
        else renderActivity();
        focusHeading(activity);
      });
    }
    let socialGames = null;
    function resolvePosterSrc(film) {
      if (!film?.poster) return '';
      return asset.select(imageMedia, film.poster, 260, 1).src || film.poster;
    }
    function getSocialGames() {
      if (!socialGames && window.ArchiveSocialGames) {
        socialGames = window.ArchiveSocialGames.create({
          archive, activity, data, esc, focusHeading,
          poster,
          resolvePosterSrc,
          getPlayers: activePlayers,
          playersControlMarkup,
          bindPlayerControls,
          strongRandom,
          getHigherFilters: () => getModeFilter('higher'),
          setHigherFilters: patch => setModeFilter('higher', patch),
          onRecord: (key, best) => recordBest(key, best, best)
        });
      }
      return socialGames;
    }
    function startPaletteQuiz() {
      syncPlayerNameInputs(activity);
      paletteStarted = true;
      setPaletteIntroCover(false);
      try {
        const url = new URL(location.href);
        url.searchParams.set('mode', 'palette');
        url.searchParams.set('play', '1');
        if (playerConfig.count > 1) url.searchParams.set('players', String(playerConfig.count));
        else url.searchParams.delete('players');
        history.replaceState(history.state, '', url);
      } catch {}
      currentSession(true);
      renderQuiz();
      window.scrollTo({top: 0, behavior: 'instant'});
      focusHeading(activity);
    }
    function openPaletteIntro() {
      paletteStarted = false;
      try {
        const url = new URL(location.href);
        url.searchParams.delete('play');
        history.replaceState(history.state, '', url);
      } catch {}
      renderActivity();
      window.scrollTo({top: 0, behavior: 'instant'});
    }
    function startFragmentsQuiz() {
      syncPlayerNameInputs(activity);
      fragmentsStarted = true;
      setFragmentsIntroCover(false);
      try {
        const url = new URL(location.href);
        url.searchParams.set('mode', 'fragments');
        url.searchParams.set('play', '1');
        url.searchParams.delete('guide');
        if (playerConfig.count > 1) url.searchParams.set('players', String(playerConfig.count));
        else url.searchParams.delete('players');
        history.replaceState(history.state, '', url);
      } catch {}
      currentSession(true);
      renderQuiz();
      window.scrollTo({top: 0, behavior: 'instant'});
      focusHeading(activity);
    }
    function openFragmentsIntro() {
      fragmentsStarted = false;
      try {
        const url = new URL(location.href);
        url.searchParams.delete('play');
        history.replaceState(history.state, '', url);
      } catch {}
      renderActivity();
      window.scrollTo({top: 0, behavior: 'instant'});
    }
    function startCinemaNight() {
      syncPlayerNameInputs(activity);
      nightStarted = true;
      setNightIntroCover(false);
      const pCount = effectivePlayerCount('night');
      try {
        const url = new URL(location.href);
        url.searchParams.set('mode', 'night');
        url.searchParams.set('play', '1');
        if (pCount > 1) url.searchParams.set('players', String(pCount));
        else url.searchParams.set('players', '1');
        history.replaceState(history.state, '', url);
      } catch {}
      currentSession(true);
      renderQuiz();
      window.scrollTo({top: 0, behavior: 'instant'});
      focusHeading(activity);
    }
    function openCinemaNightSetup() {
      nightStarted = false;
      try {
        const url = new URL(location.href);
        url.searchParams.delete('play');
        history.replaceState(history.state, '', url);
      } catch {}
      renderActivity();
      window.scrollTo({top: 0, behavior: 'instant'});
      focusHeading(activity);
    }
    for (const heroStart of $$('#screening-palette-cover [data-palette-start]')) {
      heroStart.addEventListener('click', startPaletteQuiz);
    }
    for (const heroStart of $$('#screening-fragments-cover [data-fragments-hero-start]')) {
      heroStart.addEventListener('click', startFragmentsQuiz);
    }
    for (const heroStart of $$('#screening-night-cover [data-night-hero-start]')) {
      heroStart.addEventListener('click', startCinemaNight);
    }
    function getDailySession(){
      if(dailySession)return dailySession;
      const date=data.dailyDateKey();
      const questions=data.dailyQuiz(archive,date), keys=questions.map(question=>question.key);
      dailySession={
        mode:'daily',
        scoringMode:'binary',
        date,
        questions,
        index:0,
        answers:[],
        points:[],
        shown:new Set(),
        fragmentStates:questions.map(q=>q.answerKind==='fragments'?createFragmentState():null),
        complete:false
      };
      try{
        const saved=JSON.parse(localStorage.getItem(dailyStorageKey)||'null');
        if(saved?.date===date&&Array.isArray(saved.keys)&&saved.keys.length===keys.length&&saved.keys.every((key,index)=>key===keys[index])&&Array.isArray(saved.answers)){
          const answers=[];
          for(const [index,answer] of saved.answers.slice(0,questions.length).entries()){
            const validChoice=answer===null||answer==='__unsolved__'||questions[index].choices.some(choice=>choice.key===answer);
            if(!validChoice)break;
            answers.push(answer);
            if(questions[index].answerKind==='fragments'&&dailySession.fragmentStates[index]){
              const hit=answer===questions[index].correct.key;
              Object.assign(dailySession.fragmentStates[index],{
                concluded:true,solved:hit,skipped:answer===null,points:hit?1:0,revealed:3,freshStage:0
              });
            }
          }
          dailySession.answers=answers;
          dailySession.shown=new Set((Array.isArray(saved.historyShown) ? saved.historyShown : []).filter(key=>keys.includes(key)));
          dailySession.complete=Boolean(saved.complete)&&answers.length===questions.length;
          dailySession.index=Math.max(0,Math.min(Number.isInteger(saved.index)?saved.index:0,answers.length,questions.length-1));
          // Previously saved Daily Mix answers also belong to the shared bank.
          for (const q of questions.slice(0,answers.length)) recordQuestion(dailySession,q);
          if (answers.length) persistDaily(dailySession);
        }
      }catch{}
      return dailySession;
    }
    function persistDaily(session){
      try{
        const score = session.questions.filter((q, idx) => q.correct.key === session.answers[idx]).length;
        localStorage.setItem(dailyStorageKey,JSON.stringify({date:session.date,keys:session.questions.map(question=>question.key),index:session.index,answers:session.answers,complete:session.complete,score,historyShown:[...session.shown]}));
        if (session.complete) updateDailyStreak(session.date);
      }catch{}
    }
    const dailyShortLabel = {
      frame: ['Frame', 'Frame'],
      palette: ['Palette', 'Palette'],
      fragments: ['Fragments', 'Clues'],
      cast: ['Cast', 'Cast'],
      badly: ['Badly Explained', 'Plots'],
      review: ['Review', 'Review'],
      higher: ['Higher / Lower', 'Ratings'],
      memory: ['Memory', 'Memory'],
      signature: ['Signature', 'Craft'],
      winner: ['Winner', 'Winner']
    };
    function formatDailyDate(iso) {
      const ts = Date.parse(String(iso || '') + 'T00:00:00Z');
      if (!Number.isFinite(ts)) return iso || '';
      return new Intl.DateTimeFormat('en', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}).format(new Date(ts));
    }
    function dailyBanner(session){
      const st = readDailyStreak();
      const streakChip = st.current > 0 ? `<span class="sr-daily-streak-pill">${st.current}d streak</span>` : '';
      const stops = (session.questions || []).map((q, idx) => {
        const answered = idx < session.answers.length;
        const hit = answered && session.answers[idx] === q.correct.key;
        const isCurrent = !session.complete && idx === session.index;
        const stateCls = isCurrent ? ' is-current' : answered ? (hit ? ' is-hit' : ' is-miss') : '';
        const pair = dailyShortLabel[q.dailyModeId] || [q.dailyModeLabel || `Round ${idx + 1}`, `R${idx + 1}`];
        const mark = answered ? (hit ? '✓' : '×') : '';
        return `<li class="sr-daily-stop${stateCls}"${isCurrent ? ' aria-current="step"' : ''}>
          <span class="sr-daily-stop-num">0${idx + 1}</span>
          <span class="sr-daily-stop-name"><span class="sr-daily-lbl-full">${esc(pair[0])}</span><span class="sr-daily-lbl-short" aria-hidden="true">${esc(pair[1])}</span></span>
          ${mark ? `<i class="sr-daily-stop-mark" aria-hidden="true">${mark}</i>` : ''}
        </li>`;
      }).join('');
      const activeIdx = session.complete ? session.questions.length : Math.min(session.questions.length, session.index + 1);
      return `<div class="sr-daily-programme" role="region" aria-label="Daily Mix screening programme">
        <div class="sr-daily-prog-head">
          <div class="sr-daily-banner-head">
            <strong class="sr-daily-prog-title">Daily Mix</strong>
            <time class="sr-daily-prog-date" datetime="${esc(session.date)}">${esc(formatDailyDate(session.date))}</time>
            ${streakChip}
          </div>
          <span class="sr-daily-prog-count" aria-hidden="true"><b>0${activeIdx}</b><span>/0${session.questions.length}</span></span>
        </div>
        <ol class="sr-daily-rail" aria-label="Today’s five rounds">${stops}</ol>
      </div>`;
    }
    function syncQuizHistory() {
      try {
        const record = JSON.parse(localStorage.getItem(quizHistoryStorageKey) || '{}');
        if (record.version === 2 && record.counts && typeof record.counts === 'object') {
          for (const [key,count] of Object.entries(record.counts)) {
            if (Number.isSafeInteger(count) && count>0) quizHistory[key]=Math.max(quizHistory[key]||0,count);
          }
          for (const key of Object.keys(nightDeferred)) delete nightDeferred[key];
          for (const [key, count] of Object.entries(record.nightDeferred || {})) {
            if (count > 0 && count === quizHistory[key]) nightDeferred[key] = count;
          }
        }
      } catch { /* Keep the in-memory history if storage is unavailable. */ }
    }
    syncQuizHistory();
    function persistQuizHistory() {
      try { localStorage.setItem(quizHistoryStorageKey,JSON.stringify({version:2,counts:quizHistory,nightDeferred})); }
      catch { /* The current browser session still avoids repeats. */ }
    }
    function recordQuestion(session, question) {
      if (session.shown.has(question.key)) return;
      session.shown.add(question.key);
      syncQuizHistory();
      const deferredCount = nightDeferred[question.key];
      if (!deferredCount || deferredCount !== quizHistory[question.key]) {
        quizHistory[question.key]=(quizHistory[question.key]||0)+1;
      }
      // Returning to a skipped question completes the previous exposure,
      // including if it is answered in a standalone Cinema Lab game.
      delete nightDeferred[question.key];
      persistQuizHistory();
    }
    function deferNightQuestion(session, question) {
      recordQuestion(session, question);
      syncQuizHistory();
      delete nightDeferred[question.key];
      nightDeferred[question.key] = quizHistory[question.key];
      persistQuizHistory();
    }
    const matchupPairs = new Map(archive.matchups.map(pair=>[pair.id,pair]));
    let savedMatchup;
    try { savedMatchup = JSON.parse(localStorage.getItem(matchupStorageKey) || 'null'); } catch { /* in-memory play remains available */ }
    let matchupRound = data.cleanMatchupRound(archive,savedMatchup);
    let tasteCardURL='';
    let journeyId = archive.journeys.some(journey=>journey.id===initialParams.get('journey')) ? initialParams.get('journey') : '';
    const initialJourney=archive.journeys.find(item=>item.id===journeyId);
    let journeyIndex = editorialJourneys?.enabled() ? Math.max(0,initialJourney?.entries.findIndex(entry=>entry.film.slug===initialParams.get('shot')) ?? 0) : 0;
    let ballotEditionId = catalog.editions.some(item => item.id === new URLSearchParams(location.search).get('edition'))
      ? new URLSearchParams(location.search).get('edition') : catalog.featuredEdition || catalog.editions[0]?.id;
    let ballotView = 'vote', confirmClear = false, storageAvailable = true;
    let stored = {};
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (value && value.version === 1 && typeof value.editions === 'object' && value.editions) stored = value.editions;
      if (archive.ballotEditions.has(value?.lastEdition) && !new URLSearchParams(location.search).has('edition')) ballotEditionId = value.lastEdition;
    } catch { storageAvailable = false; }
    const records = Object.fromEntries([...archive.ballotEditions].map(([id, edition]) => [id, data.cleanBallot(edition, stored[id])]));

    function persistBallot() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({version:1, lastEdition:ballotEditionId, editions:records}));
        storageAvailable = true;
      } catch { storageAvailable = false; }
    }

    function persistMatchup() {
      try { localStorage.setItem(matchupStorageKey,JSON.stringify(matchupRound)); } catch { /* storage is optional */ }
    }

    function releaseTasteCard() {
      if(tasteCardURL)URL.revokeObjectURL(tasteCardURL);
      tasteCardURL='';
    }

    function switchMode(next, updateURL = true) {
      if (!Object.hasOwn(nameOfMode, next)) return;
      const hasSectionHero=()=>document.body.classList.contains('sr-journey-directory-page')||document.body.classList.contains('sr-threads-directory-page')||document.body.classList.contains('sr-palette-intro-page')||document.body.classList.contains('sr-fragments-intro-page')||document.body.classList.contains('sr-night-intro-page');
      const wasSectionHero=hasSectionHero();
      if(mode==='matchup'&&next!=='matchup') releaseTasteCard();
      if(next==='daily'&&dailySession?.date!==data.dailyDateKey())dailySession=null;
      mode = next;
      if (quizModes.has(mode)) lastQuiz = mode;
      document.body.classList.toggle('sr-in-quiz-mode', quizModes.has(mode));
      for (const link of $$('[data-screening-mode]', nav)) {
        const grp = link.dataset.screeningGroup;
        const activeLink = (grp === 'play' || grp === 'quizzes') ? quizModes.has(mode)
          : grp === 'social' ? socialModes.has(mode)
          : (grp === 'discover' || grp === 'research') ? (researchModes.has(mode) || mode === 'journeys')
          : link.dataset.screeningMode === mode;
        if (activeLink) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
      if (quizNav) {
        quizNav.hidden = true;
      }
      if (mobileQuizPicker) {
        mobileQuizPicker.hidden = true;
      }
      if (matchMedia('(max-width: 680px), (max-width: 932px) and (pointer: coarse) and (max-height: 500px)').matches) {
        requestAnimationFrame(() => {
          for (const strip of [nav].filter(Boolean)) {
            if (strip.hidden || strip.scrollWidth <= strip.clientWidth) continue;
            const active = strip.querySelector('[aria-current="page"]');
            if (!active) continue;
            const a=active.getBoundingClientRect(), b=strip.getBoundingClientRect();
            if (a.left < b.left || a.right > b.right) {
              const offset=strip.scrollLeft, activeLeft=a.left-b.left+offset;
              const minStart=Math.max(0,activeLeft+a.width-b.width);
              const maxStart=strip.scrollWidth-strip.clientWidth;
              // Start on a complete tab instead of leaving a clipped label at the left.
              const anchors=[...strip.querySelectorAll('[data-screening-mode]')].map(link=>link.getBoundingClientRect().left-b.left+offset);
              const start=anchors.find(x=>x>=minStart-.5&&x<=Math.min(activeLeft,maxStart)+.5);
              strip.scrollLeft=start??Math.min(activeLeft,maxStart);
            }
          }
        });
      }
      activity.setAttribute('aria-label', nameOfMode[mode]);
      if (updateURL) {
        try {
          const url = new URL(location.href);
          url.searchParams.set('mode',mode);
          if(mode==='memory'&&settings.memory.category!=='all')url.searchParams.set('category',settings.memory.category);
          else url.searchParams.delete('category');
          if((mode==='palette'||mode==='fragments')&&settings[mode].scope!=='all')url.searchParams.set('scope',settings[mode].scope);
          else url.searchParams.delete('scope');
          if((mode==='palette'&&paletteStarted)||(mode==='fragments'&&fragmentsStarted)||(mode==='night'&&nightStarted))url.searchParams.set('play','1');
          else url.searchParams.delete('play');
          url.searchParams.delete('guide');
          if (mode !== 'ballot') {url.searchParams.delete('edition');url.searchParams.delete('award');}
          if (!researchModes.has(mode)) for(const key of ['film','frame','with','with-frame','lens','credit','person','role'])url.searchParams.delete(key);
          if(mode!=='threads')for(const key of ['person','role','credit'])url.searchParams.delete(key);
          if (mode === 'journeys' && journeyId) url.searchParams.set('journey',journeyId);
          else url.searchParams.delete('journey');
          if (editorialJourneys?.enabled()) {
            const entry=archive.journeys.find(item=>item.id===journeyId)?.entries[journeyIndex];
            if(mode==='journeys'&&entry)url.searchParams.set('shot',entry.film.slug);else url.searchParams.delete('shot');
          }
          history.replaceState(history.state, '', url);
        } catch { /* The in-page switch also works from a restricted file URL. */ }
      }
      renderActivity();
      if(updateURL&&wasSectionHero!==hasSectionHero())window.scrollTo({top:0,behavior:'instant'});
    }

    function handleNav(event) {
      const link = event.target.closest('[data-screening-mode]');
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (['play', 'quizzes', 'social', 'discover'].includes(link.dataset.screeningGroup)) return;
      event.preventDefault();
      const next = link.dataset.screeningGroup==='research'&&researchModes.has(mode)?mode:link.dataset.screeningMode;
      if (mode !== next) switchMode(next);
    }
    nav?.addEventListener('click',handleNav);
    quizNav?.addEventListener('click',handleNav);
    mobileQuizMode?.addEventListener('change',()=>{if(quizModes.has(mobileQuizMode.value)&&mode!==mobileQuizMode.value)switchMode(mobileQuizMode.value);});

    function createFragmentState() {
      return {revealed: 1, guesses: [], assistUsed: false, concluded: false, solved: false, skipped: false, points: 0, pickedChoice: null, lastMiss: '', freshStage: 0};
    }

    function createFinalCutState(playerCount) {
      return {
        enabled: true,
        active: false,
        completed: false,
        phase: 'intro',
        challengeIndex: 0,
        playerCursor: 0,
        challenges: [],
        scoresBefore: Array(playerCount).fill(0),
        scores: Array(playerCount).fill(0),
        wagers: [Array(playerCount).fill(null), Array(playerCount).fill(null)],
        answers: [Array(playerCount).fill(null), Array(playerCount).fill(null)],
        deltas: [Array(playerCount).fill(0), Array(playerCount).fill(0)],
        selectedWager: 0,
        selectedAnswer: null,
        tiebreaker: {
          active: false,
          round: 0,
          contenders: [],
          cursor: 0,
          question: null,
          answers: {},
          winnerIndex: null,
          history: []
        }
      };
    }

    function currentSession(fresh = false) {
      if(mode==='daily')return getDailySession();
      const options = settings[mode] || {scope: 'all', category: 'all'};
      const mf = getModeFilter(mode);
      const filterSig = `${mf.source}|${mf.collection}|${mf.genre}|${mf.director}|${mf.format}|${mf.castTier}|${mf.ratingGap}|${mf.visualLens}`;
      const playerCount = effectivePlayerCount(mode);
      const nightTheme = activeNightTheme();
      const nightSig = mode === 'night' ? `${nightConfig.modes.join(',')}/r${nightConfig.rounds}/fc${nightConfig.finalCut ? 1 : 0}/th${nightTheme.id}` : '';
      const key = `${mode}/${options.scope}/${options.category}/${difficulty}/${filterSig}/p${playerCount}${nightSig ? '/' + nightSig : ''}`;
      if (activeQuizKey!==key) {
        sessions.clear();
        activeQuizKey=key;
      }
      if (!sessions.has(key) || fresh) {
        syncQuizHistory();
        if (mode === 'fragments') {
          const fragOpts = {scope: options.scope, source: mf.source, collection: mf.collection, genre: mf.genre, director: mf.director, format: mf.format};
          const poolSize = data.quizPool(archive, 'fragments', fragOpts).length;
          const perPlayer = poolSize ? Math.min(5, Math.max(1, Math.floor(poolSize / playerCount))) : 0;
          const questions = perPlayer
            ? data.drawFragmentsQuestions(archive, {...fragOpts, playerCount, perPlayer, random: strongRandom, history: quizHistory, allowCycleRollover: true})
            : [];
          sessions.set(key, {
            mode: 'fragments',
            scoringMode: 'points',
            questions,
            index: 0,
            answers: [],
            points: [],
            fragmentStates: questions.map(() => createFragmentState()),
            shown: new Set(),
            excludedKeys: new Set(questions.map(q => q.key)),
            players: activePlayers('fragments'),
            perPlayer,
            poolSize,
            handoffPending: false,
            complete: false
          });
        } else if (mode === 'night') {
          const perPlayer = nightConfig.rounds || 5;
          const questions = data.drawCinemaNightQuestions(archive, {
            modes: nightConfig.modes,
            playerCount,
            perPlayer,
            source: nightTheme.filter.source || 'all',
            collection: nightTheme.filter.collection || 'all',
            random: strongRandom,
            history: quizHistory,
            deferred: nightDeferred
          });
          const actualPerPlayer = playerCount ? Math.floor(questions.length / playerCount) : 0;
          const players = activePlayers('night');
          sessions.set(key, {
            mode: 'night',
            scoringMode: 'points',
            nightModes: [...nightConfig.modes],
            nightTheme,
            questions,
            index: 0,
            answers: [],
            points: [],
            fragmentStates: questions.map(q => q.answerKind === 'fragments' ? createFragmentState() : null),
            finalCut: nightConfig.finalCut ? createFinalCutState(players.length) : {enabled: false, active: false, completed: false},
            shown: new Set(),
            excludedKeys: new Set(questions.map(q => q.key)),
            players,
            perPlayer: actualPerPlayer,
            poolSize: questions.length,
            handoffPending: false,
            complete: false
          });
        } else {
          const drawOpts = {...options, ...mf, difficulty};
          const poolSize = data.quizPool(archive, mode, drawOpts).length;
          const perPlayer = poolSize ? Math.min(5, Math.max(1, Math.floor(poolSize / playerCount))) : 0;
          const totalLength = perPlayer * playerCount;
          const questions = totalLength
            ? data.drawQuizQuestions(archive, mode, {...drawOpts, length: totalLength, random: strongRandom, history: quizHistory, allowCycleRollover: true})
            : [];
          sessions.set(key, {
            mode,
            scoringMode: 'binary',
            questions,
            index: 0,
            answers: [],
            points: [],
            shown: new Set(),
            excludedKeys: new Set(questions.map(q => q.key)),
            players: activePlayers(mode),
            perPlayer,
            poolSize,
            handoffPending: false,
            complete: false
          });
        }
      }
      return sessions.get(key);
    }

    function turnInfo(session, idx = session.index) {
      const players = session.players?.length > 1 ? session.players : null;
      if (!players) {
        return {multi: false, playerIndex: 0, playerName: 'Player 1', playerRound: idx + 1, totalForPlayer: session.questions.length, nextPlayerName: ''};
      }
      const count = players.length;
      const playerIndex = idx % count;
      return {
        multi: true,
        playerIndex,
        playerName: players[playerIndex],
        playerRound: Math.floor(idx / count) + 1,
        totalForPlayer: session.perPlayer || Math.ceil(session.questions.length / count),
        nextPlayerName: idx + 1 < session.questions.length ? players[(idx + 1) % count] : ''
      };
    }

    function versusScoresMarkup(session) {
      const players = session.players || [];
      const activeIdx = session.complete ? -1 : session.index % players.length;
      const pointsMode = session.scoringMode === 'points';
      return players.map((name, pIdx) => {
        let score = 0, answered = 0;
        for (let i = 0; i < session.answers.length; i++) {
          if (i % players.length !== pIdx) continue;
          answered++;
          score += earnedPointsAt(session, i);
        }
        const isActive = pIdx === activeIdx;
        const readout = pointsMode ? `${score} pts` : `${score}/${answered}`;
        return `<span class="sr-versus-chip${isActive ? ' is-active' : ''}"${isActive ? ' aria-current="step"' : ''}><i class="sr-versus-chip-order" aria-hidden="true">P${pIdx + 1}</i><b dir="auto">${esc(name)}</b><span class="sr-versus-chip-score">${esc(readout)}</span></span>`;
      }).join('');
    }

    function versusBanner(session) {
      if (mode === 'daily' || !session.players || session.players.length < 2) return '';
      const turn = turnInfo(session);
      const currentQ = session.questions[session.index];
      const roundTag = currentQ?.nightModeLabel ? ` · ${currentQ.nightModeLabel}` : '';
      return `<div class="sr-versus-wrap">
        <div class="sr-versus-bar" role="status" aria-live="polite">
          <div class="sr-versus-spotlight">
            <span class="sr-versus-badge"><span class="sr-versus-dot" aria-hidden="true"></span>Your turn</span>
            <div class="sr-versus-turn-copy">
              <strong class="sr-versus-active-name"><bdi>${esc(turn.playerName)}</bdi></strong>
              <small>Round ${turn.playerRound} of ${turn.totalForPlayer}${esc(roundTag)}</small>
            </div>
          </div>
          <div class="sr-versus-right">
            <div class="sr-versus-scores" data-versus-scores>${versusScoresMarkup(session)}</div>
            <div class="sr-versus-tools">
              <button type="button" class="sr-text-action sr-versus-rename-btn" data-versus-rename aria-expanded="${renameOpen}">${renameOpen ? 'Close' : 'Names'}</button>
            </div>
          </div>
        </div>
        ${renameOpen ? `<div class="sr-versus-rename-row" role="group" aria-label="Edit player names">
          ${session.players.map((name, idx) => `<label class="sr-player-input-field"><span>Player ${idx + 1}</span><input type="text" dir="auto" maxlength="22" data-player-name-index="${idx}" value="${esc(name)}" placeholder="Player ${idx + 1}"></label>`).join('')}
          <button type="button" class="sr-secondary sr-versus-save-names" data-versus-save-names>Save names</button>
        </div>` : ''}
      </div>`;
    }

    const select = (label, id, items, chosen, className = '') => `<label class="sr-field${className ? ` ${esc(className)}` : ''}" for="${id}"><span>${esc(label)}</span><span class="sr-select-wrap"><select class="sr-select" id="${id}" aria-label="${esc(label)}">${items.map(([key, text]) => `<option value="${esc(key)}"${key === chosen ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select></span></label>`;

    function playersControlMarkup(variant = 'toolbar', forMode = mode) {
      const c = effectivePlayerCount(forMode);
      const moreOpts = [3, 4, 5, 6, 7, 8];
      if (variant === 'intro') {
        return `<div class="sr-segment sr-palette-player-pills" role="group" aria-label="Number of players">
          <button type="button" data-palette-players-pill="1" aria-pressed="${c === 1}">Solo</button>
          <button type="button" data-palette-players-pill="2" aria-pressed="${c === 2}">2 Players</button>
          <span class="sr-players-more-wrap sr-players-more-intro${c >= 3 ? ' is-active' : ''}">
            <select class="sr-players-more" data-palette-players-select aria-label="Choose 3 to 8 players">
              <option value="" disabled${c < 3 ? ' selected' : ''} hidden>3–8 Players</option>
              ${moreOpts.map(n => `<option value="${n}"${c === n ? ' selected' : ''}>${n} Players</option>`).join('')}
            </select>
          </span>
        </div>`;
      }
      return `<div class="sr-players-ctrl" role="group" aria-label="Number of players">
        <button type="button" class="sr-players-opt" data-players-set="1" aria-pressed="${c === 1}">Solo</button>
        <button type="button" class="sr-players-opt" data-players-set="2" aria-pressed="${c === 2}">2P</button>
        <span class="sr-players-more-wrap${c >= 3 ? ' is-active' : ''}">
          <select class="sr-players-more" id="sr-players" aria-label="Choose 3 to 8 players">
            <option value="" disabled${c < 3 ? ' selected' : ''} hidden>3–8</option>
            ${moreOpts.map(n => `<option value="${n}"${c === n ? ' selected' : ''}>${n}P</option>`).join('')}
          </select>
        </span>
      </div>`;
    }

    const customizableModes = new Set(['frame','fragments','palette','cast','badly','review','higher','memory','signature','winner']);
    const filterIconSvg = '<svg class="sr-filter-icon-svg" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/><circle cx="6" cy="4" r="1.5" fill="currentColor" stroke="none"/><circle cx="10.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>';

    function customizeButtonMarkup() {
      if (!customizableModes.has(mode)) return '';
      const hasFilter = hasCustomFilter(mode);
      const active = customizeOpen || hasFilter;
      const summary = filterSummaryText(mode);
      return `<button type="button" class="sr-customize-toggle sr-filter-icon-btn${active ? ' is-active' : ''}" data-quiz-customize aria-expanded="${customizeOpen}" aria-label="Filter questions" title="Filter questions">${filterIconSvg}${summary ? `<span class="sr-filter-summary">${esc(summary)}</span>` : '<span class="sr-filter-label">Filters</span>'}${hasFilter ? '<i class="sr-filter-active-dot" aria-hidden="true"></i>' : ''}</button>`;
    }

    function customizeDrawerMarkup() {
      if (!customizeOpen || !customizableModes.has(mode) || !data.gameFilterOptions) return '';
      const options = settings[mode] || {scope: 'all', category: 'all'};
      const mf = getModeFilter(mode);
      const meta = data.gameFilterOptions(archive, mode, {...options, ...mf, difficulty});
      const rows = [];
      if (mode === 'palette' || mode === 'fragments') {
        const scopes = (mode === 'fragments' ? data.fragmentScopes : data.paletteScopes) || [['all','All cinema'],['archive','In the archive'],['2020s','2020s'],['2010s','2010s'],['classics','Classics'],['animation','Animation']];
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Scope</span><div class="sr-customize-pills">
          ${scopes.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-scope="${esc(k)}" aria-pressed="${options.scope === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      } else if (coreQuizModes.has(mode)) {
        const decades = [['all','All decades'], ...catalog.editions.map(ed => [ed.id, ed.period])];
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Decade</span><div class="sr-customize-pills">
          ${decades.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-scope="${esc(k)}" aria-pressed="${options.scope === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      }
      if (refinedQuestions && difficultyQuizModes.has(mode)) {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Difficulty</span><div class="sr-customize-pills">
          <button type="button" class="sr-filter-chip" data-mf-difficulty="challenge" aria-pressed="${difficulty === 'challenge'}">Challenge</button>
          <button type="button" class="sr-filter-chip" data-mf-difficulty="classic" aria-pressed="${difficulty === 'classic'}">Classic</button>
        </div></div>`);
      }
      if (mode === 'frame') {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Focus</span><div class="sr-customize-pills">
          <button type="button" class="sr-filter-chip" data-mf-lens="frame" aria-pressed="${mf.visualLens !== 'signature'}">Guess the Frame</button>
          <button type="button" class="sr-filter-chip" data-mf-lens="signature" aria-pressed="${mf.visualLens === 'signature'}">Visual Signature</button>
        </div></div>`);
      }
      if (mode === 'fragments' && data.fragmentFormatFilters?.length) {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Clue Style</span><div class="sr-customize-pills">
          ${data.fragmentFormatFilters.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-format="${esc(k)}" aria-pressed="${mf.format === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      }
      if (mode === 'cast' && data.castTierFilters?.length) {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Cast Tier</span><div class="sr-customize-pills">
          ${data.castTierFilters.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-tier="${esc(k)}" aria-pressed="${mf.castTier === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      }
      if (mode === 'higher' && data.ratingGapFilters?.length) {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Difficulty</span><div class="sr-customize-pills">
          ${data.ratingGapFilters.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-gap="${esc(k)}" aria-pressed="${mf.ratingGap === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      }
      if (meta.sources?.length) {
        rows.push(`<div class="sr-customize-row"><span class="sr-customize-label">Library</span><div class="sr-customize-pills">
          ${meta.sources.map(([k, lbl]) => `<button type="button" class="sr-filter-chip" data-mf-source="${esc(k)}" aria-pressed="${mf.source === k}">${esc(lbl)}</button>`).join('')}
        </div></div>`);
      }
      const selectFields = [];
      if (meta.collections?.length) {
        selectFields.push(`<div class="sr-customize-select-item"><span class="sr-customize-label">Collection</span>${select('Collection', 'sr-mf-collection', meta.collections, mf.collection)}</div>`);
      }
      if (meta.genres?.length) {
        selectFields.push(`<div class="sr-customize-select-item"><span class="sr-customize-label">Genre</span>${select('Genre', 'sr-mf-genre', meta.genres, mf.genre)}</div>`);
      }
      if (meta.directors?.length) {
        selectFields.push(`<div class="sr-customize-select-item"><span class="sr-customize-label">Director</span>${select('Director', 'sr-mf-director', meta.directors, mf.director)}</div>`);
      }
      if (selectFields.length) {
        rows.push(`<div class="sr-customize-selects">${selectFields.join('')}</div>`);
      }
      if (!rows.length) return '';
      const unit = mode === 'higher' ? (meta.eligibleCount === 1 ? 'pair' : 'pairs') : (meta.eligibleCount === 1 ? 'question' : 'questions');
      return `<div class="sr-customize-drawer" role="region" aria-label="Customize ${esc(nameOfMode[mode] || 'quiz')}">
        <div class="sr-customize-grid">${rows.join('')}</div>
        <div class="sr-customize-foot">
          <span class="sr-customize-count">${meta.eligibleCount} eligible ${unit}</span>
          ${hasCustomFilter(mode) ? '<button type="button" class="sr-text-action" data-mf-reset>Reset filters</button>' : ''}
        </div>
      </div>`;
    }

    function paletteFilters() {
      return `<div class="sr-quiz-filters sr-palette-filters"><button type="button" class="sr-text-action sr-palette-guide-btn" data-palette-intro>Guide</button><span class="sr-filter-sep" aria-hidden="true"></span>${customizeButtonMarkup()}<span class="sr-filter-sep" aria-hidden="true"></span>${playersControlMarkup('toolbar', 'palette')}</div>`;
    }

    function fragmentsFilters() {
      return `<div class="sr-quiz-filters sr-fragments-filters"><button type="button" class="sr-text-action sr-palette-guide-btn" data-fragments-guide>Guide</button><span class="sr-filter-sep" aria-hidden="true"></span>${customizeButtonMarkup()}<span class="sr-filter-sep" aria-hidden="true"></span>${playersControlMarkup('toolbar', 'fragments')}</div>`;
    }

    function nightFilters() {
      const activeCount = nightConfig.modes.length;
      const theme = activeNightTheme();
      const themeTag = theme.id !== 'all' ? `${theme.label} · ` : '';
      const fcTag = nightConfig.finalCut ? ' · Final Cut' : '';
      return `<div class="sr-quiz-filters sr-night-filters"><button type="button" class="sr-text-action sr-palette-guide-btn" data-night-setup>Setup</button><span class="sr-filter-sep" aria-hidden="true"></span><span class="sr-night-pool-tag">${esc(themeTag)}${activeCount} ${activeCount === 1 ? 'challenge' : 'challenges'}${fcTag}</span><span class="sr-filter-sep" aria-hidden="true"></span>${playersControlMarkup('toolbar', 'night')}</div>`;
    }

    function quizFilters() {
      if (mode === 'palette') return paletteFilters();
      if (mode === 'fragments') return fragmentsFilters();
      if (mode === 'night') return nightFilters();
      return `<div class="sr-quiz-filters">${customizeButtonMarkup()}<span class="sr-filter-sep" aria-hidden="true"></span>${playersControlMarkup('toolbar', mode)}</div>`;
    }

    function quizToolbar() {
      if(mode==='daily')return dailyBanner(getDailySession());
      const options = settings[mode] || {scope: 'all', category: 'all'};
      const categories = [['all','All'], ['dialogue','Dialogue'], ['music','Music'], ['scenes','Scenes'], ['details','Details'], ['pair','Double Feature']];
      return `<div class="sr-toolbar${mode === 'memory' ? ' sr-memory-tools' : ''}">${mode === 'memory' ? `<div class="sr-memory-tabs" role="group" aria-label="Cinema memory categories">${categories.map(([key, name]) => `<button type="button" data-memory-category="${key}" aria-pressed="${options.category === key}">${name}</button>`).join('')}</div>` : ''}${quizFilters()}</div>`;
    }

    function progress(session) {
      if (session?.finalCut?.active) {
        const fc = session.finalCut;
        const label = fc.tiebreaker?.active
          ? 'The Final Cut · Sudden-Death Tiebreaker'
          : fc.phase === 'intro'
            ? 'The Final Cut · Finale'
            : `The Final Cut · Challenge ${fc.challengeIndex + 1} of ${fc.challenges.length}`;
        const badgeText = fc.tiebreaker?.active
          ? 'TIEBREAKER'
          : fc.phase === 'intro'
            ? 'FINALE'
            : `FINAL ${fc.challengeIndex + 1}/${fc.challenges.length}`;
        return `<span class="sr-progress sr-progress-final-cut" role="img" aria-label="${esc(label)}"><span class="sr-progress-fc-dot" aria-hidden="true"></span><span class="sr-progress-count" aria-hidden="true"><b>${badgeText}</b></span></span>`;
      }
      const turn = turnInfo(session);
      const total = turn.totalForPlayer;
      const current = turn.playerRound - 1;
      const label = turn.multi ? `${turn.playerName}: round ${turn.playerRound} of ${total}` : `Question ${session.index + 1} of ${session.questions.length}`;
      return `<span class="sr-progress" role="img" aria-label="${esc(label)}"><span class="sr-progress-track" aria-hidden="true">${Array.from({length: total}, (_, index) => `<span class="sr-progress-dot${index < current ? ' is-done' : index === current ? ' is-current' : ''}"></span>`).join('')}</span><span class="sr-progress-count" aria-hidden="true"><b>${turn.playerRound}</b><span>/${total}</span></span></span>`;
    }

    function quizTopbar(session) {
      if (mode === 'daily') {
        return dailyBanner(session);
      }
      const options = settings[mode] || {scope: 'all', category: 'all'};
      const categories = [['all','All'], ['dialogue','Dialogue'], ['music','Music'], ['scenes','Scenes'], ['details','Details'], ['pair','Double Feature']];
      const memoryRow = mode === 'memory'
        ? `<div class="sr-memory-tabs" role="group" aria-label="Cinema memory categories">${categories.map(([key, name]) => `<button type="button" data-memory-category="${key}" aria-pressed="${options.category === key}">${name}</button>`).join('')}</div>`
        : '';
      return `<div class="sr-quiz-topbar-wrap">${memoryRow}<div class="sr-quiz-topbar" role="region" aria-label="Quiz session controls">${quizFilters()}${session?.questions?.length && !session.complete ? progress(session) : ''}</div>${customizeDrawerMarkup()}</div>`;
    }

    function paletteStageMarkup(question) {
      const entry = question.paletteEntry;
      return `<div class="sr-palette-stage">
        <div class="sr-palette-meta-bar">
          <span class="sr-palette-eyebrow">Full-film colour timeline</span>
          <span class="sr-palette-readout" data-palette-readout><i class="sr-palette-dot" data-palette-dot hidden></i><span data-palette-readout-text>Opening → Finale</span></span>
        </div>
        <div class="sr-palette-barcode-wrap" data-palette-scrub role="img" aria-label="Full-length chronological colour timeline of the film from opening shot to final frame">
          <canvas class="sr-palette-canvas" data-stripes="${esc(entry.stripes)}" width="960" height="360"></canvas>
          <span class="sr-palette-cursor" data-palette-cursor hidden aria-hidden="true"></span>
        </div>
        <div class="sr-palette-axis" aria-hidden="true">
          <span>Opening</span><span>Act I</span><span>Midpoint</span><span>Act III</span><span>Finale</span>
        </div>
        <div class="sr-palette-swatches" role="group" aria-label="Dominant colours across the film">
          ${entry.swatches.map(hex => `<span class="sr-palette-swatch" style="--swatch:${esc(hex)}" title="${esc(hex)}"></span>`).join('')}
        </div>
      </div>`;
    }

    function bindPaletteStage(root, question) {
      const mainCanvas = $('.sr-palette-canvas', root);
      if (!mainCanvas) return;
      paintPaletteCanvas(mainCanvas, question.paletteEntry.stripes, true);
      const wrap = $('[data-palette-scrub]', root);
      const cursor = $('[data-palette-cursor]', root);
      const dot = $('[data-palette-dot]', root);
      const text = $('[data-palette-readout-text]', root);
      const slices = decodePaletteSlices(question.paletteEntry.stripes);
      if (!wrap || !slices.length) return;
      const actLabel = ratio => ratio < 0.14 ? 'Opening' : ratio < 0.38 ? 'Act I' : ratio < 0.62 ? 'Midpoint' : ratio < 0.86 ? 'Act III' : 'Finale';
      const updateAt = clientX => {
        const rect = wrap.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const idx = Math.min(slices.length - 1, Math.floor(ratio * slices.length));
        const hex = slices[idx][3];
        if (cursor) { cursor.hidden = false; cursor.style.left = `${(ratio * 100).toFixed(2)}%`; }
        if (dot) { dot.hidden = false; dot.style.background = hex; }
        if (text) text.textContent = `${actLabel(ratio)} · ${Math.round(ratio * 100)}%`;
      };
      const reset = () => {
        if (cursor) cursor.hidden = true;
        if (dot) dot.hidden = true;
        if (text) text.textContent = 'Opening → Finale';
      };
      wrap.addEventListener('pointermove', event => updateAt(event.clientX));
      wrap.addEventListener('pointerdown', event => updateAt(event.clientX));
      wrap.addEventListener('pointerleave', reset);
      wrap.addEventListener('pointercancel', reset);
    }

    function renderPaletteIntro() {
      const scopes = data.paletteScopes || [['all','All cinema'],['archive','In the archive'],['2020s','2020s'],['2010s','2010s'],['classics','Classics'],['animation','Animation']];
      const activeScope = settings.palette.scope;
      const poolSize = data.quizPool(archive, 'palette', {scope: activeScope}).length;
      const specimen = archive.paletteById?.get('2020-2026/poor-things-2023') || archive.palettes?.[0];
      const specimenCards = [
        archive.paletteById?.get('2010-2019/la-la-land'),
        archive.paletteById?.get('cinema/the-favourite-2018'),
        specimen
      ].filter(Boolean);
      const ctaLabel = playerConfig.count > 1 ? `Start ${playerConfig.count}-player match` : 'Start quiz';
      const heroStartBtn = $('#screening-palette-cover [data-palette-start]');
      if (heroStartBtn) heroStartBtn.textContent = ctaLabel;

      activity.innerHTML = `<section class="sr-cp-shell" id="sr-palette-bench" aria-labelledby="sr-palette-specimen-title">
        <div class="sr-cp-bar">
          <div class="sr-cp-bar-row">
            <div class="sr-cp-scope-pills" role="group" aria-label="Choose a film collection">
              ${scopes.map(([key, label]) => `<button type="button" class="sr-filter-chip" data-palette-scope-pill="${esc(key)}" aria-pressed="${activeScope === key}">${esc(label)}</button>`).join('')}
            </div>
            <div class="sr-cp-bar-right">
              <span class="sr-cp-pool-meta"><b>${poolSize}</b> films · 5 rounds</span>
              ${playersControlMarkup('toolbar', 'palette')}
              <button type="button" class="sr-primary sr-cp-start-btn" data-palette-start>${esc(ctaLabel)}</button>
            </div>
          </div>
          ${playerConfig.count > 1 ? `<div class="sr-cn-roster sr-cp-roster" data-count="${playerConfig.count}" role="group" aria-label="Player names">
            ${Array.from({length: playerConfig.count}, (_, idx) => `<label class="sr-cn-player-field"><span aria-hidden="true">0${idx + 1}</span><input type="text" dir="auto" maxlength="22" data-player-name-index="${idx}" value="${esc(playerConfig.names[idx])}" placeholder="Player ${idx + 1}" aria-label="Player ${idx + 1} name"></label>`).join('')}
          </div>` : ''}
        </div>

        ${specimen ? `<div class="sr-cp-lightbox">
          <div class="sr-cp-lightbox-head">
            <div>
              <p class="screening-kicker">Specimen · Chromatic arc</p>
              <h2 id="sr-palette-specimen-title" tabindex="-1">Read the light.</h2>
            </div>
            <span class="sr-cp-specimen-tag">Poor Things <span>· 2023</span> · Scrub timeline</span>
          </div>
          <div class="sr-question-grid sr-palette-grid sr-palette-specimen-grid">
            <div class="sr-palette-specimen-stage-col">
              ${paletteStageMarkup({paletteEntry: specimen})}
              <ol class="sr-palette-beats" aria-label="Scenes across the colour timeline">
                <li><small>01 · Opening</small><span>Monochrome laboratory</span></li>
                <li><small>02 · Act I</small><span>Sunlit Lisbon</span></li>
                <li><small>03 · Midpoint</small><span>Nocturnal sea voyage</span></li>
                <li><small>04 · Finale</small><span>Emerald conservatory</span></li>
              </ol>
            </div>
            <div class="sr-palette-specimen-cards-col">
              <p class="sr-scene-clue sr-palette-clue"><small>Featuring Emma Stone</small><span>Shared artist · 3 films</span></p>
              <div class="sr-answer-list sr-palette-cards is-specimen" aria-label="Example connected film cards">
                ${specimenCards.map((item, idx) => {
                  const isMatch = item.id === specimen.id;
                  return `<div class="sr-answer sr-palette-card${isMatch ? ' is-correct' : ''} is-static">
                    <span class="sr-palette-card-art">${paletteCardPoster(item.film)}<span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span></span>
                    <span class="sr-palette-card-copy">
                      <strong class="sr-palette-choice-title">${esc(item.film.title)}</strong>
                      <small class="sr-palette-choice-year">${esc(item.film.year)}</small>
                    </span>
                    <canvas class="sr-palette-mini-canvas" data-specimen-mini="${esc(item.stripes)}" width="240" height="10" aria-hidden="true"></canvas>
                    <span class="sr-answer-state">${isMatch ? 'Match' : ''}</span>
                  </div>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>` : ''}
        <p class="sr-palette-credit-note">Colour timelines adapted from <a href="https://www.colorofcinema.com/" target="_blank" rel="noopener noreferrer">Color of Cinema</a> and <a href="https://thecolorsofmotion.com/" target="_blank" rel="noopener noreferrer">The Colors of Motion</a>.</p>
      </section>`;

      if (specimen) bindPaletteStage(activity, {paletteEntry: specimen});
      for (const mini of $$('[data-specimen-mini]', activity)) {
        paintPaletteCanvas(mini, mini.dataset.specimenMini, false);
      }
      for (const input of $$('[data-player-name-index]', activity)) {
        input.addEventListener('input', () => {
          const idx = Number(input.dataset.playerNameIndex);
          if (idx >= 0 && idx < MAX_PLAYERS) {
            playerConfig.names[idx] = input.value.slice(0, 22);
            persistPlayers();
          }
        });
      }
      for (const pill of $$('[data-palette-scope-pill]', activity)) {
        pill.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = pill.dataset.paletteScopePill;
          if (!next || settings.palette.scope === next) return;
          settings.palette.scope = next;
          try {
            const url = new URL(location.href);
            if (next === 'all') url.searchParams.delete('scope');
            else url.searchParams.set('scope', next);
            history.replaceState(history.state, '', url);
          } catch {}
          renderPaletteIntro();
          $(`[data-palette-scope-pill="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      for (const btn of $$('[data-players-set]', activity)) {
        btn.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = Number(btn.dataset.playersSet);
          if (playerConfig.count === next) return;
          setPlayerCount(next);
          renderPaletteIntro();
          $(`[data-players-set="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('#sr-players', activity)?.addEventListener('change', event => {
        syncPlayerNameInputs(activity);
        const next = Number(event.target.value);
        if (!next || playerConfig.count === next) return;
        setPlayerCount(next);
        renderPaletteIntro();
        $('#sr-players', activity)?.focus({preventScroll: true});
      });
      for (const startBtn of $$('[data-palette-start]', activity)) {
        startBtn.addEventListener('click', startPaletteQuiz);
      }
    }

    function clueMarkup(question) {
      if (mode === 'frame') return still(question.frame);
      if (question.answerKind === 'palette') return paletteStageMarkup(question);
      if(question.answerKind==='pair')return `<div class="sr-pair-clue"><p class="screening-kicker">Double Feature · Two films, one thread</p><div class="sr-pair-clue-grid">${question.films.map(film=>`<figure>${film.frames[0]?namedFrame({film,frame:film.frames[0]},'',false,'(max-width: 680px) 46vw, 42vw'):poster(film)}<figcaption><strong>${esc(film.title)}</strong><small>${esc(film.year)}</small></figcaption></figure>`).join('')}</div></div>`;
      if (question.frame) return still(question.frame);
      return `<div class="sr-memory-prompt" data-quote="${Boolean(question.quote)}"><span class="sr-memory-label">${esc(question.marker)}</span><p class="sr-memory-clue">${esc(question.clue)}</p>${question.subclue ? `<p class="sr-memory-subclue">${esc(question.subclue)}</p>` : ''}</div>`;
    }

    function bindQuizToolbar() {
      $('[data-palette-intro]', activity)?.addEventListener('click', openPaletteIntro);
      $('[data-fragments-guide]', activity)?.addEventListener('click', openFragmentsIntro);
      $('[data-night-setup]', activity)?.addEventListener('click', openCinemaNightSetup);
      $('[data-quiz-customize]', activity)?.addEventListener('click', () => {
        customizeOpen = !customizeOpen;
        renderQuiz();
        $('[data-quiz-customize]', activity)?.focus({preventScroll: true});
      });
      const applyFilterPatch = patch => {
        setModeFilter(mode, patch);
        currentSession(true);
        renderQuiz();
      };
      for (const b of $$('[data-mf-scope]', activity)) b.addEventListener('click', () => {
        const next = b.dataset.mfScope;
        if (!next || !settings[mode] || settings[mode].scope === next) return;
        settings[mode].scope = next;
        try {
          const url = new URL(location.href);
          if (mode === 'palette' || mode === 'fragments') {
            if (next === 'all') url.searchParams.delete('scope');
            else url.searchParams.set('scope', next);
            history.replaceState(history.state, '', url);
          }
        } catch {}
        currentSession(true);
        renderQuiz();
      });
      for (const b of $$('[data-mf-difficulty]', activity)) b.addEventListener('click', () => {
        const level = b.dataset.mfDifficulty;
        if (!['classic', 'challenge'].includes(level) || difficulty === level) return;
        difficulty = level;
        try {
          const url = new URL(location.href);
          url.searchParams.set('difficulty', difficulty);
          history.replaceState(history.state, '', url);
        } catch {}
        currentSession(true);
        renderQuiz();
      });
      for (const b of $$('[data-mf-source]', activity)) b.addEventListener('click', () => applyFilterPatch({source: b.dataset.mfSource}));
      for (const b of $$('[data-mf-format]', activity)) b.addEventListener('click', () => applyFilterPatch({format: b.dataset.mfFormat}));
      for (const b of $$('[data-mf-tier]', activity)) b.addEventListener('click', () => applyFilterPatch({castTier: b.dataset.mfTier}));
      for (const b of $$('[data-mf-gap]', activity)) b.addEventListener('click', () => applyFilterPatch({ratingGap: b.dataset.mfGap}));
      for (const b of $$('[data-mf-lens]', activity)) b.addEventListener('click', () => applyFilterPatch({visualLens: b.dataset.mfLens}));
      $('#sr-mf-collection', activity)?.addEventListener('change', e => applyFilterPatch({collection: e.target.value}));
      $('#sr-mf-genre', activity)?.addEventListener('change', e => applyFilterPatch({genre: e.target.value}));
      $('#sr-mf-director', activity)?.addEventListener('change', e => applyFilterPatch({director: e.target.value}));
      for (const r of $$('[data-mf-reset]', activity)) r.addEventListener('click', () => {
        if (settings[mode]) settings[mode].scope = 'all';
        if (refinedQuestions && difficultyQuizModes.has(mode)) difficulty = 'challenge';
        applyFilterPatch(defaultFilter());
      });
      for (const btn of $$('[data-players-set]', activity)) {
        btn.addEventListener('click', () => {
          const next = Number(btn.dataset.playersSet);
          if (effectivePlayerCount(mode) === next) return;
          setPlayerCount(next);
          if (mode === 'higher' && next === 1) socialGames?.resetHigherRun?.();
          renderActivity();
          $(`[data-players-set="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('#sr-players', activity)?.addEventListener('change', event => {
        const next = Number(event.target.value);
        if (!next) return;
        setPlayerCount(next);
        if (mode === 'higher' && next === 1) socialGames?.resetHigherRun?.();
        renderActivity();
        $('#sr-players', activity)?.focus({preventScroll:true});
      });
      $('[data-versus-rename]', activity)?.addEventListener('click', () => {
        renameOpen = !renameOpen;
        renderQuiz();
        $(renameOpen ? '[data-player-name-index="0"]' : '[data-versus-rename]', activity)?.focus({preventScroll: true});
      });
      const saveNames = () => {
        syncPlayerNameInputs(activity);
        const session = currentSession();
        if (session.players) session.players = activePlayers(mode);
        renameOpen = false;
        renderQuiz();
      };
      $('[data-versus-save-names]', activity)?.addEventListener('click', saveNames);
      for (const input of $$('.sr-versus-rename-row [data-player-name-index]', activity)) {
        input.addEventListener('keydown', event => {
          if (event.key === 'Enter') { event.preventDefault(); saveNames(); }
        });
      }
      for (const button of $$('[data-memory-category]', activity)) button.addEventListener('click', () => {
        const key = button.dataset.memoryCategory;
        if (settings[mode].category === key) return;
        settings[mode].category = key;
        if(key==='pair')settings[mode].scope='all';
        try{const url=new URL(location.href);url.searchParams.set('mode','memory');if(key==='all')url.searchParams.delete('category');else url.searchParams.set('category',key);history.replaceState(history.state,'',url);}catch{}
        renderQuiz();
        $(`[data-memory-category="${key}"]`, activity)?.focus({preventScroll:true});
      });
    }

    function nextButtonLabel(session) {
      if (session.index === session.questions.length - 1) {
        if (mode === 'night' && session.finalCut?.enabled && !session.finalCut.completed) return 'Enter The Final Cut';
        return session.players?.length > 1 ? 'See standings' : 'See results';
      }
      const turn = turnInfo(session);
      return turn.multi ? `Next · ${turn.nextPlayerName}` : 'Next';
    }

    function canSwapQuestion(session) {
      if (mode === 'daily' || mode === 'night') return true;
      return !session.poolSize || !session.excludedKeys || session.excludedKeys.size < session.poolSize;
    }

    const swapIcon = '<svg class="sr-swap-icon" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5A5.5 5.5 0 0 1 12 3.8l1.5 1.4M13.5 2.5v2.7h-2.7M13.5 9.5A5.5 5.5 0 0 1 4 12.2l-1.5-1.4M2.5 13.5v-2.7h2.7"/></svg>';
    const lockIcon = '<svg class="sr-fragment-lock-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';

    function fragmentClueMarkup(clue) {
      if (clue.type === 'sticker') {
        const svgInner = archive.fragmentStickers?.[clue.value] || archive.fragmentPictograms?.[clue.value] || '';
        return `<span class="sr-fragment-sticker" role="img" aria-label="${esc(clue.label || 'Visual fragment')}"><svg viewBox="0 0 64 64" width="76" height="76" aria-hidden="true">${svgInner}</svg></span>`;
      }
      if (clue.type === 'pictogram') {
        const svgInner = archive.fragmentPictograms?.[clue.value] || archive.fragmentStickers?.[clue.value] || '';
        return `<span class="sr-fragment-pictogram" role="img" aria-label="${esc(clue.label || 'Visual fragment')}"><svg viewBox="0 0 48 48" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgInner}</svg></span>`;
      }
      if (clue.type === 'emoji') {
        return `<span class="sr-fragment-emoji" role="img" aria-label="${esc(clue.label || clue.value)}">${esc(clue.value)}</span>`;
      }
      if (clue.type === 'symbol') {
        return `<span class="sr-fragment-symbol" role="img" aria-label="${esc(clue.label || clue.value)}">${esc(clue.value)}</span>`;
      }
      return `<span class="sr-fragment-word">${esc(clue.value)}</span>`;
    }

    function fragmentInlineTag(clue) {
      if (clue.type === 'sticker') {
        const svgInner = archive.fragmentStickers?.[clue.value] || archive.fragmentPictograms?.[clue.value] || '';
        return `<span class="sr-fragment-mini-sticker" aria-hidden="true"><svg viewBox="0 0 64 64" width="22" height="22">${svgInner}</svg></span><span>${esc(clue.label || 'Object')}</span>`;
      }
      if (clue.type === 'pictogram') {
        const svgInner = archive.fragmentPictograms?.[clue.value] || archive.fragmentStickers?.[clue.value] || '';
        return `<span class="sr-fragment-mini-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${svgInner}</svg></span><span>${esc(clue.label || 'Object')}</span>`;
      }
      if (clue.type === 'emoji') {
        return `<span class="sr-fragment-mini-emoji" aria-hidden="true">${esc(clue.value)}</span><span>${esc(clue.label || clue.value)}</span>`;
      }
      if (clue.type === 'symbol') {
        return `<span class="sr-fragment-mini-sym" aria-hidden="true">${esc(clue.value)}</span><span>${esc(clue.label || clue.value)}</span>`;
      }
      return `<strong>${esc(clue.value)}</strong>`;
    }

    function renderFragmentsGuide() {
      const scopes = data.fragmentScopes || data.paletteScopes || [['all','All cinema'],['archive','In the archive'],['2020s','2020s'],['2010s','2010s'],['classics','Classics'],['animation','Animation']];
      const activeScope = settings.fragments.scope;
      const poolSize = data.quizPool(archive, 'fragments', {scope: activeScope}).length;
      const specimen = archive.fragmentById?.get('2010-2019/phantom-thread') || archive.fragments?.[0];
      const pCount = effectivePlayerCount('fragments');
      const ctaLabel = pCount > 1 ? `Start ${pCount}-player match` : 'Play Fragments';
      const heroStartBtn = $('#screening-fragments-cover [data-fragments-hero-start]');
      if (heroStartBtn) heroStartBtn.textContent = ctaLabel;

      activity.innerHTML = `<section class="sr-frag-intro-shell" id="sr-fragments-dossier" aria-labelledby="sr-fragments-specimen-heading">
        ${specimen ? `<div class="sr-frag-dossier">
          <div class="sr-frag-dossier-head">
            <div>
              <p class="screening-kicker">Specimen · Progressive reveal</p>
              <h2 id="sr-fragments-specimen-heading" tabindex="-1">Three clues. One film.</h2>
            </div>
            <ol class="sr-frag-score-ribbon" aria-label="Progressive scoring">
              <li><b>4</b><span>Clue I</span></li>
              <li><b>3</b><span>Clue II</span></li>
              <li><b>2</b><span>Clue III</span></li>
              <li><b>1</b><span>Choices</span></li>
            </ol>
          </div>
          <div class="sr-fragments-grid is-specimen">
            ${specimen.clues.map((clue, idx) => `<div class="sr-fragment-card is-revealed" data-clue-type="${esc(clue.type)}">
              <div class="sr-fragment-card-head"><span>0${idx + 1}</span><small>${4 - idx} pts</small></div>
              <div class="sr-fragment-card-body">${fragmentClueMarkup(clue)}</div>
              <p class="sr-fragment-specimen-note">${esc(specimen.explanations[idx] || '')}</p>
            </div>`).join('')}
          </div>
          <div class="sr-frag-specimen-proof">
            ${poster(specimen.film, 'sr-frag-proof-poster')}
            <div class="sr-frag-proof-copy">
              <span class="sr-frag-proof-label">Specimen film</span>
              <strong>${esc(specimen.film.title)} <span>· ${esc(specimen.film.year)}</span></strong>
              ${specimen.director ? `<small>Dir. ${esc(specimen.director)}</small>` : ''}
            </div>
            <span class="sr-frag-proof-rule">Wrong guess unlocks next fragment</span>
          </div>
        </div>` : ''}

        <div class="sr-cp-bar sr-frag-bar">
          <div class="sr-cp-bar-row">
            <div class="sr-cp-scope-pills" role="group" aria-label="Choose a film collection">
              ${scopes.map(([key, label]) => `<button type="button" class="sr-filter-chip" data-fragments-scope-pill="${esc(key)}" aria-pressed="${activeScope === key}">${esc(label)}</button>`).join('')}
            </div>
            <div class="sr-cp-bar-right">
              <span class="sr-cp-pool-meta"><b>${poolSize}</b> films · 5 rounds</span>
              ${playersControlMarkup('toolbar', 'fragments')}
              <button type="button" class="sr-primary sr-cp-start-btn" data-fragments-play>${esc(ctaLabel)}</button>
            </div>
          </div>
          ${pCount > 1 ? `<div class="sr-cn-roster sr-cp-roster" data-count="${pCount}" role="group" aria-label="Player names">
            ${Array.from({length: pCount}, (_, idx) => `<label class="sr-cn-player-field"><span aria-hidden="true">0${idx + 1}</span><input type="text" dir="auto" maxlength="22" data-player-name-index="${idx}" value="${esc(playerConfig.names[idx])}" placeholder="Player ${idx + 1}" aria-label="Player ${idx + 1} name"></label>`).join('')}
          </div>` : ''}
        </div>
      </section>`;

      for (const input of $$('[data-player-name-index]', activity)) {
        input.addEventListener('input', () => {
          const idx = Number(input.dataset.playerNameIndex);
          if (idx >= 0 && idx < MAX_PLAYERS) {
            playerConfig.names[idx] = input.value.slice(0, 22);
            persistPlayers();
          }
        });
      }
      for (const pill of $$('[data-fragments-scope-pill]', activity)) {
        pill.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = pill.dataset.fragmentsScopePill;
          if (!next || settings.fragments.scope === next) return;
          settings.fragments.scope = next;
          try {
            const url = new URL(location.href);
            if (next === 'all') url.searchParams.delete('scope');
            else url.searchParams.set('scope', next);
            history.replaceState(history.state, '', url);
          } catch {}
          renderFragmentsGuide();
          $(`[data-fragments-scope-pill="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      for (const btn of $$('[data-players-set]', activity)) {
        btn.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = Number(btn.dataset.playersSet);
          if (playerConfig.count === next) return;
          setPlayerCount(next);
          renderFragmentsGuide();
          $(`[data-players-set="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('#sr-players', activity)?.addEventListener('change', event => {
        syncPlayerNameInputs(activity);
        const next = Number(event.target.value);
        if (!next || playerConfig.count === next) return;
        setPlayerCount(next);
        renderFragmentsGuide();
        $('#sr-players', activity)?.focus({preventScroll: true});
      });
      $('[data-fragments-play]', activity)?.addEventListener('click', startFragmentsQuiz);
    }

    function renderNightIntro() {
      const nightModes = data.cinemaNightModes || [];
      const pCount = effectivePlayerCount('night');
      const theme = activeNightTheme();
      syncQuizHistory();
      const capInfo = data.cinemaNightMaxRounds
        ? data.cinemaNightMaxRounds(archive, {modes: nightConfig.modes, playerCount: pCount, source: theme.filter.source || 'all', collection: theme.filter.collection || 'all', history: quizHistory, deferred: nightDeferred})
        : {maxRounds: 12, totalEligible: 99};
      const effectiveRounds = Math.min(nightConfig.rounds, capInfo.maxRounds);
      const totalRounds = effectiveRounds * pCount;
      const maxPerPlayer = effectiveRounds * 4;
      const roundPresets = [
        [5, 'Quick'],
        [8, 'Classic'],
        [12, 'Extended']
      ];
      const paceLabel = roundPresets.find(([r]) => r === nightConfig.rounds)?.[1] || 'Classic';
      const themeList = data.themedNights || [];
      const activeNames = Array.from({length: pCount}, (_, idx) => (playerConfig.names[idx] || '').trim() || `Player ${idx + 1}`);
      const ctaLabel = pCount > 1 ? `Start ${pCount}-player Cinema Night` : 'Start solo Cinema Night';
      const heroStartBtn = $('#screening-night-cover [data-night-hero-start]');
      if (heroStartBtn) {
        heroStartBtn.textContent = pCount > 1 ? `Start ${pCount}-player Night` : 'Start Cinema Night';
        heroStartBtn.disabled = capInfo.maxRounds === 0;
      }

      activity.innerHTML = `<section class="sr-cn-shell" id="sr-night-builder" aria-labelledby="sr-cn-heading">
        <div class="sr-cn-main">
          <div class="sr-cn-essentials">
            <div class="sr-cn-block">
              <div class="sr-cn-block-head">
                <h2 id="sr-cn-heading" tabindex="-1">The room.</h2>
              </div>
              ${playersControlMarkup('intro', 'night')}
              ${pCount > 1 ? `<div class="sr-cn-roster" data-count="${pCount}" role="group" aria-label="Player names">
                ${Array.from({length: pCount}, (_, idx) => `<label class="sr-cn-player-field"><span aria-hidden="true">0${idx + 1}</span><input type="text" dir="auto" maxlength="22" data-player-name-index="${idx}" value="${esc(playerConfig.names[idx])}" placeholder="Player ${idx + 1}" aria-label="Player ${idx + 1} name"></label>`).join('')}
              </div>` : ''}
            </div>

            <div class="sr-cn-block">
              <div class="sr-cn-block-head">
                <h3>Length.</h3>
                <span class="sr-cn-unit">${pCount > 1 ? 'Rounds / player' : 'Rounds'}</span>
              </div>
              <div class="sr-cn-length-grid" role="group" aria-label="Rounds per player">
                ${roundPresets.map(([r, label]) => {
                  const unsupported = capInfo.maxRounds > 0 && r > capInfo.maxRounds;
                  return `<button type="button" class="sr-cn-length-tile" data-night-rounds="${r}" aria-pressed="${nightConfig.rounds === r}"${unsupported ? ` title="Supports up to ${capInfo.maxRounds} rounds for this selection"` : ''}><b>${r}</b><span>${esc(label)}</span></button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="sr-cn-programme">
            <div class="sr-cn-block-head">
              <h3>The programme.</h3>
              <div class="sr-cn-prog-meta">
                <span class="sr-cn-prog-count">${nightConfig.modes.length} / ${nightModes.length}</span>
                ${nightConfig.modes.length < nightModes.length ? '<button type="button" class="sr-text-action sr-cn-all-btn" data-night-select-all>All</button>' : ''}
              </div>
            </div>
            <div class="sr-cn-bill-grid" role="group" aria-label="Select Cinema Lab challenges to include">
              ${nightModes.map(([id, label]) => {
                const enabled = nightConfig.modes.includes(id);
                const artSrc = window.ArchiveScreeningArtwork?.src(`${id}-cover`, 640) || '';
                return `<button type="button" class="sr-cn-bill-card${enabled ? ' is-enabled' : ''}" data-night-toggle="${esc(id)}" aria-pressed="${enabled}">
                  <span class="sr-cn-bill-art">
                    ${artSrc ? `<img src="${esc(artSrc)}" alt="" width="320" height="200" loading="eager" decoding="async">` : ''}
                    <i class="sr-cn-bill-mark" aria-hidden="true">${enabled ? '✓' : '+'}</i>
                  </span>
                  <span class="sr-cn-bill-title">${esc(label)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          ${themeList.length > 1 ? `<div class="sr-cn-secondary">
            <span class="sr-cn-secondary-label">Focus</span>
            <div class="sr-night-theme-pills" role="group" aria-label="Cinema Night theme">
              ${themeList.map(([id, label]) => `<button type="button" class="sr-filter-chip" data-night-theme="${esc(id)}" aria-pressed="${nightConfig.theme === id}">${esc(label)}</button>`).join('')}
            </div>
          </div>` : ''}
        </div>

        <aside class="sr-cn-ticket" aria-label="Evening screening summary">
          <div class="sr-cn-ticket-head">
            <span class="sr-cn-ticket-eyebrow">Tonight’s screening</span>
            <strong class="sr-cn-ticket-title">${pCount > 1 ? `${pCount} Players · ${esc(paceLabel)}` : `Solo · ${esc(paceLabel)}`}</strong>
            ${theme.id !== 'all' ? `<span class="sr-cn-ticket-theme">${esc(theme.label)}</span>` : ''}
          </div>

          ${pCount > 1 ? `<div class="sr-cn-ticket-roster" data-cn-ticket-roster>${activeNames.map(n => `<span><bdi>${esc(n)}</bdi></span>`).join('')}</div>` : ''}

          <div class="sr-cn-ticket-metrics">
            <div><b>${effectiveRounds}</b><span>${pCount > 1 ? 'Each' : 'Rounds'}</span></div>
            <div><b>${nightConfig.modes.length}</b><span>Game types</span></div>
            <div><b>${pCount > 1 ? totalRounds : maxPerPlayer}</b><span>${pCount > 1 ? 'Total rounds' : 'Max pts'}</span></div>
          </div>

          <div class="sr-cn-finalcut${nightConfig.finalCut ? ' is-enabled' : ''}">
            <div class="sr-cn-finalcut-row">
              <div class="sr-cn-finalcut-title">
                <strong>The Final Cut</strong>
                <span class="sr-cn-finalcut-state">${nightConfig.finalCut ? '+2 wager rounds' : 'Off'}</span>
              </div>
              <div class="sr-segment sr-cn-finalcut-switch" role="group" aria-label="Include The Final Cut finale">
                <button type="button" data-night-finalcut="on" aria-pressed="${Boolean(nightConfig.finalCut)}">On</button>
                <button type="button" data-night-finalcut="off" aria-pressed="${!nightConfig.finalCut}">Off</button>
              </div>
            </div>
            <details class="sr-cn-finalcut-details">
              <summary>How it works</summary>
              <p>Two shared finale challenges where each player secretly wagers up to 50% of their score — a comeback chance without erasing earlier rounds.</p>
            </details>
          </div>

          <div class="sr-cn-ticket-cta">
            <button type="button" class="sr-primary sr-cn-start-btn" data-night-start${capInfo.maxRounds === 0 ? ' disabled' : ''}>${esc(ctaLabel)}</button>
            ${capInfo.maxRounds === 0 ? `<p class="sr-cn-cap-note">${capInfo.remaining} ${capInfo.remaining === 1 ? 'question remains' : 'questions remain'} in this cycle. Choose more game types, a wider focus or fewer players to continue.</p>` : capInfo.maxRounds < nightConfig.rounds ? `<p class="sr-cn-cap-note">${capInfo.maxRounds} fresh rounds available for this selection.</p>` : ''}
          </div>
        </aside>
      </section>`;

      for (const input of $$('[data-player-name-index]', activity)) {
        input.addEventListener('input', () => {
          const idx = Number(input.dataset.playerNameIndex);
          if (idx >= 0 && idx < MAX_PLAYERS) {
            playerConfig.names[idx] = input.value.slice(0, 22);
            persistPlayers();
            const rosterEl = $('[data-cn-ticket-roster]', activity);
            if (rosterEl) {
              const liveNames = Array.from({length: pCount}, (_, i) => (playerConfig.names[i] || '').trim() || `Player ${i + 1}`);
              rosterEl.innerHTML = liveNames.map(n => `<span><bdi>${esc(n)}</bdi></span>`).join('');
            }
          }
        });
      }
      for (const pill of $$('[data-palette-players-pill]', activity)) {
        pill.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = Number(pill.dataset.palettePlayersPill);
          if (effectivePlayerCount('night') === next) return;
          setPlayerCount(next);
          renderNightIntro();
          $(`[data-palette-players-pill="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('[data-palette-players-select]', activity)?.addEventListener('change', event => {
        syncPlayerNameInputs(activity);
        const next = Number(event.target.value);
        if (!next || effectivePlayerCount('night') === next) return;
        setPlayerCount(next);
        renderNightIntro();
        $('[data-palette-players-select]', activity)?.focus({preventScroll: true});
      });
      for (const rBtn of $$('[data-night-rounds]', activity)) {
        rBtn.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = Number(rBtn.dataset.nightRounds);
          if (![5, 8, 12].includes(next) || nightConfig.rounds === next) return;
          nightConfig.rounds = next;
          persistNightConfig();
          renderNightIntro();
          $(`[data-night-rounds="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      for (const tBtn of $$('[data-night-theme]', activity)) {
        tBtn.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = tBtn.dataset.nightTheme;
          if (!next || nightConfig.theme === next) return;
          nightConfig.theme = next;
          persistNightConfig();
          try {
            const url = new URL(location.href);
            if (next === 'all') url.searchParams.delete('theme');
            else url.searchParams.set('theme', next);
            history.replaceState(history.state, '', url);
          } catch {}
          renderNightIntro();
          $(`[data-night-theme="${next}"]`, activity)?.focus({preventScroll: true});
        });
      }
      for (const fcBtn of $$('[data-night-finalcut]', activity)) {
        fcBtn.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const next = fcBtn.dataset.nightFinalcut === 'on';
          if (nightConfig.finalCut === next) return;
          nightConfig.finalCut = next;
          persistNightConfig();
          renderNightIntro();
          $(`[data-night-finalcut="${next ? 'on' : 'off'}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('[data-night-select-all]', activity)?.addEventListener('click', () => {
        syncPlayerNameInputs(activity);
        nightConfig.modes = [...allNightModes];
        persistNightConfig();
        renderNightIntro();
      });
      for (const card of $$('[data-night-toggle]', activity)) {
        card.addEventListener('click', () => {
          syncPlayerNameInputs(activity);
          const id = card.dataset.nightToggle;
          const has = nightConfig.modes.includes(id);
          if (has && nightConfig.modes.length <= 1) return;
          nightConfig.modes = has
            ? nightConfig.modes.filter(item => item !== id)
            : allNightModes.filter(item => item === id || nightConfig.modes.includes(item));
          persistNightConfig();
          renderNightIntro();
          $(`[data-night-toggle="${id}"]`, activity)?.focus({preventScroll: true});
        });
      }
      $('[data-night-start]', activity)?.addEventListener('click', startCinemaNight);
    }

    function concludeFragmentQuestion(session, state, {solved, skipped = false, points = 0, answerKey = null}) {
      const normalizedPts = mode === 'daily' ? (solved ? 1 : 0) : points;
      state.concluded = true;
      state.solved = Boolean(solved);
      state.skipped = Boolean(skipped);
      state.points = normalizedPts;
      state.revealed = 3;
      state.freshStage = 0;
      if (session.index >= session.answers.length) {
        session.answers.push(answerKey);
        if (!Array.isArray(session.points)) session.points = [];
        session.points[session.index] = normalizedPts;
      }
      if (mode === 'daily') persistDaily(session);
    }

    function renderFragmentsQuestion(session, question) {
      if (!session.fragmentStates) session.fragmentStates = [];
      const state = session.fragmentStates[session.index] ??= createFragmentState();
      const isDaily = mode === 'daily';
      const isNight = mode === 'night';
      const stageValue = isDaily ? (state.concluded ? (state.solved ? 1 : 0) : 1) : (state.concluded ? state.points : (state.assistUsed ? 1 : (5 - state.revealed)));
      const roman = ['I', 'II', 'III'];
      const stakeLabel = isDaily
        ? (state.concluded ? (state.solved ? 'Correct · +1' : '0') : 'Daily Mix · 1 pt')
        : state.concluded
          ? (state.points > 0 ? `+${state.points} ${state.points === 1 ? 'pt' : 'pts'}` : '0 pts')
          : `${stageValue} ${stageValue === 1 ? 'pt' : 'pts'} at stake`;

      const panelsMarkup = question.clues.map((clue, idx) => {
        const stageNum = idx + 1;
        const unlocked = state.concluded || stageNum <= state.revealed;
        const isFresh = !state.concluded && state.freshStage === stageNum;
        if (!unlocked) {
          return `<div class="sr-fragment-card is-locked" aria-label="Fragment ${roman[idx]}, locked">
            <div class="sr-fragment-card-head"><span>0${stageNum}</span><small>Fragment ${roman[idx]}</small></div>
            <div class="sr-fragment-card-body">${lockIcon}<span class="sr-fragment-locked-label">Locked</span></div>
          </div>`;
        }
        return `<div class="sr-fragment-card is-revealed${isFresh ? ' is-fresh' : ''}" data-clue-type="${esc(clue.type)}" aria-label="Fragment ${roman[idx]}">
          <div class="sr-fragment-card-head"><span>0${stageNum}</span><small>Fragment ${roman[idx]}</small></div>
          <div class="sr-fragment-card-body">${fragmentClueMarkup(clue)}</div>
        </div>`;
      }).join('');

      let interactionMarkup = '';
      if (state.concluded) {
        const entry = question.fragmentEntry;
        const film = question.film;
        const outcomeLabel = state.solved
          ? (isDaily ? 'Solved' : (state.points === 4 ? 'Solved on Fragment I' : state.points === 3 ? 'Solved on Fragment II' : state.points === 2 ? 'Solved on Fragment III' : 'Solved with choices'))
          : (state.skipped ? 'Skipped' : 'Unsolved');
        const titleHtml = esc(film.title);
        const dirText = entry?.director ? `Directed by ${entry.director}` : '';
        interactionMarkup = `<div class="sr-fragments-reveal" aria-live="polite">
          <div class="sr-fragments-reveal-main">
            ${poster(film, 'sr-fragments-reveal-poster')}
            <div class="sr-fragments-reveal-copy">
              <div class="sr-fragments-reveal-kicker">
                <span>${esc(outcomeLabel)}</span>
                <strong class="sr-fragments-points-pill${state.points > 0 ? ' is-earned' : ''}">${state.points > 0 ? `+${state.points} ${state.points === 1 ? 'pt' : 'pts'}` : '0 pts'}</strong>
              </div>
              <h3 class="sr-fragments-reveal-title">${titleHtml} <span>· ${esc(film.year)}</span></h3>
              ${dirText ? `<p class="sr-fragments-reveal-credit">${esc(dirText)}</p>` : ''}
              <ol class="sr-fragments-explanations" aria-label="How each fragment connects to the film">
                ${question.clues.map((clue, idx) => `<li>
                  <span class="sr-fragment-exp-tag"><i>0${idx + 1}</i>${fragmentInlineTag(clue)}</span>
                  <span class="sr-fragment-exp-text">${esc(question.explanations[idx] || '')}</span>
                </li>`).join('')}
              </ol>
            </div>
          </div>
          <div class="sr-quiz-actions sr-fragments-next-bar">
            <span class="sr-quiz-hint" aria-hidden="true">${session.index === session.questions.length - 1 ? (mode === 'night' && session.finalCut?.enabled && !session.finalCut.completed ? 'Enter for The Final Cut' : (session.players?.length > 1 ? 'Enter for standings' : 'Enter for results')) : 'Press Enter to continue'}</span>
            <div class="sr-quiz-action-btns">
              <button type="button" class="sr-primary" data-quiz-next>${esc(nextButtonLabel(session))}</button>
            </div>
          </div>
        </div>`;
      }
      const stakeMeter = isDaily
        ? `<span class="sr-fragments-stake${state.concluded && state.points > 0 ? ' is-won' : ''}" aria-live="polite">${esc(stakeLabel)}</span>`
        : state.concluded
          ? `<span class="sr-fragments-stake${state.points > 0 ? ' is-won' : ''}" aria-live="polite">${esc(stakeLabel)}</span>`
          : `<div class="sr-frag-stake-meter" role="status" aria-label="${esc(stakeLabel)}">${[4, 3, 2, 1].map(v => `<span class="${v === stageValue ? 'is-active' : v > stageValue ? 'is-passed' : ''}">${v}</span>`).join('')}<small>pts</small></div>`;
      const hintCopy = state.assistUsed
        ? '1–4 pick · S skip'
        : state.revealed < 3
          ? 'Enter guess · R next clue · S skip'
          : 'Enter guess · C choices · S skip';

      if (!state.concluded) {
        const missBanner = state.lastMiss
          ? `<p class="sr-fragments-status" role="status">“${esc(state.lastMiss)}” wasn’t it — Fragment ${roman[state.revealed - 1]} unlocked${isDaily ? '' : ` (${stageValue} pts)`}.</p>`
          : '';
        const inputOrChoices = state.assistUsed
          ? `<div class="sr-fragments-choices-wrap">
              <p class="sr-scene-clue sr-palette-clue"><small>Choices${isDaily ? '' : ' · 1 pt'}</small><span>Pick the film</span></p>
              <div class="sr-answer-list sr-fragments-choice-list" role="group" aria-label="Choose the matching film">
                ${question.choices.map((choice, idx) => `<button type="button" class="sr-answer" data-fragments-choice="${esc(choice.key)}"><span><i class="sr-choice-num" aria-hidden="true">${idx + 1}.</i> ${esc(choice.label)} <small class="sr-fragments-choice-yr">(${esc(choice.year)})</small></span><span class="sr-answer-state" aria-hidden="true"></span></button>`).join('')}
              </div>
            </div>`
          : `<form class="sr-fragments-form" data-fragments-form autocomplete="off">
              <div class="sr-fragments-input-row">
                <input type="text" class="sr-fragments-input" data-fragments-input placeholder="Type a film title…" aria-label="Enter film title" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="90">
                <button type="submit" class="sr-primary sr-fragments-submit">Guess${isDaily ? '' : ` <span>· ${stageValue} pts</span>`}</button>
              </div>
              <div class="sr-fragments-suggestions" data-fragments-suggestions role="listbox" aria-label="Matching titles from the film catalog" hidden></div>
            </form>`;
        interactionMarkup = `<div class="sr-fragments-controls">
          ${missBanner}
          ${inputOrChoices}
          <div class="sr-quiz-actions sr-fragments-actions">
            <span class="sr-quiz-hint" data-quiz-hint aria-hidden="true">${esc(hintCopy)}</span>
            <div class="sr-quiz-action-btns">
              ${state.revealed < 3 ? `<button type="button" class="sr-secondary sr-fragments-reveal-btn" data-fragments-reveal>Next clue${isDaily ? '' : ` <span>· ${4 - state.revealed} pts</span>`}</button>` : ''}
              ${state.revealed === 3 && !state.assistUsed ? `<button type="button" class="sr-secondary sr-fragments-choices-btn" data-fragments-choices>Show choices${isDaily ? '' : ' <span>· 1 pt</span>'}</button>` : ''}
              <button type="button" class="sr-text-action sr-skip-btn" data-fragments-skip title="Skip this film (0 points)"><span>Skip</span></button>
            </div>
          </div>
        </div>`;
      }

      activity.innerHTML = `${quizTopbar(session)}${versusBanner(session)}
        <div class="sr-fragments-stage">
          <div class="sr-quiz-heading sr-fragments-heading">
            <div>
              ${isNight ? `<p class="screening-kicker">Cinema Night · Fragments</p>` : ''}
              <h2 tabindex="-1" id="sr-question-title" class="sr-fragments-title">Fragments.</h2>
            </div>
            ${stakeMeter}
          </div>
          <div class="sr-fragments-grid" role="group" aria-label="Three progressive film fragments">${panelsMarkup}</div>
          ${interactionMarkup}
        </div>`;

      state.freshStage = 0;
      bindQuizToolbar();

      if (state.concluded) {
        const nextBtn = $('[data-quiz-next]', activity);
        nextBtn?.addEventListener('click', nextQuestion);
        nextBtn?.focus({preventScroll: true});
        return;
      }

      const input = $('[data-fragments-input]', activity);
      const suggBox = $('[data-fragments-suggestions]', activity);
      const updateSuggestions = () => {
        if (!input || !suggBox) return;
        const matches = data.searchCatalogTitles(archive, input.value, 5);
        if (!matches.length) {
          suggBox.hidden = true;
          suggBox.innerHTML = '';
          return;
        }
        suggBox.hidden = false;
        suggBox.innerHTML = matches.map(item => `<button type="button" class="sr-fragments-sugg-item" data-fragments-pick-title="${esc(item.title)}"><span>${esc(item.title)}</span><small>${esc(item.year)}</small></button>`).join('');
        for (const itemBtn of $$('[data-fragments-pick-title]', suggBox)) {
          itemBtn.addEventListener('click', () => {
            input.value = itemBtn.dataset.fragmentsPickTitle;
            suggBox.hidden = true;
            input.focus({preventScroll: true});
          });
        }
      };
      input?.addEventListener('input', updateSuggestions);

      $('[data-fragments-form]', activity)?.addEventListener('submit', event => {
        event.preventDefault();
        const raw = (input?.value || '').trim();
        if (!raw) { input?.focus({preventScroll: true}); return; }
        const check = data.matchFragmentGuess(archive, question, raw);
        if (check.matched) {
          const pts = 5 - state.revealed;
          concludeFragmentQuestion(session, state, {solved: true, points: pts, answerKey: question.correct.key});
          renderFragmentsQuestion(session, question);
        } else {
          state.guesses.push(raw);
          if (state.revealed < 3) {
            state.revealed += 1;
            state.freshStage = state.revealed;
            state.lastMiss = raw;
            renderFragmentsQuestion(session, question);
            $('[data-fragments-input]', activity)?.focus({preventScroll: true});
          } else {
            concludeFragmentQuestion(session, state, {solved: false, points: 0, answerKey: '__unsolved__'});
            renderFragmentsQuestion(session, question);
          }
        }
      });

      $('[data-fragments-reveal]', activity)?.addEventListener('click', () => {
        if (state.revealed >= 3) return;
        state.revealed += 1;
        state.freshStage = state.revealed;
        state.lastMiss = '';
        renderFragmentsQuestion(session, question);
        $('[data-fragments-input]', activity)?.focus({preventScroll: true});
      });

      $('[data-fragments-choices]', activity)?.addEventListener('click', () => {
        if (state.revealed < 3 || state.assistUsed) return;
        state.assistUsed = true;
        state.lastMiss = '';
        renderFragmentsQuestion(session, question);
        $('[data-fragments-choice]', activity)?.focus({preventScroll: true});
      });

      for (const cBtn of $$('[data-fragments-choice]', activity)) {
        cBtn.addEventListener('click', () => {
          const key = cBtn.dataset.fragmentsChoice;
          const hit = key === question.correct.key;
          state.pickedChoice = key;
          concludeFragmentQuestion(session, state, {solved: hit, points: hit ? 1 : 0, answerKey: key});
          renderFragmentsQuestion(session, question);
        });
      }

      $('[data-fragments-skip]', activity)?.addEventListener('click', () => {
        if (mode === 'night') { skipNightQuestion(); return; }
        concludeFragmentQuestion(session, state, {solved: false, skipped: true, points: 0, answerKey: null});
        renderFragmentsQuestion(session, question);
      });
    }

    function formatStars(value) {
      const n = Number(value);
      if (!Number.isFinite(n) || n <= 0) return '';
      const full = Math.floor(n);
      const half = n - full >= 0.5;
      return '★'.repeat(full) + (half ? '½' : '');
    }

    function snapshotMonthLabel(iso) {
      const ts = Date.parse(String(iso || archive.expansionCollectedAt || '2026-12-01') + 'T00:00:00Z');
      if (!Number.isFinite(ts)) return iso || '2026-12-01';
      return new Intl.DateTimeFormat('en', {month: 'short', year: 'numeric', timeZone: 'UTC'}).format(new Date(ts));
    }

    const romanIdx = ['I', 'II', 'III'];

    function posterChoiceCardMarkup(choice, idx, {choiceAttr = 'data-answer', selectedKey = null, isFc = false} = {}) {
      const picked = isFc && selectedKey === choice.key;
      return `<button type="button" class="sr-answer sr-palette-card${isFc ? ' sr-fc-choice' : ''}${picked ? ' is-selected' : ''}" ${choiceAttr}="${esc(choice.key)}"${isFc ? ` aria-pressed="${picked}"` : ''}><span class="sr-palette-card-art">${paletteCardPoster(choice.film || choice)}<span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span></span><span class="sr-palette-card-copy"><strong class="sr-palette-choice-title">${esc(choice.label)}</strong><small class="sr-palette-choice-year">${esc(choice.year)}</small></span><span class="sr-answer-state" aria-hidden="true">${picked ? 'Selected' : ''}</span></button>`;
    }

    function castStageMarkup(question) {
      return `<div class="sr-cast-panel">
        <div class="sr-palette-meta-bar">
          <span class="sr-palette-eyebrow">Ensemble</span>
          <span class="sr-cast-meta-tag">${esc(question.connection || 'Three faces · One film')}</span>
        </div>
        <div class="sr-cast-triptych" role="group" aria-label="Three actors from one film">
          ${(question.actors || []).map((actor, idx) => `<figure class="sr-cast-portrait-card">
            <div class="sr-cast-portrait-frame">
              <img src="${esc(actor.portrait)}" alt="${esc(actor.name)}" width="240" height="300" loading="eager" decoding="async">
              <span class="sr-cast-portrait-idx" aria-hidden="true">${romanIdx[idx] || idx + 1}</span>
            </div>
            <figcaption class="sr-cast-portrait-meta"><strong>${esc(actor.name)}</strong></figcaption>
          </figure>`).join('')}
        </div>
      </div>`;
    }

    function badlyStageMarkup(question) {
      return `<div class="sr-editorial-clue-panel sr-badly-panel">
        ${question.tag ? `<span class="sr-editorial-clue-tag">${esc(question.tag)}</span>` : ''}
        <p class="sr-badly-quote">“${esc(question.clue)}”</p>
      </div>`;
    }

    function reviewStageMarkup(question) {
      const stars = formatStars(question.stars);
      return `<div class="sr-editorial-clue-panel sr-review-panel">
        <div class="sr-review-head">
          ${stars ? `<span class="sr-review-stars" aria-label="${esc(question.stars)} out of 5">${stars}</span>` : ''}
          ${question.tone ? `<span class="sr-editorial-clue-tag">${esc(question.tone)}</span>` : ''}
        </div>
        <p class="sr-review-text">“${esc(question.review)}”</p>
        <span class="sr-review-sig">Editorial clue</span>
      </div>`;
    }

    function higherArenaMarkup(question, {revealed = false, answerKey = null, choiceAttr = 'data-answer', selectedKey = null} = {}) {
      const left = question.leftFilm, right = question.rightFilm;
      const hit = revealed && answerKey === question.correct.key;
      const rightClass = !revealed ? '' : (hit ? ' is-hit' : ' is-miss');
      const diff = right.rating - left.rating;
      const diffText = `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)}`;
      const snap = snapshotMonthLabel(question.collectedAt);
      const btnState = key => {
        if (choiceAttr === 'data-fc-choice') return selectedKey === key ? ' is-selected' : '';
        if (!revealed) return '';
        if (question.correct.key === key) return ' is-correct';
        if (answerKey === key && !hit) return ' is-incorrect';
        return '';
      };
      return `<div class="sr-hl-arena">
        <article class="sr-hl-card is-reference">
          <span class="sr-hl-poster">${poster(left)}</span>
          <div class="sr-hl-info">
            <h3>${esc(left.title)}</h3>
            <span class="sr-hl-meta">${esc(left.year)}${left.directors?.[0] ? ` · ${esc(left.directors[0])}` : ''}</span>
            <div class="sr-hl-rating-box">
              <span class="sr-hl-rating-value"><span class="sr-hl-star" aria-hidden="true">★</span>${left.rating.toFixed(2)}<small>/5</small></span>
              <span class="sr-hl-rating-sub">Letterboxd · ${esc(snap)}</span>
            </div>
          </div>
        </article>
        <span class="sr-hl-vs" aria-hidden="true">VS</span>
        <article class="sr-hl-card${rightClass}">
          <span class="sr-hl-poster">${poster(right)}</span>
          <div class="sr-hl-info">
            <h3>${esc(right.title)}</h3>
            <span class="sr-hl-meta">${esc(right.year)}${right.directors?.[0] ? ` · ${esc(right.directors[0])}` : ''}</span>
            ${revealed ? `<div class="sr-hl-rating-box">
              <span class="sr-hl-rating-value"><span class="sr-hl-star" aria-hidden="true">★</span>${right.rating.toFixed(2)}<small>/5</small></span>
              <span class="sr-hl-rating-sub">${esc(diffText)}</span>
            </div>` : ''}
            <div class="sr-hl-controls" role="group" aria-label="Predict Higher or Lower">
              <button type="button" class="sr-hl-btn${btnState('higher')}" ${choiceAttr}="higher"${revealed ? ' disabled' : ''}${choiceAttr === 'data-fc-choice' ? ` aria-pressed="${selectedKey === 'higher'}"` : ''}>Higher ▲<span class="sr-answer-state" aria-hidden="true"></span></button>
              <button type="button" class="sr-hl-btn${btnState('lower')}" ${choiceAttr}="lower"${revealed ? ' disabled' : ''}${choiceAttr === 'data-fc-choice' ? ` aria-pressed="${selectedKey === 'lower'}"` : ''}>Lower ▼<span class="sr-answer-state" aria-hidden="true"></span></button>
            </div>
          </div>
        </article>
      </div>`;
    }

    const finalCutCategoryInfo = {
      fragments: ['Fragments', 'Three visual fragments pointing to one film — four choices.'],
      palette: ['Color Palette', 'A full-film chronological colour timeline with three connected films.'],
      frame: ['Guess the Frame', 'Identify the film from a single curated still.'],
      cast: ['Guess the Cast', 'Three actor portraits pointing to one film.'],
      badly: ['Badly Explained', 'A great film disguised behind an absurdly simple plot summary.'],
      review: ['Guess the Review', 'Identify the film behind a sharp editorial review clue.'],
      higher: ['Higher or Lower', 'Compare two verified Letterboxd community ratings.'],
      memory: ['Cinema Memory', 'Dialogue, score, scenes, or details from the archive.'],
      signature: ['Visual Signature', 'Name the filmmaker, cinematographer, or craft behind the shot.'],
      winner: ['Guess the Winner', 'Recall which nominee took the archive’s award.']
    };

    function enterFinalCut(session) {
      const fc = session.finalCut;
      if (!fc || !fc.enabled) return false;
      const players = session.players?.length ? session.players : ['Player 1'];
      const baseStandings = computeStandings({...session, finalCut: null}).standings;
      const baseScores = players.map((_, i) => baseStandings[i]?.regularScore ?? baseStandings[i]?.score ?? 0);
      const excludeFilms = new Set(session.questions.flatMap(q => data.questionFilmKeys ? data.questionFilmKeys(q) : [q.film.key]));
      const themeFilter = session.nightTheme?.filter || activeNightTheme().filter || {};
      syncQuizHistory();
      const drawn = data.drawFinalCutQuestions(archive, {
        modes: session.nightModes || nightConfig.modes,
        excludeKeys: session.excludedKeys,
        excludeFilms,
        source: themeFilter.source || 'all',
        collection: themeFilter.collection || 'all',
        count: 2,
        random: strongRandom,
        history: quizHistory,
        deferred: nightDeferred
      });
      if (!drawn.length) return false;
      for (const q of drawn) session.excludedKeys?.add(q.key);
      fc.active = true;
      fc.completed = false;
      fc.phase = 'intro';
      fc.challengeIndex = 0;
      fc.playerCursor = 0;
      fc.challenges = drawn;
      fc.scoresBefore = [...baseScores];
      fc.scores = [...baseScores];
      fc.wagers = drawn.map(() => Array(players.length).fill(null));
      fc.answers = drawn.map(() => Array(players.length).fill(null));
      fc.deltas = drawn.map(() => Array(players.length).fill(0));
      fc.selectedWager = 0;
      fc.selectedAnswer = null;
      fc.tiebreaker = {active: false, round: 0, contenders: [], cursor: 0, question: null, answers: {}, winnerIndex: null, history: []};
      session.handoffPending = false;
      return true;
    }

    function finalCutChoiceLabel(question, key) {
      if (key === null || key === undefined) return 'Skipped';
      const found = question.choices?.find(c => c.key === key);
      return found ? found.label : 'No answer';
    }

    function finalCutQuestionStageMarkup(question, selectedKey) {
      const isPalette = question.answerKind === 'palette';
      const isFragments = question.answerKind === 'fragments';
      const isWinner = question.answerKind === 'winner';
      if (question.answerKind === 'cast' || question.answerKind === 'badly' || question.answerKind === 'review') {
        const stage = question.answerKind === 'cast'
          ? castStageMarkup(question)
          : question.answerKind === 'badly'
            ? badlyStageMarkup(question)
            : reviewStageMarkup(question);
        return `<div class="sr-fc-question-body">
          <div class="sr-question-grid sr-palette-grid sr-exp-split-grid">
            ${stage}
            <div>
              <div class="sr-answer-list sr-palette-cards sr-fc-choice-list" role="group" aria-label="Select a film">
                ${question.choices.map((choice, idx) => posterChoiceCardMarkup(choice, idx, {choiceAttr: 'data-fc-choice', selectedKey, isFc: true})).join('')}
              </div>
            </div>
          </div>
        </div>`;
      }
      if (question.answerKind === 'higher') {
        return `<div class="sr-fc-question-body">
          ${higherArenaMarkup(question, {revealed: false, choiceAttr: 'data-fc-choice', selectedKey})}
        </div>`;
      }
      if (isFragments) {
        const roman = ['I', 'II', 'III'];
        return `<div class="sr-fc-question-body sr-fc-fragments-body">
          <div class="sr-fragments-grid" role="group" aria-label="Three film fragments">
            ${question.clues.map((clue, idx) => `<div class="sr-fragment-card is-revealed" data-clue-type="${esc(clue.type)}" aria-label="Fragment ${roman[idx]}">
              <div class="sr-fragment-card-head"><span>0${idx + 1}</span><small>Fragment ${roman[idx]}</small></div>
              <div class="sr-fragment-card-body">${fragmentClueMarkup(clue)}</div>
            </div>`).join('')}
          </div>
          <div class="sr-answer-list sr-fragments-choice-list sr-fc-choice-list" role="group" aria-label="Select your answer">
            ${question.choices.map((choice, idx) => `<button type="button" class="sr-answer sr-fc-choice${selectedKey === choice.key ? ' is-selected' : ''}" data-fc-choice="${esc(choice.key)}" aria-pressed="${selectedKey === choice.key}"><span><i class="sr-choice-num" aria-hidden="true">${idx + 1}.</i> ${esc(choice.label)} <small class="sr-fragments-choice-yr">(${esc(choice.year)})</small></span><span class="sr-answer-state" aria-hidden="true">${selectedKey === choice.key ? 'Selected' : ''}</span></button>`).join('')}
          </div>
        </div>`;
      }
      if (isWinner) {
        return `<div class="sr-fc-question-body sr-winner-quiz">
          <div class="sr-winner-heading"><div><p class="screening-kicker">${esc(question.marker)} · ${esc(question.award.chapter)}</p><h3 class="sr-fc-prompt-title">${esc(question.award.name)}</h3><p>Which did the archive choose?</p></div></div>
          <div class="sr-winner-options" role="group" aria-label="Select your answer">
            ${question.choices.map(choice => {
              const candidate = choice.candidate;
              const picked = selectedKey === choice.key;
              return `<button type="button" class="sr-answer sr-winner-option sr-fc-choice${picked ? ' is-selected' : ''}" data-fc-choice="${esc(choice.key)}" aria-pressed="${picked}"><span class="sr-winner-posters${candidate.films.length > 1 ? ' is-portfolio' : ''}">${candidate.films.slice(0, 4).map(film => poster(film)).join('')}</span><span class="sr-winner-option-copy"><strong>${esc(candidate.title)}</strong>${candidate.detail ? `<small>${esc(candidate.detail)}</small>` : ''}</span><span class="sr-answer-state" aria-hidden="true">${picked ? 'Selected' : ''}</span></button>`;
            }).join('')}
          </div>
        </div>`;
      }
      const paletteThreadLabel = question.thread?.label || 'Connected trio';
      const choiceBtn = (choice, idx) => {
        const picked = selectedKey === choice.key;
        if (isPalette) {
          return `<button type="button" class="sr-answer sr-palette-card sr-fc-choice${picked ? ' is-selected' : ''}" data-fc-choice="${esc(choice.key)}" aria-pressed="${picked}"><span class="sr-palette-card-art">${paletteCardPoster(choice.film || choice)}<span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span></span><span class="sr-palette-card-copy"><strong class="sr-palette-choice-title">${esc(choice.label)}</strong><small class="sr-palette-choice-year">${esc(choice.year)}</small></span><span class="sr-answer-state" aria-hidden="true">${picked ? 'Selected' : ''}</span></button>`;
        }
        return `<button type="button" class="sr-answer sr-fc-choice${picked ? ' is-selected' : ''}" data-fc-choice="${esc(choice.key)}" aria-pressed="${picked}"><span><i class="sr-choice-num" aria-hidden="true">${idx + 1}.</i> ${esc(choice.label)}</span><span class="sr-answer-state" aria-hidden="true">${picked ? 'Selected' : ''}</span></button>`;
      };
      return `<div class="sr-fc-question-body">
        <h3 class="sr-fc-prompt-title">${esc(question.prompt)}</h3>
        <div class="sr-question-grid${isPalette ? ' sr-palette-grid' : ''}">
          ${clueMarkup(question)}
          <div>
            ${isPalette ? `<div class="sr-scene-clue sr-palette-clue"><small>${esc(paletteThreadLabel)}</small><span>Three connected films</span></div>` : question.frame && question.clue ? `<p class="sr-scene-clue"><small>${esc(question.marker)}</small><span>${esc(question.clue)}</span></p>` : ''}
            <div class="sr-answer-list${isPalette ? ' sr-palette-cards' : ''}" role="group" aria-label="Select your answer">
              ${question.choices.map(choiceBtn).join('')}
            </div>
          </div>
        </div>
      </div>`;
    }

    function finalCutAnswerSpotlightMarkup(question) {
      const film = question.film;
      const art = film?.poster ? poster(film, 'sr-fc-reveal-poster') : (question.paletteEntry ? paletteEmblem(question.paletteEntry, 'sr-fc-reveal-poster') : '');
      const titleLine = question.answerKind === 'winner'
        ? `${esc(question.correct.label)}`
        : question.answerKind === 'higher'
          ? `${esc(question.correct.label)} · ${esc(question.rightFilm.title)} ★ ${question.rightFilm.rating.toFixed(2)}`
          : `${esc(film.title)} <span>· ${esc(film.year)}</span>`;
      let metaLine = '';
      if (question.answerKind === 'fragments') {
        metaLine = question.clues.map((c, idx) => `${c.type === 'word' ? c.value : (c.label || c.value)}: ${question.explanations?.[idx] || ''}`).join(' · ');
      } else if (question.answerKind === 'palette') {
        metaLine = [question.thread?.label, question.paletteEntry?.director && `Dir. ${question.paletteEntry.director}`].filter(Boolean).join(' · ');
      } else if (question.answerKind === 'cast') {
        metaLine = `${question.actors.map(a => a.name).join(' · ')}${question.connection ? ' — ' + question.connection : ''}`;
      } else if (question.answerKind === 'badly') {
        metaLine = [film.directors?.[0] && `Dir. ${film.directors[0]}`, question.tag].filter(Boolean).join(' · ');
      } else if (question.answerKind === 'review') {
        metaLine = question.context || question.attribution;
      } else if (question.answerKind === 'higher') {
        metaLine = `vs ${question.leftFilm.title} (${question.leftFilm.year}) ★ ${question.leftFilm.rating.toFixed(2)} · Letterboxd (${snapshotMonthLabel(question.collectedAt)})`;
      } else if (question.answerKind === 'winner') {
        metaLine = `${question.award.name} · ${question.marker}`;
      } else if (question.answerKind === 'pair') {
        metaLine = question.explanation || question.correct.label;
      } else {
        metaLine = [question.marker, question.correct.label !== film.title && question.correct.label].filter(Boolean).join(' · ');
      }
      const stripHtml = question.paletteEntry?.stripes
        ? `<canvas class="sr-palette-result-strip sr-fc-reveal-strip" data-result-stripes="${esc(question.paletteEntry.stripes)}" width="480" height="14" aria-hidden="true"></canvas>`
        : '';
      return `<div class="sr-fc-answer-spotlight">
        ${art}
        <div class="sr-fc-answer-copy">
          <span class="sr-fc-answer-kicker">Correct answer · ${esc(question.nightModeLabel || question.marker)}</span>
          <h3>${titleLine}</h3>
          ${metaLine ? `<p>${esc(metaLine)}</p>` : ''}
          ${stripHtml}
        </div>
      </div>`;
    }

    function renderFinalCut(session) {
      const fc = session.finalCut;
      const players = session.players?.length ? session.players : ['Player 1'];
      const isMulti = players.length > 1;
      const cIdx = fc.challengeIndex;
      const question = fc.challenges[cIdx];
      const finaleCount = fc.challenges.length;
      const tb = fc.tiebreaker;
      const startChallenge = idx => {
        fc.challengeIndex = idx;
        fc.playerCursor = 0;
        fc.selectedAnswer = null;
        const maxW = data.finalCutMaxWager(fc.scores[0]);
        fc.selectedWager = maxW > 0 ? Math.min(1, maxW) : 0;
        fc.phase = isMulti ? 'wager-handoff' : 'wager';
        renderFinalCut(session);
        focusHeading(activity);
      };
      const launchTiebreakerRound = contenders => {
        const toFilmKeys = q => data.questionFilmKeys ? data.questionFilmKeys(q) : [q.film.key];
        const usedFilms = new Set([
          ...session.questions.flatMap(toFilmKeys),
          ...fc.challenges.flatMap(toFilmKeys),
          ...tb.history.flatMap(h => toFilmKeys(h.question))
        ]);
        const themeFilter = session.nightTheme?.filter || activeNightTheme().filter || {};
        syncQuizHistory();
        const tbQ = data.drawTiebreakerQuestion(archive, {
          modes: session.nightModes || nightConfig.modes,
          excludeKeys: session.excludedKeys,
          excludeFilms: usedFilms,
          source: themeFilter.source || 'all',
          collection: themeFilter.collection || 'all',
          random: strongRandom,
          history: quizHistory,
          deferred: nightDeferred
        });
        if (!tbQ) {
          fc.active = false;
          fc.completed = true;
          session.complete = true;
          renderQuiz();
          return;
        }
        session.excludedKeys?.add(tbQ.key);
        recordQuestion(session, tbQ);
        tb.active = true;
        tb.round += 1;
        tb.contenders = [...contenders];
        tb.cursor = 0;
        tb.question = tbQ;
        tb.answers = {};
        fc.selectedAnswer = null;
        fc.phase = 'tiebreaker-handoff';
        renderFinalCut(session);
        focusHeading(activity);
      };

      const finishFinale = () => {
        fc.active = false;
        fc.completed = true;
        session.complete = true;
        renderQuiz();
        focusHeading(activity);
      };

      let bodyHtml = '';

      if (fc.phase === 'intro') {
        const ordered = players.map((name, idx) => ({
          idx, name, score: fc.scores[idx], maxWager: data.finalCutMaxWager(fc.scores[idx])
        })).sort((a, b) => b.score - a.score || a.idx - b.idx);
        bodyHtml = `<section class="sr-fc-stage sr-fc-curtain" aria-labelledby="sr-fc-title">
          <div class="sr-fc-hero">
            <p class="sr-fc-eyebrow">Cinema Night · Optional Finale</p>
            <h2 tabindex="-1" id="sr-fc-title" class="sr-fc-display-title">The Final Cut.</h2>
            <p class="sr-fc-tagline">It’s not over until the credits roll.</p>
          </div>
          <ol class="sr-fc-rules" aria-label="The Final Cut rules">
            <li><span>01</span><strong>Category first</strong><small>See only the category before locking a secret wager.</small></li>
            <li><span>02</span><strong>Up to 50% at stake</strong><small>Wager 0 to half your score (min 1 pt if you have points). Right adds it; wrong deducts it.</small></li>
            <li><span>03</span><strong>Same frame, private answers</strong><small>Every player answers independently before simultaneous reveal. No standard points awarded.</small></li>
          </ol>
          <div class="sr-fc-standings-strip" aria-label="Scores entering The Final Cut">
            ${ordered.map((p, rank) => `<div class="sr-fc-standing-pill${rank === 0 && isMulti ? ' is-leader' : ''}">
              <span class="sr-fc-pill-name"><bdi>${esc(p.name)}</bdi></span>
              <strong class="sr-fc-pill-score">${p.score} pts</strong>
              <small class="sr-fc-pill-wager">Max wager: ${p.maxWager}</small>
            </div>`).join('')}
          </div>
          <div class="sr-fc-footer-cta">
            <button type="button" class="sr-primary sr-fc-cta-btn" data-fc-primary data-fc-action="start-c1">Begin Final Challenge 1 of ${finaleCount}</button>
            <span class="sr-quiz-hint" aria-hidden="true">Press Enter to begin</span>
          </div>
        </section>`;
      } else if (fc.phase === 'wager-handoff') {
        const pIdx = fc.playerCursor;
        const [catName, catDesc] = finalCutCategoryInfo[question.nightMode] || [question.nightModeLabel || 'Cinema Lab', 'Shared cinema challenge.'];
        bodyHtml = `<section class="sr-fc-stage sr-fc-panel" aria-labelledby="sr-fc-title">
          <div class="sr-fc-category-banner">
            <span class="sr-fc-eyebrow">The Final Cut · Challenge ${cIdx + 1} of ${finaleCount}</span>
            <strong class="sr-fc-category-name">${esc(catName)}</strong>
            <p>${esc(catDesc)}</p>
          </div>
          <div class="sr-fc-status-row" aria-label="Wager lock progress">
            ${players.map((name, i) => {
              const locked = fc.wagers[cIdx][i] !== null;
              const current = i === pIdx;
              return `<span class="sr-fc-player-badge${locked ? ' is-locked' : current ? ' is-current' : ''}"><bdi>${esc(name)}</bdi><small>${locked ? 'Locked ✓' : current ? 'Up next' : 'Waiting'}</small></span>`;
            }).join('')}
          </div>
          <div class="sr-handoff-inline sr-fc-handoff-inline">
            <div class="sr-handoff-inline-copy">
              <span class="sr-handoff-pill">Secret wager · Private</span>
              <h2 tabindex="-1" id="sr-fc-title">Pass to <bdi>${esc(players[pIdx])}</bdi>.</h2>
              <p class="sr-handoff-inline-sub">Other players’ wagers remain sealed until the reveal.</p>
            </div>
            <div class="sr-handoff-inline-actions">
              <button type="button" class="sr-primary sr-handoff-inline-btn" data-fc-primary data-fc-action="open-wager">Set secret wager</button>
              <span class="sr-quiz-hint" aria-hidden="true">Enter</span>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'wager') {
        const pIdx = fc.playerCursor;
        const balance = fc.scores[pIdx];
        const maxWager = data.finalCutMaxWager(balance);
        const w = Math.max(0, Math.min(maxWager, fc.selectedWager));
        fc.selectedWager = w;
        const [catName, catDesc] = finalCutCategoryInfo[question.nightMode] || [question.nightModeLabel || 'Cinema Lab', 'Shared cinema challenge.'];
        const usePills = maxWager <= 8;
        const presetValues = usePills
          ? Array.from({length: maxWager + 1}, (_, n) => n)
          : [...new Set([0, 1, Math.max(1, Math.floor(maxWager / 2)), maxWager])];
        bodyHtml = `<section class="sr-fc-stage sr-fc-panel" aria-labelledby="sr-fc-title">
          <div class="sr-fc-category-banner is-compact">
            <span class="sr-fc-eyebrow">The Final Cut · Challenge ${cIdx + 1} of ${finaleCount} · Category Only</span>
            <strong class="sr-fc-category-name">${esc(catName)}</strong>
            <p>${esc(catDesc)}</p>
          </div>
          <div class="sr-fc-wager-box">
            <div class="sr-fc-wager-head">
              <div>
                <span class="sr-fc-player-kicker">${isMulti ? `Private wager for ` : ''}<bdi>${esc(players[pIdx])}</bdi></span>
                <h2 tabindex="-1" id="sr-fc-title">Choose your wager.</h2>
              </div>
              <div class="sr-fc-balance-chip">
                <span>Current score</span>
                <strong>${balance} pts</strong>
                <small>Allowed: 0–${maxWager}</small>
              </div>
            </div>
            ${maxWager === 0 ? `<p class="sr-fc-zero-note">With 0 points on the board, your wager is set to 0 — lock in to answer along with the room.</p>` : `
              <div class="sr-fc-wager-pills" role="group" aria-label="Select wager points">
                ${presetValues.map(val => `<button type="button" class="sr-fc-wager-pill${w === val ? ' is-active' : ''}" data-fc-wager="${val}" aria-pressed="${w === val}">${val}${val === maxWager && maxWager > 0 ? ' <em>Max</em>' : ''}</button>`).join('')}
              </div>
              ${!usePills ? `<div class="sr-fc-slider-row">
                <button type="button" class="sr-secondary sr-fc-step" data-fc-wager-step="-1" aria-label="Decrease wager" ${w <= 0 ? 'disabled' : ''}>−</button>
                <input type="range" class="sr-fc-range" min="0" max="${maxWager}" value="${w}" data-fc-wager-range aria-label="Wager amount">
                <button type="button" class="sr-secondary sr-fc-step" data-fc-wager-step="1" aria-label="Increase wager" ${w >= maxWager ? 'disabled' : ''}>+</button>
                <strong class="sr-fc-range-readout" data-fc-wager-readout>${w} pts</strong>
              </div>` : ''}
            `}
            <div class="sr-fc-outcome-preview" data-fc-outcome-preview>
              ${w === 0
                ? `<span class="is-neutral">Safe play · Score stays at <b>${balance} pts</b> either way</span>`
                : `<span class="is-gain">If right: <b>${balance + w} pts</b> (+${w})</span><span class="is-loss">If wrong: <b>${Math.max(0, balance - w)} pts</b> (−${w})</span>`}
            </div>
            <div class="sr-fc-wager-actions">
              <button type="button" class="sr-primary sr-fc-cta-btn" data-fc-primary data-fc-action="lock-wager">${isMulti ? 'Lock secret wager' : 'Lock wager & see challenge'}</button>
              <span class="sr-quiz-hint" aria-hidden="true">Enter to lock</span>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'answer-handoff') {
        const pIdx = fc.playerCursor;
        const [catName] = finalCutCategoryInfo[question.nightMode] || [question.nightModeLabel || 'Cinema Lab'];
        bodyHtml = `<section class="sr-fc-stage sr-fc-panel" aria-labelledby="sr-fc-title">
          <div class="sr-fc-status-row" aria-label="Answer lock progress">
            ${players.map((name, i) => {
              const locked = fc.answers[cIdx][i] !== null;
              const current = i === pIdx;
              return `<span class="sr-fc-player-badge${locked ? ' is-locked' : current ? ' is-current' : ''}"><bdi>${esc(name)}</bdi><small>${locked ? 'Answered ✓' : current ? 'Up next' : 'Waiting'}</small></span>`;
            }).join('')}
          </div>
          <div class="sr-handoff-inline sr-fc-handoff-inline">
            <div class="sr-handoff-inline-copy">
              <span class="sr-handoff-pill">Challenge ${cIdx + 1} of ${finaleCount} · ${esc(catName)} · Private answer</span>
              <h2 tabindex="-1" id="sr-fc-title">Pass to <bdi>${esc(players[pIdx])}</bdi>.</h2>
              <p class="sr-handoff-inline-sub">Everyone answers the same question before anything is revealed.</p>
            </div>
            <div class="sr-handoff-inline-actions">
              <button type="button" class="sr-primary sr-handoff-inline-btn" data-fc-primary data-fc-action="open-answer">Reveal challenge</button>
              <span class="sr-quiz-hint" aria-hidden="true">Enter</span>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'answer') {
        const pIdx = fc.playerCursor;
        const wager = fc.wagers[cIdx][pIdx] || 0;
        const [catName] = finalCutCategoryInfo[question.nightMode] || [question.nightModeLabel || 'Cinema Lab'];
        recordQuestion(session, question);
        bodyHtml = `<section class="sr-fc-stage" aria-labelledby="sr-fc-title">
          <div class="sr-fc-active-header">
            <div>
              <span class="sr-fc-eyebrow">The Final Cut · Challenge ${cIdx + 1} of ${finaleCount} · ${esc(catName)}</span>
              <h2 tabindex="-1" id="sr-fc-title"><bdi>${esc(players[pIdx])}</bdi>’s answer.</h2>
            </div>
            <span class="sr-fc-locked-wager-chip">Wager locked: <strong>${wager} ${wager === 1 ? 'pt' : 'pts'}</strong></span>
          </div>
          ${finalCutQuestionStageMarkup(question, fc.selectedAnswer)}
          <div class="sr-quiz-actions sr-fc-answer-actions">
            <span class="sr-quiz-hint" aria-hidden="true">Keys 1–${question.choices.length} to select · Enter to lock</span>
            <div class="sr-quiz-action-btns">
              <button type="button" class="sr-text-action" data-fc-skip>Skip${wager > 0 ? ` (−${wager})` : ''}</button>
              <button type="button" class="sr-primary" data-fc-primary data-fc-action="lock-answer"${fc.selectedAnswer ? '' : ' disabled'}>Lock answer</button>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'reveal') {
        const prevScores = players.map((_, i) => Math.max(0, fc.scores[i] - fc.deltas[cIdx][i]));
        const topScore = Math.max(...fc.scores);
        const tiedLeaders = players.map((_, i) => i).filter(i => fc.scores[i] === topScore);
        const lastChallenge = cIdx === finaleCount - 1;
        const needsTiebreaker = lastChallenge && isMulti && tiedLeaders.length > 1;
        const nextAction = !lastChallenge
          ? {action: 'start-c2', label: `Proceed to Challenge 2 of ${finaleCount}`, hint: 'Wagers recalculate from updated scores'}
          : needsTiebreaker
            ? {action: 'start-tiebreaker', label: 'Start Sudden-Death Tiebreaker', hint: `Tied at ${topScore} pts: ${tiedLeaders.map(i => players[i]).join(' & ')}`}
            : {action: 'finish-finale', label: 'Reveal Final Leaderboard', hint: 'Press Enter for final standings'};

        bodyHtml = `<section class="sr-fc-stage sr-fc-reveal-stage" aria-labelledby="sr-fc-title">
          <div class="sr-fc-active-header">
            <div>
              <span class="sr-fc-eyebrow">The Final Cut · Challenge ${cIdx + 1} of ${finaleCount} · Simultaneous Reveal</span>
              <h2 tabindex="-1" id="sr-fc-title">The verdict.</h2>
            </div>
          </div>
          ${fc.answers[cIdx].every(answer => answer === null) ? '<p class="sr-fc-tagline">Skipped · Returned to the end of the question bank.</p>' : finalCutAnswerSpotlightMarkup(question)}
          <div class="sr-fc-reveal-grid" data-count="${players.length}" aria-label="Player wagers and outcomes">
            ${players.map((name, i) => {
              const w = fc.wagers[cIdx][i] || 0;
              const pickedKey = fc.answers[cIdx][i];
              const hit = pickedKey === question.correct.key;
              const delta = fc.deltas[cIdx][i];
              const deltaLabel = delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '±0';
              const nextMax = data.finalCutMaxWager(fc.scores[i]);
              return `<div class="sr-fc-reveal-card ${hit ? 'is-hit' : 'is-miss'}" style="--fc-delay:${i * 90}ms">
                <div class="sr-fc-reveal-card-top">
                  <strong class="sr-fc-reveal-name"><bdi>${esc(name)}</bdi></strong>
                  <span class="sr-fc-verdict-pill ${hit ? 'is-hit' : 'is-miss'}">${hit ? 'Correct' : (pickedKey === null ? 'Skipped' : 'Missed')}</span>
                </div>
                <p class="sr-fc-reveal-pick">${esc(finalCutChoiceLabel(question, pickedKey))}</p>
                <div class="sr-fc-reveal-math">
                  <span class="sr-fc-wager-tag">Wagered ${w}</span>
                  <strong class="sr-fc-delta ${delta > 0 ? 'is-pos' : delta < 0 ? 'is-neg' : 'is-zero'}">${deltaLabel}</strong>
                </div>
                <div class="sr-fc-score-shift">
                  <span class="sr-fc-old-score">${prevScores[i]}</span>
                  <span class="sr-fc-arrow" aria-hidden="true">→</span>
                  <strong class="sr-fc-new-score">${fc.scores[i]} pts</strong>
                </div>
                ${!lastChallenge ? `<small class="sr-fc-next-max">Challenge 2 max wager: ${nextMax} ${nextMax === 1 ? 'pt' : 'pts'}</small>` : ''}
              </div>`;
            }).join('')}
          </div>
          ${needsTiebreaker ? `<p class="sr-fc-tie-notice" role="status"><strong>Tie for 1st place at ${topScore} pts</strong> — ${tiedLeaders.map(i => `<bdi>${esc(players[i])}</bdi>`).join(' &amp; ')} advance to a quick, non-wagered sudden-death tiebreaker.</p>` : ''}
          <div class="sr-quiz-actions sr-fc-reveal-actions">
            <span class="sr-quiz-hint" aria-hidden="true">${esc(nextAction.hint)}</span>
            <div class="sr-quiz-action-btns">
              <button type="button" class="sr-primary" data-fc-primary data-fc-action="${nextAction.action}">${esc(nextAction.label)}</button>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'tiebreaker-handoff') {
        const contenderIdx = tb.contenders[tb.cursor];
        const [catName] = finalCutCategoryInfo[tb.question.nightMode] || [tb.question.nightModeLabel || 'Cinema Lab'];
        bodyHtml = `<section class="sr-fc-stage sr-fc-panel" aria-labelledby="sr-fc-title">
          <div class="sr-fc-category-banner is-compact is-tiebreaker">
            <span class="sr-fc-eyebrow">Sudden-Death Tiebreaker · Round ${tb.round} · No Wagers</span>
            <strong class="sr-fc-category-name">${esc(catName)}</strong>
            <p>Only tied leaders compete. Answer independently to break the deadlock.</p>
          </div>
          <div class="sr-fc-status-row" aria-label="Tiebreaker contender progress">
            ${tb.contenders.map((pIdx, idx) => {
              const done = Object.hasOwn(tb.answers, pIdx);
              const current = idx === tb.cursor;
              return `<span class="sr-fc-player-badge${done ? ' is-locked' : current ? ' is-current' : ''}"><bdi>${esc(players[pIdx])}</bdi><small>${done ? 'Locked ✓' : current ? 'Up next' : 'Waiting'}</small></span>`;
            }).join('')}
          </div>
          <div class="sr-handoff-inline sr-fc-handoff-inline">
            <div class="sr-handoff-inline-copy">
              <span class="sr-handoff-pill">Tiebreaker · Private answer</span>
              <h2 tabindex="-1" id="sr-fc-title">Pass to <bdi>${esc(players[contenderIdx])}</bdi>.</h2>
              <p class="sr-handoff-inline-sub">No wagers — answer correctly to claim 1st place.</p>
            </div>
            <div class="sr-handoff-inline-actions">
              <button type="button" class="sr-primary sr-handoff-inline-btn" data-fc-primary data-fc-action="open-tb-answer">Reveal tiebreaker</button>
              <span class="sr-quiz-hint" aria-hidden="true">Enter</span>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'tiebreaker-answer') {
        const contenderIdx = tb.contenders[tb.cursor];
        const [catName] = finalCutCategoryInfo[tb.question.nightMode] || [tb.question.nightModeLabel || 'Cinema Lab'];
        bodyHtml = `<section class="sr-fc-stage" aria-labelledby="sr-fc-title">
          <div class="sr-fc-active-header">
            <div>
              <span class="sr-fc-eyebrow">Sudden-Death Tiebreaker · Round ${tb.round} · ${esc(catName)}</span>
              <h2 tabindex="-1" id="sr-fc-title"><bdi>${esc(players[contenderIdx])}</bdi>’s answer.</h2>
            </div>
            <span class="sr-fc-locked-wager-chip">Non-wagered sudden death</span>
          </div>
          ${finalCutQuestionStageMarkup(tb.question, fc.selectedAnswer)}
          <div class="sr-quiz-actions sr-fc-answer-actions">
            <span class="sr-quiz-hint" aria-hidden="true">Keys 1–${tb.question.choices.length} to select · Enter to lock</span>
            <div class="sr-quiz-action-btns">
              <button type="button" class="sr-text-action" data-fc-skip>Skip</button>
              <button type="button" class="sr-primary" data-fc-primary data-fc-action="lock-tb-answer"${fc.selectedAnswer ? '' : ' disabled'}>Lock answer</button>
            </div>
          </div>
        </section>`;
      } else if (fc.phase === 'tiebreaker-reveal') {
        const tbQ = tb.question;
        const hits = tb.contenders.filter(pIdx => tb.answers[pIdx] === tbQ.correct.key);
        const decided = hits.length === 1;
        const nextContenders = hits.length > 1 ? hits : tb.contenders;
        const canRetry = !decided && tb.round < 3;
        bodyHtml = `<section class="sr-fc-stage sr-fc-reveal-stage" aria-labelledby="sr-fc-title">
          <div class="sr-fc-active-header">
            <div>
              <span class="sr-fc-eyebrow">Sudden-Death Tiebreaker · Round ${tb.round} · Reveal</span>
              <h2 tabindex="-1" id="sr-fc-title">${decided ? `<bdi>${esc(players[hits[0]])}</bdi> takes the tiebreaker.` : 'Still deadlocked.'}</h2>
            </div>
          </div>
          ${tb.contenders.every(pIdx => tb.answers[pIdx] === null) ? '<p class="sr-fc-tagline">Skipped · Returned to the end of the question bank.</p>' : finalCutAnswerSpotlightMarkup(tbQ)}
          <div class="sr-fc-reveal-grid" data-count="${tb.contenders.length}">
            ${tb.contenders.map((pIdx, idx) => {
              const pickedKey = tb.answers[pIdx];
              const hit = pickedKey === tbQ.correct.key;
              return `<div class="sr-fc-reveal-card ${hit ? 'is-hit' : 'is-miss'}" style="--fc-delay:${idx * 90}ms">
                <div class="sr-fc-reveal-card-top">
                  <strong class="sr-fc-reveal-name"><bdi>${esc(players[pIdx])}</bdi></strong>
                  <span class="sr-fc-verdict-pill ${hit ? 'is-hit' : 'is-miss'}">${hit ? 'Correct' : (pickedKey === null ? 'Skipped' : 'Missed')}</span>
                </div>
                <p class="sr-fc-reveal-pick">${esc(finalCutChoiceLabel(tbQ, pickedKey))}</p>
                <small class="sr-fc-next-max">${decided && hit ? 'Wins 1st-place tiebreaker' : 'Score unchanged (non-wagered)'}</small>
              </div>`;
            }).join('')}
          </div>
          <div class="sr-quiz-actions sr-fc-reveal-actions">
            <span class="sr-quiz-hint" aria-hidden="true">${decided ? 'Enter for final standings' : canRetry ? 'Play another sudden-death question or share 1st place' : 'Maximum tiebreaker rounds reached'}</span>
            <div class="sr-quiz-action-btns">
              ${canRetry ? `<button type="button" class="sr-text-action" data-fc-action="finish-finale">Share 1st place</button><button type="button" class="sr-primary" data-fc-primary data-fc-action="next-tiebreaker">Next Tiebreaker</button>` : `<button type="button" class="sr-primary" data-fc-primary data-fc-action="finish-finale">Reveal Final Leaderboard</button>`}
            </div>
          </div>
        </section>`;
        // Stash nextContenders for retry
        tb._nextContenders = nextContenders;
      }

      activity.innerHTML = `${quizTopbar(session)}${bodyHtml}`;
      bindQuizToolbar();
      bindStillErrors(activity);
      for (const strip of $$('[data-result-stripes]', activity)) paintPaletteCanvas(strip, strip.dataset.resultStripes, false);
      if (fc.phase === 'answer' && question?.answerKind === 'palette') bindPaletteStage(activity, question);
      if (fc.phase === 'tiebreaker-answer' && tb.question?.answerKind === 'palette') bindPaletteStage(activity, tb.question);

      // Bind wager controls
      const updateWagerUI = nextVal => {
        const pIdx = fc.playerCursor;
        const balance = fc.scores[pIdx];
        const maxW = data.finalCutMaxWager(balance);
        const clamped = Math.max(0, Math.min(maxW, Number(nextVal) || 0));
        fc.selectedWager = clamped;
        for (const btn of $$('[data-fc-wager]', activity)) {
          const active = Number(btn.dataset.fcWager) === clamped;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        }
        const range = $('[data-fc-wager-range]', activity);
        if (range) range.value = String(clamped);
        const readout = $('[data-fc-wager-readout]', activity);
        if (readout) readout.textContent = `${clamped} ${clamped === 1 ? 'pt' : 'pts'}`;
        const dec = $('[data-fc-wager-step="-1"]', activity);
        const inc = $('[data-fc-wager-step="1"]', activity);
        if (dec) dec.disabled = clamped <= 0;
        if (inc) inc.disabled = clamped >= maxW;
        const preview = $('[data-fc-outcome-preview]', activity);
        if (preview) {
          preview.innerHTML = clamped === 0
            ? `<span class="is-neutral">Safe play · Score stays at <b>${balance} pts</b> either way</span>`
            : `<span class="is-gain">If right: <b>${balance + clamped} pts</b> (+${clamped})</span><span class="is-loss">If wrong: <b>${Math.max(0, balance - clamped)} pts</b> (−${clamped})</span>`;
        }
      };
      for (const pill of $$('[data-fc-wager]', activity)) {
        pill.addEventListener('click', () => updateWagerUI(pill.dataset.fcWager));
      }
      for (const stepBtn of $$('[data-fc-wager-step]', activity)) {
        stepBtn.addEventListener('click', () => updateWagerUI(fc.selectedWager + Number(stepBtn.dataset.fcWagerStep)));
      }
      $('[data-fc-wager-range]', activity)?.addEventListener('input', event => updateWagerUI(event.target.value));

      // Bind answer selection
      for (const choiceBtn of $$('[data-fc-choice]', activity)) {
        choiceBtn.addEventListener('click', () => {
          const key = choiceBtn.dataset.fcChoice;
          fc.selectedAnswer = key;
          for (const btn of $$('[data-fc-choice]', activity)) {
            const picked = btn.dataset.fcChoice === key;
            btn.classList.toggle('is-selected', picked);
            btn.setAttribute('aria-pressed', String(picked));
            const st = $('.sr-answer-state', btn);
            if (st) st.textContent = picked ? 'Selected' : '';
          }
          const lockBtn = $('[data-fc-primary]', activity);
          if (lockBtn) lockBtn.disabled = false;
        });
      }

      const commitAnswer = answerKey => {
        if (fc.phase === 'answer') {
          fc.answers[cIdx][fc.playerCursor] = answerKey;
          fc.selectedAnswer = null;
          if (fc.playerCursor + 1 < players.length) {
            fc.playerCursor += 1;
            fc.phase = 'answer-handoff';
          } else {
            for (let i = 0; i < players.length; i++) {
              const w = fc.wagers[cIdx][i] || 0;
              const hit = fc.answers[cIdx][i] === question.correct.key;
              const delta = hit ? w : -w;
              fc.deltas[cIdx][i] = delta;
              fc.scores[i] = Math.max(0, fc.scores[i] + delta);
            }
            if (fc.answers[cIdx].every(answer => answer === null)) deferNightQuestion(session, question);
            fc.phase = 'reveal';
          }
          renderFinalCut(session);
          focusHeading(activity);
        } else if (fc.phase === 'tiebreaker-answer') {
          const contenderIdx = tb.contenders[tb.cursor];
          tb.answers[contenderIdx] = answerKey;
          fc.selectedAnswer = null;
          if (tb.cursor + 1 < tb.contenders.length) {
            tb.cursor += 1;
            fc.phase = 'tiebreaker-handoff';
          } else {
            const hits = tb.contenders.filter(pIdx => tb.answers[pIdx] === tb.question.correct.key);
            const deferred = tb.contenders.every(pIdx => tb.answers[pIdx] === null);
            if (deferred) deferNightQuestion(session, tb.question);
            tb.history.push({round: tb.round, question: tb.question, contenders: [...tb.contenders], answers: {...tb.answers}, hits, deferred});
            if (hits.length === 1) tb.winnerIndex = hits[0];
            fc.phase = 'tiebreaker-reveal';
          }
          renderFinalCut(session);
          focusHeading(activity);
        }
      };

      $('[data-fc-skip]', activity)?.addEventListener('click', () => commitAnswer(null));

      for (const actBtn of $$('[data-fc-action]', activity)) {
        actBtn.addEventListener('click', () => {
          const act = actBtn.dataset.fcAction;
          if (act === 'start-c1') startChallenge(0);
          else if (act === 'start-c2') startChallenge(1);
          else if (act === 'open-wager') {
            const maxW = data.finalCutMaxWager(fc.scores[fc.playerCursor]);
            fc.selectedWager = maxW > 0 ? Math.min(1, maxW) : 0;
            fc.phase = 'wager';
            renderFinalCut(session);
            focusHeading(activity);
          } else if (act === 'lock-wager') {
            const maxW = data.finalCutMaxWager(fc.scores[fc.playerCursor]);
            fc.wagers[cIdx][fc.playerCursor] = Math.max(0, Math.min(maxW, fc.selectedWager));
            if (fc.playerCursor + 1 < players.length) {
              fc.playerCursor += 1;
              fc.phase = 'wager-handoff';
            } else {
              fc.playerCursor = 0;
              fc.selectedAnswer = null;
              fc.phase = isMulti ? 'answer-handoff' : 'answer';
            }
            renderFinalCut(session);
            focusHeading(activity);
          } else if (act === 'open-answer') {
            fc.selectedAnswer = null;
            fc.phase = 'answer';
            renderFinalCut(session);
            focusHeading(activity);
          } else if (act === 'lock-answer') {
            if (!fc.selectedAnswer) return;
            commitAnswer(fc.selectedAnswer);
          } else if (act === 'start-tiebreaker') {
            const topScore = Math.max(...fc.scores);
            const tied = players.map((_, i) => i).filter(i => fc.scores[i] === topScore);
            launchTiebreakerRound(tied);
          } else if (act === 'open-tb-answer') {
            fc.selectedAnswer = null;
            fc.phase = 'tiebreaker-answer';
            renderFinalCut(session);
            focusHeading(activity);
          } else if (act === 'lock-tb-answer') {
            if (!fc.selectedAnswer) return;
            commitAnswer(fc.selectedAnswer);
          } else if (act === 'next-tiebreaker') {
            launchTiebreakerRound(tb._nextContenders || tb.contenders);
          } else if (act === 'finish-finale') {
            finishFinale();
          }
        });
      }
    }

    function renderExpansionQuestion(session, question) {
      const isDaily = mode === 'daily';
      const isNight = mode === 'night';
      const skipDisabled = !canSwapQuestion(session);
      const skipIsConclude = isDaily || isNight;
      const skipTitle = isNight ? 'Skip without revealing the answer (0 pts)' : skipIsConclude ? 'Skip to reveal answer (0 pts)' : 'Swap for a fresh question — no penalty';
      const isHigher = question.answerKind === 'higher';
      const hintText = isHigher
        ? `↑ Higher · ↓ Lower${skipIsConclude ? ' · S to skip' : ' · S to swap'}`
        : `1–${question.choices.length}${skipIsConclude ? ' · S to skip' : ' · S to swap'}`;
      const modeTitle = {cast: 'Guess the Cast', badly: 'Badly Explained', review: 'Guess the Review', higher: 'Higher or Lower'}[question.answerKind] || nameOfMode[mode] || 'Cinema Lab';
      const headingKicker = isNight
        ? `<p class="screening-kicker">Cinema Night · 4 pts</p>`
        : (isHigher && question.theme ? `<p class="screening-kicker">${esc(question.theme)}</p>` : '');
      const answered = session.index < session.answers.length;
      const answerKey = answered ? session.answers[session.index] : null;
      const actionsMarkup = `<div class="sr-quiz-actions"><span class="sr-quiz-hint" data-quiz-hint aria-hidden="true">${esc(hintText)}</span><div class="sr-quiz-action-btns"><button type="button" class="sr-text-action sr-skip-btn" data-quiz-skip title="${esc(skipTitle)}"${skipDisabled ? ' disabled' : ''}>${skipIsConclude ? '' : swapIcon}<span>Skip</span></button><button type="button" class="sr-primary" data-quiz-next hidden>${esc(nextButtonLabel(session))}</button></div></div><div class="sr-feedback" aria-live="polite" aria-atomic="true" hidden></div>`;

      if (isHigher) {
        activity.innerHTML = `${quizTopbar(session)}${versusBanner(session)}
          <div class="sr-hl-stage">
            <div class="sr-quiz-heading sr-exp-heading"><div>${headingKicker}<h2 tabindex="-1" id="sr-question-title">${esc(modeTitle)}.</h2></div></div>
            <div data-hl-arena-host>${higherArenaMarkup(question, {revealed: answered, answerKey, choiceAttr: 'data-answer'})}</div>
            ${actionsMarkup}
          </div>`;
      } else {
        const leftStage = question.answerKind === 'cast'
          ? castStageMarkup(question)
          : question.answerKind === 'badly'
            ? badlyStageMarkup(question)
            : reviewStageMarkup(question);
        activity.innerHTML = `${quizTopbar(session)}${versusBanner(session)}
          <div class="sr-quiz-heading sr-exp-heading"><div>${headingKicker}<h2 tabindex="-1" id="sr-question-title">${esc(modeTitle)}.</h2></div></div>
          <div class="sr-question-grid sr-palette-grid sr-exp-split-grid" aria-labelledby="sr-question-title">
            ${leftStage}
            <div class="sr-exp-choices-col">
              <div class="sr-answer-list sr-palette-cards" role="group" aria-label="Choose a film">${question.choices.map((choice, idx) => posterChoiceCardMarkup(choice, idx)).join('')}</div>
              ${actionsMarkup}
            </div>
          </div>`;
      }
      round2?.stageCut(activity, `quiz:${mode}:${question.key}:${session.index}`, '.sr-quiz-heading h2');
      bindQuestionControls(session);
    }

    function renderQuiz() {
      const session = currentSession();
      if (!session.questions.length) {
        if (mode === 'night') {
          activity.innerHTML = quizTopbar(session) + `<div class="sr-empty-filter"><p>No complete fresh round is available for this selection. Change the programme, focus or player count to continue the cycle.</p><button type="button" class="sr-secondary" data-night-back-setup>Back to setup</button></div>`;
          $('[data-night-back-setup]', activity)?.addEventListener('click', openCinemaNightSetup);
          bindQuizToolbar();
          return;
        }
        const resetBtn = hasCustomFilter(mode) ? '<button type="button" class="sr-secondary" data-mf-reset>Reset filters</button>' : '';
        activity.innerHTML = quizTopbar(session) + `<div class="sr-empty-filter"><p>No questions match this selection yet. Try another collection or reset your filters.</p>${resetBtn}</div>`;
        bindQuizToolbar();
        return;
      }
      if (session.complete) { renderQuizResults(session); return; }
      if (mode === 'night' && session.finalCut?.active) {
        renderFinalCut(session);
        return;
      }
      const question = session.questions[session.index];
      if (!session.shown.has(question.key)) {
        recordQuestion(session,question);
        if (mode === 'daily') persistDaily(session);
      }
      if (question.answerKind === 'fragments') { renderFragmentsQuestion(session, question); return; }
      if (['cast', 'badly', 'review', 'higher'].includes(question.answerKind)) { renderExpansionQuestion(session, question); return; }
      if (question.answerKind === 'winner') { renderWinnerQuestion(session,question); return; }
      const isPalette = question.answerKind === 'palette';
      const isNight = mode === 'night';
      const isDaily = mode === 'daily';
      const paletteThreadLabel = question.thread?.label || 'Connected trio';
      const skipDisabled = !canSwapQuestion(session);
      const skipIsConclude = isDaily || isNight;
      const skipTitle = isNight ? 'Skip without revealing the answer (0 pts)' : skipIsConclude ? 'Skip to reveal answer (0 pts)' : 'Swap for a fresh question — no penalty';
      const hintText = `1–${question.choices.length}${skipIsConclude ? ' · S to skip' : ' · S to swap'}`;
      const nightKicker = isNight && question.nightModeLabel
        ? `<p class="screening-kicker">Cinema Night · ${esc(question.nightModeLabel)} · 4 pts</p>`
        : '';
      const answerButtonMarkup = (choice, idx) => isPalette
        ? `<button type="button" class="sr-answer sr-palette-card" data-answer="${esc(choice.key)}"><span class="sr-palette-card-art">${paletteCardPoster(choice.film || choice)}<span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span></span><span class="sr-palette-card-copy"><strong class="sr-palette-choice-title">${esc(choice.label)}</strong><small class="sr-palette-choice-year">${esc(choice.year)}</small></span><canvas class="sr-palette-mini-canvas" data-mini-stripes="${esc(choice.stripes)}" width="240" height="10" hidden aria-hidden="true"></canvas><span class="sr-answer-state" aria-hidden="true"></span></button>`
        : `<button type="button" class="sr-answer sr-choice-indexed" data-answer="${esc(choice.key)}"><span class="sr-choice-body"><i class="sr-choice-num" aria-hidden="true">${idx + 1}</i><span>${esc(choice.label)}</span></span><span class="sr-answer-state" aria-hidden="true"></span></button>`;
      activity.innerHTML = `${quizTopbar(session)}${versusBanner(session)}
        <div class="sr-quiz-heading sr-editorial-quiz-heading"><div>${nightKicker}<h2 tabindex="-1" id="sr-question-title">${esc(question.prompt)}</h2></div></div>
        <div class="sr-question-grid${isPalette ? ' sr-palette-grid' : ''}" aria-labelledby="sr-question-title">
          ${(mode==='frame'||question.nightMode==='frame'||question.dailyModeId==='frame')&&research?`<div class="lab-frame-question">${clueMarkup(question)}${research.secondLookMarkup(question,session)}</div>`:clueMarkup(question)}
          <div>${isPalette ? `<div class="sr-scene-clue sr-palette-clue"><small>${esc(paletteThreadLabel)}</small><span>Three connected films</span></div>` : question.frame && question.clue ? `<p class="sr-scene-clue"><small>${esc(question.marker)}</small><span>${esc(question.clue)}</span></p>` : ''}<div class="sr-answer-list${isPalette ? ' sr-palette-cards' : ''}" role="group" aria-label="Choose an answer">${question.choices.map(answerButtonMarkup).join('')}</div>
            <div class="sr-quiz-actions"><span class="sr-quiz-hint" data-quiz-hint aria-hidden="true">${esc(hintText)}</span><div class="sr-quiz-action-btns"><button type="button" class="sr-text-action sr-skip-btn" data-quiz-skip title="${esc(skipTitle)}"${skipDisabled ? ' disabled' : ''}>${skipIsConclude ? '' : swapIcon}<span>Skip</span></button><button type="button" class="sr-primary" data-quiz-next hidden>${esc(nextButtonLabel(session))}</button></div></div>
            <div class="sr-feedback" aria-live="polite" aria-atomic="true" hidden></div>
          </div>
        </div>`;
      bindStillErrors(activity);
      if (isPalette) bindPaletteStage(activity, question);
      round2?.stageCut(activity,`quiz:${mode}:${question.key}:${session.index}`,'.sr-quiz-heading h2');
      bindQuestionControls(session);
    }

    function skipNightQuestion() {
      const session = currentSession();
      if (session.complete || session.index < session.answers.length) return;
      const question = session.questions[session.index];
      deferNightQuestion(session, question);
      session.answers.push(null);
      session.points[session.index] = 0;
      nextQuestion();
    }

    function skipQuestion() {
      if (mode === 'night') { skipNightQuestion(); return; }
      if (mode === 'daily') { answerQuestion(null); return; }
      const session = currentSession();
      if (session.complete || session.index < session.answers.length) return;
      const current = session.questions[session.index];
      if (!session.excludedKeys) session.excludedKeys = new Set(session.questions.map(q => q.key));
      if (current) session.excludedKeys.add(current.key);
      syncQuizHistory();
      const [replacement] = data.drawQuizQuestions(archive, mode, {
        ...settings[mode],
        ...getModeFilter(mode),
        difficulty,
        length: 1,
        random: strongRandom,
        history: quizHistory,
        excludeKeys: session.excludedKeys,
        allowCycleRollover: true
      });
      if (!replacement) {
        const skipBtn = $('[data-quiz-skip]', activity);
        if (skipBtn) skipBtn.disabled = true;
        return;
      }
      session.excludedKeys.add(replacement.key);
      session.questions[session.index] = replacement;
      renderQuiz();
      focusHeading(activity);
    }

    function bindQuestionControls(session) {
      bindQuizToolbar();
      for (const button of $$('[data-answer]', activity)) button.addEventListener('click', () => answerQuestion(button.dataset.answer));
      $('[data-quiz-skip]', activity)?.addEventListener('click', skipQuestion);
      $('[data-quiz-next]', activity)?.addEventListener('click', nextQuestion);
      if(mode==='frame'||session.questions[session.index]?.nightMode==='frame'||session.questions[session.index]?.dailyModeId==='frame')research?.bindSecondLook(session.questions[session.index],session);
      if (session.index < session.answers.length) showFeedback(session);
    }

    function renderWinnerQuestion(session,question) {
      const skipDisabled = !canSwapQuestion(session);
      const skipIsConclude = mode === 'daily' || mode === 'night';
      const skipTitle = mode === 'night' ? 'Skip without revealing the answer (0 pts)' : skipIsConclude ? 'Skip to reveal answer (0 pts)' : 'Swap for a fresh question — no penalty';
      const hintText = `1–${question.choices.length}${skipIsConclude ? ' · S to skip' : ' · S to swap'}`;
      const prefixTag = mode === 'night' ? 'Cinema Night · ' : '';
      activity.innerHTML = `${quizTopbar(session)}${versusBanner(session)}<div class="sr-winner-quiz"><div class="sr-winner-heading"><div><p class="screening-kicker">${esc(prefixTag)}${esc(question.marker)} · ${esc(question.award.chapter)}</p><h2 tabindex="-1" id="sr-question-title">${esc(question.award.name)}.</h2></div></div>
        <div class="sr-winner-options${question.choices.length >= 4 ? ' is-challenge' : ''}" role="group" aria-labelledby="sr-question-title">${question.choices.map((choice, idx)=>{
          const candidate = choice.candidate;
          return `<button type="button" class="sr-answer sr-winner-option" data-answer="${esc(choice.key)}"><span class="sr-winner-index" aria-hidden="true">${idx + 1}</span><span class="sr-winner-posters${candidate.films.length>1?' is-portfolio':''}">${candidate.films.slice(0,4).map(film=>poster(film)).join('')}</span><span class="sr-winner-option-copy"><strong>${esc(candidate.title)}</strong>${candidate.detail ? `<small>${esc(candidate.detail)}</small>` : ''}</span><span class="sr-answer-state" aria-hidden="true"></span></button>`;
        }).join('')}</div>
        <div class="sr-quiz-actions"><span class="sr-quiz-hint" data-quiz-hint aria-hidden="true">${esc(hintText)}</span><div class="sr-quiz-action-btns"><button type="button" class="sr-text-action sr-skip-btn" data-quiz-skip title="${esc(skipTitle)}"${skipDisabled ? ' disabled' : ''}>${skipIsConclude ? '' : swapIcon}<span>Skip</span></button><button type="button" class="sr-primary" data-quiz-next hidden>${esc(nextButtonLabel(session))}</button></div></div><div class="sr-feedback" aria-live="polite" aria-atomic="true" hidden></div></div>`;
      round2?.stageCut(activity,`quiz:${mode}:${question.key}:${session.index}`,'.sr-winner-heading h2');
      bindQuestionControls(session);
    }

    function answerQuestion(key) {
      const session = currentSession();
      if (session.complete || session.index < session.answers.length) return;
      const question = session.questions[session.index];
      if (key !== null && !question.choices.some(choice => choice.key === key)) return;
      session.answers.push(key);
      if (session.scoringMode === 'points') {
        session.points[session.index] = key === question.correct.key ? (question.maxPoints || 4) : 0;
      }
      if(mode==='daily')persistDaily(session);
      showFeedback(session, true);
    }

    function showFeedback(session, moveFocus = false) {
      const question = session.questions[session.index];
      const answer = session.answers[session.index];
      if (question.answerKind === 'higher') {
        const host = $('[data-hl-arena-host]', activity);
        if (host) host.innerHTML = higherArenaMarkup(question, {revealed: true, answerKey: answer, choiceAttr: 'data-answer'});
      } else {
        for (const button of $$('[data-answer]', activity)) {
          const correct = button.dataset.answer === question.correct.key;
          const picked = button.dataset.answer === answer;
          button.disabled = true;
          button.classList.toggle('is-correct', correct);
          button.classList.toggle('is-incorrect', picked && !correct);
          const state = correct ? 'Correct' : picked ? 'Your pick' : '';
          const stEl = $('.sr-answer-state', button);
          if (stEl) stEl.textContent = state;
          if (state) button.setAttribute('aria-label', `${question.choices.find(choice=>choice.key===button.dataset.answer)?.label || ''} — ${state}`);
          const miniCanvas = $('.sr-palette-mini-canvas', button);
          if (miniCanvas) {
            miniCanvas.hidden = false;
            requestAnimationFrame(() => paintPaletteCanvas(miniCanvas, miniCanvas.dataset.miniStripes, false));
          }
        }
      }
      const scoresEl = $('[data-versus-scores]', activity);
      if (scoresEl) scoresEl.innerHTML = versusScoresMarkup(session);
      const next = $('[data-quiz-next]', activity);
      next.hidden = false;
      const skipEl = $('[data-quiz-skip]', activity);
      if (skipEl) skipEl.hidden = true;
      const hintEl = $('[data-quiz-hint]', activity);
      if (hintEl) {
        if (session.index === session.questions.length - 1) {
          hintEl.textContent = mode === 'night' && session.finalCut?.enabled && !session.finalCut.completed
            ? 'Enter for The Final Cut'
            : (session.players?.length > 1 ? 'Enter for standings' : 'Enter for results');
        } else {
          hintEl.textContent = 'Enter for next';
        }
      }
      const film = question.film;
      const references = question.award ? [question.award] : (film.wins?.length ? film.wins : film.mentions || []).slice(0,2);
      const ptsSuffix = session.scoringMode === 'points' ? (answer === question.correct.key ? ` · +${question.maxPoints || 4} pts` : ' · 0 pts') : '';
      const label = (answer === question.correct.key ? 'That’s right.' : answer === null ? 'The answer' : 'Not quite.') + ptsSuffix;
      const feedback = $('.sr-feedback', activity);
      feedback.hidden = false;
      if (question.answerKind === 'winner') {
        const candidate = question.candidate;
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}</p><div class="sr-winner-feedback"><div><strong>${esc(candidate.title)}</strong>${candidate.detail ? `<p>${esc(candidate.detail)}</p>` : ''}</div></div>`;
      } else if(question.answerKind==='pair') {
        feedback.innerHTML=`<p class="sr-feedback-kicker">${esc(label)} · ${esc(question.correct.label)}</p><p class="sr-pair-explanation">${esc(question.explanation)}</p>`;
      } else if (question.answerKind === 'higher') {
        const left = question.leftFilm, right = question.rightFilm;
        const snap = snapshotMonthLabel(question.collectedAt);
        const dirText = right.directors?.[0] ? `Dir. ${right.directors[0]} · ` : '';
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)} · ${esc(question.correct.label)}</p><div class="sr-feedback-film">${poster(right)}<div><strong>${esc(right.title)} (${esc(right.year)}) · ★ ${right.rating.toFixed(2)}</strong><p>${esc(dirText)}Compared with ${esc(left.title)} (${esc(left.year)}) at ★ ${left.rating.toFixed(2)} · Letterboxd community averages (${esc(snap)}).</p></div></div>`;
      } else if (question.answerKind === 'cast') {
        const castLine = (question.actors || []).map(a => a.role ? `${a.name} (${a.role})` : a.name).join(' · ');
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}${answer !== question.correct.key ? ` · ${esc(question.correct.label)}` : ''}</p><div class="sr-feedback-film">${poster(film)}<div><strong>${esc(film.title)} · ${esc(film.year)}</strong><p>${esc(castLine)}${question.connection ? ` — ${esc(question.connection)}` : ''}</p></div></div>`;
      } else if (question.answerKind === 'badly') {
        const dirLine = [film.directors?.[0] && `Directed by ${film.directors[0]}`, question.tag].filter(Boolean).join(' · ');
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}${answer !== question.correct.key ? ` · ${esc(question.correct.label)}` : ''}</p><div class="sr-feedback-film">${poster(film)}<div><strong>${esc(film.title)} · ${esc(film.year)}</strong>${dirLine ? `<p>${esc(dirLine)}</p>` : ''}</div></div>`;
      } else if (question.answerKind === 'review') {
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}${answer !== question.correct.key ? ` · ${esc(question.correct.label)}` : ''}</p><div class="sr-feedback-film">${poster(film)}<div><strong>${esc(film.title)} · ${esc(film.year)}</strong>${question.context ? `<p>${esc(question.context)}</p>` : ''}</div></div>`;
      } else if (question.answerKind === 'palette') {
        const entry = question.paletteEntry;
        const credits = [question.thread?.label, entry.director && question.thread?.role !== 'director' && `Dir. ${entry.director}`, entry.cinematographer && question.thread?.role !== 'dp' && `DP ${entry.cinematographer}`].filter(Boolean).slice(0, 2).join(' · ');
        const artMarkup = film.poster ? poster(film) : paletteEmblem(entry);
        feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}${answer !== question.correct.key ? ` · ${esc(question.correct.label)}` : ''}</p><div class="sr-feedback-film">${artMarkup}<div><strong>${esc(film.title)} · ${esc(film.year)}</strong>${credits ? `<p>${esc(credits)}</p>` : references.length ? `<p>${references.map(item => esc(item.name)).join(' · ')}</p>` : ''}</div></div>`;
      } else feedback.innerHTML = `<p class="sr-feedback-kicker">${esc(label)}${answer !== question.correct.key ? ` · ${esc(question.correct.label)}` : ''}</p><div class="sr-feedback-film">${poster(film)}<div><strong>${esc(film.title)} · ${esc(film.year)}</strong>${references.length ? `<p>${film.wins?.length && !question.award ? 'Awards: ' : ''}${references.map(item => esc(item.name)).join(' · ')}</p>` : ''}</div></div>`;
      if(research&&(mode==='frame'||question.nightMode==='frame'||question.dailyModeId==='frame')){
        research.afterAnswer(question,session);
      }
      if (moveFocus) next.focus({preventScroll:true});
    }

    function nextQuestion() {
      const session = currentSession();
      if (session.index >= session.answers.length) return;
      if (session.index >= session.questions.length-1) {
        if (mode === 'night' && session.finalCut?.enabled && !session.finalCut.completed && enterFinalCut(session)) {
          renderQuiz();
          focusHeading(activity);
          return;
        }
        session.complete = true;
      } else {
        session.index++;
      }
      if(mode==='daily')persistDaily(session);
      renderQuiz();
      focusHeading(activity);
    }

    function renderQuizResults(session) {
      const pointsMode = session.scoringMode === 'points';
      const hasFinalCut = Boolean(session.finalCut?.completed);
      const standingsData = computeStandings(session);
      const totalRegular = session.questions.reduce((sum, _, idx) => sum + earnedPointsAt(session, idx), 0);
      const totalMax = session.questions.reduce((sum, _, idx) => sum + maxPointsAt(session, idx), 0);
      const soloStanding = standingsData.standings[0];
      const totalEarned = hasFinalCut && soloStanding ? soloStanding.score : totalRegular;
      const count = session.questions.filter((question,index) => question.correct.key === session.answers[index]).length;
      const daily=mode==='daily';
      const multi = !daily && session.players?.length > 1;
      const paletteScopeLabel = mode === 'palette' ? (data.paletteScopes || []).find(([k]) => k === settings.palette.scope)?.[1] || 'All cinema' : '';
      const fragmentsScopeLabel = mode === 'fragments' ? (data.fragmentScopes || []).find(([k]) => k === settings.fragments.scope)?.[1] || 'All cinema' : '';
      const soloBest = !multi ? recordBest(mode, pointsMode ? totalEarned : count, pointsMode ? totalMax : session.questions.length) : null;
      const dailyStreakInfo = daily ? readDailyStreak() : null;
      const resultBadge = daily && dailyStreakInfo?.current > 0
        ? ` · ${dailyStreakInfo.current}-day streak`
        : (!multi && soloBest?.isNewBest && (pointsMode ? totalEarned : count) > 0 ? ' · New Best' : '');
      const nightMeta = mode === 'night' ? `${(session.nightTheme && session.nightTheme.id !== 'all' ? session.nightTheme.label + ' · ' : '')}${(session.nightModes || nightConfig.modes).length} Challenges${hasFinalCut ? ' · The Final Cut' : ''}` : '';
      const kickerMeta = (daily ? ' · Today’s Five'
        : mode === 'palette' ? ` · ${paletteScopeLabel}`
        : mode === 'fragments' ? ` · ${fragmentsScopeLabel}`
        : mode === 'night' ? ` · ${nightMeta}`
        : ['cast','badly','review','higher'].includes(mode) ? (hasCustomFilter(mode) ? ` · ${filterSummaryText(mode)}` : ' · Curated Pool')
        : (refinedQuestions ? ' · '+(difficulty==='challenge'?'Challenge':'Classic') : '')) + (multi ? ` · ${session.players.length} Players` : '') + resultBadge;
      const ptWord = n => (n === 1 ? 'pt' : 'pts');
      let headlineHtml = hasFinalCut
        ? esc(`${totalEarned} ${ptWord(totalEarned)}.`)
        : pointsMode ? esc(`${totalEarned} of ${totalMax} pts.`) : esc(`${count} of ${session.questions.length}.`);
      let sublineHtml = esc(
        daily ? 'Today’s Five is complete — five games, five films. Come back tomorrow.'
        : mode === 'palette' ? 'Five films read through colour and light.'
        : mode === 'fragments' ? 'Every film leaves something behind.'
        : mode === 'cast' ? 'Three faces. One film.'
        : mode === 'badly' ? 'Great films. Terrible explanations.'
        : mode === 'review' ? 'One review. Which film?'
        : mode === 'higher' ? 'Verified Letterboxd community ratings compared head to head.'
        : mode === 'night' && hasFinalCut && soloStanding
          ? `Regular rounds: ${soloStanding.regularScore} of ${totalMax} pts · Final Cut: ${soloStanding.finalCutDelta >= 0 ? '+' : '−'}${Math.abs(soloStanding.finalCutDelta)} ${ptWord(Math.abs(soloStanding.finalCutDelta))}.`
        : mode === 'night' ? 'A mixed Cinema Lab screening across multiple challenges.'
        : 'A little more of the archive to remember.'
      );
      let standingsMarkup = '';
      if (multi) {
        const {ranked, winners, topScore, isTie} = standingsData;
        const totalEach = session.perPlayer || Math.ceil(session.questions.length / session.players.length);
        const maxEach = ranked[0]?.maxTotal || totalEach;
        const unitText = hasFinalCut
          ? `${topScore} ${ptWord(topScore)}`
          : pointsMode ? `${topScore} of ${maxEach} pts` : `${topScore} of ${totalEach}`;
        headlineHtml = isTie ? 'It’s a tie.' : `<bdi>${esc(winners[0].name)}</bdi> wins.`;
        sublineHtml = isTie
          ? (winners.length === ranked.length
            ? `All ${ranked.length} players tied at ${esc(unitText)}.`
            : `${winners.map(w => `<bdi>${esc(w.name)}</bdi>`).join(' &amp; ')} tied for first at ${esc(unitText)}.`)
          : winners[0].tiebreakerWin
            ? `<bdi>${esc(winners[0].name)}</bdi> claimed 1st place in sudden-death tiebreaker at ${esc(unitText)}.`
            : `<bdi>${esc(winners[0].name)}</bdi> finished ahead with ${esc(unitText)}.`;
        standingsMarkup = `<div class="sr-versus-standings${hasFinalCut ? ' is-final-cut-leaderboard' : ''}" data-count="${ranked.length}" aria-label="Final standings">${ranked.map((player, rIdx) => {
          const isWinner = winners.some(w => w.index === player.index);
          const placeLabel = isWinner ? (isTie ? 'Tied · 1st' : player.tiebreakerWin ? 'Winner · Tiebreaker' : 'Winner') : ordinal(player.rank);
          const denom = hasFinalCut ? ptWord(player.score) : (pointsMode ? `/ ${player.maxTotal} pts` : `/ ${player.total}`);
          const fcNote = hasFinalCut
            ? `<small class="sr-standing-fc-note">Regular ${player.regularScore} · Final Cut ${player.finalCutDelta > 0 ? '+' + player.finalCutDelta : player.finalCutDelta < 0 ? '−' + Math.abs(player.finalCutDelta) : '±0'}</small>`
            : '';
          return `<div class="sr-standing-card${isWinner ? ' is-winner' : ''}" style="--rank-delay:${rIdx * 80}ms">
            <span class="sr-standing-rank">${esc(placeLabel)}</span>
            <strong class="sr-standing-name"><bdi>${esc(player.name)}</bdi></strong>
            <div class="sr-standing-score"><b>${player.score}</b><span>${esc(denom)}</span></div>
            ${fcNote}
            <div class="sr-standing-pips" aria-label="${player.score} ${hasFinalCut ? 'final points' : 'of ' + (pointsMode ? player.maxTotal + ' points' : player.total)}">${player.turns.map(t => `<i class="${t.fullHit ? 'is-hit' : t.match ? 'is-partial' : 'is-miss'}" aria-hidden="true"></i>`).join('')}</div>
          </div>`;
        }).join('')}</div>`;
      }
      let finalCutSummaryMarkup = '';
      if (hasFinalCut && session.finalCut?.challenges?.length) {
        const fc = session.finalCut;
        const players = session.players?.length ? session.players : ['Player 1'];
        const tbHistory = fc.tiebreaker?.history || [];
        finalCutSummaryMarkup = `<section class="sr-fc-results-recap" aria-label="The Final Cut summary">
          <div class="sr-fc-recap-head">
            <span class="screening-kicker">The Final Cut · Wager Finale</span>
            <small>No standard points awarded — wagers added on hit, deducted on miss</small>
          </div>
          <ol class="sr-fc-recap-list">
            ${fc.challenges.map((q, cIdx) => `<li class="sr-fc-recap-row">
              ${fc.answers[cIdx].every(answer => answer === null) ? '<span aria-hidden="true"></span>' : poster(q.film)}
              <div class="sr-fc-recap-copy">
                <span class="sr-result-player">Final Challenge ${cIdx + 1} · ${esc(q.nightModeLabel || q.marker)}</span>
                <strong>${fc.answers[cIdx].every(answer => answer === null) ? 'Skipped' : `${esc(q.answerKind === 'winner' ? q.correct.label : q.film.title)} <small>(${esc(q.film.year)})</small>`}</strong>
                <div class="sr-fc-recap-chips">
                  ${players.map((name, pIdx) => {
                    const delta = fc.deltas[cIdx][pIdx] || 0;
                    const hit = fc.answers[cIdx][pIdx] === q.correct.key;
                    const deltaText = delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '±0';
                    return `<span class="sr-fc-recap-chip ${hit ? 'is-hit' : 'is-miss'}"><bdi>${esc(name)}</bdi>: ${deltaText}</span>`;
                  }).join('')}
                </div>
              </div>
            </li>`).join('')}
            ${tbHistory.map(item => `<li class="sr-fc-recap-row is-tiebreaker">
              ${item.deferred ? '<span aria-hidden="true"></span>' : poster(item.question.film)}
              <div class="sr-fc-recap-copy">
                <span class="sr-result-player">Sudden-Death Tiebreaker · Round ${item.round} · ${esc(item.question.nightModeLabel || item.question.marker)}</span>
                <strong>${item.deferred ? 'Skipped' : `${esc(item.question.answerKind === 'winner' ? item.question.correct.label : item.question.film.title)} <small>(${esc(item.question.film.year)})</small>`}</strong>
                <div class="sr-fc-recap-chips">
                  ${item.contenders.map(pIdx => {
                    const hit = item.answers[pIdx] === item.question.correct.key;
                    return `<span class="sr-fc-recap-chip ${hit ? 'is-hit' : 'is-miss'}"><bdi>${esc(players[pIdx])}</bdi>: ${hit ? 'Hit' : 'Miss'}</span>`;
                  }).join('')}
                </div>
              </div>
            </li>`).join('')}
          </ol>
        </section>`;
      }
      activity.innerHTML = `${quizTopbar(session)}<div class="sr-results-header"><div><span class="screening-kicker">${nameOfMode[mode]}${esc(kickerMeta)}</span><h2 tabindex="-1">${headlineHtml}</h2><p>${sublineHtml}</p></div><div class="sr-result-actions"><p id="sr-result-save-status" role="status"></p><button type="button" class="sr-text-action" data-quiz-copy>Copy link</button><button type="button" class="${daily?'sr-primary':'sr-secondary'}" data-quiz-download><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M10 2v11m-4-4 4 4 4-4M3 14v3h14v-3" stroke-linecap="round" stroke-linejoin="round"/></svg>Download result</button>${daily?'':`<button type="button" class="sr-primary" data-quiz-replay>${multi ? 'Rematch' : 'Play again'}</button>`}</div></div>${standingsMarkup}${finalCutSummaryMarkup}<ol class="sr-result-list">${session.questions.map((question,index) => {
        const picked = question.choices?.find(choice => choice.key === session.answers[index]);
        const pts = earnedPointsAt(session, index);
        const match = pointsMode ? pts > 0 : question.correct.key === session.answers[index];
        const turn = multi ? turnInfo(session, index) : null;
        const modeChip = mode === 'night' && question.nightModeLabel
          ? question.nightModeLabel
          : daily && question.dailyModeLabel
            ? question.dailyModeLabel
            : '';
        const playerTag = turn
          ? `<span class="sr-result-player"><bdi>${esc(turn.playerName)}</bdi> · R${turn.playerRound}${modeChip ? ` · ${esc(modeChip)}` : ''}</span>`
          : (modeChip ? `<span class="sr-result-player">${esc(modeChip)}</span>` : '');
        const statusText = pointsMode
          ? (pts > 0 ? `+${pts} ${pts === 1 ? 'pt' : 'pts'}` : (session.answers[index] === null ? 'Skipped · 0' : '0 pts'))
          : (match ? 'Correct' : picked ? 'Missed' : 'Skipped');
        if (mode === 'night' && session.answers[index] === null) return `<li><span aria-hidden="true"></span><div>${playerTag}<strong>Skipped</strong><p>Returned to the question bank</p></div><span class="sr-result-status">0 pts</span></li>`;
        const filmTitleLink = f => f.inArchive ? `<a href="${esc(f.href)}">${esc(f.title)}</a>` : esc(f.title);
        if (question.answerKind === 'fragments') {
          const entry = question.fragmentEntry;
          const fState = session.fragmentStates?.[index];
          const titleMarkup = entry?.inArchive ? `<a href="${esc(question.film.href)}">${esc(question.film.title)}</a>` : esc(question.film.title);
          const clueSummary = question.clues.map(c => c.type === 'word' ? c.value : c.type === 'emoji' ? `${c.value} ${c.label || ''}`.trim() : (c.label || c.value)).join(' · ');
          const stageDetail = fState?.solved
            ? (daily ? 'Solved' : (pts === 4 ? 'Fragment I' : pts === 3 ? 'Fragment II' : pts === 2 ? 'Fragment III' : 'Choices'))
            : (fState?.skipped ? 'Skipped' : 'Unsolved');
          return `<li class="sr-fragments-result-row">${poster(question.film)}<div>${playerTag}<strong>${titleMarkup}</strong><p>${esc(question.film.year)} · ${esc(stageDetail)} · ${esc(clueSummary)}</p></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
        }
        if (question.answerKind === 'higher') {
          const left = question.leftFilm, right = question.rightFilm;
          return `<li>${poster(right)}<div>${playerTag}<strong>${filmTitleLink(right)} (${esc(right.year)}) · ★ ${right.rating.toFixed(2)}</strong><p>vs ${esc(left.title)} (${esc(left.year)}) · ★ ${left.rating.toFixed(2)}${!match && picked ? ` · Picked ${esc(picked.label)}` : ''}</p></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
        }
        if (question.answerKind === 'cast') {
          const actors = (question.actors || []).map(a => a.name).join(', ');
          return `<li>${poster(question.film)}<div>${playerTag}<strong>${filmTitleLink(question.film)}</strong><p>${esc(question.film.year)} · ${esc(actors)}${!match && picked ? ` · Chose ${esc(picked.label)}` : ''}</p></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
        }
        if (question.answerKind === 'badly' || question.answerKind === 'review') {
          const note = question.answerKind === 'badly' ? question.tag : (question.tone || 'Editorial clue');
          return `<li>${poster(question.film)}<div>${playerTag}<strong>${filmTitleLink(question.film)}</strong><p>${esc(question.film.year)} · ${esc(note)}${!match && picked ? ` · Chose ${esc(picked.label)}` : ''}</p></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
        }
        if (question.answerKind === 'winner') return `<li>${poster(question.film)}<div>${playerTag}<strong><a href="${esc(question.award.href)}">${esc(question.award.name)}</a></strong><p>${esc(question.correct.label)} · ${esc(question.marker)}${!match && picked?` · Chose ${esc(picked.label)}`:''}</p></div><span class="sr-result-status${match?' is-match':''}">${esc(statusText)}</span></li>`;
        if(question.answerKind==='pair')return `<li>${poster(question.film)}<div>${playerTag}<strong>${question.films.map(film=>`<a href="${esc(film.href)}">${esc(film.title)}</a>`).join(' &amp; ')}</strong><p>${esc(question.correct.label)}${!match&&picked?` · Chose ${esc(picked.label)}`:''}</p></div><span class="sr-result-status${match?' is-match':''}">${esc(statusText)}</span></li>`;
        if (question.answerKind === 'palette') {
          const entry = question.paletteEntry;
          const artMarkup = question.film.poster ? poster(question.film) : paletteEmblem(entry);
          const credits = [question.film.year, question.thread?.label || (entry.director && `Dir. ${entry.director}`), !match && picked && `${multi ? 'Chose' : 'You chose'} ${picked.label}`].filter(Boolean).join(' · ');
          const titleMarkup = entry.inArchive ? `<a href="${esc(question.film.href)}">${esc(question.film.title)}</a>` : esc(question.film.title);
          return `<li class="sr-palette-result-row">${artMarkup}<div class="sr-palette-result-copy">${playerTag}<strong>${titleMarkup}</strong><p>${esc(credits)}</p><canvas class="sr-palette-result-strip" data-result-stripes="${esc(entry.stripes)}" width="360" height="12" aria-hidden="true"></canvas></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
        }
        return `<li>${poster(question.film)}<div>${playerTag}<strong><a href="${esc(question.film.href)}">${esc(question.film.title)}</a></strong><p>${['composer','detail','credit'].includes(question.answerKind) ? `${esc(question.correct.label)}${!match && picked ? ` · ${multi ? 'Chose' : 'You chose'} ${esc(picked.label)}` : ''}` : !match && picked ? `${multi ? 'Chose' : 'You chose'} ${esc(picked.label)}` : `${esc(question.film.year)}`}</p></div><span class="sr-result-status${match ? ' is-match' : ''}">${esc(statusText)}</span></li>`;
      }).join('')}</ol>`;
      for (const strip of $$('[data-result-stripes]', activity)) paintPaletteCanvas(strip, strip.dataset.resultStripes, false);
      if(research){
        const hint=mode==='frame'&&research.hintResult(session);
        if(hint)$('.sr-results-header > div > p',activity)?.append(' '+hint);
        if(daily)activity.insertAdjacentHTML('beforeend',research.resultBridge(session,mode));
      }
      bindQuizToolbar();
      $('[data-quiz-copy]', activity)?.addEventListener('click', () => {
        const mf = getModeFilter(mode);
        const linkParams = mode === 'night'
          ? {mode: 'night', theme: nightConfig.theme}
          : {mode, source: mf.source, collection: mf.collection, genre: mf.genre, director: mf.director, format: mf.format, tier: mf.castTier, gap: mf.ratingGap, lens: mode === 'frame' && mf.visualLens !== 'frame' ? mf.visualLens : ''};
        copyChallengeLink(linkParams, $('#sr-result-save-status', activity));
      });
      $('[data-quiz-replay]',activity)?.addEventListener('click', () => { currentSession(true); renderQuiz(); focusHeading(activity); });
      $('[data-quiz-download]',activity)?.addEventListener('click',async event=>{
        const button=event.currentTarget,status=$('#sr-result-save-status',activity), quizName=nameOfMode[mode];
        button.disabled=true;status.textContent='Preparing image…';
        try{
          const baseLevel = daily ? `Daily Mix · Today’s Five · ${session.date}`
            : mode === 'palette' ? paletteScopeLabel
            : mode === 'fragments' ? fragmentsScopeLabel
            : ['cast','badly','review','higher'].includes(mode) ? 'Curated Pool'
            : mode === 'night' ? `${(session.nightModes || nightConfig.modes).length} Challenges · ${session.perPlayer || nightConfig.rounds} Rounds${hasFinalCut ? ' · The Final Cut' : ''}`
            : (difficulty === 'challenge' ? 'Challenge' : 'Classic');
          const level = baseLevel + (multi ? ` · ${session.players.length} Players` : '');
          const assisted=mode==='frame'&&research?.hintResult(session);
          const blob=await createQuizResultCard(session,quizName,assisted?level+' · Second look':level);
          const url=URL.createObjectURL(blob);
          const anchor=document.createElement('a');anchor.href=url;anchor.download=daily?`TS-Archive-Daily-Mix-${session.date}.png`:`TS-Archive-${quizName.replace(/\s+/g,'-')}-Result.png`;document.body.append(anchor);anchor.click();anchor.remove();
          setTimeout(()=>URL.revokeObjectURL(url),3000);status.textContent='Image ready.';
        }catch{status.textContent='Could not save the image. Please try again.';}
        finally{button.disabled=false;}
      });
    }

    function edition() { return archive.ballotEditions.get(ballotEditionId) || archive.ballotEditions.values().next().value; }
    function record() { return records[edition().id]; }
    function ballotToolbar(current, count, review) {
      return `<div class="sr-ballot-toolbar"><div class="sr-segment" role="group" aria-label="Ballot edition">${[...archive.ballotEditions.values()].map(item => `<button type="button" data-ballot-edition="${esc(item.id)}" aria-pressed="${item.id === current.id}">${esc(item.period)}</button>`).join('')}</div><div><span class="sr-ballot-count" aria-live="polite">${count} of ${current.awards.length} picked</span>${!review ? `<button type="button" class="sr-secondary" data-ballot-review${count ? '' : ' disabled'}>Review picks</button>` : ''}</div></div>`;
    }

    function candidateMarkup(candidate, current) {
      return `<button type="button" class="sr-ballot-choice" data-ballot-pick="${esc(candidate.key)}" aria-pressed="${current === candidate.key}"><span class="sr-ballot-posters${candidate.films.length > 1 ? ' is-portfolio' : ''}">${candidate.films.slice(0,4).map(film => poster(film,'sr-ballot-poster')).join('') || '<span class="sr-ballot-poster sr-poster-placeholder" aria-hidden="true"></span>'}</span><span class="sr-ballot-entry"><strong>${esc(candidate.title)}</strong>${candidate.detail ? `<small>${esc(candidate.detail)}</small>` : ''}</span><span class="sr-pick-radio" aria-hidden="true"></span></button>`;
    }

    function bindEditionButtons() {
      for (const button of $$('[data-ballot-edition]',activity)) button.addEventListener('click', () => {
        const next = button.dataset.ballotEdition;
        if (!archive.ballotEditions.has(next) || ballotEditionId === next) return;
        ballotEditionId = next;
        ballotView = 'vote'; confirmClear = false;
        persistBallot();
        renderBallot();
        $(`[data-ballot-edition="${next}"]`,activity)?.focus({preventScroll:true});
      });
    }

    function renderBallot() {
      const current = edition(), saved = record();
      if (!current || !saved || !current.awards.length) { activity.innerHTML = '<p class="sr-empty">There are no alternate ballot categories in this edition yet.</p>'; return; }
      if (ballotView === 'review') { renderBallotReview(current,saved); return; }
      let index = current.awards.findIndex(award => award.id === saved.cursor);
      if (index < 0) index = 0;
      const award = current.awards[index];
      const voted = saved.votes[award.id];
      const count = Object.keys(saved.votes).length;
      activity.innerHTML = `<div class="sr-ballot" data-decade="${current.id.slice(0,4)}">${ballotToolbar(current,count,false)}
        <div class="sr-ballot-heading"><div><p class="screening-kicker">${esc(award.chapter || 'The awards')}</p><h2 tabindex="-1">${esc(award.name)}</h2></div>${select('Category','sr-ballot-category',current.awards.map(item => [item.id, item.name + (saved.votes[item.id] ? ' · Picked' : '')]),award.id)}</div>
        <div class="sr-ballot-grid" role="group" aria-label="Choose your winner">${award.candidates.map(candidate => candidateMarkup(candidate,voted)).join('')}</div>
        <div class="sr-ballot-actions"><button type="button" class="sr-secondary" data-ballot-prev${index ? '' : ' disabled'}>Previous</button><div><button type="button" class="sr-text-action" data-ballot-remove hidden>Clear choice</button><button type="button" class="sr-primary" data-ballot-next>${index === current.awards.length-1 ? 'Review ballot' : voted ? 'Next' : 'Skip'}</button></div></div>
        <p class="sr-ballot-note">${storageAvailable ? 'Your choices are stored on this device only.' : 'Your choices are kept for this visit.'} The archive’s original picks remain unchanged.</p></div>`;
      bindEditionButtons();
      $('#sr-ballot-category',activity).addEventListener('change',event => {
        saved.cursor = event.target.value; persistBallot(); renderBallot(); $('#sr-ballot-category',activity)?.focus({preventScroll:true});
      });
      function setPick(key) {
        if (key && !award.candidates.some(candidate => candidate.key === key)) return;
        if (key) saved.votes[award.id] = key;
        else delete saved.votes[award.id];
        persistBallot();
        refreshBallotPick();
      }
      function refreshBallotPick() {
        const pick = saved.votes[award.id];
        for (const button of $$('[data-ballot-pick]',activity)) button.setAttribute('aria-pressed',String(button.dataset.ballotPick === pick));
        const number = Object.keys(saved.votes).length;
        $('.sr-ballot-count',activity).textContent = `${number} of ${current.awards.length} picked`;
        $('[data-ballot-review]',activity).disabled = !number;
        $('[data-ballot-remove]',activity).hidden = !pick;
        if (index !== current.awards.length-1) $('[data-ballot-next]',activity).textContent = pick ? 'Next' : 'Skip';
        const selected = $('#sr-ballot-category',activity).selectedOptions[0];
        selected.textContent = award.name + (pick ? ' · Picked' : '');
        $('.sr-ballot-note',activity).textContent = `${storageAvailable ? 'Your choices are stored on this device only.' : 'Your choices are kept for this visit.'} The archive’s original picks remain unchanged.`;
      }
      for (const button of $$('[data-ballot-pick]',activity)) button.addEventListener('click',() => setPick(button.dataset.ballotPick));
      $('[data-ballot-remove]',activity).addEventListener('click',() => setPick(null));
      const review = () => { ballotView = 'review'; confirmClear = false; persistBallot(); renderBallot(); focusHeading(activity); };
      $('[data-ballot-review]',activity).addEventListener('click',review);
      $('[data-ballot-prev]',activity).addEventListener('click',() => { if (index > 0) { saved.cursor = current.awards[index-1].id; persistBallot(); renderBallot(); focusHeading(activity); } });
      $('[data-ballot-next]',activity).addEventListener('click',() => {
        if (index >= current.awards.length-1) review();
        else { saved.cursor = current.awards[index+1].id; persistBallot(); renderBallot(); focusHeading(activity); }
      });
      refreshBallotPick();
    }

    function summaryPick(candidate, label) {
      return `<div><span class="sr-summary-mobile-label">${label}</span><div class="sr-summary-pick">${poster(candidate.films[0])}<div><strong>${esc(candidate.title)}</strong>${candidate.detail ? `<small>${esc(candidate.detail)}</small>` : ''}</div></div></div>`;
    }

    function renderBallotReview(current,saved) {
      const summary = data.ballotSummary(current, saved);
      activity.innerHTML = `<div class="sr-ballot" data-decade="${current.id.slice(0,4)}">${ballotToolbar(current,summary.total,true)}
        <div class="sr-results-header"><div><p class="screening-kicker">${esc(current.period)} · The alternate ballot</p><h2 tabindex="-1">Your ballot.</h2><p>${summary.total ? `${summary.total} ${summary.total === 1 ? 'choice' : 'choices'} · ${summary.matches} shared with the archive` : 'You haven’t made any choices yet.'}</p></div><button type="button" class="sr-secondary" data-ballot-edit>${summary.total ? 'Edit choices' : 'Start choosing'}</button></div>
        ${summary.total ? `<div class="sr-ballot-summary" aria-label="Your choices compared with the archive"><div class="sr-summary-heading"><span>Category</span><span>Your choice</span><span>Archive choice</span></div>${summary.rows.map(({award,picked,archive:original,match}) => `<div class="sr-summary-row"><a class="sr-summary-category" href="${esc(award.href)}">${esc(award.name)}${match ? '<span class="sr-summary-match">Same choice</span>' : ''}</a>${summaryPick(picked,'Your choice')}${summaryPick(original,'Archive choice')}</div>`).join('')}</div>
        <div class="sr-summary-actions"><button type="button" class="sr-primary" data-ballot-download title="Save only your picks with film posters">Save my ballot</button><button type="button" class="sr-text-action" data-ballot-reset>${confirmClear ? 'Keep choices' : 'Clear choices'}</button><p class="sr-download-status" role="status" hidden></p></div>${confirmClear ? `<div class="sr-reset-confirm"><span>Clear your picks for ${esc(current.period)}?</span><button type="button" class="sr-secondary" data-ballot-confirm-clear>Clear this ballot</button></div>` : ''}` : ''}</div>`;
      bindEditionButtons();
      $('[data-ballot-edit]',activity).addEventListener('click',() => { ballotView = 'vote'; confirmClear = false; renderBallot(); focusHeading(activity); });
      $('[data-ballot-reset]',activity)?.addEventListener('click',() => { confirmClear = !confirmClear; renderBallot(); $('[data-ballot-reset]',activity)?.focus({preventScroll:true}); });
      $('[data-ballot-confirm-clear]',activity)?.addEventListener('click',() => {
        records[current.id] = data.cleanBallot(current,null); persistBallot(); ballotView = 'vote'; confirmClear = false; renderBallot(); focusHeading(activity);
      });
      const save = $('[data-ballot-download]',activity);
      save?.addEventListener('click', async () => {
        const message = $('.sr-download-status',activity);
        save.disabled = true;
        message.hidden = false; message.textContent = 'Preparing your image…';
        try {
          const blob = await createBallotCard(current,summary);
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url; link.download = `TS-Archive-My-Ballot-${current.id}.png`;
          document.body.append(link); link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(url),15000);
          message.textContent = 'Your ballot image, with your choices only, is ready to share.';
        } catch { message.textContent = 'The image could not be saved. Please try again.'; }
        finally { save.disabled = false; }
      });
    }

    function namedFrame(entry, className = '', lazy = false, sizes = lazy ? '(max-width: 680px) 46vw, 320px' : '(max-width: 680px) 94vw, (min-width: 1440px) 1050px, 84vw') {
      const {film,frame} = entry;
      return `<img class="${className}" ${imageAttrs(frame.path,sizes,lazy?320:960)} width="${frame.width}" height="${frame.height}" alt="${esc(film.title)}" loading="${lazy?'lazy':'eager'}" decoding="async"${lazy?'':' fetchpriority="high"'}>`;
    }

    function renderMatchup() {
      if (matchupRound.complete) { renderMatchupResults(); return; }
      const {index,order,choices}=matchupRound, pair=matchupPairs.get(order[index]);
      if (!pair) { activity.innerHTML='<p class="sr-empty">More cinematic matchups are coming.</p>'; return; }
      const chosen=choices[pair.id];
      const last=index===order.length-1;
      const pct = Math.round(100 * (index + 1) / order.length);
      const cardMarkup = (entry, idx) => `<button type="button" class="sr-match-choice" data-match-choice="${esc(entry.film.key)}" aria-pressed="${chosen===entry.film.key}">
        <span class="sr-match-image">
          ${namedFrame(entry,'',false,'(max-width: 680px) 94vw, 45vw')}
          <span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span>
          <span class="sr-match-check" aria-hidden="true">✓</span>
        </span>
        <span class="sr-match-copy">
          <span><strong>${esc(entry.film.title)}</strong><small>${esc(entry.film.year)}</small></span>
          <span class="sr-match-mark" aria-hidden="true"></span>
        </span>
      </button>`;
      activity.innerHTML = `<div class="sr-matchup">
        <div class="sr-match-topbar">
          <span class="screening-kicker">${esc(pair.theme)}</span>
          <div class="sr-match-prog" role="progressbar" aria-label="Matchup progress" aria-valuemin="1" aria-valuemax="${order.length}" aria-valuenow="${index+1}">
            <span class="sr-match-prog-track" aria-hidden="true"><span style="--progress:${pct}%"></span></span>
            <span class="sr-match-prog-count"><b>${String(index + 1).padStart(2, '0')}</b><span>/${String(order.length).padStart(2, '0')}</span></span>
          </div>
        </div>
        <div class="sr-matchup-heading sr-match-editorial-head">
          <h2 tabindex="-1">${esc(pair.prompt)}</h2>
        </div>
        <div class="sr-match-stage" role="group" aria-label="Choose between two films">
          ${cardMarkup(pair.entries[0], 0)}
          <span class="sr-match-or" aria-hidden="true">or</span>
          ${pair.entries[1] ? cardMarkup(pair.entries[1], 1) : ''}
        </div>
        <div class="sr-match-footer">
          <button type="button" class="sr-secondary" data-match-prev${index===0?' disabled':''}>Previous</button>
          <span class="sr-quiz-hint" aria-hidden="true">1–2 to choose</span>
          <div class="sr-match-buttons"><button type="button" class="sr-text-action" data-match-finish hidden>Finish round</button><button type="button" class="sr-primary" data-match-next>${last?'See my results':'Skip'}</button></div>
        </div>
      </div>`;
      function updateChoice() {
        const selected = choices[pair.id];
        for (const button of $$('[data-match-choice]',activity)) button.setAttribute('aria-pressed',String(button.dataset.matchChoice===selected));
        const film = pair.entries.find(entry=>entry.film.key===selected)?.film;
        $('[data-match-next]',activity).textContent = last ? 'See my results' : film?'Next →':'Skip';
        $('[data-match-finish]',activity).hidden = last || Object.keys(choices).length<4;
      }
      for (const button of $$('[data-match-choice]',activity)) button.addEventListener('click',()=>{
        const key=button.dataset.matchChoice;
        if (choices[pair.id]===key) delete choices[pair.id]; else choices[pair.id]=key;
        persistMatchup();updateChoice();
      });
      $('[data-match-prev]',activity).addEventListener('click',()=>{if(index>0){matchupRound.index--;persistMatchup();renderMatchup();focusHeading(activity);}});
      const finish=()=>{matchupRound.complete=true;persistMatchup();renderMatchupResults();focusHeading(activity);};
      $('[data-match-finish]',activity).addEventListener('click',finish);
      $('[data-match-next]',activity).addEventListener('click',()=>{
        if (last) {finish();return;}
        matchupRound.index++;persistMatchup();
        renderMatchup();focusHeading(activity);
      });
      updateChoice();
      round2?.stageCut(activity,`matchup:${pair.id}:${index}`,'.sr-matchup-heading h2');
    }

    function renderMatchupResults() {
      releaseTasteCard();
      const summary=data.matchupSummary(archive,matchupRound);
      const {profile, representative, traits, picks, recommendations, total, eligible}=summary;
      if (!profile) {
        activity.innerHTML=`<div class="sr-results-header"><div><p class="screening-kicker">This or That</p><h2 tabindex="-1">Your cinema awaits.</h2><p>You skipped every pairing. Make a few choices to discover your cinematic taste.</p></div><button type="button" class="sr-primary" data-taste-review>Return to the pairings</button></div>`;
      } else {
        const film=representative.film,frame=representative.frame;
        activity.innerHTML=`<article class="sr-taste-result" aria-label="Your cinematic taste">
          <div class="sr-taste-hero"><div class="sr-taste-hero-art" aria-hidden="true"><img ${imageAttrs(frame.path,'(max-width: 680px) 94vw, 920px',960)} width="${frame.width}" height="${frame.height}" alt=""></div><div class="sr-taste-hero-copy"><p class="screening-kicker">Your cinematic taste · ${total} ${total===1?'choice':'choices'}</p><h2 tabindex="-1">${esc(profile.title)}.</h2><p>${total<4?'A first impression. ':''}${esc(profile.description)}</p><div class="sr-taste-signature">${traits.map(trait=>`<span>${esc(trait.label)}</span>`).join('')}</div></div><a class="sr-taste-cover-credit" href="${esc(film.href)}">${esc(film.title)} · ${esc(film.year)}</a></div>
          <div class="sr-taste-actions"><button type="button" class="sr-primary" data-taste-download aria-controls="sr-taste-export" aria-expanded="false">Save my taste card</button><button type="button" class="sr-secondary" data-taste-review>Review choices</button><button type="button" class="sr-text-action" data-taste-restart>Start another round</button><p class="sr-download-status" role="status" hidden></p></div>
          <section class="sr-taste-export" id="sr-taste-export" aria-label="Your shareable taste card" hidden><img alt="Your shareable cinematic taste card"><div><h3>Take your cinema with you.</h3><p>Your taste profile and every film you picked, with its poster.</p><a class="sr-primary" download="TS-Archive-My-Cinematic-Taste.png">Download PNG</a><button type="button" class="sr-text-action" data-taste-close>Close preview</button></div></section>
          <section class="sr-taste-section"><div class="sr-taste-section-heading"><h3>What stays with you.</h3><p>A reading of the films you picked.</p></div><div class="sr-taste-traits">${traits.map(trait=>`<div class="sr-taste-trait"><a href="${esc(trait.evidence.film.href)}" aria-label="Open ${esc(trait.evidence.film.title)}">${poster(trait.evidence.film)}</a><div><strong>${esc(trait.label)}</strong><p>${esc(trait.evidence.taste.note)}</p><small>In your choices: <a href="${esc(trait.evidence.film.href)}">${esc(trait.evidence.film.title)}</a></small></div></div>`).join('')}</div></section>
          ${recommendations.length?`<section class="sr-taste-section"><div class="sr-taste-section-heading"><h3>For your watchlist.</h3><p>Other films from the archive, inspired by your taste.</p></div><div class="sr-taste-recommendations">${recommendations.map(({film:recommended,trait,note,evidence})=>`<a class="sr-taste-recommendation" href="${esc(recommended.href)}">${poster(recommended)}<div><span class="sr-taste-rec-label">${esc(trait.label)}</span><strong>${esc(recommended.title)}</strong><small>${esc(recommended.year)}</small><p>${esc(note || evidence.join(' · ') || trait.short)}</p></div></a>`).join('')}</div></section>`:''}
          <details class="sr-taste-picks"${total<=4?' open':''}><summary><span>Your selections <small>${total}</small></span>${chevron(1)}</summary><div class="sr-taste-picked-grid">${picks.map(pick=>`<a href="${esc(pick.film.href)}" class="sr-taste-pick">${poster(pick.film)}<div><strong>${esc(pick.film.title)}</strong><small>${esc(pick.film.year)} · ${esc(pick.pair.theme)}</small></div></a>`).join('')}</div></details>
          <p class="sr-match-note">A playful reading of ${total} ${total===1?'selection':'selections'} from ${eligible} pairings — not a personality test. Your choices stay on this device.</p></article>`;
      }
      if(profile&&research)activity.insertAdjacentHTML('beforeend',research.bulkBridge(picks,'This or That','Keep my choices'));
      $('[data-taste-review]',activity)?.addEventListener('click',()=>{releaseTasteCard();matchupRound.complete=false;matchupRound.index=0;persistMatchup();renderMatchup();focusHeading(activity);});
      $('[data-taste-restart]',activity)?.addEventListener('click',()=>{releaseTasteCard();matchupRound=data.cleanMatchupRound(archive,null,Math.random,false);persistMatchup();renderMatchup();focusHeading(activity);});
      const save=$('[data-taste-download]',activity);
      save?.addEventListener('click',async()=>{
        const message=$('.sr-download-status',activity);
        const panel=$('#sr-taste-export',activity);
        if(tasteCardURL){panel.hidden=false;save.setAttribute('aria-expanded','true');return;}
        save.disabled=true;message.hidden=false;message.textContent='Preparing your image…';
        try {
          const blob=await createTasteCard(summary);
          if(!save.isConnected)return;
          tasteCardURL=URL.createObjectURL(blob);
          $('img',panel).src=tasteCardURL;
          $('a[download]',panel).href=tasteCardURL;
          panel.hidden=false;save.setAttribute('aria-expanded','true');
          message.textContent='Your taste card is ready. Download the PNG below.';
        } catch {message.textContent='Your card could not be prepared. Please try again.';}
        finally {save.disabled=false;}
      });
      $('[data-taste-close]',activity)?.addEventListener('click',()=>{$('#sr-taste-export',activity).hidden=true;save.setAttribute('aria-expanded','false');$('.sr-download-status',activity).hidden=true;save.focus({preventScroll:true});});
    }

    const chevron = direction => `<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction<0?'M12.5 4.5 7 10l5.5 5.5':'M7.5 4.5 13 10l-5.5 5.5'}"/></svg>`;

    function updateJourneyLocation() {
      try {
        const url=new URL(location.href);
        if(journeyId)url.searchParams.set('journey',journeyId);else url.searchParams.delete('journey');
        if(editorialJourneys?.enabled()) {
          const entry=archive.journeys.find(item=>item.id===journeyId)?.entries[journeyIndex];
          if(entry)url.searchParams.set('shot',entry.film.slug);else url.searchParams.delete('shot');
        }
        history.replaceState(history.state,'',url);
      } catch {}
    }

    function renderJourneys(fade = false, restoreFocus = '') {
      const journey = archive.journeys.find(item=>item.id===journeyId);
      const curated=editorialJourneys?.enabled();
      document.body.classList.toggle('ts-journey-active',Boolean(curated&&journey));
      setJourneyDirectoryCover(!journey);
      if (!journey) {
        activity.innerHTML = `<div class="sr-journey-grid${curated?' ts-journey-grid':''}" aria-label="Film journeys">${archive.journeys.map(item=>`<button type="button" class="sr-journey-tile" data-open-journey="${esc(item.id)}"><span class="sr-journey-cover">${namedFrame(item.entries[0],'',true,'(max-width: 860px) 46vw, (min-width: 2400px) 600px, 29vw')}</span><span class="sr-journey-tile-copy"><strong>${esc(item.title)}</strong><small>${esc(item.description)}</small></span></button>`).join('')}</div>`;
        for (const button of $$('[data-open-journey]',activity)) button.addEventListener('click',()=>{journeyId=button.dataset.openJourney;journeyIndex=0;updateJourneyLocation();renderJourneys();focusHeading(activity);});
        if(restoreFocus){
          const previous=$(restoreFocus,activity);
          previous?.focus({preventScroll:true});
          previous?.scrollIntoView({block:'nearest',behavior:'instant'});
        }
        return;
      }
      journeyIndex=Math.max(0,Math.min(journey.entries.length-1,journeyIndex));
      const entry=journey.entries[journeyIndex];
      const back='<button type="button" class="sr-text-action" data-journey-back>All journeys</button>';
      const controls=`<div class="sr-journey-nav"><button type="button" class="sr-journey-control" data-journey-step="-1" aria-label="Previous film" title="Previous film"${journeyIndex===0?' disabled':''}>${chevron(-1)}</button><button type="button" class="sr-journey-control" data-journey-step="1" aria-label="Next film" title="Next film"${journeyIndex===journey.entries.length-1?' disabled':''}>${chevron(1)}</button></div>`;
      if(curated){
        const filmHref=esc(editorialJourneys.filmHref(journey,entry));
        const titleLink=round2?.enabled('15')?`<a class="ts-journey-title-link" href="${filmHref}" title="Open ${esc(entry.film.title)}">${esc(entry.film.title)}</a>`:esc(entry.film.title);
        const filmAction=round2?.enabled('15')?'':`<a href="${filmHref}" class="ts-journey-film-link">Film file <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="2.5" width="13" height="15" rx="1.5"/><path d="M7 7h6M7 10h6M7 13h4"/></svg></a>`;
        activity.innerHTML=`<div class="sr-journey-detail ts-journey-detail"><div class="sr-journey-heading ts-journey-heading"><div>${back}<h2 tabindex="-1">${esc(journey.title)}</h2><p>${esc(journey.description)}</p></div></div>
          <div class="sr-journey-stage${fade?' sr-journey-fade':''}" aria-label="${esc(entry.film.title)} still">${namedFrame(entry)}</div>
          <div class="ts-journey-reading"><div class="ts-journey-reading-copy"><div><h3 lang="en">${titleLink}</h3><span>${esc(entry.film.year)}</span></div><p>${esc(entry.editorialNote||journey.description)}</p></div><div class="ts-journey-actions">${filmAction}${controls}</div></div>
          <div class="sr-journey-reel ts-journey-reel" role="group" aria-label="Films in this journey">${journey.entries.map((item,index)=>`<button type="button" data-journey-frame="${index}" aria-label="${esc(item.film.title)}" title="${esc(item.film.title)}" aria-pressed="${journeyIndex===index}"><span class="ts-journey-thumb">${namedFrame(item,'',true)}</span><span class="ts-journey-thumb-title">${esc(item.film.title)}</span></button>`).join('')}</div>
          <div class="ts-journey-foot"><a href="index.html?topic=${encodeURIComponent(journey.mood||'Atmosphere')}#moods">Explore ${esc(journey.mood||'Atmosphere')} in the archive</a></div></div>`;
      }else activity.innerHTML=`<div class="sr-journey-detail"><div class="sr-journey-heading"><div>${back}<h2 tabindex="-1">${esc(journey.title)}</h2><p>${esc(journey.description)}</p></div></div>
        <div class="sr-journey-stage${fade?' sr-journey-fade':''}" aria-label="${esc(entry.film.title)} still">${namedFrame(entry)}</div>
        <div class="sr-journey-caption"><div><strong>${esc(entry.film.title)}</strong><small>${esc(entry.film.year)}</small><a href="${esc(entry.film.href)}">Open film</a></div>${controls}</div>
        <div class="sr-journey-reel" role="group" aria-label="Films in this journey">${journey.entries.map((item,index)=>`<button type="button" data-journey-frame="${index}" aria-label="${esc(item.film.title)}" title="${esc(item.film.title)}" aria-pressed="${journeyIndex===index}">${namedFrame(item,'',true)}</button>`).join('')}</div></div>`;
      $('[data-journey-back]',activity).addEventListener('click',()=>{const previous=journeyId;journeyId='';journeyIndex=0;updateJourneyLocation();renderJourneys(false,curated?`[data-open-journey="${previous}"]`:'');if(!curated)focusHeading(activity);});
      for(const button of $$('[data-journey-step]',activity)) button.addEventListener('click',()=>stepJourney(Number(button.dataset.journeyStep),`[data-journey-step="${button.dataset.journeyStep}"]`));
      for(const button of $$('[data-journey-frame]',activity)) button.addEventListener('click',()=>{
        const next=Number(button.dataset.journeyFrame);if(next!==journeyIndex){journeyIndex=next;if(curated)updateJourneyLocation();renderJourneys(true,`[data-journey-frame="${next}"]`);}
      });
      if(restoreFocus) $(restoreFocus,activity)?.focus({preventScroll:true});
      if(curated){
        const rail=$('.ts-journey-reel',activity),selected=$('[data-journey-frame][aria-pressed="true"]',rail);
        if(selected&&rail.scrollWidth>rail.clientWidth){const a=selected.getBoundingClientRect(),b=rail.getBoundingClientRect();if(a.right>b.right)rail.scrollLeft+=a.right-b.right+4;else if(a.left<b.left)rail.scrollLeft+=a.left-b.left-4;}
      }
      const stage=$('.sr-journey-stage',activity);
      const fileLink=$('.ts-journey-title-link, .ts-journey-film-link, .sr-journey-caption a',activity);
      if(fileLink)window.ArchiveContinuity?.prefetch(fileLink.href,fileLink);
      let touch;
      stage.addEventListener('touchstart',event=>{touch=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY,id:event.touches[0].identifier}:null;},{passive:true});
      stage.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
      stage.addEventListener('touchend',event=>{const start=touch;touch=null;const end=start&&[...event.changedTouches].find(item=>item.identifier===start.id);if(!end)return;const x=end.clientX-start.x,y=end.clientY-start.y;if(Math.abs(x)>=45&&Math.abs(x)>Math.abs(y)*1.4)stepJourney(x<0?1:-1);},{passive:true});
      const next=journey.entries[journeyIndex+1];
      if(next&&!navigator.connection?.saveData){const displayWidth=Math.min(innerWidth*.84,1050);asset.preload(asset.select(imageMedia,next.frame.path,displayWidth).src,'low');}
    }

    function stepJourney(direction,restoreFocus='') {
      const journey=archive.journeys.find(item=>item.id===journeyId);
      const next=journeyIndex+direction;
      if(!journey||next<0||next>=journey.entries.length)return;
      journeyIndex=next;
      if(editorialJourneys?.enabled())updateJourneyLocation();
      renderJourneys(true,restoreFocus);
    }

    function renderActivity() {
      if(mode!=='journeys'){document.body.classList.remove('ts-journey-active');setJourneyDirectoryCover(false);}
      const sp=new URLSearchParams(location.search);
      setThreadsDirectoryCover(mode==='threads'&&!sp.get('person')&&!sp.get('credit')&&!sp.get('film'));
      setPaletteIntroCover(mode==='palette'&&!paletteStarted);
      setFragmentsIntroCover(mode==='fragments'&&!fragmentsStarted);
      setNightIntroCover(mode==='night'&&!nightStarted);
      research?.enter(mode);
      if(researchModes.has(mode)&&research){research.render(mode);return;}
      if (mode === 'ballot') renderBallot();
      else if (mode === 'matchup') renderMatchup();
      else if (mode === 'ranking') {
        const sg = getSocialGames();
        if (!sg) activity.innerHTML = '<p class="sr-empty">Blind Ranking could not be loaded. Refresh to try again.</p>';
        else sg.renderRanking();
      }
      else if (mode === 'sacrifice') {
        const sg = getSocialGames();
        if (!sg) activity.innerHTML = '<p class="sr-empty">One Has to Go could not be loaded. Refresh to try again.</p>';
        else sg.renderSacrifice();
      }
      else if (mode === 'higher' && effectivePlayerCount('higher') === 1) {
        const sg = getSocialGames();
        if (!sg) renderQuiz();
        else sg.renderHigherStreak();
      }
      else if (mode === 'journeys') renderJourneys();
      else if (mode === 'palette' && !paletteStarted) renderPaletteIntro();
      else if (mode === 'fragments' && !fragmentsStarted) renderFragmentsGuide();
      else if (mode === 'night' && !nightStarted) renderNightIntro();
      else if (mode === 'editor'||mode === 'connections') {
        if(!games)activity.innerHTML='<p class="sr-empty">This activity could not be loaded. Refresh to try again.</p>';
        else if(mode==='editor')games.renderEditor();
        else games.renderConnections();
      }
      else renderQuiz();
    }

    // Native buttons and selects work with keyboard and touch. For quick play,
    // number keys choose the answers without affecting text inputs or dialogs.
    document.addEventListener('keydown',event => {
      if (mode === 'ballot' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || $('dialog[open]') || event.target.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      if (mode==='journeys'&&journeyId&&['ArrowLeft','ArrowRight'].includes(event.key)) {event.preventDefault();const direction=event.key==='ArrowRight'?1:-1;const onThumb=event.target.closest?.('[data-journey-frame]');stepJourney(direction,onThumb?`[data-journey-frame="${journeyIndex+direction}"]`:'');return;}
      if (mode === 'ranking' && event.key === 'Enter' && !event.target.closest?.('button,a')) {
        const handoffGo = $('[data-rank-handoff-go]', activity);
        if (handoffGo && !handoffGo.hidden && !handoffGo.disabled) { event.preventDefault(); handoffGo.click(); return; }
      }
      if (mode === 'ranking' && ['1','2','3','4','5'].includes(event.key)) {
        const slot = $(`[data-rank-slot="${Number(event.key) - 1}"]`, activity);
        if (slot && !slot.disabled) { event.preventDefault(); slot.click(); }
        return;
      }
      if (mode === 'sacrifice' && ['1','2','3'].includes(event.key)) {
        const pick = $$('[data-sac-pick]', activity)[Number(event.key) - 1];
        if (pick && !pick.disabled) { event.preventDefault(); pick.click(); }
        return;
      }
      const isQuizPlay = ['frame','fragments','palette','cast','badly','review','higher','memory','signature','winner','night','daily'].includes(mode);
      if (isQuizPlay && event.key === 'Enter' && !event.target.closest?.('button,a')) {
        const hlCont = $('[data-hl-continue]', activity);
        if (hlCont && !hlCont.hidden && !hlCont.disabled) { event.preventDefault(); hlCont.click(); return; }
        const handoffBtn = $('[data-handoff-ready]', activity);
        if (handoffBtn && !handoffBtn.hidden && !handoffBtn.disabled) { event.preventDefault(); handoffBtn.click(); return; }
        const fcPrimary = $('[data-fc-primary]', activity);
        if (fcPrimary && !fcPrimary.hidden && !fcPrimary.disabled) { event.preventDefault(); fcPrimary.click(); return; }
        const nextBtn = $('[data-quiz-next]', activity);
        if (nextBtn && !nextBtn.hidden && !nextBtn.disabled) { event.preventDefault(); nextBtn.click(); return; }
      }
      if (isQuizPlay && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        const keyName = event.key === 'ArrowUp' ? 'higher' : 'lower';
        const btn = $(`[data-hl-pick="${keyName}"], [data-answer="${keyName}"], [data-fc-choice="${keyName}"]`, activity);
        if (btn && !btn.disabled) { event.preventDefault(); btn.click(); return; }
      }
      if((isQuizPlay||mode==='matchup')&&['1','2','3','4'].includes(event.key)) {
        const selector = mode==='matchup'
          ? '[data-match-choice]'
          : ($('[data-hl-pick]', activity) ? '[data-hl-pick]' : ($('[data-fc-choice]', activity) ? '[data-fc-choice]' : ($('[data-fragments-choice]', activity) ? '[data-fragments-choice]' : '[data-answer]')));
        const button = $$(selector, activity)[Number(event.key)-1];
        if (button && !button.disabled) { event.preventDefault(); button.click(); }
        return;
      }
      if (isQuizPlay && (event.key === 'r' || event.key === 'R')) {
        const revBtn = $('[data-fragments-reveal]', activity);
        if (revBtn && !revBtn.hidden && !revBtn.disabled) { event.preventDefault(); revBtn.click(); return; }
      }
      if (isQuizPlay && (event.key === 'c' || event.key === 'C')) {
        const choicesBtn = $('[data-fragments-choices]', activity);
        if (choicesBtn && !choicesBtn.hidden && !choicesBtn.disabled) { event.preventDefault(); choicesBtn.click(); return; }
      }
      if (isQuizPlay && (event.key === 's' || event.key === 'S')) {
        const skipBtn = $('[data-quiz-skip], [data-fragments-skip]', activity);
        if (skipBtn && !skipBtn.hidden && !skipBtn.disabled) { event.preventDefault(); skipBtn.click(); }
      }
    });

    status.hidden = true;
    activity.hidden = false;
    switchMode(mode,false);
    window.ArchiveContinuity?.register('screening',()=>true,()=>{});
  }

  async function loadPosterArt(paths) {
    const posterPaths=[...new Set(paths.filter(Boolean))];
    const loaded=await Promise.all(posterPaths.map(path=>new Promise(resolve=>{
      const src=path;
      if(!src){resolve([path,null]);return;}
      const img=new Image();
      img.onload=()=>resolve([path,img]);img.onerror=()=>resolve([path,null]);img.src=src;
    })));
    return new Map(loaded);
  }

  async function createQuizResultCard(session,title,level) {
    try{await document.fonts.ready;await document.fonts.load('600 80px "Barlow Condensed"');await document.fonts.load('400 146px "Instrument Serif"');}catch{}
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');
    const bg='#1d1a17',fg='#f6ede1',accent='#c9af8f',muted='#bab1a5',pad=66;
    const pointsMode = session.scoringMode === 'points';
    const hasFinalCut = Boolean(session.finalCut?.completed);
    const isFragmentsCard = session.mode === 'fragments' || (session.questions.length > 0 && session.questions.every(q => q.answerKind === 'fragments'));
    const isNightCard = session.mode === 'night';
    const isDailyCard = session.mode === 'daily' || Boolean(session.date && session.questions.some(q => q.dailyModeId));
    const isCastCard = session.mode === 'cast' || (session.questions.length > 0 && session.questions.every(q => q.answerKind === 'cast'));
    const isBadlyCard = session.mode === 'badly' || (session.questions.length > 0 && session.questions.every(q => q.answerKind === 'badly'));
    const isReviewCard = session.mode === 'review' || (session.questions.length > 0 && session.questions.every(q => q.answerKind === 'review'));
    const isHigherCard = session.mode === 'higher' || (session.questions.length > 0 && session.questions.every(q => q.answerKind === 'higher'));
    const isPaletteCard = !isFragmentsCard && !isNightCard && !isDailyCard && session.questions.every(q => q.answerKind === 'palette' && q.paletteEntry?.stripes);
    const text=(value,x,y,size,color=fg,family='DM Sans',weight=500)=>{ctx.fillStyle=color;ctx.font=`${weight} ${size}px "${family}", Arial, sans-serif`;ctx.fillText(value,x,y);};
    const rule=y=>{ctx.strokeStyle='#51483d';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(1080-pad,y);ctx.stroke();};
    const drawCover=(img,x,y,w,h)=>{
      if(!img||!img.naturalWidth)return;
      const r=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*r,dh=img.naturalHeight*r;
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
      ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
    };

    ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);

    if (isFragmentsCard) {
      const height = 515;
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, height);
      bgGrad.addColorStop(0, '#241f1b');
      bgGrad.addColorStop(0.55, '#1d1916');
      bgGrad.addColorStop(1, '#181512');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, height);

      const clueSamples = [];
      const seenVal = new Set();
      for (const q of session.questions) {
        for (const c of q.clues || []) {
          const token = c.type === 'emoji' ? {kind: 'emoji', val: c.value}
            : c.type === 'word' ? {kind: 'word', val: c.value}
            : (c.label ? {kind: 'word', val: c.label} : null);
          if (token && !seenVal.has(token.val)) {
            seenVal.add(token.val);
            clueSamples.push(token);
          }
        }
      }
      const panelGap = 18;
      const panelW = (1080 - 2 * pad - 2 * panelGap) / 3;
      const panelY = 112, panelH = 232;
      for (let i = 0; i < 3; i++) {
        const px = pad + i * (panelW + panelGap);
        ctx.fillStyle = 'rgba(38, 33, 28, 0.78)';
        ctx.fillRect(px, panelY, panelW, panelH);
        ctx.strokeStyle = 'rgba(201, 175, 143, 0.30)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px, panelY, panelW, panelH);
        text(`0${i + 1}`, px + 18, panelY + 32, 18, 'rgba(201, 175, 143, 0.68)', 'DM Sans', 600);
        const primary = clueSamples[i] || [{kind: 'emoji', val: '🎞️'}, {kind: 'word', val: 'Tempo'}, {kind: 'emoji', val: '🌀'}][i];
        const secondary = clueSamples[i + 3] || null;
        ctx.save();
        ctx.beginPath();
        ctx.rect(px + 12, panelY + 42, panelW - 24, panelH - 52);
        ctx.clip();
        if (primary.kind === 'emoji') {
          ctx.textAlign = 'center';
          ctx.font = '96px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
          ctx.fillText(primary.val, px + panelW / 2, panelY + 160);
          ctx.textAlign = 'left';
        } else {
          if (secondary && secondary.kind === 'word') {
            text(secondary.val, px + 20, panelY + 95, 26, 'rgba(246, 237, 225, 0.16)', 'Instrument Serif', 400);
          }
          const fSize = primary.val.length > 10 ? 38 : 48;
          text(primary.val, px + 20, panelY + 158, fSize, 'rgba(246, 237, 225, 0.84)', 'Instrument Serif', 400);
        }
        ctx.restore();
      }
      const fade = ctx.createLinearGradient(0, 0, 0, height);
      fade.addColorStop(0, 'rgba(29, 26, 23, 0.14)');
      fade.addColorStop(0.7, 'rgba(29, 26, 23, 0.20)');
      fade.addColorStop(1, bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 1080, height);
    } else if (isDailyCard) {
      const height = 515;
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, height);
      bgGrad.addColorStop(0, '#27211c');
      bgGrad.addColorStop(1, '#1a1714');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, height);
      const count = Math.min(5, session.questions.length);
      const gap = 14;
      const tileW = (1080 - 2 * pad - (count - 1) * gap) / count;
      const tileY = 122, tileH = 212;
      session.questions.slice(0, 5).forEach((q, i) => {
        const tx = pad + i * (tileW + gap);
        const hit = q.correct.key === session.answers[i];
        ctx.fillStyle = hit ? 'rgba(95, 118, 100, 0.28)' : 'rgba(43, 37, 31, 0.82)';
        ctx.fillRect(tx, tileY, tileW, tileH);
        ctx.strokeStyle = hit ? 'rgba(141, 166, 142, 0.65)' : 'rgba(201, 175, 143, 0.30)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(tx, tileY, tileW, tileH);
        text(`0${i + 1}`, tx + 16, tileY + 34, 18, accent, 'DM Sans', 600);
        const shortLabel = (q.dailyModeLabel || q.marker || 'Round').toUpperCase();
        const words = shortLabel.split(' ');
        text(words.slice(0, 2).join(' '), tx + 16, tileY + 110, 19, fg, 'Barlow Condensed', 600);
        if (words.length > 2) text(words.slice(2).join(' '), tx + 16, tileY + 136, 19, fg, 'Barlow Condensed', 600);
        text(hit ? 'HIT' : (session.answers[i] === null ? 'SKIP' : 'MISS'), tx + 16, tileY + 186, 16, hit ? '#b9d7bb' : '#dfa99c', 'DM Sans', 700);
      });
    } else if (isNightCard) {
      const height = 515;
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, height);
      bgGrad.addColorStop(0, '#26201b');
      bgGrad.addColorStop(1, '#1a1714');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, height);
      const modeCatalog = [
        ['fragments', 'FRAGMENTS'],
        ['frame', 'FRAME'],
        ['palette', 'PALETTE'],
        ['cast', 'CAST'],
        ['badly', 'BADLY EXPLAINED'],
        ['review', 'REVIEW'],
        ['higher', 'HIGHER/LOWER'],
        ['memory', 'MEMORY'],
        ['signature', 'SIGNATURE'],
        ['winner', 'WINNER']
      ];
      const enabledSet = new Set(session.nightModes || []);
      const cols = 5, gapX = 12, gapY = 12;
      const boxW = (1080 - 2 * pad - (cols - 1) * gapX) / cols, boxH = 104, topY = 120;
      modeCatalog.forEach(([id, label], idx) => {
        const c = idx % cols, r = Math.floor(idx / cols);
        const bx = pad + c * (boxW + gapX), by = topY + r * (boxH + gapY);
        const on = !enabledSet.size || enabledSet.has(id);
        ctx.fillStyle = on ? 'rgba(43, 37, 31, 0.88)' : 'rgba(31, 27, 23, 0.40)';
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = on ? 'rgba(201, 175, 143, 0.44)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bx, by, boxW, boxH);
        text(on ? 'ON' : 'OFF', bx + 14, by + 32, 13, on ? accent : 'rgba(186, 177, 165, 0.28)', 'DM Sans', 600);
        text(label, bx + 14, by + 70, 18, on ? fg : 'rgba(186, 177, 165, 0.34)', 'Barlow Condensed', 600);
      });
    } else if (isCastCard) {
      const sampleActors = (session.questions[0]?.actors || []).slice(0, 3);
      const artMap = await loadPosterArt(sampleActors.map(a => a.portrait));
      const pGap = 20, pW = (1080 - 2 * pad - 2 * pGap) / 3, pH = 240, pY = 112;
      sampleActors.forEach((actor, idx) => {
        const px = pad + idx * (pW + pGap);
        drawCover(artMap.get(actor.portrait), px, pY, pW, pH);
        ctx.strokeStyle = 'rgba(201, 175, 143, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(px, pY, pW, pH);
      });
      const fade = ctx.createLinearGradient(0, 112, 0, 490);
      fade.addColorStop(0, 'rgba(29,26,23,0.12)');
      fade.addColorStop(0.68, 'rgba(29,26,23,0.52)');
      fade.addColorStop(1, bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 112, 1080, 380);
    } else if (isBadlyCard || isReviewCard || isHigherCard) {
      const samplePosters = session.questions.slice(0, 4).map(q => q.film?.poster).filter(Boolean);
      const artMap = await loadPosterArt(samplePosters);
      const pW = 190, pH = 276, pGap = 24;
      const startX = (1080 - (samplePosters.length * pW + Math.max(0, samplePosters.length - 1) * pGap)) / 2;
      samplePosters.forEach((src, idx) => {
        const px = startX + idx * (pW + pGap);
        drawCover(artMap.get(src), px, 112, pW, pH);
        ctx.strokeStyle = 'rgba(201, 175, 143, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px, 112, pW, pH);
      });
      const fade = ctx.createLinearGradient(0, 112, 0, 490);
      fade.addColorStop(0, 'rgba(29,26,23,0.22)');
      fade.addColorStop(0.66, 'rgba(29,26,23,0.56)');
      fade.addColorStop(1, bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 112, 1080, 380);
    } else if (isPaletteCard) {
      const height = 515, bandGap = 8;
      const sampleCount = Math.min(5, session.questions.length);
      const bandQuestions = Array.from({length: sampleCount}, (_, i) => session.questions[Math.floor(i * session.questions.length / sampleCount)]);
      const bandH = Math.floor((height - bandGap * (sampleCount - 1)) / sampleCount);
      bandQuestions.forEach((q, bIdx) => {
        const slices = decodePaletteSlices(q.paletteEntry.stripes);
        if (!slices.length) return;
        const y0 = bIdx * (bandH + bandGap), n = slices.length;
        for (let i = 0; i < n; i++) {
          const x0 = Math.floor(i * 1080 / n), x1 = Math.max(x0 + 1, Math.floor((i + 1) * 1080 / n));
          ctx.fillStyle = slices[i][3];
          ctx.fillRect(x0, y0, x1 - x0, bandH);
        }
      });
      const fade = ctx.createLinearGradient(0, 0, 0, height);
      fade.addColorStop(0, '#1d1a1788');
      fade.addColorStop(0.42, '#1d1a1728');
      fade.addColorStop(0.76, '#1d1a17b8');
      fade.addColorStop(1, bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 1080, height);
    } else {
      const cover='assets/gallery/2020-2026/drive-my-car/fa1f2432ebf0.webp';
      const art=(await loadPosterArt([cover])).get(cover);
      if(art){
        const height=515,ratio=Math.max(1080/art.naturalWidth,height/art.naturalHeight),w=art.naturalWidth*ratio,h=art.naturalHeight*ratio;
        ctx.save();ctx.beginPath();ctx.rect(0,0,1080,height);ctx.clip();
        ctx.drawImage(art,(1080-w)/2,(height-h)/2,w,h);ctx.restore();
        const fade=ctx.createLinearGradient(0,0,0,height);
        fade.addColorStop(0,'#1d1a1770');fade.addColorStop(.48,'#1d1a1720');fade.addColorStop(.77,'#1d1a17a0');fade.addColorStop(1,bg);
        ctx.fillStyle=fade;ctx.fillRect(0,0,1080,height);
      }
    }

    const kickerLabel = isFragmentsCard ? 'CINEMA LAB · THREE CLUES, ONE FILM'
      : isDailyCard ? 'CINEMA LAB · DAILY MIX · TODAY’S FIVE'
      : isCastCard ? 'CINEMA LAB · THREE FACES, ONE FILM'
      : isBadlyCard ? 'CINEMA LAB · GREAT FILMS, TERRIBLE EXPLANATIONS'
      : isReviewCard ? 'CINEMA LAB · ONE REVIEW, WHICH FILM'
      : isHigherCard ? 'CINEMA LAB · WHICH FILM RANKS HIGHER'
      : isNightCard ? (hasFinalCut ? 'CINEMA LAB · MIXED MATCH · THE FINAL CUT' : 'CINEMA LAB · MIXED MATCH')
      : 'CINEMA LAB';
    text('THE T.S. ARCHIVE',pad,80,35,fg,'Barlow Condensed',700);
    text(kickerLabel,pad,385,23,accent,'DM Sans',600);
    text(title,pad,460,77,fg,'Barlow Condensed',600);
    rule(505);
    if (session.players?.length > 1) {
      const {ranked, winners, isTie} = computeStandings(session);
      const heading = isTie ? 'It’s a tie.' : `${winners[0].name} wins.`;
      text(heading, pad, 610, 80, fg, 'Instrument Serif', 400);
      text(level, pad, 658, 25, muted);
      const total = ranked.length;
      const twoRows = total >= 4;
      const cols = twoRows ? Math.ceil(total / 2) : total;
      const gapX = cols >= 4 ? 14 : 20, gapY = 14;
      const cardW = (1080 - 2 * pad - (cols - 1) * gapX) / cols;
      const startY = 696, cardH = twoRows ? 114 : 204;
      ranked.forEach((player, idx) => {
        const col = idx % cols, row = Math.floor(idx / cols);
        const x = pad + col * (cardW + gapX);
        const y = startY + row * (cardH + gapY);
        const isWin = winners.some(w => w.index === player.index);
        ctx.fillStyle = isWin ? '#2a2520' : '#231f1b';
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = isWin ? accent : '#423d37';
        ctx.lineWidth = isWin ? 2 : 1.2;
        ctx.strokeRect(x, y, cardW, cardH);
        const rankLabel = (isWin ? (isTie ? 'TIED · 1ST' : player.tiebreakerWin ? 'WINNER · TIEBREAK' : 'WINNER') : ordinal(player.rank)).toUpperCase();
        const scoreLine = hasFinalCut
          ? `${player.score} ${player.score === 1 ? 'pt' : 'pts'}`
          : (pointsMode ? `${player.score} / ${player.maxTotal} pts` : `${player.score} / ${player.total}`);
        if (twoRows) {
          const padIn = cols >= 4 ? 15 : 20;
          text(rankLabel, x + padIn, y + 30, 15, isWin ? accent : muted, 'DM Sans', 600);
          const maxChars = cols >= 4 ? 11 : 15;
          text(player.name.slice(0, maxChars), x + padIn, y + 66, cols >= 4 ? 22 : 25, fg, 'DM Sans', 600);
          text(scoreLine, x + padIn, y + 100, cols >= 4 ? 27 : 31, isWin ? accent : fg, 'Instrument Serif', 400);
        } else {
          text(rankLabel, x + 22, y + 38, 19, isWin ? accent : muted, 'DM Sans', 600);
          text(player.name.slice(0, 16), x + 22, y + 82, 29, fg, 'DM Sans', 600);
          text(scoreLine, x + 22, y + 158, pointsMode ? 52 : 62, fg, 'Instrument Serif', 400);
          if (hasFinalCut) {
            const d = player.finalCutDelta;
            const dStr = d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '±0';
            text(`Final Cut ${dStr}`, x + 22, y + 188, 16, d > 0 ? '#9cc2a0' : d < 0 ? '#d89b89' : muted, 'DM Sans', 500);
          }
        }
      });
    } else if (pointsMode) {
      const solo = computeStandings(session).standings[0];
      const earned = hasFinalCut && solo ? solo.score : session.questions.reduce((sum, _, idx) => sum + earnedPointsAt(session, idx), 0);
      const maxTotal = session.questions.reduce((sum, _, idx) => sum + maxPointsAt(session, idx), 0);
      text(String(earned), pad, 690, 160, fg, 'Instrument Serif', 400);
      const scoreWidth = ctx.measureText(String(earned)).width;
      text(hasFinalCut ? 'pts' : `/ ${maxTotal} pts`, pad + scoreWidth + 24, 685, 68, accent, 'Instrument Serif', 400);
      text(level, pad, 739, 27, muted);
      const n = session.questions.length;
      const maxBoxes = Math.min(n, 12);
      const gap = maxBoxes > 8 ? 8 : 14;
      const box = (1080 - 2 * pad - (maxBoxes - 1) * gap) / maxBoxes;
      const shortMode = {fragments: 'FRAG', frame: 'FRAME', palette: 'PAL', cast: 'CAST', badly: 'BAD', review: 'REV', higher: 'H/L', memory: 'MEM', signature: 'SIG', winner: 'WIN'};
      session.questions.slice(0, maxBoxes).forEach((q, idx) => {
        const pts = earnedPointsAt(session, idx);
        const fState = session.fragmentStates?.[idx];
        const x = pad + idx * (box + gap), y = 784;
        ctx.fillStyle = pts >= 3 ? '#5f7664' : pts >= 1 ? '#6e624d' : (session.answers[idx] === null ? '#3e3934' : '#735449');
        ctx.fillRect(x, y, box, 76);
        const topTag = pts > 0 ? `+${pts}` : (session.answers[idx] === null ? 'SKIP' : '0');
        const subTag = isNightCard
          ? (shortMode[q.nightMode] || 'RND')
          : (fState?.solved ? (pts === 4 ? 'I' : pts === 3 ? 'II' : pts === 2 ? 'III' : 'CH') : (fState?.skipped ? 'SKP' : 'MISS'));
        text(topTag, x + (maxBoxes > 8 ? 8 : 14), y + 38, maxBoxes > 8 ? 19 : 22, fg, 'DM Sans', 600);
        text(subTag, x + (maxBoxes > 8 ? 8 : 14), y + 63, maxBoxes > 8 ? 12 : 15, 'rgba(246, 237, 225, 0.78)', 'DM Sans', 500);
        text(String(idx + 1).padStart(2, '0'), x, y + 105, maxBoxes > 8 ? 15 : 20, muted);
      });
    } else {
      const results=session.questions.map((question,index)=>question.correct.key===session.answers[index]?'correct':session.answers[index]===null?'skipped':'missed');
      const score=results.filter(result=>result==='correct').length;
      text(String(score),pad,690,168,fg,'Instrument Serif',400);
      const scoreWidth=ctx.measureText(String(score)).width;
      text('/ '+session.questions.length,pad+scoreWidth+26,685,76,accent,'Instrument Serif',400);
      text(session.date?`Today’s Five · ${session.date}`:level,pad,739,28,muted);
      const gap=17,box=(1080-2*pad-(results.length-1)*gap)/results.length,start=pad;
      const shortDaily = {fragments: 'FRAG', frame: 'FRAME', palette: 'PAL', cast: 'CAST', badly: 'BADLY', review: 'REVIEW', higher: 'H/L', memory: 'MEM', signature: 'SIG', winner: 'WIN'};
      results.forEach((result,index)=>{
        const x=start+index*(box+gap),y=787;
        ctx.fillStyle=result==='correct'?'#607765':result==='skipped'?'#3e3934':'#79594d';
        ctx.fillRect(x,y,box,76);
        text(result==='correct'?'HIT':result==='skipped'?'SKIP':'MISS',x+13,y+38,22,fg,'DM Sans',600);
        if (isDailyCard && session.questions[index]?.dailyModeId) {
          text(shortDaily[session.questions[index].dailyModeId] || '', x + 13, y + 63, 14, 'rgba(246, 237, 225, 0.8)', 'DM Sans', 500);
        }
        text(String(index+1).padStart(2,'0'),x,y+104,21,muted);
      });
    }
    rule(972);
    text('A personal cinema archive.',pad,1023,26,fg,'Instrument Serif',400);
    ctx.textAlign='right';text('PLAY THE ARCHIVE',1080-pad,1023,22,accent,'DM Sans',600);
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image encoding failed')),'image/png'));
  }

  async function createTasteCard(summary) {
    // The artwork, profile and grid are all derived from this visitor's
    // choices. This is a local PNG export, requiring no sharing service.
    try { await document.fonts.ready; } catch { /* fallback faces */ }
    const {profile,traits,picks,total,eligible}=summary;
    if(!profile||!picks.length) throw new Error('No picks to export');
    const art=await loadPosterArt(picks.map(pick=>pick.film.poster));
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)throw new Error('Canvas unavailable');
    const width=1080,pad=62,gap=22;
    const bg='#1b1917',fg='#f1eee6',accent='#c7ae89',muted='#b9b0a4',line='#423d37';
    const columns=Math.min(4,picks.length),tileWidth=(width-pad*2-gap*(columns-1))/columns;
    const posterWidth=Math.min(columns<4?180:148,tileWidth-12),posterHeight=Math.round(posterWidth*1.5),rowHeight=posterHeight+102;
    const font=(size,weight=400,family='DM Sans')=>`${weight} ${size}px "${family}", ${family==='Instrument Serif'?'Georgia, serif':'Arial, sans-serif'}`;
    function lines(value,maxWidth,size,weight=400,family='DM Sans',maxLines=3) {
      ctx.font=font(size,weight,family);
      const words=String(value||'').trim().split(/\s+/).filter(Boolean),result=[];
      let current='';
      for(const word of words){const next=current?`${current} ${word}`:word;if(current&&ctx.measureText(next).width>maxWidth){result.push(current);current=word;}else current=next;}
      if(current)result.push(current);
      const shown=result.slice(0,maxLines);
      function shorten(text){while(text&&ctx.measureText(text+'…').width>maxWidth)text=text.slice(0,-1);return `${text}…`;}
      return shown.map((text,index)=>result.length>maxLines&&index===maxLines-1||ctx.measureText(text).width>maxWidth?shorten(text):text);
    }
    const title=lines(`${profile.title}.`,width-pad*2,74,400,'Instrument Serif',2);
    const description=lines((total<4?'A first impression. ':'')+profile.description,width-pad*2,29,400,'DM Sans',3);
    const signature=lines(traits.map(trait=>trait.label).join('  ·  '),width-pad*2,25,500,'DM Sans',2);
    const firstTitle=188,bodyY=firstTitle+(title.length-1)*78+53;
    const signatureY=bodyY+(description.length-1)*38+48;
    const gridY=signatureY+(signature.length-1)*33+100;
    const rows=Math.ceil(picks.length/columns);
    canvas.width=width;canvas.height=gridY+rows*rowHeight+86;
    ctx.fillStyle='#141210';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='rgba(235,228,216,.12)';ctx.lineWidth=2;ctx.strokeRect(20,20,canvas.width-40,canvas.height-40);
    ctx.textBaseline='alphabetic';
    const draw=(value,x,y,size,color=fg,weight=400,family='DM Sans',align='left')=>{ctx.font=font(size,weight,family);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(value),x,y);};
    const rule=y=>{ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(width-pad,y);ctx.stroke();};
    draw('THE T.S. ARCHIVE',pad,72,36,fg,700,'Barlow Condensed');
    draw('THIS OR THAT',width-pad,71,22,accent,500,'DM Sans','right');
    rule(96);
    draw(`Your cinematic taste  ·  ${total} of ${eligible} choices`,pad,134,24,accent,500);
    title.forEach((text,i)=>draw(text,pad,firstTitle+i*78,74,fg,400,'Instrument Serif'));
    description.forEach((text,i)=>draw(text,pad,bodyY+i*38,29,fg));
    signature.forEach((text,i)=>draw(text,pad,signatureY+i*33,25,accent,500));
    rule(gridY-52);draw('MY PICKS',pad,gridY-18,24,accent,500);
    picks.forEach((pick,index)=>{
      const center=pad+(index%columns)*(tileWidth+gap)+tileWidth/2,y=gridY+Math.floor(index/columns)*rowHeight;
      const x=center-posterWidth/2,img=art.get(pick.film.poster);
      if(img){const scale=Math.max(posterWidth/img.naturalWidth,posterHeight/img.naturalHeight),w=posterWidth/scale,h=posterHeight/scale;ctx.drawImage(img,(img.naturalWidth-w)/2,(img.naturalHeight-h)/2,w,h,x,y,posterWidth,posterHeight);}
      else{ctx.fillStyle='#1d1b18';ctx.fillRect(x,y,posterWidth,posterHeight);}
      ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.5;ctx.strokeRect(x+.75,y+.75,posterWidth-1.5,posterHeight-1.5);
      const caption=lines(pick.film.title,tileWidth-6,22,500,'DM Sans',2);
      caption.forEach((text,i)=>draw(text,center,y+posterHeight+32+i*27,22,fg,500,'DM Sans','center'));
      draw(pick.film.year,center,y+posterHeight+32+caption.length*27,18,muted,400,'DM Sans','center');
    });
    rule(canvas.height-76);
    draw('0lqc-go.github.io/the-ts-archive',pad,canvas.height-32,21,muted,500);
    draw('MY CINEMATIC TASTE',width-pad,canvas.height-32,20,accent,600,'DM Sans','right');
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image encoding failed')),'image/png'));
  }

  async function createBallotCard(edition, summary) {
    // Only the visitor's picks belong on the shared image. The comparison
    // remains in the private browser view. All artwork is on the archive’s origin.
    try { await document.fonts.ready; } catch { /* fallback faces */ }
    const rows=summary.rows;
    const art=await loadPosterArt(rows.flatMap(row=>row.picked.films.map(film=>film.poster)));
    const canvas = document.createElement('canvas');
    const columns=rows.length===1?1:2;
    const tileHeight=columns===1?254:222;
    const top=278;
    canvas.width = 1080; canvas.height = top+Math.ceil(rows.length/columns)*tileHeight+92;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const is2010 = edition.id.startsWith('2010');
    const bg = is2010 ? '#202019' : '#171c21', fg = '#f1eee6', muted = is2010 ? '#bcb8a7' : '#aab8c3', accent = is2010 ? '#cbbb91' : '#9abcca', line = is2010 ? '#414035' : '#37434e';
    ctx.fillStyle = bg; ctx.fillRect(0,0,1080,canvas.height);
    ctx.textBaseline = 'alphabetic';
    const pad = 66;
    const draw = (value,x,y,size,color=fg,weight=400,font='DM Sans') => { ctx.font = `${weight} ${size}px "${font}", ${font === 'Instrument Serif' ? 'Georgia, serif' : 'Arial, sans-serif'}`; ctx.fillStyle = color; ctx.fillText(String(value),x,y); };
    const rule = y => { ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(pad,y); ctx.lineTo(1080-pad,y); ctx.stroke(); };
    function wrap(value,x,y,width,size,maxLines,color=fg,weight=500) {
      ctx.font = `${weight} ${size}px "DM Sans", Arial, sans-serif`;
      ctx.fillStyle = color;
      const words = String(value || '').split(/\s+/).filter(Boolean);
      let current = '', lines = [];
      const fit = text => { if (ctx.measureText(text).width <= width) return text; while (text && ctx.measureText(text + '…').width > width) text = text.slice(0,-1); return text + '…'; };
      for (const word of words) {
        if (!current || ctx.measureText(current + ' ' + word).width <= width) current += (current ? ' ' : '') + word;
        else { lines.push(current); current = word; }
      }
      if (current) lines.push(current);
      const shown = lines.slice(0,maxLines);
      if (lines.length > maxLines) shown[shown.length-1] = fit(shown[shown.length-1] + '…');
      shown.forEach((text,index) => ctx.fillText(fit(text),x,y+index*size*1.18));
      return shown.length;
    }
    draw('THE T.S. ARCHIVE',pad,67,35,fg,700,'Barlow Condensed');
    draw('★',980,67,27,accent,500);
    rule(92);
    draw('My picks.',pad,174,78,fg,400,'Instrument Serif');
    draw(`${edition.period}  ·  ${summary.total} ${summary.total===1?'choice':'choices'}`,pad,223,29,accent,500);
    rule(250);
    function drawPoster(path,x,y,width,height) {
      ctx.fillStyle=line;ctx.fillRect(x-1,y-1,width+2,height+2);
      const img=art.get(path);
      if(!img){ctx.fillStyle=bg;ctx.fillRect(x,y,width,height);return;}
      const ratio=Math.max(width/img.naturalWidth,height/img.naturalHeight);
      const w=width/ratio,h=height/ratio;
      ctx.drawImage(img,(img.naturalWidth-w)/2,(img.naturalHeight-h)/2,w,h,x,y,width,height);
    }
    const gap=28,tileWidth=(1080-pad*2-gap*(columns-1))/columns;
    rows.forEach((row,index)=>{
      const column=index%columns,rowIndex=Math.floor(index/columns),x=pad+column*(tileWidth+gap),y=top+rowIndex*tileHeight;
      const candidate=row.picked,films=candidate.films.slice(0,4),large=columns===1;
      wrap(row.award.name,x,y+18,tileWidth,23,2,accent,500);
      const imageY=y+53;
      const areaWidth=large?150:108;
      if(films.length<=1)drawPoster(films[0]?.poster,x,imageY,large?125:96,large?186:144);
      else {
        const w=large?59:49,h=Math.round(w*1.5),spacing=6;
        films.forEach((film,i)=>drawPoster(film.poster,x+(i%2)*(w+spacing),imageY+Math.floor(i/2)*(h+spacing),w,h));
      }
      const textX=x+areaWidth+13,textWidth=tileWidth-areaWidth-13;
      const titleSize=large?34:28,detailSize=large?24:21;
      const lines=wrap(candidate.title,textX,imageY+titleSize,textWidth,titleSize,2,fg,500);
      if(candidate.detail)wrap(candidate.detail,textX,imageY+titleSize+lines*titleSize*1.17+8,textWidth,detailSize,3,muted,400);
      if(column===columns-1 || index===rows.length-1)rule(y+tileHeight-12);
    });
    draw('A personal cinema archive',pad,canvas.height-43,25,fg,500);
    draw('MY ALTERNATE BALLOT',742,canvas.height-43,22,accent,500);
    return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')),'image/png'));
  }

  if (document.body.dataset.page === 'home') {
    if ($('#screening-daily')) initDaily();
  } else if (document.body.dataset.page === 'screening') {
    if(!window.ArchiveScreeningLanding?.active){
      $('#screening-play').hidden=false;
      const params=new URLSearchParams(location.search);
      setJourneyDirectoryCover(params.get('mode')==='journeys'&&!params.get('journey'));
      setThreadsDirectoryCover(params.get('mode')==='threads'&&!params.get('person')&&!params.get('credit')&&!params.get('film'));
      setPaletteIntroCover(params.get('mode')==='palette'&&params.get('play')!=='1');
      setFragmentsIntroCover(params.get('mode')==='fragments'&&(params.get('play')!=='1'||params.get('guide')==='1'));
      setNightIntroCover(params.get('mode')==='night'&&params.get('play')!=='1');
      addEventListener('scroll',updateJourneyMasthead,{passive:true});
      getContext().then(initRoom).catch(error => site.showError(error));
    }
  }
})();
