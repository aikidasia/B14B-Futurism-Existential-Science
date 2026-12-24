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

  // ../tmp/pf-build-phaser-shim-OMNncX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OMNncX/phaser-global-shim.cjs"(exports, module) {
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

  // src/game/audio.ts
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "deep_heat_loops_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_geothermal.mp3",
        scan_ping: "assets/audio/scan_ping.wav",
        drill_hum: "assets/audio/drill_hum.wav",
        thermal_pulse: "assets/audio/thermal_pulse.wav",
        valve_hiss: "assets/audio/valve_hiss.wav",
        seismic_rumble: "assets/audio/seismic_rumble.wav",
        milestone_chime: "assets/audio/milestone_chime.wav",
        ui_click: "assets/audio/ui_click.wav",
        alert_ping: "assets/audio/alert_ping.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.05
      });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/game/GeothermalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/game/worldData.ts
  var WORLD_WIDTH = 2100;
  var WORLD_HEIGHT = 960;
  var SURFACE_Y = 240;
  var BOTTOM_Y = 920;
  var MAX_DEPTH_KM = 10;
  var SITE_POSITIONS = [
    { label: "Site A", x: 240 },
    { label: "Site B", x: 510 },
    { label: "Site C", x: 780 },
    { label: "Site D", x: 1050 },
    { label: "Site E", x: 1320 },
    { label: "Site F", x: 1590 },
    { label: "Site G", x: 1860 }
  ];
  var HOTSPOTS = [
    // Accessible shallow-to-mid warm granite pocket near Site C & D for great onboarding
    { x: 790, depthKm: 4.2, radiusX: 200, radiusKm: 1.9, bonusC: 82 },
    { x: 1310, depthKm: 4.6, radiusX: 210, radiusKm: 2, bonusC: 88 },
    // Deep superhot 7–10 km scalding granite chambers
    { x: 500, depthKm: 8.2, radiusX: 240, radiusKm: 2.3, bonusC: 128 },
    { x: 1050, depthKm: 8.8, radiusX: 260, radiusKm: 2.4, bonusC: 142 },
    { x: 1620, depthKm: 7.9, radiusX: 230, radiusKm: 2.2, bonusC: 124 },
    { x: 1870, depthKm: 9, radiusX: 220, radiusKm: 2.1, bonusC: 135 },
    // Cool slate pocket near Site A shallow
    { x: 240, depthKm: 3.5, radiusX: 180, radiusKm: 1.8, bonusC: -28 }
  ];
  var STRATA_LAYERS = [
    {
      name: "Topsoil & Glacial Till",
      startKm: 0,
      endKm: 1.5,
      baseColor: "#404c5c",
      accentColor: "#323c4a"
    },
    {
      name: "Sedimentary Sandstone",
      startKm: 1.5,
      endKm: 4,
      baseColor: "#5c4b47",
      accentColor: "#4d3d3a"
    },
    {
      name: "Basement Granite",
      startKm: 4,
      endKm: 7,
      baseColor: "#723d31",
      accentColor: "#5c2f27"
    },
    {
      name: "Scalding Deep Granite",
      startKm: 7,
      endKm: 10,
      baseColor: "#8d3921",
      accentColor: "#b94f1e"
    }
  ];
  function depthKmToY(depthKm) {
    const clamped = Math.max(0, Math.min(MAX_DEPTH_KM, depthKm));
    return SURFACE_Y + clamped / MAX_DEPTH_KM * (BOTTOM_Y - SURFACE_Y);
  }
  function getTemperatureAt(x, depthKm) {
    let temp = 12 + depthKm * 30.5;
    for (const h of HOTSPOTS) {
      const dx = (x - h.x) / h.radiusX;
      const dz = (depthKm - h.depthKm) / h.radiusKm;
      const distSq = dx * dx + dz * dz;
      if (distSq < 3.5) {
        temp += h.bonusC * Math.exp(-distSq * 1.45);
      }
    }
    return Math.max(8, Math.min(440, temp));
  }
  function tempToRgba(tempC, alpha) {
    const t = Math.max(0, Math.min(1, (tempC - 30) / 360));
    let r;
    let g;
    let b;
    if (t < 0.35) {
      const k = t / 0.35;
      r = Math.round(58 + k * (155 - 58));
      g = Math.round(108 + k * (102 - 108));
      b = Math.round(148 + k * (82 - 148));
    } else if (t < 0.7) {
      const k = (t - 0.35) / 0.35;
      r = Math.round(155 + k * (242 - 155));
      g = Math.round(102 + k * (148 - 102));
      b = Math.round(82 + k * (46 - 82));
    } else {
      const k = (t - 0.7) / 0.3;
      r = Math.round(242 + k * (255 - 242));
      g = Math.round(148 + k * (222 - 148));
      b = Math.round(46 + k * (112 - 46));
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
  }
  function createInitialSites() {
    return SITE_POSITIONS.map((pos, index) => {
      let peak = 0;
      for (let d = 2; d <= 9.5; d += 0.5) {
        peak = Math.max(peak, getTemperatureAt(pos.x, d));
      }
      return {
        index,
        label: pos.label,
        x: pos.x,
        scanned: false,
        scanning: false,
        scanProgress: 0,
        peakTempC: Math.round(peak),
        well: null
      };
    });
  }
  function createInitialFaults() {
    return [
      {
        id: "fault_west",
        siteIndex: 1,
        // Site B
        xTop: 485,
        xBottom: 555,
        depthStartKm: 2.2,
        depthEndKm: 9.2,
        active: false,
        tremorTimer: 0,
        discovered: false
      },
      {
        id: "fault_center",
        siteIndex: 3,
        // Site D
        xTop: 1085,
        xBottom: 1015,
        depthStartKm: 3,
        depthEndKm: 9.6,
        active: false,
        tremorTimer: 0,
        discovered: false
      },
      {
        id: "fault_east",
        siteIndex: 5,
        // Site F
        xTop: 1560,
        xBottom: 1630,
        depthStartKm: 2.5,
        depthEndKm: 9,
        active: false,
        tremorTimer: 0,
        discovered: false
      }
    ];
  }

  // src/data/education.ts
  var CONCEPT_CARDS = {
    thermal_gradient: {
      id: "thermal_gradient",
      kicker: "Step 1 \u2022 Subsurface Mapping",
      title: "Thermal Gradient",
      body: "Earth gets warmer the deeper you dig \u2014 roughly 25\u201335\xB0C hotter every kilometer! Some underground zones hide extra-hot granite pockets glowing bright amber on your scanner. Cooler slate-blue areas hold less heat.",
      realWorld: "Real-world connection: Geologists use seismic sensors and temperature probes to map underground rock layers before bringing in a drill rig."
    },
    closed_loop: {
      id: "closed_loop",
      kicker: "Step 2 \u2022 Clean Energy Loop",
      title: "Closed-Loop Deep Well",
      body: "Your drill just completed a closed-loop heat exchanger! Cool fluid travels down one pipe, absorbs heat from scalding rock, and rises back up glowing amber to warm homes and spin electric turbines \u2014 all without pumping underground water or burning fuel.",
      realWorld: 'Real-world connection: Because Earth\u2019s internal heat never turns off, deep closed-loop geothermal provides steady 24/7 "Baseload Power" even on freezing, windless winter nights.'
    },
    pressure_spike: {
      id: "pressure_spike",
      kicker: "Safety Alert \u2022 Fluid Physics",
      title: "Pressure Spike & Relief Valve",
      body: "Superheated fluid expands rapidly! When a well\u2019s pressure gauge flashes red, select the VALVE tool (or tap the glowing valve badge on the well) to safely vent excess steam and keep the pipes steady.",
      realWorld: "Real-world connection: Geothermal plants use pressure-relief valves and sensors\u2014just like a high-tech teapot whistle\u2014to keep deep heat loops running safely."
    },
    fault_line: {
      id: "fault_line",
      kicker: "Geology Alert \u2022 Crust Movement",
      title: "Shifting Fault Line",
      body: "A deep crack in the rock\u2014called a fault line\u2014just shifted! Drilling or running a well right through an active fault can cause tiny tremors and cut power output. Use the VALVE / MOVE tool to safely seal and relocate that well to a calmer site.",
      realWorld: "Real-world connection: Modern geothermal engineers monitor micro-seismic sensors continuously and avoid active tectonic faults to keep communities safe."
    },
    drill_alloys: {
      id: "drill_alloys",
      kicker: "Engineering Upgrade \u2022 Deep Crust",
      title: "Deep-Drill Bit Alloys & Millimeter-Wave",
      body: "Ordinary steel bits wear out in hard granite below 4.5 km. Open the UPGRADES lab to unlock Diamond-Tungsten Alloy bits (7.5 km) and Millimeter-Wave Gyrotron drills (10 km) that vaporize solid rock to reach 350\xB0C+ granite!",
      realWorld: "Real-world connection: Researchers are using millimeter-wave energy beams\u2014originally built for fusion labs\u2014to drill ultra-deep geothermal wells anywhere on Earth."
    },
    regional_interconnect: {
      id: "regional_interconnect",
      kicker: "Grid Milestone \u2022 Clean Future",
      title: "Regional Grid Interconnect",
      body: "Your geothermal wells now generate enough steady winter heat to help neighboring towns! Build the Regional Interconnect in the UPGRADES lab to share zero-carbon electricity and district heating across the whole valley.",
      realWorld: "Real-world connection: Interconnected regional grids balance winter heating demand across cities so clean baseload power reaches everyone reliably."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Baseload Power",
      definition: "Steady, round-the-clock electricity (24 hours a day, 7 days a week) that cities always need\u2014even when the sun isn\u2019t shining or the wind stops blowing."
    },
    {
      term: "Thermal Gradient",
      definition: "How quickly rock temperature increases as you go deeper underground. Deeper granite is much hotter than shallow soil."
    },
    {
      term: "Closed-Loop Well",
      definition: "A sealed underground pipe loop that circulates fluid through hot rock like a giant radiator, bringing heat to the surface with zero carbon emissions."
    },
    {
      term: "District Heating",
      definition: "Insulated underground pipes that carry warm water from a central geothermal station directly into neighborhood homes, schools, and libraries."
    },
    {
      term: "Fault Line",
      definition: "A fracture or crack between blocks of rock in Earth\u2019s crust. When rock shifts along a fault, it creates a seismic tremor."
    },
    {
      term: "Millimeter-Wave Drilling",
      definition: "Next-generation drilling that uses high-energy beams to melt and vaporize ultra-hard granite 5\u201310 km deep without wearing down metal drill bits."
    },
    {
      term: "Regional Interconnect",
      definition: "High-capacity power towers and insulated heat pipelines linking neighboring cities so they can share clean geothermal energy."
    }
  ];
  var UPGRADES = [
    {
      id: "alloy_bit",
      name: "Diamond-Tungsten Alloy Bit",
      cost: 170,
      maxDepthKm: 7.5,
      description: "Drills through hard basement granite down to 7.5 km (+45% drill speed)."
    },
    {
      id: "mmwave_drill",
      name: "Millimeter-Wave Gyrotron",
      cost: 340,
      maxDepthKm: 10,
      requires: "alloy_bit",
      description: "Beams vaporize solid granite down to 10.0 km for 350\xB0C+ superhot loops!"
    },
    {
      id: "district_pipes",
      name: "District Heating Network",
      cost: 140,
      description: "Insulated city heat loops boost every well\u2019s MW output by +25%."
    },
    {
      id: "seismic_dampers",
      name: "Smart Pressure & Seismic Dampers",
      cost: 200,
      description: "Reduces pressure spike buildup and halves seismic stress near faults."
    },
    {
      id: "regional_interconnect",
      name: "Regional Grid Interconnect",
      cost: 290,
      description: "Links neighboring winter towns (+40% credits/sec & unlocks Final Milestone)."
    }
  ];
  var MILESTONES = [
    {
      level: 1,
      title: "Milestone 1 / 3 \u2022 Winter Town",
      targetMw: 45,
      rewardCredits: 120,
      description: "Supply 45 MW of steady heat & power to Winter Town."
    },
    {
      level: 2,
      title: "Milestone 2 / 3 \u2022 Deep Granite City",
      targetMw: 105,
      rewardCredits: 180,
      description: "Upgrade drill bits & supply 105 MW during the winter cold snap."
    },
    {
      level: 3,
      title: "Milestone 3 / 3 \u2022 Regional Baseload",
      targetMw: 185,
      requiresInterconnect: true,
      rewardCredits: 250,
      description: "Build the Regional Interconnect & supply 185 MW zero-carbon baseload!"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      tag: "Tutorial 1 / 3 \u2022 Thermal Mapping",
      desktop: "Click any surface site marker (Sites A\u2013G) to deploy a Thermal Scanner and reveal underground heat.",
      touch: "Tap any surface site marker (Sites A\u2013G) to deploy a Thermal Scanner and reveal underground heat."
    },
    {
      tag: "Tutorial 2 / 3 \u2022 Closed-Loop Drilling",
      desktop: "Nice scan! Now select DRILL below and click your scanned site to drill a closed-loop heat well.",
      touch: "Nice scan! Now tap DRILL below and tap your scanned site to drill a closed-loop heat well."
    },
    {
      tag: "Tutorial 3 / 3 \u2022 Power the Winter City",
      desktop: "Your first heat loop is glowing! Scan hotter amber zones & drill more wells to reach 45 MW for Winter Town.",
      touch: "Your first heat loop is glowing! Scan hotter amber zones & drill more wells to reach 45 MW for Winter Town."
    }
  ];

  // src/game/GeothermalScene.ts
  var SCAN_COST = 20;
  var GeothermalScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    screen = "title";
    paused = false;
    // Simulation state
    sites = [];
    faults = [];
    credits = 240;
    carbonSavedTons = 0;
    supplyMw = 0;
    demandMw = 45;
    milestoneIndex = 0;
    victoryShown = false;
    activeTool = "scan";
    targetDepthKm = 4;
    ownedUpgrades = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    // 0: scan, 1: drill, 2: reach 45 MW, 3: done
    tutorialHidden = false;
    nextWellId = 1;
    simClock = 0;
    hudEmitAccum = 0;
    pressureEventCooldown = 14;
    faultShiftCooldown = 36;
    drillSoundAccum = 0;
    // Display objects
    skyTile;
    geologyImg;
    heatmapGraphics;
    faultGraphics;
    loopGraphics;
    fxGraphics;
    citySprites = [];
    interconnectPylon;
    siteMarkers = [];
    snowflakes = [];
    steamPuffs = [];
    // Camera drag & keyboard pan
    isDragging = false;
    dragMoved = false;
    dragStartX = 0;
    dragCamStartX = 0;
    cursors;
    keyA;
    keyD;
    panDir = 0;
    constructor() {
      super({ key: "GeothermalScene" });
    }
    bindAudio(audio) {
      this.audio = audio;
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.sites = createInitialSites();
      this.faults = createInitialFaults();
      this.credits = 240;
      this.carbonSavedTons = 0;
      this.supplyMw = 0;
      this.demandMw = MILESTONES[0].targetMw;
      this.milestoneIndex = 0;
      this.victoryShown = false;
      this.activeTool = "scan";
      this.targetDepthKm = 4;
      this.ownedUpgrades.clear();
      this.seenConcepts.clear();
      this.tutorialStep = 0;
      this.tutorialHidden = false;
      this.nextWellId = 1;
      this.simClock = 0;
      this.hudEmitAccum = 0;
      this.pressureEventCooldown = 13;
      this.faultShiftCooldown = 34;
      this.drillSoundAccum = 0;
      this.citySprites = [];
      this.siteMarkers = [];
      this.snowflakes = [];
      this.steamPuffs = [];
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragCamStartX = 0;
      this.panDir = 0;
    }
    preload() {
      this.load.image("sky_winter", "assets/backgrounds/sky_winter.png");
      this.load.image("drill_rig", "assets/sprites/drill_rig.png");
      this.load.image("probe_station", "assets/sprites/probe_station.png");
      this.load.image("interconnect_pylon", "assets/sprites/interconnect_pylon.png");
      this.load.spritesheet("city_buildings", "assets/sprites/city_buildings_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.skyTile = this.add.tileSprite(0, 0, WORLD_WIDTH, SURFACE_Y + 95, "sky_winter").setOrigin(0, 0).setTileScale(0.36, 0.36).setDepth(0);
      this.bakeGeologyTexture();
      this.geologyImg = this.add.image(0, 0, "geology_cutaway").setOrigin(0, 0).setDepth(2);
      const buildingLayout = [
        { x: 115, frame: 0, scale: 0.27 },
        { x: 375, frame: 1, scale: 0.25 },
        { x: 645, frame: 2, scale: 0.27 },
        { x: 915, frame: 0, scale: 0.28 },
        { x: 1185, frame: 1, scale: 0.26 },
        { x: 1455, frame: 2, scale: 0.27 },
        { x: 1725, frame: 0, scale: 0.26 },
        { x: 1985, frame: 1, scale: 0.25 }
      ];
      for (const b of buildingLayout) {
        const sp = this.add.sprite(b.x, SURFACE_Y + 6, "city_buildings", b.frame).setOrigin(0.5, 1).setScale(b.scale).setDepth(4);
        this.citySprites.push(sp);
      }
      this.interconnectPylon = this.add.image(1185, SURFACE_Y + 5, "interconnect_pylon").setOrigin(0.5, 1).setScale(0.52).setDepth(5).setVisible(false);
      this.heatmapGraphics = this.add.graphics().setDepth(3);
      this.faultGraphics = this.add.graphics().setDepth(6);
      this.loopGraphics = this.add.graphics().setDepth(7);
      this.fxGraphics = this.add.graphics().setDepth(12);
      this.createSiteMarkers();
      for (let i = 0; i < 65; i++) {
        this.snowflakes.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * (SURFACE_Y + 10),
          speedY: 16 + Math.random() * 24,
          driftX: -8 + Math.random() * 16,
          radius: 1.4 + Math.random() * 2.1,
          alpha: 0.35 + Math.random() * 0.55
        });
      }
      this.setupInput();
      this.applyCameraLayout(this.scale.width, this.scale.height);
      this.cameras.main.scrollX = Math.max(0, (WORLD_WIDTH - this.scale.width / this.cameras.main.zoom) * 0.45);
      this.scale.on("resize", this.onScaleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onScaleResize, this);
      });
      this.redrawWorld();
      this.emitHud();
    }
    bakeGeologyTexture() {
      const key = "geology_cutaway";
      if (this.textures.exists(key)) return;
      const canvasTex = this.textures.createCanvas(key, WORLD_WIDTH, WORLD_HEIGHT);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      ctx.fillStyle = "#e7eff8";
      ctx.fillRect(0, SURFACE_Y - 8, WORLD_WIDTH, 16);
      for (let i = 0; i < STRATA_LAYERS.length; i++) {
        const layer = STRATA_LAYERS[i];
        const yTop = depthKmToY(layer.startKm);
        const yBot = depthKmToY(layer.endKm);
        const grad = ctx.createLinearGradient(0, yTop, 0, yBot);
        grad.addColorStop(0, layer.baseColor);
        grad.addColorStop(1, layer.accentColor);
        ctx.beginPath();
        ctx.moveTo(0, yTop);
        for (let x = 0; x <= WORLD_WIDTH; x += 35) {
          const wave = i === 0 ? 0 : Math.sin(x * 8e-3 + i * 2.1) * 10 + Math.cos(x * 0.019 + i) * 5;
          ctx.lineTo(x, yTop + wave);
        }
        ctx.lineTo(WORLD_WIDTH, yBot + 24);
        ctx.lineTo(0, yBot + 24);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        for (let x = 0; x <= WORLD_WIDTH; x += 35) {
          const wave = i === 0 ? 0 : Math.sin(x * 8e-3 + i * 2.1) * 10 + Math.cos(x * 0.019 + i) * 5;
          if (x === 0) ctx.moveTo(x, yTop + wave);
          else ctx.lineTo(x, yTop + wave);
        }
        ctx.strokeStyle = i === 0 ? "#9ab3cc" : "rgba(20, 14, 16, 0.55)";
        ctx.lineWidth = i === 0 ? 3 : 2;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 224, 178, 0.06)";
        ctx.lineWidth = 2;
        for (let s = 0; s < 14; s++) {
          const sx = (s * 173 + i * 97) % (WORLD_WIDTH - 120) + 40;
          const sy = yTop + 20 + s * 59 % Math.max(24, yBot - yTop - 35);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 65 + s % 4 * 22, sy + Math.sin(s) * 4);
          ctx.stroke();
        }
      }
      const mantleGrad = ctx.createLinearGradient(0, BOTTOM_Y - 120, 0, WORLD_HEIGHT);
      mantleGrad.addColorStop(0, "rgba(245, 130, 42, 0.0)");
      mantleGrad.addColorStop(0.65, "rgba(245, 130, 42, 0.32)");
      mantleGrad.addColorStop(1, "rgba(255, 196, 86, 0.65)");
      ctx.fillStyle = mantleGrad;
      ctx.fillRect(0, BOTTOM_Y - 120, WORLD_WIDTH, WORLD_HEIGHT - (BOTTOM_Y - 120));
      ctx.font = "700 13px ChakraPetch, sans-serif";
      for (let km = 2; km <= 10; km += 2) {
        const y = depthKmToY(km);
        ctx.strokeStyle = "rgba(255, 232, 196, 0.14)";
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WORLD_WIDTH, y);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let lx = 55; lx < WORLD_WIDTH; lx += 520) {
          ctx.fillStyle = "rgba(18, 22, 32, 0.65)";
          ctx.fillRect(lx - 6, y - 16, 56, 20);
          ctx.fillStyle = "#f5d29c";
          ctx.fillText(`${km} km`, lx, y - 2);
        }
      }
      for (const layer of STRATA_LAYERS) {
        const midY = depthKmToY((layer.startKm + layer.endKm) * 0.5);
        for (let lx = 150; lx < WORLD_WIDTH; lx += 900) {
          ctx.fillStyle = "rgba(255, 240, 214, 0.34)";
          ctx.fillText(layer.name.toUpperCase(), lx, midY);
        }
      }
      canvasTex.refresh();
    }
    createSiteMarkers() {
      for (const site of this.sites) {
        const container = this.add.container(site.x, SURFACE_Y).setDepth(9);
        const ring = this.add.circle(0, 0, 22, 16098882, 0.22);
        ring.setStrokeStyle(2.5, 16765286, 0.9);
        const rigSprite = this.add.image(0, 4, "drill_rig").setOrigin(0.5, 1).setScale(0.42).setVisible(false);
        const probeSprite = this.add.image(0, 4, "probe_station").setOrigin(0.5, 1).setScale(0.26).setVisible(false);
        const label = this.add.text(0, -108, site.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          color: "#fff6e5",
          backgroundColor: "#161e2ecc",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 1);
        const badge = this.add.text(0, 16, "SCAN", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#1b140c",
          backgroundColor: "#ffd166",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0);
        container.add([ring, probeSprite, rigSprite, label, badge]);
        const hitZone = this.add.zone(site.x, SURFACE_Y - 20, 92, 140).setDepth(10).setInteractive({ useHandCursor: true });
        hitZone.on("pointerup", () => {
          if (!this.dragMoved && this.screen === "playing") {
            this.handleSiteInteraction(site.index);
          }
        });
        this.siteMarkers.push({ container, ring, label, badge, rigSprite, probeSprite });
      }
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlockAndStartBgm();
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragCamStartX = this.cameras.main.scrollX;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        if (Math.abs(dx) > 8) {
          this.dragMoved = true;
          this.cameras.main.scrollX = this.dragCamStartX - dx / this.cameras.main.zoom;
        }
      });
      this.input.on("pointerup", (pointer) => {
        const wasDrag = this.dragMoved;
        this.isDragging = false;
        if (!wasDrag && this.screen === "playing") {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          if (worldPt.y > SURFACE_Y + 40) {
            for (const site of this.sites) {
              if (site.well && Math.abs(worldPt.x - site.x) < 42) {
                if (site.well.pressureSpiking) {
                  this.ventWell(site.well.id);
                  return;
                }
                if (this.activeTool === "valve") {
                  this.handleSiteInteraction(site.index);
                  return;
                }
              }
            }
          }
        }
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
    }
    onScaleResize(gameSize) {
      this.applyCameraLayout(gameSize.width, gameSize.height);
    }
    applyCameraLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoomY = height / WORLD_HEIGHT;
      const zoom = import_phaser.default.Math.Clamp(zoomY, 0.58, 1.25);
      cam.setZoom(zoom);
      cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      const viewH = height / zoom;
      cam.scrollY = Math.max(0, (WORLD_HEIGHT - viewH) * 0.5);
    }
    // ---- Public API for HUD & window.game ----
    startMission() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("ui_click");
      this.screen = "playing";
      this.paused = false;
      this.emitHud();
    }
    restartMission() {
      this.audio?.play("ui_click");
      this.scene.restart();
      this.time.delayedCall(60, () => {
        this.startMission();
      });
    }
    setPaused(val) {
      this.paused = val;
    }
    setTool(tool) {
      this.activeTool = tool;
      this.audio?.play("ui_click", { volume: 0.45 });
      this.emitHud();
    }
    setTargetDepth(km) {
      this.targetDepthKm = import_phaser.default.Math.Clamp(km, 2, this.getMaxDepthKm());
      this.emitHud();
    }
    hideTutorial() {
      this.tutorialHidden = true;
      this.emitHud();
    }
    setPanDirection(dir) {
      this.panDir = dir;
    }
    focusSite(siteIndex) {
      const site = this.sites[siteIndex];
      if (!site) return;
      const cam = this.cameras.main;
      const targetScrollX = site.x - this.scale.width / cam.zoom * 0.5;
      cam.scrollX = import_phaser.default.Math.Clamp(targetScrollX, 0, Math.max(0, WORLD_WIDTH - this.scale.width / cam.zoom));
    }
    getMaxDepthKm() {
      if (this.ownedUpgrades.has("mmwave_drill")) return 10;
      if (this.ownedUpgrades.has("alloy_bit")) return 7.5;
      return 4.5;
    }
    getDrillCost(depthKm) {
      return Math.round(50 + depthKm * 12);
    }
    handleSiteInteraction(siteIndex) {
      const site = this.sites[siteIndex];
      if (!site) return false;
      if (site.well && site.well.pressureSpiking) {
        return this.ventWell(site.well.id);
      }
      if (this.activeTool === "scan") {
        if (!site.scanned && !site.scanning) {
          return this.scanSite(siteIndex);
        }
        if (site.scanned && !site.well) {
          this.activeTool = "drill";
          return this.drillSite(siteIndex, this.targetDepthKm);
        }
        this.eventsBus.emit("toast", `${site.label} is already mapped! Select DRILL to build a well.`);
        return false;
      }
      if (this.activeTool === "drill") {
        if (!site.scanned) {
          this.eventsBus.emit("toast", `Scan ${site.label} first to map its Thermal Gradient!`);
          return false;
        }
        return this.drillSite(siteIndex, this.targetDepthKm);
      }
      if (this.activeTool === "valve") {
        if (!site.well) {
          this.eventsBus.emit("toast", `No well at ${site.label} yet.`);
          return false;
        }
        if (site.well.pressure > 35) {
          return this.ventWell(site.well.id);
        }
        return this.relocateWell(site.well.id);
      }
      return false;
    }
    scanSite(siteIndex) {
      const site = this.sites[siteIndex];
      if (!site || site.scanned || site.scanning) return false;
      if (this.credits < SCAN_COST) {
        this.eventsBus.emit("toast", `Need $${SCAN_COST} credits to deploy a Thermal Scanner.`);
        return false;
      }
      this.credits -= SCAN_COST;
      site.scanning = true;
      site.scanProgress = 0;
      this.audio?.play("scan_ping");
      this.emitHud();
      return true;
    }
    drillSite(siteIndex, depthKm = this.targetDepthKm) {
      const site = this.sites[siteIndex];
      if (!site) return false;
      const clampedDepth = import_phaser.default.Math.Clamp(depthKm, 2, this.getMaxDepthKm());
      if (site.well) {
        if (site.well.drilling) return false;
        if (clampedDepth <= site.well.targetDepthKm + 0.2) {
          this.eventsBus.emit("toast", `Increase Target Depth above ${site.well.targetDepthKm.toFixed(1)} km to deepen ${site.label}.`);
          return false;
        }
        const upgradeCost = Math.round((clampedDepth - site.well.targetDepthKm) * 14);
        if (this.credits < upgradeCost) {
          this.eventsBus.emit("toast", `Need $${upgradeCost} credits to deepen ${site.label}.`);
          return false;
        }
        this.credits -= upgradeCost;
        site.well.targetDepthKm = clampedDepth;
        site.well.drilling = true;
        this.audio?.play("drill_hum");
        this.emitHud();
        return true;
      }
      const cost = this.getDrillCost(clampedDepth);
      if (this.credits < cost) {
        this.eventsBus.emit("toast", `Need $${cost} credits to drill to ${clampedDepth.toFixed(1)} km.`);
        return false;
      }
      this.credits -= cost;
      site.scanned = true;
      site.well = {
        id: this.nextWellId++,
        siteIndex,
        x: site.x,
        currentDepthKm: 0.4,
        targetDepthKm: clampedDepth,
        drilling: true,
        temperatureC: getTemperatureAt(site.x, 0.4),
        outputMw: 0,
        pressure: 20,
        pressureSpiking: false,
        seismicStress: 0,
        nearActiveFault: false,
        active: false,
        valveCooldown: 0
      };
      this.audio?.play("drill_hum");
      this.emitHud();
      return true;
    }
    ventWell(wellId) {
      const site = this.sites.find((s) => s.well?.id === wellId);
      if (!site || !site.well) return false;
      const well = site.well;
      well.pressure = 18;
      well.pressureSpiking = false;
      well.valveCooldown = 14;
      this.credits += 15;
      this.audio?.play("valve_hiss");
      this.spawnSteamPuffs(well.x, SURFACE_Y - 12, 12);
      this.eventsBus.emit("toast", `Pressure vented on ${site.label}! +$15 safety bonus.`);
      this.emitHud();
      return true;
    }
    relocateWell(wellId) {
      const site = this.sites.find((s) => s.well?.id === wellId);
      if (!site || !site.well) return false;
      const refund = Math.round(this.getDrillCost(site.well.targetDepthKm) * 0.75);
      this.credits += refund;
      site.well = null;
      this.audio?.play("valve_hiss", { rate: 0.85 });
      this.spawnSteamPuffs(site.x, SURFACE_Y - 10, 8);
      this.eventsBus.emit(
        "toast",
        `Sealed & relocated ${site.label} (+$${refund} salvaged). Drill a calmer site!`
      );
      this.emitHud();
      return true;
    }
    buyUpgrade(upgradeId) {
      if (this.ownedUpgrades.has(upgradeId)) return false;
      const def = UPGRADES.find((u) => u.id === upgradeId);
      if (!def) return false;
      if (def.requires && !this.ownedUpgrades.has(def.requires)) return false;
      if (this.credits < def.cost) {
        this.eventsBus.emit("toast", `Need $${def.cost} credits for ${def.name}.`);
        return false;
      }
      this.credits -= def.cost;
      this.ownedUpgrades.add(upgradeId);
      if (def.maxDepthKm && this.targetDepthKm < def.maxDepthKm) {
        this.targetDepthKm = Math.min(def.maxDepthKm, this.targetDepthKm + 2.5);
      }
      if (upgradeId === "regional_interconnect") {
        this.interconnectPylon.setVisible(true);
      }
      this.audio?.play("milestone_chime");
      this.recomputeSupply();
      this.emitHud();
      return true;
    }
    triggerConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.eventsBus.emit("concept", id);
    }
    spawnSteamPuffs(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.steamPuffs.push({
          x: x + (Math.random() - 0.5) * 16,
          y,
          vx: (Math.random() - 0.5) * 32,
          vy: -35 - Math.random() * 45,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          radius: 6 + Math.random() * 8
        });
      }
    }
    // ---- Main Phaser Update & Deterministic Simulation ----
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      let move = this.panDir;
      if (this.cursors?.left.isDown || this.keyA?.isDown) move -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) move += 1;
      if (move !== 0) {
        this.cameras.main.scrollX += move * 420 * dt;
      }
      this.updateAmbientParticles(dt);
      if (this.screen === "playing" && !this.paused) {
        this.stepSimulation(dt);
      }
      this.redrawWorld();
    }
    stepSimulation(dt) {
      this.simClock += dt;
      let anyDrilling = false;
      for (const site of this.sites) {
        if (site.scanning) {
          site.scanProgress += dt * 0.72;
          if (site.scanProgress >= 1) {
            site.scanProgress = 1;
            site.scanning = false;
            site.scanned = true;
            const fault = this.faults.find((f) => f.siteIndex === site.index);
            if (fault) fault.discovered = true;
            this.audio?.play("thermal_pulse", { volume: 0.5 });
            if (this.tutorialStep === 0) {
              this.tutorialStep = 1;
              this.activeTool = "drill";
              this.triggerConcept("thermal_gradient");
            }
            this.emitHud();
          }
        }
        const well = site.well;
        if (!well) continue;
        if (well.drilling) {
          anyDrilling = true;
          const speedMult = this.ownedUpgrades.has("mmwave_drill") ? 1.9 : this.ownedUpgrades.has("alloy_bit") ? 1.45 : 1;
          well.currentDepthKm = Math.min(well.targetDepthKm, well.currentDepthKm + dt * 1.15 * speedMult);
          well.temperatureC = getTemperatureAt(well.x, well.currentDepthKm);
          if (well.currentDepthKm >= well.targetDepthKm) {
            well.drilling = false;
            well.active = true;
            this.audio?.play("thermal_pulse");
            if (this.tutorialStep <= 1) {
              this.tutorialStep = 2;
              this.triggerConcept("closed_loop");
            }
            this.emitHud();
          }
        }
        if (well.active) {
          if (well.valveCooldown > 0) {
            well.valveCooldown = Math.max(0, well.valveCooldown - dt);
          }
          const fault = this.faults.find((f) => f.siteIndex === site.index && f.active);
          well.nearActiveFault = Boolean(fault && well.currentDepthKm >= fault.depthStartKm);
          if (well.nearActiveFault) {
            const damper = this.ownedUpgrades.has("seismic_dampers") ? 0.5 : 1;
            well.seismicStress = Math.min(100, well.seismicStress + dt * 6.5 * damper);
          } else {
            well.seismicStress = Math.max(0, well.seismicStress - dt * 10);
          }
          if (well.pressureSpiking) {
            const damper = this.ownedUpgrades.has("seismic_dampers") ? 0.65 : 1;
            well.pressure = Math.min(100, well.pressure + dt * 4.5 * damper);
          } else {
            well.pressure = Math.max(20, well.pressure - dt * 3);
          }
        }
      }
      if (anyDrilling) {
        this.drillSoundAccum += dt;
        if (this.drillSoundAccum >= 0.45) {
          this.drillSoundAccum = 0;
          this.audio?.play("drill_hum", { volume: 0.35 });
        }
      }
      const activeWells = this.sites.map((s) => s.well).filter((w) => Boolean(w && w.active));
      if (activeWells.length >= 1) {
        this.pressureEventCooldown -= dt;
        const alreadySpiking = activeWells.some((w) => w.pressureSpiking);
        if (this.pressureEventCooldown <= 0 && !alreadySpiking) {
          const eligible = activeWells.filter((w) => w.valveCooldown <= 0);
          if (eligible.length > 0) {
            const pick = eligible[Math.floor(this.simClock * 7) % eligible.length];
            pick.pressureSpiking = true;
            pick.pressure = 76;
            this.pressureEventCooldown = this.ownedUpgrades.has("seismic_dampers") ? 32 : 22;
            this.audio?.play("alert_ping");
            this.triggerConcept("pressure_spike");
            this.emitHud();
          }
        }
      }
      if (activeWells.length >= 2 || this.milestoneIndex >= 1) {
        this.faultShiftCooldown -= dt;
        if (this.faultShiftCooldown <= 0) {
          this.faultShiftCooldown = 38;
          for (const f of this.faults) f.active = false;
          const nearWellFault = this.faults.find((f) => this.sites[f.siteIndex]?.well?.active);
          const chosen = nearWellFault ?? this.faults[Math.floor(this.simClock) % this.faults.length];
          chosen.active = true;
          chosen.discovered = true;
          chosen.tremorTimer = 1.6;
          this.cameras.main.shake(550, 6e-3);
          this.audio?.play("seismic_rumble");
          this.triggerConcept("fault_line");
          this.emitHud();
        }
      }
      for (const f of this.faults) {
        if (f.tremorTimer > 0) f.tremorTimer = Math.max(0, f.tremorTimer - dt);
      }
      this.recomputeSupply();
      const incomeMult = this.ownedUpgrades.has("regional_interconnect") ? 1.4 : 1;
      const creditsPerSec = (2.2 + this.supplyMw * 0.22) * incomeMult;
      this.credits += creditsPerSec * dt;
      this.carbonSavedTons += this.supplyMw * 0.18 * dt;
      this.checkMilestones();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.15) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }
    recomputeSupply() {
      let total = 0;
      const heatMult = this.ownedUpgrades.has("district_pipes") ? 1.25 : 1;
      for (const site of this.sites) {
        const well = site.well;
        if (!well || !well.active) continue;
        const baseMw = Math.max(4, (well.temperatureC - 40) * 0.145);
        let penalty = 1;
        if (well.pressureSpiking && well.pressure > 85) penalty *= 0.65;
        if (well.nearActiveFault) penalty *= 0.55;
        well.outputMw = Math.round(baseMw * heatMult * penalty);
        total += well.outputMw;
      }
      this.supplyMw = Math.round(total);
    }
    checkMilestones() {
      const current = MILESTONES[this.milestoneIndex];
      if (!current) return;
      this.demandMw = current.targetMw;
      const interconnectOk = !current.requiresInterconnect || this.ownedUpgrades.has("regional_interconnect");
      if (this.supplyMw >= current.targetMw && interconnectOk) {
        this.credits += current.rewardCredits;
        this.audio?.play("milestone_chime");
        if (this.tutorialStep < 3) this.tutorialStep = 3;
        this.eventsBus.emit("milestone", current.level, current.title, current.rewardCredits);
        this.milestoneIndex += 1;
        if (this.milestoneIndex === 1) {
          this.demandMw = MILESTONES[1].targetMw;
          this.triggerConcept("drill_alloys");
        } else if (this.milestoneIndex === 2) {
          this.demandMw = MILESTONES[2].targetMw;
          this.triggerConcept("regional_interconnect");
        } else if (this.milestoneIndex >= MILESTONES.length && !this.victoryShown) {
          this.victoryShown = true;
          this.screen = "victory";
          this.eventsBus.emit("victory", {
            supplyMw: this.supplyMw,
            carbonSavedTons: Math.round(this.carbonSavedTons),
            wellCount: this.sites.filter((s) => Boolean(s.well)).length
          });
        }
        this.emitHud();
      }
    }
    updateAmbientParticles(dt) {
      for (const s of this.snowflakes) {
        s.y += s.speedY * dt;
        s.x += s.driftX * dt;
        if (s.y > SURFACE_Y + 4) {
          s.y = -4;
          s.x = Math.random() * WORLD_WIDTH;
        }
        if (s.x < 0) s.x += WORLD_WIDTH;
        if (s.x > WORLD_WIDTH) s.x -= WORLD_WIDTH;
      }
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const p = this.steamPuffs[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += dt * 10;
        if (p.life >= p.maxLife) {
          this.steamPuffs.splice(i, 1);
        }
      }
    }
    // ---- Dynamic Cutaway Rendering ----
    redrawWorld() {
      const hm = this.heatmapGraphics;
      const fg = this.faultGraphics;
      const lg = this.loopGraphics;
      const fx = this.fxGraphics;
      hm.clear();
      fg.clear();
      lg.clear();
      fx.clear();
      const isTitle = this.screen === "title";
      for (const site of this.sites) {
        const revealAlpha = isTitle ? 0.24 : site.scanned ? 0.52 : site.scanning ? site.scanProgress * 0.48 : 0;
        if (revealAlpha > 0.02) {
          const colW = 248;
          const leftX = site.x - colW * 0.5;
          const maxScanKm = site.scanning ? site.scanProgress * MAX_DEPTH_KM : MAX_DEPTH_KM;
          const stepKm = 0.22;
          for (let d = 0.4; d < maxScanKm; d += stepKm) {
            const temp = getTemperatureAt(site.x, d);
            const y0 = depthKmToY(d);
            const y1 = depthKmToY(Math.min(MAX_DEPTH_KM, d + stepKm + 0.05));
            const color = this.parseRgbaToHex(tempToRgba(temp, 1));
            hm.fillStyle(color, revealAlpha * (0.36 + 0.64 * (d / MAX_DEPTH_KM)));
            hm.fillRect(leftX + 14, y0, colW - 28, y1 - y0 + 1);
            if (temp >= 230) {
              const glowAlpha = Math.min(0.45, (temp - 230) / 180 * revealAlpha * 0.85);
              hm.fillStyle(16765286, glowAlpha);
              hm.fillEllipse(site.x, (y0 + y1) * 0.5, colW - 60, (y1 - y0) * 2.2);
            }
          }
        }
        if (site.scanning) {
          const sweepY = depthKmToY(site.scanProgress * MAX_DEPTH_KM);
          fx.lineStyle(3, 5689313, 0.9);
          fx.beginPath();
          fx.moveTo(site.x - 95, sweepY);
          fx.lineTo(site.x + 95, sweepY);
          fx.strokePath();
          fx.fillStyle(5689313, 0.16);
          fx.fillTriangle(site.x, SURFACE_Y, site.x - 95, sweepY, site.x + 95, sweepY);
        }
      }
      for (const f of this.faults) {
        if (!f.discovered && !f.active && !isTitle) continue;
        const yStart = depthKmToY(f.depthStartKm);
        const yEnd = depthKmToY(f.depthEndKm);
        const pulse = f.active ? 0.7 + 0.3 * Math.sin(this.simClock * 10) : 0.45;
        const color = f.active ? 16731469 : 14262363;
        fg.lineStyle(f.active ? 5 : 2.5, color, pulse);
        fg.beginPath();
        const segments = 8;
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const px = import_phaser.default.Math.Linear(f.xTop, f.xBottom, t) + (i % 2 === 0 ? -9 : 9);
          const py = import_phaser.default.Math.Linear(yStart, yEnd, t);
          if (i === 0) fg.moveTo(px, py);
          else fg.lineTo(px, py);
        }
        fg.strokePath();
        if (f.active) {
          fg.lineStyle(12, 16731469, 0.18 * pulse);
          fg.strokePath();
        }
      }
      const tFlow = this.simClock * 1.4;
      for (let i = 0; i < this.sites.length; i++) {
        const site = this.sites[i];
        const marker = this.siteMarkers[i];
        const well = site.well;
        marker.probeSprite.setVisible(site.scanning);
        marker.rigSprite.setVisible(Boolean(well));
        if (well) {
          const yEnd = depthKmToY(well.currentDepthKm);
          const loopHalfW = 14;
          lg.lineStyle(34, 1251104, 0.72);
          lg.beginPath();
          lg.moveTo(well.x, SURFACE_Y + 4);
          lg.lineTo(well.x, yEnd);
          lg.strokePath();
          lg.lineStyle(5, 5689313, 0.92);
          lg.beginPath();
          lg.moveTo(well.x - loopHalfW, SURFACE_Y + 6);
          lg.lineTo(well.x - loopHalfW, yEnd - 12);
          lg.strokePath();
          const heatGlow = well.active ? 16762967 : 14716485;
          lg.lineStyle(7, heatGlow, 0.95);
          lg.beginPath();
          lg.arc(well.x, yEnd - 12, loopHalfW, Math.PI, 0, true);
          lg.strokePath();
          lg.lineStyle(6, heatGlow, 0.95);
          lg.beginPath();
          lg.moveTo(well.x + loopHalfW, yEnd - 12);
          lg.lineTo(well.x + loopHalfW, SURFACE_Y + 6);
          lg.strokePath();
          if (well.active) {
            const auraR = 26 + Math.sin(this.simClock * 4 + well.id) * 4;
            lg.fillStyle(16758531, 0.22);
            lg.fillCircle(well.x, yEnd - 8, auraR);
            const numBeads = Math.max(3, Math.floor(well.currentDepthKm * 1.4));
            for (let b = 0; b < numBeads; b++) {
              const pDown = (tFlow + b / numBeads) % 1;
              const yDown = import_phaser.default.Math.Linear(SURFACE_Y + 12, yEnd - 14, pDown);
              fx.fillStyle(9494767, 0.95);
              fx.fillCircle(well.x - loopHalfW, yDown, 3.3);
              const pUp = (tFlow + b / numBeads + 0.5) % 1;
              const yUp = import_phaser.default.Math.Linear(yEnd - 14, SURFACE_Y + 12, pUp);
              fx.fillStyle(16769154, 0.98);
              fx.fillCircle(well.x + loopHalfW, yUp, 4);
            }
            lg.lineStyle(4, 16098882, 0.72);
            lg.beginPath();
            lg.moveTo(well.x - 95, SURFACE_Y + 2);
            lg.lineTo(well.x + 95, SURFACE_Y + 2);
            lg.strokePath();
          } else if (well.drilling) {
            const sparkColor = this.ownedUpgrades.has("mmwave_drill") ? 5689313 : 16765286;
            fx.fillStyle(sparkColor, 0.9);
            fx.fillCircle(well.x, yEnd, 8 + Math.sin(this.simClock * 24) * 3);
          }
          if (well.pressureSpiking) {
            const flash = Math.sin(this.simClock * 12) > 0;
            marker.ring.setFillStyle(16731469, flash ? 0.55 : 0.22);
            marker.ring.setStrokeStyle(3, 16765286, 1);
            marker.badge.setText("VENT VALVE!");
            marker.badge.setStyle({ backgroundColor: "#ff4d4d", color: "#ffffff" });
          } else if (well.nearActiveFault) {
            marker.ring.setFillStyle(16743168, 0.45);
            marker.ring.setStrokeStyle(3, 16731469, 1);
            marker.badge.setText("FAULT RISK!");
            marker.badge.setStyle({ backgroundColor: "#ff7b00", color: "#1b1108" });
          } else if (well.drilling) {
            marker.ring.setFillStyle(16098882, 0.25);
            marker.ring.setStrokeStyle(2.5, 16765286, 0.9);
            marker.badge.setText(`${well.currentDepthKm.toFixed(1)} km`);
            marker.badge.setStyle({ backgroundColor: "#f5a642", color: "#1a120a" });
          } else {
            marker.ring.setFillStyle(4906624, 0.2);
            marker.ring.setStrokeStyle(2.5, 4906624, 0.9);
            marker.badge.setText(`${well.outputMw} MW \u2022 ${Math.round(well.temperatureC)}\xB0C`);
            marker.badge.setStyle({ backgroundColor: "#22c55e", color: "#0d1b12" });
          }
        } else if (site.scanning) {
          marker.ring.setFillStyle(5689313, 0.3);
          marker.ring.setStrokeStyle(2.5, 5689313, 1);
          marker.badge.setText(`SCAN ${Math.round(site.scanProgress * 100)}%`);
          marker.badge.setStyle({ backgroundColor: "#56cfe1", color: "#0f172a" });
        } else if (site.scanned) {
          marker.ring.setFillStyle(16098882, 0.28);
          marker.ring.setStrokeStyle(2.5, 16765286, 0.95);
          const tempAtTarget = Math.round(getTemperatureAt(site.x, this.targetDepthKm));
          marker.badge.setText(`DRILL (${tempAtTarget}\xB0C)`);
          marker.badge.setStyle({ backgroundColor: "#ffd166", color: "#1b140c" });
        } else {
          marker.ring.setFillStyle(5689313, 0.18);
          marker.ring.setStrokeStyle(2, 9494767, 0.85);
          marker.badge.setText("SCAN $20");
          marker.badge.setStyle({ backgroundColor: "#1e293b", color: "#e2e8f0" });
        }
      }
      for (const s of this.snowflakes) {
        fx.fillStyle(15791871, s.alpha);
        fx.fillCircle(s.x, s.y, s.radius);
      }
      for (const p of this.steamPuffs) {
        const a = Math.max(0, 1 - p.life / p.maxLife) * 0.72;
        fx.fillStyle(16777215, a);
        fx.fillCircle(p.x, p.y, p.radius);
      }
      const warmRatio = Math.min(1, this.supplyMw / Math.max(1, this.demandMw));
      const tintColor = import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        import_phaser.default.Display.Color.ValueToColor(11454696),
        import_phaser.default.Display.Color.ValueToColor(16777215),
        100,
        Math.round(warmRatio * 100)
      );
      const hexTint = import_phaser.default.Display.Color.GetColor(tintColor.r, tintColor.g, tintColor.b);
      for (const sp of this.citySprites) {
        sp.setTint(hexTint);
      }
    }
    parseRgbaToHex(rgba) {
      const m = rgba.match(/\d+/g);
      if (!m || m.length < 3) return 16098882;
      return (Number(m[0]) & 255) << 16 | (Number(m[1]) & 255) << 8 | Number(m[2]) & 255;
    }
    // ---- HUD Snapshot & Debug State ----
    getHudSnapshot() {
      const milestone = MILESTONES[Math.min(this.milestoneIndex, MILESTONES.length - 1)];
      const spikingSite = this.sites.find((s) => s.well?.pressureSpiking);
      const faultSite = this.sites.find((s) => s.well?.nearActiveFault);
      let activeAlert = null;
      if (spikingSite?.well) {
        activeAlert = {
          type: "pressure",
          wellId: spikingSite.well.id,
          siteIndex: spikingSite.index,
          message: `Pressure spike in ${spikingSite.label}! Vent the relief valve now.`,
          actionLabel: "Vent Valve"
        };
      } else if (faultSite?.well) {
        activeAlert = {
          type: "seismic",
          wellId: faultSite.well.id,
          siteIndex: faultSite.index,
          message: `Active fault tremor under ${faultSite.label}! Relocate well to calmer rock.`,
          actionLabel: "Relocate Well"
        };
      }
      return {
        screen: this.screen,
        supplyMw: this.supplyMw,
        demandMw: this.demandMw,
        credits: Math.floor(this.credits),
        carbonSavedTons: Math.floor(this.carbonSavedTons),
        milestoneIndex: this.milestoneIndex,
        milestoneTitle: this.milestoneIndex >= MILESTONES.length ? "All Milestones Complete!" : milestone.title,
        milestoneDesc: this.milestoneIndex >= MILESTONES.length ? "Region powered 24/7 by clean planetary heat loops!" : milestone.description,
        activeTool: this.activeTool,
        targetDepthKm: this.targetDepthKm,
        maxDepthKm: this.getMaxDepthKm(),
        drillCost: this.getDrillCost(this.targetDepthKm),
        ownedUpgrades: Array.from(this.ownedUpgrades),
        tutorialStep: this.tutorialStep,
        tutorialHidden: this.tutorialHidden,
        activeAlert,
        muted: this.audio ? this.audio.isMuted() : false,
        wellCount: this.sites.filter((s) => Boolean(s.well)).length,
        scannedCount: this.sites.filter((s) => s.scanned).length
      };
    }
    emitHud() {
      this.eventsBus.emit("hud", this.getHudSnapshot());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    latestSnapshot = null;
    // DOM references
    titleScreen = document.getElementById("title-screen");
    uiLayer = document.getElementById("ui-layer");
    btnStart = document.getElementById("btn-start-game");
    hudSupply = document.getElementById("hud-supply");
    hudDemand = document.getElementById("hud-demand");
    hudSupplyBar = document.getElementById("hud-supply-bar");
    hudCredits = document.getElementById("hud-credits");
    hudCarbon = document.getElementById("hud-carbon");
    hudMilestoneTag = document.getElementById("hud-milestone-tag");
    hudMilestoneText = document.getElementById("hud-milestone-text");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnPanLeft = document.getElementById("btn-pan-left");
    btnPanRight = document.getElementById("btn-pan-right");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialMsg = document.getElementById("tutorial-msg");
    btnTutorialSkip = document.getElementById("btn-tutorial-skip");
    alertBanner = document.getElementById("alert-banner");
    alertMsg = document.getElementById("alert-msg");
    btnAlertAction = document.getElementById("btn-alert-action");
    depthSelector = document.getElementById("depth-selector");
    depthSlider = document.getElementById("depth-slider");
    depthReadout = document.getElementById("depth-readout");
    drillCostReadout = document.getElementById("drill-cost-readout");
    conceptModal = document.getElementById("concept-modal");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    upgradesModal = document.getElementById("upgrades-modal");
    upgradeList = document.getElementById("upgrade-list");
    btnUpgradesClose = document.getElementById("btn-upgrades-close");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    victoryModal = document.getElementById("victory-modal");
    victorySummary = document.getElementById("victory-summary");
    btnVictoryContinue = document.getElementById("btn-victory-continue");
    btnVictoryRestart = document.getElementById("btn-victory-restart");
    toolButtons = [];
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.toolButtons = Array.from(document.querySelectorAll(".tool-btn[data-tool]"));
      this.populateGlossary();
      this.bindDomEvents();
      this.bindSceneEvents();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const div = document.createElement("div");
        div.className = "glossary-term";
        div.innerHTML = `<strong>${entry.term}</strong><p>${entry.definition}</p>`;
        this.glossaryList.appendChild(div);
      }
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        this.scene.startMission();
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          if (tool) this.scene.setTool(tool);
        });
      }
      this.depthSlider.addEventListener("input", () => {
        this.scene.setTargetDepth(parseFloat(this.depthSlider.value));
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
      this.btnTutorialSkip.addEventListener("click", () => {
        this.audio.play("ui_click", { volume: 0.4 });
        this.scene.hideTutorial();
      });
      this.btnAlertAction.addEventListener("click", () => {
        const alert = this.latestSnapshot?.activeAlert;
        if (!alert) return;
        this.scene.focusSite(alert.siteIndex);
        if (alert.type === "pressure") {
          this.scene.ventWell(alert.wellId);
        } else {
          this.scene.relocateWell(alert.wellId);
        }
      });
      const bindPan = (el, dir) => {
        const start = () => this.scene.setPanDirection(dir);
        const stop = () => this.scene.setPanDirection(0);
        el.addEventListener("pointerdown", start);
        el.addEventListener("pointerup", stop);
        el.addEventListener("pointerleave", stop);
        el.addEventListener("pointercancel", stop);
      };
      bindPan(this.btnPanLeft, -1);
      bindPan(this.btnPanRight, 1);
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.conceptModal.classList.add("hidden");
        this.scene.setPaused(false);
      });
      this.btnUpgrades.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.renderUpgrades();
        this.upgradesModal.classList.remove("hidden");
        this.scene.setPaused(true);
      });
      this.btnUpgradesClose.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.upgradesModal.classList.add("hidden");
        this.scene.setPaused(false);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.glossaryModal.classList.remove("hidden");
        this.scene.setPaused(true);
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.glossaryModal.classList.add("hidden");
        this.scene.setPaused(false);
      });
      this.btnVictoryContinue.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.victoryModal.classList.add("hidden");
        this.scene.setPaused(false);
      });
      this.btnVictoryRestart.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.scene.restartMission();
      });
      window.addEventListener("keydown", (e) => {
        if (this.latestSnapshot?.screen !== "playing") return;
        if (e.key === "1") this.scene.setTool("scan");
        else if (e.key === "2") this.scene.setTool("drill");
        else if (e.key === "3") this.scene.setTool("valve");
        else if (e.key.toLowerCase() === "m") {
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? "Muted" : "SFX On";
        }
      });
    }
    bindSceneEvents() {
      this.scene.eventsBus.on("hud", (snap) => this.renderHud(snap));
      this.scene.eventsBus.on("concept", (id) => this.showConceptModal(id));
      this.scene.eventsBus.on("milestone", (_level, title, reward) => {
        this.showToast(`${title} reached! +$${reward} credits!`);
      });
      this.scene.eventsBus.on("toast", (msg) => this.showToast(msg));
      this.scene.eventsBus.on("victory", (summary) => {
        this.victorySummary.textContent = `Amazing engineering! Your ${summary.wellCount} closed-loop geothermal wells now supply ${summary.supplyMw} MW of steady 24/7 zero-carbon power and have prevented ${summary.carbonSavedTons} tonnes of CO\u2082 emissions.`;
        this.victoryModal.classList.remove("hidden");
        this.scene.setPaused(true);
      });
    }
    renderHud(snap) {
      this.latestSnapshot = snap;
      if (snap.screen === "title") {
        this.titleScreen.classList.remove("hidden");
        this.uiLayer.classList.add("hidden");
        return;
      }
      this.titleScreen.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
      this.hudSupply.textContent = String(snap.supplyMw);
      this.hudDemand.textContent = String(snap.demandMw);
      const pct = Math.min(100, Math.round(snap.supplyMw / Math.max(1, snap.demandMw) * 100));
      this.hudSupplyBar.style.width = `${pct}%`;
      this.hudSupplyBar.classList.toggle("ok", pct >= 100);
      this.hudCredits.textContent = `$${snap.credits}`;
      this.hudCarbon.textContent = `${snap.carbonSavedTons} t`;
      this.hudMilestoneTag.textContent = snap.milestoneTitle;
      this.hudMilestoneText.textContent = snap.milestoneDesc;
      this.btnMute.textContent = snap.muted ? "Muted" : "SFX On";
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === snap.activeTool);
      }
      const showDepth = snap.activeTool === "drill";
      this.depthSelector.classList.toggle("hidden", !showDepth);
      this.depthSlider.max = String(snap.maxDepthKm);
      this.depthSlider.value = String(snap.targetDepthKm);
      this.depthReadout.textContent = `${snap.targetDepthKm.toFixed(1)} km`;
      this.drillCostReadout.textContent = `$${snap.drillCost}`;
      if (!snap.tutorialHidden && snap.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        this.tutorialStepTag.textContent = step.tag;
        this.tutorialMsg.textContent = this.isTouch ? step.touch : step.desktop;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      if (snap.activeAlert) {
        this.alertMsg.textContent = snap.activeAlert.message;
        this.btnAlertAction.textContent = snap.activeAlert.actionLabel;
        this.alertBanner.classList.remove("hidden");
      } else {
        this.alertBanner.classList.add("hidden");
      }
      if (!this.upgradesModal.classList.contains("hidden")) {
        this.renderUpgrades();
      }
    }
    showConceptModal(id) {
      const card = CONCEPT_CARDS[id];
      if (!card) return;
      this.conceptKicker.textContent = card.kicker;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealWorld.textContent = card.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.scene.setPaused(true);
    }
    renderUpgrades() {
      const snap = this.latestSnapshot;
      if (!snap) return;
      this.upgradeList.innerHTML = "";
      for (const u of UPGRADES) {
        const owned = snap.ownedUpgrades.includes(u.id);
        const missingReq = Boolean(u.requires && !snap.ownedUpgrades.includes(u.requires));
        const canAfford = snap.credits >= u.cost && !owned && !missingReq;
        const row = document.createElement("div");
        row.className = `upgrade-item${owned ? " owned" : ""}`;
        const info = document.createElement("div");
        info.className = "upgrade-info";
        info.innerHTML = `<h3>${u.name}</h3><p>${u.description}</p>`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = owned ? "btn-secondary" : "btn-primary";
        btn.style.fontSize = "13px";
        btn.style.padding = "8px 14px";
        btn.style.minHeight = "42px";
        btn.style.whiteSpace = "nowrap";
        if (owned) {
          btn.textContent = "Installed";
          btn.disabled = true;
        } else if (missingReq) {
          btn.textContent = "Locked";
          btn.disabled = true;
          btn.style.opacity = "0.5";
        } else {
          btn.textContent = `Buy $${u.cost}`;
          btn.disabled = !canAfford;
          if (!canAfford) btn.style.opacity = "0.55";
          btn.addEventListener("click", () => {
            this.scene.buyUpgrade(u.id);
            this.renderUpgrades();
          });
        }
        row.appendChild(info);
        row.appendChild(btn);
        this.upgradeList.appendChild(row);
      }
    }
    showToast(msg) {
      if (this.latestSnapshot && (this.latestSnapshot.tutorialHidden || this.latestSnapshot.tutorialStep >= TUTORIAL_STEPS.length)) {
        this.tutorialStepTag.textContent = "Mission Update";
        this.tutorialMsg.textContent = msg;
        this.tutorialBanner.classList.remove("hidden");
      }
    }
  };

  // src/main.ts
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
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new GameAudio();
    void audio.preload();
    const scene = new GeothermalScene();
    scene.bindAudio(audio);
    const hud = new HudController(scene, audio);
    void hud;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#141821",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            scene.setPaused(true);
          });
          canvas?.addEventListener("webglcontextrestored", () => {
            scene.setPaused(false);
          });
        }
      },
      scene: [scene]
    });
    window.game = {
      get state() {
        const snap = scene.getHudSnapshot();
        return {
          screen: snap.screen,
          score: snap.supplyMw,
          lives: 3,
          player: {
            x: Math.round(scene.cameras?.main?.scrollX ?? 0),
            y: 240
          },
          supplyMw: snap.supplyMw,
          demandMw: snap.demandMw,
          credits: snap.credits,
          carbonSavedTons: snap.carbonSavedTons,
          milestoneIndex: snap.milestoneIndex,
          wellCount: snap.wellCount,
          scannedCount: snap.scannedCount,
          tutorialStep: snap.tutorialStep
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        scene.emitHud();
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startMission() {
        scene.startMission();
      },
      scanSite(siteIndex) {
        return scene.scanSite(siteIndex);
      },
      drillSite(siteIndex, depthKm) {
        return scene.drillSite(siteIndex, depthKm);
      },
      ventWell(wellId) {
        return scene.ventWell(wellId);
      },
      relocateWell(wellId) {
        return scene.relocateWell(wellId);
      },
      buyUpgrade(upgradeId) {
        return scene.buyUpgrade(upgradeId);
      }
    };
    void game;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9NTm5jWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2dhbWUvYXVkaW8udHMiLCAiLi4vc3JjL2dhbWUvR2VvdGhlcm1hbFNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2dhbWUvd29ybGREYXRhLnRzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9nYW1lL2F1ZGlvJztcbmltcG9ydCB7IEdlb3RoZXJtYWxTY2VuZSB9IGZyb20gJy4vZ2FtZS9HZW90aGVybWFsU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IEdlb3RoZXJtYWxTY2VuZSgpO1xuICBzY2VuZS5iaW5kQXVkaW8oYXVkaW8pO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNjZW5lLCBhdWRpbyk7XG4gIHZvaWQgaHVkO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE0MTgyMScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJ1xuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGJvb3RlZEdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGJvb3RlZEdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBib290ZWRHYW1lLmNhbnZhcztcbiAgICAgICAgY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgICB9KTtcbiAgICAgICAgY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBzY2VuZS5nZXRIdWRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc3VwcGx5TXcsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKHNjZW5lLmNhbWVyYXM/Lm1haW4/LnNjcm9sbFggPz8gMCksXG4gICAgICAgICAgeTogMjQwXG4gICAgICAgIH0sXG4gICAgICAgIHN1cHBseU13OiBzbmFwLnN1cHBseU13LFxuICAgICAgICBkZW1hbmRNdzogc25hcC5kZW1hbmRNdyxcbiAgICAgICAgY3JlZGl0czogc25hcC5jcmVkaXRzLFxuICAgICAgICBjYXJib25TYXZlZFRvbnM6IHNuYXAuY2FyYm9uU2F2ZWRUb25zLFxuICAgICAgICBtaWxlc3RvbmVJbmRleDogc25hcC5taWxlc3RvbmVJbmRleCxcbiAgICAgICAgd2VsbENvdW50OiBzbmFwLndlbGxDb3VudCxcbiAgICAgICAgc2Nhbm5lZENvdW50OiBzbmFwLnNjYW5uZWRDb3VudCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzbmFwLnR1dG9yaWFsU3RlcFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHNjZW5lLmVtaXRIdWQoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIHNjZW5lLnN0YXJ0TWlzc2lvbigpO1xuICAgIH0sXG4gICAgc2NhblNpdGUoc2l0ZUluZGV4OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzY2VuZS5zY2FuU2l0ZShzaXRlSW5kZXgpO1xuICAgIH0sXG4gICAgZHJpbGxTaXRlKHNpdGVJbmRleDogbnVtYmVyLCBkZXB0aEttPzogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZHJpbGxTaXRlKHNpdGVJbmRleCwgZGVwdGhLbSk7XG4gICAgfSxcbiAgICB2ZW50V2VsbCh3ZWxsSWQ6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNjZW5lLnZlbnRXZWxsKHdlbGxJZCk7XG4gICAgfSxcbiAgICByZWxvY2F0ZVdlbGwod2VsbElkOiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzY2VuZS5yZWxvY2F0ZVdlbGwod2VsbElkKTtcbiAgICB9LFxuICAgIGJ1eVVwZ3JhZGUodXBncmFkZUlkOiBzdHJpbmcpIHtcbiAgICAgIHJldHVybiBzY2VuZS5idXlVcGdyYWRlKHVwZ3JhZGVJZCk7XG4gICAgfVxuICB9O1xuXG4gIHZvaWQgZ2FtZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NjYW5fcGluZydcbiAgfCAnZHJpbGxfaHVtJ1xuICB8ICd0aGVybWFsX3B1bHNlJ1xuICB8ICd2YWx2ZV9oaXNzJ1xuICB8ICdzZWlzbWljX3J1bWJsZSdcbiAgfCAnbWlsZXN0b25lX2NoaW1lJ1xuICB8ICd1aV9jbGljaydcbiAgfCAnYWxlcnRfcGluZyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2RlZXBfaGVhdF9sb29wc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZ2VvdGhlcm1hbC5tcDMnLFxuICAgICAgc2Nhbl9waW5nOiAnYXNzZXRzL2F1ZGlvL3NjYW5fcGluZy53YXYnLFxuICAgICAgZHJpbGxfaHVtOiAnYXNzZXRzL2F1ZGlvL2RyaWxsX2h1bS53YXYnLFxuICAgICAgdGhlcm1hbF9wdWxzZTogJ2Fzc2V0cy9hdWRpby90aGVybWFsX3B1bHNlLndhdicsXG4gICAgICB2YWx2ZV9oaXNzOiAnYXNzZXRzL2F1ZGlvL3ZhbHZlX2hpc3Mud2F2JyxcbiAgICAgIHNlaXNtaWNfcnVtYmxlOiAnYXNzZXRzL2F1ZGlvL3NlaXNtaWNfcnVtYmxlLndhdicsXG4gICAgICBtaWxlc3RvbmVfY2hpbWU6ICdhc3NldHMvYXVkaW8vbWlsZXN0b25lX2NoaW1lLndhdicsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgYWxlcnRfcGluZzogJ2Fzc2V0cy9hdWRpby9hbGVydF9waW5nLndhdidcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjY1LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEJPVFRPTV9ZLFxuICBNQVhfREVQVEhfS00sXG4gIFNVUkZBQ0VfWSxcbiAgU1RSQVRBX0xBWUVSUyxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbiAgY3JlYXRlSW5pdGlhbEZhdWx0cyxcbiAgY3JlYXRlSW5pdGlhbFNpdGVzLFxuICBkZXB0aEttVG9ZLFxuICBnZXRUZW1wZXJhdHVyZUF0LFxuICB0ZW1wVG9SZ2JhXG59IGZyb20gJy4vd29ybGREYXRhJztcbmltcG9ydCB7IE1JTEVTVE9ORVMsIFVQR1JBREVTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdElkLFxuICBEcmlsbFNpdGUsXG4gIEZhdWx0TGluZSxcbiAgR2FtZVNjcmVlbixcbiAgSHVkU25hcHNob3QsXG4gIFRvb2xNb2RlLFxuICBXZWxsU3RhdGVcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lRXZlbnRzIHtcbiAgaHVkOiAoc25hcHNob3Q6IEh1ZFNuYXBzaG90KSA9PiB2b2lkO1xuICBjb25jZXB0OiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgbWlsZXN0b25lOiAobGV2ZWw6IG51bWJlciwgdGl0bGU6IHN0cmluZywgcmV3YXJkOiBudW1iZXIpID0+IHZvaWQ7XG4gIHZpY3Rvcnk6IChzdW1tYXJ5OiB7IHN1cHBseU13OiBudW1iZXI7IGNhcmJvblNhdmVkVG9uczogbnVtYmVyOyB3ZWxsQ291bnQ6IG51bWJlciB9KSA9PiB2b2lkO1xuICB0b2FzdDogKG1zZzogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgU25vd2ZsYWtlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkWTogbnVtYmVyO1xuICBkcmlmdFg6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGVhbVB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5jb25zdCBTQ0FOX0NPU1QgPSAyMDtcblxuZXhwb3J0IGNsYXNzIEdlb3RoZXJtYWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBldmVudHNCdXMgPSBuZXcgRXZlbnRFbWl0dGVyPFNjZW5lRXZlbnRzPigpO1xuXG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2l0ZXM6IERyaWxsU2l0ZVtdID0gW107XG4gIHByaXZhdGUgZmF1bHRzOiBGYXVsdExpbmVbXSA9IFtdO1xuICBwcml2YXRlIGNyZWRpdHMgPSAyNDA7XG4gIHByaXZhdGUgY2FyYm9uU2F2ZWRUb25zID0gMDtcbiAgcHJpdmF0ZSBzdXBwbHlNdyA9IDA7XG4gIHByaXZhdGUgZGVtYW5kTXcgPSA0NTtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVJbmRleCA9IDA7XG4gIHByaXZhdGUgdmljdG9yeVNob3duID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBhY3RpdmVUb29sOiBUb29sTW9kZSA9ICdzY2FuJztcbiAgcHJpdmF0ZSB0YXJnZXREZXB0aEttID0gNC4wO1xuICBwcml2YXRlIG93bmVkVXBncmFkZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwOiBzY2FuLCAxOiBkcmlsbCwgMjogcmVhY2ggNDUgTVcsIDM6IGRvbmVcbiAgcHJpdmF0ZSB0dXRvcmlhbEhpZGRlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbmV4dFdlbGxJZCA9IDE7XG4gIHByaXZhdGUgc2ltQ2xvY2sgPSAwO1xuICBwcml2YXRlIGh1ZEVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgcHJlc3N1cmVFdmVudENvb2xkb3duID0gMTQ7XG4gIHByaXZhdGUgZmF1bHRTaGlmdENvb2xkb3duID0gMzY7XG4gIHByaXZhdGUgZHJpbGxTb3VuZEFjY3VtID0gMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBza3lUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ2VvbG9neUltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoZWF0bWFwR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmF1bHRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsb29wR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaXR5U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG4gIHByaXZhdGUgaW50ZXJjb25uZWN0UHlsb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2l0ZU1hcmtlcnM6IEFycmF5PHtcbiAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgYmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHJpZ1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgIHByb2JlU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIH0+ID0gW107XG4gIHByaXZhdGUgc25vd2ZsYWtlczogU25vd2ZsYWtlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGVhbVB1ZmZzOiBTdGVhbVB1ZmZbXSA9IFtdO1xuXG4gIC8vIENhbWVyYSBkcmFnICYga2V5Ym9hcmQgcGFuXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdDYW1TdGFydFggPSAwO1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBwYW5EaXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2VvdGhlcm1hbFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kQXVkaW8oYXVkaW86IEdhbWVBdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2l0ZXMgPSBjcmVhdGVJbml0aWFsU2l0ZXMoKTtcbiAgICB0aGlzLmZhdWx0cyA9IGNyZWF0ZUluaXRpYWxGYXVsdHMoKTtcbiAgICB0aGlzLmNyZWRpdHMgPSAyNDA7XG4gICAgdGhpcy5jYXJib25TYXZlZFRvbnMgPSAwO1xuICAgIHRoaXMuc3VwcGx5TXcgPSAwO1xuICAgIHRoaXMuZGVtYW5kTXcgPSBNSUxFU1RPTkVTWzBdLnRhcmdldE13O1xuICAgIHRoaXMubWlsZXN0b25lSW5kZXggPSAwO1xuICAgIHRoaXMudmljdG9yeVNob3duID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ3NjYW4nO1xuICAgIHRoaXMudGFyZ2V0RGVwdGhLbSA9IDQuMDtcbiAgICB0aGlzLm93bmVkVXBncmFkZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsSGlkZGVuID0gZmFsc2U7XG4gICAgdGhpcy5uZXh0V2VsbElkID0gMTtcbiAgICB0aGlzLnNpbUNsb2NrID0gMDtcbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSA9IDA7XG4gICAgdGhpcy5wcmVzc3VyZUV2ZW50Q29vbGRvd24gPSAxMztcbiAgICB0aGlzLmZhdWx0U2hpZnRDb29sZG93biA9IDM0O1xuICAgIHRoaXMuZHJpbGxTb3VuZEFjY3VtID0gMDtcbiAgICB0aGlzLmNpdHlTcHJpdGVzID0gW107XG4gICAgdGhpcy5zaXRlTWFya2VycyA9IFtdO1xuICAgIHRoaXMuc25vd2ZsYWtlcyA9IFtdO1xuICAgIHRoaXMuc3RlYW1QdWZmcyA9IFtdO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdDYW1TdGFydFggPSAwO1xuICAgIHRoaXMucGFuRGlyID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2t5X3dpbnRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X3dpbnRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RyaWxsX3JpZycsICdhc3NldHMvc3ByaXRlcy9kcmlsbF9yaWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZV9zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2JlX3N0YXRpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbnRlcmNvbm5lY3RfcHlsb24nLCAnYXNzZXRzL3Nwcml0ZXMvaW50ZXJjb25uZWN0X3B5bG9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY2l0eV9idWlsZGluZ3MnLCAnYXNzZXRzL3Nwcml0ZXMvY2l0eV9idWlsZGluZ3NfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTJcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuXG4gICAgLy8gMS4gV2ludGVyIFNreSBiYWNrZHJvcCB0aWxlZCBob3Jpem9udGFsbHlcbiAgICB0aGlzLnNreVRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgV09STERfV0lEVEgsIFNVUkZBQ0VfWSArIDk1LCAnc2t5X3dpbnRlcicpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuMzYsIDAuMzYpXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBCYWtlZCBHZW9sb2dpY2FsIEN1dGF3YXkgVGV4dHVyZSAoc3RyYXRhLCByb2NrIHRleHR1cmUsIGFtYmllbnQgZGVlcCBnbG93LCBkZXB0aCBydWxlcilcbiAgICB0aGlzLmJha2VHZW9sb2d5VGV4dHVyZSgpO1xuICAgIHRoaXMuZ2VvbG9neUltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZW9sb2d5X2N1dGF3YXknKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyAzLiBTdXJmYWNlIEVjby1DaXR5IEJ1aWxkaW5ncyBhbG9uZyB0aGUgd2ludGVyIGhvcml6b25cbiAgICBjb25zdCBidWlsZGluZ0xheW91dCA9IFtcbiAgICAgIHsgeDogMTE1LCBmcmFtZTogMCwgc2NhbGU6IDAuMjcgfSxcbiAgICAgIHsgeDogMzc1LCBmcmFtZTogMSwgc2NhbGU6IDAuMjUgfSxcbiAgICAgIHsgeDogNjQ1LCBmcmFtZTogMiwgc2NhbGU6IDAuMjcgfSxcbiAgICAgIHsgeDogOTE1LCBmcmFtZTogMCwgc2NhbGU6IDAuMjggfSxcbiAgICAgIHsgeDogMTE4NSwgZnJhbWU6IDEsIHNjYWxlOiAwLjI2IH0sXG4gICAgICB7IHg6IDE0NTUsIGZyYW1lOiAyLCBzY2FsZTogMC4yNyB9LFxuICAgICAgeyB4OiAxNzI1LCBmcmFtZTogMCwgc2NhbGU6IDAuMjYgfSxcbiAgICAgIHsgeDogMTk4NSwgZnJhbWU6IDEsIHNjYWxlOiAwLjI1IH1cbiAgICBdO1xuICAgIGZvciAoY29uc3QgYiBvZiBidWlsZGluZ0xheW91dCkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKGIueCwgU1VSRkFDRV9ZICsgNiwgJ2NpdHlfYnVpbGRpbmdzJywgYi5mcmFtZSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZShiLnNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICB0aGlzLmNpdHlTcHJpdGVzLnB1c2goc3ApO1xuICAgIH1cblxuICAgIC8vIFJlZ2lvbmFsIGludGVyY29ubmVjdCBweWxvbiAodmlzaWJsZSBvbmNlIHVubG9ja2VkKVxuICAgIHRoaXMuaW50ZXJjb25uZWN0UHlsb24gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDExODUsIFNVUkZBQ0VfWSArIDUsICdpbnRlcmNvbm5lY3RfcHlsb24nKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC41MilcbiAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gNC4gRHluYW1pYyBHcmFwaGljcyBMYXllcnNcbiAgICB0aGlzLmhlYXRtYXBHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5mYXVsdEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmxvb3BHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyA1LiBJbnRlcmFjdGl2ZSBTdXJmYWNlIERyaWxsIFNpdGVzIChBXHUyMDEzRylcbiAgICB0aGlzLmNyZWF0ZVNpdGVNYXJrZXJzKCk7XG5cbiAgICAvLyA2LiBXaW50ZXIgU25vd2ZsYWtlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zbm93Zmxha2VzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogV09STERfV0lEVEgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiAoU1VSRkFDRV9ZICsgMTApLFxuICAgICAgICBzcGVlZFk6IDE2ICsgTWF0aC5yYW5kb20oKSAqIDI0LFxuICAgICAgICBkcmlmdFg6IC04ICsgTWF0aC5yYW5kb20oKSAqIDE2LFxuICAgICAgICByYWRpdXM6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIGFscGhhOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTVcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDcuIElucHV0OiBEcmFnLXRvLXBhbiAmIENsaWNrL1RhcCBzaXRlcyBvciB3ZWxsc1xuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gOC4gUmVzcG9uc2l2ZSBMYXlvdXRcbiAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYID0gTWF0aC5tYXgoMCwgKFdPUkxEX1dJRFRIIC0gdGhpcy5zY2FsZS53aWR0aCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb20pICogMC40NSk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblNjYWxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uU2NhbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5pdGlhbCByZW5kZXIgJiBIVUQgc3luY1xuICAgIHRoaXMucmVkcmF3V29ybGQoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmFrZUdlb2xvZ3lUZXh0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGtleSA9ICdnZW9sb2d5X2N1dGF3YXknO1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyhrZXkpKSByZXR1cm47XG5cbiAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyhrZXksIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgIGlmICghY2FudmFzVGV4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcblxuICAgIC8vIENsZWFyIHVwcGVyIHNreSByZWdpb24gc28gc2t5VGlsZSBzaGluZXMgdGhyb3VnaFxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG5cbiAgICAvLyBEcmF3IHNub3d5IGdyb3VuZCBjYXBcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlN2VmZjgnO1xuICAgIGN0eC5maWxsUmVjdCgwLCBTVVJGQUNFX1kgLSA4LCBXT1JMRF9XSURUSCwgMTYpO1xuXG4gICAgLy8gRHJhdyBlYWNoIGdlb2xvZ2ljYWwgc3RyYXR1bSB3aXRoIG9yZ2FuaWMgd2F2eSBib3VuZGFyaWVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBTVFJBVEFfTEFZRVJTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsYXllciA9IFNUUkFUQV9MQVlFUlNbaV07XG4gICAgICBjb25zdCB5VG9wID0gZGVwdGhLbVRvWShsYXllci5zdGFydEttKTtcbiAgICAgIGNvbnN0IHlCb3QgPSBkZXB0aEttVG9ZKGxheWVyLmVuZEttKTtcblxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCB5VG9wLCAwLCB5Qm90KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGxheWVyLmJhc2VDb2xvcik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBsYXllci5hY2NlbnRDb2xvcik7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeVRvcCk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBXT1JMRF9XSURUSDsgeCArPSAzNSkge1xuICAgICAgICBjb25zdCB3YXZlID0gaSA9PT0gMCA/IDAgOiBNYXRoLnNpbih4ICogMC4wMDggKyBpICogMi4xKSAqIDEwICsgTWF0aC5jb3MoeCAqIDAuMDE5ICsgaSkgKiA1O1xuICAgICAgICBjdHgubGluZVRvKHgsIHlUb3AgKyB3YXZlKTtcbiAgICAgIH1cbiAgICAgIGN0eC5saW5lVG8oV09STERfV0lEVEgsIHlCb3QgKyAyNCk7XG4gICAgICBjdHgubGluZVRvKDAsIHlCb3QgKyAyNCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENyaXNwIGdlb2xvZ2ljYWwgYm91bmRhcnkgbGluZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPD0gV09STERfV0lEVEg7IHggKz0gMzUpIHtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IGkgPT09IDAgPyAwIDogTWF0aC5zaW4oeCAqIDAuMDA4ICsgaSAqIDIuMSkgKiAxMCArIE1hdGguY29zKHggKiAwLjAxOSArIGkpICogNTtcbiAgICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeVRvcCArIHdhdmUpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeVRvcCArIHdhdmUpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaSA9PT0gMCA/ICcjOWFiM2NjJyA6ICdyZ2JhKDIwLCAxNCwgMTYsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpID09PSAwID8gMyA6IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFN1YnRsZSByb2NrIHN0cmF0YSBzdHJlYWtzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNCwgMTc4LCAwLjA2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgMTQ7IHMrKykge1xuICAgICAgICBjb25zdCBzeCA9ICgocyAqIDE3MyArIGkgKiA5NykgJSAoV09STERfV0lEVEggLSAxMjApKSArIDQwO1xuICAgICAgICBjb25zdCBzeSA9IHlUb3AgKyAyMCArICgocyAqIDU5KSAlIE1hdGgubWF4KDI0LCB5Qm90IC0geVRvcCAtIDM1KSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICBjdHgubGluZVRvKHN4ICsgNjUgKyAocyAlIDQpICogMjIsIHN5ICsgTWF0aC5zaW4ocykgKiA0KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJvdHRvbSBzdXBlcmhlYXRlZCBtYW50bGUgZ2xvd1xuICAgIGNvbnN0IG1hbnRsZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgQk9UVE9NX1kgLSAxMjAsIDAsIFdPUkxEX0hFSUdIVCk7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ1LCAxMzAsIDQyLCAwLjApJyk7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJ3JnYmEoMjQ1LCAxMzAsIDQyLCAwLjMyKScpO1xuICAgIG1hbnRsZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTk2LCA4NiwgMC42NSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbWFudGxlR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgQk9UVE9NX1kgLSAxMjAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQgLSAoQk9UVE9NX1kgLSAxMjApKTtcblxuICAgIC8vIEZhaW50IGRlcHRoIGd1aWRlIGxpbmVzICYgc3RyYXR1bSBsYWJlbHMgZXZlcnkgMiBrbVxuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBmb3IgKGxldCBrbSA9IDI7IGttIDw9IDEwOyBrbSArPSAyKSB7XG4gICAgICBjb25zdCB5ID0gZGVwdGhLbVRvWShrbSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIzMiwgMTk2LCAwLjE0KSc7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDhdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKFdPUkxEX1dJRFRILCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGZvciAobGV0IGx4ID0gNTU7IGx4IDwgV09STERfV0lEVEg7IGx4ICs9IDUyMCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgsIDIyLCAzMiwgMC42NSknO1xuICAgICAgICBjdHguZmlsbFJlY3QobHggLSA2LCB5IC0gMTYsIDU2LCAyMCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZDI5Yyc7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHtrbX0ga21gLCBseCwgeSAtIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0cmF0dW0gbmFtZSB0YWdzIGFsb25nIHRoZSBjdXRhd2F5XG4gICAgZm9yIChjb25zdCBsYXllciBvZiBTVFJBVEFfTEFZRVJTKSB7XG4gICAgICBjb25zdCBtaWRZID0gZGVwdGhLbVRvWSgobGF5ZXIuc3RhcnRLbSArIGxheWVyLmVuZEttKSAqIDAuNSk7XG4gICAgICBmb3IgKGxldCBseCA9IDE1MDsgbHggPCBXT1JMRF9XSURUSDsgbHggKz0gOTAwKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI0MCwgMjE0LCAwLjM0KSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYXllci5uYW1lLnRvVXBwZXJDYXNlKCksIGx4LCBtaWRZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaXRlTWFya2VycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNpdGUgb2YgdGhpcy5zaXRlcykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHNpdGUueCwgU1VSRkFDRV9ZKS5zZXREZXB0aCg5KTtcblxuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAyMiwgMHhmNWE2NDIsIDAuMjIpO1xuICAgICAgcmluZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZkMTY2LCAwLjkpO1xuXG4gICAgICBjb25zdCByaWdTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgNCwgJ2RyaWxsX3JpZycpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBwcm9iZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCA0LCAncHJvYmVfc3RhdGlvbicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC4yNilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0xMDgsIHNpdGUubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNmU1JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTYxZTJlY2MnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9XG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxNiwgJ1NDQU4nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiMTQwYycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH1cbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtyaW5nLCBwcm9iZVNwcml0ZSwgcmlnU3ByaXRlLCBsYWJlbCwgYmFkZ2VdKTtcblxuICAgICAgLy8gR2VuZXJvdXMgaGl0IGFyZWEgZm9yIGVhc3kgdG91Y2ggJiBtb3VzZSB0YXBwaW5nXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoc2l0ZS54LCBTVVJGQUNFX1kgLSAyMCwgOTIsIDE0MClcbiAgICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5kcmFnTW92ZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2l0ZUludGVyYWN0aW9uKHNpdGUuaW5kZXgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zaXRlTWFya2Vycy5wdXNoKHsgY29udGFpbmVyLCByaW5nLCBsYWJlbCwgYmFkZ2UsIHJpZ1Nwcml0ZSwgcHJvYmVTcHJpdGUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdDYW1TdGFydFggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSB0aGlzLmRyYWdDYW1TdGFydFggLSBkeCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNvbnN0IHdhc0RyYWcgPSB0aGlzLmRyYWdNb3ZlZDtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgaWYgKCF3YXNEcmFnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgLy8gQWxzbyBhbGxvdyBjbGlja2luZyBkaXJlY3RseSBvbiBhIHN1YnN1cmZhY2Ugd2VsbCBzaGFmdCB0byB2ZW50IG9yIGludGVyYWN0IVxuICAgICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIGlmICh3b3JsZFB0LnkgPiBTVVJGQUNFX1kgKyA0MCkge1xuICAgICAgICAgIGZvciAoY29uc3Qgc2l0ZSBvZiB0aGlzLnNpdGVzKSB7XG4gICAgICAgICAgICBpZiAoc2l0ZS53ZWxsICYmIE1hdGguYWJzKHdvcmxkUHQueCAtIHNpdGUueCkgPCA0Mikge1xuICAgICAgICAgICAgICBpZiAoc2l0ZS53ZWxsLnByZXNzdXJlU3Bpa2luZykge1xuICAgICAgICAgICAgICAgIHRoaXMudmVudFdlbGwoc2l0ZS53ZWxsLmlkKTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3ZhbHZlJykge1xuICAgICAgICAgICAgICAgIHRoaXMuaGFuZGxlU2l0ZUludGVyYWN0aW9uKHNpdGUuaW5kZXgpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlBID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25TY2FsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMuYXBwbHlDYW1lcmFMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2FtZXJhTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICAvLyBTY2FsZSB2ZXJ0aWNhbGx5IHNvIGZ1bGwgMFx1MjAxMzEwIGttIGN1dGF3YXkgaXMgYWx3YXlzIHZpc2libGUgd2l0aCByb29tIGZvciBIVURcbiAgICBjb25zdCB6b29tWSA9IGhlaWdodCAvIFdPUkxEX0hFSUdIVDtcbiAgICBjb25zdCB6b29tID0gUGhhc2VyLk1hdGguQ2xhbXAoem9vbVksIDAuNTgsIDEuMjUpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgLy8gQ2VudGVyIHZlcnRpY2FsbHlcbiAgICBjb25zdCB2aWV3SCA9IGhlaWdodCAvIHpvb207XG4gICAgY2FtLnNjcm9sbFkgPSBNYXRoLm1heCgwLCAoV09STERfSEVJR0hUIC0gdmlld0gpICogMC41KTtcbiAgfVxuXG4gIC8vIC0tLS0gUHVibGljIEFQSSBmb3IgSFVEICYgd2luZG93LmdhbWUgLS0tLVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjAsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHZhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdmFsO1xuICB9XG5cbiAgcHVibGljIHNldFRvb2wodG9vbDogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGFyZ2V0RGVwdGgoa206IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0RGVwdGhLbSA9IFBoYXNlci5NYXRoLkNsYW1wKGttLCAyLjAsIHRoaXMuZ2V0TWF4RGVwdGhLbSgpKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGFuRGlyZWN0aW9uKGRpcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYW5EaXIgPSBkaXI7XG4gIH1cblxuICBwdWJsaWMgZm9jdXNTaXRlKHNpdGVJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2l0ZSA9IHRoaXMuc2l0ZXNbc2l0ZUluZGV4XTtcbiAgICBpZiAoIXNpdGUpIHJldHVybjtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCB0YXJnZXRTY3JvbGxYID0gc2l0ZS54IC0gKHRoaXMuc2NhbGUud2lkdGggLyBjYW0uem9vbSkgKiAwLjU7XG4gICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0YXJnZXRTY3JvbGxYLCAwLCBNYXRoLm1heCgwLCBXT1JMRF9XSURUSCAtIHRoaXMuc2NhbGUud2lkdGggLyBjYW0uem9vbSkpO1xuICB9XG5cbiAgcHVibGljIGdldE1heERlcHRoS20oKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5vd25lZFVwZ3JhZGVzLmhhcygnbW13YXZlX2RyaWxsJykpIHJldHVybiAxMC4wO1xuICAgIGlmICh0aGlzLm93bmVkVXBncmFkZXMuaGFzKCdhbGxveV9iaXQnKSkgcmV0dXJuIDcuNTtcbiAgICByZXR1cm4gNC41O1xuICB9XG5cbiAgcHVibGljIGdldERyaWxsQ29zdChkZXB0aEttOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLnJvdW5kKDUwICsgZGVwdGhLbSAqIDEyKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVTaXRlSW50ZXJhY3Rpb24oc2l0ZUluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBzaXRlID0gdGhpcy5zaXRlc1tzaXRlSW5kZXhdO1xuICAgIGlmICghc2l0ZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gUXVpY2stZml4OiBjbGlja2luZyBhIHdlbGwgd2l0aCBhbiBhY3RpdmUgcHJlc3N1cmUgc3Bpa2UgYWx3YXlzIHZlbnRzIGl0IGltbWVkaWF0ZWx5IVxuICAgIGlmIChzaXRlLndlbGwgJiYgc2l0ZS53ZWxsLnByZXNzdXJlU3Bpa2luZykge1xuICAgICAgcmV0dXJuIHRoaXMudmVudFdlbGwoc2l0ZS53ZWxsLmlkKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnc2NhbicpIHtcbiAgICAgIGlmICghc2l0ZS5zY2FubmVkICYmICFzaXRlLnNjYW5uaW5nKSB7XG4gICAgICAgIHJldHVybiB0aGlzLnNjYW5TaXRlKHNpdGVJbmRleCk7XG4gICAgICB9XG4gICAgICAvLyBJZiBhbHJlYWR5IHNjYW5uZWQgYW5kIG5vIHdlbGwgeWV0LCBwb2xpdGVseSBzd2l0Y2ggdG8gRHJpbGwgJiBkcmlsbCFcbiAgICAgIGlmIChzaXRlLnNjYW5uZWQgJiYgIXNpdGUud2VsbCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZHJpbGwnO1xuICAgICAgICByZXR1cm4gdGhpcy5kcmlsbFNpdGUoc2l0ZUluZGV4LCB0aGlzLnRhcmdldERlcHRoS20pO1xuICAgICAgfVxuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCBgJHtzaXRlLmxhYmVsfSBpcyBhbHJlYWR5IG1hcHBlZCEgU2VsZWN0IERSSUxMIHRvIGJ1aWxkIGEgd2VsbC5gKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnZHJpbGwnKSB7XG4gICAgICBpZiAoIXNpdGUuc2Nhbm5lZCkge1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIGBTY2FuICR7c2l0ZS5sYWJlbH0gZmlyc3QgdG8gbWFwIGl0cyBUaGVybWFsIEdyYWRpZW50IWApO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICByZXR1cm4gdGhpcy5kcmlsbFNpdGUoc2l0ZUluZGV4LCB0aGlzLnRhcmdldERlcHRoS20pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICd2YWx2ZScpIHtcbiAgICAgIGlmICghc2l0ZS53ZWxsKSB7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RvYXN0JywgYE5vIHdlbGwgYXQgJHtzaXRlLmxhYmVsfSB5ZXQuYCk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmIChzaXRlLndlbGwucHJlc3N1cmUgPiAzNSkge1xuICAgICAgICByZXR1cm4gdGhpcy52ZW50V2VsbChzaXRlLndlbGwuaWQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHRoaXMucmVsb2NhdGVXZWxsKHNpdGUud2VsbC5pZCk7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNjYW5TaXRlKHNpdGVJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2l0ZSA9IHRoaXMuc2l0ZXNbc2l0ZUluZGV4XTtcbiAgICBpZiAoIXNpdGUgfHwgc2l0ZS5zY2FubmVkIHx8IHNpdGUuc2Nhbm5pbmcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jcmVkaXRzIDwgU0NBTl9DT1NUKSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIGBOZWVkICQke1NDQU5fQ09TVH0gY3JlZGl0cyB0byBkZXBsb3kgYSBUaGVybWFsIFNjYW5uZXIuYCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuY3JlZGl0cyAtPSBTQ0FOX0NPU1Q7XG4gICAgc2l0ZS5zY2FubmluZyA9IHRydWU7XG4gICAgc2l0ZS5zY2FuUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NjYW5fcGluZycpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGRyaWxsU2l0ZShzaXRlSW5kZXg6IG51bWJlciwgZGVwdGhLbSA9IHRoaXMudGFyZ2V0RGVwdGhLbSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNpdGUgPSB0aGlzLnNpdGVzW3NpdGVJbmRleF07XG4gICAgaWYgKCFzaXRlKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2xhbXBlZERlcHRoID0gUGhhc2VyLk1hdGguQ2xhbXAoZGVwdGhLbSwgMi4wLCB0aGlzLmdldE1heERlcHRoS20oKSk7XG5cbiAgICAvLyBBbGxvdyBkZWVwZW5pbmcgYW4gZXhpc3Rpbmcgd2VsbCBpZiBuZXcgZGVwdGggaXMgZGVlcGVyXG4gICAgaWYgKHNpdGUud2VsbCkge1xuICAgICAgaWYgKHNpdGUud2VsbC5kcmlsbGluZykgcmV0dXJuIGZhbHNlO1xuICAgICAgaWYgKGNsYW1wZWREZXB0aCA8PSBzaXRlLndlbGwudGFyZ2V0RGVwdGhLbSArIDAuMikge1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIGBJbmNyZWFzZSBUYXJnZXQgRGVwdGggYWJvdmUgJHtzaXRlLndlbGwudGFyZ2V0RGVwdGhLbS50b0ZpeGVkKDEpfSBrbSB0byBkZWVwZW4gJHtzaXRlLmxhYmVsfS5gKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgY29uc3QgdXBncmFkZUNvc3QgPSBNYXRoLnJvdW5kKChjbGFtcGVkRGVwdGggLSBzaXRlLndlbGwudGFyZ2V0RGVwdGhLbSkgKiAxNCk7XG4gICAgICBpZiAodGhpcy5jcmVkaXRzIDwgdXBncmFkZUNvc3QpIHtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCBgTmVlZCAkJHt1cGdyYWRlQ29zdH0gY3JlZGl0cyB0byBkZWVwZW4gJHtzaXRlLmxhYmVsfS5gKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5jcmVkaXRzIC09IHVwZ3JhZGVDb3N0O1xuICAgICAgc2l0ZS53ZWxsLnRhcmdldERlcHRoS20gPSBjbGFtcGVkRGVwdGg7XG4gICAgICBzaXRlLndlbGwuZHJpbGxpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZHJpbGxfaHVtJyk7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldERyaWxsQ29zdChjbGFtcGVkRGVwdGgpO1xuICAgIGlmICh0aGlzLmNyZWRpdHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIGBOZWVkICQke2Nvc3R9IGNyZWRpdHMgdG8gZHJpbGwgdG8gJHtjbGFtcGVkRGVwdGgudG9GaXhlZCgxKX0ga20uYCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuY3JlZGl0cyAtPSBjb3N0O1xuICAgIHNpdGUuc2Nhbm5lZCA9IHRydWU7XG4gICAgc2l0ZS53ZWxsID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFdlbGxJZCsrLFxuICAgICAgc2l0ZUluZGV4LFxuICAgICAgeDogc2l0ZS54LFxuICAgICAgY3VycmVudERlcHRoS206IDAuNCxcbiAgICAgIHRhcmdldERlcHRoS206IGNsYW1wZWREZXB0aCxcbiAgICAgIGRyaWxsaW5nOiB0cnVlLFxuICAgICAgdGVtcGVyYXR1cmVDOiBnZXRUZW1wZXJhdHVyZUF0KHNpdGUueCwgMC40KSxcbiAgICAgIG91dHB1dE13OiAwLFxuICAgICAgcHJlc3N1cmU6IDIwLFxuICAgICAgcHJlc3N1cmVTcGlraW5nOiBmYWxzZSxcbiAgICAgIHNlaXNtaWNTdHJlc3M6IDAsXG4gICAgICBuZWFyQWN0aXZlRmF1bHQ6IGZhbHNlLFxuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIHZhbHZlQ29vbGRvd246IDBcbiAgICB9O1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2RyaWxsX2h1bScpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHZlbnRXZWxsKHdlbGxJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2l0ZSA9IHRoaXMuc2l0ZXMuZmluZCgocykgPT4gcy53ZWxsPy5pZCA9PT0gd2VsbElkKTtcbiAgICBpZiAoIXNpdGUgfHwgIXNpdGUud2VsbCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHdlbGwgPSBzaXRlLndlbGw7XG4gICAgd2VsbC5wcmVzc3VyZSA9IDE4O1xuICAgIHdlbGwucHJlc3N1cmVTcGlraW5nID0gZmFsc2U7XG4gICAgd2VsbC52YWx2ZUNvb2xkb3duID0gMTQ7XG4gICAgdGhpcy5jcmVkaXRzICs9IDE1OyAvLyBTYWZldHkgYm9udXMhXG4gICAgdGhpcy5hdWRpbz8ucGxheSgndmFsdmVfaGlzcycpO1xuICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmZzKHdlbGwueCwgU1VSRkFDRV9ZIC0gMTIsIDEyKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIGBQcmVzc3VyZSB2ZW50ZWQgb24gJHtzaXRlLmxhYmVsfSEgKyQxNSBzYWZldHkgYm9udXMuYCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVsb2NhdGVXZWxsKHdlbGxJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2l0ZSA9IHRoaXMuc2l0ZXMuZmluZCgocykgPT4gcy53ZWxsPy5pZCA9PT0gd2VsbElkKTtcbiAgICBpZiAoIXNpdGUgfHwgIXNpdGUud2VsbCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgucm91bmQodGhpcy5nZXREcmlsbENvc3Qoc2l0ZS53ZWxsLnRhcmdldERlcHRoS20pICogMC43NSk7XG4gICAgdGhpcy5jcmVkaXRzICs9IHJlZnVuZDtcbiAgICBzaXRlLndlbGwgPSBudWxsO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3ZhbHZlX2hpc3MnLCB7IHJhdGU6IDAuODUgfSk7XG4gICAgdGhpcy5zcGF3blN0ZWFtUHVmZnMoc2l0ZS54LCBTVVJGQUNFX1kgLSAxMCwgOCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgU2VhbGVkICYgcmVsb2NhdGVkICR7c2l0ZS5sYWJlbH0gKCskJHtyZWZ1bmR9IHNhbHZhZ2VkKS4gRHJpbGwgYSBjYWxtZXIgc2l0ZSFgXG4gICAgKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBidXlVcGdyYWRlKHVwZ3JhZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMub3duZWRVcGdyYWRlcy5oYXModXBncmFkZUlkKSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IHVwZ3JhZGVJZCk7XG4gICAgaWYgKCFkZWYpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoZGVmLnJlcXVpcmVzICYmICF0aGlzLm93bmVkVXBncmFkZXMuaGFzKGRlZi5yZXF1aXJlcykpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jcmVkaXRzIDwgZGVmLmNvc3QpIHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RvYXN0JywgYE5lZWQgJCR7ZGVmLmNvc3R9IGNyZWRpdHMgZm9yICR7ZGVmLm5hbWV9LmApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmNyZWRpdHMgLT0gZGVmLmNvc3Q7XG4gICAgdGhpcy5vd25lZFVwZ3JhZGVzLmFkZCh1cGdyYWRlSWQpO1xuXG4gICAgaWYgKGRlZi5tYXhEZXB0aEttICYmIHRoaXMudGFyZ2V0RGVwdGhLbSA8IGRlZi5tYXhEZXB0aEttKSB7XG4gICAgICB0aGlzLnRhcmdldERlcHRoS20gPSBNYXRoLm1pbihkZWYubWF4RGVwdGhLbSwgdGhpcy50YXJnZXREZXB0aEttICsgMi41KTtcbiAgICB9XG4gICAgaWYgKHVwZ3JhZGVJZCA9PT0gJ3JlZ2lvbmFsX2ludGVyY29ubmVjdCcpIHtcbiAgICAgIHRoaXMuaW50ZXJjb25uZWN0UHlsb24uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdtaWxlc3RvbmVfY2hpbWUnKTtcbiAgICB0aGlzLnJlY29tcHV0ZVN1cHBseSgpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2NvbmNlcHQnLCBpZCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1QdWZmcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zdGVhbVB1ZmZzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMixcbiAgICAgICAgdnk6IC0zNSAtIE1hdGgucmFuZG9tKCkgKiA0NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgcmFkaXVzOiA2ICsgTWF0aC5yYW5kb20oKSAqIDhcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0gTWFpbiBQaGFzZXIgVXBkYXRlICYgRGV0ZXJtaW5pc3RpYyBTaW11bGF0aW9uIC0tLS1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG5cbiAgICAvLyBDYW1lcmEga2V5Ym9hcmQgLyBidXR0b24gcGFubmluZ1xuICAgIGxldCBtb3ZlID0gdGhpcy5wYW5EaXI7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIG1vdmUgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIG1vdmUgKz0gMTtcbiAgICBpZiAobW92ZSAhPT0gMCkge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCArPSBtb3ZlICogNDIwICogZHQ7XG4gICAgfVxuXG4gICAgLy8gQWx3YXlzIGFuaW1hdGUgd2ludGVyIHNub3cgJiB0aXRsZSBiYWNrZHJvcCBsaWZlXG4gICAgdGhpcy51cGRhdGVBbWJpZW50UGFydGljbGVzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdXb3JsZCgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbUNsb2NrICs9IGR0O1xuXG4gICAgLy8gMS4gUHJvZ3Jlc3MgdGhlcm1hbCBncmFkaWVudCBzY2Fuc1xuICAgIGxldCBhbnlEcmlsbGluZyA9IGZhbHNlO1xuICAgIGZvciAoY29uc3Qgc2l0ZSBvZiB0aGlzLnNpdGVzKSB7XG4gICAgICBpZiAoc2l0ZS5zY2FubmluZykge1xuICAgICAgICBzaXRlLnNjYW5Qcm9ncmVzcyArPSBkdCAqIDAuNzI7XG4gICAgICAgIGlmIChzaXRlLnNjYW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgc2l0ZS5zY2FuUHJvZ3Jlc3MgPSAxO1xuICAgICAgICAgIHNpdGUuc2Nhbm5pbmcgPSBmYWxzZTtcbiAgICAgICAgICBzaXRlLnNjYW5uZWQgPSB0cnVlO1xuICAgICAgICAgIC8vIERpc2NvdmVyIGZhdWx0IGxpbmUgYXQgdGhpcyBzaXRlIGlmIHByZXNlbnRcbiAgICAgICAgICBjb25zdCBmYXVsdCA9IHRoaXMuZmF1bHRzLmZpbmQoKGYpID0+IGYuc2l0ZUluZGV4ID09PSBzaXRlLmluZGV4KTtcbiAgICAgICAgICBpZiAoZmF1bHQpIGZhdWx0LmRpc2NvdmVyZWQgPSB0cnVlO1xuXG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgndGhlcm1hbF9wdWxzZScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZHJpbGwnO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgndGhlcm1hbF9ncmFkaWVudCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAyLiBQcm9ncmVzcyB3ZWxsIGRyaWxsaW5nICYgY2xvc2VkLWxvb3Agb3V0cHV0XG4gICAgICBjb25zdCB3ZWxsID0gc2l0ZS53ZWxsO1xuICAgICAgaWYgKCF3ZWxsKSBjb250aW51ZTtcblxuICAgICAgaWYgKHdlbGwuZHJpbGxpbmcpIHtcbiAgICAgICAgYW55RHJpbGxpbmcgPSB0cnVlO1xuICAgICAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLm93bmVkVXBncmFkZXMuaGFzKCdtbXdhdmVfZHJpbGwnKVxuICAgICAgICAgID8gMS45XG4gICAgICAgICAgOiB0aGlzLm93bmVkVXBncmFkZXMuaGFzKCdhbGxveV9iaXQnKVxuICAgICAgICAgICAgPyAxLjQ1XG4gICAgICAgICAgICA6IDEuMDtcbiAgICAgICAgd2VsbC5jdXJyZW50RGVwdGhLbSA9IE1hdGgubWluKHdlbGwudGFyZ2V0RGVwdGhLbSwgd2VsbC5jdXJyZW50RGVwdGhLbSArIGR0ICogMS4xNSAqIHNwZWVkTXVsdCk7XG4gICAgICAgIHdlbGwudGVtcGVyYXR1cmVDID0gZ2V0VGVtcGVyYXR1cmVBdCh3ZWxsLngsIHdlbGwuY3VycmVudERlcHRoS20pO1xuXG4gICAgICAgIGlmICh3ZWxsLmN1cnJlbnREZXB0aEttID49IHdlbGwudGFyZ2V0RGVwdGhLbSkge1xuICAgICAgICAgIHdlbGwuZHJpbGxpbmcgPSBmYWxzZTtcbiAgICAgICAgICB3ZWxsLmFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgndGhlcm1hbF9wdWxzZScpO1xuICAgICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdjbG9zZWRfbG9vcCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAod2VsbC5hY3RpdmUpIHtcbiAgICAgICAgaWYgKHdlbGwudmFsdmVDb29sZG93biA+IDApIHtcbiAgICAgICAgICB3ZWxsLnZhbHZlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB3ZWxsLnZhbHZlQ29vbGRvd24gLSBkdCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBhY3RpdmUgZmF1bHQgcHJveGltaXR5XG4gICAgICAgIGNvbnN0IGZhdWx0ID0gdGhpcy5mYXVsdHMuZmluZCgoZikgPT4gZi5zaXRlSW5kZXggPT09IHNpdGUuaW5kZXggJiYgZi5hY3RpdmUpO1xuICAgICAgICB3ZWxsLm5lYXJBY3RpdmVGYXVsdCA9IEJvb2xlYW4oZmF1bHQgJiYgd2VsbC5jdXJyZW50RGVwdGhLbSA+PSBmYXVsdC5kZXB0aFN0YXJ0S20pO1xuXG4gICAgICAgIGlmICh3ZWxsLm5lYXJBY3RpdmVGYXVsdCkge1xuICAgICAgICAgIGNvbnN0IGRhbXBlciA9IHRoaXMub3duZWRVcGdyYWRlcy5oYXMoJ3NlaXNtaWNfZGFtcGVycycpID8gMC41IDogMS4wO1xuICAgICAgICAgIHdlbGwuc2Vpc21pY1N0cmVzcyA9IE1hdGgubWluKDEwMCwgd2VsbC5zZWlzbWljU3RyZXNzICsgZHQgKiA2LjUgKiBkYW1wZXIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHdlbGwuc2Vpc21pY1N0cmVzcyA9IE1hdGgubWF4KDAsIHdlbGwuc2Vpc21pY1N0cmVzcyAtIGR0ICogMTApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUHJlc3N1cmUgYnVpbGR1cFxuICAgICAgICBpZiAod2VsbC5wcmVzc3VyZVNwaWtpbmcpIHtcbiAgICAgICAgICBjb25zdCBkYW1wZXIgPSB0aGlzLm93bmVkVXBncmFkZXMuaGFzKCdzZWlzbWljX2RhbXBlcnMnKSA/IDAuNjUgOiAxLjA7XG4gICAgICAgICAgd2VsbC5wcmVzc3VyZSA9IE1hdGgubWluKDEwMCwgd2VsbC5wcmVzc3VyZSArIGR0ICogNC41ICogZGFtcGVyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB3ZWxsLnByZXNzdXJlID0gTWF0aC5tYXgoMjAsIHdlbGwucHJlc3N1cmUgLSBkdCAqIDMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGFueURyaWxsaW5nKSB7XG4gICAgICB0aGlzLmRyaWxsU291bmRBY2N1bSArPSBkdDtcbiAgICAgIGlmICh0aGlzLmRyaWxsU291bmRBY2N1bSA+PSAwLjQ1KSB7XG4gICAgICAgIHRoaXMuZHJpbGxTb3VuZEFjY3VtID0gMDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZHJpbGxfaHVtJywgeyB2b2x1bWU6IDAuMzUgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gRHluYW1pYyBQcmVzc3VyZSBTcGlrZSBIYXphcmRcbiAgICBjb25zdCBhY3RpdmVXZWxscyA9IHRoaXMuc2l0ZXMubWFwKChzKSA9PiBzLndlbGwpLmZpbHRlcigodyk6IHcgaXMgV2VsbFN0YXRlID0+IEJvb2xlYW4odyAmJiB3LmFjdGl2ZSkpO1xuICAgIGlmIChhY3RpdmVXZWxscy5sZW5ndGggPj0gMSkge1xuICAgICAgdGhpcy5wcmVzc3VyZUV2ZW50Q29vbGRvd24gLT0gZHQ7XG4gICAgICBjb25zdCBhbHJlYWR5U3Bpa2luZyA9IGFjdGl2ZVdlbGxzLnNvbWUoKHcpID0+IHcucHJlc3N1cmVTcGlraW5nKTtcbiAgICAgIGlmICh0aGlzLnByZXNzdXJlRXZlbnRDb29sZG93biA8PSAwICYmICFhbHJlYWR5U3Bpa2luZykge1xuICAgICAgICBjb25zdCBlbGlnaWJsZSA9IGFjdGl2ZVdlbGxzLmZpbHRlcigodykgPT4gdy52YWx2ZUNvb2xkb3duIDw9IDApO1xuICAgICAgICBpZiAoZWxpZ2libGUubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNvbnN0IHBpY2sgPSBlbGlnaWJsZVtNYXRoLmZsb29yKHRoaXMuc2ltQ2xvY2sgKiA3KSAlIGVsaWdpYmxlLmxlbmd0aF07XG4gICAgICAgICAgcGljay5wcmVzc3VyZVNwaWtpbmcgPSB0cnVlO1xuICAgICAgICAgIHBpY2sucHJlc3N1cmUgPSA3NjtcbiAgICAgICAgICB0aGlzLnByZXNzdXJlRXZlbnRDb29sZG93biA9IHRoaXMub3duZWRVcGdyYWRlcy5oYXMoJ3NlaXNtaWNfZGFtcGVycycpID8gMzIgOiAyMjtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdhbGVydF9waW5nJyk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgncHJlc3N1cmVfc3Bpa2UnKTtcbiAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNoaWZ0aW5nIEZhdWx0IExpbmUgSGF6YXJkIChiZWdpbnMgb25jZSBwbGF5ZXIgaGFzIDIrIHdlbGxzIG9yIHJlYWNoZWQgTWlsZXN0b25lIDEpXG4gICAgaWYgKGFjdGl2ZVdlbGxzLmxlbmd0aCA+PSAyIHx8IHRoaXMubWlsZXN0b25lSW5kZXggPj0gMSkge1xuICAgICAgdGhpcy5mYXVsdFNoaWZ0Q29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5mYXVsdFNoaWZ0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmZhdWx0U2hpZnRDb29sZG93biA9IDM4O1xuICAgICAgICAvLyBBY3RpdmF0ZSBhIGZhdWx0IGxpbmUsIHByZWZlcnJpbmcgb25lIG5lYXIgYW4gYWN0aXZlIHdlbGwgc28gdGhlIG1lY2hhbmljIGlzIG1lYW5pbmdmdWxcbiAgICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmF1bHRzKSBmLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBuZWFyV2VsbEZhdWx0ID0gdGhpcy5mYXVsdHMuZmluZCgoZikgPT4gdGhpcy5zaXRlc1tmLnNpdGVJbmRleF0/LndlbGw/LmFjdGl2ZSk7XG4gICAgICAgIGNvbnN0IGNob3NlbiA9IG5lYXJXZWxsRmF1bHQgPz8gdGhpcy5mYXVsdHNbTWF0aC5mbG9vcih0aGlzLnNpbUNsb2NrKSAlIHRoaXMuZmF1bHRzLmxlbmd0aF07XG4gICAgICAgIGNob3Nlbi5hY3RpdmUgPSB0cnVlO1xuICAgICAgICBjaG9zZW4uZGlzY292ZXJlZCA9IHRydWU7XG4gICAgICAgIGNob3Nlbi50cmVtb3JUaW1lciA9IDEuNjtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoNTUwLCAwLjAwNik7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NlaXNtaWNfcnVtYmxlJyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2ZhdWx0X2xpbmUnKTtcbiAgICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmF1bHRzKSB7XG4gICAgICBpZiAoZi50cmVtb3JUaW1lciA+IDApIGYudHJlbW9yVGltZXIgPSBNYXRoLm1heCgwLCBmLnRyZW1vclRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIDUuIENvbXB1dGUgVG90YWwgU3VwcGx5LCBDcmVkaXRzIEluY29tZSwgQ2FyYm9uIFNhdmVkICYgTWlsZXN0b25lc1xuICAgIHRoaXMucmVjb21wdXRlU3VwcGx5KCk7XG5cbiAgICBjb25zdCBpbmNvbWVNdWx0ID0gdGhpcy5vd25lZFVwZ3JhZGVzLmhhcygncmVnaW9uYWxfaW50ZXJjb25uZWN0JykgPyAxLjQgOiAxLjA7XG4gICAgY29uc3QgY3JlZGl0c1BlclNlYyA9ICgyLjIgKyB0aGlzLnN1cHBseU13ICogMC4yMikgKiBpbmNvbWVNdWx0O1xuICAgIHRoaXMuY3JlZGl0cyArPSBjcmVkaXRzUGVyU2VjICogZHQ7XG4gICAgdGhpcy5jYXJib25TYXZlZFRvbnMgKz0gdGhpcy5zdXBwbHlNdyAqIDAuMTggKiBkdDtcblxuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG5cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4xNSkge1xuICAgICAgdGhpcy5odWRFbWl0QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVTdXBwbHkoKTogdm9pZCB7XG4gICAgbGV0IHRvdGFsID0gMDtcbiAgICBjb25zdCBoZWF0TXVsdCA9IHRoaXMub3duZWRVcGdyYWRlcy5oYXMoJ2Rpc3RyaWN0X3BpcGVzJykgPyAxLjI1IDogMS4wO1xuXG4gICAgZm9yIChjb25zdCBzaXRlIG9mIHRoaXMuc2l0ZXMpIHtcbiAgICAgIGNvbnN0IHdlbGwgPSBzaXRlLndlbGw7XG4gICAgICBpZiAoIXdlbGwgfHwgIXdlbGwuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGJhc2VNdyA9IE1hdGgubWF4KDQsICh3ZWxsLnRlbXBlcmF0dXJlQyAtIDQwKSAqIDAuMTQ1KTtcbiAgICAgIGxldCBwZW5hbHR5ID0gMS4wO1xuICAgICAgaWYgKHdlbGwucHJlc3N1cmVTcGlraW5nICYmIHdlbGwucHJlc3N1cmUgPiA4NSkgcGVuYWx0eSAqPSAwLjY1O1xuICAgICAgaWYgKHdlbGwubmVhckFjdGl2ZUZhdWx0KSBwZW5hbHR5ICo9IDAuNTU7XG4gICAgICB3ZWxsLm91dHB1dE13ID0gTWF0aC5yb3VuZChiYXNlTXcgKiBoZWF0TXVsdCAqIHBlbmFsdHkpO1xuICAgICAgdG90YWwgKz0gd2VsbC5vdXRwdXRNdztcbiAgICB9XG5cbiAgICB0aGlzLnN1cHBseU13ID0gTWF0aC5yb3VuZCh0b3RhbCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTWlsZXN0b25lcygpOiB2b2lkIHtcbiAgICBjb25zdCBjdXJyZW50ID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XTtcbiAgICBpZiAoIWN1cnJlbnQpIHJldHVybjtcblxuICAgIHRoaXMuZGVtYW5kTXcgPSBjdXJyZW50LnRhcmdldE13O1xuICAgIGNvbnN0IGludGVyY29ubmVjdE9rID0gIWN1cnJlbnQucmVxdWlyZXNJbnRlcmNvbm5lY3QgfHwgdGhpcy5vd25lZFVwZ3JhZGVzLmhhcygncmVnaW9uYWxfaW50ZXJjb25uZWN0Jyk7XG5cbiAgICBpZiAodGhpcy5zdXBwbHlNdyA+PSBjdXJyZW50LnRhcmdldE13ICYmIGludGVyY29ubmVjdE9rKSB7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gY3VycmVudC5yZXdhcmRDcmVkaXRzO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbWlsZXN0b25lX2NoaW1lJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCAzKSB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG5cbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ21pbGVzdG9uZScsIGN1cnJlbnQubGV2ZWwsIGN1cnJlbnQudGl0bGUsIGN1cnJlbnQucmV3YXJkQ3JlZGl0cyk7XG4gICAgICB0aGlzLm1pbGVzdG9uZUluZGV4ICs9IDE7XG5cbiAgICAgIGlmICh0aGlzLm1pbGVzdG9uZUluZGV4ID09PSAxKSB7XG4gICAgICAgIHRoaXMuZGVtYW5kTXcgPSBNSUxFU1RPTkVTWzFdLnRhcmdldE13O1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdkcmlsbF9hbGxveXMnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5taWxlc3RvbmVJbmRleCA9PT0gMikge1xuICAgICAgICB0aGlzLmRlbWFuZE13ID0gTUlMRVNUT05FU1syXS50YXJnZXRNdztcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgncmVnaW9uYWxfaW50ZXJjb25uZWN0Jyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWlsZXN0b25lSW5kZXggPj0gTUlMRVNUT05FUy5sZW5ndGggJiYgIXRoaXMudmljdG9yeVNob3duKSB7XG4gICAgICAgIHRoaXMudmljdG9yeVNob3duID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3ZpY3RvcnknLCB7XG4gICAgICAgICAgc3VwcGx5TXc6IHRoaXMuc3VwcGx5TXcsXG4gICAgICAgICAgY2FyYm9uU2F2ZWRUb25zOiBNYXRoLnJvdW5kKHRoaXMuY2FyYm9uU2F2ZWRUb25zKSxcbiAgICAgICAgICB3ZWxsQ291bnQ6IHRoaXMuc2l0ZXMuZmlsdGVyKChzKSA9PiBCb29sZWFuKHMud2VsbCkpLmxlbmd0aFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudFBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc25vd2ZsYWtlcykge1xuICAgICAgcy55ICs9IHMuc3BlZWRZICogZHQ7XG4gICAgICBzLnggKz0gcy5kcmlmdFggKiBkdDtcbiAgICAgIGlmIChzLnkgPiBTVVJGQUNFX1kgKyA0KSB7XG4gICAgICAgIHMueSA9IC00O1xuICAgICAgICBzLnggPSBNYXRoLnJhbmRvbSgpICogV09STERfV0lEVEg7XG4gICAgICB9XG4gICAgICBpZiAocy54IDwgMCkgcy54ICs9IFdPUkxEX1dJRFRIO1xuICAgICAgaWYgKHMueCA+IFdPUkxEX1dJRFRIKSBzLnggLT0gV09STERfV0lEVEg7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RlYW1QdWZmcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RlYW1QdWZmc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5yYWRpdXMgKz0gZHQgKiAxMDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3RlYW1QdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBEeW5hbWljIEN1dGF3YXkgUmVuZGVyaW5nIC0tLS1cblxuICBwcml2YXRlIHJlZHJhd1dvcmxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGhtID0gdGhpcy5oZWF0bWFwR3JhcGhpY3M7XG4gICAgY29uc3QgZmcgPSB0aGlzLmZhdWx0R3JhcGhpY3M7XG4gICAgY29uc3QgbGcgPSB0aGlzLmxvb3BHcmFwaGljcztcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHcmFwaGljcztcblxuICAgIGhtLmNsZWFyKCk7XG4gICAgZmcuY2xlYXIoKTtcbiAgICBsZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBHbG93aW5nIFRoZXJtYWwgR3JhZGllbnQgSGVhdG1hcCBvdmVybGF5cyBmb3Igc2Nhbm5lZCBzaXRlcyAoYW5kIHN1YnRsZSBwcmV2aWV3IG9uIHRpdGxlIHNjcmVlbilcbiAgICBjb25zdCBpc1RpdGxlID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgZm9yIChjb25zdCBzaXRlIG9mIHRoaXMuc2l0ZXMpIHtcbiAgICAgIGNvbnN0IHJldmVhbEFscGhhID0gaXNUaXRsZSA/IDAuMjQgOiBzaXRlLnNjYW5uZWQgPyAwLjUyIDogc2l0ZS5zY2FubmluZyA/IHNpdGUuc2NhblByb2dyZXNzICogMC40OCA6IDA7XG4gICAgICBpZiAocmV2ZWFsQWxwaGEgPiAwLjAyKSB7XG4gICAgICAgIGNvbnN0IGNvbFcgPSAyNDg7XG4gICAgICAgIGNvbnN0IGxlZnRYID0gc2l0ZS54IC0gY29sVyAqIDAuNTtcbiAgICAgICAgY29uc3QgbWF4U2NhbkttID0gc2l0ZS5zY2FubmluZyA/IHNpdGUuc2NhblByb2dyZXNzICogTUFYX0RFUFRIX0tNIDogTUFYX0RFUFRIX0tNO1xuICAgICAgICBjb25zdCBzdGVwS20gPSAwLjIyO1xuICAgICAgICBmb3IgKGxldCBkID0gMC40OyBkIDwgbWF4U2NhbkttOyBkICs9IHN0ZXBLbSkge1xuICAgICAgICAgIGNvbnN0IHRlbXAgPSBnZXRUZW1wZXJhdHVyZUF0KHNpdGUueCwgZCk7XG4gICAgICAgICAgY29uc3QgeTAgPSBkZXB0aEttVG9ZKGQpO1xuICAgICAgICAgIGNvbnN0IHkxID0gZGVwdGhLbVRvWShNYXRoLm1pbihNQVhfREVQVEhfS00sIGQgKyBzdGVwS20gKyAwLjA1KSk7XG4gICAgICAgICAgY29uc3QgY29sb3IgPSB0aGlzLnBhcnNlUmdiYVRvSGV4KHRlbXBUb1JnYmEodGVtcCwgMSkpO1xuICAgICAgICAgIGhtLmZpbGxTdHlsZShjb2xvciwgcmV2ZWFsQWxwaGEgKiAoMC4zNiArIDAuNjQgKiAoZCAvIE1BWF9ERVBUSF9LTSkpKTtcbiAgICAgICAgICBobS5maWxsUmVjdChsZWZ0WCArIDE0LCB5MCwgY29sVyAtIDI4LCB5MSAtIHkwICsgMSk7XG5cbiAgICAgICAgICAvLyBFeHRyYSBsdW1pbm91cyBhbWJlci1nb2xkIHBvY2tldCBoaWdobGlnaHQgZm9yIHN1cGVyaG90IHpvbmVzXG4gICAgICAgICAgaWYgKHRlbXAgPj0gMjMwKSB7XG4gICAgICAgICAgICBjb25zdCBnbG93QWxwaGEgPSBNYXRoLm1pbigwLjQ1LCAoKHRlbXAgLSAyMzApIC8gMTgwKSAqIHJldmVhbEFscGhhICogMC44NSk7XG4gICAgICAgICAgICBobS5maWxsU3R5bGUoMHhmZmQxNjYsIGdsb3dBbHBoYSk7XG4gICAgICAgICAgICBobS5maWxsRWxsaXBzZShzaXRlLngsICh5MCArIHkxKSAqIDAuNSwgY29sVyAtIDYwLCAoeTEgLSB5MCkgKiAyLjIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBY3RpdmUgc2Nhbm5lciBzb25hciBzd2VlcCBiZWFtXG4gICAgICBpZiAoc2l0ZS5zY2FubmluZykge1xuICAgICAgICBjb25zdCBzd2VlcFkgPSBkZXB0aEttVG9ZKHNpdGUuc2NhblByb2dyZXNzICogTUFYX0RFUFRIX0tNKTtcbiAgICAgICAgZngubGluZVN0eWxlKDMsIDB4NTZjZmUxLCAwLjkpO1xuICAgICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZngubW92ZVRvKHNpdGUueCAtIDk1LCBzd2VlcFkpO1xuICAgICAgICBmeC5saW5lVG8oc2l0ZS54ICsgOTUsIHN3ZWVwWSk7XG4gICAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgICBmeC5maWxsU3R5bGUoMHg1NmNmZTEsIDAuMTYpO1xuICAgICAgICBmeC5maWxsVHJpYW5nbGUoc2l0ZS54LCBTVVJGQUNFX1ksIHNpdGUueCAtIDk1LCBzd2VlcFksIHNpdGUueCArIDk1LCBzd2VlcFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEdlb2xvZ2ljYWwgRmF1bHQgTGluZXNcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mYXVsdHMpIHtcbiAgICAgIGlmICghZi5kaXNjb3ZlcmVkICYmICFmLmFjdGl2ZSAmJiAhaXNUaXRsZSkgY29udGludWU7XG4gICAgICBjb25zdCB5U3RhcnQgPSBkZXB0aEttVG9ZKGYuZGVwdGhTdGFydEttKTtcbiAgICAgIGNvbnN0IHlFbmQgPSBkZXB0aEttVG9ZKGYuZGVwdGhFbmRLbSk7XG4gICAgICBjb25zdCBwdWxzZSA9IGYuYWN0aXZlID8gMC43ICsgMC4zICogTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDEwKSA6IDAuNDU7XG4gICAgICBjb25zdCBjb2xvciA9IGYuYWN0aXZlID8gMHhmZjRkNGQgOiAweGQ5YTA1YjtcblxuICAgICAgZmcubGluZVN0eWxlKGYuYWN0aXZlID8gNSA6IDIuNSwgY29sb3IsIHB1bHNlKTtcbiAgICAgIGZnLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc2VnbWVudHMgPSA4O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnbWVudHM7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gaSAvIHNlZ21lbnRzO1xuICAgICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihmLnhUb3AsIGYueEJvdHRvbSwgdCkgKyAoaSAlIDIgPT09IDAgPyAtOSA6IDkpO1xuICAgICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcih5U3RhcnQsIHlFbmQsIHQpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgZmcubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgZmcubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBmZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGlmIChmLmFjdGl2ZSkge1xuICAgICAgICBmZy5saW5lU3R5bGUoMTIsIDB4ZmY0ZDRkLCAwLjE4ICogcHVsc2UpO1xuICAgICAgICBmZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2xvc2VkLUxvb3AgV2VsbHMgJiBDaXJjdWxhdGluZyBUaGVybWFsIEZsdWlkXG4gICAgY29uc3QgdEZsb3cgPSB0aGlzLnNpbUNsb2NrICogMS40O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2l0ZSA9IHRoaXMuc2l0ZXNbaV07XG4gICAgICBjb25zdCBtYXJrZXIgPSB0aGlzLnNpdGVNYXJrZXJzW2ldO1xuICAgICAgY29uc3Qgd2VsbCA9IHNpdGUud2VsbDtcblxuICAgICAgbWFya2VyLnByb2JlU3ByaXRlLnNldFZpc2libGUoc2l0ZS5zY2FubmluZyk7XG4gICAgICBtYXJrZXIucmlnU3ByaXRlLnNldFZpc2libGUoQm9vbGVhbih3ZWxsKSk7XG5cbiAgICAgIGlmICh3ZWxsKSB7XG4gICAgICAgIGNvbnN0IHlFbmQgPSBkZXB0aEttVG9ZKHdlbGwuY3VycmVudERlcHRoS20pO1xuICAgICAgICBjb25zdCBsb29wSGFsZlcgPSAxNDtcblxuICAgICAgICAvLyBCb3JlaG9sZSBjYXNpbmcgc2hhZG93XG4gICAgICAgIGxnLmxpbmVTdHlsZSgzNCwgMHgxMzE3MjAsIDAuNzIpO1xuICAgICAgICBsZy5iZWdpblBhdGgoKTtcbiAgICAgICAgbGcubW92ZVRvKHdlbGwueCwgU1VSRkFDRV9ZICsgNCk7XG4gICAgICAgIGxnLmxpbmVUbyh3ZWxsLngsIHlFbmQpO1xuICAgICAgICBsZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gRG93bndhcmQgY29sZC1mbHVpZCBwaXBlIChjb29sIGN5YW4pXG4gICAgICAgIGxnLmxpbmVTdHlsZSg1LCAweDU2Y2ZlMSwgMC45Mik7XG4gICAgICAgIGxnLmJlZ2luUGF0aCgpO1xuICAgICAgICBsZy5tb3ZlVG8od2VsbC54IC0gbG9vcEhhbGZXLCBTVVJGQUNFX1kgKyA2KTtcbiAgICAgICAgbGcubGluZVRvKHdlbGwueCAtIGxvb3BIYWxmVywgeUVuZCAtIDEyKTtcbiAgICAgICAgbGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIEJvdHRvbSBVLWJlbmQgaGVhdCBleGNoYW5nZXIgY29pbCBpbiBob3QgZ3Jhbml0ZVxuICAgICAgICBjb25zdCBoZWF0R2xvdyA9IHdlbGwuYWN0aXZlID8gMHhmZmM4NTcgOiAweGUwOGU0NTtcbiAgICAgICAgbGcubGluZVN0eWxlKDcsIGhlYXRHbG93LCAwLjk1KTtcbiAgICAgICAgbGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGxnLmFyYyh3ZWxsLngsIHlFbmQgLSAxMiwgbG9vcEhhbGZXLCBNYXRoLlBJLCAwLCB0cnVlKTtcbiAgICAgICAgbGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIFVwd2FyZCBzdXBlcmhlYXRlZCBmbHVpZCBwaXBlIChnbG93aW5nIGFtYmVyKVxuICAgICAgICBsZy5saW5lU3R5bGUoNiwgaGVhdEdsb3csIDAuOTUpO1xuICAgICAgICBsZy5iZWdpblBhdGgoKTtcbiAgICAgICAgbGcubW92ZVRvKHdlbGwueCArIGxvb3BIYWxmVywgeUVuZCAtIDEyKTtcbiAgICAgICAgbGcubGluZVRvKHdlbGwueCArIGxvb3BIYWxmVywgU1VSRkFDRV9ZICsgNik7XG4gICAgICAgIGxnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBHbG93aW5nIHRoZXJtYWwgYXVyYSBhdCB0aGUgZGVlcCBsb29wIGJhc2VcbiAgICAgICAgaWYgKHdlbGwuYWN0aXZlKSB7XG4gICAgICAgICAgY29uc3QgYXVyYVIgPSAyNiArIE1hdGguc2luKHRoaXMuc2ltQ2xvY2sgKiA0ICsgd2VsbC5pZCkgKiA0O1xuICAgICAgICAgIGxnLmZpbGxTdHlsZSgweGZmYjcwMywgMC4yMik7XG4gICAgICAgICAgbGcuZmlsbENpcmNsZSh3ZWxsLngsIHlFbmQgLSA4LCBhdXJhUik7XG5cbiAgICAgICAgICAvLyBBbmltYXRlZCBjaXJjdWxhdGluZyB0aGVybWFsIGRyb3BsZXRzXG4gICAgICAgICAgY29uc3QgbnVtQmVhZHMgPSBNYXRoLm1heCgzLCBNYXRoLmZsb29yKHdlbGwuY3VycmVudERlcHRoS20gKiAxLjQpKTtcbiAgICAgICAgICBmb3IgKGxldCBiID0gMDsgYiA8IG51bUJlYWRzOyBiKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHBEb3duID0gKHRGbG93ICsgYiAvIG51bUJlYWRzKSAlIDE7XG4gICAgICAgICAgICBjb25zdCB5RG93biA9IFBoYXNlci5NYXRoLkxpbmVhcihTVVJGQUNFX1kgKyAxMiwgeUVuZCAtIDE0LCBwRG93bik7XG4gICAgICAgICAgICBmeC5maWxsU3R5bGUoMHg5MGUwZWYsIDAuOTUpO1xuICAgICAgICAgICAgZnguZmlsbENpcmNsZSh3ZWxsLnggLSBsb29wSGFsZlcsIHlEb3duLCAzLjMpO1xuXG4gICAgICAgICAgICBjb25zdCBwVXAgPSAodEZsb3cgKyBiIC8gbnVtQmVhZHMgKyAwLjUpICUgMTtcbiAgICAgICAgICAgIGNvbnN0IHlVcCA9IFBoYXNlci5NYXRoLkxpbmVhcih5RW5kIC0gMTQsIFNVUkZBQ0VfWSArIDEyLCBwVXApO1xuICAgICAgICAgICAgZnguZmlsbFN0eWxlKDB4ZmZlMDgyLCAwLjk4KTtcbiAgICAgICAgICAgIGZ4LmZpbGxDaXJjbGUod2VsbC54ICsgbG9vcEhhbGZXLCB5VXAsIDQuMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3VyZmFjZSBkaXN0cmljdCBoZWF0aW5nIHBpcGUgY29ubmVjdGluZyB3ZWxsIHRvIG5lYXJlc3QgY2l0eSBidWlsZGluZ3NcbiAgICAgICAgICBsZy5saW5lU3R5bGUoNCwgMHhmNWE2NDIsIDAuNzIpO1xuICAgICAgICAgIGxnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGxnLm1vdmVUbyh3ZWxsLnggLSA5NSwgU1VSRkFDRV9ZICsgMik7XG4gICAgICAgICAgbGcubGluZVRvKHdlbGwueCArIDk1LCBTVVJGQUNFX1kgKyAyKTtcbiAgICAgICAgICBsZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIH0gZWxzZSBpZiAod2VsbC5kcmlsbGluZykge1xuICAgICAgICAgIC8vIEFuaW1hdGVkIGRyaWxsIGhlYWQgc3BhcmtzXG4gICAgICAgICAgY29uc3Qgc3BhcmtDb2xvciA9IHRoaXMub3duZWRVcGdyYWRlcy5oYXMoJ21td2F2ZV9kcmlsbCcpID8gMHg1NmNmZTEgOiAweGZmZDE2NjtcbiAgICAgICAgICBmeC5maWxsU3R5bGUoc3BhcmtDb2xvciwgMC45KTtcbiAgICAgICAgICBmeC5maWxsQ2lyY2xlKHdlbGwueCwgeUVuZCwgOCArIE1hdGguc2luKHRoaXMuc2ltQ2xvY2sgKiAyNCkgKiAzKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBzdXJmYWNlIGJhZGdlIGZvciB3ZWxsIHN0YXRlXG4gICAgICAgIGlmICh3ZWxsLnByZXNzdXJlU3Bpa2luZykge1xuICAgICAgICAgIGNvbnN0IGZsYXNoID0gTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDEyKSA+IDA7XG4gICAgICAgICAgbWFya2VyLnJpbmcuc2V0RmlsbFN0eWxlKDB4ZmY0ZDRkLCBmbGFzaCA/IDAuNTUgOiAwLjIyKTtcbiAgICAgICAgICBtYXJrZXIucmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGZmZDE2NiwgMSk7XG4gICAgICAgICAgbWFya2VyLmJhZGdlLnNldFRleHQoJ1ZFTlQgVkFMVkUhJyk7XG4gICAgICAgICAgbWFya2VyLmJhZGdlLnNldFN0eWxlKHsgYmFja2dyb3VuZENvbG9yOiAnI2ZmNGQ0ZCcsIGNvbG9yOiAnI2ZmZmZmZicgfSk7XG4gICAgICAgIH0gZWxzZSBpZiAod2VsbC5uZWFyQWN0aXZlRmF1bHQpIHtcbiAgICAgICAgICBtYXJrZXIucmluZy5zZXRGaWxsU3R5bGUoMHhmZjdiMDAsIDAuNDUpO1xuICAgICAgICAgIG1hcmtlci5yaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmY0ZDRkLCAxKTtcbiAgICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0VGV4dCgnRkFVTFQgUklTSyEnKTtcbiAgICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjZmY3YjAwJywgY29sb3I6ICcjMWIxMTA4JyB9KTtcbiAgICAgICAgfSBlbHNlIGlmICh3ZWxsLmRyaWxsaW5nKSB7XG4gICAgICAgICAgbWFya2VyLnJpbmcuc2V0RmlsbFN0eWxlKDB4ZjVhNjQyLCAwLjI1KTtcbiAgICAgICAgICBtYXJrZXIucmluZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZkMTY2LCAwLjkpO1xuICAgICAgICAgIG1hcmtlci5iYWRnZS5zZXRUZXh0KGAke3dlbGwuY3VycmVudERlcHRoS20udG9GaXhlZCgxKX0ga21gKTtcbiAgICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjZjVhNjQyJywgY29sb3I6ICcjMWExMjBhJyB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBtYXJrZXIucmluZy5zZXRGaWxsU3R5bGUoMHg0YWRlODAsIDAuMik7XG4gICAgICAgICAgbWFya2VyLnJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDRhZGU4MCwgMC45KTtcbiAgICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0VGV4dChgJHt3ZWxsLm91dHB1dE13fSBNVyBcdTIwMjIgJHtNYXRoLnJvdW5kKHdlbGwudGVtcGVyYXR1cmVDKX1cdTAwQjBDYCk7XG4gICAgICAgICAgbWFya2VyLmJhZGdlLnNldFN0eWxlKHsgYmFja2dyb3VuZENvbG9yOiAnIzIyYzU1ZScsIGNvbG9yOiAnIzBkMWIxMicgfSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2l0ZS5zY2FubmluZykge1xuICAgICAgICBtYXJrZXIucmluZy5zZXRGaWxsU3R5bGUoMHg1NmNmZTEsIDAuMyk7XG4gICAgICAgIG1hcmtlci5yaW5nLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg1NmNmZTEsIDEpO1xuICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0VGV4dChgU0NBTiAke01hdGgucm91bmQoc2l0ZS5zY2FuUHJvZ3Jlc3MgKiAxMDApfSVgKTtcbiAgICAgICAgbWFya2VyLmJhZGdlLnNldFN0eWxlKHsgYmFja2dyb3VuZENvbG9yOiAnIzU2Y2ZlMScsIGNvbG9yOiAnIzBmMTcyYScgfSk7XG4gICAgICB9IGVsc2UgaWYgKHNpdGUuc2Nhbm5lZCkge1xuICAgICAgICBtYXJrZXIucmluZy5zZXRGaWxsU3R5bGUoMHhmNWE2NDIsIDAuMjgpO1xuICAgICAgICBtYXJrZXIucmluZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZkMTY2LCAwLjk1KTtcbiAgICAgICAgY29uc3QgdGVtcEF0VGFyZ2V0ID0gTWF0aC5yb3VuZChnZXRUZW1wZXJhdHVyZUF0KHNpdGUueCwgdGhpcy50YXJnZXREZXB0aEttKSk7XG4gICAgICAgIG1hcmtlci5iYWRnZS5zZXRUZXh0KGBEUklMTCAoJHt0ZW1wQXRUYXJnZXR9XHUwMEIwQylgKTtcbiAgICAgICAgbWFya2VyLmJhZGdlLnNldFN0eWxlKHsgYmFja2dyb3VuZENvbG9yOiAnI2ZmZDE2NicsIGNvbG9yOiAnIzFiMTQwYycgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtYXJrZXIucmluZy5zZXRGaWxsU3R5bGUoMHg1NmNmZTEsIDAuMTgpO1xuICAgICAgICBtYXJrZXIucmluZy5zZXRTdHJva2VTdHlsZSgyLCAweDkwZTBlZiwgMC44NSk7XG4gICAgICAgIG1hcmtlci5iYWRnZS5zZXRUZXh0KCdTQ0FOICQyMCcpO1xuICAgICAgICBtYXJrZXIuYmFkZ2Uuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjMWUyOTNiJywgY29sb3I6ICcjZTJlOGYwJyB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBXaW50ZXIgU25vdyAmIFZhbHZlIFJlbGllZiBTdGVhbSBQdWZmc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNub3dmbGFrZXMpIHtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweGYwZjZmZiwgcy5hbHBoYSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3RlYW1QdWZmcykge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpICogMC43MjtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweGZmZmZmZiwgYSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gV2FybSBjaXR5IHdpbmRvdyBnbG93IHRpbnQgYXMgY2l0eSBoZWF0aW5nIGRlbWFuZCBpcyBtZXRcbiAgICBjb25zdCB3YXJtUmF0aW8gPSBNYXRoLm1pbigxLCB0aGlzLnN1cHBseU13IC8gTWF0aC5tYXgoMSwgdGhpcy5kZW1hbmRNdykpO1xuICAgIGNvbnN0IHRpbnRDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgUGhhc2VyLkRpc3BsYXkuQ29sb3IuVmFsdWVUb0NvbG9yKDB4YWVjOGU4KSxcbiAgICAgIFBoYXNlci5EaXNwbGF5LkNvbG9yLlZhbHVlVG9Db2xvcigweGZmZmZmZiksXG4gICAgICAxMDAsXG4gICAgICBNYXRoLnJvdW5kKHdhcm1SYXRpbyAqIDEwMClcbiAgICApO1xuICAgIGNvbnN0IGhleFRpbnQgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5HZXRDb2xvcih0aW50Q29sb3IuciwgdGludENvbG9yLmcsIHRpbnRDb2xvci5iKTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuY2l0eVNwcml0ZXMpIHtcbiAgICAgIHNwLnNldFRpbnQoaGV4VGludCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwYXJzZVJnYmFUb0hleChyZ2JhOiBzdHJpbmcpOiBudW1iZXIge1xuICAgIGNvbnN0IG0gPSByZ2JhLm1hdGNoKC9cXGQrL2cpO1xuICAgIGlmICghbSB8fCBtLmxlbmd0aCA8IDMpIHJldHVybiAweGY1YTY0MjtcbiAgICByZXR1cm4gKChOdW1iZXIobVswXSkgJiAweGZmKSA8PCAxNikgfCAoKE51bWJlcihtWzFdKSAmIDB4ZmYpIDw8IDgpIHwgKE51bWJlcihtWzJdKSAmIDB4ZmYpO1xuICB9XG5cbiAgLy8gLS0tLSBIVUQgU25hcHNob3QgJiBEZWJ1ZyBTdGF0ZSAtLS0tXG5cbiAgcHVibGljIGdldEh1ZFNuYXBzaG90KCk6IEh1ZFNuYXBzaG90IHtcbiAgICBjb25zdCBtaWxlc3RvbmUgPSBNSUxFU1RPTkVTW01hdGgubWluKHRoaXMubWlsZXN0b25lSW5kZXgsIE1JTEVTVE9ORVMubGVuZ3RoIC0gMSldO1xuICAgIGNvbnN0IHNwaWtpbmdTaXRlID0gdGhpcy5zaXRlcy5maW5kKChzKSA9PiBzLndlbGw/LnByZXNzdXJlU3Bpa2luZyk7XG4gICAgY29uc3QgZmF1bHRTaXRlID0gdGhpcy5zaXRlcy5maW5kKChzKSA9PiBzLndlbGw/Lm5lYXJBY3RpdmVGYXVsdCk7XG5cbiAgICBsZXQgYWN0aXZlQWxlcnQ6IEh1ZFNuYXBzaG90WydhY3RpdmVBbGVydCddID0gbnVsbDtcbiAgICBpZiAoc3Bpa2luZ1NpdGU/LndlbGwpIHtcbiAgICAgIGFjdGl2ZUFsZXJ0ID0ge1xuICAgICAgICB0eXBlOiAncHJlc3N1cmUnLFxuICAgICAgICB3ZWxsSWQ6IHNwaWtpbmdTaXRlLndlbGwuaWQsXG4gICAgICAgIHNpdGVJbmRleDogc3Bpa2luZ1NpdGUuaW5kZXgsXG4gICAgICAgIG1lc3NhZ2U6IGBQcmVzc3VyZSBzcGlrZSBpbiAke3NwaWtpbmdTaXRlLmxhYmVsfSEgVmVudCB0aGUgcmVsaWVmIHZhbHZlIG5vdy5gLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ1ZlbnQgVmFsdmUnXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoZmF1bHRTaXRlPy53ZWxsKSB7XG4gICAgICBhY3RpdmVBbGVydCA9IHtcbiAgICAgICAgdHlwZTogJ3NlaXNtaWMnLFxuICAgICAgICB3ZWxsSWQ6IGZhdWx0U2l0ZS53ZWxsLmlkLFxuICAgICAgICBzaXRlSW5kZXg6IGZhdWx0U2l0ZS5pbmRleCxcbiAgICAgICAgbWVzc2FnZTogYEFjdGl2ZSBmYXVsdCB0cmVtb3IgdW5kZXIgJHtmYXVsdFNpdGUubGFiZWx9ISBSZWxvY2F0ZSB3ZWxsIHRvIGNhbG1lciByb2NrLmAsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnUmVsb2NhdGUgV2VsbCdcbiAgICAgIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzdXBwbHlNdzogdGhpcy5zdXBwbHlNdyxcbiAgICAgIGRlbWFuZE13OiB0aGlzLmRlbWFuZE13LFxuICAgICAgY3JlZGl0czogTWF0aC5mbG9vcih0aGlzLmNyZWRpdHMpLFxuICAgICAgY2FyYm9uU2F2ZWRUb25zOiBNYXRoLmZsb29yKHRoaXMuY2FyYm9uU2F2ZWRUb25zKSxcbiAgICAgIG1pbGVzdG9uZUluZGV4OiB0aGlzLm1pbGVzdG9uZUluZGV4LFxuICAgICAgbWlsZXN0b25lVGl0bGU6IHRoaXMubWlsZXN0b25lSW5kZXggPj0gTUlMRVNUT05FUy5sZW5ndGggPyAnQWxsIE1pbGVzdG9uZXMgQ29tcGxldGUhJyA6IG1pbGVzdG9uZS50aXRsZSxcbiAgICAgIG1pbGVzdG9uZURlc2M6XG4gICAgICAgIHRoaXMubWlsZXN0b25lSW5kZXggPj0gTUlMRVNUT05FUy5sZW5ndGhcbiAgICAgICAgICA/ICdSZWdpb24gcG93ZXJlZCAyNC83IGJ5IGNsZWFuIHBsYW5ldGFyeSBoZWF0IGxvb3BzISdcbiAgICAgICAgICA6IG1pbGVzdG9uZS5kZXNjcmlwdGlvbixcbiAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgIHRhcmdldERlcHRoS206IHRoaXMudGFyZ2V0RGVwdGhLbSxcbiAgICAgIG1heERlcHRoS206IHRoaXMuZ2V0TWF4RGVwdGhLbSgpLFxuICAgICAgZHJpbGxDb3N0OiB0aGlzLmdldERyaWxsQ29zdCh0aGlzLnRhcmdldERlcHRoS20pLFxuICAgICAgb3duZWRVcGdyYWRlczogQXJyYXkuZnJvbSh0aGlzLm93bmVkVXBncmFkZXMpLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHR1dG9yaWFsSGlkZGVuOiB0aGlzLnR1dG9yaWFsSGlkZGVuLFxuICAgICAgYWN0aXZlQWxlcnQsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpbyA/IHRoaXMuYXVkaW8uaXNNdXRlZCgpIDogZmFsc2UsXG4gICAgICB3ZWxsQ291bnQ6IHRoaXMuc2l0ZXMuZmlsdGVyKChzKSA9PiBCb29sZWFuKHMud2VsbCkpLmxlbmd0aCxcbiAgICAgIHNjYW5uZWRDb3VudDogdGhpcy5zaXRlcy5maWx0ZXIoKHMpID0+IHMuc2Nhbm5lZCkubGVuZ3RoXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlbWl0SHVkKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2h1ZCcsIHRoaXMuZ2V0SHVkU25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IERyaWxsU2l0ZSwgRmF1bHRMaW5lLCBIb3RzcG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAyMTAwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDk2MDtcbmV4cG9ydCBjb25zdCBTVVJGQUNFX1kgPSAyNDA7XG5leHBvcnQgY29uc3QgQk9UVE9NX1kgPSA5MjA7XG5leHBvcnQgY29uc3QgTUFYX0RFUFRIX0tNID0gMTAuMDtcblxuZXhwb3J0IGNvbnN0IFNJVEVfUE9TSVRJT05TID0gW1xuICB7IGxhYmVsOiAnU2l0ZSBBJywgeDogMjQwIH0sXG4gIHsgbGFiZWw6ICdTaXRlIEInLCB4OiA1MTAgfSxcbiAgeyBsYWJlbDogJ1NpdGUgQycsIHg6IDc4MCB9LFxuICB7IGxhYmVsOiAnU2l0ZSBEJywgeDogMTA1MCB9LFxuICB7IGxhYmVsOiAnU2l0ZSBFJywgeDogMTMyMCB9LFxuICB7IGxhYmVsOiAnU2l0ZSBGJywgeDogMTU5MCB9LFxuICB7IGxhYmVsOiAnU2l0ZSBHJywgeDogMTg2MCB9XG5dO1xuXG5leHBvcnQgY29uc3QgSE9UU1BPVFM6IEhvdHNwb3RbXSA9IFtcbiAgLy8gQWNjZXNzaWJsZSBzaGFsbG93LXRvLW1pZCB3YXJtIGdyYW5pdGUgcG9ja2V0IG5lYXIgU2l0ZSBDICYgRCBmb3IgZ3JlYXQgb25ib2FyZGluZ1xuICB7IHg6IDc5MCwgZGVwdGhLbTogNC4yLCByYWRpdXNYOiAyMDAsIHJhZGl1c0ttOiAxLjksIGJvbnVzQzogODIgfSxcbiAgeyB4OiAxMzEwLCBkZXB0aEttOiA0LjYsIHJhZGl1c1g6IDIxMCwgcmFkaXVzS206IDIuMCwgYm9udXNDOiA4OCB9LFxuICAvLyBEZWVwIHN1cGVyaG90IDdcdTIwMTMxMCBrbSBzY2FsZGluZyBncmFuaXRlIGNoYW1iZXJzXG4gIHsgeDogNTAwLCBkZXB0aEttOiA4LjIsIHJhZGl1c1g6IDI0MCwgcmFkaXVzS206IDIuMywgYm9udXNDOiAxMjggfSxcbiAgeyB4OiAxMDUwLCBkZXB0aEttOiA4LjgsIHJhZGl1c1g6IDI2MCwgcmFkaXVzS206IDIuNCwgYm9udXNDOiAxNDIgfSxcbiAgeyB4OiAxNjIwLCBkZXB0aEttOiA3LjksIHJhZGl1c1g6IDIzMCwgcmFkaXVzS206IDIuMiwgYm9udXNDOiAxMjQgfSxcbiAgeyB4OiAxODcwLCBkZXB0aEttOiA5LjAsIHJhZGl1c1g6IDIyMCwgcmFkaXVzS206IDIuMSwgYm9udXNDOiAxMzUgfSxcbiAgLy8gQ29vbCBzbGF0ZSBwb2NrZXQgbmVhciBTaXRlIEEgc2hhbGxvd1xuICB7IHg6IDI0MCwgZGVwdGhLbTogMy41LCByYWRpdXNYOiAxODAsIHJhZGl1c0ttOiAxLjgsIGJvbnVzQzogLTI4IH1cbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RyYXR1bUxheWVyIHtcbiAgbmFtZTogc3RyaW5nO1xuICBzdGFydEttOiBudW1iZXI7XG4gIGVuZEttOiBudW1iZXI7XG4gIGJhc2VDb2xvcjogc3RyaW5nO1xuICBhY2NlbnRDb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgU1RSQVRBX0xBWUVSUzogU3RyYXR1bUxheWVyW10gPSBbXG4gIHtcbiAgICBuYW1lOiAnVG9wc29pbCAmIEdsYWNpYWwgVGlsbCcsXG4gICAgc3RhcnRLbTogMCxcbiAgICBlbmRLbTogMS41LFxuICAgIGJhc2VDb2xvcjogJyM0MDRjNWMnLFxuICAgIGFjY2VudENvbG9yOiAnIzMyM2M0YSdcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdTZWRpbWVudGFyeSBTYW5kc3RvbmUnLFxuICAgIHN0YXJ0S206IDEuNSxcbiAgICBlbmRLbTogNC4wLFxuICAgIGJhc2VDb2xvcjogJyM1YzRiNDcnLFxuICAgIGFjY2VudENvbG9yOiAnIzRkM2QzYSdcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdCYXNlbWVudCBHcmFuaXRlJyxcbiAgICBzdGFydEttOiA0LjAsXG4gICAgZW5kS206IDcuMCxcbiAgICBiYXNlQ29sb3I6ICcjNzIzZDMxJyxcbiAgICBhY2NlbnRDb2xvcjogJyM1YzJmMjcnXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnU2NhbGRpbmcgRGVlcCBHcmFuaXRlJyxcbiAgICBzdGFydEttOiA3LjAsXG4gICAgZW5kS206IDEwLjAsXG4gICAgYmFzZUNvbG9yOiAnIzhkMzkyMScsXG4gICAgYWNjZW50Q29sb3I6ICcjYjk0ZjFlJ1xuICB9XG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZGVwdGhLbVRvWShkZXB0aEttOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUFYX0RFUFRIX0tNLCBkZXB0aEttKSk7XG4gIHJldHVybiBTVVJGQUNFX1kgKyAoY2xhbXBlZCAvIE1BWF9ERVBUSF9LTSkgKiAoQk9UVE9NX1kgLSBTVVJGQUNFX1kpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24geVRvRGVwdGhLbSh5OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCByYXRpbyA9ICh5IC0gU1VSRkFDRV9ZKSAvIChCT1RUT01fWSAtIFNVUkZBQ0VfWSk7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbihNQVhfREVQVEhfS00sIHJhdGlvICogTUFYX0RFUFRIX0tNKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUZW1wZXJhdHVyZUF0KHg6IG51bWJlciwgZGVwdGhLbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgLy8gQmFzZSBFYXJ0aCBnZW90aGVybWFsIGdyYWRpZW50OiAxMlx1MDBCMEMgc3VyZmFjZSArIH4zMFx1MDBCMEMgcGVyIGttXG4gIGxldCB0ZW1wID0gMTIgKyBkZXB0aEttICogMzAuNTtcbiAgZm9yIChjb25zdCBoIG9mIEhPVFNQT1RTKSB7XG4gICAgY29uc3QgZHggPSAoeCAtIGgueCkgLyBoLnJhZGl1c1g7XG4gICAgY29uc3QgZHogPSAoZGVwdGhLbSAtIGguZGVwdGhLbSkgLyBoLnJhZGl1c0ttO1xuICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeiAqIGR6O1xuICAgIGlmIChkaXN0U3EgPCAzLjUpIHtcbiAgICAgIHRlbXAgKz0gaC5ib251c0MgKiBNYXRoLmV4cCgtZGlzdFNxICogMS40NSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBNYXRoLm1heCg4LCBNYXRoLm1pbig0NDAsIHRlbXApKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBUb0NvbG9ySGV4KHRlbXBDOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAodGVtcEMgPCA4MCkgcmV0dXJuIDB4NDU3YjlkOyAvLyBDb29sIHNsYXRlIGJsdWVcbiAgaWYgKHRlbXBDIDwgMTUwKSByZXR1cm4gMHg4ZDZlNjM7IC8vIFdhcm0gZWFydGhlbiBicm93blxuICBpZiAodGVtcEMgPCAyMjApIHJldHVybiAweGQ5NzIzNjsgLy8gQ29wcGVyXG4gIGlmICh0ZW1wQyA8IDMwMCkgcmV0dXJuIDB4ZjVhNjQyOyAvLyBSaWNoIGFtYmVyXG4gIHJldHVybiAweGZmZDE2NjsgLy8gU2NhbGRpbmcgYnJpZ2h0IGdvbGRcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBUb1JnYmEodGVtcEM6IG51bWJlciwgYWxwaGE6IG51bWJlcik6IHN0cmluZyB7XG4gIC8vIFNtb290aCBjb2xvciByYW1wOiBjb29sIGJsdWUtc2xhdGUgLT4gY29wcGVyIC0+IGFtYmVyIC0+IGdsb3dpbmcgZ29sZFxuICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHRlbXBDIC0gMzApIC8gMzYwKSk7XG4gIGxldCByOiBudW1iZXI7XG4gIGxldCBnOiBudW1iZXI7XG4gIGxldCBiOiBudW1iZXI7XG4gIGlmICh0IDwgMC4zNSkge1xuICAgIGNvbnN0IGsgPSB0IC8gMC4zNTtcbiAgICByID0gTWF0aC5yb3VuZCg1OCArIGsgKiAoMTU1IC0gNTgpKTtcbiAgICBnID0gTWF0aC5yb3VuZCgxMDggKyBrICogKDEwMiAtIDEwOCkpO1xuICAgIGIgPSBNYXRoLnJvdW5kKDE0OCArIGsgKiAoODIgLSAxNDgpKTtcbiAgfSBlbHNlIGlmICh0IDwgMC43KSB7XG4gICAgY29uc3QgayA9ICh0IC0gMC4zNSkgLyAwLjM1O1xuICAgIHIgPSBNYXRoLnJvdW5kKDE1NSArIGsgKiAoMjQyIC0gMTU1KSk7XG4gICAgZyA9IE1hdGgucm91bmQoMTAyICsgayAqICgxNDggLSAxMDIpKTtcbiAgICBiID0gTWF0aC5yb3VuZCg4MiArIGsgKiAoNDYgLSA4MikpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGsgPSAodCAtIDAuNykgLyAwLjM7XG4gICAgciA9IE1hdGgucm91bmQoMjQyICsgayAqICgyNTUgLSAyNDIpKTtcbiAgICBnID0gTWF0aC5yb3VuZCgxNDggKyBrICogKDIyMiAtIDE0OCkpO1xuICAgIGIgPSBNYXRoLnJvdW5kKDQ2ICsgayAqICgxMTIgLSA0NikpO1xuICB9XG4gIHJldHVybiBgcmdiYSgke3J9LCAke2d9LCAke2J9LCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU2l0ZXMoKTogRHJpbGxTaXRlW10ge1xuICByZXR1cm4gU0lURV9QT1NJVElPTlMubWFwKChwb3MsIGluZGV4KSA9PiB7XG4gICAgbGV0IHBlYWsgPSAwO1xuICAgIGZvciAobGV0IGQgPSAyOyBkIDw9IDkuNTsgZCArPSAwLjUpIHtcbiAgICAgIHBlYWsgPSBNYXRoLm1heChwZWFrLCBnZXRUZW1wZXJhdHVyZUF0KHBvcy54LCBkKSk7XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBpbmRleCxcbiAgICAgIGxhYmVsOiBwb3MubGFiZWwsXG4gICAgICB4OiBwb3MueCxcbiAgICAgIHNjYW5uZWQ6IGZhbHNlLFxuICAgICAgc2Nhbm5pbmc6IGZhbHNlLFxuICAgICAgc2NhblByb2dyZXNzOiAwLFxuICAgICAgcGVha1RlbXBDOiBNYXRoLnJvdW5kKHBlYWspLFxuICAgICAgd2VsbDogbnVsbFxuICAgIH07XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbEZhdWx0cygpOiBGYXVsdExpbmVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdmYXVsdF93ZXN0JyxcbiAgICAgIHNpdGVJbmRleDogMSwgLy8gU2l0ZSBCXG4gICAgICB4VG9wOiA0ODUsXG4gICAgICB4Qm90dG9tOiA1NTUsXG4gICAgICBkZXB0aFN0YXJ0S206IDIuMixcbiAgICAgIGRlcHRoRW5kS206IDkuMixcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB0cmVtb3JUaW1lcjogMCxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2ZhdWx0X2NlbnRlcicsXG4gICAgICBzaXRlSW5kZXg6IDMsIC8vIFNpdGUgRFxuICAgICAgeFRvcDogMTA4NSxcbiAgICAgIHhCb3R0b206IDEwMTUsXG4gICAgICBkZXB0aFN0YXJ0S206IDMuMCxcbiAgICAgIGRlcHRoRW5kS206IDkuNixcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB0cmVtb3JUaW1lcjogMCxcbiAgICAgIGRpc2NvdmVyZWQ6IGZhbHNlXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2ZhdWx0X2Vhc3QnLFxuICAgICAgc2l0ZUluZGV4OiA1LCAvLyBTaXRlIEZcbiAgICAgIHhUb3A6IDE1NjAsXG4gICAgICB4Qm90dG9tOiAxNjMwLFxuICAgICAgZGVwdGhTdGFydEttOiAyLjUsXG4gICAgICBkZXB0aEVuZEttOiA5LjAsXG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgdHJlbW9yVGltZXI6IDAsXG4gICAgICBkaXNjb3ZlcmVkOiBmYWxzZVxuICAgIH1cbiAgXTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkLCBDb25jZXB0SWQsIEdsb3NzYXJ5RW50cnksIE1pbGVzdG9uZURlZiwgVXBncmFkZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgdGhlcm1hbF9ncmFkaWVudDoge1xuICAgIGlkOiAndGhlcm1hbF9ncmFkaWVudCcsXG4gICAga2lja2VyOiAnU3RlcCAxIFx1MjAyMiBTdWJzdXJmYWNlIE1hcHBpbmcnLFxuICAgIHRpdGxlOiAnVGhlcm1hbCBHcmFkaWVudCcsXG4gICAgYm9keTpcbiAgICAgICdFYXJ0aCBnZXRzIHdhcm1lciB0aGUgZGVlcGVyIHlvdSBkaWcgXHUyMDE0IHJvdWdobHkgMjVcdTIwMTMzNVx1MDBCMEMgaG90dGVyIGV2ZXJ5IGtpbG9tZXRlciEgU29tZSB1bmRlcmdyb3VuZCB6b25lcyBoaWRlIGV4dHJhLWhvdCBncmFuaXRlIHBvY2tldHMgZ2xvd2luZyBicmlnaHQgYW1iZXIgb24geW91ciBzY2FubmVyLiBDb29sZXIgc2xhdGUtYmx1ZSBhcmVhcyBob2xkIGxlc3MgaGVhdC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLXdvcmxkIGNvbm5lY3Rpb246IEdlb2xvZ2lzdHMgdXNlIHNlaXNtaWMgc2Vuc29ycyBhbmQgdGVtcGVyYXR1cmUgcHJvYmVzIHRvIG1hcCB1bmRlcmdyb3VuZCByb2NrIGxheWVycyBiZWZvcmUgYnJpbmdpbmcgaW4gYSBkcmlsbCByaWcuJ1xuICB9LFxuICBjbG9zZWRfbG9vcDoge1xuICAgIGlkOiAnY2xvc2VkX2xvb3AnLFxuICAgIGtpY2tlcjogJ1N0ZXAgMiBcdTIwMjIgQ2xlYW4gRW5lcmd5IExvb3AnLFxuICAgIHRpdGxlOiAnQ2xvc2VkLUxvb3AgRGVlcCBXZWxsJyxcbiAgICBib2R5OlxuICAgICAgJ1lvdXIgZHJpbGwganVzdCBjb21wbGV0ZWQgYSBjbG9zZWQtbG9vcCBoZWF0IGV4Y2hhbmdlciEgQ29vbCBmbHVpZCB0cmF2ZWxzIGRvd24gb25lIHBpcGUsIGFic29yYnMgaGVhdCBmcm9tIHNjYWxkaW5nIHJvY2ssIGFuZCByaXNlcyBiYWNrIHVwIGdsb3dpbmcgYW1iZXIgdG8gd2FybSBob21lcyBhbmQgc3BpbiBlbGVjdHJpYyB0dXJiaW5lcyBcdTIwMTQgYWxsIHdpdGhvdXQgcHVtcGluZyB1bmRlcmdyb3VuZCB3YXRlciBvciBidXJuaW5nIGZ1ZWwuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnUmVhbC13b3JsZCBjb25uZWN0aW9uOiBCZWNhdXNlIEVhcnRoXHUyMDE5cyBpbnRlcm5hbCBoZWF0IG5ldmVyIHR1cm5zIG9mZiwgZGVlcCBjbG9zZWQtbG9vcCBnZW90aGVybWFsIHByb3ZpZGVzIHN0ZWFkeSAyNC83IFwiQmFzZWxvYWQgUG93ZXJcIiBldmVuIG9uIGZyZWV6aW5nLCB3aW5kbGVzcyB3aW50ZXIgbmlnaHRzLidcbiAgfSxcbiAgcHJlc3N1cmVfc3Bpa2U6IHtcbiAgICBpZDogJ3ByZXNzdXJlX3NwaWtlJyxcbiAgICBraWNrZXI6ICdTYWZldHkgQWxlcnQgXHUyMDIyIEZsdWlkIFBoeXNpY3MnLFxuICAgIHRpdGxlOiAnUHJlc3N1cmUgU3Bpa2UgJiBSZWxpZWYgVmFsdmUnLFxuICAgIGJvZHk6XG4gICAgICAnU3VwZXJoZWF0ZWQgZmx1aWQgZXhwYW5kcyByYXBpZGx5ISBXaGVuIGEgd2VsbFx1MjAxOXMgcHJlc3N1cmUgZ2F1Z2UgZmxhc2hlcyByZWQsIHNlbGVjdCB0aGUgVkFMVkUgdG9vbCAob3IgdGFwIHRoZSBnbG93aW5nIHZhbHZlIGJhZGdlIG9uIHRoZSB3ZWxsKSB0byBzYWZlbHkgdmVudCBleGNlc3Mgc3RlYW0gYW5kIGtlZXAgdGhlIHBpcGVzIHN0ZWFkeS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLXdvcmxkIGNvbm5lY3Rpb246IEdlb3RoZXJtYWwgcGxhbnRzIHVzZSBwcmVzc3VyZS1yZWxpZWYgdmFsdmVzIGFuZCBzZW5zb3JzXHUyMDE0anVzdCBsaWtlIGEgaGlnaC10ZWNoIHRlYXBvdCB3aGlzdGxlXHUyMDE0dG8ga2VlcCBkZWVwIGhlYXQgbG9vcHMgcnVubmluZyBzYWZlbHkuJ1xuICB9LFxuICBmYXVsdF9saW5lOiB7XG4gICAgaWQ6ICdmYXVsdF9saW5lJyxcbiAgICBraWNrZXI6ICdHZW9sb2d5IEFsZXJ0IFx1MjAyMiBDcnVzdCBNb3ZlbWVudCcsXG4gICAgdGl0bGU6ICdTaGlmdGluZyBGYXVsdCBMaW5lJyxcbiAgICBib2R5OlxuICAgICAgJ0EgZGVlcCBjcmFjayBpbiB0aGUgcm9ja1x1MjAxNGNhbGxlZCBhIGZhdWx0IGxpbmVcdTIwMTRqdXN0IHNoaWZ0ZWQhIERyaWxsaW5nIG9yIHJ1bm5pbmcgYSB3ZWxsIHJpZ2h0IHRocm91Z2ggYW4gYWN0aXZlIGZhdWx0IGNhbiBjYXVzZSB0aW55IHRyZW1vcnMgYW5kIGN1dCBwb3dlciBvdXRwdXQuIFVzZSB0aGUgVkFMVkUgLyBNT1ZFIHRvb2wgdG8gc2FmZWx5IHNlYWwgYW5kIHJlbG9jYXRlIHRoYXQgd2VsbCB0byBhIGNhbG1lciBzaXRlLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwtd29ybGQgY29ubmVjdGlvbjogTW9kZXJuIGdlb3RoZXJtYWwgZW5naW5lZXJzIG1vbml0b3IgbWljcm8tc2Vpc21pYyBzZW5zb3JzIGNvbnRpbnVvdXNseSBhbmQgYXZvaWQgYWN0aXZlIHRlY3RvbmljIGZhdWx0cyB0byBrZWVwIGNvbW11bml0aWVzIHNhZmUuJ1xuICB9LFxuICBkcmlsbF9hbGxveXM6IHtcbiAgICBpZDogJ2RyaWxsX2FsbG95cycsXG4gICAga2lja2VyOiAnRW5naW5lZXJpbmcgVXBncmFkZSBcdTIwMjIgRGVlcCBDcnVzdCcsXG4gICAgdGl0bGU6ICdEZWVwLURyaWxsIEJpdCBBbGxveXMgJiBNaWxsaW1ldGVyLVdhdmUnLFxuICAgIGJvZHk6XG4gICAgICAnT3JkaW5hcnkgc3RlZWwgYml0cyB3ZWFyIG91dCBpbiBoYXJkIGdyYW5pdGUgYmVsb3cgNC41IGttLiBPcGVuIHRoZSBVUEdSQURFUyBsYWIgdG8gdW5sb2NrIERpYW1vbmQtVHVuZ3N0ZW4gQWxsb3kgYml0cyAoNy41IGttKSBhbmQgTWlsbGltZXRlci1XYXZlIEd5cm90cm9uIGRyaWxscyAoMTAga20pIHRoYXQgdmFwb3JpemUgc29saWQgcm9jayB0byByZWFjaCAzNTBcdTAwQjBDKyBncmFuaXRlIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwtd29ybGQgY29ubmVjdGlvbjogUmVzZWFyY2hlcnMgYXJlIHVzaW5nIG1pbGxpbWV0ZXItd2F2ZSBlbmVyZ3kgYmVhbXNcdTIwMTRvcmlnaW5hbGx5IGJ1aWx0IGZvciBmdXNpb24gbGFic1x1MjAxNHRvIGRyaWxsIHVsdHJhLWRlZXAgZ2VvdGhlcm1hbCB3ZWxscyBhbnl3aGVyZSBvbiBFYXJ0aC4nXG4gIH0sXG4gIHJlZ2lvbmFsX2ludGVyY29ubmVjdDoge1xuICAgIGlkOiAncmVnaW9uYWxfaW50ZXJjb25uZWN0JyxcbiAgICBraWNrZXI6ICdHcmlkIE1pbGVzdG9uZSBcdTIwMjIgQ2xlYW4gRnV0dXJlJyxcbiAgICB0aXRsZTogJ1JlZ2lvbmFsIEdyaWQgSW50ZXJjb25uZWN0JyxcbiAgICBib2R5OlxuICAgICAgJ1lvdXIgZ2VvdGhlcm1hbCB3ZWxscyBub3cgZ2VuZXJhdGUgZW5vdWdoIHN0ZWFkeSB3aW50ZXIgaGVhdCB0byBoZWxwIG5laWdoYm9yaW5nIHRvd25zISBCdWlsZCB0aGUgUmVnaW9uYWwgSW50ZXJjb25uZWN0IGluIHRoZSBVUEdSQURFUyBsYWIgdG8gc2hhcmUgemVyby1jYXJib24gZWxlY3RyaWNpdHkgYW5kIGRpc3RyaWN0IGhlYXRpbmcgYWNyb3NzIHRoZSB3aG9sZSB2YWxsZXkuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnUmVhbC13b3JsZCBjb25uZWN0aW9uOiBJbnRlcmNvbm5lY3RlZCByZWdpb25hbCBncmlkcyBiYWxhbmNlIHdpbnRlciBoZWF0aW5nIGRlbWFuZCBhY3Jvc3MgY2l0aWVzIHNvIGNsZWFuIGJhc2Vsb2FkIHBvd2VyIHJlYWNoZXMgZXZlcnlvbmUgcmVsaWFibHkuJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ0Jhc2Vsb2FkIFBvd2VyJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1N0ZWFkeSwgcm91bmQtdGhlLWNsb2NrIGVsZWN0cmljaXR5ICgyNCBob3VycyBhIGRheSwgNyBkYXlzIGEgd2VlaykgdGhhdCBjaXRpZXMgYWx3YXlzIG5lZWRcdTIwMTRldmVuIHdoZW4gdGhlIHN1biBpc25cdTIwMTl0IHNoaW5pbmcgb3IgdGhlIHdpbmQgc3RvcHMgYmxvd2luZy4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGhlcm1hbCBHcmFkaWVudCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgcXVpY2tseSByb2NrIHRlbXBlcmF0dXJlIGluY3JlYXNlcyBhcyB5b3UgZ28gZGVlcGVyIHVuZGVyZ3JvdW5kLiBEZWVwZXIgZ3Jhbml0ZSBpcyBtdWNoIGhvdHRlciB0aGFuIHNoYWxsb3cgc29pbC4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ2xvc2VkLUxvb3AgV2VsbCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHNlYWxlZCB1bmRlcmdyb3VuZCBwaXBlIGxvb3AgdGhhdCBjaXJjdWxhdGVzIGZsdWlkIHRocm91Z2ggaG90IHJvY2sgbGlrZSBhIGdpYW50IHJhZGlhdG9yLCBicmluZ2luZyBoZWF0IHRvIHRoZSBzdXJmYWNlIHdpdGggemVybyBjYXJib24gZW1pc3Npb25zLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdEaXN0cmljdCBIZWF0aW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0luc3VsYXRlZCB1bmRlcmdyb3VuZCBwaXBlcyB0aGF0IGNhcnJ5IHdhcm0gd2F0ZXIgZnJvbSBhIGNlbnRyYWwgZ2VvdGhlcm1hbCBzdGF0aW9uIGRpcmVjdGx5IGludG8gbmVpZ2hib3Job29kIGhvbWVzLCBzY2hvb2xzLCBhbmQgbGlicmFyaWVzLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdGYXVsdCBMaW5lJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgZnJhY3R1cmUgb3IgY3JhY2sgYmV0d2VlbiBibG9ja3Mgb2Ygcm9jayBpbiBFYXJ0aFx1MjAxOXMgY3J1c3QuIFdoZW4gcm9jayBzaGlmdHMgYWxvbmcgYSBmYXVsdCwgaXQgY3JlYXRlcyBhIHNlaXNtaWMgdHJlbW9yLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdNaWxsaW1ldGVyLVdhdmUgRHJpbGxpbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnTmV4dC1nZW5lcmF0aW9uIGRyaWxsaW5nIHRoYXQgdXNlcyBoaWdoLWVuZXJneSBiZWFtcyB0byBtZWx0IGFuZCB2YXBvcml6ZSB1bHRyYS1oYXJkIGdyYW5pdGUgNVx1MjAxMzEwIGttIGRlZXAgd2l0aG91dCB3ZWFyaW5nIGRvd24gbWV0YWwgZHJpbGwgYml0cy4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmVnaW9uYWwgSW50ZXJjb25uZWN0JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0hpZ2gtY2FwYWNpdHkgcG93ZXIgdG93ZXJzIGFuZCBpbnN1bGF0ZWQgaGVhdCBwaXBlbGluZXMgbGlua2luZyBuZWlnaGJvcmluZyBjaXRpZXMgc28gdGhleSBjYW4gc2hhcmUgY2xlYW4gZ2VvdGhlcm1hbCBlbmVyZ3kuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnYWxsb3lfYml0JyxcbiAgICBuYW1lOiAnRGlhbW9uZC1UdW5nc3RlbiBBbGxveSBCaXQnLFxuICAgIGNvc3Q6IDE3MCxcbiAgICBtYXhEZXB0aEttOiA3LjUsXG4gICAgZGVzY3JpcHRpb246ICdEcmlsbHMgdGhyb3VnaCBoYXJkIGJhc2VtZW50IGdyYW5pdGUgZG93biB0byA3LjUga20gKCs0NSUgZHJpbGwgc3BlZWQpLidcbiAgfSxcbiAge1xuICAgIGlkOiAnbW13YXZlX2RyaWxsJyxcbiAgICBuYW1lOiAnTWlsbGltZXRlci1XYXZlIEd5cm90cm9uJyxcbiAgICBjb3N0OiAzNDAsXG4gICAgbWF4RGVwdGhLbTogMTAuMCxcbiAgICByZXF1aXJlczogJ2FsbG95X2JpdCcsXG4gICAgZGVzY3JpcHRpb246ICdCZWFtcyB2YXBvcml6ZSBzb2xpZCBncmFuaXRlIGRvd24gdG8gMTAuMCBrbSBmb3IgMzUwXHUwMEIwQysgc3VwZXJob3QgbG9vcHMhJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdkaXN0cmljdF9waXBlcycsXG4gICAgbmFtZTogJ0Rpc3RyaWN0IEhlYXRpbmcgTmV0d29yaycsXG4gICAgY29zdDogMTQwLFxuICAgIGRlc2NyaXB0aW9uOiAnSW5zdWxhdGVkIGNpdHkgaGVhdCBsb29wcyBib29zdCBldmVyeSB3ZWxsXHUyMDE5cyBNVyBvdXRwdXQgYnkgKzI1JS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NlaXNtaWNfZGFtcGVycycsXG4gICAgbmFtZTogJ1NtYXJ0IFByZXNzdXJlICYgU2Vpc21pYyBEYW1wZXJzJyxcbiAgICBjb3N0OiAyMDAsXG4gICAgZGVzY3JpcHRpb246ICdSZWR1Y2VzIHByZXNzdXJlIHNwaWtlIGJ1aWxkdXAgYW5kIGhhbHZlcyBzZWlzbWljIHN0cmVzcyBuZWFyIGZhdWx0cy4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlZ2lvbmFsX2ludGVyY29ubmVjdCcsXG4gICAgbmFtZTogJ1JlZ2lvbmFsIEdyaWQgSW50ZXJjb25uZWN0JyxcbiAgICBjb3N0OiAyOTAsXG4gICAgZGVzY3JpcHRpb246ICdMaW5rcyBuZWlnaGJvcmluZyB3aW50ZXIgdG93bnMgKCs0MCUgY3JlZGl0cy9zZWMgJiB1bmxvY2tzIEZpbmFsIE1pbGVzdG9uZSkuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgTUlMRVNUT05FUzogTWlsZXN0b25lRGVmW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICB0aXRsZTogJ01pbGVzdG9uZSAxIC8gMyBcdTIwMjIgV2ludGVyIFRvd24nLFxuICAgIHRhcmdldE13OiA0NSxcbiAgICByZXdhcmRDcmVkaXRzOiAxMjAsXG4gICAgZGVzY3JpcHRpb246ICdTdXBwbHkgNDUgTVcgb2Ygc3RlYWR5IGhlYXQgJiBwb3dlciB0byBXaW50ZXIgVG93bi4nXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogMixcbiAgICB0aXRsZTogJ01pbGVzdG9uZSAyIC8gMyBcdTIwMjIgRGVlcCBHcmFuaXRlIENpdHknLFxuICAgIHRhcmdldE13OiAxMDUsXG4gICAgcmV3YXJkQ3JlZGl0czogMTgwLFxuICAgIGRlc2NyaXB0aW9uOiAnVXBncmFkZSBkcmlsbCBiaXRzICYgc3VwcGx5IDEwNSBNVyBkdXJpbmcgdGhlIHdpbnRlciBjb2xkIHNuYXAuJ1xuICB9LFxuICB7XG4gICAgbGV2ZWw6IDMsXG4gICAgdGl0bGU6ICdNaWxlc3RvbmUgMyAvIDMgXHUyMDIyIFJlZ2lvbmFsIEJhc2Vsb2FkJyxcbiAgICB0YXJnZXRNdzogMTg1LFxuICAgIHJlcXVpcmVzSW50ZXJjb25uZWN0OiB0cnVlLFxuICAgIHJld2FyZENyZWRpdHM6IDI1MCxcbiAgICBkZXNjcmlwdGlvbjogJ0J1aWxkIHRoZSBSZWdpb25hbCBJbnRlcmNvbm5lY3QgJiBzdXBwbHkgMTg1IE1XIHplcm8tY2FyYm9uIGJhc2Vsb2FkISdcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBBcnJheTx7IHRhZzogc3RyaW5nOyBkZXNrdG9wOiBzdHJpbmc7IHRvdWNoOiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0YWc6ICdUdXRvcmlhbCAxIC8gMyBcdTIwMjIgVGhlcm1hbCBNYXBwaW5nJyxcbiAgICBkZXNrdG9wOiAnQ2xpY2sgYW55IHN1cmZhY2Ugc2l0ZSBtYXJrZXIgKFNpdGVzIEFcdTIwMTNHKSB0byBkZXBsb3kgYSBUaGVybWFsIFNjYW5uZXIgYW5kIHJldmVhbCB1bmRlcmdyb3VuZCBoZWF0LicsXG4gICAgdG91Y2g6ICdUYXAgYW55IHN1cmZhY2Ugc2l0ZSBtYXJrZXIgKFNpdGVzIEFcdTIwMTNHKSB0byBkZXBsb3kgYSBUaGVybWFsIFNjYW5uZXIgYW5kIHJldmVhbCB1bmRlcmdyb3VuZCBoZWF0LidcbiAgfSxcbiAge1xuICAgIHRhZzogJ1R1dG9yaWFsIDIgLyAzIFx1MjAyMiBDbG9zZWQtTG9vcCBEcmlsbGluZycsXG4gICAgZGVza3RvcDogJ05pY2Ugc2NhbiEgTm93IHNlbGVjdCBEUklMTCBiZWxvdyBhbmQgY2xpY2sgeW91ciBzY2FubmVkIHNpdGUgdG8gZHJpbGwgYSBjbG9zZWQtbG9vcCBoZWF0IHdlbGwuJyxcbiAgICB0b3VjaDogJ05pY2Ugc2NhbiEgTm93IHRhcCBEUklMTCBiZWxvdyBhbmQgdGFwIHlvdXIgc2Nhbm5lZCBzaXRlIHRvIGRyaWxsIGEgY2xvc2VkLWxvb3AgaGVhdCB3ZWxsLidcbiAgfSxcbiAge1xuICAgIHRhZzogJ1R1dG9yaWFsIDMgLyAzIFx1MjAyMiBQb3dlciB0aGUgV2ludGVyIENpdHknLFxuICAgIGRlc2t0b3A6ICdZb3VyIGZpcnN0IGhlYXQgbG9vcCBpcyBnbG93aW5nISBTY2FuIGhvdHRlciBhbWJlciB6b25lcyAmIGRyaWxsIG1vcmUgd2VsbHMgdG8gcmVhY2ggNDUgTVcgZm9yIFdpbnRlciBUb3duLicsXG4gICAgdG91Y2g6ICdZb3VyIGZpcnN0IGhlYXQgbG9vcCBpcyBnbG93aW5nISBTY2FuIGhvdHRlciBhbWJlciB6b25lcyAmIGRyaWxsIG1vcmUgd2VsbHMgdG8gcmVhY2ggNDUgTVcgZm9yIFdpbnRlciBUb3duLidcbiAgfVxuXTtcbiIsICJpbXBvcnQgeyBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWV9FTlRSSUVTLCBUVVRPUklBTF9TVEVQUywgVVBHUkFERVMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2dhbWUvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHZW90aGVybWFsU2NlbmUgfSBmcm9tICcuLi9nYW1lL0dlb3RoZXJtYWxTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgSHVkU25hcHNob3QsIFRvb2xNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IEdlb3RoZXJtYWxTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIHByaXZhdGUgbGF0ZXN0U25hcHNob3Q6IEh1ZFNuYXBzaG90IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcblxuICBwcml2YXRlIGh1ZFN1cHBseSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3VwcGx5JykhO1xuICBwcml2YXRlIGh1ZERlbWFuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVtYW5kJykhO1xuICBwcml2YXRlIGh1ZFN1cHBseUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3VwcGx5LWJhcicpITtcbiAgcHJpdmF0ZSBodWRDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkaXRzJykhO1xuICBwcml2YXRlIGh1ZENhcmJvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2FyYm9uJykhO1xuICBwcml2YXRlIGh1ZE1pbGVzdG9uZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlsZXN0b25lLXRhZycpITtcbiAgcHJpdmF0ZSBodWRNaWxlc3RvbmVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taWxlc3RvbmUtdGV4dCcpITtcblxuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGJ0blVwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcycpITtcbiAgcHJpdmF0ZSBidG5QYW5MZWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYW4tbGVmdCcpITtcbiAgcHJpdmF0ZSBidG5QYW5SaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGFuLXJpZ2h0JykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbE1zZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1tc2cnKSE7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWxTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXRvcmlhbC1za2lwJykhO1xuXG4gIHByaXZhdGUgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuICBwcml2YXRlIGFsZXJ0TXNnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LW1zZycpITtcbiAgcHJpdmF0ZSBidG5BbGVydEFjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYWxlcnQtYWN0aW9uJykhO1xuXG4gIHByaXZhdGUgZGVwdGhTZWxlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXB0aC1zZWxlY3RvcicpITtcbiAgcHJpdmF0ZSBkZXB0aFNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXB0aC1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGRlcHRoUmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXB0aC1yZWFkb3V0JykhO1xuICBwcml2YXRlIGRyaWxsQ29zdFJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJpbGwtY29zdC1yZWFkb3V0JykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSE7XG5cbiAgcHJpdmF0ZSB1cGdyYWRlc01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGVzLW1vZGFsJykhO1xuICBwcml2YXRlIHVwZ3JhZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5VcGdyYWRlc0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcy1jbG9zZScpITtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgYnRuVmljdG9yeUNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWNvbnRpbnVlJykhO1xuICBwcml2YXRlIGJ0blZpY3RvcnlSZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXJlc3RhcnQnKSE7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBHZW90aGVybWFsU2NlbmUsIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudG9vbC1idG5bZGF0YS10b29sXScpKTtcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZERvbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZFNjZW5lRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBHTE9TU0FSWV9FTlRSSUVTKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktdGVybSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtlbnRyeS50ZXJtfTwvc3Ryb25nPjxwPiR7ZW50cnkuZGVmaW5pdGlvbn08L3A+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0b29sID0gYnRuLmRhdGFzZXQudG9vbCBhcyBUb29sTW9kZTtcbiAgICAgICAgaWYgKHRvb2wpIHRoaXMuc2NlbmUuc2V0VG9vbCh0b29sKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZGVwdGhTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnNldFRhcmdldERlcHRoKHBhcnNlRmxvYXQodGhpcy5kZXB0aFNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICAgIHRoaXMuc2NlbmUuaGlkZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFsZXJ0QWN0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgYWxlcnQgPSB0aGlzLmxhdGVzdFNuYXBzaG90Py5hY3RpdmVBbGVydDtcbiAgICAgIGlmICghYWxlcnQpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuZm9jdXNTaXRlKGFsZXJ0LnNpdGVJbmRleCk7XG4gICAgICBpZiAoYWxlcnQudHlwZSA9PT0gJ3ByZXNzdXJlJykge1xuICAgICAgICB0aGlzLnNjZW5lLnZlbnRXZWxsKGFsZXJ0LndlbGxJZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjZW5lLnJlbG9jYXRlV2VsbChhbGVydC53ZWxsSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2FtZXJhIHBhbiBidXR0b25zXG4gICAgY29uc3QgYmluZFBhbiA9IChlbDogSFRNTEVsZW1lbnQsIGRpcjogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9ICgpID0+IHRoaXMuc2NlbmUuc2V0UGFuRGlyZWN0aW9uKGRpcik7XG4gICAgICBjb25zdCBzdG9wID0gKCkgPT4gdGhpcy5zY2VuZS5zZXRQYW5EaXJlY3Rpb24oMCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHN0b3ApO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgc3RvcCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgc3RvcCk7XG4gICAgfTtcbiAgICBiaW5kUGFuKHRoaXMuYnRuUGFuTGVmdCwgLTEpO1xuICAgIGJpbmRQYW4odGhpcy5idG5QYW5SaWdodCwgMSk7XG5cbiAgICAvLyBDb25jZXB0IE1vZGFsXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZ3JhZGVzIE1vZGFsXG4gICAgdGhpcy5idG5VcGdyYWRlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoKTtcbiAgICAgIHRoaXMudXBncmFkZXNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VcGdyYWRlc0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy51cGdyYWRlc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgTW9kYWxcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBWaWN0b3J5IE1vZGFsXG4gICAgdGhpcy5idG5WaWN0b3J5Q29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmljdG9yeVJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydE1pc3Npb24oKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmxhdGVzdFNuYXBzaG90Py5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2NlbmUuc2V0VG9vbCgnc2NhbicpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zY2VuZS5zZXRUb29sKCdkcmlsbCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zY2VuZS5zZXRUb29sKCd2YWx2ZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2NlbmVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ2h1ZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlckh1ZChzbmFwKSk7XG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ2NvbmNlcHQnLCAoaWQpID0+IHRoaXMuc2hvd0NvbmNlcHRNb2RhbChpZCkpO1xuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdtaWxlc3RvbmUnLCAoX2xldmVsLCB0aXRsZSwgcmV3YXJkKSA9PiB7XG4gICAgICB0aGlzLnNob3dUb2FzdChgJHt0aXRsZX0gcmVhY2hlZCEgKyQke3Jld2FyZH0gY3JlZGl0cyFgKTtcbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbigndG9hc3QnLCAobXNnKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbigndmljdG9yeScsIChzdW1tYXJ5KSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlTdW1tYXJ5LnRleHRDb250ZW50ID0gYEFtYXppbmcgZW5naW5lZXJpbmchIFlvdXIgJHtzdW1tYXJ5LndlbGxDb3VudH0gY2xvc2VkLWxvb3AgZ2VvdGhlcm1hbCB3ZWxscyBub3cgc3VwcGx5ICR7c3VtbWFyeS5zdXBwbHlNd30gTVcgb2Ygc3RlYWR5IDI0LzcgemVyby1jYXJib24gcG93ZXIgYW5kIGhhdmUgcHJldmVudGVkICR7c3VtbWFyeS5jYXJib25TYXZlZFRvbnN9IHRvbm5lcyBvZiBDT1x1MjA4MiBlbWlzc2lvbnMuYDtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZChzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubGF0ZXN0U25hcHNob3QgPSBzbmFwO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5odWRTdXBwbHkudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zdXBwbHlNdyk7XG4gICAgdGhpcy5odWREZW1hbmQudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5kZW1hbmRNdyk7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzbmFwLnN1cHBseU13IC8gTWF0aC5tYXgoMSwgc25hcC5kZW1hbmRNdykpICogMTAwKSk7XG4gICAgdGhpcy5odWRTdXBwbHlCYXIuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5odWRTdXBwbHlCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnb2snLCBwY3QgPj0gMTAwKTtcblxuICAgIHRoaXMuaHVkQ3JlZGl0cy50ZXh0Q29udGVudCA9IGAkJHtzbmFwLmNyZWRpdHN9YDtcbiAgICB0aGlzLmh1ZENhcmJvbi50ZXh0Q29udGVudCA9IGAke3NuYXAuY2FyYm9uU2F2ZWRUb25zfSB0YDtcbiAgICB0aGlzLmh1ZE1pbGVzdG9uZVRhZy50ZXh0Q29udGVudCA9IHNuYXAubWlsZXN0b25lVGl0bGU7XG4gICAgdGhpcy5odWRNaWxlc3RvbmVUZXh0LnRleHRDb250ZW50ID0gc25hcC5taWxlc3RvbmVEZXNjO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHNuYXAubXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG5cbiAgICAvLyBBY3RpdmUgdG9vbCBoaWdobGlnaHRcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gc25hcC5hY3RpdmVUb29sKTtcbiAgICB9XG5cbiAgICAvLyBEZXB0aCBzbGlkZXIgd2hlbiBEcmlsbCB0b29sIGlzIHNlbGVjdGVkXG4gICAgY29uc3Qgc2hvd0RlcHRoID0gc25hcC5hY3RpdmVUb29sID09PSAnZHJpbGwnO1xuICAgIHRoaXMuZGVwdGhTZWxlY3Rvci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0RlcHRoKTtcbiAgICB0aGlzLmRlcHRoU2xpZGVyLm1heCA9IFN0cmluZyhzbmFwLm1heERlcHRoS20pO1xuICAgIHRoaXMuZGVwdGhTbGlkZXIudmFsdWUgPSBTdHJpbmcoc25hcC50YXJnZXREZXB0aEttKTtcbiAgICB0aGlzLmRlcHRoUmVhZG91dC50ZXh0Q29udGVudCA9IGAke3NuYXAudGFyZ2V0RGVwdGhLbS50b0ZpeGVkKDEpfSBrbWA7XG4gICAgdGhpcy5kcmlsbENvc3RSZWFkb3V0LnRleHRDb250ZW50ID0gYCQke3NuYXAuZHJpbGxDb3N0fWA7XG5cbiAgICAvLyBUdXRvcmlhbCBiYW5uZXJcbiAgICBpZiAoIXNuYXAudHV0b3JpYWxIaWRkZW4gJiYgc25hcC50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzbmFwLnR1dG9yaWFsU3RlcF07XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9IHN0ZXAudGFnO1xuICAgICAgdGhpcy50dXRvcmlhbE1zZy50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaCA/IHN0ZXAudG91Y2ggOiBzdGVwLmRlc2t0b3A7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIER5bmFtaWMgSGF6YXJkIEFsZXJ0IGJhbm5lclxuICAgIGlmIChzbmFwLmFjdGl2ZUFsZXJ0KSB7XG4gICAgICB0aGlzLmFsZXJ0TXNnLnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVBbGVydC5tZXNzYWdlO1xuICAgICAgdGhpcy5idG5BbGVydEFjdGlvbi50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlQWxlcnQuYWN0aW9uTGFiZWw7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFJlZnJlc2ggdXBncmFkZXMgbGlzdCBpZiBvcGVuXG4gICAgaWYgKCF0aGlzLnVwZ3JhZGVzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRNb2RhbChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRfQ0FSRFNbaWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IGNhcmQua2lja2VyO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGNhcmQucmVhbFdvcmxkO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5sYXRlc3RTbmFwc2hvdDtcbiAgICBpZiAoIXNuYXApIHJldHVybjtcbiAgICB0aGlzLnVwZ3JhZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCB1IG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHNuYXAub3duZWRVcGdyYWRlcy5pbmNsdWRlcyh1LmlkKTtcbiAgICAgIGNvbnN0IG1pc3NpbmdSZXEgPSBCb29sZWFuKHUucmVxdWlyZXMgJiYgIXNuYXAub3duZWRVcGdyYWRlcy5pbmNsdWRlcyh1LnJlcXVpcmVzKSk7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzbmFwLmNyZWRpdHMgPj0gdS5jb3N0ICYmICFvd25lZCAmJiAhbWlzc2luZ1JlcTtcblxuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gYHVwZ3JhZGUtaXRlbSR7b3duZWQgPyAnIG93bmVkJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IGluZm8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGluZm8uY2xhc3NOYW1lID0gJ3VwZ3JhZGUtaW5mbyc7XG4gICAgICBpbmZvLmlubmVySFRNTCA9IGA8aDM+JHt1Lm5hbWV9PC9oMz48cD4ke3UuZGVzY3JpcHRpb259PC9wPmA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBvd25lZCA/ICdidG4tc2Vjb25kYXJ5JyA6ICdidG4tcHJpbWFyeSc7XG4gICAgICBidG4uc3R5bGUuZm9udFNpemUgPSAnMTNweCc7XG4gICAgICBidG4uc3R5bGUucGFkZGluZyA9ICc4cHggMTRweCc7XG4gICAgICBidG4uc3R5bGUubWluSGVpZ2h0ID0gJzQycHgnO1xuICAgICAgYnRuLnN0eWxlLndoaXRlU3BhY2UgPSAnbm93cmFwJztcblxuICAgICAgaWYgKG93bmVkKSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdJbnN0YWxsZWQnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChtaXNzaW5nUmVxKSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdMb2NrZWQnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBidG4uc3R5bGUub3BhY2l0eSA9ICcwLjUnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYEJ1eSAkJHt1LmNvc3R9YDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgICAgaWYgKCFjYW5BZmZvcmQpIGJ0bi5zdHlsZS5vcGFjaXR5ID0gJzAuNTUnO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5idXlVcGdyYWRlKHUuaWQpO1xuICAgICAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJvdy5hcHBlbmRDaGlsZChpbmZvKTtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy51cGdyYWRlTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgLy8gUmV1c2UgdHV0b3JpYWwgYmFubmVyIGJyaWVmbHkgaWYgdHV0b3JpYWwgaXMgZG9uZSwgb3RoZXJ3aXNlIGxvZyBzb2Z0bHlcbiAgICBpZiAodGhpcy5sYXRlc3RTbmFwc2hvdCAmJiAodGhpcy5sYXRlc3RTbmFwc2hvdC50dXRvcmlhbEhpZGRlbiB8fCB0aGlzLmxhdGVzdFNuYXBzaG90LnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdNaXNzaW9uIFVwZGF0ZSc7XG4gICAgICB0aGlzLnR1dG9yaWFsTXNnLnRleHRDb250ZW50ID0gbXNnO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFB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QUNyQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFDQSxjQUFNLFFBQVE7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsY0FBTSxhQUFhO0FBQUEsTUFDckI7QUFBQSxNQUNBLFNBQVMsV0FBbUI7QUFDMUIsZUFBTyxNQUFNLFNBQVMsU0FBUztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxVQUFVLFdBQW1CLFNBQWtCO0FBQzdDLGVBQU8sTUFBTSxVQUFVLFdBQVcsT0FBTztBQUFBLE1BQzNDO0FBQUEsTUFDQSxTQUFTLFFBQWdCO0FBQ3ZCLGVBQU8sTUFBTSxTQUFTLE1BQU07QUFBQSxNQUM5QjtBQUFBLE1BQ0EsYUFBYSxRQUFnQjtBQUMzQixlQUFPLE1BQU0sYUFBYSxNQUFNO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFdBQVcsV0FBbUI7QUFDNUIsZUFBTyxNQUFNLFdBQVcsU0FBUztBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUVBLFNBQUs7QUFBQSxFQUNQO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
