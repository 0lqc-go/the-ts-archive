(() => {
  'use strict';

  const buffers = new Map();
  const loading = new Map();

  let audioCtx = null;
  let gainNode = null;
  let sourceNode = null;
  let fallbackAudio = null;
  let active = null; // { src, loopEnd, title, composer, film, art, startedAt, duration, loading }
  let armedTrack = null;
  let gestureBound = false;
  let playVersion = 0;
  let tickTimer = null;
  const VOLUME = 0.78;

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
    function step(now) {
      const p = Math.min(1, (now - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function loadBuffer(src) {
    if (buffers.has(src)) return Promise.resolve(buffers.get(src));
    if (loading.has(src)) return loading.get(src);
    const promise = fetch(src)
      .then(res => {
        if (!res.ok) throw new Error('Audio HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(arr => audioCtx.decodeAudioData(arr))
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
    fadeElement(el, 0, 260);
    setTimeout(() => {
      try { el.pause(); } catch {}
    }, 280);
  }

  function unbindGestureUnlock() {
    if (!gestureBound) return;
    gestureBound = false;
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('touchstart', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  }

  function clearArmed() {
    armedTrack = null;
    unbindGestureUnlock();
  }

  function onFirstGesture(event) {
    if (!armedTrack) { unbindGestureUnlock(); return; }
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('.dialog-close') || target?.id === 'film-file-dialog') {
      clearArmed();
      syncUI();
      return;
    }
    if (target?.closest('[data-archive-score]')) {
      // Let the normal click toggle handle it cleanly.
      clearArmed();
      return;
    }
    if (event.type === 'keydown' && event.key === 'Escape') {
      clearArmed();
      syncUI();
      return;
    }
    const track = armedTrack;
    clearArmed();
    start(track);
  }

  function armForGesture(track) {
    armedTrack = track;
    if (!gestureBound) {
      gestureBound = true;
      window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('keydown', onFirstGesture, { capture: true });
    }
    // Pre-fetch the tiny loop file quietly while armed so first tap starts instantly.
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        loadBuffer(track.src).catch(() => {});
      }
    } catch {}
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

  function syncUI() {
    const src = active?.src || '';
    const armedSrc = armedTrack?.src || '';
    const isLoading = Boolean(active?.loading);
    const elapsed = active && !isLoading ? (performance.now() - active.startedAt) / 1000 : 0;
    const dur = active?.duration || active?.loopEnd || 58.94;
    const pct = active && !isLoading && dur > 0 ? ((elapsed % dur) / dur) * 100 : 0;

    document.querySelectorAll('[data-archive-score]').forEach(btn => {
      const match = Boolean(src) && btn.dataset.scoreSrc === src;
      const armed = !match && Boolean(armedSrc) && btn.dataset.scoreSrc === armedSrc;
      btn.setAttribute('aria-pressed', String(match));
      btn.classList.toggle('is-playing', match && !isLoading);
      btn.classList.toggle('is-loading', match && isLoading);
      btn.classList.toggle('is-armed', armed);
      const container = btn.closest('.file-score-wrap, .daily-score-strip, .hero-foot-meta');
      if (container) {
        container.classList.toggle('is-playing', match && !isLoading);
        container.classList.toggle('is-loading', match && isLoading);
        container.classList.toggle('is-armed', armed);
        const timeEl = container.querySelector('[data-score-time]');
        if (timeEl) timeEl.textContent = match ? (isLoading ? '…' : formatClock(elapsed)) : '∞';
        const fillEl = container.querySelector('[data-score-fill]');
        if (fillEl) fillEl.style.width = match ? `${pct.toFixed(2)}%` : '0%';
      }
    });
  }

  function startTicker() {
    if (tickTimer) return;
    tickTimer = setInterval(syncUI, 350);
  }

  function stopTicker() {
    if (!tickTimer) return;
    clearInterval(tickTimer);
    tickTimer = null;
  }

  function stop() {
    playVersion++;
    clearArmed();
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

  async function start(track, { fromAuto = false } = {}) {
    if (!track?.src) return false;
    clearArmed();
    const version = ++playVersion;
    ensureAudioSession();
    stopWebAudio();
    stopFallback();

    active = {
      src: track.src,
      loopEnd: Number(track.loopEnd) || 0,
      title: track.title || '',
      composer: track.composer || '',
      film: track.film || '',
      art: track.art || '',
      startedAt: performance.now(),
      duration: Number(track.loopEnd) || 0,
      loading: true
    };
    syncUI();

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error('No WebAudio');
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        const resumePromise = audioCtx.resume().catch(() => {});
        await (fromAuto ? raceTimeout(resumePromise, 180) : resumePromise);
      }
      if (fromAuto && audioCtx.state !== 'running') {
        throw new Error('AutoplayBlocked');
      }

      const buf = await loadBuffer(track.src);
      if (version !== playVersion || !active) return false;
      if (audioCtx.state === 'suspended') {
        const resumePromise = audioCtx.resume().catch(() => {});
        await (fromAuto ? raceTimeout(resumePromise, 180) : resumePromise);
      }
      if (fromAuto && audioCtx.state !== 'running') {
        throw new Error('AutoplayBlocked');
      }

      const loopEnd = active.loopEnd > 0 ? Math.min(active.loopEnd, buf.duration) : buf.duration;
      gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(VOLUME, audioCtx.currentTime + 0.95);
      gainNode.connect(audioCtx.destination);

      sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = buf;
      sourceNode.loop = true;
      sourceNode.loopStart = 0;
      sourceNode.loopEnd = loopEnd;
      sourceNode.connect(gainNode);
      sourceNode.start(0);

      active.duration = loopEnd;
      active.startedAt = performance.now();
      active.loading = false;
      setMediaSession(active, true);
      startTicker();
      syncUI();
      return true;
    } catch {
      if (version !== playVersion || !active) return false;
      try {
        const el = new Audio(track.src);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0.01;
        fallbackAudio = el;
        const playPromise = el.play();
        if (fromAuto) {
          await Promise.race([
            playPromise,
            new Promise((_, reject) => setTimeout(() => reject(new Error('AutoplayTimeout')), 1200))
          ]);
        } else {
          await playPromise;
        }
        if (version !== playVersion || !active) {
          el.pause();
          return false;
        }
        fadeElement(el, VOLUME, 850);
        active.startedAt = performance.now();
        active.duration = el.duration || active.loopEnd || 58.94;
        active.loading = false;
        setMediaSession(active, true);
        startTicker();
        syncUI();
        return true;
      } catch {
        if (fallbackAudio) {
          try { fallbackAudio.pause(); } catch {}
        }
        fallbackAudio = null;
        active = null;
        stopTicker();
        if (fromAuto) {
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
      src: btn.dataset.scoreSrc || '',
      loopEnd: Number(btn.dataset.scoreLoopEnd) || 0,
      title: btn.dataset.scoreTitle || '',
      composer: btn.dataset.scoreComposer || '',
      film: btn.dataset.scoreFilm || '',
      art: btn.dataset.scoreArt || ''
    };
  }

  function flashReveal(btn) {
    const wrap = btn.closest('.file-score-wrap');
    if (!wrap) return;
    wrap.classList.add('is-revealed');
    clearTimeout(wrap._revealTimer);
    wrap._revealTimer = setTimeout(() => wrap.classList.remove('is-revealed'), 2800);
  }

  function toggle(track, triggerBtn) {
    if (!track?.src) return;
    if (active && active.src === track.src) {
      stop();
    } else {
      start(track);
      if (triggerBtn) flashReveal(triggerBtn);
    }
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-archive-score]');
    if (!btn) return;
    event.preventDefault();
    toggle(readTrack(btn), btn);
  });

  window.addEventListener('pagehide', () => stop());

  window.ArchiveAudio = Object.freeze({
    toggle,
    start,
    autoStart,
    stop,
    stopFor,
    syncUI,
    isPlaying: src => Boolean(active && !active.loading && (!src || active.src === src)),
    isArmed: src => Boolean(armedTrack && (!src || armedTrack.src === src))
  });
})();
