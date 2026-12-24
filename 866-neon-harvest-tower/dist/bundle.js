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

  // ../tmp/pf-build-phaser-shim-HRr1f2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-HRr1f2/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/sfx.ts
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "neon_harvest_tower_mute",
        defaultSfxMinGapMs: 55
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/bgm.mp3",
          click: "assets/audio/click.wav",
          plant: "assets/audio/plant.wav",
          harvest: "assets/audio/harvest.wav",
          mist: "assets/audio/mist.wav",
          upgrade: "assets/audio/upgrade.wav",
          alert: "assets/audio/alert.wav",
          delivery: "assets/audio/delivery.wav",
          maint: "assets/audio/maint.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { jitter: 0.05 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/TowerScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/gameData.ts
  var CROPS = {
    lettuce: {
      id: "lettuce",
      name: "Crisp Lettuce",
      shortName: "Lettuce",
      spriteKey: "crop_lettuce",
      spritePath: "assets/sprites/crop_lettuce.png",
      idealSystem: "indoor",
      plantCost: 15,
      growSeconds: 10,
      baseKwIndoor: 12,
      waterSavedPctIndoor: 95,
      waterSavedPctOutdoor: 40,
      caloriesYield: 35,
      creditsYield: 38,
      satisfactionBonus: 3,
      summary: "95% less water indoors \u2022 Fast harvest"
    },
    basil: {
      id: "basil",
      name: "Sweet Basil",
      shortName: "Basil",
      spriteKey: "crop_basil",
      spritePath: "assets/sprites/crop_basil.png",
      idealSystem: "indoor",
      plantCost: 22,
      growSeconds: 12,
      baseKwIndoor: 14,
      waterSavedPctIndoor: 95,
      waterSavedPctOutdoor: 42,
      caloriesYield: 40,
      creditsYield: 56,
      satisfactionBonus: 5,
      summary: "95% less water \u2022 High market credits"
    },
    strawberry: {
      id: "strawberry",
      name: "Ruby Berries",
      shortName: "Berries",
      spriteKey: "crop_strawberry",
      spritePath: "assets/sprites/crop_strawberry.png",
      idealSystem: "indoor",
      plantCost: 30,
      growSeconds: 15,
      baseKwIndoor: 18,
      waterSavedPctIndoor: 93,
      waterSavedPctOutdoor: 38,
      caloriesYield: 65,
      creditsYield: 74,
      satisfactionBonus: 8,
      summary: "93% less water \u2022 Huge satisfaction boost"
    },
    wheat: {
      id: "wheat",
      name: "Golden Wheat",
      shortName: "Wheat",
      spriteKey: "crop_wheat",
      spritePath: "assets/sprites/crop_wheat.png",
      idealSystem: "outdoor",
      plantCost: 18,
      growSeconds: 14,
      baseKwIndoor: 38,
      waterSavedPctIndoor: 70,
      waterSavedPctOutdoor: 55,
      caloriesYield: 95,
      creditsYield: 42,
      satisfactionBonus: 4,
      summary: "0 kW free sunlight outdoors \u2022 High calories"
    },
    rice: {
      id: "rice",
      name: "Sunlit Rice",
      shortName: "Rice",
      spriteKey: "crop_rice",
      spritePath: "assets/sprites/crop_rice.png",
      idealSystem: "outdoor",
      plantCost: 24,
      growSeconds: 16,
      baseKwIndoor: 42,
      waterSavedPctIndoor: 68,
      waterSavedPctOutdoor: 48,
      caloriesYield: 125,
      creditsYield: 52,
      satisfactionBonus: 5,
      summary: "0 kW free sunlight outdoors \u2022 Max calories"
    }
  };
  var CROP_ORDER = ["lettuce", "basil", "strawberry", "wheat", "rice"];
  var SPECTRUMS = {
    standard: {
      id: "standard",
      name: "Standard Magenta",
      shortName: "Standard",
      speedMult: 1,
      kwMult: 1,
      upgradeCost: 0,
      glowColor: 16723603,
      description: "Balanced red + blue magenta LED grow light."
    },
    eco: {
      id: "eco",
      name: "Eco-Tuned LED",
      shortName: "Eco (-28% kW)",
      speedMult: 1.08,
      kwMult: 0.72,
      upgradeCost: 45,
      glowColor: 2282478,
      description: "Precision wavelengths cut electricity use by 28% while growing faster!"
    },
    turbo: {
      id: "turbo",
      name: "Turbo Bloom",
      shortName: "Turbo (+40% Spd)",
      speedMult: 1.4,
      kwMult: 1.32,
      upgradeCost: 0,
      glowColor: 15235577,
      description: "High-intensity magenta boost for fast harvests when grid power is plentiful."
    },
    dim: {
      id: "dim",
      name: "Grid-Save Dim",
      shortName: "Dim (-75% kW)",
      speedMult: 0.3,
      kwMult: 0.25,
      upgradeCost: 0,
      glowColor: 7020968,
      description: "Low-power standby mode to prevent blackouts during Grid Spikes."
    }
  };
  var ROOFTOP_MODULES = {
    solar: {
      id: "solar",
      name: "Solar Array",
      spriteKey: "rooftop_solar",
      requiredSatisfaction: 60,
      cost: 65,
      benefitText: "+22 kW clean rooftop power capacity (protects against Grid Spikes!)"
    },
    rainwater: {
      id: "rainwater",
      name: "Rainwater Cistern",
      spriteKey: "rooftop_rainwater",
      requiredSatisfaction: 72,
      cost: 75,
      benefitText: "+12% Water Saved across all plots & slower pump wear"
    },
    classroom: {
      id: "classroom",
      name: "Sky Eco-Classroom",
      spriteKey: "rooftop_classroom",
      requiredSatisfaction: 82,
      cost: 90,
      benefitText: "+20% Food & Credit bonuses + faster School Visits"
    }
  };
  var ROOFTOP_ORDER = ["solar", "rainwater", "classroom"];
  var SCENARIOS = [
    {
      id: 1,
      name: "Stage 1: Neighborhood Greens",
      description: "Learn indoor aeroponics vs. sunlit grain fields and deliver fresh food to your block.",
      targetFood: 140,
      targetSatisfaction: 58,
      minWaterSaved: 70,
      requiredModules: 0
    },
    {
      id: 2,
      name: "Stage 2: Heatwave & Grid Spikes",
      description: "Keep pumps tuned, manage sudden Grid Spikes, and unlock your first Rooftop Module!",
      targetFood: 360,
      targetSatisfaction: 72,
      minWaterSaved: 75,
      requiredModules: 1
    },
    {
      id: 3,
      name: "Stage 3: Zero-Runoff Food Hub",
      description: "Scale up to a thriving climate-smart district with high water savings and community support.",
      targetFood: 680,
      targetSatisfaction: 86,
      minWaterSaved: 80,
      requiredModules: 2
    }
  ];
  var CONCEPTS = {
    aeroponics: {
      id: "aeroponics",
      badge: "Eco-Science: Aeroponics",
      title: "How Aeroponics Saves 95% Water",
      explanation: "Instead of soaking huge fields, aeroponic towers gently mist nutrient-rich water directly onto hanging plant roots. Unused mist condenses and recycles in a closed loop\u2014using up to 95% less water with zero pesticide runoff!",
      realWorld: "Real vertical farms grow lettuce, basil, and strawberries right inside cities, cutting water use and long-distance refrigerated truck trips."
    },
    led_spectrum: {
      id: "led_spectrum",
      badge: "Energy Math: LED Spectrum",
      title: "Why Grow Lights Glow Neon Magenta",
      explanation: "Plants absorb mostly red and blue light for photosynthesis and reflect green light. Combining red + blue LEDs creates that bright magenta glow! Upgrading to Eco-Tuned LEDs cuts electricity (kW) by 28% for the same harvest.",
      realWorld: "Electricity is the biggest cost in indoor farming. Balancing LED watts against crop yield is the core math of urban agritech!"
    },
    grains_sunlight: {
      id: "grains_sunlight",
      badge: "Smart Farming: Regenerative Soil",
      title: "Why Wheat & Rice Belong Under the Sun",
      explanation: "Calorie-heavy staple grains like wheat and rice need huge amounts of light energy to pack calories into seeds. Outdoors in healthy regenerative soil, sunlight is 100% free (0 kW)!",
      realWorld: "Climate planners pair indoor towers (for delicate greens and berries) with outdoor regenerative fields (for staple grains) to get the best of both worlds."
    },
    wrong_system: {
      id: "wrong_system",
      badge: "System Mismatch Tip",
      title: "Check Your Crop-to-System Match!",
      explanation: "Growing staple grains indoors under artificial LEDs burns massive electricity for a tiny harvest, while growing delicate leafy greens outdoors uses far more water than indoor misting pods.",
      realWorld: "You can still harvest it, but matching greens/berries to the Indoor Tower and wheat/rice to the Sunlit Field gives far better Food Security and Power Efficiency!"
    },
    grid_spike: {
      id: "grid_spike",
      badge: "Alert: Grid Spike Event",
      title: "Power Surge on the City Grid!",
      explanation: "On hot afternoons, air conditioners across the city spike electricity demand, temporarily lowering available Grid Capacity. If your LEDs draw more kW than the grid can supply, a brownout slows your tower!",
      realWorld: 'Smart vertical farms use "Demand Response"\u2014dimming LEDs for a few minutes or running on rooftop Solar Arrays to keep the neighborhood lights on.'
    },
    maintenance: {
      id: "maintenance",
      badge: "Engineering: Preventative Maintenance",
      title: "Keep Misting Pumps Tuned Up!",
      explanation: "Mineral buildup slowly wears down aeroponic pumps and misting nozzles. Scheduling a quick, affordable Tune-Up before pump health drops below 40% prevents slow growth and costly breakdowns.",
      realWorld: "Technicians in real indoor farms check sensors and clean misting lines proactively so crops never miss a hydration cycle."
    },
    school_visit: {
      id: "school_visit",
      badge: "Community Impact",
      title: "School Visits & Rooftop Unlocks",
      explanation: "Inviting local K\u201312 students and families to tour the glass tower builds District Satisfaction and teaches neighbors how sustainable urban food works. High satisfaction unlocks new Rooftop Modules!",
      realWorld: "Many urban farms double as STEM classrooms where students test water pH, track kilowatts, and taste freshly harvested greens."
    },
    rooftop_modules: {
      id: "rooftop_modules",
      badge: "Upgrade Unlocked",
      title: "Rooftop Sustainability Modules",
      explanation: "Your community support lets you install clean-tech upgrades right on the tower roof: Solar Arrays add free grid capacity, Rainwater Cisterns boost water savings, and the Sky Eco-Classroom amplifies every harvest!",
      realWorld: "Stacking solar panels and rainwater capture onto urban buildings turns roofs into active climate-resilience engines."
    }
  };
  var TUTORIAL_STEPS = [
    'Step 1: Indoor Floor 1 is selected! Click "Crisp Lettuce" below to grow 95% less-water greens under magenta LEDs.',
    'Step 2: Now click Sunlit Plot A on the right and plant "Golden Wheat" to harness free 0 kW outdoor sunlight!',
    'Step 3: Select Floor 1 and test "Eco-Tuned LED" (or harvest when ready) to optimize your LED energy math.',
    "Step 4: Click any glowing READY crop to harvest & launch a Local Delivery Drone! Reach 140 Food Security to clear Stage 1."
  ];

  // src/scenes/TowerScene.ts
  var TowerScene = class extends import_phaser.default.Scene {
    sim;
    bgImage;
    worldGraphics;
    fxGraphics;
    slotVisuals = /* @__PURE__ */ new Map();
    rooftopSprites = /* @__PURE__ */ new Map();
    rooftopLabel;
    towerTitleText;
    fieldTitleText;
    mistParticles = [];
    mistTimer = 0;
    pulseTime = 0;
    towerRect = new import_phaser.default.Geom.Rectangle();
    rooftopRect = new import_phaser.default.Geom.Rectangle();
    fieldRect = new import_phaser.default.Geom.Rectangle();
    onStateChangedBound;
    onHarvestedBound;
    onSchoolVisitBound;
    constructor() {
      super({ key: "TowerScene" });
    }
    setSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("city_skyline", "assets/backgrounds/city_skyline.png");
      this.load.image("crop_lettuce", "assets/sprites/crop_lettuce.png");
      this.load.image("crop_basil", "assets/sprites/crop_basil.png");
      this.load.image("crop_strawberry", "assets/sprites/crop_strawberry.png");
      this.load.image("crop_wheat", "assets/sprites/crop_wheat.png");
      this.load.image("crop_rice", "assets/sprites/crop_rice.png");
      this.load.image("delivery_drone", "assets/sprites/delivery_drone.png");
      this.load.image("rooftop_solar", "assets/sprites/rooftop_solar.png");
      this.load.image("rooftop_rainwater", "assets/sprites/rooftop_rainwater.png");
      this.load.image("rooftop_classroom", "assets/sprites/rooftop_classroom.png");
    }
    create() {
      this.slotVisuals.clear();
      this.rooftopSprites.clear();
      this.mistParticles = [];
      this.mistTimer = 0;
      this.pulseTime = 0;
      this.bgImage = this.add.image(0, 0, "city_skyline").setOrigin(0.5, 0.5).setDepth(0);
      this.worldGraphics = this.add.graphics().setDepth(2);
      this.fxGraphics = this.add.graphics().setDepth(6);
      this.towerTitleText = this.add.text(0, 0, "AEROPONIC GLASS TOWER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ff7bc0",
        stroke: "#04121c",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(8);
      this.fieldTitleText = this.add.text(0, 0, "SUNLIT REGENERATIVE FIELD (0 kW)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fcd34d",
        stroke: "#04121c",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(8);
      this.rooftopLabel = this.add.text(0, 0, "ROOFTOP MODULE BAY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#34d399",
        stroke: "#04121c",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(8);
      ["solar", "rainwater", "classroom"].forEach((modId) => {
        const sprite = this.add.image(0, 0, ROOFTOP_MODULES[modId].spriteKey).setOrigin(0.5, 1).setDepth(5).setVisible(false);
        this.rooftopSprites.set(modId, sprite);
      });
      for (const slot of this.sim.slots) {
        const cropSprite = this.add.image(0, 0, "crop_lettuce").setOrigin(0.5, 1).setDepth(5).setVisible(false);
        const labelText = this.add.text(0, 0, slot.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#f0fdfa",
          stroke: "#04121c",
          strokeThickness: 3
        }).setOrigin(0, 0).setDepth(8);
        const statusText = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#a7f3d0",
          stroke: "#04121c",
          strokeThickness: 3
        }).setOrigin(1, 0).setDepth(8);
        const readyBadge = this.add.text(0, 0, "HARVEST!", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#031510",
          backgroundColor: "#34d399",
          padding: { x: 8, y: 3 }
        }).setOrigin(0.5, 0.5).setDepth(9).setVisible(false);
        const hitZone = this.add.zone(0, 0, 100, 80).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(10);
        hitZone.on("pointerdown", () => {
          if (this.sim.screen !== "playing") return;
          const current = this.sim.slots.find((s) => s.id === slot.id);
          if (!current) return;
          if (!current.unlocked) {
            this.sim.selectSlot(slot.id);
            return;
          }
          if (current.cropId && current.growth >= 1) {
            this.sim.harvestSlot(slot.id);
          } else {
            this.sim.selectSlot(slot.id);
            this.sim.emit("sfx", "click");
          }
        });
        this.slotVisuals.set(slot.id, {
          slotId: slot.id,
          rect: new import_phaser.default.Geom.Rectangle(),
          hitZone,
          cropSprite,
          labelText,
          statusText,
          readyBadge
        });
      }
      this.onStateChangedBound = (snap) => this.syncFromState(snap);
      this.onHarvestedBound = (payload) => this.spawnDeliveryDrone(payload);
      this.onSchoolVisitBound = () => this.spawnSchoolCelebration();
      this.sim.on("stateChanged", this.onStateChangedBound);
      this.sim.on("harvested", this.onHarvestedBound);
      this.sim.on("schoolVisit", this.onSchoolVisitBound);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        if (this.onStateChangedBound) this.sim.off("stateChanged", this.onStateChangedBound);
        if (this.onHarvestedBound) this.sim.off("harvested", this.onHarvestedBound);
        if (this.onSchoolVisitBound) this.sim.off("schoolVisit", this.onSchoolVisitBound);
      });
      this.layoutWorld(this.scale.width, this.scale.height);
      this.syncFromState(this.sim.getSnapshot());
    }
    handleResize(gameSize) {
      this.layoutWorld(gameSize.width, gameSize.height);
      this.syncFromState(this.sim.getSnapshot());
    }
    layoutWorld(w, h) {
      if (!this.bgImage) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const compact = h < 520 || w < 860;
      const topMargin = compact ? 64 : 96;
      const bottomMargin = compact ? 116 : 158;
      const usableH = Math.max(150, h - topMargin - bottomMargin);
      const towerW = Math.min(440, Math.max(230, w * 0.42));
      const rooftopH = Math.max(46, usableH * 0.17);
      const towerBodyH = Math.max(120, usableH - rooftopH);
      const towerX = Math.max(18, w * 0.06);
      const rooftopY = topMargin;
      const towerY = rooftopY + rooftopH;
      this.rooftopRect.setTo(towerX, rooftopY, towerW, rooftopH);
      this.towerRect.setTo(towerX, towerY, towerW, towerBodyH);
      this.towerTitleText.setPosition(towerX + towerW * 0.5, rooftopY - 4);
      this.rooftopLabel.setPosition(towerX + towerW * 0.5, rooftopY + rooftopH * 0.5);
      const modIds = ["solar", "rainwater", "classroom"];
      modIds.forEach((modId, idx) => {
        const sprite = this.rooftopSprites.get(modId);
        if (!sprite) return;
        const mx = towerX + towerW / 3 * (idx + 0.5);
        const my = towerY + 4;
        const targetH = Math.min(rooftopH * 1.05, 86);
        const scale = targetH / 256;
        sprite.setPosition(mx, my).setScale(scale);
      });
      const floorGap = compact ? 5 : 8;
      const floorH = (towerBodyH - floorGap * 4) / 3;
      const floorIds = ["floor-3", "floor-2", "floor-1"];
      floorIds.forEach((id, idx) => {
        const vis = this.slotVisuals.get(id);
        if (!vis) return;
        const fx = towerX + 16;
        const fw = towerW - 32;
        const fy = towerY + floorGap + idx * (floorH + floorGap);
        vis.rect.setTo(fx, fy, fw, floorH);
        vis.hitZone.setPosition(fx, fy).setSize(fw, floorH);
        vis.labelText.setPosition(fx + 8, fy + 6);
        vis.statusText.setPosition(fx + fw - 8, fy + 6);
        vis.readyBadge.setPosition(fx + fw * 0.5, fy + floorH * 0.45);
      });
      const fieldX = towerX + towerW + Math.max(20, w * 0.045);
      const fieldW = Math.max(180, w - fieldX - Math.max(18, w * 0.04));
      const fieldH = Math.max(100, towerBodyH * 0.56);
      const fieldY = towerY + towerBodyH - fieldH;
      this.fieldRect.setTo(fieldX, fieldY, fieldW, fieldH);
      this.fieldTitleText.setPosition(fieldX + fieldW * 0.5, fieldY - 8);
      const plotGap = compact ? 10 : 16;
      const plotW = (fieldW - plotGap) / 2;
      const plotIds = ["plot-1", "plot-2"];
      plotIds.forEach((id, idx) => {
        const vis = this.slotVisuals.get(id);
        if (!vis) return;
        const px = fieldX + idx * (plotW + plotGap);
        const py = fieldY;
        vis.rect.setTo(px, py, plotW, fieldH);
        vis.hitZone.setPosition(px, py).setSize(plotW, fieldH);
        vis.labelText.setPosition(px + 8, py + 6);
        vis.statusText.setPosition(px + plotW - 8, py + 6);
        vis.readyBadge.setPosition(px + plotW * 0.5, py + fieldH * 0.42);
      });
    }
    syncFromState(snap) {
      if (!this.worldGraphics) return;
      let anyModule = false;
      ["solar", "rainwater", "classroom"].forEach((modId) => {
        const sprite = this.rooftopSprites.get(modId);
        const unlocked = snap.unlockedModules.includes(modId);
        if (unlocked) anyModule = true;
        sprite?.setVisible(unlocked);
      });
      this.rooftopLabel.setVisible(!anyModule);
      for (const slot of snap.slots) {
        const vis = this.slotVisuals.get(slot.id);
        if (!vis) continue;
        const r = vis.rect;
        if (!slot.unlocked) {
          vis.cropSprite.setVisible(false);
          vis.readyBadge.setVisible(false);
          vis.statusText.setText(`LOCKED (${slot.unlockCost}c)`).setColor("#f59e0b");
          continue;
        }
        if (slot.cropId) {
          const crop = CROPS[slot.cropId];
          if (vis.cropSprite.texture.key !== crop.spriteKey) {
            vis.cropSprite.setTexture(crop.spriteKey);
          }
          const maxSpriteH = r.height * (slot.type === "indoor" ? 0.68 : 0.72);
          const growthScale = 0.42 + 0.58 * slot.growth;
          const baseScale = Math.min(maxSpriteH / 256, r.width * 0.68 / 256);
          vis.cropSprite.setVisible(true).setPosition(r.centerX, r.bottom - (slot.type === "indoor" ? 8 : 12)).setScale(baseScale * growthScale);
          const pct = Math.round(slot.growth * 100);
          if (slot.type === "indoor") {
            const kw = Math.round(crop.baseKwIndoor * SPECTRUMS[slot.spectrum].kwMult);
            vis.statusText.setText(`${crop.shortName} ${pct}% \u2022 ${kw}kW`).setColor(slot.isMismatch ? "#fbbf24" : "#a7f3d0");
          } else {
            vis.statusText.setText(`${crop.shortName} ${pct}% \u2022 0kW Sun`).setColor(slot.isMismatch ? "#fbbf24" : "#fde68a");
          }
          vis.readyBadge.setVisible(slot.growth >= 1);
        } else {
          vis.cropSprite.setVisible(false);
          vis.readyBadge.setVisible(false);
          vis.statusText.setText(slot.type === "indoor" ? `Empty \u2022 Pump ${Math.round(slot.pumpHealth)}%` : "Empty \u2022 Sunlit Soil").setColor("#99cbd4");
        }
      }
      this.drawArchitecture(snap);
    }
    drawArchitecture(snap) {
      const g = this.worldGraphics;
      g.clear();
      const tr = this.towerRect;
      const rr = this.rooftopRect;
      const fr = this.fieldRect;
      g.fillStyle(16707722, 0.08);
      g.beginPath();
      g.moveTo(this.scale.width * 0.96, 0);
      g.lineTo(this.scale.width * 0.72, 0);
      g.lineTo(fr.x - 10, fr.bottom);
      g.lineTo(fr.right + 16, fr.bottom);
      g.closePath();
      g.fillPath();
      g.fillStyle(465446, 0.55);
      g.fillRoundedRect(rr.x, rr.y, rr.width, rr.height, { tl: 12, tr: 12, bl: 0, br: 0 });
      g.lineStyle(2, 3462041, 0.6);
      g.strokeRoundedRect(rr.x, rr.y, rr.width, rr.height, { tl: 12, tr: 12, bl: 0, br: 0 });
      g.fillStyle(399396, 0.82);
      g.fillRoundedRect(tr.x, tr.y, tr.width, tr.height, { tl: 0, tr: 0, bl: 10, br: 10 });
      g.lineStyle(3, snap.isBrownout ? 15680580 : 2282478, 0.85);
      g.strokeRoundedRect(tr.x, tr.y, tr.width, tr.height, { tl: 0, tr: 0, bl: 10, br: 10 });
      g.fillStyle(1096065, 0.85);
      g.fillRect(tr.x + 5, tr.y + 4, 6, tr.height - 8);
      g.fillRect(tr.right - 11, tr.y + 4, 6, tr.height - 8);
      for (const slot of snap.slots) {
        const vis = this.slotVisuals.get(slot.id);
        if (!vis) continue;
        const r = vis.rect;
        const selected = snap.selectedSlotId === slot.id;
        if (slot.type === "indoor") {
          this.drawIndoorFloor(g, slot, r, selected, snap.isBrownout);
        } else {
          this.drawOutdoorPlot(g, slot, r, selected);
        }
      }
    }
    drawIndoorFloor(g, slot, r, selected, isBrownout) {
      g.fillStyle(slot.unlocked ? 730421 : 332058, slot.unlocked ? 0.86 : 0.72);
      g.fillRoundedRect(r.x, r.y, r.width, r.height, 8);
      if (slot.unlocked) {
        const spec = SPECTRUMS[slot.spectrum];
        const ledActive = Boolean(slot.cropId);
        const ledAlpha = !ledActive ? 0.22 : slot.spectrum === "dim" ? 0.2 : isBrownout ? 0.25 : 0.75;
        g.fillStyle(spec.glowColor, ledAlpha);
        g.fillRect(r.x + 12, r.y + 2, r.width - 24, 5);
        if (ledActive) {
          g.fillStyle(spec.glowColor, slot.spectrum === "dim" ? 0.06 : 0.16);
          g.beginPath();
          g.moveTo(r.x + 14, r.y + 7);
          g.lineTo(r.right - 14, r.y + 7);
          g.lineTo(r.right - 4, r.bottom - 6);
          g.lineTo(r.x + 4, r.bottom - 6);
          g.closePath();
          g.fillPath();
        }
        g.fillStyle(1461859, 0.9);
        g.fillRect(r.x + 8, r.bottom - 9, r.width - 16, 6);
        if (slot.cropId) {
          const barW = (r.width - 16) * slot.growth;
          g.fillStyle(slot.growth >= 1 ? 3462041 : 16723603, 0.95);
          g.fillRect(r.x + 8, r.bottom - 5, barW, 4);
        }
        const pumpColor = slot.pumpHealth < 40 ? 15680580 : slot.pumpHealth < 70 ? 16096779 : 1096065;
        const pH = (r.height - 28) * (slot.pumpHealth / 100);
        g.fillStyle(988970, 0.8);
        g.fillRect(r.x + 3, r.y + 22, 4, r.height - 28);
        g.fillStyle(pumpColor, 0.95);
        g.fillRect(r.x + 3, r.bottom - 6 - pH, 4, pH);
      }
      g.lineStyle(selected ? 3 : 1.5, selected ? 3462041 : slot.unlocked ? 2282478 : 4674921, selected ? 1 : 0.45);
      g.strokeRoundedRect(r.x, r.y, r.width, r.height, 8);
    }
    drawOutdoorPlot(g, slot, r, selected) {
      g.fillStyle(1976635, 0.48);
      g.fillRoundedRect(r.x, r.y, r.width, r.height, 10);
      const soilH = Math.max(24, r.height * 0.25);
      g.fillStyle(4531993, 0.95);
      g.fillRoundedRect(r.x + 6, r.bottom - soilH - 4, r.width - 12, soilH, 6);
      g.lineStyle(2, 1096065, 0.5);
      g.strokeRoundedRect(r.x + 6, r.bottom - soilH - 4, r.width - 12, soilH, 6);
      if (slot.cropId) {
        const barW = (r.width - 16) * slot.growth;
        g.fillStyle(slot.growth >= 1 ? 3462041 : 16498468, 0.95);
        g.fillRect(r.x + 8, r.bottom - 6, barW, 4);
      }
      g.lineStyle(selected ? 3 : 1.5, selected ? 16569165 : 16096779, selected ? 1 : 0.55);
      g.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
    }
    spawnDeliveryDrone(payload) {
      const vis = this.slotVisuals.get(payload.slotId);
      const startX = vis ? vis.rect.centerX : this.towerRect.centerX;
      const startY = vis ? vis.rect.centerY : this.towerRect.centerY;
      const drone = this.add.image(startX, startY, "delivery_drone").setDepth(15).setScale(0.36);
      this.tweens.add({
        targets: drone,
        x: this.scale.width + 90,
        y: Math.max(50, startY - 90),
        duration: 1850,
        ease: "Sine.easeInOut",
        onComplete: () => drone.destroy()
      });
      const floatText = this.add.text(startX, startY - 12, `+${payload.calories} Food  +${payload.credits}c`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: payload.isMismatch ? "#fcd34d" : "#34d399",
        stroke: "#03121a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(16);
      this.tweens.add({
        targets: floatText,
        y: startY - 64,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => floatText.destroy()
      });
    }
    spawnSchoolCelebration() {
      const cx = this.towerRect.centerX;
      const cy = this.towerRect.centerY;
      for (let i = 0; i < 6; i++) {
        const badge = this.add.text(cx + import_phaser.default.Math.Between(-90, 90), cy + import_phaser.default.Math.Between(-40, 40), "+Sat", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#f9a8d4",
          stroke: "#04121c",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(16);
        this.tweens.add({
          targets: badge,
          y: badge.y - 68,
          alpha: 0,
          duration: 1200 + i * 110,
          ease: "Quad.easeOut",
          onComplete: () => badge.destroy()
        });
      }
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.pulseTime += dt;
      this.sim.tick(dt);
      const pulseScale = 1 + Math.sin(this.pulseTime * 6) * 0.07;
      for (const vis of this.slotVisuals.values()) {
        if (vis.readyBadge.visible) {
          vis.readyBadge.setScale(pulseScale);
        }
      }
      this.mistTimer += dt;
      if (this.mistTimer >= 0.14) {
        this.mistTimer = 0;
        for (const slot of this.sim.slots) {
          if (slot.type === "indoor" && slot.unlocked && slot.cropId && slot.growth < 1) {
            const vis = this.slotVisuals.get(slot.id);
            if (vis && this.mistParticles.length < 48) {
              this.mistParticles.push({
                x: vis.rect.x + 18 + Math.random() * (vis.rect.width - 36),
                y: vis.rect.bottom - 16,
                vx: (Math.random() - 0.5) * 14,
                vy: -16 - Math.random() * 14,
                alpha: 0.72,
                size: 2.5 + Math.random() * 2.5,
                color: 3462041
              });
            }
          }
        }
      }
      this.fxGraphics.clear();
      for (let i = this.mistParticles.length - 1; i >= 0; i--) {
        const p = this.mistParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= dt * 0.75;
        if (p.alpha <= 0) {
          this.mistParticles.splice(i, 1);
          continue;
        }
        this.fxGraphics.fillStyle(p.color, p.alpha);
        this.fxGraphics.fillCircle(p.x, p.y, p.size);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/simulation.ts
  var Simulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    speedMultiplier = 1;
    elapsedSeconds = 0;
    scenarioIndex = 0;
    endlessMode = false;
    score = 0;
    lives = 3;
    foodSecurity = 0;
    satisfaction = 52;
    credits = 120;
    deliveriesCompleted = 0;
    schoolVisitCooldown = 0;
    selectedSlotId = "floor-1";
    tutorialStep = 0;
    // 0..3 active, 4 = done
    slots = [];
    unlockedModules = [];
    gridSpike = {
      active: false,
      timeRemaining: 0,
      capacityDropKw: 20,
      batteryBoostRemaining: 0
    };
    seenConcepts = /* @__PURE__ */ new Set();
    nextGridSpikeTimer = 42;
    waterHistory = [95];
    maintConceptTriggered = false;
    rooftopConceptTriggered = false;
    constructor() {
      super();
      this.resetRun("title");
    }
    resetRun(initialScreen = "playing") {
      this.screen = initialScreen;
      this.paused = false;
      this.speedMultiplier = 1;
      this.elapsedSeconds = 0;
      this.scenarioIndex = 0;
      this.endlessMode = false;
      this.score = 0;
      this.lives = 3;
      this.foodSecurity = 0;
      this.satisfaction = 52;
      this.credits = 120;
      this.deliveriesCompleted = 0;
      this.schoolVisitCooldown = 0;
      this.selectedSlotId = "floor-1";
      this.tutorialStep = 0;
      this.unlockedModules = [];
      this.waterHistory = [95];
      this.seenConcepts.clear();
      this.maintConceptTriggered = false;
      this.rooftopConceptTriggered = false;
      this.nextGridSpikeTimer = 42;
      this.gridSpike = {
        active: false,
        timeRemaining: 0,
        capacityDropKw: 20,
        batteryBoostRemaining: 0
      };
      this.slots = [
        {
          id: "floor-1",
          label: "Indoor Floor 1",
          type: "indoor",
          unlocked: true,
          unlockCost: 0,
          cropId: null,
          growth: 0,
          spectrum: "standard",
          ecoUnlocked: false,
          pumpHealth: 100,
          isMismatch: false
        },
        {
          id: "floor-2",
          label: "Indoor Floor 2",
          type: "indoor",
          unlocked: true,
          unlockCost: 0,
          cropId: null,
          growth: 0,
          spectrum: "standard",
          ecoUnlocked: false,
          pumpHealth: 100,
          isMismatch: false
        },
        {
          id: "floor-3",
          label: "Indoor Floor 3",
          type: "indoor",
          unlocked: false,
          unlockCost: 70,
          cropId: null,
          growth: 0,
          spectrum: "standard",
          ecoUnlocked: false,
          pumpHealth: 100,
          isMismatch: false
        },
        {
          id: "plot-1",
          label: "Sunlit Plot A",
          type: "outdoor",
          unlocked: true,
          unlockCost: 0,
          cropId: null,
          growth: 0,
          spectrum: "standard",
          ecoUnlocked: false,
          pumpHealth: 100,
          isMismatch: false
        },
        {
          id: "plot-2",
          label: "Sunlit Plot B",
          type: "outdoor",
          unlocked: true,
          unlockCost: 0,
          cropId: null,
          growth: 0,
          spectrum: "standard",
          ecoUnlocked: false,
          pumpHealth: 100,
          isMismatch: false
        }
      ];
      this.emitState();
    }
    startGame() {
      if (this.screen === "playing") return;
      this.resetRun("playing");
      this.emit("toast", { text: "Welcome to Neon Harvest Tower! Follow Step 1 to begin.", tone: "emerald" });
      this.emitState();
    }
    getCurrentScenario() {
      return SCENARIOS[Math.min(this.scenarioIndex, SCENARIOS.length - 1)];
    }
    getGridCapacityKw() {
      let cap = 48;
      if (this.unlockedModules.includes("solar")) {
        cap += 22;
      }
      if (this.gridSpike.active) {
        cap -= this.gridSpike.capacityDropKw;
      }
      if (this.gridSpike.batteryBoostRemaining > 0) {
        cap += 24;
      }
      return Math.max(16, cap);
    }
    getLedLoadKw() {
      let total = 0;
      for (const slot of this.slots) {
        if (slot.type === "indoor" && slot.unlocked && slot.cropId) {
          const crop = CROPS[slot.cropId];
          const spec = SPECTRUMS[slot.spectrum];
          total += Math.round(crop.baseKwIndoor * spec.kwMult);
        }
      }
      return total;
    }
    isBrownout() {
      return this.getLedLoadKw() > this.getGridCapacityKw();
    }
    getWaterSavedPct() {
      let sum = 0;
      let count = 0;
      for (const slot of this.slots) {
        if (slot.cropId) {
          const crop = CROPS[slot.cropId];
          sum += slot.type === "indoor" ? crop.waterSavedPctIndoor : crop.waterSavedPctOutdoor;
          count++;
        }
      }
      let avg = count > 0 ? sum / count : this.waterHistory.reduce((a, b) => a + b, 0) / Math.max(1, this.waterHistory.length);
      if (this.unlockedModules.includes("rainwater")) {
        avg = Math.min(98, avg + 12);
      }
      return Math.round(Math.max(30, Math.min(98, avg)));
    }
    selectSlot(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot) return;
      this.selectedSlotId = slotId;
      this.emitState();
    }
    unlockSlot(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || slot.unlocked) return false;
      if (this.credits < slot.unlockCost) {
        this.emit("toast", { text: `Need ${slot.unlockCost} Credits to unlock ${slot.label}.`, tone: "warn" });
        return false;
      }
      this.credits -= slot.unlockCost;
      slot.unlocked = true;
      this.emit("toast", { text: `${slot.label} unlocked! More vertical growing space!`, tone: "emerald" });
      this.emit("sfx", "upgrade");
      this.emitState();
      return true;
    }
    plantCrop(slotId, cropId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || !slot.unlocked) return false;
      if (slot.cropId) {
        this.emit("toast", { text: `${slot.label} already has a crop growing.`, tone: "warn" });
        return false;
      }
      const crop = CROPS[cropId];
      if (this.credits < crop.plantCost) {
        this.emit("toast", { text: `Not enough Credits (${crop.plantCost}c needed).`, tone: "warn" });
        return false;
      }
      this.credits -= crop.plantCost;
      slot.cropId = cropId;
      slot.growth = 0;
      slot.isMismatch = crop.idealSystem !== slot.type;
      this.emit("sfx", "plant");
      this.emit("planted", { slotId, cropId, isMismatch: slot.isMismatch });
      if (slot.isMismatch) {
        this.emit("toast", {
          text: slot.type === "indoor" ? `Heads up! ${crop.name} needs huge LED power indoors (${crop.baseKwIndoor} kW). Try it in a Sunlit Plot!` : `Heads up! ${crop.name} uses way more water outdoors. Try it inside the Aeroponic Tower!`,
          tone: "warn"
        });
        this.triggerConceptOnce("wrong_system");
      } else if (slot.type === "indoor") {
        this.triggerConceptOnce("aeroponics");
      } else {
        this.triggerConceptOnce("grains_sunlight");
      }
      if (this.tutorialStep === 0 && slot.type === "indoor" && !slot.isMismatch) {
        this.tutorialStep = 1;
      } else if (this.tutorialStep === 1 && slot.type === "outdoor" && !slot.isMismatch) {
        this.tutorialStep = 2;
      }
      this.emitState();
      return true;
    }
    setSpectrum(slotId, spectrum) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || slot.type !== "indoor" || !slot.unlocked) return false;
      if (spectrum === "eco" && !slot.ecoUnlocked) {
        const cost = SPECTRUMS.eco.upgradeCost;
        if (this.credits < cost) {
          this.emit("toast", { text: `Need ${cost} Credits to install Eco-Tuned LEDs.`, tone: "warn" });
          return false;
        }
        this.credits -= cost;
        slot.ecoUnlocked = true;
        this.emit("sfx", "upgrade");
        this.emit("toast", { text: `Eco-Tuned LEDs installed on ${slot.label}! -28% kW power!`, tone: "emerald" });
      } else {
        this.emit("sfx", "click");
      }
      slot.spectrum = spectrum;
      this.triggerConceptOnce("led_spectrum");
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      this.emitState();
      return true;
    }
    dimAllIndoorFloors() {
      let changed = false;
      for (const slot of this.slots) {
        if (slot.type === "indoor" && slot.unlocked && slot.cropId && slot.spectrum !== "dim") {
          slot.spectrum = "dim";
          changed = true;
        }
      }
      if (changed) {
        this.emit("sfx", "click");
        this.emit("toast", { text: "Tower LEDs dimmed to protect the city power grid!", tone: "emerald" });
        this.emitState();
      }
    }
    activateBatteryBoost() {
      const cost = 20;
      if (this.credits < cost) {
        this.emit("toast", { text: `Need ${cost} Credits for Emergency Battery Boost.`, tone: "warn" });
        return false;
      }
      this.credits -= cost;
      this.gridSpike.batteryBoostRemaining = 14;
      this.emit("sfx", "upgrade");
      this.emit("toast", { text: "Backup Battery online! +24 kW capacity for 14s.", tone: "emerald" });
      this.emitState();
      return true;
    }
    tuneUpSlot(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || slot.type !== "indoor" || !slot.unlocked) return false;
      const cost = 12;
      if (slot.pumpHealth >= 98) {
        this.emit("toast", { text: `${slot.label} pumps are already at peak condition.`, tone: "emerald" });
        return false;
      }
      if (this.credits < cost) {
        this.emit("toast", { text: `Need ${cost} Credits for Pump Tune-Up.`, tone: "warn" });
        return false;
      }
      const wasPreventative = slot.pumpHealth >= 40;
      this.credits -= cost;
      slot.pumpHealth = 100;
      this.emit("sfx", "maint");
      if (wasPreventative) {
        this.satisfaction = Math.min(100, this.satisfaction + 2);
        this.score += 15;
        this.emit("toast", { text: `Preventative Tune-Up complete on ${slot.label}! +2% Satisfaction.`, tone: "emerald" });
      } else {
        this.emit("toast", { text: `${slot.label} misting pumps repaired to 100%!`, tone: "emerald" });
      }
      this.emitState();
      return true;
    }
    harvestSlot(slotId) {
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot || !slot.cropId || slot.growth < 1) return false;
      const crop = CROPS[slot.cropId];
      const classroomMult = this.unlockedModules.includes("classroom") ? 1.2 : 1;
      const mismatchMult = slot.isMismatch ? 0.5 : 1;
      const calories = Math.round(crop.caloriesYield * mismatchMult * classroomMult);
      const creditsEarned = Math.round(crop.creditsYield * mismatchMult * classroomMult);
      const satGain = slot.isMismatch ? 0 : crop.satisfactionBonus;
      this.foodSecurity += calories;
      this.credits += creditsEarned;
      this.satisfaction = Math.min(100, this.satisfaction + satGain);
      this.deliveriesCompleted += 1;
      this.score += calories + creditsEarned;
      const waterPct = slot.type === "indoor" ? crop.waterSavedPctIndoor : crop.waterSavedPctOutdoor;
      this.waterHistory.push(waterPct);
      if (this.waterHistory.length > 8) this.waterHistory.shift();
      const harvestedCropId = slot.cropId;
      const wasMismatch = slot.isMismatch;
      slot.cropId = null;
      slot.growth = 0;
      slot.isMismatch = false;
      if (this.tutorialStep === 2 || this.tutorialStep === 3) {
        this.tutorialStep = 4;
      }
      this.emit("sfx", "harvest");
      this.emit("harvested", {
        slotId,
        cropId: harvestedCropId,
        calories,
        credits: creditsEarned,
        isMismatch: wasMismatch
      });
      this.emit("toast", {
        text: `Drone delivered ${crop.shortName}! +${calories} Food \u2022 +${creditsEarned} Credits`,
        tone: wasMismatch ? "warn" : "emerald"
      });
      this.checkMilestones();
      this.emitState();
      return true;
    }
    hostSchoolVisit() {
      if (this.schoolVisitCooldown > 0) {
        this.emit("toast", {
          text: `Next School Visit ready in ${Math.ceil(this.schoolVisitCooldown)}s.`,
          tone: "warn"
        });
        return false;
      }
      const cost = 20;
      if (this.credits < cost) {
        this.emit("toast", { text: `Need ${cost} Credits to host a School Visit.`, tone: "warn" });
        return false;
      }
      this.credits -= cost;
      this.satisfaction = Math.min(100, this.satisfaction + 12);
      this.score += 45;
      this.schoolVisitCooldown = this.unlockedModules.includes("classroom") ? 18 : 26;
      this.emit("sfx", "upgrade");
      this.emit("schoolVisit");
      this.emit("toast", { text: "Students toured the glass tower! +12% District Satisfaction!", tone: "magenta" });
      this.triggerConceptOnce("school_visit");
      this.checkMilestones();
      this.emitState();
      return true;
    }
    installRooftopModule(moduleId) {
      if (this.unlockedModules.includes(moduleId)) return false;
      const def = ROOFTOP_MODULES[moduleId];
      if (this.satisfaction < def.requiredSatisfaction) {
        this.emit("toast", {
          text: `Reach ${def.requiredSatisfaction}% Satisfaction (host School Visits!) to unlock ${def.name}.`,
          tone: "warn"
        });
        return false;
      }
      if (this.credits < def.cost) {
        this.emit("toast", { text: `Need ${def.cost} Credits to install ${def.name}.`, tone: "warn" });
        return false;
      }
      this.credits -= def.cost;
      this.unlockedModules.push(moduleId);
      this.score += 120;
      this.emit("sfx", "upgrade");
      this.emit("toast", { text: `Installed ${def.name} on the Tower Roof!`, tone: "emerald" });
      this.checkMilestones();
      this.emitState();
      return true;
    }
    skipTutorial() {
      this.tutorialStep = 4;
      this.emitState();
    }
    triggerGridSpike() {
      if (this.gridSpike.active) return;
      this.gridSpike.active = true;
      this.gridSpike.timeRemaining = 16;
      this.gridSpike.capacityDropKw = 20;
      this.emit("sfx", "alert");
      this.emit("gridSpikeStarted");
      this.emit("toast", { text: "GRID SPIKE! City power capacity dropped by 20 kW!", tone: "warn" });
      this.triggerConceptOnce("grid_spike");
      this.emitState();
    }
    tick(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(0.25, Math.max(0, dtSeconds)) * this.speedMultiplier;
      if (dt <= 0) return;
      this.elapsedSeconds += dt;
      if (this.schoolVisitCooldown > 0) {
        this.schoolVisitCooldown = Math.max(0, this.schoolVisitCooldown - dt);
      }
      if (this.gridSpike.batteryBoostRemaining > 0) {
        this.gridSpike.batteryBoostRemaining = Math.max(0, this.gridSpike.batteryBoostRemaining - dt);
      }
      if (this.gridSpike.active) {
        this.gridSpike.timeRemaining -= dt;
        if (this.gridSpike.timeRemaining <= 0) {
          this.gridSpike.active = false;
          this.gridSpike.timeRemaining = 0;
          this.nextGridSpikeTimer = 38;
          this.emit("toast", { text: "Grid Spike cleared! Normal power capacity restored.", tone: "emerald" });
          for (const slot of this.slots) {
            if (slot.type === "indoor" && slot.spectrum === "dim") {
              slot.spectrum = slot.ecoUnlocked ? "eco" : "standard";
            }
          }
        }
      } else if (this.scenarioIndex >= 1 || this.elapsedSeconds > 40) {
        this.nextGridSpikeTimer -= dt;
        if (this.nextGridSpikeTimer <= 0 && this.getLedLoadKw() > 0) {
          this.triggerGridSpike();
        }
      }
      const brownout = this.isBrownout();
      const rainwaterMult = this.unlockedModules.includes("rainwater") ? 0.65 : 1;
      for (const slot of this.slots) {
        if (!slot.unlocked || !slot.cropId) continue;
        const crop = CROPS[slot.cropId];
        let rate = 1 / crop.growSeconds;
        if (slot.type === "indoor") {
          const spec = SPECTRUMS[slot.spectrum];
          rate *= spec.speedMult;
          if (slot.growth < 1) {
            slot.pumpHealth = Math.max(10, slot.pumpHealth - dt * 1.45 * rainwaterMult);
            if (slot.pumpHealth < 55 && !this.maintConceptTriggered) {
              this.maintConceptTriggered = true;
              this.triggerConceptOnce("maintenance");
            }
          }
          if (slot.pumpHealth < 40) {
            rate *= 0.55;
          }
          if (brownout) {
            rate *= 0.35;
          }
        }
        if (slot.isMismatch) {
          rate *= 0.72;
        }
        const prevGrowth = slot.growth;
        slot.growth = Math.min(1, slot.growth + rate * dt);
        if (prevGrowth < 1 && slot.growth >= 1) {
          this.emit("sfx", "mist");
        }
      }
      this.emitState();
    }
    triggerConceptOnce(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      this.emit("conceptTriggered", conceptId);
    }
    checkMilestones() {
      if (!this.rooftopConceptTriggered && this.satisfaction >= 60) {
        this.rooftopConceptTriggered = true;
        this.triggerConceptOnce("rooftop_modules");
      }
      if (this.endlessMode) return;
      const scenario = this.getCurrentScenario();
      const waterOk = this.getWaterSavedPct() >= scenario.minWaterSaved;
      const foodOk = this.foodSecurity >= scenario.targetFood;
      const satOk = this.satisfaction >= scenario.targetSatisfaction;
      const modOk = this.unlockedModules.length >= scenario.requiredModules;
      if (foodOk && satOk && waterOk && modOk) {
        const completed = scenario;
        if (this.scenarioIndex < SCENARIOS.length - 1) {
          this.scenarioIndex += 1;
          this.credits += 45;
          this.emit("sfx", "upgrade");
          this.emit("scenarioCleared", {
            completed,
            next: this.getCurrentScenario(),
            allDone: false
          });
        } else {
          this.endlessMode = true;
          this.score += 500;
          this.emit("sfx", "upgrade");
          this.emit("scenarioCleared", {
            completed,
            next: null,
            allDone: true
          });
        }
      }
    }
    getSnapshot() {
      const scenario = this.getCurrentScenario();
      return {
        screen: this.screen,
        paused: this.paused,
        speedMultiplier: this.speedMultiplier,
        elapsedSeconds: Number(this.elapsedSeconds.toFixed(2)),
        scenarioIndex: this.scenarioIndex,
        scenarioName: this.endlessMode ? "Endless Sustainable Hub" : scenario.name,
        endlessMode: this.endlessMode,
        score: this.score,
        lives: this.lives,
        waterSavedPct: this.getWaterSavedPct(),
        ledLoadKw: this.getLedLoadKw(),
        gridCapacityKw: this.getGridCapacityKw(),
        isBrownout: this.isBrownout(),
        foodSecurity: this.foodSecurity,
        targetFood: scenario.targetFood,
        satisfaction: Math.round(this.satisfaction),
        credits: this.credits,
        deliveriesCompleted: this.deliveriesCompleted,
        schoolVisitCooldown: Math.ceil(this.schoolVisitCooldown),
        selectedSlotId: this.selectedSlotId,
        tutorialStep: this.tutorialStep,
        slots: this.slots.map((s) => ({ ...s })),
        unlockedModules: [...this.unlockedModules],
        gridSpike: { ...this.gridSpike },
        player: {
          selectedSlotId: this.selectedSlotId,
          deliveries: this.deliveriesCompleted,
          credits: this.credits
        }
      };
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot());
    }
  };

  // src/ui/hud.ts
  var HudController = class {
    sim;
    audio;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudRoot = document.getElementById("hud-root");
    elWater = document.getElementById("hud-water");
    elPower = document.getElementById("hud-power");
    pillPower = document.getElementById("pill-power");
    elFood = document.getElementById("hud-food");
    elSat = document.getElementById("hud-sat");
    elCredits = document.getElementById("hud-credits");
    elScenario = document.getElementById("hud-scenario");
    btnSpeed = document.getElementById("btn-speed");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    spikeBanner = document.getElementById("grid-spike-banner");
    spikeText = document.getElementById("spike-banner-text");
    btnDimAll = document.getElementById("btn-dim-all");
    btnBattery = document.getElementById("btn-battery");
    tutBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-badge");
    tutText = document.getElementById("tut-text");
    btnSkipTut = document.getElementById("btn-skip-tut");
    inspName = document.getElementById("insp-name");
    inspTag = document.getElementById("insp-tag");
    inspStatus = document.getElementById("insp-status");
    inspControls = document.getElementById("insp-controls");
    rooftopCount = document.getElementById("rooftop-count");
    btnSchoolVisit = document.getElementById("btn-school-visit");
    btnRooftop = document.getElementById("btn-rooftop");
    toastArea = document.getElementById("toast-area");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalBadge = document.getElementById("modal-badge");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalActions = document.getElementById("modal-actions");
    lastInspectorSignature = "";
    modalOpen = false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindEvents();
      this.render(this.sim.getSnapshot());
    }
    bindEvents() {
      const startHandler = () => {
        this.audio.initAndUnlock();
        this.audio.play("click");
        this.sim.startGame();
      };
      this.btnStart.addEventListener("click", startHandler);
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startHandler();
        } else if (e.key === "Escape" && this.modalOpen) {
          this.closeModal();
        }
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
        this.btnSpeed.textContent = `${this.sim.speedMultiplier}x`;
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
      this.btnDimAll.addEventListener("click", () => this.sim.dimAllIndoorFloors());
      this.btnBattery.addEventListener("click", () => this.sim.activateBatteryBoost());
      this.btnSkipTut.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.skipTutorial();
      });
      this.btnSchoolVisit.addEventListener("click", () => this.sim.hostSchoolVisit());
      this.btnRooftop.addEventListener("click", () => {
        this.audio.play("click");
        this.openRooftopModal();
      });
      this.sim.on("stateChanged", (snap) => this.render(snap));
      this.sim.on("sfx", (key) => this.audio.play(key));
      this.sim.on("toast", (payload) => this.showToast(payload.text, payload.tone));
      this.sim.on("conceptTriggered", (conceptId) => this.openConceptModal(conceptId));
      this.sim.on("scenarioCleared", (data) => {
        this.openScenarioModal(data.completed.name, data.next, data.allDone);
      });
    }
    render(snap) {
      const isPlaying = snap.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", isPlaying);
      this.hudRoot.classList.toggle("hidden", !isPlaying);
      if (!isPlaying) return;
      this.elWater.textContent = `${snap.waterSavedPct}%`;
      this.elPower.textContent = `${snap.ledLoadKw} / ${snap.gridCapacityKw} kW`;
      this.pillPower.classList.toggle("danger", snap.isBrownout);
      this.pillPower.classList.toggle("warn", !snap.isBrownout && snap.ledLoadKw >= snap.gridCapacityKw * 0.8);
      this.elFood.textContent = snap.endlessMode ? `${snap.foodSecurity}` : `${snap.foodSecurity} / ${snap.targetFood}`;
      this.elSat.textContent = `${snap.satisfaction}%`;
      this.elCredits.textContent = `${snap.credits}c`;
      this.elScenario.textContent = snap.scenarioName;
      this.spikeBanner.classList.toggle("hidden", !snap.gridSpike.active);
      if (snap.gridSpike.active) {
        const secs = Math.ceil(snap.gridSpike.timeRemaining);
        this.spikeText.textContent = snap.isBrownout ? `BROWNOUT! (${secs}s) LED load exceeds grid \u2014 dim lights or use battery!` : `GRID SPIKE (${secs}s) \u2014 Capacity reduced, staying stable!`;
      }
      const showTut = snap.tutorialStep < TUTORIAL_STEPS.length && !snap.gridSpike.active;
      this.tutBanner.classList.toggle("hidden", !showTut);
      if (showTut) {
        this.tutBadge.textContent = `Step ${snap.tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
        this.tutText.textContent = TUTORIAL_STEPS[snap.tutorialStep];
      }
      this.rooftopCount.textContent = `${snap.unlockedModules.length}/3 Modules`;
      if (snap.schoolVisitCooldown > 0) {
        this.btnSchoolVisit.textContent = `School Visit (${snap.schoolVisitCooldown}s)`;
        this.btnSchoolVisit.disabled = true;
      } else {
        this.btnSchoolVisit.textContent = "School Visit (20c \u2022 +12% Sat)";
        this.btnSchoolVisit.disabled = snap.credits < 20;
      }
      const slot = snap.slots.find((s) => s.id === snap.selectedSlotId) ?? snap.slots[0];
      this.inspName.textContent = slot.label;
      this.inspTag.textContent = slot.type === "indoor" ? "Aeroponic Tower" : "Sunlit Soil Field";
      this.inspTag.className = `zone-tag ${slot.type}`;
      if (!slot.unlocked) {
        this.inspStatus.textContent = `Locked Floor \u2022 Expand for ${slot.unlockCost} Credits`;
      } else if (slot.cropId) {
        const crop = CROPS[slot.cropId];
        const pct = Math.round(slot.growth * 100);
        const pumpStr = slot.type === "indoor" ? ` \u2022 Pump ${Math.round(slot.pumpHealth)}%` : " \u2022 Free 0 kW Sunlight";
        this.inspStatus.textContent = `${crop.name} (${pct}%)${pumpStr}`;
      } else {
        this.inspStatus.textContent = slot.type === "indoor" ? `Ready to plant \u2022 Ideal: Greens, Herbs & Berries \u2022 Pump ${Math.round(slot.pumpHealth)}%` : "Ready to plant \u2022 Ideal: Golden Wheat & Sunlit Rice (0 kW LED)";
      }
      const readyFlag = slot.cropId && slot.growth >= 1 ? "1" : "0";
      const lowPumpFlag = slot.pumpHealth < 90 ? "1" : "0";
      const sig = `${slot.id}|${slot.unlocked}|${slot.cropId}|${readyFlag}|${slot.spectrum}|${slot.ecoUnlocked}|${lowPumpFlag}|${snap.credits >= 15}`;
      if (sig !== this.lastInspectorSignature) {
        this.lastInspectorSignature = sig;
        this.rebuildInspectorControls(slot, snap);
      }
    }
    rebuildInspectorControls(slot, snap) {
      this.inspControls.innerHTML = "";
      if (!slot.unlocked) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = `Unlock ${slot.label} (${slot.unlockCost}c)`;
        btn.addEventListener("click", () => this.sim.unlockSlot(slot.id));
        this.inspControls.appendChild(btn);
        return;
      }
      if (!slot.cropId) {
        for (const cropId of CROP_ORDER) {
          const crop = CROPS[cropId];
          const isIdeal = crop.idealSystem === slot.type;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `crop-btn ${isIdeal ? "ideal" : "mismatch"}`;
          const powerNote = slot.type === "indoor" ? `${crop.baseKwIndoor}kW` : "0kW Sun";
          btn.innerHTML = `
          <img src="${crop.spritePath}" alt="${crop.shortName}">
          <span>
            <span class="c-name">${crop.shortName} (${crop.plantCost}c)</span>
            <span class="c-meta">${isIdeal ? "Ideal" : "Mismatch"} \u2022 ${powerNote}</span>
          </span>
        `;
          btn.addEventListener("click", () => this.sim.plantCrop(slot.id, cropId));
          this.inspControls.appendChild(btn);
        }
        return;
      }
      if (slot.growth >= 1) {
        const harvestBtn = document.createElement("button");
        harvestBtn.type = "button";
        harvestBtn.className = "action-btn";
        harvestBtn.textContent = "Harvest & Drone Deliver!";
        harvestBtn.addEventListener("click", () => this.sim.harvestSlot(slot.id));
        this.inspControls.appendChild(harvestBtn);
      }
      if (slot.type === "indoor") {
        const specOrder = ["standard", "eco", "turbo", "dim"];
        for (const specId of specOrder) {
          const spec = SPECTRUMS[specId];
          const btn = document.createElement("button");
          btn.type = "button";
          const isActive = slot.spectrum === specId;
          btn.className = `action-btn secondary ${isActive ? "active-spec" : ""}`;
          if (specId === "eco" && !slot.ecoUnlocked) {
            btn.textContent = `Upgrade Eco LED (${spec.upgradeCost}c)`;
          } else {
            btn.textContent = spec.shortName;
          }
          btn.addEventListener("click", () => this.sim.setSpectrum(slot.id, specId));
          this.inspControls.appendChild(btn);
        }
        const maintBtn = document.createElement("button");
        maintBtn.type = "button";
        maintBtn.className = slot.pumpHealth < 55 ? "action-btn amber" : "action-btn secondary";
        maintBtn.textContent = `Pump Tune-Up (12c)`;
        maintBtn.addEventListener("click", () => this.sim.tuneUpSlot(slot.id));
        this.inspControls.appendChild(maintBtn);
      } else if (slot.growth < 1) {
        const note = document.createElement("span");
        note.className = "inspector-sub";
        note.textContent = `Growing naturally in free outdoor sunlight (0 kW electricity).`;
        this.inspControls.appendChild(note);
      }
      const otherHint = document.createElement("button");
      otherHint.type = "button";
      otherHint.className = "action-btn secondary";
      const nextIdx = (snap.slots.findIndex((s) => s.id === slot.id) + 1) % snap.slots.length;
      otherHint.textContent = `Next Zone \u2192`;
      otherHint.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.selectSlot(snap.slots[nextIdx].id);
      });
      this.inspControls.appendChild(otherHint);
    }
    openConceptModal(conceptId) {
      const def = CONCEPTS[conceptId];
      this.openModal(
        def.badge,
        def.title,
        `<p>${def.explanation}</p><div class="real-world-box"><strong>Real-World Connection:</strong> ${def.realWorld}</div>`,
        [{ label: "Got It!", primary: true, onClick: () => this.closeModal() }]
      );
    }
    openGlossaryModal() {
      const itemsHtml = Object.values(CONCEPTS).map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.title}</h4>
          <p>${c.explanation}</p>
        </div>`
      ).join("");
      this.openModal("K\u201312 Eco-Agritech Glossary", "How Urban Vertical Farming Works", `<div class="glossary-list">${itemsHtml}</div>`, [
        { label: "Back to Tower", primary: true, onClick: () => this.closeModal() }
      ]);
    }
    openRooftopModal() {
      const snap = this.sim.getSnapshot();
      const rows = ROOFTOP_ORDER.map((modId) => {
        const def = ROOFTOP_MODULES[modId];
        const installed = snap.unlockedModules.includes(modId);
        const satMet = snap.satisfaction >= def.requiredSatisfaction;
        return `
        <div class="glossary-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <h4>${def.name} ${installed ? "(Installed)" : ""}</h4>
            <p>${def.benefitText}</p>
            <p style="font-size:12px;color:#99cbd4;margin-top:4px;">Requires ${def.requiredSatisfaction}% Satisfaction \u2022 Cost: ${def.cost} Credits</p>
          </div>
          <button class="action-btn ${installed ? "secondary" : ""}" data-install-mod="${modId}" ${installed || !satMet || snap.credits < def.cost ? "disabled" : ""}>
            ${installed ? "Active" : satMet ? `Install (${def.cost}c)` : `Need ${def.requiredSatisfaction}% Sat`}
          </button>
        </div>`;
      }).join("");
      this.openModal("Rooftop Sustainability Bay", "Unlock Clean-Tech Rooftop Modules", `<div class="glossary-list">${rows}</div>`, [
        { label: "Close", primary: true, onClick: () => this.closeModal() }
      ]);
      this.modalBody.querySelectorAll("[data-install-mod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const modId = btn.dataset.installMod;
          if (this.sim.installRooftopModule(modId)) {
            this.openRooftopModal();
          }
        });
      });
    }
    openScenarioModal(completedName, next, allDone) {
      if (allDone) {
        this.openModal(
          "City Milestone Achieved!",
          "Zero-Runoff Food Hub Complete!",
          `<p>Amazing work, Urban Agritech Planner! You balanced neon LED energy math, saved water with aeroponics, grew sunlit staple grains, and rallied your community.</p>
         <div class="real-world-box"><strong>Continue Playing:</strong> Endless Mode is now unlocked so you can keep expanding your tower and experimenting!</div>`,
          [
            { label: "Play Endless Mode", primary: true, onClick: () => this.closeModal() },
            {
              label: "Restart Scenario 1",
              primary: false,
              onClick: () => {
                this.closeModal();
                this.sim.resetRun("playing");
              }
            }
          ]
        );
      } else {
        this.openModal(
          "Stage Complete! +45 Credits",
          `${completedName} Cleared!`,
          `<p>Next up: <strong>${next?.name}</strong></p><p>${next?.description}</p>`,
          [{ label: "Continue!", primary: true, onClick: () => this.closeModal() }]
        );
      }
    }
    openModal(badge, title, bodyHtml, buttons) {
      this.modalOpen = true;
      this.sim.paused = true;
      this.modalBadge.textContent = badge;
      this.modalTitle.textContent = title;
      this.modalBody.innerHTML = bodyHtml;
      this.modalActions.innerHTML = "";
      for (const b of buttons) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = b.primary ? "action-btn" : "action-btn secondary";
        el.textContent = b.label;
        el.addEventListener("click", () => {
          this.audio.play("click");
          b.onClick();
        });
        this.modalActions.appendChild(el);
      }
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      this.sim.paused = false;
    }
    showToast(text, tone = "emerald") {
      const el = document.createElement("div");
      el.className = `toast-msg ${tone}`;
      el.textContent = text;
      this.toastArea.appendChild(el);
      window.setTimeout(() => {
        el.remove();
      }, 3600);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new Simulation();
    const audio = new GameAudio();
    const towerScene = new TowerScene();
    towerScene.setSimulation(sim);
    new HudController(sim, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#06141d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [towerScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          sim.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.paused = false;
        });
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.tick(dt);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        sim.startGame();
      },
      selectSlot(slotId) {
        sim.selectSlot(slotId);
      },
      plantCrop(slotId, cropId) {
        return sim.plantCrop(slotId, cropId);
      },
      harvestSlot(slotId) {
        return sim.harvestSlot(slotId);
      },
      setSpectrum(slotId, spectrum) {
        return sim.setSpectrum(slotId, spectrum);
      },
      tuneUpSlot(slotId) {
        return sim.tuneUpSlot(slotId);
      },
      triggerGridSpikeForTest() {
        sim.triggerGridSpike();
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUhScjFmMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NmeC50cyIsICIuLi9zcmMvc2NlbmVzL1Rvd2VyU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvZ2FtZURhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL2h1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpby9zZngnO1xuaW1wb3J0IHsgVG93ZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Rvd2VyU2NlbmUnO1xuaW1wb3J0IHsgU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSB3aXRoIGZhbGxiYWNrIGZvbnQgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IFNpbXVsYXRpb24oKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIGNvbnN0IHRvd2VyU2NlbmUgPSBuZXcgVG93ZXJTY2VuZSgpO1xuICB0b3dlclNjZW5lLnNldFNpbXVsYXRpb24oc2ltKTtcblxuICAvLyBJbml0aWFsaXplIEhVRCBvdmVybGF5XG4gIG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MTQxZCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3Rvd2VyU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXZlbnQpID0+IHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS50aWNrKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RTbG90KHNsb3RJZDogc3RyaW5nKSB7XG4gICAgICBzaW0uc2VsZWN0U2xvdChzbG90SWQpO1xuICAgIH0sXG4gICAgcGxhbnRDcm9wKHNsb3RJZCwgY3JvcElkKSB7XG4gICAgICByZXR1cm4gc2ltLnBsYW50Q3JvcChzbG90SWQsIGNyb3BJZCk7XG4gICAgfSxcbiAgICBoYXJ2ZXN0U2xvdChzbG90SWQ6IHN0cmluZykge1xuICAgICAgcmV0dXJuIHNpbS5oYXJ2ZXN0U2xvdChzbG90SWQpO1xuICAgIH0sXG4gICAgc2V0U3BlY3RydW0oc2xvdElkLCBzcGVjdHJ1bSkge1xuICAgICAgcmV0dXJuIHNpbS5zZXRTcGVjdHJ1bShzbG90SWQsIHNwZWN0cnVtKTtcbiAgICB9LFxuICAgIHR1bmVVcFNsb3Qoc2xvdElkOiBzdHJpbmcpIHtcbiAgICAgIHJldHVybiBzaW0udHVuZVVwU2xvdChzbG90SWQpO1xuICAgIH0sXG4gICAgdHJpZ2dlckdyaWRTcGlrZUZvclRlc3QoKSB7XG4gICAgICBzaW0udHJpZ2dlckdyaWRTcGlrZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbmVvbl9oYXJ2ZXN0X3Rvd2VyX211dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICAgIHBsYW50OiAnYXNzZXRzL2F1ZGlvL3BsYW50LndhdicsXG4gICAgICAgIGhhcnZlc3Q6ICdhc3NldHMvYXVkaW8vaGFydmVzdC53YXYnLFxuICAgICAgICBtaXN0OiAnYXNzZXRzL2F1ZGlvL21pc3Qud2F2JyxcbiAgICAgICAgdXBncmFkZTogJ2Fzc2V0cy9hdWRpby91cGdyYWRlLndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0LndhdicsXG4gICAgICAgIGRlbGl2ZXJ5OiAnYXNzZXRzL2F1ZGlvL2RlbGl2ZXJ5LndhdicsXG4gICAgICAgIG1haW50OiAnYXNzZXRzL2F1ZGlvL21haW50LndhdicsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6ICdjbGljaycgfCAncGxhbnQnIHwgJ2hhcnZlc3QnIHwgJ21pc3QnIHwgJ3VwZ3JhZGUnIHwgJ2FsZXJ0JyB8ICdkZWxpdmVyeScgfCAnbWFpbnQnKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDMwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDUk9QUywgUk9PRlRPUF9NT0RVTEVTLCBTUEVDVFJVTVMgfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB0eXBlIHsgSGFydmVzdEV2ZW50UGF5bG9hZCwgU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbS9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgRmFybVNsb3QsIFJvb2Z0b3BNb2R1bGVJZCwgU2ltU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNsb3RWaXN1YWwge1xuICBzbG90SWQ6IHN0cmluZztcbiAgcmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgY3JvcFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0dXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmVhZHlCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBNaXN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVG93ZXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmxkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbG90VmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBTbG90VmlzdWFsPigpO1xuICBwcml2YXRlIHJvb2Z0b3BTcHJpdGVzID0gbmV3IE1hcDxSb29mdG9wTW9kdWxlSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSByb29mdG9wTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b3dlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZpZWxkVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBtaXN0UGFydGljbGVzOiBNaXN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIG1pc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcblxuICBwcml2YXRlIHRvd2VyUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoKTtcbiAgcHJpdmF0ZSByb29mdG9wUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoKTtcbiAgcHJpdmF0ZSBmaWVsZFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKCk7XG5cbiAgcHJpdmF0ZSBvblN0YXRlQ2hhbmdlZEJvdW5kPzogKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25IYXJ2ZXN0ZWRCb3VuZD86IChwYXlsb2FkOiBIYXJ2ZXN0RXZlbnRQYXlsb2FkKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU2Nob29sVmlzaXRCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUb3dlclNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTaW11bGF0aW9uKHNpbTogU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpdHlfc2t5bGluZScsICdhc3NldHMvYmFja2dyb3VuZHMvY2l0eV9za3lsaW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JvcF9sZXR0dWNlJywgJ2Fzc2V0cy9zcHJpdGVzL2Nyb3BfbGV0dHVjZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nyb3BfYmFzaWwnLCAnYXNzZXRzL3Nwcml0ZXMvY3JvcF9iYXNpbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nyb3Bfc3RyYXdiZXJyeScsICdhc3NldHMvc3ByaXRlcy9jcm9wX3N0cmF3YmVycnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcm9wX3doZWF0JywgJ2Fzc2V0cy9zcHJpdGVzL2Nyb3Bfd2hlYXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcm9wX3JpY2UnLCAnYXNzZXRzL3Nwcml0ZXMvY3JvcF9yaWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVsaXZlcnlfZHJvbmUnLCAnYXNzZXRzL3Nwcml0ZXMvZGVsaXZlcnlfZHJvbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb29mdG9wX3NvbGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3Jvb2Z0b3Bfc29sYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb29mdG9wX3JhaW53YXRlcicsICdhc3NldHMvc3ByaXRlcy9yb29mdG9wX3JhaW53YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jvb2Z0b3BfY2xhc3Nyb29tJywgJ2Fzc2V0cy9zcHJpdGVzL3Jvb2Z0b3BfY2xhc3Nyb29tLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2xvdFZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLnJvb2Z0b3BTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5taXN0UGFydGljbGVzID0gW107XG4gICAgdGhpcy5taXN0VGltZXIgPSAwO1xuICAgIHRoaXMucHVsc2VUaW1lID0gMDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaXR5X3NreWxpbmUnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMud29ybGRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIHRoaXMudG93ZXJUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FFUk9QT05JQyBHTEFTUyBUT1dFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmN2JjMCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDEyMWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmZpZWxkVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVU5MSVQgUkVHRU5FUkFUSVZFIEZJRUxEICgwIGtXKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZDM0ZCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDEyMWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnJvb2Z0b3BMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUk9PRlRPUCBNT0RVTEUgQkFZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgLy8gQ3JlYXRlIHJvb2Z0b3AgbW9kdWxlIHNwcml0ZXNcbiAgICAoWydzb2xhcicsICdyYWlud2F0ZXInLCAnY2xhc3Nyb29tJ10gYXMgUm9vZnRvcE1vZHVsZUlkW10pLmZvckVhY2goKG1vZElkKSA9PiB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgUk9PRlRPUF9NT0RVTEVTW21vZElkXS5zcHJpdGVLZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yb29mdG9wU3ByaXRlcy5zZXQobW9kSWQsIHNwcml0ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBDcmVhdGUgc2xvdCB2aXN1YWxzIGZvciBhbGwgNSBmYXJtIHNsb3RzXG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2ltLnNsb3RzKSB7XG4gICAgICBjb25zdCBjcm9wU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdjcm9wX2xldHR1Y2UnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldERlcHRoKDUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgc2xvdC5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmMGZkZmEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDEyMWMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNhN2YzZDAnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDEyMWMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAgIGNvbnN0IHJlYWR5QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnSEFSVkVTVCEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzAzMTUxMCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzM0ZDM5OScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCAxMDAsIDgwKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBjb25zdCBjdXJyZW50ID0gdGhpcy5zaW0uc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdC5pZCk7XG4gICAgICAgIGlmICghY3VycmVudCkgcmV0dXJuO1xuICAgICAgICBpZiAoIWN1cnJlbnQudW5sb2NrZWQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RTbG90KHNsb3QuaWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoY3VycmVudC5jcm9wSWQgJiYgY3VycmVudC5ncm93dGggPj0gMSkge1xuICAgICAgICAgIHRoaXMuc2ltLmhhcnZlc3RTbG90KHNsb3QuaWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdFNsb3Qoc2xvdC5pZCk7XG4gICAgICAgICAgdGhpcy5zaW0uZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNsb3RWaXN1YWxzLnNldChzbG90LmlkLCB7XG4gICAgICAgIHNsb3RJZDogc2xvdC5pZCxcbiAgICAgICAgcmVjdDogbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgpLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBjcm9wU3ByaXRlLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIHN0YXR1c1RleHQsXG4gICAgICAgIHJlYWR5QmFkZ2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQgPSAoc25hcCkgPT4gdGhpcy5zeW5jRnJvbVN0YXRlKHNuYXApO1xuICAgIHRoaXMub25IYXJ2ZXN0ZWRCb3VuZCA9IChwYXlsb2FkKSA9PiB0aGlzLnNwYXduRGVsaXZlcnlEcm9uZShwYXlsb2FkKTtcbiAgICB0aGlzLm9uU2Nob29sVmlzaXRCb3VuZCA9ICgpID0+IHRoaXMuc3Bhd25TY2hvb2xDZWxlYnJhdGlvbigpO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIHRoaXMub25TdGF0ZUNoYW5nZWRCb3VuZCk7XG4gICAgdGhpcy5zaW0ub24oJ2hhcnZlc3RlZCcsIHRoaXMub25IYXJ2ZXN0ZWRCb3VuZCk7XG4gICAgdGhpcy5zaW0ub24oJ3NjaG9vbFZpc2l0JywgdGhpcy5vblNjaG9vbFZpc2l0Qm91bmQpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIGlmICh0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQpIHRoaXMuc2ltLm9mZignc3RhdGVDaGFuZ2VkJywgdGhpcy5vblN0YXRlQ2hhbmdlZEJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uSGFydmVzdGVkQm91bmQpIHRoaXMuc2ltLm9mZignaGFydmVzdGVkJywgdGhpcy5vbkhhcnZlc3RlZEJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uU2Nob29sVmlzaXRCb3VuZCkgdGhpcy5zaW0ub2ZmKCdzY2hvb2xWaXNpdCcsIHRoaXMub25TY2hvb2xWaXNpdEJvdW5kKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0V29ybGQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc3luY0Zyb21TdGF0ZSh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRXb3JsZChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNGcm9tU3RhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFdvcmxkKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIENvdmVyLXNjYWxlIGNpdHkgc2t5bGluZVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFNhZmUgdmVydGljYWwgYmFuZCBiZXR3ZWVuIHRvcCBIVUQgYmFyIGFuZCBib3R0b20gZG9ja1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTIwIHx8IHcgPCA4NjA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gY29tcGFjdCA/IDY0IDogOTY7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gY29tcGFjdCA/IDExNiA6IDE1ODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTUwLCBoIC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKTtcblxuICAgIC8vIEdsYXNzIFRvd2VyIG9uIGxlZnQtY2VudGVyIChyb3VnaGx5IDQ2JSB3aWR0aClcbiAgICBjb25zdCB0b3dlclcgPSBNYXRoLm1pbig0NDAsIE1hdGgubWF4KDIzMCwgdyAqIDAuNDIpKTtcbiAgICBjb25zdCByb29mdG9wSCA9IE1hdGgubWF4KDQ2LCB1c2FibGVIICogMC4xNyk7XG4gICAgY29uc3QgdG93ZXJCb2R5SCA9IE1hdGgubWF4KDEyMCwgdXNhYmxlSCAtIHJvb2Z0b3BIKTtcbiAgICBjb25zdCB0b3dlclggPSBNYXRoLm1heCgxOCwgdyAqIDAuMDYpO1xuICAgIGNvbnN0IHJvb2Z0b3BZID0gdG9wTWFyZ2luO1xuICAgIGNvbnN0IHRvd2VyWSA9IHJvb2Z0b3BZICsgcm9vZnRvcEg7XG5cbiAgICB0aGlzLnJvb2Z0b3BSZWN0LnNldFRvKHRvd2VyWCwgcm9vZnRvcFksIHRvd2VyVywgcm9vZnRvcEgpO1xuICAgIHRoaXMudG93ZXJSZWN0LnNldFRvKHRvd2VyWCwgdG93ZXJZLCB0b3dlclcsIHRvd2VyQm9keUgpO1xuXG4gICAgdGhpcy50b3dlclRpdGxlVGV4dC5zZXRQb3NpdGlvbih0b3dlclggKyB0b3dlclcgKiAwLjUsIHJvb2Z0b3BZIC0gNCk7XG4gICAgdGhpcy5yb29mdG9wTGFiZWwuc2V0UG9zaXRpb24odG93ZXJYICsgdG93ZXJXICogMC41LCByb29mdG9wWSArIHJvb2Z0b3BIICogMC41KTtcblxuICAgIC8vIFBvc2l0aW9uIHJvb2Z0b3AgbW9kdWxlcyBhY3Jvc3MgdGhlIHJvb2YgYmF5XG4gICAgY29uc3QgbW9kSWRzOiBSb29mdG9wTW9kdWxlSWRbXSA9IFsnc29sYXInLCAncmFpbndhdGVyJywgJ2NsYXNzcm9vbSddO1xuICAgIG1vZElkcy5mb3JFYWNoKChtb2RJZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnJvb2Z0b3BTcHJpdGVzLmdldChtb2RJZCk7XG4gICAgICBpZiAoIXNwcml0ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgbXggPSB0b3dlclggKyAodG93ZXJXIC8gMykgKiAoaWR4ICsgMC41KTtcbiAgICAgIGNvbnN0IG15ID0gdG93ZXJZICsgNDtcbiAgICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLm1pbihyb29mdG9wSCAqIDEuMDUsIDg2KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGFyZ2V0SCAvIDI1NjtcbiAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihteCwgbXkpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9KTtcblxuICAgIC8vIEluZG9vciBGbG9vcnMgKDMgc3RhY2tlZCBmcm9tIHRvcCBmbG9vci0zIGRvd24gdG8gZmxvb3ItMSlcbiAgICBjb25zdCBmbG9vckdhcCA9IGNvbXBhY3QgPyA1IDogODtcbiAgICBjb25zdCBmbG9vckggPSAodG93ZXJCb2R5SCAtIGZsb29yR2FwICogNCkgLyAzO1xuICAgIGNvbnN0IGZsb29ySWRzID0gWydmbG9vci0zJywgJ2Zsb29yLTInLCAnZmxvb3ItMSddOyAvLyB0b3AgdG8gYm90dG9tXG4gICAgZmxvb3JJZHMuZm9yRWFjaCgoaWQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5zbG90VmlzdWFscy5nZXQoaWQpO1xuICAgICAgaWYgKCF2aXMpIHJldHVybjtcbiAgICAgIGNvbnN0IGZ4ID0gdG93ZXJYICsgMTY7XG4gICAgICBjb25zdCBmdyA9IHRvd2VyVyAtIDMyO1xuICAgICAgY29uc3QgZnkgPSB0b3dlclkgKyBmbG9vckdhcCArIGlkeCAqIChmbG9vckggKyBmbG9vckdhcCk7XG4gICAgICB2aXMucmVjdC5zZXRUbyhmeCwgZnksIGZ3LCBmbG9vckgpO1xuICAgICAgdmlzLmhpdFpvbmUuc2V0UG9zaXRpb24oZngsIGZ5KS5zZXRTaXplKGZ3LCBmbG9vckgpO1xuICAgICAgdmlzLmxhYmVsVGV4dC5zZXRQb3NpdGlvbihmeCArIDgsIGZ5ICsgNik7XG4gICAgICB2aXMuc3RhdHVzVGV4dC5zZXRQb3NpdGlvbihmeCArIGZ3IC0gOCwgZnkgKyA2KTtcbiAgICAgIHZpcy5yZWFkeUJhZGdlLnNldFBvc2l0aW9uKGZ4ICsgZncgKiAwLjUsIGZ5ICsgZmxvb3JIICogMC40NSk7XG4gICAgfSk7XG5cbiAgICAvLyBTdW5saXQgUmVnZW5lcmF0aXZlIEZpZWxkIG9uIHRoZSByaWdodCBzaWRlXG4gICAgY29uc3QgZmllbGRYID0gdG93ZXJYICsgdG93ZXJXICsgTWF0aC5tYXgoMjAsIHcgKiAwLjA0NSk7XG4gICAgY29uc3QgZmllbGRXID0gTWF0aC5tYXgoMTgwLCB3IC0gZmllbGRYIC0gTWF0aC5tYXgoMTgsIHcgKiAwLjA0KSk7XG4gICAgY29uc3QgZmllbGRIID0gTWF0aC5tYXgoMTAwLCB0b3dlckJvZHlIICogMC41Nik7XG4gICAgY29uc3QgZmllbGRZID0gdG93ZXJZICsgdG93ZXJCb2R5SCAtIGZpZWxkSDtcbiAgICB0aGlzLmZpZWxkUmVjdC5zZXRUbyhmaWVsZFgsIGZpZWxkWSwgZmllbGRXLCBmaWVsZEgpO1xuICAgIHRoaXMuZmllbGRUaXRsZVRleHQuc2V0UG9zaXRpb24oZmllbGRYICsgZmllbGRXICogMC41LCBmaWVsZFkgLSA4KTtcblxuICAgIC8vIDIgT3V0ZG9vciBQbG90cyBzaWRlLWJ5LXNpZGVcbiAgICBjb25zdCBwbG90R2FwID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3QgcGxvdFcgPSAoZmllbGRXIC0gcGxvdEdhcCkgLyAyO1xuICAgIGNvbnN0IHBsb3RJZHMgPSBbJ3Bsb3QtMScsICdwbG90LTInXTtcbiAgICBwbG90SWRzLmZvckVhY2goKGlkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc2xvdFZpc3VhbHMuZ2V0KGlkKTtcbiAgICAgIGlmICghdmlzKSByZXR1cm47XG4gICAgICBjb25zdCBweCA9IGZpZWxkWCArIGlkeCAqIChwbG90VyArIHBsb3RHYXApO1xuICAgICAgY29uc3QgcHkgPSBmaWVsZFk7XG4gICAgICB2aXMucmVjdC5zZXRUbyhweCwgcHksIHBsb3RXLCBmaWVsZEgpO1xuICAgICAgdmlzLmhpdFpvbmUuc2V0UG9zaXRpb24ocHgsIHB5KS5zZXRTaXplKHBsb3RXLCBmaWVsZEgpO1xuICAgICAgdmlzLmxhYmVsVGV4dC5zZXRQb3NpdGlvbihweCArIDgsIHB5ICsgNik7XG4gICAgICB2aXMuc3RhdHVzVGV4dC5zZXRQb3NpdGlvbihweCArIHBsb3RXIC0gOCwgcHkgKyA2KTtcbiAgICAgIHZpcy5yZWFkeUJhZGdlLnNldFBvc2l0aW9uKHB4ICsgcGxvdFcgKiAwLjUsIHB5ICsgZmllbGRIICogMC40Mik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNGcm9tU3RhdGUoc25hcDogU2ltU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmICghdGhpcy53b3JsZEdyYXBoaWNzKSByZXR1cm47XG5cbiAgICAvLyBTaG93IHVubG9ja2VkIHJvb2Z0b3AgbW9kdWxlc1xuICAgIGxldCBhbnlNb2R1bGUgPSBmYWxzZTtcbiAgICAoWydzb2xhcicsICdyYWlud2F0ZXInLCAnY2xhc3Nyb29tJ10gYXMgUm9vZnRvcE1vZHVsZUlkW10pLmZvckVhY2goKG1vZElkKSA9PiB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnJvb2Z0b3BTcHJpdGVzLmdldChtb2RJZCk7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHNuYXAudW5sb2NrZWRNb2R1bGVzLmluY2x1ZGVzKG1vZElkKTtcbiAgICAgIGlmICh1bmxvY2tlZCkgYW55TW9kdWxlID0gdHJ1ZTtcbiAgICAgIHNwcml0ZT8uc2V0VmlzaWJsZSh1bmxvY2tlZCk7XG4gICAgfSk7XG4gICAgdGhpcy5yb29mdG9wTGFiZWwuc2V0VmlzaWJsZSghYW55TW9kdWxlKTtcblxuICAgIC8vIFVwZGF0ZSBlYWNoIHNsb3Qgc3ByaXRlIGFuZCB0ZXh0XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHNuYXAuc2xvdHMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc2xvdFZpc3VhbHMuZ2V0KHNsb3QuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgciA9IHZpcy5yZWN0O1xuXG4gICAgICBpZiAoIXNsb3QudW5sb2NrZWQpIHtcbiAgICAgICAgdmlzLmNyb3BTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHZpcy5yZWFkeUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRUZXh0KGBMT0NLRUQgKCR7c2xvdC51bmxvY2tDb3N0fWMpYCkuc2V0Q29sb3IoJyNmNTllMGInKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChzbG90LmNyb3BJZCkge1xuICAgICAgICBjb25zdCBjcm9wID0gQ1JPUFNbc2xvdC5jcm9wSWRdO1xuICAgICAgICBpZiAodmlzLmNyb3BTcHJpdGUudGV4dHVyZS5rZXkgIT09IGNyb3Auc3ByaXRlS2V5KSB7XG4gICAgICAgICAgdmlzLmNyb3BTcHJpdGUuc2V0VGV4dHVyZShjcm9wLnNwcml0ZUtleSk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbWF4U3ByaXRlSCA9IHIuaGVpZ2h0ICogKHNsb3QudHlwZSA9PT0gJ2luZG9vcicgPyAwLjY4IDogMC43Mik7XG4gICAgICAgIGNvbnN0IGdyb3d0aFNjYWxlID0gMC40MiArIDAuNTggKiBzbG90Lmdyb3d0aDtcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gTWF0aC5taW4obWF4U3ByaXRlSCAvIDI1NiwgKHIud2lkdGggKiAwLjY4KSAvIDI1Nik7XG4gICAgICAgIHZpcy5jcm9wU3ByaXRlXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0UG9zaXRpb24oci5jZW50ZXJYLCByLmJvdHRvbSAtIChzbG90LnR5cGUgPT09ICdpbmRvb3InID8gOCA6IDEyKSlcbiAgICAgICAgICAuc2V0U2NhbGUoYmFzZVNjYWxlICogZ3Jvd3RoU2NhbGUpO1xuXG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoc2xvdC5ncm93dGggKiAxMDApO1xuICAgICAgICBpZiAoc2xvdC50eXBlID09PSAnaW5kb29yJykge1xuICAgICAgICAgIGNvbnN0IGt3ID0gTWF0aC5yb3VuZChjcm9wLmJhc2VLd0luZG9vciAqIFNQRUNUUlVNU1tzbG90LnNwZWN0cnVtXS5rd011bHQpO1xuICAgICAgICAgIHZpcy5zdGF0dXNUZXh0XG4gICAgICAgICAgICAuc2V0VGV4dChgJHtjcm9wLnNob3J0TmFtZX0gJHtwY3R9JSBcdTIwMjIgJHtrd31rV2ApXG4gICAgICAgICAgICAuc2V0Q29sb3Ioc2xvdC5pc01pc21hdGNoID8gJyNmYmJmMjQnIDogJyNhN2YzZDAnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2aXMuc3RhdHVzVGV4dFxuICAgICAgICAgICAgLnNldFRleHQoYCR7Y3JvcC5zaG9ydE5hbWV9ICR7cGN0fSUgXHUyMDIyIDBrVyBTdW5gKVxuICAgICAgICAgICAgLnNldENvbG9yKHNsb3QuaXNNaXNtYXRjaCA/ICcjZmJiZjI0JyA6ICcjZmRlNjhhJyk7XG4gICAgICAgIH1cbiAgICAgICAgdmlzLnJlYWR5QmFkZ2Uuc2V0VmlzaWJsZShzbG90Lmdyb3d0aCA+PSAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5jcm9wU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2aXMucmVhZHlCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdmlzLnN0YXR1c1RleHRcbiAgICAgICAgICAuc2V0VGV4dChzbG90LnR5cGUgPT09ICdpbmRvb3InID8gYEVtcHR5IFx1MjAyMiBQdW1wICR7TWF0aC5yb3VuZChzbG90LnB1bXBIZWFsdGgpfSVgIDogJ0VtcHR5IFx1MjAyMiBTdW5saXQgU29pbCcpXG4gICAgICAgICAgLnNldENvbG9yKCcjOTljYmQ0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3QXJjaGl0ZWN0dXJlKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJjaGl0ZWN0dXJlKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53b3JsZEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHRyID0gdGhpcy50b3dlclJlY3Q7XG4gICAgY29uc3QgcnIgPSB0aGlzLnJvb2Z0b3BSZWN0O1xuXG4gICAgLy8gV2FybSBnb2xkZW4gc3VubGlnaHQgcmF5cyBmYWxsaW5nIG9udG8gdGhlIHJpZ2h0LXNpZGUgb3V0ZG9vciBmaWVsZFxuICAgIGNvbnN0IGZyID0gdGhpcy5maWVsZFJlY3Q7XG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuMDgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odGhpcy5zY2FsZS53aWR0aCAqIDAuOTYsIDApO1xuICAgIGcubGluZVRvKHRoaXMuc2NhbGUud2lkdGggKiAwLjcyLCAwKTtcbiAgICBnLmxpbmVUbyhmci54IC0gMTAsIGZyLmJvdHRvbSk7XG4gICAgZy5saW5lVG8oZnIucmlnaHQgKyAxNiwgZnIuYm90dG9tKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFJvb2Z0b3AgYmF5IGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgwNzFhMjYsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJyLngsIHJyLnksIHJyLndpZHRoLCByci5oZWlnaHQsIHsgdGw6IDEyLCB0cjogMTIsIGJsOiAwLCBicjogMCB9KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM0ZDM5OSwgMC42KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJyLngsIHJyLnksIHJyLndpZHRoLCByci5oZWlnaHQsIHsgdGw6IDEyLCB0cjogMTIsIGJsOiAwLCBicjogMCB9KTtcblxuICAgIC8vIE1haW4gR2xhc3MgVG93ZXIgb3V0ZXIgc2hlbGxcbiAgICBnLmZpbGxTdHlsZSgweDA2MTgyNCwgMC44Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodHIueCwgdHIueSwgdHIud2lkdGgsIHRyLmhlaWdodCwgeyB0bDogMCwgdHI6IDAsIGJsOiAxMCwgYnI6IDEwIH0pO1xuICAgIGcubGluZVN0eWxlKDMsIHNuYXAuaXNCcm93bm91dCA/IDB4ZWY0NDQ0IDogMHgyMmQzZWUsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodHIueCwgdHIueSwgdHIud2lkdGgsIHRyLmhlaWdodCwgeyB0bDogMCwgdHI6IDAsIGJsOiAxMCwgYnI6IDEwIH0pO1xuXG4gICAgLy8gVmVydGljYWwgRW1lcmFsZCBBZXJvcG9uaWMgV2F0ZXIgUGlwZXMgb24gbGVmdCAmIHJpZ2h0IHRvd2VyIGNvbHVtbnNcbiAgICBnLmZpbGxTdHlsZSgweDEwYjk4MSwgMC44NSk7XG4gICAgZy5maWxsUmVjdCh0ci54ICsgNSwgdHIueSArIDQsIDYsIHRyLmhlaWdodCAtIDgpO1xuICAgIGcuZmlsbFJlY3QodHIucmlnaHQgLSAxMSwgdHIueSArIDQsIDYsIHRyLmhlaWdodCAtIDgpO1xuXG4gICAgLy8gRHJhdyBlYWNoIHNsb3QgaW50ZXJpb3JcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2Ygc25hcC5zbG90cykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5zbG90VmlzdWFscy5nZXQoc2xvdC5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCByID0gdmlzLnJlY3Q7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHNuYXAuc2VsZWN0ZWRTbG90SWQgPT09IHNsb3QuaWQ7XG5cbiAgICAgIGlmIChzbG90LnR5cGUgPT09ICdpbmRvb3InKSB7XG4gICAgICAgIHRoaXMuZHJhd0luZG9vckZsb29yKGcsIHNsb3QsIHIsIHNlbGVjdGVkLCBzbmFwLmlzQnJvd25vdXQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmF3T3V0ZG9vclBsb3QoZywgc2xvdCwgciwgc2VsZWN0ZWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0luZG9vckZsb29yKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBzbG90OiBGYXJtU2xvdCxcbiAgICByOiBQaGFzZXIuR2VvbS5SZWN0YW5nbGUsXG4gICAgc2VsZWN0ZWQ6IGJvb2xlYW4sXG4gICAgaXNCcm93bm91dDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICAvLyBHbGFzcyBpbnRlcmlvciBjaGFtYmVyXG4gICAgZy5maWxsU3R5bGUoc2xvdC51bmxvY2tlZCA/IDB4MGIyNTM1IDogMHgwNTExMWEsIHNsb3QudW5sb2NrZWQgPyAwLjg2IDogMC43Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIud2lkdGgsIHIuaGVpZ2h0LCA4KTtcblxuICAgIGlmIChzbG90LnVubG9ja2VkKSB7XG4gICAgICBjb25zdCBzcGVjID0gU1BFQ1RSVU1TW3Nsb3Quc3BlY3RydW1dO1xuICAgICAgY29uc3QgbGVkQWN0aXZlID0gQm9vbGVhbihzbG90LmNyb3BJZCk7XG4gICAgICBjb25zdCBsZWRBbHBoYSA9ICFsZWRBY3RpdmUgPyAwLjIyIDogc2xvdC5zcGVjdHJ1bSA9PT0gJ2RpbScgPyAwLjIgOiBpc0Jyb3dub3V0ID8gMC4yNSA6IDAuNzU7XG5cbiAgICAgIC8vIEdsb3dpbmcgTmVvbi1NYWdlbnRhIC8gU3BlY3RydW0gTEVEIGxpZ2h0IGJhciBhY3Jvc3MgY2VpbGluZ1xuICAgICAgZy5maWxsU3R5bGUoc3BlYy5nbG93Q29sb3IsIGxlZEFscGhhKTtcbiAgICAgIGcuZmlsbFJlY3Qoci54ICsgMTIsIHIueSArIDIsIHIud2lkdGggLSAyNCwgNSk7XG5cbiAgICAgIC8vIFNvZnQgZG93bndhcmQgTEVEIGdsb3cgY29uZVxuICAgICAgaWYgKGxlZEFjdGl2ZSkge1xuICAgICAgICBnLmZpbGxTdHlsZShzcGVjLmdsb3dDb2xvciwgc2xvdC5zcGVjdHJ1bSA9PT0gJ2RpbScgPyAwLjA2IDogMC4xNik7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHIueCArIDE0LCByLnkgKyA3KTtcbiAgICAgICAgZy5saW5lVG8oci5yaWdodCAtIDE0LCByLnkgKyA3KTtcbiAgICAgICAgZy5saW5lVG8oci5yaWdodCAtIDQsIHIuYm90dG9tIC0gNik7XG4gICAgICAgIGcubGluZVRvKHIueCArIDQsIHIuYm90dG9tIC0gNik7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQWVyb3BvbmljIGZsb29yIGJlbmNoXG4gICAgICBnLmZpbGxTdHlsZSgweDE2NGU2MywgMC45KTtcbiAgICAgIGcuZmlsbFJlY3Qoci54ICsgOCwgci5ib3R0b20gLSA5LCByLndpZHRoIC0gMTYsIDYpO1xuXG4gICAgICAvLyBHcm93dGggcHJvZ3Jlc3MgYmFyIGFsb25nIGJvdHRvbSBlZGdlXG4gICAgICBpZiAoc2xvdC5jcm9wSWQpIHtcbiAgICAgICAgY29uc3QgYmFyVyA9IChyLndpZHRoIC0gMTYpICogc2xvdC5ncm93dGg7XG4gICAgICAgIGcuZmlsbFN0eWxlKHNsb3QuZ3Jvd3RoID49IDEgPyAweDM0ZDM5OSA6IDB4ZmYyZTkzLCAwLjk1KTtcbiAgICAgICAgZy5maWxsUmVjdChyLnggKyA4LCByLmJvdHRvbSAtIDUsIGJhclcsIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBQdW1wIGhlYWx0aCBiYXIgb24gbGVmdCB2ZXJ0aWNhbCBlZGdlXG4gICAgICBjb25zdCBwdW1wQ29sb3IgPSBzbG90LnB1bXBIZWFsdGggPCA0MCA/IDB4ZWY0NDQ0IDogc2xvdC5wdW1wSGVhbHRoIDwgNzAgPyAweGY1OWUwYiA6IDB4MTBiOTgxO1xuICAgICAgY29uc3QgcEggPSAoci5oZWlnaHQgLSAyOCkgKiAoc2xvdC5wdW1wSGVhbHRoIC8gMTAwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjgpO1xuICAgICAgZy5maWxsUmVjdChyLnggKyAzLCByLnkgKyAyMiwgNCwgci5oZWlnaHQgLSAyOCk7XG4gICAgICBnLmZpbGxTdHlsZShwdW1wQ29sb3IsIDAuOTUpO1xuICAgICAgZy5maWxsUmVjdChyLnggKyAzLCByLmJvdHRvbSAtIDYgLSBwSCwgNCwgcEgpO1xuICAgIH1cblxuICAgIC8vIFNlbGVjdGlvbiBib3JkZXJcbiAgICBnLmxpbmVTdHlsZShzZWxlY3RlZCA/IDMgOiAxLjUsIHNlbGVjdGVkID8gMHgzNGQzOTkgOiBzbG90LnVubG9ja2VkID8gMHgyMmQzZWUgOiAweDQ3NTU2OSwgc2VsZWN0ZWQgPyAxIDogMC40NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53aWR0aCwgci5oZWlnaHQsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3V0ZG9vclBsb3QoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHNsb3Q6IEZhcm1TbG90LFxuICAgIHI6IFBoYXNlci5HZW9tLlJlY3RhbmdsZSxcbiAgICBzZWxlY3RlZDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICAvLyBUcmFuc2x1Y2VudCBvdXRkb29yIHRlcnJhY2UgZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweDFlMjkzYiwgMC40OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIud2lkdGgsIHIuaGVpZ2h0LCAxMCk7XG5cbiAgICAvLyBSaWNoIHJlZ2VuZXJhdGl2ZSBzb2lsIGJlZCBhdCBib3R0b21cbiAgICBjb25zdCBzb2lsSCA9IE1hdGgubWF4KDI0LCByLmhlaWdodCAqIDAuMjUpO1xuICAgIGcuZmlsbFN0eWxlKDB4NDUyNzE5LCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyLnggKyA2LCByLmJvdHRvbSAtIHNvaWxIIC0gNCwgci53aWR0aCAtIDEyLCBzb2lsSCwgNik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgxMGI5ODEsIDAuNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyLnggKyA2LCByLmJvdHRvbSAtIHNvaWxIIC0gNCwgci53aWR0aCAtIDEyLCBzb2lsSCwgNik7XG5cbiAgICAvLyBHcm93dGggcHJvZ3Jlc3MgYmFyXG4gICAgaWYgKHNsb3QuY3JvcElkKSB7XG4gICAgICBjb25zdCBiYXJXID0gKHIud2lkdGggLSAxNikgKiBzbG90Lmdyb3d0aDtcbiAgICAgIGcuZmlsbFN0eWxlKHNsb3QuZ3Jvd3RoID49IDEgPyAweDM0ZDM5OSA6IDB4ZmJiZjI0LCAwLjk1KTtcbiAgICAgIGcuZmlsbFJlY3Qoci54ICsgOCwgci5ib3R0b20gLSA2LCBiYXJXLCA0KTtcbiAgICB9XG5cbiAgICBnLmxpbmVTdHlsZShzZWxlY3RlZCA/IDMgOiAxLjUsIHNlbGVjdGVkID8gMHhmY2QzNGQgOiAweGY1OWUwYiwgc2VsZWN0ZWQgPyAxIDogMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53aWR0aCwgci5oZWlnaHQsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EZWxpdmVyeURyb25lKHBheWxvYWQ6IEhhcnZlc3RFdmVudFBheWxvYWQpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLnNsb3RWaXN1YWxzLmdldChwYXlsb2FkLnNsb3RJZCk7XG4gICAgY29uc3Qgc3RhcnRYID0gdmlzID8gdmlzLnJlY3QuY2VudGVyWCA6IHRoaXMudG93ZXJSZWN0LmNlbnRlclg7XG4gICAgY29uc3Qgc3RhcnRZID0gdmlzID8gdmlzLnJlY3QuY2VudGVyWSA6IHRoaXMudG93ZXJSZWN0LmNlbnRlclk7XG5cbiAgICBjb25zdCBkcm9uZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3RhcnRYLCBzdGFydFksICdkZWxpdmVyeV9kcm9uZScpXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0U2NhbGUoMC4zNik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZHJvbmUsXG4gICAgICB4OiB0aGlzLnNjYWxlLndpZHRoICsgOTAsXG4gICAgICB5OiBNYXRoLm1heCg1MCwgc3RhcnRZIC0gOTApLFxuICAgICAgZHVyYXRpb246IDE4NTAsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gZHJvbmUuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgaGFydmVzdCByZWFkb3V0XG4gICAgY29uc3QgZmxvYXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHN0YXJ0WCwgc3RhcnRZIC0gMTIsIGArJHtwYXlsb2FkLmNhbG9yaWVzfSBGb29kICArJHtwYXlsb2FkLmNyZWRpdHN9Y2AsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBwYXlsb2FkLmlzTWlzbWF0Y2ggPyAnI2ZjZDM0ZCcgOiAnIzM0ZDM5OScsXG4gICAgICAgIHN0cm9rZTogJyMwMzEyMWEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZmxvYXRUZXh0LFxuICAgICAgeTogc3RhcnRZIC0gNjQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMzUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gZmxvYXRUZXh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TY2hvb2xDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMudG93ZXJSZWN0LmNlbnRlclg7XG4gICAgY29uc3QgY3kgPSB0aGlzLnRvd2VyUmVjdC5jZW50ZXJZO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtOTAsIDkwKSwgY3kgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC00MCwgNDApLCAnK1NhdCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjlhOGQ0JyxcbiAgICAgICAgICBzdHJva2U6ICcjMDQxMjFjJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBiYWRnZSxcbiAgICAgICAgeTogYmFkZ2UueSAtIDY4LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDEyMDAgKyBpICogMTEwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gYmFkZ2UuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IGRlbHRhIC8gMTAwMDtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcblxuICAgIC8vIEFkdmFuY2Ugc2ltdWxhdGlvbiBzbW9vdGhseSBkdXJpbmcgZ2FtZXBsYXlcbiAgICB0aGlzLnNpbS50aWNrKGR0KTtcblxuICAgIC8vIFN1YnRsZSBwdWxzaW5nIG9uIFJFQURZIGhhcnZlc3QgYmFkZ2VzXG4gICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDYpICogMC4wNztcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLnNsb3RWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodmlzLnJlYWR5QmFkZ2UudmlzaWJsZSkge1xuICAgICAgICB2aXMucmVhZHlCYWRnZS5zZXRTY2FsZShwdWxzZVNjYWxlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbWJpZW50IGFlcm9wb25pYyBlbWVyYWxkIG1pc3QgcGFydGljbGVzIGluc2lkZSBhY3RpdmUgaW5kb29yIGZsb29yc1xuICAgIHRoaXMubWlzdFRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLm1pc3RUaW1lciA+PSAwLjE0KSB7XG4gICAgICB0aGlzLm1pc3RUaW1lciA9IDA7XG4gICAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zaW0uc2xvdHMpIHtcbiAgICAgICAgaWYgKHNsb3QudHlwZSA9PT0gJ2luZG9vcicgJiYgc2xvdC51bmxvY2tlZCAmJiBzbG90LmNyb3BJZCAmJiBzbG90Lmdyb3d0aCA8IDEpIHtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnNsb3RWaXN1YWxzLmdldChzbG90LmlkKTtcbiAgICAgICAgICBpZiAodmlzICYmIHRoaXMubWlzdFBhcnRpY2xlcy5sZW5ndGggPCA0OCkge1xuICAgICAgICAgICAgdGhpcy5taXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiB2aXMucmVjdC54ICsgMTggKyBNYXRoLnJhbmRvbSgpICogKHZpcy5yZWN0LndpZHRoIC0gMzYpLFxuICAgICAgICAgICAgICB5OiB2aXMucmVjdC5ib3R0b20gLSAxNixcbiAgICAgICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICAgICAgICB2eTogLTE2IC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgICAgICBhbHBoYTogMC43MixcbiAgICAgICAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgICAgICAgY29sb3I6IDB4MzRkMzk5LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5meEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWlzdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMubWlzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5hbHBoYSAtPSBkdCAqIDAuNzU7XG4gICAgICBpZiAocC5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHRoaXMubWlzdFBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZShwLmNvbG9yLCBwLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdERlZixcbiAgQ29uY2VwdElkLFxuICBDcm9wRGVmLFxuICBDcm9wSWQsXG4gIFJvb2Z0b3BNb2R1bGVEZWYsXG4gIFJvb2Z0b3BNb2R1bGVJZCxcbiAgU2NlbmFyaW9EZWYsXG4gIFNwZWN0cnVtRGVmLFxuICBTcGVjdHJ1bUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDUk9QUzogUmVjb3JkPENyb3BJZCwgQ3JvcERlZj4gPSB7XG4gIGxldHR1Y2U6IHtcbiAgICBpZDogJ2xldHR1Y2UnLFxuICAgIG5hbWU6ICdDcmlzcCBMZXR0dWNlJyxcbiAgICBzaG9ydE5hbWU6ICdMZXR0dWNlJyxcbiAgICBzcHJpdGVLZXk6ICdjcm9wX2xldHR1Y2UnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9jcm9wX2xldHR1Y2UucG5nJyxcbiAgICBpZGVhbFN5c3RlbTogJ2luZG9vcicsXG4gICAgcGxhbnRDb3N0OiAxNSxcbiAgICBncm93U2Vjb25kczogMTAsXG4gICAgYmFzZUt3SW5kb29yOiAxMixcbiAgICB3YXRlclNhdmVkUGN0SW5kb29yOiA5NSxcbiAgICB3YXRlclNhdmVkUGN0T3V0ZG9vcjogNDAsXG4gICAgY2Fsb3JpZXNZaWVsZDogMzUsXG4gICAgY3JlZGl0c1lpZWxkOiAzOCxcbiAgICBzYXRpc2ZhY3Rpb25Cb251czogMyxcbiAgICBzdW1tYXJ5OiAnOTUlIGxlc3Mgd2F0ZXIgaW5kb29ycyBcdTIwMjIgRmFzdCBoYXJ2ZXN0JyxcbiAgfSxcbiAgYmFzaWw6IHtcbiAgICBpZDogJ2Jhc2lsJyxcbiAgICBuYW1lOiAnU3dlZXQgQmFzaWwnLFxuICAgIHNob3J0TmFtZTogJ0Jhc2lsJyxcbiAgICBzcHJpdGVLZXk6ICdjcm9wX2Jhc2lsJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY3JvcF9iYXNpbC5wbmcnLFxuICAgIGlkZWFsU3lzdGVtOiAnaW5kb29yJyxcbiAgICBwbGFudENvc3Q6IDIyLFxuICAgIGdyb3dTZWNvbmRzOiAxMixcbiAgICBiYXNlS3dJbmRvb3I6IDE0LFxuICAgIHdhdGVyU2F2ZWRQY3RJbmRvb3I6IDk1LFxuICAgIHdhdGVyU2F2ZWRQY3RPdXRkb29yOiA0MixcbiAgICBjYWxvcmllc1lpZWxkOiA0MCxcbiAgICBjcmVkaXRzWWllbGQ6IDU2LFxuICAgIHNhdGlzZmFjdGlvbkJvbnVzOiA1LFxuICAgIHN1bW1hcnk6ICc5NSUgbGVzcyB3YXRlciBcdTIwMjIgSGlnaCBtYXJrZXQgY3JlZGl0cycsXG4gIH0sXG4gIHN0cmF3YmVycnk6IHtcbiAgICBpZDogJ3N0cmF3YmVycnknLFxuICAgIG5hbWU6ICdSdWJ5IEJlcnJpZXMnLFxuICAgIHNob3J0TmFtZTogJ0JlcnJpZXMnLFxuICAgIHNwcml0ZUtleTogJ2Nyb3Bfc3RyYXdiZXJyeScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Nyb3Bfc3RyYXdiZXJyeS5wbmcnLFxuICAgIGlkZWFsU3lzdGVtOiAnaW5kb29yJyxcbiAgICBwbGFudENvc3Q6IDMwLFxuICAgIGdyb3dTZWNvbmRzOiAxNSxcbiAgICBiYXNlS3dJbmRvb3I6IDE4LFxuICAgIHdhdGVyU2F2ZWRQY3RJbmRvb3I6IDkzLFxuICAgIHdhdGVyU2F2ZWRQY3RPdXRkb29yOiAzOCxcbiAgICBjYWxvcmllc1lpZWxkOiA2NSxcbiAgICBjcmVkaXRzWWllbGQ6IDc0LFxuICAgIHNhdGlzZmFjdGlvbkJvbnVzOiA4LFxuICAgIHN1bW1hcnk6ICc5MyUgbGVzcyB3YXRlciBcdTIwMjIgSHVnZSBzYXRpc2ZhY3Rpb24gYm9vc3QnLFxuICB9LFxuICB3aGVhdDoge1xuICAgIGlkOiAnd2hlYXQnLFxuICAgIG5hbWU6ICdHb2xkZW4gV2hlYXQnLFxuICAgIHNob3J0TmFtZTogJ1doZWF0JyxcbiAgICBzcHJpdGVLZXk6ICdjcm9wX3doZWF0JyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY3JvcF93aGVhdC5wbmcnLFxuICAgIGlkZWFsU3lzdGVtOiAnb3V0ZG9vcicsXG4gICAgcGxhbnRDb3N0OiAxOCxcbiAgICBncm93U2Vjb25kczogMTQsXG4gICAgYmFzZUt3SW5kb29yOiAzOCxcbiAgICB3YXRlclNhdmVkUGN0SW5kb29yOiA3MCxcbiAgICB3YXRlclNhdmVkUGN0T3V0ZG9vcjogNTUsXG4gICAgY2Fsb3JpZXNZaWVsZDogOTUsXG4gICAgY3JlZGl0c1lpZWxkOiA0MixcbiAgICBzYXRpc2ZhY3Rpb25Cb251czogNCxcbiAgICBzdW1tYXJ5OiAnMCBrVyBmcmVlIHN1bmxpZ2h0IG91dGRvb3JzIFx1MjAyMiBIaWdoIGNhbG9yaWVzJyxcbiAgfSxcbiAgcmljZToge1xuICAgIGlkOiAncmljZScsXG4gICAgbmFtZTogJ1N1bmxpdCBSaWNlJyxcbiAgICBzaG9ydE5hbWU6ICdSaWNlJyxcbiAgICBzcHJpdGVLZXk6ICdjcm9wX3JpY2UnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9jcm9wX3JpY2UucG5nJyxcbiAgICBpZGVhbFN5c3RlbTogJ291dGRvb3InLFxuICAgIHBsYW50Q29zdDogMjQsXG4gICAgZ3Jvd1NlY29uZHM6IDE2LFxuICAgIGJhc2VLd0luZG9vcjogNDIsXG4gICAgd2F0ZXJTYXZlZFBjdEluZG9vcjogNjgsXG4gICAgd2F0ZXJTYXZlZFBjdE91dGRvb3I6IDQ4LFxuICAgIGNhbG9yaWVzWWllbGQ6IDEyNSxcbiAgICBjcmVkaXRzWWllbGQ6IDUyLFxuICAgIHNhdGlzZmFjdGlvbkJvbnVzOiA1LFxuICAgIHN1bW1hcnk6ICcwIGtXIGZyZWUgc3VubGlnaHQgb3V0ZG9vcnMgXHUyMDIyIE1heCBjYWxvcmllcycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ1JPUF9PUkRFUjogQ3JvcElkW10gPSBbJ2xldHR1Y2UnLCAnYmFzaWwnLCAnc3RyYXdiZXJyeScsICd3aGVhdCcsICdyaWNlJ107XG5cbmV4cG9ydCBjb25zdCBTUEVDVFJVTVM6IFJlY29yZDxTcGVjdHJ1bUlkLCBTcGVjdHJ1bURlZj4gPSB7XG4gIHN0YW5kYXJkOiB7XG4gICAgaWQ6ICdzdGFuZGFyZCcsXG4gICAgbmFtZTogJ1N0YW5kYXJkIE1hZ2VudGEnLFxuICAgIHNob3J0TmFtZTogJ1N0YW5kYXJkJyxcbiAgICBzcGVlZE11bHQ6IDEuMCxcbiAgICBrd011bHQ6IDEuMCxcbiAgICB1cGdyYWRlQ29zdDogMCxcbiAgICBnbG93Q29sb3I6IDB4ZmYyZTkzLFxuICAgIGRlc2NyaXB0aW9uOiAnQmFsYW5jZWQgcmVkICsgYmx1ZSBtYWdlbnRhIExFRCBncm93IGxpZ2h0LicsXG4gIH0sXG4gIGVjbzoge1xuICAgIGlkOiAnZWNvJyxcbiAgICBuYW1lOiAnRWNvLVR1bmVkIExFRCcsXG4gICAgc2hvcnROYW1lOiAnRWNvICgtMjglIGtXKScsXG4gICAgc3BlZWRNdWx0OiAxLjA4LFxuICAgIGt3TXVsdDogMC43MixcbiAgICB1cGdyYWRlQ29zdDogNDUsXG4gICAgZ2xvd0NvbG9yOiAweDIyZDNlZSxcbiAgICBkZXNjcmlwdGlvbjogJ1ByZWNpc2lvbiB3YXZlbGVuZ3RocyBjdXQgZWxlY3RyaWNpdHkgdXNlIGJ5IDI4JSB3aGlsZSBncm93aW5nIGZhc3RlciEnLFxuICB9LFxuICB0dXJibzoge1xuICAgIGlkOiAndHVyYm8nLFxuICAgIG5hbWU6ICdUdXJibyBCbG9vbScsXG4gICAgc2hvcnROYW1lOiAnVHVyYm8gKCs0MCUgU3BkKScsXG4gICAgc3BlZWRNdWx0OiAxLjQsXG4gICAga3dNdWx0OiAxLjMyLFxuICAgIHVwZ3JhZGVDb3N0OiAwLFxuICAgIGdsb3dDb2xvcjogMHhlODc5ZjksXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLWludGVuc2l0eSBtYWdlbnRhIGJvb3N0IGZvciBmYXN0IGhhcnZlc3RzIHdoZW4gZ3JpZCBwb3dlciBpcyBwbGVudGlmdWwuJyxcbiAgfSxcbiAgZGltOiB7XG4gICAgaWQ6ICdkaW0nLFxuICAgIG5hbWU6ICdHcmlkLVNhdmUgRGltJyxcbiAgICBzaG9ydE5hbWU6ICdEaW0gKC03NSUga1cpJyxcbiAgICBzcGVlZE11bHQ6IDAuMyxcbiAgICBrd011bHQ6IDAuMjUsXG4gICAgdXBncmFkZUNvc3Q6IDAsXG4gICAgZ2xvd0NvbG9yOiAweDZiMjFhOCxcbiAgICBkZXNjcmlwdGlvbjogJ0xvdy1wb3dlciBzdGFuZGJ5IG1vZGUgdG8gcHJldmVudCBibGFja291dHMgZHVyaW5nIEdyaWQgU3Bpa2VzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUk9PRlRPUF9NT0RVTEVTOiBSZWNvcmQ8Um9vZnRvcE1vZHVsZUlkLCBSb29mdG9wTW9kdWxlRGVmPiA9IHtcbiAgc29sYXI6IHtcbiAgICBpZDogJ3NvbGFyJyxcbiAgICBuYW1lOiAnU29sYXIgQXJyYXknLFxuICAgIHNwcml0ZUtleTogJ3Jvb2Z0b3Bfc29sYXInLFxuICAgIHJlcXVpcmVkU2F0aXNmYWN0aW9uOiA2MCxcbiAgICBjb3N0OiA2NSxcbiAgICBiZW5lZml0VGV4dDogJysyMiBrVyBjbGVhbiByb29mdG9wIHBvd2VyIGNhcGFjaXR5IChwcm90ZWN0cyBhZ2FpbnN0IEdyaWQgU3Bpa2VzISknLFxuICB9LFxuICByYWlud2F0ZXI6IHtcbiAgICBpZDogJ3JhaW53YXRlcicsXG4gICAgbmFtZTogJ1JhaW53YXRlciBDaXN0ZXJuJyxcbiAgICBzcHJpdGVLZXk6ICdyb29mdG9wX3JhaW53YXRlcicsXG4gICAgcmVxdWlyZWRTYXRpc2ZhY3Rpb246IDcyLFxuICAgIGNvc3Q6IDc1LFxuICAgIGJlbmVmaXRUZXh0OiAnKzEyJSBXYXRlciBTYXZlZCBhY3Jvc3MgYWxsIHBsb3RzICYgc2xvd2VyIHB1bXAgd2VhcicsXG4gIH0sXG4gIGNsYXNzcm9vbToge1xuICAgIGlkOiAnY2xhc3Nyb29tJyxcbiAgICBuYW1lOiAnU2t5IEVjby1DbGFzc3Jvb20nLFxuICAgIHNwcml0ZUtleTogJ3Jvb2Z0b3BfY2xhc3Nyb29tJyxcbiAgICByZXF1aXJlZFNhdGlzZmFjdGlvbjogODIsXG4gICAgY29zdDogOTAsXG4gICAgYmVuZWZpdFRleHQ6ICcrMjAlIEZvb2QgJiBDcmVkaXQgYm9udXNlcyArIGZhc3RlciBTY2hvb2wgVmlzaXRzJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBST09GVE9QX09SREVSOiBSb29mdG9wTW9kdWxlSWRbXSA9IFsnc29sYXInLCAncmFpbndhdGVyJywgJ2NsYXNzcm9vbSddO1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb0RlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1N0YWdlIDE6IE5laWdoYm9yaG9vZCBHcmVlbnMnLFxuICAgIGRlc2NyaXB0aW9uOiAnTGVhcm4gaW5kb29yIGFlcm9wb25pY3MgdnMuIHN1bmxpdCBncmFpbiBmaWVsZHMgYW5kIGRlbGl2ZXIgZnJlc2ggZm9vZCB0byB5b3VyIGJsb2NrLicsXG4gICAgdGFyZ2V0Rm9vZDogMTQwLFxuICAgIHRhcmdldFNhdGlzZmFjdGlvbjogNTgsXG4gICAgbWluV2F0ZXJTYXZlZDogNzAsXG4gICAgcmVxdWlyZWRNb2R1bGVzOiAwLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1N0YWdlIDI6IEhlYXR3YXZlICYgR3JpZCBTcGlrZXMnLFxuICAgIGRlc2NyaXB0aW9uOiAnS2VlcCBwdW1wcyB0dW5lZCwgbWFuYWdlIHN1ZGRlbiBHcmlkIFNwaWtlcywgYW5kIHVubG9jayB5b3VyIGZpcnN0IFJvb2Z0b3AgTW9kdWxlIScsXG4gICAgdGFyZ2V0Rm9vZDogMzYwLFxuICAgIHRhcmdldFNhdGlzZmFjdGlvbjogNzIsXG4gICAgbWluV2F0ZXJTYXZlZDogNzUsXG4gICAgcmVxdWlyZWRNb2R1bGVzOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1N0YWdlIDM6IFplcm8tUnVub2ZmIEZvb2QgSHViJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NjYWxlIHVwIHRvIGEgdGhyaXZpbmcgY2xpbWF0ZS1zbWFydCBkaXN0cmljdCB3aXRoIGhpZ2ggd2F0ZXIgc2F2aW5ncyBhbmQgY29tbXVuaXR5IHN1cHBvcnQuJyxcbiAgICB0YXJnZXRGb29kOiA2ODAsXG4gICAgdGFyZ2V0U2F0aXNmYWN0aW9uOiA4NixcbiAgICBtaW5XYXRlclNhdmVkOiA4MCxcbiAgICByZXF1aXJlZE1vZHVsZXM6IDIsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREZWY+ID0ge1xuICBhZXJvcG9uaWNzOiB7XG4gICAgaWQ6ICdhZXJvcG9uaWNzJyxcbiAgICBiYWRnZTogJ0Vjby1TY2llbmNlOiBBZXJvcG9uaWNzJyxcbiAgICB0aXRsZTogJ0hvdyBBZXJvcG9uaWNzIFNhdmVzIDk1JSBXYXRlcicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW5zdGVhZCBvZiBzb2FraW5nIGh1Z2UgZmllbGRzLCBhZXJvcG9uaWMgdG93ZXJzIGdlbnRseSBtaXN0IG51dHJpZW50LXJpY2ggd2F0ZXIgZGlyZWN0bHkgb250byBoYW5naW5nIHBsYW50IHJvb3RzLiBVbnVzZWQgbWlzdCBjb25kZW5zZXMgYW5kIHJlY3ljbGVzIGluIGEgY2xvc2VkIGxvb3BcdTIwMTR1c2luZyB1cCB0byA5NSUgbGVzcyB3YXRlciB3aXRoIHplcm8gcGVzdGljaWRlIHJ1bm9mZiEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsIHZlcnRpY2FsIGZhcm1zIGdyb3cgbGV0dHVjZSwgYmFzaWwsIGFuZCBzdHJhd2JlcnJpZXMgcmlnaHQgaW5zaWRlIGNpdGllcywgY3V0dGluZyB3YXRlciB1c2UgYW5kIGxvbmctZGlzdGFuY2UgcmVmcmlnZXJhdGVkIHRydWNrIHRyaXBzLicsXG4gIH0sXG4gIGxlZF9zcGVjdHJ1bToge1xuICAgIGlkOiAnbGVkX3NwZWN0cnVtJyxcbiAgICBiYWRnZTogJ0VuZXJneSBNYXRoOiBMRUQgU3BlY3RydW0nLFxuICAgIHRpdGxlOiAnV2h5IEdyb3cgTGlnaHRzIEdsb3cgTmVvbiBNYWdlbnRhJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdQbGFudHMgYWJzb3JiIG1vc3RseSByZWQgYW5kIGJsdWUgbGlnaHQgZm9yIHBob3Rvc3ludGhlc2lzIGFuZCByZWZsZWN0IGdyZWVuIGxpZ2h0LiBDb21iaW5pbmcgcmVkICsgYmx1ZSBMRURzIGNyZWF0ZXMgdGhhdCBicmlnaHQgbWFnZW50YSBnbG93ISBVcGdyYWRpbmcgdG8gRWNvLVR1bmVkIExFRHMgY3V0cyBlbGVjdHJpY2l0eSAoa1cpIGJ5IDI4JSBmb3IgdGhlIHNhbWUgaGFydmVzdC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdFbGVjdHJpY2l0eSBpcyB0aGUgYmlnZ2VzdCBjb3N0IGluIGluZG9vciBmYXJtaW5nLiBCYWxhbmNpbmcgTEVEIHdhdHRzIGFnYWluc3QgY3JvcCB5aWVsZCBpcyB0aGUgY29yZSBtYXRoIG9mIHVyYmFuIGFncml0ZWNoIScsXG4gIH0sXG4gIGdyYWluc19zdW5saWdodDoge1xuICAgIGlkOiAnZ3JhaW5zX3N1bmxpZ2h0JyxcbiAgICBiYWRnZTogJ1NtYXJ0IEZhcm1pbmc6IFJlZ2VuZXJhdGl2ZSBTb2lsJyxcbiAgICB0aXRsZTogJ1doeSBXaGVhdCAmIFJpY2UgQmVsb25nIFVuZGVyIHRoZSBTdW4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NhbG9yaWUtaGVhdnkgc3RhcGxlIGdyYWlucyBsaWtlIHdoZWF0IGFuZCByaWNlIG5lZWQgaHVnZSBhbW91bnRzIG9mIGxpZ2h0IGVuZXJneSB0byBwYWNrIGNhbG9yaWVzIGludG8gc2VlZHMuIE91dGRvb3JzIGluIGhlYWx0aHkgcmVnZW5lcmF0aXZlIHNvaWwsIHN1bmxpZ2h0IGlzIDEwMCUgZnJlZSAoMCBrVykhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQ2xpbWF0ZSBwbGFubmVycyBwYWlyIGluZG9vciB0b3dlcnMgKGZvciBkZWxpY2F0ZSBncmVlbnMgYW5kIGJlcnJpZXMpIHdpdGggb3V0ZG9vciByZWdlbmVyYXRpdmUgZmllbGRzIChmb3Igc3RhcGxlIGdyYWlucykgdG8gZ2V0IHRoZSBiZXN0IG9mIGJvdGggd29ybGRzLicsXG4gIH0sXG4gIHdyb25nX3N5c3RlbToge1xuICAgIGlkOiAnd3Jvbmdfc3lzdGVtJyxcbiAgICBiYWRnZTogJ1N5c3RlbSBNaXNtYXRjaCBUaXAnLFxuICAgIHRpdGxlOiAnQ2hlY2sgWW91ciBDcm9wLXRvLVN5c3RlbSBNYXRjaCEnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0dyb3dpbmcgc3RhcGxlIGdyYWlucyBpbmRvb3JzIHVuZGVyIGFydGlmaWNpYWwgTEVEcyBidXJucyBtYXNzaXZlIGVsZWN0cmljaXR5IGZvciBhIHRpbnkgaGFydmVzdCwgd2hpbGUgZ3Jvd2luZyBkZWxpY2F0ZSBsZWFmeSBncmVlbnMgb3V0ZG9vcnMgdXNlcyBmYXIgbW9yZSB3YXRlciB0aGFuIGluZG9vciBtaXN0aW5nIHBvZHMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnWW91IGNhbiBzdGlsbCBoYXJ2ZXN0IGl0LCBidXQgbWF0Y2hpbmcgZ3JlZW5zL2JlcnJpZXMgdG8gdGhlIEluZG9vciBUb3dlciBhbmQgd2hlYXQvcmljZSB0byB0aGUgU3VubGl0IEZpZWxkIGdpdmVzIGZhciBiZXR0ZXIgRm9vZCBTZWN1cml0eSBhbmQgUG93ZXIgRWZmaWNpZW5jeSEnLFxuICB9LFxuICBncmlkX3NwaWtlOiB7XG4gICAgaWQ6ICdncmlkX3NwaWtlJyxcbiAgICBiYWRnZTogJ0FsZXJ0OiBHcmlkIFNwaWtlIEV2ZW50JyxcbiAgICB0aXRsZTogJ1Bvd2VyIFN1cmdlIG9uIHRoZSBDaXR5IEdyaWQhJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdPbiBob3QgYWZ0ZXJub29ucywgYWlyIGNvbmRpdGlvbmVycyBhY3Jvc3MgdGhlIGNpdHkgc3Bpa2UgZWxlY3RyaWNpdHkgZGVtYW5kLCB0ZW1wb3JhcmlseSBsb3dlcmluZyBhdmFpbGFibGUgR3JpZCBDYXBhY2l0eS4gSWYgeW91ciBMRURzIGRyYXcgbW9yZSBrVyB0aGFuIHRoZSBncmlkIGNhbiBzdXBwbHksIGEgYnJvd25vdXQgc2xvd3MgeW91ciB0b3dlciEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTbWFydCB2ZXJ0aWNhbCBmYXJtcyB1c2UgXCJEZW1hbmQgUmVzcG9uc2VcIlx1MjAxNGRpbW1pbmcgTEVEcyBmb3IgYSBmZXcgbWludXRlcyBvciBydW5uaW5nIG9uIHJvb2Z0b3AgU29sYXIgQXJyYXlzIHRvIGtlZXAgdGhlIG5laWdoYm9yaG9vZCBsaWdodHMgb24uJyxcbiAgfSxcbiAgbWFpbnRlbmFuY2U6IHtcbiAgICBpZDogJ21haW50ZW5hbmNlJyxcbiAgICBiYWRnZTogJ0VuZ2luZWVyaW5nOiBQcmV2ZW50YXRpdmUgTWFpbnRlbmFuY2UnLFxuICAgIHRpdGxlOiAnS2VlcCBNaXN0aW5nIFB1bXBzIFR1bmVkIFVwIScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnTWluZXJhbCBidWlsZHVwIHNsb3dseSB3ZWFycyBkb3duIGFlcm9wb25pYyBwdW1wcyBhbmQgbWlzdGluZyBub3p6bGVzLiBTY2hlZHVsaW5nIGEgcXVpY2ssIGFmZm9yZGFibGUgVHVuZS1VcCBiZWZvcmUgcHVtcCBoZWFsdGggZHJvcHMgYmVsb3cgNDAlIHByZXZlbnRzIHNsb3cgZ3Jvd3RoIGFuZCBjb3N0bHkgYnJlYWtkb3ducy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdUZWNobmljaWFucyBpbiByZWFsIGluZG9vciBmYXJtcyBjaGVjayBzZW5zb3JzIGFuZCBjbGVhbiBtaXN0aW5nIGxpbmVzIHByb2FjdGl2ZWx5IHNvIGNyb3BzIG5ldmVyIG1pc3MgYSBoeWRyYXRpb24gY3ljbGUuJyxcbiAgfSxcbiAgc2Nob29sX3Zpc2l0OiB7XG4gICAgaWQ6ICdzY2hvb2xfdmlzaXQnLFxuICAgIGJhZGdlOiAnQ29tbXVuaXR5IEltcGFjdCcsXG4gICAgdGl0bGU6ICdTY2hvb2wgVmlzaXRzICYgUm9vZnRvcCBVbmxvY2tzJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdJbnZpdGluZyBsb2NhbCBLXHUyMDEzMTIgc3R1ZGVudHMgYW5kIGZhbWlsaWVzIHRvIHRvdXIgdGhlIGdsYXNzIHRvd2VyIGJ1aWxkcyBEaXN0cmljdCBTYXRpc2ZhY3Rpb24gYW5kIHRlYWNoZXMgbmVpZ2hib3JzIGhvdyBzdXN0YWluYWJsZSB1cmJhbiBmb29kIHdvcmtzLiBIaWdoIHNhdGlzZmFjdGlvbiB1bmxvY2tzIG5ldyBSb29mdG9wIE1vZHVsZXMhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnTWFueSB1cmJhbiBmYXJtcyBkb3VibGUgYXMgU1RFTSBjbGFzc3Jvb21zIHdoZXJlIHN0dWRlbnRzIHRlc3Qgd2F0ZXIgcEgsIHRyYWNrIGtpbG93YXR0cywgYW5kIHRhc3RlIGZyZXNobHkgaGFydmVzdGVkIGdyZWVucy4nLFxuICB9LFxuICByb29mdG9wX21vZHVsZXM6IHtcbiAgICBpZDogJ3Jvb2Z0b3BfbW9kdWxlcycsXG4gICAgYmFkZ2U6ICdVcGdyYWRlIFVubG9ja2VkJyxcbiAgICB0aXRsZTogJ1Jvb2Z0b3AgU3VzdGFpbmFiaWxpdHkgTW9kdWxlcycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnWW91ciBjb21tdW5pdHkgc3VwcG9ydCBsZXRzIHlvdSBpbnN0YWxsIGNsZWFuLXRlY2ggdXBncmFkZXMgcmlnaHQgb24gdGhlIHRvd2VyIHJvb2Y6IFNvbGFyIEFycmF5cyBhZGQgZnJlZSBncmlkIGNhcGFjaXR5LCBSYWlud2F0ZXIgQ2lzdGVybnMgYm9vc3Qgd2F0ZXIgc2F2aW5ncywgYW5kIHRoZSBTa3kgRWNvLUNsYXNzcm9vbSBhbXBsaWZpZXMgZXZlcnkgaGFydmVzdCEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTdGFja2luZyBzb2xhciBwYW5lbHMgYW5kIHJhaW53YXRlciBjYXB0dXJlIG9udG8gdXJiYW4gYnVpbGRpbmdzIHR1cm5zIHJvb2ZzIGludG8gYWN0aXZlIGNsaW1hdGUtcmVzaWxpZW5jZSBlbmdpbmVzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IHN0cmluZ1tdID0gW1xuICAnU3RlcCAxOiBJbmRvb3IgRmxvb3IgMSBpcyBzZWxlY3RlZCEgQ2xpY2sgXCJDcmlzcCBMZXR0dWNlXCIgYmVsb3cgdG8gZ3JvdyA5NSUgbGVzcy13YXRlciBncmVlbnMgdW5kZXIgbWFnZW50YSBMRURzLicsXG4gICdTdGVwIDI6IE5vdyBjbGljayBTdW5saXQgUGxvdCBBIG9uIHRoZSByaWdodCBhbmQgcGxhbnQgXCJHb2xkZW4gV2hlYXRcIiB0byBoYXJuZXNzIGZyZWUgMCBrVyBvdXRkb29yIHN1bmxpZ2h0IScsXG4gICdTdGVwIDM6IFNlbGVjdCBGbG9vciAxIGFuZCB0ZXN0IFwiRWNvLVR1bmVkIExFRFwiIChvciBoYXJ2ZXN0IHdoZW4gcmVhZHkpIHRvIG9wdGltaXplIHlvdXIgTEVEIGVuZXJneSBtYXRoLicsXG4gICdTdGVwIDQ6IENsaWNrIGFueSBnbG93aW5nIFJFQURZIGNyb3AgdG8gaGFydmVzdCAmIGxhdW5jaCBhIExvY2FsIERlbGl2ZXJ5IERyb25lISBSZWFjaCAxNDAgRm9vZCBTZWN1cml0eSB0byBjbGVhciBTdGFnZSAxLicsXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDUk9QUyxcbiAgUk9PRlRPUF9NT0RVTEVTLFxuICBTQ0VOQVJJT1MsXG4gIFNQRUNUUlVNUyxcbn0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgQ3JvcElkLFxuICBGYXJtU2xvdCxcbiAgR3JpZFNwaWtlU3RhdGUsXG4gIFJvb2Z0b3BNb2R1bGVJZCxcbiAgU2ltU3RhdGVTbmFwc2hvdCxcbiAgU3BlY3RydW1JZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEhhcnZlc3RFdmVudFBheWxvYWQge1xuICBzbG90SWQ6IHN0cmluZztcbiAgY3JvcElkOiBDcm9wSWQ7XG4gIGNhbG9yaWVzOiBudW1iZXI7XG4gIGNyZWRpdHM6IG51bWJlcjtcbiAgaXNNaXNtYXRjaDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHNwZWVkTXVsdGlwbGllciA9IDE7XG4gIHB1YmxpYyBlbGFwc2VkU2Vjb25kcyA9IDA7XG5cbiAgcHVibGljIHNjZW5hcmlvSW5kZXggPSAwO1xuICBwdWJsaWMgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGxpdmVzID0gMztcblxuICBwdWJsaWMgZm9vZFNlY3VyaXR5ID0gMDtcbiAgcHVibGljIHNhdGlzZmFjdGlvbiA9IDUyO1xuICBwdWJsaWMgY3JlZGl0cyA9IDEyMDtcbiAgcHVibGljIGRlbGl2ZXJpZXNDb21wbGV0ZWQgPSAwO1xuICBwdWJsaWMgc2Nob29sVmlzaXRDb29sZG93biA9IDA7XG4gIHB1YmxpYyBzZWxlY3RlZFNsb3RJZCA9ICdmbG9vci0xJztcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAuLjMgYWN0aXZlLCA0ID0gZG9uZVxuXG4gIHB1YmxpYyBzbG90czogRmFybVNsb3RbXSA9IFtdO1xuICBwdWJsaWMgdW5sb2NrZWRNb2R1bGVzOiBSb29mdG9wTW9kdWxlSWRbXSA9IFtdO1xuICBwdWJsaWMgZ3JpZFNwaWtlOiBHcmlkU3Bpa2VTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHRpbWVSZW1haW5pbmc6IDAsXG4gICAgY2FwYWNpdHlEcm9wS3c6IDIwLFxuICAgIGJhdHRlcnlCb29zdFJlbWFpbmluZzogMCxcbiAgfTtcblxuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPigpO1xuICBwcml2YXRlIG5leHRHcmlkU3Bpa2VUaW1lciA9IDQyO1xuICBwcml2YXRlIHdhdGVySGlzdG9yeTogbnVtYmVyW10gPSBbOTVdO1xuICBwcml2YXRlIG1haW50Q29uY2VwdFRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJvb2Z0b3BDb25jZXB0VHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnJlc2V0UnVuKCd0aXRsZScpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0UnVuKGluaXRpYWxTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IGluaXRpYWxTY3JlZW47XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5lbGFwc2VkU2Vjb25kcyA9IDA7XG4gICAgdGhpcy5zY2VuYXJpb0luZGV4ID0gMDtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5mb29kU2VjdXJpdHkgPSAwO1xuICAgIHRoaXMuc2F0aXNmYWN0aW9uID0gNTI7XG4gICAgdGhpcy5jcmVkaXRzID0gMTIwO1xuICAgIHRoaXMuZGVsaXZlcmllc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5zY2hvb2xWaXNpdENvb2xkb3duID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkU2xvdElkID0gJ2Zsb29yLTEnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnVubG9ja2VkTW9kdWxlcyA9IFtdO1xuICAgIHRoaXMud2F0ZXJIaXN0b3J5ID0gWzk1XTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMubWFpbnRDb25jZXB0VHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5yb29mdG9wQ29uY2VwdFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMubmV4dEdyaWRTcGlrZVRpbWVyID0gNDI7XG4gICAgdGhpcy5ncmlkU3Bpa2UgPSB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgdGltZVJlbWFpbmluZzogMCxcbiAgICAgIGNhcGFjaXR5RHJvcEt3OiAyMCxcbiAgICAgIGJhdHRlcnlCb29zdFJlbWFpbmluZzogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5zbG90cyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmbG9vci0xJyxcbiAgICAgICAgbGFiZWw6ICdJbmRvb3IgRmxvb3IgMScsXG4gICAgICAgIHR5cGU6ICdpbmRvb3InLFxuICAgICAgICB1bmxvY2tlZDogdHJ1ZSxcbiAgICAgICAgdW5sb2NrQ29zdDogMCxcbiAgICAgICAgY3JvcElkOiBudWxsLFxuICAgICAgICBncm93dGg6IDAsXG4gICAgICAgIHNwZWN0cnVtOiAnc3RhbmRhcmQnLFxuICAgICAgICBlY29VbmxvY2tlZDogZmFsc2UsXG4gICAgICAgIHB1bXBIZWFsdGg6IDEwMCxcbiAgICAgICAgaXNNaXNtYXRjaDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Zsb29yLTInLFxuICAgICAgICBsYWJlbDogJ0luZG9vciBGbG9vciAyJyxcbiAgICAgICAgdHlwZTogJ2luZG9vcicsXG4gICAgICAgIHVubG9ja2VkOiB0cnVlLFxuICAgICAgICB1bmxvY2tDb3N0OiAwLFxuICAgICAgICBjcm9wSWQ6IG51bGwsXG4gICAgICAgIGdyb3d0aDogMCxcbiAgICAgICAgc3BlY3RydW06ICdzdGFuZGFyZCcsXG4gICAgICAgIGVjb1VubG9ja2VkOiBmYWxzZSxcbiAgICAgICAgcHVtcEhlYWx0aDogMTAwLFxuICAgICAgICBpc01pc21hdGNoOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmxvb3ItMycsXG4gICAgICAgIGxhYmVsOiAnSW5kb29yIEZsb29yIDMnLFxuICAgICAgICB0eXBlOiAnaW5kb29yJyxcbiAgICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgICB1bmxvY2tDb3N0OiA3MCxcbiAgICAgICAgY3JvcElkOiBudWxsLFxuICAgICAgICBncm93dGg6IDAsXG4gICAgICAgIHNwZWN0cnVtOiAnc3RhbmRhcmQnLFxuICAgICAgICBlY29VbmxvY2tlZDogZmFsc2UsXG4gICAgICAgIHB1bXBIZWFsdGg6IDEwMCxcbiAgICAgICAgaXNNaXNtYXRjaDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Bsb3QtMScsXG4gICAgICAgIGxhYmVsOiAnU3VubGl0IFBsb3QgQScsXG4gICAgICAgIHR5cGU6ICdvdXRkb29yJyxcbiAgICAgICAgdW5sb2NrZWQ6IHRydWUsXG4gICAgICAgIHVubG9ja0Nvc3Q6IDAsXG4gICAgICAgIGNyb3BJZDogbnVsbCxcbiAgICAgICAgZ3Jvd3RoOiAwLFxuICAgICAgICBzcGVjdHJ1bTogJ3N0YW5kYXJkJyxcbiAgICAgICAgZWNvVW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgICBwdW1wSGVhbHRoOiAxMDAsXG4gICAgICAgIGlzTWlzbWF0Y2g6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwbG90LTInLFxuICAgICAgICBsYWJlbDogJ1N1bmxpdCBQbG90IEInLFxuICAgICAgICB0eXBlOiAnb3V0ZG9vcicsXG4gICAgICAgIHVubG9ja2VkOiB0cnVlLFxuICAgICAgICB1bmxvY2tDb3N0OiAwLFxuICAgICAgICBjcm9wSWQ6IG51bGwsXG4gICAgICAgIGdyb3d0aDogMCxcbiAgICAgICAgc3BlY3RydW06ICdzdGFuZGFyZCcsXG4gICAgICAgIGVjb1VubG9ja2VkOiBmYWxzZSxcbiAgICAgICAgcHVtcEhlYWx0aDogMTAwLFxuICAgICAgICBpc01pc21hdGNoOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5yZXNldFJ1bigncGxheWluZycpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdXZWxjb21lIHRvIE5lb24gSGFydmVzdCBUb3dlciEgRm9sbG93IFN0ZXAgMSB0byBiZWdpbi4nLCB0b25lOiAnZW1lcmFsZCcgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U2NlbmFyaW8oKSB7XG4gICAgcmV0dXJuIFNDRU5BUklPU1tNYXRoLm1pbih0aGlzLnNjZW5hcmlvSW5kZXgsIFNDRU5BUklPUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgZ2V0R3JpZENhcGFjaXR5S3coKTogbnVtYmVyIHtcbiAgICBsZXQgY2FwID0gNDg7XG4gICAgaWYgKHRoaXMudW5sb2NrZWRNb2R1bGVzLmluY2x1ZGVzKCdzb2xhcicpKSB7XG4gICAgICBjYXAgKz0gMjI7XG4gICAgfVxuICAgIGlmICh0aGlzLmdyaWRTcGlrZS5hY3RpdmUpIHtcbiAgICAgIGNhcCAtPSB0aGlzLmdyaWRTcGlrZS5jYXBhY2l0eURyb3BLdztcbiAgICB9XG4gICAgaWYgKHRoaXMuZ3JpZFNwaWtlLmJhdHRlcnlCb29zdFJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNhcCArPSAyNDtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWF4KDE2LCBjYXApO1xuICB9XG5cbiAgcHVibGljIGdldExlZExvYWRLdygpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzbG90LnR5cGUgPT09ICdpbmRvb3InICYmIHNsb3QudW5sb2NrZWQgJiYgc2xvdC5jcm9wSWQpIHtcbiAgICAgICAgY29uc3QgY3JvcCA9IENST1BTW3Nsb3QuY3JvcElkXTtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFNQRUNUUlVNU1tzbG90LnNwZWN0cnVtXTtcbiAgICAgICAgdG90YWwgKz0gTWF0aC5yb3VuZChjcm9wLmJhc2VLd0luZG9vciAqIHNwZWMua3dNdWx0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRvdGFsO1xuICB9XG5cbiAgcHVibGljIGlzQnJvd25vdXQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZ2V0TGVkTG9hZEt3KCkgPiB0aGlzLmdldEdyaWRDYXBhY2l0eUt3KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0V2F0ZXJTYXZlZFBjdCgpOiBudW1iZXIge1xuICAgIGxldCBzdW0gPSAwO1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzbG90LmNyb3BJZCkge1xuICAgICAgICBjb25zdCBjcm9wID0gQ1JPUFNbc2xvdC5jcm9wSWRdO1xuICAgICAgICBzdW0gKz0gc2xvdC50eXBlID09PSAnaW5kb29yJyA/IGNyb3Aud2F0ZXJTYXZlZFBjdEluZG9vciA6IGNyb3Aud2F0ZXJTYXZlZFBjdE91dGRvb3I7XG4gICAgICAgIGNvdW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIGxldCBhdmcgPSBjb3VudCA+IDBcbiAgICAgID8gc3VtIC8gY291bnRcbiAgICAgIDogdGhpcy53YXRlckhpc3RvcnkucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyBNYXRoLm1heCgxLCB0aGlzLndhdGVySGlzdG9yeS5sZW5ndGgpO1xuXG4gICAgaWYgKHRoaXMudW5sb2NrZWRNb2R1bGVzLmluY2x1ZGVzKCdyYWlud2F0ZXInKSkge1xuICAgICAgYXZnID0gTWF0aC5taW4oOTgsIGF2ZyArIDEyKTtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgucm91bmQoTWF0aC5tYXgoMzAsIE1hdGgubWluKDk4LCBhdmcpKSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U2xvdChzbG90SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFNsb3RJZCA9IHNsb3RJZDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHVubG9ja1Nsb3Qoc2xvdElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90cy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90SWQpO1xuICAgIGlmICghc2xvdCB8fCBzbG90LnVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY3JlZGl0cyA8IHNsb3QudW5sb2NrQ29zdCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYE5lZWQgJHtzbG90LnVubG9ja0Nvc3R9IENyZWRpdHMgdG8gdW5sb2NrICR7c2xvdC5sYWJlbH0uYCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmNyZWRpdHMgLT0gc2xvdC51bmxvY2tDb3N0O1xuICAgIHNsb3QudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGAke3Nsb3QubGFiZWx9IHVubG9ja2VkISBNb3JlIHZlcnRpY2FsIGdyb3dpbmcgc3BhY2UhYCwgdG9uZTogJ2VtZXJhbGQnIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBsYW50Q3JvcChzbG90SWQ6IHN0cmluZywgY3JvcElkOiBDcm9wSWQpOiBib29sZWFuIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90cy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90SWQpO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC51bmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChzbG90LmNyb3BJZCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYCR7c2xvdC5sYWJlbH0gYWxyZWFkeSBoYXMgYSBjcm9wIGdyb3dpbmcuYCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBjcm9wID0gQ1JPUFNbY3JvcElkXTtcbiAgICBpZiAodGhpcy5jcmVkaXRzIDwgY3JvcC5wbGFudENvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGBOb3QgZW5vdWdoIENyZWRpdHMgKCR7Y3JvcC5wbGFudENvc3R9YyBuZWVkZWQpLmAsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmNyZWRpdHMgLT0gY3JvcC5wbGFudENvc3Q7XG4gICAgc2xvdC5jcm9wSWQgPSBjcm9wSWQ7XG4gICAgc2xvdC5ncm93dGggPSAwO1xuICAgIHNsb3QuaXNNaXNtYXRjaCA9IGNyb3AuaWRlYWxTeXN0ZW0gIT09IHNsb3QudHlwZTtcblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BsYW50Jyk7XG4gICAgdGhpcy5lbWl0KCdwbGFudGVkJywgeyBzbG90SWQsIGNyb3BJZCwgaXNNaXNtYXRjaDogc2xvdC5pc01pc21hdGNoIH0pO1xuXG4gICAgaWYgKHNsb3QuaXNNaXNtYXRjaCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDpcbiAgICAgICAgICBzbG90LnR5cGUgPT09ICdpbmRvb3InXG4gICAgICAgICAgICA/IGBIZWFkcyB1cCEgJHtjcm9wLm5hbWV9IG5lZWRzIGh1Z2UgTEVEIHBvd2VyIGluZG9vcnMgKCR7Y3JvcC5iYXNlS3dJbmRvb3J9IGtXKS4gVHJ5IGl0IGluIGEgU3VubGl0IFBsb3QhYFxuICAgICAgICAgICAgOiBgSGVhZHMgdXAhICR7Y3JvcC5uYW1lfSB1c2VzIHdheSBtb3JlIHdhdGVyIG91dGRvb3JzLiBUcnkgaXQgaW5zaWRlIHRoZSBBZXJvcG9uaWMgVG93ZXIhYCxcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnd3Jvbmdfc3lzdGVtJyk7XG4gICAgfSBlbHNlIGlmIChzbG90LnR5cGUgPT09ICdpbmRvb3InKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYWVyb3BvbmljcycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZ3JhaW5zX3N1bmxpZ2h0Jyk7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSB0dXRvcmlhbCBzdGVwc1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiBzbG90LnR5cGUgPT09ICdpbmRvb3InICYmICFzbG90LmlzTWlzbWF0Y2gpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHNsb3QudHlwZSA9PT0gJ291dGRvb3InICYmICFzbG90LmlzTWlzbWF0Y2gpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNldFNwZWN0cnVtKHNsb3RJZDogc3RyaW5nLCBzcGVjdHJ1bTogU3BlY3RydW1JZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90IHx8IHNsb3QudHlwZSAhPT0gJ2luZG9vcicgfHwgIXNsb3QudW5sb2NrZWQpIHJldHVybiBmYWxzZTtcblxuICAgIGlmIChzcGVjdHJ1bSA9PT0gJ2VjbycgJiYgIXNsb3QuZWNvVW5sb2NrZWQpIHtcbiAgICAgIGNvbnN0IGNvc3QgPSBTUEVDVFJVTVMuZWNvLnVwZ3JhZGVDb3N0O1xuICAgICAgaWYgKHRoaXMuY3JlZGl0cyA8IGNvc3QpIHtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYE5lZWQgJHtjb3N0fSBDcmVkaXRzIHRvIGluc3RhbGwgRWNvLVR1bmVkIExFRHMuYCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aGlzLmNyZWRpdHMgLT0gY29zdDtcbiAgICAgIHNsb3QuZWNvVW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndXBncmFkZScpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYEVjby1UdW5lZCBMRURzIGluc3RhbGxlZCBvbiAke3Nsb3QubGFiZWx9ISAtMjglIGtXIHBvd2VyIWAsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB9XG5cbiAgICBzbG90LnNwZWN0cnVtID0gc3BlY3RydW07XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2xlZF9zcGVjdHJ1bScpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBkaW1BbGxJbmRvb3JGbG9vcnMoKTogdm9pZCB7XG4gICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKHNsb3QudHlwZSA9PT0gJ2luZG9vcicgJiYgc2xvdC51bmxvY2tlZCAmJiBzbG90LmNyb3BJZCAmJiBzbG90LnNwZWN0cnVtICE9PSAnZGltJykge1xuICAgICAgICBzbG90LnNwZWN0cnVtID0gJ2RpbSc7XG4gICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdUb3dlciBMRURzIGRpbW1lZCB0byBwcm90ZWN0IHRoZSBjaXR5IHBvd2VyIGdyaWQhJywgdG9uZTogJ2VtZXJhbGQnIH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVCYXR0ZXJ5Qm9vc3QoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY29zdCA9IDIwO1xuICAgIGlmICh0aGlzLmNyZWRpdHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiBgTmVlZCAke2Nvc3R9IENyZWRpdHMgZm9yIEVtZXJnZW5jeSBCYXR0ZXJ5IEJvb3N0LmAsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5jcmVkaXRzIC09IGNvc3Q7XG4gICAgdGhpcy5ncmlkU3Bpa2UuYmF0dGVyeUJvb3N0UmVtYWluaW5nID0gMTQ7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndXBncmFkZScpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdCYWNrdXAgQmF0dGVyeSBvbmxpbmUhICsyNCBrVyBjYXBhY2l0eSBmb3IgMTRzLicsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHR1bmVVcFNsb3Qoc2xvdElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90cy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90SWQpO1xuICAgIGlmICghc2xvdCB8fCBzbG90LnR5cGUgIT09ICdpbmRvb3InIHx8ICFzbG90LnVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IDEyO1xuICAgIGlmIChzbG90LnB1bXBIZWFsdGggPj0gOTgpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGAke3Nsb3QubGFiZWx9IHB1bXBzIGFyZSBhbHJlYWR5IGF0IHBlYWsgY29uZGl0aW9uLmAsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY3JlZGl0cyA8IGNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGBOZWVkICR7Y29zdH0gQ3JlZGl0cyBmb3IgUHVtcCBUdW5lLVVwLmAsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3Qgd2FzUHJldmVudGF0aXZlID0gc2xvdC5wdW1wSGVhbHRoID49IDQwO1xuICAgIHRoaXMuY3JlZGl0cyAtPSBjb3N0O1xuICAgIHNsb3QucHVtcEhlYWx0aCA9IDEwMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdtYWludCcpO1xuICAgIGlmICh3YXNQcmV2ZW50YXRpdmUpIHtcbiAgICAgIHRoaXMuc2F0aXNmYWN0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnNhdGlzZmFjdGlvbiArIDIpO1xuICAgICAgdGhpcy5zY29yZSArPSAxNTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGBQcmV2ZW50YXRpdmUgVHVuZS1VcCBjb21wbGV0ZSBvbiAke3Nsb3QubGFiZWx9ISArMiUgU2F0aXNmYWN0aW9uLmAsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYCR7c2xvdC5sYWJlbH0gbWlzdGluZyBwdW1wcyByZXBhaXJlZCB0byAxMDAlIWAsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBoYXJ2ZXN0U2xvdChzbG90SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90IHx8ICFzbG90LmNyb3BJZCB8fCBzbG90Lmdyb3d0aCA8IDEpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGNyb3AgPSBDUk9QU1tzbG90LmNyb3BJZF07XG4gICAgY29uc3QgY2xhc3Nyb29tTXVsdCA9IHRoaXMudW5sb2NrZWRNb2R1bGVzLmluY2x1ZGVzKCdjbGFzc3Jvb20nKSA/IDEuMiA6IDEuMDtcbiAgICBjb25zdCBtaXNtYXRjaE11bHQgPSBzbG90LmlzTWlzbWF0Y2ggPyAwLjUgOiAxLjA7XG5cbiAgICBjb25zdCBjYWxvcmllcyA9IE1hdGgucm91bmQoY3JvcC5jYWxvcmllc1lpZWxkICogbWlzbWF0Y2hNdWx0ICogY2xhc3Nyb29tTXVsdCk7XG4gICAgY29uc3QgY3JlZGl0c0Vhcm5lZCA9IE1hdGgucm91bmQoY3JvcC5jcmVkaXRzWWllbGQgKiBtaXNtYXRjaE11bHQgKiBjbGFzc3Jvb21NdWx0KTtcbiAgICBjb25zdCBzYXRHYWluID0gc2xvdC5pc01pc21hdGNoID8gMCA6IGNyb3Auc2F0aXNmYWN0aW9uQm9udXM7XG5cbiAgICB0aGlzLmZvb2RTZWN1cml0eSArPSBjYWxvcmllcztcbiAgICB0aGlzLmNyZWRpdHMgKz0gY3JlZGl0c0Vhcm5lZDtcbiAgICB0aGlzLnNhdGlzZmFjdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5zYXRpc2ZhY3Rpb24gKyBzYXRHYWluKTtcbiAgICB0aGlzLmRlbGl2ZXJpZXNDb21wbGV0ZWQgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IGNhbG9yaWVzICsgY3JlZGl0c0Vhcm5lZDtcblxuICAgIGNvbnN0IHdhdGVyUGN0ID0gc2xvdC50eXBlID09PSAnaW5kb29yJyA/IGNyb3Aud2F0ZXJTYXZlZFBjdEluZG9vciA6IGNyb3Aud2F0ZXJTYXZlZFBjdE91dGRvb3I7XG4gICAgdGhpcy53YXRlckhpc3RvcnkucHVzaCh3YXRlclBjdCk7XG4gICAgaWYgKHRoaXMud2F0ZXJIaXN0b3J5Lmxlbmd0aCA+IDgpIHRoaXMud2F0ZXJIaXN0b3J5LnNoaWZ0KCk7XG5cbiAgICBjb25zdCBoYXJ2ZXN0ZWRDcm9wSWQgPSBzbG90LmNyb3BJZDtcbiAgICBjb25zdCB3YXNNaXNtYXRjaCA9IHNsb3QuaXNNaXNtYXRjaDtcbiAgICBzbG90LmNyb3BJZCA9IG51bGw7XG4gICAgc2xvdC5ncm93dGggPSAwO1xuICAgIHNsb3QuaXNNaXNtYXRjaCA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyIHx8IHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnaGFydmVzdCcpO1xuICAgIHRoaXMuZW1pdCgnaGFydmVzdGVkJywge1xuICAgICAgc2xvdElkLFxuICAgICAgY3JvcElkOiBoYXJ2ZXN0ZWRDcm9wSWQsXG4gICAgICBjYWxvcmllcyxcbiAgICAgIGNyZWRpdHM6IGNyZWRpdHNFYXJuZWQsXG4gICAgICBpc01pc21hdGNoOiB3YXNNaXNtYXRjaCxcbiAgICB9IGFzIEhhcnZlc3RFdmVudFBheWxvYWQpO1xuXG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHRleHQ6IGBEcm9uZSBkZWxpdmVyZWQgJHtjcm9wLnNob3J0TmFtZX0hICske2NhbG9yaWVzfSBGb29kIFx1MjAyMiArJHtjcmVkaXRzRWFybmVkfSBDcmVkaXRzYCxcbiAgICAgIHRvbmU6IHdhc01pc21hdGNoID8gJ3dhcm4nIDogJ2VtZXJhbGQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGhvc3RTY2hvb2xWaXNpdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY2hvb2xWaXNpdENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYE5leHQgU2Nob29sIFZpc2l0IHJlYWR5IGluICR7TWF0aC5jZWlsKHRoaXMuc2Nob29sVmlzaXRDb29sZG93bil9cy5gLFxuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3QgY29zdCA9IDIwO1xuICAgIGlmICh0aGlzLmNyZWRpdHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiBgTmVlZCAke2Nvc3R9IENyZWRpdHMgdG8gaG9zdCBhIFNjaG9vbCBWaXNpdC5gLCB0b25lOiAnd2FybicgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5jcmVkaXRzIC09IGNvc3Q7XG4gICAgdGhpcy5zYXRpc2ZhY3Rpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMuc2F0aXNmYWN0aW9uICsgMTIpO1xuICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgdGhpcy5zY2hvb2xWaXNpdENvb2xkb3duID0gdGhpcy51bmxvY2tlZE1vZHVsZXMuaW5jbHVkZXMoJ2NsYXNzcm9vbScpID8gMTggOiAyNjtcblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXQoJ3NjaG9vbFZpc2l0Jyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ1N0dWRlbnRzIHRvdXJlZCB0aGUgZ2xhc3MgdG93ZXIhICsxMiUgRGlzdHJpY3QgU2F0aXNmYWN0aW9uIScsIHRvbmU6ICdtYWdlbnRhJyB9KTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnc2Nob29sX3Zpc2l0Jyk7XG4gICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGluc3RhbGxSb29mdG9wTW9kdWxlKG1vZHVsZUlkOiBSb29mdG9wTW9kdWxlSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZE1vZHVsZXMuaW5jbHVkZXMobW9kdWxlSWQpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZGVmID0gUk9PRlRPUF9NT0RVTEVTW21vZHVsZUlkXTtcbiAgICBpZiAodGhpcy5zYXRpc2ZhY3Rpb24gPCBkZWYucmVxdWlyZWRTYXRpc2ZhY3Rpb24pIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6IGBSZWFjaCAke2RlZi5yZXF1aXJlZFNhdGlzZmFjdGlvbn0lIFNhdGlzZmFjdGlvbiAoaG9zdCBTY2hvb2wgVmlzaXRzISkgdG8gdW5sb2NrICR7ZGVmLm5hbWV9LmAsXG4gICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGhpcy5jcmVkaXRzIDwgZGVmLmNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6IGBOZWVkICR7ZGVmLmNvc3R9IENyZWRpdHMgdG8gaW5zdGFsbCAke2RlZi5uYW1lfS5gLCB0b25lOiAnd2FybicgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5jcmVkaXRzIC09IGRlZi5jb3N0O1xuICAgIHRoaXMudW5sb2NrZWRNb2R1bGVzLnB1c2gobW9kdWxlSWQpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiBgSW5zdGFsbGVkICR7ZGVmLm5hbWV9IG9uIHRoZSBUb3dlciBSb29mIWAsIHRvbmU6ICdlbWVyYWxkJyB9KTtcbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHcmlkU3Bpa2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ3JpZFNwaWtlLmFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuZ3JpZFNwaWtlLmFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5ncmlkU3Bpa2UudGltZVJlbWFpbmluZyA9IDE2O1xuICAgIHRoaXMuZ3JpZFNwaWtlLmNhcGFjaXR5RHJvcEt3ID0gMjA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICB0aGlzLmVtaXQoJ2dyaWRTcGlrZVN0YXJ0ZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnR1JJRCBTUElLRSEgQ2l0eSBwb3dlciBjYXBhY2l0eSBkcm9wcGVkIGJ5IDIwIGtXIScsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZ3JpZF9zcGlrZScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdGljayhkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjI1LCBNYXRoLm1heCgwLCBkdFNlY29uZHMpKSAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyO1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2Nob29sVmlzaXRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuc2Nob29sVmlzaXRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc2Nob29sVmlzaXRDb29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBHcmlkIFNwaWtlIGxpZmVjeWNsZVxuICAgIGlmICh0aGlzLmdyaWRTcGlrZS5iYXR0ZXJ5Qm9vc3RSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmdyaWRTcGlrZS5iYXR0ZXJ5Qm9vc3RSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmdyaWRTcGlrZS5iYXR0ZXJ5Qm9vc3RSZW1haW5pbmcgLSBkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ3JpZFNwaWtlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5ncmlkU3Bpa2UudGltZVJlbWFpbmluZyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmdyaWRTcGlrZS50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5ncmlkU3Bpa2UuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZ3JpZFNwaWtlLnRpbWVSZW1haW5pbmcgPSAwO1xuICAgICAgICB0aGlzLm5leHRHcmlkU3Bpa2VUaW1lciA9IDM4O1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnR3JpZCBTcGlrZSBjbGVhcmVkISBOb3JtYWwgcG93ZXIgY2FwYWNpdHkgcmVzdG9yZWQuJywgdG9uZTogJ2VtZXJhbGQnIH0pO1xuICAgICAgICAvLyBBdXRvbWF0aWNhbGx5IHJlc3RvcmUgZGltbWVkIGZsb29ycyB0byBlY28gb3Igc3RhbmRhcmRcbiAgICAgICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgICAgICBpZiAoc2xvdC50eXBlID09PSAnaW5kb29yJyAmJiBzbG90LnNwZWN0cnVtID09PSAnZGltJykge1xuICAgICAgICAgICAgc2xvdC5zcGVjdHJ1bSA9IHNsb3QuZWNvVW5sb2NrZWQgPyAnZWNvJyA6ICdzdGFuZGFyZCc7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjZW5hcmlvSW5kZXggPj0gMSB8fCB0aGlzLmVsYXBzZWRTZWNvbmRzID4gNDApIHtcbiAgICAgIHRoaXMubmV4dEdyaWRTcGlrZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMubmV4dEdyaWRTcGlrZVRpbWVyIDw9IDAgJiYgdGhpcy5nZXRMZWRMb2FkS3coKSA+IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR3JpZFNwaWtlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYnJvd25vdXQgPSB0aGlzLmlzQnJvd25vdXQoKTtcbiAgICBjb25zdCByYWlud2F0ZXJNdWx0ID0gdGhpcy51bmxvY2tlZE1vZHVsZXMuaW5jbHVkZXMoJ3JhaW53YXRlcicpID8gMC42NSA6IDEuMDtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBpZiAoIXNsb3QudW5sb2NrZWQgfHwgIXNsb3QuY3JvcElkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGNyb3AgPSBDUk9QU1tzbG90LmNyb3BJZF07XG5cbiAgICAgIGxldCByYXRlID0gMSAvIGNyb3AuZ3Jvd1NlY29uZHM7XG5cbiAgICAgIGlmIChzbG90LnR5cGUgPT09ICdpbmRvb3InKSB7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBTUEVDVFJVTVNbc2xvdC5zcGVjdHJ1bV07XG4gICAgICAgIHJhdGUgKj0gc3BlYy5zcGVlZE11bHQ7XG5cbiAgICAgICAgLy8gUHVtcCB3ZWFyIGR1cmluZyBhY3RpdmUgZ3Jvd3RoXG4gICAgICAgIGlmIChzbG90Lmdyb3d0aCA8IDEpIHtcbiAgICAgICAgICBzbG90LnB1bXBIZWFsdGggPSBNYXRoLm1heCgxMCwgc2xvdC5wdW1wSGVhbHRoIC0gZHQgKiAxLjQ1ICogcmFpbndhdGVyTXVsdCk7XG4gICAgICAgICAgaWYgKHNsb3QucHVtcEhlYWx0aCA8IDU1ICYmICF0aGlzLm1haW50Q29uY2VwdFRyaWdnZXJlZCkge1xuICAgICAgICAgICAgdGhpcy5tYWludENvbmNlcHRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ21haW50ZW5hbmNlJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNsb3QucHVtcEhlYWx0aCA8IDQwKSB7XG4gICAgICAgICAgcmF0ZSAqPSAwLjU1O1xuICAgICAgICB9XG4gICAgICAgIGlmIChicm93bm91dCkge1xuICAgICAgICAgIHJhdGUgKj0gMC4zNTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2xvdC5pc01pc21hdGNoKSB7XG4gICAgICAgIHJhdGUgKj0gMC43MjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJldkdyb3d0aCA9IHNsb3QuZ3Jvd3RoO1xuICAgICAgc2xvdC5ncm93dGggPSBNYXRoLm1pbigxLCBzbG90Lmdyb3d0aCArIHJhdGUgKiBkdCk7XG4gICAgICBpZiAocHJldkdyb3d0aCA8IDEgJiYgc2xvdC5ncm93dGggPj0gMSkge1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdtaXN0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRPbmNlKGNvbmNlcHRJZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcmVkJywgY29uY2VwdElkKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tNaWxlc3RvbmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yb29mdG9wQ29uY2VwdFRyaWdnZXJlZCAmJiB0aGlzLnNhdGlzZmFjdGlvbiA+PSA2MCkge1xuICAgICAgdGhpcy5yb29mdG9wQ29uY2VwdFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgncm9vZnRvcF9tb2R1bGVzJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZW5kbGVzc01vZGUpIHJldHVybjtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCk7XG4gICAgY29uc3Qgd2F0ZXJPayA9IHRoaXMuZ2V0V2F0ZXJTYXZlZFBjdCgpID49IHNjZW5hcmlvLm1pbldhdGVyU2F2ZWQ7XG4gICAgY29uc3QgZm9vZE9rID0gdGhpcy5mb29kU2VjdXJpdHkgPj0gc2NlbmFyaW8udGFyZ2V0Rm9vZDtcbiAgICBjb25zdCBzYXRPayA9IHRoaXMuc2F0aXNmYWN0aW9uID49IHNjZW5hcmlvLnRhcmdldFNhdGlzZmFjdGlvbjtcbiAgICBjb25zdCBtb2RPayA9IHRoaXMudW5sb2NrZWRNb2R1bGVzLmxlbmd0aCA+PSBzY2VuYXJpby5yZXF1aXJlZE1vZHVsZXM7XG5cbiAgICBpZiAoZm9vZE9rICYmIHNhdE9rICYmIHdhdGVyT2sgJiYgbW9kT2spIHtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHNjZW5hcmlvO1xuICAgICAgaWYgKHRoaXMuc2NlbmFyaW9JbmRleCA8IFNDRU5BUklPUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuc2NlbmFyaW9JbmRleCArPSAxO1xuICAgICAgICB0aGlzLmNyZWRpdHMgKz0gNDU7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzY2VuYXJpb0NsZWFyZWQnLCB7XG4gICAgICAgICAgY29tcGxldGVkLFxuICAgICAgICAgIG5leHQ6IHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCksXG4gICAgICAgICAgYWxsRG9uZTogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNTAwO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICd1cGdyYWRlJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2NlbmFyaW9DbGVhcmVkJywge1xuICAgICAgICAgIGNvbXBsZXRlZCxcbiAgICAgICAgICBuZXh0OiBudWxsLFxuICAgICAgICAgIGFsbERvbmU6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgc3BlZWRNdWx0aXBsaWVyOiB0aGlzLnNwZWVkTXVsdGlwbGllcixcbiAgICAgIGVsYXBzZWRTZWNvbmRzOiBOdW1iZXIodGhpcy5lbGFwc2VkU2Vjb25kcy50b0ZpeGVkKDIpKSxcbiAgICAgIHNjZW5hcmlvSW5kZXg6IHRoaXMuc2NlbmFyaW9JbmRleCxcbiAgICAgIHNjZW5hcmlvTmFtZTogdGhpcy5lbmRsZXNzTW9kZSA/ICdFbmRsZXNzIFN1c3RhaW5hYmxlIEh1YicgOiBzY2VuYXJpby5uYW1lLFxuICAgICAgZW5kbGVzc01vZGU6IHRoaXMuZW5kbGVzc01vZGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgd2F0ZXJTYXZlZFBjdDogdGhpcy5nZXRXYXRlclNhdmVkUGN0KCksXG4gICAgICBsZWRMb2FkS3c6IHRoaXMuZ2V0TGVkTG9hZEt3KCksXG4gICAgICBncmlkQ2FwYWNpdHlLdzogdGhpcy5nZXRHcmlkQ2FwYWNpdHlLdygpLFxuICAgICAgaXNCcm93bm91dDogdGhpcy5pc0Jyb3dub3V0KCksXG4gICAgICBmb29kU2VjdXJpdHk6IHRoaXMuZm9vZFNlY3VyaXR5LFxuICAgICAgdGFyZ2V0Rm9vZDogc2NlbmFyaW8udGFyZ2V0Rm9vZCxcbiAgICAgIHNhdGlzZmFjdGlvbjogTWF0aC5yb3VuZCh0aGlzLnNhdGlzZmFjdGlvbiksXG4gICAgICBjcmVkaXRzOiB0aGlzLmNyZWRpdHMsXG4gICAgICBkZWxpdmVyaWVzQ29tcGxldGVkOiB0aGlzLmRlbGl2ZXJpZXNDb21wbGV0ZWQsXG4gICAgICBzY2hvb2xWaXNpdENvb2xkb3duOiBNYXRoLmNlaWwodGhpcy5zY2hvb2xWaXNpdENvb2xkb3duKSxcbiAgICAgIHNlbGVjdGVkU2xvdElkOiB0aGlzLnNlbGVjdGVkU2xvdElkLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHNsb3RzOiB0aGlzLnNsb3RzLm1hcCgocykgPT4gKHsgLi4ucyB9KSksXG4gICAgICB1bmxvY2tlZE1vZHVsZXM6IFsuLi50aGlzLnVubG9ja2VkTW9kdWxlc10sXG4gICAgICBncmlkU3Bpa2U6IHsgLi4udGhpcy5ncmlkU3Bpa2UgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZFNsb3RJZDogdGhpcy5zZWxlY3RlZFNsb3RJZCxcbiAgICAgICAgZGVsaXZlcmllczogdGhpcy5kZWxpdmVyaWVzQ29tcGxldGVkLFxuICAgICAgICBjcmVkaXRzOiB0aGlzLmNyZWRpdHMsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDT05DRVBUUyxcbiAgQ1JPUF9PUkRFUixcbiAgQ1JPUFMsXG4gIFJPT0ZUT1BfTU9EVUxFUyxcbiAgUk9PRlRPUF9PUkRFUixcbiAgU1BFQ1RSVU1TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQgdHlwZSB7IFNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgU2ltU3RhdGVTbmFwc2hvdCwgU3BlY3RydW1JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuXG4gIHByaXZhdGUgZWxXYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2F0ZXInKSE7XG4gIHByaXZhdGUgZWxQb3dlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcG93ZXInKSE7XG4gIHByaXZhdGUgcGlsbFBvd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtcG93ZXInKSE7XG4gIHByaXZhdGUgZWxGb29kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mb29kJykhO1xuICBwcml2YXRlIGVsU2F0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zYXQnKSE7XG4gIHByaXZhdGUgZWxDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkaXRzJykhO1xuICBwcml2YXRlIGVsU2NlbmFyaW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjZW5hcmlvJykhO1xuXG4gIHByaXZhdGUgYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3Bpa2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JpZC1zcGlrZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgc3Bpa2VUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwaWtlLWJhbm5lci10ZXh0JykhO1xuICBwcml2YXRlIGJ0bkRpbUFsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGltLWFsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJhdHRlcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhdHRlcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gIHByaXZhdGUgYnRuU2tpcFR1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGluc3BOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtbmFtZScpITtcbiAgcHJpdmF0ZSBpbnNwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtdGFnJykhO1xuICBwcml2YXRlIGluc3BTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1zdGF0dXMnKSE7XG4gIHByaXZhdGUgaW5zcENvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtY29udHJvbHMnKSE7XG5cbiAgcHJpdmF0ZSByb29mdG9wQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm9vZnRvcC1jb3VudCcpITtcbiAgcHJpdmF0ZSBidG5TY2hvb2xWaXNpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2Nob29sLXZpc2l0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUm9vZnRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcm9vZnRvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RBcmVhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWFyZWEnKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIG1vZGFsQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFkZ2UnKSE7XG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBtb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpITtcbiAgcHJpdmF0ZSBtb2RhbEFjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYWN0aW9ucycpITtcblxuICBwcml2YXRlIGxhc3RJbnNwZWN0b3JTaWduYXR1cmUgPSAnJztcbiAgcHJpdmF0ZSBtb2RhbE9wZW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzaW06IFNpbXVsYXRpb24sIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEhhbmRsZXIpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzdGFydEhhbmRsZXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmIHRoaXMubW9kYWxPcGVuKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9IHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMSA/IDIgOiAxO1xuICAgICAgdGhpcy5idG5TcGVlZC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnNwZWVkTXVsdGlwbGllcn14YDtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRpbUFsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmRpbUFsbEluZG9vckZsb29ycygpKTtcbiAgICB0aGlzLmJ0bkJhdHRlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5hY3RpdmF0ZUJhdHRlcnlCb29zdCgpKTtcbiAgICB0aGlzLmJ0blNraXBUdXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2Nob29sVmlzaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5ob3N0U2Nob29sVmlzaXQoKSk7XG4gICAgdGhpcy5idG5Sb29mdG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuUm9vZnRvcE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGVDaGFuZ2VkJywgKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKGtleTogYW55KSA9PiB0aGlzLmF1ZGlvLnBsYXkoa2V5KSk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKHBheWxvYWQ6IHsgdGV4dDogc3RyaW5nOyB0b25lPzogc3RyaW5nIH0pID0+IHRoaXMuc2hvd1RvYXN0KHBheWxvYWQudGV4dCwgcGF5bG9hZC50b25lKSk7XG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHRUcmlnZ2VyZWQnLCAoY29uY2VwdElkOiBDb25jZXB0SWQpID0+IHRoaXMub3BlbkNvbmNlcHRNb2RhbChjb25jZXB0SWQpKTtcbiAgICB0aGlzLnNpbS5vbignc2NlbmFyaW9DbGVhcmVkJywgKGRhdGE6IHsgY29tcGxldGVkOiB7IG5hbWU6IHN0cmluZyB9OyBuZXh0OiB7IG5hbWU6IHN0cmluZzsgZGVzY3JpcHRpb246IHN0cmluZyB9IHwgbnVsbDsgYWxsRG9uZTogYm9vbGVhbiB9KSA9PiB7XG4gICAgICB0aGlzLm9wZW5TY2VuYXJpb01vZGFsKGRhdGEuY29tcGxldGVkLm5hbWUsIGRhdGEubmV4dCwgZGF0YS5hbGxEb25lKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUGxheWluZyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICAvLyBUb3Agc3RhdHNcbiAgICB0aGlzLmVsV2F0ZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLndhdGVyU2F2ZWRQY3R9JWA7XG4gICAgdGhpcy5lbFBvd2VyLnRleHRDb250ZW50ID0gYCR7c25hcC5sZWRMb2FkS3d9IC8gJHtzbmFwLmdyaWRDYXBhY2l0eUt3fSBrV2A7XG4gICAgdGhpcy5waWxsUG93ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc25hcC5pc0Jyb3dub3V0KTtcbiAgICB0aGlzLnBpbGxQb3dlci5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgIXNuYXAuaXNCcm93bm91dCAmJiBzbmFwLmxlZExvYWRLdyA+PSBzbmFwLmdyaWRDYXBhY2l0eUt3ICogMC44KTtcbiAgICB0aGlzLmVsRm9vZC50ZXh0Q29udGVudCA9IHNuYXAuZW5kbGVzc01vZGUgPyBgJHtzbmFwLmZvb2RTZWN1cml0eX1gIDogYCR7c25hcC5mb29kU2VjdXJpdHl9IC8gJHtzbmFwLnRhcmdldEZvb2R9YDtcbiAgICB0aGlzLmVsU2F0LnRleHRDb250ZW50ID0gYCR7c25hcC5zYXRpc2ZhY3Rpb259JWA7XG4gICAgdGhpcy5lbENyZWRpdHMudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNyZWRpdHN9Y2A7XG4gICAgdGhpcy5lbFNjZW5hcmlvLnRleHRDb250ZW50ID0gc25hcC5zY2VuYXJpb05hbWU7XG5cbiAgICAvLyBHcmlkIFNwaWtlIGJhbm5lclxuICAgIHRoaXMuc3Bpa2VCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNuYXAuZ3JpZFNwaWtlLmFjdGl2ZSk7XG4gICAgaWYgKHNuYXAuZ3JpZFNwaWtlLmFjdGl2ZSkge1xuICAgICAgY29uc3Qgc2VjcyA9IE1hdGguY2VpbChzbmFwLmdyaWRTcGlrZS50aW1lUmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3Bpa2VUZXh0LnRleHRDb250ZW50ID0gc25hcC5pc0Jyb3dub3V0XG4gICAgICAgID8gYEJST1dOT1VUISAoJHtzZWNzfXMpIExFRCBsb2FkIGV4Y2VlZHMgZ3JpZCBcdTIwMTQgZGltIGxpZ2h0cyBvciB1c2UgYmF0dGVyeSFgXG4gICAgICAgIDogYEdSSUQgU1BJS0UgKCR7c2Vjc31zKSBcdTIwMTQgQ2FwYWNpdHkgcmVkdWNlZCwgc3RheWluZyBzdGFibGUhYDtcbiAgICB9XG5cbiAgICAvLyBUdXRvcmlhbCBiYW5uZXJcbiAgICBjb25zdCBzaG93VHV0ID0gc25hcC50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggJiYgIXNuYXAuZ3JpZFNwaWtlLmFjdGl2ZTtcbiAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1R1dCk7XG4gICAgaWYgKHNob3dUdXQpIHtcbiAgICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSBgU3RlcCAke3NuYXAudHV0b3JpYWxTdGVwICsgMX0vJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXTtcbiAgICB9XG5cbiAgICAvLyBDb21tdW5pdHkgY2FyZFxuICAgIHRoaXMucm9vZnRvcENvdW50LnRleHRDb250ZW50ID0gYCR7c25hcC51bmxvY2tlZE1vZHVsZXMubGVuZ3RofS8zIE1vZHVsZXNgO1xuICAgIGlmIChzbmFwLnNjaG9vbFZpc2l0Q29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmJ0blNjaG9vbFZpc2l0LnRleHRDb250ZW50ID0gYFNjaG9vbCBWaXNpdCAoJHtzbmFwLnNjaG9vbFZpc2l0Q29vbGRvd259cylgO1xuICAgICAgdGhpcy5idG5TY2hvb2xWaXNpdC5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuU2Nob29sVmlzaXQudGV4dENvbnRlbnQgPSAnU2Nob29sIFZpc2l0ICgyMGMgXHUyMDIyICsxMiUgU2F0KSc7XG4gICAgICB0aGlzLmJ0blNjaG9vbFZpc2l0LmRpc2FibGVkID0gc25hcC5jcmVkaXRzIDwgMjA7XG4gICAgfVxuXG4gICAgLy8gSW5zcGVjdG9yIGhlYWRlclxuICAgIGNvbnN0IHNsb3QgPSBzbmFwLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNuYXAuc2VsZWN0ZWRTbG90SWQpID8/IHNuYXAuc2xvdHNbMF07XG4gICAgdGhpcy5pbnNwTmFtZS50ZXh0Q29udGVudCA9IHNsb3QubGFiZWw7XG4gICAgdGhpcy5pbnNwVGFnLnRleHRDb250ZW50ID0gc2xvdC50eXBlID09PSAnaW5kb29yJyA/ICdBZXJvcG9uaWMgVG93ZXInIDogJ1N1bmxpdCBTb2lsIEZpZWxkJztcbiAgICB0aGlzLmluc3BUYWcuY2xhc3NOYW1lID0gYHpvbmUtdGFnICR7c2xvdC50eXBlfWA7XG5cbiAgICBpZiAoIXNsb3QudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy50ZXh0Q29udGVudCA9IGBMb2NrZWQgRmxvb3IgXHUyMDIyIEV4cGFuZCBmb3IgJHtzbG90LnVubG9ja0Nvc3R9IENyZWRpdHNgO1xuICAgIH0gZWxzZSBpZiAoc2xvdC5jcm9wSWQpIHtcbiAgICAgIGNvbnN0IGNyb3AgPSBDUk9QU1tzbG90LmNyb3BJZF07XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNsb3QuZ3Jvd3RoICogMTAwKTtcbiAgICAgIGNvbnN0IHB1bXBTdHIgPSBzbG90LnR5cGUgPT09ICdpbmRvb3InID8gYCBcdTIwMjIgUHVtcCAke01hdGgucm91bmQoc2xvdC5wdW1wSGVhbHRoKX0lYCA6ICcgXHUyMDIyIEZyZWUgMCBrVyBTdW5saWdodCc7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSBgJHtjcm9wLm5hbWV9ICgke3BjdH0lKSR7cHVtcFN0cn1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPVxuICAgICAgICBzbG90LnR5cGUgPT09ICdpbmRvb3InXG4gICAgICAgICAgPyBgUmVhZHkgdG8gcGxhbnQgXHUyMDIyIElkZWFsOiBHcmVlbnMsIEhlcmJzICYgQmVycmllcyBcdTIwMjIgUHVtcCAke01hdGgucm91bmQoc2xvdC5wdW1wSGVhbHRoKX0lYFxuICAgICAgICAgIDogJ1JlYWR5IHRvIHBsYW50IFx1MjAyMiBJZGVhbDogR29sZGVuIFdoZWF0ICYgU3VubGl0IFJpY2UgKDAga1cgTEVEKSc7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBpbnNwZWN0b3IgY29udHJvbHMgb25seSB3aGVuIHN0cnVjdHVyYWwgc3RhdGUgY2hhbmdlc1xuICAgIGNvbnN0IHJlYWR5RmxhZyA9IHNsb3QuY3JvcElkICYmIHNsb3QuZ3Jvd3RoID49IDEgPyAnMScgOiAnMCc7XG4gICAgY29uc3QgbG93UHVtcEZsYWcgPSBzbG90LnB1bXBIZWFsdGggPCA5MCA/ICcxJyA6ICcwJztcbiAgICBjb25zdCBzaWcgPSBgJHtzbG90LmlkfXwke3Nsb3QudW5sb2NrZWR9fCR7c2xvdC5jcm9wSWR9fCR7cmVhZHlGbGFnfXwke3Nsb3Quc3BlY3RydW19fCR7c2xvdC5lY29VbmxvY2tlZH18JHtsb3dQdW1wRmxhZ318JHtzbmFwLmNyZWRpdHMgPj0gMTV9YDtcbiAgICBpZiAoc2lnICE9PSB0aGlzLmxhc3RJbnNwZWN0b3JTaWduYXR1cmUpIHtcbiAgICAgIHRoaXMubGFzdEluc3BlY3RvclNpZ25hdHVyZSA9IHNpZztcbiAgICAgIHRoaXMucmVidWlsZEluc3BlY3RvckNvbnRyb2xzKHNsb3QsIHNuYXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEluc3BlY3RvckNvbnRyb2xzKHNsb3Q6IFNpbVN0YXRlU25hcHNob3RbJ3Nsb3RzJ11bbnVtYmVyXSwgc25hcDogU2ltU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaW5zcENvbnRyb2xzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKCFzbG90LnVubG9ja2VkKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2FjdGlvbi1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYFVubG9jayAke3Nsb3QubGFiZWx9ICgke3Nsb3QudW5sb2NrQ29zdH1jKWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS51bmxvY2tTbG90KHNsb3QuaWQpKTtcbiAgICAgIHRoaXMuaW5zcENvbnRyb2xzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFzbG90LmNyb3BJZCkge1xuICAgICAgLy8gU2hvdyBhbGwgNSBjcm9wcyB3aXRoIGNsZWFyIGlkZWFsIHZzIG1pc21hdGNoIHN0eWxpbmdcbiAgICAgIGZvciAoY29uc3QgY3JvcElkIG9mIENST1BfT1JERVIpIHtcbiAgICAgICAgY29uc3QgY3JvcCA9IENST1BTW2Nyb3BJZF07XG4gICAgICAgIGNvbnN0IGlzSWRlYWwgPSBjcm9wLmlkZWFsU3lzdGVtID09PSBzbG90LnR5cGU7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gYGNyb3AtYnRuICR7aXNJZGVhbCA/ICdpZGVhbCcgOiAnbWlzbWF0Y2gnfWA7XG4gICAgICAgIGNvbnN0IHBvd2VyTm90ZSA9IHNsb3QudHlwZSA9PT0gJ2luZG9vcicgPyBgJHtjcm9wLmJhc2VLd0luZG9vcn1rV2AgOiAnMGtXIFN1bic7XG4gICAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGltZyBzcmM9XCIke2Nyb3Auc3ByaXRlUGF0aH1cIiBhbHQ9XCIke2Nyb3Auc2hvcnROYW1lfVwiPlxuICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjLW5hbWVcIj4ke2Nyb3Auc2hvcnROYW1lfSAoJHtjcm9wLnBsYW50Q29zdH1jKTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYy1tZXRhXCI+JHtpc0lkZWFsID8gJ0lkZWFsJyA6ICdNaXNtYXRjaCd9IFx1MjAyMiAke3Bvd2VyTm90ZX08L3NwYW4+XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICBgO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5wbGFudENyb3Aoc2xvdC5pZCwgY3JvcElkKSk7XG4gICAgICAgIHRoaXMuaW5zcENvbnRyb2xzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ3JvcCBpcyBncm93aW5nIG9yIHJlYWR5XG4gICAgaWYgKHNsb3QuZ3Jvd3RoID49IDEpIHtcbiAgICAgIGNvbnN0IGhhcnZlc3RCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGhhcnZlc3RCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgaGFydmVzdEJ0bi5jbGFzc05hbWUgPSAnYWN0aW9uLWJ0bic7XG4gICAgICBoYXJ2ZXN0QnRuLnRleHRDb250ZW50ID0gJ0hhcnZlc3QgJiBEcm9uZSBEZWxpdmVyISc7XG4gICAgICBoYXJ2ZXN0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uaGFydmVzdFNsb3Qoc2xvdC5pZCkpO1xuICAgICAgdGhpcy5pbnNwQ29udHJvbHMuYXBwZW5kQ2hpbGQoaGFydmVzdEJ0bik7XG4gICAgfVxuXG4gICAgaWYgKHNsb3QudHlwZSA9PT0gJ2luZG9vcicpIHtcbiAgICAgIGNvbnN0IHNwZWNPcmRlcjogU3BlY3RydW1JZFtdID0gWydzdGFuZGFyZCcsICdlY28nLCAndHVyYm8nLCAnZGltJ107XG4gICAgICBmb3IgKGNvbnN0IHNwZWNJZCBvZiBzcGVjT3JkZXIpIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFNQRUNUUlVNU1tzcGVjSWRdO1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY29uc3QgaXNBY3RpdmUgPSBzbG90LnNwZWN0cnVtID09PSBzcGVjSWQ7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSBgYWN0aW9uLWJ0biBzZWNvbmRhcnkgJHtpc0FjdGl2ZSA/ICdhY3RpdmUtc3BlYycgOiAnJ31gO1xuICAgICAgICBpZiAoc3BlY0lkID09PSAnZWNvJyAmJiAhc2xvdC5lY29VbmxvY2tlZCkge1xuICAgICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBVcGdyYWRlIEVjbyBMRUQgKCR7c3BlYy51cGdyYWRlQ29zdH1jKWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYnRuLnRleHRDb250ZW50ID0gc3BlYy5zaG9ydE5hbWU7XG4gICAgICAgIH1cbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2V0U3BlY3RydW0oc2xvdC5pZCwgc3BlY0lkKSk7XG4gICAgICAgIHRoaXMuaW5zcENvbnRyb2xzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG1haW50QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBtYWludEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBtYWludEJ0bi5jbGFzc05hbWUgPSBzbG90LnB1bXBIZWFsdGggPCA1NSA/ICdhY3Rpb24tYnRuIGFtYmVyJyA6ICdhY3Rpb24tYnRuIHNlY29uZGFyeSc7XG4gICAgICBtYWludEJ0bi50ZXh0Q29udGVudCA9IGBQdW1wIFR1bmUtVXAgKDEyYylgO1xuICAgICAgbWFpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS50dW5lVXBTbG90KHNsb3QuaWQpKTtcbiAgICAgIHRoaXMuaW5zcENvbnRyb2xzLmFwcGVuZENoaWxkKG1haW50QnRuKTtcbiAgICB9IGVsc2UgaWYgKHNsb3QuZ3Jvd3RoIDwgMSkge1xuICAgICAgY29uc3Qgbm90ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG5vdGUuY2xhc3NOYW1lID0gJ2luc3BlY3Rvci1zdWInO1xuICAgICAgbm90ZS50ZXh0Q29udGVudCA9IGBHcm93aW5nIG5hdHVyYWxseSBpbiBmcmVlIG91dGRvb3Igc3VubGlnaHQgKDAga1cgZWxlY3RyaWNpdHkpLmA7XG4gICAgICB0aGlzLmluc3BDb250cm9scy5hcHBlbmRDaGlsZChub3RlKTtcbiAgICB9XG5cbiAgICAvLyBBbHNvIGFsbG93IHF1aWNrIHN3aXRjaGluZyB0byBvdGhlciBzbG90cyBvbiBtb2JpbGUvZGVza3RvcFxuICAgIGNvbnN0IG90aGVySGludCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIG90aGVySGludC50eXBlID0gJ2J1dHRvbic7XG4gICAgb3RoZXJIaW50LmNsYXNzTmFtZSA9ICdhY3Rpb24tYnRuIHNlY29uZGFyeSc7XG4gICAgY29uc3QgbmV4dElkeCA9IChzbmFwLnNsb3RzLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gc2xvdC5pZCkgKyAxKSAlIHNuYXAuc2xvdHMubGVuZ3RoO1xuICAgIG90aGVySGludC50ZXh0Q29udGVudCA9IGBOZXh0IFpvbmUgXHUyMTkyYDtcbiAgICBvdGhlckhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZWxlY3RTbG90KHNuYXAuc2xvdHNbbmV4dElkeF0uaWQpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5zcENvbnRyb2xzLmFwcGVuZENoaWxkKG90aGVySGludCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0TW9kYWwoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBDT05DRVBUU1tjb25jZXB0SWRdO1xuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgZGVmLmJhZGdlLFxuICAgICAgZGVmLnRpdGxlLFxuICAgICAgYDxwPiR7ZGVmLmV4cGxhbmF0aW9ufTwvcD48ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtkZWYucmVhbFdvcmxkfTwvZGl2PmAsXG4gICAgICBbeyBsYWJlbDogJ0dvdCBJdCEnLCBwcmltYXJ5OiB0cnVlLCBvbkNsaWNrOiAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSB9XVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1zSHRtbCA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICA8cD4ke2MuZXhwbGFuYXRpb259PC9wPlxuICAgICAgICA8L2Rpdj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gICAgdGhpcy5vcGVuTW9kYWwoJ0tcdTIwMTMxMiBFY28tQWdyaXRlY2ggR2xvc3NhcnknLCAnSG93IFVyYmFuIFZlcnRpY2FsIEZhcm1pbmcgV29ya3MnLCBgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWxpc3RcIj4ke2l0ZW1zSHRtbH08L2Rpdj5gLCBbXG4gICAgICB7IGxhYmVsOiAnQmFjayB0byBUb3dlcicsIHByaW1hcnk6IHRydWUsIG9uQ2xpY2s6ICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpIH0sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Sb29mdG9wTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3Qgcm93cyA9IFJPT0ZUT1BfT1JERVIubWFwKChtb2RJZCkgPT4ge1xuICAgICAgY29uc3QgZGVmID0gUk9PRlRPUF9NT0RVTEVTW21vZElkXTtcbiAgICAgIGNvbnN0IGluc3RhbGxlZCA9IHNuYXAudW5sb2NrZWRNb2R1bGVzLmluY2x1ZGVzKG1vZElkKTtcbiAgICAgIGNvbnN0IHNhdE1ldCA9IHNuYXAuc2F0aXNmYWN0aW9uID49IGRlZi5yZXF1aXJlZFNhdGlzZmFjdGlvbjtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCIgc3R5bGU9XCJkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2dhcDoxMHB4O1wiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDQ+JHtkZWYubmFtZX0gJHtpbnN0YWxsZWQgPyAnKEluc3RhbGxlZCknIDogJyd9PC9oND5cbiAgICAgICAgICAgIDxwPiR7ZGVmLmJlbmVmaXRUZXh0fTwvcD5cbiAgICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6Izk5Y2JkNDttYXJnaW4tdG9wOjRweDtcIj5SZXF1aXJlcyAke2RlZi5yZXF1aXJlZFNhdGlzZmFjdGlvbn0lIFNhdGlzZmFjdGlvbiBcdTIwMjIgQ29zdDogJHtkZWYuY29zdH0gQ3JlZGl0czwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biAke2luc3RhbGxlZCA/ICdzZWNvbmRhcnknIDogJyd9XCIgZGF0YS1pbnN0YWxsLW1vZD1cIiR7bW9kSWR9XCIgJHtpbnN0YWxsZWQgfHwgIXNhdE1ldCB8fCBzbmFwLmNyZWRpdHMgPCBkZWYuY29zdCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgICAke2luc3RhbGxlZCA/ICdBY3RpdmUnIDogc2F0TWV0ID8gYEluc3RhbGwgKCR7ZGVmLmNvc3R9YylgIDogYE5lZWQgJHtkZWYucmVxdWlyZWRTYXRpc2ZhY3Rpb259JSBTYXRgfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoJ1Jvb2Z0b3AgU3VzdGFpbmFiaWxpdHkgQmF5JywgJ1VubG9jayBDbGVhbi1UZWNoIFJvb2Z0b3AgTW9kdWxlcycsIGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktbGlzdFwiPiR7cm93c308L2Rpdj5gLCBbXG4gICAgICB7IGxhYmVsOiAnQ2xvc2UnLCBwcmltYXJ5OiB0cnVlLCBvbkNsaWNrOiAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSB9LFxuICAgIF0pO1xuXG4gICAgdGhpcy5tb2RhbEJvZHkucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtaW5zdGFsbC1tb2RdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vZElkID0gKGJ0biBhcyBIVE1MRWxlbWVudCkuZGF0YXNldC5pbnN0YWxsTW9kIGFzIGFueTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLmluc3RhbGxSb29mdG9wTW9kdWxlKG1vZElkKSkge1xuICAgICAgICAgIHRoaXMub3BlblJvb2Z0b3BNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblNjZW5hcmlvTW9kYWwoXG4gICAgY29tcGxldGVkTmFtZTogc3RyaW5nLFxuICAgIG5leHQ6IHsgbmFtZTogc3RyaW5nOyBkZXNjcmlwdGlvbjogc3RyaW5nIH0gfCBudWxsLFxuICAgIGFsbERvbmU6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgaWYgKGFsbERvbmUpIHtcbiAgICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgICAnQ2l0eSBNaWxlc3RvbmUgQWNoaWV2ZWQhJyxcbiAgICAgICAgJ1plcm8tUnVub2ZmIEZvb2QgSHViIENvbXBsZXRlIScsXG4gICAgICAgIGA8cD5BbWF6aW5nIHdvcmssIFVyYmFuIEFncml0ZWNoIFBsYW5uZXIhIFlvdSBiYWxhbmNlZCBuZW9uIExFRCBlbmVyZ3kgbWF0aCwgc2F2ZWQgd2F0ZXIgd2l0aCBhZXJvcG9uaWNzLCBncmV3IHN1bmxpdCBzdGFwbGUgZ3JhaW5zLCBhbmQgcmFsbGllZCB5b3VyIGNvbW11bml0eS48L3A+XG4gICAgICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj48c3Ryb25nPkNvbnRpbnVlIFBsYXlpbmc6PC9zdHJvbmc+IEVuZGxlc3MgTW9kZSBpcyBub3cgdW5sb2NrZWQgc28geW91IGNhbiBrZWVwIGV4cGFuZGluZyB5b3VyIHRvd2VyIGFuZCBleHBlcmltZW50aW5nITwvZGl2PmAsXG4gICAgICAgIFtcbiAgICAgICAgICB7IGxhYmVsOiAnUGxheSBFbmRsZXNzIE1vZGUnLCBwcmltYXJ5OiB0cnVlLCBvbkNsaWNrOiAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGxhYmVsOiAnUmVzdGFydCBTY2VuYXJpbyAxJyxcbiAgICAgICAgICAgIHByaW1hcnk6IGZhbHNlLFxuICAgICAgICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgICAgdGhpcy5zaW0ucmVzZXRSdW4oJ3BsYXlpbmcnKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXVxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAgICdTdGFnZSBDb21wbGV0ZSEgKzQ1IENyZWRpdHMnLFxuICAgICAgICBgJHtjb21wbGV0ZWROYW1lfSBDbGVhcmVkIWAsXG4gICAgICAgIGA8cD5OZXh0IHVwOiA8c3Ryb25nPiR7bmV4dD8ubmFtZX08L3N0cm9uZz48L3A+PHA+JHtuZXh0Py5kZXNjcmlwdGlvbn08L3A+YCxcbiAgICAgICAgW3sgbGFiZWw6ICdDb250aW51ZSEnLCBwcmltYXJ5OiB0cnVlLCBvbkNsaWNrOiAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSB9XVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbChcbiAgICBiYWRnZTogc3RyaW5nLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgYm9keUh0bWw6IHN0cmluZyxcbiAgICBidXR0b25zOiBBcnJheTx7IGxhYmVsOiBzdHJpbmc7IHByaW1hcnk6IGJvb2xlYW47IG9uQ2xpY2s6ICgpID0+IHZvaWQgfT5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5tb2RhbEJhZGdlLnRleHRDb250ZW50ID0gYmFkZ2U7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gYm9keUh0bWw7XG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgYnV0dG9ucykge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGVsLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGVsLmNsYXNzTmFtZSA9IGIucHJpbWFyeSA/ICdhY3Rpb24tYnRuJyA6ICdhY3Rpb24tYnRuIHNlY29uZGFyeSc7XG4gICAgICBlbC50ZXh0Q29udGVudCA9IGIubGFiZWw7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICBiLm9uQ2xpY2soKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5tb2RhbEFjdGlvbnMuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KHRleHQ6IHN0cmluZywgdG9uZSA9ICdlbWVyYWxkJyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZWwuY2xhc3NOYW1lID0gYHRvYXN0LW1zZyAke3RvbmV9YDtcbiAgICBlbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEFyZWEuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0sIDM2MDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFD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QjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFVBQVU7QUFBQSxJQUNwQixDQUFDO0FBR0QsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLFVBQVU7QUFDckQsZ0JBQU0sZUFBZTtBQUNyQixjQUFJLFNBQVM7QUFBQSxRQUNmLENBQUM7QUFDRCxlQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxjQUFJLFNBQVM7QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLElBQUksWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxHQUFHLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXLFFBQWdCO0FBQ3pCLFlBQUksV0FBVyxNQUFNO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFVBQVUsUUFBUSxRQUFRO0FBQ3hCLGVBQU8sSUFBSSxVQUFVLFFBQVEsTUFBTTtBQUFBLE1BQ3JDO0FBQUEsTUFDQSxZQUFZLFFBQWdCO0FBQzFCLGVBQU8sSUFBSSxZQUFZLE1BQU07QUFBQSxNQUMvQjtBQUFBLE1BQ0EsWUFBWSxRQUFRLFVBQVU7QUFDNUIsZUFBTyxJQUFJLFlBQVksUUFBUSxRQUFRO0FBQUEsTUFDekM7QUFBQSxNQUNBLFdBQVcsUUFBZ0I7QUFDekIsZUFBTyxJQUFJLFdBQVcsTUFBTTtBQUFBLE1BQzlCO0FBQUEsTUFDQSwwQkFBMEI7QUFDeEIsWUFBSSxpQkFBaUI7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsWUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
