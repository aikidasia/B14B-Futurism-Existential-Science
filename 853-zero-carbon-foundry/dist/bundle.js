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

  // ../tmp/pf-build-phaser-shim-3GWcGd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3GWcGd/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/FoundryAudio.ts
  var FoundryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "zero_carbon_foundry_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/foundry_bgm.mp3",
        kiln_hum: "assets/audio/kiln_hum.wav",
        steel_arc: "assets/audio/steel_arc.wav",
        h2_valve: "assets/audio/h2_valve.wav",
        upgrade_chime: "assets/audio/upgrade_chime.wav",
        cash_chime: "assets/audio/cash_chime.wav",
        alert_buzzer: "assets/audio/alert_buzzer.wav",
        ui_click: "assets/audio/ui_click.wav",
        victory_fanfare: "assets/audio/victory_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, volume = 0.7) {
      this.audio.playSfx(key, { volume, jitter: 0.05 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/bays.ts
  var BAY_ORDER = ["cement", "steel", "ammonia", "aviation"];
  var BAYS = {
    cement: {
      id: "cement",
      title: "Cement Kiln Bay",
      shortLabel: "1. CEMENT",
      spriteKey: "bay_cement",
      spritePath: "assets/sprites/bay_cement_sheet_2x1.png",
      accentColor: "#ffaa22",
      smokeOffsetX: 0.22,
      smokeOffsetY: 0.36,
      tiers: [
        {
          tier: 0,
          name: "Portland Limestone Kiln",
          shortName: "Legacy Kiln",
          upgradeCost: 0,
          co2PerBatch: 28,
          h2Required: 0,
          basePayout: 210,
          minQualitySpec: 72,
          baseQuality: 78,
          batchDuration: 4.5,
          chemistryEquation: "CaCO3 + Heat -> CaO (Clinker) + CO2",
          plainExplanation: "Heating limestone rock to make cement clinker releases trapped CO2 gas straight out of the rock\u2014even if the heater used solar power."
        },
        {
          tier: 1,
          name: "Calcined Clay Blend Kiln",
          shortName: "Low-Clinker",
          upgradeCost: 300,
          co2PerBatch: 12,
          h2Required: 10,
          basePayout: 300,
          minQualitySpec: 74,
          baseQuality: 84,
          batchDuration: 4.2,
          chemistryEquation: "Clay + Reduced Clinker + H2 Heat -> Strong Cement",
          plainExplanation: "Swapping half the limestone clinker for heat-treated clay cuts chemical CO2 more than in half while keeping bridges strong."
        },
        {
          tier: 2,
          name: "Zero-Carbon Mineral Kiln",
          shortName: "Zero-CO2 Kiln",
          upgradeCost: 500,
          co2PerBatch: 0,
          h2Required: 16,
          basePayout: 420,
          minQualitySpec: 76,
          baseQuality: 92,
          batchDuration: 4,
          chemistryEquation: "Captured CO2 + Green H2 Heat -> Mineral Concrete (0 CO2)",
          plainExplanation: "Uses green hydrogen for 1,450\xB0C heat and locks captured CO2 into solid stone minerals\u2014eliminating direct chemical CO2!"
        }
      ]
    },
    steel: {
      id: "steel",
      title: "Steel Smelter Bay",
      shortLabel: "2. STEEL",
      spriteKey: "bay_steel",
      spritePath: "assets/sprites/bay_steel_sheet_2x1.png",
      accentColor: "#55ddff",
      smokeOffsetX: -0.15,
      smokeOffsetY: 0.56,
      tiers: [
        {
          tier: 0,
          name: "Coal Blast Furnace",
          shortName: "Blast Furnace",
          upgradeCost: 0,
          co2PerBatch: 34,
          h2Required: 0,
          basePayout: 250,
          minQualitySpec: 75,
          baseQuality: 80,
          batchDuration: 5,
          chemistryEquation: "Fe2O3 (Iron Ore) + C (Coal) -> Fe (Steel) + CO2",
          plainExplanation: "Iron ore is rusty rock. Traditional smelters use carbon from coal to pull oxygen away from the iron, which chemically creates huge CO2 clouds."
        },
        {
          tier: 1,
          name: "Electric Arc Scrap Smelter",
          shortName: "Arc Smelter",
          upgradeCost: 360,
          co2PerBatch: 14,
          h2Required: 12,
          basePayout: 360,
          minQualitySpec: 76,
          baseQuality: 85,
          batchDuration: 4.6,
          chemistryEquation: "Recycled Steel + Electric Arc + Partial H2 -> Steel",
          plainExplanation: "Giant lightning-like electric arcs melt recycled steel, cutting coal use sharply while blending in clean iron."
        },
        {
          tier: 2,
          name: "Green H2 DRI + Electric Arc",
          shortName: "H2 DRI Steel",
          upgradeCost: 580,
          co2PerBatch: 0,
          h2Required: 22,
          basePayout: 500,
          minQualitySpec: 78,
          baseQuality: 94,
          batchDuration: 4.3,
          chemistryEquation: "Fe2O3 + 3 H2 -> 2 Fe (Pure Steel) + 3 H2O (Steam!)",
          plainExplanation: "Green hydrogen strips oxygen from iron ore instead of coal\u2014so the exhaust pipe releases pure water vapor instead of CO2!"
        }
      ]
    },
    ammonia: {
      id: "ammonia",
      title: "Ammonia Reactor Bay",
      shortLabel: "3. AMMONIA",
      spriteKey: "bay_ammonia",
      spritePath: "assets/sprites/bay_ammonia_sheet_2x1.png",
      accentColor: "#22ff88",
      smokeOffsetX: 0,
      smokeOffsetY: 0.38,
      tiers: [
        {
          tier: 0,
          name: "Fossil Haber-Bosch Plant",
          shortName: "Fossil H-B",
          upgradeCost: 0,
          co2PerBatch: 24,
          h2Required: 0,
          basePayout: 225,
          minQualitySpec: 72,
          baseQuality: 79,
          batchDuration: 4.5,
          chemistryEquation: "CH4 (Gas) + H2O + N2 -> NH3 (Fertilizer) + CO2",
          plainExplanation: "Ammonia fertilizer feeds half the world, but classic Haber-Bosch plants pull hydrogen from natural gas, dumping CO2 into the sky."
        },
        {
          tier: 1,
          name: "Hybrid Electrolysis Reactor",
          shortName: "Hybrid Feed",
          upgradeCost: 340,
          co2PerBatch: 10,
          h2Required: 14,
          basePayout: 330,
          minQualitySpec: 74,
          baseQuality: 86,
          batchDuration: 4.3,
          chemistryEquation: "Air N2 + Blended Green H2 -> Low-Carbon NH3",
          plainExplanation: "Replaces more than half of fossil natural gas with clean hydrogen from renewable electrolysis."
        },
        {
          tier: 2,
          name: "100% Green-H2 Ammonia Plant",
          shortName: "Green NH3",
          upgradeCost: 540,
          co2PerBatch: 0,
          h2Required: 24,
          basePayout: 460,
          minQualitySpec: 76,
          baseQuality: 93,
          batchDuration: 4,
          chemistryEquation: "N2 (Air) + 3 H2 (Green) -> 2 NH3 (Zero-CO2 Fertilizer)",
          plainExplanation: "Combines nitrogen from fresh air with green hydrogen from split water\u2014producing clean crop fertilizer with zero CO2!"
        }
      ]
    },
    aviation: {
      id: "aviation",
      title: "Aviation & Heavy Fuel Bay",
      shortLabel: "4. E-FUEL",
      spriteKey: "bay_aviation",
      spritePath: "assets/sprites/bay_aviation_sheet_2x1.png",
      accentColor: "#c084fc",
      smokeOffsetX: 0.1,
      smokeOffsetY: 0.62,
      tiers: [
        {
          tier: 0,
          name: "Crude Oil Distillation Tower",
          shortName: "Fossil Jet Fuel",
          upgradeCost: 0,
          co2PerBatch: 30,
          h2Required: 0,
          basePayout: 240,
          minQualitySpec: 76,
          baseQuality: 81,
          batchDuration: 5,
          chemistryEquation: "Crude Oil -> Kerosene Jet Fuel -> New Fossil CO2",
          plainExplanation: "Batteries are too heavy for cross-ocean airplanes, so jets burn dense liquid fuel refined from underground crude oil."
        },
        {
          tier: 1,
          name: "Bio-Synthetic Fuel Blender",
          shortName: "Bio-Syn Blend",
          upgradeCost: 390,
          co2PerBatch: 12,
          h2Required: 16,
          basePayout: 365,
          minQualitySpec: 77,
          baseQuality: 86,
          batchDuration: 4.7,
          chemistryEquation: "Waste Carbon + Green H2 -> Sustainable Jet Blend",
          plainExplanation: "Blends recycled waste-carbon fuel with clean hydrogen to slash net aviation emissions."
        },
        {
          tier: 2,
          name: "Direct-Air-Capture e-Fuel",
          shortName: "Clean e-Fuel",
          upgradeCost: 620,
          co2PerBatch: 0,
          h2Required: 26,
          basePayout: 530,
          minQualitySpec: 78,
          baseQuality: 94,
          batchDuration: 4.4,
          chemistryEquation: "Air CO2 + Green H2 -> Drop-In Synthetic Jet Fuel (Net 0)",
          plainExplanation: "Giant fans pull CO2 right out of the air and combine it with green hydrogen to make clean liquid jet fuel in a closed carbon loop!"
        }
      ]
    }
  };
  var LOAN_OFFERS = [
    {
      id: "short_400",
      label: "Bridge Loan ($400)",
      principal: 400,
      interestRate: 0.15,
      withholdRate: 0.3
    },
    {
      id: "short_800",
      label: "Expansion Loan ($800)",
      principal: 800,
      interestRate: 0.18,
      withholdRate: 0.35
    }
  ];
  var SECURITY_TIERS = [
    {
      level: 0,
      name: "Manual Handwheel Valve",
      cost: 0,
      blockChance: 0,
      h2Discount: 0,
      description: "Unprotected intake valve. Rival companies can tamper with pressure at any time."
    },
    {
      level: 1,
      name: "Tamper-Proof Pressure Lock",
      cost: 240,
      blockChance: 0.6,
      h2Discount: 0.05,
      description: "Armored valve housing blocks 60% of rival interference and saves 5% on H2."
    },
    {
      level: 2,
      name: "Automated Cyber-Valve Shield",
      cost: 420,
      blockChance: 0.95,
      h2Discount: 0.12,
      description: "Smart sensors block 95% of rival tampering and cut regional H2 pipeline costs by 12%."
    }
  ];

  // src/scenes/FoundryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var FoundryScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    snap;
    bg;
    pipeGfx;
    fxGfx;
    uiGfx;
    bayVisuals = {};
    valveSprite;
    valveHitZone;
    valveLabel;
    valveX = 0;
    valveY = 0;
    floorY = 0;
    pipeY = 0;
    smokePuffs = [];
    arcBolts = [];
    animClock = 0;
    smokeTimer = 0;
    arcTimer = 0;
    onResizeBound;
    onStateChangeBound;
    onBatchCompleteBound;
    onBayUpgradedBound;
    onSabotageStartBound;
    constructor() {
      super({ key: "FoundryScene" });
    }
    bindSystems(sim, audio) {
      this.sim = sim;
      this.audio = audio;
    }
    preload() {
      this.load.image("foundry_bg", "assets/backgrounds/foundry_bg.png");
      for (const id of BAY_ORDER) {
        const def = BAYS[id];
        this.load.spritesheet(def.spriteKey, def.spritePath, {
          frameWidth: 512,
          frameHeight: 512
        });
      }
      this.load.spritesheet("valve_station", "assets/sprites/valve_station_sheet_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.smokePuffs = [];
      this.arcBolts = [];
      this.animClock = 0;
      this.snap = this.sim.getSnapshot();
      this.bg = this.add.image(0, 0, "foundry_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.pipeGfx = this.add.graphics().setDepth(5);
      for (const id of BAY_ORDER) {
        const def = BAYS[id];
        const sprite = this.add.sprite(0, 0, def.spriteKey, 0).setOrigin(0.5, 1).setDepth(10);
        const hitZone = this.add.zone(0, 0, 160, 180).setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).setDepth(14);
        hitZone.on("pointerdown", () => {
          if (this.snap.screen !== "playing") return;
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("ui_click", 0.5);
          this.sim.selectBay(id);
        });
        const labelText = this.add.text(0, 0, def.shortLabel, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#e6f4f1",
          stroke: "#0b1017",
          strokeThickness: 4
        }).setOrigin(0.5, 0).setDepth(16);
        const co2Badge = this.add.text(0, 0, `${def.tiers[0].co2PerBatch}t CO2`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ffaa44",
          backgroundColor: "rgba(12, 18, 26, 0.84)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0).setDepth(16);
        this.bayVisuals[id] = {
          id,
          sprite,
          hitZone,
          labelText,
          co2Badge,
          x: 0,
          y: 0,
          scale: 0.45
        };
      }
      this.valveSprite = this.add.sprite(0, 0, "valve_station", 0).setOrigin(0.5, 1).setDepth(11);
      this.valveHitZone = this.add.zone(0, 0, 120, 120).setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).setDepth(15);
      this.valveHitZone.on("pointerdown", () => {
        if (this.snap.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        if (this.snap.valveSabotaged) {
          this.sim.clearSabotage();
        } else {
          this.audio.playSfx("h2_valve", 0.5);
          this.sim.emit("toast", "H2 Pipeline Intake Valve nominal. Open Security to upgrade.", "info");
        }
      });
      this.valveLabel = this.add.text(0, 0, "H2 VALVE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#22ff88",
        stroke: "#0b1017",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(16);
      this.fxGfx = this.add.graphics().setDepth(18);
      this.uiGfx = this.add.graphics().setDepth(19);
      this.onStateChangeBound = (snap) => {
        this.snap = snap;
        this.syncSprites();
      };
      this.onBatchCompleteBound = (evt) => this.spawnFloatingPayout(evt);
      this.onBayUpgradedBound = (bayId) => this.spawnUpgradeBurst(bayId);
      this.onSabotageStartBound = () => {
        this.cameras.main.shake(220, 4e-3);
      };
      this.sim.on("stateChange", this.onStateChangeBound);
      this.sim.on("batchComplete", this.onBatchCompleteBound);
      this.sim.on("bayUpgraded", this.onBayUpgradedBound);
      this.sim.on("sabotageStart", this.onSabotageStartBound);
      this.onResizeBound = (size) => {
        this.layout(size.width, size.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.layout(this.scale.width, this.scale.height);
      this.syncSprites();
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onStateChangeBound) this.sim.off("stateChange", this.onStateChangeBound);
        if (this.onBatchCompleteBound) this.sim.off("batchComplete", this.onBatchCompleteBound);
        if (this.onBayUpgradedBound) this.sim.off("bayUpgraded", this.onBayUpgradedBound);
        if (this.onSabotageStartBound) this.sim.off("sabotageStart", this.onSabotageStartBound);
      });
    }
    layout(width, height) {
      const w = Math.max(width, 320);
      const h = Math.max(height, 240);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.46).setScale(bgScale);
      const isShort = h < 480;
      this.floorY = isShort ? h * 0.66 : h * 0.68;
      this.pipeY = isShort ? h * 0.25 : h * 0.26;
      const bayFractions = [0.13, 0.33, 0.53, 0.72];
      const baseBayScale = Math.min(w * 0.22 / 420, h * 0.44 / 340, 0.68);
      const bayScale = Math.max(0.24, baseBayScale);
      BAY_ORDER.forEach((id, idx) => {
        const bv = this.bayVisuals[id];
        bv.x = w * bayFractions[idx];
        bv.y = this.floorY;
        bv.scale = bayScale;
        bv.sprite.setPosition(bv.x, bv.y).setScale(bayScale);
        bv.hitZone.setPosition(bv.x, bv.y).setSize(420 * bayScale, 320 * bayScale);
        bv.labelText.setPosition(bv.x, bv.y + 8).setFontSize(isShort ? "11px" : "13px");
        bv.co2Badge.setPosition(bv.x, bv.y + (isShort ? 23 : 27)).setFontSize(isShort ? "10px" : "11px");
      });
      this.valveX = w * 0.89;
      this.valveY = this.floorY;
      const valveScale = Math.max(0.28, Math.min(bayScale * 0.92, 0.54));
      this.valveSprite.setPosition(this.valveX, this.valveY).setScale(valveScale);
      this.valveHitZone.setPosition(this.valveX, this.valveY).setSize(260 * valveScale, 220 * valveScale);
      this.valveLabel.setPosition(this.valveX, this.valveY + 8).setFontSize(isShort ? "10px" : "12px");
    }
    syncSprites() {
      if (!this.snap) return;
      for (const id of BAY_ORDER) {
        const bv = this.bayVisuals[id];
        const state = this.snap.bays[id];
        if (!bv || !state) continue;
        const frame = state.tier >= 1 ? 1 : 0;
        if (bv.sprite.frame.name !== String(frame)) {
          bv.sprite.setFrame(frame);
        }
        const spec = BAYS[id].tiers[state.tier];
        if (spec.co2PerBatch === 0) {
          bv.co2Badge.setText("0t CO2 \u2713").setColor("#22ff88");
        } else {
          bv.co2Badge.setText(`${spec.co2PerBatch}t CO2`).setColor(state.tier === 1 ? "#ffd166" : "#ff8a5b");
        }
      }
      if (this.valveSprite) {
        const vFrame = this.snap.securityLevel >= 1 ? 1 : 0;
        if (this.valveSprite.frame.name !== String(vFrame)) {
          this.valveSprite.setFrame(vFrame);
        }
        if (this.snap.valveSabotaged) {
          this.valveLabel.setText("TAP TO PURGE!").setColor("#ff4d6d");
        } else {
          this.valveLabel.setText(this.snap.securityLevel === 2 ? "SHIELDED H2" : "H2 VALVE").setColor("#22ff88");
        }
      }
    }
    spawnFloatingPayout(evt) {
      const bv = this.bayVisuals[evt.bayId];
      if (!bv) return;
      const text = evt.subpar ? `SUBPAR ${evt.quality}%
+$${evt.netPayout}` : `+$${evt.netPayout} (${evt.quality}%)`;
      const color = evt.subpar ? "#ff7b54" : evt.co2Emitted === 0 ? "#22ff88" : "#ffd166";
      const floater = this.add.text(bv.x, bv.y - 120 * bv.scale, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        align: "center",
        stroke: "#090e14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.tweens.add({
        targets: floater,
        y: floater.y - 54,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.easeOut",
        onComplete: () => floater.destroy()
      });
    }
    spawnUpgradeBurst(bayId) {
      const bv = this.bayVisuals[bayId];
      if (!bv) return;
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16;
        this.smokePuffs.push({
          x: bv.x + Math.cos(ang) * 28,
          y: bv.y - 60 * bv.scale + Math.sin(ang) * 18,
          vx: Math.cos(ang) * (40 + i % 3 * 18),
          vy: Math.sin(ang) * 28 - 25,
          radius: 6 + i % 4 * 2,
          alpha: 0.95,
          life: 0,
          maxLife: 0.85,
          color: 2293640
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animClock += dt;
      this.sim.step(dt);
      this.smokeTimer += dt;
      if (this.smokeTimer >= 0.22) {
        this.smokeTimer = 0;
        this.spawnAmbientSmoke();
      }
      this.arcTimer += dt;
      if (this.arcTimer >= 0.14) {
        this.arcTimer = 0;
        this.spawnArcBolts();
      }
      this.updateParticles(dt);
      this.drawPipelines();
      this.drawWorldOverlays();
    }
    spawnAmbientSmoke() {
      for (const id of BAY_ORDER) {
        const bv = this.bayVisuals[id];
        const st = this.snap.bays[id];
        if (!bv || !st) continue;
        if (!st.running && Math.random() > 0.32) continue;
        const def = BAYS[id];
        const sx = bv.x + def.smokeOffsetX * 360 * bv.scale;
        const sy = bv.y - def.smokeOffsetY * 440 * bv.scale;
        const isZero = st.tier === 2;
        const isMid = st.tier === 1;
        const color = isZero ? 11010027 : isMid ? 10466248 : 5660525;
        this.smokePuffs.push({
          x: sx + (Math.random() - 0.5) * 10,
          y: sy,
          vx: 8 + Math.random() * 10,
          vy: -(24 + Math.random() * 22),
          radius: (isZero ? 5 : 8) + Math.random() * 6,
          alpha: st.running ? 0.65 : 0.35,
          life: 0,
          maxLife: isZero ? 1.15 : 1.7,
          color
        });
      }
    }
    spawnArcBolts() {
      for (const id of BAY_ORDER) {
        const bv = this.bayVisuals[id];
        const st = this.snap.bays[id];
        if (!bv || !st || !st.running) continue;
        if (id === "steel" || st.tier >= 1) {
          this.arcBolts.push({
            x: bv.x + (Math.random() - 0.5) * 70 * bv.scale,
            y: bv.y - (50 + Math.random() * 90) * bv.scale,
            life: 0,
            maxLife: 0.16,
            color: st.tier === 2 ? 2293640 : id === "steel" ? 10088191 : 16755234,
            seed: Math.random() * 100
          });
        }
      }
    }
    updateParticles(dt) {
      this.fxGfx.clear();
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const p = this.smokePuffs[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.smokePuffs.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += 7 * dt;
        const t = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, p.alpha * t);
        this.fxGfx.fillCircle(p.x, p.y, p.radius);
      }
      for (let i = this.arcBolts.length - 1; i >= 0; i--) {
        const b = this.arcBolts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.arcBolts.splice(i, 1);
          continue;
        }
        const alpha = 1 - b.life / b.maxLife;
        this.fxGfx.lineStyle(2.5, b.color, alpha);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(b.x - 14, b.y - 10);
        this.fxGfx.lineTo(b.x - 3, b.y + 4);
        this.fxGfx.lineTo(b.x + 5, b.y - 6);
        this.fxGfx.lineTo(b.x + 16, b.y + 8);
        this.fxGfx.strokePath();
      }
    }
    drawPipelines() {
      this.pipeGfx.clear();
      const leftX = this.bayVisuals.cement.x;
      const rightX = this.valveX;
      const sabotaged = this.snap.valveSabotaged;
      const pipeColor = sabotaged ? Math.sin(this.animClock * 14) > 0 ? 16731501 : 16755234 : 2293640;
      this.pipeGfx.lineStyle(10, 1450542, 0.95);
      this.pipeGfx.beginPath();
      this.pipeGfx.moveTo(leftX, this.pipeY);
      this.pipeGfx.lineTo(rightX, this.pipeY);
      this.pipeGfx.lineTo(rightX, this.valveY - 40);
      this.pipeGfx.strokePath();
      const hasH2 = this.snap.h2Stock > 0;
      this.pipeGfx.lineStyle(3.5, pipeColor, hasH2 ? 0.85 : 0.25);
      this.pipeGfx.beginPath();
      this.pipeGfx.moveTo(leftX, this.pipeY);
      this.pipeGfx.lineTo(rightX, this.pipeY);
      this.pipeGfx.lineTo(rightX, this.valveY - 40);
      this.pipeGfx.strokePath();
      for (const id of BAY_ORDER) {
        const bv = this.bayVisuals[id];
        const st = this.snap.bays[id];
        const activeFeed = st.tier >= 1;
        this.pipeGfx.lineStyle(6, 1450542, 0.85);
        this.pipeGfx.lineBetween(bv.x, this.pipeY, bv.x, bv.y - 110 * bv.scale);
        if (activeFeed) {
          this.pipeGfx.lineStyle(2.5, pipeColor, st.running ? 0.95 : 0.55);
          this.pipeGfx.lineBetween(bv.x, this.pipeY, bv.x, bv.y - 110 * bv.scale);
        }
      }
      if (hasH2 && !sabotaged) {
        const span = Math.max(10, rightX - leftX);
        for (let i = 0; i < 6; i++) {
          const phase = ((this.animClock * 0.26 + i / 6) % 1 + 1) % 1;
          const px = rightX - phase * span;
          this.pipeGfx.fillStyle(10092492, 0.95);
          this.pipeGfx.fillCircle(px, this.pipeY, 4.2);
        }
      }
    }
    drawWorldOverlays() {
      this.uiGfx.clear();
      this.uiGfx.lineStyle(2, 2834774, 0.85);
      this.uiGfx.lineBetween(16, this.floorY + 2, this.scale.width - 16, this.floorY + 2);
      for (const id of BAY_ORDER) {
        const bv = this.bayVisuals[id];
        const st = this.snap.bays[id];
        const isSelected = this.snap.selectedBay === id && this.snap.screen === "playing";
        if (isSelected) {
          const bw = Math.max(92, 310 * bv.scale);
          this.uiGfx.lineStyle(2.5, 2293640, 0.95);
          this.uiGfx.strokeRoundedRect(bv.x - bw * 0.5, this.floorY - 4, bw, 48, 8);
        }
        if (st.running) {
          const barW = Math.max(76, 230 * bv.scale);
          const barH = 8;
          const bx = bv.x - barW * 0.5;
          const by = bv.y - 235 * bv.scale;
          this.uiGfx.fillStyle(725530, 0.9);
          this.uiGfx.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
          const fillCol = st.activeH2Shortage || st.activeSabotageHit ? 16743252 : st.tier === 2 ? 2293640 : 16755234;
          this.uiGfx.fillStyle(fillCol, 1);
          this.uiGfx.fillRoundedRect(bx, by, Math.max(4, barW * st.progress), barH, 3);
        }
      }
      if (this.snap.valveSabotaged) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 10);
        this.uiGfx.lineStyle(3, 16731501, 0.45 + 0.5 * pulse);
        this.uiGfx.strokeCircle(this.valveX, this.valveY - 44, 42 + pulse * 14);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      step: 1,
      title: "Welcome, Decarbonization Engineer!",
      body: "Solar panels and electric cars clean up power and roads\u2014but Cement, Steel, Ammonia Fertilizer, and Jet Fuel release massive CO2 directly from chemical reactions! Your mission: upgrade all 4 foundry bays to 0t Chemical CO2."
    },
    {
      step: 2,
      title: "Run Batches & Meet Quality Specs",
      body: "Select any bay on the foundry floor (or press 1\u20134) and click RUN BATCH to earn Capital ($). Watch the Structural Strength Spec: if a batch falls below spec, funding rewards are cut in half!"
    },
    {
      step: 3,
      title: "Upgrade with Green Hydrogen (H2)",
      body: "Upgrading kilns and smelters eliminates chemical CO2, but clean chemistry needs Green Hydrogen (H2). Open the H2 Market to buy H2 when solar/wind surpluses make prices cheap!"
    },
    {
      step: 4,
      title: "Loans & Pipeline Security",
      body: "If H2 prices spike, you can take a Short-Term Bank Loan (with interest repaid from future payouts). Watch the Pipeline Intake Valve on the right\u2014fossil rivals may tamper with it unless you install Security Upgrades!"
    }
  ];
  var CONCEPT_POPUPS = {
    chemical_co2: {
      id: "chemical_co2",
      badge: "CHEMISTRY ALERT",
      title: "Why Electricity Alone Isn\u2019t Enough",
      summary: "Your first legacy batch emitted direct chemical CO2! Making cement heats limestone rock (releasing CO2 from the stone), and blast-furnace steel uses coal carbon to strip oxygen from iron ore.",
      realWorldLink: "Together, cement, steel, chemicals, and heavy transport create nearly 30% of global greenhouse emissions.",
      tip: "Save up Capital ($) to upgrade this bay to clean chemistry\u2014you will eliminate its chemical CO2!"
    },
    subpar_quality: {
      id: "subpar_quality",
      badge: "SPEC WARNING",
      title: "Subpar Batch Quality Cut Your Funding!",
      summary: "That batch fell below the minimum Structural Strength Spec! Weak concrete can crack bridges and impure steel fails safety tests, so buyers paid a reduced reward.",
      realWorldLink: "Real engineers test every batch of concrete and steel for strength before certifying it for buildings or airplanes.",
      tip: "Use Standard or Precision Spec mode, keep your H2 tank stocked, and clear any valve tampering before running batches."
    },
    h2_market: {
      id: "h2_market",
      badge: "ENERGY MARKET",
      title: "Green Hydrogen Pipeline Market",
      summary: "Green Hydrogen (H2) is made by splitting water (H2O) with renewable wind and solar electricity. Because sunny and windy hours change, pipeline H2 prices rise and fall!",
      realWorldLink: "Industrial plants store extra green hydrogen in high-pressure tanks during cheap renewable surpluses.",
      tip: "Buy extra H2 when the market shows SURPLUS (green) and avoid big buys during PRICE SPIKES (amber/red)!"
    },
    bank_loan: {
      id: "bank_loan",
      badge: "FINANCE 101",
      title: "Short-Term Bank Loans & Interest",
      summary: "A short-term loan gives you instant cash to buy H2 during a price spike or finish a key upgrade\u2014but you pay back the principal PLUS interest.",
      realWorldLink: "While a loan is unpaid, 30%\u201335% of every future batch payout is automatically withheld until the balance reaches $0.",
      tip: "Only borrow what you need to unlock higher-paying clean bays, then repay early when you have extra cash!"
    },
    rival_valve: {
      id: "rival_valve",
      badge: "PIPELINE ALERT!",
      title: "Rival Interference at the Intake Valve!",
      summary: "A rival fossil-fuel conglomerate tampered with your H2 Pipeline Intake Valve! Low hydrogen pressure will ruin batch strength specs and raise H2 delivery costs.",
      realWorldLink: "Real industrial infrastructure uses armored physical locks and automated pressure sensors to protect clean-energy pipelines.",
      tip: "Click the flashing Valve Station (or PURGE VALVE) right away, and install Security Upgrades to block future attacks!"
    },
    clean_upgrade: {
      id: "clean_upgrade",
      badge: "CLEAN TECH UNLOCKED",
      title: "Zero-Carbon Chemistry Online!",
      summary: "Awesome engineering! Upgrading this bay replaced dirty fossil reactions with clean industrial chemistry\u2014cutting CO2 emissions and boosting batch funding rewards.",
      realWorldLink: "Keep your Green Hydrogen tank supplied so your upgraded reactors run at peak structural strength.",
      tip: "Upgrade all 4 bays to Tier 2 (0t CO2) to achieve Zero-Carbon Foundry Certification!"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Direct Chemical CO2",
      simpleMeaning: "Carbon dioxide created directly by a chemical reaction (like baking limestone or melting iron ore with coal), not just from burning fuel for electricity.",
      whyItMatters: "Even 100% solar electricity cannot stop chemical CO2\u2014we have to redesign the chemical recipe itself."
    },
    {
      term: "Clinker (Portland Cement)",
      simpleMeaning: "Hard, marble-sized nodules made by baking crushed limestone in a 1,450\xB0C kiln, then ground into gray cement powder.",
      whyItMatters: "Making clinker causes ~8% of global CO2. Low-clinker clay blends and mineral curing slash those emissions."
    },
    {
      term: "Green Hydrogen (H2)",
      simpleMeaning: "Clean hydrogen gas made by using renewable wind or solar electricity to split water (H2O) into hydrogen and oxygen.",
      whyItMatters: "Green H2 can replace coal in steelmaking, replace natural gas in fertilizer, and help synthesize clean jet fuel."
    },
    {
      term: "DRI & Electric Arc Furnace",
      simpleMeaning: "Direct Reduced Iron (DRI) uses green hydrogen to strip oxygen from iron ore (making steam instead of CO2), then an Electric Arc Furnace melts it into strong steel.",
      whyItMatters: "Replaces coal blast furnaces and cuts steelmaking CO2 by over 95%."
    },
    {
      term: "Haber-Bosch Ammonia",
      simpleMeaning: "The industrial process that combines nitrogen from air with hydrogen under high pressure to make ammonia (NH3) crop fertilizer.",
      whyItMatters: "Switching its hydrogen source from natural gas to green hydrogen feeds the world without fossil emissions."
    },
    {
      term: "Synthetic e-Fuel",
      simpleMeaning: "Liquid aviation fuel built by combining CO2 captured from the air with green hydrogen.",
      whyItMatters: "Lets long-distance airplanes fly using existing engines in a closed carbon loop."
    },
    {
      term: "Structural Strength Spec",
      simpleMeaning: "The minimum safety and durability score required for concrete, steel, fertilizer, or jet fuel before customers will pay full price.",
      whyItMatters: "Cutting corners or running out of H2 makes weak batches that earn reduced funding."
    },
    {
      term: "Loan Interest",
      simpleMeaning: "The extra fee charged by a bank for borrowing money now and paying it back later.",
      whyItMatters: "Smart loans help survive price spikes, but unpaid debt takes a bite out of every future payout."
    }
  ];

  // src/state/FoundrySim.ts
  var FoundrySim = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    capital = 440;
    h2Stock = 45;
    h2TankLevel = 0;
    h2Capacity = 120;
    h2Price = 7;
    marketPhase = "normal";
    marketHistory = [8, 7, 6, 7, 8, 7];
    marketTimer = 9;
    marketTickIndex = 0;
    loanBalance = 0;
    loansTaken = 0;
    securityLevel = 0;
    valveSabotaged = false;
    valveSabotageTimer = 0;
    nextSabotageCooldown = 26;
    totalCo2Emitted = 0;
    qualitySum = 0;
    batchesCompleted = 0;
    cycleTime = 0;
    score = 0;
    selectedBay = "cement";
    tutorialActive = false;
    tutorialStep = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    activePopup = null;
    sandboxAfterVictory = false;
    bays;
    constructor() {
      super();
      this.bays = this.createInitialBays();
    }
    createInitialBays() {
      const out = {};
      for (const id of BAY_ORDER) {
        out[id] = {
          id,
          tier: 0,
          qualityMode: "standard",
          running: false,
          progress: 0,
          elapsed: 0,
          duration: BAYS[id].tiers[0].batchDuration,
          lastQuality: BAYS[id].tiers[0].baseQuality,
          lastPayout: 0,
          lastSubpar: false,
          batchesCompleted: 0,
          activeH2Shortage: false,
          activeSabotageHit: false
        };
      }
      return out;
    }
    reset(toScreen = "playing", showTutorial = true) {
      this.screen = toScreen;
      this.paused = false;
      this.capital = 440;
      this.h2Stock = 45;
      this.h2TankLevel = 0;
      this.h2Capacity = 120;
      this.h2Price = 7;
      this.marketPhase = "normal";
      this.marketHistory = [8, 7, 6, 7, 8, 7];
      this.marketTimer = 9;
      this.marketTickIndex = 0;
      this.loanBalance = 0;
      this.loansTaken = 0;
      this.securityLevel = 0;
      this.valveSabotaged = false;
      this.valveSabotageTimer = 0;
      this.nextSabotageCooldown = 26;
      this.totalCo2Emitted = 0;
      this.qualitySum = 0;
      this.batchesCompleted = 0;
      this.cycleTime = 0;
      this.score = 0;
      this.selectedBay = "cement";
      this.bays = this.createInitialBays();
      this.seenConcepts.clear();
      this.activePopup = null;
      this.sandboxAfterVictory = false;
      this.tutorialActive = toScreen === "playing" && showTutorial;
      this.tutorialStep = 0;
      this.emitState();
    }
    startGame(showTutorial = true) {
      this.reset("playing", showTutorial);
    }
    continueSandbox() {
      if (this.screen === "victory") {
        this.sandboxAfterVictory = true;
        this.screen = "playing";
        this.emitState();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    isPaused() {
      return this.paused || this.tutorialActive || this.activePopup !== null || this.screen !== "playing";
    }
    getInitialCo2PerCycle() {
      return BAY_ORDER.reduce((sum, id) => sum + BAYS[id].tiers[0].co2PerBatch, 0);
    }
    getTotalCo2PerCycle() {
      return BAY_ORDER.reduce((sum, id) => sum + BAYS[id].tiers[this.bays[id].tier].co2PerBatch, 0);
    }
    getSnapshot() {
      const initialCo2 = this.getInitialCo2PerCycle();
      const currentCo2 = this.getTotalCo2PerCycle();
      const reductionPct = Math.round((initialCo2 - currentCo2) / initialCo2 * 100);
      const avgQuality = this.batchesCompleted > 0 ? Math.round(this.qualitySum / this.batchesCompleted) : 85;
      const bayCopy = {};
      for (const id of BAY_ORDER) {
        bayCopy[id] = { ...this.bays[id] };
      }
      const bayIdx = BAY_ORDER.indexOf(this.selectedBay);
      return {
        screen: this.screen,
        score: this.score,
        lives: this.screen === "gameover" ? 0 : 1,
        capital: Math.round(this.capital),
        h2Stock: Math.round(this.h2Stock),
        h2Capacity: this.h2Capacity,
        h2TankLevel: this.h2TankLevel,
        h2Price: this.h2Price,
        marketPhase: this.marketPhase,
        marketHistory: [...this.marketHistory],
        loanBalance: Math.round(this.loanBalance),
        loansTaken: this.loansTaken,
        securityLevel: this.securityLevel,
        valveSabotaged: this.valveSabotaged,
        valveSabotageTimer: Math.round(this.valveSabotageTimer),
        totalCo2PerCycle: currentCo2,
        initialCo2PerCycle: initialCo2,
        co2ReductionPct: reductionPct,
        totalCo2Emitted: Math.round(this.totalCo2Emitted),
        avgQuality,
        batchesCompleted: this.batchesCompleted,
        cycleTime: Number(this.cycleTime.toFixed(2)),
        selectedBay: this.selectedBay,
        bays: bayCopy,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        activePopup: this.activePopup,
        player: {
          x: bayIdx * 220 + 180,
          y: 420,
          selectedBay: this.selectedBay,
          capital: Math.round(this.capital),
          h2Stock: Math.round(this.h2Stock)
        }
      };
    }
    emitState() {
      this.emit("stateChange", this.getSnapshot());
    }
    triggerConcept(id) {
      if (this.seenConcepts.has(id) || this.screen !== "playing") return;
      this.seenConcepts.add(id);
      this.activePopup = CONCEPT_POPUPS[id];
      this.emitState();
    }
    dismissPopup() {
      if (this.activePopup) {
        this.activePopup = null;
        this.emitState();
      }
    }
    nextTutorialStep() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
      } else {
        this.tutorialActive = false;
      }
      this.emitState();
    }
    skipTutorial() {
      if (this.tutorialActive) {
        this.tutorialActive = false;
        this.emitState();
      }
    }
    selectBay(bayId) {
      this.selectedBay = bayId;
      this.emitState();
    }
    setQualityMode(bayId, mode) {
      const bay = this.bays[bayId];
      if (bay.running) return;
      bay.qualityMode = mode;
      this.emitState();
    }
    getEffectiveH2UnitPrice() {
      const discount = SECURITY_TIERS[this.securityLevel].h2Discount;
      const sabotageSurcharge = this.valveSabotaged ? 1.25 : 1;
      return Math.max(3, Math.round(this.h2Price * (1 - discount) * sabotageSurcharge));
    }
    runBatch(bayId = this.selectedBay) {
      if (this.screen !== "playing") return false;
      const bay = this.bays[bayId];
      if (bay.running) return false;
      const spec = BAYS[bayId].tiers[bay.tier];
      const catalystCost = bay.qualityMode === "precision" ? 30 : 0;
      if (catalystCost > 0 && this.capital < catalystCost) {
        this.emit("toast", `Need $${catalystCost} for Precision Spec catalyst!`, "warn");
        return false;
      }
      this.capital -= catalystCost;
      let h2Shortage = false;
      if (spec.h2Required > 0) {
        if (this.h2Stock >= spec.h2Required) {
          this.h2Stock -= spec.h2Required;
        } else {
          this.h2Stock = 0;
          h2Shortage = true;
          this.emit("toast", `${BAYS[bayId].title}: Low H2! Batch quality will suffer.`, "warn");
        }
      }
      const durationMult = bay.qualityMode === "rush" ? 0.78 : bay.qualityMode === "precision" ? 1.15 : 1;
      bay.running = true;
      bay.elapsed = 0;
      bay.progress = 0;
      bay.duration = Number((spec.batchDuration * durationMult).toFixed(2));
      bay.activeH2Shortage = h2Shortage;
      bay.activeSabotageHit = this.valveSabotaged && spec.h2Required > 0;
      this.emit("batchStart", bayId, bay.tier);
      this.emitState();
      return true;
    }
    runAllReadyBatches() {
      let count = 0;
      for (const id of BAY_ORDER) {
        if (!this.bays[id].running && this.runBatch(id)) {
          count += 1;
        }
      }
      return count;
    }
    upgradeBay(bayId = this.selectedBay) {
      if (this.screen !== "playing") return false;
      const bay = this.bays[bayId];
      if (bay.tier >= 2) return false;
      const nextTier = bay.tier + 1;
      const nextSpec = BAYS[bayId].tiers[nextTier];
      if (this.capital < nextSpec.upgradeCost) {
        this.emit("toast", `Need $${nextSpec.upgradeCost} to install ${nextSpec.shortName}.`, "warn");
        return false;
      }
      this.capital -= nextSpec.upgradeCost;
      bay.tier = nextTier;
      this.score += nextTier === 2 ? 600 : 300;
      this.emit("bayUpgraded", bayId, nextTier);
      this.emit(
        "toast",
        `${BAYS[bayId].title} upgraded to ${nextSpec.name}!`,
        "good"
      );
      if (!this.seenConcepts.has("clean_upgrade")) {
        this.triggerConcept("clean_upgrade");
      }
      this.checkVictory();
      this.emitState();
      return true;
    }
    buyH2(kg) {
      if (this.screen !== "playing" || kg <= 0) return false;
      const space = this.h2Capacity - this.h2Stock;
      const actualKg = Math.min(kg, space);
      if (actualKg <= 0) {
        this.emit("toast", "Green H2 tank is already full! Upgrade tank capacity.", "info");
        return false;
      }
      const unitPrice = this.getEffectiveH2UnitPrice();
      const cost = actualKg * unitPrice;
      if (this.capital < cost) {
        this.emit("toast", `Need $${cost} for ${actualKg} kg H2. Consider a short-term loan.`, "warn");
        return false;
      }
      this.capital -= cost;
      this.h2Stock += actualKg;
      this.emit("h2Purchased", actualKg, cost);
      this.emit("toast", `Purchased +${actualKg} kg Green H2 for $${cost}.`, "good");
      this.emitState();
      return true;
    }
    upgradeH2Tank() {
      if (this.screen !== "playing" || this.h2TankLevel >= 2) return false;
      const cost = this.h2TankLevel === 0 ? 220 : 360;
      if (this.capital < cost) {
        this.emit("toast", `Need $${cost} to expand H2 storage tank.`, "warn");
        return false;
      }
      this.capital -= cost;
      this.h2TankLevel += 1;
      this.h2Capacity += 120;
      this.score += 150;
      this.emit("toast", `H2 Storage Tank expanded to ${this.h2Capacity} kg!`, "good");
      this.emitState();
      return true;
    }
    takeLoan(principal) {
      if (this.screen !== "playing") return false;
      if (this.loanBalance >= 1400) {
        this.emit("toast", "Maximum bank credit limit reached! Repay debt first.", "alert");
        return false;
      }
      const offer = LOAN_OFFERS.find((l) => l.principal === principal) ?? LOAN_OFFERS[0];
      const totalOwed = Math.round(offer.principal * (1 + offer.interestRate));
      this.capital += offer.principal;
      this.loanBalance += totalOwed;
      this.loansTaken += 1;
      this.emit("loanTaken", offer.principal, totalOwed);
      this.emit(
        "toast",
        `+$${offer.principal} Loan received! $${totalOwed} owed (with interest).`,
        "info"
      );
      this.triggerConcept("bank_loan");
      this.emitState();
      return true;
    }
    repayLoan(amount) {
      if (this.screen !== "playing" || this.loanBalance <= 0) return false;
      const pay = Math.min(amount, this.loanBalance, this.capital);
      if (pay <= 0) return false;
      this.capital -= pay;
      this.loanBalance -= pay;
      this.emit("loanRepaid", pay, this.loanBalance);
      this.emit(
        "toast",
        this.loanBalance === 0 ? `Loan fully repaid! Future payouts restored to 100%.` : `Repaid $${pay} toward loan ($${this.loanBalance} remaining).`,
        "good"
      );
      this.emitState();
      return true;
    }
    upgradeSecurity() {
      if (this.screen !== "playing" || this.securityLevel >= 2) return false;
      const nextLevel = this.securityLevel + 1;
      const spec = SECURITY_TIERS[nextLevel];
      if (this.capital < spec.cost) {
        this.emit("toast", `Need $${spec.cost} for ${spec.name}.`, "warn");
        return false;
      }
      this.capital -= spec.cost;
      this.securityLevel = nextLevel;
      this.score += 250;
      if (this.valveSabotaged) {
        this.valveSabotaged = false;
        this.valveSabotageTimer = 0;
      }
      this.emit("securityUpgraded", nextLevel);
      this.emit("toast", `Installed ${spec.name}! Pipeline protected.`, "good");
      this.emitState();
      return true;
    }
    clearSabotage() {
      if (!this.valveSabotaged) return false;
      this.valveSabotaged = false;
      this.valveSabotageTimer = 0;
      this.score += 80;
      this.emit("sabotageCleared");
      this.emit("toast", "Pipeline intake valve purged and pressure restored!", "good");
      this.emitState();
      return true;
    }
    triggerSabotageEvent(force = false) {
      if (this.screen !== "playing" || this.valveSabotaged) return;
      const blockChance = SECURITY_TIERS[this.securityLevel].blockChance;
      if (!force && Math.random() < blockChance) {
        this.score += 100;
        this.emit("sabotageBlocked");
        this.emit("toast", "Security Shield blocked a rival valve tampering attempt!", "good");
        this.emitState();
        return;
      }
      this.valveSabotaged = true;
      this.valveSabotageTimer = 0;
      for (const id of BAY_ORDER) {
        const bay = this.bays[id];
        if (bay.running && BAYS[id].tiers[bay.tier].h2Required > 0) {
          bay.activeSabotageHit = true;
        }
      }
      this.emit("sabotageStart");
      this.emit("toast", "ALERT: Rival tampering detected on H2 Pipeline Valve!", "alert");
      this.triggerConcept("rival_valve");
      this.emitState();
    }
    step(dtSeconds, forceDuringOverlay = false) {
      if (this.screen !== "playing") return;
      if (!forceDuringOverlay && this.isPaused()) return;
      const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
      this.cycleTime += dt;
      let dirty = false;
      for (const id of BAY_ORDER) {
        const bay = this.bays[id];
        if (!bay.running) continue;
        bay.elapsed += dt;
        bay.progress = Math.min(1, bay.elapsed / bay.duration);
        dirty = true;
        if (bay.elapsed >= bay.duration) {
          this.completeBatch(id);
        }
      }
      this.marketTimer -= dt;
      if (this.marketTimer <= 0) {
        this.marketTimer = 9.5;
        this.advanceMarket();
        dirty = true;
      }
      const hasCleanTech = BAY_ORDER.some((id) => this.bays[id].tier > 0);
      if (this.valveSabotaged) {
        this.valveSabotageTimer += dt;
        dirty = true;
      } else if (this.batchesCompleted >= 2 || hasCleanTech) {
        this.nextSabotageCooldown -= dt;
        if (this.nextSabotageCooldown <= 0) {
          this.nextSabotageCooldown = 28 + this.marketTickIndex % 3 * 5;
          this.triggerSabotageEvent(false);
          dirty = true;
        }
      }
      if (dirty) {
        this.emitState();
      }
    }
    completeBatch(bayId) {
      const bay = this.bays[bayId];
      const spec = BAYS[bayId].tiers[bay.tier];
      bay.running = false;
      bay.progress = 0;
      bay.elapsed = 0;
      const modeDelta = bay.qualityMode === "precision" ? 10 : bay.qualityMode === "rush" ? -11 : 0;
      const h2Penalty = bay.activeH2Shortage ? -18 : 0;
      const sabotagePenalty = bay.activeSabotageHit ? -16 : 0;
      const jitter = (this.batchesCompleted + BAY_ORDER.indexOf(bayId)) % 5 - 2;
      const quality = Math.max(
        35,
        Math.min(100, Math.round(spec.baseQuality + modeDelta + h2Penalty + sabotagePenalty + jitter))
      );
      const subpar = quality < spec.minQualitySpec;
      let grossPayout = spec.basePayout;
      if (subpar) {
        grossPayout = Math.round(spec.basePayout * 0.52);
      } else if (quality >= spec.minQualitySpec + 12) {
        grossPayout = Math.round(spec.basePayout * 1.15);
      }
      let loanWithheld = 0;
      if (this.loanBalance > 0) {
        const rate = this.loanBalance > 500 ? 0.35 : 0.3;
        loanWithheld = Math.min(this.loanBalance, Math.round(grossPayout * rate));
        this.loanBalance -= loanWithheld;
      }
      const netPayout = grossPayout - loanWithheld;
      this.capital += netPayout;
      this.totalCo2Emitted += spec.co2PerBatch;
      this.qualitySum += quality;
      this.batchesCompleted += 1;
      bay.batchesCompleted += 1;
      bay.lastQuality = quality;
      bay.lastPayout = netPayout;
      bay.lastSubpar = subpar;
      bay.activeH2Shortage = false;
      bay.activeSabotageHit = false;
      const cleanBonus = spec.co2PerBatch === 0 ? 220 : spec.co2PerBatch <= 14 ? 110 : 40;
      this.score += cleanBonus + (subpar ? 0 : Math.round(quality));
      const evt = {
        bayId,
        grossPayout,
        loanWithheld,
        netPayout,
        quality,
        minSpec: spec.minQualitySpec,
        subpar,
        co2Emitted: spec.co2PerBatch
      };
      this.emit("batchComplete", evt);
      if (subpar) {
        this.emit(
          "toast",
          `${BAYS[bayId].shortLabel}: SUBPAR ${quality}% (<${spec.minQualitySpec}% spec)! Reduced payout $${netPayout}.`,
          "warn"
        );
        this.triggerConcept("subpar_quality");
      } else if (loanWithheld > 0) {
        this.emit(
          "toast",
          `${BAYS[bayId].shortLabel}: ${quality}% Spec! +$${netPayout} (-$${loanWithheld} loan repayment).`,
          "good"
        );
      } else {
        this.emit(
          "toast",
          `${BAYS[bayId].shortLabel}: ${quality}% Spec! Earned +$${netPayout}.`,
          "good"
        );
      }
      if (spec.co2PerBatch > 0 && !this.seenConcepts.has("chemical_co2")) {
        this.triggerConcept("chemical_co2");
      }
    }
    advanceMarket() {
      this.marketTickIndex += 1;
      const pattern = ["surplus", "normal", "spike", "normal", "surplus", "spike"];
      const nextPhase = pattern[this.marketTickIndex % pattern.length];
      this.marketPhase = nextPhase;
      if (nextPhase === "surplus") {
        this.h2Price = 4 + this.marketTickIndex % 3;
        this.emit("toast", `Solar/Wind Surplus! Green H2 dropped to $${this.h2Price}/kg.`, "good");
      } else if (nextPhase === "spike") {
        this.h2Price = 12 + this.marketTickIndex % 4;
        this.emit("toast", `Grid Price Spike! Green H2 surged to $${this.h2Price}/kg.`, "warn");
        this.triggerConcept("h2_market");
      } else {
        this.h2Price = 7 + this.marketTickIndex % 3;
      }
      this.marketHistory.push(this.h2Price);
      if (this.marketHistory.length > 12) {
        this.marketHistory.shift();
      }
    }
    checkVictory() {
      if (this.sandboxAfterVictory) return;
      const allZeroCarbon = BAY_ORDER.every((id) => this.bays[id].tier === 2);
      if (allZeroCarbon) {
        this.score += 2500;
        if (this.loanBalance === 0) {
          this.score += 500;
        }
        this.screen = "victory";
        this.activePopup = null;
        this.emit("victory", this.getSnapshot());
      }
    }
  };

  // src/ui/FoundryUI.ts
  var FoundryUI = class {
    sim;
    audio;
    activeModal = "none";
    toastTimer = null;
    titleOverlay;
    hudTop;
    hudBottom;
    modalHost;
    tutorialHost;
    popupHost;
    endOverlay;
    toastEl;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.titleOverlay = this.mustEl("title-overlay");
      this.hudTop = this.mustEl("hud-top");
      this.hudBottom = this.mustEl("hud-bottom");
      this.modalHost = this.mustEl("modal-host");
      this.tutorialHost = this.mustEl("tutorial-host");
      this.popupHost = this.mustEl("popup-host");
      this.endOverlay = this.mustEl("end-overlay");
      this.toastEl = this.mustEl("toast-banner");
      this.bindStaticEvents();
      this.bindSimEvents();
      this.render(this.sim.getSnapshot());
    }
    mustEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    bindStaticEvents() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("upgrade_chime", 0.65);
        this.sim.startGame(true);
      });
      const quickStartBtn = document.getElementById("btn-start-skip-tut");
      quickStartBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("ui_click", 0.6);
        this.sim.startGame(false);
      });
      document.body.addEventListener("click", (e) => {
        const target = e.target?.closest("[data-action]");
        if (!target) return;
        this.audio.unlockAndStartBgm();
        const action = target.dataset.action;
        const val = target.dataset.value ?? "";
        this.handleAction(action ?? "", val);
      });
    }
    bindSimEvents() {
      this.sim.on("stateChange", (snap) => this.render(snap));
      this.sim.on("batchStart", (bayId) => {
        if (bayId === "steel") this.audio.playSfx("steel_arc", 0.65);
        else this.audio.playSfx("kiln_hum", 0.6);
      });
      this.sim.on("batchComplete", (evt) => {
        if (evt.subpar) this.audio.playSfx("alert_buzzer", 0.55);
        else this.audio.playSfx("cash_chime", 0.65);
      });
      this.sim.on("bayUpgraded", () => this.audio.playSfx("upgrade_chime", 0.75));
      this.sim.on("h2Purchased", () => this.audio.playSfx("h2_valve", 0.65));
      this.sim.on("securityUpgraded", () => this.audio.playSfx("upgrade_chime", 0.7));
      this.sim.on("sabotageStart", () => this.audio.playSfx("alert_buzzer", 0.75));
      this.sim.on("sabotageCleared", () => this.audio.playSfx("h2_valve", 0.7));
      this.sim.on("sabotageBlocked", () => this.audio.playSfx("upgrade_chime", 0.55));
      this.sim.on("victory", () => this.audio.playSfx("victory_fanfare", 0.8));
      this.sim.on("toast", (msg, tone) => this.showToast(msg, tone));
    }
    handleAction(action, val) {
      switch (action) {
        case "select-bay":
          this.audio.playSfx("ui_click", 0.45);
          this.sim.selectBay(val);
          break;
        case "run-batch":
          this.sim.runBatch(val ? val : void 0);
          break;
        case "run-all":
          this.audio.playSfx("ui_click", 0.5);
          this.sim.runAllReadyBatches();
          break;
        case "upgrade-bay":
          this.sim.upgradeBay(val ? val : void 0);
          break;
        case "quality-mode":
          this.audio.playSfx("ui_click", 0.45);
          this.sim.setQualityMode(this.sim.getSnapshot().selectedBay, val);
          break;
        case "open-market":
          this.audio.playSfx("ui_click", 0.5);
          this.activeModal = this.activeModal === "market" ? "none" : "market";
          this.render(this.sim.getSnapshot());
          break;
        case "open-glossary":
          this.audio.playSfx("ui_click", 0.5);
          this.activeModal = this.activeModal === "glossary" ? "none" : "glossary";
          this.render(this.sim.getSnapshot());
          break;
        case "close-modal":
          this.audio.playSfx("ui_click", 0.45);
          this.activeModal = "none";
          this.render(this.sim.getSnapshot());
          break;
        case "buy-h2":
          this.sim.buyH2(Number(val));
          break;
        case "upgrade-tank":
          this.sim.upgradeH2Tank();
          break;
        case "take-loan":
          this.sim.takeLoan(Number(val));
          break;
        case "repay-loan":
          this.sim.repayLoan(Number(val));
          break;
        case "upgrade-security":
          this.sim.upgradeSecurity();
          break;
        case "purge-valve":
          this.sim.clearSabotage();
          break;
        case "toggle-mute":
          this.audio.toggleMute();
          this.render(this.sim.getSnapshot());
          break;
        case "tut-next":
          this.audio.playSfx("ui_click", 0.5);
          this.sim.nextTutorialStep();
          break;
        case "tut-skip":
          this.audio.playSfx("ui_click", 0.5);
          this.sim.skipTutorial();
          break;
        case "dismiss-popup":
          this.audio.playSfx("ui_click", 0.5);
          this.sim.dismissPopup();
          break;
        case "play-again":
          this.audio.playSfx("upgrade_chime", 0.65);
          this.activeModal = "none";
          this.sim.startGame(false);
          break;
        case "keep-sandbox":
          this.audio.playSfx("ui_click", 0.5);
          this.sim.continueSandbox();
          break;
      }
    }
    showToast(message, tone) {
      this.toastEl.textContent = message;
      this.toastEl.className = `toast-banner visible tone-${tone}`;
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
      }, 3400);
    }
    render(snap) {
      const isPlaying = snap.screen === "playing";
      const hasOverlay = isPlaying && (snap.tutorialActive || snap.activePopup !== null || this.activeModal !== "none");
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.hudTop.classList.toggle("hidden", !isPlaying || hasOverlay);
      this.hudBottom.classList.toggle("hidden", !isPlaying || hasOverlay);
      if (isPlaying) {
        if (!hasOverlay) {
          this.renderTopHud(snap);
          this.renderBottomDock(snap);
        }
        this.renderModal(snap);
        this.renderTutorial(snap);
        this.renderPopup(snap);
      } else {
        this.modalHost.innerHTML = "";
        this.tutorialHost.innerHTML = "";
        this.popupHost.innerHTML = "";
      }
      this.renderEndScreen(snap);
    }
    renderTopHud(snap) {
      const unitPrice = this.sim.getEffectiveH2UnitPrice();
      const phaseLabel = snap.marketPhase === "surplus" ? "SURPLUS" : snap.marketPhase === "spike" ? "SPIKE!" : "NORMAL";
      const phaseClass = snap.marketPhase === "surplus" ? "pill-good" : snap.marketPhase === "spike" ? "pill-alert" : "pill-neutral";
      const loanBadge = snap.loanBalance > 0 ? `<span class="stat-sub warn">Debt: $${snap.loanBalance}</span>` : `<span class="stat-sub good">Debt-Free</span>`;
      const valveAlert = snap.valveSabotaged ? `<button class="btn-alert pulse" data-action="purge-valve">PURGE VALVE!</button>` : "";
      this.hudTop.innerHTML = `
      <div class="hud-stats">
        <div class="stat-card">
          <span class="stat-label">CAPITAL</span>
          <span class="stat-value money">$${snap.capital}</span>
          ${loanBadge}
        </div>
        <div class="stat-card">
          <span class="stat-label">GREEN H2 TANK</span>
          <span class="stat-value h2">${snap.h2Stock}/${snap.h2Capacity} kg</span>
          <span class="stat-sub ${phaseClass}">$${unitPrice}/kg \xB7 ${phaseLabel}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">CHEMICAL CO2</span>
          <span class="stat-value ${snap.totalCo2PerCycle === 0 ? "h2" : "co2"}">${snap.totalCo2PerCycle}t / cycle</span>
          <div class="co2-bar"><div class="co2-fill" style="width:${snap.co2ReductionPct}%"></div></div>
        </div>
        <div class="stat-card hide-narrow">
          <span class="stat-label">AVG QUALITY</span>
          <span class="stat-value">${snap.avgQuality}%</span>
          <span class="stat-sub">Score: ${snap.score}</span>
        </div>
      </div>
      <div class="hud-actions">
        ${valveAlert}
        <button class="btn-hud ${this.activeModal === "market" ? "active" : ""}" data-action="open-market">H2 &amp; BANK</button>
        <button class="btn-hud ${this.activeModal === "glossary" ? "active" : ""}" data-action="open-glossary">GLOSSARY</button>
        <button class="btn-hud icon-btn" data-action="toggle-mute" aria-label="Toggle Sound">${this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}"}</button>
      </div>
    `;
    }
    renderBottomDock(snap) {
      const bayId = snap.selectedBay;
      const def = BAYS[bayId];
      const st = snap.bays[bayId];
      const spec = def.tiers[st.tier];
      const nextSpec = st.tier < 2 ? def.tiers[st.tier + 1] : null;
      const canAffordUpgrade = nextSpec ? snap.capital >= nextSpec.upgradeCost : false;
      const tabs = BAY_ORDER.map((id) => {
        const b = BAYS[id];
        const bst = snap.bays[id];
        const active = id === bayId ? "active" : "";
        const clean = bst.tier === 2 ? "clean" : "";
        return `<button class="bay-tab ${active} ${clean}" data-action="select-bay" data-value="${id}">
        <span>${b.shortLabel}</span>
        <span class="bay-tier-pip">T${bst.tier}</span>
      </button>`;
      }).join("");
      const runLabel = st.running ? `RUNNING ${Math.round(st.progress * 100)}%` : `RUN BATCH (+$${spec.basePayout})`;
      const upgradeHtml = nextSpec ? `<button class="btn-upgrade ${canAffordUpgrade ? "ready" : ""}" data-action="upgrade-bay" data-value="${bayId}" ${canAffordUpgrade ? "" : "disabled"}>
           UPGRADE: ${nextSpec.shortName} ($${nextSpec.upgradeCost})
         </button>` : `<div class="max-badge">ZERO-CO2 CERTIFIED \u2713</div>`;
      this.hudBottom.innerHTML = `
      <div class="bay-tabs-row">
        <div class="bay-tabs">${tabs}</div>
        <button class="btn-run-all" data-action="run-all">RUN ALL READY</button>
      </div>
      <div class="bay-inspector">
        <div class="inspector-info">
          <div class="inspector-head">
            <span class="bay-title">${def.title}</span>
            <span class="tier-chip tier-${st.tier}">Tier ${st.tier}: ${spec.name}</span>
          </div>
          <div class="chem-line"><strong>Reaction:</strong> <code>${spec.chemistryEquation}</code></div>
          <div class="spec-row">
            <span>CO2: <strong class="${spec.co2PerBatch === 0 ? "txt-h2" : "txt-co2"}">${spec.co2PerBatch}t</strong></span>
            <span>H2 Need: <strong class="txt-h2">${spec.h2Required} kg</strong></span>
            <span>Min Spec: <strong>${spec.minQualitySpec}%</strong></span>
          </div>
        </div>
        <div class="inspector-controls">
          <div class="mode-group" title="Structural Strength Calibration">
            <button class="mode-btn ${st.qualityMode === "rush" ? "active" : ""}" data-action="quality-mode" data-value="rush" ${st.running ? "disabled" : ""}>Rush</button>
            <button class="mode-btn ${st.qualityMode === "standard" ? "active" : ""}" data-action="quality-mode" data-value="standard" ${st.running ? "disabled" : ""}>Standard</button>
            <button class="mode-btn ${st.qualityMode === "precision" ? "active" : ""}" data-action="quality-mode" data-value="precision" ${st.running ? "disabled" : ""}>Precision ($30)</button>
          </div>
          <div class="action-buttons">
            <button class="btn-primary" data-action="run-batch" data-value="${bayId}" ${st.running ? "disabled" : ""}>${runLabel}</button>
            ${upgradeHtml}
          </div>
        </div>
      </div>
    `;
    }
    renderModal(snap) {
      if (this.activeModal === "none") {
        this.modalHost.innerHTML = "";
        return;
      }
      if (this.activeModal === "market") {
        const unitPrice = this.sim.getEffectiveH2UnitPrice();
        const tankCost = snap.h2TankLevel === 0 ? 220 : 360;
        const nextSec = snap.securityLevel < 2 ? SECURITY_TIERS[snap.securityLevel + 1] : null;
        const curSec = SECURITY_TIERS[snap.securityLevel];
        const sparkBars = snap.marketHistory.map((p) => {
          const h = Math.round(p / 16 * 100);
          const col = p <= 6 ? "#22ff88" : p >= 12 ? "#ff5f6d" : "#ffaa22";
          return `<div class="spark-bar" style="height:${h}%;background:${col}" title="$${p}/kg"></div>`;
        }).join("");
        const loanBtns = LOAN_OFFERS.map((l) => {
          const owed = Math.round(l.principal * (1 + l.interestRate));
          return `<button class="btn-secondary" data-action="take-loan" data-value="${l.principal}">
          Borrow $${l.principal} <small>(Repay $${owed} @ ${Math.round(l.interestRate * 100)}%)</small>
        </button>`;
        }).join("");
        this.modalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card wide">
            <div class="modal-header">
              <h2>Regional H2 Pipeline, Bank Loans &amp; Valve Security</h2>
              <button class="btn-close" data-action="close-modal">\u2715</button>
            </div>
            <div class="modal-grid">
              <section class="panel-box">
                <h3>Green Hydrogen (H2) Market</h3>
                <p class="panel-note">Buy low during solar/wind surpluses! Tank: <strong>${snap.h2Stock}/${snap.h2Capacity} kg</strong></p>
                <div class="price-row">
                  <span class="big-price">$${unitPrice}/kg</span>
                  <div class="sparkline">${sparkBars}</div>
                </div>
                <div class="btn-row">
                  <button class="btn-primary" data-action="buy-h2" data-value="25">+25 kg ($${unitPrice * 25})</button>
                  <button class="btn-primary" data-action="buy-h2" data-value="60">+60 kg ($${unitPrice * 60})</button>
                  <button class="btn-secondary" data-action="buy-h2" data-value="120">Fill Tank</button>
                </div>
                ${snap.h2TankLevel < 2 ? `<button class="btn-upgrade-sm" data-action="upgrade-tank">Expand H2 Tank (+120 kg) \u2014 $${tankCost}</button>` : `<div class="status-ok">Max H2 Tank Capacity Reached \u2713</div>`}
              </section>

              <section class="panel-box">
                <h3>Short-Term Transition Loans</h3>
                <p class="panel-note">Borrow during H2 price spikes. Unpaid debt withholds <strong>30\u201335%</strong> of future batch funding.</p>
                <div class="debt-line">Current Loan Balance: <strong class="${snap.loanBalance > 0 ? "txt-co2" : "txt-h2"}">$${snap.loanBalance}</strong></div>
                <div class="btn-col">${loanBtns}</div>
                ${snap.loanBalance > 0 ? `<div class="btn-row" style="margin-top:8px">
                         <button class="btn-primary" data-action="repay-loan" data-value="200">Repay $200</button>
                         <button class="btn-secondary" data-action="repay-loan" data-value="${snap.loanBalance}">Pay Off All ($${snap.loanBalance})</button>
                       </div>` : ""}
              </section>

              <section class="panel-box full-span">
                <h3>Pipeline Intake Valve Security</h3>
                <p class="panel-note">Current: <strong>${curSec.name}</strong> \u2014 ${curSec.description}</p>
                <div class="btn-row">
                  ${snap.valveSabotaged ? `<button class="btn-alert" data-action="purge-valve">PURGE RIVAL TAMPERING NOW</button>` : `<span class="status-ok">Intake Valve Pressure Nominal \u2713</span>`}
                  ${nextSec ? `<button class="btn-upgrade ready" data-action="upgrade-security">Install ${nextSec.name} ($${nextSec.cost})</button>` : `<span class="status-ok">Max Cyber-Shield Installed \u2713</span>`}
                </div>
              </section>
            </div>
          </div>
        </div>
      `;
        return;
      }
      if (this.activeModal === "glossary") {
        const items = GLOSSARY_ENTRIES.map(
          (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.simpleMeaning}</div>
          <div class="glossary-why"><strong>Why it matters:</strong> ${g.whyItMatters}</div>
        </div>`
        ).join("");
        this.modalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card wide">
            <div class="modal-header">
              <h2>Engineer\u2019s Plain-Language Glossary</h2>
              <button class="btn-close" data-action="close-modal">\u2715</button>
            </div>
            <div class="glossary-list">${items}</div>
          </div>
        </div>
      `;
      }
    }
    renderTutorial(snap) {
      if (!snap.tutorialActive) {
        this.tutorialHost.innerHTML = "";
        return;
      }
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      const isLast = snap.tutorialStep === TUTORIAL_STEPS.length - 1;
      this.tutorialHost.innerHTML = `
      <div class="modal-backdrop light">
        <div class="modal-card tutorial-card">
          <div class="tut-badge">ONBOARDING \xB7 STEP ${step.step} OF ${TUTORIAL_STEPS.length}</div>
          <h2>${step.title}</h2>
          <p class="tut-body">${step.body}</p>
          <div class="tut-actions">
            <button class="btn-ghost" data-action="tut-skip">Skip Tutorial</button>
            <button class="btn-primary" data-action="tut-next">${isLast ? "Start Engineering!" : "Next Step \u2192"}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderPopup(snap) {
      if (!snap.activePopup || snap.tutorialActive) {
        this.popupHost.innerHTML = "";
        return;
      }
      const p = snap.activePopup;
      this.popupHost.innerHTML = `
      <div class="modal-backdrop light">
        <div class="modal-card concept-card">
          <div class="tut-badge concept">${p.badge}</div>
          <h2>${p.title}</h2>
          <p class="tut-body">${p.summary}</p>
          <div class="realworld-box"><strong>Real-World Science:</strong> ${p.realWorldLink}</div>
          <div class="tip-box"><strong>Engineer Tip:</strong> ${p.tip}</div>
          <div class="tut-actions">
            <button class="btn-primary" data-action="dismiss-popup">Got It!</button>
          </div>
        </div>
      </div>
    `;
    }
    renderEndScreen(snap) {
      if (snap.screen !== "victory" && snap.screen !== "gameover") {
        this.endOverlay.classList.add("hidden");
        return;
      }
      this.endOverlay.classList.remove("hidden");
      const isWin = snap.screen === "victory";
      this.endOverlay.innerHTML = `
      <div class="end-card">
        <div class="tut-badge ${isWin ? "" : "concept"}">${isWin ? "ZERO-CARBON CERTIFIED!" : "BUDGET INSOLVENT"}</div>
        <h1>${isWin ? "Foundry Decarbonized!" : "Foundry Needs Refinancing"}</h1>
        <p class="tut-body">
          ${isWin ? "Incredible work, Engineer! You eliminated 100% of direct chemical CO2 across Cement, Steel, Ammonia, and Aviation Fuel using Green Hydrogen and clean chemistry." : "Your capital ran dry under debt pressure. Try buying Green H2 during renewable surpluses and keeping batch strength above spec!"}
        </p>
        <div class="end-stats">
          <div><span>Final Score</span><strong>${snap.score}</strong></div>
          <div><span>Chemical CO2</span><strong class="txt-h2">${snap.totalCo2PerCycle}t / cycle</strong></div>
          <div><span>Avg Strength Spec</span><strong>${snap.avgQuality}%</strong></div>
          <div><span>Batches Run</span><strong>${snap.batchesCompleted}</strong></div>
        </div>
        <div class="tut-actions">
          ${isWin ? `<button class="btn-secondary" data-action="keep-sandbox">Continue Sandbox</button>` : ""}
          <button class="btn-primary" data-action="play-again">Play Again</button>
        </div>
      </div>
    `;
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch {
    }
    const sim = new FoundrySim();
    const audio = new FoundryAudio();
    void audio.preload();
    const foundryScene = new FoundryScene();
    foundryScene.bindSystems(sim, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#0b1118",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [foundryScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
      }
    });
    new FoundryUI(sim, audio);
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (snap.screen !== "playing") {
        if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          audio.unlockAndStartBgm();
          sim.startGame(true);
        }
        return;
      }
      if (snap.tutorialActive) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          sim.nextTutorialStep();
        } else if (e.key === "Escape") {
          sim.skipTutorial();
        }
        return;
      }
      if (snap.activePopup) {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          e.preventDefault();
          sim.dismissPopup();
        }
        return;
      }
      if (e.key === "1") sim.selectBay("cement");
      else if (e.key === "2") sim.selectBay("steel");
      else if (e.key === "3") sim.selectBay("ammonia");
      else if (e.key === "4") sim.selectBay("aviation");
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        sim.runBatch();
      } else if (e.key === "u" || e.key === "U") {
        sim.upgradeBay();
      } else if (e.key === "p" || e.key === "P") {
        sim.clearSabotage();
      }
    });
    let lastPadButtons = [];
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed) && !lastPadButtons[idx];
        const snap = sim.getSnapshot();
        if (snap.screen === "title" && pressed(0)) {
          audio.unlockAndStartBgm();
          sim.startGame(true);
        } else if (snap.screen === "playing") {
          if (snap.tutorialActive && pressed(0)) sim.nextTutorialStep();
          else if (snap.activePopup && pressed(0)) sim.dismissPopup();
          else {
            if (pressed(14)) {
              const idx = (BAY_ORDER.indexOf(snap.selectedBay) + 3) % 4;
              sim.selectBay(BAY_ORDER[idx]);
            } else if (pressed(15)) {
              const idx = (BAY_ORDER.indexOf(snap.selectedBay) + 1) % 4;
              sim.selectBay(BAY_ORDER[idx]);
            } else if (pressed(0)) {
              sim.runBatch();
            } else if (pressed(2)) {
              sim.upgradeBay();
            } else if (pressed(1)) {
              sim.clearSabotage();
            }
          }
        }
        lastPadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
      }
      requestAnimationFrame(pollGamepad);
    };
    requestAnimationFrame(pollGamepad);
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt, true);
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startGame() {
        sim.startGame(true);
      },
      selectBay(bayId) {
        sim.selectBay(bayId);
      },
      runBatch(bayId) {
        return sim.runBatch(bayId);
      },
      upgradeBay(bayId) {
        return sim.upgradeBay(bayId);
      },
      buyH2(kg) {
        return sim.buyH2(kg);
      },
      takeLoan(principal) {
        return sim.takeLoan(principal);
      },
      upgradeSecurity() {
        return sim.upgradeSecurity();
      },
      clearSabotage() {
        return sim.clearSabotage();
      },
      skipTutorial() {
        sim.skipTutorial();
      },
      dismissPopup() {
        sim.dismissPopup();
      },
      triggerSabotageForTest() {
        sim.triggerSabotageEvent(true);
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNHV2NHZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL0ZvdW5kcnlBdWRpby50cyIsICIuLi9zcmMvZGF0YS9iYXlzLnRzIiwgIi4uL3NyYy9zY2VuZXMvRm91bmRyeVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zdGF0ZS9Gb3VuZHJ5U2ltLnRzIiwgIi4uL3NyYy91aS9Gb3VuZHJ5VUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEZvdW5kcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8vRm91bmRyeUF1ZGlvJztcbmltcG9ydCB7IEJBWV9PUkRFUiB9IGZyb20gJy4vZGF0YS9iYXlzJztcbmltcG9ydCB7IEZvdW5kcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZvdW5kcnlTY2VuZSc7XG5pbXBvcnQgeyBGb3VuZHJ5U2ltIH0gZnJvbSAnLi9zdGF0ZS9Gb3VuZHJ5U2ltJztcbmltcG9ydCB7IEZvdW5kcnlVSSB9IGZyb20gJy4vdWkvRm91bmRyeVVJJztcbmltcG9ydCB0eXBlIHsgQmF5SWQsIEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBDb250aW51ZSBldmVuIGlmIGZvbnQgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgRm91bmRyeVNpbSgpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBGb3VuZHJ5QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgZm91bmRyeVNjZW5lID0gbmV3IEZvdW5kcnlTY2VuZSgpO1xuICBmb3VuZHJ5U2NlbmUuYmluZFN5c3RlbXMoc2ltLCBhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMTE4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2ZvdW5kcnlTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuc3R5bGUudG91Y2hBY3Rpb24gPSAnbm9uZSc7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gTW91bnQgSFVEICYgZWR1Y2F0aW9uYWwgb3ZlcmxheXNcbiAgbmV3IEZvdW5kcnlVSShzaW0sIGF1ZGlvKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHNpbS5zdGFydEdhbWUodHJ1ZSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLm5leHRUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5hY3RpdmVQb3B1cCkge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmtleSA9PT0gJzEnKSBzaW0uc2VsZWN0QmF5KCdjZW1lbnQnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSBzaW0uc2VsZWN0QmF5KCdzdGVlbCcpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHNpbS5zZWxlY3RCYXkoJ2FtbW9uaWEnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSBzaW0uc2VsZWN0QmF5KCdhdmlhdGlvbicpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5ydW5CYXRjaCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICd1JyB8fCBlLmtleSA9PT0gJ1UnKSB7XG4gICAgICBzaW0udXBncmFkZUJheSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdwJyB8fCBlLmtleSA9PT0gJ1AnKSB7XG4gICAgICBzaW0uY2xlYXJTYWJvdGFnZSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0IChELXBhZCBsZWZ0L3JpZ2h0IHRvIHNlbGVjdCBiYXksIEEgdG8gcnVuIGJhdGNoLCBYIHRvIHVwZ3JhZGUsIEIgdG8gcHVyZ2UvZGlzbWlzcylcbiAgbGV0IGxhc3RQYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgY29uc3QgcG9sbEdhbWVwYWQgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+XG4gICAgICAgIEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCkgJiYgIWxhc3RQYWRCdXR0b25zW2lkeF07XG4gICAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScgJiYgcHJlc3NlZCgwKSkge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uc3RhcnRHYW1lKHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChzbmFwLnR1dG9yaWFsQWN0aXZlICYmIHByZXNzZWQoMCkpIHNpbS5uZXh0VHV0b3JpYWxTdGVwKCk7XG4gICAgICAgIGVsc2UgaWYgKHNuYXAuYWN0aXZlUG9wdXAgJiYgcHJlc3NlZCgwKSkgc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgICAgICBlbHNlIHtcbiAgICAgICAgICBpZiAocHJlc3NlZCgxNCkpIHtcbiAgICAgICAgICAgIGNvbnN0IGlkeCA9IChCQVlfT1JERVIuaW5kZXhPZihzbmFwLnNlbGVjdGVkQmF5KSArIDMpICUgNDtcbiAgICAgICAgICAgIHNpbS5zZWxlY3RCYXkoQkFZX09SREVSW2lkeF0pO1xuICAgICAgICAgIH0gZWxzZSBpZiAocHJlc3NlZCgxNSkpIHtcbiAgICAgICAgICAgIGNvbnN0IGlkeCA9IChCQVlfT1JERVIuaW5kZXhPZihzbmFwLnNlbGVjdGVkQmF5KSArIDEpICUgNDtcbiAgICAgICAgICAgIHNpbS5zZWxlY3RCYXkoQkFZX09SREVSW2lkeF0pO1xuICAgICAgICAgIH0gZWxzZSBpZiAocHJlc3NlZCgwKSkge1xuICAgICAgICAgICAgc2ltLnJ1bkJhdGNoKCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDIpKSB7XG4gICAgICAgICAgICBzaW0udXBncmFkZUJheSgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAocHJlc3NlZCgxKSkge1xuICAgICAgICAgICAgc2ltLmNsZWFyU2Fib3RhZ2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGxhc3RQYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGI/LnByZXNzZWQpKTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0LCB0cnVlKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnN0YXJ0R2FtZSh0cnVlKTtcbiAgICB9LFxuICAgIHNlbGVjdEJheShiYXlJZDogQmF5SWQpIHtcbiAgICAgIHNpbS5zZWxlY3RCYXkoYmF5SWQpO1xuICAgIH0sXG4gICAgcnVuQmF0Y2goYmF5SWQ/OiBCYXlJZCkge1xuICAgICAgcmV0dXJuIHNpbS5ydW5CYXRjaChiYXlJZCk7XG4gICAgfSxcbiAgICB1cGdyYWRlQmF5KGJheUlkPzogQmF5SWQpIHtcbiAgICAgIHJldHVybiBzaW0udXBncmFkZUJheShiYXlJZCk7XG4gICAgfSxcbiAgICBidXlIMihrZzogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2ltLmJ1eUgyKGtnKTtcbiAgICB9LFxuICAgIHRha2VMb2FuKHByaW5jaXBhbDogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2ltLnRha2VMb2FuKHByaW5jaXBhbCk7XG4gICAgfSxcbiAgICB1cGdyYWRlU2VjdXJpdHkoKSB7XG4gICAgICByZXR1cm4gc2ltLnVwZ3JhZGVTZWN1cml0eSgpO1xuICAgIH0sXG4gICAgY2xlYXJTYWJvdGFnZSgpIHtcbiAgICAgIHJldHVybiBzaW0uY2xlYXJTYWJvdGFnZSgpO1xuICAgIH0sXG4gICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0sXG4gICAgZGlzbWlzc1BvcHVwKCkge1xuICAgICAgc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgIH0sXG4gICAgdHJpZ2dlclNhYm90YWdlRm9yVGVzdCgpIHtcbiAgICAgIHNpbS50cmlnZ2VyU2Fib3RhZ2VFdmVudCh0cnVlKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEZvdW5kcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnemVyb19jYXJib25fZm91bmRyeV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDYwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vZm91bmRyeV9iZ20ubXAzJyxcbiAgICAgIGtpbG5faHVtOiAnYXNzZXRzL2F1ZGlvL2tpbG5faHVtLndhdicsXG4gICAgICBzdGVlbF9hcmM6ICdhc3NldHMvYXVkaW8vc3RlZWxfYXJjLndhdicsXG4gICAgICBoMl92YWx2ZTogJ2Fzc2V0cy9hdWRpby9oMl92YWx2ZS53YXYnLFxuICAgICAgdXBncmFkZV9jaGltZTogJ2Fzc2V0cy9hdWRpby91cGdyYWRlX2NoaW1lLndhdicsXG4gICAgICBjYXNoX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2Nhc2hfY2hpbWUud2F2JyxcbiAgICAgIGFsZXJ0X2J1enplcjogJ2Fzc2V0cy9hdWRpby9hbGVydF9idXp6ZXIud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICB2aWN0b3J5X2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vdmljdG9yeV9mYW5mYXJlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KFxuICAgIGtleTpcbiAgICAgIHwgJ2tpbG5faHVtJ1xuICAgICAgfCAnc3RlZWxfYXJjJ1xuICAgICAgfCAnaDJfdmFsdmUnXG4gICAgICB8ICd1cGdyYWRlX2NoaW1lJ1xuICAgICAgfCAnY2FzaF9jaGltZSdcbiAgICAgIHwgJ2FsZXJ0X2J1enplcidcbiAgICAgIHwgJ3VpX2NsaWNrJ1xuICAgICAgfCAndmljdG9yeV9mYW5mYXJlJyxcbiAgICB2b2x1bWUgPSAwLjcsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lLCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQmF5RGVmaW5pdGlvbiwgQmF5SWQsIExvYW5PZmZlciwgU2VjdXJpdHlUaWVyU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBWV9PUkRFUjogQmF5SWRbXSA9IFsnY2VtZW50JywgJ3N0ZWVsJywgJ2FtbW9uaWEnLCAnYXZpYXRpb24nXTtcblxuZXhwb3J0IGNvbnN0IEJBWVM6IFJlY29yZDxCYXlJZCwgQmF5RGVmaW5pdGlvbj4gPSB7XG4gIGNlbWVudDoge1xuICAgIGlkOiAnY2VtZW50JyxcbiAgICB0aXRsZTogJ0NlbWVudCBLaWxuIEJheScsXG4gICAgc2hvcnRMYWJlbDogJzEuIENFTUVOVCcsXG4gICAgc3ByaXRlS2V5OiAnYmF5X2NlbWVudCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JheV9jZW1lbnRfc2hlZXRfMngxLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjZmZhYTIyJyxcbiAgICBzbW9rZU9mZnNldFg6IDAuMjIsXG4gICAgc21va2VPZmZzZXRZOiAwLjM2LFxuICAgIHRpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIHRpZXI6IDAsXG4gICAgICAgIG5hbWU6ICdQb3J0bGFuZCBMaW1lc3RvbmUgS2lsbicsXG4gICAgICAgIHNob3J0TmFtZTogJ0xlZ2FjeSBLaWxuJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDAsXG4gICAgICAgIGNvMlBlckJhdGNoOiAyOCxcbiAgICAgICAgaDJSZXF1aXJlZDogMCxcbiAgICAgICAgYmFzZVBheW91dDogMjEwLFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzIsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA3OCxcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNC41LFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ0NhQ08zICsgSGVhdCAtPiBDYU8gKENsaW5rZXIpICsgQ08yJyxcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICAgICAnSGVhdGluZyBsaW1lc3RvbmUgcm9jayB0byBtYWtlIGNlbWVudCBjbGlua2VyIHJlbGVhc2VzIHRyYXBwZWQgQ08yIGdhcyBzdHJhaWdodCBvdXQgb2YgdGhlIHJvY2tcdTIwMTRldmVuIGlmIHRoZSBoZWF0ZXIgdXNlZCBzb2xhciBwb3dlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGllcjogMSxcbiAgICAgICAgbmFtZTogJ0NhbGNpbmVkIENsYXkgQmxlbmQgS2lsbicsXG4gICAgICAgIHNob3J0TmFtZTogJ0xvdy1DbGlua2VyJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDMwMCxcbiAgICAgICAgY28yUGVyQmF0Y2g6IDEyLFxuICAgICAgICBoMlJlcXVpcmVkOiAxMCxcbiAgICAgICAgYmFzZVBheW91dDogMzAwLFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzQsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA4NCxcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNC4yLFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ0NsYXkgKyBSZWR1Y2VkIENsaW5rZXIgKyBIMiBIZWF0IC0+IFN0cm9uZyBDZW1lbnQnLFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgICAgICdTd2FwcGluZyBoYWxmIHRoZSBsaW1lc3RvbmUgY2xpbmtlciBmb3IgaGVhdC10cmVhdGVkIGNsYXkgY3V0cyBjaGVtaWNhbCBDTzIgbW9yZSB0aGFuIGluIGhhbGYgd2hpbGUga2VlcGluZyBicmlkZ2VzIHN0cm9uZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGllcjogMixcbiAgICAgICAgbmFtZTogJ1plcm8tQ2FyYm9uIE1pbmVyYWwgS2lsbicsXG4gICAgICAgIHNob3J0TmFtZTogJ1plcm8tQ08yIEtpbG4nLFxuICAgICAgICB1cGdyYWRlQ29zdDogNTAwLFxuICAgICAgICBjbzJQZXJCYXRjaDogMCxcbiAgICAgICAgaDJSZXF1aXJlZDogMTYsXG4gICAgICAgIGJhc2VQYXlvdXQ6IDQyMCxcbiAgICAgICAgbWluUXVhbGl0eVNwZWM6IDc2LFxuICAgICAgICBiYXNlUXVhbGl0eTogOTIsXG4gICAgICAgIGJhdGNoRHVyYXRpb246IDQuMCxcbiAgICAgICAgY2hlbWlzdHJ5RXF1YXRpb246ICdDYXB0dXJlZCBDTzIgKyBHcmVlbiBIMiBIZWF0IC0+IE1pbmVyYWwgQ29uY3JldGUgKDAgQ08yKScsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ1VzZXMgZ3JlZW4gaHlkcm9nZW4gZm9yIDEsNDUwXHUwMEIwQyBoZWF0IGFuZCBsb2NrcyBjYXB0dXJlZCBDTzIgaW50byBzb2xpZCBzdG9uZSBtaW5lcmFsc1x1MjAxNGVsaW1pbmF0aW5nIGRpcmVjdCBjaGVtaWNhbCBDTzIhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgc3RlZWw6IHtcbiAgICBpZDogJ3N0ZWVsJyxcbiAgICB0aXRsZTogJ1N0ZWVsIFNtZWx0ZXIgQmF5JyxcbiAgICBzaG9ydExhYmVsOiAnMi4gU1RFRUwnLFxuICAgIHNwcml0ZUtleTogJ2JheV9zdGVlbCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JheV9zdGVlbF9zaGVldF8yeDEucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyM1NWRkZmYnLFxuICAgIHNtb2tlT2Zmc2V0WDogLTAuMTUsXG4gICAgc21va2VPZmZzZXRZOiAwLjU2LFxuICAgIHRpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIHRpZXI6IDAsXG4gICAgICAgIG5hbWU6ICdDb2FsIEJsYXN0IEZ1cm5hY2UnLFxuICAgICAgICBzaG9ydE5hbWU6ICdCbGFzdCBGdXJuYWNlJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDAsXG4gICAgICAgIGNvMlBlckJhdGNoOiAzNCxcbiAgICAgICAgaDJSZXF1aXJlZDogMCxcbiAgICAgICAgYmFzZVBheW91dDogMjUwLFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzUsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA4MCxcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNS4wLFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ0ZlMk8zIChJcm9uIE9yZSkgKyBDIChDb2FsKSAtPiBGZSAoU3RlZWwpICsgQ08yJyxcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICAgICAnSXJvbiBvcmUgaXMgcnVzdHkgcm9jay4gVHJhZGl0aW9uYWwgc21lbHRlcnMgdXNlIGNhcmJvbiBmcm9tIGNvYWwgdG8gcHVsbCBveHlnZW4gYXdheSBmcm9tIHRoZSBpcm9uLCB3aGljaCBjaGVtaWNhbGx5IGNyZWF0ZXMgaHVnZSBDTzIgY2xvdWRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aWVyOiAxLFxuICAgICAgICBuYW1lOiAnRWxlY3RyaWMgQXJjIFNjcmFwIFNtZWx0ZXInLFxuICAgICAgICBzaG9ydE5hbWU6ICdBcmMgU21lbHRlcicsXG4gICAgICAgIHVwZ3JhZGVDb3N0OiAzNjAsXG4gICAgICAgIGNvMlBlckJhdGNoOiAxNCxcbiAgICAgICAgaDJSZXF1aXJlZDogMTIsXG4gICAgICAgIGJhc2VQYXlvdXQ6IDM2MCxcbiAgICAgICAgbWluUXVhbGl0eVNwZWM6IDc2LFxuICAgICAgICBiYXNlUXVhbGl0eTogODUsXG4gICAgICAgIGJhdGNoRHVyYXRpb246IDQuNixcbiAgICAgICAgY2hlbWlzdHJ5RXF1YXRpb246ICdSZWN5Y2xlZCBTdGVlbCArIEVsZWN0cmljIEFyYyArIFBhcnRpYWwgSDIgLT4gU3RlZWwnLFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgICAgICdHaWFudCBsaWdodG5pbmctbGlrZSBlbGVjdHJpYyBhcmNzIG1lbHQgcmVjeWNsZWQgc3RlZWwsIGN1dHRpbmcgY29hbCB1c2Ugc2hhcnBseSB3aGlsZSBibGVuZGluZyBpbiBjbGVhbiBpcm9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aWVyOiAyLFxuICAgICAgICBuYW1lOiAnR3JlZW4gSDIgRFJJICsgRWxlY3RyaWMgQXJjJyxcbiAgICAgICAgc2hvcnROYW1lOiAnSDIgRFJJIFN0ZWVsJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDU4MCxcbiAgICAgICAgY28yUGVyQmF0Y2g6IDAsXG4gICAgICAgIGgyUmVxdWlyZWQ6IDIyLFxuICAgICAgICBiYXNlUGF5b3V0OiA1MDAsXG4gICAgICAgIG1pblF1YWxpdHlTcGVjOiA3OCxcbiAgICAgICAgYmFzZVF1YWxpdHk6IDk0LFxuICAgICAgICBiYXRjaER1cmF0aW9uOiA0LjMsXG4gICAgICAgIGNoZW1pc3RyeUVxdWF0aW9uOiAnRmUyTzMgKyAzIEgyIC0+IDIgRmUgKFB1cmUgU3RlZWwpICsgMyBIMk8gKFN0ZWFtISknLFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgICAgICdHcmVlbiBoeWRyb2dlbiBzdHJpcHMgb3h5Z2VuIGZyb20gaXJvbiBvcmUgaW5zdGVhZCBvZiBjb2FsXHUyMDE0c28gdGhlIGV4aGF1c3QgcGlwZSByZWxlYXNlcyBwdXJlIHdhdGVyIHZhcG9yIGluc3RlYWQgb2YgQ08yIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIGFtbW9uaWE6IHtcbiAgICBpZDogJ2FtbW9uaWEnLFxuICAgIHRpdGxlOiAnQW1tb25pYSBSZWFjdG9yIEJheScsXG4gICAgc2hvcnRMYWJlbDogJzMuIEFNTU9OSUEnLFxuICAgIHNwcml0ZUtleTogJ2JheV9hbW1vbmlhJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmF5X2FtbW9uaWFfc2hlZXRfMngxLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjMjJmZjg4JyxcbiAgICBzbW9rZU9mZnNldFg6IDAuMCxcbiAgICBzbW9rZU9mZnNldFk6IDAuMzgsXG4gICAgdGllcnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGllcjogMCxcbiAgICAgICAgbmFtZTogJ0Zvc3NpbCBIYWJlci1Cb3NjaCBQbGFudCcsXG4gICAgICAgIHNob3J0TmFtZTogJ0Zvc3NpbCBILUInLFxuICAgICAgICB1cGdyYWRlQ29zdDogMCxcbiAgICAgICAgY28yUGVyQmF0Y2g6IDI0LFxuICAgICAgICBoMlJlcXVpcmVkOiAwLFxuICAgICAgICBiYXNlUGF5b3V0OiAyMjUsXG4gICAgICAgIG1pblF1YWxpdHlTcGVjOiA3MixcbiAgICAgICAgYmFzZVF1YWxpdHk6IDc5LFxuICAgICAgICBiYXRjaER1cmF0aW9uOiA0LjUsXG4gICAgICAgIGNoZW1pc3RyeUVxdWF0aW9uOiAnQ0g0IChHYXMpICsgSDJPICsgTjIgLT4gTkgzIChGZXJ0aWxpemVyKSArIENPMicsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0FtbW9uaWEgZmVydGlsaXplciBmZWVkcyBoYWxmIHRoZSB3b3JsZCwgYnV0IGNsYXNzaWMgSGFiZXItQm9zY2ggcGxhbnRzIHB1bGwgaHlkcm9nZW4gZnJvbSBuYXR1cmFsIGdhcywgZHVtcGluZyBDTzIgaW50byB0aGUgc2t5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aWVyOiAxLFxuICAgICAgICBuYW1lOiAnSHlicmlkIEVsZWN0cm9seXNpcyBSZWFjdG9yJyxcbiAgICAgICAgc2hvcnROYW1lOiAnSHlicmlkIEZlZWQnLFxuICAgICAgICB1cGdyYWRlQ29zdDogMzQwLFxuICAgICAgICBjbzJQZXJCYXRjaDogMTAsXG4gICAgICAgIGgyUmVxdWlyZWQ6IDE0LFxuICAgICAgICBiYXNlUGF5b3V0OiAzMzAsXG4gICAgICAgIG1pblF1YWxpdHlTcGVjOiA3NCxcbiAgICAgICAgYmFzZVF1YWxpdHk6IDg2LFxuICAgICAgICBiYXRjaER1cmF0aW9uOiA0LjMsXG4gICAgICAgIGNoZW1pc3RyeUVxdWF0aW9uOiAnQWlyIE4yICsgQmxlbmRlZCBHcmVlbiBIMiAtPiBMb3ctQ2FyYm9uIE5IMycsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ1JlcGxhY2VzIG1vcmUgdGhhbiBoYWxmIG9mIGZvc3NpbCBuYXR1cmFsIGdhcyB3aXRoIGNsZWFuIGh5ZHJvZ2VuIGZyb20gcmVuZXdhYmxlIGVsZWN0cm9seXNpcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGllcjogMixcbiAgICAgICAgbmFtZTogJzEwMCUgR3JlZW4tSDIgQW1tb25pYSBQbGFudCcsXG4gICAgICAgIHNob3J0TmFtZTogJ0dyZWVuIE5IMycsXG4gICAgICAgIHVwZ3JhZGVDb3N0OiA1NDAsXG4gICAgICAgIGNvMlBlckJhdGNoOiAwLFxuICAgICAgICBoMlJlcXVpcmVkOiAyNCxcbiAgICAgICAgYmFzZVBheW91dDogNDYwLFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzYsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA5MyxcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNC4wLFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ04yIChBaXIpICsgMyBIMiAoR3JlZW4pIC0+IDIgTkgzIChaZXJvLUNPMiBGZXJ0aWxpemVyKScsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0NvbWJpbmVzIG5pdHJvZ2VuIGZyb20gZnJlc2ggYWlyIHdpdGggZ3JlZW4gaHlkcm9nZW4gZnJvbSBzcGxpdCB3YXRlclx1MjAxNHByb2R1Y2luZyBjbGVhbiBjcm9wIGZlcnRpbGl6ZXIgd2l0aCB6ZXJvIENPMiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICBhdmlhdGlvbjoge1xuICAgIGlkOiAnYXZpYXRpb24nLFxuICAgIHRpdGxlOiAnQXZpYXRpb24gJiBIZWF2eSBGdWVsIEJheScsXG4gICAgc2hvcnRMYWJlbDogJzQuIEUtRlVFTCcsXG4gICAgc3ByaXRlS2V5OiAnYmF5X2F2aWF0aW9uJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmF5X2F2aWF0aW9uX3NoZWV0XzJ4MS5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnI2MwODRmYycsXG4gICAgc21va2VPZmZzZXRYOiAwLjEsXG4gICAgc21va2VPZmZzZXRZOiAwLjYyLFxuICAgIHRpZXJzOiBbXG4gICAgICB7XG4gICAgICAgIHRpZXI6IDAsXG4gICAgICAgIG5hbWU6ICdDcnVkZSBPaWwgRGlzdGlsbGF0aW9uIFRvd2VyJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRm9zc2lsIEpldCBGdWVsJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDAsXG4gICAgICAgIGNvMlBlckJhdGNoOiAzMCxcbiAgICAgICAgaDJSZXF1aXJlZDogMCxcbiAgICAgICAgYmFzZVBheW91dDogMjQwLFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzYsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA4MSxcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNS4wLFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ0NydWRlIE9pbCAtPiBLZXJvc2VuZSBKZXQgRnVlbCAtPiBOZXcgRm9zc2lsIENPMicsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0JhdHRlcmllcyBhcmUgdG9vIGhlYXZ5IGZvciBjcm9zcy1vY2VhbiBhaXJwbGFuZXMsIHNvIGpldHMgYnVybiBkZW5zZSBsaXF1aWQgZnVlbCByZWZpbmVkIGZyb20gdW5kZXJncm91bmQgY3J1ZGUgb2lsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aWVyOiAxLFxuICAgICAgICBuYW1lOiAnQmlvLVN5bnRoZXRpYyBGdWVsIEJsZW5kZXInLFxuICAgICAgICBzaG9ydE5hbWU6ICdCaW8tU3luIEJsZW5kJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDM5MCxcbiAgICAgICAgY28yUGVyQmF0Y2g6IDEyLFxuICAgICAgICBoMlJlcXVpcmVkOiAxNixcbiAgICAgICAgYmFzZVBheW91dDogMzY1LFxuICAgICAgICBtaW5RdWFsaXR5U3BlYzogNzcsXG4gICAgICAgIGJhc2VRdWFsaXR5OiA4NixcbiAgICAgICAgYmF0Y2hEdXJhdGlvbjogNC43LFxuICAgICAgICBjaGVtaXN0cnlFcXVhdGlvbjogJ1dhc3RlIENhcmJvbiArIEdyZWVuIEgyIC0+IFN1c3RhaW5hYmxlIEpldCBCbGVuZCcsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0JsZW5kcyByZWN5Y2xlZCB3YXN0ZS1jYXJib24gZnVlbCB3aXRoIGNsZWFuIGh5ZHJvZ2VuIHRvIHNsYXNoIG5ldCBhdmlhdGlvbiBlbWlzc2lvbnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpZXI6IDIsXG4gICAgICAgIG5hbWU6ICdEaXJlY3QtQWlyLUNhcHR1cmUgZS1GdWVsJyxcbiAgICAgICAgc2hvcnROYW1lOiAnQ2xlYW4gZS1GdWVsJyxcbiAgICAgICAgdXBncmFkZUNvc3Q6IDYyMCxcbiAgICAgICAgY28yUGVyQmF0Y2g6IDAsXG4gICAgICAgIGgyUmVxdWlyZWQ6IDI2LFxuICAgICAgICBiYXNlUGF5b3V0OiA1MzAsXG4gICAgICAgIG1pblF1YWxpdHlTcGVjOiA3OCxcbiAgICAgICAgYmFzZVF1YWxpdHk6IDk0LFxuICAgICAgICBiYXRjaER1cmF0aW9uOiA0LjQsXG4gICAgICAgIGNoZW1pc3RyeUVxdWF0aW9uOiAnQWlyIENPMiArIEdyZWVuIEgyIC0+IERyb3AtSW4gU3ludGhldGljIEpldCBGdWVsIChOZXQgMCknLFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgICAgICdHaWFudCBmYW5zIHB1bGwgQ08yIHJpZ2h0IG91dCBvZiB0aGUgYWlyIGFuZCBjb21iaW5lIGl0IHdpdGggZ3JlZW4gaHlkcm9nZW4gdG8gbWFrZSBjbGVhbiBsaXF1aWQgamV0IGZ1ZWwgaW4gYSBjbG9zZWQgY2FyYm9uIGxvb3AhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBMT0FOX09GRkVSUzogTG9hbk9mZmVyW10gPSBbXG4gIHtcbiAgICBpZDogJ3Nob3J0XzQwMCcsXG4gICAgbGFiZWw6ICdCcmlkZ2UgTG9hbiAoJDQwMCknLFxuICAgIHByaW5jaXBhbDogNDAwLFxuICAgIGludGVyZXN0UmF0ZTogMC4xNSxcbiAgICB3aXRoaG9sZFJhdGU6IDAuMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nob3J0XzgwMCcsXG4gICAgbGFiZWw6ICdFeHBhbnNpb24gTG9hbiAoJDgwMCknLFxuICAgIHByaW5jaXBhbDogODAwLFxuICAgIGludGVyZXN0UmF0ZTogMC4xOCxcbiAgICB3aXRoaG9sZFJhdGU6IDAuMzUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0VDVVJJVFlfVElFUlM6IFNlY3VyaXR5VGllclNwZWNbXSA9IFtcbiAge1xuICAgIGxldmVsOiAwLFxuICAgIG5hbWU6ICdNYW51YWwgSGFuZHdoZWVsIFZhbHZlJyxcbiAgICBjb3N0OiAwLFxuICAgIGJsb2NrQ2hhbmNlOiAwLFxuICAgIGgyRGlzY291bnQ6IDAsXG4gICAgZGVzY3JpcHRpb246ICdVbnByb3RlY3RlZCBpbnRha2UgdmFsdmUuIFJpdmFsIGNvbXBhbmllcyBjYW4gdGFtcGVyIHdpdGggcHJlc3N1cmUgYXQgYW55IHRpbWUuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAxLFxuICAgIG5hbWU6ICdUYW1wZXItUHJvb2YgUHJlc3N1cmUgTG9jaycsXG4gICAgY29zdDogMjQwLFxuICAgIGJsb2NrQ2hhbmNlOiAwLjYsXG4gICAgaDJEaXNjb3VudDogMC4wNSxcbiAgICBkZXNjcmlwdGlvbjogJ0FybW9yZWQgdmFsdmUgaG91c2luZyBibG9ja3MgNjAlIG9mIHJpdmFsIGludGVyZmVyZW5jZSBhbmQgc2F2ZXMgNSUgb24gSDIuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAyLFxuICAgIG5hbWU6ICdBdXRvbWF0ZWQgQ3liZXItVmFsdmUgU2hpZWxkJyxcbiAgICBjb3N0OiA0MjAsXG4gICAgYmxvY2tDaGFuY2U6IDAuOTUsXG4gICAgaDJEaXNjb3VudDogMC4xMixcbiAgICBkZXNjcmlwdGlvbjogJ1NtYXJ0IHNlbnNvcnMgYmxvY2sgOTUlIG9mIHJpdmFsIHRhbXBlcmluZyBhbmQgY3V0IHJlZ2lvbmFsIEgyIHBpcGVsaW5lIGNvc3RzIGJ5IDEyJS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCQVlfT1JERVIsIEJBWVMgfSBmcm9tICcuLi9kYXRhL2JheXMnO1xuaW1wb3J0IHR5cGUgeyBGb3VuZHJ5QXVkaW8gfSBmcm9tICcuLi9hdWRpby9Gb3VuZHJ5QXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBGb3VuZHJ5U2ltIH0gZnJvbSAnLi4vc3RhdGUvRm91bmRyeVNpbSc7XG5pbXBvcnQgdHlwZSB7IEJheUlkLCBGb3VuZHJ5U25hcHNob3QsIFBheW91dEV2ZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU21va2VQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFyY0JvbHQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJheVZpc3VhbCB7XG4gIGlkOiBCYXlJZDtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY28yQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEZvdW5kcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogRm91bmRyeVNpbTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEZvdW5kcnlBdWRpbztcbiAgcHJpdmF0ZSBzbmFwITogRm91bmRyeVNuYXBzaG90O1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGlwZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1aUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGJheVZpc3VhbHM6IFJlY29yZDxCYXlJZCwgQmF5VmlzdWFsPiA9IHt9IGFzIFJlY29yZDxCYXlJZCwgQmF5VmlzdWFsPjtcbiAgcHJpdmF0ZSB2YWx2ZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgdmFsdmVIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgdmFsdmVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZhbHZlWCA9IDA7XG4gIHByaXZhdGUgdmFsdmVZID0gMDtcbiAgcHJpdmF0ZSBmbG9vclkgPSAwO1xuICBwcml2YXRlIHBpcGVZID0gMDtcblxuICBwcml2YXRlIHNtb2tlUHVmZnM6IFNtb2tlUHVmZltdID0gW107XG4gIHByaXZhdGUgYXJjQm9sdHM6IEFyY0JvbHRbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1DbG9jayA9IDA7XG4gIHByaXZhdGUgc21va2VUaW1lciA9IDA7XG4gIHByaXZhdGUgYXJjVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2VCb3VuZD86IChzbmFwOiBGb3VuZHJ5U25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25CYXRjaENvbXBsZXRlQm91bmQ/OiAoZXZ0OiBQYXlvdXRFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkJheVVwZ3JhZGVkQm91bmQ/OiAoYmF5SWQ6IEJheUlkLCB0aWVyOiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25TYWJvdGFnZVN0YXJ0Qm91bmQ/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRm91bmRyeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU3lzdGVtcyhzaW06IEZvdW5kcnlTaW0sIGF1ZGlvOiBGb3VuZHJ5QXVkaW8pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvdW5kcnlfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2ZvdW5kcnlfYmcucG5nJyk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIGNvbnN0IGRlZiA9IEJBWVNbaWRdO1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KGRlZi5zcHJpdGVLZXksIGRlZi5zcHJpdGVQYXRoLCB7XG4gICAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3ZhbHZlX3N0YXRpb24nLCAnYXNzZXRzL3Nwcml0ZXMvdmFsdmVfc3RhdGlvbl9zaGVldF8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zbW9rZVB1ZmZzID0gW107XG4gICAgdGhpcy5hcmNCb2x0cyA9IFtdO1xuICAgIHRoaXMuYW5pbUNsb2NrID0gMDtcbiAgICB0aGlzLnNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZm91bmRyeV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBPdmVyaGVhZCBoeWRyb2dlbiBwaXBlbGluZXMgJiBmbG9vciBndWlkZXNcbiAgICB0aGlzLnBpcGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNCBIZWF2eS1pbmR1c3RyeSBiYXkgc3ByaXRlc1xuICAgIGZvciAoY29uc3QgaWQgb2YgQkFZX09SREVSKSB7XG4gICAgICBjb25zdCBkZWYgPSBCQVlTW2lkXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgZGVmLnNwcml0ZUtleSwgMClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEuMClcbiAgICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIDAsIDE2MCwgMTgwKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMS4wKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdEJheShpZCk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZGVmLnNob3J0TGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNlNmY0ZjEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwYjEwMTcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICAgIGNvbnN0IGNvMkJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7ZGVmLnRpZXJzWzBdLmNvMlBlckJhdGNofXQgQ08yYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmYWE0NCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMiwgMTgsIDI2LCAwLjg0KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuXG4gICAgICB0aGlzLmJheVZpc3VhbHNbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIGNvMkJhZGdlLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBzY2FsZTogMC40NSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gUGlwZWxpbmUgaW50YWtlIHZhbHZlIHN0YXRpb24gb24gdGhlIGZhciByaWdodFxuICAgIHRoaXMudmFsdmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAndmFsdmVfc3RhdGlvbicsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMS4wKVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMudmFsdmVIaXRab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDEyMCwgMTIwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEuMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLnZhbHZlSGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zbmFwLnZhbHZlU2Fib3RhZ2VkKSB7XG4gICAgICAgIHRoaXMuc2ltLmNsZWFyU2Fib3RhZ2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaDJfdmFsdmUnLCAwLjUpO1xuICAgICAgICB0aGlzLnNpbS5lbWl0KCd0b2FzdCcsICdIMiBQaXBlbGluZSBJbnRha2UgVmFsdmUgbm9taW5hbC4gT3BlbiBTZWN1cml0eSB0byB1cGdyYWRlLicsICdpbmZvJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnZhbHZlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0gyIFZBTFZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyMmZmODgnLFxuICAgICAgICBzdHJva2U6ICcjMGIxMDE3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIC8vIER5bmFtaWMgcGFydGljbGVzICYgaW4td29ybGQgcHJvZ3Jlc3MgYmFyc1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLnVpR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOSk7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gc2ltdWxhdGlvbiBldmVudHNcbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCA9IChzbmFwKSA9PiB7XG4gICAgICB0aGlzLnNuYXAgPSBzbmFwO1xuICAgICAgdGhpcy5zeW5jU3ByaXRlcygpO1xuICAgIH07XG4gICAgdGhpcy5vbkJhdGNoQ29tcGxldGVCb3VuZCA9IChldnQpID0+IHRoaXMuc3Bhd25GbG9hdGluZ1BheW91dChldnQpO1xuICAgIHRoaXMub25CYXlVcGdyYWRlZEJvdW5kID0gKGJheUlkKSA9PiB0aGlzLnNwYXduVXBncmFkZUJ1cnN0KGJheUlkKTtcbiAgICB0aGlzLm9uU2Fib3RhZ2VTdGFydEJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwNCk7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZScsIHRoaXMub25TdGF0ZUNoYW5nZUJvdW5kKTtcbiAgICB0aGlzLnNpbS5vbignYmF0Y2hDb21wbGV0ZScsIHRoaXMub25CYXRjaENvbXBsZXRlQm91bmQpO1xuICAgIHRoaXMuc2ltLm9uKCdiYXlVcGdyYWRlZCcsIHRoaXMub25CYXlVcGdyYWRlZEJvdW5kKTtcbiAgICB0aGlzLnNpbS5vbignc2Fib3RhZ2VTdGFydCcsIHRoaXMub25TYWJvdGFnZVN0YXJ0Qm91bmQpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jU3ByaXRlcygpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uU3RhdGVDaGFuZ2VCb3VuZCkgdGhpcy5zaW0ub2ZmKCdzdGF0ZUNoYW5nZScsIHRoaXMub25TdGF0ZUNoYW5nZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uQmF0Y2hDb21wbGV0ZUJvdW5kKSB0aGlzLnNpbS5vZmYoJ2JhdGNoQ29tcGxldGUnLCB0aGlzLm9uQmF0Y2hDb21wbGV0ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uQmF5VXBncmFkZWRCb3VuZCkgdGhpcy5zaW0ub2ZmKCdiYXlVcGdyYWRlZCcsIHRoaXMub25CYXlVcGdyYWRlZEJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uU2Fib3RhZ2VTdGFydEJvdW5kKSB0aGlzLnNpbS5vZmYoJ3NhYm90YWdlU3RhcnQnLCB0aGlzLm9uU2Fib3RhZ2VTdGFydEJvdW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KHdpZHRoLCAzMjApO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heChoZWlnaHQsIDI0MCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjQ2KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgdG9wIGJhciAofjY4cHgpIGFuZCBib3R0b20gZG9jayAofjE0MnB4IG9uIGRlc2t0b3AsIH4xMTBweCBvbiBzaG9ydCBwaG9uZSBsYW5kc2NhcGUpXG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG4gICAgdGhpcy5mbG9vclkgPSBpc1Nob3J0ID8gaCAqIDAuNjYgOiBoICogMC42ODtcbiAgICB0aGlzLnBpcGVZID0gaXNTaG9ydCA/IGggKiAwLjI1IDogaCAqIDAuMjY7XG5cbiAgICAvLyA0IEJheXMgYWNyb3NzIDEyJS4uNzMlIHdpZHRoLCBWYWx2ZSBTdGF0aW9uIGF0IDg5JVxuICAgIGNvbnN0IGJheUZyYWN0aW9ucyA9IFswLjEzLCAwLjMzLCAwLjUzLCAwLjcyXTtcbiAgICBjb25zdCBiYXNlQmF5U2NhbGUgPSBNYXRoLm1pbigodyAqIDAuMjIpIC8gNDIwLCAoaCAqIDAuNDQpIC8gMzQwLCAwLjY4KTtcbiAgICBjb25zdCBiYXlTY2FsZSA9IE1hdGgubWF4KDAuMjQsIGJhc2VCYXlTY2FsZSk7XG5cbiAgICBCQVlfT1JERVIuZm9yRWFjaCgoaWQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmJheVZpc3VhbHNbaWRdO1xuICAgICAgYnYueCA9IHcgKiBiYXlGcmFjdGlvbnNbaWR4XTtcbiAgICAgIGJ2LnkgPSB0aGlzLmZsb29yWTtcbiAgICAgIGJ2LnNjYWxlID0gYmF5U2NhbGU7XG4gICAgICBidi5zcHJpdGUuc2V0UG9zaXRpb24oYnYueCwgYnYueSkuc2V0U2NhbGUoYmF5U2NhbGUpO1xuICAgICAgYnYuaGl0Wm9uZS5zZXRQb3NpdGlvbihidi54LCBidi55KS5zZXRTaXplKDQyMCAqIGJheVNjYWxlLCAzMjAgKiBiYXlTY2FsZSk7XG4gICAgICBidi5sYWJlbFRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGJ2LngsIGJ2LnkgKyA4KVxuICAgICAgICAuc2V0Rm9udFNpemUoaXNTaG9ydCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgICBidi5jbzJCYWRnZVxuICAgICAgICAuc2V0UG9zaXRpb24oYnYueCwgYnYueSArIChpc1Nob3J0ID8gMjMgOiAyNykpXG4gICAgICAgIC5zZXRGb250U2l6ZShpc1Nob3J0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB9KTtcblxuICAgIHRoaXMudmFsdmVYID0gdyAqIDAuODk7XG4gICAgdGhpcy52YWx2ZVkgPSB0aGlzLmZsb29yWTtcbiAgICBjb25zdCB2YWx2ZVNjYWxlID0gTWF0aC5tYXgoMC4yOCwgTWF0aC5taW4oYmF5U2NhbGUgKiAwLjkyLCAwLjU0KSk7XG4gICAgdGhpcy52YWx2ZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnZhbHZlWCwgdGhpcy52YWx2ZVkpLnNldFNjYWxlKHZhbHZlU2NhbGUpO1xuICAgIHRoaXMudmFsdmVIaXRab25lXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy52YWx2ZVgsIHRoaXMudmFsdmVZKVxuICAgICAgLnNldFNpemUoMjYwICogdmFsdmVTY2FsZSwgMjIwICogdmFsdmVTY2FsZSk7XG4gICAgdGhpcy52YWx2ZUxhYmVsXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy52YWx2ZVgsIHRoaXMudmFsdmVZICsgOClcbiAgICAgIC5zZXRGb250U2l6ZShpc1Nob3J0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Nwcml0ZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNuYXApIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEJBWV9PUkRFUikge1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmJheVZpc3VhbHNbaWRdO1xuICAgICAgY29uc3Qgc3RhdGUgPSB0aGlzLnNuYXAuYmF5c1tpZF07XG4gICAgICBpZiAoIWJ2IHx8ICFzdGF0ZSkgY29udGludWU7XG4gICAgICBjb25zdCBmcmFtZSA9IHN0YXRlLnRpZXIgPj0gMSA/IDEgOiAwO1xuICAgICAgaWYgKGJ2LnNwcml0ZS5mcmFtZS5uYW1lICE9PSBTdHJpbmcoZnJhbWUpKSB7XG4gICAgICAgIGJ2LnNwcml0ZS5zZXRGcmFtZShmcmFtZSk7XG4gICAgICB9XG4gICAgICBjb25zdCBzcGVjID0gQkFZU1tpZF0udGllcnNbc3RhdGUudGllcl07XG4gICAgICBpZiAoc3BlYy5jbzJQZXJCYXRjaCA9PT0gMCkge1xuICAgICAgICBidi5jbzJCYWRnZS5zZXRUZXh0KCcwdCBDTzIgXHUyNzEzJykuc2V0Q29sb3IoJyMyMmZmODgnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ2LmNvMkJhZGdlLnNldFRleHQoYCR7c3BlYy5jbzJQZXJCYXRjaH10IENPMmApLnNldENvbG9yKHN0YXRlLnRpZXIgPT09IDEgPyAnI2ZmZDE2NicgOiAnI2ZmOGE1YicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnZhbHZlU3ByaXRlKSB7XG4gICAgICBjb25zdCB2RnJhbWUgPSB0aGlzLnNuYXAuc2VjdXJpdHlMZXZlbCA+PSAxID8gMSA6IDA7XG4gICAgICBpZiAodGhpcy52YWx2ZVNwcml0ZS5mcmFtZS5uYW1lICE9PSBTdHJpbmcodkZyYW1lKSkge1xuICAgICAgICB0aGlzLnZhbHZlU3ByaXRlLnNldEZyYW1lKHZGcmFtZSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zbmFwLnZhbHZlU2Fib3RhZ2VkKSB7XG4gICAgICAgIHRoaXMudmFsdmVMYWJlbC5zZXRUZXh0KCdUQVAgVE8gUFVSR0UhJykuc2V0Q29sb3IoJyNmZjRkNmQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudmFsdmVMYWJlbFxuICAgICAgICAgIC5zZXRUZXh0KHRoaXMuc25hcC5zZWN1cml0eUxldmVsID09PSAyID8gJ1NISUVMREVEIEgyJyA6ICdIMiBWQUxWRScpXG4gICAgICAgICAgLnNldENvbG9yKCcjMjJmZjg4Jyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nUGF5b3V0KGV2dDogUGF5b3V0RXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBidiA9IHRoaXMuYmF5VmlzdWFsc1tldnQuYmF5SWRdO1xuICAgIGlmICghYnYpIHJldHVybjtcbiAgICBjb25zdCB0ZXh0ID0gZXZ0LnN1YnBhclxuICAgICAgPyBgU1VCUEFSICR7ZXZ0LnF1YWxpdHl9JVxcbiskJHtldnQubmV0UGF5b3V0fWBcbiAgICAgIDogYCskJHtldnQubmV0UGF5b3V0fSAoJHtldnQucXVhbGl0eX0lKWA7XG4gICAgY29uc3QgY29sb3IgPSBldnQuc3VicGFyID8gJyNmZjdiNTQnIDogZXZ0LmNvMkVtaXR0ZWQgPT09IDAgPyAnIzIyZmY4OCcgOiAnI2ZmZDE2Nic7XG4gICAgY29uc3QgZmxvYXRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChidi54LCBidi55IC0gMTIwICogYnYuc2NhbGUsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGUxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbG9hdGVyLFxuICAgICAgeTogZmxvYXRlci55IC0gNTQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxNDUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gZmxvYXRlci5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVXBncmFkZUJ1cnN0KGJheUlkOiBCYXlJZCk6IHZvaWQge1xuICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXlWaXN1YWxzW2JheUlkXTtcbiAgICBpZiAoIWJ2KSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE2O1xuICAgICAgdGhpcy5zbW9rZVB1ZmZzLnB1c2goe1xuICAgICAgICB4OiBidi54ICsgTWF0aC5jb3MoYW5nKSAqIDI4LFxuICAgICAgICB5OiBidi55IC0gNjAgKiBidi5zY2FsZSArIE1hdGguc2luKGFuZykgKiAxOCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiAoNDAgKyAoaSAlIDMpICogMTgpLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIDI4IC0gMjUsXG4gICAgICAgIHJhZGl1czogNiArIChpICUgNCkgKiAyLFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC44NSxcbiAgICAgICAgY29sb3I6IDB4MjJmZjg4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuYW5pbUNsb2NrICs9IGR0O1xuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uIChzaW0gaW50ZXJuYWxseSBwYXVzZXMgZHVyaW5nIHRpdGxlL3R1dG9yaWFsL3BvcHVwcylcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFNwYXduIGFtYmllbnQgc21va2UgLyBjbGVhbiBzdGVhbSBhbmQgc3RlZWwtYXJjIGJvbHRzXG4gICAgdGhpcy5zbW9rZVRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnNtb2tlVGltZXIgPj0gMC4yMikge1xuICAgICAgdGhpcy5zbW9rZVRpbWVyID0gMDtcbiAgICAgIHRoaXMuc3Bhd25BbWJpZW50U21va2UoKTtcbiAgICB9XG5cbiAgICB0aGlzLmFyY1RpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLmFyY1RpbWVyID49IDAuMTQpIHtcbiAgICAgIHRoaXMuYXJjVGltZXIgPSAwO1xuICAgICAgdGhpcy5zcGF3bkFyY0JvbHRzKCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMuZHJhd1BpcGVsaW5lcygpO1xuICAgIHRoaXMuZHJhd1dvcmxkT3ZlcmxheXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50U21va2UoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXlWaXN1YWxzW2lkXTtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zbmFwLmJheXNbaWRdO1xuICAgICAgaWYgKCFidiB8fCAhc3QpIGNvbnRpbnVlO1xuICAgICAgLy8gQWx3YXlzIGVtaXQgZ2VudGxlIGlkbGUgcGx1bWU7IGVtaXQgc3Ryb25nZXIgcGx1bWUgd2hpbGUgcnVubmluZ1xuICAgICAgaWYgKCFzdC5ydW5uaW5nICYmIE1hdGgucmFuZG9tKCkgPiAwLjMyKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZGVmID0gQkFZU1tpZF07XG4gICAgICBjb25zdCBzeCA9IGJ2LnggKyBkZWYuc21va2VPZmZzZXRYICogMzYwICogYnYuc2NhbGU7XG4gICAgICBjb25zdCBzeSA9IGJ2LnkgLSBkZWYuc21va2VPZmZzZXRZICogNDQwICogYnYuc2NhbGU7XG4gICAgICBjb25zdCBpc1plcm8gPSBzdC50aWVyID09PSAyO1xuICAgICAgY29uc3QgaXNNaWQgPSBzdC50aWVyID09PSAxO1xuICAgICAgY29uc3QgY29sb3IgPSBpc1plcm8gPyAweGE3ZmZlYiA6IGlzTWlkID8gMHg5ZmIzYzggOiAweDU2NWY2ZDtcblxuICAgICAgdGhpcy5zbW9rZVB1ZmZzLnB1c2goe1xuICAgICAgICB4OiBzeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgdng6IDggKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIHZ5OiAtKDI0ICsgTWF0aC5yYW5kb20oKSAqIDIyKSxcbiAgICAgICAgcmFkaXVzOiAoaXNaZXJvID8gNSA6IDgpICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGFscGhhOiBzdC5ydW5uaW5nID8gMC42NSA6IDAuMzUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IGlzWmVybyA/IDEuMTUgOiAxLjcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkFyY0JvbHRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaWQgb2YgQkFZX09SREVSKSB7XG4gICAgICBjb25zdCBidiA9IHRoaXMuYmF5VmlzdWFsc1tpZF07XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc25hcC5iYXlzW2lkXTtcbiAgICAgIGlmICghYnYgfHwgIXN0IHx8ICFzdC5ydW5uaW5nKSBjb250aW51ZTtcbiAgICAgIGlmIChpZCA9PT0gJ3N0ZWVsJyB8fCBzdC50aWVyID49IDEpIHtcbiAgICAgICAgdGhpcy5hcmNCb2x0cy5wdXNoKHtcbiAgICAgICAgICB4OiBidi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAgKiBidi5zY2FsZSxcbiAgICAgICAgICB5OiBidi55IC0gKDUwICsgTWF0aC5yYW5kb20oKSAqIDkwKSAqIGJ2LnNjYWxlLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC4xNixcbiAgICAgICAgICBjb2xvcjogc3QudGllciA9PT0gMiA/IDB4MjJmZjg4IDogaWQgPT09ICdzdGVlbCcgPyAweDk5ZWVmZiA6IDB4ZmZhYTIyLFxuICAgICAgICAgIHNlZWQ6IE1hdGgucmFuZG9tKCkgKiAxMDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zbW9rZVB1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zbW9rZVB1ZmZzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zbW9rZVB1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAucmFkaXVzICs9IDcgKiBkdDtcbiAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSAqIHQpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYXJjQm9sdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmFyY0JvbHRzW2ldO1xuICAgICAgYi5saWZlICs9IGR0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5hcmNCb2x0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gYi5saWZlIC8gYi5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCBiLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oYi54IC0gMTQsIGIueSAtIDEwKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVRvKGIueCAtIDMsIGIueSArIDQpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8oYi54ICsgNSwgYi55IC0gNik7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhiLnggKyAxNiwgYi55ICsgOCk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaXBlbGluZXMoKTogdm9pZCB7XG4gICAgdGhpcy5waXBlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgbGVmdFggPSB0aGlzLmJheVZpc3VhbHMuY2VtZW50Lng7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy52YWx2ZVg7XG4gICAgY29uc3Qgc2Fib3RhZ2VkID0gdGhpcy5zbmFwLnZhbHZlU2Fib3RhZ2VkO1xuICAgIGNvbnN0IHBpcGVDb2xvciA9IHNhYm90YWdlZFxuICAgICAgPyBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDE0KSA+IDBcbiAgICAgICAgPyAweGZmNGQ2ZFxuICAgICAgICA6IDB4ZmZhYTIyXG4gICAgICA6IDB4MjJmZjg4O1xuXG4gICAgLy8gRGFyayBzdGVlbCBjYXNpbmcgZm9yIG92ZXJoZWFkIEgyIG1haW4gbGluZVxuICAgIHRoaXMucGlwZUdmeC5saW5lU3R5bGUoMTAsIDB4MTYyMjJlLCAwLjk1KTtcbiAgICB0aGlzLnBpcGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5waXBlR2Z4Lm1vdmVUbyhsZWZ0WCwgdGhpcy5waXBlWSk7XG4gICAgdGhpcy5waXBlR2Z4LmxpbmVUbyhyaWdodFgsIHRoaXMucGlwZVkpO1xuICAgIHRoaXMucGlwZUdmeC5saW5lVG8ocmlnaHRYLCB0aGlzLnZhbHZlWSAtIDQwKTtcbiAgICB0aGlzLnBpcGVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gR2xvd2luZyBpbm5lciBoeWRyb2dlbiBjb3JlXG4gICAgY29uc3QgaGFzSDIgPSB0aGlzLnNuYXAuaDJTdG9jayA+IDA7XG4gICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgzLjUsIHBpcGVDb2xvciwgaGFzSDIgPyAwLjg1IDogMC4yNSk7XG4gICAgdGhpcy5waXBlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucGlwZUdmeC5tb3ZlVG8obGVmdFgsIHRoaXMucGlwZVkpO1xuICAgIHRoaXMucGlwZUdmeC5saW5lVG8ocmlnaHRYLCB0aGlzLnBpcGVZKTtcbiAgICB0aGlzLnBpcGVHZngubGluZVRvKHJpZ2h0WCwgdGhpcy52YWx2ZVkgLSA0MCk7XG4gICAgdGhpcy5waXBlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFZlcnRpY2FsIGRyb3AgZmVlZHMgaW50byBlYWNoIHVwZ3JhZGVkIGJheVxuICAgIGZvciAoY29uc3QgaWQgb2YgQkFZX09SREVSKSB7XG4gICAgICBjb25zdCBidiA9IHRoaXMuYmF5VmlzdWFsc1tpZF07XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc25hcC5iYXlzW2lkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZUZlZWQgPSBzdC50aWVyID49IDE7XG4gICAgICB0aGlzLnBpcGVHZngubGluZVN0eWxlKDYsIDB4MTYyMjJlLCAwLjg1KTtcbiAgICAgIHRoaXMucGlwZUdmeC5saW5lQmV0d2Vlbihidi54LCB0aGlzLnBpcGVZLCBidi54LCBidi55IC0gMTEwICogYnYuc2NhbGUpO1xuICAgICAgaWYgKGFjdGl2ZUZlZWQpIHtcbiAgICAgICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgyLjUsIHBpcGVDb2xvciwgc3QucnVubmluZyA/IDAuOTUgOiAwLjU1KTtcbiAgICAgICAgdGhpcy5waXBlR2Z4LmxpbmVCZXR3ZWVuKGJ2LngsIHRoaXMucGlwZVksIGJ2LngsIGJ2LnkgLSAxMTAgKiBidi5zY2FsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgZ2xvd2luZyBncmVlbi1oeWRyb2dlbiBmbG93IHBhY2tldHMgbW92aW5nIGZyb20gcmlnaHQgdmFsdmUgdG8gbGVmdCBiYXlzXG4gICAgaWYgKGhhc0gyICYmICFzYWJvdGFnZWQpIHtcbiAgICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxMCwgcmlnaHRYIC0gbGVmdFgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAoKHRoaXMuYW5pbUNsb2NrICogMC4yNiArIGkgLyA2KSAlIDEgKyAxKSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gcmlnaHRYIC0gcGhhc2UgKiBzcGFuO1xuICAgICAgICB0aGlzLnBpcGVHZnguZmlsbFN0eWxlKDB4OTlmZmNjLCAwLjk1KTtcbiAgICAgICAgdGhpcy5waXBlR2Z4LmZpbGxDaXJjbGUocHgsIHRoaXMucGlwZVksIDQuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V29ybGRPdmVybGF5cygpOiB2b2lkIHtcbiAgICB0aGlzLnVpR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgZm91bmRyeSBmbG9vciBhY2NlbnQgbGluZVxuICAgIHRoaXMudWlHZngubGluZVN0eWxlKDIsIDB4MmI0MTU2LCAwLjg1KTtcbiAgICB0aGlzLnVpR2Z4LmxpbmVCZXR3ZWVuKDE2LCB0aGlzLmZsb29yWSArIDIsIHRoaXMuc2NhbGUud2lkdGggLSAxNiwgdGhpcy5mbG9vclkgKyAyKTtcblxuICAgIC8vIEJheSBzZWxlY3Rpb24gYnJhY2tldCAmIGxpdmUgYmF0Y2ggcHJvZ3Jlc3MgYmFyXG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXlWaXN1YWxzW2lkXTtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zbmFwLmJheXNbaWRdO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc25hcC5zZWxlY3RlZEJheSA9PT0gaWQgJiYgdGhpcy5zbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuXG4gICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICBjb25zdCBidyA9IE1hdGgubWF4KDkyLCAzMTAgKiBidi5zY2FsZSk7XG4gICAgICAgIHRoaXMudWlHZngubGluZVN0eWxlKDIuNSwgMHgyMmZmODgsIDAuOTUpO1xuICAgICAgICB0aGlzLnVpR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ2LnggLSBidyAqIDAuNSwgdGhpcy5mbG9vclkgLSA0LCBidywgNDgsIDgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc3QucnVubmluZykge1xuICAgICAgICBjb25zdCBiYXJXID0gTWF0aC5tYXgoNzYsIDIzMCAqIGJ2LnNjYWxlKTtcbiAgICAgICAgY29uc3QgYmFySCA9IDg7XG4gICAgICAgIGNvbnN0IGJ4ID0gYnYueCAtIGJhclcgKiAwLjU7XG4gICAgICAgIGNvbnN0IGJ5ID0gYnYueSAtIDIzNSAqIGJ2LnNjYWxlO1xuICAgICAgICB0aGlzLnVpR2Z4LmZpbGxTdHlsZSgweDBiMTIxYSwgMC45KTtcbiAgICAgICAgdGhpcy51aUdmeC5maWxsUm91bmRlZFJlY3QoYnggLSAyLCBieSAtIDIsIGJhclcgKyA0LCBiYXJIICsgNCwgNCk7XG4gICAgICAgIGNvbnN0IGZpbGxDb2wgPSBzdC5hY3RpdmVIMlNob3J0YWdlIHx8IHN0LmFjdGl2ZVNhYm90YWdlSGl0ID8gMHhmZjdiNTQgOiBzdC50aWVyID09PSAyID8gMHgyMmZmODggOiAweGZmYWEyMjtcbiAgICAgICAgdGhpcy51aUdmeC5maWxsU3R5bGUoZmlsbENvbCwgMSk7XG4gICAgICAgIHRoaXMudWlHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgTWF0aC5tYXgoNCwgYmFyVyAqIHN0LnByb2dyZXNzKSwgYmFySCwgMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2Fib3RhZ2Ugd2FybmluZyBwdWxzZSByaW5nIGFyb3VuZCBWYWx2ZSBTdGF0aW9uXG4gICAgaWYgKHRoaXMuc25hcC52YWx2ZVNhYm90YWdlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDEwKTtcbiAgICAgIHRoaXMudWlHZngubGluZVN0eWxlKDMsIDB4ZmY0ZDZkLCAwLjQ1ICsgMC41ICogcHVsc2UpO1xuICAgICAgdGhpcy51aUdmeC5zdHJva2VDaXJjbGUodGhpcy52YWx2ZVgsIHRoaXMudmFsdmVZIC0gNDQsIDQyICsgcHVsc2UgKiAxNCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIENvbmNlcHRQb3B1cCwgR2xvc3NhcnlFbnRyeSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgc3RlcDogMSxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIERlY2FyYm9uaXphdGlvbiBFbmdpbmVlciEnLFxuICAgIGJvZHk6ICdTb2xhciBwYW5lbHMgYW5kIGVsZWN0cmljIGNhcnMgY2xlYW4gdXAgcG93ZXIgYW5kIHJvYWRzXHUyMDE0YnV0IENlbWVudCwgU3RlZWwsIEFtbW9uaWEgRmVydGlsaXplciwgYW5kIEpldCBGdWVsIHJlbGVhc2UgbWFzc2l2ZSBDTzIgZGlyZWN0bHkgZnJvbSBjaGVtaWNhbCByZWFjdGlvbnMhIFlvdXIgbWlzc2lvbjogdXBncmFkZSBhbGwgNCBmb3VuZHJ5IGJheXMgdG8gMHQgQ2hlbWljYWwgQ08yLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIHRpdGxlOiAnUnVuIEJhdGNoZXMgJiBNZWV0IFF1YWxpdHkgU3BlY3MnLFxuICAgIGJvZHk6ICdTZWxlY3QgYW55IGJheSBvbiB0aGUgZm91bmRyeSBmbG9vciAob3IgcHJlc3MgMVx1MjAxMzQpIGFuZCBjbGljayBSVU4gQkFUQ0ggdG8gZWFybiBDYXBpdGFsICgkKS4gV2F0Y2ggdGhlIFN0cnVjdHVyYWwgU3RyZW5ndGggU3BlYzogaWYgYSBiYXRjaCBmYWxscyBiZWxvdyBzcGVjLCBmdW5kaW5nIHJld2FyZHMgYXJlIGN1dCBpbiBoYWxmIScsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIHRpdGxlOiAnVXBncmFkZSB3aXRoIEdyZWVuIEh5ZHJvZ2VuIChIMiknLFxuICAgIGJvZHk6ICdVcGdyYWRpbmcga2lsbnMgYW5kIHNtZWx0ZXJzIGVsaW1pbmF0ZXMgY2hlbWljYWwgQ08yLCBidXQgY2xlYW4gY2hlbWlzdHJ5IG5lZWRzIEdyZWVuIEh5ZHJvZ2VuIChIMikuIE9wZW4gdGhlIEgyIE1hcmtldCB0byBidXkgSDIgd2hlbiBzb2xhci93aW5kIHN1cnBsdXNlcyBtYWtlIHByaWNlcyBjaGVhcCEnLFxuICB9LFxuICB7XG4gICAgc3RlcDogNCxcbiAgICB0aXRsZTogJ0xvYW5zICYgUGlwZWxpbmUgU2VjdXJpdHknLFxuICAgIGJvZHk6ICdJZiBIMiBwcmljZXMgc3Bpa2UsIHlvdSBjYW4gdGFrZSBhIFNob3J0LVRlcm0gQmFuayBMb2FuICh3aXRoIGludGVyZXN0IHJlcGFpZCBmcm9tIGZ1dHVyZSBwYXlvdXRzKS4gV2F0Y2ggdGhlIFBpcGVsaW5lIEludGFrZSBWYWx2ZSBvbiB0aGUgcmlnaHRcdTIwMTRmb3NzaWwgcml2YWxzIG1heSB0YW1wZXIgd2l0aCBpdCB1bmxlc3MgeW91IGluc3RhbGwgU2VjdXJpdHkgVXBncmFkZXMhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdFBvcHVwPiA9IHtcbiAgY2hlbWljYWxfY28yOiB7XG4gICAgaWQ6ICdjaGVtaWNhbF9jbzInLFxuICAgIGJhZGdlOiAnQ0hFTUlTVFJZIEFMRVJUJyxcbiAgICB0aXRsZTogJ1doeSBFbGVjdHJpY2l0eSBBbG9uZSBJc25cdTIwMTl0IEVub3VnaCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3VyIGZpcnN0IGxlZ2FjeSBiYXRjaCBlbWl0dGVkIGRpcmVjdCBjaGVtaWNhbCBDTzIhIE1ha2luZyBjZW1lbnQgaGVhdHMgbGltZXN0b25lIHJvY2sgKHJlbGVhc2luZyBDTzIgZnJvbSB0aGUgc3RvbmUpLCBhbmQgYmxhc3QtZnVybmFjZSBzdGVlbCB1c2VzIGNvYWwgY2FyYm9uIHRvIHN0cmlwIG94eWdlbiBmcm9tIGlyb24gb3JlLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdUb2dldGhlciwgY2VtZW50LCBzdGVlbCwgY2hlbWljYWxzLCBhbmQgaGVhdnkgdHJhbnNwb3J0IGNyZWF0ZSBuZWFybHkgMzAlIG9mIGdsb2JhbCBncmVlbmhvdXNlIGVtaXNzaW9ucy4nLFxuICAgIHRpcDogJ1NhdmUgdXAgQ2FwaXRhbCAoJCkgdG8gdXBncmFkZSB0aGlzIGJheSB0byBjbGVhbiBjaGVtaXN0cnlcdTIwMTR5b3Ugd2lsbCBlbGltaW5hdGUgaXRzIGNoZW1pY2FsIENPMiEnLFxuICB9LFxuICBzdWJwYXJfcXVhbGl0eToge1xuICAgIGlkOiAnc3VicGFyX3F1YWxpdHknLFxuICAgIGJhZGdlOiAnU1BFQyBXQVJOSU5HJyxcbiAgICB0aXRsZTogJ1N1YnBhciBCYXRjaCBRdWFsaXR5IEN1dCBZb3VyIEZ1bmRpbmchJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1RoYXQgYmF0Y2ggZmVsbCBiZWxvdyB0aGUgbWluaW11bSBTdHJ1Y3R1cmFsIFN0cmVuZ3RoIFNwZWMhIFdlYWsgY29uY3JldGUgY2FuIGNyYWNrIGJyaWRnZXMgYW5kIGltcHVyZSBzdGVlbCBmYWlscyBzYWZldHkgdGVzdHMsIHNvIGJ1eWVycyBwYWlkIGEgcmVkdWNlZCByZXdhcmQuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgZW5naW5lZXJzIHRlc3QgZXZlcnkgYmF0Y2ggb2YgY29uY3JldGUgYW5kIHN0ZWVsIGZvciBzdHJlbmd0aCBiZWZvcmUgY2VydGlmeWluZyBpdCBmb3IgYnVpbGRpbmdzIG9yIGFpcnBsYW5lcy4nLFxuICAgIHRpcDogJ1VzZSBTdGFuZGFyZCBvciBQcmVjaXNpb24gU3BlYyBtb2RlLCBrZWVwIHlvdXIgSDIgdGFuayBzdG9ja2VkLCBhbmQgY2xlYXIgYW55IHZhbHZlIHRhbXBlcmluZyBiZWZvcmUgcnVubmluZyBiYXRjaGVzLicsXG4gIH0sXG4gIGgyX21hcmtldDoge1xuICAgIGlkOiAnaDJfbWFya2V0JyxcbiAgICBiYWRnZTogJ0VORVJHWSBNQVJLRVQnLFxuICAgIHRpdGxlOiAnR3JlZW4gSHlkcm9nZW4gUGlwZWxpbmUgTWFya2V0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0dyZWVuIEh5ZHJvZ2VuIChIMikgaXMgbWFkZSBieSBzcGxpdHRpbmcgd2F0ZXIgKEgyTykgd2l0aCByZW5ld2FibGUgd2luZCBhbmQgc29sYXIgZWxlY3RyaWNpdHkuIEJlY2F1c2Ugc3VubnkgYW5kIHdpbmR5IGhvdXJzIGNoYW5nZSwgcGlwZWxpbmUgSDIgcHJpY2VzIHJpc2UgYW5kIGZhbGwhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0luZHVzdHJpYWwgcGxhbnRzIHN0b3JlIGV4dHJhIGdyZWVuIGh5ZHJvZ2VuIGluIGhpZ2gtcHJlc3N1cmUgdGFua3MgZHVyaW5nIGNoZWFwIHJlbmV3YWJsZSBzdXJwbHVzZXMuJyxcbiAgICB0aXA6ICdCdXkgZXh0cmEgSDIgd2hlbiB0aGUgbWFya2V0IHNob3dzIFNVUlBMVVMgKGdyZWVuKSBhbmQgYXZvaWQgYmlnIGJ1eXMgZHVyaW5nIFBSSUNFIFNQSUtFUyAoYW1iZXIvcmVkKSEnLFxuICB9LFxuICBiYW5rX2xvYW46IHtcbiAgICBpZDogJ2JhbmtfbG9hbicsXG4gICAgYmFkZ2U6ICdGSU5BTkNFIDEwMScsXG4gICAgdGl0bGU6ICdTaG9ydC1UZXJtIEJhbmsgTG9hbnMgJiBJbnRlcmVzdCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIHNob3J0LXRlcm0gbG9hbiBnaXZlcyB5b3UgaW5zdGFudCBjYXNoIHRvIGJ1eSBIMiBkdXJpbmcgYSBwcmljZSBzcGlrZSBvciBmaW5pc2ggYSBrZXkgdXBncmFkZVx1MjAxNGJ1dCB5b3UgcGF5IGJhY2sgdGhlIHByaW5jaXBhbCBQTFVTIGludGVyZXN0LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdXaGlsZSBhIGxvYW4gaXMgdW5wYWlkLCAzMCVcdTIwMTMzNSUgb2YgZXZlcnkgZnV0dXJlIGJhdGNoIHBheW91dCBpcyBhdXRvbWF0aWNhbGx5IHdpdGhoZWxkIHVudGlsIHRoZSBiYWxhbmNlIHJlYWNoZXMgJDAuJyxcbiAgICB0aXA6ICdPbmx5IGJvcnJvdyB3aGF0IHlvdSBuZWVkIHRvIHVubG9jayBoaWdoZXItcGF5aW5nIGNsZWFuIGJheXMsIHRoZW4gcmVwYXkgZWFybHkgd2hlbiB5b3UgaGF2ZSBleHRyYSBjYXNoIScsXG4gIH0sXG4gIHJpdmFsX3ZhbHZlOiB7XG4gICAgaWQ6ICdyaXZhbF92YWx2ZScsXG4gICAgYmFkZ2U6ICdQSVBFTElORSBBTEVSVCEnLFxuICAgIHRpdGxlOiAnUml2YWwgSW50ZXJmZXJlbmNlIGF0IHRoZSBJbnRha2UgVmFsdmUhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0Egcml2YWwgZm9zc2lsLWZ1ZWwgY29uZ2xvbWVyYXRlIHRhbXBlcmVkIHdpdGggeW91ciBIMiBQaXBlbGluZSBJbnRha2UgVmFsdmUhIExvdyBoeWRyb2dlbiBwcmVzc3VyZSB3aWxsIHJ1aW4gYmF0Y2ggc3RyZW5ndGggc3BlY3MgYW5kIHJhaXNlIEgyIGRlbGl2ZXJ5IGNvc3RzLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsIGluZHVzdHJpYWwgaW5mcmFzdHJ1Y3R1cmUgdXNlcyBhcm1vcmVkIHBoeXNpY2FsIGxvY2tzIGFuZCBhdXRvbWF0ZWQgcHJlc3N1cmUgc2Vuc29ycyB0byBwcm90ZWN0IGNsZWFuLWVuZXJneSBwaXBlbGluZXMuJyxcbiAgICB0aXA6ICdDbGljayB0aGUgZmxhc2hpbmcgVmFsdmUgU3RhdGlvbiAob3IgUFVSR0UgVkFMVkUpIHJpZ2h0IGF3YXksIGFuZCBpbnN0YWxsIFNlY3VyaXR5IFVwZ3JhZGVzIHRvIGJsb2NrIGZ1dHVyZSBhdHRhY2tzIScsXG4gIH0sXG4gIGNsZWFuX3VwZ3JhZGU6IHtcbiAgICBpZDogJ2NsZWFuX3VwZ3JhZGUnLFxuICAgIGJhZGdlOiAnQ0xFQU4gVEVDSCBVTkxPQ0tFRCcsXG4gICAgdGl0bGU6ICdaZXJvLUNhcmJvbiBDaGVtaXN0cnkgT25saW5lIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBd2Vzb21lIGVuZ2luZWVyaW5nISBVcGdyYWRpbmcgdGhpcyBiYXkgcmVwbGFjZWQgZGlydHkgZm9zc2lsIHJlYWN0aW9ucyB3aXRoIGNsZWFuIGluZHVzdHJpYWwgY2hlbWlzdHJ5XHUyMDE0Y3V0dGluZyBDTzIgZW1pc3Npb25zIGFuZCBib29zdGluZyBiYXRjaCBmdW5kaW5nIHJld2FyZHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0tlZXAgeW91ciBHcmVlbiBIeWRyb2dlbiB0YW5rIHN1cHBsaWVkIHNvIHlvdXIgdXBncmFkZWQgcmVhY3RvcnMgcnVuIGF0IHBlYWsgc3RydWN0dXJhbCBzdHJlbmd0aC4nLFxuICAgIHRpcDogJ1VwZ3JhZGUgYWxsIDQgYmF5cyB0byBUaWVyIDIgKDB0IENPMikgdG8gYWNoaWV2ZSBaZXJvLUNhcmJvbiBGb3VuZHJ5IENlcnRpZmljYXRpb24hJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnRGlyZWN0IENoZW1pY2FsIENPMicsXG4gICAgc2ltcGxlTWVhbmluZzpcbiAgICAgICdDYXJib24gZGlveGlkZSBjcmVhdGVkIGRpcmVjdGx5IGJ5IGEgY2hlbWljYWwgcmVhY3Rpb24gKGxpa2UgYmFraW5nIGxpbWVzdG9uZSBvciBtZWx0aW5nIGlyb24gb3JlIHdpdGggY29hbCksIG5vdCBqdXN0IGZyb20gYnVybmluZyBmdWVsIGZvciBlbGVjdHJpY2l0eS4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdFdmVuIDEwMCUgc29sYXIgZWxlY3RyaWNpdHkgY2Fubm90IHN0b3AgY2hlbWljYWwgQ08yXHUyMDE0d2UgaGF2ZSB0byByZWRlc2lnbiB0aGUgY2hlbWljYWwgcmVjaXBlIGl0c2VsZi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0NsaW5rZXIgKFBvcnRsYW5kIENlbWVudCknLFxuICAgIHNpbXBsZU1lYW5pbmc6XG4gICAgICAnSGFyZCwgbWFyYmxlLXNpemVkIG5vZHVsZXMgbWFkZSBieSBiYWtpbmcgY3J1c2hlZCBsaW1lc3RvbmUgaW4gYSAxLDQ1MFx1MDBCMEMga2lsbiwgdGhlbiBncm91bmQgaW50byBncmF5IGNlbWVudCBwb3dkZXIuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnTWFraW5nIGNsaW5rZXIgY2F1c2VzIH44JSBvZiBnbG9iYWwgQ08yLiBMb3ctY2xpbmtlciBjbGF5IGJsZW5kcyBhbmQgbWluZXJhbCBjdXJpbmcgc2xhc2ggdGhvc2UgZW1pc3Npb25zLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnR3JlZW4gSHlkcm9nZW4gKEgyKScsXG4gICAgc2ltcGxlTWVhbmluZzpcbiAgICAgICdDbGVhbiBoeWRyb2dlbiBnYXMgbWFkZSBieSB1c2luZyByZW5ld2FibGUgd2luZCBvciBzb2xhciBlbGVjdHJpY2l0eSB0byBzcGxpdCB3YXRlciAoSDJPKSBpbnRvIGh5ZHJvZ2VuIGFuZCBveHlnZW4uJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnR3JlZW4gSDIgY2FuIHJlcGxhY2UgY29hbCBpbiBzdGVlbG1ha2luZywgcmVwbGFjZSBuYXR1cmFsIGdhcyBpbiBmZXJ0aWxpemVyLCBhbmQgaGVscCBzeW50aGVzaXplIGNsZWFuIGpldCBmdWVsLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRFJJICYgRWxlY3RyaWMgQXJjIEZ1cm5hY2UnLFxuICAgIHNpbXBsZU1lYW5pbmc6XG4gICAgICAnRGlyZWN0IFJlZHVjZWQgSXJvbiAoRFJJKSB1c2VzIGdyZWVuIGh5ZHJvZ2VuIHRvIHN0cmlwIG94eWdlbiBmcm9tIGlyb24gb3JlIChtYWtpbmcgc3RlYW0gaW5zdGVhZCBvZiBDTzIpLCB0aGVuIGFuIEVsZWN0cmljIEFyYyBGdXJuYWNlIG1lbHRzIGl0IGludG8gc3Ryb25nIHN0ZWVsLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1JlcGxhY2VzIGNvYWwgYmxhc3QgZnVybmFjZXMgYW5kIGN1dHMgc3RlZWxtYWtpbmcgQ08yIGJ5IG92ZXIgOTUlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnSGFiZXItQm9zY2ggQW1tb25pYScsXG4gICAgc2ltcGxlTWVhbmluZzpcbiAgICAgICdUaGUgaW5kdXN0cmlhbCBwcm9jZXNzIHRoYXQgY29tYmluZXMgbml0cm9nZW4gZnJvbSBhaXIgd2l0aCBoeWRyb2dlbiB1bmRlciBoaWdoIHByZXNzdXJlIHRvIG1ha2UgYW1tb25pYSAoTkgzKSBjcm9wIGZlcnRpbGl6ZXIuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnU3dpdGNoaW5nIGl0cyBoeWRyb2dlbiBzb3VyY2UgZnJvbSBuYXR1cmFsIGdhcyB0byBncmVlbiBoeWRyb2dlbiBmZWVkcyB0aGUgd29ybGQgd2l0aG91dCBmb3NzaWwgZW1pc3Npb25zLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3ludGhldGljIGUtRnVlbCcsXG4gICAgc2ltcGxlTWVhbmluZzpcbiAgICAgICdMaXF1aWQgYXZpYXRpb24gZnVlbCBidWlsdCBieSBjb21iaW5pbmcgQ08yIGNhcHR1cmVkIGZyb20gdGhlIGFpciB3aXRoIGdyZWVuIGh5ZHJvZ2VuLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0xldHMgbG9uZy1kaXN0YW5jZSBhaXJwbGFuZXMgZmx5IHVzaW5nIGV4aXN0aW5nIGVuZ2luZXMgaW4gYSBjbG9zZWQgY2FyYm9uIGxvb3AuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTdHJ1Y3R1cmFsIFN0cmVuZ3RoIFNwZWMnLFxuICAgIHNpbXBsZU1lYW5pbmc6XG4gICAgICAnVGhlIG1pbmltdW0gc2FmZXR5IGFuZCBkdXJhYmlsaXR5IHNjb3JlIHJlcXVpcmVkIGZvciBjb25jcmV0ZSwgc3RlZWwsIGZlcnRpbGl6ZXIsIG9yIGpldCBmdWVsIGJlZm9yZSBjdXN0b21lcnMgd2lsbCBwYXkgZnVsbCBwcmljZS4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdDdXR0aW5nIGNvcm5lcnMgb3IgcnVubmluZyBvdXQgb2YgSDIgbWFrZXMgd2VhayBiYXRjaGVzIHRoYXQgZWFybiByZWR1Y2VkIGZ1bmRpbmcuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdMb2FuIEludGVyZXN0JyxcbiAgICBzaW1wbGVNZWFuaW5nOlxuICAgICAgJ1RoZSBleHRyYSBmZWUgY2hhcmdlZCBieSBhIGJhbmsgZm9yIGJvcnJvd2luZyBtb25leSBub3cgYW5kIHBheWluZyBpdCBiYWNrIGxhdGVyLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1NtYXJ0IGxvYW5zIGhlbHAgc3Vydml2ZSBwcmljZSBzcGlrZXMsIGJ1dCB1bnBhaWQgZGVidCB0YWtlcyBhIGJpdGUgb3V0IG9mIGV2ZXJ5IGZ1dHVyZSBwYXlvdXQuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEJBWV9PUkRFUiwgQkFZUywgTE9BTl9PRkZFUlMsIFNFQ1VSSVRZX1RJRVJTIH0gZnJvbSAnLi4vZGF0YS9iYXlzJztcbmltcG9ydCB7IENPTkNFUFRfUE9QVVBTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHtcbiAgQmF5SWQsXG4gIEJheVJ1bnRpbWVTdGF0ZSxcbiAgQ29uY2VwdElkLFxuICBDb25jZXB0UG9wdXAsXG4gIEZvdW5kcnlTbmFwc2hvdCxcbiAgTWFya2V0UGhhc2UsXG4gIFBheW91dEV2ZW50LFxuICBRdWFsaXR5TW9kZSxcbiAgU2NyZWVuTW9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEZvdW5kcnlFdmVudHMge1xuICBzdGF0ZUNoYW5nZTogKHNuYXA6IEZvdW5kcnlTbmFwc2hvdCkgPT4gdm9pZDtcbiAgYmF0Y2hTdGFydDogKGJheUlkOiBCYXlJZCwgdGllcjogbnVtYmVyKSA9PiB2b2lkO1xuICBiYXRjaENvbXBsZXRlOiAoZXZ0OiBQYXlvdXRFdmVudCkgPT4gdm9pZDtcbiAgYmF5VXBncmFkZWQ6IChiYXlJZDogQmF5SWQsIG5ld1RpZXI6IG51bWJlcikgPT4gdm9pZDtcbiAgaDJQdXJjaGFzZWQ6IChrZzogbnVtYmVyLCBjb3N0OiBudW1iZXIpID0+IHZvaWQ7XG4gIGxvYW5UYWtlbjogKHByaW5jaXBhbDogbnVtYmVyLCB0b3RhbE93ZWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgbG9hblJlcGFpZDogKGFtb3VudDogbnVtYmVyLCByZW1haW5pbmc6IG51bWJlcikgPT4gdm9pZDtcbiAgc2VjdXJpdHlVcGdyYWRlZDogKGxldmVsOiBudW1iZXIpID0+IHZvaWQ7XG4gIHNhYm90YWdlU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIHNhYm90YWdlQmxvY2tlZDogKCkgPT4gdm9pZDtcbiAgc2Fib3RhZ2VDbGVhcmVkOiAoKSA9PiB2b2lkO1xuICB0b2FzdDogKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2FsZXJ0JykgPT4gdm9pZDtcbiAgdmljdG9yeTogKHNuYXA6IEZvdW5kcnlTbmFwc2hvdCkgPT4gdm9pZDtcbiAgZ2FtZW92ZXI6IChzbmFwOiBGb3VuZHJ5U25hcHNob3QpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBGb3VuZHJ5U2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPEZvdW5kcnlFdmVudHM+IHtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNhcGl0YWwgPSA0NDA7XG4gIHByaXZhdGUgaDJTdG9jayA9IDQ1O1xuICBwcml2YXRlIGgyVGFua0xldmVsID0gMDtcbiAgcHJpdmF0ZSBoMkNhcGFjaXR5ID0gMTIwO1xuICBwcml2YXRlIGgyUHJpY2UgPSA3O1xuICBwcml2YXRlIG1hcmtldFBoYXNlOiBNYXJrZXRQaGFzZSA9ICdub3JtYWwnO1xuICBwcml2YXRlIG1hcmtldEhpc3Rvcnk6IG51bWJlcltdID0gWzgsIDcsIDYsIDcsIDgsIDddO1xuICBwcml2YXRlIG1hcmtldFRpbWVyID0gOS4wO1xuICBwcml2YXRlIG1hcmtldFRpY2tJbmRleCA9IDA7XG5cbiAgcHJpdmF0ZSBsb2FuQmFsYW5jZSA9IDA7XG4gIHByaXZhdGUgbG9hbnNUYWtlbiA9IDA7XG4gIHByaXZhdGUgc2VjdXJpdHlMZXZlbDogMCB8IDEgfCAyID0gMDtcbiAgcHJpdmF0ZSB2YWx2ZVNhYm90YWdlZCA9IGZhbHNlO1xuICBwcml2YXRlIHZhbHZlU2Fib3RhZ2VUaW1lciA9IDA7XG4gIHByaXZhdGUgbmV4dFNhYm90YWdlQ29vbGRvd24gPSAyNjtcblxuICBwcml2YXRlIHRvdGFsQ28yRW1pdHRlZCA9IDA7XG4gIHByaXZhdGUgcXVhbGl0eVN1bSA9IDA7XG4gIHByaXZhdGUgYmF0Y2hlc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgY3ljbGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRCYXk6IEJheUlkID0gJ2NlbWVudCc7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgYWN0aXZlUG9wdXA6IENvbmNlcHRQb3B1cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNhbmRib3hBZnRlclZpY3RvcnkgPSBmYWxzZTtcblxuICBwcml2YXRlIGJheXM6IFJlY29yZDxCYXlJZCwgQmF5UnVudGltZVN0YXRlPjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuYmF5cyA9IHRoaXMuY3JlYXRlSW5pdGlhbEJheXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbEJheXMoKTogUmVjb3JkPEJheUlkLCBCYXlSdW50aW1lU3RhdGU+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8QmF5SWQsIEJheVJ1bnRpbWVTdGF0ZT47XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIG91dFtpZF0gPSB7XG4gICAgICAgIGlkLFxuICAgICAgICB0aWVyOiAwLFxuICAgICAgICBxdWFsaXR5TW9kZTogJ3N0YW5kYXJkJyxcbiAgICAgICAgcnVubmluZzogZmFsc2UsXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBlbGFwc2VkOiAwLFxuICAgICAgICBkdXJhdGlvbjogQkFZU1tpZF0udGllcnNbMF0uYmF0Y2hEdXJhdGlvbixcbiAgICAgICAgbGFzdFF1YWxpdHk6IEJBWVNbaWRdLnRpZXJzWzBdLmJhc2VRdWFsaXR5LFxuICAgICAgICBsYXN0UGF5b3V0OiAwLFxuICAgICAgICBsYXN0U3VicGFyOiBmYWxzZSxcbiAgICAgICAgYmF0Y2hlc0NvbXBsZXRlZDogMCxcbiAgICAgICAgYWN0aXZlSDJTaG9ydGFnZTogZmFsc2UsXG4gICAgICAgIGFjdGl2ZVNhYm90YWdlSGl0OiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQodG9TY3JlZW46IFNjcmVlbk1vZGUgPSAncGxheWluZycsIHNob3dUdXRvcmlhbCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRvU2NyZWVuO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jYXBpdGFsID0gNDQwO1xuICAgIHRoaXMuaDJTdG9jayA9IDQ1O1xuICAgIHRoaXMuaDJUYW5rTGV2ZWwgPSAwO1xuICAgIHRoaXMuaDJDYXBhY2l0eSA9IDEyMDtcbiAgICB0aGlzLmgyUHJpY2UgPSA3O1xuICAgIHRoaXMubWFya2V0UGhhc2UgPSAnbm9ybWFsJztcbiAgICB0aGlzLm1hcmtldEhpc3RvcnkgPSBbOCwgNywgNiwgNywgOCwgN107XG4gICAgdGhpcy5tYXJrZXRUaW1lciA9IDkuMDtcbiAgICB0aGlzLm1hcmtldFRpY2tJbmRleCA9IDA7XG4gICAgdGhpcy5sb2FuQmFsYW5jZSA9IDA7XG4gICAgdGhpcy5sb2Fuc1Rha2VuID0gMDtcbiAgICB0aGlzLnNlY3VyaXR5TGV2ZWwgPSAwO1xuICAgIHRoaXMudmFsdmVTYWJvdGFnZWQgPSBmYWxzZTtcbiAgICB0aGlzLnZhbHZlU2Fib3RhZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5uZXh0U2Fib3RhZ2VDb29sZG93biA9IDI2O1xuICAgIHRoaXMudG90YWxDbzJFbWl0dGVkID0gMDtcbiAgICB0aGlzLnF1YWxpdHlTdW0gPSAwO1xuICAgIHRoaXMuYmF0Y2hlc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5jeWNsZVRpbWUgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRCYXkgPSAnY2VtZW50JztcbiAgICB0aGlzLmJheXMgPSB0aGlzLmNyZWF0ZUluaXRpYWxCYXlzKCk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLnNhbmRib3hBZnRlclZpY3RvcnkgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdG9TY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzaG93VHV0b3JpYWw7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKHNob3dUdXRvcmlhbCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0KCdwbGF5aW5nJywgc2hvd1R1dG9yaWFsKTtcbiAgfVxuXG4gIHB1YmxpYyBjb250aW51ZVNhbmRib3goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2FuZGJveEFmdGVyVmljdG9yeSA9IHRydWU7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGlzUGF1c2VkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBhdXNlZCB8fCB0aGlzLnR1dG9yaWFsQWN0aXZlIHx8IHRoaXMuYWN0aXZlUG9wdXAgIT09IG51bGwgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJztcbiAgfVxuXG4gIHB1YmxpYyBnZXRJbml0aWFsQ28yUGVyQ3ljbGUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gQkFZX09SREVSLnJlZHVjZSgoc3VtLCBpZCkgPT4gc3VtICsgQkFZU1tpZF0udGllcnNbMF0uY28yUGVyQmF0Y2gsIDApO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsQ28yUGVyQ3ljbGUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gQkFZX09SREVSLnJlZHVjZSgoc3VtLCBpZCkgPT4gc3VtICsgQkFZU1tpZF0udGllcnNbdGhpcy5iYXlzW2lkXS50aWVyXS5jbzJQZXJCYXRjaCwgMCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogRm91bmRyeVNuYXBzaG90IHtcbiAgICBjb25zdCBpbml0aWFsQ28yID0gdGhpcy5nZXRJbml0aWFsQ28yUGVyQ3ljbGUoKTtcbiAgICBjb25zdCBjdXJyZW50Q28yID0gdGhpcy5nZXRUb3RhbENvMlBlckN5Y2xlKCk7XG4gICAgY29uc3QgcmVkdWN0aW9uUGN0ID0gTWF0aC5yb3VuZCgoKGluaXRpYWxDbzIgLSBjdXJyZW50Q28yKSAvIGluaXRpYWxDbzIpICogMTAwKTtcbiAgICBjb25zdCBhdmdRdWFsaXR5ID1cbiAgICAgIHRoaXMuYmF0Y2hlc0NvbXBsZXRlZCA+IDAgPyBNYXRoLnJvdW5kKHRoaXMucXVhbGl0eVN1bSAvIHRoaXMuYmF0Y2hlc0NvbXBsZXRlZCkgOiA4NTtcbiAgICBjb25zdCBiYXlDb3B5ID0ge30gYXMgUmVjb3JkPEJheUlkLCBCYXlSdW50aW1lU3RhdGU+O1xuICAgIGZvciAoY29uc3QgaWQgb2YgQkFZX09SREVSKSB7XG4gICAgICBiYXlDb3B5W2lkXSA9IHsgLi4udGhpcy5iYXlzW2lkXSB9O1xuICAgIH1cbiAgICBjb25zdCBiYXlJZHggPSBCQVlfT1JERVIuaW5kZXhPZih0aGlzLnNlbGVjdGVkQmF5KTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gMCA6IDEsXG4gICAgICBjYXBpdGFsOiBNYXRoLnJvdW5kKHRoaXMuY2FwaXRhbCksXG4gICAgICBoMlN0b2NrOiBNYXRoLnJvdW5kKHRoaXMuaDJTdG9jayksXG4gICAgICBoMkNhcGFjaXR5OiB0aGlzLmgyQ2FwYWNpdHksXG4gICAgICBoMlRhbmtMZXZlbDogdGhpcy5oMlRhbmtMZXZlbCxcbiAgICAgIGgyUHJpY2U6IHRoaXMuaDJQcmljZSxcbiAgICAgIG1hcmtldFBoYXNlOiB0aGlzLm1hcmtldFBoYXNlLFxuICAgICAgbWFya2V0SGlzdG9yeTogWy4uLnRoaXMubWFya2V0SGlzdG9yeV0sXG4gICAgICBsb2FuQmFsYW5jZTogTWF0aC5yb3VuZCh0aGlzLmxvYW5CYWxhbmNlKSxcbiAgICAgIGxvYW5zVGFrZW46IHRoaXMubG9hbnNUYWtlbixcbiAgICAgIHNlY3VyaXR5TGV2ZWw6IHRoaXMuc2VjdXJpdHlMZXZlbCxcbiAgICAgIHZhbHZlU2Fib3RhZ2VkOiB0aGlzLnZhbHZlU2Fib3RhZ2VkLFxuICAgICAgdmFsdmVTYWJvdGFnZVRpbWVyOiBNYXRoLnJvdW5kKHRoaXMudmFsdmVTYWJvdGFnZVRpbWVyKSxcbiAgICAgIHRvdGFsQ28yUGVyQ3ljbGU6IGN1cnJlbnRDbzIsXG4gICAgICBpbml0aWFsQ28yUGVyQ3ljbGU6IGluaXRpYWxDbzIsXG4gICAgICBjbzJSZWR1Y3Rpb25QY3Q6IHJlZHVjdGlvblBjdCxcbiAgICAgIHRvdGFsQ28yRW1pdHRlZDogTWF0aC5yb3VuZCh0aGlzLnRvdGFsQ28yRW1pdHRlZCksXG4gICAgICBhdmdRdWFsaXR5LFxuICAgICAgYmF0Y2hlc0NvbXBsZXRlZDogdGhpcy5iYXRjaGVzQ29tcGxldGVkLFxuICAgICAgY3ljbGVUaW1lOiBOdW1iZXIodGhpcy5jeWNsZVRpbWUudG9GaXhlZCgyKSksXG4gICAgICBzZWxlY3RlZEJheTogdGhpcy5zZWxlY3RlZEJheSxcbiAgICAgIGJheXM6IGJheUNvcHksXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBhY3RpdmVQb3B1cDogdGhpcy5hY3RpdmVQb3B1cCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBiYXlJZHggKiAyMjAgKyAxODAsXG4gICAgICAgIHk6IDQyMCxcbiAgICAgICAgc2VsZWN0ZWRCYXk6IHRoaXMuc2VsZWN0ZWRCYXksXG4gICAgICAgIGNhcGl0YWw6IE1hdGgucm91bmQodGhpcy5jYXBpdGFsKSxcbiAgICAgICAgaDJTdG9jazogTWF0aC5yb3VuZCh0aGlzLmgyU3RvY2spLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBDT05DRVBUX1BPUFVQU1tpZF07XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzUG9wdXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlUG9wdXApIHtcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RCYXkoYmF5SWQ6IEJheUlkKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEJheSA9IGJheUlkO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UXVhbGl0eU1vZGUoYmF5SWQ6IEJheUlkLCBtb2RlOiBRdWFsaXR5TW9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1tiYXlJZF07XG4gICAgaWYgKGJheS5ydW5uaW5nKSByZXR1cm47XG4gICAgYmF5LnF1YWxpdHlNb2RlID0gbW9kZTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmVjdGl2ZUgyVW5pdFByaWNlKCk6IG51bWJlciB7XG4gICAgY29uc3QgZGlzY291bnQgPSBTRUNVUklUWV9USUVSU1t0aGlzLnNlY3VyaXR5TGV2ZWxdLmgyRGlzY291bnQ7XG4gICAgY29uc3Qgc2Fib3RhZ2VTdXJjaGFyZ2UgPSB0aGlzLnZhbHZlU2Fib3RhZ2VkID8gMS4yNSA6IDEuMDtcbiAgICByZXR1cm4gTWF0aC5tYXgoMywgTWF0aC5yb3VuZCh0aGlzLmgyUHJpY2UgKiAoMSAtIGRpc2NvdW50KSAqIHNhYm90YWdlU3VyY2hhcmdlKSk7XG4gIH1cblxuICBwdWJsaWMgcnVuQmF0Y2goYmF5SWQ6IEJheUlkID0gdGhpcy5zZWxlY3RlZEJheSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYmF5ID0gdGhpcy5iYXlzW2JheUlkXTtcbiAgICBpZiAoYmF5LnJ1bm5pbmcpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHNwZWMgPSBCQVlTW2JheUlkXS50aWVyc1tiYXkudGllcl07XG4gICAgY29uc3QgY2F0YWx5c3RDb3N0ID0gYmF5LnF1YWxpdHlNb2RlID09PSAncHJlY2lzaW9uJyA/IDMwIDogMDtcbiAgICBpZiAoY2F0YWx5c3RDb3N0ID4gMCAmJiB0aGlzLmNhcGl0YWwgPCBjYXRhbHlzdENvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAkJHtjYXRhbHlzdENvc3R9IGZvciBQcmVjaXNpb24gU3BlYyBjYXRhbHlzdCFgLCAnd2FybicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmNhcGl0YWwgLT0gY2F0YWx5c3RDb3N0O1xuXG4gICAgbGV0IGgyU2hvcnRhZ2UgPSBmYWxzZTtcbiAgICBpZiAoc3BlYy5oMlJlcXVpcmVkID4gMCkge1xuICAgICAgaWYgKHRoaXMuaDJTdG9jayA+PSBzcGVjLmgyUmVxdWlyZWQpIHtcbiAgICAgICAgdGhpcy5oMlN0b2NrIC09IHNwZWMuaDJSZXF1aXJlZDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaDJTdG9jayA9IDA7XG4gICAgICAgIGgyU2hvcnRhZ2UgPSB0cnVlO1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYCR7QkFZU1tiYXlJZF0udGl0bGV9OiBMb3cgSDIhIEJhdGNoIHF1YWxpdHkgd2lsbCBzdWZmZXIuYCwgJ3dhcm4nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBkdXJhdGlvbk11bHQgPVxuICAgICAgYmF5LnF1YWxpdHlNb2RlID09PSAncnVzaCcgPyAwLjc4IDogYmF5LnF1YWxpdHlNb2RlID09PSAncHJlY2lzaW9uJyA/IDEuMTUgOiAxLjA7XG4gICAgYmF5LnJ1bm5pbmcgPSB0cnVlO1xuICAgIGJheS5lbGFwc2VkID0gMDtcbiAgICBiYXkucHJvZ3Jlc3MgPSAwO1xuICAgIGJheS5kdXJhdGlvbiA9IE51bWJlcigoc3BlYy5iYXRjaER1cmF0aW9uICogZHVyYXRpb25NdWx0KS50b0ZpeGVkKDIpKTtcbiAgICBiYXkuYWN0aXZlSDJTaG9ydGFnZSA9IGgyU2hvcnRhZ2U7XG4gICAgYmF5LmFjdGl2ZVNhYm90YWdlSGl0ID0gdGhpcy52YWx2ZVNhYm90YWdlZCAmJiBzcGVjLmgyUmVxdWlyZWQgPiAwO1xuXG4gICAgdGhpcy5lbWl0KCdiYXRjaFN0YXJ0JywgYmF5SWQsIGJheS50aWVyKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJ1bkFsbFJlYWR5QmF0Y2hlcygpOiBudW1iZXIge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIGlmICghdGhpcy5iYXlzW2lkXS5ydW5uaW5nICYmIHRoaXMucnVuQmF0Y2goaWQpKSB7XG4gICAgICAgIGNvdW50ICs9IDE7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyB1cGdyYWRlQmF5KGJheUlkOiBCYXlJZCA9IHRoaXMuc2VsZWN0ZWRCYXkpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1tiYXlJZF07XG4gICAgaWYgKGJheS50aWVyID49IDIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBuZXh0VGllciA9IChiYXkudGllciArIDEpIGFzIDEgfCAyO1xuICAgIGNvbnN0IG5leHRTcGVjID0gQkFZU1tiYXlJZF0udGllcnNbbmV4dFRpZXJdO1xuICAgIGlmICh0aGlzLmNhcGl0YWwgPCBuZXh0U3BlYy51cGdyYWRlQ29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkICQke25leHRTcGVjLnVwZ3JhZGVDb3N0fSB0byBpbnN0YWxsICR7bmV4dFNwZWMuc2hvcnROYW1lfS5gLCAnd2FybicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuY2FwaXRhbCAtPSBuZXh0U3BlYy51cGdyYWRlQ29zdDtcbiAgICBiYXkudGllciA9IG5leHRUaWVyO1xuICAgIHRoaXMuc2NvcmUgKz0gbmV4dFRpZXIgPT09IDIgPyA2MDAgOiAzMDA7XG5cbiAgICB0aGlzLmVtaXQoJ2JheVVwZ3JhZGVkJywgYmF5SWQsIG5leHRUaWVyKTtcbiAgICB0aGlzLmVtaXQoXG4gICAgICAndG9hc3QnLFxuICAgICAgYCR7QkFZU1tiYXlJZF0udGl0bGV9IHVwZ3JhZGVkIHRvICR7bmV4dFNwZWMubmFtZX0hYCxcbiAgICAgICdnb29kJyxcbiAgICApO1xuXG4gICAgaWYgKCF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2NsZWFuX3VwZ3JhZGUnKSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnY2xlYW5fdXBncmFkZScpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tWaWN0b3J5KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBidXlIMihrZzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwga2cgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNwYWNlID0gdGhpcy5oMkNhcGFjaXR5IC0gdGhpcy5oMlN0b2NrO1xuICAgIGNvbnN0IGFjdHVhbEtnID0gTWF0aC5taW4oa2csIHNwYWNlKTtcbiAgICBpZiAoYWN0dWFsS2cgPD0gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdHcmVlbiBIMiB0YW5rIGlzIGFscmVhZHkgZnVsbCEgVXBncmFkZSB0YW5rIGNhcGFjaXR5LicsICdpbmZvJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IHVuaXRQcmljZSA9IHRoaXMuZ2V0RWZmZWN0aXZlSDJVbml0UHJpY2UoKTtcbiAgICBjb25zdCBjb3N0ID0gYWN0dWFsS2cgKiB1bml0UHJpY2U7XG4gICAgaWYgKHRoaXMuY2FwaXRhbCA8IGNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAkJHtjb3N0fSBmb3IgJHthY3R1YWxLZ30ga2cgSDIuIENvbnNpZGVyIGEgc2hvcnQtdGVybSBsb2FuLmAsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuY2FwaXRhbCAtPSBjb3N0O1xuICAgIHRoaXMuaDJTdG9jayArPSBhY3R1YWxLZztcbiAgICB0aGlzLmVtaXQoJ2gyUHVyY2hhc2VkJywgYWN0dWFsS2csIGNvc3QpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgUHVyY2hhc2VkICske2FjdHVhbEtnfSBrZyBHcmVlbiBIMiBmb3IgJCR7Y29zdH0uYCwgJ2dvb2QnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHVwZ3JhZGVIMlRhbmsoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5oMlRhbmtMZXZlbCA+PSAyKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IHRoaXMuaDJUYW5rTGV2ZWwgPT09IDAgPyAyMjAgOiAzNjA7XG4gICAgaWYgKHRoaXMuY2FwaXRhbCA8IGNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAkJHtjb3N0fSB0byBleHBhbmQgSDIgc3RvcmFnZSB0YW5rLmAsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuY2FwaXRhbCAtPSBjb3N0O1xuICAgIHRoaXMuaDJUYW5rTGV2ZWwgKz0gMTtcbiAgICB0aGlzLmgyQ2FwYWNpdHkgKz0gMTIwO1xuICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgSDIgU3RvcmFnZSBUYW5rIGV4cGFuZGVkIHRvICR7dGhpcy5oMkNhcGFjaXR5fSBrZyFgLCAnZ29vZCcpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdGFrZUxvYW4ocHJpbmNpcGFsOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmxvYW5CYWxhbmNlID49IDE0MDApIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTWF4aW11bSBiYW5rIGNyZWRpdCBsaW1pdCByZWFjaGVkISBSZXBheSBkZWJ0IGZpcnN0LicsICdhbGVydCcpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBvZmZlciA9IExPQU5fT0ZGRVJTLmZpbmQoKGwpID0+IGwucHJpbmNpcGFsID09PSBwcmluY2lwYWwpID8/IExPQU5fT0ZGRVJTWzBdO1xuICAgIGNvbnN0IHRvdGFsT3dlZCA9IE1hdGgucm91bmQob2ZmZXIucHJpbmNpcGFsICogKDEgKyBvZmZlci5pbnRlcmVzdFJhdGUpKTtcbiAgICB0aGlzLmNhcGl0YWwgKz0gb2ZmZXIucHJpbmNpcGFsO1xuICAgIHRoaXMubG9hbkJhbGFuY2UgKz0gdG90YWxPd2VkO1xuICAgIHRoaXMubG9hbnNUYWtlbiArPSAxO1xuICAgIHRoaXMuZW1pdCgnbG9hblRha2VuJywgb2ZmZXIucHJpbmNpcGFsLCB0b3RhbE93ZWQpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgKyQke29mZmVyLnByaW5jaXBhbH0gTG9hbiByZWNlaXZlZCEgJCR7dG90YWxPd2VkfSBvd2VkICh3aXRoIGludGVyZXN0KS5gLFxuICAgICAgJ2luZm8nLFxuICAgICk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnYmFua19sb2FuJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXBheUxvYW4oYW1vdW50OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvYW5CYWxhbmNlIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwYXkgPSBNYXRoLm1pbihhbW91bnQsIHRoaXMubG9hbkJhbGFuY2UsIHRoaXMuY2FwaXRhbCk7XG4gICAgaWYgKHBheSA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5jYXBpdGFsIC09IHBheTtcbiAgICB0aGlzLmxvYW5CYWxhbmNlIC09IHBheTtcbiAgICB0aGlzLmVtaXQoJ2xvYW5SZXBhaWQnLCBwYXksIHRoaXMubG9hbkJhbGFuY2UpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICB0aGlzLmxvYW5CYWxhbmNlID09PSAwXG4gICAgICAgID8gYExvYW4gZnVsbHkgcmVwYWlkISBGdXR1cmUgcGF5b3V0cyByZXN0b3JlZCB0byAxMDAlLmBcbiAgICAgICAgOiBgUmVwYWlkICQke3BheX0gdG93YXJkIGxvYW4gKCQke3RoaXMubG9hbkJhbGFuY2V9IHJlbWFpbmluZykuYCxcbiAgICAgICdnb29kJyxcbiAgICApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXBncmFkZVNlY3VyaXR5KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2VjdXJpdHlMZXZlbCA+PSAyKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbmV4dExldmVsID0gKHRoaXMuc2VjdXJpdHlMZXZlbCArIDEpIGFzIDEgfCAyO1xuICAgIGNvbnN0IHNwZWMgPSBTRUNVUklUWV9USUVSU1tuZXh0TGV2ZWxdO1xuICAgIGlmICh0aGlzLmNhcGl0YWwgPCBzcGVjLmNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAkJHtzcGVjLmNvc3R9IGZvciAke3NwZWMubmFtZX0uYCwgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5jYXBpdGFsIC09IHNwZWMuY29zdDtcbiAgICB0aGlzLnNlY3VyaXR5TGV2ZWwgPSBuZXh0TGV2ZWw7XG4gICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgaWYgKHRoaXMudmFsdmVTYWJvdGFnZWQpIHtcbiAgICAgIHRoaXMudmFsdmVTYWJvdGFnZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudmFsdmVTYWJvdGFnZVRpbWVyID0gMDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzZWN1cml0eVVwZ3JhZGVkJywgbmV4dExldmVsKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEluc3RhbGxlZCAke3NwZWMubmFtZX0hIFBpcGVsaW5lIHByb3RlY3RlZC5gLCAnZ29vZCcpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJTYWJvdGFnZSgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMudmFsdmVTYWJvdGFnZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnZhbHZlU2Fib3RhZ2VkID0gZmFsc2U7XG4gICAgdGhpcy52YWx2ZVNhYm90YWdlVGltZXIgPSAwO1xuICAgIHRoaXMuc2NvcmUgKz0gODA7XG4gICAgdGhpcy5lbWl0KCdzYWJvdGFnZUNsZWFyZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1BpcGVsaW5lIGludGFrZSB2YWx2ZSBwdXJnZWQgYW5kIHByZXNzdXJlIHJlc3RvcmVkIScsICdnb29kJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2Fib3RhZ2VFdmVudChmb3JjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy52YWx2ZVNhYm90YWdlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGJsb2NrQ2hhbmNlID0gU0VDVVJJVFlfVElFUlNbdGhpcy5zZWN1cml0eUxldmVsXS5ibG9ja0NoYW5jZTtcbiAgICBpZiAoIWZvcmNlICYmIE1hdGgucmFuZG9tKCkgPCBibG9ja0NoYW5jZSkge1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLmVtaXQoJ3NhYm90YWdlQmxvY2tlZCcpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdTZWN1cml0eSBTaGllbGQgYmxvY2tlZCBhIHJpdmFsIHZhbHZlIHRhbXBlcmluZyBhdHRlbXB0IScsICdnb29kJyk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnZhbHZlU2Fib3RhZ2VkID0gdHJ1ZTtcbiAgICB0aGlzLnZhbHZlU2Fib3RhZ2VUaW1lciA9IDA7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfT1JERVIpIHtcbiAgICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1tpZF07XG4gICAgICBpZiAoYmF5LnJ1bm5pbmcgJiYgQkFZU1tpZF0udGllcnNbYmF5LnRpZXJdLmgyUmVxdWlyZWQgPiAwKSB7XG4gICAgICAgIGJheS5hY3RpdmVTYWJvdGFnZUhpdCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Fib3RhZ2VTdGFydCcpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQUxFUlQ6IFJpdmFsIHRhbXBlcmluZyBkZXRlY3RlZCBvbiBIMiBQaXBlbGluZSBWYWx2ZSEnLCAnYWxlcnQnKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdyaXZhbF92YWx2ZScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlciwgZm9yY2VEdXJpbmdPdmVybGF5ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICghZm9yY2VEdXJpbmdPdmVybGF5ICYmIHRoaXMuaXNQYXVzZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWNvbmRzLCAwKSwgMC4yNSk7XG4gICAgdGhpcy5jeWNsZVRpbWUgKz0gZHQ7XG5cbiAgICBsZXQgZGlydHkgPSBmYWxzZTtcblxuICAgIC8vIDEuIFVwZGF0ZSBydW5uaW5nIGJhdGNoZXNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEJBWV9PUkRFUikge1xuICAgICAgY29uc3QgYmF5ID0gdGhpcy5iYXlzW2lkXTtcbiAgICAgIGlmICghYmF5LnJ1bm5pbmcpIGNvbnRpbnVlO1xuICAgICAgYmF5LmVsYXBzZWQgKz0gZHQ7XG4gICAgICBiYXkucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBiYXkuZWxhcHNlZCAvIGJheS5kdXJhdGlvbik7XG4gICAgICBkaXJ0eSA9IHRydWU7XG4gICAgICBpZiAoYmF5LmVsYXBzZWQgPj0gYmF5LmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVCYXRjaChpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gTWFya2V0IHByaWNlIGN5Y2xlXG4gICAgdGhpcy5tYXJrZXRUaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5tYXJrZXRUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLm1hcmtldFRpbWVyID0gOS41O1xuICAgICAgdGhpcy5hZHZhbmNlTWFya2V0KCk7XG4gICAgICBkaXJ0eSA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gMy4gUml2YWwgaW50ZXJmZXJlbmNlIHRpbWVyIChzdGFydHMgYWZ0ZXIgMiBiYXRjaGVzIG9yIGFueSBjbGVhbiB1cGdyYWRlKVxuICAgIGNvbnN0IGhhc0NsZWFuVGVjaCA9IEJBWV9PUkRFUi5zb21lKChpZCkgPT4gdGhpcy5iYXlzW2lkXS50aWVyID4gMCk7XG4gICAgaWYgKHRoaXMudmFsdmVTYWJvdGFnZWQpIHtcbiAgICAgIHRoaXMudmFsdmVTYWJvdGFnZVRpbWVyICs9IGR0O1xuICAgICAgZGlydHkgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iYXRjaGVzQ29tcGxldGVkID49IDIgfHwgaGFzQ2xlYW5UZWNoKSB7XG4gICAgICB0aGlzLm5leHRTYWJvdGFnZUNvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMubmV4dFNhYm90YWdlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLm5leHRTYWJvdGFnZUNvb2xkb3duID0gMjggKyAodGhpcy5tYXJrZXRUaWNrSW5kZXggJSAzKSAqIDU7XG4gICAgICAgIHRoaXMudHJpZ2dlclNhYm90YWdlRXZlbnQoZmFsc2UpO1xuICAgICAgICBkaXJ0eSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpcnR5KSB7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVCYXRjaChiYXlJZDogQmF5SWQpOiB2b2lkIHtcbiAgICBjb25zdCBiYXkgPSB0aGlzLmJheXNbYmF5SWRdO1xuICAgIGNvbnN0IHNwZWMgPSBCQVlTW2JheUlkXS50aWVyc1tiYXkudGllcl07XG5cbiAgICBiYXkucnVubmluZyA9IGZhbHNlO1xuICAgIGJheS5wcm9ncmVzcyA9IDA7XG4gICAgYmF5LmVsYXBzZWQgPSAwO1xuXG4gICAgLy8gQ29tcHV0ZSBzdHJ1Y3R1cmFsIHN0cmVuZ3RoIC8gYmF0Y2ggcXVhbGl0eVxuICAgIGNvbnN0IG1vZGVEZWx0YSA9XG4gICAgICBiYXkucXVhbGl0eU1vZGUgPT09ICdwcmVjaXNpb24nID8gMTAgOiBiYXkucXVhbGl0eU1vZGUgPT09ICdydXNoJyA/IC0xMSA6IDA7XG4gICAgY29uc3QgaDJQZW5hbHR5ID0gYmF5LmFjdGl2ZUgyU2hvcnRhZ2UgPyAtMTggOiAwO1xuICAgIGNvbnN0IHNhYm90YWdlUGVuYWx0eSA9IGJheS5hY3RpdmVTYWJvdGFnZUhpdCA/IC0xNiA6IDA7XG4gICAgLy8gU2xpZ2h0IGRldGVybWluaXN0aWMgZW5naW5lZXJpbmcgaml0dGVyICgtMi4uKzIpXG4gICAgY29uc3Qgaml0dGVyID0gKCh0aGlzLmJhdGNoZXNDb21wbGV0ZWQgKyBCQVlfT1JERVIuaW5kZXhPZihiYXlJZCkpICUgNSkgLSAyO1xuXG4gICAgY29uc3QgcXVhbGl0eSA9IE1hdGgubWF4KFxuICAgICAgMzUsXG4gICAgICBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3BlYy5iYXNlUXVhbGl0eSArIG1vZGVEZWx0YSArIGgyUGVuYWx0eSArIHNhYm90YWdlUGVuYWx0eSArIGppdHRlcikpLFxuICAgICk7XG4gICAgY29uc3Qgc3VicGFyID0gcXVhbGl0eSA8IHNwZWMubWluUXVhbGl0eVNwZWM7XG5cbiAgICBsZXQgZ3Jvc3NQYXlvdXQgPSBzcGVjLmJhc2VQYXlvdXQ7XG4gICAgaWYgKHN1YnBhcikge1xuICAgICAgZ3Jvc3NQYXlvdXQgPSBNYXRoLnJvdW5kKHNwZWMuYmFzZVBheW91dCAqIDAuNTIpO1xuICAgIH0gZWxzZSBpZiAocXVhbGl0eSA+PSBzcGVjLm1pblF1YWxpdHlTcGVjICsgMTIpIHtcbiAgICAgIGdyb3NzUGF5b3V0ID0gTWF0aC5yb3VuZChzcGVjLmJhc2VQYXlvdXQgKiAxLjE1KTtcbiAgICB9XG5cbiAgICBsZXQgbG9hbldpdGhoZWxkID0gMDtcbiAgICBpZiAodGhpcy5sb2FuQmFsYW5jZSA+IDApIHtcbiAgICAgIGNvbnN0IHJhdGUgPSB0aGlzLmxvYW5CYWxhbmNlID4gNTAwID8gMC4zNSA6IDAuMzA7XG4gICAgICBsb2FuV2l0aGhlbGQgPSBNYXRoLm1pbih0aGlzLmxvYW5CYWxhbmNlLCBNYXRoLnJvdW5kKGdyb3NzUGF5b3V0ICogcmF0ZSkpO1xuICAgICAgdGhpcy5sb2FuQmFsYW5jZSAtPSBsb2FuV2l0aGhlbGQ7XG4gICAgfVxuICAgIGNvbnN0IG5ldFBheW91dCA9IGdyb3NzUGF5b3V0IC0gbG9hbldpdGhoZWxkO1xuXG4gICAgdGhpcy5jYXBpdGFsICs9IG5ldFBheW91dDtcbiAgICB0aGlzLnRvdGFsQ28yRW1pdHRlZCArPSBzcGVjLmNvMlBlckJhdGNoO1xuICAgIHRoaXMucXVhbGl0eVN1bSArPSBxdWFsaXR5O1xuICAgIHRoaXMuYmF0Y2hlc0NvbXBsZXRlZCArPSAxO1xuICAgIGJheS5iYXRjaGVzQ29tcGxldGVkICs9IDE7XG4gICAgYmF5Lmxhc3RRdWFsaXR5ID0gcXVhbGl0eTtcbiAgICBiYXkubGFzdFBheW91dCA9IG5ldFBheW91dDtcbiAgICBiYXkubGFzdFN1YnBhciA9IHN1YnBhcjtcbiAgICBiYXkuYWN0aXZlSDJTaG9ydGFnZSA9IGZhbHNlO1xuICAgIGJheS5hY3RpdmVTYWJvdGFnZUhpdCA9IGZhbHNlO1xuXG4gICAgY29uc3QgY2xlYW5Cb251cyA9IHNwZWMuY28yUGVyQmF0Y2ggPT09IDAgPyAyMjAgOiBzcGVjLmNvMlBlckJhdGNoIDw9IDE0ID8gMTEwIDogNDA7XG4gICAgdGhpcy5zY29yZSArPSBjbGVhbkJvbnVzICsgKHN1YnBhciA/IDAgOiBNYXRoLnJvdW5kKHF1YWxpdHkpKTtcblxuICAgIGNvbnN0IGV2dDogUGF5b3V0RXZlbnQgPSB7XG4gICAgICBiYXlJZCxcbiAgICAgIGdyb3NzUGF5b3V0LFxuICAgICAgbG9hbldpdGhoZWxkLFxuICAgICAgbmV0UGF5b3V0LFxuICAgICAgcXVhbGl0eSxcbiAgICAgIG1pblNwZWM6IHNwZWMubWluUXVhbGl0eVNwZWMsXG4gICAgICBzdWJwYXIsXG4gICAgICBjbzJFbWl0dGVkOiBzcGVjLmNvMlBlckJhdGNoLFxuICAgIH07XG4gICAgdGhpcy5lbWl0KCdiYXRjaENvbXBsZXRlJywgZXZ0KTtcblxuICAgIGlmIChzdWJwYXIpIHtcbiAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgJ3RvYXN0JyxcbiAgICAgICAgYCR7QkFZU1tiYXlJZF0uc2hvcnRMYWJlbH06IFNVQlBBUiAke3F1YWxpdHl9JSAoPCR7c3BlYy5taW5RdWFsaXR5U3BlY30lIHNwZWMpISBSZWR1Y2VkIHBheW91dCAkJHtuZXRQYXlvdXR9LmAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdzdWJwYXJfcXVhbGl0eScpO1xuICAgIH0gZWxzZSBpZiAobG9hbldpdGhoZWxkID4gMCkge1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICBgJHtCQVlTW2JheUlkXS5zaG9ydExhYmVsfTogJHtxdWFsaXR5fSUgU3BlYyEgKyQke25ldFBheW91dH0gKC0kJHtsb2FuV2l0aGhlbGR9IGxvYW4gcmVwYXltZW50KS5gLFxuICAgICAgICAnZ29vZCcsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGAke0JBWVNbYmF5SWRdLnNob3J0TGFiZWx9OiAke3F1YWxpdHl9JSBTcGVjISBFYXJuZWQgKyQke25ldFBheW91dH0uYCxcbiAgICAgICAgJ2dvb2QnLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAoc3BlYy5jbzJQZXJCYXRjaCA+IDAgJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcygnY2hlbWljYWxfY28yJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2NoZW1pY2FsX2NvMicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZU1hcmtldCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hcmtldFRpY2tJbmRleCArPSAxO1xuICAgIC8vIFByZWRpY3RhYmxlLWZlZWxpbmcgd2F2ZSB3aXRoIHZhcmlhdGlvbjogbm9ybWFsIC0+IHN1cnBsdXMgLT4gbm9ybWFsIC0+IHNwaWtlIC0+IHN1cnBsdXMgLi4uXG4gICAgY29uc3QgcGF0dGVybjogTWFya2V0UGhhc2VbXSA9IFsnc3VycGx1cycsICdub3JtYWwnLCAnc3Bpa2UnLCAnbm9ybWFsJywgJ3N1cnBsdXMnLCAnc3Bpa2UnXTtcbiAgICBjb25zdCBuZXh0UGhhc2UgPSBwYXR0ZXJuW3RoaXMubWFya2V0VGlja0luZGV4ICUgcGF0dGVybi5sZW5ndGhdO1xuICAgIHRoaXMubWFya2V0UGhhc2UgPSBuZXh0UGhhc2U7XG5cbiAgICBpZiAobmV4dFBoYXNlID09PSAnc3VycGx1cycpIHtcbiAgICAgIHRoaXMuaDJQcmljZSA9IDQgKyAodGhpcy5tYXJrZXRUaWNrSW5kZXggJSAzKTsgLy8gJDQtJDZcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgU29sYXIvV2luZCBTdXJwbHVzISBHcmVlbiBIMiBkcm9wcGVkIHRvICQke3RoaXMuaDJQcmljZX0va2cuYCwgJ2dvb2QnKTtcbiAgICB9IGVsc2UgaWYgKG5leHRQaGFzZSA9PT0gJ3NwaWtlJykge1xuICAgICAgdGhpcy5oMlByaWNlID0gMTIgKyAodGhpcy5tYXJrZXRUaWNrSW5kZXggJSA0KTsgLy8gJDEyLSQxNVxuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBHcmlkIFByaWNlIFNwaWtlISBHcmVlbiBIMiBzdXJnZWQgdG8gJCR7dGhpcy5oMlByaWNlfS9rZy5gLCAnd2FybicpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnaDJfbWFya2V0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaDJQcmljZSA9IDcgKyAodGhpcy5tYXJrZXRUaWNrSW5kZXggJSAzKTsgLy8gJDctJDlcbiAgICB9XG5cbiAgICB0aGlzLm1hcmtldEhpc3RvcnkucHVzaCh0aGlzLmgyUHJpY2UpO1xuICAgIGlmICh0aGlzLm1hcmtldEhpc3RvcnkubGVuZ3RoID4gMTIpIHtcbiAgICAgIHRoaXMubWFya2V0SGlzdG9yeS5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tWaWN0b3J5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhbmRib3hBZnRlclZpY3RvcnkpIHJldHVybjtcbiAgICBjb25zdCBhbGxaZXJvQ2FyYm9uID0gQkFZX09SREVSLmV2ZXJ5KChpZCkgPT4gdGhpcy5iYXlzW2lkXS50aWVyID09PSAyKTtcbiAgICBpZiAoYWxsWmVyb0NhcmJvbikge1xuICAgICAgdGhpcy5zY29yZSArPSAyNTAwO1xuICAgICAgaWYgKHRoaXMubG9hbkJhbGFuY2UgPT09IDApIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDA7XG4gICAgICB9XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5JywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCQVlfT1JERVIsIEJBWVMsIExPQU5fT0ZGRVJTLCBTRUNVUklUWV9USUVSUyB9IGZyb20gJy4uL2RhdGEvYmF5cyc7XG5pbXBvcnQgeyBHTE9TU0FSWV9FTlRSSUVTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgRm91bmRyeUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vRm91bmRyeUF1ZGlvJztcbmltcG9ydCB0eXBlIHsgRm91bmRyeVNpbSB9IGZyb20gJy4uL3N0YXRlL0ZvdW5kcnlTaW0nO1xuaW1wb3J0IHR5cGUgeyBCYXlJZCwgRm91bmRyeVNuYXBzaG90LCBRdWFsaXR5TW9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxudHlwZSBBY3RpdmVNb2RhbCA9ICdub25lJyB8ICdtYXJrZXQnIHwgJ2dsb3NzYXJ5JztcblxuZXhwb3J0IGNsYXNzIEZvdW5kcnlVSSB7XG4gIHByaXZhdGUgc2ltOiBGb3VuZHJ5U2ltO1xuICBwcml2YXRlIGF1ZGlvOiBGb3VuZHJ5QXVkaW87XG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6IEFjdGl2ZU1vZGFsID0gJ25vbmUnO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxIb3N0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEhvc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvcHVwSG9zdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBGb3VuZHJ5U2ltLCBhdWRpbzogRm91bmRyeUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLm11c3RFbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkVG9wID0gdGhpcy5tdXN0RWwoJ2h1ZC10b3AnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbSA9IHRoaXMubXVzdEVsKCdodWQtYm90dG9tJyk7XG4gICAgdGhpcy5tb2RhbEhvc3QgPSB0aGlzLm11c3RFbCgnbW9kYWwtaG9zdCcpO1xuICAgIHRoaXMudHV0b3JpYWxIb3N0ID0gdGhpcy5tdXN0RWwoJ3R1dG9yaWFsLWhvc3QnKTtcbiAgICB0aGlzLnBvcHVwSG9zdCA9IHRoaXMubXVzdEVsKCdwb3B1cC1ob3N0Jyk7XG4gICAgdGhpcy5lbmRPdmVybGF5ID0gdGhpcy5tdXN0RWwoJ2VuZC1vdmVybGF5Jyk7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5tdXN0RWwoJ3RvYXN0LWJhbm5lcicpO1xuXG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kU2ltRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIG11c3RFbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKTtcbiAgICBzdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VwZ3JhZGVfY2hpbWUnLCAwLjY1KTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSh0cnVlKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHF1aWNrU3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNraXAtdHV0Jyk7XG4gICAgcXVpY2tTdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBHbG9iYWwgZGVsZWdhdGVkIGNsaWNrcyBpbnNpZGUgSFVELCBtb2RhbHMsIHR1dG9yaWFsLCBwb3B1cHMsIGFuZCBlbmQgc2NyZWVuXG4gICAgZG9jdW1lbnQuYm9keS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8uY2xvc2VzdDxIVE1MRWxlbWVudD4oJ1tkYXRhLWFjdGlvbl0nKTtcbiAgICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBhY3Rpb24gPSB0YXJnZXQuZGF0YXNldC5hY3Rpb247XG4gICAgICBjb25zdCB2YWwgPSB0YXJnZXQuZGF0YXNldC52YWx1ZSA/PyAnJztcbiAgICAgIHRoaXMuaGFuZGxlQWN0aW9uKGFjdGlvbiA/PyAnJywgdmFsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc3RhdGVDaGFuZ2UnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMuc2ltLm9uKCdiYXRjaFN0YXJ0JywgKGJheUlkKSA9PiB7XG4gICAgICBpZiAoYmF5SWQgPT09ICdzdGVlbCcpIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RlZWxfYXJjJywgMC42NSk7XG4gICAgICBlbHNlIHRoaXMuYXVkaW8ucGxheVNmeCgna2lsbl9odW0nLCAwLjYpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdiYXRjaENvbXBsZXRlJywgKGV2dCkgPT4ge1xuICAgICAgaWYgKGV2dC5zdWJwYXIpIHRoaXMuYXVkaW8ucGxheVNmeCgnYWxlcnRfYnV6emVyJywgMC41NSk7XG4gICAgICBlbHNlIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FzaF9jaGltZScsIDAuNjUpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdiYXlVcGdyYWRlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgndXBncmFkZV9jaGltZScsIDAuNzUpKTtcbiAgICB0aGlzLnNpbS5vbignaDJQdXJjaGFzZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ2gyX3ZhbHZlJywgMC42NSkpO1xuICAgIHRoaXMuc2ltLm9uKCdzZWN1cml0eVVwZ3JhZGVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2NoaW1lJywgMC43KSk7XG4gICAgdGhpcy5zaW0ub24oJ3NhYm90YWdlU3RhcnQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FsZXJ0X2J1enplcicsIDAuNzUpKTtcbiAgICB0aGlzLnNpbS5vbignc2Fib3RhZ2VDbGVhcmVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KCdoMl92YWx2ZScsIDAuNykpO1xuICAgIHRoaXMuc2ltLm9uKCdzYWJvdGFnZUJsb2NrZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VwZ3JhZGVfY2hpbWUnLCAwLjU1KSk7XG4gICAgdGhpcy5zaW0ub24oJ3ZpY3RvcnknLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ZpY3RvcnlfZmFuZmFyZScsIDAuOCkpO1xuICAgIHRoaXMuc2ltLm9uKCd0b2FzdCcsIChtc2csIHRvbmUpID0+IHRoaXMuc2hvd1RvYXN0KG1zZywgdG9uZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVBY3Rpb24oYWN0aW9uOiBzdHJpbmcsIHZhbDogc3RyaW5nKTogdm9pZCB7XG4gICAgc3dpdGNoIChhY3Rpb24pIHtcbiAgICAgIGNhc2UgJ3NlbGVjdC1iYXknOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdEJheSh2YWwgYXMgQmF5SWQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3J1bi1iYXRjaCc6XG4gICAgICAgIHRoaXMuc2ltLnJ1bkJhdGNoKHZhbCA/ICh2YWwgYXMgQmF5SWQpIDogdW5kZWZpbmVkKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdydW4tYWxsJzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc2ltLnJ1bkFsbFJlYWR5QmF0Y2hlcygpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3VwZ3JhZGUtYmF5JzpcbiAgICAgICAgdGhpcy5zaW0udXBncmFkZUJheSh2YWwgPyAodmFsIGFzIEJheUlkKSA6IHVuZGVmaW5lZCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncXVhbGl0eS1tb2RlJzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNDUpO1xuICAgICAgICB0aGlzLnNpbS5zZXRRdWFsaXR5TW9kZSh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpLnNlbGVjdGVkQmF5LCB2YWwgYXMgUXVhbGl0eU1vZGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ29wZW4tbWFya2V0JzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSB0aGlzLmFjdGl2ZU1vZGFsID09PSAnbWFya2V0JyA/ICdub25lJyA6ICdtYXJrZXQnO1xuICAgICAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvcGVuLWdsb3NzYXJ5JzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSB0aGlzLmFjdGl2ZU1vZGFsID09PSAnZ2xvc3NhcnknID8gJ25vbmUnIDogJ2dsb3NzYXJ5JztcbiAgICAgICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2xvc2UtbW9kYWwnOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2J1eS1oMic6XG4gICAgICAgIHRoaXMuc2ltLmJ1eUgyKE51bWJlcih2YWwpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd1cGdyYWRlLXRhbmsnOlxuICAgICAgICB0aGlzLnNpbS51cGdyYWRlSDJUYW5rKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndGFrZS1sb2FuJzpcbiAgICAgICAgdGhpcy5zaW0udGFrZUxvYW4oTnVtYmVyKHZhbCkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JlcGF5LWxvYW4nOlxuICAgICAgICB0aGlzLnNpbS5yZXBheUxvYW4oTnVtYmVyKHZhbCkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3VwZ3JhZGUtc2VjdXJpdHknOlxuICAgICAgICB0aGlzLnNpbS51cGdyYWRlU2VjdXJpdHkoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwdXJnZS12YWx2ZSc6XG4gICAgICAgIHRoaXMuc2ltLmNsZWFyU2Fib3RhZ2UoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0b2dnbGUtbXV0ZSc6XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0dXQtbmV4dCc6XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnNpbS5uZXh0VHV0b3JpYWxTdGVwKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndHV0LXNraXAnOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZGlzbWlzcy1wb3B1cCc6XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwbGF5LWFnYWluJzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2NoaW1lJywgMC42NSk7XG4gICAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAna2VlcC1zYW5kYm94JzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc2ltLmNvbnRpbnVlU2FuZGJveCgpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyB8ICdhbGVydCcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc05hbWUgPSBgdG9hc3QtYmFubmVyIHZpc2libGUgdG9uZS0ke3RvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogRm91bmRyeVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBoYXNPdmVybGF5ID1cbiAgICAgIGlzUGxheWluZyAmJlxuICAgICAgKHNuYXAudHV0b3JpYWxBY3RpdmUgfHwgc25hcC5hY3RpdmVQb3B1cCAhPT0gbnVsbCB8fCB0aGlzLmFjdGl2ZU1vZGFsICE9PSAnbm9uZScpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcgfHwgaGFzT3ZlcmxheSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyB8fCBoYXNPdmVybGF5KTtcblxuICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgIGlmICghaGFzT3ZlcmxheSkge1xuICAgICAgICB0aGlzLnJlbmRlclRvcEh1ZChzbmFwKTtcbiAgICAgICAgdGhpcy5yZW5kZXJCb3R0b21Eb2NrKHNuYXApO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJNb2RhbChzbmFwKTtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoc25hcCk7XG4gICAgICB0aGlzLnJlbmRlclBvcHVwKHNuYXApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsSG9zdC5pbm5lckhUTUwgPSAnJztcbiAgICAgIHRoaXMudHV0b3JpYWxIb3N0LmlubmVySFRNTCA9ICcnO1xuICAgICAgdGhpcy5wb3B1cEhvc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJFbmRTY3JlZW4oc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRvcEh1ZChzbmFwOiBGb3VuZHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB1bml0UHJpY2UgPSB0aGlzLnNpbS5nZXRFZmZlY3RpdmVIMlVuaXRQcmljZSgpO1xuICAgIGNvbnN0IHBoYXNlTGFiZWwgPVxuICAgICAgc25hcC5tYXJrZXRQaGFzZSA9PT0gJ3N1cnBsdXMnXG4gICAgICAgID8gJ1NVUlBMVVMnXG4gICAgICAgIDogc25hcC5tYXJrZXRQaGFzZSA9PT0gJ3NwaWtlJ1xuICAgICAgICAgID8gJ1NQSUtFISdcbiAgICAgICAgICA6ICdOT1JNQUwnO1xuICAgIGNvbnN0IHBoYXNlQ2xhc3MgPVxuICAgICAgc25hcC5tYXJrZXRQaGFzZSA9PT0gJ3N1cnBsdXMnXG4gICAgICAgID8gJ3BpbGwtZ29vZCdcbiAgICAgICAgOiBzbmFwLm1hcmtldFBoYXNlID09PSAnc3Bpa2UnXG4gICAgICAgICAgPyAncGlsbC1hbGVydCdcbiAgICAgICAgICA6ICdwaWxsLW5ldXRyYWwnO1xuXG4gICAgY29uc3QgbG9hbkJhZGdlID1cbiAgICAgIHNuYXAubG9hbkJhbGFuY2UgPiAwXG4gICAgICAgID8gYDxzcGFuIGNsYXNzPVwic3RhdC1zdWIgd2FyblwiPkRlYnQ6ICQke3NuYXAubG9hbkJhbGFuY2V9PC9zcGFuPmBcbiAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJzdGF0LXN1YiBnb29kXCI+RGVidC1GcmVlPC9zcGFuPmA7XG5cbiAgICBjb25zdCB2YWx2ZUFsZXJ0ID0gc25hcC52YWx2ZVNhYm90YWdlZFxuICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1hbGVydCBwdWxzZVwiIGRhdGEtYWN0aW9uPVwicHVyZ2UtdmFsdmVcIj5QVVJHRSBWQUxWRSE8L2J1dHRvbj5gXG4gICAgICA6ICcnO1xuXG4gICAgdGhpcy5odWRUb3AuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0c1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+Q0FQSVRBTDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWUgbW9uZXlcIj4kJHtzbmFwLmNhcGl0YWx9PC9zcGFuPlxuICAgICAgICAgICR7bG9hbkJhZGdlfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPkdSRUVOIEgyIFRBTks8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LXZhbHVlIGgyXCI+JHtzbmFwLmgyU3RvY2t9LyR7c25hcC5oMkNhcGFjaXR5fSBrZzwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtc3ViICR7cGhhc2VDbGFzc31cIj4kJHt1bml0UHJpY2V9L2tnIFx1MDBCNyAke3BoYXNlTGFiZWx9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPkNIRU1JQ0FMIENPMjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWUgJHtzbmFwLnRvdGFsQ28yUGVyQ3ljbGUgPT09IDAgPyAnaDInIDogJ2NvMid9XCI+JHtzbmFwLnRvdGFsQ28yUGVyQ3ljbGV9dCAvIGN5Y2xlPC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbzItYmFyXCI+PGRpdiBjbGFzcz1cImNvMi1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3NuYXAuY28yUmVkdWN0aW9uUGN0fSVcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmQgaGlkZS1uYXJyb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGFiZWxcIj5BVkcgUVVBTElUWTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWVcIj4ke3NuYXAuYXZnUXVhbGl0eX0lPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1zdWJcIj5TY29yZTogJHtzbmFwLnNjb3JlfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtYWN0aW9uc1wiPlxuICAgICAgICAke3ZhbHZlQWxlcnR9XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4taHVkICR7dGhpcy5hY3RpdmVNb2RhbCA9PT0gJ21hcmtldCcgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwib3Blbi1tYXJrZXRcIj5IMiAmYW1wOyBCQU5LPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4taHVkICR7dGhpcy5hY3RpdmVNb2RhbCA9PT0gJ2dsb3NzYXJ5JyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1hY3Rpb249XCJvcGVuLWdsb3NzYXJ5XCI+R0xPU1NBUlk8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1odWQgaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1tdXRlXCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBTb3VuZFwiPiR7dGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnfTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQm90dG9tRG9jayhzbmFwOiBGb3VuZHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBiYXlJZCA9IHNuYXAuc2VsZWN0ZWRCYXk7XG4gICAgY29uc3QgZGVmID0gQkFZU1tiYXlJZF07XG4gICAgY29uc3Qgc3QgPSBzbmFwLmJheXNbYmF5SWRdO1xuICAgIGNvbnN0IHNwZWMgPSBkZWYudGllcnNbc3QudGllcl07XG4gICAgY29uc3QgbmV4dFNwZWMgPSBzdC50aWVyIDwgMiA/IGRlZi50aWVyc1soc3QudGllciArIDEpIGFzIDEgfCAyXSA6IG51bGw7XG4gICAgY29uc3QgY2FuQWZmb3JkVXBncmFkZSA9IG5leHRTcGVjID8gc25hcC5jYXBpdGFsID49IG5leHRTcGVjLnVwZ3JhZGVDb3N0IDogZmFsc2U7XG5cbiAgICBjb25zdCB0YWJzID0gQkFZX09SREVSLm1hcCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGIgPSBCQVlTW2lkXTtcbiAgICAgIGNvbnN0IGJzdCA9IHNuYXAuYmF5c1tpZF07XG4gICAgICBjb25zdCBhY3RpdmUgPSBpZCA9PT0gYmF5SWQgPyAnYWN0aXZlJyA6ICcnO1xuICAgICAgY29uc3QgY2xlYW4gPSBic3QudGllciA9PT0gMiA/ICdjbGVhbicgOiAnJztcbiAgICAgIHJldHVybiBgPGJ1dHRvbiBjbGFzcz1cImJheS10YWIgJHthY3RpdmV9ICR7Y2xlYW59XCIgZGF0YS1hY3Rpb249XCJzZWxlY3QtYmF5XCIgZGF0YS12YWx1ZT1cIiR7aWR9XCI+XG4gICAgICAgIDxzcGFuPiR7Yi5zaG9ydExhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXktdGllci1waXBcIj5UJHtic3QudGllcn08L3NwYW4+XG4gICAgICA8L2J1dHRvbj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgcnVuTGFiZWwgPSBzdC5ydW5uaW5nXG4gICAgICA/IGBSVU5OSU5HICR7TWF0aC5yb3VuZChzdC5wcm9ncmVzcyAqIDEwMCl9JWBcbiAgICAgIDogYFJVTiBCQVRDSCAoKyQke3NwZWMuYmFzZVBheW91dH0pYDtcblxuICAgIGNvbnN0IHVwZ3JhZGVIdG1sID0gbmV4dFNwZWNcbiAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tdXBncmFkZSAke2NhbkFmZm9yZFVwZ3JhZGUgPyAncmVhZHknIDogJyd9XCIgZGF0YS1hY3Rpb249XCJ1cGdyYWRlLWJheVwiIGRhdGEtdmFsdWU9XCIke2JheUlkfVwiICR7Y2FuQWZmb3JkVXBncmFkZSA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgIFVQR1JBREU6ICR7bmV4dFNwZWMuc2hvcnROYW1lfSAoJCR7bmV4dFNwZWMudXBncmFkZUNvc3R9KVxuICAgICAgICAgPC9idXR0b24+YFxuICAgICAgOiBgPGRpdiBjbGFzcz1cIm1heC1iYWRnZVwiPlpFUk8tQ08yIENFUlRJRklFRCBcdTI3MTM8L2Rpdj5gO1xuXG4gICAgdGhpcy5odWRCb3R0b20uaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImJheS10YWJzLXJvd1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmF5LXRhYnNcIj4ke3RhYnN9PC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcnVuLWFsbFwiIGRhdGEtYWN0aW9uPVwicnVuLWFsbFwiPlJVTiBBTEwgUkVBRFk8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImJheS1pbnNwZWN0b3JcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJheS10aXRsZVwiPiR7ZGVmLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGllci1jaGlwIHRpZXItJHtzdC50aWVyfVwiPlRpZXIgJHtzdC50aWVyfTogJHtzcGVjLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVtLWxpbmVcIj48c3Ryb25nPlJlYWN0aW9uOjwvc3Ryb25nPiA8Y29kZT4ke3NwZWMuY2hlbWlzdHJ5RXF1YXRpb259PC9jb2RlPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4+Q08yOiA8c3Ryb25nIGNsYXNzPVwiJHtzcGVjLmNvMlBlckJhdGNoID09PSAwID8gJ3R4dC1oMicgOiAndHh0LWNvMid9XCI+JHtzcGVjLmNvMlBlckJhdGNofXQ8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5IMiBOZWVkOiA8c3Ryb25nIGNsYXNzPVwidHh0LWgyXCI+JHtzcGVjLmgyUmVxdWlyZWR9IGtnPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+TWluIFNwZWM6IDxzdHJvbmc+JHtzcGVjLm1pblF1YWxpdHlTcGVjfSU8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLWNvbnRyb2xzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGUtZ3JvdXBcIiB0aXRsZT1cIlN0cnVjdHVyYWwgU3RyZW5ndGggQ2FsaWJyYXRpb25cIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RlLWJ0biAke3N0LnF1YWxpdHlNb2RlID09PSAncnVzaCcgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwicXVhbGl0eS1tb2RlXCIgZGF0YS12YWx1ZT1cInJ1c2hcIiAke3N0LnJ1bm5pbmcgPyAnZGlzYWJsZWQnIDogJyd9PlJ1c2g8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RlLWJ0biAke3N0LnF1YWxpdHlNb2RlID09PSAnc3RhbmRhcmQnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWFjdGlvbj1cInF1YWxpdHktbW9kZVwiIGRhdGEtdmFsdWU9XCJzdGFuZGFyZFwiICR7c3QucnVubmluZyA/ICdkaXNhYmxlZCcgOiAnJ30+U3RhbmRhcmQ8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RlLWJ0biAke3N0LnF1YWxpdHlNb2RlID09PSAncHJlY2lzaW9uJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1hY3Rpb249XCJxdWFsaXR5LW1vZGVcIiBkYXRhLXZhbHVlPVwicHJlY2lzaW9uXCIgJHtzdC5ydW5uaW5nID8gJ2Rpc2FibGVkJyA6ICcnfT5QcmVjaXNpb24gKCQzMCk8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLWJ1dHRvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwicnVuLWJhdGNoXCIgZGF0YS12YWx1ZT1cIiR7YmF5SWR9XCIgJHtzdC5ydW5uaW5nID8gJ2Rpc2FibGVkJyA6ICcnfT4ke3J1bkxhYmVsfTwvYnV0dG9uPlxuICAgICAgICAgICAgJHt1cGdyYWRlSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNb2RhbChzbmFwOiBGb3VuZHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLm1vZGFsSG9zdC5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCA9PT0gJ21hcmtldCcpIHtcbiAgICAgIGNvbnN0IHVuaXRQcmljZSA9IHRoaXMuc2ltLmdldEVmZmVjdGl2ZUgyVW5pdFByaWNlKCk7XG4gICAgICBjb25zdCB0YW5rQ29zdCA9IHNuYXAuaDJUYW5rTGV2ZWwgPT09IDAgPyAyMjAgOiAzNjA7XG4gICAgICBjb25zdCBuZXh0U2VjID0gc25hcC5zZWN1cml0eUxldmVsIDwgMiA/IFNFQ1VSSVRZX1RJRVJTW3NuYXAuc2VjdXJpdHlMZXZlbCArIDFdIDogbnVsbDtcbiAgICAgIGNvbnN0IGN1clNlYyA9IFNFQ1VSSVRZX1RJRVJTW3NuYXAuc2VjdXJpdHlMZXZlbF07XG5cbiAgICAgIGNvbnN0IHNwYXJrQmFycyA9IHNuYXAubWFya2V0SGlzdG9yeVxuICAgICAgICAubWFwKChwKSA9PiB7XG4gICAgICAgICAgY29uc3QgaCA9IE1hdGgucm91bmQoKHAgLyAxNikgKiAxMDApO1xuICAgICAgICAgIGNvbnN0IGNvbCA9IHAgPD0gNiA/ICcjMjJmZjg4JyA6IHAgPj0gMTIgPyAnI2ZmNWY2ZCcgOiAnI2ZmYWEyMic7XG4gICAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwic3BhcmstYmFyXCIgc3R5bGU9XCJoZWlnaHQ6JHtofSU7YmFja2dyb3VuZDoke2NvbH1cIiB0aXRsZT1cIiQke3B9L2tnXCI+PC9kaXY+YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBsb2FuQnRucyA9IExPQU5fT0ZGRVJTLm1hcCgobCkgPT4ge1xuICAgICAgICBjb25zdCBvd2VkID0gTWF0aC5yb3VuZChsLnByaW5jaXBhbCAqICgxICsgbC5pbnRlcmVzdFJhdGUpKTtcbiAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwidGFrZS1sb2FuXCIgZGF0YS12YWx1ZT1cIiR7bC5wcmluY2lwYWx9XCI+XG4gICAgICAgICAgQm9ycm93ICQke2wucHJpbmNpcGFsfSA8c21hbGw+KFJlcGF5ICQke293ZWR9IEAgJHtNYXRoLnJvdW5kKGwuaW50ZXJlc3RSYXRlICogMTAwKX0lKTwvc21hbGw+XG4gICAgICAgIDwvYnV0dG9uPmA7XG4gICAgICB9KS5qb2luKCcnKTtcblxuICAgICAgdGhpcy5tb2RhbEhvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB3aWRlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxoMj5SZWdpb25hbCBIMiBQaXBlbGluZSwgQmFuayBMb2FucyAmYW1wOyBWYWx2ZSBTZWN1cml0eTwvaDI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tY2xvc2VcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ncmlkXCI+XG4gICAgICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGFuZWwtYm94XCI+XG4gICAgICAgICAgICAgICAgPGgzPkdyZWVuIEh5ZHJvZ2VuIChIMikgTWFya2V0PC9oMz5cbiAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInBhbmVsLW5vdGVcIj5CdXkgbG93IGR1cmluZyBzb2xhci93aW5kIHN1cnBsdXNlcyEgVGFuazogPHN0cm9uZz4ke3NuYXAuaDJTdG9ja30vJHtzbmFwLmgyQ2FwYWNpdHl9IGtnPC9zdHJvbmc+PC9wPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcmljZS1yb3dcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmlnLXByaWNlXCI+JCR7dW5pdFByaWNlfS9rZzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGFya2xpbmVcIj4ke3NwYXJrQmFyc308L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJidXktaDJcIiBkYXRhLXZhbHVlPVwiMjVcIj4rMjUga2cgKCQke3VuaXRQcmljZSAqIDI1fSk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwiYnV5LWgyXCIgZGF0YS12YWx1ZT1cIjYwXCI+KzYwIGtnICgkJHt1bml0UHJpY2UgKiA2MH0pPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwiYnV5LWgyXCIgZGF0YS12YWx1ZT1cIjEyMFwiPkZpbGwgVGFuazwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICBzbmFwLmgyVGFua0xldmVsIDwgMlxuICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXVwZ3JhZGUtc21cIiBkYXRhLWFjdGlvbj1cInVwZ3JhZGUtdGFua1wiPkV4cGFuZCBIMiBUYW5rICgrMTIwIGtnKSBcdTIwMTQgJCR7dGFua0Nvc3R9PC9idXR0b24+YFxuICAgICAgICAgICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwic3RhdHVzLW9rXCI+TWF4IEgyIFRhbmsgQ2FwYWNpdHkgUmVhY2hlZCBcdTI3MTM8L2Rpdj5gXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJwYW5lbC1ib3hcIj5cbiAgICAgICAgICAgICAgICA8aDM+U2hvcnQtVGVybSBUcmFuc2l0aW9uIExvYW5zPC9oMz5cbiAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInBhbmVsLW5vdGVcIj5Cb3Jyb3cgZHVyaW5nIEgyIHByaWNlIHNwaWtlcy4gVW5wYWlkIGRlYnQgd2l0aGhvbGRzIDxzdHJvbmc+MzBcdTIwMTMzNSU8L3N0cm9uZz4gb2YgZnV0dXJlIGJhdGNoIGZ1bmRpbmcuPC9wPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWJ0LWxpbmVcIj5DdXJyZW50IExvYW4gQmFsYW5jZTogPHN0cm9uZyBjbGFzcz1cIiR7c25hcC5sb2FuQmFsYW5jZSA+IDAgPyAndHh0LWNvMicgOiAndHh0LWgyJ31cIj4kJHtzbmFwLmxvYW5CYWxhbmNlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidG4tY29sXCI+JHtsb2FuQnRuc308L2Rpdj5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgc25hcC5sb2FuQmFsYW5jZSA+IDBcbiAgICAgICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImJ0bi1yb3dcIiBzdHlsZT1cIm1hcmdpbi10b3A6OHB4XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJyZXBheS1sb2FuXCIgZGF0YS12YWx1ZT1cIjIwMFwiPlJlcGF5ICQyMDA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwicmVwYXktbG9hblwiIGRhdGEtdmFsdWU9XCIke3NuYXAubG9hbkJhbGFuY2V9XCI+UGF5IE9mZiBBbGwgKCQke3NuYXAubG9hbkJhbGFuY2V9KTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInBhbmVsLWJveCBmdWxsLXNwYW5cIj5cbiAgICAgICAgICAgICAgICA8aDM+UGlwZWxpbmUgSW50YWtlIFZhbHZlIFNlY3VyaXR5PC9oMz5cbiAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInBhbmVsLW5vdGVcIj5DdXJyZW50OiA8c3Ryb25nPiR7Y3VyU2VjLm5hbWV9PC9zdHJvbmc+IFx1MjAxNCAke2N1clNlYy5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgIHNuYXAudmFsdmVTYWJvdGFnZWRcbiAgICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLWFsZXJ0XCIgZGF0YS1hY3Rpb249XCJwdXJnZS12YWx2ZVwiPlBVUkdFIFJJVkFMIFRBTVBFUklORyBOT1c8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJzdGF0dXMtb2tcIj5JbnRha2UgVmFsdmUgUHJlc3N1cmUgTm9taW5hbCBcdTI3MTM8L3NwYW4+YFxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgbmV4dFNlY1xuICAgICAgICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tdXBncmFkZSByZWFkeVwiIGRhdGEtYWN0aW9uPVwidXBncmFkZS1zZWN1cml0eVwiPkluc3RhbGwgJHtuZXh0U2VjLm5hbWV9ICgkJHtuZXh0U2VjLmNvc3R9KTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgICAgICA6IGA8c3BhbiBjbGFzcz1cInN0YXR1cy1va1wiPk1heCBDeWJlci1TaGllbGQgSW5zdGFsbGVkIFx1MjcxMzwvc3Bhbj5gXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvc2VjdGlvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdnbG9zc2FyeScpIHtcbiAgICAgIGNvbnN0IGl0ZW1zID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAgIChnKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2cudGVybX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLnNpbXBsZU1lYW5pbmd9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXdoeVwiPjxzdHJvbmc+V2h5IGl0IG1hdHRlcnM6PC9zdHJvbmc+ICR7Zy53aHlJdE1hdHRlcnN9PC9kaXY+XG4gICAgICAgIDwvZGl2PmAsXG4gICAgICApLmpvaW4oJycpO1xuXG4gICAgICB0aGlzLm1vZGFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIHdpZGVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPGgyPkVuZ2luZWVyXHUyMDE5cyBQbGFpbi1MYW5ndWFnZSBHbG9zc2FyeTwvaDI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tY2xvc2VcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtpdGVtc308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWwoc25hcDogRm91bmRyeVNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKCFzbmFwLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSG9zdC5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXTtcbiAgICBjb25zdCBpc0xhc3QgPSBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLnR1dG9yaWFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgbGlnaHRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgdHV0b3JpYWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtYmFkZ2VcIj5PTkJPQVJESU5HIFx1MDBCNyBTVEVQICR7c3RlcC5zdGVwfSBPRiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH08L2Rpdj5cbiAgICAgICAgICA8aDI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0dXQtYm9keVwiPiR7c3RlcC5ib2R5fTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ2hvc3RcIiBkYXRhLWFjdGlvbj1cInR1dC1za2lwXCI+U2tpcCBUdXRvcmlhbDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJ0dXQtbmV4dFwiPiR7aXNMYXN0ID8gJ1N0YXJ0IEVuZ2luZWVyaW5nIScgOiAnTmV4dCBTdGVwIFx1MjE5Mid9PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG9wdXAoc25hcDogRm91bmRyeVNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKCFzbmFwLmFjdGl2ZVBvcHVwIHx8IHNuYXAudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMucG9wdXBIb3N0LmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwID0gc25hcC5hY3RpdmVQb3B1cDtcbiAgICB0aGlzLnBvcHVwSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgbGlnaHRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgY29uY2VwdC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR1dC1iYWRnZSBjb25jZXB0XCI+JHtwLmJhZGdlfTwvZGl2PlxuICAgICAgICAgIDxoMj4ke3AudGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInR1dC1ib2R5XCI+JHtwLnN1bW1hcnl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsd29ybGQtYm94XCI+PHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7cC5yZWFsV29ybGRMaW5rfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXAtYm94XCI+PHN0cm9uZz5FbmdpbmVlciBUaXA6PC9zdHJvbmc+ICR7cC50aXB9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR1dC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cImRpc21pc3MtcG9wdXBcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRW5kU2NyZWVuKHNuYXA6IEZvdW5kcnlTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3ZpY3RvcnknICYmIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBpc1dpbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgdGhpcy5lbmRPdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWJhZGdlICR7aXNXaW4gPyAnJyA6ICdjb25jZXB0J31cIj4ke2lzV2luID8gJ1pFUk8tQ0FSQk9OIENFUlRJRklFRCEnIDogJ0JVREdFVCBJTlNPTFZFTlQnfTwvZGl2PlxuICAgICAgICA8aDE+JHtpc1dpbiA/ICdGb3VuZHJ5IERlY2FyYm9uaXplZCEnIDogJ0ZvdW5kcnkgTmVlZHMgUmVmaW5hbmNpbmcnfTwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidHV0LWJvZHlcIj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgaXNXaW5cbiAgICAgICAgICAgICAgPyAnSW5jcmVkaWJsZSB3b3JrLCBFbmdpbmVlciEgWW91IGVsaW1pbmF0ZWQgMTAwJSBvZiBkaXJlY3QgY2hlbWljYWwgQ08yIGFjcm9zcyBDZW1lbnQsIFN0ZWVsLCBBbW1vbmlhLCBhbmQgQXZpYXRpb24gRnVlbCB1c2luZyBHcmVlbiBIeWRyb2dlbiBhbmQgY2xlYW4gY2hlbWlzdHJ5LidcbiAgICAgICAgICAgICAgOiAnWW91ciBjYXBpdGFsIHJhbiBkcnkgdW5kZXIgZGVidCBwcmVzc3VyZS4gVHJ5IGJ1eWluZyBHcmVlbiBIMiBkdXJpbmcgcmVuZXdhYmxlIHN1cnBsdXNlcyBhbmQga2VlcGluZyBiYXRjaCBzdHJlbmd0aCBhYm92ZSBzcGVjISdcbiAgICAgICAgICB9XG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0c1wiPlxuICAgICAgICAgIDxkaXY+PHNwYW4+RmluYWwgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3NuYXAuc2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPGRpdj48c3Bhbj5DaGVtaWNhbCBDTzI8L3NwYW4+PHN0cm9uZyBjbGFzcz1cInR4dC1oMlwiPiR7c25hcC50b3RhbENvMlBlckN5Y2xlfXQgLyBjeWNsZTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXY+PHNwYW4+QXZnIFN0cmVuZ3RoIFNwZWM8L3NwYW4+PHN0cm9uZz4ke3NuYXAuYXZnUXVhbGl0eX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPGRpdj48c3Bhbj5CYXRjaGVzIFJ1bjwvc3Bhbj48c3Ryb25nPiR7c25hcC5iYXRjaGVzQ29tcGxldGVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR1dC1hY3Rpb25zXCI+XG4gICAgICAgICAgJHtpc1dpbiA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwia2VlcC1zYW5kYm94XCI+Q29udGludWUgU2FuZGJveDwvYnV0dG9uPmAgOiAnJ31cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInBsYXktYWdhaW5cIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICAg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QSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVUsSUFBSTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxVQUFVLE9BQWM7QUFDdEIsWUFBSSxVQUFVLEtBQUs7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsU0FBUyxPQUFlO0FBQ3RCLGVBQU8sSUFBSSxTQUFTLEtBQUs7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsV0FBVyxPQUFlO0FBQ3hCLGVBQU8sSUFBSSxXQUFXLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsTUFBTSxJQUFZO0FBQ2hCLGVBQU8sSUFBSSxNQUFNLEVBQUU7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsU0FBUyxXQUFtQjtBQUMxQixlQUFPLElBQUksU0FBUyxTQUFTO0FBQUEsTUFDL0I7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixlQUFPLElBQUksZ0JBQWdCO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGdCQUFnQjtBQUNkLGVBQU8sSUFBSSxjQUFjO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksYUFBYTtBQUFBLE1BQ25CO0FBQUEsTUFDQSx5QkFBeUI7QUFDdkIsWUFBSSxxQkFBcUIsSUFBSTtBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
