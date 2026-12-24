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

  // ../tmp/pf-build-phaser-shim-k8jToq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-k8jToq/phaser-global-shim.cjs"(exports, module) {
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

  // src/CircuitScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/quantum.ts
  var INV_SQRT2 = Math.SQRT1_2;
  function formatKet(index, numQubits) {
    return `|${index.toString(2).padStart(numQubits, "0")}\u27E9`;
  }
  function formatBitstring(index, numQubits) {
    return index.toString(2).padStart(numQubits, "0");
  }
  function computeDecoherence(temperatureMk) {
    if (temperatureMk <= 22) return 0;
    return Math.min(1, Math.max(0, (temperatureMk - 22) / 68));
  }
  function simulateCircuit(numQubits, numCols, gates, targetProbs, temperatureMk) {
    const dim = 1 << numQubits;
    const amps = new Array(dim);
    for (let i = 0; i < dim; i++) {
      amps[i] = { re: i === 0 ? 1 : 0, im: 0 };
    }
    for (let col = 0; col < numCols; col++) {
      const colGates = gates.filter((g) => g.col === col);
      for (const gate of colGates) {
        if (gate.type === "CNOT") {
          if (gate.targetQubit === void 0 || gate.targetQubit === gate.qubit) continue;
          const ctrlMask = 1 << numQubits - 1 - gate.qubit;
          const targMask = 1 << numQubits - 1 - gate.targetQubit;
          for (let i = 0; i < dim; i++) {
            if ((i & ctrlMask) !== 0 && (i & targMask) === 0) {
              const j = i | targMask;
              const tmp = amps[i];
              amps[i] = amps[j];
              amps[j] = tmp;
            }
          }
        } else {
          const mask = 1 << numQubits - 1 - gate.qubit;
          for (let i = 0; i < dim; i++) {
            if ((i & mask) !== 0) continue;
            const j = i | mask;
            const a = amps[i];
            const b = amps[j];
            if (gate.type === "H") {
              amps[i] = {
                re: (a.re + b.re) * INV_SQRT2,
                im: (a.im + b.im) * INV_SQRT2
              };
              amps[j] = {
                re: (a.re - b.re) * INV_SQRT2,
                im: (a.im - b.im) * INV_SQRT2
              };
            } else if (gate.type === "X") {
              amps[i] = { re: b.re, im: b.im };
              amps[j] = { re: a.re, im: a.im };
            } else if (gate.type === "Z") {
              amps[j] = { re: -b.re, im: -b.im };
            } else if (gate.type === "S") {
              amps[j] = { re: -b.im, im: b.re };
            }
          }
        }
      }
    }
    const decoherence = computeDecoherence(temperatureMk);
    const uniform = 1 / dim;
    const states = [];
    let l1Pure = 0;
    let l1Noisy = 0;
    for (let i = 0; i < dim; i++) {
      const a = amps[i];
      const pureProb = a.re * a.re + a.im * a.im;
      const prob = (1 - decoherence) * pureProb + decoherence * uniform;
      const phaseRad = pureProb > 1e-6 ? Math.atan2(a.im, a.re) : 0;
      const bits = formatBitstring(i, numQubits);
      const targetProb = targetProbs[bits] ?? 0;
      l1Pure += Math.abs(pureProb - targetProb);
      l1Noisy += Math.abs(prob - targetProb);
      states.push({
        index: i,
        label: formatKet(i, numQubits),
        amplitude: a,
        pureProb,
        prob,
        phaseRad,
        targetProb
      });
    }
    const pureFidelity = Math.max(0, Math.min(1, 1 - 0.5 * l1Pure));
    const fidelity = Math.max(0, Math.min(1, 1 - 0.5 * l1Noisy));
    const isAligned = pureFidelity >= 0.96 && fidelity >= 0.9;
    return {
      numQubits,
      states,
      fidelity,
      pureFidelity,
      decoherence,
      isAligned
    };
  }
  function simulateRailTelemetry(numQubits, numCols, gates) {
    const dim = 1 << numQubits;
    const amps = new Array(dim);
    for (let i = 0; i < dim; i++) {
      amps[i] = { re: i === 0 ? 1 : 0, im: 0 };
    }
    const telemetry = [];
    const capture = () => {
      const row = [];
      for (let q = 0; q < numQubits; q++) {
        const mask = 1 << numQubits - 1 - q;
        let p1 = 0;
        let hasNegOrImag = false;
        for (let i = 0; i < dim; i++) {
          const p = amps[i].re * amps[i].re + amps[i].im * amps[i].im;
          if ((i & mask) !== 0) {
            p1 += p;
            if (p > 0.01 && (amps[i].re < -0.05 || Math.abs(amps[i].im) > 0.05)) {
              hasNegOrImag = true;
            }
          }
        }
        row.push({
          probOne: p1,
          superposed: p1 > 0.05 && p1 < 0.95,
          phaseShifted: hasNegOrImag
        });
      }
      return row;
    };
    telemetry.push(capture());
    for (let col = 0; col < numCols; col++) {
      const colGates = gates.filter((g) => g.col === col);
      for (const gate of colGates) {
        if (gate.type === "CNOT") {
          if (gate.targetQubit === void 0 || gate.targetQubit === gate.qubit) continue;
          const ctrlMask = 1 << numQubits - 1 - gate.qubit;
          const targMask = 1 << numQubits - 1 - gate.targetQubit;
          for (let i = 0; i < dim; i++) {
            if ((i & ctrlMask) !== 0 && (i & targMask) === 0) {
              const j = i | targMask;
              const tmp = amps[i];
              amps[i] = amps[j];
              amps[j] = tmp;
            }
          }
        } else {
          const mask = 1 << numQubits - 1 - gate.qubit;
          for (let i = 0; i < dim; i++) {
            if ((i & mask) !== 0) continue;
            const j = i | mask;
            const a = amps[i];
            const b = amps[j];
            if (gate.type === "H") {
              amps[i] = { re: (a.re + b.re) * INV_SQRT2, im: (a.im + b.im) * INV_SQRT2 };
              amps[j] = { re: (a.re - b.re) * INV_SQRT2, im: (a.im - b.im) * INV_SQRT2 };
            } else if (gate.type === "X") {
              amps[i] = { re: b.re, im: b.im };
              amps[j] = { re: a.re, im: a.im };
            } else if (gate.type === "Z") {
              amps[j] = { re: -b.re, im: -b.im };
            } else if (gate.type === "S") {
              amps[j] = { re: -b.im, im: b.re };
            }
          }
        }
      }
      telemetry.push(capture());
    }
    return telemetry;
  }

  // src/CircuitScene.ts
  var CircuitScene = class extends import_phaser.default.Scene {
    hooks;
    bgImage;
    railGraphics;
    fxGraphics;
    slotContainer;
    gateContainer;
    labelContainer;
    level;
    gates = [];
    simResult;
    railTelemetry = [];
    temperatureMk = 15;
    selectedGate = "H";
    pendingCnot = null;
    highlightSlot = null;
    hoveredSlot = null;
    wavePackets = [];
    shockwaves = [];
    sparks = [];
    animTime = 0;
    // Computed board layout in screen coordinates
    board = {
      left: 120,
      right: 840,
      top: 150,
      bottom: 540,
      slotSize: 64,
      colXs: [],
      railYs: []
    };
    resizeHandler;
    constructor() {
      super({ key: "CircuitScene" });
    }
    setHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("bg_fridge", "assets/backgrounds/dilution_fridge.png");
      this.load.image("gate_H", "assets/sprites/gate_h.png");
      this.load.image("gate_Z", "assets/sprites/gate_z.png");
      this.load.image("gate_S", "assets/sprites/gate_z.png");
      this.load.image("gate_X", "assets/sprites/gate_x.png");
      this.load.image("gate_CNOT", "assets/sprites/gate_cnot.png");
    }
    create() {
      this.wavePackets = [];
      this.shockwaves = [];
      this.sparks = [];
      this.animTime = 0;
      this.hoveredSlot = null;
      this.bgImage = this.add.image(0, 0, "bg_fridge").setOrigin(0.5, 0.5).setDepth(0);
      this.railGraphics = this.add.graphics().setDepth(2);
      this.slotContainer = this.add.container(0, 0).setDepth(4);
      this.gateContainer = this.add.container(0, 0).setDepth(6);
      this.labelContainer = this.add.container(0, 0).setDepth(7);
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.resizeHandler = () => {
        this.layoutBoard();
        this.rebuildStaticBoard();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layoutBoard();
      this.initWavePackets();
      this.rebuildStaticBoard();
      if (this.hooks?.onSceneReady) {
        this.hooks.onSceneReady();
      }
    }
    setCircuitState(level, gates, simResult, temperatureMk, selectedGate, pendingCnot, highlightSlot) {
      const levelChanged = !this.level || this.level.id !== level.id;
      this.level = level;
      this.gates = gates;
      this.simResult = simResult;
      this.temperatureMk = temperatureMk;
      this.selectedGate = selectedGate;
      this.pendingCnot = pendingCnot;
      this.highlightSlot = highlightSlot;
      this.railTelemetry = simulateRailTelemetry(level.numQubits, level.numCols, gates);
      if (this.sys?.isActive()) {
        if (levelChanged) {
          this.layoutBoard();
          this.initWavePackets();
        }
        this.rebuildStaticBoard();
      }
    }
    updateTemperature(temperatureMk) {
      this.temperatureMk = temperatureMk;
    }
    triggerCryoShockwave() {
      const cx = (this.board.left + this.board.right) * 0.5;
      const cy = (this.board.top + this.board.bottom) * 0.5;
      const maxR = Math.max(this.scale.width, this.scale.height) * 0.65;
      this.shockwaves.push(
        { x: cx, y: cy, radius: 18, maxRadius: maxR, color: 61695, alpha: 0.95, lineWidth: 6 },
        { x: cx, y: cy, radius: 4, maxRadius: maxR * 0.78, color: 10418943, alpha: 0.75, lineWidth: 3 }
      );
      this.sparks = [];
    }
    triggerVictoryShockwave() {
      const cx = (this.board.left + this.board.right) * 0.5;
      const cy = (this.board.top + this.board.bottom) * 0.5;
      const maxR = Math.max(this.scale.width, this.scale.height) * 0.75;
      this.shockwaves.push(
        { x: cx, y: cy, radius: 12, maxRadius: maxR, color: 61695, alpha: 1, lineWidth: 8 },
        { x: cx, y: cy, radius: 6, maxRadius: maxR * 0.85, color: 16109665, alpha: 0.95, lineWidth: 5 },
        { x: cx, y: cy, radius: 2, maxRadius: maxR * 0.62, color: 16777215, alpha: 0.85, lineWidth: 3 }
      );
      for (let i = 0; i < 36; i++) {
        const ang = Math.PI * 2 * i / 36 + Math.random() * 0.15;
        const spd = 110 + Math.random() * 210;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.55,
          color: i % 2 === 0 ? 61695 : 16109665
        });
      }
    }
    triggerGateBurst(qubit, col, color = 61695) {
      const x = this.board.colXs[col];
      const y = this.board.railYs[qubit];
      if (x === void 0 || y === void 0) return;
      this.shockwaves.push({
        x,
        y,
        radius: 12,
        maxRadius: this.board.slotSize * 1.15,
        color,
        alpha: 0.85,
        lineWidth: 3.5
      });
    }
    stepVisuals(dtSec) {
      this.animTime += dtSec;
      for (const wp of this.wavePackets) {
        wp.progress += wp.speed * dtSec;
        if (wp.progress > 1) {
          wp.progress -= 1;
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dtSec * 4.5) + 120 * dtSec;
        sw.alpha -= dtSec * 1.15;
        if (sw.alpha <= 0.02 || sw.radius >= sw.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      if (this.temperatureMk > 28 && this.board.railYs.length > 0) {
        const heatRatio = Math.min(1, (this.temperatureMk - 28) / 62);
        if (Math.random() < heatRatio * 0.55) {
          const q = Math.floor(Math.random() * this.board.railYs.length);
          const rx = this.board.left + Math.random() * (this.board.right - this.board.left);
          const ry = this.board.railYs[q] + (Math.random() - 0.5) * 24;
          this.sparks.push({
            x: rx,
            y: ry,
            vx: (Math.random() - 0.5) * 70,
            vy: -30 - Math.random() * 55,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.35,
            color: this.temperatureMk > 65 ? 16731501 : 16752451
          });
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dtSec;
        sp.x += sp.vx * dtSec;
        sp.y += sp.vy * dtSec;
        if (sp.life >= sp.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
      this.drawDynamicLayers();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepVisuals(dt);
    }
    layoutBoard() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const scale = Math.max(w / 2048, h / 1024);
        this.bgImage.setScale(scale);
      }
      const isCompact = w <= 900 || h <= 460;
      const rightReserve = isCompact ? Math.min(225, w * 0.28) : Math.min(290, w * 0.25);
      const leftMargin = isCompact ? 76 : 96;
      const topMargin = isCompact ? 96 : 122;
      const bottomMargin = isCompact ? 70 : 112;
      const availW = Math.max(220, w - leftMargin - rightReserve - 24);
      const availH = Math.max(150, h - topMargin - bottomMargin);
      const numQubits = this.level?.numQubits ?? 2;
      const numCols = this.level?.numCols ?? 3;
      const boardW = Math.min(availW, isCompact ? 620 : 760);
      const boardH = Math.min(availH, numQubits * (isCompact ? 68 : 108));
      const centerX = leftMargin + availW * 0.5;
      const centerY = topMargin + availH * 0.5 + (isCompact ? 4 : 8);
      this.board.left = centerX - boardW * 0.5;
      this.board.right = centerX + boardW * 0.5;
      this.board.top = centerY - boardH * 0.5;
      this.board.bottom = centerY + boardH * 0.5;
      const colSpan = this.board.right - this.board.left;
      const padX = Math.min(72, colSpan * 0.14);
      const innerW = colSpan - padX * 2;
      this.board.colXs = [];
      for (let c = 0; c < numCols; c++) {
        const t = numCols === 1 ? 0.5 : c / (numCols - 1);
        this.board.colXs.push(this.board.left + padX + innerW * t);
      }
      this.board.railYs = [];
      for (let q = 0; q < numQubits; q++) {
        const t = numQubits === 1 ? 0.5 : q / (numQubits - 1);
        const padY = numQubits <= 2 ? boardH * 0.22 : boardH * 0.12;
        this.board.railYs.push(this.board.top + padY + (boardH - padY * 2) * t);
      }
      const minSpacingX = numCols > 1 ? innerW / (numCols - 1) : 120;
      const minSpacingY = numQubits > 1 ? this.board.railYs[1] - this.board.railYs[0] : 100;
      this.board.slotSize = Math.max(44, Math.min(74, Math.min(minSpacingX * 0.62, minSpacingY * 0.72)));
    }
    initWavePackets() {
      this.wavePackets = [];
      const numQubits = this.level?.numQubits ?? 2;
      for (let q = 0; q < numQubits; q++) {
        for (let k = 0; k < 3; k++) {
          this.wavePackets.push({
            qubit: q,
            progress: (k / 3 + q * 0.13) % 1,
            speed: 0.24 + q % 2 * 0.03,
            phaseOffset: k * 2.1 + q * 0.9
          });
        }
      }
    }
    rebuildStaticBoard() {
      if (!this.slotContainer || !this.gateContainer || !this.labelContainer) return;
      this.slotContainer.removeAll(true);
      this.gateContainer.removeAll(true);
      this.labelContainer.removeAll(true);
      const numQubits = this.level?.numQubits ?? 2;
      const numCols = this.level?.numCols ?? 3;
      const slotSize = this.board.slotSize;
      for (let c = 0; c < numCols; c++) {
        const x = this.board.colXs[c];
        const y = this.board.railYs[0] - slotSize * 0.78;
        const txt = this.add.text(x, y, `STEP ${c + 1}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: slotSize < 52 ? "10px" : "11px",
          color: "#f5d061",
          stroke: "#070b14",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5);
        this.labelContainer.add(txt);
      }
      for (let q = 0; q < numQubits; q++) {
        const y = this.board.railYs[q];
        const leftLabel = this.add.text(this.board.left - 12, y, `q${q} |0\u27E9`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: slotSize < 52 ? "12px" : "14px",
          color: "#00f0ff",
          stroke: "#070b14",
          strokeThickness: 4
        }).setOrigin(1, 0.5);
        this.labelContainer.add(leftLabel);
        const rightLabel = this.add.text(this.board.right + 10, y, "\u25C8", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "15px",
          color: "#f5d061",
          stroke: "#070b14",
          strokeThickness: 3
        }).setOrigin(0, 0.5);
        this.labelContainer.add(rightLabel);
      }
      for (let q = 0; q < numQubits; q++) {
        for (let c = 0; c < numCols; c++) {
          const x = this.board.colXs[c];
          const y = this.board.railYs[q];
          const hitSize = Math.max(46, slotSize * 1.05);
          const zone = this.add.zone(x, y, hitSize, hitSize).setInteractive({ useHandCursor: true });
          zone.on("pointerover", () => {
            this.hoveredSlot = { qubit: q, col: c };
          });
          zone.on("pointerout", () => {
            if (this.hoveredSlot?.qubit === q && this.hoveredSlot?.col === c) {
              this.hoveredSlot = null;
            }
          });
          zone.on("pointerdown", () => {
            if (this.hooks?.onSlotClick) {
              this.hooks.onSlotClick(q, c);
            }
          });
          this.slotContainer.add(zone);
        }
      }
      for (const gate of this.gates) {
        const x = this.board.colXs[gate.col];
        const y = this.board.railYs[gate.qubit];
        if (x === void 0 || y === void 0) continue;
        if (gate.type === "CNOT" && gate.targetQubit !== void 0) {
          const ty = this.board.railYs[gate.targetQubit];
          if (ty === void 0) continue;
          const ctrlG = this.add.graphics();
          ctrlG.fillStyle(16109665, 1);
          ctrlG.fillCircle(x, y, slotSize * 0.2);
          ctrlG.lineStyle(3, 61695, 1);
          ctrlG.strokeCircle(x, y, slotSize * 0.24);
          this.gateContainer.add(ctrlG);
          const targetSprite = this.add.image(x, ty, "gate_CNOT").setDisplaySize(slotSize * 0.96, slotSize * 0.96);
          this.gateContainer.add(targetSprite);
          const badge = this.add.text(x, ty, "\u2295", {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${Math.round(slotSize * 0.42)}px`,
            color: "#ffffff",
            stroke: "#070b14",
            strokeThickness: 5
          }).setOrigin(0.5, 0.5);
          this.gateContainer.add(badge);
        } else {
          const texKey = `gate_${gate.type}`;
          const sprite = this.add.image(x, y, texKey).setDisplaySize(slotSize * 0.96, slotSize * 0.96);
          if (gate.type === "S") {
            sprite.setTint(7665663);
          }
          this.gateContainer.add(sprite);
          const badge = this.add.text(x, y, gate.type, {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${Math.round(slotSize * 0.38)}px`,
            color: "#ffffff",
            stroke: "#070b14",
            strokeThickness: 5
          }).setOrigin(0.5, 0.5);
          this.gateContainer.add(badge);
        }
      }
    }
    drawDynamicLayers() {
      const g = this.railGraphics;
      const fx = this.fxGraphics;
      if (!g || !fx) return;
      g.clear();
      fx.clear();
      const numQubits = this.level?.numQubits ?? 2;
      const numCols = this.level?.numCols ?? 3;
      const slotSize = this.board.slotSize;
      const heatJitter = this.temperatureMk > 28 ? Math.min(1, (this.temperatureMk - 28) / 60) : 0;
      const padPlateX = 28;
      const padPlateY = slotSize * 0.98;
      g.fillStyle(330260, 0.64);
      g.fillRoundedRect(
        this.board.left - padPlateX,
        this.board.railYs[0] - padPlateY,
        this.board.right - this.board.left + padPlateX * 2,
        this.board.railYs[numQubits - 1] - this.board.railYs[0] + padPlateY * 1.7,
        16
      );
      g.lineStyle(1.5, 13938487, 0.42);
      g.strokeRoundedRect(
        this.board.left - padPlateX,
        this.board.railYs[0] - padPlateY,
        this.board.right - this.board.left + padPlateX * 2,
        this.board.railYs[numQubits - 1] - this.board.railYs[0] + padPlateY * 1.7,
        16
      );
      for (let q = 0; q < numQubits; q++) {
        const y = this.board.railYs[q];
        const railColor = heatJitter > 0.55 ? 16743265 : 61695;
        g.lineStyle(6, railColor, 0.14);
        g.beginPath();
        g.moveTo(this.board.left, y);
        g.lineTo(this.board.right, y);
        g.strokePath();
        g.lineStyle(2.2, railColor, 0.85);
        g.beginPath();
        g.moveTo(this.board.left, y);
        g.lineTo(this.board.right, y);
        g.strokePath();
      }
      for (const gate of this.gates) {
        if (gate.type === "CNOT" && gate.targetQubit !== void 0) {
          const x = this.board.colXs[gate.col];
          const y1 = this.board.railYs[gate.qubit];
          const y2 = this.board.railYs[gate.targetQubit];
          if (x !== void 0 && y1 !== void 0 && y2 !== void 0) {
            const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 6);
            g.lineStyle(8, 61695, 0.22 * pulse);
            g.beginPath();
            g.moveTo(x, y1);
            g.lineTo(x, y2);
            g.strokePath();
            g.lineStyle(2.6, 16109665, 0.95);
            g.beginPath();
            g.moveTo(x, y1);
            g.lineTo(x, y2);
            g.strokePath();
          }
        }
      }
      for (let q = 0; q < numQubits; q++) {
        for (let c = 0; c < numCols; c++) {
          const x = this.board.colXs[c];
          const y = this.board.railYs[q];
          const half = slotSize * 0.44;
          const isHovered = this.hoveredSlot?.qubit === q && this.hoveredSlot?.col === c;
          const isHighlighted = this.highlightSlot?.qubit === q && this.highlightSlot?.col === c;
          const isPendingCtrl = this.pendingCnot?.qubit === q && this.pendingCnot?.col === c;
          const isPendingTarget = this.pendingCnot !== null && this.pendingCnot.col === c && this.pendingCnot.qubit !== q;
          g.fillStyle(726571, isHovered ? 0.82 : 0.56);
          g.fillRoundedRect(x - half, y - half, half * 2, half * 2, 10);
          const borderCol = isPendingCtrl ? 16109665 : isPendingTarget ? 61695 : isHovered ? 61695 : 13938487;
          const borderAlpha = isHovered || isPendingTarget || isPendingCtrl ? 0.95 : 0.36;
          g.lineStyle(isHovered || isPendingTarget ? 2.4 : 1.4, borderCol, borderAlpha);
          g.strokeRoundedRect(x - half, y - half, half * 2, half * 2, 10);
          if (isHighlighted || isPendingTarget) {
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6.5);
            const expand = 4 + pulse * 6;
            fx.lineStyle(3, isPendingTarget ? 61695 : 16109665, 0.55 + pulse * 0.45);
            fx.strokeRoundedRect(
              x - half - expand,
              y - half - expand,
              (half + expand) * 2,
              (half + expand) * 2,
              13
            );
          }
          if (isPendingCtrl) {
            fx.fillStyle(16109665, 0.95);
            fx.fillCircle(x, y, slotSize * 0.2);
          }
        }
      }
      for (const wp of this.wavePackets) {
        if (wp.qubit >= numQubits) continue;
        const x = this.board.left + wp.progress * (this.board.right - this.board.left);
        const baseY = this.board.railYs[wp.qubit];
        let segIdx = 0;
        for (let c = 0; c < numCols; c++) {
          if (x >= this.board.colXs[c]) segIdx = c + 1;
        }
        const tel = this.railTelemetry[segIdx]?.[wp.qubit] ?? {
          probOne: 0,
          superposed: false,
          phaseShifted: false
        };
        const jitterY = heatJitter > 0 ? Math.sin(this.animTime * 42 + wp.phaseOffset * 7) * heatJitter * 6 : 0;
        if (tel.superposed) {
          const amp = 9;
          const dy = Math.sin(this.animTime * 9 + wp.phaseOffset) * amp;
          const colA = tel.phaseShifted ? 12610815 : 61695;
          const colB = 16109665;
          fx.fillStyle(colA, 0.9);
          fx.fillCircle(x, baseY + dy + jitterY, 4.5);
          fx.fillStyle(colB, 0.85);
          fx.fillCircle(x, baseY - dy + jitterY, 4);
          fx.lineStyle(1.5, colA, 0.4);
          fx.strokeCircle(x, baseY + jitterY, 9);
        } else {
          const col = tel.phaseShifted ? 12610815 : tel.probOne > 0.5 ? 16109665 : 61695;
          fx.fillStyle(col, 0.92);
          fx.fillCircle(x, baseY + jitterY, 4.8);
          fx.fillStyle(col, 0.25);
          fx.fillCircle(x, baseY + jitterY, 10);
        }
      }
      for (const sw of this.shockwaves) {
        fx.lineStyle(sw.lineWidth, sw.color, Math.max(0, sw.alpha));
        fx.strokeCircle(sw.x, sw.y, sw.radius);
      }
      for (const sp of this.sparks) {
        const a = 1 - sp.life / sp.maxLife;
        fx.fillStyle(sp.color, Math.max(0, a));
        fx.fillCircle(sp.x, sp.y, 2.5 + a * 2);
      }
    }
  };

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      code: "LAB 01",
      title: "Superposition Basics",
      subtitle: "Split Qubit q0 into a 50/50 quantum wave using a Hadamard (H) gate.",
      realWorldContext: "Tutorial \u2014 Exploring |0\u27E9 and |1\u27E9 simultaneously",
      numQubits: 2,
      numCols: 3,
      availableGates: ["H"],
      targetProbs: { "00": 0.5, "10": 0.5 },
      thermalDriftPerSec: 0,
      heatPerGate: 0,
      cryoEnabled: false,
      introConceptIds: ["superposition"],
      solutionHints: [
        {
          type: "H",
          col: 0,
          qubit: 0,
          text: "Select the Hadamard (H) gate and place it on rail q0, Step 1."
        }
      ],
      tutorialSteps: [
        {
          id: "tut_1",
          title: "Tutorial: Wire Your First Superposition Gate",
          body: "The Hadamard [H] gate is selected below. Click or tap the glowing STEP 1 slot on rail q0 to split |00\u27E9 into 50% |00\u27E9 + 50% |10\u27E9!",
          highlightGate: "H",
          highlightSlot: { qubit: 0, col: 0 },
          requireCondition: "place_h_q0_c0"
        }
      ],
      victoryMessage: "Brilliant! Qubit q0 is now in Superposition\u2014exploring |00\u27E9 and |10\u27E9 at the same time, something a classical bit can never do."
    },
    {
      id: 2,
      code: "LAB 02",
      title: "Wave Interference & Phase",
      subtitle: "Amplify |10\u27E9 to 100% by combining H, a Phase (Z) flip, and a second H gate.",
      realWorldContext: "Constructive & Destructive Quantum Interference",
      numQubits: 2,
      numCols: 3,
      availableGates: ["H", "Z"],
      targetProbs: { "10": 1 },
      thermalDriftPerSec: 0.35,
      heatPerGate: 1.5,
      cryoEnabled: false,
      introConceptIds: ["interference"],
      solutionHints: [
        {
          type: "H",
          col: 0,
          qubit: 0,
          text: "Step 1: Place an H gate on q0, Step 1 to split the wave into superposition."
        },
        {
          type: "Z",
          col: 1,
          qubit: 0,
          text: "Step 2: Place a Phase (Z) gate on q0, Step 2 to flip the wave phase to minus (\u2212)."
        },
        {
          type: "H",
          col: 2,
          qubit: 0,
          text: "Step 3: Place another H gate on q0, Step 3! The flipped wave cancels |00\u27E9 and amplifies |10\u27E9 to 100%!"
        }
      ],
      victoryMessage: "Resonance achieved! By flipping the wave phase with Z, the second H gate cancelled |00\u27E9 and boosted |10\u27E9 to 100%."
    },
    {
      id: 3,
      code: "LAB 03",
      title: "Entanglement Lab",
      subtitle: "Link q0 and q1 into a Bell State: 50% |00\u27E9 and 50% |11\u27E9.",
      realWorldContext: "Quantum Entanglement & Cryo-Shielding",
      numQubits: 2,
      numCols: 3,
      availableGates: ["H", "Z", "CNOT"],
      targetProbs: { "00": 0.5, "11": 0.5 },
      thermalDriftPerSec: 1.1,
      heatPerGate: 2.5,
      cryoEnabled: true,
      introConceptIds: ["entanglement"],
      solutionHints: [
        {
          type: "H",
          col: 0,
          qubit: 0,
          text: "Step 1: Put q0 into superposition with an H gate at q0, Step 1."
        },
        {
          type: "CNOT",
          col: 1,
          qubit: 0,
          targetQubit: 1,
          text: "Step 2: Select CNOT and place it on q0, Step 2 to entangle q0 (control) with q1 (target)!"
        }
      ],
      victoryMessage: "Bell State locked! Qubits q0 and q1 are now Entangled\u2014they always match as |00\u27E9 or |11\u27E9."
    },
    {
      id: 4,
      code: "LAB 04",
      title: "Molecular Drug Simulation",
      subtitle: "Model a 3-qubit Lithium Hydride (LiH) electron bond: 50% |001\u27E9 + 50% |110\u27E9 under thermal noise!",
      realWorldContext: "Real-World Quantum Chemistry \u2014 Keep Fridge Near 15 mK",
      numQubits: 3,
      numCols: 4,
      availableGates: ["H", "Z", "X", "CNOT"],
      targetProbs: { "001": 0.5, "110": 0.5 },
      thermalDriftPerSec: 2.3,
      heatPerGate: 3.5,
      cryoEnabled: true,
      introConceptIds: ["decoherence", "bitflip"],
      solutionHints: [
        {
          type: "H",
          col: 0,
          qubit: 0,
          text: "Step 1: Place an H gate on q0, Step 1 to start the molecular superposition."
        },
        {
          type: "CNOT",
          col: 1,
          qubit: 0,
          targetQubit: 1,
          text: "Step 2: Place CNOT in Step 2 from Control q0 to Target q1."
        },
        {
          type: "CNOT",
          col: 2,
          qubit: 1,
          targetQubit: 2,
          text: "Step 3: Place CNOT in Step 3 from Control q1 to Target q2 (creates |000\u27E9 + |111\u27E9)."
        },
        {
          type: "X",
          col: 3,
          qubit: 2,
          text: "Step 4: Place an X gate on q2, Step 4 to invert the third orbital into 50% |001\u27E9 + 50% |110\u27E9! Remember to pulse Cryo-Shield if temperature climbs."
        }
      ],
      victoryMessage: "Molecule simulated! Your 15 mK cryo-shielding preserved the 3-qubit entangled bond state without thermal decoherence."
    },
    {
      id: 5,
      code: "LAB 05",
      title: "Quantum Factoring Challenge",
      subtitle: "Amplify the periodic factoring signature: 50% |1010\u27E9 + 50% |1111\u27E9 across 4 qubits!",
      realWorldContext: "4-Qubit Interference & Period-Finding Circuit",
      numQubits: 4,
      numCols: 4,
      availableGates: ["H", "Z", "S", "CNOT"],
      targetProbs: { "1010": 0.5, "1111": 0.5 },
      thermalDriftPerSec: 2.8,
      heatPerGate: 3.5,
      cryoEnabled: true,
      introConceptIds: ["factoring"],
      solutionHints: [
        {
          type: "H",
          col: 0,
          qubit: 0,
          text: "Step 1: Place H on q0, Step 1 (and also H on q1, Step 1) to create a 4-way superposition."
        },
        {
          type: "H",
          col: 0,
          qubit: 1,
          text: "Step 2: Place H on q1, Step 1 so q1 stays in a 50/50 superposition."
        },
        {
          type: "Z",
          col: 1,
          qubit: 0,
          text: "Step 3: Place Phase (Z) on q0, Step 2 to flip q0\u2019s wave phase."
        },
        {
          type: "H",
          col: 2,
          qubit: 0,
          text: "Step 4: Place H on q0, Step 3\u2014interference locks q0 to |1\u27E9!"
        },
        {
          type: "CNOT",
          col: 3,
          qubit: 0,
          targetQubit: 2,
          text: "Step 5: Place CNOT in Step 4 from Control q0 to Target q2."
        },
        {
          type: "CNOT",
          col: 3,
          qubit: 1,
          targetQubit: 3,
          text: "Step 6: Place CNOT in Step 4 from Control q1 to Target q3 to lock 50% |1010\u27E9 + 50% |1111\u27E9!"
        }
      ],
      victoryMessage: "Master Quantum Engineer! You combined Superposition, Phase Interference, Entanglement, and 15 mK Cryo-Shielding to solve a 4-qubit factoring circuit!"
    }
  ];

  // src/glossary.ts
  var GLOSSARY = [
    {
      id: "superposition",
      term: "Qubit & Superposition (H Gate)",
      badge: "H",
      shortTag: "50/50 Wave Split",
      summary: "A classical computer bit is always strictly 0 or 1. A Qubit can enter Superposition\u2014a blend of 0 and 1 at the same time\u2014using a Hadamard (H) gate.",
      analogy: "Think of a spinning coin in mid-air: until you catch it, it is not just heads or tails\u2014it holds the possibility of both!",
      realWorld: "Superposition lets quantum computers explore huge numbers of molecular shapes or code combinations in parallel."
    },
    {
      id: "interference",
      term: "Phase & Interference (Z / S Gates)",
      badge: "Z / S",
      shortTag: "Wave Amplification",
      summary: "Quantum probabilities behave like waves with a direction called Phase (+ or \u2212). A Phase (Z) gate flips a wave upside down without changing its height yet\u2014so when waves recombine at a second H gate, wrong answers cancel out and the right answer grows to 100%!",
      analogy: "Like ripples in a pond: two wave peaks meeting make a giant wave (constructive interference), while a peak meeting a trough flattens out (destructive interference).",
      realWorld: "Quantum algorithms steer interference so the correct solution gets amplified while incorrect answers cancel away."
    },
    {
      id: "entanglement",
      term: "Entanglement (CNOT Gate)",
      badge: "\u2295",
      shortTag: "Linked Qubits",
      summary: "A CNOT (Controlled-NOT) gate connects a Control qubit to a Target qubit. If the Control qubit is 1, it flips the Target. When the Control is in superposition, the two qubits become Entangled!",
      analogy: "Imagine two magic dice that always roll the exact same number, even if rolled in separate rooms\u2014their fates are linked as one shared quantum state.",
      realWorld: "Entanglement is the engine behind quantum chemistry, quantum cryptography, and error-correcting quantum chips."
    },
    {
      id: "decoherence",
      term: "15 mK Cryo-Cooling & Decoherence",
      badge: "15 mK",
      shortTag: "Thermal Shield",
      summary: "Qubits are super delicate! Even tiny vibrations of heat scramble their wave phases\u2014a breakdown called Decoherence. Real quantum chips hang inside golden dilution refrigerators cooled to 15 millikelvin (0.015\xB0 above absolute zero)\u2014colder than deep outer space!",
      analogy: "Trying to hear a whisper in a quiet library versus a noisy stadium. Triggering the Cryo-Shield Pulse quiets the thermal noise so your quantum waves stay sharp.",
      realWorld: "Engineers use multi-stage gold-plated copper chandeliers to shield superconducting qubits from room-temperature radiation."
    },
    {
      id: "bitflip",
      term: "Bit-Flip Inverter (X Gate)",
      badge: "X",
      shortTag: "Quantum NOT",
      summary: "The X gate is the quantum version of a classical NOT switch: it flips |0\u27E9 to |1\u27E9 and |1\u27E9 to |0\u27E9 cleanly without changing superposition balance.",
      analogy: "Like flipping a light switch\u2014if a qubit is in a 50/50 split of states, X swaps which states are lit up.",
      realWorld: "Used in molecular simulations to prepare specific electron orbital patterns before measuring bond energy."
    },
    {
      id: "factoring",
      term: "Quantum Factoring & Drug Discovery",
      badge: "LAB",
      shortTag: "Real-World Impact",
      summary: "By combining H (Superposition), Z (Phase Interference), and CNOT (Entanglement) inside a 15 mK fridge, quantum circuits can spot hidden repeating patterns to factor huge numbers or simulate real medicines atom-by-atom.",
      analogy: "Instead of testing one key at a time in a million locks, a quantum circuit uses wave interference to make the right pattern ring out like a tuned guitar string.",
      realWorld: "Researchers use quantum simulators to design better battery materials, fertilizers, and targeted pharmaceuticals."
    }
  ];
  function getGlossaryById(id) {
    return GLOSSARY.find((g) => g.id === id);
  }

  // src/ui.ts
  var GATE_META = {
    H: { name: "Hadamard", sub: "50/50 Split", img: "assets/sprites/gate_h.png", glyph: "H" },
    Z: { name: "Phase Z", sub: "Flip Phase \u2212", img: "assets/sprites/gate_z.png", glyph: "Z" },
    S: { name: "Phase S", sub: "90\xB0 Phase", img: "assets/sprites/gate_z.png", glyph: "S" },
    X: { name: "Flip X", sub: "Quantum NOT", img: "assets/sprites/gate_x.png", glyph: "X" },
    CNOT: { name: "CNOT", sub: "Entangle 2", img: "assets/sprites/gate_cnot.png", glyph: "\u2295" }
  };
  var UIController = class {
    hooks;
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    conceptModal = document.getElementById("concept-modal");
    victoryModal = document.getElementById("victory-modal");
    glossaryModal = document.getElementById("glossary-modal");
    levelsModal = document.getElementById("levels-modal");
    levelCodeEl = document.getElementById("hud-level-code");
    levelTitleEl = document.getElementById("hud-level-title");
    missionSubEl = document.getElementById("hud-mission-sub");
    cryoPanelEl = document.getElementById("cryo-panel");
    tempValEl = document.getElementById("hud-temp");
    tempBarEl = document.getElementById("hud-temp-bar");
    tempStatusEl = document.getElementById("hud-temp-status");
    cryoPulseBtn = document.getElementById("btn-cryo-pulse");
    fidelityValEl = document.getElementById("hud-fidelity");
    targetSummaryEl = document.getElementById("target-summary");
    stateBarsEl = document.getElementById("state-bars");
    gatePaletteEl = document.getElementById("gate-palette");
    guideBannerEl = document.getElementById("guide-banner");
    guideTitleEl = document.getElementById("guide-title");
    guideBodyEl = document.getElementById("guide-body");
    cnotBannerEl = document.getElementById("cnot-banner");
    cnotCtrlLabelEl = document.getElementById("cnot-ctrl-label");
    undoBtn = document.getElementById("btn-undo");
    resetBtn = document.getElementById("btn-reset");
    hintBtn = document.getElementById("btn-hint");
    muteBtn = document.getElementById("btn-mute");
    conceptQueue = [];
    activeModal = "none";
    constructor(hooks) {
      this.hooks = hooks;
      this.bindEvents();
      this.populateGlossary();
      this.updateDeviceCopy();
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const note = document.getElementById("title-control-note");
      if (note && isCoarse) {
        note.textContent = "Tap circuit slots to wire quantum gates \u2022 Interactive tutorial included";
      }
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.hooks.onStartGame();
      });
      this.undoBtn.addEventListener("click", () => this.hooks.onUndo());
      this.resetBtn.addEventListener("click", () => this.hooks.onReset());
      this.hintBtn.addEventListener("click", () => this.hooks.onHint());
      this.cryoPulseBtn.addEventListener("click", () => this.hooks.onCryoPulse());
      this.muteBtn.addEventListener("click", () => this.hooks.onToggleMute());
      document.getElementById("btn-cnot-cancel").addEventListener("click", () => {
        this.hooks.onCancelCnot();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.openGlossary();
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.closeAllModals();
      });
      document.getElementById("btn-levels").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.openLevelsModal();
      });
      document.getElementById("btn-levels-close").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.closeAllModals();
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.advanceConceptModal();
      });
      document.getElementById("btn-victory-next").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.closeAllModals();
        this.hooks.onNextLevel();
      });
      document.getElementById("btn-victory-replay").addEventListener("click", () => {
        this.hooks.onUiClick();
        this.closeAllModals();
        this.hooks.onReplayLevel();
      });
    }
    isModalOpen() {
      return this.activeModal !== "none";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.closeAllModals();
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    setMutedIcon(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    renderLevelHeader(level) {
      this.levelCodeEl.textContent = level.code;
      this.levelTitleEl.textContent = level.title;
      this.missionSubEl.textContent = level.subtitle;
      const targetList = Object.entries(level.targetProbs).filter(([, p]) => p > 0).sort((a, b) => a[0].localeCompare(b[0])).map(([bits, p]) => `${Math.round(p * 100)}% |${bits}\u27E9`).join(" + ");
      this.targetSummaryEl.textContent = `TARGET: ${targetList}`;
      if (level.cryoEnabled) {
        this.cryoPulseBtn.classList.remove("hidden");
      } else {
        this.cryoPulseBtn.classList.add("hidden");
      }
    }
    renderGatePalette(availableGates, selectedGate, highlightGate) {
      this.gatePaletteEl.innerHTML = "";
      for (const gate of availableGates) {
        const meta = GATE_META[gate];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gate-btn";
        if (gate === selectedGate) btn.classList.add("selected");
        if (gate === highlightGate) btn.classList.add("tutorial-pulse");
        btn.innerHTML = `
        <span class="gate-icon-wrap">
          <img src="${meta.img}" alt="${meta.name}" />
          <span class="gate-icon-letter">${meta.glyph}</span>
        </span>
        <span class="gate-btn-text">
          <span class="gate-btn-name">${meta.name}</span>
          <span class="gate-btn-sub">${meta.sub}</span>
        </span>
      `;
        btn.addEventListener("click", () => this.hooks.onSelectGate(gate));
        this.gatePaletteEl.appendChild(btn);
      }
    }
    renderActionStates(canUndo, canReset) {
      this.undoBtn.disabled = !canUndo;
      this.resetBtn.disabled = !canReset;
    }
    renderCnotBanner(pendingCtrlQubit) {
      if (pendingCtrlQubit === null) {
        this.cnotBannerEl.classList.add("hidden");
      } else {
        this.cnotCtrlLabelEl.textContent = `q${pendingCtrlQubit}`;
        this.cnotBannerEl.classList.remove("hidden");
      }
    }
    renderGuideBanner(step) {
      if (!step) {
        this.guideBannerEl.classList.add("hidden");
        return;
      }
      this.guideTitleEl.textContent = step.title;
      this.guideBodyEl.textContent = step.body;
      this.guideBannerEl.classList.remove("hidden");
    }
    renderTemperature(tempMk, cryoCooldownSec, cryoEnabled) {
      this.tempValEl.textContent = `${tempMk.toFixed(1)} mK`;
      const pct = Math.min(100, Math.max(8, (tempMk - 12) / 88 * 100));
      this.tempBarEl.style.width = `${pct}%`;
      this.cryoPanelEl.classList.remove("warn", "critical");
      if (tempMk >= 60) {
        this.cryoPanelEl.classList.add("critical");
        this.tempBarEl.style.background = "linear-gradient(90deg, #ff9f43, #ff4d6d)";
        this.tempStatusEl.textContent = "DECOHERENCE RISK!";
        this.tempStatusEl.style.color = "#ff6b86";
      } else if (tempMk >= 30) {
        this.cryoPanelEl.classList.add("warn");
        this.tempBarEl.style.background = "linear-gradient(90deg, #f5d061, #ff9f43)";
        this.tempStatusEl.textContent = "THERMAL NOISE";
        this.tempStatusEl.style.color = "#ffbe76";
      } else {
        this.tempBarEl.style.background = "linear-gradient(90deg, #00f0ff, #50ffca)";
        this.tempStatusEl.textContent = "COHERENT";
        this.tempStatusEl.style.color = "#6ef7ff";
      }
      if (cryoEnabled) {
        const ready = cryoCooldownSec <= 0.05;
        this.cryoPulseBtn.disabled = !ready;
        this.cryoPulseBtn.classList.toggle("urgent", ready && tempMk >= 36);
        const label = this.cryoPulseBtn.querySelector(".pulse-text");
        label.textContent = ready ? "CRYO PULSE" : `COOLING ${Math.ceil(cryoCooldownSec)}s`;
      }
    }
    renderSimulation(sim) {
      const pct = Math.round(sim.fidelity * 100);
      this.fidelityValEl.textContent = `${pct}%`;
      this.fidelityValEl.style.color = pct >= 90 ? "#00f0ff" : "#f5d061";
      let visibleStates = sim.states;
      if (sim.states.length > 8) {
        const important = sim.states.filter((s) => s.targetProb > 0 || s.prob >= 0.02);
        visibleStates = important.length >= 4 ? important.slice(0, 8) : sim.states.slice(0, 8);
      }
      this.stateBarsEl.innerHTML = "";
      for (const st of visibleStates) {
        const row = document.createElement("div");
        row.className = "state-row";
        const probPct = Math.round(st.prob * 100);
        const isNeg = st.pureProb > 0.02 && (st.amplitude.re < -0.05 || Math.abs(st.amplitude.im) > 0.05);
        let phaseText = "+";
        if (st.pureProb <= 0.01) {
          phaseText = "\xB7";
        } else if (Math.abs(st.amplitude.im) > 0.25) {
          phaseText = st.amplitude.im > 0 ? "+i" : "\u2212i";
        } else if (st.amplitude.re < -0.05) {
          phaseText = "\u2212";
        }
        const targetMarkerHtml = st.targetProb > 0 ? `<div class="bar-target-marker" style="left: ${Math.round(st.targetProb * 100)}%" title="Target ${Math.round(st.targetProb * 100)}%"></div>` : "";
        row.innerHTML = `
        <div class="state-row-top">
          <span class="ket-label ${st.targetProb > 0 ? "is-target" : ""}">${st.label}</span>
          <span class="state-meta">
            <span class="phase-pill ${isNeg ? "neg" : ""}">${phaseText}</span>
            <span>${probPct}%</span>
          </span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${isNeg ? "neg-phase" : ""}" style="width: ${probPct}%"></div>
          ${targetMarkerHtml}
        </div>
      `;
        this.stateBarsEl.appendChild(row);
      }
    }
    queueConceptPopups(conceptIds) {
      const valid = conceptIds.filter((id) => Boolean(getGlossaryById(id)));
      if (valid.length === 0) return;
      this.conceptQueue = [...valid];
      this.showNextConcept();
    }
    showNextConcept() {
      const nextId = this.conceptQueue.shift();
      if (!nextId) {
        this.closeAllModals();
        this.hooks.onConceptDismiss();
        return;
      }
      const entry = getGlossaryById(nextId);
      if (!entry) {
        this.showNextConcept();
        return;
      }
      document.getElementById("concept-badge").textContent = entry.badge;
      document.getElementById("concept-tag").textContent = `NEW CONCEPT \u2022 ${entry.shortTag.toUpperCase()}`;
      document.getElementById("concept-title").textContent = entry.term;
      document.getElementById("concept-summary").textContent = entry.summary;
      document.getElementById("concept-analogy").textContent = entry.analogy;
      document.getElementById("concept-realworld").textContent = entry.realWorld;
      document.getElementById("btn-concept-ok").textContent = this.conceptQueue.length > 0 ? "NEXT CONCEPT \u2192" : "GOT IT \u2014 WIRE CIRCUIT";
      this.closeAllModals();
      this.conceptModal.classList.remove("hidden");
      this.activeModal = "concept";
    }
    advanceConceptModal() {
      if (this.activeModal === "concept") {
        this.showNextConcept();
      } else {
        this.closeAllModals();
      }
    }
    showVictoryModal(level, fidelityPct, tempMk, score, hasNextLevel) {
      document.getElementById("victory-title").textContent = `${level.code}: ${level.title} Complete!`;
      document.getElementById("victory-message").textContent = level.victoryMessage;
      document.getElementById("victory-fidelity").textContent = `${fidelityPct}%`;
      document.getElementById("victory-temp").textContent = `${tempMk.toFixed(1)} mK`;
      document.getElementById("victory-score").textContent = score.toLocaleString();
      const nextBtn = document.getElementById("btn-victory-next");
      nextBtn.textContent = hasNextLevel ? "NEXT MISSION \u2192" : "REPLAY FROM LAB 01";
      this.closeAllModals();
      this.victoryModal.classList.remove("hidden");
      this.activeModal = "victory";
    }
    openGlossary() {
      this.closeAllModals();
      this.glossaryModal.classList.remove("hidden");
      this.activeModal = "glossary";
    }
    renderLevelsModal(currentIndex, progress) {
      const grid = document.getElementById("levels-grid");
      grid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const done = progress.completedLevels.includes(lvl.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `level-card ${idx === currentIndex ? "active" : ""}`;
        card.innerHTML = `
        <div>
          <div class="level-card-title"><span class="mono gold">${lvl.code}</span> \u2014 ${lvl.title}</div>
          <div class="level-card-sub">${lvl.realWorldContext}</div>
        </div>
        <span class="level-status mono ${done ? "done" : ""}">${done ? "\u2713 SOLVED" : `${lvl.numQubits} QUBITS`}</span>
      `;
        card.addEventListener("click", () => {
          this.hooks.onUiClick();
          this.closeAllModals();
          this.hooks.onSelectLevel(idx);
        });
        grid.appendChild(card);
      });
    }
    openLevelsModal() {
      this.closeAllModals();
      this.levelsModal.classList.remove("hidden");
      this.activeModal = "levels";
    }
    closeAllModals() {
      this.conceptModal.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.levelsModal.classList.add("hidden");
      this.activeModal = "none";
    }
    populateGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = "";
      for (const entry of GLOSSARY) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-mini-badge mono">${entry.badge}</span>
          <h3>${entry.term}</h3>
        </div>
        <p>${entry.summary}</p>
        <p class="analogy-line"><strong>Analogy:</strong> ${entry.analogy}</p>
      `;
        list.appendChild(card);
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    completedLevels: [],
    bestScores: {},
    seenConcepts: [],
    totalScore: 0
  };
  var CryoQubitLabApp = class {
    phaserGame;
    circuitScene;
    ui;
    audio = createAudio({ bgmVolume: 0.32, sfxVolume: 0.65 });
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    levelIndex = 0;
    gates = [];
    undoStack = [];
    selectedGate = "H";
    pendingCnot = null;
    highlightSlot = null;
    activeHintBanner = null;
    tutorialStepIndex = 0;
    temperatureMk = 15;
    cryoCooldown = 0;
    warnCooldown = 0;
    winDelayTimer = -1;
    levelSolved = false;
    paused = false;
    audioUnlocked = false;
    simResult;
    gateIdCounter = 1;
    async boot() {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, 400))
        ]);
      }
      try {
        const raw = await loadState("cryo_qubit_progress", DEFAULT_SAVE);
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          unlockedLevel: Number.isFinite(raw?.unlockedLevel) ? raw.unlockedLevel : 1,
          completedLevels: Array.isArray(raw?.completedLevels) ? raw.completedLevels : [],
          bestScores: raw?.bestScores && typeof raw.bestScores === "object" ? raw.bestScores : {},
          seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : [],
          totalScore: Number.isFinite(raw?.totalScore) ? raw.totalScore : 0
        };
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      void this.audio.load({
        bgm: "assets/audio/cryo_ambient.mp3",
        place: "assets/audio/sfx_place.wav",
        remove: "assets/audio/sfx_remove.wav",
        cryo: "assets/audio/sfx_cryo.wav",
        win: "assets/audio/sfx_win.wav",
        warn: "assets/audio/sfx_warn.wav",
        click: "assets/audio/sfx_click.wav",
        hint: "assets/audio/sfx_hint.wav"
      });
      this.ui = new UIController({
        onStartGame: () => this.startGame(),
        onSelectGate: (g) => this.selectGate(g),
        onUndo: () => this.undo(),
        onReset: () => this.resetCircuit(),
        onHint: () => this.applyHint(),
        onCryoPulse: () => this.triggerCryoPulse(),
        onToggleMute: () => this.toggleMute(),
        onSelectLevel: (idx) => this.loadLevel(idx, true),
        onNextLevel: () => this.nextLevel(),
        onReplayLevel: () => this.loadLevel(this.levelIndex, false),
        onCancelCnot: () => this.cancelPendingCnot(),
        onConceptDismiss: () => this.syncAll(),
        onUiClick: () => this.playSfx("click")
      });
      this.circuitScene = new CircuitScene();
      this.circuitScene.setHooks({
        onSlotClick: (q, c) => this.handleSlotClick(q, c),
        onSceneReady: () => {
          this.loadLevel(0, false);
          if (this.screen === "title") {
            this.ui.showTitle();
          }
        }
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        backgroundColor: "#070b14",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.circuitScene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      registerAutoSave(() => ({ cryo_qubit_progress: this.save }), { intervalMs: 12e3 });
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
      let lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - lastTs) / 1e3, 0.05);
        lastTs = now;
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      this.exposeWindowHandle();
    }
    unlockAudio() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      void this.audio.unlock();
      this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 700 });
      this.ui.setMutedIcon(this.audio.isMuted());
    }
    playSfx(key) {
      if (!this.audioUnlocked) return;
      this.audio.playSfx(key);
    }
    toggleMute() {
      this.unlockAudio();
      this.audio.toggleMute();
      this.ui.setMutedIcon(this.audio.isMuted());
    }
    startGame() {
      this.unlockAudio();
      this.playSfx("click");
      this.screen = "playing";
      this.ui.showGameplay();
      this.loadLevel(this.levelIndex, true);
    }
    get currentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    loadLevel(index, triggerIntroConcepts = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel;
      this.gates = [];
      this.undoStack = [];
      this.selectedGate = lvl.availableGates[0];
      this.pendingCnot = null;
      this.highlightSlot = null;
      this.activeHintBanner = null;
      this.tutorialStepIndex = 0;
      this.temperatureMk = 15;
      this.cryoCooldown = 0;
      this.warnCooldown = 0;
      this.winDelayTimer = -1;
      this.levelSolved = false;
      this.ui.renderLevelHeader(lvl);
      this.ui.renderLevelsModal(this.levelIndex, this.save);
      this.recomputeQuantum();
      this.updateTutorialState();
      this.syncAll();
      if (triggerIntroConcepts && this.screen === "playing") {
        const unseen = lvl.introConceptIds.filter((id) => !this.save.seenConcepts.includes(id));
        if (unseen.length > 0) {
          this.save.seenConcepts.push(...unseen);
          void saveState("cryo_qubit_progress", this.save);
          this.ui.queueConceptPopups(unseen);
        }
      }
    }
    nextLevel() {
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, true);
      } else {
        this.loadLevel(0, false);
      }
    }
    selectGate(gate) {
      this.unlockAudio();
      this.playSfx("click");
      this.selectedGate = gate;
      this.pendingCnot = null;
      if (this.levelIndex === 0 && this.tutorialStepIndex === 0 && gate === "H") {
        this.tutorialStepIndex = 1;
      }
      this.updateTutorialState();
      this.syncAll();
    }
    cancelPendingCnot() {
      this.pendingCnot = null;
      this.playSfx("click");
      this.syncAll();
    }
    pushUndo() {
      this.undoStack.push(this.gates.map((g) => ({ ...g })));
      if (this.undoStack.length > 30) {
        this.undoStack.shift();
      }
    }
    undo() {
      if (this.undoStack.length === 0 || this.levelSolved) return;
      this.playSfx("remove");
      this.gates = this.undoStack.pop();
      this.pendingCnot = null;
      this.activeHintBanner = null;
      this.recomputeQuantum();
      this.updateTutorialState();
      this.syncAll();
    }
    resetCircuit() {
      if (this.gates.length === 0 && !this.pendingCnot) return;
      this.pushUndo();
      this.playSfx("remove");
      this.gates = [];
      this.pendingCnot = null;
      this.activeHintBanner = null;
      this.highlightSlot = null;
      this.levelSolved = false;
      this.winDelayTimer = -1;
      this.recomputeQuantum();
      this.updateTutorialState();
      this.syncAll();
    }
    handleSlotClick(qubit, col) {
      if (this.screen !== "playing" || this.ui.isModalOpen() || this.levelSolved) return;
      this.unlockAudio();
      const lvl = this.currentLevel;
      if (this.pendingCnot) {
        if (this.pendingCnot.col === col && this.pendingCnot.qubit !== qubit) {
          this.pushUndo();
          this.gates = this.gates.filter(
            (g) => g.col !== col || g.qubit !== this.pendingCnot.qubit && g.targetQubit !== this.pendingCnot.qubit && g.qubit !== qubit && g.targetQubit !== qubit
          );
          this.gates.push({
            id: `g_${this.gateIdCounter++}`,
            type: "CNOT",
            col,
            qubit: this.pendingCnot.qubit,
            targetQubit: qubit
          });
          this.pendingCnot = null;
          this.addGateHeat();
          this.playSfx("place");
          this.circuitScene.triggerGateBurst(qubit, col, 61695);
          this.onCircuitModified();
          return;
        } else {
          this.pendingCnot = null;
          this.syncAll();
          return;
        }
      }
      const existingIdx = this.gates.findIndex(
        (g) => g.col === col && (g.qubit === qubit || g.targetQubit === qubit)
      );
      if (existingIdx !== -1) {
        this.pushUndo();
        this.gates.splice(existingIdx, 1);
        this.playSfx("remove");
        this.onCircuitModified();
        return;
      }
      if (this.selectedGate === "CNOT") {
        if (lvl.numQubits === 2) {
          const targetQubit = qubit === 0 ? 1 : 0;
          this.pushUndo();
          this.gates = this.gates.filter((g) => g.col !== col);
          this.gates.push({
            id: `g_${this.gateIdCounter++}`,
            type: "CNOT",
            col,
            qubit,
            targetQubit
          });
          this.addGateHeat();
          this.playSfx("place");
          this.circuitScene.triggerGateBurst(targetQubit, col, 61695);
          this.onCircuitModified();
        } else {
          this.pendingCnot = { col, qubit };
          this.playSfx("click");
          this.syncAll();
        }
        return;
      }
      this.pushUndo();
      this.gates.push({
        id: `g_${this.gateIdCounter++}`,
        type: this.selectedGate,
        col,
        qubit
      });
      this.addGateHeat();
      this.playSfx("place");
      const burstColor = this.selectedGate === "Z" || this.selectedGate === "S" ? 12610815 : this.selectedGate === "X" ? 16752451 : 61695;
      this.circuitScene.triggerGateBurst(qubit, col, burstColor);
      this.onCircuitModified();
    }
    addGateHeat() {
      const lvl = this.currentLevel;
      if (lvl.heatPerGate > 0) {
        this.temperatureMk = Math.min(98, this.temperatureMk + lvl.heatPerGate);
      }
    }
    onCircuitModified() {
      this.activeHintBanner = null;
      this.highlightSlot = null;
      this.recomputeQuantum();
      this.updateTutorialState();
      this.syncAll();
      this.checkWinCondition();
    }
    triggerCryoPulse() {
      const lvl = this.currentLevel;
      if (!lvl.cryoEnabled || this.cryoCooldown > 0.05) return;
      this.unlockAudio();
      this.temperatureMk = Math.max(15, this.temperatureMk - 38);
      this.cryoCooldown = 3.5;
      this.playSfx("cryo");
      this.circuitScene.triggerCryoShockwave();
      this.recomputeQuantum();
      this.syncAll();
      this.checkWinCondition();
    }
    applyHint() {
      if (this.screen !== "playing" || this.levelSolved) return;
      this.unlockAudio();
      const lvl = this.currentLevel;
      for (const step of lvl.solutionHints) {
        const exists = this.gates.some(
          (g) => g.type === step.type && g.col === step.col && g.qubit === step.qubit && (step.type !== "CNOT" || g.targetQubit === step.targetQubit)
        );
        if (!exists) {
          this.selectedGate = step.type;
          this.highlightSlot = { qubit: step.qubit, col: step.col };
          this.activeHintBanner = {
            title: `Hint: Place ${step.type} Gate`,
            body: step.text
          };
          this.playSfx("hint");
          this.syncAll();
          return;
        }
      }
      if (this.temperatureMk > 32 && lvl.cryoEnabled) {
        this.activeHintBanner = {
          title: "Hint: Cool the Dilution Fridge!",
          body: "Your circuit logic is right, but thermal noise is scrambling the state! Tap CRYO PULSE to cool back near 15 mK."
        };
      } else {
        this.activeHintBanner = {
          title: "Hint: Check Extra Gates",
          body: "You have an extra gate altering the interference. Tap an extra gate to remove it, or tap Reset to try cleanly."
        };
      }
      this.playSfx("hint");
      this.syncAll();
    }
    recomputeQuantum() {
      const lvl = this.currentLevel;
      this.simResult = simulateCircuit(
        lvl.numQubits,
        lvl.numCols,
        this.gates,
        lvl.targetProbs,
        this.temperatureMk
      );
    }
    updateTutorialState() {
      const lvl = this.currentLevel;
      if (!lvl.tutorialSteps || lvl.tutorialSteps.length === 0) {
        return;
      }
      const hasH = this.gates.some((g) => g.type === "H" && g.qubit === 0 && g.col === 0);
      if (hasH) {
        this.tutorialStepIndex = lvl.tutorialSteps.length;
        this.highlightSlot = null;
        return;
      }
      const step = lvl.tutorialSteps[this.tutorialStepIndex];
      if (step?.highlightSlot) {
        this.highlightSlot = step.highlightSlot;
      }
    }
    checkWinCondition() {
      if (this.levelSolved || !this.simResult) return;
      if (this.simResult.isAligned) {
        this.levelSolved = true;
        this.winDelayTimer = 0.85;
        this.playSfx("win");
        this.circuitScene.triggerVictoryShockwave();
        if (navigator.vibrate) {
          navigator.vibrate(25);
        }
      }
    }
    finalizeVictory() {
      const lvl = this.currentLevel;
      const fidelityPct = Math.round(this.simResult.fidelity * 100);
      const cryoBonus = Math.max(0, Math.round((35 - this.temperatureMk) * 20));
      const levelScore = 800 + cryoBonus + Math.max(0, (8 - this.gates.length) * 30);
      if (!this.save.completedLevels.includes(lvl.id)) {
        this.save.completedLevels.push(lvl.id);
      }
      this.save.unlockedLevel = Math.max(this.save.unlockedLevel, Math.min(LEVELS.length, lvl.id + 1));
      const prevBest = this.save.bestScores[lvl.id] ?? 0;
      if (levelScore > prevBest) {
        this.save.bestScores[lvl.id] = levelScore;
      }
      this.save.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
      void saveState("cryo_qubit_progress", this.save);
      this.ui.renderLevelsModal(this.levelIndex, this.save);
      this.ui.showVictoryModal(
        lvl,
        fidelityPct,
        this.temperatureMk,
        levelScore,
        this.levelIndex + 1 < LEVELS.length
      );
    }
    stepSimulation(dt) {
      if (this.screen !== "playing" || this.ui.isModalOpen()) return;
      const lvl = this.currentLevel;
      if (this.levelSolved && this.winDelayTimer > 0) {
        this.winDelayTimer -= dt;
        if (this.winDelayTimer <= 0) {
          this.winDelayTimer = -1;
          this.finalizeVictory();
        }
        return;
      }
      if (this.cryoCooldown > 0) {
        this.cryoCooldown = Math.max(0, this.cryoCooldown - dt);
      }
      if (this.warnCooldown > 0) {
        this.warnCooldown = Math.max(0, this.warnCooldown - dt);
      }
      if (lvl.thermalDriftPerSec > 0 && !this.levelSolved) {
        this.temperatureMk = Math.min(96, this.temperatureMk + lvl.thermalDriftPerSec * dt);
        if (this.temperatureMk >= 62 && this.warnCooldown <= 0) {
          this.warnCooldown = 4;
          this.playSfx("warn");
        }
        this.recomputeQuantum();
        this.circuitScene.updateTemperature(this.temperatureMk);
        this.ui.renderSimulation(this.simResult);
      }
      this.ui.renderTemperature(this.temperatureMk, this.cryoCooldown, lvl.cryoEnabled);
    }
    syncAll() {
      const lvl = this.currentLevel;
      const tutStep = lvl.tutorialSteps && this.tutorialStepIndex < lvl.tutorialSteps.length ? lvl.tutorialSteps[this.tutorialStepIndex] : null;
      this.ui.renderGatePalette(lvl.availableGates, this.selectedGate, tutStep?.highlightGate);
      this.ui.renderActionStates(this.undoStack.length > 0, this.gates.length > 0);
      this.ui.renderCnotBanner(this.pendingCnot ? this.pendingCnot.qubit : null);
      this.ui.renderGuideBanner(this.activeHintBanner ?? tutStep);
      this.ui.renderTemperature(this.temperatureMk, this.cryoCooldown, lvl.cryoEnabled);
      this.ui.renderSimulation(this.simResult);
      this.circuitScene.setCircuitState(
        lvl,
        this.gates,
        this.simResult,
        this.temperatureMk,
        this.selectedGate,
        this.pendingCnot,
        this.highlightSlot
      );
    }
    handleKeyDown(e) {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== "playing") return;
      if (this.ui.isModalOpen()) {
        if (e.key === "Escape" || e.key === "Enter") {
          this.ui.advanceConceptModal();
        }
        return;
      }
      const lvl = this.currentLevel;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= lvl.availableGates.length) {
        this.selectGate(lvl.availableGates[num - 1]);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        this.undo();
      } else if (e.key.toLowerCase() === "u") {
        this.undo();
      } else if (e.key.toLowerCase() === "r") {
        this.resetCircuit();
      } else if (e.key.toLowerCase() === " ") {
        e.preventDefault();
        this.triggerCryoPulse();
      } else if (e.key === "Escape" && this.pendingCnot) {
        this.cancelPendingCnot();
      }
    }
    exposeWindowHandle() {
      const app2 = this;
      window.game = {
        get state() {
          return {
            screen: app2.screen,
            score: app2.save.totalScore,
            lives: 3,
            levelIndex: app2.levelIndex,
            levelTitle: app2.currentLevel.title,
            temperatureMk: Math.round(app2.temperatureMk * 10) / 10,
            fidelity: Math.round((app2.simResult?.fidelity ?? 0) * 100),
            gatesPlaced: app2.gates.length,
            selectedGate: app2.selectedGate,
            modalOpen: app2.ui.isModalOpen(),
            player: { x: 0, y: 0 }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.stepSimulation(dt);
            app2.circuitScene.stepVisuals(dt);
          }
        },
        pause() {
          app2.paused = true;
        },
        resume() {
          app2.paused = false;
        },
        loadLevel(index) {
          app2.loadLevel(index, false);
        },
        triggerCryoPulse() {
          app2.triggerCryoPulse();
        },
        applyHint() {
          app2.applyHint();
        },
        dismissModal() {
          app2.ui.closeAllModals();
        }
      };
    }
  };
  var app = new CryoQubitLabApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWs4alRvcS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvQ2lyY3VpdFNjZW5lLnRzIiwgIi4uL3NyYy9xdWFudHVtLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL2dsb3NzYXJ5LnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENpcmN1aXRTY2VuZSB9IGZyb20gJy4vQ2lyY3VpdFNjZW5lJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IHNpbXVsYXRlQ2lyY3VpdCB9IGZyb20gJy4vcXVhbnR1bSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEdhdGVUeXBlLCBMZXZlbENvbmZpZywgUGxhY2VkR2F0ZSwgU2F2ZVByb2dyZXNzLCBTaW11bGF0aW9uUmVzdWx0IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIGJlc3RTY29yZXM6IHt9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB0b3RhbFNjb3JlOiAwLFxufTtcblxuY2xhc3MgQ3J5b1F1Yml0TGFiQXBwIHtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgY2lyY3VpdFNjZW5lITogQ2lyY3VpdFNjZW5lO1xuICBwcml2YXRlIHVpITogVUlDb250cm9sbGVyO1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oeyBiZ21Wb2x1bWU6IDAuMzIsIHNmeFZvbHVtZTogMC42NSB9KTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZVByb2dyZXNzID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgZ2F0ZXM6IFBsYWNlZEdhdGVbXSA9IFtdO1xuICBwcml2YXRlIHVuZG9TdGFjazogUGxhY2VkR2F0ZVtdW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEdhdGU6IEdhdGVUeXBlID0gJ0gnO1xuICBwcml2YXRlIHBlbmRpbmdDbm90OiB7IGNvbDogbnVtYmVyOyBxdWJpdDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaWdobGlnaHRTbG90OiB7IHF1Yml0OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVIaW50QmFubmVyOiB7IHRpdGxlOiBzdHJpbmc7IGJvZHk6IHN0cmluZyB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuXG4gIHByaXZhdGUgdGVtcGVyYXR1cmVNayA9IDE1LjA7XG4gIHByaXZhdGUgY3J5b0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSB3YXJuQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHdpbkRlbGF5VGltZXIgPSAtMTtcbiAgcHJpdmF0ZSBsZXZlbFNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1SZXN1bHQhOiBTaW11bGF0aW9uUmVzdWx0O1xuICBwcml2YXRlIGdhdGVJZENvdW50ZXIgPSAxO1xuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBmb250cyBzbyBjYW52YXMgdGV4dCB1c2VzIFNwYWNlTW9uby9DaGFrcmFQZXRjaFxuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA0MDApKSxcbiAgICAgIF0pO1xuICAgIH1cblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgZGVmZW5zaXZlbHlcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPj4oJ2NyeW9fcXViaXRfcHJvZ3Jlc3MnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgLi4ucmF3LFxuICAgICAgICB1bmxvY2tlZExldmVsOiBOdW1iZXIuaXNGaW5pdGUocmF3Py51bmxvY2tlZExldmVsKSA/IChyYXcudW5sb2NrZWRMZXZlbCBhcyBudW1iZXIpIDogMSxcbiAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhdz8uY29tcGxldGVkTGV2ZWxzKSA/IHJhdy5jb21wbGV0ZWRMZXZlbHMgOiBbXSxcbiAgICAgICAgYmVzdFNjb3JlczogcmF3Py5iZXN0U2NvcmVzICYmIHR5cGVvZiByYXcuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcgPyByYXcuYmVzdFNjb3JlcyA6IHt9LFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3Py5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cyA6IFtdLFxuICAgICAgICB0b3RhbFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py50b3RhbFNjb3JlKSA/IChyYXcudG90YWxTY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICAgIH07XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICAvLyBMb2FkIGF1ZGlvIHRyYWNrcyAoZGVjb2RlZCBsYXppbHkgYWZ0ZXIgZmlyc3QgdXNlciBnZXN0dXJlKVxuICAgIHZvaWQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jcnlvX2FtYmllbnQubXAzJyxcbiAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgcmVtb3ZlOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZW1vdmUud2F2JyxcbiAgICAgIGNyeW86ICdhc3NldHMvYXVkaW8vc2Z4X2NyeW8ud2F2JyxcbiAgICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9zZnhfd2luLndhdicsXG4gICAgICB3YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGhpbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2hpbnQud2F2JyxcbiAgICB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25TZWxlY3RHYXRlOiAoZykgPT4gdGhpcy5zZWxlY3RHYXRlKGcpLFxuICAgICAgb25VbmRvOiAoKSA9PiB0aGlzLnVuZG8oKSxcbiAgICAgIG9uUmVzZXQ6ICgpID0+IHRoaXMucmVzZXRDaXJjdWl0KCksXG4gICAgICBvbkhpbnQ6ICgpID0+IHRoaXMuYXBwbHlIaW50KCksXG4gICAgICBvbkNyeW9QdWxzZTogKCkgPT4gdGhpcy50cmlnZ2VyQ3J5b1B1bHNlKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25TZWxlY3RMZXZlbDogKGlkeCkgPT4gdGhpcy5sb2FkTGV2ZWwoaWR4LCB0cnVlKSxcbiAgICAgIG9uTmV4dExldmVsOiAoKSA9PiB0aGlzLm5leHRMZXZlbCgpLFxuICAgICAgb25SZXBsYXlMZXZlbDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCBmYWxzZSksXG4gICAgICBvbkNhbmNlbENub3Q6ICgpID0+IHRoaXMuY2FuY2VsUGVuZGluZ0Nub3QoKSxcbiAgICAgIG9uQ29uY2VwdERpc21pc3M6ICgpID0+IHRoaXMuc3luY0FsbCgpLFxuICAgICAgb25VaUNsaWNrOiAoKSA9PiB0aGlzLnBsYXlTZngoJ2NsaWNrJyksXG4gICAgfSk7XG5cbiAgICB0aGlzLmNpcmN1aXRTY2VuZSA9IG5ldyBDaXJjdWl0U2NlbmUoKTtcbiAgICB0aGlzLmNpcmN1aXRTY2VuZS5zZXRIb29rcyh7XG4gICAgICBvblNsb3RDbGljazogKHEsIGMpID0+IHRoaXMuaGFuZGxlU2xvdENsaWNrKHEsIGMpLFxuICAgICAgb25TY2VuZVJlYWR5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MGIxNCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuY2lyY3VpdFNjZW5lXSxcbiAgICB9O1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB0aGlzLnBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgY3J5b19xdWJpdF9wcm9ncmVzczogdGhpcy5zYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgLy8gQmluZCBrZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSkpO1xuXG4gICAgLy8gRml4ZWQtc3RlcCB0aGVybWFsL2Nvb2xkb3duIHNpbXVsYXRpb24gdGlja1xuICAgIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSBsYXN0VHMpIC8gMTAwMCwgMC4wNSk7XG4gICAgICBsYXN0VHMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuXG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQXVkaW8oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW9VbmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNzAwIH0pO1xuICAgIHRoaXMudWkuc2V0TXV0ZWRJY29uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpb1VubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMudWkuc2V0TXV0ZWRJY29uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgY3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF0gPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCB0cmlnZ2VySW50cm9Db25jZXB0cyA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICB0aGlzLmdhdGVzID0gW107XG4gICAgdGhpcy51bmRvU3RhY2sgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkR2F0ZSA9IGx2bC5hdmFpbGFibGVHYXRlc1swXTtcbiAgICB0aGlzLnBlbmRpbmdDbm90ID0gbnVsbDtcbiAgICB0aGlzLmhpZ2hsaWdodFNsb3QgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlSGludEJhbm5lciA9IG51bGw7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy50ZW1wZXJhdHVyZU1rID0gMTUuMDtcbiAgICB0aGlzLmNyeW9Db29sZG93biA9IDA7XG4gICAgdGhpcy53YXJuQ29vbGRvd24gPSAwO1xuICAgIHRoaXMud2luRGVsYXlUaW1lciA9IC0xO1xuICAgIHRoaXMubGV2ZWxTb2x2ZWQgPSBmYWxzZTtcblxuICAgIHRoaXMudWkucmVuZGVyTGV2ZWxIZWFkZXIobHZsKTtcbiAgICB0aGlzLnVpLnJlbmRlckxldmVsc01vZGFsKHRoaXMubGV2ZWxJbmRleCwgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlY29tcHV0ZVF1YW50dW0oKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsU3RhdGUoKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcblxuICAgIC8vIEF1dG8tdHJpZ2dlciBlZHVjYXRpb25hbCBjb25jZXB0IHBvcC11cHMgZm9yIG5ldyBjb25jZXB0cyBvbiBmaXJzdCBlbmNvdW50ZXJcbiAgICBpZiAodHJpZ2dlckludHJvQ29uY2VwdHMgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdW5zZWVuID0gbHZsLmludHJvQ29uY2VwdElkcy5maWx0ZXIoKGlkKSA9PiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpO1xuICAgICAgaWYgKHVuc2Vlbi5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCguLi51bnNlZW4pO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnY3J5b19xdWJpdF9wcm9ncmVzcycsIHRoaXMuc2F2ZSk7XG4gICAgICAgIHRoaXMudWkucXVldWVDb25jZXB0UG9wdXBzKHVuc2Vlbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0R2F0ZShnYXRlOiBHYXRlVHlwZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zZWxlY3RlZEdhdGUgPSBnYXRlO1xuICAgIHRoaXMucGVuZGluZ0Nub3QgPSBudWxsO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPT09IDAgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMCAmJiBnYXRlID09PSAnSCcpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAxO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsU3RhdGUoKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsUGVuZGluZ0Nub3QoKTogdm9pZCB7XG4gICAgdGhpcy5wZW5kaW5nQ25vdCA9IG51bGw7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoVW5kbygpOiB2b2lkIHtcbiAgICB0aGlzLnVuZG9TdGFjay5wdXNoKHRoaXMuZ2F0ZXMubWFwKChnKSA9PiAoeyAuLi5nIH0pKSk7XG4gICAgaWYgKHRoaXMudW5kb1N0YWNrLmxlbmd0aCA+IDMwKSB7XG4gICAgICB0aGlzLnVuZG9TdGFjay5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5kbygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmRvU3RhY2subGVuZ3RoID09PSAwIHx8IHRoaXMubGV2ZWxTb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLnBsYXlTZngoJ3JlbW92ZScpO1xuICAgIHRoaXMuZ2F0ZXMgPSB0aGlzLnVuZG9TdGFjay5wb3AoKSE7XG4gICAgdGhpcy5wZW5kaW5nQ25vdCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVIaW50QmFubmVyID0gbnVsbDtcbiAgICB0aGlzLnJlY29tcHV0ZVF1YW50dW0oKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsU3RhdGUoKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDaXJjdWl0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhdGVzLmxlbmd0aCA9PT0gMCAmJiAhdGhpcy5wZW5kaW5nQ25vdCkgcmV0dXJuO1xuICAgIHRoaXMucHVzaFVuZG8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ3JlbW92ZScpO1xuICAgIHRoaXMuZ2F0ZXMgPSBbXTtcbiAgICB0aGlzLnBlbmRpbmdDbm90ID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUhpbnRCYW5uZXIgPSBudWxsO1xuICAgIHRoaXMuaGlnaGxpZ2h0U2xvdCA9IG51bGw7XG4gICAgdGhpcy5sZXZlbFNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMud2luRGVsYXlUaW1lciA9IC0xO1xuICAgIHRoaXMucmVjb21wdXRlUXVhbnR1bSgpO1xuICAgIHRoaXMudXBkYXRlVHV0b3JpYWxTdGF0ZSgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTbG90Q2xpY2socXViaXQ6IG51bWJlciwgY29sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzTW9kYWxPcGVuKCkgfHwgdGhpcy5sZXZlbFNvbHZlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuXG4gICAgLy8gMS4gSWYgY29tcGxldGluZyBhIHBlbmRpbmcgQ05PVCBpbiB0aGlzIGNvbHVtblxuICAgIGlmICh0aGlzLnBlbmRpbmdDbm90KSB7XG4gICAgICBpZiAodGhpcy5wZW5kaW5nQ25vdC5jb2wgPT09IGNvbCAmJiB0aGlzLnBlbmRpbmdDbm90LnF1Yml0ICE9PSBxdWJpdCkge1xuICAgICAgICB0aGlzLnB1c2hVbmRvKCk7XG4gICAgICAgIC8vIFJlbW92ZSBhbnkgZXhpc3RpbmcgZ2F0ZXMgb2NjdXB5aW5nIGNvbnRyb2wgb3IgdGFyZ2V0IGluIHRoaXMgY29sdW1uXG4gICAgICAgIHRoaXMuZ2F0ZXMgPSB0aGlzLmdhdGVzLmZpbHRlcihcbiAgICAgICAgICAoZykgPT5cbiAgICAgICAgICAgIGcuY29sICE9PSBjb2wgfHxcbiAgICAgICAgICAgIChnLnF1Yml0ICE9PSB0aGlzLnBlbmRpbmdDbm90IS5xdWJpdCAmJlxuICAgICAgICAgICAgICBnLnRhcmdldFF1Yml0ICE9PSB0aGlzLnBlbmRpbmdDbm90IS5xdWJpdCAmJlxuICAgICAgICAgICAgICBnLnF1Yml0ICE9PSBxdWJpdCAmJlxuICAgICAgICAgICAgICBnLnRhcmdldFF1Yml0ICE9PSBxdWJpdCksXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZ2F0ZXMucHVzaCh7XG4gICAgICAgICAgaWQ6IGBnXyR7dGhpcy5nYXRlSWRDb3VudGVyKyt9YCxcbiAgICAgICAgICB0eXBlOiAnQ05PVCcsXG4gICAgICAgICAgY29sLFxuICAgICAgICAgIHF1Yml0OiB0aGlzLnBlbmRpbmdDbm90LnF1Yml0LFxuICAgICAgICAgIHRhcmdldFF1Yml0OiBxdWJpdCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMucGVuZGluZ0Nub3QgPSBudWxsO1xuICAgICAgICB0aGlzLmFkZEdhdGVIZWF0KCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgncGxhY2UnKTtcbiAgICAgICAgdGhpcy5jaXJjdWl0U2NlbmUudHJpZ2dlckdhdGVCdXJzdChxdWJpdCwgY29sLCAweDAwZjBmZik7XG4gICAgICAgIHRoaXMub25DaXJjdWl0TW9kaWZpZWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xpY2tlZCBzYW1lIHNsb3Qgb3IgZGlmZmVyZW50IGNvbHVtbiAtPiBjYW5jZWwgcGVuZGluZyBDTk9UXG4gICAgICAgIHRoaXMucGVuZGluZ0Nub3QgPSBudWxsO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIGlmIGNsaWNraW5nIGFuIGFscmVhZHktb2NjdXBpZWQgc2xvdCAtPiByZW1vdmUgdGhhdCBnYXRlIVxuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5nYXRlcy5maW5kSW5kZXgoXG4gICAgICAoZykgPT4gZy5jb2wgPT09IGNvbCAmJiAoZy5xdWJpdCA9PT0gcXViaXQgfHwgZy50YXJnZXRRdWJpdCA9PT0gcXViaXQpLFxuICAgICk7XG4gICAgaWYgKGV4aXN0aW5nSWR4ICE9PSAtMSkge1xuICAgICAgdGhpcy5wdXNoVW5kbygpO1xuICAgICAgdGhpcy5nYXRlcy5zcGxpY2UoZXhpc3RpbmdJZHgsIDEpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdyZW1vdmUnKTtcbiAgICAgIHRoaXMub25DaXJjdWl0TW9kaWZpZWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBQbGFjaW5nIGEgbmV3IGdhdGVcbiAgICBpZiAodGhpcy5zZWxlY3RlZEdhdGUgPT09ICdDTk9UJykge1xuICAgICAgaWYgKGx2bC5udW1RdWJpdHMgPT09IDIpIHtcbiAgICAgICAgLy8gRWZmb3J0bGVzcyAxLWNsaWNrIENOT1Qgb24gMi1xdWJpdCBib2FyZHMhXG4gICAgICAgIGNvbnN0IHRhcmdldFF1Yml0ID0gcXViaXQgPT09IDAgPyAxIDogMDtcbiAgICAgICAgdGhpcy5wdXNoVW5kbygpO1xuICAgICAgICB0aGlzLmdhdGVzID0gdGhpcy5nYXRlcy5maWx0ZXIoKGcpID0+IGcuY29sICE9PSBjb2wpO1xuICAgICAgICB0aGlzLmdhdGVzLnB1c2goe1xuICAgICAgICAgIGlkOiBgZ18ke3RoaXMuZ2F0ZUlkQ291bnRlcisrfWAsXG4gICAgICAgICAgdHlwZTogJ0NOT1QnLFxuICAgICAgICAgIGNvbCxcbiAgICAgICAgICBxdWJpdCxcbiAgICAgICAgICB0YXJnZXRRdWJpdCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYWRkR2F0ZUhlYXQoKTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdwbGFjZScpO1xuICAgICAgICB0aGlzLmNpcmN1aXRTY2VuZS50cmlnZ2VyR2F0ZUJ1cnN0KHRhcmdldFF1Yml0LCBjb2wsIDB4MDBmMGZmKTtcbiAgICAgICAgdGhpcy5vbkNpcmN1aXRNb2RpZmllZCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTXVsdGktcXViaXQgYm9hcmQ6IHNldCBjb250cm9sIGFuZCBoaWdobGlnaHQgdmFsaWQgdGFyZ2V0IHJhaWxzIGluIHNhbWUgY29sdW1uXG4gICAgICAgIHRoaXMucGVuZGluZ0Nub3QgPSB7IGNvbCwgcXViaXQgfTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTaW5nbGUtcXViaXQgZ2F0ZSAoSCwgWiwgUywgWClcbiAgICB0aGlzLnB1c2hVbmRvKCk7XG4gICAgdGhpcy5nYXRlcy5wdXNoKHtcbiAgICAgIGlkOiBgZ18ke3RoaXMuZ2F0ZUlkQ291bnRlcisrfWAsXG4gICAgICB0eXBlOiB0aGlzLnNlbGVjdGVkR2F0ZSxcbiAgICAgIGNvbCxcbiAgICAgIHF1Yml0LFxuICAgIH0pO1xuICAgIHRoaXMuYWRkR2F0ZUhlYXQoKTtcbiAgICB0aGlzLnBsYXlTZngoJ3BsYWNlJyk7XG4gICAgY29uc3QgYnVyc3RDb2xvciA9XG4gICAgICB0aGlzLnNlbGVjdGVkR2F0ZSA9PT0gJ1onIHx8IHRoaXMuc2VsZWN0ZWRHYXRlID09PSAnUydcbiAgICAgICAgPyAweGMwNmNmZlxuICAgICAgICA6IHRoaXMuc2VsZWN0ZWRHYXRlID09PSAnWCdcbiAgICAgICAgICA/IDB4ZmY5ZjQzXG4gICAgICAgICAgOiAweDAwZjBmZjtcbiAgICB0aGlzLmNpcmN1aXRTY2VuZS50cmlnZ2VyR2F0ZUJ1cnN0KHF1Yml0LCBjb2wsIGJ1cnN0Q29sb3IpO1xuICAgIHRoaXMub25DaXJjdWl0TW9kaWZpZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkR2F0ZUhlYXQoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgaWYgKGx2bC5oZWF0UGVyR2F0ZSA+IDApIHtcbiAgICAgIHRoaXMudGVtcGVyYXR1cmVNayA9IE1hdGgubWluKDk4LCB0aGlzLnRlbXBlcmF0dXJlTWsgKyBsdmwuaGVhdFBlckdhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DaXJjdWl0TW9kaWZpZWQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVIaW50QmFubmVyID0gbnVsbDtcbiAgICB0aGlzLmhpZ2hsaWdodFNsb3QgPSBudWxsO1xuICAgIHRoaXMucmVjb21wdXRlUXVhbnR1bSgpO1xuICAgIHRoaXMudXBkYXRlVHV0b3JpYWxTdGF0ZSgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIHRoaXMuY2hlY2tXaW5Db25kaXRpb24oKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ3J5b1B1bHNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmICghbHZsLmNyeW9FbmFibGVkIHx8IHRoaXMuY3J5b0Nvb2xkb3duID4gMC4wNSkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnRlbXBlcmF0dXJlTWsgPSBNYXRoLm1heCgxNS4wLCB0aGlzLnRlbXBlcmF0dXJlTWsgLSAzOCk7XG4gICAgdGhpcy5jcnlvQ29vbGRvd24gPSAzLjU7XG4gICAgdGhpcy5wbGF5U2Z4KCdjcnlvJyk7XG4gICAgdGhpcy5jaXJjdWl0U2NlbmUudHJpZ2dlckNyeW9TaG9ja3dhdmUoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVF1YW50dW0oKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLmNoZWNrV2luQ29uZGl0aW9uKCk7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubGV2ZWxTb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG5cbiAgICAvLyBGaW5kIGZpcnN0IHNvbHV0aW9uIHN0ZXAgbm90IHlldCBwcmVzZW50IGluIGNpcmN1aXRcbiAgICBmb3IgKGNvbnN0IHN0ZXAgb2YgbHZsLnNvbHV0aW9uSGludHMpIHtcbiAgICAgIGNvbnN0IGV4aXN0cyA9IHRoaXMuZ2F0ZXMuc29tZShcbiAgICAgICAgKGcpID0+XG4gICAgICAgICAgZy50eXBlID09PSBzdGVwLnR5cGUgJiZcbiAgICAgICAgICBnLmNvbCA9PT0gc3RlcC5jb2wgJiZcbiAgICAgICAgICBnLnF1Yml0ID09PSBzdGVwLnF1Yml0ICYmXG4gICAgICAgICAgKHN0ZXAudHlwZSAhPT0gJ0NOT1QnIHx8IGcudGFyZ2V0UXViaXQgPT09IHN0ZXAudGFyZ2V0UXViaXQpLFxuICAgICAgKTtcbiAgICAgIGlmICghZXhpc3RzKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRHYXRlID0gc3RlcC50eXBlO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodFNsb3QgPSB7IHF1Yml0OiBzdGVwLnF1Yml0LCBjb2w6IHN0ZXAuY29sIH07XG4gICAgICAgIHRoaXMuYWN0aXZlSGludEJhbm5lciA9IHtcbiAgICAgICAgICB0aXRsZTogYEhpbnQ6IFBsYWNlICR7c3RlcC50eXBlfSBHYXRlYCxcbiAgICAgICAgICBib2R5OiBzdGVwLnRleHQsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMucGxheVNmeCgnaGludCcpO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIElmIGFsbCBzb2x1dGlvbiBnYXRlcyBleGlzdCwgbWF5YmUgdGVtcGVyYXR1cmUgaXMgdG9vIGhpZ2ggb3IgZXh0cmEgZ2F0ZXMgZXhpc3RcbiAgICBpZiAodGhpcy50ZW1wZXJhdHVyZU1rID4gMzIgJiYgbHZsLmNyeW9FbmFibGVkKSB7XG4gICAgICB0aGlzLmFjdGl2ZUhpbnRCYW5uZXIgPSB7XG4gICAgICAgIHRpdGxlOiAnSGludDogQ29vbCB0aGUgRGlsdXRpb24gRnJpZGdlIScsXG4gICAgICAgIGJvZHk6ICdZb3VyIGNpcmN1aXQgbG9naWMgaXMgcmlnaHQsIGJ1dCB0aGVybWFsIG5vaXNlIGlzIHNjcmFtYmxpbmcgdGhlIHN0YXRlISBUYXAgQ1JZTyBQVUxTRSB0byBjb29sIGJhY2sgbmVhciAxNSBtSy4nLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVIaW50QmFubmVyID0ge1xuICAgICAgICB0aXRsZTogJ0hpbnQ6IENoZWNrIEV4dHJhIEdhdGVzJyxcbiAgICAgICAgYm9keTogJ1lvdSBoYXZlIGFuIGV4dHJhIGdhdGUgYWx0ZXJpbmcgdGhlIGludGVyZmVyZW5jZS4gVGFwIGFuIGV4dHJhIGdhdGUgdG8gcmVtb3ZlIGl0LCBvciB0YXAgUmVzZXQgdG8gdHJ5IGNsZWFubHkuJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHRoaXMucGxheVNmeCgnaGludCcpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVRdWFudHVtKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIHRoaXMuc2ltUmVzdWx0ID0gc2ltdWxhdGVDaXJjdWl0KFxuICAgICAgbHZsLm51bVF1Yml0cyxcbiAgICAgIGx2bC5udW1Db2xzLFxuICAgICAgdGhpcy5nYXRlcyxcbiAgICAgIGx2bC50YXJnZXRQcm9icyxcbiAgICAgIHRoaXMudGVtcGVyYXR1cmVNayxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbFN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmICghbHZsLnR1dG9yaWFsU3RlcHMgfHwgbHZsLnR1dG9yaWFsU3RlcHMubGVuZ3RoID09PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaGFzSCA9IHRoaXMuZ2F0ZXMuc29tZSgoZykgPT4gZy50eXBlID09PSAnSCcgJiYgZy5xdWJpdCA9PT0gMCAmJiBnLmNvbCA9PT0gMCk7XG4gICAgaWYgKGhhc0gpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSBsdmwudHV0b3JpYWxTdGVwcy5sZW5ndGg7XG4gICAgICB0aGlzLmhpZ2hsaWdodFNsb3QgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0ZXAgPSBsdmwudHV0b3JpYWxTdGVwc1t0aGlzLnR1dG9yaWFsU3RlcEluZGV4XTtcbiAgICBpZiAoc3RlcD8uaGlnaGxpZ2h0U2xvdCkge1xuICAgICAgdGhpcy5oaWdobGlnaHRTbG90ID0gc3RlcC5oaWdobGlnaHRTbG90O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tXaW5Db25kaXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxTb2x2ZWQgfHwgIXRoaXMuc2ltUmVzdWx0KSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2ltUmVzdWx0LmlzQWxpZ25lZCkge1xuICAgICAgdGhpcy5sZXZlbFNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLndpbkRlbGF5VGltZXIgPSAwLjg1O1xuICAgICAgdGhpcy5wbGF5U2Z4KCd3aW4nKTtcbiAgICAgIHRoaXMuY2lyY3VpdFNjZW5lLnRyaWdnZXJWaWN0b3J5U2hvY2t3YXZlKCk7XG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluYWxpemVWaWN0b3J5KCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IGZpZGVsaXR5UGN0ID0gTWF0aC5yb3VuZCh0aGlzLnNpbVJlc3VsdC5maWRlbGl0eSAqIDEwMCk7XG4gICAgY29uc3QgY3J5b0JvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoMzUgLSB0aGlzLnRlbXBlcmF0dXJlTWspICogMjApKTtcbiAgICBjb25zdCBsZXZlbFNjb3JlID0gODAwICsgY3J5b0JvbnVzICsgTWF0aC5tYXgoMCwgKDggLSB0aGlzLmdhdGVzLmxlbmd0aCkgKiAzMCk7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZExldmVscy5wdXNoKGx2bC5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZS51bmxvY2tlZExldmVsID0gTWF0aC5tYXgodGhpcy5zYXZlLnVubG9ja2VkTGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIGx2bC5pZCArIDEpKTtcbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZS5iZXN0U2NvcmVzW2x2bC5pZF0gPz8gMDtcbiAgICBpZiAobGV2ZWxTY29yZSA+IHByZXZCZXN0KSB7XG4gICAgICB0aGlzLnNhdmUuYmVzdFNjb3Jlc1tsdmwuaWRdID0gbGV2ZWxTY29yZTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLnRvdGFsU2NvcmUgPSBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZS5iZXN0U2NvcmVzKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnY3J5b19xdWJpdF9wcm9ncmVzcycsIHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLnVpLnJlbmRlckxldmVsc01vZGFsKHRoaXMubGV2ZWxJbmRleCwgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnVpLnNob3dWaWN0b3J5TW9kYWwoXG4gICAgICBsdmwsXG4gICAgICBmaWRlbGl0eVBjdCxcbiAgICAgIHRoaXMudGVtcGVyYXR1cmVNayxcbiAgICAgIGxldmVsU2NvcmUsXG4gICAgICB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG5cbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcblxuICAgIC8vIFZpY3RvcnkgY2VsZWJyYXRpb24gZGVsYXkgYmVmb3JlIG1vZGFsIGFwcGVhcnNcbiAgICBpZiAodGhpcy5sZXZlbFNvbHZlZCAmJiB0aGlzLndpbkRlbGF5VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLndpbkRlbGF5VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy53aW5EZWxheVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy53aW5EZWxheVRpbWVyID0gLTE7XG4gICAgICAgIHRoaXMuZmluYWxpemVWaWN0b3J5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY3J5b0Nvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5jcnlvQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmNyeW9Db29sZG93biAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMud2FybkNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy53YXJuQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLndhcm5Db29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBUaGVybWFsIGRyaWZ0XG4gICAgaWYgKGx2bC50aGVybWFsRHJpZnRQZXJTZWMgPiAwICYmICF0aGlzLmxldmVsU29sdmVkKSB7XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlTWsgPSBNYXRoLm1pbig5NiwgdGhpcy50ZW1wZXJhdHVyZU1rICsgbHZsLnRoZXJtYWxEcmlmdFBlclNlYyAqIGR0KTtcbiAgICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlTWsgPj0gNjIgJiYgdGhpcy53YXJuQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLndhcm5Db29sZG93biA9IDQuMDtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlY29tcHV0ZVF1YW50dW0oKTtcbiAgICAgIHRoaXMuY2lyY3VpdFNjZW5lLnVwZGF0ZVRlbXBlcmF0dXJlKHRoaXMudGVtcGVyYXR1cmVNayk7XG4gICAgICB0aGlzLnVpLnJlbmRlclNpbXVsYXRpb24odGhpcy5zaW1SZXN1bHQpO1xuICAgIH1cblxuICAgIHRoaXMudWkucmVuZGVyVGVtcGVyYXR1cmUodGhpcy50ZW1wZXJhdHVyZU1rLCB0aGlzLmNyeW9Db29sZG93biwgbHZsLmNyeW9FbmFibGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICBjb25zdCB0dXRTdGVwID1cbiAgICAgIGx2bC50dXRvcmlhbFN0ZXBzICYmIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPCBsdmwudHV0b3JpYWxTdGVwcy5sZW5ndGhcbiAgICAgICAgPyBsdmwudHV0b3JpYWxTdGVwc1t0aGlzLnR1dG9yaWFsU3RlcEluZGV4XVxuICAgICAgICA6IG51bGw7XG5cbiAgICB0aGlzLnVpLnJlbmRlckdhdGVQYWxldHRlKGx2bC5hdmFpbGFibGVHYXRlcywgdGhpcy5zZWxlY3RlZEdhdGUsIHR1dFN0ZXA/LmhpZ2hsaWdodEdhdGUpO1xuICAgIHRoaXMudWkucmVuZGVyQWN0aW9uU3RhdGVzKHRoaXMudW5kb1N0YWNrLmxlbmd0aCA+IDAsIHRoaXMuZ2F0ZXMubGVuZ3RoID4gMCk7XG4gICAgdGhpcy51aS5yZW5kZXJDbm90QmFubmVyKHRoaXMucGVuZGluZ0Nub3QgPyB0aGlzLnBlbmRpbmdDbm90LnF1Yml0IDogbnVsbCk7XG4gICAgdGhpcy51aS5yZW5kZXJHdWlkZUJhbm5lcih0aGlzLmFjdGl2ZUhpbnRCYW5uZXIgPz8gdHV0U3RlcCk7XG4gICAgdGhpcy51aS5yZW5kZXJUZW1wZXJhdHVyZSh0aGlzLnRlbXBlcmF0dXJlTWssIHRoaXMuY3J5b0Nvb2xkb3duLCBsdmwuY3J5b0VuYWJsZWQpO1xuICAgIHRoaXMudWkucmVuZGVyU2ltdWxhdGlvbih0aGlzLnNpbVJlc3VsdCk7XG5cbiAgICB0aGlzLmNpcmN1aXRTY2VuZS5zZXRDaXJjdWl0U3RhdGUoXG4gICAgICBsdmwsXG4gICAgICB0aGlzLmdhdGVzLFxuICAgICAgdGhpcy5zaW1SZXN1bHQsXG4gICAgICB0aGlzLnRlbXBlcmF0dXJlTWssXG4gICAgICB0aGlzLnNlbGVjdGVkR2F0ZSxcbiAgICAgIHRoaXMucGVuZGluZ0Nub3QsXG4gICAgICB0aGlzLmhpZ2hsaWdodFNsb3QsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgdGhpcy51aS5hZHZhbmNlQ29uY2VwdE1vZGFsKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgbnVtID0gcGFyc2VJbnQoZS5rZXksIDEwKTtcbiAgICBpZiAobnVtID49IDEgJiYgbnVtIDw9IGx2bC5hdmFpbGFibGVHYXRlcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2VsZWN0R2F0ZShsdmwuYXZhaWxhYmxlR2F0ZXNbbnVtIC0gMV0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoKGUuY3RybEtleSB8fCBlLm1ldGFLZXkpICYmIGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd6Jykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy51bmRvKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAndScpIHtcbiAgICAgIHRoaXMudW5kbygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3InKSB7XG4gICAgICB0aGlzLnJlc2V0Q2lyY3VpdCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnRyaWdnZXJDcnlvUHVsc2UoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiB0aGlzLnBlbmRpbmdDbm90KSB7XG4gICAgICB0aGlzLmNhbmNlbFBlbmRpbmdDbm90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXBwID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IGFwcC5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zYXZlLnRvdGFsU2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgbGV2ZWxJbmRleDogYXBwLmxldmVsSW5kZXgsXG4gICAgICAgICAgbGV2ZWxUaXRsZTogYXBwLmN1cnJlbnRMZXZlbC50aXRsZSxcbiAgICAgICAgICB0ZW1wZXJhdHVyZU1rOiBNYXRoLnJvdW5kKGFwcC50ZW1wZXJhdHVyZU1rICogMTApIC8gMTAsXG4gICAgICAgICAgZmlkZWxpdHk6IE1hdGgucm91bmQoKGFwcC5zaW1SZXN1bHQ/LmZpZGVsaXR5ID8/IDApICogMTAwKSxcbiAgICAgICAgICBnYXRlc1BsYWNlZDogYXBwLmdhdGVzLmxlbmd0aCxcbiAgICAgICAgICBzZWxlY3RlZEdhdGU6IGFwcC5zZWxlY3RlZEdhdGUsXG4gICAgICAgICAgbW9kYWxPcGVuOiBhcHAudWkuaXNNb2RhbE9wZW4oKSxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGFwcC5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgYXBwLmNpcmN1aXRTY2VuZS5zdGVwVmlzdWFscyhkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBhcHAucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgbG9hZExldmVsKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgYXBwLmxvYWRMZXZlbChpbmRleCwgZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJDcnlvUHVsc2UoKSB7XG4gICAgICAgIGFwcC50cmlnZ2VyQ3J5b1B1bHNlKCk7XG4gICAgICB9LFxuICAgICAgYXBwbHlIaW50KCkge1xuICAgICAgICBhcHAuYXBwbHlIaW50KCk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgICBhcHAudWkuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgQ3J5b1F1Yml0TGFiQXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgR2F0ZVR5cGUsIExldmVsQ29uZmlnLCBQbGFjZWRHYXRlLCBTaW11bGF0aW9uUmVzdWx0IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBzaW11bGF0ZVJhaWxUZWxlbWV0cnksIHR5cGUgUmFpbENvbHVtblRlbGVtZXRyeSB9IGZyb20gJy4vcXVhbnR1bSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2lyY3VpdEJvYXJkSG9va3Mge1xuICBvblNsb3RDbGljazogKHF1Yml0OiBudW1iZXIsIGNvbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNjZW5lUmVhZHk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBXYXZlUGFja2V0IHtcbiAgcXViaXQ6IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMSBhY3Jvc3MgcmFpbFxuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZU9mZnNldDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpbmVXaWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVGhlcm1hbFNwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ2lyY3VpdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IENpcmN1aXRCb2FyZEhvb2tzO1xuICBwcml2YXRlIGJnSW1hZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmFpbEdyYXBoaWNzPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2xvdENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2F0ZUNvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGFiZWxDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIHByaXZhdGUgbGV2ZWw/OiBMZXZlbENvbmZpZztcbiAgcHJpdmF0ZSBnYXRlczogUGxhY2VkR2F0ZVtdID0gW107XG4gIHByaXZhdGUgc2ltUmVzdWx0PzogU2ltdWxhdGlvblJlc3VsdDtcbiAgcHJpdmF0ZSByYWlsVGVsZW1ldHJ5OiBSYWlsQ29sdW1uVGVsZW1ldHJ5W11bXSA9IFtdO1xuICBwcml2YXRlIHRlbXBlcmF0dXJlTWsgPSAxNS4wO1xuICBwcml2YXRlIHNlbGVjdGVkR2F0ZTogR2F0ZVR5cGUgPSAnSCc7XG4gIHByaXZhdGUgcGVuZGluZ0Nub3Q6IHsgY29sOiBudW1iZXI7IHF1Yml0OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpZ2hsaWdodFNsb3Q6IHsgcXViaXQ6IG51bWJlcjsgY29sOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRTbG90OiB7IHF1Yml0OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHdhdmVQYWNrZXRzOiBXYXZlUGFja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFRoZXJtYWxTcGFya1tdID0gW107XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuXG4gIC8vIENvbXB1dGVkIGJvYXJkIGxheW91dCBpbiBzY3JlZW4gY29vcmRpbmF0ZXNcbiAgcHJpdmF0ZSBib2FyZCA9IHtcbiAgICBsZWZ0OiAxMjAsXG4gICAgcmlnaHQ6IDg0MCxcbiAgICB0b3A6IDE1MCxcbiAgICBib3R0b206IDU0MCxcbiAgICBzbG90U2l6ZTogNjQsXG4gICAgY29sWHM6IFtdIGFzIG51bWJlcltdLFxuICAgIHJhaWxZczogW10gYXMgbnVtYmVyW10sXG4gIH07XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NpcmN1aXRTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0SG9va3MoaG9va3M6IENpcmN1aXRCb2FyZEhvb2tzKTogdm9pZCB7XG4gICAgdGhpcy5ob29rcyA9IGhvb2tzO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19mcmlkZ2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RpbHV0aW9uX2ZyaWRnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhdGVfSCcsICdhc3NldHMvc3ByaXRlcy9nYXRlX2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnYXRlX1onLCAnYXNzZXRzL3Nwcml0ZXMvZ2F0ZV96LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2F0ZV9TJywgJ2Fzc2V0cy9zcHJpdGVzL2dhdGVfei5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhdGVfWCcsICdhc3NldHMvc3ByaXRlcy9nYXRlX3gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnYXRlX0NOT1QnLCAnYXNzZXRzL3Nwcml0ZXMvZ2F0ZV9jbm90LnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVQYWNrZXRzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmhvdmVyZWRTbG90ID0gbnVsbDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19mcmlkZ2UnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMucmFpbEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnNsb3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5nYXRlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYpO1xuICAgIHRoaXMubGFiZWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICAgIHRoaXMucmVidWlsZFN0YXRpY0JvYXJkKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICB0aGlzLmluaXRXYXZlUGFja2V0cygpO1xuICAgIHRoaXMucmVidWlsZFN0YXRpY0JvYXJkKCk7XG5cbiAgICBpZiAodGhpcy5ob29rcz8ub25TY2VuZVJlYWR5KSB7XG4gICAgICB0aGlzLmhvb2tzLm9uU2NlbmVSZWFkeSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDaXJjdWl0U3RhdGUoXG4gICAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICAgIGdhdGVzOiBQbGFjZWRHYXRlW10sXG4gICAgc2ltUmVzdWx0OiBTaW11bGF0aW9uUmVzdWx0LFxuICAgIHRlbXBlcmF0dXJlTWs6IG51bWJlcixcbiAgICBzZWxlY3RlZEdhdGU6IEdhdGVUeXBlLFxuICAgIHBlbmRpbmdDbm90OiB7IGNvbDogbnVtYmVyOyBxdWJpdDogbnVtYmVyIH0gfCBudWxsLFxuICAgIGhpZ2hsaWdodFNsb3Q6IHsgcXViaXQ6IG51bWJlcjsgY29sOiBudW1iZXIgfSB8IG51bGwsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsQ2hhbmdlZCA9ICF0aGlzLmxldmVsIHx8IHRoaXMubGV2ZWwuaWQgIT09IGxldmVsLmlkO1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmdhdGVzID0gZ2F0ZXM7XG4gICAgdGhpcy5zaW1SZXN1bHQgPSBzaW1SZXN1bHQ7XG4gICAgdGhpcy50ZW1wZXJhdHVyZU1rID0gdGVtcGVyYXR1cmVNaztcbiAgICB0aGlzLnNlbGVjdGVkR2F0ZSA9IHNlbGVjdGVkR2F0ZTtcbiAgICB0aGlzLnBlbmRpbmdDbm90ID0gcGVuZGluZ0Nub3Q7XG4gICAgdGhpcy5oaWdobGlnaHRTbG90ID0gaGlnaGxpZ2h0U2xvdDtcbiAgICB0aGlzLnJhaWxUZWxlbWV0cnkgPSBzaW11bGF0ZVJhaWxUZWxlbWV0cnkobGV2ZWwubnVtUXViaXRzLCBsZXZlbC5udW1Db2xzLCBnYXRlcyk7XG5cbiAgICBpZiAodGhpcy5zeXM/LmlzQWN0aXZlKCkpIHtcbiAgICAgIGlmIChsZXZlbENoYW5nZWQpIHtcbiAgICAgICAgdGhpcy5sYXlvdXRCb2FyZCgpO1xuICAgICAgICB0aGlzLmluaXRXYXZlUGFja2V0cygpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWJ1aWxkU3RhdGljQm9hcmQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVtcGVyYXR1cmUodGVtcGVyYXR1cmVNazogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50ZW1wZXJhdHVyZU1rID0gdGVtcGVyYXR1cmVNaztcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ3J5b1Nob2Nrd2F2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9ICh0aGlzLmJvYXJkLmxlZnQgKyB0aGlzLmJvYXJkLnJpZ2h0KSAqIDAuNTtcbiAgICBjb25zdCBjeSA9ICh0aGlzLmJvYXJkLnRvcCArIHRoaXMuYm9hcmQuYm90dG9tKSAqIDAuNTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpICogMC42NTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaChcbiAgICAgIHsgeDogY3gsIHk6IGN5LCByYWRpdXM6IDE4LCBtYXhSYWRpdXM6IG1heFIsIGNvbG9yOiAweDAwZjBmZiwgYWxwaGE6IDAuOTUsIGxpbmVXaWR0aDogNiB9LFxuICAgICAgeyB4OiBjeCwgeTogY3ksIHJhZGl1czogNCwgbWF4UmFkaXVzOiBtYXhSICogMC43OCwgY29sb3I6IDB4OWVmYWZmLCBhbHBoYTogMC43NSwgbGluZVdpZHRoOiAzIH0sXG4gICAgKTtcbiAgICAvLyBDbGVhciB0aGVybWFsIHNwYXJrcyBpbW1lZGlhdGVseVxuICAgIHRoaXMuc3BhcmtzID0gW107XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclZpY3RvcnlTaG9ja3dhdmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSAodGhpcy5ib2FyZC5sZWZ0ICsgdGhpcy5ib2FyZC5yaWdodCkgKiAwLjU7XG4gICAgY29uc3QgY3kgPSAodGhpcy5ib2FyZC50b3AgKyB0aGlzLmJvYXJkLmJvdHRvbSkgKiAwLjU7XG4gICAgY29uc3QgbWF4UiA9IE1hdGgubWF4KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAqIDAuNzU7XG4gICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goXG4gICAgICB7IHg6IGN4LCB5OiBjeSwgcmFkaXVzOiAxMiwgbWF4UmFkaXVzOiBtYXhSLCBjb2xvcjogMHgwMGYwZmYsIGFscGhhOiAxLjAsIGxpbmVXaWR0aDogOCB9LFxuICAgICAgeyB4OiBjeCwgeTogY3ksIHJhZGl1czogNiwgbWF4UmFkaXVzOiBtYXhSICogMC44NSwgY29sb3I6IDB4ZjVkMDYxLCBhbHBoYTogMC45NSwgbGluZVdpZHRoOiA1IH0sXG4gICAgICB7IHg6IGN4LCB5OiBjeSwgcmFkaXVzOiAyLCBtYXhSYWRpdXM6IG1heFIgKiAwLjYyLCBjb2xvcjogMHhmZmZmZmYsIGFscGhhOiAwLjg1LCBsaW5lV2lkdGg6IDMgfSxcbiAgICApO1xuICAgIC8vIENlbGVicmF0b3J5IGN5YW4vZ29sZCBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMzYgKyBNYXRoLnJhbmRvbSgpICogMC4xNTtcbiAgICAgIGNvbnN0IHNwZCA9IDExMCArIE1hdGgucmFuZG9tKCkgKiAyMTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweDAwZjBmZiA6IDB4ZjVkMDYxLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHYXRlQnVyc3QocXViaXQ6IG51bWJlciwgY29sOiBudW1iZXIsIGNvbG9yID0gMHgwMGYwZmYpOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gdGhpcy5ib2FyZC5jb2xYc1tjb2xdO1xuICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkLnJhaWxZc1txdWJpdF07XG4gICAgaWYgKHggPT09IHVuZGVmaW5lZCB8fCB5ID09PSB1bmRlZmluZWQpIHJldHVybjtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTIsXG4gICAgICBtYXhSYWRpdXM6IHRoaXMuYm9hcmQuc2xvdFNpemUgKiAxLjE1LFxuICAgICAgY29sb3IsXG4gICAgICBhbHBoYTogMC44NSxcbiAgICAgIGxpbmVXaWR0aDogMy41LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXBWaXN1YWxzKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0U2VjO1xuXG4gICAgLy8gQWR2YW5jZSB3YXZlIHBhY2tldHMgYWxvbmcgcXViaXQgcmFpbHNcbiAgICBmb3IgKGNvbnN0IHdwIG9mIHRoaXMud2F2ZVBhY2tldHMpIHtcbiAgICAgIHdwLnByb2dyZXNzICs9IHdwLnNwZWVkICogZHRTZWM7XG4gICAgICBpZiAod3AucHJvZ3Jlc3MgPiAxKSB7XG4gICAgICAgIHdwLnByb2dyZXNzIC09IDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBzaG9ja3dhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5yYWRpdXMgKz0gKHN3Lm1heFJhZGl1cyAtIHN3LnJhZGl1cykgKiBNYXRoLm1pbigxLCBkdFNlYyAqIDQuNSkgKyAxMjAgKiBkdFNlYztcbiAgICAgIHN3LmFscGhhIC09IGR0U2VjICogMS4xNTtcbiAgICAgIGlmIChzdy5hbHBoYSA8PSAwLjAyIHx8IHN3LnJhZGl1cyA+PSBzdy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biB0aGVybWFsIG5vaXNlIHNwYXJrcyB3aGVuIHRlbXBlcmF0dXJlID4gMjggbUtcbiAgICBpZiAodGhpcy50ZW1wZXJhdHVyZU1rID4gMjggJiYgdGhpcy5ib2FyZC5yYWlsWXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgaGVhdFJhdGlvID0gTWF0aC5taW4oMSwgKHRoaXMudGVtcGVyYXR1cmVNayAtIDI4KSAvIDYyKTtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgaGVhdFJhdGlvICogMC41NSkge1xuICAgICAgICBjb25zdCBxID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5ib2FyZC5yYWlsWXMubGVuZ3RoKTtcbiAgICAgICAgY29uc3QgcnggPSB0aGlzLmJvYXJkLmxlZnQgKyBNYXRoLnJhbmRvbSgpICogKHRoaXMuYm9hcmQucmlnaHQgLSB0aGlzLmJvYXJkLmxlZnQpO1xuICAgICAgICBjb25zdCByeSA9IHRoaXMuYm9hcmQucmFpbFlzW3FdICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQ7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHJ4LFxuICAgICAgICAgIHk6IHJ5LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3MCxcbiAgICAgICAgICB2eTogLTMwIC0gTWF0aC5yYW5kb20oKSAqIDU1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICAgIGNvbG9yOiB0aGlzLnRlbXBlcmF0dXJlTWsgPiA2NSA/IDB4ZmY0ZDZkIDogMHhmZjlmNDMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFkdmFuY2Ugc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgc3AubGlmZSArPSBkdFNlYztcbiAgICAgIHNwLnggKz0gc3AudnggKiBkdFNlYztcbiAgICAgIHNwLnkgKz0gc3AudnkgKiBkdFNlYztcbiAgICAgIGlmIChzcC5saWZlID49IHNwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd0R5bmFtaWNMYXllcnMoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBWaXN1YWxzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Qm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZCBpbWFnZSBjbGVhbmx5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBSZXNlcnZlIHNhZmUgYXJlYSBmb3IgSFVEOiB0b3AgYmFyLCBib3R0b20gcGFsZXR0ZSwgcmlnaHQgc3RhdGUgdmlzdWFsaXplclxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPD0gOTAwIHx8IGggPD0gNDYwO1xuICAgIGNvbnN0IHJpZ2h0UmVzZXJ2ZSA9IGlzQ29tcGFjdCA/IE1hdGgubWluKDIyNSwgdyAqIDAuMjgpIDogTWF0aC5taW4oMjkwLCB3ICogMC4yNSk7XG4gICAgY29uc3QgbGVmdE1hcmdpbiA9IGlzQ29tcGFjdCA/IDc2IDogOTY7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNDb21wYWN0ID8gOTYgOiAxMjI7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gaXNDb21wYWN0ID8gNzAgOiAxMTI7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHcgLSBsZWZ0TWFyZ2luIC0gcmlnaHRSZXNlcnZlIC0gMjQpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE1MCwgaCAtIHRvcE1hcmdpbiAtIGJvdHRvbU1hcmdpbik7XG5cbiAgICBjb25zdCBudW1RdWJpdHMgPSB0aGlzLmxldmVsPy5udW1RdWJpdHMgPz8gMjtcbiAgICBjb25zdCBudW1Db2xzID0gdGhpcy5sZXZlbD8ubnVtQ29scyA/PyAzO1xuXG4gICAgY29uc3QgYm9hcmRXID0gTWF0aC5taW4oYXZhaWxXLCBpc0NvbXBhY3QgPyA2MjAgOiA3NjApO1xuICAgIGNvbnN0IGJvYXJkSCA9IE1hdGgubWluKGF2YWlsSCwgbnVtUXViaXRzICogKGlzQ29tcGFjdCA/IDY4IDogMTA4KSk7XG5cbiAgICBjb25zdCBjZW50ZXJYID0gbGVmdE1hcmdpbiArIGF2YWlsVyAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wTWFyZ2luICsgYXZhaWxIICogMC41ICsgKGlzQ29tcGFjdCA/IDQgOiA4KTtcblxuICAgIHRoaXMuYm9hcmQubGVmdCA9IGNlbnRlclggLSBib2FyZFcgKiAwLjU7XG4gICAgdGhpcy5ib2FyZC5yaWdodCA9IGNlbnRlclggKyBib2FyZFcgKiAwLjU7XG4gICAgdGhpcy5ib2FyZC50b3AgPSBjZW50ZXJZIC0gYm9hcmRIICogMC41O1xuICAgIHRoaXMuYm9hcmQuYm90dG9tID0gY2VudGVyWSArIGJvYXJkSCAqIDAuNTtcblxuICAgIGNvbnN0IGNvbFNwYW4gPSB0aGlzLmJvYXJkLnJpZ2h0IC0gdGhpcy5ib2FyZC5sZWZ0O1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1pbig3MiwgY29sU3BhbiAqIDAuMTQpO1xuICAgIGNvbnN0IGlubmVyVyA9IGNvbFNwYW4gLSBwYWRYICogMjtcblxuICAgIHRoaXMuYm9hcmQuY29sWHMgPSBbXTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IG51bUNvbHM7IGMrKykge1xuICAgICAgY29uc3QgdCA9IG51bUNvbHMgPT09IDEgPyAwLjUgOiBjIC8gKG51bUNvbHMgLSAxKTtcbiAgICAgIHRoaXMuYm9hcmQuY29sWHMucHVzaCh0aGlzLmJvYXJkLmxlZnQgKyBwYWRYICsgaW5uZXJXICogdCk7XG4gICAgfVxuXG4gICAgdGhpcy5ib2FyZC5yYWlsWXMgPSBbXTtcbiAgICBmb3IgKGxldCBxID0gMDsgcSA8IG51bVF1Yml0czsgcSsrKSB7XG4gICAgICBjb25zdCB0ID0gbnVtUXViaXRzID09PSAxID8gMC41IDogcSAvIChudW1RdWJpdHMgLSAxKTtcbiAgICAgIGNvbnN0IHBhZFkgPSBudW1RdWJpdHMgPD0gMiA/IGJvYXJkSCAqIDAuMjIgOiBib2FyZEggKiAwLjEyO1xuICAgICAgdGhpcy5ib2FyZC5yYWlsWXMucHVzaCh0aGlzLmJvYXJkLnRvcCArIHBhZFkgKyAoYm9hcmRIIC0gcGFkWSAqIDIpICogdCk7XG4gICAgfVxuXG4gICAgY29uc3QgbWluU3BhY2luZ1ggPSBudW1Db2xzID4gMSA/IGlubmVyVyAvIChudW1Db2xzIC0gMSkgOiAxMjA7XG4gICAgY29uc3QgbWluU3BhY2luZ1kgPVxuICAgICAgbnVtUXViaXRzID4gMVxuICAgICAgICA/ICh0aGlzLmJvYXJkLnJhaWxZc1sxXSAtIHRoaXMuYm9hcmQucmFpbFlzWzBdKVxuICAgICAgICA6IDEwMDtcbiAgICB0aGlzLmJvYXJkLnNsb3RTaXplID0gTWF0aC5tYXgoNDQsIE1hdGgubWluKDc0LCBNYXRoLm1pbihtaW5TcGFjaW5nWCAqIDAuNjIsIG1pblNwYWNpbmdZICogMC43MikpKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFdhdmVQYWNrZXRzKCk6IHZvaWQge1xuICAgIHRoaXMud2F2ZVBhY2tldHMgPSBbXTtcbiAgICBjb25zdCBudW1RdWJpdHMgPSB0aGlzLmxldmVsPy5udW1RdWJpdHMgPz8gMjtcbiAgICBmb3IgKGxldCBxID0gMDsgcSA8IG51bVF1Yml0czsgcSsrKSB7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykge1xuICAgICAgICB0aGlzLndhdmVQYWNrZXRzLnB1c2goe1xuICAgICAgICAgIHF1Yml0OiBxLFxuICAgICAgICAgIHByb2dyZXNzOiAoayAvIDMgKyBxICogMC4xMykgJSAxLFxuICAgICAgICAgIHNwZWVkOiAwLjI0ICsgKHEgJSAyKSAqIDAuMDMsXG4gICAgICAgICAgcGhhc2VPZmZzZXQ6IGsgKiAyLjEgKyBxICogMC45LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRTdGF0aWNCb2FyZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2xvdENvbnRhaW5lciB8fCAhdGhpcy5nYXRlQ29udGFpbmVyIHx8ICF0aGlzLmxhYmVsQ29udGFpbmVyKSByZXR1cm47XG4gICAgdGhpcy5zbG90Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmdhdGVDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubGFiZWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgbnVtUXViaXRzID0gdGhpcy5sZXZlbD8ubnVtUXViaXRzID8/IDI7XG4gICAgY29uc3QgbnVtQ29scyA9IHRoaXMubGV2ZWw/Lm51bUNvbHMgPz8gMztcbiAgICBjb25zdCBzbG90U2l6ZSA9IHRoaXMuYm9hcmQuc2xvdFNpemU7XG5cbiAgICAvLyBDb2x1bW4gc3RlcCBoZWFkZXJzXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBudW1Db2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkLmNvbFhzW2NdO1xuICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmQucmFpbFlzWzBdIC0gc2xvdFNpemUgKiAwLjc4O1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSwgYFNURVAgJHtjICsgMX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogc2xvdFNpemUgPCA1MiA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmNWQwNjEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNzBiMTQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLmxhYmVsQ29udGFpbmVyLmFkZCh0eHQpO1xuICAgIH1cblxuICAgIC8vIFF1Yml0IHJhaWwgbGFiZWxzIG9uIGxlZnQgKHwwXHUyN0U5IGlucHV0KSBhbmQgcmlnaHQgKG1lYXN1cmUpXG4gICAgZm9yIChsZXQgcSA9IDA7IHEgPCBudW1RdWJpdHM7IHErKykge1xuICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmQucmFpbFlzW3FdO1xuICAgICAgY29uc3QgbGVmdExhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGhpcy5ib2FyZC5sZWZ0IC0gMTIsIHksIGBxJHtxfSB8MFx1MjdFOWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBzbG90U2l6ZSA8IDUyID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzAwZjBmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA3MGIxNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgICB0aGlzLmxhYmVsQ29udGFpbmVyLmFkZChsZWZ0TGFiZWwpO1xuXG4gICAgICBjb25zdCByaWdodExhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGhpcy5ib2FyZC5yaWdodCArIDEwLCB5LCAnXHUyNUM4Jywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmNWQwNjEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNzBiMTQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgdGhpcy5sYWJlbENvbnRhaW5lci5hZGQocmlnaHRMYWJlbCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgY2lyY3VpdCBzbG90c1xuICAgIGZvciAobGV0IHEgPSAwOyBxIDwgbnVtUXViaXRzOyBxKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbnVtQ29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkLmNvbFhzW2NdO1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZC5yYWlsWXNbcV07XG4gICAgICAgIGNvbnN0IGhpdFNpemUgPSBNYXRoLm1heCg0Niwgc2xvdFNpemUgKiAxLjA1KTtcblxuICAgICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgICAuem9uZSh4LCB5LCBoaXRTaXplLCBoaXRTaXplKVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgem9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkU2xvdCA9IHsgcXViaXQ6IHEsIGNvbDogYyB9O1xuICAgICAgICB9KTtcbiAgICAgICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5ob3ZlcmVkU2xvdD8ucXViaXQgPT09IHEgJiYgdGhpcy5ob3ZlcmVkU2xvdD8uY29sID09PSBjKSB7XG4gICAgICAgICAgICB0aGlzLmhvdmVyZWRTbG90ID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5ob29rcz8ub25TbG90Q2xpY2spIHtcbiAgICAgICAgICAgIHRoaXMuaG9va3Mub25TbG90Q2xpY2socSwgYyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLnNsb3RDb250YWluZXIuYWRkKHpvbmUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBsYWNlZCBnYXRlIHNwcml0ZXMgJiBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5nYXRlcykge1xuICAgICAgY29uc3QgeCA9IHRoaXMuYm9hcmQuY29sWHNbZ2F0ZS5jb2xdO1xuICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmQucmFpbFlzW2dhdGUucXViaXRdO1xuICAgICAgaWYgKHggPT09IHVuZGVmaW5lZCB8fCB5ID09PSB1bmRlZmluZWQpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoZ2F0ZS50eXBlID09PSAnQ05PVCcgJiYgZ2F0ZS50YXJnZXRRdWJpdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGNvbnN0IHR5ID0gdGhpcy5ib2FyZC5yYWlsWXNbZ2F0ZS50YXJnZXRRdWJpdF07XG4gICAgICAgIGlmICh0eSA9PT0gdW5kZWZpbmVkKSBjb250aW51ZTtcblxuICAgICAgICAvLyBDb250cm9sIG5vZGUgKGJydXNoZWQgZ29sZCArIGN5YW4gY29yZSlcbiAgICAgICAgY29uc3QgY3RybEcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjdHJsRy5maWxsU3R5bGUoMHhmNWQwNjEsIDEpO1xuICAgICAgICBjdHJsRy5maWxsQ2lyY2xlKHgsIHksIHNsb3RTaXplICogMC4yKTtcbiAgICAgICAgY3RybEcubGluZVN0eWxlKDMsIDB4MDBmMGZmLCAxKTtcbiAgICAgICAgY3RybEcuc3Ryb2tlQ2lyY2xlKHgsIHksIHNsb3RTaXplICogMC4yNCk7XG4gICAgICAgIHRoaXMuZ2F0ZUNvbnRhaW5lci5hZGQoY3RybEcpO1xuXG4gICAgICAgIC8vIFRhcmdldCBjb3VwbGVyIHNwcml0ZVxuICAgICAgICBjb25zdCB0YXJnZXRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSh4LCB0eSwgJ2dhdGVfQ05PVCcpXG4gICAgICAgICAgLnNldERpc3BsYXlTaXplKHNsb3RTaXplICogMC45Niwgc2xvdFNpemUgKiAwLjk2KTtcbiAgICAgICAgdGhpcy5nYXRlQ29udGFpbmVyLmFkZCh0YXJnZXRTcHJpdGUpO1xuXG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCh4LCB0eSwgJ1x1MjI5NScsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZChzbG90U2l6ZSAqIDAuNDIpfXB4YCxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgICBzdHJva2U6ICcjMDcwYjE0JyxcbiAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB0aGlzLmdhdGVDb250YWluZXIuYWRkKGJhZGdlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHRleEtleSA9IGBnYXRlXyR7Z2F0ZS50eXBlfWA7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHgsIHksIHRleEtleSlcbiAgICAgICAgICAuc2V0RGlzcGxheVNpemUoc2xvdFNpemUgKiAwLjk2LCBzbG90U2l6ZSAqIDAuOTYpO1xuICAgICAgICBpZiAoZ2F0ZS50eXBlID09PSAnUycpIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGludCgweDc0ZjdmZik7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5nYXRlQ29udGFpbmVyLmFkZChzcHJpdGUpO1xuXG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCh4LCB5LCBnYXRlLnR5cGUsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZChzbG90U2l6ZSAqIDAuMzgpfXB4YCxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgICBzdHJva2U6ICcjMDcwYjE0JyxcbiAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB0aGlzLmdhdGVDb250YWluZXIuYWRkKGJhZGdlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEeW5hbWljTGF5ZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJhaWxHcmFwaGljcztcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHcmFwaGljcztcbiAgICBpZiAoIWcgfHwgIWZ4KSByZXR1cm47XG4gICAgZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBudW1RdWJpdHMgPSB0aGlzLmxldmVsPy5udW1RdWJpdHMgPz8gMjtcbiAgICBjb25zdCBudW1Db2xzID0gdGhpcy5sZXZlbD8ubnVtQ29scyA/PyAzO1xuICAgIGNvbnN0IHNsb3RTaXplID0gdGhpcy5ib2FyZC5zbG90U2l6ZTtcbiAgICBjb25zdCBoZWF0Sml0dGVyID0gdGhpcy50ZW1wZXJhdHVyZU1rID4gMjggPyBNYXRoLm1pbigxLCAodGhpcy50ZW1wZXJhdHVyZU1rIC0gMjgpIC8gNjApIDogMDtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHJlY2Vzc2VkIGJvYXJkIHBsYXRlIGZvciBjcmlzcCByYWlsIGNvbnRyYXN0XG4gICAgY29uc3QgcGFkUGxhdGVYID0gMjg7XG4gICAgY29uc3QgcGFkUGxhdGVZID0gc2xvdFNpemUgKiAwLjk4O1xuICAgIGcuZmlsbFN0eWxlKDB4MDUwYTE0LCAwLjY0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuYm9hcmQubGVmdCAtIHBhZFBsYXRlWCxcbiAgICAgIHRoaXMuYm9hcmQucmFpbFlzWzBdIC0gcGFkUGxhdGVZLFxuICAgICAgdGhpcy5ib2FyZC5yaWdodCAtIHRoaXMuYm9hcmQubGVmdCArIHBhZFBsYXRlWCAqIDIsXG4gICAgICB0aGlzLmJvYXJkLnJhaWxZc1tudW1RdWJpdHMgLSAxXSAtIHRoaXMuYm9hcmQucmFpbFlzWzBdICsgcGFkUGxhdGVZICogMS43LFxuICAgICAgMTYsXG4gICAgKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZDRhZjM3LCAwLjQyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ib2FyZC5sZWZ0IC0gcGFkUGxhdGVYLFxuICAgICAgdGhpcy5ib2FyZC5yYWlsWXNbMF0gLSBwYWRQbGF0ZVksXG4gICAgICB0aGlzLmJvYXJkLnJpZ2h0IC0gdGhpcy5ib2FyZC5sZWZ0ICsgcGFkUGxhdGVYICogMixcbiAgICAgIHRoaXMuYm9hcmQucmFpbFlzW251bVF1Yml0cyAtIDFdIC0gdGhpcy5ib2FyZC5yYWlsWXNbMF0gKyBwYWRQbGF0ZVkgKiAxLjcsXG4gICAgICAxNixcbiAgICApO1xuXG4gICAgLy8gRHJhdyBob3Jpem9udGFsIHF1Yml0IHJhaWxzXG4gICAgZm9yIChsZXQgcSA9IDA7IHEgPCBudW1RdWJpdHM7IHErKykge1xuICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmQucmFpbFlzW3FdO1xuICAgICAgY29uc3QgcmFpbENvbG9yID0gaGVhdEppdHRlciA+IDAuNTUgPyAweGZmN2I2MSA6IDB4MDBmMGZmO1xuXG4gICAgICAvLyBPdXRlciBnbG93IGxpbmVcbiAgICAgIGcubGluZVN0eWxlKDYsIHJhaWxDb2xvciwgMC4xNCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odGhpcy5ib2FyZC5sZWZ0LCB5KTtcbiAgICAgIGcubGluZVRvKHRoaXMuYm9hcmQucmlnaHQsIHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIENvcmUgbmVvbiByYWlsXG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIHJhaWxDb2xvciwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odGhpcy5ib2FyZC5sZWZ0LCB5KTtcbiAgICAgIGcubGluZVRvKHRoaXMuYm9hcmQucmlnaHQsIHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBDTk9UIGVudGFuZ2xlbWVudCB2ZXJ0aWNhbCBiZWFtc1xuICAgIGZvciAoY29uc3QgZ2F0ZSBvZiB0aGlzLmdhdGVzKSB7XG4gICAgICBpZiAoZ2F0ZS50eXBlID09PSAnQ05PVCcgJiYgZ2F0ZS50YXJnZXRRdWJpdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkLmNvbFhzW2dhdGUuY29sXTtcbiAgICAgICAgY29uc3QgeTEgPSB0aGlzLmJvYXJkLnJhaWxZc1tnYXRlLnF1Yml0XTtcbiAgICAgICAgY29uc3QgeTIgPSB0aGlzLmJvYXJkLnJhaWxZc1tnYXRlLnRhcmdldFF1Yml0XTtcbiAgICAgICAgaWYgKHggIT09IHVuZGVmaW5lZCAmJiB5MSAhPT0gdW5kZWZpbmVkICYmIHkyICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDYpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDgsIDB4MDBmMGZmLCAwLjIyICogcHVsc2UpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oeCwgeTEpO1xuICAgICAgICAgIGcubGluZVRvKHgsIHkyKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAgIGcubGluZVN0eWxlKDIuNiwgMHhmNWQwNjEsIDAuOTUpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oeCwgeTEpO1xuICAgICAgICAgIGcubGluZVRvKHgsIHkyKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc2xvdCBicmFja2V0cywgaG92ZXIgc3RhdGUsIENOT1QgcGVuZGluZyB0YXJnZXRzLCBhbmQgdHV0b3JpYWwvaGludCBoaWdobGlnaHRzXG4gICAgZm9yIChsZXQgcSA9IDA7IHEgPCBudW1RdWJpdHM7IHErKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBudW1Db2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuYm9hcmQuY29sWHNbY107XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkLnJhaWxZc1txXTtcbiAgICAgICAgY29uc3QgaGFsZiA9IHNsb3RTaXplICogMC40NDtcbiAgICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkU2xvdD8ucXViaXQgPT09IHEgJiYgdGhpcy5ob3ZlcmVkU2xvdD8uY29sID09PSBjO1xuICAgICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID0gdGhpcy5oaWdobGlnaHRTbG90Py5xdWJpdCA9PT0gcSAmJiB0aGlzLmhpZ2hsaWdodFNsb3Q/LmNvbCA9PT0gYztcbiAgICAgICAgY29uc3QgaXNQZW5kaW5nQ3RybCA9IHRoaXMucGVuZGluZ0Nub3Q/LnF1Yml0ID09PSBxICYmIHRoaXMucGVuZGluZ0Nub3Q/LmNvbCA9PT0gYztcbiAgICAgICAgY29uc3QgaXNQZW5kaW5nVGFyZ2V0ID1cbiAgICAgICAgICB0aGlzLnBlbmRpbmdDbm90ICE9PSBudWxsICYmXG4gICAgICAgICAgdGhpcy5wZW5kaW5nQ25vdC5jb2wgPT09IGMgJiZcbiAgICAgICAgICB0aGlzLnBlbmRpbmdDbm90LnF1Yml0ICE9PSBxO1xuXG4gICAgICAgIC8vIEJhc2Ugc2xvdCBwYWRcbiAgICAgICAgZy5maWxsU3R5bGUoMHgwYjE2MmIsIGlzSG92ZXJlZCA/IDAuODIgOiAwLjU2KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIGhhbGYsIHkgLSBoYWxmLCBoYWxmICogMiwgaGFsZiAqIDIsIDEwKTtcblxuICAgICAgICBjb25zdCBib3JkZXJDb2wgPSBpc1BlbmRpbmdDdHJsXG4gICAgICAgICAgPyAweGY1ZDA2MVxuICAgICAgICAgIDogaXNQZW5kaW5nVGFyZ2V0XG4gICAgICAgICAgICA/IDB4MDBmMGZmXG4gICAgICAgICAgICA6IGlzSG92ZXJlZFxuICAgICAgICAgICAgICA/IDB4MDBmMGZmXG4gICAgICAgICAgICAgIDogMHhkNGFmMzc7XG4gICAgICAgIGNvbnN0IGJvcmRlckFscGhhID0gaXNIb3ZlcmVkIHx8IGlzUGVuZGluZ1RhcmdldCB8fCBpc1BlbmRpbmdDdHJsID8gMC45NSA6IDAuMzY7XG4gICAgICAgIGcubGluZVN0eWxlKGlzSG92ZXJlZCB8fCBpc1BlbmRpbmdUYXJnZXQgPyAyLjQgOiAxLjQsIGJvcmRlckNvbCwgYm9yZGVyQWxwaGEpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggLSBoYWxmLCB5IC0gaGFsZiwgaGFsZiAqIDIsIGhhbGYgKiAyLCAxMCk7XG5cbiAgICAgICAgLy8gUHVsc2luZyB0dXRvcmlhbCAvIGhpbnQgcmluZ1xuICAgICAgICBpZiAoaXNIaWdobGlnaHRlZCB8fCBpc1BlbmRpbmdUYXJnZXQpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2LjUpO1xuICAgICAgICAgIGNvbnN0IGV4cGFuZCA9IDQgKyBwdWxzZSAqIDY7XG4gICAgICAgICAgZngubGluZVN0eWxlKDMsIGlzUGVuZGluZ1RhcmdldCA/IDB4MDBmMGZmIDogMHhmNWQwNjEsIDAuNTUgKyBwdWxzZSAqIDAuNDUpO1xuICAgICAgICAgIGZ4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgICAgeCAtIGhhbGYgLSBleHBhbmQsXG4gICAgICAgICAgICB5IC0gaGFsZiAtIGV4cGFuZCxcbiAgICAgICAgICAgIChoYWxmICsgZXhwYW5kKSAqIDIsXG4gICAgICAgICAgICAoaGFsZiArIGV4cGFuZCkgKiAyLFxuICAgICAgICAgICAgMTMsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBlbmRpbmcgQ05PVCBjb250cm9sIGRvdCBwcmV2aWV3XG4gICAgICAgIGlmIChpc1BlbmRpbmdDdHJsKSB7XG4gICAgICAgICAgZnguZmlsbFN0eWxlKDB4ZjVkMDYxLCAwLjk1KTtcbiAgICAgICAgICBmeC5maWxsQ2lyY2xlKHgsIHksIHNsb3RTaXplICogMC4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgYW5pbWF0ZWQgcXVhbnR1bSBwcm9iYWJpbGl0eSB3YXZlIHBhY2tldHMgYWxvbmcgZWFjaCByYWlsXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndhdmVQYWNrZXRzKSB7XG4gICAgICBpZiAod3AucXViaXQgPj0gbnVtUXViaXRzKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkLmxlZnQgKyB3cC5wcm9ncmVzcyAqICh0aGlzLmJvYXJkLnJpZ2h0IC0gdGhpcy5ib2FyZC5sZWZ0KTtcbiAgICAgIGNvbnN0IGJhc2VZID0gdGhpcy5ib2FyZC5yYWlsWXNbd3AucXViaXRdO1xuXG4gICAgICAvLyBGaW5kIHdoaWNoIGNvbHVtbiBzZWdtZW50IHRoaXMgcGFja2V0IGlzIGluXG4gICAgICBsZXQgc2VnSWR4ID0gMDtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbnVtQ29sczsgYysrKSB7XG4gICAgICAgIGlmICh4ID49IHRoaXMuYm9hcmQuY29sWHNbY10pIHNlZ0lkeCA9IGMgKyAxO1xuICAgICAgfVxuICAgICAgY29uc3QgdGVsID0gdGhpcy5yYWlsVGVsZW1ldHJ5W3NlZ0lkeF0/Llt3cC5xdWJpdF0gPz8ge1xuICAgICAgICBwcm9iT25lOiAwLFxuICAgICAgICBzdXBlcnBvc2VkOiBmYWxzZSxcbiAgICAgICAgcGhhc2VTaGlmdGVkOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IGppdHRlclkgPSBoZWF0Sml0dGVyID4gMCA/IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0MiArIHdwLnBoYXNlT2Zmc2V0ICogNykgKiBoZWF0Sml0dGVyICogNiA6IDA7XG5cbiAgICAgIGlmICh0ZWwuc3VwZXJwb3NlZCkge1xuICAgICAgICAvLyBEdWFsIHNwbGl0IHdhdmUgcmliYm9uIGZvciBzdXBlcnBvc2l0aW9uIVxuICAgICAgICBjb25zdCBhbXAgPSA5O1xuICAgICAgICBjb25zdCBkeSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA5ICsgd3AucGhhc2VPZmZzZXQpICogYW1wO1xuICAgICAgICBjb25zdCBjb2xBID0gdGVsLnBoYXNlU2hpZnRlZCA/IDB4YzA2Y2ZmIDogMHgwMGYwZmY7XG4gICAgICAgIGNvbnN0IGNvbEIgPSAweGY1ZDA2MTtcbiAgICAgICAgZnguZmlsbFN0eWxlKGNvbEEsIDAuOSk7XG4gICAgICAgIGZ4LmZpbGxDaXJjbGUoeCwgYmFzZVkgKyBkeSArIGppdHRlclksIDQuNSk7XG4gICAgICAgIGZ4LmZpbGxTdHlsZShjb2xCLCAwLjg1KTtcbiAgICAgICAgZnguZmlsbENpcmNsZSh4LCBiYXNlWSAtIGR5ICsgaml0dGVyWSwgNC4wKTtcbiAgICAgICAgZngubGluZVN0eWxlKDEuNSwgY29sQSwgMC40KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKHgsIGJhc2VZICsgaml0dGVyWSwgOSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjb2wgPSB0ZWwucGhhc2VTaGlmdGVkXG4gICAgICAgICAgPyAweGMwNmNmZlxuICAgICAgICAgIDogdGVsLnByb2JPbmUgPiAwLjVcbiAgICAgICAgICAgID8gMHhmNWQwNjFcbiAgICAgICAgICAgIDogMHgwMGYwZmY7XG4gICAgICAgIGZ4LmZpbGxTdHlsZShjb2wsIDAuOTIpO1xuICAgICAgICBmeC5maWxsQ2lyY2xlKHgsIGJhc2VZICsgaml0dGVyWSwgNC44KTtcbiAgICAgICAgZnguZmlsbFN0eWxlKGNvbCwgMC4yNSk7XG4gICAgICAgIGZ4LmZpbGxDaXJjbGUoeCwgYmFzZVkgKyBqaXR0ZXJZLCAxMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzaG9ja3dhdmVzXG4gICAgZm9yIChjb25zdCBzdyBvZiB0aGlzLnNob2Nrd2F2ZXMpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZShzdy5saW5lV2lkdGgsIHN3LmNvbG9yLCBNYXRoLm1heCgwLCBzdy5hbHBoYSkpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKHN3LngsIHN3LnksIHN3LnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzcGFya3NcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gMSAtIHNwLmxpZmUgLyBzcC5tYXhMaWZlO1xuICAgICAgZnguZmlsbFN0eWxlKHNwLmNvbG9yLCBNYXRoLm1heCgwLCBhKSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHNwLngsIHNwLnksIDIuNSArIGEgKiAyKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJhc2lzU3RhdGVSZXN1bHQsIENvbXBsZXgsIFBsYWNlZEdhdGUsIFNpbXVsYXRpb25SZXN1bHQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSU5WX1NRUlQyID0gTWF0aC5TUVJUMV8yO1xuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0S2V0KGluZGV4OiBudW1iZXIsIG51bVF1Yml0czogbnVtYmVyKTogc3RyaW5nIHtcbiAgcmV0dXJuIGB8JHtpbmRleC50b1N0cmluZygyKS5wYWRTdGFydChudW1RdWJpdHMsICcwJyl9XHUyN0U5YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEJpdHN0cmluZyhpbmRleDogbnVtYmVyLCBudW1RdWJpdHM6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBpbmRleC50b1N0cmluZygyKS5wYWRTdGFydChudW1RdWJpdHMsICcwJyk7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgZGVjb2hlcmVuY2UgZmFjdG9yICgwID0gcHVyZSBxdWFudHVtIGNvaGVyZW5jZSBuZWFyIDE1IG1LLCAxID0gZnVsbHkgc2NyYW1ibGVkKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVEZWNvaGVyZW5jZSh0ZW1wZXJhdHVyZU1rOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAodGVtcGVyYXR1cmVNayA8PSAyMikgcmV0dXJuIDA7XG4gIHJldHVybiBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCAodGVtcGVyYXR1cmVNayAtIDIyKSAvIDY4KSk7XG59XG5cbi8qKlxuICogRXhhY3Qgc3RhdGV2ZWN0b3Igc2ltdWxhdG9yIGZvciAyLTQgcXViaXRzIHdpdGggSCwgWiwgUywgWCwgYW5kIENOT1QgZ2F0ZXMuXG4gKiBRdWJpdCAwIGlzIHRoZSBtb3N0IHNpZ25pZmljYW50IGJpdCAobGVmdG1vc3QgaW4gfHEwIHExIC4uLlx1MjdFOSkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzaW11bGF0ZUNpcmN1aXQoXG4gIG51bVF1Yml0czogbnVtYmVyLFxuICBudW1Db2xzOiBudW1iZXIsXG4gIGdhdGVzOiBQbGFjZWRHYXRlW10sXG4gIHRhcmdldFByb2JzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+LFxuICB0ZW1wZXJhdHVyZU1rOiBudW1iZXIsXG4pOiBTaW11bGF0aW9uUmVzdWx0IHtcbiAgY29uc3QgZGltID0gMSA8PCBudW1RdWJpdHM7XG4gIGNvbnN0IGFtcHM6IENvbXBsZXhbXSA9IG5ldyBBcnJheShkaW0pO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGRpbTsgaSsrKSB7XG4gICAgYW1wc1tpXSA9IHsgcmU6IGkgPT09IDAgPyAxIDogMCwgaW06IDAgfTtcbiAgfVxuXG4gIC8vIEFwcGx5IGNvbHVtbiBieSBjb2x1bW4gZnJvbSBsZWZ0IHRvIHJpZ2h0XG4gIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IG51bUNvbHM7IGNvbCsrKSB7XG4gICAgY29uc3QgY29sR2F0ZXMgPSBnYXRlcy5maWx0ZXIoKGcpID0+IGcuY29sID09PSBjb2wpO1xuICAgIGZvciAoY29uc3QgZ2F0ZSBvZiBjb2xHYXRlcykge1xuICAgICAgaWYgKGdhdGUudHlwZSA9PT0gJ0NOT1QnKSB7XG4gICAgICAgIGlmIChnYXRlLnRhcmdldFF1Yml0ID09PSB1bmRlZmluZWQgfHwgZ2F0ZS50YXJnZXRRdWJpdCA9PT0gZ2F0ZS5xdWJpdCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGN0cmxNYXNrID0gMSA8PCAobnVtUXViaXRzIC0gMSAtIGdhdGUucXViaXQpO1xuICAgICAgICBjb25zdCB0YXJnTWFzayA9IDEgPDwgKG51bVF1Yml0cyAtIDEgLSBnYXRlLnRhcmdldFF1Yml0KTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkaW07IGkrKykge1xuICAgICAgICAgIGlmICgoaSAmIGN0cmxNYXNrKSAhPT0gMCAmJiAoaSAmIHRhcmdNYXNrKSA9PT0gMCkge1xuICAgICAgICAgICAgY29uc3QgaiA9IGkgfCB0YXJnTWFzaztcbiAgICAgICAgICAgIGNvbnN0IHRtcCA9IGFtcHNbaV07XG4gICAgICAgICAgICBhbXBzW2ldID0gYW1wc1tqXTtcbiAgICAgICAgICAgIGFtcHNbal0gPSB0bXA7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBtYXNrID0gMSA8PCAobnVtUXViaXRzIC0gMSAtIGdhdGUucXViaXQpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRpbTsgaSsrKSB7XG4gICAgICAgICAgaWYgKChpICYgbWFzaykgIT09IDApIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGogPSBpIHwgbWFzaztcbiAgICAgICAgICBjb25zdCBhID0gYW1wc1tpXTtcbiAgICAgICAgICBjb25zdCBiID0gYW1wc1tqXTtcblxuICAgICAgICAgIGlmIChnYXRlLnR5cGUgPT09ICdIJykge1xuICAgICAgICAgICAgYW1wc1tpXSA9IHtcbiAgICAgICAgICAgICAgcmU6IChhLnJlICsgYi5yZSkgKiBJTlZfU1FSVDIsXG4gICAgICAgICAgICAgIGltOiAoYS5pbSArIGIuaW0pICogSU5WX1NRUlQyLFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIGFtcHNbal0gPSB7XG4gICAgICAgICAgICAgIHJlOiAoYS5yZSAtIGIucmUpICogSU5WX1NRUlQyLFxuICAgICAgICAgICAgICBpbTogKGEuaW0gLSBiLmltKSAqIElOVl9TUVJUMixcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfSBlbHNlIGlmIChnYXRlLnR5cGUgPT09ICdYJykge1xuICAgICAgICAgICAgYW1wc1tpXSA9IHsgcmU6IGIucmUsIGltOiBiLmltIH07XG4gICAgICAgICAgICBhbXBzW2pdID0geyByZTogYS5yZSwgaW06IGEuaW0gfTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGdhdGUudHlwZSA9PT0gJ1onKSB7XG4gICAgICAgICAgICBhbXBzW2pdID0geyByZTogLWIucmUsIGltOiAtYi5pbSB9O1xuICAgICAgICAgIH0gZWxzZSBpZiAoZ2F0ZS50eXBlID09PSAnUycpIHtcbiAgICAgICAgICAgIC8vIE11bHRpcGx5IHwxXHUyN0U5IGFtcGxpdHVkZSBieSBpOiAocmUgKyBpKmltKSAqIGkgPSAtaW0gKyBpKnJlXG4gICAgICAgICAgICBhbXBzW2pdID0geyByZTogLWIuaW0sIGltOiBiLnJlIH07XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgZGVjb2hlcmVuY2UgPSBjb21wdXRlRGVjb2hlcmVuY2UodGVtcGVyYXR1cmVNayk7XG4gIGNvbnN0IHVuaWZvcm0gPSAxIC8gZGltO1xuICBjb25zdCBzdGF0ZXM6IEJhc2lzU3RhdGVSZXN1bHRbXSA9IFtdO1xuXG4gIC8vIEJoYXR0YWNoYXJ5eWEgLyB0b3RhbC12YXJpYXRpb24gZmlkZWxpdHkgYWdhaW5zdCB0YXJnZXQgcHJvYmFiaWxpdHkgZGlzdHJpYnV0aW9uXG4gIGxldCBsMVB1cmUgPSAwO1xuICBsZXQgbDFOb2lzeSA9IDA7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBkaW07IGkrKykge1xuICAgIGNvbnN0IGEgPSBhbXBzW2ldO1xuICAgIGNvbnN0IHB1cmVQcm9iID0gYS5yZSAqIGEucmUgKyBhLmltICogYS5pbTtcbiAgICBjb25zdCBwcm9iID0gKDEgLSBkZWNvaGVyZW5jZSkgKiBwdXJlUHJvYiArIGRlY29oZXJlbmNlICogdW5pZm9ybTtcbiAgICBjb25zdCBwaGFzZVJhZCA9IHB1cmVQcm9iID4gMWUtNiA/IE1hdGguYXRhbjIoYS5pbSwgYS5yZSkgOiAwO1xuICAgIGNvbnN0IGJpdHMgPSBmb3JtYXRCaXRzdHJpbmcoaSwgbnVtUXViaXRzKTtcbiAgICBjb25zdCB0YXJnZXRQcm9iID0gdGFyZ2V0UHJvYnNbYml0c10gPz8gMDtcblxuICAgIGwxUHVyZSArPSBNYXRoLmFicyhwdXJlUHJvYiAtIHRhcmdldFByb2IpO1xuICAgIGwxTm9pc3kgKz0gTWF0aC5hYnMocHJvYiAtIHRhcmdldFByb2IpO1xuXG4gICAgc3RhdGVzLnB1c2goe1xuICAgICAgaW5kZXg6IGksXG4gICAgICBsYWJlbDogZm9ybWF0S2V0KGksIG51bVF1Yml0cyksXG4gICAgICBhbXBsaXR1ZGU6IGEsXG4gICAgICBwdXJlUHJvYixcbiAgICAgIHByb2IsXG4gICAgICBwaGFzZVJhZCxcbiAgICAgIHRhcmdldFByb2IsXG4gICAgfSk7XG4gIH1cblxuICBjb25zdCBwdXJlRmlkZWxpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAxIC0gMC41ICogbDFQdXJlKSk7XG4gIGNvbnN0IGZpZGVsaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIDAuNSAqIGwxTm9pc3kpKTtcbiAgY29uc3QgaXNBbGlnbmVkID0gcHVyZUZpZGVsaXR5ID49IDAuOTYgJiYgZmlkZWxpdHkgPj0gMC45MDtcblxuICByZXR1cm4ge1xuICAgIG51bVF1Yml0cyxcbiAgICBzdGF0ZXMsXG4gICAgZmlkZWxpdHksXG4gICAgcHVyZUZpZGVsaXR5LFxuICAgIGRlY29oZXJlbmNlLFxuICAgIGlzQWxpZ25lZCxcbiAgfTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHBlci1xdWJpdCBtYXJnaW5hbCBwcm9iYWJpbGl0eSBvZiBiZWluZyB8MVx1MjdFOSBhbmQgd2hldGhlciBpdCBoYXMgc3VwZXJwb3NpdGlvbi9waGFzZVxuICogYWZ0ZXIgZWFjaCBjb2x1bW4sIHNvIHRoZSBQaGFzZXIgY2lyY3VpdCBjYW52YXMgY2FuIGFuaW1hdGUgd2F2ZSBwdWxzZXMgYWNjdXJhdGVseS5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBSYWlsQ29sdW1uVGVsZW1ldHJ5IHtcbiAgcHJvYk9uZTogbnVtYmVyO1xuICBzdXBlcnBvc2VkOiBib29sZWFuO1xuICBwaGFzZVNoaWZ0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaW11bGF0ZVJhaWxUZWxlbWV0cnkoXG4gIG51bVF1Yml0czogbnVtYmVyLFxuICBudW1Db2xzOiBudW1iZXIsXG4gIGdhdGVzOiBQbGFjZWRHYXRlW10sXG4pOiBSYWlsQ29sdW1uVGVsZW1ldHJ5W11bXSB7XG4gIC8vIHJlc3VsdFtjb2wgKyAxXVtxdWJpdF0gcmVwcmVzZW50cyBzdGF0ZSBhZnRlciBjb2x1bW4gYGNvbGAgKGluZGV4IDAgPSBpbml0aWFsIHwwXHUyN0U5KVxuICBjb25zdCBkaW0gPSAxIDw8IG51bVF1Yml0cztcbiAgY29uc3QgYW1wczogQ29tcGxleFtdID0gbmV3IEFycmF5KGRpbSk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgZGltOyBpKyspIHtcbiAgICBhbXBzW2ldID0geyByZTogaSA9PT0gMCA/IDEgOiAwLCBpbTogMCB9O1xuICB9XG5cbiAgY29uc3QgdGVsZW1ldHJ5OiBSYWlsQ29sdW1uVGVsZW1ldHJ5W11bXSA9IFtdO1xuXG4gIGNvbnN0IGNhcHR1cmUgPSAoKTogUmFpbENvbHVtblRlbGVtZXRyeVtdID0+IHtcbiAgICBjb25zdCByb3c6IFJhaWxDb2x1bW5UZWxlbWV0cnlbXSA9IFtdO1xuICAgIGZvciAobGV0IHEgPSAwOyBxIDwgbnVtUXViaXRzOyBxKyspIHtcbiAgICAgIGNvbnN0IG1hc2sgPSAxIDw8IChudW1RdWJpdHMgLSAxIC0gcSk7XG4gICAgICBsZXQgcDEgPSAwO1xuICAgICAgbGV0IGhhc05lZ09ySW1hZyA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkaW07IGkrKykge1xuICAgICAgICBjb25zdCBwID0gYW1wc1tpXS5yZSAqIGFtcHNbaV0ucmUgKyBhbXBzW2ldLmltICogYW1wc1tpXS5pbTtcbiAgICAgICAgaWYgKChpICYgbWFzaykgIT09IDApIHtcbiAgICAgICAgICBwMSArPSBwO1xuICAgICAgICAgIGlmIChwID4gMC4wMSAmJiAoYW1wc1tpXS5yZSA8IC0wLjA1IHx8IE1hdGguYWJzKGFtcHNbaV0uaW0pID4gMC4wNSkpIHtcbiAgICAgICAgICAgIGhhc05lZ09ySW1hZyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICByb3cucHVzaCh7XG4gICAgICAgIHByb2JPbmU6IHAxLFxuICAgICAgICBzdXBlcnBvc2VkOiBwMSA+IDAuMDUgJiYgcDEgPCAwLjk1LFxuICAgICAgICBwaGFzZVNoaWZ0ZWQ6IGhhc05lZ09ySW1hZyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gcm93O1xuICB9O1xuXG4gIHRlbGVtZXRyeS5wdXNoKGNhcHR1cmUoKSk7XG5cbiAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgbnVtQ29sczsgY29sKyspIHtcbiAgICBjb25zdCBjb2xHYXRlcyA9IGdhdGVzLmZpbHRlcigoZykgPT4gZy5jb2wgPT09IGNvbCk7XG4gICAgZm9yIChjb25zdCBnYXRlIG9mIGNvbEdhdGVzKSB7XG4gICAgICBpZiAoZ2F0ZS50eXBlID09PSAnQ05PVCcpIHtcbiAgICAgICAgaWYgKGdhdGUudGFyZ2V0UXViaXQgPT09IHVuZGVmaW5lZCB8fCBnYXRlLnRhcmdldFF1Yml0ID09PSBnYXRlLnF1Yml0KSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgY3RybE1hc2sgPSAxIDw8IChudW1RdWJpdHMgLSAxIC0gZ2F0ZS5xdWJpdCk7XG4gICAgICAgIGNvbnN0IHRhcmdNYXNrID0gMSA8PCAobnVtUXViaXRzIC0gMSAtIGdhdGUudGFyZ2V0UXViaXQpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRpbTsgaSsrKSB7XG4gICAgICAgICAgaWYgKChpICYgY3RybE1hc2spICE9PSAwICYmIChpICYgdGFyZ01hc2spID09PSAwKSB7XG4gICAgICAgICAgICBjb25zdCBqID0gaSB8IHRhcmdNYXNrO1xuICAgICAgICAgICAgY29uc3QgdG1wID0gYW1wc1tpXTtcbiAgICAgICAgICAgIGFtcHNbaV0gPSBhbXBzW2pdO1xuICAgICAgICAgICAgYW1wc1tqXSA9IHRtcDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG1hc2sgPSAxIDw8IChudW1RdWJpdHMgLSAxIC0gZ2F0ZS5xdWJpdCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGltOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGkgJiBtYXNrKSAhPT0gMCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgaiA9IGkgfCBtYXNrO1xuICAgICAgICAgIGNvbnN0IGEgPSBhbXBzW2ldO1xuICAgICAgICAgIGNvbnN0IGIgPSBhbXBzW2pdO1xuICAgICAgICAgIGlmIChnYXRlLnR5cGUgPT09ICdIJykge1xuICAgICAgICAgICAgYW1wc1tpXSA9IHsgcmU6IChhLnJlICsgYi5yZSkgKiBJTlZfU1FSVDIsIGltOiAoYS5pbSArIGIuaW0pICogSU5WX1NRUlQyIH07XG4gICAgICAgICAgICBhbXBzW2pdID0geyByZTogKGEucmUgLSBiLnJlKSAqIElOVl9TUVJUMiwgaW06IChhLmltIC0gYi5pbSkgKiBJTlZfU1FSVDIgfTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGdhdGUudHlwZSA9PT0gJ1gnKSB7XG4gICAgICAgICAgICBhbXBzW2ldID0geyByZTogYi5yZSwgaW06IGIuaW0gfTtcbiAgICAgICAgICAgIGFtcHNbal0gPSB7IHJlOiBhLnJlLCBpbTogYS5pbSB9O1xuICAgICAgICAgIH0gZWxzZSBpZiAoZ2F0ZS50eXBlID09PSAnWicpIHtcbiAgICAgICAgICAgIGFtcHNbal0gPSB7IHJlOiAtYi5yZSwgaW06IC1iLmltIH07XG4gICAgICAgICAgfSBlbHNlIGlmIChnYXRlLnR5cGUgPT09ICdTJykge1xuICAgICAgICAgICAgYW1wc1tqXSA9IHsgcmU6IC1iLmltLCBpbTogYi5yZSB9O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0ZWxlbWV0cnkucHVzaChjYXB0dXJlKCkpO1xuICB9XG5cbiAgcmV0dXJuIHRlbGVtZXRyeTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnTEFCIDAxJyxcbiAgICB0aXRsZTogJ1N1cGVycG9zaXRpb24gQmFzaWNzJyxcbiAgICBzdWJ0aXRsZTogJ1NwbGl0IFF1Yml0IHEwIGludG8gYSA1MC81MCBxdWFudHVtIHdhdmUgdXNpbmcgYSBIYWRhbWFyZCAoSCkgZ2F0ZS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6ICdUdXRvcmlhbCBcdTIwMTQgRXhwbG9yaW5nIHwwXHUyN0U5IGFuZCB8MVx1MjdFOSBzaW11bHRhbmVvdXNseScsXG4gICAgbnVtUXViaXRzOiAyLFxuICAgIG51bUNvbHM6IDMsXG4gICAgYXZhaWxhYmxlR2F0ZXM6IFsnSCddLFxuICAgIHRhcmdldFByb2JzOiB7ICcwMCc6IDAuNSwgJzEwJzogMC41IH0sXG4gICAgdGhlcm1hbERyaWZ0UGVyU2VjOiAwLFxuICAgIGhlYXRQZXJHYXRlOiAwLFxuICAgIGNyeW9FbmFibGVkOiBmYWxzZSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsnc3VwZXJwb3NpdGlvbiddLFxuICAgIHNvbHV0aW9uSGludHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ0gnLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHF1Yml0OiAwLFxuICAgICAgICB0ZXh0OiAnU2VsZWN0IHRoZSBIYWRhbWFyZCAoSCkgZ2F0ZSBhbmQgcGxhY2UgaXQgb24gcmFpbCBxMCwgU3RlcCAxLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdHV0b3JpYWxTdGVwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3R1dF8xJyxcbiAgICAgICAgdGl0bGU6ICdUdXRvcmlhbDogV2lyZSBZb3VyIEZpcnN0IFN1cGVycG9zaXRpb24gR2F0ZScsXG4gICAgICAgIGJvZHk6ICdUaGUgSGFkYW1hcmQgW0hdIGdhdGUgaXMgc2VsZWN0ZWQgYmVsb3cuIENsaWNrIG9yIHRhcCB0aGUgZ2xvd2luZyBTVEVQIDEgc2xvdCBvbiByYWlsIHEwIHRvIHNwbGl0IHwwMFx1MjdFOSBpbnRvIDUwJSB8MDBcdTI3RTkgKyA1MCUgfDEwXHUyN0U5IScsXG4gICAgICAgIGhpZ2hsaWdodEdhdGU6ICdIJyxcbiAgICAgICAgaGlnaGxpZ2h0U2xvdDogeyBxdWJpdDogMCwgY29sOiAwIH0sXG4gICAgICAgIHJlcXVpcmVDb25kaXRpb246ICdwbGFjZV9oX3EwX2MwJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB2aWN0b3J5TWVzc2FnZTpcbiAgICAgICdCcmlsbGlhbnQhIFF1Yml0IHEwIGlzIG5vdyBpbiBTdXBlcnBvc2l0aW9uXHUyMDE0ZXhwbG9yaW5nIHwwMFx1MjdFOSBhbmQgfDEwXHUyN0U5IGF0IHRoZSBzYW1lIHRpbWUsIHNvbWV0aGluZyBhIGNsYXNzaWNhbCBiaXQgY2FuIG5ldmVyIGRvLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnTEFCIDAyJyxcbiAgICB0aXRsZTogJ1dhdmUgSW50ZXJmZXJlbmNlICYgUGhhc2UnLFxuICAgIHN1YnRpdGxlOiAnQW1wbGlmeSB8MTBcdTI3RTkgdG8gMTAwJSBieSBjb21iaW5pbmcgSCwgYSBQaGFzZSAoWikgZmxpcCwgYW5kIGEgc2Vjb25kIEggZ2F0ZS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6ICdDb25zdHJ1Y3RpdmUgJiBEZXN0cnVjdGl2ZSBRdWFudHVtIEludGVyZmVyZW5jZScsXG4gICAgbnVtUXViaXRzOiAyLFxuICAgIG51bUNvbHM6IDMsXG4gICAgYXZhaWxhYmxlR2F0ZXM6IFsnSCcsICdaJ10sXG4gICAgdGFyZ2V0UHJvYnM6IHsgJzEwJzogMS4wIH0sXG4gICAgdGhlcm1hbERyaWZ0UGVyU2VjOiAwLjM1LFxuICAgIGhlYXRQZXJHYXRlOiAxLjUsXG4gICAgY3J5b0VuYWJsZWQ6IGZhbHNlLFxuICAgIGludHJvQ29uY2VwdElkczogWydpbnRlcmZlcmVuY2UnXSxcbiAgICBzb2x1dGlvbkhpbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdIJyxcbiAgICAgICAgY29sOiAwLFxuICAgICAgICBxdWJpdDogMCxcbiAgICAgICAgdGV4dDogJ1N0ZXAgMTogUGxhY2UgYW4gSCBnYXRlIG9uIHEwLCBTdGVwIDEgdG8gc3BsaXQgdGhlIHdhdmUgaW50byBzdXBlcnBvc2l0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnWicsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcXViaXQ6IDAsXG4gICAgICAgIHRleHQ6ICdTdGVwIDI6IFBsYWNlIGEgUGhhc2UgKFopIGdhdGUgb24gcTAsIFN0ZXAgMiB0byBmbGlwIHRoZSB3YXZlIHBoYXNlIHRvIG1pbnVzIChcdTIyMTIpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnSCcsXG4gICAgICAgIGNvbDogMixcbiAgICAgICAgcXViaXQ6IDAsXG4gICAgICAgIHRleHQ6ICdTdGVwIDM6IFBsYWNlIGFub3RoZXIgSCBnYXRlIG9uIHEwLCBTdGVwIDMhIFRoZSBmbGlwcGVkIHdhdmUgY2FuY2VscyB8MDBcdTI3RTkgYW5kIGFtcGxpZmllcyB8MTBcdTI3RTkgdG8gMTAwJSEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHZpY3RvcnlNZXNzYWdlOlxuICAgICAgJ1Jlc29uYW5jZSBhY2hpZXZlZCEgQnkgZmxpcHBpbmcgdGhlIHdhdmUgcGhhc2Ugd2l0aCBaLCB0aGUgc2Vjb25kIEggZ2F0ZSBjYW5jZWxsZWQgfDAwXHUyN0U5IGFuZCBib29zdGVkIHwxMFx1MjdFOSB0byAxMDAlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnTEFCIDAzJyxcbiAgICB0aXRsZTogJ0VudGFuZ2xlbWVudCBMYWInLFxuICAgIHN1YnRpdGxlOiAnTGluayBxMCBhbmQgcTEgaW50byBhIEJlbGwgU3RhdGU6IDUwJSB8MDBcdTI3RTkgYW5kIDUwJSB8MTFcdTI3RTkuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OiAnUXVhbnR1bSBFbnRhbmdsZW1lbnQgJiBDcnlvLVNoaWVsZGluZycsXG4gICAgbnVtUXViaXRzOiAyLFxuICAgIG51bUNvbHM6IDMsXG4gICAgYXZhaWxhYmxlR2F0ZXM6IFsnSCcsICdaJywgJ0NOT1QnXSxcbiAgICB0YXJnZXRQcm9iczogeyAnMDAnOiAwLjUsICcxMSc6IDAuNSB9LFxuICAgIHRoZXJtYWxEcmlmdFBlclNlYzogMS4xLFxuICAgIGhlYXRQZXJHYXRlOiAyLjUsXG4gICAgY3J5b0VuYWJsZWQ6IHRydWUsXG4gICAgaW50cm9Db25jZXB0SWRzOiBbJ2VudGFuZ2xlbWVudCddLFxuICAgIHNvbHV0aW9uSGludHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ0gnLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHF1Yml0OiAwLFxuICAgICAgICB0ZXh0OiAnU3RlcCAxOiBQdXQgcTAgaW50byBzdXBlcnBvc2l0aW9uIHdpdGggYW4gSCBnYXRlIGF0IHEwLCBTdGVwIDEuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdDTk9UJyxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICBxdWJpdDogMCxcbiAgICAgICAgdGFyZ2V0UXViaXQ6IDEsXG4gICAgICAgIHRleHQ6ICdTdGVwIDI6IFNlbGVjdCBDTk9UIGFuZCBwbGFjZSBpdCBvbiBxMCwgU3RlcCAyIHRvIGVudGFuZ2xlIHEwIChjb250cm9sKSB3aXRoIHExICh0YXJnZXQpIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmljdG9yeU1lc3NhZ2U6XG4gICAgICAnQmVsbCBTdGF0ZSBsb2NrZWQhIFF1Yml0cyBxMCBhbmQgcTEgYXJlIG5vdyBFbnRhbmdsZWRcdTIwMTR0aGV5IGFsd2F5cyBtYXRjaCBhcyB8MDBcdTI3RTkgb3IgfDExXHUyN0U5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBjb2RlOiAnTEFCIDA0JyxcbiAgICB0aXRsZTogJ01vbGVjdWxhciBEcnVnIFNpbXVsYXRpb24nLFxuICAgIHN1YnRpdGxlOiAnTW9kZWwgYSAzLXF1Yml0IExpdGhpdW0gSHlkcmlkZSAoTGlIKSBlbGVjdHJvbiBib25kOiA1MCUgfDAwMVx1MjdFOSArIDUwJSB8MTEwXHUyN0U5IHVuZGVyIHRoZXJtYWwgbm9pc2UhJyxcbiAgICByZWFsV29ybGRDb250ZXh0OiAnUmVhbC1Xb3JsZCBRdWFudHVtIENoZW1pc3RyeSBcdTIwMTQgS2VlcCBGcmlkZ2UgTmVhciAxNSBtSycsXG4gICAgbnVtUXViaXRzOiAzLFxuICAgIG51bUNvbHM6IDQsXG4gICAgYXZhaWxhYmxlR2F0ZXM6IFsnSCcsICdaJywgJ1gnLCAnQ05PVCddLFxuICAgIHRhcmdldFByb2JzOiB7ICcwMDEnOiAwLjUsICcxMTAnOiAwLjUgfSxcbiAgICB0aGVybWFsRHJpZnRQZXJTZWM6IDIuMyxcbiAgICBoZWF0UGVyR2F0ZTogMy41LFxuICAgIGNyeW9FbmFibGVkOiB0cnVlLFxuICAgIGludHJvQ29uY2VwdElkczogWydkZWNvaGVyZW5jZScsICdiaXRmbGlwJ10sXG4gICAgc29sdXRpb25IaW50czogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAnSCcsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcXViaXQ6IDAsXG4gICAgICAgIHRleHQ6ICdTdGVwIDE6IFBsYWNlIGFuIEggZ2F0ZSBvbiBxMCwgU3RlcCAxIHRvIHN0YXJ0IHRoZSBtb2xlY3VsYXIgc3VwZXJwb3NpdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ0NOT1QnLFxuICAgICAgICBjb2w6IDEsXG4gICAgICAgIHF1Yml0OiAwLFxuICAgICAgICB0YXJnZXRRdWJpdDogMSxcbiAgICAgICAgdGV4dDogJ1N0ZXAgMjogUGxhY2UgQ05PVCBpbiBTdGVwIDIgZnJvbSBDb250cm9sIHEwIHRvIFRhcmdldCBxMS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ0NOT1QnLFxuICAgICAgICBjb2w6IDIsXG4gICAgICAgIHF1Yml0OiAxLFxuICAgICAgICB0YXJnZXRRdWJpdDogMixcbiAgICAgICAgdGV4dDogJ1N0ZXAgMzogUGxhY2UgQ05PVCBpbiBTdGVwIDMgZnJvbSBDb250cm9sIHExIHRvIFRhcmdldCBxMiAoY3JlYXRlcyB8MDAwXHUyN0U5ICsgfDExMVx1MjdFOSkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdYJyxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICBxdWJpdDogMixcbiAgICAgICAgdGV4dDogJ1N0ZXAgNDogUGxhY2UgYW4gWCBnYXRlIG9uIHEyLCBTdGVwIDQgdG8gaW52ZXJ0IHRoZSB0aGlyZCBvcmJpdGFsIGludG8gNTAlIHwwMDFcdTI3RTkgKyA1MCUgfDExMFx1MjdFOSEgUmVtZW1iZXIgdG8gcHVsc2UgQ3J5by1TaGllbGQgaWYgdGVtcGVyYXR1cmUgY2xpbWJzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmljdG9yeU1lc3NhZ2U6XG4gICAgICAnTW9sZWN1bGUgc2ltdWxhdGVkISBZb3VyIDE1IG1LIGNyeW8tc2hpZWxkaW5nIHByZXNlcnZlZCB0aGUgMy1xdWJpdCBlbnRhbmdsZWQgYm9uZCBzdGF0ZSB3aXRob3V0IHRoZXJtYWwgZGVjb2hlcmVuY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdMQUIgMDUnLFxuICAgIHRpdGxlOiAnUXVhbnR1bSBGYWN0b3JpbmcgQ2hhbGxlbmdlJyxcbiAgICBzdWJ0aXRsZTogJ0FtcGxpZnkgdGhlIHBlcmlvZGljIGZhY3RvcmluZyBzaWduYXR1cmU6IDUwJSB8MTAxMFx1MjdFOSArIDUwJSB8MTExMVx1MjdFOSBhY3Jvc3MgNCBxdWJpdHMhJyxcbiAgICByZWFsV29ybGRDb250ZXh0OiAnNC1RdWJpdCBJbnRlcmZlcmVuY2UgJiBQZXJpb2QtRmluZGluZyBDaXJjdWl0JyxcbiAgICBudW1RdWJpdHM6IDQsXG4gICAgbnVtQ29sczogNCxcbiAgICBhdmFpbGFibGVHYXRlczogWydIJywgJ1onLCAnUycsICdDTk9UJ10sXG4gICAgdGFyZ2V0UHJvYnM6IHsgJzEwMTAnOiAwLjUsICcxMTExJzogMC41IH0sXG4gICAgdGhlcm1hbERyaWZ0UGVyU2VjOiAyLjgsXG4gICAgaGVhdFBlckdhdGU6IDMuNSxcbiAgICBjcnlvRW5hYmxlZDogdHJ1ZSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsnZmFjdG9yaW5nJ10sXG4gICAgc29sdXRpb25IaW50czogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAnSCcsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcXViaXQ6IDAsXG4gICAgICAgIHRleHQ6ICdTdGVwIDE6IFBsYWNlIEggb24gcTAsIFN0ZXAgMSAoYW5kIGFsc28gSCBvbiBxMSwgU3RlcCAxKSB0byBjcmVhdGUgYSA0LXdheSBzdXBlcnBvc2l0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnSCcsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcXViaXQ6IDEsXG4gICAgICAgIHRleHQ6ICdTdGVwIDI6IFBsYWNlIEggb24gcTEsIFN0ZXAgMSBzbyBxMSBzdGF5cyBpbiBhIDUwLzUwIHN1cGVycG9zaXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdaJyxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICBxdWJpdDogMCxcbiAgICAgICAgdGV4dDogJ1N0ZXAgMzogUGxhY2UgUGhhc2UgKFopIG9uIHEwLCBTdGVwIDIgdG8gZmxpcCBxMFx1MjAxOXMgd2F2ZSBwaGFzZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ0gnLFxuICAgICAgICBjb2w6IDIsXG4gICAgICAgIHF1Yml0OiAwLFxuICAgICAgICB0ZXh0OiAnU3RlcCA0OiBQbGFjZSBIIG9uIHEwLCBTdGVwIDNcdTIwMTRpbnRlcmZlcmVuY2UgbG9ja3MgcTAgdG8gfDFcdTI3RTkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdDTk9UJyxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICBxdWJpdDogMCxcbiAgICAgICAgdGFyZ2V0UXViaXQ6IDIsXG4gICAgICAgIHRleHQ6ICdTdGVwIDU6IFBsYWNlIENOT1QgaW4gU3RlcCA0IGZyb20gQ29udHJvbCBxMCB0byBUYXJnZXQgcTIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdDTk9UJyxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICBxdWJpdDogMSxcbiAgICAgICAgdGFyZ2V0UXViaXQ6IDMsXG4gICAgICAgIHRleHQ6ICdTdGVwIDY6IFBsYWNlIENOT1QgaW4gU3RlcCA0IGZyb20gQ29udHJvbCBxMSB0byBUYXJnZXQgcTMgdG8gbG9jayA1MCUgfDEwMTBcdTI3RTkgKyA1MCUgfDExMTFcdTI3RTkhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB2aWN0b3J5TWVzc2FnZTpcbiAgICAgICdNYXN0ZXIgUXVhbnR1bSBFbmdpbmVlciEgWW91IGNvbWJpbmVkIFN1cGVycG9zaXRpb24sIFBoYXNlIEludGVyZmVyZW5jZSwgRW50YW5nbGVtZW50LCBhbmQgMTUgbUsgQ3J5by1TaGllbGRpbmcgdG8gc29sdmUgYSA0LXF1Yml0IGZhY3RvcmluZyBjaXJjdWl0IScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlFbnRyeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnc3VwZXJwb3NpdGlvbicsXG4gICAgdGVybTogJ1F1Yml0ICYgU3VwZXJwb3NpdGlvbiAoSCBHYXRlKScsXG4gICAgYmFkZ2U6ICdIJyxcbiAgICBzaG9ydFRhZzogJzUwLzUwIFdhdmUgU3BsaXQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBjbGFzc2ljYWwgY29tcHV0ZXIgYml0IGlzIGFsd2F5cyBzdHJpY3RseSAwIG9yIDEuIEEgUXViaXQgY2FuIGVudGVyIFN1cGVycG9zaXRpb25cdTIwMTRhIGJsZW5kIG9mIDAgYW5kIDEgYXQgdGhlIHNhbWUgdGltZVx1MjAxNHVzaW5nIGEgSGFkYW1hcmQgKEgpIGdhdGUuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1RoaW5rIG9mIGEgc3Bpbm5pbmcgY29pbiBpbiBtaWQtYWlyOiB1bnRpbCB5b3UgY2F0Y2ggaXQsIGl0IGlzIG5vdCBqdXN0IGhlYWRzIG9yIHRhaWxzXHUyMDE0aXQgaG9sZHMgdGhlIHBvc3NpYmlsaXR5IG9mIGJvdGghJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnU3VwZXJwb3NpdGlvbiBsZXRzIHF1YW50dW0gY29tcHV0ZXJzIGV4cGxvcmUgaHVnZSBudW1iZXJzIG9mIG1vbGVjdWxhciBzaGFwZXMgb3IgY29kZSBjb21iaW5hdGlvbnMgaW4gcGFyYWxsZWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW50ZXJmZXJlbmNlJyxcbiAgICB0ZXJtOiAnUGhhc2UgJiBJbnRlcmZlcmVuY2UgKFogLyBTIEdhdGVzKScsXG4gICAgYmFkZ2U6ICdaIC8gUycsXG4gICAgc2hvcnRUYWc6ICdXYXZlIEFtcGxpZmljYXRpb24nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnUXVhbnR1bSBwcm9iYWJpbGl0aWVzIGJlaGF2ZSBsaWtlIHdhdmVzIHdpdGggYSBkaXJlY3Rpb24gY2FsbGVkIFBoYXNlICgrIG9yIFx1MjIxMikuIEEgUGhhc2UgKFopIGdhdGUgZmxpcHMgYSB3YXZlIHVwc2lkZSBkb3duIHdpdGhvdXQgY2hhbmdpbmcgaXRzIGhlaWdodCB5ZXRcdTIwMTRzbyB3aGVuIHdhdmVzIHJlY29tYmluZSBhdCBhIHNlY29uZCBIIGdhdGUsIHdyb25nIGFuc3dlcnMgY2FuY2VsIG91dCBhbmQgdGhlIHJpZ2h0IGFuc3dlciBncm93cyB0byAxMDAlIScsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIHJpcHBsZXMgaW4gYSBwb25kOiB0d28gd2F2ZSBwZWFrcyBtZWV0aW5nIG1ha2UgYSBnaWFudCB3YXZlIChjb25zdHJ1Y3RpdmUgaW50ZXJmZXJlbmNlKSwgd2hpbGUgYSBwZWFrIG1lZXRpbmcgYSB0cm91Z2ggZmxhdHRlbnMgb3V0IChkZXN0cnVjdGl2ZSBpbnRlcmZlcmVuY2UpLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1F1YW50dW0gYWxnb3JpdGhtcyBzdGVlciBpbnRlcmZlcmVuY2Ugc28gdGhlIGNvcnJlY3Qgc29sdXRpb24gZ2V0cyBhbXBsaWZpZWQgd2hpbGUgaW5jb3JyZWN0IGFuc3dlcnMgY2FuY2VsIGF3YXkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW50YW5nbGVtZW50JyxcbiAgICB0ZXJtOiAnRW50YW5nbGVtZW50IChDTk9UIEdhdGUpJyxcbiAgICBiYWRnZTogJ1x1MjI5NScsXG4gICAgc2hvcnRUYWc6ICdMaW5rZWQgUXViaXRzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgQ05PVCAoQ29udHJvbGxlZC1OT1QpIGdhdGUgY29ubmVjdHMgYSBDb250cm9sIHF1Yml0IHRvIGEgVGFyZ2V0IHF1Yml0LiBJZiB0aGUgQ29udHJvbCBxdWJpdCBpcyAxLCBpdCBmbGlwcyB0aGUgVGFyZ2V0LiBXaGVuIHRoZSBDb250cm9sIGlzIGluIHN1cGVycG9zaXRpb24sIHRoZSB0d28gcXViaXRzIGJlY29tZSBFbnRhbmdsZWQhJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0ltYWdpbmUgdHdvIG1hZ2ljIGRpY2UgdGhhdCBhbHdheXMgcm9sbCB0aGUgZXhhY3Qgc2FtZSBudW1iZXIsIGV2ZW4gaWYgcm9sbGVkIGluIHNlcGFyYXRlIHJvb21zXHUyMDE0dGhlaXIgZmF0ZXMgYXJlIGxpbmtlZCBhcyBvbmUgc2hhcmVkIHF1YW50dW0gc3RhdGUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRW50YW5nbGVtZW50IGlzIHRoZSBlbmdpbmUgYmVoaW5kIHF1YW50dW0gY2hlbWlzdHJ5LCBxdWFudHVtIGNyeXB0b2dyYXBoeSwgYW5kIGVycm9yLWNvcnJlY3RpbmcgcXVhbnR1bSBjaGlwcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWNvaGVyZW5jZScsXG4gICAgdGVybTogJzE1IG1LIENyeW8tQ29vbGluZyAmIERlY29oZXJlbmNlJyxcbiAgICBiYWRnZTogJzE1IG1LJyxcbiAgICBzaG9ydFRhZzogJ1RoZXJtYWwgU2hpZWxkJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1F1Yml0cyBhcmUgc3VwZXIgZGVsaWNhdGUhIEV2ZW4gdGlueSB2aWJyYXRpb25zIG9mIGhlYXQgc2NyYW1ibGUgdGhlaXIgd2F2ZSBwaGFzZXNcdTIwMTRhIGJyZWFrZG93biBjYWxsZWQgRGVjb2hlcmVuY2UuIFJlYWwgcXVhbnR1bSBjaGlwcyBoYW5nIGluc2lkZSBnb2xkZW4gZGlsdXRpb24gcmVmcmlnZXJhdG9ycyBjb29sZWQgdG8gMTUgbWlsbGlrZWx2aW4gKDAuMDE1XHUwMEIwIGFib3ZlIGFic29sdXRlIHplcm8pXHUyMDE0Y29sZGVyIHRoYW4gZGVlcCBvdXRlciBzcGFjZSEnLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnVHJ5aW5nIHRvIGhlYXIgYSB3aGlzcGVyIGluIGEgcXVpZXQgbGlicmFyeSB2ZXJzdXMgYSBub2lzeSBzdGFkaXVtLiBUcmlnZ2VyaW5nIHRoZSBDcnlvLVNoaWVsZCBQdWxzZSBxdWlldHMgdGhlIHRoZXJtYWwgbm9pc2Ugc28geW91ciBxdWFudHVtIHdhdmVzIHN0YXkgc2hhcnAuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRW5naW5lZXJzIHVzZSBtdWx0aS1zdGFnZSBnb2xkLXBsYXRlZCBjb3BwZXIgY2hhbmRlbGllcnMgdG8gc2hpZWxkIHN1cGVyY29uZHVjdGluZyBxdWJpdHMgZnJvbSByb29tLXRlbXBlcmF0dXJlIHJhZGlhdGlvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaXRmbGlwJyxcbiAgICB0ZXJtOiAnQml0LUZsaXAgSW52ZXJ0ZXIgKFggR2F0ZSknLFxuICAgIGJhZGdlOiAnWCcsXG4gICAgc2hvcnRUYWc6ICdRdWFudHVtIE5PVCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdUaGUgWCBnYXRlIGlzIHRoZSBxdWFudHVtIHZlcnNpb24gb2YgYSBjbGFzc2ljYWwgTk9UIHN3aXRjaDogaXQgZmxpcHMgfDBcdTI3RTkgdG8gfDFcdTI3RTkgYW5kIHwxXHUyN0U5IHRvIHwwXHUyN0U5IGNsZWFubHkgd2l0aG91dCBjaGFuZ2luZyBzdXBlcnBvc2l0aW9uIGJhbGFuY2UuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgZmxpcHBpbmcgYSBsaWdodCBzd2l0Y2hcdTIwMTRpZiBhIHF1Yml0IGlzIGluIGEgNTAvNTAgc3BsaXQgb2Ygc3RhdGVzLCBYIHN3YXBzIHdoaWNoIHN0YXRlcyBhcmUgbGl0IHVwLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1VzZWQgaW4gbW9sZWN1bGFyIHNpbXVsYXRpb25zIHRvIHByZXBhcmUgc3BlY2lmaWMgZWxlY3Ryb24gb3JiaXRhbCBwYXR0ZXJucyBiZWZvcmUgbWVhc3VyaW5nIGJvbmQgZW5lcmd5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZhY3RvcmluZycsXG4gICAgdGVybTogJ1F1YW50dW0gRmFjdG9yaW5nICYgRHJ1ZyBEaXNjb3ZlcnknLFxuICAgIGJhZGdlOiAnTEFCJyxcbiAgICBzaG9ydFRhZzogJ1JlYWwtV29ybGQgSW1wYWN0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0J5IGNvbWJpbmluZyBIIChTdXBlcnBvc2l0aW9uKSwgWiAoUGhhc2UgSW50ZXJmZXJlbmNlKSwgYW5kIENOT1QgKEVudGFuZ2xlbWVudCkgaW5zaWRlIGEgMTUgbUsgZnJpZGdlLCBxdWFudHVtIGNpcmN1aXRzIGNhbiBzcG90IGhpZGRlbiByZXBlYXRpbmcgcGF0dGVybnMgdG8gZmFjdG9yIGh1Z2UgbnVtYmVycyBvciBzaW11bGF0ZSByZWFsIG1lZGljaW5lcyBhdG9tLWJ5LWF0b20uJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0luc3RlYWQgb2YgdGVzdGluZyBvbmUga2V5IGF0IGEgdGltZSBpbiBhIG1pbGxpb24gbG9ja3MsIGEgcXVhbnR1bSBjaXJjdWl0IHVzZXMgd2F2ZSBpbnRlcmZlcmVuY2UgdG8gbWFrZSB0aGUgcmlnaHQgcGF0dGVybiByaW5nIG91dCBsaWtlIGEgdHVuZWQgZ3VpdGFyIHN0cmluZy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZXNlYXJjaGVycyB1c2UgcXVhbnR1bSBzaW11bGF0b3JzIHRvIGRlc2lnbiBiZXR0ZXIgYmF0dGVyeSBtYXRlcmlhbHMsIGZlcnRpbGl6ZXJzLCBhbmQgdGFyZ2V0ZWQgcGhhcm1hY2V1dGljYWxzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0R2xvc3NhcnlCeUlkKGlkOiBzdHJpbmcpOiBHbG9zc2FyeUVudHJ5IHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIEdMT1NTQVJZLmZpbmQoKGcpID0+IGcuaWQgPT09IGlkKTtcbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWSwgZ2V0R2xvc3NhcnlCeUlkIH0gZnJvbSAnLi9nbG9zc2FyeSc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IEdhdGVUeXBlLCBMZXZlbENvbmZpZywgU2F2ZVByb2dyZXNzLCBTaW11bGF0aW9uUmVzdWx0LCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUhvb2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0R2F0ZTogKGdhdGU6IEdhdGVUeXBlKSA9PiB2b2lkO1xuICBvblVuZG86ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uSGludDogKCkgPT4gdm9pZDtcbiAgb25DcnlvUHVsc2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RMZXZlbDogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheUxldmVsOiAoKSA9PiB2b2lkO1xuICBvbkNhbmNlbENub3Q6ICgpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdERpc21pc3M6ICgpID0+IHZvaWQ7XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgR0FURV9NRVRBOiBSZWNvcmQ8R2F0ZVR5cGUsIHsgbmFtZTogc3RyaW5nOyBzdWI6IHN0cmluZzsgaW1nOiBzdHJpbmc7IGdseXBoOiBzdHJpbmcgfT4gPSB7XG4gIEg6IHsgbmFtZTogJ0hhZGFtYXJkJywgc3ViOiAnNTAvNTAgU3BsaXQnLCBpbWc6ICdhc3NldHMvc3ByaXRlcy9nYXRlX2gucG5nJywgZ2x5cGg6ICdIJyB9LFxuICBaOiB7IG5hbWU6ICdQaGFzZSBaJywgc3ViOiAnRmxpcCBQaGFzZSBcdTIyMTInLCBpbWc6ICdhc3NldHMvc3ByaXRlcy9nYXRlX3oucG5nJywgZ2x5cGg6ICdaJyB9LFxuICBTOiB7IG5hbWU6ICdQaGFzZSBTJywgc3ViOiAnOTBcdTAwQjAgUGhhc2UnLCBpbWc6ICdhc3NldHMvc3ByaXRlcy9nYXRlX3oucG5nJywgZ2x5cGg6ICdTJyB9LFxuICBYOiB7IG5hbWU6ICdGbGlwIFgnLCBzdWI6ICdRdWFudHVtIE5PVCcsIGltZzogJ2Fzc2V0cy9zcHJpdGVzL2dhdGVfeC5wbmcnLCBnbHlwaDogJ1gnIH0sXG4gIENOT1Q6IHsgbmFtZTogJ0NOT1QnLCBzdWI6ICdFbnRhbmdsZSAyJywgaW1nOiAnYXNzZXRzL3Nwcml0ZXMvZ2F0ZV9jbm90LnBuZycsIGdseXBoOiAnXHUyMjk1JyB9LFxufTtcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgaG9va3M6IFVJSG9va3M7XG4gIHByaXZhdGUgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGxldmVsc01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVscy1tb2RhbCcpITtcblxuICBwcml2YXRlIGxldmVsQ29kZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1jb2RlJykhO1xuICBwcml2YXRlIGxldmVsVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgbWlzc2lvblN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXN1YicpITtcblxuICBwcml2YXRlIGNyeW9QYW5lbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyeW8tcGFuZWwnKSE7XG4gIHByaXZhdGUgdGVtcFZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW1wJykhO1xuICBwcml2YXRlIHRlbXBCYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGVtcC1iYXInKSE7XG4gIHByaXZhdGUgdGVtcFN0YXR1c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW1wLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBjcnlvUHVsc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNyeW8tcHVsc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBmaWRlbGl0eVZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1maWRlbGl0eScpITtcblxuICBwcml2YXRlIHRhcmdldFN1bW1hcnlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBzdGF0ZUJhcnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0ZS1iYXJzJykhO1xuICBwcml2YXRlIGdhdGVQYWxldHRlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F0ZS1wYWxldHRlJykhO1xuXG4gIHByaXZhdGUgZ3VpZGVCYW5uZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgZ3VpZGVUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXRpdGxlJykhO1xuICBwcml2YXRlIGd1aWRlQm9keUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBjbm90QmFubmVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY25vdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgY25vdEN0cmxMYWJlbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nub3QtY3RybC1sYWJlbCcpITtcblxuICBwcml2YXRlIHVuZG9CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNldEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZU1vZGFsOiAnbm9uZScgfCAnY29uY2VwdCcgfCAndmljdG9yeScgfCAnZ2xvc3NhcnknIHwgJ2xldmVscycgPSAnbm9uZSc7XG5cbiAgY29uc3RydWN0b3IoaG9va3M6IFVJSG9va3MpIHtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3Qgbm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLW5vdGUnKTtcbiAgICBpZiAobm90ZSAmJiBpc0NvYXJzZSkge1xuICAgICAgbm90ZS50ZXh0Q29udGVudCA9ICdUYXAgY2lyY3VpdCBzbG90cyB0byB3aXJlIHF1YW50dW0gZ2F0ZXMgXHUyMDIyIEludGVyYWN0aXZlIHR1dG9yaWFsIGluY2x1ZGVkJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob29rcy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51bmRvQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5ob29rcy5vblVuZG8oKSk7XG4gICAgdGhpcy5yZXNldEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25SZXNldCgpKTtcbiAgICB0aGlzLmhpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhvb2tzLm9uSGludCgpKTtcbiAgICB0aGlzLmNyeW9QdWxzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25DcnlvUHVsc2UoKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5ob29rcy5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNub3QtY2FuY2VsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob29rcy5vbkNhbmNlbENub3QoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvb2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob29rcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob29rcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkxldmVsc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sZXZlbHMtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvb2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob29rcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuYWR2YW5jZUNvbmNlcHRNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvb2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgdGhpcy5ob29rcy5vbk5leHRMZXZlbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvb2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgdGhpcy5ob29rcy5vblJlcGxheUxldmVsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYWN0aXZlTW9kYWwgIT09ICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkSWNvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJMZXZlbEhlYWRlcihsZXZlbDogTGV2ZWxDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsQ29kZUVsLnRleHRDb250ZW50ID0gbGV2ZWwuY29kZTtcbiAgICB0aGlzLmxldmVsVGl0bGVFbC50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMubWlzc2lvblN1YkVsLnRleHRDb250ZW50ID0gbGV2ZWwuc3VidGl0bGU7XG5cbiAgICBjb25zdCB0YXJnZXRMaXN0ID0gT2JqZWN0LmVudHJpZXMobGV2ZWwudGFyZ2V0UHJvYnMpXG4gICAgICAuZmlsdGVyKChbLCBwXSkgPT4gcCA+IDApXG4gICAgICAuc29ydCgoYSwgYikgPT4gYVswXS5sb2NhbGVDb21wYXJlKGJbMF0pKVxuICAgICAgLm1hcCgoW2JpdHMsIHBdKSA9PiBgJHtNYXRoLnJvdW5kKHAgKiAxMDApfSUgfCR7Yml0c31cdTI3RTlgKVxuICAgICAgLmpvaW4oJyArICcpO1xuICAgIHRoaXMudGFyZ2V0U3VtbWFyeUVsLnRleHRDb250ZW50ID0gYFRBUkdFVDogJHt0YXJnZXRMaXN0fWA7XG5cbiAgICBpZiAobGV2ZWwuY3J5b0VuYWJsZWQpIHtcbiAgICAgIHRoaXMuY3J5b1B1bHNlQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNyeW9QdWxzZUJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyR2F0ZVBhbGV0dGUoXG4gICAgYXZhaWxhYmxlR2F0ZXM6IEdhdGVUeXBlW10sXG4gICAgc2VsZWN0ZWRHYXRlOiBHYXRlVHlwZSxcbiAgICBoaWdobGlnaHRHYXRlPzogR2F0ZVR5cGUsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZ2F0ZVBhbGV0dGVFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgYXZhaWxhYmxlR2F0ZXMpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBHQVRFX01FVEFbZ2F0ZV07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2dhdGUtYnRuJztcbiAgICAgIGlmIChnYXRlID09PSBzZWxlY3RlZEdhdGUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgaWYgKGdhdGUgPT09IGhpZ2hsaWdodEdhdGUpIGJ0bi5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1wdWxzZScpO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImdhdGUtaWNvbi13cmFwXCI+XG4gICAgICAgICAgPGltZyBzcmM9XCIke21ldGEuaW1nfVwiIGFsdD1cIiR7bWV0YS5uYW1lfVwiIC8+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXRlLWljb24tbGV0dGVyXCI+JHttZXRhLmdseXBofTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImdhdGUtYnRuLXRleHRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdGUtYnRuLW5hbWVcIj4ke21ldGEubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXRlLWJ0bi1zdWJcIj4ke21ldGEuc3VifTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaG9va3Mub25TZWxlY3RHYXRlKGdhdGUpKTtcbiAgICAgIHRoaXMuZ2F0ZVBhbGV0dGVFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJBY3Rpb25TdGF0ZXMoY2FuVW5kbzogYm9vbGVhbiwgY2FuUmVzZXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnVuZG9CdG4uZGlzYWJsZWQgPSAhY2FuVW5kbztcbiAgICB0aGlzLnJlc2V0QnRuLmRpc2FibGVkID0gIWNhblJlc2V0O1xuICB9XG5cbiAgcHVibGljIHJlbmRlckNub3RCYW5uZXIocGVuZGluZ0N0cmxRdWJpdDogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmIChwZW5kaW5nQ3RybFF1Yml0ID09PSBudWxsKSB7XG4gICAgICB0aGlzLmNub3RCYW5uZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jbm90Q3RybExhYmVsRWwudGV4dENvbnRlbnQgPSBgcSR7cGVuZGluZ0N0cmxRdWJpdH1gO1xuICAgICAgdGhpcy5jbm90QmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlckd1aWRlQmFubmVyKHN0ZXA6IFR1dG9yaWFsU3RlcCB8IHsgdGl0bGU6IHN0cmluZzsgYm9keTogc3RyaW5nIH0gfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLmd1aWRlQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZ3VpZGVUaXRsZUVsLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLmd1aWRlQm9keUVsLnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMuZ3VpZGVCYW5uZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJUZW1wZXJhdHVyZSh0ZW1wTWs6IG51bWJlciwgY3J5b0Nvb2xkb3duU2VjOiBudW1iZXIsIGNyeW9FbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50ZW1wVmFsRWwudGV4dENvbnRlbnQgPSBgJHt0ZW1wTWsudG9GaXhlZCgxKX0gbUtgO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoOCwgKCh0ZW1wTWsgLSAxMikgLyA4OCkgKiAxMDApKTtcbiAgICB0aGlzLnRlbXBCYXJFbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIHRoaXMuY3J5b1BhbmVsRWwuY2xhc3NMaXN0LnJlbW92ZSgnd2FybicsICdjcml0aWNhbCcpO1xuICAgIGlmICh0ZW1wTWsgPj0gNjApIHtcbiAgICAgIHRoaXMuY3J5b1BhbmVsRWwuY2xhc3NMaXN0LmFkZCgnY3JpdGljYWwnKTtcbiAgICAgIHRoaXMudGVtcEJhckVsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmY5ZjQzLCAjZmY0ZDZkKSc7XG4gICAgICB0aGlzLnRlbXBTdGF0dXNFbC50ZXh0Q29udGVudCA9ICdERUNPSEVSRU5DRSBSSVNLISc7XG4gICAgICB0aGlzLnRlbXBTdGF0dXNFbC5zdHlsZS5jb2xvciA9ICcjZmY2Yjg2JztcbiAgICB9IGVsc2UgaWYgKHRlbXBNayA+PSAzMCkge1xuICAgICAgdGhpcy5jcnlvUGFuZWxFbC5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICB0aGlzLnRlbXBCYXJFbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2Y1ZDA2MSwgI2ZmOWY0MyknO1xuICAgICAgdGhpcy50ZW1wU3RhdHVzRWwudGV4dENvbnRlbnQgPSAnVEhFUk1BTCBOT0lTRSc7XG4gICAgICB0aGlzLnRlbXBTdGF0dXNFbC5zdHlsZS5jb2xvciA9ICcjZmZiZTc2JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZW1wQmFyRWwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMwMGYwZmYsICM1MGZmY2EpJztcbiAgICAgIHRoaXMudGVtcFN0YXR1c0VsLnRleHRDb250ZW50ID0gJ0NPSEVSRU5UJztcbiAgICAgIHRoaXMudGVtcFN0YXR1c0VsLnN0eWxlLmNvbG9yID0gJyM2ZWY3ZmYnO1xuICAgIH1cblxuICAgIGlmIChjcnlvRW5hYmxlZCkge1xuICAgICAgY29uc3QgcmVhZHkgPSBjcnlvQ29vbGRvd25TZWMgPD0gMC4wNTtcbiAgICAgIHRoaXMuY3J5b1B1bHNlQnRuLmRpc2FibGVkID0gIXJlYWR5O1xuICAgICAgdGhpcy5jcnlvUHVsc2VCdG4uY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50JywgcmVhZHkgJiYgdGVtcE1rID49IDM2KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5jcnlvUHVsc2VCdG4ucXVlcnlTZWxlY3RvcignLnB1bHNlLXRleHQnKSE7XG4gICAgICBsYWJlbC50ZXh0Q29udGVudCA9IHJlYWR5ID8gJ0NSWU8gUFVMU0UnIDogYENPT0xJTkcgJHtNYXRoLmNlaWwoY3J5b0Nvb2xkb3duU2VjKX1zYDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU2ltdWxhdGlvbihzaW06IFNpbXVsYXRpb25SZXN1bHQpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNpbS5maWRlbGl0eSAqIDEwMCk7XG4gICAgdGhpcy5maWRlbGl0eVZhbEVsLnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuZmlkZWxpdHlWYWxFbC5zdHlsZS5jb2xvciA9IHBjdCA+PSA5MCA/ICcjMDBmMGZmJyA6ICcjZjVkMDYxJztcblxuICAgIC8vIEZvciA0LXF1Yml0ICgxNiBzdGF0ZXMpLCBzaG93IHN0YXRlcyB0aGF0IGFyZSBlaXRoZXIgdGFyZ2V0IG9yIGhhdmUgcHJvYiA+PSAxJSAocGx1cyB0b3AgNikgc28gdGhlIHZpc3VhbGl6ZXIgc3RheXMgY2xlYW4gJiBsZWdpYmxlXG4gICAgbGV0IHZpc2libGVTdGF0ZXMgPSBzaW0uc3RhdGVzO1xuICAgIGlmIChzaW0uc3RhdGVzLmxlbmd0aCA+IDgpIHtcbiAgICAgIGNvbnN0IGltcG9ydGFudCA9IHNpbS5zdGF0ZXMuZmlsdGVyKChzKSA9PiBzLnRhcmdldFByb2IgPiAwIHx8IHMucHJvYiA+PSAwLjAyKTtcbiAgICAgIHZpc2libGVTdGF0ZXMgPSBpbXBvcnRhbnQubGVuZ3RoID49IDQgPyBpbXBvcnRhbnQuc2xpY2UoMCwgOCkgOiBzaW0uc3RhdGVzLnNsaWNlKDAsIDgpO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGVCYXJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzdCBvZiB2aXNpYmxlU3RhdGVzKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc3RhdGUtcm93JztcblxuICAgICAgY29uc3QgcHJvYlBjdCA9IE1hdGgucm91bmQoc3QucHJvYiAqIDEwMCk7XG4gICAgICBjb25zdCBpc05lZyA9IHN0LnB1cmVQcm9iID4gMC4wMiAmJiAoc3QuYW1wbGl0dWRlLnJlIDwgLTAuMDUgfHwgTWF0aC5hYnMoc3QuYW1wbGl0dWRlLmltKSA+IDAuMDUpO1xuICAgICAgbGV0IHBoYXNlVGV4dCA9ICcrJztcbiAgICAgIGlmIChzdC5wdXJlUHJvYiA8PSAwLjAxKSB7XG4gICAgICAgIHBoYXNlVGV4dCA9ICdcdTAwQjcnO1xuICAgICAgfSBlbHNlIGlmIChNYXRoLmFicyhzdC5hbXBsaXR1ZGUuaW0pID4gMC4yNSkge1xuICAgICAgICBwaGFzZVRleHQgPSBzdC5hbXBsaXR1ZGUuaW0gPiAwID8gJytpJyA6ICdcdTIyMTJpJztcbiAgICAgIH0gZWxzZSBpZiAoc3QuYW1wbGl0dWRlLnJlIDwgLTAuMDUpIHtcbiAgICAgICAgcGhhc2VUZXh0ID0gJ1x1MjIxMic7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldE1hcmtlckh0bWwgPVxuICAgICAgICBzdC50YXJnZXRQcm9iID4gMFxuICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJiYXItdGFyZ2V0LW1hcmtlclwiIHN0eWxlPVwibGVmdDogJHtNYXRoLnJvdW5kKHN0LnRhcmdldFByb2IgKiAxMDApfSVcIiB0aXRsZT1cIlRhcmdldCAke01hdGgucm91bmQoc3QudGFyZ2V0UHJvYiAqIDEwMCl9JVwiPjwvZGl2PmBcbiAgICAgICAgICA6ICcnO1xuXG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdGUtcm93LXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwia2V0LWxhYmVsICR7c3QudGFyZ2V0UHJvYiA+IDAgPyAnaXMtdGFyZ2V0JyA6ICcnfVwiPiR7c3QubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdGUtbWV0YVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaGFzZS1waWxsICR7aXNOZWcgPyAnbmVnJyA6ICcnfVwiPiR7cGhhc2VUZXh0fTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPiR7cHJvYlBjdH0lPC9zcGFuPlxuICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJiYXItdHJhY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLWZpbGwgJHtpc05lZyA/ICduZWctcGhhc2UnIDogJyd9XCIgc3R5bGU9XCJ3aWR0aDogJHtwcm9iUGN0fSVcIj48L2Rpdj5cbiAgICAgICAgICAke3RhcmdldE1hcmtlckh0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuc3RhdGVCYXJzRWwuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcXVldWVDb25jZXB0UG9wdXBzKGNvbmNlcHRJZHM6IHN0cmluZ1tdKTogdm9pZCB7XG4gICAgY29uc3QgdmFsaWQgPSBjb25jZXB0SWRzLmZpbHRlcigoaWQpID0+IEJvb2xlYW4oZ2V0R2xvc3NhcnlCeUlkKGlkKSkpO1xuICAgIGlmICh2YWxpZC5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFsuLi52YWxpZF07XG4gICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRDb25jZXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0SWQpIHtcbiAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgIHRoaXMuaG9va3Mub25Db25jZXB0RGlzbWlzcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBlbnRyeSA9IGdldEdsb3NzYXJ5QnlJZChuZXh0SWQpO1xuICAgIGlmICghZW50cnkpIHtcbiAgICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJhZGdlJykhLnRleHRDb250ZW50ID0gZW50cnkuYmFkZ2U7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFnJykhLnRleHRDb250ZW50ID0gYE5FVyBDT05DRVBUIFx1MjAyMiAke2VudHJ5LnNob3J0VGFnLnRvVXBwZXJDYXNlKCl9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpIS50ZXh0Q29udGVudCA9IGVudHJ5LnRlcm07XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtc3VtbWFyeScpIS50ZXh0Q29udGVudCA9IGVudHJ5LnN1bW1hcnk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYW5hbG9neScpIS50ZXh0Q29udGVudCA9IGVudHJ5LmFuYWxvZ3k7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcmVhbHdvcmxkJykhLnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLmNvbmNlcHRRdWV1ZS5sZW5ndGggPiAwID8gJ05FWFQgQ09OQ0VQVCBcdTIxOTInIDogJ0dPVCBJVCBcdTIwMTQgV0lSRSBDSVJDVUlUJztcblxuICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NvbmNlcHQnO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdjb25jZXB0Jykge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VmljdG9yeU1vZGFsKFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBmaWRlbGl0eVBjdDogbnVtYmVyLFxuICAgIHRlbXBNazogbnVtYmVyLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgaGFzTmV4dExldmVsOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS10aXRsZScpIS50ZXh0Q29udGVudCA9IGAke2xldmVsLmNvZGV9OiAke2xldmVsLnRpdGxlfSBDb21wbGV0ZSFgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1lc3NhZ2UnKSEudGV4dENvbnRlbnQgPSBsZXZlbC52aWN0b3J5TWVzc2FnZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1maWRlbGl0eScpIS50ZXh0Q29udGVudCA9IGAke2ZpZGVsaXR5UGN0fSVgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXRlbXAnKSEudGV4dENvbnRlbnQgPSBgJHt0ZW1wTWsudG9GaXhlZCgxKX0gbUtgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykhLnRleHRDb250ZW50ID0gc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpY3RvcnktbmV4dCcpITtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gaGFzTmV4dExldmVsID8gJ05FWFQgTUlTU0lPTiBcdTIxOTInIDogJ1JFUExBWSBGUk9NIExBQiAwMSc7XG5cbiAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICd2aWN0b3J5JztcbiAgfVxuXG4gIHB1YmxpYyBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2dsb3NzYXJ5JztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJMZXZlbHNNb2RhbChjdXJyZW50SW5kZXg6IG51bWJlciwgcHJvZ3Jlc3M6IFNhdmVQcm9ncmVzcyk6IHZvaWQge1xuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLWdyaWQnKSE7XG4gICAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSBwcm9ncmVzcy5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgbGV2ZWwtY2FyZCAke2lkeCA9PT0gY3VycmVudEluZGV4ID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLWNhcmQtdGl0bGVcIj48c3BhbiBjbGFzcz1cIm1vbm8gZ29sZFwiPiR7bHZsLmNvZGV9PC9zcGFuPiBcdTIwMTQgJHtsdmwudGl0bGV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLWNhcmQtc3ViXCI+JHtsdmwucmVhbFdvcmxkQ29udGV4dH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibGV2ZWwtc3RhdHVzIG1vbm8gJHtkb25lID8gJ2RvbmUnIDogJyd9XCI+JHtkb25lID8gJ1x1MjcxMyBTT0xWRUQnIDogYCR7bHZsLm51bVF1Yml0c30gUVVCSVRTYH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5ob29rcy5vblVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgICB0aGlzLmhvb2tzLm9uU2VsZWN0TGV2ZWwoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIHRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdsZXZlbHMnO1xuICB9XG5cbiAgcHVibGljIGNsb3NlQWxsTW9kYWxzKCk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBHTE9TU0FSWSkge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktbWluaS1iYWRnZSBtb25vXCI+JHtlbnRyeS5iYWRnZX08L3NwYW4+XG4gICAgICAgICAgPGgzPiR7ZW50cnkudGVybX08L2gzPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHA+JHtlbnRyeS5zdW1tYXJ5fTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJhbmFsb2d5LWxpbmVcIj48c3Ryb25nPkFuYWxvZ3k6PC9zdHJvbmc+ICR7ZW50cnkuYW5hbG9neX08L3A+XG4gICAgICBgO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNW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QUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsWUFBQUEsS0FBSSxlQUFlLEVBQUU7QUFDckIsWUFBQUEsS0FBSSxhQUFhLFlBQVksRUFBRTtBQUFBLFVBQ2pDO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUTtBQUNOLFVBQUFBLEtBQUksU0FBUztBQUFBLFFBQ2Y7QUFBQSxRQUNBLFNBQVM7QUFDUCxVQUFBQSxLQUFJLFNBQVM7QUFBQSxRQUNmO0FBQUEsUUFDQSxVQUFVLE9BQWU7QUFDdkIsVUFBQUEsS0FBSSxVQUFVLE9BQU8sS0FBSztBQUFBLFFBQzVCO0FBQUEsUUFDQSxtQkFBbUI7QUFDakIsVUFBQUEsS0FBSSxpQkFBaUI7QUFBQSxRQUN2QjtBQUFBLFFBQ0EsWUFBWTtBQUNWLFVBQUFBLEtBQUksVUFBVTtBQUFBLFFBQ2hCO0FBQUEsUUFDQSxlQUFlO0FBQ2IsVUFBQUEsS0FBSSxHQUFHLGVBQWU7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQU0sTUFBTSxJQUFJLGdCQUFnQjtBQUNoQyxPQUFLLElBQUksS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgImFwcCJdCn0K
