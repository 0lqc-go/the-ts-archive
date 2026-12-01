/* Unscored social games (Blind Ranking, One Has to Go) and the standalone
   Higher or Lower continuous streak experience, plus 1080x1080 PNG share cards. */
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

  function create({archive, activity, data, esc, focusHeading, getPlayers, playersControlMarkup, bindPlayerControls, strongRandom}) {
    const collectedAt = archive.expansionCollectedAt || '2026-12-01';
    const snapshotLabel = (() => {
      const d = Date.parse(collectedAt + 'T00:00:00Z');
      if (!Number.isFinite(d)) return collectedAt;
      return new Intl.DateTimeFormat('en', {month: 'short', year: 'numeric', timeZone: 'UTC'}).format(new Date(d));
    })();

    const posterTag = (film, cls = '') => film?.poster
      ? `<img${cls ? ` class="${cls}"` : ''} src="${esc(film.poster)}" alt="" width="260" height="390" loading="eager" decoding="async">`
      : `<span class="${cls} sr-poster-placeholder" aria-hidden="true"></span>`;

    // =========================================================================
    // 1. BLIND RANKING (Unscored Social)
    // =========================================================================
    const rankingSets = archive.blindRankings || [];
    let rankSetIdx = rankingSets.length ? Math.floor(strongRandom() * rankingSets.length) : 0;
    let rankState = null;

    function initRankState(setIndex = rankSetIdx) {
      if (!rankingSets.length) { rankState = null; return; }
      rankSetIdx = ((setIndex % rankingSets.length) + rankingSets.length) % rankingSets.length;
      const set = rankingSets[rankSetIdx];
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
      const imgs = await loadImages(board.map(f => f?.poster));

      text('THE T.S. ARCHIVE', pad, 74, 30, fg, 'Barlow Condensed', 700);
      text('CINEMA LAB · BLIND RANKING · UNSCORED', pad, 120, 20, accent, 'DM Sans', 600);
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
        drawCover(ctx, imgs.get(film?.poster), px, py, pw, ph);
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
      if (!rankingSets.length) {
        activity.innerHTML = '<p class="sr-empty">No Blind Ranking sets are available yet.</p>';
        return;
      }
      const desiredPlayers = getPlayers('ranking').slice(0, 4);
      if (!rankState || rankState.players.length !== desiredPlayers.length) {
        initRankState(rankSetIdx);
      } else {
        rankState.players = desiredPlayers;
      }
      const st = rankState;
      const multi = st.players.length > 1;
      const topbar = `<div class="sr-social-topbar" role="region" aria-label="Blind Ranking controls">
        <div class="sr-social-controls">
          <span class="sr-social-unscored-pill">Social · Unscored</span>
          <label class="sr-field" for="sr-rank-set"><span>Set</span><span class="sr-select-wrap"><select class="sr-select" id="sr-rank-set" aria-label="Choose Blind Ranking set">
            ${rankingSets.map((s, idx) => `<option value="${idx}"${idx === rankSetIdx ? ' selected' : ''}>${esc(s.title)} (${esc(s.category)})</option>`).join('')}
          </select></span></label>
          <button type="button" class="sr-text-action" data-rank-shuffle>Random set</button>
          <span class="sr-filter-sep" aria-hidden="true"></span>
          ${playersControlMarkup('toolbar', 'ranking')}
        </div>
        ${!st.complete ? `<span class="sr-progress"><span class="sr-progress-count"><b>${Math.min(5, st.drawCursor + 1)}</b><span>/5</span></span></span>` : ''}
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
              <span class="screening-kicker">Blind Ranking · ${esc(st.set.category)}${multi ? ` · ${st.players.length} Players` : ''}</span>
              <h2 tabindex="-1">${esc(st.set.title)}.</h2>
              <p>${multi && consensus?.[0] ? `Group consensus #1: ${esc(consensus[0].film.title)} (${esc(consensus[0].film.year)}).` : 'Locked in — no second chances.'}</p>
            </div>
            <div class="sr-result-actions">
              <p id="sr-social-save-status" role="status"></p>
              <button type="button" class="sr-secondary" data-rank-download>Download ranking card</button>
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
          <div class="sr-quiz-actions"><button type="button" class="sr-text-action" data-rank-replay>Replay this set</button></div>
        </section>`;
      } else if (multi && st.handoff) {
        const pName = st.players[st.playerCursor];
        activity.innerHTML = `<section class="sr-social-shell">
          ${topbar}
          <div class="sr-handoff-inline">
            <div class="sr-handoff-inline-copy">
              <span class="sr-handoff-pill">Blind Ranking · Next player</span>
              <h2 tabindex="-1">Pass to <bdi>${esc(pName)}</bdi></h2>
              <p class="sr-handoff-inline-sub">Same five films (${esc(st.set.title)}), freshly shuffled — lock your own 1–5 ranking before comparing with the group.</p>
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
          <div class="sr-quiz-heading">
            <div>
              <p class="screening-kicker">Blind Ranking · ${esc(st.set.category)}${multi ? ` · ${esc(activeName)}` : ''}</p>
              <h2 tabindex="-1">${esc(st.set.title)}.</h2>
              <p class="sr-fragments-sub">${esc(st.set.subtitle)} Lock each film into an open slot before seeing what comes next.</p>
            </div>
          </div>
          <div class="sr-rank-board">
            <div class="sr-rank-draw-card">
              <span class="sr-social-unscored-pill">Draw ${st.drawCursor + 1} of 5</span>
              <div class="sr-rank-draw-poster">${posterTag(activeFilm)}</div>
              <div class="sr-rank-draw-copy">
                <h3>${esc(activeFilm.title)}</h3>
                <p>${esc(activeFilm.year)}${activeFilm.directors?.[0] ? ` · ${esc(activeFilm.directors[0])}` : ''}</p>
              </div>
            </div>
            <ol class="sr-rank-slots" aria-label="Choose a ranking slot from 1 to 5">
              ${board.map((placed, idx) => placed
                ? `<li class="sr-rank-slot is-locked${idx === 0 ? ' is-rank-1' : ''}">
                    <span class="sr-rank-num">#${idx + 1}</span>
                    <div class="sr-rank-slot-film">${posterTag(placed)}<div><strong>${esc(placed.title)}</strong><small>${esc(placed.year)}</small></div></div>
                    <span class="sr-rank-slot-cta">Locked</span>
                  </li>`
                : `<li><button type="button" class="sr-rank-slot${idx === 0 ? ' is-rank-1' : ''}" data-rank-slot="${idx}">
                    <span class="sr-rank-num">#${idx + 1}</span>
                    <span class="sr-rank-slot-empty">Empty slot — press ${idx + 1} or click to lock here</span>
                    <span class="sr-rank-slot-cta">Place #${idx + 1}</span>
                  </button></li>`
              ).join('')}
            </ol>
          </div>
        </section>`;
      }

      bindPlayerControls(activity, () => { initRankState(rankSetIdx); renderRanking(); });
      $('#sr-rank-set', activity)?.addEventListener('change', e => {
        initRankState(Number(e.target.value));
        renderRanking();
        focusHeading(activity);
      });
      $('[data-rank-shuffle]', activity)?.addEventListener('click', () => {
        const nextIdx = rankingSets.length > 1
          ? (rankSetIdx + 1 + Math.floor(strongRandom() * (rankingSets.length - 1))) % rankingSets.length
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
    // 2. ONE HAS TO GO (Unscored Social)
    // =========================================================================
    const sacrificeSets = archive.sacrifices || [];
    let sacOrder = data.shuffle(sacrificeSets.map((_, i) => i), strongRandom);
    let sacPos = 0;
    let sacState = null;

    function initSacrificeState(pos = sacPos) {
      if (!sacrificeSets.length) { sacState = null; return; }
      sacPos = ((pos % sacOrder.length) + sacOrder.length) % sacOrder.length;
      const dilemma = sacrificeSets[sacOrder[sacPos]];
      const players = getPlayers('sacrifice');
      sacState = {
        dilemma,
        players,
        playerCursor: 0,
        picks: Array(players.length).fill(null),
        complete: false
      };
    }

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

      // Pick the consensus eliminated film (or player 1's pick in solo)
      const counts = new Map(st.dilemma.films.map(f => [f.id, 0]));
      for (const pid of st.picks) if (counts.has(pid)) counts.set(pid, counts.get(pid) + 1);
      const elimId = st.players.length === 1
        ? st.picks[0]
        : [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const eliminated = st.dilemma.films.find(f => f.id === elimId) || st.dilemma.films[2];
      const survivors = st.dilemma.films.filter(f => f.id !== eliminated.id);

      const imgs = await loadImages(st.dilemma.films.map(f => f.poster));

      text('THE T.S. ARCHIVE', pad, 74, 30, fg, 'Barlow Condensed', 700);
      text(`CINEMA LAB · ONE HAS TO GO · ${st.dilemma.category.toUpperCase()}`, pad, 120, 20, accent, 'DM Sans', 600);
      text('Two survive. One is gone.', pad, 198, 72, fg, 'Instrument Serif', 400);
      text(st.dilemma.prompt, pad, 238, 23, muted, 'DM Sans', 400, 1080 - 2 * pad);

      ctx.strokeStyle = '#51483d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, 268); ctx.lineTo(1080 - pad, 268); ctx.stroke();

      // 3 poster columns: 2 survivors prominent + 1 sacrificed dimmed with red-bronze stamp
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
        drawCover(ctx, imgs.get(film.poster), px, py, pw, ph);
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
        ? `${st.players.length}-player group verdict · Unscored`
        : 'Three films. Sacrifice one.';
      text(foot, pad, 1028, 24, fg, 'Instrument Serif', 400);
      ctx.textAlign = 'right';
      text('THE T.S. ARCHIVE', 1080 - pad, 1028, 21, accent, 'DM Sans', 600);
      ctx.textAlign = 'left';

      return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG error')), 'image/png'));
    }

    function renderSacrifice() {
      if (!sacrificeSets.length) {
        activity.innerHTML = '<p class="sr-empty">No dilemmas are available yet.</p>';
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

      const topbar = `<div class="sr-social-topbar" role="region" aria-label="One Has to Go controls">
        <div class="sr-social-controls">
          <span class="sr-social-unscored-pill">Social · Unscored</span>
          <span class="sr-night-pool-tag">Dilemma ${sacPos + 1} of ${sacrificeSets.length}</span>
          <button type="button" class="sr-text-action" data-sac-next>Next dilemma</button>
          <span class="sr-filter-sep" aria-hidden="true"></span>
          ${playersControlMarkup('toolbar', 'sacrifice')}
        </div>
        ${multi && !st.complete ? `<span class="sr-progress"><span class="sr-progress-count"><b>${st.playerCursor + 1}</b><span>/${st.players.length}</span></span></span>` : ''}
      </div>`;

      const headingTitle = st.complete
        ? (multi ? 'The group verdict.' : 'Sacrifice locked.')
        : (multi ? `${esc(st.players[st.playerCursor])} — pick one to go.` : 'One has to go.');

      activity.innerHTML = `<section class="sr-social-shell">
        ${topbar}
        <div class="sr-quiz-heading">
          <div>
            <p class="screening-kicker">One Has to Go · ${esc(st.dilemma.category)}</p>
            <h2 tabindex="-1">${headingTitle}</h2>
            <p class="sr-fragments-sub">${esc(st.dilemma.prompt)}</p>
          </div>
          ${st.complete ? `<div class="sr-result-actions">
            <p id="sr-social-save-status" role="status"></p>
            <button type="button" class="sr-secondary" data-sac-download>Download result</button>
            <button type="button" class="sr-primary" data-sac-next>Next dilemma</button>
          </div>` : ''}
        </div>
        <div class="sr-sac-trio" role="group" aria-label="Choose one film to sacrifice">
          ${st.dilemma.films.map((film, idx) => {
            const votes = tally.get(film.id) || [];
            const isSacrificed = st.complete && (multi ? (votes.length === maxVotes && maxVotes > 0) : soloPick === film.id);
            const isSurvivor = st.complete && !isSacrificed;
            const cls = isSacrificed ? ' is-sacrificed' : isSurvivor ? ' is-survivor' : '';
            const badge = st.complete
              ? (isSacrificed ? (multi ? `Eliminated · ${votes.length} ${votes.length === 1 ? 'vote' : 'votes'}` : 'Sacrificed') : (multi ? `Survives · ${votes.length} ${votes.length === 1 ? 'vote' : 'votes'}` : 'Survives'))
              : `Option ${idx + 1} · Click to cut`;
            return `<button type="button" class="sr-sac-card${cls}" data-sac-pick="${esc(film.id)}"${st.complete ? ' disabled' : ''}>
              <span class="sr-sac-poster">${posterTag(film)}<span class="sr-sac-stamp" aria-hidden="true"><span>Sacrificed</span></span></span>
              <span class="sr-sac-badge"><span>${esc(badge)}</span></span>
              <span class="sr-sac-copy"><strong>${esc(film.title)}</strong><small>${esc(film.year)}${film.directors?.[0] ? ` · ${esc(film.directors[0])}` : ''}</small></span>
            </button>`;
          }).join('')}
        </div>
        ${st.complete && multi ? `<div class="sr-sac-tally-list" aria-label="Group votes">
          <span class="screening-kicker">Player choices</span>
          ${st.dilemma.films.map(film => {
            const voters = tally.get(film.id) || [];
            return `<div class="sr-sac-tally-row"><strong>${esc(film.title)} (${esc(film.year)})</strong><span>${voters.length ? voters.map(n => `<bdi>${esc(n)}</bdi>`).join(', ') : 'Spared by everyone'}</span></div>`;
          }).join('')}
        </div>` : ''}
      </section>`;

      bindPlayerControls(activity, () => { initSacrificeState(sacPos); renderSacrifice(); });
      for (const btn of $$('[data-sac-pick]', activity)) {
        btn.addEventListener('click', () => {
          if (st.complete) return;
          st.picks[st.playerCursor] = btn.dataset.sacPick;
          if (st.playerCursor + 1 < st.players.length) {
            st.playerCursor++;
          } else {
            st.complete = true;
          }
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
    // 3. HIGHER OR LOWER — STANDALONE CONTINUOUS STREAK MODE (Solo)
    // =========================================================================
    let hlBest = 0;
    try {
      const n = Number(localStorage.getItem(HL_BEST_KEY) || 0);
      if (Number.isSafeInteger(n) && n > 0) hlBest = n;
    } catch {}
    let hlRun = null;

    function startHigherRun() {
      const pairs = data.quizPool(archive, 'higher', {random: strongRandom});
      hlRun = {
        deck: data.shuffle(pairs, strongRandom),
        cursor: 0,
        streak: 0,
        isNewBest: false,
        answered: null, // 'higher' | 'lower'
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
      const imgs = await loadImages(sampleFilms.map(f => f.poster));
      const posterW = 166, posterH = 249, pGap = 22, posterY = 112;
      const startX = pad;
      sampleFilms.forEach((f, idx) => {
        const px = startX + idx * (posterW + pGap);
        drawCover(ctx, imgs.get(f.poster), px, posterY, posterW, posterH);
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
      if (!hlRun) startHigherRun();
      const run = hlRun;
      if (!run.deck.length) {
        activity.innerHTML = '<p class="sr-empty">No Higher or Lower comparisons are available yet.</p>';
        return;
      }

      const topbar = `<div class="sr-quiz-topbar" role="region" aria-label="Higher or Lower controls">
        <div class="sr-quiz-filters">
          <span class="sr-night-pool-tag">Continuous streak mode</span>
          <span class="sr-filter-sep" aria-hidden="true"></span>
          ${playersControlMarkup('toolbar', 'higher')}
        </div>
        <span class="sr-hl-source-note">Letterboxd community ratings · ${esc(snapshotLabel)}</span>
      </div>`;

      if (run.ended) {
        const headline = run.streak === 0 ? 'Streak ended at 0.' : `${run.streak} in a row.`;
        const sub = run.isNewBest && run.streak > 0
          ? `New personal best! Previous matches are listed below with verified Letterboxd averages (${snapshotLabel}).`
          : `Personal best: ${hlBest}. Verified Letterboxd averages (${snapshotLabel}).`;
        activity.innerHTML = `<section class="sr-hl-stage">
          ${topbar}
          <div class="sr-results-header">
            <div>
              <span class="screening-kicker">Higher or Lower · Streak Run</span>
              <h2 tabindex="-1">${esc(headline)}</h2>
              <p>${esc(sub)}</p>
            </div>
            <div class="sr-result-actions">
              <p id="sr-hl-save-status" role="status"></p>
              <button type="button" class="sr-secondary" data-hl-download>Download streak card</button>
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
              <span class="sr-result-status${item.hit ? ' is-match' : ''}">${item.hit ? 'Correct' : 'Missed'}</span>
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
          <div class="sr-hl-streak-bar">
            <div class="sr-hl-streak-stats">
              <span class="sr-hl-stat is-accent"><small>Streak</small><b>${run.streak}</b></span>
              <span class="sr-hl-stat"><small>Best</small><b>${hlBest}</b></span>
            </div>
            <span class="sr-hl-source-note">${esc(q.theme)} · Pair ${run.cursor + 1}</span>
          </div>
          <div class="sr-quiz-heading">
            <div>
              <p class="screening-kicker">Higher or Lower · Verified Letterboxd Average</p>
              <h2 tabindex="-1">Does ${esc(right.title)} rank higher or lower?</h2>
            </div>
          </div>
          <div class="sr-hl-arena">
            <article class="sr-hl-card is-reference">
              <span class="sr-hl-poster">${posterTag(left)}</span>
              <div class="sr-hl-info">
                <span class="sr-hl-role">Reference</span>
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
                <span class="sr-hl-role">Challenger</span>
                <h3>${esc(right.title)}</h3>
                <span class="sr-hl-meta">${esc(right.year)}${right.directors?.[0] ? ` · ${esc(right.directors[0])}` : ''}</span>
                <div class="sr-hl-rating-box${revealed ? '' : ' is-hidden'}">
                  <span class="sr-hl-rating-value">${revealed ? `<span class="sr-hl-star" aria-hidden="true">★</span>${right.rating.toFixed(2)}<small>/5</small>` : '? . ??'}</span>
                  <span class="sr-hl-rating-sub">${revealed ? `${diffText} vs ${left.title}` : 'Higher or lower?'}</span>
                </div>
                <div class="sr-hl-controls" role="group" aria-label="Predict Higher or Lower">
                  <button type="button" class="sr-hl-btn${revealed && q.correct.key === 'higher' ? ' is-correct' : revealed && run.answered === 'higher' && !run.hit ? ' is-incorrect' : ''}" data-hl-pick="higher"${revealed ? ' disabled' : ''}>Higher ▲</button>
                  <button type="button" class="sr-hl-btn${revealed && q.correct.key === 'lower' ? ' is-correct' : revealed && run.answered === 'lower' && !run.hit ? ' is-incorrect' : ''}" data-hl-pick="lower"${revealed ? ' disabled' : ''}>Lower ▼</button>
                </div>
              </div>
            </article>
          </div>
          ${revealed ? `<div class="sr-hl-verdict-bar ${run.hit ? 'is-hit' : 'is-miss'}" role="status">
            <div class="sr-hl-verdict-copy">
              <strong>${run.hit ? `Correct — streak ${run.streak}!` : 'Streak broken.'}</strong>
              <span>${esc(right.title)} holds ★ ${right.rating.toFixed(2)} vs ${esc(left.title)} at ★ ${left.rating.toFixed(2)} (${esc(snapshotLabel)}).</span>
            </div>
            <button type="button" class="sr-primary" data-hl-continue>${run.hit ? 'Next comparison →' : 'See streak summary'}</button>
          </div>` : `<div class="sr-quiz-actions"><span class="sr-quiz-hint" aria-hidden="true">Keys 1 / ↑ Higher · 2 / ↓ Lower</span></div>`}
        </section>`;
      }

      bindPlayerControls(activity);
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
            }
          }
          renderHigherStreak();
          $('[data-hl-continue]', activity)?.focus({preventScroll: true});
        });
      }
      $('[data-hl-continue]', activity)?.addEventListener('click', () => {
        if (!run.hit || run.cursor + 1 >= run.deck.length) {
          run.ended = true;
        } else {
          run.cursor++;
          run.answered = null;
          run.hit = null;
        }
        renderHigherStreak();
        focusHeading(activity);
      });
      $('[data-hl-restart]', activity)?.addEventListener('click', () => {
        startHigherRun();
        renderHigherStreak();
        focusHeading(activity);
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
