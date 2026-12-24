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

  // ../tmp/pf-build-phaser-shim-Segwea/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Segwea/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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
  var LabAudio = class {
    manager;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "neural_spike_decoder_muted",
        defaultSfxMinGapMs: 40
      });
      void this.manager.load({
        bgm: "assets/audio/bgm_lab.mp3"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    synthTone(freqStart, freqEnd, durationSec, type, gainPeak, delaySec = 0) {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + durationSec);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    }
    playSliderTick(hz) {
      const now = performance.now();
      if (now - this.lastTickTime < 48) return;
      this.lastTickTime = now;
      const pitch = 280 + Math.min(700, hz * 0.6);
      this.synthTone(pitch, pitch * 1.04, 0.045, "triangle", 0.12);
    }
    playSpikeChime() {
      this.synthTone(660, 880, 0.14, "sine", 0.18);
    }
    playAmberAlert() {
      this.synthTone(520, 440, 0.16, "sawtooth", 0.14);
      this.synthTone(520, 440, 0.16, "sawtooth", 0.12, 0.19);
    }
    playRecalibrate() {
      this.synthTone(260, 780, 0.28, "sine", 0.22);
      this.synthTone(520, 1040, 0.22, "triangle", 0.14, 0.08);
    }
    playEncryptLock() {
      this.synthTone(740, 1110, 0.11, "triangle", 0.22);
      this.synthTone(1110, 1480, 0.12, "sine", 0.16, 0.06);
    }
    playEncryptMiss() {
      this.synthTone(210, 140, 0.18, "sawtooth", 0.16);
    }
    playTargetSuccess() {
      this.synthTone(523.25, 523.25, 0.16, "triangle", 0.22, 0);
      this.synthTone(659.25, 659.25, 0.18, "triangle", 0.22, 0.09);
      this.synthTone(783.99, 1046.5, 0.28, "sine", 0.24, 0.18);
    }
    playLetterLock() {
      this.synthTone(587.33, 880, 0.12, "sine", 0.2);
    }
    playMissionFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.synthTone(n, n * 1.005, 0.3, "triangle", 0.22, idx * 0.1);
      });
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/DecoderScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/missions.ts
  var MISSIONS = [
    {
      index: 0,
      tag: "MISSION 1 / 4 \u2022 TUTORIAL",
      title: "Calibration & First Reach",
      objectiveText: "Tune sliders to green bands, then reach the Cup & Button",
      stageType: "prosthetic",
      targetLowHz: 180,
      targetHighHz: 560,
      bandToleranceHz: 65,
      enableDrift: false,
      driftStrength: 0,
      enableUnstableNodes: false,
      unstableIntervalSec: 99,
      enablePrivacy: false,
      privacyIntervalSec: 99,
      dynamicBandShift: false,
      targets: [
        { id: "cup1", label: "Water Cup", spriteKey: "target_cup", nx: 0.72, ny: 0.34 },
        { id: "btn1", label: "Lab Button", spriteKey: "target_button", nx: 0.32, ny: 0.66 }
      ],
      typingPhrases: [],
      introConcepts: ["signal_filter", "directional_reach"],
      completionText: "Fantastic! You isolated clean motor-cortex spikes and guided the robotic hand to grasp the cup and press the lab button."
    },
    {
      index: 1,
      tag: "MISSION 2 / 4 \u2022 BIOCOMPATIBILITY",
      title: "Muscle Drift & Electrode Stability",
      objectiveText: "Filter drift, tap amber nodes, & grasp 3 rehab targets",
      stageType: "prosthetic",
      targetLowHz: 260,
      targetHighHz: 620,
      bandToleranceHz: 60,
      enableDrift: true,
      driftStrength: 1,
      enableUnstableNodes: true,
      unstableIntervalSec: 7.5,
      enablePrivacy: false,
      privacyIntervalSec: 99,
      dynamicBandShift: false,
      targets: [
        { id: "cube1", label: "Grip Cube", spriteKey: "target_cube", nx: 0.28, ny: 0.32 },
        { id: "cup2", label: "Water Cup", spriteKey: "target_cup", nx: 0.75, ny: 0.58 },
        { id: "btn2", label: "Control Button", spriteKey: "target_button", nx: 0.5, ny: 0.28 }
      ],
      typingPhrases: [],
      introConcepts: ["muscle_drift", "biocompatibility"],
      completionText: "Great engineering! You filtered out involuntary muscle drift and kept every flexible electrode pad stable during prosthetic reach."
    },
    {
      index: 2,
      tag: "MISSION 3 / 4 \u2022 SPEECH & PRIVACY",
      title: "Encrypted Thought-Typing",
      objectiveText: "Lock privacy keys & decode the patient's thought-typed words",
      stageType: "typing",
      targetLowHz: 220,
      targetHighHz: 580,
      bandToleranceHz: 60,
      enableDrift: true,
      driftStrength: 0.75,
      enableUnstableNodes: true,
      unstableIntervalSec: 9.5,
      enablePrivacy: true,
      privacyIntervalSec: 3.4,
      dynamicBandShift: false,
      targets: [],
      typingPhrases: ["HELLO", "THANK YOU"],
      introConcepts: ["neural_privacy", "thought_typing"],
      completionText: 'Inspiring work! With strict on-device encryption active, the patient typed "HELLO" and "THANK YOU" purely by thought.'
    },
    {
      index: 3,
      tag: "MISSION 4 / 4 \u2022 CLINICAL TRIAL",
      title: "Full Mobility & Speech Restoration",
      objectiveText: 'Complete prosthetic reach & type "I CAN MOVE" securely',
      stageType: "combined",
      targetLowHz: 240,
      targetHighHz: 600,
      bandToleranceHz: 58,
      enableDrift: true,
      driftStrength: 1.1,
      enableUnstableNodes: true,
      unstableIntervalSec: 6.5,
      enablePrivacy: true,
      privacyIntervalSec: 2.9,
      dynamicBandShift: true,
      targets: [
        { id: "cup3", label: "Water Cup", spriteKey: "target_cup", nx: 0.72, ny: 0.36 },
        { id: "btn3", label: "Call Nurse Button", spriteKey: "target_button", nx: 0.3, ny: 0.64 }
      ],
      typingPhrases: ["I CAN MOVE"],
      introConcepts: [],
      completionText: "Clinical Trial Complete! You mastered neural signal filtering, biocompatible electrode care, on-device privacy encryption, prosthetic motion, and thought-typing."
    }
  ];

  // src/simulation.ts
  var PRIVACY_SYMBOLS = ["\u25B2", "\u25C6", "\u25CF", "\u25A0"];
  var DIR_LABELS = ["UP", "RIGHT", "DOWN", "LEFT"];
  var NeuralDecoderSim = class {
    events = new eventemitter3_default();
    screen = "title";
    score = 0;
    lives = 3;
    missionIndex = 0;
    elapsed = 0;
    // Filter controls
    lowCutHz = 60;
    highCutHz = 900;
    targetLowHz = 180;
    targetHighHz = 560;
    // Real-time signal telemetry
    clarity = 35;
    // 0..100
    privacy = 100;
    // 0..100
    interference = 0;
    // 0..100
    recalibrating = false;
    pausedByModal = false;
    manualPause = false;
    // Mission stats
    claritySum = 0;
    claritySamples = 0;
    avgClarity = 0;
    // Waveform buffers (160 samples)
    waveLength = 160;
    rawWave;
    cleanWave;
    sampleAccum = 0;
    wavePhase = 0;
    // 3x3 Electrode array
    nodes = [];
    unstableTimer = 4;
    // Privacy stream
    privacyTokens = [];
    nextTokenId = 1;
    privacySpawnTimer = 2;
    // Prosthetic stage
    prosthetic = {
      nx: 0.5,
      ny: 0.72,
      vx: 0,
      vy: 0,
      grasping: false,
      graspProgress: 0,
      targetIndex: 0,
      completedTargets: 0
    };
    // Thought-typing stage
    typing = {
      phraseIndex: 0,
      currentPhrase: "",
      typedCount: 0,
      letterLockProgress: 0,
      desiredDir: 0,
      cursorAngle: -Math.PI / 2,
      completedPhrases: 0
    };
    // Combined stage phase: 'prosthetic' -> 'typing'
    activeSubStage = "prosthetic";
    // Directional input from keyboard/gamepad/pointer
    inputX = 0;
    inputY = 0;
    pointerTarget = null;
    // Concept queue
    seenConcepts = /* @__PURE__ */ new Set();
    conceptQueue = [];
    activeConcept = null;
    // Visual ripple feedback for nodes
    lastStabilizedNode = null;
    constructor() {
      this.rawWave = new Float32Array(this.waveLength);
      this.cleanWave = new Float32Array(this.waveLength);
      this.initNodes();
      this.prefillWaveforms();
    }
    get mission() {
      return MISSIONS[this.missionIndex] ?? MISSIONS[0];
    }
    initNodes() {
      this.nodes = [];
      let id = 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          this.nodes.push({
            id: id++,
            row: r,
            col: c,
            instability: 0,
            unstable: false,
            pulsePhase: Math.random() * Math.PI * 2
          });
        }
      }
    }
    prefillWaveforms() {
      for (let i = 0; i < this.waveLength; i++) {
        this.pushWaveSample(0.016);
      }
    }
    startMission(index) {
      this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
      const m = this.mission;
      this.screen = "playing";
      this.targetLowHz = m.targetLowHz;
      this.targetHighHz = m.targetHighHz;
      this.lowCutHz = Math.max(20, m.targetLowHz - 130);
      this.highCutHz = Math.min(980, m.targetHighHz + 240);
      this.interference = 0;
      this.recalibrating = false;
      this.privacy = 100;
      this.claritySum = 0;
      this.claritySamples = 0;
      this.avgClarity = 0;
      this.privacyTokens = [];
      this.privacySpawnTimer = 1.6;
      this.unstableTimer = m.unstableIntervalSec * 0.65;
      this.initNodes();
      this.activeSubStage = m.stageType === "typing" ? "typing" : "prosthetic";
      this.prosthetic = {
        nx: 0.5,
        ny: 0.74,
        vx: 0,
        vy: 0,
        grasping: false,
        graspProgress: 0,
        targetIndex: 0,
        completedTargets: 0
      };
      const firstPhrase = m.typingPhrases[0] ?? "";
      this.typing = {
        phraseIndex: 0,
        currentPhrase: firstPhrase,
        typedCount: 0,
        letterLockProgress: 0,
        desiredDir: this.dirForChar(firstPhrase[0] ?? "A"),
        cursorAngle: -Math.PI / 2,
        completedPhrases: 0
      };
      this.pointerTarget = null;
      this.conceptQueue = [];
      this.activeConcept = null;
      this.pausedByModal = false;
      for (const cid of m.introConcepts) {
        if (!this.seenConcepts.has(cid)) {
          this.seenConcepts.add(cid);
          this.conceptQueue.push(cid);
        }
      }
      this.popNextConcept();
      this.recomputeClarity();
      this.events.emit("stateChanged");
    }
    queueConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.conceptQueue.push(id);
      if (!this.activeConcept) {
        this.popNextConcept();
      }
    }
    popNextConcept() {
      if (this.conceptQueue.length > 0) {
        this.activeConcept = this.conceptQueue.shift() ?? null;
        this.pausedByModal = this.activeConcept !== null;
        if (this.activeConcept) {
          this.events.emit("concept", this.activeConcept);
        }
      } else {
        this.activeConcept = null;
        this.pausedByModal = false;
      }
    }
    dismissConcept() {
      this.popNextConcept();
      this.events.emit("stateChanged");
    }
    setLowCut(hz) {
      this.lowCutHz = Math.max(0, Math.min(500, Math.round(hz)));
      if (this.lowCutHz > this.highCutHz - 60) {
        this.highCutHz = Math.min(1e3, this.lowCutHz + 60);
      }
      this.recomputeClarity();
    }
    setHighCut(hz) {
      this.highCutHz = Math.max(300, Math.min(1e3, Math.round(hz)));
      if (this.highCutHz < this.lowCutHz + 60) {
        this.lowCutHz = Math.max(0, this.highCutHz - 60);
      }
      this.recomputeClarity();
    }
    stabilizeNode(nodeId) {
      const node = this.nodes[nodeId];
      if (!node || !node.unstable) return false;
      node.unstable = false;
      node.instability = 0;
      this.interference = Math.max(0, this.interference - 45);
      this.lastStabilizedNode = { id: nodeId, time: this.elapsed };
      this.score += 60;
      if (this.recalibrating && this.nodes.every((n) => !n.unstable)) {
        this.recalibrating = false;
        this.interference = 0;
      }
      this.events.emit("recalibrateDone");
      this.recomputeClarity();
      return true;
    }
    recalibrateAll() {
      for (const node of this.nodes) {
        node.unstable = false;
        node.instability = 0;
      }
      this.interference = 0;
      this.recalibrating = false;
      this.score += 30;
      this.events.emit("recalibrateDone");
      this.recomputeClarity();
    }
    tryPrivacyKey(symbolIndex) {
      if (this.screen !== "playing" || !this.mission.enablePrivacy || this.pausedByModal) {
        return false;
      }
      let best = null;
      let bestDist = 999;
      for (const t of this.privacyTokens) {
        if (t.resolved) continue;
        const dist = Math.abs(t.x - 0.16);
        if (t.x >= 0.02 && t.x <= 0.34 && dist < bestDist) {
          best = t;
          bestDist = dist;
        }
      }
      if (best && best.symbolIndex === symbolIndex) {
        best.resolved = true;
        this.privacy = Math.min(100, this.privacy + 12);
        this.score += 45;
        this.events.emit("encryptLock");
        return true;
      } else {
        this.privacy = Math.max(0, this.privacy - 8);
        this.events.emit("encryptMiss");
        return false;
      }
    }
    boostTypingDirection(dirIndex) {
      if (this.screen !== "playing" || this.activeSubStage !== "typing" || this.pausedByModal || this.recalibrating) {
        return;
      }
      if (this.clarity < 45) return;
      if (dirIndex === this.typing.desiredDir || dirIndex === -1) {
        const power = 0.42 * (this.clarity / 100);
        this.typing.letterLockProgress = Math.min(1, this.typing.letterLockProgress + power);
        this.checkLetterCompletion();
      }
    }
    dirForChar(ch) {
      const code = ch.charCodeAt(0);
      return Math.abs(code) % 4;
    }
    recomputeClarity() {
      const m = this.mission;
      const lowErr = Math.abs(this.lowCutHz - this.targetLowHz);
      const highErr = Math.abs(this.highCutHz - this.targetHighHz);
      const tol = m.bandToleranceHz;
      const lowScore = Math.max(0, 1 - Math.max(0, lowErr - tol * 0.35) / 220);
      const highScore = Math.max(0, 1 - Math.max(0, highErr - tol * 0.35) / 280);
      let driftPenalty = 0;
      if (m.enableDrift && this.lowCutHz < this.targetLowHz - tol * 0.4) {
        driftPenalty = Math.min(0.35, (this.targetLowHz - this.lowCutHz) / 220 * 0.35 * m.driftStrength);
      }
      const interferencePenalty = this.interference / 100 * 0.65;
      const privacyPenalty = m.enablePrivacy && this.privacy < 30 ? 0.18 : 0;
      const rawClarity = Math.max(
        0,
        Math.min(1, lowScore * 0.5 + highScore * 0.5 - driftPenalty - interferencePenalty - privacyPenalty)
      );
      this.clarity = Math.round(rawClarity * 100);
    }
    step(dtSec) {
      const dt = Math.min(0.05, Math.max(0, dtSec));
      this.elapsed += dt;
      this.sampleAccum += dt;
      const sampleStep = 1 / 60;
      while (this.sampleAccum >= sampleStep) {
        this.sampleAccum -= sampleStep;
        this.pushWaveSample(sampleStep);
      }
      if (this.screen === "title") {
        this.clarity = 88;
        this.prosthetic.nx = 0.5 + Math.cos(this.elapsed * 0.7) * 0.18;
        this.prosthetic.ny = 0.5 + Math.sin(this.elapsed * 0.9) * 0.14;
        return;
      }
      if (this.screen !== "playing" || this.pausedByModal || this.manualPause) {
        return;
      }
      const m = this.mission;
      if (m.dynamicBandShift) {
        this.targetLowHz = Math.round(m.targetLowHz + Math.sin(this.elapsed * 0.22) * 45);
        this.targetHighHz = Math.round(m.targetHighHz + Math.cos(this.elapsed * 0.19) * 55);
      }
      if (m.enableUnstableNodes) {
        this.unstableTimer -= dt;
        if (this.unstableTimer <= 0) {
          this.unstableTimer = m.unstableIntervalSec;
          const healthy = this.nodes.filter((n) => !n.unstable);
          if (healthy.length > 0) {
            const pick = healthy[Math.floor(Math.random() * healthy.length)];
            pick.unstable = true;
            pick.instability = 0.25;
            this.events.emit("amberAlert", pick.id);
          }
        }
        let unstableCount = 0;
        for (const n of this.nodes) {
          n.pulsePhase += dt * 4.5;
          if (n.unstable) {
            unstableCount++;
            n.instability = Math.min(1, n.instability + dt * 0.08);
          }
        }
        if (unstableCount > 0) {
          this.interference = Math.min(100, this.interference + dt * (5.5 * unstableCount));
          if (this.interference >= 98 && !this.recalibrating) {
            this.recalibrating = true;
            this.events.emit("amberAlert", -1);
          }
        } else {
          this.interference = Math.max(0, this.interference - dt * 16);
        }
      }
      if (m.enablePrivacy && !this.recalibrating) {
        this.privacySpawnTimer -= dt;
        if (this.privacySpawnTimer <= 0) {
          this.privacySpawnTimer = m.privacyIntervalSec;
          this.privacyTokens.push({
            id: this.nextTokenId++,
            symbolIndex: Math.floor(Math.random() * 4),
            x: 0.96,
            resolved: false
          });
        }
        const speed = 0.155;
        for (const token of this.privacyTokens) {
          token.x -= speed * dt;
          if (!token.resolved && token.x < 0.02) {
            token.resolved = true;
            this.privacy = Math.max(0, this.privacy - 12);
            this.events.emit("encryptMiss");
          }
        }
        this.privacyTokens = this.privacyTokens.filter((t) => !t.resolved && t.x > -0.05);
      }
      this.recomputeClarity();
      this.claritySum += this.clarity;
      this.claritySamples++;
      this.avgClarity = Math.round(this.claritySum / Math.max(1, this.claritySamples));
      if (this.recalibrating) {
        return;
      }
      if (this.activeSubStage === "prosthetic") {
        this.stepProsthetic(dt);
      } else {
        this.stepTyping(dt);
      }
    }
    stepProsthetic(dt) {
      const m = this.mission;
      const target = m.targets[this.prosthetic.targetIndex];
      if (!target) return;
      const signalFactor = this.clarity >= 50 ? (this.clarity - 35) / 65 : 0.08;
      const speed = 0.42 * Math.max(0.1, signalFactor);
      let dx = this.inputX;
      let dy = this.inputY;
      if (this.pointerTarget) {
        const pdx = this.pointerTarget.nx - this.prosthetic.nx;
        const pdy = this.pointerTarget.ny - this.prosthetic.ny;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist > 0.015) {
          dx = pdx / pdist;
          dy = pdy / pdist;
        }
      }
      const tdx = target.nx - this.prosthetic.nx;
      const tdy = target.ny - this.prosthetic.ny;
      const tdist = Math.hypot(tdx, tdy);
      if (Math.hypot(dx, dy) < 0.05 && this.clarity >= 78 && tdist > 0.01) {
        const assistSpeed = 0.16 * ((this.clarity - 70) / 30);
        this.prosthetic.vx = tdx / tdist * assistSpeed;
        this.prosthetic.vy = tdy / tdist * assistSpeed;
      } else {
        const mag = Math.hypot(dx, dy);
        if (mag > 0.01) {
          this.prosthetic.vx = dx / mag * speed;
          this.prosthetic.vy = dy / mag * speed;
        } else {
          this.prosthetic.vx *= 0.82;
          this.prosthetic.vy *= 0.82;
        }
      }
      this.prosthetic.nx = Math.max(0.12, Math.min(0.88, this.prosthetic.nx + this.prosthetic.vx * dt));
      this.prosthetic.ny = Math.max(0.14, Math.min(0.86, this.prosthetic.ny + this.prosthetic.vy * dt));
      const newDist = Math.hypot(target.nx - this.prosthetic.nx, target.ny - this.prosthetic.ny);
      if (newDist < 0.115 && this.clarity >= 55) {
        this.prosthetic.grasping = true;
        this.prosthetic.graspProgress = Math.min(1, this.prosthetic.graspProgress + dt * 1.15);
        if (this.prosthetic.graspProgress >= 1) {
          this.score += 180 + Math.round(this.clarity);
          this.prosthetic.completedTargets++;
          this.prosthetic.graspProgress = 0;
          this.prosthetic.grasping = false;
          this.pointerTarget = null;
          this.events.emit("targetComplete", target.label);
          if (this.prosthetic.targetIndex + 1 < m.targets.length) {
            this.prosthetic.targetIndex++;
          } else if (m.stageType === "combined" && m.typingPhrases.length > 0) {
            this.activeSubStage = "typing";
            this.events.emit("stateChanged");
          } else {
            this.finishMission();
          }
        }
      } else {
        this.prosthetic.grasping = false;
        this.prosthetic.graspProgress = Math.max(0, this.prosthetic.graspProgress - dt * 0.9);
      }
    }
    stepTyping(dt) {
      const phrase = this.typing.currentPhrase;
      if (!phrase) {
        this.finishMission();
        return;
      }
      while (this.typing.typedCount < phrase.length && phrase[this.typing.typedCount] === " ") {
        this.typing.typedCount++;
      }
      if (this.typing.typedCount >= phrase.length) {
        this.advancePhrase();
        return;
      }
      const nextChar = phrase[this.typing.typedCount];
      this.typing.desiredDir = this.dirForChar(nextChar);
      const dirAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const desiredAngle = dirAngles[this.typing.desiredDir];
      let inputDir = -1;
      if (Math.abs(this.inputY) > 0.4 && Math.abs(this.inputY) >= Math.abs(this.inputX)) {
        inputDir = this.inputY < 0 ? 0 : 2;
      } else if (Math.abs(this.inputX) > 0.4) {
        inputDir = this.inputX > 0 ? 1 : 3;
      }
      if (this.clarity >= 55) {
        const diff = Math.atan2(
          Math.sin(desiredAngle - this.typing.cursorAngle),
          Math.cos(desiredAngle - this.typing.cursorAngle)
        );
        this.typing.cursorAngle += diff * Math.min(1, dt * 7);
        const activeBoost = inputDir === this.typing.desiredDir ? 1.45 : 0;
        const autoCharge = this.clarity >= 76 ? 0.48 * ((this.clarity - 65) / 35) : 0.08;
        this.typing.letterLockProgress = Math.min(
          1,
          this.typing.letterLockProgress + (activeBoost + autoCharge) * dt
        );
        this.checkLetterCompletion();
      } else {
        this.typing.letterLockProgress = Math.max(0, this.typing.letterLockProgress - dt * 0.35);
      }
    }
    checkLetterCompletion() {
      if (this.typing.letterLockProgress < 1) return;
      const phrase = this.typing.currentPhrase;
      const lockedChar = phrase[this.typing.typedCount] ?? "";
      this.typing.typedCount++;
      this.typing.letterLockProgress = 0;
      this.score += 65 + Math.round(this.clarity * 0.5);
      this.events.emit("letterLocked", lockedChar);
      while (this.typing.typedCount < phrase.length && phrase[this.typing.typedCount] === " ") {
        this.typing.typedCount++;
      }
      if (this.typing.typedCount >= phrase.length) {
        this.advancePhrase();
      } else {
        this.typing.desiredDir = this.dirForChar(phrase[this.typing.typedCount]);
      }
    }
    advancePhrase() {
      const m = this.mission;
      this.typing.completedPhrases++;
      if (this.typing.phraseIndex + 1 < m.typingPhrases.length) {
        this.typing.phraseIndex++;
        this.typing.currentPhrase = m.typingPhrases[this.typing.phraseIndex];
        this.typing.typedCount = 0;
        this.typing.letterLockProgress = 0;
        this.typing.desiredDir = this.dirForChar(this.typing.currentPhrase[0] ?? "A");
        this.events.emit("targetComplete", this.typing.currentPhrase);
      } else {
        this.finishMission();
      }
    }
    finishMission() {
      this.screen = "mission_complete";
      this.score += 300;
      this.events.emit("missionComplete", this.missionIndex);
      this.events.emit("stateChanged");
    }
    pushWaveSample(dt) {
      this.wavePhase += dt;
      this.rawWave.copyWithin(0, 1);
      this.cleanWave.copyWithin(0, 1);
      const t = this.wavePhase;
      const burst = Math.sin(t * 9.5) > 0.84 ? Math.sin(t * 78) * 0.72 : 0;
      const secondarySpike = Math.sin(t * 14.3 + 1.4) > 0.9 ? -0.58 : 0;
      const neuralSpike = burst + secondarySpike;
      const driftAmp = this.screen === "playing" && this.mission.enableDrift ? 0.42 * this.mission.driftStrength : 0.08;
      const driftWave = Math.sin(t * 2.1) * driftAmp + Math.cos(t * 1.15) * driftAmp * 0.5;
      const staticNoise = (Math.random() - 0.5) * (0.28 + this.interference / 100 * 0.75);
      const rawVal = Math.max(-1.2, Math.min(1.2, neuralSpike + driftWave + staticNoise));
      const c = this.clarity / 100;
      const residualNoise = (1 - c) * (driftWave * 0.75 + staticNoise * 0.95);
      const cleanVal = Math.max(
        -1.1,
        Math.min(1.1, neuralSpike * (0.35 + c * 0.75) + residualNoise)
      );
      this.rawWave[this.waveLength - 1] = rawVal;
      this.cleanWave[this.waveLength - 1] = cleanVal;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        missionIndex: this.missionIndex,
        missionTitle: this.mission.title,
        clarity: this.clarity,
        privacy: this.privacy,
        interference: Math.round(this.interference),
        recalibrating: this.recalibrating,
        pausedByModal: this.pausedByModal,
        lowCutHz: this.lowCutHz,
        highCutHz: this.highCutHz,
        targetLowHz: this.targetLowHz,
        targetHighHz: this.targetHighHz,
        player: {
          x: Math.round(this.prosthetic.nx * 1e3) / 1e3,
          y: Math.round(this.prosthetic.ny * 1e3) / 1e3,
          grasping: this.prosthetic.grasping
        }
      };
    }
  };

  // src/scenes/DecoderScene.ts
  var DecoderScene = class extends import_phaser.default.Scene {
    sim;
    onFrameCallback;
    bgImage;
    gPanels;
    gWave;
    gNodes;
    gArena;
    arraySprite;
    handSprite;
    targetSprite;
    // Canvas labels
    oscTitleText;
    oscLegendText;
    arrayTitleText;
    arrayStatusText;
    arenaTitleText;
    arenaHintText;
    typingPhraseText;
    typingTargetCharText;
    typingDirTexts = [];
    // Layout rects
    oscRect = { x: 20, y: 76, w: 500, h: 200 };
    arrayRect = { x: 20, y: 290, w: 500, h: 240 };
    arenaRect = { x: 540, y: 76, w: 500, h: 454 };
    resizeHandler;
    pointerDownInArena = false;
    constructor() {
      super({ key: "DecoderScene" });
    }
    bindSim(sim, onFrame) {
      this.sim = sim;
      this.onFrameCallback = onFrame;
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("electrode_array", "assets/sprites/electrode_array.png");
      this.load.image("robotic_hand", "assets/sprites/robotic_hand.png");
      this.load.image("robotic_hand_grasp", "assets/sprites/robotic_hand_grasp.png");
      this.load.image("target_cup", "assets/sprites/target_cup.png");
      this.load.image("target_button", "assets/sprites/target_button.png");
      this.load.image("target_cube", "assets/sprites/target_cube.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setAlpha(0.75);
      this.gPanels = this.add.graphics();
      this.gWave = this.add.graphics();
      this.arraySprite = this.add.image(0, 0, "electrode_array").setOrigin(0.5, 0.5);
      this.gNodes = this.add.graphics();
      this.gArena = this.add.graphics();
      this.targetSprite = this.add.image(0, 0, "target_cup").setOrigin(0.5, 0.5);
      this.handSprite = this.add.image(0, 0, "robotic_hand").setOrigin(0.5, 0.5);
      const monoStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#ffd166"
      };
      const subStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#93a8bf"
      };
      this.oscTitleText = this.add.text(0, 0, "LIVE MOTOR-CORTEX OSCILLOSCOPE", monoStyle);
      this.oscLegendText = this.add.text(0, 0, "GOLD: Raw Spikes   CYAN: Filtered Output", {
        ...monoStyle,
        fontSize: "11px",
        color: "#06d6a0"
      }).setOrigin(1, 0);
      this.arrayTitleText = this.add.text(0, 0, "FLEXIBLE ELECTRODE ARRAY (3\xD73)", monoStyle);
      this.arrayStatusText = this.add.text(0, 0, "All 9 nodes stable", subStyle).setOrigin(1, 0);
      this.arenaTitleText = this.add.text(0, 0, "PROSTHETIC ARM PREVIEW", monoStyle);
      this.arenaHintText = this.add.text(0, 0, "Drag or use WASD / Arrows to reach target", subStyle).setOrigin(0.5, 1);
      this.typingPhraseText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "26px",
        color: "#06d6a0",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.typingTargetCharText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "42px",
        color: "#ffd166",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.typingDirTexts = DIR_LABELS.map(
        (lbl) => this.add.text(0, 0, lbl, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "13px",
          color: "#e8f1f8",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5)
      );
      this.input.on("pointerdown", (pointer) => {
        if (!this.sim || this.sim.screen !== "playing" || this.sim.pausedByModal) return;
        if (this.tryTapElectrodeNode(pointer.x, pointer.y)) {
          return;
        }
        if (this.pointInRect(pointer.x, pointer.y, this.arenaRect)) {
          if (this.sim.activeSubStage === "prosthetic") {
            this.pointerDownInArena = true;
            this.updatePointerTarget(pointer.x, pointer.y);
          } else {
            this.handleTypingTap(pointer.x, pointer.y);
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDownInArena || !pointer.isDown) return;
        if (this.sim.activeSubStage === "prosthetic") {
          this.updatePointerTarget(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDownInArena = false;
      });
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    pointInRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    }
    updatePointerTarget(px, py) {
      const nx = import_phaser.default.Math.Clamp((px - this.arenaRect.x) / Math.max(1, this.arenaRect.w), 0.1, 0.9);
      const ny = import_phaser.default.Math.Clamp((py - this.arenaRect.y) / Math.max(1, this.arenaRect.h), 0.12, 0.88);
      this.sim.pointerTarget = { nx, ny };
    }
    handleTypingTap(px, py) {
      const cx = this.arenaRect.x + this.arenaRect.w * 0.5;
      const cy = this.arenaRect.y + this.arenaRect.h * 0.56;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 42) {
        this.sim.boostTypingDirection(-1);
        return;
      }
      if (Math.abs(dy) >= Math.abs(dx)) {
        this.sim.boostTypingDirection(dy < 0 ? 0 : 2);
      } else {
        this.sim.boostTypingDirection(dx > 0 ? 1 : 3);
      }
    }
    getNodeScreenPos(row, col) {
      const spriteW = this.arraySprite.displayWidth;
      const spriteH = this.arraySprite.displayHeight;
      const stepX = spriteW * 0.178;
      const stepY = spriteH * 0.178;
      const x = this.arraySprite.x + (col - 1) * stepX;
      const y = this.arraySprite.y + (row - 1) * stepY;
      const radius = Math.max(18, spriteW * 0.082);
      return { x, y, radius };
    }
    tryTapElectrodeNode(px, py) {
      for (const node of this.sim.nodes) {
        if (!node.unstable) continue;
        const pos = this.getNodeScreenPos(node.row, node.col);
        if (Math.hypot(px - pos.x, py - pos.y) <= pos.radius * 1.65) {
          return this.sim.stabilizeNode(node.id);
        }
      }
      return false;
    }
    layout(width, height) {
      if (!this.bgImage) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      const compact = height < 520 || width < 860;
      const topSafe = compact ? 52 : 66;
      const bottomSafe = compact ? 116 : 148;
      const sidePad = compact ? 10 : 18;
      const gap = compact ? 10 : 14;
      const availW = Math.max(300, width - sidePad * 2);
      const availH = Math.max(200, height - topSafe - bottomSafe);
      const leftW = Math.floor(availW * 0.5);
      const rightW = availW - leftW - gap;
      const oscH = Math.floor(availH * 0.48);
      const arrayH = availH - oscH - gap;
      this.oscRect = { x: sidePad, y: topSafe, w: leftW, h: oscH };
      this.arrayRect = { x: sidePad, y: topSafe + oscH + gap, w: leftW, h: arrayH };
      this.arenaRect = { x: sidePad + leftW + gap, y: topSafe, w: rightW, h: availH };
      const arraySize = Math.min(this.arrayRect.w * 0.62, this.arrayRect.h - 32);
      this.arraySprite.setPosition(
        this.arrayRect.x + this.arrayRect.w * 0.5,
        this.arrayRect.y + 22 + (this.arrayRect.h - 26) * 0.5
      ).setDisplaySize(Math.max(84, arraySize), Math.max(84, arraySize));
      const handH = import_phaser.default.Math.Clamp(Math.min(this.arenaRect.w, this.arenaRect.h) * 0.34, 72, 138);
      this.handSprite.setDisplaySize(handH * 0.5, handH);
      const targetSize = import_phaser.default.Math.Clamp(Math.min(this.arenaRect.w, this.arenaRect.h) * 0.22, 48, 86);
      this.targetSprite.setDisplaySize(targetSize, targetSize);
      this.oscTitleText.setPosition(this.oscRect.x + 12, this.oscRect.y + 8);
      this.oscLegendText.setPosition(this.oscRect.x + this.oscRect.w - 12, this.oscRect.y + 9);
      this.oscLegendText.setVisible(this.oscRect.w > 360);
      this.arrayTitleText.setPosition(this.arrayRect.x + 12, this.arrayRect.y + 8);
      this.arrayStatusText.setPosition(this.arrayRect.x + this.arrayRect.w - 12, this.arrayRect.y + 8);
      this.arenaTitleText.setPosition(this.arenaRect.x + 12, this.arenaRect.y + 8);
      this.arenaHintText.setPosition(
        this.arenaRect.x + this.arenaRect.w * 0.5,
        this.arenaRect.y + this.arenaRect.h - 10
      );
      this.drawPanelFrames();
    }
    drawPanelFrames() {
      this.gPanels.clear();
      const panels = [this.oscRect, this.arrayRect, this.arenaRect];
      for (const r of panels) {
        this.gPanels.fillStyle(725794, 0.84);
        this.gPanels.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
        this.gPanels.lineStyle(1.5, 448160, 0.32);
        this.gPanels.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);
      }
      const ox = this.oscRect.x + 10;
      const oy = this.oscRect.y + 28;
      const ow = this.oscRect.w - 20;
      const oh = this.oscRect.h - 38;
      this.gPanels.lineStyle(1, 1979728, 0.45);
      for (let i = 0; i <= 8; i++) {
        const gx = ox + ow * i / 8;
        this.gPanels.lineBetween(gx, oy, gx, oy + oh);
      }
      for (let j = 0; j <= 4; j++) {
        const gy = oy + oh * j / 4;
        this.gPanels.lineBetween(ox, gy, ox + ow, gy);
      }
      this.gPanels.lineStyle(1, 448160, 0.35);
      this.gPanels.lineBetween(ox, oy + oh / 2, ox + ow, oy + oh / 2);
    }
    update(_time, delta) {
      if (!this.sim) return;
      this.sim.step(delta / 1e3);
      this.renderOscilloscope();
      this.renderElectrodeNodes();
      this.renderRightArena();
      if (this.onFrameCallback) {
        this.onFrameCallback();
      }
    }
    renderOscilloscope() {
      this.gWave.clear();
      const ox = this.oscRect.x + 10;
      const oy = this.oscRect.y + 28;
      const ow = this.oscRect.w - 20;
      const oh = this.oscRect.h - 38;
      const midY = oy + oh / 2;
      const amp = oh * 0.4;
      const n = this.sim.waveLength;
      this.gWave.lineStyle(2.2, 16765286, 0.78);
      this.gWave.beginPath();
      for (let i = 0; i < n; i++) {
        const x = ox + ow * i / (n - 1);
        const y = midY - this.sim.rawWave[i] * amp;
        if (i === 0) this.gWave.moveTo(x, y);
        else this.gWave.lineTo(x, y);
      }
      this.gWave.strokePath();
      const clarityAlpha = 0.35 + this.sim.clarity / 100 * 0.65;
      this.gWave.lineStyle(3, 448160, clarityAlpha);
      this.gWave.beginPath();
      for (let i = 0; i < n; i++) {
        const x = ox + ow * i / (n - 1);
        const y = midY - this.sim.cleanWave[i] * amp;
        if (i === 0) this.gWave.moveTo(x, y);
        else this.gWave.lineTo(x, y);
      }
      this.gWave.strokePath();
      const lastY = midY - this.sim.cleanWave[n - 1] * amp;
      this.gWave.fillStyle(448160, 0.95);
      this.gWave.fillCircle(ox + ow, lastY, 4);
    }
    renderElectrodeNodes() {
      this.gNodes.clear();
      let unstableCount = 0;
      for (const node of this.sim.nodes) {
        const pos = this.getNodeScreenPos(node.row, node.col);
        if (node.unstable) {
          unstableCount++;
          const pulse = 0.5 + 0.5 * Math.sin(node.pulsePhase);
          this.gNodes.lineStyle(3.5, 16758531, 0.55 + pulse * 0.45);
          this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * (1.05 + pulse * 0.35));
          this.gNodes.fillStyle(16758531, 0.22 + pulse * 0.18);
          this.gNodes.fillCircle(pos.x, pos.y, pos.radius * 0.95);
        } else {
          this.gNodes.lineStyle(1.2, 448160, 0.28);
          this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * 0.72);
        }
      }
      if (this.sim.lastStabilizedNode) {
        const age = this.sim.elapsed - this.sim.lastStabilizedNode.time;
        if (age >= 0 && age < 0.6) {
          const node = this.sim.nodes[this.sim.lastStabilizedNode.id];
          if (node) {
            const pos = this.getNodeScreenPos(node.row, node.col);
            this.gNodes.lineStyle(3, 448160, 1 - age / 0.6);
            this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * (0.9 + age * 2.5));
          }
        }
      }
      if (unstableCount > 0) {
        this.arrayStatusText.setText(`${unstableCount} AMBER ALERT \u2014 TAP PAD`).setColor("#ffb703");
      } else {
        this.arrayStatusText.setText("All 9 flexible pads stable").setColor("#06d6a0");
      }
    }
    renderRightArena() {
      this.gArena.clear();
      const showProsthetic = this.sim.screen === "title" || this.sim.activeSubStage === "prosthetic";
      this.handSprite.setVisible(showProsthetic);
      this.targetSprite.setVisible(showProsthetic);
      this.typingPhraseText.setVisible(!showProsthetic);
      this.typingTargetCharText.setVisible(!showProsthetic);
      for (const t of this.typingDirTexts) t.setVisible(!showProsthetic);
      if (showProsthetic) {
        this.renderProstheticArena();
      } else {
        this.renderTypingArena();
      }
    }
    renderProstheticArena() {
      const r = this.arenaRect;
      this.arenaTitleText.setText("PROSTHETIC ARM PREVIEW (TOP-DOWN)");
      const target = this.sim.mission.targets[this.sim.prosthetic.targetIndex];
      const handX = r.x + this.sim.prosthetic.nx * r.w;
      const handY = r.y + this.sim.prosthetic.ny * r.h;
      if (target) {
        const tx = r.x + target.nx * r.w;
        const ty = r.y + target.ny * r.h;
        if (this.targetSprite.texture.key !== target.spriteKey) {
          this.targetSprite.setTexture(target.spriteKey);
        }
        this.targetSprite.setPosition(tx, ty);
        const pulse = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 4);
        const ringR = this.targetSprite.displayWidth * 0.64;
        this.gArena.lineStyle(2, 16765286, 0.45 + pulse * 0.4);
        this.gArena.strokeCircle(tx, ty, ringR + pulse * 5);
        this.gArena.lineStyle(1.5, 448160, this.sim.clarity >= 55 ? 0.55 : 0.18);
        this.gArena.lineBetween(handX, handY, tx, ty);
        if (this.sim.prosthetic.graspProgress > 0.02) {
          this.gArena.lineStyle(5, 448160, 0.95);
          this.gArena.beginPath();
          this.gArena.arc(
            tx,
            ty,
            ringR + 8,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * this.sim.prosthetic.graspProgress,
            false
          );
          this.gArena.strokePath();
        }
        const angle = Math.atan2(ty - handY, tx - handX) + Math.PI / 2;
        this.handSprite.setRotation(angle * 0.35);
        this.arenaHintText.setText(
          this.sim.clarity < 55 ? "Raise Signal Clarity above 55% using sliders!" : `Target: ${target.label} \u2014 Drag here or press WASD / Arrows`
        );
      } else {
        this.targetSprite.setVisible(false);
      }
      const desiredTex = this.sim.prosthetic.grasping ? "robotic_hand_grasp" : "robotic_hand";
      if (this.handSprite.texture.key !== desiredTex) {
        const w = this.handSprite.displayWidth;
        const h = this.handSprite.displayHeight;
        this.handSprite.setTexture(desiredTex).setDisplaySize(w, h);
      }
      this.handSprite.setPosition(handX, handY);
    }
    renderTypingArena() {
      const r = this.arenaRect;
      this.arenaTitleText.setText("THOUGHT-TYPING SPEECH DECODER");
      const phrase = this.sim.typing.currentPhrase;
      const typed = phrase.slice(0, this.sim.typing.typedCount);
      const remaining = phrase.slice(this.sim.typing.typedCount);
      const displayStr = `${typed}${remaining.length > 0 ? "_" : ""}${remaining.slice(1).replace(/[^ ]/g, "\xB7")}`;
      const boxW = r.w - 32;
      const boxX = r.x + 16;
      const boxY = r.y + 34;
      this.gArena.fillStyle(397340, 0.95);
      this.gArena.fillRoundedRect(boxX, boxY, boxW, 56, 10);
      this.gArena.lineStyle(1.5, 448160, 0.55);
      this.gArena.strokeRoundedRect(boxX, boxY, boxW, 56, 10);
      this.typingPhraseText.setPosition(r.x + r.w * 0.5, boxY + 28).setText(displayStr);
      const cx = r.x + r.w * 0.5;
      const cy = r.y + 105 + (r.h - 135) * 0.5;
      const ringR = Math.min(r.w * 0.3, (r.h - 140) * 0.38);
      this.gArena.lineStyle(2, 1979728, 0.8);
      this.gArena.strokeCircle(cx, cy, ringR);
      const offsets = [
        { dx: 0, dy: -ringR },
        { dx: ringR, dy: 0 },
        { dx: 0, dy: ringR },
        { dx: -ringR, dy: 0 }
      ];
      for (let i = 0; i < 4; i++) {
        const px = cx + offsets[i].dx;
        const py = cy + offsets[i].dy;
        const isDesired = i === this.sim.typing.desiredDir;
        this.gArena.fillStyle(isDesired ? 448160 : 1188408, isDesired ? 0.32 : 0.85);
        this.gArena.fillCircle(px, py, isDesired ? 30 : 24);
        this.gArena.lineStyle(isDesired ? 2.5 : 1.2, isDesired ? 16765286 : 3889272, 0.95);
        this.gArena.strokeCircle(px, py, isDesired ? 30 : 24);
        this.typingDirTexts[i].setPosition(px, py).setColor(isDesired ? "#ffd166" : "#93a8bf");
      }
      const nextChar = phrase[this.sim.typing.typedCount] ?? "\u2713";
      this.gArena.fillStyle(660774, 0.95);
      this.gArena.fillCircle(cx, cy, 38);
      this.gArena.lineStyle(2, 16765286, 0.45);
      this.gArena.strokeCircle(cx, cy, 38);
      if (this.sim.typing.letterLockProgress > 0.02) {
        this.gArena.lineStyle(5, 448160, 0.95);
        this.gArena.beginPath();
        this.gArena.arc(
          cx,
          cy,
          42,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * this.sim.typing.letterLockProgress,
          false
        );
        this.gArena.strokePath();
      }
      this.typingTargetCharText.setPosition(cx, cy).setText(nextChar);
      const dirWord = DIR_LABELS[this.sim.typing.desiredDir];
      this.arenaHintText.setText(
        this.sim.clarity < 55 ? "Raise Signal Clarity above 55% to decode letters!" : `Tap ${dirWord} (or press ${dirWord} / Space) to type "${nextChar}"`
      );
    }
  };

  // src/data/education.ts
  var CONCEPT_CARDS = {
    signal_filter: {
      id: "signal_filter",
      tag: "TUTORIAL 1 \u2022 SIGNAL-TO-NOISE FILTERING",
      title: "Listening to Motor-Cortex Spikes",
      body: 'Your brain sends tiny electrical "spikes" when you think about moving your hand. On the oscilloscope, these golden spikes are mixed with background static. Slide the LOW-CUT and HIGH-CUT controls into the glowing green target bands to isolate the clean cyan motor signal!',
      realWorld: "<strong>Real-World Engineering:</strong> Neuro-engineers use bandpass filters to keep real neuron spikes (around 200\u2013600 Hz) while blocking low-frequency rumble and high-frequency electronic static.",
      glossarySummary: "Bandpass filtering removes unwanted low and high frequencies so only clean neuron spikes remain."
    },
    directional_reach: {
      id: "directional_reach",
      tag: "TUTORIAL 2 \u2022 PROSTHETIC CONTROL",
      title: "Mapping Thought to Robotic Motion",
      body: "Once Signal Clarity is above 65%, the decoder reads the patient's directional intent! Guide the Robotic Hand onto the glowing target object using WASD / Arrow Keys, or by clicking & dragging inside the Prosthetic Arena. Hold steady over the object to grasp it!",
      realWorld: "<strong>Real-World Engineering:</strong> Tiny groups of motor-cortex neurons fire fastest for specific directions\u2014left, right, up, or down\u2014allowing a robotic arm to move smoothly just by imagining the reach.",
      glossarySummary: "Directional firing patterns translate neuron activity into smooth 2D/3D movement for a robotic arm."
    },
    muscle_drift: {
      id: "muscle_drift",
      tag: "NEW HAZARD \u2022 MUSCLE DRIFT ARTIFACTS",
      title: "Filtering Out Muscle Drift",
      body: "Notice the slow, wavy wobble pushing the golden waveform up and down? That is a Muscle Drift Artifact\u2014an involuntary twitch or neck movement near the sensor. Raise the LOW-CUT slider to trim out slow waves and restore a crisp, flat baseline!",
      realWorld: "<strong>Real-World Engineering:</strong> Even blinking or shifting posture creates large low-frequency electrical waves that can drown out tiny brain spikes unless filtered out cleanly.",
      glossarySummary: "Muscle drift artifacts are slow electrical waves from involuntary movement that a Low-Cut filter removes."
    },
    biocompatibility: {
      id: "biocompatibility",
      tag: "NEW CHALLENGE \u2022 BIOCOMPATIBILITY",
      title: "Stabilizing Flexible Electrode Nodes",
      body: "Watch the 3\xD73 Flexible Electrode Array below the oscilloscope! If a node glows with an AMBER WARNING RING, tissue contact has drifted. Click or tap the glowing amber pad right away to re-seat it. If interference spikes too high, a Recalibration Pause will protect the decoder until you click Recalibrate!",
      realWorld: "<strong>Real-World Engineering:</strong> Rigid metal wires can irritate soft brain tissue. Modern arrays use ultra-thin flexible polymers, yet engineers still monitor each micro-electrode for impedance drift.",
      glossarySummary: "Biocompatibility means keeping soft, flexible electrodes safe and stable in living tissue over time."
    },
    neural_privacy: {
      id: "neural_privacy",
      tag: "NEW SYSTEM \u2022 NEURAL PRIVACY",
      title: "Locking On-Device Encryption",
      body: "Brain signals are the most personal data on Earth! In the bottom-right Privacy Stream, encryption tokens scroll toward the cyan Lock Zone. Tap the matching symbol button (or press keys 1, 2, 3, or 4) when a token enters the cyan box to keep neural data encrypted strictly on-device.",
      realWorld: "<strong>Real-World Engineering:</strong> Ethical brain-computer interfaces process and encrypt raw neural spikes locally on the patient's own wearable processor so private thoughts are never sent unprotected to the cloud.",
      glossarySummary: "On-device encryption scrambles neural data locally so private brain signals stay strictly under the patient's control."
    },
    thought_typing: {
      id: "thought_typing",
      tag: "STAGE 2 \u2022 RESTORING SPEECH",
      title: "Thought-Typing by Motor Cortex",
      body: "Now help the patient type words by thought! Keep Signal Clarity high and Privacy locked. Watch which direction (UP, RIGHT, DOWN, LEFT) glows in the Thought-Typing ring\u2014tap that direction (or press WASD / Arrow Keys / click the highlighted letter) to lock in each letter!",
      realWorld: "<strong>Real-World Engineering:</strong> Patients with paralysis who cannot speak can imagine handwriting or moving a cursor to select letters, typing full sentences to talk with family and doctors again.",
      glossarySummary: "Thought-typing decodes imagined hand or cursor movements into letters and sentences to restore communication."
    }
  };
  var CONCEPT_ORDER = [
    "signal_filter",
    "directional_reach",
    "muscle_drift",
    "biocompatibility",
    "neural_privacy",
    "thought_typing"
  ];

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    audio;
    // Containers
    hudLayer = document.getElementById("hud-layer");
    overlayTitle = document.getElementById("overlay-title");
    overlayConcept = document.getElementById("overlay-concept");
    overlaySummary = document.getElementById("overlay-summary");
    overlayGlossary = document.getElementById("overlay-glossary");
    alertBanner = document.getElementById("alert-banner");
    // Top telemetry
    missionTag = document.getElementById("hud-mission-tag");
    missionTitle = document.getElementById("hud-mission-title");
    objectiveEl = document.getElementById("hud-objective");
    clarityFill = document.getElementById("meter-clarity-fill");
    clarityVal = document.getElementById("meter-clarity-val");
    privacyBox = document.getElementById("meter-privacy-box");
    privacyFill = document.getElementById("meter-privacy-fill");
    privacyVal = document.getElementById("meter-privacy-val");
    scoreEl = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    btnRecalibrate = document.getElementById("btn-recalibrate");
    // Filter sliders
    sliderLow = document.getElementById("slider-low");
    sliderHigh = document.getElementById("slider-high");
    valLow = document.getElementById("val-low");
    valHigh = document.getElementById("val-high");
    targetLowMarker = document.getElementById("target-low-marker");
    targetHighMarker = document.getElementById("target-high-marker");
    // Privacy UI
    privacyActiveUi = document.getElementById("privacy-active-ui");
    privacyStandbyUi = document.getElementById("privacy-standby-ui");
    privacyTokensLayer = document.getElementById("privacy-tokens");
    // Concept modal
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptRealworld = document.getElementById("concept-realworld");
    btnConceptContinue = document.getElementById("btn-concept-continue");
    // Summary modal
    summaryEyebrow = document.getElementById("summary-eyebrow");
    summaryTitle = document.getElementById("summary-title");
    summaryDesc = document.getElementById("summary-desc");
    statClarity = document.getElementById("stat-clarity");
    statPrivacy = document.getElementById("stat-privacy");
    statScore = document.getElementById("stat-score");
    btnSummaryNext = document.getElementById("btn-summary-next");
    // Glossary
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    btnStartGame = document.getElementById("btn-start-game");
    glossaryOpen = false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.populateGlossary();
      this.bindEvents();
      this.syncStaticUi();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const id of CONCEPT_ORDER) {
        const card = CONCEPT_CARDS[id];
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `<h4>${card.title}</h4><p>${card.glossarySummary}</p>`;
        this.glossaryList.appendChild(item);
      }
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSpikeChime();
        this.sim.startMission(0);
        this.syncStaticUi();
      });
      this.sliderLow.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.sliderLow.value);
        this.sim.setLowCut(val);
        this.audio.playSliderTick(val);
      });
      this.sliderHigh.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.sliderHigh.value);
        this.sim.setHighCut(val);
        this.audio.playSliderTick(val);
      });
      this.btnRecalibrate.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.recalibrateAll();
      });
      document.querySelectorAll(".key-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.keyIdx ?? "0");
          this.sim.tryPrivacyKey(idx);
        });
      });
      this.btnConceptContinue.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSpikeChime();
        this.sim.dismissConcept();
        this.syncStaticUi();
      });
      this.btnSummaryNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSpikeChime();
        if (this.sim.missionIndex + 1 < MISSIONS.length) {
          this.sim.startMission(this.sim.missionIndex + 1);
        } else {
          this.sim.score = 0;
          this.sim.startMission(0);
        }
        this.syncStaticUi();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "SFX Off" : "SFX On";
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.glossaryOpen = true;
        this.sim.manualPause = true;
        this.overlayGlossary.classList.remove("hud-hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.glossaryOpen = false;
        this.sim.manualPause = false;
        this.overlayGlossary.classList.add("hud-hidden");
      });
      this.sim.events.on("concept", (id) => {
        this.showConcept(id);
      });
      this.sim.events.on("amberAlert", () => {
        this.audio.playAmberAlert();
      });
      this.sim.events.on("recalibrateDone", () => {
        this.audio.playRecalibrate();
      });
      this.sim.events.on("encryptLock", () => {
        this.audio.playEncryptLock();
      });
      this.sim.events.on("encryptMiss", () => {
        this.audio.playEncryptMiss();
      });
      this.sim.events.on("targetComplete", () => {
        this.audio.playTargetSuccess();
      });
      this.sim.events.on("letterLocked", () => {
        this.audio.playLetterLock();
      });
      this.sim.events.on("missionComplete", () => {
        this.audio.playMissionFanfare();
        this.showSummary();
      });
      this.sim.events.on("stateChanged", () => {
        this.syncStaticUi();
      });
    }
    showConcept(id) {
      const card = CONCEPT_CARDS[id];
      this.conceptTag.textContent = card.tag;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealworld.innerHTML = card.realWorld;
      this.overlayConcept.classList.remove("hud-hidden");
    }
    showSummary() {
      const m = this.sim.mission;
      const isFinal = this.sim.missionIndex >= MISSIONS.length - 1;
      this.summaryEyebrow.textContent = isFinal ? "CLINICAL TRIAL COMPLETE" : "MISSION COMPLETE";
      this.summaryTitle.innerHTML = isFinal ? "Neuro-Engineer <span>Certified!</span>" : `${m.title} <span>Complete!</span>`;
      this.summaryDesc.textContent = m.completionText;
      this.statClarity.textContent = `${this.sim.avgClarity}%`;
      this.statPrivacy.textContent = `${Math.round(this.sim.privacy)}%`;
      this.statScore.textContent = `${this.sim.score}`;
      this.btnSummaryNext.textContent = isFinal ? "Replay Clinical Trial" : "Next Mission";
      this.overlaySummary.classList.remove("hud-hidden");
    }
    syncStaticUi() {
      const screen = this.sim.screen;
      const m = this.sim.mission;
      this.overlayTitle.classList.toggle("hud-hidden", screen !== "title");
      this.hudLayer.classList.toggle("hud-hidden", screen === "title");
      this.overlaySummary.classList.toggle("hud-hidden", screen !== "mission_complete");
      if (!this.sim.activeConcept) {
        this.overlayConcept.classList.add("hud-hidden");
      }
      this.missionTag.textContent = m.tag;
      this.missionTitle.textContent = m.title;
      if (m.stageType === "combined") {
        this.objectiveEl.textContent = this.sim.activeSubStage === "prosthetic" ? "Phase 1: Guide Robotic Hand to Cup & Button" : 'Phase 2: Thought-Type "I CAN MOVE" with Privacy Locked';
      } else {
        this.objectiveEl.textContent = m.objectiveText;
      }
      this.privacyBox.classList.toggle("hud-hidden", !m.enablePrivacy);
      this.privacyActiveUi.classList.toggle("hud-hidden", !m.enablePrivacy);
      this.privacyStandbyUi.classList.toggle("hud-hidden", m.enablePrivacy);
      this.btnMute.textContent = this.audio.isMuted() ? "SFX Off" : "SFX On";
    }
    updateFrame() {
      if (this.sim.screen === "title") return;
      if (document.activeElement !== this.sliderLow) {
        this.sliderLow.value = String(this.sim.lowCutHz);
      }
      if (document.activeElement !== this.sliderHigh) {
        this.sliderHigh.value = String(this.sim.highCutHz);
      }
      this.valLow.textContent = `${this.sim.lowCutHz} Hz`;
      this.valHigh.textContent = `${this.sim.highCutHz} Hz`;
      const lowPct = this.sim.targetLowHz / 500 * 100;
      const highPct = (this.sim.targetHighHz - 300) / 700 * 100;
      this.targetLowMarker.style.left = `${lowPct}%`;
      this.targetHighMarker.style.left = `${highPct}%`;
      const c = this.sim.clarity;
      this.clarityVal.textContent = `${c}%`;
      this.clarityFill.style.width = `${c}%`;
      this.clarityFill.style.backgroundColor = c >= 72 ? "#06d6a0" : c >= 45 ? "#ffd166" : "#ef476f";
      const p = Math.round(this.sim.privacy);
      this.privacyVal.textContent = `${p}%`;
      this.privacyFill.style.width = `${p}%`;
      this.privacyFill.style.backgroundColor = p >= 65 ? "#06d6a0" : p >= 35 ? "#ffb703" : "#ef476f";
      this.scoreEl.textContent = String(this.sim.score);
      const hasUnstable = this.sim.nodes.some((n) => n.unstable);
      const showAlert = this.sim.recalibrating || hasUnstable && this.sim.interference > 45;
      this.alertBanner.classList.toggle("hud-hidden", !showAlert);
      const alertText = document.getElementById("alert-text");
      if (alertText && showAlert) {
        alertText.textContent = this.sim.recalibrating ? "RECALIBRATION PAUSE! Tap amber electrode node(s) or press Recalibrate." : "ELECTRODE DRIFT DETECTED! Tap the glowing amber node to stabilize.";
      }
      if (this.sim.mission.enablePrivacy) {
        let html = "";
        for (const token of this.sim.privacyTokens) {
          const leftPct = (token.x * 100).toFixed(1);
          const inZone = token.x >= 0.04 && token.x <= 0.3;
          html += `<div class="privacy-token${inZone ? " in-zone" : ""}" style="left:${leftPct}%">${PRIVACY_SYMBOLS[token.symbolIndex]}</div>`;
        }
        this.privacyTokensLayer.innerHTML = html;
      }
      if (this.glossaryOpen) {
        this.overlayGlossary.classList.remove("hud-hidden");
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new LabAudio();
    const sim = new NeuralDecoderSim();
    const hud = new HudController(sim, audio);
    const scene = new DecoderScene();
    const keys = /* @__PURE__ */ new Set();
    const updateInputAxes = () => {
      let x = 0;
      let y = 0;
      if (keys.has("ArrowLeft") || keys.has("KeyA")) x -= 1;
      if (keys.has("ArrowRight") || keys.has("KeyD")) x += 1;
      if (keys.has("ArrowUp") || keys.has("KeyW")) y -= 1;
      if (keys.has("ArrowDown") || keys.has("KeyS")) y += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) x = pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) y = pad.axes[1];
      }
      sim.inputX = x;
      sim.inputY = y;
      if (x !== 0 || y !== 0) {
        sim.pointerTarget = null;
      }
    };
    window.addEventListener("keydown", (e) => {
      audio.unlockAndStartBgm();
      keys.add(e.code);
      if (e.key === "1") sim.tryPrivacyKey(0);
      else if (e.key === "2") sim.tryPrivacyKey(1);
      else if (e.key === "3") sim.tryPrivacyKey(2);
      else if (e.key === "4") sim.tryPrivacyKey(3);
      else if (e.code === "KeyR" && sim.recalibrating) sim.recalibrateAll();
      else if (e.code === "Space" && sim.activeSubStage === "typing" && !sim.pausedByModal) {
        e.preventDefault();
        sim.boostTypingDirection(-1);
      } else if (e.code === "Enter" && sim.pausedByModal) {
        sim.dismissConcept();
      }
    });
    window.addEventListener("keyup", (e) => {
      keys.delete(e.code);
    });
    scene.bindSim(sim, () => {
      updateInputAxes();
      hud.updateFrame();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#0a0f18",
      width: window.innerWidth,
      height: window.innerHeight,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.updateFrame();
      },
      pause() {
        sim.manualPause = true;
      },
      resume() {
        sim.manualPause = false;
      },
      startMission(index) {
        sim.startMission(index);
        hud.syncStaticUi();
        hud.updateFrame();
      },
      dismissConcept() {
        sim.dismissConcept();
        hud.syncStaticUi();
        hud.updateFrame();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVNlZ3dlYS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVjb2RlclNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvbWlzc2lvbnMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRGVjb2RlclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGVjb2RlclNjZW5lJztcbmltcG9ydCB7IE5ldXJhbERlY29kZXJTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGN1cmF0ZWQgT0ZMIGZvbnRzIHRvIGxvYWQgYmVmb3JlIGRyYXdpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGZvbnQgbG9hZGluZyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgY29uc3Qgc2ltID0gbmV3IE5ldXJhbERlY29kZXJTaW0oKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBhdWRpbyk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IERlY29kZXJTY2VuZSgpO1xuXG4gIC8vIEtleWJvYXJkICYgR2FtZXBhZCBpbnB1dCBwb2xsaW5nXG4gIGNvbnN0IGtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgdXBkYXRlSW5wdXRBeGVzID0gKCk6IHZvaWQgPT4ge1xuICAgIGxldCB4ID0gMDtcbiAgICBsZXQgeSA9IDA7XG4gICAgaWYgKGtleXMuaGFzKCdBcnJvd0xlZnQnKSB8fCBrZXlzLmhhcygnS2V5QScpKSB4IC09IDE7XG4gICAgaWYgKGtleXMuaGFzKCdBcnJvd1JpZ2h0JykgfHwga2V5cy5oYXMoJ0tleUQnKSkgeCArPSAxO1xuICAgIGlmIChrZXlzLmhhcygnQXJyb3dVcCcpIHx8IGtleXMuaGFzKCdLZXlXJykpIHkgLT0gMTtcbiAgICBpZiAoa2V5cy5oYXMoJ0Fycm93RG93bicpIHx8IGtleXMuaGFzKCdLZXlTJykpIHkgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgJiYgcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjI1KSB4ID0gcGFkLmF4ZXNbMF07XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjI1KSB5ID0gcGFkLmF4ZXNbMV07XG4gICAgfVxuXG4gICAgc2ltLmlucHV0WCA9IHg7XG4gICAgc2ltLmlucHV0WSA9IHk7XG4gICAgaWYgKHggIT09IDAgfHwgeSAhPT0gMCkge1xuICAgICAgc2ltLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgIH1cbiAgfTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBrZXlzLmFkZChlLmNvZGUpO1xuXG4gICAgLy8gUHJpdmFjeSBlbmNyeXB0aW9uIHF1aWNrIGtleXMgMS00XG4gICAgaWYgKGUua2V5ID09PSAnMScpIHNpbS50cnlQcml2YWN5S2V5KDApO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHNpbS50cnlQcml2YWN5S2V5KDEpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHNpbS50cnlQcml2YWN5S2V5KDIpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHNpbS50cnlQcml2YWN5S2V5KDMpO1xuICAgIGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInICYmIHNpbS5yZWNhbGlicmF0aW5nKSBzaW0ucmVjYWxpYnJhdGVBbGwoKTtcbiAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScgJiYgc2ltLmFjdGl2ZVN1YlN0YWdlID09PSAndHlwaW5nJyAmJiAhc2ltLnBhdXNlZEJ5TW9kYWwpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5ib29zdFR5cGluZ0RpcmVjdGlvbigtMSk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFbnRlcicgJiYgc2ltLnBhdXNlZEJ5TW9kYWwpIHtcbiAgICAgIHNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICBrZXlzLmRlbGV0ZShlLmNvZGUpO1xuICB9KTtcblxuICBzY2VuZS5iaW5kU2ltKHNpbSwgKCkgPT4ge1xuICAgIHVwZGF0ZUlucHV0QXhlcygpO1xuICAgIGh1ZC51cGRhdGVGcmFtZSgpO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYTBmMTgnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgZGVidWcvcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnVwZGF0ZUZyYW1lKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5tYW51YWxQYXVzZSA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ubWFudWFsUGF1c2UgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbihpbmRleDogbnVtYmVyKSB7XG4gICAgICBzaW0uc3RhcnRNaXNzaW9uKGluZGV4KTtcbiAgICAgIGh1ZC5zeW5jU3RhdGljVWkoKTtcbiAgICAgIGh1ZC51cGRhdGVGcmFtZSgpO1xuICAgIH0sXG4gICAgZGlzbWlzc0NvbmNlcHQoKSB7XG4gICAgICBzaW0uZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIGh1ZC5zeW5jU3RhdGljVWkoKTtcbiAgICAgIGh1ZC51cGRhdGVGcmFtZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICduZXVyYWxfc3Bpa2VfZGVjb2Rlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICAgIHZvaWQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3ludGhUb25lKFxuICAgIGZyZXFTdGFydDogbnVtYmVyLFxuICAgIGZyZXFFbmQ6IG51bWJlcixcbiAgICBkdXJhdGlvblNlYzogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIGdhaW5QZWFrOiBudW1iZXIsXG4gICAgZGVsYXlTZWMgPSAwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXlTZWM7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxU3RhcnQsIG5vdyk7XG4gICAgaWYgKGZyZXFFbmQgIT09IGZyZXFTdGFydCkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBmcmVxRW5kKSwgbm93ICsgZHVyYXRpb25TZWMpO1xuICAgIH1cblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvblNlYyk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvblNlYyArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZXJUaWNrKGh6OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0VGlja1RpbWUgPCA0OCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRpY2tUaW1lID0gbm93O1xuICAgIGNvbnN0IHBpdGNoID0gMjgwICsgTWF0aC5taW4oNzAwLCBoeiAqIDAuNik7XG4gICAgdGhpcy5zeW50aFRvbmUocGl0Y2gsIHBpdGNoICogMS4wNCwgMC4wNDUsICd0cmlhbmdsZScsIDAuMTIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGlrZUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDY2MCwgODgwLCAwLjE0LCAnc2luZScsIDAuMTgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlBbWJlckFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDUyMCwgNDQwLCAwLjE2LCAnc2F3dG9vdGgnLCAwLjE0KTtcbiAgICB0aGlzLnN5bnRoVG9uZSg1MjAsIDQ0MCwgMC4xNiwgJ3Nhd3Rvb3RoJywgMC4xMiwgMC4xOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlY2FsaWJyYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDI2MCwgNzgwLCAwLjI4LCAnc2luZScsIDAuMjIpO1xuICAgIHRoaXMuc3ludGhUb25lKDUyMCwgMTA0MCwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4xNCwgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVuY3J5cHRMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDc0MCwgMTExMCwgMC4xMSwgJ3RyaWFuZ2xlJywgMC4yMik7XG4gICAgdGhpcy5zeW50aFRvbmUoMTExMCwgMTQ4MCwgMC4xMiwgJ3NpbmUnLCAwLjE2LCAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RW5jcnlwdE1pc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoMjEwLCAxNDAsIDAuMTgsICdzYXd0b290aCcsIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlUYXJnZXRTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDUyMy4yNSwgNTIzLjI1LCAwLjE2LCAndHJpYW5nbGUnLCAwLjIyLCAwKTtcbiAgICB0aGlzLnN5bnRoVG9uZSg2NTkuMjUsIDY1OS4yNSwgMC4xOCwgJ3RyaWFuZ2xlJywgMC4yMiwgMC4wOSk7XG4gICAgdGhpcy5zeW50aFRvbmUoNzgzLjk5LCAxMDQ2LjUsIDAuMjgsICdzaW5lJywgMC4yNCwgMC4xOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxldHRlckxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aFRvbmUoNTg3LjMzLCA4ODAsIDAuMTIsICdzaW5lJywgMC4yKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWlzc2lvbkZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIHRoaXMuc3ludGhUb25lKG4sIG4gKiAxLjAwNSwgMC4zLCAndHJpYW5nbGUnLCAwLjIyLCBpZHggKiAwLjEpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERJUl9MQUJFTFMsIE5ldXJhbERlY29kZXJTaW0gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcblxuaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEZWNvZGVyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IE5ldXJhbERlY29kZXJTaW07XG4gIHByaXZhdGUgb25GcmFtZUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ1BhbmVscyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnV2F2ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnTm9kZXMhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ0FyZW5hITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYXJyYXlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGFuZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YXJnZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gQ2FudmFzIGxhYmVsc1xuICBwcml2YXRlIG9zY1RpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG9zY0xlZ2VuZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhcnJheVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFycmF5U3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFyZW5hVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYXJlbmFIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR5cGluZ1BocmFzZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eXBpbmdUYXJnZXRDaGFyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR5cGluZ0RpclRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gTGF5b3V0IHJlY3RzXG4gIHByaXZhdGUgb3NjUmVjdDogUmVjdCA9IHsgeDogMjAsIHk6IDc2LCB3OiA1MDAsIGg6IDIwMCB9O1xuICBwcml2YXRlIGFycmF5UmVjdDogUmVjdCA9IHsgeDogMjAsIHk6IDI5MCwgdzogNTAwLCBoOiAyNDAgfTtcbiAgcHJpdmF0ZSBhcmVuYVJlY3Q6IFJlY3QgPSB7IHg6IDU0MCwgeTogNzYsIHc6IDUwMCwgaDogNDU0IH07XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHBvaW50ZXJEb3duSW5BcmVuYSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGVjb2RlclNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltKHNpbTogTmV1cmFsRGVjb2RlclNpbSwgb25GcmFtZT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uRnJhbWVDYWxsYmFjayA9IG9uRnJhbWU7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZWxlY3Ryb2RlX2FycmF5JywgJ2Fzc2V0cy9zcHJpdGVzL2VsZWN0cm9kZV9hcnJheS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvYm90aWNfaGFuZCcsICdhc3NldHMvc3ByaXRlcy9yb2JvdGljX2hhbmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2JvdGljX2hhbmRfZ3Jhc3AnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ib3RpY19oYW5kX2dyYXNwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFyZ2V0X2N1cCcsICdhc3NldHMvc3ByaXRlcy90YXJnZXRfY3VwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFyZ2V0X2J1dHRvbicsICdhc3NldHMvc3ByaXRlcy90YXJnZXRfYnV0dG9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFyZ2V0X2N1YmUnLCAnYXNzZXRzL3Nwcml0ZXMvdGFyZ2V0X2N1YmUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMuZ1BhbmVscyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5nV2F2ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBFbGVjdHJvZGUgYXJyYXkgcmFzdGVyIHNwcml0ZVxuICAgIHRoaXMuYXJyYXlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZWxlY3Ryb2RlX2FycmF5Jykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmdOb2RlcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBSaWdodCBhcmVuYSBncmFwaGljcyArIHRhcmdldCArIHJvYm90aWMgaGFuZFxuICAgIHRoaXMuZ0FyZW5hID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRhcmdldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0YXJnZXRfY3VwJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmhhbmRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncm9ib3RpY19oYW5kJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IG1vbm9TdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgfTtcbiAgICBjb25zdCBzdWJTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGNvbG9yOiAnIzkzYThiZicsXG4gICAgfTtcblxuICAgIHRoaXMub3NjVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTElWRSBNT1RPUi1DT1JURVggT1NDSUxMT1NDT1BFJywgbW9ub1N0eWxlKTtcbiAgICB0aGlzLm9zY0xlZ2VuZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdHT0xEOiBSYXcgU3Bpa2VzICAgQ1lBTjogRmlsdGVyZWQgT3V0cHV0Jywge1xuICAgICAgLi4ubW9ub1N0eWxlLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzA2ZDZhMCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy5hcnJheVRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZMRVhJQkxFIEVMRUNUUk9ERSBBUlJBWSAoM1x1MDBENzMpJywgbW9ub1N0eWxlKTtcbiAgICB0aGlzLmFycmF5U3RhdHVzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FsbCA5IG5vZGVzIHN0YWJsZScsIHN1YlN0eWxlKS5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICB0aGlzLmFyZW5hVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUFJPU1RIRVRJQyBBUk0gUFJFVklFVycsIG1vbm9TdHlsZSk7XG4gICAgdGhpcy5hcmVuYUhpbnRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRHJhZyBvciB1c2UgV0FTRCAvIEFycm93cyB0byByZWFjaCB0YXJnZXQnLCBzdWJTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLnR5cGluZ1BocmFzZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgY29sb3I6ICcjMDZkNmEwJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnR5cGluZ1RhcmdldENoYXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50eXBpbmdEaXJUZXh0cyA9IERJUl9MQUJFTFMubWFwKChsYmwpID0+XG4gICAgICB0aGlzLmFkZC50ZXh0KDAsIDAsIGxibCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjFmOCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBwb2ludGVyIGlucHV0IGZvciBlbGVjdHJvZGUgbm9kZXMsIHByb3N0aGV0aWMgc3RlZXJpbmcsIGFuZCB0eXBpbmcgY2xpY2tzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkQnlNb2RhbCkgcmV0dXJuO1xuXG4gICAgICAvLyAxKSBDaGVjayBlbGVjdHJvZGUgbm9kZSB0YXBcbiAgICAgIGlmICh0aGlzLnRyeVRhcEVsZWN0cm9kZU5vZGUocG9pbnRlci54LCBwb2ludGVyLnkpKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMikgQ2hlY2sgcmlnaHQgYXJlbmEgaW50ZXJhY3Rpb25cbiAgICAgIGlmICh0aGlzLnBvaW50SW5SZWN0KHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLmFyZW5hUmVjdCkpIHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLmFjdGl2ZVN1YlN0YWdlID09PSAncHJvc3RoZXRpYycpIHtcbiAgICAgICAgICB0aGlzLnBvaW50ZXJEb3duSW5BcmVuYSA9IHRydWU7XG4gICAgICAgICAgdGhpcy51cGRhdGVQb2ludGVyVGFyZ2V0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBUaG91Z2h0LXR5cGluZyBzZWN0b3IgY2xpY2sgb3IgY2VudGVyIHRhcFxuICAgICAgICAgIHRoaXMuaGFuZGxlVHlwaW5nVGFwKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5wb2ludGVyRG93bkluQXJlbmEgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zaW0uYWN0aXZlU3ViU3RhZ2UgPT09ICdwcm9zdGhldGljJykge1xuICAgICAgICB0aGlzLnVwZGF0ZVBvaW50ZXJUYXJnZXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93bkluQXJlbmEgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIExheW91dCAmIHJlc2l6ZSBsaXN0ZW5lciB3aXRoIHByb3BlciBzaHV0ZG93biBjbGVhbnVwXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9pbnRJblJlY3QocHg6IG51bWJlciwgcHk6IG51bWJlciwgcjogUmVjdCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBweCA+PSByLnggJiYgcHggPD0gci54ICsgci53ICYmIHB5ID49IHIueSAmJiBweSA8PSByLnkgKyByLmg7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJUYXJnZXQocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG54ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHB4IC0gdGhpcy5hcmVuYVJlY3QueCkgLyBNYXRoLm1heCgxLCB0aGlzLmFyZW5hUmVjdC53KSwgMC4xLCAwLjkpO1xuICAgIGNvbnN0IG55ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHB5IC0gdGhpcy5hcmVuYVJlY3QueSkgLyBNYXRoLm1heCgxLCB0aGlzLmFyZW5hUmVjdC5oKSwgMC4xMiwgMC44OCk7XG4gICAgdGhpcy5zaW0ucG9pbnRlclRhcmdldCA9IHsgbngsIG55IH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVR5cGluZ1RhcChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLmFyZW5hUmVjdC54ICsgdGhpcy5hcmVuYVJlY3QudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuYXJlbmFSZWN0LnkgKyB0aGlzLmFyZW5hUmVjdC5oICogMC41NjtcbiAgICBjb25zdCBkeCA9IHB4IC0gY3g7XG4gICAgY29uc3QgZHkgPSBweSAtIGN5O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPCA0Mikge1xuICAgICAgLy8gVGFwcGluZyBjZW50ZXIgbGV0dGVyIGJvb3N0cyBjdXJyZW50IGRlc2lyZWQgZGlyZWN0aW9uXG4gICAgICB0aGlzLnNpbS5ib29zdFR5cGluZ0RpcmVjdGlvbigtMSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyhkeSkgPj0gTWF0aC5hYnMoZHgpKSB7XG4gICAgICB0aGlzLnNpbS5ib29zdFR5cGluZ0RpcmVjdGlvbihkeSA8IDAgPyAwIDogMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2ltLmJvb3N0VHlwaW5nRGlyZWN0aW9uKGR4ID4gMCA/IDEgOiAzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE5vZGVTY3JlZW5Qb3Mocm93OiBudW1iZXIsIGNvbDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfSB7XG4gICAgY29uc3Qgc3ByaXRlVyA9IHRoaXMuYXJyYXlTcHJpdGUuZGlzcGxheVdpZHRoO1xuICAgIGNvbnN0IHNwcml0ZUggPSB0aGlzLmFycmF5U3ByaXRlLmRpc3BsYXlIZWlnaHQ7XG4gICAgLy8gTWF0Y2hlcyB0aGUgM3gzIGdvbGQgY29udGFjdCBwYWRzIG9uIGFzc2V0cy9zcHJpdGVzL2VsZWN0cm9kZV9hcnJheS5wbmdcbiAgICBjb25zdCBzdGVwWCA9IHNwcml0ZVcgKiAwLjE3ODtcbiAgICBjb25zdCBzdGVwWSA9IHNwcml0ZUggKiAwLjE3ODtcbiAgICBjb25zdCB4ID0gdGhpcy5hcnJheVNwcml0ZS54ICsgKGNvbCAtIDEpICogc3RlcFg7XG4gICAgY29uc3QgeSA9IHRoaXMuYXJyYXlTcHJpdGUueSArIChyb3cgLSAxKSAqIHN0ZXBZO1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDE4LCBzcHJpdGVXICogMC4wODIpO1xuICAgIHJldHVybiB7IHgsIHksIHJhZGl1cyB9O1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlUYXBFbGVjdHJvZGVOb2RlKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zaW0ubm9kZXMpIHtcbiAgICAgIGlmICghbm9kZS51bnN0YWJsZSkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldE5vZGVTY3JlZW5Qb3Mobm9kZS5yb3csIG5vZGUuY29sKTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHB4IC0gcG9zLngsIHB5IC0gcG9zLnkpIDw9IHBvcy5yYWRpdXMgKiAxLjY1KSB7XG4gICAgICAgIHJldHVybiB0aGlzLnNpbS5zdGFiaWxpemVOb2RlKG5vZGUuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNTIwIHx8IHdpZHRoIDwgODYwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNTIgOiA2NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gY29tcGFjdCA/IDExNiA6IDE0ODtcbiAgICBjb25zdCBzaWRlUGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDEwIDogMTQ7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzMDAsIHdpZHRoIC0gc2lkZVBhZCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIwMCwgaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgbGVmdFcgPSBNYXRoLmZsb29yKGF2YWlsVyAqIDAuNTApO1xuICAgIGNvbnN0IHJpZ2h0VyA9IGF2YWlsVyAtIGxlZnRXIC0gZ2FwO1xuXG4gICAgY29uc3Qgb3NjSCA9IE1hdGguZmxvb3IoYXZhaWxIICogMC40OCk7XG4gICAgY29uc3QgYXJyYXlIID0gYXZhaWxIIC0gb3NjSCAtIGdhcDtcblxuICAgIHRoaXMub3NjUmVjdCA9IHsgeDogc2lkZVBhZCwgeTogdG9wU2FmZSwgdzogbGVmdFcsIGg6IG9zY0ggfTtcbiAgICB0aGlzLmFycmF5UmVjdCA9IHsgeDogc2lkZVBhZCwgeTogdG9wU2FmZSArIG9zY0ggKyBnYXAsIHc6IGxlZnRXLCBoOiBhcnJheUggfTtcbiAgICB0aGlzLmFyZW5hUmVjdCA9IHsgeDogc2lkZVBhZCArIGxlZnRXICsgZ2FwLCB5OiB0b3BTYWZlLCB3OiByaWdodFcsIGg6IGF2YWlsSCB9O1xuXG4gICAgLy8gUG9zaXRpb24gRWxlY3Ryb2RlIEFycmF5IHNwcml0ZSBuZWF0bHkgaW5zaWRlIGFycmF5UmVjdFxuICAgIGNvbnN0IGFycmF5U2l6ZSA9IE1hdGgubWluKHRoaXMuYXJyYXlSZWN0LncgKiAwLjYyLCB0aGlzLmFycmF5UmVjdC5oIC0gMzIpO1xuICAgIHRoaXMuYXJyYXlTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy5hcnJheVJlY3QueCArIHRoaXMuYXJyYXlSZWN0LncgKiAwLjUsXG4gICAgICAgIHRoaXMuYXJyYXlSZWN0LnkgKyAyMiArICh0aGlzLmFycmF5UmVjdC5oIC0gMjYpICogMC41XG4gICAgICApXG4gICAgICAuc2V0RGlzcGxheVNpemUoTWF0aC5tYXgoODQsIGFycmF5U2l6ZSksIE1hdGgubWF4KDg0LCBhcnJheVNpemUpKTtcblxuICAgIC8vIFNjYWxlIHByb3N0aGV0aWMgaGFuZCAmIHRhcmdldHMgcHJvcG9ydGlvbmFsbHkgdG8gYXJlbmFcbiAgICBjb25zdCBoYW5kSCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMuYXJlbmFSZWN0LncsIHRoaXMuYXJlbmFSZWN0LmgpICogMC4zNCwgNzIsIDEzOCk7XG4gICAgdGhpcy5oYW5kU3ByaXRlLnNldERpc3BsYXlTaXplKGhhbmRIICogMC41LCBoYW5kSCk7XG5cbiAgICBjb25zdCB0YXJnZXRTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odGhpcy5hcmVuYVJlY3QudywgdGhpcy5hcmVuYVJlY3QuaCkgKiAwLjIyLCA0OCwgODYpO1xuICAgIHRoaXMudGFyZ2V0U3ByaXRlLnNldERpc3BsYXlTaXplKHRhcmdldFNpemUsIHRhcmdldFNpemUpO1xuXG4gICAgLy8gUG9zaXRpb24gcGFuZWwgaGVhZGVyc1xuICAgIHRoaXMub3NjVGl0bGVUZXh0LnNldFBvc2l0aW9uKHRoaXMub3NjUmVjdC54ICsgMTIsIHRoaXMub3NjUmVjdC55ICsgOCk7XG4gICAgdGhpcy5vc2NMZWdlbmRUZXh0LnNldFBvc2l0aW9uKHRoaXMub3NjUmVjdC54ICsgdGhpcy5vc2NSZWN0LncgLSAxMiwgdGhpcy5vc2NSZWN0LnkgKyA5KTtcbiAgICB0aGlzLm9zY0xlZ2VuZFRleHQuc2V0VmlzaWJsZSh0aGlzLm9zY1JlY3QudyA+IDM2MCk7XG5cbiAgICB0aGlzLmFycmF5VGl0bGVUZXh0LnNldFBvc2l0aW9uKHRoaXMuYXJyYXlSZWN0LnggKyAxMiwgdGhpcy5hcnJheVJlY3QueSArIDgpO1xuICAgIHRoaXMuYXJyYXlTdGF0dXNUZXh0LnNldFBvc2l0aW9uKHRoaXMuYXJyYXlSZWN0LnggKyB0aGlzLmFycmF5UmVjdC53IC0gMTIsIHRoaXMuYXJyYXlSZWN0LnkgKyA4KTtcblxuICAgIHRoaXMuYXJlbmFUaXRsZVRleHQuc2V0UG9zaXRpb24odGhpcy5hcmVuYVJlY3QueCArIDEyLCB0aGlzLmFyZW5hUmVjdC55ICsgOCk7XG4gICAgdGhpcy5hcmVuYUhpbnRUZXh0LnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5hcmVuYVJlY3QueCArIHRoaXMuYXJlbmFSZWN0LncgKiAwLjUsXG4gICAgICB0aGlzLmFyZW5hUmVjdC55ICsgdGhpcy5hcmVuYVJlY3QuaCAtIDEwXG4gICAgKTtcblxuICAgIHRoaXMuZHJhd1BhbmVsRnJhbWVzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYW5lbEZyYW1lcygpOiB2b2lkIHtcbiAgICB0aGlzLmdQYW5lbHMuY2xlYXIoKTtcbiAgICBjb25zdCBwYW5lbHMgPSBbdGhpcy5vc2NSZWN0LCB0aGlzLmFycmF5UmVjdCwgdGhpcy5hcmVuYVJlY3RdO1xuICAgIGZvciAoY29uc3QgciBvZiBwYW5lbHMpIHtcbiAgICAgIHRoaXMuZ1BhbmVscy5maWxsU3R5bGUoMHgwYjEzMjIsIDAuODQpO1xuICAgICAgdGhpcy5nUGFuZWxzLmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDEyKTtcbiAgICAgIHRoaXMuZ1BhbmVscy5saW5lU3R5bGUoMS41LCAweDA2ZDZhMCwgMC4zMik7XG4gICAgICB0aGlzLmdQYW5lbHMuc3Ryb2tlUm91bmRlZFJlY3Qoci54LCByLnksIHIudywgci5oLCAxMik7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIG9zY2lsbG9zY29wZSBncmlkbGluZXMgaW5zaWRlIG9zY1JlY3RcbiAgICBjb25zdCBveCA9IHRoaXMub3NjUmVjdC54ICsgMTA7XG4gICAgY29uc3Qgb3kgPSB0aGlzLm9zY1JlY3QueSArIDI4O1xuICAgIGNvbnN0IG93ID0gdGhpcy5vc2NSZWN0LncgLSAyMDtcbiAgICBjb25zdCBvaCA9IHRoaXMub3NjUmVjdC5oIC0gMzg7XG4gICAgdGhpcy5nUGFuZWxzLmxpbmVTdHlsZSgxLCAweDFlMzU1MCwgMC40NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gODsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IG94ICsgKG93ICogaSkgLyA4O1xuICAgICAgdGhpcy5nUGFuZWxzLmxpbmVCZXR3ZWVuKGd4LCBveSwgZ3gsIG95ICsgb2gpO1xuICAgIH1cbiAgICBmb3IgKGxldCBqID0gMDsgaiA8PSA0OyBqKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gb3kgKyAob2ggKiBqKSAvIDQ7XG4gICAgICB0aGlzLmdQYW5lbHMubGluZUJldHdlZW4ob3gsIGd5LCBveCArIG93LCBneSk7XG4gICAgfVxuICAgIC8vIENlbnRlciBiYXNlbGluZVxuICAgIHRoaXMuZ1BhbmVscy5saW5lU3R5bGUoMSwgMHgwNmQ2YTAsIDAuMzUpO1xuICAgIHRoaXMuZ1BhbmVscy5saW5lQmV0d2VlbihveCwgb3kgKyBvaCAvIDIsIG94ICsgb3csIG95ICsgb2ggLyAyKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICB0aGlzLnNpbS5zdGVwKGRlbHRhIC8gMTAwMCk7XG5cbiAgICB0aGlzLnJlbmRlck9zY2lsbG9zY29wZSgpO1xuICAgIHRoaXMucmVuZGVyRWxlY3Ryb2RlTm9kZXMoKTtcbiAgICB0aGlzLnJlbmRlclJpZ2h0QXJlbmEoKTtcblxuICAgIGlmICh0aGlzLm9uRnJhbWVDYWxsYmFjaykge1xuICAgICAgdGhpcy5vbkZyYW1lQ2FsbGJhY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck9zY2lsbG9zY29wZSgpOiB2b2lkIHtcbiAgICB0aGlzLmdXYXZlLmNsZWFyKCk7XG4gICAgY29uc3Qgb3ggPSB0aGlzLm9zY1JlY3QueCArIDEwO1xuICAgIGNvbnN0IG95ID0gdGhpcy5vc2NSZWN0LnkgKyAyODtcbiAgICBjb25zdCBvdyA9IHRoaXMub3NjUmVjdC53IC0gMjA7XG4gICAgY29uc3Qgb2ggPSB0aGlzLm9zY1JlY3QuaCAtIDM4O1xuICAgIGNvbnN0IG1pZFkgPSBveSArIG9oIC8gMjtcbiAgICBjb25zdCBhbXAgPSBvaCAqIDAuNDtcbiAgICBjb25zdCBuID0gdGhpcy5zaW0ud2F2ZUxlbmd0aDtcblxuICAgIC8vIFJhdyBnb2xkZW4gbmV1cmFsIHNwaWtlIHRyYWluICgjZmZkMTY2KVxuICAgIHRoaXMuZ1dhdmUubGluZVN0eWxlKDIuMiwgMHhmZmQxNjYsIDAuNzgpO1xuICAgIHRoaXMuZ1dhdmUuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBveCArIChvdyAqIGkpIC8gKG4gLSAxKTtcbiAgICAgIGNvbnN0IHkgPSBtaWRZIC0gdGhpcy5zaW0ucmF3V2F2ZVtpXSAqIGFtcDtcbiAgICAgIGlmIChpID09PSAwKSB0aGlzLmdXYXZlLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgdGhpcy5nV2F2ZS5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIHRoaXMuZ1dhdmUuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQ2xlYW4gY3lhbi1lbWVyYWxkIGRlY29kZWQgd2F2ZWZvcm0gKCMwNmQ2YTApXG4gICAgY29uc3QgY2xhcml0eUFscGhhID0gMC4zNSArICh0aGlzLnNpbS5jbGFyaXR5IC8gMTAwKSAqIDAuNjU7XG4gICAgdGhpcy5nV2F2ZS5saW5lU3R5bGUoMywgMHgwNmQ2YTAsIGNsYXJpdHlBbHBoYSk7XG4gICAgdGhpcy5nV2F2ZS5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgeCA9IG94ICsgKG93ICogaSkgLyAobiAtIDEpO1xuICAgICAgY29uc3QgeSA9IG1pZFkgLSB0aGlzLnNpbS5jbGVhbldhdmVbaV0gKiBhbXA7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5nV2F2ZS5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIHRoaXMuZ1dhdmUubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICB0aGlzLmdXYXZlLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEdsb3dpbmcgdHJhY2UgaGVhZCBkb3RcbiAgICBjb25zdCBsYXN0WSA9IG1pZFkgLSB0aGlzLnNpbS5jbGVhbldhdmVbbiAtIDFdICogYW1wO1xuICAgIHRoaXMuZ1dhdmUuZmlsbFN0eWxlKDB4MDZkNmEwLCAwLjk1KTtcbiAgICB0aGlzLmdXYXZlLmZpbGxDaXJjbGUob3ggKyBvdywgbGFzdFksIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbGVjdHJvZGVOb2RlcygpOiB2b2lkIHtcbiAgICB0aGlzLmdOb2Rlcy5jbGVhcigpO1xuICAgIGxldCB1bnN0YWJsZUNvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNpbS5ub2Rlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXROb2RlU2NyZWVuUG9zKG5vZGUucm93LCBub2RlLmNvbCk7XG4gICAgICBpZiAobm9kZS51bnN0YWJsZSkge1xuICAgICAgICB1bnN0YWJsZUNvdW50Kys7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4obm9kZS5wdWxzZVBoYXNlKTtcbiAgICAgICAgLy8gT3V0ZXIgZ2xvd2luZyBhbWJlciB3YXJuaW5nIGhhbG8gKCNmZmI3MDMpXG4gICAgICAgIHRoaXMuZ05vZGVzLmxpbmVTdHlsZSgzLjUsIDB4ZmZiNzAzLCAwLjU1ICsgcHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy5nTm9kZXMuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcG9zLnJhZGl1cyAqICgxLjA1ICsgcHVsc2UgKiAwLjM1KSk7XG4gICAgICAgIHRoaXMuZ05vZGVzLmZpbGxTdHlsZSgweGZmYjcwMywgMC4yMiArIHB1bHNlICogMC4xOCk7XG4gICAgICAgIHRoaXMuZ05vZGVzLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCBwb3MucmFkaXVzICogMC45NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTdWJ0bGUgaGVhbHRoeSBjeWFuIGNvbmZpcm1hdGlvbiByaW5nXG4gICAgICAgIHRoaXMuZ05vZGVzLmxpbmVTdHlsZSgxLjIsIDB4MDZkNmEwLCAwLjI4KTtcbiAgICAgICAgdGhpcy5nTm9kZXMuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcG9zLnJhZGl1cyAqIDAuNzIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0YWJpbGl6YXRpb24gcmlwcGxlIGVmZmVjdFxuICAgIGlmICh0aGlzLnNpbS5sYXN0U3RhYmlsaXplZE5vZGUpIHtcbiAgICAgIGNvbnN0IGFnZSA9IHRoaXMuc2ltLmVsYXBzZWQgLSB0aGlzLnNpbS5sYXN0U3RhYmlsaXplZE5vZGUudGltZTtcbiAgICAgIGlmIChhZ2UgPj0gMCAmJiBhZ2UgPCAwLjYpIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuc2ltLm5vZGVzW3RoaXMuc2ltLmxhc3RTdGFiaWxpemVkTm9kZS5pZF07XG4gICAgICAgIGlmIChub2RlKSB7XG4gICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXROb2RlU2NyZWVuUG9zKG5vZGUucm93LCBub2RlLmNvbCk7XG4gICAgICAgICAgdGhpcy5nTm9kZXMubGluZVN0eWxlKDMsIDB4MDZkNmEwLCAxIC0gYWdlIC8gMC42KTtcbiAgICAgICAgICB0aGlzLmdOb2Rlcy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCBwb3MucmFkaXVzICogKDAuOSArIGFnZSAqIDIuNSkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHVuc3RhYmxlQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmFycmF5U3RhdHVzVGV4dC5zZXRUZXh0KGAke3Vuc3RhYmxlQ291bnR9IEFNQkVSIEFMRVJUIFx1MjAxNCBUQVAgUEFEYCkuc2V0Q29sb3IoJyNmZmI3MDMnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hcnJheVN0YXR1c1RleHQuc2V0VGV4dCgnQWxsIDkgZmxleGlibGUgcGFkcyBzdGFibGUnKS5zZXRDb2xvcignIzA2ZDZhMCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmlnaHRBcmVuYSgpOiB2b2lkIHtcbiAgICB0aGlzLmdBcmVuYS5jbGVhcigpO1xuICAgIGNvbnN0IHNob3dQcm9zdGhldGljID1cbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNpbS5hY3RpdmVTdWJTdGFnZSA9PT0gJ3Byb3N0aGV0aWMnO1xuXG4gICAgdGhpcy5oYW5kU3ByaXRlLnNldFZpc2libGUoc2hvd1Byb3N0aGV0aWMpO1xuICAgIHRoaXMudGFyZ2V0U3ByaXRlLnNldFZpc2libGUoc2hvd1Byb3N0aGV0aWMpO1xuICAgIHRoaXMudHlwaW5nUGhyYXNlVGV4dC5zZXRWaXNpYmxlKCFzaG93UHJvc3RoZXRpYyk7XG4gICAgdGhpcy50eXBpbmdUYXJnZXRDaGFyVGV4dC5zZXRWaXNpYmxlKCFzaG93UHJvc3RoZXRpYyk7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudHlwaW5nRGlyVGV4dHMpIHQuc2V0VmlzaWJsZSghc2hvd1Byb3N0aGV0aWMpO1xuXG4gICAgaWYgKHNob3dQcm9zdGhldGljKSB7XG4gICAgICB0aGlzLnJlbmRlclByb3N0aGV0aWNBcmVuYSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclR5cGluZ0FyZW5hKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQcm9zdGhldGljQXJlbmEoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuYXJlbmFSZWN0O1xuICAgIHRoaXMuYXJlbmFUaXRsZVRleHQuc2V0VGV4dCgnUFJPU1RIRVRJQyBBUk0gUFJFVklFVyAoVE9QLURPV04pJyk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnNpbS5taXNzaW9uLnRhcmdldHNbdGhpcy5zaW0ucHJvc3RoZXRpYy50YXJnZXRJbmRleF07XG4gICAgY29uc3QgaGFuZFggPSByLnggKyB0aGlzLnNpbS5wcm9zdGhldGljLm54ICogci53O1xuICAgIGNvbnN0IGhhbmRZID0gci55ICsgdGhpcy5zaW0ucHJvc3RoZXRpYy5ueSAqIHIuaDtcblxuICAgIGlmICh0YXJnZXQpIHtcbiAgICAgIGNvbnN0IHR4ID0gci54ICsgdGFyZ2V0Lm54ICogci53O1xuICAgICAgY29uc3QgdHkgPSByLnkgKyB0YXJnZXQubnkgKiByLmg7XG5cbiAgICAgIGlmICh0aGlzLnRhcmdldFNwcml0ZS50ZXh0dXJlLmtleSAhPT0gdGFyZ2V0LnNwcml0ZUtleSkge1xuICAgICAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXRUZXh0dXJlKHRhcmdldC5zcHJpdGVLZXkpO1xuICAgICAgfVxuICAgICAgdGhpcy50YXJnZXRTcHJpdGUuc2V0UG9zaXRpb24odHgsIHR5KTtcblxuICAgICAgLy8gUHVsc2luZyB0YXJnZXQgcmluZ1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkICogNCk7XG4gICAgICBjb25zdCByaW5nUiA9IHRoaXMudGFyZ2V0U3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNjQ7XG4gICAgICB0aGlzLmdBcmVuYS5saW5lU3R5bGUoMiwgMHhmZmQxNjYsIDAuNDUgKyBwdWxzZSAqIDAuNCk7XG4gICAgICB0aGlzLmdBcmVuYS5zdHJva2VDaXJjbGUodHgsIHR5LCByaW5nUiArIHB1bHNlICogNSk7XG5cbiAgICAgIC8vIERhc2hlZCBkaXJlY3Rpb25hbCB2ZWN0b3IgZnJvbSBoYW5kIHRvIHRhcmdldFxuICAgICAgdGhpcy5nQXJlbmEubGluZVN0eWxlKDEuNSwgMHgwNmQ2YTAsIHRoaXMuc2ltLmNsYXJpdHkgPj0gNTUgPyAwLjU1IDogMC4xOCk7XG4gICAgICB0aGlzLmdBcmVuYS5saW5lQmV0d2VlbihoYW5kWCwgaGFuZFksIHR4LCB0eSk7XG5cbiAgICAgIC8vIEdyYXNwIHByb2dyZXNzIGFyY1xuICAgICAgaWYgKHRoaXMuc2ltLnByb3N0aGV0aWMuZ3Jhc3BQcm9ncmVzcyA+IDAuMDIpIHtcbiAgICAgICAgdGhpcy5nQXJlbmEubGluZVN0eWxlKDUsIDB4MDZkNmEwLCAwLjk1KTtcbiAgICAgICAgdGhpcy5nQXJlbmEuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZ0FyZW5hLmFyYyhcbiAgICAgICAgICB0eCxcbiAgICAgICAgICB0eSxcbiAgICAgICAgICByaW5nUiArIDgsXG4gICAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogdGhpcy5zaW0ucHJvc3RoZXRpYy5ncmFzcFByb2dyZXNzLFxuICAgICAgICAgIGZhbHNlXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZ0FyZW5hLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gUm90YXRlIGhhbmQgc21vb3RobHkgdG93YXJkIHRhcmdldFxuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHR5IC0gaGFuZFksIHR4IC0gaGFuZFgpICsgTWF0aC5QSSAvIDI7XG4gICAgICB0aGlzLmhhbmRTcHJpdGUuc2V0Um90YXRpb24oYW5nbGUgKiAwLjM1KTtcblxuICAgICAgdGhpcy5hcmVuYUhpbnRUZXh0LnNldFRleHQoXG4gICAgICAgIHRoaXMuc2ltLmNsYXJpdHkgPCA1NVxuICAgICAgICAgID8gJ1JhaXNlIFNpZ25hbCBDbGFyaXR5IGFib3ZlIDU1JSB1c2luZyBzbGlkZXJzISdcbiAgICAgICAgICA6IGBUYXJnZXQ6ICR7dGFyZ2V0LmxhYmVsfSBcdTIwMTQgRHJhZyBoZXJlIG9yIHByZXNzIFdBU0QgLyBBcnJvd3NgXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBTd2FwIG9wZW4gdnMgZ3Jhc3BpbmcgaGFuZCB0ZXh0dXJlIGNsZWFubHkgcHJlc2VydmluZyBkaXNwbGF5IHNpemVcbiAgICBjb25zdCBkZXNpcmVkVGV4ID0gdGhpcy5zaW0ucHJvc3RoZXRpYy5ncmFzcGluZyA/ICdyb2JvdGljX2hhbmRfZ3Jhc3AnIDogJ3JvYm90aWNfaGFuZCc7XG4gICAgaWYgKHRoaXMuaGFuZFNwcml0ZS50ZXh0dXJlLmtleSAhPT0gZGVzaXJlZFRleCkge1xuICAgICAgY29uc3QgdyA9IHRoaXMuaGFuZFNwcml0ZS5kaXNwbGF5V2lkdGg7XG4gICAgICBjb25zdCBoID0gdGhpcy5oYW5kU3ByaXRlLmRpc3BsYXlIZWlnaHQ7XG4gICAgICB0aGlzLmhhbmRTcHJpdGUuc2V0VGV4dHVyZShkZXNpcmVkVGV4KS5zZXREaXNwbGF5U2l6ZSh3LCBoKTtcbiAgICB9XG4gICAgdGhpcy5oYW5kU3ByaXRlLnNldFBvc2l0aW9uKGhhbmRYLCBoYW5kWSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR5cGluZ0FyZW5hKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmFyZW5hUmVjdDtcbiAgICB0aGlzLmFyZW5hVGl0bGVUZXh0LnNldFRleHQoJ1RIT1VHSFQtVFlQSU5HIFNQRUVDSCBERUNPREVSJyk7XG5cbiAgICBjb25zdCBwaHJhc2UgPSB0aGlzLnNpbS50eXBpbmcuY3VycmVudFBocmFzZTtcbiAgICBjb25zdCB0eXBlZCA9IHBocmFzZS5zbGljZSgwLCB0aGlzLnNpbS50eXBpbmcudHlwZWRDb3VudCk7XG4gICAgY29uc3QgcmVtYWluaW5nID0gcGhyYXNlLnNsaWNlKHRoaXMuc2ltLnR5cGluZy50eXBlZENvdW50KTtcbiAgICBjb25zdCBkaXNwbGF5U3RyID0gYCR7dHlwZWR9JHtyZW1haW5pbmcubGVuZ3RoID4gMCA/ICdfJyA6ICcnfSR7cmVtYWluaW5nLnNsaWNlKDEpLnJlcGxhY2UoL1teIF0vZywgJ1x1MDBCNycpfWA7XG5cbiAgICAvLyBTcGVlY2ggb3V0cHV0IHJlYWRvdXQgYm94IGF0IHRvcCBvZiByaWdodCBhcmVuYVxuICAgIGNvbnN0IGJveFcgPSByLncgLSAzMjtcbiAgICBjb25zdCBib3hYID0gci54ICsgMTY7XG4gICAgY29uc3QgYm94WSA9IHIueSArIDM0O1xuICAgIHRoaXMuZ0FyZW5hLmZpbGxTdHlsZSgweDA2MTAxYywgMC45NSk7XG4gICAgdGhpcy5nQXJlbmEuZmlsbFJvdW5kZWRSZWN0KGJveFgsIGJveFksIGJveFcsIDU2LCAxMCk7XG4gICAgdGhpcy5nQXJlbmEubGluZVN0eWxlKDEuNSwgMHgwNmQ2YTAsIDAuNTUpO1xuICAgIHRoaXMuZ0FyZW5hLnN0cm9rZVJvdW5kZWRSZWN0KGJveFgsIGJveFksIGJveFcsIDU2LCAxMCk7XG5cbiAgICB0aGlzLnR5cGluZ1BocmFzZVRleHQuc2V0UG9zaXRpb24oci54ICsgci53ICogMC41LCBib3hZICsgMjgpLnNldFRleHQoZGlzcGxheVN0cik7XG5cbiAgICAvLyBOZXVyYWwgZGlyZWN0aW9uYWwgcmluZ1xuICAgIGNvbnN0IGN4ID0gci54ICsgci53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gci55ICsgMTA1ICsgKHIuaCAtIDEzNSkgKiAwLjU7XG4gICAgY29uc3QgcmluZ1IgPSBNYXRoLm1pbihyLncgKiAwLjMsIChyLmggLSAxNDApICogMC4zOCk7XG5cbiAgICB0aGlzLmdBcmVuYS5saW5lU3R5bGUoMiwgMHgxZTM1NTAsIDAuOCk7XG4gICAgdGhpcy5nQXJlbmEuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmluZ1IpO1xuXG4gICAgLy8gNCBkaXJlY3Rpb25hbCBzZWN0b3IgcGFkcyAoMD1VUCwgMT1SSUdIVCwgMj1ET1dOLCAzPUxFRlQpXG4gICAgY29uc3Qgb2Zmc2V0cyA9IFtcbiAgICAgIHsgZHg6IDAsIGR5OiAtcmluZ1IgfSxcbiAgICAgIHsgZHg6IHJpbmdSLCBkeTogMCB9LFxuICAgICAgeyBkeDogMCwgZHk6IHJpbmdSIH0sXG4gICAgICB7IGR4OiAtcmluZ1IsIGR5OiAwIH0sXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcHggPSBjeCArIG9mZnNldHNbaV0uZHg7XG4gICAgICBjb25zdCBweSA9IGN5ICsgb2Zmc2V0c1tpXS5keTtcbiAgICAgIGNvbnN0IGlzRGVzaXJlZCA9IGkgPT09IHRoaXMuc2ltLnR5cGluZy5kZXNpcmVkRGlyO1xuICAgICAgdGhpcy5nQXJlbmEuZmlsbFN0eWxlKGlzRGVzaXJlZCA/IDB4MDZkNmEwIDogMHgxMjIyMzgsIGlzRGVzaXJlZCA/IDAuMzIgOiAwLjg1KTtcbiAgICAgIHRoaXMuZ0FyZW5hLmZpbGxDaXJjbGUocHgsIHB5LCBpc0Rlc2lyZWQgPyAzMCA6IDI0KTtcbiAgICAgIHRoaXMuZ0FyZW5hLmxpbmVTdHlsZShpc0Rlc2lyZWQgPyAyLjUgOiAxLjIsIGlzRGVzaXJlZCA/IDB4ZmZkMTY2IDogMHgzYjU4NzgsIDAuOTUpO1xuICAgICAgdGhpcy5nQXJlbmEuc3Ryb2tlQ2lyY2xlKHB4LCBweSwgaXNEZXNpcmVkID8gMzAgOiAyNCk7XG5cbiAgICAgIHRoaXMudHlwaW5nRGlyVGV4dHNbaV1cbiAgICAgICAgLnNldFBvc2l0aW9uKHB4LCBweSlcbiAgICAgICAgLnNldENvbG9yKGlzRGVzaXJlZCA/ICcjZmZkMTY2JyA6ICcjOTNhOGJmJyk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIGxldHRlciAmIGxvY2sgcHJvZ3Jlc3MgcmluZ1xuICAgIGNvbnN0IG5leHRDaGFyID0gcGhyYXNlW3RoaXMuc2ltLnR5cGluZy50eXBlZENvdW50XSA/PyAnXHUyNzEzJztcbiAgICB0aGlzLmdBcmVuYS5maWxsU3R5bGUoMHgwYTE1MjYsIDAuOTUpO1xuICAgIHRoaXMuZ0FyZW5hLmZpbGxDaXJjbGUoY3gsIGN5LCAzOCk7XG4gICAgdGhpcy5nQXJlbmEubGluZVN0eWxlKDIsIDB4ZmZkMTY2LCAwLjQ1KTtcbiAgICB0aGlzLmdBcmVuYS5zdHJva2VDaXJjbGUoY3gsIGN5LCAzOCk7XG5cbiAgICBpZiAodGhpcy5zaW0udHlwaW5nLmxldHRlckxvY2tQcm9ncmVzcyA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZ0FyZW5hLmxpbmVTdHlsZSg1LCAweDA2ZDZhMCwgMC45NSk7XG4gICAgICB0aGlzLmdBcmVuYS5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ0FyZW5hLmFyYyhcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICA0MixcbiAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHRoaXMuc2ltLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MsXG4gICAgICAgIGZhbHNlXG4gICAgICApO1xuICAgICAgdGhpcy5nQXJlbmEuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIHRoaXMudHlwaW5nVGFyZ2V0Q2hhclRleHQuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRUZXh0KG5leHRDaGFyKTtcblxuICAgIGNvbnN0IGRpcldvcmQgPSBESVJfTEFCRUxTW3RoaXMuc2ltLnR5cGluZy5kZXNpcmVkRGlyXTtcbiAgICB0aGlzLmFyZW5hSGludFRleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuc2ltLmNsYXJpdHkgPCA1NVxuICAgICAgICA/ICdSYWlzZSBTaWduYWwgQ2xhcml0eSBhYm92ZSA1NSUgdG8gZGVjb2RlIGxldHRlcnMhJ1xuICAgICAgICA6IGBUYXAgJHtkaXJXb3JkfSAob3IgcHJlc3MgJHtkaXJXb3JkfSAvIFNwYWNlKSB0byB0eXBlIFwiJHtuZXh0Q2hhcn1cImBcbiAgICApO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIHRhZzogJ01JU1NJT04gMSAvIDQgXHUyMDIyIFRVVE9SSUFMJyxcbiAgICB0aXRsZTogJ0NhbGlicmF0aW9uICYgRmlyc3QgUmVhY2gnLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdUdW5lIHNsaWRlcnMgdG8gZ3JlZW4gYmFuZHMsIHRoZW4gcmVhY2ggdGhlIEN1cCAmIEJ1dHRvbicsXG4gICAgc3RhZ2VUeXBlOiAncHJvc3RoZXRpYycsXG4gICAgdGFyZ2V0TG93SHo6IDE4MCxcbiAgICB0YXJnZXRIaWdoSHo6IDU2MCxcbiAgICBiYW5kVG9sZXJhbmNlSHo6IDY1LFxuICAgIGVuYWJsZURyaWZ0OiBmYWxzZSxcbiAgICBkcmlmdFN0cmVuZ3RoOiAwLFxuICAgIGVuYWJsZVVuc3RhYmxlTm9kZXM6IGZhbHNlLFxuICAgIHVuc3RhYmxlSW50ZXJ2YWxTZWM6IDk5LFxuICAgIGVuYWJsZVByaXZhY3k6IGZhbHNlLFxuICAgIHByaXZhY3lJbnRlcnZhbFNlYzogOTksXG4gICAgZHluYW1pY0JhbmRTaGlmdDogZmFsc2UsXG4gICAgdGFyZ2V0czogW1xuICAgICAgeyBpZDogJ2N1cDEnLCBsYWJlbDogJ1dhdGVyIEN1cCcsIHNwcml0ZUtleTogJ3RhcmdldF9jdXAnLCBueDogMC43Miwgbnk6IDAuMzQgfSxcbiAgICAgIHsgaWQ6ICdidG4xJywgbGFiZWw6ICdMYWIgQnV0dG9uJywgc3ByaXRlS2V5OiAndGFyZ2V0X2J1dHRvbicsIG54OiAwLjMyLCBueTogMC42NiB9LFxuICAgIF0sXG4gICAgdHlwaW5nUGhyYXNlczogW10sXG4gICAgaW50cm9Db25jZXB0czogWydzaWduYWxfZmlsdGVyJywgJ2RpcmVjdGlvbmFsX3JlYWNoJ10sXG4gICAgY29tcGxldGlvblRleHQ6XG4gICAgICAnRmFudGFzdGljISBZb3UgaXNvbGF0ZWQgY2xlYW4gbW90b3ItY29ydGV4IHNwaWtlcyBhbmQgZ3VpZGVkIHRoZSByb2JvdGljIGhhbmQgdG8gZ3Jhc3AgdGhlIGN1cCBhbmQgcHJlc3MgdGhlIGxhYiBidXR0b24uJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRhZzogJ01JU1NJT04gMiAvIDQgXHUyMDIyIEJJT0NPTVBBVElCSUxJVFknLFxuICAgIHRpdGxlOiAnTXVzY2xlIERyaWZ0ICYgRWxlY3Ryb2RlIFN0YWJpbGl0eScsXG4gICAgb2JqZWN0aXZlVGV4dDogJ0ZpbHRlciBkcmlmdCwgdGFwIGFtYmVyIG5vZGVzLCAmIGdyYXNwIDMgcmVoYWIgdGFyZ2V0cycsXG4gICAgc3RhZ2VUeXBlOiAncHJvc3RoZXRpYycsXG4gICAgdGFyZ2V0TG93SHo6IDI2MCxcbiAgICB0YXJnZXRIaWdoSHo6IDYyMCxcbiAgICBiYW5kVG9sZXJhbmNlSHo6IDYwLFxuICAgIGVuYWJsZURyaWZ0OiB0cnVlLFxuICAgIGRyaWZ0U3RyZW5ndGg6IDEuMCxcbiAgICBlbmFibGVVbnN0YWJsZU5vZGVzOiB0cnVlLFxuICAgIHVuc3RhYmxlSW50ZXJ2YWxTZWM6IDcuNSxcbiAgICBlbmFibGVQcml2YWN5OiBmYWxzZSxcbiAgICBwcml2YWN5SW50ZXJ2YWxTZWM6IDk5LFxuICAgIGR5bmFtaWNCYW5kU2hpZnQ6IGZhbHNlLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHsgaWQ6ICdjdWJlMScsIGxhYmVsOiAnR3JpcCBDdWJlJywgc3ByaXRlS2V5OiAndGFyZ2V0X2N1YmUnLCBueDogMC4yOCwgbnk6IDAuMzIgfSxcbiAgICAgIHsgaWQ6ICdjdXAyJywgbGFiZWw6ICdXYXRlciBDdXAnLCBzcHJpdGVLZXk6ICd0YXJnZXRfY3VwJywgbng6IDAuNzUsIG55OiAwLjU4IH0sXG4gICAgICB7IGlkOiAnYnRuMicsIGxhYmVsOiAnQ29udHJvbCBCdXR0b24nLCBzcHJpdGVLZXk6ICd0YXJnZXRfYnV0dG9uJywgbng6IDAuNTAsIG55OiAwLjI4IH0sXG4gICAgXSxcbiAgICB0eXBpbmdQaHJhc2VzOiBbXSxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ211c2NsZV9kcmlmdCcsICdiaW9jb21wYXRpYmlsaXR5J10sXG4gICAgY29tcGxldGlvblRleHQ6XG4gICAgICAnR3JlYXQgZW5naW5lZXJpbmchIFlvdSBmaWx0ZXJlZCBvdXQgaW52b2x1bnRhcnkgbXVzY2xlIGRyaWZ0IGFuZCBrZXB0IGV2ZXJ5IGZsZXhpYmxlIGVsZWN0cm9kZSBwYWQgc3RhYmxlIGR1cmluZyBwcm9zdGhldGljIHJlYWNoLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0YWc6ICdNSVNTSU9OIDMgLyA0IFx1MjAyMiBTUEVFQ0ggJiBQUklWQUNZJyxcbiAgICB0aXRsZTogJ0VuY3J5cHRlZCBUaG91Z2h0LVR5cGluZycsXG4gICAgb2JqZWN0aXZlVGV4dDogJ0xvY2sgcHJpdmFjeSBrZXlzICYgZGVjb2RlIHRoZSBwYXRpZW50XFwncyB0aG91Z2h0LXR5cGVkIHdvcmRzJyxcbiAgICBzdGFnZVR5cGU6ICd0eXBpbmcnLFxuICAgIHRhcmdldExvd0h6OiAyMjAsXG4gICAgdGFyZ2V0SGlnaEh6OiA1ODAsXG4gICAgYmFuZFRvbGVyYW5jZUh6OiA2MCxcbiAgICBlbmFibGVEcmlmdDogdHJ1ZSxcbiAgICBkcmlmdFN0cmVuZ3RoOiAwLjc1LFxuICAgIGVuYWJsZVVuc3RhYmxlTm9kZXM6IHRydWUsXG4gICAgdW5zdGFibGVJbnRlcnZhbFNlYzogOS41LFxuICAgIGVuYWJsZVByaXZhY3k6IHRydWUsXG4gICAgcHJpdmFjeUludGVydmFsU2VjOiAzLjQsXG4gICAgZHluYW1pY0JhbmRTaGlmdDogZmFsc2UsXG4gICAgdGFyZ2V0czogW10sXG4gICAgdHlwaW5nUGhyYXNlczogWydIRUxMTycsICdUSEFOSyBZT1UnXSxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ25ldXJhbF9wcml2YWN5JywgJ3Rob3VnaHRfdHlwaW5nJ10sXG4gICAgY29tcGxldGlvblRleHQ6XG4gICAgICAnSW5zcGlyaW5nIHdvcmshIFdpdGggc3RyaWN0IG9uLWRldmljZSBlbmNyeXB0aW9uIGFjdGl2ZSwgdGhlIHBhdGllbnQgdHlwZWQgXCJIRUxMT1wiIGFuZCBcIlRIQU5LIFlPVVwiIHB1cmVseSBieSB0aG91Z2h0LicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0YWc6ICdNSVNTSU9OIDQgLyA0IFx1MjAyMiBDTElOSUNBTCBUUklBTCcsXG4gICAgdGl0bGU6ICdGdWxsIE1vYmlsaXR5ICYgU3BlZWNoIFJlc3RvcmF0aW9uJyxcbiAgICBvYmplY3RpdmVUZXh0OiAnQ29tcGxldGUgcHJvc3RoZXRpYyByZWFjaCAmIHR5cGUgXCJJIENBTiBNT1ZFXCIgc2VjdXJlbHknLFxuICAgIHN0YWdlVHlwZTogJ2NvbWJpbmVkJyxcbiAgICB0YXJnZXRMb3dIejogMjQwLFxuICAgIHRhcmdldEhpZ2hIejogNjAwLFxuICAgIGJhbmRUb2xlcmFuY2VIejogNTgsXG4gICAgZW5hYmxlRHJpZnQ6IHRydWUsXG4gICAgZHJpZnRTdHJlbmd0aDogMS4xLFxuICAgIGVuYWJsZVVuc3RhYmxlTm9kZXM6IHRydWUsXG4gICAgdW5zdGFibGVJbnRlcnZhbFNlYzogNi41LFxuICAgIGVuYWJsZVByaXZhY3k6IHRydWUsXG4gICAgcHJpdmFjeUludGVydmFsU2VjOiAyLjksXG4gICAgZHluYW1pY0JhbmRTaGlmdDogdHJ1ZSxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7IGlkOiAnY3VwMycsIGxhYmVsOiAnV2F0ZXIgQ3VwJywgc3ByaXRlS2V5OiAndGFyZ2V0X2N1cCcsIG54OiAwLjcyLCBueTogMC4zNiB9LFxuICAgICAgeyBpZDogJ2J0bjMnLCBsYWJlbDogJ0NhbGwgTnVyc2UgQnV0dG9uJywgc3ByaXRlS2V5OiAndGFyZ2V0X2J1dHRvbicsIG54OiAwLjMwLCBueTogMC42NCB9LFxuICAgIF0sXG4gICAgdHlwaW5nUGhyYXNlczogWydJIENBTiBNT1ZFJ10sXG4gICAgaW50cm9Db25jZXB0czogW10sXG4gICAgY29tcGxldGlvblRleHQ6XG4gICAgICAnQ2xpbmljYWwgVHJpYWwgQ29tcGxldGUhIFlvdSBtYXN0ZXJlZCBuZXVyYWwgc2lnbmFsIGZpbHRlcmluZywgYmlvY29tcGF0aWJsZSBlbGVjdHJvZGUgY2FyZSwgb24tZGV2aWNlIHByaXZhY3kgZW5jcnlwdGlvbiwgcHJvc3RoZXRpYyBtb3Rpb24sIGFuZCB0aG91Z2h0LXR5cGluZy4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEvbWlzc2lvbnMnO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0SWQsXG4gIEVsZWN0cm9kZU5vZGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNaXNzaW9uQ29uZmlnLFxuICBQcml2YWN5VG9rZW4sXG4gIFByb3N0aGV0aWNTdGF0ZSxcbiAgU2NyZWVuTW9kZSxcbiAgVHlwaW5nU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIGNvbmNlcHQ6IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBhbWJlckFsZXJ0OiAobm9kZUlkOiBudW1iZXIpID0+IHZvaWQ7XG4gIHJlY2FsaWJyYXRlRG9uZTogKCkgPT4gdm9pZDtcbiAgZW5jcnlwdExvY2s6ICgpID0+IHZvaWQ7XG4gIGVuY3J5cHRNaXNzOiAoKSA9PiB2b2lkO1xuICB0YXJnZXRDb21wbGV0ZTogKGxhYmVsOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGxldHRlckxvY2tlZDogKGNoYXI6IHN0cmluZykgPT4gdm9pZDtcbiAgbWlzc2lvbkNvbXBsZXRlOiAobWlzc2lvbkluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IFBSSVZBQ1lfU1lNQk9MUyA9IFsnXHUyNUIyJywgJ1x1MjVDNicsICdcdTI1Q0YnLCAnXHUyNUEwJ10gYXMgY29uc3Q7XG5leHBvcnQgY29uc3QgRElSX0xBQkVMUyA9IFsnVVAnLCAnUklHSFQnLCAnRE9XTicsICdMRUZUJ10gYXMgY29uc3Q7XG5cbmV4cG9ydCBjbGFzcyBOZXVyYWxEZWNvZGVyU2ltIHtcbiAgcHVibGljIHJlYWRvbmx5IGV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPigpO1xuXG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSAzO1xuICBwdWJsaWMgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuXG4gIC8vIEZpbHRlciBjb250cm9sc1xuICBwdWJsaWMgbG93Q3V0SHogPSA2MDtcbiAgcHVibGljIGhpZ2hDdXRIeiA9IDkwMDtcbiAgcHVibGljIHRhcmdldExvd0h6ID0gMTgwO1xuICBwdWJsaWMgdGFyZ2V0SGlnaEh6ID0gNTYwO1xuXG4gIC8vIFJlYWwtdGltZSBzaWduYWwgdGVsZW1ldHJ5XG4gIHB1YmxpYyBjbGFyaXR5ID0gMzU7IC8vIDAuLjEwMFxuICBwdWJsaWMgcHJpdmFjeSA9IDEwMDsgLy8gMC4uMTAwXG4gIHB1YmxpYyBpbnRlcmZlcmVuY2UgPSAwOyAvLyAwLi4xMDBcbiAgcHVibGljIHJlY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgcHVibGljIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgcHVibGljIG1hbnVhbFBhdXNlID0gZmFsc2U7XG5cbiAgLy8gTWlzc2lvbiBzdGF0c1xuICBwcml2YXRlIGNsYXJpdHlTdW0gPSAwO1xuICBwcml2YXRlIGNsYXJpdHlTYW1wbGVzID0gMDtcbiAgcHVibGljIGF2Z0NsYXJpdHkgPSAwO1xuXG4gIC8vIFdhdmVmb3JtIGJ1ZmZlcnMgKDE2MCBzYW1wbGVzKVxuICBwdWJsaWMgcmVhZG9ubHkgd2F2ZUxlbmd0aCA9IDE2MDtcbiAgcHVibGljIHJlYWRvbmx5IHJhd1dhdmU6IEZsb2F0MzJBcnJheTtcbiAgcHVibGljIHJlYWRvbmx5IGNsZWFuV2F2ZTogRmxvYXQzMkFycmF5O1xuICBwcml2YXRlIHNhbXBsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSB3YXZlUGhhc2UgPSAwO1xuXG4gIC8vIDN4MyBFbGVjdHJvZGUgYXJyYXlcbiAgcHVibGljIG5vZGVzOiBFbGVjdHJvZGVOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSB1bnN0YWJsZVRpbWVyID0gNDtcblxuICAvLyBQcml2YWN5IHN0cmVhbVxuICBwdWJsaWMgcHJpdmFjeVRva2VuczogUHJpdmFjeVRva2VuW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0VG9rZW5JZCA9IDE7XG4gIHByaXZhdGUgcHJpdmFjeVNwYXduVGltZXIgPSAyLjA7XG5cbiAgLy8gUHJvc3RoZXRpYyBzdGFnZVxuICBwdWJsaWMgcHJvc3RoZXRpYzogUHJvc3RoZXRpY1N0YXRlID0ge1xuICAgIG54OiAwLjUsXG4gICAgbnk6IDAuNzIsXG4gICAgdng6IDAsXG4gICAgdnk6IDAsXG4gICAgZ3Jhc3Bpbmc6IGZhbHNlLFxuICAgIGdyYXNwUHJvZ3Jlc3M6IDAsXG4gICAgdGFyZ2V0SW5kZXg6IDAsXG4gICAgY29tcGxldGVkVGFyZ2V0czogMCxcbiAgfTtcblxuICAvLyBUaG91Z2h0LXR5cGluZyBzdGFnZVxuICBwdWJsaWMgdHlwaW5nOiBUeXBpbmdTdGF0ZSA9IHtcbiAgICBwaHJhc2VJbmRleDogMCxcbiAgICBjdXJyZW50UGhyYXNlOiAnJyxcbiAgICB0eXBlZENvdW50OiAwLFxuICAgIGxldHRlckxvY2tQcm9ncmVzczogMCxcbiAgICBkZXNpcmVkRGlyOiAwLFxuICAgIGN1cnNvckFuZ2xlOiAtTWF0aC5QSSAvIDIsXG4gICAgY29tcGxldGVkUGhyYXNlczogMCxcbiAgfTtcblxuICAvLyBDb21iaW5lZCBzdGFnZSBwaGFzZTogJ3Byb3N0aGV0aWMnIC0+ICd0eXBpbmcnXG4gIHB1YmxpYyBhY3RpdmVTdWJTdGFnZTogJ3Byb3N0aGV0aWMnIHwgJ3R5cGluZycgPSAncHJvc3RoZXRpYyc7XG5cbiAgLy8gRGlyZWN0aW9uYWwgaW5wdXQgZnJvbSBrZXlib2FyZC9nYW1lcGFkL3BvaW50ZXJcbiAgcHVibGljIGlucHV0WCA9IDA7XG4gIHB1YmxpYyBpbnB1dFkgPSAwO1xuICBwdWJsaWMgcG9pbnRlclRhcmdldDogeyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICAvLyBDb25jZXB0IHF1ZXVlXG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gVmlzdWFsIHJpcHBsZSBmZWVkYmFjayBmb3Igbm9kZXNcbiAgcHVibGljIGxhc3RTdGFiaWxpemVkTm9kZTogeyBpZDogbnVtYmVyOyB0aW1lOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmF3V2F2ZSA9IG5ldyBGbG9hdDMyQXJyYXkodGhpcy53YXZlTGVuZ3RoKTtcbiAgICB0aGlzLmNsZWFuV2F2ZSA9IG5ldyBGbG9hdDMyQXJyYXkodGhpcy53YXZlTGVuZ3RoKTtcbiAgICB0aGlzLmluaXROb2RlcygpO1xuICAgIHRoaXMucHJlZmlsbFdhdmVmb3JtcygpO1xuICB9XG5cbiAgcHVibGljIGdldCBtaXNzaW9uKCk6IE1pc3Npb25Db25maWcge1xuICAgIHJldHVybiBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF0gPz8gTUlTU0lPTlNbMF07XG4gIH1cblxuICBwcml2YXRlIGluaXROb2RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgbGV0IGlkID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDM7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCAzOyBjKyspIHtcbiAgICAgICAgdGhpcy5ub2Rlcy5wdXNoKHtcbiAgICAgICAgICBpZDogaWQrKyxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgY29sOiBjLFxuICAgICAgICAgIGluc3RhYmlsaXR5OiAwLFxuICAgICAgICAgIHVuc3RhYmxlOiBmYWxzZSxcbiAgICAgICAgICBwdWxzZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJlZmlsbFdhdmVmb3JtcygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2F2ZUxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnB1c2hXYXZlU2FtcGxlKDAuMDE2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNaXNzaW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRhcmdldExvd0h6ID0gbS50YXJnZXRMb3dIejtcbiAgICB0aGlzLnRhcmdldEhpZ2hIeiA9IG0udGFyZ2V0SGlnaEh6O1xuXG4gICAgLy8gU3RhcnQgc2xpZGVycyBub3RpY2VhYmx5IG91dHNpZGUgdGhlIHRhcmdldCBiYW5kIHNvIHBsYXllciB0dW5lcyB0aGVtXG4gICAgdGhpcy5sb3dDdXRIeiA9IE1hdGgubWF4KDIwLCBtLnRhcmdldExvd0h6IC0gMTMwKTtcbiAgICB0aGlzLmhpZ2hDdXRIeiA9IE1hdGgubWluKDk4MCwgbS50YXJnZXRIaWdoSHogKyAyNDApO1xuXG4gICAgdGhpcy5pbnRlcmZlcmVuY2UgPSAwO1xuICAgIHRoaXMucmVjYWxpYnJhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMucHJpdmFjeSA9IDEwMDtcbiAgICB0aGlzLmNsYXJpdHlTdW0gPSAwO1xuICAgIHRoaXMuY2xhcml0eVNhbXBsZXMgPSAwO1xuICAgIHRoaXMuYXZnQ2xhcml0eSA9IDA7XG4gICAgdGhpcy5wcml2YWN5VG9rZW5zID0gW107XG4gICAgdGhpcy5wcml2YWN5U3Bhd25UaW1lciA9IDEuNjtcbiAgICB0aGlzLnVuc3RhYmxlVGltZXIgPSBtLnVuc3RhYmxlSW50ZXJ2YWxTZWMgKiAwLjY1O1xuICAgIHRoaXMuaW5pdE5vZGVzKCk7XG5cbiAgICB0aGlzLmFjdGl2ZVN1YlN0YWdlID0gbS5zdGFnZVR5cGUgPT09ICd0eXBpbmcnID8gJ3R5cGluZycgOiAncHJvc3RoZXRpYyc7XG4gICAgdGhpcy5wcm9zdGhldGljID0ge1xuICAgICAgbng6IDAuNSxcbiAgICAgIG55OiAwLjc0LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGdyYXNwaW5nOiBmYWxzZSxcbiAgICAgIGdyYXNwUHJvZ3Jlc3M6IDAsXG4gICAgICB0YXJnZXRJbmRleDogMCxcbiAgICAgIGNvbXBsZXRlZFRhcmdldHM6IDAsXG4gICAgfTtcblxuICAgIGNvbnN0IGZpcnN0UGhyYXNlID0gbS50eXBpbmdQaHJhc2VzWzBdID8/ICcnO1xuICAgIHRoaXMudHlwaW5nID0ge1xuICAgICAgcGhyYXNlSW5kZXg6IDAsXG4gICAgICBjdXJyZW50UGhyYXNlOiBmaXJzdFBocmFzZSxcbiAgICAgIHR5cGVkQ291bnQ6IDAsXG4gICAgICBsZXR0ZXJMb2NrUHJvZ3Jlc3M6IDAsXG4gICAgICBkZXNpcmVkRGlyOiB0aGlzLmRpckZvckNoYXIoZmlyc3RQaHJhc2VbMF0gPz8gJ0EnKSxcbiAgICAgIGN1cnNvckFuZ2xlOiAtTWF0aC5QSSAvIDIsXG4gICAgICBjb21wbGV0ZWRQaHJhc2VzOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgY2lkIG9mIG0uaW50cm9Db25jZXB0cykge1xuICAgICAgaWYgKCF0aGlzLnNlZW5Db25jZXB0cy5oYXMoY2lkKSkge1xuICAgICAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoY2lkKTtcbiAgICAgICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChjaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnBvcE5leHRDb25jZXB0KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVDbGFyaXR5KCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgcXVldWVDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChpZCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMucG9wTmV4dENvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcG9wTmV4dENvbmNlcHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkgPz8gbnVsbDtcbiAgICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHRoaXMuYWN0aXZlQ29uY2VwdCAhPT0gbnVsbDtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnY29uY2VwdCcsIHRoaXMuYWN0aXZlQ29uY2VwdCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5wb3BOZXh0Q29uY2VwdCgpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldExvd0N1dChoejogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sb3dDdXRIeiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDUwMCwgTWF0aC5yb3VuZChoeikpKTtcbiAgICBpZiAodGhpcy5sb3dDdXRIeiA+IHRoaXMuaGlnaEN1dEh6IC0gNjApIHtcbiAgICAgIHRoaXMuaGlnaEN1dEh6ID0gTWF0aC5taW4oMTAwMCwgdGhpcy5sb3dDdXRIeiArIDYwKTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVDbGFyaXR5KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0SGlnaEN1dChoejogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoQ3V0SHogPSBNYXRoLm1heCgzMDAsIE1hdGgubWluKDEwMDAsIE1hdGgucm91bmQoaHopKSk7XG4gICAgaWYgKHRoaXMuaGlnaEN1dEh6IDwgdGhpcy5sb3dDdXRIeiArIDYwKSB7XG4gICAgICB0aGlzLmxvd0N1dEh6ID0gTWF0aC5tYXgoMCwgdGhpcy5oaWdoQ3V0SHogLSA2MCk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlQ2xhcml0eSgpO1xuICB9XG5cbiAgcHVibGljIHN0YWJpbGl6ZU5vZGUobm9kZUlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBub2RlID0gdGhpcy5ub2Rlc1tub2RlSWRdO1xuICAgIGlmICghbm9kZSB8fCAhbm9kZS51bnN0YWJsZSkgcmV0dXJuIGZhbHNlO1xuICAgIG5vZGUudW5zdGFibGUgPSBmYWxzZTtcbiAgICBub2RlLmluc3RhYmlsaXR5ID0gMDtcbiAgICB0aGlzLmludGVyZmVyZW5jZSA9IE1hdGgubWF4KDAsIHRoaXMuaW50ZXJmZXJlbmNlIC0gNDUpO1xuICAgIHRoaXMubGFzdFN0YWJpbGl6ZWROb2RlID0geyBpZDogbm9kZUlkLCB0aW1lOiB0aGlzLmVsYXBzZWQgfTtcbiAgICB0aGlzLnNjb3JlICs9IDYwO1xuICAgIGlmICh0aGlzLnJlY2FsaWJyYXRpbmcgJiYgdGhpcy5ub2Rlcy5ldmVyeSgobikgPT4gIW4udW5zdGFibGUpKSB7XG4gICAgICB0aGlzLnJlY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuaW50ZXJmZXJlbmNlID0gMDtcbiAgICB9XG4gICAgdGhpcy5ldmVudHMuZW1pdCgncmVjYWxpYnJhdGVEb25lJyk7XG4gICAgdGhpcy5yZWNvbXB1dGVDbGFyaXR5KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVjYWxpYnJhdGVBbGwoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG5vZGUudW5zdGFibGUgPSBmYWxzZTtcbiAgICAgIG5vZGUuaW5zdGFiaWxpdHkgPSAwO1xuICAgIH1cbiAgICB0aGlzLmludGVyZmVyZW5jZSA9IDA7XG4gICAgdGhpcy5yZWNhbGlicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSArPSAzMDtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdyZWNhbGlicmF0ZURvbmUnKTtcbiAgICB0aGlzLnJlY29tcHV0ZUNsYXJpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cnlQcml2YWN5S2V5KHN5bWJvbEluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5taXNzaW9uLmVuYWJsZVByaXZhY3kgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIC8vIEZpbmQgY2xvc2VzdCB1bnJlc29sdmVkIHRva2VuIGluc2lkZSBsb2NrIHpvbmUgWzAuMDMsIDAuMzJdXG4gICAgbGV0IGJlc3Q6IFByaXZhY3lUb2tlbiB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDk5OTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy5wcml2YWN5VG9rZW5zKSB7XG4gICAgICBpZiAodC5yZXNvbHZlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnModC54IC0gMC4xNik7XG4gICAgICBpZiAodC54ID49IDAuMDIgJiYgdC54IDw9IDAuMzQgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3QgPSB0O1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGJlc3QgJiYgYmVzdC5zeW1ib2xJbmRleCA9PT0gc3ltYm9sSW5kZXgpIHtcbiAgICAgIGJlc3QucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5wcml2YWN5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByaXZhY3kgKyAxMik7XG4gICAgICB0aGlzLnNjb3JlICs9IDQ1O1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnZW5jcnlwdExvY2snKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnByaXZhY3kgPSBNYXRoLm1heCgwLCB0aGlzLnByaXZhY3kgLSA4KTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2VuY3J5cHRNaXNzJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGJvb3N0VHlwaW5nRGlyZWN0aW9uKGRpckluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoXG4gICAgICB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8XG4gICAgICB0aGlzLmFjdGl2ZVN1YlN0YWdlICE9PSAndHlwaW5nJyB8fFxuICAgICAgdGhpcy5wYXVzZWRCeU1vZGFsIHx8XG4gICAgICB0aGlzLnJlY2FsaWJyYXRpbmdcbiAgICApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2xhcml0eSA8IDQ1KSByZXR1cm47XG4gICAgaWYgKGRpckluZGV4ID09PSB0aGlzLnR5cGluZy5kZXNpcmVkRGlyIHx8IGRpckluZGV4ID09PSAtMSkge1xuICAgICAgY29uc3QgcG93ZXIgPSAwLjQyICogKHRoaXMuY2xhcml0eSAvIDEwMCk7XG4gICAgICB0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgKyBwb3dlcik7XG4gICAgICB0aGlzLmNoZWNrTGV0dGVyQ29tcGxldGlvbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGlyRm9yQ2hhcihjaDogc3RyaW5nKTogbnVtYmVyIHtcbiAgICBjb25zdCBjb2RlID0gY2guY2hhckNvZGVBdCgwKTtcbiAgICByZXR1cm4gTWF0aC5hYnMoY29kZSkgJSA0O1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVDbGFyaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLm1pc3Npb247XG4gICAgY29uc3QgbG93RXJyID0gTWF0aC5hYnModGhpcy5sb3dDdXRIeiAtIHRoaXMudGFyZ2V0TG93SHopO1xuICAgIGNvbnN0IGhpZ2hFcnIgPSBNYXRoLmFicyh0aGlzLmhpZ2hDdXRIeiAtIHRoaXMudGFyZ2V0SGlnaEh6KTtcbiAgICBjb25zdCB0b2wgPSBtLmJhbmRUb2xlcmFuY2VIejtcblxuICAgIGNvbnN0IGxvd1Njb3JlID0gTWF0aC5tYXgoMCwgMSAtIE1hdGgubWF4KDAsIGxvd0VyciAtIHRvbCAqIDAuMzUpIC8gMjIwKTtcbiAgICBjb25zdCBoaWdoU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gTWF0aC5tYXgoMCwgaGlnaEVyciAtIHRvbCAqIDAuMzUpIC8gMjgwKTtcblxuICAgIC8vIEV4dHJhIGRyaWZ0IHBlbmFsdHkgaWYgZHJpZnQgaXMgZW5hYmxlZCBhbmQgbG93LWN1dCBpcyBiZWxvdyB0YXJnZXRcbiAgICBsZXQgZHJpZnRQZW5hbHR5ID0gMDtcbiAgICBpZiAobS5lbmFibGVEcmlmdCAmJiB0aGlzLmxvd0N1dEh6IDwgdGhpcy50YXJnZXRMb3dIeiAtIHRvbCAqIDAuNCkge1xuICAgICAgZHJpZnRQZW5hbHR5ID0gTWF0aC5taW4oMC4zNSwgKCh0aGlzLnRhcmdldExvd0h6IC0gdGhpcy5sb3dDdXRIeikgLyAyMjApICogMC4zNSAqIG0uZHJpZnRTdHJlbmd0aCk7XG4gICAgfVxuXG4gICAgY29uc3QgaW50ZXJmZXJlbmNlUGVuYWx0eSA9ICh0aGlzLmludGVyZmVyZW5jZSAvIDEwMCkgKiAwLjY1O1xuICAgIGNvbnN0IHByaXZhY3lQZW5hbHR5ID0gbS5lbmFibGVQcml2YWN5ICYmIHRoaXMucHJpdmFjeSA8IDMwID8gMC4xOCA6IDA7XG5cbiAgICBjb25zdCByYXdDbGFyaXR5ID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oMSwgbG93U2NvcmUgKiAwLjUgKyBoaWdoU2NvcmUgKiAwLjUgLSBkcmlmdFBlbmFsdHkgLSBpbnRlcmZlcmVuY2VQZW5hbHR5IC0gcHJpdmFjeVBlbmFsdHkpXG4gICAgKTtcbiAgICB0aGlzLmNsYXJpdHkgPSBNYXRoLnJvdW5kKHJhd0NsYXJpdHkgKiAxMDApO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHRTZWMpKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBvc2NpbGxvc2NvcGUgd2F2ZXMgKGV2ZW4gb24gdGl0bGUgc2NyZWVuISlcbiAgICB0aGlzLnNhbXBsZUFjY3VtICs9IGR0O1xuICAgIGNvbnN0IHNhbXBsZVN0ZXAgPSAxIC8gNjA7XG4gICAgd2hpbGUgKHRoaXMuc2FtcGxlQWNjdW0gPj0gc2FtcGxlU3RlcCkge1xuICAgICAgdGhpcy5zYW1wbGVBY2N1bSAtPSBzYW1wbGVTdGVwO1xuICAgICAgdGhpcy5wdXNoV2F2ZVNhbXBsZShzYW1wbGVTdGVwKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgZGVtbyBtb3Rpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLmNsYXJpdHkgPSA4ODtcbiAgICAgIHRoaXMucHJvc3RoZXRpYy5ueCA9IDAuNSArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDAuNykgKiAwLjE4O1xuICAgICAgdGhpcy5wcm9zdGhldGljLm55ID0gMC41ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45KSAqIDAuMTQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsIHx8IHRoaXMubWFudWFsUGF1c2UpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtID0gdGhpcy5taXNzaW9uO1xuXG4gICAgLy8gU3VidGxlIGR5bmFtaWMgZnJlcXVlbmN5IGRyaWZ0IGluIE1pc3Npb24gNFxuICAgIGlmIChtLmR5bmFtaWNCYW5kU2hpZnQpIHtcbiAgICAgIHRoaXMudGFyZ2V0TG93SHogPSBNYXRoLnJvdW5kKG0udGFyZ2V0TG93SHogKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjIyKSAqIDQ1KTtcbiAgICAgIHRoaXMudGFyZ2V0SGlnaEh6ID0gTWF0aC5yb3VuZChtLnRhcmdldEhpZ2hIeiArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDAuMTkpICogNTUpO1xuICAgIH1cblxuICAgIC8vIEVsZWN0cm9kZSBpbnN0YWJpbGl0eSAmIGJpb2NvbXBhdGliaWxpdHlcbiAgICBpZiAobS5lbmFibGVVbnN0YWJsZU5vZGVzKSB7XG4gICAgICB0aGlzLnVuc3RhYmxlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy51bnN0YWJsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy51bnN0YWJsZVRpbWVyID0gbS51bnN0YWJsZUludGVydmFsU2VjO1xuICAgICAgICBjb25zdCBoZWFsdGh5ID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+ICFuLnVuc3RhYmxlKTtcbiAgICAgICAgaWYgKGhlYWx0aHkubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNvbnN0IHBpY2sgPSBoZWFsdGh5W01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGhlYWx0aHkubGVuZ3RoKV07XG4gICAgICAgICAgcGljay51bnN0YWJsZSA9IHRydWU7XG4gICAgICAgICAgcGljay5pbnN0YWJpbGl0eSA9IDAuMjU7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYW1iZXJBbGVydCcsIHBpY2suaWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGxldCB1bnN0YWJsZUNvdW50ID0gMDtcbiAgICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICAgIG4ucHVsc2VQaGFzZSArPSBkdCAqIDQuNTtcbiAgICAgICAgaWYgKG4udW5zdGFibGUpIHtcbiAgICAgICAgICB1bnN0YWJsZUNvdW50Kys7XG4gICAgICAgICAgbi5pbnN0YWJpbGl0eSA9IE1hdGgubWluKDEsIG4uaW5zdGFiaWxpdHkgKyBkdCAqIDAuMDgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh1bnN0YWJsZUNvdW50ID4gMCkge1xuICAgICAgICB0aGlzLmludGVyZmVyZW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlcmZlcmVuY2UgKyBkdCAqICg1LjUgKiB1bnN0YWJsZUNvdW50KSk7XG4gICAgICAgIGlmICh0aGlzLmludGVyZmVyZW5jZSA+PSA5OCAmJiAhdGhpcy5yZWNhbGlicmF0aW5nKSB7XG4gICAgICAgICAgdGhpcy5yZWNhbGlicmF0aW5nID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbWJlckFsZXJ0JywgLTEpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmludGVyZmVyZW5jZSA9IE1hdGgubWF4KDAsIHRoaXMuaW50ZXJmZXJlbmNlIC0gZHQgKiAxNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHJpdmFjeSBzdHJlYW1cbiAgICBpZiAobS5lbmFibGVQcml2YWN5ICYmICF0aGlzLnJlY2FsaWJyYXRpbmcpIHtcbiAgICAgIHRoaXMucHJpdmFjeVNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5wcml2YWN5U3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHJpdmFjeVNwYXduVGltZXIgPSBtLnByaXZhY3lJbnRlcnZhbFNlYztcbiAgICAgICAgdGhpcy5wcml2YWN5VG9rZW5zLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRUb2tlbklkKyssXG4gICAgICAgICAgc3ltYm9sSW5kZXg6IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpLFxuICAgICAgICAgIHg6IDAuOTYsXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3BlZWQgPSAwLjE1NTtcbiAgICAgIGZvciAoY29uc3QgdG9rZW4gb2YgdGhpcy5wcml2YWN5VG9rZW5zKSB7XG4gICAgICAgIHRva2VuLnggLT0gc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKCF0b2tlbi5yZXNvbHZlZCAmJiB0b2tlbi54IDwgMC4wMikge1xuICAgICAgICAgIHRva2VuLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnByaXZhY3kgPSBNYXRoLm1heCgwLCB0aGlzLnByaXZhY3kgLSAxMik7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnZW5jcnlwdE1pc3MnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5wcml2YWN5VG9rZW5zID0gdGhpcy5wcml2YWN5VG9rZW5zLmZpbHRlcigodCkgPT4gIXQucmVzb2x2ZWQgJiYgdC54ID4gLTAuMDUpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlQ2xhcml0eSgpO1xuICAgIHRoaXMuY2xhcml0eVN1bSArPSB0aGlzLmNsYXJpdHk7XG4gICAgdGhpcy5jbGFyaXR5U2FtcGxlcysrO1xuICAgIHRoaXMuYXZnQ2xhcml0eSA9IE1hdGgucm91bmQodGhpcy5jbGFyaXR5U3VtIC8gTWF0aC5tYXgoMSwgdGhpcy5jbGFyaXR5U2FtcGxlcykpO1xuXG4gICAgaWYgKHRoaXMucmVjYWxpYnJhdGluZykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBzdWItc3RhZ2UgdXBkYXRlXG4gICAgaWYgKHRoaXMuYWN0aXZlU3ViU3RhZ2UgPT09ICdwcm9zdGhldGljJykge1xuICAgICAgdGhpcy5zdGVwUHJvc3RoZXRpYyhkdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RlcFR5cGluZyhkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUHJvc3RoZXRpYyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICBjb25zdCB0YXJnZXQgPSBtLnRhcmdldHNbdGhpcy5wcm9zdGhldGljLnRhcmdldEluZGV4XTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2lnbmFsRmFjdG9yID0gdGhpcy5jbGFyaXR5ID49IDUwID8gKHRoaXMuY2xhcml0eSAtIDM1KSAvIDY1IDogMC4wODtcbiAgICBjb25zdCBzcGVlZCA9IDAuNDIgKiBNYXRoLm1heCgwLjEsIHNpZ25hbEZhY3Rvcik7XG5cbiAgICBsZXQgZHggPSB0aGlzLmlucHV0WDtcbiAgICBsZXQgZHkgPSB0aGlzLmlucHV0WTtcblxuICAgIC8vIFBvaW50ZXIgZHJhZyAvIGNsaWNrLXRvLXJlYWNoIGluc2lkZSBhcmVuYVxuICAgIGlmICh0aGlzLnBvaW50ZXJUYXJnZXQpIHtcbiAgICAgIGNvbnN0IHBkeCA9IHRoaXMucG9pbnRlclRhcmdldC5ueCAtIHRoaXMucHJvc3RoZXRpYy5ueDtcbiAgICAgIGNvbnN0IHBkeSA9IHRoaXMucG9pbnRlclRhcmdldC5ueSAtIHRoaXMucHJvc3RoZXRpYy5ueTtcbiAgICAgIGNvbnN0IHBkaXN0ID0gTWF0aC5oeXBvdChwZHgsIHBkeSk7XG4gICAgICBpZiAocGRpc3QgPiAwLjAxNSkge1xuICAgICAgICBkeCA9IHBkeCAvIHBkaXN0O1xuICAgICAgICBkeSA9IHBkeSAvIHBkaXN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdlbnRsZSBuZXVyYWwtaW50ZW50IHRyYWNraW5nIGFzc2lzdCB3aGVuIGNsYXJpdHkgaXMgaGlnaCAoPj0gNzUlKVxuICAgIGNvbnN0IHRkeCA9IHRhcmdldC5ueCAtIHRoaXMucHJvc3RoZXRpYy5ueDtcbiAgICBjb25zdCB0ZHkgPSB0YXJnZXQubnkgLSB0aGlzLnByb3N0aGV0aWMubnk7XG4gICAgY29uc3QgdGRpc3QgPSBNYXRoLmh5cG90KHRkeCwgdGR5KTtcblxuICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAwLjA1ICYmIHRoaXMuY2xhcml0eSA+PSA3OCAmJiB0ZGlzdCA+IDAuMDEpIHtcbiAgICAgIC8vIFNtb290aCBhdXRvLWFzc2lzdGVkIHJlYWNoIHdoZW4gcGxheWVyIG5haWxzIHRoZSBmaWx0ZXIhXG4gICAgICBjb25zdCBhc3Npc3RTcGVlZCA9IDAuMTYgKiAoKHRoaXMuY2xhcml0eSAtIDcwKSAvIDMwKTtcbiAgICAgIHRoaXMucHJvc3RoZXRpYy52eCA9ICh0ZHggLyB0ZGlzdCkgKiBhc3Npc3RTcGVlZDtcbiAgICAgIHRoaXMucHJvc3RoZXRpYy52eSA9ICh0ZHkgLyB0ZGlzdCkgKiBhc3Npc3RTcGVlZDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbWFnID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKG1hZyA+IDAuMDEpIHtcbiAgICAgICAgdGhpcy5wcm9zdGhldGljLnZ4ID0gKGR4IC8gbWFnKSAqIHNwZWVkO1xuICAgICAgICB0aGlzLnByb3N0aGV0aWMudnkgPSAoZHkgLyBtYWcpICogc3BlZWQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByb3N0aGV0aWMudnggKj0gMC44MjtcbiAgICAgICAgdGhpcy5wcm9zdGhldGljLnZ5ICo9IDAuODI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcm9zdGhldGljLm54ID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oMC44OCwgdGhpcy5wcm9zdGhldGljLm54ICsgdGhpcy5wcm9zdGhldGljLnZ4ICogZHQpKTtcbiAgICB0aGlzLnByb3N0aGV0aWMubnkgPSBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbigwLjg2LCB0aGlzLnByb3N0aGV0aWMubnkgKyB0aGlzLnByb3N0aGV0aWMudnkgKiBkdCkpO1xuXG4gICAgY29uc3QgbmV3RGlzdCA9IE1hdGguaHlwb3QodGFyZ2V0Lm54IC0gdGhpcy5wcm9zdGhldGljLm54LCB0YXJnZXQubnkgLSB0aGlzLnByb3N0aGV0aWMubnkpO1xuICAgIGlmIChuZXdEaXN0IDwgMC4xMTUgJiYgdGhpcy5jbGFyaXR5ID49IDU1KSB7XG4gICAgICB0aGlzLnByb3N0aGV0aWMuZ3Jhc3BpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5wcm9zdGhldGljLmdyYXNwUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnByb3N0aGV0aWMuZ3Jhc3BQcm9ncmVzcyArIGR0ICogMS4xNSk7XG4gICAgICBpZiAodGhpcy5wcm9zdGhldGljLmdyYXNwUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE4MCArIE1hdGgucm91bmQodGhpcy5jbGFyaXR5KTtcbiAgICAgICAgdGhpcy5wcm9zdGhldGljLmNvbXBsZXRlZFRhcmdldHMrKztcbiAgICAgICAgdGhpcy5wcm9zdGhldGljLmdyYXNwUHJvZ3Jlc3MgPSAwO1xuICAgICAgICB0aGlzLnByb3N0aGV0aWMuZ3Jhc3BpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0ID0gbnVsbDtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgndGFyZ2V0Q29tcGxldGUnLCB0YXJnZXQubGFiZWwpO1xuXG4gICAgICAgIGlmICh0aGlzLnByb3N0aGV0aWMudGFyZ2V0SW5kZXggKyAxIDwgbS50YXJnZXRzLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMucHJvc3RoZXRpYy50YXJnZXRJbmRleCsrO1xuICAgICAgICB9IGVsc2UgaWYgKG0uc3RhZ2VUeXBlID09PSAnY29tYmluZWQnICYmIG0udHlwaW5nUGhyYXNlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTdWJTdGFnZSA9ICd0eXBpbmcnO1xuICAgICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZmluaXNoTWlzc2lvbigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJvc3RoZXRpYy5ncmFzcGluZyA9IGZhbHNlO1xuICAgICAgdGhpcy5wcm9zdGhldGljLmdyYXNwUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnByb3N0aGV0aWMuZ3Jhc3BQcm9ncmVzcyAtIGR0ICogMC45KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBUeXBpbmcoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBocmFzZSA9IHRoaXMudHlwaW5nLmN1cnJlbnRQaHJhc2U7XG4gICAgaWYgKCFwaHJhc2UpIHtcbiAgICAgIHRoaXMuZmluaXNoTWlzc2lvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEF1dG8tc2tpcCBzcGFjZXMgZ3JhY2VmdWxseVxuICAgIHdoaWxlIChcbiAgICAgIHRoaXMudHlwaW5nLnR5cGVkQ291bnQgPCBwaHJhc2UubGVuZ3RoICYmXG4gICAgICBwaHJhc2VbdGhpcy50eXBpbmcudHlwZWRDb3VudF0gPT09ICcgJ1xuICAgICkge1xuICAgICAgdGhpcy50eXBpbmcudHlwZWRDb3VudCsrO1xuICAgIH1cbiAgICBpZiAodGhpcy50eXBpbmcudHlwZWRDb3VudCA+PSBwaHJhc2UubGVuZ3RoKSB7XG4gICAgICB0aGlzLmFkdmFuY2VQaHJhc2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0Q2hhciA9IHBocmFzZVt0aGlzLnR5cGluZy50eXBlZENvdW50XTtcbiAgICB0aGlzLnR5cGluZy5kZXNpcmVkRGlyID0gdGhpcy5kaXJGb3JDaGFyKG5leHRDaGFyKTtcblxuICAgIC8vIFRhcmdldCBhbmdsZTogMD1VUCgtUEkvMiksIDE9UklHSFQoMCksIDI9RE9XTihQSS8yKSwgMz1MRUZUKFBJKVxuICAgIGNvbnN0IGRpckFuZ2xlcyA9IFstTWF0aC5QSSAvIDIsIDAsIE1hdGguUEkgLyAyLCBNYXRoLlBJXTtcbiAgICBjb25zdCBkZXNpcmVkQW5nbGUgPSBkaXJBbmdsZXNbdGhpcy50eXBpbmcuZGVzaXJlZERpcl07XG5cbiAgICAvLyBDaGVjayBkaXJlY3Rpb25hbCBpbnB1dCBtYXRjaFxuICAgIGxldCBpbnB1dERpciA9IC0xO1xuICAgIGlmIChNYXRoLmFicyh0aGlzLmlucHV0WSkgPiAwLjQgJiYgTWF0aC5hYnModGhpcy5pbnB1dFkpID49IE1hdGguYWJzKHRoaXMuaW5wdXRYKSkge1xuICAgICAgaW5wdXREaXIgPSB0aGlzLmlucHV0WSA8IDAgPyAwIDogMjtcbiAgICB9IGVsc2UgaWYgKE1hdGguYWJzKHRoaXMuaW5wdXRYKSA+IDAuNCkge1xuICAgICAgaW5wdXREaXIgPSB0aGlzLmlucHV0WCA+IDAgPyAxIDogMztcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jbGFyaXR5ID49IDU1KSB7XG4gICAgICAvLyBTbW9vdGhseSByb3RhdGUgbmV1cmFsIGRlY29kZXIgbmVlZGxlIHRvd2FyZCBkZXNpcmVkIGRpcmVjdGlvblxuICAgICAgY29uc3QgZGlmZiA9IE1hdGguYXRhbjIoXG4gICAgICAgIE1hdGguc2luKGRlc2lyZWRBbmdsZSAtIHRoaXMudHlwaW5nLmN1cnNvckFuZ2xlKSxcbiAgICAgICAgTWF0aC5jb3MoZGVzaXJlZEFuZ2xlIC0gdGhpcy50eXBpbmcuY3Vyc29yQW5nbGUpXG4gICAgICApO1xuICAgICAgdGhpcy50eXBpbmcuY3Vyc29yQW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogNyk7XG5cbiAgICAgIGNvbnN0IGFjdGl2ZUJvb3N0ID0gaW5wdXREaXIgPT09IHRoaXMudHlwaW5nLmRlc2lyZWREaXIgPyAxLjQ1IDogMDtcbiAgICAgIGNvbnN0IGF1dG9DaGFyZ2UgPSB0aGlzLmNsYXJpdHkgPj0gNzYgPyAwLjQ4ICogKCh0aGlzLmNsYXJpdHkgLSA2NSkgLyAzNSkgOiAwLjA4O1xuICAgICAgdGhpcy50eXBpbmcubGV0dGVyTG9ja1Byb2dyZXNzID0gTWF0aC5taW4oXG4gICAgICAgIDEsXG4gICAgICAgIHRoaXMudHlwaW5nLmxldHRlckxvY2tQcm9ncmVzcyArIChhY3RpdmVCb29zdCArIGF1dG9DaGFyZ2UpICogZHRcbiAgICAgICk7XG4gICAgICB0aGlzLmNoZWNrTGV0dGVyQ29tcGxldGlvbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgLSBkdCAqIDAuMzUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tMZXR0ZXJDb21wbGV0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgPCAxKSByZXR1cm47XG4gICAgY29uc3QgcGhyYXNlID0gdGhpcy50eXBpbmcuY3VycmVudFBocmFzZTtcbiAgICBjb25zdCBsb2NrZWRDaGFyID0gcGhyYXNlW3RoaXMudHlwaW5nLnR5cGVkQ291bnRdID8/ICcnO1xuICAgIHRoaXMudHlwaW5nLnR5cGVkQ291bnQrKztcbiAgICB0aGlzLnR5cGluZy5sZXR0ZXJMb2NrUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc2NvcmUgKz0gNjUgKyBNYXRoLnJvdW5kKHRoaXMuY2xhcml0eSAqIDAuNSk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnbGV0dGVyTG9ja2VkJywgbG9ja2VkQ2hhcik7XG5cbiAgICAvLyBTa2lwIHRyYWlsaW5nIHNwYWNlIGlmIGFueVxuICAgIHdoaWxlIChcbiAgICAgIHRoaXMudHlwaW5nLnR5cGVkQ291bnQgPCBwaHJhc2UubGVuZ3RoICYmXG4gICAgICBwaHJhc2VbdGhpcy50eXBpbmcudHlwZWRDb3VudF0gPT09ICcgJ1xuICAgICkge1xuICAgICAgdGhpcy50eXBpbmcudHlwZWRDb3VudCsrO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnR5cGluZy50eXBlZENvdW50ID49IHBocmFzZS5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVBocmFzZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR5cGluZy5kZXNpcmVkRGlyID0gdGhpcy5kaXJGb3JDaGFyKHBocmFzZVt0aGlzLnR5cGluZy50eXBlZENvdW50XSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUGhyYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLm1pc3Npb247XG4gICAgdGhpcy50eXBpbmcuY29tcGxldGVkUGhyYXNlcysrO1xuICAgIGlmICh0aGlzLnR5cGluZy5waHJhc2VJbmRleCArIDEgPCBtLnR5cGluZ1BocmFzZXMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR5cGluZy5waHJhc2VJbmRleCsrO1xuICAgICAgdGhpcy50eXBpbmcuY3VycmVudFBocmFzZSA9IG0udHlwaW5nUGhyYXNlc1t0aGlzLnR5cGluZy5waHJhc2VJbmRleF07XG4gICAgICB0aGlzLnR5cGluZy50eXBlZENvdW50ID0gMDtcbiAgICAgIHRoaXMudHlwaW5nLmxldHRlckxvY2tQcm9ncmVzcyA9IDA7XG4gICAgICB0aGlzLnR5cGluZy5kZXNpcmVkRGlyID0gdGhpcy5kaXJGb3JDaGFyKHRoaXMudHlwaW5nLmN1cnJlbnRQaHJhc2VbMF0gPz8gJ0EnKTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3RhcmdldENvbXBsZXRlJywgdGhpcy50eXBpbmcuY3VycmVudFBocmFzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmluaXNoTWlzc2lvbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoTWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdtaXNzaW9uX2NvbXBsZXRlJztcbiAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdtaXNzaW9uQ29tcGxldGUnLCB0aGlzLm1pc3Npb25JbmRleCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIHB1c2hXYXZlU2FtcGxlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVQaGFzZSArPSBkdDtcbiAgICAvLyBTaGlmdCBsZWZ0XG4gICAgdGhpcy5yYXdXYXZlLmNvcHlXaXRoaW4oMCwgMSk7XG4gICAgdGhpcy5jbGVhbldhdmUuY29weVdpdGhpbigwLCAxKTtcblxuICAgIGNvbnN0IHQgPSB0aGlzLndhdmVQaGFzZTtcbiAgICAvLyBSZWFsaXN0aWMgbW90b3ItY29ydGV4IGFjdGlvbiBwb3RlbnRpYWwgc3Bpa2UgYnVyc3RzXG4gICAgY29uc3QgYnVyc3QgPSBNYXRoLnNpbih0ICogOS41KSA+IDAuODQgPyBNYXRoLnNpbih0ICogNzgpICogMC43MiA6IDA7XG4gICAgY29uc3Qgc2Vjb25kYXJ5U3Bpa2UgPSBNYXRoLnNpbih0ICogMTQuMyArIDEuNCkgPiAwLjkgPyAtMC41OCA6IDA7XG4gICAgY29uc3QgbmV1cmFsU3Bpa2UgPSBidXJzdCArIHNlY29uZGFyeVNwaWtlO1xuXG4gICAgLy8gTG93LWZyZXF1ZW5jeSBtdXNjbGUgZHJpZnQgYXJ0aWZhY3RcbiAgICBjb25zdCBkcmlmdEFtcCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubWlzc2lvbi5lbmFibGVEcmlmdFxuICAgICAgICA/IDAuNDIgKiB0aGlzLm1pc3Npb24uZHJpZnRTdHJlbmd0aFxuICAgICAgICA6IDAuMDg7XG4gICAgY29uc3QgZHJpZnRXYXZlID0gTWF0aC5zaW4odCAqIDIuMSkgKiBkcmlmdEFtcCArIE1hdGguY29zKHQgKiAxLjE1KSAqIGRyaWZ0QW1wICogMC41O1xuXG4gICAgLy8gSGlnaC1mcmVxdWVuY3kgc3RhdGljIG5vaXNlICsgZWxlY3Ryb2RlIGludGVyZmVyZW5jZVxuICAgIGNvbnN0IHN0YXRpY05vaXNlID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogKDAuMjggKyAodGhpcy5pbnRlcmZlcmVuY2UgLyAxMDApICogMC43NSk7XG5cbiAgICBjb25zdCByYXdWYWwgPSBNYXRoLm1heCgtMS4yLCBNYXRoLm1pbigxLjIsIG5ldXJhbFNwaWtlICsgZHJpZnRXYXZlICsgc3RhdGljTm9pc2UpKTtcblxuICAgIC8vIENsZWFuIGZpbHRlcmVkIHNpZ25hbCBzY2FsZXMgc21vb3RobHkgd2l0aCBjbGFyaXR5XG4gICAgY29uc3QgYyA9IHRoaXMuY2xhcml0eSAvIDEwMDtcbiAgICBjb25zdCByZXNpZHVhbE5vaXNlID0gKDEgLSBjKSAqIChkcmlmdFdhdmUgKiAwLjc1ICsgc3RhdGljTm9pc2UgKiAwLjk1KTtcbiAgICBjb25zdCBjbGVhblZhbCA9IE1hdGgubWF4KFxuICAgICAgLTEuMSxcbiAgICAgIE1hdGgubWluKDEuMSwgbmV1cmFsU3Bpa2UgKiAoMC4zNSArIGMgKiAwLjc1KSArIHJlc2lkdWFsTm9pc2UpXG4gICAgKTtcblxuICAgIHRoaXMucmF3V2F2ZVt0aGlzLndhdmVMZW5ndGggLSAxXSA9IHJhd1ZhbDtcbiAgICB0aGlzLmNsZWFuV2F2ZVt0aGlzLndhdmVMZW5ndGggLSAxXSA9IGNsZWFuVmFsO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgbWlzc2lvblRpdGxlOiB0aGlzLm1pc3Npb24udGl0bGUsXG4gICAgICBjbGFyaXR5OiB0aGlzLmNsYXJpdHksXG4gICAgICBwcml2YWN5OiB0aGlzLnByaXZhY3ksXG4gICAgICBpbnRlcmZlcmVuY2U6IE1hdGgucm91bmQodGhpcy5pbnRlcmZlcmVuY2UpLFxuICAgICAgcmVjYWxpYnJhdGluZzogdGhpcy5yZWNhbGlicmF0aW5nLFxuICAgICAgcGF1c2VkQnlNb2RhbDogdGhpcy5wYXVzZWRCeU1vZGFsLFxuICAgICAgbG93Q3V0SHo6IHRoaXMubG93Q3V0SHosXG4gICAgICBoaWdoQ3V0SHo6IHRoaXMuaGlnaEN1dEh6LFxuICAgICAgdGFyZ2V0TG93SHo6IHRoaXMudGFyZ2V0TG93SHosXG4gICAgICB0YXJnZXRIaWdoSHo6IHRoaXMudGFyZ2V0SGlnaEh6LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wcm9zdGhldGljLm54ICogMTAwMCkgLyAxMDAwLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvc3RoZXRpYy5ueSAqIDEwMDApIC8gMTAwMCxcbiAgICAgICAgZ3Jhc3Bpbmc6IHRoaXMucHJvc3RoZXRpYy5ncmFzcGluZyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdENhcmQsIENvbmNlcHRJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgc2lnbmFsX2ZpbHRlcjoge1xuICAgIGlkOiAnc2lnbmFsX2ZpbHRlcicsXG4gICAgdGFnOiAnVFVUT1JJQUwgMSBcdTIwMjIgU0lHTkFMLVRPLU5PSVNFIEZJTFRFUklORycsXG4gICAgdGl0bGU6ICdMaXN0ZW5pbmcgdG8gTW90b3ItQ29ydGV4IFNwaWtlcycsXG4gICAgYm9keTpcbiAgICAgICdZb3VyIGJyYWluIHNlbmRzIHRpbnkgZWxlY3RyaWNhbCBcInNwaWtlc1wiIHdoZW4geW91IHRoaW5rIGFib3V0IG1vdmluZyB5b3VyIGhhbmQuIE9uIHRoZSBvc2NpbGxvc2NvcGUsIHRoZXNlIGdvbGRlbiBzcGlrZXMgYXJlIG1peGVkIHdpdGggYmFja2dyb3VuZCBzdGF0aWMuIFNsaWRlIHRoZSBMT1ctQ1VUIGFuZCBISUdILUNVVCBjb250cm9scyBpbnRvIHRoZSBnbG93aW5nIGdyZWVuIHRhcmdldCBiYW5kcyB0byBpc29sYXRlIHRoZSBjbGVhbiBjeWFuIG1vdG9yIHNpZ25hbCEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICc8c3Ryb25nPlJlYWwtV29ybGQgRW5naW5lZXJpbmc6PC9zdHJvbmc+IE5ldXJvLWVuZ2luZWVycyB1c2UgYmFuZHBhc3MgZmlsdGVycyB0byBrZWVwIHJlYWwgbmV1cm9uIHNwaWtlcyAoYXJvdW5kIDIwMFx1MjAxMzYwMCBIeikgd2hpbGUgYmxvY2tpbmcgbG93LWZyZXF1ZW5jeSBydW1ibGUgYW5kIGhpZ2gtZnJlcXVlbmN5IGVsZWN0cm9uaWMgc3RhdGljLicsXG4gICAgZ2xvc3NhcnlTdW1tYXJ5OlxuICAgICAgJ0JhbmRwYXNzIGZpbHRlcmluZyByZW1vdmVzIHVud2FudGVkIGxvdyBhbmQgaGlnaCBmcmVxdWVuY2llcyBzbyBvbmx5IGNsZWFuIG5ldXJvbiBzcGlrZXMgcmVtYWluLicsXG4gIH0sXG4gIGRpcmVjdGlvbmFsX3JlYWNoOiB7XG4gICAgaWQ6ICdkaXJlY3Rpb25hbF9yZWFjaCcsXG4gICAgdGFnOiAnVFVUT1JJQUwgMiBcdTIwMjIgUFJPU1RIRVRJQyBDT05UUk9MJyxcbiAgICB0aXRsZTogJ01hcHBpbmcgVGhvdWdodCB0byBSb2JvdGljIE1vdGlvbicsXG4gICAgYm9keTpcbiAgICAgICdPbmNlIFNpZ25hbCBDbGFyaXR5IGlzIGFib3ZlIDY1JSwgdGhlIGRlY29kZXIgcmVhZHMgdGhlIHBhdGllbnRcXCdzIGRpcmVjdGlvbmFsIGludGVudCEgR3VpZGUgdGhlIFJvYm90aWMgSGFuZCBvbnRvIHRoZSBnbG93aW5nIHRhcmdldCBvYmplY3QgdXNpbmcgV0FTRCAvIEFycm93IEtleXMsIG9yIGJ5IGNsaWNraW5nICYgZHJhZ2dpbmcgaW5zaWRlIHRoZSBQcm9zdGhldGljIEFyZW5hLiBIb2xkIHN0ZWFkeSBvdmVyIHRoZSBvYmplY3QgdG8gZ3Jhc3AgaXQhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnPHN0cm9uZz5SZWFsLVdvcmxkIEVuZ2luZWVyaW5nOjwvc3Ryb25nPiBUaW55IGdyb3VwcyBvZiBtb3Rvci1jb3J0ZXggbmV1cm9ucyBmaXJlIGZhc3Rlc3QgZm9yIHNwZWNpZmljIGRpcmVjdGlvbnNcdTIwMTRsZWZ0LCByaWdodCwgdXAsIG9yIGRvd25cdTIwMTRhbGxvd2luZyBhIHJvYm90aWMgYXJtIHRvIG1vdmUgc21vb3RobHkganVzdCBieSBpbWFnaW5pbmcgdGhlIHJlYWNoLicsXG4gICAgZ2xvc3NhcnlTdW1tYXJ5OlxuICAgICAgJ0RpcmVjdGlvbmFsIGZpcmluZyBwYXR0ZXJucyB0cmFuc2xhdGUgbmV1cm9uIGFjdGl2aXR5IGludG8gc21vb3RoIDJELzNEIG1vdmVtZW50IGZvciBhIHJvYm90aWMgYXJtLicsXG4gIH0sXG4gIG11c2NsZV9kcmlmdDoge1xuICAgIGlkOiAnbXVzY2xlX2RyaWZ0JyxcbiAgICB0YWc6ICdORVcgSEFaQVJEIFx1MjAyMiBNVVNDTEUgRFJJRlQgQVJUSUZBQ1RTJyxcbiAgICB0aXRsZTogJ0ZpbHRlcmluZyBPdXQgTXVzY2xlIERyaWZ0JyxcbiAgICBib2R5OlxuICAgICAgJ05vdGljZSB0aGUgc2xvdywgd2F2eSB3b2JibGUgcHVzaGluZyB0aGUgZ29sZGVuIHdhdmVmb3JtIHVwIGFuZCBkb3duPyBUaGF0IGlzIGEgTXVzY2xlIERyaWZ0IEFydGlmYWN0XHUyMDE0YW4gaW52b2x1bnRhcnkgdHdpdGNoIG9yIG5lY2sgbW92ZW1lbnQgbmVhciB0aGUgc2Vuc29yLiBSYWlzZSB0aGUgTE9XLUNVVCBzbGlkZXIgdG8gdHJpbSBvdXQgc2xvdyB3YXZlcyBhbmQgcmVzdG9yZSBhIGNyaXNwLCBmbGF0IGJhc2VsaW5lIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJzxzdHJvbmc+UmVhbC1Xb3JsZCBFbmdpbmVlcmluZzo8L3N0cm9uZz4gRXZlbiBibGlua2luZyBvciBzaGlmdGluZyBwb3N0dXJlIGNyZWF0ZXMgbGFyZ2UgbG93LWZyZXF1ZW5jeSBlbGVjdHJpY2FsIHdhdmVzIHRoYXQgY2FuIGRyb3duIG91dCB0aW55IGJyYWluIHNwaWtlcyB1bmxlc3MgZmlsdGVyZWQgb3V0IGNsZWFubHkuJyxcbiAgICBnbG9zc2FyeVN1bW1hcnk6XG4gICAgICAnTXVzY2xlIGRyaWZ0IGFydGlmYWN0cyBhcmUgc2xvdyBlbGVjdHJpY2FsIHdhdmVzIGZyb20gaW52b2x1bnRhcnkgbW92ZW1lbnQgdGhhdCBhIExvdy1DdXQgZmlsdGVyIHJlbW92ZXMuJyxcbiAgfSxcbiAgYmlvY29tcGF0aWJpbGl0eToge1xuICAgIGlkOiAnYmlvY29tcGF0aWJpbGl0eScsXG4gICAgdGFnOiAnTkVXIENIQUxMRU5HRSBcdTIwMjIgQklPQ09NUEFUSUJJTElUWScsXG4gICAgdGl0bGU6ICdTdGFiaWxpemluZyBGbGV4aWJsZSBFbGVjdHJvZGUgTm9kZXMnLFxuICAgIGJvZHk6XG4gICAgICAnV2F0Y2ggdGhlIDNcdTAwRDczIEZsZXhpYmxlIEVsZWN0cm9kZSBBcnJheSBiZWxvdyB0aGUgb3NjaWxsb3Njb3BlISBJZiBhIG5vZGUgZ2xvd3Mgd2l0aCBhbiBBTUJFUiBXQVJOSU5HIFJJTkcsIHRpc3N1ZSBjb250YWN0IGhhcyBkcmlmdGVkLiBDbGljayBvciB0YXAgdGhlIGdsb3dpbmcgYW1iZXIgcGFkIHJpZ2h0IGF3YXkgdG8gcmUtc2VhdCBpdC4gSWYgaW50ZXJmZXJlbmNlIHNwaWtlcyB0b28gaGlnaCwgYSBSZWNhbGlicmF0aW9uIFBhdXNlIHdpbGwgcHJvdGVjdCB0aGUgZGVjb2RlciB1bnRpbCB5b3UgY2xpY2sgUmVjYWxpYnJhdGUhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnPHN0cm9uZz5SZWFsLVdvcmxkIEVuZ2luZWVyaW5nOjwvc3Ryb25nPiBSaWdpZCBtZXRhbCB3aXJlcyBjYW4gaXJyaXRhdGUgc29mdCBicmFpbiB0aXNzdWUuIE1vZGVybiBhcnJheXMgdXNlIHVsdHJhLXRoaW4gZmxleGlibGUgcG9seW1lcnMsIHlldCBlbmdpbmVlcnMgc3RpbGwgbW9uaXRvciBlYWNoIG1pY3JvLWVsZWN0cm9kZSBmb3IgaW1wZWRhbmNlIGRyaWZ0LicsXG4gICAgZ2xvc3NhcnlTdW1tYXJ5OlxuICAgICAgJ0Jpb2NvbXBhdGliaWxpdHkgbWVhbnMga2VlcGluZyBzb2Z0LCBmbGV4aWJsZSBlbGVjdHJvZGVzIHNhZmUgYW5kIHN0YWJsZSBpbiBsaXZpbmcgdGlzc3VlIG92ZXIgdGltZS4nLFxuICB9LFxuICBuZXVyYWxfcHJpdmFjeToge1xuICAgIGlkOiAnbmV1cmFsX3ByaXZhY3knLFxuICAgIHRhZzogJ05FVyBTWVNURU0gXHUyMDIyIE5FVVJBTCBQUklWQUNZJyxcbiAgICB0aXRsZTogJ0xvY2tpbmcgT24tRGV2aWNlIEVuY3J5cHRpb24nLFxuICAgIGJvZHk6XG4gICAgICAnQnJhaW4gc2lnbmFscyBhcmUgdGhlIG1vc3QgcGVyc29uYWwgZGF0YSBvbiBFYXJ0aCEgSW4gdGhlIGJvdHRvbS1yaWdodCBQcml2YWN5IFN0cmVhbSwgZW5jcnlwdGlvbiB0b2tlbnMgc2Nyb2xsIHRvd2FyZCB0aGUgY3lhbiBMb2NrIFpvbmUuIFRhcCB0aGUgbWF0Y2hpbmcgc3ltYm9sIGJ1dHRvbiAob3IgcHJlc3Mga2V5cyAxLCAyLCAzLCBvciA0KSB3aGVuIGEgdG9rZW4gZW50ZXJzIHRoZSBjeWFuIGJveCB0byBrZWVwIG5ldXJhbCBkYXRhIGVuY3J5cHRlZCBzdHJpY3RseSBvbi1kZXZpY2UuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnPHN0cm9uZz5SZWFsLVdvcmxkIEVuZ2luZWVyaW5nOjwvc3Ryb25nPiBFdGhpY2FsIGJyYWluLWNvbXB1dGVyIGludGVyZmFjZXMgcHJvY2VzcyBhbmQgZW5jcnlwdCByYXcgbmV1cmFsIHNwaWtlcyBsb2NhbGx5IG9uIHRoZSBwYXRpZW50XFwncyBvd24gd2VhcmFibGUgcHJvY2Vzc29yIHNvIHByaXZhdGUgdGhvdWdodHMgYXJlIG5ldmVyIHNlbnQgdW5wcm90ZWN0ZWQgdG8gdGhlIGNsb3VkLicsXG4gICAgZ2xvc3NhcnlTdW1tYXJ5OlxuICAgICAgJ09uLWRldmljZSBlbmNyeXB0aW9uIHNjcmFtYmxlcyBuZXVyYWwgZGF0YSBsb2NhbGx5IHNvIHByaXZhdGUgYnJhaW4gc2lnbmFscyBzdGF5IHN0cmljdGx5IHVuZGVyIHRoZSBwYXRpZW50XFwncyBjb250cm9sLicsXG4gIH0sXG4gIHRob3VnaHRfdHlwaW5nOiB7XG4gICAgaWQ6ICd0aG91Z2h0X3R5cGluZycsXG4gICAgdGFnOiAnU1RBR0UgMiBcdTIwMjIgUkVTVE9SSU5HIFNQRUVDSCcsXG4gICAgdGl0bGU6ICdUaG91Z2h0LVR5cGluZyBieSBNb3RvciBDb3J0ZXgnLFxuICAgIGJvZHk6XG4gICAgICAnTm93IGhlbHAgdGhlIHBhdGllbnQgdHlwZSB3b3JkcyBieSB0aG91Z2h0ISBLZWVwIFNpZ25hbCBDbGFyaXR5IGhpZ2ggYW5kIFByaXZhY3kgbG9ja2VkLiBXYXRjaCB3aGljaCBkaXJlY3Rpb24gKFVQLCBSSUdIVCwgRE9XTiwgTEVGVCkgZ2xvd3MgaW4gdGhlIFRob3VnaHQtVHlwaW5nIHJpbmdcdTIwMTR0YXAgdGhhdCBkaXJlY3Rpb24gKG9yIHByZXNzIFdBU0QgLyBBcnJvdyBLZXlzIC8gY2xpY2sgdGhlIGhpZ2hsaWdodGVkIGxldHRlcikgdG8gbG9jayBpbiBlYWNoIGxldHRlciEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICc8c3Ryb25nPlJlYWwtV29ybGQgRW5naW5lZXJpbmc6PC9zdHJvbmc+IFBhdGllbnRzIHdpdGggcGFyYWx5c2lzIHdobyBjYW5ub3Qgc3BlYWsgY2FuIGltYWdpbmUgaGFuZHdyaXRpbmcgb3IgbW92aW5nIGEgY3Vyc29yIHRvIHNlbGVjdCBsZXR0ZXJzLCB0eXBpbmcgZnVsbCBzZW50ZW5jZXMgdG8gdGFsayB3aXRoIGZhbWlseSBhbmQgZG9jdG9ycyBhZ2Fpbi4nLFxuICAgIGdsb3NzYXJ5U3VtbWFyeTpcbiAgICAgICdUaG91Z2h0LXR5cGluZyBkZWNvZGVzIGltYWdpbmVkIGhhbmQgb3IgY3Vyc29yIG1vdmVtZW50cyBpbnRvIGxldHRlcnMgYW5kIHNlbnRlbmNlcyB0byByZXN0b3JlIGNvbW11bmljYXRpb24uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX09SREVSOiBDb25jZXB0SWRbXSA9IFtcbiAgJ3NpZ25hbF9maWx0ZXInLFxuICAnZGlyZWN0aW9uYWxfcmVhY2gnLFxuICAnbXVzY2xlX2RyaWZ0JyxcbiAgJ2Jpb2NvbXBhdGliaWxpdHknLFxuICAnbmV1cmFsX3ByaXZhY3knLFxuICAndGhvdWdodF90eXBpbmcnLFxuXTtcbiIsICJpbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfQ0FSRFMsIENPTkNFUFRfT1JERVIgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBNSVNTSU9OUyB9IGZyb20gJy4uL2RhdGEvbWlzc2lvbnMnO1xuaW1wb3J0IHsgTmV1cmFsRGVjb2RlclNpbSwgUFJJVkFDWV9TWU1CT0xTIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IHNpbTogTmV1cmFsRGVjb2RlclNpbTtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogTGFiQXVkaW87XG5cbiAgLy8gQ29udGFpbmVyc1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZExheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sYXllcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBvdmVybGF5Q29uY2VwdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWNvbmNlcHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgb3ZlcmxheVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1zdW1tYXJ5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG92ZXJsYXlHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWdsb3NzYXJ5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGFsZXJ0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LWJhbm5lcicpITtcblxuICAvLyBUb3AgdGVsZW1ldHJ5XG4gIHByaXZhdGUgcmVhZG9ubHkgbWlzc2lvblRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi10YWcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG9iamVjdGl2ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmplY3RpdmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2xhcml0eUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItY2xhcml0eS1maWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNsYXJpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItY2xhcml0eS12YWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJpdmFjeUJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wcml2YWN5LWJveCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwcml2YWN5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wcml2YWN5LWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJpdmFjeVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRlci1wcml2YWN5LXZhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5SZWNhbGlicmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjYWxpYnJhdGUnKSE7XG5cbiAgLy8gRmlsdGVyIHNsaWRlcnNcbiAgcHJpdmF0ZSByZWFkb25seSBzbGlkZXJMb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWxvdycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVySGlnaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItaGlnaCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsTG93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1sb3cnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsSGlnaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGlnaCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0YXJnZXRMb3dNYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWxvdy1tYXJrZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGFyZ2V0SGlnaE1hcmtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtaGlnaC1tYXJrZXInKSE7XG5cbiAgLy8gUHJpdmFjeSBVSVxuICBwcml2YXRlIHJlYWRvbmx5IHByaXZhY3lBY3RpdmVVaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcml2YWN5LWFjdGl2ZS11aScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwcml2YWN5U3RhbmRieVVpID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByaXZhY3ktc3RhbmRieS11aScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwcml2YWN5VG9rZW5zTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpdmFjeS10b2tlbnMnKSE7XG5cbiAgLy8gQ29uY2VwdCBtb2RhbFxuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRSZWFsd29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQ29uY2VwdENvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LWNvbnRpbnVlJykhO1xuXG4gIC8vIFN1bW1hcnkgbW9kYWxcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5RXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWV5ZWJyb3cnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1kZXNjJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXRDbGFyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtY2xhcml0eScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0UHJpdmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXByaXZhY3knKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3VtbWFyeU5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktbmV4dCcpITtcblxuICAvLyBHbG9zc2FyeVxuICBwcml2YXRlIHJlYWRvbmx5IGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YXJ0R2FtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcblxuICBwcml2YXRlIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogTmV1cmFsRGVjb2RlclNpbSwgYXVkaW86IExhYkF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc3luY1N0YXRpY1VpKCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBDT05DRVBUX09SREVSKSB7XG4gICAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tpZF07XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYDxoND4ke2NhcmQudGl0bGV9PC9oND48cD4ke2NhcmQuZ2xvc3NhcnlTdW1tYXJ5fTwvcD5gO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnRHYW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3Bpa2VDaGltZSgpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRNaXNzaW9uKDApO1xuICAgICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyTG93LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVyTG93LnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldExvd0N1dCh2YWwpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayh2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJIaWdoLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVySGlnaC52YWx1ZSk7XG4gICAgICB0aGlzLnNpbS5zZXRIaWdoQ3V0KHZhbCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXJUaWNrKHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0ucmVjYWxpYnJhdGVBbGwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcua2V5LWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5rZXlJZHggPz8gJzAnKTtcbiAgICAgICAgdGhpcy5zaW0udHJ5UHJpdmFjeUtleShpZHgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRDb250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNwaWtlQ2hpbWUoKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB0aGlzLnN5bmNTdGF0aWNVaSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdW1tYXJ5TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNwaWtlQ2hpbWUoKTtcbiAgICAgIGlmICh0aGlzLnNpbS5taXNzaW9uSW5kZXggKyAxIDwgTUlTU0lPTlMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0TWlzc2lvbih0aGlzLnNpbS5taXNzaW9uSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2ltLnNjb3JlID0gMDtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnRNaXNzaW9uKDApO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT2ZmJyA6ICdTRlggT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2ltLm1hbnVhbFBhdXNlID0gdHJ1ZTtcbiAgICAgIHRoaXMub3ZlcmxheUdsb3NzYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLnNpbS5tYW51YWxQYXVzZSA9IGZhbHNlO1xuICAgICAgdGhpcy5vdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gU2ltIGV2ZW50IGhvb2tzXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdjb25jZXB0JywgKGlkOiBDb25jZXB0SWQpID0+IHtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHQoaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdhbWJlckFsZXJ0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QW1iZXJBbGVydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdyZWNhbGlicmF0ZURvbmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSZWNhbGlicmF0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdlbmNyeXB0TG9jaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVuY3J5cHRMb2NrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2VuY3J5cHRNaXNzJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RW5jcnlwdE1pc3MoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbigndGFyZ2V0Q29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXJnZXRTdWNjZXNzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2xldHRlckxvY2tlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUxldHRlckxvY2soKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignbWlzc2lvbkNvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWlzc2lvbkZhbmZhcmUoKTtcbiAgICAgIHRoaXMuc2hvd1N1bW1hcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2lkXTtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBjYXJkLnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsd29ybGQuaW5uZXJIVE1MID0gY2FyZC5yZWFsV29ybGQ7XG4gICAgdGhpcy5vdmVybGF5Q29uY2VwdC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdW1tYXJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLnNpbS5taXNzaW9uO1xuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnNpbS5taXNzaW9uSW5kZXggPj0gTUlTU0lPTlMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLnN1bW1hcnlFeWVicm93LnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdDTElOSUNBTCBUUklBTCBDT01QTEVURScgOiAnTUlTU0lPTiBDT01QTEVURSc7XG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUuaW5uZXJIVE1MID0gaXNGaW5hbFxuICAgICAgPyAnTmV1cm8tRW5naW5lZXIgPHNwYW4+Q2VydGlmaWVkITwvc3Bhbj4nXG4gICAgICA6IGAke20udGl0bGV9IDxzcGFuPkNvbXBsZXRlITwvc3Bhbj5gO1xuICAgIHRoaXMuc3VtbWFyeURlc2MudGV4dENvbnRlbnQgPSBtLmNvbXBsZXRpb25UZXh0O1xuICAgIHRoaXMuc3RhdENsYXJpdHkudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5hdmdDbGFyaXR5fSVgO1xuICAgIHRoaXMuc3RhdFByaXZhY3kudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLnByaXZhY3kpfSVgO1xuICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2NvcmV9YDtcbiAgICB0aGlzLmJ0blN1bW1hcnlOZXh0LnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdSZXBsYXkgQ2xpbmljYWwgVHJpYWwnIDogJ05leHQgTWlzc2lvbic7XG4gICAgdGhpcy5vdmVybGF5U3VtbWFyeS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc3luY1N0YXRpY1VpKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjcmVlbiA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICBjb25zdCBtID0gdGhpcy5zaW0ubWlzc2lvbjtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5vdmVybGF5U3VtbWFyeS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgc2NyZWVuICE9PSAnbWlzc2lvbl9jb21wbGV0ZScpO1xuXG4gICAgaWYgKCF0aGlzLnNpbS5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLm92ZXJsYXlDb25jZXB0LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLm1pc3Npb25UYWcudGV4dENvbnRlbnQgPSBtLnRhZztcbiAgICB0aGlzLm1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IG0udGl0bGU7XG5cbiAgICBpZiAobS5zdGFnZVR5cGUgPT09ICdjb21iaW5lZCcpIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlRWwudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnNpbS5hY3RpdmVTdWJTdGFnZSA9PT0gJ3Byb3N0aGV0aWMnXG4gICAgICAgICAgPyAnUGhhc2UgMTogR3VpZGUgUm9ib3RpYyBIYW5kIHRvIEN1cCAmIEJ1dHRvbidcbiAgICAgICAgICA6ICdQaGFzZSAyOiBUaG91Z2h0LVR5cGUgXCJJIENBTiBNT1ZFXCIgd2l0aCBQcml2YWN5IExvY2tlZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqZWN0aXZlRWwudGV4dENvbnRlbnQgPSBtLm9iamVjdGl2ZVRleHQ7XG4gICAgfVxuXG4gICAgdGhpcy5wcml2YWN5Qm94LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhbS5lbmFibGVQcml2YWN5KTtcbiAgICB0aGlzLnByaXZhY3lBY3RpdmVVaS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIW0uZW5hYmxlUHJpdmFjeSk7XG4gICAgdGhpcy5wcml2YWN5U3RhbmRieVVpLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBtLmVuYWJsZVByaXZhY3kpO1xuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYIE9mZicgOiAnU0ZYIE9uJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVGcmFtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICAvLyBTbGlkZXJzICYgdGFyZ2V0IG1hcmtlcnNcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJMb3cpIHtcbiAgICAgIHRoaXMuc2xpZGVyTG93LnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLmxvd0N1dEh6KTtcbiAgICB9XG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVySGlnaCkge1xuICAgICAgdGhpcy5zbGlkZXJIaWdoLnZhbHVlID0gU3RyaW5nKHRoaXMuc2ltLmhpZ2hDdXRIeik7XG4gICAgfVxuICAgIHRoaXMudmFsTG93LnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ubG93Q3V0SHp9IEh6YDtcbiAgICB0aGlzLnZhbEhpZ2gudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5oaWdoQ3V0SHp9IEh6YDtcblxuICAgIGNvbnN0IGxvd1BjdCA9ICh0aGlzLnNpbS50YXJnZXRMb3dIeiAvIDUwMCkgKiAxMDA7XG4gICAgY29uc3QgaGlnaFBjdCA9ICgodGhpcy5zaW0udGFyZ2V0SGlnaEh6IC0gMzAwKSAvIDcwMCkgKiAxMDA7XG4gICAgdGhpcy50YXJnZXRMb3dNYXJrZXIuc3R5bGUubGVmdCA9IGAke2xvd1BjdH0lYDtcbiAgICB0aGlzLnRhcmdldEhpZ2hNYXJrZXIuc3R5bGUubGVmdCA9IGAke2hpZ2hQY3R9JWA7XG5cbiAgICAvLyBDbGFyaXR5IG1ldGVyXG4gICAgY29uc3QgYyA9IHRoaXMuc2ltLmNsYXJpdHk7XG4gICAgdGhpcy5jbGFyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7Y30lYDtcbiAgICB0aGlzLmNsYXJpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7Y30lYDtcbiAgICB0aGlzLmNsYXJpdHlGaWxsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBjID49IDcyID8gJyMwNmQ2YTAnIDogYyA+PSA0NSA/ICcjZmZkMTY2JyA6ICcjZWY0NzZmJztcblxuICAgIC8vIFByaXZhY3kgbWV0ZXJcbiAgICBjb25zdCBwID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5wcml2YWN5KTtcbiAgICB0aGlzLnByaXZhY3lWYWwudGV4dENvbnRlbnQgPSBgJHtwfSVgO1xuICAgIHRoaXMucHJpdmFjeUZpbGwuc3R5bGUud2lkdGggPSBgJHtwfSVgO1xuICAgIHRoaXMucHJpdmFjeUZpbGwuc3R5bGUuYmFja2dyb3VuZENvbG9yID1cbiAgICAgIHAgPj0gNjUgPyAnIzA2ZDZhMCcgOiBwID49IDM1ID8gJyNmZmI3MDMnIDogJyNlZjQ3NmYnO1xuXG4gICAgLy8gU2NvcmVcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuXG4gICAgLy8gUmVjYWxpYnJhdGlvbiBhbGVydCBiYW5uZXJcbiAgICBjb25zdCBoYXNVbnN0YWJsZSA9IHRoaXMuc2ltLm5vZGVzLnNvbWUoKG4pID0+IG4udW5zdGFibGUpO1xuICAgIGNvbnN0IHNob3dBbGVydCA9IHRoaXMuc2ltLnJlY2FsaWJyYXRpbmcgfHwgKGhhc1Vuc3RhYmxlICYmIHRoaXMuc2ltLmludGVyZmVyZW5jZSA+IDQ1KTtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhc2hvd0FsZXJ0KTtcbiAgICBjb25zdCBhbGVydFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtdGV4dCcpO1xuICAgIGlmIChhbGVydFRleHQgJiYgc2hvd0FsZXJ0KSB7XG4gICAgICBhbGVydFRleHQudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5yZWNhbGlicmF0aW5nXG4gICAgICAgID8gJ1JFQ0FMSUJSQVRJT04gUEFVU0UhIFRhcCBhbWJlciBlbGVjdHJvZGUgbm9kZShzKSBvciBwcmVzcyBSZWNhbGlicmF0ZS4nXG4gICAgICAgIDogJ0VMRUNUUk9ERSBEUklGVCBERVRFQ1RFRCEgVGFwIHRoZSBnbG93aW5nIGFtYmVyIG5vZGUgdG8gc3RhYmlsaXplLic7XG4gICAgfVxuXG4gICAgLy8gUHJpdmFjeSBzdHJlYW0gdG9rZW5zXG4gICAgaWYgKHRoaXMuc2ltLm1pc3Npb24uZW5hYmxlUHJpdmFjeSkge1xuICAgICAgbGV0IGh0bWwgPSAnJztcbiAgICAgIGZvciAoY29uc3QgdG9rZW4gb2YgdGhpcy5zaW0ucHJpdmFjeVRva2Vucykge1xuICAgICAgICBjb25zdCBsZWZ0UGN0ID0gKHRva2VuLnggKiAxMDApLnRvRml4ZWQoMSk7XG4gICAgICAgIGNvbnN0IGluWm9uZSA9IHRva2VuLnggPj0gMC4wNCAmJiB0b2tlbi54IDw9IDAuMzA7XG4gICAgICAgIGh0bWwgKz0gYDxkaXYgY2xhc3M9XCJwcml2YWN5LXRva2VuJHtpblpvbmUgPyAnIGluLXpvbmUnIDogJyd9XCIgc3R5bGU9XCJsZWZ0OiR7bGVmdFBjdH0lXCI+JHtQUklWQUNZX1NZTUJPTFNbdG9rZW4uc3ltYm9sSW5kZXhdfTwvZGl2PmA7XG4gICAgICB9XG4gICAgICB0aGlzLnByaXZhY3lUb2tlbnNMYXllci5pbm5lckhUTUwgPSBodG1sO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgdGhpcy5vdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxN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
