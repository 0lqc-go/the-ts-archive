(() => {
  'use strict';

  const buffers = new Map();
  const loading = new Map();

  let audioCtx = null;
  let gainNode = null;
  let sourceNode = null;
  let fallbackAudio = null;
  let active = null; // { src, loopEnd, title, composer, film, art, startedAt, duration, mode }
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
    const isLoading = Boolean(active?.loading);
    const elapsed = active && !isLoading ? (performance.now() - active.startedAt) / 1000 : 0;
    const dur = active?.duration || active?.loopEnd || 58.94;
    const pct = active && !isLoading && dur > 0 ? ((elapsed % dur) / dur) * 100 : 0;

    document.querySelectorAll('[data-archive-score]').forEach(btn => {
      const match = Boolean(src) && btn.dataset.scoreSrc === src;
      btn.setAttribute('aria-pressed', String(match));
      btn.classList.toggle('is-playing', match && !isLoading);
      btn.classList.toggle('is-loading', match && isLoading);
      const container = btn.closest('.file-score-strip, .hero-foot-meta');
      if (container) {
        container.classList.toggle('is-playing', match && !isLoading);
        container.classList.toggle('is-loading', match && isLoading);
      }
      if (container) {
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
    const prev = active;
    active = null;
    stopTicker();
    stopWebAudio();
    stopFallback();
    setMediaSession(prev, false);
    syncUI();
  }

  function stopFor(src) {
    if (!src || !active) return;
    if (active.src === src) stop();
  }

  async function start(track) {
    if (!track?.src) return;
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
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const buf = await loadBuffer(track.src);
      if (version !== playVersion || !active) return;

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
    } catch {
      if (version !== playVersion || !active) return;
      try {
        const el = new Audio(track.src);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0.01;
        fallbackAudio = el;
        await el.play();
        if (version !== playVersion || !active) {
          el.pause();
          return;
        }
        fadeElement(el, VOLUME, 850);
        active.startedAt = performance.now();
        active.duration = el.duration || active.loopEnd || 58.94;
        active.loading = false;
        setMediaSession(active, true);
        startTicker();
        syncUI();
      } catch {
        stop();
      }
    }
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

  function toggle(track) {
    if (!track?.src) return;
    if (active && active.src === track.src) {
      stop();
    } else {
      start(track);
    }
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-archive-score]');
    if (!btn) return;
    event.preventDefault();
    toggle(readTrack(btn));
  });

  window.addEventListener('pagehide', () => stop());

  window.ArchiveAudio = Object.freeze({
    toggle,
    start,
    stop,
    stopFor,
    syncUI,
    isPlaying: src => Boolean(active && (!src || active.src === src))
  });
})();
