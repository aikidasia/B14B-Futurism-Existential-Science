(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var LOW_HARMONY_CHORDS = [
    { name: "Dsus2", freqs: [146.83, 220, 329.63], cutoff: 520, shimmerChance: 0.15 },
    { name: "Asus4", freqs: [110, 220, 293.66], cutoff: 480, shimmerChance: 0.12 },
    { name: "Em7", freqs: [164.81, 246.94, 293.66], cutoff: 540, shimmerChance: 0.18 }
  ];
  var MID_HARMONY_CHORDS = [
    { name: "Cmaj9", freqs: [130.81, 196, 246.94, 293.66], cutoff: 900, shimmerChance: 0.45 },
    { name: "Fmaj7", freqs: [174.61, 220, 261.63, 329.63], cutoff: 980, shimmerChance: 0.5 },
    { name: "Am9", freqs: [110, 196, 246.94, 329.63], cutoff: 860, shimmerChance: 0.42 }
  ];
  var HIGH_HARMONY_CHORDS = [
    { name: "Fmaj9#11", freqs: [174.61, 261.63, 329.63, 392, 493.88], cutoff: 1650, shimmerChance: 0.78 },
    { name: "G6/9", freqs: [196, 246.94, 293.66, 329.63, 440], cutoff: 1750, shimmerChance: 0.82 },
    { name: "Cmaj13", freqs: [130.81, 196, 246.94, 329.63, 440], cutoff: 1600, shimmerChance: 0.75 }
  ];
  var SHIMMER_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  var EmergenceAudio = class {
    manager;
    started = false;
    filter = null;
    padGain = null;
    chordTimer = 0;
    chordIndex = 0;
    currentHarmony = 0.5;
    lastSliderSfxTime = 0;
    activeOscs = [];
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.42,
        muteStorageKey: "tiny_rules_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlock() {
      this.manager.unlock();
      if (!this.started && this.manager.context && this.manager.bgmGain) {
        this.setupAmbientGraph(this.manager.context, this.manager.bgmGain);
        this.started = true;
        this.triggerChord(this.currentHarmony);
      }
    }
    setupAmbientGraph(ctx, bgmGain) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.8;
      const padGain = ctx.createGain();
      padGain.gain.value = 0.45;
      padGain.connect(filter);
      filter.connect(bgmGain);
      this.filter = filter;
      this.padGain = padGain;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.unlock();
      return this.manager.toggleMute();
    }
    update(dt, harmony) {
      this.currentHarmony += (harmony - this.currentHarmony) * Math.min(1, dt * 1.8);
      if (!this.started || !this.manager.context || !this.filter) return;
      if (this.manager.context.state !== "running") return;
      const targetCutoff = 420 + this.currentHarmony * 1400;
      const now = this.manager.context.currentTime;
      this.filter.frequency.setTargetAtTime(targetCutoff, now, 0.45);
      this.chordTimer += dt;
      if (this.chordTimer >= 5.2) {
        this.chordTimer = 0;
        this.chordIndex = (this.chordIndex + 1) % 3;
        this.triggerChord(this.currentHarmony);
      }
    }
    triggerChord(harmony) {
      const ctx = this.manager.context;
      if (!ctx || !this.padGain || ctx.state !== "running") return;
      const bank = harmony < 0.36 ? LOW_HARMONY_CHORDS : harmony < 0.68 ? MID_HARMONY_CHORDS : HIGH_HARMONY_CHORDS;
      const voicing = bank[this.chordIndex % bank.length];
      const now = ctx.currentTime;
      const duration = 6.4;
      this.activeOscs = this.activeOscs.filter((o) => {
        try {
          return o.context.state === "running";
        } catch {
          return false;
        }
      });
      const perVoiceGain = 0.16 / Math.max(2, voicing.freqs.length);
      voicing.freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(perVoiceGain, now + 1.4);
        gain.gain.exponentialRampToValueAtTime(perVoiceGain * 0.65, now + 4.2);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
        osc.connect(gain);
        gain.connect(this.padGain);
        osc.start(now);
        osc.stop(now + duration + 0.08);
        this.activeOscs.push(osc);
      });
      if (Math.random() < voicing.shimmerChance) {
        const delay = 0.8 + Math.random() * 1.8;
        const note = SHIMMER_NOTES[Math.floor(Math.random() * SHIMMER_NOTES.length)];
        this.playBellNote(note, now + delay, 0.06, 2.2);
      }
    }
    playBellNote(freq, startTime, peakGain, length) {
      const ctx = this.manager.context;
      if (!ctx || !this.padGain || ctx.state !== "running") return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + length);
      osc.connect(gain);
      gain.connect(this.padGain);
      osc.start(startTime);
      osc.stop(startTime + length + 0.05);
    }
    playClick(pitchMultiplier = 1) {
      this.unlock();
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(760 * pitchMultiplier, now + 0.065);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.11);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playSliderTick(normalized01) {
      this.unlock();
      const nowMs = performance.now();
      if (nowMs - this.lastSliderSfxTime < 65) return;
      this.lastSliderSfxTime = nowMs;
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = 300 + normalized01 * 480;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.055);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playChime() {
      this.unlock();
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.45);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playRipple() {
      this.unlock();
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.22);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.24);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/education.ts
  var SCENARIOS = {
    murmuration: {
      id: "murmuration",
      name: "Starling Murmuration",
      shortName: "Flocking",
      tagline: "Hundreds of birds sweep the sky in unison with zero leader.",
      metricLabel: "Flock Harmony",
      interactionHintDesktop: "Click & drag anywhere to gently guide the flock",
      interactionHintTouch: "Drag anywhere on the sky to gently guide the flock",
      rules: [
        {
          key: "alignment",
          label: "Alignment",
          shortHint: "Match nearby neighbors\u2019 flight direction",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 64,
          unit: "%"
        },
        {
          key: "cohesion",
          label: "Cohesion",
          shortHint: "Steer gently toward the center of nearby birds",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 54,
          unit: "%"
        },
        {
          key: "separation",
          label: "Separation",
          shortHint: "Keep personal space so wings never collide",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 58,
          unit: "%"
        }
      ]
    },
    traffic: {
      id: "traffic",
      name: "Highway Traffic",
      shortName: "Traffic",
      tagline: "Watch phantom traffic jams appear\u2014and vanish\u2014with no red lights!",
      metricLabel: "Traffic Flow",
      interactionHintDesktop: "Click any car to tap its brakes and spark a wave",
      interactionHintTouch: "Tap any car to tap its brakes and spark a wave",
      rules: [
        {
          key: "following",
          label: "Following Distance",
          shortHint: "Safe buffer space left behind the car ahead",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 26,
          unit: "%"
        },
        {
          key: "reaction",
          label: "Reaction Speed",
          shortHint: "How fast drivers respond to braking ahead",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 34,
          unit: "%"
        },
        {
          key: "acceleration",
          label: "Acceleration",
          shortHint: "How smoothly drivers speed back up in open road",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 55,
          unit: "%"
        }
      ]
    },
    cells: {
      id: "cells",
      name: "Living Cells",
      shortName: "Cells",
      tagline: "Simple grid neighbors create gliders, pulses, and self-replicating life.",
      metricLabel: "Cell Vitality",
      interactionHintDesktop: "Click & drag on the grid to paint living cells",
      interactionHintTouch: "Tap & drag on the grid to paint living cells",
      rules: [
        {
          key: "birth",
          label: "Birth Neighbors",
          shortHint: "Exact neighbors needed for an empty cell to wake up",
          min: 1,
          max: 6,
          step: 1,
          defaultValue: 3
        },
        {
          key: "minSurvive",
          label: "Min Survival",
          shortHint: "Fewest neighbors needed so a cell isn\u2019t lonely",
          min: 0,
          max: 5,
          step: 1,
          defaultValue: 2
        },
        {
          key: "maxSurvive",
          label: "Max Survival",
          shortHint: "Most neighbors allowed before overcrowding",
          min: 1,
          max: 7,
          step: 1,
          defaultValue: 3
        }
      ]
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: 0,
      badge: "Welcome \xB7 Step 1 of 3",
      title: "No Central Boss Needed!",
      body: "Look at the glowing flock sweeping across the sky. Not a single bird is the leader! Each one only follows three tiny local rules using the neighbors right beside it. When simple rules combine, big patterns appear\u2014scientists call this Emergence.",
      actionHint: "Watch the trails flow, then continue to try tuning a rule yourself.",
      ctaLabel: "Next: Tune a Rule \u2192"
    },
    {
      id: 1,
      badge: "Hands-On \xB7 Step 2 of 3",
      title: 'Try Sliding "Alignment"',
      body: "Alignment tells each bird how strongly to match its neighbors\u2019 direction. Try dragging the Alignment slider on the right panel up to 95% (or down to 10%) and watch the entire flock transform\u2014and listen to the ambient chords shift!",
      actionHint: "Adjust the Alignment slider in the control panel, or click Next whenever ready.",
      highlightElement: "alignment",
      ctaLabel: "Next: Neighbor Web \u2192"
    },
    {
      id: 2,
      badge: "Explore \xB7 Step 3 of 3",
      title: "See Who Follows Whom",
      body: 'Toggle "Show Neighbor Links" to reveal the glowing web of local connections between agents. There are no timers or scores here\u2014switch between Flocking, Highway Traffic, and Living Cells anytime to experiment freely!',
      actionHint: "Tip: You can collapse the panel anytime for a full-screen view.",
      highlightElement: "links",
      ctaLabel: "Start Exploring!"
    }
  ];
  var CONCEPT_GUIDES = {
    murmuration: {
      id: "murmuration",
      badge: "System 1 \xB7 Flocking & Swarms",
      title: "Starling Murmuration",
      summary: "Thousands of starlings can twist through the twilight sky like a single living ribbon\u2014even though every bird only pays attention to a handful of close neighbors.",
      glossary: [
        {
          term: "Emergence",
          definition: "When many simple parts follow easy local rules and together create a surprising big-picture pattern no single part planned."
        },
        {
          term: "Alignment",
          definition: "Steering in the same direction as the neighbors flying right next to you."
        },
        {
          term: "Cohesion & Separation",
          definition: "Cohesion pulls birds gently toward the group center; Separation keeps a tiny bubble of personal space so they never bump."
        }
      ],
      tryThis: [
        "Drop Alignment to 0% to see a buzzing swarm, then slowly slide it up to 90% and watch flowing rivers appear.",
        "Lower Separation to 10% to watch tight swirling knots form, then raise it back to spread the flock wide."
      ],
      realWorld: 'Computer scientists use these exact 3 rules ("Boids") to animate movie crowds, coordinate search-and-rescue drone swarms, and understand how schools of fish dodge predators together.'
    },
    traffic: {
      id: "traffic",
      badge: "System 2 \xB7 Waves & Feedback",
      title: "Highway Traffic & Phantom Jams",
      summary: "Ever been stuck in stop-and-go highway traffic only to find zero accidents or roadwork ahead? That is a Phantom Traffic Jam\u2014a backward-moving wave created purely by tiny following-distance habits.",
      glossary: [
        {
          term: "Phantom Jam",
          definition: "A traffic jam with no obstacle or crash! One driver tapping their brakes makes the next driver brake harder, creating a ripple that travels backward around the road."
        },
        {
          term: "Following Distance",
          definition: "The safety cushion between your bumper and the car ahead. Bigger cushions absorb tiny slowdowns before they snowball."
        },
        {
          term: "Reaction Speed",
          definition: "How quickly a driver notices the car ahead slowing down or speeding up. Slow reactions amplify tiny wobbles into full stops."
        }
      ],
      tryThis: [
        "Watch the glowing red braking wave creep backward around the ring, then raise Following Distance above 65% and Reaction Speed above 65% to dissolve the jam!",
        "Click or tap any green moving car to tap its brakes\u2014see if your current rules absorb the wobble or trigger a new jam."
      ],
      realWorld: "Traffic engineers and self-driving car teams design Adaptive Cruise Control to keep steady following cushions. Even just 5% of cars on a highway smoothing their spacing can erase phantom jams for everyone!"
    },
    cells: {
      id: "cells",
      badge: "System 3 \xB7 Grid Automata",
      title: "Living Cells (Cellular Automata)",
      summary: 'Every square on this grid only checks its 8 touching neighbors to decide whether to be born, stay alive, or rest. Yet from those tiny rules emerge traveling "gliders," beating pulses, and self-replicating colonies.',
      glossary: [
        {
          term: "Cellular Automaton",
          definition: "A grid of tiny cells that all update together in steps using simple neighbor-counting rules."
        },
        {
          term: "Birth Rule",
          definition: "How many living neighbors an empty square needs to spring to life on the next tick (classic Life uses exactly 3)."
        },
        {
          term: "Survival Range",
          definition: "Too few neighbors and a cell fades from loneliness; too many and it fades from overcrowding. Just right (2\u20133) keeps it alive!"
        }
      ],
      tryThis: [
        'Click "Glider Fleet" or paint your own shapes on the grid with your mouse or finger.',
        "Try setting Birth Neighbors to 2 for explosive crystal-like growth, then reset back to 3 / 2\u20133 for balanced living patterns."
      ],
      realWorld: "Mathematicians, biologists, and physicists use cellular automata to model how snowflakes grow six-sided crystals, how leopard spots form on skin, how forest fires spread, and how tiny logic gates compute."
    },
    links: {
      id: "links",
      badge: "Visualizer \xB7 Local Rules",
      title: "Neighbor Connection Lines",
      summary: "Emergence can feel like magic until you see the invisible threads! These glowing lines reveal the exact local neighbors each agent is sensing right now.",
      glossary: [
        {
          term: "Local Neighborhood",
          definition: "Each agent only sees a short distance around itself\u2014it has no map of the whole world, yet information ripples across the entire network through these links."
        }
      ],
      tryThis: [
        "Watch how a turn or brake-tap travels link by link like a game of telephone across the screen."
      ],
      realWorld: "Your own brain works this way: billions of neurons only talk to their direct neighbors across synapses, yet together they create thoughts, memories, and music!"
    }
  };

  // src/simulations/cells.ts
  var CELL_PX = 18;
  var STEP_INTERVAL = 0.125;
  var CellsSim = class {
    id = "cells";
    cols = 48;
    rows = 30;
    offsetX = 0;
    offsetY = 0;
    alive = new Uint8Array(1);
    nextAlive = new Uint8Array(1);
    age = new Uint8Array(1);
    ghost = new Float32Array(1);
    tickAccum = 0;
    harmony = 0.55;
    liveCount = 0;
    stepRunning = true;
    lastPaintedCell = -1;
    init(width, height) {
      this.configureGrid(width, height);
      this.seedPreset("gliders");
    }
    resize(width, height) {
      const oldCols = this.cols;
      const oldRows = this.rows;
      const oldAlive = this.alive;
      const oldAge = this.age;
      this.configureGrid(width, height);
      const copyCols = Math.min(oldCols, this.cols);
      const copyRows = Math.min(oldRows, this.rows);
      const srcStartX = Math.floor((oldCols - copyCols) / 2);
      const srcStartY = Math.floor((oldRows - copyRows) / 2);
      const dstStartX = Math.floor((this.cols - copyCols) / 2);
      const dstStartY = Math.floor((this.rows - copyRows) / 2);
      for (let y = 0; y < copyRows; y++) {
        for (let x = 0; x < copyCols; x++) {
          const sIdx = (srcStartY + y) * oldCols + (srcStartX + x);
          const dIdx = (dstStartY + y) * this.cols + (dstStartX + x);
          this.alive[dIdx] = oldAlive[sIdx] ?? 0;
          this.age[dIdx] = oldAge[sIdx] ?? 0;
        }
      }
      this.recountLive();
    }
    configureGrid(width, height) {
      const safeW = Math.max(320, width);
      const safeH = Math.max(240, height);
      this.cols = Math.max(16, Math.floor((safeW - 24) / CELL_PX));
      this.rows = Math.max(12, Math.floor((safeH - 24) / CELL_PX));
      this.offsetX = Math.floor((safeW - this.cols * CELL_PX) * 0.5);
      this.offsetY = Math.floor((safeH - this.rows * CELL_PX) * 0.5);
      const total = this.cols * this.rows;
      this.alive = new Uint8Array(total);
      this.nextAlive = new Uint8Array(total);
      this.age = new Uint8Array(total);
      this.ghost = new Float32Array(total);
    }
    reset(preset = "gliders") {
      this.seedPreset(preset);
    }
    triggerAction(action) {
      if (action === "gliders" || action === "pulsar" || action === "random" || action === "clear") {
        this.seedPreset(action);
      } else if (action === "toggleStep") {
        this.stepRunning = !this.stepRunning;
      }
    }
    setCell(x, y, val = 1) {
      const cx = (x % this.cols + this.cols) % this.cols;
      const cy = (y % this.rows + this.rows) % this.rows;
      const idx = cy * this.cols + cx;
      this.alive[idx] = val;
      this.age[idx] = val ? 1 : 0;
    }
    stamp(originX, originY, coords) {
      for (const [dx, dy] of coords) {
        this.setCell(originX + dx, originY + dy, 1);
      }
    }
    seedPreset(preset) {
      this.alive.fill(0);
      this.age.fill(0);
      this.ghost.fill(0);
      this.tickAccum = 0;
      const midX = Math.floor(this.cols * 0.42);
      const midY = Math.floor(this.rows * 0.5);
      if (preset === "clear") {
        this.recountLive();
        return;
      }
      if (preset === "random") {
        for (let i = 0; i < this.alive.length; i++) {
          if (Math.random() < 0.22) {
            this.alive[i] = 1;
            this.age[i] = 1;
          }
        }
        this.recountLive();
        return;
      }
      if (preset === "pulsar") {
        const quad = [
          [2, 1],
          [3, 1],
          [4, 1],
          [1, 2],
          [1, 3],
          [1, 4],
          [6, 2],
          [6, 3],
          [6, 4],
          [2, 6],
          [3, 6],
          [4, 6]
        ];
        for (const [dx, dy] of quad) {
          this.setCell(midX + dx, midY + dy);
          this.setCell(midX - dx, midY + dy);
          this.setCell(midX + dx, midY - dy);
          this.setCell(midX - dx, midY - dy);
        }
        this.recountLive();
        return;
      }
      const glider = [
        [1, 0],
        [2, 1],
        [0, 2],
        [1, 2],
        [2, 2]
      ];
      this.stamp(midX - 10, midY - 6, glider);
      this.stamp(midX - 2, midY - 9, glider);
      this.stamp(midX - 12, midY + 2, glider);
      const lwss = [
        [1, 0],
        [4, 0],
        [0, 1],
        [0, 2],
        [4, 2],
        [0, 3],
        [1, 3],
        [2, 3],
        [3, 3]
      ];
      this.stamp(midX + 4, midY - 2, lwss);
      this.stamp(midX + 2, midY + 5, [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]]);
      this.recountLive();
    }
    recountLive() {
      let count = 0;
      for (let i = 0; i < this.alive.length; i++) {
        if (this.alive[i]) count++;
      }
      this.liveCount = count;
    }
    step(ctx) {
      const dt = Math.min(ctx.dt, 0.05);
      if (ctx.pointer.down) {
        const gx = Math.floor((ctx.pointer.x - this.offsetX) / CELL_PX);
        const gy = Math.floor((ctx.pointer.y - this.offsetY) / CELL_PX);
        if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) {
          const idx = gy * this.cols + gx;
          if (idx !== this.lastPaintedCell) {
            this.alive[idx] = 1;
            this.age[idx] = 1;
            this.ghost[idx] = 1;
            this.lastPaintedCell = idx;
            this.recountLive();
          }
        }
      } else {
        this.lastPaintedCell = -1;
      }
      for (let i = 0; i < this.ghost.length; i++) {
        if (this.ghost[i] > 0) {
          this.ghost[i] = Math.max(0, this.ghost[i] - dt * 1.45);
        }
      }
      if (!this.stepRunning) return;
      this.tickAccum += dt;
      if (this.tickAccum < STEP_INTERVAL) return;
      this.tickAccum -= STEP_INTERVAL;
      const birthReq = Math.round(ctx.rules.birth ?? 3);
      const minSurvive = Math.round(ctx.rules.minSurvive ?? 2);
      const maxSurvive = Math.max(minSurvive, Math.round(ctx.rules.maxSurvive ?? 3));
      const cols = this.cols;
      const rows = this.rows;
      let bornCount = 0;
      let survivedCount = 0;
      for (let y = 0; y < rows; y++) {
        const ym1 = (y - 1 + rows) % rows;
        const yp1 = (y + 1) % rows;
        for (let x = 0; x < cols; x++) {
          const xm1 = (x - 1 + cols) % cols;
          const xp1 = (x + 1) % cols;
          const neighbors = this.alive[ym1 * cols + xm1] + this.alive[ym1 * cols + x] + this.alive[ym1 * cols + xp1] + this.alive[y * cols + xm1] + this.alive[y * cols + xp1] + this.alive[yp1 * cols + xm1] + this.alive[yp1 * cols + x] + this.alive[yp1 * cols + xp1];
          const idx = y * cols + x;
          const isAlive = this.alive[idx] === 1;
          if (isAlive) {
            if (neighbors >= minSurvive && neighbors <= maxSurvive) {
              this.nextAlive[idx] = 1;
              this.age[idx] = Math.min(255, this.age[idx] + 1);
              survivedCount++;
            } else {
              this.nextAlive[idx] = 0;
              this.age[idx] = 0;
              this.ghost[idx] = 0.85;
            }
          } else if (neighbors === birthReq) {
            this.nextAlive[idx] = 1;
            this.age[idx] = 1;
            bornCount++;
          } else {
            this.nextAlive[idx] = 0;
          }
        }
      }
      const temp = this.alive;
      this.alive = this.nextAlive;
      this.nextAlive = temp;
      this.liveCount = bornCount + survivedCount;
      const density = this.liveCount / Math.max(1, this.alive.length);
      const activity = bornCount / Math.max(1, this.liveCount);
      const targetHarmony = this.liveCount === 0 ? 0.1 : Math.min(1, 0.25 + Math.min(0.45, density * 3.8) + Math.min(0.35, activity * 1.4));
      this.harmony += (targetHarmony - this.harmony) * 0.25;
    }
    render(canvasCtx, _width, _height, showLinks) {
      const cols = this.cols;
      const rows = this.rows;
      const ox = this.offsetX;
      const oy = this.offsetY;
      canvasCtx.save();
      canvasCtx.strokeStyle = "rgba(148, 163, 184, 0.065)";
      canvasCtx.lineWidth = 1;
      canvasCtx.beginPath();
      for (let x = 0; x <= cols; x++) {
        const px = ox + x * CELL_PX;
        canvasCtx.moveTo(px, oy);
        canvasCtx.lineTo(px, oy + rows * CELL_PX);
      }
      for (let y = 0; y <= rows; y++) {
        const py = oy + y * CELL_PX;
        canvasCtx.moveTo(ox, py);
        canvasCtx.lineTo(ox + cols * CELL_PX, py);
      }
      canvasCtx.stroke();
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          const g = this.ghost[idx];
          if (g > 0.03 && !this.alive[idx]) {
            canvasCtx.fillStyle = `rgba(99, 102, 241, ${(g * 0.28).toFixed(2)})`;
            canvasCtx.beginPath();
            canvasCtx.roundRect(ox + x * CELL_PX + 3, oy + y * CELL_PX + 3, CELL_PX - 6, CELL_PX - 6, 3);
            canvasCtx.fill();
          }
        }
      }
      if (showLinks) {
        canvasCtx.strokeStyle = "rgba(56, 224, 248, 0.45)";
        canvasCtx.lineWidth = 1.5;
        canvasCtx.beginPath();
        const half = CELL_PX * 0.5;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const idx = y * cols + x;
            if (!this.alive[idx]) continue;
            const cx1 = ox + x * CELL_PX + half;
            const cy1 = oy + y * CELL_PX + half;
            const offsets = [
              [1, 0],
              [-1, 1],
              [0, 1],
              [1, 1]
            ];
            for (const [dx, dy] of offsets) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && this.alive[ny * cols + nx]) {
                canvasCtx.moveTo(cx1, cy1);
                canvasCtx.lineTo(ox + nx * CELL_PX + half, oy + ny * CELL_PX + half);
              }
            }
          }
        }
        canvasCtx.stroke();
      }
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          if (!this.alive[idx]) continue;
          const cellAge = this.age[idx];
          const hue = Math.min(248, 165 + cellAge * 5.5);
          const light = Math.max(58, 76 - cellAge * 1.1);
          canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, ${light.toFixed(0)}%)`;
          canvasCtx.beginPath();
          canvasCtx.roundRect(
            ox + x * CELL_PX + 2,
            oy + y * CELL_PX + 2,
            CELL_PX - 4,
            CELL_PX - 4,
            4
          );
          canvasCtx.fill();
        }
      }
      canvasCtx.restore();
    }
    getHarmony() {
      return Math.max(0, Math.min(1, this.harmony));
    }
    getAgentCount() {
      return this.liveCount;
    }
    getStatusDetail() {
      if (this.liveCount === 0) return "Paint Cells to Begin";
      if (this.harmony > 0.65) return "Thriving Colony";
      if (this.harmony > 0.35) return "Active Patterns";
      return "Quiet Clusters";
    }
  };

  // src/simulations/murmuration.ts
  var TRAIL_LEN = 11;
  var PERCEPTION_RADIUS = 72;
  var SEPARATION_RADIUS = 26;
  var MAX_SPEED = 235;
  var MIN_SPEED = 95;
  var MAX_FORCE = 340;
  var CELL_SIZE = 74;
  var MurmurationSim = class {
    id = "murmuration";
    boids = [];
    ripples = [];
    width = 1280;
    height = 720;
    harmony = 0.55;
    gridCols = 1;
    gridRows = 1;
    gridBuckets = [];
    trailTick = 0;
    init(width, height) {
      this.width = Math.max(320, width);
      this.height = Math.max(240, height);
      this.rebuildGrid();
      this.spawnFlock();
    }
    resize(width, height) {
      const prevW = this.width || width;
      const prevH = this.height || height;
      this.width = Math.max(320, width);
      this.height = Math.max(240, height);
      this.rebuildGrid();
      const sx = this.width / prevW;
      const sy = this.height / prevH;
      for (const b of this.boids) {
        b.x = (b.x * sx % this.width + this.width) % this.width;
        b.y = (b.y * sy % this.height + this.height) % this.height;
        b.trailCount = 0;
      }
    }
    reset() {
      this.ripples = [];
      this.spawnFlock();
    }
    rebuildGrid() {
      this.gridCols = Math.max(1, Math.ceil(this.width / CELL_SIZE));
      this.gridRows = Math.max(1, Math.ceil(this.height / CELL_SIZE));
      const total = this.gridCols * this.gridRows;
      this.gridBuckets = Array.from({ length: total }, () => []);
    }
    spawnFlock() {
      const area = this.width * this.height;
      const targetCount = Math.max(150, Math.min(270, Math.round(area / 3600)));
      this.boids = [];
      for (let i = 0; i < targetCount; i++) {
        const cluster = i % 3;
        const baseAngle = cluster * 0.55 - 0.35;
        const x = Math.random() * this.width;
        const y = Math.random() * this.height;
        const heading = baseAngle + (Math.random() - 0.5) * 1.15;
        const speed = 155 + Math.random() * 55;
        this.boids.push({
          x,
          y,
          vx: Math.cos(heading) * speed,
          vy: Math.sin(heading) * speed,
          trailX: new Float32Array(TRAIL_LEN),
          trailY: new Float32Array(TRAIL_LEN),
          trailHead: 0,
          trailCount: 0,
          hueOffset: (Math.random() - 0.5) * 24,
          neighbors: []
        });
      }
    }
    step(ctx) {
      const dt = Math.min(ctx.dt, 0.04);
      const w = this.width;
      const h = this.height;
      const alignWeight = (ctx.rules.alignment ?? 64) / 100;
      const cohesionWeight = (ctx.rules.cohesion ?? 54) / 100;
      const sepWeight = (ctx.rules.separation ?? 58) / 100;
      for (let i = 0; i < this.gridBuckets.length; i++) {
        this.gridBuckets[i].length = 0;
      }
      for (let i = 0; i < this.boids.length; i++) {
        const b = this.boids[i];
        const gx = Math.min(this.gridCols - 1, Math.max(0, Math.floor(b.x / CELL_SIZE)));
        const gy = Math.min(this.gridRows - 1, Math.max(0, Math.floor(b.y / CELL_SIZE)));
        this.gridBuckets[gy * this.gridCols + gx].push(i);
      }
      if (ctx.pointer.justClicked) {
        this.ripples.push({ x: ctx.pointer.x, y: ctx.pointer.y, radius: 12, alpha: 0.9 });
      }
      const percSq = PERCEPTION_RADIUS * PERCEPTION_RADIUS;
      const sepSq = SEPARATION_RADIUS * SEPARATION_RADIUS;
      let sumUx = 0;
      let sumUy = 0;
      this.trailTick++;
      const recordTrail = this.trailTick % 2 === 0;
      for (let i = 0; i < this.boids.length; i++) {
        const b = this.boids[i];
        const gx = Math.min(this.gridCols - 1, Math.max(0, Math.floor(b.x / CELL_SIZE)));
        const gy = Math.min(this.gridRows - 1, Math.max(0, Math.floor(b.y / CELL_SIZE)));
        let alignX = 0;
        let alignY = 0;
        let cohX = 0;
        let cohY = 0;
        let sepX = 0;
        let sepY = 0;
        let count = 0;
        let sepCount = 0;
        b.neighbors.length = 0;
        for (let oy = -1; oy <= 1; oy++) {
          const ny = (gy + oy + this.gridRows) % this.gridRows;
          for (let ox = -1; ox <= 1; ox++) {
            const nx = (gx + ox + this.gridCols) % this.gridCols;
            const bucket = this.gridBuckets[ny * this.gridCols + nx];
            for (let k = 0; k < bucket.length; k++) {
              const j = bucket[k];
              if (j === i) continue;
              const other = this.boids[j];
              let dx = other.x - b.x;
              let dy = other.y - b.y;
              if (dx > w * 0.5) dx -= w;
              else if (dx < -w * 0.5) dx += w;
              if (dy > h * 0.5) dy -= h;
              else if (dy < -h * 0.5) dy += h;
              const dSq = dx * dx + dy * dy;
              if (dSq > 1e-4 && dSq < percSq) {
                alignX += other.vx;
                alignY += other.vy;
                cohX += dx;
                cohY += dy;
                count++;
                if (ctx.showLinks && b.neighbors.length < 3 && j > i && dSq < percSq * 0.72) {
                  b.neighbors.push(j);
                }
                if (dSq < sepSq) {
                  const invD = 1 / Math.sqrt(dSq);
                  sepX -= dx * invD * invD;
                  sepY -= dy * invD * invD;
                  sepCount++;
                }
              }
            }
          }
        }
        let fx = 0;
        let fy = 0;
        if (count > 0) {
          const avx = alignX / count;
          const avy = alignY / count;
          const aMag = Math.hypot(avx, avy) || 1;
          fx += (avx / aMag * MAX_SPEED - b.vx) * alignWeight * 2.4;
          fy += (avy / aMag * MAX_SPEED - b.vy) * alignWeight * 2.4;
          const cx = cohX / count;
          const cy = cohY / count;
          const cMag = Math.hypot(cx, cy) || 1;
          fx += (cx / cMag * MAX_SPEED - b.vx) * cohesionWeight * 1.45;
          fy += (cy / cMag * MAX_SPEED - b.vy) * cohesionWeight * 1.45;
        }
        if (sepCount > 0) {
          const sMag = Math.hypot(sepX, sepY) || 1;
          fx += (sepX / sMag * MAX_SPEED - b.vx) * sepWeight * 3.1;
          fy += (sepY / sMag * MAX_SPEED - b.vy) * sepWeight * 3.1;
        }
        if (ctx.pointer.down) {
          const pdx = ctx.pointer.x - b.x;
          const pdy = ctx.pointer.y - b.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist > 18 && pDist < 260) {
            const pull = (1 - pDist / 260) * 320;
            fx += pdx / pDist * pull;
            fy += pdy / pDist * pull;
          }
        }
        const wander = (1 - alignWeight * 0.7) * 55;
        fx += (Math.random() - 0.5) * wander;
        fy += (Math.random() - 0.5) * wander;
        const fMag = Math.hypot(fx, fy);
        if (fMag > MAX_FORCE) {
          fx = fx / fMag * MAX_FORCE;
          fy = fy / fMag * MAX_FORCE;
        }
        b.vx += fx * dt;
        b.vy += fy * dt;
        const speed = Math.hypot(b.vx, b.vy) || 1;
        const clamped = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
        b.vx = b.vx / speed * clamped;
        b.vy = b.vy / speed * clamped;
        sumUx += b.vx / clamped;
        sumUy += b.vy / clamped;
        const prevX = b.x;
        const prevY = b.y;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        let wrapped = false;
        if (b.x < 0) {
          b.x += w;
          wrapped = true;
        } else if (b.x >= w) {
          b.x -= w;
          wrapped = true;
        }
        if (b.y < 0) {
          b.y += h;
          wrapped = true;
        } else if (b.y >= h) {
          b.y -= h;
          wrapped = true;
        }
        if (wrapped) {
          b.trailCount = 0;
        } else if (recordTrail) {
          b.trailX[b.trailHead] = prevX;
          b.trailY[b.trailHead] = prevY;
          b.trailHead = (b.trailHead + 1) % TRAIL_LEN;
          if (b.trailCount < TRAIL_LEN) b.trailCount++;
        }
      }
      const n = Math.max(1, this.boids.length);
      const instantOrder = Math.hypot(sumUx, sumUy) / n;
      this.harmony += (instantOrder - this.harmony) * Math.min(1, dt * 3);
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += 160 * dt;
        r.alpha -= 1.3 * dt;
        if (r.alpha <= 0) this.ripples.splice(i, 1);
      }
    }
    render(canvasCtx, width, height, showLinks) {
      canvasCtx.save();
      canvasCtx.strokeStyle = "rgba(148, 163, 184, 0.045)";
      canvasCtx.lineWidth = 1;
      const step = 64;
      canvasCtx.beginPath();
      for (let x = step; x < width; x += step) {
        canvasCtx.moveTo(x, 0);
        canvasCtx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        canvasCtx.moveTo(0, y);
        canvasCtx.lineTo(width, y);
      }
      canvasCtx.stroke();
      if (showLinks) {
        canvasCtx.lineWidth = 1.1;
        canvasCtx.strokeStyle = `rgba(56, 224, 248, ${0.22 + this.harmony * 0.16})`;
        canvasCtx.beginPath();
        for (let i = 0; i < this.boids.length; i++) {
          const b = this.boids[i];
          for (let k = 0; k < b.neighbors.length; k++) {
            const other = this.boids[b.neighbors[k]];
            const dx = Math.abs(other.x - b.x);
            const dy = Math.abs(other.y - b.y);
            if (dx < width * 0.4 && dy < height * 0.4) {
              canvasCtx.moveTo(b.x, b.y);
              canvasCtx.lineTo(other.x, other.y);
            }
          }
        }
        canvasCtx.stroke();
      }
      canvasCtx.lineCap = "round";
      for (let i = 0; i < this.boids.length; i++) {
        const b = this.boids[i];
        if (b.trailCount < 2) continue;
        const angle = Math.atan2(b.vy, b.vx);
        const hue = 185 + Math.sin(angle) * 32 + this.harmony * 24 + b.hueOffset;
        canvasCtx.beginPath();
        const startIdx = (b.trailHead - b.trailCount + TRAIL_LEN) % TRAIL_LEN;
        canvasCtx.moveTo(b.trailX[startIdx], b.trailY[startIdx]);
        for (let t = 1; t < b.trailCount; t++) {
          const idx = (startIdx + t) % TRAIL_LEN;
          canvasCtx.lineTo(b.trailX[idx], b.trailY[idx]);
        }
        canvasCtx.lineTo(b.x, b.y);
        canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 88%, 68%, 0.24)`;
        canvasCtx.lineWidth = 1.8;
        canvasCtx.stroke();
      }
      for (let i = 0; i < this.boids.length; i++) {
        const b = this.boids[i];
        const angle = Math.atan2(b.vy, b.vx);
        const hue = 185 + Math.sin(angle) * 32 + this.harmony * 24 + b.hueOffset;
        canvasCtx.save();
        canvasCtx.translate(b.x, b.y);
        canvasCtx.rotate(angle);
        canvasCtx.beginPath();
        canvasCtx.moveTo(7.5, 0);
        canvasCtx.lineTo(-5.2, 4.1);
        canvasCtx.lineTo(-2.6, 0);
        canvasCtx.lineTo(-5.2, -4.1);
        canvasCtx.closePath();
        canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, 72%)`;
        canvasCtx.fill();
        canvasCtx.restore();
      }
      for (const r of this.ripples) {
        canvasCtx.beginPath();
        canvasCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        canvasCtx.strokeStyle = `rgba(94, 234, 212, ${Math.max(0, r.alpha * 0.65)})`;
        canvasCtx.lineWidth = 2;
        canvasCtx.stroke();
      }
      canvasCtx.restore();
    }
    getHarmony() {
      return Math.max(0, Math.min(1, this.harmony));
    }
    getAgentCount() {
      return this.boids.length;
    }
    getStatusDetail() {
      if (this.harmony > 0.72) return "Unified Murmuration";
      if (this.harmony > 0.42) return "Forming Streams";
      return "Scattered Swarm";
    }
  };

  // src/simulations/traffic.ts
  var CAR_COUNT = 24;
  var FREE_FLOW_SPEED = 0.84;
  var CAR_ARC_LEN = 0.085;
  var TrafficSim = class {
    id = "traffic";
    cars = [];
    width = 1280;
    height = 720;
    harmony = 0.48;
    pulseRing = 0;
    brakeRipple = null;
    init(width, height) {
      this.width = Math.max(320, width);
      this.height = Math.max(240, height);
      this.spawnCars();
    }
    resize(width, height) {
      this.width = Math.max(320, width);
      this.height = Math.max(240, height);
    }
    reset() {
      this.spawnCars();
    }
    triggerAction(action) {
      if (action === "tapBrake" && this.cars.length > 0) {
        const idx = Math.floor(Math.random() * this.cars.length);
        this.cars[idx].manualBrakeTimer = 0.85;
        const { cx, cy, radius } = this.getRoadGeometry();
        const th = this.cars[idx].theta;
        this.brakeRipple = {
          x: cx + Math.cos(th) * radius,
          y: cy + Math.sin(th) * radius,
          r: 14,
          a: 1
        };
      }
    }
    getRoadGeometry() {
      const shiftX = this.width >= 900 ? -115 : 0;
      const cx = this.width * 0.5 + shiftX;
      const cy = this.height * 0.52;
      const maxR = Math.min(this.width - (this.width >= 900 ? 340 : 60), this.height - 150) * 0.44;
      const radius = Math.max(92, Math.min(245, maxR));
      return { cx, cy, radius };
    }
    spawnCars() {
      this.cars = [];
      for (let i = 0; i < CAR_COUNT; i++) {
        const baseTheta = i / CAR_COUNT * Math.PI * 2;
        const wobble = i === 0 ? 0.05 : (Math.random() - 0.5) * 0.015;
        const speed = i < 3 ? FREE_FLOW_SPEED * 0.45 : FREE_FLOW_SPEED * (0.85 + Math.random() * 0.12);
        this.cars.push({
          theta: (baseTheta + wobble + Math.PI * 2) % (Math.PI * 2),
          speed,
          braking: i < 3 ? 0.7 : 0,
          manualBrakeTimer: 0,
          trail: []
        });
      }
    }
    step(ctx) {
      const dt = Math.min(ctx.dt, 0.04);
      this.pulseRing += dt;
      const followingNorm = (ctx.rules.following ?? 26) / 100;
      const reactionNorm = (ctx.rules.reaction ?? 34) / 100;
      const accelNorm = (ctx.rules.acceleration ?? 55) / 100;
      if (ctx.pointer.justClicked) {
        const { cx, cy, radius } = this.getRoadGeometry();
        let bestIdx = -1;
        let bestDist = 48;
        for (let i = 0; i < this.cars.length; i++) {
          const c = this.cars[i];
          const x = cx + Math.cos(c.theta) * radius;
          const y = cy + Math.sin(c.theta) * radius;
          const d = Math.hypot(ctx.pointer.x - x, ctx.pointer.y - y);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        if (bestIdx >= 0) {
          this.cars[bestIdx].manualBrakeTimer = 0.85;
          const th = this.cars[bestIdx].theta;
          this.brakeRipple = {
            x: cx + Math.cos(th) * radius,
            y: cy + Math.sin(th) * radius,
            r: 12,
            a: 1
          };
        }
      }
      const minGap = 0.045 + followingNorm * 0.075;
      const safeHeadway = 0.12 + followingNorm * 0.16;
      const reactionRate = 1.6 + reactionNorm * 7.2;
      const maxAccel = 0.22 + accelNorm * 0.62;
      const jitter = (1 - reactionNorm) * 0.035;
      let speedSum = 0;
      const nextSpeeds = new Float32Array(this.cars.length);
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        const leader = this.cars[(i + 1) % this.cars.length];
        let gap = leader.theta - car.theta - CAR_ARC_LEN;
        if (gap < -Math.PI) gap += Math.PI * 2;
        if (gap < 0) gap += Math.PI * 2;
        gap = Math.max(5e-3, gap);
        let targetSpeed = FREE_FLOW_SPEED;
        if (gap < minGap) {
          targetSpeed = 0.01;
        } else if (gap < safeHeadway + minGap) {
          const ratio = (gap - minGap) / safeHeadway;
          const smooth = ratio * ratio * (3 - 2 * ratio);
          targetSpeed = FREE_FLOW_SPEED * smooth;
        }
        const closingSpeed = car.speed - leader.speed;
        if (closingSpeed > 0.04 && gap < safeHeadway * 1.4) {
          const panic = (1.35 - reactionNorm * 0.85) * closingSpeed * 1.65;
          targetSpeed = Math.max(0, targetSpeed - panic);
        }
        if (car.manualBrakeTimer > 0) {
          car.manualBrakeTimer -= dt;
          targetSpeed = 0.02;
        }
        const diff = targetSpeed - car.speed;
        let accel = 0;
        if (diff < 0) {
          accel = diff * reactionRate * 1.45;
          car.braking = Math.min(1, car.braking + dt * 6);
        } else {
          accel = Math.min(maxAccel, diff * (0.9 + accelNorm * 2.2));
          car.braking = Math.max(0, car.braking - dt * 3.5);
        }
        if (jitter > 5e-3 && car.speed > 0.25) {
          accel += (Math.random() - 0.5) * jitter;
        }
        nextSpeeds[i] = Math.max(0, Math.min(FREE_FLOW_SPEED * 1.05, car.speed + accel * dt));
      }
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        const leader = this.cars[(i + 1) % this.cars.length];
        car.speed = nextSpeeds[i];
        car.theta = (car.theta + car.speed * dt) % (Math.PI * 2);
        let gapAfter = leader.theta - car.theta - CAR_ARC_LEN;
        if (gapAfter < -Math.PI) gapAfter += Math.PI * 2;
        if (gapAfter < 8e-3 && gapAfter > -0.5) {
          car.theta = (leader.theta - CAR_ARC_LEN - 8e-3 + Math.PI * 2) % (Math.PI * 2);
          car.speed = Math.min(car.speed, leader.speed * 0.9);
          car.braking = 1;
        }
        car.trail.push(car.theta);
        if (car.trail.length > 8) car.trail.shift();
        speedSum += car.speed / FREE_FLOW_SPEED;
      }
      const avgFlow = speedSum / Math.max(1, this.cars.length);
      this.harmony += (avgFlow - this.harmony) * Math.min(1, dt * 3);
      if (this.brakeRipple) {
        this.brakeRipple.r += 95 * dt;
        this.brakeRipple.a -= 1.6 * dt;
        if (this.brakeRipple.a <= 0) this.brakeRipple = null;
      }
    }
    render(canvasCtx, _width, _height, showLinks) {
      const { cx, cy, radius } = this.getRoadGeometry();
      canvasCtx.save();
      canvasCtx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      canvasCtx.lineWidth = 1;
      for (const mult of [0.52, 0.76, 1.24]) {
        canvasCtx.beginPath();
        canvasCtx.arc(cx, cy, radius * mult, 0, Math.PI * 2);
        canvasCtx.stroke();
      }
      canvasCtx.beginPath();
      canvasCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      canvasCtx.strokeStyle = "rgba(30, 41, 59, 0.92)";
      canvasCtx.lineWidth = 38;
      canvasCtx.stroke();
      canvasCtx.beginPath();
      canvasCtx.arc(cx, cy, radius + 19, 0, Math.PI * 2);
      canvasCtx.strokeStyle = "rgba(56, 189, 248, 0.24)";
      canvasCtx.lineWidth = 1.5;
      canvasCtx.stroke();
      canvasCtx.beginPath();
      canvasCtx.arc(cx, cy, radius - 19, 0, Math.PI * 2);
      canvasCtx.strokeStyle = "rgba(56, 189, 248, 0.24)";
      canvasCtx.lineWidth = 1.5;
      canvasCtx.stroke();
      canvasCtx.save();
      canvasCtx.setLineDash([10, 14]);
      canvasCtx.beginPath();
      canvasCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      canvasCtx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      canvasCtx.lineWidth = 1.5;
      canvasCtx.stroke();
      canvasCtx.restore();
      canvasCtx.textAlign = "center";
      canvasCtx.textBaseline = "middle";
      canvasCtx.fillStyle = "rgba(226, 232, 240, 0.85)";
      canvasCtx.font = '700 26px "Chakra Petch", sans-serif';
      canvasCtx.fillText(`${Math.round(this.harmony * 100)}%`, cx, cy - 10);
      canvasCtx.fillStyle = "rgba(148, 163, 184, 0.85)";
      canvasCtx.font = '400 13px "Varela Round", sans-serif';
      canvasCtx.fillText(this.getStatusDetail(), cx, cy + 16);
      if (showLinks) {
        for (let i = 0; i < this.cars.length; i++) {
          const car = this.cars[i];
          const leader = this.cars[(i + 1) % this.cars.length];
          let endTheta = leader.theta;
          if (endTheta < car.theta) endTheta += Math.PI * 2;
          if (endTheta - car.theta > 1.2) continue;
          const flowRatio = car.speed / FREE_FLOW_SPEED;
          const hue = 12 + flowRatio * 158;
          canvasCtx.beginPath();
          canvasCtx.arc(cx, cy, radius, car.theta, endTheta);
          canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 92%, 62%, 0.52)`;
          canvasCtx.lineWidth = 2.5;
          canvasCtx.stroke();
        }
      }
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        const flowRatio = Math.max(0, Math.min(1, car.speed / FREE_FLOW_SPEED));
        const hue = 8 + flowRatio * 165;
        if (car.trail.length > 2) {
          const startT = car.trail[0];
          let endT = car.theta;
          if (endT < startT) endT += Math.PI * 2;
          if (endT - startT < 0.8) {
            canvasCtx.beginPath();
            canvasCtx.arc(cx, cy, radius, startT, endT);
            canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 90%, 62%, 0.26)`;
            canvasCtx.lineWidth = 6;
            canvasCtx.lineCap = "round";
            canvasCtx.stroke();
          }
        }
        const x = cx + Math.cos(car.theta) * radius;
        const y = cy + Math.sin(car.theta) * radius;
        const tangent = car.theta + Math.PI * 0.5;
        canvasCtx.save();
        canvasCtx.translate(x, y);
        canvasCtx.rotate(tangent);
        if (flowRatio < 0.45) {
          const glowAlpha = (0.45 - flowRatio) * 0.9;
          canvasCtx.beginPath();
          canvasCtx.arc(-6, 0, 11, 0, Math.PI * 2);
          canvasCtx.fillStyle = `rgba(251, 113, 133, ${glowAlpha.toFixed(2)})`;
          canvasCtx.fill();
        }
        canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, 64%)`;
        canvasCtx.beginPath();
        canvasCtx.roundRect(-8, -4.5, 16, 9, 4);
        canvasCtx.fill();
        canvasCtx.fillStyle = "rgba(255, 255, 255, 0.85)";
        canvasCtx.fillRect(5.5, -2.5, 2, 5);
        canvasCtx.restore();
      }
      if (this.brakeRipple) {
        canvasCtx.beginPath();
        canvasCtx.arc(this.brakeRipple.x, this.brakeRipple.y, this.brakeRipple.r, 0, Math.PI * 2);
        canvasCtx.strokeStyle = `rgba(251, 113, 133, ${Math.max(0, this.brakeRipple.a)})`;
        canvasCtx.lineWidth = 2.2;
        canvasCtx.stroke();
      }
      canvasCtx.restore();
    }
    getHarmony() {
      return Math.max(0, Math.min(1, this.harmony));
    }
    getAgentCount() {
      return this.cars.length;
    }
    getStatusDetail() {
      if (this.harmony > 0.78) return "Smooth Free-Flow";
      if (this.harmony > 0.48) return "Rippling Wave";
      return "Phantom Jam!";
    }
  };

  // src/ui.ts
  var SandboxUI = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    controlPanel = document.getElementById("control-panel");
    rulesContainer = document.getElementById("rules-container");
    scenarioActions = document.getElementById("scenario-actions");
    panelTitle = document.getElementById("panel-title");
    interactionHint = document.getElementById("interaction-hint");
    linksRow = document.getElementById("links-row");
    btnLinks = document.getElementById("btn-links");
    hudScenario = document.getElementById("hud-scenario-name");
    hudMetricLabel = document.getElementById("hud-metric-label");
    hudHarmonyFill = document.getElementById("hud-harmony-fill");
    hudHarmonyPct = document.getElementById("hud-harmony-pct");
    hudStatusDetail = document.getElementById("hud-status-detail");
    muteIcon = document.getElementById("mute-icon");
    muteLabel = document.getElementById("mute-label");
    panelToggleLabel = document.getElementById("panel-toggle-label");
    tutorialCard = document.getElementById("tutorial-card");
    tutBadge = document.getElementById("tut-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-hint");
    tutNext = document.getElementById("tut-next");
    tutTryBtn = document.getElementById("tut-try-btn");
    guideBackdrop = document.getElementById("guide-backdrop");
    guideBadge = document.getElementById("guide-badge");
    guideTitle = document.getElementById("guide-title");
    guideSummary = document.getElementById("guide-summary");
    guideGlossary = document.getElementById("guide-glossary");
    guideTryList = document.getElementById("guide-try-list");
    guideRealWorld = document.getElementById("guide-real-world");
    panelCollapsed = false;
    isCoarsePointer = false;
    sliderElements = /* @__PURE__ */ new Map();
    constructor(callbacks) {
      this.cb = callbacks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start")?.addEventListener("click", () => this.cb.onStart());
      document.getElementById("btn-mute")?.addEventListener("click", () => this.cb.onToggleMute());
      document.getElementById("btn-guide")?.addEventListener("click", () => this.cb.onOpenGuide());
      document.getElementById("btn-panel-guide")?.addEventListener("click", () => this.cb.onOpenGuide());
      document.getElementById("btn-reset")?.addEventListener("click", () => this.cb.onReset());
      this.btnLinks.addEventListener("click", () => this.cb.onToggleLinks());
      document.getElementById("btn-toggle-panel")?.addEventListener("click", () => {
        this.setPanelCollapsed(!this.panelCollapsed);
      });
      document.getElementById("btn-collapse-panel")?.addEventListener("click", () => {
        this.setPanelCollapsed(true);
      });
      document.querySelectorAll(".scenario-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.scenario;
          if (id) this.cb.onSelectScenario(id);
        });
      });
      this.tutNext.addEventListener("click", () => this.cb.onTutorialNext());
      document.getElementById("tut-skip")?.addEventListener("click", () => this.cb.onTutorialSkip());
      this.tutTryBtn.addEventListener("click", () => this.cb.onTutorialQuickTry());
      document.getElementById("guide-close-x")?.addEventListener("click", () => this.cb.onCloseGuide());
      document.getElementById("guide-close-btn")?.addEventListener("click", () => this.cb.onCloseGuide());
      this.guideBackdrop.addEventListener("click", (ev) => {
        if (ev.target === this.guideBackdrop) this.cb.onCloseGuide();
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && !this.guideBackdrop.classList.contains("hidden")) {
          this.cb.onCloseGuide();
        } else if ((ev.key === "Enter" || ev.key === " ") && !this.titleOverlay.classList.contains("hidden")) {
          ev.preventDefault();
          this.cb.onStart();
        }
      });
    }
    showPlayingChrome() {
      this.titleOverlay.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      const autoCollapse = window.innerWidth < 680 || window.innerHeight < 500;
      this.setPanelCollapsed(autoCollapse);
    }
    setPanelCollapsed(collapsed) {
      this.panelCollapsed = collapsed;
      if (collapsed) {
        this.controlPanel.classList.add("hidden");
        this.panelToggleLabel.textContent = "Controls";
      } else {
        this.controlPanel.classList.remove("hidden");
        this.panelToggleLabel.textContent = "Hide";
      }
    }
    renderScenarioControls(scenarioId, rules) {
      const meta = SCENARIOS[scenarioId];
      this.panelTitle.textContent = meta.name;
      this.hudScenario.textContent = meta.name;
      this.hudMetricLabel.textContent = meta.metricLabel;
      this.interactionHint.textContent = this.isCoarsePointer ? meta.interactionHintTouch : meta.interactionHintDesktop;
      document.querySelectorAll(".scenario-tab").forEach((btn) => {
        const active = btn.dataset.scenario === scenarioId;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      this.rulesContainer.innerHTML = "";
      this.sliderElements.clear();
      for (const spec of meta.rules) {
        const value = rules[spec.key] ?? spec.defaultValue;
        const block = document.createElement("div");
        block.className = "rule-block";
        const top = document.createElement("div");
        top.className = "rule-top";
        const nameEl = document.createElement("label");
        nameEl.className = "rule-name";
        nameEl.textContent = spec.label;
        nameEl.htmlFor = `slider-${spec.key}`;
        const valEl = document.createElement("span");
        valEl.className = "rule-val";
        valEl.textContent = `${value}${spec.unit ?? ""}`;
        top.append(nameEl, valEl);
        const input = document.createElement("input");
        input.id = `slider-${spec.key}`;
        input.className = "rule-slider";
        input.type = "range";
        input.min = String(spec.min);
        input.max = String(spec.max);
        input.step = String(spec.step);
        input.value = String(value);
        input.addEventListener("input", () => {
          const num = Number(input.value);
          valEl.textContent = `${num}${spec.unit ?? ""}`;
          this.cb.onRuleChange(spec.key, num);
        });
        const hint = document.createElement("p");
        hint.className = "rule-hint";
        hint.textContent = spec.shortHint;
        block.append(top, input, hint);
        this.rulesContainer.append(block);
        this.sliderElements.set(spec.key, { input, valEl, blockEl: block });
      }
      this.scenarioActions.innerHTML = "";
      if (scenarioId === "traffic") {
        this.scenarioActions.classList.remove("hidden");
        const brakeBtn = document.createElement("button");
        brakeBtn.type = "button";
        brakeBtn.className = "chip-action-btn coral";
        brakeBtn.textContent = "Tap Brakes (Spark Wave)";
        brakeBtn.addEventListener("click", () => this.cb.onScenarioAction("tapBrake"));
        this.scenarioActions.append(brakeBtn);
      } else if (scenarioId === "cells") {
        this.scenarioActions.classList.remove("hidden");
        const presets = [
          ["gliders", "Gliders"],
          ["pulsar", "Pulsar"],
          ["random", "Random"],
          ["clear", "Clear"]
        ];
        for (const [key, label] of presets) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip-action-btn";
          btn.textContent = label;
          btn.addEventListener("click", () => this.cb.onScenarioAction(key));
          this.scenarioActions.append(btn);
        }
      } else {
        this.scenarioActions.classList.add("hidden");
      }
    }
    syncRuleValue(scenarioId, key, value) {
      const entry = this.sliderElements.get(key);
      if (!entry) return;
      const spec = SCENARIOS[scenarioId].rules.find((r) => r.key === key);
      entry.input.value = String(value);
      entry.valEl.textContent = `${value}${spec?.unit ?? ""}`;
    }
    updateLinksState(on) {
      this.btnLinks.classList.toggle("on", on);
      this.btnLinks.setAttribute("aria-checked", on ? "true" : "false");
    }
    updateMuteState(muted) {
      this.muteIcon.textContent = muted ? "\u2715" : "\u266A";
      this.muteLabel.textContent = muted ? "Muted" : "Sound On";
    }
    updateTelemetry(harmony, statusDetail) {
      const pct = Math.round(harmony * 100);
      this.hudHarmonyFill.style.width = `${pct}%`;
      this.hudHarmonyPct.textContent = `${pct}%`;
      this.hudStatusDetail.textContent = statusDetail;
    }
    renderTutorialStep(stepIndex) {
      this.sliderElements.forEach((entry) => entry.blockEl.classList.remove("highlight-pulse"));
      this.linksRow.classList.remove("highlight-pulse");
      if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutorialCard.classList.remove("hidden");
      this.tutBadge.textContent = step.badge;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutHint.textContent = step.actionHint;
      this.tutNext.textContent = step.ctaLabel;
      if (step.highlightElement === "alignment") {
        this.setPanelCollapsed(false);
        this.sliderElements.get("alignment")?.blockEl.classList.add("highlight-pulse");
        this.tutTryBtn.classList.remove("hidden");
      } else {
        this.tutTryBtn.classList.add("hidden");
      }
      if (step.highlightElement === "links") {
        this.setPanelCollapsed(false);
        this.linksRow.classList.add("highlight-pulse");
      }
    }
    openGuideModal(guideId) {
      const content = CONCEPT_GUIDES[guideId] ?? CONCEPT_GUIDES.murmuration;
      this.guideBadge.textContent = content.badge;
      this.guideTitle.textContent = content.title;
      this.guideSummary.textContent = content.summary;
      this.guideRealWorld.textContent = content.realWorld;
      this.guideGlossary.innerHTML = "";
      for (const item of content.glossary) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        const term = document.createElement("div");
        term.className = "glossary-term";
        term.textContent = item.term;
        const def = document.createElement("p");
        def.className = "glossary-def";
        def.textContent = item.definition;
        card.append(term, def);
        this.guideGlossary.append(card);
      }
      this.guideTryList.innerHTML = "";
      for (const exp of content.tryThis) {
        const li = document.createElement("li");
        li.textContent = exp;
        this.guideTryList.append(li);
      }
      this.guideBackdrop.classList.remove("hidden");
    }
    closeGuideModal() {
      this.guideBackdrop.classList.add("hidden");
    }
  };

  // src/main.ts
  var TinyRulesApp = class {
    canvas;
    ctx;
    audio;
    ui;
    sims;
    activeScenario = "murmuration";
    rulesByScenario;
    screen = "title";
    showLinks = false;
    paused = false;
    tutorialStep = -1;
    guideOpen = false;
    seenGuides = /* @__PURE__ */ new Set(["murmuration"]);
    width = 1280;
    height = 720;
    dpr = 1;
    rafId = 0;
    lastTimestamp = 0;
    telemetryTimer = 0;
    pointer = {
      x: 0,
      y: 0,
      down: false,
      justClicked: false
    };
    constructor() {
      const canvas = document.getElementById("sim-canvas");
      if (!canvas) throw new Error("Missing #sim-canvas element");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.canvas = canvas;
      this.ctx = ctx;
      this.audio = new EmergenceAudio();
      this.sims = {
        murmuration: new MurmurationSim(),
        traffic: new TrafficSim(),
        cells: new CellsSim()
      };
      this.rulesByScenario = {
        murmuration: this.buildDefaultRules("murmuration"),
        traffic: this.buildDefaultRules("traffic"),
        cells: this.buildDefaultRules("cells")
      };
      this.ui = new SandboxUI({
        onStart: () => this.startGame(),
        onSelectScenario: (id) => this.setScenario(id, true),
        onRuleChange: (key, value) => this.setRule(key, value, true),
        onToggleLinks: () => this.toggleLinks(true),
        onReset: () => this.resetScenario(),
        onScenarioAction: (action) => this.handleScenarioAction(action),
        onToggleMute: () => this.toggleMute(),
        onOpenGuide: (id) => this.openGuide(id ?? this.activeScenario),
        onCloseGuide: () => this.closeGuide(),
        onTutorialNext: () => this.advanceTutorial(),
        onTutorialSkip: () => this.finishTutorial(),
        onTutorialQuickTry: () => this.applyTutorialQuickTry()
      });
      this.handleResize();
      this.sims.murmuration.init(this.width, this.height);
      this.sims.traffic.init(this.width, this.height);
      this.sims.cells.init(this.width, this.height);
      this.ui.renderScenarioControls(this.activeScenario, this.rulesByScenario[this.activeScenario]);
      this.ui.updateLinksState(this.showLinks);
      this.ui.updateMuteState(this.audio.isMuted());
      this.bindInputEvents();
      this.registerWindowHandle();
      this.startLoop();
    }
    buildDefaultRules(id) {
      const out = {};
      for (const r of SCENARIOS[id].rules) {
        out[r.key] = r.defaultValue;
      }
      return out;
    }
    bindInputEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.audio.unlock();
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ev.clientX - rect.left;
        this.pointer.y = ev.clientY - rect.top;
        this.pointer.down = true;
        this.pointer.justClicked = true;
        if (this.screen === "playing") {
          this.audio.playRipple();
        }
      });
      window.addEventListener("pointermove", (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ev.clientX - rect.left;
        this.pointer.y = ev.clientY - rect.top;
      });
      window.addEventListener("pointerup", () => {
        this.pointer.down = false;
      });
      window.addEventListener("pointercancel", () => {
        this.pointer.down = false;
      });
    }
    handleResize() {
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.sims.murmuration.resize(this.width, this.height);
      this.sims.traffic.resize(this.width, this.height);
      this.sims.cells.resize(this.width, this.height);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.audio.unlock();
      this.audio.playChime();
      this.ui.showPlayingChrome();
      this.tutorialStep = 0;
      this.ui.renderTutorialStep(this.tutorialStep);
    }
    advanceTutorial() {
      this.audio.playClick(1.1);
      this.tutorialStep++;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.finishTutorial();
        return;
      }
      if (this.tutorialStep === 2 && !this.showLinks) {
        this.showLinks = true;
        this.seenGuides.add("links");
        this.ui.updateLinksState(true);
      }
      this.ui.renderTutorialStep(this.tutorialStep);
    }
    finishTutorial() {
      this.audio.playChime();
      this.tutorialStep = -1;
      this.ui.renderTutorialStep(-1);
    }
    applyTutorialQuickTry() {
      this.setRule("alignment", 95, true);
      this.audio.playChime();
    }
    setScenario(id, triggerAutoGuide = false) {
      if (this.activeScenario === id) return;
      this.audio.playClick(1.15);
      this.activeScenario = id;
      if (this.tutorialStep >= 0) {
        this.tutorialStep = -1;
        this.ui.renderTutorialStep(-1);
      }
      this.ui.renderScenarioControls(id, this.rulesByScenario[id]);
      const sim = this.sims[id];
      this.ui.updateTelemetry(sim.getHarmony(), sim.getStatusDetail());
      if (triggerAutoGuide && !this.seenGuides.has(id)) {
        this.seenGuides.add(id);
        this.openGuide(id);
      }
    }
    setRule(key, value, fromUser = false) {
      const spec = SCENARIOS[this.activeScenario].rules.find((r) => r.key === key);
      if (!spec) return;
      const clamped = Math.max(spec.min, Math.min(spec.max, value));
      this.rulesByScenario[this.activeScenario][key] = clamped;
      this.ui.syncRuleValue(this.activeScenario, key, clamped);
      if (fromUser) {
        const norm = (clamped - spec.min) / Math.max(1, spec.max - spec.min);
        this.audio.playSliderTick(norm);
      }
    }
    toggleLinks(fromUser = false) {
      this.showLinks = !this.showLinks;
      this.ui.updateLinksState(this.showLinks);
      if (fromUser) {
        this.audio.playClick(this.showLinks ? 1.25 : 0.9);
        if (this.showLinks && !this.seenGuides.has("links") && this.tutorialStep < 0) {
          this.seenGuides.add("links");
          this.openGuide("links");
        }
      }
    }
    resetScenario(preset) {
      this.audio.playClick(0.95);
      this.rulesByScenario[this.activeScenario] = this.buildDefaultRules(this.activeScenario);
      this.ui.renderScenarioControls(this.activeScenario, this.rulesByScenario[this.activeScenario]);
      this.sims[this.activeScenario].reset(preset);
    }
    handleScenarioAction(action) {
      this.audio.playClick(1.1);
      this.sims[this.activeScenario].triggerAction?.(action);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteState(muted);
    }
    openGuide(guideId) {
      this.audio.playClick(1.05);
      this.guideOpen = true;
      this.ui.openGuideModal(guideId);
    }
    closeGuide() {
      this.audio.playClick(0.92);
      this.guideOpen = false;
      this.ui.closeGuideModal();
    }
    stepSimulation(dt) {
      const sim = this.sims[this.activeScenario];
      sim.step({
        width: this.width,
        height: this.height,
        dt,
        showLinks: this.showLinks,
        rules: this.rulesByScenario[this.activeScenario],
        pointer: this.pointer
      });
      this.pointer.justClicked = false;
      const harmony = sim.getHarmony();
      this.audio.update(dt, harmony);
      this.telemetryTimer += dt;
      if (this.telemetryTimer >= 0.14) {
        this.telemetryTimer = 0;
        this.ui.updateTelemetry(harmony, sim.getStatusDetail());
      }
    }
    renderFrame() {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const grad = ctx.createRadialGradient(
        this.width * 0.42,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "#131f38");
      grad.addColorStop(0.65, "#0b1222");
      grad.addColorStop(1, "#060a14");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      this.sims[this.activeScenario].render(ctx, this.width, this.height, this.showLinks);
      ctx.restore();
    }
    startLoop() {
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        if (this.lastTimestamp === 0) {
          this.lastTimestamp = now;
        }
        const rawDt = (now - this.lastTimestamp) / 1e3;
        this.lastTimestamp = now;
        const dt = Math.max(1e-3, Math.min(0.05, rawDt));
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getStateSnapshot() {
      const sim = this.sims[this.activeScenario];
      return {
        screen: this.screen,
        score: Math.round(sim.getHarmony() * 100),
        lives: 1,
        player: { x: Math.round(this.pointer.x), y: Math.round(this.pointer.y) },
        scenario: this.activeScenario,
        harmony: Number(sim.getHarmony().toFixed(3)),
        agentCount: sim.getAgentCount(),
        showLinks: this.showLinks,
        paused: this.paused,
        muted: this.audio.isMuted(),
        tutorialStep: this.tutorialStep,
        guideOpen: this.guideOpen,
        rules: { ...this.rulesByScenario[this.activeScenario] }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        start() {
          self.startGame();
        },
        setScenario(id, showGuide = false) {
          self.setScenario(id, showGuide);
        },
        setRule(key, value) {
          self.setRule(key, value, false);
        },
        toggleLinks() {
          self.toggleLinks(false);
        },
        resetScenario(preset) {
          self.resetScenario(preset);
        },
        openGuide(id) {
          self.openGuide(id ?? self.activeScenario);
        },
        closeGuide() {
          self.closeGuide();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new TinyRulesApp();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9ucy9jZWxscy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbnMvbXVybXVyYXRpb24udHMiLCAiLi4vc3JjL3NpbXVsYXRpb25zL3RyYWZmaWMudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmludGVyZmFjZSBDaG9yZFZvaWNpbmcge1xuICBuYW1lOiBzdHJpbmc7XG4gIGZyZXFzOiBudW1iZXJbXTtcbiAgY3V0b2ZmOiBudW1iZXI7XG4gIHNoaW1tZXJDaGFuY2U6IG51bWJlcjtcbn1cblxuLy8gU3BhcnNlIGFtYmllbnQgLT4gV2FybSBNYWo3L0FkZDkgLT4gQnJpZ2h0IEx5ZGlhbi9QZW50YXRvbmljXG5jb25zdCBMT1dfSEFSTU9OWV9DSE9SRFM6IENob3JkVm9pY2luZ1tdID0gW1xuICB7IG5hbWU6ICdEc3VzMicsIGZyZXFzOiBbMTQ2LjgzLCAyMjAuMCwgMzI5LjYzXSwgY3V0b2ZmOiA1MjAsIHNoaW1tZXJDaGFuY2U6IDAuMTUgfSxcbiAgeyBuYW1lOiAnQXN1czQnLCBmcmVxczogWzExMC4wLCAyMjAuMCwgMjkzLjY2XSwgY3V0b2ZmOiA0ODAsIHNoaW1tZXJDaGFuY2U6IDAuMTIgfSxcbiAgeyBuYW1lOiAnRW03JywgZnJlcXM6IFsxNjQuODEsIDI0Ni45NCwgMjkzLjY2XSwgY3V0b2ZmOiA1NDAsIHNoaW1tZXJDaGFuY2U6IDAuMTggfSxcbl07XG5cbmNvbnN0IE1JRF9IQVJNT05ZX0NIT1JEUzogQ2hvcmRWb2ljaW5nW10gPSBbXG4gIHsgbmFtZTogJ0NtYWo5JywgZnJlcXM6IFsxMzAuODEsIDE5Ni4wLCAyNDYuOTQsIDI5My42Nl0sIGN1dG9mZjogOTAwLCBzaGltbWVyQ2hhbmNlOiAwLjQ1IH0sXG4gIHsgbmFtZTogJ0ZtYWo3JywgZnJlcXM6IFsxNzQuNjEsIDIyMC4wLCAyNjEuNjMsIDMyOS42M10sIGN1dG9mZjogOTgwLCBzaGltbWVyQ2hhbmNlOiAwLjUgfSxcbiAgeyBuYW1lOiAnQW05JywgZnJlcXM6IFsxMTAuMCwgMTk2LjAsIDI0Ni45NCwgMzI5LjYzXSwgY3V0b2ZmOiA4NjAsIHNoaW1tZXJDaGFuY2U6IDAuNDIgfSxcbl07XG5cbmNvbnN0IEhJR0hfSEFSTU9OWV9DSE9SRFM6IENob3JkVm9pY2luZ1tdID0gW1xuICB7IG5hbWU6ICdGbWFqOSMxMScsIGZyZXFzOiBbMTc0LjYxLCAyNjEuNjMsIDMyOS42MywgMzkyLjAsIDQ5My44OF0sIGN1dG9mZjogMTY1MCwgc2hpbW1lckNoYW5jZTogMC43OCB9LFxuICB7IG5hbWU6ICdHNi85JywgZnJlcXM6IFsxOTYuMCwgMjQ2Ljk0LCAyOTMuNjYsIDMyOS42MywgNDQwLjBdLCBjdXRvZmY6IDE3NTAsIHNoaW1tZXJDaGFuY2U6IDAuODIgfSxcbiAgeyBuYW1lOiAnQ21hajEzJywgZnJlcXM6IFsxMzAuODEsIDE5Ni4wLCAyNDYuOTQsIDMyOS42MywgNDQwLjBdLCBjdXRvZmY6IDE2MDAsIHNoaW1tZXJDaGFuY2U6IDAuNzUgfSxcbl07XG5cbmNvbnN0IFNISU1NRVJfTk9URVMgPSBbNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5LCA4ODAuMCwgMTA0Ni41XTtcblxuZXhwb3J0IGNsYXNzIEVtZXJnZW5jZUF1ZGlvIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgc3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhZEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2hvcmRUaW1lciA9IDA7XG4gIHByaXZhdGUgY2hvcmRJbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudEhhcm1vbnkgPSAwLjU7XG4gIHByaXZhdGUgbGFzdFNsaWRlclNmeFRpbWUgPSAwO1xuICBwcml2YXRlIGFjdGl2ZU9zY3M6IE9zY2lsbGF0b3JOb2RlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNDIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RpbnlfcnVsZXNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5zdGFydGVkICYmIHRoaXMubWFuYWdlci5jb250ZXh0ICYmIHRoaXMubWFuYWdlci5iZ21HYWluKSB7XG4gICAgICB0aGlzLnNldHVwQW1iaWVudEdyYXBoKHRoaXMubWFuYWdlci5jb250ZXh0LCB0aGlzLm1hbmFnZXIuYmdtR2Fpbik7XG4gICAgICB0aGlzLnN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy50cmlnZ2VyQ2hvcmQodGhpcy5jdXJyZW50SGFybW9ueSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEFtYmllbnRHcmFwaChjdHg6IEF1ZGlvQ29udGV4dCwgYmdtR2FpbjogR2Fpbk5vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDkwMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDAuODtcblxuICAgIGNvbnN0IHBhZEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHBhZEdhaW4uZ2Fpbi52YWx1ZSA9IDAuNDU7XG5cbiAgICBwYWRHYWluLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChiZ21HYWluKTtcblxuICAgIHRoaXMuZmlsdGVyID0gZmlsdGVyO1xuICAgIHRoaXMucGFkR2FpbiA9IHBhZEdhaW47XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIsIGhhcm1vbnk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEhhcm1vbnkgKz0gKGhhcm1vbnkgLSB0aGlzLmN1cnJlbnRIYXJtb255KSAqIE1hdGgubWluKDEsIGR0ICogMS44KTtcbiAgICBpZiAoIXRoaXMuc3RhcnRlZCB8fCAhdGhpcy5tYW5hZ2VyLmNvbnRleHQgfHwgIXRoaXMuZmlsdGVyKSByZXR1cm47XG4gICAgaWYgKHRoaXMubWFuYWdlci5jb250ZXh0LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcblxuICAgIC8vIENvbnRpbnVvdXNseSBtb2R1bGF0ZSBmaWx0ZXIgYnJpZ2h0bmVzcyBiYXNlZCBvbiBsaXZlIHN3YXJtIGhhcm1vbnlcbiAgICBjb25zdCB0YXJnZXRDdXRvZmYgPSA0MjAgKyB0aGlzLmN1cnJlbnRIYXJtb255ICogMTQwMDtcbiAgICBjb25zdCBub3cgPSB0aGlzLm1hbmFnZXIuY29udGV4dC5jdXJyZW50VGltZTtcbiAgICB0aGlzLmZpbHRlci5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEN1dG9mZiwgbm93LCAwLjQ1KTtcblxuICAgIHRoaXMuY2hvcmRUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5jaG9yZFRpbWVyID49IDUuMikge1xuICAgICAgdGhpcy5jaG9yZFRpbWVyID0gMDtcbiAgICAgIHRoaXMuY2hvcmRJbmRleCA9ICh0aGlzLmNob3JkSW5kZXggKyAxKSAlIDM7XG4gICAgICB0aGlzLnRyaWdnZXJDaG9yZCh0aGlzLmN1cnJlbnRIYXJtb255KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDaG9yZChoYXJtb255OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5wYWRHYWluIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBiYW5rID1cbiAgICAgIGhhcm1vbnkgPCAwLjM2XG4gICAgICAgID8gTE9XX0hBUk1PTllfQ0hPUkRTXG4gICAgICAgIDogaGFybW9ueSA8IDAuNjhcbiAgICAgICAgICA/IE1JRF9IQVJNT05ZX0NIT1JEU1xuICAgICAgICAgIDogSElHSF9IQVJNT05ZX0NIT1JEUztcbiAgICBjb25zdCB2b2ljaW5nID0gYmFua1t0aGlzLmNob3JkSW5kZXggJSBiYW5rLmxlbmd0aF07XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGR1cmF0aW9uID0gNi40O1xuXG4gICAgLy8gVHJpbSBvbGQgZW5kZWQgb3NjaWxsYXRvcnNcbiAgICB0aGlzLmFjdGl2ZU9zY3MgPSB0aGlzLmFjdGl2ZU9zY3MuZmlsdGVyKChvKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gby5jb250ZXh0LnN0YXRlID09PSAncnVubmluZyc7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgcGVyVm9pY2VHYWluID0gMC4xNiAvIE1hdGgubWF4KDIsIHZvaWNpbmcuZnJlcXMubGVuZ3RoKTtcblxuICAgIHZvaWNpbmcuZnJlcXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCAlIDIgPT09IDAgPyAnc2luZScgOiAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgICAgb3NjLmRldHVuZS5zZXRWYWx1ZUF0VGltZSgoaWR4IC0gMS41KSAqIDMuNSwgbm93KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZXJWb2ljZUdhaW4sIG5vdyArIDEuNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShwZXJWb2ljZUdhaW4gKiAwLjY1LCBub3cgKyA0LjIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMucGFkR2FpbiEpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDgpO1xuICAgICAgdGhpcy5hY3RpdmVPc2NzLnB1c2gob3NjKTtcbiAgICB9KTtcblxuICAgIC8vIE9wdGlvbmFsIHNvZnQgYmVsbCBzaGltbWVyIG5vdGUgd2hlbiBoYXJtb255IGlzIHdhcm0vaGlnaFxuICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgdm9pY2luZy5zaGltbWVyQ2hhbmNlKSB7XG4gICAgICBjb25zdCBkZWxheSA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjg7XG4gICAgICBjb25zdCBub3RlID0gU0hJTU1FUl9OT1RFU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBTSElNTUVSX05PVEVTLmxlbmd0aCldO1xuICAgICAgdGhpcy5wbGF5QmVsbE5vdGUobm90ZSwgbm93ICsgZGVsYXksIDAuMDYsIDIuMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5QmVsbE5vdGUoZnJlcTogbnVtYmVyLCBzdGFydFRpbWU6IG51bWJlciwgcGVha0dhaW46IG51bWJlciwgbGVuZ3RoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5wYWRHYWluIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0VGltZSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIHN0YXJ0VGltZSArIDAuMDQpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgbGVuZ3RoKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5wYWRHYWluKTtcbiAgICBvc2Muc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBvc2Muc3RvcChzdGFydFRpbWUgKyBsZW5ndGggKyAwLjA1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2socGl0Y2hNdWx0aXBsaWVyID0gMSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAgKiBwaXRjaE11bHRpcGxpZXIsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCAqIHBpdGNoTXVsdGlwbGllciwgbm93ICsgMC4wNjUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMTEpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVNsaWRlclRpY2sobm9ybWFsaXplZDAxOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9jaygpO1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0U2xpZGVyU2Z4VGltZSA8IDY1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2xpZGVyU2Z4VGltZSA9IG5vd01zO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3QgZnJlcSA9IDMwMCArIG5vcm1hbGl6ZWQwMSAqIDQ4MDtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA2LCBub3cgKyAwLjAwNik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA1NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA2NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMSwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSaXBwbGUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjIwLCBub3cgKyAwLjIyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIG5vdyArIDAuMDIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4yNCk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNik7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0R3VpZGVDb250ZW50LCBTY2VuYXJpb0lkLCBTY2VuYXJpb01ldGEsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBSZWNvcmQ8U2NlbmFyaW9JZCwgU2NlbmFyaW9NZXRhPiA9IHtcbiAgbXVybXVyYXRpb246IHtcbiAgICBpZDogJ211cm11cmF0aW9uJyxcbiAgICBuYW1lOiAnU3RhcmxpbmcgTXVybXVyYXRpb24nLFxuICAgIHNob3J0TmFtZTogJ0Zsb2NraW5nJyxcbiAgICB0YWdsaW5lOiAnSHVuZHJlZHMgb2YgYmlyZHMgc3dlZXAgdGhlIHNreSBpbiB1bmlzb24gd2l0aCB6ZXJvIGxlYWRlci4nLFxuICAgIG1ldHJpY0xhYmVsOiAnRmxvY2sgSGFybW9ueScsXG4gICAgaW50ZXJhY3Rpb25IaW50RGVza3RvcDogJ0NsaWNrICYgZHJhZyBhbnl3aGVyZSB0byBnZW50bHkgZ3VpZGUgdGhlIGZsb2NrJyxcbiAgICBpbnRlcmFjdGlvbkhpbnRUb3VjaDogJ0RyYWcgYW55d2hlcmUgb24gdGhlIHNreSB0byBnZW50bHkgZ3VpZGUgdGhlIGZsb2NrJyxcbiAgICBydWxlczogW1xuICAgICAge1xuICAgICAgICBrZXk6ICdhbGlnbm1lbnQnLFxuICAgICAgICBsYWJlbDogJ0FsaWdubWVudCcsXG4gICAgICAgIHNob3J0SGludDogJ01hdGNoIG5lYXJieSBuZWlnaGJvcnNcdTIwMTkgZmxpZ2h0IGRpcmVjdGlvbicsXG4gICAgICAgIG1pbjogMCxcbiAgICAgICAgbWF4OiAxMDAsXG4gICAgICAgIHN0ZXA6IDEsXG4gICAgICAgIGRlZmF1bHRWYWx1ZTogNjQsXG4gICAgICAgIHVuaXQ6ICclJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ2NvaGVzaW9uJyxcbiAgICAgICAgbGFiZWw6ICdDb2hlc2lvbicsXG4gICAgICAgIHNob3J0SGludDogJ1N0ZWVyIGdlbnRseSB0b3dhcmQgdGhlIGNlbnRlciBvZiBuZWFyYnkgYmlyZHMnLFxuICAgICAgICBtaW46IDAsXG4gICAgICAgIG1heDogMTAwLFxuICAgICAgICBzdGVwOiAxLFxuICAgICAgICBkZWZhdWx0VmFsdWU6IDU0LFxuICAgICAgICB1bml0OiAnJScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdzZXBhcmF0aW9uJyxcbiAgICAgICAgbGFiZWw6ICdTZXBhcmF0aW9uJyxcbiAgICAgICAgc2hvcnRIaW50OiAnS2VlcCBwZXJzb25hbCBzcGFjZSBzbyB3aW5ncyBuZXZlciBjb2xsaWRlJyxcbiAgICAgICAgbWluOiAwLFxuICAgICAgICBtYXg6IDEwMCxcbiAgICAgICAgc3RlcDogMSxcbiAgICAgICAgZGVmYXVsdFZhbHVlOiA1OCxcbiAgICAgICAgdW5pdDogJyUnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB0cmFmZmljOiB7XG4gICAgaWQ6ICd0cmFmZmljJyxcbiAgICBuYW1lOiAnSGlnaHdheSBUcmFmZmljJyxcbiAgICBzaG9ydE5hbWU6ICdUcmFmZmljJyxcbiAgICB0YWdsaW5lOiAnV2F0Y2ggcGhhbnRvbSB0cmFmZmljIGphbXMgYXBwZWFyXHUyMDE0YW5kIHZhbmlzaFx1MjAxNHdpdGggbm8gcmVkIGxpZ2h0cyEnLFxuICAgIG1ldHJpY0xhYmVsOiAnVHJhZmZpYyBGbG93JyxcbiAgICBpbnRlcmFjdGlvbkhpbnREZXNrdG9wOiAnQ2xpY2sgYW55IGNhciB0byB0YXAgaXRzIGJyYWtlcyBhbmQgc3BhcmsgYSB3YXZlJyxcbiAgICBpbnRlcmFjdGlvbkhpbnRUb3VjaDogJ1RhcCBhbnkgY2FyIHRvIHRhcCBpdHMgYnJha2VzIGFuZCBzcGFyayBhIHdhdmUnLFxuICAgIHJ1bGVzOiBbXG4gICAgICB7XG4gICAgICAgIGtleTogJ2ZvbGxvd2luZycsXG4gICAgICAgIGxhYmVsOiAnRm9sbG93aW5nIERpc3RhbmNlJyxcbiAgICAgICAgc2hvcnRIaW50OiAnU2FmZSBidWZmZXIgc3BhY2UgbGVmdCBiZWhpbmQgdGhlIGNhciBhaGVhZCcsXG4gICAgICAgIG1pbjogMCxcbiAgICAgICAgbWF4OiAxMDAsXG4gICAgICAgIHN0ZXA6IDEsXG4gICAgICAgIGRlZmF1bHRWYWx1ZTogMjYsXG4gICAgICAgIHVuaXQ6ICclJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ3JlYWN0aW9uJyxcbiAgICAgICAgbGFiZWw6ICdSZWFjdGlvbiBTcGVlZCcsXG4gICAgICAgIHNob3J0SGludDogJ0hvdyBmYXN0IGRyaXZlcnMgcmVzcG9uZCB0byBicmFraW5nIGFoZWFkJyxcbiAgICAgICAgbWluOiAwLFxuICAgICAgICBtYXg6IDEwMCxcbiAgICAgICAgc3RlcDogMSxcbiAgICAgICAgZGVmYXVsdFZhbHVlOiAzNCxcbiAgICAgICAgdW5pdDogJyUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnYWNjZWxlcmF0aW9uJyxcbiAgICAgICAgbGFiZWw6ICdBY2NlbGVyYXRpb24nLFxuICAgICAgICBzaG9ydEhpbnQ6ICdIb3cgc21vb3RobHkgZHJpdmVycyBzcGVlZCBiYWNrIHVwIGluIG9wZW4gcm9hZCcsXG4gICAgICAgIG1pbjogMCxcbiAgICAgICAgbWF4OiAxMDAsXG4gICAgICAgIHN0ZXA6IDEsXG4gICAgICAgIGRlZmF1bHRWYWx1ZTogNTUsXG4gICAgICAgIHVuaXQ6ICclJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgY2VsbHM6IHtcbiAgICBpZDogJ2NlbGxzJyxcbiAgICBuYW1lOiAnTGl2aW5nIENlbGxzJyxcbiAgICBzaG9ydE5hbWU6ICdDZWxscycsXG4gICAgdGFnbGluZTogJ1NpbXBsZSBncmlkIG5laWdoYm9ycyBjcmVhdGUgZ2xpZGVycywgcHVsc2VzLCBhbmQgc2VsZi1yZXBsaWNhdGluZyBsaWZlLicsXG4gICAgbWV0cmljTGFiZWw6ICdDZWxsIFZpdGFsaXR5JyxcbiAgICBpbnRlcmFjdGlvbkhpbnREZXNrdG9wOiAnQ2xpY2sgJiBkcmFnIG9uIHRoZSBncmlkIHRvIHBhaW50IGxpdmluZyBjZWxscycsXG4gICAgaW50ZXJhY3Rpb25IaW50VG91Y2g6ICdUYXAgJiBkcmFnIG9uIHRoZSBncmlkIHRvIHBhaW50IGxpdmluZyBjZWxscycsXG4gICAgcnVsZXM6IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAnYmlydGgnLFxuICAgICAgICBsYWJlbDogJ0JpcnRoIE5laWdoYm9ycycsXG4gICAgICAgIHNob3J0SGludDogJ0V4YWN0IG5laWdoYm9ycyBuZWVkZWQgZm9yIGFuIGVtcHR5IGNlbGwgdG8gd2FrZSB1cCcsXG4gICAgICAgIG1pbjogMSxcbiAgICAgICAgbWF4OiA2LFxuICAgICAgICBzdGVwOiAxLFxuICAgICAgICBkZWZhdWx0VmFsdWU6IDMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdtaW5TdXJ2aXZlJyxcbiAgICAgICAgbGFiZWw6ICdNaW4gU3Vydml2YWwnLFxuICAgICAgICBzaG9ydEhpbnQ6ICdGZXdlc3QgbmVpZ2hib3JzIG5lZWRlZCBzbyBhIGNlbGwgaXNuXHUyMDE5dCBsb25lbHknLFxuICAgICAgICBtaW46IDAsXG4gICAgICAgIG1heDogNSxcbiAgICAgICAgc3RlcDogMSxcbiAgICAgICAgZGVmYXVsdFZhbHVlOiAyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnbWF4U3Vydml2ZScsXG4gICAgICAgIGxhYmVsOiAnTWF4IFN1cnZpdmFsJyxcbiAgICAgICAgc2hvcnRIaW50OiAnTW9zdCBuZWlnaGJvcnMgYWxsb3dlZCBiZWZvcmUgb3ZlcmNyb3dkaW5nJyxcbiAgICAgICAgbWluOiAxLFxuICAgICAgICBtYXg6IDcsXG4gICAgICAgIHN0ZXA6IDEsXG4gICAgICAgIGRlZmF1bHRWYWx1ZTogMyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICBiYWRnZTogJ1dlbGNvbWUgXHUwMEI3IFN0ZXAgMSBvZiAzJyxcbiAgICB0aXRsZTogJ05vIENlbnRyYWwgQm9zcyBOZWVkZWQhJyxcbiAgICBib2R5OiAnTG9vayBhdCB0aGUgZ2xvd2luZyBmbG9jayBzd2VlcGluZyBhY3Jvc3MgdGhlIHNreS4gTm90IGEgc2luZ2xlIGJpcmQgaXMgdGhlIGxlYWRlciEgRWFjaCBvbmUgb25seSBmb2xsb3dzIHRocmVlIHRpbnkgbG9jYWwgcnVsZXMgdXNpbmcgdGhlIG5laWdoYm9ycyByaWdodCBiZXNpZGUgaXQuIFdoZW4gc2ltcGxlIHJ1bGVzIGNvbWJpbmUsIGJpZyBwYXR0ZXJucyBhcHBlYXJcdTIwMTRzY2llbnRpc3RzIGNhbGwgdGhpcyBFbWVyZ2VuY2UuJyxcbiAgICBhY3Rpb25IaW50OiAnV2F0Y2ggdGhlIHRyYWlscyBmbG93LCB0aGVuIGNvbnRpbnVlIHRvIHRyeSB0dW5pbmcgYSBydWxlIHlvdXJzZWxmLicsXG4gICAgY3RhTGFiZWw6ICdOZXh0OiBUdW5lIGEgUnVsZSBcdTIxOTInLFxuICB9LFxuICB7XG4gICAgaWQ6IDEsXG4gICAgYmFkZ2U6ICdIYW5kcy1PbiBcdTAwQjcgU3RlcCAyIG9mIDMnLFxuICAgIHRpdGxlOiAnVHJ5IFNsaWRpbmcgXCJBbGlnbm1lbnRcIicsXG4gICAgYm9keTogJ0FsaWdubWVudCB0ZWxscyBlYWNoIGJpcmQgaG93IHN0cm9uZ2x5IHRvIG1hdGNoIGl0cyBuZWlnaGJvcnNcdTIwMTkgZGlyZWN0aW9uLiBUcnkgZHJhZ2dpbmcgdGhlIEFsaWdubWVudCBzbGlkZXIgb24gdGhlIHJpZ2h0IHBhbmVsIHVwIHRvIDk1JSAob3IgZG93biB0byAxMCUpIGFuZCB3YXRjaCB0aGUgZW50aXJlIGZsb2NrIHRyYW5zZm9ybVx1MjAxNGFuZCBsaXN0ZW4gdG8gdGhlIGFtYmllbnQgY2hvcmRzIHNoaWZ0IScsXG4gICAgYWN0aW9uSGludDogJ0FkanVzdCB0aGUgQWxpZ25tZW50IHNsaWRlciBpbiB0aGUgY29udHJvbCBwYW5lbCwgb3IgY2xpY2sgTmV4dCB3aGVuZXZlciByZWFkeS4nLFxuICAgIGhpZ2hsaWdodEVsZW1lbnQ6ICdhbGlnbm1lbnQnLFxuICAgIGN0YUxhYmVsOiAnTmV4dDogTmVpZ2hib3IgV2ViIFx1MjE5MicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBiYWRnZTogJ0V4cGxvcmUgXHUwMEI3IFN0ZXAgMyBvZiAzJyxcbiAgICB0aXRsZTogJ1NlZSBXaG8gRm9sbG93cyBXaG9tJyxcbiAgICBib2R5OiAnVG9nZ2xlIFwiU2hvdyBOZWlnaGJvciBMaW5rc1wiIHRvIHJldmVhbCB0aGUgZ2xvd2luZyB3ZWIgb2YgbG9jYWwgY29ubmVjdGlvbnMgYmV0d2VlbiBhZ2VudHMuIFRoZXJlIGFyZSBubyB0aW1lcnMgb3Igc2NvcmVzIGhlcmVcdTIwMTRzd2l0Y2ggYmV0d2VlbiBGbG9ja2luZywgSGlnaHdheSBUcmFmZmljLCBhbmQgTGl2aW5nIENlbGxzIGFueXRpbWUgdG8gZXhwZXJpbWVudCBmcmVlbHkhJyxcbiAgICBhY3Rpb25IaW50OiAnVGlwOiBZb3UgY2FuIGNvbGxhcHNlIHRoZSBwYW5lbCBhbnl0aW1lIGZvciBhIGZ1bGwtc2NyZWVuIHZpZXcuJyxcbiAgICBoaWdobGlnaHRFbGVtZW50OiAnbGlua3MnLFxuICAgIGN0YUxhYmVsOiAnU3RhcnQgRXhwbG9yaW5nIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9HVUlERVM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRHdWlkZUNvbnRlbnQ+ID0ge1xuICBtdXJtdXJhdGlvbjoge1xuICAgIGlkOiAnbXVybXVyYXRpb24nLFxuICAgIGJhZGdlOiAnU3lzdGVtIDEgXHUwMEI3IEZsb2NraW5nICYgU3dhcm1zJyxcbiAgICB0aXRsZTogJ1N0YXJsaW5nIE11cm11cmF0aW9uJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1Rob3VzYW5kcyBvZiBzdGFybGluZ3MgY2FuIHR3aXN0IHRocm91Z2ggdGhlIHR3aWxpZ2h0IHNreSBsaWtlIGEgc2luZ2xlIGxpdmluZyByaWJib25cdTIwMTRldmVuIHRob3VnaCBldmVyeSBiaXJkIG9ubHkgcGF5cyBhdHRlbnRpb24gdG8gYSBoYW5kZnVsIG9mIGNsb3NlIG5laWdoYm9ycy4nLFxuICAgIGdsb3NzYXJ5OiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdFbWVyZ2VuY2UnLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdXaGVuIG1hbnkgc2ltcGxlIHBhcnRzIGZvbGxvdyBlYXN5IGxvY2FsIHJ1bGVzIGFuZCB0b2dldGhlciBjcmVhdGUgYSBzdXJwcmlzaW5nIGJpZy1waWN0dXJlIHBhdHRlcm4gbm8gc2luZ2xlIHBhcnQgcGxhbm5lZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0FsaWdubWVudCcsXG4gICAgICAgIGRlZmluaXRpb246ICdTdGVlcmluZyBpbiB0aGUgc2FtZSBkaXJlY3Rpb24gYXMgdGhlIG5laWdoYm9ycyBmbHlpbmcgcmlnaHQgbmV4dCB0byB5b3UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdDb2hlc2lvbiAmIFNlcGFyYXRpb24nLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdDb2hlc2lvbiBwdWxscyBiaXJkcyBnZW50bHkgdG93YXJkIHRoZSBncm91cCBjZW50ZXI7IFNlcGFyYXRpb24ga2VlcHMgYSB0aW55IGJ1YmJsZSBvZiBwZXJzb25hbCBzcGFjZSBzbyB0aGV5IG5ldmVyIGJ1bXAuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0cnlUaGlzOiBbXG4gICAgICAnRHJvcCBBbGlnbm1lbnQgdG8gMCUgdG8gc2VlIGEgYnV6emluZyBzd2FybSwgdGhlbiBzbG93bHkgc2xpZGUgaXQgdXAgdG8gOTAlIGFuZCB3YXRjaCBmbG93aW5nIHJpdmVycyBhcHBlYXIuJyxcbiAgICAgICdMb3dlciBTZXBhcmF0aW9uIHRvIDEwJSB0byB3YXRjaCB0aWdodCBzd2lybGluZyBrbm90cyBmb3JtLCB0aGVuIHJhaXNlIGl0IGJhY2sgdG8gc3ByZWFkIHRoZSBmbG9jayB3aWRlLicsXG4gICAgXSxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQ29tcHV0ZXIgc2NpZW50aXN0cyB1c2UgdGhlc2UgZXhhY3QgMyBydWxlcyAoXCJCb2lkc1wiKSB0byBhbmltYXRlIG1vdmllIGNyb3dkcywgY29vcmRpbmF0ZSBzZWFyY2gtYW5kLXJlc2N1ZSBkcm9uZSBzd2FybXMsIGFuZCB1bmRlcnN0YW5kIGhvdyBzY2hvb2xzIG9mIGZpc2ggZG9kZ2UgcHJlZGF0b3JzIHRvZ2V0aGVyLicsXG4gIH0sXG4gIHRyYWZmaWM6IHtcbiAgICBpZDogJ3RyYWZmaWMnLFxuICAgIGJhZGdlOiAnU3lzdGVtIDIgXHUwMEI3IFdhdmVzICYgRmVlZGJhY2snLFxuICAgIHRpdGxlOiAnSGlnaHdheSBUcmFmZmljICYgUGhhbnRvbSBKYW1zJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0V2ZXIgYmVlbiBzdHVjayBpbiBzdG9wLWFuZC1nbyBoaWdod2F5IHRyYWZmaWMgb25seSB0byBmaW5kIHplcm8gYWNjaWRlbnRzIG9yIHJvYWR3b3JrIGFoZWFkPyBUaGF0IGlzIGEgUGhhbnRvbSBUcmFmZmljIEphbVx1MjAxNGEgYmFja3dhcmQtbW92aW5nIHdhdmUgY3JlYXRlZCBwdXJlbHkgYnkgdGlueSBmb2xsb3dpbmctZGlzdGFuY2UgaGFiaXRzLicsXG4gICAgZ2xvc3Nhcnk6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1BoYW50b20gSmFtJyxcbiAgICAgICAgZGVmaW5pdGlvbjpcbiAgICAgICAgICAnQSB0cmFmZmljIGphbSB3aXRoIG5vIG9ic3RhY2xlIG9yIGNyYXNoISBPbmUgZHJpdmVyIHRhcHBpbmcgdGhlaXIgYnJha2VzIG1ha2VzIHRoZSBuZXh0IGRyaXZlciBicmFrZSBoYXJkZXIsIGNyZWF0aW5nIGEgcmlwcGxlIHRoYXQgdHJhdmVscyBiYWNrd2FyZCBhcm91bmQgdGhlIHJvYWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdGb2xsb3dpbmcgRGlzdGFuY2UnLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdUaGUgc2FmZXR5IGN1c2hpb24gYmV0d2VlbiB5b3VyIGJ1bXBlciBhbmQgdGhlIGNhciBhaGVhZC4gQmlnZ2VyIGN1c2hpb25zIGFic29yYiB0aW55IHNsb3dkb3ducyBiZWZvcmUgdGhleSBzbm93YmFsbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1JlYWN0aW9uIFNwZWVkJyxcbiAgICAgICAgZGVmaW5pdGlvbjpcbiAgICAgICAgICAnSG93IHF1aWNrbHkgYSBkcml2ZXIgbm90aWNlcyB0aGUgY2FyIGFoZWFkIHNsb3dpbmcgZG93biBvciBzcGVlZGluZyB1cC4gU2xvdyByZWFjdGlvbnMgYW1wbGlmeSB0aW55IHdvYmJsZXMgaW50byBmdWxsIHN0b3BzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdHJ5VGhpczogW1xuICAgICAgJ1dhdGNoIHRoZSBnbG93aW5nIHJlZCBicmFraW5nIHdhdmUgY3JlZXAgYmFja3dhcmQgYXJvdW5kIHRoZSByaW5nLCB0aGVuIHJhaXNlIEZvbGxvd2luZyBEaXN0YW5jZSBhYm92ZSA2NSUgYW5kIFJlYWN0aW9uIFNwZWVkIGFib3ZlIDY1JSB0byBkaXNzb2x2ZSB0aGUgamFtIScsXG4gICAgICAnQ2xpY2sgb3IgdGFwIGFueSBncmVlbiBtb3ZpbmcgY2FyIHRvIHRhcCBpdHMgYnJha2VzXHUyMDE0c2VlIGlmIHlvdXIgY3VycmVudCBydWxlcyBhYnNvcmIgdGhlIHdvYmJsZSBvciB0cmlnZ2VyIGEgbmV3IGphbS4nLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1RyYWZmaWMgZW5naW5lZXJzIGFuZCBzZWxmLWRyaXZpbmcgY2FyIHRlYW1zIGRlc2lnbiBBZGFwdGl2ZSBDcnVpc2UgQ29udHJvbCB0byBrZWVwIHN0ZWFkeSBmb2xsb3dpbmcgY3VzaGlvbnMuIEV2ZW4ganVzdCA1JSBvZiBjYXJzIG9uIGEgaGlnaHdheSBzbW9vdGhpbmcgdGhlaXIgc3BhY2luZyBjYW4gZXJhc2UgcGhhbnRvbSBqYW1zIGZvciBldmVyeW9uZSEnLFxuICB9LFxuICBjZWxsczoge1xuICAgIGlkOiAnY2VsbHMnLFxuICAgIGJhZGdlOiAnU3lzdGVtIDMgXHUwMEI3IEdyaWQgQXV0b21hdGEnLFxuICAgIHRpdGxlOiAnTGl2aW5nIENlbGxzIChDZWxsdWxhciBBdXRvbWF0YSknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlcnkgc3F1YXJlIG9uIHRoaXMgZ3JpZCBvbmx5IGNoZWNrcyBpdHMgOCB0b3VjaGluZyBuZWlnaGJvcnMgdG8gZGVjaWRlIHdoZXRoZXIgdG8gYmUgYm9ybiwgc3RheSBhbGl2ZSwgb3IgcmVzdC4gWWV0IGZyb20gdGhvc2UgdGlueSBydWxlcyBlbWVyZ2UgdHJhdmVsaW5nIFwiZ2xpZGVycyxcIiBiZWF0aW5nIHB1bHNlcywgYW5kIHNlbGYtcmVwbGljYXRpbmcgY29sb25pZXMuJyxcbiAgICBnbG9zc2FyeTogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnQ2VsbHVsYXIgQXV0b21hdG9uJyxcbiAgICAgICAgZGVmaW5pdGlvbjpcbiAgICAgICAgICAnQSBncmlkIG9mIHRpbnkgY2VsbHMgdGhhdCBhbGwgdXBkYXRlIHRvZ2V0aGVyIGluIHN0ZXBzIHVzaW5nIHNpbXBsZSBuZWlnaGJvci1jb3VudGluZyBydWxlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0JpcnRoIFJ1bGUnLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdIb3cgbWFueSBsaXZpbmcgbmVpZ2hib3JzIGFuIGVtcHR5IHNxdWFyZSBuZWVkcyB0byBzcHJpbmcgdG8gbGlmZSBvbiB0aGUgbmV4dCB0aWNrIChjbGFzc2ljIExpZmUgdXNlcyBleGFjdGx5IDMpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXJtOiAnU3Vydml2YWwgUmFuZ2UnLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdUb28gZmV3IG5laWdoYm9ycyBhbmQgYSBjZWxsIGZhZGVzIGZyb20gbG9uZWxpbmVzczsgdG9vIG1hbnkgYW5kIGl0IGZhZGVzIGZyb20gb3ZlcmNyb3dkaW5nLiBKdXN0IHJpZ2h0ICgyXHUyMDEzMykga2VlcHMgaXQgYWxpdmUhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0cnlUaGlzOiBbXG4gICAgICAnQ2xpY2sgXCJHbGlkZXIgRmxlZXRcIiBvciBwYWludCB5b3VyIG93biBzaGFwZXMgb24gdGhlIGdyaWQgd2l0aCB5b3VyIG1vdXNlIG9yIGZpbmdlci4nLFxuICAgICAgJ1RyeSBzZXR0aW5nIEJpcnRoIE5laWdoYm9ycyB0byAyIGZvciBleHBsb3NpdmUgY3J5c3RhbC1saWtlIGdyb3d0aCwgdGhlbiByZXNldCBiYWNrIHRvIDMgLyAyXHUyMDEzMyBmb3IgYmFsYW5jZWQgbGl2aW5nIHBhdHRlcm5zLicsXG4gICAgXSxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnTWF0aGVtYXRpY2lhbnMsIGJpb2xvZ2lzdHMsIGFuZCBwaHlzaWNpc3RzIHVzZSBjZWxsdWxhciBhdXRvbWF0YSB0byBtb2RlbCBob3cgc25vd2ZsYWtlcyBncm93IHNpeC1zaWRlZCBjcnlzdGFscywgaG93IGxlb3BhcmQgc3BvdHMgZm9ybSBvbiBza2luLCBob3cgZm9yZXN0IGZpcmVzIHNwcmVhZCwgYW5kIGhvdyB0aW55IGxvZ2ljIGdhdGVzIGNvbXB1dGUuJyxcbiAgfSxcbiAgbGlua3M6IHtcbiAgICBpZDogJ2xpbmtzJyxcbiAgICBiYWRnZTogJ1Zpc3VhbGl6ZXIgXHUwMEI3IExvY2FsIFJ1bGVzJyxcbiAgICB0aXRsZTogJ05laWdoYm9yIENvbm5lY3Rpb24gTGluZXMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRW1lcmdlbmNlIGNhbiBmZWVsIGxpa2UgbWFnaWMgdW50aWwgeW91IHNlZSB0aGUgaW52aXNpYmxlIHRocmVhZHMhIFRoZXNlIGdsb3dpbmcgbGluZXMgcmV2ZWFsIHRoZSBleGFjdCBsb2NhbCBuZWlnaGJvcnMgZWFjaCBhZ2VudCBpcyBzZW5zaW5nIHJpZ2h0IG5vdy4nLFxuICAgIGdsb3NzYXJ5OiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdMb2NhbCBOZWlnaGJvcmhvb2QnLFxuICAgICAgICBkZWZpbml0aW9uOlxuICAgICAgICAgICdFYWNoIGFnZW50IG9ubHkgc2VlcyBhIHNob3J0IGRpc3RhbmNlIGFyb3VuZCBpdHNlbGZcdTIwMTRpdCBoYXMgbm8gbWFwIG9mIHRoZSB3aG9sZSB3b3JsZCwgeWV0IGluZm9ybWF0aW9uIHJpcHBsZXMgYWNyb3NzIHRoZSBlbnRpcmUgbmV0d29yayB0aHJvdWdoIHRoZXNlIGxpbmtzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdHJ5VGhpczogW1xuICAgICAgJ1dhdGNoIGhvdyBhIHR1cm4gb3IgYnJha2UtdGFwIHRyYXZlbHMgbGluayBieSBsaW5rIGxpa2UgYSBnYW1lIG9mIHRlbGVwaG9uZSBhY3Jvc3MgdGhlIHNjcmVlbi4nLFxuICAgIF0sXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1lvdXIgb3duIGJyYWluIHdvcmtzIHRoaXMgd2F5OiBiaWxsaW9ucyBvZiBuZXVyb25zIG9ubHkgdGFsayB0byB0aGVpciBkaXJlY3QgbmVpZ2hib3JzIGFjcm9zcyBzeW5hcHNlcywgeWV0IHRvZ2V0aGVyIHRoZXkgY3JlYXRlIHRob3VnaHRzLCBtZW1vcmllcywgYW5kIG11c2ljIScsXG4gIH0sXG59O1xuIiwgImltcG9ydCB0eXBlIHsgU2ltdWxhdGlvbiwgU2ltdWxhdGlvblN0ZXBDb250ZXh0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBDRUxMX1BYID0gMTg7XG5jb25zdCBTVEVQX0lOVEVSVkFMID0gMC4xMjU7IC8vIH44IGdlbmVyYXRpb25zIHBlciBzZWNvbmQgZm9yIGNyaXNwIHJlYWRhYmlsaXR5XG5cbmV4cG9ydCBjbGFzcyBDZWxsc1NpbSBpbXBsZW1lbnRzIFNpbXVsYXRpb24ge1xuICBwdWJsaWMgcmVhZG9ubHkgaWQgPSAnY2VsbHMnIGFzIGNvbnN0O1xuXG4gIHByaXZhdGUgY29scyA9IDQ4O1xuICBwcml2YXRlIHJvd3MgPSAzMDtcbiAgcHJpdmF0ZSBvZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBvZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBhbGl2ZSA9IG5ldyBVaW50OEFycmF5KDEpO1xuICBwcml2YXRlIG5leHRBbGl2ZSA9IG5ldyBVaW50OEFycmF5KDEpO1xuICBwcml2YXRlIGFnZSA9IG5ldyBVaW50OEFycmF5KDEpO1xuICBwcml2YXRlIGdob3N0ID0gbmV3IEZsb2F0MzJBcnJheSgxKTtcbiAgcHJpdmF0ZSB0aWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIGhhcm1vbnkgPSAwLjU1O1xuICBwcml2YXRlIGxpdmVDb3VudCA9IDA7XG4gIHByaXZhdGUgc3RlcFJ1bm5pbmcgPSB0cnVlO1xuICBwcml2YXRlIGxhc3RQYWludGVkQ2VsbCA9IC0xO1xuXG4gIHB1YmxpYyBpbml0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb25maWd1cmVHcmlkKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc2VlZFByZXNldCgnZ2xpZGVycycpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG9sZENvbHMgPSB0aGlzLmNvbHM7XG4gICAgY29uc3Qgb2xkUm93cyA9IHRoaXMucm93cztcbiAgICBjb25zdCBvbGRBbGl2ZSA9IHRoaXMuYWxpdmU7XG4gICAgY29uc3Qgb2xkQWdlID0gdGhpcy5hZ2U7XG5cbiAgICB0aGlzLmNvbmZpZ3VyZUdyaWQod2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyBQcmVzZXJ2ZSBjZW50ZXIgcmVnaW9uIGFjcm9zcyByZXNpemVzXG4gICAgY29uc3QgY29weUNvbHMgPSBNYXRoLm1pbihvbGRDb2xzLCB0aGlzLmNvbHMpO1xuICAgIGNvbnN0IGNvcHlSb3dzID0gTWF0aC5taW4ob2xkUm93cywgdGhpcy5yb3dzKTtcbiAgICBjb25zdCBzcmNTdGFydFggPSBNYXRoLmZsb29yKChvbGRDb2xzIC0gY29weUNvbHMpIC8gMik7XG4gICAgY29uc3Qgc3JjU3RhcnRZID0gTWF0aC5mbG9vcigob2xkUm93cyAtIGNvcHlSb3dzKSAvIDIpO1xuICAgIGNvbnN0IGRzdFN0YXJ0WCA9IE1hdGguZmxvb3IoKHRoaXMuY29scyAtIGNvcHlDb2xzKSAvIDIpO1xuICAgIGNvbnN0IGRzdFN0YXJ0WSA9IE1hdGguZmxvb3IoKHRoaXMucm93cyAtIGNvcHlSb3dzKSAvIDIpO1xuXG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBjb3B5Um93czsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IGNvcHlDb2xzOyB4KyspIHtcbiAgICAgICAgY29uc3Qgc0lkeCA9IChzcmNTdGFydFkgKyB5KSAqIG9sZENvbHMgKyAoc3JjU3RhcnRYICsgeCk7XG4gICAgICAgIGNvbnN0IGRJZHggPSAoZHN0U3RhcnRZICsgeSkgKiB0aGlzLmNvbHMgKyAoZHN0U3RhcnRYICsgeCk7XG4gICAgICAgIHRoaXMuYWxpdmVbZElkeF0gPSBvbGRBbGl2ZVtzSWR4XSA/PyAwO1xuICAgICAgICB0aGlzLmFnZVtkSWR4XSA9IG9sZEFnZVtzSWR4XSA/PyAwO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlY291bnRMaXZlKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbmZpZ3VyZUdyaWQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlVyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIGNvbnN0IHNhZmVIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQpO1xuICAgIHRoaXMuY29scyA9IE1hdGgubWF4KDE2LCBNYXRoLmZsb29yKChzYWZlVyAtIDI0KSAvIENFTExfUFgpKTtcbiAgICB0aGlzLnJvd3MgPSBNYXRoLm1heCgxMiwgTWF0aC5mbG9vcigoc2FmZUggLSAyNCkgLyBDRUxMX1BYKSk7XG4gICAgdGhpcy5vZmZzZXRYID0gTWF0aC5mbG9vcigoc2FmZVcgLSB0aGlzLmNvbHMgKiBDRUxMX1BYKSAqIDAuNSk7XG4gICAgdGhpcy5vZmZzZXRZID0gTWF0aC5mbG9vcigoc2FmZUggLSB0aGlzLnJvd3MgKiBDRUxMX1BYKSAqIDAuNSk7XG5cbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuY29scyAqIHRoaXMucm93cztcbiAgICB0aGlzLmFsaXZlID0gbmV3IFVpbnQ4QXJyYXkodG90YWwpO1xuICAgIHRoaXMubmV4dEFsaXZlID0gbmV3IFVpbnQ4QXJyYXkodG90YWwpO1xuICAgIHRoaXMuYWdlID0gbmV3IFVpbnQ4QXJyYXkodG90YWwpO1xuICAgIHRoaXMuZ2hvc3QgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChwcmVzZXQgPSAnZ2xpZGVycycpOiB2b2lkIHtcbiAgICB0aGlzLnNlZWRQcmVzZXQocHJlc2V0KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQWN0aW9uKGFjdGlvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKGFjdGlvbiA9PT0gJ2dsaWRlcnMnIHx8IGFjdGlvbiA9PT0gJ3B1bHNhcicgfHwgYWN0aW9uID09PSAncmFuZG9tJyB8fCBhY3Rpb24gPT09ICdjbGVhcicpIHtcbiAgICAgIHRoaXMuc2VlZFByZXNldChhY3Rpb24pO1xuICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAndG9nZ2xlU3RlcCcpIHtcbiAgICAgIHRoaXMuc3RlcFJ1bm5pbmcgPSAhdGhpcy5zdGVwUnVubmluZztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldENlbGwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHZhbCA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9ICgoeCAlIHRoaXMuY29scykgKyB0aGlzLmNvbHMpICUgdGhpcy5jb2xzO1xuICAgIGNvbnN0IGN5ID0gKCh5ICUgdGhpcy5yb3dzKSArIHRoaXMucm93cykgJSB0aGlzLnJvd3M7XG4gICAgY29uc3QgaWR4ID0gY3kgKiB0aGlzLmNvbHMgKyBjeDtcbiAgICB0aGlzLmFsaXZlW2lkeF0gPSB2YWw7XG4gICAgdGhpcy5hZ2VbaWR4XSA9IHZhbCA/IDEgOiAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFtcChvcmlnaW5YOiBudW1iZXIsIG9yaWdpblk6IG51bWJlciwgY29vcmRzOiBbbnVtYmVyLCBudW1iZXJdW10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IFtkeCwgZHldIG9mIGNvb3Jkcykge1xuICAgICAgdGhpcy5zZXRDZWxsKG9yaWdpblggKyBkeCwgb3JpZ2luWSArIGR5LCAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlZWRQcmVzZXQocHJlc2V0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmFsaXZlLmZpbGwoMCk7XG4gICAgdGhpcy5hZ2UuZmlsbCgwKTtcbiAgICB0aGlzLmdob3N0LmZpbGwoMCk7XG4gICAgdGhpcy50aWNrQWNjdW0gPSAwO1xuXG4gICAgY29uc3QgbWlkWCA9IE1hdGguZmxvb3IodGhpcy5jb2xzICogMC40Mik7XG4gICAgY29uc3QgbWlkWSA9IE1hdGguZmxvb3IodGhpcy5yb3dzICogMC41KTtcblxuICAgIGlmIChwcmVzZXQgPT09ICdjbGVhcicpIHtcbiAgICAgIHRoaXMucmVjb3VudExpdmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocHJlc2V0ID09PSAncmFuZG9tJykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmFsaXZlLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4yMikge1xuICAgICAgICAgIHRoaXMuYWxpdmVbaV0gPSAxO1xuICAgICAgICAgIHRoaXMuYWdlW2ldID0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5yZWNvdW50TGl2ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChwcmVzZXQgPT09ICdwdWxzYXInKSB7XG4gICAgICAvLyBDbGFzc2ljIHBlcmlvZC0zIFB1bHNhciBvc2NpbGxhdG9yXG4gICAgICBjb25zdCBxdWFkOiBbbnVtYmVyLCBudW1iZXJdW10gPSBbXG4gICAgICAgIFsyLCAxXSwgWzMsIDFdLCBbNCwgMV0sXG4gICAgICAgIFsxLCAyXSwgWzEsIDNdLCBbMSwgNF0sXG4gICAgICAgIFs2LCAyXSwgWzYsIDNdLCBbNiwgNF0sXG4gICAgICAgIFsyLCA2XSwgWzMsIDZdLCBbNCwgNl0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBxdWFkKSB7XG4gICAgICAgIHRoaXMuc2V0Q2VsbChtaWRYICsgZHgsIG1pZFkgKyBkeSk7XG4gICAgICAgIHRoaXMuc2V0Q2VsbChtaWRYIC0gZHgsIG1pZFkgKyBkeSk7XG4gICAgICAgIHRoaXMuc2V0Q2VsbChtaWRYICsgZHgsIG1pZFkgLSBkeSk7XG4gICAgICAgIHRoaXMuc2V0Q2VsbChtaWRYIC0gZHgsIG1pZFkgLSBkeSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlY291bnRMaXZlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGVmYXVsdDogXCJnbGlkZXJzXCIgXHUyMDE0IEdsaWRlciBmbGVldCArIGNlbnRyYWwgUi1wZW50b21pbm8vYmVhY29uIG1peFxuICAgIGNvbnN0IGdsaWRlcjogW251bWJlciwgbnVtYmVyXVtdID0gW1xuICAgICAgWzEsIDBdLFxuICAgICAgWzIsIDFdLFxuICAgICAgWzAsIDJdLCBbMSwgMl0sIFsyLCAyXSxcbiAgICBdO1xuICAgIHRoaXMuc3RhbXAobWlkWCAtIDEwLCBtaWRZIC0gNiwgZ2xpZGVyKTtcbiAgICB0aGlzLnN0YW1wKG1pZFggLSAyLCBtaWRZIC0gOSwgZ2xpZGVyKTtcbiAgICB0aGlzLnN0YW1wKG1pZFggLSAxMiwgbWlkWSArIDIsIGdsaWRlcik7XG5cbiAgICAvLyBMaWdodHdlaWdodCBzcGFjZXNoaXBcbiAgICBjb25zdCBsd3NzOiBbbnVtYmVyLCBudW1iZXJdW10gPSBbXG4gICAgICBbMSwgMF0sIFs0LCAwXSxcbiAgICAgIFswLCAxXSxcbiAgICAgIFswLCAyXSwgWzQsIDJdLFxuICAgICAgWzAsIDNdLCBbMSwgM10sIFsyLCAzXSwgWzMsIDNdLFxuICAgIF07XG4gICAgdGhpcy5zdGFtcChtaWRYICsgNCwgbWlkWSAtIDIsIGx3c3MpO1xuXG4gICAgLy8gQmxpbmtlciAvIFRvYWQgb3NjaWxsYXRvcnMgZm9yIGltbWVkaWF0ZSB2aXN1YWwgcmh5dGhtXG4gICAgdGhpcy5zdGFtcChtaWRYICsgMiwgbWlkWSArIDUsIFtbMSwgMF0sIFsyLCAwXSwgWzMsIDBdLCBbMCwgMV0sIFsxLCAxXSwgWzIsIDFdXSk7XG5cbiAgICB0aGlzLnJlY291bnRMaXZlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY291bnRMaXZlKCk6IHZvaWQge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmFsaXZlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5hbGl2ZVtpXSkgY291bnQrKztcbiAgICB9XG4gICAgdGhpcy5saXZlQ291bnQgPSBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGN0eDogU2ltdWxhdGlvblN0ZXBDb250ZXh0KTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihjdHguZHQsIDAuMDUpO1xuXG4gICAgLy8gUGFpbnQgbGl2aW5nIGNlbGxzIG9uIHBvaW50ZXIgZG93bi9kcmFnXG4gICAgaWYgKGN0eC5wb2ludGVyLmRvd24pIHtcbiAgICAgIGNvbnN0IGd4ID0gTWF0aC5mbG9vcigoY3R4LnBvaW50ZXIueCAtIHRoaXMub2Zmc2V0WCkgLyBDRUxMX1BYKTtcbiAgICAgIGNvbnN0IGd5ID0gTWF0aC5mbG9vcigoY3R4LnBvaW50ZXIueSAtIHRoaXMub2Zmc2V0WSkgLyBDRUxMX1BYKTtcbiAgICAgIGlmIChneCA+PSAwICYmIGd4IDwgdGhpcy5jb2xzICYmIGd5ID49IDAgJiYgZ3kgPCB0aGlzLnJvd3MpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gZ3kgKiB0aGlzLmNvbHMgKyBneDtcbiAgICAgICAgaWYgKGlkeCAhPT0gdGhpcy5sYXN0UGFpbnRlZENlbGwpIHtcbiAgICAgICAgICB0aGlzLmFsaXZlW2lkeF0gPSAxO1xuICAgICAgICAgIHRoaXMuYWdlW2lkeF0gPSAxO1xuICAgICAgICAgIHRoaXMuZ2hvc3RbaWR4XSA9IDE7XG4gICAgICAgICAgdGhpcy5sYXN0UGFpbnRlZENlbGwgPSBpZHg7XG4gICAgICAgICAgdGhpcy5yZWNvdW50TGl2ZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFzdFBhaW50ZWRDZWxsID0gLTE7XG4gICAgfVxuXG4gICAgLy8gRmFkZSBnaG9zdCB0cmFpbHMgc21vb3RobHkgZXZlcnkgZnJhbWVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZ2hvc3QubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLmdob3N0W2ldID4gMCkge1xuICAgICAgICB0aGlzLmdob3N0W2ldID0gTWF0aC5tYXgoMCwgdGhpcy5naG9zdFtpXSAtIGR0ICogMS40NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnN0ZXBSdW5uaW5nKSByZXR1cm47XG5cbiAgICB0aGlzLnRpY2tBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy50aWNrQWNjdW0gPCBTVEVQX0lOVEVSVkFMKSByZXR1cm47XG4gICAgdGhpcy50aWNrQWNjdW0gLT0gU1RFUF9JTlRFUlZBTDtcblxuICAgIGNvbnN0IGJpcnRoUmVxID0gTWF0aC5yb3VuZChjdHgucnVsZXMuYmlydGggPz8gMyk7XG4gICAgY29uc3QgbWluU3Vydml2ZSA9IE1hdGgucm91bmQoY3R4LnJ1bGVzLm1pblN1cnZpdmUgPz8gMik7XG4gICAgY29uc3QgbWF4U3Vydml2ZSA9IE1hdGgubWF4KG1pblN1cnZpdmUsIE1hdGgucm91bmQoY3R4LnJ1bGVzLm1heFN1cnZpdmUgPz8gMykpO1xuXG4gICAgY29uc3QgY29scyA9IHRoaXMuY29scztcbiAgICBjb25zdCByb3dzID0gdGhpcy5yb3dzO1xuICAgIGxldCBib3JuQ291bnQgPSAwO1xuICAgIGxldCBzdXJ2aXZlZENvdW50ID0gMDtcblxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgcm93czsgeSsrKSB7XG4gICAgICBjb25zdCB5bTEgPSAoeSAtIDEgKyByb3dzKSAlIHJvd3M7XG4gICAgICBjb25zdCB5cDEgPSAoeSArIDEpICUgcm93cztcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgY29sczsgeCsrKSB7XG4gICAgICAgIGNvbnN0IHhtMSA9ICh4IC0gMSArIGNvbHMpICUgY29scztcbiAgICAgICAgY29uc3QgeHAxID0gKHggKyAxKSAlIGNvbHM7XG5cbiAgICAgICAgY29uc3QgbmVpZ2hib3JzID1cbiAgICAgICAgICB0aGlzLmFsaXZlW3ltMSAqIGNvbHMgKyB4bTFdICtcbiAgICAgICAgICB0aGlzLmFsaXZlW3ltMSAqIGNvbHMgKyB4XSArXG4gICAgICAgICAgdGhpcy5hbGl2ZVt5bTEgKiBjb2xzICsgeHAxXSArXG4gICAgICAgICAgdGhpcy5hbGl2ZVt5ICogY29scyArIHhtMV0gK1xuICAgICAgICAgIHRoaXMuYWxpdmVbeSAqIGNvbHMgKyB4cDFdICtcbiAgICAgICAgICB0aGlzLmFsaXZlW3lwMSAqIGNvbHMgKyB4bTFdICtcbiAgICAgICAgICB0aGlzLmFsaXZlW3lwMSAqIGNvbHMgKyB4XSArXG4gICAgICAgICAgdGhpcy5hbGl2ZVt5cDEgKiBjb2xzICsgeHAxXTtcblxuICAgICAgICBjb25zdCBpZHggPSB5ICogY29scyArIHg7XG4gICAgICAgIGNvbnN0IGlzQWxpdmUgPSB0aGlzLmFsaXZlW2lkeF0gPT09IDE7XG5cbiAgICAgICAgaWYgKGlzQWxpdmUpIHtcbiAgICAgICAgICBpZiAobmVpZ2hib3JzID49IG1pblN1cnZpdmUgJiYgbmVpZ2hib3JzIDw9IG1heFN1cnZpdmUpIHtcbiAgICAgICAgICAgIHRoaXMubmV4dEFsaXZlW2lkeF0gPSAxO1xuICAgICAgICAgICAgdGhpcy5hZ2VbaWR4XSA9IE1hdGgubWluKDI1NSwgdGhpcy5hZ2VbaWR4XSArIDEpO1xuICAgICAgICAgICAgc3Vydml2ZWRDb3VudCsrO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLm5leHRBbGl2ZVtpZHhdID0gMDtcbiAgICAgICAgICAgIHRoaXMuYWdlW2lkeF0gPSAwO1xuICAgICAgICAgICAgdGhpcy5naG9zdFtpZHhdID0gMC44NTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAobmVpZ2hib3JzID09PSBiaXJ0aFJlcSkge1xuICAgICAgICAgIHRoaXMubmV4dEFsaXZlW2lkeF0gPSAxO1xuICAgICAgICAgIHRoaXMuYWdlW2lkeF0gPSAxO1xuICAgICAgICAgIGJvcm5Db3VudCsrO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubmV4dEFsaXZlW2lkeF0gPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3dhcCBidWZmZXJzXG4gICAgY29uc3QgdGVtcCA9IHRoaXMuYWxpdmU7XG4gICAgdGhpcy5hbGl2ZSA9IHRoaXMubmV4dEFsaXZlO1xuICAgIHRoaXMubmV4dEFsaXZlID0gdGVtcDtcbiAgICB0aGlzLmxpdmVDb3VudCA9IGJvcm5Db3VudCArIHN1cnZpdmVkQ291bnQ7XG5cbiAgICAvLyBWaXRhbGl0eSAvIGhhcm1vbnkgcGVha3Mgd2hlbiB0aGVyZSdzIGEgbGl2ZWx5IGJhbGFuY2VkIGNvbG9ueSAobmVpdGhlciBlbXB0eSBub3IgZnJvemVuIHNvbGlkKVxuICAgIGNvbnN0IGRlbnNpdHkgPSB0aGlzLmxpdmVDb3VudCAvIE1hdGgubWF4KDEsIHRoaXMuYWxpdmUubGVuZ3RoKTtcbiAgICBjb25zdCBhY3Rpdml0eSA9IGJvcm5Db3VudCAvIE1hdGgubWF4KDEsIHRoaXMubGl2ZUNvdW50KTtcbiAgICBjb25zdCB0YXJnZXRIYXJtb255ID1cbiAgICAgIHRoaXMubGl2ZUNvdW50ID09PSAwXG4gICAgICAgID8gMC4xXG4gICAgICAgIDogTWF0aC5taW4oMSwgMC4yNSArIE1hdGgubWluKDAuNDUsIGRlbnNpdHkgKiAzLjgpICsgTWF0aC5taW4oMC4zNSwgYWN0aXZpdHkgKiAxLjQpKTtcbiAgICB0aGlzLmhhcm1vbnkgKz0gKHRhcmdldEhhcm1vbnkgLSB0aGlzLmhhcm1vbnkpICogMC4yNTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgY2FudmFzQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgX3dpZHRoOiBudW1iZXIsXG4gICAgX2hlaWdodDogbnVtYmVyLFxuICAgIHNob3dMaW5rczogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29scyA9IHRoaXMuY29scztcbiAgICBjb25zdCByb3dzID0gdGhpcy5yb3dzO1xuICAgIGNvbnN0IG94ID0gdGhpcy5vZmZzZXRYO1xuICAgIGNvbnN0IG95ID0gdGhpcy5vZmZzZXRZO1xuXG4gICAgY2FudmFzQ3R4LnNhdmUoKTtcblxuICAgIC8vIFN1YnRsZSBnZW9tZXRyaWMgbGF0dGljZSBncmlkXG4gICAgY2FudmFzQ3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4wNjUpJztcbiAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMTtcbiAgICBjYW52YXNDdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gY29sczsgeCsrKSB7XG4gICAgICBjb25zdCBweCA9IG94ICsgeCAqIENFTExfUFg7XG4gICAgICBjYW52YXNDdHgubW92ZVRvKHB4LCBveSk7XG4gICAgICBjYW52YXNDdHgubGluZVRvKHB4LCBveSArIHJvd3MgKiBDRUxMX1BYKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gcm93czsgeSsrKSB7XG4gICAgICBjb25zdCBweSA9IG95ICsgeSAqIENFTExfUFg7XG4gICAgICBjYW52YXNDdHgubW92ZVRvKG94LCBweSk7XG4gICAgICBjYW52YXNDdHgubGluZVRvKG94ICsgY29scyAqIENFTExfUFgsIHB5KTtcbiAgICB9XG4gICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gR2hvc3QgdHJhaWxzIG9mIHJlY2VudGx5IGRlcGFydGVkIGNlbGxzXG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCByb3dzOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgY29sczsgeCsrKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHkgKiBjb2xzICsgeDtcbiAgICAgICAgY29uc3QgZyA9IHRoaXMuZ2hvc3RbaWR4XTtcbiAgICAgICAgaWYgKGcgPiAwLjAzICYmICF0aGlzLmFsaXZlW2lkeF0pIHtcbiAgICAgICAgICBjYW52YXNDdHguZmlsbFN0eWxlID0gYHJnYmEoOTksIDEwMiwgMjQxLCAkeyhnICogMC4yOCkudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgICBjYW52YXNDdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY2FudmFzQ3R4LnJvdW5kUmVjdChveCArIHggKiBDRUxMX1BYICsgMywgb3kgKyB5ICogQ0VMTF9QWCArIDMsIENFTExfUFggLSA2LCBDRUxMX1BYIC0gNiwgMyk7XG4gICAgICAgICAgY2FudmFzQ3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgbmVpZ2hib3IgY29ubmVjdGlvbiBsYXR0aWNlIGJldHdlZW4gYWRqYWNlbnQgbGl2aW5nIGNlbGxzXG4gICAgaWYgKHNob3dMaW5rcykge1xuICAgICAgY2FudmFzQ3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDIyNCwgMjQ4LCAwLjQ1KSc7XG4gICAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgaGFsZiA9IENFTExfUFggKiAwLjU7XG4gICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHJvd3M7IHkrKykge1xuICAgICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IGNvbHM7IHgrKykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IHkgKiBjb2xzICsgeDtcbiAgICAgICAgICBpZiAoIXRoaXMuYWxpdmVbaWR4XSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgY3gxID0gb3ggKyB4ICogQ0VMTF9QWCArIGhhbGY7XG4gICAgICAgICAgY29uc3QgY3kxID0gb3kgKyB5ICogQ0VMTF9QWCArIGhhbGY7XG5cbiAgICAgICAgICAvLyBDaGVjayByaWdodCwgYm90dG9tLWxlZnQsIGJvdHRvbSwgYm90dG9tLXJpZ2h0IHRvIGF2b2lkIGR1cGxpY2F0ZSBsaW5lc1xuICAgICAgICAgIGNvbnN0IG9mZnNldHM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgICAgICAgIFsxLCAwXSxcbiAgICAgICAgICAgIFstMSwgMV0sXG4gICAgICAgICAgICBbMCwgMV0sXG4gICAgICAgICAgICBbMSwgMV0sXG4gICAgICAgICAgXTtcbiAgICAgICAgICBmb3IgKGNvbnN0IFtkeCwgZHldIG9mIG9mZnNldHMpIHtcbiAgICAgICAgICAgIGNvbnN0IG54ID0geCArIGR4O1xuICAgICAgICAgICAgY29uc3QgbnkgPSB5ICsgZHk7XG4gICAgICAgICAgICBpZiAobnggPj0gMCAmJiBueCA8IGNvbHMgJiYgbnkgPj0gMCAmJiBueSA8IHJvd3MgJiYgdGhpcy5hbGl2ZVtueSAqIGNvbHMgKyBueF0pIHtcbiAgICAgICAgICAgICAgY2FudmFzQ3R4Lm1vdmVUbyhjeDEsIGN5MSk7XG4gICAgICAgICAgICAgIGNhbnZhc0N0eC5saW5lVG8ob3ggKyBueCAqIENFTExfUFggKyBoYWxmLCBveSArIG55ICogQ0VMTF9QWCArIGhhbGYpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIExpdmluZyBnZW9tZXRyaWMgY2VsbHMgY29sb3JlZCBieSBhZ2UgKGJyaWdodCBtaW50IG5ld2Jvcm4gLT4gY3lhbiAtPiBpbmRpZ28gbWF0dXJlKVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgcm93czsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IGNvbHM7IHgrKykge1xuICAgICAgICBjb25zdCBpZHggPSB5ICogY29scyArIHg7XG4gICAgICAgIGlmICghdGhpcy5hbGl2ZVtpZHhdKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgY2VsbEFnZSA9IHRoaXMuYWdlW2lkeF07XG4gICAgICAgIGNvbnN0IGh1ZSA9IE1hdGgubWluKDI0OCwgMTY1ICsgY2VsbEFnZSAqIDUuNSk7XG4gICAgICAgIGNvbnN0IGxpZ2h0ID0gTWF0aC5tYXgoNTgsIDc2IC0gY2VsbEFnZSAqIDEuMSk7XG5cbiAgICAgICAgY2FudmFzQ3R4LmZpbGxTdHlsZSA9IGBoc2woJHtodWUudG9GaXhlZCgwKX0sIDkyJSwgJHtsaWdodC50b0ZpeGVkKDApfSUpYDtcbiAgICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjYW52YXNDdHgucm91bmRSZWN0KFxuICAgICAgICAgIG94ICsgeCAqIENFTExfUFggKyAyLFxuICAgICAgICAgIG95ICsgeSAqIENFTExfUFggKyAyLFxuICAgICAgICAgIENFTExfUFggLSA0LFxuICAgICAgICAgIENFTExfUFggLSA0LFxuICAgICAgICAgIDQsXG4gICAgICAgICk7XG4gICAgICAgIGNhbnZhc0N0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY2FudmFzQ3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRIYXJtb255KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuaGFybW9ueSkpO1xuICB9XG5cbiAgcHVibGljIGdldEFnZW50Q291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5saXZlQ291bnQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdHVzRGV0YWlsKCk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMubGl2ZUNvdW50ID09PSAwKSByZXR1cm4gJ1BhaW50IENlbGxzIHRvIEJlZ2luJztcbiAgICBpZiAodGhpcy5oYXJtb255ID4gMC42NSkgcmV0dXJuICdUaHJpdmluZyBDb2xvbnknO1xuICAgIGlmICh0aGlzLmhhcm1vbnkgPiAwLjM1KSByZXR1cm4gJ0FjdGl2ZSBQYXR0ZXJucyc7XG4gICAgcmV0dXJuICdRdWlldCBDbHVzdGVycyc7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNpbXVsYXRpb24sIFNpbXVsYXRpb25TdGVwQ29udGV4dCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJvaWQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdHJhaWxYOiBGbG9hdDMyQXJyYXk7XG4gIHRyYWlsWTogRmxvYXQzMkFycmF5O1xuICB0cmFpbEhlYWQ6IG51bWJlcjtcbiAgdHJhaWxDb3VudDogbnVtYmVyO1xuICBodWVPZmZzZXQ6IG51bWJlcjtcbiAgbmVpZ2hib3JzOiBudW1iZXJbXTtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuY29uc3QgVFJBSUxfTEVOID0gMTE7XG5jb25zdCBQRVJDRVBUSU9OX1JBRElVUyA9IDcyO1xuY29uc3QgU0VQQVJBVElPTl9SQURJVVMgPSAyNjtcbmNvbnN0IE1BWF9TUEVFRCA9IDIzNTtcbmNvbnN0IE1JTl9TUEVFRCA9IDk1O1xuY29uc3QgTUFYX0ZPUkNFID0gMzQwO1xuY29uc3QgQ0VMTF9TSVpFID0gNzQ7XG5cbmV4cG9ydCBjbGFzcyBNdXJtdXJhdGlvblNpbSBpbXBsZW1lbnRzIFNpbXVsYXRpb24ge1xuICBwdWJsaWMgcmVhZG9ubHkgaWQgPSAnbXVybXVyYXRpb24nIGFzIGNvbnN0O1xuXG4gIHByaXZhdGUgYm9pZHM6IEJvaWRbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZVtdID0gW107XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBoYXJtb255ID0gMC41NTtcbiAgcHJpdmF0ZSBncmlkQ29scyA9IDE7XG4gIHByaXZhdGUgZ3JpZFJvd3MgPSAxO1xuICBwcml2YXRlIGdyaWRCdWNrZXRzOiBudW1iZXJbXVtdID0gW107XG4gIHByaXZhdGUgdHJhaWxUaWNrID0gMDtcblxuICBwdWJsaWMgaW5pdCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG4gICAgdGhpcy5zcGF3bkZsb2NrKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHJldlcgPSB0aGlzLndpZHRoIHx8IHdpZHRoO1xuICAgIGNvbnN0IHByZXZIID0gdGhpcy5oZWlnaHQgfHwgaGVpZ2h0O1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG5cbiAgICBjb25zdCBzeCA9IHRoaXMud2lkdGggLyBwcmV2VztcbiAgICBjb25zdCBzeSA9IHRoaXMuaGVpZ2h0IC8gcHJldkg7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9pZHMpIHtcbiAgICAgIGIueCA9ICgoYi54ICogc3gpICUgdGhpcy53aWR0aCArIHRoaXMud2lkdGgpICUgdGhpcy53aWR0aDtcbiAgICAgIGIueSA9ICgoYi55ICogc3kpICUgdGhpcy5oZWlnaHQgKyB0aGlzLmhlaWdodCkgJSB0aGlzLmhlaWdodDtcbiAgICAgIGIudHJhaWxDb3VudCA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuc3Bhd25GbG9jaygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkR3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyaWRDb2xzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMud2lkdGggLyBDRUxMX1NJWkUpKTtcbiAgICB0aGlzLmdyaWRSb3dzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMuaGVpZ2h0IC8gQ0VMTF9TSVpFKSk7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmdyaWRDb2xzICogdGhpcy5ncmlkUm93cztcbiAgICB0aGlzLmdyaWRCdWNrZXRzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogdG90YWwgfSwgKCkgPT4gW10pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGFyZWEgPSB0aGlzLndpZHRoICogdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgdGFyZ2V0Q291bnQgPSBNYXRoLm1heCgxNTAsIE1hdGgubWluKDI3MCwgTWF0aC5yb3VuZChhcmVhIC8gMzYwMCkpKTtcbiAgICB0aGlzLmJvaWRzID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRhcmdldENvdW50OyBpKyspIHtcbiAgICAgIC8vIERpc3RyaWJ1dGUgYWNyb3NzIDMgc3dlZXBpbmcgY2x1c3RlcnMgc28gdGhlIGVudGlyZSB2aWV3cG9ydCBmZWVscyBhbGl2ZSBpbW1lZGlhdGVseVxuICAgICAgY29uc3QgY2x1c3RlciA9IGkgJSAzO1xuICAgICAgY29uc3QgYmFzZUFuZ2xlID0gY2x1c3RlciAqIDAuNTUgLSAwLjM1O1xuICAgICAgY29uc3QgeCA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoO1xuICAgICAgY29uc3QgeSA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLmhlaWdodDtcbiAgICAgIGNvbnN0IGhlYWRpbmcgPSBiYXNlQW5nbGUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjE1O1xuICAgICAgY29uc3Qgc3BlZWQgPSAxNTUgKyBNYXRoLnJhbmRvbSgpICogNTU7XG5cbiAgICAgIHRoaXMuYm9pZHMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhoZWFkaW5nKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oaGVhZGluZykgKiBzcGVlZCxcbiAgICAgICAgdHJhaWxYOiBuZXcgRmxvYXQzMkFycmF5KFRSQUlMX0xFTiksXG4gICAgICAgIHRyYWlsWTogbmV3IEZsb2F0MzJBcnJheShUUkFJTF9MRU4pLFxuICAgICAgICB0cmFpbEhlYWQ6IDAsXG4gICAgICAgIHRyYWlsQ291bnQ6IDAsXG4gICAgICAgIGh1ZU9mZnNldDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIG5laWdoYm9yczogW10sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChjdHg6IFNpbXVsYXRpb25TdGVwQ29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oY3R4LmR0LCAwLjA0KTtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjb25zdCBhbGlnbldlaWdodCA9IChjdHgucnVsZXMuYWxpZ25tZW50ID8/IDY0KSAvIDEwMDtcbiAgICBjb25zdCBjb2hlc2lvbldlaWdodCA9IChjdHgucnVsZXMuY29oZXNpb24gPz8gNTQpIC8gMTAwO1xuICAgIGNvbnN0IHNlcFdlaWdodCA9IChjdHgucnVsZXMuc2VwYXJhdGlvbiA/PyA1OCkgLyAxMDA7XG5cbiAgICAvLyBDbGVhciBzcGF0aWFsIGhhc2hcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZ3JpZEJ1Y2tldHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuZ3JpZEJ1Y2tldHNbaV0ubGVuZ3RoID0gMDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYm9pZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJvaWRzW2ldO1xuICAgICAgY29uc3QgZ3ggPSBNYXRoLm1pbih0aGlzLmdyaWRDb2xzIC0gMSwgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihiLnggLyBDRUxMX1NJWkUpKSk7XG4gICAgICBjb25zdCBneSA9IE1hdGgubWluKHRoaXMuZ3JpZFJvd3MgLSAxLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKGIueSAvIENFTExfU0laRSkpKTtcbiAgICAgIHRoaXMuZ3JpZEJ1Y2tldHNbZ3kgKiB0aGlzLmdyaWRDb2xzICsgZ3hdLnB1c2goaSk7XG4gICAgfVxuXG4gICAgLy8gQWRkIGludGVyYWN0aXZlIHJpcHBsZVxuICAgIGlmIChjdHgucG9pbnRlci5qdXN0Q2xpY2tlZCkge1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goeyB4OiBjdHgucG9pbnRlci54LCB5OiBjdHgucG9pbnRlci55LCByYWRpdXM6IDEyLCBhbHBoYTogMC45IH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHBlcmNTcSA9IFBFUkNFUFRJT05fUkFESVVTICogUEVSQ0VQVElPTl9SQURJVVM7XG4gICAgY29uc3Qgc2VwU3EgPSBTRVBBUkFUSU9OX1JBRElVUyAqIFNFUEFSQVRJT05fUkFESVVTO1xuXG4gICAgbGV0IHN1bVV4ID0gMDtcbiAgICBsZXQgc3VtVXkgPSAwO1xuXG4gICAgdGhpcy50cmFpbFRpY2srKztcbiAgICBjb25zdCByZWNvcmRUcmFpbCA9IHRoaXMudHJhaWxUaWNrICUgMiA9PT0gMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ib2lkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9pZHNbaV07XG4gICAgICBjb25zdCBneCA9IE1hdGgubWluKHRoaXMuZ3JpZENvbHMgLSAxLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKGIueCAvIENFTExfU0laRSkpKTtcbiAgICAgIGNvbnN0IGd5ID0gTWF0aC5taW4odGhpcy5ncmlkUm93cyAtIDEsIE1hdGgubWF4KDAsIE1hdGguZmxvb3IoYi55IC8gQ0VMTF9TSVpFKSkpO1xuXG4gICAgICBsZXQgYWxpZ25YID0gMDtcbiAgICAgIGxldCBhbGlnblkgPSAwO1xuICAgICAgbGV0IGNvaFggPSAwO1xuICAgICAgbGV0IGNvaFkgPSAwO1xuICAgICAgbGV0IHNlcFggPSAwO1xuICAgICAgbGV0IHNlcFkgPSAwO1xuICAgICAgbGV0IGNvdW50ID0gMDtcbiAgICAgIGxldCBzZXBDb3VudCA9IDA7XG5cbiAgICAgIGIubmVpZ2hib3JzLmxlbmd0aCA9IDA7XG5cbiAgICAgIGZvciAobGV0IG95ID0gLTE7IG95IDw9IDE7IG95KyspIHtcbiAgICAgICAgY29uc3QgbnkgPSAoZ3kgKyBveSArIHRoaXMuZ3JpZFJvd3MpICUgdGhpcy5ncmlkUm93cztcbiAgICAgICAgZm9yIChsZXQgb3ggPSAtMTsgb3ggPD0gMTsgb3grKykge1xuICAgICAgICAgIGNvbnN0IG54ID0gKGd4ICsgb3ggKyB0aGlzLmdyaWRDb2xzKSAlIHRoaXMuZ3JpZENvbHM7XG4gICAgICAgICAgY29uc3QgYnVja2V0ID0gdGhpcy5ncmlkQnVja2V0c1tueSAqIHRoaXMuZ3JpZENvbHMgKyBueF07XG4gICAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBidWNrZXQubGVuZ3RoOyBrKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGogPSBidWNrZXRba107XG4gICAgICAgICAgICBpZiAoaiA9PT0gaSkgY29udGludWU7XG4gICAgICAgICAgICBjb25zdCBvdGhlciA9IHRoaXMuYm9pZHNbal07XG4gICAgICAgICAgICBsZXQgZHggPSBvdGhlci54IC0gYi54O1xuICAgICAgICAgICAgbGV0IGR5ID0gb3RoZXIueSAtIGIueTtcbiAgICAgICAgICAgIGlmIChkeCA+IHcgKiAwLjUpIGR4IC09IHc7XG4gICAgICAgICAgICBlbHNlIGlmIChkeCA8IC13ICogMC41KSBkeCArPSB3O1xuICAgICAgICAgICAgaWYgKGR5ID4gaCAqIDAuNSkgZHkgLT0gaDtcbiAgICAgICAgICAgIGVsc2UgaWYgKGR5IDwgLWggKiAwLjUpIGR5ICs9IGg7XG5cbiAgICAgICAgICAgIGNvbnN0IGRTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICAgICAgaWYgKGRTcSA+IDAuMDAwMSAmJiBkU3EgPCBwZXJjU3EpIHtcbiAgICAgICAgICAgICAgYWxpZ25YICs9IG90aGVyLnZ4O1xuICAgICAgICAgICAgICBhbGlnblkgKz0gb3RoZXIudnk7XG4gICAgICAgICAgICAgIGNvaFggKz0gZHg7XG4gICAgICAgICAgICAgIGNvaFkgKz0gZHk7XG4gICAgICAgICAgICAgIGNvdW50Kys7XG5cbiAgICAgICAgICAgICAgaWYgKGN0eC5zaG93TGlua3MgJiYgYi5uZWlnaGJvcnMubGVuZ3RoIDwgMyAmJiBqID4gaSAmJiBkU3EgPCBwZXJjU3EgKiAwLjcyKSB7XG4gICAgICAgICAgICAgICAgYi5uZWlnaGJvcnMucHVzaChqKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmIChkU3EgPCBzZXBTcSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGludkQgPSAxIC8gTWF0aC5zcXJ0KGRTcSk7XG4gICAgICAgICAgICAgICAgc2VwWCAtPSBkeCAqIGludkQgKiBpbnZEO1xuICAgICAgICAgICAgICAgIHNlcFkgLT0gZHkgKiBpbnZEICogaW52RDtcbiAgICAgICAgICAgICAgICBzZXBDb3VudCsrO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGxldCBmeCA9IDA7XG4gICAgICBsZXQgZnkgPSAwO1xuXG4gICAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICAgIC8vIEFsaWdubWVudFxuICAgICAgICBjb25zdCBhdnggPSBhbGlnblggLyBjb3VudDtcbiAgICAgICAgY29uc3QgYXZ5ID0gYWxpZ25ZIC8gY291bnQ7XG4gICAgICAgIGNvbnN0IGFNYWcgPSBNYXRoLmh5cG90KGF2eCwgYXZ5KSB8fCAxO1xuICAgICAgICBmeCArPSAoKGF2eCAvIGFNYWcpICogTUFYX1NQRUVEIC0gYi52eCkgKiBhbGlnbldlaWdodCAqIDIuNDtcbiAgICAgICAgZnkgKz0gKChhdnkgLyBhTWFnKSAqIE1BWF9TUEVFRCAtIGIudnkpICogYWxpZ25XZWlnaHQgKiAyLjQ7XG5cbiAgICAgICAgLy8gQ29oZXNpb25cbiAgICAgICAgY29uc3QgY3ggPSBjb2hYIC8gY291bnQ7XG4gICAgICAgIGNvbnN0IGN5ID0gY29oWSAvIGNvdW50O1xuICAgICAgICBjb25zdCBjTWFnID0gTWF0aC5oeXBvdChjeCwgY3kpIHx8IDE7XG4gICAgICAgIGZ4ICs9ICgoY3ggLyBjTWFnKSAqIE1BWF9TUEVFRCAtIGIudngpICogY29oZXNpb25XZWlnaHQgKiAxLjQ1O1xuICAgICAgICBmeSArPSAoKGN5IC8gY01hZykgKiBNQVhfU1BFRUQgLSBiLnZ5KSAqIGNvaGVzaW9uV2VpZ2h0ICogMS40NTtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlcENvdW50ID4gMCkge1xuICAgICAgICBjb25zdCBzTWFnID0gTWF0aC5oeXBvdChzZXBYLCBzZXBZKSB8fCAxO1xuICAgICAgICBmeCArPSAoKHNlcFggLyBzTWFnKSAqIE1BWF9TUEVFRCAtIGIudngpICogc2VwV2VpZ2h0ICogMy4xO1xuICAgICAgICBmeSArPSAoKHNlcFkgLyBzTWFnKSAqIE1BWF9TUEVFRCAtIGIudnkpICogc2VwV2VpZ2h0ICogMy4xO1xuICAgICAgfVxuXG4gICAgICAvLyBHZW50bGUgcG9pbnRlciBndWlkYW5jZSB3aGVuIHVzZXIgZHJhZ3MvaG9sZHMgb24gY2FudmFzXG4gICAgICBpZiAoY3R4LnBvaW50ZXIuZG93bikge1xuICAgICAgICBjb25zdCBwZHggPSBjdHgucG9pbnRlci54IC0gYi54O1xuICAgICAgICBjb25zdCBwZHkgPSBjdHgucG9pbnRlci55IC0gYi55O1xuICAgICAgICBjb25zdCBwRGlzdCA9IE1hdGguaHlwb3QocGR4LCBwZHkpO1xuICAgICAgICBpZiAocERpc3QgPiAxOCAmJiBwRGlzdCA8IDI2MCkge1xuICAgICAgICAgIGNvbnN0IHB1bGwgPSAoMSAtIHBEaXN0IC8gMjYwKSAqIDMyMDtcbiAgICAgICAgICBmeCArPSAocGR4IC8gcERpc3QpICogcHVsbDtcbiAgICAgICAgICBmeSArPSAocGR5IC8gcERpc3QpICogcHVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTdWJ0bGUgb3JnYW5pYyBicmVlemUgd2FuZGVyIHNvIGxvdy1hbGlnbm1lbnQgc3dhcm1zIGZlZWwgYWxpdmVcbiAgICAgIGNvbnN0IHdhbmRlciA9ICgxIC0gYWxpZ25XZWlnaHQgKiAwLjcpICogNTU7XG4gICAgICBmeCArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB3YW5kZXI7XG4gICAgICBmeSArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB3YW5kZXI7XG5cbiAgICAgIC8vIENsYW1wIHN0ZWVyaW5nIGZvcmNlXG4gICAgICBjb25zdCBmTWFnID0gTWF0aC5oeXBvdChmeCwgZnkpO1xuICAgICAgaWYgKGZNYWcgPiBNQVhfRk9SQ0UpIHtcbiAgICAgICAgZnggPSAoZnggLyBmTWFnKSAqIE1BWF9GT1JDRTtcbiAgICAgICAgZnkgPSAoZnkgLyBmTWFnKSAqIE1BWF9GT1JDRTtcbiAgICAgIH1cblxuICAgICAgYi52eCArPSBmeCAqIGR0O1xuICAgICAgYi52eSArPSBmeSAqIGR0O1xuXG4gICAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYi52eCwgYi52eSkgfHwgMTtcbiAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChNSU5fU1BFRUQsIE1hdGgubWluKE1BWF9TUEVFRCwgc3BlZWQpKTtcbiAgICAgIGIudnggPSAoYi52eCAvIHNwZWVkKSAqIGNsYW1wZWQ7XG4gICAgICBiLnZ5ID0gKGIudnkgLyBzcGVlZCkgKiBjbGFtcGVkO1xuXG4gICAgICBzdW1VeCArPSBiLnZ4IC8gY2xhbXBlZDtcbiAgICAgIHN1bVV5ICs9IGIudnkgLyBjbGFtcGVkO1xuXG4gICAgICBjb25zdCBwcmV2WCA9IGIueDtcbiAgICAgIGNvbnN0IHByZXZZID0gYi55O1xuICAgICAgYi54ICs9IGIudnggKiBkdDtcbiAgICAgIGIueSArPSBiLnZ5ICogZHQ7XG5cbiAgICAgIGxldCB3cmFwcGVkID0gZmFsc2U7XG4gICAgICBpZiAoYi54IDwgMCkge1xuICAgICAgICBiLnggKz0gdztcbiAgICAgICAgd3JhcHBlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGIueCA+PSB3KSB7XG4gICAgICAgIGIueCAtPSB3O1xuICAgICAgICB3cmFwcGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChiLnkgPCAwKSB7XG4gICAgICAgIGIueSArPSBoO1xuICAgICAgICB3cmFwcGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoYi55ID49IGgpIHtcbiAgICAgICAgYi55IC09IGg7XG4gICAgICAgIHdyYXBwZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAod3JhcHBlZCkge1xuICAgICAgICBiLnRyYWlsQ291bnQgPSAwO1xuICAgICAgfSBlbHNlIGlmIChyZWNvcmRUcmFpbCkge1xuICAgICAgICBiLnRyYWlsWFtiLnRyYWlsSGVhZF0gPSBwcmV2WDtcbiAgICAgICAgYi50cmFpbFlbYi50cmFpbEhlYWRdID0gcHJldlk7XG4gICAgICAgIGIudHJhaWxIZWFkID0gKGIudHJhaWxIZWFkICsgMSkgJSBUUkFJTF9MRU47XG4gICAgICAgIGlmIChiLnRyYWlsQ291bnQgPCBUUkFJTF9MRU4pIGIudHJhaWxDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZpY3NlayBvcmRlciBwYXJhbWV0ZXIgKDAgPSBjaGFvdGljLCAxID0gdW5pZmllZCBtdXJtdXJhdGlvbilcbiAgICBjb25zdCBuID0gTWF0aC5tYXgoMSwgdGhpcy5ib2lkcy5sZW5ndGgpO1xuICAgIGNvbnN0IGluc3RhbnRPcmRlciA9IE1hdGguaHlwb3Qoc3VtVXgsIHN1bVV5KSAvIG47XG4gICAgdGhpcy5oYXJtb255ICs9IChpbnN0YW50T3JkZXIgLSB0aGlzLmhhcm1vbnkpICogTWF0aC5taW4oMSwgZHQgKiAzLjApO1xuXG4gICAgLy8gVXBkYXRlIGludGVyYWN0aXZlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gMTYwICogZHQ7XG4gICAgICByLmFscGhhIC09IDEuMyAqIGR0O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCkgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIGNhbnZhc0N0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgc2hvd0xpbmtzOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICAvLyBTdWJ0bGUgZGFyay1zbGF0ZSBjb29yZGluYXRlIGdyaWRcbiAgICBjYW52YXNDdHguc2F2ZSgpO1xuICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMDQ1KSc7XG4gICAgY2FudmFzQ3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDY0O1xuICAgIGNhbnZhc0N0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gc3RlcDsgeCA8IHdpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGNhbnZhc0N0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjYW52YXNDdHgubGluZVRvKHgsIGhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBzdGVwOyB5IDwgaGVpZ2h0OyB5ICs9IHN0ZXApIHtcbiAgICAgIGNhbnZhc0N0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjYW52YXNDdHgubGluZVRvKHdpZHRoLCB5KTtcbiAgICB9XG4gICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gR2xvd2luZyBuZWlnaGJvciBjb25uZWN0aW9uIGxpbmVzICh3aG8gaXMgZm9sbG93aW5nIHdob20pXG4gICAgaWYgKHNob3dMaW5rcykge1xuICAgICAgY2FudmFzQ3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAyMjQsIDI0OCwgJHswLjIyICsgdGhpcy5oYXJtb255ICogMC4xNn0pYDtcbiAgICAgIGNhbnZhc0N0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ib2lkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5ib2lkc1tpXTtcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBiLm5laWdoYm9ycy5sZW5ndGg7IGsrKykge1xuICAgICAgICAgIGNvbnN0IG90aGVyID0gdGhpcy5ib2lkc1tiLm5laWdoYm9yc1trXV07XG4gICAgICAgICAgY29uc3QgZHggPSBNYXRoLmFicyhvdGhlci54IC0gYi54KTtcbiAgICAgICAgICBjb25zdCBkeSA9IE1hdGguYWJzKG90aGVyLnkgLSBiLnkpO1xuICAgICAgICAgIGlmIChkeCA8IHdpZHRoICogMC40ICYmIGR5IDwgaGVpZ2h0ICogMC40KSB7XG4gICAgICAgICAgICBjYW52YXNDdHgubW92ZVRvKGIueCwgYi55KTtcbiAgICAgICAgICAgIGNhbnZhc0N0eC5saW5lVG8ob3RoZXIueCwgb3RoZXIueSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjYW52YXNDdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRmxvd2luZyBzbW9vdGggdHJhaWxzXG4gICAgY2FudmFzQ3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ib2lkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9pZHNbaV07XG4gICAgICBpZiAoYi50cmFpbENvdW50IDwgMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihiLnZ5LCBiLnZ4KTtcbiAgICAgIGNvbnN0IGh1ZSA9IDE4NSArIE1hdGguc2luKGFuZ2xlKSAqIDMyICsgdGhpcy5oYXJtb255ICogMjQgKyBiLmh1ZU9mZnNldDtcblxuICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc3RhcnRJZHggPSAoYi50cmFpbEhlYWQgLSBiLnRyYWlsQ291bnQgKyBUUkFJTF9MRU4pICUgVFJBSUxfTEVOO1xuICAgICAgY2FudmFzQ3R4Lm1vdmVUbyhiLnRyYWlsWFtzdGFydElkeF0sIGIudHJhaWxZW3N0YXJ0SWR4XSk7XG4gICAgICBmb3IgKGxldCB0ID0gMTsgdCA8IGIudHJhaWxDb3VudDsgdCsrKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IChzdGFydElkeCArIHQpICUgVFJBSUxfTEVOO1xuICAgICAgICBjYW52YXNDdHgubGluZVRvKGIudHJhaWxYW2lkeF0sIGIudHJhaWxZW2lkeF0pO1xuICAgICAgfVxuICAgICAgY2FudmFzQ3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjYW52YXNDdHguc3Ryb2tlU3R5bGUgPSBgaHNsYSgke2h1ZS50b0ZpeGVkKDApfSwgODglLCA2OCUsIDAuMjQpYDtcbiAgICAgIGNhbnZhc0N0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjYW52YXNDdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gR2VvbWV0cmljIGNoZXZyb24gYWdlbnRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJvaWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ib2lkc1tpXTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihiLnZ5LCBiLnZ4KTtcbiAgICAgIGNvbnN0IGh1ZSA9IDE4NSArIE1hdGguc2luKGFuZ2xlKSAqIDMyICsgdGhpcy5oYXJtb255ICogMjQgKyBiLmh1ZU9mZnNldDtcblxuICAgICAgY2FudmFzQ3R4LnNhdmUoKTtcbiAgICAgIGNhbnZhc0N0eC50cmFuc2xhdGUoYi54LCBiLnkpO1xuICAgICAgY2FudmFzQ3R4LnJvdGF0ZShhbmdsZSk7XG5cbiAgICAgIGNhbnZhc0N0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNhbnZhc0N0eC5tb3ZlVG8oNy41LCAwKTtcbiAgICAgIGNhbnZhc0N0eC5saW5lVG8oLTUuMiwgNC4xKTtcbiAgICAgIGNhbnZhc0N0eC5saW5lVG8oLTIuNiwgMCk7XG4gICAgICBjYW52YXNDdHgubGluZVRvKC01LjIsIC00LjEpO1xuICAgICAgY2FudmFzQ3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgICBjYW52YXNDdHguZmlsbFN0eWxlID0gYGhzbCgke2h1ZS50b0ZpeGVkKDApfSwgOTIlLCA3MiUpYDtcbiAgICAgIGNhbnZhc0N0eC5maWxsKCk7XG4gICAgICBjYW52YXNDdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIGJlY2tvbiByaXBwbGVzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmlwcGxlcykge1xuICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY2FudmFzQ3R4LmFyYyhyLngsIHIueSwgci5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDk0LCAyMzQsIDIxMiwgJHtNYXRoLm1heCgwLCByLmFscGhhICogMC42NSl9KWA7XG4gICAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGNhbnZhc0N0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjYW52YXNDdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEhhcm1vbnkoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5oYXJtb255KSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWdlbnRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmJvaWRzLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0dXNEZXRhaWwoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5oYXJtb255ID4gMC43MikgcmV0dXJuICdVbmlmaWVkIE11cm11cmF0aW9uJztcbiAgICBpZiAodGhpcy5oYXJtb255ID4gMC40MikgcmV0dXJuICdGb3JtaW5nIFN0cmVhbXMnO1xuICAgIHJldHVybiAnU2NhdHRlcmVkIFN3YXJtJztcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2ltdWxhdGlvbiwgU2ltdWxhdGlvblN0ZXBDb250ZXh0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ2FyIHtcbiAgdGhldGE6IG51bWJlcjsgLy8gYW5nbGUgb24gcmluZyByb2FkIFswLCAyKlBJKVxuICBzcGVlZDogbnVtYmVyOyAvLyBhbmd1bGFyIHNwZWVkIChyYWQvcylcbiAgYnJha2luZzogbnVtYmVyOyAvLyAwLi4xIGludGVuc2l0eVxuICBtYW51YWxCcmFrZVRpbWVyOiBudW1iZXI7XG4gIHRyYWlsOiBudW1iZXJbXTsgLy8gcmVjZW50IHRoZXRhIHBvc2l0aW9uc1xufVxuXG5jb25zdCBDQVJfQ09VTlQgPSAyNDtcbmNvbnN0IEZSRUVfRkxPV19TUEVFRCA9IDAuODQ7IC8vIHJhZC9zXG5jb25zdCBDQVJfQVJDX0xFTiA9IDAuMDg1OyAvLyBwaHlzaWNhbCBjYXIgbGVuZ3RoIGluIHJhZGlhbnNcblxuZXhwb3J0IGNsYXNzIFRyYWZmaWNTaW0gaW1wbGVtZW50cyBTaW11bGF0aW9uIHtcbiAgcHVibGljIHJlYWRvbmx5IGlkID0gJ3RyYWZmaWMnIGFzIGNvbnN0O1xuXG4gIHByaXZhdGUgY2FyczogQ2FyW10gPSBbXTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGhhcm1vbnkgPSAwLjQ4O1xuICBwcml2YXRlIHB1bHNlUmluZyA9IDA7XG4gIHByaXZhdGUgYnJha2VSaXBwbGU6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgYTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwdWJsaWMgaW5pdCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLnNwYXduQ2FycygpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXduQ2FycygpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJBY3Rpb24oYWN0aW9uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoYWN0aW9uID09PSAndGFwQnJha2UnICYmIHRoaXMuY2Fycy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLmNhcnMubGVuZ3RoKTtcbiAgICAgIHRoaXMuY2Fyc1tpZHhdLm1hbnVhbEJyYWtlVGltZXIgPSAwLjg1O1xuICAgICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gdGhpcy5nZXRSb2FkR2VvbWV0cnkoKTtcbiAgICAgIGNvbnN0IHRoID0gdGhpcy5jYXJzW2lkeF0udGhldGE7XG4gICAgICB0aGlzLmJyYWtlUmlwcGxlID0ge1xuICAgICAgICB4OiBjeCArIE1hdGguY29zKHRoKSAqIHJhZGl1cyxcbiAgICAgICAgeTogY3kgKyBNYXRoLnNpbih0aCkgKiByYWRpdXMsXG4gICAgICAgIHI6IDE0LFxuICAgICAgICBhOiAxLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFJvYWRHZW9tZXRyeSgpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyIH0ge1xuICAgIC8vIFNoaWZ0IHNsaWdodGx5IGxlZnQgb24gd2lkZSBzY3JlZW5zIHNvIHRoZSByaWdodC1oYW5kIGNvbnRyb2wgcGFuZWwgbmV2ZXIgb2JzY3VyZXMgdGhlIHJpbmdcbiAgICBjb25zdCBzaGlmdFggPSB0aGlzLndpZHRoID49IDkwMCA/IC0xMTUgOiAwO1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNSArIHNoaWZ0WDtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC41MjtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5taW4odGhpcy53aWR0aCAtICh0aGlzLndpZHRoID49IDkwMCA/IDM0MCA6IDYwKSwgdGhpcy5oZWlnaHQgLSAxNTApICogMC40NDtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCg5MiwgTWF0aC5taW4oMjQ1LCBtYXhSKSk7XG4gICAgcmV0dXJuIHsgY3gsIGN5LCByYWRpdXMgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYXJzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ0FSX0NPVU5UOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhc2VUaGV0YSA9IChpIC8gQ0FSX0NPVU5UKSAqIE1hdGguUEkgKiAyO1xuICAgICAgLy8gQWRkIGEgdGlueSBpbml0aWFsIGNsdXN0ZXIgcGVydHVyYmF0aW9uIHNvIGEgcGhhbnRvbSBqYW0gY2FuIG5hdHVyYWxseSBlbWVyZ2Ugd2hlbiBmb2xsb3dpbmcgZGlzdGFuY2UgaXMgbG93XG4gICAgICBjb25zdCB3b2JibGUgPSBpID09PSAwID8gMC4wNSA6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDE1O1xuICAgICAgY29uc3Qgc3BlZWQgPSBpIDwgMyA/IEZSRUVfRkxPV19TUEVFRCAqIDAuNDUgOiBGUkVFX0ZMT1dfU1BFRUQgKiAoMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjEyKTtcbiAgICAgIHRoaXMuY2Fycy5wdXNoKHtcbiAgICAgICAgdGhldGE6IChiYXNlVGhldGEgKyB3b2JibGUgKyBNYXRoLlBJICogMikgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgICBzcGVlZCxcbiAgICAgICAgYnJha2luZzogaSA8IDMgPyAwLjcgOiAwLFxuICAgICAgICBtYW51YWxCcmFrZVRpbWVyOiAwLFxuICAgICAgICB0cmFpbDogW10sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChjdHg6IFNpbXVsYXRpb25TdGVwQ29udGV4dCk6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oY3R4LmR0LCAwLjA0KTtcbiAgICB0aGlzLnB1bHNlUmluZyArPSBkdDtcblxuICAgIGNvbnN0IGZvbGxvd2luZ05vcm0gPSAoY3R4LnJ1bGVzLmZvbGxvd2luZyA/PyAyNikgLyAxMDA7XG4gICAgY29uc3QgcmVhY3Rpb25Ob3JtID0gKGN0eC5ydWxlcy5yZWFjdGlvbiA/PyAzNCkgLyAxMDA7XG4gICAgY29uc3QgYWNjZWxOb3JtID0gKGN0eC5ydWxlcy5hY2NlbGVyYXRpb24gPz8gNTUpIC8gMTAwO1xuXG4gICAgLy8gSGFuZGxlIGNsaWNrL3RhcCBvbiBhIGNhciB0byB0YXAgaXRzIGJyYWtlc1xuICAgIGlmIChjdHgucG9pbnRlci5qdXN0Q2xpY2tlZCkge1xuICAgICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gdGhpcy5nZXRSb2FkR2VvbWV0cnkoKTtcbiAgICAgIGxldCBiZXN0SWR4ID0gLTE7XG4gICAgICBsZXQgYmVzdERpc3QgPSA0ODtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jYXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLmNhcnNbaV07XG4gICAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGMudGhldGEpICogcmFkaXVzO1xuICAgICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihjLnRoZXRhKSAqIHJhZGl1cztcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoY3R4LnBvaW50ZXIueCAtIHgsIGN0eC5wb2ludGVyLnkgLSB5KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGJlc3RJZHggPj0gMCkge1xuICAgICAgICB0aGlzLmNhcnNbYmVzdElkeF0ubWFudWFsQnJha2VUaW1lciA9IDAuODU7XG4gICAgICAgIGNvbnN0IHRoID0gdGhpcy5jYXJzW2Jlc3RJZHhdLnRoZXRhO1xuICAgICAgICB0aGlzLmJyYWtlUmlwcGxlID0ge1xuICAgICAgICAgIHg6IGN4ICsgTWF0aC5jb3ModGgpICogcmFkaXVzLFxuICAgICAgICAgIHk6IGN5ICsgTWF0aC5zaW4odGgpICogcmFkaXVzLFxuICAgICAgICAgIHI6IDEyLFxuICAgICAgICAgIGE6IDEsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGVzaXJlZCBidWZmZXIgZ2FwICYgZHJpdmVyIHJlc3BvbnNpdmVuZXNzXG4gICAgY29uc3QgbWluR2FwID0gMC4wNDUgKyBmb2xsb3dpbmdOb3JtICogMC4wNzU7XG4gICAgY29uc3Qgc2FmZUhlYWR3YXkgPSAwLjEyICsgZm9sbG93aW5nTm9ybSAqIDAuMTY7XG4gICAgY29uc3QgcmVhY3Rpb25SYXRlID0gMS42ICsgcmVhY3Rpb25Ob3JtICogNy4yO1xuICAgIGNvbnN0IG1heEFjY2VsID0gMC4yMiArIGFjY2VsTm9ybSAqIDAuNjI7XG4gICAgY29uc3Qgaml0dGVyID0gKDEgLSByZWFjdGlvbk5vcm0pICogMC4wMzU7XG5cbiAgICBsZXQgc3BlZWRTdW0gPSAwO1xuICAgIGNvbnN0IG5leHRTcGVlZHMgPSBuZXcgRmxvYXQzMkFycmF5KHRoaXMuY2Fycy5sZW5ndGgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNhcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGNhciA9IHRoaXMuY2Fyc1tpXTtcbiAgICAgIGNvbnN0IGxlYWRlciA9IHRoaXMuY2Fyc1soaSArIDEpICUgdGhpcy5jYXJzLmxlbmd0aF07XG5cbiAgICAgIC8vIERpc3RhbmNlIGFsb25nIGNvdW50ZXItY2xvY2t3aXNlIHJpbmcgKGluY3JlYXNpbmcgdGhldGEpXG4gICAgICBsZXQgZ2FwID0gbGVhZGVyLnRoZXRhIC0gY2FyLnRoZXRhIC0gQ0FSX0FSQ19MRU47XG4gICAgICBpZiAoZ2FwIDwgLU1hdGguUEkpIGdhcCArPSBNYXRoLlBJICogMjtcbiAgICAgIGlmIChnYXAgPCAwKSBnYXAgKz0gTWF0aC5QSSAqIDI7XG4gICAgICBnYXAgPSBNYXRoLm1heCgwLjAwNSwgZ2FwKTtcblxuICAgICAgLy8gQ29tcHV0ZSBvcHRpbWFsIHZlbG9jaXR5IGZ1bmN0aW9uIChPVk0gLyBJRE0gaHlicmlkKVxuICAgICAgbGV0IHRhcmdldFNwZWVkID0gRlJFRV9GTE9XX1NQRUVEO1xuICAgICAgaWYgKGdhcCA8IG1pbkdhcCkge1xuICAgICAgICB0YXJnZXRTcGVlZCA9IDAuMDE7XG4gICAgICB9IGVsc2UgaWYgKGdhcCA8IHNhZmVIZWFkd2F5ICsgbWluR2FwKSB7XG4gICAgICAgIGNvbnN0IHJhdGlvID0gKGdhcCAtIG1pbkdhcCkgLyBzYWZlSGVhZHdheTtcbiAgICAgICAgLy8gUy1jdXJ2ZTogc2hhcnBlciB3aGVuIGZvbGxvd2luZyBkaXN0YW5jZSBpcyBsb3dcbiAgICAgICAgY29uc3Qgc21vb3RoID0gcmF0aW8gKiByYXRpbyAqICgzIC0gMiAqIHJhdGlvKTtcbiAgICAgICAgdGFyZ2V0U3BlZWQgPSBGUkVFX0ZMT1dfU1BFRUQgKiBzbW9vdGg7XG4gICAgICB9XG5cbiAgICAgIC8vIE92ZXItcmVhY3Rpb24gYnJha2luZyB3aGVuIGNsb3NpbmcgaW4gZmFzdCBvbiBhIHNsb3dlciBsZWFkZXIgd2l0aCBzbHVnZ2lzaCByZWFjdGlvblxuICAgICAgY29uc3QgY2xvc2luZ1NwZWVkID0gY2FyLnNwZWVkIC0gbGVhZGVyLnNwZWVkO1xuICAgICAgaWYgKGNsb3NpbmdTcGVlZCA+IDAuMDQgJiYgZ2FwIDwgc2FmZUhlYWR3YXkgKiAxLjQpIHtcbiAgICAgICAgY29uc3QgcGFuaWMgPSAoMS4zNSAtIHJlYWN0aW9uTm9ybSAqIDAuODUpICogY2xvc2luZ1NwZWVkICogMS42NTtcbiAgICAgICAgdGFyZ2V0U3BlZWQgPSBNYXRoLm1heCgwLCB0YXJnZXRTcGVlZCAtIHBhbmljKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGNhci5tYW51YWxCcmFrZVRpbWVyID4gMCkge1xuICAgICAgICBjYXIubWFudWFsQnJha2VUaW1lciAtPSBkdDtcbiAgICAgICAgdGFyZ2V0U3BlZWQgPSAwLjAyO1xuICAgICAgfVxuXG4gICAgICAvLyBBcHBseSBhc3ltbWV0cmljIGFjY2VsZXJhdGlvbiAvIGJyYWtpbmdcbiAgICAgIGNvbnN0IGRpZmYgPSB0YXJnZXRTcGVlZCAtIGNhci5zcGVlZDtcbiAgICAgIGxldCBhY2NlbCA9IDA7XG4gICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgYWNjZWwgPSBkaWZmICogcmVhY3Rpb25SYXRlICogMS40NTtcbiAgICAgICAgY2FyLmJyYWtpbmcgPSBNYXRoLm1pbigxLCBjYXIuYnJha2luZyArIGR0ICogNik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY2NlbCA9IE1hdGgubWluKG1heEFjY2VsLCBkaWZmICogKDAuOSArIGFjY2VsTm9ybSAqIDIuMikpO1xuICAgICAgICBjYXIuYnJha2luZyA9IE1hdGgubWF4KDAsIGNhci5icmFraW5nIC0gZHQgKiAzLjUpO1xuICAgICAgfVxuXG4gICAgICAvLyBUaW55IGh1bWFuIHdvYmJsZSB3aGVuIHJlYWN0aW9uIHNwZWVkIGlzIGxvd1xuICAgICAgaWYgKGppdHRlciA+IDAuMDA1ICYmIGNhci5zcGVlZCA+IDAuMjUpIHtcbiAgICAgICAgYWNjZWwgKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogaml0dGVyO1xuICAgICAgfVxuXG4gICAgICBuZXh0U3BlZWRzW2ldID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oRlJFRV9GTE9XX1NQRUVEICogMS4wNSwgY2FyLnNwZWVkICsgYWNjZWwgKiBkdCkpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jYXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYXIgPSB0aGlzLmNhcnNbaV07XG4gICAgICBjb25zdCBsZWFkZXIgPSB0aGlzLmNhcnNbKGkgKyAxKSAlIHRoaXMuY2Fycy5sZW5ndGhdO1xuICAgICAgY2FyLnNwZWVkID0gbmV4dFNwZWVkc1tpXTtcbiAgICAgIGNhci50aGV0YSA9IChjYXIudGhldGEgKyBjYXIuc3BlZWQgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgICAvLyBIYXJkIG5vbi1vdmVybGFwIGd1YXJkXG4gICAgICBsZXQgZ2FwQWZ0ZXIgPSBsZWFkZXIudGhldGEgLSBjYXIudGhldGEgLSBDQVJfQVJDX0xFTjtcbiAgICAgIGlmIChnYXBBZnRlciA8IC1NYXRoLlBJKSBnYXBBZnRlciArPSBNYXRoLlBJICogMjtcbiAgICAgIGlmIChnYXBBZnRlciA8IDAuMDA4ICYmIGdhcEFmdGVyID4gLTAuNSkge1xuICAgICAgICBjYXIudGhldGEgPSAobGVhZGVyLnRoZXRhIC0gQ0FSX0FSQ19MRU4gLSAwLjAwOCArIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgICAgIGNhci5zcGVlZCA9IE1hdGgubWluKGNhci5zcGVlZCwgbGVhZGVyLnNwZWVkICogMC45KTtcbiAgICAgICAgY2FyLmJyYWtpbmcgPSAxO1xuICAgICAgfVxuXG4gICAgICBjYXIudHJhaWwucHVzaChjYXIudGhldGEpO1xuICAgICAgaWYgKGNhci50cmFpbC5sZW5ndGggPiA4KSBjYXIudHJhaWwuc2hpZnQoKTtcblxuICAgICAgc3BlZWRTdW0gKz0gY2FyLnNwZWVkIC8gRlJFRV9GTE9XX1NQRUVEO1xuICAgIH1cblxuICAgIGNvbnN0IGF2Z0Zsb3cgPSBzcGVlZFN1bSAvIE1hdGgubWF4KDEsIHRoaXMuY2Fycy5sZW5ndGgpO1xuICAgIHRoaXMuaGFybW9ueSArPSAoYXZnRmxvdyAtIHRoaXMuaGFybW9ueSkgKiBNYXRoLm1pbigxLCBkdCAqIDMuMCk7XG5cbiAgICBpZiAodGhpcy5icmFrZVJpcHBsZSkge1xuICAgICAgdGhpcy5icmFrZVJpcHBsZS5yICs9IDk1ICogZHQ7XG4gICAgICB0aGlzLmJyYWtlUmlwcGxlLmEgLT0gMS42ICogZHQ7XG4gICAgICBpZiAodGhpcy5icmFrZVJpcHBsZS5hIDw9IDApIHRoaXMuYnJha2VSaXBwbGUgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgY2FudmFzQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgX3dpZHRoOiBudW1iZXIsXG4gICAgX2hlaWdodDogbnVtYmVyLFxuICAgIHNob3dMaW5rczogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gdGhpcy5nZXRSb2FkR2VvbWV0cnkoKTtcblxuICAgIGNhbnZhc0N0eC5zYXZlKCk7XG5cbiAgICAvLyBTb2Z0IGFtYmllbnQgcmFkYXIgcmluZ3MgaW4gdGhlIGNlbnRlclxuICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMDYpJztcbiAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGNvbnN0IG11bHQgb2YgWzAuNTIsIDAuNzYsIDEuMjRdKSB7XG4gICAgICBjYW52YXNDdHguYmVnaW5QYXRoKCk7XG4gICAgICBjYW52YXNDdHguYXJjKGN4LCBjeSwgcmFkaXVzICogbXVsdCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJpbmcgcm9hZCBhc3BoYWx0IHRyYWNrXG4gICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgIGNhbnZhc0N0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjYW52YXNDdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzMCwgNDEsIDU5LCAwLjkyKSc7XG4gICAgY2FudmFzQ3R4LmxpbmVXaWR0aCA9IDM4O1xuICAgIGNhbnZhc0N0eC5zdHJva2UoKTtcblxuICAgIC8vIE91dGVyICYgaW5uZXIgZ2xvd2luZyByb2FkIGVkZ2VzXG4gICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgIGNhbnZhc0N0eC5hcmMoY3gsIGN5LCByYWRpdXMgKyAxOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNCknO1xuICAgIGNhbnZhc0N0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuXG4gICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgIGNhbnZhc0N0eC5hcmMoY3gsIGN5LCByYWRpdXMgLSAxOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNCknO1xuICAgIGNhbnZhc0N0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGFzaGVkIGNlbnRlcmxpbmVcbiAgICBjYW52YXNDdHguc2F2ZSgpO1xuICAgIGNhbnZhc0N0eC5zZXRMaW5lRGFzaChbMTAsIDE0XSk7XG4gICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgIGNhbnZhc0N0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjYW52YXNDdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjIyKSc7XG4gICAgY2FudmFzQ3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjYW52YXNDdHguc3Ryb2tlKCk7XG4gICAgY2FudmFzQ3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENlbnRlciB0ZWxlbWV0cnkgYmFkZ2Ugb24gY2FudmFzXG4gICAgY2FudmFzQ3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGNhbnZhc0N0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjYW52YXNDdHguZmlsbFN0eWxlID0gJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC44NSknO1xuICAgIGNhbnZhc0N0eC5mb250ID0gJzcwMCAyNnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGNhbnZhc0N0eC5maWxsVGV4dChgJHtNYXRoLnJvdW5kKHRoaXMuaGFybW9ueSAqIDEwMCl9JWAsIGN4LCBjeSAtIDEwKTtcbiAgICBjYW52YXNDdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44NSknO1xuICAgIGNhbnZhc0N0eC5mb250ID0gJzQwMCAxM3B4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGNhbnZhc0N0eC5maWxsVGV4dCh0aGlzLmdldFN0YXR1c0RldGFpbCgpLCBjeCwgY3kgKyAxNik7XG5cbiAgICAvLyBHbG93aW5nIGxlYWRlci1mb2xsb3dlciBsaW5rcyBhbG9uZyB0aGUgcmluZ1xuICAgIGlmIChzaG93TGlua3MpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jYXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGNhciA9IHRoaXMuY2Fyc1tpXTtcbiAgICAgICAgY29uc3QgbGVhZGVyID0gdGhpcy5jYXJzWyhpICsgMSkgJSB0aGlzLmNhcnMubGVuZ3RoXTtcbiAgICAgICAgbGV0IGVuZFRoZXRhID0gbGVhZGVyLnRoZXRhO1xuICAgICAgICBpZiAoZW5kVGhldGEgPCBjYXIudGhldGEpIGVuZFRoZXRhICs9IE1hdGguUEkgKiAyO1xuICAgICAgICBpZiAoZW5kVGhldGEgLSBjYXIudGhldGEgPiAxLjIpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGZsb3dSYXRpbyA9IGNhci5zcGVlZCAvIEZSRUVfRkxPV19TUEVFRDtcbiAgICAgICAgY29uc3QgaHVlID0gMTIgKyBmbG93UmF0aW8gKiAxNTg7IC8vIGNvcmFsLXJlZCAoYnJha2luZykgLT4gZW1lcmFsZC1jeWFuIChzbW9vdGgpXG4gICAgICAgIGNhbnZhc0N0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY2FudmFzQ3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgY2FyLnRoZXRhLCBlbmRUaGV0YSk7XG4gICAgICAgIGNhbnZhc0N0eC5zdHJva2VTdHlsZSA9IGBoc2xhKCR7aHVlLnRvRml4ZWQoMCl9LCA5MiUsIDYyJSwgMC41MilgO1xuICAgICAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICBjYW52YXNDdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTW90aW9uIHRyYWlscyAmIGdlb21ldHJpYyB2ZWhpY2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jYXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYXIgPSB0aGlzLmNhcnNbaV07XG4gICAgICBjb25zdCBmbG93UmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBjYXIuc3BlZWQgLyBGUkVFX0ZMT1dfU1BFRUQpKTtcbiAgICAgIGNvbnN0IGh1ZSA9IDggKyBmbG93UmF0aW8gKiAxNjU7IC8vIHJlZC1vcmFuZ2UgamFtIHdhdmUgLT4gYnJpZ2h0IGN5YW4tbWludCBmcmVlIGZsb3dcblxuICAgICAgLy8gRmxvd2luZyBhcmMgdHJhaWxcbiAgICAgIGlmIChjYXIudHJhaWwubGVuZ3RoID4gMikge1xuICAgICAgICBjb25zdCBzdGFydFQgPSBjYXIudHJhaWxbMF07XG4gICAgICAgIGxldCBlbmRUID0gY2FyLnRoZXRhO1xuICAgICAgICBpZiAoZW5kVCA8IHN0YXJ0VCkgZW5kVCArPSBNYXRoLlBJICogMjtcbiAgICAgICAgaWYgKGVuZFQgLSBzdGFydFQgPCAwLjgpIHtcbiAgICAgICAgICBjYW52YXNDdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY2FudmFzQ3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgc3RhcnRULCBlbmRUKTtcbiAgICAgICAgICBjYW52YXNDdHguc3Ryb2tlU3R5bGUgPSBgaHNsYSgke2h1ZS50b0ZpeGVkKDApfSwgOTAlLCA2MiUsIDAuMjYpYDtcbiAgICAgICAgICBjYW52YXNDdHgubGluZVdpZHRoID0gNjtcbiAgICAgICAgICBjYW52YXNDdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGNhci50aGV0YSkgKiByYWRpdXM7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihjYXIudGhldGEpICogcmFkaXVzO1xuICAgICAgY29uc3QgdGFuZ2VudCA9IGNhci50aGV0YSArIE1hdGguUEkgKiAwLjU7XG5cbiAgICAgIGNhbnZhc0N0eC5zYXZlKCk7XG4gICAgICBjYW52YXNDdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgICAgY2FudmFzQ3R4LnJvdGF0ZSh0YW5nZW50KTtcblxuICAgICAgLy8gU29mdCBicmFraW5nIGhhbG8gd2hlbiBzbG93aW5nIGRvd25cbiAgICAgIGlmIChmbG93UmF0aW8gPCAwLjQ1KSB7XG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9ICgwLjQ1IC0gZmxvd1JhdGlvKSAqIDAuOTtcbiAgICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjYW52YXNDdHguYXJjKC02LCAwLCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjYW52YXNDdHguZmlsbFN0eWxlID0gYHJnYmEoMjUxLCAxMTMsIDEzMywgJHtnbG93QWxwaGEudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY2FudmFzQ3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2xlZWsgZ2VvbWV0cmljIHZlaGljbGUgY2Fwc3VsZVxuICAgICAgY2FudmFzQ3R4LmZpbGxTdHlsZSA9IGBoc2woJHtodWUudG9GaXhlZCgwKX0sIDkyJSwgNjQlKWA7XG4gICAgICBjYW52YXNDdHguYmVnaW5QYXRoKCk7XG4gICAgICBjYW52YXNDdHgucm91bmRSZWN0KC04LCAtNC41LCAxNiwgOSwgNCk7XG4gICAgICBjYW52YXNDdHguZmlsbCgpO1xuXG4gICAgICAvLyBUaW55IGJyaWdodCBoZWFkbGlnaHQgc3RyaXBcbiAgICAgIGNhbnZhc0N0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg1KSc7XG4gICAgICBjYW52YXNDdHguZmlsbFJlY3QoNS41LCAtMi41LCAyLCA1KTtcblxuICAgICAgY2FudmFzQ3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5icmFrZVJpcHBsZSkge1xuICAgICAgY2FudmFzQ3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY2FudmFzQ3R4LmFyYyh0aGlzLmJyYWtlUmlwcGxlLngsIHRoaXMuYnJha2VSaXBwbGUueSwgdGhpcy5icmFrZVJpcHBsZS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjYW52YXNDdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTEsIDExMywgMTMzLCAke01hdGgubWF4KDAsIHRoaXMuYnJha2VSaXBwbGUuYSl9KWA7XG4gICAgICBjYW52YXNDdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY2FudmFzQ3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNhbnZhc0N0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0SGFybW9ueSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLmhhcm1vbnkpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBZ2VudENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY2Fycy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdHVzRGV0YWlsKCk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMuaGFybW9ueSA+IDAuNzgpIHJldHVybiAnU21vb3RoIEZyZWUtRmxvdyc7XG4gICAgaWYgKHRoaXMuaGFybW9ueSA+IDAuNDgpIHJldHVybiAnUmlwcGxpbmcgV2F2ZSc7XG4gICAgcmV0dXJuICdQaGFudG9tIEphbSEnO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVF9HVUlERVMsIFNDRU5BUklPUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFNjZW5hcmlvSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQoKTogdm9pZDtcbiAgb25TZWxlY3RTY2VuYXJpbyhpZDogU2NlbmFyaW9JZCk6IHZvaWQ7XG4gIG9uUnVsZUNoYW5nZShrZXk6IHN0cmluZywgdmFsdWU6IG51bWJlcik6IHZvaWQ7XG4gIG9uVG9nZ2xlTGlua3MoKTogdm9pZDtcbiAgb25SZXNldCgpOiB2b2lkO1xuICBvblNjZW5hcmlvQWN0aW9uKGFjdGlvbjogc3RyaW5nKTogdm9pZDtcbiAgb25Ub2dnbGVNdXRlKCk6IHZvaWQ7XG4gIG9uT3Blbkd1aWRlKGlkPzogc3RyaW5nKTogdm9pZDtcbiAgb25DbG9zZUd1aWRlKCk6IHZvaWQ7XG4gIG9uVHV0b3JpYWxOZXh0KCk6IHZvaWQ7XG4gIG9uVHV0b3JpYWxTa2lwKCk6IHZvaWQ7XG4gIG9uVHV0b3JpYWxRdWlja1RyeSgpOiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgU2FuZGJveFVJIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYjogVUlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0b3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb250cm9sUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1wYW5lbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBydWxlc0NvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlcy1jb250YWluZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2NlbmFyaW9BY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjZW5hcmlvLWFjdGlvbnMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGFuZWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBpbnRlcmFjdGlvbkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW50ZXJhY3Rpb24taGludCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBsaW5rc1JvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaW5rcy1yb3cnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTGlua3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxpbmtzJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU2NlbmFyaW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjZW5hcmlvLW5hbWUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkTWV0cmljTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1ldHJpYy1sYWJlbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRIYXJtb255RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGFybW9ueS1maWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZEhhcm1vbnlQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhhcm1vbnktcGN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFN0YXR1c0RldGFpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhdHVzLWRldGFpbCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IG11dGVJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBtdXRlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwYW5lbFRvZ2dsZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLXRvZ2dsZS1sYWJlbCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1iYWRnZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1oaW50JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0VHJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10cnktYnRuJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBndWlkZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJhZGdlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGd1aWRlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBndWlkZVRyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtdHJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVSZWFsV29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtcmVhbC13b3JsZCcpITtcblxuICBwcml2YXRlIHBhbmVsQ29sbGFwc2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgc2xpZGVyRWxlbWVudHMgPSBuZXcgTWFwPHN0cmluZywgeyBpbnB1dDogSFRNTElucHV0RWxlbWVudDsgdmFsRWw6IEhUTUxFbGVtZW50OyBibG9ja0VsOiBIVE1MRWxlbWVudCB9PigpO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZU11dGUoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuR3VpZGUoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYW5lbC1ndWlkZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuR3VpZGUoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXNldCgpKTtcbiAgICB0aGlzLmJ0bkxpbmtzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZUxpbmtzKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtcGFuZWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFBhbmVsQ29sbGFwc2VkKCF0aGlzLnBhbmVsQ29sbGFwc2VkKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbGxhcHNlLXBhbmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRQYW5lbENvbGxhcHNlZCh0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2NlbmFyaW8tdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuc2NlbmFyaW8gYXMgU2NlbmFyaW9JZCB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKGlkKSB0aGlzLmNiLm9uU2VsZWN0U2NlbmFyaW8oaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVHV0b3JpYWxOZXh0KCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25UdXRvcmlhbFNraXAoKSk7XG4gICAgdGhpcy50dXRUcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVHV0b3JpYWxRdWlja1RyeSgpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1jbG9zZS14Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNsb3NlR3VpZGUoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25DbG9zZUd1aWRlKCkpO1xuICAgIHRoaXMuZ3VpZGVCYWNrZHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5ndWlkZUJhY2tkcm9wKSB0aGlzLmNiLm9uQ2xvc2VHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnICYmICF0aGlzLmd1aWRlQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLmNiLm9uQ2xvc2VHdWlkZSgpO1xuICAgICAgfSBlbHNlIGlmIChcbiAgICAgICAgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykgJiZcbiAgICAgICAgIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJylcbiAgICAgICkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNiLm9uU3RhcnQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UGxheWluZ0Nocm9tZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAvLyBTdGFydCBjb2xsYXBzZWQgb24gbmFycm93IHBvcnRyYWl0IG9yIHNob3J0IGxhbmRzY2FwZSBwaG9uZSBzY3JlZW5zIHNvIGNhbnZhcyBicmVhdGhlc1xuICAgIGNvbnN0IGF1dG9Db2xsYXBzZSA9IHdpbmRvdy5pbm5lcldpZHRoIDwgNjgwIHx8IHdpbmRvdy5pbm5lckhlaWdodCA8IDUwMDtcbiAgICB0aGlzLnNldFBhbmVsQ29sbGFwc2VkKGF1dG9Db2xsYXBzZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGFuZWxDb2xsYXBzZWQoY29sbGFwc2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYW5lbENvbGxhcHNlZCA9IGNvbGxhcHNlZDtcbiAgICBpZiAoY29sbGFwc2VkKSB7XG4gICAgICB0aGlzLmNvbnRyb2xQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGFuZWxUb2dnbGVMYWJlbC50ZXh0Q29udGVudCA9ICdDb250cm9scyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29udHJvbFBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wYW5lbFRvZ2dsZUxhYmVsLnRleHRDb250ZW50ID0gJ0hpZGUnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTY2VuYXJpb0NvbnRyb2xzKHNjZW5hcmlvSWQ6IFNjZW5hcmlvSWQsIHJ1bGVzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+KTogdm9pZCB7XG4gICAgY29uc3QgbWV0YSA9IFNDRU5BUklPU1tzY2VuYXJpb0lkXTtcbiAgICB0aGlzLnBhbmVsVGl0bGUudGV4dENvbnRlbnQgPSBtZXRhLm5hbWU7XG4gICAgdGhpcy5odWRTY2VuYXJpby50ZXh0Q29udGVudCA9IG1ldGEubmFtZTtcbiAgICB0aGlzLmh1ZE1ldHJpY0xhYmVsLnRleHRDb250ZW50ID0gbWV0YS5tZXRyaWNMYWJlbDtcbiAgICB0aGlzLmludGVyYWN0aW9uSGludC50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICA/IG1ldGEuaW50ZXJhY3Rpb25IaW50VG91Y2hcbiAgICAgIDogbWV0YS5pbnRlcmFjdGlvbkhpbnREZXNrdG9wO1xuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSB0YWIgc3R5bGluZ1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2NlbmFyaW8tdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBhY3RpdmUgPSBidG4uZGF0YXNldC5zY2VuYXJpbyA9PT0gc2NlbmFyaW9JZDtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBhY3RpdmUpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIGFjdGl2ZSA/ICd0cnVlJyA6ICdmYWxzZScpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVidWlsZCAzIHJ1bGUgc2xpZGVyc1xuICAgIHRoaXMucnVsZXNDb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5zbGlkZXJFbGVtZW50cy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIG1ldGEucnVsZXMpIHtcbiAgICAgIGNvbnN0IHZhbHVlID0gcnVsZXNbc3BlYy5rZXldID8/IHNwZWMuZGVmYXVsdFZhbHVlO1xuICAgICAgY29uc3QgYmxvY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJsb2NrLmNsYXNzTmFtZSA9ICdydWxlLWJsb2NrJztcblxuICAgICAgY29uc3QgdG9wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0b3AuY2xhc3NOYW1lID0gJ3J1bGUtdG9wJztcblxuICAgICAgY29uc3QgbmFtZUVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnbGFiZWwnKTtcbiAgICAgIG5hbWVFbC5jbGFzc05hbWUgPSAncnVsZS1uYW1lJztcbiAgICAgIG5hbWVFbC50ZXh0Q29udGVudCA9IHNwZWMubGFiZWw7XG4gICAgICBuYW1lRWwuaHRtbEZvciA9IGBzbGlkZXItJHtzcGVjLmtleX1gO1xuXG4gICAgICBjb25zdCB2YWxFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHZhbEVsLmNsYXNzTmFtZSA9ICdydWxlLXZhbCc7XG4gICAgICB2YWxFbC50ZXh0Q29udGVudCA9IGAke3ZhbHVlfSR7c3BlYy51bml0ID8/ICcnfWA7XG5cbiAgICAgIHRvcC5hcHBlbmQobmFtZUVsLCB2YWxFbCk7XG5cbiAgICAgIGNvbnN0IGlucHV0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW5wdXQnKTtcbiAgICAgIGlucHV0LmlkID0gYHNsaWRlci0ke3NwZWMua2V5fWA7XG4gICAgICBpbnB1dC5jbGFzc05hbWUgPSAncnVsZS1zbGlkZXInO1xuICAgICAgaW5wdXQudHlwZSA9ICdyYW5nZSc7XG4gICAgICBpbnB1dC5taW4gPSBTdHJpbmcoc3BlYy5taW4pO1xuICAgICAgaW5wdXQubWF4ID0gU3RyaW5nKHNwZWMubWF4KTtcbiAgICAgIGlucHV0LnN0ZXAgPSBTdHJpbmcoc3BlYy5zdGVwKTtcbiAgICAgIGlucHV0LnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcblxuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG51bSA9IE51bWJlcihpbnB1dC52YWx1ZSk7XG4gICAgICAgIHZhbEVsLnRleHRDb250ZW50ID0gYCR7bnVtfSR7c3BlYy51bml0ID8/ICcnfWA7XG4gICAgICAgIHRoaXMuY2Iub25SdWxlQ2hhbmdlKHNwZWMua2V5LCBudW0pO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBoaW50LmNsYXNzTmFtZSA9ICdydWxlLWhpbnQnO1xuICAgICAgaGludC50ZXh0Q29udGVudCA9IHNwZWMuc2hvcnRIaW50O1xuXG4gICAgICBibG9jay5hcHBlbmQodG9wLCBpbnB1dCwgaGludCk7XG4gICAgICB0aGlzLnJ1bGVzQ29udGFpbmVyLmFwcGVuZChibG9jayk7XG4gICAgICB0aGlzLnNsaWRlckVsZW1lbnRzLnNldChzcGVjLmtleSwgeyBpbnB1dCwgdmFsRWwsIGJsb2NrRWw6IGJsb2NrIH0pO1xuICAgIH1cblxuICAgIC8vIFNjZW5hcmlvLXNwZWNpZmljIHF1aWNrIGFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5zY2VuYXJpb0FjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHNjZW5hcmlvSWQgPT09ICd0cmFmZmljJykge1xuICAgICAgdGhpcy5zY2VuYXJpb0FjdGlvbnMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBicmFrZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnJha2VCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnJha2VCdG4uY2xhc3NOYW1lID0gJ2NoaXAtYWN0aW9uLWJ0biBjb3JhbCc7XG4gICAgICBicmFrZUJ0bi50ZXh0Q29udGVudCA9ICdUYXAgQnJha2VzIChTcGFyayBXYXZlKSc7XG4gICAgICBicmFrZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TY2VuYXJpb0FjdGlvbigndGFwQnJha2UnKSk7XG4gICAgICB0aGlzLnNjZW5hcmlvQWN0aW9ucy5hcHBlbmQoYnJha2VCdG4pO1xuICAgIH0gZWxzZSBpZiAoc2NlbmFyaW9JZCA9PT0gJ2NlbGxzJykge1xuICAgICAgdGhpcy5zY2VuYXJpb0FjdGlvbnMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBwcmVzZXRzOiBbc3RyaW5nLCBzdHJpbmddW10gPSBbXG4gICAgICAgIFsnZ2xpZGVycycsICdHbGlkZXJzJ10sXG4gICAgICAgIFsncHVsc2FyJywgJ1B1bHNhciddLFxuICAgICAgICBbJ3JhbmRvbScsICdSYW5kb20nXSxcbiAgICAgICAgWydjbGVhcicsICdDbGVhciddLFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgW2tleSwgbGFiZWxdIG9mIHByZXNldHMpIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hpcC1hY3Rpb24tYnRuJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gbGFiZWw7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TY2VuYXJpb0FjdGlvbihrZXkpKTtcbiAgICAgICAgdGhpcy5zY2VuYXJpb0FjdGlvbnMuYXBwZW5kKGJ0bik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NlbmFyaW9BY3Rpb25zLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jUnVsZVZhbHVlKHNjZW5hcmlvSWQ6IFNjZW5hcmlvSWQsIGtleTogc3RyaW5nLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnNsaWRlckVsZW1lbnRzLmdldChrZXkpO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICBjb25zdCBzcGVjID0gU0NFTkFSSU9TW3NjZW5hcmlvSWRdLnJ1bGVzLmZpbmQoKHIpID0+IHIua2V5ID09PSBrZXkpO1xuICAgIGVudHJ5LmlucHV0LnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcbiAgICBlbnRyeS52YWxFbC50ZXh0Q29udGVudCA9IGAke3ZhbHVlfSR7c3BlYz8udW5pdCA/PyAnJ31gO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUxpbmtzU3RhdGUob246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkxpbmtzLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgb24pO1xuICAgIHRoaXMuYnRuTGlua3Muc2V0QXR0cmlidXRlKCdhcmlhLWNoZWNrZWQnLCBvbiA/ICd0cnVlJyA6ICdmYWxzZScpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVTdGF0ZShtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2QSc7XG4gICAgdGhpcy5tdXRlTGFiZWwudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRlbGVtZXRyeShoYXJtb255OiBudW1iZXIsIHN0YXR1c0RldGFpbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChoYXJtb255ICogMTAwKTtcbiAgICB0aGlzLmh1ZEhhcm1vbnlGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkSGFybW9ueVBjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmh1ZFN0YXR1c0RldGFpbC50ZXh0Q29udGVudCA9IHN0YXR1c0RldGFpbDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJUdXRvcmlhbFN0ZXAoc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBwcmV2aW91cyBoaWdobGlnaHRzXG4gICAgdGhpcy5zbGlkZXJFbGVtZW50cy5mb3JFYWNoKChlbnRyeSkgPT4gZW50cnkuYmxvY2tFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKSk7XG4gICAgdGhpcy5saW5rc1Jvdy5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKTtcblxuICAgIGlmIChzdGVwSW5kZXggPCAwIHx8IHN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXhdO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSBzdGVwLmJhZGdlO1xuICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dEhpbnQudGV4dENvbnRlbnQgPSBzdGVwLmFjdGlvbkhpbnQ7XG4gICAgdGhpcy50dXROZXh0LnRleHRDb250ZW50ID0gc3RlcC5jdGFMYWJlbDtcblxuICAgIGlmIChzdGVwLmhpZ2hsaWdodEVsZW1lbnQgPT09ICdhbGlnbm1lbnQnKSB7XG4gICAgICB0aGlzLnNldFBhbmVsQ29sbGFwc2VkKGZhbHNlKTtcbiAgICAgIHRoaXMuc2xpZGVyRWxlbWVudHMuZ2V0KCdhbGlnbm1lbnQnKT8uYmxvY2tFbC5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICAgIHRoaXMudHV0VHJ5QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dFRyeUJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAoc3RlcC5oaWdobGlnaHRFbGVtZW50ID09PSAnbGlua3MnKSB7XG4gICAgICB0aGlzLnNldFBhbmVsQ29sbGFwc2VkKGZhbHNlKTtcbiAgICAgIHRoaXMubGlua3NSb3cuY2xhc3NMaXN0LmFkZCgnaGlnaGxpZ2h0LXB1bHNlJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5HdWlkZU1vZGFsKGd1aWRlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRlbnQgPSBDT05DRVBUX0dVSURFU1tndWlkZUlkXSA/PyBDT05DRVBUX0dVSURFUy5tdXJtdXJhdGlvbjtcbiAgICB0aGlzLmd1aWRlQmFkZ2UudGV4dENvbnRlbnQgPSBjb250ZW50LmJhZGdlO1xuICAgIHRoaXMuZ3VpZGVUaXRsZS50ZXh0Q29udGVudCA9IGNvbnRlbnQudGl0bGU7XG4gICAgdGhpcy5ndWlkZVN1bW1hcnkudGV4dENvbnRlbnQgPSBjb250ZW50LnN1bW1hcnk7XG4gICAgdGhpcy5ndWlkZVJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGNvbnRlbnQucmVhbFdvcmxkO1xuXG4gICAgdGhpcy5ndWlkZUdsb3NzYXJ5LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBjb250ZW50Lmdsb3NzYXJ5KSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGNvbnN0IHRlcm0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRlcm0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LXRlcm0nO1xuICAgICAgdGVybS50ZXh0Q29udGVudCA9IGl0ZW0udGVybTtcbiAgICAgIGNvbnN0IGRlZiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIGRlZi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktZGVmJztcbiAgICAgIGRlZi50ZXh0Q29udGVudCA9IGl0ZW0uZGVmaW5pdGlvbjtcbiAgICAgIGNhcmQuYXBwZW5kKHRlcm0sIGRlZik7XG4gICAgICB0aGlzLmd1aWRlR2xvc3NhcnkuYXBwZW5kKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuZ3VpZGVUcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZXhwIG9mIGNvbnRlbnQudHJ5VGhpcykge1xuICAgICAgY29uc3QgbGkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdsaScpO1xuICAgICAgbGkudGV4dENvbnRlbnQgPSBleHA7XG4gICAgICB0aGlzLmd1aWRlVHJ5TGlzdC5hcHBlbmQobGkpO1xuICAgIH1cblxuICAgIHRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUd1aWRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZUJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRW1lcmdlbmNlQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNDRU5BUklPUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBDZWxsc1NpbSB9IGZyb20gJy4vc2ltdWxhdGlvbnMvY2VsbHMnO1xuaW1wb3J0IHsgTXVybXVyYXRpb25TaW0gfSBmcm9tICcuL3NpbXVsYXRpb25zL211cm11cmF0aW9uJztcbmltcG9ydCB7IFRyYWZmaWNTaW0gfSBmcm9tICcuL3NpbXVsYXRpb25zL3RyYWZmaWMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2NlbmFyaW9JZCwgU2NyZWVuU3RhdGUsIFNpbXVsYXRpb24gfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFNhbmRib3hVSSB9IGZyb20gJy4vdWknO1xuXG5jbGFzcyBUaW55UnVsZXNBcHAge1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IEVtZXJnZW5jZUF1ZGlvO1xuICBwcml2YXRlIHJlYWRvbmx5IHVpOiBTYW5kYm94VUk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBzaW1zOiBSZWNvcmQ8U2NlbmFyaW9JZCwgU2ltdWxhdGlvbj47XG4gIHByaXZhdGUgYWN0aXZlU2NlbmFyaW86IFNjZW5hcmlvSWQgPSAnbXVybXVyYXRpb24nO1xuICBwcml2YXRlIHJ1bGVzQnlTY2VuYXJpbzogUmVjb3JkPFNjZW5hcmlvSWQsIFJlY29yZDxzdHJpbmcsIG51bWJlcj4+O1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2hvd0xpbmtzID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gLTE7XG4gIHByaXZhdGUgZ3VpZGVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgc2Vlbkd1aWRlcyA9IG5ldyBTZXQ8c3RyaW5nPihbJ211cm11cmF0aW9uJ10pO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBwb2ludGVyID0ge1xuICAgIHg6IDAsXG4gICAgeTogMCxcbiAgICBkb3duOiBmYWxzZSxcbiAgICBqdXN0Q2xpY2tlZDogZmFsc2UsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpbS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjc2ltLWNhbnZhcyBlbGVtZW50Jyk7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgQ2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcblxuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRW1lcmdlbmNlQXVkaW8oKTtcblxuICAgIHRoaXMuc2ltcyA9IHtcbiAgICAgIG11cm11cmF0aW9uOiBuZXcgTXVybXVyYXRpb25TaW0oKSxcbiAgICAgIHRyYWZmaWM6IG5ldyBUcmFmZmljU2ltKCksXG4gICAgICBjZWxsczogbmV3IENlbGxzU2ltKCksXG4gICAgfTtcblxuICAgIHRoaXMucnVsZXNCeVNjZW5hcmlvID0ge1xuICAgICAgbXVybXVyYXRpb246IHRoaXMuYnVpbGREZWZhdWx0UnVsZXMoJ211cm11cmF0aW9uJyksXG4gICAgICB0cmFmZmljOiB0aGlzLmJ1aWxkRGVmYXVsdFJ1bGVzKCd0cmFmZmljJyksXG4gICAgICBjZWxsczogdGhpcy5idWlsZERlZmF1bHRSdWxlcygnY2VsbHMnKSxcbiAgICB9O1xuXG4gICAgdGhpcy51aSA9IG5ldyBTYW5kYm94VUkoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uU2VsZWN0U2NlbmFyaW86IChpZCkgPT4gdGhpcy5zZXRTY2VuYXJpbyhpZCwgdHJ1ZSksXG4gICAgICBvblJ1bGVDaGFuZ2U6IChrZXksIHZhbHVlKSA9PiB0aGlzLnNldFJ1bGUoa2V5LCB2YWx1ZSwgdHJ1ZSksXG4gICAgICBvblRvZ2dsZUxpbmtzOiAoKSA9PiB0aGlzLnRvZ2dsZUxpbmtzKHRydWUpLFxuICAgICAgb25SZXNldDogKCkgPT4gdGhpcy5yZXNldFNjZW5hcmlvKCksXG4gICAgICBvblNjZW5hcmlvQWN0aW9uOiAoYWN0aW9uKSA9PiB0aGlzLmhhbmRsZVNjZW5hcmlvQWN0aW9uKGFjdGlvbiksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25PcGVuR3VpZGU6IChpZCkgPT4gdGhpcy5vcGVuR3VpZGUoaWQgPz8gdGhpcy5hY3RpdmVTY2VuYXJpbyksXG4gICAgICBvbkNsb3NlR3VpZGU6ICgpID0+IHRoaXMuY2xvc2VHdWlkZSgpLFxuICAgICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsKCksXG4gICAgICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdGhpcy5maW5pc2hUdXRvcmlhbCgpLFxuICAgICAgb25UdXRvcmlhbFF1aWNrVHJ5OiAoKSA9PiB0aGlzLmFwcGx5VHV0b3JpYWxRdWlja1RyeSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnNpbXMubXVybXVyYXRpb24uaW5pdCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgdGhpcy5zaW1zLnRyYWZmaWMuaW5pdCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgdGhpcy5zaW1zLmNlbGxzLmluaXQodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgdGhpcy51aS5yZW5kZXJTY2VuYXJpb0NvbnRyb2xzKHRoaXMuYWN0aXZlU2NlbmFyaW8sIHRoaXMucnVsZXNCeVNjZW5hcmlvW3RoaXMuYWN0aXZlU2NlbmFyaW9dKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUxpbmtzU3RhdGUodGhpcy5zaG93TGlua3MpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZVN0YXRlKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIHRoaXMuYmluZElucHV0RXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGVmYXVsdFJ1bGVzKGlkOiBTY2VuYXJpb0lkKTogUmVjb3JkPHN0cmluZywgbnVtYmVyPiB7XG4gICAgY29uc3Qgb3V0OiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gICAgZm9yIChjb25zdCByIG9mIFNDRU5BUklPU1tpZF0ucnVsZXMpIHtcbiAgICAgIG91dFtyLmtleV0gPSByLmRlZmF1bHRWYWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0RXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5wb2ludGVyLnggPSBldi5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgdGhpcy5wb2ludGVyLnkgPSBldi5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICB0aGlzLnBvaW50ZXIuZG93biA9IHRydWU7XG4gICAgICB0aGlzLnBvaW50ZXIuanVzdENsaWNrZWQgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UmlwcGxlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMucG9pbnRlci54ID0gZXYuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIHRoaXMucG9pbnRlci55ID0gZXYuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlci5kb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlci5kb3duID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG5cbiAgICB0aGlzLnNpbXMubXVybXVyYXRpb24ucmVzaXplKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB0aGlzLnNpbXMudHJhZmZpYy5yZXNpemUodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIHRoaXMuc2ltcy5jZWxscy5yZXNpemUodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICB0aGlzLnVpLnNob3dQbGF5aW5nQ2hyb21lKCk7XG5cbiAgICAvLyBMYXVuY2ggaW50ZXJhY3RpdmUgaW50cm9kdWN0b3J5IHR1dG9yaWFsIHJpZ2h0IG92ZXIgbGl2ZSBmbG9ja1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnVpLnJlbmRlclR1dG9yaWFsU3RlcCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygxLjEpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIgJiYgIXRoaXMuc2hvd0xpbmtzKSB7XG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHJldmVhbCB0aGUgZ2xvd2luZyBuZWlnaGJvciBsaW5rcyBkdXJpbmcgU3RlcCAzIVxuICAgICAgdGhpcy5zaG93TGlua3MgPSB0cnVlO1xuICAgICAgdGhpcy5zZWVuR3VpZGVzLmFkZCgnbGlua3MnKTtcbiAgICAgIHRoaXMudWkudXBkYXRlTGlua3NTdGF0ZSh0cnVlKTtcbiAgICB9XG4gICAgdGhpcy51aS5yZW5kZXJUdXRvcmlhbFN0ZXAodGhpcy50dXRvcmlhbFN0ZXApO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy51aS5yZW5kZXJUdXRvcmlhbFN0ZXAoLTEpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVR1dG9yaWFsUXVpY2tUcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zZXRSdWxlKCdhbGlnbm1lbnQnLCA5NSwgdHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY2VuYXJpbyhpZDogU2NlbmFyaW9JZCwgdHJpZ2dlckF1dG9HdWlkZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlU2NlbmFyaW8gPT09IGlkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soMS4xNSk7XG4gICAgdGhpcy5hY3RpdmVTY2VuYXJpbyA9IGlkO1xuXG4gICAgLy8gQ2xvc2UgdHV0b3JpYWwgaWYgdXNlciBqdW1wcyBzdHJhaWdodCBpbnRvIGV4cGxvcmluZyBzY2VuYXJpb3NcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIHRoaXMudWkucmVuZGVyVHV0b3JpYWxTdGVwKC0xKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnJlbmRlclNjZW5hcmlvQ29udHJvbHMoaWQsIHRoaXMucnVsZXNCeVNjZW5hcmlvW2lkXSk7XG4gICAgY29uc3Qgc2ltID0gdGhpcy5zaW1zW2lkXTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeShzaW0uZ2V0SGFybW9ueSgpLCBzaW0uZ2V0U3RhdHVzRGV0YWlsKCkpO1xuXG4gICAgLy8gQXV0b21hdGljYWxseSB0cmlnZ2VyIGFwcHJvYWNoYWJsZSBwb3AtdXAgZXhwbGFuYXRpb24gd2l6YXJkIG9uIGZpcnN0IHZpc2l0IHRvIGEgbmV3IHN5c3RlbVxuICAgIGlmICh0cmlnZ2VyQXV0b0d1aWRlICYmICF0aGlzLnNlZW5HdWlkZXMuaGFzKGlkKSkge1xuICAgICAgdGhpcy5zZWVuR3VpZGVzLmFkZChpZCk7XG4gICAgICB0aGlzLm9wZW5HdWlkZShpZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFJ1bGUoa2V5OiBzdHJpbmcsIHZhbHVlOiBudW1iZXIsIGZyb21Vc2VyID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gU0NFTkFSSU9TW3RoaXMuYWN0aXZlU2NlbmFyaW9dLnJ1bGVzLmZpbmQoKHIpID0+IHIua2V5ID09PSBrZXkpO1xuICAgIGlmICghc3BlYykgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChzcGVjLm1pbiwgTWF0aC5taW4oc3BlYy5tYXgsIHZhbHVlKSk7XG4gICAgdGhpcy5ydWxlc0J5U2NlbmFyaW9bdGhpcy5hY3RpdmVTY2VuYXJpb11ba2V5XSA9IGNsYW1wZWQ7XG4gICAgdGhpcy51aS5zeW5jUnVsZVZhbHVlKHRoaXMuYWN0aXZlU2NlbmFyaW8sIGtleSwgY2xhbXBlZCk7XG5cbiAgICBpZiAoZnJvbVVzZXIpIHtcbiAgICAgIGNvbnN0IG5vcm0gPSAoY2xhbXBlZCAtIHNwZWMubWluKSAvIE1hdGgubWF4KDEsIHNwZWMubWF4IC0gc3BlYy5taW4pO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayhub3JtKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTGlua3MoZnJvbVVzZXIgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0xpbmtzID0gIXRoaXMuc2hvd0xpbmtzO1xuICAgIHRoaXMudWkudXBkYXRlTGlua3NTdGF0ZSh0aGlzLnNob3dMaW5rcyk7XG4gICAgaWYgKGZyb21Vc2VyKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayh0aGlzLnNob3dMaW5rcyA/IDEuMjUgOiAwLjkpO1xuICAgICAgaWYgKHRoaXMuc2hvd0xpbmtzICYmICF0aGlzLnNlZW5HdWlkZXMuaGFzKCdsaW5rcycpICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgMCkge1xuICAgICAgICB0aGlzLnNlZW5HdWlkZXMuYWRkKCdsaW5rcycpO1xuICAgICAgICB0aGlzLm9wZW5HdWlkZSgnbGlua3MnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXRTY2VuYXJpbyhwcmVzZXQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygwLjk1KTtcbiAgICB0aGlzLnJ1bGVzQnlTY2VuYXJpb1t0aGlzLmFjdGl2ZVNjZW5hcmlvXSA9IHRoaXMuYnVpbGREZWZhdWx0UnVsZXModGhpcy5hY3RpdmVTY2VuYXJpbyk7XG4gICAgdGhpcy51aS5yZW5kZXJTY2VuYXJpb0NvbnRyb2xzKHRoaXMuYWN0aXZlU2NlbmFyaW8sIHRoaXMucnVsZXNCeVNjZW5hcmlvW3RoaXMuYWN0aXZlU2NlbmFyaW9dKTtcbiAgICB0aGlzLnNpbXNbdGhpcy5hY3RpdmVTY2VuYXJpb10ucmVzZXQocHJlc2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2NlbmFyaW9BY3Rpb24oYWN0aW9uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygxLjEpO1xuICAgIHRoaXMuc2ltc1t0aGlzLmFjdGl2ZVNjZW5hcmlvXS50cmlnZ2VyQWN0aW9uPy4oYWN0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZVN0YXRlKG11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuR3VpZGUoZ3VpZGVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soMS4wNSk7XG4gICAgdGhpcy5ndWlkZU9wZW4gPSB0cnVlO1xuICAgIHRoaXMudWkub3Blbkd1aWRlTW9kYWwoZ3VpZGVJZCk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygwLjkyKTtcbiAgICB0aGlzLmd1aWRlT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMudWkuY2xvc2VHdWlkZU1vZGFsKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzaW0gPSB0aGlzLnNpbXNbdGhpcy5hY3RpdmVTY2VuYXJpb107XG4gICAgc2ltLnN0ZXAoe1xuICAgICAgd2lkdGg6IHRoaXMud2lkdGgsXG4gICAgICBoZWlnaHQ6IHRoaXMuaGVpZ2h0LFxuICAgICAgZHQsXG4gICAgICBzaG93TGlua3M6IHRoaXMuc2hvd0xpbmtzLFxuICAgICAgcnVsZXM6IHRoaXMucnVsZXNCeVNjZW5hcmlvW3RoaXMuYWN0aXZlU2NlbmFyaW9dLFxuICAgICAgcG9pbnRlcjogdGhpcy5wb2ludGVyLFxuICAgIH0pO1xuICAgIHRoaXMucG9pbnRlci5qdXN0Q2xpY2tlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgaGFybW9ueSA9IHNpbS5nZXRIYXJtb255KCk7XG4gICAgdGhpcy5hdWRpby51cGRhdGUoZHQsIGhhcm1vbnkpO1xuXG4gICAgdGhpcy50ZWxlbWV0cnlUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy50ZWxlbWV0cnlUaW1lciA+PSAwLjE0KSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRpbWVyID0gMDtcbiAgICAgIHRoaXMudWkudXBkYXRlVGVsZW1ldHJ5KGhhcm1vbnksIHNpbS5nZXRTdGF0dXNEZXRhaWwoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIC8vIE1pZG5pZ2h0IHNsYXRlIHZpZ25ldHRlIGJhY2tncm91bmRcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNDIsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDgsXG4gICAgICAyMCxcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgIE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNzgsXG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzEzMWYzOCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjMGIxMjIyJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNjBhMTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgdGhpcy5zaW1zW3RoaXMuYWN0aXZlU2NlbmFyaW9dLnJlbmRlcihjdHgsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCB0aGlzLnNob3dMaW5rcyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgICBpZiAodGhpcy5sYXN0VGltZXN0YW1wID09PSAwKSB7XG4gICAgICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IG5vdztcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJhd0R0ID0gKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwO1xuICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gbm93O1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1heCgwLjAwMSwgTWF0aC5taW4oMC4wNSwgcmF3RHQpKTtcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNpbSA9IHRoaXMuc2ltc1t0aGlzLmFjdGl2ZVNjZW5hcmlvXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHNpbS5nZXRIYXJtb255KCkgKiAxMDApLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXIueCksIHk6IE1hdGgucm91bmQodGhpcy5wb2ludGVyLnkpIH0sXG4gICAgICBzY2VuYXJpbzogdGhpcy5hY3RpdmVTY2VuYXJpbyxcbiAgICAgIGhhcm1vbnk6IE51bWJlcihzaW0uZ2V0SGFybW9ueSgpLnRvRml4ZWQoMykpLFxuICAgICAgYWdlbnRDb3VudDogc2ltLmdldEFnZW50Q291bnQoKSxcbiAgICAgIHNob3dMaW5rczogdGhpcy5zaG93TGlua3MsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIGd1aWRlT3BlbjogdGhpcy5ndWlkZU9wZW4sXG4gICAgICBydWxlczogeyAuLi50aGlzLnJ1bGVzQnlTY2VuYXJpb1t0aGlzLmFjdGl2ZVNjZW5hcmlvXSB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJGcmFtZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0KCkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNldFNjZW5hcmlvKGlkOiBTY2VuYXJpb0lkLCBzaG93R3VpZGUgPSBmYWxzZSkge1xuICAgICAgICBzZWxmLnNldFNjZW5hcmlvKGlkLCBzaG93R3VpZGUpO1xuICAgICAgfSxcbiAgICAgIHNldFJ1bGUoa2V5OiBzdHJpbmcsIHZhbHVlOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZXRSdWxlKGtleSwgdmFsdWUsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVMaW5rcygpIHtcbiAgICAgICAgc2VsZi50b2dnbGVMaW5rcyhmYWxzZSk7XG4gICAgICB9LFxuICAgICAgcmVzZXRTY2VuYXJpbyhwcmVzZXQ/OiBzdHJpbmcpIHtcbiAgICAgICAgc2VsZi5yZXNldFNjZW5hcmlvKHByZXNldCk7XG4gICAgICB9LFxuICAgICAgb3Blbkd1aWRlKGlkPzogc3RyaW5nKSB7XG4gICAgICAgIHNlbGYub3Blbkd1aWRlKGlkID8/IHNlbGYuYWN0aXZlU2NlbmFyaW8pO1xuICAgICAgfSxcbiAgICAgIGNsb3NlR3VpZGUoKSB7XG4gICAgICAgIHNlbGYuY2xvc2VHdWlkZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBmb250IGxvYWRpbmcgZmFpbHNcbiAgICB9XG4gIH1cbiAgbmV3IFRpbnlSdWxlc0FwcCgpO1xufVxuXG5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9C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
