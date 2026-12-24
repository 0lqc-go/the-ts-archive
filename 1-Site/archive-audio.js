(() => {
  'use strict';

  // Same-origin continuity dossier iframes share the parent page's audio engine so
  // a tap in the parent unlocks playback immediately across slow mobile iframe loads
  // and keeps the daily score playing seamlessly when opening its own film card.
  try {
    if (window.parent && window.parent !== window && window.parent.location.origin === location.origin) {
      const parentAudio = window.parent.ArchiveAudio;
      if (parentAudio && typeof parentAudio._attachFrame === 'function') {
        parentAudio._attachFrame(window);
        window.addEventListener('pagehide', () => {
          try { parentAudio._detachFrame?.(window); } catch {}
        });
        window.ArchiveAudio = parentAudio;
        return;
      }
    }
  } catch {}

  const buffers = new Map();
  const loading = new Map();
  const rawBuffers = new Map();
  const rawLoading = new Map();
  const attachedFrames = new Set();
  const boundGestureWindows = new Set();
  const boundEarlyWindows = new Set();
  const boundPendingWindows = new Set();
  let previewsMap = null;
  let previewsPromise = null;

  let audioCtx = null;
  let gainNode = null;
  let sourceNode = null;
  let fallbackAudio = null;
  let active = null; // { kind, src, loopStart, loopEnd, duration, trackId, title, composer, film, art, startedAt, loading, fromAuto }
  let armedTrack = null;
  let gestureBound = false;
  let touchStartPos = null;
  let earlyUnlockBound = false;
  let earlyTouchStartPos = null;
  let pendingUnlockBound = false;
  let playVersion = 0;
  let tickTimer = null;
  const VOLUME = 0.78;

  function asElement(node) {
    return node && typeof node.closest === 'function' ? node : null;
  }

  function liveFrames() {
    for (const win of attachedFrames) {
      try {
        if (win.closed || !win.document) attachedFrames.delete(win);
      } catch {
        attachedFrames.delete(win);
      }
    }
    return [...attachedFrames];
  }

  function allWindows() {
    return [window, ...liveFrames()];
  }

  function allDocuments() {
    const docs = [document];
    for (const win of liveFrames()) {
      try {
        if (win.document) docs.push(win.document);
      } catch {}
    }
    return docs;
  }

  function loadPreviews() {
    if (previewsMap) return Promise.resolve(previewsMap);
    if (previewsPromise) return previewsPromise;
    const reader = window.ArchiveSite?.read
      ? window.ArchiveSite.read('content/score-previews.json')
      : fetch(new URL('content/score-previews.json', location.href).href, { cache: 'no-cache' })
          .then(res => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          });
    previewsPromise = reader
      .then(data => {
        previewsMap = (data && typeof data === 'object' && data.films) ? data.films : {};
        return previewsMap;
      })
      .catch(() => {
        previewsMap = {};
        return previewsMap;
      });
    return previewsPromise;
  }

  function scoreFor(slugOrFilm, info) {
    const slug = typeof slugOrFilm === 'string' ? slugOrFilm : (slugOrFilm?.slug || '');
    const directAmb = info?.ambience?.src ? info.ambience : null;
    if (directAmb) {
      return { kind: 'loop', ...directAmb };
    }
    const dailyAmb = slug ? window.ArchiveScreeningData?.ambienceFor?.(slug) : null;
    if (dailyAmb?.src) {
      return { kind: 'loop', ...dailyAmb };
    }
    const preview = slug && previewsMap ? previewsMap[slug] : null;
    if (preview?.src) {
      return { kind: 'preview', duration: 30, sourceName: 'Apple Music', ...preview };
    }
    return null;
  }

  function ensureAudioSession() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {}
  }

  function setMediaSession(track, playing) {
    try {
      if (!('mediaSession' in navigator)) return;
      if (playing && track) {
        const artwork = track.art ? [{ src: new URL(track.art, location.href).href, type: 'image/webp' }] : [];
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title || 'Original Score',
          artist: track.composer || 'The T.S. Archive',
          album: track.film || 'The T.S. Archive',
          artwork
        });
        navigator.mediaSession.playbackState = 'playing';
        navigator.mediaSession.setActionHandler('pause', () => stop());
        navigator.mediaSession.setActionHandler('stop', () => stop());
        navigator.mediaSession.setActionHandler('play', () => { if (track) start(track); });
      } else {
        navigator.mediaSession.playbackState = 'paused';
      }
    } catch {}
  }

  function fadeElement(el, target, ms) {
    const from = el.volume;
    const t0 = performance.now();
    const fadeId = (el._fadeId = (el._fadeId || 0) + 1);
    function step(now) {
      if (el._fadeId !== fadeId) return;
      const p = Math.min(1, (now - t0) / ms);
      try {
        el.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      } catch {}
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function prefetchRaw(src) {
    if (rawBuffers.has(src)) return Promise.resolve(rawBuffers.get(src));
    if (rawLoading.has(src)) return rawLoading.get(src);
    const promise = fetch(src)
      .then(res => {
        if (!res.ok) throw new Error('Audio HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(arr => {
        rawBuffers.set(src, arr);
        rawLoading.delete(src);
        return arr;
      })
      .catch(err => {
        rawLoading.delete(src);
        throw err;
      });
    rawLoading.set(src, promise);
    return promise;
  }

  function loadBuffer(src) {
    if (buffers.has(src)) return Promise.resolve(buffers.get(src));
    if (loading.has(src)) return loading.get(src);
    const promise = prefetchRaw(src)
      .then(arr => audioCtx.decodeAudioData(arr.slice(0)))
      .then(decoded => {
        buffers.set(src, decoded);
        loading.delete(src);
        return decoded;
      })
      .catch(err => {
        loading.delete(src);
        throw err;
      });
    loading.set(src, promise);
    return promise;
  }

  function unlockWebAudioSync() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted') {
        audioCtx.resume().catch(() => {});
      }
      const silent = audioCtx.createBuffer(1, 1, 22050);
      const node = audioCtx.createBufferSource();
      node.buffer = silent;
      node.connect(audioCtx.destination);
      node.start(0);
    } catch {}
  }

  function refreshApplePreviewUrl(trackId) {
    if (!trackId) return Promise.resolve(null);
    return fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(trackId)}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => data?.results?.[0]?.previewUrl || null)
      .catch(() => null);
  }

  function stopWebAudio() {
    const oldNode = sourceNode;
    const oldGain = gainNode;
    sourceNode = null;
    gainNode = null;
    if (oldGain && audioCtx) {
      try {
        oldGain.gain.cancelScheduledValues(audioCtx.currentTime);
        oldGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.085);
      } catch {}
    }
    if (oldNode) {
      setTimeout(() => {
        try { oldNode.stop(); oldNode.disconnect(); } catch {}
      }, 320);
    }
  }

  function stopFallback() {
    if (!fallbackAudio) return;
    const el = fallbackAudio;
    fallbackAudio = null;
    el._stopped = true;
    fadeElement(el, 0, 260);
    setTimeout(() => {
      try { el.pause(); } catch {}
    }, 280);
  }

  function onTouchStart(event) {
    const t = event.touches?.[0];
    touchStartPos = t && event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  }

  function bindGestureOnWindow(win) {
    if (boundGestureWindows.has(win)) return;
    boundGestureWindows.add(win);
    try {
      win.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
      win.addEventListener('touchend', onFirstGesture, { capture: true, passive: true });
      win.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
      win.addEventListener('click', onFirstGesture, { capture: true, passive: true });
      win.addEventListener('keydown', onFirstGesture, { capture: true });
    } catch {}
  }

  function unbindGestureOnWindow(win) {
    if (!boundGestureWindows.has(win)) return;
    boundGestureWindows.delete(win);
    try {
      win.removeEventListener('touchstart', onTouchStart, true);
      win.removeEventListener('touchend', onFirstGesture, true);
      win.removeEventListener('pointerdown', onFirstGesture, true);
      win.removeEventListener('click', onFirstGesture, true);
      win.removeEventListener('keydown', onFirstGesture, true);
    } catch {}
  }

  function unbindGestureUnlock() {
    if (!gestureBound) return;
    gestureBound = false;
    touchStartPos = null;
    for (const win of [...boundGestureWindows]) unbindGestureOnWindow(win);
  }

  function clearArmed() {
    armedTrack = null;
    unbindGestureUnlock();
  }

  function onPendingUnlock() {
    if (!active?.loading || (audioCtx && audioCtx.state === 'running')) {
      unbindPendingUnlock();
      return;
    }
    unlockWebAudioSync();
    if (audioCtx?.state === 'running') unbindPendingUnlock();
  }

  function bindPendingOnWindow(win) {
    if (boundPendingWindows.has(win)) return;
    boundPendingWindows.add(win);
    try {
      win.addEventListener('pointerup', onPendingUnlock, { capture: true, passive: true });
      win.addEventListener('click', onPendingUnlock, { capture: true, passive: true });
    } catch {}
  }

  function unbindPendingOnWindow(win) {
    if (!boundPendingWindows.has(win)) return;
    boundPendingWindows.delete(win);
    try {
      win.removeEventListener('pointerup', onPendingUnlock, true);
      win.removeEventListener('click', onPendingUnlock, true);
    } catch {}
  }

  function bindPendingUnlock() {
    if (pendingUnlockBound) return;
    pendingUnlockBound = true;
    for (const win of allWindows()) bindPendingOnWindow(win);
  }

  function unbindPendingUnlock() {
    if (!pendingUnlockBound) return;
    pendingUnlockBound = false;
    for (const win of [...boundPendingWindows]) unbindPendingOnWindow(win);
  }

  function onFirstGesture(event) {
    if (!armedTrack) { unbindGestureUnlock(); return; }
    if (event.type === 'pointerdown' && event.pointerType === 'touch') return;
    if (event.type === 'touchend') {
      const t = event.changedTouches?.[0];
      const startPos = touchStartPos;
      touchStartPos = null;
      if (t && startPos && Math.hypot(t.clientX - startPos.x, t.clientY - startPos.y) > 12) {
        // Ignore scroll/swipe gestures so armed playback stays ready for the first tap.
        return;
      }
    }
    const target = asElement(event.target);
    if (target?.closest('.dialog-close') || target?.id === 'film-file-dialog') {
      clearArmed();
      syncUI();
      return;
    }
    if (target?.closest('[data-archive-score], .daily-recent-item, .screening-daily-reset')) {
      // Let the target control's own click handler start or toggle the right track directly.
      unlockWebAudioSync();
      clearArmed();
      return;
    }
    if (target?.closest('a[href*="awards.html"], [data-home-discover]')) {
      // Unlock audio synchronously on the card tap so the opened film dossier can play immediately.
      unlockWebAudioSync();
      clearArmed();
      syncUI();
      return;
    }
    if (event.type === 'keydown' && event.key === 'Escape') {
      clearArmed();
      syncUI();
      return;
    }
    const track = armedTrack;
    if (track.kind !== 'preview') {
      unlockWebAudioSync();
      // Keep a synthetic-click safety net active if touchend has not transitioned state to running yet.
      if (event.type === 'touchend' && (!audioCtx || audioCtx.state !== 'running')) {
        bindPendingUnlock();
      }
    }
    clearArmed();
    start(track, { fromGesture: true });
  }

  function onEarlyTouchStart(event) {
    const t = event.touches?.[0];
    earlyTouchStartPos = t && event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  }

  function bindEarlyOnWindow(win) {
    if (boundEarlyWindows.has(win)) return;
    boundEarlyWindows.add(win);
    try {
      win.addEventListener('touchstart', onEarlyTouchStart, { capture: true, passive: true });
      win.addEventListener('touchend', onEarlyGesture, { capture: true, passive: true });
      win.addEventListener('pointerdown', onEarlyGesture, { capture: true, passive: true });
      win.addEventListener('click', onEarlyGesture, { capture: true, passive: true });
      win.addEventListener('keydown', onEarlyGesture, { capture: true });
    } catch {}
  }

  function unbindEarlyOnWindow(win) {
    if (!boundEarlyWindows.has(win)) return;
    boundEarlyWindows.delete(win);
    try {
      win.removeEventListener('touchstart', onEarlyTouchStart, true);
      win.removeEventListener('touchend', onEarlyGesture, true);
      win.removeEventListener('pointerdown', onEarlyGesture, true);
      win.removeEventListener('click', onEarlyGesture, true);
      win.removeEventListener('keydown', onEarlyGesture, true);
    } catch {}
  }

  function unbindEarlyUnlock() {
    if (!earlyUnlockBound) return;
    earlyUnlockBound = false;
    earlyTouchStartPos = null;
    for (const win of [...boundEarlyWindows]) unbindEarlyOnWindow(win);
  }

  function onEarlyGesture(event) {
    if (armedTrack) {
      unbindEarlyUnlock();
      return;
    }
    if (event.type === 'pointerdown' && event.pointerType === 'touch') return;
    if (event.type === 'touchend') {
      const t = event.changedTouches?.[0];
      const startPos = earlyTouchStartPos;
      earlyTouchStartPos = null;
      if (t && startPos && Math.hypot(t.clientX - startPos.x, t.clientY - startPos.y) > 12) return;
    }
    if (event.type === 'keydown' && event.key === 'Escape') return;
    const target = asElement(event.target);
    if (target?.closest('.dialog-close') || target?.id === 'film-file-dialog') {
      return;
    }
    // Always unlock WebAudio synchronously on the first real tap/click, even when tapping a film card.
    unlockWebAudioSync();
    if (target?.closest('[data-archive-score], .daily-recent-item, .screening-daily-reset, a[href*="awards.html"], [data-home-discover]')) {
      return;
    }
    // If a cold autoStart is currently stalling/failing, immediately promote it to a gesture-backed start.
    if (active && active.fromAuto && active.loading) {
      const pending = { ...active };
      if (event.type === 'touchend' && pending.kind !== 'preview' && (!audioCtx || audioCtx.state !== 'running')) {
        bindPendingUnlock();
      }
      unbindEarlyUnlock();
      start(pending, { fromGesture: true });
      return;
    }
    if (audioCtx) {
      if (audioCtx.state === 'running') {
        unbindEarlyUnlock();
      } else {
        audioCtx.addEventListener('statechange', () => {
          if (audioCtx?.state === 'running') unbindEarlyUnlock();
        }, { once: true });
      }
    }
  }

  function bootEarlyAudio() {
    // Pre-unlock WebAudio on any early tap/click while JSON data is still loading.
    if (!earlyUnlockBound) {
      earlyUnlockBound = true;
      for (const win of allWindows()) bindEarlyOnWindow(win);
    }
    // Start downloading curated loop audio in parallel with JSON data on entry.
    try {
      const sd = window.ArchiveScreeningData;
      if (!sd) return;
      const params = new URLSearchParams(location.search);
      const filmSlug = params.get('film');
      if (filmSlug && params.get('score') !== '0') {
        const amb = sd.ambienceFor?.(filmSlug);
        if (amb?.src) prefetchRaw(amb.src).catch(() => {});
      } else if (document.body?.dataset.page === 'home') {
        const amb = sd.dailyAmbienceFor?.();
        if (amb?.src) prefetchRaw(amb.src).catch(() => {});
      }
    } catch {}
  }

  function armForGesture(track) {
    unbindEarlyUnlock();
    unbindPendingUnlock();
    armedTrack = track;
    if (!gestureBound) {
      gestureBound = true;
      for (const win of allWindows()) bindGestureOnWindow(win);
    }
    // Pre-fetch raw audio bytes quietly while armed (without blocking on a suspended AudioContext).
    if (track.kind !== 'preview') {
      prefetchRaw(track.src).catch(() => {});
    }
    syncUI();
  }

  function raceTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(resolve => setTimeout(resolve, ms))
    ]);
  }

  function formatClock(sec) {
    const total = Math.max(0, Math.floor(sec));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatShortClock(sec) {
    const total = Math.max(0, Math.floor(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function syncUI() {
    const src = active?.src || '';
    const armedSrc = armedTrack?.src || '';
    const isLoading = Boolean(active?.loading);
    const isPreviewActive = active?.kind === 'preview';
    let elapsed = 0;
    let dur = active?.duration || active?.loopEnd || (isPreviewActive ? 30 : 58.94);
    if (active && !isLoading) {
      if (isPreviewActive && fallbackAudio) {
        elapsed = fallbackAudio.currentTime || 0;
        if (Number.isFinite(fallbackAudio.duration) && fallbackAudio.duration > 1) {
          dur = fallbackAudio.duration;
          active.duration = dur;
        }
      } else {
        elapsed = (performance.now() - active.startedAt) / 1000;
      }
    }
    let pct = 0;
    if (active && !isLoading && dur > 0) {
      if (isPreviewActive) {
        pct = Math.min(100, (elapsed / dur) * 100);
      } else {
        const ls = active.loopStart > 0 && active.loopStart < dur ? active.loopStart : 0;
        const pos = ls > 0 && elapsed >= dur
          ? ls + ((elapsed - ls) % (dur - ls))
          : (ls > 0 ? elapsed : (elapsed % dur));
        pct = (pos / dur) * 100;
      }
    }

    for (const doc of allDocuments()) {
      doc.querySelectorAll('[data-archive-score]').forEach(btn => {
        const btnKind = btn.dataset.scoreKind === 'preview' ? 'preview' : 'loop';
        const match = Boolean(src) && btn.dataset.scoreSrc === src;
        const armed = !match && Boolean(armedSrc) && btn.dataset.scoreSrc === armedSrc;
        btn.setAttribute('aria-pressed', String(match));
        btn.classList.toggle('is-playing', match && !isLoading);
        btn.classList.toggle('is-loading', match && isLoading);
        btn.classList.toggle('is-armed', armed);
        const container = btn.closest('.file-score-wrap, .daily-score-wrap, .hero-score-wrap');
        if (container) {
          container.classList.toggle('is-playing', match && !isLoading);
          container.classList.toggle('is-loading', match && isLoading);
          container.classList.toggle('is-armed', armed);
          const timeEl = container.querySelector('[data-score-time]');
          if (timeEl) {
            if (match) {
              if (isLoading) timeEl.textContent = '…';
              else if (isPreviewActive) timeEl.textContent = `${formatShortClock(elapsed)} / ${formatShortClock(dur)}`;
              else timeEl.textContent = formatClock(elapsed);
            } else {
              timeEl.textContent = btnKind === 'preview' ? '0:30' : '∞';
            }
          }
          const fillEl = container.querySelector('[data-score-fill]');
          if (fillEl) fillEl.style.width = match ? `${pct.toFixed(2)}%` : '0%';
        }
      });
    }
  }

  function startTicker() {
    if (tickTimer) return;
    tickTimer = setInterval(syncUI, 280);
  }

  function stopTicker() {
    if (!tickTimer) return;
    clearInterval(tickTimer);
    tickTimer = null;
  }

  function stop() {
    playVersion++;
    clearArmed();
    unbindPendingUnlock();
    const prev = active;
    active = null;
    stopTicker();
    stopWebAudio();
    stopFallback();
    setMediaSession(prev, false);
    syncUI();
  }

  function stopFor(src) {
    if (!src) return;
    if (armedTrack?.src === src) { clearArmed(); syncUI(); }
    if (active?.src === src) stop();
  }

  async function startPreview(track, version, { fromAuto = false, fromGesture = false, retried = false } = {}) {
    const el = new Audio();
    el.loop = false;
    el.preload = 'auto';
    el.volume = 0.01;
    el.src = track.src;
    fallbackAudio = el;

    el.addEventListener('timeupdate', () => {
      if (el._stopped || el !== fallbackAudio) return;
      if (Number.isFinite(el.duration) && el.duration > 3) {
        const rem = el.duration - el.currentTime;
        if (rem <= 1.35 && !el._fadingOut) {
          el._fadingOut = true;
          fadeElement(el, 0.001, Math.max(250, rem * 950));
        }
      }
    });
    el.addEventListener('ended', () => {
      if (el._stopped || el !== fallbackAudio) return;
      fallbackAudio = null;
      const prev = active;
      active = null;
      stopTicker();
      setMediaSession(prev, false);
      syncUI();
    });

    try {
      const playPromise = el.play();
      if (fromAuto) {
        await Promise.race([
          playPromise,
          new Promise((_, reject) => setTimeout(() => reject(new Error('AutoplayTimeout')), 750))
        ]);
      } else {
        await playPromise;
      }
      if (version !== playVersion || !active) {
        el.pause();
        return false;
      }
      fadeElement(el, VOLUME, 450);
      active.startedAt = performance.now();
      active.duration = (Number.isFinite(el.duration) && el.duration > 1) ? el.duration : (Number(track.duration) || 30);
      active.loading = false;
      active.fromAuto = false;
      setMediaSession(active, true);
      startTicker();
      syncUI();
      return true;
    } catch (err) {
      try { el.pause(); } catch {}
      if (fallbackAudio === el) fallbackAudio = null;
      if (version !== playVersion || !active) return false;

      // Self-heal stale previewUrl once via official iTunes lookup by trackId.
      const isAutoplayBlocked = err?.name === 'NotAllowedError' || err?.message === 'AutoplayTimeout';
      if (!isAutoplayBlocked && !retried && track.trackId) {
        const freshUrl = await refreshApplePreviewUrl(track.trackId);
        if (version !== playVersion || !active) return false;
        if (freshUrl && freshUrl !== track.src) {
          const oldSrc = track.src;
          track.src = freshUrl;
          active.src = freshUrl;
          if (previewsMap) {
            for (const entry of Object.values(previewsMap)) {
              if (entry && entry.trackId === track.trackId) entry.src = freshUrl;
            }
          }
          for (const doc of allDocuments()) {
            doc.querySelectorAll('[data-archive-score]').forEach(btn => {
              if (btn.dataset.scoreSrc === oldSrc) btn.dataset.scoreSrc = freshUrl;
            });
          }
          return startPreview(track, version, { fromAuto, fromGesture, retried: true });
        }
      }

      active = null;
      stopTicker();
      if (fromAuto || (fromGesture && isAutoplayBlocked)) {
        armForGesture(track);
      } else {
        syncUI();
      }
      return false;
    }
  }

  async function start(track, { fromAuto = false, fromGesture = false, _retried = false } = {}) {
    if (!track?.src) return false;
    clearArmed();
    try {
      if (window.parent && window.parent !== window && window.parent.ArchiveAudio !== window.ArchiveAudio) {
        window.parent.ArchiveAudio?.stop?.();
      }
    } catch {}
    const version = ++playVersion;
    const kind = track.kind === 'preview' ? 'preview' : 'loop';
    ensureAudioSession();
    stopWebAudio();
    stopFallback();

    active = {
      kind,
      src: track.src,
      loopStart: Math.max(0, Number(track.loopStart) || 0),
      loopEnd: Number(track.loopEnd) || 0,
      duration: Number(track.duration) || Number(track.loopEnd) || (kind === 'preview' ? 30 : 0),
      trackId: track.trackId || '',
      title: track.title || '',
      composer: track.composer || '',
      film: track.film || '',
      art: track.art || '',
      startedAt: performance.now(),
      loading: true,
      fromAuto: Boolean(fromAuto)
    };
    syncUI();

    if (kind === 'preview') {
      return startPreview({ ...track, kind }, version, { fromAuto, fromGesture });
    }

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error('No WebAudio');
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted') {
        const resumePromise = audioCtx.resume().catch(() => {});
        await (fromAuto ? raceTimeout(resumePromise, 240) : raceTimeout(resumePromise, 1500));
      }
      if (version !== playVersion || !active) return false;
      if (audioCtx.state !== 'running') {
        throw new Error('AutoplayBlocked');
      }

      const buf = await loadBuffer(track.src);
      if (version !== playVersion || !active) return false;
      if (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted') {
        const resumePromise = audioCtx.resume().catch(() => {});
        await (fromAuto ? raceTimeout(resumePromise, 240) : raceTimeout(resumePromise, 1500));
      }
      if (version !== playVersion || !active) return false;
      if (audioCtx.state !== 'running') {
        throw new Error('AutoplayBlocked');
      }

      unbindEarlyUnlock();
      unbindPendingUnlock();
      const loopEnd = active.loopEnd > 0 ? Math.min(active.loopEnd, buf.duration) : buf.duration;
      const loopStart = active.loopStart > 0 && active.loopStart < loopEnd ? active.loopStart : 0;
      gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(VOLUME, audioCtx.currentTime + 0.45);
      gainNode.connect(audioCtx.destination);

      sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = buf;
      sourceNode.loop = true;
      sourceNode.loopStart = loopStart;
      sourceNode.loopEnd = loopEnd;
      sourceNode.connect(gainNode);
      sourceNode.start(0);

      active.loopStart = loopStart;
      active.loopEnd = loopEnd;
      active.duration = loopEnd;
      active.startedAt = performance.now();
      active.loading = false;
      active.fromAuto = false;
      setMediaSession(active, true);
      startTicker();
      syncUI();
      return true;
    } catch {
      if (version !== playVersion || !active) return false;
      // If a user gesture unlocked WebAudio while the previous step was failing, retry WebAudio immediately.
      if (!_retried && audioCtx?.state === 'running') {
        return start(track, { fromGesture: true, _retried: true });
      }
      try {
        const el = new Audio(track.src);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0.01;
        fallbackAudio = el;
        const fbLoopEnd = active.loopEnd > 0 ? active.loopEnd : 0;
        const fbLoopStart = active.loopStart > 0 && (!fbLoopEnd || active.loopStart < fbLoopEnd) ? active.loopStart : 0;
        if (fbLoopStart > 0 || fbLoopEnd > 0) {
          el.addEventListener('timeupdate', () => {
            if (el._stopped || el !== fallbackAudio) return;
            const end = fbLoopEnd > 0 ? fbLoopEnd : (Number.isFinite(el.duration) ? el.duration - 0.15 : 0);
            if (end > fbLoopStart && el.currentTime >= end) {
              try { el.currentTime = fbLoopStart; } catch {}
            }
          });
        }
        const playPromise = el.play();
        if (fromAuto) {
          await Promise.race([
            playPromise,
            new Promise((_, reject) => setTimeout(() => reject(new Error('AutoplayTimeout')), 550))
          ]);
        } else {
          await playPromise;
        }
        if (version !== playVersion || !active) {
          el.pause();
          return false;
        }
        unbindEarlyUnlock();
        unbindPendingUnlock();
        fadeElement(el, VOLUME, 520);
        active.startedAt = performance.now();
        active.duration = fbLoopEnd || el.duration || 58.94;
        active.loading = false;
        active.fromAuto = false;
        setMediaSession(active, true);
        startTicker();
        syncUI();
        return true;
      } catch {
        if (fallbackAudio) {
          try { fallbackAudio.pause(); } catch {}
        }
        fallbackAudio = null;
        if (version !== playVersion) return false;
        if (!_retried && audioCtx?.state === 'running') {
          return start(track, { fromGesture: true, _retried: true });
        }
        active = null;
        stopTicker();
        unbindPendingUnlock();
        if (fromAuto || fromGesture) {
          armForGesture(track);
        } else {
          syncUI();
        }
        return false;
      }
    }
  }

  function autoStart(track) {
    if (!track?.src) return Promise.resolve(false);
    if (active && active.src === track.src && !active.loading) {
      syncUI();
      return Promise.resolve(true);
    }
    return start(track, { fromAuto: true });
  }

  function readTrack(btn) {
    return {
      kind: btn.dataset.scoreKind === 'preview' ? 'preview' : 'loop',
      src: btn.dataset.scoreSrc || '',
      loopStart: Number(btn.dataset.scoreLoopStart) || 0,
      loopEnd: Number(btn.dataset.scoreLoopEnd) || 0,
      duration: Number(btn.dataset.scoreDuration) || 0,
      trackId: btn.dataset.scoreTrackId || '',
      title: btn.dataset.scoreTitle || '',
      composer: btn.dataset.scoreComposer || '',
      film: btn.dataset.scoreFilm || '',
      art: btn.dataset.scoreArt || ''
    };
  }

  const canHover = () => window.matchMedia?.('(hover: hover)').matches;

  function clearReveal(btn) {
    const wrap = btn?.closest('.file-score-wrap, .daily-score-wrap, .hero-score-wrap');
    if (!wrap) return;
    clearTimeout(wrap._revealTimer);
    wrap.classList.remove('is-revealed');
  }

  function flashReveal(btn) {
    if (canHover()) return;
    const wrap = btn.closest('.file-score-wrap, .daily-score-wrap, .hero-score-wrap');
    if (!wrap) return;
    wrap.classList.add('is-revealed');
    clearTimeout(wrap._revealTimer);
    wrap._revealTimer = setTimeout(() => wrap.classList.remove('is-revealed'), 2000);
  }

  function toggle(track, triggerBtn) {
    if (!track?.src) return;
    if (active && active.src === track.src) {
      if (active.loading) {
        if (track.kind !== 'preview') unlockWebAudioSync();
        if (active.fromAuto) start(track);
        if (triggerBtn) flashReveal(triggerBtn);
        return;
      }
      stop();
      clearReveal(triggerBtn);
    } else {
      if (track.kind !== 'preview') unlockWebAudioSync();
      start(track);
      if (triggerBtn) flashReveal(triggerBtn);
    }
  }

  function onScoreButtonClick(event) {
    const target = asElement(event.target);
    const btn = target?.closest('[data-archive-score]');
    if (!btn) return;
    event.preventDefault();
    toggle(readTrack(btn), btn);
  }

  function _attachFrame(frameWin) {
    if (!frameWin || frameWin === window || attachedFrames.has(frameWin)) return;
    attachedFrames.add(frameWin);
    try {
      frameWin.document?.addEventListener('click', onScoreButtonClick);
    } catch {}
    if (gestureBound) bindGestureOnWindow(frameWin);
    if (earlyUnlockBound) bindEarlyOnWindow(frameWin);
    if (pendingUnlockBound) bindPendingOnWindow(frameWin);
    syncUI();
  }

  function _detachFrame(frameWin) {
    if (!frameWin || !attachedFrames.has(frameWin)) return;
    attachedFrames.delete(frameWin);
    try {
      frameWin.document?.removeEventListener('click', onScoreButtonClick);
    } catch {}
    unbindGestureOnWindow(frameWin);
    unbindEarlyOnWindow(frameWin);
    unbindPendingOnWindow(frameWin);
  }

  document.addEventListener('click', onScoreButtonClick);
  window.addEventListener('pagehide', () => stop());
  bootEarlyAudio();

  window.ArchiveAudio = Object.freeze({
    loadPreviews,
    scoreFor,
    toggle,
    start,
    autoStart,
    stop,
    stopFor,
    syncUI,
    isPlaying: src => Boolean(active && !active.loading && (!src || active.src === src)),
    isArmed: src => Boolean(armedTrack && (!src || armedTrack.src === src)),
    _attachFrame,
    _detachFrame
  });
})();
