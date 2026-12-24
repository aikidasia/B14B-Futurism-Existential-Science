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

  // ../tmp/pf-build-phaser-shim-vbOj1j/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-vbOj1j/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "wca_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_nature.mp3",
        water: "assets/audio/sfx_water.wav",
        build: "assets/audio/sfx_build.wav",
        plant: "assets/audio/sfx_plant.wav",
        bird: "assets/audio/sfx_bird.wav",
        wolf: "assets/audio/sfx_wolf.wav",
        milestone: "assets/audio/sfx_milestone.wav",
        ui: "assets/audio/sfx_ui.wav",
        warning: "assets/audio/sfx_warning.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.7,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/education.ts
  var TOOLS = [
    {
      id: "erosion_sill",
      name: "Log & Stone Sill",
      shortName: "Stone Sill",
      cost: 20,
      icon: "assets/sprites/erosion_sill.png",
      hint: "Place on a steep Gully tile (upper-left) to slow storm runoff and stop soil erosion."
    },
    {
      id: "beaver_dam",
      name: "Beaver-Dam Wetland",
      shortName: "Beaver Dam",
      cost: 25,
      icon: "assets/sprites/beaver_dam.png",
      hint: "Place on a dry Riverbed tile to pool water and hydrate nearby parched soil into emerald wetlands."
    },
    {
      id: "willow_stakes",
      name: "Deep-Root Willows",
      shortName: "Willows",
      cost: 15,
      icon: "assets/sprites/willow_stakes.png",
      hint: "Plant on soil next to the river or gully to anchor banks with deep roots and extend moisture."
    },
    {
      id: "native_polyculture",
      name: "Native Polyculture",
      shortName: "Polyculture",
      cost: 25,
      icon: "assets/sprites/native_polyculture.png",
      hint: "Plant a diverse mix of wildflowers, sedges & trees on moist green soil. Attracts seed-spreading songbirds!"
    },
    {
      id: "monoculture_pine",
      name: "Timber Monoculture",
      shortName: "Monoculture",
      cost: 15,
      icon: "assets/sprites/monoculture_pine.png",
      hint: "Single-species pine row. Cheap, but attracts no birds and is vulnerable to pests & drought!",
      isMonoculture: true
    },
    {
      id: "wildlife_overpass",
      name: "Wildlife Overpass",
      shortName: "Overpass",
      cost: 40,
      icon: "assets/sprites/wildlife_overpass.png",
      hint: "Build across the gray Highway to reconnect the West Basin and East Parkland for wildlife."
    },
    {
      id: "reintro_beaver",
      name: "Reintroduce Beavers",
      shortName: "Beavers",
      cost: 30,
      icon: "assets/sprites/beaver.png",
      hint: "Place near a Beaver Dam (needs 1+ Dam & 1+ Willows). Beavers expand wetlands automatically!",
      isWildlife: true
    },
    {
      id: "reintro_grazer",
      name: "Native Grazers",
      shortName: "Grazers",
      cost: 35,
      icon: "assets/sprites/grazer.png",
      hint: "Place on green meadow (needs 2+ Polycultures & 1+ Overpass). Grazers fertilize soil across both parks!",
      isWildlife: true
    },
    {
      id: "reintro_wolf",
      name: "Timber Wolves",
      shortName: "Wolves",
      cost: 45,
      icon: "assets/sprites/wolf.png",
      hint: "Place in parkland (needs Native Grazers & Overpass). Wolves keep grazers moving so riverbanks thrive!",
      isWildlife: true
    }
  ];
  var CONCEPTS = {
    erosion_sill: {
      id: "erosion_sill",
      title: "Cascading Erosion Sills",
      tag: "Watershed Engineering",
      icon: "assets/sprites/erosion_sill.png",
      definition: "Stepped barriers of local stones and logs placed across steep gullies to slow rushing rainwater, trap fertile silt, and stop the ground from washing away.",
      whyItWorks: "Fast water cuts deep scars into dry land. By breaking a steep drop into gentle steps, water slows down and soaks back into the soil instead of flooding downstream.",
      realWorld: 'Conservation teams and student volunteers build "one-rock dams" and Zeedyk log sills across the American Southwest to heal eroded rangelands.'
    },
    hydrology_beaver: {
      id: "hydrology_beaver",
      title: "Natural Hydrology & Beaver Dams",
      tag: "Water Cycle & Wetlands",
      icon: "assets/sprites/beaver_dam.png",
      definition: "Hydrology is how water moves through the land. Beaver dams act like natural sponges\u2014holding water in calm ponds that refill underground water tables.",
      whyItWorks: "Instead of vanishing in one day after a storm, pooled water slowly seeps sideways into dry banks, turning dusty beige soil into lush emerald wetlands all summer.",
      realWorld: 'Engineers now install "Beaver Dam Analogs" (woven wooden posts) in dry creeks to invite wild beavers back, which dramatically reduces wildfire severity.'
    },
    willow_roots: {
      id: "willow_roots",
      title: "Deep-Root Willow Stakes",
      tag: "Riparian Stabilization",
      icon: "assets/sprites/willow_stakes.png",
      definition: "Live cuttings of native willow branches pushed directly into damp stream banks. They quickly sprout dense webs of deep roots that hold soil together.",
      whyItWorks: "Willow roots act like natural rebar inside mud banks, shading cool water for fish and providing food and building branches for beavers.",
      realWorld: 'Park rangers call this "live staking"\u2014it is one of the fastest, lowest-cost ways communities restore crumbling stream banks after floods.'
    },
    polyculture_vs_mono: {
      id: "polyculture_vs_mono",
      title: "Native Polyculture vs. Monoculture",
      tag: "Biodiversity Principle",
      icon: "assets/sprites/native_polyculture.png",
      definition: "A polyculture mixes many native plants (wildflowers, grasses, shrubs, trees) together. A monoculture plants only one identical tree species in straight rows.",
      whyItWorks: "Diverse plants share nutrients underground, shelter pollinators, and resist pests. In a monoculture, one beetle or drought can wipe out the entire plantation at once!",
      realWorld: "Modern climate projects are shifting away from single-species timber rows toward native polyculture forests that store carbon more safely for centuries."
    },
    songbird_dispersal: {
      id: "songbird_dispersal",
      title: "Migratory Songbird Seed Dispersal",
      tag: "Living Ecosystem Engine",
      icon: "assets/sprites/songbird.png",
      definition: "When native polycultures bloom with berries and insects, migratory songbirds arrive to nest\u2014carrying and dropping native seeds across neighboring land.",
      whyItWorks: "Nature starts planting for you! Bird-dispersed seeds reach spots people never planted, accelerating forest and meadow recovery automatically.",
      realWorld: "In tropical and temperate rewilding sites, simply adding native fruit-bearing perches can double the speed of natural forest regrowth."
    },
    wildlife_corridor: {
      id: "wildlife_corridor",
      title: "Wildlife Highway Overpasses",
      tag: "Habitat Connectivity",
      icon: "assets/sprites/wildlife_overpass.png",
      definition: "A vegetated land bridge built over a busy road so animals can safely cross between fragmented parks without risking highway traffic.",
      whyItWorks: "Highways chop wild habitats into tiny islands, trapping populations. Green corridors reconnect food, water, and healthy genetic diversity across whole regions.",
      realWorld: "Famous wildlife crossings in Banff National Park (Canada) and the Wallis Annenberg Crossing (California) have cut wildlife-vehicle collisions by over 80%."
    },
    carbon_storage: {
      id: "carbon_storage",
      title: "Wetland Carbon Storage",
      tag: "Climate Resilience",
      icon: "assets/sprites/beaver_dam.png",
      definition: "Wetland soils lock away carbon from the atmosphere inside waterlogged roots and organic peat, keeping greenhouse gases safely stored underground.",
      whyItWorks: "Per acre, healthy wetlands and diverse native soils store far more long-term carbon than dry timber plantations\u2014and resist burning during wildfires.",
      realWorld: "Wetlands cover only about 6% of Earth\u2019s land yet store nearly one-third of all land-based soil carbon worldwide."
    },
    trophic_cascade: {
      id: "trophic_cascade",
      title: "Trophic Cascades",
      tag: "Food-Web Balance",
      icon: "assets/sprites/wolf.png",
      definition: "A powerful ecological chain reaction where top predators (like wolves) balance prey behavior (like elk/deer), allowing plants, rivers, and entire landscapes to recover.",
      whyItWorks: "Without wolves, grazers stay in one spot and overeat young river willows. When wolves return, grazers keep moving\u2014letting riverside forests and beaver ponds flourish!",
      realWorld: "After wolves returned to Yellowstone National Park in 1995, recovering willows and aspens helped beaver colonies rebound and even stabilized meandering riverbanks."
    }
  };
  var CONCEPT_ORDER = [
    "erosion_sill",
    "hydrology_beaver",
    "willow_roots",
    "polyculture_vs_mono",
    "songbird_dispersal",
    "wildlife_corridor",
    "carbon_storage",
    "trophic_cascade"
  ];
  var TUTORIAL_STEPS = [
    {
      step: 0,
      tag: "STEP 1/6",
      instruction: "Dry Riverbed Tutorial: Select Stone Sill and tap a glowing steep Gully tile (top-left) to slow storm runoff.",
      focusTool: "erosion_sill",
      checkComplete: (s) => s.counts.sills >= 1
    },
    {
      step: 1,
      tag: "STEP 2/6",
      instruction: "Great! Now select Beaver Dam and place it on a glowing dry Riverbed tile to pool water and hydrate the soil.",
      focusTool: "beaver_dam",
      checkComplete: (s) => s.counts.dams >= 1
    },
    {
      step: 2,
      tag: "STEP 3/6",
      instruction: "Water is pooling! Plant Deep-Root Willows on a moist soil tile next to the river to stabilize the bank.",
      focusTool: "willow_stakes",
      checkComplete: (s) => s.counts.willows >= 1
    },
    {
      step: 3,
      tag: "STEP 4/6",
      instruction: "Now plant 2 Native Polycultures on emerald soil to attract Migratory Songbirds that spread seeds!",
      focusTool: "native_polyculture",
      checkComplete: (s) => s.counts.polycultures >= 2
    },
    {
      step: 4,
      tag: "STEP 5/6",
      instruction: "Connect the parks! Build a Wildlife Overpass across the gray Highway to link the West Basin and East Parkland.",
      focusTool: "wildlife_overpass",
      checkComplete: (s) => s.counts.overpasses >= 1
    },
    {
      step: 5,
      tag: "STEP 6/6",
      instruction: "Spark the Trophic Cascade! Reintroduce Beavers, Native Grazers, and Wolves, and raise Resilience to 85%.",
      focusTool: null,
      checkComplete: (s) => s.victoryReached
    }
  ];

  // src/sim.ts
  var GRID_COLS = 16;
  var GRID_ROWS = 10;
  var EcosystemSim = class extends eventemitter3_default {
    tiles = [];
    wildlife = [];
    screen = "title";
    paused = false;
    ecoPoints = 135;
    biodiversity = 8;
    carbon = 5;
    resilience = 6;
    score = 0;
    tutorialStep = 0;
    selectedTool = "erosion_sill";
    victoryReached = false;
    unlockedConcepts = /* @__PURE__ */ new Set();
    autoPopups = true;
    nextAgentId = 1;
    simClock = 0;
    ecoRegenAccum = 0;
    pestTimer = 14;
    grazerHintShown = false;
    carbonConceptTriggered = false;
    constructor() {
      super();
      this.resetWorld();
    }
    resetWorld() {
      this.tiles = [];
      this.wildlife = [];
      this.ecoPoints = 135;
      this.biodiversity = 8;
      this.carbon = 5;
      this.resilience = 6;
      this.score = 0;
      this.tutorialStep = 0;
      this.selectedTool = "erosion_sill";
      this.victoryReached = false;
      this.simClock = 0;
      this.ecoRegenAccum = 0;
      this.pestTimer = 14;
      this.grazerHintShown = false;
      this.carbonConceptTriggered = false;
      const gullySet = /* @__PURE__ */ new Set(["1,1", "2,1", "2,2"]);
      const riverSet = /* @__PURE__ */ new Set([
        "2,3",
        "3,3",
        "4,3",
        "4,4",
        "5,4",
        "5,5",
        "6,5",
        "7,5",
        "7,6",
        "8,6",
        "8,7",
        "8,8",
        "8,9",
        // East creek branch
        "12,2",
        "13,2",
        "13,3",
        "13,4",
        "13,5",
        "14,5",
        "14,6"
      ]);
      const westParkSet = /* @__PURE__ */ new Set(["0,6", "0,7", "0,8", "1,7", "1,8"]);
      const eastParkSet = /* @__PURE__ */ new Set(["14,1", "15,1", "15,2", "14,7", "15,7", "15,8"]);
      for (let r = 0; r < GRID_ROWS; r++) {
        const rowArr = [];
        for (let c = 0; c < GRID_COLS; c++) {
          const key = `${c},${r}`;
          let base = "soil";
          if (c === 10) base = "highway";
          else if (gullySet.has(key)) base = "gully";
          else if (riverSet.has(key)) base = "river";
          else if (westParkSet.has(key)) base = "park_west";
          else if (eastParkSet.has(key)) base = "park_east";
          const initialHydration = base === "park_west" || base === "park_east" ? 0.55 : base === "gully" ? 0.28 : base === "river" ? 0.16 : 0.05;
          rowArr.push({
            col: c,
            row: r,
            base,
            structure: "none",
            hydration: initialHydration,
            bloom: base === "park_west" || base === "park_east" ? 0.65 : 0,
            stressed: false,
            waterFlow: base === "gully" ? 0.85 : base === "river" && c < 10 ? 0.25 : 0.1,
            grazedTimer: 0
          });
        }
        this.tiles.push(rowArr);
      }
      this.recomputeMetrics();
      this.emit("stateChanged", this.getSnapshot());
    }
    getTile(col, row) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return this.tiles[row][col];
    }
    isAdjacentTo(col, row, bases) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      for (const [dc, dr] of dirs) {
        const n = this.getTile(col + dc, row + dr);
        if (n && bases.includes(n.base)) return true;
      }
      return false;
    }
    getCounts() {
      const counts = {
        sills: 0,
        dams: 0,
        willows: 0,
        polycultures: 0,
        monocultures: 0,
        overpasses: 0,
        beavers: 0,
        songbirds: 0,
        grazers: 0,
        wolves: 0
      };
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const s = this.tiles[r][c].structure;
          if (s === "erosion_sill") counts.sills++;
          else if (s === "beaver_dam") counts.dams++;
          else if (s === "willow_stakes") counts.willows++;
          else if (s === "native_polyculture") counts.polycultures++;
          else if (s === "monoculture_pine") counts.monocultures++;
          else if (s === "wildlife_overpass") counts.overpasses++;
        }
      }
      for (const a of this.wildlife) {
        if (a.species === "beaver") counts.beavers++;
        else if (a.species === "songbird") counts.songbirds++;
        else if (a.species === "grazer") counts.grazers++;
        else if (a.species === "wolf") counts.wolves++;
      }
      return counts;
    }
    canUseTool(toolId) {
      const spec = TOOLS.find((t) => t.id === toolId);
      if (!spec) return { ok: false, reason: "Unknown tool" };
      const counts = this.getCounts();
      if (toolId === "reintro_beaver") {
        if (counts.dams < 1 || counts.willows < 1) {
          return { ok: false, reason: "Needs 1+ Beaver Dam and 1+ Willow Stakes first." };
        }
        if (counts.beavers >= 4) {
          return { ok: false, reason: "Beaver colony is already thriving (max 4)." };
        }
      }
      if (toolId === "reintro_grazer") {
        if (counts.polycultures < 2 || counts.overpasses < 1) {
          return { ok: false, reason: "Needs 2+ Native Polycultures and 1+ Wildlife Overpass first." };
        }
        if (counts.grazers >= 5) {
          return { ok: false, reason: "Native grazer herd is at healthy capacity (max 5)." };
        }
      }
      if (toolId === "reintro_wolf") {
        if (counts.grazers < 1 || counts.overpasses < 1) {
          return { ok: false, reason: "Needs Native Grazers and a Wildlife Overpass first." };
        }
        if (counts.wolves >= 3) {
          return { ok: false, reason: "Wolf pack is already balanced (max 3)." };
        }
      }
      if (this.ecoPoints < spec.cost) {
        return { ok: false, reason: `Need ${spec.cost} Eco-Points (regenerates as your valley heals).` };
      }
      return { ok: true };
    }
    isValidPlacement(toolId, col, row) {
      const tile = this.getTile(col, row);
      if (!tile) return false;
      switch (toolId) {
        case "erosion_sill":
          return tile.base === "gully" && tile.structure === "none";
        case "beaver_dam":
          return tile.base === "river" && tile.structure === "none";
        case "willow_stakes":
          return (tile.base === "soil" || tile.base === "park_west" || tile.base === "park_east") && tile.structure === "none" && this.isAdjacentTo(col, row, ["river", "gully"]);
        case "native_polyculture":
          return (tile.base === "soil" || tile.base === "park_west" || tile.base === "park_east") && tile.structure === "none" && tile.hydration >= 0.28;
        case "monoculture_pine":
          return (tile.base === "soil" || tile.base === "park_west" || tile.base === "park_east") && tile.structure === "none";
        case "wildlife_overpass":
          return tile.base === "highway" && tile.structure === "none";
        case "reintro_beaver":
          return tile.base === "river" || tile.structure === "beaver_dam";
        case "reintro_grazer":
          return tile.base !== "highway" && tile.hydration >= 0.3;
        case "reintro_wolf":
          return tile.base !== "highway";
      }
    }
    placeTool(toolId, col, row) {
      const toolCheck = this.canUseTool(toolId);
      if (!toolCheck.ok) {
        this.emit("toast", { text: toolCheck.reason || "Cannot use this tool yet.", warn: true });
        return false;
      }
      if (!this.isValidPlacement(toolId, col, row)) {
        this.emit("toast", { text: this.getPlacementHint(toolId), warn: true });
        return false;
      }
      const spec = TOOLS.find((t) => t.id === toolId);
      const tile = this.getTile(col, row);
      this.ecoPoints = Math.max(0, this.ecoPoints - spec.cost);
      if (toolId === "erosion_sill") {
        tile.structure = "erosion_sill";
        tile.hydration = Math.min(1, tile.hydration + 0.45);
        this.emit("fx", { type: "build", col, row });
        this.emit("toast", { text: "Log & Stone Sill installed! Steep runoff slowed." });
        this.unlockConcept("erosion_sill");
      } else if (toolId === "beaver_dam") {
        tile.structure = "beaver_dam";
        tile.hydration = 1;
        this.applyImmediateHydrationBurst(col, row, 2.7, 0.55);
        this.emit("fx", { type: "splash", col, row });
        this.emit("toast", { text: "Beaver-Dam Wetland formed! Nearby parched soil is hydrating." });
        this.unlockConcept("hydrology_beaver");
      } else if (toolId === "willow_stakes") {
        tile.structure = "willow_stakes";
        tile.bloom = 0.6;
        this.applyImmediateHydrationBurst(col, row, 1.8, 0.28);
        this.emit("fx", { type: "sprout", col, row });
        this.emit("toast", { text: "Deep-Root Willows planted! Riverbanks are anchoring." });
        this.unlockConcept("willow_roots");
      } else if (toolId === "native_polyculture") {
        tile.structure = "native_polyculture";
        tile.bloom = 0.7;
        this.emit("fx", { type: "sprout", col, row });
        this.emit("toast", { text: "Native Polyculture blooming! Wildflowers & shrubs enrich the soil." });
        this.unlockConcept("polyculture_vs_mono");
      } else if (toolId === "monoculture_pine") {
        tile.structure = "monoculture_pine";
        tile.bloom = 0.4;
        this.emit("fx", { type: "build", col, row });
        this.emit("toast", {
          text: "Timber Monoculture planted. Watch how it compares to diverse native polycultures!",
          warn: true
        });
        this.unlockConcept("polyculture_vs_mono");
      } else if (toolId === "wildlife_overpass") {
        tile.structure = "wildlife_overpass";
        tile.hydration = 0.75;
        tile.bloom = 0.8;
        this.emit("fx", { type: "build", col, row });
        this.emit("toast", { text: "Wildlife Highway Overpass built! West & East parks are reconnected!" });
        this.unlockConcept("wildlife_corridor");
      } else if (toolId === "reintro_beaver") {
        this.spawnWildlife("beaver", col + 0.5, row + 0.5);
        this.emit("fx", { type: "wildlife", col, row });
        this.emit("toast", { text: "Beavers reintroduced! They will maintain ponds and expand wetlands." });
        this.unlockConcept("hydrology_beaver");
      } else if (toolId === "reintro_grazer") {
        this.spawnWildlife("grazer", col + 0.5, row + 0.5);
        this.emit("fx", { type: "wildlife", col, row });
        this.emit("toast", { text: "Native Grazers returned! They roam across the green corridor." });
      } else if (toolId === "reintro_wolf") {
        this.spawnWildlife("wolf", col + 0.5, row + 0.5);
        this.emit("fx", { type: "wildlife", col, row });
        this.emit("toast", { text: "Timber Wolves reintroduced! Trophic Cascade activated!" });
        this.unlockConcept("trophic_cascade");
      }
      this.checkSongbirdArrival();
      this.recomputeMetrics();
      this.advanceTutorialIfReady();
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    getPlacementHint(toolId) {
      switch (toolId) {
        case "erosion_sill":
          return "Place Stone Sills on the steep rocky Gully tiles in the upper-left.";
        case "beaver_dam":
          return "Place Beaver Dams directly on dry or flowing Riverbed tiles.";
        case "willow_stakes":
          return "Plant Deep-Root Willows on soil tiles directly next to a river or gully.";
        case "native_polyculture":
          return "Native Polycultures need moist green soil (hydrate nearby with a Beaver Dam or Willows first!).";
        case "monoculture_pine":
          return "Plant on any empty soil or parkland tile.";
        case "wildlife_overpass":
          return "Build Wildlife Overpasses directly across a gray Highway tile.";
        case "reintro_beaver":
          return "Place Beavers on a Riverbed or Beaver Dam tile.";
        case "reintro_grazer":
          return "Place Native Grazers on a hydrated meadow or parkland tile.";
        case "reintro_wolf":
          return "Place Wolves on any land tile outside the highway.";
      }
    }
    applyImmediateHydrationBurst(cx, cy, radius, strength) {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.tiles[r][c];
          if (t.base === "highway") continue;
          const d = Math.hypot(c - cx, r - cy);
          if (d <= radius) {
            const factor = 1 - d / (radius + 0.4);
            t.hydration = Math.min(1, t.hydration + strength * factor);
          }
        }
      }
    }
    spawnWildlife(species, x, y) {
      this.wildlife.push({
        id: this.nextAgentId++,
        species,
        x,
        y,
        vx: 0,
        vy: 0,
        targetX: x,
        targetY: y,
        timer: 0.4,
        seedCooldown: species === "songbird" ? 5.5 : 999,
        angle: 0
      });
    }
    checkSongbirdArrival() {
      const counts = this.getCounts();
      const desiredBirds = counts.polycultures >= 2 ? Math.min(5, 1 + Math.floor(counts.polycultures / 2)) : 0;
      if (counts.songbirds < desiredBirds) {
        const polyTiles = this.findTiles((t) => t.structure === "native_polyculture");
        const anchor = polyTiles[0] || { col: 4, row: 4 };
        while (this.wildlife.filter((a) => a.species === "songbird").length < desiredBirds) {
          this.spawnWildlife("songbird", anchor.col + 0.5, anchor.row + 0.5);
        }
        this.emit("toast", { text: "Migratory Songbird Flocks arrived! They will spread native seeds automatically." });
        this.unlockConcept("songbird_dispersal");
      }
    }
    unlockConcept(id) {
      if (this.unlockedConcepts.has(id)) return;
      this.unlockedConcepts.add(id);
      if (this.autoPopups && this.screen === "playing") {
        this.emit("concept", CONCEPTS[id]);
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.25);
      this.simClock += clampedDt;
      this.updateHydrology(clampedDt);
      this.updateWildlife(clampedDt);
      this.updateMonocultureStress(clampedDt);
      const counts = this.getCounts();
      const regenPerSec = 3.5 + counts.sills * 0.6 + counts.dams * 1.1 + counts.polycultures * 0.8 + counts.beavers * 0.9 + counts.wolves * 1.2;
      this.ecoRegenAccum += regenPerSec * clampedDt;
      if (this.ecoRegenAccum >= 1) {
        const whole = Math.floor(this.ecoRegenAccum);
        this.ecoPoints = Math.min(300, this.ecoPoints + whole);
        this.ecoRegenAccum -= whole;
      }
      this.recomputeMetrics();
      this.advanceTutorialIfReady();
      if (!this.carbonConceptTriggered && this.carbon >= 38 && this.screen === "playing") {
        this.carbonConceptTriggered = true;
        this.unlockConcept("carbon_storage");
      }
      this.emit("stateChanged", this.getSnapshot());
    }
    updateHydrology(dt) {
      const counts = this.getCounts();
      const sillBonus = counts.sills > 0 ? 0.22 : 0;
      const beaverBonus = counts.beavers * 0.08;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.tiles[r][c];
          if (t.base === "highway") {
            if (t.structure === "wildlife_overpass") {
              t.hydration = Math.min(0.85, t.hydration + dt * 0.08);
            }
            continue;
          }
          if (t.grazedTimer > 0) {
            t.grazedTimer = Math.max(0, t.grazedTimer - dt);
          }
          let target = t.base === "park_west" || t.base === "park_east" ? 0.58 : 0.08;
          if (t.base === "gully") target = counts.sills > 0 ? 0.78 : 0.3;
          if (t.base === "river") {
            const isWest = c < 10;
            target = isWest ? 0.28 + sillBonus : 0.24 + (counts.overpasses > 0 ? 0.14 : 0);
          }
          for (let rr = Math.max(0, r - 3); rr <= Math.min(GRID_ROWS - 1, r + 3); rr++) {
            for (let cc = Math.max(0, c - 3); cc <= Math.min(GRID_COLS - 1, c + 3); cc++) {
              const src = this.tiles[rr][cc];
              if (src.structure === "none") continue;
              const dist = Math.hypot(c - cc, r - rr);
              if (src.structure === "beaver_dam" && dist <= 3.1) {
                target = Math.max(target, (0.98 + beaverBonus) * (1 - dist / 3.6));
              } else if (src.structure === "erosion_sill" && dist <= 2.4) {
                target = Math.max(target, 0.72 * (1 - dist / 2.8));
              } else if (src.structure === "willow_stakes" && dist <= 2) {
                target = Math.max(target, 0.65 * (1 - dist / 2.5));
              } else if (src.structure === "native_polyculture" && dist <= 1.5) {
                target = Math.max(target, 0.45 * (1 - dist / 2));
              }
            }
          }
          target = Math.min(1, target);
          const rate = target > t.hydration ? 0.16 : 0.03;
          t.hydration += (target - t.hydration) * Math.min(1, dt * rate * 2.2);
          if (t.structure === "native_polyculture" || t.structure === "willow_stakes") {
            const penalty = t.grazedTimer > 0 && counts.wolves === 0 ? -0.05 : 0.12;
            t.bloom = Math.max(0.25, Math.min(1, t.bloom + penalty * dt));
          }
          if (t.base === "river" || t.base === "gully") {
            t.waterFlow = Math.min(1, 0.25 + t.hydration * 0.75);
          }
        }
      }
    }
    updateWildlife(dt) {
      const counts = this.getCounts();
      const overpasses = this.findTiles((t) => t.structure === "wildlife_overpass");
      const dams = this.findTiles((t) => t.structure === "beaver_dam");
      const polys = this.findTiles((t) => t.structure === "native_polyculture");
      for (const a of this.wildlife) {
        a.timer -= dt;
        if (a.species === "songbird") {
          a.seedCooldown -= dt;
          if (a.timer <= 0) {
            const destPool = polys.length > 0 ? polys : this.findTiles((t) => t.hydration > 0.35);
            const pick = destPool[Math.floor(Math.random() * destPool.length)];
            if (pick) {
              a.targetX = pick.col + 0.5 + (Math.random() - 0.5) * 1.4;
              a.targetY = pick.row + 0.5 + (Math.random() - 0.5) * 1.4;
            }
            a.timer = 2.8 + Math.random() * 2.5;
          }
          if (a.seedCooldown <= 0 && counts.polycultures < 18) {
            a.seedCooldown = 8.5 + Math.random() * 5;
            const candidates = this.findTiles(
              (t) => (t.base === "soil" || t.base === "park_west" || t.base === "park_east") && t.structure === "none" && t.hydration >= 0.36 && Math.hypot(t.col + 0.5 - a.x, t.row + 0.5 - a.y) <= 3.5
            );
            if (candidates.length > 0) {
              const chosen = candidates[Math.floor(Math.random() * candidates.length)];
              chosen.structure = "native_polyculture";
              chosen.bloom = 0.5;
              this.emit("fx", {
                type: "seed",
                col: chosen.col,
                row: chosen.row,
                fromCol: Math.floor(a.x),
                fromRow: Math.floor(a.y)
              });
              this.emit("toast", { text: "Songbirds dropped native seeds\u2014a new polyculture sprouted!" });
              this.checkSongbirdArrival();
            }
          }
        } else if (a.species === "beaver") {
          if (a.timer <= 0) {
            const riverTiles = this.findTiles((t) => t.base === "river" || t.structure === "beaver_dam");
            const pick = dams.length > 0 && Math.random() < 0.65 ? dams[Math.floor(Math.random() * dams.length)] : riverTiles[Math.floor(Math.random() * riverTiles.length)];
            if (pick) {
              a.targetX = pick.col + 0.5 + (Math.random() - 0.5) * 0.8;
              a.targetY = pick.row + 0.5 + (Math.random() - 0.5) * 0.8;
            }
            a.timer = 3 + Math.random() * 2.5;
          }
        } else if (a.species === "grazer") {
          if (a.timer <= 0) {
            const crossingSide = a.x < 10 ? overpasses.length > 0 && Math.random() < 0.45 : Math.random() < 0.45;
            if (crossingSide && overpasses.length > 0) {
              const bridge = overpasses[Math.floor(Math.random() * overpasses.length)];
              a.targetX = a.x < 10 ? 12.5 + Math.random() * 2.2 : 3.5 + Math.random() * 4.5;
              a.targetY = bridge.row + 0.5;
            } else {
              const greenTiles = this.findTiles(
                (t) => t.base !== "highway" && t.hydration >= 0.3 && (overpasses.length > 0 || (a.x < 10 ? t.col < 10 : t.col > 10))
              );
              const pick = greenTiles[Math.floor(Math.random() * greenTiles.length)];
              if (pick) {
                a.targetX = pick.col + 0.5;
                a.targetY = pick.row + 0.5;
              }
            }
            a.timer = counts.wolves > 0 ? 2.4 + Math.random() * 1.5 : 4.2 + Math.random() * 2.2;
          }
          if (counts.wolves === 0) {
            const tile = this.getTile(Math.floor(a.x), Math.floor(a.y));
            if (tile && tile.structure === "willow_stakes") {
              tile.grazedTimer = 3;
              if (!this.grazerHintShown && this.screen === "playing") {
                this.grazerHintShown = true;
                this.emit("toast", {
                  text: "Tip: Grazers are lingering on river willows! Reintroduce Wolves to spark a Trophic Cascade.",
                  warn: true
                });
              }
            }
          }
        } else if (a.species === "wolf") {
          if (a.timer <= 0) {
            const grazers = this.wildlife.filter((w) => w.species === "grazer");
            if (grazers.length > 0 && Math.random() < 0.65) {
              const g = grazers[Math.floor(Math.random() * grazers.length)];
              a.targetX = g.x + (Math.random() - 0.5) * 1.8;
              a.targetY = g.y + (Math.random() - 0.5) * 1.8;
            } else {
              a.targetX = overpasses.length > 0 ? 1.5 + Math.random() * 13 : 1.5 + Math.random() * 7.5;
              a.targetY = 1.5 + Math.random() * 7;
            }
            a.timer = 2.6 + Math.random() * 2;
          }
        }
        const speed = a.species === "songbird" ? 2.4 : a.species === "wolf" ? 1.55 : a.species === "grazer" ? 1.15 : 0.85;
        let tx = a.targetX;
        let ty = a.targetY;
        if (a.species !== "songbird" && Math.sign(tx - 10.5) !== Math.sign(a.x - 10.5)) {
          if (overpasses.length > 0) {
            const bridge = overpasses[0];
            if (Math.abs(a.x - 10.5) > 0.6 && Math.abs(a.y - (bridge.row + 0.5)) > 0.55) {
              tx = a.x < 10.5 ? 9.4 : 11.6;
              ty = bridge.row + 0.5;
            }
          } else {
            tx = a.x < 10 ? Math.min(tx, 9.4) : Math.max(tx, 11.4);
          }
        }
        const dx = tx - a.x;
        const dy = ty - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.08) {
          const stepDist = Math.min(dist, speed * dt);
          a.vx = dx / dist * speed;
          a.vy = dy / dist * speed;
          a.x = Math.max(0.4, Math.min(GRID_COLS - 0.4, a.x + dx / dist * stepDist));
          a.y = Math.max(0.4, Math.min(GRID_ROWS - 0.4, a.y + dy / dist * stepDist));
          a.angle = Math.atan2(dy, dx);
        }
      }
    }
    updateMonocultureStress(dt) {
      const monos = this.findTiles((t) => t.structure === "monoculture_pine");
      if (monos.length === 0) return;
      this.pestTimer -= dt;
      if (this.pestTimer <= 0) {
        this.pestTimer = 16;
        const unstressed = monos.filter((m) => !m.stressed);
        if (unstressed.length > 0) {
          const victim = unstressed[Math.floor(Math.random() * unstressed.length)];
          victim.stressed = true;
          this.emit("fx", { type: "pest", col: victim.col, row: victim.row });
          this.emit("toast", {
            text: "Bark beetles stressed a single-species Monoculture! Diverse Native Polycultures resist pests.",
            warn: true
          });
        }
      }
    }
    recomputeMetrics() {
      const counts = this.getCounts();
      let hydratedTiles = 0;
      let totalLand = 0;
      let healthyMonos = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.tiles[r][c];
          if (t.base !== "highway") {
            totalLand++;
            if (t.hydration >= 0.35) hydratedTiles++;
          }
          if (t.structure === "monoculture_pine" && !t.stressed) healthyMonos++;
        }
      }
      const hydrationRatio = totalLand > 0 ? hydratedTiles / totalLand : 0;
      const bioRaw = 8 + counts.willows * 5 + counts.polycultures * 8.5 + counts.songbirds * 4.5 + counts.beavers * 5 + counts.grazers * 5 + counts.wolves * 9 + counts.overpasses * 7 + healthyMonos * 1.5;
      this.biodiversity = Math.round(Math.min(100, bioRaw));
      const carbonRaw = 5 + hydrationRatio * 34 + counts.sills * 7 + counts.dams * 13 + counts.willows * 4 + counts.polycultures * 5.5 + counts.beavers * 6 + healthyMonos * 2;
      this.carbon = Math.round(Math.min(100, carbonRaw));
      const corridorBonus = counts.overpasses >= 1 ? 14 : 0;
      const trophicBonus = counts.grazers >= 1 && counts.wolves >= 1 ? 18 : counts.grazers >= 1 ? 5 : 0;
      const monoPenalty = (counts.monocultures - healthyMonos) * 3;
      const resRaw = this.biodiversity * 0.42 + this.carbon * 0.38 + corridorBonus + trophicBonus - monoPenalty;
      this.resilience = Math.round(Math.max(5, Math.min(100, resRaw)));
      this.score = this.biodiversity * 10 + this.carbon * 10 + this.resilience * 15;
      if (!this.victoryReached && this.resilience >= 85 && counts.overpasses >= 1 && counts.wolves >= 1) {
        this.victoryReached = true;
        this.emit("victory", this.getSnapshot());
      }
    }
    advanceTutorialIfReady() {
      while (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        const current = TUTORIAL_STEPS[this.tutorialStep];
        if (current.checkComplete(this.getSnapshot())) {
          this.tutorialStep++;
          const next = TUTORIAL_STEPS[this.tutorialStep];
          if (next.focusTool) {
            this.selectedTool = next.focusTool;
          }
        } else {
          break;
        }
      }
    }
    findTiles(predicate) {
      const out = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (predicate(this.tiles[r][c])) out.push(this.tiles[r][c]);
        }
      }
      return out;
    }
    getSnapshot() {
      const counts = this.getCounts();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        ecoPoints: Math.floor(this.ecoPoints),
        biodiversity: this.biodiversity,
        carbon: this.carbon,
        resilience: this.resilience,
        tutorialStep: this.tutorialStep,
        selectedTool: this.selectedTool,
        corridorLinked: counts.overpasses >= 1,
        victoryReached: this.victoryReached,
        counts,
        unlockedConcepts: Array.from(this.unlockedConcepts),
        player: { x: 8, y: 5 }
      };
    }
  };

  // src/scenes/WorldScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  function lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(r1 + (r2 - r1) * k);
    const g = Math.round(g1 + (g2 - g1) * k);
    const b = Math.round(b1 + (b2 - b1) * k);
    return r << 16 | g << 8 | b;
  }
  var WorldScene = class extends import_phaser.default.Scene {
    sim;
    tileSize = 56;
    boardX = 0;
    boardY = 0;
    elapsed = 0;
    terrainGfx;
    highwayGfx;
    highlightGfx;
    fxGfx;
    labelTexts = [];
    structureSprites = /* @__PURE__ */ new Map();
    wildlifeSprites = /* @__PURE__ */ new Map();
    cars = [];
    particles = [];
    hoverTile = null;
    onResizeBound;
    onFxBound;
    constructor() {
      super({ key: "WorldScene" });
    }
    setSim(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("beaver_dam", "assets/sprites/beaver_dam.png");
      this.load.image("erosion_sill", "assets/sprites/erosion_sill.png");
      this.load.image("willow_stakes", "assets/sprites/willow_stakes.png");
      this.load.image("native_polyculture", "assets/sprites/native_polyculture.png");
      this.load.image("monoculture_pine", "assets/sprites/monoculture_pine.png");
      this.load.image("wildlife_overpass", "assets/sprites/wildlife_overpass.png");
      this.load.image("beaver", "assets/sprites/beaver.png");
      this.load.image("songbird", "assets/sprites/songbird.png");
      this.load.image("grazer", "assets/sprites/grazer.png");
      this.load.image("wolf", "assets/sprites/wolf.png");
    }
    create() {
      this.structureSprites.clear();
      this.wildlifeSprites.clear();
      this.labelTexts = [];
      this.particles = [];
      this.cars = [
        { y: 1.2, lane: 1, speed: 1.9, color: 14248786 },
        { y: 6.4, lane: 1, speed: 2.1, color: 15122778 },
        { y: 3.5, lane: -1, speed: 2, color: 6131384 },
        { y: 8.6, lane: -1, speed: 1.75, color: 14341575 }
      ];
      this.terrainGfx = this.add.graphics().setDepth(1);
      this.highwayGfx = this.add.graphics().setDepth(4);
      this.highlightGfx = this.add.graphics().setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(30);
      const labelStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fdf9ee",
        backgroundColor: "rgba(26, 40, 30, 0.72)",
        padding: { x: 6, y: 2 }
      };
      this.labelTexts = [
        this.add.text(0, 0, "Steep Gully", labelStyle).setOrigin(0.5).setDepth(25),
        this.add.text(0, 0, "West Basin", labelStyle).setOrigin(0.5).setDepth(25),
        this.add.text(0, 0, "Highway", labelStyle).setOrigin(0.5).setDepth(25),
        this.add.text(0, 0, "East Parkland", labelStyle).setOrigin(0.5).setDepth(25)
      ];
      this.onResizeBound = () => this.layoutBoard();
      this.scale.on("resize", this.onResizeBound);
      this.layoutBoard();
      this.input.on("pointermove", (pointer) => {
        const cell = this.screenToGrid(pointer.x, pointer.y);
        this.hoverTile = cell;
      });
      this.input.on("pointerdown", (pointer) => {
        if (!this.sim || this.sim.screen !== "playing" || this.sim.paused) return;
        sound.unlockAndStartBgm();
        const cell = this.screenToGrid(pointer.x, pointer.y);
        if (!cell) return;
        const ok = this.sim.placeTool(this.sim.selectedTool, cell.col, cell.row);
        if (!ok) {
          sound.play("warning", { volume: 0.45 });
        }
      });
      this.onFxBound = (ev) => this.handleFx(ev);
      if (this.sim) {
        this.sim.on("fx", this.onFxBound);
      }
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
        if (this.sim) this.sim.off("fx", this.onFxBound);
      });
    }
    layoutBoard() {
      const w = this.scale.width;
      const h = this.scale.height;
      const isShort = h < 460;
      const topSafe = isShort ? 108 : 124;
      const bottomSafe = isShort ? 76 : 120;
      const sideSafe = 16;
      const availW = Math.max(240, w - sideSafe * 2);
      const availH = Math.max(160, h - topSafe - bottomSafe);
      this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS));
      const boardW = this.tileSize * GRID_COLS;
      const boardH = this.tileSize * GRID_ROWS;
      this.boardX = Math.floor((w - boardW) / 2);
      this.boardY = Math.floor(topSafe + (availH - boardH) / 2);
      this.repositionAllSprites();
      this.updateLandmarkPositions();
    }
    updateLandmarkPositions() {
      if (this.labelTexts.length < 4) return;
      const ts = this.tileSize;
      const fontSize = ts < 34 ? "10px" : "12px";
      for (const txt of this.labelTexts) {
        txt.setFontSize(fontSize);
      }
      this.labelTexts[0].setPosition(this.boardX + 2 * ts, this.boardY + 0.55 * ts);
      this.labelTexts[1].setPosition(this.boardX + 2.4 * ts, this.boardY + 9.45 * ts);
      this.labelTexts[2].setPosition(this.boardX + 10.5 * ts, this.boardY + 0.55 * ts);
      this.labelTexts[3].setPosition(this.boardX + 13.5 * ts, this.boardY + 9.45 * ts);
    }
    screenToGrid(px, py) {
      const col = Math.floor((px - this.boardX) / this.tileSize);
      const row = Math.floor((py - this.boardY) / this.tileSize);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return { col, row };
    }
    gridCenter(col, row) {
      return {
        x: this.boardX + (col + 0.5) * this.tileSize,
        y: this.boardY + (row + 0.5) * this.tileSize
      };
    }
    handleFx(ev) {
      const pos = this.gridCenter(ev.col, ev.row);
      if (ev.type === "splash") {
        sound.play("water", { volume: 0.7 });
        this.spawnBurst(pos.x, pos.y, 6021355, 14);
      } else if (ev.type === "sprout") {
        sound.play("plant", { volume: 0.7 });
        this.spawnBurst(pos.x, pos.y, 7792771, 12);
      } else if (ev.type === "seed") {
        sound.play("bird", { volume: 0.55 });
        this.spawnBurst(pos.x, pos.y, 16768102, 12);
      } else if (ev.type === "build") {
        sound.play("build", { volume: 0.7 });
        this.spawnBurst(pos.x, pos.y, 15254923, 10);
      } else if (ev.type === "wildlife") {
        if (this.sim.selectedTool === "reintro_wolf") sound.play("wolf", { volume: 0.65 });
        else sound.play("milestone", { volume: 0.6 });
        this.spawnBurst(pos.x, pos.y, 10285226, 14);
      } else if (ev.type === "pest") {
        sound.play("warning", { volume: 0.5 });
        this.spawnBurst(pos.x, pos.y, 13922125, 10);
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 64;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color,
          radius: 2.5 + Math.random() * 2.5
        });
      }
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsed += dt;
      if (this.sim.screen === "playing" && !this.sim.paused) {
        this.sim.step(dt);
      }
      for (const car of this.cars) {
        car.y += car.lane * car.speed * dt;
        if (car.y > GRID_ROWS + 0.6) car.y = -0.6;
        if (car.y < -0.6) car.y = GRID_ROWS + 0.6;
      }
      this.drawTerrain();
      this.drawHighwayAndCars();
      this.syncStructureSprites();
      this.syncWildlifeSprites();
      this.drawHighlights();
      this.updateAndDrawParticles(dt);
    }
    drawTerrain() {
      const g = this.terrainGfx;
      g.clear();
      const ts = this.tileSize;
      g.fillStyle(1779230, 1);
      g.fillRoundedRect(this.boardX - 6, this.boardY - 6, GRID_COLS * ts + 12, GRID_ROWS * ts + 12, 12);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.sim.tiles[r][c];
          const x = this.boardX + c * ts;
          const y = this.boardY + r * ts;
          const baseColor = this.getTileColor(t);
          g.fillStyle(baseColor, 1);
          g.fillRect(x, y, ts, ts);
          const facetColor = lerpColor(baseColor, 16777215, 0.07);
          const shadowFacet = lerpColor(baseColor, 1451032, 0.08);
          g.fillStyle((c + r) % 2 === 0 ? facetColor : shadowFacet, 1);
          g.fillTriangle(x, y, x + ts, y, x, y + ts);
          if (t.base === "soil" && t.hydration < 0.25) {
            g.lineStyle(1, 11046756, 0.35 * (1 - t.hydration / 0.25));
            g.beginPath();
            g.moveTo(x + ts * 0.2, y + ts * 0.35);
            g.lineTo(x + ts * 0.5, y + ts * 0.55);
            g.lineTo(x + ts * 0.78, y + ts * 0.42);
            g.strokePath();
          }
          if ((t.base === "soil" || t.base === "park_west" || t.base === "park_east") && t.hydration >= 0.4) {
            const alpha = Math.min(0.65, (t.hydration - 0.35) * 1.1);
            g.fillStyle(11069584, alpha);
            g.fillCircle(x + ts * 0.25, y + ts * 0.28, Math.max(1.5, ts * 0.045));
            g.fillCircle(x + ts * 0.72, y + ts * 0.7, Math.max(1.5, ts * 0.04));
          }
          if (t.base === "river" || t.base === "gully") {
            const shimmer = (this.elapsed * (0.9 + t.waterFlow) + c * 0.35 + r * 0.2) % 1;
            const waveAlpha = t.hydration > 0.4 ? 0.55 : 0.22;
            g.lineStyle(Math.max(1.5, ts * 0.045), t.hydration > 0.45 ? 12449791 : 14931640, waveAlpha);
            const wy = y + ts * (0.2 + shimmer * 0.6);
            g.beginPath();
            g.moveTo(x + ts * 0.22, wy);
            g.lineTo(x + ts * 0.5, wy + ts * 0.08);
            g.lineTo(x + ts * 0.78, wy);
            g.strokePath();
          }
          g.lineStyle(1, 2372390, 0.14);
          g.strokeRect(x, y, ts, ts);
        }
      }
    }
    getTileColor(t) {
      if (t.base === "highway") {
        return 4540750;
      }
      if (t.base === "gully") {
        return lerpColor(12094307, 3906216, t.hydration);
      }
      if (t.base === "river") {
        return lerpColor(12757122, 2531251, t.hydration);
      }
      if (t.base === "park_west" || t.base === "park_east") {
        return lerpColor(7315816, 3118168, t.hydration);
      }
      if (t.hydration < 0.45) {
        return lerpColor(14469023, 8566900, t.hydration / 0.45);
      }
      return lerpColor(8566900, 3316828, (t.hydration - 0.45) / 0.55);
    }
    drawHighwayAndCars() {
      const g = this.highwayGfx;
      g.clear();
      const ts = this.tileSize;
      const hx = this.boardX + 10 * ts;
      g.fillStyle(3290683, 1);
      g.fillRect(hx, this.boardY, ts, GRID_ROWS * ts);
      g.fillStyle(4935767, 1);
      g.fillRect(hx + ts * 0.08, this.boardY, ts * 0.84, GRID_ROWS * ts);
      g.fillStyle(15254612, 0.85);
      for (let r = 0; r < GRID_ROWS; r++) {
        const tile = this.sim.tiles[r][10];
        if (tile.structure === "wildlife_overpass") continue;
        const y = this.boardY + r * ts;
        g.fillRect(hx + ts * 0.47, y + ts * 0.14, Math.max(2, ts * 0.06), ts * 0.28);
        g.fillRect(hx + ts * 0.47, y + ts * 0.58, Math.max(2, ts * 0.06), ts * 0.28);
      }
      for (const car of this.cars) {
        const cy = this.boardY + car.y * ts;
        if (cy < this.boardY - ts * 0.3 || cy > this.boardY + GRID_ROWS * ts + ts * 0.3) continue;
        const cx = hx + (car.lane > 0 ? ts * 0.72 : ts * 0.28);
        const cw = ts * 0.24;
        const ch = ts * 0.42;
        g.fillStyle(car.color, 1);
        g.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 3);
        g.fillStyle(2238768, 0.75);
        g.fillRect(cx - cw * 0.35, cy - ch * 0.18, cw * 0.7, ch * 0.32);
      }
    }
    syncStructureSprites() {
      const activeKeys = /* @__PURE__ */ new Set();
      const ts = this.tileSize;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.sim.tiles[r][c];
          if (t.structure === "none") continue;
          const key = `${c},${r}`;
          activeKeys.add(key);
          let spr = this.structureSprites.get(key);
          const pos = this.gridCenter(c, r);
          if (!spr) {
            spr = this.add.image(pos.x, pos.y, t.structure);
            spr.setDepth(t.structure === "wildlife_overpass" ? 12 : 10);
            spr.setScale(0.05);
            this.tweens.add({
              targets: spr,
              scale: this.getStructureScale(t.structure),
              duration: 280,
              ease: "Back.easeOut"
            });
            this.structureSprites.set(key, spr);
          } else {
            spr.setPosition(pos.x, pos.y);
            if (!this.tweens.isTweening(spr)) {
              const baseScale = this.getStructureScale(t.structure);
              const sway = t.structure === "native_polyculture" || t.structure === "willow_stakes" ? 1 + Math.sin(this.elapsed * 2.2 + c + r) * 0.025 : 1;
              spr.setScale(baseScale * sway);
            }
          }
          if (t.structure === "monoculture_pine" && t.stressed) {
            spr.setTint(13142619);
          } else if (t.grazedTimer > 0) {
            spr.setTint(14207102);
          } else {
            spr.clearTint();
          }
          if (t.structure === "wildlife_overpass") {
            spr.setDisplaySize(ts * 1.48, ts * 0.92);
          }
        }
      }
      for (const [key, spr] of this.structureSprites.entries()) {
        if (!activeKeys.has(key)) {
          spr.destroy();
          this.structureSprites.delete(key);
        }
      }
    }
    getStructureScale(structure) {
      const ts = this.tileSize;
      if (structure === "beaver_dam") return ts * 1.02 / 256;
      if (structure === "wildlife_overpass") return ts * 1.45 / 256;
      if (structure === "native_polyculture") return ts * 0.98 / 256;
      if (structure === "willow_stakes") return ts * 0.88 / 256;
      return ts * 0.94 / 256;
    }
    syncWildlifeSprites() {
      const activeIds = /* @__PURE__ */ new Set();
      const ts = this.tileSize;
      for (const a of this.sim.wildlife) {
        activeIds.add(a.id);
        let spr = this.wildlifeSprites.get(a.id);
        const px = this.boardX + a.x * ts;
        const py = this.boardY + a.y * ts;
        if (!spr) {
          spr = this.add.image(px, py, a.species);
          spr.setDepth(a.species === "songbird" ? 22 : 18);
          this.wildlifeSprites.set(a.id, spr);
        }
        const bob = a.species === "songbird" ? Math.sin(this.elapsed * 9 + a.id) * 3.5 : Math.sin(this.elapsed * 4 + a.id) * 1.2;
        spr.setPosition(px, py + bob);
        spr.setRotation(a.angle);
        const baseScale = this.getWildlifeScale(a);
        if (a.species === "songbird") {
          const flap = 0.86 + Math.sin(this.elapsed * 14 + a.id) * 0.14;
          spr.setScale(baseScale, baseScale * flap);
        } else {
          spr.setScale(baseScale);
        }
      }
      for (const [id, spr] of this.wildlifeSprites.entries()) {
        if (!activeIds.has(id)) {
          spr.destroy();
          this.wildlifeSprites.delete(id);
        }
      }
    }
    getWildlifeScale(a) {
      const ts = this.tileSize;
      switch (a.species) {
        case "beaver":
          return ts * 0.72 / 256;
        case "songbird":
          return ts * 0.62 / 256;
        case "grazer":
          return ts * 0.86 / 256;
        case "wolf":
          return ts * 0.82 / 256;
      }
    }
    repositionAllSprites() {
      for (const [key, spr] of this.structureSprites.entries()) {
        const [cStr, rStr] = key.split(",");
        const c = Number(cStr);
        const r = Number(rStr);
        const t = this.sim?.getTile(c, r);
        const pos = this.gridCenter(c, r);
        spr.setPosition(pos.x, pos.y);
        if (t) {
          if (t.structure === "wildlife_overpass") {
            spr.setDisplaySize(this.tileSize * 1.48, this.tileSize * 0.92);
          } else {
            spr.setScale(this.getStructureScale(t.structure));
          }
        }
      }
    }
    drawHighlights() {
      const g = this.highlightGfx;
      g.clear();
      if (this.sim.screen !== "playing" || this.sim.paused) return;
      const ts = this.tileSize;
      const tool = this.sim.selectedTool;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.5);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (!this.sim.isValidPlacement(tool, c, r)) continue;
          const x = this.boardX + c * ts;
          const y = this.boardY + r * ts;
          const isHovered = this.hoverTile && this.hoverTile.col === c && this.hoverTile.row === r;
          const alpha = isHovered ? 0.42 : 0.14 + pulse * 0.12;
          const borderColor = isHovered ? 16777215 : 16769149;
          g.fillStyle(9892516, alpha);
          g.fillRect(x + 2, y + 2, ts - 4, ts - 4);
          g.lineStyle(isHovered ? 2.5 : 1.5, borderColor, isHovered ? 0.95 : 0.55 + pulse * 0.3);
          g.strokeRect(x + 2, y + 2, ts - 4, ts - 4);
        }
      }
    }
    updateAndDrawParticles(dt) {
      const g = this.fxGfx;
      g.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 45 * dt;
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.radius * (0.6 + alpha * 0.5));
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    sim;
    onStart;
    onReset;
    titleScreen = document.getElementById("title-screen");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    titleHint = document.getElementById("title-hint");
    valBio = document.getElementById("val-bio");
    barBio = document.getElementById("bar-bio");
    valCarbon = document.getElementById("val-carbon");
    barCarbon = document.getElementById("bar-carbon");
    valRes = document.getElementById("val-res");
    barRes = document.getElementById("bar-res");
    valEco = document.getElementById("val-eco");
    guideCount = document.getElementById("guide-count");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    objStepTag = document.getElementById("obj-step-tag");
    objText = document.getElementById("obj-text");
    toolInfoPill = document.getElementById("tool-info-pill");
    toolDock = document.getElementById("tool-dock");
    toastBanner = document.getElementById("toast-banner");
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptImg = document.getElementById("concept-img");
    conceptDef = document.getElementById("concept-def");
    conceptWhy = document.getElementById("concept-why");
    conceptRw = document.getElementById("concept-rw");
    chkAutoPopups = document.getElementById("chk-auto-popups");
    btnConceptOk = document.getElementById("btn-concept-ok");
    guideModal = document.getElementById("guide-modal");
    guideList = document.getElementById("guide-list");
    btnGuideClose = document.getElementById("btn-guide-close");
    victoryModal = document.getElementById("victory-modal");
    vBio = document.getElementById("v-bio");
    vCarbon = document.getElementById("v-carbon");
    vRes = document.getElementById("v-res");
    btnVictoryContinue = document.getElementById("btn-victory-continue");
    btnVictoryReplay = document.getElementById("btn-victory-replay");
    toolButtons = /* @__PURE__ */ new Map();
    toastTimer = null;
    constructor(sim, opts) {
      this.sim = sim;
      this.onStart = opts.onStart;
      this.onReset = opts.onReset;
      this.buildToolDock();
      this.bindControls();
      this.updatePointerCopy();
    }
    updatePointerCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleHint.textContent = "Tap tiles to build \u2022 Guided dry-riverbed tutorial included";
      }
    }
    buildToolDock() {
      this.toolDock.innerHTML = "";
      this.toolButtons.clear();
      for (const tool of TOOLS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tool-btn${tool.isMonoculture ? " mono-warn" : ""}`;
        btn.dataset.toolId = tool.id;
        btn.title = `${tool.name} (${tool.cost} Eco) \u2014 ${tool.hint}`;
        btn.innerHTML = `
        <span class="tool-cost">${tool.cost}</span>
        <img class="tool-icon" src="${tool.icon}" alt="" />
        <span class="tool-name">${tool.shortName}</span>
      `;
        btn.addEventListener("click", () => {
          sound.play("ui", { volume: 0.45 });
          this.sim.selectedTool = tool.id;
          this.render(this.sim.getSnapshot());
        });
        this.toolDock.appendChild(btn);
        this.toolButtons.set(tool.id, btn);
      }
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.play("milestone", { volume: 0.55 });
        this.onStart();
      });
      this.btnGuide.addEventListener("click", () => {
        sound.play("ui", { volume: 0.5 });
        this.openFieldGuide();
      });
      this.btnGuideClose.addEventListener("click", () => {
        sound.play("ui", { volume: 0.4 });
        this.closeAllModals();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = sound.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Sound";
      });
      this.btnRestart.addEventListener("click", () => {
        sound.play("ui", { volume: 0.5 });
        this.onReset();
      });
      this.chkAutoPopups.addEventListener("change", () => {
        this.sim.autoPopups = this.chkAutoPopups.checked;
      });
      this.btnConceptOk.addEventListener("click", () => {
        sound.play("ui", { volume: 0.45 });
        this.closeAllModals();
      });
      this.conceptModal.addEventListener("click", (e) => {
        if (e.target === this.conceptModal) this.closeAllModals();
      });
      this.guideModal.addEventListener("click", (e) => {
        if (e.target === this.guideModal) this.closeAllModals();
      });
      this.btnVictoryContinue.addEventListener("click", () => {
        sound.play("ui", { volume: 0.45 });
        this.closeAllModals();
      });
      this.btnVictoryReplay.addEventListener("click", () => {
        sound.play("milestone", { volume: 0.55 });
        this.closeAllModals();
        this.onReset();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.btnStart.click();
          return;
        }
        if (e.key === "Escape" || e.key === " ") {
          if (!this.conceptModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden")) {
            e.preventDefault();
            this.closeAllModals();
            return;
          }
        }
        if (this.sim.screen !== "playing") return;
        if (e.key.toLowerCase() === "g") {
          if (this.guideModal.classList.contains("hidden")) this.openFieldGuide();
          else this.closeAllModals();
        } else if (e.key.toLowerCase() === "m") {
          this.btnMute.click();
        } else if (e.key >= "1" && e.key <= "9") {
          const idx = Number(e.key) - 1;
          if (TOOLS[idx]) {
            this.sim.selectedTool = TOOLS[idx].id;
            this.render(this.sim.getSnapshot());
          }
        }
      });
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.btnMute.textContent = sound.isMuted() ? "Muted" : "Sound";
      this.render(this.sim.getSnapshot());
    }
    render(snap) {
      this.valBio.textContent = `${snap.biodiversity}%`;
      this.barBio.style.width = `${snap.biodiversity}%`;
      this.valCarbon.textContent = `${snap.carbon}%`;
      this.barCarbon.style.width = `${snap.carbon}%`;
      this.valRes.textContent = `${snap.resilience}%`;
      this.barRes.style.width = `${snap.resilience}%`;
      this.valEco.textContent = `${snap.ecoPoints}`;
      this.guideCount.textContent = `${snap.unlockedConcepts.length}/${CONCEPT_ORDER.length}`;
      const stepObj = TUTORIAL_STEPS[Math.min(snap.tutorialStep, TUTORIAL_STEPS.length - 1)];
      if (snap.victoryReached) {
        this.objStepTag.textContent = "THRIVING";
        this.objText.textContent = "Corridor restored! Keep experimenting with wetlands, polycultures & wildlife.";
      } else {
        this.objStepTag.textContent = stepObj.tag;
        this.objText.textContent = stepObj.instruction;
      }
      const activeSpec = TOOLS.find((t) => t.id === snap.selectedTool);
      if (activeSpec) {
        this.toolInfoPill.textContent = `${activeSpec.name} (${activeSpec.cost} Eco): ${activeSpec.hint}`;
      }
      for (const tool of TOOLS) {
        const btn = this.toolButtons.get(tool.id);
        if (!btn) continue;
        const check = this.sim.canUseTool(tool.id);
        btn.disabled = !check.ok && snap.selectedTool !== tool.id && tool.isWildlife === true;
        btn.classList.toggle("active", snap.selectedTool === tool.id);
        btn.classList.toggle("tutorial-focus", !snap.victoryReached && stepObj.focusTool === tool.id);
      }
    }
    showToast(text, warn = false) {
      this.toastBanner.textContent = text;
      this.toastBanner.classList.toggle("warn", warn);
      this.toastBanner.classList.add("show");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 3400);
    }
    showConceptModal(entry) {
      this.sim.paused = true;
      this.conceptTag.textContent = entry.tag;
      this.conceptTitle.textContent = entry.title;
      this.conceptImg.src = entry.icon;
      this.conceptDef.textContent = entry.definition;
      this.conceptWhy.textContent = entry.whyItWorks;
      this.conceptRw.textContent = entry.realWorld;
      this.chkAutoPopups.checked = this.sim.autoPopups;
      this.conceptModal.classList.remove("hidden");
    }
    openFieldGuide() {
      this.sim.paused = true;
      this.guideList.innerHTML = "";
      for (const id of CONCEPT_ORDER) {
        const c = CONCEPTS[id];
        const unlocked = this.sim.unlockedConcepts.has(id);
        const item = document.createElement("div");
        item.className = `guide-item${unlocked ? "" : " locked"}`;
        if (unlocked) {
          item.innerHTML = `
          <h4>${c.title}</h4>
          <p>${c.definition}</p>
          <p class="guide-rw"><strong>Real-World:</strong> ${c.realWorld}</p>
        `;
        } else {
          item.innerHTML = `
          <h4>${c.title} (Locked)</h4>
          <p>Use related restoration tools in the valley to unlock this ecology concept.</p>
        `;
        }
        this.guideList.appendChild(item);
      }
      this.guideModal.classList.remove("hidden");
    }
    showVictoryModal(snap) {
      sound.play("milestone", { volume: 0.8 });
      this.vBio.textContent = `${snap.biodiversity}%`;
      this.vCarbon.textContent = `${snap.carbon}%`;
      this.vRes.textContent = `${snap.resilience}%`;
      this.victoryModal.classList.remove("hidden");
    }
    closeAllModals() {
      this.conceptModal.classList.add("hidden");
      this.guideModal.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
      this.sim.paused = false;
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    bestResilience: 0,
    victories: 0,
    unlockedConcepts: []
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    void sound.preload();
    const sim = new EcosystemSim();
    const saved = await loadState("wca_progress_v1", DEFAULT_SAVE);
    if (saved && Array.isArray(saved.unlockedConcepts)) {
      for (const id of saved.unlockedConcepts) {
        sim.unlockedConcepts.add(id);
      }
    }
    const worldScene = new WorldScene();
    worldScene.setSim(sim);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#233025",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [worldScene]
    });
    const persistProgress = () => {
      const snap = sim.getSnapshot();
      const next = {
        bestResilience: Math.max(saved.bestResilience || 0, snap.resilience),
        victories: (saved.victories || 0) + (snap.victoryReached ? 1 : 0),
        unlockedConcepts: snap.unlockedConcepts
      };
      void saveState("wca_progress_v1", next);
    };
    const ui = new GameUI(sim, {
      onStart: () => {
        sim.screen = "playing";
        sim.paused = false;
        ui.showGameplay();
        worldScene.layoutBoard();
        syncHandle();
      },
      onReset: () => {
        sim.resetWorld();
        sim.screen = "playing";
        sim.paused = false;
        ui.render(sim.getSnapshot());
        syncHandle();
      }
    });
    const syncHandle = () => {
      if (window.game) {
        window.game.state = sim.getSnapshot();
      }
    };
    sim.on("stateChanged", (snap) => {
      ui.render(snap);
      syncHandle();
    });
    sim.on("toast", (payload) => {
      ui.showToast(payload.text, Boolean(payload.warn));
    });
    sim.on("concept", (entry) => {
      ui.showConceptModal(entry);
      persistProgress();
    });
    sim.on("victory", (snap) => {
      ui.showVictoryModal(snap);
      persistProgress();
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      sim.paused = true;
    });
    window.game = {
      state: sim.getSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 10));
        const dt = seconds / steps;
        const wasPaused = sim.paused;
        sim.paused = false;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.paused = wasPaused;
        syncHandle();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        sim.screen = "playing";
        sim.paused = false;
        ui.showGameplay();
        worldScene.layoutBoard();
        syncHandle();
      },
      selectTool(id) {
        sim.selectedTool = id;
        ui.render(sim.getSnapshot());
        syncHandle();
      },
      placeTool(id, col, row) {
        const ok = sim.placeTool(id, col, row);
        syncHandle();
        return ok;
      },
      dismissModal() {
        ui.closeAllModals();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXZiT2oxai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc2ltLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ybGRTY2VuZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRWNvc3lzdGVtU2ltIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHsgV29ybGRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1dvcmxkU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgQ29uY2VwdElkLCBTaW1TbmFwc2hvdCwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFJlc2lsaWVuY2U6IG51bWJlcjtcbiAgdmljdG9yaWVzOiBudW1iZXI7XG4gIHVubG9ja2VkQ29uY2VwdHM6IENvbmNlcHRJZFtdO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RSZXNpbGllbmNlOiAwLFxuICB2aWN0b3JpZXM6IDAsXG4gIHVubG9ja2VkQ29uY2VwdHM6IFtdLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEVjb3N5c3RlbVNpbSgpO1xuICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPignd2NhX3Byb2dyZXNzX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgaWYgKHNhdmVkICYmIEFycmF5LmlzQXJyYXkoc2F2ZWQudW5sb2NrZWRDb25jZXB0cykpIHtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIHNhdmVkLnVubG9ja2VkQ29uY2VwdHMpIHtcbiAgICAgIHNpbS51bmxvY2tlZENvbmNlcHRzLmFkZChpZCk7XG4gICAgfVxuICB9XG5cbiAgY29uc3Qgd29ybGRTY2VuZSA9IG5ldyBXb3JsZFNjZW5lKCk7XG4gIHdvcmxkU2NlbmUuc2V0U2ltKHNpbSk7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyMzMwMjUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbd29ybGRTY2VuZV0sXG4gIH0pO1xuXG4gIGNvbnN0IHBlcnNpc3RQcm9ncmVzcyA9ICgpID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgbmV4dDogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgICAgIGJlc3RSZXNpbGllbmNlOiBNYXRoLm1heChzYXZlZC5iZXN0UmVzaWxpZW5jZSB8fCAwLCBzbmFwLnJlc2lsaWVuY2UpLFxuICAgICAgdmljdG9yaWVzOiAoc2F2ZWQudmljdG9yaWVzIHx8IDApICsgKHNuYXAudmljdG9yeVJlYWNoZWQgPyAxIDogMCksXG4gICAgICB1bmxvY2tlZENvbmNlcHRzOiBzbmFwLnVubG9ja2VkQ29uY2VwdHMsXG4gICAgfTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnd2NhX3Byb2dyZXNzX3YxJywgbmV4dCk7XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgR2FtZVVJKHNpbSwge1xuICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zaG93R2FtZXBsYXkoKTtcbiAgICAgIHdvcmxkU2NlbmUubGF5b3V0Qm9hcmQoKTtcbiAgICAgIHN5bmNIYW5kbGUoKTtcbiAgICB9LFxuICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgIHNpbS5yZXNldFdvcmxkKCk7XG4gICAgICBzaW0uc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNIYW5kbGUoKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBzeW5jSGFuZGxlID0gKCkgPT4ge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9XG4gIH07XG5cbiAgc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcDogU2ltU25hcHNob3QpID0+IHtcbiAgICB1aS5yZW5kZXIoc25hcCk7XG4gICAgc3luY0hhbmRsZSgpO1xuICB9KTtcblxuICBzaW0ub24oJ3RvYXN0JywgKHBheWxvYWQ6IHsgdGV4dDogc3RyaW5nOyB3YXJuPzogYm9vbGVhbiB9KSA9PiB7XG4gICAgdWkuc2hvd1RvYXN0KHBheWxvYWQudGV4dCwgQm9vbGVhbihwYXlsb2FkLndhcm4pKTtcbiAgfSk7XG5cbiAgc2ltLm9uKCdjb25jZXB0JywgKGVudHJ5OiBDb25jZXB0RW50cnkpID0+IHtcbiAgICB1aS5zaG93Q29uY2VwdE1vZGFsKGVudHJ5KTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgfSk7XG5cbiAgc2ltLm9uKCd2aWN0b3J5JywgKHNuYXA6IFNpbVNuYXBzaG90KSA9PiB7XG4gICAgdWkuc2hvd1ZpY3RvcnlNb2RhbChzbmFwKTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogc2ltLmdldFNuYXBzaG90KCksXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiAxMCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBjb25zdCB3YXNQYXVzZWQgPSBzaW0ucGF1c2VkO1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHNpbS5wYXVzZWQgPSB3YXNQYXVzZWQ7XG4gICAgICBzeW5jSGFuZGxlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHVpLnNob3dHYW1lcGxheSgpO1xuICAgICAgd29ybGRTY2VuZS5sYXlvdXRCb2FyZCgpO1xuICAgICAgc3luY0hhbmRsZSgpO1xuICAgIH0sXG4gICAgc2VsZWN0VG9vbChpZDogVG9vbElkKSB7XG4gICAgICBzaW0uc2VsZWN0ZWRUb29sID0gaWQ7XG4gICAgICB1aS5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgc3luY0hhbmRsZSgpO1xuICAgIH0sXG4gICAgcGxhY2VUb29sKGlkOiBUb29sSWQsIGNvbDogbnVtYmVyLCByb3c6IG51bWJlcikge1xuICAgICAgY29uc3Qgb2sgPSBzaW0ucGxhY2VUb29sKGlkLCBjb2wsIHJvdyk7XG4gICAgICBzeW5jSGFuZGxlKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICB1aS5jbG9zZUFsbE1vZGFscygpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnd2F0ZXInXG4gIHwgJ2J1aWxkJ1xuICB8ICdwbGFudCdcbiAgfCAnYmlyZCdcbiAgfCAnd29sZidcbiAgfCAnbWlsZXN0b25lJ1xuICB8ICd1aSdcbiAgfCAnd2FybmluZyc7XG5cbmNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnd2NhX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbmF0dXJlLm1wMycsXG4gICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgICAgIGJ1aWxkOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWlsZC53YXYnLFxuICAgICAgcGxhbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYW50LndhdicsXG4gICAgICBiaXJkOiAnYXNzZXRzL2F1ZGlvL3NmeF9iaXJkLndhdicsXG4gICAgICB3b2xmOiAnYXNzZXRzL2F1ZGlvL3NmeF93b2xmLndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICAgICAgdWk6ICdhc3NldHMvYXVkaW8vc2Z4X3VpLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjcsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgQ29uY2VwdElkLCBUb29sU3BlYywgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUT09MUzogVG9vbFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnZXJvc2lvbl9zaWxsJyxcbiAgICBuYW1lOiAnTG9nICYgU3RvbmUgU2lsbCcsXG4gICAgc2hvcnROYW1lOiAnU3RvbmUgU2lsbCcsXG4gICAgY29zdDogMjAsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2Vyb3Npb25fc2lsbC5wbmcnLFxuICAgIGhpbnQ6ICdQbGFjZSBvbiBhIHN0ZWVwIEd1bGx5IHRpbGUgKHVwcGVyLWxlZnQpIHRvIHNsb3cgc3Rvcm0gcnVub2ZmIGFuZCBzdG9wIHNvaWwgZXJvc2lvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZWF2ZXJfZGFtJyxcbiAgICBuYW1lOiAnQmVhdmVyLURhbSBXZXRsYW5kJyxcbiAgICBzaG9ydE5hbWU6ICdCZWF2ZXIgRGFtJyxcbiAgICBjb3N0OiAyNSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvYmVhdmVyX2RhbS5wbmcnLFxuICAgIGhpbnQ6ICdQbGFjZSBvbiBhIGRyeSBSaXZlcmJlZCB0aWxlIHRvIHBvb2wgd2F0ZXIgYW5kIGh5ZHJhdGUgbmVhcmJ5IHBhcmNoZWQgc29pbCBpbnRvIGVtZXJhbGQgd2V0bGFuZHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2lsbG93X3N0YWtlcycsXG4gICAgbmFtZTogJ0RlZXAtUm9vdCBXaWxsb3dzJyxcbiAgICBzaG9ydE5hbWU6ICdXaWxsb3dzJyxcbiAgICBjb3N0OiAxNSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvd2lsbG93X3N0YWtlcy5wbmcnLFxuICAgIGhpbnQ6ICdQbGFudCBvbiBzb2lsIG5leHQgdG8gdGhlIHJpdmVyIG9yIGd1bGx5IHRvIGFuY2hvciBiYW5rcyB3aXRoIGRlZXAgcm9vdHMgYW5kIGV4dGVuZCBtb2lzdHVyZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICduYXRpdmVfcG9seWN1bHR1cmUnLFxuICAgIG5hbWU6ICdOYXRpdmUgUG9seWN1bHR1cmUnLFxuICAgIHNob3J0TmFtZTogJ1BvbHljdWx0dXJlJyxcbiAgICBjb3N0OiAyNSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvbmF0aXZlX3BvbHljdWx0dXJlLnBuZycsXG4gICAgaGludDogJ1BsYW50IGEgZGl2ZXJzZSBtaXggb2Ygd2lsZGZsb3dlcnMsIHNlZGdlcyAmIHRyZWVzIG9uIG1vaXN0IGdyZWVuIHNvaWwuIEF0dHJhY3RzIHNlZWQtc3ByZWFkaW5nIHNvbmdiaXJkcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb25vY3VsdHVyZV9waW5lJyxcbiAgICBuYW1lOiAnVGltYmVyIE1vbm9jdWx0dXJlJyxcbiAgICBzaG9ydE5hbWU6ICdNb25vY3VsdHVyZScsXG4gICAgY29zdDogMTUsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL21vbm9jdWx0dXJlX3BpbmUucG5nJyxcbiAgICBoaW50OiAnU2luZ2xlLXNwZWNpZXMgcGluZSByb3cuIENoZWFwLCBidXQgYXR0cmFjdHMgbm8gYmlyZHMgYW5kIGlzIHZ1bG5lcmFibGUgdG8gcGVzdHMgJiBkcm91Z2h0IScsXG4gICAgaXNNb25vY3VsdHVyZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2lsZGxpZmVfb3ZlcnBhc3MnLFxuICAgIG5hbWU6ICdXaWxkbGlmZSBPdmVycGFzcycsXG4gICAgc2hvcnROYW1lOiAnT3ZlcnBhc3MnLFxuICAgIGNvc3Q6IDQwLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy93aWxkbGlmZV9vdmVycGFzcy5wbmcnLFxuICAgIGhpbnQ6ICdCdWlsZCBhY3Jvc3MgdGhlIGdyYXkgSGlnaHdheSB0byByZWNvbm5lY3QgdGhlIFdlc3QgQmFzaW4gYW5kIEVhc3QgUGFya2xhbmQgZm9yIHdpbGRsaWZlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlaW50cm9fYmVhdmVyJyxcbiAgICBuYW1lOiAnUmVpbnRyb2R1Y2UgQmVhdmVycycsXG4gICAgc2hvcnROYW1lOiAnQmVhdmVycycsXG4gICAgY29zdDogMzAsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2JlYXZlci5wbmcnLFxuICAgIGhpbnQ6ICdQbGFjZSBuZWFyIGEgQmVhdmVyIERhbSAobmVlZHMgMSsgRGFtICYgMSsgV2lsbG93cykuIEJlYXZlcnMgZXhwYW5kIHdldGxhbmRzIGF1dG9tYXRpY2FsbHkhJyxcbiAgICBpc1dpbGRsaWZlOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWludHJvX2dyYXplcicsXG4gICAgbmFtZTogJ05hdGl2ZSBHcmF6ZXJzJyxcbiAgICBzaG9ydE5hbWU6ICdHcmF6ZXJzJyxcbiAgICBjb3N0OiAzNSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZ3JhemVyLnBuZycsXG4gICAgaGludDogJ1BsYWNlIG9uIGdyZWVuIG1lYWRvdyAobmVlZHMgMisgUG9seWN1bHR1cmVzICYgMSsgT3ZlcnBhc3MpLiBHcmF6ZXJzIGZlcnRpbGl6ZSBzb2lsIGFjcm9zcyBib3RoIHBhcmtzIScsXG4gICAgaXNXaWxkbGlmZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVpbnRyb193b2xmJyxcbiAgICBuYW1lOiAnVGltYmVyIFdvbHZlcycsXG4gICAgc2hvcnROYW1lOiAnV29sdmVzJyxcbiAgICBjb3N0OiA0NSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvd29sZi5wbmcnLFxuICAgIGhpbnQ6ICdQbGFjZSBpbiBwYXJrbGFuZCAobmVlZHMgTmF0aXZlIEdyYXplcnMgJiBPdmVycGFzcykuIFdvbHZlcyBrZWVwIGdyYXplcnMgbW92aW5nIHNvIHJpdmVyYmFua3MgdGhyaXZlIScsXG4gICAgaXNXaWxkbGlmZTogdHJ1ZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgZXJvc2lvbl9zaWxsOiB7XG4gICAgaWQ6ICdlcm9zaW9uX3NpbGwnLFxuICAgIHRpdGxlOiAnQ2FzY2FkaW5nIEVyb3Npb24gU2lsbHMnLFxuICAgIHRhZzogJ1dhdGVyc2hlZCBFbmdpbmVlcmluZycsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2Vyb3Npb25fc2lsbC5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3RlcHBlZCBiYXJyaWVycyBvZiBsb2NhbCBzdG9uZXMgYW5kIGxvZ3MgcGxhY2VkIGFjcm9zcyBzdGVlcCBndWxsaWVzIHRvIHNsb3cgcnVzaGluZyByYWlud2F0ZXIsIHRyYXAgZmVydGlsZSBzaWx0LCBhbmQgc3RvcCB0aGUgZ3JvdW5kIGZyb20gd2FzaGluZyBhd2F5LicsXG4gICAgd2h5SXRXb3JrczpcbiAgICAgICdGYXN0IHdhdGVyIGN1dHMgZGVlcCBzY2FycyBpbnRvIGRyeSBsYW5kLiBCeSBicmVha2luZyBhIHN0ZWVwIGRyb3AgaW50byBnZW50bGUgc3RlcHMsIHdhdGVyIHNsb3dzIGRvd24gYW5kIHNvYWtzIGJhY2sgaW50byB0aGUgc29pbCBpbnN0ZWFkIG9mIGZsb29kaW5nIGRvd25zdHJlYW0uJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQ29uc2VydmF0aW9uIHRlYW1zIGFuZCBzdHVkZW50IHZvbHVudGVlcnMgYnVpbGQgXCJvbmUtcm9jayBkYW1zXCIgYW5kIFplZWR5ayBsb2cgc2lsbHMgYWNyb3NzIHRoZSBBbWVyaWNhbiBTb3V0aHdlc3QgdG8gaGVhbCBlcm9kZWQgcmFuZ2VsYW5kcy4nLFxuICB9LFxuICBoeWRyb2xvZ3lfYmVhdmVyOiB7XG4gICAgaWQ6ICdoeWRyb2xvZ3lfYmVhdmVyJyxcbiAgICB0aXRsZTogJ05hdHVyYWwgSHlkcm9sb2d5ICYgQmVhdmVyIERhbXMnLFxuICAgIHRhZzogJ1dhdGVyIEN5Y2xlICYgV2V0bGFuZHMnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9iZWF2ZXJfZGFtLnBuZycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIeWRyb2xvZ3kgaXMgaG93IHdhdGVyIG1vdmVzIHRocm91Z2ggdGhlIGxhbmQuIEJlYXZlciBkYW1zIGFjdCBsaWtlIG5hdHVyYWwgc3Bvbmdlc1x1MjAxNGhvbGRpbmcgd2F0ZXIgaW4gY2FsbSBwb25kcyB0aGF0IHJlZmlsbCB1bmRlcmdyb3VuZCB3YXRlciB0YWJsZXMuJyxcbiAgICB3aHlJdFdvcmtzOlxuICAgICAgJ0luc3RlYWQgb2YgdmFuaXNoaW5nIGluIG9uZSBkYXkgYWZ0ZXIgYSBzdG9ybSwgcG9vbGVkIHdhdGVyIHNsb3dseSBzZWVwcyBzaWRld2F5cyBpbnRvIGRyeSBiYW5rcywgdHVybmluZyBkdXN0eSBiZWlnZSBzb2lsIGludG8gbHVzaCBlbWVyYWxkIHdldGxhbmRzIGFsbCBzdW1tZXIuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRW5naW5lZXJzIG5vdyBpbnN0YWxsIFwiQmVhdmVyIERhbSBBbmFsb2dzXCIgKHdvdmVuIHdvb2RlbiBwb3N0cykgaW4gZHJ5IGNyZWVrcyB0byBpbnZpdGUgd2lsZCBiZWF2ZXJzIGJhY2ssIHdoaWNoIGRyYW1hdGljYWxseSByZWR1Y2VzIHdpbGRmaXJlIHNldmVyaXR5LicsXG4gIH0sXG4gIHdpbGxvd19yb290czoge1xuICAgIGlkOiAnd2lsbG93X3Jvb3RzJyxcbiAgICB0aXRsZTogJ0RlZXAtUm9vdCBXaWxsb3cgU3Rha2VzJyxcbiAgICB0YWc6ICdSaXBhcmlhbiBTdGFiaWxpemF0aW9uJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvd2lsbG93X3N0YWtlcy5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnTGl2ZSBjdXR0aW5ncyBvZiBuYXRpdmUgd2lsbG93IGJyYW5jaGVzIHB1c2hlZCBkaXJlY3RseSBpbnRvIGRhbXAgc3RyZWFtIGJhbmtzLiBUaGV5IHF1aWNrbHkgc3Byb3V0IGRlbnNlIHdlYnMgb2YgZGVlcCByb290cyB0aGF0IGhvbGQgc29pbCB0b2dldGhlci4nLFxuICAgIHdoeUl0V29ya3M6XG4gICAgICAnV2lsbG93IHJvb3RzIGFjdCBsaWtlIG5hdHVyYWwgcmViYXIgaW5zaWRlIG11ZCBiYW5rcywgc2hhZGluZyBjb29sIHdhdGVyIGZvciBmaXNoIGFuZCBwcm92aWRpbmcgZm9vZCBhbmQgYnVpbGRpbmcgYnJhbmNoZXMgZm9yIGJlYXZlcnMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnUGFyayByYW5nZXJzIGNhbGwgdGhpcyBcImxpdmUgc3Rha2luZ1wiXHUyMDE0aXQgaXMgb25lIG9mIHRoZSBmYXN0ZXN0LCBsb3dlc3QtY29zdCB3YXlzIGNvbW11bml0aWVzIHJlc3RvcmUgY3J1bWJsaW5nIHN0cmVhbSBiYW5rcyBhZnRlciBmbG9vZHMuJyxcbiAgfSxcbiAgcG9seWN1bHR1cmVfdnNfbW9ubzoge1xuICAgIGlkOiAncG9seWN1bHR1cmVfdnNfbW9ubycsXG4gICAgdGl0bGU6ICdOYXRpdmUgUG9seWN1bHR1cmUgdnMuIE1vbm9jdWx0dXJlJyxcbiAgICB0YWc6ICdCaW9kaXZlcnNpdHkgUHJpbmNpcGxlJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvbmF0aXZlX3BvbHljdWx0dXJlLnBuZycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHBvbHljdWx0dXJlIG1peGVzIG1hbnkgbmF0aXZlIHBsYW50cyAod2lsZGZsb3dlcnMsIGdyYXNzZXMsIHNocnVicywgdHJlZXMpIHRvZ2V0aGVyLiBBIG1vbm9jdWx0dXJlIHBsYW50cyBvbmx5IG9uZSBpZGVudGljYWwgdHJlZSBzcGVjaWVzIGluIHN0cmFpZ2h0IHJvd3MuJyxcbiAgICB3aHlJdFdvcmtzOlxuICAgICAgJ0RpdmVyc2UgcGxhbnRzIHNoYXJlIG51dHJpZW50cyB1bmRlcmdyb3VuZCwgc2hlbHRlciBwb2xsaW5hdG9ycywgYW5kIHJlc2lzdCBwZXN0cy4gSW4gYSBtb25vY3VsdHVyZSwgb25lIGJlZXRsZSBvciBkcm91Z2h0IGNhbiB3aXBlIG91dCB0aGUgZW50aXJlIHBsYW50YXRpb24gYXQgb25jZSEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdNb2Rlcm4gY2xpbWF0ZSBwcm9qZWN0cyBhcmUgc2hpZnRpbmcgYXdheSBmcm9tIHNpbmdsZS1zcGVjaWVzIHRpbWJlciByb3dzIHRvd2FyZCBuYXRpdmUgcG9seWN1bHR1cmUgZm9yZXN0cyB0aGF0IHN0b3JlIGNhcmJvbiBtb3JlIHNhZmVseSBmb3IgY2VudHVyaWVzLicsXG4gIH0sXG4gIHNvbmdiaXJkX2Rpc3BlcnNhbDoge1xuICAgIGlkOiAnc29uZ2JpcmRfZGlzcGVyc2FsJyxcbiAgICB0aXRsZTogJ01pZ3JhdG9yeSBTb25nYmlyZCBTZWVkIERpc3BlcnNhbCcsXG4gICAgdGFnOiAnTGl2aW5nIEVjb3N5c3RlbSBFbmdpbmUnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9zb25nYmlyZC5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2hlbiBuYXRpdmUgcG9seWN1bHR1cmVzIGJsb29tIHdpdGggYmVycmllcyBhbmQgaW5zZWN0cywgbWlncmF0b3J5IHNvbmdiaXJkcyBhcnJpdmUgdG8gbmVzdFx1MjAxNGNhcnJ5aW5nIGFuZCBkcm9wcGluZyBuYXRpdmUgc2VlZHMgYWNyb3NzIG5laWdoYm9yaW5nIGxhbmQuJyxcbiAgICB3aHlJdFdvcmtzOlxuICAgICAgJ05hdHVyZSBzdGFydHMgcGxhbnRpbmcgZm9yIHlvdSEgQmlyZC1kaXNwZXJzZWQgc2VlZHMgcmVhY2ggc3BvdHMgcGVvcGxlIG5ldmVyIHBsYW50ZWQsIGFjY2VsZXJhdGluZyBmb3Jlc3QgYW5kIG1lYWRvdyByZWNvdmVyeSBhdXRvbWF0aWNhbGx5LicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0luIHRyb3BpY2FsIGFuZCB0ZW1wZXJhdGUgcmV3aWxkaW5nIHNpdGVzLCBzaW1wbHkgYWRkaW5nIG5hdGl2ZSBmcnVpdC1iZWFyaW5nIHBlcmNoZXMgY2FuIGRvdWJsZSB0aGUgc3BlZWQgb2YgbmF0dXJhbCBmb3Jlc3QgcmVncm93dGguJyxcbiAgfSxcbiAgd2lsZGxpZmVfY29ycmlkb3I6IHtcbiAgICBpZDogJ3dpbGRsaWZlX2NvcnJpZG9yJyxcbiAgICB0aXRsZTogJ1dpbGRsaWZlIEhpZ2h3YXkgT3ZlcnBhc3NlcycsXG4gICAgdGFnOiAnSGFiaXRhdCBDb25uZWN0aXZpdHknLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy93aWxkbGlmZV9vdmVycGFzcy5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSB2ZWdldGF0ZWQgbGFuZCBicmlkZ2UgYnVpbHQgb3ZlciBhIGJ1c3kgcm9hZCBzbyBhbmltYWxzIGNhbiBzYWZlbHkgY3Jvc3MgYmV0d2VlbiBmcmFnbWVudGVkIHBhcmtzIHdpdGhvdXQgcmlza2luZyBoaWdod2F5IHRyYWZmaWMuJyxcbiAgICB3aHlJdFdvcmtzOlxuICAgICAgJ0hpZ2h3YXlzIGNob3Agd2lsZCBoYWJpdGF0cyBpbnRvIHRpbnkgaXNsYW5kcywgdHJhcHBpbmcgcG9wdWxhdGlvbnMuIEdyZWVuIGNvcnJpZG9ycyByZWNvbm5lY3QgZm9vZCwgd2F0ZXIsIGFuZCBoZWFsdGh5IGdlbmV0aWMgZGl2ZXJzaXR5IGFjcm9zcyB3aG9sZSByZWdpb25zLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0ZhbW91cyB3aWxkbGlmZSBjcm9zc2luZ3MgaW4gQmFuZmYgTmF0aW9uYWwgUGFyayAoQ2FuYWRhKSBhbmQgdGhlIFdhbGxpcyBBbm5lbmJlcmcgQ3Jvc3NpbmcgKENhbGlmb3JuaWEpIGhhdmUgY3V0IHdpbGRsaWZlLXZlaGljbGUgY29sbGlzaW9ucyBieSBvdmVyIDgwJS4nLFxuICB9LFxuICBjYXJib25fc3RvcmFnZToge1xuICAgIGlkOiAnY2FyYm9uX3N0b3JhZ2UnLFxuICAgIHRpdGxlOiAnV2V0bGFuZCBDYXJib24gU3RvcmFnZScsXG4gICAgdGFnOiAnQ2xpbWF0ZSBSZXNpbGllbmNlJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvYmVhdmVyX2RhbS5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2V0bGFuZCBzb2lscyBsb2NrIGF3YXkgY2FyYm9uIGZyb20gdGhlIGF0bW9zcGhlcmUgaW5zaWRlIHdhdGVybG9nZ2VkIHJvb3RzIGFuZCBvcmdhbmljIHBlYXQsIGtlZXBpbmcgZ3JlZW5ob3VzZSBnYXNlcyBzYWZlbHkgc3RvcmVkIHVuZGVyZ3JvdW5kLicsXG4gICAgd2h5SXRXb3JrczpcbiAgICAgICdQZXIgYWNyZSwgaGVhbHRoeSB3ZXRsYW5kcyBhbmQgZGl2ZXJzZSBuYXRpdmUgc29pbHMgc3RvcmUgZmFyIG1vcmUgbG9uZy10ZXJtIGNhcmJvbiB0aGFuIGRyeSB0aW1iZXIgcGxhbnRhdGlvbnNcdTIwMTRhbmQgcmVzaXN0IGJ1cm5pbmcgZHVyaW5nIHdpbGRmaXJlcy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdXZXRsYW5kcyBjb3ZlciBvbmx5IGFib3V0IDYlIG9mIEVhcnRoXHUyMDE5cyBsYW5kIHlldCBzdG9yZSBuZWFybHkgb25lLXRoaXJkIG9mIGFsbCBsYW5kLWJhc2VkIHNvaWwgY2FyYm9uIHdvcmxkd2lkZS4nLFxuICB9LFxuICB0cm9waGljX2Nhc2NhZGU6IHtcbiAgICBpZDogJ3Ryb3BoaWNfY2FzY2FkZScsXG4gICAgdGl0bGU6ICdUcm9waGljIENhc2NhZGVzJyxcbiAgICB0YWc6ICdGb29kLVdlYiBCYWxhbmNlJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvd29sZi5wbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBwb3dlcmZ1bCBlY29sb2dpY2FsIGNoYWluIHJlYWN0aW9uIHdoZXJlIHRvcCBwcmVkYXRvcnMgKGxpa2Ugd29sdmVzKSBiYWxhbmNlIHByZXkgYmVoYXZpb3IgKGxpa2UgZWxrL2RlZXIpLCBhbGxvd2luZyBwbGFudHMsIHJpdmVycywgYW5kIGVudGlyZSBsYW5kc2NhcGVzIHRvIHJlY292ZXIuJyxcbiAgICB3aHlJdFdvcmtzOlxuICAgICAgJ1dpdGhvdXQgd29sdmVzLCBncmF6ZXJzIHN0YXkgaW4gb25lIHNwb3QgYW5kIG92ZXJlYXQgeW91bmcgcml2ZXIgd2lsbG93cy4gV2hlbiB3b2x2ZXMgcmV0dXJuLCBncmF6ZXJzIGtlZXAgbW92aW5nXHUyMDE0bGV0dGluZyByaXZlcnNpZGUgZm9yZXN0cyBhbmQgYmVhdmVyIHBvbmRzIGZsb3VyaXNoIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0FmdGVyIHdvbHZlcyByZXR1cm5lZCB0byBZZWxsb3dzdG9uZSBOYXRpb25hbCBQYXJrIGluIDE5OTUsIHJlY292ZXJpbmcgd2lsbG93cyBhbmQgYXNwZW5zIGhlbHBlZCBiZWF2ZXIgY29sb25pZXMgcmVib3VuZCBhbmQgZXZlbiBzdGFiaWxpemVkIG1lYW5kZXJpbmcgcml2ZXJiYW5rcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfT1JERVI6IENvbmNlcHRJZFtdID0gW1xuICAnZXJvc2lvbl9zaWxsJyxcbiAgJ2h5ZHJvbG9neV9iZWF2ZXInLFxuICAnd2lsbG93X3Jvb3RzJyxcbiAgJ3BvbHljdWx0dXJlX3ZzX21vbm8nLFxuICAnc29uZ2JpcmRfZGlzcGVyc2FsJyxcbiAgJ3dpbGRsaWZlX2NvcnJpZG9yJyxcbiAgJ2NhcmJvbl9zdG9yYWdlJyxcbiAgJ3Ryb3BoaWNfY2FzY2FkZScsXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgc3RlcDogMCxcbiAgICB0YWc6ICdTVEVQIDEvNicsXG4gICAgaW5zdHJ1Y3Rpb246ICdEcnkgUml2ZXJiZWQgVHV0b3JpYWw6IFNlbGVjdCBTdG9uZSBTaWxsIGFuZCB0YXAgYSBnbG93aW5nIHN0ZWVwIEd1bGx5IHRpbGUgKHRvcC1sZWZ0KSB0byBzbG93IHN0b3JtIHJ1bm9mZi4nLFxuICAgIGZvY3VzVG9vbDogJ2Vyb3Npb25fc2lsbCcsXG4gICAgY2hlY2tDb21wbGV0ZTogKHMpID0+IHMuY291bnRzLnNpbGxzID49IDEsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAxLFxuICAgIHRhZzogJ1NURVAgMi82JyxcbiAgICBpbnN0cnVjdGlvbjogJ0dyZWF0ISBOb3cgc2VsZWN0IEJlYXZlciBEYW0gYW5kIHBsYWNlIGl0IG9uIGEgZ2xvd2luZyBkcnkgUml2ZXJiZWQgdGlsZSB0byBwb29sIHdhdGVyIGFuZCBoeWRyYXRlIHRoZSBzb2lsLicsXG4gICAgZm9jdXNUb29sOiAnYmVhdmVyX2RhbScsXG4gICAgY2hlY2tDb21wbGV0ZTogKHMpID0+IHMuY291bnRzLmRhbXMgPj0gMSxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdGFnOiAnU1RFUCAzLzYnLFxuICAgIGluc3RydWN0aW9uOiAnV2F0ZXIgaXMgcG9vbGluZyEgUGxhbnQgRGVlcC1Sb290IFdpbGxvd3Mgb24gYSBtb2lzdCBzb2lsIHRpbGUgbmV4dCB0byB0aGUgcml2ZXIgdG8gc3RhYmlsaXplIHRoZSBiYW5rLicsXG4gICAgZm9jdXNUb29sOiAnd2lsbG93X3N0YWtlcycsXG4gICAgY2hlY2tDb21wbGV0ZTogKHMpID0+IHMuY291bnRzLndpbGxvd3MgPj0gMSxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgdGFnOiAnU1RFUCA0LzYnLFxuICAgIGluc3RydWN0aW9uOiAnTm93IHBsYW50IDIgTmF0aXZlIFBvbHljdWx0dXJlcyBvbiBlbWVyYWxkIHNvaWwgdG8gYXR0cmFjdCBNaWdyYXRvcnkgU29uZ2JpcmRzIHRoYXQgc3ByZWFkIHNlZWRzIScsXG4gICAgZm9jdXNUb29sOiAnbmF0aXZlX3BvbHljdWx0dXJlJyxcbiAgICBjaGVja0NvbXBsZXRlOiAocykgPT4gcy5jb3VudHMucG9seWN1bHR1cmVzID49IDIsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiA0LFxuICAgIHRhZzogJ1NURVAgNS82JyxcbiAgICBpbnN0cnVjdGlvbjogJ0Nvbm5lY3QgdGhlIHBhcmtzISBCdWlsZCBhIFdpbGRsaWZlIE92ZXJwYXNzIGFjcm9zcyB0aGUgZ3JheSBIaWdod2F5IHRvIGxpbmsgdGhlIFdlc3QgQmFzaW4gYW5kIEVhc3QgUGFya2xhbmQuJyxcbiAgICBmb2N1c1Rvb2w6ICd3aWxkbGlmZV9vdmVycGFzcycsXG4gICAgY2hlY2tDb21wbGV0ZTogKHMpID0+IHMuY291bnRzLm92ZXJwYXNzZXMgPj0gMSxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDUsXG4gICAgdGFnOiAnU1RFUCA2LzYnLFxuICAgIGluc3RydWN0aW9uOiAnU3BhcmsgdGhlIFRyb3BoaWMgQ2FzY2FkZSEgUmVpbnRyb2R1Y2UgQmVhdmVycywgTmF0aXZlIEdyYXplcnMsIGFuZCBXb2x2ZXMsIGFuZCByYWlzZSBSZXNpbGllbmNlIHRvIDg1JS4nLFxuICAgIGZvY3VzVG9vbDogbnVsbCxcbiAgICBjaGVja0NvbXBsZXRlOiAocykgPT4gcy52aWN0b3J5UmVhY2hlZCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IENPTkNFUFRTLCBUT09MUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7XG4gIEJhc2VUZXJyYWluLFxuICBDb25jZXB0SWQsXG4gIFNpbVNuYXBzaG90LFxuICBUaWxlRGF0YSxcbiAgVG9vbElkLFxuICBXaWxkbGlmZUFnZW50LFxuICBXaWxkbGlmZVNwZWNpZXMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gMTY7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gMTA7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRnhFdmVudCB7XG4gIHR5cGU6ICdzcGxhc2gnIHwgJ3Nwcm91dCcgfCAnc2VlZCcgfCAnYnVpbGQnIHwgJ3dpbGRsaWZlJyB8ICdwZXN0JztcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBmcm9tQ29sPzogbnVtYmVyO1xuICBmcm9tUm93PzogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRWNvc3lzdGVtU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHRpbGVzOiBUaWxlRGF0YVtdW10gPSBbXTtcbiAgcHVibGljIHdpbGRsaWZlOiBXaWxkbGlmZUFnZW50W10gPSBbXTtcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBlY29Qb2ludHMgPSAxMzU7XG4gIHB1YmxpYyBiaW9kaXZlcnNpdHkgPSA4O1xuICBwdWJsaWMgY2FyYm9uID0gNTtcbiAgcHVibGljIHJlc2lsaWVuY2UgPSA2O1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHVibGljIHNlbGVjdGVkVG9vbDogVG9vbElkID0gJ2Vyb3Npb25fc2lsbCc7XG4gIHB1YmxpYyB2aWN0b3J5UmVhY2hlZCA9IGZhbHNlO1xuICBwdWJsaWMgdW5sb2NrZWRDb25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPigpO1xuICBwdWJsaWMgYXV0b1BvcHVwcyA9IHRydWU7XG5cbiAgcHJpdmF0ZSBuZXh0QWdlbnRJZCA9IDE7XG4gIHByaXZhdGUgc2ltQ2xvY2sgPSAwO1xuICBwcml2YXRlIGVjb1JlZ2VuQWNjdW0gPSAwO1xuICBwcml2YXRlIHBlc3RUaW1lciA9IDE0O1xuICBwcml2YXRlIGdyYXplckhpbnRTaG93biA9IGZhbHNlO1xuICBwcml2YXRlIGNhcmJvbkNvbmNlcHRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMucmVzZXRXb3JsZCgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0V29ybGQoKTogdm9pZCB7XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIHRoaXMud2lsZGxpZmUgPSBbXTtcbiAgICB0aGlzLmVjb1BvaW50cyA9IDEzNTtcbiAgICB0aGlzLmJpb2RpdmVyc2l0eSA9IDg7XG4gICAgdGhpcy5jYXJib24gPSA1O1xuICAgIHRoaXMucmVzaWxpZW5jZSA9IDY7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ2Vyb3Npb25fc2lsbCc7XG4gICAgdGhpcy52aWN0b3J5UmVhY2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltQ2xvY2sgPSAwO1xuICAgIHRoaXMuZWNvUmVnZW5BY2N1bSA9IDA7XG4gICAgdGhpcy5wZXN0VGltZXIgPSAxNDtcbiAgICB0aGlzLmdyYXplckhpbnRTaG93biA9IGZhbHNlO1xuICAgIHRoaXMuY2FyYm9uQ29uY2VwdFRyaWdnZXJlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgZ3VsbHlTZXQgPSBuZXcgU2V0KFsnMSwxJywgJzIsMScsICcyLDInXSk7XG4gICAgY29uc3Qgcml2ZXJTZXQgPSBuZXcgU2V0KFtcbiAgICAgICcyLDMnLCAnMywzJywgJzQsMycsICc0LDQnLCAnNSw0JywgJzUsNScsICc2LDUnLCAnNyw1JywgJzcsNicsICc4LDYnLCAnOCw3JywgJzgsOCcsICc4LDknLFxuICAgICAgLy8gRWFzdCBjcmVlayBicmFuY2hcbiAgICAgICcxMiwyJywgJzEzLDInLCAnMTMsMycsICcxMyw0JywgJzEzLDUnLCAnMTQsNScsICcxNCw2JyxcbiAgICBdKTtcbiAgICBjb25zdCB3ZXN0UGFya1NldCA9IG5ldyBTZXQoWycwLDYnLCAnMCw3JywgJzAsOCcsICcxLDcnLCAnMSw4J10pO1xuICAgIGNvbnN0IGVhc3RQYXJrU2V0ID0gbmV3IFNldChbJzE0LDEnLCAnMTUsMScsICcxNSwyJywgJzE0LDcnLCAnMTUsNycsICcxNSw4J10pO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3Qgcm93QXJyOiBUaWxlRGF0YVtdID0gW107XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke2N9LCR7cn1gO1xuICAgICAgICBsZXQgYmFzZTogQmFzZVRlcnJhaW4gPSAnc29pbCc7XG4gICAgICAgIGlmIChjID09PSAxMCkgYmFzZSA9ICdoaWdod2F5JztcbiAgICAgICAgZWxzZSBpZiAoZ3VsbHlTZXQuaGFzKGtleSkpIGJhc2UgPSAnZ3VsbHknO1xuICAgICAgICBlbHNlIGlmIChyaXZlclNldC5oYXMoa2V5KSkgYmFzZSA9ICdyaXZlcic7XG4gICAgICAgIGVsc2UgaWYgKHdlc3RQYXJrU2V0LmhhcyhrZXkpKSBiYXNlID0gJ3Bhcmtfd2VzdCc7XG4gICAgICAgIGVsc2UgaWYgKGVhc3RQYXJrU2V0LmhhcyhrZXkpKSBiYXNlID0gJ3BhcmtfZWFzdCc7XG5cbiAgICAgICAgY29uc3QgaW5pdGlhbEh5ZHJhdGlvbiA9XG4gICAgICAgICAgYmFzZSA9PT0gJ3Bhcmtfd2VzdCcgfHwgYmFzZSA9PT0gJ3BhcmtfZWFzdCdcbiAgICAgICAgICAgID8gMC41NVxuICAgICAgICAgICAgOiBiYXNlID09PSAnZ3VsbHknXG4gICAgICAgICAgICAgID8gMC4yOFxuICAgICAgICAgICAgICA6IGJhc2UgPT09ICdyaXZlcidcbiAgICAgICAgICAgICAgICA/IDAuMTZcbiAgICAgICAgICAgICAgICA6IDAuMDU7XG5cbiAgICAgICAgcm93QXJyLnB1c2goe1xuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgYmFzZSxcbiAgICAgICAgICBzdHJ1Y3R1cmU6ICdub25lJyxcbiAgICAgICAgICBoeWRyYXRpb246IGluaXRpYWxIeWRyYXRpb24sXG4gICAgICAgICAgYmxvb206IGJhc2UgPT09ICdwYXJrX3dlc3QnIHx8IGJhc2UgPT09ICdwYXJrX2Vhc3QnID8gMC42NSA6IDAsXG4gICAgICAgICAgc3RyZXNzZWQ6IGZhbHNlLFxuICAgICAgICAgIHdhdGVyRmxvdzogYmFzZSA9PT0gJ2d1bGx5JyA/IDAuODUgOiBiYXNlID09PSAncml2ZXInICYmIGMgPCAxMCA/IDAuMjUgOiAwLjEsXG4gICAgICAgICAgZ3JhemVkVGltZXI6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy50aWxlcy5wdXNoKHJvd0Fycik7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGdldFRpbGUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogVGlsZURhdGEgfCBudWxsIHtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMudGlsZXNbcm93XVtjb2xdO1xuICB9XG5cbiAgcHVibGljIGlzQWRqYWNlbnRUbyhjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIGJhc2VzOiBCYXNlVGVycmFpbltdKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbZGMsIGRyXSBvZiBkaXJzKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5nZXRUaWxlKGNvbCArIGRjLCByb3cgKyBkcik7XG4gICAgICBpZiAobiAmJiBiYXNlcy5pbmNsdWRlcyhuLmJhc2UpKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGdldENvdW50cygpOiBTaW1TbmFwc2hvdFsnY291bnRzJ10ge1xuICAgIGNvbnN0IGNvdW50cyA9IHtcbiAgICAgIHNpbGxzOiAwLFxuICAgICAgZGFtczogMCxcbiAgICAgIHdpbGxvd3M6IDAsXG4gICAgICBwb2x5Y3VsdHVyZXM6IDAsXG4gICAgICBtb25vY3VsdHVyZXM6IDAsXG4gICAgICBvdmVycGFzc2VzOiAwLFxuICAgICAgYmVhdmVyczogMCxcbiAgICAgIHNvbmdiaXJkczogMCxcbiAgICAgIGdyYXplcnM6IDAsXG4gICAgICB3b2x2ZXM6IDAsXG4gICAgfTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLnRpbGVzW3JdW2NdLnN0cnVjdHVyZTtcbiAgICAgICAgaWYgKHMgPT09ICdlcm9zaW9uX3NpbGwnKSBjb3VudHMuc2lsbHMrKztcbiAgICAgICAgZWxzZSBpZiAocyA9PT0gJ2JlYXZlcl9kYW0nKSBjb3VudHMuZGFtcysrO1xuICAgICAgICBlbHNlIGlmIChzID09PSAnd2lsbG93X3N0YWtlcycpIGNvdW50cy53aWxsb3dzKys7XG4gICAgICAgIGVsc2UgaWYgKHMgPT09ICduYXRpdmVfcG9seWN1bHR1cmUnKSBjb3VudHMucG9seWN1bHR1cmVzKys7XG4gICAgICAgIGVsc2UgaWYgKHMgPT09ICdtb25vY3VsdHVyZV9waW5lJykgY291bnRzLm1vbm9jdWx0dXJlcysrO1xuICAgICAgICBlbHNlIGlmIChzID09PSAnd2lsZGxpZmVfb3ZlcnBhc3MnKSBjb3VudHMub3ZlcnBhc3NlcysrO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy53aWxkbGlmZSkge1xuICAgICAgaWYgKGEuc3BlY2llcyA9PT0gJ2JlYXZlcicpIGNvdW50cy5iZWF2ZXJzKys7XG4gICAgICBlbHNlIGlmIChhLnNwZWNpZXMgPT09ICdzb25nYmlyZCcpIGNvdW50cy5zb25nYmlyZHMrKztcbiAgICAgIGVsc2UgaWYgKGEuc3BlY2llcyA9PT0gJ2dyYXplcicpIGNvdW50cy5ncmF6ZXJzKys7XG4gICAgICBlbHNlIGlmIChhLnNwZWNpZXMgPT09ICd3b2xmJykgY291bnRzLndvbHZlcysrO1xuICAgIH1cbiAgICByZXR1cm4gY291bnRzO1xuICB9XG5cbiAgcHVibGljIGNhblVzZVRvb2wodG9vbElkOiBUb29sSWQpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gICAgY29uc3Qgc3BlYyA9IFRPT0xTLmZpbmQoKHQpID0+IHQuaWQgPT09IHRvb2xJZCk7XG4gICAgaWYgKCFzcGVjKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1Vua25vd24gdG9vbCcgfTtcbiAgICBjb25zdCBjb3VudHMgPSB0aGlzLmdldENvdW50cygpO1xuXG4gICAgaWYgKHRvb2xJZCA9PT0gJ3JlaW50cm9fYmVhdmVyJykge1xuICAgICAgaWYgKGNvdW50cy5kYW1zIDwgMSB8fCBjb3VudHMud2lsbG93cyA8IDEpIHtcbiAgICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdOZWVkcyAxKyBCZWF2ZXIgRGFtIGFuZCAxKyBXaWxsb3cgU3Rha2VzIGZpcnN0LicgfTtcbiAgICAgIH1cbiAgICAgIGlmIChjb3VudHMuYmVhdmVycyA+PSA0KSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnQmVhdmVyIGNvbG9ueSBpcyBhbHJlYWR5IHRocml2aW5nIChtYXggNCkuJyB9O1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodG9vbElkID09PSAncmVpbnRyb19ncmF6ZXInKSB7XG4gICAgICBpZiAoY291bnRzLnBvbHljdWx0dXJlcyA8IDIgfHwgY291bnRzLm92ZXJwYXNzZXMgPCAxKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTmVlZHMgMisgTmF0aXZlIFBvbHljdWx0dXJlcyBhbmQgMSsgV2lsZGxpZmUgT3ZlcnBhc3MgZmlyc3QuJyB9O1xuICAgICAgfVxuICAgICAgaWYgKGNvdW50cy5ncmF6ZXJzID49IDUpIHtcbiAgICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdOYXRpdmUgZ3JhemVyIGhlcmQgaXMgYXQgaGVhbHRoeSBjYXBhY2l0eSAobWF4IDUpLicgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRvb2xJZCA9PT0gJ3JlaW50cm9fd29sZicpIHtcbiAgICAgIGlmIChjb3VudHMuZ3JhemVycyA8IDEgfHwgY291bnRzLm92ZXJwYXNzZXMgPCAxKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTmVlZHMgTmF0aXZlIEdyYXplcnMgYW5kIGEgV2lsZGxpZmUgT3ZlcnBhc3MgZmlyc3QuJyB9O1xuICAgICAgfVxuICAgICAgaWYgKGNvdW50cy53b2x2ZXMgPj0gMykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1dvbGYgcGFjayBpcyBhbHJlYWR5IGJhbGFuY2VkIChtYXggMykuJyB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmVjb1BvaW50cyA8IHNwZWMuY29zdCkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkICR7c3BlYy5jb3N0fSBFY28tUG9pbnRzIChyZWdlbmVyYXRlcyBhcyB5b3VyIHZhbGxleSBoZWFscykuYCB9O1xuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG5cbiAgcHVibGljIGlzVmFsaWRQbGFjZW1lbnQodG9vbElkOiBUb29sSWQsIGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoY29sLCByb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgc3dpdGNoICh0b29sSWQpIHtcbiAgICAgIGNhc2UgJ2Vyb3Npb25fc2lsbCc6XG4gICAgICAgIHJldHVybiB0aWxlLmJhc2UgPT09ICdndWxseScgJiYgdGlsZS5zdHJ1Y3R1cmUgPT09ICdub25lJztcbiAgICAgIGNhc2UgJ2JlYXZlcl9kYW0nOlxuICAgICAgICByZXR1cm4gdGlsZS5iYXNlID09PSAncml2ZXInICYmIHRpbGUuc3RydWN0dXJlID09PSAnbm9uZSc7XG4gICAgICBjYXNlICd3aWxsb3dfc3Rha2VzJzpcbiAgICAgICAgcmV0dXJuIChcbiAgICAgICAgICAodGlsZS5iYXNlID09PSAnc29pbCcgfHwgdGlsZS5iYXNlID09PSAncGFya193ZXN0JyB8fCB0aWxlLmJhc2UgPT09ICdwYXJrX2Vhc3QnKSAmJlxuICAgICAgICAgIHRpbGUuc3RydWN0dXJlID09PSAnbm9uZScgJiZcbiAgICAgICAgICB0aGlzLmlzQWRqYWNlbnRUbyhjb2wsIHJvdywgWydyaXZlcicsICdndWxseSddKVxuICAgICAgICApO1xuICAgICAgY2FzZSAnbmF0aXZlX3BvbHljdWx0dXJlJzpcbiAgICAgICAgcmV0dXJuIChcbiAgICAgICAgICAodGlsZS5iYXNlID09PSAnc29pbCcgfHwgdGlsZS5iYXNlID09PSAncGFya193ZXN0JyB8fCB0aWxlLmJhc2UgPT09ICdwYXJrX2Vhc3QnKSAmJlxuICAgICAgICAgIHRpbGUuc3RydWN0dXJlID09PSAnbm9uZScgJiZcbiAgICAgICAgICB0aWxlLmh5ZHJhdGlvbiA+PSAwLjI4XG4gICAgICAgICk7XG4gICAgICBjYXNlICdtb25vY3VsdHVyZV9waW5lJzpcbiAgICAgICAgcmV0dXJuIChcbiAgICAgICAgICAodGlsZS5iYXNlID09PSAnc29pbCcgfHwgdGlsZS5iYXNlID09PSAncGFya193ZXN0JyB8fCB0aWxlLmJhc2UgPT09ICdwYXJrX2Vhc3QnKSAmJlxuICAgICAgICAgIHRpbGUuc3RydWN0dXJlID09PSAnbm9uZSdcbiAgICAgICAgKTtcbiAgICAgIGNhc2UgJ3dpbGRsaWZlX292ZXJwYXNzJzpcbiAgICAgICAgcmV0dXJuIHRpbGUuYmFzZSA9PT0gJ2hpZ2h3YXknICYmIHRpbGUuc3RydWN0dXJlID09PSAnbm9uZSc7XG4gICAgICBjYXNlICdyZWludHJvX2JlYXZlcic6XG4gICAgICAgIHJldHVybiB0aWxlLmJhc2UgPT09ICdyaXZlcicgfHwgdGlsZS5zdHJ1Y3R1cmUgPT09ICdiZWF2ZXJfZGFtJztcbiAgICAgIGNhc2UgJ3JlaW50cm9fZ3JhemVyJzpcbiAgICAgICAgcmV0dXJuIHRpbGUuYmFzZSAhPT0gJ2hpZ2h3YXknICYmIHRpbGUuaHlkcmF0aW9uID49IDAuMztcbiAgICAgIGNhc2UgJ3JlaW50cm9fd29sZic6XG4gICAgICAgIHJldHVybiB0aWxlLmJhc2UgIT09ICdoaWdod2F5JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxhY2VUb29sKHRvb2xJZDogVG9vbElkLCBjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0b29sQ2hlY2sgPSB0aGlzLmNhblVzZVRvb2wodG9vbElkKTtcbiAgICBpZiAoIXRvb2xDaGVjay5vaykge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogdG9vbENoZWNrLnJlYXNvbiB8fCAnQ2Fubm90IHVzZSB0aGlzIHRvb2wgeWV0LicsIHdhcm46IHRydWUgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5pc1ZhbGlkUGxhY2VtZW50KHRvb2xJZCwgY29sLCByb3cpKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiB0aGlzLmdldFBsYWNlbWVudEhpbnQodG9vbElkKSwgd2FybjogdHJ1ZSB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gVE9PTFMuZmluZCgodCkgPT4gdC5pZCA9PT0gdG9vbElkKSE7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShjb2wsIHJvdykhO1xuICAgIHRoaXMuZWNvUG9pbnRzID0gTWF0aC5tYXgoMCwgdGhpcy5lY29Qb2ludHMgLSBzcGVjLmNvc3QpO1xuXG4gICAgaWYgKHRvb2xJZCA9PT0gJ2Vyb3Npb25fc2lsbCcpIHtcbiAgICAgIHRpbGUuc3RydWN0dXJlID0gJ2Vyb3Npb25fc2lsbCc7XG4gICAgICB0aWxlLmh5ZHJhdGlvbiA9IE1hdGgubWluKDEsIHRpbGUuaHlkcmF0aW9uICsgMC40NSk7XG4gICAgICB0aGlzLmVtaXQoJ2Z4JywgeyB0eXBlOiAnYnVpbGQnLCBjb2wsIHJvdyB9IHNhdGlzZmllcyBGeEV2ZW50KTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdMb2cgJiBTdG9uZSBTaWxsIGluc3RhbGxlZCEgU3RlZXAgcnVub2ZmIHNsb3dlZC4nIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdlcm9zaW9uX3NpbGwnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2xJZCA9PT0gJ2JlYXZlcl9kYW0nKSB7XG4gICAgICB0aWxlLnN0cnVjdHVyZSA9ICdiZWF2ZXJfZGFtJztcbiAgICAgIHRpbGUuaHlkcmF0aW9uID0gMTtcbiAgICAgIHRoaXMuYXBwbHlJbW1lZGlhdGVIeWRyYXRpb25CdXJzdChjb2wsIHJvdywgMi43LCAwLjU1KTtcbiAgICAgIHRoaXMuZW1pdCgnZngnLCB7IHR5cGU6ICdzcGxhc2gnLCBjb2wsIHJvdyB9IHNhdGlzZmllcyBGeEV2ZW50KTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdCZWF2ZXItRGFtIFdldGxhbmQgZm9ybWVkISBOZWFyYnkgcGFyY2hlZCBzb2lsIGlzIGh5ZHJhdGluZy4nIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdoeWRyb2xvZ3lfYmVhdmVyJyk7XG4gICAgfSBlbHNlIGlmICh0b29sSWQgPT09ICd3aWxsb3dfc3Rha2VzJykge1xuICAgICAgdGlsZS5zdHJ1Y3R1cmUgPSAnd2lsbG93X3N0YWtlcyc7XG4gICAgICB0aWxlLmJsb29tID0gMC42O1xuICAgICAgdGhpcy5hcHBseUltbWVkaWF0ZUh5ZHJhdGlvbkJ1cnN0KGNvbCwgcm93LCAxLjgsIDAuMjgpO1xuICAgICAgdGhpcy5lbWl0KCdmeCcsIHsgdHlwZTogJ3Nwcm91dCcsIGNvbCwgcm93IH0gc2F0aXNmaWVzIEZ4RXZlbnQpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0RlZXAtUm9vdCBXaWxsb3dzIHBsYW50ZWQhIFJpdmVyYmFua3MgYXJlIGFuY2hvcmluZy4nIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCd3aWxsb3dfcm9vdHMnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2xJZCA9PT0gJ25hdGl2ZV9wb2x5Y3VsdHVyZScpIHtcbiAgICAgIHRpbGUuc3RydWN0dXJlID0gJ25hdGl2ZV9wb2x5Y3VsdHVyZSc7XG4gICAgICB0aWxlLmJsb29tID0gMC43O1xuICAgICAgdGhpcy5lbWl0KCdmeCcsIHsgdHlwZTogJ3Nwcm91dCcsIGNvbCwgcm93IH0gc2F0aXNmaWVzIEZ4RXZlbnQpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ05hdGl2ZSBQb2x5Y3VsdHVyZSBibG9vbWluZyEgV2lsZGZsb3dlcnMgJiBzaHJ1YnMgZW5yaWNoIHRoZSBzb2lsLicgfSk7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3BvbHljdWx0dXJlX3ZzX21vbm8nKTtcbiAgICB9IGVsc2UgaWYgKHRvb2xJZCA9PT0gJ21vbm9jdWx0dXJlX3BpbmUnKSB7XG4gICAgICB0aWxlLnN0cnVjdHVyZSA9ICdtb25vY3VsdHVyZV9waW5lJztcbiAgICAgIHRpbGUuYmxvb20gPSAwLjQ7XG4gICAgICB0aGlzLmVtaXQoJ2Z4JywgeyB0eXBlOiAnYnVpbGQnLCBjb2wsIHJvdyB9IHNhdGlzZmllcyBGeEV2ZW50KTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6ICdUaW1iZXIgTW9ub2N1bHR1cmUgcGxhbnRlZC4gV2F0Y2ggaG93IGl0IGNvbXBhcmVzIHRvIGRpdmVyc2UgbmF0aXZlIHBvbHljdWx0dXJlcyEnLFxuICAgICAgICB3YXJuOiB0cnVlLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3BvbHljdWx0dXJlX3ZzX21vbm8nKTtcbiAgICB9IGVsc2UgaWYgKHRvb2xJZCA9PT0gJ3dpbGRsaWZlX292ZXJwYXNzJykge1xuICAgICAgdGlsZS5zdHJ1Y3R1cmUgPSAnd2lsZGxpZmVfb3ZlcnBhc3MnO1xuICAgICAgdGlsZS5oeWRyYXRpb24gPSAwLjc1O1xuICAgICAgdGlsZS5ibG9vbSA9IDAuODtcbiAgICAgIHRoaXMuZW1pdCgnZngnLCB7IHR5cGU6ICdidWlsZCcsIGNvbCwgcm93IH0gc2F0aXNmaWVzIEZ4RXZlbnQpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ1dpbGRsaWZlIEhpZ2h3YXkgT3ZlcnBhc3MgYnVpbHQhIFdlc3QgJiBFYXN0IHBhcmtzIGFyZSByZWNvbm5lY3RlZCEnIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCd3aWxkbGlmZV9jb3JyaWRvcicpO1xuICAgIH0gZWxzZSBpZiAodG9vbElkID09PSAncmVpbnRyb19iZWF2ZXInKSB7XG4gICAgICB0aGlzLnNwYXduV2lsZGxpZmUoJ2JlYXZlcicsIGNvbCArIDAuNSwgcm93ICsgMC41KTtcbiAgICAgIHRoaXMuZW1pdCgnZngnLCB7IHR5cGU6ICd3aWxkbGlmZScsIGNvbCwgcm93IH0gc2F0aXNmaWVzIEZ4RXZlbnQpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0JlYXZlcnMgcmVpbnRyb2R1Y2VkISBUaGV5IHdpbGwgbWFpbnRhaW4gcG9uZHMgYW5kIGV4cGFuZCB3ZXRsYW5kcy4nIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdoeWRyb2xvZ3lfYmVhdmVyJyk7XG4gICAgfSBlbHNlIGlmICh0b29sSWQgPT09ICdyZWludHJvX2dyYXplcicpIHtcbiAgICAgIHRoaXMuc3Bhd25XaWxkbGlmZSgnZ3JhemVyJywgY29sICsgMC41LCByb3cgKyAwLjUpO1xuICAgICAgdGhpcy5lbWl0KCdmeCcsIHsgdHlwZTogJ3dpbGRsaWZlJywgY29sLCByb3cgfSBzYXRpc2ZpZXMgRnhFdmVudCk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnTmF0aXZlIEdyYXplcnMgcmV0dXJuZWQhIFRoZXkgcm9hbSBhY3Jvc3MgdGhlIGdyZWVuIGNvcnJpZG9yLicgfSk7XG4gICAgfSBlbHNlIGlmICh0b29sSWQgPT09ICdyZWludHJvX3dvbGYnKSB7XG4gICAgICB0aGlzLnNwYXduV2lsZGxpZmUoJ3dvbGYnLCBjb2wgKyAwLjUsIHJvdyArIDAuNSk7XG4gICAgICB0aGlzLmVtaXQoJ2Z4JywgeyB0eXBlOiAnd2lsZGxpZmUnLCBjb2wsIHJvdyB9IHNhdGlzZmllcyBGeEV2ZW50KTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdUaW1iZXIgV29sdmVzIHJlaW50cm9kdWNlZCEgVHJvcGhpYyBDYXNjYWRlIGFjdGl2YXRlZCEnIH0pO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCd0cm9waGljX2Nhc2NhZGUnKTtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrU29uZ2JpcmRBcnJpdmFsKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5hZHZhbmNlVHV0b3JpYWxJZlJlYWR5KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbGFjZW1lbnRIaW50KHRvb2xJZDogVG9vbElkKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKHRvb2xJZCkge1xuICAgICAgY2FzZSAnZXJvc2lvbl9zaWxsJzpcbiAgICAgICAgcmV0dXJuICdQbGFjZSBTdG9uZSBTaWxscyBvbiB0aGUgc3RlZXAgcm9ja3kgR3VsbHkgdGlsZXMgaW4gdGhlIHVwcGVyLWxlZnQuJztcbiAgICAgIGNhc2UgJ2JlYXZlcl9kYW0nOlxuICAgICAgICByZXR1cm4gJ1BsYWNlIEJlYXZlciBEYW1zIGRpcmVjdGx5IG9uIGRyeSBvciBmbG93aW5nIFJpdmVyYmVkIHRpbGVzLic7XG4gICAgICBjYXNlICd3aWxsb3dfc3Rha2VzJzpcbiAgICAgICAgcmV0dXJuICdQbGFudCBEZWVwLVJvb3QgV2lsbG93cyBvbiBzb2lsIHRpbGVzIGRpcmVjdGx5IG5leHQgdG8gYSByaXZlciBvciBndWxseS4nO1xuICAgICAgY2FzZSAnbmF0aXZlX3BvbHljdWx0dXJlJzpcbiAgICAgICAgcmV0dXJuICdOYXRpdmUgUG9seWN1bHR1cmVzIG5lZWQgbW9pc3QgZ3JlZW4gc29pbCAoaHlkcmF0ZSBuZWFyYnkgd2l0aCBhIEJlYXZlciBEYW0gb3IgV2lsbG93cyBmaXJzdCEpLic7XG4gICAgICBjYXNlICdtb25vY3VsdHVyZV9waW5lJzpcbiAgICAgICAgcmV0dXJuICdQbGFudCBvbiBhbnkgZW1wdHkgc29pbCBvciBwYXJrbGFuZCB0aWxlLic7XG4gICAgICBjYXNlICd3aWxkbGlmZV9vdmVycGFzcyc6XG4gICAgICAgIHJldHVybiAnQnVpbGQgV2lsZGxpZmUgT3ZlcnBhc3NlcyBkaXJlY3RseSBhY3Jvc3MgYSBncmF5IEhpZ2h3YXkgdGlsZS4nO1xuICAgICAgY2FzZSAncmVpbnRyb19iZWF2ZXInOlxuICAgICAgICByZXR1cm4gJ1BsYWNlIEJlYXZlcnMgb24gYSBSaXZlcmJlZCBvciBCZWF2ZXIgRGFtIHRpbGUuJztcbiAgICAgIGNhc2UgJ3JlaW50cm9fZ3JhemVyJzpcbiAgICAgICAgcmV0dXJuICdQbGFjZSBOYXRpdmUgR3JhemVycyBvbiBhIGh5ZHJhdGVkIG1lYWRvdyBvciBwYXJrbGFuZCB0aWxlLic7XG4gICAgICBjYXNlICdyZWludHJvX3dvbGYnOlxuICAgICAgICByZXR1cm4gJ1BsYWNlIFdvbHZlcyBvbiBhbnkgbGFuZCB0aWxlIG91dHNpZGUgdGhlIGhpZ2h3YXkuJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SW1tZWRpYXRlSHlkcmF0aW9uQnVyc3QoY3g6IG51bWJlciwgY3k6IG51bWJlciwgcmFkaXVzOiBudW1iZXIsIHN0cmVuZ3RoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRpbGVzW3JdW2NdO1xuICAgICAgICBpZiAodC5iYXNlID09PSAnaGlnaHdheScpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChjIC0gY3gsIHIgLSBjeSk7XG4gICAgICAgIGlmIChkIDw9IHJhZGl1cykge1xuICAgICAgICAgIGNvbnN0IGZhY3RvciA9IDEgLSBkIC8gKHJhZGl1cyArIDAuNCk7XG4gICAgICAgICAgdC5oeWRyYXRpb24gPSBNYXRoLm1pbigxLCB0Lmh5ZHJhdGlvbiArIHN0cmVuZ3RoICogZmFjdG9yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bldpbGRsaWZlKHNwZWNpZXM6IFdpbGRsaWZlU3BlY2llcywgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndpbGRsaWZlLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dEFnZW50SWQrKyxcbiAgICAgIHNwZWNpZXMsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICB0YXJnZXRYOiB4LFxuICAgICAgdGFyZ2V0WTogeSxcbiAgICAgIHRpbWVyOiAwLjQsXG4gICAgICBzZWVkQ29vbGRvd246IHNwZWNpZXMgPT09ICdzb25nYmlyZCcgPyA1LjUgOiA5OTksXG4gICAgICBhbmdsZTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tTb25nYmlyZEFycml2YWwoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRDb3VudHMoKTtcbiAgICBjb25zdCBkZXNpcmVkQmlyZHMgPSBjb3VudHMucG9seWN1bHR1cmVzID49IDIgPyBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcihjb3VudHMucG9seWN1bHR1cmVzIC8gMikpIDogMDtcbiAgICBpZiAoY291bnRzLnNvbmdiaXJkcyA8IGRlc2lyZWRCaXJkcykge1xuICAgICAgY29uc3QgcG9seVRpbGVzID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuc3RydWN0dXJlID09PSAnbmF0aXZlX3BvbHljdWx0dXJlJyk7XG4gICAgICBjb25zdCBhbmNob3IgPSBwb2x5VGlsZXNbMF0gfHwgeyBjb2w6IDQsIHJvdzogNCB9O1xuICAgICAgd2hpbGUgKHRoaXMud2lsZGxpZmUuZmlsdGVyKChhKSA9PiBhLnNwZWNpZXMgPT09ICdzb25nYmlyZCcpLmxlbmd0aCA8IGRlc2lyZWRCaXJkcykge1xuICAgICAgICB0aGlzLnNwYXduV2lsZGxpZmUoJ3NvbmdiaXJkJywgYW5jaG9yLmNvbCArIDAuNSwgYW5jaG9yLnJvdyArIDAuNSk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnTWlncmF0b3J5IFNvbmdiaXJkIEZsb2NrcyBhcnJpdmVkISBUaGV5IHdpbGwgc3ByZWFkIG5hdGl2ZSBzZWVkcyBhdXRvbWF0aWNhbGx5LicgfSk7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3NvbmdiaXJkX2Rpc3BlcnNhbCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZENvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkQ29uY2VwdHMuYWRkKGlkKTtcbiAgICBpZiAodGhpcy5hdXRvUG9wdXBzICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZW1pdCgnY29uY2VwdCcsIENPTkNFUFRTW2lkXSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjI1KTtcbiAgICB0aGlzLnNpbUNsb2NrICs9IGNsYW1wZWREdDtcblxuICAgIC8vIDEuIEh5ZHJvbG9neSAmIHNvaWwgaHlkcmF0aW9uIGRpZmZ1c2lvblxuICAgIHRoaXMudXBkYXRlSHlkcm9sb2d5KGNsYW1wZWREdCk7XG5cbiAgICAvLyAyLiBXaWxkbGlmZSBhdXRvbm9tb3VzIHN0ZWVyaW5nICYgZWNvbG9naWNhbCBlZmZlY3RzXG4gICAgdGhpcy51cGRhdGVXaWxkbGlmZShjbGFtcGVkRHQpO1xuXG4gICAgLy8gMy4gTW9ub2N1bHR1cmUgcGVzdC9kcm91Z2h0IHZ1bG5lcmFiaWxpdHkgZWR1Y2F0aW9uYWwgZXZlbnRcbiAgICB0aGlzLnVwZGF0ZU1vbm9jdWx0dXJlU3RyZXNzKGNsYW1wZWREdCk7XG5cbiAgICAvLyA0LiBFY28tUG9pbnQgZ2VudGxlIHJlZ2VuZXJhdGlvbiBiYXNlZCBvbiBlY29zeXN0ZW0gaGVhbHRoXG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRDb3VudHMoKTtcbiAgICBjb25zdCByZWdlblBlclNlYyA9XG4gICAgICAzLjUgK1xuICAgICAgY291bnRzLnNpbGxzICogMC42ICtcbiAgICAgIGNvdW50cy5kYW1zICogMS4xICtcbiAgICAgIGNvdW50cy5wb2x5Y3VsdHVyZXMgKiAwLjggK1xuICAgICAgY291bnRzLmJlYXZlcnMgKiAwLjkgK1xuICAgICAgY291bnRzLndvbHZlcyAqIDEuMjtcbiAgICB0aGlzLmVjb1JlZ2VuQWNjdW0gKz0gcmVnZW5QZXJTZWMgKiBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuZWNvUmVnZW5BY2N1bSA+PSAxKSB7XG4gICAgICBjb25zdCB3aG9sZSA9IE1hdGguZmxvb3IodGhpcy5lY29SZWdlbkFjY3VtKTtcbiAgICAgIHRoaXMuZWNvUG9pbnRzID0gTWF0aC5taW4oMzAwLCB0aGlzLmVjb1BvaW50cyArIHdob2xlKTtcbiAgICAgIHRoaXMuZWNvUmVnZW5BY2N1bSAtPSB3aG9sZTtcbiAgICB9XG5cbiAgICAvLyA1LiBSZWNvbXB1dGUgbWV0cmljcyAmIGNoZWNrIG1pbGVzdG9uZXNcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbElmUmVhZHkoKTtcblxuICAgIGlmICghdGhpcy5jYXJib25Db25jZXB0VHJpZ2dlcmVkICYmIHRoaXMuY2FyYm9uID49IDM4ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY2FyYm9uQ29uY2VwdFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ2NhcmJvbl9zdG9yYWdlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIeWRyb2xvZ3koZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50cyA9IHRoaXMuZ2V0Q291bnRzKCk7XG4gICAgY29uc3Qgc2lsbEJvbnVzID0gY291bnRzLnNpbGxzID4gMCA/IDAuMjIgOiAwO1xuICAgIGNvbnN0IGJlYXZlckJvbnVzID0gY291bnRzLmJlYXZlcnMgKiAwLjA4O1xuXG4gICAgLy8gQ29tcHV0ZSB0YXJnZXQgaHlkcmF0aW9uIGZyb20gd2F0ZXIgc291cmNlcywgZGFtcywgd2lsbG93cywgYW5kIHBhcmtzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy50aWxlc1tyXVtjXTtcbiAgICAgICAgaWYgKHQuYmFzZSA9PT0gJ2hpZ2h3YXknKSB7XG4gICAgICAgICAgaWYgKHQuc3RydWN0dXJlID09PSAnd2lsZGxpZmVfb3ZlcnBhc3MnKSB7XG4gICAgICAgICAgICB0Lmh5ZHJhdGlvbiA9IE1hdGgubWluKDAuODUsIHQuaHlkcmF0aW9uICsgZHQgKiAwLjA4KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodC5ncmF6ZWRUaW1lciA+IDApIHtcbiAgICAgICAgICB0LmdyYXplZFRpbWVyID0gTWF0aC5tYXgoMCwgdC5ncmF6ZWRUaW1lciAtIGR0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGxldCB0YXJnZXQgPSB0LmJhc2UgPT09ICdwYXJrX3dlc3QnIHx8IHQuYmFzZSA9PT0gJ3BhcmtfZWFzdCcgPyAwLjU4IDogMC4wODtcbiAgICAgICAgaWYgKHQuYmFzZSA9PT0gJ2d1bGx5JykgdGFyZ2V0ID0gY291bnRzLnNpbGxzID4gMCA/IDAuNzggOiAwLjM7XG4gICAgICAgIGlmICh0LmJhc2UgPT09ICdyaXZlcicpIHtcbiAgICAgICAgICBjb25zdCBpc1dlc3QgPSBjIDwgMTA7XG4gICAgICAgICAgdGFyZ2V0ID0gaXNXZXN0ID8gMC4yOCArIHNpbGxCb251cyA6IDAuMjQgKyAoY291bnRzLm92ZXJwYXNzZXMgPiAwID8gMC4xNCA6IDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUHVsbCBtb2lzdHVyZSBmcm9tIG5lYXJieSBkYW1zLCBzaWxscywgYW5kIHdpbGxvd3NcbiAgICAgICAgZm9yIChsZXQgcnIgPSBNYXRoLm1heCgwLCByIC0gMyk7IHJyIDw9IE1hdGgubWluKEdSSURfUk9XUyAtIDEsIHIgKyAzKTsgcnIrKykge1xuICAgICAgICAgIGZvciAobGV0IGNjID0gTWF0aC5tYXgoMCwgYyAtIDMpOyBjYyA8PSBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBjICsgMyk7IGNjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHNyYyA9IHRoaXMudGlsZXNbcnJdW2NjXTtcbiAgICAgICAgICAgIGlmIChzcmMuc3RydWN0dXJlID09PSAnbm9uZScpIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoYyAtIGNjLCByIC0gcnIpO1xuICAgICAgICAgICAgaWYgKHNyYy5zdHJ1Y3R1cmUgPT09ICdiZWF2ZXJfZGFtJyAmJiBkaXN0IDw9IDMuMSkge1xuICAgICAgICAgICAgICB0YXJnZXQgPSBNYXRoLm1heCh0YXJnZXQsICgwLjk4ICsgYmVhdmVyQm9udXMpICogKDEgLSBkaXN0IC8gMy42KSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNyYy5zdHJ1Y3R1cmUgPT09ICdlcm9zaW9uX3NpbGwnICYmIGRpc3QgPD0gMi40KSB7XG4gICAgICAgICAgICAgIHRhcmdldCA9IE1hdGgubWF4KHRhcmdldCwgMC43MiAqICgxIC0gZGlzdCAvIDIuOCkpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzcmMuc3RydWN0dXJlID09PSAnd2lsbG93X3N0YWtlcycgJiYgZGlzdCA8PSAyLjApIHtcbiAgICAgICAgICAgICAgdGFyZ2V0ID0gTWF0aC5tYXgodGFyZ2V0LCAwLjY1ICogKDEgLSBkaXN0IC8gMi41KSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNyYy5zdHJ1Y3R1cmUgPT09ICduYXRpdmVfcG9seWN1bHR1cmUnICYmIGRpc3QgPD0gMS41KSB7XG4gICAgICAgICAgICAgIHRhcmdldCA9IE1hdGgubWF4KHRhcmdldCwgMC40NSAqICgxIC0gZGlzdCAvIDIuMCkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRhcmdldCA9IE1hdGgubWluKDEsIHRhcmdldCk7XG4gICAgICAgIGNvbnN0IHJhdGUgPSB0YXJnZXQgPiB0Lmh5ZHJhdGlvbiA/IDAuMTYgOiAwLjAzO1xuICAgICAgICB0Lmh5ZHJhdGlvbiArPSAodGFyZ2V0IC0gdC5oeWRyYXRpb24pICogTWF0aC5taW4oMSwgZHQgKiByYXRlICogMi4yKTtcblxuICAgICAgICBpZiAodC5zdHJ1Y3R1cmUgPT09ICduYXRpdmVfcG9seWN1bHR1cmUnIHx8IHQuc3RydWN0dXJlID09PSAnd2lsbG93X3N0YWtlcycpIHtcbiAgICAgICAgICBjb25zdCBwZW5hbHR5ID0gdC5ncmF6ZWRUaW1lciA+IDAgJiYgY291bnRzLndvbHZlcyA9PT0gMCA/IC0wLjA1IDogMC4xMjtcbiAgICAgICAgICB0LmJsb29tID0gTWF0aC5tYXgoMC4yNSwgTWF0aC5taW4oMSwgdC5ibG9vbSArIHBlbmFsdHkgKiBkdCkpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHQuYmFzZSA9PT0gJ3JpdmVyJyB8fCB0LmJhc2UgPT09ICdndWxseScpIHtcbiAgICAgICAgICB0LndhdGVyRmxvdyA9IE1hdGgubWluKDEsIDAuMjUgKyB0Lmh5ZHJhdGlvbiAqIDAuNzUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaWxkbGlmZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRDb3VudHMoKTtcbiAgICBjb25zdCBvdmVycGFzc2VzID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuc3RydWN0dXJlID09PSAnd2lsZGxpZmVfb3ZlcnBhc3MnKTtcbiAgICBjb25zdCBkYW1zID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuc3RydWN0dXJlID09PSAnYmVhdmVyX2RhbScpO1xuICAgIGNvbnN0IHBvbHlzID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuc3RydWN0dXJlID09PSAnbmF0aXZlX3BvbHljdWx0dXJlJyk7XG5cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy53aWxkbGlmZSkge1xuICAgICAgYS50aW1lciAtPSBkdDtcblxuICAgICAgaWYgKGEuc3BlY2llcyA9PT0gJ3NvbmdiaXJkJykge1xuICAgICAgICBhLnNlZWRDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKGEudGltZXIgPD0gMCkge1xuICAgICAgICAgIGNvbnN0IGRlc3RQb29sID0gcG9seXMubGVuZ3RoID4gMCA/IHBvbHlzIDogdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuaHlkcmF0aW9uID4gMC4zNSk7XG4gICAgICAgICAgY29uc3QgcGljayA9IGRlc3RQb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGRlc3RQb29sLmxlbmd0aCldO1xuICAgICAgICAgIGlmIChwaWNrKSB7XG4gICAgICAgICAgICBhLnRhcmdldFggPSBwaWNrLmNvbCArIDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuNDtcbiAgICAgICAgICAgIGEudGFyZ2V0WSA9IHBpY2sucm93ICsgMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS40O1xuICAgICAgICAgIH1cbiAgICAgICAgICBhLnRpbWVyID0gMi44ICsgTWF0aC5yYW5kb20oKSAqIDIuNTtcbiAgICAgICAgfVxuICAgICAgICAvLyBTb25nYmlyZHMgYXV0b21hdGljYWxseSBkaXNwZXJzZSBuYXRpdmUgc2VlZHMgdG8gbmVhcmJ5IGh5ZHJhdGVkIGVtcHR5IHNvaWwhXG4gICAgICAgIGlmIChhLnNlZWRDb29sZG93biA8PSAwICYmIGNvdW50cy5wb2x5Y3VsdHVyZXMgPCAxOCkge1xuICAgICAgICAgIGEuc2VlZENvb2xkb3duID0gOC41ICsgTWF0aC5yYW5kb20oKSAqIDU7XG4gICAgICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuZmluZFRpbGVzKFxuICAgICAgICAgICAgKHQpID0+XG4gICAgICAgICAgICAgICh0LmJhc2UgPT09ICdzb2lsJyB8fCB0LmJhc2UgPT09ICdwYXJrX3dlc3QnIHx8IHQuYmFzZSA9PT0gJ3BhcmtfZWFzdCcpICYmXG4gICAgICAgICAgICAgIHQuc3RydWN0dXJlID09PSAnbm9uZScgJiZcbiAgICAgICAgICAgICAgdC5oeWRyYXRpb24gPj0gMC4zNiAmJlxuICAgICAgICAgICAgICBNYXRoLmh5cG90KHQuY29sICsgMC41IC0gYS54LCB0LnJvdyArIDAuNSAtIGEueSkgPD0gMy41LFxuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgY29uc3QgY2hvc2VuID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgICAgICAgY2hvc2VuLnN0cnVjdHVyZSA9ICduYXRpdmVfcG9seWN1bHR1cmUnO1xuICAgICAgICAgICAgY2hvc2VuLmJsb29tID0gMC41O1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdmeCcsIHtcbiAgICAgICAgICAgICAgdHlwZTogJ3NlZWQnLFxuICAgICAgICAgICAgICBjb2w6IGNob3Nlbi5jb2wsXG4gICAgICAgICAgICAgIHJvdzogY2hvc2VuLnJvdyxcbiAgICAgICAgICAgICAgZnJvbUNvbDogTWF0aC5mbG9vcihhLngpLFxuICAgICAgICAgICAgICBmcm9tUm93OiBNYXRoLmZsb29yKGEueSksXG4gICAgICAgICAgICB9IHNhdGlzZmllcyBGeEV2ZW50KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdTb25nYmlyZHMgZHJvcHBlZCBuYXRpdmUgc2VlZHNcdTIwMTRhIG5ldyBwb2x5Y3VsdHVyZSBzcHJvdXRlZCEnIH0pO1xuICAgICAgICAgICAgdGhpcy5jaGVja1NvbmdiaXJkQXJyaXZhbCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhLnNwZWNpZXMgPT09ICdiZWF2ZXInKSB7XG4gICAgICAgIGlmIChhLnRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjb25zdCByaXZlclRpbGVzID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuYmFzZSA9PT0gJ3JpdmVyJyB8fCB0LnN0cnVjdHVyZSA9PT0gJ2JlYXZlcl9kYW0nKTtcbiAgICAgICAgICBjb25zdCBwaWNrID1cbiAgICAgICAgICAgIGRhbXMubGVuZ3RoID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC42NVxuICAgICAgICAgICAgICA/IGRhbXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZGFtcy5sZW5ndGgpXVxuICAgICAgICAgICAgICA6IHJpdmVyVGlsZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcml2ZXJUaWxlcy5sZW5ndGgpXTtcbiAgICAgICAgICBpZiAocGljaykge1xuICAgICAgICAgICAgYS50YXJnZXRYID0gcGljay5jb2wgKyAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjg7XG4gICAgICAgICAgICBhLnRhcmdldFkgPSBwaWNrLnJvdyArIDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuODtcbiAgICAgICAgICB9XG4gICAgICAgICAgYS50aW1lciA9IDMuMCArIE1hdGgucmFuZG9tKCkgKiAyLjU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYS5zcGVjaWVzID09PSAnZ3JhemVyJykge1xuICAgICAgICBpZiAoYS50aW1lciA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgY3Jvc3NpbmdTaWRlID0gYS54IDwgMTAgPyBvdmVycGFzc2VzLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuNDUgOiBNYXRoLnJhbmRvbSgpIDwgMC40NTtcbiAgICAgICAgICBpZiAoY3Jvc3NpbmdTaWRlICYmIG92ZXJwYXNzZXMubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgY29uc3QgYnJpZGdlID0gb3ZlcnBhc3Nlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBvdmVycGFzc2VzLmxlbmd0aCldO1xuICAgICAgICAgICAgLy8gQWltIGZvciB0aGUgb3Bwb3NpdGUgc2lkZSB2aWEgdGhlIG92ZXJwYXNzIHJvd1xuICAgICAgICAgICAgYS50YXJnZXRYID0gYS54IDwgMTAgPyAxMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuMiA6IDMuNSArIE1hdGgucmFuZG9tKCkgKiA0LjU7XG4gICAgICAgICAgICBhLnRhcmdldFkgPSBicmlkZ2Uucm93ICsgMC41O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBncmVlblRpbGVzID0gdGhpcy5maW5kVGlsZXMoXG4gICAgICAgICAgICAgICh0KSA9PlxuICAgICAgICAgICAgICAgIHQuYmFzZSAhPT0gJ2hpZ2h3YXknICYmXG4gICAgICAgICAgICAgICAgdC5oeWRyYXRpb24gPj0gMC4zICYmXG4gICAgICAgICAgICAgICAgKG92ZXJwYXNzZXMubGVuZ3RoID4gMCB8fCAoYS54IDwgMTAgPyB0LmNvbCA8IDEwIDogdC5jb2wgPiAxMCkpLFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGNvbnN0IHBpY2sgPSBncmVlblRpbGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGdyZWVuVGlsZXMubGVuZ3RoKV07XG4gICAgICAgICAgICBpZiAocGljaykge1xuICAgICAgICAgICAgICBhLnRhcmdldFggPSBwaWNrLmNvbCArIDAuNTtcbiAgICAgICAgICAgICAgYS50YXJnZXRZID0gcGljay5yb3cgKyAwLjU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGEudGltZXIgPSBjb3VudHMud29sdmVzID4gMCA/IDIuNCArIE1hdGgucmFuZG9tKCkgKiAxLjUgOiA0LjIgKyBNYXRoLnJhbmRvbSgpICogMi4yO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2l0aG91dCB3b2x2ZXMsIGdyYXplcnMgbGluZ2VyIG9uIHJpdmVyYmFua3MgYW5kIGxpZ2h0bHkgbmliYmxlIHdpbGxvd3NcbiAgICAgICAgaWYgKGNvdW50cy53b2x2ZXMgPT09IDApIHtcbiAgICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKE1hdGguZmxvb3IoYS54KSwgTWF0aC5mbG9vcihhLnkpKTtcbiAgICAgICAgICBpZiAodGlsZSAmJiB0aWxlLnN0cnVjdHVyZSA9PT0gJ3dpbGxvd19zdGFrZXMnKSB7XG4gICAgICAgICAgICB0aWxlLmdyYXplZFRpbWVyID0gMztcbiAgICAgICAgICAgIGlmICghdGhpcy5ncmF6ZXJIaW50U2hvd24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgICAgICB0aGlzLmdyYXplckhpbnRTaG93biA9IHRydWU7XG4gICAgICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgICAgICAgdGV4dDogJ1RpcDogR3JhemVycyBhcmUgbGluZ2VyaW5nIG9uIHJpdmVyIHdpbGxvd3MhIFJlaW50cm9kdWNlIFdvbHZlcyB0byBzcGFyayBhIFRyb3BoaWMgQ2FzY2FkZS4nLFxuICAgICAgICAgICAgICAgIHdhcm46IHRydWUsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhLnNwZWNpZXMgPT09ICd3b2xmJykge1xuICAgICAgICBpZiAoYS50aW1lciA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgZ3JhemVycyA9IHRoaXMud2lsZGxpZmUuZmlsdGVyKCh3KSA9PiB3LnNwZWNpZXMgPT09ICdncmF6ZXInKTtcbiAgICAgICAgICBpZiAoZ3JhemVycy5sZW5ndGggPiAwICYmIE1hdGgucmFuZG9tKCkgPCAwLjY1KSB7XG4gICAgICAgICAgICBjb25zdCBnID0gZ3JhemVyc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBncmF6ZXJzLmxlbmd0aCldO1xuICAgICAgICAgICAgYS50YXJnZXRYID0gZy54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS44O1xuICAgICAgICAgICAgYS50YXJnZXRZID0gZy55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS44O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBhLnRhcmdldFggPSBvdmVycGFzc2VzLmxlbmd0aCA+IDAgPyAxLjUgKyBNYXRoLnJhbmRvbSgpICogMTMgOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogNy41O1xuICAgICAgICAgICAgYS50YXJnZXRZID0gMS41ICsgTWF0aC5yYW5kb20oKSAqIDc7XG4gICAgICAgICAgfVxuICAgICAgICAgIGEudGltZXIgPSAyLjYgKyBNYXRoLnJhbmRvbSgpICogMi4wO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE1vdmUgc21vb3RobHkgdG93YXJkIHRhcmdldDsgcmVzcGVjdCBoaWdod2F5IGJhcnJpZXIgdW5sZXNzIG9uIG92ZXJwYXNzIChzb25nYmlyZHMgZmx5IG92ZXIhKVxuICAgICAgY29uc3Qgc3BlZWQgPVxuICAgICAgICBhLnNwZWNpZXMgPT09ICdzb25nYmlyZCdcbiAgICAgICAgICA/IDIuNFxuICAgICAgICAgIDogYS5zcGVjaWVzID09PSAnd29sZidcbiAgICAgICAgICAgID8gMS41NVxuICAgICAgICAgICAgOiBhLnNwZWNpZXMgPT09ICdncmF6ZXInXG4gICAgICAgICAgICAgID8gMS4xNVxuICAgICAgICAgICAgICA6IDAuODU7XG5cbiAgICAgIGxldCB0eCA9IGEudGFyZ2V0WDtcbiAgICAgIGxldCB0eSA9IGEudGFyZ2V0WTtcbiAgICAgIGlmIChhLnNwZWNpZXMgIT09ICdzb25nYmlyZCcgJiYgTWF0aC5zaWduKHR4IC0gMTAuNSkgIT09IE1hdGguc2lnbihhLnggLSAxMC41KSkge1xuICAgICAgICBpZiAob3ZlcnBhc3Nlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgYnJpZGdlID0gb3ZlcnBhc3Nlc1swXTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMoYS54IC0gMTAuNSkgPiAwLjYgJiYgTWF0aC5hYnMoYS55IC0gKGJyaWRnZS5yb3cgKyAwLjUpKSA+IDAuNTUpIHtcbiAgICAgICAgICAgIHR4ID0gYS54IDwgMTAuNSA/IDkuNCA6IDExLjY7XG4gICAgICAgICAgICB0eSA9IGJyaWRnZS5yb3cgKyAwLjU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHR4ID0gYS54IDwgMTAgPyBNYXRoLm1pbih0eCwgOS40KSA6IE1hdGgubWF4KHR4LCAxMS40KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBkeCA9IHR4IC0gYS54O1xuICAgICAgY29uc3QgZHkgPSB0eSAtIGEueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDAuMDgpIHtcbiAgICAgICAgY29uc3Qgc3RlcERpc3QgPSBNYXRoLm1pbihkaXN0LCBzcGVlZCAqIGR0KTtcbiAgICAgICAgYS52eCA9IChkeCAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgIGEudnkgPSAoZHkgLyBkaXN0KSAqIHNwZWVkO1xuICAgICAgICBhLnggPSBNYXRoLm1heCgwLjQsIE1hdGgubWluKEdSSURfQ09MUyAtIDAuNCwgYS54ICsgKGR4IC8gZGlzdCkgKiBzdGVwRGlzdCkpO1xuICAgICAgICBhLnkgPSBNYXRoLm1heCgwLjQsIE1hdGgubWluKEdSSURfUk9XUyAtIDAuNCwgYS55ICsgKGR5IC8gZGlzdCkgKiBzdGVwRGlzdCkpO1xuICAgICAgICBhLmFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTW9ub2N1bHR1cmVTdHJlc3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1vbm9zID0gdGhpcy5maW5kVGlsZXMoKHQpID0+IHQuc3RydWN0dXJlID09PSAnbW9ub2N1bHR1cmVfcGluZScpO1xuICAgIGlmIChtb25vcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLnBlc3RUaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5wZXN0VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5wZXN0VGltZXIgPSAxNjtcbiAgICAgIGNvbnN0IHVuc3RyZXNzZWQgPSBtb25vcy5maWx0ZXIoKG0pID0+ICFtLnN0cmVzc2VkKTtcbiAgICAgIGlmICh1bnN0cmVzc2VkLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgdmljdGltID0gdW5zdHJlc3NlZFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB1bnN0cmVzc2VkLmxlbmd0aCldO1xuICAgICAgICB2aWN0aW0uc3RyZXNzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmVtaXQoJ2Z4JywgeyB0eXBlOiAncGVzdCcsIGNvbDogdmljdGltLmNvbCwgcm93OiB2aWN0aW0ucm93IH0gc2F0aXNmaWVzIEZ4RXZlbnQpO1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICAgIHRleHQ6ICdCYXJrIGJlZXRsZXMgc3RyZXNzZWQgYSBzaW5nbGUtc3BlY2llcyBNb25vY3VsdHVyZSEgRGl2ZXJzZSBOYXRpdmUgUG9seWN1bHR1cmVzIHJlc2lzdCBwZXN0cy4nLFxuICAgICAgICAgIHdhcm46IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVNZXRyaWNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50cyA9IHRoaXMuZ2V0Q291bnRzKCk7XG4gICAgbGV0IGh5ZHJhdGVkVGlsZXMgPSAwO1xuICAgIGxldCB0b3RhbExhbmQgPSAwO1xuICAgIGxldCBoZWFsdGh5TW9ub3MgPSAwO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMudGlsZXNbcl1bY107XG4gICAgICAgIGlmICh0LmJhc2UgIT09ICdoaWdod2F5Jykge1xuICAgICAgICAgIHRvdGFsTGFuZCsrO1xuICAgICAgICAgIGlmICh0Lmh5ZHJhdGlvbiA+PSAwLjM1KSBoeWRyYXRlZFRpbGVzKys7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHQuc3RydWN0dXJlID09PSAnbW9ub2N1bHR1cmVfcGluZScgJiYgIXQuc3RyZXNzZWQpIGhlYWx0aHlNb25vcysrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGh5ZHJhdGlvblJhdGlvID0gdG90YWxMYW5kID4gMCA/IGh5ZHJhdGVkVGlsZXMgLyB0b3RhbExhbmQgOiAwO1xuXG4gICAgLy8gQmlvZGl2ZXJzaXR5ICgwLi4xMDApXG4gICAgY29uc3QgYmlvUmF3ID1cbiAgICAgIDggK1xuICAgICAgY291bnRzLndpbGxvd3MgKiA1ICtcbiAgICAgIGNvdW50cy5wb2x5Y3VsdHVyZXMgKiA4LjUgK1xuICAgICAgY291bnRzLnNvbmdiaXJkcyAqIDQuNSArXG4gICAgICBjb3VudHMuYmVhdmVycyAqIDUgK1xuICAgICAgY291bnRzLmdyYXplcnMgKiA1ICtcbiAgICAgIGNvdW50cy53b2x2ZXMgKiA5ICtcbiAgICAgIGNvdW50cy5vdmVycGFzc2VzICogNyArXG4gICAgICBoZWFsdGh5TW9ub3MgKiAxLjU7XG4gICAgdGhpcy5iaW9kaXZlcnNpdHkgPSBNYXRoLnJvdW5kKE1hdGgubWluKDEwMCwgYmlvUmF3KSk7XG5cbiAgICAvLyBXZXRsYW5kIENhcmJvbiBTdG9yYWdlICgwLi4xMDApXG4gICAgY29uc3QgY2FyYm9uUmF3ID1cbiAgICAgIDUgK1xuICAgICAgaHlkcmF0aW9uUmF0aW8gKiAzNCArXG4gICAgICBjb3VudHMuc2lsbHMgKiA3ICtcbiAgICAgIGNvdW50cy5kYW1zICogMTMgK1xuICAgICAgY291bnRzLndpbGxvd3MgKiA0ICtcbiAgICAgIGNvdW50cy5wb2x5Y3VsdHVyZXMgKiA1LjUgK1xuICAgICAgY291bnRzLmJlYXZlcnMgKiA2ICtcbiAgICAgIGhlYWx0aHlNb25vcyAqIDI7XG4gICAgdGhpcy5jYXJib24gPSBNYXRoLnJvdW5kKE1hdGgubWluKDEwMCwgY2FyYm9uUmF3KSk7XG5cbiAgICAvLyBCaW9tZSBSZXNpbGllbmNlICgwLi4xMDApOiByZXdhcmRzIGJhbGFuY2VkIGh5ZHJvbG9neSArIGNvcnJpZG9yICsgdHJvcGhpYyBjYXNjYWRlIVxuICAgIGNvbnN0IGNvcnJpZG9yQm9udXMgPSBjb3VudHMub3ZlcnBhc3NlcyA+PSAxID8gMTQgOiAwO1xuICAgIGNvbnN0IHRyb3BoaWNCb251cyA9IGNvdW50cy5ncmF6ZXJzID49IDEgJiYgY291bnRzLndvbHZlcyA+PSAxID8gMTggOiBjb3VudHMuZ3JhemVycyA+PSAxID8gNSA6IDA7XG4gICAgY29uc3QgbW9ub1BlbmFsdHkgPSAoY291bnRzLm1vbm9jdWx0dXJlcyAtIGhlYWx0aHlNb25vcykgKiAzO1xuICAgIGNvbnN0IHJlc1JhdyA9XG4gICAgICB0aGlzLmJpb2RpdmVyc2l0eSAqIDAuNDIgK1xuICAgICAgdGhpcy5jYXJib24gKiAwLjM4ICtcbiAgICAgIGNvcnJpZG9yQm9udXMgK1xuICAgICAgdHJvcGhpY0JvbnVzIC1cbiAgICAgIG1vbm9QZW5hbHR5O1xuICAgIHRoaXMucmVzaWxpZW5jZSA9IE1hdGgucm91bmQoTWF0aC5tYXgoNSwgTWF0aC5taW4oMTAwLCByZXNSYXcpKSk7XG5cbiAgICB0aGlzLnNjb3JlID0gdGhpcy5iaW9kaXZlcnNpdHkgKiAxMCArIHRoaXMuY2FyYm9uICogMTAgKyB0aGlzLnJlc2lsaWVuY2UgKiAxNTtcblxuICAgIGlmICghdGhpcy52aWN0b3J5UmVhY2hlZCAmJiB0aGlzLnJlc2lsaWVuY2UgPj0gODUgJiYgY291bnRzLm92ZXJwYXNzZXMgPj0gMSAmJiBjb3VudHMud29sdmVzID49IDEpIHtcbiAgICAgIHRoaXMudmljdG9yeVJlYWNoZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5JywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbElmUmVhZHkoKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgY29uc3QgY3VycmVudCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICAgIGlmIChjdXJyZW50LmNoZWNrQ29tcGxldGUodGhpcy5nZXRTbmFwc2hvdCgpKSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgICBjb25zdCBuZXh0ID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgICAgICBpZiAobmV4dC5mb2N1c1Rvb2wpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkVG9vbCA9IG5leHQuZm9jdXNUb29sO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZmluZFRpbGVzKHByZWRpY2F0ZTogKHQ6IFRpbGVEYXRhKSA9PiBib29sZWFuKTogVGlsZURhdGFbXSB7XG4gICAgY29uc3Qgb3V0OiBUaWxlRGF0YVtdID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBpZiAocHJlZGljYXRlKHRoaXMudGlsZXNbcl1bY10pKSBvdXQucHVzaCh0aGlzLnRpbGVzW3JdW2NdKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRDb3VudHMoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBlY29Qb2ludHM6IE1hdGguZmxvb3IodGhpcy5lY29Qb2ludHMpLFxuICAgICAgYmlvZGl2ZXJzaXR5OiB0aGlzLmJpb2RpdmVyc2l0eSxcbiAgICAgIGNhcmJvbjogdGhpcy5jYXJib24sXG4gICAgICByZXNpbGllbmNlOiB0aGlzLnJlc2lsaWVuY2UsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgc2VsZWN0ZWRUb29sOiB0aGlzLnNlbGVjdGVkVG9vbCxcbiAgICAgIGNvcnJpZG9yTGlua2VkOiBjb3VudHMub3ZlcnBhc3NlcyA+PSAxLFxuICAgICAgdmljdG9yeVJlYWNoZWQ6IHRoaXMudmljdG9yeVJlYWNoZWQsXG4gICAgICBjb3VudHMsXG4gICAgICB1bmxvY2tlZENvbmNlcHRzOiBBcnJheS5mcm9tKHRoaXMudW5sb2NrZWRDb25jZXB0cyksXG4gICAgICBwbGF5ZXI6IHsgeDogOCwgeTogNSB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHUklEX0NPTFMsIEdSSURfUk9XUywgdHlwZSBFY29zeXN0ZW1TaW0sIHR5cGUgRnhFdmVudCB9IGZyb20gJy4uL3NpbSc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgVGlsZURhdGEsIFdpbGRsaWZlQWdlbnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDYXJWaXN1YWwge1xuICB5OiBudW1iZXI7XG4gIGxhbmU6IG51bWJlcjsgLy8gLTEgKG5vcnRoYm91bmQpIG9yICsxIChzb3V0aGJvdW5kKVxuICBzcGVlZDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGxlcnBDb2xvcihjMTogbnVtYmVyLCBjMjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBrID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICBjb25zdCByMSA9IChjMSA+PiAxNikgJiAweGZmO1xuICBjb25zdCBnMSA9IChjMSA+PiA4KSAmIDB4ZmY7XG4gIGNvbnN0IGIxID0gYzEgJiAweGZmO1xuICBjb25zdCByMiA9IChjMiA+PiAxNikgJiAweGZmO1xuICBjb25zdCBnMiA9IChjMiA+PiA4KSAmIDB4ZmY7XG4gIGNvbnN0IGIyID0gYzIgJiAweGZmO1xuICBjb25zdCByID0gTWF0aC5yb3VuZChyMSArIChyMiAtIHIxKSAqIGspO1xuICBjb25zdCBnID0gTWF0aC5yb3VuZChnMSArIChnMiAtIGcxKSAqIGspO1xuICBjb25zdCBiID0gTWF0aC5yb3VuZChiMSArIChiMiAtIGIxKSAqIGspO1xuICByZXR1cm4gKHIgPDwgMTYpIHwgKGcgPDwgOCkgfCBiO1xufVxuXG5leHBvcnQgY2xhc3MgV29ybGRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogRWNvc3lzdGVtU2ltO1xuICBwcml2YXRlIHRpbGVTaXplID0gNTY7XG4gIHByaXZhdGUgYm9hcmRYID0gMDtcbiAgcHJpdmF0ZSBib2FyZFkgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgdGVycmFpbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaWdod2F5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpZ2hsaWdodEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsYWJlbFRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBzdHJ1Y3R1cmVTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSB3aWxkbGlmZVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNhcnM6IENhclZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBob3ZlclRpbGU6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kITogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkZ4Qm91bmQhOiAoZXY6IEZ4RXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdXb3JsZFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTaW0oc2ltOiBFY29zeXN0ZW1TaW0pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVhdmVyX2RhbScsICdhc3NldHMvc3ByaXRlcy9iZWF2ZXJfZGFtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZXJvc2lvbl9zaWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2Vyb3Npb25fc2lsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dpbGxvd19zdGFrZXMnLCAnYXNzZXRzL3Nwcml0ZXMvd2lsbG93X3N0YWtlcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25hdGl2ZV9wb2x5Y3VsdHVyZScsICdhc3NldHMvc3ByaXRlcy9uYXRpdmVfcG9seWN1bHR1cmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb25vY3VsdHVyZV9waW5lJywgJ2Fzc2V0cy9zcHJpdGVzL21vbm9jdWx0dXJlX3BpbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aWxkbGlmZV9vdmVycGFzcycsICdhc3NldHMvc3ByaXRlcy93aWxkbGlmZV9vdmVycGFzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlYXZlcicsICdhc3NldHMvc3ByaXRlcy9iZWF2ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb25nYmlyZCcsICdhc3NldHMvc3ByaXRlcy9zb25nYmlyZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyYXplcicsICdhc3NldHMvc3ByaXRlcy9ncmF6ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b2xmJywgJ2Fzc2V0cy9zcHJpdGVzL3dvbGYucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RydWN0dXJlU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMud2lsZGxpZmVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5sYWJlbFRleHRzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNhcnMgPSBbXG4gICAgICB7IHk6IDEuMiwgbGFuZTogMSwgc3BlZWQ6IDEuOSwgY29sb3I6IDB4ZDk2YjUyIH0sXG4gICAgICB7IHk6IDYuNCwgbGFuZTogMSwgc3BlZWQ6IDIuMSwgY29sb3I6IDB4ZTZjMTVhIH0sXG4gICAgICB7IHk6IDMuNSwgbGFuZTogLTEsIHNwZWVkOiAyLjAsIGNvbG9yOiAweDVkOGViOCB9LFxuICAgICAgeyB5OiA4LjYsIGxhbmU6IC0xLCBzcGVlZDogMS43NSwgY29sb3I6IDB4ZGFkNWM3IH0sXG4gICAgXTtcblxuICAgIHRoaXMudGVycmFpbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5oaWdod2F5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmhpZ2hsaWdodEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gU3VidGxlIG1hcCBsYW5kbWFyayBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZjllZScsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI2LCA0MCwgMzAsIDAuNzIpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgIH07XG4gICAgdGhpcy5sYWJlbFRleHRzID0gW1xuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCAnU3RlZXAgR3VsbHknLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyNSksXG4gICAgICB0aGlzLmFkZC50ZXh0KDAsIDAsICdXZXN0IEJhc2luJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjUpLFxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCAnSGlnaHdheScsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDI1KSxcbiAgICAgIHRoaXMuYWRkLnRleHQoMCwgMCwgJ0Vhc3QgUGFya2xhbmQnLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyNSksXG4gICAgXTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5zY3JlZW5Ub0dyaWQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5ob3ZlclRpbGUgPSBjZWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2NyZWVuVG9HcmlkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICghY2VsbCkgcmV0dXJuO1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5wbGFjZVRvb2wodGhpcy5zaW0uc2VsZWN0ZWRUb29sLCBjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgaWYgKCFvaykge1xuICAgICAgICBzb3VuZC5wbGF5KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uRnhCb3VuZCA9IChldjogRnhFdmVudCkgPT4gdGhpcy5oYW5kbGVGeChldik7XG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5vbignZngnLCB0aGlzLm9uRnhCb3VuZCk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLnNpbSkgdGhpcy5zaW0ub2ZmKCdmeCcsIHRoaXMub25GeEJvdW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzU2hvcnQgPyAxMDggOiAxMjQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzU2hvcnQgPyA3NiA6IDEyMDtcbiAgICBjb25zdCBzaWRlU2FmZSA9IDE2O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgdGhpcy50aWxlU2l6ZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXIC8gR1JJRF9DT0xTLCBhdmFpbEggLyBHUklEX1JPV1MpKTtcbiAgICBjb25zdCBib2FyZFcgPSB0aGlzLnRpbGVTaXplICogR1JJRF9DT0xTO1xuICAgIGNvbnN0IGJvYXJkSCA9IHRoaXMudGlsZVNpemUgKiBHUklEX1JPV1M7XG4gICAgdGhpcy5ib2FyZFggPSBNYXRoLmZsb29yKCh3IC0gYm9hcmRXKSAvIDIpO1xuICAgIHRoaXMuYm9hcmRZID0gTWF0aC5mbG9vcih0b3BTYWZlICsgKGF2YWlsSCAtIGJvYXJkSCkgLyAyKTtcblxuICAgIHRoaXMucmVwb3NpdGlvbkFsbFNwcml0ZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUxhbmRtYXJrUG9zaXRpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxhbmRtYXJrUG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhYmVsVGV4dHMubGVuZ3RoIDwgNCkgcmV0dXJuO1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcbiAgICBjb25zdCBmb250U2l6ZSA9IHRzIDwgMzQgPyAnMTBweCcgOiAnMTJweCc7XG4gICAgZm9yIChjb25zdCB0eHQgb2YgdGhpcy5sYWJlbFRleHRzKSB7XG4gICAgICB0eHQuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgIH1cbiAgICB0aGlzLmxhYmVsVGV4dHNbMF0uc2V0UG9zaXRpb24odGhpcy5ib2FyZFggKyAyLjAgKiB0cywgdGhpcy5ib2FyZFkgKyAwLjU1ICogdHMpO1xuICAgIHRoaXMubGFiZWxUZXh0c1sxXS5zZXRQb3NpdGlvbih0aGlzLmJvYXJkWCArIDIuNCAqIHRzLCB0aGlzLmJvYXJkWSArIDkuNDUgKiB0cyk7XG4gICAgdGhpcy5sYWJlbFRleHRzWzJdLnNldFBvc2l0aW9uKHRoaXMuYm9hcmRYICsgMTAuNSAqIHRzLCB0aGlzLmJvYXJkWSArIDAuNTUgKiB0cyk7XG4gICAgdGhpcy5sYWJlbFRleHRzWzNdLnNldFBvc2l0aW9uKHRoaXMuYm9hcmRYICsgMTMuNSAqIHRzLCB0aGlzLmJvYXJkWSArIDkuNDUgKiB0cyk7XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvR3JpZChweDogbnVtYmVyLCBweTogbnVtYmVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHB4IC0gdGhpcy5ib2FyZFgpIC8gdGhpcy50aWxlU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigocHkgLSB0aGlzLmJvYXJkWSkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ3JpZENlbnRlcihjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkWCArIChjb2wgKyAwLjUpICogdGhpcy50aWxlU2l6ZSxcbiAgICAgIHk6IHRoaXMuYm9hcmRZICsgKHJvdyArIDAuNSkgKiB0aGlzLnRpbGVTaXplLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUZ4KGV2OiBGeEV2ZW50KTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5ncmlkQ2VudGVyKGV2LmNvbCwgZXYucm93KTtcbiAgICBpZiAoZXYudHlwZSA9PT0gJ3NwbGFzaCcpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ3dhdGVyJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4NWJlMGViLCAxNCk7XG4gICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnc3Byb3V0Jykge1xuICAgICAgc291bmQucGxheSgncGxhbnQnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHg3NmU4ODMsIDEyKTtcbiAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdzZWVkJykge1xuICAgICAgc291bmQucGxheSgnYmlyZCcsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHhmZmRjNjYsIDEyKTtcbiAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdidWlsZCcpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2J1aWxkJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4ZThjNThiLCAxMCk7XG4gICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnd2lsZGxpZmUnKSB7XG4gICAgICBpZiAodGhpcy5zaW0uc2VsZWN0ZWRUb29sID09PSAncmVpbnRyb193b2xmJykgc291bmQucGxheSgnd29sZicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgZWxzZSBzb3VuZC5wbGF5KCdtaWxlc3RvbmUnLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHg5Y2YwYWEsIDE0KTtcbiAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdwZXN0Jykge1xuICAgICAgc291bmQucGxheSgnd2FybmluZycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAweGQ0NmY0ZCwgMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA2NDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAxMixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgcmFkaXVzOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaW0ucGF1c2VkKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBoaWdod2F5IGNhcnNcbiAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLmNhcnMpIHtcbiAgICAgIGNhci55ICs9IGNhci5sYW5lICogY2FyLnNwZWVkICogZHQ7XG4gICAgICBpZiAoY2FyLnkgPiBHUklEX1JPV1MgKyAwLjYpIGNhci55ID0gLTAuNjtcbiAgICAgIGlmIChjYXIueSA8IC0wLjYpIGNhci55ID0gR1JJRF9ST1dTICsgMC42O1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1RlcnJhaW4oKTtcbiAgICB0aGlzLmRyYXdIaWdod2F5QW5kQ2FycygpO1xuICAgIHRoaXMuc3luY1N0cnVjdHVyZVNwcml0ZXMoKTtcbiAgICB0aGlzLnN5bmNXaWxkbGlmZVNwcml0ZXMoKTtcbiAgICB0aGlzLmRyYXdIaWdobGlnaHRzKCk7XG4gICAgdGhpcy51cGRhdGVBbmREcmF3UGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RlcnJhaW4oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudGVycmFpbkdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuXG4gICAgLy8gT3V0ZXIgZnJhbWUgc2hhZG93IC8gd2FybSBlYXJ0aCBib3JkZXJcbiAgICBnLmZpbGxTdHlsZSgweDFiMjYxZSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy5ib2FyZFggLSA2LCB0aGlzLmJvYXJkWSAtIDYsIEdSSURfQ09MUyAqIHRzICsgMTIsIEdSSURfUk9XUyAqIHRzICsgMTIsIDEyKTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRpbGVzW3JdW2NdO1xuICAgICAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyBjICogdHM7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkWSArIHIgKiB0cztcblxuICAgICAgICBjb25zdCBiYXNlQ29sb3IgPSB0aGlzLmdldFRpbGVDb2xvcih0KTtcbiAgICAgICAgZy5maWxsU3R5bGUoYmFzZUNvbG9yLCAxKTtcbiAgICAgICAgZy5maWxsUmVjdCh4LCB5LCB0cywgdHMpO1xuXG4gICAgICAgIC8vIEdlb21ldHJpYyBmYWNldGVkIGRpYWdvbmFsIHNoYWRpbmcgZm9yIHRoZSBsdXNoIGdlb21ldHJpYy1sYW5kc2NhcGUgYWVzdGhldGljXG4gICAgICAgIGNvbnN0IGZhY2V0Q29sb3IgPSBsZXJwQ29sb3IoYmFzZUNvbG9yLCAweGZmZmZmZiwgMC4wNyk7XG4gICAgICAgIGNvbnN0IHNoYWRvd0ZhY2V0ID0gbGVycENvbG9yKGJhc2VDb2xvciwgMHgxNjI0MTgsIDAuMDgpO1xuICAgICAgICBnLmZpbGxTdHlsZSgoYyArIHIpICUgMiA9PT0gMCA/IGZhY2V0Q29sb3IgOiBzaGFkb3dGYWNldCwgMSk7XG4gICAgICAgIGcuZmlsbFRyaWFuZ2xlKHgsIHksIHggKyB0cywgeSwgeCwgeSArIHRzKTtcblxuICAgICAgICAvLyBEcnkgY3JhY2tlZCBlYXJ0aCBsaW5lcyB3aGVuIHBhcmNoZWRcbiAgICAgICAgaWYgKHQuYmFzZSA9PT0gJ3NvaWwnICYmIHQuaHlkcmF0aW9uIDwgMC4yNSkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDEsIDB4YTg4ZjY0LCAwLjM1ICogKDEgLSB0Lmh5ZHJhdGlvbiAvIDAuMjUpKTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHggKyB0cyAqIDAuMiwgeSArIHRzICogMC4zNSk7XG4gICAgICAgICAgZy5saW5lVG8oeCArIHRzICogMC41LCB5ICsgdHMgKiAwLjU1KTtcbiAgICAgICAgICBnLmxpbmVUbyh4ICsgdHMgKiAwLjc4LCB5ICsgdHMgKiAwLjQyKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEx1c2ggZ3Jhc3MvZmxvd2VyIGdlb21ldHJpYyBkb3RzIG9uIGh5ZHJhdGVkIGVtZXJhbGQgdGlsZXNcbiAgICAgICAgaWYgKCh0LmJhc2UgPT09ICdzb2lsJyB8fCB0LmJhc2UgPT09ICdwYXJrX3dlc3QnIHx8IHQuYmFzZSA9PT0gJ3BhcmtfZWFzdCcpICYmIHQuaHlkcmF0aW9uID49IDAuNCkge1xuICAgICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC42NSwgKHQuaHlkcmF0aW9uIC0gMC4zNSkgKiAxLjEpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4YThlODkwLCBhbHBoYSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHggKyB0cyAqIDAuMjUsIHkgKyB0cyAqIDAuMjgsIE1hdGgubWF4KDEuNSwgdHMgKiAwLjA0NSkpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZSh4ICsgdHMgKiAwLjcyLCB5ICsgdHMgKiAwLjcsIE1hdGgubWF4KDEuNSwgdHMgKiAwLjA0KSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGbG93aW5nIHdhdGVyIHJpcHBsZXMgaW4gZ3VsbHkgJiByaXZlclxuICAgICAgICBpZiAodC5iYXNlID09PSAncml2ZXInIHx8IHQuYmFzZSA9PT0gJ2d1bGx5Jykge1xuICAgICAgICAgIGNvbnN0IHNoaW1tZXIgPSAoKHRoaXMuZWxhcHNlZCAqICgwLjkgKyB0LndhdGVyRmxvdykgKyBjICogMC4zNSArIHIgKiAwLjIpICUgMSk7XG4gICAgICAgICAgY29uc3Qgd2F2ZUFscGhhID0gdC5oeWRyYXRpb24gPiAwLjQgPyAwLjU1IDogMC4yMjtcbiAgICAgICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgxLjUsIHRzICogMC4wNDUpLCB0Lmh5ZHJhdGlvbiA+IDAuNDUgPyAweGJkZjdmZiA6IDB4ZTNkNmI4LCB3YXZlQWxwaGEpO1xuICAgICAgICAgIGNvbnN0IHd5ID0geSArIHRzICogKDAuMiArIHNoaW1tZXIgKiAwLjYpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oeCArIHRzICogMC4yMiwgd3kpO1xuICAgICAgICAgIGcubGluZVRvKHggKyB0cyAqIDAuNSwgd3kgKyB0cyAqIDAuMDgpO1xuICAgICAgICAgIGcubGluZVRvKHggKyB0cyAqIDAuNzgsIHd5KTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFN1YnRsZSBnZW9tZXRyaWMgZ3JpZCBzZWFtXG4gICAgICAgIGcubGluZVN0eWxlKDEsIDB4MjQzMzI2LCAwLjE0KTtcbiAgICAgICAgZy5zdHJva2VSZWN0KHgsIHksIHRzLCB0cyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRUaWxlQ29sb3IodDogVGlsZURhdGEpOiBudW1iZXIge1xuICAgIGlmICh0LmJhc2UgPT09ICdoaWdod2F5Jykge1xuICAgICAgcmV0dXJuIDB4NDU0OTRlO1xuICAgIH1cbiAgICBpZiAodC5iYXNlID09PSAnZ3VsbHknKSB7XG4gICAgICAvLyBQYXJjaGVkIGNhbnlvbiBzYW5kc3RvbmUgLT4gY29vbCBjYXNjYWRlIHRlYWxcbiAgICAgIHJldHVybiBsZXJwQ29sb3IoMHhiODhiNjMsIDB4M2I5YWE4LCB0Lmh5ZHJhdGlvbik7XG4gICAgfVxuICAgIGlmICh0LmJhc2UgPT09ICdyaXZlcicpIHtcbiAgICAgIC8vIERyeSBjcmFja2VkIHJpdmVyYmVkIGNsYXkgLT4gdmlicmFudCB0dXJxdW9pc2Ugd2V0bGFuZCBwb29sXG4gICAgICByZXR1cm4gbGVycENvbG9yKDB4YzJhODgyLCAweDI2OWZiMywgdC5oeWRyYXRpb24pO1xuICAgIH1cbiAgICBpZiAodC5iYXNlID09PSAncGFya193ZXN0JyB8fCB0LmJhc2UgPT09ICdwYXJrX2Vhc3QnKSB7XG4gICAgICByZXR1cm4gbGVycENvbG9yKDB4NmZhMTY4LCAweDJmOTQ1OCwgdC5oeWRyYXRpb24pO1xuICAgIH1cbiAgICAvLyBEdXN0eSBiZWlnZS9vY2hyZSBvdmVyZ3JhemVkIHNvaWwgLT4gd2FybSBzYWdlIC0+IGx1c2ggZW1lcmFsZCB3ZXRsYW5kXG4gICAgaWYgKHQuaHlkcmF0aW9uIDwgMC40NSkge1xuICAgICAgcmV0dXJuIGxlcnBDb2xvcigweGRjYzc5ZiwgMHg4MmI4NzQsIHQuaHlkcmF0aW9uIC8gMC40NSk7XG4gICAgfVxuICAgIHJldHVybiBsZXJwQ29sb3IoMHg4MmI4NzQsIDB4MzI5YzVjLCAodC5oeWRyYXRpb24gLSAwLjQ1KSAvIDAuNTUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGlnaHdheUFuZENhcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaGlnaHdheUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGh4ID0gdGhpcy5ib2FyZFggKyAxMCAqIHRzO1xuXG4gICAgLy8gUm9hZCBzaG91bGRlcnNcbiAgICBnLmZpbGxTdHlsZSgweDMyMzYzYiwgMSk7XG4gICAgZy5maWxsUmVjdChoeCwgdGhpcy5ib2FyZFksIHRzLCBHUklEX1JPV1MgKiB0cyk7XG4gICAgZy5maWxsU3R5bGUoMHg0YjUwNTcsIDEpO1xuICAgIGcuZmlsbFJlY3QoaHggKyB0cyAqIDAuMDgsIHRoaXMuYm9hcmRZLCB0cyAqIDAuODQsIEdSSURfUk9XUyAqIHRzKTtcblxuICAgIC8vIERhc2hlZCB5ZWxsb3cgY2VudGVyIGxpbmVcbiAgICBnLmZpbGxTdHlsZSgweGU4YzQ1NCwgMC44NSk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLnRpbGVzW3JdWzEwXTtcbiAgICAgIGlmICh0aWxlLnN0cnVjdHVyZSA9PT0gJ3dpbGRsaWZlX292ZXJwYXNzJykgY29udGludWU7XG4gICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZFkgKyByICogdHM7XG4gICAgICBnLmZpbGxSZWN0KGh4ICsgdHMgKiAwLjQ3LCB5ICsgdHMgKiAwLjE0LCBNYXRoLm1heCgyLCB0cyAqIDAuMDYpLCB0cyAqIDAuMjgpO1xuICAgICAgZy5maWxsUmVjdChoeCArIHRzICogMC40NywgeSArIHRzICogMC41OCwgTWF0aC5tYXgoMiwgdHMgKiAwLjA2KSwgdHMgKiAwLjI4KTtcbiAgICB9XG5cbiAgICAvLyBMaXR0bGUgZ2VvbWV0cmljIGNhcnMgKHJlbmRlcmVkIGJlbG93IG92ZXJwYXNzIHNwcml0ZXMgd2hpY2ggYXJlIGF0IGRlcHRoIDEyKVxuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMuY2Fycykge1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkWSArIGNhci55ICogdHM7XG4gICAgICBpZiAoY3kgPCB0aGlzLmJvYXJkWSAtIHRzICogMC4zIHx8IGN5ID4gdGhpcy5ib2FyZFkgKyBHUklEX1JPV1MgKiB0cyArIHRzICogMC4zKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGN4ID0gaHggKyAoY2FyLmxhbmUgPiAwID8gdHMgKiAwLjcyIDogdHMgKiAwLjI4KTtcbiAgICAgIGNvbnN0IGN3ID0gdHMgKiAwLjI0O1xuICAgICAgY29uc3QgY2ggPSB0cyAqIDAuNDI7XG4gICAgICBnLmZpbGxTdHlsZShjYXIuY29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBjdyAvIDIsIGN5IC0gY2ggLyAyLCBjdywgY2gsIDMpO1xuICAgICAgZy5maWxsU3R5bGUoMHgyMjI5MzAsIDAuNzUpO1xuICAgICAgZy5maWxsUmVjdChjeCAtIGN3ICogMC4zNSwgY3kgLSBjaCAqIDAuMTgsIGN3ICogMC43LCBjaCAqIDAuMzIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1N0cnVjdHVyZVNwcml0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRpbGVzW3JdW2NdO1xuICAgICAgICBpZiAodC5zdHJ1Y3R1cmUgPT09ICdub25lJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke2N9LCR7cn1gO1xuICAgICAgICBhY3RpdmVLZXlzLmFkZChrZXkpO1xuXG4gICAgICAgIGxldCBzcHIgPSB0aGlzLnN0cnVjdHVyZVNwcml0ZXMuZ2V0KGtleSk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZENlbnRlcihjLCByKTtcbiAgICAgICAgaWYgKCFzcHIpIHtcbiAgICAgICAgICBzcHIgPSB0aGlzLmFkZC5pbWFnZShwb3MueCwgcG9zLnksIHQuc3RydWN0dXJlKTtcbiAgICAgICAgICBzcHIuc2V0RGVwdGgodC5zdHJ1Y3R1cmUgPT09ICd3aWxkbGlmZV9vdmVycGFzcycgPyAxMiA6IDEwKTtcbiAgICAgICAgICBzcHIuc2V0U2NhbGUoMC4wNSk7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHNwcixcbiAgICAgICAgICAgIHNjYWxlOiB0aGlzLmdldFN0cnVjdHVyZVNjYWxlKHQuc3RydWN0dXJlKSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLnN0cnVjdHVyZVNwcml0ZXMuc2V0KGtleSwgc3ByKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcHIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgICAgICBpZiAoIXRoaXMudHdlZW5zLmlzVHdlZW5pbmcoc3ByKSkge1xuICAgICAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5nZXRTdHJ1Y3R1cmVTY2FsZSh0LnN0cnVjdHVyZSk7XG4gICAgICAgICAgICBjb25zdCBzd2F5ID1cbiAgICAgICAgICAgICAgdC5zdHJ1Y3R1cmUgPT09ICduYXRpdmVfcG9seWN1bHR1cmUnIHx8IHQuc3RydWN0dXJlID09PSAnd2lsbG93X3N0YWtlcydcbiAgICAgICAgICAgICAgICA/IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIgKyBjICsgcikgKiAwLjAyNVxuICAgICAgICAgICAgICAgIDogMTtcbiAgICAgICAgICAgIHNwci5zZXRTY2FsZShiYXNlU2NhbGUgKiBzd2F5KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBWaXN1YWwgZmVlZGJhY2sgaWYgbW9ub2N1bHR1cmUgaXMgcGVzdC1zdHJlc3NlZFxuICAgICAgICBpZiAodC5zdHJ1Y3R1cmUgPT09ICdtb25vY3VsdHVyZV9waW5lJyAmJiB0LnN0cmVzc2VkKSB7XG4gICAgICAgICAgc3ByLnNldFRpbnQoMHhjODhhNWIpO1xuICAgICAgICB9IGVsc2UgaWYgKHQuZ3JhemVkVGltZXIgPiAwKSB7XG4gICAgICAgICAgc3ByLnNldFRpbnQoMHhkOGM4N2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwci5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0LnN0cnVjdHVyZSA9PT0gJ3dpbGRsaWZlX292ZXJwYXNzJykge1xuICAgICAgICAgIHNwci5zZXREaXNwbGF5U2l6ZSh0cyAqIDEuNDgsIHRzICogMC45Mik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IFtrZXksIHNwcl0gb2YgdGhpcy5zdHJ1Y3R1cmVTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVLZXlzLmhhcyhrZXkpKSB7XG4gICAgICAgIHNwci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc3RydWN0dXJlU3ByaXRlcy5kZWxldGUoa2V5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFN0cnVjdHVyZVNjYWxlKHN0cnVjdHVyZTogVGlsZURhdGFbJ3N0cnVjdHVyZSddKTogbnVtYmVyIHtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgaWYgKHN0cnVjdHVyZSA9PT0gJ2JlYXZlcl9kYW0nKSByZXR1cm4gKHRzICogMS4wMikgLyAyNTY7XG4gICAgaWYgKHN0cnVjdHVyZSA9PT0gJ3dpbGRsaWZlX292ZXJwYXNzJykgcmV0dXJuICh0cyAqIDEuNDUpIC8gMjU2O1xuICAgIGlmIChzdHJ1Y3R1cmUgPT09ICduYXRpdmVfcG9seWN1bHR1cmUnKSByZXR1cm4gKHRzICogMC45OCkgLyAyNTY7XG4gICAgaWYgKHN0cnVjdHVyZSA9PT0gJ3dpbGxvd19zdGFrZXMnKSByZXR1cm4gKHRzICogMC44OCkgLyAyNTY7XG4gICAgcmV0dXJuICh0cyAqIDAuOTQpIC8gMjU2O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2lsZGxpZmVTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcblxuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLnNpbS53aWxkbGlmZSkge1xuICAgICAgYWN0aXZlSWRzLmFkZChhLmlkKTtcbiAgICAgIGxldCBzcHIgPSB0aGlzLndpbGRsaWZlU3ByaXRlcy5nZXQoYS5pZCk7XG4gICAgICBjb25zdCBweCA9IHRoaXMuYm9hcmRYICsgYS54ICogdHM7XG4gICAgICBjb25zdCBweSA9IHRoaXMuYm9hcmRZICsgYS55ICogdHM7XG5cbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkLmltYWdlKHB4LCBweSwgYS5zcGVjaWVzKTtcbiAgICAgICAgc3ByLnNldERlcHRoKGEuc3BlY2llcyA9PT0gJ3NvbmdiaXJkJyA/IDIyIDogMTgpO1xuICAgICAgICB0aGlzLndpbGRsaWZlU3ByaXRlcy5zZXQoYS5pZCwgc3ByKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYm9iID1cbiAgICAgICAgYS5zcGVjaWVzID09PSAnc29uZ2JpcmQnXG4gICAgICAgICAgPyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA5ICsgYS5pZCkgKiAzLjVcbiAgICAgICAgICA6IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQgKyBhLmlkKSAqIDEuMjtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihweCwgcHkgKyBib2IpO1xuICAgICAgc3ByLnNldFJvdGF0aW9uKGEuYW5nbGUpO1xuXG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdldFdpbGRsaWZlU2NhbGUoYSk7XG4gICAgICBpZiAoYS5zcGVjaWVzID09PSAnc29uZ2JpcmQnKSB7XG4gICAgICAgIGNvbnN0IGZsYXAgPSAwLjg2ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTQgKyBhLmlkKSAqIDAuMTQ7XG4gICAgICAgIHNwci5zZXRTY2FsZShiYXNlU2NhbGUsIGJhc2VTY2FsZSAqIGZsYXApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ByLnNldFNjYWxlKGJhc2VTY2FsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwcl0gb2YgdGhpcy53aWxkbGlmZVNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMud2lsZGxpZmVTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRXaWxkbGlmZVNjYWxlKGE6IFdpbGRsaWZlQWdlbnQpOiBudW1iZXIge1xuICAgIGNvbnN0IHRzID0gdGhpcy50aWxlU2l6ZTtcbiAgICBzd2l0Y2ggKGEuc3BlY2llcykge1xuICAgICAgY2FzZSAnYmVhdmVyJzpcbiAgICAgICAgcmV0dXJuICh0cyAqIDAuNzIpIC8gMjU2O1xuICAgICAgY2FzZSAnc29uZ2JpcmQnOlxuICAgICAgICByZXR1cm4gKHRzICogMC42MikgLyAyNTY7XG4gICAgICBjYXNlICdncmF6ZXInOlxuICAgICAgICByZXR1cm4gKHRzICogMC44NikgLyAyNTY7XG4gICAgICBjYXNlICd3b2xmJzpcbiAgICAgICAgcmV0dXJuICh0cyAqIDAuODIpIC8gMjU2O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVwb3NpdGlvbkFsbFNwcml0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBba2V5LCBzcHJdIG9mIHRoaXMuc3RydWN0dXJlU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IFtjU3RyLCByU3RyXSA9IGtleS5zcGxpdCgnLCcpO1xuICAgICAgY29uc3QgYyA9IE51bWJlcihjU3RyKTtcbiAgICAgIGNvbnN0IHIgPSBOdW1iZXIoclN0cik7XG4gICAgICBjb25zdCB0ID0gdGhpcy5zaW0/LmdldFRpbGUoYywgcik7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdyaWRDZW50ZXIoYywgcik7XG4gICAgICBzcHIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIGlmICh0KSB7XG4gICAgICAgIGlmICh0LnN0cnVjdHVyZSA9PT0gJ3dpbGRsaWZlX292ZXJwYXNzJykge1xuICAgICAgICAgIHNwci5zZXREaXNwbGF5U2l6ZSh0aGlzLnRpbGVTaXplICogMS40OCwgdGhpcy50aWxlU2l6ZSAqIDAuOTIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwci5zZXRTY2FsZSh0aGlzLmdldFN0cnVjdHVyZVNjYWxlKHQuc3RydWN0dXJlKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmhpZ2hsaWdodEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IHRvb2wgPSB0aGlzLnNpbS5zZWxlY3RlZFRvb2w7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjUpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBpZiAoIXRoaXMuc2ltLmlzVmFsaWRQbGFjZW1lbnQodG9vbCwgYywgcikpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyBjICogdHM7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkWSArIHIgKiB0cztcblxuICAgICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyVGlsZSAmJiB0aGlzLmhvdmVyVGlsZS5jb2wgPT09IGMgJiYgdGhpcy5ob3ZlclRpbGUucm93ID09PSByO1xuICAgICAgICBjb25zdCBhbHBoYSA9IGlzSG92ZXJlZCA/IDAuNDIgOiAwLjE0ICsgcHVsc2UgKiAwLjEyO1xuICAgICAgICBjb25zdCBib3JkZXJDb2xvciA9IGlzSG92ZXJlZCA/IDB4ZmZmZmZmIDogMHhmZmUwN2Q7XG5cbiAgICAgICAgZy5maWxsU3R5bGUoMHg5NmYyYTQsIGFscGhhKTtcbiAgICAgICAgZy5maWxsUmVjdCh4ICsgMiwgeSArIDIsIHRzIC0gNCwgdHMgLSA0KTtcbiAgICAgICAgZy5saW5lU3R5bGUoaXNIb3ZlcmVkID8gMi41IDogMS41LCBib3JkZXJDb2xvciwgaXNIb3ZlcmVkID8gMC45NSA6IDAuNTUgKyBwdWxzZSAqIDAuMyk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdCh4ICsgMiwgeSArIDIsIHRzIC0gNCwgdHMgLSA0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZERyYXdQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gNDUgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKiAoMC42ICsgYWxwaGEgKiAwLjUpKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUX09SREVSLCBDT05DRVBUUywgVE9PTFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRWNvc3lzdGVtU2ltIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0RW50cnksIFNpbVNuYXBzaG90LCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgc2ltOiBFY29zeXN0ZW1TaW07XG4gIHByaXZhdGUgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2V0OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaW50JykhO1xuXG4gIHByaXZhdGUgdmFsQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1iaW8nKSE7XG4gIHByaXZhdGUgYmFyQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1iaW8nKSE7XG4gIHByaXZhdGUgdmFsQ2FyYm9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jYXJib24nKSE7XG4gIHByaXZhdGUgYmFyQ2FyYm9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1jYXJib24nKSE7XG4gIHByaXZhdGUgdmFsUmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yZXMnKSE7XG4gIHByaXZhdGUgYmFyUmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yZXMnKSE7XG4gIHByaXZhdGUgdmFsRWNvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lY28nKSE7XG4gIHByaXZhdGUgZ3VpZGVDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1jb3VudCcpITtcblxuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvYmpTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iai1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSBvYmpUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iai10ZXh0JykhO1xuICBwcml2YXRlIHRvb2xJbmZvUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLWluZm8tcGlsbCcpITtcbiAgcHJpdmF0ZSB0b29sRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLWRvY2snKSE7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0SW1nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0RGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZGVmJykhO1xuICBwcml2YXRlIGNvbmNlcHRXaHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC13aHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFJ3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcncnKSE7XG4gIHByaXZhdGUgY2hrQXV0b1BvcHVwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGstYXV0by1wb3B1cHMnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBndWlkZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HdWlkZUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgdkJpbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2LWJpbycpITtcbiAgcHJpdmF0ZSB2Q2FyYm9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3YtY2FyYm9uJykhO1xuICBwcml2YXRlIHZSZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndi1yZXMnKSE7XG4gIHByaXZhdGUgYnRuVmljdG9yeUNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmljdG9yeVJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvb2xCdXR0b25zID0gbmV3IE1hcDxUb29sSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogRWNvc3lzdGVtU2ltLCBvcHRzOiB7IG9uU3RhcnQ6ICgpID0+IHZvaWQ7IG9uUmVzZXQ6ICgpID0+IHZvaWQgfSkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMub25TdGFydCA9IG9wdHMub25TdGFydDtcbiAgICB0aGlzLm9uUmVzZXQgPSBvcHRzLm9uUmVzZXQ7XG5cbiAgICB0aGlzLmJ1aWxkVG9vbERvY2soKTtcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMudXBkYXRlUG9pbnRlckNvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUG9pbnRlckNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLnRpdGxlSGludC50ZXh0Q29udGVudCA9ICdUYXAgdGlsZXMgdG8gYnVpbGQgXHUyMDIyIEd1aWRlZCBkcnktcml2ZXJiZWQgdHV0b3JpYWwgaW5jbHVkZWQnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb29sRG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xEb2NrLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgdG9vbCBvZiBUT09MUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0b29sLWJ0biR7dG9vbC5pc01vbm9jdWx0dXJlID8gJyBtb25vLXdhcm4nIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LnRvb2xJZCA9IHRvb2wuaWQ7XG4gICAgICBidG4udGl0bGUgPSBgJHt0b29sLm5hbWV9ICgke3Rvb2wuY29zdH0gRWNvKSBcdTIwMTQgJHt0b29sLmhpbnR9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1jb3N0XCI+JHt0b29sLmNvc3R9PC9zcGFuPlxuICAgICAgICA8aW1nIGNsYXNzPVwidG9vbC1pY29uXCIgc3JjPVwiJHt0b29sLmljb259XCIgYWx0PVwiXCIgLz5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLW5hbWVcIj4ke3Rvb2wuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnBsYXkoJ3VpJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkVG9vbCA9IHRvb2wuaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnRvb2xEb2NrLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnRvb2xCdXR0b25zLnNldCh0b29sLmlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheSgnbWlsZXN0b25lJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICB0aGlzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCd1aScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCd1aScsIHsgdm9sdW1lOiAwLjQgfSk7XG4gICAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTb3VuZCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCd1aScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICB0aGlzLm9uUmVzZXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2hrQXV0b1BvcHVwcy5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5hdXRvUG9wdXBzID0gdGhpcy5jaGtBdXRvUG9wdXBzLmNoZWNrZWQ7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ3VpJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuY29uY2VwdE1vZGFsKSB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmd1aWRlTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmd1aWRlTW9kYWwpIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmljdG9yeUNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheSgndWknLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmljdG9yeVJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ21pbGVzdG9uZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgdGhpcy5vblJlc2V0KCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYnRuU3RhcnQuY2xpY2soKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmICghdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fCAhdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2cnKSB7XG4gICAgICAgIGlmICh0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgdGhpcy5vcGVuRmllbGRHdWlkZSgpO1xuICAgICAgICBlbHNlIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuYnRuTXV0ZS5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzknKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICBpZiAoVE9PTFNbaWR4XSkge1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkVG9vbCA9IFRPT0xTW2lkeF0uaWQ7XG4gICAgICAgICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzb3VuZC5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnZhbEJpby50ZXh0Q29udGVudCA9IGAke3NuYXAuYmlvZGl2ZXJzaXR5fSVgO1xuICAgIHRoaXMuYmFyQmlvLnN0eWxlLndpZHRoID0gYCR7c25hcC5iaW9kaXZlcnNpdHl9JWA7XG4gICAgdGhpcy52YWxDYXJib24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmNhcmJvbn0lYDtcbiAgICB0aGlzLmJhckNhcmJvbi5zdHlsZS53aWR0aCA9IGAke3NuYXAuY2FyYm9ufSVgO1xuICAgIHRoaXMudmFsUmVzLnRleHRDb250ZW50ID0gYCR7c25hcC5yZXNpbGllbmNlfSVgO1xuICAgIHRoaXMuYmFyUmVzLnN0eWxlLndpZHRoID0gYCR7c25hcC5yZXNpbGllbmNlfSVgO1xuICAgIHRoaXMudmFsRWNvLnRleHRDb250ZW50ID0gYCR7c25hcC5lY29Qb2ludHN9YDtcbiAgICB0aGlzLmd1aWRlQ291bnQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnVubG9ja2VkQ29uY2VwdHMubGVuZ3RofS8ke0NPTkNFUFRfT1JERVIubGVuZ3RofWA7XG5cbiAgICBjb25zdCBzdGVwT2JqID0gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4oc25hcC50dXRvcmlhbFN0ZXAsIFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpXTtcbiAgICBpZiAoc25hcC52aWN0b3J5UmVhY2hlZCkge1xuICAgICAgdGhpcy5vYmpTdGVwVGFnLnRleHRDb250ZW50ID0gJ1RIUklWSU5HJztcbiAgICAgIHRoaXMub2JqVGV4dC50ZXh0Q29udGVudCA9ICdDb3JyaWRvciByZXN0b3JlZCEgS2VlcCBleHBlcmltZW50aW5nIHdpdGggd2V0bGFuZHMsIHBvbHljdWx0dXJlcyAmIHdpbGRsaWZlLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqU3RlcFRhZy50ZXh0Q29udGVudCA9IHN0ZXBPYmoudGFnO1xuICAgICAgdGhpcy5vYmpUZXh0LnRleHRDb250ZW50ID0gc3RlcE9iai5pbnN0cnVjdGlvbjtcbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmVTcGVjID0gVE9PTFMuZmluZCgodCkgPT4gdC5pZCA9PT0gc25hcC5zZWxlY3RlZFRvb2wpO1xuICAgIGlmIChhY3RpdmVTcGVjKSB7XG4gICAgICB0aGlzLnRvb2xJbmZvUGlsbC50ZXh0Q29udGVudCA9IGAke2FjdGl2ZVNwZWMubmFtZX0gKCR7YWN0aXZlU3BlYy5jb3N0fSBFY28pOiAke2FjdGl2ZVNwZWMuaGludH1gO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgdG9vbCBvZiBUT09MUykge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy50b29sQnV0dG9ucy5nZXQodG9vbC5pZCk7XG4gICAgICBpZiAoIWJ0bikgY29udGludWU7XG4gICAgICBjb25zdCBjaGVjayA9IHRoaXMuc2ltLmNhblVzZVRvb2wodG9vbC5pZCk7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2hlY2sub2sgJiYgc25hcC5zZWxlY3RlZFRvb2wgIT09IHRvb2wuaWQgJiYgdG9vbC5pc1dpbGRsaWZlID09PSB0cnVlO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc2VsZWN0ZWRUb29sID09PSB0b29sLmlkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCd0dXRvcmlhbC1mb2N1cycsICFzbmFwLnZpY3RvcnlSZWFjaGVkICYmIHN0ZXBPYmouZm9jdXNUb29sID09PSB0b29sLmlkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KHRleHQ6IHN0cmluZywgd2FybiA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgd2Fybik7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0TW9kYWwoZW50cnk6IENvbmNlcHRFbnRyeSk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gZW50cnkudGFnO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0SW1nLnNyYyA9IGVudHJ5Lmljb247XG4gICAgdGhpcy5jb25jZXB0RGVmLnRleHRDb250ZW50ID0gZW50cnkuZGVmaW5pdGlvbjtcbiAgICB0aGlzLmNvbmNlcHRXaHkudGV4dENvbnRlbnQgPSBlbnRyeS53aHlJdFdvcmtzO1xuICAgIHRoaXMuY29uY2VwdFJ3LnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkO1xuICAgIHRoaXMuY2hrQXV0b1BvcHVwcy5jaGVja2VkID0gdGhpcy5zaW0uYXV0b1BvcHVwcztcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ09OQ0VQVF9PUkRFUikge1xuICAgICAgY29uc3QgYyA9IENPTkNFUFRTW2lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zaW0udW5sb2NrZWRDb25jZXB0cy5oYXMoaWQpO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSBgZ3VpZGUtaXRlbSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICA8cD4ke2MuZGVmaW5pdGlvbn08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJndWlkZS1yd1wiPjxzdHJvbmc+UmVhbC1Xb3JsZDo8L3N0cm9uZz4gJHtjLnJlYWxXb3JsZH08L3A+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDQ+JHtjLnRpdGxlfSAoTG9ja2VkKTwvaDQ+XG4gICAgICAgICAgPHA+VXNlIHJlbGF0ZWQgcmVzdG9yYXRpb24gdG9vbHMgaW4gdGhlIHZhbGxleSB0byB1bmxvY2sgdGhpcyBlY29sb2d5IGNvbmNlcHQuPC9wPlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgdGhpcy5ndWlkZUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VmljdG9yeU1vZGFsKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgc291bmQucGxheSgnbWlsZXN0b25lJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLnZCaW8udGV4dENvbnRlbnQgPSBgJHtzbmFwLmJpb2RpdmVyc2l0eX0lYDtcbiAgICB0aGlzLnZDYXJib24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmNhcmJvbn0lYDtcbiAgICB0aGlzLnZSZXMudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJlc2lsaWVuY2V9JWA7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQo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Q04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFNBQVM7QUFDYixZQUFJLFNBQVM7QUFDYixXQUFHLGFBQWE7QUFDaEIsbUJBQVcsWUFBWTtBQUN2QixtQkFBVztBQUFBLE1BQ2I7QUFBQSxNQUNBLFdBQVcsSUFBWTtBQUNyQixZQUFJLGVBQWU7QUFDbkIsV0FBRyxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzNCLG1CQUFXO0FBQUEsTUFDYjtBQUFBLE1BQ0EsVUFBVSxJQUFZLEtBQWEsS0FBYTtBQUM5QyxjQUFNLEtBQUssSUFBSSxVQUFVLElBQUksS0FBSyxHQUFHO0FBQ3JDLG1CQUFXO0FBQ1gsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGVBQWU7QUFDYixXQUFHLGVBQWU7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
