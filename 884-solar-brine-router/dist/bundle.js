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

  // ../tmp/pf-build-phaser-shim-FB5PZN/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FB5PZN/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/bgm_ocean_circuit.mp3",
    pipe: "assets/audio/sfx_pipe_connect.wav",
    power: "assets/audio/sfx_power_connect.wav",
    disconnect: "assets/audio/sfx_disconnect.wav",
    acid: "assets/audio/sfx_acid_wash.wav",
    mineral: "assets/audio/sfx_mineral.wav",
    dialogue: "assets/audio/sfx_dialogue.wav",
    warning: "assets/audio/sfx_warning.wav",
    win: "assets/audio/sfx_win.wav",
    click: "assets/audio/sfx_ui_click.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "solar_brine_router_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var VIRTUAL_W = 1280;
  var VIRTUAL_H = 720;
  var FLOW_COLORS = {
    seawater: { main: 2450411, glow: 3900150, pulse: 9684477 },
    fresh: { main: 440020, glow: 2282478, pulse: 14742270 },
    power: { main: 16096779, glow: 16498468, pulse: 16707722 },
    brine: { main: 9647082, glow: 12616956, pulse: 3462041 },
    pressure: { main: 1357990, glow: 3003583, pulse: 10090212 }
  };
  var SPRITE_BY_KIND = {
    intake: "node_intake",
    ro: "node_ro",
    exchanger: "node_exchanger",
    solar: "node_solar",
    battery: "node_battery",
    reservoir: "node_reservoir",
    city: "node_city",
    extractor: "node_extractor"
  };
  var GameScene = class extends import_phaser.default.Scene {
    sim;
    ui;
    audio;
    worldRoot;
    bgImage;
    oceanFxGfx;
    pipeGfx;
    pulseGfx;
    dragGfx;
    skyOverlayGfx;
    seagrassList = [];
    nodeVisuals = /* @__PURE__ */ new Map();
    selectedNodeId = null;
    isDraggingFromNode = false;
    pointerWorld = { x: 0, y: 0 };
    animTime = 0;
    // World-to-screen transform cache
    worldScale = 1;
    worldOffsetX = 0;
    worldOffsetY = 0;
    constructor() {
      super({ key: "GameScene" });
    }
    configure(sim, ui, audio) {
      this.sim = sim;
      this.ui = ui;
      this.audio = audio;
    }
    preload() {
      this.load.image("coastal_map", "assets/backgrounds/coastal_map.png");
      this.load.image("seagrass_bed", "assets/sprites/seagrass_bed.png");
      this.load.image("node_intake", "assets/sprites/node_intake.png");
      this.load.image("node_ro", "assets/sprites/node_ro.png");
      this.load.image("node_exchanger", "assets/sprites/node_exchanger.png");
      this.load.image("node_solar", "assets/sprites/node_solar.png");
      this.load.image("node_battery", "assets/sprites/node_battery.png");
      this.load.image("node_reservoir", "assets/sprites/node_reservoir.png");
      this.load.image("node_city", "assets/sprites/node_city.png");
      this.load.image("node_extractor", "assets/sprites/node_extractor.png");
    }
    create() {
      this.selectedNodeId = null;
      this.isDraggingFromNode = false;
      this.seagrassList = [];
      this.nodeVisuals.clear();
      this.worldRoot = this.add.container(0, 0);
      this.bgImage = this.add.image(VIRTUAL_W / 2, VIRTUAL_H / 2, "coastal_map");
      const bgScale = Math.max(VIRTUAL_W / this.bgImage.width, VIRTUAL_H / this.bgImage.height);
      this.bgImage.setScale(bgScale);
      this.worldRoot.add(this.bgImage);
      this.oceanFxGfx = this.add.graphics();
      this.worldRoot.add(this.oceanFxGfx);
      const grassCoords = [
        { x: 118, y: 215, scale: 0.34, phase: 0 },
        { x: 185, y: 315, scale: 0.38, phase: 1.3 },
        { x: 132, y: 445, scale: 0.42, phase: 2.6 },
        { x: 215, y: 535, scale: 0.36, phase: 3.9 },
        { x: 145, y: 610, scale: 0.32, phase: 5.1 }
      ];
      for (const g of grassCoords) {
        const spr = this.add.image(g.x, g.y, "seagrass_bed").setScale(g.scale);
        this.worldRoot.add(spr);
        this.seagrassList.push({
          sprite: spr,
          baseX: g.x,
          baseY: g.y,
          phase: g.phase,
          baseScale: g.scale
        });
      }
      const grassLabel = this.add.text(165, 655, "COASTAL SEAGRASS ZONE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#6ee7b7",
        stroke: "#041424",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.worldRoot.add(grassLabel);
      this.pipeGfx = this.add.graphics();
      this.pulseGfx = this.add.graphics();
      this.dragGfx = this.add.graphics();
      this.worldRoot.add([this.pipeGfx, this.pulseGfx, this.dragGfx]);
      this.skyOverlayGfx = this.add.graphics();
      this.worldRoot.add(this.skyOverlayGfx);
      this.rebuildShiftNodes();
      const onShiftLoaded = () => {
        this.selectedNodeId = null;
        this.isDraggingFromNode = false;
        this.rebuildShiftNodes();
      };
      this.sim.on("shiftLoaded", onShiftLoaded);
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing" || this.sim.modalPaused) return;
        this.updatePointerWorld(pointer);
        const hitNode = this.findNodeAt(this.pointerWorld.x, this.pointerWorld.y);
        if (pointer.rightButtonDown() || this.sim.toolMode === "remove") {
          const hitPipe = this.findPipeAt(this.pointerWorld.x, this.pointerWorld.y);
          if (hitPipe) {
            this.sim.disconnectById(hitPipe.id);
          } else if (hitNode) {
            const attached = this.sim.connections.find(
              (c) => c.from === hitNode.id || c.to === hitNode.id
            );
            if (attached) {
              this.sim.disconnectById(attached.id);
            }
          }
          this.selectedNodeId = null;
          this.isDraggingFromNode = false;
          return;
        }
        if (hitNode) {
          if (this.selectedNodeId && this.selectedNodeId !== hitNode.id) {
            const ok = this.sim.connect(this.selectedNodeId, hitNode.id);
            if (ok) {
              this.selectedNodeId = null;
              this.isDraggingFromNode = false;
              return;
            }
          }
          this.selectedNodeId = hitNode.id;
          this.isDraggingFromNode = true;
        } else {
          this.selectedNodeId = null;
          this.isDraggingFromNode = false;
        }
      });
      this.input.on("pointermove", (pointer) => {
        this.updatePointerWorld(pointer);
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isDraggingFromNode || !this.selectedNodeId) return;
        this.updatePointerWorld(pointer);
        const hitNode = this.findNodeAt(this.pointerWorld.x, this.pointerWorld.y);
        if (hitNode && hitNode.id !== this.selectedNodeId) {
          this.sim.connect(this.selectedNodeId, hitNode.id);
          this.selectedNodeId = null;
        }
        this.isDraggingFromNode = false;
      });
      const onResize = () => this.layoutWorld();
      this.scale.on("resize", onResize);
      this.layoutWorld();
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.sim.off("shiftLoaded", onShiftLoaded);
      });
      this.ui.setSceneReady();
    }
    layoutWorld() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!w || !h || !this.worldRoot) return;
      const padX = w < 600 ? 12 : 24;
      const padTop = w < 600 ? 68 : 60;
      const padBottom = w < 600 ? 74 : 62;
      const availW = Math.max(240, w - padX * 2);
      const availH = Math.max(200, h - padTop - padBottom);
      const fitScale = Math.min(availW / 1060, availH / 580);
      this.worldScale = Math.max(0.32, Math.min(1.45, fitScale));
      const centerX = w / 2;
      const centerY = padTop + availH / 2;
      this.worldOffsetX = centerX - 640 * this.worldScale;
      this.worldOffsetY = centerY - 385 * this.worldScale;
      this.worldRoot.setPosition(this.worldOffsetX, this.worldOffsetY);
      this.worldRoot.setScale(this.worldScale);
      const reqBgW = w / this.worldScale + 40;
      const reqBgH = h / this.worldScale + 40;
      const bgScale = Math.max(reqBgW / this.bgImage.width, reqBgH / this.bgImage.height);
      this.bgImage.setScale(bgScale);
    }
    updatePointerWorld(pointer) {
      this.pointerWorld.x = (pointer.x - this.worldOffsetX) / this.worldScale;
      this.pointerWorld.y = (pointer.y - this.worldOffsetY) / this.worldScale;
    }
    rebuildShiftNodes() {
      for (const nv of this.nodeVisuals.values()) {
        nv.container.destroy(true);
      }
      this.nodeVisuals.clear();
      for (const node of this.sim.nodes.values()) {
        const container = this.add.container(node.x, node.y);
        const ring = this.add.graphics();
        const sprite = this.add.image(0, 0, SPRITE_BY_KIND[node.kind]).setScale(0.41);
        const barBg = this.add.graphics();
        const barFill = this.add.graphics();
        const label = this.add.text(0, 62, node.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#edf7ff",
          stroke: "#041424",
          strokeThickness: 4
        }).setOrigin(0.5, 0);
        const readout = this.add.text(0, 79, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#38e8ff",
          stroke: "#041424",
          strokeThickness: 3
        }).setOrigin(0.5, 0);
        container.add([ring, sprite, barBg, barFill, label, readout]);
        this.worldRoot.add(container);
        this.nodeVisuals.set(node.id, {
          id: node.id,
          container,
          sprite,
          ring,
          barBg,
          barFill,
          label,
          readout
        });
      }
    }
    findNodeAt(wx, wy) {
      let best = null;
      let bestDist = 66;
      for (const node of this.sim.nodes.values()) {
        const d = Math.hypot(wx - node.x, wy - node.y);
        if (d < bestDist) {
          bestDist = d;
          best = node;
        }
      }
      return best;
    }
    findPipeAt(wx, wy) {
      let best = null;
      let bestDist = 18;
      for (const conn of this.sim.connections) {
        const pts = this.getPipePoints(conn.from, conn.to);
        for (let i = 0; i < pts.length - 1; i++) {
          const d = this.distToSegment(wx, wy, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
          if (d < bestDist) {
            bestDist = d;
            best = conn;
          }
        }
      }
      return best;
    }
    distToSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    /**
     * Computes a crisp orthogonal/chamfered blueprint schematic polyline between two nodes.
     */
    getPipePoints(fromId, toId) {
      const a = this.sim.nodes.get(fromId);
      const b = this.sim.nodes.get(toId);
      if (!a || !b) return [];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.abs(dx) < 24 || Math.abs(dy) < 24) {
        return [
          { x: a.x, y: a.y },
          { x: b.x, y: b.y }
        ];
      }
      const midX = a.x + dx * 0.5;
      const chamfer = Math.min(26, Math.abs(dx) * 0.22, Math.abs(dy) * 0.25);
      const sx = Math.sign(dx);
      const sy = Math.sign(dy);
      return [
        { x: a.x, y: a.y },
        { x: midX - sx * chamfer, y: a.y },
        { x: midX, y: a.y + sy * chamfer },
        { x: midX, y: b.y - sy * chamfer },
        { x: midX + sx * chamfer, y: b.y },
        { x: b.x, y: b.y }
      ];
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      this.ui.updateHud();
      this.renderOceanAndSeagrass();
      this.renderPipesAndPulses();
      this.renderDragPreview();
      this.renderNodes();
      this.renderSkyAtmosphere();
    }
    renderOceanAndSeagrass() {
      const health = this.sim.seagrassHealth / 100;
      const discharging = this.sim.brineDischarging;
      for (const g of this.seagrassList) {
        g.sprite.rotation = Math.sin(this.animTime * 1.4 + g.phase) * 0.09;
        const scalePulse = 1 + Math.sin(this.animTime * 2 + g.phase) * 0.03;
        g.sprite.setScale(g.baseScale * scalePulse * (0.75 + 0.25 * health));
        if (health > 0.8) {
          g.sprite.clearTint();
        } else if (health > 0.45) {
          g.sprite.setTint(11907932);
        } else {
          g.sprite.setTint(10120018);
        }
      }
      this.oceanFxGfx.clear();
      for (let i = 0; i < 3; i++) {
        const phase = (this.animTime * 0.35 + i * 0.33) % 1;
        const radius = 24 + phase * 70;
        const alpha = (1 - phase) * 0.16;
        this.oceanFxGfx.lineStyle(2, 3729663, alpha);
        this.oceanFxGfx.strokeCircle(170, 390, radius);
      }
      if (discharging) {
        for (let i = 0; i < 3; i++) {
          const phase = (this.animTime * 0.9 + i * 0.33) % 1;
          const radius = 18 + phase * 95;
          const alpha = (1 - phase) * 0.52;
          this.oceanFxGfx.lineStyle(3.5, 16478597, alpha);
          this.oceanFxGfx.strokeCircle(255, 445, radius);
        }
      }
    }
    renderPipesAndPulses() {
      this.pipeGfx.clear();
      this.pulseGfx.clear();
      for (const conn of this.sim.connections) {
        const pts = this.getPipePoints(conn.from, conn.to);
        if (pts.length < 2) continue;
        const palette = FLOW_COLORS[conn.flowType];
        const active = conn.flowRate > 0.04;
        this.pipeGfx.lineStyle(active ? 12 : 8, palette.glow, active ? 0.26 : 0.12);
        this.strokePolyline(this.pipeGfx, pts);
        this.pipeGfx.lineStyle(5, palette.main, active ? 0.96 : 0.48);
        this.strokePolyline(this.pipeGfx, pts);
        this.pipeGfx.lineStyle(1.8, 16777215, active ? 0.45 : 0.15);
        this.strokePolyline(this.pipeGfx, pts);
        if (active) {
          const segLengths = [];
          let totalLen = 0;
          for (let i = 0; i < pts.length - 1; i++) {
            const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
            segLengths.push(l);
            totalLen += l;
          }
          if (totalLen > 1) {
            const pulseCount = Math.max(3, Math.floor(totalLen / 58));
            const speed = 75 + conn.flowRate * 115;
            for (let p = 0; p < pulseCount; p++) {
              const dist = (this.animTime * speed + p * totalLen / pulseCount) % totalLen;
              const pos = this.samplePolyline(pts, segLengths, dist);
              this.pulseGfx.fillStyle(palette.pulse, 0.95);
              this.pulseGfx.fillCircle(pos.x, pos.y, conn.flowType === "power" ? 4.2 : 4.8);
              this.pulseGfx.fillStyle(palette.glow, 0.38);
              this.pulseGfx.fillCircle(pos.x, pos.y, 9.5);
            }
          }
        }
      }
    }
    renderDragPreview() {
      this.dragGfx.clear();
      const tut = this.sim.getActiveTutorialStep();
      if (tut && tut.highlightFrom && tut.highlightTo && !this.sim.modalPaused) {
        const a = this.sim.nodes.get(tut.highlightFrom);
        const b = this.sim.nodes.get(tut.highlightTo);
        if (a && b && !this.sim.hasConnection(a.id, b.id)) {
          const pulse2 = 0.5 + 0.5 * Math.sin(this.animTime * 5.2);
          this.dragGfx.lineStyle(3, 3729663, 0.35 + pulse2 * 0.45);
          this.dragGfx.strokeCircle(a.x, a.y, 60 + pulse2 * 7);
          this.dragGfx.strokeCircle(b.x, b.y, 60 + pulse2 * 7);
          for (let i = 0; i < 6; i++) {
            const t = (this.animTime * 0.6 + i / 6) % 1;
            const x = import_phaser.default.Math.Linear(a.x, b.x, t);
            const y = import_phaser.default.Math.Linear(a.y, b.y, t);
            this.dragGfx.fillStyle(3729663, 0.85);
            this.dragGfx.fillCircle(x, y, 4);
          }
        }
      }
      if (!this.selectedNodeId) return;
      const src = this.sim.nodes.get(this.selectedNodeId);
      if (!src) return;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 7);
      for (const target of this.sim.nodes.values()) {
        if (target.id === src.id) continue;
        const flowType = this.sim.canConnect(src.id, target.id) ?? this.sim.canConnect(target.id, src.id);
        if (flowType) {
          const col = FLOW_COLORS[flowType].glow;
          this.dragGfx.lineStyle(3.5, col, 0.55 + pulse * 0.4);
          this.dragGfx.strokeCircle(target.x, target.y, 58 + pulse * 5);
        }
      }
      if (this.isDraggingFromNode) {
        this.dragGfx.lineStyle(4, 3729663, 0.8);
        this.dragGfx.beginPath();
        this.dragGfx.moveTo(src.x, src.y);
        this.dragGfx.lineTo(this.pointerWorld.x, this.pointerWorld.y);
        this.dragGfx.strokePath();
        this.dragGfx.fillStyle(16777215, 0.9);
        this.dragGfx.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 6);
      }
    }
    renderNodes() {
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.5);
      for (const [id, nv] of this.nodeVisuals.entries()) {
        const node = this.sim.nodes.get(id);
        if (!node) continue;
        nv.ring.clear();
        nv.barBg.clear();
        nv.barFill.clear();
        const isSelected = this.selectedNodeId === id;
        if (node.kind === "intake" && node.activity > 0.05) {
          nv.sprite.rotation += 0.015 * node.activity;
        }
        const ringColor = isSelected ? 3729663 : node.warning ? 16478597 : node.acidWashTimer > 0 ? 3462041 : node.activity > 0.05 ? 2282478 : 3366021;
        nv.ring.fillStyle(399664, 0.72);
        nv.ring.fillCircle(0, 0, 54);
        nv.ring.lineStyle(isSelected ? 4 : 2.5, ringColor, isSelected ? 1 : node.warning ? 0.5 + pulse * 0.5 : 0.75);
        nv.ring.strokeCircle(0, 0, 54);
        if (node.acidWashTimer > 0) {
          for (let i = 0; i < 6; i++) {
            const ang = this.animTime * 3.5 + i * (Math.PI / 3);
            const r = 34 + Math.sin(this.animTime * 6 + i) * 10;
            nv.ring.fillStyle(7268279, 0.85);
            nv.ring.fillCircle(Math.cos(ang) * r, Math.sin(ang) * r, 4.5);
          }
        }
        let barValue = null;
        let barColor = 3729663;
        if (node.kind === "battery") {
          barValue = node.level;
          barColor = 16498468;
        } else if (node.kind === "reservoir") {
          barValue = node.level;
          barColor = 3729663;
        } else if (node.kind === "extractor") {
          barValue = node.fouling;
          barColor = node.fouling > 0.6 ? 16478597 : 12616956;
        } else if (node.kind === "city") {
          barValue = node.level;
          barColor = 3462041;
        }
        if (barValue !== null) {
          const bw = 66;
          const bh = 6;
          const bx = -bw / 2;
          const by = 52;
          nv.barBg.fillStyle(200992, 0.85);
          nv.barBg.fillRoundedRect(bx, by, bw, bh, 3);
          nv.barFill.fillStyle(barColor, 0.95);
          nv.barFill.fillRoundedRect(bx, by, Math.max(0, bw * Math.min(1, barValue)), bh, 3);
        }
        nv.readout.setText(node.readout);
        nv.readout.setColor(node.warning ? "#fb7185" : node.acidWashTimer > 0 ? "#6ee7b7" : "#38e8ff");
      }
    }
    renderSkyAtmosphere() {
      this.skyOverlayGfx.clear();
      if (!this.sim.shift.hasDayNightCycle) return;
      const darkness = Math.max(0, 1 - this.sim.sunlight) * 0.28;
      if (darkness > 0.02) {
        this.skyOverlayGfx.fillStyle(199708, darkness);
        this.skyOverlayGfx.fillRect(-400, -300, VIRTUAL_W + 800, VIRTUAL_H + 600);
      }
      if (this.sim.cloudCover > 0.1) {
        const alpha = this.sim.cloudCover * 0.24;
        this.skyOverlayGfx.fillStyle(9741240, alpha);
        for (let i = 0; i < 3; i++) {
          const cx = (this.animTime * 48 + i * 440) % (VIRTUAL_W + 300) - 150;
          const cy = 150 + i * 165;
          this.skyOverlayGfx.fillEllipse(cx, cy, 320, 120);
          this.skyOverlayGfx.fillEllipse(cx + 85, cy - 22, 220, 95);
        }
      }
    }
    strokePolyline(gfx, pts) {
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.strokePath();
    }
    samplePolyline(pts, segLengths, dist) {
      let rem = dist;
      for (let i = 0; i < segLengths.length; i++) {
        const len = segLengths[i];
        if (rem <= len || i === segLengths.length - 1) {
          const t = len > 0 ? Math.max(0, Math.min(1, rem / len)) : 0;
          return {
            x: import_phaser.default.Math.Linear(pts[i].x, pts[i + 1].x, t),
            y: import_phaser.default.Math.Linear(pts[i].y, pts[i + 1].y, t)
          };
        }
        rem -= len;
      }
      return pts[pts.length - 1];
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/levels.ts
  var CONCEPT_CARDS = {
    intro_ro: {
      id: "intro_ro",
      glossaryTerm: "Reverse Osmosis (RO)",
      title: "Welcome to Solar Brine Router!",
      body: "Hi! I'm Mentor Maya. Our coastal city needs fresh drinking water, and the ocean is right beside us! Reverse Osmosis (RO) pushes seawater through a super-fine membrane\u2014like a microscopic coffee filter\u2014that lets pure water pass through while catching the salt.",
      realWorldFact: "Real desalination plants use spiral-wound membranes with pores 100,000 times smaller than a human hair to separate salt ions from drinking water."
    },
    solar_battery: {
      id: "solar_battery",
      glossaryTerm: "Solar & Battery Buffer",
      title: "Cloud Cover & Battery Buffers",
      body: "Solar panels make clean, cheap electricity when the sun shines, but clouds can pass overhead! Connecting a Battery Buffer stores extra sunny power and automatically releases it during clouds so your RO pumps never sputter.",
      realWorldFact: "Coastal solar-desalination plants pair photovoltaic arrays with lithium-iron-phosphate battery banks to smooth out sudden cloud shadows."
    },
    hilltop_reservoir: {
      id: "hilltop_reservoir",
      glossaryTerm: "Hilltop Water Reservoir",
      title: "Store Water Uphill for Nighttime!",
      body: "When night falls, solar panels stop making power. Instead of burning fossil fuels at night, pump extra fresh water UP to the Hilltop Reservoir during sunny hours! At night, gravity naturally feeds stored water downhill to the city.",
      realWorldFact: 'Using elevated water tanks as "water batteries" is much cheaper than storing giant amounts of electricity\u2014gravity delivers water for free!'
    },
    brine_mining: {
      id: "brine_mining",
      glossaryTerm: "Brine-Mineral Extraction",
      title: "Zero-Harm Coastal Water & Brine Mining",
      body: 'Leftover seawater after desalination is extra-salty "brine." Dumping concentrated brine into the ocean can suffocate coastal seagrass beds! Route your RO brine into the Brine-Mineral Extractor instead: it pulls out valuable Magnesium (Mg) and Lithium (Li) while keeping seagrass 100% healthy!',
      realWorldFact: "Seawater brine contains dissolved lithium (for clean-energy batteries) and magnesium (for lightweight metals). Mining brine turns waste into treasure!"
    },
    acid_wash: {
      id: "acid_wash",
      glossaryTerm: "Gentle Acid Wash Cycle",
      title: "Keeping Filters Clear with Acid Wash",
      body: "As minerals crystallize inside the Brine Extractor, chalky scale slowly builds up on the filters\u2014just like hard-water spots on a kettle. When Filter Scale climbs above 50%, tap the Acid Wash button to run a gentle flush and restore full flow!",
      realWorldFact: 'Real desalination engineers run mild citric-acid "Clean-In-Place" (CIP) cycles to dissolve mineral scale safely without harming membranes.'
    },
    pressure_recovery: {
      id: "pressure_recovery",
      glossaryTerm: "Pressure-Recovery Exchanger",
      title: "Recycle Pressure to Save Energy!",
      body: "High-pressure brine leaving an RO membrane still carries huge hydraulic energy. Connect a Pressure-Recovery Exchanger to recycle that pressure back into incoming seawater\u2014cutting power use in half! Use the bottom slider to tune recovery (around 75\u201385% is the sweet spot).",
      realWorldFact: "Modern rotary pressure exchangers recover up to 96% of brine pressure energy, making seawater desalination over 50% more energy-efficient than 30 years ago!"
    }
  };
  function getConnectionFlowType(fromKind, toKind) {
    if (fromKind === "solar" && (toKind === "ro" || toKind === "battery" || toKind === "extractor")) {
      return "power";
    }
    if (fromKind === "battery" && (toKind === "ro" || toKind === "extractor")) {
      return "power";
    }
    if (fromKind === "intake" && toKind === "ro") {
      return "seawater";
    }
    if (fromKind === "ro" && (toKind === "city" || toKind === "reservoir")) {
      return "fresh";
    }
    if (fromKind === "reservoir" && toKind === "city") {
      return "fresh";
    }
    if (fromKind === "ro" && toKind === "extractor") {
      return "brine";
    }
    if (fromKind === "ro" && toKind === "exchanger") {
      return "pressure";
    }
    if (fromKind === "exchanger" && toKind === "ro") {
      return "pressure";
    }
    return null;
  }
  var SHIFTS = [
    {
      index: 0,
      number: 1,
      name: "First Clean Gallon",
      subtitle: "Guided Dry Run: Power and pipe your first Reverse-Osmosis loop.",
      nodes: [
        { id: "intake1", kind: "intake", label: "Seawater Intake", x: 350, y: 400 },
        { id: "solar1", kind: "solar", label: "Solar Array", x: 640, y: 222 },
        { id: "ro1", kind: "ro", label: "RO Membrane", x: 640, y: 400 },
        { id: "city1", kind: "city", label: "City Water Hub", x: 985, y: 400 }
      ],
      waterGoal: 60,
      mineralGoal: 0,
      minSeagrass: 80,
      hasDayNightCycle: false,
      brineDamagesSeagrass: false,
      hasExchangerControl: false,
      hasAcidWashControl: false,
      dayDurationSeconds: 70,
      cityDemandRate: 2.2,
      introConcepts: ["intro_ro"],
      tutorialSteps: [
        {
          id: "step_solar_ro",
          promptHtml: "<strong>Step 1 of 4:</strong> Click or drag from <strong>Solar Array</strong> to <strong>RO Membrane</strong> to supply clean power.",
          highlightFrom: "solar1",
          highlightTo: "ro1",
          check: "connect"
        },
        {
          id: "step_intake_ro",
          promptHtml: "<strong>Step 2 of 4:</strong> Connect <strong>Seawater Intake</strong> to <strong>RO Membrane</strong> to pump ocean water in.",
          highlightFrom: "intake1",
          highlightTo: "ro1",
          check: "connect"
        },
        {
          id: "step_ro_city",
          promptHtml: "<strong>Step 3 of 4:</strong> Connect <strong>RO Membrane</strong> to <strong>City Water Hub</strong> to deliver fresh drinking water!",
          highlightFrom: "ro1",
          highlightTo: "city1",
          check: "connect"
        },
        {
          id: "step_deliver_water",
          promptHtml: "<strong>Step 4 of 4:</strong> Awesome! Watch pure water pulse to the city until you reach <strong>60 gal</strong>!",
          check: "water",
          targetValue: 60
        }
      ]
    },
    {
      index: 1,
      number: 2,
      name: "Sun, Clouds & Gravity",
      subtitle: "Buffer cloud cover with batteries and store daytime water uphill for nightfall.",
      nodes: [
        { id: "intake1", kind: "intake", label: "Seawater Intake", x: 335, y: 405 },
        { id: "solar1", kind: "solar", label: "Solar Array", x: 525, y: 185 },
        { id: "battery1", kind: "battery", label: "Battery Buffer", x: 725, y: 185 },
        { id: "ro1", kind: "ro", label: "RO Membrane", x: 625, y: 405 },
        { id: "reservoir1", kind: "reservoir", label: "Hilltop Reservoir", x: 960, y: 205 },
        { id: "city1", kind: "city", label: "City Water Hub", x: 1005, y: 445 }
      ],
      initialConnections: [
        ["intake1", "ro1"],
        ["solar1", "ro1"],
        ["ro1", "city1"]
      ],
      waterGoal: 120,
      mineralGoal: 0,
      minSeagrass: 80,
      hasDayNightCycle: true,
      brineDamagesSeagrass: false,
      hasExchangerControl: false,
      hasAcidWashControl: false,
      dayDurationSeconds: 56,
      cityDemandRate: 2.6,
      introConcepts: ["solar_battery", "hilltop_reservoir"],
      tutorialSteps: [
        {
          id: "step_solar_bat",
          promptHtml: "<strong>Tip:</strong> Connect <strong>Solar Array \u2192 Battery Buffer</strong> and <strong>Battery Buffer \u2192 RO Membrane</strong> for cloud backup!",
          highlightFrom: "solar1",
          highlightTo: "battery1",
          check: "connect"
        },
        {
          id: "step_ro_res",
          promptHtml: "<strong>Gravity Storage:</strong> Route <strong>RO Membrane \u2192 Hilltop Reservoir</strong> and <strong>Hilltop Reservoir \u2192 City Water Hub</strong> for nighttime water!",
          highlightFrom: "ro1",
          highlightTo: "reservoir1",
          check: "connect"
        }
      ]
    },
    {
      index: 2,
      number: 3,
      name: "Salt to Treasure",
      subtitle: "Mine Magnesium & Lithium from brine and run Acid Wash cycles to protect seagrass.",
      nodes: [
        { id: "intake1", kind: "intake", label: "Seawater Intake", x: 325, y: 380 },
        { id: "solar1", kind: "solar", label: "Solar Array", x: 505, y: 175 },
        { id: "battery1", kind: "battery", label: "Battery Buffer", x: 695, y: 175 },
        { id: "ro1", kind: "ro", label: "RO Membrane", x: 605, y: 380 },
        { id: "extractor1", kind: "extractor", label: "Brine Extractor", x: 605, y: 565 },
        { id: "reservoir1", kind: "reservoir", label: "Hilltop Reservoir", x: 960, y: 195 },
        { id: "city1", kind: "city", label: "City Water Hub", x: 1010, y: 420 }
      ],
      initialConnections: [
        ["intake1", "ro1"],
        ["solar1", "ro1"],
        ["solar1", "battery1"],
        ["battery1", "ro1"],
        ["ro1", "reservoir1"],
        ["reservoir1", "city1"],
        ["ro1", "city1"]
      ],
      waterGoal: 140,
      mineralGoal: 40,
      minSeagrass: 85,
      hasDayNightCycle: true,
      brineDamagesSeagrass: true,
      hasExchangerControl: false,
      hasAcidWashControl: true,
      dayDurationSeconds: 60,
      cityDemandRate: 2.8,
      introConcepts: ["brine_mining", "acid_wash"],
      tutorialSteps: [
        {
          id: "step_ro_ext",
          promptHtml: "<strong>Protect Seagrass!</strong> Connect <strong>RO Membrane \u2192 Brine Extractor</strong> to stop salty brine discharge and mine Mg &amp; Li!",
          highlightFrom: "ro1",
          highlightTo: "extractor1",
          check: "connect"
        },
        {
          id: "step_power_ext",
          promptHtml: "<strong>Power the Refinery:</strong> Connect <strong>Battery Buffer</strong> or <strong>Solar Array</strong> to <strong>Brine Extractor</strong>, and use <strong>Acid Wash</strong> when scale rises!",
          highlightFrom: "battery1",
          highlightTo: "extractor1",
          check: "connect"
        }
      ]
    },
    {
      index: 3,
      number: 4,
      name: "Master Water-Energy Nexus",
      subtitle: "Tune Pressure-Recovery Exchangers to achieve high-efficiency, zero-harm coastal water.",
      nodes: [
        { id: "intake1", kind: "intake", label: "Seawater Intake", x: 315, y: 385 },
        { id: "solar1", kind: "solar", label: "Solar Array", x: 485, y: 168 },
        { id: "battery1", kind: "battery", label: "Battery Buffer", x: 685, y: 168 },
        { id: "exchanger1", kind: "exchanger", label: "Pressure Exchanger", x: 470, y: 555 },
        { id: "ro1", kind: "ro", label: "RO Membrane", x: 605, y: 375 },
        { id: "extractor1", kind: "extractor", label: "Brine Extractor", x: 755, y: 555 },
        { id: "reservoir1", kind: "reservoir", label: "Hilltop Reservoir", x: 965, y: 185 },
        { id: "city1", kind: "city", label: "City Water Hub", x: 1020, y: 415 }
      ],
      initialConnections: [
        ["intake1", "ro1"],
        ["solar1", "battery1"],
        ["battery1", "ro1"],
        ["ro1", "reservoir1"],
        ["reservoir1", "city1"],
        ["ro1", "city1"],
        ["ro1", "extractor1"],
        ["battery1", "extractor1"]
      ],
      waterGoal: 200,
      mineralGoal: 70,
      minSeagrass: 90,
      hasDayNightCycle: true,
      brineDamagesSeagrass: true,
      hasExchangerControl: true,
      hasAcidWashControl: true,
      dayDurationSeconds: 64,
      cityDemandRate: 3.1,
      introConcepts: ["pressure_recovery"],
      tutorialSteps: [
        {
          id: "step_ro_exch",
          promptHtml: "<strong>Energy Saver:</strong> Connect <strong>RO Membrane \u2192 Pressure Exchanger</strong> and tune the <strong>Pressure Recovery</strong> slider at the bottom!",
          highlightFrom: "ro1",
          highlightTo: "exchanger1",
          check: "connect"
        }
      ]
    }
  ];

  // src/sim.ts
  var DesalSimulation = class extends eventemitter3_default {
    screen = "title";
    shiftIndex = 0;
    shift = SHIFTS[0];
    nodes = /* @__PURE__ */ new Map();
    connections = [];
    score = 0;
    waterDelivered = 0;
    mineralsMined = 0;
    seagrassHealth = 100;
    dayProgress = 0.28;
    // starts around 09:00 sunny morning
    sunlight = 1;
    cloudCover = 0;
    skyState = "sunny";
    pressureRecovery = 75;
    // 30..95%
    brineDischarging = false;
    speedMultiplier = 1;
    toolMode = "connect";
    paused = false;
    modalPaused = false;
    tutorialStepIndex = 0;
    wonShift = false;
    lostShift = false;
    failReason = "";
    unlockedConcepts = /* @__PURE__ */ new Set(["intro_ro"]);
    seenConcepts = /* @__PURE__ */ new Set();
    mineralChimeAccumulator = 0;
    warningCooldown = 0;
    foulingWarningSent = false;
    constructor() {
      super();
      this.loadShift(0, false);
    }
    startFromTitle() {
      this.screen = "playing";
      this.loadShift(0, true);
    }
    loadShift(index, triggerConcepts = true) {
      const clamped = Math.max(0, Math.min(SHIFTS.length - 1, index));
      this.shiftIndex = clamped;
      this.shift = SHIFTS[clamped];
      this.nodes.clear();
      for (const cfg of this.shift.nodes) {
        this.nodes.set(cfg.id, {
          ...cfg,
          level: cfg.kind === "battery" ? 0.55 : cfg.kind === "reservoir" ? 0.25 : 0,
          activity: 0,
          fouling: 0,
          acidWashTimer: 0,
          readout: "",
          warning: false
        });
      }
      this.connections = [];
      if (this.shift.initialConnections) {
        for (const [fromId, toId] of this.shift.initialConnections) {
          this.connect(fromId, toId, true);
        }
      }
      this.waterDelivered = 0;
      this.mineralsMined = 0;
      this.seagrassHealth = 100;
      this.dayProgress = 0.26;
      this.sunlight = 1;
      this.cloudCover = 0;
      this.skyState = "sunny";
      this.brineDischarging = false;
      this.tutorialStepIndex = 0;
      this.wonShift = false;
      this.lostShift = false;
      this.failReason = "";
      this.mineralChimeAccumulator = 0;
      this.warningCooldown = 0;
      this.foulingWarningSent = false;
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
      this.emit("shiftLoaded", this.shift);
      if (triggerConcepts && this.screen === "playing") {
        for (const cid of this.shift.introConcepts) {
          this.unlockAndShowConcept(cid);
        }
      }
    }
    unlockAndShowConcept(conceptId) {
      this.unlockedConcepts.add(conceptId);
      if (!this.seenConcepts.has(conceptId) && CONCEPT_CARDS[conceptId]) {
        this.seenConcepts.add(conceptId);
        this.emit("concept", CONCEPT_CARDS[conceptId]);
      }
    }
    canConnect(fromId, toId) {
      if (fromId === toId) return null;
      const from = this.nodes.get(fromId);
      const to = this.nodes.get(toId);
      if (!from || !to) return null;
      if (this.connections.some((c) => c.from === fromId && c.to === toId)) return null;
      if (from.kind === "ro" && to.kind === "exchanger" || from.kind === "exchanger" && to.kind === "ro") {
        if (this.connections.some(
          (c) => c.from === fromId && c.to === toId || c.from === toId && c.to === fromId
        )) {
          return null;
        }
      }
      return getConnectionFlowType(from.kind, to.kind);
    }
    connect(fromId, toId, silent = false) {
      const flowType = this.canConnect(fromId, toId);
      if (!flowType) {
        const revType = this.canConnect(toId, fromId);
        if (revType) {
          return this.connect(toId, fromId, silent);
        }
        return false;
      }
      const conn = {
        id: `${fromId}->${toId}`,
        from: fromId,
        to: toId,
        flowType,
        flowRate: 0
      };
      this.connections.push(conn);
      this.checkTutorialProgress();
      if (!silent) {
        this.emit("connected", conn);
      }
      return true;
    }
    disconnect(fromId, toId) {
      const idx = this.connections.findIndex(
        (c) => c.from === fromId && c.to === toId || c.from === toId && c.to === fromId
      );
      if (idx === -1) return false;
      const [removed] = this.connections.splice(idx, 1);
      this.emit("disconnected", removed);
      return true;
    }
    disconnectById(connId) {
      const idx = this.connections.findIndex((c) => c.id === connId);
      if (idx === -1) return false;
      const [removed] = this.connections.splice(idx, 1);
      this.emit("disconnected", removed);
      return true;
    }
    hasConnection(a, b) {
      return this.connections.some(
        (c) => c.from === a && c.to === b || c.from === b && c.to === a
      );
    }
    setPressureRecovery(pct) {
      this.pressureRecovery = Math.max(30, Math.min(95, Math.round(pct)));
    }
    triggerAcidWash() {
      let triggered = false;
      for (const node of this.nodes.values()) {
        if (node.kind === "extractor" && node.acidWashTimer <= 0 && node.fouling > 0.05) {
          node.acidWashTimer = 3;
          triggered = true;
        }
      }
      if (triggered) {
        this.foulingWarningSent = false;
        this.emit("acidWash");
      }
      return triggered;
    }
    getExtractorFoulingPct() {
      for (const node of this.nodes.values()) {
        if (node.kind === "extractor") {
          return Math.round(node.fouling * 100);
        }
      }
      return 0;
    }
    isAcidWashing() {
      for (const node of this.nodes.values()) {
        if (node.kind === "extractor" && node.acidWashTimer > 0) {
          return true;
        }
      }
      return false;
    }
    getActiveTutorialStep() {
      const steps = this.shift.tutorialSteps;
      if (!steps || this.tutorialStepIndex >= steps.length) return null;
      return steps[this.tutorialStepIndex];
    }
    checkTutorialProgress() {
      const steps = this.shift.tutorialSteps;
      if (!steps) return;
      while (this.tutorialStepIndex < steps.length) {
        const step = steps[this.tutorialStepIndex];
        if (step.check === "connect" && step.highlightFrom && step.highlightTo) {
          if (this.hasConnection(step.highlightFrom, step.highlightTo)) {
            this.tutorialStepIndex++;
            continue;
          }
        } else if (step.check === "water" && step.targetValue !== void 0) {
          if (this.waterDelivered >= step.targetValue) {
            this.tutorialStepIndex++;
            continue;
          }
        }
        break;
      }
    }
    step(rawDt) {
      if (this.screen !== "playing" || this.paused || this.modalPaused || this.wonShift || this.lostShift) {
        return;
      }
      const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
      if (this.warningCooldown > 0) {
        this.warningCooldown = Math.max(0, this.warningCooldown - dt);
      }
      if (this.shift.hasDayNightCycle) {
        this.dayProgress = (this.dayProgress + dt / this.shift.dayDurationSeconds) % 1;
        const solarAngle = Math.sin(this.dayProgress * Math.PI * 2 - Math.PI / 2);
        const baseSun = Math.max(0, Math.min(1, (solarAngle + 0.18) / 1.05));
        const cloudWave1 = Math.exp(-Math.pow((this.dayProgress - 0.39) / 0.045, 2));
        const cloudWave2 = Math.exp(-Math.pow((this.dayProgress - 0.62) / 0.05, 2));
        this.cloudCover = Math.min(0.72, (cloudWave1 * 0.68 + cloudWave2 * 0.64) * (baseSun > 0.15 ? 1 : 0));
        this.sunlight = Math.max(0, baseSun * (1 - this.cloudCover));
        if (baseSun < 0.08) {
          this.skyState = "night";
        } else if (baseSun < 0.38) {
          this.skyState = "dusk";
        } else if (this.cloudCover > 0.25) {
          this.skyState = "cloudy";
        } else {
          this.skyState = "sunny";
        }
      } else {
        this.dayProgress = 0.38;
        this.sunlight = 1;
        this.cloudCover = 0;
        this.skyState = "sunny";
      }
      for (const c of this.connections) {
        c.flowRate = 0;
      }
      for (const n of this.nodes.values()) {
        n.activity = 0;
        n.warning = false;
      }
      const solarNodes = [...this.nodes.values()].filter((n) => n.kind === "solar");
      const batteryNodes = [...this.nodes.values()].filter((n) => n.kind === "battery");
      const roNodes = [...this.nodes.values()].filter((n) => n.kind === "ro");
      const extractorNodes = [...this.nodes.values()].filter((n) => n.kind === "extractor");
      const exchangerNodes = [...this.nodes.values()].filter((n) => n.kind === "exchanger");
      const reservoirNodes = [...this.nodes.values()].filter((n) => n.kind === "reservoir");
      const cityNodes = [...this.nodes.values()].filter((n) => n.kind === "city");
      const roPowerFactor = /* @__PURE__ */ new Map();
      for (const ro of roNodes) {
        const exConn = this.connections.find(
          (c) => c.flowType === "pressure" && (c.from === ro.id && this.nodes.get(c.to)?.kind === "exchanger" || c.to === ro.id && this.nodes.get(c.from)?.kind === "exchanger")
        );
        if (exConn) {
          const eff = this.pressureRecovery / 100 * 0.58;
          roPowerFactor.set(ro.id, Math.max(0.42, 1 - eff));
        } else {
          roPowerFactor.set(ro.id, 1);
        }
      }
      const solarSupply = /* @__PURE__ */ new Map();
      for (const s of solarNodes) {
        const out = this.sunlight * 1.35;
        solarSupply.set(s.id, out);
        s.activity = this.sunlight;
        s.readout = `${Math.round(this.sunlight * 100)}% SUN`;
      }
      const powerReceived = /* @__PURE__ */ new Map();
      const powerDemand = /* @__PURE__ */ new Map();
      for (const ro of roNodes) {
        const hasIntake = this.connections.some(
          (c) => c.flowType === "seawater" && c.to === ro.id
        );
        const demand = hasIntake ? 1 * (roPowerFactor.get(ro.id) ?? 1) : 0.15;
        powerDemand.set(ro.id, demand);
        powerReceived.set(ro.id, 0);
      }
      for (const ext of extractorNodes) {
        const hasBrine = this.connections.some((c) => c.flowType === "brine" && c.to === ext.id);
        const demand = hasBrine ? 0.45 : 0.08;
        powerDemand.set(ext.id, demand);
        powerReceived.set(ext.id, 0);
      }
      for (const s of solarNodes) {
        let avail = solarSupply.get(s.id) ?? 0;
        const consumerConns = this.connections.filter(
          (c) => c.from === s.id && c.flowType === "power" && this.nodes.get(c.to)?.kind !== "battery"
        );
        for (const c of consumerConns) {
          const needed = Math.max(0, (powerDemand.get(c.to) ?? 0) - (powerReceived.get(c.to) ?? 0));
          const send = Math.min(avail, needed);
          if (send > 0) {
            powerReceived.set(c.to, (powerReceived.get(c.to) ?? 0) + send);
            avail -= send;
            c.flowRate = Math.min(1, send / 0.8);
          }
        }
        const batConns = this.connections.filter(
          (c) => c.from === s.id && c.flowType === "power" && this.nodes.get(c.to)?.kind === "battery"
        );
        if (batConns.length > 0 && avail > 0.01) {
          const perBat = avail / batConns.length;
          for (const c of batConns) {
            const bat = this.nodes.get(c.to);
            if (bat && bat.level < 1) {
              const charge = Math.min(1 - bat.level, perBat * 0.24 * dt);
              bat.level = Math.min(1, bat.level + charge);
              c.flowRate = Math.min(1, perBat / 0.6);
              bat.activity = Math.max(bat.activity, c.flowRate);
            }
          }
        }
      }
      for (const bat of batteryNodes) {
        const outConns = this.connections.filter(
          (c) => c.from === bat.id && c.flowType === "power"
        );
        for (const c of outConns) {
          const needed = Math.max(0, (powerDemand.get(c.to) ?? 0) - (powerReceived.get(c.to) ?? 0));
          if (needed > 0.01 && bat.level > 0.01) {
            const maxDeliver = Math.min(needed, bat.level / (0.14 * dt));
            const drain = maxDeliver * 0.14 * dt;
            bat.level = Math.max(0, bat.level - drain);
            powerReceived.set(c.to, (powerReceived.get(c.to) ?? 0) + maxDeliver);
            c.flowRate = Math.min(1, maxDeliver / 0.7);
            bat.activity = Math.max(bat.activity, c.flowRate);
          }
        }
        bat.readout = `${Math.round(bat.level * 100)}% CHG`;
        if (bat.level < 0.15) {
          bat.warning = true;
        }
      }
      this.brineDischarging = false;
      for (const ro of roNodes) {
        const intakeConns = this.connections.filter(
          (c) => c.flowType === "seawater" && c.to === ro.id
        );
        const hasSeawater = intakeConns.length > 0;
        const demand = Math.max(0.01, powerDemand.get(ro.id) ?? 1);
        const recv = powerReceived.get(ro.id) ?? 0;
        const powerRatio = Math.min(1, recv / demand);
        const exConn = this.connections.find(
          (c) => c.flowType === "pressure" && (c.from === ro.id && this.nodes.get(c.to)?.kind === "exchanger" || c.to === ro.id && this.nodes.get(c.from)?.kind === "exchanger")
        );
        let productionRate = 0;
        if (hasSeawater && powerRatio > 0.05) {
          productionRate = powerRatio;
          for (const ic of intakeConns) {
            ic.flowRate = productionRate;
            const intakeNode = this.nodes.get(ic.from);
            if (intakeNode) {
              intakeNode.activity = productionRate;
              intakeNode.readout = `${Math.round(productionRate * 100)}% PUMP`;
            }
          }
          if (exConn) {
            exConn.flowRate = productionRate * (this.pressureRecovery / 100);
            const exNode = this.nodes.get(exConn.from)?.kind === "exchanger" ? this.nodes.get(exConn.from) : this.nodes.get(exConn.to);
            if (exNode) {
              exNode.activity = exConn.flowRate;
              exNode.readout = `${this.pressureRecovery}% REC`;
            }
          }
        } else {
          for (const ic of intakeConns) {
            const intakeNode = this.nodes.get(ic.from);
            if (intakeNode) intakeNode.readout = "STANDBY";
          }
        }
        ro.activity = productionRate;
        const galPerSec = productionRate * 7.8;
        ro.readout = productionRate > 0.05 ? `${galPerSec.toFixed(1)} gal/s` : "NO POWER";
        if (hasSeawater && powerRatio < 0.25 && this.sunlight > 0.2) {
          ro.warning = true;
        }
        const freshConns = this.connections.filter(
          (c) => c.from === ro.id && c.flowType === "fresh"
        );
        const cityConns = freshConns.filter((c) => this.nodes.get(c.to)?.kind === "city");
        const resConns = freshConns.filter((c) => this.nodes.get(c.to)?.kind === "reservoir");
        if (galPerSec > 0.01 && freshConns.length > 0) {
          let remainingGal = galPerSec * dt;
          if (cityConns.length > 0) {
            const toCityRatio = resConns.length > 0 ? 0.62 : 1;
            const cityGal = remainingGal * toCityRatio;
            remainingGal -= cityGal;
            this.waterDelivered += cityGal;
            this.score += cityGal * 2;
            for (const cc of cityConns) {
              cc.flowRate = Math.min(1, productionRate * toCityRatio * 1.25);
              const city = this.nodes.get(cc.to);
              if (city) city.activity = Math.max(city.activity, cc.flowRate);
            }
          }
          if (resConns.length > 0 && remainingGal > 0) {
            const perRes = remainingGal / resConns.length;
            for (const rc of resConns) {
              const res = this.nodes.get(rc.to);
              if (res && res.level < 1) {
                res.level = Math.min(1, res.level + perRes / 42);
                rc.flowRate = Math.min(1, productionRate * 0.9);
                res.activity = Math.max(res.activity, rc.flowRate);
              } else if (res && cityConns.length > 0) {
                this.waterDelivered += perRes;
                this.score += perRes * 2;
              }
            }
          }
        }
        if (productionRate > 0.08) {
          const brineConns = this.connections.filter(
            (c) => c.from === ro.id && c.flowType === "brine"
          );
          let brineHandled = 0;
          for (const bc of brineConns) {
            const ext = this.nodes.get(bc.to);
            if (!ext) continue;
            if (ext.acidWashTimer > 0) {
              ext.acidWashTimer = Math.max(0, ext.acidWashTimer - dt);
              ext.fouling = Math.max(0, ext.fouling - 0.55 * dt);
              ext.activity = 0.5;
              ext.readout = "ACID WASH";
              bc.flowRate = 0.35;
              brineHandled = 1;
              continue;
            }
            const extDemand = Math.max(0.01, powerDemand.get(ext.id) ?? 0.45);
            const extPower = Math.min(1, (powerReceived.get(ext.id) ?? 0) / extDemand);
            const filterOpen = Math.max(0.15, 1 - ext.fouling * 0.85);
            const efficiency = extPower * filterOpen;
            if (efficiency > 0.1) {
              brineHandled = Math.max(brineHandled, Math.min(1, efficiency * 1.15));
              bc.flowRate = productionRate * efficiency;
              ext.activity = bc.flowRate;
              const mined = productionRate * efficiency * 2.6 * dt;
              this.mineralsMined += mined;
              this.score += mined * 6;
              this.mineralChimeAccumulator += mined;
              if (this.mineralChimeAccumulator >= 6.5) {
                this.mineralChimeAccumulator = 0;
                this.emit("mineralChime");
              }
              const highPressurePenalty = this.pressureRecovery > 88 ? 1.55 : 1;
              ext.fouling = Math.min(1, ext.fouling + 0.036 * productionRate * highPressurePenalty * dt);
              ext.readout = ext.fouling > 0.6 ? `CLOG ${Math.round(ext.fouling * 100)}%` : `${Math.round(efficiency * 100)}% MINE`;
              if (ext.fouling > 0.6) {
                ext.warning = true;
                if (!this.foulingWarningSent && this.warningCooldown <= 0) {
                  this.foulingWarningSent = true;
                  this.warningCooldown = 6;
                  this.emit("warning", "Filter scale high! Run Acid Wash.");
                }
              }
            } else {
              ext.readout = "NO POWER";
              ext.warning = true;
            }
          }
          if (this.shift.brineDamagesSeagrass && brineHandled < 0.72) {
            this.brineDischarging = true;
            const harm = (1 - brineHandled) * productionRate * 6.5 * dt;
            this.seagrassHealth = Math.max(0, this.seagrassHealth - harm);
            if (this.warningCooldown <= 0) {
              this.warningCooldown = 5.5;
              this.emit("warning", "Salty brine is harming coastal seagrass!");
            }
          }
        }
      }
      for (const ext of extractorNodes) {
        if (ext.acidWashTimer > 0 && ext.activity === 0) {
          ext.acidWashTimer = Math.max(0, ext.acidWashTimer - dt);
          ext.fouling = Math.max(0, ext.fouling - 0.55 * dt);
          ext.readout = "ACID WASH";
        } else if (!ext.readout) {
          ext.readout = ext.fouling > 0.5 ? `SCALE ${Math.round(ext.fouling * 100)}%` : "READY";
        }
      }
      for (const ex of exchangerNodes) {
        if (!ex.readout) {
          ex.readout = `${this.pressureRecovery}% SET`;
        }
      }
      for (const res of reservoirNodes) {
        const outConns = this.connections.filter(
          (c) => c.from === res.id && c.flowType === "fresh" && this.nodes.get(c.to)?.kind === "city"
        );
        if (outConns.length > 0 && res.level > 0.01) {
          const gravityFactor = this.sunlight < 0.45 ? 1 : 0.35;
          const releaseGal = Math.min(res.level * 42, 4.6 * gravityFactor * dt);
          if (releaseGal > 1e-3) {
            res.level = Math.max(0, res.level - releaseGal / 42);
            this.waterDelivered += releaseGal;
            this.score += releaseGal * 2.2;
            for (const oc of outConns) {
              oc.flowRate = Math.min(1, gravityFactor * 0.95);
              const city = this.nodes.get(oc.to);
              if (city) city.activity = Math.max(city.activity, oc.flowRate);
            }
            res.activity = Math.max(res.activity, gravityFactor * 0.8);
          }
        }
        res.readout = `${Math.round(res.level * 100)}% FULL`;
      }
      if (!this.brineDischarging && this.seagrassHealth < 100) {
        this.seagrassHealth = Math.min(100, this.seagrassHealth + 1.8 * dt);
      }
      for (const city of cityNodes) {
        const pct = Math.min(100, Math.round(this.waterDelivered / this.shift.waterGoal * 100));
        city.level = pct / 100;
        city.readout = `${pct}% GOAL`;
      }
      for (const n of this.nodes.values()) {
        if (n.kind === "intake" && !n.readout) {
          n.readout = "READY";
        }
      }
      this.checkTutorialProgress();
      if (this.seagrassHealth <= 10) {
        this.lostShift = true;
        this.failReason = "Too much concentrated brine reached the coastal seagrass beds. Route RO brine into the Brine-Mineral Extractor and run Acid Wash cycles when filters clog!";
        this.screen = "gameover";
        this.emit("shiftEnd", false, this.failReason);
        return;
      }
      const metWater = this.waterDelivered >= this.shift.waterGoal;
      const metMinerals = this.mineralsMined >= this.shift.mineralGoal;
      const metSeagrass = this.seagrassHealth >= this.shift.minSeagrass;
      if (metWater && metMinerals && metSeagrass) {
        this.wonShift = true;
        this.score += Math.round(this.seagrassHealth * 5);
        this.emit("shiftEnd", true, "Zero-harm coastal water achieved!");
      }
    }
    getTimeOfDayLabel() {
      const totalHours = this.dayProgress * 24 % 24;
      const hh = Math.floor(totalHours);
      const mm = Math.floor((totalHours - hh) * 60);
      return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    }
    getSnapshot() {
      const ro = [...this.nodes.values()].find((n) => n.kind === "ro");
      return {
        screen: this.screen,
        shiftIndex: this.shiftIndex,
        shiftNumber: this.shift.number,
        shiftName: this.shift.name,
        score: Math.round(this.score),
        lives: Math.max(0, Math.ceil(this.seagrassHealth / 25)),
        waterDelivered: Math.round(this.waterDelivered),
        waterGoal: this.shift.waterGoal,
        mineralsMined: Math.round(this.mineralsMined),
        mineralGoal: this.shift.mineralGoal,
        seagrassHealth: Math.round(this.seagrassHealth),
        sunlight: Number(this.sunlight.toFixed(2)),
        cloudCover: Number(this.cloudCover.toFixed(2)),
        dayProgress: Number(this.dayProgress.toFixed(3)),
        timeOfDayLabel: this.getTimeOfDayLabel(),
        skyState: this.skyState,
        pressureRecovery: this.pressureRecovery,
        extractorFouling: this.getExtractorFoulingPct(),
        acidWashing: this.isAcidWashing(),
        brineDischarging: this.brineDischarging,
        speedMultiplier: this.speedMultiplier,
        toolMode: this.toolMode,
        tutorialStepIndex: this.tutorialStepIndex,
        wonShift: this.wonShift,
        lostShift: this.lostShift,
        failReason: this.failReason,
        player: {
          x: ro ? ro.x : 640,
          y: ro ? ro.y : 390,
          connections: this.connections.length
        }
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    audio;
    conceptQueue = [];
    activeConcept = null;
    ready = false;
    // Cached DOM references
    titleOverlay;
    uiRoot;
    btnStart;
    hudShiftLabel;
    hudShiftName;
    hudWaterVal;
    hudWaterBar;
    hudSeagrassVal;
    hudSeagrassBar;
    hudMineralsPill;
    hudMineralsVal;
    hudMineralsBar;
    hudSkyIcon;
    hudSkyLabel;
    hudSunVal;
    tutorialBanner;
    tutorialText;
    btnConnect;
    btnRemove;
    btnSpeed;
    btnReset;
    btnGuide;
    btnMute;
    panelExchanger;
    sliderRecovery;
    hudRecoveryVal;
    panelAcidWash;
    hudFoulingVal;
    hudFoulingBar;
    btnAcidWash;
    mentorBackdrop;
    mentorTitle;
    mentorBody;
    mentorFact;
    btnMentorOk;
    guideBackdrop;
    glossaryList;
    btnGuideClose;
    summaryBackdrop;
    summaryTag;
    summaryTitle;
    summaryBody;
    summaryWater;
    summarySeagrass;
    summaryMinerals;
    btnSummaryReplay;
    btnSummaryNext;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.titleOverlay = document.getElementById("title-overlay");
      this.uiRoot = document.getElementById("ui-root");
      this.btnStart = document.getElementById("btn-start-game");
      this.hudShiftLabel = document.getElementById("hud-shift-label");
      this.hudShiftName = document.getElementById("hud-shift-name");
      this.hudWaterVal = document.getElementById("hud-water-val");
      this.hudWaterBar = document.getElementById("hud-water-bar");
      this.hudSeagrassVal = document.getElementById("hud-seagrass-val");
      this.hudSeagrassBar = document.getElementById("hud-seagrass-bar");
      this.hudMineralsPill = document.getElementById("hud-minerals-pill");
      this.hudMineralsVal = document.getElementById("hud-minerals-val");
      this.hudMineralsBar = document.getElementById("hud-minerals-bar");
      this.hudSkyIcon = document.getElementById("hud-sky-icon");
      this.hudSkyLabel = document.getElementById("hud-sky-label");
      this.hudSunVal = document.getElementById("hud-sun-val");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutorialText = document.getElementById("tutorial-text");
      this.btnConnect = document.getElementById("btn-tool-connect");
      this.btnRemove = document.getElementById("btn-tool-remove");
      this.btnSpeed = document.getElementById("btn-speed");
      this.btnReset = document.getElementById("btn-reset-shift");
      this.btnGuide = document.getElementById("btn-guide");
      this.btnMute = document.getElementById("btn-mute");
      this.panelExchanger = document.getElementById("panel-exchanger");
      this.sliderRecovery = document.getElementById("slider-recovery");
      this.hudRecoveryVal = document.getElementById("hud-recovery-val");
      this.panelAcidWash = document.getElementById("panel-acid-wash");
      this.hudFoulingVal = document.getElementById("hud-fouling-val");
      this.hudFoulingBar = document.getElementById("hud-fouling-bar");
      this.btnAcidWash = document.getElementById("btn-acid-wash");
      this.mentorBackdrop = document.getElementById("mentor-modal-backdrop");
      this.mentorTitle = document.getElementById("mentor-title");
      this.mentorBody = document.getElementById("mentor-body");
      this.mentorFact = document.getElementById("mentor-fact");
      this.btnMentorOk = document.getElementById("btn-mentor-ok");
      this.guideBackdrop = document.getElementById("guide-modal-backdrop");
      this.glossaryList = document.getElementById("glossary-list");
      this.btnGuideClose = document.getElementById("btn-guide-close");
      this.summaryBackdrop = document.getElementById("summary-modal-backdrop");
      this.summaryTag = document.getElementById("summary-tag");
      this.summaryTitle = document.getElementById("summary-title");
      this.summaryBody = document.getElementById("summary-body");
      this.summaryWater = document.getElementById("summary-water");
      this.summarySeagrass = document.getElementById("summary-seagrass");
      this.summaryMinerals = document.getElementById("summary-minerals");
      this.btnSummaryReplay = document.getElementById("btn-summary-replay");
      this.btnSummaryNext = document.getElementById("btn-summary-next");
      this.bindEvents();
      this.bindSimEvents();
      this.updateMuteButton();
    }
    setSceneReady() {
      this.ready = true;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.ready) return;
        this.startGame();
      });
      this.btnConnect.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.toolMode = "connect";
        this.syncToolButtons();
      });
      this.btnRemove.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.toolMode = "remove";
        this.syncToolButtons();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
        this.btnSpeed.textContent = `${this.sim.speedMultiplier}\xD7 Speed`;
        this.btnSpeed.classList.toggle("active", this.sim.speedMultiplier === 2);
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.summaryBackdrop.classList.add("hidden");
        this.sim.loadShift(this.sim.shiftIndex, false);
      });
      this.sliderRecovery.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.sliderRecovery.value);
        this.sim.setPressureRecovery(val);
        this.updateRecoveryLabel();
      });
      this.btnAcidWash.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerAcidWash();
      });
      this.btnMentorOk.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.dismissActiveConcept();
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openFieldGuide();
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeFieldGuide();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnSummaryReplay.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.summaryBackdrop.classList.add("hidden");
        this.sim.loadShift(this.sim.shiftIndex, false);
      });
      this.btnSummaryNext.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.summaryBackdrop.classList.add("hidden");
        const nextIdx = (this.sim.shiftIndex + 1) % SHIFTS.length;
        this.sim.loadShift(nextIdx, true);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (!this.titleOverlay.classList.contains("hidden")) {
            e.preventDefault();
            this.startGame();
          } else if (!this.mentorBackdrop.classList.contains("hidden")) {
            e.preventDefault();
            this.dismissActiveConcept();
          }
        } else if (e.key === "Escape") {
          if (!this.guideBackdrop.classList.contains("hidden")) {
            this.closeFieldGuide();
          }
        } else if (e.key === "1" && this.sim.screen === "playing") {
          this.sim.toolMode = "connect";
          this.syncToolButtons();
        } else if (e.key === "2" && this.sim.screen === "playing") {
          this.sim.toolMode = "remove";
          this.syncToolButtons();
        } else if ((e.key === "w" || e.key === "W") && this.sim.screen === "playing") {
          this.sim.triggerAcidWash();
        }
      });
    }
    bindSimEvents() {
      this.sim.on("concept", (card) => {
        this.conceptQueue.push(card);
        if (!this.activeConcept) {
          this.showNextConcept();
        }
      });
      this.sim.on("connected", (conn) => {
        this.audio.playSfx(conn.flowType === "power" ? "power" : "pipe");
      });
      this.sim.on("disconnected", () => {
        this.audio.playSfx("disconnect");
      });
      this.sim.on("acidWash", () => {
        this.audio.playSfx("acid");
      });
      this.sim.on("mineralChime", () => {
        this.audio.playSfx("mineral", { volume: 0.48, jitter: 0.06 });
      });
      this.sim.on("warning", () => {
        this.audio.playSfx("warning", { volume: 0.55 });
      });
      this.sim.on("shiftLoaded", () => {
        this.syncShiftPanels();
      });
      this.sim.on("shiftEnd", (won, reason) => {
        if (won) {
          this.audio.playSfx("win");
        } else {
          this.audio.playSfx("warning");
        }
        this.showSummaryModal(won, reason);
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.sim.startFromTitle();
      this.syncShiftPanels();
    }
    dismissModal() {
      if (!this.mentorBackdrop.classList.contains("hidden")) {
        this.dismissActiveConcept();
      }
      if (!this.guideBackdrop.classList.contains("hidden")) {
        this.closeFieldGuide();
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.activeConcept = null;
        this.mentorBackdrop.classList.add("hidden");
        this.sim.modalPaused = false;
        return;
      }
      this.activeConcept = next;
      this.sim.modalPaused = true;
      this.mentorTitle.textContent = next.title;
      this.mentorBody.textContent = next.body;
      this.mentorFact.textContent = next.realWorldFact;
      this.mentorBackdrop.classList.remove("hidden");
      this.audio.playSfx("dialogue");
    }
    dismissActiveConcept() {
      this.showNextConcept();
    }
    openFieldGuide() {
      this.sim.modalPaused = true;
      this.glossaryList.innerHTML = "";
      const allCards = Object.values(CONCEPT_CARDS);
      for (const card of allCards) {
        const unlocked = this.sim.unlockedConcepts.has(card.id);
        const item = document.createElement("div");
        item.className = "glossary-item";
        const title = document.createElement("h4");
        title.textContent = unlocked ? card.glossaryTerm : `\u{1F512} ${card.glossaryTerm} (Upcoming Shift)`;
        const p = document.createElement("p");
        p.textContent = unlocked ? `${card.body} Real world: ${card.realWorldFact}` : "Advance to the next coastal engineering shift to unlock this system!";
        item.appendChild(title);
        item.appendChild(p);
        this.glossaryList.appendChild(item);
      }
      this.guideBackdrop.classList.remove("hidden");
    }
    closeFieldGuide() {
      this.guideBackdrop.classList.add("hidden");
      if (!this.activeConcept) {
        this.sim.modalPaused = false;
      }
    }
    showSummaryModal(won, reason) {
      const snap = this.sim.getSnapshot();
      const isFinalShift = this.sim.shiftIndex >= SHIFTS.length - 1;
      this.summaryTag.textContent = won ? `SHIFT ${snap.shiftNumber} COMPLETE` : `SHIFT ${snap.shiftNumber} ALERT`;
      this.summaryTitle.textContent = won ? isFinalShift ? "Master Coastal Engineer!" : "Zero-Harm Coastal Water!" : "Seagrass Needs Protection";
      this.summaryBody.textContent = won ? isFinalShift ? "Incredible work! You closed the entire coastal water-and-mineral loop\u2014delivering drought-proof drinking water with solar power, hilltop gravity storage, pressure recovery, and zero-harm brine mining!" : `Great engineering! You met the city's fresh water demand while keeping coastal seagrass thriving at ${snap.seagrassHealth}%. Ready for the next coastal challenge?` : reason;
      this.summaryWater.textContent = `${snap.waterDelivered} gal`;
      this.summarySeagrass.textContent = `${snap.seagrassHealth}%`;
      this.summaryMinerals.textContent = `${snap.mineralsMined} kg`;
      if (won) {
        this.btnSummaryNext.classList.remove("hidden");
        this.btnSummaryNext.textContent = isFinalShift ? "Play Shift 1 Again \u21BA" : `Start Shift ${snap.shiftNumber + 1} \u2192`;
      } else {
        this.btnSummaryNext.classList.add("hidden");
      }
      this.summaryBackdrop.classList.remove("hidden");
    }
    syncShiftPanels() {
      const s = this.sim.shift;
      this.hudShiftLabel.textContent = `SHIFT ${s.number} OF ${SHIFTS.length}`;
      this.hudShiftName.textContent = s.name;
      this.hudMineralsPill.classList.toggle("hidden", s.mineralGoal <= 0);
      this.panelExchanger.classList.toggle("hidden", !s.hasExchangerControl);
      this.panelAcidWash.classList.toggle("hidden", !s.hasAcidWashControl);
      this.sliderRecovery.value = String(this.sim.pressureRecovery);
      this.updateRecoveryLabel();
      this.syncToolButtons();
    }
    syncToolButtons() {
      this.btnConnect.classList.toggle("active", this.sim.toolMode === "connect");
      this.btnRemove.classList.toggle("danger-active", this.sim.toolMode === "remove");
    }
    updateRecoveryLabel() {
      const pct = this.sim.pressureRecovery;
      const saved = Math.round(pct * 0.58);
      const note = pct > 88 ? "High Scale" : `\u2212${saved}% Power`;
      this.hudRecoveryVal.textContent = `${pct}% (${note})`;
    }
    updateMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    updateHud() {
      if (this.sim.screen === "title") return;
      const snap = this.sim.getSnapshot();
      const waterPct = Math.min(100, snap.waterDelivered / Math.max(1, snap.waterGoal) * 100);
      this.hudWaterVal.textContent = `${snap.waterDelivered} / ${snap.waterGoal} gal`;
      this.hudWaterBar.style.width = `${waterPct}%`;
      this.hudSeagrassVal.textContent = `${snap.seagrassHealth}%`;
      this.hudSeagrassBar.style.width = `${snap.seagrassHealth}%`;
      this.hudSeagrassBar.className = snap.seagrassHealth < 55 ? "meter-fill fill-danger" : snap.seagrassHealth < 85 ? "meter-fill fill-amber" : "meter-fill fill-emerald";
      if (snap.mineralGoal > 0) {
        const minPct = Math.min(100, snap.mineralsMined / snap.mineralGoal * 100);
        this.hudMineralsVal.textContent = `${snap.mineralsMined} / ${snap.mineralGoal} kg`;
        this.hudMineralsBar.style.width = `${minPct}%`;
      }
      const iconMap = { sunny: "\u2600\uFE0F", cloudy: "\u26C5", dusk: "\u{1F307}", night: "\u{1F319}" };
      const labelMap = { sunny: "SUNNY", cloudy: "CLOUDS", dusk: "DUSK", night: "NIGHT" };
      this.hudSkyIcon.textContent = iconMap[snap.skyState];
      this.hudSkyLabel.textContent = `${labelMap[snap.skyState]} \xB7 ${snap.timeOfDayLabel}`;
      this.hudSunVal.textContent = `${Math.round(snap.sunlight * 100)}% Solar`;
      if (this.sim.shift.hasAcidWashControl) {
        const f = snap.extractorFouling;
        this.hudFoulingBar.style.width = `${f}%`;
        this.hudFoulingBar.className = f >= 65 ? "meter-fill fill-danger" : f >= 35 ? "meter-fill fill-amber" : "meter-fill fill-emerald";
        this.hudFoulingVal.textContent = snap.acidWashing ? "Washing..." : f >= 65 ? `${f}% Clogged!` : `${f}% Scale`;
        this.btnAcidWash.classList.toggle("pulse-cta", f >= 55 && !snap.acidWashing);
      }
      const tut = this.sim.getActiveTutorialStep();
      if (tut && !this.activeConcept && !snap.wonShift && !snap.lostShift) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialText.innerHTML = tut.promptHtml;
      } else {
        this.tutorialBanner.classList.add("hidden");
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
    const audio = new GameAudio();
    void audio.init();
    const sim = new DesalSimulation();
    const ui = new UIController(sim, audio);
    const scene = new GameScene();
    scene.configure(sim, ui, audio);
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#061426",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.updateHud();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        ui.startGame();
      },
      loadShift(shiftIndex) {
        if (sim.screen === "title") {
          ui.startGame();
        }
        ui.dismissModal();
        sim.loadShift(shiftIndex, false);
        ui.updateHud();
      },
      connect(fromId, toId) {
        const ok = sim.connect(fromId, toId);
        ui.updateHud();
        return ok;
      },
      disconnect(fromId, toId) {
        const ok = sim.disconnect(fromId, toId);
        ui.updateHud();
        return ok;
      },
      setPressureRecovery(pct) {
        sim.setPressureRecovery(pct);
        ui.updateHud();
      },
      triggerAcidWash() {
        const ok = sim.triggerAcidWash();
        ui.updateHud();
        return ok;
      },
      dismissModal() {
        ui.dismissModal();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZCNVBaTi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2ltLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgRGVzYWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIG5lZWRlZFxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgRGVzYWxTaW11bGF0aW9uKCk7XG4gIGNvbnN0IHVpID0gbmV3IFVJQ29udHJvbGxlcihzaW0sIGF1ZGlvKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBHYW1lU2NlbmUoKTtcbiAgc2NlbmUuY29uZmlndXJlKHNpbSwgdWksIGF1ZGlvKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MTQyNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB1aS51cGRhdGVIdWQoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICB1aS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIGxvYWRTaGlmdChzaGlmdEluZGV4OiBudW1iZXIpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHVpLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgdWkuZGlzbWlzc01vZGFsKCk7XG4gICAgICBzaW0ubG9hZFNoaWZ0KHNoaWZ0SW5kZXgsIGZhbHNlKTtcbiAgICAgIHVpLnVwZGF0ZUh1ZCgpO1xuICAgIH0sXG4gICAgY29ubmVjdChmcm9tSWQ6IHN0cmluZywgdG9JZDogc3RyaW5nKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5jb25uZWN0KGZyb21JZCwgdG9JZCk7XG4gICAgICB1aS51cGRhdGVIdWQoKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIGRpc2Nvbm5lY3QoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZykge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uZGlzY29ubmVjdChmcm9tSWQsIHRvSWQpO1xuICAgICAgdWkudXBkYXRlSHVkKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBzZXRQcmVzc3VyZVJlY292ZXJ5KHBjdDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0UHJlc3N1cmVSZWNvdmVyeShwY3QpO1xuICAgICAgdWkudXBkYXRlSHVkKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyQWNpZFdhc2goKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS50cmlnZ2VyQWNpZFdhc2goKTtcbiAgICAgIHVpLnVwZGF0ZUh1ZCgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgdWkuZGlzbWlzc01vZGFsKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fb2NlYW5fY2lyY3VpdC5tcDMnLFxuICBwaXBlOiAnYXNzZXRzL2F1ZGlvL3NmeF9waXBlX2Nvbm5lY3Qud2F2JyxcbiAgcG93ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VyX2Nvbm5lY3Qud2F2JyxcbiAgZGlzY29ubmVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlzY29ubmVjdC53YXYnLFxuICBhY2lkOiAnYXNzZXRzL2F1ZGlvL3NmeF9hY2lkX3dhc2gud2F2JyxcbiAgbWluZXJhbDogJ2Fzc2V0cy9hdWRpby9zZnhfbWluZXJhbC53YXYnLFxuICBkaWFsb2d1ZTogJ2Fzc2V0cy9hdWRpby9zZnhfZGlhbG9ndWUud2F2JyxcbiAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICB3aW46ICdhc3NldHMvYXVkaW8vc2Z4X3dpbi53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29sYXJfYnJpbmVfcm91dGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KFxuICAgIGtleTogJ3BpcGUnIHwgJ3Bvd2VyJyB8ICdkaXNjb25uZWN0JyB8ICdhY2lkJyB8ICdtaW5lcmFsJyB8ICdkaWFsb2d1ZScgfCAnd2FybmluZycgfCAnd2luJyB8ICdjbGljaycsXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRGVzYWxTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltJztcbmltcG9ydCB0eXBlIHsgRmxvd1R5cGUsIE5vZGVLaW5kLCBOb2RlUnVudGltZSwgUGlwZUNvbm5lY3Rpb24gfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4uL3VpJztcblxuaW50ZXJmYWNlIFNlYWdyYXNzSW5zdGFuY2Uge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBOb2RlVmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmVhZG91dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmNvbnN0IFZJUlRVQUxfVyA9IDEyODA7XG5jb25zdCBWSVJUVUFMX0ggPSA3MjA7XG5cbmNvbnN0IEZMT1dfQ09MT1JTOiBSZWNvcmQ8Rmxvd1R5cGUsIHsgbWFpbjogbnVtYmVyOyBnbG93OiBudW1iZXI7IHB1bHNlOiBudW1iZXIgfT4gPSB7XG4gIHNlYXdhdGVyOiB7IG1haW46IDB4MjU2M2ViLCBnbG93OiAweDNiODJmNiwgcHVsc2U6IDB4OTNjNWZkIH0sXG4gIGZyZXNoOiB7IG1haW46IDB4MDZiNmQ0LCBnbG93OiAweDIyZDNlZSwgcHVsc2U6IDB4ZTBmMmZlIH0sXG4gIHBvd2VyOiB7IG1haW46IDB4ZjU5ZTBiLCBnbG93OiAweGZiYmYyNCwgcHVsc2U6IDB4ZmVmMDhhIH0sXG4gIGJyaW5lOiB7IG1haW46IDB4OTMzM2VhLCBnbG93OiAweGMwODRmYywgcHVsc2U6IDB4MzRkMzk5IH0sXG4gIHByZXNzdXJlOiB7IG1haW46IDB4MTRiOGE2LCBnbG93OiAweDJkZDRiZiwgcHVsc2U6IDB4OTlmNmU0IH0sXG59O1xuXG5jb25zdCBTUFJJVEVfQllfS0lORDogUmVjb3JkPE5vZGVLaW5kLCBzdHJpbmc+ID0ge1xuICBpbnRha2U6ICdub2RlX2ludGFrZScsXG4gIHJvOiAnbm9kZV9ybycsXG4gIGV4Y2hhbmdlcjogJ25vZGVfZXhjaGFuZ2VyJyxcbiAgc29sYXI6ICdub2RlX3NvbGFyJyxcbiAgYmF0dGVyeTogJ25vZGVfYmF0dGVyeScsXG4gIHJlc2Vydm9pcjogJ25vZGVfcmVzZXJ2b2lyJyxcbiAgY2l0eTogJ25vZGVfY2l0eScsXG4gIGV4dHJhY3RvcjogJ25vZGVfZXh0cmFjdG9yJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IERlc2FsU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSB1aSE6IFVJQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBhdWRpbyE6IEdhbWVBdWRpbztcblxuICBwcml2YXRlIHdvcmxkUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvY2VhbkZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBpcGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHVsc2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHJhZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBza3lPdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlYWdyYXNzTGlzdDogU2VhZ3Jhc3NJbnN0YW5jZVtdID0gW107XG4gIHByaXZhdGUgbm9kZVZpc3VhbHM6IE1hcDxzdHJpbmcsIE5vZGVWaXN1YWw+ID0gbmV3IE1hcCgpO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdGcm9tTm9kZSA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZCA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICAvLyBXb3JsZC10by1zY3JlZW4gdHJhbnNmb3JtIGNhY2hlXG4gIHByaXZhdGUgd29ybGRTY2FsZSA9IDE7XG4gIHByaXZhdGUgd29ybGRPZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSB3b3JsZE9mZnNldFkgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoc2ltOiBEZXNhbFNpbXVsYXRpb24sIHVpOiBVSUNvbnRyb2xsZXIsIGF1ZGlvOiBHYW1lQXVkaW8pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLnVpID0gdWk7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvYXN0YWxfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb2FzdGFsX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlYWdyYXNzX2JlZCcsICdhc3NldHMvc3ByaXRlcy9zZWFncmFzc19iZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub2RlX2ludGFrZScsICdhc3NldHMvc3ByaXRlcy9ub2RlX2ludGFrZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25vZGVfcm8nLCAnYXNzZXRzL3Nwcml0ZXMvbm9kZV9yby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25vZGVfZXhjaGFuZ2VyJywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfZXhjaGFuZ2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm9kZV9zb2xhcicsICdhc3NldHMvc3ByaXRlcy9ub2RlX3NvbGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm9kZV9iYXR0ZXJ5JywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfYmF0dGVyeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25vZGVfcmVzZXJ2b2lyJywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfcmVzZXJ2b2lyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm9kZV9jaXR5JywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfY2l0eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25vZGVfZXh0cmFjdG9yJywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfZXh0cmFjdG9yLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZ0Zyb21Ob2RlID0gZmFsc2U7XG4gICAgdGhpcy5zZWFncmFzc0xpc3QgPSBbXTtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG5cbiAgICB0aGlzLndvcmxkUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIDEuIENvYXN0YWwgc2NoZW1hdGljIGJhY2tncm91bmQgKDIwNDh4MTAyNCAtPiBmaXR0ZWQgdG8gMTI4MHg3MjAgdmlydHVhbCBib2FyZClcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShWSVJUVUFMX1cgLyAyLCBWSVJUVUFMX0ggLyAyLCAnY29hc3RhbF9tYXAnKTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoVklSVFVBTF9XIC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBWSVJUVUFMX0ggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKHRoaXMuYmdJbWFnZSk7XG5cbiAgICAvLyAyLiBPY2VhbiByaXBwbGVzICYgc2VhZ3Jhc3MgYmVkcyBhbG9uZyB0aGUgbGVmdCB0dXJxdW9pc2UgY29hc3RhbCBzaGVsZlxuICAgIHRoaXMub2NlYW5GeEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKHRoaXMub2NlYW5GeEdmeCk7XG5cbiAgICBjb25zdCBncmFzc0Nvb3JkcyA9IFtcbiAgICAgIHsgeDogMTE4LCB5OiAyMTUsIHNjYWxlOiAwLjM0LCBwaGFzZTogMC4wIH0sXG4gICAgICB7IHg6IDE4NSwgeTogMzE1LCBzY2FsZTogMC4zOCwgcGhhc2U6IDEuMyB9LFxuICAgICAgeyB4OiAxMzIsIHk6IDQ0NSwgc2NhbGU6IDAuNDIsIHBoYXNlOiAyLjYgfSxcbiAgICAgIHsgeDogMjE1LCB5OiA1MzUsIHNjYWxlOiAwLjM2LCBwaGFzZTogMy45IH0sXG4gICAgICB7IHg6IDE0NSwgeTogNjEwLCBzY2FsZTogMC4zMiwgcGhhc2U6IDUuMSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBnIG9mIGdyYXNzQ29vcmRzKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZC5pbWFnZShnLngsIGcueSwgJ3NlYWdyYXNzX2JlZCcpLnNldFNjYWxlKGcuc2NhbGUpO1xuICAgICAgdGhpcy53b3JsZFJvb3QuYWRkKHNwcik7XG4gICAgICB0aGlzLnNlYWdyYXNzTGlzdC5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcHIsXG4gICAgICAgIGJhc2VYOiBnLngsXG4gICAgICAgIGJhc2VZOiBnLnksXG4gICAgICAgIHBoYXNlOiBnLnBoYXNlLFxuICAgICAgICBiYXNlU2NhbGU6IGcuc2NhbGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDb2FzdGFsIFNlYWdyYXNzIGxhYmVsXG4gICAgY29uc3QgZ3Jhc3NMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNjUsIDY1NSwgJ0NPQVNUQUwgU0VBR1JBU1MgWk9ORScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzZlZTdiNycsXG4gICAgICAgIHN0cm9rZTogJyMwNDE0MjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud29ybGRSb290LmFkZChncmFzc0xhYmVsKTtcblxuICAgIC8vIDMuIFBpcGUgJiBmbG93IHB1bHNlIGxheWVyc1xuICAgIHRoaXMucGlwZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wdWxzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmFnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkUm9vdC5hZGQoW3RoaXMucGlwZUdmeCwgdGhpcy5wdWxzZUdmeCwgdGhpcy5kcmFnR2Z4XSk7XG5cbiAgICAvLyA0LiBTa3kgLyBDbG91ZCAvIE5pZ2h0IGF0bW9zcGhlcmljIGxheWVyIChhYm92ZSBiYWNrZ3JvdW5kLCBzdWJ0bGUgb3ZlciB3b3JsZClcbiAgICB0aGlzLnNreU92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud29ybGRSb290LmFkZCh0aGlzLnNreU92ZXJsYXlHZngpO1xuXG4gICAgLy8gQnVpbGQgbm9kZXMgZm9yIGN1cnJlbnQgc2hpZnRcbiAgICB0aGlzLnJlYnVpbGRTaGlmdE5vZGVzKCk7XG5cbiAgICAvLyBMaXN0ZW4gZm9yIHNoaWZ0IGNoYW5nZXNcbiAgICBjb25zdCBvblNoaWZ0TG9hZGVkID0gKCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdGcm9tTm9kZSA9IGZhbHNlO1xuICAgICAgdGhpcy5yZWJ1aWxkU2hpZnROb2RlcygpO1xuICAgIH07XG4gICAgdGhpcy5zaW0ub24oJ3NoaWZ0TG9hZGVkJywgb25TaGlmdExvYWRlZCk7XG5cbiAgICAvLyBQb2ludGVyIGlucHV0IGZvciBjbGljay9kcmFnIHBpcGUgcm91dGluZyAmIHBpcGUgcmVtb3ZhbFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMudXBkYXRlUG9pbnRlcldvcmxkKHBvaW50ZXIpO1xuICAgICAgY29uc3QgaGl0Tm9kZSA9IHRoaXMuZmluZE5vZGVBdCh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55KTtcblxuICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkgfHwgdGhpcy5zaW0udG9vbE1vZGUgPT09ICdyZW1vdmUnKSB7XG4gICAgICAgIGNvbnN0IGhpdFBpcGUgPSB0aGlzLmZpbmRQaXBlQXQodGhpcy5wb2ludGVyV29ybGQueCwgdGhpcy5wb2ludGVyV29ybGQueSk7XG4gICAgICAgIGlmIChoaXRQaXBlKSB7XG4gICAgICAgICAgdGhpcy5zaW0uZGlzY29ubmVjdEJ5SWQoaGl0UGlwZS5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoaGl0Tm9kZSkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgYW55IHBpcGUgYXR0YWNoZWQgdG8gdGhpcyBub2RlIGlmIGNsaWNrZWQgaW4gcmVtb3ZlIG1vZGVcbiAgICAgICAgICBjb25zdCBhdHRhY2hlZCA9IHRoaXMuc2ltLmNvbm5lY3Rpb25zLmZpbmQoXG4gICAgICAgICAgICAoYykgPT4gYy5mcm9tID09PSBoaXROb2RlLmlkIHx8IGMudG8gPT09IGhpdE5vZGUuaWRcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChhdHRhY2hlZCkge1xuICAgICAgICAgICAgdGhpcy5zaW0uZGlzY29ubmVjdEJ5SWQoYXR0YWNoZWQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nRnJvbU5vZGUgPSBmYWxzZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoaGl0Tm9kZSkge1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZE5vZGVJZCAmJiB0aGlzLnNlbGVjdGVkTm9kZUlkICE9PSBoaXROb2RlLmlkKSB7XG4gICAgICAgICAgLy8gVGFwLXRvLWNvbm5lY3Qgc2Vjb25kIG5vZGUhXG4gICAgICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5jb25uZWN0KHRoaXMuc2VsZWN0ZWROb2RlSWQsIGhpdE5vZGUuaWQpO1xuICAgICAgICAgIGlmIChvaykge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmlzRHJhZ2dpbmdGcm9tTm9kZSA9IGZhbHNlO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gaGl0Tm9kZS5pZDtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nRnJvbU5vZGUgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0Zyb21Ob2RlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy51cGRhdGVQb2ludGVyV29ybGQocG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nRnJvbU5vZGUgfHwgIXRoaXMuc2VsZWN0ZWROb2RlSWQpIHJldHVybjtcbiAgICAgIHRoaXMudXBkYXRlUG9pbnRlcldvcmxkKHBvaW50ZXIpO1xuICAgICAgY29uc3QgaGl0Tm9kZSA9IHRoaXMuZmluZE5vZGVBdCh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55KTtcbiAgICAgIGlmIChoaXROb2RlICYmIGhpdE5vZGUuaWQgIT09IHRoaXMuc2VsZWN0ZWROb2RlSWQpIHtcbiAgICAgICAgdGhpcy5zaW0uY29ubmVjdCh0aGlzLnNlbGVjdGVkTm9kZUlkLCBoaXROb2RlLmlkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdGcm9tTm9kZSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgaGFuZGxlclxuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gdGhpcy5sYXlvdXRXb3JsZCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmxheW91dFdvcmxkKCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ3NoaWZ0TG9hZGVkJywgb25TaGlmdExvYWRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnNldFNjZW5lUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0V29ybGQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGlmICghdyB8fCAhaCB8fCAhdGhpcy53b3JsZFJvb3QpIHJldHVybjtcblxuICAgIC8vIEZpdCB0aGUgMTI4MHg3MjAgc2NoZW1hdGljIGJvYXJkIGNsZWFubHkgd2hpbGUgbGVhdmluZyBicmVhdGhpbmcgcm9vbSBmb3IgdG9wL2JvdHRvbSBIVURcbiAgICBjb25zdCBwYWRYID0gdyA8IDYwMCA/IDEyIDogMjQ7XG4gICAgY29uc3QgcGFkVG9wID0gdyA8IDYwMCA/IDY4IDogNjA7XG4gICAgY29uc3QgcGFkQm90dG9tID0gdyA8IDYwMCA/IDc0IDogNjI7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIwMCwgaCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG5cbiAgICAvLyBVc2UgY292ZXItbGlrZSBiYWNrZ3JvdW5kIGZpbGwgb24gZnVsbCBjYW52YXMsIGFuZCBmaXQgbm9kZXMgY2xlYW5seSBpbnNpZGUgc2FmZSBwbGF5ZmllbGRcbiAgICBjb25zdCBmaXRTY2FsZSA9IE1hdGgubWluKGF2YWlsVyAvIDEwNjAsIGF2YWlsSCAvIDU4MCk7XG4gICAgdGhpcy53b3JsZFNjYWxlID0gTWF0aC5tYXgoMC4zMiwgTWF0aC5taW4oMS40NSwgZml0U2NhbGUpKTtcblxuICAgIC8vIENlbnRlciB2aXJ0dWFsIGJvYXJkIGNlbnRlciAoNjQwLCAzODUpIGluc2lkZSB0aGUgc2FmZSB2aWV3cG9ydCBhcmVhXG4gICAgY29uc3QgY2VudGVyWCA9IHcgLyAyO1xuICAgIGNvbnN0IGNlbnRlclkgPSBwYWRUb3AgKyBhdmFpbEggLyAyO1xuICAgIHRoaXMud29ybGRPZmZzZXRYID0gY2VudGVyWCAtIDY0MCAqIHRoaXMud29ybGRTY2FsZTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WSA9IGNlbnRlclkgLSAzODUgKiB0aGlzLndvcmxkU2NhbGU7XG5cbiAgICB0aGlzLndvcmxkUm9vdC5zZXRQb3NpdGlvbih0aGlzLndvcmxkT2Zmc2V0WCwgdGhpcy53b3JsZE9mZnNldFkpO1xuICAgIHRoaXMud29ybGRSb290LnNldFNjYWxlKHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICAvLyBFbnN1cmUgYmFja2dyb3VuZCBhbHdheXMgY292ZXJzIGVudGlyZSBzY3JlZW4gcmVnYXJkbGVzcyBvZiBwb3J0cmFpdC9sYW5kc2NhcGUgYXNwZWN0XG4gICAgY29uc3QgcmVxQmdXID0gdyAvIHRoaXMud29ybGRTY2FsZSArIDQwO1xuICAgIGNvbnN0IHJlcUJnSCA9IGggLyB0aGlzLndvcmxkU2NhbGUgKyA0MDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgocmVxQmdXIC8gdGhpcy5iZ0ltYWdlLndpZHRoLCByZXFCZ0ggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJXb3JsZChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIHRoaXMucG9pbnRlcldvcmxkLnggPSAocG9pbnRlci54IC0gdGhpcy53b3JsZE9mZnNldFgpIC8gdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMucG9pbnRlcldvcmxkLnkgPSAocG9pbnRlci55IC0gdGhpcy53b3JsZE9mZnNldFkpIC8gdGhpcy53b3JsZFNjYWxlO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkU2hpZnROb2RlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG52IG9mIHRoaXMubm9kZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIG52LmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zaW0ubm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihub2RlLngsIG5vZGUueSk7XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgU1BSSVRFX0JZX0tJTkRbbm9kZS5raW5kXSkuc2V0U2NhbGUoMC40MSk7XG5cbiAgICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDYyLCBub2RlLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2VkZjdmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MTQyNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAgIGNvbnN0IHJlYWRvdXQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA3OSwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDQxNDI0JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZywgc3ByaXRlLCBiYXJCZywgYmFyRmlsbCwgbGFiZWwsIHJlYWRvdXRdKTtcbiAgICAgIHRoaXMud29ybGRSb290LmFkZChjb250YWluZXIpO1xuXG4gICAgICB0aGlzLm5vZGVWaXN1YWxzLnNldChub2RlLmlkLCB7XG4gICAgICAgIGlkOiBub2RlLmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcmluZyxcbiAgICAgICAgYmFyQmcsXG4gICAgICAgIGJhckZpbGwsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICByZWFkb3V0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTm9kZUF0KHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiBOb2RlUnVudGltZSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBOb2RlUnVudGltZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDY2O1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNpbS5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qod3ggLSBub2RlLngsIHd5IC0gbm9kZS55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gbm9kZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGZpbmRQaXBlQXQod3g6IG51bWJlciwgd3k6IG51bWJlcik6IFBpcGVDb25uZWN0aW9uIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFBpcGVDb25uZWN0aW9uIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMTg7XG4gICAgZm9yIChjb25zdCBjb25uIG9mIHRoaXMuc2ltLmNvbm5lY3Rpb25zKSB7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmdldFBpcGVQb2ludHMoY29ubi5mcm9tLCBjb25uLnRvKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBkID0gdGhpcy5kaXN0VG9TZWdtZW50KHd4LCB3eSwgcHRzW2ldLngsIHB0c1tpXS55LCBwdHNbaSArIDFdLngsIHB0c1tpICsgMV0ueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdCA9IGNvbm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGRpc3RUb1NlZ21lbnQocHg6IG51bWJlciwgcHk6IG51bWJlciwgeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBsZW5TcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgIGlmIChsZW5TcSA9PT0gMCkgcmV0dXJuIE1hdGguaHlwb3QocHggLSB4MSwgcHkgLSB5MSk7XG4gICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICgocHggLSB4MSkgKiBkeCArIChweSAtIHkxKSAqIGR5KSAvIGxlblNxKSk7XG4gICAgcmV0dXJuIE1hdGguaHlwb3QocHggLSAoeDEgKyB0ICogZHgpLCBweSAtICh5MSArIHQgKiBkeSkpO1xuICB9XG5cbiAgLyoqXG4gICAqIENvbXB1dGVzIGEgY3Jpc3Agb3J0aG9nb25hbC9jaGFtZmVyZWQgYmx1ZXByaW50IHNjaGVtYXRpYyBwb2x5bGluZSBiZXR3ZWVuIHR3byBub2Rlcy5cbiAgICovXG4gIHByaXZhdGUgZ2V0UGlwZVBvaW50cyhmcm9tSWQ6IHN0cmluZywgdG9JZDogc3RyaW5nKTogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiB7XG4gICAgY29uc3QgYSA9IHRoaXMuc2ltLm5vZGVzLmdldChmcm9tSWQpO1xuICAgIGNvbnN0IGIgPSB0aGlzLnNpbS5ub2Rlcy5nZXQodG9JZCk7XG4gICAgaWYgKCFhIHx8ICFiKSByZXR1cm4gW107XG5cbiAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICBpZiAoTWF0aC5hYnMoZHgpIDwgMjQgfHwgTWF0aC5hYnMoZHkpIDwgMjQpIHtcbiAgICAgIHJldHVybiBbXG4gICAgICAgIHsgeDogYS54LCB5OiBhLnkgfSxcbiAgICAgICAgeyB4OiBiLngsIHk6IGIueSB9LFxuICAgICAgXTtcbiAgICB9XG5cbiAgICAvLyA0NS1kZWdyZWUgY2hhbWZlcmVkIGNpcmN1aXQgdHJhY2UhXG4gICAgY29uc3QgbWlkWCA9IGEueCArIGR4ICogMC41O1xuICAgIGNvbnN0IGNoYW1mZXIgPSBNYXRoLm1pbigyNiwgTWF0aC5hYnMoZHgpICogMC4yMiwgTWF0aC5hYnMoZHkpICogMC4yNSk7XG4gICAgY29uc3Qgc3ggPSBNYXRoLnNpZ24oZHgpO1xuICAgIGNvbnN0IHN5ID0gTWF0aC5zaWduKGR5KTtcblxuICAgIHJldHVybiBbXG4gICAgICB7IHg6IGEueCwgeTogYS55IH0sXG4gICAgICB7IHg6IG1pZFggLSBzeCAqIGNoYW1mZXIsIHk6IGEueSB9LFxuICAgICAgeyB4OiBtaWRYLCB5OiBhLnkgKyBzeSAqIGNoYW1mZXIgfSxcbiAgICAgIHsgeDogbWlkWCwgeTogYi55IC0gc3kgKiBjaGFtZmVyIH0sXG4gICAgICB7IHg6IG1pZFggKyBzeCAqIGNoYW1mZXIsIHk6IGIueSB9LFxuICAgICAgeyB4OiBiLngsIHk6IGIueSB9LFxuICAgIF07XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy51aS51cGRhdGVIdWQoKTtcblxuICAgIHRoaXMucmVuZGVyT2NlYW5BbmRTZWFncmFzcygpO1xuICAgIHRoaXMucmVuZGVyUGlwZXNBbmRQdWxzZXMoKTtcbiAgICB0aGlzLnJlbmRlckRyYWdQcmV2aWV3KCk7XG4gICAgdGhpcy5yZW5kZXJOb2RlcygpO1xuICAgIHRoaXMucmVuZGVyU2t5QXRtb3NwaGVyZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPY2VhbkFuZFNlYWdyYXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhlYWx0aCA9IHRoaXMuc2ltLnNlYWdyYXNzSGVhbHRoIC8gMTAwO1xuICAgIGNvbnN0IGRpc2NoYXJnaW5nID0gdGhpcy5zaW0uYnJpbmVEaXNjaGFyZ2luZztcblxuICAgIC8vIEdlbnRsZSBhbmltYXRlZCBzZWFncmFzcyBzd2F5ICsgdml0YWxpdHkgdGludFxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLnNlYWdyYXNzTGlzdCkge1xuICAgICAgZy5zcHJpdGUucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMS40ICsgZy5waGFzZSkgKiAwLjA5O1xuICAgICAgY29uc3Qgc2NhbGVQdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi4wICsgZy5waGFzZSkgKiAwLjAzO1xuICAgICAgZy5zcHJpdGUuc2V0U2NhbGUoZy5iYXNlU2NhbGUgKiBzY2FsZVB1bHNlICogKDAuNzUgKyAwLjI1ICogaGVhbHRoKSk7XG5cbiAgICAgIGlmIChoZWFsdGggPiAwLjgpIHtcbiAgICAgICAgZy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9IGVsc2UgaWYgKGhlYWx0aCA+IDAuNDUpIHtcbiAgICAgICAgZy5zcHJpdGUuc2V0VGludCgweGI1YjM1Yyk7IC8vIG11dGVkIG9saXZlXG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLnNwcml0ZS5zZXRUaW50KDB4OWE2YjUyKTsgLy8gc3RyZXNzZWQgYnJvd25cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgb2NlYW4gd2F2ZSByaW5ncyAmIGJyaW5lIG91dGZhbGwgd2FybmluZyByaXBwbGVzXG4gICAgdGhpcy5vY2VhbkZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBoYXNlID0gKHRoaXMuYW5pbVRpbWUgKiAwLjM1ICsgaSAqIDAuMzMpICUgMTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDI0ICsgcGhhc2UgKiA3MDtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwaGFzZSkgKiAwLjE2O1xuICAgICAgdGhpcy5vY2VhbkZ4R2Z4LmxpbmVTdHlsZSgyLCAweDM4ZThmZiwgYWxwaGEpO1xuICAgICAgdGhpcy5vY2VhbkZ4R2Z4LnN0cm9rZUNpcmNsZSgxNzAsIDM5MCwgcmFkaXVzKTtcbiAgICB9XG5cbiAgICBpZiAoZGlzY2hhcmdpbmcpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHBoYXNlID0gKHRoaXMuYW5pbVRpbWUgKiAwLjkgKyBpICogMC4zMykgJSAxO1xuICAgICAgICBjb25zdCByYWRpdXMgPSAxOCArIHBoYXNlICogOTU7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwaGFzZSkgKiAwLjUyO1xuICAgICAgICB0aGlzLm9jZWFuRnhHZngubGluZVN0eWxlKDMuNSwgMHhmYjcxODUsIGFscGhhKTtcbiAgICAgICAgdGhpcy5vY2VhbkZ4R2Z4LnN0cm9rZUNpcmNsZSgyNTUsIDQ0NSwgcmFkaXVzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBpcGVzQW5kUHVsc2VzKCk6IHZvaWQge1xuICAgIHRoaXMucGlwZUdmeC5jbGVhcigpO1xuICAgIHRoaXMucHVsc2VHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgY29ubiBvZiB0aGlzLnNpbS5jb25uZWN0aW9ucykge1xuICAgICAgY29uc3QgcHRzID0gdGhpcy5nZXRQaXBlUG9pbnRzKGNvbm4uZnJvbSwgY29ubi50byk7XG4gICAgICBpZiAocHRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwYWxldHRlID0gRkxPV19DT0xPUlNbY29ubi5mbG93VHlwZV07XG4gICAgICBjb25zdCBhY3RpdmUgPSBjb25uLmZsb3dSYXRlID4gMC4wNDtcblxuICAgICAgLy8gT3V0ZXIgc2NoZW1hdGljIGdsb3dcbiAgICAgIHRoaXMucGlwZUdmeC5saW5lU3R5bGUoYWN0aXZlID8gMTIgOiA4LCBwYWxldHRlLmdsb3csIGFjdGl2ZSA/IDAuMjYgOiAwLjEyKTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUodGhpcy5waXBlR2Z4LCBwdHMpO1xuXG4gICAgICAvLyBDb3JlIHBpcGUgYm9keVxuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSg1LCBwYWxldHRlLm1haW4sIGFjdGl2ZSA/IDAuOTYgOiAwLjQ4KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUodGhpcy5waXBlR2Z4LCBwdHMpO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciBoaWdobGlnaHQgcmFpbFxuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgxLjgsIDB4ZmZmZmZmLCBhY3RpdmUgPyAwLjQ1IDogMC4xNSk7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKHRoaXMucGlwZUdmeCwgcHRzKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgdHJhdmVsaW5nIGZsb3cgcHVsc2VzIVxuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBjb25zdCBzZWdMZW5ndGhzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgICBsZXQgdG90YWxMZW4gPSAwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBsID0gTWF0aC5oeXBvdChwdHNbaSArIDFdLnggLSBwdHNbaV0ueCwgcHRzW2kgKyAxXS55IC0gcHRzW2ldLnkpO1xuICAgICAgICAgIHNlZ0xlbmd0aHMucHVzaChsKTtcbiAgICAgICAgICB0b3RhbExlbiArPSBsO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0b3RhbExlbiA+IDEpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZUNvdW50ID0gTWF0aC5tYXgoMywgTWF0aC5mbG9vcih0b3RhbExlbiAvIDU4KSk7XG4gICAgICAgICAgY29uc3Qgc3BlZWQgPSA3NSArIGNvbm4uZmxvd1JhdGUgKiAxMTU7XG4gICAgICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCBwdWxzZUNvdW50OyBwKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGRpc3QgPSAoKHRoaXMuYW5pbVRpbWUgKiBzcGVlZCArIChwICogdG90YWxMZW4pIC8gcHVsc2VDb3VudCkgJSB0b3RhbExlbik7XG4gICAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLnNhbXBsZVBvbHlsaW5lKHB0cywgc2VnTGVuZ3RocywgZGlzdCk7XG4gICAgICAgICAgICB0aGlzLnB1bHNlR2Z4LmZpbGxTdHlsZShwYWxldHRlLnB1bHNlLCAwLjk1KTtcbiAgICAgICAgICAgIHRoaXMucHVsc2VHZnguZmlsbENpcmNsZShwb3MueCwgcG9zLnksIGNvbm4uZmxvd1R5cGUgPT09ICdwb3dlcicgPyA0LjIgOiA0LjgpO1xuICAgICAgICAgICAgdGhpcy5wdWxzZUdmeC5maWxsU3R5bGUocGFsZXR0ZS5nbG93LCAwLjM4KTtcbiAgICAgICAgICAgIHRoaXMucHVsc2VHZnguZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDkuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEcmFnUHJldmlldygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdHZnguY2xlYXIoKTtcblxuICAgIC8vIERyYXcgZ3VpZGVkIHR1dG9yaWFsIHB1bHNpbmcgY29ubmVjdG9yIGxpbmUgaWYgYWN0aXZlXG4gICAgY29uc3QgdHV0ID0gdGhpcy5zaW0uZ2V0QWN0aXZlVHV0b3JpYWxTdGVwKCk7XG4gICAgaWYgKHR1dCAmJiB0dXQuaGlnaGxpZ2h0RnJvbSAmJiB0dXQuaGlnaGxpZ2h0VG8gJiYgIXRoaXMuc2ltLm1vZGFsUGF1c2VkKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5zaW0ubm9kZXMuZ2V0KHR1dC5oaWdobGlnaHRGcm9tKTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNpbS5ub2Rlcy5nZXQodHV0LmhpZ2hsaWdodFRvKTtcbiAgICAgIGlmIChhICYmIGIgJiYgIXRoaXMuc2ltLmhhc0Nvbm5lY3Rpb24oYS5pZCwgYi5pZCkpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNS4yKTtcbiAgICAgICAgdGhpcy5kcmFnR2Z4LmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC4zNSArIHB1bHNlICogMC40NSk7XG4gICAgICAgIHRoaXMuZHJhZ0dmeC5zdHJva2VDaXJjbGUoYS54LCBhLnksIDYwICsgcHVsc2UgKiA3KTtcbiAgICAgICAgdGhpcy5kcmFnR2Z4LnN0cm9rZUNpcmNsZShiLngsIGIueSwgNjAgKyBwdWxzZSAqIDcpO1xuXG4gICAgICAgIC8vIEFuaW1hdGVkIG1hcmNoaW5nIGRvdHMgZnJvbSBBIC0+IEJcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gKCh0aGlzLmFuaW1UaW1lICogMC42ICsgaSAvIDYpICUgMSk7XG4gICAgICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcihhLngsIGIueCwgdCk7XG4gICAgICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihhLnksIGIueSwgdCk7XG4gICAgICAgICAgdGhpcy5kcmFnR2Z4LmZpbGxTdHlsZSgweDM4ZThmZiwgMC44NSk7XG4gICAgICAgICAgdGhpcy5kcmFnR2Z4LmZpbGxDaXJjbGUoeCwgeSwgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgZHJhZyAvIHNlbGVjdGVkIHNvdXJjZSBwcmV2aWV3XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkTm9kZUlkKSByZXR1cm47XG4gICAgY29uc3Qgc3JjID0gdGhpcy5zaW0ubm9kZXMuZ2V0KHRoaXMuc2VsZWN0ZWROb2RlSWQpO1xuICAgIGlmICghc3JjKSByZXR1cm47XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA3KTtcblxuICAgIC8vIEhpZ2hsaWdodCB2YWxpZCB0YXJnZXQgbm9kZXNcbiAgICBmb3IgKGNvbnN0IHRhcmdldCBvZiB0aGlzLnNpbS5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHRhcmdldC5pZCA9PT0gc3JjLmlkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGZsb3dUeXBlID1cbiAgICAgICAgdGhpcy5zaW0uY2FuQ29ubmVjdChzcmMuaWQsIHRhcmdldC5pZCkgPz8gdGhpcy5zaW0uY2FuQ29ubmVjdCh0YXJnZXQuaWQsIHNyYy5pZCk7XG4gICAgICBpZiAoZmxvd1R5cGUpIHtcbiAgICAgICAgY29uc3QgY29sID0gRkxPV19DT0xPUlNbZmxvd1R5cGVdLmdsb3c7XG4gICAgICAgIHRoaXMuZHJhZ0dmeC5saW5lU3R5bGUoMy41LCBjb2wsIDAuNTUgKyBwdWxzZSAqIDAuNCk7XG4gICAgICAgIHRoaXMuZHJhZ0dmeC5zdHJva2VDaXJjbGUodGFyZ2V0LngsIHRhcmdldC55LCA1OCArIHB1bHNlICogNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0Zyb21Ob2RlKSB7XG4gICAgICB0aGlzLmRyYWdHZngubGluZVN0eWxlKDQsIDB4MzhlOGZmLCAwLjgpO1xuICAgICAgdGhpcy5kcmFnR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5kcmFnR2Z4Lm1vdmVUbyhzcmMueCwgc3JjLnkpO1xuICAgICAgdGhpcy5kcmFnR2Z4LmxpbmVUbyh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55KTtcbiAgICAgIHRoaXMuZHJhZ0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICB0aGlzLmRyYWdHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgdGhpcy5kcmFnR2Z4LmZpbGxDaXJjbGUodGhpcy5wb2ludGVyV29ybGQueCwgdGhpcy5wb2ludGVyV29ybGQueSwgNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJOb2RlcygpOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjUpO1xuXG4gICAgZm9yIChjb25zdCBbaWQsIG52XSBvZiB0aGlzLm5vZGVWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuc2ltLm5vZGVzLmdldChpZCk7XG4gICAgICBpZiAoIW5vZGUpIGNvbnRpbnVlO1xuXG4gICAgICBudi5yaW5nLmNsZWFyKCk7XG4gICAgICBudi5iYXJCZy5jbGVhcigpO1xuICAgICAgbnYuYmFyRmlsbC5jbGVhcigpO1xuXG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZE5vZGVJZCA9PT0gaWQ7XG5cbiAgICAgIC8vIFN1YnRsZSBhbmltYXRlZCByb3RhdGlvbiBmb3IgaW50YWtlIHR1cmJpbmUgd2hlbiBhY3RpdmVcbiAgICAgIGlmIChub2RlLmtpbmQgPT09ICdpbnRha2UnICYmIG5vZGUuYWN0aXZpdHkgPiAwLjA1KSB7XG4gICAgICAgIG52LnNwcml0ZS5yb3RhdGlvbiArPSAwLjAxNSAqIG5vZGUuYWN0aXZpdHk7XG4gICAgICB9XG5cbiAgICAgIC8vIE91dGVyIG5vZGUgYmFja2luZyBoYWxvXG4gICAgICBjb25zdCByaW5nQ29sb3IgPSBpc1NlbGVjdGVkXG4gICAgICAgID8gMHgzOGU4ZmZcbiAgICAgICAgOiBub2RlLndhcm5pbmdcbiAgICAgICAgICA/IDB4ZmI3MTg1XG4gICAgICAgICAgOiBub2RlLmFjaWRXYXNoVGltZXIgPiAwXG4gICAgICAgICAgICA/IDB4MzRkMzk5XG4gICAgICAgICAgICA6IG5vZGUuYWN0aXZpdHkgPiAwLjA1XG4gICAgICAgICAgICAgID8gMHgyMmQzZWVcbiAgICAgICAgICAgICAgOiAweDMzNWM4NTtcblxuICAgICAgbnYucmluZy5maWxsU3R5bGUoMHgwNjE5MzAsIDAuNzIpO1xuICAgICAgbnYucmluZy5maWxsQ2lyY2xlKDAsIDAsIDU0KTtcbiAgICAgIG52LnJpbmcubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyA0IDogMi41LCByaW5nQ29sb3IsIGlzU2VsZWN0ZWQgPyAxIDogbm9kZS53YXJuaW5nID8gMC41ICsgcHVsc2UgKiAwLjUgOiAwLjc1KTtcbiAgICAgIG52LnJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDU0KTtcblxuICAgICAgLy8gQWNpZCB3YXNoIGZpenogYnViYmxlcyBhcm91bmQgZXh0cmFjdG9yXG4gICAgICBpZiAobm9kZS5hY2lkV2FzaFRpbWVyID4gMCkge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IHRoaXMuYW5pbVRpbWUgKiAzLjUgKyBpICogKE1hdGguUEkgLyAzKTtcbiAgICAgICAgICBjb25zdCByID0gMzQgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNiArIGkpICogMTA7XG4gICAgICAgICAgbnYucmluZy5maWxsU3R5bGUoMHg2ZWU3YjcsIDAuODUpO1xuICAgICAgICAgIG52LnJpbmcuZmlsbENpcmNsZShNYXRoLmNvcyhhbmcpICogciwgTWF0aC5zaW4oYW5nKSAqIHIsIDQuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gTWluaSBzdGF0dXMgZ2F1Z2UgYmFyIGZvciBiYXR0ZXJ5LCByZXNlcnZvaXIsIGV4dHJhY3RvciBmb3VsaW5nLCBjaXR5IGdvYWxcbiAgICAgIGxldCBiYXJWYWx1ZTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmFyQ29sb3IgPSAweDM4ZThmZjtcbiAgICAgIGlmIChub2RlLmtpbmQgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgICBiYXJWYWx1ZSA9IG5vZGUubGV2ZWw7XG4gICAgICAgIGJhckNvbG9yID0gMHhmYmJmMjQ7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ3Jlc2Vydm9pcicpIHtcbiAgICAgICAgYmFyVmFsdWUgPSBub2RlLmxldmVsO1xuICAgICAgICBiYXJDb2xvciA9IDB4MzhlOGZmO1xuICAgICAgfSBlbHNlIGlmIChub2RlLmtpbmQgPT09ICdleHRyYWN0b3InKSB7XG4gICAgICAgIGJhclZhbHVlID0gbm9kZS5mb3VsaW5nO1xuICAgICAgICBiYXJDb2xvciA9IG5vZGUuZm91bGluZyA+IDAuNiA/IDB4ZmI3MTg1IDogMHhjMDg0ZmM7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2NpdHknKSB7XG4gICAgICAgIGJhclZhbHVlID0gbm9kZS5sZXZlbDtcbiAgICAgICAgYmFyQ29sb3IgPSAweDM0ZDM5OTtcbiAgICAgIH1cblxuICAgICAgaWYgKGJhclZhbHVlICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IGJ3ID0gNjY7XG4gICAgICAgIGNvbnN0IGJoID0gNjtcbiAgICAgICAgY29uc3QgYnggPSAtYncgLyAyO1xuICAgICAgICBjb25zdCBieSA9IDUyO1xuICAgICAgICBudi5iYXJCZy5maWxsU3R5bGUoMHgwMzExMjAsIDAuODUpO1xuICAgICAgICBudi5iYXJCZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBidywgYmgsIDMpO1xuICAgICAgICBudi5iYXJGaWxsLmZpbGxTdHlsZShiYXJDb2xvciwgMC45NSk7XG4gICAgICAgIG52LmJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgTWF0aC5tYXgoMCwgYncgKiBNYXRoLm1pbigxLCBiYXJWYWx1ZSkpLCBiaCwgMyk7XG4gICAgICB9XG5cbiAgICAgIG52LnJlYWRvdXQuc2V0VGV4dChub2RlLnJlYWRvdXQpO1xuICAgICAgbnYucmVhZG91dC5zZXRDb2xvcihub2RlLndhcm5pbmcgPyAnI2ZiNzE4NScgOiBub2RlLmFjaWRXYXNoVGltZXIgPiAwID8gJyM2ZWU3YjcnIDogJyMzOGU4ZmYnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNreUF0bW9zcGhlcmUoKTogdm9pZCB7XG4gICAgdGhpcy5za3lPdmVybGF5R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbS5zaGlmdC5oYXNEYXlOaWdodEN5Y2xlKSByZXR1cm47XG5cbiAgICAvLyBHZW50bGUgbmlnaHQvZHVzayBjb2JhbHQgdGludFxuICAgIGNvbnN0IGRhcmtuZXNzID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMuc2ltLnN1bmxpZ2h0KSAqIDAuMjg7XG4gICAgaWYgKGRhcmtuZXNzID4gMC4wMikge1xuICAgICAgdGhpcy5za3lPdmVybGF5R2Z4LmZpbGxTdHlsZSgweDAzMGMxYywgZGFya25lc3MpO1xuICAgICAgdGhpcy5za3lPdmVybGF5R2Z4LmZpbGxSZWN0KC00MDAsIC0zMDAsIFZJUlRVQUxfVyArIDgwMCwgVklSVFVBTF9IICsgNjAwKTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IGRyaWZ0aW5nIGNsb3VkIHNoYWRvd3Mgd2hlbiBjbG91ZENvdmVyID4gMC4xXG4gICAgaWYgKHRoaXMuc2ltLmNsb3VkQ292ZXIgPiAwLjEpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5zaW0uY2xvdWRDb3ZlciAqIDAuMjQ7XG4gICAgICB0aGlzLnNreU92ZXJsYXlHZnguZmlsbFN0eWxlKDB4OTRhM2I4LCBhbHBoYSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBjeCA9ICgodGhpcy5hbmltVGltZSAqIDQ4ICsgaSAqIDQ0MCkgJSAoVklSVFVBTF9XICsgMzAwKSkgLSAxNTA7XG4gICAgICAgIGNvbnN0IGN5ID0gMTUwICsgaSAqIDE2NTtcbiAgICAgICAgdGhpcy5za3lPdmVybGF5R2Z4LmZpbGxFbGxpcHNlKGN4LCBjeSwgMzIwLCAxMjApO1xuICAgICAgICB0aGlzLnNreU92ZXJsYXlHZnguZmlsbEVsbGlwc2UoY3ggKyA4NSwgY3kgLSAyMiwgMjIwLCA5NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VQb2x5bGluZShnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+KTogdm9pZCB7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVQb2x5bGluZShcbiAgICBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4sXG4gICAgc2VnTGVuZ3RoczogbnVtYmVyW10sXG4gICAgZGlzdDogbnVtYmVyXG4gICk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgbGV0IHJlbSA9IGRpc3Q7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdMZW5ndGhzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsZW4gPSBzZWdMZW5ndGhzW2ldO1xuICAgICAgaWYgKHJlbSA8PSBsZW4gfHwgaSA9PT0gc2VnTGVuZ3Rocy5sZW5ndGggLSAxKSB7XG4gICAgICAgIGNvbnN0IHQgPSBsZW4gPiAwID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcmVtIC8gbGVuKSkgOiAwO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkxpbmVhcihwdHNbaV0ueCwgcHRzW2kgKyAxXS54LCB0KSxcbiAgICAgICAgICB5OiBQaGFzZXIuTWF0aC5MaW5lYXIocHRzW2ldLnksIHB0c1tpICsgMV0ueSwgdCksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICByZW0gLT0gbGVuO1xuICAgIH1cbiAgICByZXR1cm4gcHRzW3B0cy5sZW5ndGggLSAxXTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdENhcmQsIEZsb3dUeXBlLCBOb2RlS2luZCwgU2hpZnRDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgaW50cm9fcm86IHtcbiAgICBpZDogJ2ludHJvX3JvJyxcbiAgICBnbG9zc2FyeVRlcm06ICdSZXZlcnNlIE9zbW9zaXMgKFJPKScsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIFNvbGFyIEJyaW5lIFJvdXRlciEnLFxuICAgIGJvZHk6XG4gICAgICBcIkhpISBJJ20gTWVudG9yIE1heWEuIE91ciBjb2FzdGFsIGNpdHkgbmVlZHMgZnJlc2ggZHJpbmtpbmcgd2F0ZXIsIGFuZCB0aGUgb2NlYW4gaXMgcmlnaHQgYmVzaWRlIHVzISBcIiArXG4gICAgICAnUmV2ZXJzZSBPc21vc2lzIChSTykgcHVzaGVzIHNlYXdhdGVyIHRocm91Z2ggYSBzdXBlci1maW5lIG1lbWJyYW5lXHUyMDE0bGlrZSBhIG1pY3Jvc2NvcGljIGNvZmZlZSBmaWx0ZXJcdTIwMTR0aGF0IGxldHMgcHVyZSB3YXRlciBwYXNzIHRocm91Z2ggd2hpbGUgY2F0Y2hpbmcgdGhlIHNhbHQuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JlYWwgZGVzYWxpbmF0aW9uIHBsYW50cyB1c2Ugc3BpcmFsLXdvdW5kIG1lbWJyYW5lcyB3aXRoIHBvcmVzIDEwMCwwMDAgdGltZXMgc21hbGxlciB0aGFuIGEgaHVtYW4gaGFpciB0byBzZXBhcmF0ZSBzYWx0IGlvbnMgZnJvbSBkcmlua2luZyB3YXRlci4nLFxuICB9LFxuICBzb2xhcl9iYXR0ZXJ5OiB7XG4gICAgaWQ6ICdzb2xhcl9iYXR0ZXJ5JyxcbiAgICBnbG9zc2FyeVRlcm06ICdTb2xhciAmIEJhdHRlcnkgQnVmZmVyJyxcbiAgICB0aXRsZTogJ0Nsb3VkIENvdmVyICYgQmF0dGVyeSBCdWZmZXJzJyxcbiAgICBib2R5OlxuICAgICAgJ1NvbGFyIHBhbmVscyBtYWtlIGNsZWFuLCBjaGVhcCBlbGVjdHJpY2l0eSB3aGVuIHRoZSBzdW4gc2hpbmVzLCBidXQgY2xvdWRzIGNhbiBwYXNzIG92ZXJoZWFkISAnICtcbiAgICAgICdDb25uZWN0aW5nIGEgQmF0dGVyeSBCdWZmZXIgc3RvcmVzIGV4dHJhIHN1bm55IHBvd2VyIGFuZCBhdXRvbWF0aWNhbGx5IHJlbGVhc2VzIGl0IGR1cmluZyBjbG91ZHMgc28geW91ciBSTyBwdW1wcyBuZXZlciBzcHV0dGVyLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdDb2FzdGFsIHNvbGFyLWRlc2FsaW5hdGlvbiBwbGFudHMgcGFpciBwaG90b3ZvbHRhaWMgYXJyYXlzIHdpdGggbGl0aGl1bS1pcm9uLXBob3NwaGF0ZSBiYXR0ZXJ5IGJhbmtzIHRvIHNtb290aCBvdXQgc3VkZGVuIGNsb3VkIHNoYWRvd3MuJyxcbiAgfSxcbiAgaGlsbHRvcF9yZXNlcnZvaXI6IHtcbiAgICBpZDogJ2hpbGx0b3BfcmVzZXJ2b2lyJyxcbiAgICBnbG9zc2FyeVRlcm06ICdIaWxsdG9wIFdhdGVyIFJlc2Vydm9pcicsXG4gICAgdGl0bGU6ICdTdG9yZSBXYXRlciBVcGhpbGwgZm9yIE5pZ2h0dGltZSEnLFxuICAgIGJvZHk6XG4gICAgICAnV2hlbiBuaWdodCBmYWxscywgc29sYXIgcGFuZWxzIHN0b3AgbWFraW5nIHBvd2VyLiBJbnN0ZWFkIG9mIGJ1cm5pbmcgZm9zc2lsIGZ1ZWxzIGF0IG5pZ2h0LCBwdW1wIGV4dHJhIGZyZXNoIHdhdGVyIFVQIHRvIHRoZSBIaWxsdG9wIFJlc2Vydm9pciBkdXJpbmcgc3VubnkgaG91cnMhICcgK1xuICAgICAgJ0F0IG5pZ2h0LCBncmF2aXR5IG5hdHVyYWxseSBmZWVkcyBzdG9yZWQgd2F0ZXIgZG93bmhpbGwgdG8gdGhlIGNpdHkuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1VzaW5nIGVsZXZhdGVkIHdhdGVyIHRhbmtzIGFzIFwid2F0ZXIgYmF0dGVyaWVzXCIgaXMgbXVjaCBjaGVhcGVyIHRoYW4gc3RvcmluZyBnaWFudCBhbW91bnRzIG9mIGVsZWN0cmljaXR5XHUyMDE0Z3Jhdml0eSBkZWxpdmVycyB3YXRlciBmb3IgZnJlZSEnLFxuICB9LFxuICBicmluZV9taW5pbmc6IHtcbiAgICBpZDogJ2JyaW5lX21pbmluZycsXG4gICAgZ2xvc3NhcnlUZXJtOiAnQnJpbmUtTWluZXJhbCBFeHRyYWN0aW9uJyxcbiAgICB0aXRsZTogJ1plcm8tSGFybSBDb2FzdGFsIFdhdGVyICYgQnJpbmUgTWluaW5nJyxcbiAgICBib2R5OlxuICAgICAgJ0xlZnRvdmVyIHNlYXdhdGVyIGFmdGVyIGRlc2FsaW5hdGlvbiBpcyBleHRyYS1zYWx0eSBcImJyaW5lLlwiIER1bXBpbmcgY29uY2VudHJhdGVkIGJyaW5lIGludG8gdGhlIG9jZWFuIGNhbiBzdWZmb2NhdGUgY29hc3RhbCBzZWFncmFzcyBiZWRzISAnICtcbiAgICAgICdSb3V0ZSB5b3VyIFJPIGJyaW5lIGludG8gdGhlIEJyaW5lLU1pbmVyYWwgRXh0cmFjdG9yIGluc3RlYWQ6IGl0IHB1bGxzIG91dCB2YWx1YWJsZSBNYWduZXNpdW0gKE1nKSBhbmQgTGl0aGl1bSAoTGkpIHdoaWxlIGtlZXBpbmcgc2VhZ3Jhc3MgMTAwJSBoZWFsdGh5IScsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdTZWF3YXRlciBicmluZSBjb250YWlucyBkaXNzb2x2ZWQgbGl0aGl1bSAoZm9yIGNsZWFuLWVuZXJneSBiYXR0ZXJpZXMpIGFuZCBtYWduZXNpdW0gKGZvciBsaWdodHdlaWdodCBtZXRhbHMpLiBNaW5pbmcgYnJpbmUgdHVybnMgd2FzdGUgaW50byB0cmVhc3VyZSEnLFxuICB9LFxuICBhY2lkX3dhc2g6IHtcbiAgICBpZDogJ2FjaWRfd2FzaCcsXG4gICAgZ2xvc3NhcnlUZXJtOiAnR2VudGxlIEFjaWQgV2FzaCBDeWNsZScsXG4gICAgdGl0bGU6ICdLZWVwaW5nIEZpbHRlcnMgQ2xlYXIgd2l0aCBBY2lkIFdhc2gnLFxuICAgIGJvZHk6XG4gICAgICAnQXMgbWluZXJhbHMgY3J5c3RhbGxpemUgaW5zaWRlIHRoZSBCcmluZSBFeHRyYWN0b3IsIGNoYWxreSBzY2FsZSBzbG93bHkgYnVpbGRzIHVwIG9uIHRoZSBmaWx0ZXJzXHUyMDE0anVzdCBsaWtlIGhhcmQtd2F0ZXIgc3BvdHMgb24gYSBrZXR0bGUuICcgK1xuICAgICAgJ1doZW4gRmlsdGVyIFNjYWxlIGNsaW1icyBhYm92ZSA1MCUsIHRhcCB0aGUgQWNpZCBXYXNoIGJ1dHRvbiB0byBydW4gYSBnZW50bGUgZmx1c2ggYW5kIHJlc3RvcmUgZnVsbCBmbG93IScsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdSZWFsIGRlc2FsaW5hdGlvbiBlbmdpbmVlcnMgcnVuIG1pbGQgY2l0cmljLWFjaWQgXCJDbGVhbi1Jbi1QbGFjZVwiIChDSVApIGN5Y2xlcyB0byBkaXNzb2x2ZSBtaW5lcmFsIHNjYWxlIHNhZmVseSB3aXRob3V0IGhhcm1pbmcgbWVtYnJhbmVzLicsXG4gIH0sXG4gIHByZXNzdXJlX3JlY292ZXJ5OiB7XG4gICAgaWQ6ICdwcmVzc3VyZV9yZWNvdmVyeScsXG4gICAgZ2xvc3NhcnlUZXJtOiAnUHJlc3N1cmUtUmVjb3ZlcnkgRXhjaGFuZ2VyJyxcbiAgICB0aXRsZTogJ1JlY3ljbGUgUHJlc3N1cmUgdG8gU2F2ZSBFbmVyZ3khJyxcbiAgICBib2R5OlxuICAgICAgJ0hpZ2gtcHJlc3N1cmUgYnJpbmUgbGVhdmluZyBhbiBSTyBtZW1icmFuZSBzdGlsbCBjYXJyaWVzIGh1Z2UgaHlkcmF1bGljIGVuZXJneS4gJyArXG4gICAgICAnQ29ubmVjdCBhIFByZXNzdXJlLVJlY292ZXJ5IEV4Y2hhbmdlciB0byByZWN5Y2xlIHRoYXQgcHJlc3N1cmUgYmFjayBpbnRvIGluY29taW5nIHNlYXdhdGVyXHUyMDE0Y3V0dGluZyBwb3dlciB1c2UgaW4gaGFsZiEgVXNlIHRoZSBib3R0b20gc2xpZGVyIHRvIHR1bmUgcmVjb3ZlcnkgKGFyb3VuZCA3NVx1MjAxMzg1JSBpcyB0aGUgc3dlZXQgc3BvdCkuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ01vZGVybiByb3RhcnkgcHJlc3N1cmUgZXhjaGFuZ2VycyByZWNvdmVyIHVwIHRvIDk2JSBvZiBicmluZSBwcmVzc3VyZSBlbmVyZ3ksIG1ha2luZyBzZWF3YXRlciBkZXNhbGluYXRpb24gb3ZlciA1MCUgbW9yZSBlbmVyZ3ktZWZmaWNpZW50IHRoYW4gMzAgeWVhcnMgYWdvIScsXG4gIH0sXG59O1xuXG4vKipcbiAqIFZhbGlkIGRpcmVjdGVkIGNvbm5lY3Rpb25zIGJldHdlZW4gbm9kZSBraW5kcyBhbmQgdGhlaXIgcmVzdWx0aW5nIHNjaGVtYXRpYyBmbG93IHR5cGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb25uZWN0aW9uRmxvd1R5cGUoZnJvbUtpbmQ6IE5vZGVLaW5kLCB0b0tpbmQ6IE5vZGVLaW5kKTogRmxvd1R5cGUgfCBudWxsIHtcbiAgaWYgKGZyb21LaW5kID09PSAnc29sYXInICYmICh0b0tpbmQgPT09ICdybycgfHwgdG9LaW5kID09PSAnYmF0dGVyeScgfHwgdG9LaW5kID09PSAnZXh0cmFjdG9yJykpIHtcbiAgICByZXR1cm4gJ3Bvd2VyJztcbiAgfVxuICBpZiAoZnJvbUtpbmQgPT09ICdiYXR0ZXJ5JyAmJiAodG9LaW5kID09PSAncm8nIHx8IHRvS2luZCA9PT0gJ2V4dHJhY3RvcicpKSB7XG4gICAgcmV0dXJuICdwb3dlcic7XG4gIH1cbiAgaWYgKGZyb21LaW5kID09PSAnaW50YWtlJyAmJiB0b0tpbmQgPT09ICdybycpIHtcbiAgICByZXR1cm4gJ3NlYXdhdGVyJztcbiAgfVxuICBpZiAoZnJvbUtpbmQgPT09ICdybycgJiYgKHRvS2luZCA9PT0gJ2NpdHknIHx8IHRvS2luZCA9PT0gJ3Jlc2Vydm9pcicpKSB7XG4gICAgcmV0dXJuICdmcmVzaCc7XG4gIH1cbiAgaWYgKGZyb21LaW5kID09PSAncmVzZXJ2b2lyJyAmJiB0b0tpbmQgPT09ICdjaXR5Jykge1xuICAgIHJldHVybiAnZnJlc2gnO1xuICB9XG4gIGlmIChmcm9tS2luZCA9PT0gJ3JvJyAmJiB0b0tpbmQgPT09ICdleHRyYWN0b3InKSB7XG4gICAgcmV0dXJuICdicmluZSc7XG4gIH1cbiAgaWYgKGZyb21LaW5kID09PSAncm8nICYmIHRvS2luZCA9PT0gJ2V4Y2hhbmdlcicpIHtcbiAgICByZXR1cm4gJ3ByZXNzdXJlJztcbiAgfVxuICBpZiAoZnJvbUtpbmQgPT09ICdleGNoYW5nZXInICYmIHRvS2luZCA9PT0gJ3JvJykge1xuICAgIHJldHVybiAncHJlc3N1cmUnO1xuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgY29uc3QgU0hJRlRTOiBTaGlmdENvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbnVtYmVyOiAxLFxuICAgIG5hbWU6ICdGaXJzdCBDbGVhbiBHYWxsb24nLFxuICAgIHN1YnRpdGxlOiAnR3VpZGVkIERyeSBSdW46IFBvd2VyIGFuZCBwaXBlIHlvdXIgZmlyc3QgUmV2ZXJzZS1Pc21vc2lzIGxvb3AuJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2ludGFrZTEnLCBraW5kOiAnaW50YWtlJywgbGFiZWw6ICdTZWF3YXRlciBJbnRha2UnLCB4OiAzNTAsIHk6IDQwMCB9LFxuICAgICAgeyBpZDogJ3NvbGFyMScsIGtpbmQ6ICdzb2xhcicsIGxhYmVsOiAnU29sYXIgQXJyYXknLCB4OiA2NDAsIHk6IDIyMiB9LFxuICAgICAgeyBpZDogJ3JvMScsIGtpbmQ6ICdybycsIGxhYmVsOiAnUk8gTWVtYnJhbmUnLCB4OiA2NDAsIHk6IDQwMCB9LFxuICAgICAgeyBpZDogJ2NpdHkxJywga2luZDogJ2NpdHknLCBsYWJlbDogJ0NpdHkgV2F0ZXIgSHViJywgeDogOTg1LCB5OiA0MDAgfSxcbiAgICBdLFxuICAgIHdhdGVyR29hbDogNjAsXG4gICAgbWluZXJhbEdvYWw6IDAsXG4gICAgbWluU2VhZ3Jhc3M6IDgwLFxuICAgIGhhc0RheU5pZ2h0Q3ljbGU6IGZhbHNlLFxuICAgIGJyaW5lRGFtYWdlc1NlYWdyYXNzOiBmYWxzZSxcbiAgICBoYXNFeGNoYW5nZXJDb250cm9sOiBmYWxzZSxcbiAgICBoYXNBY2lkV2FzaENvbnRyb2w6IGZhbHNlLFxuICAgIGRheUR1cmF0aW9uU2Vjb25kczogNzAsXG4gICAgY2l0eURlbWFuZFJhdGU6IDIuMixcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ2ludHJvX3JvJ10sXG4gICAgdHV0b3JpYWxTdGVwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N0ZXBfc29sYXJfcm8nLFxuICAgICAgICBwcm9tcHRIdG1sOiAnPHN0cm9uZz5TdGVwIDEgb2YgNDo8L3N0cm9uZz4gQ2xpY2sgb3IgZHJhZyBmcm9tIDxzdHJvbmc+U29sYXIgQXJyYXk8L3N0cm9uZz4gdG8gPHN0cm9uZz5STyBNZW1icmFuZTwvc3Ryb25nPiB0byBzdXBwbHkgY2xlYW4gcG93ZXIuJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ3NvbGFyMScsXG4gICAgICAgIGhpZ2hsaWdodFRvOiAncm8xJyxcbiAgICAgICAgY2hlY2s6ICdjb25uZWN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RlcF9pbnRha2Vfcm8nLFxuICAgICAgICBwcm9tcHRIdG1sOiAnPHN0cm9uZz5TdGVwIDIgb2YgNDo8L3N0cm9uZz4gQ29ubmVjdCA8c3Ryb25nPlNlYXdhdGVyIEludGFrZTwvc3Ryb25nPiB0byA8c3Ryb25nPlJPIE1lbWJyYW5lPC9zdHJvbmc+IHRvIHB1bXAgb2NlYW4gd2F0ZXIgaW4uJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ2ludGFrZTEnLFxuICAgICAgICBoaWdobGlnaHRUbzogJ3JvMScsXG4gICAgICAgIGNoZWNrOiAnY29ubmVjdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0ZXBfcm9fY2l0eScsXG4gICAgICAgIHByb21wdEh0bWw6ICc8c3Ryb25nPlN0ZXAgMyBvZiA0Ojwvc3Ryb25nPiBDb25uZWN0IDxzdHJvbmc+Uk8gTWVtYnJhbmU8L3N0cm9uZz4gdG8gPHN0cm9uZz5DaXR5IFdhdGVyIEh1Yjwvc3Ryb25nPiB0byBkZWxpdmVyIGZyZXNoIGRyaW5raW5nIHdhdGVyIScsXG4gICAgICAgIGhpZ2hsaWdodEZyb206ICdybzEnLFxuICAgICAgICBoaWdobGlnaHRUbzogJ2NpdHkxJyxcbiAgICAgICAgY2hlY2s6ICdjb25uZWN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RlcF9kZWxpdmVyX3dhdGVyJyxcbiAgICAgICAgcHJvbXB0SHRtbDogJzxzdHJvbmc+U3RlcCA0IG9mIDQ6PC9zdHJvbmc+IEF3ZXNvbWUhIFdhdGNoIHB1cmUgd2F0ZXIgcHVsc2UgdG8gdGhlIGNpdHkgdW50aWwgeW91IHJlYWNoIDxzdHJvbmc+NjAgZ2FsPC9zdHJvbmc+IScsXG4gICAgICAgIGNoZWNrOiAnd2F0ZXInLFxuICAgICAgICB0YXJnZXRWYWx1ZTogNjAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBudW1iZXI6IDIsXG4gICAgbmFtZTogJ1N1biwgQ2xvdWRzICYgR3Jhdml0eScsXG4gICAgc3VidGl0bGU6ICdCdWZmZXIgY2xvdWQgY292ZXIgd2l0aCBiYXR0ZXJpZXMgYW5kIHN0b3JlIGRheXRpbWUgd2F0ZXIgdXBoaWxsIGZvciBuaWdodGZhbGwuJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2ludGFrZTEnLCBraW5kOiAnaW50YWtlJywgbGFiZWw6ICdTZWF3YXRlciBJbnRha2UnLCB4OiAzMzUsIHk6IDQwNSB9LFxuICAgICAgeyBpZDogJ3NvbGFyMScsIGtpbmQ6ICdzb2xhcicsIGxhYmVsOiAnU29sYXIgQXJyYXknLCB4OiA1MjUsIHk6IDE4NSB9LFxuICAgICAgeyBpZDogJ2JhdHRlcnkxJywga2luZDogJ2JhdHRlcnknLCBsYWJlbDogJ0JhdHRlcnkgQnVmZmVyJywgeDogNzI1LCB5OiAxODUgfSxcbiAgICAgIHsgaWQ6ICdybzEnLCBraW5kOiAncm8nLCBsYWJlbDogJ1JPIE1lbWJyYW5lJywgeDogNjI1LCB5OiA0MDUgfSxcbiAgICAgIHsgaWQ6ICdyZXNlcnZvaXIxJywga2luZDogJ3Jlc2Vydm9pcicsIGxhYmVsOiAnSGlsbHRvcCBSZXNlcnZvaXInLCB4OiA5NjAsIHk6IDIwNSB9LFxuICAgICAgeyBpZDogJ2NpdHkxJywga2luZDogJ2NpdHknLCBsYWJlbDogJ0NpdHkgV2F0ZXIgSHViJywgeDogMTAwNSwgeTogNDQ1IH0sXG4gICAgXSxcbiAgICBpbml0aWFsQ29ubmVjdGlvbnM6IFtcbiAgICAgIFsnaW50YWtlMScsICdybzEnXSxcbiAgICAgIFsnc29sYXIxJywgJ3JvMSddLFxuICAgICAgWydybzEnLCAnY2l0eTEnXSxcbiAgICBdLFxuICAgIHdhdGVyR29hbDogMTIwLFxuICAgIG1pbmVyYWxHb2FsOiAwLFxuICAgIG1pblNlYWdyYXNzOiA4MCxcbiAgICBoYXNEYXlOaWdodEN5Y2xlOiB0cnVlLFxuICAgIGJyaW5lRGFtYWdlc1NlYWdyYXNzOiBmYWxzZSxcbiAgICBoYXNFeGNoYW5nZXJDb250cm9sOiBmYWxzZSxcbiAgICBoYXNBY2lkV2FzaENvbnRyb2w6IGZhbHNlLFxuICAgIGRheUR1cmF0aW9uU2Vjb25kczogNTYsXG4gICAgY2l0eURlbWFuZFJhdGU6IDIuNixcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ3NvbGFyX2JhdHRlcnknLCAnaGlsbHRvcF9yZXNlcnZvaXInXSxcbiAgICB0dXRvcmlhbFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RlcF9zb2xhcl9iYXQnLFxuICAgICAgICBwcm9tcHRIdG1sOiAnPHN0cm9uZz5UaXA6PC9zdHJvbmc+IENvbm5lY3QgPHN0cm9uZz5Tb2xhciBBcnJheSBcdTIxOTIgQmF0dGVyeSBCdWZmZXI8L3N0cm9uZz4gYW5kIDxzdHJvbmc+QmF0dGVyeSBCdWZmZXIgXHUyMTkyIFJPIE1lbWJyYW5lPC9zdHJvbmc+IGZvciBjbG91ZCBiYWNrdXAhJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ3NvbGFyMScsXG4gICAgICAgIGhpZ2hsaWdodFRvOiAnYmF0dGVyeTEnLFxuICAgICAgICBjaGVjazogJ2Nvbm5lY3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGVwX3JvX3JlcycsXG4gICAgICAgIHByb21wdEh0bWw6ICc8c3Ryb25nPkdyYXZpdHkgU3RvcmFnZTo8L3N0cm9uZz4gUm91dGUgPHN0cm9uZz5STyBNZW1icmFuZSBcdTIxOTIgSGlsbHRvcCBSZXNlcnZvaXI8L3N0cm9uZz4gYW5kIDxzdHJvbmc+SGlsbHRvcCBSZXNlcnZvaXIgXHUyMTkyIENpdHkgV2F0ZXIgSHViPC9zdHJvbmc+IGZvciBuaWdodHRpbWUgd2F0ZXIhJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ3JvMScsXG4gICAgICAgIGhpZ2hsaWdodFRvOiAncmVzZXJ2b2lyMScsXG4gICAgICAgIGNoZWNrOiAnY29ubmVjdCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBudW1iZXI6IDMsXG4gICAgbmFtZTogJ1NhbHQgdG8gVHJlYXN1cmUnLFxuICAgIHN1YnRpdGxlOiAnTWluZSBNYWduZXNpdW0gJiBMaXRoaXVtIGZyb20gYnJpbmUgYW5kIHJ1biBBY2lkIFdhc2ggY3ljbGVzIHRvIHByb3RlY3Qgc2VhZ3Jhc3MuJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2ludGFrZTEnLCBraW5kOiAnaW50YWtlJywgbGFiZWw6ICdTZWF3YXRlciBJbnRha2UnLCB4OiAzMjUsIHk6IDM4MCB9LFxuICAgICAgeyBpZDogJ3NvbGFyMScsIGtpbmQ6ICdzb2xhcicsIGxhYmVsOiAnU29sYXIgQXJyYXknLCB4OiA1MDUsIHk6IDE3NSB9LFxuICAgICAgeyBpZDogJ2JhdHRlcnkxJywga2luZDogJ2JhdHRlcnknLCBsYWJlbDogJ0JhdHRlcnkgQnVmZmVyJywgeDogNjk1LCB5OiAxNzUgfSxcbiAgICAgIHsgaWQ6ICdybzEnLCBraW5kOiAncm8nLCBsYWJlbDogJ1JPIE1lbWJyYW5lJywgeDogNjA1LCB5OiAzODAgfSxcbiAgICAgIHsgaWQ6ICdleHRyYWN0b3IxJywga2luZDogJ2V4dHJhY3RvcicsIGxhYmVsOiAnQnJpbmUgRXh0cmFjdG9yJywgeDogNjA1LCB5OiA1NjUgfSxcbiAgICAgIHsgaWQ6ICdyZXNlcnZvaXIxJywga2luZDogJ3Jlc2Vydm9pcicsIGxhYmVsOiAnSGlsbHRvcCBSZXNlcnZvaXInLCB4OiA5NjAsIHk6IDE5NSB9LFxuICAgICAgeyBpZDogJ2NpdHkxJywga2luZDogJ2NpdHknLCBsYWJlbDogJ0NpdHkgV2F0ZXIgSHViJywgeDogMTAxMCwgeTogNDIwIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQ29ubmVjdGlvbnM6IFtcbiAgICAgIFsnaW50YWtlMScsICdybzEnXSxcbiAgICAgIFsnc29sYXIxJywgJ3JvMSddLFxuICAgICAgWydzb2xhcjEnLCAnYmF0dGVyeTEnXSxcbiAgICAgIFsnYmF0dGVyeTEnLCAncm8xJ10sXG4gICAgICBbJ3JvMScsICdyZXNlcnZvaXIxJ10sXG4gICAgICBbJ3Jlc2Vydm9pcjEnLCAnY2l0eTEnXSxcbiAgICAgIFsncm8xJywgJ2NpdHkxJ10sXG4gICAgXSxcbiAgICB3YXRlckdvYWw6IDE0MCxcbiAgICBtaW5lcmFsR29hbDogNDAsXG4gICAgbWluU2VhZ3Jhc3M6IDg1LFxuICAgIGhhc0RheU5pZ2h0Q3ljbGU6IHRydWUsXG4gICAgYnJpbmVEYW1hZ2VzU2VhZ3Jhc3M6IHRydWUsXG4gICAgaGFzRXhjaGFuZ2VyQ29udHJvbDogZmFsc2UsXG4gICAgaGFzQWNpZFdhc2hDb250cm9sOiB0cnVlLFxuICAgIGRheUR1cmF0aW9uU2Vjb25kczogNjAsXG4gICAgY2l0eURlbWFuZFJhdGU6IDIuOCxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ2JyaW5lX21pbmluZycsICdhY2lkX3dhc2gnXSxcbiAgICB0dXRvcmlhbFN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RlcF9yb19leHQnLFxuICAgICAgICBwcm9tcHRIdG1sOiAnPHN0cm9uZz5Qcm90ZWN0IFNlYWdyYXNzITwvc3Ryb25nPiBDb25uZWN0IDxzdHJvbmc+Uk8gTWVtYnJhbmUgXHUyMTkyIEJyaW5lIEV4dHJhY3Rvcjwvc3Ryb25nPiB0byBzdG9wIHNhbHR5IGJyaW5lIGRpc2NoYXJnZSBhbmQgbWluZSBNZyAmYW1wOyBMaSEnLFxuICAgICAgICBoaWdobGlnaHRGcm9tOiAncm8xJyxcbiAgICAgICAgaGlnaGxpZ2h0VG86ICdleHRyYWN0b3IxJyxcbiAgICAgICAgY2hlY2s6ICdjb25uZWN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RlcF9wb3dlcl9leHQnLFxuICAgICAgICBwcm9tcHRIdG1sOiAnPHN0cm9uZz5Qb3dlciB0aGUgUmVmaW5lcnk6PC9zdHJvbmc+IENvbm5lY3QgPHN0cm9uZz5CYXR0ZXJ5IEJ1ZmZlcjwvc3Ryb25nPiBvciA8c3Ryb25nPlNvbGFyIEFycmF5PC9zdHJvbmc+IHRvIDxzdHJvbmc+QnJpbmUgRXh0cmFjdG9yPC9zdHJvbmc+LCBhbmQgdXNlIDxzdHJvbmc+QWNpZCBXYXNoPC9zdHJvbmc+IHdoZW4gc2NhbGUgcmlzZXMhJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ2JhdHRlcnkxJyxcbiAgICAgICAgaGlnaGxpZ2h0VG86ICdleHRyYWN0b3IxJyxcbiAgICAgICAgY2hlY2s6ICdjb25uZWN0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG51bWJlcjogNCxcbiAgICBuYW1lOiAnTWFzdGVyIFdhdGVyLUVuZXJneSBOZXh1cycsXG4gICAgc3VidGl0bGU6ICdUdW5lIFByZXNzdXJlLVJlY292ZXJ5IEV4Y2hhbmdlcnMgdG8gYWNoaWV2ZSBoaWdoLWVmZmljaWVuY3ksIHplcm8taGFybSBjb2FzdGFsIHdhdGVyLicsXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgaWQ6ICdpbnRha2UxJywga2luZDogJ2ludGFrZScsIGxhYmVsOiAnU2Vhd2F0ZXIgSW50YWtlJywgeDogMzE1LCB5OiAzODUgfSxcbiAgICAgIHsgaWQ6ICdzb2xhcjEnLCBraW5kOiAnc29sYXInLCBsYWJlbDogJ1NvbGFyIEFycmF5JywgeDogNDg1LCB5OiAxNjggfSxcbiAgICAgIHsgaWQ6ICdiYXR0ZXJ5MScsIGtpbmQ6ICdiYXR0ZXJ5JywgbGFiZWw6ICdCYXR0ZXJ5IEJ1ZmZlcicsIHg6IDY4NSwgeTogMTY4IH0sXG4gICAgICB7IGlkOiAnZXhjaGFuZ2VyMScsIGtpbmQ6ICdleGNoYW5nZXInLCBsYWJlbDogJ1ByZXNzdXJlIEV4Y2hhbmdlcicsIHg6IDQ3MCwgeTogNTU1IH0sXG4gICAgICB7IGlkOiAncm8xJywga2luZDogJ3JvJywgbGFiZWw6ICdSTyBNZW1icmFuZScsIHg6IDYwNSwgeTogMzc1IH0sXG4gICAgICB7IGlkOiAnZXh0cmFjdG9yMScsIGtpbmQ6ICdleHRyYWN0b3InLCBsYWJlbDogJ0JyaW5lIEV4dHJhY3RvcicsIHg6IDc1NSwgeTogNTU1IH0sXG4gICAgICB7IGlkOiAncmVzZXJ2b2lyMScsIGtpbmQ6ICdyZXNlcnZvaXInLCBsYWJlbDogJ0hpbGx0b3AgUmVzZXJ2b2lyJywgeDogOTY1LCB5OiAxODUgfSxcbiAgICAgIHsgaWQ6ICdjaXR5MScsIGtpbmQ6ICdjaXR5JywgbGFiZWw6ICdDaXR5IFdhdGVyIEh1YicsIHg6IDEwMjAsIHk6IDQxNSB9LFxuICAgIF0sXG4gICAgaW5pdGlhbENvbm5lY3Rpb25zOiBbXG4gICAgICBbJ2ludGFrZTEnLCAncm8xJ10sXG4gICAgICBbJ3NvbGFyMScsICdiYXR0ZXJ5MSddLFxuICAgICAgWydiYXR0ZXJ5MScsICdybzEnXSxcbiAgICAgIFsncm8xJywgJ3Jlc2Vydm9pcjEnXSxcbiAgICAgIFsncmVzZXJ2b2lyMScsICdjaXR5MSddLFxuICAgICAgWydybzEnLCAnY2l0eTEnXSxcbiAgICAgIFsncm8xJywgJ2V4dHJhY3RvcjEnXSxcbiAgICAgIFsnYmF0dGVyeTEnLCAnZXh0cmFjdG9yMSddLFxuICAgIF0sXG4gICAgd2F0ZXJHb2FsOiAyMDAsXG4gICAgbWluZXJhbEdvYWw6IDcwLFxuICAgIG1pblNlYWdyYXNzOiA5MCxcbiAgICBoYXNEYXlOaWdodEN5Y2xlOiB0cnVlLFxuICAgIGJyaW5lRGFtYWdlc1NlYWdyYXNzOiB0cnVlLFxuICAgIGhhc0V4Y2hhbmdlckNvbnRyb2w6IHRydWUsXG4gICAgaGFzQWNpZFdhc2hDb250cm9sOiB0cnVlLFxuICAgIGRheUR1cmF0aW9uU2Vjb25kczogNjQsXG4gICAgY2l0eURlbWFuZFJhdGU6IDMuMSxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ3ByZXNzdXJlX3JlY292ZXJ5J10sXG4gICAgdHV0b3JpYWxTdGVwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N0ZXBfcm9fZXhjaCcsXG4gICAgICAgIHByb21wdEh0bWw6ICc8c3Ryb25nPkVuZXJneSBTYXZlcjo8L3N0cm9uZz4gQ29ubmVjdCA8c3Ryb25nPlJPIE1lbWJyYW5lIFx1MjE5MiBQcmVzc3VyZSBFeGNoYW5nZXI8L3N0cm9uZz4gYW5kIHR1bmUgdGhlIDxzdHJvbmc+UHJlc3N1cmUgUmVjb3Zlcnk8L3N0cm9uZz4gc2xpZGVyIGF0IHRoZSBib3R0b20hJyxcbiAgICAgICAgaGlnaGxpZ2h0RnJvbTogJ3JvMScsXG4gICAgICAgIGhpZ2hsaWdodFRvOiAnZXhjaGFuZ2VyMScsXG4gICAgICAgIGNoZWNrOiAnY29ubmVjdCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT05DRVBUX0NBUkRTLCBnZXRDb25uZWN0aW9uRmxvd1R5cGUsIFNISUZUUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdENhcmQsXG4gIEZsb3dUeXBlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTm9kZVJ1bnRpbWUsXG4gIFBpcGVDb25uZWN0aW9uLFxuICBTaGlmdENvbmZpZyxcbiAgVG9vbE1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIGNvbmNlcHQ6IChjYXJkOiBDb25jZXB0Q2FyZCkgPT4gdm9pZDtcbiAgY29ubmVjdGVkOiAoY29ubjogUGlwZUNvbm5lY3Rpb24pID0+IHZvaWQ7XG4gIGRpc2Nvbm5lY3RlZDogKGNvbm46IFBpcGVDb25uZWN0aW9uKSA9PiB2b2lkO1xuICBhY2lkV2FzaDogKCkgPT4gdm9pZDtcbiAgbWluZXJhbENoaW1lOiAoKSA9PiB2b2lkO1xuICB3YXJuaW5nOiAocmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHNoaWZ0RW5kOiAod29uOiBib29sZWFuLCByZWFzb246IHN0cmluZykgPT4gdm9pZDtcbiAgc2hpZnRMb2FkZWQ6IChzaGlmdDogU2hpZnRDb25maWcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNhbFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHVibGljIHNoaWZ0SW5kZXggPSAwO1xuICBwdWJsaWMgc2hpZnQ6IFNoaWZ0Q29uZmlnID0gU0hJRlRTWzBdO1xuICBwdWJsaWMgbm9kZXM6IE1hcDxzdHJpbmcsIE5vZGVSdW50aW1lPiA9IG5ldyBNYXAoKTtcbiAgcHVibGljIGNvbm5lY3Rpb25zOiBQaXBlQ29ubmVjdGlvbltdID0gW107XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHdhdGVyRGVsaXZlcmVkID0gMDtcbiAgcHVibGljIG1pbmVyYWxzTWluZWQgPSAwO1xuICBwdWJsaWMgc2VhZ3Jhc3NIZWFsdGggPSAxMDA7XG5cbiAgcHVibGljIGRheVByb2dyZXNzID0gMC4yODsgLy8gc3RhcnRzIGFyb3VuZCAwOTowMCBzdW5ueSBtb3JuaW5nXG4gIHB1YmxpYyBzdW5saWdodCA9IDEuMDtcbiAgcHVibGljIGNsb3VkQ292ZXIgPSAwLjA7XG4gIHB1YmxpYyBza3lTdGF0ZTogJ3N1bm55JyB8ICdjbG91ZHknIHwgJ2R1c2snIHwgJ25pZ2h0JyA9ICdzdW5ueSc7XG5cbiAgcHVibGljIHByZXNzdXJlUmVjb3ZlcnkgPSA3NTsgLy8gMzAuLjk1JVxuICBwdWJsaWMgYnJpbmVEaXNjaGFyZ2luZyA9IGZhbHNlO1xuICBwdWJsaWMgc3BlZWRNdWx0aXBsaWVyOiAxIHwgMiA9IDE7XG4gIHB1YmxpYyB0b29sTW9kZTogVG9vbE1vZGUgPSAnY29ubmVjdCc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIG1vZGFsUGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgcHVibGljIHdvblNoaWZ0ID0gZmFsc2U7XG4gIHB1YmxpYyBsb3N0U2hpZnQgPSBmYWxzZTtcbiAgcHVibGljIGZhaWxSZWFzb24gPSAnJztcblxuICBwdWJsaWMgdW5sb2NrZWRDb25jZXB0czogU2V0PHN0cmluZz4gPSBuZXcgU2V0KFsnaW50cm9fcm8nXSk7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBtaW5lcmFsQ2hpbWVBY2N1bXVsYXRvciA9IDA7XG4gIHByaXZhdGUgd2FybmluZ0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBmb3VsaW5nV2FybmluZ1NlbnQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMubG9hZFNoaWZ0KDAsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRTaGlmdCgwLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU2hpZnQoaW5kZXg6IG51bWJlciwgdHJpZ2dlckNvbmNlcHRzID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTSElGVFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnNoaWZ0SW5kZXggPSBjbGFtcGVkO1xuICAgIHRoaXMuc2hpZnQgPSBTSElGVFNbY2xhbXBlZF07XG5cbiAgICB0aGlzLm5vZGVzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBjZmcgb2YgdGhpcy5zaGlmdC5ub2Rlcykge1xuICAgICAgdGhpcy5ub2Rlcy5zZXQoY2ZnLmlkLCB7XG4gICAgICAgIC4uLmNmZyxcbiAgICAgICAgbGV2ZWw6IGNmZy5raW5kID09PSAnYmF0dGVyeScgPyAwLjU1IDogY2ZnLmtpbmQgPT09ICdyZXNlcnZvaXInID8gMC4yNSA6IDAsXG4gICAgICAgIGFjdGl2aXR5OiAwLFxuICAgICAgICBmb3VsaW5nOiAwLFxuICAgICAgICBhY2lkV2FzaFRpbWVyOiAwLFxuICAgICAgICByZWFkb3V0OiAnJyxcbiAgICAgICAgd2FybmluZzogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbm5lY3Rpb25zID0gW107XG4gICAgaWYgKHRoaXMuc2hpZnQuaW5pdGlhbENvbm5lY3Rpb25zKSB7XG4gICAgICBmb3IgKGNvbnN0IFtmcm9tSWQsIHRvSWRdIG9mIHRoaXMuc2hpZnQuaW5pdGlhbENvbm5lY3Rpb25zKSB7XG4gICAgICAgIHRoaXMuY29ubmVjdChmcm9tSWQsIHRvSWQsIHRydWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMud2F0ZXJEZWxpdmVyZWQgPSAwO1xuICAgIHRoaXMubWluZXJhbHNNaW5lZCA9IDA7XG4gICAgdGhpcy5zZWFncmFzc0hlYWx0aCA9IDEwMDtcbiAgICB0aGlzLmRheVByb2dyZXNzID0gMC4yNjtcbiAgICB0aGlzLnN1bmxpZ2h0ID0gMS4wO1xuICAgIHRoaXMuY2xvdWRDb3ZlciA9IDAuMDtcbiAgICB0aGlzLnNreVN0YXRlID0gJ3N1bm55JztcbiAgICB0aGlzLmJyaW5lRGlzY2hhcmdpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLndvblNoaWZ0ID0gZmFsc2U7XG4gICAgdGhpcy5sb3N0U2hpZnQgPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxSZWFzb24gPSAnJztcbiAgICB0aGlzLm1pbmVyYWxDaGltZUFjY3VtdWxhdG9yID0gMDtcbiAgICB0aGlzLndhcm5pbmdDb29sZG93biA9IDA7XG4gICAgdGhpcy5mb3VsaW5nV2FybmluZ1NlbnQgPSBmYWxzZTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzaGlmdExvYWRlZCcsIHRoaXMuc2hpZnQpO1xuXG4gICAgaWYgKHRyaWdnZXJDb25jZXB0cyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBmb3IgKGNvbnN0IGNpZCBvZiB0aGlzLnNoaWZ0LmludHJvQ29uY2VwdHMpIHtcbiAgICAgICAgdGhpcy51bmxvY2tBbmRTaG93Q29uY2VwdChjaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTaG93Q29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWRDb25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICBpZiAoIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpICYmIENPTkNFUFRfQ0FSRFNbY29uY2VwdElkXSkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCBDT05DRVBUX0NBUkRTW2NvbmNlcHRJZF0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjYW5Db25uZWN0KGZyb21JZDogc3RyaW5nLCB0b0lkOiBzdHJpbmcpOiBGbG93VHlwZSB8IG51bGwge1xuICAgIGlmIChmcm9tSWQgPT09IHRvSWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGZyb20gPSB0aGlzLm5vZGVzLmdldChmcm9tSWQpO1xuICAgIGNvbnN0IHRvID0gdGhpcy5ub2Rlcy5nZXQodG9JZCk7XG4gICAgaWYgKCFmcm9tIHx8ICF0bykgcmV0dXJuIG51bGw7XG4gICAgaWYgKHRoaXMuY29ubmVjdGlvbnMuc29tZSgoYykgPT4gYy5mcm9tID09PSBmcm9tSWQgJiYgYy50byA9PT0gdG9JZCkpIHJldHVybiBudWxsO1xuICAgIC8vIFByZXZlbnQgcmV2ZXJzZSBkdXBsaWNhdGUgZm9yIHN5bW1ldHJpYyBwcmVzc3VyZSBleGNoYW5nZXJcbiAgICBpZiAoXG4gICAgICAoZnJvbS5raW5kID09PSAncm8nICYmIHRvLmtpbmQgPT09ICdleGNoYW5nZXInKSB8fFxuICAgICAgKGZyb20ua2luZCA9PT0gJ2V4Y2hhbmdlcicgJiYgdG8ua2luZCA9PT0gJ3JvJylcbiAgICApIHtcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5jb25uZWN0aW9ucy5zb21lKFxuICAgICAgICAgIChjKSA9PiAoYy5mcm9tID09PSBmcm9tSWQgJiYgYy50byA9PT0gdG9JZCkgfHwgKGMuZnJvbSA9PT0gdG9JZCAmJiBjLnRvID09PSBmcm9tSWQpXG4gICAgICAgIClcbiAgICAgICkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGdldENvbm5lY3Rpb25GbG93VHlwZShmcm9tLmtpbmQsIHRvLmtpbmQpO1xuICB9XG5cbiAgcHVibGljIGNvbm5lY3QoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZywgc2lsZW50ID0gZmFsc2UpOiBib29sZWFuIHtcbiAgICBjb25zdCBmbG93VHlwZSA9IHRoaXMuY2FuQ29ubmVjdChmcm9tSWQsIHRvSWQpO1xuICAgIGlmICghZmxvd1R5cGUpIHtcbiAgICAgIC8vIEFsc28gYWxsb3cgZHJhZ2dpbmcgaW4gcmV2ZXJzZSBkaXJlY3Rpb24gaWYgdGhhdCdzIHRoZSB2YWxpZCBlbmdpbmVlcmluZyBkaXJlY3Rpb24hXG4gICAgICBjb25zdCByZXZUeXBlID0gdGhpcy5jYW5Db25uZWN0KHRvSWQsIGZyb21JZCk7XG4gICAgICBpZiAocmV2VHlwZSkge1xuICAgICAgICByZXR1cm4gdGhpcy5jb25uZWN0KHRvSWQsIGZyb21JZCwgc2lsZW50KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBjb25uOiBQaXBlQ29ubmVjdGlvbiA9IHtcbiAgICAgIGlkOiBgJHtmcm9tSWR9LT4ke3RvSWR9YCxcbiAgICAgIGZyb206IGZyb21JZCxcbiAgICAgIHRvOiB0b0lkLFxuICAgICAgZmxvd1R5cGUsXG4gICAgICBmbG93UmF0ZTogMCxcbiAgICB9O1xuICAgIHRoaXMuY29ubmVjdGlvbnMucHVzaChjb25uKTtcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcygpO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmVtaXQoJ2Nvbm5lY3RlZCcsIGNvbm4pO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNjb25uZWN0KGZyb21JZDogc3RyaW5nLCB0b0lkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLmNvbm5lY3Rpb25zLmZpbmRJbmRleChcbiAgICAgIChjKSA9PiAoYy5mcm9tID09PSBmcm9tSWQgJiYgYy50byA9PT0gdG9JZCkgfHwgKGMuZnJvbSA9PT0gdG9JZCAmJiBjLnRvID09PSBmcm9tSWQpXG4gICAgKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IFtyZW1vdmVkXSA9IHRoaXMuY29ubmVjdGlvbnMuc3BsaWNlKGlkeCwgMSk7XG4gICAgdGhpcy5lbWl0KCdkaXNjb25uZWN0ZWQnLCByZW1vdmVkKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNjb25uZWN0QnlJZChjb25uSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuY29ubmVjdGlvbnMuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSBjb25uSWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgW3JlbW92ZWRdID0gdGhpcy5jb25uZWN0aW9ucy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLmVtaXQoJ2Rpc2Nvbm5lY3RlZCcsIHJlbW92ZWQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGhhc0Nvbm5lY3Rpb24oYTogc3RyaW5nLCBiOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jb25uZWN0aW9ucy5zb21lKFxuICAgICAgKGMpID0+IChjLmZyb20gPT09IGEgJiYgYy50byA9PT0gYikgfHwgKGMuZnJvbSA9PT0gYiAmJiBjLnRvID09PSBhKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0UHJlc3N1cmVSZWNvdmVyeShwY3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHJlc3N1cmVSZWNvdmVyeSA9IE1hdGgubWF4KDMwLCBNYXRoLm1pbig5NSwgTWF0aC5yb3VuZChwY3QpKSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckFjaWRXYXNoKCk6IGJvb2xlYW4ge1xuICAgIGxldCB0cmlnZ2VyZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKG5vZGUua2luZCA9PT0gJ2V4dHJhY3RvcicgJiYgbm9kZS5hY2lkV2FzaFRpbWVyIDw9IDAgJiYgbm9kZS5mb3VsaW5nID4gMC4wNSkge1xuICAgICAgICBub2RlLmFjaWRXYXNoVGltZXIgPSAzLjA7XG4gICAgICAgIHRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0cmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMuZm91bGluZ1dhcm5pbmdTZW50ID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXQoJ2FjaWRXYXNoJyk7XG4gICAgfVxuICAgIHJldHVybiB0cmlnZ2VyZWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0RXh0cmFjdG9yRm91bGluZ1BjdCgpOiBudW1iZXIge1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAobm9kZS5raW5kID09PSAnZXh0cmFjdG9yJykge1xuICAgICAgICByZXR1cm4gTWF0aC5yb3VuZChub2RlLmZvdWxpbmcgKiAxMDApO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gMDtcbiAgfVxuXG4gIHB1YmxpYyBpc0FjaWRXYXNoaW5nKCk6IGJvb2xlYW4ge1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAobm9kZS5raW5kID09PSAnZXh0cmFjdG9yJyAmJiBub2RlLmFjaWRXYXNoVGltZXIgPiAwKSB7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlVHV0b3JpYWxTdGVwKCkge1xuICAgIGNvbnN0IHN0ZXBzID0gdGhpcy5zaGlmdC50dXRvcmlhbFN0ZXBzO1xuICAgIGlmICghc3RlcHMgfHwgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA+PSBzdGVwcy5sZW5ndGgpIHJldHVybiBudWxsO1xuICAgIHJldHVybiBzdGVwc1t0aGlzLnR1dG9yaWFsU3RlcEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tUdXRvcmlhbFByb2dyZXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gdGhpcy5zaGlmdC50dXRvcmlhbFN0ZXBzO1xuICAgIGlmICghc3RlcHMpIHJldHVybjtcbiAgICB3aGlsZSAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA8IHN0ZXBzLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IHN0ZXBzW3RoaXMudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgICAgaWYgKHN0ZXAuY2hlY2sgPT09ICdjb25uZWN0JyAmJiBzdGVwLmhpZ2hsaWdodEZyb20gJiYgc3RlcC5oaWdobGlnaHRUbykge1xuICAgICAgICBpZiAodGhpcy5oYXNDb25uZWN0aW9uKHN0ZXAuaGlnaGxpZ2h0RnJvbSwgc3RlcC5oaWdobGlnaHRUbykpIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4Kys7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc3RlcC5jaGVjayA9PT0gJ3dhdGVyJyAmJiBzdGVwLnRhcmdldFZhbHVlICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgaWYgKHRoaXMud2F0ZXJEZWxpdmVyZWQgPj0gc3RlcC50YXJnZXRWYWx1ZSkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXgrKztcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMubW9kYWxQYXVzZWQgfHwgdGhpcy53b25TaGlmdCB8fCB0aGlzLmxvc3RTaGlmdCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4ocmF3RHQsIDAuMSkgKiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcbiAgICBpZiAodGhpcy53YXJuaW5nQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLndhcm5pbmdDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMud2FybmluZ0Nvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIDEuIERheSAvIENsb3VkIC8gTmlnaHQgQ3ljbGVcbiAgICBpZiAodGhpcy5zaGlmdC5oYXNEYXlOaWdodEN5Y2xlKSB7XG4gICAgICB0aGlzLmRheVByb2dyZXNzID0gKHRoaXMuZGF5UHJvZ3Jlc3MgKyBkdCAvIHRoaXMuc2hpZnQuZGF5RHVyYXRpb25TZWNvbmRzKSAlIDE7XG4gICAgICAvLyBEYXlsaWdodCBwZWFrcyBhdCAwLjUgKDEyOjAwIG5vb24pLCBuaWdodCBhdCAwLjAgLyAxLjAgKG1pZG5pZ2h0KVxuICAgICAgY29uc3Qgc29sYXJBbmdsZSA9IE1hdGguc2luKHRoaXMuZGF5UHJvZ3Jlc3MgKiBNYXRoLlBJICogMiAtIE1hdGguUEkgLyAyKTsgLy8gLTEgYXQgMCwgKzEgYXQgMC41XG4gICAgICBjb25zdCBiYXNlU3VuID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHNvbGFyQW5nbGUgKyAwLjE4KSAvIDEuMDUpKTtcblxuICAgICAgLy8gUGFzc2luZyBjbG91ZCB3YXZlcyBkdXJpbmcgbGF0ZSBtb3JuaW5nICYgbWlkLWFmdGVybm9vblxuICAgICAgY29uc3QgY2xvdWRXYXZlMSA9IE1hdGguZXhwKC1NYXRoLnBvdygodGhpcy5kYXlQcm9ncmVzcyAtIDAuMzkpIC8gMC4wNDUsIDIpKTtcbiAgICAgIGNvbnN0IGNsb3VkV2F2ZTIgPSBNYXRoLmV4cCgtTWF0aC5wb3coKHRoaXMuZGF5UHJvZ3Jlc3MgLSAwLjYyKSAvIDAuMDUsIDIpKTtcbiAgICAgIHRoaXMuY2xvdWRDb3ZlciA9IE1hdGgubWluKDAuNzIsIChjbG91ZFdhdmUxICogMC42OCArIGNsb3VkV2F2ZTIgKiAwLjY0KSAqIChiYXNlU3VuID4gMC4xNSA/IDEgOiAwKSk7XG5cbiAgICAgIHRoaXMuc3VubGlnaHQgPSBNYXRoLm1heCgwLCBiYXNlU3VuICogKDEgLSB0aGlzLmNsb3VkQ292ZXIpKTtcblxuICAgICAgaWYgKGJhc2VTdW4gPCAwLjA4KSB7XG4gICAgICAgIHRoaXMuc2t5U3RhdGUgPSAnbmlnaHQnO1xuICAgICAgfSBlbHNlIGlmIChiYXNlU3VuIDwgMC4zOCkge1xuICAgICAgICB0aGlzLnNreVN0YXRlID0gJ2R1c2snO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNsb3VkQ292ZXIgPiAwLjI1KSB7XG4gICAgICAgIHRoaXMuc2t5U3RhdGUgPSAnY2xvdWR5JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2t5U3RhdGUgPSAnc3VubnknO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRheVByb2dyZXNzID0gMC4zODtcbiAgICAgIHRoaXMuc3VubGlnaHQgPSAxLjA7XG4gICAgICB0aGlzLmNsb3VkQ292ZXIgPSAwLjA7XG4gICAgICB0aGlzLnNreVN0YXRlID0gJ3N1bm55JztcbiAgICB9XG5cbiAgICAvLyBSZXNldCBwZXItdGljayBwaXBlIGZsb3cgcmF0ZXMgJiBub2RlIHdhcm5pbmdzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29ubmVjdGlvbnMpIHtcbiAgICAgIGMuZmxvd1JhdGUgPSAwO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgbi5hY3Rpdml0eSA9IDA7XG4gICAgICBuLndhcm5pbmcgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyAyLiBTb2xhciAmIEJhdHRlcnkgUG93ZXIgUm91dGluZ1xuICAgIGNvbnN0IHNvbGFyTm9kZXMgPSBbLi4udGhpcy5ub2Rlcy52YWx1ZXMoKV0uZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdzb2xhcicpO1xuICAgIGNvbnN0IGJhdHRlcnlOb2RlcyA9IFsuLi50aGlzLm5vZGVzLnZhbHVlcygpXS5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gJ2JhdHRlcnknKTtcbiAgICBjb25zdCByb05vZGVzID0gWy4uLnRoaXMubm9kZXMudmFsdWVzKCldLmZpbHRlcigobikgPT4gbi5raW5kID09PSAncm8nKTtcbiAgICBjb25zdCBleHRyYWN0b3JOb2RlcyA9IFsuLi50aGlzLm5vZGVzLnZhbHVlcygpXS5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gJ2V4dHJhY3RvcicpO1xuICAgIGNvbnN0IGV4Y2hhbmdlck5vZGVzID0gWy4uLnRoaXMubm9kZXMudmFsdWVzKCldLmZpbHRlcigobikgPT4gbi5raW5kID09PSAnZXhjaGFuZ2VyJyk7XG4gICAgY29uc3QgcmVzZXJ2b2lyTm9kZXMgPSBbLi4udGhpcy5ub2Rlcy52YWx1ZXMoKV0uZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdyZXNlcnZvaXInKTtcbiAgICBjb25zdCBjaXR5Tm9kZXMgPSBbLi4udGhpcy5ub2Rlcy52YWx1ZXMoKV0uZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdjaXR5Jyk7XG5cbiAgICAvLyBDb21wdXRlIFByZXNzdXJlLVJlY292ZXJ5IGJvbnVzIHBlciBSTyBub2RlXG4gICAgY29uc3Qgcm9Qb3dlckZhY3RvciA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBybyBvZiByb05vZGVzKSB7XG4gICAgICBjb25zdCBleENvbm4gPSB0aGlzLmNvbm5lY3Rpb25zLmZpbmQoXG4gICAgICAgIChjKSA9PlxuICAgICAgICAgIGMuZmxvd1R5cGUgPT09ICdwcmVzc3VyZScgJiZcbiAgICAgICAgICAoKGMuZnJvbSA9PT0gcm8uaWQgJiYgdGhpcy5ub2Rlcy5nZXQoYy50byk/LmtpbmQgPT09ICdleGNoYW5nZXInKSB8fFxuICAgICAgICAgICAgKGMudG8gPT09IHJvLmlkICYmIHRoaXMubm9kZXMuZ2V0KGMuZnJvbSk/LmtpbmQgPT09ICdleGNoYW5nZXInKSlcbiAgICAgICk7XG4gICAgICBpZiAoZXhDb25uKSB7XG4gICAgICAgIGNvbnN0IGVmZiA9ICh0aGlzLnByZXNzdXJlUmVjb3ZlcnkgLyAxMDApICogMC41ODsgLy8gdXAgdG8gfjU1JSBwb3dlciByZWR1Y3Rpb25cbiAgICAgICAgcm9Qb3dlckZhY3Rvci5zZXQocm8uaWQsIE1hdGgubWF4KDAuNDIsIDEgLSBlZmYpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJvUG93ZXJGYWN0b3Iuc2V0KHJvLmlkLCAxLjApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRvdGFsIGF2YWlsYWJsZSBzb2xhciBwZXIgc29sYXIgbm9kZSAoMS4yNSBwb3dlciB1bml0cyBhdCBmdWxsIHN1bilcbiAgICBjb25zdCBzb2xhclN1cHBseSA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHNvbGFyTm9kZXMpIHtcbiAgICAgIGNvbnN0IG91dCA9IHRoaXMuc3VubGlnaHQgKiAxLjM1O1xuICAgICAgc29sYXJTdXBwbHkuc2V0KHMuaWQsIG91dCk7XG4gICAgICBzLmFjdGl2aXR5ID0gdGhpcy5zdW5saWdodDtcbiAgICAgIHMucmVhZG91dCA9IGAke01hdGgucm91bmQodGhpcy5zdW5saWdodCAqIDEwMCl9JSBTVU5gO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgcG93ZXIgZGVsaXZlcmVkIHRvIGVhY2ggY29uc3VtZXIgKFJPICYgRXh0cmFjdG9yKVxuICAgIGNvbnN0IHBvd2VyUmVjZWl2ZWQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgIGNvbnN0IHBvd2VyRGVtYW5kID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICAgIGZvciAoY29uc3Qgcm8gb2Ygcm9Ob2Rlcykge1xuICAgICAgY29uc3QgaGFzSW50YWtlID0gdGhpcy5jb25uZWN0aW9ucy5zb21lKFxuICAgICAgICAoYykgPT4gYy5mbG93VHlwZSA9PT0gJ3NlYXdhdGVyJyAmJiBjLnRvID09PSByby5pZFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGRlbWFuZCA9IGhhc0ludGFrZSA/IDEuMCAqIChyb1Bvd2VyRmFjdG9yLmdldChyby5pZCkgPz8gMS4wKSA6IDAuMTU7XG4gICAgICBwb3dlckRlbWFuZC5zZXQocm8uaWQsIGRlbWFuZCk7XG4gICAgICBwb3dlclJlY2VpdmVkLnNldChyby5pZCwgMCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBleHQgb2YgZXh0cmFjdG9yTm9kZXMpIHtcbiAgICAgIGNvbnN0IGhhc0JyaW5lID0gdGhpcy5jb25uZWN0aW9ucy5zb21lKChjKSA9PiBjLmZsb3dUeXBlID09PSAnYnJpbmUnICYmIGMudG8gPT09IGV4dC5pZCk7XG4gICAgICBjb25zdCBkZW1hbmQgPSBoYXNCcmluZSA/IDAuNDUgOiAwLjA4O1xuICAgICAgcG93ZXJEZW1hbmQuc2V0KGV4dC5pZCwgZGVtYW5kKTtcbiAgICAgIHBvd2VyUmVjZWl2ZWQuc2V0KGV4dC5pZCwgMCk7XG4gICAgfVxuXG4gICAgLy8gUm91dGUgU29sYXIgLT4gY29uc3VtZXJzIGZpcnN0LCB0aGVuIGV4Y2VzcyAtPiBjb25uZWN0ZWQgYmF0dGVyaWVzXG4gICAgZm9yIChjb25zdCBzIG9mIHNvbGFyTm9kZXMpIHtcbiAgICAgIGxldCBhdmFpbCA9IHNvbGFyU3VwcGx5LmdldChzLmlkKSA/PyAwO1xuICAgICAgY29uc3QgY29uc3VtZXJDb25ucyA9IHRoaXMuY29ubmVjdGlvbnMuZmlsdGVyKFxuICAgICAgICAoYykgPT5cbiAgICAgICAgICBjLmZyb20gPT09IHMuaWQgJiZcbiAgICAgICAgICBjLmZsb3dUeXBlID09PSAncG93ZXInICYmXG4gICAgICAgICAgdGhpcy5ub2Rlcy5nZXQoYy50byk/LmtpbmQgIT09ICdiYXR0ZXJ5J1xuICAgICAgKTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiBjb25zdW1lckNvbm5zKSB7XG4gICAgICAgIGNvbnN0IG5lZWRlZCA9IE1hdGgubWF4KDAsIChwb3dlckRlbWFuZC5nZXQoYy50bykgPz8gMCkgLSAocG93ZXJSZWNlaXZlZC5nZXQoYy50bykgPz8gMCkpO1xuICAgICAgICBjb25zdCBzZW5kID0gTWF0aC5taW4oYXZhaWwsIG5lZWRlZCk7XG4gICAgICAgIGlmIChzZW5kID4gMCkge1xuICAgICAgICAgIHBvd2VyUmVjZWl2ZWQuc2V0KGMudG8sIChwb3dlclJlY2VpdmVkLmdldChjLnRvKSA/PyAwKSArIHNlbmQpO1xuICAgICAgICAgIGF2YWlsIC09IHNlbmQ7XG4gICAgICAgICAgYy5mbG93UmF0ZSA9IE1hdGgubWluKDEsIHNlbmQgLyAwLjgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEV4Y2VzcyBzb2xhciBjaGFyZ2VzIGNvbm5lY3RlZCBiYXR0ZXJpZXNcbiAgICAgIGNvbnN0IGJhdENvbm5zID0gdGhpcy5jb25uZWN0aW9ucy5maWx0ZXIoXG4gICAgICAgIChjKSA9PlxuICAgICAgICAgIGMuZnJvbSA9PT0gcy5pZCAmJlxuICAgICAgICAgIGMuZmxvd1R5cGUgPT09ICdwb3dlcicgJiZcbiAgICAgICAgICB0aGlzLm5vZGVzLmdldChjLnRvKT8ua2luZCA9PT0gJ2JhdHRlcnknXG4gICAgICApO1xuICAgICAgaWYgKGJhdENvbm5zLmxlbmd0aCA+IDAgJiYgYXZhaWwgPiAwLjAxKSB7XG4gICAgICAgIGNvbnN0IHBlckJhdCA9IGF2YWlsIC8gYmF0Q29ubnMubGVuZ3RoO1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgYmF0Q29ubnMpIHtcbiAgICAgICAgICBjb25zdCBiYXQgPSB0aGlzLm5vZGVzLmdldChjLnRvKTtcbiAgICAgICAgICBpZiAoYmF0ICYmIGJhdC5sZXZlbCA8IDEpIHtcbiAgICAgICAgICAgIGNvbnN0IGNoYXJnZSA9IE1hdGgubWluKDEgLSBiYXQubGV2ZWwsIHBlckJhdCAqIDAuMjQgKiBkdCk7XG4gICAgICAgICAgICBiYXQubGV2ZWwgPSBNYXRoLm1pbigxLCBiYXQubGV2ZWwgKyBjaGFyZ2UpO1xuICAgICAgICAgICAgYy5mbG93UmF0ZSA9IE1hdGgubWluKDEsIHBlckJhdCAvIDAuNik7XG4gICAgICAgICAgICBiYXQuYWN0aXZpdHkgPSBNYXRoLm1heChiYXQuYWN0aXZpdHksIGMuZmxvd1JhdGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpc2NoYXJnZSBCYXR0ZXJpZXMgdG8gY292ZXIgdW5tZXQgcG93ZXIgZGVtYW5kIChjbG91ZHMvZHVzay9uaWdodClcbiAgICBmb3IgKGNvbnN0IGJhdCBvZiBiYXR0ZXJ5Tm9kZXMpIHtcbiAgICAgIGNvbnN0IG91dENvbm5zID0gdGhpcy5jb25uZWN0aW9ucy5maWx0ZXIoXG4gICAgICAgIChjKSA9PiBjLmZyb20gPT09IGJhdC5pZCAmJiBjLmZsb3dUeXBlID09PSAncG93ZXInXG4gICAgICApO1xuICAgICAgZm9yIChjb25zdCBjIG9mIG91dENvbm5zKSB7XG4gICAgICAgIGNvbnN0IG5lZWRlZCA9IE1hdGgubWF4KDAsIChwb3dlckRlbWFuZC5nZXQoYy50bykgPz8gMCkgLSAocG93ZXJSZWNlaXZlZC5nZXQoYy50bykgPz8gMCkpO1xuICAgICAgICBpZiAobmVlZGVkID4gMC4wMSAmJiBiYXQubGV2ZWwgPiAwLjAxKSB7XG4gICAgICAgICAgY29uc3QgbWF4RGVsaXZlciA9IE1hdGgubWluKG5lZWRlZCwgYmF0LmxldmVsIC8gKDAuMTQgKiBkdCkpO1xuICAgICAgICAgIGNvbnN0IGRyYWluID0gbWF4RGVsaXZlciAqIDAuMTQgKiBkdDtcbiAgICAgICAgICBiYXQubGV2ZWwgPSBNYXRoLm1heCgwLCBiYXQubGV2ZWwgLSBkcmFpbik7XG4gICAgICAgICAgcG93ZXJSZWNlaXZlZC5zZXQoYy50bywgKHBvd2VyUmVjZWl2ZWQuZ2V0KGMudG8pID8/IDApICsgbWF4RGVsaXZlcik7XG4gICAgICAgICAgYy5mbG93UmF0ZSA9IE1hdGgubWluKDEsIG1heERlbGl2ZXIgLyAwLjcpO1xuICAgICAgICAgIGJhdC5hY3Rpdml0eSA9IE1hdGgubWF4KGJhdC5hY3Rpdml0eSwgYy5mbG93UmF0ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJhdC5yZWFkb3V0ID0gYCR7TWF0aC5yb3VuZChiYXQubGV2ZWwgKiAxMDApfSUgQ0hHYDtcbiAgICAgIGlmIChiYXQubGV2ZWwgPCAwLjE1KSB7XG4gICAgICAgIGJhdC53YXJuaW5nID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTZWF3YXRlciBJbnRha2UgLT4gUk8gTWVtYnJhbmUgLT4gRnJlc2ggV2F0ZXIgKyBCcmluZVxuICAgIHRoaXMuYnJpbmVEaXNjaGFyZ2luZyA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBybyBvZiByb05vZGVzKSB7XG4gICAgICBjb25zdCBpbnRha2VDb25ucyA9IHRoaXMuY29ubmVjdGlvbnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5mbG93VHlwZSA9PT0gJ3NlYXdhdGVyJyAmJiBjLnRvID09PSByby5pZFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGhhc1NlYXdhdGVyID0gaW50YWtlQ29ubnMubGVuZ3RoID4gMDtcbiAgICAgIGNvbnN0IGRlbWFuZCA9IE1hdGgubWF4KDAuMDEsIHBvd2VyRGVtYW5kLmdldChyby5pZCkgPz8gMSk7XG4gICAgICBjb25zdCByZWN2ID0gcG93ZXJSZWNlaXZlZC5nZXQocm8uaWQpID8/IDA7XG4gICAgICBjb25zdCBwb3dlclJhdGlvID0gTWF0aC5taW4oMSwgcmVjdiAvIGRlbWFuZCk7XG5cbiAgICAgIC8vIFVwZGF0ZSBjb25uZWN0ZWQgcHJlc3N1cmUgZXhjaGFuZ2VyIHZpc3VhbCBmbG93XG4gICAgICBjb25zdCBleENvbm4gPSB0aGlzLmNvbm5lY3Rpb25zLmZpbmQoXG4gICAgICAgIChjKSA9PlxuICAgICAgICAgIGMuZmxvd1R5cGUgPT09ICdwcmVzc3VyZScgJiZcbiAgICAgICAgICAoKGMuZnJvbSA9PT0gcm8uaWQgJiYgdGhpcy5ub2Rlcy5nZXQoYy50byk/LmtpbmQgPT09ICdleGNoYW5nZXInKSB8fFxuICAgICAgICAgICAgKGMudG8gPT09IHJvLmlkICYmIHRoaXMubm9kZXMuZ2V0KGMuZnJvbSk/LmtpbmQgPT09ICdleGNoYW5nZXInKSlcbiAgICAgICk7XG5cbiAgICAgIGxldCBwcm9kdWN0aW9uUmF0ZSA9IDA7IC8vIG5vcm1hbGl6ZWQgMC4uMVxuICAgICAgaWYgKGhhc1NlYXdhdGVyICYmIHBvd2VyUmF0aW8gPiAwLjA1KSB7XG4gICAgICAgIHByb2R1Y3Rpb25SYXRlID0gcG93ZXJSYXRpbztcbiAgICAgICAgZm9yIChjb25zdCBpYyBvZiBpbnRha2VDb25ucykge1xuICAgICAgICAgIGljLmZsb3dSYXRlID0gcHJvZHVjdGlvblJhdGU7XG4gICAgICAgICAgY29uc3QgaW50YWtlTm9kZSA9IHRoaXMubm9kZXMuZ2V0KGljLmZyb20pO1xuICAgICAgICAgIGlmIChpbnRha2VOb2RlKSB7XG4gICAgICAgICAgICBpbnRha2VOb2RlLmFjdGl2aXR5ID0gcHJvZHVjdGlvblJhdGU7XG4gICAgICAgICAgICBpbnRha2VOb2RlLnJlYWRvdXQgPSBgJHtNYXRoLnJvdW5kKHByb2R1Y3Rpb25SYXRlICogMTAwKX0lIFBVTVBgO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoZXhDb25uKSB7XG4gICAgICAgICAgZXhDb25uLmZsb3dSYXRlID0gcHJvZHVjdGlvblJhdGUgKiAodGhpcy5wcmVzc3VyZVJlY292ZXJ5IC8gMTAwKTtcbiAgICAgICAgICBjb25zdCBleE5vZGUgPVxuICAgICAgICAgICAgdGhpcy5ub2Rlcy5nZXQoZXhDb25uLmZyb20pPy5raW5kID09PSAnZXhjaGFuZ2VyJ1xuICAgICAgICAgICAgICA/IHRoaXMubm9kZXMuZ2V0KGV4Q29ubi5mcm9tKVxuICAgICAgICAgICAgICA6IHRoaXMubm9kZXMuZ2V0KGV4Q29ubi50byk7XG4gICAgICAgICAgaWYgKGV4Tm9kZSkge1xuICAgICAgICAgICAgZXhOb2RlLmFjdGl2aXR5ID0gZXhDb25uLmZsb3dSYXRlO1xuICAgICAgICAgICAgZXhOb2RlLnJlYWRvdXQgPSBgJHt0aGlzLnByZXNzdXJlUmVjb3Zlcnl9JSBSRUNgO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZm9yIChjb25zdCBpYyBvZiBpbnRha2VDb25ucykge1xuICAgICAgICAgIGNvbnN0IGludGFrZU5vZGUgPSB0aGlzLm5vZGVzLmdldChpYy5mcm9tKTtcbiAgICAgICAgICBpZiAoaW50YWtlTm9kZSkgaW50YWtlTm9kZS5yZWFkb3V0ID0gJ1NUQU5EQlknO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJvLmFjdGl2aXR5ID0gcHJvZHVjdGlvblJhdGU7XG4gICAgICBjb25zdCBnYWxQZXJTZWMgPSBwcm9kdWN0aW9uUmF0ZSAqIDcuODsgLy8gYnJpc2ssIHNhdGlzZnlpbmcgSy0xMiBwYWNlXG4gICAgICByby5yZWFkb3V0ID0gcHJvZHVjdGlvblJhdGUgPiAwLjA1ID8gYCR7Z2FsUGVyU2VjLnRvRml4ZWQoMSl9IGdhbC9zYCA6ICdOTyBQT1dFUic7XG4gICAgICBpZiAoaGFzU2Vhd2F0ZXIgJiYgcG93ZXJSYXRpbyA8IDAuMjUgJiYgdGhpcy5zdW5saWdodCA+IDAuMikge1xuICAgICAgICByby53YXJuaW5nID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgLy8gRnJlc2ggV2F0ZXIgUm91dGluZzogUk8gLT4gQ2l0eSAmIFJlc2Vydm9pclxuICAgICAgY29uc3QgZnJlc2hDb25ucyA9IHRoaXMuY29ubmVjdGlvbnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5mcm9tID09PSByby5pZCAmJiBjLmZsb3dUeXBlID09PSAnZnJlc2gnXG4gICAgICApO1xuICAgICAgY29uc3QgY2l0eUNvbm5zID0gZnJlc2hDb25ucy5maWx0ZXIoKGMpID0+IHRoaXMubm9kZXMuZ2V0KGMudG8pPy5raW5kID09PSAnY2l0eScpO1xuICAgICAgY29uc3QgcmVzQ29ubnMgPSBmcmVzaENvbm5zLmZpbHRlcigoYykgPT4gdGhpcy5ub2Rlcy5nZXQoYy50byk/LmtpbmQgPT09ICdyZXNlcnZvaXInKTtcblxuICAgICAgaWYgKGdhbFBlclNlYyA+IDAuMDEgJiYgZnJlc2hDb25ucy5sZW5ndGggPiAwKSB7XG4gICAgICAgIC8vIFNlbmQgcHJpbWFyeSBmcmVzaCBmbG93IHRvIGNpdHksIGFuZCBleGNlc3MgdG8gaGlsbHRvcCByZXNlcnZvaXIhXG4gICAgICAgIGxldCByZW1haW5pbmdHYWwgPSBnYWxQZXJTZWMgKiBkdDtcbiAgICAgICAgaWYgKGNpdHlDb25ucy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgdG9DaXR5UmF0aW8gPSByZXNDb25ucy5sZW5ndGggPiAwID8gMC42MiA6IDEuMDtcbiAgICAgICAgICBjb25zdCBjaXR5R2FsID0gcmVtYWluaW5nR2FsICogdG9DaXR5UmF0aW87XG4gICAgICAgICAgcmVtYWluaW5nR2FsIC09IGNpdHlHYWw7XG4gICAgICAgICAgdGhpcy53YXRlckRlbGl2ZXJlZCArPSBjaXR5R2FsO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gY2l0eUdhbCAqIDI7XG4gICAgICAgICAgZm9yIChjb25zdCBjYyBvZiBjaXR5Q29ubnMpIHtcbiAgICAgICAgICAgIGNjLmZsb3dSYXRlID0gTWF0aC5taW4oMSwgcHJvZHVjdGlvblJhdGUgKiB0b0NpdHlSYXRpbyAqIDEuMjUpO1xuICAgICAgICAgICAgY29uc3QgY2l0eSA9IHRoaXMubm9kZXMuZ2V0KGNjLnRvKTtcbiAgICAgICAgICAgIGlmIChjaXR5KSBjaXR5LmFjdGl2aXR5ID0gTWF0aC5tYXgoY2l0eS5hY3Rpdml0eSwgY2MuZmxvd1JhdGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocmVzQ29ubnMubGVuZ3RoID4gMCAmJiByZW1haW5pbmdHYWwgPiAwKSB7XG4gICAgICAgICAgY29uc3QgcGVyUmVzID0gcmVtYWluaW5nR2FsIC8gcmVzQ29ubnMubGVuZ3RoO1xuICAgICAgICAgIGZvciAoY29uc3QgcmMgb2YgcmVzQ29ubnMpIHtcbiAgICAgICAgICAgIGNvbnN0IHJlcyA9IHRoaXMubm9kZXMuZ2V0KHJjLnRvKTtcbiAgICAgICAgICAgIGlmIChyZXMgJiYgcmVzLmxldmVsIDwgMSkge1xuICAgICAgICAgICAgICByZXMubGV2ZWwgPSBNYXRoLm1pbigxLCByZXMubGV2ZWwgKyBwZXJSZXMgLyA0Mik7IC8vIHJlc2Vydm9pciBob2xkcyA0MiBnYWxcbiAgICAgICAgICAgICAgcmMuZmxvd1JhdGUgPSBNYXRoLm1pbigxLCBwcm9kdWN0aW9uUmF0ZSAqIDAuOSk7XG4gICAgICAgICAgICAgIHJlcy5hY3Rpdml0eSA9IE1hdGgubWF4KHJlcy5hY3Rpdml0eSwgcmMuZmxvd1JhdGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChyZXMgJiYgY2l0eUNvbm5zLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICAgICAgLy8gUmVzZXJ2b2lyIGZ1bGwgLT4gb3ZlcmZsb3cgZGlyZWN0bHkgdG8gY2l0eSFcbiAgICAgICAgICAgICAgdGhpcy53YXRlckRlbGl2ZXJlZCArPSBwZXJSZXM7XG4gICAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gcGVyUmVzICogMjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQnJpbmUgUm91dGluZzogUk8gLT4gQnJpbmUgRXh0cmFjdG9yIChvciBjb2FzdGFsIG91dGZhbGwhKVxuICAgICAgaWYgKHByb2R1Y3Rpb25SYXRlID4gMC4wOCkge1xuICAgICAgICBjb25zdCBicmluZUNvbm5zID0gdGhpcy5jb25uZWN0aW9ucy5maWx0ZXIoXG4gICAgICAgICAgKGMpID0+IGMuZnJvbSA9PT0gcm8uaWQgJiYgYy5mbG93VHlwZSA9PT0gJ2JyaW5lJ1xuICAgICAgICApO1xuICAgICAgICBsZXQgYnJpbmVIYW5kbGVkID0gMDtcblxuICAgICAgICBmb3IgKGNvbnN0IGJjIG9mIGJyaW5lQ29ubnMpIHtcbiAgICAgICAgICBjb25zdCBleHQgPSB0aGlzLm5vZGVzLmdldChiYy50byk7XG4gICAgICAgICAgaWYgKCFleHQpIGNvbnRpbnVlO1xuXG4gICAgICAgICAgaWYgKGV4dC5hY2lkV2FzaFRpbWVyID4gMCkge1xuICAgICAgICAgICAgLy8gQWNpZCB3YXNoIGlzIHJ1bm5pbmc6IGJyaWVmbHkgY2xlYXJzIGZvdWxpbmcsIGhhbmRsZXMgcGFydGlhbCBicmluZSBzYWZlbHlcbiAgICAgICAgICAgIGV4dC5hY2lkV2FzaFRpbWVyID0gTWF0aC5tYXgoMCwgZXh0LmFjaWRXYXNoVGltZXIgLSBkdCk7XG4gICAgICAgICAgICBleHQuZm91bGluZyA9IE1hdGgubWF4KDAsIGV4dC5mb3VsaW5nIC0gMC41NSAqIGR0KTtcbiAgICAgICAgICAgIGV4dC5hY3Rpdml0eSA9IDAuNTtcbiAgICAgICAgICAgIGV4dC5yZWFkb3V0ID0gJ0FDSUQgV0FTSCc7XG4gICAgICAgICAgICBiYy5mbG93UmF0ZSA9IDAuMzU7XG4gICAgICAgICAgICBicmluZUhhbmRsZWQgPSAxO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY29uc3QgZXh0RGVtYW5kID0gTWF0aC5tYXgoMC4wMSwgcG93ZXJEZW1hbmQuZ2V0KGV4dC5pZCkgPz8gMC40NSk7XG4gICAgICAgICAgY29uc3QgZXh0UG93ZXIgPSBNYXRoLm1pbigxLCAocG93ZXJSZWNlaXZlZC5nZXQoZXh0LmlkKSA/PyAwKSAvIGV4dERlbWFuZCk7XG4gICAgICAgICAgY29uc3QgZmlsdGVyT3BlbiA9IE1hdGgubWF4KDAuMTUsIDEgLSBleHQuZm91bGluZyAqIDAuODUpO1xuICAgICAgICAgIGNvbnN0IGVmZmljaWVuY3kgPSBleHRQb3dlciAqIGZpbHRlck9wZW47XG5cbiAgICAgICAgICBpZiAoZWZmaWNpZW5jeSA+IDAuMSkge1xuICAgICAgICAgICAgYnJpbmVIYW5kbGVkID0gTWF0aC5tYXgoYnJpbmVIYW5kbGVkLCBNYXRoLm1pbigxLCBlZmZpY2llbmN5ICogMS4xNSkpO1xuICAgICAgICAgICAgYmMuZmxvd1JhdGUgPSBwcm9kdWN0aW9uUmF0ZSAqIGVmZmljaWVuY3k7XG4gICAgICAgICAgICBleHQuYWN0aXZpdHkgPSBiYy5mbG93UmF0ZTtcblxuICAgICAgICAgICAgLy8gTWluZSBNYWduZXNpdW0gJiBMaXRoaXVtIVxuICAgICAgICAgICAgY29uc3QgbWluZWQgPSBwcm9kdWN0aW9uUmF0ZSAqIGVmZmljaWVuY3kgKiAyLjYgKiBkdDtcbiAgICAgICAgICAgIHRoaXMubWluZXJhbHNNaW5lZCArPSBtaW5lZDtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gbWluZWQgKiA2O1xuICAgICAgICAgICAgdGhpcy5taW5lcmFsQ2hpbWVBY2N1bXVsYXRvciArPSBtaW5lZDtcbiAgICAgICAgICAgIGlmICh0aGlzLm1pbmVyYWxDaGltZUFjY3VtdWxhdG9yID49IDYuNSkge1xuICAgICAgICAgICAgICB0aGlzLm1pbmVyYWxDaGltZUFjY3VtdWxhdG9yID0gMDtcbiAgICAgICAgICAgICAgdGhpcy5lbWl0KCdtaW5lcmFsQ2hpbWUnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gQnVpbGQgdXAgbWluZXJhbCBzY2FsZSAvIGZvdWxpbmcgc2xvd2x5IChmYXN0ZXIgaWYgcHJlc3N1cmUgcmVjb3ZlcnkgPiA4OCUpXG4gICAgICAgICAgICBjb25zdCBoaWdoUHJlc3N1cmVQZW5hbHR5ID0gdGhpcy5wcmVzc3VyZVJlY292ZXJ5ID4gODggPyAxLjU1IDogMS4wO1xuICAgICAgICAgICAgZXh0LmZvdWxpbmcgPSBNYXRoLm1pbigxLCBleHQuZm91bGluZyArIDAuMDM2ICogcHJvZHVjdGlvblJhdGUgKiBoaWdoUHJlc3N1cmVQZW5hbHR5ICogZHQpO1xuICAgICAgICAgICAgZXh0LnJlYWRvdXQgPSBleHQuZm91bGluZyA+IDAuNiA/IGBDTE9HICR7TWF0aC5yb3VuZChleHQuZm91bGluZyAqIDEwMCl9JWAgOiBgJHtNYXRoLnJvdW5kKGVmZmljaWVuY3kgKiAxMDApfSUgTUlORWA7XG4gICAgICAgICAgICBpZiAoZXh0LmZvdWxpbmcgPiAwLjYpIHtcbiAgICAgICAgICAgICAgZXh0Lndhcm5pbmcgPSB0cnVlO1xuICAgICAgICAgICAgICBpZiAoIXRoaXMuZm91bGluZ1dhcm5pbmdTZW50ICYmIHRoaXMud2FybmluZ0Nvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAgICAgICB0aGlzLmZvdWxpbmdXYXJuaW5nU2VudCA9IHRydWU7XG4gICAgICAgICAgICAgICAgdGhpcy53YXJuaW5nQ29vbGRvd24gPSA2O1xuICAgICAgICAgICAgICAgIHRoaXMuZW1pdCgnd2FybmluZycsICdGaWx0ZXIgc2NhbGUgaGlnaCEgUnVuIEFjaWQgV2FzaC4nKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBleHQucmVhZG91dCA9ICdOTyBQT1dFUic7XG4gICAgICAgICAgICBleHQud2FybmluZyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVW5oYW5kbGVkIGJyaW5lIGRpc2NoYXJnZXMgdG8gY29hc3RhbCBzZWFncmFzcyFcbiAgICAgICAgaWYgKHRoaXMuc2hpZnQuYnJpbmVEYW1hZ2VzU2VhZ3Jhc3MgJiYgYnJpbmVIYW5kbGVkIDwgMC43Mikge1xuICAgICAgICAgIHRoaXMuYnJpbmVEaXNjaGFyZ2luZyA9IHRydWU7XG4gICAgICAgICAgY29uc3QgaGFybSA9ICgxIC0gYnJpbmVIYW5kbGVkKSAqIHByb2R1Y3Rpb25SYXRlICogNi41ICogZHQ7XG4gICAgICAgICAgdGhpcy5zZWFncmFzc0hlYWx0aCA9IE1hdGgubWF4KDAsIHRoaXMuc2VhZ3Jhc3NIZWFsdGggLSBoYXJtKTtcbiAgICAgICAgICBpZiAodGhpcy53YXJuaW5nQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgdGhpcy53YXJuaW5nQ29vbGRvd24gPSA1LjU7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3dhcm5pbmcnLCAnU2FsdHkgYnJpbmUgaXMgaGFybWluZyBjb2FzdGFsIHNlYWdyYXNzIScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBpZGxlIGFjaWQgd2FzaCB0aW1lcnMgZXZlbiB3aGVuIFJPIGlzbid0IHB1bXBpbmdcbiAgICBmb3IgKGNvbnN0IGV4dCBvZiBleHRyYWN0b3JOb2Rlcykge1xuICAgICAgaWYgKGV4dC5hY2lkV2FzaFRpbWVyID4gMCAmJiBleHQuYWN0aXZpdHkgPT09IDApIHtcbiAgICAgICAgZXh0LmFjaWRXYXNoVGltZXIgPSBNYXRoLm1heCgwLCBleHQuYWNpZFdhc2hUaW1lciAtIGR0KTtcbiAgICAgICAgZXh0LmZvdWxpbmcgPSBNYXRoLm1heCgwLCBleHQuZm91bGluZyAtIDAuNTUgKiBkdCk7XG4gICAgICAgIGV4dC5yZWFkb3V0ID0gJ0FDSUQgV0FTSCc7XG4gICAgICB9IGVsc2UgaWYgKCFleHQucmVhZG91dCkge1xuICAgICAgICBleHQucmVhZG91dCA9IGV4dC5mb3VsaW5nID4gMC41ID8gYFNDQUxFICR7TWF0aC5yb3VuZChleHQuZm91bGluZyAqIDEwMCl9JWAgOiAnUkVBRFknO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZXggb2YgZXhjaGFuZ2VyTm9kZXMpIHtcbiAgICAgIGlmICghZXgucmVhZG91dCkge1xuICAgICAgICBleC5yZWFkb3V0ID0gYCR7dGhpcy5wcmVzc3VyZVJlY292ZXJ5fSUgU0VUYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBIaWxsdG9wIFJlc2Vydm9pciBHcmF2aXR5IEZlZWQgLT4gQ2l0eSBXYXRlciBIdWIgKHNoaW5lcyBkdXJpbmcgY2xvdWRzICYgbmlnaHQhKVxuICAgIGZvciAoY29uc3QgcmVzIG9mIHJlc2Vydm9pck5vZGVzKSB7XG4gICAgICBjb25zdCBvdXRDb25ucyA9IHRoaXMuY29ubmVjdGlvbnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5mcm9tID09PSByZXMuaWQgJiYgYy5mbG93VHlwZSA9PT0gJ2ZyZXNoJyAmJiB0aGlzLm5vZGVzLmdldChjLnRvKT8ua2luZCA9PT0gJ2NpdHknXG4gICAgICApO1xuICAgICAgaWYgKG91dENvbm5zLmxlbmd0aCA+IDAgJiYgcmVzLmxldmVsID4gMC4wMSkge1xuICAgICAgICAvLyBHcmF2aXR5IGZlZWRzIGZhc3RlciB3aGVuIHN1bmxpZ2h0IGlzIGxvdyAobmlnaHQvY2xvdWRzKSwgc3RlYWR5IHRyaWNrbGUgZHVyaW5nIGRheVxuICAgICAgICBjb25zdCBncmF2aXR5RmFjdG9yID0gdGhpcy5zdW5saWdodCA8IDAuNDUgPyAxLjAgOiAwLjM1O1xuICAgICAgICBjb25zdCByZWxlYXNlR2FsID0gTWF0aC5taW4ocmVzLmxldmVsICogNDIsIDQuNiAqIGdyYXZpdHlGYWN0b3IgKiBkdCk7XG4gICAgICAgIGlmIChyZWxlYXNlR2FsID4gMC4wMDEpIHtcbiAgICAgICAgICByZXMubGV2ZWwgPSBNYXRoLm1heCgwLCByZXMubGV2ZWwgLSByZWxlYXNlR2FsIC8gNDIpO1xuICAgICAgICAgIHRoaXMud2F0ZXJEZWxpdmVyZWQgKz0gcmVsZWFzZUdhbDtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IHJlbGVhc2VHYWwgKiAyLjI7XG4gICAgICAgICAgZm9yIChjb25zdCBvYyBvZiBvdXRDb25ucykge1xuICAgICAgICAgICAgb2MuZmxvd1JhdGUgPSBNYXRoLm1pbigxLCBncmF2aXR5RmFjdG9yICogMC45NSk7XG4gICAgICAgICAgICBjb25zdCBjaXR5ID0gdGhpcy5ub2Rlcy5nZXQob2MudG8pO1xuICAgICAgICAgICAgaWYgKGNpdHkpIGNpdHkuYWN0aXZpdHkgPSBNYXRoLm1heChjaXR5LmFjdGl2aXR5LCBvYy5mbG93UmF0ZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJlcy5hY3Rpdml0eSA9IE1hdGgubWF4KHJlcy5hY3Rpdml0eSwgZ3Jhdml0eUZhY3RvciAqIDAuOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJlcy5yZWFkb3V0ID0gYCR7TWF0aC5yb3VuZChyZXMubGV2ZWwgKiAxMDApfSUgRlVMTGA7XG4gICAgfVxuXG4gICAgLy8gNS4gU2VhZ3Jhc3MgZ2VudGxlIHJlY292ZXJ5IHdoZW4gemVyby1oYXJtIGNvYXN0YWwgd2F0ZXIgaXMgbWFpbnRhaW5lZCFcbiAgICBpZiAoIXRoaXMuYnJpbmVEaXNjaGFyZ2luZyAmJiB0aGlzLnNlYWdyYXNzSGVhbHRoIDwgMTAwKSB7XG4gICAgICB0aGlzLnNlYWdyYXNzSGVhbHRoID0gTWF0aC5taW4oMTAwLCB0aGlzLnNlYWdyYXNzSGVhbHRoICsgMS44ICogZHQpO1xuICAgIH1cblxuICAgIC8vIDYuIENpdHkgcmVhZG91dCB1cGRhdGVcbiAgICBmb3IgKGNvbnN0IGNpdHkgb2YgY2l0eU5vZGVzKSB7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMud2F0ZXJEZWxpdmVyZWQgLyB0aGlzLnNoaWZ0LndhdGVyR29hbCkgKiAxMDApKTtcbiAgICAgIGNpdHkubGV2ZWwgPSBwY3QgLyAxMDA7XG4gICAgICBjaXR5LnJlYWRvdXQgPSBgJHtwY3R9JSBHT0FMYDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgaW50YWtlIGlkbGUgbGFiZWxzXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChuLmtpbmQgPT09ICdpbnRha2UnICYmICFuLnJlYWRvdXQpIHtcbiAgICAgICAgbi5yZWFkb3V0ID0gJ1JFQURZJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBDaGVjayBUdXRvcmlhbCAmIFdpbi9Mb3NzIENvbmRpdGlvbnNcbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcygpO1xuXG4gICAgaWYgKHRoaXMuc2VhZ3Jhc3NIZWFsdGggPD0gMTApIHtcbiAgICAgIHRoaXMubG9zdFNoaWZ0ID0gdHJ1ZTtcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9XG4gICAgICAgICdUb28gbXVjaCBjb25jZW50cmF0ZWQgYnJpbmUgcmVhY2hlZCB0aGUgY29hc3RhbCBzZWFncmFzcyBiZWRzLiBSb3V0ZSBSTyBicmluZSBpbnRvIHRoZSBCcmluZS1NaW5lcmFsIEV4dHJhY3RvciBhbmQgcnVuIEFjaWQgV2FzaCBjeWNsZXMgd2hlbiBmaWx0ZXJzIGNsb2chJztcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdCgnc2hpZnRFbmQnLCBmYWxzZSwgdGhpcy5mYWlsUmVhc29uKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtZXRXYXRlciA9IHRoaXMud2F0ZXJEZWxpdmVyZWQgPj0gdGhpcy5zaGlmdC53YXRlckdvYWw7XG4gICAgY29uc3QgbWV0TWluZXJhbHMgPSB0aGlzLm1pbmVyYWxzTWluZWQgPj0gdGhpcy5zaGlmdC5taW5lcmFsR29hbDtcbiAgICBjb25zdCBtZXRTZWFncmFzcyA9IHRoaXMuc2VhZ3Jhc3NIZWFsdGggPj0gdGhpcy5zaGlmdC5taW5TZWFncmFzcztcblxuICAgIGlmIChtZXRXYXRlciAmJiBtZXRNaW5lcmFscyAmJiBtZXRTZWFncmFzcykge1xuICAgICAgdGhpcy53b25TaGlmdCA9IHRydWU7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5zZWFncmFzc0hlYWx0aCAqIDUpO1xuICAgICAgdGhpcy5lbWl0KCdzaGlmdEVuZCcsIHRydWUsICdaZXJvLWhhcm0gY29hc3RhbCB3YXRlciBhY2hpZXZlZCEnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0VGltZU9mRGF5TGFiZWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCB0b3RhbEhvdXJzID0gKHRoaXMuZGF5UHJvZ3Jlc3MgKiAyNCkgJSAyNDtcbiAgICBjb25zdCBoaCA9IE1hdGguZmxvb3IodG90YWxIb3Vycyk7XG4gICAgY29uc3QgbW0gPSBNYXRoLmZsb29yKCh0b3RhbEhvdXJzIC0gaGgpICogNjApO1xuICAgIHJldHVybiBgJHtTdHJpbmcoaGgpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKG1tKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHJvID0gWy4uLnRoaXMubm9kZXMudmFsdWVzKCldLmZpbmQoKG4pID0+IG4ua2luZCA9PT0gJ3JvJyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzaGlmdEluZGV4OiB0aGlzLnNoaWZ0SW5kZXgsXG4gICAgICBzaGlmdE51bWJlcjogdGhpcy5zaGlmdC5udW1iZXIsXG4gICAgICBzaGlmdE5hbWU6IHRoaXMuc2hpZnQubmFtZSxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnNlYWdyYXNzSGVhbHRoIC8gMjUpKSxcbiAgICAgIHdhdGVyRGVsaXZlcmVkOiBNYXRoLnJvdW5kKHRoaXMud2F0ZXJEZWxpdmVyZWQpLFxuICAgICAgd2F0ZXJHb2FsOiB0aGlzLnNoaWZ0LndhdGVyR29hbCxcbiAgICAgIG1pbmVyYWxzTWluZWQ6IE1hdGgucm91bmQodGhpcy5taW5lcmFsc01pbmVkKSxcbiAgICAgIG1pbmVyYWxHb2FsOiB0aGlzLnNoaWZ0Lm1pbmVyYWxHb2FsLFxuICAgICAgc2VhZ3Jhc3NIZWFsdGg6IE1hdGgucm91bmQodGhpcy5zZWFncmFzc0hlYWx0aCksXG4gICAgICBzdW5saWdodDogTnVtYmVyKHRoaXMuc3VubGlnaHQudG9GaXhlZCgyKSksXG4gICAgICBjbG91ZENvdmVyOiBOdW1iZXIodGhpcy5jbG91ZENvdmVyLnRvRml4ZWQoMikpLFxuICAgICAgZGF5UHJvZ3Jlc3M6IE51bWJlcih0aGlzLmRheVByb2dyZXNzLnRvRml4ZWQoMykpLFxuICAgICAgdGltZU9mRGF5TGFiZWw6IHRoaXMuZ2V0VGltZU9mRGF5TGFiZWwoKSxcbiAgICAgIHNreVN0YXRlOiB0aGlzLnNreVN0YXRlLFxuICAgICAgcHJlc3N1cmVSZWNvdmVyeTogdGhpcy5wcmVzc3VyZVJlY292ZXJ5LFxuICAgICAgZXh0cmFjdG9yRm91bGluZzogdGhpcy5nZXRFeHRyYWN0b3JGb3VsaW5nUGN0KCksXG4gICAgICBhY2lkV2FzaGluZzogdGhpcy5pc0FjaWRXYXNoaW5nKCksXG4gICAgICBicmluZURpc2NoYXJnaW5nOiB0aGlzLmJyaW5lRGlzY2hhcmdpbmcsXG4gICAgICBzcGVlZE11bHRpcGxpZXI6IHRoaXMuc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgdG9vbE1vZGU6IHRoaXMudG9vbE1vZGUsXG4gICAgICB0dXRvcmlhbFN0ZXBJbmRleDogdGhpcy50dXRvcmlhbFN0ZXBJbmRleCxcbiAgICAgIHdvblNoaWZ0OiB0aGlzLndvblNoaWZ0LFxuICAgICAgbG9zdFNoaWZ0OiB0aGlzLmxvc3RTaGlmdCxcbiAgICAgIGZhaWxSZWFzb246IHRoaXMuZmFpbFJlYXNvbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBybyA/IHJvLnggOiA2NDAsXG4gICAgICAgIHk6IHJvID8gcm8ueSA6IDM5MCxcbiAgICAgICAgY29ubmVjdGlvbnM6IHRoaXMuY29ubmVjdGlvbnMubGVuZ3RoLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfQ0FSRFMsIFNISUZUUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB0eXBlIHsgRGVzYWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0Q2FyZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IERlc2FsU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdENhcmRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRDYXJkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVhZHkgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkU2hpZnRMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2hpZnROYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRXYXRlclZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkV2F0ZXJCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNlYWdyYXNzVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTZWFncmFzc0JhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWluZXJhbHNQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNaW5lcmFsc1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWluZXJhbHNCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNreUljb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNreUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdW5WYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5Db25uZWN0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZW1vdmU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGFuZWxFeGNoYW5nZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclJlY292ZXJ5OiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJlY292ZXJ5VmFsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHBhbmVsQWNpZFdhc2g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZvdWxpbmdWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZvdWxpbmdCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkFjaWRXYXNoOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1lbnRvckJhY2tkcm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtZW50b3JUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWVudG9yQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWVudG9yRmFjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWVudG9yT2s6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVCYWNrZHJvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZUNsb3NlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlCYWNrZHJvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVdhdGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5U2VhZ3Jhc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlNaW5lcmFsczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3VtbWFyeVJlcGxheTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3VtbWFyeU5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogRGVzYWxTaW11bGF0aW9uLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLnVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaHVkU2hpZnRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQtbGFiZWwnKSE7XG4gICAgdGhpcy5odWRTaGlmdE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWZ0LW5hbWUnKSE7XG4gICAgdGhpcy5odWRXYXRlclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2F0ZXItdmFsJykhO1xuICAgIHRoaXMuaHVkV2F0ZXJCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdGVyLWJhcicpITtcbiAgICB0aGlzLmh1ZFNlYWdyYXNzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFncmFzcy12YWwnKSE7XG4gICAgdGhpcy5odWRTZWFncmFzc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VhZ3Jhc3MtYmFyJykhO1xuICAgIHRoaXMuaHVkTWluZXJhbHNQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taW5lcmFscy1waWxsJykhO1xuICAgIHRoaXMuaHVkTWluZXJhbHNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pbmVyYWxzLXZhbCcpITtcbiAgICB0aGlzLmh1ZE1pbmVyYWxzQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taW5lcmFscy1iYXInKSE7XG4gICAgdGhpcy5odWRTa3lJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1za3ktaWNvbicpITtcbiAgICB0aGlzLmh1ZFNreUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1za3ktbGFiZWwnKSE7XG4gICAgdGhpcy5odWRTdW5WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN1bi12YWwnKSE7XG5cbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgICB0aGlzLnR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuXG4gICAgdGhpcy5idG5Db25uZWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLWNvbm5lY3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlbW92ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC1yZW1vdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LXNoaWZ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucGFuZWxFeGNoYW5nZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtZXhjaGFuZ2VyJykhO1xuICAgIHRoaXMuc2xpZGVyUmVjb3ZlcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXJlY292ZXJ5JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmh1ZFJlY292ZXJ5VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZWNvdmVyeS12YWwnKSE7XG5cbiAgICB0aGlzLnBhbmVsQWNpZFdhc2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtYWNpZC13YXNoJykhO1xuICAgIHRoaXMuaHVkRm91bGluZ1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZm91bGluZy12YWwnKSE7XG4gICAgdGhpcy5odWRGb3VsaW5nQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mb3VsaW5nLWJhcicpITtcbiAgICB0aGlzLmJ0bkFjaWRXYXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hY2lkLXdhc2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubWVudG9yQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLW1vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMubWVudG9yVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLXRpdGxlJykhO1xuICAgIHRoaXMubWVudG9yQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW50b3ItYm9keScpITtcbiAgICB0aGlzLm1lbnRvckZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLWZhY3QnKSE7XG4gICAgdGhpcy5idG5NZW50b3JPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudG9yLW9rJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmd1aWRlQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbW9kYWwtYmFja2Ryb3AnKSE7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnN1bW1hcnlCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMuc3VtbWFyeVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRhZycpITtcbiAgICB0aGlzLnN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICAgIHRoaXMuc3VtbWFyeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1ib2R5JykhO1xuICAgIHRoaXMuc3VtbWFyeVdhdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktd2F0ZXInKSE7XG4gICAgdGhpcy5zdW1tYXJ5U2VhZ3Jhc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zZWFncmFzcycpITtcbiAgICB0aGlzLnN1bW1hcnlNaW5lcmFscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1pbmVyYWxzJykhO1xuICAgIHRoaXMuYnRuU3VtbWFyeVJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blN1bW1hcnlOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHVibGljIHNldFNjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5yZWFkeSA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29ubmVjdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnRvb2xNb2RlID0gJ2Nvbm5lY3QnO1xuICAgICAgdGhpcy5zeW5jVG9vbEJ1dHRvbnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVtb3ZlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0udG9vbE1vZGUgPSAncmVtb3ZlJztcbiAgICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID0gdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID09PSAxID8gMiA6IDE7XG4gICAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyfVx1MDBENyBTcGVlZGA7XG4gICAgICB0aGlzLmJ0blNwZWVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdW1tYXJ5QmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5sb2FkU2hpZnQodGhpcy5zaW0uc2hpZnRJbmRleCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJSZWNvdmVyeS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlclJlY292ZXJ5LnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldFByZXNzdXJlUmVjb3ZlcnkodmFsKTtcbiAgICAgIHRoaXMudXBkYXRlUmVjb3ZlcnlMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5BY2lkV2FzaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJBY2lkV2FzaCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NZW50b3JPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZGlzbWlzc0FjdGl2ZUNvbmNlcHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlRmllbGRHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3VtbWFyeVJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3VtbWFyeUJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0ubG9hZFNoaWZ0KHRoaXMuc2ltLnNoaWZ0SW5kZXgsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3VtbWFyeU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN1bW1hcnlCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zaW0uc2hpZnRJbmRleCArIDEpICUgU0hJRlRTLmxlbmd0aDtcbiAgICAgIHRoaXMuc2ltLmxvYWRTaGlmdChuZXh0SWR4LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLm1lbnRvckJhY2tkcm9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5kaXNtaXNzQWN0aXZlQ29uY2VwdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAoIXRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5jbG9zZUZpZWxkR3VpZGUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRvb2xNb2RlID0gJ2Nvbm5lY3QnO1xuICAgICAgICB0aGlzLnN5bmNUb29sQnV0dG9ucygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRvb2xNb2RlID0gJ3JlbW92ZSc7XG4gICAgICAgIHRoaXMuc3luY1Rvb2xCdXR0b25zKCk7XG4gICAgICB9IGVsc2UgaWYgKChlLmtleSA9PT0gJ3cnIHx8IGUua2V5ID09PSAnVycpICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJBY2lkV2FzaCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdjb25jZXB0JywgKGNhcmQpID0+IHtcbiAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goY2FyZCk7XG4gICAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2Nvbm5lY3RlZCcsIChjb25uKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoY29ubi5mbG93VHlwZSA9PT0gJ3Bvd2VyJyA/ICdwb3dlcicgOiAncGlwZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2Rpc2Nvbm5lY3RlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGlzY29ubmVjdCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2FjaWRXYXNoJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhY2lkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbWluZXJhbENoaW1lJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaW5lcmFsJywgeyB2b2x1bWU6IDAuNDgsIGppdHRlcjogMC4wNiB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd3YXJuaW5nJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc2hpZnRMb2FkZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnN5bmNTaGlmdFBhbmVscygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3NoaWZ0RW5kJywgKHdvbiwgcmVhc29uKSA9PiB7XG4gICAgICBpZiAod29uKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2luJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hvd1N1bW1hcnlNb2RhbCh3b24sIHJlYXNvbik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB0aGlzLnN5bmNTaGlmdFBhbmVscygpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubWVudG9yQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5kaXNtaXNzQWN0aXZlQ29uY2VwdCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmNsb3NlRmllbGRHdWlkZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRDb25jZXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICghbmV4dCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICAgIHRoaXMubWVudG9yQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBuZXh0O1xuICAgIHRoaXMuc2ltLm1vZGFsUGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLm1lbnRvclRpdGxlLnRleHRDb250ZW50ID0gbmV4dC50aXRsZTtcbiAgICB0aGlzLm1lbnRvckJvZHkudGV4dENvbnRlbnQgPSBuZXh0LmJvZHk7XG4gICAgdGhpcy5tZW50b3JGYWN0LnRleHRDb250ZW50ID0gbmV4dC5yZWFsV29ybGRGYWN0O1xuICAgIHRoaXMubWVudG9yQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaWFsb2d1ZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNtaXNzQWN0aXZlQ29uY2VwdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5tb2RhbFBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgYWxsQ2FyZHMgPSBPYmplY3QudmFsdWVzKENPTkNFUFRfQ0FSRFMpO1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiBhbGxDYXJkcykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNpbS51bmxvY2tlZENvbmNlcHRzLmhhcyhjYXJkLmlkKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdoNCcpO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IGNhcmQuZ2xvc3NhcnlUZXJtIDogYFx1RDgzRFx1REQxMiAke2NhcmQuZ2xvc3NhcnlUZXJtfSAoVXBjb21pbmcgU2hpZnQpYDtcbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLnRleHRDb250ZW50ID0gdW5sb2NrZWRcbiAgICAgICAgPyBgJHtjYXJkLmJvZHl9IFJlYWwgd29ybGQ6ICR7Y2FyZC5yZWFsV29ybGRGYWN0fWBcbiAgICAgICAgOiAnQWR2YW5jZSB0byB0aGUgbmV4dCBjb2FzdGFsIGVuZ2luZWVyaW5nIHNoaWZ0IHRvIHVubG9jayB0aGlzIHN5c3RlbSEnO1xuICAgICAgaXRlbS5hcHBlbmRDaGlsZCh0aXRsZSk7XG4gICAgICBpdGVtLmFwcGVuZENoaWxkKHApO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VGaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5zaW0ubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dTdW1tYXJ5TW9kYWwod29uOiBib29sZWFuLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGlzRmluYWxTaGlmdCA9IHRoaXMuc2ltLnNoaWZ0SW5kZXggPj0gU0hJRlRTLmxlbmd0aCAtIDE7XG5cbiAgICB0aGlzLnN1bW1hcnlUYWcudGV4dENvbnRlbnQgPSB3b24gPyBgU0hJRlQgJHtzbmFwLnNoaWZ0TnVtYmVyfSBDT01QTEVURWAgOiBgU0hJRlQgJHtzbmFwLnNoaWZ0TnVtYmVyfSBBTEVSVGA7XG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gaXNGaW5hbFNoaWZ0XG4gICAgICAgID8gJ01hc3RlciBDb2FzdGFsIEVuZ2luZWVyISdcbiAgICAgICAgOiAnWmVyby1IYXJtIENvYXN0YWwgV2F0ZXIhJ1xuICAgICAgOiAnU2VhZ3Jhc3MgTmVlZHMgUHJvdGVjdGlvbic7XG5cbiAgICB0aGlzLnN1bW1hcnlCb2R5LnRleHRDb250ZW50ID0gd29uXG4gICAgICA/IGlzRmluYWxTaGlmdFxuICAgICAgICA/ICdJbmNyZWRpYmxlIHdvcmshIFlvdSBjbG9zZWQgdGhlIGVudGlyZSBjb2FzdGFsIHdhdGVyLWFuZC1taW5lcmFsIGxvb3BcdTIwMTRkZWxpdmVyaW5nIGRyb3VnaHQtcHJvb2YgZHJpbmtpbmcgd2F0ZXIgd2l0aCBzb2xhciBwb3dlciwgaGlsbHRvcCBncmF2aXR5IHN0b3JhZ2UsIHByZXNzdXJlIHJlY292ZXJ5LCBhbmQgemVyby1oYXJtIGJyaW5lIG1pbmluZyEnXG4gICAgICAgIDogYEdyZWF0IGVuZ2luZWVyaW5nISBZb3UgbWV0IHRoZSBjaXR5J3MgZnJlc2ggd2F0ZXIgZGVtYW5kIHdoaWxlIGtlZXBpbmcgY29hc3RhbCBzZWFncmFzcyB0aHJpdmluZyBhdCAke3NuYXAuc2VhZ3Jhc3NIZWFsdGh9JS4gUmVhZHkgZm9yIHRoZSBuZXh0IGNvYXN0YWwgY2hhbGxlbmdlP2BcbiAgICAgIDogcmVhc29uO1xuXG4gICAgdGhpcy5zdW1tYXJ5V2F0ZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLndhdGVyRGVsaXZlcmVkfSBnYWxgO1xuICAgIHRoaXMuc3VtbWFyeVNlYWdyYXNzLnRleHRDb250ZW50ID0gYCR7c25hcC5zZWFncmFzc0hlYWx0aH0lYDtcbiAgICB0aGlzLnN1bW1hcnlNaW5lcmFscy50ZXh0Q29udGVudCA9IGAke3NuYXAubWluZXJhbHNNaW5lZH0ga2dgO1xuXG4gICAgaWYgKHdvbikge1xuICAgICAgdGhpcy5idG5TdW1tYXJ5TmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuU3VtbWFyeU5leHQudGV4dENvbnRlbnQgPSBpc0ZpbmFsU2hpZnQgPyAnUGxheSBTaGlmdCAxIEFnYWluIFx1MjFCQScgOiBgU3RhcnQgU2hpZnQgJHtzbmFwLnNoaWZ0TnVtYmVyICsgMX0gXHUyMTkyYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TdW1tYXJ5TmV4dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnN1bW1hcnlCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NoaWZ0UGFuZWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zaGlmdDtcbiAgICB0aGlzLmh1ZFNoaWZ0TGFiZWwudGV4dENvbnRlbnQgPSBgU0hJRlQgJHtzLm51bWJlcn0gT0YgJHtTSElGVFMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTaGlmdE5hbWUudGV4dENvbnRlbnQgPSBzLm5hbWU7XG4gICAgdGhpcy5odWRNaW5lcmFsc1BpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcy5taW5lcmFsR29hbCA8PSAwKTtcbiAgICB0aGlzLnBhbmVsRXhjaGFuZ2VyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzLmhhc0V4Y2hhbmdlckNvbnRyb2wpO1xuICAgIHRoaXMucGFuZWxBY2lkV2FzaC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcy5oYXNBY2lkV2FzaENvbnRyb2wpO1xuICAgIHRoaXMuc2xpZGVyUmVjb3ZlcnkudmFsdWUgPSBTdHJpbmcodGhpcy5zaW0ucHJlc3N1cmVSZWNvdmVyeSk7XG4gICAgdGhpcy51cGRhdGVSZWNvdmVyeUxhYmVsKCk7XG4gICAgdGhpcy5zeW5jVG9vbEJ1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Rvb2xCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuQ29ubmVjdC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS50b29sTW9kZSA9PT0gJ2Nvbm5lY3QnKTtcbiAgICB0aGlzLmJ0blJlbW92ZS5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXItYWN0aXZlJywgdGhpcy5zaW0udG9vbE1vZGUgPT09ICdyZW1vdmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVjb3ZlcnlMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSB0aGlzLnNpbS5wcmVzc3VyZVJlY292ZXJ5O1xuICAgIGNvbnN0IHNhdmVkID0gTWF0aC5yb3VuZChwY3QgKiAwLjU4KTtcbiAgICBjb25zdCBub3RlID0gcGN0ID4gODggPyAnSGlnaCBTY2FsZScgOiBgXHUyMjEyJHtzYXZlZH0lIFBvd2VyYDtcbiAgICB0aGlzLmh1ZFJlY292ZXJ5VmFsLnRleHRDb250ZW50ID0gYCR7cGN0fSUgKCR7bm90ZX0pYDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcblxuICAgIC8vIFdhdGVyIG1ldGVyXG4gICAgY29uc3Qgd2F0ZXJQY3QgPSBNYXRoLm1pbigxMDAsIChzbmFwLndhdGVyRGVsaXZlcmVkIC8gTWF0aC5tYXgoMSwgc25hcC53YXRlckdvYWwpKSAqIDEwMCk7XG4gICAgdGhpcy5odWRXYXRlclZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAud2F0ZXJEZWxpdmVyZWR9IC8gJHtzbmFwLndhdGVyR29hbH0gZ2FsYDtcbiAgICB0aGlzLmh1ZFdhdGVyQmFyLnN0eWxlLndpZHRoID0gYCR7d2F0ZXJQY3R9JWA7XG5cbiAgICAvLyBTZWFncmFzcyBtZXRlclxuICAgIHRoaXMuaHVkU2VhZ3Jhc3NWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNlYWdyYXNzSGVhbHRofSVgO1xuICAgIHRoaXMuaHVkU2VhZ3Jhc3NCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLnNlYWdyYXNzSGVhbHRofSVgO1xuICAgIHRoaXMuaHVkU2VhZ3Jhc3NCYXIuY2xhc3NOYW1lID1cbiAgICAgIHNuYXAuc2VhZ3Jhc3NIZWFsdGggPCA1NVxuICAgICAgICA/ICdtZXRlci1maWxsIGZpbGwtZGFuZ2VyJ1xuICAgICAgICA6IHNuYXAuc2VhZ3Jhc3NIZWFsdGggPCA4NVxuICAgICAgICAgID8gJ21ldGVyLWZpbGwgZmlsbC1hbWJlcidcbiAgICAgICAgICA6ICdtZXRlci1maWxsIGZpbGwtZW1lcmFsZCc7XG5cbiAgICAvLyBNaW5lcmFscyBtZXRlclxuICAgIGlmIChzbmFwLm1pbmVyYWxHb2FsID4gMCkge1xuICAgICAgY29uc3QgbWluUGN0ID0gTWF0aC5taW4oMTAwLCAoc25hcC5taW5lcmFsc01pbmVkIC8gc25hcC5taW5lcmFsR29hbCkgKiAxMDApO1xuICAgICAgdGhpcy5odWRNaW5lcmFsc1ZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAubWluZXJhbHNNaW5lZH0gLyAke3NuYXAubWluZXJhbEdvYWx9IGtnYDtcbiAgICAgIHRoaXMuaHVkTWluZXJhbHNCYXIuc3R5bGUud2lkdGggPSBgJHttaW5QY3R9JWA7XG4gICAgfVxuXG4gICAgLy8gU2t5IC8gU29sYXIgY2xvY2tcbiAgICBjb25zdCBpY29uTWFwID0geyBzdW5ueTogJ1x1MjYwMFx1RkUwRicsIGNsb3VkeTogJ1x1MjZDNScsIGR1c2s6ICdcdUQ4M0NcdURGMDcnLCBuaWdodDogJ1x1RDgzQ1x1REYxOScgfSBhcyBjb25zdDtcbiAgICBjb25zdCBsYWJlbE1hcCA9IHsgc3Vubnk6ICdTVU5OWScsIGNsb3VkeTogJ0NMT1VEUycsIGR1c2s6ICdEVVNLJywgbmlnaHQ6ICdOSUdIVCcgfSBhcyBjb25zdDtcbiAgICB0aGlzLmh1ZFNreUljb24udGV4dENvbnRlbnQgPSBpY29uTWFwW3NuYXAuc2t5U3RhdGVdO1xuICAgIHRoaXMuaHVkU2t5TGFiZWwudGV4dENvbnRlbnQgPSBgJHtsYWJlbE1hcFtzbmFwLnNreVN0YXRlXX0gXHUwMEI3ICR7c25hcC50aW1lT2ZEYXlMYWJlbH1gO1xuICAgIHRoaXMuaHVkU3VuVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLnN1bmxpZ2h0ICogMTAwKX0lIFNvbGFyYDtcblxuICAgIC8vIEFjaWQgd2FzaCBmb3VsaW5nIHJlYWRvdXRcbiAgICBpZiAodGhpcy5zaW0uc2hpZnQuaGFzQWNpZFdhc2hDb250cm9sKSB7XG4gICAgICBjb25zdCBmID0gc25hcC5leHRyYWN0b3JGb3VsaW5nO1xuICAgICAgdGhpcy5odWRGb3VsaW5nQmFyLnN0eWxlLndpZHRoID0gYCR7Zn0lYDtcbiAgICAgIHRoaXMuaHVkRm91bGluZ0Jhci5jbGFzc05hbWUgPVxuICAgICAgICBmID49IDY1ID8gJ21ldGVyLWZpbGwgZmlsbC1kYW5nZXInIDogZiA+PSAzNSA/ICdtZXRlci1maWxsIGZpbGwtYW1iZXInIDogJ21ldGVyLWZpbGwgZmlsbC1lbWVyYWxkJztcbiAgICAgIHRoaXMuaHVkRm91bGluZ1ZhbC50ZXh0Q29udGVudCA9IHNuYXAuYWNpZFdhc2hpbmdcbiAgICAgICAgPyAnV2FzaGluZy4uLidcbiAgICAgICAgOiBmID49IDY1XG4gICAgICAgICAgPyBgJHtmfSUgQ2xvZ2dlZCFgXG4gICAgICAgICAgOiBgJHtmfSUgU2NhbGVgO1xuICAgICAgdGhpcy5idG5BY2lkV2FzaC5jbGFzc0xpc3QudG9nZ2xlKCdwdWxzZS1jdGEnLCBmID49IDU1ICYmICFzbmFwLmFjaWRXYXNoaW5nKTtcbiAgICB9XG5cbiAgICAvLyBHdWlkZWQgdHV0b3JpYWwgYmFubmVyXG4gICAgY29uc3QgdHV0ID0gdGhpcy5zaW0uZ2V0QWN0aXZlVHV0b3JpYWxTdGVwKCk7XG4gICAgaWYgKHR1dCAmJiAhdGhpcy5hY3RpdmVDb25jZXB0ICYmICFzbmFwLndvblNoaWZ0ICYmICFzbmFwLmxvc3RTaGlmdCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IHR1dC5wcm9tcHRIdG1sO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEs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LFNBQVM7QUFDMUIsYUFBRyxVQUFVO0FBQUEsUUFDZjtBQUNBLFdBQUcsYUFBYTtBQUNoQixZQUFJLFVBQVUsWUFBWSxLQUFLO0FBQy9CLFdBQUcsVUFBVTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVEsUUFBZ0IsTUFBYztBQUNwQyxjQUFNLEtBQUssSUFBSSxRQUFRLFFBQVEsSUFBSTtBQUNuQyxXQUFHLFVBQVU7QUFDYixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsV0FBVyxRQUFnQixNQUFjO0FBQ3ZDLGNBQU0sS0FBSyxJQUFJLFdBQVcsUUFBUSxJQUFJO0FBQ3RDLFdBQUcsVUFBVTtBQUNiLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxvQkFBb0IsS0FBYTtBQUMvQixZQUFJLG9CQUFvQixHQUFHO0FBQzNCLFdBQUcsVUFBVTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixjQUFNLEtBQUssSUFBSSxnQkFBZ0I7QUFDL0IsV0FBRyxVQUFVO0FBQ2IsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGVBQWU7QUFDYixXQUFHLGFBQWE7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInB1bHNlIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
