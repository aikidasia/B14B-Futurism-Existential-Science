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

  // ../tmp/pf-build-phaser-shim-YNRM97/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YNRM97/phaser-global-shim.cjs"(exports, module) {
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
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "feed_rewild_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_meadow.mp3",
        click: "assets/audio/click.wav",
        place: "assets/audio/place_farm.wav",
        rewild: "assets/audio/rewild.wav",
        upgrade: "assets/audio/upgrade.wav",
        milestone: "assets/audio/milestone.wav",
        alert: "assets/audio/alert.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playSfx(key) {
      this.manager.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var GRID_COLS = 6;
  var GRID_ROWS = 4;
  var TOTAL_PLOTS = GRID_COLS * GRID_ROWS;
  var LAND_CONFIGS = {
    cattle: {
      type: "cattle",
      label: "Cattle Ranch",
      shortLabel: "Cattle",
      spriteKey: "tile_cattle",
      spritePath: "assets/sprites/tile_cattle.png",
      color: "#c87b42",
      protein: 3.2,
      landFootprint: 100,
      waterFootprint: 95,
      emissions: 100,
      co2Bar: 100,
      cost: 10,
      description: "Traditional beef pasture. Low protein per plot and high methane & water use.",
      realWorldStat: "~164 m\xB2 of land per 100g of protein"
    },
    cattle_seaweed: {
      type: "cattle_seaweed",
      label: "Seaweed-Fed Cattle",
      shortLabel: "Seaweed Beef",
      spriteKey: "tile_cattle_seaweed",
      spritePath: "assets/sprites/tile_cattle_seaweed.png",
      color: "#5fa082",
      protein: 3.6,
      landFootprint: 92,
      waterFootprint: 82,
      emissions: 20,
      co2Bar: 22,
      cost: 20,
      description: "Red seaweed feed cuts cow methane burps by 80% while keeping pasture healthy.",
      realWorldStat: "Up to 80% less methane with red seaweed feed"
    },
    legume: {
      type: "legume",
      label: "Legume Farm",
      shortLabel: "Legumes",
      spriteKey: "tile_legume",
      spritePath: "assets/sprites/tile_legume.png",
      color: "#7da84c",
      protein: 6.8,
      landFootprint: 7,
      waterFootprint: 14,
      emissions: 6,
      co2Bar: 6,
      cost: 10,
      description: "Beans, lentils & peas! Huge protein per plot, tiny land & water footprint.",
      realWorldStat: "Only ~3\u20137 m\xB2 of land per 100g of protein (20\u201350x less than beef!)"
    },
    aquaculture: {
      type: "aquaculture",
      label: "Aquaculture",
      shortLabel: "Aquaculture",
      spriteKey: "tile_aquaculture",
      spritePath: "assets/sprites/tile_aquaculture.png",
      color: "#2e8ea6",
      protein: 5.8,
      landFootprint: 18,
      waterFootprint: 36,
      emissions: 22,
      co2Bar: 20,
      cost: 15,
      description: "Sustainable freshwater fish ponds with steady protein and low greenhouse gases.",
      realWorldStat: "~5x more feed-efficient than beef cattle"
    },
    vertical: {
      type: "vertical",
      label: "Vertical Greens",
      shortLabel: "Vertical Farm",
      spriteKey: "tile_vertical",
      spritePath: "assets/sprites/tile_vertical.png",
      color: "#3d9a7b",
      protein: 9.4,
      landFootprint: 3,
      waterFootprint: 6,
      emissions: 16,
      co2Bar: 14,
      cost: 35,
      description: "Stacked solar-powered greenhouses. Ultra-compact, massive yield, 95% less water.",
      realWorldStat: "Uses up to 95% less water and stacks crops vertically"
    },
    forest: {
      type: "forest",
      label: "Wild Forest",
      shortLabel: "Wild Forest",
      spriteKey: "tile_forest",
      spritePath: "assets/sprites/tile_forest.png",
      color: "#2f7d4e",
      protein: 0,
      landFootprint: 0,
      waterFootprint: 0,
      emissions: -40,
      co2Bar: 0,
      cost: 0,
      description: "Return spare farmland to nature! Absorbs CO\u2082 and unlocks Global Rewilding Bonuses.",
      realWorldStat: "Restored forests act as natural carbon sinks & wildlife habitats"
    }
  };
  var TOOL_LIST = [
    {
      id: "legume",
      label: "Legumes",
      hotkey: "1",
      thumb: "assets/sprites/tile_legume.png",
      cost: 10,
      badgeText: "10 Cr \u2022 +6.8 Pro",
      summary: "Legume Farm (10 Cr): Beans & lentils produce high protein using 20\u201350x less land than beef."
    },
    {
      id: "aquaculture",
      label: "Aquaculture",
      hotkey: "2",
      thumb: "assets/sprites/tile_aquaculture.png",
      cost: 15,
      badgeText: "15 Cr \u2022 +5.8 Pro",
      summary: "Aquaculture (15 Cr): Clean fish ponds provide steady protein with a much smaller climate footprint."
    },
    {
      id: "vertical",
      label: "Vertical",
      hotkey: "3",
      thumb: "assets/sprites/tile_vertical.png",
      cost: 35,
      badgeText: "35 Cr \u2022 +9.4 Pro",
      summary: "Vertical Greens (35 Cr): Stacked solar greenhouses maximize protein per plot with 95% less water."
    },
    {
      id: "cattle",
      label: "Cattle",
      hotkey: "4",
      thumb: "assets/sprites/tile_cattle.png",
      cost: 10,
      badgeText: "10 Cr \u2022 +3.2 Pro",
      summary: "Cattle Ranch (10 Cr): Traditional pasture. High land, water, and methane footprint per unit of protein."
    },
    {
      id: "seaweed_upgrade",
      label: "Seaweed Feed",
      hotkey: "5",
      thumb: "assets/sprites/tile_cattle_seaweed.png",
      cost: 20,
      badgeText: "20 Cr \u2022 -80% CH\u2084",
      summary: "Seaweed Feed Upgrade (20 Cr): Tap any Cattle Ranch to mix red seaweed into cattle feed, cutting methane by 80%!"
    },
    {
      id: "forest",
      label: "Wild Forest",
      hotkey: "6",
      thumb: "assets/sprites/tile_forest.png",
      cost: 0,
      badgeText: "FREE \u2022 -CO\u2082",
      summary: "Wild Forest (FREE): Return spare farmland to wild forest to capture carbon and unlock Global Rewilding Bonuses!"
    }
  ];
  var INITIAL_MILESTONES = [
    {
      id: "rewild_25",
      thresholdPct: 25,
      title: "Pollinator Revival (25% Forest)",
      bonusText: "+10% protein from Legume & Vertical farms",
      unlocked: false
    },
    {
      id: "rewild_40",
      thresholdPct: 40,
      title: "Living Watersheds (40% Forest)",
      bonusText: "+15% Aquaculture yield & cleaner rivers",
      unlocked: false
    },
    {
      id: "rewild_55",
      thresholdPct: 55,
      title: "Planetary Carbon Sink (55% Forest)",
      bonusText: "+50% Carbon Reduction score & +25% Eco-Credits",
      unlocked: false
    }
  ];
  var MARKET_SHIFT_TEMPLATES = [
    {
      id: "shift_legumes",
      title: "Plant-Rich Diet Boom",
      description: "Schools & cities embrace bean and lentil meals! Legume protein output +20%.",
      affectedType: "legume",
      proteinMultiplier: 1.2,
      costMultiplier: 1,
      durationSec: 22
    },
    {
      id: "shift_aqua",
      title: "Blue Food Wave",
      description: "Shoppers choose sustainable freshwater fish! Aquaculture protein output +22%.",
      affectedType: "aquaculture",
      proteinMultiplier: 1.22,
      costMultiplier: 1,
      durationSec: 22
    },
    {
      id: "shift_vertical",
      title: "Urban Greenhouse Surge",
      description: "Solar energy gets cheaper! Vertical Greens produce +18% protein and cost 30% less.",
      affectedType: "vertical",
      proteinMultiplier: 1.18,
      costMultiplier: 0.7,
      durationSec: 22
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      title: "Welcome, Food-Systems Planner!",
      body: "Earth\u2019s population is growing from 7.5B toward 10B. Right now, half our map is Cattle Ranches\u2014which take 20\u201350x more land per 100g of protein than plant crops.",
      hint: "Click Next to make your first land-use upgrade."
    },
    {
      id: "place_legume",
      title: "Boost Protein Efficiency",
      body: "Select Legumes in the bottom toolbar, then tap any Cattle Ranch on the map to convert it into a high-efficiency bean & lentil farm.",
      hint: "Action: Place 1 Legume Farm on a Cattle Ranch.",
      requiredAction: "place_legume"
    },
    {
      id: "apply_seaweed",
      title: "Cut Methane with Seaweed Feed",
      body: "Keeping some ranches? Select Seaweed Feed and tap another Cattle Ranch! Adding a tiny amount of red seaweed to cow feed cuts methane emissions by 80%.",
      hint: "Action: Upgrade 1 Cattle Ranch with Seaweed Feed.",
      requiredAction: "apply_seaweed"
    },
    {
      id: "rewild_forest",
      title: "Return Spare Land to Wild Forest",
      body: "Because legumes produce much more protein per plot, you now have extra land! Select Wild Forest (it\u2019s FREE) and rewild a Cattle Ranch to absorb CO\u2082.",
      hint: "Action: Rewild 1 plot into Wild Forest.",
      requiredAction: "rewild_forest"
    },
    {
      id: "ready",
      title: "You\u2019re Ready to Lead!",
      body: "Keep Protein Balance at 100%+ to avoid Famine, check the Footprint Bars to compare foods, and hit 25%, 40%, and 55% Wild Forest for Global Rewilding Bonuses!",
      hint: "Guide Earth to 10 Billion people!"
    }
  ];
  var CONCEPTS = {
    seaweed_feed: {
      id: "seaweed_feed",
      badge: "Climate Innovation",
      title: "Methane-Reducing Seaweed Feed",
      body: "You just upgraded a cattle ranch with red seaweed feed! Mixing just 1\u20132% of a special red algae into cattle feed blocks the stomach enzymes that make methane gas.",
      science: "Cows burp methane, a greenhouse gas over 25x stronger at trapping heat than CO\u2082 over 100 years. Trials show red seaweed (Asparagopsis) can cut cattle methane by up to 80%!",
      termName: "Methane (CH\u2084)",
      termDef: "A powerful heat-trapping greenhouse gas released when cattle and sheep digest grass."
    },
    rewild_bonus: {
      id: "rewild_bonus",
      badge: "Global Rewilding Bonus!",
      title: "Nature Helps Farms Thrive",
      body: "Returning spare farmland to Wild Forest unlocked a Global Rewilding Bonus! Wild ecosystems shelter bees, clean rainwater, and pull carbon dioxide out of the air.",
      science: "If the world shifts toward plant-rich diets and higher-efficiency farms, scientists estimate an area the size of an entire continent could be returned to wild forests and grasslands.",
      termName: "Rewilding",
      termDef: "Restoring human-used land back into self-sustaining wild forests, wetlands, and wildlife habitats."
    },
    famine_penalty: {
      id: "famine_penalty",
      badge: "Food Security Alert",
      title: "Famine Penalty Active",
      body: "Your Protein Balance dropped below 100%! When food production cannot keep up with population demand, communities face shortages and population growth slows down.",
      science: "Balancing sustainability with food security is the core challenge of 2050: we must produce enough nutritious protein for 10 billion people without clearing more forests.",
      termName: "Protein Efficiency",
      termDef: "How much edible protein a food system produces for every hectare of land and liter of water it uses."
    },
    market_shift: {
      id: "market_shift",
      badge: "World Event",
      title: "Market Shift in Consumer Demand",
      body: "People\u2019s food habits are changing! During a Market Shift, families and restaurants buy more of an eco-friendly protein, boosting its yield or lowering its setup cost.",
      science: "Consumer choices send powerful signals to farmers. Even swapping a few beef meals each week for beans, fish, or greens dramatically shrinks a household\u2019s food footprint.",
      termName: "Food Footprint",
      termDef: "The total land, fresh water, and greenhouse gases required to grow, raise, and deliver a food."
    },
    vertical_farming: {
      id: "vertical_farming",
      badge: "Agri-Tech Unlocked",
      title: "Vertical Greens & Hydroponics",
      body: "You built a Vertical Greens greenhouse! By stacking plants in indoor trays powered by solar panels, you grow huge harvests on a tiny patch of land.",
      science: "Vertical hydroponic farms recycle water in a closed loop, using up to 95% less water than outdoor fields and protecting crops from droughts and storms.",
      termName: "Hydroponics",
      termDef: "Growing plants in mineral-rich water trays instead of soil, often stacked vertically indoors."
    },
    aquaculture: {
      id: "aquaculture",
      badge: "Blue Foods",
      title: "Sustainable Aquaculture",
      body: "You added an Aquaculture pond! Responsibly managed freshwater fish ponds deliver steady, nutritious protein with far less land and methane than beef.",
      science: "Because fish are cold-blooded and float in water, they don\u2019t burn energy staying warm or standing up\u2014converting feed into protein much more efficiently than land livestock.",
      termName: "Aquaculture",
      termDef: "Farming fish, shellfish, or aquatic plants in clean, carefully managed ponds or coastal waters."
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Protein Efficiency",
      def: "How much protein a farm produces per unit of land and water. Legumes (beans & lentils) produce 20\u201350x more protein per hectare than beef."
    },
    {
      term: "Food Footprint",
      def: "The total land, fresh water, and greenhouse gas emissions needed to produce a specific food."
    },
    {
      term: "Methane (CH\u2084)",
      def: "A potent greenhouse gas produced by grazing cattle. Adding red seaweed to cattle feed can cut it by up to 80%."
    },
    {
      term: "Rewilding & Carbon Sink",
      def: 'Returning spare farmland to Wild Forest. Growing trees act as a "carbon sink" by absorbing CO\u2082 from the atmosphere.'
    },
    {
      term: "Aquaculture",
      def: "Sustainable farming of fish and aquatic foods in managed ponds\u2014much lower emissions than traditional cattle ranches."
    },
    {
      term: "Vertical Farming (Hydroponics)",
      def: "Growing stacked layers of nutrient-rich greens indoors using solar power and up to 95% less water."
    }
  ];

  // src/simulation.ts
  var STARTING_LAYOUT = [
    "forest",
    "cattle",
    "cattle",
    "legume",
    "cattle",
    "forest",
    "cattle",
    "legume",
    "cattle",
    "aquaculture",
    "cattle",
    "legume",
    "cattle",
    "cattle",
    "vertical",
    "legume",
    "cattle",
    "cattle",
    "forest",
    "cattle",
    "aquaculture",
    "legume",
    "cattle",
    "forest"
  ];
  var FeedRewildSim = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    tiles = [];
    selectedTool = "legume";
    elapsedSec = 0;
    year = 2025;
    populationB = 7.5;
    targetPopulationB = 10;
    ecoCredits = 120;
    proteinSupply = 0;
    proteinDemand = 0;
    proteinRatio = 1;
    famineActive = false;
    sustainabilityScore = 240;
    carbonReductionPct = 0;
    forestPct = 0;
    forestCount = 0;
    activeShift = null;
    milestones = [];
    tutorialStep = 0;
    tutorialCompleted = false;
    victoryShown = false;
    seenConcepts = /* @__PURE__ */ new Set();
    nextShiftTimer = 26;
    shiftIndex = 0;
    emitAccum = 0;
    baseEmissions = 12 * LAND_CONFIGS.cattle.emissions;
    // reference starting emissions
    constructor() {
      super();
      this.reset();
    }
    reset() {
      this.screen = "title";
      this.paused = false;
      this.elapsedSec = 0;
      this.year = 2025;
      this.populationB = 7.5;
      this.ecoCredits = 120;
      this.famineActive = false;
      this.activeShift = null;
      this.milestones = INITIAL_MILESTONES.map((m) => ({ ...m, unlocked: false }));
      this.selectedTool = "legume";
      this.tutorialStep = 0;
      this.tutorialCompleted = false;
      this.victoryShown = false;
      this.seenConcepts.clear();
      this.nextShiftTimer = 26;
      this.shiftIndex = 0;
      this.emitAccum = 0;
      this.tiles = [];
      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const id = row * GRID_COLS + col;
          this.tiles.push({
            id,
            col,
            row,
            type: STARTING_LAYOUT[id] ?? "cattle",
            age: 0
          });
        }
      }
      this.recomputeMetrics(false);
      this.emit("stateChanged", this.getSnapshot());
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.paused = false;
      this.recomputeMetrics(false);
      this.emit("stateChanged", this.getSnapshot());
    }
    restartGame() {
      this.reset();
      this.screen = "playing";
      this.paused = false;
      this.recomputeMetrics(false);
      this.emit("stateChanged", this.getSnapshot());
    }
    setPaused(p) {
      this.paused = p;
      this.emit("stateChanged", this.getSnapshot());
    }
    selectTool(tool) {
      this.selectedTool = tool;
      this.emit("stateChanged", this.getSnapshot());
    }
    skipTutorial() {
      this.tutorialCompleted = true;
      this.tutorialStep = TUTORIAL_STEPS.length;
      this.emit("stateChanged", this.getSnapshot());
    }
    advanceTutorialIfManual() {
      if (this.tutorialCompleted) return;
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (!step) {
        this.tutorialCompleted = true;
      } else if (!step.requiredAction) {
        this.tutorialStep += 1;
        if (this.tutorialStep >= TUTORIAL_STEPS.length) {
          this.tutorialCompleted = true;
        }
      }
      this.emit("stateChanged", this.getSnapshot());
    }
    getEffectiveCost(tool) {
      if (tool === "forest") return 0;
      if (tool === "seaweed_upgrade") {
        return LAND_CONFIGS.cattle_seaweed.cost;
      }
      const base = LAND_CONFIGS[tool].cost;
      if (this.activeShift && this.activeShift.affectedType === tool) {
        return Math.round(base * this.activeShift.costMultiplier);
      }
      return base;
    }
    applyToolAt(col, row) {
      if (this.screen !== "playing") return false;
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
      const tile = this.tiles[row * GRID_COLS + col];
      if (!tile) return false;
      const tool = this.selectedTool;
      const prevType = tile.type;
      if (tool === "seaweed_upgrade") {
        if (tile.type !== "cattle") {
          this.emit("actionDenied", "Seaweed Feed can only be applied to a Cattle Ranch!");
          return false;
        }
        const cost2 = this.getEffectiveCost("seaweed_upgrade");
        if (this.ecoCredits < cost2) {
          this.emit("actionDenied", `Need ${cost2} Eco-Credits for Seaweed Feed!`);
          return false;
        }
        this.ecoCredits -= cost2;
        tile.type = "cattle_seaweed";
        tile.age = 0;
        this.emit("tileUpdated", tile, prevType, "-80% Methane!", "#2b9c76");
        this.checkTutorialProgress("apply_seaweed");
        this.triggerConceptOnce("seaweed_feed");
        this.recomputeMetrics(true);
        this.emit("stateChanged", this.getSnapshot());
        return true;
      }
      const targetType = tool;
      if (tile.type === targetType) {
        return false;
      }
      const cost = this.getEffectiveCost(tool);
      if (this.ecoCredits < cost) {
        this.emit("actionDenied", `Need ${cost} Eco-Credits to build ${LAND_CONFIGS[targetType].label}!`);
        return false;
      }
      this.ecoCredits -= cost;
      tile.type = targetType;
      tile.age = 0;
      if (targetType === "forest") {
        this.emit("tileUpdated", tile, prevType, "Rewilded! -CO\u2082", "#247343");
        this.checkTutorialProgress("rewild_forest");
      } else if (targetType === "legume") {
        this.emit("tileUpdated", tile, prevType, "+6.8 Protein!", "#5c8f32");
        this.checkTutorialProgress("place_legume");
      } else if (targetType === "vertical") {
        this.emit("tileUpdated", tile, prevType, "+9.4 Protein!", "#2e8a6b");
        this.triggerConceptOnce("vertical_farming");
      } else if (targetType === "aquaculture") {
        this.emit("tileUpdated", tile, prevType, "+5.8 Protein!", "#267d94");
        this.triggerConceptOnce("aquaculture");
      } else {
        this.emit("tileUpdated", tile, prevType, "Cattle Ranch", "#b56d37");
      }
      this.recomputeMetrics(true);
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
      this.elapsedSec += dt;
      for (const tile of this.tiles) {
        tile.age += dt;
      }
      this.year = 2025 + Math.floor(this.elapsedSec / 5);
      if (this.activeShift) {
        this.activeShift.remainingSec -= dt;
        if (this.activeShift.remainingSec <= 0) {
          this.activeShift = null;
          this.nextShiftTimer = 24;
        }
      } else if (this.tutorialCompleted || this.elapsedSec > 28) {
        this.nextShiftTimer -= dt;
        if (this.nextShiftTimer <= 0) {
          this.spawnMarketShift();
        }
      }
      this.recomputeMetrics(true);
      const baseGrowthRate = 0.022;
      const surplusBoost = this.proteinRatio >= 1.1 ? 1.15 : 1;
      const famineFactor = this.famineActive ? 0.15 : 1;
      this.populationB = Math.min(11, this.populationB + baseGrowthRate * surplusBoost * famineFactor * dt);
      const carbonBonus = this.milestones[2]?.unlocked ? 1.25 : 1;
      const baseIncome = this.famineActive ? 1.2 : 3.4;
      const forestDividend = this.forestCount * 0.14;
      this.ecoCredits = Math.min(999, this.ecoCredits + (baseIncome + forestDividend) * carbonBonus * dt);
      if (!this.victoryShown && this.populationB >= this.targetPopulationB) {
        this.victoryShown = true;
        this.paused = true;
        this.emit("victoryReached", this.getSnapshot());
      }
      this.emitAccum += dt;
      if (this.emitAccum >= 0.125) {
        this.emitAccum = 0;
        this.emit("stateChanged", this.getSnapshot());
      }
    }
    getCounts() {
      const counts = {
        cattle: 0,
        cattle_seaweed: 0,
        legume: 0,
        aquaculture: 0,
        vertical: 0,
        forest: 0
      };
      for (const tile of this.tiles) {
        counts[tile.type] += 1;
      }
      return counts;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        paused: this.paused,
        elapsedSec: this.elapsedSec,
        year: this.year,
        populationB: this.populationB,
        targetPopulationB: this.targetPopulationB,
        proteinSupply: this.proteinSupply,
        proteinDemand: this.proteinDemand,
        proteinRatio: this.proteinRatio,
        famineActive: this.famineActive,
        ecoCredits: Math.floor(this.ecoCredits),
        sustainabilityScore: Math.round(this.sustainabilityScore),
        carbonReductionPct: Math.round(this.carbonReductionPct),
        forestPct: Math.round(this.forestPct),
        forestCount: this.forestCount,
        totalPlots: TOTAL_PLOTS,
        counts: this.getCounts(),
        activeShift: this.activeShift ? { ...this.activeShift } : null,
        milestones: this.milestones.map((m) => ({ ...m })),
        selectedTool: this.selectedTool,
        tutorialStep: this.tutorialStep,
        tutorialCompleted: this.tutorialCompleted,
        victoryShown: this.victoryShown
      };
    }
    getConcept(id) {
      return CONCEPTS[id];
    }
    checkTutorialProgress(action) {
      if (this.tutorialCompleted) return;
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (step && step.requiredAction === action) {
        this.tutorialStep += 1;
        if (this.tutorialStep >= TUTORIAL_STEPS.length) {
          this.tutorialCompleted = true;
        }
      }
    }
    triggerConceptOnce(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      const concept = CONCEPTS[conceptId];
      if (!concept) return;
      this.seenConcepts.add(conceptId);
      this.paused = true;
      this.emit("conceptTriggered", concept);
    }
    spawnMarketShift() {
      const template = MARKET_SHIFT_TEMPLATES[this.shiftIndex % MARKET_SHIFT_TEMPLATES.length];
      this.shiftIndex += 1;
      this.activeShift = {
        ...template,
        remainingSec: template.durationSec
      };
      this.emit("marketShiftStarted", { ...this.activeShift });
      this.triggerConceptOnce("market_shift");
    }
    recomputeMetrics(allowTriggers) {
      const counts = this.getCounts();
      this.forestCount = counts.forest;
      this.forestPct = this.forestCount / TOTAL_PLOTS * 100;
      let newlyUnlocked = null;
      for (const m of this.milestones) {
        if (!m.unlocked && this.forestPct >= m.thresholdPct) {
          m.unlocked = true;
          newlyUnlocked = m;
        }
      }
      if (allowTriggers && newlyUnlocked) {
        this.emit("milestoneUnlocked", { ...newlyUnlocked });
        this.triggerConceptOnce("rewild_bonus");
      }
      const pollinatorMult = this.milestones[0]?.unlocked ? 1.1 : 1;
      const watershedMult = this.milestones[1]?.unlocked ? 1.15 : 1;
      const carbonSinkMult = this.milestones[2]?.unlocked ? 1.5 : 1;
      let supply = 0;
      let totalEmissions = 0;
      let totalWater = 0;
      for (const tile of this.tiles) {
        const cfg = LAND_CONFIGS[tile.type];
        let p = cfg.protein;
        if ((tile.type === "legume" || tile.type === "vertical") && pollinatorMult > 1) {
          p *= pollinatorMult;
        }
        if (tile.type === "aquaculture" && watershedMult > 1) {
          p *= watershedMult;
        }
        if (this.activeShift && this.activeShift.affectedType === tile.type) {
          p *= this.activeShift.proteinMultiplier;
        }
        supply += p;
        totalEmissions += tile.type === "forest" ? cfg.emissions * carbonSinkMult : cfg.emissions;
        totalWater += cfg.waterFootprint;
      }
      this.proteinSupply = supply;
      this.proteinDemand = this.populationB * 12.1;
      this.proteinRatio = this.proteinDemand > 0 ? supply / this.proteinDemand : 1;
      const wasFamine = this.famineActive;
      this.famineActive = this.proteinRatio < 0.98;
      if (allowTriggers && this.famineActive !== wasFamine) {
        this.emit("famineChanged", this.famineActive);
        if (this.famineActive) {
          this.triggerConceptOnce("famine_penalty");
        }
      }
      const rawReduction = (this.baseEmissions - totalEmissions) / this.baseEmissions * 100;
      this.carbonReductionPct = Math.max(0, Math.min(100, rawReduction));
      const forestScore = Math.min(360, this.forestPct * 5.8);
      const carbonScore = Math.min(380, this.carbonReductionPct * 3.8);
      const waterAvg = totalWater / TOTAL_PLOTS;
      const waterScore = Math.max(0, Math.min(140, (65 - waterAvg) * 2.4));
      const foodScore = this.famineActive ? 20 : 120;
      const milestoneBonus = this.milestones.filter((m) => m.unlocked).length * 40;
      this.sustainabilityScore = Math.max(
        0,
        Math.min(1e3, forestScore + carbonScore + waterScore + foodScore + milestoneBonus)
      );
    }
  };

  // src/scenes/WorldScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WorldScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onReadyCallback;
    bgTile;
    boardFrame;
    hoverRing;
    tileVisuals = [];
    clouds = [];
    hoveredTileId = -1;
    tileDisplaySize = 112;
    tileGap = 10;
    boardOriginX = 0;
    boardOriginY = 0;
    footprintDockOpen = true;
    boundOnResize;
    boundOnTileUpdated;
    constructor(sim, audio, onReady) {
      super("WorldScene");
      this.sim = sim;
      this.audio = audio;
      this.onReadyCallback = onReady;
    }
    init() {
      this.tileVisuals = [];
      this.clouds = [];
      this.hoveredTileId = -1;
    }
    preload() {
      this.load.image("bg_meadow", "assets/backgrounds/world_meadow.png");
      for (const cfg of Object.values(LAND_CONFIGS)) {
        this.load.image(cfg.spriteKey, cfg.spritePath);
      }
    }
    create() {
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(0, 0, width, height, "bg_meadow").setOrigin(0, 0).setDepth(0);
      this.boardFrame = this.add.graphics().setDepth(2);
      for (const tile of this.sim.tiles) {
        const container = this.add.container(0, 0).setDepth(5);
        const shadow = this.add.graphics();
        const sprite = this.add.image(0, 0, LAND_CONFIGS[tile.type].spriteKey);
        const badge = this.add.graphics();
        container.add([shadow, sprite, badge]);
        sprite.setInteractive({ useHandCursor: true });
        sprite.on("pointerover", () => {
          this.hoveredTileId = tile.id;
          this.drawHoverRing();
        });
        sprite.on("pointerout", () => {
          if (this.hoveredTileId === tile.id) {
            this.hoveredTileId = -1;
            this.hoverRing.clear();
          }
        });
        sprite.on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          this.sim.applyToolAt(tile.col, tile.row);
        });
        this.tileVisuals.push({
          tile,
          container,
          shadow,
          sprite,
          badge,
          baseScale: 1
        });
      }
      this.hoverRing = this.add.graphics().setDepth(15);
      for (let i = 0; i < 4; i++) {
        const cloud = this.add.ellipse(
          import_phaser.default.Math.Between(0, Math.max(width, 800)),
          import_phaser.default.Math.Between(60, Math.max(height - 60, 400)),
          import_phaser.default.Math.Between(160, 280),
          import_phaser.default.Math.Between(60, 110),
          16777215,
          0.11
        ).setDepth(18);
        this.clouds.push(cloud);
      }
      this.boundOnTileUpdated = (tile, _prevType, feedbackText, feedbackColor) => {
        this.refreshTileVisual(tile.id, true, feedbackText, feedbackColor);
      };
      this.sim.on("tileUpdated", this.boundOnTileUpdated);
      this.boundOnResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundOnResize);
      this.layoutScene(width, height);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) {
          this.scale.off("resize", this.boundOnResize);
        }
        if (this.boundOnTileUpdated) {
          this.sim.off("tileUpdated", this.boundOnTileUpdated);
        }
      });
      this.onReadyCallback?.();
    }
    setFootprintDockOpen(open) {
      this.footprintDockOpen = open;
      if (this.sys?.isActive()) {
        this.layoutScene(this.scale.width, this.scale.height);
      }
    }
    syncAllTiles() {
      for (const tv of this.tileVisuals) {
        const tile = this.sim.tiles[tv.tile.id];
        if (!tile) continue;
        tv.tile = tile;
        const key = LAND_CONFIGS[tile.type].spriteKey;
        if (tv.sprite.texture.key !== key) {
          tv.sprite.setTexture(key);
        }
        this.drawTileBadge(tv);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.sim.step(dt);
      const w = this.scale.width;
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        c.x += (10 + i * 4) * dt;
        if (c.x - c.width / 2 > w + 40) {
          c.x = -c.width / 2 - 40;
        }
      }
      const pulse = Math.sin(this.time.now * 22e-4) * 0.012;
      for (const tv of this.tileVisuals) {
        if (tv.tile.type === "forest" && !this.tweens.isTweening(tv.sprite)) {
          tv.sprite.setScale(tv.baseScale * (1 + pulse));
        }
      }
    }
    layoutScene(width, height) {
      if (!this.bgTile) return;
      this.bgTile.setSize(width, height);
      const compact = width < 860 || height < 460;
      const topMargin = compact ? 62 : 96;
      const bottomMargin = compact ? 74 : 114;
      const rightReserve = this.sim.screen === "playing" && !compact && this.footprintDockOpen && width >= 1040 ? 296 : 16;
      const leftReserve = 16;
      const availW = Math.max(240, width - leftReserve - rightReserve);
      const availH = Math.max(180, height - topMargin - bottomMargin);
      this.tileGap = compact ? 6 : 10;
      const maxTileW = (availW - this.tileGap * (GRID_COLS - 1) - 24) / GRID_COLS;
      const maxTileH = (availH - this.tileGap * (GRID_ROWS - 1) - 24) / GRID_ROWS;
      this.tileDisplaySize = Math.max(46, Math.min(136, Math.floor(Math.min(maxTileW, maxTileH))));
      const boardW = GRID_COLS * this.tileDisplaySize + (GRID_COLS - 1) * this.tileGap;
      const boardH = GRID_ROWS * this.tileDisplaySize + (GRID_ROWS - 1) * this.tileGap;
      this.boardOriginX = Math.round(leftReserve + (availW - boardW) / 2);
      this.boardOriginY = Math.round(topMargin + (availH - boardH) / 2);
      this.boardFrame.clear();
      const pad = compact ? 8 : 14;
      this.boardFrame.fillStyle(2636324, 0.24);
      this.boardFrame.fillRoundedRect(
        this.boardOriginX - pad + 4,
        this.boardOriginY - pad + 6,
        boardW + pad * 2,
        boardH + pad * 2,
        20
      );
      this.boardFrame.fillStyle(16182744, 0.86);
      this.boardFrame.fillRoundedRect(
        this.boardOriginX - pad,
        this.boardOriginY - pad,
        boardW + pad * 2,
        boardH + pad * 2,
        18
      );
      this.boardFrame.lineStyle(3, 13943452, 1);
      this.boardFrame.strokeRoundedRect(
        this.boardOriginX - pad,
        this.boardOriginY - pad,
        boardW + pad * 2,
        boardH + pad * 2,
        18
      );
      const spriteScale = this.tileDisplaySize / 256;
      for (const tv of this.tileVisuals) {
        const cx = this.boardOriginX + tv.tile.col * (this.tileDisplaySize + this.tileGap) + this.tileDisplaySize / 2;
        const cy = this.boardOriginY + tv.tile.row * (this.tileDisplaySize + this.tileGap) + this.tileDisplaySize / 2;
        tv.container.setPosition(cx, cy);
        tv.baseScale = spriteScale;
        tv.sprite.setScale(spriteScale);
        tv.shadow.clear();
        tv.shadow.fillStyle(2898725, 0.2);
        const half = this.tileDisplaySize * 0.47;
        tv.shadow.fillRoundedRect(-half + 2, -half + 4, half * 2, half * 2, Math.max(8, this.tileDisplaySize * 0.12));
        this.drawTileBadge(tv);
      }
      this.drawHoverRing();
    }
    drawTileBadge(tv) {
      tv.badge.clear();
      if (tv.tile.type === "cattle_seaweed") {
        const r = Math.max(5, this.tileDisplaySize * 0.085);
        const bx = this.tileDisplaySize * 0.34;
        const by = -this.tileDisplaySize * 0.34;
        tv.badge.fillStyle(2595448, 1);
        tv.badge.fillCircle(bx, by, r);
        tv.badge.lineStyle(2, 16777215, 1);
        tv.badge.strokeCircle(bx, by, r);
      }
    }
    drawHoverRing() {
      this.hoverRing.clear();
      if (this.hoveredTileId < 0 || this.sim.screen !== "playing") return;
      const tv = this.tileVisuals[this.hoveredTileId];
      if (!tv) return;
      const half = this.tileDisplaySize * 0.5;
      this.hoverRing.lineStyle(3.5, 3112270, 0.95);
      this.hoverRing.strokeRoundedRect(
        tv.container.x - half - 2,
        tv.container.y - half - 2,
        this.tileDisplaySize + 4,
        this.tileDisplaySize + 4,
        Math.max(10, this.tileDisplaySize * 0.14)
      );
    }
    refreshTileVisual(tileId, animate, feedbackText, feedbackColor) {
      const tv = this.tileVisuals[tileId];
      const tile = this.sim.tiles[tileId];
      if (!tv || !tile) return;
      tv.tile = tile;
      tv.sprite.setTexture(LAND_CONFIGS[tile.type].spriteKey);
      this.drawTileBadge(tv);
      if (animate) {
        this.tweens.killTweensOf(tv.sprite);
        tv.sprite.setScale(tv.baseScale * 0.72);
        this.tweens.add({
          targets: tv.sprite,
          scale: tv.baseScale,
          duration: 240,
          ease: "Back.easeOut"
        });
        this.spawnTileParticles(tv.container.x, tv.container.y, tile.type);
        if (feedbackText) {
          this.spawnFloatingText(tv.container.x, tv.container.y - this.tileDisplaySize * 0.2, feedbackText, feedbackColor ?? "#2f7d4e");
        }
      }
    }
    spawnTileParticles(x, y, type) {
      const color = type === "forest" ? 3909725 : type === "cattle_seaweed" ? 3060629 : type === "aquaculture" ? 4568273 : type === "vertical" ? 5424275 : 14922059;
      for (let i = 0; i < 8; i++) {
        const angle = Math.PI * 2 * i / 8 + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.Between(24, Math.max(36, Math.floor(this.tileDisplaySize * 0.55)));
        const dot = this.add.circle(x, y, import_phaser.default.Math.Between(3, 6), color, 0.92).setDepth(20);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 8,
          alpha: 0,
          scale: 0.3,
          duration: 460,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingText(x, y, message, color) {
      const label = this.add.text(x, y, message, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        stroke: color,
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(24);
      this.tweens.add({
        targets: label,
        y: y - 34,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
  };

  // src/ui/HudController.ts
  var FOOTPRINT_ORDER = [
    "cattle",
    "cattle_seaweed",
    "aquaculture",
    "vertical",
    "legume"
  ];
  var BREAKDOWN_ORDER = [
    "forest",
    "legume",
    "vertical",
    "aquaculture",
    "cattle_seaweed",
    "cattle"
  ];
  var HudController = class {
    sim;
    audio;
    scene;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudRoot = document.getElementById("hud-root");
    valPop = document.getElementById("val-pop");
    barPop = document.getElementById("bar-pop");
    subPop = document.getElementById("sub-pop");
    statProtein = document.getElementById("stat-protein");
    valProtein = document.getElementById("val-protein");
    barProtein = document.getElementById("bar-protein");
    subProtein = document.getElementById("sub-protein");
    valForest = document.getElementById("val-forest");
    barForest = document.getElementById("bar-forest");
    subForest = document.getElementById("sub-forest");
    valScore = document.getElementById("val-score");
    subCredits = document.getElementById("sub-credits");
    famineBanner = document.getElementById("famine-banner");
    shiftBanner = document.getElementById("shift-banner");
    shiftText = document.getElementById("shift-text");
    footprintPanel = document.getElementById("footprint-panel");
    footprintBarsList = document.getElementById("footprint-bars-list");
    mapBreakdownBar = document.getElementById("map-breakdown-bar");
    mapBreakdownLegend = document.getElementById("map-breakdown-legend");
    milestoneList = document.getElementById("milestone-list");
    tutorialCard = document.getElementById("tutorial-card");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-hint");
    btnTutNext = document.getElementById("btn-tut-next");
    toolPalette = document.getElementById("tool-palette");
    selectedToolSummary = document.getElementById("selected-tool-summary");
    toolButtons = /* @__PURE__ */ new Map();
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptScience = document.getElementById("concept-science");
    conceptTermName = document.getElementById("concept-term-name");
    conceptTermDef = document.getElementById("concept-term-def");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    victoryModal = document.getElementById("victory-modal");
    victorySummary = document.getElementById("victory-summary");
    victoryStats = document.getElementById("victory-stats");
    labelPause = document.getElementById("label-pause");
    labelMute = document.getElementById("label-mute");
    btnFootprint = document.getElementById("btn-footprint");
    footprintOpen = window.innerWidth >= 1080;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildStaticPanels();
      this.bindEvents();
      this.applyFootprintDockState();
    }
    attachScene(scene) {
      this.scene = scene;
      this.scene.setFootprintDockOpen(this.footprintOpen);
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Planning";
    }
    startFromExternal() {
      this.handleStartClick();
    }
    buildStaticPanels() {
      this.footprintBarsList.innerHTML = "";
      for (const type of FOOTPRINT_ORDER) {
        const cfg = LAND_CONFIGS[type];
        const row = document.createElement("div");
        row.className = "fp-row";
        row.innerHTML = `
        <div class="fp-row-head">
          <span>${cfg.shortLabel}</span>
          <span style="color: var(--forest-dark)">+${cfg.protein} Pro</span>
        </div>
        <div class="fp-metric">
          <span>Land</span>
          <div class="fp-track"><div class="fp-fill fp-land" style="width:${cfg.landFootprint}%"></div></div>
          <span>${cfg.landFootprint}</span>
        </div>
        <div class="fp-metric">
          <span>Water</span>
          <div class="fp-track"><div class="fp-fill fp-water" style="width:${cfg.waterFootprint}%"></div></div>
          <span>${cfg.waterFootprint}</span>
        </div>
        <div class="fp-metric">
          <span>CO\u2082e</span>
          <div class="fp-track"><div class="fp-fill fp-co2" style="width:${cfg.co2Bar}%"></div></div>
          <span>${cfg.co2Bar}</span>
        </div>
      `;
        this.footprintBarsList.appendChild(row);
      }
      this.toolPalette.innerHTML = "";
      for (const tool of TOOL_LIST) {
        const btn = document.createElement("button");
        btn.className = "tool-btn";
        btn.dataset.tool = tool.id;
        btn.innerHTML = `
        <img class="tool-thumb" src="${tool.thumb}" alt="${tool.label}" />
        <div class="tool-meta">
          <span class="tool-name">${tool.label}</span>
          <span class="tool-cost">${tool.badgeText}</span>
        </div>
        <span class="tool-key">${tool.hotkey}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.sim.selectTool(tool.id);
        });
        this.toolPalette.appendChild(btn);
        this.toolButtons.set(tool.id, btn);
      }
      this.glossaryList.innerHTML = "";
      for (const item of GLOSSARY_ITEMS) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <div class="glossary-def">${item.def}</div>
      `;
        this.glossaryList.appendChild(div);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.handleStartClick());
      document.getElementById("btn-footprint").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.footprintOpen = !this.footprintOpen;
        this.applyFootprintDockState();
      });
      document.getElementById("btn-close-footprint").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.footprintOpen = false;
        this.applyFootprintDockState();
      });
      document.getElementById("btn-pause").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.setPaused(!this.sim.paused);
      });
      document.getElementById("btn-mute").addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.labelMute.textContent = muted ? "Muted" : "Sound";
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.setPaused(true);
        this.glossaryModal.classList.remove("hidden");
      });
      const closeGlossary = () => {
        this.audio.playSfx("click");
        this.glossaryModal.classList.add("hidden");
        this.sim.setPaused(false);
      };
      document.getElementById("btn-glossary-close").addEventListener("click", closeGlossary);
      document.getElementById("btn-glossary-done").addEventListener("click", closeGlossary);
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.conceptModal.classList.add("hidden");
        this.sim.setPaused(false);
      });
      document.getElementById("btn-famine-why").addEventListener("click", () => {
        const c = this.sim.getConcept("famine_penalty");
        if (c) this.showConceptModal(c);
      });
      document.getElementById("btn-shift-why").addEventListener("click", () => {
        const c = this.sim.getConcept("market_shift");
        if (c) this.showConceptModal(c);
      });
      document.getElementById("btn-skip-tutorial").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.skipTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.advanceTutorialIfManual();
      });
      document.getElementById("btn-continue-sandbox").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.victoryModal.classList.add("hidden");
        this.sim.setPaused(false);
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.victoryModal.classList.add("hidden");
        this.sim.restartGame();
        this.scene?.syncAllTiles();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") return;
        if (e.key >= "1" && e.key <= "6") {
          const idx = Number(e.key) - 1;
          const tool = TOOL_LIST[idx];
          if (tool) {
            this.audio.playSfx("click");
            this.sim.selectTool(tool.id);
          }
        } else if (e.code === "Space") {
          if (this.conceptModal.classList.contains("hidden") && this.glossaryModal.classList.contains("hidden")) {
            e.preventDefault();
            this.sim.setPaused(!this.sim.paused);
          }
        } else if (e.key === "Escape") {
          if (!this.conceptModal.classList.contains("hidden")) {
            this.conceptModal.classList.add("hidden");
            this.sim.setPaused(false);
          } else if (!this.glossaryModal.classList.contains("hidden")) {
            this.glossaryModal.classList.add("hidden");
            this.sim.setPaused(false);
          }
        }
      });
      this.sim.on("stateChanged", (snap) => this.render(snap));
      this.sim.on("tileUpdated", (tile) => {
        if (tile.type === "forest") {
          this.audio.playSfx("rewild");
        } else if (tile.type === "cattle_seaweed") {
          this.audio.playSfx("upgrade");
        } else {
          this.audio.playSfx("place");
        }
      });
      this.sim.on("milestoneUnlocked", () => this.audio.playSfx("milestone"));
      this.sim.on("famineChanged", (active) => {
        if (active) this.audio.playSfx("alert");
      });
      this.sim.on("marketShiftStarted", () => this.audio.playSfx("upgrade"));
      this.sim.on("conceptTriggered", (concept) => this.showConceptModal(concept));
      this.sim.on("victoryReached", (snap) => this.showVictoryModal(snap));
      this.sim.on("actionDenied", (reason) => {
        this.audio.playSfx("alert");
        this.selectedToolSummary.textContent = reason;
      });
    }
    handleStartClick() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("milestone");
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hud-hidden");
      this.sim.startGame();
      this.scene?.setFootprintDockOpen(this.footprintOpen);
      this.render(this.sim.getSnapshot());
    }
    applyFootprintDockState() {
      if (this.footprintOpen) {
        this.footprintPanel.classList.remove("collapsed");
        this.btnFootprint.classList.add("active");
      } else {
        this.footprintPanel.classList.add("collapsed");
        this.btnFootprint.classList.remove("active");
      }
      this.scene?.setFootprintDockOpen(this.footprintOpen);
    }
    showConceptModal(concept) {
      this.sim.setPaused(true);
      this.conceptBadge.textContent = concept.badge;
      this.conceptTitle.textContent = concept.title;
      this.conceptBody.textContent = concept.body;
      this.conceptScience.textContent = concept.science;
      this.conceptTermName.textContent = `${concept.termName}:`;
      this.conceptTermDef.textContent = concept.termDef;
      this.conceptModal.classList.remove("hidden");
    }
    showVictoryModal(snap) {
      this.audio.playSfx("milestone");
      const rating = snap.sustainabilityScore >= 750 ? "Planetary Steward" : snap.sustainabilityScore >= 520 ? "Eco-Innovator" : "Balanced Planner";
      this.victorySummary.textContent = `You guided humanity to 10.00 billion people in Year ${snap.year} as a ${rating}! By blending plant-rich proteins and climate-smart farming, you returned ${snap.forestPct}% of the map to Wild Forest.`;
      this.victoryStats.innerHTML = `
      <div class="v-stat"><div class="v-stat-val">${snap.sustainabilityScore}</div><div class="v-stat-lbl">Sustainability Score</div></div>
      <div class="v-stat"><div class="v-stat-val">${snap.forestPct}%</div><div class="v-stat-lbl">Wild Forest Rewilded</div></div>
      <div class="v-stat"><div class="v-stat-val">${snap.carbonReductionPct}%</div><div class="v-stat-lbl">Carbon Reduction</div></div>
      <div class="v-stat"><div class="v-stat-val">${Math.round(snap.proteinRatio * 100)}%</div><div class="v-stat-lbl">Protein Balance</div></div>
    `;
      this.victoryModal.classList.remove("hidden");
    }
    render(snap) {
      this.valPop.textContent = `${snap.populationB.toFixed(2)}B`;
      const popPct = Math.max(0, Math.min(100, (snap.populationB - 7.5) / 2.5 * 100));
      this.barPop.style.width = `${popPct}%`;
      this.subPop.textContent = `Year ${snap.year} \u2022 Goal 10.0B`;
      const proPct = Math.round(snap.proteinRatio * 100);
      this.valProtein.textContent = `${proPct}%`;
      this.barProtein.style.width = `${Math.min(100, proPct)}%`;
      this.barProtein.classList.toggle("low", snap.famineActive);
      this.statProtein.classList.toggle("warning-state", snap.famineActive);
      this.subProtein.textContent = snap.famineActive ? "Deficit! Add efficient protein" : proPct >= 115 ? "Surplus! Rewild spare land" : "Balanced food supply";
      this.valForest.textContent = `${snap.forestPct}%`;
      this.barForest.style.width = `${Math.min(100, snap.forestPct)}%`;
      const nextMilestone = snap.milestones.find((m) => !m.unlocked);
      this.subForest.textContent = nextMilestone ? `Next Bonus: ${nextMilestone.thresholdPct}%` : "All Bonuses Unlocked!";
      this.valScore.textContent = `${snap.sustainabilityScore}`;
      this.subCredits.innerHTML = `Eco-Credits: <strong>${snap.ecoCredits}</strong>`;
      this.labelPause.textContent = snap.paused ? "Resume" : "Pause";
      this.famineBanner.classList.toggle("hidden", !snap.famineActive);
      if (snap.activeShift) {
        this.shiftBanner.classList.remove("hidden");
        this.shiftText.textContent = `${snap.activeShift.title}: ${snap.activeShift.description} (${Math.ceil(snap.activeShift.remainingSec)}s)`;
      } else {
        this.shiftBanner.classList.add("hidden");
      }
      for (const [toolId, btn] of this.toolButtons.entries()) {
        btn.classList.toggle("selected", toolId === snap.selectedTool);
      }
      const activeMeta = TOOL_LIST.find((t) => t.id === snap.selectedTool);
      if (activeMeta) {
        this.selectedToolSummary.textContent = activeMeta.summary;
      }
      this.mapBreakdownBar.innerHTML = "";
      this.mapBreakdownLegend.innerHTML = "";
      for (const type of BREAKDOWN_ORDER) {
        const count = snap.counts[type];
        if (count <= 0) continue;
        const pct = count / snap.totalPlots * 100;
        const cfg = LAND_CONFIGS[type];
        const seg = document.createElement("div");
        seg.className = "stacked-seg";
        seg.style.width = `${pct}%`;
        seg.style.background = cfg.color;
        this.mapBreakdownBar.appendChild(seg);
        const leg = document.createElement("span");
        leg.className = "legend-item";
        leg.innerHTML = `<span class="legend-dot" style="background:${cfg.color}"></span>${cfg.shortLabel}: ${count}`;
        this.mapBreakdownLegend.appendChild(leg);
      }
      this.milestoneList.innerHTML = "";
      for (const m of snap.milestones) {
        const div = document.createElement("div");
        div.className = `milestone-item ${m.unlocked ? "unlocked" : ""}`;
        div.textContent = `${m.unlocked ? "\u2713 " : ""}${m.title} \u2014 ${m.bonusText}`;
        this.milestoneList.appendChild(div);
      }
      if (snap.screen === "playing" && !snap.tutorialCompleted) {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        if (step) {
          this.tutorialCard.classList.remove("hidden");
          this.tutStepBadge.textContent = `Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
          this.tutTitle.textContent = step.title;
          this.tutBody.textContent = step.body;
          this.tutHint.textContent = step.hint;
          this.btnTutNext.classList.toggle("hidden", Boolean(step.requiredAction));
          this.btnTutNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Playing" : "Next";
        } else {
          this.tutorialCard.classList.add("hidden");
        }
      } else {
        this.tutorialCard.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new GameAudio();
    void audio.preload();
    const sim = new FeedRewildSim();
    const hud = new HudController(sim, audio);
    const worldScene = new WorldScene(sim, audio, () => {
      hud.attachScene(worldScene);
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#9bb57b",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [worldScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      sim.setPaused(true);
    });
    window.game = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.sustainabilityScore,
          populationB: Number(snap.populationB.toFixed(2)),
          proteinRatio: Number(snap.proteinRatio.toFixed(2)),
          forestPct: snap.forestPct,
          ecoCredits: snap.ecoCredits,
          famineActive: snap.famineActive,
          activeShift: snap.activeShift?.title ?? null,
          tutorialStep: snap.tutorialStep,
          selectedTool: snap.selectedTool
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        worldScene.syncAllTiles();
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startGame() {
        hud.startFromExternal();
      },
      selectTool(tool) {
        sim.selectTool(tool);
      },
      applyToolAt(col, row) {
        return sim.applyToolAt(col, row);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlOUk05Ny9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3NjZW5lcy9Xb3JsZFNjZW5lLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEZlZWRSZXdpbGRTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgV29ybGRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1dvcmxkU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobmFtZTogc3RyaW5nKSA9PiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZCB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzIHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZTogYm9vbGVhbiB9IH0gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXMge1xuICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgZnJhbWU/OiB7IHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUzogbnVtYmVyOyB3cmFwVDogbnVtYmVyIH0gfTsgdTA6IG51bWJlcjsgdjA6IG51bWJlcjsgdTE6IG51bWJlcjsgdjE6IG51bWJlciB9O1xuICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICB9IHwgdW5kZWZpbmVkO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGdyYWNlZnVsbHkgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEZlZWRSZXdpbGRTaW0oKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBhdWRpbyk7XG4gIGNvbnN0IHdvcmxkU2NlbmUgPSBuZXcgV29ybGRTY2VuZShzaW0sIGF1ZGlvLCAoKSA9PiB7XG4gICAgaHVkLmF0dGFjaFNjZW5lKHdvcmxkU2NlbmUpO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyM5YmI1N2InLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFt3b3JsZFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBjbGVhbmx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc25hcC5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzbmFwLnN1c3RhaW5hYmlsaXR5U2NvcmUsXG4gICAgICAgIHBvcHVsYXRpb25COiBOdW1iZXIoc25hcC5wb3B1bGF0aW9uQi50b0ZpeGVkKDIpKSxcbiAgICAgICAgcHJvdGVpblJhdGlvOiBOdW1iZXIoc25hcC5wcm90ZWluUmF0aW8udG9GaXhlZCgyKSksXG4gICAgICAgIGZvcmVzdFBjdDogc25hcC5mb3Jlc3RQY3QsXG4gICAgICAgIGVjb0NyZWRpdHM6IHNuYXAuZWNvQ3JlZGl0cyxcbiAgICAgICAgZmFtaW5lQWN0aXZlOiBzbmFwLmZhbWluZUFjdGl2ZSxcbiAgICAgICAgYWN0aXZlU2hpZnQ6IHNuYXAuYWN0aXZlU2hpZnQ/LnRpdGxlID8/IG51bGwsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogc25hcC50dXRvcmlhbFN0ZXAsXG4gICAgICAgIHNlbGVjdGVkVG9vbDogc25hcC5zZWxlY3RlZFRvb2wsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgd29ybGRTY2VuZS5zeW5jQWxsVGlsZXMoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLnN0YXJ0RnJvbUV4dGVybmFsKCk7XG4gICAgfSxcbiAgICBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgc2ltLnNlbGVjdFRvb2wodG9vbCk7XG4gICAgfSxcbiAgICBhcHBseVRvb2xBdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzaW0uYXBwbHlUb29sQXQoY29sLCByb3cpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2ZlZWRfcmV3aWxkX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9tZWFkb3cubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9wbGFjZV9mYXJtLndhdicsXG4gICAgICByZXdpbGQ6ICdhc3NldHMvYXVkaW8vcmV3aWxkLndhdicsXG4gICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGUud2F2JyxcbiAgICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9taWxlc3RvbmUud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0LndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6ICdjbGljaycgfCAncGxhY2UnIHwgJ3Jld2lsZCcgfCAndXBncmFkZScgfCAnbWlsZXN0b25lJyB8ICdhbGVydCcpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUge1xuICBDb25jZXB0RXhwbGFuYXRpb24sXG4gIExhbmRDb25maWcsXG4gIExhbmRUeXBlLFxuICBSZXdpbGRNaWxlc3RvbmUsXG4gIFRvb2xJZCxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdSSURfQ09MUyA9IDY7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNDtcbmV4cG9ydCBjb25zdCBUT1RBTF9QTE9UUyA9IEdSSURfQ09MUyAqIEdSSURfUk9XUzsgLy8gMjQgcGxvdHNcblxuZXhwb3J0IGNvbnN0IExBTkRfQ09ORklHUzogUmVjb3JkPExhbmRUeXBlLCBMYW5kQ29uZmlnPiA9IHtcbiAgY2F0dGxlOiB7XG4gICAgdHlwZTogJ2NhdHRsZScsXG4gICAgbGFiZWw6ICdDYXR0bGUgUmFuY2gnLFxuICAgIHNob3J0TGFiZWw6ICdDYXR0bGUnLFxuICAgIHNwcml0ZUtleTogJ3RpbGVfY2F0dGxlJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9jYXR0bGUucG5nJyxcbiAgICBjb2xvcjogJyNjODdiNDInLFxuICAgIHByb3RlaW46IDMuMixcbiAgICBsYW5kRm9vdHByaW50OiAxMDAsXG4gICAgd2F0ZXJGb290cHJpbnQ6IDk1LFxuICAgIGVtaXNzaW9uczogMTAwLFxuICAgIGNvMkJhcjogMTAwLFxuICAgIGNvc3Q6IDEwLFxuICAgIGRlc2NyaXB0aW9uOiAnVHJhZGl0aW9uYWwgYmVlZiBwYXN0dXJlLiBMb3cgcHJvdGVpbiBwZXIgcGxvdCBhbmQgaGlnaCBtZXRoYW5lICYgd2F0ZXIgdXNlLicsXG4gICAgcmVhbFdvcmxkU3RhdDogJ34xNjQgbVx1MDBCMiBvZiBsYW5kIHBlciAxMDBnIG9mIHByb3RlaW4nLFxuICB9LFxuICBjYXR0bGVfc2Vhd2VlZDoge1xuICAgIHR5cGU6ICdjYXR0bGVfc2Vhd2VlZCcsXG4gICAgbGFiZWw6ICdTZWF3ZWVkLUZlZCBDYXR0bGUnLFxuICAgIHNob3J0TGFiZWw6ICdTZWF3ZWVkIEJlZWYnLFxuICAgIHNwcml0ZUtleTogJ3RpbGVfY2F0dGxlX3NlYXdlZWQnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90aWxlX2NhdHRsZV9zZWF3ZWVkLnBuZycsXG4gICAgY29sb3I6ICcjNWZhMDgyJyxcbiAgICBwcm90ZWluOiAzLjYsXG4gICAgbGFuZEZvb3RwcmludDogOTIsXG4gICAgd2F0ZXJGb290cHJpbnQ6IDgyLFxuICAgIGVtaXNzaW9uczogMjAsXG4gICAgY28yQmFyOiAyMixcbiAgICBjb3N0OiAyMCxcbiAgICBkZXNjcmlwdGlvbjogJ1JlZCBzZWF3ZWVkIGZlZWQgY3V0cyBjb3cgbWV0aGFuZSBidXJwcyBieSA4MCUgd2hpbGUga2VlcGluZyBwYXN0dXJlIGhlYWx0aHkuJyxcbiAgICByZWFsV29ybGRTdGF0OiAnVXAgdG8gODAlIGxlc3MgbWV0aGFuZSB3aXRoIHJlZCBzZWF3ZWVkIGZlZWQnLFxuICB9LFxuICBsZWd1bWU6IHtcbiAgICB0eXBlOiAnbGVndW1lJyxcbiAgICBsYWJlbDogJ0xlZ3VtZSBGYXJtJyxcbiAgICBzaG9ydExhYmVsOiAnTGVndW1lcycsXG4gICAgc3ByaXRlS2V5OiAndGlsZV9sZWd1bWUnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90aWxlX2xlZ3VtZS5wbmcnLFxuICAgIGNvbG9yOiAnIzdkYTg0YycsXG4gICAgcHJvdGVpbjogNi44LFxuICAgIGxhbmRGb290cHJpbnQ6IDcsXG4gICAgd2F0ZXJGb290cHJpbnQ6IDE0LFxuICAgIGVtaXNzaW9uczogNixcbiAgICBjbzJCYXI6IDYsXG4gICAgY29zdDogMTAsXG4gICAgZGVzY3JpcHRpb246ICdCZWFucywgbGVudGlscyAmIHBlYXMhIEh1Z2UgcHJvdGVpbiBwZXIgcGxvdCwgdGlueSBsYW5kICYgd2F0ZXIgZm9vdHByaW50LicsXG4gICAgcmVhbFdvcmxkU3RhdDogJ09ubHkgfjNcdTIwMTM3IG1cdTAwQjIgb2YgbGFuZCBwZXIgMTAwZyBvZiBwcm90ZWluICgyMFx1MjAxMzUweCBsZXNzIHRoYW4gYmVlZiEpJyxcbiAgfSxcbiAgYXF1YWN1bHR1cmU6IHtcbiAgICB0eXBlOiAnYXF1YWN1bHR1cmUnLFxuICAgIGxhYmVsOiAnQXF1YWN1bHR1cmUnLFxuICAgIHNob3J0TGFiZWw6ICdBcXVhY3VsdHVyZScsXG4gICAgc3ByaXRlS2V5OiAndGlsZV9hcXVhY3VsdHVyZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfYXF1YWN1bHR1cmUucG5nJyxcbiAgICBjb2xvcjogJyMyZThlYTYnLFxuICAgIHByb3RlaW46IDUuOCxcbiAgICBsYW5kRm9vdHByaW50OiAxOCxcbiAgICB3YXRlckZvb3RwcmludDogMzYsXG4gICAgZW1pc3Npb25zOiAyMixcbiAgICBjbzJCYXI6IDIwLFxuICAgIGNvc3Q6IDE1LFxuICAgIGRlc2NyaXB0aW9uOiAnU3VzdGFpbmFibGUgZnJlc2h3YXRlciBmaXNoIHBvbmRzIHdpdGggc3RlYWR5IHByb3RlaW4gYW5kIGxvdyBncmVlbmhvdXNlIGdhc2VzLicsXG4gICAgcmVhbFdvcmxkU3RhdDogJ341eCBtb3JlIGZlZWQtZWZmaWNpZW50IHRoYW4gYmVlZiBjYXR0bGUnLFxuICB9LFxuICB2ZXJ0aWNhbDoge1xuICAgIHR5cGU6ICd2ZXJ0aWNhbCcsXG4gICAgbGFiZWw6ICdWZXJ0aWNhbCBHcmVlbnMnLFxuICAgIHNob3J0TGFiZWw6ICdWZXJ0aWNhbCBGYXJtJyxcbiAgICBzcHJpdGVLZXk6ICd0aWxlX3ZlcnRpY2FsJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV92ZXJ0aWNhbC5wbmcnLFxuICAgIGNvbG9yOiAnIzNkOWE3YicsXG4gICAgcHJvdGVpbjogOS40LFxuICAgIGxhbmRGb290cHJpbnQ6IDMsXG4gICAgd2F0ZXJGb290cHJpbnQ6IDYsXG4gICAgZW1pc3Npb25zOiAxNixcbiAgICBjbzJCYXI6IDE0LFxuICAgIGNvc3Q6IDM1LFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhY2tlZCBzb2xhci1wb3dlcmVkIGdyZWVuaG91c2VzLiBVbHRyYS1jb21wYWN0LCBtYXNzaXZlIHlpZWxkLCA5NSUgbGVzcyB3YXRlci4nLFxuICAgIHJlYWxXb3JsZFN0YXQ6ICdVc2VzIHVwIHRvIDk1JSBsZXNzIHdhdGVyIGFuZCBzdGFja3MgY3JvcHMgdmVydGljYWxseScsXG4gIH0sXG4gIGZvcmVzdDoge1xuICAgIHR5cGU6ICdmb3Jlc3QnLFxuICAgIGxhYmVsOiAnV2lsZCBGb3Jlc3QnLFxuICAgIHNob3J0TGFiZWw6ICdXaWxkIEZvcmVzdCcsXG4gICAgc3ByaXRlS2V5OiAndGlsZV9mb3Jlc3QnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90aWxlX2ZvcmVzdC5wbmcnLFxuICAgIGNvbG9yOiAnIzJmN2Q0ZScsXG4gICAgcHJvdGVpbjogMCxcbiAgICBsYW5kRm9vdHByaW50OiAwLFxuICAgIHdhdGVyRm9vdHByaW50OiAwLFxuICAgIGVtaXNzaW9uczogLTQwLFxuICAgIGNvMkJhcjogMCxcbiAgICBjb3N0OiAwLFxuICAgIGRlc2NyaXB0aW9uOiAnUmV0dXJuIHNwYXJlIGZhcm1sYW5kIHRvIG5hdHVyZSEgQWJzb3JicyBDT1x1MjA4MiBhbmQgdW5sb2NrcyBHbG9iYWwgUmV3aWxkaW5nIEJvbnVzZXMuJyxcbiAgICByZWFsV29ybGRTdGF0OiAnUmVzdG9yZWQgZm9yZXN0cyBhY3QgYXMgbmF0dXJhbCBjYXJib24gc2lua3MgJiB3aWxkbGlmZSBoYWJpdGF0cycsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFRvb2xNZXRhIHtcbiAgaWQ6IFRvb2xJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgaG90a2V5OiBzdHJpbmc7XG4gIHRodW1iOiBzdHJpbmc7XG4gIGNvc3Q6IG51bWJlcjtcbiAgYmFkZ2VUZXh0OiBzdHJpbmc7XG4gIHN1bW1hcnk6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRPT0xfTElTVDogVG9vbE1ldGFbXSA9IFtcbiAge1xuICAgIGlkOiAnbGVndW1lJyxcbiAgICBsYWJlbDogJ0xlZ3VtZXMnLFxuICAgIGhvdGtleTogJzEnLFxuICAgIHRodW1iOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9sZWd1bWUucG5nJyxcbiAgICBjb3N0OiAxMCxcbiAgICBiYWRnZVRleHQ6ICcxMCBDciBcdTIwMjIgKzYuOCBQcm8nLFxuICAgIHN1bW1hcnk6ICdMZWd1bWUgRmFybSAoMTAgQ3IpOiBCZWFucyAmIGxlbnRpbHMgcHJvZHVjZSBoaWdoIHByb3RlaW4gdXNpbmcgMjBcdTIwMTM1MHggbGVzcyBsYW5kIHRoYW4gYmVlZi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhcXVhY3VsdHVyZScsXG4gICAgbGFiZWw6ICdBcXVhY3VsdHVyZScsXG4gICAgaG90a2V5OiAnMicsXG4gICAgdGh1bWI6ICdhc3NldHMvc3ByaXRlcy90aWxlX2FxdWFjdWx0dXJlLnBuZycsXG4gICAgY29zdDogMTUsXG4gICAgYmFkZ2VUZXh0OiAnMTUgQ3IgXHUyMDIyICs1LjggUHJvJyxcbiAgICBzdW1tYXJ5OiAnQXF1YWN1bHR1cmUgKDE1IENyKTogQ2xlYW4gZmlzaCBwb25kcyBwcm92aWRlIHN0ZWFkeSBwcm90ZWluIHdpdGggYSBtdWNoIHNtYWxsZXIgY2xpbWF0ZSBmb290cHJpbnQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVydGljYWwnLFxuICAgIGxhYmVsOiAnVmVydGljYWwnLFxuICAgIGhvdGtleTogJzMnLFxuICAgIHRodW1iOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV92ZXJ0aWNhbC5wbmcnLFxuICAgIGNvc3Q6IDM1LFxuICAgIGJhZGdlVGV4dDogJzM1IENyIFx1MjAyMiArOS40IFBybycsXG4gICAgc3VtbWFyeTogJ1ZlcnRpY2FsIEdyZWVucyAoMzUgQ3IpOiBTdGFja2VkIHNvbGFyIGdyZWVuaG91c2VzIG1heGltaXplIHByb3RlaW4gcGVyIHBsb3Qgd2l0aCA5NSUgbGVzcyB3YXRlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXR0bGUnLFxuICAgIGxhYmVsOiAnQ2F0dGxlJyxcbiAgICBob3RrZXk6ICc0JyxcbiAgICB0aHVtYjogJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfY2F0dGxlLnBuZycsXG4gICAgY29zdDogMTAsXG4gICAgYmFkZ2VUZXh0OiAnMTAgQ3IgXHUyMDIyICszLjIgUHJvJyxcbiAgICBzdW1tYXJ5OiAnQ2F0dGxlIFJhbmNoICgxMCBDcik6IFRyYWRpdGlvbmFsIHBhc3R1cmUuIEhpZ2ggbGFuZCwgd2F0ZXIsIGFuZCBtZXRoYW5lIGZvb3RwcmludCBwZXIgdW5pdCBvZiBwcm90ZWluLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NlYXdlZWRfdXBncmFkZScsXG4gICAgbGFiZWw6ICdTZWF3ZWVkIEZlZWQnLFxuICAgIGhvdGtleTogJzUnLFxuICAgIHRodW1iOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9jYXR0bGVfc2Vhd2VlZC5wbmcnLFxuICAgIGNvc3Q6IDIwLFxuICAgIGJhZGdlVGV4dDogJzIwIENyIFx1MjAyMiAtODAlIENIXHUyMDg0JyxcbiAgICBzdW1tYXJ5OiAnU2Vhd2VlZCBGZWVkIFVwZ3JhZGUgKDIwIENyKTogVGFwIGFueSBDYXR0bGUgUmFuY2ggdG8gbWl4IHJlZCBzZWF3ZWVkIGludG8gY2F0dGxlIGZlZWQsIGN1dHRpbmcgbWV0aGFuZSBieSA4MCUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZm9yZXN0JyxcbiAgICBsYWJlbDogJ1dpbGQgRm9yZXN0JyxcbiAgICBob3RrZXk6ICc2JyxcbiAgICB0aHVtYjogJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfZm9yZXN0LnBuZycsXG4gICAgY29zdDogMCxcbiAgICBiYWRnZVRleHQ6ICdGUkVFIFx1MjAyMiAtQ09cdTIwODInLFxuICAgIHN1bW1hcnk6ICdXaWxkIEZvcmVzdCAoRlJFRSk6IFJldHVybiBzcGFyZSBmYXJtbGFuZCB0byB3aWxkIGZvcmVzdCB0byBjYXB0dXJlIGNhcmJvbiBhbmQgdW5sb2NrIEdsb2JhbCBSZXdpbGRpbmcgQm9udXNlcyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfTUlMRVNUT05FUzogUmV3aWxkTWlsZXN0b25lW10gPSBbXG4gIHtcbiAgICBpZDogJ3Jld2lsZF8yNScsXG4gICAgdGhyZXNob2xkUGN0OiAyNSxcbiAgICB0aXRsZTogJ1BvbGxpbmF0b3IgUmV2aXZhbCAoMjUlIEZvcmVzdCknLFxuICAgIGJvbnVzVGV4dDogJysxMCUgcHJvdGVpbiBmcm9tIExlZ3VtZSAmIFZlcnRpY2FsIGZhcm1zJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jld2lsZF80MCcsXG4gICAgdGhyZXNob2xkUGN0OiA0MCxcbiAgICB0aXRsZTogJ0xpdmluZyBXYXRlcnNoZWRzICg0MCUgRm9yZXN0KScsXG4gICAgYm9udXNUZXh0OiAnKzE1JSBBcXVhY3VsdHVyZSB5aWVsZCAmIGNsZWFuZXIgcml2ZXJzJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jld2lsZF81NScsXG4gICAgdGhyZXNob2xkUGN0OiA1NSxcbiAgICB0aXRsZTogJ1BsYW5ldGFyeSBDYXJib24gU2luayAoNTUlIEZvcmVzdCknLFxuICAgIGJvbnVzVGV4dDogJys1MCUgQ2FyYm9uIFJlZHVjdGlvbiBzY29yZSAmICsyNSUgRWNvLUNyZWRpdHMnLFxuICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNQVJLRVRfU0hJRlRfVEVNUExBVEVTID0gW1xuICB7XG4gICAgaWQ6ICdzaGlmdF9sZWd1bWVzJyxcbiAgICB0aXRsZTogJ1BsYW50LVJpY2ggRGlldCBCb29tJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NjaG9vbHMgJiBjaXRpZXMgZW1icmFjZSBiZWFuIGFuZCBsZW50aWwgbWVhbHMhIExlZ3VtZSBwcm90ZWluIG91dHB1dCArMjAlLicsXG4gICAgYWZmZWN0ZWRUeXBlOiAnbGVndW1lJyBhcyBMYW5kVHlwZSxcbiAgICBwcm90ZWluTXVsdGlwbGllcjogMS4yLFxuICAgIGNvc3RNdWx0aXBsaWVyOiAxLjAsXG4gICAgZHVyYXRpb25TZWM6IDIyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaGlmdF9hcXVhJyxcbiAgICB0aXRsZTogJ0JsdWUgRm9vZCBXYXZlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1Nob3BwZXJzIGNob29zZSBzdXN0YWluYWJsZSBmcmVzaHdhdGVyIGZpc2ghIEFxdWFjdWx0dXJlIHByb3RlaW4gb3V0cHV0ICsyMiUuJyxcbiAgICBhZmZlY3RlZFR5cGU6ICdhcXVhY3VsdHVyZScgYXMgTGFuZFR5cGUsXG4gICAgcHJvdGVpbk11bHRpcGxpZXI6IDEuMjIsXG4gICAgY29zdE11bHRpcGxpZXI6IDEuMCxcbiAgICBkdXJhdGlvblNlYzogMjIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoaWZ0X3ZlcnRpY2FsJyxcbiAgICB0aXRsZTogJ1VyYmFuIEdyZWVuaG91c2UgU3VyZ2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnU29sYXIgZW5lcmd5IGdldHMgY2hlYXBlciEgVmVydGljYWwgR3JlZW5zIHByb2R1Y2UgKzE4JSBwcm90ZWluIGFuZCBjb3N0IDMwJSBsZXNzLicsXG4gICAgYWZmZWN0ZWRUeXBlOiAndmVydGljYWwnIGFzIExhbmRUeXBlLFxuICAgIHByb3RlaW5NdWx0aXBsaWVyOiAxLjE4LFxuICAgIGNvc3RNdWx0aXBsaWVyOiAwLjcsXG4gICAgZHVyYXRpb25TZWM6IDIyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnd2VsY29tZScsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBGb29kLVN5c3RlbXMgUGxhbm5lciEnLFxuICAgIGJvZHk6ICdFYXJ0aFx1MjAxOXMgcG9wdWxhdGlvbiBpcyBncm93aW5nIGZyb20gNy41QiB0b3dhcmQgMTBCLiBSaWdodCBub3csIGhhbGYgb3VyIG1hcCBpcyBDYXR0bGUgUmFuY2hlc1x1MjAxNHdoaWNoIHRha2UgMjBcdTIwMTM1MHggbW9yZSBsYW5kIHBlciAxMDBnIG9mIHByb3RlaW4gdGhhbiBwbGFudCBjcm9wcy4nLFxuICAgIGhpbnQ6ICdDbGljayBOZXh0IHRvIG1ha2UgeW91ciBmaXJzdCBsYW5kLXVzZSB1cGdyYWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsYWNlX2xlZ3VtZScsXG4gICAgdGl0bGU6ICdCb29zdCBQcm90ZWluIEVmZmljaWVuY3knLFxuICAgIGJvZHk6ICdTZWxlY3QgTGVndW1lcyBpbiB0aGUgYm90dG9tIHRvb2xiYXIsIHRoZW4gdGFwIGFueSBDYXR0bGUgUmFuY2ggb24gdGhlIG1hcCB0byBjb252ZXJ0IGl0IGludG8gYSBoaWdoLWVmZmljaWVuY3kgYmVhbiAmIGxlbnRpbCBmYXJtLicsXG4gICAgaGludDogJ0FjdGlvbjogUGxhY2UgMSBMZWd1bWUgRmFybSBvbiBhIENhdHRsZSBSYW5jaC4nLFxuICAgIHJlcXVpcmVkQWN0aW9uOiAncGxhY2VfbGVndW1lJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXBwbHlfc2Vhd2VlZCcsXG4gICAgdGl0bGU6ICdDdXQgTWV0aGFuZSB3aXRoIFNlYXdlZWQgRmVlZCcsXG4gICAgYm9keTogJ0tlZXBpbmcgc29tZSByYW5jaGVzPyBTZWxlY3QgU2Vhd2VlZCBGZWVkIGFuZCB0YXAgYW5vdGhlciBDYXR0bGUgUmFuY2ghIEFkZGluZyBhIHRpbnkgYW1vdW50IG9mIHJlZCBzZWF3ZWVkIHRvIGNvdyBmZWVkIGN1dHMgbWV0aGFuZSBlbWlzc2lvbnMgYnkgODAlLicsXG4gICAgaGludDogJ0FjdGlvbjogVXBncmFkZSAxIENhdHRsZSBSYW5jaCB3aXRoIFNlYXdlZWQgRmVlZC4nLFxuICAgIHJlcXVpcmVkQWN0aW9uOiAnYXBwbHlfc2Vhd2VlZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jld2lsZF9mb3Jlc3QnLFxuICAgIHRpdGxlOiAnUmV0dXJuIFNwYXJlIExhbmQgdG8gV2lsZCBGb3Jlc3QnLFxuICAgIGJvZHk6ICdCZWNhdXNlIGxlZ3VtZXMgcHJvZHVjZSBtdWNoIG1vcmUgcHJvdGVpbiBwZXIgcGxvdCwgeW91IG5vdyBoYXZlIGV4dHJhIGxhbmQhIFNlbGVjdCBXaWxkIEZvcmVzdCAoaXRcdTIwMTlzIEZSRUUpIGFuZCByZXdpbGQgYSBDYXR0bGUgUmFuY2ggdG8gYWJzb3JiIENPXHUyMDgyLicsXG4gICAgaGludDogJ0FjdGlvbjogUmV3aWxkIDEgcGxvdCBpbnRvIFdpbGQgRm9yZXN0LicsXG4gICAgcmVxdWlyZWRBY3Rpb246ICdyZXdpbGRfZm9yZXN0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVhZHknLFxuICAgIHRpdGxlOiAnWW91XHUyMDE5cmUgUmVhZHkgdG8gTGVhZCEnLFxuICAgIGJvZHk6ICdLZWVwIFByb3RlaW4gQmFsYW5jZSBhdCAxMDAlKyB0byBhdm9pZCBGYW1pbmUsIGNoZWNrIHRoZSBGb290cHJpbnQgQmFycyB0byBjb21wYXJlIGZvb2RzLCBhbmQgaGl0IDI1JSwgNDAlLCBhbmQgNTUlIFdpbGQgRm9yZXN0IGZvciBHbG9iYWwgUmV3aWxkaW5nIEJvbnVzZXMhJyxcbiAgICBoaW50OiAnR3VpZGUgRWFydGggdG8gMTAgQmlsbGlvbiBwZW9wbGUhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEV4cGxhbmF0aW9uPiA9IHtcbiAgc2Vhd2VlZF9mZWVkOiB7XG4gICAgaWQ6ICdzZWF3ZWVkX2ZlZWQnLFxuICAgIGJhZGdlOiAnQ2xpbWF0ZSBJbm5vdmF0aW9uJyxcbiAgICB0aXRsZTogJ01ldGhhbmUtUmVkdWNpbmcgU2Vhd2VlZCBGZWVkJyxcbiAgICBib2R5OiAnWW91IGp1c3QgdXBncmFkZWQgYSBjYXR0bGUgcmFuY2ggd2l0aCByZWQgc2Vhd2VlZCBmZWVkISBNaXhpbmcganVzdCAxXHUyMDEzMiUgb2YgYSBzcGVjaWFsIHJlZCBhbGdhZSBpbnRvIGNhdHRsZSBmZWVkIGJsb2NrcyB0aGUgc3RvbWFjaCBlbnp5bWVzIHRoYXQgbWFrZSBtZXRoYW5lIGdhcy4nLFxuICAgIHNjaWVuY2U6ICdDb3dzIGJ1cnAgbWV0aGFuZSwgYSBncmVlbmhvdXNlIGdhcyBvdmVyIDI1eCBzdHJvbmdlciBhdCB0cmFwcGluZyBoZWF0IHRoYW4gQ09cdTIwODIgb3ZlciAxMDAgeWVhcnMuIFRyaWFscyBzaG93IHJlZCBzZWF3ZWVkIChBc3BhcmFnb3BzaXMpIGNhbiBjdXQgY2F0dGxlIG1ldGhhbmUgYnkgdXAgdG8gODAlIScsXG4gICAgdGVybU5hbWU6ICdNZXRoYW5lIChDSFx1MjA4NCknLFxuICAgIHRlcm1EZWY6ICdBIHBvd2VyZnVsIGhlYXQtdHJhcHBpbmcgZ3JlZW5ob3VzZSBnYXMgcmVsZWFzZWQgd2hlbiBjYXR0bGUgYW5kIHNoZWVwIGRpZ2VzdCBncmFzcy4nLFxuICB9LFxuICByZXdpbGRfYm9udXM6IHtcbiAgICBpZDogJ3Jld2lsZF9ib251cycsXG4gICAgYmFkZ2U6ICdHbG9iYWwgUmV3aWxkaW5nIEJvbnVzIScsXG4gICAgdGl0bGU6ICdOYXR1cmUgSGVscHMgRmFybXMgVGhyaXZlJyxcbiAgICBib2R5OiAnUmV0dXJuaW5nIHNwYXJlIGZhcm1sYW5kIHRvIFdpbGQgRm9yZXN0IHVubG9ja2VkIGEgR2xvYmFsIFJld2lsZGluZyBCb251cyEgV2lsZCBlY29zeXN0ZW1zIHNoZWx0ZXIgYmVlcywgY2xlYW4gcmFpbndhdGVyLCBhbmQgcHVsbCBjYXJib24gZGlveGlkZSBvdXQgb2YgdGhlIGFpci4nLFxuICAgIHNjaWVuY2U6ICdJZiB0aGUgd29ybGQgc2hpZnRzIHRvd2FyZCBwbGFudC1yaWNoIGRpZXRzIGFuZCBoaWdoZXItZWZmaWNpZW5jeSBmYXJtcywgc2NpZW50aXN0cyBlc3RpbWF0ZSBhbiBhcmVhIHRoZSBzaXplIG9mIGFuIGVudGlyZSBjb250aW5lbnQgY291bGQgYmUgcmV0dXJuZWQgdG8gd2lsZCBmb3Jlc3RzIGFuZCBncmFzc2xhbmRzLicsXG4gICAgdGVybU5hbWU6ICdSZXdpbGRpbmcnLFxuICAgIHRlcm1EZWY6ICdSZXN0b3JpbmcgaHVtYW4tdXNlZCBsYW5kIGJhY2sgaW50byBzZWxmLXN1c3RhaW5pbmcgd2lsZCBmb3Jlc3RzLCB3ZXRsYW5kcywgYW5kIHdpbGRsaWZlIGhhYml0YXRzLicsXG4gIH0sXG4gIGZhbWluZV9wZW5hbHR5OiB7XG4gICAgaWQ6ICdmYW1pbmVfcGVuYWx0eScsXG4gICAgYmFkZ2U6ICdGb29kIFNlY3VyaXR5IEFsZXJ0JyxcbiAgICB0aXRsZTogJ0ZhbWluZSBQZW5hbHR5IEFjdGl2ZScsXG4gICAgYm9keTogJ1lvdXIgUHJvdGVpbiBCYWxhbmNlIGRyb3BwZWQgYmVsb3cgMTAwJSEgV2hlbiBmb29kIHByb2R1Y3Rpb24gY2Fubm90IGtlZXAgdXAgd2l0aCBwb3B1bGF0aW9uIGRlbWFuZCwgY29tbXVuaXRpZXMgZmFjZSBzaG9ydGFnZXMgYW5kIHBvcHVsYXRpb24gZ3Jvd3RoIHNsb3dzIGRvd24uJyxcbiAgICBzY2llbmNlOiAnQmFsYW5jaW5nIHN1c3RhaW5hYmlsaXR5IHdpdGggZm9vZCBzZWN1cml0eSBpcyB0aGUgY29yZSBjaGFsbGVuZ2Ugb2YgMjA1MDogd2UgbXVzdCBwcm9kdWNlIGVub3VnaCBudXRyaXRpb3VzIHByb3RlaW4gZm9yIDEwIGJpbGxpb24gcGVvcGxlIHdpdGhvdXQgY2xlYXJpbmcgbW9yZSBmb3Jlc3RzLicsXG4gICAgdGVybU5hbWU6ICdQcm90ZWluIEVmZmljaWVuY3knLFxuICAgIHRlcm1EZWY6ICdIb3cgbXVjaCBlZGlibGUgcHJvdGVpbiBhIGZvb2Qgc3lzdGVtIHByb2R1Y2VzIGZvciBldmVyeSBoZWN0YXJlIG9mIGxhbmQgYW5kIGxpdGVyIG9mIHdhdGVyIGl0IHVzZXMuJyxcbiAgfSxcbiAgbWFya2V0X3NoaWZ0OiB7XG4gICAgaWQ6ICdtYXJrZXRfc2hpZnQnLFxuICAgIGJhZGdlOiAnV29ybGQgRXZlbnQnLFxuICAgIHRpdGxlOiAnTWFya2V0IFNoaWZ0IGluIENvbnN1bWVyIERlbWFuZCcsXG4gICAgYm9keTogJ1Blb3BsZVx1MjAxOXMgZm9vZCBoYWJpdHMgYXJlIGNoYW5naW5nISBEdXJpbmcgYSBNYXJrZXQgU2hpZnQsIGZhbWlsaWVzIGFuZCByZXN0YXVyYW50cyBidXkgbW9yZSBvZiBhbiBlY28tZnJpZW5kbHkgcHJvdGVpbiwgYm9vc3RpbmcgaXRzIHlpZWxkIG9yIGxvd2VyaW5nIGl0cyBzZXR1cCBjb3N0LicsXG4gICAgc2NpZW5jZTogJ0NvbnN1bWVyIGNob2ljZXMgc2VuZCBwb3dlcmZ1bCBzaWduYWxzIHRvIGZhcm1lcnMuIEV2ZW4gc3dhcHBpbmcgYSBmZXcgYmVlZiBtZWFscyBlYWNoIHdlZWsgZm9yIGJlYW5zLCBmaXNoLCBvciBncmVlbnMgZHJhbWF0aWNhbGx5IHNocmlua3MgYSBob3VzZWhvbGRcdTIwMTlzIGZvb2QgZm9vdHByaW50LicsXG4gICAgdGVybU5hbWU6ICdGb29kIEZvb3RwcmludCcsXG4gICAgdGVybURlZjogJ1RoZSB0b3RhbCBsYW5kLCBmcmVzaCB3YXRlciwgYW5kIGdyZWVuaG91c2UgZ2FzZXMgcmVxdWlyZWQgdG8gZ3JvdywgcmFpc2UsIGFuZCBkZWxpdmVyIGEgZm9vZC4nLFxuICB9LFxuICB2ZXJ0aWNhbF9mYXJtaW5nOiB7XG4gICAgaWQ6ICd2ZXJ0aWNhbF9mYXJtaW5nJyxcbiAgICBiYWRnZTogJ0FncmktVGVjaCBVbmxvY2tlZCcsXG4gICAgdGl0bGU6ICdWZXJ0aWNhbCBHcmVlbnMgJiBIeWRyb3BvbmljcycsXG4gICAgYm9keTogJ1lvdSBidWlsdCBhIFZlcnRpY2FsIEdyZWVucyBncmVlbmhvdXNlISBCeSBzdGFja2luZyBwbGFudHMgaW4gaW5kb29yIHRyYXlzIHBvd2VyZWQgYnkgc29sYXIgcGFuZWxzLCB5b3UgZ3JvdyBodWdlIGhhcnZlc3RzIG9uIGEgdGlueSBwYXRjaCBvZiBsYW5kLicsXG4gICAgc2NpZW5jZTogJ1ZlcnRpY2FsIGh5ZHJvcG9uaWMgZmFybXMgcmVjeWNsZSB3YXRlciBpbiBhIGNsb3NlZCBsb29wLCB1c2luZyB1cCB0byA5NSUgbGVzcyB3YXRlciB0aGFuIG91dGRvb3IgZmllbGRzIGFuZCBwcm90ZWN0aW5nIGNyb3BzIGZyb20gZHJvdWdodHMgYW5kIHN0b3Jtcy4nLFxuICAgIHRlcm1OYW1lOiAnSHlkcm9wb25pY3MnLFxuICAgIHRlcm1EZWY6ICdHcm93aW5nIHBsYW50cyBpbiBtaW5lcmFsLXJpY2ggd2F0ZXIgdHJheXMgaW5zdGVhZCBvZiBzb2lsLCBvZnRlbiBzdGFja2VkIHZlcnRpY2FsbHkgaW5kb29ycy4nLFxuICB9LFxuICBhcXVhY3VsdHVyZToge1xuICAgIGlkOiAnYXF1YWN1bHR1cmUnLFxuICAgIGJhZGdlOiAnQmx1ZSBGb29kcycsXG4gICAgdGl0bGU6ICdTdXN0YWluYWJsZSBBcXVhY3VsdHVyZScsXG4gICAgYm9keTogJ1lvdSBhZGRlZCBhbiBBcXVhY3VsdHVyZSBwb25kISBSZXNwb25zaWJseSBtYW5hZ2VkIGZyZXNod2F0ZXIgZmlzaCBwb25kcyBkZWxpdmVyIHN0ZWFkeSwgbnV0cml0aW91cyBwcm90ZWluIHdpdGggZmFyIGxlc3MgbGFuZCBhbmQgbWV0aGFuZSB0aGFuIGJlZWYuJyxcbiAgICBzY2llbmNlOiAnQmVjYXVzZSBmaXNoIGFyZSBjb2xkLWJsb29kZWQgYW5kIGZsb2F0IGluIHdhdGVyLCB0aGV5IGRvblx1MjAxOXQgYnVybiBlbmVyZ3kgc3RheWluZyB3YXJtIG9yIHN0YW5kaW5nIHVwXHUyMDE0Y29udmVydGluZyBmZWVkIGludG8gcHJvdGVpbiBtdWNoIG1vcmUgZWZmaWNpZW50bHkgdGhhbiBsYW5kIGxpdmVzdG9jay4nLFxuICAgIHRlcm1OYW1lOiAnQXF1YWN1bHR1cmUnLFxuICAgIHRlcm1EZWY6ICdGYXJtaW5nIGZpc2gsIHNoZWxsZmlzaCwgb3IgYXF1YXRpYyBwbGFudHMgaW4gY2xlYW4sIGNhcmVmdWxseSBtYW5hZ2VkIHBvbmRzIG9yIGNvYXN0YWwgd2F0ZXJzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfSVRFTVM6IEFycmF5PHsgdGVybTogc3RyaW5nOyBkZWY6IHN0cmluZyB9PiA9IFtcbiAge1xuICAgIHRlcm06ICdQcm90ZWluIEVmZmljaWVuY3knLFxuICAgIGRlZjogJ0hvdyBtdWNoIHByb3RlaW4gYSBmYXJtIHByb2R1Y2VzIHBlciB1bml0IG9mIGxhbmQgYW5kIHdhdGVyLiBMZWd1bWVzIChiZWFucyAmIGxlbnRpbHMpIHByb2R1Y2UgMjBcdTIwMTM1MHggbW9yZSBwcm90ZWluIHBlciBoZWN0YXJlIHRoYW4gYmVlZi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Zvb2QgRm9vdHByaW50JyxcbiAgICBkZWY6ICdUaGUgdG90YWwgbGFuZCwgZnJlc2ggd2F0ZXIsIGFuZCBncmVlbmhvdXNlIGdhcyBlbWlzc2lvbnMgbmVlZGVkIHRvIHByb2R1Y2UgYSBzcGVjaWZpYyBmb29kLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTWV0aGFuZSAoQ0hcdTIwODQpJyxcbiAgICBkZWY6ICdBIHBvdGVudCBncmVlbmhvdXNlIGdhcyBwcm9kdWNlZCBieSBncmF6aW5nIGNhdHRsZS4gQWRkaW5nIHJlZCBzZWF3ZWVkIHRvIGNhdHRsZSBmZWVkIGNhbiBjdXQgaXQgYnkgdXAgdG8gODAlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmV3aWxkaW5nICYgQ2FyYm9uIFNpbmsnLFxuICAgIGRlZjogJ1JldHVybmluZyBzcGFyZSBmYXJtbGFuZCB0byBXaWxkIEZvcmVzdC4gR3Jvd2luZyB0cmVlcyBhY3QgYXMgYSBcImNhcmJvbiBzaW5rXCIgYnkgYWJzb3JiaW5nIENPXHUyMDgyIGZyb20gdGhlIGF0bW9zcGhlcmUuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdBcXVhY3VsdHVyZScsXG4gICAgZGVmOiAnU3VzdGFpbmFibGUgZmFybWluZyBvZiBmaXNoIGFuZCBhcXVhdGljIGZvb2RzIGluIG1hbmFnZWQgcG9uZHNcdTIwMTRtdWNoIGxvd2VyIGVtaXNzaW9ucyB0aGFuIHRyYWRpdGlvbmFsIGNhdHRsZSByYW5jaGVzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVmVydGljYWwgRmFybWluZyAoSHlkcm9wb25pY3MpJyxcbiAgICBkZWY6ICdHcm93aW5nIHN0YWNrZWQgbGF5ZXJzIG9mIG51dHJpZW50LXJpY2ggZ3JlZW5zIGluZG9vcnMgdXNpbmcgc29sYXIgcG93ZXIgYW5kIHVwIHRvIDk1JSBsZXNzIHdhdGVyLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDT05DRVBUUyxcbiAgR1JJRF9DT0xTLFxuICBHUklEX1JPV1MsXG4gIElOSVRJQUxfTUlMRVNUT05FUyxcbiAgTEFORF9DT05GSUdTLFxuICBNQVJLRVRfU0hJRlRfVEVNUExBVEVTLFxuICBUT1RBTF9QTE9UUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRFeHBsYW5hdGlvbixcbiAgTGFuZFR5cGUsXG4gIE1hcmtldFNoaWZ0LFxuICBSZXdpbGRNaWxlc3RvbmUsXG4gIFNpbVNuYXBzaG90LFxuICBUaWxlRGF0YSxcbiAgVG9vbElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwOiBTaW1TbmFwc2hvdCkgPT4gdm9pZDtcbiAgdGlsZVVwZGF0ZWQ6ICh0aWxlOiBUaWxlRGF0YSwgcHJldlR5cGU6IExhbmRUeXBlLCBmZWVkYmFja1RleHQ6IHN0cmluZywgZmVlZGJhY2tDb2xvcjogc3RyaW5nKSA9PiB2b2lkO1xuICBjb25jZXB0VHJpZ2dlcmVkOiAoY29uY2VwdDogQ29uY2VwdEV4cGxhbmF0aW9uKSA9PiB2b2lkO1xuICBtaWxlc3RvbmVVbmxvY2tlZDogKG1pbGVzdG9uZTogUmV3aWxkTWlsZXN0b25lKSA9PiB2b2lkO1xuICBtYXJrZXRTaGlmdFN0YXJ0ZWQ6IChzaGlmdDogTWFya2V0U2hpZnQpID0+IHZvaWQ7XG4gIGZhbWluZUNoYW5nZWQ6IChhY3RpdmU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHZpY3RvcnlSZWFjaGVkOiAoc25hcDogU2ltU25hcHNob3QpID0+IHZvaWQ7XG4gIGFjdGlvbkRlbmllZDogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG4vKiogQ3VyYXRlZCBzdGFydGluZyBsYXlvdXQ6IDEyIGNhdHRsZSwgNSBsZWd1bWUsIDIgYXF1YWN1bHR1cmUsIDEgdmVydGljYWwsIDQgZm9yZXN0ICovXG5jb25zdCBTVEFSVElOR19MQVlPVVQ6IExhbmRUeXBlW10gPSBbXG4gICdmb3Jlc3QnLCAnY2F0dGxlJywgJ2NhdHRsZScsICdsZWd1bWUnLCAnY2F0dGxlJywgJ2ZvcmVzdCcsXG4gICdjYXR0bGUnLCAnbGVndW1lJywgJ2NhdHRsZScsICdhcXVhY3VsdHVyZScsICdjYXR0bGUnLCAnbGVndW1lJyxcbiAgJ2NhdHRsZScsICdjYXR0bGUnLCAndmVydGljYWwnLCAnbGVndW1lJywgJ2NhdHRsZScsICdjYXR0bGUnLFxuICAnZm9yZXN0JywgJ2NhdHRsZScsICdhcXVhY3VsdHVyZScsICdsZWd1bWUnLCAnY2F0dGxlJywgJ2ZvcmVzdCcsXG5dO1xuXG5leHBvcnQgY2xhc3MgRmVlZFJld2lsZFNpbSBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyB0aWxlczogVGlsZURhdGFbXSA9IFtdO1xuICBwdWJsaWMgc2VsZWN0ZWRUb29sOiBUb29sSWQgPSAnbGVndW1lJztcblxuICBwdWJsaWMgZWxhcHNlZFNlYyA9IDA7XG4gIHB1YmxpYyB5ZWFyID0gMjAyNTtcbiAgcHVibGljIHBvcHVsYXRpb25CID0gNy41O1xuICBwdWJsaWMgcmVhZG9ubHkgdGFyZ2V0UG9wdWxhdGlvbkIgPSAxMC4wO1xuICBwdWJsaWMgZWNvQ3JlZGl0cyA9IDEyMDtcblxuICBwdWJsaWMgcHJvdGVpblN1cHBseSA9IDA7XG4gIHB1YmxpYyBwcm90ZWluRGVtYW5kID0gMDtcbiAgcHVibGljIHByb3RlaW5SYXRpbyA9IDE7XG4gIHB1YmxpYyBmYW1pbmVBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIHN1c3RhaW5hYmlsaXR5U2NvcmUgPSAyNDA7XG4gIHB1YmxpYyBjYXJib25SZWR1Y3Rpb25QY3QgPSAwO1xuICBwdWJsaWMgZm9yZXN0UGN0ID0gMDtcbiAgcHVibGljIGZvcmVzdENvdW50ID0gMDtcblxuICBwdWJsaWMgYWN0aXZlU2hpZnQ6IE1hcmtldFNoaWZ0IHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBtaWxlc3RvbmVzOiBSZXdpbGRNaWxlc3RvbmVbXSA9IFtdO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHVibGljIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG4gIHB1YmxpYyB2aWN0b3J5U2hvd24gPSBmYWxzZTtcblxuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIG5leHRTaGlmdFRpbWVyID0gMjY7XG4gIHByaXZhdGUgc2hpZnRJbmRleCA9IDA7XG4gIHByaXZhdGUgZW1pdEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBiYXNlRW1pc3Npb25zID0gMTIgKiBMQU5EX0NPTkZJR1MuY2F0dGxlLmVtaXNzaW9uczsgLy8gcmVmZXJlbmNlIHN0YXJ0aW5nIGVtaXNzaW9uc1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldCgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy55ZWFyID0gMjAyNTtcbiAgICB0aGlzLnBvcHVsYXRpb25CID0gNy41O1xuICAgIHRoaXMuZWNvQ3JlZGl0cyA9IDEyMDtcbiAgICB0aGlzLmZhbWluZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlU2hpZnQgPSBudWxsO1xuICAgIHRoaXMubWlsZXN0b25lcyA9IElOSVRJQUxfTUlMRVNUT05FUy5tYXAoKG0pID0+ICh7IC4uLm0sIHVubG9ja2VkOiBmYWxzZSB9KSk7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSAnbGVndW1lJztcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IGZhbHNlO1xuICAgIHRoaXMudmljdG9yeVNob3duID0gZmFsc2U7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLm5leHRTaGlmdFRpbWVyID0gMjY7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLmVtaXRBY2N1bSA9IDA7XG5cbiAgICB0aGlzLnRpbGVzID0gW107XG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgR1JJRF9ST1dTOyByb3crKykge1xuICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgR1JJRF9DT0xTOyBjb2wrKykge1xuICAgICAgICBjb25zdCBpZCA9IHJvdyAqIEdSSURfQ09MUyArIGNvbDtcbiAgICAgICAgdGhpcy50aWxlcy5wdXNoKHtcbiAgICAgICAgICBpZCxcbiAgICAgICAgICBjb2wsXG4gICAgICAgICAgcm93LFxuICAgICAgICAgIHR5cGU6IFNUQVJUSU5HX0xBWU9VVFtpZF0gPz8gJ2NhdHRsZScsXG4gICAgICAgICAgYWdlOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoZmFsc2UpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcyhmYWxzZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXQoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcyhmYWxzZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWxJZk1hbnVhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbENvbXBsZXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKCFzdGVwLnJlcXVpcmVkQWN0aW9uKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmVjdGl2ZUNvc3QodG9vbDogVG9vbElkKTogbnVtYmVyIHtcbiAgICBpZiAodG9vbCA9PT0gJ2ZvcmVzdCcpIHJldHVybiAwO1xuICAgIGlmICh0b29sID09PSAnc2Vhd2VlZF91cGdyYWRlJykge1xuICAgICAgcmV0dXJuIExBTkRfQ09ORklHUy5jYXR0bGVfc2Vhd2VlZC5jb3N0O1xuICAgIH1cbiAgICBjb25zdCBiYXNlID0gTEFORF9DT05GSUdTW3Rvb2xdLmNvc3Q7XG4gICAgaWYgKHRoaXMuYWN0aXZlU2hpZnQgJiYgdGhpcy5hY3RpdmVTaGlmdC5hZmZlY3RlZFR5cGUgPT09IHRvb2wpIHtcbiAgICAgIHJldHVybiBNYXRoLnJvdW5kKGJhc2UgKiB0aGlzLmFjdGl2ZVNoaWZ0LmNvc3RNdWx0aXBsaWVyKTtcbiAgICB9XG4gICAgcmV0dXJuIGJhc2U7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlUb29sQXQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXNbcm93ICogR1JJRF9DT0xTICsgY29sXTtcbiAgICBpZiAoIXRpbGUpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRvb2wgPSB0aGlzLnNlbGVjdGVkVG9vbDtcbiAgICBjb25zdCBwcmV2VHlwZSA9IHRpbGUudHlwZTtcblxuICAgIGlmICh0b29sID09PSAnc2Vhd2VlZF91cGdyYWRlJykge1xuICAgICAgaWYgKHRpbGUudHlwZSAhPT0gJ2NhdHRsZScpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdhY3Rpb25EZW5pZWQnLCAnU2Vhd2VlZCBGZWVkIGNhbiBvbmx5IGJlIGFwcGxpZWQgdG8gYSBDYXR0bGUgUmFuY2ghJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldEVmZmVjdGl2ZUNvc3QoJ3NlYXdlZWRfdXBncmFkZScpO1xuICAgICAgaWYgKHRoaXMuZWNvQ3JlZGl0cyA8IGNvc3QpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdhY3Rpb25EZW5pZWQnLCBgTmVlZCAke2Nvc3R9IEVjby1DcmVkaXRzIGZvciBTZWF3ZWVkIEZlZWQhYCk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZWNvQ3JlZGl0cyAtPSBjb3N0O1xuICAgICAgdGlsZS50eXBlID0gJ2NhdHRsZV9zZWF3ZWVkJztcbiAgICAgIHRpbGUuYWdlID0gMDtcbiAgICAgIHRoaXMuZW1pdCgndGlsZVVwZGF0ZWQnLCB0aWxlLCBwcmV2VHlwZSwgJy04MCUgTWV0aGFuZSEnLCAnIzJiOWM3NicpO1xuICAgICAgdGhpcy5jaGVja1R1dG9yaWFsUHJvZ3Jlc3MoJ2FwcGx5X3NlYXdlZWQnKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdzZWF3ZWVkX2ZlZWQnKTtcbiAgICAgIHRoaXMucmVjb21wdXRlTWV0cmljcyh0cnVlKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldFR5cGU6IExhbmRUeXBlID0gdG9vbDtcbiAgICBpZiAodGlsZS50eXBlID09PSB0YXJnZXRUeXBlKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgY29zdCA9IHRoaXMuZ2V0RWZmZWN0aXZlQ29zdCh0b29sKTtcbiAgICBpZiAodGhpcy5lY29DcmVkaXRzIDwgY29zdCkge1xuICAgICAgdGhpcy5lbWl0KCdhY3Rpb25EZW5pZWQnLCBgTmVlZCAke2Nvc3R9IEVjby1DcmVkaXRzIHRvIGJ1aWxkICR7TEFORF9DT05GSUdTW3RhcmdldFR5cGVdLmxhYmVsfSFgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmVjb0NyZWRpdHMgLT0gY29zdDtcbiAgICB0aWxlLnR5cGUgPSB0YXJnZXRUeXBlO1xuICAgIHRpbGUuYWdlID0gMDtcblxuICAgIGlmICh0YXJnZXRUeXBlID09PSAnZm9yZXN0Jykge1xuICAgICAgdGhpcy5lbWl0KCd0aWxlVXBkYXRlZCcsIHRpbGUsIHByZXZUeXBlLCAnUmV3aWxkZWQhIC1DT1x1MjA4MicsICcjMjQ3MzQzJyk7XG4gICAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcygncmV3aWxkX2ZvcmVzdCcpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0VHlwZSA9PT0gJ2xlZ3VtZScpIHtcbiAgICAgIHRoaXMuZW1pdCgndGlsZVVwZGF0ZWQnLCB0aWxlLCBwcmV2VHlwZSwgJys2LjggUHJvdGVpbiEnLCAnIzVjOGYzMicpO1xuICAgICAgdGhpcy5jaGVja1R1dG9yaWFsUHJvZ3Jlc3MoJ3BsYWNlX2xlZ3VtZScpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0VHlwZSA9PT0gJ3ZlcnRpY2FsJykge1xuICAgICAgdGhpcy5lbWl0KCd0aWxlVXBkYXRlZCcsIHRpbGUsIHByZXZUeXBlLCAnKzkuNCBQcm90ZWluIScsICcjMmU4YTZiJyk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgndmVydGljYWxfZmFybWluZycpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0VHlwZSA9PT0gJ2FxdWFjdWx0dXJlJykge1xuICAgICAgdGhpcy5lbWl0KCd0aWxlVXBkYXRlZCcsIHRpbGUsIHByZXZUeXBlLCAnKzUuOCBQcm90ZWluIScsICcjMjY3ZDk0Jyk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYXF1YWN1bHR1cmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCd0aWxlVXBkYXRlZCcsIHRpbGUsIHByZXZUeXBlLCAnQ2F0dGxlIFJhbmNoJywgJyNiNTZkMzcnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3ModHJ1ZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWNvbmRzLCAwKSwgMC4yNSk7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIHRpbGUuYWdlICs9IGR0O1xuICAgIH1cblxuICAgIC8vIFllYXIgcHJvZ3Jlc3NlcyBnZW50bHkgKH4xIHllYXIgZXZlcnkgNSBzZWNvbmRzID0+IDIwMjUgdG8gMjA1MCBpbiB+MTI1cylcbiAgICB0aGlzLnllYXIgPSAyMDI1ICsgTWF0aC5mbG9vcih0aGlzLmVsYXBzZWRTZWMgLyA1KTtcblxuICAgIC8vIE1hcmtldCBzaGlmdCBsaWZlY3ljbGVcbiAgICBpZiAodGhpcy5hY3RpdmVTaGlmdCkge1xuICAgICAgdGhpcy5hY3RpdmVTaGlmdC5yZW1haW5pbmdTZWMgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hY3RpdmVTaGlmdC5yZW1haW5pbmdTZWMgPD0gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVNoaWZ0ID0gbnVsbDtcbiAgICAgICAgdGhpcy5uZXh0U2hpZnRUaW1lciA9IDI0O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbENvbXBsZXRlZCB8fCB0aGlzLmVsYXBzZWRTZWMgPiAyOCkge1xuICAgICAgdGhpcy5uZXh0U2hpZnRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm5leHRTaGlmdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGF3bk1hcmtldFNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVjb21wdXRlIHN1cHBseS9kZW1hbmQgYmVmb3JlIGdyb3d0aFxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcyh0cnVlKTtcblxuICAgIC8vIFBvcHVsYXRpb24gZ3Jvd3RoIHRvd2FyZCAxMC4wQiAoc2xvd2VkIGhlYXZpbHkgYnkgRmFtaW5lIFBlbmFsdHkpXG4gICAgY29uc3QgYmFzZUdyb3d0aFJhdGUgPSAwLjAyMjsgLy8gfjExMyBzZWNvbmRzIGZyb20gNy41QiB0byAxMC4wQiBhdCBoZWFsdGh5IGJhbGFuY2VcbiAgICBjb25zdCBzdXJwbHVzQm9vc3QgPSB0aGlzLnByb3RlaW5SYXRpbyA+PSAxLjEgPyAxLjE1IDogMS4wO1xuICAgIGNvbnN0IGZhbWluZUZhY3RvciA9IHRoaXMuZmFtaW5lQWN0aXZlID8gMC4xNSA6IDEuMDtcbiAgICB0aGlzLnBvcHVsYXRpb25CID0gTWF0aC5taW4oMTEuMCwgdGhpcy5wb3B1bGF0aW9uQiArIGJhc2VHcm93dGhSYXRlICogc3VycGx1c0Jvb3N0ICogZmFtaW5lRmFjdG9yICogZHQpO1xuXG4gICAgLy8gRWNvLUNyZWRpdCBpbmNvbWUgKHJld2FyZHMgc3VzdGFpbmFibGUgZm9vZCBzZWN1cml0eSAmIHBsYW5ldGFyeSBjYXJib24gc2luaylcbiAgICBjb25zdCBjYXJib25Cb251cyA9IHRoaXMubWlsZXN0b25lc1syXT8udW5sb2NrZWQgPyAxLjI1IDogMS4wO1xuICAgIGNvbnN0IGJhc2VJbmNvbWUgPSB0aGlzLmZhbWluZUFjdGl2ZSA/IDEuMiA6IDMuNDtcbiAgICBjb25zdCBmb3Jlc3REaXZpZGVuZCA9IHRoaXMuZm9yZXN0Q291bnQgKiAwLjE0O1xuICAgIHRoaXMuZWNvQ3JlZGl0cyA9IE1hdGgubWluKDk5OSwgdGhpcy5lY29DcmVkaXRzICsgKGJhc2VJbmNvbWUgKyBmb3Jlc3REaXZpZGVuZCkgKiBjYXJib25Cb251cyAqIGR0KTtcblxuICAgIC8vIFZpY3RvcnkgY2hlY2sgYXQgMTAuMEJcbiAgICBpZiAoIXRoaXMudmljdG9yeVNob3duICYmIHRoaXMucG9wdWxhdGlvbkIgPj0gdGhpcy50YXJnZXRQb3B1bGF0aW9uQikge1xuICAgICAgdGhpcy52aWN0b3J5U2hvd24gPSB0cnVlO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5UmVhY2hlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuXG4gICAgLy8gVGhyb3R0bGUgSFVEIHJlZnJlc2hlcyB0byB+OCBIeiBkdXJpbmcgc3RlYWR5IHNpbXVsYXRpb25cbiAgICB0aGlzLmVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5lbWl0QWNjdW0gPj0gMC4xMjUpIHtcbiAgICAgIHRoaXMuZW1pdEFjY3VtID0gMDtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0Q291bnRzKCk6IFJlY29yZDxMYW5kVHlwZSwgbnVtYmVyPiB7XG4gICAgY29uc3QgY291bnRzOiBSZWNvcmQ8TGFuZFR5cGUsIG51bWJlcj4gPSB7XG4gICAgICBjYXR0bGU6IDAsXG4gICAgICBjYXR0bGVfc2Vhd2VlZDogMCxcbiAgICAgIGxlZ3VtZTogMCxcbiAgICAgIGFxdWFjdWx0dXJlOiAwLFxuICAgICAgdmVydGljYWw6IDAsXG4gICAgICBmb3Jlc3Q6IDAsXG4gICAgfTtcbiAgICBmb3IgKGNvbnN0IHRpbGUgb2YgdGhpcy50aWxlcykge1xuICAgICAgY291bnRzW3RpbGUudHlwZV0gKz0gMTtcbiAgICB9XG4gICAgcmV0dXJuIGNvdW50cztcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgZWxhcHNlZFNlYzogdGhpcy5lbGFwc2VkU2VjLFxuICAgICAgeWVhcjogdGhpcy55ZWFyLFxuICAgICAgcG9wdWxhdGlvbkI6IHRoaXMucG9wdWxhdGlvbkIsXG4gICAgICB0YXJnZXRQb3B1bGF0aW9uQjogdGhpcy50YXJnZXRQb3B1bGF0aW9uQixcbiAgICAgIHByb3RlaW5TdXBwbHk6IHRoaXMucHJvdGVpblN1cHBseSxcbiAgICAgIHByb3RlaW5EZW1hbmQ6IHRoaXMucHJvdGVpbkRlbWFuZCxcbiAgICAgIHByb3RlaW5SYXRpbzogdGhpcy5wcm90ZWluUmF0aW8sXG4gICAgICBmYW1pbmVBY3RpdmU6IHRoaXMuZmFtaW5lQWN0aXZlLFxuICAgICAgZWNvQ3JlZGl0czogTWF0aC5mbG9vcih0aGlzLmVjb0NyZWRpdHMpLFxuICAgICAgc3VzdGFpbmFiaWxpdHlTY29yZTogTWF0aC5yb3VuZCh0aGlzLnN1c3RhaW5hYmlsaXR5U2NvcmUpLFxuICAgICAgY2FyYm9uUmVkdWN0aW9uUGN0OiBNYXRoLnJvdW5kKHRoaXMuY2FyYm9uUmVkdWN0aW9uUGN0KSxcbiAgICAgIGZvcmVzdFBjdDogTWF0aC5yb3VuZCh0aGlzLmZvcmVzdFBjdCksXG4gICAgICBmb3Jlc3RDb3VudDogdGhpcy5mb3Jlc3RDb3VudCxcbiAgICAgIHRvdGFsUGxvdHM6IFRPVEFMX1BMT1RTLFxuICAgICAgY291bnRzOiB0aGlzLmdldENvdW50cygpLFxuICAgICAgYWN0aXZlU2hpZnQ6IHRoaXMuYWN0aXZlU2hpZnQgPyB7IC4uLnRoaXMuYWN0aXZlU2hpZnQgfSA6IG51bGwsXG4gICAgICBtaWxlc3RvbmVzOiB0aGlzLm1pbGVzdG9uZXMubWFwKChtKSA9PiAoeyAuLi5tIH0pKSxcbiAgICAgIHNlbGVjdGVkVG9vbDogdGhpcy5zZWxlY3RlZFRvb2wsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IHRoaXMudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICB2aWN0b3J5U2hvd246IHRoaXMudmljdG9yeVNob3duLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29uY2VwdChpZDogc3RyaW5nKTogQ29uY2VwdEV4cGxhbmF0aW9uIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gQ09OQ0VQVFNbaWRdO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1R1dG9yaWFsUHJvZ3Jlc3MoYWN0aW9uOiAncGxhY2VfbGVndW1lJyB8ICdhcHBseV9zZWF3ZWVkJyB8ICdyZXdpbGRfZm9yZXN0Jyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsQ29tcGxldGVkKSByZXR1cm47XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICBpZiAoc3RlcCAmJiBzdGVwLnJlcXVpcmVkQWN0aW9uID09PSBhY3Rpb24pIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRPbmNlKGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgY29uY2VwdCA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdFRyaWdnZXJlZCcsIGNvbmNlcHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1hcmtldFNoaWZ0KCk6IHZvaWQge1xuICAgIGNvbnN0IHRlbXBsYXRlID0gTUFSS0VUX1NISUZUX1RFTVBMQVRFU1t0aGlzLnNoaWZ0SW5kZXggJSBNQVJLRVRfU0hJRlRfVEVNUExBVEVTLmxlbmd0aF07XG4gICAgdGhpcy5zaGlmdEluZGV4ICs9IDE7XG4gICAgdGhpcy5hY3RpdmVTaGlmdCA9IHtcbiAgICAgIC4uLnRlbXBsYXRlLFxuICAgICAgcmVtYWluaW5nU2VjOiB0ZW1wbGF0ZS5kdXJhdGlvblNlYyxcbiAgICB9O1xuICAgIHRoaXMuZW1pdCgnbWFya2V0U2hpZnRTdGFydGVkJywgeyAuLi50aGlzLmFjdGl2ZVNoaWZ0IH0pO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdtYXJrZXRfc2hpZnQnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWV0cmljcyhhbGxvd1RyaWdnZXJzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRDb3VudHMoKTtcbiAgICB0aGlzLmZvcmVzdENvdW50ID0gY291bnRzLmZvcmVzdDtcbiAgICB0aGlzLmZvcmVzdFBjdCA9ICh0aGlzLmZvcmVzdENvdW50IC8gVE9UQUxfUExPVFMpICogMTAwO1xuXG4gICAgLy8gQ2hlY2sgR2xvYmFsIFJld2lsZGluZyBNaWxlc3RvbmVzXG4gICAgbGV0IG5ld2x5VW5sb2NrZWQ6IFJld2lsZE1pbGVzdG9uZSB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1pbGVzdG9uZXMpIHtcbiAgICAgIGlmICghbS51bmxvY2tlZCAmJiB0aGlzLmZvcmVzdFBjdCA+PSBtLnRocmVzaG9sZFBjdCkge1xuICAgICAgICBtLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgbmV3bHlVbmxvY2tlZCA9IG07XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhbGxvd1RyaWdnZXJzICYmIG5ld2x5VW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuZW1pdCgnbWlsZXN0b25lVW5sb2NrZWQnLCB7IC4uLm5ld2x5VW5sb2NrZWQgfSk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgncmV3aWxkX2JvbnVzJyk7XG4gICAgfVxuXG4gICAgY29uc3QgcG9sbGluYXRvck11bHQgPSB0aGlzLm1pbGVzdG9uZXNbMF0/LnVubG9ja2VkID8gMS4xIDogMS4wO1xuICAgIGNvbnN0IHdhdGVyc2hlZE11bHQgPSB0aGlzLm1pbGVzdG9uZXNbMV0/LnVubG9ja2VkID8gMS4xNSA6IDEuMDtcbiAgICBjb25zdCBjYXJib25TaW5rTXVsdCA9IHRoaXMubWlsZXN0b25lc1syXT8udW5sb2NrZWQgPyAxLjUgOiAxLjA7XG5cbiAgICBsZXQgc3VwcGx5ID0gMDtcbiAgICBsZXQgdG90YWxFbWlzc2lvbnMgPSAwO1xuICAgIGxldCB0b3RhbFdhdGVyID0gMDtcblxuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzKSB7XG4gICAgICBjb25zdCBjZmcgPSBMQU5EX0NPTkZJR1NbdGlsZS50eXBlXTtcbiAgICAgIGxldCBwID0gY2ZnLnByb3RlaW47XG5cbiAgICAgIGlmICgodGlsZS50eXBlID09PSAnbGVndW1lJyB8fCB0aWxlLnR5cGUgPT09ICd2ZXJ0aWNhbCcpICYmIHBvbGxpbmF0b3JNdWx0ID4gMSkge1xuICAgICAgICBwICo9IHBvbGxpbmF0b3JNdWx0O1xuICAgICAgfVxuICAgICAgaWYgKHRpbGUudHlwZSA9PT0gJ2FxdWFjdWx0dXJlJyAmJiB3YXRlcnNoZWRNdWx0ID4gMSkge1xuICAgICAgICBwICo9IHdhdGVyc2hlZE11bHQ7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5hY3RpdmVTaGlmdCAmJiB0aGlzLmFjdGl2ZVNoaWZ0LmFmZmVjdGVkVHlwZSA9PT0gdGlsZS50eXBlKSB7XG4gICAgICAgIHAgKj0gdGhpcy5hY3RpdmVTaGlmdC5wcm90ZWluTXVsdGlwbGllcjtcbiAgICAgIH1cblxuICAgICAgc3VwcGx5ICs9IHA7XG4gICAgICB0b3RhbEVtaXNzaW9ucyArPSB0aWxlLnR5cGUgPT09ICdmb3Jlc3QnID8gY2ZnLmVtaXNzaW9ucyAqIGNhcmJvblNpbmtNdWx0IDogY2ZnLmVtaXNzaW9ucztcbiAgICAgIHRvdGFsV2F0ZXIgKz0gY2ZnLndhdGVyRm9vdHByaW50O1xuICAgIH1cblxuICAgIHRoaXMucHJvdGVpblN1cHBseSA9IHN1cHBseTtcbiAgICB0aGlzLnByb3RlaW5EZW1hbmQgPSB0aGlzLnBvcHVsYXRpb25CICogMTIuMTtcbiAgICB0aGlzLnByb3RlaW5SYXRpbyA9IHRoaXMucHJvdGVpbkRlbWFuZCA+IDAgPyBzdXBwbHkgLyB0aGlzLnByb3RlaW5EZW1hbmQgOiAxO1xuXG4gICAgY29uc3Qgd2FzRmFtaW5lID0gdGhpcy5mYW1pbmVBY3RpdmU7XG4gICAgdGhpcy5mYW1pbmVBY3RpdmUgPSB0aGlzLnByb3RlaW5SYXRpbyA8IDAuOTg7XG4gICAgaWYgKGFsbG93VHJpZ2dlcnMgJiYgdGhpcy5mYW1pbmVBY3RpdmUgIT09IHdhc0ZhbWluZSkge1xuICAgICAgdGhpcy5lbWl0KCdmYW1pbmVDaGFuZ2VkJywgdGhpcy5mYW1pbmVBY3RpdmUpO1xuICAgICAgaWYgKHRoaXMuZmFtaW5lQWN0aXZlKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdmYW1pbmVfcGVuYWx0eScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENhcmJvbiBSZWR1Y3Rpb24gJSBjb21wYXJlZCB0byBzdGFydGluZyBtYXAgZW1pc3Npb25zICh+MTIyMClcbiAgICBjb25zdCByYXdSZWR1Y3Rpb24gPSAoKHRoaXMuYmFzZUVtaXNzaW9ucyAtIHRvdGFsRW1pc3Npb25zKSAvIHRoaXMuYmFzZUVtaXNzaW9ucykgKiAxMDA7XG4gICAgdGhpcy5jYXJib25SZWR1Y3Rpb25QY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHJhd1JlZHVjdGlvbikpO1xuXG4gICAgLy8gU3VzdGFpbmFiaWxpdHkgU2NvcmUgKDAgdG8gMTAwMClcbiAgICBjb25zdCBmb3Jlc3RTY29yZSA9IE1hdGgubWluKDM2MCwgdGhpcy5mb3Jlc3RQY3QgKiA1LjgpO1xuICAgIGNvbnN0IGNhcmJvblNjb3JlID0gTWF0aC5taW4oMzgwLCB0aGlzLmNhcmJvblJlZHVjdGlvblBjdCAqIDMuOCk7XG4gICAgY29uc3Qgd2F0ZXJBdmcgPSB0b3RhbFdhdGVyIC8gVE9UQUxfUExPVFM7XG4gICAgY29uc3Qgd2F0ZXJTY29yZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDE0MCwgKDY1IC0gd2F0ZXJBdmcpICogMi40KSk7XG4gICAgY29uc3QgZm9vZFNjb3JlID0gdGhpcy5mYW1pbmVBY3RpdmUgPyAyMCA6IDEyMDtcbiAgICBjb25zdCBtaWxlc3RvbmVCb251cyA9IHRoaXMubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLmxlbmd0aCAqIDQwO1xuXG4gICAgdGhpcy5zdXN0YWluYWJpbGl0eVNjb3JlID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oMTAwMCwgZm9yZXN0U2NvcmUgKyBjYXJib25TY29yZSArIHdhdGVyU2NvcmUgKyBmb29kU2NvcmUgKyBtaWxlc3RvbmVCb251cyksXG4gICAgKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdSSURfQ09MUywgR1JJRF9ST1dTLCBMQU5EX0NPTkZJR1MgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgRmVlZFJld2lsZFNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBMYW5kVHlwZSwgVGlsZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuaW50ZXJmYWNlIFRpbGVWaXN1YWwge1xuICB0aWxlOiBUaWxlRGF0YTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgV29ybGRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogRmVlZFJld2lsZFNpbTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYm9hcmRGcmFtZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3ZlclJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGlsZVZpc3VhbHM6IFRpbGVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGNsb3VkczogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2VbXSA9IFtdO1xuXG4gIHByaXZhdGUgaG92ZXJlZFRpbGVJZCA9IC0xO1xuICBwcml2YXRlIHRpbGVEaXNwbGF5U2l6ZSA9IDExMjtcbiAgcHJpdmF0ZSB0aWxlR2FwID0gMTA7XG4gIHByaXZhdGUgYm9hcmRPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBib2FyZE9yaWdpblkgPSAwO1xuICBwcml2YXRlIGZvb3RwcmludERvY2tPcGVuID0gdHJ1ZTtcblxuICBwcml2YXRlIGJvdW5kT25SZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPblRpbGVVcGRhdGVkPzogKFxuICAgIHRpbGU6IFRpbGVEYXRhLFxuICAgIHByZXZUeXBlOiBMYW5kVHlwZSxcbiAgICBmZWVkYmFja1RleHQ6IHN0cmluZyxcbiAgICBmZWVkYmFja0NvbG9yOiBzdHJpbmcsXG4gICkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihzaW06IEZlZWRSZXdpbGRTaW0sIGF1ZGlvOiBHYW1lQXVkaW8sIG9uUmVhZHk/OiAoKSA9PiB2b2lkKSB7XG4gICAgc3VwZXIoJ1dvcmxkU2NlbmUnKTtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBvblJlYWR5O1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy50aWxlVmlzdWFscyA9IFtdO1xuICAgIHRoaXMuY2xvdWRzID0gW107XG4gICAgdGhpcy5ob3ZlcmVkVGlsZUlkID0gLTE7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX21lYWRvdycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ybGRfbWVhZG93LnBuZycpO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIE9iamVjdC52YWx1ZXMoTEFORF9DT05GSUdTKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKGNmZy5zcHJpdGVLZXksIGNmZy5zcHJpdGVQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIFNlYW1sZXNzIG1lYWRvdyBiYWNrZHJvcCB3aXRoIGhhcmR3YXJlIHJlcGVhdFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAnYmdfbWVhZG93Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHNvZnQgd2FybSBib2FyZCBtYXQgYmVoaW5kIHRoZSA2eDQgbW9zYWljXG4gICAgdGhpcy5ib2FyZEZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIEJ1aWxkIGludGVyYWN0aXZlIG1vc2FpYyB0aWxlc1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnNpbS50aWxlcykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIExBTkRfQ09ORklHU1t0aWxlLnR5cGVdLnNwcml0ZUtleSk7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb250YWluZXIuYWRkKFtzaGFkb3csIHNwcml0ZSwgYmFkZ2VdKTtcblxuICAgICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFRpbGVJZCA9IHRpbGUuaWQ7XG4gICAgICAgIHRoaXMuZHJhd0hvdmVyUmluZygpO1xuICAgICAgfSk7XG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmhvdmVyZWRUaWxlSWQgPT09IHRpbGUuaWQpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRUaWxlSWQgPSAtMTtcbiAgICAgICAgICB0aGlzLmhvdmVyUmluZy5jbGVhcigpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zaW0uYXBwbHlUb29sQXQodGlsZS5jb2wsIHRpbGUucm93KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnRpbGVWaXN1YWxzLnB1c2goe1xuICAgICAgICB0aWxlLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNoYWRvdyxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBiYWRnZSxcbiAgICAgICAgYmFzZVNjYWxlOiAxLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgaGlnaGxpZ2h0IHJpbmdcbiAgICB0aGlzLmhvdmVyUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gU29mdCBkcmlmdGluZyBzdW5saXQgY2xvdWQgc2hhZG93cyBmb3IgY296eSBhdG1vc3BoZXJlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGNsb3VkID0gdGhpcy5hZGRcbiAgICAgICAgLmVsbGlwc2UoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBNYXRoLm1heCh3aWR0aCwgODAwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgTWF0aC5tYXgoaGVpZ2h0IC0gNjAsIDQwMCkpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTYwLCAyODApLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNjAsIDExMCksXG4gICAgICAgICAgMHhmZmZmZmYsXG4gICAgICAgICAgMC4xMSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgdGhpcy5jbG91ZHMucHVzaChjbG91ZCk7XG4gICAgfVxuXG4gICAgLy8gTGlzdGVuIHRvIHNpbXVsYXRpb24gdGlsZSBjaGFuZ2VzXG4gICAgdGhpcy5ib3VuZE9uVGlsZVVwZGF0ZWQgPSAodGlsZSwgX3ByZXZUeXBlLCBmZWVkYmFja1RleHQsIGZlZWRiYWNrQ29sb3IpID0+IHtcbiAgICAgIHRoaXMucmVmcmVzaFRpbGVWaXN1YWwodGlsZS5pZCwgdHJ1ZSwgZmVlZGJhY2tUZXh0LCBmZWVkYmFja0NvbG9yKTtcbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCd0aWxlVXBkYXRlZCcsIHRoaXMuYm91bmRPblRpbGVVcGRhdGVkKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5ib3VuZE9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uUmVzaXplKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYm91bmRPblRpbGVVcGRhdGVkKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZigndGlsZVVwZGF0ZWQnLCB0aGlzLmJvdW5kT25UaWxlVXBkYXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaz8uKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9vdHByaW50RG9ja09wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZm9vdHByaW50RG9ja09wZW4gPSBvcGVuO1xuICAgIGlmICh0aGlzLnN5cz8uaXNBY3RpdmUoKSkge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNBbGxUaWxlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGlsZVZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLnNpbS50aWxlc1t0di50aWxlLmlkXTtcbiAgICAgIGlmICghdGlsZSkgY29udGludWU7XG4gICAgICB0di50aWxlID0gdGlsZTtcbiAgICAgIGNvbnN0IGtleSA9IExBTkRfQ09ORklHU1t0aWxlLnR5cGVdLnNwcml0ZUtleTtcbiAgICAgIGlmICh0di5zcHJpdGUudGV4dHVyZS5rZXkgIT09IGtleSkge1xuICAgICAgICB0di5zcHJpdGUuc2V0VGV4dHVyZShrZXkpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3VGlsZUJhZGdlKHR2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcblxuICAgIC8vIFN0ZXAgc2ltdWxhdGlvblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gR2VudGxlIGNsb3VkIGRyaWZ0XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNsb3Vkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2xvdWRzW2ldO1xuICAgICAgYy54ICs9ICgxMCArIGkgKiA0KSAqIGR0O1xuICAgICAgaWYgKGMueCAtIGMud2lkdGggLyAyID4gdyArIDQwKSB7XG4gICAgICAgIGMueCA9IC1jLndpZHRoIC8gMiAtIDQwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBvcmdhbmljIGJyZWF0aGluZyBvbiBXaWxkIEZvcmVzdCB0aWxlc1xuICAgIGNvbnN0IHB1bHNlID0gTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDAyMikgKiAwLjAxMjtcbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGlsZVZpc3VhbHMpIHtcbiAgICAgIGlmICh0di50aWxlLnR5cGUgPT09ICdmb3Jlc3QnICYmICF0aGlzLnR3ZWVucy5pc1R3ZWVuaW5nKHR2LnNwcml0ZSkpIHtcbiAgICAgICAgdHYuc3ByaXRlLnNldFNjYWxlKHR2LmJhc2VTY2FsZSAqICgxICsgcHVsc2UpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnVGlsZSkgcmV0dXJuO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA4NjAgfHwgaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IHRvcE1hcmdpbiA9IGNvbXBhY3QgPyA2MiA6IDk2O1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IGNvbXBhY3QgPyA3NCA6IDExNDtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPVxuICAgICAgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIWNvbXBhY3QgJiYgdGhpcy5mb290cHJpbnREb2NrT3BlbiAmJiB3aWR0aCA+PSAxMDQwID8gMjk2IDogMTY7XG4gICAgY29uc3QgbGVmdFJlc2VydmUgPSAxNjtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSBsZWZ0UmVzZXJ2ZSAtIHJpZ2h0UmVzZXJ2ZSk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuXG4gICAgdGhpcy50aWxlR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBtYXhUaWxlVyA9IChhdmFpbFcgLSB0aGlzLnRpbGVHYXAgKiAoR1JJRF9DT0xTIC0gMSkgLSAyNCkgLyBHUklEX0NPTFM7XG4gICAgY29uc3QgbWF4VGlsZUggPSAoYXZhaWxIIC0gdGhpcy50aWxlR2FwICogKEdSSURfUk9XUyAtIDEpIC0gMjQpIC8gR1JJRF9ST1dTO1xuICAgIHRoaXMudGlsZURpc3BsYXlTaXplID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKDEzNiwgTWF0aC5mbG9vcihNYXRoLm1pbihtYXhUaWxlVywgbWF4VGlsZUgpKSkpO1xuXG4gICAgY29uc3QgYm9hcmRXID0gR1JJRF9DT0xTICogdGhpcy50aWxlRGlzcGxheVNpemUgKyAoR1JJRF9DT0xTIC0gMSkgKiB0aGlzLnRpbGVHYXA7XG4gICAgY29uc3QgYm9hcmRIID0gR1JJRF9ST1dTICogdGhpcy50aWxlRGlzcGxheVNpemUgKyAoR1JJRF9ST1dTIC0gMSkgKiB0aGlzLnRpbGVHYXA7XG5cbiAgICB0aGlzLmJvYXJkT3JpZ2luWCA9IE1hdGgucm91bmQobGVmdFJlc2VydmUgKyAoYXZhaWxXIC0gYm9hcmRXKSAvIDIpO1xuICAgIHRoaXMuYm9hcmRPcmlnaW5ZID0gTWF0aC5yb3VuZCh0b3BNYXJnaW4gKyAoYXZhaWxIIC0gYm9hcmRIKSAvIDIpO1xuXG4gICAgLy8gRHJhdyB3YXJtIGZyYW1lZCBtb3NhaWMgYm9hcmQgYmFja2Ryb3BcbiAgICB0aGlzLmJvYXJkRnJhbWUuY2xlYXIoKTtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gOCA6IDE0O1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsU3R5bGUoMHgyODNhMjQsIDAuMjQpO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmJvYXJkT3JpZ2luWCAtIHBhZCArIDQsXG4gICAgICB0aGlzLmJvYXJkT3JpZ2luWSAtIHBhZCArIDYsXG4gICAgICBib2FyZFcgKyBwYWQgKiAyLFxuICAgICAgYm9hcmRIICsgcGFkICogMixcbiAgICAgIDIwLFxuICAgICk7XG4gICAgdGhpcy5ib2FyZEZyYW1lLmZpbGxTdHlsZSgweGY2ZWRkOCwgMC44Nik7XG4gICAgdGhpcy5ib2FyZEZyYW1lLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuYm9hcmRPcmlnaW5YIC0gcGFkLFxuICAgICAgdGhpcy5ib2FyZE9yaWdpblkgLSBwYWQsXG4gICAgICBib2FyZFcgKyBwYWQgKiAyLFxuICAgICAgYm9hcmRIICsgcGFkICogMixcbiAgICAgIDE4LFxuICAgICk7XG4gICAgdGhpcy5ib2FyZEZyYW1lLmxpbmVTdHlsZSgzLCAweGQ0YzI5YywgMSk7XG4gICAgdGhpcy5ib2FyZEZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ib2FyZE9yaWdpblggLSBwYWQsXG4gICAgICB0aGlzLmJvYXJkT3JpZ2luWSAtIHBhZCxcbiAgICAgIGJvYXJkVyArIHBhZCAqIDIsXG4gICAgICBib2FyZEggKyBwYWQgKiAyLFxuICAgICAgMTgsXG4gICAgKTtcblxuICAgIGNvbnN0IHNwcml0ZVNjYWxlID0gdGhpcy50aWxlRGlzcGxheVNpemUgLyAyNTY7XG4gICAgZm9yIChjb25zdCB0diBvZiB0aGlzLnRpbGVWaXN1YWxzKSB7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuYm9hcmRPcmlnaW5YICsgdHYudGlsZS5jb2wgKiAodGhpcy50aWxlRGlzcGxheVNpemUgKyB0aGlzLnRpbGVHYXApICsgdGhpcy50aWxlRGlzcGxheVNpemUgLyAyO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkT3JpZ2luWSArIHR2LnRpbGUucm93ICogKHRoaXMudGlsZURpc3BsYXlTaXplICsgdGhpcy50aWxlR2FwKSArIHRoaXMudGlsZURpc3BsYXlTaXplIC8gMjtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgdHYuYmFzZVNjYWxlID0gc3ByaXRlU2NhbGU7XG4gICAgICB0di5zcHJpdGUuc2V0U2NhbGUoc3ByaXRlU2NhbGUpO1xuXG4gICAgICB0di5zaGFkb3cuY2xlYXIoKTtcbiAgICAgIHR2LnNoYWRvdy5maWxsU3R5bGUoMHgyYzNiMjUsIDAuMik7XG4gICAgICBjb25zdCBoYWxmID0gdGhpcy50aWxlRGlzcGxheVNpemUgKiAwLjQ3O1xuICAgICAgdHYuc2hhZG93LmZpbGxSb3VuZGVkUmVjdCgtaGFsZiArIDIsIC1oYWxmICsgNCwgaGFsZiAqIDIsIGhhbGYgKiAyLCBNYXRoLm1heCg4LCB0aGlzLnRpbGVEaXNwbGF5U2l6ZSAqIDAuMTIpKTtcblxuICAgICAgdGhpcy5kcmF3VGlsZUJhZGdlKHR2KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdIb3ZlclJpbmcoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpbGVCYWRnZSh0djogVGlsZVZpc3VhbCk6IHZvaWQge1xuICAgIHR2LmJhZGdlLmNsZWFyKCk7XG4gICAgaWYgKHR2LnRpbGUudHlwZSA9PT0gJ2NhdHRsZV9zZWF3ZWVkJykge1xuICAgICAgLy8gQ3Jpc3AgZWNvLXRlYWwgY29ybmVyIHBpcCBzaG93aW5nIFNlYXdlZWQgRmVlZCB1cGdyYWRlXG4gICAgICBjb25zdCByID0gTWF0aC5tYXgoNSwgdGhpcy50aWxlRGlzcGxheVNpemUgKiAwLjA4NSk7XG4gICAgICBjb25zdCBieCA9IHRoaXMudGlsZURpc3BsYXlTaXplICogMC4zNDtcbiAgICAgIGNvbnN0IGJ5ID0gLXRoaXMudGlsZURpc3BsYXlTaXplICogMC4zNDtcbiAgICAgIHR2LmJhZGdlLmZpbGxTdHlsZSgweDI3OWE3OCwgMSk7XG4gICAgICB0di5iYWRnZS5maWxsQ2lyY2xlKGJ4LCBieSwgcik7XG4gICAgICB0di5iYWRnZS5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDEpO1xuICAgICAgdHYuYmFkZ2Uuc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SG92ZXJSaW5nKCk6IHZvaWQge1xuICAgIHRoaXMuaG92ZXJSaW5nLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuaG92ZXJlZFRpbGVJZCA8IDAgfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCB0diA9IHRoaXMudGlsZVZpc3VhbHNbdGhpcy5ob3ZlcmVkVGlsZUlkXTtcbiAgICBpZiAoIXR2KSByZXR1cm47XG5cbiAgICBjb25zdCBoYWxmID0gdGhpcy50aWxlRGlzcGxheVNpemUgKiAwLjU7XG4gICAgdGhpcy5ob3ZlclJpbmcubGluZVN0eWxlKDMuNSwgMHgyZjdkNGUsIDAuOTUpO1xuICAgIHRoaXMuaG92ZXJSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdHYuY29udGFpbmVyLnggLSBoYWxmIC0gMixcbiAgICAgIHR2LmNvbnRhaW5lci55IC0gaGFsZiAtIDIsXG4gICAgICB0aGlzLnRpbGVEaXNwbGF5U2l6ZSArIDQsXG4gICAgICB0aGlzLnRpbGVEaXNwbGF5U2l6ZSArIDQsXG4gICAgICBNYXRoLm1heCgxMCwgdGhpcy50aWxlRGlzcGxheVNpemUgKiAwLjE0KSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVGlsZVZpc3VhbChcbiAgICB0aWxlSWQ6IG51bWJlcixcbiAgICBhbmltYXRlOiBib29sZWFuLFxuICAgIGZlZWRiYWNrVGV4dD86IHN0cmluZyxcbiAgICBmZWVkYmFja0NvbG9yPzogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0diA9IHRoaXMudGlsZVZpc3VhbHNbdGlsZUlkXTtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0udGlsZXNbdGlsZUlkXTtcbiAgICBpZiAoIXR2IHx8ICF0aWxlKSByZXR1cm47XG5cbiAgICB0di50aWxlID0gdGlsZTtcbiAgICB0di5zcHJpdGUuc2V0VGV4dHVyZShMQU5EX0NPTkZJR1NbdGlsZS50eXBlXS5zcHJpdGVLZXkpO1xuICAgIHRoaXMuZHJhd1RpbGVCYWRnZSh0dik7XG5cbiAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgLy8gU3ByaW5neSBwb3AtaW4gdHJhbnNpdGlvblxuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHR2LnNwcml0ZSk7XG4gICAgICB0di5zcHJpdGUuc2V0U2NhbGUodHYuYmFzZVNjYWxlICogMC43Mik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0di5zcHJpdGUsXG4gICAgICAgIHNjYWxlOiB0di5iYXNlU2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc3Bhd25UaWxlUGFydGljbGVzKHR2LmNvbnRhaW5lci54LCB0di5jb250YWluZXIueSwgdGlsZS50eXBlKTtcblxuICAgICAgaWYgKGZlZWRiYWNrVGV4dCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHR2LmNvbnRhaW5lci54LCB0di5jb250YWluZXIueSAtIHRoaXMudGlsZURpc3BsYXlTaXplICogMC4yLCBmZWVkYmFja1RleHQsIGZlZWRiYWNrQ29sb3IgPz8gJyMyZjdkNGUnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGlsZVBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgdHlwZTogTGFuZFR5cGUpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvciA9XG4gICAgICB0eXBlID09PSAnZm9yZXN0J1xuICAgICAgICA/IDB4M2JhODVkXG4gICAgICAgIDogdHlwZSA9PT0gJ2NhdHRsZV9zZWF3ZWVkJ1xuICAgICAgICAgID8gMHgyZWIzOTVcbiAgICAgICAgICA6IHR5cGUgPT09ICdhcXVhY3VsdHVyZSdcbiAgICAgICAgICAgID8gMHg0NWI0ZDFcbiAgICAgICAgICAgIDogdHlwZSA9PT0gJ3ZlcnRpY2FsJ1xuICAgICAgICAgICAgICA/IDB4NTJjNDkzXG4gICAgICAgICAgICAgIDogMHhlM2IxNGI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDggKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMiwgMC4yKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDI0LCBNYXRoLm1heCgzNiwgTWF0aC5mbG9vcih0aGlzLnRpbGVEaXNwbGF5U2l6ZSAqIDAuNTUpKSk7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA2KSwgY29sb3IsIDAuOTIpLnNldERlcHRoKDIwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gOCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjMsXG4gICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiBjb2xvcixcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHk6IHkgLSAzNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdMT1NTQVJZX0lURU1TLCBMQU5EX0NPTkZJR1MsIFRPT0xfTElTVCwgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgRmVlZFJld2lsZFNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0RXhwbGFuYXRpb24sIExhbmRUeXBlLCBTaW1TbmFwc2hvdCwgVG9vbElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFdvcmxkU2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvV29ybGRTY2VuZSc7XG5cbmNvbnN0IEZPT1RQUklOVF9PUkRFUjogTGFuZFR5cGVbXSA9IFtcbiAgJ2NhdHRsZScsXG4gICdjYXR0bGVfc2Vhd2VlZCcsXG4gICdhcXVhY3VsdHVyZScsXG4gICd2ZXJ0aWNhbCcsXG4gICdsZWd1bWUnLFxuXTtcblxuY29uc3QgQlJFQUtET1dOX09SREVSOiBMYW5kVHlwZVtdID0gW1xuICAnZm9yZXN0JyxcbiAgJ2xlZ3VtZScsXG4gICd2ZXJ0aWNhbCcsXG4gICdhcXVhY3VsdHVyZScsXG4gICdjYXR0bGVfc2Vhd2VlZCcsXG4gICdjYXR0bGUnLFxuXTtcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogRmVlZFJld2lsZFNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIHNjZW5lPzogV29ybGRTY2VuZTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcblxuICBwcml2YXRlIHZhbFBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG9wJykhO1xuICBwcml2YXRlIGJhclBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItcG9wJykhO1xuICBwcml2YXRlIHN1YlBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItcG9wJykhO1xuXG4gIHByaXZhdGUgc3RhdFByb3RlaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1wcm90ZWluJykhO1xuICBwcml2YXRlIHZhbFByb3RlaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXByb3RlaW4nKSE7XG4gIHByaXZhdGUgYmFyUHJvdGVpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItcHJvdGVpbicpITtcbiAgcHJpdmF0ZSBzdWJQcm90ZWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Yi1wcm90ZWluJykhO1xuXG4gIHByaXZhdGUgdmFsRm9yZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1mb3Jlc3QnKSE7XG4gIHByaXZhdGUgYmFyRm9yZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1mb3Jlc3QnKSE7XG4gIHByaXZhdGUgc3ViRm9yZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Yi1mb3Jlc3QnKSE7XG5cbiAgcHJpdmF0ZSB2YWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2NvcmUnKSE7XG4gIHByaXZhdGUgc3ViQ3JlZGl0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItY3JlZGl0cycpITtcblxuICBwcml2YXRlIGZhbWluZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYW1pbmUtYmFubmVyJykhO1xuICBwcml2YXRlIHNoaWZ0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBzaGlmdFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtdGV4dCcpITtcblxuICBwcml2YXRlIGZvb3RwcmludFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zvb3RwcmludC1wYW5lbCcpITtcbiAgcHJpdmF0ZSBmb290cHJpbnRCYXJzTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb290cHJpbnQtYmFycy1saXN0JykhO1xuICBwcml2YXRlIG1hcEJyZWFrZG93bkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtYnJlYWtkb3duLWJhcicpITtcbiAgcHJpdmF0ZSBtYXBCcmVha2Rvd25MZWdlbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFwLWJyZWFrZG93bi1sZWdlbmQnKSE7XG4gIHByaXZhdGUgbWlsZXN0b25lTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaWxlc3RvbmUtbGlzdCcpITtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIHR1dFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1oaW50JykhO1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sUGFsZXR0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXBhbGV0dGUnKSE7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb29sU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWxlY3RlZC10b29sLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgdG9vbEJ1dHRvbnMgPSBuZXcgTWFwPFRvb2xJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFNjaWVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1zY2llbmNlJykhO1xuICBwcml2YXRlIGNvbmNlcHRUZXJtTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRlcm0tbmFtZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGVybURlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRlcm0tZGVmJykhO1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcblxuICBwcml2YXRlIHZpY3RvcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1vZGFsJykhO1xuICBwcml2YXRlIHZpY3RvcnlTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3VtbWFyeScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGF0cycpITtcblxuICBwcml2YXRlIGxhYmVsUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiZWwtcGF1c2UnKSE7XG4gIHByaXZhdGUgbGFiZWxNdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYmVsLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuRm9vdHByaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mb290cHJpbnQnKSE7XG5cbiAgcHJpdmF0ZSBmb290cHJpbnRPcGVuID0gd2luZG93LmlubmVyV2lkdGggPj0gMTA4MDtcblxuICBjb25zdHJ1Y3RvcihzaW06IEZlZWRSZXdpbGRTaW0sIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5idWlsZFN0YXRpY1BhbmVscygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuYXBwbHlGb290cHJpbnREb2NrU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hTY2VuZShzY2VuZTogV29ybGRTY2VuZSk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLnNjZW5lLnNldEZvb3RwcmludERvY2tPcGVuKHRoaXMuZm9vdHByaW50T3Blbik7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU3RhcnQgUGxhbm5pbmcnO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RnJvbUV4dGVybmFsKCk6IHZvaWQge1xuICAgIHRoaXMuaGFuZGxlU3RhcnRDbGljaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRpY1BhbmVscygpOiB2b2lkIHtcbiAgICAvLyBMYW5kLUZvb3RwcmludCBjb21wYXJpc29uIGJhcnNcbiAgICB0aGlzLmZvb3RwcmludEJhcnNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdHlwZSBvZiBGT09UUFJJTlRfT1JERVIpIHtcbiAgICAgIGNvbnN0IGNmZyA9IExBTkRfQ09ORklHU1t0eXBlXTtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdmcC1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLXJvdy1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+JHtjZmcuc2hvcnRMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjogdmFyKC0tZm9yZXN0LWRhcmspXCI+KyR7Y2ZnLnByb3RlaW59IFBybzwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmcC1tZXRyaWNcIj5cbiAgICAgICAgICA8c3Bhbj5MYW5kPC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmcC10cmFja1wiPjxkaXYgY2xhc3M9XCJmcC1maWxsIGZwLWxhbmRcIiBzdHlsZT1cIndpZHRoOiR7Y2ZnLmxhbmRGb290cHJpbnR9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDxzcGFuPiR7Y2ZnLmxhbmRGb290cHJpbnR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLW1ldHJpY1wiPlxuICAgICAgICAgIDxzcGFuPldhdGVyPC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmcC10cmFja1wiPjxkaXYgY2xhc3M9XCJmcC1maWxsIGZwLXdhdGVyXCIgc3R5bGU9XCJ3aWR0aDoke2NmZy53YXRlckZvb3RwcmludH0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPHNwYW4+JHtjZmcud2F0ZXJGb290cHJpbnR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLW1ldHJpY1wiPlxuICAgICAgICAgIDxzcGFuPkNPXHUyMDgyZTwvc3Bhbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZnAtdHJhY2tcIj48ZGl2IGNsYXNzPVwiZnAtZmlsbCBmcC1jbzJcIiBzdHlsZT1cIndpZHRoOiR7Y2ZnLmNvMkJhcn0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPHNwYW4+JHtjZmcuY28yQmFyfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5mb290cHJpbnRCYXJzTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHRvb2wgcGFsZXR0ZSBidXR0b25zXG4gICAgdGhpcy50b29sUGFsZXR0ZS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2YgVE9PTF9MSVNUKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndG9vbC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQudG9vbCA9IHRvb2wuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8aW1nIGNsYXNzPVwidG9vbC10aHVtYlwiIHNyYz1cIiR7dG9vbC50aHVtYn1cIiBhbHQ9XCIke3Rvb2wubGFiZWx9XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvb2wtbWV0YVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1uYW1lXCI+JHt0b29sLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wtY29zdFwiPiR7dG9vbC5iYWRnZVRleHR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWtleVwiPiR7dG9vbC5ob3RrZXl9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdFRvb2wodG9vbC5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudG9vbFBhbGV0dGUuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMuc2V0KHRvb2wuaWQsIGJ0bik7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgU2NpZW5jZSBHdWlkZSBHbG9zc2FyeVxuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9JVEVNUykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5kZWZ9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlU3RhcnRDbGljaygpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9vdHByaW50JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5mb290cHJpbnRPcGVuID0gIXRoaXMuZm9vdHByaW50T3BlbjtcbiAgICAgIHRoaXMuYXBwbHlGb290cHJpbnREb2NrU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZm9vdHByaW50JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5mb290cHJpbnRPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmFwcGx5Rm9vdHByaW50RG9ja1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKCF0aGlzLnNpbS5wYXVzZWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubGFiZWxNdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbG9zZUdsb3NzYXJ5ID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUdsb3NzYXJ5KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWRvbmUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZUdsb3NzYXJ5KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmFtaW5lLXdoeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnNpbS5nZXRDb25jZXB0KCdmYW1pbmVfcGVuYWx0eScpO1xuICAgICAgaWYgKGMpIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChjKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hpZnQtd2h5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgYyA9IHRoaXMuc2ltLmdldENvbmNlcHQoJ21hcmtldF9zaGlmdCcpO1xuICAgICAgaWYgKGMpIHRoaXMuc2hvd0NvbmNlcHRNb2RhbChjKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXRvcmlhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uYWR2YW5jZVR1dG9yaWFsSWZNYW51YWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUtc2FuZGJveCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0ucmVzdGFydEdhbWUoKTtcbiAgICAgIHRoaXMuc2NlbmU/LnN5bmNBbGxUaWxlcygpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc2Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgdG9vbCA9IFRPT0xfTElTVFtpZHhdO1xuICAgICAgICBpZiAodG9vbCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RUb29sKHRvb2wuaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBpZiAodGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJiB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoIXRoaXMuc2ltLnBhdXNlZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICghdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNpbXVsYXRpb24gbGlzdGVuZXJzXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ3RpbGVVcGRhdGVkJywgKHRpbGUpID0+IHtcbiAgICAgIGlmICh0aWxlLnR5cGUgPT09ICdmb3Jlc3QnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmV3aWxkJyk7XG4gICAgICB9IGVsc2UgaWYgKHRpbGUudHlwZSA9PT0gJ2NhdHRsZV9zZWF3ZWVkJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VwZ3JhZGUnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhY2UnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignbWlsZXN0b25lVW5sb2NrZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pbGVzdG9uZScpKTtcbiAgICB0aGlzLnNpbS5vbignZmFtaW5lQ2hhbmdlZCcsIChhY3RpdmUpID0+IHtcbiAgICAgIGlmIChhY3RpdmUpIHRoaXMuYXVkaW8ucGxheVNmeCgnYWxlcnQnKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignbWFya2V0U2hpZnRTdGFydGVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KCd1cGdyYWRlJykpO1xuICAgIHRoaXMuc2ltLm9uKCdjb25jZXB0VHJpZ2dlcmVkJywgKGNvbmNlcHQpID0+IHRoaXMuc2hvd0NvbmNlcHRNb2RhbChjb25jZXB0KSk7XG4gICAgdGhpcy5zaW0ub24oJ3ZpY3RvcnlSZWFjaGVkJywgKHNuYXApID0+IHRoaXMuc2hvd1ZpY3RvcnlNb2RhbChzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ2FjdGlvbkRlbmllZCcsIChyZWFzb24pID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sU3VtbWFyeS50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhcnRDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmUnKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgIHRoaXMuc2NlbmU/LnNldEZvb3RwcmludERvY2tPcGVuKHRoaXMuZm9vdHByaW50T3Blbik7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Rm9vdHByaW50RG9ja1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZvb3RwcmludE9wZW4pIHtcbiAgICAgIHRoaXMuZm9vdHByaW50UGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnY29sbGFwc2VkJyk7XG4gICAgICB0aGlzLmJ0bkZvb3RwcmludC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb290cHJpbnRQYW5lbC5jbGFzc0xpc3QuYWRkKCdjb2xsYXBzZWQnKTtcbiAgICAgIHRoaXMuYnRuRm9vdHByaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH1cbiAgICB0aGlzLnNjZW5lPy5zZXRGb290cHJpbnREb2NrT3Blbih0aGlzLmZvb3RwcmludE9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKGNvbmNlcHQ6IENvbmNlcHRFeHBsYW5hdGlvbik6IHZvaWQge1xuICAgIHRoaXMuc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IGNvbmNlcHQuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjb25jZXB0LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjb25jZXB0LmJvZHk7XG4gICAgdGhpcy5jb25jZXB0U2NpZW5jZS50ZXh0Q29udGVudCA9IGNvbmNlcHQuc2NpZW5jZTtcbiAgICB0aGlzLmNvbmNlcHRUZXJtTmFtZS50ZXh0Q29udGVudCA9IGAke2NvbmNlcHQudGVybU5hbWV9OmA7XG4gICAgdGhpcy5jb25jZXB0VGVybURlZi50ZXh0Q29udGVudCA9IGNvbmNlcHQudGVybURlZjtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1ZpY3RvcnlNb2RhbChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lJyk7XG4gICAgY29uc3QgcmF0aW5nID1cbiAgICAgIHNuYXAuc3VzdGFpbmFiaWxpdHlTY29yZSA+PSA3NTBcbiAgICAgICAgPyAnUGxhbmV0YXJ5IFN0ZXdhcmQnXG4gICAgICAgIDogc25hcC5zdXN0YWluYWJpbGl0eVNjb3JlID49IDUyMFxuICAgICAgICAgID8gJ0Vjby1Jbm5vdmF0b3InXG4gICAgICAgICAgOiAnQmFsYW5jZWQgUGxhbm5lcic7XG5cbiAgICB0aGlzLnZpY3RvcnlTdW1tYXJ5LnRleHRDb250ZW50ID0gYFlvdSBndWlkZWQgaHVtYW5pdHkgdG8gMTAuMDAgYmlsbGlvbiBwZW9wbGUgaW4gWWVhciAke3NuYXAueWVhcn0gYXMgYSAke3JhdGluZ30hIEJ5IGJsZW5kaW5nIHBsYW50LXJpY2ggcHJvdGVpbnMgYW5kIGNsaW1hdGUtc21hcnQgZmFybWluZywgeW91IHJldHVybmVkICR7c25hcC5mb3Jlc3RQY3R9JSBvZiB0aGUgbWFwIHRvIFdpbGQgRm9yZXN0LmA7XG5cbiAgICB0aGlzLnZpY3RvcnlTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0XCI+PGRpdiBjbGFzcz1cInYtc3RhdC12YWxcIj4ke3NuYXAuc3VzdGFpbmFiaWxpdHlTY29yZX08L2Rpdj48ZGl2IGNsYXNzPVwidi1zdGF0LWxibFwiPlN1c3RhaW5hYmlsaXR5IFNjb3JlPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0XCI+PGRpdiBjbGFzcz1cInYtc3RhdC12YWxcIj4ke3NuYXAuZm9yZXN0UGN0fSU8L2Rpdj48ZGl2IGNsYXNzPVwidi1zdGF0LWxibFwiPldpbGQgRm9yZXN0IFJld2lsZGVkPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0XCI+PGRpdiBjbGFzcz1cInYtc3RhdC12YWxcIj4ke3NuYXAuY2FyYm9uUmVkdWN0aW9uUGN0fSU8L2Rpdj48ZGl2IGNsYXNzPVwidi1zdGF0LWxibFwiPkNhcmJvbiBSZWR1Y3Rpb248L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48ZGl2IGNsYXNzPVwidi1zdGF0LXZhbFwiPiR7TWF0aC5yb3VuZChzbmFwLnByb3RlaW5SYXRpbyAqIDEwMCl9JTwvZGl2PjxkaXYgY2xhc3M9XCJ2LXN0YXQtbGJsXCI+UHJvdGVpbiBCYWxhbmNlPC9kaXY+PC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gVG9wIGJhciBzdGF0c1xuICAgIHRoaXMudmFsUG9wLnRleHRDb250ZW50ID0gYCR7c25hcC5wb3B1bGF0aW9uQi50b0ZpeGVkKDIpfUJgO1xuICAgIGNvbnN0IHBvcFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChzbmFwLnBvcHVsYXRpb25CIC0gNy41KSAvIDIuNSkgKiAxMDApKTtcbiAgICB0aGlzLmJhclBvcC5zdHlsZS53aWR0aCA9IGAke3BvcFBjdH0lYDtcbiAgICB0aGlzLnN1YlBvcC50ZXh0Q29udGVudCA9IGBZZWFyICR7c25hcC55ZWFyfSBcdTIwMjIgR29hbCAxMC4wQmA7XG5cbiAgICBjb25zdCBwcm9QY3QgPSBNYXRoLnJvdW5kKHNuYXAucHJvdGVpblJhdGlvICogMTAwKTtcbiAgICB0aGlzLnZhbFByb3RlaW4udGV4dENvbnRlbnQgPSBgJHtwcm9QY3R9JWA7XG4gICAgdGhpcy5iYXJQcm90ZWluLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBwcm9QY3QpfSVgO1xuICAgIHRoaXMuYmFyUHJvdGVpbi5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBzbmFwLmZhbWluZUFjdGl2ZSk7XG4gICAgdGhpcy5zdGF0UHJvdGVpbi5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuaW5nLXN0YXRlJywgc25hcC5mYW1pbmVBY3RpdmUpO1xuICAgIHRoaXMuc3ViUHJvdGVpbi50ZXh0Q29udGVudCA9IHNuYXAuZmFtaW5lQWN0aXZlXG4gICAgICA/ICdEZWZpY2l0ISBBZGQgZWZmaWNpZW50IHByb3RlaW4nXG4gICAgICA6IHByb1BjdCA+PSAxMTVcbiAgICAgICAgPyAnU3VycGx1cyEgUmV3aWxkIHNwYXJlIGxhbmQnXG4gICAgICAgIDogJ0JhbGFuY2VkIGZvb2Qgc3VwcGx5JztcblxuICAgIHRoaXMudmFsRm9yZXN0LnRleHRDb250ZW50ID0gYCR7c25hcC5mb3Jlc3RQY3R9JWA7XG4gICAgdGhpcy5iYXJGb3Jlc3Quc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNuYXAuZm9yZXN0UGN0KX0lYDtcbiAgICBjb25zdCBuZXh0TWlsZXN0b25lID0gc25hcC5taWxlc3RvbmVzLmZpbmQoKG0pID0+ICFtLnVubG9ja2VkKTtcbiAgICB0aGlzLnN1YkZvcmVzdC50ZXh0Q29udGVudCA9IG5leHRNaWxlc3RvbmVcbiAgICAgID8gYE5leHQgQm9udXM6ICR7bmV4dE1pbGVzdG9uZS50aHJlc2hvbGRQY3R9JWBcbiAgICAgIDogJ0FsbCBCb251c2VzIFVubG9ja2VkISc7XG5cbiAgICB0aGlzLnZhbFNjb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zdXN0YWluYWJpbGl0eVNjb3JlfWA7XG4gICAgdGhpcy5zdWJDcmVkaXRzLmlubmVySFRNTCA9IGBFY28tQ3JlZGl0czogPHN0cm9uZz4ke3NuYXAuZWNvQ3JlZGl0c308L3N0cm9uZz5gO1xuXG4gICAgdGhpcy5sYWJlbFBhdXNlLnRleHRDb250ZW50ID0gc25hcC5wYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG5cbiAgICAvLyBCYW5uZXJzXG4gICAgdGhpcy5mYW1pbmVCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNuYXAuZmFtaW5lQWN0aXZlKTtcbiAgICBpZiAoc25hcC5hY3RpdmVTaGlmdCkge1xuICAgICAgdGhpcy5zaGlmdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2hpZnRUZXh0LnRleHRDb250ZW50ID0gYCR7c25hcC5hY3RpdmVTaGlmdC50aXRsZX06ICR7c25hcC5hY3RpdmVTaGlmdC5kZXNjcmlwdGlvbn0gKCR7TWF0aC5jZWlsKHNuYXAuYWN0aXZlU2hpZnQucmVtYWluaW5nU2VjKX1zKWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hpZnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgdG9vbCBoaWdobGlnaHRzXG4gICAgZm9yIChjb25zdCBbdG9vbElkLCBidG5dIG9mIHRoaXMudG9vbEJ1dHRvbnMuZW50cmllcygpKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCB0b29sSWQgPT09IHNuYXAuc2VsZWN0ZWRUb29sKTtcbiAgICB9XG4gICAgY29uc3QgYWN0aXZlTWV0YSA9IFRPT0xfTElTVC5maW5kKCh0KSA9PiB0LmlkID09PSBzbmFwLnNlbGVjdGVkVG9vbCk7XG4gICAgaWYgKGFjdGl2ZU1ldGEpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sU3VtbWFyeS50ZXh0Q29udGVudCA9IGFjdGl2ZU1ldGEuc3VtbWFyeTtcbiAgICB9XG5cbiAgICAvLyBNYXAgYnJlYWtkb3duIHN0YWNrZWQgYmFyICYgbGVnZW5kXG4gICAgdGhpcy5tYXBCcmVha2Rvd25CYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5tYXBCcmVha2Rvd25MZWdlbmQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIEJSRUFLRE9XTl9PUkRFUikge1xuICAgICAgY29uc3QgY291bnQgPSBzbmFwLmNvdW50c1t0eXBlXTtcbiAgICAgIGlmIChjb3VudCA8PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBjdCA9IChjb3VudCAvIHNuYXAudG90YWxQbG90cykgKiAxMDA7XG4gICAgICBjb25zdCBjZmcgPSBMQU5EX0NPTkZJR1NbdHlwZV07XG4gICAgICBjb25zdCBzZWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNlZy5jbGFzc05hbWUgPSAnc3RhY2tlZC1zZWcnO1xuICAgICAgc2VnLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgc2VnLnN0eWxlLmJhY2tncm91bmQgPSBjZmcuY29sb3I7XG4gICAgICB0aGlzLm1hcEJyZWFrZG93bkJhci5hcHBlbmRDaGlsZChzZWcpO1xuXG4gICAgICBjb25zdCBsZWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsZWcuY2xhc3NOYW1lID0gJ2xlZ2VuZC1pdGVtJztcbiAgICAgIGxlZy5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJsZWdlbmQtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2ZnLmNvbG9yfVwiPjwvc3Bhbj4ke2NmZy5zaG9ydExhYmVsfTogJHtjb3VudH1gO1xuICAgICAgdGhpcy5tYXBCcmVha2Rvd25MZWdlbmQuYXBwZW5kQ2hpbGQobGVnKTtcbiAgICB9XG5cbiAgICAvLyBNaWxlc3RvbmVzIGxpc3RcbiAgICB0aGlzLm1pbGVzdG9uZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIHNuYXAubWlsZXN0b25lcykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gYG1pbGVzdG9uZS1pdGVtICR7bS51bmxvY2tlZCA/ICd1bmxvY2tlZCcgOiAnJ31gO1xuICAgICAgZGl2LnRleHRDb250ZW50ID0gYCR7bS51bmxvY2tlZCA/ICdcdTI3MTMgJyA6ICcnfSR7bS50aXRsZX0gXHUyMDE0ICR7bS5ib251c1RleHR9YDtcbiAgICAgIHRoaXMubWlsZXN0b25lTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIFR1dG9yaWFsIENhcmRcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc25hcC50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXTtcbiAgICAgIGlmIChzdGVwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnR1dFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IGBTdGVwICR7c25hcC50dXRvcmlhbFN0ZXAgKyAxfSBvZiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgICB0aGlzLnR1dEhpbnQudGV4dENvbnRlbnQgPSBzdGVwLmhpbnQ7XG4gICAgICAgIHRoaXMuYnRuVHV0TmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBCb29sZWFuKHN0ZXAucmVxdWlyZWRBY3Rpb24pKTtcbiAgICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gc25hcC50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgUGxheWluZycgOiAnTmV4dCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxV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QUEsVUFDWixhQUFhLE9BQU8sS0FBSyxZQUFZLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDL0MsY0FBYyxPQUFPLEtBQUssYUFBYSxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQ2pELFdBQVcsS0FBSztBQUFBLFVBQ2hCLFlBQVksS0FBSztBQUFBLFVBQ2pCLGNBQWMsS0FBSztBQUFBLFVBQ25CLGFBQWEsS0FBSyxhQUFhLFNBQVM7QUFBQSxVQUN4QyxjQUFjLEtBQUs7QUFBQSxVQUNuQixjQUFjLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLEVBQUU7QUFBQSxRQUNiO0FBQ0EsbUJBQVcsYUFBYTtBQUFBLE1BQzFCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksVUFBVSxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLGtCQUFrQjtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxXQUFXLE1BQWM7QUFDdkIsWUFBSSxXQUFXLElBQUk7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsWUFBWSxLQUFhLEtBQWE7QUFDcEMsZUFBTyxJQUFJLFlBQVksS0FBSyxHQUFHO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgImNvc3QiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
