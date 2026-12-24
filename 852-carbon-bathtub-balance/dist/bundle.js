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

  // ../tmp/pf-build-phaser-shim-CuTMVr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-CuTMVr/phaser-global-shim.cjs"(exports, module) {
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
  var AudioController = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "carbon_bathtub_mute",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/bgm_climate_lab.mp3",
          click: "assets/audio/sfx_click.wav",
          water: "assets/audio/sfx_water_flow.wav",
          net_zero: "assets/audio/sfx_net_zero.wav",
          grant: "assets/audio/sfx_grant.wav",
          warning: "assets/audio/sfx_warning.wav",
          crisis: "assets/audio/sfx_crisis.wav",
          win: "assets/audio/sfx_win.wav",
          lose: "assets/audio/sfx_lose.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.unlock();
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/BathtubScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BathtubScene = class extends import_phaser.default.Scene {
    sim;
    snapshot;
    bgImage;
    fulcrumSprite;
    coalSprite;
    industrySprite;
    transportSprite;
    forestSprite;
    dacSprite;
    pipeGfx;
    tubBackGfx;
    waterGfx;
    tubFrontGfx;
    gaugeGfx;
    rimTexts = [];
    labelFaucet;
    labelDrain;
    labelNetZero;
    labelLeftGaugeTitle;
    labelLeftGaugeVal;
    labelRightGaugeTitle;
    labelRightGaugeVal;
    labelOceanDrain;
    labelFulcrumStatus;
    layout;
    animTime = 0;
    beamAngle = 0;
    netNeedleAngle = 0;
    netNeedleVel = 0;
    warmNeedleAngle = 0;
    warmNeedleVel = 0;
    particles = [];
    resizeHandler;
    simUpdateHandler;
    constructor() {
      super({ key: "BathtubScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.snapshot = this.sim.getSnapshot();
      this.animTime = 0;
      this.beamAngle = 0;
      this.netNeedleAngle = 0;
      this.netNeedleVel = 0;
      this.warmNeedleAngle = 0;
      this.warmNeedleVel = 0;
      this.particles = [];
      this.rimTexts = [];
    }
    preload() {
      this.load.image("lab_backdrop", "assets/backgrounds/lab_backdrop.png");
      this.load.image("fulcrum_base", "assets/sprites/fulcrum_base.png");
      this.load.image("coal_icon", "assets/sprites/coal_icon.png");
      this.load.image("industry_icon", "assets/sprites/industry_icon.png");
      this.load.image("transport_icon", "assets/sprites/transport_icon.png");
      this.load.image("forest_icon", "assets/sprites/forest_icon.png");
      this.load.image("dac_icon", "assets/sprites/dac_icon.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "lab_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.pipeGfx = this.add.graphics().setDepth(2);
      this.tubBackGfx = this.add.graphics().setDepth(4);
      this.waterGfx = this.add.graphics().setDepth(5);
      this.tubFrontGfx = this.add.graphics().setDepth(7);
      this.gaugeGfx = this.add.graphics().setDepth(9);
      this.fulcrumSprite = this.add.image(0, 0, "fulcrum_base").setOrigin(0.5, 0.08).setDepth(3);
      this.coalSprite = this.add.image(0, 0, "coal_icon").setDepth(6);
      this.industrySprite = this.add.image(0, 0, "industry_icon").setDepth(6);
      this.transportSprite = this.add.image(0, 0, "transport_icon").setDepth(6);
      this.forestSprite = this.add.image(0, 0, "forest_icon").setDepth(6);
      this.dacSprite = this.add.image(0, 0, "dac_icon").setDepth(6);
      const fontUi = '"Chakra Petch", sans-serif';
      const fontMono = '"Space Mono", monospace';
      const rimSpecs = [
        { temp: "2.5\xB0C OVERFLOW", color: "#ff6b6b" },
        { temp: "2.0\xB0C DANGER", color: "#ff9a52" },
        { temp: "1.5\xB0C PARIS RIM", color: "#ffd166" },
        { temp: "1.0\xB0C SAFE BASE", color: "#7ee8fa" }
      ];
      for (const r of rimSpecs) {
        const txt = this.add.text(0, 0, r.temp, {
          fontFamily: fontMono,
          fontSize: "12px",
          color: r.color,
          stroke: "#06131f",
          strokeThickness: 3
        }).setOrigin(1, 0.5).setDepth(8);
        this.rimTexts.push(txt);
      }
      this.labelFaucet = this.add.text(0, 0, "FAUCET INFLOW\n+38.0 Gt/yr", {
        fontFamily: fontUi,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffbe6b",
        align: "center",
        stroke: "#06131f",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(8);
      this.labelDrain = this.add.text(0, 0, "CARBON DRAIN\n-18.0 Gt/yr", {
        fontFamily: fontUi,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#69f0ba",
        align: "center",
        stroke: "#06131f",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(8);
      this.labelOceanDrain = this.add.text(0, 0, "Oceans: 14 Gt/yr", {
        fontFamily: fontMono,
        fontSize: "11px",
        color: "#8de4ff",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.labelNetZero = this.add.text(0, 0, "NET ZERO \u2022 LEVEL STABLE", {
        fontFamily: fontUi,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#69ffbf",
        backgroundColor: "rgba(6, 36, 28, 0.85)",
        padding: { left: 10, right: 10, top: 4, bottom: 4 }
      }).setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
      this.labelFulcrumStatus = this.add.text(0, 0, "FILLING (+20.0 Gt/yr)", {
        fontFamily: fontMono,
        fontSize: "12px",
        color: "#ffbe6b",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.labelLeftGaugeTitle = this.add.text(0, 0, "NET FLOW", {
        fontFamily: fontUi,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#b8dcf0",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.labelLeftGaugeVal = this.add.text(0, 0, "+20.0 Gt/yr", {
        fontFamily: fontMono,
        fontSize: "13px",
        color: "#ffbe6b",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.labelRightGaugeTitle = this.add.text(0, 0, "WARMING", {
        fontFamily: fontUi,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#b8dcf0",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.labelRightGaugeVal = this.add.text(0, 0, "1.15\xB0C", {
        fontFamily: fontMono,
        fontSize: "14px",
        color: "#38d9f5",
        stroke: "#06131f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.simUpdateHandler = (snap) => {
        this.snapshot = snap;
      };
      this.sim.on("update", this.simUpdateHandler);
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.simUpdateHandler) this.sim.off("update", this.simUpdateHandler);
      });
    }
    layoutScene(w, h) {
      const compact = h < 460 || w < 860;
      const topSafe = compact ? 52 : 76;
      const bottomSafe = compact ? 104 : 154;
      const availH = Math.max(160, h - topSafe - bottomSafe);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const cx = w / 2;
      const tubW = Math.min(w * (compact ? 0.36 : 0.34), compact ? 310 : 410);
      const tubH = Math.min(availH * (compact ? 0.64 : 0.6), compact ? 165 : 275);
      const cy = topSafe + availH * 0.48;
      const tubX = cx - tubW / 2;
      const tubY = cy - tubH / 2;
      const fulcrumY = tubY + tubH + (compact ? 10 : 16);
      const gaugeRadius = compact ? Math.min(44, availH * 0.21) : Math.min(62, w * 0.056, availH * 0.22);
      const sideOffset = tubW / 2 + gaugeRadius + (compact ? 36 : Math.min(115, w * 0.085));
      const leftGaugeX = Math.max(gaugeRadius + 16, cx - sideOffset);
      const rightGaugeX = Math.min(w - gaugeRadius - 16, cx + sideOffset);
      const gaugeY = tubY + tubH * 0.32;
      this.layout = {
        w,
        h,
        cx,
        cy,
        tubW,
        tubH,
        tubX,
        tubY,
        fulcrumY,
        gaugeRadius,
        leftGaugeX,
        rightGaugeX,
        gaugeY,
        compact
      };
      const fulcH = Math.max(36, Math.min(compact ? 48 : 82, h - bottomSafe - fulcrumY + 6));
      const fulcScale = fulcH / 256;
      this.fulcrumSprite.setPosition(cx, fulcrumY).setScale(fulcScale);
      const iconSize = compact ? 24 : 38;
      const iconScale = iconSize / 256;
      const pipeLeftX = tubX - (compact ? 34 : 58);
      this.coalSprite.setPosition(pipeLeftX - iconSize * 1.15, tubY - (compact ? 10 : 18)).setScale(iconScale);
      this.industrySprite.setPosition(pipeLeftX - iconSize * 0.05, tubY - (compact ? 10 : 18)).setScale(iconScale);
      this.transportSprite.setPosition(pipeLeftX + iconSize * 1.05, tubY - (compact ? 10 : 18)).setScale(iconScale);
      const drainRightX = tubX + tubW + (compact ? 48 : 74);
      const drainY = tubY + tubH - (compact ? 10 : 16);
      this.forestSprite.setPosition(drainRightX + iconSize * 0.15, drainY + (compact ? 10 : 16)).setScale(iconScale);
      this.dacSprite.setPosition(drainRightX + iconSize * 1.35, drainY + (compact ? 10 : 16)).setScale(iconScale);
      const fontSmall = compact ? "10px" : "12px";
      const fontMed = compact ? "11px" : "13px";
      this.labelFaucet.setFontSize(fontMed).setPosition(pipeLeftX, tubY - (compact ? 28 : 44));
      this.labelDrain.setFontSize(fontMed).setPosition(drainRightX + iconSize * 0.75, drainY + (compact ? 26 : 42));
      this.labelOceanDrain.setFontSize(fontSmall).setPosition(drainRightX + iconSize * 0.75, drainY - (compact ? 14 : 20));
      this.labelFulcrumStatus.setFontSize(fontSmall).setPosition(cx, fulcrumY + fulcH * 0.72);
      this.labelNetZero.setFontSize(compact ? "12px" : "15px");
      this.labelLeftGaugeTitle.setFontSize(fontSmall).setPosition(leftGaugeX, gaugeY + gaugeRadius * 0.56);
      this.labelLeftGaugeVal.setFontSize(fontMed).setPosition(leftGaugeX, gaugeY + gaugeRadius + (compact ? 13 : 18));
      this.labelRightGaugeTitle.setFontSize(fontSmall).setPosition(rightGaugeX, gaugeY + gaugeRadius * 0.56);
      this.labelRightGaugeVal.setFontSize(fontMed).setPosition(rightGaugeX, gaugeY + gaugeRadius + (compact ? 13 : 18));
      const rimTemps = [2.5, 2, 1.5, 1];
      for (let i = 0; i < this.rimTexts.length; i++) {
        const y = this.tempToY(rimTemps[i]);
        this.rimTexts[i].setFontSize(compact ? "9px" : "11px").setPosition(tubX + tubW - 10, y - (compact ? 7 : 9));
      }
    }
    tempToY(tempC) {
      const minT = 0.85;
      const maxT = 2.5;
      const frac = import_phaser.default.Math.Clamp((tempC - minT) / (maxT - minT), 0.02, 1.02);
      const padBottom = 10;
      const padTop = 14;
      const usableH = this.layout.tubH - padBottom - padTop;
      return this.layout.tubY + this.layout.tubH - padBottom - frac * usableH;
    }
    getWaterColor(warmingC) {
      const cBlue = new import_phaser.default.Display.Color(26, 178, 245);
      const cOrange = new import_phaser.default.Display.Color(255, 152, 36);
      const cRed = new import_phaser.default.Display.Color(248, 56, 48);
      let out;
      if (warmingC <= 1.55) {
        const t = import_phaser.default.Math.Clamp((warmingC - 1.15) / 0.4, 0, 1);
        const rgb = import_phaser.default.Display.Color.Interpolate.ColorWithColor(cBlue, cOrange, 100, Math.round(t * 100));
        out = new import_phaser.default.Display.Color(rgb.r, rgb.g, rgb.b);
      } else {
        const t = import_phaser.default.Math.Clamp((warmingC - 1.55) / 0.45, 0, 1);
        const rgb = import_phaser.default.Display.Color.Interpolate.ColorWithColor(cOrange, cRed, 100, Math.round(t * 100));
        out = new import_phaser.default.Display.Color(rgb.r, rgb.g, rgb.b);
      }
      const hi = out.clone().lighten(24);
      const hex = "#" + out.color.toString(16).padStart(6, "0");
      return { main: out.color, highlight: hi.color, hex };
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      const snap = this.snapshot;
      const targetBeamAngle = import_phaser.default.Math.Clamp(-snap.netFlowGt * 28e-4, -0.075, 0.06);
      this.beamAngle = import_phaser.default.Math.Linear(this.beamAngle, targetBeamAngle, Math.min(1, dt * 6));
      const netNorm = import_phaser.default.Math.Clamp((snap.netFlowGt + 15) / 55, 0, 1);
      const targetNetAng = -2.25 + netNorm * 3 + Math.sin(this.animTime * 7.5) * 0.025;
      this.netNeedleVel += (targetNetAng - this.netNeedleAngle) * 42 * dt;
      this.netNeedleVel *= Math.exp(-5.5 * dt);
      this.netNeedleAngle += this.netNeedleVel * dt;
      const warmNorm = import_phaser.default.Math.Clamp((snap.warmingC - 0.85) / 1.65, 0, 1);
      const jitter = snap.warmingC >= 1.5 ? Math.sin(this.animTime * 11) * 0.03 : Math.sin(this.animTime * 4.5) * 0.012;
      const targetWarmAng = -2.25 + warmNorm * 3 + jitter;
      this.warmNeedleVel += (targetWarmAng - this.warmNeedleAngle) * 45 * dt;
      this.warmNeedleVel *= Math.exp(-5.8 * dt);
      this.warmNeedleAngle += this.warmNeedleVel * dt;
      this.updateParticles(dt, snap);
      this.drawPipes(snap);
      this.drawBathtubAndWater(snap);
      this.drawGauges(snap);
      this.updateDynamicLabels(snap);
    }
    updateParticles(dt, snap) {
      const L = this.layout;
      const waterY = this.tempToY(snap.warmingC);
      if (this.particles.length < 48 && Math.random() < dt * (8 + snap.inflowGt * 0.35)) {
        this.particles.push({
          x: L.tubX + 18 + Math.random() * (L.tubW - 36),
          y: L.tubY + L.tubH - 14,
          vx: (Math.random() - 0.5) * 14,
          vy: -(24 + Math.random() * 34),
          r: 2 + Math.random() * 3.2,
          alpha: 0.65,
          life: 0,
          maxLife: 1.8 + Math.random() * 1.2,
          kind: "bubble"
        });
      }
      if (snap.warmingC > 1.55 && this.particles.length < 64 && Math.random() < dt * (snap.warmingC - 1.4) * 14) {
        this.particles.push({
          x: L.tubX + 20 + Math.random() * (L.tubW - 40),
          y: waterY - 4,
          vx: (Math.random() - 0.5) * 18,
          vy: -(18 + Math.random() * 22),
          r: 4 + Math.random() * 6,
          alpha: 0.35,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.8,
          kind: "steam"
        });
      }
      if (snap.warmingC >= 2.45 && this.particles.length < 80 && Math.random() < dt * 26) {
        const side = Math.random() < 0.5 ? L.tubX : L.tubX + L.tubW;
        this.particles.push({
          x: side,
          y: L.tubY + 6,
          vx: (side === L.tubX ? -1 : 1) * (18 + Math.random() * 26),
          vy: 30 + Math.random() * 65,
          r: 3 + Math.random() * 2.5,
          alpha: 0.85,
          life: 0,
          maxLife: 1.1,
          kind: "spill"
        });
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "spill") p.vy += 180 * dt;
        if (p.kind === "bubble" && p.y < waterY + 4) p.life = p.maxLife;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    drawPipes(snap) {
      const g = this.pipeGfx;
      const L = this.layout;
      g.clear();
      const waterY = this.tempToY(snap.warmingC);
      const pipeW = L.compact ? 14 : 20;
      const faucetStartX = L.tubX - (L.compact ? 64 : 102);
      const faucetY = L.tubY + (L.compact ? 12 : 18);
      const spoutX = L.tubX + (L.compact ? 38 : 54);
      g.lineStyle(pipeW + 6, 1454407, 1);
      g.beginPath();
      g.moveTo(faucetStartX, faucetY);
      g.lineTo(spoutX, faucetY);
      g.lineTo(spoutX, faucetY + (L.compact ? 16 : 22));
      g.strokePath();
      g.lineStyle(pipeW, 3890296, 1);
      g.beginPath();
      g.moveTo(faucetStartX, faucetY);
      g.lineTo(spoutX, faucetY);
      g.lineTo(spoutX, faucetY + (L.compact ? 16 : 22));
      g.strokePath();
      g.fillStyle(14264138, 1);
      g.fillRoundedRect(spoutX - pipeW * 0.75, faucetY + (L.compact ? 10 : 14), pipeW * 1.5, 10, 4);
      if (snap.inflowGt > 0.2) {
        const speed = 45 + snap.inflowGt * 2.5;
        const spacing = 22;
        const offset = this.animTime * speed % spacing;
        g.fillStyle(16755008, 0.92);
        for (let x = faucetStartX + offset; x < spoutX - 4; x += spacing) {
          g.fillCircle(x, faucetY, L.compact ? 3.5 : 4.5);
        }
        const streamW = import_phaser.default.Math.Clamp(3 + snap.inflowGt * 0.36, 3, L.compact ? 16 : 22);
        const streamTop = faucetY + (L.compact ? 20 : 24);
        const streamBot = Math.max(streamTop + 10, waterY + 6);
        const pulse = Math.sin(this.animTime * 14) * 1.4;
        g.fillStyle(16757827, 0.88);
        g.fillRoundedRect(spoutX - (streamW + pulse) / 2, streamTop, streamW + pulse, streamBot - streamTop, 4);
        g.fillStyle(16771248, 0.72);
        g.fillRoundedRect(spoutX - streamW * 0.22, streamTop, streamW * 0.44, streamBot - streamTop, 2);
        const fallOffset = this.animTime * 120 % 18;
        g.fillStyle(16777215, 0.75);
        for (let sy = streamTop + fallOffset; sy < streamBot - 6; sy += 18) {
          g.fillRoundedRect(spoutX - 1.5, sy, 3, 7, 1.5);
        }
        const splashR = streamW * 0.9 + Math.abs(Math.sin(this.animTime * 10)) * 7;
        g.lineStyle(2, 16766353, 0.7);
        g.strokeEllipse(spoutX, waterY + 2, splashR * 2, 7);
      }
      const drainStartX = L.tubX + L.tubW - 4;
      const drainY = L.tubY + L.tubH - (L.compact ? 14 : 20);
      const drainEndX = L.tubX + L.tubW + (L.compact ? 78 : 124);
      g.lineStyle(pipeW + 6, 1454407, 1);
      g.beginPath();
      g.moveTo(drainStartX, drainY);
      g.lineTo(drainEndX, drainY);
      g.strokePath();
      g.lineStyle(pipeW, 2971755, 1);
      g.beginPath();
      g.moveTo(drainStartX, drainY);
      g.lineTo(drainEndX, drainY);
      g.strokePath();
      g.fillStyle(3467422, 0.9);
      g.fillRoundedRect(drainStartX + 4, drainY - pipeW * 0.72, 10, pipeW * 1.44, 3);
      const drainSpeed = 40 + snap.outflowGt * 2.8;
      const drainSpacing = 20;
      const drainOffset = this.animTime * drainSpeed % drainSpacing;
      const drainRadius = import_phaser.default.Math.Clamp(2.5 + snap.outflowGt * 0.12, 2.5, 6.2);
      g.fillStyle(5173944, 0.92);
      for (let x = drainStartX + 16 + drainOffset; x < drainEndX - 6; x += drainSpacing) {
        g.fillCircle(x, drainY, drainRadius);
      }
    }
    drawBathtubAndWater(snap) {
      const back = this.tubBackGfx;
      const water = this.waterGfx;
      const front = this.tubFrontGfx;
      const L = this.layout;
      back.clear();
      water.clear();
      front.clear();
      const beamHalfW = L.tubW * 0.6;
      const pivotX = L.cx;
      const pivotY = L.fulcrumY + 4;
      const dx = Math.cos(this.beamAngle) * beamHalfW;
      const dy = Math.sin(this.beamAngle) * beamHalfW;
      if (snap.isNetZero) {
        back.lineStyle(18, 3467422, 0.25);
        back.beginPath();
        back.moveTo(pivotX - dx, pivotY - dy);
        back.lineTo(pivotX + dx, pivotY + dy);
        back.strokePath();
      }
      back.lineStyle(12, 2374482, 1);
      back.beginPath();
      back.moveTo(pivotX - dx, pivotY - dy);
      back.lineTo(pivotX + dx, pivotY + dy);
      back.strokePath();
      back.lineStyle(6, snap.isNetZero ? 3467422 : 14264138, 1);
      back.beginPath();
      back.moveTo(pivotX - dx, pivotY - dy);
      back.lineTo(pivotX + dx, pivotY + dy);
      back.strokePath();
      back.fillStyle(16755008, 1);
      back.fillCircle(pivotX - dx, pivotY - dy, L.compact ? 6 : 8);
      back.fillStyle(3467422, 1);
      back.fillCircle(pivotX + dx, pivotY + dy, L.compact ? 6 : 8);
      back.fillStyle(597296, 0.62);
      back.fillRoundedRect(L.tubX, L.tubY, L.tubW, L.tubH, { tl: 6, tr: 6, bl: 22, br: 22 });
      back.lineStyle(1, 3725813, 0.12);
      for (let i = 1; i < 4; i++) {
        const gx = L.tubX + L.tubW * i / 4;
        back.beginPath();
        back.moveTo(gx, L.tubY + 10);
        back.lineTo(gx, L.tubY + L.tubH - 12);
        back.strokePath();
      }
      const waterY = this.tempToY(snap.warmingC);
      const wc = this.getWaterColor(snap.warmingC);
      const innerLeft = L.tubX + 5;
      const innerRight = L.tubX + L.tubW - 5;
      const innerBot = L.tubY + L.tubH - 5;
      water.fillStyle(wc.highlight, 0.42);
      water.beginPath();
      water.moveTo(innerLeft, innerBot);
      const waveAmp = 3.2 + Math.min(4.5, Math.abs(snap.netFlowGt) * 0.12);
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wx = innerLeft + t * (innerRight - innerLeft);
        const wy = waterY - 2 + Math.sin(t * Math.PI * 3.5 - this.animTime * 3.4) * waveAmp;
        water.lineTo(wx, wy);
      }
      water.lineTo(innerRight, innerBot);
      water.closePath();
      water.fillPath();
      water.fillStyle(wc.main, 0.78);
      water.beginPath();
      water.moveTo(innerLeft, innerBot);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wx = innerLeft + t * (innerRight - innerLeft);
        const wy = waterY + Math.sin(t * Math.PI * 4 + this.animTime * 4.2) * waveAmp;
        water.lineTo(wx, wy);
      }
      water.lineTo(innerRight, innerBot);
      water.closePath();
      water.fillPath();
      water.lineStyle(2.5, 16777215, 0.62);
      water.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wx = innerLeft + t * (innerRight - innerLeft);
        const wy = waterY + Math.sin(t * Math.PI * 4 + this.animTime * 4.2) * waveAmp;
        if (i === 0) water.moveTo(wx, wy);
        else water.lineTo(wx, wy);
      }
      water.strokePath();
      for (const p of this.particles) {
        const fade = 1 - p.life / p.maxLife;
        if (p.kind === "bubble") {
          water.lineStyle(1.4, 16777215, p.alpha * fade);
          water.strokeCircle(p.x, p.y, p.r);
        } else if (p.kind === "steam") {
          front.fillStyle(16765624, p.alpha * fade);
          front.fillCircle(p.x, p.y, p.r * (1 + (1 - fade) * 0.6));
        } else {
          front.fillStyle(16729927, p.alpha * fade);
          front.fillCircle(p.x, p.y, p.r);
        }
      }
      const rims = [
        { temp: 2.5, color: 16733268, alpha: 0.95, dashed: false },
        { temp: 2, color: 16749645, alpha: 0.85, dashed: true },
        { temp: 1.5, color: 16765286, alpha: 0.85, dashed: true },
        { temp: 1, color: 8317178, alpha: 0.45, dashed: true }
      ];
      for (const rim of rims) {
        const ry = this.tempToY(rim.temp);
        const flash = rim.temp === 2.5 && snap.warmingC >= 2 ? 0.55 + 0.45 * Math.sin(this.animTime * 9) : 1;
        front.lineStyle(rim.temp === 2.5 ? 2.5 : 1.5, rim.color, rim.alpha * flash);
        if (rim.dashed) {
          for (let x = L.tubX + 8; x < L.tubX + L.tubW - 8; x += 14) {
            front.beginPath();
            front.moveTo(x, ry);
            front.lineTo(Math.min(x + 8, L.tubX + L.tubW - 8), ry);
            front.strokePath();
          }
        } else {
          front.beginPath();
          front.moveTo(L.tubX + 2, ry);
          front.lineTo(L.tubX + L.tubW - 2, ry);
          front.strokePath();
        }
      }
      front.lineStyle(4, 9169407, 0.82);
      front.strokeRoundedRect(L.tubX, L.tubY, L.tubW, L.tubH, { tl: 6, tr: 6, bl: 22, br: 22 });
      front.lineStyle(5, 12121087, 0.9);
      front.beginPath();
      front.moveTo(L.tubX - 10, L.tubY);
      front.lineTo(L.tubX + L.tubW + 10, L.tubY);
      front.strokePath();
      front.fillStyle(16777215, 0.08);
      front.fillRoundedRect(L.tubX + 12, L.tubY + 12, 14, L.tubH - 36, 7);
      if (snap.isNetZero) {
        this.labelNetZero.setVisible(true);
        this.labelNetZero.setPosition(L.cx, import_phaser.default.Math.Clamp(waterY - 18, L.tubY + 24, L.tubY + L.tubH - 28));
      } else {
        this.labelNetZero.setVisible(false);
      }
    }
    drawGauges(snap) {
      const g = this.gaugeGfx;
      const L = this.layout;
      g.clear();
      const flashFast = 0.5 + 0.5 * Math.sin(this.animTime * 10);
      const flashSlow = 0.5 + 0.5 * Math.sin(this.animTime * 5);
      const netDanger = snap.netFlowGt > 12;
      const netWarn = snap.netFlowGt > 1.5 && snap.netFlowGt <= 12;
      const netLedColor = snap.isNetZero || snap.isNetNegative ? 3467422 : netDanger ? 16729927 : 16757304;
      const netLedAlpha = netDanger ? 0.35 + 0.65 * flashFast : netWarn ? 0.65 + 0.35 * flashSlow : 1;
      this.drawSingleDial(
        g,
        L.leftGaugeX,
        L.gaugeY,
        L.gaugeRadius,
        this.netNeedleAngle,
        [
          { start: -2.25, end: -1.35, color: 3467422 },
          // Net Negative / Net Zero zone
          { start: -1.35, end: -0.3, color: 16757304 },
          // Filling caution
          { start: -0.3, end: 0.75, color: 16729927 }
          // Rapid filling danger
        ],
        netLedColor,
        netLedAlpha
      );
      const warmDanger = snap.warmingC >= 1.85;
      const warmWarn = snap.warmingC >= 1.45 && snap.warmingC < 1.85;
      const warmLedColor = warmDanger ? 16726832 : warmWarn ? 16754219 : 3725813;
      const warmLedAlpha = warmDanger ? 0.3 + 0.7 * flashFast : warmWarn ? 0.55 + 0.45 * flashSlow : 1;
      this.drawSingleDial(
        g,
        L.rightGaugeX,
        L.gaugeY,
        L.gaugeRadius,
        this.warmNeedleAngle,
        [
          { start: -2.25, end: -1.05, color: 3725813 },
          // < 1.5°C safe
          { start: -1.05, end: -0.15, color: 16757304 },
          // 1.5°C - 2.0°C warn
          { start: -0.15, end: 0.75, color: 16726832 }
          // > 2.0°C danger
        ],
        warmLedColor,
        warmLedAlpha
      );
    }
    drawSingleDial(g, x, y, r, needleAngle, zones, ledColor, ledAlpha) {
      g.fillStyle(662574, 0.9);
      g.fillCircle(x, y, r);
      g.lineStyle(3, 4945817, 0.9);
      g.strokeCircle(x, y, r);
      const arcR = r * 0.78;
      for (const z of zones) {
        g.lineStyle(Math.max(4, r * 0.13), z.color, 0.82);
        g.beginPath();
        g.arc(x, y, arcR, z.start - Math.PI / 2, z.end - Math.PI / 2, false);
        g.strokePath();
      }
      g.lineStyle(1.5, 14217210, 0.55);
      for (let i = 0; i <= 8; i++) {
        const a = -2.25 + i / 8 * 3 - Math.PI / 2;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * (r * 0.62), y + Math.sin(a) * (r * 0.62));
        g.lineTo(x + Math.cos(a) * (r * 0.86), y + Math.sin(a) * (r * 0.86));
        g.strokePath();
      }
      const ledY = y - r * 0.42;
      g.fillStyle(ledColor, ledAlpha * 0.35);
      g.fillCircle(x, ledY, r * 0.22);
      g.fillStyle(ledColor, ledAlpha);
      g.fillCircle(x, ledY, r * 0.11);
      const na = needleAngle - Math.PI / 2;
      const nx = x + Math.cos(na) * (r * 0.72);
      const ny = y + Math.sin(na) * (r * 0.72);
      g.lineStyle(3, 16777215, 0.96);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.strokePath();
      g.fillStyle(14264138, 1);
      g.fillCircle(x, y, Math.max(4, r * 0.11));
    }
    updateDynamicLabels(snap) {
      this.labelFaucet.setText(`FAUCET INFLOW
+${snap.inflowGt.toFixed(1)} Gt/yr`);
      this.labelDrain.setText(`CARBON DRAIN
-${snap.outflowGt.toFixed(1)} Gt/yr`);
      this.labelOceanDrain.setText(`Oceans: ${snap.oceanDrainGt.toFixed(1)} Gt/yr`);
      const sign = snap.netFlowGt > 0 ? "+" : "";
      this.labelLeftGaugeVal.setText(`${sign}${snap.netFlowGt.toFixed(1)} Gt/yr`);
      this.labelLeftGaugeVal.setColor(
        snap.isNetZero || snap.isNetNegative ? "#34e89e" : snap.netFlowGt > 12 ? "#ff5454" : "#ffb238"
      );
      this.labelRightGaugeVal.setText(`${snap.warmingC.toFixed(2)}\xB0C`);
      this.labelRightGaugeVal.setColor(
        snap.warmingC >= 1.85 ? "#ff5454" : snap.warmingC >= 1.45 ? "#ffb238" : "#38d9f5"
      );
      if (snap.isNetZero) {
        this.labelFulcrumStatus.setText("BALANCED \u2022 NET ZERO (LEVEL HELD)");
        this.labelFulcrumStatus.setColor("#34e89e");
      } else if (snap.isNetNegative) {
        this.labelFulcrumStatus.setText(`DRAINING (${snap.netFlowGt.toFixed(1)} Gt/yr)`);
        this.labelFulcrumStatus.setColor("#66f7ff");
      } else {
        this.labelFulcrumStatus.setText(`FILLING (+${snap.netFlowGt.toFixed(1)} Gt/yr)`);
        this.labelFulcrumStatus.setColor(snap.netFlowGt > 12 ? "#ff6b6b" : "#ffbe6b");
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var TUTORIAL_STEPS = [
    {
      tag: "Tutorial 1 of 4 \u2022 The Bathtub",
      title: "Earth's Atmosphere Is Like a Bathtub",
      body: "The water level in the center tub represents total carbon trapped in our atmosphere \u2014 and global warming in \xB0C above pre-industrial times. We start in 2025 at 1.15\xB0C.",
      callout: "<strong>Your Goal:</strong> Keep the water below the <strong>1.5\xB0C</strong> (or <strong>2.0\xB0C</strong>) warning rims through the year 2100. If it overflows the <strong>2.5\xB0C</strong> rim, the climate system tips!",
      highlight: "bathtub"
    },
    {
      tag: "Tutorial 2 of 4 \u2022 The Faucet",
      title: "Annual Emissions = The Faucet",
      body: "On the top-left, Coal & Power, Steel & Cement, and Transport pour carbon (measured in gigatons of CO\u2082 per year) into the tub. Use Policy Budget credits on the bottom-left to dial these faucets down.",
      callout: "<strong>Tip:</strong> Policy Budget refills automatically every year (+12 Credits/yr). Cutting emissions early keeps the water from climbing fast!",
      highlight: "faucet"
    },
    {
      tag: "Tutorial 3 of 4 \u2022 The Drain",
      title: "Nature & Tech Sinks = The Drain",
      body: "On the bottom-right, oceans and forests naturally drain carbon out of the air. You can expand Reforestation and build Direct Air Capture (DAC) machines to widen the drain.",
      callout: "<strong>Watch Out:</strong> Natural sinks work hard, but they cannot drain everything alone \u2014 you must turn down the faucet AND widen the drain together.",
      highlight: "drain"
    },
    {
      tag: "Tutorial 4 of 4 \u2022 Net Zero",
      title: 'What "Net Zero" Really Means',
      body: "Watch the balance fulcrum underneath the tub! When Faucet Inflow equals Drain Outflow, the scale levels flat at Net Zero \u2014 and the water stops rising.",
      callout: "<strong>Key Science Insight:</strong> Reaching Net Zero does <em>not</em> empty the tub immediately \u2014 it holds the water steady! To actually lower warming, Drain must be bigger than Faucet (Net Negative).",
      highlight: "fulcrum"
    }
  ];
  var CONCEPTS = {
    carbon_budget: {
      id: "carbon_budget",
      term: "Carbon Budget",
      tag: "Climate Concept Unlocked",
      explanation: 'Think of the space between the current water level and the 1.5\xB0C rim as your remaining "Carbon Budget" \u2014 the total amount of extra CO\u2082 Earth can absorb before crossing that warming line.',
      realWorld: "Climate scientists calculate global carbon budgets to help countries plan how quickly power grids, factories, and vehicles need to switch to clean energy."
    },
    net_zero: {
      id: "net_zero",
      term: "Net Zero Balance",
      tag: "Milestone Concept Unlocked",
      explanation: 'You balanced the scale! "Net Zero" means the carbon pouring in from the faucet equals the carbon leaving through the drain. Notice how the water stops rising \u2014 it stays at its current height rather than dropping right away.',
      realWorld: "In real life, reaching global Net Zero stabilizes Earth's temperature. That is why every tenth of a degree we avoid BEFORE reaching Net Zero matters so much!"
    },
    dac_tech: {
      id: "dac_tech",
      term: "Direct Air Capture (DAC)",
      tag: "Clean Tech Concept Unlocked",
      explanation: "Direct Air Capture uses giant fans and chemical filters to pull CO\u2082 straight out of the open air and lock it safely underground in rock formations.",
      realWorld: "Real DAC facilities already operate in places like Iceland and the U.S. They are powerful helpers for hard-to-cut sectors, though cutting fossil fuels directly is still much cheaper per ton."
    },
    feedback_loop: {
      id: "feedback_loop",
      term: "Climate Feedback Loops",
      tag: "Earth Systems Concept Unlocked",
      explanation: "When the planet gets hotter, natural systems can react in ways that add even more warming \u2014 like hotter summers sparking megafires that shrink forest drains, or warm oceans absorbing less CO\u2082.",
      realWorld: 'Scientists call these "amplifying feedbacks." Keeping warming closer to 1.5\xB0C helps prevent these chain reactions from making the bathtub harder to control.'
    },
    net_negative: {
      id: "net_negative",
      term: "Net Negative (Drawdown)",
      tag: "Advanced Concept Unlocked",
      explanation: "Your drain is now pulling out MORE carbon each year than the faucet is pouring in! The balance beam tilts right and the bathtub water slowly begins to drop.",
      realWorld: "Combining near-zero fossil emissions with healthy forests and carbon removal is the only way humanity can gradually cool the planet back down after warming peaks."
    }
  };
  var INITIAL_GRANTS = [
    {
      id: "smart_grid",
      title: "Smart Grid & Battery Storage",
      summary: "Permanently cuts Coal & Power emissions by 25% and reduces future Coal cut cost.",
      realWorldNote: "Utility-scale batteries store daytime solar and wind power for nighttime use, retiring coal peaker plants.",
      unlocked: false
    },
    {
      id: "green_steel",
      title: "Green Hydrogen Steel & Low-Carbon Cement",
      summary: "Permanently cuts Steel & Cement emissions by 30%.",
      realWorldNote: "Replacing coal blast furnaces with clean hydrogen and electric arc furnaces decarbonizes heavy construction.",
      unlocked: false
    },
    {
      id: "ev_rail",
      title: "Electric Vehicles & High-Speed Rail",
      summary: "Permanently cuts Transport emissions by 30%.",
      realWorldNote: "Electrifying cars, buses, freight trucks, and trains turns oil exhaust into clean grid-powered travel.",
      unlocked: false
    },
    {
      id: "super_forest",
      title: "Biochar & Resilient Reforestation",
      summary: "Permanently boosts Reforestation drain capacity by +50%.",
      realWorldNote: "Mixing native tree planting with soil biochar locks carbon in the ground for centuries and boosts drought resistance.",
      unlocked: false
    },
    {
      id: "modular_dac",
      title: "Modular Direct Air Capture Fans",
      summary: "Permanently boosts Direct Air Capture drain by +50% and lowers expansion cost.",
      realWorldNote: "Mass-produced modular capture units powered by geothermal or solar energy drive down the cost of removing CO\u2082.",
      unlocked: false
    }
  ];
  var CRISIS_EVENTS = [
    {
      id: "wildfire_spike",
      title: "Megafire Season!",
      badge: "Climate Event Mini-Crisis",
      description: "Extreme dry heat has sparked massive forest fires across northern timberlands, releasing stored carbon and temporarily weakening your forest drain.",
      educationalNote: "Wildfires create a double hit: burning trees add smoke CO\u2082 to the faucet while leaving fewer trees to act as a drain.",
      options: [
        {
          label: "Emergency Firebreaks & Rapid Replanting",
          description: "Spend Policy Budget now to contain fires quickly and protect forest sinks (only 1 year minor impact).",
          budgetCost: 16,
          inflowDelta: 1.5,
          drainDelta: -1,
          durationYears: 1
        },
        {
          label: "Let Fires Burn Out Naturally",
          description: "Save your budget, but suffer +4 Gt/yr smoke emissions and -3 Gt/yr forest drain for 4 years.",
          budgetCost: 0,
          inflowDelta: 4,
          drainDelta: -3,
          durationYears: 4
        }
      ]
    },
    {
      id: "heatwave_surge",
      title: "Continental Heatwave Surge!",
      badge: "Climate Event Mini-Crisis",
      description: "Record-breaking summer temperatures have spiked air-conditioning demand across major cities, straining the electric grid.",
      educationalNote: "Without clean backup storage, sudden heatwaves force power grids to fire up backup fossil generators.",
      options: [
        {
          label: "Deploy Emergency Battery Peakers",
          description: "Invest Policy Budget in rapid mobile battery storage to block the emissions spike completely.",
          budgetCost: 14,
          inflowDelta: 0,
          drainDelta: 0,
          durationYears: 1
        },
        {
          label: "Run Backup Fossil Generators",
          description: "No budget cost, but backup plants add +5.5 Gt/yr to the faucet for 3 years.",
          budgetCost: 0,
          inflowDelta: 5.5,
          drainDelta: 0,
          durationYears: 3
        }
      ]
    },
    {
      id: "ocean_stress",
      title: "Warming Ocean Sink Slowdown!",
      badge: "Climate Event Mini-Crisis",
      description: "Warmer ocean surface water holds less dissolved CO\u2082, slowing down Earth's largest natural carbon drain.",
      educationalNote: "Just like warm soda loses its fizz faster than cold soda, warmer seawater absorbs less carbon dioxide from the air.",
      options: [
        {
          label: "Fund Coastal Kelp & Blue Carbon",
          description: "Spend Policy Budget to restore coastal mangroves and kelp forests (+1.5 Gt/yr permanent ocean drain!).",
          budgetCost: 18,
          inflowDelta: 0,
          drainDelta: 0,
          durationYears: 1,
          permanentOceanBonus: 1.5
        },
        {
          label: "Accept Reduced Ocean Drain",
          description: "Save budget, but natural ocean drain drops by -3 Gt/yr for 5 years.",
          budgetCost: 0,
          inflowDelta: 0,
          drainDelta: -3,
          durationYears: 5
        }
      ]
    },
    {
      id: "permafrost_thaw",
      title: "Arctic Permafrost Thaw Pulse!",
      badge: "High-Warming Tipping Warning",
      description: "Warming above 1.75\xB0C is thawing frozen Arctic soil, releasing ancient trapped carbon and methane into the sky.",
      educationalNote: "Permafrost stores twice as much carbon as is currently in the atmosphere. Avoiding high warming prevents this extra faucet from turning on!",
      options: [
        {
          label: "Rapid Methane Leak Capture",
          description: "Spend Policy Budget to seal industrial methane leaks and offset most of the thaw pulse.",
          budgetCost: 20,
          inflowDelta: 1.5,
          drainDelta: 0,
          durationYears: 2
        },
        {
          label: "Absorb the Permafrost Feedback",
          description: "Save budget, but thawing ground adds +5 Gt/yr to the faucet for 4 years.",
          budgetCost: 0,
          inflowDelta: 5,
          drainDelta: 0,
          durationYears: 4
        }
      ]
    }
  ];

  // src/simulation.ts
  var SECONDS_PER_YEAR_1X = 1.65;
  var WARMING_PER_GT = 95e-5;
  var START_YEAR = 2025;
  var END_YEAR = 2100;
  var START_WARMING_C = 1.15;
  var OVERFLOW_WARMING_C = 2.5;
  var MIN_WARMING_C = 0.85;
  var Simulation = class extends eventemitter3_default {
    screen = "title";
    year = START_YEAR;
    yearFraction = 0;
    warmingC = START_WARMING_C;
    peakWarmingC = START_WARMING_C;
    baseOceanDrain = 14;
    permanentOceanBonus = 0;
    budget = 30;
    maxBudget = 100;
    budgetPerYear = 12;
    speed = 1;
    modalPaused = false;
    grantTokens = 0;
    grants = [];
    earnedMilestones = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    triggeredCrises = /* @__PURE__ */ new Set();
    activeEffects = [];
    firstNetZeroYear = null;
    wasNetZero = false;
    warningCooldown = 0;
    outcome = null;
    sectors;
    sinks;
    constructor() {
      super();
      this.reset("title");
    }
    reset(targetScreen = "title") {
      this.screen = targetScreen;
      this.year = START_YEAR;
      this.yearFraction = 0;
      this.warmingC = START_WARMING_C;
      this.peakWarmingC = START_WARMING_C;
      this.baseOceanDrain = 14;
      this.permanentOceanBonus = 0;
      this.budget = 30;
      this.speed = 1;
      this.modalPaused = false;
      this.grantTokens = 0;
      this.grants = INITIAL_GRANTS.map((g) => ({ ...g, unlocked: false }));
      this.earnedMilestones.clear();
      this.seenConcepts.clear();
      this.triggeredCrises.clear();
      this.activeEffects = [];
      this.firstNetZeroYear = null;
      this.wasNetZero = false;
      this.warningCooldown = 0;
      this.outcome = null;
      this.sectors = {
        coal: {
          id: "coal",
          name: "Coal & Power",
          shortName: "Coal",
          iconKey: "coal_icon",
          iconPath: "assets/sprites/coal_icon.png",
          flow: 16,
          minFlow: 0,
          maxFlow: 18,
          stepSize: 2,
          cutCost: 10,
          efficiencyMult: 1
        },
        industry: {
          id: "industry",
          name: "Steel & Cement",
          shortName: "Industry",
          iconKey: "industry_icon",
          iconPath: "assets/sprites/industry_icon.png",
          flow: 12,
          minFlow: 0,
          maxFlow: 14,
          stepSize: 2,
          cutCost: 12,
          efficiencyMult: 1
        },
        transport: {
          id: "transport",
          name: "Transport",
          shortName: "Transport",
          iconKey: "transport_icon",
          iconPath: "assets/sprites/transport_icon.png",
          flow: 10,
          minFlow: 0,
          maxFlow: 12,
          stepSize: 2,
          cutCost: 11,
          efficiencyMult: 1
        }
      };
      this.sinks = {
        forest: {
          id: "forest",
          name: "Reforestation",
          shortName: "Forests",
          iconKey: "forest_icon",
          iconPath: "assets/sprites/forest_icon.png",
          capacity: 4,
          minCapacity: 2,
          maxCapacity: 14,
          stepSize: 2,
          expandCost: 12,
          boostMult: 1
        },
        dac: {
          id: "dac",
          name: "Direct Air Capture",
          shortName: "DAC Tech",
          iconKey: "dac_icon",
          iconPath: "assets/sprites/dac_icon.png",
          capacity: 0,
          minCapacity: 0,
          maxCapacity: 12,
          stepSize: 2,
          expandCost: 15,
          boostMult: 1
        }
      };
      this.emit("update", this.getSnapshot());
    }
    startPlaying() {
      this.reset("playing");
    }
    setSpeed(speed) {
      this.speed = speed;
      this.emit("update", this.getSnapshot());
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
      this.emit("update", this.getSnapshot());
    }
    getSectorEffectiveFlow(id) {
      const s = this.sectors[id];
      return Number((s.flow * s.efficiencyMult).toFixed(1));
    }
    getSinkEffectiveCapacity(id) {
      const s = this.sinks[id];
      return Number((s.capacity * s.boostMult).toFixed(1));
    }
    getOceanDrain() {
      const heatPenalty = this.warmingC > 1.8 ? Math.min(2.5, (this.warmingC - 1.8) * 3.5) : 0;
      return Math.max(8, Number((this.baseOceanDrain + this.permanentOceanBonus - heatPenalty).toFixed(1)));
    }
    getFlows() {
      let inflow = this.getSectorEffectiveFlow("coal") + this.getSectorEffectiveFlow("industry") + this.getSectorEffectiveFlow("transport");
      const oceanDrainGt = this.getOceanDrain();
      let outflow = oceanDrainGt + this.getSinkEffectiveCapacity("forest") + this.getSinkEffectiveCapacity("dac");
      for (const fx of this.activeEffects) {
        inflow += fx.inflowDelta;
        outflow += fx.drainDelta;
      }
      inflow = Math.max(0, Number(inflow.toFixed(1)));
      outflow = Math.max(4, Number(outflow.toFixed(1)));
      const netFlowGt = Number((inflow - outflow).toFixed(1));
      return { inflowGt: inflow, outflowGt: outflow, netFlowGt, oceanDrainGt };
    }
    cutSector(id) {
      if (this.screen !== "playing") return false;
      const s = this.sectors[id];
      if (s.flow <= s.minFlow) return false;
      if (this.budget < s.cutCost) return false;
      this.budget -= s.cutCost;
      s.flow = Math.max(s.minFlow, s.flow - s.stepSize);
      this.checkPostActionState(`Cut ${s.shortName} emissions`);
      return true;
    }
    raiseSector(id) {
      if (this.screen !== "playing") return false;
      const s = this.sectors[id];
      if (s.flow >= s.maxFlow) return false;
      s.flow = Math.min(s.maxFlow, s.flow + s.stepSize);
      this.budget = Math.min(this.maxBudget, this.budget + 4);
      this.checkPostActionState(`Raised ${s.shortName} output`);
      return true;
    }
    expandSink(id) {
      if (this.screen !== "playing") return false;
      const s = this.sinks[id];
      if (s.capacity >= s.maxCapacity) return false;
      if (this.budget < s.expandCost) return false;
      this.budget -= s.expandCost;
      s.capacity = Math.min(s.maxCapacity, s.capacity + s.stepSize);
      if (id === "dac") {
        this.triggerConceptOnce("dac_tech");
      }
      this.checkPostActionState(`Expanded ${s.shortName} drain`);
      return true;
    }
    unlockGrant(id) {
      if (this.grantTokens <= 0) return false;
      const grant = this.grants.find((g) => g.id === id);
      if (!grant || grant.unlocked) return false;
      grant.unlocked = true;
      this.grantTokens -= 1;
      switch (id) {
        case "smart_grid":
          this.sectors.coal.efficiencyMult = 0.75;
          this.sectors.coal.cutCost = Math.max(6, this.sectors.coal.cutCost - 3);
          break;
        case "green_steel":
          this.sectors.industry.efficiencyMult = 0.7;
          break;
        case "ev_rail":
          this.sectors.transport.efficiencyMult = 0.7;
          break;
        case "super_forest":
          this.sinks.forest.boostMult = 1.5;
          break;
        case "modular_dac":
          this.sinks.dac.boostMult = 1.5;
          this.sinks.dac.expandCost = Math.max(9, this.sinks.dac.expandCost - 4);
          this.triggerConceptOnce("dac_tech");
          break;
      }
      this.emit("toast", `Grant Unlocked: ${grant.title}!`);
      this.checkPostActionState(`Unlocked ${grant.title}`);
      return true;
    }
    resolveCrisisOption(crisis, optionIndex) {
      const opt = crisis.options[optionIndex];
      if (this.budget < opt.budgetCost) return false;
      this.budget -= opt.budgetCost;
      if (opt.permanentOceanBonus) {
        this.permanentOceanBonus += opt.permanentOceanBonus;
      }
      if (opt.inflowDelta !== 0 || opt.drainDelta !== 0) {
        this.activeEffects.push({
          id: crisis.id,
          title: crisis.title,
          inflowDelta: opt.inflowDelta,
          drainDelta: opt.drainDelta,
          yearsRemaining: opt.durationYears
        });
      }
      this.emit("toast", `Policy applied: ${opt.label}`);
      this.emit("update", this.getSnapshot());
      return true;
    }
    getUnlockedConcepts() {
      return Array.from(this.seenConcepts);
    }
    getAllConcepts() {
      return Object.values(CONCEPTS);
    }
    triggerConceptOnce(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.emit("concept", id);
    }
    awardGrantMilestone(key, reason) {
      if (this.earnedMilestones.has(key)) return;
      const anyLocked = this.grants.some((g) => !g.unlocked);
      if (!anyLocked) return;
      this.earnedMilestones.add(key);
      this.grantTokens += 1;
      this.emit("grantEarned", reason);
    }
    checkPostActionState(reason) {
      const { inflowGt, netFlowGt } = this.getFlows();
      const isNetZero = Math.abs(netFlowGt) <= 1.5;
      const isNetNegative = netFlowGt < -1.5;
      if (inflowGt <= 26) {
        this.awardGrantMilestone("cut_12gt", "Emissions Reduced Below 26 Gt/yr!");
      }
      if (isNetZero || isNetNegative) {
        if (this.firstNetZeroYear === null) {
          this.firstNetZeroYear = this.year;
          this.emit("netZeroReached", this.year);
          this.awardGrantMilestone("reached_net_zero", "First Net Zero Balance Reached!");
        }
        if (!this.wasNetZero) {
          this.triggerConceptOnce("net_zero");
        }
        this.wasNetZero = true;
      } else {
        this.wasNetZero = false;
      }
      if (isNetNegative) {
        this.triggerConceptOnce("net_negative");
      }
      this.emit("flowChanged", reason);
      this.emit("update", this.getSnapshot());
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.modalPaused || this.speed === 0) return;
      const effectiveDt = Math.min(dtSeconds, 0.25) * this.speed;
      const yearsDelta = effectiveDt / SECONDS_PER_YEAR_1X;
      this.yearFraction += yearsDelta;
      const { netFlowGt } = this.getFlows();
      this.warmingC = Math.max(
        MIN_WARMING_C,
        this.warmingC + netFlowGt * WARMING_PER_GT * yearsDelta
      );
      if (this.warmingC > this.peakWarmingC) {
        this.peakWarmingC = this.warmingC;
      }
      this.warningCooldown -= dtSeconds;
      if (this.warmingC >= 1.55 && netFlowGt > 2 && this.warningCooldown <= 0) {
        this.warningCooldown = this.warmingC >= 2 ? 3.2 : 5.5;
        this.emit("warningPulse", this.warmingC);
      }
      if (this.warmingC >= 1.35) {
        this.triggerConceptOnce("carbon_budget");
      }
      if (this.warmingC >= OVERFLOW_WARMING_C) {
        this.warmingC = OVERFLOW_WARMING_C;
        this.finishGame("overflow");
        return;
      }
      while (this.yearFraction >= 1 && this.screen === "playing") {
        this.yearFraction -= 1;
        this.advanceOneYear();
      }
      this.emit("update", this.getSnapshot());
    }
    advanceOneYear() {
      this.year += 1;
      this.budget = Math.min(this.maxBudget, this.budget + this.budgetPerYear);
      for (const fx of this.activeEffects) {
        fx.yearsRemaining -= 1;
      }
      this.activeEffects = this.activeEffects.filter((fx) => fx.yearsRemaining > 0);
      if (this.year === 2033) {
        this.awardGrantMilestone("year_2033", "2033 Clean Tech Innovation Grant!");
      } else if (this.year === 2052) {
        this.awardGrantMilestone("year_2052", "Mid-Century Climate Accelerator Grant!");
      } else if (this.year === 2075) {
        this.awardGrantMilestone("year_2075", "2075 Global Resilience Grant!");
      }
      if (this.year === 2037 && !this.triggeredCrises.has("heatwave_surge")) {
        this.fireCrisis("heatwave_surge");
      } else if ((this.year === 2050 || this.warmingC >= 1.48) && this.year >= 2031 && !this.triggeredCrises.has("wildfire_spike")) {
        this.fireCrisis("wildfire_spike");
      } else if ((this.year === 2066 || this.warmingC >= 1.68) && this.year >= 2042 && !this.triggeredCrises.has("ocean_stress")) {
        this.fireCrisis("ocean_stress");
      } else if (this.warmingC >= 1.82 && !this.triggeredCrises.has("permafrost_thaw")) {
        this.fireCrisis("permafrost_thaw");
      }
      if (this.year >= END_YEAR) {
        this.year = END_YEAR;
        if (this.warmingC <= 1.5) {
          this.finishGame("paris_champion");
        } else if (this.warmingC <= 2) {
          this.finishGame("stabilized");
        } else {
          this.finishGame("narrow_recovery");
        }
      }
    }
    fireCrisis(id) {
      const ev = CRISIS_EVENTS.find((c) => c.id === id);
      if (!ev) return;
      this.triggeredCrises.add(id);
      this.seenConcepts.add("feedback_loop");
      this.emit("crisis", ev);
    }
    finishGame(outcome) {
      this.outcome = outcome;
      this.screen = "gameover";
      this.speed = 0;
      const snap = this.getSnapshot();
      this.emit("update", snap);
      this.emit("gameover", snap);
    }
    computeScore() {
      const progress = (this.year - START_YEAR) / (END_YEAR - START_YEAR);
      const tempBonus = Math.max(0, Math.round((OVERFLOW_WARMING_C - this.warmingC) * 1e3));
      const netZeroBonus = this.firstNetZeroYear ? Math.max(0, (END_YEAR - this.firstNetZeroYear) * 15) : 0;
      const grantBonus = this.grants.filter((g) => g.unlocked).length * 120;
      return Math.round(progress * 500 + tempBonus + netZeroBonus + grantBonus);
    }
    getSnapshot() {
      const { inflowGt, outflowGt, netFlowGt, oceanDrainGt } = this.getFlows();
      const isNetZero = Math.abs(netFlowGt) <= 1.5;
      const isNetNegative = netFlowGt < -1.5;
      return {
        screen: this.screen,
        year: this.year,
        startYear: START_YEAR,
        endYear: END_YEAR,
        warmingC: Number(this.warmingC.toFixed(2)),
        peakWarmingC: Number(this.peakWarmingC.toFixed(2)),
        inflowGt,
        outflowGt,
        oceanDrainGt,
        netFlowGt,
        isNetZero,
        isNetNegative,
        firstNetZeroYear: this.firstNetZeroYear,
        budget: Math.floor(this.budget),
        maxBudget: this.maxBudget,
        budgetPerYear: this.budgetPerYear,
        speed: this.speed,
        modalPaused: this.modalPaused,
        grantTokens: this.grantTokens,
        grantsUnlockedCount: this.grants.filter((g) => g.unlocked).length,
        sectors: {
          coal: { ...this.sectors.coal },
          industry: { ...this.sectors.industry },
          transport: { ...this.sectors.transport }
        },
        sinks: {
          forest: { ...this.sinks.forest },
          dac: { ...this.sinks.dac }
        },
        activeEffects: this.activeEffects.map((e) => ({ ...e })),
        outcome: this.outcome,
        score: this.computeScore()
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    audio;
    titleOverlay;
    hudTop;
    hudBottom;
    modalLayer;
    modalCard;
    toastBanner;
    statYear;
    statWarming;
    statNetFlow;
    netZeroChip;
    statBudget;
    btnGrants;
    grantCountBadge;
    btnPause;
    btnSpeed1x;
    btnSpeed2x;
    btnGlossary;
    btnMute;
    totalInflowLabel;
    totalOutflowLabel;
    faucetCardsEl;
    drainCardsEl;
    activeModal = "none";
    tutorialIndex = 0;
    pendingConcepts = [];
    activeCrisis = null;
    toastTimer = null;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.modalLayer = document.getElementById("modal-layer");
      this.modalCard = document.getElementById("modal-card");
      this.toastBanner = document.getElementById("toast-banner");
      this.statYear = document.getElementById("stat-year");
      this.statWarming = document.getElementById("stat-warming");
      this.statNetFlow = document.getElementById("stat-netflow");
      this.netZeroChip = document.getElementById("netzero-chip");
      this.statBudget = document.getElementById("stat-budget");
      this.btnGrants = document.getElementById("btn-grants");
      this.grantCountBadge = document.getElementById("grant-count-badge");
      this.btnPause = document.getElementById("btn-pause");
      this.btnSpeed1x = document.getElementById("btn-speed-1x");
      this.btnSpeed2x = document.getElementById("btn-speed-2x");
      this.btnGlossary = document.getElementById("btn-glossary");
      this.btnMute = document.getElementById("btn-mute");
      this.totalInflowLabel = document.getElementById("total-inflow-label");
      this.totalOutflowLabel = document.getElementById("total-outflow-label");
      this.faucetCardsEl = document.getElementById("faucet-cards");
      this.drainCardsEl = document.getElementById("drain-cards");
      this.bindStaticButtons();
      this.bindSimEvents();
      this.buildControlCards();
      this.renderSnapshot(this.sim.getSnapshot());
      this.updateMuteLabel();
    }
    bindStaticButtons() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.startFromTitle(true);
      });
      document.getElementById("btn-start-skip-tut")?.addEventListener("click", () => {
        this.startFromTitle(false);
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.setSpeed(0);
      });
      this.btnSpeed1x.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.setSpeed(1);
      });
      this.btnSpeed2x.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.setSpeed(2);
      });
      this.btnGrants.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openGrantsModal();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
    }
    bindSimEvents() {
      this.sim.on("update", (snap) => this.renderSnapshot(snap));
      this.sim.on("toast", (msg) => this.showToast(msg));
      this.sim.on("flowChanged", () => this.audio.playSfx("water", { volume: 0.55 }));
      this.sim.on("netZeroReached", () => {
        this.audio.playSfx("net_zero", { volume: 0.8 });
        this.showToast("NET ZERO REACHED! Water level is now held steady.");
      });
      this.sim.on("grantEarned", (reason) => {
        this.audio.playSfx("grant", { volume: 0.8 });
        this.showToast(`Tech Grant Ready: ${reason}`);
      });
      this.sim.on("warningPulse", () => {
        this.audio.playSfx("warning", { volume: 0.45 });
      });
      this.sim.on("concept", (id) => {
        if (this.activeModal === "none") {
          this.openConceptModal(id);
        } else if (!this.pendingConcepts.includes(id)) {
          this.pendingConcepts.push(id);
        }
      });
      this.sim.on("crisis", (ev) => {
        this.audio.playSfx("crisis", { volume: 0.72 });
        this.openCrisisModal(ev);
      });
      this.sim.on("gameover", (snap) => {
        if (snap.outcome === "overflow") {
          this.audio.playSfx("lose", { volume: 0.8 });
        } else {
          this.audio.playSfx("win", { volume: 0.8 });
        }
        this.openDebriefModal(snap);
      });
    }
    startFromTitle(withTutorial) {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.pendingConcepts = [];
      this.activeCrisis = null;
      this.closeModal();
      this.sim.startPlaying();
      if (withTutorial) {
        this.tutorialIndex = 0;
        this.openTutorialStep();
      }
    }
    showTitle() {
      this.closeModal();
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.titleOverlay.classList.remove("hidden");
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound";
    }
    buildControlCards() {
      const snap = this.sim.getSnapshot();
      this.faucetCardsEl.innerHTML = "";
      ["coal", "industry", "transport"].forEach((id) => {
        const s = snap.sectors[id];
        const card = document.createElement("div");
        card.className = "sector-card";
        card.id = `card-sector-${id}`;
        card.innerHTML = `
        <div class="sector-top">
          <img class="sector-icon" src="${s.iconPath}" alt="${s.name}" />
          <div class="sector-meta">
            <div class="sector-name">${s.name}</div>
            <div class="sector-val" id="val-sector-${id}">${s.flow.toFixed(1)} Gt/yr</div>
          </div>
        </div>
        <div class="sector-actions">
          <button type="button" class="btn-step cut" id="btn-cut-${id}">Cut (-${s.cutCost}Cr)</button>
          <button type="button" class="btn-step raise" id="btn-raise-${id}" title="Increase output (+4Cr)">+</button>
        </div>
      `;
        this.faucetCardsEl.appendChild(card);
        document.getElementById(`btn-cut-${id}`)?.addEventListener("click", () => {
          if (this.sim.cutSector(id)) {
            this.audio.playSfx("click");
          }
        });
        document.getElementById(`btn-raise-${id}`)?.addEventListener("click", () => {
          if (this.sim.raiseSector(id)) {
            this.audio.playSfx("click");
          }
        });
      });
      this.drainCardsEl.innerHTML = "";
      ["forest", "dac"].forEach((id) => {
        const s = snap.sinks[id];
        const card = document.createElement("div");
        card.className = "sector-card";
        card.id = `card-sink-${id}`;
        card.innerHTML = `
        <div class="sector-top">
          <img class="sector-icon" src="${s.iconPath}" alt="${s.name}" />
          <div class="sector-meta">
            <div class="sector-name">${s.name}</div>
            <div class="sector-val" id="val-sink-${id}">${s.capacity.toFixed(1)} Gt/yr</div>
          </div>
        </div>
        <div class="sector-actions">
          <button type="button" class="btn-step boost" id="btn-expand-${id}">Expand (-${s.expandCost}Cr)</button>
        </div>
      `;
        this.drainCardsEl.appendChild(card);
        document.getElementById(`btn-expand-${id}`)?.addEventListener("click", () => {
          if (this.sim.expandSink(id)) {
            this.audio.playSfx("click");
          }
        });
      });
    }
    renderSnapshot(snap) {
      this.statYear.textContent = `${snap.year} / ${snap.endYear}`;
      this.statWarming.textContent = `${snap.warmingC.toFixed(2)}\xB0C`;
      this.statWarming.className = "stat-val " + (snap.warmingC >= 1.85 ? "danger" : snap.warmingC >= 1.45 ? "warn" : "safe");
      const sign = snap.netFlowGt > 0 ? "+" : "";
      this.statNetFlow.textContent = `${sign}${snap.netFlowGt.toFixed(1)} Gt/yr`;
      this.statNetFlow.className = "stat-val " + (snap.isNetZero || snap.isNetNegative ? "netzero" : snap.netFlowGt > 12 ? "danger" : "warn");
      this.netZeroChip.classList.toggle("hidden", !snap.isNetZero);
      this.statBudget.textContent = `${snap.budget} Cr`;
      this.grantCountBadge.textContent = `(${snap.grantTokens})`;
      this.btnGrants.classList.toggle("grant-ready", snap.grantTokens > 0);
      this.btnPause.classList.toggle("active", snap.speed === 0);
      this.btnSpeed1x.classList.toggle("active", snap.speed === 1);
      this.btnSpeed2x.classList.toggle("active", snap.speed === 2);
      this.totalInflowLabel.textContent = `+${snap.inflowGt.toFixed(1)} Gt/yr`;
      this.totalOutflowLabel.textContent = `-${snap.outflowGt.toFixed(1)} Gt/yr`;
      ["coal", "industry", "transport"].forEach((id) => {
        const s = snap.sectors[id];
        const eff = (s.flow * s.efficiencyMult).toFixed(1);
        const valEl = document.getElementById(`val-sector-${id}`);
        if (valEl) valEl.textContent = `${eff} Gt/yr`;
        const cutBtn = document.getElementById(`btn-cut-${id}`);
        if (cutBtn) {
          cutBtn.textContent = s.flow <= s.minFlow ? "Zero!" : `Cut (-${s.cutCost}Cr)`;
          cutBtn.disabled = s.flow <= s.minFlow || snap.budget < s.cutCost || snap.screen !== "playing";
        }
        const raiseBtn = document.getElementById(`btn-raise-${id}`);
        if (raiseBtn) {
          raiseBtn.disabled = s.flow >= s.maxFlow || snap.screen !== "playing";
        }
      });
      ["forest", "dac"].forEach((id) => {
        const s = snap.sinks[id];
        const eff = (s.capacity * s.boostMult).toFixed(1);
        const valEl = document.getElementById(`val-sink-${id}`);
        if (valEl) valEl.textContent = `${eff} Gt/yr`;
        const expBtn = document.getElementById(`btn-expand-${id}`);
        if (expBtn) {
          expBtn.textContent = s.capacity >= s.maxCapacity ? "Maxed" : `Expand (-${s.expandCost}Cr)`;
          expBtn.disabled = s.capacity >= s.maxCapacity || snap.budget < s.expandCost || snap.screen !== "playing";
        }
      });
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3400);
    }
    openModalShell(kind, extraClass = "") {
      this.activeModal = kind;
      this.sim.setModalPaused(true);
      this.modalLayer.className = "modal-layer" + (kind === "tutorial" ? " tutorial-mode" : "");
      this.modalCard.className = "modal-card" + (extraClass ? ` ${extraClass}` : "");
    }
    closeModal() {
      this.activeModal = "none";
      this.modalLayer.classList.add("hidden");
      this.clearHighlights();
      this.sim.setModalPaused(false);
      if (this.pendingConcepts.length > 0 && this.sim.screen === "playing") {
        const next = this.pendingConcepts.shift();
        this.openConceptModal(next);
      }
    }
    clearHighlights() {
      document.querySelectorAll(".sector-card.highlight").forEach((el) => el.classList.remove("highlight"));
    }
    openTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      this.openModalShell("tutorial");
      this.clearHighlights();
      if (step.highlight === "faucet") {
        document.querySelectorAll("#faucet-cards .sector-card").forEach((el) => el.classList.add("highlight"));
      } else if (step.highlight === "drain") {
        document.querySelectorAll("#drain-cards .sector-card").forEach((el) => el.classList.add("highlight"));
      }
      const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;
      this.modalCard.innerHTML = `
      <div class="modal-tag">${step.tag}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">${step.callout}</div>
      <div class="modal-actions">
        <button id="tut-skip" class="btn-secondary" type="button">Skip</button>
        ${this.tutorialIndex > 0 ? '<button id="tut-back" class="btn-secondary" type="button">Back</button>' : ""}
        <button id="tut-next" class="btn-primary" type="button">${isLast ? "Start Managing!" : "Next"}</button>
      </div>
    `;
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      document.getElementById("tut-back")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.tutorialIndex = Math.max(0, this.tutorialIndex - 1);
        this.openTutorialStep();
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        if (isLast) {
          this.closeModal();
        } else {
          this.tutorialIndex += 1;
          this.openTutorialStep();
        }
      });
    }
    openConceptModal(id) {
      const c = CONCEPTS[id];
      if (!c) return;
      this.openModalShell("concept");
      this.modalCard.innerHTML = `
      <div class="modal-tag">${c.tag}</div>
      <h2 class="modal-title">${c.term}</h2>
      <p class="modal-body">${c.explanation}</p>
      <div class="modal-callout"><strong>Real-World Connection:</strong> ${c.realWorld}</div>
      <div class="modal-actions">
        <button id="concept-ok" class="btn-primary" type="button">Got It!</button>
      </div>
    `;
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
    }
    openGrantsModal() {
      const snap = this.sim.getSnapshot();
      this.openModalShell("grants", "grant-card");
      const rows = this.sim.grants.map((g) => {
        const canUnlock = !g.unlocked && snap.grantTokens > 0;
        const badge = g.unlocked ? "UNLOCKED" : canUnlock ? "UNLOCK (1)" : "LOCKED";
        return `
          <button type="button" class="choice-btn ${g.unlocked ? "unlocked" : ""}" data-grant-id="${g.id}" ${canUnlock ? "" : "disabled"}>
            <div>
              <div class="choice-title">${g.title}</div>
              <div class="choice-desc">${g.summary}</div>
            </div>
            <span class="choice-badge">${badge}</span>
          </button>
        `;
      }).join("");
      this.modalCard.innerHTML = `
      <div class="modal-tag">Tech Unlock Grants \u2022 Available Tokens: ${snap.grantTokens}</div>
      <h2 class="modal-title">Climate Innovation Grants</h2>
      <p class="modal-body">Earn permanent efficiency and drain upgrades as you hit decade milestones or reach Net Zero!</p>
      <div class="choice-list">${rows}</div>
      <div class="modal-actions">
        <button id="grants-close" class="btn-secondary" type="button">Close</button>
      </div>
    `;
      this.modalCard.querySelectorAll("[data-grant-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const gid = btn.dataset.grantId;
          if (this.sim.unlockGrant(gid)) {
            this.audio.playSfx("grant", { volume: 0.85 });
            this.closeModal();
          }
        });
      });
      document.getElementById("grants-close")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
    }
    openCrisisModal(ev) {
      this.activeCrisis = ev;
      const snap = this.sim.getSnapshot();
      this.openModalShell("crisis", "crisis-card");
      const optHtml = ev.options.map((opt, idx) => {
        const affordable = snap.budget >= opt.budgetCost;
        const costText = opt.budgetCost > 0 ? `-${opt.budgetCost} Cr` : "Free (0 Cr)";
        return `
          <button type="button" class="choice-btn" data-crisis-opt="${idx}" ${affordable ? "" : "disabled"}>
            <div>
              <div class="choice-title">${opt.label}</div>
              <div class="choice-desc">${opt.description}</div>
            </div>
            <span class="choice-badge">${costText}</span>
          </button>
        `;
      }).join("");
      this.modalCard.innerHTML = `
      <div class="modal-tag">${ev.badge}</div>
      <h2 class="modal-title">${ev.title}</h2>
      <p class="modal-body">${ev.description}</p>
      <div class="modal-callout"><strong>Science Note:</strong> ${ev.educationalNote}</div>
      <div class="choice-list">${optHtml}</div>
    `;
      this.modalCard.querySelectorAll("[data-crisis-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.crisisOpt);
          if (this.activeCrisis && this.sim.resolveCrisisOption(this.activeCrisis, idx)) {
            this.audio.playSfx("click");
            this.activeCrisis = null;
            this.closeModal();
          }
        });
      });
    }
    openGlossaryModal() {
      this.openModalShell("glossary");
      const items = this.sim.getAllConcepts().map(
        (c) => `
        <div class="glossary-item">
          <div class="glossary-term">${c.term}</div>
          <div class="glossary-def">${c.explanation}</div>
        </div>
      `
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-tag">K-12 Climate Systems Reference</div>
      <h2 class="modal-title">Climate Bathtub Glossary</h2>
      <div>${items}</div>
      <div class="modal-actions" style="margin-top: 14px;">
        <button id="glossary-close" class="btn-primary" type="button">Back to Sim</button>
      </div>
    `;
      document.getElementById("glossary-close")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
    }
    openDebriefModal(snap) {
      const isLoss = snap.outcome === "overflow";
      this.openModalShell("debrief", isLoss ? "crisis-card" : "grant-card");
      let heading = "Climate Stabilized!";
      let summary = "You managed Earth's carbon bathtub through 2100 without overflowing the critical warming rim.";
      if (snap.outcome === "paris_champion") {
        heading = "Paris Rim Champion (\u2264 1.5\xB0C)!";
        summary = "Outstanding modeling! You turned down fossil faucets early and expanded carbon drains to hold global warming below the 1.5\xB0C Paris threshold through 2100.";
      } else if (snap.outcome === "stabilized") {
        heading = "Warming Stabilized (< 2.0\xB0C)!";
        summary = "Great job! You balanced the bathtub below the 2.0\xB0C danger rim. Cutting fossil emissions even earlier next time can help stay under 1.5\xB0C!";
      } else if (snap.outcome === "narrow_recovery") {
        heading = "Narrow Recovery (< 2.5\xB0C)";
        summary = "You avoided a full 2.5\xB0C overflow, though warming ran high. Try cutting Coal & Industry earlier and unlocking Tech Grants sooner!";
      } else {
        heading = "Bathtub Overflowed (2.5\xB0C)!";
        summary = "Cumulative emissions filled the atmospheric bathtub past the 2.5\xB0C tipping rim. Remember: even slowing the faucet still adds water until Inflow equals Outflow (Net Zero)!";
      }
      this.modalCard.innerHTML = `
      <div class="modal-tag">${isLoss ? "Simulation Ended \u2022 Overflow" : "Year 2100 Reached \u2022 Debrief"}</div>
      <h2 class="modal-title">${heading}</h2>
      <p class="modal-body">${summary}</p>
      <div class="debrief-grid">
        <div class="debrief-stat">
          <div class="stat-label">Final Warming</div>
          <div class="stat-val ${snap.warmingC >= 2 ? "danger" : snap.warmingC >= 1.5 ? "warn" : "netzero"}">${snap.warmingC.toFixed(2)}\xB0C</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Peak Warming</div>
          <div class="stat-val">${snap.peakWarmingC.toFixed(2)}\xB0C</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Net Zero Year</div>
          <div class="stat-val">${snap.firstNetZeroYear ?? "Not Reached"}</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Score</div>
          <div class="stat-val safe">${snap.score}</div>
        </div>
      </div>
      <div class="modal-callout">
        <strong>Key Takeaway:</strong> Warming depends on <em>total water in the tub</em> (cumulative carbon). Reaching <strong>Net Zero</strong> stops the water from rising; going <strong>Net Negative</strong> slowly drains it back down.
      </div>
      <div class="modal-actions">
        <button id="debrief-replay" class="btn-primary" type="button">Play Again</button>
      </div>
    `;
      document.getElementById("debrief-replay")?.addEventListener("click", () => {
        this.startFromTitle(false);
      });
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
    const audio = new AudioController();
    void audio.init();
    const sim = new Simulation();
    const ui = new UIController(sim, audio);
    const container = document.getElementById("phaser-container");
    const config = {
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#071522",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: []
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.scene.add("BathtubScene", BathtubScene, true, { sim });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.setSpeed(0);
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.setSpeed(sim.speed === 0 ? 1 : 0);
        audio.playSfx("click");
      } else if (e.key === "1") {
        sim.setSpeed(1);
        audio.playSfx("click");
      } else if (e.key === "2") {
        sim.setSpeed(2);
        audio.playSfx("click");
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
      }
    });
    const handle = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: snap.outcome === "overflow" ? 0 : 1,
          year: snap.year,
          warmingC: snap.warmingC,
          netFlowGt: snap.netFlowGt,
          budget: snap.budget,
          isNetZero: snap.isNetZero,
          player: {
            warmingC: snap.warmingC,
            inflowGt: snap.inflowGt,
            outflowGt: snap.outflowGt,
            budget: snap.budget
          }
        };
      },
      sim(seconds) {
        if (sim.screen !== "playing") return;
        const prevModal = sim.modalPaused;
        const prevSpeed = sim.speed;
        sim.modalPaused = false;
        if (sim.speed === 0) sim.speed = 1;
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.modalPaused = prevModal;
        sim.speed = prevSpeed;
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      start(withTutorial = false) {
        ui.startFromTitle(withTutorial);
      },
      reset() {
        sim.reset("title");
        ui.showTitle();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUN1VE1Wci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQmF0aHR1YlNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJhdGh0dWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0JhdGh0dWJTY2VuZSc7XG5pbXBvcnQgeyBTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgb2ZmbGluZSBmb250cyB0byBsb2FkIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBjbGVhbmx5IGV2ZW4gaWYgZm9udCBjaGVjayByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBTaW11bGF0aW9uKCk7XG4gIGNvbnN0IHVpID0gbmV3IFVJQ29udHJvbGxlcihzaW0sIGF1ZGlvKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2VyLWNvbnRhaW5lcicpITtcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxNTIyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gIHBoYXNlckdhbWUuc2NlbmUuYWRkKCdCYXRodHViU2NlbmUnLCBCYXRodHViU2NlbmUsIHRydWUsIHsgc2ltIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnNldFNwZWVkKDApO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0uc2V0U3BlZWQoc2ltLnNwZWVkID09PSAwID8gMSA6IDApO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgxKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMik7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGF1dG9tYXRlZCBwbGF5dGVzdHMgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgICBzY29yZTogc25hcC5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHNuYXAub3V0Y29tZSA9PT0gJ292ZXJmbG93JyA/IDAgOiAxLFxuICAgICAgICB5ZWFyOiBzbmFwLnllYXIsXG4gICAgICAgIHdhcm1pbmdDOiBzbmFwLndhcm1pbmdDLFxuICAgICAgICBuZXRGbG93R3Q6IHNuYXAubmV0Rmxvd0d0LFxuICAgICAgICBidWRnZXQ6IHNuYXAuYnVkZ2V0LFxuICAgICAgICBpc05ldFplcm86IHNuYXAuaXNOZXRaZXJvLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB3YXJtaW5nQzogc25hcC53YXJtaW5nQyxcbiAgICAgICAgICBpbmZsb3dHdDogc25hcC5pbmZsb3dHdCxcbiAgICAgICAgICBvdXRmbG93R3Q6IHNuYXAub3V0Zmxvd0d0LFxuICAgICAgICAgIGJ1ZGdldDogc25hcC5idWRnZXQsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgcHJldk1vZGFsID0gc2ltLm1vZGFsUGF1c2VkO1xuICAgICAgY29uc3QgcHJldlNwZWVkID0gc2ltLnNwZWVkO1xuICAgICAgc2ltLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgICBpZiAoc2ltLnNwZWVkID09PSAwKSBzaW0uc3BlZWQgPSAxO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgc2ltLm1vZGFsUGF1c2VkID0gcHJldk1vZGFsO1xuICAgICAgc2ltLnNwZWVkID0gcHJldlNwZWVkO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMSk7XG4gICAgfSxcbiAgICBzdGFydCh3aXRoVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgdWkuc3RhcnRGcm9tVGl0bGUod2l0aFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIHJlc2V0KCkge1xuICAgICAgc2ltLnJlc2V0KCd0aXRsZScpO1xuICAgICAgdWkuc2hvd1RpdGxlKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICd3YXRlcidcbiAgfCAnbmV0X3plcm8nXG4gIHwgJ2dyYW50J1xuICB8ICd3YXJuaW5nJ1xuICB8ICdjcmlzaXMnXG4gIHwgJ3dpbidcbiAgfCAnbG9zZSc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2FyYm9uX2JhdGh0dWJfbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NsaW1hdGVfbGFiLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXJfZmxvdy53YXYnLFxuICAgICAgICBuZXRfemVybzogJ2Fzc2V0cy9hdWRpby9zZnhfbmV0X3plcm8ud2F2JyxcbiAgICAgICAgZ3JhbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2dyYW50LndhdicsXG4gICAgICAgIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm5pbmcud2F2JyxcbiAgICAgICAgY3Jpc2lzOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmlzaXMud2F2JyxcbiAgICAgICAgd2luOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2JyxcbiAgICAgICAgbG9zZTogJ2Fzc2V0cy9hdWRpby9zZnhfbG9zZS53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgYXVkaW8gY29kZWNcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTaW11bGF0aW9uU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBraW5kOiAnYnViYmxlJyB8ICdzdGVhbScgfCAnc3BpbGwnO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICB0dWJXOiBudW1iZXI7XG4gIHR1Ykg6IG51bWJlcjtcbiAgdHViWDogbnVtYmVyO1xuICB0dWJZOiBudW1iZXI7XG4gIGZ1bGNydW1ZOiBudW1iZXI7XG4gIGdhdWdlUmFkaXVzOiBudW1iZXI7XG4gIGxlZnRHYXVnZVg6IG51bWJlcjtcbiAgcmlnaHRHYXVnZVg6IG51bWJlcjtcbiAgZ2F1Z2VZOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBCYXRodHViU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNpbXVsYXRpb247XG4gIHByaXZhdGUgc25hcHNob3QhOiBTaW11bGF0aW9uU25hcHNob3Q7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZ1bGNydW1TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29hbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpbmR1c3RyeVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFuc3BvcnRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZm9yZXN0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRhY1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIHBpcGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHViQmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0dWJGcm9udEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnYXVnZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHJpbVRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbGFiZWxGYXVjZXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbERyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxOZXRaZXJvITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxMZWZ0R2F1Z2VUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsTGVmdEdhdWdlVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxSaWdodEdhdWdlVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbFJpZ2h0R2F1Z2VWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbE9jZWFuRHJhaW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbEZ1bGNydW1TdGF0dXMhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIGJlYW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgbmV0TmVlZGxlQW5nbGUgPSAwO1xuICBwcml2YXRlIG5ldE5lZWRsZVZlbCA9IDA7XG4gIHByaXZhdGUgd2FybU5lZWRsZUFuZ2xlID0gMDtcbiAgcHJpdmF0ZSB3YXJtTmVlZGxlVmVsID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgc2ltVXBkYXRlSGFuZGxlcj86IChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCYXRodHViU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhOiB7IHNpbTogU2ltdWxhdGlvbiB9KTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICB0aGlzLnNuYXBzaG90ID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmJlYW1BbmdsZSA9IDA7XG4gICAgdGhpcy5uZXROZWVkbGVBbmdsZSA9IDA7XG4gICAgdGhpcy5uZXROZWVkbGVWZWwgPSAwO1xuICAgIHRoaXMud2FybU5lZWRsZUFuZ2xlID0gMDtcbiAgICB0aGlzLndhcm1OZWVkbGVWZWwgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5yaW1UZXh0cyA9IFtdO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iYWNrZHJvcCcsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnVsY3J1bV9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1bGNydW1fYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvYWxfaWNvbicsICdhc3NldHMvc3ByaXRlcy9jb2FsX2ljb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmR1c3RyeV9pY29uJywgJ2Fzc2V0cy9zcHJpdGVzL2luZHVzdHJ5X2ljb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmFuc3BvcnRfaWNvbicsICdhc3NldHMvc3ByaXRlcy90cmFuc3BvcnRfaWNvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvcmVzdF9pY29uJywgJ2Fzc2V0cy9zcHJpdGVzL2ZvcmVzdF9pY29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGFjX2ljb24nLCAnYXNzZXRzL3Nwcml0ZXMvZGFjX2ljb24ucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gQmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEdyYXBoaWNzIGxheWVycyBpbiBjbGVhbiBiYWNrLXRvLWZyb250IG9yZGVyXG4gICAgdGhpcy5waXBlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnR1YkJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMud2F0ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMudHViRnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuZ2F1Z2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gRnVsY3J1bSBwZWRlc3RhbCBzcHJpdGVcbiAgICB0aGlzLmZ1bGNydW1TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZnVsY3J1bV9iYXNlJykuc2V0T3JpZ2luKDAuNSwgMC4wOCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBQaXBlIHNlY3Rvci9zaW5rIGljb25zXG4gICAgdGhpcy5jb2FsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvYWxfaWNvbicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuaW5kdXN0cnlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaW5kdXN0cnlfaWNvbicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMudHJhbnNwb3J0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyYW5zcG9ydF9pY29uJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5mb3Jlc3RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZm9yZXN0X2ljb24nKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmRhY1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkYWNfaWNvbicpLnNldERlcHRoKDYpO1xuXG4gICAgY29uc3QgZm9udFVpID0gJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGNvbnN0IGZvbnRNb25vID0gJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuXG4gICAgLy8gVGVtcGVyYXR1cmUgcmltIGxhYmVsc1xuICAgIGNvbnN0IHJpbVNwZWNzID0gW1xuICAgICAgeyB0ZW1wOiAnMi41XHUwMEIwQyBPVkVSRkxPVycsIGNvbG9yOiAnI2ZmNmI2YicgfSxcbiAgICAgIHsgdGVtcDogJzIuMFx1MDBCMEMgREFOR0VSJywgY29sb3I6ICcjZmY5YTUyJyB9LFxuICAgICAgeyB0ZW1wOiAnMS41XHUwMEIwQyBQQVJJUyBSSU0nLCBjb2xvcjogJyNmZmQxNjYnIH0sXG4gICAgICB7IHRlbXA6ICcxLjBcdTAwQjBDIFNBRkUgQkFTRScsIGNvbG9yOiAnIzdlZThmYScgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgciBvZiByaW1TcGVjcykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgci50ZW1wLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogci5jb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjMDYxMzFmJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB0aGlzLnJpbVRleHRzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICB0aGlzLmxhYmVsRmF1Y2V0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGQVVDRVQgSU5GTE9XXFxuKzM4LjAgR3QveXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRVaSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYmU2YicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTMxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGFiZWxEcmFpbiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0FSQk9OIERSQUlOXFxuLTE4LjAgR3QveXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRVaSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY5ZjBiYScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTMxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGFiZWxPY2VhbkRyYWluID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPY2VhbnM6IDE0IEd0L3lyJywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjOGRlNGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTMxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5sYWJlbE5ldFplcm8gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05FVCBaRVJPIFx1MjAyMiBMRVZFTCBTVEFCTEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRVaSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY5ZmZiZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMzYsIDI4LCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogMTAsIHJpZ2h0OiAxMCwgdG9wOiA0LCBib3R0b206IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sYWJlbEZ1bGNydW1TdGF0dXMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZJTExJTkcgKCsyMC4wIEd0L3lyKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYmU2YicsXG4gICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIC8vIEdhdWdlIGxhYmVsc1xuICAgIHRoaXMubGFiZWxMZWZ0R2F1Z2VUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTkVUIEZMT1cnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRVaSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2I4ZGNmMCcsXG4gICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmxhYmVsTGVmdEdhdWdlVmFsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcrMjAuMCBHdC95cicsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYmU2YicsXG4gICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmxhYmVsUmlnaHRHYXVnZVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVJNSU5HJywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250VWksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiOGRjZjAnLFxuICAgICAgICBzdHJva2U6ICcjMDYxMzFmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5sYWJlbFJpZ2h0R2F1Z2VWYWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEuMTVcdTAwQjBDJywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhkOWY1JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTMxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBzaW11bGF0aW9uIHVwZGF0ZXNcbiAgICB0aGlzLnNpbVVwZGF0ZUhhbmRsZXIgPSAoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnNuYXBzaG90ID0gc25hcDtcbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCd1cGRhdGUnLCB0aGlzLnNpbVVwZGF0ZUhhbmRsZXIpO1xuXG4gICAgLy8gSW5pdGlhbCBsYXlvdXQgKyByZXNpemUgc3Vic2NyaXB0aW9uXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICBpZiAodGhpcy5zaW1VcGRhdGVIYW5kbGVyKSB0aGlzLnNpbS5vZmYoJ3VwZGF0ZScsIHRoaXMuc2ltVXBkYXRlSGFuZGxlcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCB0b3BTYWZlID0gY29tcGFjdCA/IDUyIDogNzY7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGNvbXBhY3QgPyAxMDQgOiAxNTQ7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2Ryb3BcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgdHViVyA9IE1hdGgubWluKHcgKiAoY29tcGFjdCA/IDAuMzYgOiAwLjM0KSwgY29tcGFjdCA/IDMxMCA6IDQxMCk7XG4gICAgY29uc3QgdHViSCA9IE1hdGgubWluKGF2YWlsSCAqIChjb21wYWN0ID8gMC42NCA6IDAuNjApLCBjb21wYWN0ID8gMTY1IDogMjc1KTtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjQ4O1xuICAgIGNvbnN0IHR1YlggPSBjeCAtIHR1YlcgLyAyO1xuICAgIGNvbnN0IHR1YlkgPSBjeSAtIHR1YkggLyAyO1xuICAgIGNvbnN0IGZ1bGNydW1ZID0gdHViWSArIHR1YkggKyAoY29tcGFjdCA/IDEwIDogMTYpO1xuXG4gICAgY29uc3QgZ2F1Z2VSYWRpdXMgPSBjb21wYWN0ID8gTWF0aC5taW4oNDQsIGF2YWlsSCAqIDAuMjEpIDogTWF0aC5taW4oNjIsIHcgKiAwLjA1NiwgYXZhaWxIICogMC4yMik7XG4gICAgY29uc3Qgc2lkZU9mZnNldCA9IHR1YlcgLyAyICsgZ2F1Z2VSYWRpdXMgKyAoY29tcGFjdCA/IDM2IDogTWF0aC5taW4oMTE1LCB3ICogMC4wODUpKTtcbiAgICBjb25zdCBsZWZ0R2F1Z2VYID0gTWF0aC5tYXgoZ2F1Z2VSYWRpdXMgKyAxNiwgY3ggLSBzaWRlT2Zmc2V0KTtcbiAgICBjb25zdCByaWdodEdhdWdlWCA9IE1hdGgubWluKHcgLSBnYXVnZVJhZGl1cyAtIDE2LCBjeCArIHNpZGVPZmZzZXQpO1xuICAgIGNvbnN0IGdhdWdlWSA9IHR1YlkgKyB0dWJIICogMC4zMjtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgdHViVyxcbiAgICAgIHR1YkgsXG4gICAgICB0dWJYLFxuICAgICAgdHViWSxcbiAgICAgIGZ1bGNydW1ZLFxuICAgICAgZ2F1Z2VSYWRpdXMsXG4gICAgICBsZWZ0R2F1Z2VYLFxuICAgICAgcmlnaHRHYXVnZVgsXG4gICAgICBnYXVnZVksXG4gICAgICBjb21wYWN0LFxuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiBmdWxjcnVtIHBlZGVzdGFsXG4gICAgY29uc3QgZnVsY0ggPSBNYXRoLm1heCgzNiwgTWF0aC5taW4oY29tcGFjdCA/IDQ4IDogODIsIGggLSBib3R0b21TYWZlIC0gZnVsY3J1bVkgKyA2KSk7XG4gICAgY29uc3QgZnVsY1NjYWxlID0gZnVsY0ggLyAyNTY7XG4gICAgdGhpcy5mdWxjcnVtU3ByaXRlLnNldFBvc2l0aW9uKGN4LCBmdWxjcnVtWSkuc2V0U2NhbGUoZnVsY1NjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGluZmxvdyBpY29ucyBuZWFyIHRvcC1sZWZ0IHBpcGUgbWFuaWZvbGRcbiAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyAyNCA6IDM4O1xuICAgIGNvbnN0IGljb25TY2FsZSA9IGljb25TaXplIC8gMjU2O1xuICAgIGNvbnN0IHBpcGVMZWZ0WCA9IHR1YlggLSAoY29tcGFjdCA/IDM0IDogNTgpO1xuICAgIHRoaXMuY29hbFNwcml0ZS5zZXRQb3NpdGlvbihwaXBlTGVmdFggLSBpY29uU2l6ZSAqIDEuMTUsIHR1YlkgLSAoY29tcGFjdCA/IDEwIDogMTgpKS5zZXRTY2FsZShpY29uU2NhbGUpO1xuICAgIHRoaXMuaW5kdXN0cnlTcHJpdGUuc2V0UG9zaXRpb24ocGlwZUxlZnRYIC0gaWNvblNpemUgKiAwLjA1LCB0dWJZIC0gKGNvbXBhY3QgPyAxMCA6IDE4KSkuc2V0U2NhbGUoaWNvblNjYWxlKTtcbiAgICB0aGlzLnRyYW5zcG9ydFNwcml0ZS5zZXRQb3NpdGlvbihwaXBlTGVmdFggKyBpY29uU2l6ZSAqIDEuMDUsIHR1YlkgLSAoY29tcGFjdCA/IDEwIDogMTgpKS5zZXRTY2FsZShpY29uU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gb3V0ZmxvdyBpY29ucyBuZWFyIGJvdHRvbS1yaWdodCBkcmFpbiB3aXRoIGNsZWFyIG1hcmdpbiBmcm9tIGJhbGFuY2UgYmVhbVxuICAgIGNvbnN0IGRyYWluUmlnaHRYID0gdHViWCArIHR1YlcgKyAoY29tcGFjdCA/IDQ4IDogNzQpO1xuICAgIGNvbnN0IGRyYWluWSA9IHR1YlkgKyB0dWJIIC0gKGNvbXBhY3QgPyAxMCA6IDE2KTtcbiAgICB0aGlzLmZvcmVzdFNwcml0ZS5zZXRQb3NpdGlvbihkcmFpblJpZ2h0WCArIGljb25TaXplICogMC4xNSwgZHJhaW5ZICsgKGNvbXBhY3QgPyAxMCA6IDE2KSkuc2V0U2NhbGUoaWNvblNjYWxlKTtcbiAgICB0aGlzLmRhY1Nwcml0ZS5zZXRQb3NpdGlvbihkcmFpblJpZ2h0WCArIGljb25TaXplICogMS4zNSwgZHJhaW5ZICsgKGNvbXBhY3QgPyAxMCA6IDE2KSkuc2V0U2NhbGUoaWNvblNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGxhYmVsc1xuICAgIGNvbnN0IGZvbnRTbWFsbCA9IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCc7XG4gICAgY29uc3QgZm9udE1lZCA9IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCc7XG5cbiAgICB0aGlzLmxhYmVsRmF1Y2V0LnNldEZvbnRTaXplKGZvbnRNZWQpLnNldFBvc2l0aW9uKHBpcGVMZWZ0WCwgdHViWSAtIChjb21wYWN0ID8gMjggOiA0NCkpO1xuICAgIHRoaXMubGFiZWxEcmFpbi5zZXRGb250U2l6ZShmb250TWVkKS5zZXRQb3NpdGlvbihkcmFpblJpZ2h0WCArIGljb25TaXplICogMC43NSwgZHJhaW5ZICsgKGNvbXBhY3QgPyAyNiA6IDQyKSk7XG4gICAgdGhpcy5sYWJlbE9jZWFuRHJhaW4uc2V0Rm9udFNpemUoZm9udFNtYWxsKS5zZXRQb3NpdGlvbihkcmFpblJpZ2h0WCArIGljb25TaXplICogMC43NSwgZHJhaW5ZIC0gKGNvbXBhY3QgPyAxNCA6IDIwKSk7XG4gICAgdGhpcy5sYWJlbEZ1bGNydW1TdGF0dXMuc2V0Rm9udFNpemUoZm9udFNtYWxsKS5zZXRQb3NpdGlvbihjeCwgZnVsY3J1bVkgKyBmdWxjSCAqIDAuNzIpO1xuICAgIHRoaXMubGFiZWxOZXRaZXJvLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuXG4gICAgdGhpcy5sYWJlbExlZnRHYXVnZVRpdGxlLnNldEZvbnRTaXplKGZvbnRTbWFsbCkuc2V0UG9zaXRpb24obGVmdEdhdWdlWCwgZ2F1Z2VZICsgZ2F1Z2VSYWRpdXMgKiAwLjU2KTtcbiAgICB0aGlzLmxhYmVsTGVmdEdhdWdlVmFsLnNldEZvbnRTaXplKGZvbnRNZWQpLnNldFBvc2l0aW9uKGxlZnRHYXVnZVgsIGdhdWdlWSArIGdhdWdlUmFkaXVzICsgKGNvbXBhY3QgPyAxMyA6IDE4KSk7XG5cbiAgICB0aGlzLmxhYmVsUmlnaHRHYXVnZVRpdGxlLnNldEZvbnRTaXplKGZvbnRTbWFsbCkuc2V0UG9zaXRpb24ocmlnaHRHYXVnZVgsIGdhdWdlWSArIGdhdWdlUmFkaXVzICogMC41Nik7XG4gICAgdGhpcy5sYWJlbFJpZ2h0R2F1Z2VWYWwuc2V0Rm9udFNpemUoZm9udE1lZCkuc2V0UG9zaXRpb24ocmlnaHRHYXVnZVgsIGdhdWdlWSArIGdhdWdlUmFkaXVzICsgKGNvbXBhY3QgPyAxMyA6IDE4KSk7XG5cbiAgICAvLyBSaW0gbGFiZWxzIG5lYXRseSBpbnNldCBhbG9uZyBpbnNpZGUtcmlnaHQgb2YgdHViXG4gICAgY29uc3QgcmltVGVtcHMgPSBbMi41LCAyLjAsIDEuNSwgMS4wXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucmltVGV4dHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLnRlbXBUb1kocmltVGVtcHNbaV0pO1xuICAgICAgdGhpcy5yaW1UZXh0c1tpXVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKVxuICAgICAgICAuc2V0UG9zaXRpb24odHViWCArIHR1YlcgLSAxMCwgeSAtIChjb21wYWN0ID8gNyA6IDkpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRlbXBUb1kodGVtcEM6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gTWFwIDAuODVcdTAwQjBDIChib3R0b20pIC4uIDIuNTBcdTAwQjBDICh0b3AgcmltKSBpbnRvIHR1YiBpbnRlcmlvclxuICAgIGNvbnN0IG1pblQgPSAwLjg1O1xuICAgIGNvbnN0IG1heFQgPSAyLjUwO1xuICAgIGNvbnN0IGZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcCgodGVtcEMgLSBtaW5UKSAvIChtYXhUIC0gbWluVCksIDAuMDIsIDEuMDIpO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDEwO1xuICAgIGNvbnN0IHBhZFRvcCA9IDE0O1xuICAgIGNvbnN0IHVzYWJsZUggPSB0aGlzLmxheW91dC50dWJIIC0gcGFkQm90dG9tIC0gcGFkVG9wO1xuICAgIHJldHVybiB0aGlzLmxheW91dC50dWJZICsgdGhpcy5sYXlvdXQudHViSCAtIHBhZEJvdHRvbSAtIGZyYWMgKiB1c2FibGVIO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRXYXRlckNvbG9yKHdhcm1pbmdDOiBudW1iZXIpOiB7IG1haW46IG51bWJlcjsgaGlnaGxpZ2h0OiBudW1iZXI7IGhleDogc3RyaW5nIH0ge1xuICAgIC8vIFNtb290aCBjb2xvciBzaGlmdDogQ2xlYXIgQmx1ZSAoPD0gMS4yNSkgLT4gV2FybmluZyBPcmFuZ2UgKDEuNTUpIC0+IEhvdCBSZWQgKD49IDEuOTUpXG4gICAgY29uc3QgY0JsdWUgPSBuZXcgUGhhc2VyLkRpc3BsYXkuQ29sb3IoMjYsIDE3OCwgMjQ1KTtcbiAgICBjb25zdCBjT3JhbmdlID0gbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDI1NSwgMTUyLCAzNik7XG4gICAgY29uc3QgY1JlZCA9IG5ldyBQaGFzZXIuRGlzcGxheS5Db2xvcigyNDgsIDU2LCA0OCk7XG5cbiAgICBsZXQgb3V0OiBQaGFzZXIuRGlzcGxheS5Db2xvcjtcbiAgICBpZiAod2FybWluZ0MgPD0gMS41NSkge1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCh3YXJtaW5nQyAtIDEuMTUpIC8gMC40LCAwLCAxKTtcbiAgICAgIGNvbnN0IHJnYiA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKGNCbHVlLCBjT3JhbmdlLCAxMDAsIE1hdGgucm91bmQodCAqIDEwMCkpO1xuICAgICAgb3V0ID0gbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKHJnYi5yLCByZ2IuZywgcmdiLmIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHdhcm1pbmdDIC0gMS41NSkgLyAwLjQ1LCAwLCAxKTtcbiAgICAgIGNvbnN0IHJnYiA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKGNPcmFuZ2UsIGNSZWQsIDEwMCwgTWF0aC5yb3VuZCh0ICogMTAwKSk7XG4gICAgICBvdXQgPSBuZXcgUGhhc2VyLkRpc3BsYXkuQ29sb3IocmdiLnIsIHJnYi5nLCByZ2IuYik7XG4gICAgfVxuXG4gICAgY29uc3QgaGkgPSBvdXQuY2xvbmUoKS5saWdodGVuKDI0KTtcbiAgICBjb25zdCBoZXggPSAnIycgKyBvdXQuY29sb3IudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyk7XG4gICAgcmV0dXJuIHsgbWFpbjogb3V0LmNvbG9yLCBoaWdobGlnaHQ6IGhpLmNvbG9yLCBoZXggfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0aW9uIHdoZW4gcnVubmluZ1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNuYXBzaG90O1xuXG4gICAgLy8gU21vb3RobHkgdGlsdCBiYWxhbmNlIGJlYW0gYmFzZWQgb24gbmV0Rmxvd0d0XG4gICAgLy8gRmlsbGluZyAobmV0RmxvdyA+IDApIHRpbHRzIGxlZnQvZG93biBzbGlnaHRseTsgTmV0IFplcm8gPSBsZXZlbCAoMCk7IERyYWluaW5nIHRpbHRzIHJpZ2h0XG4gICAgY29uc3QgdGFyZ2V0QmVhbUFuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAoLXNuYXAubmV0Rmxvd0d0ICogMC4wMDI4LCAtMC4wNzUsIDAuMDYpO1xuICAgIHRoaXMuYmVhbUFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmVhbUFuZ2xlLCB0YXJnZXRCZWFtQW5nbGUsIE1hdGgubWluKDEsIGR0ICogNikpO1xuXG4gICAgLy8gU3ByaW5nLWRhbXBlZCBib3VuY2luZyBuZWVkbGVzIGZvciB0aGUgMiBnYXVnZXMhXG4gICAgLy8gTGVmdCBnYXVnZTogTmV0IEZsb3cgKC0xNSB0byArNDAgR3QveXIpIG1hcHBlZCB0byBhbmdsZSAoLTIuMjUgcmFkIHRvICswLjc1IHJhZClcbiAgICBjb25zdCBuZXROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNuYXAubmV0Rmxvd0d0ICsgMTUpIC8gNTUsIDAsIDEpO1xuICAgIGNvbnN0IHRhcmdldE5ldEFuZyA9IC0yLjI1ICsgbmV0Tm9ybSAqIDMuMCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA3LjUpICogMC4wMjU7XG4gICAgdGhpcy5uZXROZWVkbGVWZWwgKz0gKHRhcmdldE5ldEFuZyAtIHRoaXMubmV0TmVlZGxlQW5nbGUpICogNDIgKiBkdDtcbiAgICB0aGlzLm5ldE5lZWRsZVZlbCAqPSBNYXRoLmV4cCgtNS41ICogZHQpO1xuICAgIHRoaXMubmV0TmVlZGxlQW5nbGUgKz0gdGhpcy5uZXROZWVkbGVWZWwgKiBkdDtcblxuICAgIC8vIFJpZ2h0IGdhdWdlOiBXYXJtaW5nICgwLjg1XHUwMEIwQyB0byAyLjUwXHUwMEIwQylcbiAgICBjb25zdCB3YXJtTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKChzbmFwLndhcm1pbmdDIC0gMC44NSkgLyAxLjY1LCAwLCAxKTtcbiAgICBjb25zdCBqaXR0ZXIgPSBzbmFwLndhcm1pbmdDID49IDEuNSA/IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxMS4wKSAqIDAuMDMgOiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNC41KSAqIDAuMDEyO1xuICAgIGNvbnN0IHRhcmdldFdhcm1BbmcgPSAtMi4yNSArIHdhcm1Ob3JtICogMy4wICsgaml0dGVyO1xuICAgIHRoaXMud2FybU5lZWRsZVZlbCArPSAodGFyZ2V0V2FybUFuZyAtIHRoaXMud2FybU5lZWRsZUFuZ2xlKSAqIDQ1ICogZHQ7XG4gICAgdGhpcy53YXJtTmVlZGxlVmVsICo9IE1hdGguZXhwKC01LjggKiBkdCk7XG4gICAgdGhpcy53YXJtTmVlZGxlQW5nbGUgKz0gdGhpcy53YXJtTmVlZGxlVmVsICogZHQ7XG5cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCwgc25hcCk7XG4gICAgdGhpcy5kcmF3UGlwZXMoc25hcCk7XG4gICAgdGhpcy5kcmF3QmF0aHR1YkFuZFdhdGVyKHNuYXApO1xuICAgIHRoaXMuZHJhd0dhdWdlcyhzbmFwKTtcbiAgICB0aGlzLnVwZGF0ZUR5bmFtaWNMYWJlbHMoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgd2F0ZXJZID0gdGhpcy50ZW1wVG9ZKHNuYXAud2FybWluZ0MpO1xuXG4gICAgLy8gU3Bhd24gcmlzaW5nIGNhcmJvbiBidWJibGVzIGluc2lkZSB3YXRlclxuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCA0OCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAoOCArIHNuYXAuaW5mbG93R3QgKiAwLjM1KSkge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IEwudHViWCArIDE4ICsgTWF0aC5yYW5kb20oKSAqIChMLnR1YlcgLSAzNiksXG4gICAgICAgIHk6IEwudHViWSArIEwudHViSCAtIDE0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ5OiAtKDI0ICsgTWF0aC5yYW5kb20oKSAqIDM0KSxcbiAgICAgICAgcjogMiArIE1hdGgucmFuZG9tKCkgKiAzLjIsXG4gICAgICAgIGFscGhhOiAwLjY1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMS4yLFxuICAgICAgICBraW5kOiAnYnViYmxlJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHN0ZWFtIHdpc3BzIHdoZW4gaG90ICg+IDEuNTVcdTAwQjBDKVxuICAgIGlmIChzbmFwLndhcm1pbmdDID4gMS41NSAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCA2NCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAoc25hcC53YXJtaW5nQyAtIDEuNCkgKiAxNCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IEwudHViWCArIDIwICsgTWF0aC5yYW5kb20oKSAqIChMLnR1YlcgLSA0MCksXG4gICAgICAgIHk6IHdhdGVyWSAtIDQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IC0oMTggKyBNYXRoLnJhbmRvbSgpICogMjIpLFxuICAgICAgICByOiA0ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGFscGhhOiAwLjM1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgICBraW5kOiAnc3RlYW0nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gT3ZlcmZsb3cgc3BpbGwgZHJvcGxldHMgYXQgPj0gMi40NVx1MDBCMENcbiAgICBpZiAoc25hcC53YXJtaW5nQyA+PSAyLjQ1ICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDgwICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDI2KSB7XG4gICAgICBjb25zdCBzaWRlID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IEwudHViWCA6IEwudHViWCArIEwudHViVztcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBzaWRlLFxuICAgICAgICB5OiBMLnR1YlkgKyA2LFxuICAgICAgICB2eDogKHNpZGUgPT09IEwudHViWCA/IC0xIDogMSkgKiAoMTggKyBNYXRoLnJhbmRvbSgpICogMjYpLFxuICAgICAgICB2eTogMzAgKyBNYXRoLnJhbmRvbSgpICogNjUsXG4gICAgICAgIHI6IDMgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4xLFxuICAgICAgICBraW5kOiAnc3BpbGwnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdzcGlsbCcpIHAudnkgKz0gMTgwICogZHQ7XG4gICAgICBpZiAocC5raW5kID09PSAnYnViYmxlJyAmJiBwLnkgPCB3YXRlclkgKyA0KSBwLmxpZmUgPSBwLm1heExpZmU7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlwZXMoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGlwZUdmeDtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgd2F0ZXJZID0gdGhpcy50ZW1wVG9ZKHNuYXAud2FybWluZ0MpO1xuICAgIGNvbnN0IHBpcGVXID0gTC5jb21wYWN0ID8gMTQgOiAyMDtcblxuICAgIC8vIC0tLSBUT1AtTEVGVCBGQVVDRVQgSU5GTE9XIFBJUEUgLS0tXG4gICAgY29uc3QgZmF1Y2V0U3RhcnRYID0gTC50dWJYIC0gKEwuY29tcGFjdCA/IDY0IDogMTAyKTtcbiAgICBjb25zdCBmYXVjZXRZID0gTC50dWJZICsgKEwuY29tcGFjdCA/IDEyIDogMTgpO1xuICAgIGNvbnN0IHNwb3V0WCA9IEwudHViWCArIChMLmNvbXBhY3QgPyAzOCA6IDU0KTtcblxuICAgIC8vIFBpcGUgbWV0YWxsaWMgY2FzaW5nXG4gICAgZy5saW5lU3R5bGUocGlwZVcgKyA2LCAweDE2MzE0NywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhmYXVjZXRTdGFydFgsIGZhdWNldFkpO1xuICAgIGcubGluZVRvKHNwb3V0WCwgZmF1Y2V0WSk7XG4gICAgZy5saW5lVG8oc3BvdXRYLCBmYXVjZXRZICsgKEwuY29tcGFjdCA/IDE2IDogMjIpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcubGluZVN0eWxlKHBpcGVXLCAweDNiNWM3OCwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhmYXVjZXRTdGFydFgsIGZhdWNldFkpO1xuICAgIGcubGluZVRvKHNwb3V0WCwgZmF1Y2V0WSk7XG4gICAgZy5saW5lVG8oc3BvdXRYLCBmYXVjZXRZICsgKEwuY29tcGFjdCA/IDE2IDogMjIpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIE5venpsZSBjb2xsYXJcbiAgICBnLmZpbGxTdHlsZSgweGQ5YTc0YSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3Qoc3BvdXRYIC0gcGlwZVcgKiAwLjc1LCBmYXVjZXRZICsgKEwuY29tcGFjdCA/IDEwIDogMTQpLCBwaXBlVyAqIDEuNSwgMTAsIDQpO1xuXG4gICAgLy8gQW5pbWF0ZWQgY2FyYm9uIGZsb3cgYmVhZHMgaW5zaWRlIGluZmxvdyBwaXBlXG4gICAgaWYgKHNuYXAuaW5mbG93R3QgPiAwLjIpIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gNDUgKyBzbmFwLmluZmxvd0d0ICogMi41O1xuICAgICAgY29uc3Qgc3BhY2luZyA9IDIyO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKHRoaXMuYW5pbVRpbWUgKiBzcGVlZCkgJSBzcGFjaW5nO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmE5NDAsIDAuOTIpO1xuICAgICAgZm9yIChsZXQgeCA9IGZhdWNldFN0YXJ0WCArIG9mZnNldDsgeCA8IHNwb3V0WCAtIDQ7IHggKz0gc3BhY2luZykge1xuICAgICAgICBnLmZpbGxDaXJjbGUoeCwgZmF1Y2V0WSwgTC5jb21wYWN0ID8gMy41IDogNC41KTtcbiAgICAgIH1cblxuICAgICAgLy8gUG91cmluZyBzdHJlYW0gZnJvbSBzcG91dCBpbnRvIHdhdGVyIHN1cmZhY2UhXG4gICAgICBjb25zdCBzdHJlYW1XID0gUGhhc2VyLk1hdGguQ2xhbXAoMyArIHNuYXAuaW5mbG93R3QgKiAwLjM2LCAzLCBMLmNvbXBhY3QgPyAxNiA6IDIyKTtcbiAgICAgIGNvbnN0IHN0cmVhbVRvcCA9IGZhdWNldFkgKyAoTC5jb21wYWN0ID8gMjAgOiAyNCk7XG4gICAgICBjb25zdCBzdHJlYW1Cb3QgPSBNYXRoLm1heChzdHJlYW1Ub3AgKyAxMCwgd2F0ZXJZICsgNik7XG4gICAgICBjb25zdCBwdWxzZSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxNCkgKiAxLjQ7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiNDQzLCAwLjg4KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHNwb3V0WCAtIChzdHJlYW1XICsgcHVsc2UpIC8gMiwgc3RyZWFtVG9wLCBzdHJlYW1XICsgcHVsc2UsIHN0cmVhbUJvdCAtIHN0cmVhbVRvcCwgNCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZThiMCwgMC43Mik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChzcG91dFggLSBzdHJlYW1XICogMC4yMiwgc3RyZWFtVG9wLCBzdHJlYW1XICogMC40NCwgc3RyZWFtQm90IC0gc3RyZWFtVG9wLCAyKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZmFsbGluZyBzdHJlYWtzIGluc2lkZSB0aGUgcG91cmluZyBzdHJlYW1cbiAgICAgIGNvbnN0IGZhbGxPZmZzZXQgPSAodGhpcy5hbmltVGltZSAqIDEyMCkgJSAxODtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjc1KTtcbiAgICAgIGZvciAobGV0IHN5ID0gc3RyZWFtVG9wICsgZmFsbE9mZnNldDsgc3kgPCBzdHJlYW1Cb3QgLSA2OyBzeSArPSAxOCkge1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChzcG91dFggLSAxLjUsIHN5LCAzLCA3LCAxLjUpO1xuICAgICAgfVxuXG4gICAgICAvLyBBbmltYXRlZCBzcGxhc2ggcmluZyBhdCB3YXRlciBzdXJmYWNlXG4gICAgICBjb25zdCBzcGxhc2hSID0gKHN0cmVhbVcgKiAwLjkpICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEwKSkgKiA3O1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmQ1OTEsIDAuNyk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2Uoc3BvdXRYLCB3YXRlclkgKyAyLCBzcGxhc2hSICogMiwgNyk7XG4gICAgfVxuXG4gICAgLy8gLS0tIEJPVFRPTS1SSUdIVCBEUkFJTiBPVVRGTE9XIFBJUEUgLS0tXG4gICAgY29uc3QgZHJhaW5TdGFydFggPSBMLnR1YlggKyBMLnR1YlcgLSA0O1xuICAgIGNvbnN0IGRyYWluWSA9IEwudHViWSArIEwudHViSCAtIChMLmNvbXBhY3QgPyAxNCA6IDIwKTtcbiAgICBjb25zdCBkcmFpbkVuZFggPSBMLnR1YlggKyBMLnR1YlcgKyAoTC5jb21wYWN0ID8gNzggOiAxMjQpO1xuXG4gICAgZy5saW5lU3R5bGUocGlwZVcgKyA2LCAweDE2MzE0NywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhkcmFpblN0YXJ0WCwgZHJhaW5ZKTtcbiAgICBnLmxpbmVUbyhkcmFpbkVuZFgsIGRyYWluWSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZShwaXBlVywgMHgyZDU4NmIsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oZHJhaW5TdGFydFgsIGRyYWluWSk7XG4gICAgZy5saW5lVG8oZHJhaW5FbmRYLCBkcmFpblkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRHJhaW4gdmFsdmUgZmxhbmdlXG4gICAgZy5maWxsU3R5bGUoMHgzNGU4OWUsIDAuOSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZHJhaW5TdGFydFggKyA0LCBkcmFpblkgLSBwaXBlVyAqIDAuNzIsIDEwLCBwaXBlVyAqIDEuNDQsIDMpO1xuXG4gICAgLy8gQW5pbWF0ZWQgZHJhaW5pbmcgZW1lcmFsZC9jeWFuIGZsb3cgc3RyZWFtIGluc2lkZSBkcmFpbiBwaXBlXG4gICAgY29uc3QgZHJhaW5TcGVlZCA9IDQwICsgc25hcC5vdXRmbG93R3QgKiAyLjg7XG4gICAgY29uc3QgZHJhaW5TcGFjaW5nID0gMjA7XG4gICAgY29uc3QgZHJhaW5PZmZzZXQgPSAodGhpcy5hbmltVGltZSAqIGRyYWluU3BlZWQpICUgZHJhaW5TcGFjaW5nO1xuICAgIGNvbnN0IGRyYWluUmFkaXVzID0gUGhhc2VyLk1hdGguQ2xhbXAoMi41ICsgc25hcC5vdXRmbG93R3QgKiAwLjEyLCAyLjUsIDYuMik7XG4gICAgZy5maWxsU3R5bGUoMHg0ZWYyYjgsIDAuOTIpO1xuICAgIGZvciAobGV0IHggPSBkcmFpblN0YXJ0WCArIDE2ICsgZHJhaW5PZmZzZXQ7IHggPCBkcmFpbkVuZFggLSA2OyB4ICs9IGRyYWluU3BhY2luZykge1xuICAgICAgZy5maWxsQ2lyY2xlKHgsIGRyYWluWSwgZHJhaW5SYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhdGh0dWJBbmRXYXRlcihzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBiYWNrID0gdGhpcy50dWJCYWNrR2Z4O1xuICAgIGNvbnN0IHdhdGVyID0gdGhpcy53YXRlckdmeDtcbiAgICBjb25zdCBmcm9udCA9IHRoaXMudHViRnJvbnRHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgYmFjay5jbGVhcigpO1xuICAgIHdhdGVyLmNsZWFyKCk7XG4gICAgZnJvbnQuY2xlYXIoKTtcblxuICAgIC8vIC0tLSBUSUxUSU5HIEJBTEFOQ0UgQkVBTSBVTkRFUiBUSEUgQkFUSFRVQiAtLS1cbiAgICBjb25zdCBiZWFtSGFsZlcgPSBMLnR1YlcgKiAwLjYwO1xuICAgIGNvbnN0IHBpdm90WCA9IEwuY3g7XG4gICAgY29uc3QgcGl2b3RZID0gTC5mdWxjcnVtWSArIDQ7XG4gICAgY29uc3QgZHggPSBNYXRoLmNvcyh0aGlzLmJlYW1BbmdsZSkgKiBiZWFtSGFsZlc7XG4gICAgY29uc3QgZHkgPSBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZSkgKiBiZWFtSGFsZlc7XG5cbiAgICAvLyBCZWFtIGdsb3cgd2hlbiBhdCBOZXQgWmVybyFcbiAgICBpZiAoc25hcC5pc05ldFplcm8pIHtcbiAgICAgIGJhY2subGluZVN0eWxlKDE4LCAweDM0ZTg5ZSwgMC4yNSk7XG4gICAgICBiYWNrLmJlZ2luUGF0aCgpO1xuICAgICAgYmFjay5tb3ZlVG8ocGl2b3RYIC0gZHgsIHBpdm90WSAtIGR5KTtcbiAgICAgIGJhY2subGluZVRvKHBpdm90WCArIGR4LCBwaXZvdFkgKyBkeSk7XG4gICAgICBiYWNrLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICBiYWNrLmxpbmVTdHlsZSgxMiwgMHgyNDNiNTIsIDEpO1xuICAgIGJhY2suYmVnaW5QYXRoKCk7XG4gICAgYmFjay5tb3ZlVG8ocGl2b3RYIC0gZHgsIHBpdm90WSAtIGR5KTtcbiAgICBiYWNrLmxpbmVUbyhwaXZvdFggKyBkeCwgcGl2b3RZICsgZHkpO1xuICAgIGJhY2suc3Ryb2tlUGF0aCgpO1xuXG4gICAgYmFjay5saW5lU3R5bGUoNiwgc25hcC5pc05ldFplcm8gPyAweDM0ZTg5ZSA6IDB4ZDlhNzRhLCAxKTtcbiAgICBiYWNrLmJlZ2luUGF0aCgpO1xuICAgIGJhY2subW92ZVRvKHBpdm90WCAtIGR4LCBwaXZvdFkgLSBkeSk7XG4gICAgYmFjay5saW5lVG8ocGl2b3RYICsgZHgsIHBpdm90WSArIGR5KTtcbiAgICBiYWNrLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEVuZC1jYXAgd2VpZ2h0cyBvbiBiYWxhbmNlIGJlYW1cbiAgICBiYWNrLmZpbGxTdHlsZSgweGZmYTk0MCwgMSk7XG4gICAgYmFjay5maWxsQ2lyY2xlKHBpdm90WCAtIGR4LCBwaXZvdFkgLSBkeSwgTC5jb21wYWN0ID8gNiA6IDgpO1xuICAgIGJhY2suZmlsbFN0eWxlKDB4MzRlODllLCAxKTtcbiAgICBiYWNrLmZpbGxDaXJjbGUocGl2b3RYICsgZHgsIHBpdm90WSArIGR5LCBMLmNvbXBhY3QgPyA2IDogOCk7XG5cbiAgICAvLyAtLS0gVFJBTlNMVUNFTlQgR0xBU1MgQkFUSFRVQiBCQUNLIFdBTEwgLS0tXG4gICAgYmFjay5maWxsU3R5bGUoMHgwOTFkMzAsIDAuNjIpO1xuICAgIGJhY2suZmlsbFJvdW5kZWRSZWN0KEwudHViWCwgTC50dWJZLCBMLnR1YlcsIEwudHViSCwgeyB0bDogNiwgdHI6IDYsIGJsOiAyMiwgYnI6IDIyIH0pO1xuXG4gICAgLy8gU3VidGxlIGludGVyaW9yIHZlcnRpY2FsIGdyaWQgdGlja3NcbiAgICBiYWNrLmxpbmVTdHlsZSgxLCAweDM4ZDlmNSwgMC4xMik7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGd4ID0gTC50dWJYICsgKEwudHViVyAqIGkpIC8gNDtcbiAgICAgIGJhY2suYmVnaW5QYXRoKCk7XG4gICAgICBiYWNrLm1vdmVUbyhneCwgTC50dWJZICsgMTApO1xuICAgICAgYmFjay5saW5lVG8oZ3gsIEwudHViWSArIEwudHViSCAtIDEyKTtcbiAgICAgIGJhY2suc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIC0tLSBBTklNQVRFRCBDT0xPUi1TSElGVElORyBXQVRFUiAtLS1cbiAgICBjb25zdCB3YXRlclkgPSB0aGlzLnRlbXBUb1koc25hcC53YXJtaW5nQyk7XG4gICAgY29uc3Qgd2MgPSB0aGlzLmdldFdhdGVyQ29sb3Ioc25hcC53YXJtaW5nQyk7XG4gICAgY29uc3QgaW5uZXJMZWZ0ID0gTC50dWJYICsgNTtcbiAgICBjb25zdCBpbm5lclJpZ2h0ID0gTC50dWJYICsgTC50dWJXIC0gNTtcbiAgICBjb25zdCBpbm5lckJvdCA9IEwudHViWSArIEwudHViSCAtIDU7XG5cbiAgICAvLyBCYWNrIHdhdmUgbGF5ZXJcbiAgICB3YXRlci5maWxsU3R5bGUod2MuaGlnaGxpZ2h0LCAwLjQyKTtcbiAgICB3YXRlci5iZWdpblBhdGgoKTtcbiAgICB3YXRlci5tb3ZlVG8oaW5uZXJMZWZ0LCBpbm5lckJvdCk7XG4gICAgY29uc3Qgd2F2ZUFtcCA9IDMuMiArIE1hdGgubWluKDQuNSwgTWF0aC5hYnMoc25hcC5uZXRGbG93R3QpICogMC4xMik7XG4gICAgY29uc3Qgc3RlcHMgPSAyNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3Qgd3ggPSBpbm5lckxlZnQgKyB0ICogKGlubmVyUmlnaHQgLSBpbm5lckxlZnQpO1xuICAgICAgY29uc3Qgd3kgPSB3YXRlclkgLSAyICsgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAzLjUgLSB0aGlzLmFuaW1UaW1lICogMy40KSAqIHdhdmVBbXA7XG4gICAgICB3YXRlci5saW5lVG8od3gsIHd5KTtcbiAgICB9XG4gICAgd2F0ZXIubGluZVRvKGlubmVyUmlnaHQsIGlubmVyQm90KTtcbiAgICB3YXRlci5jbG9zZVBhdGgoKTtcbiAgICB3YXRlci5maWxsUGF0aCgpO1xuXG4gICAgLy8gTWFpbiB3YXRlciBib2R5XG4gICAgd2F0ZXIuZmlsbFN0eWxlKHdjLm1haW4sIDAuNzgpO1xuICAgIHdhdGVyLmJlZ2luUGF0aCgpO1xuICAgIHdhdGVyLm1vdmVUbyhpbm5lckxlZnQsIGlubmVyQm90KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3Qgd3ggPSBpbm5lckxlZnQgKyB0ICogKGlubmVyUmlnaHQgLSBpbm5lckxlZnQpO1xuICAgICAgY29uc3Qgd3kgPSB3YXRlclkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDQuMCArIHRoaXMuYW5pbVRpbWUgKiA0LjIpICogd2F2ZUFtcDtcbiAgICAgIHdhdGVyLmxpbmVUbyh3eCwgd3kpO1xuICAgIH1cbiAgICB3YXRlci5saW5lVG8oaW5uZXJSaWdodCwgaW5uZXJCb3QpO1xuICAgIHdhdGVyLmNsb3NlUGF0aCgpO1xuICAgIHdhdGVyLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBDcmlzcCBicmlnaHQgbWVuaXNjdXMgc3VyZmFjZSBsaW5lXG4gICAgd2F0ZXIubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuNjIpO1xuICAgIHdhdGVyLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB3eCA9IGlubmVyTGVmdCArIHQgKiAoaW5uZXJSaWdodCAtIGlubmVyTGVmdCk7XG4gICAgICBjb25zdCB3eSA9IHdhdGVyWSArIE1hdGguc2luKHQgKiBNYXRoLlBJICogNC4wICsgdGhpcy5hbmltVGltZSAqIDQuMikgKiB3YXZlQW1wO1xuICAgICAgaWYgKGkgPT09IDApIHdhdGVyLm1vdmVUbyh3eCwgd3kpO1xuICAgICAgZWxzZSB3YXRlci5saW5lVG8od3gsIHd5KTtcbiAgICB9XG4gICAgd2F0ZXIuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRHJhdyBwYXJ0aWNsZXMgKGJ1YmJsZXMsIHN0ZWFtLCBvdmVyZmxvdyBzcGlsbHMpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBmYWRlID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdidWJibGUnKSB7XG4gICAgICAgIHdhdGVyLmxpbmVTdHlsZSgxLjQsIDB4ZmZmZmZmLCBwLmFscGhhICogZmFkZSk7XG4gICAgICAgIHdhdGVyLnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5yKTtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnc3RlYW0nKSB7XG4gICAgICAgIGZyb250LmZpbGxTdHlsZSgweGZmZDJiOCwgcC5hbHBoYSAqIGZhZGUpO1xuICAgICAgICBmcm9udC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnIgKiAoMSArICgxIC0gZmFkZSkgKiAwLjYpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZyb250LmZpbGxTdHlsZSgweGZmNDc0NywgcC5hbHBoYSAqIGZhZGUpO1xuICAgICAgICBmcm9udC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIC0tLSBFVENIRUQgVEVNUEVSQVRVUkUgUklNIExJTkVTIC0tLVxuICAgIGNvbnN0IHJpbXMgPSBbXG4gICAgICB7IHRlbXA6IDIuNSwgY29sb3I6IDB4ZmY1NDU0LCBhbHBoYTogMC45NSwgZGFzaGVkOiBmYWxzZSB9LFxuICAgICAgeyB0ZW1wOiAyLjAsIGNvbG9yOiAweGZmOTQ0ZCwgYWxwaGE6IDAuODUsIGRhc2hlZDogdHJ1ZSB9LFxuICAgICAgeyB0ZW1wOiAxLjUsIGNvbG9yOiAweGZmZDE2NiwgYWxwaGE6IDAuODUsIGRhc2hlZDogdHJ1ZSB9LFxuICAgICAgeyB0ZW1wOiAxLjAsIGNvbG9yOiAweDdlZThmYSwgYWxwaGE6IDAuNDUsIGRhc2hlZDogdHJ1ZSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCByaW0gb2Ygcmltcykge1xuICAgICAgY29uc3QgcnkgPSB0aGlzLnRlbXBUb1kocmltLnRlbXApO1xuICAgICAgY29uc3QgZmxhc2ggPSByaW0udGVtcCA9PT0gMi41ICYmIHNuYXAud2FybWluZ0MgPj0gMi4wID8gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogOSkgOiAxO1xuICAgICAgZnJvbnQubGluZVN0eWxlKHJpbS50ZW1wID09PSAyLjUgPyAyLjUgOiAxLjUsIHJpbS5jb2xvciwgcmltLmFscGhhICogZmxhc2gpO1xuICAgICAgaWYgKHJpbS5kYXNoZWQpIHtcbiAgICAgICAgZm9yIChsZXQgeCA9IEwudHViWCArIDg7IHggPCBMLnR1YlggKyBMLnR1YlcgLSA4OyB4ICs9IDE0KSB7XG4gICAgICAgICAgZnJvbnQuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZnJvbnQubW92ZVRvKHgsIHJ5KTtcbiAgICAgICAgICBmcm9udC5saW5lVG8oTWF0aC5taW4oeCArIDgsIEwudHViWCArIEwudHViVyAtIDgpLCByeSk7XG4gICAgICAgICAgZnJvbnQuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmcm9udC5iZWdpblBhdGgoKTtcbiAgICAgICAgZnJvbnQubW92ZVRvKEwudHViWCArIDIsIHJ5KTtcbiAgICAgICAgZnJvbnQubGluZVRvKEwudHViWCArIEwudHViVyAtIDIsIHJ5KTtcbiAgICAgICAgZnJvbnQuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIC0tLSBUUkFOU0xVQ0VOVCBHTEFTUyBCQVRIVFVCIEZST05UIFJJTSAmIFJFRkxFQ1RJT05TIC0tLVxuICAgIGZyb250LmxpbmVTdHlsZSg0LCAweDhiZTlmZiwgMC44Mik7XG4gICAgZnJvbnQuc3Ryb2tlUm91bmRlZFJlY3QoTC50dWJYLCBMLnR1YlksIEwudHViVywgTC50dWJILCB7IHRsOiA2LCB0cjogNiwgYmw6IDIyLCBicjogMjIgfSk7XG5cbiAgICAvLyBUb3AgZmxhcmVkIGJhdGh0dWIgbGlwXG4gICAgZnJvbnQubGluZVN0eWxlKDUsIDB4YjhmM2ZmLCAwLjkpO1xuICAgIGZyb250LmJlZ2luUGF0aCgpO1xuICAgIGZyb250Lm1vdmVUbyhMLnR1YlggLSAxMCwgTC50dWJZKTtcbiAgICBmcm9udC5saW5lVG8oTC50dWJYICsgTC50dWJXICsgMTAsIEwudHViWSk7XG4gICAgZnJvbnQuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRGlhZ29uYWwgZ2xhc3Mgc3BlY3VsYXIgaGlnaGxpZ2h0XG4gICAgZnJvbnQuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjA4KTtcbiAgICBmcm9udC5maWxsUm91bmRlZFJlY3QoTC50dWJYICsgMTIsIEwudHViWSArIDEyLCAxNCwgTC50dWJIIC0gMzYsIDcpO1xuXG4gICAgLy8gUG9zaXRpb24gTmV0IFplcm8gcGlsbCByaWdodCBvdmVyIHRoZSB3YXRlciBsaW5lIHdoZW4gYmFsYW5jZWRcbiAgICBpZiAoc25hcC5pc05ldFplcm8pIHtcbiAgICAgIHRoaXMubGFiZWxOZXRaZXJvLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmxhYmVsTmV0WmVyby5zZXRQb3NpdGlvbihMLmN4LCBQaGFzZXIuTWF0aC5DbGFtcCh3YXRlclkgLSAxOCwgTC50dWJZICsgMjQsIEwudHViWSArIEwudHViSCAtIDI4KSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFiZWxOZXRaZXJvLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhdWdlcyhzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nYXVnZUdmeDtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZmxhc2hGYXN0ID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEwKTtcbiAgICBjb25zdCBmbGFzaFNsb3cgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNSk7XG5cbiAgICAvLyAtLS0gTEVGVCBHQVVHRTogTkVUIEZMT1cgLS0tXG4gICAgY29uc3QgbmV0RGFuZ2VyID0gc25hcC5uZXRGbG93R3QgPiAxMjtcbiAgICBjb25zdCBuZXRXYXJuID0gc25hcC5uZXRGbG93R3QgPiAxLjUgJiYgc25hcC5uZXRGbG93R3QgPD0gMTI7XG4gICAgY29uc3QgbmV0TGVkQ29sb3IgPSBzbmFwLmlzTmV0WmVybyB8fCBzbmFwLmlzTmV0TmVnYXRpdmUgPyAweDM0ZTg5ZSA6IG5ldERhbmdlciA/IDB4ZmY0NzQ3IDogMHhmZmIyMzg7XG4gICAgY29uc3QgbmV0TGVkQWxwaGEgPSBuZXREYW5nZXIgPyAwLjM1ICsgMC42NSAqIGZsYXNoRmFzdCA6IG5ldFdhcm4gPyAwLjY1ICsgMC4zNSAqIGZsYXNoU2xvdyA6IDEuMDtcblxuICAgIHRoaXMuZHJhd1NpbmdsZURpYWwoXG4gICAgICBnLFxuICAgICAgTC5sZWZ0R2F1Z2VYLFxuICAgICAgTC5nYXVnZVksXG4gICAgICBMLmdhdWdlUmFkaXVzLFxuICAgICAgdGhpcy5uZXROZWVkbGVBbmdsZSxcbiAgICAgIFtcbiAgICAgICAgeyBzdGFydDogLTIuMjUsIGVuZDogLTEuMzUsIGNvbG9yOiAweDM0ZTg5ZSB9LCAvLyBOZXQgTmVnYXRpdmUgLyBOZXQgWmVybyB6b25lXG4gICAgICAgIHsgc3RhcnQ6IC0xLjM1LCBlbmQ6IC0wLjMsIGNvbG9yOiAweGZmYjIzOCB9LCAgLy8gRmlsbGluZyBjYXV0aW9uXG4gICAgICAgIHsgc3RhcnQ6IC0wLjMsIGVuZDogMC43NSwgY29sb3I6IDB4ZmY0NzQ3IH0sICAgLy8gUmFwaWQgZmlsbGluZyBkYW5nZXJcbiAgICAgIF0sXG4gICAgICBuZXRMZWRDb2xvcixcbiAgICAgIG5ldExlZEFscGhhXG4gICAgKTtcblxuICAgIC8vIC0tLSBSSUdIVCBHQVVHRTogV0FSTUlORyBMRVZFTCAtLS1cbiAgICBjb25zdCB3YXJtRGFuZ2VyID0gc25hcC53YXJtaW5nQyA+PSAxLjg1O1xuICAgIGNvbnN0IHdhcm1XYXJuID0gc25hcC53YXJtaW5nQyA+PSAxLjQ1ICYmIHNuYXAud2FybWluZ0MgPCAxLjg1O1xuICAgIGNvbnN0IHdhcm1MZWRDb2xvciA9IHdhcm1EYW5nZXIgPyAweGZmM2IzMCA6IHdhcm1XYXJuID8gMHhmZmE2MmIgOiAweDM4ZDlmNTtcbiAgICBjb25zdCB3YXJtTGVkQWxwaGEgPSB3YXJtRGFuZ2VyID8gMC4zICsgMC43ICogZmxhc2hGYXN0IDogd2FybVdhcm4gPyAwLjU1ICsgMC40NSAqIGZsYXNoU2xvdyA6IDEuMDtcblxuICAgIHRoaXMuZHJhd1NpbmdsZURpYWwoXG4gICAgICBnLFxuICAgICAgTC5yaWdodEdhdWdlWCxcbiAgICAgIEwuZ2F1Z2VZLFxuICAgICAgTC5nYXVnZVJhZGl1cyxcbiAgICAgIHRoaXMud2FybU5lZWRsZUFuZ2xlLFxuICAgICAgW1xuICAgICAgICB7IHN0YXJ0OiAtMi4yNSwgZW5kOiAtMS4wNSwgY29sb3I6IDB4MzhkOWY1IH0sIC8vIDwgMS41XHUwMEIwQyBzYWZlXG4gICAgICAgIHsgc3RhcnQ6IC0xLjA1LCBlbmQ6IC0wLjE1LCBjb2xvcjogMHhmZmIyMzggfSwgLy8gMS41XHUwMEIwQyAtIDIuMFx1MDBCMEMgd2FyblxuICAgICAgICB7IHN0YXJ0OiAtMC4xNSwgZW5kOiAwLjc1LCBjb2xvcjogMHhmZjNiMzAgfSwgIC8vID4gMi4wXHUwMEIwQyBkYW5nZXJcbiAgICAgIF0sXG4gICAgICB3YXJtTGVkQ29sb3IsXG4gICAgICB3YXJtTGVkQWxwaGFcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2luZ2xlRGlhbChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgbmVlZGxlQW5nbGU6IG51bWJlcixcbiAgICB6b25lczogQXJyYXk8eyBzdGFydDogbnVtYmVyOyBlbmQ6IG51bWJlcjsgY29sb3I6IG51bWJlciB9PixcbiAgICBsZWRDb2xvcjogbnVtYmVyLFxuICAgIGxlZEFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gT3V0ZXIgYmV6ZWxcbiAgICBnLmZpbGxTdHlsZSgweDBhMWMyZSwgMC45KTtcbiAgICBnLmZpbGxDaXJjbGUoeCwgeSwgcik7XG4gICAgZy5saW5lU3R5bGUoMywgMHg0Yjc3OTksIDAuOSk7XG4gICAgZy5zdHJva2VDaXJjbGUoeCwgeSwgcik7XG5cbiAgICAvLyBDb2xvcmVkIGFyYyB6b25lc1xuICAgIGNvbnN0IGFyY1IgPSByICogMC43ODtcbiAgICBmb3IgKGNvbnN0IHogb2Ygem9uZXMpIHtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDQsIHIgKiAwLjEzKSwgei5jb2xvciwgMC44Mik7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoeCwgeSwgYXJjUiwgei5zdGFydCAtIE1hdGguUEkgLyAyLCB6LmVuZCAtIE1hdGguUEkgLyAyLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBUaWNrIG1hcmtzXG4gICAgZy5saW5lU3R5bGUoMS41LCAweGQ4ZWZmYSwgMC41NSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gODsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gLTIuMjUgKyAoaSAvIDgpICogMy4wIC0gTWF0aC5QSSAvIDI7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCArIE1hdGguY29zKGEpICogKHIgKiAwLjYyKSwgeSArIE1hdGguc2luKGEpICogKHIgKiAwLjYyKSk7XG4gICAgICBnLmxpbmVUbyh4ICsgTWF0aC5jb3MoYSkgKiAociAqIDAuODYpLCB5ICsgTWF0aC5zaW4oYSkgKiAociAqIDAuODYpKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIE5lb24gaW5kaWNhdG9yIExFRCBhdCB0b3Agb2YgZGlhbFxuICAgIGNvbnN0IGxlZFkgPSB5IC0gciAqIDAuNDI7XG4gICAgZy5maWxsU3R5bGUobGVkQ29sb3IsIGxlZEFscGhhICogMC4zNSk7XG4gICAgZy5maWxsQ2lyY2xlKHgsIGxlZFksIHIgKiAwLjIyKTtcbiAgICBnLmZpbGxTdHlsZShsZWRDb2xvciwgbGVkQWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4LCBsZWRZLCByICogMC4xMSk7XG5cbiAgICAvLyBCb3VuY2luZyBuZWVkbGVcbiAgICBjb25zdCBuYSA9IG5lZWRsZUFuZ2xlIC0gTWF0aC5QSSAvIDI7XG4gICAgY29uc3QgbnggPSB4ICsgTWF0aC5jb3MobmEpICogKHIgKiAwLjcyKTtcbiAgICBjb25zdCBueSA9IHkgKyBNYXRoLnNpbihuYSkgKiAociAqIDAuNzIpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjk2KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgsIHkpO1xuICAgIGcubGluZVRvKG54LCBueSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDZW50ZXIgaHViIHBpblxuICAgIGcuZmlsbFN0eWxlKDB4ZDlhNzRhLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoeCwgeSwgTWF0aC5tYXgoNCwgciAqIDAuMTEpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHluYW1pY0xhYmVscyhzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhYmVsRmF1Y2V0LnNldFRleHQoYEZBVUNFVCBJTkZMT1dcXG4rJHtzbmFwLmluZmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyYCk7XG4gICAgdGhpcy5sYWJlbERyYWluLnNldFRleHQoYENBUkJPTiBEUkFJTlxcbi0ke3NuYXAub3V0Zmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyYCk7XG4gICAgdGhpcy5sYWJlbE9jZWFuRHJhaW4uc2V0VGV4dChgT2NlYW5zOiAke3NuYXAub2NlYW5EcmFpbkd0LnRvRml4ZWQoMSl9IEd0L3lyYCk7XG5cbiAgICBjb25zdCBzaWduID0gc25hcC5uZXRGbG93R3QgPiAwID8gJysnIDogJyc7XG4gICAgdGhpcy5sYWJlbExlZnRHYXVnZVZhbC5zZXRUZXh0KGAke3NpZ259JHtzbmFwLm5ldEZsb3dHdC50b0ZpeGVkKDEpfSBHdC95cmApO1xuICAgIHRoaXMubGFiZWxMZWZ0R2F1Z2VWYWwuc2V0Q29sb3IoXG4gICAgICBzbmFwLmlzTmV0WmVybyB8fCBzbmFwLmlzTmV0TmVnYXRpdmUgPyAnIzM0ZTg5ZScgOiBzbmFwLm5ldEZsb3dHdCA+IDEyID8gJyNmZjU0NTQnIDogJyNmZmIyMzgnXG4gICAgKTtcblxuICAgIHRoaXMubGFiZWxSaWdodEdhdWdlVmFsLnNldFRleHQoYCR7c25hcC53YXJtaW5nQy50b0ZpeGVkKDIpfVx1MDBCMENgKTtcbiAgICB0aGlzLmxhYmVsUmlnaHRHYXVnZVZhbC5zZXRDb2xvcihcbiAgICAgIHNuYXAud2FybWluZ0MgPj0gMS44NSA/ICcjZmY1NDU0JyA6IHNuYXAud2FybWluZ0MgPj0gMS40NSA/ICcjZmZiMjM4JyA6ICcjMzhkOWY1J1xuICAgICk7XG5cbiAgICBpZiAoc25hcC5pc05ldFplcm8pIHtcbiAgICAgIHRoaXMubGFiZWxGdWxjcnVtU3RhdHVzLnNldFRleHQoJ0JBTEFOQ0VEIFx1MjAyMiBORVQgWkVSTyAoTEVWRUwgSEVMRCknKTtcbiAgICAgIHRoaXMubGFiZWxGdWxjcnVtU3RhdHVzLnNldENvbG9yKCcjMzRlODllJyk7XG4gICAgfSBlbHNlIGlmIChzbmFwLmlzTmV0TmVnYXRpdmUpIHtcbiAgICAgIHRoaXMubGFiZWxGdWxjcnVtU3RhdHVzLnNldFRleHQoYERSQUlOSU5HICgke3NuYXAubmV0Rmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyKWApO1xuICAgICAgdGhpcy5sYWJlbEZ1bGNydW1TdGF0dXMuc2V0Q29sb3IoJyM2NmY3ZmYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJlbEZ1bGNydW1TdGF0dXMuc2V0VGV4dChgRklMTElORyAoKyR7c25hcC5uZXRGbG93R3QudG9GaXhlZCgxKX0gR3QveXIpYCk7XG4gICAgICB0aGlzLmxhYmVsRnVsY3J1bVN0YXR1cy5zZXRDb2xvcihzbmFwLm5ldEZsb3dHdCA+IDEyID8gJyNmZjZiNmInIDogJyNmZmJlNmInKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgQ3Jpc2lzRXZlbnQsIFRlY2hHcmFudCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0YWc6ICdUdXRvcmlhbCAxIG9mIDQgXHUyMDIyIFRoZSBCYXRodHViJyxcbiAgICB0aXRsZTogXCJFYXJ0aCdzIEF0bW9zcGhlcmUgSXMgTGlrZSBhIEJhdGh0dWJcIixcbiAgICBib2R5OiAnVGhlIHdhdGVyIGxldmVsIGluIHRoZSBjZW50ZXIgdHViIHJlcHJlc2VudHMgdG90YWwgY2FyYm9uIHRyYXBwZWQgaW4gb3VyIGF0bW9zcGhlcmUgXHUyMDE0IGFuZCBnbG9iYWwgd2FybWluZyBpbiBcdTAwQjBDIGFib3ZlIHByZS1pbmR1c3RyaWFsIHRpbWVzLiBXZSBzdGFydCBpbiAyMDI1IGF0IDEuMTVcdTAwQjBDLicsXG4gICAgY2FsbG91dDogJzxzdHJvbmc+WW91ciBHb2FsOjwvc3Ryb25nPiBLZWVwIHRoZSB3YXRlciBiZWxvdyB0aGUgPHN0cm9uZz4xLjVcdTAwQjBDPC9zdHJvbmc+IChvciA8c3Ryb25nPjIuMFx1MDBCMEM8L3N0cm9uZz4pIHdhcm5pbmcgcmltcyB0aHJvdWdoIHRoZSB5ZWFyIDIxMDAuIElmIGl0IG92ZXJmbG93cyB0aGUgPHN0cm9uZz4yLjVcdTAwQjBDPC9zdHJvbmc+IHJpbSwgdGhlIGNsaW1hdGUgc3lzdGVtIHRpcHMhJyxcbiAgICBoaWdobGlnaHQ6ICdiYXRodHViJyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1R1dG9yaWFsIDIgb2YgNCBcdTIwMjIgVGhlIEZhdWNldCcsXG4gICAgdGl0bGU6ICdBbm51YWwgRW1pc3Npb25zID0gVGhlIEZhdWNldCcsXG4gICAgYm9keTogJ09uIHRoZSB0b3AtbGVmdCwgQ29hbCAmIFBvd2VyLCBTdGVlbCAmIENlbWVudCwgYW5kIFRyYW5zcG9ydCBwb3VyIGNhcmJvbiAobWVhc3VyZWQgaW4gZ2lnYXRvbnMgb2YgQ09cdTIwODIgcGVyIHllYXIpIGludG8gdGhlIHR1Yi4gVXNlIFBvbGljeSBCdWRnZXQgY3JlZGl0cyBvbiB0aGUgYm90dG9tLWxlZnQgdG8gZGlhbCB0aGVzZSBmYXVjZXRzIGRvd24uJyxcbiAgICBjYWxsb3V0OiAnPHN0cm9uZz5UaXA6PC9zdHJvbmc+IFBvbGljeSBCdWRnZXQgcmVmaWxscyBhdXRvbWF0aWNhbGx5IGV2ZXJ5IHllYXIgKCsxMiBDcmVkaXRzL3lyKS4gQ3V0dGluZyBlbWlzc2lvbnMgZWFybHkga2VlcHMgdGhlIHdhdGVyIGZyb20gY2xpbWJpbmcgZmFzdCEnLFxuICAgIGhpZ2hsaWdodDogJ2ZhdWNldCcsXG4gIH0sXG4gIHtcbiAgICB0YWc6ICdUdXRvcmlhbCAzIG9mIDQgXHUyMDIyIFRoZSBEcmFpbicsXG4gICAgdGl0bGU6ICdOYXR1cmUgJiBUZWNoIFNpbmtzID0gVGhlIERyYWluJyxcbiAgICBib2R5OiAnT24gdGhlIGJvdHRvbS1yaWdodCwgb2NlYW5zIGFuZCBmb3Jlc3RzIG5hdHVyYWxseSBkcmFpbiBjYXJib24gb3V0IG9mIHRoZSBhaXIuIFlvdSBjYW4gZXhwYW5kIFJlZm9yZXN0YXRpb24gYW5kIGJ1aWxkIERpcmVjdCBBaXIgQ2FwdHVyZSAoREFDKSBtYWNoaW5lcyB0byB3aWRlbiB0aGUgZHJhaW4uJyxcbiAgICBjYWxsb3V0OiAnPHN0cm9uZz5XYXRjaCBPdXQ6PC9zdHJvbmc+IE5hdHVyYWwgc2lua3Mgd29yayBoYXJkLCBidXQgdGhleSBjYW5ub3QgZHJhaW4gZXZlcnl0aGluZyBhbG9uZSBcdTIwMTQgeW91IG11c3QgdHVybiBkb3duIHRoZSBmYXVjZXQgQU5EIHdpZGVuIHRoZSBkcmFpbiB0b2dldGhlci4nLFxuICAgIGhpZ2hsaWdodDogJ2RyYWluJyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1R1dG9yaWFsIDQgb2YgNCBcdTIwMjIgTmV0IFplcm8nLFxuICAgIHRpdGxlOiAnV2hhdCBcIk5ldCBaZXJvXCIgUmVhbGx5IE1lYW5zJyxcbiAgICBib2R5OiAnV2F0Y2ggdGhlIGJhbGFuY2UgZnVsY3J1bSB1bmRlcm5lYXRoIHRoZSB0dWIhIFdoZW4gRmF1Y2V0IEluZmxvdyBlcXVhbHMgRHJhaW4gT3V0ZmxvdywgdGhlIHNjYWxlIGxldmVscyBmbGF0IGF0IE5ldCBaZXJvIFx1MjAxNCBhbmQgdGhlIHdhdGVyIHN0b3BzIHJpc2luZy4nLFxuICAgIGNhbGxvdXQ6ICc8c3Ryb25nPktleSBTY2llbmNlIEluc2lnaHQ6PC9zdHJvbmc+IFJlYWNoaW5nIE5ldCBaZXJvIGRvZXMgPGVtPm5vdDwvZW0+IGVtcHR5IHRoZSB0dWIgaW1tZWRpYXRlbHkgXHUyMDE0IGl0IGhvbGRzIHRoZSB3YXRlciBzdGVhZHkhIFRvIGFjdHVhbGx5IGxvd2VyIHdhcm1pbmcsIERyYWluIG11c3QgYmUgYmlnZ2VyIHRoYW4gRmF1Y2V0IChOZXQgTmVnYXRpdmUpLicsXG4gICAgaGlnaGxpZ2h0OiAnZnVsY3J1bScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGNhcmJvbl9idWRnZXQ6IHtcbiAgICBpZDogJ2NhcmJvbl9idWRnZXQnLFxuICAgIHRlcm06ICdDYXJib24gQnVkZ2V0JyxcbiAgICB0YWc6ICdDbGltYXRlIENvbmNlcHQgVW5sb2NrZWQnLFxuICAgIGV4cGxhbmF0aW9uOiAnVGhpbmsgb2YgdGhlIHNwYWNlIGJldHdlZW4gdGhlIGN1cnJlbnQgd2F0ZXIgbGV2ZWwgYW5kIHRoZSAxLjVcdTAwQjBDIHJpbSBhcyB5b3VyIHJlbWFpbmluZyBcIkNhcmJvbiBCdWRnZXRcIiBcdTIwMTQgdGhlIHRvdGFsIGFtb3VudCBvZiBleHRyYSBDT1x1MjA4MiBFYXJ0aCBjYW4gYWJzb3JiIGJlZm9yZSBjcm9zc2luZyB0aGF0IHdhcm1pbmcgbGluZS4nLFxuICAgIHJlYWxXb3JsZDogJ0NsaW1hdGUgc2NpZW50aXN0cyBjYWxjdWxhdGUgZ2xvYmFsIGNhcmJvbiBidWRnZXRzIHRvIGhlbHAgY291bnRyaWVzIHBsYW4gaG93IHF1aWNrbHkgcG93ZXIgZ3JpZHMsIGZhY3RvcmllcywgYW5kIHZlaGljbGVzIG5lZWQgdG8gc3dpdGNoIHRvIGNsZWFuIGVuZXJneS4nLFxuICB9LFxuICBuZXRfemVybzoge1xuICAgIGlkOiAnbmV0X3plcm8nLFxuICAgIHRlcm06ICdOZXQgWmVybyBCYWxhbmNlJyxcbiAgICB0YWc6ICdNaWxlc3RvbmUgQ29uY2VwdCBVbmxvY2tlZCcsXG4gICAgZXhwbGFuYXRpb246ICdZb3UgYmFsYW5jZWQgdGhlIHNjYWxlISBcIk5ldCBaZXJvXCIgbWVhbnMgdGhlIGNhcmJvbiBwb3VyaW5nIGluIGZyb20gdGhlIGZhdWNldCBlcXVhbHMgdGhlIGNhcmJvbiBsZWF2aW5nIHRocm91Z2ggdGhlIGRyYWluLiBOb3RpY2UgaG93IHRoZSB3YXRlciBzdG9wcyByaXNpbmcgXHUyMDE0IGl0IHN0YXlzIGF0IGl0cyBjdXJyZW50IGhlaWdodCByYXRoZXIgdGhhbiBkcm9wcGluZyByaWdodCBhd2F5LicsXG4gICAgcmVhbFdvcmxkOiAnSW4gcmVhbCBsaWZlLCByZWFjaGluZyBnbG9iYWwgTmV0IFplcm8gc3RhYmlsaXplcyBFYXJ0aFxcJ3MgdGVtcGVyYXR1cmUuIFRoYXQgaXMgd2h5IGV2ZXJ5IHRlbnRoIG9mIGEgZGVncmVlIHdlIGF2b2lkIEJFRk9SRSByZWFjaGluZyBOZXQgWmVybyBtYXR0ZXJzIHNvIG11Y2ghJyxcbiAgfSxcbiAgZGFjX3RlY2g6IHtcbiAgICBpZDogJ2RhY190ZWNoJyxcbiAgICB0ZXJtOiAnRGlyZWN0IEFpciBDYXB0dXJlIChEQUMpJyxcbiAgICB0YWc6ICdDbGVhbiBUZWNoIENvbmNlcHQgVW5sb2NrZWQnLFxuICAgIGV4cGxhbmF0aW9uOiAnRGlyZWN0IEFpciBDYXB0dXJlIHVzZXMgZ2lhbnQgZmFucyBhbmQgY2hlbWljYWwgZmlsdGVycyB0byBwdWxsIENPXHUyMDgyIHN0cmFpZ2h0IG91dCBvZiB0aGUgb3BlbiBhaXIgYW5kIGxvY2sgaXQgc2FmZWx5IHVuZGVyZ3JvdW5kIGluIHJvY2sgZm9ybWF0aW9ucy4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwgREFDIGZhY2lsaXRpZXMgYWxyZWFkeSBvcGVyYXRlIGluIHBsYWNlcyBsaWtlIEljZWxhbmQgYW5kIHRoZSBVLlMuIFRoZXkgYXJlIHBvd2VyZnVsIGhlbHBlcnMgZm9yIGhhcmQtdG8tY3V0IHNlY3RvcnMsIHRob3VnaCBjdXR0aW5nIGZvc3NpbCBmdWVscyBkaXJlY3RseSBpcyBzdGlsbCBtdWNoIGNoZWFwZXIgcGVyIHRvbi4nLFxuICB9LFxuICBmZWVkYmFja19sb29wOiB7XG4gICAgaWQ6ICdmZWVkYmFja19sb29wJyxcbiAgICB0ZXJtOiAnQ2xpbWF0ZSBGZWVkYmFjayBMb29wcycsXG4gICAgdGFnOiAnRWFydGggU3lzdGVtcyBDb25jZXB0IFVubG9ja2VkJyxcbiAgICBleHBsYW5hdGlvbjogJ1doZW4gdGhlIHBsYW5ldCBnZXRzIGhvdHRlciwgbmF0dXJhbCBzeXN0ZW1zIGNhbiByZWFjdCBpbiB3YXlzIHRoYXQgYWRkIGV2ZW4gbW9yZSB3YXJtaW5nIFx1MjAxNCBsaWtlIGhvdHRlciBzdW1tZXJzIHNwYXJraW5nIG1lZ2FmaXJlcyB0aGF0IHNocmluayBmb3Jlc3QgZHJhaW5zLCBvciB3YXJtIG9jZWFucyBhYnNvcmJpbmcgbGVzcyBDT1x1MjA4Mi4nLFxuICAgIHJlYWxXb3JsZDogJ1NjaWVudGlzdHMgY2FsbCB0aGVzZSBcImFtcGxpZnlpbmcgZmVlZGJhY2tzLlwiIEtlZXBpbmcgd2FybWluZyBjbG9zZXIgdG8gMS41XHUwMEIwQyBoZWxwcyBwcmV2ZW50IHRoZXNlIGNoYWluIHJlYWN0aW9ucyBmcm9tIG1ha2luZyB0aGUgYmF0aHR1YiBoYXJkZXIgdG8gY29udHJvbC4nLFxuICB9LFxuICBuZXRfbmVnYXRpdmU6IHtcbiAgICBpZDogJ25ldF9uZWdhdGl2ZScsXG4gICAgdGVybTogJ05ldCBOZWdhdGl2ZSAoRHJhd2Rvd24pJyxcbiAgICB0YWc6ICdBZHZhbmNlZCBDb25jZXB0IFVubG9ja2VkJyxcbiAgICBleHBsYW5hdGlvbjogJ1lvdXIgZHJhaW4gaXMgbm93IHB1bGxpbmcgb3V0IE1PUkUgY2FyYm9uIGVhY2ggeWVhciB0aGFuIHRoZSBmYXVjZXQgaXMgcG91cmluZyBpbiEgVGhlIGJhbGFuY2UgYmVhbSB0aWx0cyByaWdodCBhbmQgdGhlIGJhdGh0dWIgd2F0ZXIgc2xvd2x5IGJlZ2lucyB0byBkcm9wLicsXG4gICAgcmVhbFdvcmxkOiAnQ29tYmluaW5nIG5lYXItemVybyBmb3NzaWwgZW1pc3Npb25zIHdpdGggaGVhbHRoeSBmb3Jlc3RzIGFuZCBjYXJib24gcmVtb3ZhbCBpcyB0aGUgb25seSB3YXkgaHVtYW5pdHkgY2FuIGdyYWR1YWxseSBjb29sIHRoZSBwbGFuZXQgYmFjayBkb3duIGFmdGVyIHdhcm1pbmcgcGVha3MuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX0dSQU5UUzogVGVjaEdyYW50W10gPSBbXG4gIHtcbiAgICBpZDogJ3NtYXJ0X2dyaWQnLFxuICAgIHRpdGxlOiAnU21hcnQgR3JpZCAmIEJhdHRlcnkgU3RvcmFnZScsXG4gICAgc3VtbWFyeTogJ1Blcm1hbmVudGx5IGN1dHMgQ29hbCAmIFBvd2VyIGVtaXNzaW9ucyBieSAyNSUgYW5kIHJlZHVjZXMgZnV0dXJlIENvYWwgY3V0IGNvc3QuJyxcbiAgICByZWFsV29ybGROb3RlOiAnVXRpbGl0eS1zY2FsZSBiYXR0ZXJpZXMgc3RvcmUgZGF5dGltZSBzb2xhciBhbmQgd2luZCBwb3dlciBmb3IgbmlnaHR0aW1lIHVzZSwgcmV0aXJpbmcgY29hbCBwZWFrZXIgcGxhbnRzLicsXG4gICAgdW5sb2NrZWQ6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmVlbl9zdGVlbCcsXG4gICAgdGl0bGU6ICdHcmVlbiBIeWRyb2dlbiBTdGVlbCAmIExvdy1DYXJib24gQ2VtZW50JyxcbiAgICBzdW1tYXJ5OiAnUGVybWFuZW50bHkgY3V0cyBTdGVlbCAmIENlbWVudCBlbWlzc2lvbnMgYnkgMzAlLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlcGxhY2luZyBjb2FsIGJsYXN0IGZ1cm5hY2VzIHdpdGggY2xlYW4gaHlkcm9nZW4gYW5kIGVsZWN0cmljIGFyYyBmdXJuYWNlcyBkZWNhcmJvbml6ZXMgaGVhdnkgY29uc3RydWN0aW9uLicsXG4gICAgdW5sb2NrZWQ6IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldl9yYWlsJyxcbiAgICB0aXRsZTogJ0VsZWN0cmljIFZlaGljbGVzICYgSGlnaC1TcGVlZCBSYWlsJyxcbiAgICBzdW1tYXJ5OiAnUGVybWFuZW50bHkgY3V0cyBUcmFuc3BvcnQgZW1pc3Npb25zIGJ5IDMwJS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdFbGVjdHJpZnlpbmcgY2FycywgYnVzZXMsIGZyZWlnaHQgdHJ1Y2tzLCBhbmQgdHJhaW5zIHR1cm5zIG9pbCBleGhhdXN0IGludG8gY2xlYW4gZ3JpZC1wb3dlcmVkIHRyYXZlbC4nLFxuICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VwZXJfZm9yZXN0JyxcbiAgICB0aXRsZTogJ0Jpb2NoYXIgJiBSZXNpbGllbnQgUmVmb3Jlc3RhdGlvbicsXG4gICAgc3VtbWFyeTogJ1Blcm1hbmVudGx5IGJvb3N0cyBSZWZvcmVzdGF0aW9uIGRyYWluIGNhcGFjaXR5IGJ5ICs1MCUuJyxcbiAgICByZWFsV29ybGROb3RlOiAnTWl4aW5nIG5hdGl2ZSB0cmVlIHBsYW50aW5nIHdpdGggc29pbCBiaW9jaGFyIGxvY2tzIGNhcmJvbiBpbiB0aGUgZ3JvdW5kIGZvciBjZW50dXJpZXMgYW5kIGJvb3N0cyBkcm91Z2h0IHJlc2lzdGFuY2UuJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vZHVsYXJfZGFjJyxcbiAgICB0aXRsZTogJ01vZHVsYXIgRGlyZWN0IEFpciBDYXB0dXJlIEZhbnMnLFxuICAgIHN1bW1hcnk6ICdQZXJtYW5lbnRseSBib29zdHMgRGlyZWN0IEFpciBDYXB0dXJlIGRyYWluIGJ5ICs1MCUgYW5kIGxvd2VycyBleHBhbnNpb24gY29zdC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdNYXNzLXByb2R1Y2VkIG1vZHVsYXIgY2FwdHVyZSB1bml0cyBwb3dlcmVkIGJ5IGdlb3RoZXJtYWwgb3Igc29sYXIgZW5lcmd5IGRyaXZlIGRvd24gdGhlIGNvc3Qgb2YgcmVtb3ZpbmcgQ09cdTIwODIuJyxcbiAgICB1bmxvY2tlZDogZmFsc2UsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ1JJU0lTX0VWRU5UUzogQ3Jpc2lzRXZlbnRbXSA9IFtcbiAge1xuICAgIGlkOiAnd2lsZGZpcmVfc3Bpa2UnLFxuICAgIHRpdGxlOiAnTWVnYWZpcmUgU2Vhc29uIScsXG4gICAgYmFkZ2U6ICdDbGltYXRlIEV2ZW50IE1pbmktQ3Jpc2lzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0V4dHJlbWUgZHJ5IGhlYXQgaGFzIHNwYXJrZWQgbWFzc2l2ZSBmb3Jlc3QgZmlyZXMgYWNyb3NzIG5vcnRoZXJuIHRpbWJlcmxhbmRzLCByZWxlYXNpbmcgc3RvcmVkIGNhcmJvbiBhbmQgdGVtcG9yYXJpbHkgd2Vha2VuaW5nIHlvdXIgZm9yZXN0IGRyYWluLicsXG4gICAgZWR1Y2F0aW9uYWxOb3RlOiAnV2lsZGZpcmVzIGNyZWF0ZSBhIGRvdWJsZSBoaXQ6IGJ1cm5pbmcgdHJlZXMgYWRkIHNtb2tlIENPXHUyMDgyIHRvIHRoZSBmYXVjZXQgd2hpbGUgbGVhdmluZyBmZXdlciB0cmVlcyB0byBhY3QgYXMgYSBkcmFpbi4nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdFbWVyZ2VuY3kgRmlyZWJyZWFrcyAmIFJhcGlkIFJlcGxhbnRpbmcnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NwZW5kIFBvbGljeSBCdWRnZXQgbm93IHRvIGNvbnRhaW4gZmlyZXMgcXVpY2tseSBhbmQgcHJvdGVjdCBmb3Jlc3Qgc2lua3MgKG9ubHkgMSB5ZWFyIG1pbm9yIGltcGFjdCkuJyxcbiAgICAgICAgYnVkZ2V0Q29zdDogMTYsXG4gICAgICAgIGluZmxvd0RlbHRhOiAxLjUsXG4gICAgICAgIGRyYWluRGVsdGE6IC0xLFxuICAgICAgICBkdXJhdGlvblllYXJzOiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdMZXQgRmlyZXMgQnVybiBPdXQgTmF0dXJhbGx5JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTYXZlIHlvdXIgYnVkZ2V0LCBidXQgc3VmZmVyICs0IEd0L3lyIHNtb2tlIGVtaXNzaW9ucyBhbmQgLTMgR3QveXIgZm9yZXN0IGRyYWluIGZvciA0IHllYXJzLicsXG4gICAgICAgIGJ1ZGdldENvc3Q6IDAsXG4gICAgICAgIGluZmxvd0RlbHRhOiA0LFxuICAgICAgICBkcmFpbkRlbHRhOiAtMyxcbiAgICAgICAgZHVyYXRpb25ZZWFyczogNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVhdHdhdmVfc3VyZ2UnLFxuICAgIHRpdGxlOiAnQ29udGluZW50YWwgSGVhdHdhdmUgU3VyZ2UhJyxcbiAgICBiYWRnZTogJ0NsaW1hdGUgRXZlbnQgTWluaS1DcmlzaXMnLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVjb3JkLWJyZWFraW5nIHN1bW1lciB0ZW1wZXJhdHVyZXMgaGF2ZSBzcGlrZWQgYWlyLWNvbmRpdGlvbmluZyBkZW1hbmQgYWNyb3NzIG1ham9yIGNpdGllcywgc3RyYWluaW5nIHRoZSBlbGVjdHJpYyBncmlkLicsXG4gICAgZWR1Y2F0aW9uYWxOb3RlOiAnV2l0aG91dCBjbGVhbiBiYWNrdXAgc3RvcmFnZSwgc3VkZGVuIGhlYXR3YXZlcyBmb3JjZSBwb3dlciBncmlkcyB0byBmaXJlIHVwIGJhY2t1cCBmb3NzaWwgZ2VuZXJhdG9ycy4nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdEZXBsb3kgRW1lcmdlbmN5IEJhdHRlcnkgUGVha2VycycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW52ZXN0IFBvbGljeSBCdWRnZXQgaW4gcmFwaWQgbW9iaWxlIGJhdHRlcnkgc3RvcmFnZSB0byBibG9jayB0aGUgZW1pc3Npb25zIHNwaWtlIGNvbXBsZXRlbHkuJyxcbiAgICAgICAgYnVkZ2V0Q29zdDogMTQsXG4gICAgICAgIGluZmxvd0RlbHRhOiAwLFxuICAgICAgICBkcmFpbkRlbHRhOiAwLFxuICAgICAgICBkdXJhdGlvblllYXJzOiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdSdW4gQmFja3VwIEZvc3NpbCBHZW5lcmF0b3JzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdObyBidWRnZXQgY29zdCwgYnV0IGJhY2t1cCBwbGFudHMgYWRkICs1LjUgR3QveXIgdG8gdGhlIGZhdWNldCBmb3IgMyB5ZWFycy4nLFxuICAgICAgICBidWRnZXRDb3N0OiAwLFxuICAgICAgICBpbmZsb3dEZWx0YTogNS41LFxuICAgICAgICBkcmFpbkRlbHRhOiAwLFxuICAgICAgICBkdXJhdGlvblllYXJzOiAzLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvY2Vhbl9zdHJlc3MnLFxuICAgIHRpdGxlOiAnV2FybWluZyBPY2VhbiBTaW5rIFNsb3dkb3duIScsXG4gICAgYmFkZ2U6ICdDbGltYXRlIEV2ZW50IE1pbmktQ3Jpc2lzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1dhcm1lciBvY2VhbiBzdXJmYWNlIHdhdGVyIGhvbGRzIGxlc3MgZGlzc29sdmVkIENPXHUyMDgyLCBzbG93aW5nIGRvd24gRWFydGhcXCdzIGxhcmdlc3QgbmF0dXJhbCBjYXJib24gZHJhaW4uJyxcbiAgICBlZHVjYXRpb25hbE5vdGU6ICdKdXN0IGxpa2Ugd2FybSBzb2RhIGxvc2VzIGl0cyBmaXp6IGZhc3RlciB0aGFuIGNvbGQgc29kYSwgd2FybWVyIHNlYXdhdGVyIGFic29yYnMgbGVzcyBjYXJib24gZGlveGlkZSBmcm9tIHRoZSBhaXIuJyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRnVuZCBDb2FzdGFsIEtlbHAgJiBCbHVlIENhcmJvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU3BlbmQgUG9saWN5IEJ1ZGdldCB0byByZXN0b3JlIGNvYXN0YWwgbWFuZ3JvdmVzIGFuZCBrZWxwIGZvcmVzdHMgKCsxLjUgR3QveXIgcGVybWFuZW50IG9jZWFuIGRyYWluISkuJyxcbiAgICAgICAgYnVkZ2V0Q29zdDogMTgsXG4gICAgICAgIGluZmxvd0RlbHRhOiAwLFxuICAgICAgICBkcmFpbkRlbHRhOiAwLFxuICAgICAgICBkdXJhdGlvblllYXJzOiAxLFxuICAgICAgICBwZXJtYW5lbnRPY2VhbkJvbnVzOiAxLjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ0FjY2VwdCBSZWR1Y2VkIE9jZWFuIERyYWluJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTYXZlIGJ1ZGdldCwgYnV0IG5hdHVyYWwgb2NlYW4gZHJhaW4gZHJvcHMgYnkgLTMgR3QveXIgZm9yIDUgeWVhcnMuJyxcbiAgICAgICAgYnVkZ2V0Q29zdDogMCxcbiAgICAgICAgaW5mbG93RGVsdGE6IDAsXG4gICAgICAgIGRyYWluRGVsdGE6IC0zLFxuICAgICAgICBkdXJhdGlvblllYXJzOiA1LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXJtYWZyb3N0X3RoYXcnLFxuICAgIHRpdGxlOiAnQXJjdGljIFBlcm1hZnJvc3QgVGhhdyBQdWxzZSEnLFxuICAgIGJhZGdlOiAnSGlnaC1XYXJtaW5nIFRpcHBpbmcgV2FybmluZycsXG4gICAgZGVzY3JpcHRpb246ICdXYXJtaW5nIGFib3ZlIDEuNzVcdTAwQjBDIGlzIHRoYXdpbmcgZnJvemVuIEFyY3RpYyBzb2lsLCByZWxlYXNpbmcgYW5jaWVudCB0cmFwcGVkIGNhcmJvbiBhbmQgbWV0aGFuZSBpbnRvIHRoZSBza3kuJyxcbiAgICBlZHVjYXRpb25hbE5vdGU6ICdQZXJtYWZyb3N0IHN0b3JlcyB0d2ljZSBhcyBtdWNoIGNhcmJvbiBhcyBpcyBjdXJyZW50bHkgaW4gdGhlIGF0bW9zcGhlcmUuIEF2b2lkaW5nIGhpZ2ggd2FybWluZyBwcmV2ZW50cyB0aGlzIGV4dHJhIGZhdWNldCBmcm9tIHR1cm5pbmcgb24hJyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnUmFwaWQgTWV0aGFuZSBMZWFrIENhcHR1cmUnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NwZW5kIFBvbGljeSBCdWRnZXQgdG8gc2VhbCBpbmR1c3RyaWFsIG1ldGhhbmUgbGVha3MgYW5kIG9mZnNldCBtb3N0IG9mIHRoZSB0aGF3IHB1bHNlLicsXG4gICAgICAgIGJ1ZGdldENvc3Q6IDIwLFxuICAgICAgICBpbmZsb3dEZWx0YTogMS41LFxuICAgICAgICBkcmFpbkRlbHRhOiAwLFxuICAgICAgICBkdXJhdGlvblllYXJzOiAyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdBYnNvcmIgdGhlIFBlcm1hZnJvc3QgRmVlZGJhY2snLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NhdmUgYnVkZ2V0LCBidXQgdGhhd2luZyBncm91bmQgYWRkcyArNSBHdC95ciB0byB0aGUgZmF1Y2V0IGZvciA0IHllYXJzLicsXG4gICAgICAgIGJ1ZGdldENvc3Q6IDAsXG4gICAgICAgIGluZmxvd0RlbHRhOiA1LFxuICAgICAgICBkcmFpbkRlbHRhOiAwLFxuICAgICAgICBkdXJhdGlvblllYXJzOiA0LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIENSSVNJU19FVkVOVFMsIElOSVRJQUxfR1JBTlRTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlQ3Jpc2lzRWZmZWN0LFxuICBDb25jZXB0SWQsXG4gIENyaXNpc0V2ZW50LFxuICBDcmlzaXNJZCxcbiAgR3JhbnRJZCxcbiAgT3V0Y29tZVRpZXIsXG4gIFNjcmVlblN0YXRlLFxuICBTZWN0b3JJZCxcbiAgU2VjdG9yU3RhdGUsXG4gIFNpbXVsYXRpb25TbmFwc2hvdCxcbiAgU2lua0lkLFxuICBTaW5rU3RhdGUsXG4gIFRlY2hHcmFudCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgdXBkYXRlOiBbU2ltdWxhdGlvblNuYXBzaG90XTtcbiAgY29uY2VwdDogW0NvbmNlcHRJZF07XG4gIGNyaXNpczogW0NyaXNpc0V2ZW50XTtcbiAgZ3JhbnRFYXJuZWQ6IFtzdHJpbmddO1xuICBuZXRaZXJvUmVhY2hlZDogW251bWJlcl07XG4gIHRvYXN0OiBbc3RyaW5nXTtcbiAgd2FybmluZ1B1bHNlOiBbbnVtYmVyXTtcbiAgZ2FtZW92ZXI6IFtTaW11bGF0aW9uU25hcHNob3RdO1xuICBmbG93Q2hhbmdlZDogW3N0cmluZ107XG59XG5cbi8vIDEgeWVhciB0YWtlcyAxLjY1IHNlY29uZHMgYXQgMXggc3BlZWQgKHNvIDc1IHllYXJzID0gfjIgbWludXRlcyBhdCAxeCwgfjEgbWluIGF0IDJ4KVxuY29uc3QgU0VDT05EU19QRVJfWUVBUl8xWCA9IDEuNjU7XG4vLyBXYXJtaW5nIHNlbnNpdGl2aXR5OiBcdTAwQjBDIGFkZGVkIHBlciBuZXQgR3RDTzIgYWNjdW11bGF0ZWQgaW4gdGhlIHR1YlxuY29uc3QgV0FSTUlOR19QRVJfR1QgPSAwLjAwMDk1O1xuY29uc3QgU1RBUlRfWUVBUiA9IDIwMjU7XG5jb25zdCBFTkRfWUVBUiA9IDIxMDA7XG5jb25zdCBTVEFSVF9XQVJNSU5HX0MgPSAxLjE1O1xuY29uc3QgT1ZFUkZMT1dfV0FSTUlOR19DID0gMi41MDtcbmNvbnN0IE1JTl9XQVJNSU5HX0MgPSAwLjg1O1xuXG5leHBvcnQgY2xhc3MgU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHllYXIgPSBTVEFSVF9ZRUFSO1xuICBwcml2YXRlIHllYXJGcmFjdGlvbiA9IDA7XG5cbiAgd2FybWluZ0MgPSBTVEFSVF9XQVJNSU5HX0M7XG4gIHBlYWtXYXJtaW5nQyA9IFNUQVJUX1dBUk1JTkdfQztcbiAgYmFzZU9jZWFuRHJhaW4gPSAxNDtcbiAgcGVybWFuZW50T2NlYW5Cb251cyA9IDA7XG5cbiAgYnVkZ2V0ID0gMzA7XG4gIHJlYWRvbmx5IG1heEJ1ZGdldCA9IDEwMDtcbiAgcmVhZG9ubHkgYnVkZ2V0UGVyWWVhciA9IDEyO1xuXG4gIHNwZWVkOiAwIHwgMSB8IDIgPSAxO1xuICBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuXG4gIGdyYW50VG9rZW5zID0gMDtcbiAgZ3JhbnRzOiBUZWNoR3JhbnRbXSA9IFtdO1xuICBwcml2YXRlIGVhcm5lZE1pbGVzdG9uZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRDcmlzZXMgPSBuZXcgU2V0PENyaXNpc0lkPigpO1xuICBwcml2YXRlIGFjdGl2ZUVmZmVjdHM6IEFjdGl2ZUNyaXNpc0VmZmVjdFtdID0gW107XG5cbiAgZmlyc3ROZXRaZXJvWWVhcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2FzTmV0WmVybyA9IGZhbHNlO1xuICBwcml2YXRlIHdhcm5pbmdDb29sZG93biA9IDA7XG4gIG91dGNvbWU6IE91dGNvbWVUaWVyIHwgbnVsbCA9IG51bGw7XG5cbiAgc2VjdG9ycyE6IFJlY29yZDxTZWN0b3JJZCwgU2VjdG9yU3RhdGU+O1xuICBzaW5rcyE6IFJlY29yZDxTaW5rSWQsIFNpbmtTdGF0ZT47XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnJlc2V0KCd0aXRsZScpO1xuICB9XG5cbiAgcmVzZXQodGFyZ2V0U2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZScpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLnllYXIgPSBTVEFSVF9ZRUFSO1xuICAgIHRoaXMueWVhckZyYWN0aW9uID0gMDtcbiAgICB0aGlzLndhcm1pbmdDID0gU1RBUlRfV0FSTUlOR19DO1xuICAgIHRoaXMucGVha1dhcm1pbmdDID0gU1RBUlRfV0FSTUlOR19DO1xuICAgIHRoaXMuYmFzZU9jZWFuRHJhaW4gPSAxNDtcbiAgICB0aGlzLnBlcm1hbmVudE9jZWFuQm9udXMgPSAwO1xuICAgIHRoaXMuYnVkZ2V0ID0gMzA7XG4gICAgdGhpcy5zcGVlZCA9IDE7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ3JhbnRUb2tlbnMgPSAwO1xuICAgIHRoaXMuZ3JhbnRzID0gSU5JVElBTF9HUkFOVFMubWFwKChnKSA9PiAoeyAuLi5nLCB1bmxvY2tlZDogZmFsc2UgfSkpO1xuICAgIHRoaXMuZWFybmVkTWlsZXN0b25lcy5jbGVhcigpO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy50cmlnZ2VyZWRDcmlzZXMuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZUVmZmVjdHMgPSBbXTtcbiAgICB0aGlzLmZpcnN0TmV0WmVyb1llYXIgPSBudWxsO1xuICAgIHRoaXMud2FzTmV0WmVybyA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLm91dGNvbWUgPSBudWxsO1xuXG4gICAgdGhpcy5zZWN0b3JzID0ge1xuICAgICAgY29hbDoge1xuICAgICAgICBpZDogJ2NvYWwnLFxuICAgICAgICBuYW1lOiAnQ29hbCAmIFBvd2VyJyxcbiAgICAgICAgc2hvcnROYW1lOiAnQ29hbCcsXG4gICAgICAgIGljb25LZXk6ICdjb2FsX2ljb24nLFxuICAgICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NvYWxfaWNvbi5wbmcnLFxuICAgICAgICBmbG93OiAxNixcbiAgICAgICAgbWluRmxvdzogMCxcbiAgICAgICAgbWF4RmxvdzogMTgsXG4gICAgICAgIHN0ZXBTaXplOiAyLFxuICAgICAgICBjdXRDb3N0OiAxMCxcbiAgICAgICAgZWZmaWNpZW5jeU11bHQ6IDEuMCxcbiAgICAgIH0sXG4gICAgICBpbmR1c3RyeToge1xuICAgICAgICBpZDogJ2luZHVzdHJ5JyxcbiAgICAgICAgbmFtZTogJ1N0ZWVsICYgQ2VtZW50JyxcbiAgICAgICAgc2hvcnROYW1lOiAnSW5kdXN0cnknLFxuICAgICAgICBpY29uS2V5OiAnaW5kdXN0cnlfaWNvbicsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaW5kdXN0cnlfaWNvbi5wbmcnLFxuICAgICAgICBmbG93OiAxMixcbiAgICAgICAgbWluRmxvdzogMCxcbiAgICAgICAgbWF4RmxvdzogMTQsXG4gICAgICAgIHN0ZXBTaXplOiAyLFxuICAgICAgICBjdXRDb3N0OiAxMixcbiAgICAgICAgZWZmaWNpZW5jeU11bHQ6IDEuMCxcbiAgICAgIH0sXG4gICAgICB0cmFuc3BvcnQ6IHtcbiAgICAgICAgaWQ6ICd0cmFuc3BvcnQnLFxuICAgICAgICBuYW1lOiAnVHJhbnNwb3J0JyxcbiAgICAgICAgc2hvcnROYW1lOiAnVHJhbnNwb3J0JyxcbiAgICAgICAgaWNvbktleTogJ3RyYW5zcG9ydF9pY29uJyxcbiAgICAgICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy90cmFuc3BvcnRfaWNvbi5wbmcnLFxuICAgICAgICBmbG93OiAxMCxcbiAgICAgICAgbWluRmxvdzogMCxcbiAgICAgICAgbWF4RmxvdzogMTIsXG4gICAgICAgIHN0ZXBTaXplOiAyLFxuICAgICAgICBjdXRDb3N0OiAxMSxcbiAgICAgICAgZWZmaWNpZW5jeU11bHQ6IDEuMCxcbiAgICAgIH0sXG4gICAgfTtcblxuICAgIHRoaXMuc2lua3MgPSB7XG4gICAgICBmb3Jlc3Q6IHtcbiAgICAgICAgaWQ6ICdmb3Jlc3QnLFxuICAgICAgICBuYW1lOiAnUmVmb3Jlc3RhdGlvbicsXG4gICAgICAgIHNob3J0TmFtZTogJ0ZvcmVzdHMnLFxuICAgICAgICBpY29uS2V5OiAnZm9yZXN0X2ljb24nLFxuICAgICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ZvcmVzdF9pY29uLnBuZycsXG4gICAgICAgIGNhcGFjaXR5OiA0LFxuICAgICAgICBtaW5DYXBhY2l0eTogMixcbiAgICAgICAgbWF4Q2FwYWNpdHk6IDE0LFxuICAgICAgICBzdGVwU2l6ZTogMixcbiAgICAgICAgZXhwYW5kQ29zdDogMTIsXG4gICAgICAgIGJvb3N0TXVsdDogMS4wLFxuICAgICAgfSxcbiAgICAgIGRhYzoge1xuICAgICAgICBpZDogJ2RhYycsXG4gICAgICAgIG5hbWU6ICdEaXJlY3QgQWlyIENhcHR1cmUnLFxuICAgICAgICBzaG9ydE5hbWU6ICdEQUMgVGVjaCcsXG4gICAgICAgIGljb25LZXk6ICdkYWNfaWNvbicsXG4gICAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZGFjX2ljb24ucG5nJyxcbiAgICAgICAgY2FwYWNpdHk6IDAsXG4gICAgICAgIG1pbkNhcGFjaXR5OiAwLFxuICAgICAgICBtYXhDYXBhY2l0eTogMTIsXG4gICAgICAgIHN0ZXBTaXplOiAyLFxuICAgICAgICBleHBhbmRDb3N0OiAxNSxcbiAgICAgICAgYm9vc3RNdWx0OiAxLjAsXG4gICAgICB9LFxuICAgIH07XG5cbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBzdGFydFBsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldCgncGxheWluZycpO1xuICB9XG5cbiAgc2V0U3BlZWQoc3BlZWQ6IDAgfCAxIHwgMik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSBzcGVlZDtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBzZXRNb2RhbFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gcGF1c2VkO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIGdldFNlY3RvckVmZmVjdGl2ZUZsb3coaWQ6IFNlY3RvcklkKTogbnVtYmVyIHtcbiAgICBjb25zdCBzID0gdGhpcy5zZWN0b3JzW2lkXTtcbiAgICByZXR1cm4gTnVtYmVyKChzLmZsb3cgKiBzLmVmZmljaWVuY3lNdWx0KS50b0ZpeGVkKDEpKTtcbiAgfVxuXG4gIGdldFNpbmtFZmZlY3RpdmVDYXBhY2l0eShpZDogU2lua0lkKTogbnVtYmVyIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW5rc1tpZF07XG4gICAgcmV0dXJuIE51bWJlcigocy5jYXBhY2l0eSAqIHMuYm9vc3RNdWx0KS50b0ZpeGVkKDEpKTtcbiAgfVxuXG4gIGdldE9jZWFuRHJhaW4oKTogbnVtYmVyIHtcbiAgICAvLyBPY2VhbnMgYWJzb3JiIHNsaWdodGx5IGxlc3MgQ08yIGlmIHdhcm1pbmcgZXhjZWVkcyAxLjhcdTAwQjBDXG4gICAgY29uc3QgaGVhdFBlbmFsdHkgPSB0aGlzLndhcm1pbmdDID4gMS44ID8gTWF0aC5taW4oMi41LCAodGhpcy53YXJtaW5nQyAtIDEuOCkgKiAzLjUpIDogMDtcbiAgICByZXR1cm4gTWF0aC5tYXgoOCwgTnVtYmVyKCh0aGlzLmJhc2VPY2VhbkRyYWluICsgdGhpcy5wZXJtYW5lbnRPY2VhbkJvbnVzIC0gaGVhdFBlbmFsdHkpLnRvRml4ZWQoMSkpKTtcbiAgfVxuXG4gIGdldEZsb3dzKCk6IHsgaW5mbG93R3Q6IG51bWJlcjsgb3V0Zmxvd0d0OiBudW1iZXI7IG5ldEZsb3dHdDogbnVtYmVyOyBvY2VhbkRyYWluR3Q6IG51bWJlciB9IHtcbiAgICBsZXQgaW5mbG93ID1cbiAgICAgIHRoaXMuZ2V0U2VjdG9yRWZmZWN0aXZlRmxvdygnY29hbCcpICtcbiAgICAgIHRoaXMuZ2V0U2VjdG9yRWZmZWN0aXZlRmxvdygnaW5kdXN0cnknKSArXG4gICAgICB0aGlzLmdldFNlY3RvckVmZmVjdGl2ZUZsb3coJ3RyYW5zcG9ydCcpO1xuXG4gICAgY29uc3Qgb2NlYW5EcmFpbkd0ID0gdGhpcy5nZXRPY2VhbkRyYWluKCk7XG4gICAgbGV0IG91dGZsb3cgPVxuICAgICAgb2NlYW5EcmFpbkd0ICtcbiAgICAgIHRoaXMuZ2V0U2lua0VmZmVjdGl2ZUNhcGFjaXR5KCdmb3Jlc3QnKSArXG4gICAgICB0aGlzLmdldFNpbmtFZmZlY3RpdmVDYXBhY2l0eSgnZGFjJyk7XG5cbiAgICBmb3IgKGNvbnN0IGZ4IG9mIHRoaXMuYWN0aXZlRWZmZWN0cykge1xuICAgICAgaW5mbG93ICs9IGZ4LmluZmxvd0RlbHRhO1xuICAgICAgb3V0ZmxvdyArPSBmeC5kcmFpbkRlbHRhO1xuICAgIH1cblxuICAgIGluZmxvdyA9IE1hdGgubWF4KDAsIE51bWJlcihpbmZsb3cudG9GaXhlZCgxKSkpO1xuICAgIG91dGZsb3cgPSBNYXRoLm1heCg0LCBOdW1iZXIob3V0Zmxvdy50b0ZpeGVkKDEpKSk7XG4gICAgY29uc3QgbmV0Rmxvd0d0ID0gTnVtYmVyKChpbmZsb3cgLSBvdXRmbG93KS50b0ZpeGVkKDEpKTtcbiAgICByZXR1cm4geyBpbmZsb3dHdDogaW5mbG93LCBvdXRmbG93R3Q6IG91dGZsb3csIG5ldEZsb3dHdCwgb2NlYW5EcmFpbkd0IH07XG4gIH1cblxuICBjdXRTZWN0b3IoaWQ6IFNlY3RvcklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzID0gdGhpcy5zZWN0b3JzW2lkXTtcbiAgICBpZiAocy5mbG93IDw9IHMubWluRmxvdykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IHMuY3V0Q29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gcy5jdXRDb3N0O1xuICAgIHMuZmxvdyA9IE1hdGgubWF4KHMubWluRmxvdywgcy5mbG93IC0gcy5zdGVwU2l6ZSk7XG4gICAgdGhpcy5jaGVja1Bvc3RBY3Rpb25TdGF0ZShgQ3V0ICR7cy5zaG9ydE5hbWV9IGVtaXNzaW9uc2ApO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcmFpc2VTZWN0b3IoaWQ6IFNlY3RvcklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzID0gdGhpcy5zZWN0b3JzW2lkXTtcbiAgICBpZiAocy5mbG93ID49IHMubWF4RmxvdykgcmV0dXJuIGZhbHNlO1xuXG4gICAgcy5mbG93ID0gTWF0aC5taW4ocy5tYXhGbG93LCBzLmZsb3cgKyBzLnN0ZXBTaXplKTtcbiAgICAvLyBSZS1vcGVuaW5nIGZvc3NpbCBjYXBhY2l0eSByZWZ1bmRzIGEgdGlueSBmcmFjdGlvbiBvZiBidWRnZXRcbiAgICB0aGlzLmJ1ZGdldCA9IE1hdGgubWluKHRoaXMubWF4QnVkZ2V0LCB0aGlzLmJ1ZGdldCArIDQpO1xuICAgIHRoaXMuY2hlY2tQb3N0QWN0aW9uU3RhdGUoYFJhaXNlZCAke3Muc2hvcnROYW1lfSBvdXRwdXRgKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGV4cGFuZFNpbmsoaWQ6IFNpbmtJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcyA9IHRoaXMuc2lua3NbaWRdO1xuICAgIGlmIChzLmNhcGFjaXR5ID49IHMubWF4Q2FwYWNpdHkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5idWRnZXQgPCBzLmV4cGFuZENvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYnVkZ2V0IC09IHMuZXhwYW5kQ29zdDtcbiAgICBzLmNhcGFjaXR5ID0gTWF0aC5taW4ocy5tYXhDYXBhY2l0eSwgcy5jYXBhY2l0eSArIHMuc3RlcFNpemUpO1xuXG4gICAgaWYgKGlkID09PSAnZGFjJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2RhY190ZWNoJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1Bvc3RBY3Rpb25TdGF0ZShgRXhwYW5kZWQgJHtzLnNob3J0TmFtZX0gZHJhaW5gKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHVubG9ja0dyYW50KGlkOiBHcmFudElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZ3JhbnRUb2tlbnMgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGdyYW50ID0gdGhpcy5ncmFudHMuZmluZCgoZykgPT4gZy5pZCA9PT0gaWQpO1xuICAgIGlmICghZ3JhbnQgfHwgZ3JhbnQudW5sb2NrZWQpIHJldHVybiBmYWxzZTtcblxuICAgIGdyYW50LnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmdyYW50VG9rZW5zIC09IDE7XG5cbiAgICBzd2l0Y2ggKGlkKSB7XG4gICAgICBjYXNlICdzbWFydF9ncmlkJzpcbiAgICAgICAgdGhpcy5zZWN0b3JzLmNvYWwuZWZmaWNpZW5jeU11bHQgPSAwLjc1O1xuICAgICAgICB0aGlzLnNlY3RvcnMuY29hbC5jdXRDb3N0ID0gTWF0aC5tYXgoNiwgdGhpcy5zZWN0b3JzLmNvYWwuY3V0Q29zdCAtIDMpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2dyZWVuX3N0ZWVsJzpcbiAgICAgICAgdGhpcy5zZWN0b3JzLmluZHVzdHJ5LmVmZmljaWVuY3lNdWx0ID0gMC43MDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdldl9yYWlsJzpcbiAgICAgICAgdGhpcy5zZWN0b3JzLnRyYW5zcG9ydC5lZmZpY2llbmN5TXVsdCA9IDAuNzA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc3VwZXJfZm9yZXN0JzpcbiAgICAgICAgdGhpcy5zaW5rcy5mb3Jlc3QuYm9vc3RNdWx0ID0gMS41O1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21vZHVsYXJfZGFjJzpcbiAgICAgICAgdGhpcy5zaW5rcy5kYWMuYm9vc3RNdWx0ID0gMS41O1xuICAgICAgICB0aGlzLnNpbmtzLmRhYy5leHBhbmRDb3N0ID0gTWF0aC5tYXgoOSwgdGhpcy5zaW5rcy5kYWMuZXhwYW5kQ29zdCAtIDQpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZGFjX3RlY2gnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBHcmFudCBVbmxvY2tlZDogJHtncmFudC50aXRsZX0hYCk7XG4gICAgdGhpcy5jaGVja1Bvc3RBY3Rpb25TdGF0ZShgVW5sb2NrZWQgJHtncmFudC50aXRsZX1gKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHJlc29sdmVDcmlzaXNPcHRpb24oY3Jpc2lzOiBDcmlzaXNFdmVudCwgb3B0aW9uSW5kZXg6IDAgfCAxKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgb3B0ID0gY3Jpc2lzLm9wdGlvbnNbb3B0aW9uSW5kZXhdO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IG9wdC5idWRnZXRDb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmJ1ZGdldCAtPSBvcHQuYnVkZ2V0Q29zdDtcbiAgICBpZiAob3B0LnBlcm1hbmVudE9jZWFuQm9udXMpIHtcbiAgICAgIHRoaXMucGVybWFuZW50T2NlYW5Cb251cyArPSBvcHQucGVybWFuZW50T2NlYW5Cb251cztcbiAgICB9XG4gICAgaWYgKG9wdC5pbmZsb3dEZWx0YSAhPT0gMCB8fCBvcHQuZHJhaW5EZWx0YSAhPT0gMCkge1xuICAgICAgdGhpcy5hY3RpdmVFZmZlY3RzLnB1c2goe1xuICAgICAgICBpZDogY3Jpc2lzLmlkLFxuICAgICAgICB0aXRsZTogY3Jpc2lzLnRpdGxlLFxuICAgICAgICBpbmZsb3dEZWx0YTogb3B0LmluZmxvd0RlbHRhLFxuICAgICAgICBkcmFpbkRlbHRhOiBvcHQuZHJhaW5EZWx0YSxcbiAgICAgICAgeWVhcnNSZW1haW5pbmc6IG9wdC5kdXJhdGlvblllYXJzLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgUG9saWN5IGFwcGxpZWQ6ICR7b3B0LmxhYmVsfWApO1xuICAgIHRoaXMuZW1pdCgndXBkYXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGdldFVubG9ja2VkQ29uY2VwdHMoKTogQ29uY2VwdElkW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKTtcbiAgfVxuXG4gIGdldEFsbENvbmNlcHRzKCkge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKENPTkNFUFRTKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRPbmNlKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0JywgaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhd2FyZEdyYW50TWlsZXN0b25lKGtleTogc3RyaW5nLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVhcm5lZE1pbGVzdG9uZXMuaGFzKGtleSkpIHJldHVybjtcbiAgICBjb25zdCBhbnlMb2NrZWQgPSB0aGlzLmdyYW50cy5zb21lKChnKSA9PiAhZy51bmxvY2tlZCk7XG4gICAgaWYgKCFhbnlMb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLmVhcm5lZE1pbGVzdG9uZXMuYWRkKGtleSk7XG4gICAgdGhpcy5ncmFudFRva2VucyArPSAxO1xuICAgIHRoaXMuZW1pdCgnZ3JhbnRFYXJuZWQnLCByZWFzb24pO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1Bvc3RBY3Rpb25TdGF0ZShyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHsgaW5mbG93R3QsIG5ldEZsb3dHdCB9ID0gdGhpcy5nZXRGbG93cygpO1xuICAgIGNvbnN0IGlzTmV0WmVybyA9IE1hdGguYWJzKG5ldEZsb3dHdCkgPD0gMS41O1xuICAgIGNvbnN0IGlzTmV0TmVnYXRpdmUgPSBuZXRGbG93R3QgPCAtMS41O1xuXG4gICAgaWYgKGluZmxvd0d0IDw9IDI2KSB7XG4gICAgICB0aGlzLmF3YXJkR3JhbnRNaWxlc3RvbmUoJ2N1dF8xMmd0JywgJ0VtaXNzaW9ucyBSZWR1Y2VkIEJlbG93IDI2IEd0L3lyIScpO1xuICAgIH1cbiAgICBpZiAoaXNOZXRaZXJvIHx8IGlzTmV0TmVnYXRpdmUpIHtcbiAgICAgIGlmICh0aGlzLmZpcnN0TmV0WmVyb1llYXIgPT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5maXJzdE5ldFplcm9ZZWFyID0gdGhpcy55ZWFyO1xuICAgICAgICB0aGlzLmVtaXQoJ25ldFplcm9SZWFjaGVkJywgdGhpcy55ZWFyKTtcbiAgICAgICAgdGhpcy5hd2FyZEdyYW50TWlsZXN0b25lKCdyZWFjaGVkX25ldF96ZXJvJywgJ0ZpcnN0IE5ldCBaZXJvIEJhbGFuY2UgUmVhY2hlZCEnKTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy53YXNOZXRaZXJvKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCduZXRfemVybycpO1xuICAgICAgfVxuICAgICAgdGhpcy53YXNOZXRaZXJvID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53YXNOZXRaZXJvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKGlzTmV0TmVnYXRpdmUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCduZXRfbmVnYXRpdmUnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2Zsb3dDaGFuZ2VkJywgcmVhc29uKTtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbFBhdXNlZCB8fCB0aGlzLnNwZWVkID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBlZmZlY3RpdmVEdCA9IE1hdGgubWluKGR0U2Vjb25kcywgMC4yNSkgKiB0aGlzLnNwZWVkO1xuICAgIGNvbnN0IHllYXJzRGVsdGEgPSBlZmZlY3RpdmVEdCAvIFNFQ09ORFNfUEVSX1lFQVJfMVg7XG4gICAgdGhpcy55ZWFyRnJhY3Rpb24gKz0geWVhcnNEZWx0YTtcblxuICAgIGNvbnN0IHsgbmV0Rmxvd0d0IH0gPSB0aGlzLmdldEZsb3dzKCk7XG4gICAgLy8gU21vb3RoIGNvbnRpbnVvdXMgd2F0ZXIgaGVpZ2h0IGNoYW5nZVxuICAgIHRoaXMud2FybWluZ0MgPSBNYXRoLm1heChcbiAgICAgIE1JTl9XQVJNSU5HX0MsXG4gICAgICB0aGlzLndhcm1pbmdDICsgbmV0Rmxvd0d0ICogV0FSTUlOR19QRVJfR1QgKiB5ZWFyc0RlbHRhXG4gICAgKTtcbiAgICBpZiAodGhpcy53YXJtaW5nQyA+IHRoaXMucGVha1dhcm1pbmdDKSB7XG4gICAgICB0aGlzLnBlYWtXYXJtaW5nQyA9IHRoaXMud2FybWluZ0M7XG4gICAgfVxuXG4gICAgLy8gUGVyaW9kaWMgd2FybmluZyBhdWRpbyBwdWxzZSB3aGVuIGFib3ZlIDEuNVx1MDBCMEMgYW5kIHN0aWxsIGZpbGxpbmdcbiAgICB0aGlzLndhcm5pbmdDb29sZG93biAtPSBkdFNlY29uZHM7XG4gICAgaWYgKHRoaXMud2FybWluZ0MgPj0gMS41NSAmJiBuZXRGbG93R3QgPiAyICYmIHRoaXMud2FybmluZ0Nvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMud2FybmluZ0Nvb2xkb3duID0gdGhpcy53YXJtaW5nQyA+PSAyLjAgPyAzLjIgOiA1LjU7XG4gICAgICB0aGlzLmVtaXQoJ3dhcm5pbmdQdWxzZScsIHRoaXMud2FybWluZ0MpO1xuICAgIH1cblxuICAgIC8vIENvbmNlcHQ6IENhcmJvbiBCdWRnZXQgd2hlbiBhcHByb2FjaGluZyAxLjM1XHUwMEIwQ1xuICAgIGlmICh0aGlzLndhcm1pbmdDID49IDEuMzUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdjYXJib25fYnVkZ2V0Jyk7XG4gICAgfVxuXG4gICAgLy8gT3ZlcmZsb3cgTG9zcyBDaGVja1xuICAgIGlmICh0aGlzLndhcm1pbmdDID49IE9WRVJGTE9XX1dBUk1JTkdfQykge1xuICAgICAgdGhpcy53YXJtaW5nQyA9IE9WRVJGTE9XX1dBUk1JTkdfQztcbiAgICAgIHRoaXMuZmluaXNoR2FtZSgnb3ZlcmZsb3cnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQcm9jZXNzIHdob2xlLXllYXIgdGlja3NcbiAgICB3aGlsZSAodGhpcy55ZWFyRnJhY3Rpb24gPj0gMS4wICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMueWVhckZyYWN0aW9uIC09IDEuMDtcbiAgICAgIHRoaXMuYWR2YW5jZU9uZVllYXIoKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VPbmVZZWFyKCk6IHZvaWQge1xuICAgIHRoaXMueWVhciArPSAxO1xuICAgIHRoaXMuYnVkZ2V0ID0gTWF0aC5taW4odGhpcy5tYXhCdWRnZXQsIHRoaXMuYnVkZ2V0ICsgdGhpcy5idWRnZXRQZXJZZWFyKTtcblxuICAgIC8vIFRpY2sgZG93biBhY3RpdmUgY3Jpc2lzIGVmZmVjdHNcbiAgICBmb3IgKGNvbnN0IGZ4IG9mIHRoaXMuYWN0aXZlRWZmZWN0cykge1xuICAgICAgZngueWVhcnNSZW1haW5pbmcgLT0gMTtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVFZmZlY3RzID0gdGhpcy5hY3RpdmVFZmZlY3RzLmZpbHRlcigoZngpID0+IGZ4LnllYXJzUmVtYWluaW5nID4gMCk7XG5cbiAgICAvLyBZZWFyLWJhc2VkIGdyYW50IG1pbGVzdG9uZXNcbiAgICBpZiAodGhpcy55ZWFyID09PSAyMDMzKSB7XG4gICAgICB0aGlzLmF3YXJkR3JhbnRNaWxlc3RvbmUoJ3llYXJfMjAzMycsICcyMDMzIENsZWFuIFRlY2ggSW5ub3ZhdGlvbiBHcmFudCEnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMueWVhciA9PT0gMjA1Mikge1xuICAgICAgdGhpcy5hd2FyZEdyYW50TWlsZXN0b25lKCd5ZWFyXzIwNTInLCAnTWlkLUNlbnR1cnkgQ2xpbWF0ZSBBY2NlbGVyYXRvciBHcmFudCEnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMueWVhciA9PT0gMjA3NSkge1xuICAgICAgdGhpcy5hd2FyZEdyYW50TWlsZXN0b25lKCd5ZWFyXzIwNzUnLCAnMjA3NSBHbG9iYWwgUmVzaWxpZW5jZSBHcmFudCEnKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzaXMgdHJpZ2dlcnNcbiAgICBpZiAodGhpcy55ZWFyID09PSAyMDM3ICYmICF0aGlzLnRyaWdnZXJlZENyaXNlcy5oYXMoJ2hlYXR3YXZlX3N1cmdlJykpIHtcbiAgICAgIHRoaXMuZmlyZUNyaXNpcygnaGVhdHdhdmVfc3VyZ2UnKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgKHRoaXMueWVhciA9PT0gMjA1MCB8fCB0aGlzLndhcm1pbmdDID49IDEuNDgpICYmXG4gICAgICB0aGlzLnllYXIgPj0gMjAzMSAmJlxuICAgICAgIXRoaXMudHJpZ2dlcmVkQ3Jpc2VzLmhhcygnd2lsZGZpcmVfc3Bpa2UnKVxuICAgICkge1xuICAgICAgdGhpcy5maXJlQ3Jpc2lzKCd3aWxkZmlyZV9zcGlrZScpO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICAodGhpcy55ZWFyID09PSAyMDY2IHx8IHRoaXMud2FybWluZ0MgPj0gMS42OCkgJiZcbiAgICAgIHRoaXMueWVhciA+PSAyMDQyICYmXG4gICAgICAhdGhpcy50cmlnZ2VyZWRDcmlzZXMuaGFzKCdvY2Vhbl9zdHJlc3MnKVxuICAgICkge1xuICAgICAgdGhpcy5maXJlQ3Jpc2lzKCdvY2Vhbl9zdHJlc3MnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMud2FybWluZ0MgPj0gMS44MiAmJiAhdGhpcy50cmlnZ2VyZWRDcmlzZXMuaGFzKCdwZXJtYWZyb3N0X3RoYXcnKSkge1xuICAgICAgdGhpcy5maXJlQ3Jpc2lzKCdwZXJtYWZyb3N0X3RoYXcnKTtcbiAgICB9XG5cbiAgICAvLyBFbmQgb2YgY2VudHVyeSB3aW4gY2hlY2tcbiAgICBpZiAodGhpcy55ZWFyID49IEVORF9ZRUFSKSB7XG4gICAgICB0aGlzLnllYXIgPSBFTkRfWUVBUjtcbiAgICAgIGlmICh0aGlzLndhcm1pbmdDIDw9IDEuNTApIHtcbiAgICAgICAgdGhpcy5maW5pc2hHYW1lKCdwYXJpc19jaGFtcGlvbicpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLndhcm1pbmdDIDw9IDIuMDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hHYW1lKCdzdGFiaWxpemVkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaEdhbWUoJ25hcnJvd19yZWNvdmVyeScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlyZUNyaXNpcyhpZDogQ3Jpc2lzSWQpOiB2b2lkIHtcbiAgICBjb25zdCBldiA9IENSSVNJU19FVkVOVFMuZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpO1xuICAgIGlmICghZXYpIHJldHVybjtcbiAgICB0aGlzLnRyaWdnZXJlZENyaXNlcy5hZGQoaWQpO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCgnZmVlZGJhY2tfbG9vcCcpO1xuICAgIHRoaXMuZW1pdCgnY3Jpc2lzJywgZXYpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hHYW1lKG91dGNvbWU6IE91dGNvbWVUaWVyKTogdm9pZCB7XG4gICAgdGhpcy5vdXRjb21lID0gb3V0Y29tZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zcGVlZCA9IDA7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmVtaXQoJ3VwZGF0ZScsIHNuYXApO1xuICAgIHRoaXMuZW1pdCgnZ2FtZW92ZXInLCBzbmFwKTtcbiAgfVxuXG4gIGNvbXB1dGVTY29yZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHByb2dyZXNzID0gKHRoaXMueWVhciAtIFNUQVJUX1lFQVIpIC8gKEVORF9ZRUFSIC0gU1RBUlRfWUVBUik7XG4gICAgY29uc3QgdGVtcEJvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoT1ZFUkZMT1dfV0FSTUlOR19DIC0gdGhpcy53YXJtaW5nQykgKiAxMDAwKSk7XG4gICAgY29uc3QgbmV0WmVyb0JvbnVzID0gdGhpcy5maXJzdE5ldFplcm9ZZWFyID8gTWF0aC5tYXgoMCwgKEVORF9ZRUFSIC0gdGhpcy5maXJzdE5ldFplcm9ZZWFyKSAqIDE1KSA6IDA7XG4gICAgY29uc3QgZ3JhbnRCb251cyA9IHRoaXMuZ3JhbnRzLmZpbHRlcigoZykgPT4gZy51bmxvY2tlZCkubGVuZ3RoICogMTIwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHByb2dyZXNzICogNTAwICsgdGVtcEJvbnVzICsgbmV0WmVyb0JvbnVzICsgZ3JhbnRCb251cyk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBTaW11bGF0aW9uU25hcHNob3Qge1xuICAgIGNvbnN0IHsgaW5mbG93R3QsIG91dGZsb3dHdCwgbmV0Rmxvd0d0LCBvY2VhbkRyYWluR3QgfSA9IHRoaXMuZ2V0Rmxvd3MoKTtcbiAgICBjb25zdCBpc05ldFplcm8gPSBNYXRoLmFicyhuZXRGbG93R3QpIDw9IDEuNTtcbiAgICBjb25zdCBpc05ldE5lZ2F0aXZlID0gbmV0Rmxvd0d0IDwgLTEuNTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHllYXI6IHRoaXMueWVhcixcbiAgICAgIHN0YXJ0WWVhcjogU1RBUlRfWUVBUixcbiAgICAgIGVuZFllYXI6IEVORF9ZRUFSLFxuICAgICAgd2FybWluZ0M6IE51bWJlcih0aGlzLndhcm1pbmdDLnRvRml4ZWQoMikpLFxuICAgICAgcGVha1dhcm1pbmdDOiBOdW1iZXIodGhpcy5wZWFrV2FybWluZ0MudG9GaXhlZCgyKSksXG4gICAgICBpbmZsb3dHdCxcbiAgICAgIG91dGZsb3dHdCxcbiAgICAgIG9jZWFuRHJhaW5HdCxcbiAgICAgIG5ldEZsb3dHdCxcbiAgICAgIGlzTmV0WmVybyxcbiAgICAgIGlzTmV0TmVnYXRpdmUsXG4gICAgICBmaXJzdE5ldFplcm9ZZWFyOiB0aGlzLmZpcnN0TmV0WmVyb1llYXIsXG4gICAgICBidWRnZXQ6IE1hdGguZmxvb3IodGhpcy5idWRnZXQpLFxuICAgICAgbWF4QnVkZ2V0OiB0aGlzLm1heEJ1ZGdldCxcbiAgICAgIGJ1ZGdldFBlclllYXI6IHRoaXMuYnVkZ2V0UGVyWWVhcixcbiAgICAgIHNwZWVkOiB0aGlzLnNwZWVkLFxuICAgICAgbW9kYWxQYXVzZWQ6IHRoaXMubW9kYWxQYXVzZWQsXG4gICAgICBncmFudFRva2VuczogdGhpcy5ncmFudFRva2VucyxcbiAgICAgIGdyYW50c1VubG9ja2VkQ291bnQ6IHRoaXMuZ3JhbnRzLmZpbHRlcigoZykgPT4gZy51bmxvY2tlZCkubGVuZ3RoLFxuICAgICAgc2VjdG9yczoge1xuICAgICAgICBjb2FsOiB7IC4uLnRoaXMuc2VjdG9ycy5jb2FsIH0sXG4gICAgICAgIGluZHVzdHJ5OiB7IC4uLnRoaXMuc2VjdG9ycy5pbmR1c3RyeSB9LFxuICAgICAgICB0cmFuc3BvcnQ6IHsgLi4udGhpcy5zZWN0b3JzLnRyYW5zcG9ydCB9LFxuICAgICAgfSxcbiAgICAgIHNpbmtzOiB7XG4gICAgICAgIGZvcmVzdDogeyAuLi50aGlzLnNpbmtzLmZvcmVzdCB9LFxuICAgICAgICBkYWM6IHsgLi4udGhpcy5zaW5rcy5kYWMgfSxcbiAgICAgIH0sXG4gICAgICBhY3RpdmVFZmZlY3RzOiB0aGlzLmFjdGl2ZUVmZmVjdHMubWFwKChlKSA9PiAoeyAuLi5lIH0pKSxcbiAgICAgIG91dGNvbWU6IHRoaXMub3V0Y29tZSxcbiAgICAgIHNjb3JlOiB0aGlzLmNvbXB1dGVTY29yZSgpLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgQ3Jpc2lzRXZlbnQsXG4gIFNlY3RvcklkLFxuICBTaW11bGF0aW9uU25hcHNob3QsXG4gIFNpbmtJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEJhbm5lcjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGF0WWVhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFdhcm1pbmc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXROZXRGbG93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBuZXRaZXJvQ2hpcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEJ1ZGdldDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3JhbnRzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBncmFudENvdW50QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blBhdXNlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDF4OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDJ4OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b3RhbEluZmxvd0xhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3RhbE91dGZsb3dMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmF1Y2V0Q2FyZHNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhaW5DYXJkc0VsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGFjdGl2ZU1vZGFsOiAnbm9uZScgfCAndHV0b3JpYWwnIHwgJ2NvbmNlcHQnIHwgJ2dyYW50cycgfCAnY3Jpc2lzJyB8ICdnbG9zc2FyeScgfCAnZGVicmllZicgPSAnbm9uZSc7XG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ0NvbmNlcHRzOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNyaXNpczogQ3Jpc2lzRXZlbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihzaW06IFNpbXVsYXRpb24sIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXIpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5odWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgICB0aGlzLm1vZGFsTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtbGF5ZXInKSE7XG4gICAgdGhpcy5tb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpITtcbiAgICB0aGlzLnRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcblxuICAgIHRoaXMuc3RhdFllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC15ZWFyJykhO1xuICAgIHRoaXMuc3RhdFdhcm1pbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC13YXJtaW5nJykhO1xuICAgIHRoaXMuc3RhdE5ldEZsb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1uZXRmbG93JykhO1xuICAgIHRoaXMubmV0WmVyb0NoaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV0emVyby1jaGlwJykhO1xuICAgIHRoaXMuc3RhdEJ1ZGdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJ1ZGdldCcpITtcbiAgICB0aGlzLmJ0bkdyYW50cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3JhbnRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5ncmFudENvdW50QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhbnQtY291bnQtYmFkZ2UnKSE7XG4gICAgdGhpcy5idG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blNwZWVkMXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTF4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5TcGVlZDJ4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0yeCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRvdGFsSW5mbG93TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG90YWwtaW5mbG93LWxhYmVsJykhO1xuICAgIHRoaXMudG90YWxPdXRmbG93TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG90YWwtb3V0Zmxvdy1sYWJlbCcpITtcbiAgICB0aGlzLmZhdWNldENhcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmF1Y2V0LWNhcmRzJykhO1xuICAgIHRoaXMuZHJhaW5DYXJkc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWluLWNhcmRzJykhO1xuXG4gICAgdGhpcy5iaW5kU3RhdGljQnV0dG9ucygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMuYnVpbGRDb250cm9sQ2FyZHMoKTtcbiAgICB0aGlzLnJlbmRlclNuYXBzaG90KHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNCdXR0b25zKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUodHJ1ZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1za2lwLXR1dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDApO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3BlZWQxeC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDEpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3BlZWQyeC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDIpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR3JhbnRzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR3JhbnRzTW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbigndXBkYXRlJywgKHNuYXApID0+IHRoaXMucmVuZGVyU25hcHNob3Qoc25hcCkpO1xuICAgIHRoaXMuc2ltLm9uKCd0b2FzdCcsIChtc2cpID0+IHRoaXMuc2hvd1RvYXN0KG1zZykpO1xuICAgIHRoaXMuc2ltLm9uKCdmbG93Q2hhbmdlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgnd2F0ZXInLCB7IHZvbHVtZTogMC41NSB9KSk7XG4gICAgdGhpcy5zaW0ub24oJ25ldFplcm9SZWFjaGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCduZXRfemVybycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTkVUIFpFUk8gUkVBQ0hFRCEgV2F0ZXIgbGV2ZWwgaXMgbm93IGhlbGQgc3RlYWR5LicpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdncmFudEVhcm5lZCcsIChyZWFzb24pID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ3JhbnQnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFRlY2ggR3JhbnQgUmVhZHk6ICR7cmVhc29ufWApO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCd3YXJuaW5nUHVsc2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdCcsIChpZCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdub25lJykge1xuICAgICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoaWQpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5wZW5kaW5nQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICAgIHRoaXMucGVuZGluZ0NvbmNlcHRzLnB1c2goaWQpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdjcmlzaXMnLCAoZXYpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3Jpc2lzJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICB0aGlzLm9wZW5DcmlzaXNNb2RhbChldik7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2dhbWVvdmVyJywgKHNuYXApID0+IHtcbiAgICAgIGlmIChzbmFwLm91dGNvbWUgPT09ICdvdmVyZmxvdycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsb3NlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2luJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMub3BlbkRlYnJpZWZNb2RhbChzbmFwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHN0YXJ0RnJvbVRpdGxlKHdpdGhUdXRvcmlhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5wZW5kaW5nQ29uY2VwdHMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUNyaXNpcyA9IG51bGw7XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5zaW0uc3RhcnRQbGF5aW5nKCk7XG5cbiAgICBpZiAod2l0aFR1dG9yaWFsKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWxTdGVwKCk7XG4gICAgfVxuICB9XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb250cm9sQ2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICAvLyBGYXVjZXQgc2VjdG9yIGNhcmRzXG4gICAgdGhpcy5mYXVjZXRDYXJkc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIChbJ2NvYWwnLCAnaW5kdXN0cnknLCAndHJhbnNwb3J0J10gYXMgU2VjdG9ySWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IHMgPSBzbmFwLnNlY3RvcnNbaWRdO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc2VjdG9yLWNhcmQnO1xuICAgICAgY2FyZC5pZCA9IGBjYXJkLXNlY3Rvci0ke2lkfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci10b3BcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwic2VjdG9yLWljb25cIiBzcmM9XCIke3MuaWNvblBhdGh9XCIgYWx0PVwiJHtzLm5hbWV9XCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLW1ldGFcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3ItbmFtZVwiPiR7cy5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci12YWxcIiBpZD1cInZhbC1zZWN0b3ItJHtpZH1cIj4ke3MuZmxvdy50b0ZpeGVkKDEpfSBHdC95cjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tc3RlcCBjdXRcIiBpZD1cImJ0bi1jdXQtJHtpZH1cIj5DdXQgKC0ke3MuY3V0Q29zdH1Dcik8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1zdGVwIHJhaXNlXCIgaWQ9XCJidG4tcmFpc2UtJHtpZH1cIiB0aXRsZT1cIkluY3JlYXNlIG91dHB1dCAoKzRDcilcIj4rPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZmF1Y2V0Q2FyZHNFbC5hcHBlbmRDaGlsZChjYXJkKTtcblxuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJ0bi1jdXQtJHtpZH1gKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5jdXRTZWN0b3IoaWQpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBidG4tcmFpc2UtJHtpZH1gKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5yYWlzZVNlY3RvcihpZCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRHJhaW4gc2luayBjYXJkc1xuICAgIHRoaXMuZHJhaW5DYXJkc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIChbJ2ZvcmVzdCcsICdkYWMnXSBhcyBTaW5rSWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IHMgPSBzbmFwLnNpbmtzW2lkXTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3NlY3Rvci1jYXJkJztcbiAgICAgIGNhcmQuaWQgPSBgY2FyZC1zaW5rLSR7aWR9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLXRvcFwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJzZWN0b3ItaWNvblwiIHNyYz1cIiR7cy5pY29uUGF0aH1cIiBhbHQ9XCIke3MubmFtZX1cIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3ItbWV0YVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci1uYW1lXCI+JHtzLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLXZhbFwiIGlkPVwidmFsLXNpbmstJHtpZH1cIj4ke3MuY2FwYWNpdHkudG9GaXhlZCgxKX0gR3QveXI8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3ItYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXN0ZXAgYm9vc3RcIiBpZD1cImJ0bi1leHBhbmQtJHtpZH1cIj5FeHBhbmQgKC0ke3MuZXhwYW5kQ29zdH1Dcik8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5kcmFpbkNhcmRzRWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBidG4tZXhwYW5kLSR7aWR9YCk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uZXhwYW5kU2luayhpZCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTbmFwc2hvdChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRZZWFyLnRleHRDb250ZW50ID0gYCR7c25hcC55ZWFyfSAvICR7c25hcC5lbmRZZWFyfWA7XG5cbiAgICB0aGlzLnN0YXRXYXJtaW5nLnRleHRDb250ZW50ID0gYCR7c25hcC53YXJtaW5nQy50b0ZpeGVkKDIpfVx1MDBCMENgO1xuICAgIHRoaXMuc3RhdFdhcm1pbmcuY2xhc3NOYW1lID1cbiAgICAgICdzdGF0LXZhbCAnICsgKHNuYXAud2FybWluZ0MgPj0gMS44NSA/ICdkYW5nZXInIDogc25hcC53YXJtaW5nQyA+PSAxLjQ1ID8gJ3dhcm4nIDogJ3NhZmUnKTtcblxuICAgIGNvbnN0IHNpZ24gPSBzbmFwLm5ldEZsb3dHdCA+IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLnN0YXROZXRGbG93LnRleHRDb250ZW50ID0gYCR7c2lnbn0ke3NuYXAubmV0Rmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyYDtcbiAgICB0aGlzLnN0YXROZXRGbG93LmNsYXNzTmFtZSA9XG4gICAgICAnc3RhdC12YWwgJyArXG4gICAgICAoc25hcC5pc05ldFplcm8gfHwgc25hcC5pc05ldE5lZ2F0aXZlID8gJ25ldHplcm8nIDogc25hcC5uZXRGbG93R3QgPiAxMiA/ICdkYW5nZXInIDogJ3dhcm4nKTtcblxuICAgIHRoaXMubmV0WmVyb0NoaXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNuYXAuaXNOZXRaZXJvKTtcblxuICAgIHRoaXMuc3RhdEJ1ZGdldC50ZXh0Q29udGVudCA9IGAke3NuYXAuYnVkZ2V0fSBDcmA7XG4gICAgdGhpcy5ncmFudENvdW50QmFkZ2UudGV4dENvbnRlbnQgPSBgKCR7c25hcC5ncmFudFRva2Vuc30pYDtcbiAgICB0aGlzLmJ0bkdyYW50cy5jbGFzc0xpc3QudG9nZ2xlKCdncmFudC1yZWFkeScsIHNuYXAuZ3JhbnRUb2tlbnMgPiAwKTtcblxuICAgIHRoaXMuYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMCk7XG4gICAgdGhpcy5idG5TcGVlZDF4LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc3BlZWQgPT09IDEpO1xuICAgIHRoaXMuYnRuU3BlZWQyeC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAyKTtcblxuICAgIHRoaXMudG90YWxJbmZsb3dMYWJlbC50ZXh0Q29udGVudCA9IGArJHtzbmFwLmluZmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyYDtcbiAgICB0aGlzLnRvdGFsT3V0Zmxvd0xhYmVsLnRleHRDb250ZW50ID0gYC0ke3NuYXAub3V0Zmxvd0d0LnRvRml4ZWQoMSl9IEd0L3lyYDtcblxuICAgIC8vIFVwZGF0ZSBzZWN0b3IgY29udHJvbHNcbiAgICAoWydjb2FsJywgJ2luZHVzdHJ5JywgJ3RyYW5zcG9ydCddIGFzIFNlY3RvcklkW10pLmZvckVhY2goKGlkKSA9PiB7XG4gICAgICBjb25zdCBzID0gc25hcC5zZWN0b3JzW2lkXTtcbiAgICAgIGNvbnN0IGVmZiA9IChzLmZsb3cgKiBzLmVmZmljaWVuY3lNdWx0KS50b0ZpeGVkKDEpO1xuICAgICAgY29uc3QgdmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsLXNlY3Rvci0ke2lkfWApO1xuICAgICAgaWYgKHZhbEVsKSB2YWxFbC50ZXh0Q29udGVudCA9IGAke2VmZn0gR3QveXJgO1xuXG4gICAgICBjb25zdCBjdXRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYnRuLWN1dC0ke2lkfWApIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChjdXRCdG4pIHtcbiAgICAgICAgY3V0QnRuLnRleHRDb250ZW50ID0gcy5mbG93IDw9IHMubWluRmxvdyA/ICdaZXJvIScgOiBgQ3V0ICgtJHtzLmN1dENvc3R9Q3IpYDtcbiAgICAgICAgY3V0QnRuLmRpc2FibGVkID0gcy5mbG93IDw9IHMubWluRmxvdyB8fCBzbmFwLmJ1ZGdldCA8IHMuY3V0Q29zdCB8fCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnO1xuICAgICAgfVxuICAgICAgY29uc3QgcmFpc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYnRuLXJhaXNlLSR7aWR9YCkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHJhaXNlQnRuKSB7XG4gICAgICAgIHJhaXNlQnRuLmRpc2FibGVkID0gcy5mbG93ID49IHMubWF4RmxvdyB8fCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIHNpbmsgY29udHJvbHNcbiAgICAoWydmb3Jlc3QnLCAnZGFjJ10gYXMgU2lua0lkW10pLmZvckVhY2goKGlkKSA9PiB7XG4gICAgICBjb25zdCBzID0gc25hcC5zaW5rc1tpZF07XG4gICAgICBjb25zdCBlZmYgPSAocy5jYXBhY2l0eSAqIHMuYm9vc3RNdWx0KS50b0ZpeGVkKDEpO1xuICAgICAgY29uc3QgdmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsLXNpbmstJHtpZH1gKTtcbiAgICAgIGlmICh2YWxFbCkgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtlZmZ9IEd0L3lyYDtcblxuICAgICAgY29uc3QgZXhwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJ0bi1leHBhbmQtJHtpZH1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoZXhwQnRuKSB7XG4gICAgICAgIGV4cEJ0bi50ZXh0Q29udGVudCA9IHMuY2FwYWNpdHkgPj0gcy5tYXhDYXBhY2l0eSA/ICdNYXhlZCcgOiBgRXhwYW5kICgtJHtzLmV4cGFuZENvc3R9Q3IpYDtcbiAgICAgICAgZXhwQnRuLmRpc2FibGVkID0gcy5jYXBhY2l0eSA+PSBzLm1heENhcGFjaXR5IHx8IHNuYXAuYnVkZ2V0IDwgcy5leHBhbmRDb3N0IHx8IHNuYXAuc2NyZWVuICE9PSAncGxheWluZyc7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWxTaGVsbChraW5kOiB0eXBlb2YgdGhpcy5hY3RpdmVNb2RhbCwgZXh0cmFDbGFzcyA9ICcnKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9IGtpbmQ7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbExheWVyLmNsYXNzTmFtZSA9ICdtb2RhbC1sYXllcicgKyAoa2luZCA9PT0gJ3R1dG9yaWFsJyA/ICcgdHV0b3JpYWwtbW9kZScgOiAnJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuY2xhc3NOYW1lID0gJ21vZGFsLWNhcmQnICsgKGV4dHJhQ2xhc3MgPyBgICR7ZXh0cmFDbGFzc31gIDogJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5tb2RhbExheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuXG4gICAgLy8gUG9wIGFueSBxdWV1ZWQgY29uY2VwdCBkaWFsb2d1ZVxuICAgIGlmICh0aGlzLnBlbmRpbmdDb25jZXB0cy5sZW5ndGggPiAwICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5wZW5kaW5nQ29uY2VwdHMuc2hpZnQoKSE7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwobmV4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnNlY3Rvci1jYXJkLmhpZ2hsaWdodCcpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQnKSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgdGhpcy5vcGVuTW9kYWxTaGVsbCgndHV0b3JpYWwnKTtcbiAgICB0aGlzLmNsZWFySGlnaGxpZ2h0cygpO1xuXG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0ID09PSAnZmF1Y2V0Jykge1xuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnI2ZhdWNldC1jYXJkcyAuc2VjdG9yLWNhcmQnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LmFkZCgnaGlnaGxpZ2h0JykpO1xuICAgIH0gZWxzZSBpZiAoc3RlcC5oaWdobGlnaHQgPT09ICdkcmFpbicpIHtcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNkcmFpbi1jYXJkcyAuc2VjdG9yLWNhcmQnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LmFkZCgnaGlnaGxpZ2h0JykpO1xuICAgIH1cblxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMudHV0b3JpYWxJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+JHtzdGVwLnRhZ308L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3N0ZXAuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPiR7c3RlcC5jYWxsb3V0fTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cInR1dC1za2lwXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgJHt0aGlzLnR1dG9yaWFsSW5kZXggPiAwID8gJzxidXR0b24gaWQ9XCJ0dXQtYmFja1wiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrPC9idXR0b24+JyA6ICcnfVxuICAgICAgICA8YnV0dG9uIGlkPVwidHV0LW5leHRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ1N0YXJ0IE1hbmFnaW5nIScgOiAnTmV4dCd9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1iYWNrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID0gTWF0aC5tYXgoMCwgdGhpcy50dXRvcmlhbEluZGV4IC0gMSk7XG4gICAgICB0aGlzLm9wZW5UdXRvcmlhbFN0ZXAoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBpZiAoaXNMYXN0KSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMub3BlblR1dG9yaWFsU3RlcCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ29uY2VwdE1vZGFsKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghYykgcmV0dXJuO1xuICAgIHRoaXMub3Blbk1vZGFsU2hlbGwoJ2NvbmNlcHQnKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+JHtjLnRhZ308L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjLnRlcm19PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7Yy5leHBsYW5hdGlvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiAke2MucmVhbFdvcmxkfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImNvbmNlcHQtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkdyYW50c01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMub3Blbk1vZGFsU2hlbGwoJ2dyYW50cycsICdncmFudC1jYXJkJyk7XG5cbiAgICBjb25zdCByb3dzID0gdGhpcy5zaW0uZ3JhbnRzXG4gICAgICAubWFwKChnKSA9PiB7XG4gICAgICAgIGNvbnN0IGNhblVubG9jayA9ICFnLnVubG9ja2VkICYmIHNuYXAuZ3JhbnRUb2tlbnMgPiAwO1xuICAgICAgICBjb25zdCBiYWRnZSA9IGcudW5sb2NrZWQgPyAnVU5MT0NLRUQnIDogY2FuVW5sb2NrID8gJ1VOTE9DSyAoMSknIDogJ0xPQ0tFRCc7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjaG9pY2UtYnRuICR7Zy51bmxvY2tlZCA/ICd1bmxvY2tlZCcgOiAnJ31cIiBkYXRhLWdyYW50LWlkPVwiJHtnLmlkfVwiICR7XG4gICAgICAgICAgY2FuVW5sb2NrID8gJycgOiAnZGlzYWJsZWQnXG4gICAgICAgIH0+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtnLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke2cuc3VtbWFyeX08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtYmFkZ2VcIj4ke2JhZGdlfTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+VGVjaCBVbmxvY2sgR3JhbnRzIFx1MjAyMiBBdmFpbGFibGUgVG9rZW5zOiAke3NuYXAuZ3JhbnRUb2tlbnN9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkNsaW1hdGUgSW5ub3ZhdGlvbiBHcmFudHM8L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+RWFybiBwZXJtYW5lbnQgZWZmaWNpZW5jeSBhbmQgZHJhaW4gdXBncmFkZXMgYXMgeW91IGhpdCBkZWNhZGUgbWlsZXN0b25lcyBvciByZWFjaCBOZXQgWmVybyE8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWxpc3RcIj4ke3Jvd3N9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiZ3JhbnRzLWNsb3NlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWdyYW50LWlkXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBnaWQgPSBidG4uZGF0YXNldC5ncmFudElkIGFzIFBhcmFtZXRlcnM8U2ltdWxhdGlvblsndW5sb2NrR3JhbnQnXT5bMF07XG4gICAgICAgIGlmICh0aGlzLnNpbS51bmxvY2tHcmFudChnaWQpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdncmFudCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFudHMtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNyaXNpc01vZGFsKGV2OiBDcmlzaXNFdmVudCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ3Jpc2lzID0gZXY7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5vcGVuTW9kYWxTaGVsbCgnY3Jpc2lzJywgJ2NyaXNpcy1jYXJkJyk7XG5cbiAgICBjb25zdCBvcHRIdG1sID0gZXYub3B0aW9uc1xuICAgICAgLm1hcCgob3B0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgYWZmb3JkYWJsZSA9IHNuYXAuYnVkZ2V0ID49IG9wdC5idWRnZXRDb3N0O1xuICAgICAgICBjb25zdCBjb3N0VGV4dCA9IG9wdC5idWRnZXRDb3N0ID4gMCA/IGAtJHtvcHQuYnVkZ2V0Q29zdH0gQ3JgIDogJ0ZyZWUgKDAgQ3IpJztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWNyaXNpcy1vcHQ9XCIke2lkeH1cIiAke2FmZm9yZGFibGUgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7b3B0LmxhYmVsfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke29wdC5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtYmFkZ2VcIj4ke2Nvc3RUZXh0fTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+JHtldi5iYWRnZX08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtldi50aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtldi5kZXNjcmlwdGlvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPjxzdHJvbmc+U2NpZW5jZSBOb3RlOjwvc3Ryb25nPiAke2V2LmVkdWNhdGlvbmFsTm90ZX08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbGlzdFwiPiR7b3B0SHRtbH08L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNyaXNpcy1vcHRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5jcmlzaXNPcHQpIGFzIDAgfCAxO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVDcmlzaXMgJiYgdGhpcy5zaW0ucmVzb2x2ZUNyaXNpc09wdGlvbih0aGlzLmFjdGl2ZUNyaXNpcywgaWR4KSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUNyaXNpcyA9IG51bGw7XG4gICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm9wZW5Nb2RhbFNoZWxsKCdnbG9zc2FyeScpO1xuICAgIGNvbnN0IGl0ZW1zID0gdGhpcy5zaW1cbiAgICAgIC5nZXRBbGxDb25jZXB0cygpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtjLnRlcm19PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Yy5leHBsYW5hdGlvbn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+Sy0xMiBDbGltYXRlIFN5c3RlbXMgUmVmZXJlbmNlPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkNsaW1hdGUgQmF0aHR1YiBHbG9zc2FyeTwvaDI+XG4gICAgICA8ZGl2PiR7aXRlbXN9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiIHN0eWxlPVwibWFyZ2luLXRvcDogMTRweDtcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImdsb3NzYXJ5LWNsb3NlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrIHRvIFNpbTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkRlYnJpZWZNb2RhbChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc0xvc3MgPSBzbmFwLm91dGNvbWUgPT09ICdvdmVyZmxvdyc7XG4gICAgdGhpcy5vcGVuTW9kYWxTaGVsbCgnZGVicmllZicsIGlzTG9zcyA/ICdjcmlzaXMtY2FyZCcgOiAnZ3JhbnQtY2FyZCcpO1xuXG4gICAgbGV0IGhlYWRpbmcgPSAnQ2xpbWF0ZSBTdGFiaWxpemVkISc7XG4gICAgbGV0IHN1bW1hcnkgPVxuICAgICAgJ1lvdSBtYW5hZ2VkIEVhcnRoXFwncyBjYXJib24gYmF0aHR1YiB0aHJvdWdoIDIxMDAgd2l0aG91dCBvdmVyZmxvd2luZyB0aGUgY3JpdGljYWwgd2FybWluZyByaW0uJztcbiAgICBpZiAoc25hcC5vdXRjb21lID09PSAncGFyaXNfY2hhbXBpb24nKSB7XG4gICAgICBoZWFkaW5nID0gJ1BhcmlzIFJpbSBDaGFtcGlvbiAoXHUyMjY0IDEuNVx1MDBCMEMpISc7XG4gICAgICBzdW1tYXJ5ID1cbiAgICAgICAgJ091dHN0YW5kaW5nIG1vZGVsaW5nISBZb3UgdHVybmVkIGRvd24gZm9zc2lsIGZhdWNldHMgZWFybHkgYW5kIGV4cGFuZGVkIGNhcmJvbiBkcmFpbnMgdG8gaG9sZCBnbG9iYWwgd2FybWluZyBiZWxvdyB0aGUgMS41XHUwMEIwQyBQYXJpcyB0aHJlc2hvbGQgdGhyb3VnaCAyMTAwLic7XG4gICAgfSBlbHNlIGlmIChzbmFwLm91dGNvbWUgPT09ICdzdGFiaWxpemVkJykge1xuICAgICAgaGVhZGluZyA9ICdXYXJtaW5nIFN0YWJpbGl6ZWQgKDwgMi4wXHUwMEIwQykhJztcbiAgICAgIHN1bW1hcnkgPVxuICAgICAgICAnR3JlYXQgam9iISBZb3UgYmFsYW5jZWQgdGhlIGJhdGh0dWIgYmVsb3cgdGhlIDIuMFx1MDBCMEMgZGFuZ2VyIHJpbS4gQ3V0dGluZyBmb3NzaWwgZW1pc3Npb25zIGV2ZW4gZWFybGllciBuZXh0IHRpbWUgY2FuIGhlbHAgc3RheSB1bmRlciAxLjVcdTAwQjBDISc7XG4gICAgfSBlbHNlIGlmIChzbmFwLm91dGNvbWUgPT09ICduYXJyb3dfcmVjb3ZlcnknKSB7XG4gICAgICBoZWFkaW5nID0gJ05hcnJvdyBSZWNvdmVyeSAoPCAyLjVcdTAwQjBDKSc7XG4gICAgICBzdW1tYXJ5ID1cbiAgICAgICAgJ1lvdSBhdm9pZGVkIGEgZnVsbCAyLjVcdTAwQjBDIG92ZXJmbG93LCB0aG91Z2ggd2FybWluZyByYW4gaGlnaC4gVHJ5IGN1dHRpbmcgQ29hbCAmIEluZHVzdHJ5IGVhcmxpZXIgYW5kIHVubG9ja2luZyBUZWNoIEdyYW50cyBzb29uZXIhJztcbiAgICB9IGVsc2Uge1xuICAgICAgaGVhZGluZyA9ICdCYXRodHViIE92ZXJmbG93ZWQgKDIuNVx1MDBCMEMpISc7XG4gICAgICBzdW1tYXJ5ID1cbiAgICAgICAgJ0N1bXVsYXRpdmUgZW1pc3Npb25zIGZpbGxlZCB0aGUgYXRtb3NwaGVyaWMgYmF0aHR1YiBwYXN0IHRoZSAyLjVcdTAwQjBDIHRpcHBpbmcgcmltLiBSZW1lbWJlcjogZXZlbiBzbG93aW5nIHRoZSBmYXVjZXQgc3RpbGwgYWRkcyB3YXRlciB1bnRpbCBJbmZsb3cgZXF1YWxzIE91dGZsb3cgKE5ldCBaZXJvKSEnO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj4ke2lzTG9zcyA/ICdTaW11bGF0aW9uIEVuZGVkIFx1MjAyMiBPdmVyZmxvdycgOiAnWWVhciAyMTAwIFJlYWNoZWQgXHUyMDIyIERlYnJpZWYnfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2hlYWRpbmd9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7c3VtbWFyeX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiZGVicmllZi1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkZWJyaWVmLXN0YXRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPkZpbmFsIFdhcm1pbmc8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWwgJHtzbmFwLndhcm1pbmdDID49IDIuMCA/ICdkYW5nZXInIDogc25hcC53YXJtaW5nQyA+PSAxLjUgPyAnd2FybicgOiAnbmV0emVybyd9XCI+JHtzbmFwLndhcm1pbmdDLnRvRml4ZWQoMil9XHUwMEIwQzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRlYnJpZWYtc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWxhYmVsXCI+UGVhayBXYXJtaW5nPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdmFsXCI+JHtzbmFwLnBlYWtXYXJtaW5nQy50b0ZpeGVkKDIpfVx1MDBCMEM8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkZWJyaWVmLXN0YXRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPk5ldCBaZXJvIFllYXI8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWxcIj4ke3NuYXAuZmlyc3ROZXRaZXJvWWVhciA/PyAnTm90IFJlYWNoZWQnfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRlYnJpZWYtc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWxhYmVsXCI+U2NvcmU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC12YWwgc2FmZVwiPiR7c25hcC5zY29yZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYWxsb3V0XCI+XG4gICAgICAgIDxzdHJvbmc+S2V5IFRha2Vhd2F5Ojwvc3Ryb25nPiBXYXJtaW5nIGRlcGVuZHMgb24gPGVtPnRvdGFsIHdhdGVyIGluIHRoZSB0dWI8L2VtPiAoY3VtdWxhdGl2ZSBjYXJib24pLiBSZWFjaGluZyA8c3Ryb25nPk5ldCBaZXJvPC9zdHJvbmc+IHN0b3BzIHRoZSB3YXRlciBmcm9tIHJpc2luZzsgZ29pbmcgPHN0cm9uZz5OZXQgTmVnYXRpdmU8L3N0cm9uZz4gc2xvd2x5IGRyYWlucyBpdCBiYWNrIGRvd24uXG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJkZWJyaWVmLXJlcGxheVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+UGxheSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoZmFsc2UpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVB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QU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsUUFDakI7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsUUFDakI7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsVUFDZixxQkFBcUI7QUFBQSxRQUN2QjtBQUFBLFFBQ0E7QUFBQSxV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S0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxZQUFJLGNBQWM7QUFDbEIsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxNQUFNLGVBQWUsT0FBTztBQUMxQixXQUFHLGVBQWUsWUFBWTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxNQUFNLE9BQU87QUFDakIsV0FBRyxVQUFVO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
