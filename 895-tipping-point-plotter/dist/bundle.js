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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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
  var SoundEngine = class {
    audio;
    unlocked = false;
    bgmStarted = false;
    bgmLoaded = false;
    lastDropTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "tipping_point_plotter_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          ambient: "assets/audio/ambient_pond.mp3"
        });
        this.bgmLoaded = res.loaded.includes("ambient");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.audio.unlock();
        this.unlocked = true;
      }
      if (!this.bgmStarted && this.bgmLoaded) {
        this.audio.playBgm("ambient", { loop: true, volume: 0.34, fadeMs: 1200 });
        this.bgmStarted = true;
      }
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getSfxBus() {
      if (this.audio.isMuted()) return null;
      if (!this.unlocked) {
        this.audio.unlock();
        this.unlocked = true;
      }
      const ctx = this.audio.context;
      const gain = this.audio.sfxGain;
      if (!ctx || !gain) return null;
      return { ctx, gain };
    }
    /** Gentle water droplet pop when moving prediction marker */
    playWaterPop(pitchNormalized = 0.5) {
      const nowMs = performance.now();
      if (nowMs - this.lastDropTime < 55) return;
      this.lastDropTime = nowMs;
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      const baseFreq = 290 + Math.max(0, Math.min(1, pitchNormalized)) * 320;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, t + 0.085);
      env.gain.setValueAtTime(1e-3, t);
      env.gain.linearRampToValueAtTime(0.16, t + 0.012);
      env.gain.exponentialRampToValueAtTime(8e-4, t + 0.11);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.12);
    }
    /** Crisp vector toggle click for Linear / Log Scale */
    playScaleToggle(toLog) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      const startF = toLog ? 380 : 560;
      const endF = toLog ? 640 : 360;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.12);
      env.gain.setValueAtTime(1e-3, t);
      env.gain.linearRampToValueAtTime(0.18, t + 0.015);
      env.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.15);
    }
    /** Radar ping when simulation starts or crosses the threshold */
    playRadarPing(high = false) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(high ? 880 : 523.25, t);
      osc.frequency.exponentialRampToValueAtTime(high ? 1318.5 : 659.25, t + 0.18);
      env.gain.setValueAtTime(1e-3, t);
      env.gain.linearRampToValueAtTime(0.22, t + 0.015);
      env.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.45);
    }
    /** Cheerful marimba/bell chime chord for accurate predictions */
    playAccuracyChime(accuracy) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const notes = accuracy >= 85 ? [523.25, 659.25, 783.99, 1046.5] : accuracy >= 60 ? [440, 554.37, 659.25] : [392, 440, 523.25];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.085;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(1e-3, start);
        env.gain.linearRampToValueAtTime(0.18, start + 0.018);
        env.gain.exponentialRampToValueAtTime(8e-4, start + 0.55);
        osc.connect(env);
        env.connect(gain);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }
    /** Serene ascending sparkle arpeggio for Ecosystem Milestone unlocks */
    playMilestoneFanfare() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.07;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(1e-3, start);
        env.gain.linearRampToValueAtTime(0.15, start + 0.02);
        env.gain.exponentialRampToValueAtTime(8e-4, start + 0.65);
        osc.connect(env);
        env.connect(gain);
        osc.start(start);
        osc.stop(start + 0.68);
      });
    }
  };

  // src/data.ts
  var SCENARIOS = [
    {
      id: "lily-pond",
      index: 0,
      shortTitle: "1. Lily Pond",
      title: "Lily-Pond Surprise",
      badge: "Tutorial",
      isTutorial: true,
      prompt: "Lily pads double every day and cover 100% of the pond on Day 30. On what day was the pond half full (50%)?",
      unitSingular: "Day",
      unitPlural: "Days",
      yUnitLabel: "Pond Coverage",
      xMin: 0,
      xMax: 31,
      defaultGuessX: 15,
      // At x = 30, y = 100%. So y(x) = 100 * 2^(x - 30).
      yStart: 100 * Math.pow(2, -30),
      doublingPeriod: 1,
      targetY: 50,
      trueTippingX: 29,
      yMax: 100,
      yLogMin: 0.01,
      linearSlope: 100 / 30,
      linearStart: 0,
      linearLabel: "Linear Guess (+3.3%/day)",
      expLabel: "Doubling Lily Pads",
      timeLimitSec: 0,
      postSimConcept: "doubling-time",
      debriefExplanation: "Because the lily pads double every single day, going from 50% (half full) to 100% (completely full) takes just ONE final day! That means the pond hits 50% on Day 29\u2014even though it looked less than 2% full back on Day 24.",
      debriefTakeaway: "Why our brains get tricked: We naturally picture steady, straight-line growth (guessing Day 15). Exponential growth hides quietly, then fills the whole pond in the last few doublings.",
      theme: "pond",
      formatY: (v) => {
        if (v <= 0) return "0%";
        if (v >= 10) return `${Math.round(v)}%`;
        if (v >= 1) return `${v.toFixed(1)}%`;
        if (v >= 0.01) return `${v.toFixed(2)}%`;
        return "<0.01%";
      }
    },
    {
      id: "viral-spread",
      index: 1,
      shortTitle: "2. Viral Spread",
      title: "Viral Spread Threshold",
      badge: "Health Lab",
      isTutorial: false,
      prompt: "A seasonal flu starts at 10 cases on Day 0 and doubles every 3 days. Local clinic capacity is 1,280 cases. On what day does it hit that tipping point?",
      unitSingular: "Day",
      unitPlural: "Days",
      yUnitLabel: "Active Cases",
      xMin: 0,
      xMax: 25,
      defaultGuessX: 12,
      // 10 * 2^(x/3) = 1280 => 2^(x/3) = 128 = 2^7 => x = 21
      yStart: 10,
      doublingPeriod: 3,
      targetY: 1280,
      trueTippingX: 21,
      yMax: 2400,
      yLogMin: 10,
      linearSlope: 32,
      linearStart: 10,
      linearLabel: "Linear Trend (+32/day)",
      expLabel: "Doubling Cases (every 3d)",
      timeLimitSec: 45,
      introConcept: "tipping-point",
      debriefExplanation: "Starting from 10 cases, seven doublings reach 1,280 (10 \u2192 20 \u2192 40 \u2192 80 \u2192 160 \u2192 320 \u2192 640 \u2192 1,280). At 3 days per doubling, 7 \xD7 3 = Day 21!",
      debriefTakeaway: "Real-World Link: Acting just 3 days earlier cuts the peak in half. In public health, recognizing doubling time early gives communities time to prepare before hospitals overflow.",
      theme: "viral",
      formatY: (v) => {
        if (v >= 1e3) return `${(v / 1e3).toFixed(1)}k`;
        return `${Math.round(v)}`;
      }
    },
    {
      id: "solar-breakthrough",
      index: 2,
      shortTitle: "3. Solar Grid",
      title: "Solar-Panel Breakthrough",
      badge: "Clean Tech",
      isTutorial: false,
      prompt: "Solar manufacturing doubles every 2 years, starting at 2% of grid power in Year 0. Try the Log Scale! In what year does solar cross 64% of the grid?",
      unitSingular: "Year",
      unitPlural: "Years",
      yUnitLabel: "Grid Share",
      xMin: 0,
      xMax: 12,
      defaultGuessX: 6,
      // 2 * 2^(x/2) = 64 => 2^(x/2) = 32 = 2^5 => x = 10
      yStart: 2,
      doublingPeriod: 2,
      targetY: 64,
      trueTippingX: 10,
      yMax: 100,
      yLogMin: 1,
      linearSlope: 4,
      linearStart: 2,
      linearLabel: "Linear Forecast (+4%/yr)",
      expLabel: "Doubling Solar (every 2y)",
      timeLimitSec: 45,
      introConcept: "log-scale",
      debriefExplanation: "Going from 2% to 64% takes five doublings (2% \u2192 4% \u2192 8% \u2192 16% \u2192 32% \u2192 64%). At 2 years per doubling, 5 \xD7 2 = Year 10! On a Log Scale, that curve becomes a ruler-straight line.",
      debriefTakeaway: "Real-World Link: Forecasters often underestimate clean tech like solar panels and batteries when they are only 2% of the market\u2014forgetting that steady doubling turns a niche into the majority fast.",
      theme: "solar",
      formatY: (v) => `${Math.round(v)}%`
    },
    {
      id: "compound-growth",
      index: 3,
      shortTitle: "4. Compound",
      title: "Compound Growth Vault",
      badge: "Life Skills",
      isTutorial: false,
      prompt: "You invest $100 in a fund that doubles every 7 years (vs. adding $100 linearly every 7 years). In what year does your $100 reach $1,600?",
      unitSingular: "Year",
      unitPlural: "Years",
      yUnitLabel: "Savings ($)",
      xMin: 0,
      xMax: 35,
      defaultGuessX: 18,
      // 100 * 2^(x/7) = 1600 => 2^(x/7) = 16 = 2^4 => x = 28
      yStart: 100,
      doublingPeriod: 7,
      targetY: 1600,
      trueTippingX: 28,
      yMax: 3200,
      yLogMin: 100,
      linearSlope: 100 / 7,
      linearStart: 100,
      linearLabel: "Linear Saving (+$100/7y)",
      expLabel: "Compound Growth (2x/7y)",
      timeLimitSec: 45,
      introConcept: "compound-growth",
      debriefExplanation: "Four doublings turn $100 into $1,600 ($100 \u2192 $200 \u2192 $400 \u2192 $800 \u2192 $1,600). At 7 years per doubling, 4 \xD7 7 = Year 28\u2014more than 3\xD7 higher than linear saving ($500)!",
      debriefTakeaway: "Real-World Link (Rule of 72): Divide 72 by an annual interest rate to estimate doubling time (e.g., 72 \xF7 10% \u2248 7 years). Starting early gives your savings extra doublings at the end!",
      theme: "compound",
      formatY: (v) => `$${Math.round(v).toLocaleString("en-US")}`
    }
  ];
  var CONCEPT_CARDS = {
    "doubling-time": {
      id: "doubling-time",
      eyebrow: "Core Concept \u2022 Doubling Time",
      title: "What Is Doubling Time?",
      body: "Doubling time is how long it takes for a quantity to grow to twice its size. Unlike linear growth (adding the same amount each step), doubling multiplies by 2 every period.",
      analogy: "Everyday Tip: In any doubling process, the final doubling adds as much as ALL previous steps combined!"
    },
    "tipping-point": {
      id: "tipping-point",
      eyebrow: "Core Concept \u2022 Tipping Point",
      title: "Spotting the Tipping Point",
      body: "A tipping point is the moment a quiet, slow-looking trend suddenly crosses a big threshold\u2014like clinic capacity, a pond rim, or majority adoption.",
      analogy: "Everyday Tip: Count how many times the starting number must double to reach the target, then multiply by the doubling time."
    },
    "log-scale": {
      id: "log-scale",
      eyebrow: "Tool Unlocked \u2022 Logarithmic Scale",
      title: "Why Use a Log Scale?",
      body: "On a normal (Linear) graph, exponential growth looks flat and then shoots straight up like a wall. On a Log Scale, each grid line multiplies by 10\u2014turning any steady doubling curve into a straight, easy-to-predict line!",
      analogy: 'Try tapping "Log Scale" at the bottom of the plotter to watch the curve straighten out in real time.'
    },
    "compound-growth": {
      id: "compound-growth",
      eyebrow: "Life Skill \u2022 Compound Growth",
      title: "Interest Earning Interest",
      body: "Compound growth happens when your gains earn their own gains. Over decades, the last one or two doublings create most of the total value\u2014just like the final days of the lily pond.",
      analogy: "Parent & Student Tip: The same math applies in reverse to high-interest debt\u2014knowing doubling time helps you stay on the right side of the curve!"
    }
  };
  var ECOSYSTEM_MILESTONES = [
    {
      id: "glowing-lily",
      name: "Glowing Lily",
      icon: "\u{1FAB7}",
      requiredScore: 100,
      description: "Bioluminescent emerald-gold lilies illuminate the pond."
    },
    {
      id: "dragonfly",
      name: "Emerald Dragonfly",
      icon: "\u{1FAB0}",
      requiredScore: 300,
      description: "A shimmering turquoise dragonfly glides above the water."
    },
    {
      id: "lotus-bloom",
      name: "Radiant Lotus",
      icon: "\u{1F338}",
      requiredScore: 550,
      description: "A serene pearl-pink lotus opens at the heart of the sanctuary."
    },
    {
      id: "kingfisher",
      name: "River Kingfisher",
      icon: "\u{1F426}",
      requiredScore: 800,
      description: "A sleek teal-and-amber kingfisher perches on the pond reeds."
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    ecosystemScore: 0,
    unlockedScenarios: ["lily-pond"],
    completedScenarios: [],
    bestAccuracy: {},
    seenConcepts: [],
    unlockedMilestones: []
  };
  function evalExponential(scenario, x) {
    return scenario.yStart * Math.pow(2, x / scenario.doublingPeriod);
  }
  function evalLinear(scenario, x) {
    return scenario.linearStart + scenario.linearSlope * x;
  }

  // src/renderer.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  var PlotterRenderer = class {
    pads = [];
    constructor() {
      this.initLilyPads();
    }
    initLilyPads() {
      const rand = seededRandom(8952026);
      const totalPads = 135;
      this.pads = [];
      for (let i = 0; i < totalPads; i++) {
        const frac = i / (totalPads - 1);
        const goldenAngle = i * 2.39996323 + (rand() - 0.5) * 0.25;
        const baseR = frac <= 0.82 ? Math.sqrt(frac / 0.82) * 0.92 : 0.94 + (frac - 0.82) / 0.18 * 0.3;
        this.pads.push({
          angle: goldenAngle,
          radius: baseR,
          size: 0.085 + rand() * 0.065,
          notchAngle: rand() * Math.PI * 2,
          shade: rand(),
          appearAt: frac * 1.18
        });
      }
    }
    computeLayout(width, height, topClearance, bottomClearance) {
      const padX = width < 640 ? 10 : 18;
      const gap = width < 640 ? 10 : 14;
      const availTop = Math.max(12, topClearance);
      const availBottom = Math.max(12, bottomClearance);
      const availH = Math.max(180, height - availTop - availBottom);
      const availW = Math.max(240, width - padX * 2);
      const isPortrait = width < height * 1.05;
      let plotPanel;
      let pondPanel;
      if (isPortrait) {
        const pondH = Math.round(availH * 0.39);
        const plotH = Math.max(150, availH - pondH - gap);
        pondPanel = { x: padX, y: availTop, w: availW, h: pondH };
        plotPanel = { x: padX, y: availTop + pondH + gap, w: availW, h: plotH };
      } else {
        const plotW = Math.round((availW - gap) * 0.6);
        const pondW = availW - gap - plotW;
        plotPanel = { x: padX, y: availTop, w: plotW, h: availH };
        pondPanel = { x: padX + plotW + gap, y: availTop, w: pondW, h: availH };
      }
      const leftAxisPad = width < 640 ? 48 : 58;
      const rightAxisPad = width < 640 ? 16 : 24;
      const topPlotPad = width < 640 ? 34 : 42;
      const bottomPlotPad = width < 640 ? 34 : 40;
      const plotInner = {
        x: plotPanel.x + leftAxisPad,
        y: plotPanel.y + topPlotPad,
        w: Math.max(100, plotPanel.w - leftAxisPad - rightAxisPad),
        h: Math.max(80, plotPanel.h - topPlotPad - bottomPlotPad)
      };
      return { width, height, isPortrait, plotPanel, plotInner, pondPanel };
    }
    xToCanvas(scenario, plot, x) {
      const t = (x - scenario.xMin) / (scenario.xMax - scenario.xMin);
      return plot.x + clamp(t, 0, 1) * plot.w;
    }
    canvasToX(scenario, plot, px) {
      const t = clamp((px - plot.x) / plot.w, 0, 1);
      return Math.round(scenario.xMin + t * (scenario.xMax - scenario.xMin));
    }
    yToCanvas(scenario, plot, val, scaleMorph) {
      const linNorm = clamp(val / scenario.yMax, 0, 1.08);
      const logMin = Math.log10(scenario.yLogMin);
      const logMax = Math.log10(scenario.yMax);
      const clampedVal = Math.max(val, scenario.yLogMin * 0.85);
      const logNorm = clamp((Math.log10(clampedVal) - logMin) / (logMax - logMin), 0, 1.08);
      const norm = lerp(linNorm, logNorm, scaleMorph);
      return plot.y + plot.h - norm * plot.h;
    }
    render(ctx, layout, scenario, state, elapsedSec, pulseAlpha) {
      const { width, height } = layout;
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, "#0b2621");
      bgGrad.addColorStop(0.55, "#061714");
      bgGrad.addColorStop(1, "#030c0a");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.strokeStyle = "rgba(52, 245, 165, 0.035)";
      ctx.lineWidth = 1;
      const bgStep = 48;
      for (let gx = bgStep; gx < width; gx += bgStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = bgStep; gy < height; gy += bgStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
      ctx.restore();
      this.renderPlotPanel(ctx, layout, scenario, state, elapsedSec, pulseAlpha);
      this.renderPondPanel(ctx, layout, scenario, state, elapsedSec);
    }
    drawPanelFrame(ctx, rect, title, rightTag) {
      ctx.save();
      this.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
      const panelGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
      panelGrad.addColorStop(0, "rgba(8, 30, 25, 0.88)");
      panelGrad.addColorStop(1, "rgba(4, 18, 15, 0.92)");
      ctx.fillStyle = panelGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(52, 245, 165, 0.28)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      const b = 12;
      ctx.strokeStyle = "rgba(52, 245, 165, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rect.x + 1, rect.y + b + 6);
      ctx.lineTo(rect.x + 1, rect.y + 6);
      ctx.quadraticCurveTo(rect.x + 1, rect.y + 1, rect.x + 6, rect.y + 1);
      ctx.lineTo(rect.x + b + 6, rect.y + 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.w - b - 6, rect.y + 1);
      ctx.lineTo(rect.x + rect.w - 6, rect.y + 1);
      ctx.quadraticCurveTo(rect.x + rect.w - 1, rect.y + 1, rect.x + rect.w - 1, rect.y + 6);
      ctx.lineTo(rect.x + rect.w - 1, rect.y + b + 6);
      ctx.stroke();
      ctx.font = '700 12px "ChakraPetch", sans-serif';
      ctx.fillStyle = "#6ee7b7";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(title.toUpperCase(), rect.x + 14, rect.y + 17);
      if (rightTag) {
        ctx.font = '700 11px "ChakraPetch", sans-serif';
        ctx.fillStyle = "#99d5c0";
        ctx.textAlign = "right";
        ctx.fillText(rightTag, rect.x + rect.w - 14, rect.y + 17);
      }
      ctx.restore();
    }
    renderPlotPanel(ctx, layout, scenario, state, elapsedSec, pulseAlpha) {
      const { plotPanel, plotInner } = layout;
      const scaleLabel = state.scaleMorph > 0.5 ? "LOGARITHMIC Y-AXIS" : "LINEAR Y-AXIS";
      this.drawPanelFrame(ctx, plotPanel, "Coordinate Radar Plotter", scaleLabel);
      ctx.save();
      ctx.fillStyle = "rgba(3, 14, 12, 0.55)";
      ctx.fillRect(plotInner.x, plotInner.y, plotInner.w, plotInner.h);
      this.drawYGrid(ctx, scenario, plotInner, state.scaleMorph);
      this.drawXGrid(ctx, scenario, plotInner);
      const targetPy = this.yToCanvas(scenario, plotInner, scenario.targetY, state.scaleMorph);
      if (targetPy >= plotInner.y - 4 && targetPy <= plotInner.y + plotInner.h + 4) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "rgba(252, 211, 77, 0.82)";
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(plotInner.x, targetPy);
        ctx.lineTo(plotInner.x + plotInner.w, targetPy);
        ctx.stroke();
        ctx.setLineDash([]);
        const label = `Target: ${scenario.formatY(scenario.targetY)}`;
        ctx.font = '700 11px "ChakraPetch", sans-serif';
        const tw = ctx.measureText(label).width + 14;
        const lx = plotInner.x + 8;
        const ly = clamp(targetPy - 12, plotInner.y + 12, plotInner.y + plotInner.h - 14);
        this.roundRect(ctx, lx, ly - 10, tw, 20, 6);
        ctx.fillStyle = "rgba(18, 28, 12, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(252, 211, 77, 0.7)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, lx + 7, ly);
        ctx.restore();
      }
      const isTitleDemo = state.screen === "title";
      const drawMaxX = isTitleDemo ? elapsedSec * 5.2 % (scenario.xMax + 5) : state.simulating || state.simFinished ? state.simCurrentX : scenario.xMin + (scenario.xMax - scenario.xMin) * 0.14;
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotInner.x, plotInner.y - 6, plotInner.w, plotInner.h + 12);
      ctx.clip();
      this.drawCurve(
        ctx,
        scenario,
        plotInner,
        state.scaleMorph,
        isTitleDemo || state.simulating || state.simFinished ? Math.min(drawMaxX, scenario.xMax) : scenario.xMax,
        (x) => evalLinear(scenario, x),
        "#fb923c",
        "rgba(251, 146, 60, 0.08)",
        2.2,
        true
      );
      this.drawCurve(
        ctx,
        scenario,
        plotInner,
        state.scaleMorph,
        Math.min(drawMaxX, scenario.xMax),
        (x) => evalExponential(scenario, x),
        "#34f5a5",
        "rgba(52, 245, 165, 0.16)",
        3.2,
        false
      );
      const clampedDrawX = clamp(drawMaxX, scenario.xMin, scenario.xMax);
      const tipY = evalExponential(scenario, clampedDrawX);
      const tipPx = this.xToCanvas(scenario, plotInner, clampedDrawX);
      const tipPy = this.yToCanvas(scenario, plotInner, tipY, state.scaleMorph);
      if (isTitleDemo || state.simulating || state.simFinished) {
        const haloR = 10 + Math.sin(elapsedSec * 7) * 3;
        const glow = ctx.createRadialGradient(tipPx, tipPy, 1, tipPx, tipPy, haloR * 2);
        glow.addColorStop(0, "rgba(52, 245, 165, 0.95)");
        glow.addColorStop(0.5, "rgba(52, 245, 165, 0.35)");
        glow.addColorStop(1, "rgba(52, 245, 165, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(tipPx, tipPy, haloR * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ecfdf5";
        ctx.beginPath();
        ctx.arc(tipPx, tipPy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (!isTitleDemo) {
        const guessPx = this.xToCanvas(scenario, plotInner, state.player.predictionX);
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(guessPx, plotInner.y);
        ctx.lineTo(guessPx, plotInner.y + plotInner.h);
        ctx.stroke();
        ctx.setLineDash([]);
        const pinR = 8 + Math.sin(elapsedSec * 4) * 1.5;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(guessPx, targetPy, pinR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.arc(guessPx, targetPy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        const guessLabel = `${scenario.unitSingular} ${state.player.predictionX}`;
        ctx.font = '700 12px "ChakraPetch", sans-serif';
        const gw = ctx.measureText(guessLabel).width + 14;
        const gx = clamp(guessPx - gw / 2, plotInner.x + 2, plotInner.x + plotInner.w - gw - 2);
        const gy = clamp(targetPy - 30, plotInner.y + 4, plotInner.y + plotInner.h - 26);
        this.roundRect(ctx, gx, gy, gw, 22, 7);
        ctx.fillStyle = "rgba(7, 36, 48, 0.94)";
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(guessLabel, gx + gw / 2, gy + 11);
        if (scenario.isTutorial && !state.simulating && !state.simFinished) {
          const isNarrow = plotInner.w < 460;
          const hintText = isNarrow ? "Tap or drag grid to predict" : "Tap or drag on the grid to place your prediction";
          ctx.font = '400 12px "VarelaRound", sans-serif';
          const hw = ctx.measureText(hintText).width + 20;
          const hx = plotInner.x + (plotInner.w - hw) / 2;
          const hy = isNarrow ? plotInner.y + plotInner.h - 34 : plotInner.y + 10;
          this.roundRect(ctx, hx, hy, hw, 24, 12);
          ctx.fillStyle = "rgba(8, 38, 30, 0.88)";
          ctx.fill();
          ctx.strokeStyle = "rgba(52, 245, 165, 0.55)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#ecfdf5";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(hintText, plotInner.x + plotInner.w / 2, hy + 12);
        }
        if ((state.simulating || state.simFinished) && state.simCurrentX >= scenario.trueTippingX) {
          const truePx = this.xToCanvas(scenario, plotInner, scenario.trueTippingX);
          if (pulseAlpha > 0.01) {
            ctx.strokeStyle = `rgba(52, 245, 165, ${pulseAlpha.toFixed(2)})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(truePx, targetPy, 10 + (1 - pulseAlpha) * 38, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = "#34f5a5";
          ctx.strokeStyle = "#031510";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(truePx, targetPy - 9);
          ctx.lineTo(truePx + 9, targetPy);
          ctx.lineTo(truePx, targetPy + 9);
          ctx.lineTo(truePx - 9, targetPy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          const actualLabel = `Actual: ${scenario.unitSingular} ${scenario.trueTippingX}`;
          ctx.font = '700 11px "ChakraPetch", sans-serif';
          const aw = ctx.measureText(actualLabel).width + 14;
          const ax = clamp(truePx - aw / 2, plotInner.x + 2, plotInner.x + plotInner.w - aw - 2);
          const ay = clamp(targetPy + 14, plotInner.y + 4, plotInner.y + plotInner.h - 24);
          this.roundRect(ctx, ax, ay, aw, 20, 6);
          ctx.fillStyle = "rgba(5, 34, 24, 0.95)";
          ctx.fill();
          ctx.strokeStyle = "#34f5a5";
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.fillStyle = "#34f5a5";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(actualLabel, ax + aw / 2, ay + 10);
        }
        ctx.restore();
      }
      this.drawPlotLegend(ctx, plotInner, scenario);
      ctx.restore();
    }
    drawYGrid(ctx, scenario, plot, scaleMorph) {
      ctx.save();
      ctx.font = '700 10px "ChakraPetch", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      if (scaleMorph < 0.98) {
        const alpha = 1 - scaleMorph;
        const steps = 4;
        for (let i = 0; i <= steps; i++) {
          const val = scenario.yMax / steps * i;
          const py = this.yToCanvas(scenario, plot, val, scaleMorph);
          if (py < plot.y - 2 || py > plot.y + plot.h + 2) continue;
          ctx.strokeStyle = `rgba(52, 245, 165, ${(0.11 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(plot.x, py);
          ctx.lineTo(plot.x + plot.w, py);
          ctx.stroke();
          ctx.fillStyle = `rgba(153, 213, 192, ${(0.85 * alpha).toFixed(3)})`;
          ctx.fillText(scenario.formatY(val), plot.x - 7, py);
        }
      }
      if (scaleMorph > 0.02) {
        const alpha = scaleMorph;
        const minPow = Math.ceil(Math.log10(scenario.yLogMin));
        const maxPow = Math.floor(Math.log10(scenario.yMax));
        for (let p = minPow; p <= maxPow; p++) {
          const val = Math.pow(10, p);
          const py = this.yToCanvas(scenario, plot, val, scaleMorph);
          if (py < plot.y - 2 || py > plot.y + plot.h + 2) continue;
          ctx.strokeStyle = `rgba(52, 245, 165, ${(0.16 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(plot.x, py);
          ctx.lineTo(plot.x + plot.w, py);
          ctx.stroke();
          ctx.fillStyle = `rgba(110, 231, 183, ${(0.95 * alpha).toFixed(3)})`;
          ctx.fillText(scenario.formatY(val), plot.x - 7, py);
        }
      }
      ctx.strokeStyle = "rgba(52, 245, 165, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(plot.x, plot.y);
      ctx.lineTo(plot.x, plot.y + plot.h);
      ctx.lineTo(plot.x + plot.w, plot.y + plot.h);
      ctx.stroke();
      ctx.restore();
    }
    drawXGrid(ctx, scenario, plot) {
      ctx.save();
      ctx.font = '700 10px "ChakraPetch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const span = scenario.xMax - scenario.xMin;
      const step = span <= 14 ? 2 : span <= 26 ? 5 : 5;
      for (let x = scenario.xMin; x <= scenario.xMax; x += step) {
        const px = this.xToCanvas(scenario, plot, x);
        ctx.strokeStyle = "rgba(52, 245, 165, 0.09)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, plot.y);
        ctx.lineTo(px, plot.y + plot.h);
        ctx.stroke();
        ctx.fillStyle = "#99d5c0";
        ctx.fillText(`${x}`, px, plot.y + plot.h + 6);
      }
      ctx.fillStyle = "#6ee7b7";
      ctx.textAlign = "right";
      ctx.fillText(scenario.unitPlural.toUpperCase(), plot.x + plot.w, plot.y + plot.h + 20);
      ctx.restore();
    }
    drawCurve(ctx, scenario, plot, scaleMorph, maxX, fn, strokeColor, fillColor, lineWidth, dashed) {
      if (maxX <= scenario.xMin) return;
      const samples = 110;
      ctx.save();
      ctx.beginPath();
      let firstPx = 0;
      let lastPx = 0;
      for (let i = 0; i <= samples; i++) {
        const x = scenario.xMin + (maxX - scenario.xMin) * i / samples;
        const y = fn(x);
        const px = this.xToCanvas(scenario, plot, x);
        const py = this.yToCanvas(scenario, plot, y, scaleMorph);
        if (i === 0) {
          firstPx = px;
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
        lastPx = px;
      }
      if (!dashed) {
        ctx.save();
        ctx.lineTo(lastPx, plot.y + plot.h);
        ctx.lineTo(firstPx, plot.y + plot.h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, plot.y, 0, plot.y + plot.h);
        grad.addColorStop(0, fillColor);
        grad.addColorStop(1, "rgba(16, 185, 129, 0.01)");
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }
      if (dashed) {
        ctx.setLineDash([6, 5]);
      } else {
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
    }
    drawPlotLegend(ctx, plot, scenario) {
      if (plot.w < 240) return;
      ctx.save();
      const x = plot.x + plot.w - 8;
      const y = plot.y + 12;
      ctx.font = '400 11px "VarelaRound", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#d1fae5";
      ctx.fillText(scenario.expLabel, x, y);
      const expW = ctx.measureText(scenario.expLabel).width;
      ctx.fillStyle = "#34f5a5";
      ctx.beginPath();
      ctx.arc(x - expW - 9, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fed7aa";
      ctx.fillText(scenario.linearLabel, x, y + 16);
      const linW = ctx.measureText(scenario.linearLabel).width;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(x - linW - 9, y + 16, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    renderPondPanel(ctx, layout, scenario, state, elapsedSec) {
      const { pondPanel } = layout;
      const themeTitle = scenario.theme === "pond" ? "Live Emerald Pond" : scenario.theme === "viral" ? "Bio-Threshold Sanctuary" : scenario.theme === "solar" ? "Solar Lily Sanctuary" : "Compound Sanctuary";
      this.drawPanelFrame(
        ctx,
        pondPanel,
        themeTitle,
        `${state.unlockedMilestones.length}/${ECOSYSTEM_MILESTONES.length} UNLOCKS`
      );
      ctx.save();
      const headerH = 28;
      const footerH = pondPanel.h < 190 ? 34 : 52;
      const cx = pondPanel.x + pondPanel.w * 0.5;
      const cy = pondPanel.y + headerH + (pondPanel.h - headerH - footerH) * 0.5;
      const rx = Math.min(pondPanel.w * 0.41, (pondPanel.h - headerH - footerH) * 0.44);
      const ry = rx * 0.86;
      ctx.beginPath();
      this.roundRect(ctx, pondPanel.x + 2, pondPanel.y + 24, pondPanel.w - 4, pondPanel.h - 26, 14);
      ctx.clip();
      const bankGrad = ctx.createRadialGradient(cx, cy, rx * 0.65, cx, cy, rx * 1.32);
      bankGrad.addColorStop(0, "rgba(16, 185, 129, 0.25)");
      bankGrad.addColorStop(0.7, "rgba(6, 42, 34, 0.35)");
      bankGrad.addColorStop(1, "rgba(4, 18, 15, 0)");
      ctx.fillStyle = bankGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 1.32, ry * 1.32, 0, 0, Math.PI * 2);
      ctx.fill();
      const waterGrad = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, rx * 0.1, cx, cy, rx);
      waterGrad.addColorStop(0, "#0f5e53");
      waterGrad.addColorStop(0.65, "#093c36");
      waterGrad.addColorStop(1, "#052420");
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(110, 231, 183, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const phase = (elapsedSec * 0.28 + i / 3) % 1;
        const alpha = (1 - phase) * 0.22;
        ctx.strokeStyle = `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * (0.2 + phase * 0.78), ry * (0.2 + phase * 0.78), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const isTitleDemo = state.screen === "title";
      const currentX = isTitleDemo ? elapsedSec * 5.2 % (scenario.xMax + 5) : state.simulating || state.simFinished ? state.simCurrentX : scenario.xMin;
      const currentY = evalExponential(scenario, Math.min(currentX, scenario.xMax));
      const fillRatio = scenario.id === "lily-pond" ? currentY / 100 : clamp(currentY / (scenario.targetY * 1.45), 0, 1.22);
      const activePadLimit = Math.max(4e-3, fillRatio);
      for (let i = 0; i < this.pads.length; i++) {
        const pad = this.pads[i];
        if (i > 0 && pad.appearAt > activePadLimit) continue;
        const popScale = i === 0 && fillRatio < 0.01 ? 0.45 : clamp((activePadLimit - pad.appearAt) * 8 + 0.35, 0.35, 1);
        const px = cx + Math.cos(pad.angle) * pad.radius * rx;
        const py = cy + Math.sin(pad.angle) * pad.radius * ry;
        const r = pad.size * rx * popScale;
        const bob = Math.sin(elapsedSec * 1.8 + i * 0.7) * 1.2;
        this.drawLilyPad(ctx, px, py + bob, r, pad.notchAngle, pad.shade, scenario.theme);
      }
      if (currentX >= scenario.trueTippingX && (isTitleDemo || state.simulating || state.simFinished)) {
        const auraColor = scenario.theme === "viral" ? "rgba(251, 146, 60, 0.55)" : scenario.theme === "solar" ? "rgba(252, 211, 77, 0.55)" : "rgba(52, 245, 165, 0.55)";
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      this.renderMilestonesInPond(ctx, cx, cy, rx, ry, state.unlockedMilestones, elapsedSec);
      const readoutY = pondPanel.y + pondPanel.h - footerH + 10;
      ctx.font = '700 13px "ChakraPetch", sans-serif';
      ctx.fillStyle = "#ecfdf5";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const shownX = Math.min(Math.round(currentX), scenario.xMax);
      const liveStatus = isTitleDemo || state.simulating || state.simFinished ? `${scenario.unitSingular} ${shownX}  \u2022  ${scenario.yUnitLabel}: ${scenario.formatY(currentY)}` : `Ready to simulate  \u2022  Target: ${scenario.formatY(scenario.targetY)}`;
      ctx.fillText(liveStatus, cx, readoutY);
      if (footerH >= 48) {
        const badgeY = readoutY + 21;
        const spacing = Math.min(92, (pondPanel.w - 24) / ECOSYSTEM_MILESTONES.length);
        const startX = cx - (ECOSYSTEM_MILESTONES.length - 1) * spacing / 2;
        ECOSYSTEM_MILESTONES.forEach((m, idx) => {
          const unlocked = state.unlockedMilestones.includes(m.id);
          const bx = startX + idx * spacing;
          const shortName = m.name.split(" ").pop() ?? m.name;
          ctx.font = '700 10px "ChakraPetch", sans-serif';
          ctx.fillStyle = unlocked ? "#fcd34d" : "rgba(153, 213, 192, 0.52)";
          ctx.textAlign = "center";
          ctx.fillText(`${m.icon} ${shortName}`, bx, badgeY);
        });
      }
      ctx.restore();
    }
    drawLilyPad(ctx, x, y, r, notchAngle, shade, theme) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(notchAngle);
      let fill = shade > 0.5 ? "#10b981" : "#059669";
      let stroke = "#6ee7b7";
      if (theme === "solar") {
        fill = shade > 0.55 ? "#10b981" : "#14b8a6";
        stroke = "#fde68a";
      } else if (theme === "compound") {
        fill = shade > 0.5 ? "#10b981" : "#0d9488";
        stroke = "#fcd34d";
      } else if (theme === "viral") {
        fill = shade > 0.65 ? "#f59e0b" : "#10b981";
        stroke = "#fed7aa";
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, 0.28, Math.PI * 2 - 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(0.8, r * 0.08);
      ctx.globalAlpha = 0.72;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.75, 0);
      ctx.stroke();
      ctx.restore();
    }
    renderMilestonesInPond(ctx, cx, cy, rx, ry, unlocked, t) {
      if (unlocked.includes("glowing-lily")) {
        const spots = [
          { dx: -0.45, dy: 0.28 },
          { dx: 0.42, dy: -0.25 },
          { dx: -0.15, dy: -0.48 }
        ];
        spots.forEach((s, i) => {
          const px = cx + s.dx * rx;
          const py = cy + s.dy * ry;
          const glowR = 11 + Math.sin(t * 2.5 + i * 1.4) * 3;
          const g = ctx.createRadialGradient(px, py, 1, px, py, glowR);
          g.addColorStop(0, "rgba(253, 224, 71, 0.95)");
          g.addColorStop(0.5, "rgba(52, 245, 165, 0.45)");
          g.addColorStop(1, "rgba(52, 245, 165, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, glowR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      if (unlocked.includes("lotus-bloom")) {
        const lx = cx - rx * 0.12;
        const ly = cy + ry * 0.08;
        const bloom = 1 + Math.sin(t * 1.6) * 0.06;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(bloom, bloom);
        const petals = 8;
        for (let p = 0; p < petals; p++) {
          ctx.save();
          ctx.rotate(p / petals * Math.PI * 2);
          ctx.fillStyle = p % 2 === 0 ? "#f9a8d4" : "#fbcfe8";
          ctx.beginPath();
          ctx.ellipse(0, -8, 4, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (unlocked.includes("dragonfly")) {
        const fx = cx + Math.sin(t * 0.9) * rx * 0.65;
        const fy = cy + Math.sin(t * 1.8) * ry * 0.35;
        const heading = Math.atan2(
          Math.cos(t * 1.8) * 1.8 * ry * 0.35,
          Math.cos(t * 0.9) * 0.9 * rx * 0.65
        );
        const wingFlap = Math.sin(t * 32) * 0.35;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(heading);
        ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
        ctx.beginPath();
        ctx.ellipse(-2, -7 - wingFlap * 4, 3.2, 8, -0.25, 0, Math.PI * 2);
        ctx.ellipse(-2, 7 + wingFlap * 4, 3.2, 8, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.fillStyle = "#34f5a5";
        ctx.beginPath();
        ctx.arc(6, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (unlocked.includes("kingfisher")) {
        const kx = cx + rx * 0.88;
        const ky = cy - ry * 0.52;
        const bob = Math.sin(t * 2.2) * 2.2;
        ctx.save();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(kx + 8, cy + ry * 0.6);
        ctx.quadraticCurveTo(kx + 12, ky + 18, kx + 2, ky + 6 + bob);
        ctx.stroke();
        ctx.translate(kx, ky + bob);
        ctx.fillStyle = "#06b6d4";
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 6.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.ellipse(-2, 3, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0891b2";
        ctx.beginPath();
        ctx.arc(-6, -5, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(-10, -5);
        ctx.lineTo(-19, -3);
        ctx.lineTo(-10, -2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ecfdf5";
        ctx.beginPath();
        ctx.arc(-7.5, -5.8, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }
  };

  // src/main.ts
  var SAVE_KEY = "tipping_point_plotter_save_v1";
  var TippingPointGame = class {
    canvas;
    ctx;
    renderer = new PlotterRenderer();
    sound = new SoundEngine();
    save = structuredClone(DEFAULT_SAVE);
    state;
    layout;
    elapsedSec = 0;
    pulseAlpha = 0;
    crossedTippingPoint = false;
    paused = false;
    isDraggingPlot = false;
    lastFrameMs = 0;
    rafId = 0;
    toastTimer = 0;
    pendingConceptAfterDebrief = null;
    lastGamepadStepMs = 0;
    // DOM Elements
    hudLayer;
    titleOverlay;
    scenarioTabsEl;
    promptBannerEl;
    promptTitleEl;
    promptTextEl;
    bottomBarEl;
    timerPillEl;
    timerValEl;
    scoreValEl;
    guessValEl;
    scaleLinearBtn;
    scaleLogBtn;
    simulateBtn;
    muteBtn;
    conceptModalEl;
    conceptEyebrowEl;
    conceptTitleEl;
    conceptBodyEl;
    conceptAnalogyEl;
    debriefModalEl;
    debriefEyebrowEl;
    debriefTitleEl;
    debriefGuessEl;
    debriefActualEl;
    debriefAccuracyEl;
    debriefExplanationEl;
    debriefTakeawayEl;
    debriefNextBtn;
    toastEl;
    toastIconEl;
    toastDescEl;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      const context = this.canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      const initialScenario = SCENARIOS[0];
      this.state = {
        screen: "title",
        score: 0,
        lives: 3,
        player: {
          predictionX: initialScenario.defaultGuessX,
          scaleMode: "linear",
          scenarioId: initialScenario.id
        },
        scenarioIndex: 0,
        simulating: false,
        simFinished: false,
        simCurrentX: 0,
        scaleMorph: 0,
        timeRemaining: 0,
        unlockedMilestones: [],
        unlockedScenarios: ["lily-pond"],
        lastAccuracy: 0,
        tutorialStep: 0
      };
      this.layout = this.renderer.computeLayout(window.innerWidth, window.innerHeight, 90, 74);
      this.bindDom();
      this.bindInput();
      this.exposeWindowHandle();
    }
    async init() {
      const [, loadedSave] = await Promise.all([
        document.fonts.ready.catch(() => void 0),
        this.hydrateSave(),
        this.sound.preload()
      ]);
      this.save = loadedSave;
      this.syncStateFromSave();
      const titleHint = document.getElementById("title-hint");
      if (titleHint && window.matchMedia("(pointer: coarse)").matches) {
        titleHint.textContent = "Tap or drag on the radar grid \u2022 Toggle Linear / Log Scale";
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
        intervalMs: 12e3,
        key: SAVE_KEY
      });
      this.resize();
      this.renderScenarioTabs();
      this.updateHud();
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame((now) => this.loop(now));
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
        const validIds = new Set(SCENARIOS.map((s) => s.id));
        const unlockedScenarios = Array.isArray(raw.unlockedScenarios) ? raw.unlockedScenarios.filter((id) => validIds.has(id)) : ["lily-pond"];
        if (!unlockedScenarios.includes("lily-pond")) unlockedScenarios.unshift("lily-pond");
        const validMilestones = new Set(ECOSYSTEM_MILESTONES.map((m) => m.id));
        const unlockedMilestones = Array.isArray(raw.unlockedMilestones) ? raw.unlockedMilestones.filter((id) => validMilestones.has(id)) : [];
        return {
          schemaVersion: 1,
          ecosystemScore: Number.isFinite(raw.ecosystemScore) ? Math.max(0, raw.ecosystemScore) : 0,
          unlockedScenarios,
          completedScenarios: Array.isArray(raw.completedScenarios) ? raw.completedScenarios.filter((id) => validIds.has(id)) : [],
          bestAccuracy: raw.bestAccuracy && typeof raw.bestAccuracy === "object" ? raw.bestAccuracy : {},
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
          unlockedMilestones
        };
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    syncStateFromSave() {
      this.state.score = this.save.ecosystemScore;
      this.state.unlockedScenarios = [...this.save.unlockedScenarios];
      this.state.unlockedMilestones = [...this.save.unlockedMilestones];
      this.checkMilestones(false);
    }
    persistSave() {
      void saveState(SAVE_KEY, this.save);
    }
    get currentScenario() {
      return SCENARIOS[this.state.scenarioIndex] ?? SCENARIOS[0];
    }
    bindDom() {
      this.hudLayer = document.getElementById("hud-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.scenarioTabsEl = document.getElementById("scenario-tabs");
      this.promptBannerEl = document.getElementById("prompt-banner");
      this.promptTitleEl = document.getElementById("prompt-title");
      this.promptTextEl = document.getElementById("prompt-text");
      this.bottomBarEl = document.getElementById("bottom-bar");
      this.timerPillEl = document.getElementById("timer-pill");
      this.timerValEl = document.getElementById("timer-val");
      this.scoreValEl = document.getElementById("score-val");
      this.guessValEl = document.getElementById("guess-val");
      this.scaleLinearBtn = document.getElementById("scale-linear-btn");
      this.scaleLogBtn = document.getElementById("scale-log-btn");
      this.simulateBtn = document.getElementById("simulate-btn");
      this.muteBtn = document.getElementById("mute-btn");
      this.conceptModalEl = document.getElementById("concept-modal");
      this.conceptEyebrowEl = document.getElementById("concept-eyebrow");
      this.conceptTitleEl = document.getElementById("concept-title");
      this.conceptBodyEl = document.getElementById("concept-body");
      this.conceptAnalogyEl = document.getElementById("concept-analogy");
      this.debriefModalEl = document.getElementById("debrief-modal");
      this.debriefEyebrowEl = document.getElementById("debrief-eyebrow");
      this.debriefTitleEl = document.getElementById("debrief-title");
      this.debriefGuessEl = document.getElementById("debrief-guess");
      this.debriefActualEl = document.getElementById("debrief-actual");
      this.debriefAccuracyEl = document.getElementById("debrief-accuracy");
      this.debriefExplanationEl = document.getElementById("debrief-explanation");
      this.debriefTakeawayEl = document.getElementById("debrief-takeaway");
      this.debriefNextBtn = document.getElementById("debrief-next-btn");
      this.toastEl = document.getElementById("milestone-toast");
      this.toastIconEl = document.getElementById("toast-icon");
      this.toastDescEl = document.getElementById("toast-desc");
      const startBtn = document.getElementById("start-btn");
      startBtn.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      document.getElementById("nudge-minus").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.setPrediction(this.state.player.predictionX - 1);
      });
      document.getElementById("nudge-plus").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.setPrediction(this.state.player.predictionX + 1);
      });
      this.scaleLinearBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.toggleScale("linear");
      });
      this.scaleLogBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.toggleScale("log");
      });
      this.simulateBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.startSimulation();
      });
      this.muteBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        const muted = this.sound.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      document.getElementById("glossary-btn").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        const s = this.currentScenario;
        const conceptId = s.introConcept ?? s.postSimConcept ?? "doubling-time";
        this.showConceptModal(conceptId, true);
      });
      document.getElementById("concept-ok-btn").addEventListener("click", () => {
        this.sound.playWaterPop(0.75);
        this.conceptModalEl.classList.add("hud-hidden");
      });
      document.getElementById("debrief-retry-btn").addEventListener("click", () => {
        this.sound.playWaterPop(0.5);
        this.debriefModalEl.classList.add("hud-hidden");
        this.resetCurrentScenario();
      });
      this.debriefNextBtn.addEventListener("click", () => {
        this.sound.playWaterPop(0.8);
        this.debriefModalEl.classList.add("hud-hidden");
        const pending = this.pendingConceptAfterDebrief;
        this.pendingConceptAfterDebrief = null;
        const nextIndex = this.state.scenarioIndex + 1;
        if (nextIndex < SCENARIOS.length) {
          this.selectScenario(SCENARIOS[nextIndex].id);
          if (pending && !this.save.seenConcepts.includes(pending)) {
            this.showConceptModal(pending, false);
          }
        } else {
          this.resetCurrentScenario();
        }
      });
    }
    bindInput() {
      window.addEventListener("resize", () => this.resize());
      const handlePointer = (e, isDown) => {
        if (this.state.screen !== "playing" || this.state.simulating) return;
        if (!this.conceptModalEl.classList.contains("hud-hidden")) return;
        if (!this.debriefModalEl.classList.contains("hud-hidden")) return;
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const { plotPanel, plotInner } = this.layout;
        const insidePlot = px >= plotPanel.x && px <= plotPanel.x + plotPanel.w && py >= plotPanel.y && py <= plotPanel.y + plotPanel.h;
        if (isDown && insidePlot) {
          this.sound.unlockAndStartBgm();
          this.isDraggingPlot = true;
          this.canvas.setPointerCapture?.(e.pointerId);
          const newX = this.renderer.canvasToX(this.currentScenario, plotInner, px);
          this.setPrediction(newX);
        } else if (!isDown && this.isDraggingPlot) {
          const newX = this.renderer.canvasToX(this.currentScenario, plotInner, px);
          this.setPrediction(newX);
        }
      };
      this.canvas.addEventListener("pointerdown", (e) => handlePointer(e, true));
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.isDraggingPlot) handlePointer(e, false);
      });
      const endDrag = () => {
        this.isDraggingPlot = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (this.state.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (!this.conceptModalEl.classList.contains("hud-hidden")) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            this.conceptModalEl.classList.add("hud-hidden");
          }
          return;
        }
        if (!this.debriefModalEl.classList.contains("hud-hidden")) {
          if (e.key === "Enter") {
            e.preventDefault();
            this.debriefNextBtn.click();
          }
          return;
        }
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.setPrediction(this.state.player.predictionX - 1);
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.setPrediction(this.state.player.predictionX + 1);
        } else if (e.key === "l" || e.key === "L") {
          e.preventDefault();
          this.toggleScale();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startSimulation();
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.sound.toggleMute();
          this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        }
      });
    }
    pollGamepad(nowMs) {
      if (this.state.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      if (nowMs - this.lastGamepadStepMs > 140) {
        const axisX = gp.axes[0] ?? 0;
        if (axisX < -0.5 || gp.buttons[14]?.pressed) {
          this.setPrediction(this.state.player.predictionX - 1);
          this.lastGamepadStepMs = nowMs;
        } else if (axisX > 0.5 || gp.buttons[15]?.pressed) {
          this.setPrediction(this.state.player.predictionX + 1);
          this.lastGamepadStepMs = nowMs;
        } else if (gp.buttons[0]?.pressed && !this.state.simulating) {
          this.startSimulation();
          this.lastGamepadStepMs = nowMs + 250;
        } else if (gp.buttons[3]?.pressed) {
          this.toggleScale();
          this.lastGamepadStepMs = nowMs + 250;
        }
      }
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playRadarPing(false);
      this.state.screen = "playing";
      this.titleOverlay.classList.add("hud-hidden");
      this.hudLayer.classList.remove("hud-hidden");
      this.muteBtn.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      this.selectScenario(SCENARIOS[0].id);
      this.resize();
    }
    selectScenario(id) {
      const idx = SCENARIOS.findIndex((s) => s.id === id);
      if (idx < 0) return;
      if (!this.save.unlockedScenarios.includes(id)) return;
      this.state.scenarioIndex = idx;
      const scenario = SCENARIOS[idx];
      this.state.player.scenarioId = scenario.id;
      this.state.player.predictionX = scenario.defaultGuessX;
      this.state.simulating = false;
      this.state.simFinished = false;
      this.state.simCurrentX = scenario.xMin;
      this.state.timeRemaining = scenario.timeLimitSec;
      this.crossedTippingPoint = false;
      this.pulseAlpha = 0;
      this.debriefModalEl.classList.add("hud-hidden");
      this.renderScenarioTabs();
      this.updateHud();
      this.resize();
      if (scenario.introConcept && !this.save.seenConcepts.includes(scenario.introConcept)) {
        this.showConceptModal(scenario.introConcept, false);
      }
    }
    resetCurrentScenario() {
      const s = this.currentScenario;
      this.state.simulating = false;
      this.state.simFinished = false;
      this.state.simCurrentX = s.xMin;
      this.state.timeRemaining = s.timeLimitSec;
      this.crossedTippingPoint = false;
      this.pulseAlpha = 0;
      this.updateHud();
    }
    setPrediction(x) {
      if (this.state.simulating) return;
      const s = this.currentScenario;
      const clamped = Math.max(s.xMin + 1, Math.min(s.xMax, Math.round(x)));
      if (clamped !== this.state.player.predictionX) {
        this.state.player.predictionX = clamped;
        const norm = (clamped - s.xMin) / (s.xMax - s.xMin);
        this.sound.playWaterPop(norm);
        if (this.state.simFinished) {
          this.state.simFinished = false;
          this.state.simCurrentX = s.xMin;
        }
        this.updateHud();
      }
    }
    toggleScale(mode) {
      const next = mode ?? (this.state.player.scaleMode === "linear" ? "log" : "linear");
      if (next === this.state.player.scaleMode) return;
      this.state.player.scaleMode = next;
      this.sound.playScaleToggle(next === "log");
      this.updateHud();
      if (next === "log" && !this.save.seenConcepts.includes("log-scale")) {
        this.showConceptModal("log-scale", false);
      }
    }
    startSimulation() {
      if (this.state.screen !== "playing" || this.state.simulating) return;
      const s = this.currentScenario;
      this.state.simulating = true;
      this.state.simFinished = false;
      this.state.simCurrentX = s.xMin;
      this.crossedTippingPoint = false;
      this.pulseAlpha = 0;
      this.sound.playRadarPing(false);
      this.updateHud();
    }
    finishSimulation() {
      this.state.simulating = false;
      this.state.simFinished = true;
      const s = this.currentScenario;
      const diff = Math.abs(this.state.player.predictionX - s.trueTippingX);
      let accuracy = 25;
      let ratingTitle = "Great Discovery!";
      let scoreGain = 50;
      if (diff === 0) {
        accuracy = 100;
        ratingTitle = "Exact Tipping Point!";
        scoreGain = 300;
      } else if (diff === 1) {
        accuracy = 88;
        ratingTitle = "Sharp Calibration!";
        scoreGain = 220;
      } else if (diff === 2) {
        accuracy = 74;
        ratingTitle = "Very Close!";
        scoreGain = 160;
      } else if (diff <= 4) {
        accuracy = 55;
        ratingTitle = "Getting Calibrated!";
        scoreGain = 100;
      } else {
        accuracy = Math.max(15, Math.round(50 - diff * 2.5));
        ratingTitle = s.isTutorial ? "The Lily-Pond Surprise!" : "Exponential Surprise!";
        scoreGain = 75;
      }
      if (s.timeLimitSec > 0 && this.state.timeRemaining > 0 && accuracy >= 70) {
        scoreGain += Math.round(this.state.timeRemaining * 1.5);
      }
      this.state.lastAccuracy = accuracy;
      this.save.ecosystemScore += scoreGain;
      this.state.score = this.save.ecosystemScore;
      const prevBest = this.save.bestAccuracy[s.id] ?? 0;
      if (accuracy > prevBest) {
        this.save.bestAccuracy[s.id] = accuracy;
      }
      if (!this.save.completedScenarios.includes(s.id)) {
        this.save.completedScenarios.push(s.id);
      }
      const nextScenario = SCENARIOS[this.state.scenarioIndex + 1];
      if (nextScenario && !this.save.unlockedScenarios.includes(nextScenario.id)) {
        this.save.unlockedScenarios.push(nextScenario.id);
        this.state.unlockedScenarios = [...this.save.unlockedScenarios];
      }
      this.sound.playAccuracyChime(accuracy);
      this.checkMilestones(true);
      this.persistSave();
      this.renderScenarioTabs();
      this.updateHud();
      if (s.postSimConcept && !this.save.seenConcepts.includes(s.postSimConcept)) {
        this.pendingConceptAfterDebrief = s.postSimConcept;
      }
      this.debriefEyebrowEl.textContent = `${s.title} \u2022 +${scoreGain} Eco Score`;
      this.debriefTitleEl.textContent = ratingTitle;
      this.debriefGuessEl.textContent = `${s.unitSingular} ${this.state.player.predictionX}`;
      this.debriefActualEl.textContent = `${s.unitSingular} ${s.trueTippingX}`;
      this.debriefAccuracyEl.textContent = `${accuracy}%`;
      this.debriefExplanationEl.textContent = s.debriefExplanation;
      this.debriefTakeawayEl.textContent = s.debriefTakeaway;
      this.debriefNextBtn.textContent = nextScenario ? `Next: ${nextScenario.title}` : "Replay Scenario";
      this.debriefModalEl.classList.remove("hud-hidden");
    }
    checkMilestones(announce) {
      let newlyUnlocked = null;
      for (const m of ECOSYSTEM_MILESTONES) {
        if (this.save.ecosystemScore >= m.requiredScore && !this.save.unlockedMilestones.includes(m.id)) {
          this.save.unlockedMilestones.push(m.id);
          newlyUnlocked = m;
        }
      }
      this.state.unlockedMilestones = [...this.save.unlockedMilestones];
      if (announce && newlyUnlocked) {
        this.sound.playMilestoneFanfare();
        this.toastIconEl.textContent = newlyUnlocked.icon;
        this.toastDescEl.textContent = `${newlyUnlocked.name} Joined Your Pond!`;
        this.toastEl.classList.remove("hidden");
        this.toastTimer = 4.2;
      }
    }
    showConceptModal(id, manual) {
      const card = CONCEPT_CARDS[id];
      if (!card) return;
      if (!manual && !this.save.seenConcepts.includes(id)) {
        this.save.seenConcepts.push(id);
        this.persistSave();
      }
      this.conceptEyebrowEl.textContent = card.eyebrow;
      this.conceptTitleEl.textContent = card.title;
      this.conceptBodyEl.textContent = card.body;
      this.conceptAnalogyEl.textContent = card.analogy;
      this.conceptModalEl.classList.remove("hud-hidden");
    }
    renderScenarioTabs() {
      this.scenarioTabsEl.innerHTML = "";
      for (const s of SCENARIOS) {
        const btn = document.createElement("button");
        btn.className = "scenario-tab";
        const unlocked = this.save.unlockedScenarios.includes(s.id);
        const completed = this.save.completedScenarios.includes(s.id);
        if (s.index === this.state.scenarioIndex) {
          btn.classList.add("active");
        }
        btn.disabled = !unlocked;
        const prefix = !unlocked ? "\u{1F512} " : completed ? "\u2713 " : "";
        btn.textContent = `${prefix}${s.shortTitle}`;
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.playWaterPop(0.6);
          this.selectScenario(s.id);
        });
        this.scenarioTabsEl.appendChild(btn);
      }
    }
    updateHud() {
      const s = this.currentScenario;
      this.promptTitleEl.textContent = `${s.badge} \u2022 ${s.title}`;
      this.promptTextEl.textContent = s.prompt;
      this.scoreValEl.textContent = `${this.state.score}`;
      this.guessValEl.textContent = `${s.unitSingular} ${this.state.player.predictionX}`;
      this.scaleLinearBtn.classList.toggle("active", this.state.player.scaleMode === "linear");
      this.scaleLogBtn.classList.toggle("active", this.state.player.scaleMode === "log");
      this.simulateBtn.disabled = this.state.simulating;
      this.simulateBtn.textContent = this.state.simulating ? "Simulating..." : this.state.simFinished ? "Simulate Again" : "Simulate";
      if (s.timeLimitSec > 0) {
        this.timerPillEl.classList.remove("hud-hidden");
        this.timerValEl.textContent = `${Math.ceil(this.state.timeRemaining)}s`;
        this.timerPillEl.classList.toggle("low", this.state.timeRemaining <= 10);
      } else {
        this.timerPillEl.classList.add("hud-hidden");
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let topClearance = 18;
      let bottomClearance = 18;
      if (this.state.screen === "playing") {
        const bannerRect = this.promptBannerEl.getBoundingClientRect();
        const bottomRect = this.bottomBarEl.getBoundingClientRect();
        if (bannerRect.height > 0) {
          topClearance = Math.ceil(bannerRect.bottom) + 10;
        }
        if (bottomRect.height > 0) {
          bottomClearance = Math.ceil(h - bottomRect.top) + 10;
        }
      }
      this.layout = this.renderer.computeLayout(w, h, topClearance, bottomClearance);
    }
    step(dt) {
      this.elapsedSec += dt;
      const targetMorph = this.state.player.scaleMode === "log" ? 1 : 0;
      const morphSpeed = 4.5;
      if (Math.abs(this.state.scaleMorph - targetMorph) > 1e-3) {
        this.state.scaleMorph += Math.sign(targetMorph - this.state.scaleMorph) * Math.min(Math.abs(targetMorph - this.state.scaleMorph), dt * morphSpeed);
      } else {
        this.state.scaleMorph = targetMorph;
      }
      if (this.pulseAlpha > 0) {
        this.pulseAlpha = Math.max(0, this.pulseAlpha - dt * 0.9);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastEl.classList.add("hidden");
        }
      }
      if (this.state.screen === "playing") {
        const s = this.currentScenario;
        const modalOpen = !this.conceptModalEl.classList.contains("hud-hidden") || !this.debriefModalEl.classList.contains("hud-hidden");
        if (s.timeLimitSec > 0 && !this.state.simulating && !this.state.simFinished && !modalOpen) {
          const prevSec = Math.ceil(this.state.timeRemaining);
          this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
          const curSec = Math.ceil(this.state.timeRemaining);
          if (curSec !== prevSec) {
            this.timerValEl.textContent = `${curSec}s`;
            this.timerPillEl.classList.toggle("low", curSec <= 10);
          }
          if (this.state.timeRemaining <= 0) {
            this.startSimulation();
          }
        }
        if (this.state.simulating) {
          const speed = (s.xMax - s.xMin) / 3.6;
          this.state.simCurrentX = Math.min(s.xMax, this.state.simCurrentX + dt * speed);
          if (!this.crossedTippingPoint && this.state.simCurrentX >= s.trueTippingX) {
            this.crossedTippingPoint = true;
            this.pulseAlpha = 1;
            this.sound.playRadarPing(true);
          }
          if (this.state.simCurrentX >= s.xMax) {
            this.finishSimulation();
          }
        }
      }
    }
    loop(nowMs) {
      const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      if (!this.paused) {
        this.pollGamepad(nowMs);
        this.step(dt);
      }
      this.renderer.render(
        this.ctx,
        this.layout,
        this.currentScenario,
        this.state,
        this.elapsedSec,
        this.pulseAlpha
      );
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    exposeWindowHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(stepDt);
          }
          this.renderer.render(
            this.ctx,
            this.layout,
            this.currentScenario,
            this.state,
            this.elapsedSec,
            this.pulseAlpha
          );
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastFrameMs = performance.now();
        },
        setPrediction: (x) => this.setPrediction(x),
        toggleScale: (mode) => this.toggleScale(mode),
        startSimulation: () => this.startSimulation(),
        selectScenario: (id) => this.selectScenario(id)
      };
    }
  };
  var game = new TippingPointGame();
  void game.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3REcm9wVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndGlwcGluZ19wb2ludF9wbG90dGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYW1iaWVudDogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X3BvbmQubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdhbWJpZW50Jyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYW1iaWVudCcsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2Z4QnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGdhaW46IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZ2FpbikgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBnYWluIH07XG4gIH1cblxuICAvKiogR2VudGxlIHdhdGVyIGRyb3BsZXQgcG9wIHdoZW4gbW92aW5nIHByZWRpY3Rpb24gbWFya2VyICovXG4gIHB1YmxpYyBwbGF5V2F0ZXJQb3AocGl0Y2hOb3JtYWxpemVkID0gMC41KTogdm9pZCB7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3REcm9wVGltZSA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0RHJvcFRpbWUgPSBub3dNcztcblxuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3QgYmFzZUZyZXEgPSAyOTAgKyBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwaXRjaE5vcm1hbGl6ZWQpKSAqIDMyMDtcblxuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNjUsIHQgKyAwLjA4NSk7XG5cbiAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgdCArIDAuMDEyKTtcbiAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIDAuMTEpO1xuXG4gICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMTIpO1xuICB9XG5cbiAgLyoqIENyaXNwIHZlY3RvciB0b2dnbGUgY2xpY2sgZm9yIExpbmVhciAvIExvZyBTY2FsZSAqL1xuICBwdWJsaWMgcGxheVNjYWxlVG9nZ2xlKHRvTG9nOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBnYWluIH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgY29uc3Qgc3RhcnRGID0gdG9Mb2cgPyAzODAgOiA1NjA7XG4gICAgY29uc3QgZW5kRiA9IHRvTG9nID8gNjQwIDogMzYwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoc3RhcnRGLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZW5kRiwgdCArIDAuMTIpO1xuXG4gICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAxNSk7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTQpO1xuXG4gICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMTUpO1xuICB9XG5cbiAgLyoqIFJhZGFyIHBpbmcgd2hlbiBzaW11bGF0aW9uIHN0YXJ0cyBvciBjcm9zc2VzIHRoZSB0aHJlc2hvbGQgKi9cbiAgcHVibGljIHBsYXlSYWRhclBpbmcoaGlnaCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBnYWluIH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGhpZ2ggPyA4ODAgOiA1MjMuMjUsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShoaWdoID8gMTMxOC41IDogNjU5LjI1LCB0ICsgMC4xOCk7XG5cbiAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgdCArIDAuMDE1KTtcbiAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40Mik7XG5cbiAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgIGVudi5jb25uZWN0KGdhaW4pO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC40NSk7XG4gIH1cblxuICAvKiogQ2hlZXJmdWwgbWFyaW1iYS9iZWxsIGNoaW1lIGNob3JkIGZvciBhY2N1cmF0ZSBwcmVkaWN0aW9ucyAqL1xuICBwdWJsaWMgcGxheUFjY3VyYWN5Q2hpbWUoYWNjdXJhY3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9XG4gICAgICBhY2N1cmFjeSA+PSA4NVxuICAgICAgICA/IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdIC8vIEJyaWdodCBDIG1ham9yIDl0aCBzcGFya2xlXG4gICAgICAgIDogYWNjdXJhY3kgPj0gNjBcbiAgICAgICAgPyBbNDQwLCA1NTQuMzcsIDY1OS4yNV0gLy8gV2FybSBBIG1ham9yIHRyaWFkXG4gICAgICAgIDogWzM5MiwgNDQwLCA1MjMuMjVdOyAvLyBHZW50bGUgZW5jb3VyYWdpbmcgbW90aWZcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4wODU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG5cbiAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBlbnYuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBzdGFydCArIDAuMDE4KTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBzdGFydCArIDAuNTUpO1xuXG4gICAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgICAgZW52LmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTZXJlbmUgYXNjZW5kaW5nIHNwYXJrbGUgYXJwZWdnaW8gZm9yIEVjb3N5c3RlbSBNaWxlc3RvbmUgdW5sb2NrcyAqL1xuICBwdWJsaWMgcGxheU1pbGVzdG9uZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBnYWluIH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzU4Ny4zMywgNzM5Ljk5LCA4ODAsIDExNzQuNjYsIDE0NzkuOThdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4wNztcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBlbnYgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG5cbiAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBlbnYuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE1LCBzdGFydCArIDAuMDIpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0YXJ0ICsgMC42NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuNjgpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0Q2FyZCwgRWNvc3lzdGVtTWlsZXN0b25lLCBTY2VuYXJpb0NvbmZpZywgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNDRU5BUklPUzogU2NlbmFyaW9Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnbGlseS1wb25kJyxcbiAgICBpbmRleDogMCxcbiAgICBzaG9ydFRpdGxlOiAnMS4gTGlseSBQb25kJyxcbiAgICB0aXRsZTogJ0xpbHktUG9uZCBTdXJwcmlzZScsXG4gICAgYmFkZ2U6ICdUdXRvcmlhbCcsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBwcm9tcHQ6XG4gICAgICAnTGlseSBwYWRzIGRvdWJsZSBldmVyeSBkYXkgYW5kIGNvdmVyIDEwMCUgb2YgdGhlIHBvbmQgb24gRGF5IDMwLiBPbiB3aGF0IGRheSB3YXMgdGhlIHBvbmQgaGFsZiBmdWxsICg1MCUpPycsXG4gICAgdW5pdFNpbmd1bGFyOiAnRGF5JyxcbiAgICB1bml0UGx1cmFsOiAnRGF5cycsXG4gICAgeVVuaXRMYWJlbDogJ1BvbmQgQ292ZXJhZ2UnLFxuICAgIHhNaW46IDAsXG4gICAgeE1heDogMzEsXG4gICAgZGVmYXVsdEd1ZXNzWDogMTUsXG4gICAgLy8gQXQgeCA9IDMwLCB5ID0gMTAwJS4gU28geSh4KSA9IDEwMCAqIDJeKHggLSAzMCkuXG4gICAgeVN0YXJ0OiAxMDAgKiBNYXRoLnBvdygyLCAtMzApLFxuICAgIGRvdWJsaW5nUGVyaW9kOiAxLFxuICAgIHRhcmdldFk6IDUwLFxuICAgIHRydWVUaXBwaW5nWDogMjksXG4gICAgeU1heDogMTAwLFxuICAgIHlMb2dNaW46IDAuMDEsXG4gICAgbGluZWFyU2xvcGU6IDEwMCAvIDMwLFxuICAgIGxpbmVhclN0YXJ0OiAwLFxuICAgIGxpbmVhckxhYmVsOiAnTGluZWFyIEd1ZXNzICgrMy4zJS9kYXkpJyxcbiAgICBleHBMYWJlbDogJ0RvdWJsaW5nIExpbHkgUGFkcycsXG4gICAgdGltZUxpbWl0U2VjOiAwLFxuICAgIHBvc3RTaW1Db25jZXB0OiAnZG91YmxpbmctdGltZScsXG4gICAgZGVicmllZkV4cGxhbmF0aW9uOlxuICAgICAgJ0JlY2F1c2UgdGhlIGxpbHkgcGFkcyBkb3VibGUgZXZlcnkgc2luZ2xlIGRheSwgZ29pbmcgZnJvbSA1MCUgKGhhbGYgZnVsbCkgdG8gMTAwJSAoY29tcGxldGVseSBmdWxsKSB0YWtlcyBqdXN0IE9ORSBmaW5hbCBkYXkhIFRoYXQgbWVhbnMgdGhlIHBvbmQgaGl0cyA1MCUgb24gRGF5IDI5XHUyMDE0ZXZlbiB0aG91Z2ggaXQgbG9va2VkIGxlc3MgdGhhbiAyJSBmdWxsIGJhY2sgb24gRGF5IDI0LicsXG4gICAgZGVicmllZlRha2Vhd2F5OlxuICAgICAgJ1doeSBvdXIgYnJhaW5zIGdldCB0cmlja2VkOiBXZSBuYXR1cmFsbHkgcGljdHVyZSBzdGVhZHksIHN0cmFpZ2h0LWxpbmUgZ3Jvd3RoIChndWVzc2luZyBEYXkgMTUpLiBFeHBvbmVudGlhbCBncm93dGggaGlkZXMgcXVpZXRseSwgdGhlbiBmaWxscyB0aGUgd2hvbGUgcG9uZCBpbiB0aGUgbGFzdCBmZXcgZG91YmxpbmdzLicsXG4gICAgdGhlbWU6ICdwb25kJyxcbiAgICBmb3JtYXRZOiAodjogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodiA8PSAwKSByZXR1cm4gJzAlJztcbiAgICAgIGlmICh2ID49IDEwKSByZXR1cm4gYCR7TWF0aC5yb3VuZCh2KX0lYDtcbiAgICAgIGlmICh2ID49IDEpIHJldHVybiBgJHt2LnRvRml4ZWQoMSl9JWA7XG4gICAgICBpZiAodiA+PSAwLjAxKSByZXR1cm4gYCR7di50b0ZpeGVkKDIpfSVgO1xuICAgICAgcmV0dXJuICc8MC4wMSUnO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZpcmFsLXNwcmVhZCcsXG4gICAgaW5kZXg6IDEsXG4gICAgc2hvcnRUaXRsZTogJzIuIFZpcmFsIFNwcmVhZCcsXG4gICAgdGl0bGU6ICdWaXJhbCBTcHJlYWQgVGhyZXNob2xkJyxcbiAgICBiYWRnZTogJ0hlYWx0aCBMYWInLFxuICAgIGlzVHV0b3JpYWw6IGZhbHNlLFxuICAgIHByb21wdDpcbiAgICAgICdBIHNlYXNvbmFsIGZsdSBzdGFydHMgYXQgMTAgY2FzZXMgb24gRGF5IDAgYW5kIGRvdWJsZXMgZXZlcnkgMyBkYXlzLiBMb2NhbCBjbGluaWMgY2FwYWNpdHkgaXMgMSwyODAgY2FzZXMuIE9uIHdoYXQgZGF5IGRvZXMgaXQgaGl0IHRoYXQgdGlwcGluZyBwb2ludD8nLFxuICAgIHVuaXRTaW5ndWxhcjogJ0RheScsXG4gICAgdW5pdFBsdXJhbDogJ0RheXMnLFxuICAgIHlVbml0TGFiZWw6ICdBY3RpdmUgQ2FzZXMnLFxuICAgIHhNaW46IDAsXG4gICAgeE1heDogMjUsXG4gICAgZGVmYXVsdEd1ZXNzWDogMTIsXG4gICAgLy8gMTAgKiAyXih4LzMpID0gMTI4MCA9PiAyXih4LzMpID0gMTI4ID0gMl43ID0+IHggPSAyMVxuICAgIHlTdGFydDogMTAsXG4gICAgZG91YmxpbmdQZXJpb2Q6IDMsXG4gICAgdGFyZ2V0WTogMTI4MCxcbiAgICB0cnVlVGlwcGluZ1g6IDIxLFxuICAgIHlNYXg6IDI0MDAsXG4gICAgeUxvZ01pbjogMTAsXG4gICAgbGluZWFyU2xvcGU6IDMyLFxuICAgIGxpbmVhclN0YXJ0OiAxMCxcbiAgICBsaW5lYXJMYWJlbDogJ0xpbmVhciBUcmVuZCAoKzMyL2RheSknLFxuICAgIGV4cExhYmVsOiAnRG91YmxpbmcgQ2FzZXMgKGV2ZXJ5IDNkKScsXG4gICAgdGltZUxpbWl0U2VjOiA0NSxcbiAgICBpbnRyb0NvbmNlcHQ6ICd0aXBwaW5nLXBvaW50JyxcbiAgICBkZWJyaWVmRXhwbGFuYXRpb246XG4gICAgICAnU3RhcnRpbmcgZnJvbSAxMCBjYXNlcywgc2V2ZW4gZG91YmxpbmdzIHJlYWNoIDEsMjgwICgxMCBcdTIxOTIgMjAgXHUyMTkyIDQwIFx1MjE5MiA4MCBcdTIxOTIgMTYwIFx1MjE5MiAzMjAgXHUyMTkyIDY0MCBcdTIxOTIgMSwyODApLiBBdCAzIGRheXMgcGVyIGRvdWJsaW5nLCA3IFx1MDBENyAzID0gRGF5IDIxIScsXG4gICAgZGVicmllZlRha2Vhd2F5OlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogQWN0aW5nIGp1c3QgMyBkYXlzIGVhcmxpZXIgY3V0cyB0aGUgcGVhayBpbiBoYWxmLiBJbiBwdWJsaWMgaGVhbHRoLCByZWNvZ25pemluZyBkb3VibGluZyB0aW1lIGVhcmx5IGdpdmVzIGNvbW11bml0aWVzIHRpbWUgdG8gcHJlcGFyZSBiZWZvcmUgaG9zcGl0YWxzIG92ZXJmbG93LicsXG4gICAgdGhlbWU6ICd2aXJhbCcsXG4gICAgZm9ybWF0WTogKHY6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHYgPj0gMTAwMCkgcmV0dXJuIGAkeyh2IC8gMTAwMCkudG9GaXhlZCgxKX1rYDtcbiAgICAgIHJldHVybiBgJHtNYXRoLnJvdW5kKHYpfWA7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sYXItYnJlYWt0aHJvdWdoJyxcbiAgICBpbmRleDogMixcbiAgICBzaG9ydFRpdGxlOiAnMy4gU29sYXIgR3JpZCcsXG4gICAgdGl0bGU6ICdTb2xhci1QYW5lbCBCcmVha3Rocm91Z2gnLFxuICAgIGJhZGdlOiAnQ2xlYW4gVGVjaCcsXG4gICAgaXNUdXRvcmlhbDogZmFsc2UsXG4gICAgcHJvbXB0OlxuICAgICAgJ1NvbGFyIG1hbnVmYWN0dXJpbmcgZG91YmxlcyBldmVyeSAyIHllYXJzLCBzdGFydGluZyBhdCAyJSBvZiBncmlkIHBvd2VyIGluIFllYXIgMC4gVHJ5IHRoZSBMb2cgU2NhbGUhIEluIHdoYXQgeWVhciBkb2VzIHNvbGFyIGNyb3NzIDY0JSBvZiB0aGUgZ3JpZD8nLFxuICAgIHVuaXRTaW5ndWxhcjogJ1llYXInLFxuICAgIHVuaXRQbHVyYWw6ICdZZWFycycsXG4gICAgeVVuaXRMYWJlbDogJ0dyaWQgU2hhcmUnLFxuICAgIHhNaW46IDAsXG4gICAgeE1heDogMTIsXG4gICAgZGVmYXVsdEd1ZXNzWDogNixcbiAgICAvLyAyICogMl4oeC8yKSA9IDY0ID0+IDJeKHgvMikgPSAzMiA9IDJeNSA9PiB4ID0gMTBcbiAgICB5U3RhcnQ6IDIsXG4gICAgZG91YmxpbmdQZXJpb2Q6IDIsXG4gICAgdGFyZ2V0WTogNjQsXG4gICAgdHJ1ZVRpcHBpbmdYOiAxMCxcbiAgICB5TWF4OiAxMDAsXG4gICAgeUxvZ01pbjogMSxcbiAgICBsaW5lYXJTbG9wZTogNCxcbiAgICBsaW5lYXJTdGFydDogMixcbiAgICBsaW5lYXJMYWJlbDogJ0xpbmVhciBGb3JlY2FzdCAoKzQlL3lyKScsXG4gICAgZXhwTGFiZWw6ICdEb3VibGluZyBTb2xhciAoZXZlcnkgMnkpJyxcbiAgICB0aW1lTGltaXRTZWM6IDQ1LFxuICAgIGludHJvQ29uY2VwdDogJ2xvZy1zY2FsZScsXG4gICAgZGVicmllZkV4cGxhbmF0aW9uOlxuICAgICAgJ0dvaW5nIGZyb20gMiUgdG8gNjQlIHRha2VzIGZpdmUgZG91YmxpbmdzICgyJSBcdTIxOTIgNCUgXHUyMTkyIDglIFx1MjE5MiAxNiUgXHUyMTkyIDMyJSBcdTIxOTIgNjQlKS4gQXQgMiB5ZWFycyBwZXIgZG91YmxpbmcsIDUgXHUwMEQ3IDIgPSBZZWFyIDEwISBPbiBhIExvZyBTY2FsZSwgdGhhdCBjdXJ2ZSBiZWNvbWVzIGEgcnVsZXItc3RyYWlnaHQgbGluZS4nLFxuICAgIGRlYnJpZWZUYWtlYXdheTpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IEZvcmVjYXN0ZXJzIG9mdGVuIHVuZGVyZXN0aW1hdGUgY2xlYW4gdGVjaCBsaWtlIHNvbGFyIHBhbmVscyBhbmQgYmF0dGVyaWVzIHdoZW4gdGhleSBhcmUgb25seSAyJSBvZiB0aGUgbWFya2V0XHUyMDE0Zm9yZ2V0dGluZyB0aGF0IHN0ZWFkeSBkb3VibGluZyB0dXJucyBhIG5pY2hlIGludG8gdGhlIG1ham9yaXR5IGZhc3QuJyxcbiAgICB0aGVtZTogJ3NvbGFyJyxcbiAgICBmb3JtYXRZOiAodjogbnVtYmVyKSA9PiBgJHtNYXRoLnJvdW5kKHYpfSVgLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21wb3VuZC1ncm93dGgnLFxuICAgIGluZGV4OiAzLFxuICAgIHNob3J0VGl0bGU6ICc0LiBDb21wb3VuZCcsXG4gICAgdGl0bGU6ICdDb21wb3VuZCBHcm93dGggVmF1bHQnLFxuICAgIGJhZGdlOiAnTGlmZSBTa2lsbHMnLFxuICAgIGlzVHV0b3JpYWw6IGZhbHNlLFxuICAgIHByb21wdDpcbiAgICAgICdZb3UgaW52ZXN0ICQxMDAgaW4gYSBmdW5kIHRoYXQgZG91YmxlcyBldmVyeSA3IHllYXJzICh2cy4gYWRkaW5nICQxMDAgbGluZWFybHkgZXZlcnkgNyB5ZWFycykuIEluIHdoYXQgeWVhciBkb2VzIHlvdXIgJDEwMCByZWFjaCAkMSw2MDA/JyxcbiAgICB1bml0U2luZ3VsYXI6ICdZZWFyJyxcbiAgICB1bml0UGx1cmFsOiAnWWVhcnMnLFxuICAgIHlVbml0TGFiZWw6ICdTYXZpbmdzICgkKScsXG4gICAgeE1pbjogMCxcbiAgICB4TWF4OiAzNSxcbiAgICBkZWZhdWx0R3Vlc3NYOiAxOCxcbiAgICAvLyAxMDAgKiAyXih4LzcpID0gMTYwMCA9PiAyXih4LzcpID0gMTYgPSAyXjQgPT4geCA9IDI4XG4gICAgeVN0YXJ0OiAxMDAsXG4gICAgZG91YmxpbmdQZXJpb2Q6IDcsXG4gICAgdGFyZ2V0WTogMTYwMCxcbiAgICB0cnVlVGlwcGluZ1g6IDI4LFxuICAgIHlNYXg6IDMyMDAsXG4gICAgeUxvZ01pbjogMTAwLFxuICAgIGxpbmVhclNsb3BlOiAxMDAgLyA3LFxuICAgIGxpbmVhclN0YXJ0OiAxMDAsXG4gICAgbGluZWFyTGFiZWw6ICdMaW5lYXIgU2F2aW5nICgrJDEwMC83eSknLFxuICAgIGV4cExhYmVsOiAnQ29tcG91bmQgR3Jvd3RoICgyeC83eSknLFxuICAgIHRpbWVMaW1pdFNlYzogNDUsXG4gICAgaW50cm9Db25jZXB0OiAnY29tcG91bmQtZ3Jvd3RoJyxcbiAgICBkZWJyaWVmRXhwbGFuYXRpb246XG4gICAgICAnRm91ciBkb3VibGluZ3MgdHVybiAkMTAwIGludG8gJDEsNjAwICgkMTAwIFx1MjE5MiAkMjAwIFx1MjE5MiAkNDAwIFx1MjE5MiAkODAwIFx1MjE5MiAkMSw2MDApLiBBdCA3IHllYXJzIHBlciBkb3VibGluZywgNCBcdTAwRDcgNyA9IFllYXIgMjhcdTIwMTRtb3JlIHRoYW4gM1x1MDBENyBoaWdoZXIgdGhhbiBsaW5lYXIgc2F2aW5nICgkNTAwKSEnLFxuICAgIGRlYnJpZWZUYWtlYXdheTpcbiAgICAgICdSZWFsLVdvcmxkIExpbmsgKFJ1bGUgb2YgNzIpOiBEaXZpZGUgNzIgYnkgYW4gYW5udWFsIGludGVyZXN0IHJhdGUgdG8gZXN0aW1hdGUgZG91YmxpbmcgdGltZSAoZS5nLiwgNzIgXHUwMEY3IDEwJSBcdTIyNDggNyB5ZWFycykuIFN0YXJ0aW5nIGVhcmx5IGdpdmVzIHlvdXIgc2F2aW5ncyBleHRyYSBkb3VibGluZ3MgYXQgdGhlIGVuZCEnLFxuICAgIHRoZW1lOiAnY29tcG91bmQnLFxuICAgIGZvcm1hdFk6ICh2OiBudW1iZXIpID0+IGAkJHtNYXRoLnJvdW5kKHYpLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpfWAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICAnZG91YmxpbmctdGltZSc6IHtcbiAgICBpZDogJ2RvdWJsaW5nLXRpbWUnLFxuICAgIGV5ZWJyb3c6ICdDb3JlIENvbmNlcHQgXHUyMDIyIERvdWJsaW5nIFRpbWUnLFxuICAgIHRpdGxlOiAnV2hhdCBJcyBEb3VibGluZyBUaW1lPycsXG4gICAgYm9keTogJ0RvdWJsaW5nIHRpbWUgaXMgaG93IGxvbmcgaXQgdGFrZXMgZm9yIGEgcXVhbnRpdHkgdG8gZ3JvdyB0byB0d2ljZSBpdHMgc2l6ZS4gVW5saWtlIGxpbmVhciBncm93dGggKGFkZGluZyB0aGUgc2FtZSBhbW91bnQgZWFjaCBzdGVwKSwgZG91YmxpbmcgbXVsdGlwbGllcyBieSAyIGV2ZXJ5IHBlcmlvZC4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnRXZlcnlkYXkgVGlwOiBJbiBhbnkgZG91YmxpbmcgcHJvY2VzcywgdGhlIGZpbmFsIGRvdWJsaW5nIGFkZHMgYXMgbXVjaCBhcyBBTEwgcHJldmlvdXMgc3RlcHMgY29tYmluZWQhJyxcbiAgfSxcbiAgJ3RpcHBpbmctcG9pbnQnOiB7XG4gICAgaWQ6ICd0aXBwaW5nLXBvaW50JyxcbiAgICBleWVicm93OiAnQ29yZSBDb25jZXB0IFx1MjAyMiBUaXBwaW5nIFBvaW50JyxcbiAgICB0aXRsZTogJ1Nwb3R0aW5nIHRoZSBUaXBwaW5nIFBvaW50JyxcbiAgICBib2R5OiAnQSB0aXBwaW5nIHBvaW50IGlzIHRoZSBtb21lbnQgYSBxdWlldCwgc2xvdy1sb29raW5nIHRyZW5kIHN1ZGRlbmx5IGNyb3NzZXMgYSBiaWcgdGhyZXNob2xkXHUyMDE0bGlrZSBjbGluaWMgY2FwYWNpdHksIGEgcG9uZCByaW0sIG9yIG1ham9yaXR5IGFkb3B0aW9uLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdFdmVyeWRheSBUaXA6IENvdW50IGhvdyBtYW55IHRpbWVzIHRoZSBzdGFydGluZyBudW1iZXIgbXVzdCBkb3VibGUgdG8gcmVhY2ggdGhlIHRhcmdldCwgdGhlbiBtdWx0aXBseSBieSB0aGUgZG91YmxpbmcgdGltZS4nLFxuICB9LFxuICAnbG9nLXNjYWxlJzoge1xuICAgIGlkOiAnbG9nLXNjYWxlJyxcbiAgICBleWVicm93OiAnVG9vbCBVbmxvY2tlZCBcdTIwMjIgTG9nYXJpdGhtaWMgU2NhbGUnLFxuICAgIHRpdGxlOiAnV2h5IFVzZSBhIExvZyBTY2FsZT8nLFxuICAgIGJvZHk6ICdPbiBhIG5vcm1hbCAoTGluZWFyKSBncmFwaCwgZXhwb25lbnRpYWwgZ3Jvd3RoIGxvb2tzIGZsYXQgYW5kIHRoZW4gc2hvb3RzIHN0cmFpZ2h0IHVwIGxpa2UgYSB3YWxsLiBPbiBhIExvZyBTY2FsZSwgZWFjaCBncmlkIGxpbmUgbXVsdGlwbGllcyBieSAxMFx1MjAxNHR1cm5pbmcgYW55IHN0ZWFkeSBkb3VibGluZyBjdXJ2ZSBpbnRvIGEgc3RyYWlnaHQsIGVhc3ktdG8tcHJlZGljdCBsaW5lIScsXG4gICAgYW5hbG9neTpcbiAgICAgICdUcnkgdGFwcGluZyBcIkxvZyBTY2FsZVwiIGF0IHRoZSBib3R0b20gb2YgdGhlIHBsb3R0ZXIgdG8gd2F0Y2ggdGhlIGN1cnZlIHN0cmFpZ2h0ZW4gb3V0IGluIHJlYWwgdGltZS4nLFxuICB9LFxuICAnY29tcG91bmQtZ3Jvd3RoJzoge1xuICAgIGlkOiAnY29tcG91bmQtZ3Jvd3RoJyxcbiAgICBleWVicm93OiAnTGlmZSBTa2lsbCBcdTIwMjIgQ29tcG91bmQgR3Jvd3RoJyxcbiAgICB0aXRsZTogJ0ludGVyZXN0IEVhcm5pbmcgSW50ZXJlc3QnLFxuICAgIGJvZHk6ICdDb21wb3VuZCBncm93dGggaGFwcGVucyB3aGVuIHlvdXIgZ2FpbnMgZWFybiB0aGVpciBvd24gZ2FpbnMuIE92ZXIgZGVjYWRlcywgdGhlIGxhc3Qgb25lIG9yIHR3byBkb3VibGluZ3MgY3JlYXRlIG1vc3Qgb2YgdGhlIHRvdGFsIHZhbHVlXHUyMDE0anVzdCBsaWtlIHRoZSBmaW5hbCBkYXlzIG9mIHRoZSBsaWx5IHBvbmQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1BhcmVudCAmIFN0dWRlbnQgVGlwOiBUaGUgc2FtZSBtYXRoIGFwcGxpZXMgaW4gcmV2ZXJzZSB0byBoaWdoLWludGVyZXN0IGRlYnRcdTIwMTRrbm93aW5nIGRvdWJsaW5nIHRpbWUgaGVscHMgeW91IHN0YXkgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGN1cnZlIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRUNPU1lTVEVNX01JTEVTVE9ORVM6IEVjb3N5c3RlbU1pbGVzdG9uZVtdID0gW1xuICB7XG4gICAgaWQ6ICdnbG93aW5nLWxpbHknLFxuICAgIG5hbWU6ICdHbG93aW5nIExpbHknLFxuICAgIGljb246ICdcdUQ4M0VcdURFQjcnLFxuICAgIHJlcXVpcmVkU2NvcmU6IDEwMCxcbiAgICBkZXNjcmlwdGlvbjogJ0Jpb2x1bWluZXNjZW50IGVtZXJhbGQtZ29sZCBsaWxpZXMgaWxsdW1pbmF0ZSB0aGUgcG9uZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkcmFnb25mbHknLFxuICAgIG5hbWU6ICdFbWVyYWxkIERyYWdvbmZseScsXG4gICAgaWNvbjogJ1x1RDgzRVx1REVCMCcsXG4gICAgcmVxdWlyZWRTY29yZTogMzAwLFxuICAgIGRlc2NyaXB0aW9uOiAnQSBzaGltbWVyaW5nIHR1cnF1b2lzZSBkcmFnb25mbHkgZ2xpZGVzIGFib3ZlIHRoZSB3YXRlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb3R1cy1ibG9vbScsXG4gICAgbmFtZTogJ1JhZGlhbnQgTG90dXMnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMzgnLFxuICAgIHJlcXVpcmVkU2NvcmU6IDU1MCxcbiAgICBkZXNjcmlwdGlvbjogJ0Egc2VyZW5lIHBlYXJsLXBpbmsgbG90dXMgb3BlbnMgYXQgdGhlIGhlYXJ0IG9mIHRoZSBzYW5jdHVhcnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAna2luZ2Zpc2hlcicsXG4gICAgbmFtZTogJ1JpdmVyIEtpbmdmaXNoZXInLFxuICAgIGljb246ICdcdUQ4M0RcdURDMjYnLFxuICAgIHJlcXVpcmVkU2NvcmU6IDgwMCxcbiAgICBkZXNjcmlwdGlvbjogJ0Egc2xlZWsgdGVhbC1hbmQtYW1iZXIga2luZ2Zpc2hlciBwZXJjaGVzIG9uIHRoZSBwb25kIHJlZWRzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZWNvc3lzdGVtU2NvcmU6IDAsXG4gIHVubG9ja2VkU2NlbmFyaW9zOiBbJ2xpbHktcG9uZCddLFxuICBjb21wbGV0ZWRTY2VuYXJpb3M6IFtdLFxuICBiZXN0QWNjdXJhY3k6IHt9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB1bmxvY2tlZE1pbGVzdG9uZXM6IFtdLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWxFeHBvbmVudGlhbChzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBzY2VuYXJpby55U3RhcnQgKiBNYXRoLnBvdygyLCB4IC8gc2NlbmFyaW8uZG91YmxpbmdQZXJpb2QpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbExpbmVhcihzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBzY2VuYXJpby5saW5lYXJTdGFydCArIHNjZW5hcmlvLmxpbmVhclNsb3BlICogeDtcbn1cbiIsICJpbXBvcnQgeyBFQ09TWVNURU1fTUlMRVNUT05FUywgZXZhbEV4cG9uZW50aWFsLCBldmFsTGluZWFyIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVJ1bnRpbWVTdGF0ZSxcbiAgTGF5b3V0TWV0cmljcyxcbiAgTWlsZXN0b25lSWQsXG4gIFBsb3RSZWN0LFxuICBTY2VuYXJpb0NvbmZpZyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBMaWx5UGFkU3BlYyB7XG4gIC8qKiBOb3JtYWxpemVkIGFuZ2xlIGFuZCByYWRpdXMgd2l0aGluIHRoZSBwb25kIChyID4gMSBvdmVyZmxvd3MgdGhlIHJpbSkgKi9cbiAgYW5nbGU6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgbm90Y2hBbmdsZTogbnVtYmVyO1xuICBzaGFkZTogbnVtYmVyO1xuICAvKiogVGhyZXNob2xkIGZyYWN0aW9uICgwLi4xLjI1KSBhdCB3aGljaCB0aGlzIHBhZCBhcHBlYXJzICovXG4gIGFwcGVhckF0OiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbG86IG51bWJlciwgaGk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChsbywgTWF0aC5taW4oaGksIHYpKTtcbn1cblxuZnVuY3Rpb24gbGVycChhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGEgKyAoYiAtIGEpICogdDtcbn1cblxuLyoqIERldGVybWluaXN0aWMgcHNldWRvLXJhbmRvbSBnZW5lcmF0b3IgZm9yIHN0YWJsZSBsaWx5IHBhZCBwb3NpdGlvbnMgKi9cbmZ1bmN0aW9uIHNlZWRlZFJhbmRvbShzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgcyA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIFBsb3R0ZXJSZW5kZXJlciB7XG4gIHByaXZhdGUgcGFkczogTGlseVBhZFNwZWNbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuaW5pdExpbHlQYWRzKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRMaWx5UGFkcygpOiB2b2lkIHtcbiAgICBjb25zdCByYW5kID0gc2VlZGVkUmFuZG9tKDg5NTIwMjYpO1xuICAgIGNvbnN0IHRvdGFsUGFkcyA9IDEzNTtcbiAgICB0aGlzLnBhZHMgPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWxQYWRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBpIC8gKHRvdGFsUGFkcyAtIDEpO1xuICAgICAgLy8gR29sZGVuLWFuZ2xlIHNwaXJhbCBkaXN0cmlidXRpb24gc28gcGFkcyBmaWxsIG9yZ2FuaWNhbGx5IGZyb20gY2VudGVyIG91dHdhcmQsXG4gICAgICAvLyBhbmQgdGhlIGxhc3QgfjIwJSBzcGlsbCBvdmVyIHRoZSBwb25kIHJpbSAocmFkaXVzIDAuOTYgLi4gMS4yNClcbiAgICAgIGNvbnN0IGdvbGRlbkFuZ2xlID0gaSAqIDIuMzk5OTYzMjMgKyAocmFuZCgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBiYXNlUiA9XG4gICAgICAgIGZyYWMgPD0gMC44MlxuICAgICAgICAgID8gTWF0aC5zcXJ0KGZyYWMgLyAwLjgyKSAqIDAuOTJcbiAgICAgICAgICA6IDAuOTQgKyAoKGZyYWMgLSAwLjgyKSAvIDAuMTgpICogMC4zO1xuICAgICAgdGhpcy5wYWRzLnB1c2goe1xuICAgICAgICBhbmdsZTogZ29sZGVuQW5nbGUsXG4gICAgICAgIHJhZGl1czogYmFzZVIsXG4gICAgICAgIHNpemU6IDAuMDg1ICsgcmFuZCgpICogMC4wNjUsXG4gICAgICAgIG5vdGNoQW5nbGU6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzaGFkZTogcmFuZCgpLFxuICAgICAgICBhcHBlYXJBdDogZnJhYyAqIDEuMTgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZUxheW91dChcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIHRvcENsZWFyYW5jZTogbnVtYmVyLFxuICAgIGJvdHRvbUNsZWFyYW5jZTogbnVtYmVyXG4gICk6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IHBhZFggPSB3aWR0aCA8IDY0MCA/IDEwIDogMTg7XG4gICAgY29uc3QgZ2FwID0gd2lkdGggPCA2NDAgPyAxMCA6IDE0O1xuICAgIGNvbnN0IGF2YWlsVG9wID0gTWF0aC5tYXgoMTIsIHRvcENsZWFyYW5jZSk7XG4gICAgY29uc3QgYXZhaWxCb3R0b20gPSBNYXRoLm1heCgxMiwgYm90dG9tQ2xlYXJhbmNlKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIGF2YWlsVG9wIC0gYXZhaWxCb3R0b20pO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSBwYWRYICogMik7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gd2lkdGggPCBoZWlnaHQgKiAxLjA1O1xuXG4gICAgbGV0IHBsb3RQYW5lbDogUGxvdFJlY3Q7XG4gICAgbGV0IHBvbmRQYW5lbDogUGxvdFJlY3Q7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3QgcG9uZEggPSBNYXRoLnJvdW5kKGF2YWlsSCAqIDAuMzkpO1xuICAgICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxNTAsIGF2YWlsSCAtIHBvbmRIIC0gZ2FwKTtcbiAgICAgIHBvbmRQYW5lbCA9IHsgeDogcGFkWCwgeTogYXZhaWxUb3AsIHc6IGF2YWlsVywgaDogcG9uZEggfTtcbiAgICAgIHBsb3RQYW5lbCA9IHsgeDogcGFkWCwgeTogYXZhaWxUb3AgKyBwb25kSCArIGdhcCwgdzogYXZhaWxXLCBoOiBwbG90SCB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwbG90VyA9IE1hdGgucm91bmQoKGF2YWlsVyAtIGdhcCkgKiAwLjYpO1xuICAgICAgY29uc3QgcG9uZFcgPSBhdmFpbFcgLSBnYXAgLSBwbG90VztcbiAgICAgIHBsb3RQYW5lbCA9IHsgeDogcGFkWCwgeTogYXZhaWxUb3AsIHc6IHBsb3RXLCBoOiBhdmFpbEggfTtcbiAgICAgIHBvbmRQYW5lbCA9IHsgeDogcGFkWCArIHBsb3RXICsgZ2FwLCB5OiBhdmFpbFRvcCwgdzogcG9uZFcsIGg6IGF2YWlsSCB9O1xuICAgIH1cblxuICAgIGNvbnN0IGxlZnRBeGlzUGFkID0gd2lkdGggPCA2NDAgPyA0OCA6IDU4O1xuICAgIGNvbnN0IHJpZ2h0QXhpc1BhZCA9IHdpZHRoIDwgNjQwID8gMTYgOiAyNDtcbiAgICBjb25zdCB0b3BQbG90UGFkID0gd2lkdGggPCA2NDAgPyAzNCA6IDQyO1xuICAgIGNvbnN0IGJvdHRvbVBsb3RQYWQgPSB3aWR0aCA8IDY0MCA/IDM0IDogNDA7XG5cbiAgICBjb25zdCBwbG90SW5uZXI6IFBsb3RSZWN0ID0ge1xuICAgICAgeDogcGxvdFBhbmVsLnggKyBsZWZ0QXhpc1BhZCxcbiAgICAgIHk6IHBsb3RQYW5lbC55ICsgdG9wUGxvdFBhZCxcbiAgICAgIHc6IE1hdGgubWF4KDEwMCwgcGxvdFBhbmVsLncgLSBsZWZ0QXhpc1BhZCAtIHJpZ2h0QXhpc1BhZCksXG4gICAgICBoOiBNYXRoLm1heCg4MCwgcGxvdFBhbmVsLmggLSB0b3BQbG90UGFkIC0gYm90dG9tUGxvdFBhZCksXG4gICAgfTtcblxuICAgIHJldHVybiB7IHdpZHRoLCBoZWlnaHQsIGlzUG9ydHJhaXQsIHBsb3RQYW5lbCwgcGxvdElubmVyLCBwb25kUGFuZWwgfTtcbiAgfVxuXG4gIHB1YmxpYyB4VG9DYW52YXMoc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLCBwbG90OiBQbG90UmVjdCwgeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCB0ID0gKHggLSBzY2VuYXJpby54TWluKSAvIChzY2VuYXJpby54TWF4IC0gc2NlbmFyaW8ueE1pbik7XG4gICAgcmV0dXJuIHBsb3QueCArIGNsYW1wKHQsIDAsIDEpICogcGxvdC53O1xuICB9XG5cbiAgcHVibGljIGNhbnZhc1RvWChzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsIHBsb3Q6IFBsb3RSZWN0LCBweDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCB0ID0gY2xhbXAoKHB4IC0gcGxvdC54KSAvIHBsb3QudywgMCwgMSk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoc2NlbmFyaW8ueE1pbiArIHQgKiAoc2NlbmFyaW8ueE1heCAtIHNjZW5hcmlvLnhNaW4pKTtcbiAgfVxuXG4gIHB1YmxpYyB5VG9DYW52YXMoXG4gICAgc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLFxuICAgIHBsb3Q6IFBsb3RSZWN0LFxuICAgIHZhbDogbnVtYmVyLFxuICAgIHNjYWxlTW9ycGg6IG51bWJlclxuICApOiBudW1iZXIge1xuICAgIGNvbnN0IGxpbk5vcm0gPSBjbGFtcCh2YWwgLyBzY2VuYXJpby55TWF4LCAwLCAxLjA4KTtcbiAgICBjb25zdCBsb2dNaW4gPSBNYXRoLmxvZzEwKHNjZW5hcmlvLnlMb2dNaW4pO1xuICAgIGNvbnN0IGxvZ01heCA9IE1hdGgubG9nMTAoc2NlbmFyaW8ueU1heCk7XG4gICAgY29uc3QgY2xhbXBlZFZhbCA9IE1hdGgubWF4KHZhbCwgc2NlbmFyaW8ueUxvZ01pbiAqIDAuODUpO1xuICAgIGNvbnN0IGxvZ05vcm0gPSBjbGFtcCgoTWF0aC5sb2cxMChjbGFtcGVkVmFsKSAtIGxvZ01pbikgLyAobG9nTWF4IC0gbG9nTWluKSwgMCwgMS4wOCk7XG4gICAgY29uc3Qgbm9ybSA9IGxlcnAobGluTm9ybSwgbG9nTm9ybSwgc2NhbGVNb3JwaCk7XG4gICAgcmV0dXJuIHBsb3QueSArIHBsb3QuaCAtIG5vcm0gKiBwbG90Lmg7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGxheW91dDogTGF5b3V0TWV0cmljcyxcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsXG4gICAgc3RhdGU6IEdhbWVSdW50aW1lU3RhdGUsXG4gICAgZWxhcHNlZFNlYzogbnVtYmVyLFxuICAgIHB1bHNlQWxwaGE6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IGxheW91dDtcblxuICAgIC8vIDEuIERlZXAgRW1lcmFsZC1TbGF0ZSBCYWNrZ3JvdW5kIHdpdGggc3VidGxlIHJhZGlhbCB2aWduZXR0ZVxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC4zNSxcbiAgICAgIDQwLFxuICAgICAgd2lkdGggKiAwLjUsXG4gICAgICBoZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqIDAuODVcbiAgICApO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwYjI2MjEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMDYxNzE0Jyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzAzMGMwYScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIGFtYmllbnQgcmFkYXIgYmFja2dyb3VuZCBncmlkIGxpbmVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjQ1LCAxNjUsIDAuMDM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3QgYmdTdGVwID0gNDg7XG4gICAgZm9yIChsZXQgZ3ggPSBiZ1N0ZXA7IGd4IDwgd2lkdGg7IGd4ICs9IGJnU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgMCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBoZWlnaHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9IGJnU3RlcDsgZ3kgPCBoZWlnaHQ7IGd5ICs9IGJnU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBneSk7XG4gICAgICBjdHgubGluZVRvKHdpZHRoLCBneSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBSZW5kZXIgQ29vcmRpbmF0ZSBSYWRhciBQbG90dGVyIFBhbmVsXG4gICAgdGhpcy5yZW5kZXJQbG90UGFuZWwoY3R4LCBsYXlvdXQsIHNjZW5hcmlvLCBzdGF0ZSwgZWxhcHNlZFNlYywgcHVsc2VBbHBoYSk7XG5cbiAgICAvLyAzLiBSZW5kZXIgTGl2ZSBFbWVyYWxkIFBvbmQgJiBFY29zeXN0ZW0gUGFuZWxcbiAgICB0aGlzLnJlbmRlclBvbmRQYW5lbChjdHgsIGxheW91dCwgc2NlbmFyaW8sIHN0YXRlLCBlbGFwc2VkU2VjKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhbmVsRnJhbWUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHJlY3Q6IFBsb3RSZWN0LCB0aXRsZTogc3RyaW5nLCByaWdodFRhZz86IHN0cmluZyk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCByZWN0LngsIHJlY3QueSwgcmVjdC53LCByZWN0LmgsIDE2KTtcbiAgICBjb25zdCBwYW5lbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocmVjdC54LCByZWN0LnksIHJlY3QueCwgcmVjdC55ICsgcmVjdC5oKTtcbiAgICBwYW5lbEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDMwLCAyNSwgMC44OCknKTtcbiAgICBwYW5lbEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDE4LCAxNSwgMC45MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcGFuZWxHcmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDI0NSwgMTY1LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ29ybmVyIHJhZGFyIGJyYWNrZXRzXG4gICAgY29uc3QgYiA9IDEyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDUyLCAyNDUsIDE2NSwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIC8vIFRvcC1sZWZ0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocmVjdC54ICsgMSwgcmVjdC55ICsgYiArIDYpO1xuICAgIGN0eC5saW5lVG8ocmVjdC54ICsgMSwgcmVjdC55ICsgNik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocmVjdC54ICsgMSwgcmVjdC55ICsgMSwgcmVjdC54ICsgNiwgcmVjdC55ICsgMSk7XG4gICAgY3R4LmxpbmVUbyhyZWN0LnggKyBiICsgNiwgcmVjdC55ICsgMSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIFRvcC1yaWdodFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlY3QueCArIHJlY3QudyAtIGIgLSA2LCByZWN0LnkgKyAxKTtcbiAgICBjdHgubGluZVRvKHJlY3QueCArIHJlY3QudyAtIDYsIHJlY3QueSArIDEpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHJlY3QueCArIHJlY3QudyAtIDEsIHJlY3QueSArIDEsIHJlY3QueCArIHJlY3QudyAtIDEsIHJlY3QueSArIDYpO1xuICAgIGN0eC5saW5lVG8ocmVjdC54ICsgcmVjdC53IC0gMSwgcmVjdC55ICsgYiArIDYpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBhbmVsIEhlYWRlciBMYWJlbFxuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNmVlN2I3JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGl0bGUudG9VcHBlckNhc2UoKSwgcmVjdC54ICsgMTQsIHJlY3QueSArIDE3KTtcblxuICAgIGlmIChyaWdodFRhZykge1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzk5ZDVjMCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC5maWxsVGV4dChyaWdodFRhZywgcmVjdC54ICsgcmVjdC53IC0gMTQsIHJlY3QueSArIDE3KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQbG90UGFuZWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgbGF5b3V0OiBMYXlvdXRNZXRyaWNzLFxuICAgIHNjZW5hcmlvOiBTY2VuYXJpb0NvbmZpZyxcbiAgICBzdGF0ZTogR2FtZVJ1bnRpbWVTdGF0ZSxcbiAgICBlbGFwc2VkU2VjOiBudW1iZXIsXG4gICAgcHVsc2VBbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgcGxvdFBhbmVsLCBwbG90SW5uZXIgfSA9IGxheW91dDtcbiAgICBjb25zdCBzY2FsZUxhYmVsID0gc3RhdGUuc2NhbGVNb3JwaCA+IDAuNSA/ICdMT0dBUklUSE1JQyBZLUFYSVMnIDogJ0xJTkVBUiBZLUFYSVMnO1xuICAgIHRoaXMuZHJhd1BhbmVsRnJhbWUoY3R4LCBwbG90UGFuZWwsICdDb29yZGluYXRlIFJhZGFyIFBsb3R0ZXInLCBzY2FsZUxhYmVsKTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBQbG90IGludGVyaW9yIHN1YnRsZSBiYWNrZHJvcFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzLCAxNCwgMTIsIDAuNTUpJztcbiAgICBjdHguZmlsbFJlY3QocGxvdElubmVyLngsIHBsb3RJbm5lci55LCBwbG90SW5uZXIudywgcGxvdElubmVyLmgpO1xuXG4gICAgLy8gRHJhdyBZLWF4aXMgZ3JpZGxpbmVzICYgbGFiZWxzIChjcm9zc2ZhZGUgYmV0d2VlbiBsaW5lYXIgYW5kIGxvZyB0aWNrcylcbiAgICB0aGlzLmRyYXdZR3JpZChjdHgsIHNjZW5hcmlvLCBwbG90SW5uZXIsIHN0YXRlLnNjYWxlTW9ycGgpO1xuXG4gICAgLy8gRHJhdyBYLWF4aXMgZ3JpZGxpbmVzICYgbGFiZWxzXG4gICAgdGhpcy5kcmF3WEdyaWQoY3R4LCBzY2VuYXJpbywgcGxvdElubmVyKTtcblxuICAgIC8vIFRhcmdldCBUaHJlc2hvbGQgTGluZSAoRGFzaGVkIEdvbGQvRW1lcmFsZClcbiAgICBjb25zdCB0YXJnZXRQeSA9IHRoaXMueVRvQ2FudmFzKHNjZW5hcmlvLCBwbG90SW5uZXIsIHNjZW5hcmlvLnRhcmdldFksIHN0YXRlLnNjYWxlTW9ycGgpO1xuICAgIGlmICh0YXJnZXRQeSA+PSBwbG90SW5uZXIueSAtIDQgJiYgdGFyZ2V0UHkgPD0gcGxvdElubmVyLnkgKyBwbG90SW5uZXIuaCArIDQpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzcsIDZdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MiwgMjExLCA3NywgMC44MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNzU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBsb3RJbm5lci54LCB0YXJnZXRQeSk7XG4gICAgICBjdHgubGluZVRvKHBsb3RJbm5lci54ICsgcGxvdElubmVyLncsIHRhcmdldFB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFRocmVzaG9sZCBwaWxsIGxhYmVsXG4gICAgICBjb25zdCBsYWJlbCA9IGBUYXJnZXQ6ICR7c2NlbmFyaW8uZm9ybWF0WShzY2VuYXJpby50YXJnZXRZKX1gO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDE0O1xuICAgICAgY29uc3QgbHggPSBwbG90SW5uZXIueCArIDg7XG4gICAgICBjb25zdCBseSA9IGNsYW1wKHRhcmdldFB5IC0gMTIsIHBsb3RJbm5lci55ICsgMTIsIHBsb3RJbm5lci55ICsgcGxvdElubmVyLmggLSAxNCk7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGx4LCBseSAtIDEwLCB0dywgMjAsIDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAyOCwgMTIsIDAuOTIpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTIsIDIxMSwgNzcsIDAuNyknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZGU2OGEnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbHggKyA3LCBseSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSBob3cgZmFyIHRvIGRyYXcgdGhlIGN1cnZlc1xuICAgIGNvbnN0IGlzVGl0bGVEZW1vID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGRyYXdNYXhYID0gaXNUaXRsZURlbW9cbiAgICAgID8gKChlbGFwc2VkU2VjICogNS4yKSAlIChzY2VuYXJpby54TWF4ICsgNSkpXG4gICAgICA6IHN0YXRlLnNpbXVsYXRpbmcgfHwgc3RhdGUuc2ltRmluaXNoZWRcbiAgICAgID8gc3RhdGUuc2ltQ3VycmVudFhcbiAgICAgIDogc2NlbmFyaW8ueE1pbiArIChzY2VuYXJpby54TWF4IC0gc2NlbmFyaW8ueE1pbikgKiAwLjE0OyAvLyBTdWJ0bGUgZWFybHkgaGludCBzZWdtZW50XG5cbiAgICAvLyBDbGlwIGN1cnZlcyB0byBwbG90IGlubmVyIGFyZWFcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdChwbG90SW5uZXIueCwgcGxvdElubmVyLnkgLSA2LCBwbG90SW5uZXIudywgcGxvdElubmVyLmggKyAxMik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIExpbmVhciBDb21wYXJpc29uIExpbmUgKENvcmFsL0FtYmVyKVxuICAgIHRoaXMuZHJhd0N1cnZlKFxuICAgICAgY3R4LFxuICAgICAgc2NlbmFyaW8sXG4gICAgICBwbG90SW5uZXIsXG4gICAgICBzdGF0ZS5zY2FsZU1vcnBoLFxuICAgICAgaXNUaXRsZURlbW8gfHwgc3RhdGUuc2ltdWxhdGluZyB8fCBzdGF0ZS5zaW1GaW5pc2hlZCA/IE1hdGgubWluKGRyYXdNYXhYLCBzY2VuYXJpby54TWF4KSA6IHNjZW5hcmlvLnhNYXgsXG4gICAgICAoeCkgPT4gZXZhbExpbmVhcihzY2VuYXJpbywgeCksXG4gICAgICAnI2ZiOTIzYycsXG4gICAgICAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMDgpJyxcbiAgICAgIDIuMixcbiAgICAgIHRydWVcbiAgICApO1xuXG4gICAgLy8gRXhwb25lbnRpYWwgQ3VydmUgKEdsb3dpbmcgRW1lcmFsZClcbiAgICB0aGlzLmRyYXdDdXJ2ZShcbiAgICAgIGN0eCxcbiAgICAgIHNjZW5hcmlvLFxuICAgICAgcGxvdElubmVyLFxuICAgICAgc3RhdGUuc2NhbGVNb3JwaCxcbiAgICAgIE1hdGgubWluKGRyYXdNYXhYLCBzY2VuYXJpby54TWF4KSxcbiAgICAgICh4KSA9PiBldmFsRXhwb25lbnRpYWwoc2NlbmFyaW8sIHgpLFxuICAgICAgJyMzNGY1YTUnLFxuICAgICAgJ3JnYmEoNTIsIDI0NSwgMTY1LCAwLjE2KScsXG4gICAgICAzLjIsXG4gICAgICBmYWxzZVxuICAgICk7XG5cbiAgICAvLyBSYWRhciBzd2VlcCBkb3QgYXQgY3VycmVudCBzaW11bGF0aW9uIHRpcFxuICAgIGNvbnN0IGNsYW1wZWREcmF3WCA9IGNsYW1wKGRyYXdNYXhYLCBzY2VuYXJpby54TWluLCBzY2VuYXJpby54TWF4KTtcbiAgICBjb25zdCB0aXBZID0gZXZhbEV4cG9uZW50aWFsKHNjZW5hcmlvLCBjbGFtcGVkRHJhd1gpO1xuICAgIGNvbnN0IHRpcFB4ID0gdGhpcy54VG9DYW52YXMoc2NlbmFyaW8sIHBsb3RJbm5lciwgY2xhbXBlZERyYXdYKTtcbiAgICBjb25zdCB0aXBQeSA9IHRoaXMueVRvQ2FudmFzKHNjZW5hcmlvLCBwbG90SW5uZXIsIHRpcFksIHN0YXRlLnNjYWxlTW9ycGgpO1xuXG4gICAgaWYgKGlzVGl0bGVEZW1vIHx8IHN0YXRlLnNpbXVsYXRpbmcgfHwgc3RhdGUuc2ltRmluaXNoZWQpIHtcbiAgICAgIC8vIEdsb3dpbmcgcHVsc2UgaGFsb1xuICAgICAgY29uc3QgaGFsb1IgPSAxMCArIE1hdGguc2luKGVsYXBzZWRTZWMgKiA3KSAqIDM7XG4gICAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHRpcFB4LCB0aXBQeSwgMSwgdGlwUHgsIHRpcFB5LCBoYWxvUiAqIDIpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTIsIDI0NSwgMTY1LCAwLjk1KScpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMC41LCAncmdiYSg1MiwgMjQ1LCAxNjUsIDAuMzUpJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSg1MiwgMjQ1LCAxNjUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGlwUHgsIHRpcFB5LCBoYWxvUiAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VjZmRmNSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRpcFB4LCB0aXBQeSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBjbGlwXG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBQbGF5ZXIgUHJlZGljdGlvbiBDcm9zc2hhaXIgJiBQaW4gKGR1cmluZyBnYW1lcGxheSlcbiAgICBpZiAoIWlzVGl0bGVEZW1vKSB7XG4gICAgICBjb25zdCBndWVzc1B4ID0gdGhpcy54VG9DYW52YXMoc2NlbmFyaW8sIHBsb3RJbm5lciwgc3RhdGUucGxheWVyLnByZWRpY3Rpb25YKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNzgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3Vlc3NQeCwgcGxvdElubmVyLnkpO1xuICAgICAgY3R4LmxpbmVUbyhndWVzc1B4LCBwbG90SW5uZXIueSArIHBsb3RJbm5lci5oKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFRhcmdldCBpbnRlcnNlY3Rpb24gcGluXG4gICAgICBjb25zdCBwaW5SID0gOCArIE1hdGguc2luKGVsYXBzZWRTZWMgKiA0KSAqIDEuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGd1ZXNzUHgsIHRhcmdldFB5LCBwaW5SLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBlYTVlOSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGd1ZXNzUHgsIHRhcmdldFB5LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEZsb2F0aW5nIEd1ZXNzIFBpbGwgYWJvdmUgcGluXG4gICAgICBjb25zdCBndWVzc0xhYmVsID0gYCR7c2NlbmFyaW8udW5pdFNpbmd1bGFyfSAke3N0YXRlLnBsYXllci5wcmVkaWN0aW9uWH1gO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IGd3ID0gY3R4Lm1lYXN1cmVUZXh0KGd1ZXNzTGFiZWwpLndpZHRoICsgMTQ7XG4gICAgICBjb25zdCBneCA9IGNsYW1wKGd1ZXNzUHggLSBndyAvIDIsIHBsb3RJbm5lci54ICsgMiwgcGxvdElubmVyLnggKyBwbG90SW5uZXIudyAtIGd3IC0gMik7XG4gICAgICBjb25zdCBneSA9IGNsYW1wKHRhcmdldFB5IC0gMzAsIHBsb3RJbm5lci55ICsgNCwgcGxvdElubmVyLnkgKyBwbG90SW5uZXIuaCAtIDI2KTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgZ3gsIGd5LCBndywgMjIsIDcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDM2LCA0OCwgMC45NCknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTBmMmZlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChndWVzc0xhYmVsLCBneCArIGd3IC8gMiwgZ3kgKyAxMSk7XG5cbiAgICAgIC8vIFR1dG9yaWFsIFRhcC9EcmFnIGhpbnQgcGlsbCBiZWZvcmUgc2ltdWxhdGluZ1xuICAgICAgaWYgKHNjZW5hcmlvLmlzVHV0b3JpYWwgJiYgIXN0YXRlLnNpbXVsYXRpbmcgJiYgIXN0YXRlLnNpbUZpbmlzaGVkKSB7XG4gICAgICAgIGNvbnN0IGlzTmFycm93ID0gcGxvdElubmVyLncgPCA0NjA7XG4gICAgICAgIGNvbnN0IGhpbnRUZXh0ID0gaXNOYXJyb3dcbiAgICAgICAgICA/ICdUYXAgb3IgZHJhZyBncmlkIHRvIHByZWRpY3QnXG4gICAgICAgICAgOiAnVGFwIG9yIGRyYWcgb24gdGhlIGdyaWQgdG8gcGxhY2UgeW91ciBwcmVkaWN0aW9uJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNDAwIDEycHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY29uc3QgaHcgPSBjdHgubWVhc3VyZVRleHQoaGludFRleHQpLndpZHRoICsgMjA7XG4gICAgICAgIGNvbnN0IGh4ID0gcGxvdElubmVyLnggKyAocGxvdElubmVyLncgLSBodykgLyAyO1xuICAgICAgICBjb25zdCBoeSA9IGlzTmFycm93ID8gcGxvdElubmVyLnkgKyBwbG90SW5uZXIuaCAtIDM0IDogcGxvdElubmVyLnkgKyAxMDtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBoeCwgaHksIGh3LCAyNCwgMTIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMzgsIDMwLCAwLjg4KSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDUyLCAyNDUsIDE2NSwgMC41NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlY2ZkZjUnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGhpbnRUZXh0LCBwbG90SW5uZXIueCArIHBsb3RJbm5lci53IC8gMiwgaHkgKyAxMik7XG4gICAgICB9XG5cbiAgICAgIC8vIFRydWUgVGlwcGluZyBQb2ludCBSZXZlYWwgTWFya2VyIG9uY2UgY3Jvc3NlZFxuICAgICAgaWYgKChzdGF0ZS5zaW11bGF0aW5nIHx8IHN0YXRlLnNpbUZpbmlzaGVkKSAmJiBzdGF0ZS5zaW1DdXJyZW50WCA+PSBzY2VuYXJpby50cnVlVGlwcGluZ1gpIHtcbiAgICAgICAgY29uc3QgdHJ1ZVB4ID0gdGhpcy54VG9DYW52YXMoc2NlbmFyaW8sIHBsb3RJbm5lciwgc2NlbmFyaW8udHJ1ZVRpcHBpbmdYKTtcblxuICAgICAgICAvLyBFeHBhbmRpbmcgcmFkYXIgcHVsc2UgcmluZ1xuICAgICAgICBpZiAocHVsc2VBbHBoYSA+IDAuMDEpIHtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1MiwgMjQ1LCAxNjUsICR7cHVsc2VBbHBoYS50b0ZpeGVkKDIpfSlgO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmModHJ1ZVB4LCB0YXJnZXRQeSwgMTAgKyAoMSAtIHB1bHNlQWxwaGEpICogMzgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTb2xpZCBlbWVyYWxkLWdvbGQgZGlhbW9uZCBtYXJrZXJcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRmNWE1JztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwMzE1MTAnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHRydWVQeCwgdGFyZ2V0UHkgLSA5KTtcbiAgICAgICAgY3R4LmxpbmVUbyh0cnVlUHggKyA5LCB0YXJnZXRQeSk7XG4gICAgICAgIGN0eC5saW5lVG8odHJ1ZVB4LCB0YXJnZXRQeSArIDkpO1xuICAgICAgICBjdHgubGluZVRvKHRydWVQeCAtIDksIHRhcmdldFB5KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gQWN0dWFsIGxhYmVsIHBpbGxcbiAgICAgICAgY29uc3QgYWN0dWFsTGFiZWwgPSBgQWN0dWFsOiAke3NjZW5hcmlvLnVuaXRTaW5ndWxhcn0gJHtzY2VuYXJpby50cnVlVGlwcGluZ1h9YDtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY29uc3QgYXcgPSBjdHgubWVhc3VyZVRleHQoYWN0dWFsTGFiZWwpLndpZHRoICsgMTQ7XG4gICAgICAgIGNvbnN0IGF4ID0gY2xhbXAodHJ1ZVB4IC0gYXcgLyAyLCBwbG90SW5uZXIueCArIDIsIHBsb3RJbm5lci54ICsgcGxvdElubmVyLncgLSBhdyAtIDIpO1xuICAgICAgICBjb25zdCBheSA9IGNsYW1wKHRhcmdldFB5ICsgMTQsIHBsb3RJbm5lci55ICsgNCwgcGxvdElubmVyLnkgKyBwbG90SW5uZXIuaCAtIDI0KTtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBheCwgYXksIGF3LCAyMCwgNik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1LCAzNCwgMjQsIDAuOTUpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGY1YTUnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzNGY1YTUnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGFjdHVhbExhYmVsLCBheCArIGF3IC8gMiwgYXkgKyAxMCk7XG4gICAgICB9XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29tcGFjdCBDdXJ2ZSBMZWdlbmQgaW4gdG9wLXJpZ2h0IG9mIHBsb3RJbm5lclxuICAgIHRoaXMuZHJhd1Bsb3RMZWdlbmQoY3R4LCBwbG90SW5uZXIsIHNjZW5hcmlvKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdZR3JpZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsXG4gICAgcGxvdDogUGxvdFJlY3QsXG4gICAgc2NhbGVNb3JwaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICAvLyBMaW5lYXIgdGlja3NcbiAgICBpZiAoc2NhbGVNb3JwaCA8IDAuOTgpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHNjYWxlTW9ycGg7XG4gICAgICBjb25zdCBzdGVwcyA9IDQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHZhbCA9IChzY2VuYXJpby55TWF4IC8gc3RlcHMpICogaTtcbiAgICAgICAgY29uc3QgcHkgPSB0aGlzLnlUb0NhbnZhcyhzY2VuYXJpbywgcGxvdCwgdmFsLCBzY2FsZU1vcnBoKTtcbiAgICAgICAgaWYgKHB5IDwgcGxvdC55IC0gMiB8fCBweSA+IHBsb3QueSArIHBsb3QuaCArIDIpIGNvbnRpbnVlO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDUyLCAyNDUsIDE2NSwgJHsoMC4xMSAqIGFscGhhKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHBsb3QueCwgcHkpO1xuICAgICAgICBjdHgubGluZVRvKHBsb3QueCArIHBsb3QudywgcHkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDE1MywgMjEzLCAxOTIsICR7KDAuODUgKiBhbHBoYSkudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmZpbGxUZXh0KHNjZW5hcmlvLmZvcm1hdFkodmFsKSwgcGxvdC54IC0gNywgcHkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExvZyB0aWNrcyAocG93ZXJzIG9mIDEwKVxuICAgIGlmIChzY2FsZU1vcnBoID4gMC4wMikge1xuICAgICAgY29uc3QgYWxwaGEgPSBzY2FsZU1vcnBoO1xuICAgICAgY29uc3QgbWluUG93ID0gTWF0aC5jZWlsKE1hdGgubG9nMTAoc2NlbmFyaW8ueUxvZ01pbikpO1xuICAgICAgY29uc3QgbWF4UG93ID0gTWF0aC5mbG9vcihNYXRoLmxvZzEwKHNjZW5hcmlvLnlNYXgpKTtcbiAgICAgIGZvciAobGV0IHAgPSBtaW5Qb3c7IHAgPD0gbWF4UG93OyBwKyspIHtcbiAgICAgICAgY29uc3QgdmFsID0gTWF0aC5wb3coMTAsIHApO1xuICAgICAgICBjb25zdCBweSA9IHRoaXMueVRvQ2FudmFzKHNjZW5hcmlvLCBwbG90LCB2YWwsIHNjYWxlTW9ycGgpO1xuICAgICAgICBpZiAocHkgPCBwbG90LnkgLSAyIHx8IHB5ID4gcGxvdC55ICsgcGxvdC5oICsgMikgY29udGludWU7XG5cbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTIsIDI0NSwgMTY1LCAkeygwLjE2ICogYWxwaGEpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocGxvdC54LCBweSk7XG4gICAgICAgIGN0eC5saW5lVG8ocGxvdC54ICsgcGxvdC53LCBweSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTEwLCAyMzEsIDE4MywgJHsoMC45NSAqIGFscGhhKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHguZmlsbFRleHQoc2NlbmFyaW8uZm9ybWF0WSh2YWwpLCBwbG90LnggLSA3LCBweSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXhpcyBib3JkZXIgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjQ1LCAxNjUsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBsb3QueCwgcGxvdC55KTtcbiAgICBjdHgubGluZVRvKHBsb3QueCwgcGxvdC55ICsgcGxvdC5oKTtcbiAgICBjdHgubGluZVRvKHBsb3QueCArIHBsb3QudywgcGxvdC55ICsgcGxvdC5oKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3WEdyaWQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLFxuICAgIHBsb3Q6IFBsb3RSZWN0XG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuXG4gICAgY29uc3Qgc3BhbiA9IHNjZW5hcmlvLnhNYXggLSBzY2VuYXJpby54TWluO1xuICAgIGNvbnN0IHN0ZXAgPSBzcGFuIDw9IDE0ID8gMiA6IHNwYW4gPD0gMjYgPyA1IDogNTtcblxuICAgIGZvciAobGV0IHggPSBzY2VuYXJpby54TWluOyB4IDw9IHNjZW5hcmlvLnhNYXg7IHggKz0gc3RlcCkge1xuICAgICAgY29uc3QgcHggPSB0aGlzLnhUb0NhbnZhcyhzY2VuYXJpbywgcGxvdCwgeCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjQ1LCAxNjUsIDAuMDkpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgcGxvdC55KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHBsb3QueSArIHBsb3QuaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzk5ZDVjMCc7XG4gICAgICBjdHguZmlsbFRleHQoYCR7eH1gLCBweCwgcGxvdC55ICsgcGxvdC5oICsgNik7XG4gICAgfVxuXG4gICAgLy8gWC1heGlzIHVuaXQgbGFiZWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2ZWU3YjcnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dChzY2VuYXJpby51bml0UGx1cmFsLnRvVXBwZXJDYXNlKCksIHBsb3QueCArIHBsb3QudywgcGxvdC55ICsgcGxvdC5oICsgMjApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDdXJ2ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsXG4gICAgcGxvdDogUGxvdFJlY3QsXG4gICAgc2NhbGVNb3JwaDogbnVtYmVyLFxuICAgIG1heFg6IG51bWJlcixcbiAgICBmbjogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHN0cm9rZUNvbG9yOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBzdHJpbmcsXG4gICAgbGluZVdpZHRoOiBudW1iZXIsXG4gICAgZGFzaGVkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGlmIChtYXhYIDw9IHNjZW5hcmlvLnhNaW4pIHJldHVybjtcblxuICAgIGNvbnN0IHNhbXBsZXMgPSAxMTA7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG5cbiAgICBsZXQgZmlyc3RQeCA9IDA7XG4gICAgbGV0IGxhc3RQeCA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBzY2VuYXJpby54TWluICsgKChtYXhYIC0gc2NlbmFyaW8ueE1pbikgKiBpKSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCB5ID0gZm4oeCk7XG4gICAgICBjb25zdCBweCA9IHRoaXMueFRvQ2FudmFzKHNjZW5hcmlvLCBwbG90LCB4KTtcbiAgICAgIGNvbnN0IHB5ID0gdGhpcy55VG9DYW52YXMoc2NlbmFyaW8sIHBsb3QsIHksIHNjYWxlTW9ycGgpO1xuICAgICAgaWYgKGkgPT09IDApIHtcbiAgICAgICAgZmlyc3RQeCA9IHB4O1xuICAgICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBsYXN0UHggPSBweDtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IGFyZWEgZmlsbCB1bmRlciBleHBvbmVudGlhbCBjdXJ2ZVxuICAgIGlmICghZGFzaGVkKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmxpbmVUbyhsYXN0UHgsIHBsb3QueSArIHBsb3QuaCk7XG4gICAgICBjdHgubGluZVRvKGZpcnN0UHgsIHBsb3QueSArIHBsb3QuaCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBsb3QueSwgMCwgcGxvdC55ICsgcGxvdC5oKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGZpbGxDb2xvcik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNiwgMTg1LCAxMjksIDAuMDEpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN0cm9rZSBjdXJ2ZSB3aXRoIHN1YnRsZSBnbG93XG4gICAgaWYgKGRhc2hlZCkge1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA1XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHN0cm9rZUNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxpbmVXaWR0aDtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxvdExlZ2VuZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwbG90OiBQbG90UmVjdCxcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWdcbiAgKTogdm9pZCB7XG4gICAgaWYgKHBsb3QudyA8IDI0MCkgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgeCA9IHBsb3QueCArIHBsb3QudyAtIDg7XG4gICAgY29uc3QgeSA9IHBsb3QueSArIDEyO1xuICAgIGN0eC5mb250ID0gJzQwMCAxMXB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgLy8gRXhwb25lbnRpYWwgaXRlbVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2QxZmFlNSc7XG4gICAgY3R4LmZpbGxUZXh0KHNjZW5hcmlvLmV4cExhYmVsLCB4LCB5KTtcbiAgICBjb25zdCBleHBXID0gY3R4Lm1lYXN1cmVUZXh0KHNjZW5hcmlvLmV4cExhYmVsKS53aWR0aDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzNGY1YTUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHggLSBleHBXIC0gOSwgeSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBMaW5lYXIgaXRlbVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZDdhYSc7XG4gICAgY3R4LmZpbGxUZXh0KHNjZW5hcmlvLmxpbmVhckxhYmVsLCB4LCB5ICsgMTYpO1xuICAgIGNvbnN0IGxpblcgPSBjdHgubWVhc3VyZVRleHQoc2NlbmFyaW8ubGluZWFyTGFiZWwpLndpZHRoO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiOTIzYyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCAtIGxpblcgLSA5LCB5ICsgMTYsIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBvbmRQYW5lbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsYXlvdXQ6IExheW91dE1ldHJpY3MsXG4gICAgc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLFxuICAgIHN0YXRlOiBHYW1lUnVudGltZVN0YXRlLFxuICAgIGVsYXBzZWRTZWM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHBvbmRQYW5lbCB9ID0gbGF5b3V0O1xuICAgIGNvbnN0IHRoZW1lVGl0bGUgPVxuICAgICAgc2NlbmFyaW8udGhlbWUgPT09ICdwb25kJ1xuICAgICAgICA/ICdMaXZlIEVtZXJhbGQgUG9uZCdcbiAgICAgICAgOiBzY2VuYXJpby50aGVtZSA9PT0gJ3ZpcmFsJ1xuICAgICAgICA/ICdCaW8tVGhyZXNob2xkIFNhbmN0dWFyeSdcbiAgICAgICAgOiBzY2VuYXJpby50aGVtZSA9PT0gJ3NvbGFyJ1xuICAgICAgICA/ICdTb2xhciBMaWx5IFNhbmN0dWFyeSdcbiAgICAgICAgOiAnQ29tcG91bmQgU2FuY3R1YXJ5JztcblxuICAgIHRoaXMuZHJhd1BhbmVsRnJhbWUoXG4gICAgICBjdHgsXG4gICAgICBwb25kUGFuZWwsXG4gICAgICB0aGVtZVRpdGxlLFxuICAgICAgYCR7c3RhdGUudW5sb2NrZWRNaWxlc3RvbmVzLmxlbmd0aH0vJHtFQ09TWVNURU1fTUlMRVNUT05FUy5sZW5ndGh9IFVOTE9DS1NgXG4gICAgKTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBQb25kIGNlbnRlciAmIHJhZGl1c1xuICAgIGNvbnN0IGhlYWRlckggPSAyODtcbiAgICBjb25zdCBmb290ZXJIID0gcG9uZFBhbmVsLmggPCAxOTAgPyAzNCA6IDUyO1xuICAgIGNvbnN0IGN4ID0gcG9uZFBhbmVsLnggKyBwb25kUGFuZWwudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHBvbmRQYW5lbC55ICsgaGVhZGVySCArIChwb25kUGFuZWwuaCAtIGhlYWRlckggLSBmb290ZXJIKSAqIDAuNTtcbiAgICBjb25zdCByeCA9IE1hdGgubWluKHBvbmRQYW5lbC53ICogMC40MSwgKHBvbmRQYW5lbC5oIC0gaGVhZGVySCAtIGZvb3RlckgpICogMC40NCk7XG4gICAgY29uc3QgcnkgPSByeCAqIDAuODY7XG5cbiAgICAvLyBDbGlwIHRvIHBvbmQgcGFuZWwgaW50ZXJpb3JcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBwb25kUGFuZWwueCArIDIsIHBvbmRQYW5lbC55ICsgMjQsIHBvbmRQYW5lbC53IC0gNCwgcG9uZFBhbmVsLmggLSAyNiwgMTQpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBPdXRlciBzaG9yZSBiYW5rIGdsb3dcbiAgICBjb25zdCBiYW5rR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJ4ICogMC42NSwgY3gsIGN5LCByeCAqIDEuMzIpO1xuICAgIGJhbmtHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNiwgMTg1LCAxMjksIDAuMjUpJyk7XG4gICAgYmFua0dyYWQuYWRkQ29sb3JTdG9wKDAuNywgJ3JnYmEoNiwgNDIsIDM0LCAwLjM1KScpO1xuICAgIGJhbmtHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0LCAxOCwgMTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhbmtHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIHJ4ICogMS4zMiwgcnkgKiAxLjMyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFdhdGVyIGJvZHlcbiAgICBjb25zdCB3YXRlckdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSByeCAqIDAuMiwgY3kgLSByeSAqIDAuMiwgcnggKiAwLjEsIGN4LCBjeSwgcngpO1xuICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZjVlNTMnKTtcbiAgICB3YXRlckdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjMDkzYzM2Jyk7XG4gICAgd2F0ZXJHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA1MjQyMCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB3YXRlckdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFBvbmQgYm9yZGVyIHJpbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBbmltYXRlZCBjb25jZW50cmljIHdhdGVyIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcGhhc2UgPSAoZWxhcHNlZFNlYyAqIDAuMjggKyBpIC8gMykgJSAxO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHBoYXNlKSAqIDAuMjI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxMTAsIDIzMSwgMTgzLCAke2FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcnggKiAoMC4yICsgcGhhc2UgKiAwLjc4KSwgcnkgKiAoMC4yICsgcGhhc2UgKiAwLjc4KSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgY3VycmVudCBub3JtYWxpemVkIGV4cG9uZW50aWFsIHByb2dyZXNzICgwIC4uIDEuMjUgZm9yIG92ZXJmbG93KVxuICAgIGNvbnN0IGlzVGl0bGVEZW1vID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGN1cnJlbnRYID0gaXNUaXRsZURlbW9cbiAgICAgID8gKGVsYXBzZWRTZWMgKiA1LjIpICUgKHNjZW5hcmlvLnhNYXggKyA1KVxuICAgICAgOiBzdGF0ZS5zaW11bGF0aW5nIHx8IHN0YXRlLnNpbUZpbmlzaGVkXG4gICAgICA/IHN0YXRlLnNpbUN1cnJlbnRYXG4gICAgICA6IHNjZW5hcmlvLnhNaW47XG5cbiAgICBjb25zdCBjdXJyZW50WSA9IGV2YWxFeHBvbmVudGlhbChzY2VuYXJpbywgTWF0aC5taW4oY3VycmVudFgsIHNjZW5hcmlvLnhNYXgpKTtcbiAgICBjb25zdCBmaWxsUmF0aW8gPVxuICAgICAgc2NlbmFyaW8uaWQgPT09ICdsaWx5LXBvbmQnXG4gICAgICAgID8gY3VycmVudFkgLyAxMDAgLy8gMC41IGF0IERheSAyOSwgMS4wIGF0IERheSAzMCwgPjEuMCBvdmVyZmxvd3MhXG4gICAgICAgIDogY2xhbXAoY3VycmVudFkgLyAoc2NlbmFyaW8udGFyZ2V0WSAqIDEuNDUpLCAwLCAxLjIyKTtcblxuICAgIC8vIERyYXcgTGlseSBQYWRzIG11bHRpcGx5aW5nIGV4cG9uZW50aWFsbHkgKGFuZCBvdmVyZmxvd2luZyByaW0gcGFzdCAxLjAhKVxuICAgIC8vIEF0IERheSAwIChmaWxsUmF0aW8gbmVhciAwKSwgb25seSB0aGUgZmlyc3QgdGlueSBzZWVkIHBhZCBpcyB2aXNpYmxlIHNvIHRoZVxuICAgIC8vIGV4cG9uZW50aWFsIGV4cGxvc2lvbiBhdCBEYXkgMjUtMzEgaXMgdmlzdWFsbHkgZHJhbWF0aWMuXG4gICAgY29uc3QgYWN0aXZlUGFkTGltaXQgPSBNYXRoLm1heCgwLjAwNCwgZmlsbFJhdGlvKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcGFkID0gdGhpcy5wYWRzW2ldO1xuICAgICAgaWYgKGkgPiAwICYmIHBhZC5hcHBlYXJBdCA+IGFjdGl2ZVBhZExpbWl0KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcG9wU2NhbGUgPVxuICAgICAgICBpID09PSAwICYmIGZpbGxSYXRpbyA8IDAuMDFcbiAgICAgICAgICA/IDAuNDVcbiAgICAgICAgICA6IGNsYW1wKChhY3RpdmVQYWRMaW1pdCAtIHBhZC5hcHBlYXJBdCkgKiA4ICsgMC4zNSwgMC4zNSwgMSk7XG4gICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MocGFkLmFuZ2xlKSAqIHBhZC5yYWRpdXMgKiByeDtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihwYWQuYW5nbGUpICogcGFkLnJhZGl1cyAqIHJ5O1xuICAgICAgY29uc3QgciA9IHBhZC5zaXplICogcnggKiBwb3BTY2FsZTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKGVsYXBzZWRTZWMgKiAxLjggKyBpICogMC43KSAqIDEuMjtcblxuICAgICAgdGhpcy5kcmF3TGlseVBhZChjdHgsIHB4LCBweSArIGJvYiwgciwgcGFkLm5vdGNoQW5nbGUsIHBhZC5zaGFkZSwgc2NlbmFyaW8udGhlbWUpO1xuICAgIH1cblxuICAgIC8vIFNjZW5hcmlvLXNwZWNpZmljIHRocmVzaG9sZCBhdXJhIHJpbmcgd2hlbiBjcm9zc2luZyB0aXBwaW5nIHBvaW50XG4gICAgaWYgKGN1cnJlbnRYID49IHNjZW5hcmlvLnRydWVUaXBwaW5nWCAmJiAoaXNUaXRsZURlbW8gfHwgc3RhdGUuc2ltdWxhdGluZyB8fCBzdGF0ZS5zaW1GaW5pc2hlZCkpIHtcbiAgICAgIGNvbnN0IGF1cmFDb2xvciA9XG4gICAgICAgIHNjZW5hcmlvLnRoZW1lID09PSAndmlyYWwnXG4gICAgICAgICAgPyAncmdiYSgyNTEsIDE0NiwgNjAsIDAuNTUpJ1xuICAgICAgICAgIDogc2NlbmFyaW8udGhlbWUgPT09ICdzb2xhcidcbiAgICAgICAgICA/ICdyZ2JhKDI1MiwgMjExLCA3NywgMC41NSknXG4gICAgICAgICAgOiAncmdiYSg1MiwgMjQ1LCAxNjUsIDAuNTUpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGF1cmFDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoY3gsIGN5LCByeCArIDUsIHJ5ICsgNSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBVbmxvY2tlZCBDYWxtIE5hdHVyZSBNaWxlc3RvbmVzIGluc2lkZSB0aGUgcG9uZFxuICAgIHRoaXMucmVuZGVyTWlsZXN0b25lc0luUG9uZChjdHgsIGN4LCBjeSwgcngsIHJ5LCBzdGF0ZS51bmxvY2tlZE1pbGVzdG9uZXMsIGVsYXBzZWRTZWMpO1xuXG4gICAgLy8gQm90dG9tIExpdmUgUmVhZG91dCArIE1pbGVzdG9uZSBTdHJpcFxuICAgIGNvbnN0IHJlYWRvdXRZID0gcG9uZFBhbmVsLnkgKyBwb25kUGFuZWwuaCAtIGZvb3RlckggKyAxMDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2VjZmRmNSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCBzaG93blggPSBNYXRoLm1pbihNYXRoLnJvdW5kKGN1cnJlbnRYKSwgc2NlbmFyaW8ueE1heCk7XG4gICAgY29uc3QgbGl2ZVN0YXR1cyA9XG4gICAgICBpc1RpdGxlRGVtbyB8fCBzdGF0ZS5zaW11bGF0aW5nIHx8IHN0YXRlLnNpbUZpbmlzaGVkXG4gICAgICAgID8gYCR7c2NlbmFyaW8udW5pdFNpbmd1bGFyfSAke3Nob3duWH0gIFx1MjAyMiAgJHtzY2VuYXJpby55VW5pdExhYmVsfTogJHtzY2VuYXJpby5mb3JtYXRZKGN1cnJlbnRZKX1gXG4gICAgICAgIDogYFJlYWR5IHRvIHNpbXVsYXRlICBcdTIwMjIgIFRhcmdldDogJHtzY2VuYXJpby5mb3JtYXRZKHNjZW5hcmlvLnRhcmdldFkpfWA7XG4gICAgY3R4LmZpbGxUZXh0KGxpdmVTdGF0dXMsIGN4LCByZWFkb3V0WSk7XG5cbiAgICAvLyBNaWxlc3RvbmUgYmFkZ2VzIHJvdyAoaWYgZW5vdWdoIHZlcnRpY2FsIHJvb20pXG4gICAgaWYgKGZvb3RlckggPj0gNDgpIHtcbiAgICAgIGNvbnN0IGJhZGdlWSA9IHJlYWRvdXRZICsgMjE7XG4gICAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5taW4oOTIsIChwb25kUGFuZWwudyAtIDI0KSAvIEVDT1NZU1RFTV9NSUxFU1RPTkVTLmxlbmd0aCk7XG4gICAgICBjb25zdCBzdGFydFggPSBjeCAtICgoRUNPU1lTVEVNX01JTEVTVE9ORVMubGVuZ3RoIC0gMSkgKiBzcGFjaW5nKSAvIDI7XG5cbiAgICAgIEVDT1NZU1RFTV9NSUxFU1RPTkVTLmZvckVhY2goKG0sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHN0YXRlLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhtLmlkKTtcbiAgICAgICAgY29uc3QgYnggPSBzdGFydFggKyBpZHggKiBzcGFjaW5nO1xuICAgICAgICBjb25zdCBzaG9ydE5hbWUgPSBtLm5hbWUuc3BsaXQoJyAnKS5wb3AoKSA/PyBtLm5hbWU7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB1bmxvY2tlZCA/ICcjZmNkMzRkJyA6ICdyZ2JhKDE1MywgMjEzLCAxOTIsIDAuNTIpJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoYCR7bS5pY29ufSAke3Nob3J0TmFtZX1gLCBieCwgYmFkZ2VZKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaWx5UGFkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIG5vdGNoQW5nbGU6IG51bWJlcixcbiAgICBzaGFkZTogbnVtYmVyLFxuICAgIHRoZW1lOiBTY2VuYXJpb0NvbmZpZ1sndGhlbWUnXVxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgY3R4LnJvdGF0ZShub3RjaEFuZ2xlKTtcblxuICAgIGxldCBmaWxsID0gc2hhZGUgPiAwLjUgPyAnIzEwYjk4MScgOiAnIzA1OTY2OSc7XG4gICAgbGV0IHN0cm9rZSA9ICcjNmVlN2I3JztcbiAgICBpZiAodGhlbWUgPT09ICdzb2xhcicpIHtcbiAgICAgIGZpbGwgPSBzaGFkZSA+IDAuNTUgPyAnIzEwYjk4MScgOiAnIzE0YjhhNic7XG4gICAgICBzdHJva2UgPSAnI2ZkZTY4YSc7XG4gICAgfSBlbHNlIGlmICh0aGVtZSA9PT0gJ2NvbXBvdW5kJykge1xuICAgICAgZmlsbCA9IHNoYWRlID4gMC41ID8gJyMxMGI5ODEnIDogJyMwZDk0ODgnO1xuICAgICAgc3Ryb2tlID0gJyNmY2QzNGQnO1xuICAgIH0gZWxzZSBpZiAodGhlbWUgPT09ICd2aXJhbCcpIHtcbiAgICAgIGZpbGwgPSBzaGFkZSA+IDAuNjUgPyAnI2Y1OWUwYicgOiAnIzEwYjk4MSc7XG4gICAgICBzdHJva2UgPSAnI2ZlZDdhYSc7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGZpbGw7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgMCk7XG4gICAgY3R4LmFyYygwLCAwLCByLCAwLjI4LCBNYXRoLlBJICogMiAtIDAuMjgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgwLjgsIHIgKiAwLjA4KTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSByYWRpYWwgdmVpblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGN0eC5saW5lVG8oLXIgKiAwLjc1LCAwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWlsZXN0b25lc0luUG9uZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcng6IG51bWJlcixcbiAgICByeTogbnVtYmVyLFxuICAgIHVubG9ja2VkOiBNaWxlc3RvbmVJZFtdLFxuICAgIHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICAvLyAxLiBHbG93aW5nIExpbHlcbiAgICBpZiAodW5sb2NrZWQuaW5jbHVkZXMoJ2dsb3dpbmctbGlseScpKSB7XG4gICAgICBjb25zdCBzcG90cyA9IFtcbiAgICAgICAgeyBkeDogLTAuNDUsIGR5OiAwLjI4IH0sXG4gICAgICAgIHsgZHg6IDAuNDIsIGR5OiAtMC4yNSB9LFxuICAgICAgICB7IGR4OiAtMC4xNSwgZHk6IC0wLjQ4IH0sXG4gICAgICBdO1xuICAgICAgc3BvdHMuZm9yRWFjaCgocywgaSkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IGN4ICsgcy5keCAqIHJ4O1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgcy5keSAqIHJ5O1xuICAgICAgICBjb25zdCBnbG93UiA9IDExICsgTWF0aC5zaW4odCAqIDIuNSArIGkgKiAxLjQpICogMztcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIDEsIHB4LCBweSwgZ2xvd1IpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTMsIDIyNCwgNzEsIDAuOTUpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTIsIDI0NSwgMTY1LCAwLjQ1KScpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1MiwgMjQ1LCAxNjUsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBnbG93UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjA4YSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMi4gUmFkaWFudCBMb3R1cyBCbG9vbVxuICAgIGlmICh1bmxvY2tlZC5pbmNsdWRlcygnbG90dXMtYmxvb20nKSkge1xuICAgICAgY29uc3QgbHggPSBjeCAtIHJ4ICogMC4xMjtcbiAgICAgIGNvbnN0IGx5ID0gY3kgKyByeSAqIDAuMDg7XG4gICAgICBjb25zdCBibG9vbSA9IDEgKyBNYXRoLnNpbih0ICogMS42KSAqIDAuMDY7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShseCwgbHkpO1xuICAgICAgY3R4LnNjYWxlKGJsb29tLCBibG9vbSk7XG4gICAgICBjb25zdCBwZXRhbHMgPSA4O1xuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCBwZXRhbHM7IHArKykge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgucm90YXRlKChwIC8gcGV0YWxzKSAqIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAgJSAyID09PSAwID8gJyNmOWE4ZDQnIDogJyNmYmNmZTgnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIC04LCA0LCA4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZGUwNDcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBFbWVyYWxkIERyYWdvbmZseSBnbGlkaW5nIGluIGEgZmlndXJlLThcbiAgICBpZiAodW5sb2NrZWQuaW5jbHVkZXMoJ2RyYWdvbmZseScpKSB7XG4gICAgICBjb25zdCBmeCA9IGN4ICsgTWF0aC5zaW4odCAqIDAuOSkgKiByeCAqIDAuNjU7XG4gICAgICBjb25zdCBmeSA9IGN5ICsgTWF0aC5zaW4odCAqIDEuOCkgKiByeSAqIDAuMzU7XG4gICAgICBjb25zdCBoZWFkaW5nID0gTWF0aC5hdGFuMihcbiAgICAgICAgTWF0aC5jb3ModCAqIDEuOCkgKiAxLjggKiByeSAqIDAuMzUsXG4gICAgICAgIE1hdGguY29zKHQgKiAwLjkpICogMC45ICogcnggKiAwLjY1XG4gICAgICApO1xuICAgICAgY29uc3Qgd2luZ0ZsYXAgPSBNYXRoLnNpbih0ICogMzIpICogMC4zNTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoZngsIGZ5KTtcbiAgICAgIGN0eC5yb3RhdGUoaGVhZGluZyk7XG5cbiAgICAgIC8vIFdpbmdzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC43MiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoLTIsIC03IC0gd2luZ0ZsYXAgKiA0LCAzLjIsIDgsIC0wLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSgtMiwgNyArIHdpbmdGbGFwICogNCwgMy4yLCA4LCAwLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBCb2R5XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtMTAsIDApO1xuICAgICAgY3R4LmxpbmVUbyg2LCAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzRmNWE1JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNiwgMCwgMi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBSaXZlciBLaW5nZmlzaGVyIHBlcmNoZWQgb24gcmVlZCBhdCByaWdodCBiYW5rXG4gICAgaWYgKHVubG9ja2VkLmluY2x1ZGVzKCdraW5nZmlzaGVyJykpIHtcbiAgICAgIGNvbnN0IGt4ID0gY3ggKyByeCAqIDAuODg7XG4gICAgICBjb25zdCBreSA9IGN5IC0gcnkgKiAwLjUyO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odCAqIDIuMikgKiAyLjI7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBTd2F5aW5nIGNhdHRhaWwgcmVlZFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oa3ggKyA4LCBjeSArIHJ5ICogMC42KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGt4ICsgMTIsIGt5ICsgMTgsIGt4ICsgMiwga3kgKyA2ICsgYm9iKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQmlyZCBib2R5ICh0ZWFsIGJhY2sgKyBhbWJlciBjaGVzdClcbiAgICAgIGN0eC50cmFuc2xhdGUoa3gsIGt5ICsgYm9iKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2YjZkNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCAwLCA5LCA2LjUsIC0wLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYjkyM2MnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoLTIsIDMsIDUuNSwgNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gSGVhZCAmIGxvbmcgYmVhayBwb2ludGluZyBsZWZ0IHRvd2FyZCBwb25kXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwODkxYjInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygtNiwgLTUsIDQuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmMDhhJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLTEwLCAtNSk7XG4gICAgICBjdHgubGluZVRvKC0xOSwgLTMpO1xuICAgICAgY3R4LmxpbmVUbygtMTAsIC0yKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEV5ZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWNmZGY1JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoLTcuNSwgLTUuOCwgMS4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJyID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcnIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcgLSByciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcnIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcnIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5ICsgaCwgeCArIHcgLSByciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHJyLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcnIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHJyKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgcnIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVF9DQVJEUyxcbiAgREVGQVVMVF9TQVZFLFxuICBFQ09TWVNURU1fTUlMRVNUT05FUyxcbiAgU0NFTkFSSU9TLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgUGxvdHRlclJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgR2FtZVJ1bnRpbWVTdGF0ZSxcbiAgTGF5b3V0TWV0cmljcyxcbiAgTWlsZXN0b25lSWQsXG4gIFNhdmVEYXRhLFxuICBTY2FsZU1vZGUsXG4gIFNjZW5hcmlvQ29uZmlnLFxuICBTY2VuYXJpb0lkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAndGlwcGluZ19wb2ludF9wbG90dGVyX3NhdmVfdjEnO1xuXG5jbGFzcyBUaXBwaW5nUG9pbnRHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHJlbmRlcmVyID0gbmV3IFBsb3R0ZXJSZW5kZXJlcigpO1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHN0YXRlOiBHYW1lUnVudGltZVN0YXRlO1xuICBwcml2YXRlIGxheW91dDogTGF5b3V0TWV0cmljcztcblxuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIHB1bHNlQWxwaGEgPSAwO1xuICBwcml2YXRlIGNyb3NzZWRUaXBwaW5nUG9pbnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nUGxvdCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RGcmFtZU1zID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ0NvbmNlcHRBZnRlckRlYnJpZWY6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkU3RlcE1zID0gMDtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSBodWRMYXllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjZW5hcmlvVGFic0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvbXB0QmFubmVyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9tcHRUaXRsZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvbXB0VGV4dEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYm90dG9tQmFyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lclBpbGxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVyVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29yZVZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3Vlc3NWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjYWxlTGluZWFyQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2NhbGVMb2dCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW11bGF0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRFeWVicm93RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb2R5RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0QW5hbG9neUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZk1vZGFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmRXllYnJvd0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZlRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmR3Vlc3NFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlYnJpZWZBY3R1YWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlYnJpZWZBY2N1cmFjeUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZkV4cGxhbmF0aW9uRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmVGFrZWF3YXlFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlYnJpZWZOZXh0QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0SWNvbkVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3REZXNjRWwhOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGNvbnRleHQgPSB0aGlzLmNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICBjb25zdCBpbml0aWFsU2NlbmFyaW8gPSBTQ0VOQVJJT1NbMF07XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcHJlZGljdGlvblg6IGluaXRpYWxTY2VuYXJpby5kZWZhdWx0R3Vlc3NYLFxuICAgICAgICBzY2FsZU1vZGU6ICdsaW5lYXInLFxuICAgICAgICBzY2VuYXJpb0lkOiBpbml0aWFsU2NlbmFyaW8uaWQsXG4gICAgICB9LFxuICAgICAgc2NlbmFyaW9JbmRleDogMCxcbiAgICAgIHNpbXVsYXRpbmc6IGZhbHNlLFxuICAgICAgc2ltRmluaXNoZWQ6IGZhbHNlLFxuICAgICAgc2ltQ3VycmVudFg6IDAsXG4gICAgICBzY2FsZU1vcnBoOiAwLFxuICAgICAgdGltZVJlbWFpbmluZzogMCxcbiAgICAgIHVubG9ja2VkTWlsZXN0b25lczogW10sXG4gICAgICB1bmxvY2tlZFNjZW5hcmlvczogWydsaWx5LXBvbmQnXSxcbiAgICAgIGxhc3RBY2N1cmFjeTogMCxcbiAgICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLnJlbmRlcmVyLmNvbXB1dGVMYXlvdXQod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCwgOTAsIDc0KTtcblxuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuYmluZElucHV0KCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIE9GTCBmb250cyAmIHByZWxvYWQgYW1iaWVudCBhdWRpbyBpbiBwYXJhbGxlbFxuICAgIGNvbnN0IFssIGxvYWRlZFNhdmVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICAgIHRoaXMuaHlkcmF0ZVNhdmUoKSxcbiAgICAgIHRoaXMuc291bmQucHJlbG9hZCgpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5zYXZlID0gbG9hZGVkU2F2ZTtcbiAgICB0aGlzLnN5bmNTdGF0ZUZyb21TYXZlKCk7XG5cbiAgICAvLyBVcGRhdGUgdG91Y2gtZnJpZW5kbHkgaGludCBvbiBjb2Fyc2UgcG9pbnRlciBkZXZpY2VzXG4gICAgY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpbnQnKTtcbiAgICBpZiAodGl0bGVIaW50ICYmIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRpdGxlSGludC50ZXh0Q29udGVudCA9ICdUYXAgb3IgZHJhZyBvbiB0aGUgcmFkYXIgZ3JpZCBcdTIwMjIgVG9nZ2xlIExpbmVhciAvIExvZyBTY2FsZSc7XG4gICAgfVxuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLnNhdmUgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5yZW5kZXJTY2VuYXJpb1RhYnMoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5vdykgPT4gdGhpcy5sb29wKG5vdykpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gICAgICBjb25zdCB2YWxpZElkcyA9IG5ldyBTZXQ8U2NlbmFyaW9JZD4oU0NFTkFSSU9TLm1hcCgocykgPT4gcy5pZCkpO1xuICAgICAgY29uc3QgdW5sb2NrZWRTY2VuYXJpb3M6IFNjZW5hcmlvSWRbXSA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkU2NlbmFyaW9zKVxuICAgICAgICA/IHJhdy51bmxvY2tlZFNjZW5hcmlvcy5maWx0ZXIoKGlkKTogaWQgaXMgU2NlbmFyaW9JZCA9PiB2YWxpZElkcy5oYXMoaWQpKVxuICAgICAgICA6IFsnbGlseS1wb25kJ107XG4gICAgICBpZiAoIXVubG9ja2VkU2NlbmFyaW9zLmluY2x1ZGVzKCdsaWx5LXBvbmQnKSkgdW5sb2NrZWRTY2VuYXJpb3MudW5zaGlmdCgnbGlseS1wb25kJyk7XG5cbiAgICAgIGNvbnN0IHZhbGlkTWlsZXN0b25lcyA9IG5ldyBTZXQ8TWlsZXN0b25lSWQ+KEVDT1NZU1RFTV9NSUxFU1RPTkVTLm1hcCgobSkgPT4gbS5pZCkpO1xuICAgICAgY29uc3QgdW5sb2NrZWRNaWxlc3RvbmVzID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRNaWxlc3RvbmVzKVxuICAgICAgICA/IHJhdy51bmxvY2tlZE1pbGVzdG9uZXMuZmlsdGVyKChpZCk6IGlkIGlzIE1pbGVzdG9uZUlkID0+IHZhbGlkTWlsZXN0b25lcy5oYXMoaWQpKVxuICAgICAgICA6IFtdO1xuXG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICBlY29zeXN0ZW1TY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5lY29zeXN0ZW1TY29yZSkgPyBNYXRoLm1heCgwLCByYXcuZWNvc3lzdGVtU2NvcmUhKSA6IDAsXG4gICAgICAgIHVubG9ja2VkU2NlbmFyaW9zLFxuICAgICAgICBjb21wbGV0ZWRTY2VuYXJpb3M6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZFNjZW5hcmlvcylcbiAgICAgICAgICA/IHJhdy5jb21wbGV0ZWRTY2VuYXJpb3MuZmlsdGVyKChpZCk6IGlkIGlzIFNjZW5hcmlvSWQgPT4gdmFsaWRJZHMuaGFzKGlkKSlcbiAgICAgICAgICA6IFtdLFxuICAgICAgICBiZXN0QWNjdXJhY3k6IHJhdy5iZXN0QWNjdXJhY3kgJiYgdHlwZW9mIHJhdy5iZXN0QWNjdXJhY3kgPT09ICdvYmplY3QnID8gcmF3LmJlc3RBY2N1cmFjeSA6IHt9LFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgIHVubG9ja2VkTWlsZXN0b25lcyxcbiAgICAgIH07XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3RhdGVGcm9tU2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlLmVjb3N5c3RlbVNjb3JlO1xuICAgIHRoaXMuc3RhdGUudW5sb2NrZWRTY2VuYXJpb3MgPSBbLi4udGhpcy5zYXZlLnVubG9ja2VkU2NlbmFyaW9zXTtcbiAgICB0aGlzLnN0YXRlLnVubG9ja2VkTWlsZXN0b25lcyA9IFsuLi50aGlzLnNhdmUudW5sb2NrZWRNaWxlc3RvbmVzXTtcbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcyhmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgY3VycmVudFNjZW5hcmlvKCk6IFNjZW5hcmlvQ29uZmlnIHtcbiAgICByZXR1cm4gU0NFTkFSSU9TW3RoaXMuc3RhdGUuc2NlbmFyaW9JbmRleF0gPz8gU0NFTkFSSU9TWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zY2VuYXJpb1RhYnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2VuYXJpby10YWJzJykhO1xuICAgIHRoaXMucHJvbXB0QmFubmVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvbXB0LWJhbm5lcicpITtcbiAgICB0aGlzLnByb21wdFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvbXB0LXRpdGxlJykhO1xuICAgIHRoaXMucHJvbXB0VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb21wdC10ZXh0JykhO1xuICAgIHRoaXMuYm90dG9tQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWJhcicpITtcbiAgICB0aGlzLnRpbWVyUGlsbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVyLXBpbGwnKSE7XG4gICAgdGhpcy50aW1lclZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVyLXZhbCcpITtcbiAgICB0aGlzLnNjb3JlVmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICAgIHRoaXMuZ3Vlc3NWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWVzcy12YWwnKSE7XG4gICAgdGhpcy5zY2FsZUxpbmVhckJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS1saW5lYXItYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zY2FsZUxvZ0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS1sb2ctYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zaW11bGF0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW11bGF0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29uY2VwdE1vZGFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1leWVicm93JykhO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgICB0aGlzLmNvbmNlcHRCb2R5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICAgIHRoaXMuY29uY2VwdEFuYWxvZ3lFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWFuYWxvZ3knKSE7XG5cbiAgICB0aGlzLmRlYnJpZWZNb2RhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtbW9kYWwnKSE7XG4gICAgdGhpcy5kZWJyaWVmRXllYnJvd0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtZXllYnJvdycpITtcbiAgICB0aGlzLmRlYnJpZWZUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtdGl0bGUnKSE7XG4gICAgdGhpcy5kZWJyaWVmR3Vlc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWd1ZXNzJykhO1xuICAgIHRoaXMuZGVicmllZkFjdHVhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtYWN0dWFsJykhO1xuICAgIHRoaXMuZGVicmllZkFjY3VyYWN5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1hY2N1cmFjeScpITtcbiAgICB0aGlzLmRlYnJpZWZFeHBsYW5hdGlvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtZXhwbGFuYXRpb24nKSE7XG4gICAgdGhpcy5kZWJyaWVmVGFrZWF3YXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLXRha2Vhd2F5JykhO1xuICAgIHRoaXMuZGVicmllZk5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1uZXh0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbGVzdG9uZS10b2FzdCcpITtcbiAgICB0aGlzLnRvYXN0SWNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWljb24nKSE7XG4gICAgdGhpcy50b2FzdERlc2NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1kZXNjJykhO1xuXG4gICAgLy8gU3RhcnQgQ1RBXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEJvdHRvbSBiYXIgY29udHJvbHNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbnVkZ2UtbWludXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNldFByZWRpY3Rpb24odGhpcy5zdGF0ZS5wbGF5ZXIucHJlZGljdGlvblggLSAxKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbnVkZ2UtcGx1cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2V0UHJlZGljdGlvbih0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWCArIDEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2FsZUxpbmVhckJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudG9nZ2xlU2NhbGUoJ2xpbmVhcicpO1xuICAgIH0pO1xuICAgIHRoaXMuc2NhbGVMb2dCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZVNjYWxlKCdsb2cnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltdWxhdGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0U2ltdWxhdGlvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1idG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBzID0gdGhpcy5jdXJyZW50U2NlbmFyaW87XG4gICAgICBjb25zdCBjb25jZXB0SWQ6IENvbmNlcHRJZCA9XG4gICAgICAgIHMuaW50cm9Db25jZXB0ID8/IHMucG9zdFNpbUNvbmNlcHQgPz8gJ2RvdWJsaW5nLXRpbWUnO1xuICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKGNvbmNlcHRJZCwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IE1vZGFsIGRpc21pc3NcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vay1idG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlXYXRlclBvcCgwLjc1KTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gRGVicmllZiBNb2RhbCBhY3Rpb25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtcmV0cnktYnRuJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5V2F0ZXJQb3AoMC41KTtcbiAgICAgIHRoaXMuZGVicmllZk1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy5yZXNldEN1cnJlbnRTY2VuYXJpbygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kZWJyaWVmTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVdhdGVyUG9wKDAuOCk7XG4gICAgICB0aGlzLmRlYnJpZWZNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcblxuICAgICAgY29uc3QgcGVuZGluZyA9IHRoaXMucGVuZGluZ0NvbmNlcHRBZnRlckRlYnJpZWY7XG4gICAgICB0aGlzLnBlbmRpbmdDb25jZXB0QWZ0ZXJEZWJyaWVmID0gbnVsbDtcblxuICAgICAgY29uc3QgbmV4dEluZGV4ID0gdGhpcy5zdGF0ZS5zY2VuYXJpb0luZGV4ICsgMTtcbiAgICAgIGlmIChuZXh0SW5kZXggPCBTQ0VOQVJJT1MubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0U2NlbmFyaW8oU0NFTkFSSU9TW25leHRJbmRleF0uaWQpO1xuICAgICAgICBpZiAocGVuZGluZyAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhwZW5kaW5nKSkge1xuICAgICAgICAgIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChwZW5kaW5nLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVzZXRDdXJyZW50U2NlbmFyaW8oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlc2l6ZSgpKTtcblxuICAgIC8vIERpcmVjdCBjYW52YXMgcG9pbnRlci90b3VjaCBkcmFnZ2luZyBvbiB0aGUgY29vcmRpbmF0ZSBwbG90dGVyXG4gICAgY29uc3QgaGFuZGxlUG9pbnRlciA9IChlOiBQb2ludGVyRXZlbnQsIGlzRG93bjogYm9vbGVhbik6IHZvaWQgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5zaW11bGF0aW5nKSByZXR1cm47XG4gICAgICBpZiAoIXRoaXMuY29uY2VwdE1vZGFsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdodWQtaGlkZGVuJykpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5kZWJyaWVmTW9kYWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2h1ZC1oaWRkZW4nKSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHB5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCB7IHBsb3RQYW5lbCwgcGxvdElubmVyIH0gPSB0aGlzLmxheW91dDtcblxuICAgICAgY29uc3QgaW5zaWRlUGxvdCA9XG4gICAgICAgIHB4ID49IHBsb3RQYW5lbC54ICYmXG4gICAgICAgIHB4IDw9IHBsb3RQYW5lbC54ICsgcGxvdFBhbmVsLncgJiZcbiAgICAgICAgcHkgPj0gcGxvdFBhbmVsLnkgJiZcbiAgICAgICAgcHkgPD0gcGxvdFBhbmVsLnkgKyBwbG90UGFuZWwuaDtcblxuICAgICAgaWYgKGlzRG93biAmJiBpbnNpZGVQbG90KSB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nUGxvdCA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICAgICAgICBjb25zdCBuZXdYID0gdGhpcy5yZW5kZXJlci5jYW52YXNUb1godGhpcy5jdXJyZW50U2NlbmFyaW8sIHBsb3RJbm5lciwgcHgpO1xuICAgICAgICB0aGlzLnNldFByZWRpY3Rpb24obmV3WCk7XG4gICAgICB9IGVsc2UgaWYgKCFpc0Rvd24gJiYgdGhpcy5pc0RyYWdnaW5nUGxvdCkge1xuICAgICAgICBjb25zdCBuZXdYID0gdGhpcy5yZW5kZXJlci5jYW52YXNUb1godGhpcy5jdXJyZW50U2NlbmFyaW8sIHBsb3RJbm5lciwgcHgpO1xuICAgICAgICB0aGlzLnNldFByZWRpY3Rpb24obmV3WCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IGhhbmRsZVBvaW50ZXIoZSwgdHJ1ZSkpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdQbG90KSBoYW5kbGVQb2ludGVyKGUsIGZhbHNlKTtcbiAgICB9KTtcbiAgICBjb25zdCBlbmREcmFnID0gKCk6IHZvaWQgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nUGxvdCA9IGZhbHNlO1xuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3VwcG9ydFxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbEVsLmNsYXNzTGlzdC5jb250YWlucygnaHVkLWhpZGRlbicpKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNvbmNlcHRNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5kZWJyaWVmTW9kYWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2h1ZC1oaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5kZWJyaWVmTmV4dEJ0bi5jbGljaygpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldFByZWRpY3Rpb24odGhpcy5zdGF0ZS5wbGF5ZXIucHJlZGljdGlvblggLSAxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldFByZWRpY3Rpb24odGhpcy5zdGF0ZS5wbGF5ZXIucHJlZGljdGlvblggKyAxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdsJyB8fCBlLmtleSA9PT0gJ0wnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50b2dnbGVTY2FsZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydFNpbXVsYXRpb24oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQobm93TXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0R2FtZXBhZFN0ZXBNcyA+IDE0MCkge1xuICAgICAgY29uc3QgYXhpc1ggPSBncC5heGVzWzBdID8/IDA7XG4gICAgICBpZiAoYXhpc1ggPCAtMC41IHx8IGdwLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuc2V0UHJlZGljdGlvbih0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWCAtIDEpO1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkU3RlcE1zID0gbm93TXM7XG4gICAgICB9IGVsc2UgaWYgKGF4aXNYID4gMC41IHx8IGdwLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuc2V0UHJlZGljdGlvbih0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWCArIDEpO1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkU3RlcE1zID0gbm93TXM7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgIXRoaXMuc3RhdGUuc2ltdWxhdGluZykge1xuICAgICAgICB0aGlzLnN0YXJ0U2ltdWxhdGlvbigpO1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkU3RlcE1zID0gbm93TXMgKyAyNTA7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbM10/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy50b2dnbGVTY2FsZSgpO1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkU3RlcE1zID0gbm93TXMgKyAyNTA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5UmFkYXJQaW5nKGZhbHNlKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMuc2VsZWN0U2NlbmFyaW8oU0NFTkFSSU9TWzBdLmlkKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNjZW5hcmlvKGlkOiBTY2VuYXJpb0lkKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gU0NFTkFSSU9TLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICAgIGlmIChpZHggPCAwKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNhdmUudW5sb2NrZWRTY2VuYXJpb3MuaW5jbHVkZXMoaWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLnNjZW5hcmlvSW5kZXggPSBpZHg7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSBTQ0VOQVJJT1NbaWR4XTtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5zY2VuYXJpb0lkID0gc2NlbmFyaW8uaWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIucHJlZGljdGlvblggPSBzY2VuYXJpby5kZWZhdWx0R3Vlc3NYO1xuICAgIHRoaXMuc3RhdGUuc2ltdWxhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuc2ltRmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNpbUN1cnJlbnRYID0gc2NlbmFyaW8ueE1pbjtcbiAgICB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBzY2VuYXJpby50aW1lTGltaXRTZWM7XG4gICAgdGhpcy5jcm9zc2VkVGlwcGluZ1BvaW50ID0gZmFsc2U7XG4gICAgdGhpcy5wdWxzZUFscGhhID0gMDtcblxuICAgIHRoaXMuZGVicmllZk1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyU2NlbmFyaW9UYWJzKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuXG4gICAgaWYgKHNjZW5hcmlvLmludHJvQ29uY2VwdCAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhzY2VuYXJpby5pbnRyb0NvbmNlcHQpKSB7XG4gICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoc2NlbmFyaW8uaW50cm9Db25jZXB0LCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldEN1cnJlbnRTY2VuYXJpbygpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5jdXJyZW50U2NlbmFyaW87XG4gICAgdGhpcy5zdGF0ZS5zaW11bGF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5zaW1GaW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuc2ltQ3VycmVudFggPSBzLnhNaW47XG4gICAgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nID0gcy50aW1lTGltaXRTZWM7XG4gICAgdGhpcy5jcm9zc2VkVGlwcGluZ1BvaW50ID0gZmFsc2U7XG4gICAgdGhpcy5wdWxzZUFscGhhID0gMDtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHNldFByZWRpY3Rpb24oeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2ltdWxhdGluZykgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbztcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgocy54TWluICsgMSwgTWF0aC5taW4ocy54TWF4LCBNYXRoLnJvdW5kKHgpKSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IHRoaXMuc3RhdGUucGxheWVyLnByZWRpY3Rpb25YKSB7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWCA9IGNsYW1wZWQ7XG4gICAgICBjb25zdCBub3JtID0gKGNsYW1wZWQgLSBzLnhNaW4pIC8gKHMueE1heCAtIHMueE1pbik7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlXYXRlclBvcChub3JtKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNpbUZpbmlzaGVkKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuc2ltRmluaXNoZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zaW1DdXJyZW50WCA9IHMueE1pbjtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNjYWxlKG1vZGU/OiBTY2FsZU1vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0OiBTY2FsZU1vZGUgPVxuICAgICAgbW9kZSA/PyAodGhpcy5zdGF0ZS5wbGF5ZXIuc2NhbGVNb2RlID09PSAnbGluZWFyJyA/ICdsb2cnIDogJ2xpbmVhcicpO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLnN0YXRlLnBsYXllci5zY2FsZU1vZGUpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5zY2FsZU1vZGUgPSBuZXh0O1xuICAgIHRoaXMuc291bmQucGxheVNjYWxlVG9nZ2xlKG5leHQgPT09ICdsb2cnKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgaWYgKG5leHQgPT09ICdsb2cnICYmICF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdsb2ctc2NhbGUnKSkge1xuICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKCdsb2ctc2NhbGUnLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0U2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnNpbXVsYXRpbmcpIHJldHVybjtcbiAgICBjb25zdCBzID0gdGhpcy5jdXJyZW50U2NlbmFyaW87XG4gICAgdGhpcy5zdGF0ZS5zaW11bGF0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnNpbUZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5zaW1DdXJyZW50WCA9IHMueE1pbjtcbiAgICB0aGlzLmNyb3NzZWRUaXBwaW5nUG9pbnQgPSBmYWxzZTtcbiAgICB0aGlzLnB1bHNlQWxwaGEgPSAwO1xuICAgIHRoaXMuc291bmQucGxheVJhZGFyUGluZyhmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNpbXVsYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNpbUZpbmlzaGVkID0gdHJ1ZTtcbiAgICBjb25zdCBzID0gdGhpcy5jdXJyZW50U2NlbmFyaW87XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRoaXMuc3RhdGUucGxheWVyLnByZWRpY3Rpb25YIC0gcy50cnVlVGlwcGluZ1gpO1xuXG4gICAgbGV0IGFjY3VyYWN5ID0gMjU7XG4gICAgbGV0IHJhdGluZ1RpdGxlID0gJ0dyZWF0IERpc2NvdmVyeSEnO1xuICAgIGxldCBzY29yZUdhaW4gPSA1MDtcblxuICAgIGlmIChkaWZmID09PSAwKSB7XG4gICAgICBhY2N1cmFjeSA9IDEwMDtcbiAgICAgIHJhdGluZ1RpdGxlID0gJ0V4YWN0IFRpcHBpbmcgUG9pbnQhJztcbiAgICAgIHNjb3JlR2FpbiA9IDMwMDtcbiAgICB9IGVsc2UgaWYgKGRpZmYgPT09IDEpIHtcbiAgICAgIGFjY3VyYWN5ID0gODg7XG4gICAgICByYXRpbmdUaXRsZSA9ICdTaGFycCBDYWxpYnJhdGlvbiEnO1xuICAgICAgc2NvcmVHYWluID0gMjIwO1xuICAgIH0gZWxzZSBpZiAoZGlmZiA9PT0gMikge1xuICAgICAgYWNjdXJhY3kgPSA3NDtcbiAgICAgIHJhdGluZ1RpdGxlID0gJ1ZlcnkgQ2xvc2UhJztcbiAgICAgIHNjb3JlR2FpbiA9IDE2MDtcbiAgICB9IGVsc2UgaWYgKGRpZmYgPD0gNCkge1xuICAgICAgYWNjdXJhY3kgPSA1NTtcbiAgICAgIHJhdGluZ1RpdGxlID0gJ0dldHRpbmcgQ2FsaWJyYXRlZCEnO1xuICAgICAgc2NvcmVHYWluID0gMTAwO1xuICAgIH0gZWxzZSB7XG4gICAgICBhY2N1cmFjeSA9IE1hdGgubWF4KDE1LCBNYXRoLnJvdW5kKDUwIC0gZGlmZiAqIDIuNSkpO1xuICAgICAgcmF0aW5nVGl0bGUgPSBzLmlzVHV0b3JpYWwgPyAnVGhlIExpbHktUG9uZCBTdXJwcmlzZSEnIDogJ0V4cG9uZW50aWFsIFN1cnByaXNlISc7XG4gICAgICBzY29yZUdhaW4gPSA3NTtcbiAgICB9XG5cbiAgICAvLyBUaW1lIGJvbnVzIGZvciB0aW1lZCBzY2VuYXJpb3NcbiAgICBpZiAocy50aW1lTGltaXRTZWMgPiAwICYmIHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyA+IDAgJiYgYWNjdXJhY3kgPj0gNzApIHtcbiAgICAgIHNjb3JlR2FpbiArPSBNYXRoLnJvdW5kKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyAqIDEuNSk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5sYXN0QWNjdXJhY3kgPSBhY2N1cmFjeTtcbiAgICB0aGlzLnNhdmUuZWNvc3lzdGVtU2NvcmUgKz0gc2NvcmVHYWluO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSB0aGlzLnNhdmUuZWNvc3lzdGVtU2NvcmU7XG5cbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZS5iZXN0QWNjdXJhY3lbcy5pZF0gPz8gMDtcbiAgICBpZiAoYWNjdXJhY3kgPiBwcmV2QmVzdCkge1xuICAgICAgdGhpcy5zYXZlLmJlc3RBY2N1cmFjeVtzLmlkXSA9IGFjY3VyYWN5O1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRTY2VuYXJpb3MuaW5jbHVkZXMocy5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRTY2VuYXJpb3MucHVzaChzLmlkKTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgbmV4dCBzY2VuYXJpb1xuICAgIGNvbnN0IG5leHRTY2VuYXJpbyA9IFNDRU5BUklPU1t0aGlzLnN0YXRlLnNjZW5hcmlvSW5kZXggKyAxXTtcbiAgICBpZiAobmV4dFNjZW5hcmlvICYmICF0aGlzLnNhdmUudW5sb2NrZWRTY2VuYXJpb3MuaW5jbHVkZXMobmV4dFNjZW5hcmlvLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkU2NlbmFyaW9zLnB1c2gobmV4dFNjZW5hcmlvLmlkKTtcbiAgICAgIHRoaXMuc3RhdGUudW5sb2NrZWRTY2VuYXJpb3MgPSBbLi4udGhpcy5zYXZlLnVubG9ja2VkU2NlbmFyaW9zXTtcbiAgICB9XG5cbiAgICB0aGlzLnNvdW5kLnBsYXlBY2N1cmFjeUNoaW1lKGFjY3VyYWN5KTtcbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcyh0cnVlKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5yZW5kZXJTY2VuYXJpb1RhYnMoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgLy8gUXVldWUgcG9zdC1zaW0gY29uY2VwdCBpZiB1bnNlZW5cbiAgICBpZiAocy5wb3N0U2ltQ29uY2VwdCAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhzLnBvc3RTaW1Db25jZXB0KSkge1xuICAgICAgdGhpcy5wZW5kaW5nQ29uY2VwdEFmdGVyRGVicmllZiA9IHMucG9zdFNpbUNvbmNlcHQ7XG4gICAgfVxuXG4gICAgLy8gUG9wdWxhdGUgYW5kIHNob3cgRGVicmllZiBNb2RhbFxuICAgIHRoaXMuZGVicmllZkV5ZWJyb3dFbC50ZXh0Q29udGVudCA9IGAke3MudGl0bGV9IFx1MjAyMiArJHtzY29yZUdhaW59IEVjbyBTY29yZWA7XG4gICAgdGhpcy5kZWJyaWVmVGl0bGVFbC50ZXh0Q29udGVudCA9IHJhdGluZ1RpdGxlO1xuICAgIHRoaXMuZGVicmllZkd1ZXNzRWwudGV4dENvbnRlbnQgPSBgJHtzLnVuaXRTaW5ndWxhcn0gJHt0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWH1gO1xuICAgIHRoaXMuZGVicmllZkFjdHVhbEVsLnRleHRDb250ZW50ID0gYCR7cy51bml0U2luZ3VsYXJ9ICR7cy50cnVlVGlwcGluZ1h9YDtcbiAgICB0aGlzLmRlYnJpZWZBY2N1cmFjeUVsLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5kZWJyaWVmRXhwbGFuYXRpb25FbC50ZXh0Q29udGVudCA9IHMuZGVicmllZkV4cGxhbmF0aW9uO1xuICAgIHRoaXMuZGVicmllZlRha2Vhd2F5RWwudGV4dENvbnRlbnQgPSBzLmRlYnJpZWZUYWtlYXdheTtcbiAgICB0aGlzLmRlYnJpZWZOZXh0QnRuLnRleHRDb250ZW50ID0gbmV4dFNjZW5hcmlvID8gYE5leHQ6ICR7bmV4dFNjZW5hcmlvLnRpdGxlfWAgOiAnUmVwbGF5IFNjZW5hcmlvJztcbiAgICB0aGlzLmRlYnJpZWZNb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tNaWxlc3RvbmVzKGFubm91bmNlOiBib29sZWFuKTogdm9pZCB7XG4gICAgbGV0IG5ld2x5VW5sb2NrZWQ6ICh0eXBlb2YgRUNPU1lTVEVNX01JTEVTVE9ORVMpW251bWJlcl0gfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgRUNPU1lTVEVNX01JTEVTVE9ORVMpIHtcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5zYXZlLmVjb3N5c3RlbVNjb3JlID49IG0ucmVxdWlyZWRTY29yZSAmJlxuICAgICAgICAhdGhpcy5zYXZlLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhtLmlkKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pbGVzdG9uZXMucHVzaChtLmlkKTtcbiAgICAgICAgbmV3bHlVbmxvY2tlZCA9IG07XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3RhdGUudW5sb2NrZWRNaWxlc3RvbmVzID0gWy4uLnRoaXMuc2F2ZS51bmxvY2tlZE1pbGVzdG9uZXNdO1xuXG4gICAgaWYgKGFubm91bmNlICYmIG5ld2x5VW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheU1pbGVzdG9uZUZhbmZhcmUoKTtcbiAgICAgIHRoaXMudG9hc3RJY29uRWwudGV4dENvbnRlbnQgPSBuZXdseVVubG9ja2VkLmljb247XG4gICAgICB0aGlzLnRvYXN0RGVzY0VsLnRleHRDb250ZW50ID0gYCR7bmV3bHlVbmxvY2tlZC5uYW1lfSBKb2luZWQgWW91ciBQb25kIWA7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSA0LjI7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKGlkOiBDb25jZXB0SWQsIG1hbnVhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2lkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICBpZiAoIW1hbnVhbCAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfVxuICAgIHRoaXMuY29uY2VwdEV5ZWJyb3dFbC50ZXh0Q29udGVudCA9IGNhcmQuZXllYnJvdztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZUVsLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5RWwudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gICAgdGhpcy5jb25jZXB0QW5hbG9neUVsLnRleHRDb250ZW50ID0gY2FyZC5hbmFsb2d5O1xuICAgIHRoaXMuY29uY2VwdE1vZGFsRWwuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTY2VuYXJpb1RhYnMoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpb1RhYnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHMgb2YgU0NFTkFSSU9TKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc2NlbmFyaW8tdGFiJztcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkU2NlbmFyaW9zLmluY2x1ZGVzKHMuaWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5zYXZlLmNvbXBsZXRlZFNjZW5hcmlvcy5pbmNsdWRlcyhzLmlkKTtcbiAgICAgIGlmIChzLmluZGV4ID09PSB0aGlzLnN0YXRlLnNjZW5hcmlvSW5kZXgpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgfVxuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgY29uc3QgcHJlZml4ID0gIXVubG9ja2VkID8gJ1x1RDgzRFx1REQxMiAnIDogY29tcGxldGVkID8gJ1x1MjcxMyAnIDogJyc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtwcmVmaXh9JHtzLnNob3J0VGl0bGV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlXYXRlclBvcCgwLjYpO1xuICAgICAgICB0aGlzLnNlbGVjdFNjZW5hcmlvKHMuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnNjZW5hcmlvVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuY3VycmVudFNjZW5hcmlvO1xuICAgIHRoaXMucHJvbXB0VGl0bGVFbC50ZXh0Q29udGVudCA9IGAke3MuYmFkZ2V9IFx1MjAyMiAke3MudGl0bGV9YDtcbiAgICB0aGlzLnByb21wdFRleHRFbC50ZXh0Q29udGVudCA9IHMucHJvbXB0O1xuICAgIHRoaXMuc2NvcmVWYWxFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdGUuc2NvcmV9YDtcbiAgICB0aGlzLmd1ZXNzVmFsRWwudGV4dENvbnRlbnQgPSBgJHtzLnVuaXRTaW5ndWxhcn0gJHt0aGlzLnN0YXRlLnBsYXllci5wcmVkaWN0aW9uWH1gO1xuXG4gICAgdGhpcy5zY2FsZUxpbmVhckJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnN0YXRlLnBsYXllci5zY2FsZU1vZGUgPT09ICdsaW5lYXInKTtcbiAgICB0aGlzLnNjYWxlTG9nQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc3RhdGUucGxheWVyLnNjYWxlTW9kZSA9PT0gJ2xvZycpO1xuXG4gICAgdGhpcy5zaW11bGF0ZUJ0bi5kaXNhYmxlZCA9IHRoaXMuc3RhdGUuc2ltdWxhdGluZztcbiAgICB0aGlzLnNpbXVsYXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5zaW11bGF0aW5nXG4gICAgICA/ICdTaW11bGF0aW5nLi4uJ1xuICAgICAgOiB0aGlzLnN0YXRlLnNpbUZpbmlzaGVkXG4gICAgICA/ICdTaW11bGF0ZSBBZ2FpbidcbiAgICAgIDogJ1NpbXVsYXRlJztcblxuICAgIGlmIChzLnRpbWVMaW1pdFNlYyA+IDApIHtcbiAgICAgIHRoaXMudGltZXJQaWxsRWwuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy50aW1lclZhbEVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyl9c2A7XG4gICAgICB0aGlzLnRpbWVyUGlsbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyA8PSAxMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGltZXJQaWxsRWwuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKGggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICBsZXQgdG9wQ2xlYXJhbmNlID0gMTg7XG4gICAgbGV0IGJvdHRvbUNsZWFyYW5jZSA9IDE4O1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBiYW5uZXJSZWN0ID0gdGhpcy5wcm9tcHRCYW5uZXJFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGJvdHRvbVJlY3QgPSB0aGlzLmJvdHRvbUJhckVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKGJhbm5lclJlY3QuaGVpZ2h0ID4gMCkge1xuICAgICAgICB0b3BDbGVhcmFuY2UgPSBNYXRoLmNlaWwoYmFubmVyUmVjdC5ib3R0b20pICsgMTA7XG4gICAgICB9XG4gICAgICBpZiAoYm90dG9tUmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICAgIGJvdHRvbUNsZWFyYW5jZSA9IE1hdGguY2VpbChoIC0gYm90dG9tUmVjdC50b3ApICsgMTA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLnJlbmRlcmVyLmNvbXB1dGVMYXlvdXQodywgaCwgdG9wQ2xlYXJhbmNlLCBib3R0b21DbGVhcmFuY2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGggTGluZWFyIDwtPiBMb2cgWS1heGlzIG1vcnBoXG4gICAgY29uc3QgdGFyZ2V0TW9ycGggPSB0aGlzLnN0YXRlLnBsYXllci5zY2FsZU1vZGUgPT09ICdsb2cnID8gMSA6IDA7XG4gICAgY29uc3QgbW9ycGhTcGVlZCA9IDQuNTtcbiAgICBpZiAoTWF0aC5hYnModGhpcy5zdGF0ZS5zY2FsZU1vcnBoIC0gdGFyZ2V0TW9ycGgpID4gMC4wMDEpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NhbGVNb3JwaCArPVxuICAgICAgICBNYXRoLnNpZ24odGFyZ2V0TW9ycGggLSB0aGlzLnN0YXRlLnNjYWxlTW9ycGgpICpcbiAgICAgICAgTWF0aC5taW4oTWF0aC5hYnModGFyZ2V0TW9ycGggLSB0aGlzLnN0YXRlLnNjYWxlTW9ycGgpLCBkdCAqIG1vcnBoU3BlZWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnNjYWxlTW9ycGggPSB0YXJnZXRNb3JwaDtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBmYWRlXG4gICAgaWYgKHRoaXMucHVsc2VBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMucHVsc2VBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMucHVsc2VBbHBoYSAtIGR0ICogMC45KTtcbiAgICB9XG5cbiAgICAvLyBNaWxlc3RvbmUgdG9hc3QgZmFkZVxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBnYW1lcGxheSB1cGRhdGVzXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbztcbiAgICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICAgICF0aGlzLmNvbmNlcHRNb2RhbEVsLmNsYXNzTGlzdC5jb250YWlucygnaHVkLWhpZGRlbicpIHx8XG4gICAgICAgICF0aGlzLmRlYnJpZWZNb2RhbEVsLmNsYXNzTGlzdC5jb250YWlucygnaHVkLWhpZGRlbicpO1xuXG4gICAgICAvLyBDYWxtIGNvdW50ZG93biB0aW1lciBpbiB0aW1lZCBzY2VuYXJpb3MgKGF1dG8tc2ltdWxhdGVzIGlmIHRpbWUgcnVucyBvdXQpXG4gICAgICBpZiAoXG4gICAgICAgIHMudGltZUxpbWl0U2VjID4gMCAmJlxuICAgICAgICAhdGhpcy5zdGF0ZS5zaW11bGF0aW5nICYmXG4gICAgICAgICF0aGlzLnN0YXRlLnNpbUZpbmlzaGVkICYmXG4gICAgICAgICFtb2RhbE9wZW5cbiAgICAgICkge1xuICAgICAgICBjb25zdCBwcmV2U2VjID0gTWF0aC5jZWlsKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyk7XG4gICAgICAgIHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgY29uc3QgY3VyU2VjID0gTWF0aC5jZWlsKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZyk7XG4gICAgICAgIGlmIChjdXJTZWMgIT09IHByZXZTZWMpIHtcbiAgICAgICAgICB0aGlzLnRpbWVyVmFsRWwudGV4dENvbnRlbnQgPSBgJHtjdXJTZWN9c2A7XG4gICAgICAgICAgdGhpcy50aW1lclBpbGxFbC5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBjdXJTZWMgPD0gMTApO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaW11bGF0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVhbC10aW1lIGN1cnZlICsgbGlseSBwb25kIHNpbXVsYXRpb24gc3dlZXAgKH4zLjYgc2Vjb25kcyBmdWxsIHN3ZWVwKVxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2ltdWxhdGluZykge1xuICAgICAgICBjb25zdCBzcGVlZCA9IChzLnhNYXggLSBzLnhNaW4pIC8gMy42O1xuICAgICAgICB0aGlzLnN0YXRlLnNpbUN1cnJlbnRYID0gTWF0aC5taW4ocy54TWF4LCB0aGlzLnN0YXRlLnNpbUN1cnJlbnRYICsgZHQgKiBzcGVlZCk7XG5cbiAgICAgICAgaWYgKCF0aGlzLmNyb3NzZWRUaXBwaW5nUG9pbnQgJiYgdGhpcy5zdGF0ZS5zaW1DdXJyZW50WCA+PSBzLnRydWVUaXBwaW5nWCkge1xuICAgICAgICAgIHRoaXMuY3Jvc3NlZFRpcHBpbmdQb2ludCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5wdWxzZUFscGhhID0gMTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlSYWRhclBpbmcodHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5zdGF0ZS5zaW1DdXJyZW50WCA+PSBzLnhNYXgpIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaFNpbXVsYXRpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93TXMgLSB0aGlzLmxhc3RGcmFtZU1zKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gbm93TXM7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKG5vd01zKTtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoXG4gICAgICB0aGlzLmN0eCxcbiAgICAgIHRoaXMubGF5b3V0LFxuICAgICAgdGhpcy5jdXJyZW50U2NlbmFyaW8sXG4gICAgICB0aGlzLnN0YXRlLFxuICAgICAgdGhpcy5lbGFwc2VkU2VjLFxuICAgICAgdGhpcy5wdWxzZUFscGhhXG4gICAgKTtcblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXAoc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcihcbiAgICAgICAgICB0aGlzLmN0eCxcbiAgICAgICAgICB0aGlzLmxheW91dCxcbiAgICAgICAgICB0aGlzLmN1cnJlbnRTY2VuYXJpbyxcbiAgICAgICAgICB0aGlzLnN0YXRlLFxuICAgICAgICAgIHRoaXMuZWxhcHNlZFNlYyxcbiAgICAgICAgICB0aGlzLnB1bHNlQWxwaGFcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMubGFzdEZyYW1lTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzZXRQcmVkaWN0aW9uOiAoeDogbnVtYmVyKSA9PiB0aGlzLnNldFByZWRpY3Rpb24oeCksXG4gICAgICB0b2dnbGVTY2FsZTogKG1vZGU/OiBTY2FsZU1vZGUpID0+IHRoaXMudG9nZ2xlU2NhbGUobW9kZSksXG4gICAgICBzdGFydFNpbXVsYXRpb246ICgpID0+IHRoaXMuc3RhcnRTaW11bGF0aW9uKCksXG4gICAgICBzZWxlY3RTY2VuYXJpbzogKGlkOiBTY2VuYXJpb0lkKSA9PiB0aGlzLnNlbGVjdFNjZW5hcmlvKGlkKSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGdhbWUgPSBuZXcgVGlwcGluZ1BvaW50R2FtZSgpO1xudm9pZCBnYW1lLmluaXQoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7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
