/* Unscored social games (Blind Ranking, One Has to Go) and the standalone
   Higher or Lower continuous streak experience, with genuine category/collection
   filters, visual-first layouts, shareable challenge links, and 1080x1080 PNG exports. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const HL_BEST_KEY = 'ts-archive-higher-lower-best-v1';

  function loadImages(paths) {
    const uniq = [...new Set(paths.filter(Boolean))];
    return Promise.all(uniq.map(path => new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve([path, img]);
      img.onerror = () => resolve([path, null]);
      img.src = path;
    }))).then(entries => new Map(entries));
  }

  function drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      ctx.fillStyle = '#2a2520';
      ctx.fillRect(x, y, w, h);
      return;
    }
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * r;
    const dh = img.naturalHeight * r;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  function truncate(ctx, text, maxW) {
    let s = String(text ?? '');
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  function copyChallengeLink(params, statusEl) {
    try {
      const url = new URL(location.href);
      url.search = '';
      for (const [k, v] of Object.entries(params)) {
        if (v && v !== 'all') url.searchParams.set(k, String(v));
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

  const filterIconSvg = '<svg class="sr-filter-icon-svg" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/><circle cx="6" cy="4" r="1.5" fill="currentColor" stroke="none"/><circle cx="10.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>';
  const shuffleIconSvg = '<svg class="sr-filter-icon-svg" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5h2.2l5.6 6h3.2M11.6 9.1 13.5 11l-1.9 1.9M2.5 11h2.2l1.6-1.7M9.2 6.2 10.3 5h3.2M11.6 3.1 13.5 5l-1.9 1.9"/></svg>';

  function create({archive, activity, data, esc, focusHeading, poster, resolvePosterSrc, getPlayers, playersControlMarkup, bindPlayerControls, strongRandom, getHigherFilters, setHigherFilters, onRecord}) {
    const collectedAt = archive.expansionCollectedAt || '2026-12-01';
    const snapshotLabel = (() => {
      const d = Date.parse(collectedAt + 'T00:00:00Z');
      if (!Number.isFinite(d)) return collectedAt;
      return new Intl.DateTimeFormat('en', {month: 'short', year: 'numeric', timeZone: 'UTC'}).format(new Date(d));
    })();

    const posterUrl = film => (resolvePosterSrc ? resolvePosterSrc(film) : '') || film?.poster || '';
    const posterTag = (film, cls = '') => poster
      ? poster(film, cls)
      : (film?.poster
        ? `<img${cls ? ` class="${cls}"` : ''} src="${esc(posterUrl(film))}" alt="" width="260" height="390" loading="eager" decoding="async">`
        : `<span class="${cls} sr-poster-placeholder" aria-hidden="true"></span>`);

    // =========================================================================
    // 1. BLIND RANKING (Unscored Social — filterable by category group)
    // =========================================================================
    const urlParams = new URLSearchParams(location.search);
    let rankGroup = (data.rankingCategoryFilters || []).some(([k]) => k === urlParams.get('group')) ? urlParams.get('group') : 'all';
    const getRankingSets = () => (data.filterBlindRankings ? data.filterBlindRankings(archive, rankGroup) : (archive.blindRankings || []));
    let rankSetIdx = 0;
    let rankState = null;
    let rankDrawerOpen = false;

    function initRankState(setIndex = rankSetIdx) {
      const sets = getRankingSets();
      if (!sets.length) { rankState = null; return; }
      rankSetIdx = ((setIndex % sets.length) + sets.length) % sets.length;
      const set = sets[rankSetIdx];
      const players = getPlayers('ranking').slice(0, 4);
      const order = data.shuffle(set.films, strongRandom);
      rankState = {
        set,
        players,
        order,
        playerCursor: 0,
        drawCursor: 0,
        handoff: false,
        boards: players.map(() => Array(5).fill(null)),
        complete: false
      };
    }

    // Honor explicit ?set=id deep link if provided
    (() => {
      const sets = getRankingSets();
      const wanted = urlParams.get('set');
      const idx = wanted ? sets.findIndex(s => s.id === wanted) : (sets.length ? Math.floor(strongRandom() * sets.length) : 0);
      rankSetIdx = idx >= 0 ? idx : 0;
    })();

    async function createRankingCard(state) {
      try { await document.fonts.ready; await document.fonts.load('600 68px "Barlow Condensed"'); await document.fonts.load('400 72px "Instrument Serif"'); } catch {}
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      const bg = '#1d1a17', fg = '#f6ede1', accent = '#c9af8f', muted = '#bab1a5', pad = 62;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1080);

      const text = (v, x, y, sz, color = fg, fam = 'DM Sans', wt = 500, maxW = 0) => {
        ctx.fillStyle = color;
        ctx.font = `${wt} ${sz}px "${fam}", Arial, sans-serif`;
        ctx.fillText(maxW > 0 ? truncate(ctx, v, maxW) : String(v ?? ''), x, y);
      };

      const board = state.boards[0];
      const imgs = await loadImages(board.map(f => posterUrl(f)));

      text('THE T.S. ARCHIVE', pad, 74, 30, fg, 'Barlow Condensed', 700);
      text('CINEMA LAB · BLIND RANKING', pad, 120, 20, accent, 'DM Sans', 600);
      text(state.set.title, pad, 198, 72, fg, 'Instrument Serif', 400, 1080 - 2 * pad);
      text(state.set.subtitle, pad, 238, 23, muted, 'DM Sans', 400, 1080 - 2 * pad);

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 266); ctx.lineTo(1080 - pad, 266); ctx.stroke();

      const rowH = 122, gap = 14, startY = 292;
      board.forEach((film, idx) => {
        const y = startY + idx * (rowH + gap);
        ctx.fillStyle = idx === 0 ? '#2b251f' : '#231f1b';
        ctx.fillRect(pad, y, 1080 - 2 * pad, rowH);
        ctx.strokeStyle = idx === 0 ? accent : '#3e3832';
        ctx.lineWidth = idx === 0 ? 2 : 1.2;
        ctx.strokeRect(pad, y, 1080 - 2 * pad, rowH);

        text(`#${idx + 1}`, pad + 26, y + 76, 48, idx === 0 ? accent : muted, 'Instrument Serif', 400);
        const px = pad + 112, py = y + 12, pw = 66, ph = 98;
        drawCover(ctx, imgs.get(posterUrl(film)), px, py, pw, ph);
        ctx.strokeStyle = '#574e44';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);

        text(film?.title || '', px + pw + 26, y + 58, 34, fg, 'Instrument Serif', 400, 680);
        const sub = [film?.year, film?.directors?.[0]].filter(Boolean).join(' · ');
        text(sub, px + pw + 26, y + 92, 20, muted, 'DM Sans', 400, 680);
      });

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 982); ctx.lineTo(1080 - pad, 982); ctx.stroke();
      const footLeft = state.players.length > 1
        ? `${state.players[0]}’s list · ${state.players.length}-player session`
        : 'Five films. No second chances.';
      text(footLeft, pad, 1028, 24, fg, 'Instrument Serif', 400);
      ctx.textAlign = 'right';
      text('THE T.S. ARCHIVE', 1080 - pad, 1028, 21, accent, 'DM Sans', 600);
      ctx.textAlign = 'left';

      return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG error')), 'image/png'));
    }

    function renderRanking() {
      const rankingSets = getRankingSets();
      if (!rankingSets.length) {
        activity.innerHTML = '<p class="sr-empty">No Blind Ranking sets match this filter. <button type="button" class="sr-text-action" data-rank-group="all">Show all sets</button></p>';
        $('[data-rank-group="all"]', activity)?.addEventListener('click', () => { rankGroup = 'all'; initRankState(0); renderRanking(); });
        return;
      }
      const desiredPlayers = getPlayers('ranking').slice(0, 4);
      if (!rankState || rankState.players.length !== desiredPlayers.length || !rankingSets.some(s => s.id === rankState.set.id)) {
        initRankState(rankSetIdx);
      } else {
        rankState.players = desiredPlayers;
      }
      const st = rankState;
      const multi = st.players.length > 1;
      const groups = data.rankingCategoryFilters || [['all', 'All Sets']];
      const activeGroupLabel = rankGroup !== 'all' ? (groups.find(([k]) => k === rankGroup)?.[1] || rankGroup) : '';
      const hasRankFilter = rankGroup !== 'all';

      const deckDrawer = rankDrawerOpen ? `<div class="sr-customize-drawer" role="region" aria-label="Choose Blind Ranking deck and theme">
        <div class="sr-customize-grid">
          <div class="sr-customize-row">
            <span class="sr-customize-label">Theme</span>
            <div class="sr-customize-pills" role="group" aria-label="Filter ranking themes">
              ${groups.map(([key, label]) => `<button type="button" class="sr-filter-chip" data-rank-group="${esc(key)}" aria-pressed="${rankGroup === key}">${esc(label)}</button>`).join('')}
            </div>
          </div>
          <div class="sr-customize-row">
            <span class="sr-customize-label">Deck</span>
            <span class="sr-select-wrap"><select class="sr-select" id="sr-rank-set" aria-label="Choose Blind Ranking set">
              ${rankingSets.map((s, idx) => `<option value="${idx}"${idx === rankSetIdx ? ' selected' : ''}>${esc(s.title)}</option>`).join('')}
            </select></span>
          </div>
        </div>
        <div class="sr-customize-foot">
          <span class="sr-customize-count">${rankingSets.length} curated ${rankingSets.length === 1 ? 'deck' : 'decks'}</span>
          ${hasRankFilter ? '<button type="button" class="sr-text-action" data-rank-group="all">Reset theme</button>' : ''}
        </div>
      </div>` : '';

      const topbar = `<div class="sr-quiz-topbar-wrap">
        <div class="sr-social-topbar" role="region" aria-label="Blind Ranking controls">
          <div class="sr-social-controls">
            <button type="button" class="sr-customize-toggle sr-filter-icon-btn${rankDrawerOpen || hasRankFilter ? ' is-active' : ''}" data-rank-drawer aria-expanded="${rankDrawerOpen}" aria-label="Choose deck or filter themes" title="Choose deck or filter themes">${filterIconSvg}${activeGroupLabel ? `<span class="sr-filter-summary">${esc(activeGroupLabel)}</span>` : '<span class="sr-filter-label">Deck</span>'}${hasRankFilter ? '<i class="sr-filter-active-dot" aria-hidden="true"></i>' : ''}</button>
            <button type="button" class="sr-filter-icon-btn" data-rank-shuffle title="Shuffle deck" aria-label="Shuffle deck">${shuffleIconSvg}<span>Shuffle</span></button>
            <span class="sr-filter-sep" aria-hidden="true"></span>
            ${playersControlMarkup('toolbar', 'ranking')}
          </div>
          ${!st.complete ? `<span class="sr-progress"><span class="sr-progress-track" aria-hidden="true">${Array.from({length: 5}, (_, i) => `<span class="sr-progress-dot${i < st.drawCursor ? ' is-done' : i === st.drawCursor ? ' is-current' : ''}"></span>`).join('')}</span><span class="sr-progress-count"><b>${Math.min(5, st.drawCursor + 1)}</b><span>/5</span></span></span>` : ''}
        </div>
        ${deckDrawer}
      </div>`;

      if (st.complete) {
        const consensus = multi ? (() => {
          const totals = new Map();
          for (const film of st.set.films) totals.set(film.id, {film, sum: 0, ranks: []});
          st.boards.forEach(b => b.forEach((film, rIdx) => {
            if (!film) return;
            const entry = totals.get(film.id);
            if (entry) { entry.sum += rIdx + 1; entry.ranks.push(rIdx + 1); }
          }));
          return [...totals.values()].sort((a, b) => a.sum - b.sum);
        })() : null;

        activity.innerHTML = `<section class="sr-social-shell">
          ${topbar}
          <div class="sr-results-header">
            <div>
              <span class="screening-kicker">${esc(st.set.category)}${multi ? ` · ${st.players.length} Players` : ''}</span>
              <h2 tabindex="-1">${esc(st.set.title)}.</h2>
              ${multi && consensus?.[0] ? `<p>Group #1: ${esc(consensus[0].film.title)} (${esc(consensus[0].film.year)}).</p>` : ''}
            </div>
            <div class="sr-result-actions">
              <p id="sr-social-save-status" role="status"></p>
              <button type="button" class="sr-text-action" data-rank-copy>Copy link</button>
              <button type="button" class="sr-secondary" data-rank-download>Save card</button>
              <button type="button" class="sr-primary" data-rank-next>Next set</button>
            </div>
          </div>
          ${multi ? `<div class="sr-rank-compare-grid">
            ${st.players.map((name, pIdx) => `<div class="sr-rank-player-col">
              <h3><bdi>${esc(name)}</bdi></h3>
              <ol class="sr-rank-slots">
                ${st.boards[pIdx].map((film, idx) => `<li class="sr-rank-slot is-locked${idx === 0 ? ' is-rank-1' : ''}">
                  <span class="sr-rank-num">#${idx + 1}</span>
                  <div class="sr-rank-slot-film">${posterTag(film)}<div><strong>${esc(film.title)}</strong><small>${esc(film.year)}</small></div></div>
                  <span class="sr-rank-slot-cta" aria-hidden="true"></span>
                </li>`).join('')}
              </ol>
            </div>`).join('')}
          </div>` : `<ol class="sr-rank-slots" aria-label="Final Blind Ranking">
            ${st.boards[0].map((film, idx) => `<li class="sr-rank-slot is-locked${idx === 0 ? ' is-rank-1' : ''}">
              <span class="sr-rank-num">#${idx + 1}</span>
              <div class="sr-rank-slot-film">${posterTag(film)}<div><strong>${film.inArchive ? `<a href="${esc(film.href)}">${esc(film.title)}</a>` : esc(film.title)}</strong><small>${esc(film.year)}${film.directors?.[0] ? ` · ${esc(film.directors[0])}` : ''}</small></div></div>
              <span class="sr-rank-slot-cta">${idx === 0 ? 'Top pick' : ''}</span>
            </li>`).join('')}
          </ol>`}
          <div class="sr-quiz-actions"><button type="button" class="sr-text-action" data-rank-replay>Replay set</button></div>
        </section>`;
      } else if (multi && st.handoff) {
        const pName = st.players[st.playerCursor];
        activity.innerHTML = `<section class="sr-social-shell">
          ${topbar}
          <div class="sr-handoff-inline">
            <div class="sr-handoff-inline-copy">
              <span class="sr-handoff-pill">Next player</span>
              <h2 tabindex="-1">Pass to <bdi>${esc(pName)}</bdi></h2>
              <p class="sr-handoff-inline-sub">${esc(st.set.title)} — freshly shuffled.</p>
            </div>
            <div class="sr-handoff-inline-actions">
              <button type="button" class="sr-primary sr-handoff-inline-btn" data-rank-handoff-go>Start <bdi>${esc(pName)}</bdi>’s turn</button>
            </div>
          </div>
        </section>`;
      } else {
        const activeFilm = st.order[st.drawCursor];
        const board = st.boards[st.playerCursor];
        const activeName = st.players[st.playerCursor];
        activity.innerHTML = `<section class="sr-social-shell">
          ${topbar}
          <div class="sr-quiz-heading sr-heading-tight sr-editorial-quiz-heading">
            <div>
              <p class="screening-kicker">${esc(st.set.category)}${multi ? ` · ${esc(activeName)}` : ''}</p>
              <h2 tabindex="-1">${esc(st.set.title)}.</h2>
            </div>
          </div>
          <div class="sr-rank-board">
            <div class="sr-rank-draw-card">
              <div class="sr-rank-draw-poster">${posterTag(activeFilm)}<span class="sr-palette-card-index" aria-hidden="true">0${st.drawCursor + 1}/05</span></div>
              <div class="sr-rank-draw-copy">
                <h3>${esc(activeFilm.title)}</h3>
                <p>${esc(activeFilm.year)}${activeFilm.directors?.[0] ? ` · ${esc(activeFilm.directors[0])}` : ''}</p>
              </div>
              <span class="sr-quiz-hint" aria-hidden="true">Keys 1–5 to place</span>
            </div>
            <ol class="sr-rank-slots" aria-label="Choose a ranking slot from 1 to 5">
              ${board.map((placed, idx) => placed
                ? `<li class="sr-rank-slot is-locked${idx === 0 ? ' is-rank-1' : ''}">
                    <span class="sr-rank-num">#${idx + 1}</span>
                    <div class="sr-rank-slot-film">${posterTag(placed)}<div><strong>${esc(placed.title)}</strong><small>${esc(placed.year)}</small></div></div>
                    <span class="sr-rank-slot-cta" aria-hidden="true">✓</span>
                  </li>`
                : `<li><button type="button" class="sr-rank-slot${idx === 0 ? ' is-rank-1' : ''}" data-rank-slot="${idx}" aria-label="Place in rank ${idx + 1}">
                    <span class="sr-rank-num">#${idx + 1}</span>
                    <span class="sr-rank-slot-rail" aria-hidden="true"></span>
                    <span class="sr-rank-slot-cta">${idx === 0 ? 'Crown #1' : 'Place'}</span>
                  </button></li>`
              ).join('')}
            </ol>
          </div>
        </section>`;
      }

      bindPlayerControls(activity, () => { initRankState(rankSetIdx); renderRanking(); });
      $('[data-rank-drawer]', activity)?.addEventListener('click', () => {
        rankDrawerOpen = !rankDrawerOpen;
        renderRanking();
        $('[data-rank-drawer]', activity)?.focus({preventScroll: true});
      });
      for (const chip of $$('[data-rank-group]', activity)) {
        chip.addEventListener('click', () => {
          const next = chip.dataset.rankGroup;
          if (!next || rankGroup === next) return;
          rankGroup = next;
          initRankState(0);
          renderRanking();
        });
      }
      $('#sr-rank-set', activity)?.addEventListener('change', e => {
        initRankState(Number(e.target.value));
        rankDrawerOpen = false;
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-shuffle]', activity)?.addEventListener('click', () => {
        const sets = getRankingSets();
        const nextIdx = sets.length > 1
          ? (rankSetIdx + 1 + Math.floor(strongRandom() * (sets.length - 1))) % sets.length
          : 0;
        initRankState(nextIdx);
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-next]', activity)?.addEventListener('click', () => {
        initRankState(rankSetIdx + 1);
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-replay]', activity)?.addEventListener('click', () => {
        initRankState(rankSetIdx);
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-handoff-go]', activity)?.addEventListener('click', () => {
        st.handoff = false;
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-copy]', activity)?.addEventListener('click', () => {
        copyChallengeLink({mode: 'ranking', group: rankGroup, set: st.set.id}, $('#sr-social-save-status', activity));
      });
      for (const btn of $$('[data-rank-slot]', activity)) {
        btn.addEventListener('click', () => {
          const slotIdx = Number(btn.dataset.rankSlot);
          const board = st.boards[st.playerCursor];
          if (board[slotIdx]) return;
          board[slotIdx] = st.order[st.drawCursor];
          st.drawCursor++;
          if (st.drawCursor >= 5) {
            if (st.playerCursor + 1 < st.players.length) {
              st.playerCursor++;
              st.drawCursor = 0;
              st.order = data.shuffle(st.set.films, strongRandom);
              st.handoff = true;
            } else {
              st.complete = true;
            }
          }
          renderRanking();
          if (st.complete || st.handoff) focusHeading(activity);
        });
      }
      $('[data-rank-download]', activity)?.addEventListener('click', async e => {
        const btn = e.currentTarget, status = $('#sr-social-save-status', activity);
        btn.disabled = true;
        if (status) status.textContent = 'Preparing image…';
        try {
          const blob = await createRankingCard(st);
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `TS-Archive-Blind-Ranking-${st.set.id}.png`;
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          if (status) status.textContent = 'Image ready.';
        } catch {
          if (status) status.textContent = 'Could not save the image.';
        } finally { btn.disabled = false; }
      });
    }

    // =========================================================================
    // 2. ONE HAS TO GO (Unscored Social — filterable by category group)
    // =========================================================================
    let sacGroup = (data.sacrificeCategoryFilters || []).some(([k]) => k === urlParams.get('group')) ? urlParams.get('group') : 'all';
    const getSacrificeSets = () => data.shuffle(data.filterSacrifices ? data.filterSacrifices(archive, sacGroup) : (archive.sacrifices || []), strongRandom);
    let sacrificeDeck = getSacrificeSets();
    let sacPos = 0;
    let sacState = null;
    let sacDrawerOpen = false;

    function initSacrificeState(pos = sacPos) {
      if (!sacrificeDeck.length) { sacState = null; return; }
      sacPos = ((pos % sacrificeDeck.length) + sacrificeDeck.length) % sacrificeDeck.length;
      const dilemma = sacrificeDeck[sacPos];
      const players = getPlayers('sacrifice');
      sacState = {
        dilemma,
        players,
        playerCursor: 0,
        picks: [],
        complete: false
      };
    }

    // Honor explicit ?dilemma=id deep link
    (() => {
      const wanted = urlParams.get('dilemma');
      if (wanted) {
        const idx = sacrificeDeck.findIndex(d => d.id === wanted);
        if (idx >= 0) sacPos = idx;
      }
    })();

    async function createSacrificeCard(st) {
      try { await document.fonts.ready; await document.fonts.load('600 68px "Barlow Condensed"'); await document.fonts.load('400 72px "Instrument Serif"'); } catch {}
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      const bg = '#1d1a17', fg = '#f6ede1', accent = '#c9af8f', muted = '#bab1a5', pad = 62;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1080);

      const text = (v, x, y, sz, color = fg, fam = 'DM Sans', wt = 500, maxW = 0) => {
        ctx.fillStyle = color;
        ctx.font = `${wt} ${sz}px "${fam}", Arial, sans-serif`;
        ctx.fillText(maxW > 0 ? truncate(ctx, v, maxW) : String(v ?? ''), x, y);
      };

      const counts = new Map(st.dilemma.films.map(f => [f.id, 0]));
      for (const pid of st.picks) if (counts.has(pid)) counts.set(pid, counts.get(pid) + 1);
      const elimId = st.players.length === 1
        ? st.picks[0]
        : [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const eliminated = st.dilemma.films.find(f => f.id === elimId) || st.dilemma.films[2];
      const survivors = st.dilemma.films.filter(f => f.id !== eliminated.id);

      const imgs = await loadImages(st.dilemma.films.map(f => posterUrl(f)));

      text('THE T.S. ARCHIVE', pad, 74, 30, fg, 'Barlow Condensed', 700);
      text(`CINEMA LAB · ONE HAS TO GO · ${st.dilemma.category.toUpperCase()}`, pad, 120, 20, accent, 'DM Sans', 600);
      text('Two survive. One is gone.', pad, 198, 72, fg, 'Instrument Serif', 400);
      text(st.dilemma.prompt, pad, 238, 23, muted, 'DM Sans', 400, 1080 - 2 * pad);

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 268); ctx.lineTo(1080 - pad, 268); ctx.stroke();

      const gap = 26;
      const colW = (1080 - 2 * pad - 2 * gap) / 3;
      const posterH = Math.round(colW * 1.5);
      const topY = 304;
      const ordered = [...survivors, eliminated];
      ordered.forEach((film, idx) => {
        const isGone = idx === 2;
        const x = pad + idx * (colW + gap);
        ctx.fillStyle = isGone ? '#231c1a' : '#26211c';
        ctx.fillRect(x, topY, colW, posterH + 148);
        ctx.strokeStyle = isGone ? '#9c6256' : accent;
        ctx.lineWidth = isGone ? 1.5 : 2;
        ctx.strokeRect(x, topY, colW, posterH + 148);

        const px = x + 14, py = topY + 14, pw = colW - 28, ph = Math.round(pw * 1.5);
        ctx.save();
        if (isGone) ctx.filter = 'grayscale(90%) brightness(46%)';
        drawCover(ctx, imgs.get(posterUrl(film)), px, py, pw, ph);
        ctx.restore();

        if (isGone) {
          ctx.fillStyle = 'rgba(28, 18, 16, 0.88)';
          ctx.fillRect(px + 20, py + ph / 2 - 26, pw - 40, 52);
          ctx.strokeStyle = '#d48d7e';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 20, py + ph / 2 - 26, pw - 40, 52);
          ctx.textAlign = 'center';
          text('SACRIFICED', px + pw / 2, py + ph / 2 + 8, 22, '#f2bfb3', 'DM Sans', 700);
          ctx.textAlign = 'left';
        }
        text(isGone ? 'ELIMINATED' : 'SURVIVES', px, py + ph + 34, 16, isGone ? '#dca193' : accent, 'DM Sans', 700);
        text(film.title, px, py + ph + 72, 27, isGone ? muted : fg, 'Instrument Serif', 400, pw);
        text(String(film.year || ''), px, py + ph + 102, 18, muted, 'DM Sans', 400);
      });

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 982); ctx.lineTo(1080 - pad, 982); ctx.stroke();
      const foot = st.players.length > 1
        ? `${st.players.length}-player group verdict`
        : 'Three films. Sacrifice one.';
      text(foot, pad, 1028, 24, fg, 'Instrument Serif', 400);
      ctx.textAlign = 'right';
      text('THE T.S. ARCHIVE', 1080 - pad, 1028, 21, accent, 'DM Sans', 600);
      ctx.textAlign = 'left';

      return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG error')), 'image/png'));
    }

    function renderSacrifice() {
      if (!sacrificeDeck.length) {
        activity.innerHTML = '<p class="sr-empty">No dilemmas match this filter. <button type="button" class="sr-text-action" data-sac-group="all">Show all</button></p>';
        $('[data-sac-group="all"]', activity)?.addEventListener('click', () => { sacGroup = 'all'; sacrificeDeck = getSacrificeSets(); initSacrificeState(0); renderSacrifice(); });
        return;
      }
      const desiredPlayers = getPlayers('sacrifice');
      if (!sacState || sacState.players.length !== desiredPlayers.length) {
        initSacrificeState(sacPos);
      } else {
        sacState.players = desiredPlayers;
      }
      const st = sacState;
      const multi = st.players.length > 1;
      const soloPick = !multi && st.complete ? st.picks[0] : null;
      const tally = new Map(st.dilemma.films.map(f => [f.id, []]));
      if (st.complete) {
        st.picks.forEach((fid, pIdx) => {
          if (tally.has(fid)) tally.get(fid).push(st.players[pIdx]);
        });
      }
      const maxVotes = st.complete ? Math.max(...[...tally.values()].map(arr => arr.length)) : 0;
      const groups = data.sacrificeCategoryFilters || [['all', 'All Dilemmas']];
      const hasSacFilter = sacGroup !== 'all';
      const activeGroupLabel = hasSacFilter ? (groups.find(([k]) => k === sacGroup)?.[1] || sacGroup) : '';

      const sacDrawer = sacDrawerOpen ? `<div class="sr-customize-drawer" role="region" aria-label="Filter One Has to Go dilemmas">
        <div class="sr-customize-grid">
          <div class="sr-customize-row">
            <span class="sr-customize-label">Theme</span>
            <div class="sr-customize-pills" role="group" aria-label="Filter dilemmas">
              ${groups.map(([key, label]) => `<button type="button" class="sr-filter-chip" data-sac-group="${esc(key)}" aria-pressed="${sacGroup === key}">${esc(label)}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="sr-customize-foot">
          <span class="sr-customize-count">${sacrificeDeck.length} curated ${sacrificeDeck.length === 1 ? 'dilemma' : 'dilemmas'}</span>
          ${hasSacFilter ? '<button type="button" class="sr-text-action" data-sac-group="all">Reset theme</button>' : ''}
        </div>
      </div>` : '';

      const topbar = `<div class="sr-quiz-topbar-wrap">
        <div class="sr-social-topbar" role="region" aria-label="One Has to Go controls">
          <div class="sr-social-controls">
            <button type="button" class="sr-customize-toggle sr-filter-icon-btn${sacDrawerOpen || hasSacFilter ? ' is-active' : ''}" data-sac-drawer aria-expanded="${sacDrawerOpen}" aria-label="Filter dilemmas" title="Filter dilemmas">${filterIconSvg}${activeGroupLabel ? `<span class="sr-filter-summary">${esc(activeGroupLabel)}</span>` : '<span class="sr-filter-label">Themes</span>'}${hasSacFilter ? '<i class="sr-filter-active-dot" aria-hidden="true"></i>' : ''}</button>
            <button type="button" class="sr-filter-icon-btn" data-sac-next title="Next dilemma" aria-label="Next dilemma"><span>Next →</span></button>
            <span class="sr-filter-sep" aria-hidden="true"></span>
            ${playersControlMarkup('toolbar', 'sacrifice')}
          </div>
          ${multi && !st.complete
            ? `<span class="sr-progress"><span class="sr-progress-count"><b>P${st.playerCursor + 1}</b><span>/${st.players.length}</span></span></span>`
            : `<span class="sr-progress"><span class="sr-progress-count"><b>${String(sacPos + 1).padStart(2, '0')}</b><span>/${String(sacrificeDeck.length).padStart(2, '0')}</span></span></span>`}
        </div>
        ${sacDrawer}
      </div>`;

      const headingTitle = st.complete
        ? (multi ? 'Group verdict.' : 'Sacrifice locked.')
        : (multi ? `${esc(st.players[st.playerCursor])} — cut one.` : 'One has to go.');

      activity.innerHTML = `<section class="sr-social-shell sr-sac-stage">
        ${topbar}
        <div class="sr-sac-heading${st.complete ? ' is-complete' : ''}">
          <div class="sr-sac-heading-copy">
            <p class="screening-kicker">${esc(st.dilemma.category)} · ${esc(st.dilemma.prompt)}</p>
            <h2 tabindex="-1">${headingTitle}</h2>
          </div>
          ${st.complete ? `<div class="sr-result-actions">
            <p id="sr-social-save-status" role="status"></p>
            <button type="button" class="sr-text-action" data-sac-copy>Copy link</button>
            <button type="button" class="sr-secondary" data-sac-download>Save card</button>
            <button type="button" class="sr-primary" data-sac-next>Next dilemma</button>
          </div>` : ''}
        </div>
        <div class="sr-sac-trio" role="group" aria-label="Choose one film to sacrifice">
          ${st.dilemma.films.map((film, idx) => {
            const votes = tally.get(film.id) || [];
            const isSacrificed = st.complete && (multi ? (votes.length === maxVotes && maxVotes > 0) : soloPick === film.id);
            const isSurvivor = st.complete && !isSacrificed;
            const cls = isSacrificed ? ' is-sacrificed' : isSurvivor ? ' is-survivor' : '';
            const statusText = st.complete
              ? (isSacrificed ? (multi ? `Cut · ${votes.length}` : 'Sacrificed') : (multi ? `Survives · ${votes.length}` : 'Survives'))
              : '';
            return `<button type="button" class="sr-sac-card${cls}" data-sac-pick="${esc(film.id)}"${st.complete ? ' disabled' : ''}>
              <span class="sr-sac-poster">${posterTag(film)}<span class="sr-palette-card-index" aria-hidden="true">${idx + 1}</span>${!st.complete ? '<span class="sr-sac-hover-cut" aria-hidden="true">Cut ✕</span>' : ''}<span class="sr-sac-stamp" aria-hidden="true"><span>Sacrificed</span></span></span>
              <span class="sr-sac-copy"><strong>${esc(film.title)}</strong><small>${esc(film.year)}${film.directors?.[0] ? ` · ${esc(film.directors[0])}` : ''}</small>${statusText ? `<span class="sr-sac-verdict-tag">${esc(statusText)}</span>` : ''}</span>
            </button>`;
          }).join('')}
        </div>
        ${!st.complete ? '<p class="sr-sac-hint" aria-hidden="true">Keys 1–3 to sacrifice one film</p>' : ''}
        ${st.complete && multi ? `<div class="sr-sac-tally-list" aria-label="Group votes">
          <span class="screening-kicker">Choices</span>
          ${st.dilemma.films.map(film => {
            const voters = tally.get(film.id) || [];
            return `<div class="sr-sac-tally-row"><strong>${esc(film.title)} (${esc(film.year)})</strong><span>${voters.length ? voters.map(n => `<bdi>${esc(n)}</bdi>`).join(', ') : 'Spared'}</span></div>`;
          }).join('')}
        </div>` : ''}
      </section>`;

      bindPlayerControls(activity, () => { initSacrificeState(sacPos); renderSacrifice(); });
      $('[data-sac-drawer]', activity)?.addEventListener('click', () => {
        sacDrawerOpen = !sacDrawerOpen;
        renderSacrifice();
        $('[data-sac-drawer]', activity)?.focus({preventScroll: true});
      });
      for (const chip of $$('[data-sac-group]', activity)) {
        chip.addEventListener('click', () => {
          const next = chip.dataset.sacGroup;
          if (!next || sacGroup === next) return;
          sacGroup = next;
          sacrificeDeck = getSacrificeSets();
          initSacrificeState(0);
          renderSacrifice();
        });
      }
      for (const btn of $$('[data-sac-pick]', activity)) {
        btn.addEventListener('click', () => {
          if (st.complete) return;
          st.picks[st.playerCursor] = btn.dataset.sacPick;
          if (st.playerCursor + 1 < st.players.length) st.playerCursor++;
          else st.complete = true;
          renderSacrifice();
          focusHeading(activity);
        });
      }
      for (const nextBtn of $$('[data-sac-next]', activity)) {
        nextBtn.addEventListener('click', () => {
          initSacrificeState(sacPos + 1);
          renderSacrifice();
          focusHeading(activity);
        });
      }
      $('[data-sac-copy]', activity)?.addEventListener('click', () => {
        copyChallengeLink({mode: 'sacrifice', group: sacGroup, dilemma: st.dilemma.id}, $('#sr-social-save-status', activity));
      });
      $('[data-sac-download]', activity)?.addEventListener('click', async e => {
        const btn = e.currentTarget, status = $('#sr-social-save-status', activity);
        btn.disabled = true;
        if (status) status.textContent = 'Preparing image…';
        try {
          const blob = await createSacrificeCard(st);
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `TS-Archive-One-Has-To-Go-${st.dilemma.id}.png`;
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          if (status) status.textContent = 'Image ready.';
        } catch {
          if (status) status.textContent = 'Could not save the image.';
        } finally { btn.disabled = false; }
      });
    }

    // =========================================================================
    // 3. HIGHER OR LOWER — STANDALONE CONTINUOUS STREAK MODE (Solo + Customize)
    // =========================================================================
    let hlBest = 0;
    try {
      const n = Number(localStorage.getItem(HL_BEST_KEY) || 0);
      if (Number.isSafeInteger(n) && n > 0) hlBest = n;
    } catch {}
    let hlRun = null;
    let hlCustomizeOpen = false;
    let hlFilterSig = '';

    const activeHLFilters = () => (getHigherFilters ? getHigherFilters() : {source: 'all', collection: 'all', ratingGap: 'all'});

    function startHigherRun() {
      const filters = activeHLFilters();
      hlFilterSig = JSON.stringify(filters);
      const pairs = data.quizPool(archive, 'higher', {...filters, random: strongRandom});
      hlRun = {
        deck: data.shuffle(pairs, strongRandom),
        cursor: 0,
        streak: 0,
        isNewBest: false,
        answered: null,
        hit: null,
        ended: false,
        history: []
      };
    }

    async function createHigherStreakCard(run) {
      try { await document.fonts.ready; await document.fonts.load('600 72px "Barlow Condensed"'); await document.fonts.load('400 150px "Instrument Serif"'); } catch {}
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      const bg = '#1d1a17', fg = '#f6ede1', accent = '#c9af8f', muted = '#bab1a5', pad = 66;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1080);

      const text = (v, x, y, sz, color = fg, fam = 'DM Sans', wt = 500) => {
        ctx.fillStyle = color;
        ctx.font = `${wt} ${sz}px "${fam}", Arial, sans-serif`;
        ctx.fillText(v, x, y);
      };

      const sampleFilms = [];
      const seen = new Set();
      for (const h of run.history) {
        for (const f of [h.left, h.right]) {
          if (f && !seen.has(f.id)) { seen.add(f.id); sampleFilms.push(f); }
          if (sampleFilms.length >= 4) break;
        }
        if (sampleFilms.length >= 4) break;
      }
      const imgs = await loadImages(sampleFilms.map(f => posterUrl(f)));
      const posterW = 166, posterH = 249, pGap = 22, posterY = 112;
      const startX = pad;
      sampleFilms.forEach((f, idx) => {
        const px = startX + idx * (posterW + pGap);
        drawCover(ctx, imgs.get(posterUrl(f)), px, posterY, posterW, posterH);
        ctx.strokeStyle = '#51483d';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(px, posterY, posterW, posterH);
      });

      text('THE T.S. ARCHIVE', pad, 78, 34, fg, 'Barlow Condensed', 700);
      text('CINEMA LAB · HIGHER OR LOWER · STREAK RUN', pad, 412, 22, accent, 'DM Sans', 600);
      text('Higher or Lower', pad, 482, 74, fg, 'Barlow Condensed', 600);

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 514); ctx.lineTo(1080 - pad, 514); ctx.stroke();

      text(String(run.streak), pad, 696, 174, fg, 'Instrument Serif', 400);
      const sw = ctx.measureText(String(run.streak)).width;
      text(run.streak === 1 ? 'correct in a row' : 'in a row', pad + sw + 26, 688, 52, accent, 'Instrument Serif', 400);
      text(`Personal best: ${hlBest} · Letterboxd ratings (${snapshotLabel})`, pad, 748, 25, muted, 'DM Sans', 400);

      const recent = run.history.slice(-6);
      const rowY = 794, rowH = 72, gap = 12;
      const boxW = recent.length ? (1080 - 2 * pad - (recent.length - 1) * gap) / recent.length : 140;
      recent.forEach((item, idx) => {
        const bx = pad + idx * (boxW + gap);
        ctx.fillStyle = item.hit ? '#5f7664' : '#79594d';
        ctx.fillRect(bx, rowY, boxW, rowH);
        text(item.hit ? 'HIT' : 'END', bx + 14, rowY + 34, 21, fg, 'DM Sans', 700);
        text(`★${item.right.rating.toFixed(2)}`, bx + 14, rowY + 60, 18, 'rgba(246,237,225,.84)', 'DM Sans', 500);
      });

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 972); ctx.lineTo(1080 - pad, 972); ctx.stroke();
      text('Which film ranks higher?', pad, 1024, 26, fg, 'Instrument Serif', 400);
      ctx.textAlign = 'right';
      text('PLAY THE ARCHIVE', 1080 - pad, 1024, 22, accent, 'DM Sans', 600);
      ctx.textAlign = 'left';

      return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG error')), 'image/png'));
    }

    function renderHigherStreak() {
      const filters = activeHLFilters();
      if (!hlRun || hlFilterSig !== JSON.stringify(filters)) startHigherRun();
      const run = hlRun;
      const optsMeta = data.gameFilterOptions ? data.gameFilterOptions(archive, 'higher', filters) : {eligibleCount: run.deck.length, sources: [], collections: []};
      const hasCustom = filters.source !== 'all' || filters.collection !== 'all' || filters.ratingGap !== 'all';
      const activeSummary = [
        filters.ratingGap !== 'all' && ((data.ratingGapFilters || []).find(([k]) => k === filters.ratingGap)?.[1]?.split(' ')[0]),
        filters.source !== 'all' && ((data.sourceFilters || []).find(([k]) => k === filters.source)?.[1]),
        filters.collection !== 'all' && ((data.thematicCollections || []).find(([k]) => k === filters.collection)?.[1])
      ].filter(Boolean).join(' · ');

      const customizeDrawer = hlCustomizeOpen ? `<div class="sr-customize-drawer" role="region" aria-label="Customize Higher or Lower">
        <div class="sr-customize-grid">
          <div class="sr-customize-row">
            <span class="sr-customize-label">Difficulty</span>
            <div class="sr-customize-pills">
              ${(data.ratingGapFilters || []).map(([k, l]) => `<button type="button" class="sr-filter-chip" data-hl-gap="${esc(k)}" aria-pressed="${filters.ratingGap === k}">${esc(l)}</button>`).join('')}
            </div>
          </div>
          ${optsMeta.sources.length ? `<div class="sr-customize-row">
            <span class="sr-customize-label">Library</span>
            <div class="sr-customize-pills">
              ${optsMeta.sources.map(([k, l]) => `<button type="button" class="sr-filter-chip" data-hl-source="${esc(k)}" aria-pressed="${filters.source === k}">${esc(l)}</button>`).join('')}
            </div>
          </div>` : ''}
          ${optsMeta.collections.length ? `<div class="sr-customize-row">
            <span class="sr-customize-label">Collection</span>
            <span class="sr-select-wrap"><select class="sr-select" id="sr-hl-collection" aria-label="Collection">
              ${optsMeta.collections.map(([k, l]) => `<option value="${esc(k)}"${filters.collection === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}
            </select></span>
          </div>` : ''}
        </div>
        <div class="sr-customize-foot">
          <span class="sr-customize-count">${optsMeta.eligibleCount} eligible ${optsMeta.eligibleCount === 1 ? 'pair' : 'pairs'}</span>
          ${hasCustom ? '<button type="button" class="sr-text-action" data-hl-reset-filters>Reset filters</button>' : ''}
        </div>
      </div>` : '';

      const trailCount = Math.min(8, Math.max(5, run.streak));
      const trailPips = `<span class="sr-hl-trail" aria-hidden="true">${Array.from({length: trailCount}, (_, i) => `<i class="${i < run.streak ? 'is-lit' : ''}"></i>`).join('')}</span>`;

      const topbar = `<div class="sr-quiz-topbar-wrap">
        <div class="sr-quiz-topbar" role="region" aria-label="Higher or Lower controls">
          <div class="sr-quiz-filters">
            <button type="button" class="sr-customize-toggle sr-filter-icon-btn${hlCustomizeOpen || hasCustom ? ' is-active' : ''}" data-hl-customize aria-expanded="${hlCustomizeOpen}" aria-label="Filter pairs" title="Filter pairs">${filterIconSvg}${activeSummary ? `<span class="sr-filter-summary">${esc(activeSummary)}</span>` : ''}${hasCustom ? '<i class="sr-filter-active-dot" aria-hidden="true"></i>' : ''}</button>
            <span class="sr-filter-sep" aria-hidden="true"></span>
            ${playersControlMarkup('toolbar', 'higher')}
          </div>
          <div class="sr-hl-streak-bar sr-hl-streak-compact" role="status">
            ${trailPips}
            <span class="sr-hl-stat is-accent"><small>Streak</small><b>${run.streak}</b></span>
            <span class="sr-hl-stat"><small>Best</small><b>${hlBest}</b></span>
          </div>
        </div>
        ${customizeDrawer}
      </div>`;

      if (!run.deck.length) {
        activity.innerHTML = `<section class="sr-hl-stage">
          ${topbar}
          <div class="sr-empty-filter">
            <p>No verified comparisons match this filter combination.</p>
            <button type="button" class="sr-secondary" data-hl-reset-filters>Reset filters</button>
          </div>
        </section>`;
      } else if (run.ended) {
        const headline = run.streak === 0 ? 'Streak ended at 0.' : `${run.streak} in a row.`;
        const sub = run.isNewBest && run.streak > 0
          ? `New personal best · Letterboxd averages (${snapshotLabel}).`
          : `Best: ${hlBest} · Letterboxd averages (${snapshotLabel}).`;
        activity.innerHTML = `<section class="sr-hl-stage">
          ${topbar}
          <div class="sr-results-header">
            <div>
              <span class="screening-kicker">Higher or Lower${run.isNewBest && run.streak > 0 ? ' · New Best' : ''}</span>
              <h2 tabindex="-1">${esc(headline)}</h2>
              <p>${esc(sub)}</p>
            </div>
            <div class="sr-result-actions">
              <p id="sr-hl-save-status" role="status"></p>
              <button type="button" class="sr-text-action" data-hl-copy>Copy link</button>
              <button type="button" class="sr-secondary" data-hl-download>Save streak card</button>
              <button type="button" class="sr-primary" data-hl-restart>Play again</button>
            </div>
          </div>
          <ol class="sr-result-list">
            ${run.history.map(item => `<li>
              ${posterTag(item.right)}
              <div>
                <span class="sr-result-player">${esc(item.theme)}</span>
                <strong>${esc(item.right.title)} (${esc(item.right.year)}) · ★ ${item.right.rating.toFixed(2)}</strong>
                <p>vs ${esc(item.left.title)} (${esc(item.left.year)}) · ★ ${item.left.rating.toFixed(2)}</p>
              </div>
              <span class="sr-result-status${item.hit ? ' is-match' : ''}">${item.hit ? 'Hit' : 'End'}</span>
            </li>`).join('')}
          </ol>
        </section>`;
      } else {
        const q = run.deck[run.cursor % run.deck.length];
        const left = q.leftFilm, right = q.rightFilm;
        const revealed = run.answered !== null;
        const rightStateClass = !revealed ? '' : (run.hit ? ' is-hit' : ' is-miss');
        const diff = (right.rating - left.rating);
        const diffText = `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)}`;
        activity.innerHTML = `<section class="sr-hl-stage">
          ${topbar}
          <div class="sr-quiz-heading sr-exp-heading">
            <div>
              <p class="screening-kicker">${esc(q.theme)}</p>
              <h2 tabindex="-1">Higher or Lower.</h2>
            </div>
          </div>
          <div class="sr-hl-arena">
            <article class="sr-hl-card is-reference">
              <span class="sr-hl-poster">${posterTag(left)}</span>
              <div class="sr-hl-info">
                <h3>${esc(left.title)}</h3>
                <span class="sr-hl-meta">${esc(left.year)}${left.directors?.[0] ? ` · ${esc(left.directors[0])}` : ''}</span>
                <div class="sr-hl-rating-box">
                  <span class="sr-hl-rating-value"><span class="sr-hl-star" aria-hidden="true">★</span>${left.rating.toFixed(2)}<small>/5</small></span>
                  <span class="sr-hl-rating-sub">${left.ratingCount ? `${Math.round(left.ratingCount / 1000).toLocaleString()}k ratings` : 'Letterboxd avg'}</span>
                </div>
              </div>
            </article>
            <span class="sr-hl-vs" aria-hidden="true">VS</span>
            <article class="sr-hl-card${rightStateClass}">
              <span class="sr-hl-poster">${posterTag(right)}</span>
              <div class="sr-hl-info">
                <h3>${esc(right.title)}</h3>
                <span class="sr-hl-meta">${esc(right.year)}${right.directors?.[0] ? ` · ${esc(right.directors[0])}` : ''}</span>
                ${revealed ? `<div class="sr-hl-rating-box">
                  <span class="sr-hl-rating-value"><span class="sr-hl-star" aria-hidden="true">★</span>${right.rating.toFixed(2)}<small>/5</small></span>
                  <span class="sr-hl-rating-sub">${esc(diffText)}</span>
                </div>` : ''}
                <div class="sr-hl-controls" role="group" aria-label="Predict Higher or Lower">
                  <button type="button" class="sr-hl-btn${revealed && q.correct.key === 'higher' ? ' is-correct' : revealed && run.answered === 'higher' && !run.hit ? ' is-incorrect' : ''}" data-hl-pick="higher"${revealed ? ' disabled' : ''}>Higher ▲</button>
                  <button type="button" class="sr-hl-btn${revealed && q.correct.key === 'lower' ? ' is-correct' : revealed && run.answered === 'lower' && !run.hit ? ' is-incorrect' : ''}" data-hl-pick="lower"${revealed ? ' disabled' : ''}>Lower ▼</button>
                </div>
              </div>
            </article>
          </div>
          ${revealed ? `<div class="sr-hl-verdict-bar ${run.hit ? 'is-hit' : 'is-miss'}" role="status">
            <div class="sr-hl-verdict-copy">
              <strong>${run.hit ? `Streak ${run.streak}` : 'Streak ended.'}</strong>
              <span>${esc(right.title)} ★ ${right.rating.toFixed(2)} vs ${esc(left.title)} ★ ${left.rating.toFixed(2)}</span>
            </div>
            <button type="button" class="sr-primary" data-hl-continue>${run.hit ? 'Next →' : 'See summary'}</button>
          </div>` : `<div class="sr-quiz-actions"><span class="sr-quiz-hint" aria-hidden="true">↑ Higher · ↓ Lower</span><span class="sr-hl-source-note">Letterboxd · ${esc(snapshotLabel)}</span></div>`}
        </section>`;
      }

      bindPlayerControls(activity);
      $('[data-hl-customize]', activity)?.addEventListener('click', () => {
        hlCustomizeOpen = !hlCustomizeOpen;
        renderHigherStreak();
      });
      const updateHL = patch => {
        if (setHigherFilters) setHigherFilters(patch);
        startHigherRun();
        renderHigherStreak();
      };
      for (const b of $$('[data-hl-gap]', activity)) b.addEventListener('click', () => updateHL({ratingGap: b.dataset.hlGap}));
      for (const b of $$('[data-hl-source]', activity)) b.addEventListener('click', () => updateHL({source: b.dataset.hlSource}));
      $('#sr-hl-collection', activity)?.addEventListener('change', e => updateHL({collection: e.target.value}));
      for (const r of $$('[data-hl-reset-filters]', activity)) r.addEventListener('click', () => updateHL({source: 'all', collection: 'all', ratingGap: 'all'}));

      for (const btn of $$('[data-hl-pick]', activity)) {
        btn.addEventListener('click', () => {
          if (run.answered !== null) return;
          const q = run.deck[run.cursor % run.deck.length];
          const pick = btn.dataset.hlPick;
          const hit = pick === q.correct.key;
          run.answered = pick;
          run.hit = hit;
          run.history.push({left: q.leftFilm, right: q.rightFilm, theme: q.theme, pick, hit});
          if (hit) {
            run.streak++;
            if (run.streak > hlBest) {
              hlBest = run.streak;
              run.isNewBest = true;
              try { localStorage.setItem(HL_BEST_KEY, String(hlBest)); } catch {}
              onRecord?.('higher', hlBest);
            }
          }
          renderHigherStreak();
          $('[data-hl-continue]', activity)?.focus({preventScroll: true});
        });
      }
      $('[data-hl-continue]', activity)?.addEventListener('click', () => {
        if (!run.hit || run.cursor + 1 >= run.deck.length) run.ended = true;
        else { run.cursor++; run.answered = null; run.hit = null; }
        renderHigherStreak();
        focusHeading(activity);
      });
      $('[data-hl-restart]', activity)?.addEventListener('click', () => {
        startHigherRun();
        renderHigherStreak();
        focusHeading(activity);
      });
      $('[data-hl-copy]', activity)?.addEventListener('click', () => {
        copyChallengeLink({mode: 'higher', source: filters.source, collection: filters.collection, gap: filters.ratingGap}, $('#sr-hl-save-status', activity));
      });
      $('[data-hl-download]', activity)?.addEventListener('click', async e => {
        const btn = e.currentTarget, status = $('#sr-hl-save-status', activity);
        btn.disabled = true;
        if (status) status.textContent = 'Preparing image…';
        try {
          const blob = await createHigherStreakCard(run);
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `TS-Archive-Higher-Or-Lower-Streak-${run.streak}.png`;
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          if (status) status.textContent = 'Image ready.';
        } catch {
          if (status) status.textContent = 'Could not save the image.';
        } finally { btn.disabled = false; }
      });
    }

    return {renderRanking, renderSacrifice, renderHigherStreak, resetHigherRun: () => { hlRun = null; }};
  }

  window.ArchiveSocialGames = {create};
})();
