// Аудио-движок Chef's Challenge:
// 1) Слот подключения собственной фоновой композиции (.m4a / .mp3 / .ogg) через CUSTOM_MUSIC_CONFIG.url или window.SMACHNO_CHEF_MUSIC_URL.
//    По умолчанию фоновая музыка выключена; пока файл не подключён, движок не делает лишних сетевых запросов.
// 2) Независимые тёплые физические звуковые эффекты приготовления на Web Audio API.

export const CUSTOM_MUSIC_CONFIG = {
  url: null,
  title: "Фоновая музыка",
  volume: 0.52
};

function resolveInitialMusicUrl(customMusicUrl) {
  const fromGlobal = typeof window !== "undefined" && typeof window.SMACHNO_CHEF_MUSIC_URL === "string"
    ? window.SMACHNO_CHEF_MUSIC_URL.trim()
    : "";
  const explicit = typeof customMusicUrl === "string" ? customMusicUrl.trim() : "";
  const configured = typeof CUSTOM_MUSIC_CONFIG.url === "string" ? CUSTOM_MUSIC_CONFIG.url.trim() : "";
  return explicit || fromGlobal || configured || null;
}

function createRoomImpulse(ctx, duration = 1.05, decay = 2.65) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * 0.4;
    }
  }
  return buf;
}

function createNoiseBuffer(ctx, duration = 0.25) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

export function createAudioEngine({ musicOn = false, soundOn = true, customMusicUrl = null } = {}) {
  let ctx = null;
  let nodes = null;
  let noiseBuf = null;
  let unlocked = false;
  let hiddenPaused = false;
  let activeSource = null;
  let activeGain = null;
  let loadSeq = 0;

  const decodedBuffers = new Map();
  const pendingDecodes = new Map();

  const state = {
    musicOn: !!musicOn,
    soundOn: !!soundOn,
    trackUrl: resolveInitialMusicUrl(customMusicUrl)
  };

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(16, ctx.currentTime);
      comp.ratio.setValueAtTime(2.6, ctx.currentTime);
      comp.attack.setValueAtTime(0.015, ctx.currentTime);
      comp.release.setValueAtTime(0.22, ctx.currentTime);
      comp.connect(ctx.destination);

      const reverb = ctx.createConvolver();
      reverb.buffer = createRoomImpulse(ctx, 1.05, 2.7);
      const revWet = ctx.createGain();
      revWet.gain.setValueAtTime(0.2, ctx.currentTime);
      reverb.connect(revWet);
      revWet.connect(comp);

      const musicMaster = ctx.createGain();
      musicMaster.gain.setValueAtTime(state.musicOn ? CUSTOM_MUSIC_CONFIG.volume : 0.0001, ctx.currentTime);
      musicMaster.connect(comp);

      const sfxMaster = ctx.createGain();
      sfxMaster.gain.setValueAtTime(0.75, ctx.currentTime);
      const sfxDry = ctx.createGain();
      sfxDry.gain.setValueAtTime(0.86, ctx.currentTime);
      const sfxRev = ctx.createGain();
      sfxRev.gain.setValueAtTime(0.22, ctx.currentTime);
      sfxMaster.connect(sfxDry);
      sfxMaster.connect(sfxRev);
      sfxDry.connect(comp);
      sfxRev.connect(reverb);

      noiseBuf = createNoiseBuffer(ctx, 0.25);
      nodes = { comp, musicMaster, sfxMaster };
    }

    if (ctx.state === "suspended" && !hiddenPaused) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  async function loadTrackBuffer(url) {
    if (!url) return null;
    if (decodedBuffers.has(url)) {
      return decodedBuffers.get(url);
    }
    if (pendingDecodes.has(url)) {
      return pendingDecodes.get(url);
    }
    const audio = ensureContext();
    if (!audio) return null;

    const p = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = await res.arrayBuffer();
        const buf = await audio.decodeAudioData(arr);
        decodedBuffers.set(url, buf);
        return buf;
      } catch {
        return null;
      } finally {
        pendingDecodes.delete(url);
      }
    })();

    pendingDecodes.set(url, p);
    return p;
  }

  function stopActiveSource(fadeSec = 0.18) {
    if (!activeSource || !activeGain || !ctx) return;
    const oldSrc = activeSource;
    const oldGain = activeGain;
    activeSource = null;
    activeGain = null;

    try {
      const now = ctx.currentTime;
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      oldSrc.stop(now + fadeSec + 0.04);
    } catch {
      try { oldSrc.stop(); } catch {}
    }
  }

  async function startTrackLoop() {
    if (!state.musicOn || !unlocked || hiddenPaused || !state.trackUrl) return;
    const audio = ensureContext();
    if (!audio || !nodes) return;

    const seq = ++loadSeq;
    const targetUrl = state.trackUrl;
    const buf = await loadTrackBuffer(targetUrl);

    if (!buf || seq !== loadSeq || !state.musicOn || !unlocked || hiddenPaused || audio.state === "closed") {
      return;
    }

    stopActiveSource(0.22);

    const src = audio.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const gain = audio.createGain();
    const now = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1.0, now + 0.28);

    nodes.musicMaster.gain.cancelScheduledValues(now);
    nodes.musicMaster.gain.setTargetAtTime(CUSTOM_MUSIC_CONFIG.volume, now, 0.08);

    src.connect(gain);
    gain.connect(nodes.musicMaster);
    src.start(now + 0.02);

    activeSource = src;
    activeGain = gain;
  }

  function handleVisibility() {
    hiddenPaused = document.hidden;
    if (hiddenPaused) {
      if (ctx && ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
    } else if (unlocked) {
      ensureContext();
      if (state.musicOn && state.trackUrl && !activeSource) {
        startTrackLoop();
      }
    }
  }

  document.addEventListener("visibilitychange", handleVisibility);

  function unlock() {
    unlocked = true;
    ensureContext();
    if (state.musicOn && state.trackUrl && !hiddenPaused && !activeSource) {
      startTrackLoop();
    }
  }

  function setMusic(on) {
    state.musicOn = !!on;
    if (state.musicOn) {
      if (unlocked && state.trackUrl) {
        ensureContext();
        startTrackLoop();
      }
    } else {
      loadSeq += 1;
      stopActiveSource(0.16);
    }
    return state.musicOn;
  }

  function setSound(on) {
    state.soundOn = !!on;
    return state.soundOn;
  }

  function setCustomTrackUrl(url) {
    const normalized = typeof url === "string" ? url.trim() : "";
    state.trackUrl = normalized || null;
    loadSeq += 1;
    stopActiveSource(0.16);
    if (unlocked && state.musicOn && state.trackUrl && !hiddenPaused) {
      startTrackLoop();
    }
    return state.trackUrl;
  }

  function hasMusicTrack() {
    return !!state.trackUrl;
  }

  function getState() {
    return {
      musicOn: state.musicOn,
      soundOn: state.soundOn,
      hasTrack: !!state.trackUrl,
      trackUrl: state.trackUrl
    };
  }

  function sfxTone(freq, duration, { volume = 0.12, type = "sine", delay = 0, slideTo = null } = {}) {
    if (!ctx || !nodes || ctx.state === "closed") return;
    const when = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, when + duration);
    }
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(volume, when + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(env);
    env.connect(nodes.sfxMaster);
    osc.start(when);
    osc.stop(when + duration + 0.03);
  }

  function sfxNoise(duration, { volume = 0.05, centerHz = 1800, q = 1.4, delay = 0 } = {}) {
    if (!ctx || !nodes || !noiseBuf || ctx.state === "closed") return;
    const when = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(centerHz, when);
    filter.Q.setValueAtTime(q, when);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(volume, when + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(nodes.sfxMaster);
    src.start(when);
    src.stop(when + duration + 0.03);
  }

  function play(kind, opts = {}) {
    if (!state.soundOn) return;
    if (!unlocked) unlock();
    if (!ensureContext()) return;

    if (kind === "select") {
      sfxTone(587.33, 0.085, { volume: 0.1, type: "sine" });
      sfxTone(1174.66, 0.05, { volume: 0.035, type: "sine", delay: 0.01 });
    } else if (kind === "click") {
      sfxTone(493.88, 0.06, { volume: 0.075, type: "triangle" });
    } else if (kind === "launch") {
      sfxNoise(0.14, { volume: 0.03, centerHz: 1450, q: 0.9 });
      sfxTone(392.0, 0.15, { volume: 0.065, type: "sine", slideTo: 587.33 });
    } else if (kind === "drop") {
      const beh = opts.behavior || "solid";
      const vt = opts.vesselType || "salad-bowl";
      if (beh === "oil-drizzle" || beh === "vinegar-drizzle" || beh === "sauce-spread") {
        sfxNoise(0.24, { volume: 0.042, centerHz: 2600, q: 1.8 });
        sfxTone(523.25, 0.16, { volume: 0.07, type: "sine", slideTo: 659.25, delay: 0.04 });
      } else if (beh === "broth-pour") {
        sfxNoise(0.26, { volume: 0.055, centerHz: 1650, q: 1.2 });
        sfxTone(349.23, 0.18, { volume: 0.08, type: "sine", slideTo: 493.88, delay: 0.03 });
      } else if (beh === "herb-sprinkle" || beh === "spice-sprinkle") {
        sfxNoise(0.09, { volume: 0.045, centerHz: 3400, q: 1.5 });
        sfxNoise(0.09, { volume: 0.038, centerHz: 3900, q: 1.6, delay: 0.07 });
      } else if (vt === "soup-pot" || vt === "kazan" || vt === "braiser") {
        sfxTone(320, 0.11, { volume: 0.13, type: "sine", slideTo: 740 });
        sfxTone(523.25, 0.13, { volume: 0.06, type: "sine", delay: 0.055, slideTo: 920 });
      } else {
        sfxTone(659.25, 0.11, { volume: 0.085, type: "sine" });
        sfxTone(987.77, 0.12, { volume: 0.04, type: "triangle", delay: 0.025 });
        sfxNoise(0.11, { volume: 0.035, centerHz: 1900, q: 1.1, delay: 0.015 });
      }
    } else if (kind === "cook") {
      const cat = opts.category || "boil";
      if (cat === "salad") {
        sfxNoise(0.24, { volume: 0.042, centerHz: 2500, q: 1.2, delay: 0.04 });
        sfxNoise(0.24, { volume: 0.04, centerHz: 2950, q: 1.3, delay: 0.56 });
        sfxNoise(0.22, { volume: 0.036, centerHz: 2700, q: 1.2, delay: 1.08 });
        sfxTone(880.0, 0.22, { volume: 0.045, type: "sine", delay: 0.28, slideTo: 987.77 });
        sfxTone(1174.66, 0.28, { volume: 0.055, type: "sine", delay: 1.45 });
      } else if (cat === "bake") {
        sfxNoise(0.32, { volume: 0.035, centerHz: 3200, q: 1.6, delay: 0.06 });
        sfxNoise(0.36, { volume: 0.032, centerHz: 2800, q: 1.5, delay: 0.72 });
        [293.66, 369.99, 440.0, 587.33].forEach((n, idx) => {
          sfxTone(n, 0.45, { volume: 0.055, type: "triangle", delay: 0.35 + idx * 0.34 });
        });
      } else if (cat === "kazan") {
        sfxNoise(0.32, { volume: 0.052, centerHz: 3300, q: 0.95, delay: 0.04 });
        sfxNoise(0.34, { volume: 0.048, centerHz: 3000, q: 1.0, delay: 0.48 });
        sfxNoise(0.45, { volume: 0.038, centerHz: 1900, q: 1.1, delay: 1.02 });
        sfxTone(349.23, 0.26, { volume: 0.05, type: "sine", delay: 1.48, slideTo: 440.0 });
      } else if (cat === "braise") {
        sfxNoise(0.45, { volume: 0.036, centerHz: 1550, q: 1.1, delay: 0.06 });
        sfxNoise(0.45, { volume: 0.034, centerHz: 1680, q: 1.1, delay: 0.85 });
        [210, 260, 235, 290, 245].forEach((freq, idx) => {
          sfxTone(freq, 0.11, { volume: 0.065, type: "sine", delay: 0.18 + idx * 0.32, slideTo: freq * 1.75 });
        });
      } else {
        // Супы и борщ: активное мягкое кипение пузырьков и пар
        sfxNoise(0.55, { volume: 0.042, centerHz: 1850, q: 1.0, delay: 0.04 });
        sfxNoise(0.55, { volume: 0.038, centerHz: 2050, q: 1.05, delay: 0.85 });
        [280, 360, 310, 420, 340, 460, 380].forEach((freq, idx) => {
          sfxTone(freq, 0.095, { volume: 0.068, type: "sine", delay: 0.1 + idx * 0.23, slideTo: freq * 1.85 });
        });
      }
    } else if (kind === "error") {
      sfxTone(440.0, 0.18, { volume: 0.095, type: "triangle" });
      sfxTone(349.23, 0.22, { volume: 0.085, type: "sine", delay: 0.13 });
      sfxTone(293.66, 0.28, { volume: 0.075, type: "sine", delay: 0.25 });
    } else if (kind === "win") {
      [587.33, 739.99, 880.0, 1174.66].forEach((n, idx) => {
        sfxTone(n, 0.4, { volume: 0.095, type: "sine", delay: idx * 0.085 });
      });
    } else if (kind === "transition") {
      sfxTone(587.33, 0.18, { volume: 0.07, type: "sine" });
      sfxTone(880.0, 0.22, { volume: 0.065, type: "sine", delay: 0.08 });
    } else if (kind === "finale") {
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((n, idx) => {
        sfxTone(n, 0.48, { volume: 0.095, type: "sine", delay: idx * 0.095 });
      });
    }
  }

  return {
    unlock,
    setMusic,
    setSound,
    setCustomTrackUrl,
    hasMusicTrack,
    getState,
    play,
    config: CUSTOM_MUSIC_CONFIG,
    destroy() {
      loadSeq += 1;
      stopActiveSource(0.05);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (ctx && ctx.state !== "closed") {
        ctx.close().catch(() => {});
      }
    }
  };
}
