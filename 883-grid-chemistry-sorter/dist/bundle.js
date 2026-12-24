(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-thjAGs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-thjAGs/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  var GridAudio = class {
    audio;
    bgmStarted = false;
    loaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "grid_chemistry_sorter_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_grid.mp3"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 650 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    withSynth(fn) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      try {
        fn(ctx, dest, ctx.currentTime);
      } catch {
      }
    }
    playClick() {
      this.withSynth((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.06);
      });
    }
    playGateSwitch(gateIndex) {
      this.withSynth((ctx, dest, now) => {
        const baseFreq = 320 + gateIndex * 58;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.065);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.085);
      });
    }
    playConveyorTick() {
      this.withSynth((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.03);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.04);
      });
    }
    playCorrectSort(streak) {
      this.withSynth((ctx, dest, now) => {
        const semitoneBoost = Math.min(streak, 6);
        const ratio = Math.pow(2, semitoneBoost / 12);
        const notes = [523.25 * ratio, 659.25 * ratio, 783.99 * ratio];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.055;
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.24);
        });
      });
    }
    playWrongSort() {
      this.withSynth((ctx, dest, now) => {
        [240, 175].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.095;
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.12);
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.15);
        });
      });
    }
    playUnlock() {
      this.withSynth((ctx, dest, now) => {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.07;
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.36);
        });
      });
    }
    playBlackoutAlarm() {
      this.withSynth((ctx, dest, now) => {
        for (let i = 0; i < 2; i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.28;
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(310, t);
          osc.frequency.exponentialRampToValueAtTime(165, t + 0.22);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.26);
        }
      });
    }
    playPowerRestored() {
      this.withSynth((ctx, dest, now) => {
        const chord = [261.63, 329.63, 392, 523.25, 659.25];
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.05;
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * 0.92, t);
          osc.frequency.exponentialRampToValueAtTime(freq, t + 0.25);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.14, t + 0.14);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.72);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.75);
        });
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/chemistries.ts
  var CHEMISTRIES = [
    {
      id: "lithium",
      slotIndex: 0,
      keyNumber: 1,
      name: "Lithium-Ion",
      shortName: "Li-Ion",
      spriteKey: "bin_lithium",
      spritePath: "assets/sprites/bin_lithium.png",
      accentHex: "#38bdf8",
      accentNum: 3718648,
      durationLabel: "1\u20134 hrs",
      traitPill: "Ultra-Light",
      unlockCostBp: 0,
      energyDensity: 95,
      cycleCostValue: 45,
      materialAbundance: 40,
      durationScore: 22,
      plainSummary: "Packs lots of energy into a tiny, lightweight package\u2014perfect for vehicles and gadgets that have to carry their own battery.",
      realWorldUse: "Long-range electric cars (EVs), smartphones, laptops, and delivery drones.",
      keyTerm: "Energy Density",
      keyTermDef: "How much energy fits inside a battery for its weight and size\u2014like packing more snacks into a smaller backpack."
    },
    {
      id: "sodium",
      slotIndex: 1,
      keyNumber: 2,
      name: "Sodium-Ion",
      shortName: "Na-Ion",
      spriteKey: "bin_sodium",
      spritePath: "assets/sprites/bin_sodium.png",
      accentHex: "#14b8a6",
      accentNum: 1357990,
      durationLabel: "2\u20136 hrs",
      traitPill: "Low Cost",
      unlockCostBp: 0,
      energyDensity: 68,
      cycleCostValue: 82,
      materialAbundance: 95,
      durationScore: 34,
      plainSummary: "Made from abundant salt instead of scarce metals! Slightly heavier than Lithium-Ion, but much cheaper and safer in cold weather.",
      realWorldUse: "Affordable city EVs, neighborhood e-buses, and short urban delivery vans.",
      keyTerm: "Material Abundance",
      keyTermDef: "How easy it is to find a battery\u2019s raw ingredients on Earth. Sodium comes from ordinary salt, so it is everywhere!"
    },
    {
      id: "hydro",
      slotIndex: 2,
      keyNumber: 3,
      name: "Pumped Hydro",
      shortName: "Hydro",
      spriteKey: "bin_hydro",
      spritePath: "assets/sprites/bin_hydro.png",
      accentHex: "#60a5fa",
      accentNum: 6333946,
      durationLabel: "8\u201312 hrs",
      traitPill: "Daily Grid",
      unlockCostBp: 50,
      energyDensity: 15,
      cycleCostValue: 88,
      materialAbundance: 90,
      durationScore: 60,
      plainSummary: "Pumps water up a hill into a huge reservoir when solar power is plentiful, then lets it flow back through turbines all night.",
      realWorldUse: "Overnight city power shifting\u2014storing midday sunshine for evening peak hours.",
      keyTerm: "Daily Shifting",
      keyTermDef: "Saving extra clean energy from sunny afternoons so families can turn on lights and cook dinner after sunset."
    },
    {
      id: "ironair",
      slotIndex: 3,
      keyNumber: 4,
      name: "Iron-Air Rust",
      shortName: "Iron-Air",
      spriteKey: "bin_ironair",
      spritePath: "assets/sprites/bin_ironair.png",
      accentHex: "#f97316",
      accentNum: 16347926,
      durationLabel: "100 hrs",
      traitPill: "4-Day Lull",
      unlockCostBp: 100,
      energyDensity: 20,
      cycleCostValue: 96,
      materialAbundance: 98,
      durationScore: 88,
      plainSummary: 'Uses ultra-cheap iron pellets that "rust" in air to release electricity and "un-rust" when recharging\u2014powering cities for 4 straight days!',
      realWorldUse: "Multi-day grid backup when wind turbines slow down and clouds block solar panels.",
      keyTerm: "Multi-Day Wind Lull",
      keyTermDef: "A multi-day stretch of calm, cloudy weather when wind and solar produce less power and cities rely on long-duration backup."
    },
    {
      id: "sand",
      slotIndex: 4,
      keyNumber: 5,
      name: "Thermal Sand",
      shortName: "Sand Silo",
      spriteKey: "bin_sand",
      spritePath: "assets/sprites/bin_sand.png",
      accentHex: "#f59e0b",
      accentNum: 16096779,
      durationLabel: "7+ days",
      traitPill: "Winter Heat",
      unlockCostBp: 150,
      energyDensity: 18,
      cycleCostValue: 95,
      materialAbundance: 100,
      durationScore: 100,
      plainSummary: "Heats ordinary sand to 500\xB0C inside an insulated silo using surplus clean power, keeping whole towns warm for a week or more.",
      realWorldUse: "Week-long winter district heating, green factories, and cold-snap city heat backup.",
      keyTerm: "Thermal Storage",
      keyTermDef: "Saving energy as stored heat inside sand or bricks instead of electricity\u2014super cheap for heating homes and buildings."
    }
  ];
  var CHEMISTRY_BY_ID = {
    lithium: CHEMISTRIES[0],
    sodium: CHEMISTRIES[1],
    hydro: CHEMISTRIES[2],
    ironair: CHEMISTRIES[3],
    sand: CHEMISTRIES[4]
  };
  var MISSIONS = [
    // Lithium-Ion
    {
      id: "ev_highway",
      title: "Long-Range EV Sedan",
      shortTag: "EV Sedan \xB7 3h",
      targetChemistry: "lithium",
      description: "Needs maximum energy in a lightweight pack for a 320-mile highway trip.",
      durationDisplay: "2\u20134 hrs",
      energyDensityNeed: 96,
      cycleCostNeed: 45,
      abundanceNeed: 40,
      durationNeed: 22,
      whyMatch: "Lithium-Ion has the highest energy density, keeping highway EVs light and nimble!",
      wrongHint: "Highway EVs need ultra-light, high energy density packs\u2014try Lithium-Ion (1)!"
    },
    {
      id: "phone_drone",
      title: "Smartphones & Delivery Drones",
      shortTag: "Drones \xB7 2h",
      targetChemistry: "lithium",
      description: "Pocket devices and flying drones must stay feather-light with compact cells.",
      durationDisplay: "1\u20133 hrs",
      energyDensityNeed: 98,
      cycleCostNeed: 40,
      abundanceNeed: 35,
      durationNeed: 18,
      whyMatch: "Compact Lithium-Ion cells fit in pockets and keep drones light enough to fly!",
      wrongHint: "Flying drones and phones need tiny, lightweight power\u2014route to Lithium-Ion (1)!"
    },
    {
      id: "electric_ferry",
      title: "Fast Commuter E-Bike Fleet",
      shortTag: "E-Bikes \xB7 2h",
      targetChemistry: "lithium",
      description: "Swappable bike packs must be light enough for riders to carry upstairs.",
      durationDisplay: "1\u20133 hrs",
      energyDensityNeed: 90,
      cycleCostNeed: 50,
      abundanceNeed: 45,
      durationNeed: 20,
      whyMatch: "Lithium-Ion keeps portable e-bike packs light enough to lift with one hand!",
      wrongHint: "Portable rider-carried packs need high energy density\u2014use Lithium-Ion (1)!"
    },
    // Sodium-Ion
    {
      id: "city_car",
      title: "Budget City Commuter Car",
      shortTag: "City Car \xB7 4h",
      targetChemistry: "sodium",
      description: "Short daily city hops where low price and abundant salt materials beat top range.",
      durationDisplay: "3\u20135 hrs",
      energyDensityNeed: 65,
      cycleCostNeed: 85,
      abundanceNeed: 95,
      durationNeed: 32,
      whyMatch: "Sodium-Ion cuts car costs using abundant salt\u2014ideal for affordable city driving!",
      wrongHint: "Budget city cars prioritize low cost & abundant materials\u2014try Sodium-Ion (2)!"
    },
    {
      id: "urban_ebus",
      title: "Cold-Weather School E-Bus",
      shortTag: "City Bus \xB7 5h",
      targetChemistry: "sodium",
      description: "Neighborhood bus route needing affordable, cold-safe batteries charged every night.",
      durationDisplay: "4\u20136 hrs",
      energyDensityNeed: 62,
      cycleCostNeed: 84,
      abundanceNeed: 92,
      durationNeed: 38,
      whyMatch: "Sodium-Ion works great in freezing mornings and saves cities money on bus fleets!",
      wrongHint: "Affordable short-route urban transit fits Sodium-Ion (2) best!"
    },
    {
      id: "micro_van",
      title: "Neighborhood Parcel Van",
      shortTag: "Parcel Van \xB7 4h",
      targetChemistry: "sodium",
      description: "Low-speed local delivery van prioritizing low battery cost and abundant materials.",
      durationDisplay: "3\u20135 hrs",
      energyDensityNeed: 66,
      cycleCostNeed: 86,
      abundanceNeed: 94,
      durationNeed: 35,
      whyMatch: "Sodium-Ion delivers reliable local range without expensive scarce metals!",
      wrongHint: "Low-cost local delivery vans match Sodium-Ion (2)!"
    },
    // Pumped Hydro
    {
      id: "solar_evening",
      title: "Overnight Solar Peak Shift",
      shortTag: "Night Grid \xB7 10h",
      targetChemistry: "hydro",
      description: "Store huge midday solar surpluses to power an entire valley through the night.",
      durationDisplay: "8\u201312 hrs",
      energyDensityNeed: 18,
      cycleCostNeed: 88,
      abundanceNeed: 90,
      durationNeed: 60,
      whyMatch: "Pumped Hydro moves huge amounts of water to supply steady overnight grid power!",
      wrongHint: "Massive 8\u201312 hour overnight grid shifting is Pumped Hydro (3) territory!"
    },
    {
      id: "valley_reservoir",
      title: "Mountain Valley Evening Peak",
      shortTag: "Peak Dam \xB7 12h",
      targetChemistry: "hydro",
      description: "Stationary utility storage bridging sunset dinner rush until morning sunrise.",
      durationDisplay: "10\u201312 hrs",
      energyDensityNeed: 15,
      cycleCostNeed: 90,
      abundanceNeed: 88,
      durationNeed: 64,
      whyMatch: "Pumped Hydro turbines spin up fast for 10\u201312 hours of clean evening grid power!",
      wrongHint: "Stationary 10\u201312 hour daily grid power matches Pumped Hydro (3)!"
    },
    // Iron-Air
    {
      id: "wind_lull_4day",
      title: "4-Day Calm Wind Lull",
      shortTag: "4-Day Lull \xB7 100h",
      targetChemistry: "ironair",
      description: "Keep city hospitals and homes powered through 4 straight days of calm wind.",
      durationDisplay: "100 hrs",
      energyDensityNeed: 18,
      cycleCostNeed: 96,
      abundanceNeed: 98,
      durationNeed: 90,
      whyMatch: "Iron-Air rust batteries deliver 100 hours of ultra-cheap multi-day grid electricity!",
      wrongHint: "A 100-hour multi-day electric lull needs Iron-Air Rust (4)!"
    },
    {
      id: "cloudy_week_grid",
      title: "Storm-Front City Backup",
      shortTag: "Storm Grid \xB7 96h",
      targetChemistry: "ironair",
      description: "Regional electricity backup using ultra-abundant iron during a 4-day cloudy spell.",
      durationDisplay: "96\u2013100 hrs",
      energyDensityNeed: 20,
      cycleCostNeed: 95,
      abundanceNeed: 98,
      durationNeed: 88,
      whyMatch: "Iron-Air uses abundant iron and air to carry cities across 4-day weather lulls!",
      wrongHint: "Multi-day 96\u2013100 hour electric grid backup needs Iron-Air (4)!"
    },
    // Thermal Sand
    {
      id: "winter_district",
      title: "Week-Long Winter Town Heating",
      shortTag: "Town Heat \xB7 7d",
      targetChemistry: "sand",
      description: "Keep apartments and schools warm during a freezing 7-day winter wind lull.",
      durationDisplay: "7\u201314 days",
      energyDensityNeed: 16,
      cycleCostNeed: 95,
      abundanceNeed: 100,
      durationNeed: 100,
      whyMatch: "Thermal Sand Silos hold 500\xB0C heat for weeks to warm whole towns cheaply!",
      wrongHint: "Week-long winter heating uses Thermal Sand Silos (5)!"
    },
    {
      id: "industrial_steam",
      title: "Clean Factory Process Heat",
      shortTag: "Heat Silo \xB7 10d",
      targetChemistry: "sand",
      description: "Store surplus wind power as 500\xB0C hot sand to run bakeries and district pipes.",
      durationDisplay: "7+ days",
      energyDensityNeed: 18,
      cycleCostNeed: 96,
      abundanceNeed: 100,
      durationNeed: 98,
      whyMatch: "Storing energy directly as hot sand is super cheap for week-long heating!",
      wrongHint: "High-heat week-long thermal storage belongs in Thermal Sand (5)!"
    }
  ];
  var BLACKOUT_SCENARIOS = [
    {
      id: "evening_sunset_drop",
      title: "Sunset Peak Blackout",
      weatherEvent: "Sudden evening cloudbank + 10-hour overnight demand",
      failedChemistry: "lithium",
      failedSummary: "The 3-hour Lithium-Ion bank ran empty halfway through the evening dinner rush!",
      requiredDurationLabel: "8\u201312 hours of steady overnight grid power",
      validSolutions: ["hydro", "ironair"],
      minUnlockRequired: "hydro",
      wrongFeedback: {
        lithium: "Lithium-Ion only lasted 3 hours\u2014too expensive and short for a whole city overnight!",
        sodium: "Sodium-Ion stretched to 5 hours, then dimmed out before sunrise. We need 10+ hours!",
        sand: "Thermal Sand stores heat for radiators, not fast evening electricity for TVs & lights."
      },
      successFeedback: "Pumped Hydro turbines spun right up\u2014releasing stored water power all night long!",
      rewardBp: 40,
      rewardScore: 250
    },
    {
      id: "four_day_wind_lull",
      title: "4-Day Rolling Wind Lull",
      weatherEvent: "96 hours of calm air & overcast skies across the region",
      failedChemistry: "lithium",
      failedSummary: "4-hour Lithium-Ion backup ran completely dry on Night 1 of a 4-day wind lull!",
      requiredDurationLabel: "100 hours (4+ days) of affordable electric backup",
      validSolutions: ["ironair"],
      minUnlockRequired: "ironair",
      wrongFeedback: {
        lithium: "Lithium-Ion ran out after 4 hours\u2014way too short for a 4-day wind lull!",
        sodium: "Sodium-Ion lasted 6 hours\u2014great for city cars, but the grid still needs 90 more hours!",
        hydro: "Pumped Hydro held strong for 12 hours, then the upper reservoir emptied. We need 100 hours!",
        sand: "Thermal Sand heats homes well, but this hospital grid needs 100 hours of electricity!"
      },
      successFeedback: "Iron-Air rust batteries kicked in smoothly\u2014delivering 100 hours of steady green power!",
      rewardBp: 50,
      rewardScore: 350
    },
    {
      id: "winter_cold_snap",
      title: "7-Day Winter Freeze & Wind Lull",
      weatherEvent: "Week-long freezing wind lull starving the town heating grid",
      failedChemistry: "sodium",
      failedSummary: "Short-duration 5-hour Sodium-Ion packs froze out on Day 1 of a 7-day winter cold snap!",
      requiredDurationLabel: "7+ days of ultra-cheap winter district heating",
      validSolutions: ["sand"],
      minUnlockRequired: "sand",
      wrongFeedback: {
        lithium: "Lithium-Ion ran dry in 3 hours and costs far too much for week-long town heating!",
        sodium: "Sodium-Ion only lasted 5 hours\u2014not nearly enough for a 7-day winter freeze!",
        hydro: "Pumped Hydro lasted 12 hours, leaving 6 freezing days without heat!",
        ironair: "Iron-Air covered 4 days of power, but a 7-day winter heating grid needs hot Thermal Sand!"
      },
      successFeedback: "The 500\xB0C Thermal Sand Silo opened its heat exchangers\u2014warming every home all week!",
      rewardBp: 60,
      rewardScore: 450
    }
  ];
  var GLOSSARY = [
    {
      id: "energy_density",
      term: "Energy Density",
      plainDefinition: "How much energy a battery holds for its weight and size. High energy density = light and compact (like Lithium-Ion for cars & phones).",
      realWorldTip: "Moving things (cars, drones, phones) care most about lightweight energy density."
    },
    {
      id: "discharge_duration",
      term: "Discharge Duration",
      plainDefinition: "How many hours a full battery can keep delivering power before it runs empty\u2014from 2 hours up to 100+ hours or a whole week.",
      realWorldTip: "Cities need long-duration storage when wind and sun take a multi-day break."
    },
    {
      id: "cycle_cost",
      term: "Cycle Cost",
      plainDefinition: "How affordable it is to charge and discharge a battery over and over again. Lower cost means cheaper electricity bills for families.",
      realWorldTip: "Grid batteries are stationary, so engineers trade lightness for ultra-low cost."
    },
    {
      id: "material_abundance",
      term: "Material Abundance",
      plainDefinition: "How common a battery\u2019s raw ingredients are on Earth. Salt (sodium), iron, water, and sand are super abundant and inexpensive.",
      realWorldTip: "Using common materials lets us build huge grid storage without mining rare metals."
    },
    {
      id: "wind_lull",
      term: "Rolling Wind Lull",
      plainDefinition: "A stretch of calm, cloudy days when wind turbines spin slowly and solar panels make less power\u2014testing a city\u2019s long-duration backup.",
      realWorldTip: "Energy architects mix fast short batteries with 100-hour iron-air and sand silos!"
    },
    {
      id: "grid_scale",
      term: "Grid-Scale Storage",
      plainDefinition: "Giant stationary energy banks (like reservoirs, iron-air warehouses, and hot sand silos) that keep whole towns powered 24/7.",
      realWorldTip: "Because grid storage never drives down a road, weight does not matter!"
    }
  ];

  // src/scenes/GridSorterScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var GridSorterScene = class extends import_phaser.default.Scene {
    callbacks;
    floorTile;
    beltGraphics;
    beltTreadsGraphics;
    blackoutOverlay;
    binVisuals = [];
    pods = [];
    nextPodUid = 1;
    conveyorOffset = 0;
    spawnTimer = 0;
    demoSpawnTimer = 0;
    activeGateIndex = 0;
    unlockedSet = /* @__PURE__ */ new Set(["lithium", "sodium"]);
    blueprintPoints = 0;
    currentPhase = "title";
    shiftLevel = 1;
    paused = false;
    tutorialFreezeBelt = false;
    blackoutPulseTime = 0;
    // Layout geometry
    viewW = 1280;
    viewH = 720;
    beltY = 300;
    beltH = 68;
    beltLeft = 24;
    beltRight = 1256;
    binY = 540;
    binW = 200;
    binH = 190;
    lastLeadingUid = -1;
    constructor() {
      super({ key: "GridSorterScene" });
    }
    setCallbacks(callbacks) {
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("grid_floor", "assets/backgrounds/grid_floor.png");
      this.load.image("mission_pod", "assets/sprites/mission_pod.png");
      for (const chem of CHEMISTRIES) {
        this.load.image(chem.spriteKey, chem.spritePath);
      }
    }
    create() {
      this.pods = [];
      this.binVisuals = [];
      this.conveyorOffset = 0;
      this.spawnTimer = 0.6;
      this.demoSpawnTimer = 0.2;
      this.activeGateIndex = 0;
      this.unlockedSet = /* @__PURE__ */ new Set(["lithium", "sodium"]);
      this.blueprintPoints = 0;
      this.shiftLevel = 1;
      this.lastLeadingUid = -1;
      this.blackoutPulseTime = 0;
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.floorTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, "grid_floor");
      this.floorTile.setOrigin(0, 0);
      this.floorTile.setTint(13163760);
      this.beltGraphics = this.add.graphics();
      this.beltTreadsGraphics = this.add.graphics();
      for (let i = 0; i < CHEMISTRIES.length; i++) {
        const chem = CHEMISTRIES[i];
        const chuteGraphics = this.add.graphics();
        const container = this.add.container(0, 0);
        const plate = this.add.graphics();
        const sprite = this.add.image(0, 0, chem.spriteKey);
        sprite.setOrigin(0.5, 0.5);
        const keyBadgeBg = this.add.graphics();
        const keyBadgeText = this.add.text(0, 0, String(chem.keyNumber), {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#0b1220"
        }).setOrigin(0.5, 0.5);
        const nameText = this.add.text(0, 0, chem.name, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#edf5ff",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const durText = this.add.text(0, 0, chem.durationLabel, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: chem.accentHex,
          align: "center"
        }).setOrigin(0.5, 0.5);
        const traitText = this.add.text(0, 0, chem.traitPill, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#9bb3cf",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const lockOverlay = this.add.graphics();
        const lockText = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fde68a",
          align: "center"
        }).setOrigin(0.5, 0.5);
        container.add([
          plate,
          sprite,
          keyBadgeBg,
          keyBadgeText,
          nameText,
          durText,
          traitText,
          lockOverlay,
          lockText
        ]);
        const gateArm = this.add.graphics();
        gateArm.setDepth(22);
        const gatePivot = this.add.circle(0, 0, 8, 3718648, 1);
        gatePivot.setStrokeStyle(2, 725536);
        gatePivot.setDepth(23);
        const hitZone = this.add.zone(0, 0, 120, 180).setOrigin(0.5, 0.5);
        hitZone.setInteractive({ useHandCursor: true });
        hitZone.setDepth(25);
        hitZone.on("pointerdown", (pointer) => {
          if (this.currentPhase !== "conveyor" && this.currentPhase !== "tutorial") return;
          const target = pointer.event?.target;
          if (target && target.tagName !== "CANVAS") return;
          if (this.unlockedSet.has(chem.id)) {
            this.callbacks?.onGateSelected(i);
          } else {
            this.callbacks?.onLockedBinClicked(chem.id);
          }
        });
        this.binVisuals.push({
          index: i,
          chemId: chem.id,
          container,
          plate,
          sprite,
          keyBadgeBg,
          keyBadgeText,
          nameText,
          durText,
          traitText,
          lockOverlay,
          lockText,
          hitZone,
          chuteGraphics,
          gateArm,
          gatePivot,
          currentAngle: 0,
          targetAngle: i === this.activeGateIndex ? 1 : 0,
          x: 0,
          y: 0,
          w: 160,
          h: 160
        });
      }
      this.blackoutOverlay = this.add.rectangle(0, 0, this.viewW, this.viewH, 15680580, 0).setOrigin(0, 0).setDepth(18);
      this.layout(this.viewW, this.viewH);
      this.spawnDemoPod(0.28);
      this.spawnDemoPod(0.68);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.callbacks?.onSceneReady();
    }
    syncExternalState(opts) {
      const prevPhase = this.currentPhase;
      this.currentPhase = opts.phase;
      this.activeGateIndex = opts.activeGateIndex;
      this.unlockedSet = new Set(opts.unlocked);
      this.blueprintPoints = opts.blueprintPoints;
      this.shiftLevel = opts.shiftLevel;
      this.tutorialFreezeBelt = opts.tutorialFreezeBelt;
      if (prevPhase === "title" && opts.phase !== "title") {
        this.clearAllPods();
      }
      for (const bv of this.binVisuals) {
        bv.targetAngle = bv.index === this.activeGateIndex && this.unlockedSet.has(bv.chemId) ? 1 : 0;
      }
      this.redrawBins();
      this.redrawBeltStatic();
    }
    clearAllPods() {
      for (const p of this.pods) {
        p.container.destroy();
      }
      this.pods = [];
      this.lastLeadingUid = -1;
      this.callbacks?.onLeadingPodChanged(null);
    }
    spawnSpecificMission(mission, startProgress = 0.05) {
      this.createPodEntity(mission, startProgress, false);
    }
    boostLeadingPod() {
      const lead = this.getLeadingBeltPod();
      if (lead && !lead.isDemo) {
        lead.speedBoost = 2.6;
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    pulseBinSuccess(chemId) {
      const bv = this.binVisuals.find((b) => b.chemId === chemId);
      if (!bv) return;
      this.tweens.add({
        targets: bv.sprite,
        scaleX: bv.sprite.scaleX * 1.18,
        scaleY: bv.sprite.scaleY * 1.18,
        duration: 130,
        yoyo: true,
        ease: "Back.easeOut"
      });
      this.spawnBurst(bv.x, bv.y - bv.h * 0.12, CHEMISTRY_BY_ID[chemId].accentNum, 12);
    }
    pulseBinError(chemId) {
      const bv = this.binVisuals.find((b) => b.chemId === chemId);
      if (!bv) return;
      this.cameras.main.shake(150, 4e-3);
      this.spawnBurst(bv.x, bv.y - bv.h * 0.12, 15680580, 10);
    }
    showFloatingLabel(x, y, text, colorHex) {
      const label = this.add.text(x, y, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: colorHex,
        stroke: "#060c18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(35);
      this.tweens.add({
        targets: label,
        y: y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const dist = 24 + Math.random() * 34;
        const dot = this.add.circle(x, y, 3.5, color, 1).setDepth(32);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: 420 + Math.random() * 180,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    layout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      if (this.floorTile) {
        this.floorTile.setSize(this.viewW, this.viewH);
      }
      if (this.blackoutOverlay) {
        this.blackoutOverlay.setSize(this.viewW, this.viewH);
      }
      const isPortrait = this.viewH > this.viewW * 1.05;
      const isShort = this.viewH < 460;
      const topReserve = isShort ? 104 : isPortrait ? 295 : 168;
      const bottomMargin = isShort ? 8 : 16;
      const usableH = Math.max(200, this.viewH - topReserve - bottomMargin);
      this.beltH = isShort ? 46 : isPortrait ? 56 : 66;
      this.beltY = topReserve + Math.round(usableH * (isPortrait ? 0.16 : 0.25));
      this.beltLeft = Math.max(12, Math.round(this.viewW * 0.025));
      this.beltRight = this.viewW - this.beltLeft;
      const gap = isPortrait ? 6 : 12;
      const sidePad = isPortrait ? 8 : Math.max(18, Math.round(this.viewW * 0.03));
      const totalBinsW = this.viewW - sidePad * 2;
      this.binW = Math.floor((totalBinsW - gap * 4) / 5);
      this.binH = Math.min(
        isShort ? 132 : isPortrait ? 210 : 210,
        Math.max(108, Math.floor(this.viewH - (this.beltY + this.beltH * 0.5 + 34) - bottomMargin))
      );
      this.binY = this.viewH - bottomMargin - Math.floor(this.binH / 2);
      for (let i = 0; i < this.binVisuals.length; i++) {
        const bv = this.binVisuals[i];
        bv.w = this.binW;
        bv.h = this.binH;
        bv.x = sidePad + i * (this.binW + gap) + Math.floor(this.binW / 2);
        bv.y = this.binY;
        bv.container.setPosition(bv.x, bv.y);
        bv.container.setDepth(10);
        const hitTop = this.beltY - this.beltH * 0.55;
        const hitBottom = bv.y + bv.h * 0.5;
        bv.hitZone.setPosition(bv.x, (hitTop + hitBottom) / 2);
        bv.hitZone.setSize(Math.max(48, bv.w + 4), Math.max(64, hitBottom - hitTop));
        bv.gatePivot.setPosition(bv.x, this.beltY - this.beltH * 0.42);
      }
      for (const p of this.pods) {
        if (p.state === "belt") {
          p.y = this.beltY;
          p.container.setPosition(p.x, p.y);
        }
      }
      this.redrawBeltStatic();
      this.redrawBins();
      this.redrawGateArms();
    }
    redrawBeltStatic() {
      if (!this.beltGraphics) return;
      this.beltGraphics.clear();
      const left = this.beltLeft;
      const right = this.beltRight;
      const width = right - left;
      const top = this.beltY - this.beltH / 2;
      this.beltGraphics.fillStyle(330260, 0.85);
      this.beltGraphics.fillRoundedRect(left - 4, top - 6, width + 8, this.beltH + 12, 12);
      this.beltGraphics.fillStyle(1253430, 1);
      this.beltGraphics.fillRoundedRect(left, top, width, this.beltH, 8);
      this.beltGraphics.lineStyle(3, 3718648, 0.55);
      this.beltGraphics.strokeRoundedRect(left, top, width, this.beltH, 8);
      this.beltGraphics.fillStyle(3718648, 0.35);
      this.beltGraphics.fillRect(left, top + 6, 8, this.beltH - 12);
      this.beltGraphics.fillStyle(15680580, 0.42);
      this.beltGraphics.fillRect(right - 8, top + 6, 8, this.beltH - 12);
    }
    redrawBeltTreads() {
      if (!this.beltTreadsGraphics) return;
      this.beltTreadsGraphics.clear();
      const spacing = 34;
      const left = this.beltLeft + 10;
      const right = this.beltRight - 10;
      const top = this.beltY - this.beltH / 2 + 8;
      const bot = this.beltY + this.beltH / 2 - 8;
      const mid = this.beltY;
      this.beltTreadsGraphics.lineStyle(2, 3718648, 0.2);
      const startX = left + this.conveyorOffset % spacing;
      for (let x = startX; x < right - 8; x += spacing) {
        this.beltTreadsGraphics.beginPath();
        this.beltTreadsGraphics.moveTo(x - 6, top);
        this.beltTreadsGraphics.lineTo(x + 4, mid);
        this.beltTreadsGraphics.lineTo(x - 6, bot);
        this.beltTreadsGraphics.strokePath();
      }
    }
    redrawBins() {
      const isNarrow = this.binW < 110;
      const isShort = this.binH < 140;
      for (const bv of this.binVisuals) {
        const chem = CHEMISTRY_BY_ID[bv.chemId];
        const unlocked = this.unlockedSet.has(bv.chemId);
        const isSelected = bv.index === this.activeGateIndex && unlocked;
        const canAfford = !unlocked && this.blueprintPoints >= chem.unlockCostBp;
        bv.chuteGraphics.clear();
        const chuteTop = this.beltY + this.beltH / 2;
        const chuteBot = bv.y - bv.h / 2 + 4;
        const chuteW = Math.min(46, bv.w * 0.42);
        if (chuteBot > chuteTop) {
          bv.chuteGraphics.fillStyle(isSelected ? chem.accentNum : 1451067, isSelected ? 0.25 : 0.72);
          bv.chuteGraphics.fillRect(bv.x - chuteW / 2, chuteTop, chuteW, chuteBot - chuteTop);
          bv.chuteGraphics.lineStyle(
            isSelected ? 2.5 : 1.5,
            isSelected ? chem.accentNum : 3361902,
            isSelected ? 0.95 : 0.55
          );
          bv.chuteGraphics.strokeRect(bv.x - chuteW / 2, chuteTop, chuteW, chuteBot - chuteTop);
        }
        bv.plate.clear();
        const halfW = bv.w / 2;
        const halfH = bv.h / 2;
        bv.plate.fillStyle(unlocked ? 990257 : 659743, unlocked ? 0.95 : 0.85);
        bv.plate.fillRoundedRect(-halfW, -halfH, bv.w, bv.h, 12);
        const borderColor = isSelected ? chem.accentNum : canAfford ? 16096779 : unlocked ? 2901350 : 1977410;
        const borderWidth = isSelected ? 3 : canAfford ? 2.5 : 1.5;
        bv.plate.lineStyle(borderWidth, borderColor, isSelected ? 1 : 0.85);
        bv.plate.strokeRoundedRect(-halfW, -halfH, bv.w, bv.h, 12);
        if (unlocked) {
          bv.plate.fillStyle(chem.accentNum, isSelected ? 0.95 : 0.45);
          bv.plate.fillRoundedRect(-halfW + 8, -halfH + 4, bv.w - 16, 4, 2);
        }
        const targetSpritePx = Math.min(bv.w * 0.62, bv.h * (isShort ? 0.44 : 0.48), 98);
        const scale = Math.max(0.18, targetSpritePx / 256);
        bv.sprite.setScale(scale);
        bv.sprite.setPosition(0, -bv.h * (isShort ? 0.14 : 0.13));
        bv.sprite.setAlpha(unlocked ? 1 : 0.28);
        const badgeR = isNarrow ? 10 : 12;
        const bx = -halfW + badgeR + 6;
        const by = -halfH + badgeR + 8;
        bv.keyBadgeBg.clear();
        bv.keyBadgeBg.fillStyle(isSelected ? chem.accentNum : unlocked ? 3362416 : 1976635, 1);
        bv.keyBadgeBg.fillCircle(bx, by, badgeR);
        bv.keyBadgeText.setPosition(bx, by);
        bv.keyBadgeText.setColor(isSelected ? "#07111f" : "#edf5ff");
        bv.keyBadgeText.setFontSize(isNarrow ? "11px" : "12px");
        const nameY = bv.h * (isShort ? 0.19 : 0.18);
        const durY = bv.h * (isShort ? 0.36 : 0.31);
        const traitY = bv.h * 0.42;
        bv.nameText.setText(isNarrow ? chem.shortName : chem.name);
        bv.nameText.setFontSize(isNarrow ? "12px" : isShort ? "13px" : "15px");
        bv.nameText.setPosition(0, nameY);
        bv.nameText.setAlpha(unlocked ? 1 : 0.55);
        bv.durText.setText(chem.durationLabel);
        bv.durText.setFontSize(isNarrow ? "10.5px" : "12px");
        bv.durText.setPosition(0, durY);
        bv.durText.setAlpha(unlocked ? 1 : 0.45);
        bv.traitText.setVisible(!isShort && unlocked);
        bv.traitText.setText(chem.traitPill);
        bv.traitText.setFontSize(isNarrow ? "10px" : "11px");
        bv.traitText.setPosition(0, traitY);
        bv.lockOverlay.clear();
        if (!unlocked) {
          bv.lockOverlay.fillStyle(canAfford ? 16096779 : 725536, canAfford ? 0.22 : 0.45);
          bv.lockOverlay.fillRoundedRect(-halfW + 4, -halfH + 4, bv.w - 8, bv.h - 8, 10);
          bv.lockText.setVisible(true);
          bv.lockText.setPosition(0, -bv.h * 0.12);
          bv.lockText.setFontSize(isNarrow ? "10px" : "12px");
          bv.lockText.setColor(canAfford ? "#fde68a" : "#9bb3cf");
          bv.lockText.setText(
            canAfford ? `UNLOCK
${chem.unlockCostBp} BP` : `LOCKED
${chem.unlockCostBp} BP`
          );
        } else {
          bv.lockText.setVisible(false);
        }
      }
    }
    redrawGateArms() {
      for (const bv of this.binVisuals) {
        const chem = CHEMISTRY_BY_ID[bv.chemId];
        const unlocked = this.unlockedSet.has(bv.chemId);
        const isSelected = bv.index === this.activeGateIndex && unlocked;
        bv.gateArm.clear();
        const px = bv.x;
        const py = this.beltY - this.beltH * 0.42;
        bv.gatePivot.setPosition(px, py);
        bv.gatePivot.setFillStyle(isSelected ? chem.accentNum : unlocked ? 4674921 : 1976635);
        const armLen = this.beltH * 0.92;
        const rad = import_phaser.default.Math.Linear(0.05, Math.PI * 0.68, bv.currentAngle);
        const ex = px + Math.cos(rad) * armLen;
        const ey = py + Math.sin(rad) * armLen;
        bv.gateArm.lineStyle(
          isSelected ? 7 : 4,
          isSelected ? chem.accentNum : 4674921,
          isSelected ? 0.95 : 0.5
        );
        bv.gateArm.beginPath();
        bv.gateArm.moveTo(px, py);
        bv.gateArm.lineTo(ex, ey);
        bv.gateArm.strokePath();
        if (isSelected) {
          bv.gateArm.lineStyle(2.5, 16777215, 0.85);
          bv.gateArm.beginPath();
          bv.gateArm.moveTo(px, py);
          bv.gateArm.lineTo(ex, ey);
          bv.gateArm.strokePath();
        }
      }
    }
    spawnDemoPod(progress) {
      const sampleMissions = MISSIONS.slice(0, 6);
      const mission = sampleMissions[Math.floor(Math.random() * sampleMissions.length)];
      this.createPodEntity(mission, progress, true);
    }
    createPodEntity(mission, startProgress, isDemo) {
      const x = import_phaser.default.Math.Linear(this.beltLeft + 26, this.beltRight - 40, startProgress);
      const y = this.beltY;
      const container = this.add.container(x, y);
      container.setDepth(20);
      const sprite = this.add.image(0, 0, "mission_pod");
      const podSize = Math.min(this.beltH * 0.84, 54);
      sprite.setScale(podSize / 256);
      const ring = this.add.graphics();
      const tagBg = this.add.graphics();
      const tagText = this.add.text(0, -podSize * 0.68, mission.shortTag, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#edf5ff"
      }).setOrigin(0.5, 0.5);
      const padX = 8;
      const tw = tagText.width + padX * 2;
      const th = 20;
      tagBg.fillStyle(726312, 0.92);
      tagBg.fillRoundedRect(-tw / 2, -podSize * 0.68 - th / 2, tw, th, 6);
      tagBg.lineStyle(1.5, 3718648, 0.7);
      tagBg.strokeRoundedRect(-tw / 2, -podSize * 0.68 - th / 2, tw, th, 6);
      container.add([ring, sprite, tagBg, tagText]);
      this.pods.push({
        uid: this.nextPodUid++,
        mission,
        container,
        sprite,
        ring,
        tagBg,
        tagText,
        state: "belt",
        targetBinIndex: -1,
        x,
        y,
        speedBoost: 1,
        isDemo
      });
    }
    pickNextMission() {
      const pool = MISSIONS.filter((m) => this.unlockedSet.has(m.targetChemistry));
      const usable = pool.length > 0 ? pool : MISSIONS.slice(0, 4);
      const lastPod = this.pods[this.pods.length - 1];
      const filtered = lastPod ? usable.filter((m) => m.id !== lastPod.mission.id) : usable;
      const src = filtered.length > 0 ? filtered : usable;
      return src[Math.floor(Math.random() * src.length)];
    }
    getLeadingBeltPod() {
      let best = null;
      for (const p of this.pods) {
        if (p.state === "belt" && !p.isDemo) {
          if (!best || p.x > best.x) {
            best = p;
          }
        }
      }
      return best;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSim(dt);
    }
    stepSim(dt) {
      if (this.paused) return;
      let armMoved = false;
      for (const bv of this.binVisuals) {
        const diff = bv.targetAngle - bv.currentAngle;
        if (Math.abs(diff) > 4e-3) {
          bv.currentAngle += diff * Math.min(1, dt * 14);
          armMoved = true;
        } else if (bv.currentAngle !== bv.targetAngle) {
          bv.currentAngle = bv.targetAngle;
          armMoved = true;
        }
      }
      if (armMoved) {
        this.redrawGateArms();
      }
      if (this.currentPhase === "blackout") {
        this.blackoutPulseTime += dt;
        const alpha = 0.09 + Math.sin(this.blackoutPulseTime * 4.5) * 0.05;
        this.blackoutOverlay.setAlpha(alpha);
        return;
      } else if (this.blackoutOverlay.alpha > 0) {
        this.blackoutOverlay.setAlpha(0);
      }
      if (this.currentPhase === "title") {
        this.conveyorOffset += dt * 48;
        this.redrawBeltTreads();
        this.demoSpawnTimer -= dt;
        if (this.demoSpawnTimer <= 0 && this.pods.length < 3) {
          this.spawnDemoPod(0.02);
          this.demoSpawnTimer = 3.2;
        }
        for (let i = this.pods.length - 1; i >= 0; i--) {
          const p = this.pods[i];
          p.x += dt * 78;
          p.container.setPosition(p.x, this.beltY);
          if (p.x > this.beltRight - 10) {
            p.container.destroy();
            this.pods.splice(i, 1);
          }
        }
        return;
      }
      const beltActive = this.currentPhase === "conveyor" || this.currentPhase === "tutorial" && !this.tutorialFreezeBelt;
      if (!beltActive) {
        this.updateLeadingPodCallback();
        return;
      }
      const baseSpeedPx = Math.min(138, 72 + (this.shiftLevel - 1) * 11) * (this.viewW / 1100);
      const clampedSpeed = Math.max(52, Math.min(148, baseSpeedPx));
      this.conveyorOffset += dt * clampedSpeed;
      this.redrawBeltTreads();
      if (this.currentPhase === "conveyor") {
        const activeBeltPods = this.pods.filter((p) => p.state === "belt" && !p.isDemo);
        const minSpacing = Math.max(150, (this.beltRight - this.beltLeft) * 0.28);
        const leftmostX = activeBeltPods.reduce((acc, p) => Math.min(acc, p.x), Infinity);
        this.spawnTimer -= dt;
        if (activeBeltPods.length === 0 && this.spawnTimer <= 0.3 || this.spawnTimer <= 0 && activeBeltPods.length < 3 && leftmostX > this.beltLeft + minSpacing) {
          this.createPodEntity(this.pickNextMission(), 0.02, false);
          this.spawnTimer = Math.max(2.7, 4.8 - (this.shiftLevel - 1) * 0.32);
        }
      }
      const activeBin = this.binVisuals[this.activeGateIndex];
      const activeUnlocked = activeBin && this.unlockedSet.has(activeBin.chemId);
      for (let i = this.pods.length - 1; i >= 0; i--) {
        const p = this.pods[i];
        if (p.state === "belt") {
          const prevX = p.x;
          p.x += dt * clampedSpeed * p.speedBoost;
          p.y = this.beltY;
          p.container.setPosition(p.x, p.y);
          if (activeUnlocked && activeBin && prevX <= activeBin.x + 12 && p.x >= activeBin.x - 10) {
            p.state = "diverting";
            p.targetBinIndex = activeBin.index;
            p.x = activeBin.x;
            this.callbacks?.onPodDivertStart();
            continue;
          }
          if (p.x >= this.beltRight - 16) {
            p.state = "overflow";
            const targetChem = p.mission.targetChemistry;
            this.callbacks?.onPodSorted(p.mission, targetChem, false, true);
            this.showFloatingLabel(p.x - 24, p.y - 24, "MISSED!", "#f87171");
            p.container.destroy();
            this.pods.splice(i, 1);
            continue;
          }
        } else if (p.state === "diverting") {
          const bv = this.binVisuals[p.targetBinIndex];
          if (!bv) {
            p.container.destroy();
            this.pods.splice(i, 1);
            continue;
          }
          p.x = import_phaser.default.Math.Linear(p.x, bv.x, Math.min(1, dt * 16));
          p.y += dt * 310;
          p.container.setPosition(p.x, p.y);
          if (p.y >= bv.y - bv.h * 0.14) {
            const correct = p.mission.targetChemistry === bv.chemId;
            if (correct) {
              this.pulseBinSuccess(bv.chemId);
              this.showFloatingLabel(bv.x, bv.y - bv.h * 0.35, "+25 BP \u2713", "#4ade80");
            } else {
              this.pulseBinError(bv.chemId);
              this.showFloatingLabel(bv.x, bv.y - bv.h * 0.35, "MISMATCH \u2717", "#f87171");
            }
            this.callbacks?.onPodSorted(p.mission, bv.chemId, correct, false);
            p.container.destroy();
            this.pods.splice(i, 1);
          }
        }
      }
      const lead = this.getLeadingBeltPod();
      for (const p of this.pods) {
        p.ring.clear();
        if (lead && p.uid === lead.uid) {
          const r = Math.min(this.beltH * 0.48, 32);
          p.ring.lineStyle(2.5, 3718648, 0.92);
          p.ring.strokeCircle(0, 0, r);
        }
      }
      this.updateLeadingPodCallback();
    }
    updateLeadingPodCallback() {
      const lead = this.getLeadingBeltPod();
      const uid = lead ? lead.uid : -1;
      if (uid !== this.lastLeadingUid) {
        this.lastLeadingUid = uid;
        if (lead) {
          const progress = import_phaser.default.Math.Clamp(
            (lead.x - this.beltLeft) / Math.max(1, this.beltRight - this.beltLeft),
            0,
            1
          );
          this.callbacks?.onLeadingPodChanged({
            uid: lead.uid,
            mission: lead.mission,
            x: lead.x,
            progress
          });
        } else {
          this.callbacks?.onLeadingPodChanged(null);
        }
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    actions;
    hudTopEl;
    telemetryEl;
    toastEl;
    tutorialEl;
    modalHostEl;
    toastTimeout = null;
    isCoarsePointer = false;
    isMuted = false;
    // Blackout UI state
    activeBlackout = null;
    blackoutTriedWrong = /* @__PURE__ */ new Set();
    blackoutRestored = false;
    blackoutMeterPct = 8;
    blackoutFeedback = "";
    blackoutFeedbackType = "neutral";
    constructor(root, actions) {
      this.root = root;
      this.actions = actions;
      this.isCoarsePointer = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      this.root.innerHTML = "";
      this.hudTopEl = document.createElement("div");
      this.hudTopEl.className = "hud-top";
      this.hudTopEl.style.display = "none";
      this.telemetryEl = document.createElement("div");
      this.telemetryEl.className = "telemetry-bar";
      this.telemetryEl.style.display = "none";
      this.toastEl = document.createElement("div");
      this.toastEl.className = "sort-toast";
      this.tutorialEl = document.createElement("div");
      this.tutorialEl.className = "tutorial-card interactive";
      this.tutorialEl.style.display = "none";
      this.tutorialEl.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.modalHostEl = document.createElement("div");
      this.root.append(
        this.hudTopEl,
        this.telemetryEl,
        this.toastEl,
        this.tutorialEl,
        this.modalHostEl
      );
    }
    setMuted(muted) {
      this.isMuted = muted;
    }
    renderHud(state, leadingPod) {
      const showHud = state.screen === "playing";
      this.hudTopEl.style.display = showHud ? "flex" : "none";
      this.telemetryEl.style.display = showHud && (state.phase === "conveyor" || state.phase === "tutorial") ? "grid" : "none";
      if (!showHud) return;
      const nextLocked = CHEMISTRIES.find((c) => !state.unlockedChemistries.includes(c.id));
      const canUnlockNow = Boolean(nextLocked && state.blueprintPoints >= nextLocked.unlockCostBp);
      const windWarn = state.windCalmCountdown <= 2 && state.unlockedChemistries.length >= 3;
      this.hudTopEl.innerHTML = `
      <div class="hud-stats">
        <div class="stat-chip">
          <span class="label">Score</span>
          <span class="value">${state.score}</span>
        </div>
        <div class="stat-chip bp">
          <span class="label">Blueprint BP</span>
          <span class="value">${state.blueprintPoints}</span>
        </div>
        <div class="stat-chip lives ${state.lives <= 1 ? "low" : ""}">
          <span class="label">Grid</span>
          <span class="value">${"\u26A1".repeat(Math.max(0, state.lives))}${"\xB7".repeat(Math.max(0, state.maxLives - state.lives))}</span>
        </div>
        <div class="stat-chip wind ${windWarn ? "warning" : ""}">
          <span class="label">Wind</span>
          <span class="value">${windWarn ? "LULL SOON!" : "Steady"}</span>
        </div>
      </div>
      <div class="hud-actions">
        <button class="btn btn-sm ${canUnlockNow ? "btn-amber" : ""}" data-action="lab">
          ${canUnlockNow ? "\u2605 Unlock!" : "Lab"}
        </button>
        <button class="btn btn-sm" data-action="glossary">Guide</button>
        <button class="btn btn-sm" data-action="mute" aria-label="Toggle Mute">
          ${this.isMuted ? "\u{1F507}" : "\u{1F50A}"}
        </button>
      </div>
    `;
      this.hudTopEl.querySelector('[data-action="lab"]')?.addEventListener("click", () => {
        this.actions.onOpenLab();
      });
      this.hudTopEl.querySelector('[data-action="glossary"]')?.addEventListener("click", () => {
        this.actions.onOpenGlossary();
      });
      this.hudTopEl.querySelector('[data-action="mute"]')?.addEventListener("click", () => {
        this.actions.onToggleMute();
      });
      this.renderTelemetry(leadingPod);
    }
    renderTelemetry(leadingPod) {
      if (!leadingPod) {
        this.telemetryEl.innerHTML = `
        <div class="telemetry-left">
          <div class="telemetry-kicker">Conveyor Scanner</div>
          <div class="telemetry-title">Awaiting Next Storage Mission\u2026</div>
          <div class="telemetry-desc">${this.isCoarsePointer ? "Tap any unlocked battery bin below to swing its sorter gate open." : "Click a bin or press 1\u20135 / Arrow keys to switch gates. Press Space to boost pod."}</div>
        </div>
        <div class="telemetry-gauges">
          ${this.gaugeHtml("Energy Density", "\u2014", 0, "#38bdf8")}
          ${this.gaugeHtml("Low Cycle Cost", "\u2014", 0, "#14b8a6")}
          ${this.gaugeHtml("Abundance", "\u2014", 0, "#22c55e")}
          ${this.gaugeHtml("Duration", "\u2014", 0, "#f59e0b")}
        </div>
      `;
        return;
      }
      const m = leadingPod.mission;
      this.telemetryEl.innerHTML = `
      <div class="telemetry-left">
        <div class="telemetry-kicker">Incoming Mission Pod</div>
        <div class="telemetry-title">${m.title}</div>
        <div class="telemetry-desc">${m.description}</div>
      </div>
      <div class="telemetry-gauges">
        ${this.gaugeHtml("Energy Density", m.energyDensityNeed >= 80 ? "High" : m.energyDensityNeed >= 50 ? "Mid" : "Low", m.energyDensityNeed, "#38bdf8")}
        ${this.gaugeHtml("Low Cycle Cost", m.cycleCostNeed >= 80 ? "Budget" : "Standard", m.cycleCostNeed, "#14b8a6")}
        ${this.gaugeHtml("Abundance", m.abundanceNeed >= 85 ? "Very High" : "Moderate", m.abundanceNeed, "#22c55e")}
        ${this.gaugeHtml("Duration", m.durationDisplay, m.durationNeed, "#f59e0b")}
      </div>
    `;
    }
    gaugeHtml(label, valText, pct, color) {
      return `
      <div class="gauge-row">
        <div class="gauge-head">
          <span class="g-name">${label}</span>
          <span class="g-val">${valText}</span>
        </div>
        <div class="gauge-track">
          <div class="gauge-fill" style="width:${pct}%; background:${color};"></div>
        </div>
      </div>
    `;
    }
    showToast(message, good) {
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastEl.textContent = message;
      this.toastEl.className = `sort-toast visible ${good ? "good" : "bad"}`;
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
      }, 3200);
    }
    renderTutorial(step) {
      if (step === null) {
        this.tutorialEl.style.display = "none";
        return;
      }
      this.tutorialEl.style.display = "flex";
      const inputTip = this.isCoarsePointer ? "Tap the <strong>Lithium-Ion (1)</strong> bin" : "Click <strong>Lithium-Ion (1)</strong> or press key <strong>1</strong>";
      if (step === 1) {
        this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL \xB7 STEP 1 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          Welcome, Energy Architect! Look at the <strong>Incoming Mission Pod</strong> scanner above:
          a <strong>Long-Range EV Sedan</strong> needs high <strong>Energy Density</strong> (lots of power in a light, compact pack) for <strong>2\u20134 hours</strong>.
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--text-muted);">No single battery fits every job!</span>
          <button class="btn btn-primary" data-action="next">Next: Aim Gate \u2192</button>
        </div>
      `;
      } else if (step === 2) {
        this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL \xB7 STEP 2 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          ${inputTip} to swing its glowing diverter arm across the belt.
          Compare <strong>Lithium-Ion (Ultra-Light, 1\u20134 hrs)</strong> vs. <strong>Sodium-Ion (Low Cost, 2\u20136 hrs)</strong>!
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--accent-cyan);">Waiting for Gate 1 (Lithium-Ion)\u2026</span>
          <button class="btn btn-primary" data-action="next">Select Gate 1</button>
        </div>
      `;
      } else {
        this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL \xB7 STEP 3 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          Awesome! Watch the EV pod glide into <strong>Lithium-Ion (1)</strong> to earn <strong>Blueprint Points (BP)</strong>.
          Spend BP to unlock grid-scale <strong>Pumped Hydro</strong>, <strong>Iron-Air</strong>, and <strong>Thermal Sand</strong>!
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--accent-emerald);">Sorting first mission pod\u2026</span>
          <span></span>
        </div>
      `;
      }
      this.tutorialEl.querySelector('[data-action="skip"]')?.addEventListener("click", () => {
        this.actions.onSkipTutorial();
      });
      this.tutorialEl.querySelector('[data-action="next"]')?.addEventListener("click", () => {
        this.actions.onTutorialNext();
      });
    }
    showTitleOverlay(highScore) {
      this.tutorialEl.style.display = "none";
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card title-card">
          <div class="title-badge">Climate &amp; Clean-Tech Simulation</div>
          <h1 class="title-heading">GRID CHEMISTRY SORTER</h1>
          <p class="title-sub">
            No single battery fits every job! Route EVs, city buses, and multi-day weather lulls to the ideal storage chemistry\u2014and rescue the city grid when rolling wind lulls strike.
          </p>
          <div class="chem-preview-row">
            ${CHEMISTRIES.map(
        (c) => `
              <div class="chem-pill">
                <img src="${c.spritePath}" alt="${c.name}" />
                <span>${c.shortName}</span>
              </div>`
      ).join("")}
          </div>
          ${highScore > 0 ? `<div style="font-family:var(--font-mono);font-size:13px;color:var(--accent-cyan);">BEST ARCHITECT SCORE: ${highScore}</div>` : ""}
          <div style="display:flex;justify-content:center;gap:10px;margin-top:4px;">
            <button class="btn btn-primary" data-action="start" style="padding:12px 28px;font-size:16px;">
              Start Shift
            </button>
          </div>
        </div>
      </div>
    `;
      this.modalHostEl.querySelector('[data-action="start"]')?.addEventListener("click", () => {
        this.actions.onStartGame();
      });
    }
    showChemistryExplainer(chem, subtitle) {
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">${subtitle}</div>
              <h2 class="modal-title">${chem.name} (${chem.durationLabel})</h2>
            </div>
            <span class="tutorial-step-badge">KEY ${chem.keyNumber}</span>
          </div>
          <div class="explainer-hero">
            <img src="${chem.spritePath}" alt="${chem.name}" />
            <div>
              <div style="font-size:14.5px;line-height:1.42;margin-bottom:6px;">${chem.plainSummary}</div>
              <div style="font-size:12.5px;color:var(--accent-cyan);"><strong>Best For:</strong> ${chem.realWorldUse}</div>
            </div>
          </div>
          <div class="plain-box">
            <strong>Plain-Language Term \u2014 ${chem.keyTerm}:</strong> ${chem.keyTermDef}
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button class="btn btn-primary" data-action="close">Got It \u2014 Continue</button>
          </div>
        </div>
      </div>
    `;
      this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener("click", () => {
        this.actions.onCloseModal();
      });
    }
    showLabModal(state) {
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">Blueprint Upgrade Lab</div>
              <h2 class="modal-title">Battery Portfolio (${state.blueprintPoints} BP)</h2>
            </div>
            <button class="btn btn-sm" data-action="close">Close</button>
          </div>
          <div class="lab-list">
            ${CHEMISTRIES.map((c) => {
        const unlocked = state.unlockedChemistries.includes(c.id);
        const canBuy = !unlocked && state.blueprintPoints >= c.unlockCostBp;
        return `
                <div class="lab-item">
                  <img src="${c.spritePath}" alt="${c.name}" />
                  <div class="lab-info">
                    <h4>${c.keyNumber}. ${c.name} <span style="color:${c.accentHex};font-family:var(--font-mono);font-size:12px;">\xB7 ${c.durationLabel}</span></h4>
                    <p>${c.plainSummary}</p>
                  </div>
                  <div>
                    ${unlocked ? `<span class="tutorial-step-badge" style="color:#4ade80;border-color:#4ade80;">ACTIVE</span>` : `<button class="btn btn-sm ${canBuy ? "btn-amber" : ""}" data-unlock="${c.id}" ${canBuy ? "" : "disabled"}>${canBuy ? `Unlock ${c.unlockCostBp} BP` : `${c.unlockCostBp} BP`}</button>`}
                  </div>
                </div>
              `;
      }).join("")}
          </div>
        </div>
      </div>
    `;
      this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener("click", () => {
        this.actions.onCloseModal();
      });
      this.modalHostEl.querySelectorAll("[data-unlock]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.unlock;
          this.actions.onUnlockChemistry(id);
        });
      });
    }
    showGlossaryModal() {
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">K\u201312 Plain-Language Field Guide</div>
              <h2 class="modal-title">Energy Storage Terms</h2>
            </div>
            <button class="btn btn-sm" data-action="close">Close</button>
          </div>
          <div class="glossary-list">
            ${GLOSSARY.map(
        (g) => `
              <div class="glossary-item">
                <h4>${g.term}</h4>
                <p>${g.plainDefinition}</p>
                <p style="color:var(--accent-cyan);font-size:12px;">\u{1F4A1} ${g.realWorldTip}</p>
              </div>
            `
      ).join("")}
          </div>
        </div>
      </div>
    `;
      this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener("click", () => {
        this.actions.onCloseModal();
      });
    }
    startBlackoutModal(scenario, unlocked) {
      this.activeBlackout = scenario;
      this.blackoutTriedWrong.clear();
      this.blackoutRestored = false;
      this.blackoutMeterPct = 8;
      this.blackoutFeedback = "Diagnose why the backup failed, then swap in a chemistry that can cover the full duration!";
      this.blackoutFeedbackType = "neutral";
      this.renderBlackoutModal(unlocked);
    }
    updateBlackoutAttempt(chemId, success, feedback, unlocked) {
      if (!this.activeBlackout) return;
      if (success) {
        this.blackoutRestored = true;
        this.blackoutMeterPct = 100;
        this.blackoutFeedback = feedback;
        this.blackoutFeedbackType = "right";
      } else {
        this.blackoutTriedWrong.add(chemId);
        this.blackoutMeterPct = Math.min(44, 18 + this.blackoutTriedWrong.size * 9);
        this.blackoutFeedback = feedback;
        this.blackoutFeedbackType = "wrong";
      }
      this.renderBlackoutModal(unlocked);
    }
    renderBlackoutModal(unlocked) {
      const s = this.activeBlackout;
      if (!s) return;
      const failedChem = CHEMISTRY_BY_ID[s.failedChemistry];
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card blackout-card ${this.blackoutRestored ? "restored" : ""}">
          <div class="modal-header">
            <div>
              <div class="modal-kicker" style="color:${this.blackoutRestored ? "var(--accent-emerald)" : "var(--accent-amber)"};">
                ${this.blackoutRestored ? "GRID RESTORED \xB7 BACKUP ONLINE" : "\u26A0 ROLLING WIND LULL \xB7 BLACKOUT REPAIR"}
              </div>
              <h2 class="modal-title">${s.title}</h2>
            </div>
            <span class="tutorial-step-badge">${this.blackoutRestored ? "ONLINE" : "OFFLINE"}</span>
          </div>

          <div class="blackout-alert ${this.blackoutRestored ? "restored" : ""}">
            <strong>Weather Event:</strong> ${s.weatherEvent}<br />
            <strong>Failure Diagnosis:</strong> ${s.failedSummary} (Installed: <strong>${failedChem.name}</strong>)<br />
            <strong>Grid Requirement:</strong> ${s.requiredDurationLabel}
          </div>

          <div class="power-meter-wrap">
            <div class="power-meter-head">
              <span>CITY GRID POWER METER</span>
              <span class="power-meter-pct">${this.blackoutMeterPct}%</span>
            </div>
            <div class="power-meter-track">
              <div class="power-meter-fill ${!this.blackoutRestored && this.blackoutMeterPct > 10 ? "sputter" : ""}"
                   style="width:${this.blackoutMeterPct}%;"></div>
            </div>
          </div>

          <div class="diag-feedback ${this.blackoutFeedbackType}">
            ${this.blackoutFeedback}
          </div>

          <div class="swap-grid">
            ${unlocked.map((id) => {
        const c = CHEMISTRY_BY_ID[id];
        const isWrong = this.blackoutTriedWrong.has(id);
        const isRight = this.blackoutRestored && s.validSolutions.includes(id);
        return `
                  <button class="swap-option ${isWrong ? "tried-wrong" : ""} ${isRight ? "tried-right" : ""}"
                          data-swap="${id}" ${this.blackoutRestored || isWrong ? "disabled" : ""}>
                    <img src="${c.spritePath}" alt="${c.name}" />
                    <span class="s-name">${c.name}</span>
                    <span class="s-dur">${c.durationLabel}</span>
                  </button>
                `;
      }).join("")}
          </div>

          ${this.blackoutRestored ? `<div style="display:flex;justify-content:flex-end;">
                   <button class="btn btn-emerald" data-action="finish-blackout">
                     Grid Restored! +${s.rewardBp} BP \u2192
                   </button>
                 </div>` : ""}
        </div>
      </div>
    `;
      this.modalHostEl.querySelectorAll("[data-swap]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.swap;
          this.actions.onTryBlackoutSwap(id);
        });
      });
      this.modalHostEl.querySelector('[data-action="finish-blackout"]')?.addEventListener("click", () => {
        this.activeBlackout = null;
        this.actions.onFinishBlackout();
      });
    }
    showGameOverModal(state) {
      this.tutorialEl.style.display = "none";
      this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card title-card">
          <div class="title-badge">Shift Summary</div>
          <h2 class="modal-title" style="font-size:30px;">GRID SHIFT COMPLETE</h2>
          <p class="title-sub">
            Great work balancing short-duration EV packs and long-duration grid storage!
          </p>
          <div class="hud-stats" style="justify-content:center;">
            <div class="stat-chip"><span class="label">Score</span><span class="value">${state.score}</span></div>
            <div class="stat-chip bp"><span class="label">Best</span><span class="value">${state.highScore}</span></div>
            <div class="stat-chip"><span class="label">Sorted</span><span class="value">${state.sortedCount}</span></div>
            <div class="stat-chip"><span class="label">Repairs</span><span class="value">${state.blackoutsFixed}</span></div>
          </div>
          <div class="plain-box" style="text-align:left;">
            <strong>Key Takeaway:</strong> Lightweight Lithium-Ion powers EVs &amp; phones, abundant Sodium-Ion powers budget city transit, Pumped Hydro shifts daily solar, and 100-hour Iron-Air &amp; Thermal Sand carry whole cities through winter wind lulls!
          </div>
          <div style="display:flex;justify-content:center;margin-top:4px;">
            <button class="btn btn-primary" data-action="restart" style="padding:12px 26px;font-size:15px;">
              Play Again
            </button>
          </div>
        </div>
      </div>
    `;
      this.modalHostEl.querySelector('[data-action="restart"]')?.addEventListener("click", () => {
        this.actions.onRestartGame();
      });
    }
    clearModal() {
      this.modalHostEl.innerHTML = "";
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestShift: 1,
    tutorialCompleted: false
  };
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var GridChemistryApp = class {
    audio = new GridAudio();
    scene = new GridSorterScene();
    hud;
    game;
    saveData = { ...DEFAULT_SAVE };
    state = {
      screen: "title",
      phase: "title",
      score: 0,
      highScore: 0,
      blueprintPoints: 0,
      lives: 4,
      maxLives: 4,
      shiftLevel: 1,
      streak: 0,
      sortedCount: 0,
      blackoutsFixed: 0,
      activeGateIndex: 0,
      unlockedChemistries: ["lithium", "sodium"],
      windCalmCountdown: 5,
      player: {
        activeGate: 0,
        unlockedCount: 2
      }
    };
    leadingPod = null;
    tutorialStep = null;
    activeBlackout = null;
    completedBlackouts = /* @__PURE__ */ new Set();
    sceneReady = false;
    prevGamepadButtons = [];
    prevGamepadAxis = 0;
    gamepadRafId = 0;
    async boot() {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => void 0);
      }
      const loaded = await loadState("grid_chem_save", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
        bestShift: Number.isFinite(loaded?.bestShift) ? loaded.bestShift : 1
      };
      this.state.highScore = this.saveData.highScore;
      void this.audio.preload();
      const uiLayer = document.getElementById("ui-layer");
      this.hud = new HudController(uiLayer, {
        onStartGame: () => this.startNewShift(),
        onSkipTutorial: () => this.finishTutorial(),
        onTutorialNext: () => this.advanceTutorialFromButton(),
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.hud.setMuted(muted);
          this.hud.renderHud(this.state, this.leadingPod);
        },
        onOpenLab: () => this.openLab(),
        onOpenGlossary: () => this.openGlossary(),
        onCloseModal: () => this.closeOverlayModal(),
        onUnlockChemistry: (chemId) => this.unlockChemistry(chemId),
        onTryBlackoutSwap: (chemId) => this.handleBlackoutSwap(chemId),
        onFinishBlackout: () => this.finishBlackout(),
        onRestartGame: () => this.startNewShift()
      });
      this.hud.setMuted(this.audio.isMuted());
      this.scene.setCallbacks({
        onGateSelected: (idx) => this.selectGate(idx),
        onLockedBinClicked: (chemId) => this.handleLockedBinClick(chemId),
        onLeadingPodChanged: (pod) => {
          this.leadingPod = pod;
          this.hud.renderHud(this.state, this.leadingPod);
        },
        onPodSorted: (mission, chosen, correct, overflowed) => this.handlePodSorted(mission, chosen, correct, overflowed),
        onPodDivertStart: () => this.audio.playConveyorTick(),
        onSceneReady: () => {
          this.sceneReady = true;
          this.syncScene();
          this.hud.showTitleOverlay(this.state.highScore);
        }
      });
      const rootEl = document.getElementById("game-root");
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: rootEl,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#0b1220",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        callbacks: {
          postBoot: (game) => {
            enableTileSpriteHardwareRepeat(game);
            game.canvas?.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        },
        scene: [this.scene]
      });
      this.bindKeyboardControls();
      this.startGamepadPolling();
      this.registerWindowGameHandle();
      registerAutoSave(
        () => ({
          grid_chem_save: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.state.highScore),
            bestShift: Math.max(this.saveData.bestShift, this.state.shiftLevel)
          }
        }),
        { intervalMs: 15e3 }
      );
    }
    registerWindowGameHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSim(dt);
          }
        },
        pause: () => this.scene.setPaused(true),
        resume: () => this.scene.setPaused(false),
        selectGate: (idx) => this.selectGate(idx),
        triggerBlackoutNow: () => this.triggerBlackout()
      };
    }
    bindKeyboardControls() {
      window.addEventListener("keydown", (ev) => {
        if (this.state.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.startNewShift();
          return;
        }
        if (this.state.screen !== "playing") return;
        if (ev.key === "Escape") {
          if (this.state.phase === "lab" || this.state.phase === "glossary" || this.state.phase === "explainer") {
            this.closeOverlayModal();
          }
          return;
        }
        if (this.state.phase !== "conveyor" && this.state.phase !== "tutorial") return;
        if (ev.key >= "1" && ev.key <= "5") {
          const idx = parseInt(ev.key, 10) - 1;
          this.selectGate(idx);
        } else if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
          this.stepGate(-1);
        } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
          this.stepGate(1);
        } else if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          this.scene.boostLeadingPod();
        }
      });
    }
    startGamepadPolling() {
      const poll = () => {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads?.[0];
        if (pad) {
          const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
          const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
          if (this.state.screen === "title" && (justPressed(0) || justPressed(9))) {
            this.startNewShift();
          } else if (this.state.screen === "playing" && (this.state.phase === "conveyor" || this.state.phase === "tutorial")) {
            const axisX = pad.axes[0] ?? 0;
            if (justPressed(14) || axisX < -0.6 && this.prevGamepadAxis >= -0.6) {
              this.stepGate(-1);
            } else if (justPressed(15) || axisX > 0.6 && this.prevGamepadAxis <= 0.6) {
              this.stepGate(1);
            }
            if (justPressed(0)) {
              this.scene.boostLeadingPod();
            }
            this.prevGamepadAxis = axisX;
          }
          this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
        }
        this.gamepadRafId = window.requestAnimationFrame(poll);
      };
      this.gamepadRafId = window.requestAnimationFrame(poll);
      window.addEventListener("beforeunload", () => {
        window.cancelAnimationFrame(this.gamepadRafId);
      });
    }
    startNewShift() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.state.screen = "playing";
      this.state.score = 0;
      this.state.blueprintPoints = 0;
      this.state.lives = this.state.maxLives;
      this.state.shiftLevel = 1;
      this.state.streak = 0;
      this.state.sortedCount = 0;
      this.state.blackoutsFixed = 0;
      this.state.unlockedChemistries = ["lithium", "sodium"];
      this.state.activeGateIndex = 1;
      this.state.windCalmCountdown = 4;
      this.syncPlayerMirror();
      this.completedBlackouts.clear();
      this.activeBlackout = null;
      this.hud.clearModal();
      this.scene.clearAllPods();
      this.state.phase = "tutorial";
      this.tutorialStep = 1;
      this.syncScene();
      this.scene.spawnSpecificMission(MISSIONS[0], 0.08);
      this.scene.stepSim(0);
      this.hud.renderHud(this.state, this.leadingPod);
      this.hud.renderTutorial(this.tutorialStep);
    }
    advanceTutorialFromButton() {
      this.audio.playClick();
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.syncScene();
        this.hud.renderTutorial(this.tutorialStep);
      } else if (this.tutorialStep === 2) {
        this.selectGate(0);
      }
    }
    finishTutorial() {
      this.audio.playClick();
      this.tutorialStep = null;
      this.saveData.tutorialCompleted = true;
      this.state.phase = "conveyor";
      this.hud.renderTutorial(null);
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
    }
    stepGate(delta) {
      const unlockedIndices = this.state.unlockedChemistries.map(
        (id) => CHEMISTRY_BY_ID[id].slotIndex
      );
      unlockedIndices.sort((a, b) => a - b);
      const pos = unlockedIndices.indexOf(this.state.activeGateIndex);
      const nextPos = (pos + delta + unlockedIndices.length) % Math.max(1, unlockedIndices.length);
      this.selectGate(unlockedIndices[nextPos] ?? 0);
    }
    selectGate(index) {
      if (index < 0 || index >= CHEMISTRIES.length) return;
      const chem = CHEMISTRIES[index];
      if (!this.state.unlockedChemistries.includes(chem.id)) {
        this.handleLockedBinClick(chem.id);
        return;
      }
      this.audio.unlockAndStartBgm();
      if (this.state.activeGateIndex !== index) {
        this.state.activeGateIndex = index;
        this.syncPlayerMirror();
        this.audio.playGateSwitch(index);
      }
      if (this.state.phase === "tutorial" && this.tutorialStep === 2 && index === 0) {
        this.tutorialStep = 3;
        this.hud.renderTutorial(this.tutorialStep);
      }
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
    }
    handleLockedBinClick(chemId) {
      const chem = CHEMISTRY_BY_ID[chemId];
      if (this.state.blueprintPoints >= chem.unlockCostBp) {
        this.unlockChemistry(chemId);
      } else {
        this.audio.playClick();
        this.hud.showToast(
          `${chem.name} needs ${chem.unlockCostBp} Blueprint Points (you have ${this.state.blueprintPoints} BP).`,
          false
        );
      }
    }
    unlockChemistry(chemId) {
      const chem = CHEMISTRY_BY_ID[chemId];
      if (this.state.unlockedChemistries.includes(chemId)) return;
      if (this.state.blueprintPoints < chem.unlockCostBp) return;
      this.state.blueprintPoints -= chem.unlockCostBp;
      this.state.unlockedChemistries = [...this.state.unlockedChemistries, chemId];
      this.state.shiftLevel = Math.max(this.state.shiftLevel, this.state.unlockedChemistries.length - 1);
      this.state.activeGateIndex = chem.slotIndex;
      this.syncPlayerMirror();
      this.audio.playUnlock();
      this.state.phase = "explainer";
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
      this.hud.showChemistryExplainer(chem, "NEW STORAGE CHEMISTRY UNLOCKED");
    }
    openLab() {
      if (this.state.screen !== "playing" || this.state.phase === "blackout") return;
      this.audio.playClick();
      this.state.phase = "lab";
      this.syncScene();
      this.hud.showLabModal(this.state);
    }
    openGlossary() {
      if (this.state.screen !== "playing" || this.state.phase === "blackout") return;
      this.audio.playClick();
      this.state.phase = "glossary";
      this.syncScene();
      this.hud.showGlossaryModal();
    }
    closeOverlayModal() {
      this.audio.playClick();
      this.hud.clearModal();
      this.state.phase = this.tutorialStep !== null ? "tutorial" : "conveyor";
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
    }
    handlePodSorted(mission, _chosenChem, correct, overflowed) {
      if (correct) {
        this.state.streak += 1;
        this.state.sortedCount += 1;
        const streakBonus = Math.min(this.state.streak - 1, 5) * 15;
        this.state.score += 100 + streakBonus;
        this.state.blueprintPoints += 25 + (this.state.streak >= 3 ? 5 : 0);
        this.audio.playCorrectSort(this.state.streak);
        this.hud.showToast(`\u2713 ${mission.whyMatch}`, true);
        if (this.state.score > this.state.highScore) {
          this.state.highScore = this.state.score;
          this.saveData.highScore = this.state.highScore;
          void saveState("grid_chem_save", this.saveData);
        }
        if (this.state.phase === "tutorial") {
          this.tutorialStep = null;
          this.saveData.tutorialCompleted = true;
          this.state.phase = "conveyor";
          this.hud.renderTutorial(null);
        } else {
          if (this.state.unlockedChemistries.length >= 3) {
            this.state.windCalmCountdown -= 1;
            if (this.state.windCalmCountdown <= 0) {
              this.triggerBlackout();
            }
          }
        }
      } else {
        this.state.streak = 0;
        this.audio.playWrongSort();
        const hint = overflowed ? `Missed pod! ${mission.wrongHint}` : `\u2717 ${mission.wrongHint}`;
        this.hud.showToast(hint, false);
        if (this.state.phase === "tutorial") {
          this.scene.spawnSpecificMission(MISSIONS[0], 0.08);
        } else {
          this.state.lives -= 1;
          if (this.state.lives <= 0) {
            this.triggerGameOver();
            return;
          }
        }
      }
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
    }
    triggerBlackout() {
      const candidates = BLACKOUT_SCENARIOS.filter(
        (s) => this.state.unlockedChemistries.includes(s.minUnlockRequired)
      );
      if (candidates.length === 0) {
        this.state.windCalmCountdown = 4;
        return;
      }
      const unseen = candidates.filter((s) => !this.completedBlackouts.has(s.id));
      const pool = unseen.length > 0 ? unseen : candidates;
      const scenario = pool[pool.length - 1];
      this.activeBlackout = scenario;
      this.state.phase = "blackout";
      this.state.windCalmCountdown = 5;
      this.audio.playBlackoutAlarm();
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
      this.hud.startBlackoutModal(scenario, this.state.unlockedChemistries);
    }
    handleBlackoutSwap(chemId) {
      const s = this.activeBlackout;
      if (!s) return;
      const isSuccess = s.validSolutions.includes(chemId);
      if (isSuccess) {
        this.audio.playPowerRestored();
        this.completedBlackouts.add(s.id);
        this.state.blackoutsFixed += 1;
        this.state.score += s.rewardScore;
        this.state.blueprintPoints += s.rewardBp;
        this.state.lives = Math.min(this.state.maxLives, this.state.lives + 1);
        if (this.state.score > this.state.highScore) {
          this.state.highScore = this.state.score;
          this.saveData.highScore = this.state.highScore;
          void saveState("grid_chem_save", this.saveData);
        }
        this.hud.updateBlackoutAttempt(
          chemId,
          true,
          s.successFeedback,
          this.state.unlockedChemistries
        );
        this.hud.renderHud(this.state, this.leadingPod);
      } else {
        this.audio.playWrongSort();
        const msg = s.wrongFeedback[chemId] ?? `${CHEMISTRY_BY_ID[chemId].name} could not sustain the grid for this event. Try a longer-duration chemistry!`;
        this.hud.updateBlackoutAttempt(chemId, false, msg, this.state.unlockedChemistries);
      }
    }
    finishBlackout() {
      this.audio.playClick();
      this.activeBlackout = null;
      this.hud.clearModal();
      this.state.phase = "conveyor";
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
      this.hud.showToast("\u26A1 City grid restored! Steady green power is back online.", true);
    }
    triggerGameOver() {
      this.state.screen = "gameover";
      this.state.phase = "gameover";
      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
        this.saveData.highScore = this.state.highScore;
      }
      void saveState("grid_chem_save", this.saveData);
      this.syncScene();
      this.hud.renderHud(this.state, this.leadingPod);
      this.hud.showGameOverModal(this.state);
    }
    syncPlayerMirror() {
      this.state.player = {
        activeGate: this.state.activeGateIndex,
        unlockedCount: this.state.unlockedChemistries.length
      };
    }
    syncScene() {
      if (!this.sceneReady) return;
      this.scene.syncExternalState({
        phase: this.state.phase,
        activeGateIndex: this.state.activeGateIndex,
        unlocked: this.state.unlockedChemistries,
        blueprintPoints: this.state.blueprintPoints,
        shiftLevel: this.state.shiftLevel,
        tutorialFreezeBelt: this.state.phase === "tutorial" && this.tutorialStep !== 3
      });
    }
  };
  var app = new GridChemistryApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXRoakFHcy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvY2hlbWlzdHJpZXMudHMiLCAiLi4vc3JjL3NjZW5lcy9HcmlkU29ydGVyU2NlbmUudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdyaWRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQkxBQ0tPVVRfU0NFTkFSSU9TLFxuICBDSEVNSVNUUklFUyxcbiAgQ0hFTUlTVFJZX0JZX0lELFxuICBNSVNTSU9OUyxcbn0gZnJvbSAnLi9kYXRhL2NoZW1pc3RyaWVzJztcbmltcG9ydCB7IEdyaWRTb3J0ZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dyaWRTb3J0ZXJTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlUG9kSW5mbyxcbiAgQmxhY2tvdXRTY2VuYXJpbyxcbiAgQ2hlbWlzdHJ5SWQsXG4gIEdhbWVQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1pc3Npb25EZWYsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U2hpZnQ6IDEsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jbGFzcyBHcmlkQ2hlbWlzdHJ5QXBwIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBHcmlkQXVkaW8oKTtcbiAgcHJpdmF0ZSBzY2VuZSA9IG5ldyBHcmlkU29ydGVyU2NlbmUoKTtcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIGdhbWUhOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBwaGFzZTogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgYmx1ZXByaW50UG9pbnRzOiAwLFxuICAgIGxpdmVzOiA0LFxuICAgIG1heExpdmVzOiA0LFxuICAgIHNoaWZ0TGV2ZWw6IDEsXG4gICAgc3RyZWFrOiAwLFxuICAgIHNvcnRlZENvdW50OiAwLFxuICAgIGJsYWNrb3V0c0ZpeGVkOiAwLFxuICAgIGFjdGl2ZUdhdGVJbmRleDogMCxcbiAgICB1bmxvY2tlZENoZW1pc3RyaWVzOiBbJ2xpdGhpdW0nLCAnc29kaXVtJ10sXG4gICAgd2luZENhbG1Db3VudGRvd246IDUsXG4gICAgcGxheWVyOiB7XG4gICAgICBhY3RpdmVHYXRlOiAwLFxuICAgICAgdW5sb2NrZWRDb3VudDogMixcbiAgICB9LFxuICB9O1xuXG4gIHByaXZhdGUgbGVhZGluZ1BvZDogQWN0aXZlUG9kSW5mbyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlQmxhY2tvdXQ6IEJsYWNrb3V0U2NlbmFyaW8gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRCbGFja291dHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEF4aXMgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRSYWZJZCA9IDA7XG5cbiAgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGZvciBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgfVxuXG4gICAgLy8gTG9hZCBwZXJzaXN0ZW50IGhpZ2ggc2NvcmUgJiB0dXRvcmlhbCBmbGFnXG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignZ3JpZF9jaGVtX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi5sb2FkZWQsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmhpZ2hTY29yZSkgPyBsb2FkZWQuaGlnaFNjb3JlIDogMCxcbiAgICAgIGJlc3RTaGlmdDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uYmVzdFNoaWZ0KSA/IGxvYWRlZC5iZXN0U2hpZnQgOiAxLFxuICAgIH07XG4gICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZTtcblxuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG5cbiAgICBjb25zdCB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIodWlMYXllciwge1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdTaGlmdCgpLFxuICAgICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHRoaXMuZmluaXNoVHV0b3JpYWwoKSxcbiAgICAgIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB0aGlzLmFkdmFuY2VUdXRvcmlhbEZyb21CdXR0b24oKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gICAgICAgIHRoaXMuaHVkLnJlbmRlckh1ZCh0aGlzLnN0YXRlLCB0aGlzLmxlYWRpbmdQb2QpO1xuICAgICAgfSxcbiAgICAgIG9uT3BlbkxhYjogKCkgPT4gdGhpcy5vcGVuTGFiKCksXG4gICAgICBvbk9wZW5HbG9zc2FyeTogKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnkoKSxcbiAgICAgIG9uQ2xvc2VNb2RhbDogKCkgPT4gdGhpcy5jbG9zZU92ZXJsYXlNb2RhbCgpLFxuICAgICAgb25VbmxvY2tDaGVtaXN0cnk6IChjaGVtSWQpID0+IHRoaXMudW5sb2NrQ2hlbWlzdHJ5KGNoZW1JZCksXG4gICAgICBvblRyeUJsYWNrb3V0U3dhcDogKGNoZW1JZCkgPT4gdGhpcy5oYW5kbGVCbGFja291dFN3YXAoY2hlbUlkKSxcbiAgICAgIG9uRmluaXNoQmxhY2tvdXQ6ICgpID0+IHRoaXMuZmluaXNoQmxhY2tvdXQoKSxcbiAgICAgIG9uUmVzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdTaGlmdCgpLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnNldE11dGVkKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIHRoaXMuc2NlbmUuc2V0Q2FsbGJhY2tzKHtcbiAgICAgIG9uR2F0ZVNlbGVjdGVkOiAoaWR4KSA9PiB0aGlzLnNlbGVjdEdhdGUoaWR4KSxcbiAgICAgIG9uTG9ja2VkQmluQ2xpY2tlZDogKGNoZW1JZCkgPT4gdGhpcy5oYW5kbGVMb2NrZWRCaW5DbGljayhjaGVtSWQpLFxuICAgICAgb25MZWFkaW5nUG9kQ2hhbmdlZDogKHBvZCkgPT4ge1xuICAgICAgICB0aGlzLmxlYWRpbmdQb2QgPSBwb2Q7XG4gICAgICAgIHRoaXMuaHVkLnJlbmRlckh1ZCh0aGlzLnN0YXRlLCB0aGlzLmxlYWRpbmdQb2QpO1xuICAgICAgfSxcbiAgICAgIG9uUG9kU29ydGVkOiAobWlzc2lvbiwgY2hvc2VuLCBjb3JyZWN0LCBvdmVyZmxvd2VkKSA9PlxuICAgICAgICB0aGlzLmhhbmRsZVBvZFNvcnRlZChtaXNzaW9uLCBjaG9zZW4sIGNvcnJlY3QsIG92ZXJmbG93ZWQpLFxuICAgICAgb25Qb2REaXZlcnRTdGFydDogKCkgPT4gdGhpcy5hdWRpby5wbGF5Q29udmV5b3JUaWNrKCksXG4gICAgICBvblNjZW5lUmVhZHk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RpdGxlT3ZlcmxheSh0aGlzLnN0YXRlLmhpZ2hTY29yZSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgY29uc3Qgcm9vdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtcm9vdCcpITtcbiAgICB0aGlzLmdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IHJvb3RFbCxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTIyMCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBjYWxsYmFja3M6IHtcbiAgICAgICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICAgIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmRDb250cm9scygpO1xuICAgIHRoaXMuc3RhcnRHYW1lcGFkUG9sbGluZygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgZ3JpZF9jaGVtX3NhdmU6IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmVEYXRhLFxuICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc3RhdGUuaGlnaFNjb3JlKSxcbiAgICAgICAgICBiZXN0U2hpZnQ6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNoaWZ0LCB0aGlzLnN0YXRlLnNoaWZ0TGV2ZWwpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDE1MDAwIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGVwU2ltKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpLFxuICAgICAgc2VsZWN0R2F0ZTogKGlkeDogbnVtYmVyKSA9PiB0aGlzLnNlbGVjdEdhdGUoaWR4KSxcbiAgICAgIHRyaWdnZXJCbGFja291dE5vdzogKCkgPT4gdGhpcy50cmlnZ2VyQmxhY2tvdXQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmRDb250cm9scygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlID09PSAnbGFiJyB8fCB0aGlzLnN0YXRlLnBoYXNlID09PSAnZ2xvc3NhcnknIHx8IHRoaXMuc3RhdGUucGhhc2UgPT09ICdleHBsYWluZXInKSB7XG4gICAgICAgICAgdGhpcy5jbG9zZU92ZXJsYXlNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09ICdjb252ZXlvcicgJiYgdGhpcy5zdGF0ZS5waGFzZSAhPT0gJ3R1dG9yaWFsJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZXYua2V5ID49ICcxJyAmJiBldi5rZXkgPD0gJzUnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KGV2LmtleSwgMTApIC0gMTtcbiAgICAgICAgdGhpcy5zZWxlY3RHYXRlKGlkeCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYua2V5ID09PSAnYScgfHwgZXYua2V5ID09PSAnQScpIHtcbiAgICAgICAgdGhpcy5zdGVwR2F0ZSgtMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGV2LmtleSA9PT0gJ2QnIHx8IGV2LmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIHRoaXMuc3RlcEdhdGUoMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJyAnIHx8IGV2LmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLmJvb3N0TGVhZGluZ1BvZCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWVwYWRQb2xsaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvbGwgPSAoKSA9PiB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICAgICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWQoaWR4KSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICAgICAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ2NvbnZleW9yJyB8fCB0aGlzLnN0YXRlLnBoYXNlID09PSAndHV0b3JpYWwnKVxuICAgICAgICApIHtcbiAgICAgICAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgICAgaWYgKGp1c3RQcmVzc2VkKDE0KSB8fCAoYXhpc1ggPCAtMC42ICYmIHRoaXMucHJldkdhbWVwYWRBeGlzID49IC0wLjYpKSB7XG4gICAgICAgICAgICB0aGlzLnN0ZXBHYXRlKC0xKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDE1KSB8fCAoYXhpc1ggPiAwLjYgJiYgdGhpcy5wcmV2R2FtZXBhZEF4aXMgPD0gMC42KSkge1xuICAgICAgICAgICAgdGhpcy5zdGVwR2F0ZSgxKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgICAgICB0aGlzLnNjZW5lLmJvb3N0TGVhZGluZ1BvZCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnByZXZHYW1lcGFkQXhpcyA9IGF4aXNYO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5nYW1lcGFkUmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGwpO1xuICAgIH07XG4gICAgdGhpcy5nYW1lcGFkUmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGwpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5nYW1lcGFkUmFmSWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE5ld1NoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuXG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IDA7XG4gICAgdGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHMgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSB0aGlzLnN0YXRlLm1heExpdmVzO1xuICAgIHRoaXMuc3RhdGUuc2hpZnRMZXZlbCA9IDE7XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhdGUuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMuc3RhdGUuYmxhY2tvdXRzRml4ZWQgPSAwO1xuICAgIHRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcyA9IFsnbGl0aGl1bScsICdzb2RpdW0nXTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUdhdGVJbmRleCA9IDE7IC8vIFN0YXJ0IG9uIFNvZGl1bSBzbyB0dXRvcmlhbCBTdGVwIDIgYXNrcyBwbGF5ZXIgdG8gc3dpdGNoIHRvIExpdGhpdW0gKDEpXG4gICAgdGhpcy5zdGF0ZS53aW5kQ2FsbUNvdW50ZG93biA9IDQ7XG4gICAgdGhpcy5zeW5jUGxheWVyTWlycm9yKCk7XG5cbiAgICB0aGlzLmNvbXBsZXRlZEJsYWNrb3V0cy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aXZlQmxhY2tvdXQgPSBudWxsO1xuICAgIHRoaXMuaHVkLmNsZWFyTW9kYWwoKTtcbiAgICB0aGlzLnNjZW5lLmNsZWFyQWxsUG9kcygpO1xuXG4gICAgLy8gU3RhcnQgaW50ZXJhY3RpdmUgc3RlcC1ieS1zdGVwIHR1dG9yaWFsIG9uIGV2ZXJ5IGZyZXNoIHJ1biAoc2tpcHBhYmxlIHdpdGggMSBjbGljaylcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ3R1dG9yaWFsJztcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLnNwYXduU3BlY2lmaWNNaXNzaW9uKE1JU1NJT05TWzBdLCAwLjA4KTsgLy8gTG9uZy1SYW5nZSBFViBTZWRhblxuICAgIHRoaXMuc2NlbmUuc3RlcFNpbSgwKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJIdWQodGhpcy5zdGF0ZSwgdGhpcy5sZWFkaW5nUG9kKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbEZyb21CdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMuc3luY1NjZW5lKCk7XG4gICAgICB0aGlzLmh1ZC5yZW5kZXJUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5zZWxlY3RHYXRlKDApOyAvLyBTZWxlY3QgTGl0aGl1bS1Jb24gKDEpXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gbnVsbDtcbiAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2NvbnZleW9yJztcbiAgICB0aGlzLmh1ZC5yZW5kZXJUdXRvcmlhbChudWxsKTtcbiAgICB0aGlzLnN5bmNTY2VuZSgpO1xuICAgIHRoaXMuaHVkLnJlbmRlckh1ZCh0aGlzLnN0YXRlLCB0aGlzLmxlYWRpbmdQb2QpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwR2F0ZShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWRJbmRpY2VzID0gdGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLm1hcChcbiAgICAgIChpZCkgPT4gQ0hFTUlTVFJZX0JZX0lEW2lkXS5zbG90SW5kZXgsXG4gICAgKTtcbiAgICB1bmxvY2tlZEluZGljZXMuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIGNvbnN0IHBvcyA9IHVubG9ja2VkSW5kaWNlcy5pbmRleE9mKHRoaXMuc3RhdGUuYWN0aXZlR2F0ZUluZGV4KTtcbiAgICBjb25zdCBuZXh0UG9zID1cbiAgICAgIChwb3MgKyBkZWx0YSArIHVubG9ja2VkSW5kaWNlcy5sZW5ndGgpICUgTWF0aC5tYXgoMSwgdW5sb2NrZWRJbmRpY2VzLmxlbmd0aCk7XG4gICAgdGhpcy5zZWxlY3RHYXRlKHVubG9ja2VkSW5kaWNlc1tuZXh0UG9zXSA/PyAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0R2F0ZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBDSEVNSVNUUklFUy5sZW5ndGgpIHJldHVybjtcbiAgICBjb25zdCBjaGVtID0gQ0hFTUlTVFJJRVNbaW5kZXhdO1xuICAgIGlmICghdGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLmluY2x1ZGVzKGNoZW0uaWQpKSB7XG4gICAgICB0aGlzLmhhbmRsZUxvY2tlZEJpbkNsaWNrKGNoZW0uaWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVHYXRlSW5kZXggIT09IGluZGV4KSB7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUdhdGVJbmRleCA9IGluZGV4O1xuICAgICAgdGhpcy5zeW5jUGxheWVyTWlycm9yKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHYXRlU3dpdGNoKGluZGV4KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3R1dG9yaWFsJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiBpbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdGhpcy5odWQucmVuZGVyVHV0b3JpYWwodGhpcy50dXRvcmlhbFN0ZXApO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1NjZW5lKCk7XG4gICAgdGhpcy5odWQucmVuZGVySHVkKHRoaXMuc3RhdGUsIHRoaXMubGVhZGluZ1BvZCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxvY2tlZEJpbkNsaWNrKGNoZW1JZDogQ2hlbWlzdHJ5SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjaGVtID0gQ0hFTUlTVFJZX0JZX0lEW2NoZW1JZF07XG4gICAgaWYgKHRoaXMuc3RhdGUuYmx1ZXByaW50UG9pbnRzID49IGNoZW0udW5sb2NrQ29zdEJwKSB7XG4gICAgICB0aGlzLnVubG9ja0NoZW1pc3RyeShjaGVtSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgJHtjaGVtLm5hbWV9IG5lZWRzICR7Y2hlbS51bmxvY2tDb3N0QnB9IEJsdWVwcmludCBQb2ludHMgKHlvdSBoYXZlICR7dGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHN9IEJQKS5gLFxuICAgICAgICBmYWxzZSxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tDaGVtaXN0cnkoY2hlbUlkOiBDaGVtaXN0cnlJZCk6IHZvaWQge1xuICAgIGNvbnN0IGNoZW0gPSBDSEVNSVNUUllfQllfSURbY2hlbUlkXTtcbiAgICBpZiAodGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLmluY2x1ZGVzKGNoZW1JZCkpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHMgPCBjaGVtLnVubG9ja0Nvc3RCcCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHMgLT0gY2hlbS51bmxvY2tDb3N0QnA7XG4gICAgdGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzID0gWy4uLnRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcywgY2hlbUlkXTtcbiAgICB0aGlzLnN0YXRlLnNoaWZ0TGV2ZWwgPSBNYXRoLm1heCh0aGlzLnN0YXRlLnNoaWZ0TGV2ZWwsIHRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUdhdGVJbmRleCA9IGNoZW0uc2xvdEluZGV4O1xuICAgIHRoaXMuc3luY1BsYXllck1pcnJvcigpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5VW5sb2NrKCk7XG5cbiAgICAvLyBBdXRvbWF0aWNhbGx5IHRyaWdnZXIgdGhlIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9uIHBvcC11cCFcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2V4cGxhaW5lcic7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJIdWQodGhpcy5zdGF0ZSwgdGhpcy5sZWFkaW5nUG9kKTtcbiAgICB0aGlzLmh1ZC5zaG93Q2hlbWlzdHJ5RXhwbGFpbmVyKGNoZW0sICdORVcgU1RPUkFHRSBDSEVNSVNUUlkgVU5MT0NLRUQnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkxhYigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnBoYXNlID09PSAnYmxhY2tvdXQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2xhYic7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLmh1ZC5zaG93TGFiTW9kYWwodGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnBoYXNlID09PSAnYmxhY2tvdXQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2dsb3NzYXJ5JztcbiAgICB0aGlzLnN5bmNTY2VuZSgpO1xuICAgIHRoaXMuaHVkLnNob3dHbG9zc2FyeU1vZGFsKCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlT3ZlcmxheU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5odWQuY2xlYXJNb2RhbCgpO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSB0aGlzLnR1dG9yaWFsU3RlcCAhPT0gbnVsbCA/ICd0dXRvcmlhbCcgOiAnY29udmV5b3InO1xuICAgIHRoaXMuc3luY1NjZW5lKCk7XG4gICAgdGhpcy5odWQucmVuZGVySHVkKHRoaXMuc3RhdGUsIHRoaXMubGVhZGluZ1BvZCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvZFNvcnRlZChcbiAgICBtaXNzaW9uOiBNaXNzaW9uRGVmLFxuICAgIF9jaG9zZW5DaGVtOiBDaGVtaXN0cnlJZCxcbiAgICBjb3JyZWN0OiBib29sZWFuLFxuICAgIG92ZXJmbG93ZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zb3J0ZWRDb3VudCArPSAxO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0YXRlLnN0cmVhayAtIDEsIDUpICogMTU7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDEwMCArIHN0cmVha0JvbnVzO1xuICAgICAgdGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHMgKz0gMjUgKyAodGhpcy5zdGF0ZS5zdHJlYWsgPj0gMyA/IDUgOiAwKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNvcnJlY3RTb3J0KHRoaXMuc3RhdGUuc3RyZWFrKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgXHUyNzEzICR7bWlzc2lvbi53aHlNYXRjaH1gLCB0cnVlKTtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NvcmUgPiB0aGlzLnN0YXRlLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zdGF0ZS5oaWdoU2NvcmU7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdncmlkX2NoZW1fc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICAgICAgfVxuXG4gICAgICAvLyBGaW5pc2ggdHV0b3JpYWwgY2xlYW5seSBhZnRlciB0aGUgZmlyc3Qgc29ydGVkIHBvZFxuICAgICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBudWxsO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdjb252ZXlvcic7XG4gICAgICAgIHRoaXMuaHVkLnJlbmRlclR1dG9yaWFsKG51bGwpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ291bnQgZG93biB0byBuZXh0IHJvbGxpbmcgd2luZCBsdWxsIGJsYWNrb3V0IG9uY2UgZ3JpZC1zY2FsZSBzdG9yYWdlIGlzIHVubG9ja2VkXG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnVubG9ja2VkQ2hlbWlzdHJpZXMubGVuZ3RoID49IDMpIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLndpbmRDYWxtQ291bnRkb3duIC09IDE7XG4gICAgICAgICAgaWYgKHRoaXMuc3RhdGUud2luZENhbG1Db3VudGRvd24gPD0gMCkge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQmxhY2tvdXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5V3JvbmdTb3J0KCk7XG4gICAgICBjb25zdCBoaW50ID0gb3ZlcmZsb3dlZFxuICAgICAgICA/IGBNaXNzZWQgcG9kISAke21pc3Npb24ud3JvbmdIaW50fWBcbiAgICAgICAgOiBgXHUyNzE3ICR7bWlzc2lvbi53cm9uZ0hpbnR9YDtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChoaW50LCBmYWxzZSk7XG5cbiAgICAgIC8vIEdlbnRsZSBkdXJpbmcgdHV0b3JpYWw6IHJlLXNwYXduIHR1dG9yaWFsIHBvZCBpbnN0ZWFkIG9mIGxvc2luZyBsaWZlXG4gICAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgICB0aGlzLnNjZW5lLnNwYXduU3BlY2lmaWNNaXNzaW9uKE1JU1NJT05TWzBdLCAwLjA4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUubGl2ZXMgLT0gMTtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJIdWQodGhpcy5zdGF0ZSwgdGhpcy5sZWFkaW5nUG9kKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckJsYWNrb3V0KCk6IHZvaWQge1xuICAgIC8vIFBpY2sgYW4gYXBwcm9wcmlhdGUgYmxhY2tvdXQgc2NlbmFyaW8gYmFzZWQgb24gdW5sb2NrZWQgZ3JpZCBjaGVtaXN0cmllc1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSBCTEFDS09VVF9TQ0VOQVJJT1MuZmlsdGVyKChzKSA9PlxuICAgICAgdGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLmluY2x1ZGVzKHMubWluVW5sb2NrUmVxdWlyZWQpLFxuICAgICk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLndpbmRDYWxtQ291bnRkb3duID0gNDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB1bnNlZW4gPSBjYW5kaWRhdGVzLmZpbHRlcigocykgPT4gIXRoaXMuY29tcGxldGVkQmxhY2tvdXRzLmhhcyhzLmlkKSk7XG4gICAgY29uc3QgcG9vbCA9IHVuc2Vlbi5sZW5ndGggPiAwID8gdW5zZWVuIDogY2FuZGlkYXRlcztcbiAgICBjb25zdCBzY2VuYXJpbyA9IHBvb2xbcG9vbC5sZW5ndGggLSAxXTtcblxuICAgIHRoaXMuYWN0aXZlQmxhY2tvdXQgPSBzY2VuYXJpbztcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2JsYWNrb3V0JztcbiAgICB0aGlzLnN0YXRlLndpbmRDYWxtQ291bnRkb3duID0gNTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCbGFja291dEFsYXJtKCk7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJIdWQodGhpcy5zdGF0ZSwgdGhpcy5sZWFkaW5nUG9kKTtcbiAgICB0aGlzLmh1ZC5zdGFydEJsYWNrb3V0TW9kYWwoc2NlbmFyaW8sIHRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJsYWNrb3V0U3dhcChjaGVtSWQ6IENoZW1pc3RyeUlkKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuYWN0aXZlQmxhY2tvdXQ7XG4gICAgaWYgKCFzKSByZXR1cm47XG5cbiAgICBjb25zdCBpc1N1Y2Nlc3MgPSBzLnZhbGlkU29sdXRpb25zLmluY2x1ZGVzKGNoZW1JZCk7XG4gICAgaWYgKGlzU3VjY2Vzcykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG93ZXJSZXN0b3JlZCgpO1xuICAgICAgdGhpcy5jb21wbGV0ZWRCbGFja291dHMuYWRkKHMuaWQpO1xuICAgICAgdGhpcy5zdGF0ZS5ibGFja291dHNGaXhlZCArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBzLnJld2FyZFNjb3JlO1xuICAgICAgdGhpcy5zdGF0ZS5ibHVlcHJpbnRQb2ludHMgKz0gcy5yZXdhcmRCcDtcbiAgICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNYXRoLm1pbih0aGlzLnN0YXRlLm1heExpdmVzLCB0aGlzLnN0YXRlLmxpdmVzICsgMSk7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjb3JlID4gdGhpcy5zdGF0ZS5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSB0aGlzLnN0YXRlLnNjb3JlO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IHRoaXMuc3RhdGUuaGlnaFNjb3JlO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnZ3JpZF9jaGVtX3NhdmUnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5odWQudXBkYXRlQmxhY2tvdXRBdHRlbXB0KFxuICAgICAgICBjaGVtSWQsXG4gICAgICAgIHRydWUsXG4gICAgICAgIHMuc3VjY2Vzc0ZlZWRiYWNrLFxuICAgICAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ2hlbWlzdHJpZXMsXG4gICAgICApO1xuICAgICAgdGhpcy5odWQucmVuZGVySHVkKHRoaXMuc3RhdGUsIHRoaXMubGVhZGluZ1BvZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVdyb25nU29ydCgpO1xuICAgICAgY29uc3QgbXNnID1cbiAgICAgICAgcy53cm9uZ0ZlZWRiYWNrW2NoZW1JZF0gPz9cbiAgICAgICAgYCR7Q0hFTUlTVFJZX0JZX0lEW2NoZW1JZF0ubmFtZX0gY291bGQgbm90IHN1c3RhaW4gdGhlIGdyaWQgZm9yIHRoaXMgZXZlbnQuIFRyeSBhIGxvbmdlci1kdXJhdGlvbiBjaGVtaXN0cnkhYDtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUJsYWNrb3V0QXR0ZW1wdChjaGVtSWQsIGZhbHNlLCBtc2csIHRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hCbGFja291dCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuYWN0aXZlQmxhY2tvdXQgPSBudWxsO1xuICAgIHRoaXMuaHVkLmNsZWFyTW9kYWwoKTtcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ2NvbnZleW9yJztcbiAgICB0aGlzLnN5bmNTY2VuZSgpO1xuICAgIHRoaXMuaHVkLnJlbmRlckh1ZCh0aGlzLnN0YXRlLCB0aGlzLmxlYWRpbmdQb2QpO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnXHUyNkExIENpdHkgZ3JpZCByZXN0b3JlZCEgU3RlYWR5IGdyZWVuIHBvd2VyIGlzIGJhY2sgb25saW5lLicsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInIGFzIEdhbWVTY3JlZW47XG4gICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdnYW1lb3ZlcicgYXMgR2FtZVBoYXNlO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjb3JlID4gdGhpcy5zdGF0ZS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc3RhdGUuaGlnaFNjb3JlID0gdGhpcy5zdGF0ZS5zY29yZTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zdGF0ZS5oaWdoU2NvcmU7XG4gICAgfVxuICAgIHZvaWQgc2F2ZVN0YXRlKCdncmlkX2NoZW1fc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuc3luY1NjZW5lKCk7XG4gICAgdGhpcy5odWQucmVuZGVySHVkKHRoaXMuc3RhdGUsIHRoaXMubGVhZGluZ1BvZCk7XG4gICAgdGhpcy5odWQuc2hvd0dhbWVPdmVyTW9kYWwodGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQbGF5ZXJNaXJyb3IoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICBhY3RpdmVHYXRlOiB0aGlzLnN0YXRlLmFjdGl2ZUdhdGVJbmRleCxcbiAgICAgIHVubG9ja2VkQ291bnQ6IHRoaXMuc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcy5sZW5ndGgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NjZW5lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZVJlYWR5KSByZXR1cm47XG4gICAgdGhpcy5zY2VuZS5zeW5jRXh0ZXJuYWxTdGF0ZSh7XG4gICAgICBwaGFzZTogdGhpcy5zdGF0ZS5waGFzZSxcbiAgICAgIGFjdGl2ZUdhdGVJbmRleDogdGhpcy5zdGF0ZS5hY3RpdmVHYXRlSW5kZXgsXG4gICAgICB1bmxvY2tlZDogdGhpcy5zdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLFxuICAgICAgYmx1ZXByaW50UG9pbnRzOiB0aGlzLnN0YXRlLmJsdWVwcmludFBvaW50cyxcbiAgICAgIHNoaWZ0TGV2ZWw6IHRoaXMuc3RhdGUuc2hpZnRMZXZlbCxcbiAgICAgIHR1dG9yaWFsRnJlZXplQmVsdDogdGhpcy5zdGF0ZS5waGFzZSA9PT0gJ3R1dG9yaWFsJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCAhPT0gMyxcbiAgICB9KTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgR3JpZENoZW1pc3RyeUFwcCgpO1xudm9pZCBhcHAuYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdyaWRBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZ3JpZF9jaGVtaXN0cnlfc29ydGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ncmlkLm1wMycsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2NTAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSB3aXRoU3ludGgoZm46IChjdHg6IEF1ZGlvQ29udGV4dCwgZGVzdDogR2Fpbk5vZGUsIG5vdzogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgZm4oY3R4LCBkZXN0LCBjdHguY3VycmVudFRpbWUpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHRyYW5zaWVudCBXZWJBdWRpbyBlcnJvcnMgYmVmb3JlIGdlc3R1cmUgdW5sb2NrXG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFN5bnRoKChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5R2F0ZVN3aXRjaChnYXRlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2l0aFN5bnRoKChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3QgYmFzZUZyZXEgPSAzMjAgKyBnYXRlSW5kZXggKiA1ODtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMzgsIG5vdyArIDAuMDY1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMDg1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlDb252ZXlvclRpY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU3ludGgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTUsIG5vdyArIDAuMDMpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDUsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMzUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMDQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUNvcnJlY3RTb3J0KHN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU3ludGgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBzZW1pdG9uZUJvb3N0ID0gTWF0aC5taW4oc3RyZWFrLCA2KTtcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5wb3coMiwgc2VtaXRvbmVCb29zdCAvIDEyKTtcbiAgICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSAqIHJhdGlvLCA2NTkuMjUgKiByYXRpbywgNzgzLjk5ICogcmF0aW9dO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgdCArIDAuMDE1KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4yNCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlXcm9uZ1NvcnQoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU3ludGgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBbMjQwLCAxNzVdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wOTU7XG4gICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAwLjg1LCB0ICsgMC4xMik7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE0KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4xNSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVbmxvY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU3ludGgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBub3RlcyA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA3O1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAyKTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM0KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlCbGFja291dEFsYXJtKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFN5bnRoKChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4yODtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMxMCwgdCk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNjUsIHQgKyAwLjIyKTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAzKTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4yNik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwbGF5UG93ZXJSZXN0b3JlZCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTeW50aCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IGNob3JkID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNTIzLjI1LCA2NTkuMjVdO1xuICAgICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1O1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMC45MiwgdCk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxLCB0ICsgMC4yNSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4xNCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC43Mik7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuNzUpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBCbGFja291dFNjZW5hcmlvLFxuICBDaGVtaXN0cnlEZWYsXG4gIENoZW1pc3RyeUlkLFxuICBHbG9zc2FyeUVudHJ5LFxuICBNaXNzaW9uRGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDSEVNSVNUUklFUzogQ2hlbWlzdHJ5RGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2xpdGhpdW0nLFxuICAgIHNsb3RJbmRleDogMCxcbiAgICBrZXlOdW1iZXI6IDEsXG4gICAgbmFtZTogJ0xpdGhpdW0tSW9uJyxcbiAgICBzaG9ydE5hbWU6ICdMaS1Jb24nLFxuICAgIHNwcml0ZUtleTogJ2Jpbl9saXRoaXVtJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmluX2xpdGhpdW0ucG5nJyxcbiAgICBhY2NlbnRIZXg6ICcjMzhiZGY4JyxcbiAgICBhY2NlbnROdW06IDB4MzhiZGY4LFxuICAgIGR1cmF0aW9uTGFiZWw6ICcxXHUyMDEzNCBocnMnLFxuICAgIHRyYWl0UGlsbDogJ1VsdHJhLUxpZ2h0JyxcbiAgICB1bmxvY2tDb3N0QnA6IDAsXG4gICAgZW5lcmd5RGVuc2l0eTogOTUsXG4gICAgY3ljbGVDb3N0VmFsdWU6IDQ1LFxuICAgIG1hdGVyaWFsQWJ1bmRhbmNlOiA0MCxcbiAgICBkdXJhdGlvblNjb3JlOiAyMixcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnUGFja3MgbG90cyBvZiBlbmVyZ3kgaW50byBhIHRpbnksIGxpZ2h0d2VpZ2h0IHBhY2thZ2VcdTIwMTRwZXJmZWN0IGZvciB2ZWhpY2xlcyBhbmQgZ2FkZ2V0cyB0aGF0IGhhdmUgdG8gY2FycnkgdGhlaXIgb3duIGJhdHRlcnkuJyxcbiAgICByZWFsV29ybGRVc2U6ICdMb25nLXJhbmdlIGVsZWN0cmljIGNhcnMgKEVWcyksIHNtYXJ0cGhvbmVzLCBsYXB0b3BzLCBhbmQgZGVsaXZlcnkgZHJvbmVzLicsXG4gICAga2V5VGVybTogJ0VuZXJneSBEZW5zaXR5JyxcbiAgICBrZXlUZXJtRGVmOlxuICAgICAgJ0hvdyBtdWNoIGVuZXJneSBmaXRzIGluc2lkZSBhIGJhdHRlcnkgZm9yIGl0cyB3ZWlnaHQgYW5kIHNpemVcdTIwMTRsaWtlIHBhY2tpbmcgbW9yZSBzbmFja3MgaW50byBhIHNtYWxsZXIgYmFja3BhY2suJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29kaXVtJyxcbiAgICBzbG90SW5kZXg6IDEsXG4gICAga2V5TnVtYmVyOiAyLFxuICAgIG5hbWU6ICdTb2RpdW0tSW9uJyxcbiAgICBzaG9ydE5hbWU6ICdOYS1Jb24nLFxuICAgIHNwcml0ZUtleTogJ2Jpbl9zb2RpdW0nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9iaW5fc29kaXVtLnBuZycsXG4gICAgYWNjZW50SGV4OiAnIzE0YjhhNicsXG4gICAgYWNjZW50TnVtOiAweDE0YjhhNixcbiAgICBkdXJhdGlvbkxhYmVsOiAnMlx1MjAxMzYgaHJzJyxcbiAgICB0cmFpdFBpbGw6ICdMb3cgQ29zdCcsXG4gICAgdW5sb2NrQ29zdEJwOiAwLFxuICAgIGVuZXJneURlbnNpdHk6IDY4LFxuICAgIGN5Y2xlQ29zdFZhbHVlOiA4MixcbiAgICBtYXRlcmlhbEFidW5kYW5jZTogOTUsXG4gICAgZHVyYXRpb25TY29yZTogMzQsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ01hZGUgZnJvbSBhYnVuZGFudCBzYWx0IGluc3RlYWQgb2Ygc2NhcmNlIG1ldGFscyEgU2xpZ2h0bHkgaGVhdmllciB0aGFuIExpdGhpdW0tSW9uLCBidXQgbXVjaCBjaGVhcGVyIGFuZCBzYWZlciBpbiBjb2xkIHdlYXRoZXIuJyxcbiAgICByZWFsV29ybGRVc2U6ICdBZmZvcmRhYmxlIGNpdHkgRVZzLCBuZWlnaGJvcmhvb2QgZS1idXNlcywgYW5kIHNob3J0IHVyYmFuIGRlbGl2ZXJ5IHZhbnMuJyxcbiAgICBrZXlUZXJtOiAnTWF0ZXJpYWwgQWJ1bmRhbmNlJyxcbiAgICBrZXlUZXJtRGVmOlxuICAgICAgJ0hvdyBlYXN5IGl0IGlzIHRvIGZpbmQgYSBiYXR0ZXJ5XHUyMDE5cyByYXcgaW5ncmVkaWVudHMgb24gRWFydGguIFNvZGl1bSBjb21lcyBmcm9tIG9yZGluYXJ5IHNhbHQsIHNvIGl0IGlzIGV2ZXJ5d2hlcmUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaHlkcm8nLFxuICAgIHNsb3RJbmRleDogMixcbiAgICBrZXlOdW1iZXI6IDMsXG4gICAgbmFtZTogJ1B1bXBlZCBIeWRybycsXG4gICAgc2hvcnROYW1lOiAnSHlkcm8nLFxuICAgIHNwcml0ZUtleTogJ2Jpbl9oeWRybycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Jpbl9oeWRyby5wbmcnLFxuICAgIGFjY2VudEhleDogJyM2MGE1ZmEnLFxuICAgIGFjY2VudE51bTogMHg2MGE1ZmEsXG4gICAgZHVyYXRpb25MYWJlbDogJzhcdTIwMTMxMiBocnMnLFxuICAgIHRyYWl0UGlsbDogJ0RhaWx5IEdyaWQnLFxuICAgIHVubG9ja0Nvc3RCcDogNTAsXG4gICAgZW5lcmd5RGVuc2l0eTogMTUsXG4gICAgY3ljbGVDb3N0VmFsdWU6IDg4LFxuICAgIG1hdGVyaWFsQWJ1bmRhbmNlOiA5MCxcbiAgICBkdXJhdGlvblNjb3JlOiA2MCxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnUHVtcHMgd2F0ZXIgdXAgYSBoaWxsIGludG8gYSBodWdlIHJlc2Vydm9pciB3aGVuIHNvbGFyIHBvd2VyIGlzIHBsZW50aWZ1bCwgdGhlbiBsZXRzIGl0IGZsb3cgYmFjayB0aHJvdWdoIHR1cmJpbmVzIGFsbCBuaWdodC4nLFxuICAgIHJlYWxXb3JsZFVzZTogJ092ZXJuaWdodCBjaXR5IHBvd2VyIHNoaWZ0aW5nXHUyMDE0c3RvcmluZyBtaWRkYXkgc3Vuc2hpbmUgZm9yIGV2ZW5pbmcgcGVhayBob3Vycy4nLFxuICAgIGtleVRlcm06ICdEYWlseSBTaGlmdGluZycsXG4gICAga2V5VGVybURlZjpcbiAgICAgICdTYXZpbmcgZXh0cmEgY2xlYW4gZW5lcmd5IGZyb20gc3VubnkgYWZ0ZXJub29ucyBzbyBmYW1pbGllcyBjYW4gdHVybiBvbiBsaWdodHMgYW5kIGNvb2sgZGlubmVyIGFmdGVyIHN1bnNldC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpcm9uYWlyJyxcbiAgICBzbG90SW5kZXg6IDMsXG4gICAga2V5TnVtYmVyOiA0LFxuICAgIG5hbWU6ICdJcm9uLUFpciBSdXN0JyxcbiAgICBzaG9ydE5hbWU6ICdJcm9uLUFpcicsXG4gICAgc3ByaXRlS2V5OiAnYmluX2lyb25haXInLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9iaW5faXJvbmFpci5wbmcnLFxuICAgIGFjY2VudEhleDogJyNmOTczMTYnLFxuICAgIGFjY2VudE51bTogMHhmOTczMTYsXG4gICAgZHVyYXRpb25MYWJlbDogJzEwMCBocnMnLFxuICAgIHRyYWl0UGlsbDogJzQtRGF5IEx1bGwnLFxuICAgIHVubG9ja0Nvc3RCcDogMTAwLFxuICAgIGVuZXJneURlbnNpdHk6IDIwLFxuICAgIGN5Y2xlQ29zdFZhbHVlOiA5NixcbiAgICBtYXRlcmlhbEFidW5kYW5jZTogOTgsXG4gICAgZHVyYXRpb25TY29yZTogODgsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ1VzZXMgdWx0cmEtY2hlYXAgaXJvbiBwZWxsZXRzIHRoYXQgXCJydXN0XCIgaW4gYWlyIHRvIHJlbGVhc2UgZWxlY3RyaWNpdHkgYW5kIFwidW4tcnVzdFwiIHdoZW4gcmVjaGFyZ2luZ1x1MjAxNHBvd2VyaW5nIGNpdGllcyBmb3IgNCBzdHJhaWdodCBkYXlzIScsXG4gICAgcmVhbFdvcmxkVXNlOiAnTXVsdGktZGF5IGdyaWQgYmFja3VwIHdoZW4gd2luZCB0dXJiaW5lcyBzbG93IGRvd24gYW5kIGNsb3VkcyBibG9jayBzb2xhciBwYW5lbHMuJyxcbiAgICBrZXlUZXJtOiAnTXVsdGktRGF5IFdpbmQgTHVsbCcsXG4gICAga2V5VGVybURlZjpcbiAgICAgICdBIG11bHRpLWRheSBzdHJldGNoIG9mIGNhbG0sIGNsb3VkeSB3ZWF0aGVyIHdoZW4gd2luZCBhbmQgc29sYXIgcHJvZHVjZSBsZXNzIHBvd2VyIGFuZCBjaXRpZXMgcmVseSBvbiBsb25nLWR1cmF0aW9uIGJhY2t1cC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYW5kJyxcbiAgICBzbG90SW5kZXg6IDQsXG4gICAga2V5TnVtYmVyOiA1LFxuICAgIG5hbWU6ICdUaGVybWFsIFNhbmQnLFxuICAgIHNob3J0TmFtZTogJ1NhbmQgU2lsbycsXG4gICAgc3ByaXRlS2V5OiAnYmluX3NhbmQnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9iaW5fc2FuZC5wbmcnLFxuICAgIGFjY2VudEhleDogJyNmNTllMGInLFxuICAgIGFjY2VudE51bTogMHhmNTllMGIsXG4gICAgZHVyYXRpb25MYWJlbDogJzcrIGRheXMnLFxuICAgIHRyYWl0UGlsbDogJ1dpbnRlciBIZWF0JyxcbiAgICB1bmxvY2tDb3N0QnA6IDE1MCxcbiAgICBlbmVyZ3lEZW5zaXR5OiAxOCxcbiAgICBjeWNsZUNvc3RWYWx1ZTogOTUsXG4gICAgbWF0ZXJpYWxBYnVuZGFuY2U6IDEwMCxcbiAgICBkdXJhdGlvblNjb3JlOiAxMDAsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ0hlYXRzIG9yZGluYXJ5IHNhbmQgdG8gNTAwXHUwMEIwQyBpbnNpZGUgYW4gaW5zdWxhdGVkIHNpbG8gdXNpbmcgc3VycGx1cyBjbGVhbiBwb3dlciwga2VlcGluZyB3aG9sZSB0b3ducyB3YXJtIGZvciBhIHdlZWsgb3IgbW9yZS4nLFxuICAgIHJlYWxXb3JsZFVzZTogJ1dlZWstbG9uZyB3aW50ZXIgZGlzdHJpY3QgaGVhdGluZywgZ3JlZW4gZmFjdG9yaWVzLCBhbmQgY29sZC1zbmFwIGNpdHkgaGVhdCBiYWNrdXAuJyxcbiAgICBrZXlUZXJtOiAnVGhlcm1hbCBTdG9yYWdlJyxcbiAgICBrZXlUZXJtRGVmOlxuICAgICAgJ1NhdmluZyBlbmVyZ3kgYXMgc3RvcmVkIGhlYXQgaW5zaWRlIHNhbmQgb3IgYnJpY2tzIGluc3RlYWQgb2YgZWxlY3RyaWNpdHlcdTIwMTRzdXBlciBjaGVhcCBmb3IgaGVhdGluZyBob21lcyBhbmQgYnVpbGRpbmdzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ0hFTUlTVFJZX0JZX0lEOiBSZWNvcmQ8Q2hlbWlzdHJ5SWQsIENoZW1pc3RyeURlZj4gPSB7XG4gIGxpdGhpdW06IENIRU1JU1RSSUVTWzBdLFxuICBzb2RpdW06IENIRU1JU1RSSUVTWzFdLFxuICBoeWRybzogQ0hFTUlTVFJJRVNbMl0sXG4gIGlyb25haXI6IENIRU1JU1RSSUVTWzNdLFxuICBzYW5kOiBDSEVNSVNUUklFU1s0XSxcbn07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkRlZltdID0gW1xuICAvLyBMaXRoaXVtLUlvblxuICB7XG4gICAgaWQ6ICdldl9oaWdod2F5JyxcbiAgICB0aXRsZTogJ0xvbmctUmFuZ2UgRVYgU2VkYW4nLFxuICAgIHNob3J0VGFnOiAnRVYgU2VkYW4gXHUwMEI3IDNoJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdsaXRoaXVtJyxcbiAgICBkZXNjcmlwdGlvbjogJ05lZWRzIG1heGltdW0gZW5lcmd5IGluIGEgbGlnaHR3ZWlnaHQgcGFjayBmb3IgYSAzMjAtbWlsZSBoaWdod2F5IHRyaXAuJyxcbiAgICBkdXJhdGlvbkRpc3BsYXk6ICcyXHUyMDEzNCBocnMnLFxuICAgIGVuZXJneURlbnNpdHlOZWVkOiA5NixcbiAgICBjeWNsZUNvc3ROZWVkOiA0NSxcbiAgICBhYnVuZGFuY2VOZWVkOiA0MCxcbiAgICBkdXJhdGlvbk5lZWQ6IDIyLFxuICAgIHdoeU1hdGNoOiAnTGl0aGl1bS1Jb24gaGFzIHRoZSBoaWdoZXN0IGVuZXJneSBkZW5zaXR5LCBrZWVwaW5nIGhpZ2h3YXkgRVZzIGxpZ2h0IGFuZCBuaW1ibGUhJyxcbiAgICB3cm9uZ0hpbnQ6ICdIaWdod2F5IEVWcyBuZWVkIHVsdHJhLWxpZ2h0LCBoaWdoIGVuZXJneSBkZW5zaXR5IHBhY2tzXHUyMDE0dHJ5IExpdGhpdW0tSW9uICgxKSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaG9uZV9kcm9uZScsXG4gICAgdGl0bGU6ICdTbWFydHBob25lcyAmIERlbGl2ZXJ5IERyb25lcycsXG4gICAgc2hvcnRUYWc6ICdEcm9uZXMgXHUwMEI3IDJoJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdsaXRoaXVtJyxcbiAgICBkZXNjcmlwdGlvbjogJ1BvY2tldCBkZXZpY2VzIGFuZCBmbHlpbmcgZHJvbmVzIG11c3Qgc3RheSBmZWF0aGVyLWxpZ2h0IHdpdGggY29tcGFjdCBjZWxscy4nLFxuICAgIGR1cmF0aW9uRGlzcGxheTogJzFcdTIwMTMzIGhycycsXG4gICAgZW5lcmd5RGVuc2l0eU5lZWQ6IDk4LFxuICAgIGN5Y2xlQ29zdE5lZWQ6IDQwLFxuICAgIGFidW5kYW5jZU5lZWQ6IDM1LFxuICAgIGR1cmF0aW9uTmVlZDogMTgsXG4gICAgd2h5TWF0Y2g6ICdDb21wYWN0IExpdGhpdW0tSW9uIGNlbGxzIGZpdCBpbiBwb2NrZXRzIGFuZCBrZWVwIGRyb25lcyBsaWdodCBlbm91Z2ggdG8gZmx5IScsXG4gICAgd3JvbmdIaW50OiAnRmx5aW5nIGRyb25lcyBhbmQgcGhvbmVzIG5lZWQgdGlueSwgbGlnaHR3ZWlnaHQgcG93ZXJcdTIwMTRyb3V0ZSB0byBMaXRoaXVtLUlvbiAoMSkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWxlY3RyaWNfZmVycnknLFxuICAgIHRpdGxlOiAnRmFzdCBDb21tdXRlciBFLUJpa2UgRmxlZXQnLFxuICAgIHNob3J0VGFnOiAnRS1CaWtlcyBcdTAwQjcgMmgnLFxuICAgIHRhcmdldENoZW1pc3RyeTogJ2xpdGhpdW0nLFxuICAgIGRlc2NyaXB0aW9uOiAnU3dhcHBhYmxlIGJpa2UgcGFja3MgbXVzdCBiZSBsaWdodCBlbm91Z2ggZm9yIHJpZGVycyB0byBjYXJyeSB1cHN0YWlycy4nLFxuICAgIGR1cmF0aW9uRGlzcGxheTogJzFcdTIwMTMzIGhycycsXG4gICAgZW5lcmd5RGVuc2l0eU5lZWQ6IDkwLFxuICAgIGN5Y2xlQ29zdE5lZWQ6IDUwLFxuICAgIGFidW5kYW5jZU5lZWQ6IDQ1LFxuICAgIGR1cmF0aW9uTmVlZDogMjAsXG4gICAgd2h5TWF0Y2g6ICdMaXRoaXVtLUlvbiBrZWVwcyBwb3J0YWJsZSBlLWJpa2UgcGFja3MgbGlnaHQgZW5vdWdoIHRvIGxpZnQgd2l0aCBvbmUgaGFuZCEnLFxuICAgIHdyb25nSGludDogJ1BvcnRhYmxlIHJpZGVyLWNhcnJpZWQgcGFja3MgbmVlZCBoaWdoIGVuZXJneSBkZW5zaXR5XHUyMDE0dXNlIExpdGhpdW0tSW9uICgxKSEnLFxuICB9LFxuXG4gIC8vIFNvZGl1bS1Jb25cbiAge1xuICAgIGlkOiAnY2l0eV9jYXInLFxuICAgIHRpdGxlOiAnQnVkZ2V0IENpdHkgQ29tbXV0ZXIgQ2FyJyxcbiAgICBzaG9ydFRhZzogJ0NpdHkgQ2FyIFx1MDBCNyA0aCcsXG4gICAgdGFyZ2V0Q2hlbWlzdHJ5OiAnc29kaXVtJyxcbiAgICBkZXNjcmlwdGlvbjogJ1Nob3J0IGRhaWx5IGNpdHkgaG9wcyB3aGVyZSBsb3cgcHJpY2UgYW5kIGFidW5kYW50IHNhbHQgbWF0ZXJpYWxzIGJlYXQgdG9wIHJhbmdlLicsXG4gICAgZHVyYXRpb25EaXNwbGF5OiAnM1x1MjAxMzUgaHJzJyxcbiAgICBlbmVyZ3lEZW5zaXR5TmVlZDogNjUsXG4gICAgY3ljbGVDb3N0TmVlZDogODUsXG4gICAgYWJ1bmRhbmNlTmVlZDogOTUsXG4gICAgZHVyYXRpb25OZWVkOiAzMixcbiAgICB3aHlNYXRjaDogJ1NvZGl1bS1Jb24gY3V0cyBjYXIgY29zdHMgdXNpbmcgYWJ1bmRhbnQgc2FsdFx1MjAxNGlkZWFsIGZvciBhZmZvcmRhYmxlIGNpdHkgZHJpdmluZyEnLFxuICAgIHdyb25nSGludDogJ0J1ZGdldCBjaXR5IGNhcnMgcHJpb3JpdGl6ZSBsb3cgY29zdCAmIGFidW5kYW50IG1hdGVyaWFsc1x1MjAxNHRyeSBTb2RpdW0tSW9uICgyKSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1cmJhbl9lYnVzJyxcbiAgICB0aXRsZTogJ0NvbGQtV2VhdGhlciBTY2hvb2wgRS1CdXMnLFxuICAgIHNob3J0VGFnOiAnQ2l0eSBCdXMgXHUwMEI3IDVoJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdzb2RpdW0nLFxuICAgIGRlc2NyaXB0aW9uOiAnTmVpZ2hib3Job29kIGJ1cyByb3V0ZSBuZWVkaW5nIGFmZm9yZGFibGUsIGNvbGQtc2FmZSBiYXR0ZXJpZXMgY2hhcmdlZCBldmVyeSBuaWdodC4nLFxuICAgIGR1cmF0aW9uRGlzcGxheTogJzRcdTIwMTM2IGhycycsXG4gICAgZW5lcmd5RGVuc2l0eU5lZWQ6IDYyLFxuICAgIGN5Y2xlQ29zdE5lZWQ6IDg0LFxuICAgIGFidW5kYW5jZU5lZWQ6IDkyLFxuICAgIGR1cmF0aW9uTmVlZDogMzgsXG4gICAgd2h5TWF0Y2g6ICdTb2RpdW0tSW9uIHdvcmtzIGdyZWF0IGluIGZyZWV6aW5nIG1vcm5pbmdzIGFuZCBzYXZlcyBjaXRpZXMgbW9uZXkgb24gYnVzIGZsZWV0cyEnLFxuICAgIHdyb25nSGludDogJ0FmZm9yZGFibGUgc2hvcnQtcm91dGUgdXJiYW4gdHJhbnNpdCBmaXRzIFNvZGl1bS1Jb24gKDIpIGJlc3QhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWljcm9fdmFuJyxcbiAgICB0aXRsZTogJ05laWdoYm9yaG9vZCBQYXJjZWwgVmFuJyxcbiAgICBzaG9ydFRhZzogJ1BhcmNlbCBWYW4gXHUwMEI3IDRoJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdzb2RpdW0nLFxuICAgIGRlc2NyaXB0aW9uOiAnTG93LXNwZWVkIGxvY2FsIGRlbGl2ZXJ5IHZhbiBwcmlvcml0aXppbmcgbG93IGJhdHRlcnkgY29zdCBhbmQgYWJ1bmRhbnQgbWF0ZXJpYWxzLicsXG4gICAgZHVyYXRpb25EaXNwbGF5OiAnM1x1MjAxMzUgaHJzJyxcbiAgICBlbmVyZ3lEZW5zaXR5TmVlZDogNjYsXG4gICAgY3ljbGVDb3N0TmVlZDogODYsXG4gICAgYWJ1bmRhbmNlTmVlZDogOTQsXG4gICAgZHVyYXRpb25OZWVkOiAzNSxcbiAgICB3aHlNYXRjaDogJ1NvZGl1bS1Jb24gZGVsaXZlcnMgcmVsaWFibGUgbG9jYWwgcmFuZ2Ugd2l0aG91dCBleHBlbnNpdmUgc2NhcmNlIG1ldGFscyEnLFxuICAgIHdyb25nSGludDogJ0xvdy1jb3N0IGxvY2FsIGRlbGl2ZXJ5IHZhbnMgbWF0Y2ggU29kaXVtLUlvbiAoMikhJyxcbiAgfSxcblxuICAvLyBQdW1wZWQgSHlkcm9cbiAge1xuICAgIGlkOiAnc29sYXJfZXZlbmluZycsXG4gICAgdGl0bGU6ICdPdmVybmlnaHQgU29sYXIgUGVhayBTaGlmdCcsXG4gICAgc2hvcnRUYWc6ICdOaWdodCBHcmlkIFx1MDBCNyAxMGgnLFxuICAgIHRhcmdldENoZW1pc3RyeTogJ2h5ZHJvJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0b3JlIGh1Z2UgbWlkZGF5IHNvbGFyIHN1cnBsdXNlcyB0byBwb3dlciBhbiBlbnRpcmUgdmFsbGV5IHRocm91Z2ggdGhlIG5pZ2h0LicsXG4gICAgZHVyYXRpb25EaXNwbGF5OiAnOFx1MjAxMzEyIGhycycsXG4gICAgZW5lcmd5RGVuc2l0eU5lZWQ6IDE4LFxuICAgIGN5Y2xlQ29zdE5lZWQ6IDg4LFxuICAgIGFidW5kYW5jZU5lZWQ6IDkwLFxuICAgIGR1cmF0aW9uTmVlZDogNjAsXG4gICAgd2h5TWF0Y2g6ICdQdW1wZWQgSHlkcm8gbW92ZXMgaHVnZSBhbW91bnRzIG9mIHdhdGVyIHRvIHN1cHBseSBzdGVhZHkgb3Zlcm5pZ2h0IGdyaWQgcG93ZXIhJyxcbiAgICB3cm9uZ0hpbnQ6ICdNYXNzaXZlIDhcdTIwMTMxMiBob3VyIG92ZXJuaWdodCBncmlkIHNoaWZ0aW5nIGlzIFB1bXBlZCBIeWRybyAoMykgdGVycml0b3J5IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZhbGxleV9yZXNlcnZvaXInLFxuICAgIHRpdGxlOiAnTW91bnRhaW4gVmFsbGV5IEV2ZW5pbmcgUGVhaycsXG4gICAgc2hvcnRUYWc6ICdQZWFrIERhbSBcdTAwQjcgMTJoJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdoeWRybycsXG4gICAgZGVzY3JpcHRpb246ICdTdGF0aW9uYXJ5IHV0aWxpdHkgc3RvcmFnZSBicmlkZ2luZyBzdW5zZXQgZGlubmVyIHJ1c2ggdW50aWwgbW9ybmluZyBzdW5yaXNlLicsXG4gICAgZHVyYXRpb25EaXNwbGF5OiAnMTBcdTIwMTMxMiBocnMnLFxuICAgIGVuZXJneURlbnNpdHlOZWVkOiAxNSxcbiAgICBjeWNsZUNvc3ROZWVkOiA5MCxcbiAgICBhYnVuZGFuY2VOZWVkOiA4OCxcbiAgICBkdXJhdGlvbk5lZWQ6IDY0LFxuICAgIHdoeU1hdGNoOiAnUHVtcGVkIEh5ZHJvIHR1cmJpbmVzIHNwaW4gdXAgZmFzdCBmb3IgMTBcdTIwMTMxMiBob3VycyBvZiBjbGVhbiBldmVuaW5nIGdyaWQgcG93ZXIhJyxcbiAgICB3cm9uZ0hpbnQ6ICdTdGF0aW9uYXJ5IDEwXHUyMDEzMTIgaG91ciBkYWlseSBncmlkIHBvd2VyIG1hdGNoZXMgUHVtcGVkIEh5ZHJvICgzKSEnLFxuICB9LFxuXG4gIC8vIElyb24tQWlyXG4gIHtcbiAgICBpZDogJ3dpbmRfbHVsbF80ZGF5JyxcbiAgICB0aXRsZTogJzQtRGF5IENhbG0gV2luZCBMdWxsJyxcbiAgICBzaG9ydFRhZzogJzQtRGF5IEx1bGwgXHUwMEI3IDEwMGgnLFxuICAgIHRhcmdldENoZW1pc3RyeTogJ2lyb25haXInLFxuICAgIGRlc2NyaXB0aW9uOiAnS2VlcCBjaXR5IGhvc3BpdGFscyBhbmQgaG9tZXMgcG93ZXJlZCB0aHJvdWdoIDQgc3RyYWlnaHQgZGF5cyBvZiBjYWxtIHdpbmQuJyxcbiAgICBkdXJhdGlvbkRpc3BsYXk6ICcxMDAgaHJzJyxcbiAgICBlbmVyZ3lEZW5zaXR5TmVlZDogMTgsXG4gICAgY3ljbGVDb3N0TmVlZDogOTYsXG4gICAgYWJ1bmRhbmNlTmVlZDogOTgsXG4gICAgZHVyYXRpb25OZWVkOiA5MCxcbiAgICB3aHlNYXRjaDogJ0lyb24tQWlyIHJ1c3QgYmF0dGVyaWVzIGRlbGl2ZXIgMTAwIGhvdXJzIG9mIHVsdHJhLWNoZWFwIG11bHRpLWRheSBncmlkIGVsZWN0cmljaXR5IScsXG4gICAgd3JvbmdIaW50OiAnQSAxMDAtaG91ciBtdWx0aS1kYXkgZWxlY3RyaWMgbHVsbCBuZWVkcyBJcm9uLUFpciBSdXN0ICg0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbG91ZHlfd2Vla19ncmlkJyxcbiAgICB0aXRsZTogJ1N0b3JtLUZyb250IENpdHkgQmFja3VwJyxcbiAgICBzaG9ydFRhZzogJ1N0b3JtIEdyaWQgXHUwMEI3IDk2aCcsXG4gICAgdGFyZ2V0Q2hlbWlzdHJ5OiAnaXJvbmFpcicsXG4gICAgZGVzY3JpcHRpb246ICdSZWdpb25hbCBlbGVjdHJpY2l0eSBiYWNrdXAgdXNpbmcgdWx0cmEtYWJ1bmRhbnQgaXJvbiBkdXJpbmcgYSA0LWRheSBjbG91ZHkgc3BlbGwuJyxcbiAgICBkdXJhdGlvbkRpc3BsYXk6ICc5Nlx1MjAxMzEwMCBocnMnLFxuICAgIGVuZXJneURlbnNpdHlOZWVkOiAyMCxcbiAgICBjeWNsZUNvc3ROZWVkOiA5NSxcbiAgICBhYnVuZGFuY2VOZWVkOiA5OCxcbiAgICBkdXJhdGlvbk5lZWQ6IDg4LFxuICAgIHdoeU1hdGNoOiAnSXJvbi1BaXIgdXNlcyBhYnVuZGFudCBpcm9uIGFuZCBhaXIgdG8gY2FycnkgY2l0aWVzIGFjcm9zcyA0LWRheSB3ZWF0aGVyIGx1bGxzIScsXG4gICAgd3JvbmdIaW50OiAnTXVsdGktZGF5IDk2XHUyMDEzMTAwIGhvdXIgZWxlY3RyaWMgZ3JpZCBiYWNrdXAgbmVlZHMgSXJvbi1BaXIgKDQpIScsXG4gIH0sXG5cbiAgLy8gVGhlcm1hbCBTYW5kXG4gIHtcbiAgICBpZDogJ3dpbnRlcl9kaXN0cmljdCcsXG4gICAgdGl0bGU6ICdXZWVrLUxvbmcgV2ludGVyIFRvd24gSGVhdGluZycsXG4gICAgc2hvcnRUYWc6ICdUb3duIEhlYXQgXHUwMEI3IDdkJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdzYW5kJyxcbiAgICBkZXNjcmlwdGlvbjogJ0tlZXAgYXBhcnRtZW50cyBhbmQgc2Nob29scyB3YXJtIGR1cmluZyBhIGZyZWV6aW5nIDctZGF5IHdpbnRlciB3aW5kIGx1bGwuJyxcbiAgICBkdXJhdGlvbkRpc3BsYXk6ICc3XHUyMDEzMTQgZGF5cycsXG4gICAgZW5lcmd5RGVuc2l0eU5lZWQ6IDE2LFxuICAgIGN5Y2xlQ29zdE5lZWQ6IDk1LFxuICAgIGFidW5kYW5jZU5lZWQ6IDEwMCxcbiAgICBkdXJhdGlvbk5lZWQ6IDEwMCxcbiAgICB3aHlNYXRjaDogJ1RoZXJtYWwgU2FuZCBTaWxvcyBob2xkIDUwMFx1MDBCMEMgaGVhdCBmb3Igd2Vla3MgdG8gd2FybSB3aG9sZSB0b3ducyBjaGVhcGx5IScsXG4gICAgd3JvbmdIaW50OiAnV2Vlay1sb25nIHdpbnRlciBoZWF0aW5nIHVzZXMgVGhlcm1hbCBTYW5kIFNpbG9zICg1KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmR1c3RyaWFsX3N0ZWFtJyxcbiAgICB0aXRsZTogJ0NsZWFuIEZhY3RvcnkgUHJvY2VzcyBIZWF0JyxcbiAgICBzaG9ydFRhZzogJ0hlYXQgU2lsbyBcdTAwQjcgMTBkJyxcbiAgICB0YXJnZXRDaGVtaXN0cnk6ICdzYW5kJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0b3JlIHN1cnBsdXMgd2luZCBwb3dlciBhcyA1MDBcdTAwQjBDIGhvdCBzYW5kIHRvIHJ1biBiYWtlcmllcyBhbmQgZGlzdHJpY3QgcGlwZXMuJyxcbiAgICBkdXJhdGlvbkRpc3BsYXk6ICc3KyBkYXlzJyxcbiAgICBlbmVyZ3lEZW5zaXR5TmVlZDogMTgsXG4gICAgY3ljbGVDb3N0TmVlZDogOTYsXG4gICAgYWJ1bmRhbmNlTmVlZDogMTAwLFxuICAgIGR1cmF0aW9uTmVlZDogOTgsXG4gICAgd2h5TWF0Y2g6ICdTdG9yaW5nIGVuZXJneSBkaXJlY3RseSBhcyBob3Qgc2FuZCBpcyBzdXBlciBjaGVhcCBmb3Igd2Vlay1sb25nIGhlYXRpbmchJyxcbiAgICB3cm9uZ0hpbnQ6ICdIaWdoLWhlYXQgd2Vlay1sb25nIHRoZXJtYWwgc3RvcmFnZSBiZWxvbmdzIGluIFRoZXJtYWwgU2FuZCAoNSkhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBCTEFDS09VVF9TQ0VOQVJJT1M6IEJsYWNrb3V0U2NlbmFyaW9bXSA9IFtcbiAge1xuICAgIGlkOiAnZXZlbmluZ19zdW5zZXRfZHJvcCcsXG4gICAgdGl0bGU6ICdTdW5zZXQgUGVhayBCbGFja291dCcsXG4gICAgd2VhdGhlckV2ZW50OiAnU3VkZGVuIGV2ZW5pbmcgY2xvdWRiYW5rICsgMTAtaG91ciBvdmVybmlnaHQgZGVtYW5kJyxcbiAgICBmYWlsZWRDaGVtaXN0cnk6ICdsaXRoaXVtJyxcbiAgICBmYWlsZWRTdW1tYXJ5OlxuICAgICAgJ1RoZSAzLWhvdXIgTGl0aGl1bS1Jb24gYmFuayByYW4gZW1wdHkgaGFsZndheSB0aHJvdWdoIHRoZSBldmVuaW5nIGRpbm5lciBydXNoIScsXG4gICAgcmVxdWlyZWREdXJhdGlvbkxhYmVsOiAnOFx1MjAxMzEyIGhvdXJzIG9mIHN0ZWFkeSBvdmVybmlnaHQgZ3JpZCBwb3dlcicsXG4gICAgdmFsaWRTb2x1dGlvbnM6IFsnaHlkcm8nLCAnaXJvbmFpciddLFxuICAgIG1pblVubG9ja1JlcXVpcmVkOiAnaHlkcm8nLFxuICAgIHdyb25nRmVlZGJhY2s6IHtcbiAgICAgIGxpdGhpdW06XG4gICAgICAgICdMaXRoaXVtLUlvbiBvbmx5IGxhc3RlZCAzIGhvdXJzXHUyMDE0dG9vIGV4cGVuc2l2ZSBhbmQgc2hvcnQgZm9yIGEgd2hvbGUgY2l0eSBvdmVybmlnaHQhJyxcbiAgICAgIHNvZGl1bTpcbiAgICAgICAgJ1NvZGl1bS1Jb24gc3RyZXRjaGVkIHRvIDUgaG91cnMsIHRoZW4gZGltbWVkIG91dCBiZWZvcmUgc3VucmlzZS4gV2UgbmVlZCAxMCsgaG91cnMhJyxcbiAgICAgIHNhbmQ6XG4gICAgICAgICdUaGVybWFsIFNhbmQgc3RvcmVzIGhlYXQgZm9yIHJhZGlhdG9ycywgbm90IGZhc3QgZXZlbmluZyBlbGVjdHJpY2l0eSBmb3IgVFZzICYgbGlnaHRzLicsXG4gICAgfSxcbiAgICBzdWNjZXNzRmVlZGJhY2s6XG4gICAgICAnUHVtcGVkIEh5ZHJvIHR1cmJpbmVzIHNwdW4gcmlnaHQgdXBcdTIwMTRyZWxlYXNpbmcgc3RvcmVkIHdhdGVyIHBvd2VyIGFsbCBuaWdodCBsb25nIScsXG4gICAgcmV3YXJkQnA6IDQwLFxuICAgIHJld2FyZFNjb3JlOiAyNTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZvdXJfZGF5X3dpbmRfbHVsbCcsXG4gICAgdGl0bGU6ICc0LURheSBSb2xsaW5nIFdpbmQgTHVsbCcsXG4gICAgd2VhdGhlckV2ZW50OiAnOTYgaG91cnMgb2YgY2FsbSBhaXIgJiBvdmVyY2FzdCBza2llcyBhY3Jvc3MgdGhlIHJlZ2lvbicsXG4gICAgZmFpbGVkQ2hlbWlzdHJ5OiAnbGl0aGl1bScsXG4gICAgZmFpbGVkU3VtbWFyeTpcbiAgICAgICc0LWhvdXIgTGl0aGl1bS1Jb24gYmFja3VwIHJhbiBjb21wbGV0ZWx5IGRyeSBvbiBOaWdodCAxIG9mIGEgNC1kYXkgd2luZCBsdWxsIScsXG4gICAgcmVxdWlyZWREdXJhdGlvbkxhYmVsOiAnMTAwIGhvdXJzICg0KyBkYXlzKSBvZiBhZmZvcmRhYmxlIGVsZWN0cmljIGJhY2t1cCcsXG4gICAgdmFsaWRTb2x1dGlvbnM6IFsnaXJvbmFpciddLFxuICAgIG1pblVubG9ja1JlcXVpcmVkOiAnaXJvbmFpcicsXG4gICAgd3JvbmdGZWVkYmFjazoge1xuICAgICAgbGl0aGl1bTpcbiAgICAgICAgJ0xpdGhpdW0tSW9uIHJhbiBvdXQgYWZ0ZXIgNCBob3Vyc1x1MjAxNHdheSB0b28gc2hvcnQgZm9yIGEgNC1kYXkgd2luZCBsdWxsIScsXG4gICAgICBzb2RpdW06XG4gICAgICAgICdTb2RpdW0tSW9uIGxhc3RlZCA2IGhvdXJzXHUyMDE0Z3JlYXQgZm9yIGNpdHkgY2FycywgYnV0IHRoZSBncmlkIHN0aWxsIG5lZWRzIDkwIG1vcmUgaG91cnMhJyxcbiAgICAgIGh5ZHJvOlxuICAgICAgICAnUHVtcGVkIEh5ZHJvIGhlbGQgc3Ryb25nIGZvciAxMiBob3VycywgdGhlbiB0aGUgdXBwZXIgcmVzZXJ2b2lyIGVtcHRpZWQuIFdlIG5lZWQgMTAwIGhvdXJzIScsXG4gICAgICBzYW5kOlxuICAgICAgICAnVGhlcm1hbCBTYW5kIGhlYXRzIGhvbWVzIHdlbGwsIGJ1dCB0aGlzIGhvc3BpdGFsIGdyaWQgbmVlZHMgMTAwIGhvdXJzIG9mIGVsZWN0cmljaXR5IScsXG4gICAgfSxcbiAgICBzdWNjZXNzRmVlZGJhY2s6XG4gICAgICAnSXJvbi1BaXIgcnVzdCBiYXR0ZXJpZXMga2lja2VkIGluIHNtb290aGx5XHUyMDE0ZGVsaXZlcmluZyAxMDAgaG91cnMgb2Ygc3RlYWR5IGdyZWVuIHBvd2VyIScsXG4gICAgcmV3YXJkQnA6IDUwLFxuICAgIHJld2FyZFNjb3JlOiAzNTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbnRlcl9jb2xkX3NuYXAnLFxuICAgIHRpdGxlOiAnNy1EYXkgV2ludGVyIEZyZWV6ZSAmIFdpbmQgTHVsbCcsXG4gICAgd2VhdGhlckV2ZW50OiAnV2Vlay1sb25nIGZyZWV6aW5nIHdpbmQgbHVsbCBzdGFydmluZyB0aGUgdG93biBoZWF0aW5nIGdyaWQnLFxuICAgIGZhaWxlZENoZW1pc3RyeTogJ3NvZGl1bScsXG4gICAgZmFpbGVkU3VtbWFyeTpcbiAgICAgICdTaG9ydC1kdXJhdGlvbiA1LWhvdXIgU29kaXVtLUlvbiBwYWNrcyBmcm96ZSBvdXQgb24gRGF5IDEgb2YgYSA3LWRheSB3aW50ZXIgY29sZCBzbmFwIScsXG4gICAgcmVxdWlyZWREdXJhdGlvbkxhYmVsOiAnNysgZGF5cyBvZiB1bHRyYS1jaGVhcCB3aW50ZXIgZGlzdHJpY3QgaGVhdGluZycsXG4gICAgdmFsaWRTb2x1dGlvbnM6IFsnc2FuZCddLFxuICAgIG1pblVubG9ja1JlcXVpcmVkOiAnc2FuZCcsXG4gICAgd3JvbmdGZWVkYmFjazoge1xuICAgICAgbGl0aGl1bTpcbiAgICAgICAgJ0xpdGhpdW0tSW9uIHJhbiBkcnkgaW4gMyBob3VycyBhbmQgY29zdHMgZmFyIHRvbyBtdWNoIGZvciB3ZWVrLWxvbmcgdG93biBoZWF0aW5nIScsXG4gICAgICBzb2RpdW06XG4gICAgICAgICdTb2RpdW0tSW9uIG9ubHkgbGFzdGVkIDUgaG91cnNcdTIwMTRub3QgbmVhcmx5IGVub3VnaCBmb3IgYSA3LWRheSB3aW50ZXIgZnJlZXplIScsXG4gICAgICBoeWRybzpcbiAgICAgICAgJ1B1bXBlZCBIeWRybyBsYXN0ZWQgMTIgaG91cnMsIGxlYXZpbmcgNiBmcmVlemluZyBkYXlzIHdpdGhvdXQgaGVhdCEnLFxuICAgICAgaXJvbmFpcjpcbiAgICAgICAgJ0lyb24tQWlyIGNvdmVyZWQgNCBkYXlzIG9mIHBvd2VyLCBidXQgYSA3LWRheSB3aW50ZXIgaGVhdGluZyBncmlkIG5lZWRzIGhvdCBUaGVybWFsIFNhbmQhJyxcbiAgICB9LFxuICAgIHN1Y2Nlc3NGZWVkYmFjazpcbiAgICAgICdUaGUgNTAwXHUwMEIwQyBUaGVybWFsIFNhbmQgU2lsbyBvcGVuZWQgaXRzIGhlYXQgZXhjaGFuZ2Vyc1x1MjAxNHdhcm1pbmcgZXZlcnkgaG9tZSBhbGwgd2VlayEnLFxuICAgIHJld2FyZEJwOiA2MCxcbiAgICByZXdhcmRTY29yZTogNDUwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2VuZXJneV9kZW5zaXR5JyxcbiAgICB0ZXJtOiAnRW5lcmd5IERlbnNpdHknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgbXVjaCBlbmVyZ3kgYSBiYXR0ZXJ5IGhvbGRzIGZvciBpdHMgd2VpZ2h0IGFuZCBzaXplLiBIaWdoIGVuZXJneSBkZW5zaXR5ID0gbGlnaHQgYW5kIGNvbXBhY3QgKGxpa2UgTGl0aGl1bS1Jb24gZm9yIGNhcnMgJiBwaG9uZXMpLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnTW92aW5nIHRoaW5ncyAoY2FycywgZHJvbmVzLCBwaG9uZXMpIGNhcmUgbW9zdCBhYm91dCBsaWdodHdlaWdodCBlbmVyZ3kgZGVuc2l0eS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaXNjaGFyZ2VfZHVyYXRpb24nLFxuICAgIHRlcm06ICdEaXNjaGFyZ2UgRHVyYXRpb24nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgbWFueSBob3VycyBhIGZ1bGwgYmF0dGVyeSBjYW4ga2VlcCBkZWxpdmVyaW5nIHBvd2VyIGJlZm9yZSBpdCBydW5zIGVtcHR5XHUyMDE0ZnJvbSAyIGhvdXJzIHVwIHRvIDEwMCsgaG91cnMgb3IgYSB3aG9sZSB3ZWVrLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnQ2l0aWVzIG5lZWQgbG9uZy1kdXJhdGlvbiBzdG9yYWdlIHdoZW4gd2luZCBhbmQgc3VuIHRha2UgYSBtdWx0aS1kYXkgYnJlYWsuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3ljbGVfY29zdCcsXG4gICAgdGVybTogJ0N5Y2xlIENvc3QnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgYWZmb3JkYWJsZSBpdCBpcyB0byBjaGFyZ2UgYW5kIGRpc2NoYXJnZSBhIGJhdHRlcnkgb3ZlciBhbmQgb3ZlciBhZ2Fpbi4gTG93ZXIgY29zdCBtZWFucyBjaGVhcGVyIGVsZWN0cmljaXR5IGJpbGxzIGZvciBmYW1pbGllcy4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0dyaWQgYmF0dGVyaWVzIGFyZSBzdGF0aW9uYXJ5LCBzbyBlbmdpbmVlcnMgdHJhZGUgbGlnaHRuZXNzIGZvciB1bHRyYS1sb3cgY29zdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXRlcmlhbF9hYnVuZGFuY2UnLFxuICAgIHRlcm06ICdNYXRlcmlhbCBBYnVuZGFuY2UnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgY29tbW9uIGEgYmF0dGVyeVx1MjAxOXMgcmF3IGluZ3JlZGllbnRzIGFyZSBvbiBFYXJ0aC4gU2FsdCAoc29kaXVtKSwgaXJvbiwgd2F0ZXIsIGFuZCBzYW5kIGFyZSBzdXBlciBhYnVuZGFudCBhbmQgaW5leHBlbnNpdmUuJyxcbiAgICByZWFsV29ybGRUaXA6ICdVc2luZyBjb21tb24gbWF0ZXJpYWxzIGxldHMgdXMgYnVpbGQgaHVnZSBncmlkIHN0b3JhZ2Ugd2l0aG91dCBtaW5pbmcgcmFyZSBtZXRhbHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2luZF9sdWxsJyxcbiAgICB0ZXJtOiAnUm9sbGluZyBXaW5kIEx1bGwnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHN0cmV0Y2ggb2YgY2FsbSwgY2xvdWR5IGRheXMgd2hlbiB3aW5kIHR1cmJpbmVzIHNwaW4gc2xvd2x5IGFuZCBzb2xhciBwYW5lbHMgbWFrZSBsZXNzIHBvd2VyXHUyMDE0dGVzdGluZyBhIGNpdHlcdTIwMTlzIGxvbmctZHVyYXRpb24gYmFja3VwLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnRW5lcmd5IGFyY2hpdGVjdHMgbWl4IGZhc3Qgc2hvcnQgYmF0dGVyaWVzIHdpdGggMTAwLWhvdXIgaXJvbi1haXIgYW5kIHNhbmQgc2lsb3MhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JpZF9zY2FsZScsXG4gICAgdGVybTogJ0dyaWQtU2NhbGUgU3RvcmFnZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0dpYW50IHN0YXRpb25hcnkgZW5lcmd5IGJhbmtzIChsaWtlIHJlc2Vydm9pcnMsIGlyb24tYWlyIHdhcmVob3VzZXMsIGFuZCBob3Qgc2FuZCBzaWxvcykgdGhhdCBrZWVwIHdob2xlIHRvd25zIHBvd2VyZWQgMjQvNy4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0JlY2F1c2UgZ3JpZCBzdG9yYWdlIG5ldmVyIGRyaXZlcyBkb3duIGEgcm9hZCwgd2VpZ2h0IGRvZXMgbm90IG1hdHRlciEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDSEVNSVNUUklFUywgQ0hFTUlTVFJZX0JZX0lELCBNSVNTSU9OUyB9IGZyb20gJy4uL2RhdGEvY2hlbWlzdHJpZXMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVQb2RJbmZvLFxuICBDaGVtaXN0cnlJZCxcbiAgR2FtZVBoYXNlLFxuICBNaXNzaW9uRGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvbkdhdGVTZWxlY3RlZDogKGdhdGVJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxvY2tlZEJpbkNsaWNrZWQ6IChjaGVtSWQ6IENoZW1pc3RyeUlkKSA9PiB2b2lkO1xuICBvbkxlYWRpbmdQb2RDaGFuZ2VkOiAocG9kOiBBY3RpdmVQb2RJbmZvIHwgbnVsbCkgPT4gdm9pZDtcbiAgb25Qb2RTb3J0ZWQ6IChcbiAgICBtaXNzaW9uOiBNaXNzaW9uRGVmLFxuICAgIGNob3NlbkNoZW06IENoZW1pc3RyeUlkLFxuICAgIGNvcnJlY3Q6IGJvb2xlYW4sXG4gICAgb3ZlcmZsb3dlZDogYm9vbGVhbixcbiAgKSA9PiB2b2lkO1xuICBvblBvZERpdmVydFN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNjZW5lUmVhZHk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQb2RFbnRpdHkge1xuICB1aWQ6IG51bWJlcjtcbiAgbWlzc2lvbjogTWlzc2lvbkRlZjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdGU6ICdiZWx0JyB8ICdkaXZlcnRpbmcnIHwgJ292ZXJmbG93JztcbiAgdGFyZ2V0QmluSW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkQm9vc3Q6IG51bWJlcjtcbiAgaXNEZW1vOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQmluVmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY2hlbUlkOiBDaGVtaXN0cnlJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAga2V5QmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBrZXlCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGR1clRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0cmFpdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsb2NrT3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsb2NrVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBjaHV0ZUdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGdhdGVBcm06IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgZ2F0ZVBpdm90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjdXJyZW50QW5nbGU6IG51bWJlcjtcbiAgdGFyZ2V0QW5nbGU6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR3JpZFNvcnRlclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBTY2VuZUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZWx0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVsdFRyZWFkc0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJsYWNrb3V0T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYmluVmlzdWFsczogQmluVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBwb2RzOiBQb2RFbnRpdHlbXSA9IFtdO1xuXG4gIHByaXZhdGUgbmV4dFBvZFVpZCA9IDE7XG4gIHByaXZhdGUgY29udmV5b3JPZmZzZXQgPSAwO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGRlbW9TcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVHYXRlSW5kZXggPSAwO1xuICBwcml2YXRlIHVubG9ja2VkU2V0ID0gbmV3IFNldDxDaGVtaXN0cnlJZD4oWydsaXRoaXVtJywgJ3NvZGl1bSddKTtcbiAgcHJpdmF0ZSBibHVlcHJpbnRQb2ludHMgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRQaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzaGlmdExldmVsID0gMTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbEZyZWV6ZUJlbHQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBibGFja291dFB1bHNlVGltZSA9IDA7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJlbHRZID0gMzAwO1xuICBwcml2YXRlIGJlbHRIID0gNjg7XG4gIHByaXZhdGUgYmVsdExlZnQgPSAyNDtcbiAgcHJpdmF0ZSBiZWx0UmlnaHQgPSAxMjU2O1xuICBwcml2YXRlIGJpblkgPSA1NDA7XG4gIHByaXZhdGUgYmluVyA9IDIwMDtcbiAgcHJpdmF0ZSBiaW5IID0gMTkwO1xuICBwcml2YXRlIGxhc3RMZWFkaW5nVWlkID0gLTE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHcmlkU29ydGVyU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0Q2FsbGJhY2tzKGNhbGxiYWNrczogU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdncmlkX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ncmlkX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWlzc2lvbl9wb2QnLCAnYXNzZXRzL3Nwcml0ZXMvbWlzc2lvbl9wb2QucG5nJyk7XG4gICAgZm9yIChjb25zdCBjaGVtIG9mIENIRU1JU1RSSUVTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoY2hlbS5zcHJpdGVLZXksIGNoZW0uc3ByaXRlUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMucG9kcyA9IFtdO1xuICAgIHRoaXMuYmluVmlzdWFscyA9IFtdO1xuICAgIHRoaXMuY29udmV5b3JPZmZzZXQgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuNjtcbiAgICB0aGlzLmRlbW9TcGF3blRpbWVyID0gMC4yO1xuICAgIHRoaXMuYWN0aXZlR2F0ZUluZGV4ID0gMDtcbiAgICB0aGlzLnVubG9ja2VkU2V0ID0gbmV3IFNldDxDaGVtaXN0cnlJZD4oWydsaXRoaXVtJywgJ3NvZGl1bSddKTtcbiAgICB0aGlzLmJsdWVwcmludFBvaW50cyA9IDA7XG4gICAgdGhpcy5zaGlmdExldmVsID0gMTtcbiAgICB0aGlzLmxhc3RMZWFkaW5nVWlkID0gLTE7XG4gICAgdGhpcy5ibGFja291dFB1bHNlVGltZSA9IDA7XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmZsb29yVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCwgJ2dyaWRfZmxvb3InKTtcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5mbG9vclRpbGUuc2V0VGludCgweGM4ZGNmMCk7XG5cbiAgICB0aGlzLmJlbHRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iZWx0VHJlYWRzR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gQ3JlYXRlIDUgY2hlbWlzdHJ5IGJpbiBzdGF0aW9ucyAmIGdhdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDSEVNSVNUUklFUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2hlbSA9IENIRU1JU1RSSUVTW2ldO1xuICAgICAgY29uc3QgY2h1dGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGNoZW0uc3ByaXRlS2V5KTtcbiAgICAgIHNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBrZXlCYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGtleUJhZGdlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgU3RyaW5nKGNoZW0ua2V5TnVtYmVyKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGIxMjIwJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBjaGVtLm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2VkZjVmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGR1clRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGNoZW0uZHVyYXRpb25MYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNoZW0uYWNjZW50SGV4LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCB0cmFpdFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGNoZW0udHJhaXRQaWxsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5YmIzY2YnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBsb2NrT3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsb2NrVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgICBwbGF0ZSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBrZXlCYWRnZUJnLFxuICAgICAgICBrZXlCYWRnZVRleHQsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICBkdXJUZXh0LFxuICAgICAgICB0cmFpdFRleHQsXG4gICAgICAgIGxvY2tPdmVybGF5LFxuICAgICAgICBsb2NrVGV4dCxcbiAgICAgIF0pO1xuXG4gICAgICBjb25zdCBnYXRlQXJtID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGdhdGVBcm0uc2V0RGVwdGgoMjIpO1xuICAgICAgY29uc3QgZ2F0ZVBpdm90ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDgsIDB4MzhiZGY4LCAxKTtcbiAgICAgIGdhdGVQaXZvdC5zZXRTdHJva2VTdHlsZSgyLCAweDBiMTIyMCk7XG4gICAgICBnYXRlUGl2b3Quc2V0RGVwdGgoMjMpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDE4MCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGhpdFpvbmUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Wm9uZS5zZXREZXB0aCgyNSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50UGhhc2UgIT09ICdjb252ZXlvcicgJiYgdGhpcy5jdXJyZW50UGhhc2UgIT09ICd0dXRvcmlhbCcpIHJldHVybjtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gcG9pbnRlci5ldmVudD8udGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKHRhcmdldCAmJiB0YXJnZXQudGFnTmFtZSAhPT0gJ0NBTlZBUycpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMudW5sb2NrZWRTZXQuaGFzKGNoZW0uaWQpKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR2F0ZVNlbGVjdGVkKGkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkxvY2tlZEJpbkNsaWNrZWQoY2hlbS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmJpblZpc3VhbHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjaGVtSWQ6IGNoZW0uaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgcGxhdGUsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAga2V5QmFkZ2VCZyxcbiAgICAgICAga2V5QmFkZ2VUZXh0LFxuICAgICAgICBuYW1lVGV4dCxcbiAgICAgICAgZHVyVGV4dCxcbiAgICAgICAgdHJhaXRUZXh0LFxuICAgICAgICBsb2NrT3ZlcmxheSxcbiAgICAgICAgbG9ja1RleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIGNodXRlR3JhcGhpY3MsXG4gICAgICAgIGdhdGVBcm0sXG4gICAgICAgIGdhdGVQaXZvdCxcbiAgICAgICAgY3VycmVudEFuZ2xlOiAwLFxuICAgICAgICB0YXJnZXRBbmdsZTogaSA9PT0gdGhpcy5hY3RpdmVHYXRlSW5kZXggPyAxIDogMCxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdzogMTYwLFxuICAgICAgICBoOiAxNjAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJsYWNrb3V0T3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4ZWY0NDQ0LCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDE4KTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gU3Bhd24gMiBkZWNvcmF0aXZlIHBvZHMgb24gdGhlIGxpdmUgdGl0bGUgd29ybGRcbiAgICB0aGlzLnNwYXduRGVtb1BvZCgwLjI4KTtcbiAgICB0aGlzLnNwYXduRGVtb1BvZCgwLjY4KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TY2VuZVJlYWR5KCk7XG4gIH1cblxuICBwdWJsaWMgc3luY0V4dGVybmFsU3RhdGUob3B0czoge1xuICAgIHBoYXNlOiBHYW1lUGhhc2U7XG4gICAgYWN0aXZlR2F0ZUluZGV4OiBudW1iZXI7XG4gICAgdW5sb2NrZWQ6IENoZW1pc3RyeUlkW107XG4gICAgYmx1ZXByaW50UG9pbnRzOiBudW1iZXI7XG4gICAgc2hpZnRMZXZlbDogbnVtYmVyO1xuICAgIHR1dG9yaWFsRnJlZXplQmVsdDogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMuY3VycmVudFBoYXNlO1xuICAgIHRoaXMuY3VycmVudFBoYXNlID0gb3B0cy5waGFzZTtcbiAgICB0aGlzLmFjdGl2ZUdhdGVJbmRleCA9IG9wdHMuYWN0aXZlR2F0ZUluZGV4O1xuICAgIHRoaXMudW5sb2NrZWRTZXQgPSBuZXcgU2V0KG9wdHMudW5sb2NrZWQpO1xuICAgIHRoaXMuYmx1ZXByaW50UG9pbnRzID0gb3B0cy5ibHVlcHJpbnRQb2ludHM7XG4gICAgdGhpcy5zaGlmdExldmVsID0gb3B0cy5zaGlmdExldmVsO1xuICAgIHRoaXMudHV0b3JpYWxGcmVlemVCZWx0ID0gb3B0cy50dXRvcmlhbEZyZWV6ZUJlbHQ7XG5cbiAgICBpZiAocHJldlBoYXNlID09PSAndGl0bGUnICYmIG9wdHMucGhhc2UgIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuY2xlYXJBbGxQb2RzKCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBidiBvZiB0aGlzLmJpblZpc3VhbHMpIHtcbiAgICAgIGJ2LnRhcmdldEFuZ2xlID1cbiAgICAgICAgYnYuaW5kZXggPT09IHRoaXMuYWN0aXZlR2F0ZUluZGV4ICYmIHRoaXMudW5sb2NrZWRTZXQuaGFzKGJ2LmNoZW1JZCkgPyAxIDogMDtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd0JpbnMoKTtcbiAgICB0aGlzLnJlZHJhd0JlbHRTdGF0aWMoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckFsbFBvZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9kcykge1xuICAgICAgcC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnBvZHMgPSBbXTtcbiAgICB0aGlzLmxhc3RMZWFkaW5nVWlkID0gLTE7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uTGVhZGluZ1BvZENoYW5nZWQobnVsbCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TcGVjaWZpY01pc3Npb24obWlzc2lvbjogTWlzc2lvbkRlZiwgc3RhcnRQcm9ncmVzcyA9IDAuMDUpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVBvZEVudGl0eShtaXNzaW9uLCBzdGFydFByb2dyZXNzLCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgYm9vc3RMZWFkaW5nUG9kKCk6IHZvaWQge1xuICAgIGNvbnN0IGxlYWQgPSB0aGlzLmdldExlYWRpbmdCZWx0UG9kKCk7XG4gICAgaWYgKGxlYWQgJiYgIWxlYWQuaXNEZW1vKSB7XG4gICAgICBsZWFkLnNwZWVkQm9vc3QgPSAyLjY7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHB1bHNlQmluU3VjY2VzcyhjaGVtSWQ6IENoZW1pc3RyeUlkKTogdm9pZCB7XG4gICAgY29uc3QgYnYgPSB0aGlzLmJpblZpc3VhbHMuZmluZCgoYikgPT4gYi5jaGVtSWQgPT09IGNoZW1JZCk7XG4gICAgaWYgKCFidikgcmV0dXJuO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBidi5zcHJpdGUsXG4gICAgICBzY2FsZVg6IGJ2LnNwcml0ZS5zY2FsZVggKiAxLjE4LFxuICAgICAgc2NhbGVZOiBidi5zcHJpdGUuc2NhbGVZICogMS4xOCxcbiAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGJ2LngsIGJ2LnkgLSBidi5oICogMC4xMiwgQ0hFTUlTVFJZX0JZX0lEW2NoZW1JZF0uYWNjZW50TnVtLCAxMik7XG4gIH1cblxuICBwdWJsaWMgcHVsc2VCaW5FcnJvcihjaGVtSWQ6IENoZW1pc3RyeUlkKTogdm9pZCB7XG4gICAgY29uc3QgYnYgPSB0aGlzLmJpblZpc3VhbHMuZmluZCgoYikgPT4gYi5jaGVtSWQgPT09IGNoZW1JZCk7XG4gICAgaWYgKCFidikgcmV0dXJuO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDQpO1xuICAgIHRoaXMuc3Bhd25CdXJzdChidi54LCBidi55IC0gYnYuaCAqIDAuMTIsIDB4ZWY0NDQ0LCAxMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0Zsb2F0aW5nTGFiZWwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3JIZXg6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBjb2xvckhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MGMxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAyNCArIE1hdGgucmFuZG9tKCkgKiAzNDtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAzLjUsIGNvbG9yLCAxKS5zZXREZXB0aCgzMik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkb3QsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAgKyBNYXRoLnJhbmRvbSgpICogMTgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgzMjAsIGgpO1xuXG4gICAgaWYgKHRoaXMuZmxvb3JUaWxlKSB7XG4gICAgICB0aGlzLmZsb29yVGlsZS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIH1cbiAgICBpZiAodGhpcy5ibGFja291dE92ZXJsYXkpIHtcbiAgICAgIHRoaXMuYmxhY2tvdXRPdmVybGF5LnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMudmlld0ggPiB0aGlzLnZpZXdXICogMS4wNTtcbiAgICBjb25zdCBpc1Nob3J0ID0gdGhpcy52aWV3SCA8IDQ2MDtcblxuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBpc1Nob3J0ID8gMTA0IDogaXNQb3J0cmFpdCA/IDI5NSA6IDE2ODtcbiAgICBjb25zdCBib3R0b21NYXJnaW4gPSBpc1Nob3J0ID8gOCA6IDE2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyMDAsIHRoaXMudmlld0ggLSB0b3BSZXNlcnZlIC0gYm90dG9tTWFyZ2luKTtcblxuICAgIHRoaXMuYmVsdEggPSBpc1Nob3J0ID8gNDYgOiBpc1BvcnRyYWl0ID8gNTYgOiA2NjtcbiAgICB0aGlzLmJlbHRZID0gdG9wUmVzZXJ2ZSArIE1hdGgucm91bmQodXNhYmxlSCAqIChpc1BvcnRyYWl0ID8gMC4xNiA6IDAuMjUpKTtcbiAgICB0aGlzLmJlbHRMZWZ0ID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQodGhpcy52aWV3VyAqIDAuMDI1KSk7XG4gICAgdGhpcy5iZWx0UmlnaHQgPSB0aGlzLnZpZXdXIC0gdGhpcy5iZWx0TGVmdDtcblxuICAgIGNvbnN0IGdhcCA9IGlzUG9ydHJhaXQgPyA2IDogMTI7XG4gICAgY29uc3Qgc2lkZVBhZCA9IGlzUG9ydHJhaXQgPyA4IDogTWF0aC5tYXgoMTgsIE1hdGgucm91bmQodGhpcy52aWV3VyAqIDAuMDMpKTtcbiAgICBjb25zdCB0b3RhbEJpbnNXID0gdGhpcy52aWV3VyAtIHNpZGVQYWQgKiAyO1xuICAgIHRoaXMuYmluVyA9IE1hdGguZmxvb3IoKHRvdGFsQmluc1cgLSBnYXAgKiA0KSAvIDUpO1xuICAgIHRoaXMuYmluSCA9IE1hdGgubWluKFxuICAgICAgaXNTaG9ydCA/IDEzMiA6IGlzUG9ydHJhaXQgPyAyMTAgOiAyMTAsXG4gICAgICBNYXRoLm1heCgxMDgsIE1hdGguZmxvb3IodGhpcy52aWV3SCAtICh0aGlzLmJlbHRZICsgdGhpcy5iZWx0SCAqIDAuNSArIDM0KSAtIGJvdHRvbU1hcmdpbikpLFxuICAgICk7XG4gICAgdGhpcy5iaW5ZID0gdGhpcy52aWV3SCAtIGJvdHRvbU1hcmdpbiAtIE1hdGguZmxvb3IodGhpcy5iaW5IIC8gMik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmluVmlzdWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmJpblZpc3VhbHNbaV07XG4gICAgICBidi53ID0gdGhpcy5iaW5XO1xuICAgICAgYnYuaCA9IHRoaXMuYmluSDtcbiAgICAgIGJ2LnggPSBzaWRlUGFkICsgaSAqICh0aGlzLmJpblcgKyBnYXApICsgTWF0aC5mbG9vcih0aGlzLmJpblcgLyAyKTtcbiAgICAgIGJ2LnkgPSB0aGlzLmJpblk7XG5cbiAgICAgIGJ2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihidi54LCBidi55KTtcbiAgICAgIGJ2LmNvbnRhaW5lci5zZXREZXB0aCgxMCk7XG5cbiAgICAgIC8vIEhpdCB6b25lIGNvdmVycyBib3RoIHRoZSBnYXRlIG9uIHRoZSBiZWx0IEFORCB0aGUgYmluIGJlbG93IGZvciBlZmZvcnRsZXNzIHRhcHBpbmchXG4gICAgICBjb25zdCBoaXRUb3AgPSB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNTU7XG4gICAgICBjb25zdCBoaXRCb3R0b20gPSBidi55ICsgYnYuaCAqIDAuNTtcbiAgICAgIGJ2LmhpdFpvbmUuc2V0UG9zaXRpb24oYnYueCwgKGhpdFRvcCArIGhpdEJvdHRvbSkgLyAyKTtcbiAgICAgIGJ2LmhpdFpvbmUuc2V0U2l6ZShNYXRoLm1heCg0OCwgYnYudyArIDQpLCBNYXRoLm1heCg2NCwgaGl0Qm90dG9tIC0gaGl0VG9wKSk7XG5cbiAgICAgIGJ2LmdhdGVQaXZvdC5zZXRQb3NpdGlvbihidi54LCB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIFJlcG9zaXRpb24gZXhpc3RpbmcgYmVsdCBwb2RzIHNtb290aGx5XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9kcykge1xuICAgICAgaWYgKHAuc3RhdGUgPT09ICdiZWx0Jykge1xuICAgICAgICBwLnkgPSB0aGlzLmJlbHRZO1xuICAgICAgICBwLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdCZWx0U3RhdGljKCk7XG4gICAgdGhpcy5yZWRyYXdCaW5zKCk7XG4gICAgdGhpcy5yZWRyYXdHYXRlQXJtcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCZWx0U3RhdGljKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZWx0R3JhcGhpY3MpIHJldHVybjtcbiAgICB0aGlzLmJlbHRHcmFwaGljcy5jbGVhcigpO1xuXG4gICAgY29uc3QgbGVmdCA9IHRoaXMuYmVsdExlZnQ7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmJlbHRSaWdodDtcbiAgICBjb25zdCB3aWR0aCA9IHJpZ2h0IC0gbGVmdDtcbiAgICBjb25zdCB0b3AgPSB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAvIDI7XG5cbiAgICAvLyBPdXRlciBmcmFtZSBzaGFkb3dcbiAgICB0aGlzLmJlbHRHcmFwaGljcy5maWxsU3R5bGUoMHgwNTBhMTQsIDAuODUpO1xuICAgIHRoaXMuYmVsdEdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChsZWZ0IC0gNCwgdG9wIC0gNiwgd2lkdGggKyA4LCB0aGlzLmJlbHRIICsgMTIsIDEyKTtcblxuICAgIC8vIEJlbHQgYmVkXG4gICAgdGhpcy5iZWx0R3JhcGhpY3MuZmlsbFN0eWxlKDB4MTMyMDM2LCAxKTtcbiAgICB0aGlzLmJlbHRHcmFwaGljcy5maWxsUm91bmRlZFJlY3QobGVmdCwgdG9wLCB3aWR0aCwgdGhpcy5iZWx0SCwgOCk7XG5cbiAgICAvLyBSYWlsc1xuICAgIHRoaXMuYmVsdEdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweDM4YmRmOCwgMC41NSk7XG4gICAgdGhpcy5iZWx0R3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QobGVmdCwgdG9wLCB3aWR0aCwgdGhpcy5iZWx0SCwgOCk7XG5cbiAgICAvLyBMZWZ0IGludGFrZSBlbWl0dGVyIGdsb3dcbiAgICB0aGlzLmJlbHRHcmFwaGljcy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMzUpO1xuICAgIHRoaXMuYmVsdEdyYXBoaWNzLmZpbGxSZWN0KGxlZnQsIHRvcCArIDYsIDgsIHRoaXMuYmVsdEggLSAxMik7XG5cbiAgICAvLyBSaWdodCBvdmVyZmxvdyBoYXphcmQgaW5kaWNhdG9yXG4gICAgdGhpcy5iZWx0R3JhcGhpY3MuZmlsbFN0eWxlKDB4ZWY0NDQ0LCAwLjQyKTtcbiAgICB0aGlzLmJlbHRHcmFwaGljcy5maWxsUmVjdChyaWdodCAtIDgsIHRvcCArIDYsIDgsIHRoaXMuYmVsdEggLSAxMik7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JlbHRUcmVhZHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJlbHRUcmVhZHNHcmFwaGljcykgcmV0dXJuO1xuICAgIHRoaXMuYmVsdFRyZWFkc0dyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzcGFjaW5nID0gMzQ7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuYmVsdExlZnQgKyAxMDtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuYmVsdFJpZ2h0IC0gMTA7XG4gICAgY29uc3QgdG9wID0gdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggLyAyICsgODtcbiAgICBjb25zdCBib3QgPSB0aGlzLmJlbHRZICsgdGhpcy5iZWx0SCAvIDIgLSA4O1xuICAgIGNvbnN0IG1pZCA9IHRoaXMuYmVsdFk7XG5cbiAgICB0aGlzLmJlbHRUcmVhZHNHcmFwaGljcy5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuMik7XG4gICAgY29uc3Qgc3RhcnRYID0gbGVmdCArICh0aGlzLmNvbnZleW9yT2Zmc2V0ICUgc3BhY2luZyk7XG4gICAgZm9yIChsZXQgeCA9IHN0YXJ0WDsgeCA8IHJpZ2h0IC0gODsgeCArPSBzcGFjaW5nKSB7XG4gICAgICB0aGlzLmJlbHRUcmVhZHNHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuYmVsdFRyZWFkc0dyYXBoaWNzLm1vdmVUbyh4IC0gNiwgdG9wKTtcbiAgICAgIHRoaXMuYmVsdFRyZWFkc0dyYXBoaWNzLmxpbmVUbyh4ICsgNCwgbWlkKTtcbiAgICAgIHRoaXMuYmVsdFRyZWFkc0dyYXBoaWNzLmxpbmVUbyh4IC0gNiwgYm90KTtcbiAgICAgIHRoaXMuYmVsdFRyZWFkc0dyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JpbnMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB0aGlzLmJpblcgPCAxMTA7XG4gICAgY29uc3QgaXNTaG9ydCA9IHRoaXMuYmluSCA8IDE0MDtcblxuICAgIGZvciAoY29uc3QgYnYgb2YgdGhpcy5iaW5WaXN1YWxzKSB7XG4gICAgICBjb25zdCBjaGVtID0gQ0hFTUlTVFJZX0JZX0lEW2J2LmNoZW1JZF07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMudW5sb2NrZWRTZXQuaGFzKGJ2LmNoZW1JZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gYnYuaW5kZXggPT09IHRoaXMuYWN0aXZlR2F0ZUluZGV4ICYmIHVubG9ja2VkO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIXVubG9ja2VkICYmIHRoaXMuYmx1ZXByaW50UG9pbnRzID49IGNoZW0udW5sb2NrQ29zdEJwO1xuXG4gICAgICAvLyBDaHV0ZSBjb25uZWN0aW5nIGJlbHQgdG8gYmluXG4gICAgICBidi5jaHV0ZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgICBjb25zdCBjaHV0ZVRvcCA9IHRoaXMuYmVsdFkgKyB0aGlzLmJlbHRIIC8gMjtcbiAgICAgIGNvbnN0IGNodXRlQm90ID0gYnYueSAtIGJ2LmggLyAyICsgNDtcbiAgICAgIGNvbnN0IGNodXRlVyA9IE1hdGgubWluKDQ2LCBidi53ICogMC40Mik7XG4gICAgICBpZiAoY2h1dGVCb3QgPiBjaHV0ZVRvcCkge1xuICAgICAgICBidi5jaHV0ZUdyYXBoaWNzLmZpbGxTdHlsZShpc1NlbGVjdGVkID8gY2hlbS5hY2NlbnROdW0gOiAweDE2MjQzYiwgaXNTZWxlY3RlZCA/IDAuMjUgOiAwLjcyKTtcbiAgICAgICAgYnYuY2h1dGVHcmFwaGljcy5maWxsUmVjdChidi54IC0gY2h1dGVXIC8gMiwgY2h1dGVUb3AsIGNodXRlVywgY2h1dGVCb3QgLSBjaHV0ZVRvcCk7XG4gICAgICAgIGJ2LmNodXRlR3JhcGhpY3MubGluZVN0eWxlKFxuICAgICAgICAgIGlzU2VsZWN0ZWQgPyAyLjUgOiAxLjUsXG4gICAgICAgICAgaXNTZWxlY3RlZCA/IGNoZW0uYWNjZW50TnVtIDogMHgzMzRjNmUsXG4gICAgICAgICAgaXNTZWxlY3RlZCA/IDAuOTUgOiAwLjU1LFxuICAgICAgICApO1xuICAgICAgICBidi5jaHV0ZUdyYXBoaWNzLnN0cm9rZVJlY3QoYnYueCAtIGNodXRlVyAvIDIsIGNodXRlVG9wLCBjaHV0ZVcsIGNodXRlQm90IC0gY2h1dGVUb3ApO1xuICAgICAgfVxuXG4gICAgICAvLyBCaW4gYmFzZSBwbGF0ZVxuICAgICAgYnYucGxhdGUuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGhhbGZXID0gYnYudyAvIDI7XG4gICAgICBjb25zdCBoYWxmSCA9IGJ2LmggLyAyO1xuXG4gICAgICBidi5wbGF0ZS5maWxsU3R5bGUodW5sb2NrZWQgPyAweDBmMWMzMSA6IDB4MGExMTFmLCB1bmxvY2tlZCA/IDAuOTUgOiAwLjg1KTtcbiAgICAgIGJ2LnBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtaGFsZlcsIC1oYWxmSCwgYnYudywgYnYuaCwgMTIpO1xuXG4gICAgICBjb25zdCBib3JkZXJDb2xvciA9IGlzU2VsZWN0ZWRcbiAgICAgICAgPyBjaGVtLmFjY2VudE51bVxuICAgICAgICA6IGNhbkFmZm9yZFxuICAgICAgICAgID8gMHhmNTllMGJcbiAgICAgICAgICA6IHVubG9ja2VkXG4gICAgICAgICAgICA/IDB4MmM0NTY2XG4gICAgICAgICAgICA6IDB4MWUyYzQyO1xuICAgICAgY29uc3QgYm9yZGVyV2lkdGggPSBpc1NlbGVjdGVkID8gMyA6IGNhbkFmZm9yZCA/IDIuNSA6IDEuNTtcbiAgICAgIGJ2LnBsYXRlLmxpbmVTdHlsZShib3JkZXJXaWR0aCwgYm9yZGVyQ29sb3IsIGlzU2VsZWN0ZWQgPyAxIDogMC44NSk7XG4gICAgICBidi5wbGF0ZS5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcsIC1oYWxmSCwgYnYudywgYnYuaCwgMTIpO1xuXG4gICAgICAvLyBUb3AgYWNjZW50IGJhclxuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGJ2LnBsYXRlLmZpbGxTdHlsZShjaGVtLmFjY2VudE51bSwgaXNTZWxlY3RlZCA/IDAuOTUgOiAwLjQ1KTtcbiAgICAgICAgYnYucGxhdGUuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVyArIDgsIC1oYWxmSCArIDQsIGJ2LncgLSAxNiwgNCwgMik7XG4gICAgICB9XG5cbiAgICAgIC8vIFNwcml0ZSBzaXppbmcgKHVuaWZvcm0gc2NhbGUgZnJvbSAyNTZweCBwb3dlci1vZi10d28gc291cmNlKVxuICAgICAgY29uc3QgdGFyZ2V0U3ByaXRlUHggPSBNYXRoLm1pbihidi53ICogMC42MiwgYnYuaCAqIChpc1Nob3J0ID8gMC40NCA6IDAuNDgpLCA5OCk7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KDAuMTgsIHRhcmdldFNwcml0ZVB4IC8gMjU2KTtcbiAgICAgIGJ2LnNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICBidi5zcHJpdGUuc2V0UG9zaXRpb24oMCwgLWJ2LmggKiAoaXNTaG9ydCA/IDAuMTQgOiAwLjEzKSk7XG4gICAgICBidi5zcHJpdGUuc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC4yOCk7XG5cbiAgICAgIC8vIEtleSBiYWRnZSBpbiB0b3AtbGVmdCBjb3JuZXJcbiAgICAgIGNvbnN0IGJhZGdlUiA9IGlzTmFycm93ID8gMTAgOiAxMjtcbiAgICAgIGNvbnN0IGJ4ID0gLWhhbGZXICsgYmFkZ2VSICsgNjtcbiAgICAgIGNvbnN0IGJ5ID0gLWhhbGZIICsgYmFkZ2VSICsgODtcbiAgICAgIGJ2LmtleUJhZGdlQmcuY2xlYXIoKTtcbiAgICAgIGJ2LmtleUJhZGdlQmcuZmlsbFN0eWxlKGlzU2VsZWN0ZWQgPyBjaGVtLmFjY2VudE51bSA6IHVubG9ja2VkID8gMHgzMzRlNzAgOiAweDFlMjkzYiwgMSk7XG4gICAgICBidi5rZXlCYWRnZUJnLmZpbGxDaXJjbGUoYngsIGJ5LCBiYWRnZVIpO1xuICAgICAgYnYua2V5QmFkZ2VUZXh0LnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgICBidi5rZXlCYWRnZVRleHQuc2V0Q29sb3IoaXNTZWxlY3RlZCA/ICcjMDcxMTFmJyA6ICcjZWRmNWZmJyk7XG4gICAgICBidi5rZXlCYWRnZVRleHQuc2V0Rm9udFNpemUoaXNOYXJyb3cgPyAnMTFweCcgOiAnMTJweCcpO1xuXG4gICAgICAvLyBMYWJlbHMgYmVsb3cgc3ByaXRlXG4gICAgICBjb25zdCBuYW1lWSA9IGJ2LmggKiAoaXNTaG9ydCA/IDAuMTkgOiAwLjE4KTtcbiAgICAgIGNvbnN0IGR1clkgPSBidi5oICogKGlzU2hvcnQgPyAwLjM2IDogMC4zMSk7XG4gICAgICBjb25zdCB0cmFpdFkgPSBidi5oICogMC40MjtcblxuICAgICAgYnYubmFtZVRleHQuc2V0VGV4dChpc05hcnJvdyA/IGNoZW0uc2hvcnROYW1lIDogY2hlbS5uYW1lKTtcbiAgICAgIGJ2Lm5hbWVUZXh0LnNldEZvbnRTaXplKGlzTmFycm93ID8gJzEycHgnIDogaXNTaG9ydCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgICBidi5uYW1lVGV4dC5zZXRQb3NpdGlvbigwLCBuYW1lWSk7XG4gICAgICBidi5uYW1lVGV4dC5zZXRBbHBoYSh1bmxvY2tlZCA/IDEgOiAwLjU1KTtcblxuICAgICAgYnYuZHVyVGV4dC5zZXRUZXh0KGNoZW0uZHVyYXRpb25MYWJlbCk7XG4gICAgICBidi5kdXJUZXh0LnNldEZvbnRTaXplKGlzTmFycm93ID8gJzEwLjVweCcgOiAnMTJweCcpO1xuICAgICAgYnYuZHVyVGV4dC5zZXRQb3NpdGlvbigwLCBkdXJZKTtcbiAgICAgIGJ2LmR1clRleHQuc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC40NSk7XG5cbiAgICAgIGJ2LnRyYWl0VGV4dC5zZXRWaXNpYmxlKCFpc1Nob3J0ICYmIHVubG9ja2VkKTtcbiAgICAgIGJ2LnRyYWl0VGV4dC5zZXRUZXh0KGNoZW0udHJhaXRQaWxsKTtcbiAgICAgIGJ2LnRyYWl0VGV4dC5zZXRGb250U2l6ZShpc05hcnJvdyA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgICBidi50cmFpdFRleHQuc2V0UG9zaXRpb24oMCwgdHJhaXRZKTtcblxuICAgICAgLy8gTG9jayBvdmVybGF5XG4gICAgICBidi5sb2NrT3ZlcmxheS5jbGVhcigpO1xuICAgICAgaWYgKCF1bmxvY2tlZCkge1xuICAgICAgICBidi5sb2NrT3ZlcmxheS5maWxsU3R5bGUoY2FuQWZmb3JkID8gMHhmNTllMGIgOiAweDBiMTIyMCwgY2FuQWZmb3JkID8gMC4yMiA6IDAuNDUpO1xuICAgICAgICBidi5sb2NrT3ZlcmxheS5maWxsUm91bmRlZFJlY3QoLWhhbGZXICsgNCwgLWhhbGZIICsgNCwgYnYudyAtIDgsIGJ2LmggLSA4LCAxMCk7XG4gICAgICAgIGJ2LmxvY2tUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGJ2LmxvY2tUZXh0LnNldFBvc2l0aW9uKDAsIC1idi5oICogMC4xMik7XG4gICAgICAgIGJ2LmxvY2tUZXh0LnNldEZvbnRTaXplKGlzTmFycm93ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICAgICAgYnYubG9ja1RleHQuc2V0Q29sb3IoY2FuQWZmb3JkID8gJyNmZGU2OGEnIDogJyM5YmIzY2YnKTtcbiAgICAgICAgYnYubG9ja1RleHQuc2V0VGV4dChcbiAgICAgICAgICBjYW5BZmZvcmRcbiAgICAgICAgICAgID8gYFVOTE9DS1xcbiR7Y2hlbS51bmxvY2tDb3N0QnB9IEJQYFxuICAgICAgICAgICAgOiBgTE9DS0VEXFxuJHtjaGVtLnVubG9ja0Nvc3RCcH0gQlBgLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnYubG9ja1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdHYXRlQXJtcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ2IG9mIHRoaXMuYmluVmlzdWFscykge1xuICAgICAgY29uc3QgY2hlbSA9IENIRU1JU1RSWV9CWV9JRFtidi5jaGVtSWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkU2V0Lmhhcyhidi5jaGVtSWQpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGJ2LmluZGV4ID09PSB0aGlzLmFjdGl2ZUdhdGVJbmRleCAmJiB1bmxvY2tlZDtcblxuICAgICAgYnYuZ2F0ZUFybS5jbGVhcigpO1xuICAgICAgY29uc3QgcHggPSBidi54O1xuICAgICAgY29uc3QgcHkgPSB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNDI7XG4gICAgICBidi5nYXRlUGl2b3Quc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIGJ2LmdhdGVQaXZvdC5zZXRGaWxsU3R5bGUoaXNTZWxlY3RlZCA/IGNoZW0uYWNjZW50TnVtIDogdW5sb2NrZWQgPyAweDQ3NTU2OSA6IDB4MWUyOTNiKTtcblxuICAgICAgLy8gQW5nbGUgaW50ZXJwb2xhdGVzIGJldHdlZW4gMCAocmV0cmFjdGVkIGhvcml6b250YWwpIGFuZCAxIChhbmdsZWQgYWNyb3NzIGJlbHQgdG8gZGl2ZXJ0KVxuICAgICAgY29uc3QgYXJtTGVuID0gdGhpcy5iZWx0SCAqIDAuOTI7XG4gICAgICBjb25zdCByYWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIoMC4wNSwgTWF0aC5QSSAqIDAuNjgsIGJ2LmN1cnJlbnRBbmdsZSk7XG4gICAgICBjb25zdCBleCA9IHB4ICsgTWF0aC5jb3MocmFkKSAqIGFybUxlbjtcbiAgICAgIGNvbnN0IGV5ID0gcHkgKyBNYXRoLnNpbihyYWQpICogYXJtTGVuO1xuXG4gICAgICBidi5nYXRlQXJtLmxpbmVTdHlsZShcbiAgICAgICAgaXNTZWxlY3RlZCA/IDcgOiA0LFxuICAgICAgICBpc1NlbGVjdGVkID8gY2hlbS5hY2NlbnROdW0gOiAweDQ3NTU2OSxcbiAgICAgICAgaXNTZWxlY3RlZCA/IDAuOTUgOiAwLjUsXG4gICAgICApO1xuICAgICAgYnYuZ2F0ZUFybS5iZWdpblBhdGgoKTtcbiAgICAgIGJ2LmdhdGVBcm0ubW92ZVRvKHB4LCBweSk7XG4gICAgICBidi5nYXRlQXJtLmxpbmVUbyhleCwgZXkpO1xuICAgICAgYnYuZ2F0ZUFybS5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIElubmVyIGNvcmUgaGlnaGxpZ2h0IG9uIGFjdGl2ZSBhcm1cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGJ2LmdhdGVBcm0ubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuODUpO1xuICAgICAgICBidi5nYXRlQXJtLmJlZ2luUGF0aCgpO1xuICAgICAgICBidi5nYXRlQXJtLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBidi5nYXRlQXJtLmxpbmVUbyhleCwgZXkpO1xuICAgICAgICBidi5nYXRlQXJtLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVtb1BvZChwcm9ncmVzczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FtcGxlTWlzc2lvbnMgPSBNSVNTSU9OUy5zbGljZSgwLCA2KTtcbiAgICBjb25zdCBtaXNzaW9uID0gc2FtcGxlTWlzc2lvbnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc2FtcGxlTWlzc2lvbnMubGVuZ3RoKV07XG4gICAgdGhpcy5jcmVhdGVQb2RFbnRpdHkobWlzc2lvbiwgcHJvZ3Jlc3MsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQb2RFbnRpdHkobWlzc2lvbjogTWlzc2lvbkRlZiwgc3RhcnRQcm9ncmVzczogbnVtYmVyLCBpc0RlbW86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmVsdExlZnQgKyAyNiwgdGhpcy5iZWx0UmlnaHQgLSA0MCwgc3RhcnRQcm9ncmVzcyk7XG4gICAgY29uc3QgeSA9IHRoaXMuYmVsdFk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29udGFpbmVyLnNldERlcHRoKDIwKTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaXNzaW9uX3BvZCcpO1xuICAgIGNvbnN0IHBvZFNpemUgPSBNYXRoLm1pbih0aGlzLmJlbHRIICogMC44NCwgNTQpO1xuICAgIHNwcml0ZS5zZXRTY2FsZShwb2RTaXplIC8gMjU2KTtcblxuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB0YWdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1wb2RTaXplICogMC42OCwgbWlzc2lvbi5zaG9ydFRhZywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZWRmNWZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHBhZFggPSA4O1xuICAgIGNvbnN0IHR3ID0gdGFnVGV4dC53aWR0aCArIHBhZFggKiAyO1xuICAgIGNvbnN0IHRoID0gMjA7XG4gICAgdGFnQmcuZmlsbFN0eWxlKDB4MGIxNTI4LCAwLjkyKTtcbiAgICB0YWdCZy5maWxsUm91bmRlZFJlY3QoLXR3IC8gMiwgLXBvZFNpemUgKiAwLjY4IC0gdGggLyAyLCB0dywgdGgsIDYpO1xuICAgIHRhZ0JnLmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjcpO1xuICAgIHRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KC10dyAvIDIsIC1wb2RTaXplICogMC42OCAtIHRoIC8gMiwgdHcsIHRoLCA2KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3JpbmcsIHNwcml0ZSwgdGFnQmcsIHRhZ1RleHRdKTtcblxuICAgIHRoaXMucG9kcy5wdXNoKHtcbiAgICAgIHVpZDogdGhpcy5uZXh0UG9kVWlkKyssXG4gICAgICBtaXNzaW9uLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgcmluZyxcbiAgICAgIHRhZ0JnLFxuICAgICAgdGFnVGV4dCxcbiAgICAgIHN0YXRlOiAnYmVsdCcsXG4gICAgICB0YXJnZXRCaW5JbmRleDogLTEsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHNwZWVkQm9vc3Q6IDEsXG4gICAgICBpc0RlbW8sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBpY2tOZXh0TWlzc2lvbigpOiBNaXNzaW9uRGVmIHtcbiAgICBjb25zdCBwb29sID0gTUlTU0lPTlMuZmlsdGVyKChtKSA9PiB0aGlzLnVubG9ja2VkU2V0LmhhcyhtLnRhcmdldENoZW1pc3RyeSkpO1xuICAgIGNvbnN0IHVzYWJsZSA9IHBvb2wubGVuZ3RoID4gMCA/IHBvb2wgOiBNSVNTSU9OUy5zbGljZSgwLCA0KTtcbiAgICAvLyBBdm9pZCBpbW1lZGlhdGUgZHVwbGljYXRlIGlmIHBvc3NpYmxlXG4gICAgY29uc3QgbGFzdFBvZCA9IHRoaXMucG9kc1t0aGlzLnBvZHMubGVuZ3RoIC0gMV07XG4gICAgY29uc3QgZmlsdGVyZWQgPSBsYXN0UG9kID8gdXNhYmxlLmZpbHRlcigobSkgPT4gbS5pZCAhPT0gbGFzdFBvZC5taXNzaW9uLmlkKSA6IHVzYWJsZTtcbiAgICBjb25zdCBzcmMgPSBmaWx0ZXJlZC5sZW5ndGggPiAwID8gZmlsdGVyZWQgOiB1c2FibGU7XG4gICAgcmV0dXJuIHNyY1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBzcmMubGVuZ3RoKV07XG4gIH1cblxuICBwcml2YXRlIGdldExlYWRpbmdCZWx0UG9kKCk6IFBvZEVudGl0eSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBQb2RFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb2RzKSB7XG4gICAgICBpZiAocC5zdGF0ZSA9PT0gJ2JlbHQnICYmICFwLmlzRGVtbykge1xuICAgICAgICBpZiAoIWJlc3QgfHwgcC54ID4gYmVzdC54KSB7XG4gICAgICAgICAgYmVzdCA9IHA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAvLyBTbW9vdGhseSBhbmltYXRlIGdhdGUgYXJtcyBldmVuIGR1cmluZyBvdmVybGF5c1xuICAgIGxldCBhcm1Nb3ZlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgYnYgb2YgdGhpcy5iaW5WaXN1YWxzKSB7XG4gICAgICBjb25zdCBkaWZmID0gYnYudGFyZ2V0QW5nbGUgLSBidi5jdXJyZW50QW5nbGU7XG4gICAgICBpZiAoTWF0aC5hYnMoZGlmZikgPiAwLjAwNCkge1xuICAgICAgICBidi5jdXJyZW50QW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogMTQpO1xuICAgICAgICBhcm1Nb3ZlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGJ2LmN1cnJlbnRBbmdsZSAhPT0gYnYudGFyZ2V0QW5nbGUpIHtcbiAgICAgICAgYnYuY3VycmVudEFuZ2xlID0gYnYudGFyZ2V0QW5nbGU7XG4gICAgICAgIGFybU1vdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGFybU1vdmVkKSB7XG4gICAgICB0aGlzLnJlZHJhd0dhdGVBcm1zKCk7XG4gICAgfVxuXG4gICAgLy8gQmxhY2tvdXQgYXRtb3NwaGVyZSBwdWxzZVxuICAgIGlmICh0aGlzLmN1cnJlbnRQaGFzZSA9PT0gJ2JsYWNrb3V0Jykge1xuICAgICAgdGhpcy5ibGFja291dFB1bHNlVGltZSArPSBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4wOSArIE1hdGguc2luKHRoaXMuYmxhY2tvdXRQdWxzZVRpbWUgKiA0LjUpICogMC4wNTtcbiAgICAgIHRoaXMuYmxhY2tvdXRPdmVybGF5LnNldEFscGhhKGFscGhhKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmxhY2tvdXRPdmVybGF5LmFscGhhID4gMCkge1xuICAgICAgdGhpcy5ibGFja291dE92ZXJsYXkuc2V0QWxwaGEoMCk7XG4gICAgfVxuXG4gICAgLy8gRGVjb3JhdGl2ZSB0aXRsZSBzY3JlZW4gY29udmV5b3IgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuY3VycmVudFBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmNvbnZleW9yT2Zmc2V0ICs9IGR0ICogNDg7XG4gICAgICB0aGlzLnJlZHJhd0JlbHRUcmVhZHMoKTtcbiAgICAgIHRoaXMuZGVtb1NwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5kZW1vU3Bhd25UaW1lciA8PSAwICYmIHRoaXMucG9kcy5sZW5ndGggPCAzKSB7XG4gICAgICAgIHRoaXMuc3Bhd25EZW1vUG9kKDAuMDIpO1xuICAgICAgICB0aGlzLmRlbW9TcGF3blRpbWVyID0gMy4yO1xuICAgICAgfVxuICAgICAgZm9yIChsZXQgaSA9IHRoaXMucG9kcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5wb2RzW2ldO1xuICAgICAgICBwLnggKz0gZHQgKiA3ODtcbiAgICAgICAgcC5jb250YWluZXIuc2V0UG9zaXRpb24ocC54LCB0aGlzLmJlbHRZKTtcbiAgICAgICAgaWYgKHAueCA+IHRoaXMuYmVsdFJpZ2h0IC0gMTApIHtcbiAgICAgICAgICBwLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5wb2RzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBhdXNlIGJlbHQgbW90aW9uIGR1cmluZyBub24tYWN0aXZlIG1vZGFsIHBoYXNlcyBvciBmcm96ZW4gdHV0b3JpYWwgc3RlcHNcbiAgICBjb25zdCBiZWx0QWN0aXZlID1cbiAgICAgIHRoaXMuY3VycmVudFBoYXNlID09PSAnY29udmV5b3InIHx8XG4gICAgICAodGhpcy5jdXJyZW50UGhhc2UgPT09ICd0dXRvcmlhbCcgJiYgIXRoaXMudHV0b3JpYWxGcmVlemVCZWx0KTtcblxuICAgIGlmICghYmVsdEFjdGl2ZSkge1xuICAgICAgdGhpcy51cGRhdGVMZWFkaW5nUG9kQ2FsbGJhY2soKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTY3JvbGwgYmVsdFxuICAgIGNvbnN0IGJhc2VTcGVlZFB4ID0gTWF0aC5taW4oMTM4LCA3MiArICh0aGlzLnNoaWZ0TGV2ZWwgLSAxKSAqIDExKSAqICh0aGlzLnZpZXdXIC8gMTEwMCk7XG4gICAgY29uc3QgY2xhbXBlZFNwZWVkID0gTWF0aC5tYXgoNTIsIE1hdGgubWluKDE0OCwgYmFzZVNwZWVkUHgpKTtcbiAgICB0aGlzLmNvbnZleW9yT2Zmc2V0ICs9IGR0ICogY2xhbXBlZFNwZWVkO1xuICAgIHRoaXMucmVkcmF3QmVsdFRyZWFkcygpO1xuXG4gICAgLy8gU3Bhd24gbmV3IHBvZHMgaW4gY29udmV5b3IgbW9kZVxuICAgIGlmICh0aGlzLmN1cnJlbnRQaGFzZSA9PT0gJ2NvbnZleW9yJykge1xuICAgICAgY29uc3QgYWN0aXZlQmVsdFBvZHMgPSB0aGlzLnBvZHMuZmlsdGVyKChwKSA9PiBwLnN0YXRlID09PSAnYmVsdCcgJiYgIXAuaXNEZW1vKTtcbiAgICAgIGNvbnN0IG1pblNwYWNpbmcgPSBNYXRoLm1heCgxNTAsICh0aGlzLmJlbHRSaWdodCAtIHRoaXMuYmVsdExlZnQpICogMC4yOCk7XG4gICAgICBjb25zdCBsZWZ0bW9zdFggPSBhY3RpdmVCZWx0UG9kcy5yZWR1Y2UoKGFjYywgcCkgPT4gTWF0aC5taW4oYWNjLCBwLngpLCBJbmZpbml0eSk7XG5cbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmIChcbiAgICAgICAgKGFjdGl2ZUJlbHRQb2RzLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnNwYXduVGltZXIgPD0gMC4zKSB8fFxuICAgICAgICAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiZcbiAgICAgICAgICBhY3RpdmVCZWx0UG9kcy5sZW5ndGggPCAzICYmXG4gICAgICAgICAgbGVmdG1vc3RYID4gdGhpcy5iZWx0TGVmdCArIG1pblNwYWNpbmcpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5jcmVhdGVQb2RFbnRpdHkodGhpcy5waWNrTmV4dE1pc3Npb24oKSwgMC4wMiwgZmFsc2UpO1xuICAgICAgICB0aGlzLnNwYXduVGltZXIgPSBNYXRoLm1heCgyLjcsIDQuOCAtICh0aGlzLnNoaWZ0TGV2ZWwgLSAxKSAqIDAuMzIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZUJpbiA9IHRoaXMuYmluVmlzdWFsc1t0aGlzLmFjdGl2ZUdhdGVJbmRleF07XG4gICAgY29uc3QgYWN0aXZlVW5sb2NrZWQgPSBhY3RpdmVCaW4gJiYgdGhpcy51bmxvY2tlZFNldC5oYXMoYWN0aXZlQmluLmNoZW1JZCk7XG5cbiAgICAvLyBVcGRhdGUgcG9kc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBvZHNbaV07XG5cbiAgICAgIGlmIChwLnN0YXRlID09PSAnYmVsdCcpIHtcbiAgICAgICAgY29uc3QgcHJldlggPSBwLng7XG4gICAgICAgIHAueCArPSBkdCAqIGNsYW1wZWRTcGVlZCAqIHAuc3BlZWRCb29zdDtcbiAgICAgICAgcC55ID0gdGhpcy5iZWx0WTtcbiAgICAgICAgcC5jb250YWluZXIuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHBvZCBjcm9zc2VkIHRoZSBhY3RpdmUgb3BlbiBnYXRlXG4gICAgICAgIGlmIChcbiAgICAgICAgICBhY3RpdmVVbmxvY2tlZCAmJlxuICAgICAgICAgIGFjdGl2ZUJpbiAmJlxuICAgICAgICAgIHByZXZYIDw9IGFjdGl2ZUJpbi54ICsgMTIgJiZcbiAgICAgICAgICBwLnggPj0gYWN0aXZlQmluLnggLSAxMFxuICAgICAgICApIHtcbiAgICAgICAgICBwLnN0YXRlID0gJ2RpdmVydGluZyc7XG4gICAgICAgICAgcC50YXJnZXRCaW5JbmRleCA9IGFjdGl2ZUJpbi5pbmRleDtcbiAgICAgICAgICBwLnggPSBhY3RpdmVCaW4ueDtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Qb2REaXZlcnRTdGFydCgpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgcG9kIHJlYWNoZWQgZW5kIG9mIGJlbHQgKG92ZXJmbG93ISlcbiAgICAgICAgaWYgKHAueCA+PSB0aGlzLmJlbHRSaWdodCAtIDE2KSB7XG4gICAgICAgICAgcC5zdGF0ZSA9ICdvdmVyZmxvdyc7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0Q2hlbSA9IHAubWlzc2lvbi50YXJnZXRDaGVtaXN0cnk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUG9kU29ydGVkKHAubWlzc2lvbiwgdGFyZ2V0Q2hlbSwgZmFsc2UsIHRydWUpO1xuICAgICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nTGFiZWwocC54IC0gMjQsIHAueSAtIDI0LCAnTUlTU0VEIScsICcjZjg3MTcxJyk7XG4gICAgICAgICAgcC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMucG9kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocC5zdGF0ZSA9PT0gJ2RpdmVydGluZycpIHtcbiAgICAgICAgY29uc3QgYnYgPSB0aGlzLmJpblZpc3VhbHNbcC50YXJnZXRCaW5JbmRleF07XG4gICAgICAgIGlmICghYnYpIHtcbiAgICAgICAgICBwLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5wb2RzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBwLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIocC54LCBidi54LCBNYXRoLm1pbigxLCBkdCAqIDE2KSk7XG4gICAgICAgIHAueSArPSBkdCAqIDMxMDtcbiAgICAgICAgcC5jb250YWluZXIuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuXG4gICAgICAgIGlmIChwLnkgPj0gYnYueSAtIGJ2LmggKiAwLjE0KSB7XG4gICAgICAgICAgY29uc3QgY29ycmVjdCA9IHAubWlzc2lvbi50YXJnZXRDaGVtaXN0cnkgPT09IGJ2LmNoZW1JZDtcbiAgICAgICAgICBpZiAoY29ycmVjdCkge1xuICAgICAgICAgICAgdGhpcy5wdWxzZUJpblN1Y2Nlc3MoYnYuY2hlbUlkKTtcbiAgICAgICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nTGFiZWwoYnYueCwgYnYueSAtIGJ2LmggKiAwLjM1LCAnKzI1IEJQIFx1MjcxMycsICcjNGFkZTgwJyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMucHVsc2VCaW5FcnJvcihidi5jaGVtSWQpO1xuICAgICAgICAgICAgdGhpcy5zaG93RmxvYXRpbmdMYWJlbChidi54LCBidi55IC0gYnYuaCAqIDAuMzUsICdNSVNNQVRDSCBcdTI3MTcnLCAnI2Y4NzE3MScpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Qb2RTb3J0ZWQocC5taXNzaW9uLCBidi5jaGVtSWQsIGNvcnJlY3QsIGZhbHNlKTtcbiAgICAgICAgICBwLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5wb2RzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhpZ2hsaWdodCBsZWFkaW5nIHBvZCB3aXRoIGN5YW4gZm9jdXMgcmluZ1xuICAgIGNvbnN0IGxlYWQgPSB0aGlzLmdldExlYWRpbmdCZWx0UG9kKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9kcykge1xuICAgICAgcC5yaW5nLmNsZWFyKCk7XG4gICAgICBpZiAobGVhZCAmJiBwLnVpZCA9PT0gbGVhZC51aWQpIHtcbiAgICAgICAgY29uc3QgciA9IE1hdGgubWluKHRoaXMuYmVsdEggKiAwLjQ4LCAzMik7XG4gICAgICAgIHAucmluZy5saW5lU3R5bGUoMi41LCAweDM4YmRmOCwgMC45Mik7XG4gICAgICAgIHAucmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVMZWFkaW5nUG9kQ2FsbGJhY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGVhZGluZ1BvZENhbGxiYWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGxlYWQgPSB0aGlzLmdldExlYWRpbmdCZWx0UG9kKCk7XG4gICAgY29uc3QgdWlkID0gbGVhZCA/IGxlYWQudWlkIDogLTE7XG4gICAgaWYgKHVpZCAhPT0gdGhpcy5sYXN0TGVhZGluZ1VpZCkge1xuICAgICAgdGhpcy5sYXN0TGVhZGluZ1VpZCA9IHVpZDtcbiAgICAgIGlmIChsZWFkKSB7XG4gICAgICAgIGNvbnN0IHByb2dyZXNzID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgICAgKGxlYWQueCAtIHRoaXMuYmVsdExlZnQpIC8gTWF0aC5tYXgoMSwgdGhpcy5iZWx0UmlnaHQgLSB0aGlzLmJlbHRMZWZ0KSxcbiAgICAgICAgICAwLFxuICAgICAgICAgIDEsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkxlYWRpbmdQb2RDaGFuZ2VkKHtcbiAgICAgICAgICB1aWQ6IGxlYWQudWlkLFxuICAgICAgICAgIG1pc3Npb246IGxlYWQubWlzc2lvbixcbiAgICAgICAgICB4OiBsZWFkLngsXG4gICAgICAgICAgcHJvZ3Jlc3MsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uTGVhZGluZ1BvZENoYW5nZWQobnVsbCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ0hFTUlTVFJJRVMsXG4gIENIRU1JU1RSWV9CWV9JRCxcbiAgR0xPU1NBUlksXG59IGZyb20gJy4uL2RhdGEvY2hlbWlzdHJpZXMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVQb2RJbmZvLFxuICBCbGFja291dFNjZW5hcmlvLFxuICBDaGVtaXN0cnlEZWYsXG4gIENoZW1pc3RyeUlkLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEFjdGlvbnMge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uT3BlbkxhYjogKCkgPT4gdm9pZDtcbiAgb25PcGVuR2xvc3Nhcnk6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VNb2RhbDogKCkgPT4gdm9pZDtcbiAgb25VbmxvY2tDaGVtaXN0cnk6IChjaGVtSWQ6IENoZW1pc3RyeUlkKSA9PiB2b2lkO1xuICBvblRyeUJsYWNrb3V0U3dhcDogKGNoZW1JZDogQ2hlbWlzdHJ5SWQpID0+IHZvaWQ7XG4gIG9uRmluaXNoQmxhY2tvdXQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydEdhbWU6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3Rpb25zOiBIdWRBY3Rpb25zO1xuXG4gIHByaXZhdGUgaHVkVG9wRWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlFbCE6IEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEVsITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxIb3N0RWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgaXNNdXRlZCA9IGZhbHNlO1xuXG4gIC8vIEJsYWNrb3V0IFVJIHN0YXRlXG4gIHByaXZhdGUgYWN0aXZlQmxhY2tvdXQ6IEJsYWNrb3V0U2NlbmFyaW8gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBibGFja291dFRyaWVkV3JvbmcgPSBuZXcgU2V0PENoZW1pc3RyeUlkPigpO1xuICBwcml2YXRlIGJsYWNrb3V0UmVzdG9yZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBibGFja291dE1ldGVyUGN0ID0gODtcbiAgcHJpdmF0ZSBibGFja291dEZlZWRiYWNrID0gJyc7XG4gIHByaXZhdGUgYmxhY2tvdXRGZWVkYmFja1R5cGU6ICduZXV0cmFsJyB8ICd3cm9uZycgfCAncmlnaHQnID0gJ25ldXRyYWwnO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBhY3Rpb25zOiBIdWRBY3Rpb25zKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICBCb29sZWFuKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMpO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9ICcnO1xuXG4gICAgdGhpcy5odWRUb3BFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuaHVkVG9wRWwuY2xhc3NOYW1lID0gJ2h1ZC10b3AnO1xuICAgIHRoaXMuaHVkVG9wRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcblxuICAgIHRoaXMudGVsZW1ldHJ5RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnRlbGVtZXRyeUVsLmNsYXNzTmFtZSA9ICd0ZWxlbWV0cnktYmFyJztcbiAgICB0aGlzLnRlbGVtZXRyeUVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG5cbiAgICB0aGlzLnRvYXN0RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NOYW1lID0gJ3NvcnQtdG9hc3QnO1xuXG4gICAgdGhpcy50dXRvcmlhbEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy50dXRvcmlhbEVsLmNsYXNzTmFtZSA9ICd0dXRvcmlhbC1jYXJkIGludGVyYWN0aXZlJztcbiAgICB0aGlzLnR1dG9yaWFsRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLnR1dG9yaWFsRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4gZS5zdG9wUHJvcGFnYXRpb24oKSk7XG5cbiAgICB0aGlzLm1vZGFsSG9zdEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG5cbiAgICB0aGlzLnJvb3QuYXBwZW5kKFxuICAgICAgdGhpcy5odWRUb3BFbCxcbiAgICAgIHRoaXMudGVsZW1ldHJ5RWwsXG4gICAgICB0aGlzLnRvYXN0RWwsXG4gICAgICB0aGlzLnR1dG9yaWFsRWwsXG4gICAgICB0aGlzLm1vZGFsSG9zdEVsLFxuICAgICk7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNNdXRlZCA9IG11dGVkO1xuICB9XG5cbiAgcmVuZGVySHVkKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCwgbGVhZGluZ1BvZDogQWN0aXZlUG9kSW5mbyB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93SHVkID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3BFbC5zdHlsZS5kaXNwbGF5ID0gc2hvd0h1ZCA/ICdmbGV4JyA6ICdub25lJztcbiAgICB0aGlzLnRlbGVtZXRyeUVsLnN0eWxlLmRpc3BsYXkgPVxuICAgICAgc2hvd0h1ZCAmJiAoc3RhdGUucGhhc2UgPT09ICdjb252ZXlvcicgfHwgc3RhdGUucGhhc2UgPT09ICd0dXRvcmlhbCcpID8gJ2dyaWQnIDogJ25vbmUnO1xuXG4gICAgaWYgKCFzaG93SHVkKSByZXR1cm47XG5cbiAgICBjb25zdCBuZXh0TG9ja2VkID0gQ0hFTUlTVFJJRVMuZmluZCgoYykgPT4gIXN0YXRlLnVubG9ja2VkQ2hlbWlzdHJpZXMuaW5jbHVkZXMoYy5pZCkpO1xuICAgIGNvbnN0IGNhblVubG9ja05vdyA9IEJvb2xlYW4obmV4dExvY2tlZCAmJiBzdGF0ZS5ibHVlcHJpbnRQb2ludHMgPj0gbmV4dExvY2tlZC51bmxvY2tDb3N0QnApO1xuICAgIGNvbnN0IHdpbmRXYXJuID0gc3RhdGUud2luZENhbG1Db3VudGRvd24gPD0gMiAmJiBzdGF0ZS51bmxvY2tlZENoZW1pc3RyaWVzLmxlbmd0aCA+PSAzO1xuXG4gICAgdGhpcy5odWRUb3BFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNoaXBcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImxhYmVsXCI+U2NvcmU8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2YWx1ZVwiPiR7c3RhdGUuc2NvcmV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcCBicFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGFiZWxcIj5CbHVlcHJpbnQgQlA8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2YWx1ZVwiPiR7c3RhdGUuYmx1ZXByaW50UG9pbnRzfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNoaXAgbGl2ZXMgJHtzdGF0ZS5saXZlcyA8PSAxID8gJ2xvdycgOiAnJ31cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImxhYmVsXCI+R3JpZDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInZhbHVlXCI+JHsnXHUyNkExJy5yZXBlYXQoTWF0aC5tYXgoMCwgc3RhdGUubGl2ZXMpKX0keydcdTAwQjcnLnJlcGVhdChNYXRoLm1heCgwLCBzdGF0ZS5tYXhMaXZlcyAtIHN0YXRlLmxpdmVzKSl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcCB3aW5kICR7d2luZFdhcm4gPyAnd2FybmluZycgOiAnJ31cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImxhYmVsXCI+V2luZDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInZhbHVlXCI+JHt3aW5kV2FybiA/ICdMVUxMIFNPT04hJyA6ICdTdGVhZHknfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zbSAke2NhblVubG9ja05vdyA/ICdidG4tYW1iZXInIDogJyd9XCIgZGF0YS1hY3Rpb249XCJsYWJcIj5cbiAgICAgICAgICAke2NhblVubG9ja05vdyA/ICdcdTI2MDUgVW5sb2NrIScgOiAnTGFiJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtXCIgZGF0YS1hY3Rpb249XCJnbG9zc2FyeVwiPkd1aWRlPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtXCIgZGF0YS1hY3Rpb249XCJtdXRlXCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBNdXRlXCI+XG4gICAgICAgICAgJHt0aGlzLmlzTXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmh1ZFRvcEVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImxhYlwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbk9wZW5MYWIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZFRvcEVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImdsb3NzYXJ5XCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uT3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRUb3BFbC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJtdXRlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJUZWxlbWV0cnkobGVhZGluZ1BvZCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRlbGVtZXRyeShsZWFkaW5nUG9kOiBBY3RpdmVQb2RJbmZvIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghbGVhZGluZ1BvZCkge1xuICAgICAgdGhpcy50ZWxlbWV0cnlFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktbGVmdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnkta2lja2VyXCI+Q29udmV5b3IgU2Nhbm5lcjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktdGl0bGVcIj5Bd2FpdGluZyBOZXh0IFN0b3JhZ2UgTWlzc2lvblx1MjAyNjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktZGVzY1wiPiR7XG4gICAgICAgICAgICB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICAgICAgICA/ICdUYXAgYW55IHVubG9ja2VkIGJhdHRlcnkgYmluIGJlbG93IHRvIHN3aW5nIGl0cyBzb3J0ZXIgZ2F0ZSBvcGVuLidcbiAgICAgICAgICAgICAgOiAnQ2xpY2sgYSBiaW4gb3IgcHJlc3MgMVx1MjAxMzUgLyBBcnJvdyBrZXlzIHRvIHN3aXRjaCBnYXRlcy4gUHJlc3MgU3BhY2UgdG8gYm9vc3QgcG9kLidcbiAgICAgICAgICB9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWdhdWdlc1wiPlxuICAgICAgICAgICR7dGhpcy5nYXVnZUh0bWwoJ0VuZXJneSBEZW5zaXR5JywgJ1x1MjAxNCcsIDAsICcjMzhiZGY4Jyl9XG4gICAgICAgICAgJHt0aGlzLmdhdWdlSHRtbCgnTG93IEN5Y2xlIENvc3QnLCAnXHUyMDE0JywgMCwgJyMxNGI4YTYnKX1cbiAgICAgICAgICAke3RoaXMuZ2F1Z2VIdG1sKCdBYnVuZGFuY2UnLCAnXHUyMDE0JywgMCwgJyMyMmM1NWUnKX1cbiAgICAgICAgICAke3RoaXMuZ2F1Z2VIdG1sKCdEdXJhdGlvbicsICdcdTIwMTQnLCAwLCAnI2Y1OWUwYicpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbSA9IGxlYWRpbmdQb2QubWlzc2lvbjtcbiAgICB0aGlzLnRlbGVtZXRyeUVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktbGVmdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWtpY2tlclwiPkluY29taW5nIE1pc3Npb24gUG9kPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktdGl0bGVcIj4ke20udGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktZGVzY1wiPiR7bS5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1nYXVnZXNcIj5cbiAgICAgICAgJHt0aGlzLmdhdWdlSHRtbCgnRW5lcmd5IERlbnNpdHknLCBtLmVuZXJneURlbnNpdHlOZWVkID49IDgwID8gJ0hpZ2gnIDogbS5lbmVyZ3lEZW5zaXR5TmVlZCA+PSA1MCA/ICdNaWQnIDogJ0xvdycsIG0uZW5lcmd5RGVuc2l0eU5lZWQsICcjMzhiZGY4Jyl9XG4gICAgICAgICR7dGhpcy5nYXVnZUh0bWwoJ0xvdyBDeWNsZSBDb3N0JywgbS5jeWNsZUNvc3ROZWVkID49IDgwID8gJ0J1ZGdldCcgOiAnU3RhbmRhcmQnLCBtLmN5Y2xlQ29zdE5lZWQsICcjMTRiOGE2Jyl9XG4gICAgICAgICR7dGhpcy5nYXVnZUh0bWwoJ0FidW5kYW5jZScsIG0uYWJ1bmRhbmNlTmVlZCA+PSA4NSA/ICdWZXJ5IEhpZ2gnIDogJ01vZGVyYXRlJywgbS5hYnVuZGFuY2VOZWVkLCAnIzIyYzU1ZScpfVxuICAgICAgICAke3RoaXMuZ2F1Z2VIdG1sKCdEdXJhdGlvbicsIG0uZHVyYXRpb25EaXNwbGF5LCBtLmR1cmF0aW9uTmVlZCwgJyNmNTllMGInKX1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGdhdWdlSHRtbChsYWJlbDogc3RyaW5nLCB2YWxUZXh0OiBzdHJpbmcsIHBjdDogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdhdWdlLXJvd1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZy1uYW1lXCI+JHtsYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnLXZhbFwiPiR7dmFsVGV4dH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtdHJhY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JTsgYmFja2dyb3VuZDoke2NvbG9yfTtcIj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZ29vZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9IGBzb3J0LXRvYXN0IHZpc2libGUgJHtnb29kID8gJ2dvb2QnIDogJ2JhZCd9YDtcbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICByZW5kZXJUdXRvcmlhbChzdGVwOiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHN0ZXAgPT09IG51bGwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudHV0b3JpYWxFbC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIGNvbnN0IGlucHV0VGlwID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcCB0aGUgPHN0cm9uZz5MaXRoaXVtLUlvbiAoMSk8L3N0cm9uZz4gYmluJ1xuICAgICAgOiAnQ2xpY2sgPHN0cm9uZz5MaXRoaXVtLUlvbiAoMSk8L3N0cm9uZz4gb3IgcHJlc3Mga2V5IDxzdHJvbmc+MTwvc3Ryb25nPic7XG5cbiAgICBpZiAoc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbEVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWhlYWRlclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHV0b3JpYWwtc3RlcC1iYWRnZVwiPlRVVE9SSUFMIFx1MDBCNyBTVEVQIDEgLyAzPC9zcGFuPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtXCIgZGF0YS1hY3Rpb249XCJza2lwXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWJvZHlcIj5cbiAgICAgICAgICBXZWxjb21lLCBFbmVyZ3kgQXJjaGl0ZWN0ISBMb29rIGF0IHRoZSA8c3Ryb25nPkluY29taW5nIE1pc3Npb24gUG9kPC9zdHJvbmc+IHNjYW5uZXIgYWJvdmU6XG4gICAgICAgICAgYSA8c3Ryb25nPkxvbmctUmFuZ2UgRVYgU2VkYW48L3N0cm9uZz4gbmVlZHMgaGlnaCA8c3Ryb25nPkVuZXJneSBEZW5zaXR5PC9zdHJvbmc+IChsb3RzIG9mIHBvd2VyIGluIGEgbGlnaHQsIGNvbXBhY3QgcGFjaykgZm9yIDxzdHJvbmc+Mlx1MjAxMzQgaG91cnM8L3N0cm9uZz4uXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjp2YXIoLS10ZXh0LW11dGVkKTtcIj5ObyBzaW5nbGUgYmF0dGVyeSBmaXRzIGV2ZXJ5IGpvYiE8L3NwYW4+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwibmV4dFwiPk5leHQ6IEFpbSBHYXRlIFx1MjE5MjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtaGVhZGVyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0dXRvcmlhbC1zdGVwLWJhZGdlXCI+VFVUT1JJQUwgXHUwMEI3IFNURVAgMiAvIDM8L3NwYW4+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc21cIiBkYXRhLWFjdGlvbj1cInNraXBcIj5Ta2lwPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYm9keVwiPlxuICAgICAgICAgICR7aW5wdXRUaXB9IHRvIHN3aW5nIGl0cyBnbG93aW5nIGRpdmVydGVyIGFybSBhY3Jvc3MgdGhlIGJlbHQuXG4gICAgICAgICAgQ29tcGFyZSA8c3Ryb25nPkxpdGhpdW0tSW9uIChVbHRyYS1MaWdodCwgMVx1MjAxMzQgaHJzKTwvc3Ryb25nPiB2cy4gPHN0cm9uZz5Tb2RpdW0tSW9uIChMb3cgQ29zdCwgMlx1MjAxMzYgaHJzKTwvc3Ryb25nPiFcbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1mb290ZXJcIj5cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOnZhcigtLWFjY2VudC1jeWFuKTtcIj5XYWl0aW5nIGZvciBHYXRlIDEgKExpdGhpdW0tSW9uKVx1MjAyNjwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJuZXh0XCI+U2VsZWN0IEdhdGUgMTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1oZWFkZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtYmFkZ2VcIj5UVVRPUklBTCBcdTAwQjcgU1RFUCAzIC8gMzwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zbVwiIGRhdGEtYWN0aW9uPVwic2tpcFwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1ib2R5XCI+XG4gICAgICAgICAgQXdlc29tZSEgV2F0Y2ggdGhlIEVWIHBvZCBnbGlkZSBpbnRvIDxzdHJvbmc+TGl0aGl1bS1Jb24gKDEpPC9zdHJvbmc+IHRvIGVhcm4gPHN0cm9uZz5CbHVlcHJpbnQgUG9pbnRzIChCUCk8L3N0cm9uZz4uXG4gICAgICAgICAgU3BlbmQgQlAgdG8gdW5sb2NrIGdyaWQtc2NhbGUgPHN0cm9uZz5QdW1wZWQgSHlkcm88L3N0cm9uZz4sIDxzdHJvbmc+SXJvbi1BaXI8L3N0cm9uZz4sIGFuZCA8c3Ryb25nPlRoZXJtYWwgU2FuZDwvc3Ryb25nPiFcbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1mb290ZXJcIj5cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOnZhcigtLWFjY2VudC1lbWVyYWxkKTtcIj5Tb3J0aW5nIGZpcnN0IG1pc3Npb24gcG9kXHUyMDI2PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPjwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIHRoaXMudHV0b3JpYWxFbC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJza2lwXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy50dXRvcmlhbEVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cIm5leHRcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25UdXRvcmlhbE5leHQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNob3dUaXRsZU92ZXJsYXkoaGlnaFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLm1vZGFsSG9zdEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWJhZGdlXCI+Q2xpbWF0ZSAmYW1wOyBDbGVhbi1UZWNoIFNpbXVsYXRpb248L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+R1JJRCBDSEVNSVNUUlkgU09SVEVSPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgTm8gc2luZ2xlIGJhdHRlcnkgZml0cyBldmVyeSBqb2IhIFJvdXRlIEVWcywgY2l0eSBidXNlcywgYW5kIG11bHRpLWRheSB3ZWF0aGVyIGx1bGxzIHRvIHRoZSBpZGVhbCBzdG9yYWdlIGNoZW1pc3RyeVx1MjAxNGFuZCByZXNjdWUgdGhlIGNpdHkgZ3JpZCB3aGVuIHJvbGxpbmcgd2luZCBsdWxscyBzdHJpa2UuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVtLXByZXZpZXctcm93XCI+XG4gICAgICAgICAgICAke0NIRU1JU1RSSUVTLm1hcChcbiAgICAgICAgICAgICAgKGMpID0+IGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoZW0tcGlsbFwiPlxuICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtjLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke2Muc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+YCxcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGhpZ2hTY29yZSA+IDBcbiAgICAgICAgICAgICAgPyBgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Zm9udC1zaXplOjEzcHg7Y29sb3I6dmFyKC0tYWNjZW50LWN5YW4pO1wiPkJFU1QgQVJDSElURUNUIFNDT1JFOiAke2hpZ2hTY29yZX08L2Rpdj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO2dhcDoxMHB4O21hcmdpbi10b3A6NHB4O1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwic3RhcnRcIiBzdHlsZT1cInBhZGRpbmc6MTJweCAyOHB4O2ZvbnQtc2l6ZToxNnB4O1wiPlxuICAgICAgICAgICAgICBTdGFydCBTaGlmdFxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxIb3N0RWwucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwic3RhcnRcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNob3dDaGVtaXN0cnlFeHBsYWluZXIoY2hlbTogQ2hlbWlzdHJ5RGVmLCBzdWJ0aXRsZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEhvc3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtzdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NoZW0ubmFtZX0gKCR7Y2hlbS5kdXJhdGlvbkxhYmVsfSk8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtYmFkZ2VcIj5LRVkgJHtjaGVtLmtleU51bWJlcn08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV4cGxhaW5lci1oZXJvXCI+XG4gICAgICAgICAgICA8aW1nIHNyYz1cIiR7Y2hlbS5zcHJpdGVQYXRofVwiIGFsdD1cIiR7Y2hlbS5uYW1lfVwiIC8+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjE0LjVweDtsaW5lLWhlaWdodDoxLjQyO21hcmdpbi1ib3R0b206NnB4O1wiPiR7Y2hlbS5wbGFpblN1bW1hcnl9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4O2NvbG9yOnZhcigtLWFjY2VudC1jeWFuKTtcIj48c3Ryb25nPkJlc3QgRm9yOjwvc3Ryb25nPiAke2NoZW0ucmVhbFdvcmxkVXNlfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYWluLWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5QbGFpbi1MYW5ndWFnZSBUZXJtIFx1MjAxNCAke2NoZW0ua2V5VGVybX06PC9zdHJvbmc+ICR7Y2hlbS5rZXlUZXJtRGVmfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwiY2xvc2VcIj5Hb3QgSXQgXHUyMDE0IENvbnRpbnVlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsSG9zdEVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImNsb3NlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQ2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgc2hvd0xhYk1vZGFsKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxIb3N0RWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkJsdWVwcmludCBVcGdyYWRlIExhYjwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkJhdHRlcnkgUG9ydGZvbGlvICgke3N0YXRlLmJsdWVwcmludFBvaW50c30gQlApPC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc21cIiBkYXRhLWFjdGlvbj1cImNsb3NlXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWxpc3RcIj5cbiAgICAgICAgICAgICR7Q0hFTUlTVFJJRVMubWFwKChjKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IHVubG9ja2VkID0gc3RhdGUudW5sb2NrZWRDaGVtaXN0cmllcy5pbmNsdWRlcyhjLmlkKTtcbiAgICAgICAgICAgICAgY29uc3QgY2FuQnV5ID0gIXVubG9ja2VkICYmIHN0YXRlLmJsdWVwcmludFBvaW50cyA+PSBjLnVubG9ja0Nvc3RCcDtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWl0ZW1cIj5cbiAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtjLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYWItaW5mb1wiPlxuICAgICAgICAgICAgICAgICAgICA8aDQ+JHtjLmtleU51bWJlcn0uICR7Yy5uYW1lfSA8c3BhbiBzdHlsZT1cImNvbG9yOiR7Yy5hY2NlbnRIZXh9O2ZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Zm9udC1zaXplOjEycHg7XCI+XHUwMEI3ICR7Yy5kdXJhdGlvbkxhYmVsfTwvc3Bhbj48L2g0PlxuICAgICAgICAgICAgICAgICAgICA8cD4ke2MucGxhaW5TdW1tYXJ5fTwvcD5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgICB1bmxvY2tlZFxuICAgICAgICAgICAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJ0dXRvcmlhbC1zdGVwLWJhZGdlXCIgc3R5bGU9XCJjb2xvcjojNGFkZTgwO2JvcmRlci1jb2xvcjojNGFkZTgwO1wiPkFDVElWRTwvc3Bhbj5gXG4gICAgICAgICAgICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zbSAke2NhbkJ1eSA/ICdidG4tYW1iZXInIDogJyd9XCIgZGF0YS11bmxvY2s9XCIke2MuaWR9XCIgJHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjYW5CdXkgPyAnJyA6ICdkaXNhYmxlZCdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgfT4ke2NhbkJ1eSA/IGBVbmxvY2sgJHtjLnVubG9ja0Nvc3RCcH0gQlBgIDogYCR7Yy51bmxvY2tDb3N0QnB9IEJQYH08L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxIb3N0RWwucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwiY2xvc2VcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25DbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbEhvc3RFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdW5sb2NrXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnVubG9jayBhcyBDaGVtaXN0cnlJZDtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uVW5sb2NrQ2hlbWlzdHJ5KGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgc2hvd0dsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEhvc3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+S1x1MjAxMzEyIFBsYWluLUxhbmd1YWdlIEZpZWxkIEd1aWRlPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+RW5lcmd5IFN0b3JhZ2UgVGVybXM8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zbVwiIGRhdGEtYWN0aW9uPVwiY2xvc2VcIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+XG4gICAgICAgICAgICAke0dMT1NTQVJZLm1hcChcbiAgICAgICAgICAgICAgKGcpID0+IGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICAgICAgICA8aDQ+JHtnLnRlcm19PC9oND5cbiAgICAgICAgICAgICAgICA8cD4ke2cucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICAgICAgICA8cCBzdHlsZT1cImNvbG9yOnZhcigtLWFjY2VudC1jeWFuKTtmb250LXNpemU6MTJweDtcIj5cdUQ4M0RcdURDQTEgJHtnLnJlYWxXb3JsZFRpcH08L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYCxcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsSG9zdEVsLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cImNsb3NlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQ2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRCbGFja291dE1vZGFsKHNjZW5hcmlvOiBCbGFja291dFNjZW5hcmlvLCB1bmxvY2tlZDogQ2hlbWlzdHJ5SWRbXSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQmxhY2tvdXQgPSBzY2VuYXJpbztcbiAgICB0aGlzLmJsYWNrb3V0VHJpZWRXcm9uZy5jbGVhcigpO1xuICAgIHRoaXMuYmxhY2tvdXRSZXN0b3JlZCA9IGZhbHNlO1xuICAgIHRoaXMuYmxhY2tvdXRNZXRlclBjdCA9IDg7XG4gICAgdGhpcy5ibGFja291dEZlZWRiYWNrID1cbiAgICAgICdEaWFnbm9zZSB3aHkgdGhlIGJhY2t1cCBmYWlsZWQsIHRoZW4gc3dhcCBpbiBhIGNoZW1pc3RyeSB0aGF0IGNhbiBjb3ZlciB0aGUgZnVsbCBkdXJhdGlvbiEnO1xuICAgIHRoaXMuYmxhY2tvdXRGZWVkYmFja1R5cGUgPSAnbmV1dHJhbCc7XG4gICAgdGhpcy5yZW5kZXJCbGFja291dE1vZGFsKHVubG9ja2VkKTtcbiAgfVxuXG4gIHVwZGF0ZUJsYWNrb3V0QXR0ZW1wdChcbiAgICBjaGVtSWQ6IENoZW1pc3RyeUlkLFxuICAgIHN1Y2Nlc3M6IGJvb2xlYW4sXG4gICAgZmVlZGJhY2s6IHN0cmluZyxcbiAgICB1bmxvY2tlZDogQ2hlbWlzdHJ5SWRbXSxcbiAgKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUJsYWNrb3V0KSByZXR1cm47XG4gICAgaWYgKHN1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuYmxhY2tvdXRSZXN0b3JlZCA9IHRydWU7XG4gICAgICB0aGlzLmJsYWNrb3V0TWV0ZXJQY3QgPSAxMDA7XG4gICAgICB0aGlzLmJsYWNrb3V0RmVlZGJhY2sgPSBmZWVkYmFjaztcbiAgICAgIHRoaXMuYmxhY2tvdXRGZWVkYmFja1R5cGUgPSAncmlnaHQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJsYWNrb3V0VHJpZWRXcm9uZy5hZGQoY2hlbUlkKTtcbiAgICAgIHRoaXMuYmxhY2tvdXRNZXRlclBjdCA9IE1hdGgubWluKDQ0LCAxOCArIHRoaXMuYmxhY2tvdXRUcmllZFdyb25nLnNpemUgKiA5KTtcbiAgICAgIHRoaXMuYmxhY2tvdXRGZWVkYmFjayA9IGZlZWRiYWNrO1xuICAgICAgdGhpcy5ibGFja291dEZlZWRiYWNrVHlwZSA9ICd3cm9uZyc7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyQmxhY2tvdXRNb2RhbCh1bmxvY2tlZCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJsYWNrb3V0TW9kYWwodW5sb2NrZWQ6IENoZW1pc3RyeUlkW10pOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5hY3RpdmVCbGFja291dDtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBmYWlsZWRDaGVtID0gQ0hFTUlTVFJZX0JZX0lEW3MuZmFpbGVkQ2hlbWlzdHJ5XTtcblxuICAgIHRoaXMubW9kYWxIb3N0RWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGJsYWNrb3V0LWNhcmQgJHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgPyAncmVzdG9yZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiIHN0eWxlPVwiY29sb3I6JHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgPyAndmFyKC0tYWNjZW50LWVtZXJhbGQpJyA6ICd2YXIoLS1hY2NlbnQtYW1iZXIpJ307XCI+XG4gICAgICAgICAgICAgICAgJHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgPyAnR1JJRCBSRVNUT1JFRCBcdTAwQjcgQkFDS1VQIE9OTElORScgOiAnXHUyNkEwIFJPTExJTkcgV0lORCBMVUxMIFx1MDBCNyBCTEFDS09VVCBSRVBBSVInfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3MudGl0bGV9PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0dXRvcmlhbC1zdGVwLWJhZGdlXCI+JHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgPyAnT05MSU5FJyA6ICdPRkZMSU5FJ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmxhY2tvdXQtYWxlcnQgJHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgPyAncmVzdG9yZWQnIDogJyd9XCI+XG4gICAgICAgICAgICA8c3Ryb25nPldlYXRoZXIgRXZlbnQ6PC9zdHJvbmc+ICR7cy53ZWF0aGVyRXZlbnR9PGJyIC8+XG4gICAgICAgICAgICA8c3Ryb25nPkZhaWx1cmUgRGlhZ25vc2lzOjwvc3Ryb25nPiAke3MuZmFpbGVkU3VtbWFyeX0gKEluc3RhbGxlZDogPHN0cm9uZz4ke2ZhaWxlZENoZW0ubmFtZX08L3N0cm9uZz4pPGJyIC8+XG4gICAgICAgICAgICA8c3Ryb25nPkdyaWQgUmVxdWlyZW1lbnQ6PC9zdHJvbmc+ICR7cy5yZXF1aXJlZER1cmF0aW9uTGFiZWx9XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicG93ZXItbWV0ZXItd3JhcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvd2VyLW1ldGVyLWhlYWRcIj5cbiAgICAgICAgICAgICAgPHNwYW4+Q0lUWSBHUklEIFBPV0VSIE1FVEVSPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBvd2VyLW1ldGVyLXBjdFwiPiR7dGhpcy5ibGFja291dE1ldGVyUGN0fSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3dlci1tZXRlci10cmFja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG93ZXItbWV0ZXItZmlsbCAkeyF0aGlzLmJsYWNrb3V0UmVzdG9yZWQgJiYgdGhpcy5ibGFja291dE1ldGVyUGN0ID4gMTAgPyAnc3B1dHRlcicgOiAnJ31cIlxuICAgICAgICAgICAgICAgICAgIHN0eWxlPVwid2lkdGg6JHt0aGlzLmJsYWNrb3V0TWV0ZXJQY3R9JTtcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWctZmVlZGJhY2sgJHt0aGlzLmJsYWNrb3V0RmVlZGJhY2tUeXBlfVwiPlxuICAgICAgICAgICAgJHt0aGlzLmJsYWNrb3V0RmVlZGJhY2t9XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3dhcC1ncmlkXCI+XG4gICAgICAgICAgICAke3VubG9ja2VkXG4gICAgICAgICAgICAgIC5tYXAoKGlkKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgYyA9IENIRU1JU1RSWV9CWV9JRFtpZF07XG4gICAgICAgICAgICAgICAgY29uc3QgaXNXcm9uZyA9IHRoaXMuYmxhY2tvdXRUcmllZFdyb25nLmhhcyhpZCk7XG4gICAgICAgICAgICAgICAgY29uc3QgaXNSaWdodCA9IHRoaXMuYmxhY2tvdXRSZXN0b3JlZCAmJiBzLnZhbGlkU29sdXRpb25zLmluY2x1ZGVzKGlkKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN3YXAtb3B0aW9uICR7aXNXcm9uZyA/ICd0cmllZC13cm9uZycgOiAnJ30gJHtpc1JpZ2h0ID8gJ3RyaWVkLXJpZ2h0JyA6ICcnfVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGRhdGEtc3dhcD1cIiR7aWR9XCIgJHt0aGlzLmJsYWNrb3V0UmVzdG9yZWQgfHwgaXNXcm9uZyA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtjLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzLW5hbWVcIj4ke2MubmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicy1kdXJcIj4ke2MuZHVyYXRpb25MYWJlbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgdGhpcy5ibGFja291dFJlc3RvcmVkXG4gICAgICAgICAgICAgID8gYDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWVtZXJhbGRcIiBkYXRhLWFjdGlvbj1cImZpbmlzaC1ibGFja291dFwiPlxuICAgICAgICAgICAgICAgICAgICAgR3JpZCBSZXN0b3JlZCEgKyR7cy5yZXdhcmRCcH0gQlAgXHUyMTkyXG4gICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbEhvc3RFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3dhcF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5zd2FwIGFzIENoZW1pc3RyeUlkO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25UcnlCbGFja291dFN3YXAoaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsSG9zdEVsXG4gICAgICAucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwiZmluaXNoLWJsYWNrb3V0XCJdJylcbiAgICAgID8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aXZlQmxhY2tvdXQgPSBudWxsO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25GaW5pc2hCbGFja291dCgpO1xuICAgICAgfSk7XG4gIH1cblxuICBzaG93R2FtZU92ZXJNb2RhbChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLm1vZGFsSG9zdEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWJhZGdlXCI+U2hpZnQgU3VtbWFyeTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJmb250LXNpemU6MzBweDtcIj5HUklEIFNISUZUIENPTVBMRVRFPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgR3JlYXQgd29yayBiYWxhbmNpbmcgc2hvcnQtZHVyYXRpb24gRVYgcGFja3MgYW5kIGxvbmctZHVyYXRpb24gZ3JpZCBzdG9yYWdlIVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRzXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwibGFiZWxcIj5TY29yZTwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbHVlXCI+JHtzdGF0ZS5zY29yZX08L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jaGlwIGJwXCI+PHNwYW4gY2xhc3M9XCJsYWJlbFwiPkJlc3Q8L3NwYW4+PHNwYW4gY2xhc3M9XCJ2YWx1ZVwiPiR7c3RhdGUuaGlnaFNjb3JlfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNoaXBcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+U29ydGVkPC9zcGFuPjxzcGFuIGNsYXNzPVwidmFsdWVcIj4ke3N0YXRlLnNvcnRlZENvdW50fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNoaXBcIj48c3BhbiBjbGFzcz1cImxhYmVsXCI+UmVwYWlyczwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbHVlXCI+JHtzdGF0ZS5ibGFja291dHNGaXhlZH08L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYWluLWJveFwiIHN0eWxlPVwidGV4dC1hbGlnbjpsZWZ0O1wiPlxuICAgICAgICAgICAgPHN0cm9uZz5LZXkgVGFrZWF3YXk6PC9zdHJvbmc+IExpZ2h0d2VpZ2h0IExpdGhpdW0tSW9uIHBvd2VycyBFVnMgJmFtcDsgcGhvbmVzLCBhYnVuZGFudCBTb2RpdW0tSW9uIHBvd2VycyBidWRnZXQgY2l0eSB0cmFuc2l0LCBQdW1wZWQgSHlkcm8gc2hpZnRzIGRhaWx5IHNvbGFyLCBhbmQgMTAwLWhvdXIgSXJvbi1BaXIgJmFtcDsgVGhlcm1hbCBTYW5kIGNhcnJ5IHdob2xlIGNpdGllcyB0aHJvdWdoIHdpbnRlciB3aW5kIGx1bGxzIVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmNlbnRlcjttYXJnaW4tdG9wOjRweDtcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInJlc3RhcnRcIiBzdHlsZT1cInBhZGRpbmc6MTJweCAyNnB4O2ZvbnQtc2l6ZToxNXB4O1wiPlxuICAgICAgICAgICAgICBQbGF5IEFnYWluXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxIb3N0RWwucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwicmVzdGFydFwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gIH1cblxuICBjbGVhck1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxIb3N0RWwuaW5uZXJIVE1MID0gJyc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMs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
