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

  // ../tmp/pf-build-phaser-shim-xBYvuR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xBYvuR/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/gameAudio.ts
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.35,
        sfxVolume: 0.65,
        muteStorageKey: "clean_grid_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm.mp3",
          place: "assets/audio/place.wav",
          remove: "assets/audio/remove.wav",
          click: "assets/audio/click.wav",
          alert: "assets/audio/alert.wav",
          battery: "assets/audio/battery.wav",
          popup: "assets/audio/popup.wav",
          success: "assets/audio/success.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playSfx(key, volume = 0.7) {
      this.audio.unlock();
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/GridMapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/energyData.ts
  var STARTING_BUDGET_B = 26;
  var ENERGY_SOURCES = {
    coal: {
      id: "coal",
      name: "Coal Plant",
      shortName: "Coal",
      spriteKey: "coal",
      spritePath: "assets/sprites/coal.png",
      color: "#ef4444",
      costB: 2,
      baseOutputGW: 12,
      isBaseload: true,
      deathsPerTWh: 24.6,
      co2PerKWh: 820,
      landKm2PerTWh: 15,
      wasteScore: 95,
      wasteLabel: "Heavy toxic smoke & ash ponds",
      shortDesc: "Steady power, but severe air pollution & health harm.",
      kidTooltip: "Burns mined coal for steady 24/7 power, but releases tiny smoke particles (PM2.5) that cause thousands of lung and heart illnesses."
    },
    gas: {
      id: "gas",
      name: "Natural Gas",
      shortName: "Gas",
      spriteKey: "gas",
      spritePath: "assets/sprites/gas.png",
      color: "#f97316",
      costB: 3,
      baseOutputGW: 10,
      isBaseload: true,
      deathsPerTWh: 2.8,
      co2PerKWh: 490,
      landKm2PerTWh: 4,
      wasteScore: 58,
      wasteLabel: "High CO\u2082 & methane emissions",
      shortDesc: "Flexible baseload with less smoke than coal, still fossil CO\u2082.",
      kidTooltip: "Cleaner than coal and quick to ramp up, yet still emits major greenhouse gases and air pollution (~90\xD7 more deaths/TWh than nuclear)."
    },
    nuclear: {
      id: "nuclear",
      name: "Nuclear Fission",
      shortName: "Nuclear",
      spriteKey: "nuclear",
      spritePath: "assets/sprites/nuclear.png",
      color: "#14b8a6",
      costB: 6,
      baseOutputGW: 16,
      isBaseload: true,
      deathsPerTWh: 0.03,
      co2PerKWh: 12,
      landKm2PerTWh: 0.3,
      wasteScore: 9,
      wasteLabel: "Tiny solid fuel sealed in steel casks",
      shortDesc: "Massive 24/7 clean baseload on a tiny footprint.",
      kidTooltip: "Splits uranium atoms to boil water into steam\u2014zero smoke, ultra-compact land use, and one of the safest energy sources on Earth!"
    },
    hydro: {
      id: "hydro",
      name: "Hydroelectric",
      shortName: "Hydro",
      spriteKey: "hydro",
      spritePath: "assets/sprites/hydro.png",
      color: "#0ea5e9",
      costB: 5,
      baseOutputGW: 10,
      isBaseload: true,
      deathsPerTWh: 1.3,
      co2PerKWh: 24,
      landKm2PerTWh: 33,
      wasteScore: 10,
      wasteLabel: "Clean water flow; large reservoir land",
      shortDesc: "Reliable river baseload with very low emissions.",
      kidTooltip: "Uses flowing river water to spin turbines 24/7. Very low CO\u2082, though reservoirs flood large valleys."
    },
    wind: {
      id: "wind",
      name: "Wind Farm",
      shortName: "Wind",
      spriteKey: "wind",
      spritePath: "assets/sprites/wind.png",
      color: "#38bdf8",
      costB: 3,
      baseOutputGW: 9,
      isBaseload: false,
      deathsPerTWh: 0.04,
      co2PerKWh: 11,
      landKm2PerTWh: 99,
      wasteScore: 12,
      wasteLabel: "Clean; wide spacing (shared farmland)",
      shortDesc: "Ultra-clean power that rises and dips with wind gusts.",
      kidTooltip: "Captures breezes cleanly with almost zero deaths/TWh. Output varies with the wind, so pair it with baseload or batteries!"
    },
    solar: {
      id: "solar",
      name: "Solar Array",
      shortName: "Solar",
      spriteKey: "solar",
      spritePath: "assets/sprites/solar.png",
      color: "#eab308",
      costB: 3,
      baseOutputGW: 12,
      isBaseload: false,
      deathsPerTWh: 0.02,
      co2PerKWh: 48,
      landKm2PerTWh: 19,
      wasteScore: 14,
      wasteLabel: "Clean; recyclable glass & silicon",
      shortDesc: "Strongest at midday, drops to 0 GW after sunset.",
      kidTooltip: "Turns sunlight directly into electricity with the lowest deaths/TWh of all! Pair with batteries to save midday power for night."
    },
    battery: {
      id: "battery",
      name: "Battery Bank",
      shortName: "Battery",
      spriteKey: "battery",
      spritePath: "assets/sprites/battery.png",
      color: "#10b981",
      costB: 3,
      baseOutputGW: 0,
      storageGWh: 42,
      maxRateGW: 12,
      isBaseload: false,
      deathsPerTWh: 0,
      co2PerKWh: 0,
      landKm2PerTWh: 0.2,
      wasteScore: 6,
      wasteLabel: "Recyclable lithium-ion cells",
      shortDesc: "Stores excess solar/wind and discharges during peaks.",
      kidTooltip: "Giant grid batteries soak up extra daytime sunshine and automatically release it when everyone turns on lights at night!"
    }
  };
  var DOCK_ORDER = [
    "nuclear",
    "solar",
    "wind",
    "hydro",
    "battery",
    "gas",
    "coal"
  ];
  var COMPARATOR_SOURCES = [
    "coal",
    "gas",
    "hydro",
    "wind",
    "nuclear",
    "solar"
  ];
  var CITY_HUBS = [
    { id: "central_metro", name: "Central Metro", nx: 0.52, ny: 0.44 },
    { id: "east_harbor", name: "East Harbor", nx: 0.74, ny: 0.55 }
  ];
  var GRID_SLOTS = [
    {
      id: "nw_river",
      name: "River Gorge",
      regionLabel: "Highland River",
      nx: 0.3,
      ny: 0.35,
      bonusSource: "hydro",
      bonusPct: 25,
      bonusLabel: "+25% Hydro"
    },
    {
      id: "w_ridge",
      name: "West Ridge",
      regionLabel: "Breezy Hills",
      nx: 0.22,
      ny: 0.49,
      bonusSource: "wind",
      bonusPct: 20,
      bonusLabel: "+20% Wind"
    },
    {
      id: "n_coast",
      name: "North Coast",
      regionLabel: "Coastal Winds",
      nx: 0.55,
      ny: 0.3,
      bonusSource: "wind",
      bonusPct: 25,
      bonusLabel: "+25% Wind"
    },
    {
      id: "ne_basin",
      name: "Northeast Basin",
      regionLabel: "Coolant Bay",
      nx: 0.72,
      ny: 0.33,
      bonusSource: "nuclear",
      bonusPct: 10,
      bonusLabel: "+10% Nuclear"
    },
    {
      id: "c_heartland",
      name: "Central Core",
      regionLabel: "Grid Backbone",
      nx: 0.39,
      ny: 0.51,
      initialSource: "coal"
    },
    {
      id: "sw_valley",
      name: "South Valley",
      regionLabel: "River Delta",
      nx: 0.3,
      ny: 0.67,
      initialSource: "gas"
    },
    {
      id: "s_plateau",
      name: "Sunbelt Plateau",
      regionLabel: "Sunny Desert",
      nx: 0.54,
      ny: 0.72,
      bonusSource: "solar",
      bonusPct: 30,
      bonusLabel: "+30% Solar"
    },
    {
      id: "se_mesa",
      name: "Golden Mesa",
      regionLabel: "High Sun Mesa",
      nx: 0.68,
      ny: 0.7,
      bonusSource: "solar",
      bonusPct: 25,
      bonusLabel: "+25% Solar"
    },
    {
      id: "e_industrial",
      name: "East Station",
      regionLabel: "Legacy Plant",
      nx: 0.62,
      ny: 0.48,
      initialSource: "coal"
    }
  ];
  var CONCEPT_POPUPS = {
    nuclear_placed: {
      id: "nuclear_placed",
      badge: "Science Check",
      badgeColor: "#14b8a6",
      title: "Nuclear Fission \u2260 Nuclear Bombs!",
      body: "Many people worry that nuclear reactors can explode like atomic bombs\u2014but that is physically impossible! Power plants use low-enriched uranium (~3\u20135%) to gently heat water into clean steam. Those white clouds from cooling towers are pure water vapor.",
      funFact: "Nuclear averages just 0.03 deaths per TWh\u2014over 800\xD7 safer than coal (24.6 deaths/TWh)\u2014and runs 24/7 on 50\xD7 less land than solar!"
    },
    solar_night: {
      id: "solar_night",
      badge: "Grid Concept",
      badgeColor: "#eab308",
      title: "The Sunset Dip (Intermittency)",
      body: "Your solar panels produced clean power all afternoon, but as the sun sets, solar output drops to 0 GW right when families turn on lights and cook dinner! This daily swing is called intermittency.",
      funFact: "Grid engineers solve the Sunset Dip by pairing Solar & Wind with steady 24/7 baseload (Nuclear or Hydro) and Lithium Battery Banks."
    },
    battery_placed: {
      id: "battery_placed",
      badge: "Smart Grid Tech",
      badgeColor: "#10b981",
      title: "Lithium Battery Storage Banks",
      body: "Utility-scale battery banks act like giant rechargeable power banks for the entire nation. Whenever your clean plants generate extra electricity during the day, batteries store it\u2014then automatically discharge during evening peaks!",
      funFact: "Modern grid battery parks can respond in milliseconds to stabilize frequency and prevent blackouts."
    },
    demand_response_used: {
      id: "demand_response_used",
      badge: "Policy Tool",
      badgeColor: "#f59e0b",
      title: "Demand Response Activated!",
      body: "Instead of firing up dirty emergency power plants during rush hour, Demand Response pays homes and businesses to temporarily trim power use (like shifting EV charging or nudging smart thermostats by 2\xB0F), shaving 18% off peak demand!",
      funFact: "Real electric grids use Demand Response during heatwaves to save billions of dollars and keep the lights on."
    },
    blackout_triggered: {
      id: "blackout_triggered",
      badge: "Grid Emergency",
      badgeColor: "#f43f5e",
      title: "Rolling Blackouts Detected!",
      body: "Electricity supply fell below national demand! Because power grids must balance supply and demand every second, grid instability forces emergency power cuts to protect equipment.",
      funFact: "Quick fix: Add steady 24/7 baseload (Nuclear or Hydro), deploy a Battery Bank, upgrade an existing plant, or activate Demand Response!"
    },
    coal_retired: {
      id: "coal_retired",
      badge: "Public Health Win",
      badgeColor: "#38bdf8",
      title: "Coal Retired \u2014 Cleaner Air!",
      body: "By shutting down a coal plant, you immediately cut fine particulate air pollution (PM2.5) and greenhouse gases. Most energy-related deaths worldwide come from everyday fossil-fuel smoke, not power plant accidents.",
      funFact: 'Open "Compare Data" anytime to inspect real-world deaths per TWh across all 6 energy sources!'
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Step 1 of 3 \xB7 Build Clean Power",
      text: "Your grid starts with polluting Coal & Gas. Drag (or tap) Nuclear, Solar, or Wind from the bottom dock onto any glowing slot\u2014or tap a Coal plant to remove it for a 100% refund!"
    },
    {
      title: "Step 2 of 3 \xB7 Audit Real-World Data",
      text: 'Watch the Deaths / TWh meter at the top! Tap "Compare Data" to inspect why Coal causes ~800\xD7 more deaths per TWh than Nuclear, Wind, and Solar.'
    },
    {
      title: "Step 3 of 3 \xB7 Survive the Evening Peak",
      text: "Keep Reliability \u2265 95% and Deaths/TWh low for a full 24-hour cycle (06:00 \u2192 06:00). Use Battery Banks or Demand Response when the evening rush hits at 18:00!"
    }
  ];

  // src/scenes/GridMapScene.ts
  var GridMapScene = class extends import_phaser.default.Scene {
    sim;
    onSlotClicked;
    getSelectedBuildSource;
    mapImage;
    nightOverlay;
    linesGraphics;
    pulseGraphics;
    slotVisuals = /* @__PURE__ */ new Map();
    cityVisuals = [];
    pulses = [];
    hoveredSlotId = null;
    selectedSlotId = null;
    // Map transform bounds in screen pixels
    mapX = 0;
    mapY = 0;
    mapW = 1280;
    mapH = 640;
    spriteScale = 0.34;
    pulsePhase = 0;
    constructor() {
      super({ key: "GridMapScene" });
    }
    bindExternal(sim, onSlotClicked, getSelectedBuildSource) {
      this.sim = sim;
      this.onSlotClicked = onSlotClicked;
      this.getSelectedBuildSource = getSelectedBuildSource;
    }
    setSelectedSlot(slotId) {
      this.selectedSlotId = slotId;
      this.syncSlots();
    }
    setDragHoverScreenPos(clientX, clientY) {
      if (clientX === null || clientY === null) {
        if (this.hoveredSlotId !== null) {
          this.hoveredSlotId = null;
          this.syncSlots();
        }
        return null;
      }
      const canvas = this.game.canvas;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let closestId = null;
      let closestDist = Math.max(54, this.mapW * 0.068);
      for (const slot of this.sim.slots) {
        const sx = this.mapX + slot.nx * this.mapW;
        const sy = this.mapY + slot.ny * this.mapH;
        const d = Math.hypot(x - sx, y - sy);
        if (d < closestDist) {
          closestDist = d;
          closestId = slot.id;
        }
      }
      if (closestId !== this.hoveredSlotId) {
        this.hoveredSlotId = closestId;
        this.syncSlots();
      }
      return closestId;
    }
    preload() {
      this.load.image("national_map", "assets/backgrounds/national_map.png");
      this.load.image("city", "assets/sprites/city.png");
      for (const def of Object.values(ENERGY_SOURCES)) {
        this.load.image(def.spriteKey, def.spritePath);
      }
    }
    create() {
      this.slotVisuals.clear();
      this.cityVisuals = [];
      this.pulses = [];
      this.hoveredSlotId = null;
      this.selectedSlotId = null;
      this.cameras.main.setBackgroundColor("#86bac8");
      this.mapImage = this.add.image(0, 0, "national_map").setOrigin(0, 0).setDepth(0);
      this.linesGraphics = this.add.graphics().setDepth(2);
      this.pulseGraphics = this.add.graphics().setDepth(3);
      for (const city of CITY_HUBS) {
        const container = this.add.container(0, 0).setDepth(5);
        const sprite = this.add.image(0, 0, "city").setOrigin(0.5, 0.56);
        const labelBg = this.add.graphics();
        const labelText = this.add.text(0, 32, city.name, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#ffffff"
        }).setOrigin(0.5, 0.5);
        const warnText = this.add.text(0, -34, "\u26A1 BLACKOUT", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#ffffff",
          backgroundColor: "#e11d48",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        container.add([sprite, labelBg, labelText, warnText]);
        this.cityVisuals.push({ id: city.id, container, sprite, labelBg, labelText, warnText });
      }
      for (const slot of this.sim.slots) {
        const container = this.add.container(0, 0).setDepth(6);
        const ring = this.add.graphics();
        const sprite = this.add.image(0, 0, "nuclear").setOrigin(0.5, 0.58).setVisible(false);
        const chargeBar = this.add.graphics();
        const badgeBg = this.add.graphics();
        const badgeText = this.add.text(0, 30, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#ffffff"
        }).setOrigin(0.5, 0.5);
        const bonusText = this.add.text(0, -24, slot.bonusLabel ?? "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "10px",
          color: "#0f172a",
          backgroundColor: "rgba(248, 250, 252, 0.9)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 74, 74).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
        hitZone.on("pointerover", () => {
          this.hoveredSlotId = slot.id;
          this.syncSlots();
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredSlotId === slot.id) {
            this.hoveredSlotId = null;
            this.syncSlots();
          }
        });
        hitZone.on("pointerdown", () => {
          this.onSlotClicked(slot.id);
        });
        container.add([ring, sprite, chargeBar, badgeBg, badgeText, bonusText, hitZone]);
        this.slotVisuals.set(slot.id, {
          slotId: slot.id,
          container,
          ring,
          sprite,
          badgeBg,
          badgeText,
          bonusText,
          chargeBar,
          hitZone
        });
        const nearestCityIdx = this.findNearestCityIndex(slot.nx, slot.ny);
        this.pulses.push(
          { slotId: slot.id, cityIdx: nearestCityIdx, t: Math.random(), speed: 0.45 },
          { slotId: slot.id, cityIdx: nearestCityIdx, t: (Math.random() + 0.5) % 1, speed: 0.45 }
        );
      }
      this.nightOverlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 988970, 0).setOrigin(0, 0).setDepth(8);
      this.layoutMap(this.scale.width, this.scale.height);
      this.syncSlots();
      const onResize = (gameSize) => {
        this.layoutMap(gameSize.width, gameSize.height);
        this.syncSlots();
      };
      this.scale.on("resize", onResize);
      const onSimUpdated = () => {
        this.syncSlots();
      };
      this.sim.on("updated", onSimUpdated);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.sim.off("updated", onSimUpdated);
      });
    }
    findNearestCityIndex(nx, ny) {
      let bestIdx = 0;
      let bestD = Infinity;
      CITY_HUBS.forEach((c, i) => {
        const d = Math.hypot(c.nx - nx, c.ny - ny);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      });
      return bestIdx;
    }
    layoutMap(vw, vh) {
      const isPortrait = vh > vw;
      const isShortLandscape = vh <= 460;
      const topPad = isPortrait ? 205 : isShortLandscape ? 86 : 108;
      const bottomPad = isPortrait ? 132 : isShortLandscape ? 88 : 112;
      const availW = Math.max(300, vw);
      const availH = Math.max(200, vh - topPad - bottomPad);
      const texW = 2048;
      const texH = 1024;
      const aspect = texW / texH;
      let targetW = availW * (isPortrait ? 1.16 : 0.96);
      let targetH = targetW / aspect;
      if (targetH > availH * 1.06) {
        targetH = availH * 1.06;
        targetW = targetH * aspect;
      }
      this.mapW = targetW;
      this.mapH = targetH;
      this.mapX = (vw - targetW) * 0.5;
      this.mapY = topPad + (availH - targetH) * 0.5;
      this.mapImage.setPosition(this.mapX, this.mapY).setDisplaySize(this.mapW, this.mapH);
      this.nightOverlay.setSize(vw, vh);
      this.spriteScale = import_phaser.default.Math.Clamp(this.mapW / 3200, 0.16, 0.38);
      const labelFontSize = this.mapW < 600 ? "9px" : "11px";
      CITY_HUBS.forEach((city, idx) => {
        const vis = this.cityVisuals[idx];
        if (!vis) return;
        const cx = this.mapX + city.nx * this.mapW;
        const cy = this.mapY + city.ny * this.mapH;
        vis.container.setPosition(cx, cy);
        vis.sprite.setScale(this.spriteScale * 1.12);
        vis.labelText.setFontSize(this.mapW < 600 ? "10px" : "12px");
        const labelY = Math.round(this.spriteScale * 110);
        vis.labelText.setPosition(0, labelY);
        vis.warnText.setPosition(0, -labelY);
        vis.labelBg.clear();
        const tw = vis.labelText.width + 10;
        vis.labelBg.fillStyle(988970, 0.85);
        vis.labelBg.fillRoundedRect(-tw / 2, labelY - 8, tw, 16, 5);
      });
      for (const slot of this.sim.slots) {
        const vis = this.slotVisuals.get(slot.id);
        if (!vis) continue;
        const sx = this.mapX + slot.nx * this.mapW;
        const sy = this.mapY + slot.ny * this.mapH;
        vis.container.setPosition(sx, sy);
        vis.sprite.setScale(this.spriteScale);
        vis.badgeText.setFontSize(labelFontSize);
        vis.bonusText.setFontSize(this.mapW < 600 ? "8px" : "10px");
        const badgeY = Math.round(this.spriteScale * 105);
        vis.badgeText.setPosition(0, badgeY);
        vis.bonusText.setPosition(0, -Math.round(this.spriteScale * 92));
        const hitSize = Math.max(54, Math.round(this.spriteScale * 230));
        vis.hitZone.setSize(hitSize, hitSize);
      }
      this.drawTransmissionLines();
    }
    drawTransmissionLines() {
      this.linesGraphics.clear();
      for (const slot of this.sim.slots) {
        const sx = this.mapX + slot.nx * this.mapW;
        const sy = this.mapY + slot.ny * this.mapH;
        const city = CITY_HUBS[this.findNearestCityIndex(slot.nx, slot.ny)];
        const cx = this.mapX + city.nx * this.mapW;
        const cy = this.mapY + city.ny * this.mapH;
        const active = slot.installed !== null;
        const color = active ? import_phaser.default.Display.Color.HexStringToColor(ENERGY_SOURCES[slot.installed].color).color : 3359061;
        this.linesGraphics.lineStyle(active ? 3 : 2, color, active ? 0.55 : 0.25);
        this.linesGraphics.beginPath();
        this.linesGraphics.moveTo(sx, sy);
        this.linesGraphics.lineTo(cx, cy);
        this.linesGraphics.strokePath();
      }
    }
    syncSlots() {
      if (!this.sim || !this.scene.isActive()) return;
      this.drawTransmissionLines();
      const buildSelected = this.getSelectedBuildSource();
      for (const slot of this.sim.slots) {
        const vis = this.slotVisuals.get(slot.id);
        if (!vis) continue;
        const isHovered = this.hoveredSlotId === slot.id;
        const isSelected = this.selectedSlotId === slot.id;
        const r = Math.max(22, Math.round(this.spriteScale * 98));
        vis.ring.clear();
        vis.chargeBar.clear();
        vis.badgeBg.clear();
        if (slot.installed) {
          const def = ENERGY_SOURCES[slot.installed];
          vis.sprite.setTexture(def.spriteKey).setVisible(true);
          vis.bonusText.setVisible(false);
          const ringColor = isSelected ? 3718648 : isHovered ? 16707722 : import_phaser.default.Display.Color.HexStringToColor(def.color).color;
          vis.ring.lineStyle(isSelected || isHovered ? 3.5 : 2, ringColor, isSelected || isHovered ? 0.95 : 0.65);
          vis.ring.strokeEllipse(0, 6, r * 2.15, r * 1.22);
          let label = `${slot.currentOutputGW.toFixed(1)} GW`;
          if (slot.installed === "battery") {
            const cap = (def.storageGWh ?? 42) * (slot.upgraded ? 1.5 : 1);
            const pct = Math.round(slot.storedGWh / cap * 100);
            label = `\u26A1 ${pct}%`;
            const bw = 44;
            const by2 = -Math.round(this.spriteScale * 105);
            vis.chargeBar.fillStyle(988970, 0.85);
            vis.chargeBar.fillRoundedRect(-bw / 2, by2, bw, 7, 3);
            vis.chargeBar.fillStyle(1096065, 1);
            vis.chargeBar.fillRoundedRect(-bw / 2 + 1, by2 + 1, Math.max(2, (bw - 2) * (pct / 100)), 5, 2);
          } else if (slot.upgraded) {
            label = `\u2605 ${label}`;
          }
          vis.badgeText.setText(label).setVisible(true);
          const tw = vis.badgeText.width + 12;
          const by = vis.badgeText.y;
          vis.badgeBg.fillStyle(988970, 0.88);
          vis.badgeBg.fillRoundedRect(-tw / 2, by - 9, tw, 18, 6);
          vis.badgeBg.lineStyle(1.2, import_phaser.default.Display.Color.HexStringToColor(def.color).color, 0.9);
          vis.badgeBg.strokeRoundedRect(-tw / 2, by - 9, tw, 18, 6);
        } else {
          vis.sprite.setVisible(false);
          vis.badgeText.setText("+ Slot").setVisible(true);
          const highlight = isHovered || buildSelected !== null;
          vis.ring.fillStyle(highlight ? 3718648 : 988970, highlight ? 0.32 : 0.22);
          vis.ring.fillEllipse(0, 4, r * 1.85, r * 1.1);
          vis.ring.lineStyle(highlight ? 3 : 2, highlight ? 3718648 : 16317180, highlight ? 0.95 : 0.75);
          vis.ring.strokeEllipse(0, 4, r * 1.85, r * 1.1);
          vis.bonusText.setVisible(Boolean(slot.bonusLabel));
          const tw = vis.badgeText.width + 10;
          const by = vis.badgeText.y;
          vis.badgeBg.fillStyle(988970, 0.75);
          vis.badgeBg.fillRoundedRect(-tw / 2, by - 8, tw, 16, 6);
        }
      }
      const isBlackout = this.sim.metrics.isBlackout;
      for (const c of this.cityVisuals) {
        c.warnText.setVisible(isBlackout);
        if (isBlackout) {
          c.sprite.setTint(9741240);
        } else {
          c.sprite.clearTint();
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.pulsePhase += dt;
      this.sim.step(dt);
      const clock = this.sim.metrics.clockHour;
      let nightAlpha = 0;
      let tintColor = 988970;
      if (clock >= 19.5 || clock < 5.5) {
        nightAlpha = 0.28;
        tintColor = 726320;
      } else if (clock >= 17.5 && clock < 19.5) {
        const t = (clock - 17.5) / 2;
        nightAlpha = t * 0.26;
        tintColor = t < 0.5 ? 10105874 : 1973067;
      } else if (clock >= 5.5 && clock < 7.5) {
        const t = 1 - (clock - 5.5) / 2;
        nightAlpha = t * 0.24;
        tintColor = 1976635;
      }
      this.nightOverlay.setFillStyle(tintColor, nightAlpha);
      this.pulseGraphics.clear();
      const slotById = /* @__PURE__ */ new Map();
      for (const s of this.sim.slots) slotById.set(s.id, s);
      for (const p of this.pulses) {
        const slot = slotById.get(p.slotId);
        if (!slot || !slot.installed) continue;
        const output = slot.currentOutputGW;
        if (Math.abs(output) < 0.1) continue;
        const dir = output >= 0 ? 1 : -1;
        const spd = 0.35 + Math.min(1, Math.abs(output) / 16) * 0.45;
        p.t = (p.t + dir * spd * dt + 1) % 1;
        const sx = this.mapX + slot.nx * this.mapW;
        const sy = this.mapY + slot.ny * this.mapH;
        const city = CITY_HUBS[p.cityIdx];
        const cx = this.mapX + city.nx * this.mapW;
        const cy = this.mapY + city.ny * this.mapH;
        const px = import_phaser.default.Math.Linear(sx, cx, p.t);
        const py = import_phaser.default.Math.Linear(sy, cy, p.t);
        const hex = ENERGY_SOURCES[slot.installed].color;
        const col = import_phaser.default.Display.Color.HexStringToColor(hex).color;
        this.pulseGraphics.fillStyle(col, 0.95);
        this.pulseGraphics.fillCircle(px, py, 4.5);
        this.pulseGraphics.fillStyle(16777215, 0.85);
        this.pulseGraphics.fillCircle(px, py, 2);
      }
      if (this.sim.metrics.isBlackout) {
        const show = Math.sin(this.pulsePhase * 10) > -0.2;
        for (const c of this.cityVisuals) {
          c.warnText.setAlpha(show ? 1 : 0.35);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/gridSim.ts
  var SIM_HOURS_PER_REAL_SEC = 0.25;
  var GridSim = class _GridSim extends eventemitter3_default {
    screen = "title";
    speed = 1;
    pausedByModal = false;
    sandboxContinue = false;
    slots = [];
    history = [];
    metrics;
    tutorialStep = 0;
    // 0, 1, 2, or 3 (done)
    seenPopups = /* @__PURE__ */ new Set();
    activePopup = null;
    comparatorOpen = false;
    sampleAccumHours = 0;
    reliabilityIntegral = 0;
    reliabilityHours = 0;
    blackoutSfxCooldown = 0;
    solarNightTriggered = false;
    blackoutTriggered = false;
    coalRetiredTriggered = false;
    prevCoalCount = 0;
    constructor(initialSeenPopups = []) {
      super();
      for (const id of initialSeenPopups) {
        this.seenPopups.add(id);
      }
      this.metrics = this.createInitialMetrics();
      this.resetGrid();
    }
    createInitialMetrics() {
      return {
        simHour: 0,
        clockHour: 6,
        dayNumber: 1,
        supplyGW: 34,
        generationGW: 34,
        batteryFlowGW: 0,
        demandGW: 30,
        rawDemandGW: 30,
        solarFactor: 0.15,
        windFactor: 0.72,
        reliabilityPct: 100,
        instabilityPct: 0,
        isBlackout: false,
        deathsPerTWh: 18.2,
        co2PerKWh: 720,
        landKm2PerTWh: 12,
        wasteScore: 84,
        totalBatteryStoredGWh: 0,
        totalBatteryCapGWh: 0,
        demandResponseActive: false,
        demandResponseLeftHours: 0,
        demandResponseCooldownHours: 0,
        budgetB: STARTING_BUDGET_B,
        score: 0,
        grade: "B",
        endReason: null
      };
    }
    resetGrid() {
      this.slots = GRID_SLOTS.map((def) => ({
        ...def,
        installed: def.initialSource ?? null,
        upgraded: false,
        currentOutputGW: 0,
        storedGWh: 0
      }));
      this.prevCoalCount = this.countSource("coal");
      this.history = [];
      this.sampleAccumHours = 0;
      this.reliabilityIntegral = 0;
      this.reliabilityHours = 0;
      this.blackoutSfxCooldown = 0;
      this.solarNightTriggered = false;
      this.blackoutTriggered = false;
      this.coalRetiredTriggered = false;
      this.sandboxContinue = false;
      this.activePopup = null;
      this.pausedByModal = false;
      this.speed = 1;
      this.tutorialStep = 0;
      this.metrics = this.createInitialMetrics();
      this.recomputeInstantaneous(0);
      this.recordHistorySample();
      this.emit("updated");
    }
    startGame() {
      this.resetGrid();
      this.screen = "playing";
      this.emit("screenChanged", "playing");
      this.emit("updated");
    }
    continueSandbox() {
      this.sandboxContinue = true;
      this.metrics.endReason = null;
      this.screen = "playing";
      this.speed = 1;
      this.emit("screenChanged", "playing");
      this.emit("updated");
    }
    setSpeed(speed) {
      this.speed = speed;
      this.emit("updated");
    }
    advanceTutorial(toStep) {
      if (this.tutorialStep < toStep) {
        this.tutorialStep = toStep;
        this.emit("updated");
      }
    }
    skipTutorial() {
      this.tutorialStep = 3;
      this.emit("updated");
    }
    setComparatorOpen(open) {
      this.comparatorOpen = open;
      this.pausedByModal = open || this.activePopup !== null;
      if (open && this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.emit("updated");
    }
    dismissPopup() {
      this.activePopup = null;
      this.pausedByModal = this.comparatorOpen;
      this.emit("updated");
    }
    triggerConceptPopup(id) {
      if (this.seenPopups.has(id) || this.activePopup) return;
      const card = CONCEPT_POPUPS[id];
      if (!card) return;
      this.seenPopups.add(id);
      this.activePopup = card;
      this.pausedByModal = true;
      this.emit("sfx", id === "blackout_triggered" ? "alert" : "popup");
      this.emit("popup", card);
      this.emit("updated");
    }
    countSource(sourceId) {
      return this.slots.filter((s) => s.installed === sourceId).length;
    }
    getSlotCost(slot) {
      if (!slot.installed) return 0;
      const base = ENERGY_SOURCES[slot.installed].costB;
      return slot.upgraded ? base + Math.ceil(base * 0.6) : base;
    }
    getUpgradeCost(slot) {
      if (!slot.installed || slot.upgraded) return 0;
      return Math.ceil(ENERGY_SOURCES[slot.installed].costB * 0.6);
    }
    placeSource(slotId, sourceId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot) return false;
      const def = ENERGY_SOURCES[sourceId];
      const refund = this.getSlotCost(slot);
      if (this.metrics.budgetB + refund < def.costB) {
        return false;
      }
      const wasCoal = slot.installed === "coal";
      this.metrics.budgetB = this.metrics.budgetB + refund - def.costB;
      slot.installed = sourceId;
      slot.upgraded = false;
      slot.storedGWh = sourceId === "battery" ? (def.storageGWh ?? 42) * 0.35 : 0;
      this.recomputeInstantaneous(0);
      this.emit("sfx", sourceId === "battery" ? "battery" : "place");
      if (this.tutorialStep === 0 && sourceId !== "coal") {
        this.tutorialStep = 1;
      }
      if (sourceId === "nuclear") {
        this.triggerConceptPopup("nuclear_placed");
      } else if (sourceId === "battery") {
        this.triggerConceptPopup("battery_placed");
      } else if (wasCoal && !this.coalRetiredTriggered) {
        this.coalRetiredTriggered = true;
        this.triggerConceptPopup("coal_retired");
      }
      this.prevCoalCount = this.countSource("coal");
      this.emit("updated");
      return true;
    }
    upgradeSlot(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || !slot.installed || slot.upgraded) return false;
      const cost = this.getUpgradeCost(slot);
      if (this.metrics.budgetB < cost) return false;
      this.metrics.budgetB -= cost;
      slot.upgraded = true;
      this.recomputeInstantaneous(0);
      this.emit("sfx", "place");
      this.emit("updated");
      return true;
    }
    removeSource(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || !slot.installed) return false;
      const wasCoal = slot.installed === "coal";
      const refund = this.getSlotCost(slot);
      this.metrics.budgetB += refund;
      slot.installed = null;
      slot.upgraded = false;
      slot.currentOutputGW = 0;
      slot.storedGWh = 0;
      this.recomputeInstantaneous(0);
      this.emit("sfx", "remove");
      if (wasCoal && !this.coalRetiredTriggered && this.countSource("coal") < this.prevCoalCount) {
        this.coalRetiredTriggered = true;
        this.triggerConceptPopup("coal_retired");
      }
      this.prevCoalCount = this.countSource("coal");
      this.emit("updated");
      return true;
    }
    activateDemandResponse() {
      if (this.metrics.demandResponseActive || this.metrics.demandResponseCooldownHours > 0) {
        return false;
      }
      this.metrics.demandResponseActive = true;
      this.metrics.demandResponseLeftHours = 3.5;
      this.recomputeInstantaneous(0);
      this.emit("sfx", "battery");
      this.triggerConceptPopup("demand_response_used");
      this.emit("updated");
      return true;
    }
    /** Computes realistic 24h demand curve (GW) given clockHour in [0, 24) */
    static computeDemandGW(clockHour) {
      const morning = 12 * Math.exp(-Math.pow((clockHour - 9.5) / 3.4, 2));
      const evening = 28 * Math.exp(-Math.pow((clockHour - 19.5) / 3.2, 2));
      const midday = 8 * Math.exp(-Math.pow((clockHour - 14) / 4, 2));
      return Math.round((25 + morning + midday + evening) * 10) / 10;
    }
    /** Solar irradiance factor 0..1 given clockHour */
    static computeSolarFactor(clockHour) {
      if (clockHour < 6 || clockHour > 19.5) return 0;
      const t = (clockHour - 6) / 13.5;
      return Math.max(0, Math.sin(Math.PI * t));
    }
    /** Wind availability factor 0.35..1.0 given clockHour */
    static computeWindFactor(clockHour) {
      const wave = 0.68 + 0.25 * Math.cos((clockHour - 4) / 24 * Math.PI * 2);
      const calmDip = 0.22 * Math.exp(-Math.pow((clockHour - 19) / 2.2, 2));
      return Math.max(0.32, Math.min(1, wave - calmDip));
    }
    step(dtRealSeconds, forceAdvance = false) {
      if (this.screen !== "playing") return;
      if (!forceAdvance && (this.speed === 0 || this.pausedByModal)) return;
      const mult = forceAdvance ? 1 : this.speed;
      const dtHours = dtRealSeconds * SIM_HOURS_PER_REAL_SEC * mult;
      if (dtHours <= 0) return;
      this.metrics.simHour += dtHours;
      this.metrics.clockHour = (6 + this.metrics.simHour) % 24;
      this.metrics.dayNumber = Math.floor(this.metrics.simHour / 24) + 1;
      if (this.metrics.demandResponseActive) {
        this.metrics.demandResponseLeftHours -= dtHours;
        if (this.metrics.demandResponseLeftHours <= 0) {
          this.metrics.demandResponseActive = false;
          this.metrics.demandResponseLeftHours = 0;
          this.metrics.demandResponseCooldownHours = 4;
        }
      } else if (this.metrics.demandResponseCooldownHours > 0) {
        this.metrics.demandResponseCooldownHours = Math.max(
          0,
          this.metrics.demandResponseCooldownHours - dtHours
        );
      }
      this.recomputeInstantaneous(dtHours);
      const metRatio = this.metrics.demandGW > 0 ? Math.min(1, this.metrics.supplyGW / this.metrics.demandGW) : 1;
      this.reliabilityIntegral += metRatio * dtHours;
      this.reliabilityHours += dtHours;
      this.metrics.reliabilityPct = this.reliabilityHours > 0 ? Math.round(this.reliabilityIntegral / this.reliabilityHours * 1e3) / 10 : 100;
      if (this.metrics.supplyGW + 0.1 < this.metrics.demandGW) {
        const deficitRatio = (this.metrics.demandGW - this.metrics.supplyGW) / this.metrics.demandGW;
        this.metrics.instabilityPct = Math.min(
          100,
          this.metrics.instabilityPct + (22 + deficitRatio * 90) * dtHours
        );
      } else {
        this.metrics.instabilityPct = Math.max(0, this.metrics.instabilityPct - 35 * dtHours);
      }
      this.metrics.isBlackout = this.metrics.instabilityPct >= 35;
      if (this.blackoutSfxCooldown > 0) {
        this.blackoutSfxCooldown -= dtRealSeconds;
      }
      if (this.metrics.isBlackout) {
        if (!this.blackoutTriggered) {
          this.blackoutTriggered = true;
          this.triggerConceptPopup("blackout_triggered");
        } else if (this.blackoutSfxCooldown <= 0) {
          this.blackoutSfxCooldown = 3.5;
          this.emit("sfx", "alert");
        }
      }
      if (!this.solarNightTriggered && this.countSource("solar") > 0 && this.metrics.clockHour >= 19.2 && this.metrics.clockHour < 22) {
        this.solarNightTriggered = true;
        this.triggerConceptPopup("solar_night");
      }
      this.sampleAccumHours += dtHours;
      if (this.sampleAccumHours >= 0.5) {
        this.sampleAccumHours -= 0.5;
        this.recordHistorySample();
      }
      this.updateScoreAndGrade();
      if (this.metrics.instabilityPct >= 100 && this.metrics.reliabilityPct < 65 && !this.sandboxContinue) {
        this.metrics.endReason = "collapse";
        this.screen = "gameover";
        this.emit("sfx", "alert");
        this.emit("screenChanged", "gameover");
        this.emit("updated");
        return;
      }
      if (this.metrics.simHour >= 24 && !this.sandboxContinue) {
        this.metrics.simHour = 24;
        this.metrics.endReason = "certified";
        this.screen = "gameover";
        this.emit("sfx", "success");
        this.emit("screenChanged", "gameover");
        this.emit("updated");
        return;
      }
      this.emit("updated");
    }
    recomputeInstantaneous(dtHours) {
      const clock = this.metrics.clockHour;
      const solarF = _GridSim.computeSolarFactor(clock);
      const windF = _GridSim.computeWindFactor(clock);
      const rawDemand = _GridSim.computeDemandGW(clock);
      const demand = this.metrics.demandResponseActive ? rawDemand * 0.82 : rawDemand;
      this.metrics.solarFactor = solarF;
      this.metrics.windFactor = windF;
      this.metrics.rawDemandGW = rawDemand;
      this.metrics.demandGW = Math.round(demand * 10) / 10;
      let generationGW = 0;
      let weightedDeaths = 0;
      let weightedCo2 = 0;
      let weightedLand = 0;
      let weightedWaste = 0;
      const batterySlots = [];
      for (const slot of this.slots) {
        if (!slot.installed) {
          slot.currentOutputGW = 0;
          continue;
        }
        if (slot.installed === "battery") {
          batterySlots.push(slot);
          slot.currentOutputGW = 0;
          continue;
        }
        const def = ENERGY_SOURCES[slot.installed];
        let mult = slot.upgraded ? 1.5 : 1;
        if (slot.bonusSource === slot.installed && slot.bonusPct) {
          mult *= 1 + slot.bonusPct / 100;
        }
        let avail = 1;
        if (slot.installed === "solar") avail = solarF;
        if (slot.installed === "wind") avail = windF;
        const out = Math.round(def.baseOutputGW * mult * avail * 10) / 10;
        slot.currentOutputGW = out;
        generationGW += out;
        const w = Math.max(out, 0.2);
        weightedDeaths += def.deathsPerTWh * w;
        weightedCo2 += def.co2PerKWh * w;
        weightedLand += def.landKm2PerTWh * w;
        weightedWaste += def.wasteScore * w;
      }
      let batteryFlowGW = 0;
      let totalStored = 0;
      let totalCap = 0;
      if (batterySlots.length > 0) {
        const netGW = generationGW - demand;
        const batDef = ENERGY_SOURCES.battery;
        for (const bSlot of batterySlots) {
          const cap = (batDef.storageGWh ?? 42) * (bSlot.upgraded ? 1.5 : 1);
          const maxRate = (batDef.maxRateGW ?? 12) * (bSlot.upgraded ? 1.5 : 1);
          totalCap += cap;
          if (netGW > 0.05 && bSlot.storedGWh < cap) {
            const share = Math.min(maxRate, netGW / batterySlots.length);
            const added = dtHours > 0 ? Math.min(cap - bSlot.storedGWh, share * dtHours) : 0;
            bSlot.storedGWh += added;
            bSlot.currentOutputGW = -Math.round(share * 10) / 10;
            batteryFlowGW -= share;
          } else if (netGW < -0.05 && bSlot.storedGWh > 0.01) {
            const needed = Math.min(maxRate, -netGW / batterySlots.length);
            const maxPossibleGW = dtHours > 0 ? bSlot.storedGWh / dtHours : needed;
            const actualGW = Math.min(needed, maxPossibleGW);
            if (dtHours > 0) {
              bSlot.storedGWh = Math.max(0, bSlot.storedGWh - actualGW * dtHours);
            }
            bSlot.currentOutputGW = Math.round(actualGW * 10) / 10;
            batteryFlowGW += actualGW;
          } else {
            bSlot.currentOutputGW = 0;
          }
          totalStored += bSlot.storedGWh;
        }
      }
      const totalSupply = Math.max(0, generationGW + Math.max(0, batteryFlowGW));
      const denom = Math.max(generationGW, 0.1);
      this.metrics.generationGW = Math.round(generationGW * 10) / 10;
      this.metrics.batteryFlowGW = Math.round(batteryFlowGW * 10) / 10;
      this.metrics.supplyGW = Math.round(totalSupply * 10) / 10;
      this.metrics.totalBatteryStoredGWh = Math.round(totalStored * 10) / 10;
      this.metrics.totalBatteryCapGWh = Math.round(totalCap * 10) / 10;
      if (generationGW > 0.1) {
        this.metrics.deathsPerTWh = Math.round(weightedDeaths / denom * 100) / 100;
        this.metrics.co2PerKWh = Math.round(weightedCo2 / denom);
        this.metrics.landKm2PerTWh = Math.round(weightedLand / denom * 10) / 10;
        this.metrics.wasteScore = Math.round(weightedWaste / denom);
      } else {
        this.metrics.deathsPerTWh = 0;
        this.metrics.co2PerKWh = 0;
        this.metrics.landKm2PerTWh = 0;
        this.metrics.wasteScore = 0;
      }
      this.updateScoreAndGrade();
    }
    updateScoreAndGrade() {
      const relScore = Math.max(0, Math.min(400, (this.metrics.reliabilityPct - 50) * 8));
      const healthScore = Math.max(0, Math.min(300, 300 * Math.exp(-this.metrics.deathsPerTWh * 0.45)));
      const climateScore = Math.max(0, Math.min(200, 200 * (1 - this.metrics.co2PerKWh / 820)));
      const landScore = Math.max(0, Math.min(100, 100 * (1 - Math.min(this.metrics.landKm2PerTWh, 80) / 90)));
      const total = Math.round(relScore + healthScore + climateScore + landScore);
      this.metrics.score = total;
      if (total >= 860 && this.metrics.reliabilityPct >= 95 && this.metrics.deathsPerTWh <= 0.5) {
        this.metrics.grade = "S";
      } else if (total >= 720 && this.metrics.reliabilityPct >= 90) {
        this.metrics.grade = "A";
      } else if (total >= 550) {
        this.metrics.grade = "B";
      } else {
        this.metrics.grade = "C";
      }
    }
    recordHistorySample() {
      this.history.push({
        hour: Math.round(this.metrics.simHour * 10) / 10,
        supplyGW: this.metrics.supplyGW,
        demandGW: this.metrics.demandGW,
        deathsPerTWh: this.metrics.deathsPerTWh
      });
      if (this.history.length > 60) {
        this.history.shift();
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    sim;
    audio;
    getScene;
    getProgress;
    selectedBuildSource = null;
    inspectedSlotId = null;
    compTab = "deaths";
    // Drag state
    draggingSource = null;
    dragStartX = 0;
    dragStartY = 0;
    isDraggingActive = false;
    dragGhostEl = null;
    // Persistent DOM sections so rapid telemetry updates never clobber clicks
    titleLayer;
    topHudEl;
    bannerStackEl;
    inspectorEl;
    bottomDockWrapEl;
    modalLayerEl;
    // Cached telemetry value nodes
    clockTimeEl;
    clockPhaseEl;
    budgetEl;
    speedBtns = [];
    muteBtn;
    supplyValEl;
    supplyBarEl;
    demandMarkerEl;
    relValEl;
    relBarEl;
    deathsValEl;
    deathsBarEl;
    co2ValEl;
    co2BarEl;
    landValEl;
    landBarEl;
    drBtn;
    drSubEl;
    dockHintEl;
    sourceCards = /* @__PURE__ */ new Map();
    // State signatures to avoid redundant modal/banner rebuilds
    lastScreen = "";
    lastTutorialStep = -1;
    lastBlackout = false;
    lastPopupId = null;
    lastComparatorOpen = false;
    lastCompTab = "deaths";
    lastInspectorSig = "";
    constructor(root, sim, audio, getScene, getProgress) {
      this.root = root;
      this.sim = sim;
      this.audio = audio;
      this.getScene = getScene;
      this.getProgress = getProgress;
      this.buildShell();
      this.bindGlobalDragListeners();
      this.render();
    }
    onMapSlotClicked(slotId) {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== "playing") return;
      const slot = this.sim.slots.find((s) => s.id === slotId);
      if (!slot) return;
      if (this.selectedBuildSource) {
        const ok = this.sim.placeSource(slotId, this.selectedBuildSource);
        if (ok) {
          this.selectedBuildSource = null;
          this.inspectedSlotId = null;
          this.getScene()?.setSelectedSlot(null);
        } else {
          this.audio.playSfx("alert", 0.45);
        }
        this.render();
        return;
      }
      if (slot.installed) {
        this.audio.playSfx("click", 0.5);
        this.inspectedSlotId = this.inspectedSlotId === slotId ? null : slotId;
        this.getScene()?.setSelectedSlot(this.inspectedSlotId);
        this.render();
      } else {
        this.audio.playSfx("click", 0.4);
        this.inspectedSlotId = null;
        this.getScene()?.setSelectedSlot(null);
        this.dockHintEl.textContent = "Select or drag a power source below, then place it on a slot!";
        this.render();
      }
    }
    buildShell() {
      this.root.innerHTML = "";
      this.topHudEl = document.createElement("div");
      this.topHudEl.className = "top-hud";
      this.topHudEl.innerHTML = `
      <div class="top-bar-row interactive">
        <div class="hud-group">
          <div class="clock-pill">
            <span id="hud-clock" class="clock-time">06:00</span>
            <span id="hud-phase" class="clock-phase">Morning \xB7 Day 1</span>
          </div>
          <div class="speed-btns">
            <button class="icon-btn" data-speed="0" title="Pause">II</button>
            <button class="icon-btn active" data-speed="1" title="Normal Speed">1\xD7</button>
            <button class="icon-btn" data-speed="2" title="Fast Speed">2\xD7</button>
          </div>
          <div id="hud-budget" class="budget-pill">$26B</div>
        </div>
        <div class="hud-group">
          <button id="btn-compare" class="btn-secondary" style="min-height:34px;padding:5px 12px;font-size:13px;">Compare Data</button>
          <button id="btn-mute" class="icon-btn" title="Toggle Audio">SFX</button>
        </div>
      </div>
      <div class="metrics-strip">
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Supply / Demand</span>
            <span id="m-supply-val" class="metric-value">34 / 30 GW</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-supply-bar" class="metric-bar-fill" style="width:60%;background:#10b981;"></div>
            <div id="m-demand-mark" class="metric-demand-marker" style="left:50%;"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Reliability</span>
            <span id="m-rel-val" class="metric-value">100%</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-rel-bar" class="metric-bar-fill" style="width:100%;background:#10b981;"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Deaths / TWh</span>
            <span id="m-deaths-val" class="metric-value">18.2</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-deaths-bar" class="metric-bar-fill" style="width:74%;background:#ef4444;"></div>
          </div>
        </div>
        <div class="metric-card hide-mobile">
          <div class="metric-head">
            <span class="metric-label">CO\u2082 (g/kWh)</span>
            <span id="m-co2-val" class="metric-value">720g</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-co2-bar" class="metric-bar-fill" style="width:85%;background:#f97316;"></div>
          </div>
        </div>
        <div class="metric-card hide-narrow hide-mobile">
          <div class="metric-head">
            <span class="metric-label">Land Use</span>
            <span id="m-land-val" class="metric-value">12 km\xB2</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-land-bar" class="metric-bar-fill" style="width:20%;background:#38bdf8;"></div>
          </div>
        </div>
      </div>
    `;
      this.bannerStackEl = document.createElement("div");
      this.bannerStackEl.className = "banner-stack";
      const topWrapper = document.createElement("div");
      topWrapper.appendChild(this.topHudEl);
      topWrapper.appendChild(this.bannerStackEl);
      this.root.appendChild(topWrapper);
      this.inspectorEl = document.createElement("div");
      this.inspectorEl.className = "slot-inspector interactive";
      this.inspectorEl.style.display = "none";
      this.root.appendChild(this.inspectorEl);
      this.bottomDockWrapEl = document.createElement("div");
      this.bottomDockWrapEl.className = "bottom-dock-wrap";
      this.dockHintEl = document.createElement("div");
      this.dockHintEl.className = "dock-hint";
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.dockHintEl.textContent = isCoarse ? "Tap or drag a power source onto a glowing map slot" : "Drag or click a power source, then click any glowing map slot";
      this.bottomDockWrapEl.appendChild(this.dockHintEl);
      const dock = document.createElement("div");
      dock.className = "build-dock interactive";
      for (const id of DOCK_ORDER) {
        const def = ENERGY_SOURCES[id];
        const card = document.createElement("button");
        card.className = "source-card";
        card.type = "button";
        card.dataset.source = id;
        const deathBadgeColor = def.deathsPerTWh <= 0.1 ? "background:rgba(16,185,129,0.22);color:#6ee7b7;" : def.deathsPerTWh <= 3 ? "background:rgba(245,158,11,0.22);color:#fcd34d;" : "background:rgba(239,68,68,0.25);color:#fca5a5;";
        const metricLabel = id === "battery" ? `${def.storageGWh}GWh` : `${def.baseOutputGW} GW`;
        const deathLabel = id === "battery" ? "Storage" : `${def.deathsPerTWh} d/TWh`;
        card.innerHTML = `
        <img src="${def.spritePath}" alt="${def.name}" draggable="false" />
        <span class="source-name">${def.shortName}</span>
        <div class="source-meta">
          <span class="source-gw">${metricLabel}</span>
          <span class="source-cost">$${def.costB}B</span>
        </div>
        <span class="source-death-pill" style="${deathBadgeColor}">${deathLabel}</span>
      `;
        card.addEventListener("pointerdown", (ev) => {
          this.audio.unlockAndStartBgm();
          if (this.sim.screen !== "playing") return;
          this.draggingSource = id;
          this.dragStartX = ev.clientX;
          this.dragStartY = ev.clientY;
          this.isDraggingActive = false;
        });
        card.addEventListener("click", () => {
          if (this.isDraggingActive) return;
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click", 0.5);
          this.selectedBuildSource = this.selectedBuildSource === id ? null : id;
          this.inspectedSlotId = null;
          this.getScene()?.setSelectedSlot(null);
          this.getScene()?.syncSlots();
          this.render();
        });
        this.sourceCards.set(id, card);
        dock.appendChild(card);
      }
      this.drBtn = document.createElement("button");
      this.drBtn.type = "button";
      this.drBtn.className = "dr-btn";
      this.drBtn.innerHTML = `
      <span class="dr-title">\u26A1 Demand<br/>Response</span>
      <span id="dr-sub" class="dr-sub">-18% Peak</span>
    `;
      this.drBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.activateDemandResponse();
      });
      dock.appendChild(this.drBtn);
      this.bottomDockWrapEl.appendChild(dock);
      this.root.appendChild(this.bottomDockWrapEl);
      this.titleLayer = document.createElement("div");
      this.titleLayer.className = "title-backdrop";
      this.root.appendChild(this.titleLayer);
      this.modalLayerEl = document.createElement("div");
      this.modalLayerEl.className = "modal-backdrop";
      this.modalLayerEl.style.display = "none";
      this.root.appendChild(this.modalLayerEl);
      this.clockTimeEl = this.topHudEl.querySelector("#hud-clock");
      this.clockPhaseEl = this.topHudEl.querySelector("#hud-phase");
      this.budgetEl = this.topHudEl.querySelector("#hud-budget");
      this.supplyValEl = this.topHudEl.querySelector("#m-supply-val");
      this.supplyBarEl = this.topHudEl.querySelector("#m-supply-bar");
      this.demandMarkerEl = this.topHudEl.querySelector("#m-demand-mark");
      this.relValEl = this.topHudEl.querySelector("#m-rel-val");
      this.relBarEl = this.topHudEl.querySelector("#m-rel-bar");
      this.deathsValEl = this.topHudEl.querySelector("#m-deaths-val");
      this.deathsBarEl = this.topHudEl.querySelector("#m-deaths-bar");
      this.co2ValEl = this.topHudEl.querySelector("#m-co2-val");
      this.co2BarEl = this.topHudEl.querySelector("#m-co2-bar");
      this.landValEl = this.topHudEl.querySelector("#m-land-val");
      this.landBarEl = this.topHudEl.querySelector("#m-land-bar");
      this.drSubEl = this.drBtn.querySelector("#dr-sub");
      this.speedBtns = Array.from(this.topHudEl.querySelectorAll("[data-speed]"));
      for (const btn of this.speedBtns) {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click", 0.45);
          const spd = Number(btn.dataset.speed);
          this.sim.setSpeed(spd);
        });
      }
      const compareBtn = this.topHudEl.querySelector("#btn-compare");
      compareBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", 0.5);
        this.sim.setComparatorOpen(!this.sim.comparatorOpen);
      });
      this.muteBtn = this.topHudEl.querySelector("#btn-mute");
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
    }
    bindGlobalDragListeners() {
      window.addEventListener("pointermove", (ev) => {
        if (!this.draggingSource) return;
        const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
        if (!this.isDraggingActive && dist > 10) {
          this.isDraggingActive = true;
          this.selectedBuildSource = this.draggingSource;
          this.createDragGhost(this.draggingSource, ev.clientX, ev.clientY);
        }
        if (this.isDraggingActive && this.dragGhostEl) {
          this.dragGhostEl.style.left = `${ev.clientX}px`;
          this.dragGhostEl.style.top = `${ev.clientY}px`;
          this.getScene()?.setDragHoverScreenPos(ev.clientX, ev.clientY);
        }
      });
      window.addEventListener("pointerup", (ev) => {
        if (!this.draggingSource) return;
        const src = this.draggingSource;
        const wasDragging = this.isDraggingActive;
        this.draggingSource = null;
        this.removeDragGhost();
        if (wasDragging) {
          const hitSlotId = this.getScene()?.setDragHoverScreenPos(ev.clientX, ev.clientY) ?? null;
          this.getScene()?.setDragHoverScreenPos(null, null);
          if (hitSlotId) {
            const ok = this.sim.placeSource(hitSlotId, src);
            if (!ok) this.audio.playSfx("alert", 0.45);
          }
          this.selectedBuildSource = null;
          setTimeout(() => {
            this.isDraggingActive = false;
          }, 0);
          this.render();
        }
      });
    }
    createDragGhost(sourceId, x, y) {
      this.removeDragGhost();
      const el = document.createElement("div");
      el.className = "drag-ghost";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.innerHTML = `<img src="${ENERGY_SOURCES[sourceId].spritePath}" alt="" />`;
      document.body.appendChild(el);
      this.dragGhostEl = el;
    }
    removeDragGhost() {
      if (this.dragGhostEl) {
        this.dragGhostEl.remove();
        this.dragGhostEl = null;
      }
    }
    render() {
      const screen = this.sim.screen;
      const m = this.sim.metrics;
      const playingOrEnd = screen !== "title";
      this.topHudEl.style.display = playingOrEnd ? "flex" : "none";
      this.bottomDockWrapEl.style.display = screen === "playing" ? "flex" : "none";
      this.bannerStackEl.style.display = screen === "playing" ? "flex" : "none";
      if (screen !== this.lastScreen) {
        this.lastScreen = screen;
        if (screen === "title") {
          this.renderTitleScreen();
          this.titleLayer.style.display = "flex";
        } else {
          this.titleLayer.style.display = "none";
        }
      }
      if (playingOrEnd) {
        this.updateTelemetry();
        this.updateDockCards();
        this.updateBanners();
        this.updateInspector();
      }
      this.updateModalLayer();
    }
    renderTitleScreen() {
      const progress = this.getProgress();
      const bestHtml = progress.bestScore > 0 ? `<div style="font-size:13px;color:#5eead4;margin-bottom:12px;">Best Analyst Record: Grade <b>${progress.bestGrade}</b> \xB7 ${progress.bestScore} pts</div>` : "";
      this.titleLayer.innerHTML = `
      <div class="title-card">
        <div class="title-eyebrow">Energy Policy &amp; Health Simulator</div>
        <h1 class="title-heading">Clean Grid Forecaster</h1>
        <p class="title-subtitle">
          Public fear often confuses nuclear power with bombs\u2014yet real-world data reveals fossil-fuel air pollution causes thousands of times more deaths per terawatt-hour. Build a safe, reliable 24-hour national power grid!
        </p>
        <div class="title-fact-strip">
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#f87171;">24.6</div>
            <div class="title-fact-lbl">Coal Deaths / TWh</div>
          </div>
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#fb923c;">2.8</div>
            <div class="title-fact-lbl">Gas Deaths / TWh</div>
          </div>
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#2dd4bf;">0.03</div>
            <div class="title-fact-lbl">Nuclear Deaths / TWh</div>
          </div>
        </div>
        ${bestHtml}
        <div class="title-actions">
          <button id="start-btn" class="btn-primary" type="button">Start Forecast</button>
        </div>
      </div>
    `;
      const startBtn = this.titleLayer.querySelector("#start-btn");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("success", 0.65);
        this.sim.startGame();
      });
    }
    updateTelemetry() {
      const m = this.sim.metrics;
      const hr = Math.floor(m.clockHour);
      const min = Math.floor((m.clockHour - hr) * 60);
      this.clockTimeEl.textContent = `${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
      let phase = "Night";
      if (hr >= 6 && hr < 12) phase = "Morning";
      else if (hr >= 12 && hr < 17) phase = "Midday";
      else if (hr >= 17 && hr < 21) phase = "Evening Peak";
      this.clockPhaseEl.textContent = `${phase} \xB7 Day ${m.dayNumber}`;
      this.budgetEl.textContent = `$${m.budgetB}B`;
      for (const btn of this.speedBtns) {
        btn.classList.toggle("active", Number(btn.dataset.speed) === this.sim.speed);
      }
      this.muteBtn.textContent = this.audio.isMuted() ? "Muted" : "SFX";
      const maxGW = 75;
      this.supplyValEl.textContent = `${m.supplyGW.toFixed(1)} / ${m.demandGW.toFixed(1)} GW`;
      const supplyPct = Math.min(100, m.supplyGW / maxGW * 100);
      const demandPct = Math.min(98, m.demandGW / maxGW * 100);
      this.supplyBarEl.style.width = `${supplyPct}%`;
      this.supplyBarEl.style.backgroundColor = m.supplyGW + 0.1 < m.demandGW ? "#f43f5e" : "#10b981";
      this.demandMarkerEl.style.left = `${demandPct}%`;
      this.relValEl.textContent = `${m.reliabilityPct.toFixed(1)}%`;
      this.relBarEl.style.width = `${Math.max(0, Math.min(100, m.reliabilityPct))}%`;
      this.relBarEl.style.backgroundColor = m.reliabilityPct >= 95 ? "#10b981" : m.reliabilityPct >= 85 ? "#f59e0b" : "#f43f5e";
      this.deathsValEl.textContent = `${m.deathsPerTWh.toFixed(2)}`;
      const dPct = Math.min(100, m.deathsPerTWh / 25 * 100);
      this.deathsBarEl.style.width = `${Math.max(3, dPct)}%`;
      this.deathsBarEl.style.backgroundColor = m.deathsPerTWh <= 0.5 ? "#10b981" : m.deathsPerTWh <= 3.5 ? "#f59e0b" : "#ef4444";
      this.co2ValEl.textContent = `${m.co2PerKWh}g`;
      this.co2BarEl.style.width = `${Math.max(3, Math.min(100, m.co2PerKWh / 820 * 100))}%`;
      this.co2BarEl.style.backgroundColor = m.co2PerKWh <= 60 ? "#10b981" : m.co2PerKWh <= 250 ? "#f59e0b" : "#f97316";
      this.landValEl.textContent = `${m.landKm2PerTWh.toFixed(1)} km\xB2`;
      this.landBarEl.style.width = `${Math.max(4, Math.min(100, m.landKm2PerTWh / 100 * 100))}%`;
      if (m.demandResponseActive) {
        this.drBtn.classList.add("active");
        this.drBtn.disabled = true;
        this.drSubEl.textContent = `Active (${m.demandResponseLeftHours.toFixed(1)}h)`;
      } else if (m.demandResponseCooldownHours > 0) {
        this.drBtn.classList.remove("active");
        this.drBtn.disabled = true;
        this.drSubEl.textContent = `Ready in ${m.demandResponseCooldownHours.toFixed(1)}h`;
      } else {
        this.drBtn.classList.remove("active");
        this.drBtn.disabled = false;
        this.drSubEl.textContent = "-18% Peak";
      }
    }
    updateDockCards() {
      const budget = this.sim.metrics.budgetB;
      for (const [id, card] of this.sourceCards.entries()) {
        const def = ENERGY_SOURCES[id];
        card.classList.toggle("selected", this.selectedBuildSource === id);
        card.classList.toggle("unaffordable", budget < def.costB);
      }
      if (this.selectedBuildSource) {
        const def = ENERGY_SOURCES[this.selectedBuildSource];
        this.dockHintEl.textContent = `Placing ${def.name} ($${def.costB}B) \u2014 Tap any map slot! (${def.shortDesc})`;
      }
    }
    updateBanners() {
      const step = this.sim.tutorialStep;
      const blackout = this.sim.metrics.isBlackout;
      if (step === this.lastTutorialStep && blackout === this.lastBlackout) return;
      this.lastTutorialStep = step;
      this.lastBlackout = blackout;
      this.bannerStackEl.innerHTML = "";
      if (blackout) {
        const warn = document.createElement("div");
        warn.className = "blackout-banner interactive";
        warn.textContent = "\u26A1 ROLLING BLACKOUT! Supply is below demand \u2014 add Nuclear/Hydro, Batteries, or activate Demand Response!";
        this.bannerStackEl.appendChild(warn);
      }
      if (step < TUTORIAL_STEPS.length) {
        const t = TUTORIAL_STEPS[step];
        const box = document.createElement("div");
        box.className = "tutorial-banner interactive";
        box.innerHTML = `
        <div>
          <div class="tutorial-step-tag">${t.title}</div>
          <div class="tutorial-text">${t.text}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          ${step < 2 ? `<button id="tut-next" class="btn-secondary" style="min-height:36px;padding:6px 12px;font-size:12px;">Next</button>` : ""}
          <button id="tut-skip" class="btn-secondary" style="min-height:36px;padding:6px 10px;font-size:12px;">Dismiss</button>
        </div>
      `;
        box.querySelector("#tut-next")?.addEventListener("click", () => {
          this.audio.playSfx("click", 0.45);
          this.sim.advanceTutorial(step + 1);
        });
        box.querySelector("#tut-skip")?.addEventListener("click", () => {
          this.audio.playSfx("click", 0.45);
          this.sim.skipTutorial();
        });
        this.bannerStackEl.appendChild(box);
      }
    }
    updateInspector() {
      if (!this.inspectedSlotId || this.sim.screen !== "playing") {
        if (this.lastInspectorSig !== "") {
          this.lastInspectorSig = "";
          this.inspectorEl.style.display = "none";
        }
        return;
      }
      const slot = this.sim.slots.find((s) => s.id === this.inspectedSlotId);
      if (!slot || !slot.installed) {
        this.inspectedSlotId = null;
        this.lastInspectorSig = "";
        this.inspectorEl.style.display = "none";
        return;
      }
      const def = ENERGY_SOURCES[slot.installed];
      const upgCost = this.sim.getUpgradeCost(slot);
      const refund = this.sim.getSlotCost(slot);
      const sig = `${slot.id}:${slot.installed}:${slot.upgraded}:${slot.currentOutputGW.toFixed(1)}:${this.sim.metrics.budgetB}`;
      if (sig === this.lastInspectorSig) return;
      this.lastInspectorSig = sig;
      this.inspectorEl.style.display = "block";
      const canUpgrade = !slot.upgraded && this.sim.metrics.budgetB >= upgCost;
      this.inspectorEl.innerHTML = `
      <div class="inspector-header">
        <div>
          <div class="inspector-title">${def.name} ${slot.upgraded ? "\u2605" : ""}</div>
          <div class="inspector-region">${slot.name} \xB7 ${slot.regionLabel}</div>
        </div>
        <button id="insp-close" class="icon-btn" type="button">\u2715</button>
      </div>
      <div class="inspector-stats">
        <div class="inspector-stat-box">
          <div class="inspector-stat-val" style="color:#38bdf8;">${slot.currentOutputGW.toFixed(1)} GW</div>
          <div class="inspector-stat-lbl">Live Output</div>
        </div>
        <div class="inspector-stat-box">
          <div class="inspector-stat-val" style="color:${def.deathsPerTWh <= 0.1 ? "#34d399" : "#f87171"};">${def.deathsPerTWh}</div>
          <div class="inspector-stat-lbl">Deaths / TWh</div>
        </div>
        <div class="inspector-stat-box">
          <div class="inspector-stat-val">${def.co2PerKWh}g</div>
          <div class="inspector-stat-lbl">CO\u2082 / kWh</div>
        </div>
      </div>
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;line-height:1.35;">${def.kidTooltip}</div>
      <div class="inspector-actions">
        <button id="insp-upg" class="btn-secondary" type="button" ${canUpgrade ? "" : "disabled"} style="${canUpgrade ? "border-color:#38bdf8;color:#38bdf8;" : "opacity:0.5;"}">
          ${slot.upgraded ? "Max Upgraded" : `Upgrade +50% ($${upgCost}B)`}
        </button>
        <button id="insp-rem" class="btn-secondary" type="button" style="border-color:#f43f5e;color:#fda4af;">
          Remove (+$${refund}B)
        </button>
      </div>
    `;
      this.inspectorEl.querySelector("#insp-close")?.addEventListener("click", () => {
        this.inspectedSlotId = null;
        this.getScene()?.setSelectedSlot(null);
        this.render();
      });
      this.inspectorEl.querySelector("#insp-upg")?.addEventListener("click", () => {
        this.sim.upgradeSlot(slot.id);
      });
      this.inspectorEl.querySelector("#insp-rem")?.addEventListener("click", () => {
        this.sim.removeSource(slot.id);
        this.inspectedSlotId = null;
        this.getScene()?.setSelectedSlot(null);
        this.render();
      });
    }
    updateModalLayer() {
      const popup = this.sim.activePopup;
      const compOpen = this.sim.comparatorOpen;
      const isGameOver = this.sim.screen === "gameover";
      const desiredPopupId = popup?.id ?? null;
      if (desiredPopupId === this.lastPopupId && compOpen === this.lastComparatorOpen && this.compTab === this.lastCompTab && (!isGameOver || this.modalLayerEl.dataset.mode === "gameover")) {
        return;
      }
      this.lastPopupId = desiredPopupId;
      this.lastComparatorOpen = compOpen;
      this.lastCompTab = this.compTab;
      if (isGameOver) {
        this.modalLayerEl.dataset.mode = "gameover";
        this.modalLayerEl.style.display = "flex";
        this.renderGameOverModal();
        return;
      }
      if (popup) {
        this.modalLayerEl.dataset.mode = "popup";
        this.modalLayerEl.style.display = "flex";
        this.modalLayerEl.innerHTML = `
        <div class="modal-card compact">
          <div class="modal-badge" style="background:${popup.badgeColor}28;color:${popup.badgeColor};border:1px solid ${popup.badgeColor}66;">${popup.badge}</div>
          <h2 class="modal-title">${popup.title}</h2>
          <p class="modal-body" style="margin-top:10px;">${popup.body}</p>
          <div class="fun-fact-box"><b>Real-World Data:</b> ${popup.funFact}</div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button id="popup-ok" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">Got It!</button>
          </div>
        </div>
      `;
        this.modalLayerEl.querySelector("#popup-ok")?.addEventListener("click", () => {
          this.audio.playSfx("click", 0.5);
          this.sim.dismissPopup();
        });
        return;
      }
      if (compOpen) {
        this.modalLayerEl.dataset.mode = "comparator";
        this.modalLayerEl.style.display = "flex";
        this.renderComparatorModal();
        return;
      }
      this.modalLayerEl.dataset.mode = "";
      this.modalLayerEl.style.display = "none";
    }
    renderComparatorModal() {
      const tab = this.compTab;
      let headingNote = "";
      if (tab === "deaths") {
        headingNote = "Deaths per terawatt-hour (TWh) include both power-plant accidents and everyday air-pollution illnesses. Notice how Coal (24.6) and Gas (2.8) cause vastly more deaths than Nuclear (0.03), Wind (0.04), and Solar (0.02) combined!";
      } else if (tab === "co2") {
        headingNote = "Lifecycle CO\u2082 emissions (grams per kWh) measure climate impact from mining, construction, and fuel burning. Nuclear, Wind, Hydro, and Solar are all ultra-low-carbon.";
      } else if (tab === "land") {
        headingNote = "Land footprint (km\xB2 per TWh/year): Because atomic fission packs millions of times more energy per gram than chemical fuel or sunlight, Nuclear uses the tiniest land area of any source!";
      } else {
        headingNote = "Waste & Baseload: Fossil fuels dump millions of tons of smoke and ash into the air. Nuclear waste is tiny, solid ceramic sealed in dry steel casks\u2014never released into the air.";
      }
      const rowsHtml = COMPARATOR_SOURCES.map((id) => {
        const def = ENERGY_SOURCES[id];
        let valStr = "";
        let pct = 0;
        let barCol = def.color;
        if (tab === "deaths") {
          valStr = `${def.deathsPerTWh}`;
          pct = Math.max(1.5, def.deathsPerTWh / 25 * 100);
          barCol = def.deathsPerTWh <= 0.1 ? "#10b981" : def.deathsPerTWh <= 3 ? "#f59e0b" : "#ef4444";
        } else if (tab === "co2") {
          valStr = `${def.co2PerKWh}g`;
          pct = Math.max(2, def.co2PerKWh / 820 * 100);
          barCol = def.co2PerKWh <= 50 ? "#10b981" : def.co2PerKWh <= 500 ? "#f59e0b" : "#ef4444";
        } else if (tab === "land") {
          valStr = `${def.landKm2PerTWh} km\xB2`;
          pct = Math.max(2, def.landKm2PerTWh / 100 * 100);
          barCol = def.landKm2PerTWh <= 5 ? "#14b8a6" : "#38bdf8";
        } else {
          valStr = def.isBaseload ? "24/7 Base" : "Variable";
          pct = Math.max(5, def.wasteScore);
          barCol = def.wasteScore <= 15 ? "#10b981" : def.wasteScore <= 60 ? "#f59e0b" : "#ef4444";
        }
        return `
        <div class="comp-row">
          <div class="comp-src">
            <img src="${def.spritePath}" alt="${def.shortName}" />
            <span>${def.shortName}</span>
          </div>
          <div class="comp-bar-track">
            <div class="comp-bar-fill" style="width:${pct}%;background:${barCol};"></div>
          </div>
          <div class="comp-val">${valStr}</div>
        </div>
      `;
      }).join("");
      this.modalLayerEl.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-badge" style="background:rgba(56,189,248,0.2);color:#38bdf8;border:1px solid rgba(56,189,248,0.5);">Real-World Energy Audit</div>
            <h2 class="modal-title">Energy Source Comparator</h2>
          </div>
          <button id="comp-close" class="icon-btn" type="button">\u2715</button>
        </div>
        <div class="comp-tabs">
          <button class="comp-tab ${tab === "deaths" ? "active" : ""}" data-tab="deaths">Deaths / TWh</button>
          <button class="comp-tab ${tab === "co2" ? "active" : ""}" data-tab="co2">CO\u2082 Emissions</button>
          <button class="comp-tab ${tab === "land" ? "active" : ""}" data-tab="land">Land Footprint</button>
          <button class="comp-tab ${tab === "waste" ? "active" : ""}" data-tab="waste">Waste &amp; Baseload</button>
        </div>
        <div>${rowsHtml}</div>
        <div class="comp-note">${headingNote}</div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button id="comp-done" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">Back to Grid</button>
        </div>
      </div>
    `;
      this.modalLayerEl.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.playSfx("click", 0.45);
          this.compTab = btn.dataset.tab;
          this.render();
        });
      });
      const closeFn = () => {
        this.audio.playSfx("click", 0.45);
        this.sim.setComparatorOpen(false);
      };
      this.modalLayerEl.querySelector("#comp-close")?.addEventListener("click", closeFn);
      this.modalLayerEl.querySelector("#comp-done")?.addEventListener("click", closeFn);
    }
    renderGameOverModal() {
      const m = this.sim.metrics;
      const isCollapse = m.endReason === "collapse";
      const gradeColors = {
        S: "#10b981",
        A: "#38bdf8",
        B: "#f59e0b",
        C: "#f43f5e"
      };
      const col = isCollapse ? "#f43f5e" : gradeColors[m.grade] ?? "#38bdf8";
      const hist = this.sim.history;
      const svgW = 420;
      const svgH = 92;
      const maxVal = 70;
      const ptsSupply = hist.map((s, i) => {
        const x = hist.length > 1 ? i / (hist.length - 1) * svgW : 0;
        const y = svgH - Math.min(1, s.supplyGW / maxVal) * (svgH - 12) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const ptsDemand = hist.map((s, i) => {
        const x = hist.length > 1 ? i / (hist.length - 1) * svgW : 0;
        const y = svgH - Math.min(1, s.demandGW / maxVal) * (svgH - 12) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const headline = isCollapse ? "Grid Collapse \u2014 Rolling Blackouts Overwhelmed the Network" : m.grade === "S" ? "Certified Clean Energy Analyst (Grade S)!" : m.grade === "A" ? "Strong Clean Grid Forecast (Grade A)!" : "24-Hour Forecast Complete!";
      const feedback = isCollapse ? "Electricity demand exceeded your supply for too long. Try placing steady 24/7 Nuclear or Hydro baseload plus a Battery Bank before retiring coal!" : m.deathsPerTWh <= 0.5 && m.reliabilityPct >= 95 ? "Outstanding! You eliminated fossil-fuel air pollution while keeping the lights on through the evening peak\u2014saving thousands of lives per TWh." : "Good progress! To reach Grade S, retire remaining Coal/Gas plants to bring Deaths/TWh under 0.5 while keeping Reliability \u2265 95%.";
      this.modalLayerEl.innerHTML = `
      <div class="modal-card compact">
        <div class="grade-banner">
          <div class="grade-circle" style="background:${col}28;color:${col};border:3px solid ${col};">
            ${isCollapse ? "!" : m.grade}
          </div>
          <div>
            <h2 class="modal-title" style="font-size:20px;">${headline}</h2>
            <div style="font-size:13px;color:#cbd5e1;margin-top:4px;">Score: <b style="color:#ffffff;">${m.score} pts</b></div>
          </div>
        </div>
        <div class="summary-grid">
          <div class="summary-tile">
            <div class="summary-tile-lbl">Grid Reliability</div>
            <div class="summary-tile-val" style="color:${m.reliabilityPct >= 95 ? "#34d399" : "#fbbf24"};">${m.reliabilityPct.toFixed(1)}%</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">Final Deaths / TWh</div>
            <div class="summary-tile-val" style="color:${m.deathsPerTWh <= 0.5 ? "#34d399" : "#f87171"};">${m.deathsPerTWh.toFixed(2)}</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">CO\u2082 Intensity</div>
            <div class="summary-tile-val">${m.co2PerKWh} g/kWh</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">Land Footprint</div>
            <div class="summary-tile-val">${m.landKm2PerTWh.toFixed(1)} km\xB2</div>
          </div>
        </div>
        <div style="background:rgba(30,41,59,0.85);border-radius:10px;padding:8px 10px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:4px;">
            <span>24h Supply (teal) vs Demand (amber)</span>
            <span>06:00 \u2192 06:00</span>
          </div>
          <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;height:76px;display:block;">
            <polyline fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5,4" points="${ptsDemand}" />
            <polyline fill="none" stroke="#14b8a6" stroke-width="3" points="${ptsSupply}" />
          </svg>
        </div>
        <p class="modal-body" style="font-size:14px;">${feedback}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
          ${!isCollapse ? `<button id="btn-sandbox" class="btn-secondary" type="button">Continue Multi-Day</button>` : ""}
          <button id="btn-retry" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">New Forecast</button>
        </div>
      </div>
    `;
      this.modalLayerEl.querySelector("#btn-sandbox")?.addEventListener("click", () => {
        this.audio.playSfx("click", 0.5);
        this.sim.continueSandbox();
      });
      this.modalLayerEl.querySelector("#btn-retry")?.addEventListener("click", () => {
        this.audio.playSfx("click", 0.5);
        this.sim.startGame();
      });
    }
  };

  // src/main.ts
  var STORAGE_KEY = "clean_grid_progress_v1";
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    bestGrade: "C",
    completedRuns: 0,
    seenPopups: []
  };
  var GRADE_RANK = { S: 4, A: 3, B: 2, C: 1 };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    let progress = { ...DEFAULT_PROGRESS };
    try {
      const raw = await loadState(STORAGE_KEY, DEFAULT_PROGRESS);
      if (raw && typeof raw === "object") {
        progress = {
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          bestGrade: typeof raw.bestGrade === "string" ? raw.bestGrade : "C",
          completedRuns: Number.isFinite(raw.completedRuns) ? Number(raw.completedRuns) : 0,
          seenPopups: Array.isArray(raw.seenPopups) ? raw.seenPopups : []
        };
      }
    } catch {
      progress = { ...DEFAULT_PROGRESS };
    }
    const audio = new GameAudio();
    void audio.preload();
    const sim = new GridSim();
    const mapScene = new GridMapScene();
    const hudRoot = document.getElementById("hud-overlay");
    let hud;
    mapScene.bindExternal(
      sim,
      (slotId) => hud.onMapSlotClicked(slotId),
      () => hud.selectedBuildSource
    );
    hud = new HudController(
      hudRoot,
      sim,
      audio,
      () => mapScene,
      () => progress
    );
    sim.on("updated", () => {
      hud.render();
    });
    sim.on("sfx", (key) => {
      audio.playSfx(key);
    });
    sim.on("screenChanged", (screen) => {
      if (screen === "gameover" && sim.metrics.endReason === "certified") {
        progress.completedRuns += 1;
        if (sim.metrics.score > progress.bestScore) {
          progress.bestScore = sim.metrics.score;
        }
        if ((GRADE_RANK[sim.metrics.grade] ?? 0) > (GRADE_RANK[progress.bestGrade] ?? 0)) {
          progress.bestGrade = sim.metrics.grade;
        }
        progress.seenPopups = Array.from(sim.seenPopups);
        void saveState(STORAGE_KEY, progress);
      }
      hud.render();
    });
    const container = document.getElementById("phaser-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#86bac8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.metrics.score,
          lives: sim.metrics.endReason === "collapse" ? 0 : 1,
          player: {
            budgetB: sim.metrics.budgetB,
            reliabilityPct: sim.metrics.reliabilityPct,
            deathsPerTWh: sim.metrics.deathsPerTWh,
            simHour: sim.metrics.simHour
          },
          metrics: sim.metrics,
          slots: sim.slots,
          tutorialStep: sim.tutorialStep,
          activePopupId: sim.activePopup?.id ?? null,
          comparatorOpen: sim.comparatorOpen
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt, true);
        }
        mapScene.syncSlots();
        hud.render();
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      startGame() {
        sim.startGame();
      },
      placeSource(slotId, sourceId) {
        return sim.placeSource(slotId, sourceId);
      },
      removeSource(slotId) {
        return sim.removeSource(slotId);
      },
      openComparator(open) {
        sim.setComparatorOpen(open);
      },
      dismissPopup() {
        sim.dismissPopup();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhCWXZ1Ui9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL2dhbWVBdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dyaWRNYXBTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9lbmVyZ3lEYXRhLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbS9ncmlkU2ltLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpby9nYW1lQXVkaW8nO1xuaW1wb3J0IHsgR3JpZE1hcFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR3JpZE1hcFNjZW5lJztcbmltcG9ydCB7IEdyaWRTaW0gfSBmcm9tICcuL3NpbS9ncmlkU2ltJztcbmltcG9ydCB0eXBlIHsgRW5lcmd5U291cmNlSWQsIFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdjbGVhbl9ncmlkX3Byb2dyZXNzX3YxJztcblxuY29uc3QgREVGQVVMVF9QUk9HUkVTUzogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0R3JhZGU6ICdDJyxcbiAgY29tcGxldGVkUnVuczogMCxcbiAgc2VlblBvcHVwczogW10sXG59O1xuXG5jb25zdCBHUkFERV9SQU5LOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0geyBTOiA0LCBBOiAzLCBCOiAyLCBDOiAxIH07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGlmIGZvbnQgbG9hZGluZyBmYWlscyBpbiBoZWFkbGVzcyBtb2RlXG4gICAgfVxuICB9XG5cbiAgbGV0IHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1BST0dSRVNTKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICBwcm9ncmVzcyA9IHtcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3LmJlc3RTY29yZSkgOiAwLFxuICAgICAgICBiZXN0R3JhZGU6IHR5cGVvZiByYXcuYmVzdEdyYWRlID09PSAnc3RyaW5nJyA/IHJhdy5iZXN0R3JhZGUgOiAnQycsXG4gICAgICAgIGNvbXBsZXRlZFJ1bnM6IE51bWJlci5pc0Zpbml0ZShyYXcuY29tcGxldGVkUnVucykgPyBOdW1iZXIocmF3LmNvbXBsZXRlZFJ1bnMpIDogMCxcbiAgICAgICAgc2VlblBvcHVwczogQXJyYXkuaXNBcnJheShyYXcuc2VlblBvcHVwcykgPyByYXcuc2VlblBvcHVwcyA6IFtdLFxuICAgICAgfTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHByb2dyZXNzID0geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEdyaWRTaW0oKTtcbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgR3JpZE1hcFNjZW5lKCk7XG5cbiAgY29uc3QgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBsZXQgaHVkITogSHVkQ29udHJvbGxlcjtcblxuICBtYXBTY2VuZS5iaW5kRXh0ZXJuYWwoXG4gICAgc2ltLFxuICAgIChzbG90SWQpID0+IGh1ZC5vbk1hcFNsb3RDbGlja2VkKHNsb3RJZCksXG4gICAgKCkgPT4gaHVkLnNlbGVjdGVkQnVpbGRTb3VyY2VcbiAgKTtcblxuICBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihcbiAgICBodWRSb290LFxuICAgIHNpbSxcbiAgICBhdWRpbyxcbiAgICAoKSA9PiBtYXBTY2VuZSxcbiAgICAoKSA9PiBwcm9ncmVzc1xuICApO1xuXG4gIHNpbS5vbigndXBkYXRlZCcsICgpID0+IHtcbiAgICBodWQucmVuZGVyKCk7XG4gIH0pO1xuXG4gIHNpbS5vbignc2Z4JywgKGtleSkgPT4ge1xuICAgIGF1ZGlvLnBsYXlTZngoa2V5KTtcbiAgfSk7XG5cbiAgc2ltLm9uKCdzY3JlZW5DaGFuZ2VkJywgKHNjcmVlbikgPT4ge1xuICAgIGlmIChzY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgc2ltLm1ldHJpY3MuZW5kUmVhc29uID09PSAnY2VydGlmaWVkJykge1xuICAgICAgcHJvZ3Jlc3MuY29tcGxldGVkUnVucyArPSAxO1xuICAgICAgaWYgKHNpbS5tZXRyaWNzLnNjb3JlID4gcHJvZ3Jlc3MuYmVzdFNjb3JlKSB7XG4gICAgICAgIHByb2dyZXNzLmJlc3RTY29yZSA9IHNpbS5tZXRyaWNzLnNjb3JlO1xuICAgICAgfVxuICAgICAgaWYgKChHUkFERV9SQU5LW3NpbS5tZXRyaWNzLmdyYWRlXSA/PyAwKSA+IChHUkFERV9SQU5LW3Byb2dyZXNzLmJlc3RHcmFkZV0gPz8gMCkpIHtcbiAgICAgICAgcHJvZ3Jlc3MuYmVzdEdyYWRlID0gc2ltLm1ldHJpY3MuZ3JhZGU7XG4gICAgICB9XG4gICAgICBwcm9ncmVzcy5zZWVuUG9wdXBzID0gQXJyYXkuZnJvbShzaW0uc2VlblBvcHVwcyk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xuICAgIH1cbiAgICBodWQucmVuZGVyKCk7XG4gIH0pO1xuXG4gIC8vIEJvb3QgUGhhc2VyIDQgaW4gZnVsbC12aWV3cG9ydCByZXNwb25zaXZlIG1vZGVcbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlci1jb250YWluZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyM4NmJhYzgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgYXV0b21hdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0ubWV0cmljcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHNpbS5tZXRyaWNzLmVuZFJlYXNvbiA9PT0gJ2NvbGxhcHNlJyA/IDAgOiAxLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBidWRnZXRCOiBzaW0ubWV0cmljcy5idWRnZXRCLFxuICAgICAgICAgIHJlbGlhYmlsaXR5UGN0OiBzaW0ubWV0cmljcy5yZWxpYWJpbGl0eVBjdCxcbiAgICAgICAgICBkZWF0aHNQZXJUV2g6IHNpbS5tZXRyaWNzLmRlYXRoc1BlclRXaCxcbiAgICAgICAgICBzaW1Ib3VyOiBzaW0ubWV0cmljcy5zaW1Ib3VyLFxuICAgICAgICB9LFxuICAgICAgICBtZXRyaWNzOiBzaW0ubWV0cmljcyxcbiAgICAgICAgc2xvdHM6IHNpbS5zbG90cyxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzaW0udHV0b3JpYWxTdGVwLFxuICAgICAgICBhY3RpdmVQb3B1cElkOiBzaW0uYWN0aXZlUG9wdXA/LmlkID8/IG51bGwsXG4gICAgICAgIGNvbXBhcmF0b3JPcGVuOiBzaW0uY29tcGFyYXRvck9wZW4sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQsIHRydWUpO1xuICAgICAgfVxuICAgICAgbWFwU2NlbmUuc3luY1Nsb3RzKCk7XG4gICAgICBodWQucmVuZGVyKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgwKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgxKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHBsYWNlU291cmNlKHNsb3RJZDogc3RyaW5nLCBzb3VyY2VJZDogRW5lcmd5U291cmNlSWQpIHtcbiAgICAgIHJldHVybiBzaW0ucGxhY2VTb3VyY2Uoc2xvdElkLCBzb3VyY2VJZCk7XG4gICAgfSxcbiAgICByZW1vdmVTb3VyY2Uoc2xvdElkOiBzdHJpbmcpIHtcbiAgICAgIHJldHVybiBzaW0ucmVtb3ZlU291cmNlKHNsb3RJZCk7XG4gICAgfSxcbiAgICBvcGVuQ29tcGFyYXRvcihvcGVuOiBib29sZWFuKSB7XG4gICAgICBzaW0uc2V0Q29tcGFyYXRvck9wZW4ob3Blbik7XG4gICAgfSxcbiAgICBkaXNtaXNzUG9wdXAoKSB7XG4gICAgICBzaW0uZGlzbWlzc1BvcHVwKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSAncGxhY2UnIHwgJ3JlbW92ZScgfCAnY2xpY2snIHwgJ2FsZXJ0JyB8ICdiYXR0ZXJ5JyB8ICdwb3B1cCcgfCAnc3VjY2Vzcyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzUsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NsZWFuX2dyaWRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbS5tcDMnLFxuICAgICAgICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9wbGFjZS53YXYnLFxuICAgICAgICByZW1vdmU6ICdhc3NldHMvYXVkaW8vcmVtb3ZlLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0LndhdicsXG4gICAgICAgIGJhdHRlcnk6ICdhc3NldHMvYXVkaW8vYmF0dGVyeS53YXYnLFxuICAgICAgICBwb3B1cDogJ2Fzc2V0cy9hdWRpby9wb3B1cC53YXYnLFxuICAgICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3N1Y2Nlc3Mud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZmFpbHVyZXMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKG5leHQpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ0lUWV9IVUJTLCBFTkVSR1lfU09VUkNFUyB9IGZyb20gJy4uL2RhdGEvZW5lcmd5RGF0YSc7XG5pbXBvcnQgdHlwZSB7IEdyaWRTaW0gfSBmcm9tICcuLi9zaW0vZ3JpZFNpbSc7XG5pbXBvcnQgdHlwZSB7IEVuZXJneVNvdXJjZUlkLCBHcmlkU2xvdFN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2xvdFZpc3VhbCB7XG4gIHNsb3RJZDogc3RyaW5nO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYm9udXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY2hhcmdlQmFyOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgQ2l0eVZpc3VhbCB7XG4gIGlkOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd2FyblRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgTGluZVB1bHNlIHtcbiAgc2xvdElkOiBzdHJpbmc7XG4gIGNpdHlJZHg6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR3JpZE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBHcmlkU2ltO1xuICBwcml2YXRlIG9uU2xvdENsaWNrZWQhOiAoc2xvdElkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHByaXZhdGUgZ2V0U2VsZWN0ZWRCdWlsZFNvdXJjZSE6ICgpID0+IEVuZXJneVNvdXJjZUlkIHwgbnVsbDtcblxuICBwcml2YXRlIG1hcEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG5pZ2h0T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGluZXNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwdWxzZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc2xvdFZpc3VhbHM6IE1hcDxzdHJpbmcsIFNsb3RWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGNpdHlWaXN1YWxzOiBDaXR5VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZXM6IExpbmVQdWxzZVtdID0gW107XG5cbiAgcHJpdmF0ZSBob3ZlcmVkU2xvdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gTWFwIHRyYW5zZm9ybSBib3VuZHMgaW4gc2NyZWVuIHBpeGVsc1xuICBwcml2YXRlIG1hcFggPSAwO1xuICBwcml2YXRlIG1hcFkgPSAwO1xuICBwcml2YXRlIG1hcFcgPSAxMjgwO1xuICBwcml2YXRlIG1hcEggPSA2NDA7XG4gIHByaXZhdGUgc3ByaXRlU2NhbGUgPSAwLjM0O1xuICBwcml2YXRlIHB1bHNlUGhhc2UgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR3JpZE1hcFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kRXh0ZXJuYWwoXG4gICAgc2ltOiBHcmlkU2ltLFxuICAgIG9uU2xvdENsaWNrZWQ6IChzbG90SWQ6IHN0cmluZykgPT4gdm9pZCxcbiAgICBnZXRTZWxlY3RlZEJ1aWxkU291cmNlOiAoKSA9PiBFbmVyZ3lTb3VyY2VJZCB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5vblNsb3RDbGlja2VkID0gb25TbG90Q2xpY2tlZDtcbiAgICB0aGlzLmdldFNlbGVjdGVkQnVpbGRTb3VyY2UgPSBnZXRTZWxlY3RlZEJ1aWxkU291cmNlO1xuICB9XG5cbiAgcHVibGljIHNldFNlbGVjdGVkU2xvdChzbG90SWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU2xvdElkID0gc2xvdElkO1xuICAgIHRoaXMuc3luY1Nsb3RzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RHJhZ0hvdmVyU2NyZWVuUG9zKGNsaWVudFg6IG51bWJlciB8IG51bGwsIGNsaWVudFk6IG51bWJlciB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBpZiAoY2xpZW50WCA9PT0gbnVsbCB8fCBjbGllbnRZID09PSBudWxsKSB7XG4gICAgICBpZiAodGhpcy5ob3ZlcmVkU2xvdElkICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFNsb3RJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc3luY1Nsb3RzKCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLmdhbWUuY2FudmFzO1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgIGxldCBjbG9zZXN0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBjbG9zZXN0RGlzdCA9IE1hdGgubWF4KDU0LCB0aGlzLm1hcFcgKiAwLjA2OCk7XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zaW0uc2xvdHMpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5tYXBYICsgc2xvdC5ueCAqIHRoaXMubWFwVztcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5tYXBZICsgc2xvdC5ueSAqIHRoaXMubWFwSDtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBzeCwgeSAtIHN5KTtcbiAgICAgIGlmIChkIDwgY2xvc2VzdERpc3QpIHtcbiAgICAgICAgY2xvc2VzdERpc3QgPSBkO1xuICAgICAgICBjbG9zZXN0SWQgPSBzbG90LmlkO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbG9zZXN0SWQgIT09IHRoaXMuaG92ZXJlZFNsb3RJZCkge1xuICAgICAgdGhpcy5ob3ZlcmVkU2xvdElkID0gY2xvc2VzdElkO1xuICAgICAgdGhpcy5zeW5jU2xvdHMoKTtcbiAgICB9XG4gICAgcmV0dXJuIGNsb3Nlc3RJZDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmF0aW9uYWxfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uYXRpb25hbF9tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXR5JywgJ2Fzc2V0cy9zcHJpdGVzL2NpdHkucG5nJyk7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhFTkVSR1lfU09VUkNFUykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShkZWYuc3ByaXRlS2V5LCBkZWYuc3ByaXRlUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNsb3RWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5jaXR5VmlzdWFscyA9IFtdO1xuICAgIHRoaXMucHVsc2VzID0gW107XG4gICAgdGhpcy5ob3ZlcmVkU2xvdElkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkU2xvdElkID0gbnVsbDtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzg2YmFjOCcpO1xuXG4gICAgdGhpcy5tYXBJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICduYXRpb25hbF9tYXAnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBUcmFuc21pc3Npb24gbGluZXMgJiBhbmltYXRlZCBwb3dlciBmbG93IHB1bHNlc1xuICAgIHRoaXMubGluZXNHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5wdWxzZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIENyZWF0ZSBDaXR5IEh1YnNcbiAgICBmb3IgKGNvbnN0IGNpdHkgb2YgQ0lUWV9IVUJTKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2l0eScpLnNldE9yaWdpbigwLjUsIDAuNTYpO1xuICAgICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAzMiwgY2l0eS5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3Qgd2FyblRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMzQsICdcdTI2QTEgQkxBQ0tPVVQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2UxMWQ0OCcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCBsYWJlbEJnLCBsYWJlbFRleHQsIHdhcm5UZXh0XSk7XG4gICAgICB0aGlzLmNpdHlWaXN1YWxzLnB1c2goeyBpZDogY2l0eS5pZCwgY29udGFpbmVyLCBzcHJpdGUsIGxhYmVsQmcsIGxhYmVsVGV4dCwgd2FyblRleHQgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIEdyaWQgU2xvdHNcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zaW0uc2xvdHMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ251Y2xlYXInKS5zZXRPcmlnaW4oMC41LCAwLjU4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGNoYXJnZUJhciA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDMwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGNvbnN0IGJvbnVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0yNCwgc2xvdC5ib251c0xhYmVsID8/ICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzBmMTcyYScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNDgsIDI1MCwgMjUyLCAwLjkpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCA3NCwgNzQpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmhvdmVyZWRTbG90SWQgPSBzbG90LmlkO1xuICAgICAgICB0aGlzLnN5bmNTbG90cygpO1xuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkU2xvdElkID09PSBzbG90LmlkKSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkU2xvdElkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnN5bmNTbG90cygpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm9uU2xvdENsaWNrZWQoc2xvdC5pZCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZywgc3ByaXRlLCBjaGFyZ2VCYXIsIGJhZGdlQmcsIGJhZGdlVGV4dCwgYm9udXNUZXh0LCBoaXRab25lXSk7XG4gICAgICB0aGlzLnNsb3RWaXN1YWxzLnNldChzbG90LmlkLCB7XG4gICAgICAgIHNsb3RJZDogc2xvdC5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICByaW5nLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJhZGdlQmcsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgYm9udXNUZXh0LFxuICAgICAgICBjaGFyZ2VCYXIsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9KTtcblxuICAgICAgLy8gU2VlZCAyIGZsb3dpbmcgZW5lcmd5IHB1bHNlcyBwZXIgc2xvdCB0b3dhcmQgbmVhcmVzdCBjaXR5XG4gICAgICBjb25zdCBuZWFyZXN0Q2l0eUlkeCA9IHRoaXMuZmluZE5lYXJlc3RDaXR5SW5kZXgoc2xvdC5ueCwgc2xvdC5ueSk7XG4gICAgICB0aGlzLnB1bHNlcy5wdXNoKFxuICAgICAgICB7IHNsb3RJZDogc2xvdC5pZCwgY2l0eUlkeDogbmVhcmVzdENpdHlJZHgsIHQ6IE1hdGgucmFuZG9tKCksIHNwZWVkOiAwLjQ1IH0sXG4gICAgICAgIHsgc2xvdElkOiBzbG90LmlkLCBjaXR5SWR4OiBuZWFyZXN0Q2l0eUlkeCwgdDogKE1hdGgucmFuZG9tKCkgKyAwLjUpICUgMSwgc3BlZWQ6IDAuNDUgfVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZGF5L25pZ2h0IHRpbnQgb3ZlcmxheSBhYm92ZSBtYXAgJiBidWlsZGluZ3NcbiAgICB0aGlzLm5pZ2h0T3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAweDBmMTcyYSwgMClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGF5b3V0TWFwKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNTbG90cygpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0TWFwKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5zeW5jU2xvdHMoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIGNvbnN0IG9uU2ltVXBkYXRlZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3luY1Nsb3RzKCk7XG4gICAgfTtcbiAgICB0aGlzLnNpbS5vbigndXBkYXRlZCcsIG9uU2ltVXBkYXRlZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ3VwZGF0ZWQnLCBvblNpbVVwZGF0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdENpdHlJbmRleChueDogbnVtYmVyLCBueTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBsZXQgYmVzdElkeCA9IDA7XG4gICAgbGV0IGJlc3REID0gSW5maW5pdHk7XG4gICAgQ0lUWV9IVUJTLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGMubnggLSBueCwgYy5ueSAtIG55KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICByZXR1cm4gYmVzdElkeDtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TWFwKHZ3OiBudW1iZXIsIHZoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBSZXNlcnZlIGJyZWF0aGluZyByb29tIGZvciB0b3AgSFVEIGFuZCBib3R0b20gZG9ja1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB2aCA+IHZ3O1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSB2aCA8PSA0NjA7XG4gICAgY29uc3QgdG9wUGFkID0gaXNQb3J0cmFpdCA/IDIwNSA6IGlzU2hvcnRMYW5kc2NhcGUgPyA4NiA6IDEwODtcbiAgICBjb25zdCBib3R0b21QYWQgPSBpc1BvcnRyYWl0ID8gMTMyIDogaXNTaG9ydExhbmRzY2FwZSA/IDg4IDogMTEyO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMwMCwgdncpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIwMCwgdmggLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuXG4gICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgY29uc3QgdGV4SCA9IDEwMjQ7XG4gICAgY29uc3QgYXNwZWN0ID0gdGV4VyAvIHRleEg7XG5cbiAgICAvLyBGaXQgbWFwIGNsZWFubHkgaW5zaWRlIGF2YWlsYWJsZSB2aWV3cG9ydCB3aXRoIGdlbmVyb3VzIGZyYW1pbmdcbiAgICBsZXQgdGFyZ2V0VyA9IGF2YWlsVyAqIChpc1BvcnRyYWl0ID8gMS4xNiA6IDAuOTYpO1xuICAgIGxldCB0YXJnZXRIID0gdGFyZ2V0VyAvIGFzcGVjdDtcblxuICAgIGlmICh0YXJnZXRIID4gYXZhaWxIICogMS4wNikge1xuICAgICAgdGFyZ2V0SCA9IGF2YWlsSCAqIDEuMDY7XG4gICAgICB0YXJnZXRXID0gdGFyZ2V0SCAqIGFzcGVjdDtcbiAgICB9XG5cbiAgICB0aGlzLm1hcFcgPSB0YXJnZXRXO1xuICAgIHRoaXMubWFwSCA9IHRhcmdldEg7XG4gICAgdGhpcy5tYXBYID0gKHZ3IC0gdGFyZ2V0VykgKiAwLjU7XG4gICAgdGhpcy5tYXBZID0gdG9wUGFkICsgKGF2YWlsSCAtIHRhcmdldEgpICogMC41O1xuXG4gICAgdGhpcy5tYXBJbWFnZS5zZXRQb3NpdGlvbih0aGlzLm1hcFgsIHRoaXMubWFwWSkuc2V0RGlzcGxheVNpemUodGhpcy5tYXBXLCB0aGlzLm1hcEgpO1xuICAgIHRoaXMubmlnaHRPdmVybGF5LnNldFNpemUodncsIHZoKTtcblxuICAgIHRoaXMuc3ByaXRlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm1hcFcgLyAzMjAwLCAwLjE2LCAwLjM4KTtcbiAgICBjb25zdCBsYWJlbEZvbnRTaXplID0gdGhpcy5tYXBXIDwgNjAwID8gJzlweCcgOiAnMTFweCc7XG5cbiAgICAvLyBQb3NpdGlvbiBjaXRpZXNcbiAgICBDSVRZX0hVQlMuZm9yRWFjaCgoY2l0eSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNpdHlWaXN1YWxzW2lkeF07XG4gICAgICBpZiAoIXZpcykgcmV0dXJuO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLm1hcFggKyBjaXR5Lm54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLm1hcFkgKyBjaXR5Lm55ICogdGhpcy5tYXBIO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZSh0aGlzLnNwcml0ZVNjYWxlICogMS4xMik7XG4gICAgICB2aXMubGFiZWxUZXh0LnNldEZvbnRTaXplKHRoaXMubWFwVyA8IDYwMCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG5cbiAgICAgIGNvbnN0IGxhYmVsWSA9IE1hdGgucm91bmQodGhpcy5zcHJpdGVTY2FsZSAqIDExMCk7XG4gICAgICB2aXMubGFiZWxUZXh0LnNldFBvc2l0aW9uKDAsIGxhYmVsWSk7XG4gICAgICB2aXMud2FyblRleHQuc2V0UG9zaXRpb24oMCwgLWxhYmVsWSk7XG5cbiAgICAgIHZpcy5sYWJlbEJnLmNsZWFyKCk7XG4gICAgICBjb25zdCB0dyA9IHZpcy5sYWJlbFRleHQud2lkdGggKyAxMDtcbiAgICAgIHZpcy5sYWJlbEJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC44NSk7XG4gICAgICB2aXMubGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLXR3IC8gMiwgbGFiZWxZIC0gOCwgdHcsIDE2LCA1KTtcbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIGdyaWQgc2xvdHNcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zaW0uc2xvdHMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc2xvdFZpc3VhbHMuZ2V0KHNsb3QuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLm1hcFggKyBzbG90Lm54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLm1hcFkgKyBzbG90Lm55ICogdGhpcy5tYXBIO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZSh0aGlzLnNwcml0ZVNjYWxlKTtcbiAgICAgIHZpcy5iYWRnZVRleHQuc2V0Rm9udFNpemUobGFiZWxGb250U2l6ZSk7XG4gICAgICB2aXMuYm9udXNUZXh0LnNldEZvbnRTaXplKHRoaXMubWFwVyA8IDYwMCA/ICc4cHgnIDogJzEwcHgnKTtcblxuICAgICAgY29uc3QgYmFkZ2VZID0gTWF0aC5yb3VuZCh0aGlzLnNwcml0ZVNjYWxlICogMTA1KTtcbiAgICAgIHZpcy5iYWRnZVRleHQuc2V0UG9zaXRpb24oMCwgYmFkZ2VZKTtcbiAgICAgIHZpcy5ib251c1RleHQuc2V0UG9zaXRpb24oMCwgLU1hdGgucm91bmQodGhpcy5zcHJpdGVTY2FsZSAqIDkyKSk7XG4gICAgICBjb25zdCBoaXRTaXplID0gTWF0aC5tYXgoNTQsIE1hdGgucm91bmQodGhpcy5zcHJpdGVTY2FsZSAqIDIzMCkpO1xuICAgICAgdmlzLmhpdFpvbmUuc2V0U2l6ZShoaXRTaXplLCBoaXRTaXplKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdUcmFuc21pc3Npb25MaW5lcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhbnNtaXNzaW9uTGluZXMoKTogdm9pZCB7XG4gICAgdGhpcy5saW5lc0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2ltLnNsb3RzKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMubWFwWCArIHNsb3QubnggKiB0aGlzLm1hcFc7XG4gICAgICBjb25zdCBzeSA9IHRoaXMubWFwWSArIHNsb3QubnkgKiB0aGlzLm1hcEg7XG4gICAgICBjb25zdCBjaXR5ID0gQ0lUWV9IVUJTW3RoaXMuZmluZE5lYXJlc3RDaXR5SW5kZXgoc2xvdC5ueCwgc2xvdC5ueSldO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLm1hcFggKyBjaXR5Lm54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLm1hcFkgKyBjaXR5Lm55ICogdGhpcy5tYXBIO1xuXG4gICAgICBjb25zdCBhY3RpdmUgPSBzbG90Lmluc3RhbGxlZCAhPT0gbnVsbDtcbiAgICAgIGNvbnN0IGNvbG9yID0gYWN0aXZlXG4gICAgICAgID8gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihFTkVSR1lfU09VUkNFU1tzbG90Lmluc3RhbGxlZCFdLmNvbG9yKS5jb2xvclxuICAgICAgICA6IDB4MzM0MTU1O1xuXG4gICAgICB0aGlzLmxpbmVzR3JhcGhpY3MubGluZVN0eWxlKGFjdGl2ZSA/IDMgOiAyLCBjb2xvciwgYWN0aXZlID8gMC41NSA6IDAuMjUpO1xuICAgICAgdGhpcy5saW5lc0dyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5saW5lc0dyYXBoaWNzLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgdGhpcy5saW5lc0dyYXBoaWNzLmxpbmVUbyhjeCwgY3kpO1xuICAgICAgdGhpcy5saW5lc0dyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1Nsb3RzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0gfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMuZHJhd1RyYW5zbWlzc2lvbkxpbmVzKCk7XG5cbiAgICBjb25zdCBidWlsZFNlbGVjdGVkID0gdGhpcy5nZXRTZWxlY3RlZEJ1aWxkU291cmNlKCk7XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zaW0uc2xvdHMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc2xvdFZpc3VhbHMuZ2V0KHNsb3QuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRTbG90SWQgPT09IHNsb3QuaWQ7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFNsb3RJZCA9PT0gc2xvdC5pZDtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCgyMiwgTWF0aC5yb3VuZCh0aGlzLnNwcml0ZVNjYWxlICogOTgpKTtcblxuICAgICAgdmlzLnJpbmcuY2xlYXIoKTtcbiAgICAgIHZpcy5jaGFyZ2VCYXIuY2xlYXIoKTtcbiAgICAgIHZpcy5iYWRnZUJnLmNsZWFyKCk7XG5cbiAgICAgIGlmIChzbG90Lmluc3RhbGxlZCkge1xuICAgICAgICBjb25zdCBkZWYgPSBFTkVSR1lfU09VUkNFU1tzbG90Lmluc3RhbGxlZF07XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZShkZWYuc3ByaXRlS2V5KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB2aXMuYm9udXNUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGlzU2VsZWN0ZWQgPyAweDM4YmRmOCA6IGlzSG92ZXJlZCA/IDB4ZmVmMDhhIDogUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihkZWYuY29sb3IpLmNvbG9yO1xuICAgICAgICB2aXMucmluZy5saW5lU3R5bGUoaXNTZWxlY3RlZCB8fCBpc0hvdmVyZWQgPyAzLjUgOiAyLCByaW5nQ29sb3IsIGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkID8gMC45NSA6IDAuNjUpO1xuICAgICAgICB2aXMucmluZy5zdHJva2VFbGxpcHNlKDAsIDYsIHIgKiAyLjE1LCByICogMS4yMik7XG5cbiAgICAgICAgbGV0IGxhYmVsID0gYCR7c2xvdC5jdXJyZW50T3V0cHV0R1cudG9GaXhlZCgxKX0gR1dgO1xuICAgICAgICBpZiAoc2xvdC5pbnN0YWxsZWQgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgICAgIGNvbnN0IGNhcCA9IChkZWYuc3RvcmFnZUdXaCA/PyA0MikgKiAoc2xvdC51cGdyYWRlZCA/IDEuNSA6IDEuMCk7XG4gICAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCgoc2xvdC5zdG9yZWRHV2ggLyBjYXApICogMTAwKTtcbiAgICAgICAgICBsYWJlbCA9IGBcdTI2QTEgJHtwY3R9JWA7XG4gICAgICAgICAgLy8gRHJhdyBiYXR0ZXJ5IGNoYXJnZSBiYXIgYWJvdmUgc3ByaXRlXG4gICAgICAgICAgY29uc3QgYncgPSA0NDtcbiAgICAgICAgICBjb25zdCBieSA9IC1NYXRoLnJvdW5kKHRoaXMuc3ByaXRlU2NhbGUgKiAxMDUpO1xuICAgICAgICAgIHZpcy5jaGFyZ2VCYXIuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjg1KTtcbiAgICAgICAgICB2aXMuY2hhcmdlQmFyLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCBieSwgYncsIDcsIDMpO1xuICAgICAgICAgIHZpcy5jaGFyZ2VCYXIuZmlsbFN0eWxlKDB4MTBiOTgxLCAxKTtcbiAgICAgICAgICB2aXMuY2hhcmdlQmFyLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyICsgMSwgYnkgKyAxLCBNYXRoLm1heCgyLCAoYncgLSAyKSAqIChwY3QgLyAxMDApKSwgNSwgMik7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xvdC51cGdyYWRlZCkge1xuICAgICAgICAgIGxhYmVsID0gYFx1MjYwNSAke2xhYmVsfWA7XG4gICAgICAgIH1cblxuICAgICAgICB2aXMuYmFkZ2VUZXh0LnNldFRleHQobGFiZWwpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGNvbnN0IHR3ID0gdmlzLmJhZGdlVGV4dC53aWR0aCArIDEyO1xuICAgICAgICBjb25zdCBieSA9IHZpcy5iYWRnZVRleHQueTtcbiAgICAgICAgdmlzLmJhZGdlQmcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjg4KTtcbiAgICAgICAgdmlzLmJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC10dyAvIDIsIGJ5IC0gOSwgdHcsIDE4LCA2KTtcbiAgICAgICAgdmlzLmJhZGdlQmcubGluZVN0eWxlKDEuMiwgUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihkZWYuY29sb3IpLmNvbG9yLCAwLjkpO1xuICAgICAgICB2aXMuYmFkZ2VCZy5zdHJva2VSb3VuZGVkUmVjdCgtdHcgLyAyLCBieSAtIDksIHR3LCAxOCwgNik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2aXMuYmFkZ2VUZXh0LnNldFRleHQoJysgU2xvdCcpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgICAgY29uc3QgaGlnaGxpZ2h0ID0gaXNIb3ZlcmVkIHx8IGJ1aWxkU2VsZWN0ZWQgIT09IG51bGw7XG4gICAgICAgIHZpcy5yaW5nLmZpbGxTdHlsZShoaWdobGlnaHQgPyAweDM4YmRmOCA6IDB4MGYxNzJhLCBoaWdobGlnaHQgPyAwLjMyIDogMC4yMik7XG4gICAgICAgIHZpcy5yaW5nLmZpbGxFbGxpcHNlKDAsIDQsIHIgKiAxLjg1LCByICogMS4xKTtcbiAgICAgICAgdmlzLnJpbmcubGluZVN0eWxlKGhpZ2hsaWdodCA/IDMgOiAyLCBoaWdobGlnaHQgPyAweDM4YmRmOCA6IDB4ZjhmYWZjLCBoaWdobGlnaHQgPyAwLjk1IDogMC43NSk7XG4gICAgICAgIHZpcy5yaW5nLnN0cm9rZUVsbGlwc2UoMCwgNCwgciAqIDEuODUsIHIgKiAxLjEpO1xuXG4gICAgICAgIHZpcy5ib251c1RleHQuc2V0VmlzaWJsZShCb29sZWFuKHNsb3QuYm9udXNMYWJlbCkpO1xuXG4gICAgICAgIGNvbnN0IHR3ID0gdmlzLmJhZGdlVGV4dC53aWR0aCArIDEwO1xuICAgICAgICBjb25zdCBieSA9IHZpcy5iYWRnZVRleHQueTtcbiAgICAgICAgdmlzLmJhZGdlQmcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjc1KTtcbiAgICAgICAgdmlzLmJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC10dyAvIDIsIGJ5IC0gOCwgdHcsIDE2LCA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY2l0eSBibGFja291dCB3YXJuaW5nc1xuICAgIGNvbnN0IGlzQmxhY2tvdXQgPSB0aGlzLnNpbS5tZXRyaWNzLmlzQmxhY2tvdXQ7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2l0eVZpc3VhbHMpIHtcbiAgICAgIGMud2FyblRleHQuc2V0VmlzaWJsZShpc0JsYWNrb3V0KTtcbiAgICAgIGlmIChpc0JsYWNrb3V0KSB7XG4gICAgICAgIGMuc3ByaXRlLnNldFRpbnQoMHg5NGEzYjgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5wdWxzZVBoYXNlICs9IGR0O1xuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uIG9uIGxpdmUgcGxheVxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gRGF5L05pZ2h0IGFtYmllbnQgbGlnaHRpbmcgdGludFxuICAgIGNvbnN0IGNsb2NrID0gdGhpcy5zaW0ubWV0cmljcy5jbG9ja0hvdXI7XG4gICAgbGV0IG5pZ2h0QWxwaGEgPSAwO1xuICAgIGxldCB0aW50Q29sb3IgPSAweDBmMTcyYTtcbiAgICBpZiAoY2xvY2sgPj0gMTkuNSB8fCBjbG9jayA8IDUuNSkge1xuICAgICAgbmlnaHRBbHBoYSA9IDAuMjg7XG4gICAgICB0aW50Q29sb3IgPSAweDBiMTUzMDtcbiAgICB9IGVsc2UgaWYgKGNsb2NrID49IDE3LjUgJiYgY2xvY2sgPCAxOS41KSB7XG4gICAgICAvLyBTdW5zZXQgd2FybSBhbWJlci1pbmRpZ28gdHJhbnNpdGlvblxuICAgICAgY29uc3QgdCA9IChjbG9jayAtIDE3LjUpIC8gMi4wO1xuICAgICAgbmlnaHRBbHBoYSA9IHQgKiAwLjI2O1xuICAgICAgdGludENvbG9yID0gdCA8IDAuNSA/IDB4OWEzNDEyIDogMHgxZTFiNGI7XG4gICAgfSBlbHNlIGlmIChjbG9jayA+PSA1LjUgJiYgY2xvY2sgPCA3LjUpIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gKGNsb2NrIC0gNS41KSAvIDIuMDtcbiAgICAgIG5pZ2h0QWxwaGEgPSB0ICogMC4yNDtcbiAgICAgIHRpbnRDb2xvciA9IDB4MWUyOTNiO1xuICAgIH1cbiAgICB0aGlzLm5pZ2h0T3ZlcmxheS5zZXRGaWxsU3R5bGUodGludENvbG9yLCBuaWdodEFscGhhKTtcblxuICAgIC8vIEFuaW1hdGUgZW5lcmd5IHB1bHNlcyBhbG9uZyB0cmFuc21pc3Npb24gbGluZXNcbiAgICB0aGlzLnB1bHNlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBzbG90QnlJZCA9IG5ldyBNYXA8c3RyaW5nLCBHcmlkU2xvdFN0YXRlPigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNpbS5zbG90cykgc2xvdEJ5SWQuc2V0KHMuaWQsIHMpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHVsc2VzKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2xvdEJ5SWQuZ2V0KHAuc2xvdElkKTtcbiAgICAgIGlmICghc2xvdCB8fCAhc2xvdC5pbnN0YWxsZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBvdXRwdXQgPSBzbG90LmN1cnJlbnRPdXRwdXRHVztcbiAgICAgIGlmIChNYXRoLmFicyhvdXRwdXQpIDwgMC4xKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZGlyID0gb3V0cHV0ID49IDAgPyAxIDogLTE7XG4gICAgICBjb25zdCBzcGQgPSAwLjM1ICsgTWF0aC5taW4oMS4wLCBNYXRoLmFicyhvdXRwdXQpIC8gMTYpICogMC40NTtcbiAgICAgIHAudCA9IChwLnQgKyBkaXIgKiBzcGQgKiBkdCArIDEpICUgMTtcblxuICAgICAgY29uc3Qgc3ggPSB0aGlzLm1hcFggKyBzbG90Lm54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLm1hcFkgKyBzbG90Lm55ICogdGhpcy5tYXBIO1xuICAgICAgY29uc3QgY2l0eSA9IENJVFlfSFVCU1twLmNpdHlJZHhdO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLm1hcFggKyBjaXR5Lm54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLm1hcFkgKyBjaXR5Lm55ICogdGhpcy5tYXBIO1xuXG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihzeCwgY3gsIHAudCk7XG4gICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihzeSwgY3ksIHAudCk7XG5cbiAgICAgIGNvbnN0IGhleCA9IEVORVJHWV9TT1VSQ0VTW3Nsb3QuaW5zdGFsbGVkXS5jb2xvcjtcbiAgICAgIGNvbnN0IGNvbCA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IoaGV4KS5jb2xvcjtcblxuICAgICAgdGhpcy5wdWxzZUdyYXBoaWNzLmZpbGxTdHlsZShjb2wsIDAuOTUpO1xuICAgICAgdGhpcy5wdWxzZUdyYXBoaWNzLmZpbGxDaXJjbGUocHgsIHB5LCA0LjUpO1xuICAgICAgdGhpcy5wdWxzZUdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZmZmZiwgMC44NSk7XG4gICAgICB0aGlzLnB1bHNlR3JhcGhpY3MuZmlsbENpcmNsZShweCwgcHksIDIpO1xuICAgIH1cblxuICAgIC8vIEZsaWNrZXIgYmxhY2tvdXQgd2FybmluZyBiYWRnZVxuICAgIGlmICh0aGlzLnNpbS5tZXRyaWNzLmlzQmxhY2tvdXQpIHtcbiAgICAgIGNvbnN0IHNob3cgPSBNYXRoLnNpbih0aGlzLnB1bHNlUGhhc2UgKiAxMCkgPiAtMC4yO1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2l0eVZpc3VhbHMpIHtcbiAgICAgICAgYy53YXJuVGV4dC5zZXRBbHBoYShzaG93ID8gMSA6IDAuMzUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2l0eUh1YkRlZiwgQ29uY2VwdFBvcHVwLCBFbmVyZ3lTb3VyY2VEZWYsIEVuZXJneVNvdXJjZUlkLCBHcmlkU2xvdERlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQVJUSU5HX0JVREdFVF9CID0gMjY7XG5cbmV4cG9ydCBjb25zdCBFTkVSR1lfU09VUkNFUzogUmVjb3JkPEVuZXJneVNvdXJjZUlkLCBFbmVyZ3lTb3VyY2VEZWY+ID0ge1xuICBjb2FsOiB7XG4gICAgaWQ6ICdjb2FsJyxcbiAgICBuYW1lOiAnQ29hbCBQbGFudCcsXG4gICAgc2hvcnROYW1lOiAnQ29hbCcsXG4gICAgc3ByaXRlS2V5OiAnY29hbCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NvYWwucG5nJyxcbiAgICBjb2xvcjogJyNlZjQ0NDQnLFxuICAgIGNvc3RCOiAyLFxuICAgIGJhc2VPdXRwdXRHVzogMTIsXG4gICAgaXNCYXNlbG9hZDogdHJ1ZSxcbiAgICBkZWF0aHNQZXJUV2g6IDI0LjYsXG4gICAgY28yUGVyS1doOiA4MjAsXG4gICAgbGFuZEttMlBlclRXaDogMTUsXG4gICAgd2FzdGVTY29yZTogOTUsXG4gICAgd2FzdGVMYWJlbDogJ0hlYXZ5IHRveGljIHNtb2tlICYgYXNoIHBvbmRzJyxcbiAgICBzaG9ydERlc2M6ICdTdGVhZHkgcG93ZXIsIGJ1dCBzZXZlcmUgYWlyIHBvbGx1dGlvbiAmIGhlYWx0aCBoYXJtLicsXG4gICAga2lkVG9vbHRpcDogJ0J1cm5zIG1pbmVkIGNvYWwgZm9yIHN0ZWFkeSAyNC83IHBvd2VyLCBidXQgcmVsZWFzZXMgdGlueSBzbW9rZSBwYXJ0aWNsZXMgKFBNMi41KSB0aGF0IGNhdXNlIHRob3VzYW5kcyBvZiBsdW5nIGFuZCBoZWFydCBpbGxuZXNzZXMuJyxcbiAgfSxcbiAgZ2FzOiB7XG4gICAgaWQ6ICdnYXMnLFxuICAgIG5hbWU6ICdOYXR1cmFsIEdhcycsXG4gICAgc2hvcnROYW1lOiAnR2FzJyxcbiAgICBzcHJpdGVLZXk6ICdnYXMnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9nYXMucG5nJyxcbiAgICBjb2xvcjogJyNmOTczMTYnLFxuICAgIGNvc3RCOiAzLFxuICAgIGJhc2VPdXRwdXRHVzogMTAsXG4gICAgaXNCYXNlbG9hZDogdHJ1ZSxcbiAgICBkZWF0aHNQZXJUV2g6IDIuOCxcbiAgICBjbzJQZXJLV2g6IDQ5MCxcbiAgICBsYW5kS20yUGVyVFdoOiA0LFxuICAgIHdhc3RlU2NvcmU6IDU4LFxuICAgIHdhc3RlTGFiZWw6ICdIaWdoIENPXHUyMDgyICYgbWV0aGFuZSBlbWlzc2lvbnMnLFxuICAgIHNob3J0RGVzYzogJ0ZsZXhpYmxlIGJhc2Vsb2FkIHdpdGggbGVzcyBzbW9rZSB0aGFuIGNvYWwsIHN0aWxsIGZvc3NpbCBDT1x1MjA4Mi4nLFxuICAgIGtpZFRvb2x0aXA6ICdDbGVhbmVyIHRoYW4gY29hbCBhbmQgcXVpY2sgdG8gcmFtcCB1cCwgeWV0IHN0aWxsIGVtaXRzIG1ham9yIGdyZWVuaG91c2UgZ2FzZXMgYW5kIGFpciBwb2xsdXRpb24gKH45MFx1MDBENyBtb3JlIGRlYXRocy9UV2ggdGhhbiBudWNsZWFyKS4nLFxuICB9LFxuICBudWNsZWFyOiB7XG4gICAgaWQ6ICdudWNsZWFyJyxcbiAgICBuYW1lOiAnTnVjbGVhciBGaXNzaW9uJyxcbiAgICBzaG9ydE5hbWU6ICdOdWNsZWFyJyxcbiAgICBzcHJpdGVLZXk6ICdudWNsZWFyJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbnVjbGVhci5wbmcnLFxuICAgIGNvbG9yOiAnIzE0YjhhNicsXG4gICAgY29zdEI6IDYsXG4gICAgYmFzZU91dHB1dEdXOiAxNixcbiAgICBpc0Jhc2Vsb2FkOiB0cnVlLFxuICAgIGRlYXRoc1BlclRXaDogMC4wMyxcbiAgICBjbzJQZXJLV2g6IDEyLFxuICAgIGxhbmRLbTJQZXJUV2g6IDAuMyxcbiAgICB3YXN0ZVNjb3JlOiA5LFxuICAgIHdhc3RlTGFiZWw6ICdUaW55IHNvbGlkIGZ1ZWwgc2VhbGVkIGluIHN0ZWVsIGNhc2tzJyxcbiAgICBzaG9ydERlc2M6ICdNYXNzaXZlIDI0LzcgY2xlYW4gYmFzZWxvYWQgb24gYSB0aW55IGZvb3RwcmludC4nLFxuICAgIGtpZFRvb2x0aXA6ICdTcGxpdHMgdXJhbml1bSBhdG9tcyB0byBib2lsIHdhdGVyIGludG8gc3RlYW1cdTIwMTR6ZXJvIHNtb2tlLCB1bHRyYS1jb21wYWN0IGxhbmQgdXNlLCBhbmQgb25lIG9mIHRoZSBzYWZlc3QgZW5lcmd5IHNvdXJjZXMgb24gRWFydGghJyxcbiAgfSxcbiAgaHlkcm86IHtcbiAgICBpZDogJ2h5ZHJvJyxcbiAgICBuYW1lOiAnSHlkcm9lbGVjdHJpYycsXG4gICAgc2hvcnROYW1lOiAnSHlkcm8nLFxuICAgIHNwcml0ZUtleTogJ2h5ZHJvJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaHlkcm8ucG5nJyxcbiAgICBjb2xvcjogJyMwZWE1ZTknLFxuICAgIGNvc3RCOiA1LFxuICAgIGJhc2VPdXRwdXRHVzogMTAsXG4gICAgaXNCYXNlbG9hZDogdHJ1ZSxcbiAgICBkZWF0aHNQZXJUV2g6IDEuMyxcbiAgICBjbzJQZXJLV2g6IDI0LFxuICAgIGxhbmRLbTJQZXJUV2g6IDMzLFxuICAgIHdhc3RlU2NvcmU6IDEwLFxuICAgIHdhc3RlTGFiZWw6ICdDbGVhbiB3YXRlciBmbG93OyBsYXJnZSByZXNlcnZvaXIgbGFuZCcsXG4gICAgc2hvcnREZXNjOiAnUmVsaWFibGUgcml2ZXIgYmFzZWxvYWQgd2l0aCB2ZXJ5IGxvdyBlbWlzc2lvbnMuJyxcbiAgICBraWRUb29sdGlwOiAnVXNlcyBmbG93aW5nIHJpdmVyIHdhdGVyIHRvIHNwaW4gdHVyYmluZXMgMjQvNy4gVmVyeSBsb3cgQ09cdTIwODIsIHRob3VnaCByZXNlcnZvaXJzIGZsb29kIGxhcmdlIHZhbGxleXMuJyxcbiAgfSxcbiAgd2luZDoge1xuICAgIGlkOiAnd2luZCcsXG4gICAgbmFtZTogJ1dpbmQgRmFybScsXG4gICAgc2hvcnROYW1lOiAnV2luZCcsXG4gICAgc3ByaXRlS2V5OiAnd2luZCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dpbmQucG5nJyxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIGNvc3RCOiAzLFxuICAgIGJhc2VPdXRwdXRHVzogOSxcbiAgICBpc0Jhc2Vsb2FkOiBmYWxzZSxcbiAgICBkZWF0aHNQZXJUV2g6IDAuMDQsXG4gICAgY28yUGVyS1doOiAxMSxcbiAgICBsYW5kS20yUGVyVFdoOiA5OSxcbiAgICB3YXN0ZVNjb3JlOiAxMixcbiAgICB3YXN0ZUxhYmVsOiAnQ2xlYW47IHdpZGUgc3BhY2luZyAoc2hhcmVkIGZhcm1sYW5kKScsXG4gICAgc2hvcnREZXNjOiAnVWx0cmEtY2xlYW4gcG93ZXIgdGhhdCByaXNlcyBhbmQgZGlwcyB3aXRoIHdpbmQgZ3VzdHMuJyxcbiAgICBraWRUb29sdGlwOiAnQ2FwdHVyZXMgYnJlZXplcyBjbGVhbmx5IHdpdGggYWxtb3N0IHplcm8gZGVhdGhzL1RXaC4gT3V0cHV0IHZhcmllcyB3aXRoIHRoZSB3aW5kLCBzbyBwYWlyIGl0IHdpdGggYmFzZWxvYWQgb3IgYmF0dGVyaWVzIScsXG4gIH0sXG4gIHNvbGFyOiB7XG4gICAgaWQ6ICdzb2xhcicsXG4gICAgbmFtZTogJ1NvbGFyIEFycmF5JyxcbiAgICBzaG9ydE5hbWU6ICdTb2xhcicsXG4gICAgc3ByaXRlS2V5OiAnc29sYXInLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zb2xhci5wbmcnLFxuICAgIGNvbG9yOiAnI2VhYjMwOCcsXG4gICAgY29zdEI6IDMsXG4gICAgYmFzZU91dHB1dEdXOiAxMixcbiAgICBpc0Jhc2Vsb2FkOiBmYWxzZSxcbiAgICBkZWF0aHNQZXJUV2g6IDAuMDIsXG4gICAgY28yUGVyS1doOiA0OCxcbiAgICBsYW5kS20yUGVyVFdoOiAxOSxcbiAgICB3YXN0ZVNjb3JlOiAxNCxcbiAgICB3YXN0ZUxhYmVsOiAnQ2xlYW47IHJlY3ljbGFibGUgZ2xhc3MgJiBzaWxpY29uJyxcbiAgICBzaG9ydERlc2M6ICdTdHJvbmdlc3QgYXQgbWlkZGF5LCBkcm9wcyB0byAwIEdXIGFmdGVyIHN1bnNldC4nLFxuICAgIGtpZFRvb2x0aXA6ICdUdXJucyBzdW5saWdodCBkaXJlY3RseSBpbnRvIGVsZWN0cmljaXR5IHdpdGggdGhlIGxvd2VzdCBkZWF0aHMvVFdoIG9mIGFsbCEgUGFpciB3aXRoIGJhdHRlcmllcyB0byBzYXZlIG1pZGRheSBwb3dlciBmb3IgbmlnaHQuJyxcbiAgfSxcbiAgYmF0dGVyeToge1xuICAgIGlkOiAnYmF0dGVyeScsXG4gICAgbmFtZTogJ0JhdHRlcnkgQmFuaycsXG4gICAgc2hvcnROYW1lOiAnQmF0dGVyeScsXG4gICAgc3ByaXRlS2V5OiAnYmF0dGVyeScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JhdHRlcnkucG5nJyxcbiAgICBjb2xvcjogJyMxMGI5ODEnLFxuICAgIGNvc3RCOiAzLFxuICAgIGJhc2VPdXRwdXRHVzogMCxcbiAgICBzdG9yYWdlR1doOiA0MixcbiAgICBtYXhSYXRlR1c6IDEyLFxuICAgIGlzQmFzZWxvYWQ6IGZhbHNlLFxuICAgIGRlYXRoc1BlclRXaDogMCxcbiAgICBjbzJQZXJLV2g6IDAsXG4gICAgbGFuZEttMlBlclRXaDogMC4yLFxuICAgIHdhc3RlU2NvcmU6IDYsXG4gICAgd2FzdGVMYWJlbDogJ1JlY3ljbGFibGUgbGl0aGl1bS1pb24gY2VsbHMnLFxuICAgIHNob3J0RGVzYzogJ1N0b3JlcyBleGNlc3Mgc29sYXIvd2luZCBhbmQgZGlzY2hhcmdlcyBkdXJpbmcgcGVha3MuJyxcbiAgICBraWRUb29sdGlwOiAnR2lhbnQgZ3JpZCBiYXR0ZXJpZXMgc29hayB1cCBleHRyYSBkYXl0aW1lIHN1bnNoaW5lIGFuZCBhdXRvbWF0aWNhbGx5IHJlbGVhc2UgaXQgd2hlbiBldmVyeW9uZSB0dXJucyBvbiBsaWdodHMgYXQgbmlnaHQhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBET0NLX09SREVSOiBFbmVyZ3lTb3VyY2VJZFtdID0gW1xuICAnbnVjbGVhcicsXG4gICdzb2xhcicsXG4gICd3aW5kJyxcbiAgJ2h5ZHJvJyxcbiAgJ2JhdHRlcnknLFxuICAnZ2FzJyxcbiAgJ2NvYWwnLFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTVBBUkFUT1JfU09VUkNFUzogRW5lcmd5U291cmNlSWRbXSA9IFtcbiAgJ2NvYWwnLFxuICAnZ2FzJyxcbiAgJ2h5ZHJvJyxcbiAgJ3dpbmQnLFxuICAnbnVjbGVhcicsXG4gICdzb2xhcicsXG5dO1xuXG5leHBvcnQgY29uc3QgQ0lUWV9IVUJTOiBDaXR5SHViRGVmW10gPSBbXG4gIHsgaWQ6ICdjZW50cmFsX21ldHJvJywgbmFtZTogJ0NlbnRyYWwgTWV0cm8nLCBueDogMC41Miwgbnk6IDAuNDQgfSxcbiAgeyBpZDogJ2Vhc3RfaGFyYm9yJywgbmFtZTogJ0Vhc3QgSGFyYm9yJywgbng6IDAuNzQsIG55OiAwLjU1IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR1JJRF9TTE9UUzogR3JpZFNsb3REZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbndfcml2ZXInLFxuICAgIG5hbWU6ICdSaXZlciBHb3JnZScsXG4gICAgcmVnaW9uTGFiZWw6ICdIaWdobGFuZCBSaXZlcicsXG4gICAgbng6IDAuMzAsXG4gICAgbnk6IDAuMzUsXG4gICAgYm9udXNTb3VyY2U6ICdoeWRybycsXG4gICAgYm9udXNQY3Q6IDI1LFxuICAgIGJvbnVzTGFiZWw6ICcrMjUlIEh5ZHJvJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd19yaWRnZScsXG4gICAgbmFtZTogJ1dlc3QgUmlkZ2UnLFxuICAgIHJlZ2lvbkxhYmVsOiAnQnJlZXp5IEhpbGxzJyxcbiAgICBueDogMC4yMixcbiAgICBueTogMC40OSxcbiAgICBib251c1NvdXJjZTogJ3dpbmQnLFxuICAgIGJvbnVzUGN0OiAyMCxcbiAgICBib251c0xhYmVsOiAnKzIwJSBXaW5kJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbl9jb2FzdCcsXG4gICAgbmFtZTogJ05vcnRoIENvYXN0JyxcbiAgICByZWdpb25MYWJlbDogJ0NvYXN0YWwgV2luZHMnLFxuICAgIG54OiAwLjU1LFxuICAgIG55OiAwLjMwLFxuICAgIGJvbnVzU291cmNlOiAnd2luZCcsXG4gICAgYm9udXNQY3Q6IDI1LFxuICAgIGJvbnVzTGFiZWw6ICcrMjUlIFdpbmQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICduZV9iYXNpbicsXG4gICAgbmFtZTogJ05vcnRoZWFzdCBCYXNpbicsXG4gICAgcmVnaW9uTGFiZWw6ICdDb29sYW50IEJheScsXG4gICAgbng6IDAuNzIsXG4gICAgbnk6IDAuMzMsXG4gICAgYm9udXNTb3VyY2U6ICdudWNsZWFyJyxcbiAgICBib251c1BjdDogMTAsXG4gICAgYm9udXNMYWJlbDogJysxMCUgTnVjbGVhcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NfaGVhcnRsYW5kJyxcbiAgICBuYW1lOiAnQ2VudHJhbCBDb3JlJyxcbiAgICByZWdpb25MYWJlbDogJ0dyaWQgQmFja2JvbmUnLFxuICAgIG54OiAwLjM5LFxuICAgIG55OiAwLjUxLFxuICAgIGluaXRpYWxTb3VyY2U6ICdjb2FsJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3dfdmFsbGV5JyxcbiAgICBuYW1lOiAnU291dGggVmFsbGV5JyxcbiAgICByZWdpb25MYWJlbDogJ1JpdmVyIERlbHRhJyxcbiAgICBueDogMC4zMCxcbiAgICBueTogMC42NyxcbiAgICBpbml0aWFsU291cmNlOiAnZ2FzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc19wbGF0ZWF1JyxcbiAgICBuYW1lOiAnU3VuYmVsdCBQbGF0ZWF1JyxcbiAgICByZWdpb25MYWJlbDogJ1N1bm55IERlc2VydCcsXG4gICAgbng6IDAuNTQsXG4gICAgbnk6IDAuNzIsXG4gICAgYm9udXNTb3VyY2U6ICdzb2xhcicsXG4gICAgYm9udXNQY3Q6IDMwLFxuICAgIGJvbnVzTGFiZWw6ICcrMzAlIFNvbGFyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2VfbWVzYScsXG4gICAgbmFtZTogJ0dvbGRlbiBNZXNhJyxcbiAgICByZWdpb25MYWJlbDogJ0hpZ2ggU3VuIE1lc2EnLFxuICAgIG54OiAwLjY4LFxuICAgIG55OiAwLjcwLFxuICAgIGJvbnVzU291cmNlOiAnc29sYXInLFxuICAgIGJvbnVzUGN0OiAyNSxcbiAgICBib251c0xhYmVsOiAnKzI1JSBTb2xhcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VfaW5kdXN0cmlhbCcsXG4gICAgbmFtZTogJ0Vhc3QgU3RhdGlvbicsXG4gICAgcmVnaW9uTGFiZWw6ICdMZWdhY3kgUGxhbnQnLFxuICAgIG54OiAwLjYyLFxuICAgIG55OiAwLjQ4LFxuICAgIGluaXRpYWxTb3VyY2U6ICdjb2FsJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgbnVjbGVhcl9wbGFjZWQ6IHtcbiAgICBpZDogJ251Y2xlYXJfcGxhY2VkJyxcbiAgICBiYWRnZTogJ1NjaWVuY2UgQ2hlY2snLFxuICAgIGJhZGdlQ29sb3I6ICcjMTRiOGE2JyxcbiAgICB0aXRsZTogJ051Y2xlYXIgRmlzc2lvbiBcdTIyNjAgTnVjbGVhciBCb21icyEnLFxuICAgIGJvZHk6ICdNYW55IHBlb3BsZSB3b3JyeSB0aGF0IG51Y2xlYXIgcmVhY3RvcnMgY2FuIGV4cGxvZGUgbGlrZSBhdG9taWMgYm9tYnNcdTIwMTRidXQgdGhhdCBpcyBwaHlzaWNhbGx5IGltcG9zc2libGUhIFBvd2VyIHBsYW50cyB1c2UgbG93LWVucmljaGVkIHVyYW5pdW0gKH4zXHUyMDEzNSUpIHRvIGdlbnRseSBoZWF0IHdhdGVyIGludG8gY2xlYW4gc3RlYW0uIFRob3NlIHdoaXRlIGNsb3VkcyBmcm9tIGNvb2xpbmcgdG93ZXJzIGFyZSBwdXJlIHdhdGVyIHZhcG9yLicsXG4gICAgZnVuRmFjdDogJ051Y2xlYXIgYXZlcmFnZXMganVzdCAwLjAzIGRlYXRocyBwZXIgVFdoXHUyMDE0b3ZlciA4MDBcdTAwRDcgc2FmZXIgdGhhbiBjb2FsICgyNC42IGRlYXRocy9UV2gpXHUyMDE0YW5kIHJ1bnMgMjQvNyBvbiA1MFx1MDBENyBsZXNzIGxhbmQgdGhhbiBzb2xhciEnLFxuICB9LFxuICBzb2xhcl9uaWdodDoge1xuICAgIGlkOiAnc29sYXJfbmlnaHQnLFxuICAgIGJhZGdlOiAnR3JpZCBDb25jZXB0JyxcbiAgICBiYWRnZUNvbG9yOiAnI2VhYjMwOCcsXG4gICAgdGl0bGU6ICdUaGUgU3Vuc2V0IERpcCAoSW50ZXJtaXR0ZW5jeSknLFxuICAgIGJvZHk6ICdZb3VyIHNvbGFyIHBhbmVscyBwcm9kdWNlZCBjbGVhbiBwb3dlciBhbGwgYWZ0ZXJub29uLCBidXQgYXMgdGhlIHN1biBzZXRzLCBzb2xhciBvdXRwdXQgZHJvcHMgdG8gMCBHVyByaWdodCB3aGVuIGZhbWlsaWVzIHR1cm4gb24gbGlnaHRzIGFuZCBjb29rIGRpbm5lciEgVGhpcyBkYWlseSBzd2luZyBpcyBjYWxsZWQgaW50ZXJtaXR0ZW5jeS4nLFxuICAgIGZ1bkZhY3Q6ICdHcmlkIGVuZ2luZWVycyBzb2x2ZSB0aGUgU3Vuc2V0IERpcCBieSBwYWlyaW5nIFNvbGFyICYgV2luZCB3aXRoIHN0ZWFkeSAyNC83IGJhc2Vsb2FkIChOdWNsZWFyIG9yIEh5ZHJvKSBhbmQgTGl0aGl1bSBCYXR0ZXJ5IEJhbmtzLicsXG4gIH0sXG4gIGJhdHRlcnlfcGxhY2VkOiB7XG4gICAgaWQ6ICdiYXR0ZXJ5X3BsYWNlZCcsXG4gICAgYmFkZ2U6ICdTbWFydCBHcmlkIFRlY2gnLFxuICAgIGJhZGdlQ29sb3I6ICcjMTBiOTgxJyxcbiAgICB0aXRsZTogJ0xpdGhpdW0gQmF0dGVyeSBTdG9yYWdlIEJhbmtzJyxcbiAgICBib2R5OiAnVXRpbGl0eS1zY2FsZSBiYXR0ZXJ5IGJhbmtzIGFjdCBsaWtlIGdpYW50IHJlY2hhcmdlYWJsZSBwb3dlciBiYW5rcyBmb3IgdGhlIGVudGlyZSBuYXRpb24uIFdoZW5ldmVyIHlvdXIgY2xlYW4gcGxhbnRzIGdlbmVyYXRlIGV4dHJhIGVsZWN0cmljaXR5IGR1cmluZyB0aGUgZGF5LCBiYXR0ZXJpZXMgc3RvcmUgaXRcdTIwMTR0aGVuIGF1dG9tYXRpY2FsbHkgZGlzY2hhcmdlIGR1cmluZyBldmVuaW5nIHBlYWtzIScsXG4gICAgZnVuRmFjdDogJ01vZGVybiBncmlkIGJhdHRlcnkgcGFya3MgY2FuIHJlc3BvbmQgaW4gbWlsbGlzZWNvbmRzIHRvIHN0YWJpbGl6ZSBmcmVxdWVuY3kgYW5kIHByZXZlbnQgYmxhY2tvdXRzLicsXG4gIH0sXG4gIGRlbWFuZF9yZXNwb25zZV91c2VkOiB7XG4gICAgaWQ6ICdkZW1hbmRfcmVzcG9uc2VfdXNlZCcsXG4gICAgYmFkZ2U6ICdQb2xpY3kgVG9vbCcsXG4gICAgYmFkZ2VDb2xvcjogJyNmNTllMGInLFxuICAgIHRpdGxlOiAnRGVtYW5kIFJlc3BvbnNlIEFjdGl2YXRlZCEnLFxuICAgIGJvZHk6ICdJbnN0ZWFkIG9mIGZpcmluZyB1cCBkaXJ0eSBlbWVyZ2VuY3kgcG93ZXIgcGxhbnRzIGR1cmluZyBydXNoIGhvdXIsIERlbWFuZCBSZXNwb25zZSBwYXlzIGhvbWVzIGFuZCBidXNpbmVzc2VzIHRvIHRlbXBvcmFyaWx5IHRyaW0gcG93ZXIgdXNlIChsaWtlIHNoaWZ0aW5nIEVWIGNoYXJnaW5nIG9yIG51ZGdpbmcgc21hcnQgdGhlcm1vc3RhdHMgYnkgMlx1MDBCMEYpLCBzaGF2aW5nIDE4JSBvZmYgcGVhayBkZW1hbmQhJyxcbiAgICBmdW5GYWN0OiAnUmVhbCBlbGVjdHJpYyBncmlkcyB1c2UgRGVtYW5kIFJlc3BvbnNlIGR1cmluZyBoZWF0d2F2ZXMgdG8gc2F2ZSBiaWxsaW9ucyBvZiBkb2xsYXJzIGFuZCBrZWVwIHRoZSBsaWdodHMgb24uJyxcbiAgfSxcbiAgYmxhY2tvdXRfdHJpZ2dlcmVkOiB7XG4gICAgaWQ6ICdibGFja291dF90cmlnZ2VyZWQnLFxuICAgIGJhZGdlOiAnR3JpZCBFbWVyZ2VuY3knLFxuICAgIGJhZGdlQ29sb3I6ICcjZjQzZjVlJyxcbiAgICB0aXRsZTogJ1JvbGxpbmcgQmxhY2tvdXRzIERldGVjdGVkIScsXG4gICAgYm9keTogJ0VsZWN0cmljaXR5IHN1cHBseSBmZWxsIGJlbG93IG5hdGlvbmFsIGRlbWFuZCEgQmVjYXVzZSBwb3dlciBncmlkcyBtdXN0IGJhbGFuY2Ugc3VwcGx5IGFuZCBkZW1hbmQgZXZlcnkgc2Vjb25kLCBncmlkIGluc3RhYmlsaXR5IGZvcmNlcyBlbWVyZ2VuY3kgcG93ZXIgY3V0cyB0byBwcm90ZWN0IGVxdWlwbWVudC4nLFxuICAgIGZ1bkZhY3Q6ICdRdWljayBmaXg6IEFkZCBzdGVhZHkgMjQvNyBiYXNlbG9hZCAoTnVjbGVhciBvciBIeWRybyksIGRlcGxveSBhIEJhdHRlcnkgQmFuaywgdXBncmFkZSBhbiBleGlzdGluZyBwbGFudCwgb3IgYWN0aXZhdGUgRGVtYW5kIFJlc3BvbnNlIScsXG4gIH0sXG4gIGNvYWxfcmV0aXJlZDoge1xuICAgIGlkOiAnY29hbF9yZXRpcmVkJyxcbiAgICBiYWRnZTogJ1B1YmxpYyBIZWFsdGggV2luJyxcbiAgICBiYWRnZUNvbG9yOiAnIzM4YmRmOCcsXG4gICAgdGl0bGU6ICdDb2FsIFJldGlyZWQgXHUyMDE0IENsZWFuZXIgQWlyIScsXG4gICAgYm9keTogJ0J5IHNodXR0aW5nIGRvd24gYSBjb2FsIHBsYW50LCB5b3UgaW1tZWRpYXRlbHkgY3V0IGZpbmUgcGFydGljdWxhdGUgYWlyIHBvbGx1dGlvbiAoUE0yLjUpIGFuZCBncmVlbmhvdXNlIGdhc2VzLiBNb3N0IGVuZXJneS1yZWxhdGVkIGRlYXRocyB3b3JsZHdpZGUgY29tZSBmcm9tIGV2ZXJ5ZGF5IGZvc3NpbC1mdWVsIHNtb2tlLCBub3QgcG93ZXIgcGxhbnQgYWNjaWRlbnRzLicsXG4gICAgZnVuRmFjdDogJ09wZW4gXCJDb21wYXJlIERhdGFcIiBhbnl0aW1lIHRvIGluc3BlY3QgcmVhbC13b3JsZCBkZWF0aHMgcGVyIFRXaCBhY3Jvc3MgYWxsIDYgZW5lcmd5IHNvdXJjZXMhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogeyB0aXRsZTogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfVtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdTdGVwIDEgb2YgMyBcdTAwQjcgQnVpbGQgQ2xlYW4gUG93ZXInLFxuICAgIHRleHQ6ICdZb3VyIGdyaWQgc3RhcnRzIHdpdGggcG9sbHV0aW5nIENvYWwgJiBHYXMuIERyYWcgKG9yIHRhcCkgTnVjbGVhciwgU29sYXIsIG9yIFdpbmQgZnJvbSB0aGUgYm90dG9tIGRvY2sgb250byBhbnkgZ2xvd2luZyBzbG90XHUyMDE0b3IgdGFwIGEgQ29hbCBwbGFudCB0byByZW1vdmUgaXQgZm9yIGEgMTAwJSByZWZ1bmQhJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDMgXHUwMEI3IEF1ZGl0IFJlYWwtV29ybGQgRGF0YScsXG4gICAgdGV4dDogJ1dhdGNoIHRoZSBEZWF0aHMgLyBUV2ggbWV0ZXIgYXQgdGhlIHRvcCEgVGFwIFwiQ29tcGFyZSBEYXRhXCIgdG8gaW5zcGVjdCB3aHkgQ29hbCBjYXVzZXMgfjgwMFx1MDBENyBtb3JlIGRlYXRocyBwZXIgVFdoIHRoYW4gTnVjbGVhciwgV2luZCwgYW5kIFNvbGFyLicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1N0ZXAgMyBvZiAzIFx1MDBCNyBTdXJ2aXZlIHRoZSBFdmVuaW5nIFBlYWsnLFxuICAgIHRleHQ6ICdLZWVwIFJlbGlhYmlsaXR5IFx1MjI2NSA5NSUgYW5kIERlYXRocy9UV2ggbG93IGZvciBhIGZ1bGwgMjQtaG91ciBjeWNsZSAoMDY6MDAgXHUyMTkyIDA2OjAwKS4gVXNlIEJhdHRlcnkgQmFua3Mgb3IgRGVtYW5kIFJlc3BvbnNlIHdoZW4gdGhlIGV2ZW5pbmcgcnVzaCBoaXRzIGF0IDE4OjAwIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDT05DRVBUX1BPUFVQUyxcbiAgRU5FUkdZX1NPVVJDRVMsXG4gIEdSSURfU0xPVFMsXG4gIFNUQVJUSU5HX0JVREdFVF9CLFxufSBmcm9tICcuLi9kYXRhL2VuZXJneURhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0UG9wdXAsXG4gIEVuZXJneVNvdXJjZUlkLFxuICBHcmlkTWV0cmljcyxcbiAgR3JpZFNsb3RTdGF0ZSxcbiAgSGlzdG9yeVNhbXBsZSxcbiAgU2NyZWVuTW9kZSxcbiAgU2ltU3BlZWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICB1cGRhdGVkOiAoKSA9PiB2b2lkO1xuICBwb3B1cDogKHBvcHVwOiBDb25jZXB0UG9wdXApID0+IHZvaWQ7XG4gIHNmeDogKGtleTogJ3BsYWNlJyB8ICdyZW1vdmUnIHwgJ2NsaWNrJyB8ICdhbGVydCcgfCAnYmF0dGVyeScgfCAncG9wdXAnIHwgJ3N1Y2Nlc3MnKSA9PiB2b2lkO1xuICBzY3JlZW5DaGFuZ2VkOiAoc2NyZWVuOiBTY3JlZW5Nb2RlKSA9PiB2b2lkO1xufVxuXG4vKiogMSByZWFsIHNlY29uZCA9IDAuMjUgc2ltIGhvdXJzICgxNSBzaW0gbWludXRlcykgYXQgMXggc3BlZWQgLT4gMjRoIGRheSA9IDk2cyBhdCAxeCwgNDhzIGF0IDJ4ICovXG5jb25zdCBTSU1fSE9VUlNfUEVSX1JFQUxfU0VDID0gMC4yNTtcblxuZXhwb3J0IGNsYXNzIEdyaWRTaW0gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwdWJsaWMgc3BlZWQ6IFNpbVNwZWVkID0gMTtcbiAgcHVibGljIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgcHVibGljIHNhbmRib3hDb250aW51ZSA9IGZhbHNlO1xuXG4gIHB1YmxpYyBzbG90czogR3JpZFNsb3RTdGF0ZVtdID0gW107XG4gIHB1YmxpYyBoaXN0b3J5OiBIaXN0b3J5U2FtcGxlW10gPSBbXTtcbiAgcHVibGljIG1ldHJpY3M6IEdyaWRNZXRyaWNzO1xuXG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwLCAxLCAyLCBvciAzIChkb25lKVxuICBwdWJsaWMgc2VlblBvcHVwcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwdWJsaWMgYWN0aXZlUG9wdXA6IENvbmNlcHRQb3B1cCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgY29tcGFyYXRvck9wZW4gPSBmYWxzZTtcblxuICBwcml2YXRlIHNhbXBsZUFjY3VtSG91cnMgPSAwO1xuICBwcml2YXRlIHJlbGlhYmlsaXR5SW50ZWdyYWwgPSAwO1xuICBwcml2YXRlIHJlbGlhYmlsaXR5SG91cnMgPSAwO1xuICBwcml2YXRlIGJsYWNrb3V0U2Z4Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNvbGFyTmlnaHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBibGFja291dFRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNvYWxSZXRpcmVkVHJpZ2dlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkNvYWxDb3VudCA9IDA7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFNlZW5Qb3B1cHM6IHN0cmluZ1tdID0gW10pIHtcbiAgICBzdXBlcigpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgaW5pdGlhbFNlZW5Qb3B1cHMpIHtcbiAgICAgIHRoaXMuc2VlblBvcHVwcy5hZGQoaWQpO1xuICAgIH1cbiAgICB0aGlzLm1ldHJpY3MgPSB0aGlzLmNyZWF0ZUluaXRpYWxNZXRyaWNzKCk7XG4gICAgdGhpcy5yZXNldEdyaWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbE1ldHJpY3MoKTogR3JpZE1ldHJpY3Mge1xuICAgIHJldHVybiB7XG4gICAgICBzaW1Ib3VyOiAwLFxuICAgICAgY2xvY2tIb3VyOiA2LFxuICAgICAgZGF5TnVtYmVyOiAxLFxuICAgICAgc3VwcGx5R1c6IDM0LFxuICAgICAgZ2VuZXJhdGlvbkdXOiAzNCxcbiAgICAgIGJhdHRlcnlGbG93R1c6IDAsXG4gICAgICBkZW1hbmRHVzogMzAsXG4gICAgICByYXdEZW1hbmRHVzogMzAsXG4gICAgICBzb2xhckZhY3RvcjogMC4xNSxcbiAgICAgIHdpbmRGYWN0b3I6IDAuNzIsXG4gICAgICByZWxpYWJpbGl0eVBjdDogMTAwLFxuICAgICAgaW5zdGFiaWxpdHlQY3Q6IDAsXG4gICAgICBpc0JsYWNrb3V0OiBmYWxzZSxcbiAgICAgIGRlYXRoc1BlclRXaDogMTguMixcbiAgICAgIGNvMlBlcktXaDogNzIwLFxuICAgICAgbGFuZEttMlBlclRXaDogMTIsXG4gICAgICB3YXN0ZVNjb3JlOiA4NCxcbiAgICAgIHRvdGFsQmF0dGVyeVN0b3JlZEdXaDogMCxcbiAgICAgIHRvdGFsQmF0dGVyeUNhcEdXaDogMCxcbiAgICAgIGRlbWFuZFJlc3BvbnNlQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRlbWFuZFJlc3BvbnNlTGVmdEhvdXJzOiAwLFxuICAgICAgZGVtYW5kUmVzcG9uc2VDb29sZG93bkhvdXJzOiAwLFxuICAgICAgYnVkZ2V0QjogU1RBUlRJTkdfQlVER0VUX0IsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGdyYWRlOiAnQicsXG4gICAgICBlbmRSZWFzb246IG51bGwsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEdyaWQoKTogdm9pZCB7XG4gICAgdGhpcy5zbG90cyA9IEdSSURfU0xPVFMubWFwKChkZWYpID0+ICh7XG4gICAgICAuLi5kZWYsXG4gICAgICBpbnN0YWxsZWQ6IGRlZi5pbml0aWFsU291cmNlID8/IG51bGwsXG4gICAgICB1cGdyYWRlZDogZmFsc2UsXG4gICAgICBjdXJyZW50T3V0cHV0R1c6IDAsXG4gICAgICBzdG9yZWRHV2g6IDAsXG4gICAgfSkpO1xuICAgIHRoaXMucHJldkNvYWxDb3VudCA9IHRoaXMuY291bnRTb3VyY2UoJ2NvYWwnKTtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLnNhbXBsZUFjY3VtSG91cnMgPSAwO1xuICAgIHRoaXMucmVsaWFiaWxpdHlJbnRlZ3JhbCA9IDA7XG4gICAgdGhpcy5yZWxpYWJpbGl0eUhvdXJzID0gMDtcbiAgICB0aGlzLmJsYWNrb3V0U2Z4Q29vbGRvd24gPSAwO1xuICAgIHRoaXMuc29sYXJOaWdodFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuYmxhY2tvdXRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvYWxSZXRpcmVkVHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5zYW5kYm94Q29udGludWUgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB0aGlzLmNyZWF0ZUluaXRpYWxNZXRyaWNzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVJbnN0YW50YW5lb3VzKDApO1xuICAgIHRoaXMucmVjb3JkSGlzdG9yeVNhbXBsZSgpO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlZCcpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0R3JpZCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW1pdCgnc2NyZWVuQ2hhbmdlZCcsICdwbGF5aW5nJyk7XG4gICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gIH1cblxuICBwdWJsaWMgY29udGludWVTYW5kYm94KCk6IHZvaWQge1xuICAgIHRoaXMuc2FuZGJveENvbnRpbnVlID0gdHJ1ZTtcbiAgICB0aGlzLm1ldHJpY3MuZW5kUmVhc29uID0gbnVsbDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLmVtaXQoJ3NjcmVlbkNoYW5nZWQnLCAncGxheWluZycpO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldFNwZWVkKHNwZWVkOiBTaW1TcGVlZCk6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSBzcGVlZDtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWwodG9TdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCB0b1N0ZXApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gdG9TdGVwO1xuICAgICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29tcGFyYXRvck9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29tcGFyYXRvck9wZW4gPSBvcGVuO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IG9wZW4gfHwgdGhpcy5hY3RpdmVQb3B1cCAhPT0gbnVsbDtcbiAgICBpZiAob3BlbiAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5wYXVzZWRCeU1vZGFsID0gdGhpcy5jb21wYXJhdG9yT3BlbjtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRQb3B1cChpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlblBvcHVwcy5oYXMoaWQpIHx8IHRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9QT1BVUFNbaWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuc2VlblBvcHVwcy5hZGQoaWQpO1xuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBjYXJkO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdzZngnLCBpZCA9PT0gJ2JsYWNrb3V0X3RyaWdnZXJlZCcgPyAnYWxlcnQnIDogJ3BvcHVwJyk7XG4gICAgdGhpcy5lbWl0KCdwb3B1cCcsIGNhcmQpO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlZCcpO1xuICB9XG5cbiAgcHVibGljIGNvdW50U291cmNlKHNvdXJjZUlkOiBFbmVyZ3lTb3VyY2VJZCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLmluc3RhbGxlZCA9PT0gc291cmNlSWQpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbG90Q29zdChzbG90OiBHcmlkU2xvdFN0YXRlKTogbnVtYmVyIHtcbiAgICBpZiAoIXNsb3QuaW5zdGFsbGVkKSByZXR1cm4gMDtcbiAgICBjb25zdCBiYXNlID0gRU5FUkdZX1NPVVJDRVNbc2xvdC5pbnN0YWxsZWRdLmNvc3RCO1xuICAgIHJldHVybiBzbG90LnVwZ3JhZGVkID8gYmFzZSArIE1hdGguY2VpbChiYXNlICogMC42KSA6IGJhc2U7XG4gIH1cblxuICBwdWJsaWMgZ2V0VXBncmFkZUNvc3Qoc2xvdDogR3JpZFNsb3RTdGF0ZSk6IG51bWJlciB7XG4gICAgaWYgKCFzbG90Lmluc3RhbGxlZCB8fCBzbG90LnVwZ3JhZGVkKSByZXR1cm4gMDtcbiAgICByZXR1cm4gTWF0aC5jZWlsKEVORVJHWV9TT1VSQ0VTW3Nsb3QuaW5zdGFsbGVkXS5jb3N0QiAqIDAuNik7XG4gIH1cblxuICBwdWJsaWMgcGxhY2VTb3VyY2Uoc2xvdElkOiBzdHJpbmcsIHNvdXJjZUlkOiBFbmVyZ3lTb3VyY2VJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBkZWYgPSBFTkVSR1lfU09VUkNFU1tzb3VyY2VJZF07XG4gICAgY29uc3QgcmVmdW5kID0gdGhpcy5nZXRTbG90Q29zdChzbG90KTtcbiAgICBpZiAodGhpcy5tZXRyaWNzLmJ1ZGdldEIgKyByZWZ1bmQgPCBkZWYuY29zdEIpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCB3YXNDb2FsID0gc2xvdC5pbnN0YWxsZWQgPT09ICdjb2FsJztcbiAgICB0aGlzLm1ldHJpY3MuYnVkZ2V0QiA9IHRoaXMubWV0cmljcy5idWRnZXRCICsgcmVmdW5kIC0gZGVmLmNvc3RCO1xuICAgIHNsb3QuaW5zdGFsbGVkID0gc291cmNlSWQ7XG4gICAgc2xvdC51cGdyYWRlZCA9IGZhbHNlO1xuICAgIHNsb3Quc3RvcmVkR1doID0gc291cmNlSWQgPT09ICdiYXR0ZXJ5JyA/IChkZWYuc3RvcmFnZUdXaCA/PyA0MikgKiAwLjM1IDogMDtcblxuICAgIHRoaXMucmVjb21wdXRlSW5zdGFudGFuZW91cygwKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsIHNvdXJjZUlkID09PSAnYmF0dGVyeScgPyAnYmF0dGVyeScgOiAncGxhY2UnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiBzb3VyY2VJZCAhPT0gJ2NvYWwnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBLLTEyIGV4cGxhbmF0aW9uIHBvcHVwcyBmb3IgZmlyc3QtdGltZSBjb25jZXB0c1xuICAgIGlmIChzb3VyY2VJZCA9PT0gJ251Y2xlYXInKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ251Y2xlYXJfcGxhY2VkJyk7XG4gICAgfSBlbHNlIGlmIChzb3VyY2VJZCA9PT0gJ2JhdHRlcnknKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ2JhdHRlcnlfcGxhY2VkJyk7XG4gICAgfSBlbHNlIGlmICh3YXNDb2FsICYmICF0aGlzLmNvYWxSZXRpcmVkVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmNvYWxSZXRpcmVkVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnY29hbF9yZXRpcmVkJyk7XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2Q29hbENvdW50ID0gdGhpcy5jb3VudFNvdXJjZSgnY29hbCcpO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHVwZ3JhZGVTbG90KHNsb3RJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdElkKTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3QuaW5zdGFsbGVkIHx8IHNsb3QudXBncmFkZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRVcGdyYWRlQ29zdChzbG90KTtcbiAgICBpZiAodGhpcy5tZXRyaWNzLmJ1ZGdldEIgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLm1ldHJpY3MuYnVkZ2V0QiAtPSBjb3N0O1xuICAgIHNsb3QudXBncmFkZWQgPSB0cnVlO1xuICAgIHRoaXMucmVjb21wdXRlSW5zdGFudGFuZW91cygwKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwbGFjZScpO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlbW92ZVNvdXJjZShzbG90SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90IHx8ICFzbG90Lmluc3RhbGxlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3Qgd2FzQ29hbCA9IHNsb3QuaW5zdGFsbGVkID09PSAnY29hbCc7XG4gICAgY29uc3QgcmVmdW5kID0gdGhpcy5nZXRTbG90Q29zdChzbG90KTtcbiAgICB0aGlzLm1ldHJpY3MuYnVkZ2V0QiArPSByZWZ1bmQ7XG4gICAgc2xvdC5pbnN0YWxsZWQgPSBudWxsO1xuICAgIHNsb3QudXBncmFkZWQgPSBmYWxzZTtcbiAgICBzbG90LmN1cnJlbnRPdXRwdXRHVyA9IDA7XG4gICAgc2xvdC5zdG9yZWRHV2ggPSAwO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVJbnN0YW50YW5lb3VzKDApO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JlbW92ZScpO1xuXG4gICAgaWYgKHdhc0NvYWwgJiYgIXRoaXMuY29hbFJldGlyZWRUcmlnZ2VyZWQgJiYgdGhpcy5jb3VudFNvdXJjZSgnY29hbCcpIDwgdGhpcy5wcmV2Q29hbENvdW50KSB7XG4gICAgICB0aGlzLmNvYWxSZXRpcmVkVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnY29hbF9yZXRpcmVkJyk7XG4gICAgfVxuICAgIHRoaXMucHJldkNvYWxDb3VudCA9IHRoaXMuY291bnRTb3VyY2UoJ2NvYWwnKTtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBhY3RpdmF0ZURlbWFuZFJlc3BvbnNlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VBY3RpdmUgfHwgdGhpcy5tZXRyaWNzLmRlbWFuZFJlc3BvbnNlQ29vbGRvd25Ib3VycyA+IDApIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5tZXRyaWNzLmRlbWFuZFJlc3BvbnNlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VMZWZ0SG91cnMgPSAzLjU7XG4gICAgdGhpcy5yZWNvbXB1dGVJbnN0YW50YW5lb3VzKDApO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JhdHRlcnknKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ2RlbWFuZF9yZXNwb25zZV91c2VkJyk7XG4gICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKiogQ29tcHV0ZXMgcmVhbGlzdGljIDI0aCBkZW1hbmQgY3VydmUgKEdXKSBnaXZlbiBjbG9ja0hvdXIgaW4gWzAsIDI0KSAqL1xuICBwdWJsaWMgc3RhdGljIGNvbXB1dGVEZW1hbmRHVyhjbG9ja0hvdXI6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gQmFzZSAyNiBHVywgbW9ybmluZyBodW1wIGFyb3VuZCAwOTowMCAoKzEyIEdXKSwgYmlnIGV2ZW5pbmcgcGVhayBhcm91bmQgMTk6MzAgKCsyOCBHVylcbiAgICBjb25zdCBtb3JuaW5nID0gMTIgKiBNYXRoLmV4cCgtTWF0aC5wb3coKGNsb2NrSG91ciAtIDkuNSkgLyAzLjQsIDIpKTtcbiAgICBjb25zdCBldmVuaW5nID0gMjggKiBNYXRoLmV4cCgtTWF0aC5wb3coKGNsb2NrSG91ciAtIDE5LjUpIC8gMy4yLCAyKSk7XG4gICAgY29uc3QgbWlkZGF5ID0gOCAqIE1hdGguZXhwKC1NYXRoLnBvdygoY2xvY2tIb3VyIC0gMTQuMCkgLyA0LjAsIDIpKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgoMjUgKyBtb3JuaW5nICsgbWlkZGF5ICsgZXZlbmluZykgKiAxMCkgLyAxMDtcbiAgfVxuXG4gIC8qKiBTb2xhciBpcnJhZGlhbmNlIGZhY3RvciAwLi4xIGdpdmVuIGNsb2NrSG91ciAqL1xuICBwdWJsaWMgc3RhdGljIGNvbXB1dGVTb2xhckZhY3RvcihjbG9ja0hvdXI6IG51bWJlcik6IG51bWJlciB7XG4gICAgaWYgKGNsb2NrSG91ciA8IDYgfHwgY2xvY2tIb3VyID4gMTkuNSkgcmV0dXJuIDA7XG4gICAgY29uc3QgdCA9IChjbG9ja0hvdXIgLSA2KSAvIDEzLjU7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGguc2luKE1hdGguUEkgKiB0KSk7XG4gIH1cblxuICAvKiogV2luZCBhdmFpbGFiaWxpdHkgZmFjdG9yIDAuMzUuLjEuMCBnaXZlbiBjbG9ja0hvdXIgKi9cbiAgcHVibGljIHN0YXRpYyBjb21wdXRlV2luZEZhY3RvcihjbG9ja0hvdXI6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gR2VudGxlIGJyZWV6ZSBhbGwgZGF5LCBzbGlnaHQgZGlwIGFyb3VuZCAxODowMC0yMDowMCBzbyBiYXNlbG9hZCArIGJhdHRlcmllcyBzaGluZVxuICAgIGNvbnN0IHdhdmUgPSAwLjY4ICsgMC4yNSAqIE1hdGguY29zKCgoY2xvY2tIb3VyIC0gNCkgLyAyNCkgKiBNYXRoLlBJICogMik7XG4gICAgY29uc3QgY2FsbURpcCA9IDAuMjIgKiBNYXRoLmV4cCgtTWF0aC5wb3coKGNsb2NrSG91ciAtIDE5LjApIC8gMi4yLCAyKSk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAuMzIsIE1hdGgubWluKDEuMCwgd2F2ZSAtIGNhbG1EaXApKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0UmVhbFNlY29uZHM6IG51bWJlciwgZm9yY2VBZHZhbmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICghZm9yY2VBZHZhbmNlICYmICh0aGlzLnNwZWVkID09PSAwIHx8IHRoaXMucGF1c2VkQnlNb2RhbCkpIHJldHVybjtcblxuICAgIGNvbnN0IG11bHQgPSBmb3JjZUFkdmFuY2UgPyAxIDogdGhpcy5zcGVlZDtcbiAgICBjb25zdCBkdEhvdXJzID0gZHRSZWFsU2Vjb25kcyAqIFNJTV9IT1VSU19QRVJfUkVBTF9TRUMgKiBtdWx0O1xuICAgIGlmIChkdEhvdXJzIDw9IDApIHJldHVybjtcblxuICAgIHRoaXMubWV0cmljcy5zaW1Ib3VyICs9IGR0SG91cnM7XG4gICAgdGhpcy5tZXRyaWNzLmNsb2NrSG91ciA9ICg2ICsgdGhpcy5tZXRyaWNzLnNpbUhvdXIpICUgMjQ7XG4gICAgdGhpcy5tZXRyaWNzLmRheU51bWJlciA9IE1hdGguZmxvb3IodGhpcy5tZXRyaWNzLnNpbUhvdXIgLyAyNCkgKyAxO1xuXG4gICAgLy8gRGVtYW5kIHJlc3BvbnNlIHRpbWVyc1xuICAgIGlmICh0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VBY3RpdmUpIHtcbiAgICAgIHRoaXMubWV0cmljcy5kZW1hbmRSZXNwb25zZUxlZnRIb3VycyAtPSBkdEhvdXJzO1xuICAgICAgaWYgKHRoaXMubWV0cmljcy5kZW1hbmRSZXNwb25zZUxlZnRIb3VycyA8PSAwKSB7XG4gICAgICAgIHRoaXMubWV0cmljcy5kZW1hbmRSZXNwb25zZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VMZWZ0SG91cnMgPSAwO1xuICAgICAgICB0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VDb29sZG93bkhvdXJzID0gNC4wO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tZXRyaWNzLmRlbWFuZFJlc3BvbnNlQ29vbGRvd25Ib3VycyA+IDApIHtcbiAgICAgIHRoaXMubWV0cmljcy5kZW1hbmRSZXNwb25zZUNvb2xkb3duSG91cnMgPSBNYXRoLm1heChcbiAgICAgICAgMCxcbiAgICAgICAgdGhpcy5tZXRyaWNzLmRlbWFuZFJlc3BvbnNlQ29vbGRvd25Ib3VycyAtIGR0SG91cnNcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVJbnN0YW50YW5lb3VzKGR0SG91cnMpO1xuXG4gICAgLy8gVHJhY2sgcm9sbGluZyByZWxpYWJpbGl0eVxuICAgIGNvbnN0IG1ldFJhdGlvID1cbiAgICAgIHRoaXMubWV0cmljcy5kZW1hbmRHVyA+IDBcbiAgICAgICAgPyBNYXRoLm1pbigxLCB0aGlzLm1ldHJpY3Muc3VwcGx5R1cgLyB0aGlzLm1ldHJpY3MuZGVtYW5kR1cpXG4gICAgICAgIDogMTtcbiAgICB0aGlzLnJlbGlhYmlsaXR5SW50ZWdyYWwgKz0gbWV0UmF0aW8gKiBkdEhvdXJzO1xuICAgIHRoaXMucmVsaWFiaWxpdHlIb3VycyArPSBkdEhvdXJzO1xuICAgIHRoaXMubWV0cmljcy5yZWxpYWJpbGl0eVBjdCA9XG4gICAgICB0aGlzLnJlbGlhYmlsaXR5SG91cnMgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy5yZWxpYWJpbGl0eUludGVncmFsIC8gdGhpcy5yZWxpYWJpbGl0eUhvdXJzKSAqIDEwMDApIC8gMTBcbiAgICAgICAgOiAxMDA7XG5cbiAgICAvLyBHcmlkIGluc3RhYmlsaXR5ICYgcm9sbGluZyBibGFja291dHNcbiAgICBpZiAodGhpcy5tZXRyaWNzLnN1cHBseUdXICsgMC4xIDwgdGhpcy5tZXRyaWNzLmRlbWFuZEdXKSB7XG4gICAgICBjb25zdCBkZWZpY2l0UmF0aW8gPSAodGhpcy5tZXRyaWNzLmRlbWFuZEdXIC0gdGhpcy5tZXRyaWNzLnN1cHBseUdXKSAvIHRoaXMubWV0cmljcy5kZW1hbmRHVztcbiAgICAgIHRoaXMubWV0cmljcy5pbnN0YWJpbGl0eVBjdCA9IE1hdGgubWluKFxuICAgICAgICAxMDAsXG4gICAgICAgIHRoaXMubWV0cmljcy5pbnN0YWJpbGl0eVBjdCArICgyMiArIGRlZmljaXRSYXRpbyAqIDkwKSAqIGR0SG91cnNcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWV0cmljcy5pbnN0YWJpbGl0eVBjdCA9IE1hdGgubWF4KDAsIHRoaXMubWV0cmljcy5pbnN0YWJpbGl0eVBjdCAtIDM1ICogZHRIb3Vycyk7XG4gICAgfVxuXG4gICAgdGhpcy5tZXRyaWNzLmlzQmxhY2tvdXQgPSB0aGlzLm1ldHJpY3MuaW5zdGFiaWxpdHlQY3QgPj0gMzU7XG5cbiAgICBpZiAodGhpcy5ibGFja291dFNmeENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5ibGFja291dFNmeENvb2xkb3duIC09IGR0UmVhbFNlY29uZHM7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubWV0cmljcy5pc0JsYWNrb3V0KSB7XG4gICAgICBpZiAoIXRoaXMuYmxhY2tvdXRUcmlnZ2VyZWQpIHtcbiAgICAgICAgdGhpcy5ibGFja291dFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnYmxhY2tvdXRfdHJpZ2dlcmVkJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYmxhY2tvdXRTZnhDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmxhY2tvdXRTZnhDb29sZG93biA9IDMuNTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIHNvbGFyIHN1bnNldCBkaXAgZXhwbGFuYXRpb24gaWYgcGxheWVyIGhhcyBzb2xhciBhbmQgY2xvY2sgY3Jvc3NlcyAxOTowMFxuICAgIGlmIChcbiAgICAgICF0aGlzLnNvbGFyTmlnaHRUcmlnZ2VyZWQgJiZcbiAgICAgIHRoaXMuY291bnRTb3VyY2UoJ3NvbGFyJykgPiAwICYmXG4gICAgICB0aGlzLm1ldHJpY3MuY2xvY2tIb3VyID49IDE5LjIgJiZcbiAgICAgIHRoaXMubWV0cmljcy5jbG9ja0hvdXIgPCAyMlxuICAgICkge1xuICAgICAgdGhpcy5zb2xhck5pZ2h0VHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnc29sYXJfbmlnaHQnKTtcbiAgICB9XG5cbiAgICAvLyBTYW1wbGUgaGlzdG9yeSBldmVyeSAwLjUgc2ltIGhvdXJzXG4gICAgdGhpcy5zYW1wbGVBY2N1bUhvdXJzICs9IGR0SG91cnM7XG4gICAgaWYgKHRoaXMuc2FtcGxlQWNjdW1Ib3VycyA+PSAwLjUpIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW1Ib3VycyAtPSAwLjU7XG4gICAgICB0aGlzLnJlY29yZEhpc3RvcnlTYW1wbGUoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVNjb3JlQW5kR3JhZGUoKTtcblxuICAgIC8vIENoZWNrIEdyaWQgQ29sbGFwc2UgKGxvc2UgY29uZGl0aW9uKVxuICAgIGlmICh0aGlzLm1ldHJpY3MuaW5zdGFiaWxpdHlQY3QgPj0gMTAwICYmIHRoaXMubWV0cmljcy5yZWxpYWJpbGl0eVBjdCA8IDY1ICYmICF0aGlzLnNhbmRib3hDb250aW51ZSkge1xuICAgICAgdGhpcy5tZXRyaWNzLmVuZFJlYXNvbiA9ICdjb2xsYXBzZSc7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgdGhpcy5lbWl0KCdzY3JlZW5DaGFuZ2VkJywgJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLmVtaXQoJ3VwZGF0ZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayAyNC1ob3VyIEZvcmVjYXN0IENvbXBsZXRpb24gKHdpbiAvIGNlcnRpZmljYXRpb24pXG4gICAgaWYgKHRoaXMubWV0cmljcy5zaW1Ib3VyID49IDI0ICYmICF0aGlzLnNhbmRib3hDb250aW51ZSkge1xuICAgICAgdGhpcy5tZXRyaWNzLnNpbUhvdXIgPSAyNDtcbiAgICAgIHRoaXMubWV0cmljcy5lbmRSZWFzb24gPSAnY2VydGlmaWVkJztcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2NyZWVuQ2hhbmdlZCcsICdnYW1lb3ZlcicpO1xuICAgICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCd1cGRhdGVkJyk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUluc3RhbnRhbmVvdXMoZHRIb3VyczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xvY2sgPSB0aGlzLm1ldHJpY3MuY2xvY2tIb3VyO1xuICAgIGNvbnN0IHNvbGFyRiA9IEdyaWRTaW0uY29tcHV0ZVNvbGFyRmFjdG9yKGNsb2NrKTtcbiAgICBjb25zdCB3aW5kRiA9IEdyaWRTaW0uY29tcHV0ZVdpbmRGYWN0b3IoY2xvY2spO1xuICAgIGNvbnN0IHJhd0RlbWFuZCA9IEdyaWRTaW0uY29tcHV0ZURlbWFuZEdXKGNsb2NrKTtcbiAgICBjb25zdCBkZW1hbmQgPSB0aGlzLm1ldHJpY3MuZGVtYW5kUmVzcG9uc2VBY3RpdmUgPyByYXdEZW1hbmQgKiAwLjgyIDogcmF3RGVtYW5kO1xuXG4gICAgdGhpcy5tZXRyaWNzLnNvbGFyRmFjdG9yID0gc29sYXJGO1xuICAgIHRoaXMubWV0cmljcy53aW5kRmFjdG9yID0gd2luZEY7XG4gICAgdGhpcy5tZXRyaWNzLnJhd0RlbWFuZEdXID0gcmF3RGVtYW5kO1xuICAgIHRoaXMubWV0cmljcy5kZW1hbmRHVyA9IE1hdGgucm91bmQoZGVtYW5kICogMTApIC8gMTA7XG5cbiAgICBsZXQgZ2VuZXJhdGlvbkdXID0gMDtcbiAgICBsZXQgd2VpZ2h0ZWREZWF0aHMgPSAwO1xuICAgIGxldCB3ZWlnaHRlZENvMiA9IDA7XG4gICAgbGV0IHdlaWdodGVkTGFuZCA9IDA7XG4gICAgbGV0IHdlaWdodGVkV2FzdGUgPSAwO1xuXG4gICAgY29uc3QgYmF0dGVyeVNsb3RzOiBHcmlkU2xvdFN0YXRlW10gPSBbXTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBpZiAoIXNsb3QuaW5zdGFsbGVkKSB7XG4gICAgICAgIHNsb3QuY3VycmVudE91dHB1dEdXID0gMDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAoc2xvdC5pbnN0YWxsZWQgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgICBiYXR0ZXJ5U2xvdHMucHVzaChzbG90KTtcbiAgICAgICAgc2xvdC5jdXJyZW50T3V0cHV0R1cgPSAwO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGVmID0gRU5FUkdZX1NPVVJDRVNbc2xvdC5pbnN0YWxsZWRdO1xuICAgICAgbGV0IG11bHQgPSBzbG90LnVwZ3JhZGVkID8gMS41IDogMS4wO1xuICAgICAgaWYgKHNsb3QuYm9udXNTb3VyY2UgPT09IHNsb3QuaW5zdGFsbGVkICYmIHNsb3QuYm9udXNQY3QpIHtcbiAgICAgICAgbXVsdCAqPSAxICsgc2xvdC5ib251c1BjdCAvIDEwMDtcbiAgICAgIH1cblxuICAgICAgbGV0IGF2YWlsID0gMS4wO1xuICAgICAgaWYgKHNsb3QuaW5zdGFsbGVkID09PSAnc29sYXInKSBhdmFpbCA9IHNvbGFyRjtcbiAgICAgIGlmIChzbG90Lmluc3RhbGxlZCA9PT0gJ3dpbmQnKSBhdmFpbCA9IHdpbmRGO1xuXG4gICAgICBjb25zdCBvdXQgPSBNYXRoLnJvdW5kKGRlZi5iYXNlT3V0cHV0R1cgKiBtdWx0ICogYXZhaWwgKiAxMCkgLyAxMDtcbiAgICAgIHNsb3QuY3VycmVudE91dHB1dEdXID0gb3V0O1xuICAgICAgZ2VuZXJhdGlvbkdXICs9IG91dDtcblxuICAgICAgLy8gV2VpZ2h0IGVudmlyb25tZW50YWwgJiBoZWFsdGggbWV0cmljcyBieSBhY3R1YWwgcG93ZXIgZ2VuZXJhdGVkICh3aXRoIHRpbnkgZmxvb3Igc28gaWRsZSBwbGFudHMgc3RpbGwgcmVnaXN0ZXIgc2xpZ2h0bHkpXG4gICAgICBjb25zdCB3ID0gTWF0aC5tYXgob3V0LCAwLjIpO1xuICAgICAgd2VpZ2h0ZWREZWF0aHMgKz0gZGVmLmRlYXRoc1BlclRXaCAqIHc7XG4gICAgICB3ZWlnaHRlZENvMiArPSBkZWYuY28yUGVyS1doICogdztcbiAgICAgIHdlaWdodGVkTGFuZCArPSBkZWYubGFuZEttMlBlclRXaCAqIHc7XG4gICAgICB3ZWlnaHRlZFdhc3RlICs9IGRlZi53YXN0ZVNjb3JlICogdztcbiAgICB9XG5cbiAgICAvLyBIYW5kbGUgTGl0aGl1bSBCYXR0ZXJ5IFN0b3JhZ2UgY2hhcmdlIC8gZGlzY2hhcmdlXG4gICAgbGV0IGJhdHRlcnlGbG93R1cgPSAwO1xuICAgIGxldCB0b3RhbFN0b3JlZCA9IDA7XG4gICAgbGV0IHRvdGFsQ2FwID0gMDtcblxuICAgIGlmIChiYXR0ZXJ5U2xvdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmV0R1cgPSBnZW5lcmF0aW9uR1cgLSBkZW1hbmQ7IC8vID4wIGV4Y2VzcyB0byBjaGFyZ2UsIDwwIGRlZmljaXQgdG8gZGlzY2hhcmdlXG4gICAgICBjb25zdCBiYXREZWYgPSBFTkVSR1lfU09VUkNFUy5iYXR0ZXJ5O1xuICAgICAgZm9yIChjb25zdCBiU2xvdCBvZiBiYXR0ZXJ5U2xvdHMpIHtcbiAgICAgICAgY29uc3QgY2FwID0gKGJhdERlZi5zdG9yYWdlR1doID8/IDQyKSAqIChiU2xvdC51cGdyYWRlZCA/IDEuNSA6IDEuMCk7XG4gICAgICAgIGNvbnN0IG1heFJhdGUgPSAoYmF0RGVmLm1heFJhdGVHVyA/PyAxMikgKiAoYlNsb3QudXBncmFkZWQgPyAxLjUgOiAxLjApO1xuICAgICAgICB0b3RhbENhcCArPSBjYXA7XG5cbiAgICAgICAgaWYgKG5ldEdXID4gMC4wNSAmJiBiU2xvdC5zdG9yZWRHV2ggPCBjYXApIHtcbiAgICAgICAgICAvLyBDaGFyZ2VcbiAgICAgICAgICBjb25zdCBzaGFyZSA9IE1hdGgubWluKG1heFJhdGUsIG5ldEdXIC8gYmF0dGVyeVNsb3RzLmxlbmd0aCk7XG4gICAgICAgICAgY29uc3QgYWRkZWQgPSBkdEhvdXJzID4gMCA/IE1hdGgubWluKGNhcCAtIGJTbG90LnN0b3JlZEdXaCwgc2hhcmUgKiBkdEhvdXJzKSA6IDA7XG4gICAgICAgICAgYlNsb3Quc3RvcmVkR1doICs9IGFkZGVkO1xuICAgICAgICAgIGJTbG90LmN1cnJlbnRPdXRwdXRHVyA9IC1NYXRoLnJvdW5kKHNoYXJlICogMTApIC8gMTA7XG4gICAgICAgICAgYmF0dGVyeUZsb3dHVyAtPSBzaGFyZTtcbiAgICAgICAgfSBlbHNlIGlmIChuZXRHVyA8IC0wLjA1ICYmIGJTbG90LnN0b3JlZEdXaCA+IDAuMDEpIHtcbiAgICAgICAgICAvLyBEaXNjaGFyZ2VcbiAgICAgICAgICBjb25zdCBuZWVkZWQgPSBNYXRoLm1pbihtYXhSYXRlLCAtbmV0R1cgLyBiYXR0ZXJ5U2xvdHMubGVuZ3RoKTtcbiAgICAgICAgICBjb25zdCBtYXhQb3NzaWJsZUdXID0gZHRIb3VycyA+IDAgPyBiU2xvdC5zdG9yZWRHV2ggLyBkdEhvdXJzIDogbmVlZGVkO1xuICAgICAgICAgIGNvbnN0IGFjdHVhbEdXID0gTWF0aC5taW4obmVlZGVkLCBtYXhQb3NzaWJsZUdXKTtcbiAgICAgICAgICBpZiAoZHRIb3VycyA+IDApIHtcbiAgICAgICAgICAgIGJTbG90LnN0b3JlZEdXaCA9IE1hdGgubWF4KDAsIGJTbG90LnN0b3JlZEdXaCAtIGFjdHVhbEdXICogZHRIb3Vycyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJTbG90LmN1cnJlbnRPdXRwdXRHVyA9IE1hdGgucm91bmQoYWN0dWFsR1cgKiAxMCkgLyAxMDtcbiAgICAgICAgICBiYXR0ZXJ5Rmxvd0dXICs9IGFjdHVhbEdXO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJTbG90LmN1cnJlbnRPdXRwdXRHVyA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgdG90YWxTdG9yZWQgKz0gYlNsb3Quc3RvcmVkR1doO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsU3VwcGx5ID0gTWF0aC5tYXgoMCwgZ2VuZXJhdGlvbkdXICsgTWF0aC5tYXgoMCwgYmF0dGVyeUZsb3dHVykpO1xuICAgIGNvbnN0IGRlbm9tID0gTWF0aC5tYXgoZ2VuZXJhdGlvbkdXLCAwLjEpO1xuXG4gICAgdGhpcy5tZXRyaWNzLmdlbmVyYXRpb25HVyA9IE1hdGgucm91bmQoZ2VuZXJhdGlvbkdXICogMTApIC8gMTA7XG4gICAgdGhpcy5tZXRyaWNzLmJhdHRlcnlGbG93R1cgPSBNYXRoLnJvdW5kKGJhdHRlcnlGbG93R1cgKiAxMCkgLyAxMDtcbiAgICB0aGlzLm1ldHJpY3Muc3VwcGx5R1cgPSBNYXRoLnJvdW5kKHRvdGFsU3VwcGx5ICogMTApIC8gMTA7XG4gICAgdGhpcy5tZXRyaWNzLnRvdGFsQmF0dGVyeVN0b3JlZEdXaCA9IE1hdGgucm91bmQodG90YWxTdG9yZWQgKiAxMCkgLyAxMDtcbiAgICB0aGlzLm1ldHJpY3MudG90YWxCYXR0ZXJ5Q2FwR1doID0gTWF0aC5yb3VuZCh0b3RhbENhcCAqIDEwKSAvIDEwO1xuXG4gICAgaWYgKGdlbmVyYXRpb25HVyA+IDAuMSkge1xuICAgICAgdGhpcy5tZXRyaWNzLmRlYXRoc1BlclRXaCA9IE1hdGgucm91bmQoKHdlaWdodGVkRGVhdGhzIC8gZGVub20pICogMTAwKSAvIDEwMDtcbiAgICAgIHRoaXMubWV0cmljcy5jbzJQZXJLV2ggPSBNYXRoLnJvdW5kKHdlaWdodGVkQ28yIC8gZGVub20pO1xuICAgICAgdGhpcy5tZXRyaWNzLmxhbmRLbTJQZXJUV2ggPSBNYXRoLnJvdW5kKCh3ZWlnaHRlZExhbmQgLyBkZW5vbSkgKiAxMCkgLyAxMDtcbiAgICAgIHRoaXMubWV0cmljcy53YXN0ZVNjb3JlID0gTWF0aC5yb3VuZCh3ZWlnaHRlZFdhc3RlIC8gZGVub20pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1ldHJpY3MuZGVhdGhzUGVyVFdoID0gMDtcbiAgICAgIHRoaXMubWV0cmljcy5jbzJQZXJLV2ggPSAwO1xuICAgICAgdGhpcy5tZXRyaWNzLmxhbmRLbTJQZXJUV2ggPSAwO1xuICAgICAgdGhpcy5tZXRyaWNzLndhc3RlU2NvcmUgPSAwO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU2NvcmVBbmRHcmFkZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY29yZUFuZEdyYWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlbFNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oNDAwLCAodGhpcy5tZXRyaWNzLnJlbGlhYmlsaXR5UGN0IC0gNTApICogOCkpO1xuICAgIC8vIExvd2VyIGRlYXRocy9UV2ggLT4gaGlnaGVyIHNjb3JlICgwLjAzIC0+IH4zMDAgcHRzLCAyNC42IC0+IDAgcHRzKVxuICAgIGNvbnN0IGhlYWx0aFNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMzAwLCAzMDAgKiBNYXRoLmV4cCgtdGhpcy5tZXRyaWNzLmRlYXRoc1BlclRXaCAqIDAuNDUpKSk7XG4gICAgLy8gTG93ZXIgQ08yIC0+IGhpZ2hlciBzY29yZSAoMTIgZyAtPiB+MjAwIHB0cywgODIwIGcgLT4gMCBwdHMpXG4gICAgY29uc3QgY2xpbWF0ZVNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMjAwLCAyMDAgKiAoMSAtIHRoaXMubWV0cmljcy5jbzJQZXJLV2ggLyA4MjApKSk7XG4gICAgLy8gQ29tcGFjdCBsYW5kIHVzZSAtPiB1cCB0byAxMDAgcHRzXG4gICAgY29uc3QgbGFuZFNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAxMDAgKiAoMSAtIE1hdGgubWluKHRoaXMubWV0cmljcy5sYW5kS20yUGVyVFdoLCA4MCkgLyA5MCkpKTtcblxuICAgIGNvbnN0IHRvdGFsID0gTWF0aC5yb3VuZChyZWxTY29yZSArIGhlYWx0aFNjb3JlICsgY2xpbWF0ZVNjb3JlICsgbGFuZFNjb3JlKTtcbiAgICB0aGlzLm1ldHJpY3Muc2NvcmUgPSB0b3RhbDtcblxuICAgIGlmICh0b3RhbCA+PSA4NjAgJiYgdGhpcy5tZXRyaWNzLnJlbGlhYmlsaXR5UGN0ID49IDk1ICYmIHRoaXMubWV0cmljcy5kZWF0aHNQZXJUV2ggPD0gMC41KSB7XG4gICAgICB0aGlzLm1ldHJpY3MuZ3JhZGUgPSAnUyc7XG4gICAgfSBlbHNlIGlmICh0b3RhbCA+PSA3MjAgJiYgdGhpcy5tZXRyaWNzLnJlbGlhYmlsaXR5UGN0ID49IDkwKSB7XG4gICAgICB0aGlzLm1ldHJpY3MuZ3JhZGUgPSAnQSc7XG4gICAgfSBlbHNlIGlmICh0b3RhbCA+PSA1NTApIHtcbiAgICAgIHRoaXMubWV0cmljcy5ncmFkZSA9ICdCJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tZXRyaWNzLmdyYWRlID0gJ0MnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkSGlzdG9yeVNhbXBsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICBob3VyOiBNYXRoLnJvdW5kKHRoaXMubWV0cmljcy5zaW1Ib3VyICogMTApIC8gMTAsXG4gICAgICBzdXBwbHlHVzogdGhpcy5tZXRyaWNzLnN1cHBseUdXLFxuICAgICAgZGVtYW5kR1c6IHRoaXMubWV0cmljcy5kZW1hbmRHVyxcbiAgICAgIGRlYXRoc1BlclRXaDogdGhpcy5tZXRyaWNzLmRlYXRoc1BlclRXaCxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5oaXN0b3J5Lmxlbmd0aCA+IDYwKSB7XG4gICAgICB0aGlzLmhpc3Rvcnkuc2hpZnQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDT01QQVJBVE9SX1NPVVJDRVMsXG4gIERPQ0tfT1JERVIsXG4gIEVORVJHWV9TT1VSQ0VTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9lbmVyZ3lEYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vZ2FtZUF1ZGlvJztcbmltcG9ydCB0eXBlIHsgR3JpZE1hcFNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0dyaWRNYXBTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdyaWRTaW0gfSBmcm9tICcuLi9zaW0vZ3JpZFNpbSc7XG5pbXBvcnQgdHlwZSB7IEVuZXJneVNvdXJjZUlkLCBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG50eXBlIENvbXBhcmF0b3JUYWIgPSAnZGVhdGhzJyB8ICdjbzInIHwgJ2xhbmQnIHwgJ3dhc3RlJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNpbTogR3JpZFNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIGdldFNjZW5lOiAoKSA9PiBHcmlkTWFwU2NlbmUgfCBudWxsO1xuICBwcml2YXRlIGdldFByb2dyZXNzOiAoKSA9PiBTYXZlZFByb2dyZXNzO1xuXG4gIHB1YmxpYyBzZWxlY3RlZEJ1aWxkU291cmNlOiBFbmVyZ3lTb3VyY2VJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGluc3BlY3RlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29tcFRhYjogQ29tcGFyYXRvclRhYiA9ICdkZWF0aHMnO1xuXG4gIC8vIERyYWcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ1NvdXJjZTogRW5lcmd5U291cmNlSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0dob3N0RWw6IEhUTUxEaXZFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUGVyc2lzdGVudCBET00gc2VjdGlvbnMgc28gcmFwaWQgdGVsZW1ldHJ5IHVwZGF0ZXMgbmV2ZXIgY2xvYmJlciBjbGlja3NcbiAgcHJpdmF0ZSB0aXRsZUxheWVyITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wSHVkRWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBiYW5uZXJTdGFja0VsITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yRWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBib3R0b21Eb2NrV3JhcEVsITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxMYXllckVsITogSFRNTERpdkVsZW1lbnQ7XG5cbiAgLy8gQ2FjaGVkIHRlbGVtZXRyeSB2YWx1ZSBub2Rlc1xuICBwcml2YXRlIGNsb2NrVGltZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xvY2tQaGFzZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnVkZ2V0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVlZEJ0bnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3VwcGx5VmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdXBwbHlCYXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlbWFuZE1hcmtlckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVsVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWxCYXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlYXRoc1ZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVhdGhzQmFyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbzJWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvMkJhckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGFuZFZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGFuZEJhckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkclN1YkVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZG9ja0hpbnRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNvdXJjZUNhcmRzID0gbmV3IE1hcDxFbmVyZ3lTb3VyY2VJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG5cbiAgLy8gU3RhdGUgc2lnbmF0dXJlcyB0byBhdm9pZCByZWR1bmRhbnQgbW9kYWwvYmFubmVyIHJlYnVpbGRzXG4gIHByaXZhdGUgbGFzdFNjcmVlbiA9ICcnO1xuICBwcml2YXRlIGxhc3RUdXRvcmlhbFN0ZXAgPSAtMTtcbiAgcHJpdmF0ZSBsYXN0QmxhY2tvdXQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UG9wdXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdENvbXBhcmF0b3JPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdENvbXBUYWI6IENvbXBhcmF0b3JUYWIgPSAnZGVhdGhzJztcbiAgcHJpdmF0ZSBsYXN0SW5zcGVjdG9yU2lnID0gJyc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcm9vdDogSFRNTEVsZW1lbnQsXG4gICAgc2ltOiBHcmlkU2ltLFxuICAgIGF1ZGlvOiBHYW1lQXVkaW8sXG4gICAgZ2V0U2NlbmU6ICgpID0+IEdyaWRNYXBTY2VuZSB8IG51bGwsXG4gICAgZ2V0UHJvZ3Jlc3M6ICgpID0+IFNhdmVkUHJvZ3Jlc3NcbiAgKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5nZXRTY2VuZSA9IGdldFNjZW5lO1xuICAgIHRoaXMuZ2V0UHJvZ3Jlc3MgPSBnZXRQcm9ncmVzcztcblxuICAgIHRoaXMuYnVpbGRTaGVsbCgpO1xuICAgIHRoaXMuYmluZEdsb2JhbERyYWdMaXN0ZW5lcnMoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIG9uTWFwU2xvdENsaWNrZWQoc2xvdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzbG90ID0gdGhpcy5zaW0uc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdElkKTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQnVpbGRTb3VyY2UpIHtcbiAgICAgIGNvbnN0IG9rID0gdGhpcy5zaW0ucGxhY2VTb3VyY2Uoc2xvdElkLCB0aGlzLnNlbGVjdGVkQnVpbGRTb3VyY2UpO1xuICAgICAgaWYgKG9rKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRCdWlsZFNvdXJjZSA9IG51bGw7XG4gICAgICAgIHRoaXMuaW5zcGVjdGVkU2xvdElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zZXRTZWxlY3RlZFNsb3QobnVsbCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FsZXJ0JywgMC40NSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbG90Lmluc3RhbGxlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNSk7XG4gICAgICB0aGlzLmluc3BlY3RlZFNsb3RJZCA9IHRoaXMuaW5zcGVjdGVkU2xvdElkID09PSBzbG90SWQgPyBudWxsIDogc2xvdElkO1xuICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zZXRTZWxlY3RlZFNsb3QodGhpcy5pbnNwZWN0ZWRTbG90SWQpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRW1wdHkgc2xvdCBjbGlja2VkIHdpdGhvdXQgYSBzb3VyY2Ugc2VsZWN0ZWQ6IHByb21wdCBuaWNlbHlcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjQpO1xuICAgICAgdGhpcy5pbnNwZWN0ZWRTbG90SWQgPSBudWxsO1xuICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zZXRTZWxlY3RlZFNsb3QobnVsbCk7XG4gICAgICB0aGlzLmRvY2tIaW50RWwudGV4dENvbnRlbnQgPSAnU2VsZWN0IG9yIGRyYWcgYSBwb3dlciBzb3VyY2UgYmVsb3csIHRoZW4gcGxhY2UgaXQgb24gYSBzbG90ISc7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTaGVsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gJyc7XG5cbiAgICAvLyAxLiBUb3AgSFVEXG4gICAgdGhpcy50b3BIdWRFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudG9wSHVkRWwuY2xhc3NOYW1lID0gJ3RvcC1odWQnO1xuICAgIHRoaXMudG9wSHVkRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRvcC1iYXItcm93IGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2xvY2stcGlsbFwiPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJodWQtY2xvY2tcIiBjbGFzcz1cImNsb2NrLXRpbWVcIj4wNjowMDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwiaHVkLXBoYXNlXCIgY2xhc3M9XCJjbG9jay1waGFzZVwiPk1vcm5pbmcgXHUwMEI3IERheSAxPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVlZC1idG5zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLXNwZWVkPVwiMFwiIHRpdGxlPVwiUGF1c2VcIj5JSTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuIGFjdGl2ZVwiIGRhdGEtc3BlZWQ9XCIxXCIgdGl0bGU9XCJOb3JtYWwgU3BlZWRcIj4xXHUwMEQ3PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLXNwZWVkPVwiMlwiIHRpdGxlPVwiRmFzdCBTcGVlZFwiPjJcdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGlkPVwiaHVkLWJ1ZGdldFwiIGNsYXNzPVwiYnVkZ2V0LXBpbGxcIj4kMjZCPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jb21wYXJlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgc3R5bGU9XCJtaW4taGVpZ2h0OjM0cHg7cGFkZGluZzo1cHggMTJweDtmb250LXNpemU6MTNweDtcIj5Db21wYXJlIERhdGE8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW11dGVcIiBjbGFzcz1cImljb24tYnRuXCIgdGl0bGU9XCJUb2dnbGUgQXVkaW9cIj5TRlg8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWNzLXN0cmlwXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5TdXBwbHkgLyBEZW1hbmQ8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cIm0tc3VwcGx5LXZhbFwiIGNsYXNzPVwibWV0cmljLXZhbHVlXCI+MzQgLyAzMCBHVzwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJhci1iZ1wiPlxuICAgICAgICAgICAgPGRpdiBpZD1cIm0tc3VwcGx5LWJhclwiIGNsYXNzPVwibWV0cmljLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDo2MCU7YmFja2dyb3VuZDojMTBiOTgxO1wiPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBpZD1cIm0tZGVtYW5kLW1hcmtcIiBjbGFzcz1cIm1ldHJpYy1kZW1hbmQtbWFya2VyXCIgc3R5bGU9XCJsZWZ0OjUwJTtcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5SZWxpYWJpbGl0eTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwibS1yZWwtdmFsXCIgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIj4xMDAlPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyLWJnXCI+XG4gICAgICAgICAgICA8ZGl2IGlkPVwibS1yZWwtYmFyXCIgY2xhc3M9XCJtZXRyaWMtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOjEwMCU7YmFja2dyb3VuZDojMTBiOTgxO1wiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1sYWJlbFwiPkRlYXRocyAvIFRXaDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwibS1kZWF0aHMtdmFsXCIgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIj4xOC4yPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyLWJnXCI+XG4gICAgICAgICAgICA8ZGl2IGlkPVwibS1kZWF0aHMtYmFyXCIgY2xhc3M9XCJtZXRyaWMtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOjc0JTtiYWNrZ3JvdW5kOiNlZjQ0NDQ7XCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQgaGlkZS1tb2JpbGVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLWxhYmVsXCI+Q09cdTIwODIgKGcva1doKTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwibS1jbzItdmFsXCIgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIj43MjBnPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyLWJnXCI+XG4gICAgICAgICAgICA8ZGl2IGlkPVwibS1jbzItYmFyXCIgY2xhc3M9XCJtZXRyaWMtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOjg1JTtiYWNrZ3JvdW5kOiNmOTczMTY7XCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQgaGlkZS1uYXJyb3cgaGlkZS1tb2JpbGVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLWxhYmVsXCI+TGFuZCBVc2U8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cIm0tbGFuZC12YWxcIiBjbGFzcz1cIm1ldHJpYy12YWx1ZVwiPjEyIGttXHUwMEIyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyLWJnXCI+XG4gICAgICAgICAgICA8ZGl2IGlkPVwibS1sYW5kLWJhclwiIGNsYXNzPVwibWV0cmljLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoyMCU7YmFja2dyb3VuZDojMzhiZGY4O1wiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyAyLiBCYW5uZXIgU3RhY2sgKFR1dG9yaWFsICsgQmxhY2tvdXQgd2FybmluZylcbiAgICB0aGlzLmJhbm5lclN0YWNrRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLmJhbm5lclN0YWNrRWwuY2xhc3NOYW1lID0gJ2Jhbm5lci1zdGFjayc7XG5cbiAgICBjb25zdCB0b3BXcmFwcGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdG9wV3JhcHBlci5hcHBlbmRDaGlsZCh0aGlzLnRvcEh1ZEVsKTtcbiAgICB0b3BXcmFwcGVyLmFwcGVuZENoaWxkKHRoaXMuYmFubmVyU3RhY2tFbCk7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRvcFdyYXBwZXIpO1xuXG4gICAgLy8gMy4gU2xvdCBJbnNwZWN0b3IgUG9wb3ZlclxuICAgIHRoaXMuaW5zcGVjdG9yRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLmluc3BlY3RvckVsLmNsYXNzTmFtZSA9ICdzbG90LWluc3BlY3RvciBpbnRlcmFjdGl2ZSc7XG4gICAgdGhpcy5pbnNwZWN0b3JFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLmluc3BlY3RvckVsKTtcblxuICAgIC8vIDQuIEJvdHRvbSBCdWlsZCBEb2NrXG4gICAgdGhpcy5ib3R0b21Eb2NrV3JhcEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5ib3R0b21Eb2NrV3JhcEVsLmNsYXNzTmFtZSA9ICdib3R0b20tZG9jay13cmFwJztcblxuICAgIHRoaXMuZG9ja0hpbnRFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZG9ja0hpbnRFbC5jbGFzc05hbWUgPSAnZG9jay1oaW50JztcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmRvY2tIaW50RWwudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnVGFwIG9yIGRyYWcgYSBwb3dlciBzb3VyY2Ugb250byBhIGdsb3dpbmcgbWFwIHNsb3QnXG4gICAgICA6ICdEcmFnIG9yIGNsaWNrIGEgcG93ZXIgc291cmNlLCB0aGVuIGNsaWNrIGFueSBnbG93aW5nIG1hcCBzbG90JztcbiAgICB0aGlzLmJvdHRvbURvY2tXcmFwRWwuYXBwZW5kQ2hpbGQodGhpcy5kb2NrSGludEVsKTtcblxuICAgIGNvbnN0IGRvY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkb2NrLmNsYXNzTmFtZSA9ICdidWlsZC1kb2NrIGludGVyYWN0aXZlJztcblxuICAgIGZvciAoY29uc3QgaWQgb2YgRE9DS19PUkRFUikge1xuICAgICAgY29uc3QgZGVmID0gRU5FUkdZX1NPVVJDRVNbaWRdO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc291cmNlLWNhcmQnO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmRhdGFzZXQuc291cmNlID0gaWQ7XG5cbiAgICAgIGNvbnN0IGRlYXRoQmFkZ2VDb2xvciA9XG4gICAgICAgIGRlZi5kZWF0aHNQZXJUV2ggPD0gMC4xXG4gICAgICAgICAgPyAnYmFja2dyb3VuZDpyZ2JhKDE2LDE4NSwxMjksMC4yMik7Y29sb3I6IzZlZTdiNzsnXG4gICAgICAgICAgOiBkZWYuZGVhdGhzUGVyVFdoIDw9IDNcbiAgICAgICAgICA/ICdiYWNrZ3JvdW5kOnJnYmEoMjQ1LDE1OCwxMSwwLjIyKTtjb2xvcjojZmNkMzRkOydcbiAgICAgICAgICA6ICdiYWNrZ3JvdW5kOnJnYmEoMjM5LDY4LDY4LDAuMjUpO2NvbG9yOiNmY2E1YTU7JztcblxuICAgICAgY29uc3QgbWV0cmljTGFiZWwgPVxuICAgICAgICBpZCA9PT0gJ2JhdHRlcnknID8gYCR7ZGVmLnN0b3JhZ2VHV2h9R1doYCA6IGAke2RlZi5iYXNlT3V0cHV0R1d9IEdXYDtcbiAgICAgIGNvbnN0IGRlYXRoTGFiZWwgPVxuICAgICAgICBpZCA9PT0gJ2JhdHRlcnknID8gJ1N0b3JhZ2UnIDogYCR7ZGVmLmRlYXRoc1BlclRXaH0gZC9UV2hgO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGltZyBzcmM9XCIke2RlZi5zcHJpdGVQYXRofVwiIGFsdD1cIiR7ZGVmLm5hbWV9XCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInNvdXJjZS1uYW1lXCI+JHtkZWYuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNvdXJjZS1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzb3VyY2UtZ3dcIj4ke21ldHJpY0xhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNvdXJjZS1jb3N0XCI+JCR7ZGVmLmNvc3RCfUI8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInNvdXJjZS1kZWF0aC1waWxsXCIgc3R5bGU9XCIke2RlYXRoQmFkZ2VDb2xvcn1cIj4ke2RlYXRoTGFiZWx9PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmRyYWdnaW5nU291cmNlID0gaWQ7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGV2LmNsaWVudFg7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGV2LmNsaWVudFk7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgfSk7XG5cbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdBY3RpdmUpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkU291cmNlID0gdGhpcy5zZWxlY3RlZEJ1aWxkU291cmNlID09PSBpZCA/IG51bGwgOiBpZDtcbiAgICAgICAgdGhpcy5pbnNwZWN0ZWRTbG90SWQgPSBudWxsO1xuICAgICAgICB0aGlzLmdldFNjZW5lKCk/LnNldFNlbGVjdGVkU2xvdChudWxsKTtcbiAgICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zeW5jU2xvdHMoKTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNvdXJjZUNhcmRzLnNldChpZCwgY2FyZCk7XG4gICAgICBkb2NrLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIC8vIERlbWFuZCBSZXNwb25zZSBidXR0b25cbiAgICB0aGlzLmRyQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgdGhpcy5kckJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgdGhpcy5kckJ0bi5jbGFzc05hbWUgPSAnZHItYnRuJztcbiAgICB0aGlzLmRyQnRuLmlubmVySFRNTCA9IGBcbiAgICAgIDxzcGFuIGNsYXNzPVwiZHItdGl0bGVcIj5cdTI2QTEgRGVtYW5kPGJyLz5SZXNwb25zZTwvc3Bhbj5cbiAgICAgIDxzcGFuIGlkPVwiZHItc3ViXCIgY2xhc3M9XCJkci1zdWJcIj4tMTglIFBlYWs8L3NwYW4+XG4gICAgYDtcbiAgICB0aGlzLmRyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uYWN0aXZhdGVEZW1hbmRSZXNwb25zZSgpO1xuICAgIH0pO1xuICAgIGRvY2suYXBwZW5kQ2hpbGQodGhpcy5kckJ0bik7XG5cbiAgICB0aGlzLmJvdHRvbURvY2tXcmFwRWwuYXBwZW5kQ2hpbGQoZG9jayk7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMuYm90dG9tRG9ja1dyYXBFbCk7XG5cbiAgICAvLyA1LiBUaXRsZSBMYXllclxuICAgIHRoaXMudGl0bGVMYXllciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudGl0bGVMYXllci5jbGFzc05hbWUgPSAndGl0bGUtYmFja2Ryb3AnO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnRpdGxlTGF5ZXIpO1xuXG4gICAgLy8gNi4gTW9kYWwgTGF5ZXJcbiAgICB0aGlzLm1vZGFsTGF5ZXJFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMubW9kYWxMYXllckVsLmNsYXNzTmFtZSA9ICdtb2RhbC1iYWNrZHJvcCc7XG4gICAgdGhpcy5tb2RhbExheWVyRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5tb2RhbExheWVyRWwpO1xuXG4gICAgLy8gQmluZCBjYWNoZWQgRE9NIHJlZnNcbiAgICB0aGlzLmNsb2NrVGltZUVsID0gdGhpcy50b3BIdWRFbC5xdWVyeVNlbGVjdG9yKCcjaHVkLWNsb2NrJykhO1xuICAgIHRoaXMuY2xvY2tQaGFzZUVsID0gdGhpcy50b3BIdWRFbC5xdWVyeVNlbGVjdG9yKCcjaHVkLXBoYXNlJykhO1xuICAgIHRoaXMuYnVkZ2V0RWwgPSB0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNodWQtYnVkZ2V0JykhO1xuICAgIHRoaXMuc3VwcGx5VmFsRWwgPSB0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNtLXN1cHBseS12YWwnKSE7XG4gICAgdGhpcy5zdXBwbHlCYXJFbCA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI20tc3VwcGx5LWJhcicpITtcbiAgICB0aGlzLmRlbWFuZE1hcmtlckVsID0gdGhpcy50b3BIdWRFbC5xdWVyeVNlbGVjdG9yKCcjbS1kZW1hbmQtbWFyaycpITtcbiAgICB0aGlzLnJlbFZhbEVsID0gdGhpcy50b3BIdWRFbC5xdWVyeVNlbGVjdG9yKCcjbS1yZWwtdmFsJykhO1xuICAgIHRoaXMucmVsQmFyRWwgPSB0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNtLXJlbC1iYXInKSE7XG4gICAgdGhpcy5kZWF0aHNWYWxFbCA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI20tZGVhdGhzLXZhbCcpITtcbiAgICB0aGlzLmRlYXRoc0JhckVsID0gdGhpcy50b3BIdWRFbC5xdWVyeVNlbGVjdG9yKCcjbS1kZWF0aHMtYmFyJykhO1xuICAgIHRoaXMuY28yVmFsRWwgPSB0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNtLWNvMi12YWwnKSE7XG4gICAgdGhpcy5jbzJCYXJFbCA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI20tY28yLWJhcicpITtcbiAgICB0aGlzLmxhbmRWYWxFbCA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI20tbGFuZC12YWwnKSE7XG4gICAgdGhpcy5sYW5kQmFyRWwgPSB0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNtLWxhbmQtYmFyJykhO1xuICAgIHRoaXMuZHJTdWJFbCA9IHRoaXMuZHJCdG4ucXVlcnlTZWxlY3RvcignI2RyLXN1YicpITtcblxuICAgIHRoaXMuc3BlZWRCdG5zID0gQXJyYXkuZnJvbSh0aGlzLnRvcEh1ZEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zcGVlZF0nKSk7XG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5zcGVlZEJ0bnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgICAgIGNvbnN0IHNwZCA9IE51bWJlcihidG4uZGF0YXNldC5zcGVlZCkgYXMgMCB8IDEgfCAyO1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZChzcGQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFyZUJ0biA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI2J0bi1jb21wYXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29tcGFyZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5zaW0uc2V0Q29tcGFyYXRvck9wZW4oIXRoaXMuc2ltLmNvbXBhcmF0b3JPcGVuKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMudG9wSHVkRWwucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbERyYWdMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdTb3VyY2UpIHJldHVybjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGV2LmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFgsIGV2LmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFkpO1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdBY3RpdmUgJiYgZGlzdCA+IDEwKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0FjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRCdWlsZFNvdXJjZSA9IHRoaXMuZHJhZ2dpbmdTb3VyY2U7XG4gICAgICAgIHRoaXMuY3JlYXRlRHJhZ0dob3N0KHRoaXMuZHJhZ2dpbmdTb3VyY2UsIGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0FjdGl2ZSAmJiB0aGlzLmRyYWdHaG9zdEVsKSB7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUubGVmdCA9IGAke2V2LmNsaWVudFh9cHhgO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdEVsLnN0eWxlLnRvcCA9IGAke2V2LmNsaWVudFl9cHhgO1xuICAgICAgICB0aGlzLmdldFNjZW5lKCk/LnNldERyYWdIb3ZlclNjcmVlblBvcyhldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZXYpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ1NvdXJjZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5kcmFnZ2luZ1NvdXJjZTtcbiAgICAgIGNvbnN0IHdhc0RyYWdnaW5nID0gdGhpcy5pc0RyYWdnaW5nQWN0aXZlO1xuICAgICAgdGhpcy5kcmFnZ2luZ1NvdXJjZSA9IG51bGw7XG4gICAgICB0aGlzLnJlbW92ZURyYWdHaG9zdCgpO1xuXG4gICAgICBpZiAod2FzRHJhZ2dpbmcpIHtcbiAgICAgICAgY29uc3QgaGl0U2xvdElkID0gdGhpcy5nZXRTY2VuZSgpPy5zZXREcmFnSG92ZXJTY3JlZW5Qb3MoZXYuY2xpZW50WCwgZXYuY2xpZW50WSkgPz8gbnVsbDtcbiAgICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zZXREcmFnSG92ZXJTY3JlZW5Qb3MobnVsbCwgbnVsbCk7XG4gICAgICAgIGlmIChoaXRTbG90SWQpIHtcbiAgICAgICAgICBjb25zdCBvayA9IHRoaXMuc2ltLnBsYWNlU291cmNlKGhpdFNsb3RJZCwgc3JjKTtcbiAgICAgICAgICBpZiAoIW9rKSB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FsZXJ0JywgMC40NSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkU291cmNlID0gbnVsbDtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgdGhpcy5pc0RyYWdnaW5nQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIH0sIDApO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEcmFnR2hvc3Qoc291cmNlSWQ6IEVuZXJneVNvdXJjZUlkLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZlRHJhZ0dob3N0KCk7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC5jbGFzc05hbWUgPSAnZHJhZy1naG9zdCc7XG4gICAgZWwuc3R5bGUubGVmdCA9IGAke3h9cHhgO1xuICAgIGVsLnN0eWxlLnRvcCA9IGAke3l9cHhgO1xuICAgIGVsLmlubmVySFRNTCA9IGA8aW1nIHNyYz1cIiR7RU5FUkdZX1NPVVJDRVNbc291cmNlSWRdLnNwcml0ZVBhdGh9XCIgYWx0PVwiXCIgLz5gO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHRoaXMuZHJhZ0dob3N0RWwgPSBlbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlRHJhZ0dob3N0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdHaG9zdEVsKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLnJlbW92ZSgpO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzY3JlZW4gPSB0aGlzLnNpbS5zY3JlZW47XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1ldHJpY3M7XG5cbiAgICAvLyBUb2dnbGUgdmlzaWJpbGl0eSBiZXR3ZWVuIFRpdGxlIGFuZCBHYW1lcGxheSBIVURcbiAgICBjb25zdCBwbGF5aW5nT3JFbmQgPSBzY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy50b3BIdWRFbC5zdHlsZS5kaXNwbGF5ID0gcGxheWluZ09yRW5kID8gJ2ZsZXgnIDogJ25vbmUnO1xuICAgIHRoaXMuYm90dG9tRG9ja1dyYXBFbC5zdHlsZS5kaXNwbGF5ID0gc2NyZWVuID09PSAncGxheWluZycgPyAnZmxleCcgOiAnbm9uZSc7XG4gICAgdGhpcy5iYW5uZXJTdGFja0VsLnN0eWxlLmRpc3BsYXkgPSBzY3JlZW4gPT09ICdwbGF5aW5nJyA/ICdmbGV4JyA6ICdub25lJztcblxuICAgIGlmIChzY3JlZW4gIT09IHRoaXMubGFzdFNjcmVlbikge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc2NyZWVuO1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgICAgIHRoaXMudGl0bGVMYXllci5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50aXRsZUxheWVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHBsYXlpbmdPckVuZCkge1xuICAgICAgdGhpcy51cGRhdGVUZWxlbWV0cnkoKTtcbiAgICAgIHRoaXMudXBkYXRlRG9ja0NhcmRzKCk7XG4gICAgICB0aGlzLnVwZGF0ZUJhbm5lcnMoKTtcbiAgICAgIHRoaXMudXBkYXRlSW5zcGVjdG9yKCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVNb2RhbExheWVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU2NyZWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IHByb2dyZXNzID0gdGhpcy5nZXRQcm9ncmVzcygpO1xuICAgIGNvbnN0IGJlc3RIdG1sID1cbiAgICAgIHByb2dyZXNzLmJlc3RTY29yZSA+IDBcbiAgICAgICAgPyBgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOiM1ZWVhZDQ7bWFyZ2luLWJvdHRvbToxMnB4O1wiPkJlc3QgQW5hbHlzdCBSZWNvcmQ6IEdyYWRlIDxiPiR7cHJvZ3Jlc3MuYmVzdEdyYWRlfTwvYj4gXHUwMEI3ICR7cHJvZ3Jlc3MuYmVzdFNjb3JlfSBwdHM8L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICB0aGlzLnRpdGxlTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWV5ZWJyb3dcIj5FbmVyZ3kgUG9saWN5ICZhbXA7IEhlYWx0aCBTaW11bGF0b3I8L2Rpdj5cbiAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPkNsZWFuIEdyaWQgRm9yZWNhc3RlcjwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICBQdWJsaWMgZmVhciBvZnRlbiBjb25mdXNlcyBudWNsZWFyIHBvd2VyIHdpdGggYm9tYnNcdTIwMTR5ZXQgcmVhbC13b3JsZCBkYXRhIHJldmVhbHMgZm9zc2lsLWZ1ZWwgYWlyIHBvbGx1dGlvbiBjYXVzZXMgdGhvdXNhbmRzIG9mIHRpbWVzIG1vcmUgZGVhdGhzIHBlciB0ZXJhd2F0dC1ob3VyLiBCdWlsZCBhIHNhZmUsIHJlbGlhYmxlIDI0LWhvdXIgbmF0aW9uYWwgcG93ZXIgZ3JpZCFcbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZmFjdC1zdHJpcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1mYWN0LWJveFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZhY3QtdmFsXCIgc3R5bGU9XCJjb2xvcjojZjg3MTcxO1wiPjI0LjY8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1mYWN0LWxibFwiPkNvYWwgRGVhdGhzIC8gVFdoPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZhY3QtYm94XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZmFjdC12YWxcIiBzdHlsZT1cImNvbG9yOiNmYjkyM2M7XCI+Mi44PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZmFjdC1sYmxcIj5HYXMgRGVhdGhzIC8gVFdoPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZhY3QtYm94XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZmFjdC12YWxcIiBzdHlsZT1cImNvbG9yOiMyZGQ0YmY7XCI+MC4wMzwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZhY3QtbGJsXCI+TnVjbGVhciBEZWF0aHMgLyBUV2g8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7YmVzdEh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cInN0YXJ0LWJ0blwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+U3RhcnQgRm9yZWNhc3Q8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLnRpdGxlTGF5ZXIucXVlcnlTZWxlY3RvcignI3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdWNjZXNzJywgMC42NSk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLnNpbS5tZXRyaWNzO1xuICAgIGNvbnN0IGhyID0gTWF0aC5mbG9vcihtLmNsb2NrSG91cik7XG4gICAgY29uc3QgbWluID0gTWF0aC5mbG9vcigobS5jbG9ja0hvdXIgLSBocikgKiA2MCk7XG4gICAgdGhpcy5jbG9ja1RpbWVFbC50ZXh0Q29udGVudCA9IGAke1N0cmluZyhocikucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcobWluKS5wYWRTdGFydCgyLCAnMCcpfWA7XG5cbiAgICBsZXQgcGhhc2UgPSAnTmlnaHQnO1xuICAgIGlmIChociA+PSA2ICYmIGhyIDwgMTIpIHBoYXNlID0gJ01vcm5pbmcnO1xuICAgIGVsc2UgaWYgKGhyID49IDEyICYmIGhyIDwgMTcpIHBoYXNlID0gJ01pZGRheSc7XG4gICAgZWxzZSBpZiAoaHIgPj0gMTcgJiYgaHIgPCAyMSkgcGhhc2UgPSAnRXZlbmluZyBQZWFrJztcbiAgICB0aGlzLmNsb2NrUGhhc2VFbC50ZXh0Q29udGVudCA9IGAke3BoYXNlfSBcdTAwQjcgRGF5ICR7bS5kYXlOdW1iZXJ9YDtcblxuICAgIHRoaXMuYnVkZ2V0RWwudGV4dENvbnRlbnQgPSBgJCR7bS5idWRnZXRCfUJgO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5zcGVlZEJ0bnMpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpID09PSB0aGlzLnNpbS5zcGVlZCk7XG4gICAgfVxuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTRlgnO1xuXG4gICAgLy8gU3VwcGx5IHZzIERlbWFuZCBiYXIgKHNjYWxlIDAuLjc1IEdXKVxuICAgIGNvbnN0IG1heEdXID0gNzU7XG4gICAgdGhpcy5zdXBwbHlWYWxFbC50ZXh0Q29udGVudCA9IGAke20uc3VwcGx5R1cudG9GaXhlZCgxKX0gLyAke20uZGVtYW5kR1cudG9GaXhlZCgxKX0gR1dgO1xuICAgIGNvbnN0IHN1cHBseVBjdCA9IE1hdGgubWluKDEwMCwgKG0uc3VwcGx5R1cgLyBtYXhHVykgKiAxMDApO1xuICAgIGNvbnN0IGRlbWFuZFBjdCA9IE1hdGgubWluKDk4LCAobS5kZW1hbmRHVyAvIG1heEdXKSAqIDEwMCk7XG4gICAgdGhpcy5zdXBwbHlCYXJFbC5zdHlsZS53aWR0aCA9IGAke3N1cHBseVBjdH0lYDtcbiAgICB0aGlzLnN1cHBseUJhckVsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBtLnN1cHBseUdXICsgMC4xIDwgbS5kZW1hbmRHVyA/ICcjZjQzZjVlJyA6ICcjMTBiOTgxJztcbiAgICB0aGlzLmRlbWFuZE1hcmtlckVsLnN0eWxlLmxlZnQgPSBgJHtkZW1hbmRQY3R9JWA7XG5cbiAgICAvLyBSZWxpYWJpbGl0eVxuICAgIHRoaXMucmVsVmFsRWwudGV4dENvbnRlbnQgPSBgJHttLnJlbGlhYmlsaXR5UGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5yZWxCYXJFbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgbS5yZWxpYWJpbGl0eVBjdCkpfSVgO1xuICAgIHRoaXMucmVsQmFyRWwuc3R5bGUuYmFja2dyb3VuZENvbG9yID1cbiAgICAgIG0ucmVsaWFiaWxpdHlQY3QgPj0gOTUgPyAnIzEwYjk4MScgOiBtLnJlbGlhYmlsaXR5UGN0ID49IDg1ID8gJyNmNTllMGInIDogJyNmNDNmNWUnO1xuXG4gICAgLy8gRGVhdGhzIC8gVFdoIChsb3dlciBpcyBiZXR0ZXIhKVxuICAgIHRoaXMuZGVhdGhzVmFsRWwudGV4dENvbnRlbnQgPSBgJHttLmRlYXRoc1BlclRXaC50b0ZpeGVkKDIpfWA7XG4gICAgY29uc3QgZFBjdCA9IE1hdGgubWluKDEwMCwgKG0uZGVhdGhzUGVyVFdoIC8gMjUpICogMTAwKTtcbiAgICB0aGlzLmRlYXRoc0JhckVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMywgZFBjdCl9JWA7XG4gICAgdGhpcy5kZWF0aHNCYXJFbC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPVxuICAgICAgbS5kZWF0aHNQZXJUV2ggPD0gMC41ID8gJyMxMGI5ODEnIDogbS5kZWF0aHNQZXJUV2ggPD0gMy41ID8gJyNmNTllMGInIDogJyNlZjQ0NDQnO1xuXG4gICAgLy8gQ08yXG4gICAgdGhpcy5jbzJWYWxFbC50ZXh0Q29udGVudCA9IGAke20uY28yUGVyS1dofWdgO1xuICAgIHRoaXMuY28yQmFyRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgzLCBNYXRoLm1pbigxMDAsIChtLmNvMlBlcktXaCAvIDgyMCkgKiAxMDApKX0lYDtcbiAgICB0aGlzLmNvMkJhckVsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBtLmNvMlBlcktXaCA8PSA2MCA/ICcjMTBiOTgxJyA6IG0uY28yUGVyS1doIDw9IDI1MCA/ICcjZjU5ZTBiJyA6ICcjZjk3MzE2JztcblxuICAgIC8vIExhbmRcbiAgICB0aGlzLmxhbmRWYWxFbC50ZXh0Q29udGVudCA9IGAke20ubGFuZEttMlBlclRXaC50b0ZpeGVkKDEpfSBrbVx1MDBCMmA7XG4gICAgdGhpcy5sYW5kQmFyRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCg0LCBNYXRoLm1pbigxMDAsIChtLmxhbmRLbTJQZXJUV2ggLyAxMDApICogMTAwKSl9JWA7XG5cbiAgICAvLyBEZW1hbmQgUmVzcG9uc2UgYnV0dG9uIHN0YXRlXG4gICAgaWYgKG0uZGVtYW5kUmVzcG9uc2VBY3RpdmUpIHtcbiAgICAgIHRoaXMuZHJCdG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmRyQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJTdWJFbC50ZXh0Q29udGVudCA9IGBBY3RpdmUgKCR7bS5kZW1hbmRSZXNwb25zZUxlZnRIb3Vycy50b0ZpeGVkKDEpfWgpYDtcbiAgICB9IGVsc2UgaWYgKG0uZGVtYW5kUmVzcG9uc2VDb29sZG93bkhvdXJzID4gMCkge1xuICAgICAgdGhpcy5kckJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZHJCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kclN1YkVsLnRleHRDb250ZW50ID0gYFJlYWR5IGluICR7bS5kZW1hbmRSZXNwb25zZUNvb2xkb3duSG91cnMudG9GaXhlZCgxKX1oYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kckJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZHJCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJTdWJFbC50ZXh0Q29udGVudCA9ICctMTglIFBlYWsnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRG9ja0NhcmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1ZGdldCA9IHRoaXMuc2ltLm1ldHJpY3MuYnVkZ2V0QjtcbiAgICBmb3IgKGNvbnN0IFtpZCwgY2FyZF0gb2YgdGhpcy5zb3VyY2VDYXJkcy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IGRlZiA9IEVORVJHWV9TT1VSQ0VTW2lkXTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCB0aGlzLnNlbGVjdGVkQnVpbGRTb3VyY2UgPT09IGlkKTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgndW5hZmZvcmRhYmxlJywgYnVkZ2V0IDwgZGVmLmNvc3RCKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZEJ1aWxkU291cmNlKSB7XG4gICAgICBjb25zdCBkZWYgPSBFTkVSR1lfU09VUkNFU1t0aGlzLnNlbGVjdGVkQnVpbGRTb3VyY2VdO1xuICAgICAgdGhpcy5kb2NrSGludEVsLnRleHRDb250ZW50ID0gYFBsYWNpbmcgJHtkZWYubmFtZX0gKCQke2RlZi5jb3N0Qn1CKSBcdTIwMTQgVGFwIGFueSBtYXAgc2xvdCEgKCR7ZGVmLnNob3J0RGVzY30pYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJhbm5lcnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IHRoaXMuc2ltLnR1dG9yaWFsU3RlcDtcbiAgICBjb25zdCBibGFja291dCA9IHRoaXMuc2ltLm1ldHJpY3MuaXNCbGFja291dDtcbiAgICBpZiAoc3RlcCA9PT0gdGhpcy5sYXN0VHV0b3JpYWxTdGVwICYmIGJsYWNrb3V0ID09PSB0aGlzLmxhc3RCbGFja291dCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFR1dG9yaWFsU3RlcCA9IHN0ZXA7XG4gICAgdGhpcy5sYXN0QmxhY2tvdXQgPSBibGFja291dDtcblxuICAgIHRoaXMuYmFubmVyU3RhY2tFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGlmIChibGFja291dCkge1xuICAgICAgY29uc3Qgd2FybiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgd2Fybi5jbGFzc05hbWUgPSAnYmxhY2tvdXQtYmFubmVyIGludGVyYWN0aXZlJztcbiAgICAgIHdhcm4udGV4dENvbnRlbnQgPVxuICAgICAgICAnXHUyNkExIFJPTExJTkcgQkxBQ0tPVVQhIFN1cHBseSBpcyBiZWxvdyBkZW1hbmQgXHUyMDE0IGFkZCBOdWNsZWFyL0h5ZHJvLCBCYXR0ZXJpZXMsIG9yIGFjdGl2YXRlIERlbWFuZCBSZXNwb25zZSEnO1xuICAgICAgdGhpcy5iYW5uZXJTdGFja0VsLmFwcGVuZENoaWxkKHdhcm4pO1xuICAgIH1cblxuICAgIGlmIChzdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICBjb25zdCB0ID0gVFVUT1JJQUxfU1RFUFNbc3RlcF07XG4gICAgICBjb25zdCBib3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJveC5jbGFzc05hbWUgPSAndHV0b3JpYWwtYmFubmVyIGludGVyYWN0aXZlJztcbiAgICAgIGJveC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtdGFnXCI+JHt0LnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC10ZXh0XCI+JHt0LnRleHR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2dhcDo2cHg7ZmxleC1zaHJpbms6MDtcIj5cbiAgICAgICAgICAke3N0ZXAgPCAyID8gYDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHN0eWxlPVwibWluLWhlaWdodDozNnB4O3BhZGRpbmc6NnB4IDEycHg7Zm9udC1zaXplOjEycHg7XCI+TmV4dDwvYnV0dG9uPmAgOiAnJ31cbiAgICAgICAgICA8YnV0dG9uIGlkPVwidHV0LXNraXBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzZweDtwYWRkaW5nOjZweCAxMHB4O2ZvbnQtc2l6ZToxMnB4O1wiPkRpc21pc3M8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgYm94LnF1ZXJ5U2VsZWN0b3IoJyN0dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNDUpO1xuICAgICAgICB0aGlzLnNpbS5hZHZhbmNlVHV0b3JpYWwoc3RlcCArIDEpO1xuICAgICAgfSk7XG4gICAgICBib3gucXVlcnlTZWxlY3RvcignI3R1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmJhbm5lclN0YWNrRWwuYXBwZW5kQ2hpbGQoYm94KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUluc3BlY3RvcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5zcGVjdGVkU2xvdElkIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5sYXN0SW5zcGVjdG9yU2lnICE9PSAnJykge1xuICAgICAgICB0aGlzLmxhc3RJbnNwZWN0b3JTaWcgPSAnJztcbiAgICAgICAgdGhpcy5pbnNwZWN0b3JFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNpbS5zbG90cy5maW5kKChzKSA9PiBzLmlkID09PSB0aGlzLmluc3BlY3RlZFNsb3RJZCk7XG4gICAgaWYgKCFzbG90IHx8ICFzbG90Lmluc3RhbGxlZCkge1xuICAgICAgdGhpcy5pbnNwZWN0ZWRTbG90SWQgPSBudWxsO1xuICAgICAgdGhpcy5sYXN0SW5zcGVjdG9yU2lnID0gJyc7XG4gICAgICB0aGlzLmluc3BlY3RvckVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZGVmID0gRU5FUkdZX1NPVVJDRVNbc2xvdC5pbnN0YWxsZWRdO1xuICAgIGNvbnN0IHVwZ0Nvc3QgPSB0aGlzLnNpbS5nZXRVcGdyYWRlQ29zdChzbG90KTtcbiAgICBjb25zdCByZWZ1bmQgPSB0aGlzLnNpbS5nZXRTbG90Q29zdChzbG90KTtcbiAgICBjb25zdCBzaWcgPSBgJHtzbG90LmlkfToke3Nsb3QuaW5zdGFsbGVkfToke3Nsb3QudXBncmFkZWR9OiR7c2xvdC5jdXJyZW50T3V0cHV0R1cudG9GaXhlZCgxKX06JHt0aGlzLnNpbS5tZXRyaWNzLmJ1ZGdldEJ9YDtcbiAgICBpZiAoc2lnID09PSB0aGlzLmxhc3RJbnNwZWN0b3JTaWcpIHJldHVybjtcbiAgICB0aGlzLmxhc3RJbnNwZWN0b3JTaWcgPSBzaWc7XG5cbiAgICB0aGlzLmluc3BlY3RvckVsLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgIGNvbnN0IGNhblVwZ3JhZGUgPSAhc2xvdC51cGdyYWRlZCAmJiB0aGlzLnNpbS5tZXRyaWNzLmJ1ZGdldEIgPj0gdXBnQ29zdDtcblxuICAgIHRoaXMuaW5zcGVjdG9yRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXRpdGxlXCI+JHtkZWYubmFtZX0gJHtzbG90LnVwZ3JhZGVkID8gJ1x1MjYwNScgOiAnJ308L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXJlZ2lvblwiPiR7c2xvdC5uYW1lfSBcdTAwQjcgJHtzbG90LnJlZ2lvbkxhYmVsfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImluc3AtY2xvc2VcIiBjbGFzcz1cImljb24tYnRuXCIgdHlwZT1cImJ1dHRvblwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN0YXRzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3Itc3RhdC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN0YXQtdmFsXCIgc3R5bGU9XCJjb2xvcjojMzhiZGY4O1wiPiR7c2xvdC5jdXJyZW50T3V0cHV0R1cudG9GaXhlZCgxKX0gR1c8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN0YXQtbGJsXCI+TGl2ZSBPdXRwdXQ8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3Itc3RhdC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN0YXQtdmFsXCIgc3R5bGU9XCJjb2xvcjoke2RlZi5kZWF0aHNQZXJUV2ggPD0gMC4xID8gJyMzNGQzOTknIDogJyNmODcxNzEnfTtcIj4ke2RlZi5kZWF0aHNQZXJUV2h9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1zdGF0LWxibFwiPkRlYXRocyAvIFRXaDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1zdGF0LWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3Itc3RhdC12YWxcIj4ke2RlZi5jbzJQZXJLV2h9ZzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3Itc3RhdC1sYmxcIj5DT1x1MjA4MiAvIGtXaDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOiNjYmQ1ZTE7bWFyZ2luLWJvdHRvbToxMHB4O2xpbmUtaGVpZ2h0OjEuMzU7XCI+JHtkZWYua2lkVG9vbHRpcH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3ItYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiaW5zcC11cGdcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCIgJHtjYW5VcGdyYWRlID8gJycgOiAnZGlzYWJsZWQnfSBzdHlsZT1cIiR7Y2FuVXBncmFkZSA/ICdib3JkZXItY29sb3I6IzM4YmRmODtjb2xvcjojMzhiZGY4OycgOiAnb3BhY2l0eTowLjU7J31cIj5cbiAgICAgICAgICAke3Nsb3QudXBncmFkZWQgPyAnTWF4IFVwZ3JhZGVkJyA6IGBVcGdyYWRlICs1MCUgKCQke3VwZ0Nvc3R9QilgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImluc3AtcmVtXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwiYm9yZGVyLWNvbG9yOiNmNDNmNWU7Y29sb3I6I2ZkYTRhZjtcIj5cbiAgICAgICAgICBSZW1vdmUgKCskJHtyZWZ1bmR9QilcbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JFbC5xdWVyeVNlbGVjdG9yKCcjaW5zcC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaW5zcGVjdGVkU2xvdElkID0gbnVsbDtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uc2V0U2VsZWN0ZWRTbG90KG51bGwpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmluc3BlY3RvckVsLnF1ZXJ5U2VsZWN0b3IoJyNpbnNwLXVwZycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnVwZ3JhZGVTbG90KHNsb3QuaWQpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5zcGVjdG9yRWwucXVlcnlTZWxlY3RvcignI2luc3AtcmVtJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ucmVtb3ZlU291cmNlKHNsb3QuaWQpO1xuICAgICAgdGhpcy5pbnNwZWN0ZWRTbG90SWQgPSBudWxsO1xuICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zZXRTZWxlY3RlZFNsb3QobnVsbCk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb2RhbExheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcHVwID0gdGhpcy5zaW0uYWN0aXZlUG9wdXA7XG4gICAgY29uc3QgY29tcE9wZW4gPSB0aGlzLnNpbS5jb21wYXJhdG9yT3BlbjtcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gdGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgY29uc3QgZGVzaXJlZFBvcHVwSWQgPSBwb3B1cD8uaWQgPz8gbnVsbDtcbiAgICBpZiAoXG4gICAgICBkZXNpcmVkUG9wdXBJZCA9PT0gdGhpcy5sYXN0UG9wdXBJZCAmJlxuICAgICAgY29tcE9wZW4gPT09IHRoaXMubGFzdENvbXBhcmF0b3JPcGVuICYmXG4gICAgICB0aGlzLmNvbXBUYWIgPT09IHRoaXMubGFzdENvbXBUYWIgJiZcbiAgICAgICghaXNHYW1lT3ZlciB8fCB0aGlzLm1vZGFsTGF5ZXJFbC5kYXRhc2V0Lm1vZGUgPT09ICdnYW1lb3ZlcicpXG4gICAgKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0UG9wdXBJZCA9IGRlc2lyZWRQb3B1cElkO1xuICAgIHRoaXMubGFzdENvbXBhcmF0b3JPcGVuID0gY29tcE9wZW47XG4gICAgdGhpcy5sYXN0Q29tcFRhYiA9IHRoaXMuY29tcFRhYjtcblxuICAgIGlmIChpc0dhbWVPdmVyKSB7XG4gICAgICB0aGlzLm1vZGFsTGF5ZXJFbC5kYXRhc2V0Lm1vZGUgPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5tb2RhbExheWVyRWwuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMucmVuZGVyR2FtZU92ZXJNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChwb3B1cCkge1xuICAgICAgdGhpcy5tb2RhbExheWVyRWwuZGF0YXNldC5tb2RlID0gJ3BvcHVwJztcbiAgICAgIHRoaXMubW9kYWxMYXllckVsLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLm1vZGFsTGF5ZXJFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGNvbXBhY3RcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwb3B1cC5iYWRnZUNvbG9yfTI4O2NvbG9yOiR7cG9wdXAuYmFkZ2VDb2xvcn07Ym9yZGVyOjFweCBzb2xpZCAke3BvcHVwLmJhZGdlQ29sb3J9NjY7XCI+JHtwb3B1cC5iYWRnZX08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7cG9wdXAudGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIiBzdHlsZT1cIm1hcmdpbi10b3A6MTBweDtcIj4ke3BvcHVwLmJvZHl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmdW4tZmFjdC1ib3hcIj48Yj5SZWFsLVdvcmxkIERhdGE6PC9iPiAke3BvcHVwLmZ1bkZhY3R9PC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7Z2FwOjEwcHg7XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwicG9wdXAtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7cGFkZGluZzoxMHB4IDIycHg7bWluLWhlaWdodDo0NHB4O1wiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbExheWVyRWwucXVlcnlTZWxlY3RvcignI3BvcHVwLW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zaW0uZGlzbWlzc1BvcHVwKCk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoY29tcE9wZW4pIHtcbiAgICAgIHRoaXMubW9kYWxMYXllckVsLmRhdGFzZXQubW9kZSA9ICdjb21wYXJhdG9yJztcbiAgICAgIHRoaXMubW9kYWxMYXllckVsLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLnJlbmRlckNvbXBhcmF0b3JNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxMYXllckVsLmRhdGFzZXQubW9kZSA9ICcnO1xuICAgIHRoaXMubW9kYWxMYXllckVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbXBhcmF0b3JNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB0YWIgPSB0aGlzLmNvbXBUYWI7XG5cbiAgICBsZXQgaGVhZGluZ05vdGUgPSAnJztcbiAgICBpZiAodGFiID09PSAnZGVhdGhzJykge1xuICAgICAgaGVhZGluZ05vdGUgPVxuICAgICAgICAnRGVhdGhzIHBlciB0ZXJhd2F0dC1ob3VyIChUV2gpIGluY2x1ZGUgYm90aCBwb3dlci1wbGFudCBhY2NpZGVudHMgYW5kIGV2ZXJ5ZGF5IGFpci1wb2xsdXRpb24gaWxsbmVzc2VzLiBOb3RpY2UgaG93IENvYWwgKDI0LjYpIGFuZCBHYXMgKDIuOCkgY2F1c2UgdmFzdGx5IG1vcmUgZGVhdGhzIHRoYW4gTnVjbGVhciAoMC4wMyksIFdpbmQgKDAuMDQpLCBhbmQgU29sYXIgKDAuMDIpIGNvbWJpbmVkISc7XG4gICAgfSBlbHNlIGlmICh0YWIgPT09ICdjbzInKSB7XG4gICAgICBoZWFkaW5nTm90ZSA9XG4gICAgICAgICdMaWZlY3ljbGUgQ09cdTIwODIgZW1pc3Npb25zIChncmFtcyBwZXIga1doKSBtZWFzdXJlIGNsaW1hdGUgaW1wYWN0IGZyb20gbWluaW5nLCBjb25zdHJ1Y3Rpb24sIGFuZCBmdWVsIGJ1cm5pbmcuIE51Y2xlYXIsIFdpbmQsIEh5ZHJvLCBhbmQgU29sYXIgYXJlIGFsbCB1bHRyYS1sb3ctY2FyYm9uLic7XG4gICAgfSBlbHNlIGlmICh0YWIgPT09ICdsYW5kJykge1xuICAgICAgaGVhZGluZ05vdGUgPVxuICAgICAgICAnTGFuZCBmb290cHJpbnQgKGttXHUwMEIyIHBlciBUV2gveWVhcik6IEJlY2F1c2UgYXRvbWljIGZpc3Npb24gcGFja3MgbWlsbGlvbnMgb2YgdGltZXMgbW9yZSBlbmVyZ3kgcGVyIGdyYW0gdGhhbiBjaGVtaWNhbCBmdWVsIG9yIHN1bmxpZ2h0LCBOdWNsZWFyIHVzZXMgdGhlIHRpbmllc3QgbGFuZCBhcmVhIG9mIGFueSBzb3VyY2UhJztcbiAgICB9IGVsc2Uge1xuICAgICAgaGVhZGluZ05vdGUgPVxuICAgICAgICAnV2FzdGUgJiBCYXNlbG9hZDogRm9zc2lsIGZ1ZWxzIGR1bXAgbWlsbGlvbnMgb2YgdG9ucyBvZiBzbW9rZSBhbmQgYXNoIGludG8gdGhlIGFpci4gTnVjbGVhciB3YXN0ZSBpcyB0aW55LCBzb2xpZCBjZXJhbWljIHNlYWxlZCBpbiBkcnkgc3RlZWwgY2Fza3NcdTIwMTRuZXZlciByZWxlYXNlZCBpbnRvIHRoZSBhaXIuJztcbiAgICB9XG5cbiAgICBjb25zdCByb3dzSHRtbCA9IENPTVBBUkFUT1JfU09VUkNFUy5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBkZWYgPSBFTkVSR1lfU09VUkNFU1tpZF07XG4gICAgICBsZXQgdmFsU3RyID0gJyc7XG4gICAgICBsZXQgcGN0ID0gMDtcbiAgICAgIGxldCBiYXJDb2wgPSBkZWYuY29sb3I7XG5cbiAgICAgIGlmICh0YWIgPT09ICdkZWF0aHMnKSB7XG4gICAgICAgIHZhbFN0ciA9IGAke2RlZi5kZWF0aHNQZXJUV2h9YDtcbiAgICAgICAgcGN0ID0gTWF0aC5tYXgoMS41LCAoZGVmLmRlYXRoc1BlclRXaCAvIDI1KSAqIDEwMCk7XG4gICAgICAgIGJhckNvbCA9IGRlZi5kZWF0aHNQZXJUV2ggPD0gMC4xID8gJyMxMGI5ODEnIDogZGVmLmRlYXRoc1BlclRXaCA8PSAzID8gJyNmNTllMGInIDogJyNlZjQ0NDQnO1xuICAgICAgfSBlbHNlIGlmICh0YWIgPT09ICdjbzInKSB7XG4gICAgICAgIHZhbFN0ciA9IGAke2RlZi5jbzJQZXJLV2h9Z2A7XG4gICAgICAgIHBjdCA9IE1hdGgubWF4KDIsIChkZWYuY28yUGVyS1doIC8gODIwKSAqIDEwMCk7XG4gICAgICAgIGJhckNvbCA9IGRlZi5jbzJQZXJLV2ggPD0gNTAgPyAnIzEwYjk4MScgOiBkZWYuY28yUGVyS1doIDw9IDUwMCA/ICcjZjU5ZTBiJyA6ICcjZWY0NDQ0JztcbiAgICAgIH0gZWxzZSBpZiAodGFiID09PSAnbGFuZCcpIHtcbiAgICAgICAgdmFsU3RyID0gYCR7ZGVmLmxhbmRLbTJQZXJUV2h9IGttXHUwMEIyYDtcbiAgICAgICAgcGN0ID0gTWF0aC5tYXgoMiwgKGRlZi5sYW5kS20yUGVyVFdoIC8gMTAwKSAqIDEwMCk7XG4gICAgICAgIGJhckNvbCA9IGRlZi5sYW5kS20yUGVyVFdoIDw9IDUgPyAnIzE0YjhhNicgOiAnIzM4YmRmOCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2YWxTdHIgPSBkZWYuaXNCYXNlbG9hZCA/ICcyNC83IEJhc2UnIDogJ1ZhcmlhYmxlJztcbiAgICAgICAgcGN0ID0gTWF0aC5tYXgoNSwgZGVmLndhc3RlU2NvcmUpO1xuICAgICAgICBiYXJDb2wgPSBkZWYud2FzdGVTY29yZSA8PSAxNSA/ICcjMTBiOTgxJyA6IGRlZi53YXN0ZVNjb3JlIDw9IDYwID8gJyNmNTllMGInIDogJyNlZjQ0NDQnO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC1zcmNcIj5cbiAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtkZWYuc3ByaXRlUGF0aH1cIiBhbHQ9XCIke2RlZi5zaG9ydE5hbWV9XCIgLz5cbiAgICAgICAgICAgIDxzcGFuPiR7ZGVmLnNob3J0TmFtZX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbXAtYmFyLXRyYWNrXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC1iYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JTtiYWNrZ3JvdW5kOiR7YmFyQ29sfTtcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC12YWxcIj4ke3ZhbFN0cn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbExheWVyRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIiBzdHlsZT1cImJhY2tncm91bmQ6cmdiYSg1NiwxODksMjQ4LDAuMik7Y29sb3I6IzM4YmRmODtib3JkZXI6MXB4IHNvbGlkIHJnYmEoNTYsMTg5LDI0OCwwLjUpO1wiPlJlYWwtV29ybGQgRW5lcmd5IEF1ZGl0PC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkVuZXJneSBTb3VyY2UgQ29tcGFyYXRvcjwvaDI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImNvbXAtY2xvc2VcIiBjbGFzcz1cImljb24tYnRuXCIgdHlwZT1cImJ1dHRvblwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbXAtdGFic1wiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjb21wLXRhYiAke3RhYiA9PT0gJ2RlYXRocycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtdGFiPVwiZGVhdGhzXCI+RGVhdGhzIC8gVFdoPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNvbXAtdGFiICR7dGFiID09PSAnY28yJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWI9XCJjbzJcIj5DT1x1MjA4MiBFbWlzc2lvbnM8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY29tcC10YWIgJHt0YWIgPT09ICdsYW5kJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWI9XCJsYW5kXCI+TGFuZCBGb290cHJpbnQ8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY29tcC10YWIgJHt0YWIgPT09ICd3YXN0ZScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtdGFiPVwid2FzdGVcIj5XYXN0ZSAmYW1wOyBCYXNlbG9hZDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdj4ke3Jvd3NIdG1sfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC1ub3RlXCI+JHtoZWFkaW5nTm90ZX08L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7bWFyZ2luLXRvcDoxNHB4O1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJjb21wLWRvbmVcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7cGFkZGluZzoxMHB4IDIycHg7bWluLWhlaWdodDo0NHB4O1wiPkJhY2sgdG8gR3JpZDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsTGF5ZXJFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdGFiXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgICAgIHRoaXMuY29tcFRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyBDb21wYXJhdG9yVGFiO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbG9zZUZuID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNDUpO1xuICAgICAgdGhpcy5zaW0uc2V0Q29tcGFyYXRvck9wZW4oZmFsc2UpO1xuICAgIH07XG4gICAgdGhpcy5tb2RhbExheWVyRWwucXVlcnlTZWxlY3RvcignI2NvbXAtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUZuKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXJFbC5xdWVyeVNlbGVjdG9yKCcjY29tcC1kb25lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VGbik7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1ldHJpY3M7XG4gICAgY29uc3QgaXNDb2xsYXBzZSA9IG0uZW5kUmVhc29uID09PSAnY29sbGFwc2UnO1xuXG4gICAgY29uc3QgZ3JhZGVDb2xvcnM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgICBTOiAnIzEwYjk4MScsXG4gICAgICBBOiAnIzM4YmRmOCcsXG4gICAgICBCOiAnI2Y1OWUwYicsXG4gICAgICBDOiAnI2Y0M2Y1ZScsXG4gICAgfTtcbiAgICBjb25zdCBjb2wgPSBpc0NvbGxhcHNlID8gJyNmNDNmNWUnIDogZ3JhZGVDb2xvcnNbbS5ncmFkZV0gPz8gJyMzOGJkZjgnO1xuXG4gICAgLy8gQnVpbGQgbWluaSAyNGggU3VwcGx5IHZzIERlbWFuZCBTVkcgY2hhcnRcbiAgICBjb25zdCBoaXN0ID0gdGhpcy5zaW0uaGlzdG9yeTtcbiAgICBjb25zdCBzdmdXID0gNDIwO1xuICAgIGNvbnN0IHN2Z0ggPSA5MjtcbiAgICBjb25zdCBtYXhWYWwgPSA3MDtcbiAgICBjb25zdCBwdHNTdXBwbHkgPSBoaXN0XG4gICAgICAubWFwKChzLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHggPSBoaXN0Lmxlbmd0aCA+IDEgPyAoaSAvIChoaXN0Lmxlbmd0aCAtIDEpKSAqIHN2Z1cgOiAwO1xuICAgICAgICBjb25zdCB5ID0gc3ZnSCAtIE1hdGgubWluKDEsIHMuc3VwcGx5R1cgLyBtYXhWYWwpICogKHN2Z0ggLSAxMikgLSA2O1xuICAgICAgICByZXR1cm4gYCR7eC50b0ZpeGVkKDEpfSwke3kudG9GaXhlZCgxKX1gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcgJyk7XG4gICAgY29uc3QgcHRzRGVtYW5kID0gaGlzdFxuICAgICAgLm1hcCgocywgaSkgPT4ge1xuICAgICAgICBjb25zdCB4ID0gaGlzdC5sZW5ndGggPiAxID8gKGkgLyAoaGlzdC5sZW5ndGggLSAxKSkgKiBzdmdXIDogMDtcbiAgICAgICAgY29uc3QgeSA9IHN2Z0ggLSBNYXRoLm1pbigxLCBzLmRlbWFuZEdXIC8gbWF4VmFsKSAqIChzdmdIIC0gMTIpIC0gNjtcbiAgICAgICAgcmV0dXJuIGAke3gudG9GaXhlZCgxKX0sJHt5LnRvRml4ZWQoMSl9YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignICcpO1xuXG4gICAgY29uc3QgaGVhZGxpbmUgPSBpc0NvbGxhcHNlXG4gICAgICA/ICdHcmlkIENvbGxhcHNlIFx1MjAxNCBSb2xsaW5nIEJsYWNrb3V0cyBPdmVyd2hlbG1lZCB0aGUgTmV0d29yaydcbiAgICAgIDogbS5ncmFkZSA9PT0gJ1MnXG4gICAgICA/ICdDZXJ0aWZpZWQgQ2xlYW4gRW5lcmd5IEFuYWx5c3QgKEdyYWRlIFMpISdcbiAgICAgIDogbS5ncmFkZSA9PT0gJ0EnXG4gICAgICA/ICdTdHJvbmcgQ2xlYW4gR3JpZCBGb3JlY2FzdCAoR3JhZGUgQSkhJ1xuICAgICAgOiAnMjQtSG91ciBGb3JlY2FzdCBDb21wbGV0ZSEnO1xuXG4gICAgY29uc3QgZmVlZGJhY2sgPSBpc0NvbGxhcHNlXG4gICAgICA/ICdFbGVjdHJpY2l0eSBkZW1hbmQgZXhjZWVkZWQgeW91ciBzdXBwbHkgZm9yIHRvbyBsb25nLiBUcnkgcGxhY2luZyBzdGVhZHkgMjQvNyBOdWNsZWFyIG9yIEh5ZHJvIGJhc2Vsb2FkIHBsdXMgYSBCYXR0ZXJ5IEJhbmsgYmVmb3JlIHJldGlyaW5nIGNvYWwhJ1xuICAgICAgOiBtLmRlYXRoc1BlclRXaCA8PSAwLjUgJiYgbS5yZWxpYWJpbGl0eVBjdCA+PSA5NVxuICAgICAgPyAnT3V0c3RhbmRpbmchIFlvdSBlbGltaW5hdGVkIGZvc3NpbC1mdWVsIGFpciBwb2xsdXRpb24gd2hpbGUga2VlcGluZyB0aGUgbGlnaHRzIG9uIHRocm91Z2ggdGhlIGV2ZW5pbmcgcGVha1x1MjAxNHNhdmluZyB0aG91c2FuZHMgb2YgbGl2ZXMgcGVyIFRXaC4nXG4gICAgICA6ICdHb29kIHByb2dyZXNzISBUbyByZWFjaCBHcmFkZSBTLCByZXRpcmUgcmVtYWluaW5nIENvYWwvR2FzIHBsYW50cyB0byBicmluZyBEZWF0aHMvVFdoIHVuZGVyIDAuNSB3aGlsZSBrZWVwaW5nIFJlbGlhYmlsaXR5IFx1MjI2NSA5NSUuJztcblxuICAgIHRoaXMubW9kYWxMYXllckVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGNvbXBhY3RcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdyYWRlLWJhbm5lclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFkZS1jaXJjbGVcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjb2x9Mjg7Y29sb3I6JHtjb2x9O2JvcmRlcjozcHggc29saWQgJHtjb2x9O1wiPlxuICAgICAgICAgICAgJHtpc0NvbGxhcHNlID8gJyEnIDogbS5ncmFkZX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZToyMHB4O1wiPiR7aGVhZGxpbmV9PC9oMj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjojY2JkNWUxO21hcmdpbi10b3A6NHB4O1wiPlNjb3JlOiA8YiBzdHlsZT1cImNvbG9yOiNmZmZmZmY7XCI+JHttLnNjb3JlfSBwdHM8L2I+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZS1sYmxcIj5HcmlkIFJlbGlhYmlsaXR5PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS10aWxlLXZhbFwiIHN0eWxlPVwiY29sb3I6JHttLnJlbGlhYmlsaXR5UGN0ID49IDk1ID8gJyMzNGQzOTknIDogJyNmYmJmMjQnfTtcIj4ke20ucmVsaWFiaWxpdHlQY3QudG9GaXhlZCgxKX0lPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZS1sYmxcIj5GaW5hbCBEZWF0aHMgLyBUV2g8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXRpbGUtdmFsXCIgc3R5bGU9XCJjb2xvcjoke20uZGVhdGhzUGVyVFdoIDw9IDAuNSA/ICcjMzRkMzk5JyA6ICcjZjg3MTcxJ307XCI+JHttLmRlYXRoc1BlclRXaC50b0ZpeGVkKDIpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXRpbGVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXRpbGUtbGJsXCI+Q09cdTIwODIgSW50ZW5zaXR5PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS10aWxlLXZhbFwiPiR7bS5jbzJQZXJLV2h9IGcva1doPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZS1sYmxcIj5MYW5kIEZvb3RwcmludDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktdGlsZS12YWxcIj4ke20ubGFuZEttMlBlclRXaC50b0ZpeGVkKDEpfSBrbVx1MDBCMjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImJhY2tncm91bmQ6cmdiYSgzMCw0MSw1OSwwLjg1KTtib3JkZXItcmFkaXVzOjEwcHg7cGFkZGluZzo4cHggMTBweDttYXJnaW4tYm90dG9tOjEycHg7XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2Vlbjtmb250LXNpemU6MTFweDtjb2xvcjojOTRhM2I4O21hcmdpbi1ib3R0b206NHB4O1wiPlxuICAgICAgICAgICAgPHNwYW4+MjRoIFN1cHBseSAodGVhbCkgdnMgRGVtYW5kIChhbWJlcik8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj4wNjowMCBcdTIxOTIgMDY6MDA8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwICR7c3ZnV30gJHtzdmdIfVwiIHN0eWxlPVwid2lkdGg6MTAwJTtoZWlnaHQ6NzZweDtkaXNwbGF5OmJsb2NrO1wiPlxuICAgICAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1OWUwYlwiIHN0cm9rZS13aWR0aD1cIjIuNVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI1LDRcIiBwb2ludHM9XCIke3B0c0RlbWFuZH1cIiAvPlxuICAgICAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzE0YjhhNlwiIHN0cm9rZS13aWR0aD1cIjNcIiBwb2ludHM9XCIke3B0c1N1cHBseX1cIiAvPlxuICAgICAgICAgIDwvc3ZnPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCIgc3R5bGU9XCJmb250LXNpemU6MTRweDtcIj4ke2ZlZWRiYWNrfTwvcD5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtmbGV4LXdyYXA6d3JhcDtnYXA6MTBweDtqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgICAgJHshaXNDb2xsYXBzZSA/IGA8YnV0dG9uIGlkPVwiYnRuLXNhbmRib3hcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+Q29udGludWUgTXVsdGktRGF5PC9idXR0b24+YCA6ICcnfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmV0cnlcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7cGFkZGluZzoxMHB4IDIycHg7bWluLWhlaWdodDo0NHB4O1wiPk5ldyBGb3JlY2FzdDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsTGF5ZXJFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLXNhbmRib3gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMuc2ltLmNvbnRpbnVlU2FuZGJveCgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxMYXllckVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmV0cnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNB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QSxNQUNKLElBQUk7QUFBQSxNQUNKLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixJQUFJO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLElBQUk7QUFBQSxNQUNKLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixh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aUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPO0FBQUEsVUFDTCxRQUFRLElBQUk7QUFBQSxVQUNaLE9BQU8sSUFBSSxRQUFRO0FBQUEsVUFDbkIsT0FBTyxJQUFJLFFBQVEsY0FBYyxhQUFhLElBQUk7QUFBQSxVQUNsRCxRQUFRO0FBQUEsWUFDTixTQUFTLElBQUksUUFBUTtBQUFBLFlBQ3JCLGdCQUFnQixJQUFJLFFBQVE7QUFBQSxZQUM1QixjQUFjLElBQUksUUFBUTtBQUFBLFlBQzFCLFNBQVMsSUFBSSxRQUFRO0FBQUEsVUFDdkI7QUFBQSxVQUNBLFNBQVMsSUFBSTtBQUFBLFVBQ2IsT0FBTyxJQUFJO0FBQUEsVUFDWCxjQUFjLElBQUk7QUFBQSxVQUNsQixlQUFlLElBQUksYUFBYSxNQUFNO0FBQUEsVUFDdEMsZ0JBQWdCLElBQUk7QUFBQSxRQUN0QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLElBQUksSUFBSTtBQUFBLFFBQ25CO0FBQ0EsaUJBQVMsVUFBVTtBQUNuQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsWUFBWSxRQUFnQixVQUEwQjtBQUNwRCxlQUFPLElBQUksWUFBWSxRQUFRLFFBQVE7QUFBQSxNQUN6QztBQUFBLE1BQ0EsYUFBYSxRQUFnQjtBQUMzQixlQUFPLElBQUksYUFBYSxNQUFNO0FBQUEsTUFDaEM7QUFBQSxNQUNBLGVBQWUsTUFBZTtBQUM1QixZQUFJLGtCQUFrQixJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiYnkiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
