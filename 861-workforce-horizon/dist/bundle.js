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

  // src/audio.ts
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "workforce_horizon_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_horizon.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        milestone: "assets/audio/sfx_milestone.wav",
        alert: "assets/audio/sfx_alert.wav",
        grant: "assets/audio/sfx_grant.wav",
        quarter: "assets/audio/sfx_quarter.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playTick() {
      this.manager.playSfx("tick", { volume: 0.38, jitter: 0.06, minGapMs: 55 });
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.55, jitter: 0.04, minGapMs: 60 });
    }
    playMilestone() {
      this.manager.playSfx("milestone", { volume: 0.78 });
    }
    playAlert() {
      this.manager.playSfx("alert", { volume: 0.72 });
    }
    playGrant() {
      this.manager.playSfx("grant", { volume: 0.78 });
    }
    playQuarter() {
      this.manager.playSfx("quarter", { volume: 0.42 });
    }
    playVictory() {
      this.manager.playSfx("victory", { volume: 0.82 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/renderer.ts
  var DashboardCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    backdrop = null;
    icons = {};
    particles = [];
    hitRects = [];
    onSectorClick;
    constructor(canvas, onSectorClick) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.onSectorClick = onSectorClick;
      for (let i = 0; i < 28; i++) {
        this.particles.push({
          t: Math.random(),
          speed: 0.16 + Math.random() * 0.18,
          fromIdx: i % 2,
          // clerical (0) or creative (1)
          toIdx: 2 + i % 3,
          // care (2), craft (3), tech (4)
          size: 2.2 + Math.random() * 2.2,
          hue: i % 3 === 0 ? "#5eead4" : i % 3 === 1 ? "#86efac" : "#fde68a"
        });
      }
      this.resize();
      window.addEventListener("resize", this.handleResize);
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    }
    handleResize = () => {
      this.resize();
    };
    handlePointerDown = (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      for (const hit of this.hitRects) {
        if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
          this.onSectorClick(hit.id);
          return;
        }
      }
    };
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    async preloadImages(sectorIconMap) {
      const loadImg = (src) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
      const [bg, ...loadedIcons] = await Promise.all([
        loadImg("assets/backgrounds/civic_backdrop.png"),
        ...Object.entries(sectorIconMap).map(async ([id, path]) => ({
          id,
          img: await loadImg(path)
        }))
      ]);
      this.backdrop = bg;
      for (const entry of loadedIcons) {
        if (entry.img) {
          this.icons[entry.id] = entry.img;
        }
      }
    }
    render(state, dt) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const time = state.elapsedSeconds;
      ctx.clearRect(0, 0, W, H);
      if (this.backdrop) {
        const img = this.backdrop;
        const scale = Math.max(W / img.width, H / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.56;
        ctx.drawImage(img, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
        ctx.restore();
      }
      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.12, W * 0.5, H * 0.5, Math.max(W, H) * 0.76);
      bgGrad.addColorStop(0, "rgba(11, 26, 44, 0.36)");
      bgGrad.addColorStop(1, "rgba(6, 13, 24, 0.84)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      const compactH = H < 480;
      const compactW = W < 900;
      const topSafe = state.screen === "title" ? H * 0.14 : compactH ? 62 : 94;
      const bottomSafe = state.screen === "title" ? H * 0.14 : compactH ? 96 : 138;
      const leftMargin = compactW ? 16 : 28;
      const rightBadgeWidth = state.screen === "title" ? leftMargin : compactW ? 158 : 234;
      const plotX0 = leftMargin;
      const plotX1 = Math.max(plotX0 + 180, W - rightBadgeWidth - 14);
      const plotW = plotX1 - plotX0;
      const plotY0 = topSafe + (state.activeEvent && state.screen === "playing" ? compactH ? 34 : 46 : 6);
      const plotY1 = Math.max(plotY0 + 110, H - bottomSafe - 8);
      const plotH = plotY1 - plotY0;
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
      ctx.lineWidth = 1;
      const gridCols = 6;
      for (let i = 0; i <= gridCols; i++) {
        const gx = plotX0 + plotW * i / gridCols;
        ctx.beginPath();
        ctx.moveTo(gx, plotY0);
        ctx.lineTo(gx, plotY1);
        ctx.stroke();
      }
      ctx.restore();
      if (state.screen === "playing") {
        ctx.save();
        ctx.font = `600 ${compactH ? 10 : 11}px ChakraPetch, sans-serif`;
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.textAlign = "left";
        ctx.fillText("WORKFORCE FLOW HISTORY", plotX0, plotY0 - 6);
        ctx.textAlign = "right";
        ctx.fillText("LIVE SECTOR PULSE", plotX1, plotY0 - 6);
        ctx.restore();
      }
      const sectors = state.sectors;
      const sampleCount = sectors[0]?.history.length ?? 2;
      const ribbonGap = compactH ? 4 : 7;
      const usableH = plotH - ribbonGap * (sectors.length - 1);
      const topYs = sectors.map(() => new Array(sampleCount).fill(0));
      const botYs = sectors.map(() => new Array(sampleCount).fill(0));
      for (let k = 0; k < sampleCount; k++) {
        const xNorm = k / Math.max(1, sampleCount - 1);
        let cursorY = plotY0;
        for (let sIdx = 0; sIdx < sectors.length; sIdx++) {
          const sec = sectors[sIdx];
          const pt = sec.history[k] ?? { share: sec.workforceShare, stability: sec.stability };
          const h = pt.share / 100 * usableH;
          const pulse = sec.pulseEnergy;
          let ripple = 0;
          if (state.screen === "title") {
            ripple = Math.sin(xNorm * Math.PI * 2.8 - time * 1.6 + sIdx * 1.1) * 5.5;
          } else if (pulse > 0.08) {
            ripple = -Math.sin(xNorm * Math.PI * 3.2 - time * 3.4 + sIdx * 0.9) * (3.2 * pulse) - 1.5 * pulse;
          } else if (pulse < -0.08) {
            ripple = Math.sin(xNorm * Math.PI * 5 - time * 6.5 + sIdx) * (3.6 * Math.abs(pulse));
          } else {
            ripple = Math.sin(xNorm * Math.PI * 2.2 - time * 1.4 + sIdx * 1.2) * 1.4;
          }
          topYs[sIdx][k] = cursorY + ripple;
          botYs[sIdx][k] = cursorY + h + ripple;
          cursorY += h + ribbonGap;
        }
      }
      this.hitRects = [];
      const rightCentersY = [];
      for (let sIdx = 0; sIdx < sectors.length; sIdx++) {
        const sec = sectors[sIdx];
        const pulse = sec.pulseEnergy;
        const isSelected = state.selectedSectorId === sec.id;
        const isPositive = pulse > 0.12;
        const isStressed = pulse < -0.12;
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k < sampleCount; k++) {
          const x = plotX0 + plotW * k / Math.max(1, sampleCount - 1);
          const y = topYs[sIdx][k];
          if (k === 0) {
            ctx.moveTo(x, y);
          } else {
            const prevX = plotX0 + plotW * (k - 1) / Math.max(1, sampleCount - 1);
            const midX = (prevX + x) * 0.5;
            ctx.quadraticCurveTo(prevX, topYs[sIdx][k - 1], midX, (topYs[sIdx][k - 1] + y) * 0.5);
            if (k === sampleCount - 1) ctx.lineTo(x, y);
          }
        }
        for (let k = sampleCount - 1; k >= 0; k--) {
          const x = plotX0 + plotW * k / Math.max(1, sampleCount - 1);
          const y = botYs[sIdx][k];
          if (k === sampleCount - 1) {
            ctx.lineTo(x, y);
          } else {
            const nextX = plotX0 + plotW * (k + 1) / Math.max(1, sampleCount - 1);
            const midX = (nextX + x) * 0.5;
            ctx.quadraticCurveTo(nextX, botYs[sIdx][k + 1], midX, (botYs[sIdx][k + 1] + y) * 0.5);
            if (k === 0) ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        const grad = ctx.createLinearGradient(plotX0, 0, plotX1, 0);
        if (isStressed) {
          const stressPulse = 0.5 + 0.5 * Math.sin(time * 7.2);
          grad.addColorStop(0, `${sec.color}55`);
          grad.addColorStop(0.6, `rgba(249, 115, 22, ${0.42 + stressPulse * 0.18})`);
          grad.addColorStop(1, `rgba(251, 113, 133, ${0.55 + stressPulse * 0.22})`);
        } else if (isPositive) {
          const greenGlow = 0.5 + 0.5 * Math.sin(time * 3.2 - sIdx);
          grad.addColorStop(0, `${sec.color}48`);
          grad.addColorStop(0.55, `${sec.color}72`);
          grad.addColorStop(1, `rgba(34, 197, 94, ${0.48 + greenGlow * 0.2 * pulse})`);
        } else {
          grad.addColorStop(0, `${sec.color}40`);
          grad.addColorStop(1, `${sec.color}78`);
        }
        ctx.fillStyle = grad;
        if (isPositive) {
          ctx.shadowColor = "rgba(34, 197, 94, 0.55)";
          ctx.shadowBlur = 14 * pulse;
        } else if (isStressed) {
          ctx.shadowColor = "rgba(251, 113, 133, 0.65)";
          ctx.shadowBlur = 16 * Math.abs(pulse);
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = isSelected ? 2.6 : 1.6;
        ctx.strokeStyle = isStressed ? "#fb7185" : isPositive ? "#4ade80" : sec.glowColor;
        ctx.stroke();
        if (isPositive) {
          const wavePhase = (time * 0.42 + sIdx * 0.21) % 1;
          const wx = plotX0 + plotW * wavePhase;
          const sampleIdx = Math.min(sampleCount - 1, Math.floor(wavePhase * (sampleCount - 1)));
          const cy = (topYs[sIdx][sampleIdx] + botYs[sIdx][sampleIdx]) * 0.5;
          const rh = Math.max(8, botYs[sIdx][sampleIdx] - topYs[sIdx][sampleIdx]);
          const rGrad = ctx.createRadialGradient(wx, cy, 2, wx, cy, rh * 1.4);
          rGrad.addColorStop(0, `rgba(134, 239, 172, ${0.38 * pulse})`);
          rGrad.addColorStop(1, "rgba(34, 197, 94, 0)");
          ctx.fillStyle = rGrad;
          ctx.fill();
        }
        ctx.restore();
        const rightTop = topYs[sIdx][sampleCount - 1];
        const rightBot = botYs[sIdx][sampleCount - 1];
        const rightMid = (rightTop + rightBot) * 0.5;
        rightCentersY.push(rightMid);
        if (state.screen === "playing") {
          const badgeX = plotX1 + 10;
          const badgeW = W - badgeX - 10;
          const badgeH = Math.max(compactH ? 34 : 44, Math.min(54, rightBot - rightTop + 6));
          const badgeY = clampNum(rightMid - badgeH * 0.5, plotY0, plotY1 - badgeH);
          this.hitRects.push({ id: sec.id, x: badgeX, y: badgeY, w: badgeW, h: badgeH });
          ctx.save();
          ctx.fillStyle = isSelected ? "rgba(20, 48, 74, 0.96)" : "rgba(10, 22, 37, 0.86)";
          ctx.strokeStyle = isStressed ? "rgba(251, 113, 133, 0.85)" : isPositive ? "rgba(74, 222, 128, 0.72)" : "rgba(148, 163, 184, 0.3)";
          ctx.lineWidth = isSelected ? 2 : 1.2;
          this.roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10);
          ctx.fill();
          ctx.stroke();
          const iconSize = compactH ? 26 : 34;
          const iconImg = this.icons[sec.id];
          if (iconImg) {
            ctx.drawImage(iconImg, badgeX + 6, badgeY + (badgeH - iconSize) * 0.5, iconSize, iconSize);
          }
          const textX = badgeX + iconSize + 12;
          ctx.fillStyle = "#f8fafc";
          ctx.font = `700 ${compactW ? 11.5 : 13}px ChakraPetch, sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(compactW ? sec.shortName : sec.name, textX, badgeY + badgeH * 0.34);
          const stabColor = sec.stability >= 66 ? "#4ade80" : sec.stability < 48 ? "#fb7185" : "#fcd34d";
          ctx.fillStyle = stabColor;
          ctx.font = `600 ${compactW ? 10.5 : 11.5}px VarelaRound, sans-serif`;
          ctx.fillText(
            `${Math.round(sec.workforceShare)}% jobs \u2022 ${Math.round(sec.stability)} stab`,
            textX,
            badgeY + badgeH * 0.7
          );
          ctx.restore();
        }
      }
      const reskillIntensity = state.policies.reskillingFunding / 100;
      const activeParticleCount = Math.floor(6 + reskillIntensity * 22);
      const speedMult = state.paused ? 0.15 : state.speed;
      ctx.save();
      for (let i = 0; i < activeParticleCount && i < this.particles.length; i++) {
        const p = this.particles[i];
        p.t = (p.t + dt * p.speed * (0.6 + reskillIntensity) * speedMult) % 1;
        const yStart = rightCentersY[p.fromIdx] ?? plotY0 + plotH * 0.2;
        const yEnd = rightCentersY[p.toIdx] ?? plotY0 + plotH * 0.7;
        const xStart = plotX0 + plotW * 0.32;
        const xEnd = plotX1 - 6;
        const ctrlX = (xStart + xEnd) * 0.55;
        const ctrlY = (yStart + yEnd) * 0.5 - 22;
        const inv = 1 - p.t;
        const px = inv * inv * xStart + 2 * inv * p.t * ctrlX + p.t * p.t * xEnd;
        const py = inv * inv * yStart + 2 * inv * p.t * ctrlY + p.t * p.t * yEnd;
        ctx.globalAlpha = Math.sin(p.t * Math.PI) * (0.45 + reskillIntensity * 0.5);
        ctx.fillStyle = p.hue;
        ctx.shadowColor = p.hue;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const sinceGrant = time - state.lastGrantTime;
      if (sinceGrant >= 0 && sinceGrant < 1.2) {
        const prog = sinceGrant / 1.2;
        ctx.save();
        ctx.strokeStyle = `rgba(74, 222, 128, ${0.75 * (1 - prog)})`;
        ctx.lineWidth = 4 * (1 - prog * 0.6);
        ctx.beginPath();
        ctx.arc(plotX0 + plotW * 0.5, plotY0 + plotH * 0.5, 40 + prog * Math.max(plotW, plotH) * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
    dispose() {
      window.removeEventListener("resize", this.handleResize);
      this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    }
  };
  function clampNum(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var HISTORY_LENGTH = 26;
  function createInitialSectors() {
    const specs = [
      {
        id: "clerical",
        name: "Cognitive & Clerical",
        shortName: "Clerical",
        iconPath: "assets/sprites/icon_clerical.png",
        color: "#38bdf8",
        glowColor: "#7dd3fc",
        description: "Office administration, scheduling, bookkeeping, and routine data analysis\u2014highly exposed to fast AI automation.",
        realWorldExamples: "Payroll clerks, customer support, paralegal research, scheduling",
        share: 26,
        pressure: 34,
        stability: 60
      },
      {
        id: "creative",
        name: "Creative & Media",
        shortName: "Creative",
        iconPath: "assets/sprites/icon_creative.png",
        color: "#a855f7",
        glowColor: "#d8b4fe",
        description: "Design, journalism, music, and video production\u2014AI changes workflows rapidly, rewarding human-AI co-creation.",
        realWorldExamples: "Graphic designers, writers, game artists, audio editors",
        share: 15,
        pressure: 28,
        stability: 64
      },
      {
        id: "care",
        name: "Human Care & Health",
        shortName: "Human Care",
        iconPath: "assets/sprites/icon_care.png",
        color: "#22c55e",
        glowColor: "#86efac",
        description: "Teaching, nursing, elder care, and counseling\u2014deeply human empathy jobs that grow stronger with smart investment.",
        realWorldExamples: "Nurses, teachers, physical therapists, community counselors",
        share: 22,
        pressure: 10,
        stability: 72
      },
      {
        id: "craft",
        name: "Skilled Craft & Trades",
        shortName: "Skilled Craft",
        iconPath: "assets/sprites/icon_craft.png",
        color: "#f59e0b",
        glowColor: "#fde68a",
        description: "Clean-energy technicians, electricians, carpenters, and precision makers\u2014hands-on physical skills in high demand.",
        realWorldExamples: "Solar installers, electricians, robotics repair, sustainable builders",
        share: 23,
        pressure: 15,
        stability: 70
      },
      {
        id: "tech",
        name: "AI & Tech Infrastructure",
        shortName: "AI & Tech",
        iconPath: "assets/sprites/icon_tech.png",
        color: "#14b8a6",
        glowColor: "#5eead4",
        description: "Data centers, AI safety auditors, cybersecurity, and software builders\u2014drives the national Productivity Dividend.",
        realWorldExamples: "AI safety testers, network engineers, data stewards, cloud ops",
        share: 14,
        pressure: 12,
        stability: 76
      }
    ];
    return specs.map((s) => ({
      id: s.id,
      name: s.name,
      shortName: s.shortName,
      iconPath: s.iconPath,
      color: s.color,
      glowColor: s.glowColor,
      description: s.description,
      realWorldExamples: s.realWorldExamples,
      workforceShare: s.share,
      automationPressure: s.pressure,
      stability: s.stability,
      pulseEnergy: s.stability >= 66 ? 0.35 : 0,
      history: Array.from({ length: HISTORY_LENGTH }, () => ({
        share: s.share,
        stability: s.stability
      }))
    }));
  }
  function createInitialMilestones() {
    return [
      {
        id: "cert_labs",
        tier: 1,
        title: "Community Tech Labs",
        requiredPoints: 70,
        unlocked: false,
        bonusSummary: "+25% Reskilling Speed",
        explanation: "Local libraries and high schools now offer hands-on AI co-pilot and clean-energy workshops for every resident."
      },
      {
        id: "cert_passport",
        tier: 2,
        title: "Portable Credential Passport",
        requiredPoints: 155,
        unlocked: false,
        bonusSummary: "+25% Disruption Shield & Faster Transitions",
        explanation: "Verified digital skill badges let workers prove what they know across any employer without starting over from scratch."
      },
      {
        id: "cert_grid",
        tier: 3,
        title: "Lifelong Learning Grid",
        requiredPoints: 245,
        unlocked: false,
        bonusSummary: "+40% Broad Living Standards Momentum",
        explanation: "Continuous micro-credentials keep the whole workforce ahead of new AI waves so productivity lifts every community."
      }
    ];
  }
  var SCHEDULED_DISRUPTIONS = [
    {
      id: "surge_admin_q3",
      quarter: 3,
      title: "Administrative Tech Surge",
      sectorId: "clerical",
      severity: 34,
      durationQuarters: 2,
      description: "Autonomous scheduling & accounting agents are rolling out across offices twice as fast as expected.",
      plainTip: "Deploy an Emergency Reskilling Grant or raise Reskilling Academies + Skill Credits to cushion clerical workers."
    },
    {
      id: "surge_creative_q6",
      quarter: 6,
      title: "Cognitive Automation Wave",
      sectorId: "creative",
      severity: 32,
      durationQuarters: 2,
      description: "Generative design & media pipelines are reshaping studio jobs overnight, stressing freelancers and junior creators.",
      plainTip: "Universal Skill Credits help freelancers keep healthcare and training stipends while shifting to human-led creative roles."
    },
    {
      id: "surge_logistics_q9",
      quarter: 9,
      title: "Autonomous Operations Leap",
      sectorId: "clerical",
      severity: 36,
      durationQuarters: 2,
      description: "AI supply-chain coordinators are automating routine logistics and back-office jobs nationwide.",
      plainTip: "Combine Care & Craft Growth with an Emergency Grant to move displaced workers smoothly into thriving sectors."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "tut_welcome",
      kicker: "Step 1 of 5 \u2022 Welcome, Future-of-Work Economist!",
      title: "Guide Society Through the AI Transition",
      body: "Hi! I\u2019m Maya, your civic economics advisor. Past industrial revolutions automated muscle power\u2014now AI automates office and creative tasks too. Your mission over 12 Quarters (3 Years) is to keep Broad Living Standards rising for everyone!",
      callout: "Goal: Finish Quarter 12 with high Living Standards, strong Workforce Readiness, and low Inequality."
    },
    {
      id: "tut_ribbons",
      kicker: "Step 2 of 5 \u2022 Reading the Job-Sector Ribbons",
      title: "Watch the Five Shifting Workforce Ribbons",
      body: "The flowing ribbons in the center show where people work. When a sector is thriving and stable, its ribbon glows emerald green and ripples upward! When rapid AI automation stresses a sector, it pulses amber or coral-red.",
      callout: "Tip: Click or tap any sector badge on the right side of the canvas to inspect its jobs and stability."
    },
    {
      id: "tut_metrics",
      kicker: "Step 3 of 5 \u2022 Your National Dashboard",
      title: "Track Four Vital Civic Gauges",
      body: "At the top, watch Broad Living Standards (your #1 score), Dividend Budget (funds created by AI productivity), Workforce Readiness (how prepared workers are), and Inequality Index (keep this low so gains are shared broadly!).",
      callout: "Hover or tap any top metric card anytime for a quick plain-language reminder.",
      spotlightSelector: ".hud-metrics"
    },
    {
      id: "tut_sliders",
      kicker: "Step 4 of 5 \u2022 Policy Sliders & Milestones",
      title: "Balance Four National Policies",
      body: "Use the bottom sliders to steer the economy: Dividend Sharing raises public budget from AI gains, Reskilling Academies unlocks 3 Skill Certification Milestones, Universal Skill Credits protect workers between jobs, and Care & Craft Growth expands human-centered careers.",
      callout: "Watch your net budget (+ or - per quarter) so you don\u2019t run out of funds!",
      spotlightSelector: ".policy-grid"
    },
    {
      id: "tut_grant",
      kicker: "Step 5 of 5 \u2022 Handling AI Surges & Glossary",
      title: "Deploy Emergency Grants & Explore Terms",
      body: 'When a sudden "Administrative Tech Surge" hits, press Emergency Reskilling Grant to cushion the shock and accelerate retraining! You can also open the Econ Glossary (?) anytime to learn real-world terms.',
      callout: "Ready? Let\u2019s launch Quarter 1 and build an inclusive future of work!",
      spotlightSelector: ".grant-dock"
    }
  ];
  var CONCEPT_DIALOGS = {
    first_surge: {
      id: "first_surge",
      kicker: "New Economic Event \u2022 Disruption Wave",
      title: "What Is an Administrative Tech Surge?",
      body: "Unlike a factory machine that replaces lifting, modern AI software can spread across thousands of offices in weeks. That creates a sudden drop in stability for Clerical & Cognitive jobs\u2014shown by the amber-red pulse on the ribbon.",
      callout: 'Try clicking "Emergency Reskilling Grant" on the bottom right or boosting Reskilling Academies to help workers move into growing sectors!'
    },
    portable_benefits: {
      id: "portable_benefits",
      kicker: "New Policy System \u2022 Safety Net",
      title: "Universal Skill Credits (Portable Benefits)",
      body: "Normally, benefits like health insurance, retirement savings, and training stipends are tied to one employer. Portable Benefits travel WITH the worker from job to job\u2014so changing careers or freelancing doesn\u2019t mean losing security.",
      callout: "Real-World Link: Portable benefits help families stay financially stable while adults learn new skills between careers."
    },
    first_milestone: {
      id: "first_milestone",
      kicker: "Milestone Unlocked \u2022 Skill Certification",
      title: "Skill Certification Milestone Reached!",
      body: "Your steady investment in Reskilling Academies paid off! National certification milestones make it much faster for employers to trust a worker\u2019s newly learned skills\u2014permanently speeding up transitions across the whole economy.",
      callout: "Keep funding Reskilling Academies to unlock all 3 Certification Tiers!"
    },
    inequality_warning: {
      id: "inequality_warning",
      kicker: "Civic Alert \u2022 Concentration Risk",
      title: "Why Inequality Matters for Everyone",
      body: "When AI boosts productivity but all the profits stay in a tiny corner of the economy, Inequality rises and Broad Living Standards stall\u2014even if total output looks high!",
      callout: "Try raising Dividend Sharing and Universal Skill Credits so the AI Productivity Dividend lifts every household."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      id: "g_dividend",
      term: "Productivity Dividend",
      definition: "Extra wealth and time created when AI and new technology help people produce more value with less effort.",
      realWorldExample: "Example: If AI cuts paperwork time in half, society can share part of those savings to fund schools and training."
    },
    {
      id: "g_reskilling",
      term: "Reskilling",
      definition: "Learning brand-new skills to move from a shrinking job field into a growing career path.",
      realWorldExample: "Example: A data-entry clerk training at a community tech lab to become a healthcare data coordinator or solar technician."
    },
    {
      id: "g_portable",
      term: "Portable Benefits (Universal Skill Credits)",
      definition: "Benefits like health coverage, paid leave, and learning stipends that belong to the worker instead of a single company.",
      realWorldExample: "Example: A freelance designer keeping their healthcare and tuition credits while switching between studios."
    },
    {
      id: "g_living_standards",
      term: "Broad Living Standards",
      definition: "How well everyday families can afford housing, healthcare, education, and meaningful work\u2014not just how rich the top 1% are.",
      realWorldExample: "Example: Rising wages and stable neighborhoods across towns, not just in one tech hub."
    },
    {
      id: "g_inequality",
      term: "Inequality Index",
      definition: "A measure of how unevenly income and opportunity are spread across society. Lower means gains are shared more fairly.",
      realWorldExample: "Example: Sharing productivity gains through training and portable benefits keeps the Inequality Index low."
    },
    {
      id: "g_cognitive",
      term: "Cognitive & Clerical Automation",
      definition: "Software and AI systems that can summarize documents, schedule meetings, or check spreadsheets\u2014tasks once done only by humans.",
      realWorldExample: "Example: AI assistants drafting routine invoices or answering basic customer-service tickets."
    },
    {
      id: "g_human_care",
      term: "Human-Centered Professions",
      definition: "Careers built on empathy, trust, mentoring, and physical care\u2014areas where human connection matters most.",
      realWorldExample: "Example: Teachers, nurses, elder-care specialists, therapists, and community coaches."
    },
    {
      id: "g_craft",
      term: "Skilled Craft & Trades",
      definition: "Hands-on technical work in the physical world that adapts to unique spaces and real-world problem solving.",
      realWorldExample: "Example: Clean-energy electricians, precision carpenters, HVAC specialists, and robotics maintenance techs."
    },
    {
      id: "g_certification",
      term: "Skill Certification Milestone",
      definition: "A trusted, bite-sized credential that proves someone mastered a practical skill\u2014faster and more affordable than a 4-year degree.",
      realWorldExample: "Example: A 12-week certified apprenticeship in battery grid repair or clinical patient navigation."
    },
    {
      id: "g_grant",
      term: "Emergency Reskilling Grant",
      definition: "Rapid public funding deployed during a sudden tech wave to cover living expenses and fast-track training for affected workers.",
      realWorldExample: "Example: A regional transition fund helping office workers retrain immediately after a major software rollout."
    }
  ];

  // src/simulation.ts
  var QUARTER_DURATION_SEC = 7.5;
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var EconomySim = class extends eventemitter3_default {
    state;
    historySampleAccum = 0;
    constructor(highScore = 0) {
      super();
      this.state = this.buildInitialState(highScore, "title");
    }
    buildInitialState(highScore, screen) {
      const policies = {
        dividendTax: 45,
        reskillingFunding: 50,
        skillCredits: 40,
        careCraftIncentives: 45
      };
      const st = {
        screen,
        quarter: 1,
        maxQuarters: 12,
        quarterProgress: 0,
        elapsedSeconds: 0,
        paused: false,
        speed: 1,
        livingStandards: 62,
        livingStandardsDelta: 0,
        productivityDividend: 72,
        netBudgetPerQuarter: 4,
        workforceReadiness: 50,
        inequalityIndex: 42,
        certificationPoints: 18,
        sectors: createInitialSectors(),
        policies,
        milestones: createInitialMilestones(),
        activeEvent: null,
        eventsHandled: 0,
        grantsUsed: 0,
        emergencyGrantCooldown: 0,
        emergencyGrantCost: 24,
        tutorialStep: 0,
        activeConcept: null,
        seenConcepts: [],
        selectedSectorId: null,
        glossaryOpen: false,
        score: 620,
        highScore,
        outcomeGrade: "B",
        outcomeHeadline: "",
        outcomeSummary: "",
        outcomeTip: "",
        lastGrantTime: -10,
        lastMilestoneTime: -10
      };
      this.recomputeBudgetRate(st);
      return st;
    }
    startNewGame(skipTutorial = false) {
      const prevHigh = this.state.highScore;
      this.state = this.buildInitialState(prevHigh, "playing");
      this.state.tutorialStep = skipTutorial ? -1 : 0;
      this.state.paused = !skipTutorial;
      this.historySampleAccum = 0;
      this.emit("change");
    }
    advanceTutorial() {
      if (this.state.tutorialStep < 0) return;
      if (this.state.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
        this.state.tutorialStep = -1;
        this.state.paused = false;
      } else {
        this.state.tutorialStep += 1;
      }
      this.emit("change");
    }
    skipTutorial() {
      this.state.tutorialStep = -1;
      this.state.paused = false;
      this.emit("change");
    }
    dismissConcept() {
      if (!this.state.activeConcept) return;
      this.state.activeConcept = null;
      if (this.state.tutorialStep < 0 && !this.state.glossaryOpen) {
        this.state.paused = false;
      }
      this.emit("change");
    }
    toggleGlossary(force) {
      const next = force ?? !this.state.glossaryOpen;
      this.state.glossaryOpen = next;
      if (next) {
        this.state.paused = true;
      } else if (this.state.tutorialStep < 0 && !this.state.activeConcept) {
        this.state.paused = false;
      }
      this.emit("change");
    }
    selectSector(id) {
      this.state.selectedSectorId = this.state.selectedSectorId === id ? null : id;
      this.emit("change");
    }
    togglePause() {
      if (this.state.screen !== "playing") return;
      if (this.state.tutorialStep >= 0 || this.state.activeConcept || this.state.glossaryOpen) {
        return;
      }
      this.state.paused = !this.state.paused;
      this.emit("change");
    }
    setPaused(paused) {
      this.state.paused = paused;
      this.emit("change");
    }
    toggleSpeed() {
      this.state.speed = this.state.speed === 1 ? 2 : 1;
      this.emit("change");
    }
    setPolicy(key, value) {
      const clamped = Math.round(clamp(value, 0, 100));
      if (this.state.policies[key] === clamped) return;
      this.state.policies[key] = clamped;
      this.recomputeBudgetRate(this.state);
      if (key === "skillCredits" && this.state.screen === "playing" && this.state.tutorialStep < 0 && Math.abs(clamped - 40) >= 15) {
        this.triggerConceptOnce("portable_benefits");
      }
      this.emit("change");
    }
    canDeployEmergencyGrant() {
      const s = this.state;
      return s.screen === "playing" && s.emergencyGrantCooldown <= 0 && s.productivityDividend >= s.emergencyGrantCost;
    }
    triggerEmergencyGrant() {
      if (!this.canDeployEmergencyGrant()) return false;
      const s = this.state;
      s.productivityDividend = Math.max(0, s.productivityDividend - s.emergencyGrantCost);
      s.emergencyGrantCooldown = 1;
      s.grantsUsed += 1;
      s.lastGrantTime = s.elapsedSeconds;
      s.certificationPoints = Math.min(300, s.certificationPoints + 24);
      s.workforceReadiness = clamp(s.workforceReadiness + 6.5, 0, 100);
      if (s.activeEvent && !s.activeEvent.grantMitigated) {
        s.activeEvent.grantMitigated = true;
        s.activeEvent.severity *= 0.35;
        s.eventsHandled += 1;
      }
      for (const sec of s.sectors) {
        if (sec.stability < 70 || s.activeEvent && s.activeEvent.sectorId === sec.id) {
          sec.stability = clamp(sec.stability + 14, 0, 100);
          sec.pulseEnergy = 1;
        } else {
          sec.stability = clamp(sec.stability + 4, 0, 100);
          sec.pulseEnergy = Math.max(sec.pulseEnergy, 0.55);
        }
      }
      this.checkMilestones();
      this.emit("grant");
      this.emit("change");
      return true;
    }
    getUnlockedMilestoneCount() {
      return this.state.milestones.filter((m) => m.unlocked).length;
    }
    recomputeBudgetRate(s) {
      const techShare = s.sectors.find((x) => x.id === "tech")?.workforceShare ?? 14;
      const aiMaturity = 1 + (s.quarter - 1) * 0.085;
      const taxDrag = s.policies.dividendTax > 72 ? 1 - (s.policies.dividendTax - 72) * 7e-3 : 1;
      const grossDividend = (16 + techShare * 1.15) * aiMaturity * (0.28 + s.policies.dividendTax / 100 * 1.08) * taxDrag;
      const spending = s.policies.reskillingFunding * 0.17 + s.policies.skillCredits * 0.16 + s.policies.careCraftIncentives * 0.15;
      s.netBudgetPerQuarter = Math.round((grossDividend - spending) * 10) / 10;
    }
    triggerConceptOnce(id) {
      if (this.state.seenConcepts.includes(id)) return;
      const dialog = CONCEPT_DIALOGS[id];
      if (!dialog) return;
      this.state.seenConcepts.push(id);
      if (!this.state.activeConcept && this.state.tutorialStep < 0) {
        this.state.activeConcept = dialog;
        this.state.paused = true;
      }
    }
    checkMilestones() {
      const s = this.state;
      let newlyUnlocked = false;
      for (const m of s.milestones) {
        if (!m.unlocked && s.certificationPoints >= m.requiredPoints) {
          m.unlocked = true;
          newlyUnlocked = true;
          s.lastMilestoneTime = s.elapsedSeconds;
          this.emit("milestone", m.title);
        }
      }
      if (newlyUnlocked) {
        this.triggerConceptOnce("first_milestone");
      }
    }
    step(rawDt) {
      const dt = clamp(rawDt, 0, 0.25);
      const s = this.state;
      if (s.screen === "title") {
        s.elapsedSeconds += dt;
        return;
      }
      if (s.screen !== "playing") {
        s.elapsedSeconds += dt;
        return;
      }
      s.elapsedSeconds += dt;
      if (s.paused) return;
      const simDt = dt * s.speed;
      const qFrac = simDt / QUARTER_DURATION_SEC;
      this.applyContinuousEconomics(qFrac);
      s.quarterProgress += qFrac;
      this.historySampleAccum += qFrac;
      if (this.historySampleAccum >= 0.45) {
        this.historySampleAccum -= 0.45;
        this.recordRibbonHistory();
      }
      while (s.quarterProgress >= 1 && s.screen === "playing") {
        s.quarterProgress -= 1;
        this.advanceQuarter();
      }
      this.emit("change");
    }
    /** Deterministic advancement for window.game.sim(seconds) */
    simSeconds(seconds) {
      const wasPaused = this.state.paused;
      this.state.paused = false;
      const stepSize = 0.1;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const d = Math.min(stepSize, remaining);
        this.step(d);
        remaining -= d;
      }
      this.state.paused = wasPaused;
      this.emit("change");
    }
    applyContinuousEconomics(qFrac) {
      const s = this.state;
      const p = s.policies;
      this.recomputeBudgetRate(s);
      s.productivityDividend = clamp(
        s.productivityDividend + s.netBudgetPerQuarter * qFrac,
        0,
        220
      );
      const fundingEfficiency = s.productivityDividend <= 1 && s.netBudgetPerQuarter < 0 ? 0.48 : 1;
      const milestoneCount = this.getUnlockedMilestoneCount();
      const reskillBonus = 1 + (milestoneCount >= 1 ? 0.25 : 0) + (milestoneCount >= 2 ? 0.2 : 0);
      const disruptionShield = milestoneCount >= 2 ? 0.75 : 1;
      const lifelongBonus = milestoneCount >= 3 ? 1.32 : 1;
      const certGain = (p.reskillingFunding * 0.44 * fundingEfficiency + 2) * qFrac;
      s.certificationPoints = clamp(s.certificationPoints + certGain, 0, 300);
      this.checkMilestones();
      const activeEvt = s.activeEvent;
      const reskillPower = p.reskillingFunding / 100 * fundingEfficiency * reskillBonus;
      const portableBuffer = p.skillCredits / 100 * fundingEfficiency;
      const careCraftBoost = p.careCraftIncentives / 100 * fundingEfficiency;
      let displacedPool = 0;
      for (const sec of s.sectors) {
        const isEventTarget = activeEvt !== null && activeEvt.sectorId === sec.id;
        const eventShock = isEventTarget ? activeEvt.severity * disruptionShield : 0;
        let targetPressure = 12;
        if (sec.id === "clerical") {
          targetPressure = 34 + s.quarter * 3.6 + eventShock;
        } else if (sec.id === "creative") {
          targetPressure = 26 + s.quarter * 2.8 + eventShock;
        } else if (sec.id === "craft") {
          targetPressure = 14 + s.quarter * 1.1 + eventShock * 0.6;
        } else if (sec.id === "care") {
          targetPressure = 9 + s.quarter * 0.5;
        } else if (sec.id === "tech") {
          targetPressure = 11 + s.quarter * 0.8;
        }
        sec.automationPressure += (clamp(targetPressure, 5, 98) - sec.automationPressure) * Math.min(1, qFrac * 2.2);
        let targetStability = 65;
        if (sec.id === "clerical" || sec.id === "creative") {
          const pressureDrag = sec.automationPressure * 0.56;
          const policySupport = reskillPower * 26 + portableBuffer * 28 + p.dividendTax / 100 * 8;
          targetStability = 74 - pressureDrag + policySupport;
        } else if (sec.id === "care" || sec.id === "craft") {
          targetStability = 58 + careCraftBoost * 34 + portableBuffer * 14 - sec.automationPressure * 0.16;
        } else {
          const taxPenalty = p.dividendTax > 70 ? (p.dividendTax - 70) * 0.45 : 0;
          targetStability = 72 + reskillPower * 16 - taxPenalty;
        }
        const prevStability = sec.stability;
        sec.stability = clamp(
          sec.stability + (clamp(targetStability, 15, 98) - sec.stability) * Math.min(1, qFrac * 1.9),
          12,
          99
        );
        const stabTrend = (sec.stability - prevStability) / Math.max(1e-3, qFrac);
        let desiredPulse = 0;
        if (isEventTarget && !activeEvt.grantMitigated) {
          desiredPulse = -0.95;
        } else if (sec.stability < 48) {
          desiredPulse = -clamp((48 - sec.stability) / 26, 0.25, 0.9);
        } else if (sec.stability >= 66 || stabTrend > 1.8) {
          desiredPulse = clamp((sec.stability - 58) / 34 + Math.max(0, stabTrend * 0.04), 0.25, 1);
        }
        sec.pulseEnergy += (desiredPulse - sec.pulseEnergy) * Math.min(1, qFrac * 3.5);
        if (sec.id === "clerical" || sec.id === "creative") {
          const outflow = Math.max(0, (sec.automationPressure - 22) * 0.045) * qFrac;
          const actualOut = Math.min(sec.workforceShare - 7, outflow);
          if (actualOut > 0) {
            sec.workforceShare -= actualOut;
            displacedPool += actualOut;
          }
        }
      }
      if (displacedPool > 0) {
        const careWeight = 0.34 + careCraftBoost * 0.55;
        const craftWeight = 0.34 + careCraftBoost * 0.5;
        const techWeight = 0.24 + reskillPower * 0.45;
        const totalW = careWeight + craftWeight + techWeight;
        const care = s.sectors.find((x) => x.id === "care");
        const craft = s.sectors.find((x) => x.id === "craft");
        const tech = s.sectors.find((x) => x.id === "tech");
        care.workforceShare += displacedPool * (careWeight / totalW);
        craft.workforceShare += displacedPool * (craftWeight / totalW);
        tech.workforceShare += displacedPool * (techWeight / totalW);
      }
      const sumShares = s.sectors.reduce((acc, x) => acc + x.workforceShare, 0);
      if (sumShares > 0) {
        for (const sec of s.sectors) {
          sec.workforceShare = sec.workforceShare / sumShares * 100;
        }
      }
      const weightedStability = s.sectors.reduce(
        (acc, sec) => acc + sec.stability * (sec.workforceShare / 100),
        0
      );
      const targetReadiness = clamp(
        34 + p.reskillingFunding * 0.42 * fundingEfficiency + milestoneCount * 10 + p.skillCredits * 0.14 * fundingEfficiency,
        15,
        99
      );
      s.workforceReadiness += (targetReadiness - s.workforceReadiness) * Math.min(1, qFrac * 1.4);
      const aiConcentrationPressure = 42 + s.quarter * 2.7 + (activeEvt && !activeEvt.grantMitigated ? 8 : 0);
      const equalizer = (p.dividendTax * 0.32 + p.skillCredits * 0.34 + p.careCraftIncentives * 0.2) * fundingEfficiency + milestoneCount * 3.5;
      const targetInequality = clamp(aiConcentrationPressure - equalizer + 14, 12, 92);
      s.inequalityIndex += (targetInequality - s.inequalityIndex) * Math.min(1, qFrac * 1.3);
      const equityBonus = (50 - s.inequalityIndex) * 0.42;
      const targetLiving = clamp(
        (weightedStability * 0.62 + s.workforceReadiness * 0.3 + equityBonus + 8) * (lifelongBonus > 1 ? 1.07 : 1),
        10,
        99
      );
      const prevLiving = s.livingStandards;
      s.livingStandards += (targetLiving - s.livingStandards) * Math.min(1, qFrac * 1.45);
      s.livingStandardsDelta = (s.livingStandards - prevLiving) / Math.max(0.01, qFrac);
      s.score = Math.round(
        s.livingStandards * 10 + s.workforceReadiness * 4 + (100 - s.inequalityIndex) * 4 + milestoneCount * 120 + s.eventsHandled * 80
      );
      if (s.score > s.highScore) {
        s.highScore = s.score;
      }
      if (s.inequalityIndex >= 58 && s.quarter >= 2) {
        this.triggerConceptOnce("inequality_warning");
      }
    }
    recordRibbonHistory() {
      for (const sec of this.state.sectors) {
        sec.history.push({
          share: sec.workforceShare,
          stability: sec.stability
        });
        if (sec.history.length > HISTORY_LENGTH) {
          sec.history.shift();
        }
      }
    }
    advanceQuarter() {
      const s = this.state;
      if (s.activeEvent) {
        s.activeEvent.remainingQuarters -= 1;
        if (s.activeEvent.remainingQuarters <= 0) {
          s.activeEvent = null;
        }
      }
      if (s.emergencyGrantCooldown > 0) {
        s.emergencyGrantCooldown -= 1;
      }
      if (s.livingStandards < 20) {
        this.finishTerm(true);
        return;
      }
      if (s.quarter >= s.maxQuarters) {
        this.finishTerm(false);
        return;
      }
      s.quarter += 1;
      this.emit("quarter", s.quarter);
      const sched = SCHEDULED_DISRUPTIONS.find((d) => d.quarter === s.quarter);
      if (sched) {
        s.activeEvent = {
          id: sched.id,
          quarterTriggered: sched.quarter,
          title: sched.title,
          sectorId: sched.sectorId,
          severity: sched.severity,
          remainingQuarters: sched.durationQuarters,
          totalQuarters: sched.durationQuarters,
          description: sched.description,
          plainTip: sched.plainTip,
          grantMitigated: false
        };
        this.emit("disruption", sched.title);
        if (sched.quarter === 3) {
          this.triggerConceptOnce("first_surge");
        }
      } else if (s.quarter === 2) {
        this.triggerConceptOnce("portable_benefits");
      }
    }
    finishTerm(earlyCrisis) {
      const s = this.state;
      s.screen = "gameover";
      s.paused = true;
      s.activeConcept = null;
      s.tutorialStep = -1;
      const unlocked = this.getUnlockedMilestoneCount();
      const composite = s.livingStandards * 0.55 + s.workforceReadiness * 0.25 + (100 - s.inequalityIndex) * 0.2 + unlocked * 3;
      if (earlyCrisis || composite < 45) {
        s.outcomeGrade = "D";
        s.outcomeHeadline = "Uneven Transition \u2014 Communities Left Behind";
        s.outcomeSummary = "Rapid AI adoption outpaced reskilling and safety nets, causing living standards to dip sharply.";
        s.outcomeTip = "Next Run: Raise Reskilling Academies early to unlock Certification Milestones and save budget for Emergency Grants during AI surges.";
      } else if (composite < 60) {
        s.outcomeGrade = "C";
        s.outcomeHeadline = "Bumpy Adaptation \u2014 Mixed Results";
        s.outcomeSummary = "The economy weathered major automation waves, though inequality and transition stress held back broad prosperity.";
        s.outcomeTip = "Next Run: Pair Universal Skill Credits (portable benefits) with Care & Craft Growth so displaced workers land in thriving jobs.";
      } else if (composite < 73) {
        s.outcomeGrade = "B";
        s.outcomeHeadline = "Resilient Workforce \u2014 Steady Progress";
        s.outcomeSummary = "Smart investments in reskilling and human-centered jobs kept most households stable through three years of AI change.";
        s.outcomeTip = "Next Run: Unlock all 3 Skill Certification Milestones to push Broad Living Standards above 80!";
      } else if (composite < 84) {
        s.outcomeGrade = "A";
        s.outcomeHeadline = "Inclusive Prosperity \u2014 Shared AI Dividend!";
        s.outcomeSummary = "Workers transitioned smoothly from automated clerical tasks into thriving care, craft, and tech roles while inequality stayed low.";
        s.outcomeTip = "Real-World Takeaway: Technology boosts living standards broadly when societies pair innovation with lifelong learning and portable benefits.";
      } else {
        s.outcomeGrade = "S";
        s.outcomeHeadline = "Workforce Horizon Visionary!";
        s.outcomeSummary = "An exemplary national transition! Broad Living Standards soared, every Certification Milestone unlocked, and AI surges became opportunities.";
        s.outcomeTip = "You balanced productivity, reskilling, portable benefits, and human-centered work like a master civic economist!";
      }
      this.emit("gameover", s.outcomeGrade);
      this.emit("change");
    }
  };

  // src/ui.ts
  var DashboardUI = class {
    root;
    sim;
    audio;
    lastScreen = "";
    lastModalKey = "";
    // Cached DOM refs for fast live updates without thrashing sliders
    elQuarterLabel;
    elQuarterSub;
    elQuarterProgress;
    elBtnPause;
    elBtnSpeed;
    elBtnMute;
    elValLiving;
    elBarLiving;
    elDeltaLiving;
    elCardLiving;
    elValBudget;
    elBarBudget;
    elDeltaBudget;
    elValReady;
    elBarReady;
    elDeltaReady;
    elValIneq;
    elBarIneq;
    elDeltaIneq;
    elCardIneq;
    elEventBanner;
    elSectorPopover;
    elBtnGrant;
    elGrantMeta;
    elCertPips;
    elModalHost;
    elTitleHost;
    elHudTop;
    elHudMid;
    elHudBottom;
    sliderInputs = {};
    sliderValEls = {};
    constructor(root, sim, audio) {
      this.root = root;
      this.sim = sim;
      this.audio = audio;
      this.buildShell();
      this.sync();
    }
    buildShell() {
      this.root.innerHTML = `
      <header class="hud-top hidden">
        <div class="hud-cluster hud-time interactive">
          <div class="quarter-badge">
            <span class="quarter-label" data-ref="quarterLabel">Y1 Q1</span>
            <span class="quarter-sub" data-ref="quarterSub">Quarter 1 / 12</span>
            <div class="quarter-progress-track">
              <div class="quarter-progress-fill" data-ref="quarterProgress"></div>
            </div>
          </div>
          <button class="icon-btn" data-action="pause" title="Play / Pause (Space)">\u23F8</button>
          <button class="icon-btn" data-action="speed" title="Toggle Speed (1x / 2x)">1x</button>
        </div>

        <div class="hud-metrics">
          <div class="metric-card primary interactive" data-ref="cardLiving" data-glossary="g_living_standards" title="Broad Living Standards: Primary goal! Click to learn more.">
            <div class="metric-header">
              <span class="metric-name">Living Standards</span>
              <span class="metric-value" style="color: var(--emerald)" data-ref="valLiving">62</span>
            </div>
            <div class="metric-bar"><div class="metric-bar-fill" style="background: var(--emerald)" data-ref="barLiving"></div></div>
            <div class="metric-delta" data-ref="deltaLiving">Primary Goal</div>
          </div>

          <div class="metric-card interactive" data-glossary="g_dividend" title="Productivity Dividend Budget generated by AI adoption. Click to learn more.">
            <div class="metric-header">
              <span class="metric-name">Dividend Budget</span>
              <span class="metric-value" style="color: var(--amber)" data-ref="valBudget">72</span>
            </div>
            <div class="metric-bar"><div class="metric-bar-fill" style="background: var(--amber)" data-ref="barBudget"></div></div>
            <div class="metric-delta" data-ref="deltaBudget">+4.0 / Q</div>
          </div>

          <div class="metric-card interactive" data-glossary="g_reskilling" title="Workforce Readiness: How prepared workers are for AI shifts. Click to learn more.">
            <div class="metric-header">
              <span class="metric-name">Workforce Ready</span>
              <span class="metric-value" style="color: var(--cyan)" data-ref="valReady">50%</span>
            </div>
            <div class="metric-bar"><div class="metric-bar-fill" style="background: var(--cyan)" data-ref="barReady"></div></div>
            <div class="metric-delta" data-ref="deltaReady">0/3 Certs</div>
          </div>

          <div class="metric-card interactive" data-ref="cardIneq" data-glossary="g_inequality" title="Inequality Index: Lower is better! Keeps AI gains shared broadly.">
            <div class="metric-header">
              <span class="metric-name">Inequality Index</span>
              <span class="metric-value" style="color: var(--violet)" data-ref="valIneq">42</span>
            </div>
            <div class="metric-bar"><div class="metric-bar-fill" style="background: var(--violet)" data-ref="barIneq"></div></div>
            <div class="metric-delta" data-ref="deltaIneq">Lower is fairer</div>
          </div>
        </div>

        <div class="hud-cluster hud-actions interactive">
          <button class="icon-btn" data-action="glossary" title="Open Econ Glossary (G)">? Glossary</button>
          <button class="icon-btn" data-action="mute" title="Toggle Sound (M)">\u{1F50A}</button>
          <button class="icon-btn" data-action="restart" title="Restart Simulation">\u21BB</button>
        </div>
      </header>

      <main class="hud-mid hidden">
        <div class="event-banner interactive hidden" data-ref="eventBanner"></div>
        <div class="sector-popover interactive hidden" data-ref="sectorPopover"></div>
      </main>

      <footer class="hud-bottom interactive hidden">
        <div class="policy-grid">
          <div class="policy-control">
            <div class="policy-top">
              <label class="policy-label" for="sl-dividendTax">Dividend Sharing</label>
              <span class="policy-val" data-val="dividendTax">45%</span>
            </div>
            <input id="sl-dividendTax" class="policy-slider" type="range" min="0" max="100" step="1" data-policy="dividendTax" />
            <div class="policy-sub"><span>Funds budget & equity</span><span>AI Tax</span></div>
          </div>

          <div class="policy-control">
            <div class="policy-top">
              <label class="policy-label" for="sl-reskillingFunding">Reskilling Academies</label>
              <span class="policy-val" data-val="reskillingFunding">50%</span>
            </div>
            <input id="sl-reskillingFunding" class="policy-slider" type="range" min="0" max="100" step="1" data-policy="reskillingFunding" />
            <div class="cert-pips" data-ref="certPips" title="Skill Certification Milestones (Tier 1\u20133)"></div>
          </div>

          <div class="policy-control">
            <div class="policy-top">
              <label class="policy-label" for="sl-skillCredits">Universal Skill Credits</label>
              <span class="policy-val" data-val="skillCredits">40%</span>
            </div>
            <input id="sl-skillCredits" class="policy-slider" type="range" min="0" max="100" step="1" data-policy="skillCredits" />
            <div class="policy-sub"><span>Portable benefits</span><span>Safety Net</span></div>
          </div>

          <div class="policy-control">
            <div class="policy-top">
              <label class="policy-label" for="sl-careCraftIncentives">Care & Craft Growth</label>
              <span class="policy-val" data-val="careCraftIncentives">45%</span>
            </div>
            <input id="sl-careCraftIncentives" class="policy-slider" type="range" min="0" max="100" step="1" data-policy="careCraftIncentives" />
            <div class="policy-sub"><span>Human-centered jobs</span><span>Job Creation</span></div>
          </div>
        </div>

        <div class="grant-dock">
          <button class="btn-grant" data-action="grant" data-ref="btnGrant">Emergency Grant</button>
          <div class="grant-meta" data-ref="grantMeta">Cost: 24 Budget \u2022 Ready</div>
        </div>
      </footer>

      <div data-ref="titleHost"></div>
      <div data-ref="modalHost"></div>
    `;
      const q = (sel) => this.root.querySelector(sel);
      this.elHudTop = q(".hud-top");
      this.elHudMid = q(".hud-mid");
      this.elHudBottom = q(".hud-bottom");
      this.elTitleHost = q('[data-ref="titleHost"]');
      this.elModalHost = q('[data-ref="modalHost"]');
      this.elQuarterLabel = q('[data-ref="quarterLabel"]');
      this.elQuarterSub = q('[data-ref="quarterSub"]');
      this.elQuarterProgress = q('[data-ref="quarterProgress"]');
      this.elBtnPause = q('[data-action="pause"]');
      this.elBtnSpeed = q('[data-action="speed"]');
      this.elBtnMute = q('[data-action="mute"]');
      this.elValLiving = q('[data-ref="valLiving"]');
      this.elBarLiving = q('[data-ref="barLiving"]');
      this.elDeltaLiving = q('[data-ref="deltaLiving"]');
      this.elCardLiving = q('[data-ref="cardLiving"]');
      this.elValBudget = q('[data-ref="valBudget"]');
      this.elBarBudget = q('[data-ref="barBudget"]');
      this.elDeltaBudget = q('[data-ref="deltaBudget"]');
      this.elValReady = q('[data-ref="valReady"]');
      this.elBarReady = q('[data-ref="barReady"]');
      this.elDeltaReady = q('[data-ref="deltaReady"]');
      this.elValIneq = q('[data-ref="valIneq"]');
      this.elBarIneq = q('[data-ref="barIneq"]');
      this.elDeltaIneq = q('[data-ref="deltaIneq"]');
      this.elCardIneq = q('[data-ref="cardIneq"]');
      this.elEventBanner = q('[data-ref="eventBanner"]');
      this.elSectorPopover = q('[data-ref="sectorPopover"]');
      this.elBtnGrant = q('[data-ref="btnGrant"]');
      this.elGrantMeta = q('[data-ref="grantMeta"]');
      this.elCertPips = q('[data-ref="certPips"]');
      const policyKeys = [
        "dividendTax",
        "reskillingFunding",
        "skillCredits",
        "careCraftIncentives"
      ];
      for (const key of policyKeys) {
        const input = q(`[data-policy="${key}"]`);
        const valEl = q(`[data-val="${key}"]`);
        this.sliderInputs[key] = input;
        this.sliderValEls[key] = valEl;
        input.addEventListener("input", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playTick();
          this.sim.setPolicy(key, Number(input.value));
        });
      }
      this.elBtnPause.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.togglePause();
      });
      this.elBtnSpeed.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.toggleSpeed();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteIcon();
      });
      q('[data-action="glossary"]').addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.toggleGlossary();
      });
      q('[data-action="restart"]').addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.startNewGame(true);
      });
      this.elBtnGrant.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerEmergencyGrant();
      });
      this.root.querySelectorAll("[data-glossary]").forEach((card) => {
        card.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.sim.toggleGlossary(true);
        });
      });
    }
    syncMuteIcon() {
      this.elBtnMute.innerHTML = this.audio.isMuted() ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>` : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    }
    sync() {
      const s = this.sim.state;
      const showHud = s.screen !== "title";
      this.elHudTop.classList.toggle("hidden", !showHud);
      this.elHudMid.classList.toggle("hidden", !showHud);
      this.elHudBottom.classList.toggle("hidden", !showHud);
      if (s.screen === "title") {
        if (this.lastScreen !== "title") {
          this.renderTitleOverlay(s);
        }
      } else if (this.lastScreen === "title") {
        this.elTitleHost.innerHTML = "";
      }
      this.lastScreen = s.screen;
      const year = Math.floor((s.quarter - 1) / 4) + 1;
      const qInYear = (s.quarter - 1) % 4 + 1;
      this.elQuarterLabel.textContent = `Y${year} Q${qInYear}`;
      this.elQuarterSub.textContent = `Quarter ${s.quarter} / ${s.maxQuarters}`;
      this.elQuarterProgress.style.width = `${Math.round(s.quarterProgress * 100)}%`;
      this.elBtnPause.textContent = s.paused ? "\u25B6" : "\u23F8";
      this.elBtnPause.classList.toggle("active", s.paused);
      this.elBtnSpeed.textContent = `${s.speed}x`;
      this.elBtnSpeed.classList.toggle("active", s.speed === 2);
      this.syncMuteIcon();
      const living = Math.round(s.livingStandards);
      this.elValLiving.textContent = `${living}`;
      this.elBarLiving.style.width = `${living}%`;
      const lDelta = s.livingStandardsDelta;
      this.elDeltaLiving.textContent = lDelta > 0.35 ? `\u25B2 Rising (+${lDelta.toFixed(1)}/Q)` : lDelta < -0.35 ? `\u25BC Falling (${lDelta.toFixed(1)}/Q)` : "\u2022 Steady";
      this.elDeltaLiving.style.color = lDelta > 0.35 ? "#4ade80" : lDelta < -0.35 ? "#fb7185" : "#94a3b8";
      this.elCardLiving.classList.toggle("warn", living < 42);
      const bud = Math.round(s.productivityDividend);
      this.elValBudget.textContent = `${bud}`;
      this.elBarBudget.style.width = `${Math.min(100, bud / 150 * 100)}%`;
      const sign = s.netBudgetPerQuarter >= 0 ? "+" : "";
      this.elDeltaBudget.textContent = `${sign}${s.netBudgetPerQuarter.toFixed(1)} / Q`;
      this.elDeltaBudget.style.color = s.netBudgetPerQuarter >= 0 ? "#fcd34d" : "#fb7185";
      const ready = Math.round(s.workforceReadiness);
      const unlockedCount = s.milestones.filter((m) => m.unlocked).length;
      this.elValReady.textContent = `${ready}%`;
      this.elBarReady.style.width = `${ready}%`;
      this.elDeltaReady.textContent = `${unlockedCount}/3 Cert Milestones`;
      const ineq = Math.round(s.inequalityIndex);
      this.elValIneq.textContent = `${ineq}`;
      this.elBarIneq.style.width = `${ineq}%`;
      this.elBarIneq.style.background = ineq > 56 ? "var(--coral)" : ineq < 36 ? "var(--emerald)" : "var(--violet)";
      this.elValIneq.style.color = ineq > 56 ? "var(--coral)" : ineq < 36 ? "var(--emerald)" : "var(--violet)";
      this.elDeltaIneq.textContent = ineq > 56 ? "High concentration!" : ineq < 36 ? "Broadly shared!" : "Balanced";
      this.elCardIneq.classList.toggle("warn", ineq > 56);
      Object.keys(s.policies).forEach((k) => {
        const inp = this.sliderInputs[k];
        const val = this.sliderValEls[k];
        if (inp && Number(inp.value) !== s.policies[k]) {
          inp.value = String(s.policies[k]);
        }
        if (val) {
          val.textContent = `${s.policies[k]}%`;
        }
      });
      let prevReq = 0;
      this.elCertPips.innerHTML = s.milestones.map((m) => {
        const span = m.requiredPoints - prevReq;
        const pct = Math.max(0, Math.min(100, (s.certificationPoints - prevReq) / span * 100));
        prevReq = m.requiredPoints;
        return `<div class="cert-pip ${m.unlocked ? "unlocked" : ""}" title="Tier ${m.tier}: ${m.title} (${m.bonusSummary})"><div class="cert-pip-fill" style="width:${pct}%"></div></div>`;
      }).join("");
      const canGrant = this.sim.canDeployEmergencyGrant();
      this.elBtnGrant.disabled = !canGrant;
      this.elBtnGrant.classList.toggle("urgent", canGrant && s.activeEvent !== null && !s.activeEvent.grantMitigated);
      if (s.emergencyGrantCooldown > 0) {
        this.elGrantMeta.textContent = `Recharging (${s.emergencyGrantCooldown}Q)`;
      } else if (s.productivityDividend < s.emergencyGrantCost) {
        this.elGrantMeta.textContent = `Need ${s.emergencyGrantCost} Budget`;
      } else {
        this.elGrantMeta.textContent = `Cost: ${s.emergencyGrantCost} Budget \u2022 Ready`;
      }
      if (s.activeEvent && s.screen === "playing") {
        const ev = s.activeEvent;
        this.elEventBanner.classList.remove("hidden");
        this.elEventBanner.classList.toggle("mitigated", ev.grantMitigated);
        this.elEventBanner.innerHTML = `
        <span class="event-tag">${ev.grantMitigated ? "GRANT ACTIVE" : "AI SURGE ALERT"} \u2022 ${ev.remainingQuarters}Q</span>
        <div class="event-text">
          <strong>${ev.title}:</strong> ${ev.description}
        </div>
      `;
      } else {
        this.elEventBanner.classList.add("hidden");
      }
      if (s.selectedSectorId && s.screen === "playing") {
        const sec = s.sectors.find((x) => x.id === s.selectedSectorId);
        if (sec) {
          this.elSectorPopover.classList.remove("hidden");
          this.elSectorPopover.innerHTML = `
          <div class="sector-popover-head">
            <span class="sector-popover-title" style="color:${sec.glowColor}">${sec.name}</span>
            <button class="sector-popover-close" data-close-sector="1" aria-label="Close">\u2715</button>
          </div>
          <div>${sec.description}</div>
          <div style="margin-top:6px; color:#fde68a; font-size:11.5px;"><strong>Roles:</strong> ${sec.realWorldExamples}</div>
          <div style="margin-top:6px; display:flex; justify-content:space-between; font-family:var(--font-display); font-size:12px;">
            <span>AI Pressure: ${Math.round(sec.automationPressure)}%</span>
            <span>Stability: ${Math.round(sec.stability)}</span>
          </div>
        `;
          const closeBtn = this.elSectorPopover.querySelector("[data-close-sector]");
          closeBtn?.addEventListener("click", () => {
            this.audio.playClick();
            this.sim.selectSector(null);
          });
        }
      } else {
        this.elSectorPopover.classList.add("hidden");
      }
      this.syncModals(s);
    }
    renderTitleOverlay(s) {
      this.elTitleHost.innerHTML = `
      <div class="title-overlay">
        <div class="title-card">
          <div class="title-kicker">Civic-Economy Future of Work Simulator</div>
          <h1 class="title-heading">WORKFORCE HORIZON</h1>
          <p class="title-desc">
            AI is transforming cognitive and creative work faster than any past revolution.
            Steer national policies over 12 Quarters so productivity lifts everyone\u2014not just a few.
          </p>
          <div class="title-pillars">
            <div class="pillar-chip"><strong>Reskill & Certify</strong>Unlock 3 skill tiers</div>
            <div class="pillar-chip"><strong>Portable Benefits</strong>Universal Skill Credits</div>
            <div class="pillar-chip"><strong>Human-Centered</strong>Grow care & craft jobs</div>
          </div>
          <div class="title-actions">
            <button class="btn-primary" data-title-start="tutorial">Start Guided Tour</button>
            <button class="btn-secondary" data-title-start="quick">Quick Play</button>
          </div>
          ${s.highScore > 620 ? `<div class="best-score-pill">Best Civic Score: ${s.highScore}</div>` : ""}
        </div>
      </div>
    `;
      this.elTitleHost.querySelector('[data-title-start="tutorial"]')?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.startNewGame(false);
      });
      this.elTitleHost.querySelector('[data-title-start="quick"]')?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.startNewGame(true);
      });
    }
    clearSpotlights() {
      this.root.querySelectorAll(".tutorial-spotlight").forEach((el) => {
        el.classList.remove("tutorial-spotlight");
      });
    }
    syncModals(s) {
      let modalKey = "none";
      if (s.screen === "gameover") {
        modalKey = "gameover";
      } else if (s.glossaryOpen) {
        modalKey = "glossary";
      } else if (s.activeConcept) {
        modalKey = `concept:${s.activeConcept.id}`;
      } else if (s.screen === "playing" && s.tutorialStep >= 0) {
        modalKey = `tutorial:${s.tutorialStep}`;
      }
      if (modalKey === this.lastModalKey) return;
      this.lastModalKey = modalKey;
      this.clearSpotlights();
      if (modalKey === "none") {
        this.elModalHost.innerHTML = "";
        return;
      }
      if (modalKey === "gameover") {
        const unlocked = s.milestones.filter((m) => m.unlocked).length;
        this.elModalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="dialog-card">
            <div class="dialog-kicker">End-of-Term Civic Report Card</div>
            <div class="report-grade-row">
              <div class="grade-badge">${s.outcomeGrade}</div>
              <div>
                <h2 class="dialog-title">${s.outcomeHeadline}</h2>
                <p class="dialog-body" style="margin-bottom:0">${s.outcomeSummary}</p>
              </div>
            </div>
            <div class="report-stats">
              <div class="report-stat">Broad Living Standards<strong>${Math.round(s.livingStandards)} / 100</strong></div>
              <div class="report-stat">Workforce Readiness<strong>${Math.round(s.workforceReadiness)}%</strong></div>
              <div class="report-stat">Inequality Index<strong>${Math.round(s.inequalityIndex)} (Lower is better)</strong></div>
              <div class="report-stat">Civic Score / Best<strong>${s.score} / ${s.highScore}</strong></div>
            </div>
            <div class="dialog-callout">
              <strong>Milestones Unlocked (${unlocked}/3) \u2022 Real-World Lesson:</strong> ${s.outcomeTip}
            </div>
            <div class="dialog-footer">
              <button class="btn-secondary" data-modal-action="glossary">Review Econ Glossary</button>
              <button class="btn-primary" data-modal-action="play-again">Run New Term</button>
            </div>
          </div>
        </div>
      `;
        this.elModalHost.querySelector('[data-modal-action="play-again"]')?.addEventListener("click", () => {
          this.audio.playClick();
          this.sim.startNewGame(true);
        });
        this.elModalHost.querySelector('[data-modal-action="glossary"]')?.addEventListener("click", () => {
          this.audio.playClick();
          this.sim.toggleGlossary(true);
        });
        return;
      }
      if (modalKey === "glossary") {
        this.elModalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="dialog-card glossary-card">
            <div class="dialog-kicker">K\u201312 Plain-Language Reference</div>
            <h2 class="dialog-title">Future of Work \u2014 Econ Glossary</h2>
            <div class="glossary-grid">
              ${GLOSSARY_ENTRIES.map(
          (g) => `
                <div class="glossary-item">
                  <div class="glossary-term">${g.term}</div>
                  <div class="glossary-def">${g.definition}</div>
                  <div class="glossary-ex">${g.realWorldExample}</div>
                </div>
              `
        ).join("")}
            </div>
            <div class="dialog-footer">
              <span style="font-size:12px; color:var(--text-muted)">Simulation is paused while reading.</span>
              <button class="btn-primary" data-modal-action="close-glossary">Back to Dashboard</button>
            </div>
          </div>
        </div>
      `;
        this.elModalHost.querySelector('[data-modal-action="close-glossary"]')?.addEventListener("click", () => {
          this.audio.playClick();
          this.sim.toggleGlossary(false);
        });
        return;
      }
      if (modalKey.startsWith("concept:") && s.activeConcept) {
        const c = s.activeConcept;
        this.elModalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="dialog-card">
            <div class="dialog-mentor-row">
              <img class="mentor-avatar" src="assets/sprites/advisor_portrait.png" alt="Mentor Maya" />
              <div>
                <div class="dialog-kicker">${c.kicker}</div>
                <h2 class="dialog-title">${c.title}</h2>
                <p class="dialog-body">${c.body}</p>
              </div>
            </div>
            <div class="dialog-callout">${c.callout}</div>
            <div class="dialog-footer">
              <button class="btn-secondary" data-modal-action="glossary">Open Glossary</button>
              <button class="btn-primary" data-modal-action="dismiss-concept">Got It!</button>
            </div>
          </div>
        </div>
      `;
        this.elModalHost.querySelector('[data-modal-action="dismiss-concept"]')?.addEventListener("click", () => {
          this.audio.playClick();
          this.sim.dismissConcept();
        });
        this.elModalHost.querySelector('[data-modal-action="glossary"]')?.addEventListener("click", () => {
          this.audio.playClick();
          this.sim.dismissConcept();
          this.sim.toggleGlossary(true);
        });
        return;
      }
      if (modalKey.startsWith("tutorial:")) {
        const step = TUTORIAL_STEPS[s.tutorialStep];
        if (!step) return;
        if (step.spotlightSelector) {
          const target = this.root.querySelector(step.spotlightSelector);
          target?.classList.add("tutorial-spotlight");
        }
        const isLast = s.tutorialStep === TUTORIAL_STEPS.length - 1;
        this.elModalHost.innerHTML = `
        <div class="modal-backdrop tutorial-mode">
          <div class="dialog-card">
            <div class="dialog-mentor-row">
              <img class="mentor-avatar" src="assets/sprites/advisor_portrait.png" alt="Mentor Maya" />
              <div>
                <div class="dialog-kicker">${step.kicker}</div>
                <h2 class="dialog-title">${step.title}</h2>
                <p class="dialog-body">${step.body}</p>
              </div>
            </div>
            <div class="dialog-callout">${step.callout}</div>
            <div class="dialog-footer">
              <div class="step-dots">
                ${TUTORIAL_STEPS.map((_, idx) => `<span class="step-dot ${idx === s.tutorialStep ? "active" : ""}"></span>`).join("")}
              </div>
              <div style="display:flex; gap:8px;">
                <button class="btn-secondary" data-modal-action="skip-tut">Skip Tour</button>
                <button class="btn-primary" data-modal-action="next-tut">${isLast ? "Start Quarter 1!" : "Next \u2192"}</button>
              </div>
            </div>
          </div>
        </div>
      `;
        this.elModalHost.querySelector('[data-modal-action="next-tut"]')?.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.sim.advanceTutorial();
        });
        this.elModalHost.querySelector('[data-modal-action="skip-tut"]')?.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.sim.skipTutorial();
        });
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("game-canvas");
    const uiRoot = document.getElementById("ui-root");
    if (!canvas || !uiRoot) {
      throw new Error("Missing #game-canvas or #ui-root elements");
    }
    const savedHigh = await loadState("high_score", 0);
    const validHigh = Number.isFinite(savedHigh) ? savedHigh : 0;
    const sim = new EconomySim(validHigh);
    const audio = new AudioController();
    const renderer = new DashboardCanvas(canvas, (sectorId) => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.selectSector(sectorId);
    });
    const iconMap = sim.state.sectors.reduce((acc, s) => {
      acc[s.id] = s.iconPath;
      return acc;
    }, {});
    void Promise.all([renderer.preloadImages(iconMap), audio.preload()]);
    const ui = new DashboardUI(uiRoot, sim, audio);
    sim.on("change", () => ui.sync());
    sim.on("quarter", () => audio.playQuarter());
    sim.on("milestone", () => audio.playMilestone());
    sim.on("disruption", () => audio.playAlert());
    sim.on("grant", () => audio.playGrant());
    sim.on("gameover", () => {
      audio.playVictory();
      void saveState("high_score", sim.state.highScore);
    });
    registerAutoSave(() => ({ high_score: sim.state.highScore }), { intervalMs: 12e3 });
    const unlockOnce = () => {
      audio.unlockAndStartBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && sim.state.screen === "playing") {
        e.preventDefault();
        sim.togglePause();
      } else if (e.key === "g" || e.key === "G") {
        if (sim.state.screen === "playing") sim.toggleGlossary();
      } else if (e.key === "e" || e.key === "E") {
        if (sim.state.screen === "playing") sim.triggerEmergencyGrant();
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        ui.sync();
      } else if (e.key === "1" && sim.state.screen === "playing") {
        sim.state.speed = 1;
        ui.sync();
      } else if (e.key === "2" && sim.state.screen === "playing") {
        sim.state.speed = 2;
        ui.sync();
      }
    });
    const gameHandle = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen,
          score: s.score,
          lives: Math.max(0, Math.round(s.livingStandards)),
          player: {
            quarter: s.quarter,
            livingStandards: Math.round(s.livingStandards * 10) / 10,
            productivityDividend: Math.round(s.productivityDividend * 10) / 10,
            workforceReadiness: Math.round(s.workforceReadiness * 10) / 10,
            inequalityIndex: Math.round(s.inequalityIndex * 10) / 10,
            paused: s.paused
          }
        };
      },
      sim(seconds) {
        sim.simSeconds(seconds);
        renderer.render(sim.state, 0.016);
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      start(skipTutorial = false) {
        sim.startNewGame(skipTutorial);
      },
      restart() {
        sim.startNewGame(true);
      },
      setPolicy(key, value) {
        sim.setPolicy(key, value);
      },
      triggerEmergencyGrant() {
        return sim.triggerEmergencyGrant();
      }
    };
    window.game = gameHandle;
    let lastTs = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.1, Math.max(1e-3, (now - lastTs) / 1e3));
      lastTs = now;
      sim.step(dt);
      renderer.render(sim.state, dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnd29ya2ZvcmNlX2hvcml6b25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21faG9yaXpvbi5tcDMnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICBncmFudDogJ2Fzc2V0cy9hdWRpby9zZnhfZ3JhbnQud2F2JyxcbiAgICAgIHF1YXJ0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3F1YXJ0ZXIud2F2JyxcbiAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVRpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4zOCwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNTUgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDYwIH0pO1xuICB9XG5cbiAgcGxheU1pbGVzdG9uZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnbWlsZXN0b25lJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwbGF5QWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2FsZXJ0JywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5R3JhbnQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2dyYW50JywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwbGF5UXVhcnRlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncXVhcnRlcicsIHsgdm9sdW1lOiAwLjQyIH0pO1xuICB9XG5cbiAgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNlY3RvcklkLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFRyYW5zaXRpb25QYXJ0aWNsZSB7XG4gIHQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZnJvbUlkeDogbnVtYmVyO1xuICB0b0lkeDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGh1ZTogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgU2VjdG9ySGl0UmVjdCB7XG4gIGlkOiBTZWN0b3JJZDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGFzaGJvYXJkQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBiYWNrZHJvcDogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGljb25zOiBQYXJ0aWFsPFJlY29yZDxTZWN0b3JJZCwgSFRNTEltYWdlRWxlbWVudD4+ID0ge307XG4gIHByaXZhdGUgcGFydGljbGVzOiBUcmFuc2l0aW9uUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGhpdFJlY3RzOiBTZWN0b3JIaXRSZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBvblNlY3RvckNsaWNrOiAoaWQ6IFNlY3RvcklkKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG9uU2VjdG9yQ2xpY2s6IChpZDogU2VjdG9ySWQpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLm9uU2VjdG9yQ2xpY2sgPSBvblNlY3RvckNsaWNrO1xuXG4gICAgLy8gU2VlZCB3b3JrZXIgdHJhbnNpdGlvbiBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB0OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjE4LFxuICAgICAgICBmcm9tSWR4OiBpICUgMiwgLy8gY2xlcmljYWwgKDApIG9yIGNyZWF0aXZlICgxKVxuICAgICAgICB0b0lkeDogMiArIChpICUgMyksIC8vIGNhcmUgKDIpLCBjcmFmdCAoMyksIHRlY2ggKDQpXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGh1ZTogaSAlIDMgPT09IDAgPyAnIzVlZWFkNCcgOiBpICUgMyA9PT0gMSA/ICcjODZlZmFjJyA6ICcjZmRlNjhhJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfTtcblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duID0gKGV2OiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGV2LmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGV2LmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBmb3IgKGNvbnN0IGhpdCBvZiB0aGlzLmhpdFJlY3RzKSB7XG4gICAgICBpZiAoeCA+PSBoaXQueCAmJiB4IDw9IGhpdC54ICsgaGl0LncgJiYgeSA+PSBoaXQueSAmJiB5IDw9IGhpdC55ICsgaGl0LmgpIHtcbiAgICAgICAgdGhpcy5vblNlY3RvckNsaWNrKGhpdC5pZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWRJbWFnZXMoc2VjdG9ySWNvbk1hcDogUmVjb3JkPFNlY3RvcklkLCBzdHJpbmc+KTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZEltZyA9IChzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+ID0+XG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICAgICAgaW1nLm9uZXJyb3IgPSAoKSA9PiByZXNvbHZlKG51bGwpO1xuICAgICAgICBpbWcuc3JjID0gc3JjO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBbYmcsIC4uLmxvYWRlZEljb25zXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRJbWcoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaXZpY19iYWNrZHJvcC5wbmcnKSxcbiAgICAgIC4uLihPYmplY3QuZW50cmllcyhzZWN0b3JJY29uTWFwKSBhcyBBcnJheTxbU2VjdG9ySWQsIHN0cmluZ10+KS5tYXAoYXN5bmMgKFtpZCwgcGF0aF0pID0+ICh7XG4gICAgICAgIGlkLFxuICAgICAgICBpbWc6IGF3YWl0IGxvYWRJbWcocGF0aCksXG4gICAgICB9KSksXG4gICAgXSk7XG5cbiAgICB0aGlzLmJhY2tkcm9wID0gYmc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBsb2FkZWRJY29ucykge1xuICAgICAgaWYgKGVudHJ5LmltZykge1xuICAgICAgICB0aGlzLmljb25zW2VudHJ5LmlkXSA9IGVudHJ5LmltZztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBXID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBIID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgdGltZSA9IHN0YXRlLmVsYXBzZWRTZWNvbmRzO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIC8vIDEuIElsbHVzdHJhdGVkIGNpdmljIHR3aWxpZ2h0IGJhY2tkcm9wIChjb3Zlci1zY2FsZWQgJiBkYXJrZW5lZCBmb3IgaGlnaCBjb250cmFzdClcbiAgICBpZiAodGhpcy5iYWNrZHJvcCkge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5iYWNrZHJvcDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgoVyAvIGltZy53aWR0aCwgSCAvIGltZy5oZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSBpbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLmhlaWdodCAqIHNjYWxlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNTY7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgKFcgLSBkdykgKiAwLjUsIChIIC0gZGgpICogMC41LCBkdywgZGgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBuYXZ5IHZpZ25ldHRlIG92ZXJsYXlcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoVyAqIDAuNSwgSCAqIDAuNDgsIEggKiAwLjEyLCBXICogMC41LCBIICogMC41LCBNYXRoLm1heChXLCBIKSAqIDAuNzYpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTEsIDI2LCA0NCwgMC4zNiknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDYsIDEzLCAyNCwgMC44NCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIC8vIENvbXB1dGUgc2FmZSByaWJib24gdmlld3BvcnQgYmV0d2VlbiBUb3AgSFVEIGFuZCBCb3R0b20gUG9saWN5IERlY2tcbiAgICBjb25zdCBjb21wYWN0SCA9IEggPCA0ODA7XG4gICAgY29uc3QgY29tcGFjdFcgPSBXIDwgOTAwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgPyBIICogMC4xNCA6IGNvbXBhY3RIID8gNjIgOiA5NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnID8gSCAqIDAuMTQgOiBjb21wYWN0SCA/IDk2IDogMTM4O1xuICAgIGNvbnN0IGxlZnRNYXJnaW4gPSBjb21wYWN0VyA/IDE2IDogMjg7XG4gICAgY29uc3QgcmlnaHRCYWRnZVdpZHRoID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnID8gbGVmdE1hcmdpbiA6IGNvbXBhY3RXID8gMTU4IDogMjM0O1xuICAgIGNvbnN0IHBsb3RYMCA9IGxlZnRNYXJnaW47XG4gICAgY29uc3QgcGxvdFgxID0gTWF0aC5tYXgocGxvdFgwICsgMTgwLCBXIC0gcmlnaHRCYWRnZVdpZHRoIC0gMTQpO1xuICAgIGNvbnN0IHBsb3RXID0gcGxvdFgxIC0gcGxvdFgwO1xuICAgIGNvbnN0IHBsb3RZMCA9IHRvcFNhZmUgKyAoc3RhdGUuYWN0aXZlRXZlbnQgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgPyAoY29tcGFjdEggPyAzNCA6IDQ2KSA6IDYpO1xuICAgIGNvbnN0IHBsb3RZMSA9IE1hdGgubWF4KHBsb3RZMCArIDExMCwgSCAtIGJvdHRvbVNhZmUgLSA4KTtcbiAgICBjb25zdCBwbG90SCA9IHBsb3RZMSAtIHBsb3RZMDtcblxuICAgIC8vIDIuIFN1YnRsZSBhcmNoaXRlY3R1cmFsIHF1YXJ0ZXIgZ3JpZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGdyaWRDb2xzID0gNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBncmlkQ29sczsgaSsrKSB7XG4gICAgICBjb25zdCBneCA9IHBsb3RYMCArIChwbG90VyAqIGkpIC8gZ3JpZENvbHM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGd4LCBwbG90WTApO1xuICAgICAgY3R4LmxpbmVUbyhneCwgcGxvdFkxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEF4aXMgY2FwdGlvbnNcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZm9udCA9IGA2MDAgJHtjb21wYWN0SCA/IDEwIDogMTF9cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNjUpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQoJ1dPUktGT1JDRSBGTE9XIEhJU1RPUlknLCBwbG90WDAsIHBsb3RZMCAtIDYpO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoJ0xJVkUgU0VDVE9SIFBVTFNFJywgcGxvdFgxLCBwbG90WTAgLSA2KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gRHJhdyA1IFNoaWZ0aW5nIEpvYi1TZWN0b3IgUmliYm9ucyAoU3RhY2tlZCBTdHJlYW1ncmFwaCB3aXRoIFB1bHNlIFJpcHBsZXMhKVxuICAgIGNvbnN0IHNlY3RvcnMgPSBzdGF0ZS5zZWN0b3JzO1xuICAgIGNvbnN0IHNhbXBsZUNvdW50ID0gc2VjdG9yc1swXT8uaGlzdG9yeS5sZW5ndGggPz8gMjtcbiAgICBjb25zdCByaWJib25HYXAgPSBjb21wYWN0SCA/IDQgOiA3O1xuICAgIGNvbnN0IHVzYWJsZUggPSBwbG90SCAtIHJpYmJvbkdhcCAqIChzZWN0b3JzLmxlbmd0aCAtIDEpO1xuXG4gICAgLy8gUHJlY29tcHV0ZSB2ZXJ0aWNhbCBzdGFjayBib3VuZHMgZm9yIGV2ZXJ5IHNhbXBsZSBpbmRleFxuICAgIGNvbnN0IHRvcFlzOiBudW1iZXJbXVtdID0gc2VjdG9ycy5tYXAoKCkgPT4gbmV3IEFycmF5KHNhbXBsZUNvdW50KS5maWxsKDApKTtcbiAgICBjb25zdCBib3RZczogbnVtYmVyW11bXSA9IHNlY3RvcnMubWFwKCgpID0+IG5ldyBBcnJheShzYW1wbGVDb3VudCkuZmlsbCgwKSk7XG5cbiAgICBmb3IgKGxldCBrID0gMDsgayA8IHNhbXBsZUNvdW50OyBrKyspIHtcbiAgICAgIGNvbnN0IHhOb3JtID0gayAvIE1hdGgubWF4KDEsIHNhbXBsZUNvdW50IC0gMSk7XG4gICAgICBsZXQgY3Vyc29yWSA9IHBsb3RZMDtcbiAgICAgIGZvciAobGV0IHNJZHggPSAwOyBzSWR4IDwgc2VjdG9ycy5sZW5ndGg7IHNJZHgrKykge1xuICAgICAgICBjb25zdCBzZWMgPSBzZWN0b3JzW3NJZHhdO1xuICAgICAgICBjb25zdCBwdCA9IHNlYy5oaXN0b3J5W2tdID8/IHsgc2hhcmU6IHNlYy53b3JrZm9yY2VTaGFyZSwgc3RhYmlsaXR5OiBzZWMuc3RhYmlsaXR5IH07XG4gICAgICAgIGNvbnN0IGggPSAocHQuc2hhcmUgLyAxMDApICogdXNhYmxlSDtcblxuICAgICAgICAvLyBIYXJtb25pYyB1cHdhcmQgcmlwcGxlIHdoZW4gc3RhYmlsaXR5IGlzIHJpc2luZy9ncmVlbiwgb3IgdGVuc2UgdHJlbW9yIHdoZW4gc3RyZXNzZWQhXG4gICAgICAgIGNvbnN0IHB1bHNlID0gc2VjLnB1bHNlRW5lcmd5O1xuICAgICAgICBsZXQgcmlwcGxlID0gMDtcbiAgICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHJpcHBsZSA9IE1hdGguc2luKHhOb3JtICogTWF0aC5QSSAqIDIuOCAtIHRpbWUgKiAxLjYgKyBzSWR4ICogMS4xKSAqIDUuNTtcbiAgICAgICAgfSBlbHNlIGlmIChwdWxzZSA+IDAuMDgpIHtcbiAgICAgICAgICAvLyBTbW9vdGggdXB3YXJkLXRyYXZlbGluZyBlbWVyYWxkIHdhdmUgcmlwcGxlXG4gICAgICAgICAgcmlwcGxlID0gLU1hdGguc2luKHhOb3JtICogTWF0aC5QSSAqIDMuMiAtIHRpbWUgKiAzLjQgKyBzSWR4ICogMC45KSAqICgzLjIgKiBwdWxzZSkgLSAxLjUgKiBwdWxzZTtcbiAgICAgICAgfSBlbHNlIGlmIChwdWxzZSA8IC0wLjA4KSB7XG4gICAgICAgICAgLy8gVXJnZW50IGRpc3J1cHRpb24gb3NjaWxsYXRpb25cbiAgICAgICAgICByaXBwbGUgPSBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkgKiA1LjAgLSB0aW1lICogNi41ICsgc0lkeCkgKiAoMy42ICogTWF0aC5hYnMocHVsc2UpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBHZW50bGUgYW1iaWVudCBicmVhdGhpbmdcbiAgICAgICAgICByaXBwbGUgPSBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkgKiAyLjIgLSB0aW1lICogMS40ICsgc0lkeCAqIDEuMikgKiAxLjQ7XG4gICAgICAgIH1cblxuICAgICAgICB0b3BZc1tzSWR4XVtrXSA9IGN1cnNvclkgKyByaXBwbGU7XG4gICAgICAgIGJvdFlzW3NJZHhdW2tdID0gY3Vyc29yWSArIGggKyByaXBwbGU7XG4gICAgICAgIGN1cnNvclkgKz0gaCArIHJpYmJvbkdhcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmhpdFJlY3RzID0gW107XG4gICAgY29uc3QgcmlnaHRDZW50ZXJzWTogbnVtYmVyW10gPSBbXTtcblxuICAgIGZvciAobGV0IHNJZHggPSAwOyBzSWR4IDwgc2VjdG9ycy5sZW5ndGg7IHNJZHgrKykge1xuICAgICAgY29uc3Qgc2VjID0gc2VjdG9yc1tzSWR4XTtcbiAgICAgIGNvbnN0IHB1bHNlID0gc2VjLnB1bHNlRW5lcmd5O1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkU2VjdG9ySWQgPT09IHNlYy5pZDtcbiAgICAgIGNvbnN0IGlzUG9zaXRpdmUgPSBwdWxzZSA+IDAuMTI7XG4gICAgICBjb25zdCBpc1N0cmVzc2VkID0gcHVsc2UgPCAtMC4xMjtcblxuICAgICAgLy8gQnVpbGQgcmliYm9uIHBvbHlnb24gcGF0aFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgc2FtcGxlQ291bnQ7IGsrKykge1xuICAgICAgICBjb25zdCB4ID0gcGxvdFgwICsgKHBsb3RXICogaykgLyBNYXRoLm1heCgxLCBzYW1wbGVDb3VudCAtIDEpO1xuICAgICAgICBjb25zdCB5ID0gdG9wWXNbc0lkeF1ba107XG4gICAgICAgIGlmIChrID09PSAwKSB7XG4gICAgICAgICAgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBwcmV2WCA9IHBsb3RYMCArIChwbG90VyAqIChrIC0gMSkpIC8gTWF0aC5tYXgoMSwgc2FtcGxlQ291bnQgLSAxKTtcbiAgICAgICAgICBjb25zdCBtaWRYID0gKHByZXZYICsgeCkgKiAwLjU7XG4gICAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocHJldlgsIHRvcFlzW3NJZHhdW2sgLSAxXSwgbWlkWCwgKHRvcFlzW3NJZHhdW2sgLSAxXSArIHkpICogMC41KTtcbiAgICAgICAgICBpZiAoayA9PT0gc2FtcGxlQ291bnQgLSAxKSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBrID0gc2FtcGxlQ291bnQgLSAxOyBrID49IDA7IGstLSkge1xuICAgICAgICBjb25zdCB4ID0gcGxvdFgwICsgKHBsb3RXICogaykgLyBNYXRoLm1heCgxLCBzYW1wbGVDb3VudCAtIDEpO1xuICAgICAgICBjb25zdCB5ID0gYm90WXNbc0lkeF1ba107XG4gICAgICAgIGlmIChrID09PSBzYW1wbGVDb3VudCAtIDEpIHtcbiAgICAgICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IG5leHRYID0gcGxvdFgwICsgKHBsb3RXICogKGsgKyAxKSkgLyBNYXRoLm1heCgxLCBzYW1wbGVDb3VudCAtIDEpO1xuICAgICAgICAgIGNvbnN0IG1pZFggPSAobmV4dFggKyB4KSAqIDAuNTtcbiAgICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhuZXh0WCwgYm90WXNbc0lkeF1bayArIDFdLCBtaWRYLCAoYm90WXNbc0lkeF1bayArIDFdICsgeSkgKiAwLjUpO1xuICAgICAgICAgIGlmIChrID09PSAwKSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIC8vIEZpbGwgZ3JhZGllbnQgcmVmbGVjdHMgc2VjdG9yIGlkZW50aXR5ICsgbGl2ZSBwdWxzZSBzdGF0ZVxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwbG90WDAsIDAsIHBsb3RYMSwgMCk7XG4gICAgICBpZiAoaXNTdHJlc3NlZCkge1xuICAgICAgICBjb25zdCBzdHJlc3NQdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiA3LjIpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgJHtzZWMuY29sb3J9NTVgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCBgcmdiYSgyNDksIDExNSwgMjIsICR7MC40MiArIHN0cmVzc1B1bHNlICogMC4xOH0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI1MSwgMTEzLCAxMzMsICR7MC41NSArIHN0cmVzc1B1bHNlICogMC4yMn0pYCk7XG4gICAgICB9IGVsc2UgaWYgKGlzUG9zaXRpdmUpIHtcbiAgICAgICAgY29uc3QgZ3JlZW5HbG93ID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDMuMiAtIHNJZHgpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgJHtzZWMuY29sb3J9NDhgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYCR7c2VjLmNvbG9yfTcyYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDM0LCAxOTcsIDk0LCAkezAuNDggKyBncmVlbkdsb3cgKiAwLjIgKiBwdWxzZX0pYCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgJHtzZWMuY29sb3J9NDBgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgYCR7c2VjLmNvbG9yfTc4YCk7XG4gICAgICB9XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgaWYgKGlzUG9zaXRpdmUpIHtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMzQsIDE5NywgOTQsIDAuNTUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNCAqIHB1bHNlO1xuICAgICAgfSBlbHNlIGlmIChpc1N0cmVzc2VkKSB7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuNjUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNiAqIE1hdGguYWJzKHB1bHNlKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEx1bWlub3VzIHRvcCBlZGdlIHJpbSBzdHJva2VcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi42IDogMS42O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTdHJlc3NlZFxuICAgICAgICA/ICcjZmI3MTg1J1xuICAgICAgICA6IGlzUG9zaXRpdmVcbiAgICAgICAgPyAnIzRhZGU4MCdcbiAgICAgICAgOiBzZWMuZ2xvd0NvbG9yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBUcmF2ZWxpbmcgdXB3YXJkIHN0YWJpbGl0eSByaXBwbGUgaGlnaGxpZ2h0IGluc2lkZSB0aHJpdmluZyByaWJib25zXG4gICAgICBpZiAoaXNQb3NpdGl2ZSkge1xuICAgICAgICBjb25zdCB3YXZlUGhhc2UgPSAodGltZSAqIDAuNDIgKyBzSWR4ICogMC4yMSkgJSAxO1xuICAgICAgICBjb25zdCB3eCA9IHBsb3RYMCArIHBsb3RXICogd2F2ZVBoYXNlO1xuICAgICAgICBjb25zdCBzYW1wbGVJZHggPSBNYXRoLm1pbihzYW1wbGVDb3VudCAtIDEsIE1hdGguZmxvb3Iod2F2ZVBoYXNlICogKHNhbXBsZUNvdW50IC0gMSkpKTtcbiAgICAgICAgY29uc3QgY3kgPSAodG9wWXNbc0lkeF1bc2FtcGxlSWR4XSArIGJvdFlzW3NJZHhdW3NhbXBsZUlkeF0pICogMC41O1xuICAgICAgICBjb25zdCByaCA9IE1hdGgubWF4KDgsIGJvdFlzW3NJZHhdW3NhbXBsZUlkeF0gLSB0b3BZc1tzSWR4XVtzYW1wbGVJZHhdKTtcbiAgICAgICAgY29uc3QgckdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQod3gsIGN5LCAyLCB3eCwgY3ksIHJoICogMS40KTtcbiAgICAgICAgckdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDEzNCwgMjM5LCAxNzIsICR7MC4zOCAqIHB1bHNlfSlgKTtcbiAgICAgICAgckdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM0LCAxOTcsIDk0LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gckdyYWQ7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIFRyYWNrIHJpZ2h0LWVkZ2UgY2VudGVyIGZvciB0cmFuc2l0aW9uIHBhcnRpY2xlcyAmIHNlY3RvciBiYWRnZVxuICAgICAgY29uc3QgcmlnaHRUb3AgPSB0b3BZc1tzSWR4XVtzYW1wbGVDb3VudCAtIDFdO1xuICAgICAgY29uc3QgcmlnaHRCb3QgPSBib3RZc1tzSWR4XVtzYW1wbGVDb3VudCAtIDFdO1xuICAgICAgY29uc3QgcmlnaHRNaWQgPSAocmlnaHRUb3AgKyByaWdodEJvdCkgKiAwLjU7XG4gICAgICByaWdodENlbnRlcnNZLnB1c2gocmlnaHRNaWQpO1xuXG4gICAgICAvLyA0LiBSaWdodC1lZGdlIFJhc3RlciBTZWN0b3IgRW1ibGVtICsgQ29tcGFjdCBTdGFiaWxpdHkgUGlsbFxuICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGJhZGdlWCA9IHBsb3RYMSArIDEwO1xuICAgICAgICBjb25zdCBiYWRnZVcgPSBXIC0gYmFkZ2VYIC0gMTA7XG4gICAgICAgIGNvbnN0IGJhZGdlSCA9IE1hdGgubWF4KGNvbXBhY3RIID8gMzQgOiA0NCwgTWF0aC5taW4oNTQsIHJpZ2h0Qm90IC0gcmlnaHRUb3AgKyA2KSk7XG4gICAgICAgIGNvbnN0IGJhZGdlWSA9IGNsYW1wTnVtKHJpZ2h0TWlkIC0gYmFkZ2VIICogMC41LCBwbG90WTAsIHBsb3RZMSAtIGJhZGdlSCk7XG5cbiAgICAgICAgdGhpcy5oaXRSZWN0cy5wdXNoKHsgaWQ6IHNlYy5pZCwgeDogYmFkZ2VYLCB5OiBiYWRnZVksIHc6IGJhZGdlVywgaDogYmFkZ2VIIH0pO1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkXG4gICAgICAgICAgPyAncmdiYSgyMCwgNDgsIDc0LCAwLjk2KSdcbiAgICAgICAgICA6ICdyZ2JhKDEwLCAyMiwgMzcsIDAuODYpJztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTdHJlc3NlZFxuICAgICAgICAgID8gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC44NSknXG4gICAgICAgICAgOiBpc1Bvc2l0aXZlXG4gICAgICAgICAgPyAncmdiYSg3NCwgMjIyLCAxMjgsIDAuNzIpJ1xuICAgICAgICAgIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4zKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMiA6IDEuMjtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBiYWRnZVgsIGJhZGdlWSwgYmFkZ2VXLCBiYWRnZUgsIDEwKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIERyYXcgcmFzdGVyIGhleGFnb24gaWNvblxuICAgICAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3RIID8gMjYgOiAzNDtcbiAgICAgICAgY29uc3QgaWNvbkltZyA9IHRoaXMuaWNvbnNbc2VjLmlkXTtcbiAgICAgICAgaWYgKGljb25JbWcpIHtcbiAgICAgICAgICBjdHguZHJhd0ltYWdlKGljb25JbWcsIGJhZGdlWCArIDYsIGJhZGdlWSArIChiYWRnZUggLSBpY29uU2l6ZSkgKiAwLjUsIGljb25TaXplLCBpY29uU2l6ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZWN0b3IgbmFtZSAmIGxpdmUgcmVhZG91dFxuICAgICAgICBjb25zdCB0ZXh0WCA9IGJhZGdlWCArIGljb25TaXplICsgMTI7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3RXID8gMTEuNSA6IDEzfXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQoY29tcGFjdFcgPyBzZWMuc2hvcnROYW1lIDogc2VjLm5hbWUsIHRleHRYLCBiYWRnZVkgKyBiYWRnZUggKiAwLjM0KTtcblxuICAgICAgICBjb25zdCBzdGFiQ29sb3IgPSBzZWMuc3RhYmlsaXR5ID49IDY2ID8gJyM0YWRlODAnIDogc2VjLnN0YWJpbGl0eSA8IDQ4ID8gJyNmYjcxODUnIDogJyNmY2QzNGQnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc3RhYkNvbG9yO1xuICAgICAgICBjdHguZm9udCA9IGA2MDAgJHtjb21wYWN0VyA/IDEwLjUgOiAxMS41fXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmYDtcbiAgICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICAgIGAke01hdGgucm91bmQoc2VjLndvcmtmb3JjZVNoYXJlKX0lIGpvYnMgXHUyMDIyICR7TWF0aC5yb3VuZChzZWMuc3RhYmlsaXR5KX0gc3RhYmAsXG4gICAgICAgICAgdGV4dFgsXG4gICAgICAgICAgYmFkZ2VZICsgYmFkZ2VIICogMC43LFxuICAgICAgICApO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFJlc2tpbGxpbmcgV29ya2VyIFRyYW5zaXRpb24gUGFydGljbGUgQXJjcyAoZmxvd2luZyBmcm9tIGF1dG9tYXRpbmcgc2VjdG9ycyB0byB0aHJpdmluZyBzZWN0b3JzISlcbiAgICBjb25zdCByZXNraWxsSW50ZW5zaXR5ID0gc3RhdGUucG9saWNpZXMucmVza2lsbGluZ0Z1bmRpbmcgLyAxMDA7XG4gICAgY29uc3QgYWN0aXZlUGFydGljbGVDb3VudCA9IE1hdGguZmxvb3IoNiArIHJlc2tpbGxJbnRlbnNpdHkgKiAyMik7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gc3RhdGUucGF1c2VkID8gMC4xNSA6IHN0YXRlLnNwZWVkO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZVBhcnRpY2xlQ291bnQgJiYgaSA8IHRoaXMucGFydGljbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnQgPSAocC50ICsgZHQgKiBwLnNwZWVkICogKDAuNiArIHJlc2tpbGxJbnRlbnNpdHkpICogc3BlZWRNdWx0KSAlIDE7XG4gICAgICBjb25zdCB5U3RhcnQgPSByaWdodENlbnRlcnNZW3AuZnJvbUlkeF0gPz8gcGxvdFkwICsgcGxvdEggKiAwLjI7XG4gICAgICBjb25zdCB5RW5kID0gcmlnaHRDZW50ZXJzWVtwLnRvSWR4XSA/PyBwbG90WTAgKyBwbG90SCAqIDAuNztcblxuICAgICAgY29uc3QgeFN0YXJ0ID0gcGxvdFgwICsgcGxvdFcgKiAwLjMyO1xuICAgICAgY29uc3QgeEVuZCA9IHBsb3RYMSAtIDY7XG4gICAgICBjb25zdCBjdHJsWCA9ICh4U3RhcnQgKyB4RW5kKSAqIDAuNTU7XG4gICAgICBjb25zdCBjdHJsWSA9ICh5U3RhcnQgKyB5RW5kKSAqIDAuNSAtIDIyO1xuXG4gICAgICBjb25zdCBpbnYgPSAxIC0gcC50O1xuICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiB4U3RhcnQgKyAyICogaW52ICogcC50ICogY3RybFggKyBwLnQgKiBwLnQgKiB4RW5kO1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiB5U3RhcnQgKyAyICogaW52ICogcC50ICogY3RybFkgKyBwLnQgKiBwLnQgKiB5RW5kO1xuXG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLnNpbihwLnQgKiBNYXRoLlBJKSAqICgwLjQ1ICsgcmVza2lsbEludGVuc2l0eSAqIDAuNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5odWU7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBwLmh1ZTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA2LiBDZWxlYnJhdG9yeSByYWRpYWwgc2hvY2t3YXZlIHdoZW4gRW1lcmdlbmN5IEdyYW50IG9yIE1pbGVzdG9uZSBmaXJlcyFcbiAgICBjb25zdCBzaW5jZUdyYW50ID0gdGltZSAtIHN0YXRlLmxhc3RHcmFudFRpbWU7XG4gICAgaWYgKHNpbmNlR3JhbnQgPj0gMCAmJiBzaW5jZUdyYW50IDwgMS4yKSB7XG4gICAgICBjb25zdCBwcm9nID0gc2luY2VHcmFudCAvIDEuMjtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg3NCwgMjIyLCAxMjgsICR7MC43NSAqICgxIC0gcHJvZyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gNCAqICgxIC0gcHJvZyAqIDAuNik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBsb3RYMCArIHBsb3RXICogMC41LCBwbG90WTAgKyBwbG90SCAqIDAuNSwgNDAgKyBwcm9nICogTWF0aC5tYXgocGxvdFcsIHBsb3RIKSAqIDAuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgdGhpcy5jYW52YXMucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBjbGFtcE51bSh2OiBudW1iZXIsIGxvOiBudW1iZXIsIGhpOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobG8sIE1hdGgubWluKGhpLCB2KSk7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUge1xuICBDZXJ0aWZpY2F0aW9uTWlsZXN0b25lLFxuICBDb25jZXB0RGlhbG9nLFxuICBHbG9zc2FyeUVudHJ5LFxuICBTZWN0b3JTdGF0ZSxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEhJU1RPUllfTEVOR1RIID0gMjY7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU2VjdG9ycygpOiBTZWN0b3JTdGF0ZVtdIHtcbiAgY29uc3Qgc3BlY3M6IEFycmF5PHtcbiAgICBpZDogU2VjdG9yU3RhdGVbJ2lkJ107XG4gICAgbmFtZTogc3RyaW5nO1xuICAgIHNob3J0TmFtZTogc3RyaW5nO1xuICAgIGljb25QYXRoOiBzdHJpbmc7XG4gICAgY29sb3I6IHN0cmluZztcbiAgICBnbG93Q29sb3I6IHN0cmluZztcbiAgICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICAgIHJlYWxXb3JsZEV4YW1wbGVzOiBzdHJpbmc7XG4gICAgc2hhcmU6IG51bWJlcjtcbiAgICBwcmVzc3VyZTogbnVtYmVyO1xuICAgIHN0YWJpbGl0eTogbnVtYmVyO1xuICB9PiA9IFtcbiAgICB7XG4gICAgICBpZDogJ2NsZXJpY2FsJyxcbiAgICAgIG5hbWU6ICdDb2duaXRpdmUgJiBDbGVyaWNhbCcsXG4gICAgICBzaG9ydE5hbWU6ICdDbGVyaWNhbCcsXG4gICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY2xlcmljYWwucG5nJyxcbiAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICBnbG93Q29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnT2ZmaWNlIGFkbWluaXN0cmF0aW9uLCBzY2hlZHVsaW5nLCBib29ra2VlcGluZywgYW5kIHJvdXRpbmUgZGF0YSBhbmFseXNpc1x1MjAxNGhpZ2hseSBleHBvc2VkIHRvIGZhc3QgQUkgYXV0b21hdGlvbi4nLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZXM6ICdQYXlyb2xsIGNsZXJrcywgY3VzdG9tZXIgc3VwcG9ydCwgcGFyYWxlZ2FsIHJlc2VhcmNoLCBzY2hlZHVsaW5nJyxcbiAgICAgIHNoYXJlOiAyNixcbiAgICAgIHByZXNzdXJlOiAzNCxcbiAgICAgIHN0YWJpbGl0eTogNjAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2NyZWF0aXZlJyxcbiAgICAgIG5hbWU6ICdDcmVhdGl2ZSAmIE1lZGlhJyxcbiAgICAgIHNob3J0TmFtZTogJ0NyZWF0aXZlJyxcbiAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9jcmVhdGl2ZS5wbmcnLFxuICAgICAgY29sb3I6ICcjYTg1NWY3JyxcbiAgICAgIGdsb3dDb2xvcjogJyNkOGI0ZmUnLFxuICAgICAgZGVzY3JpcHRpb246ICdEZXNpZ24sIGpvdXJuYWxpc20sIG11c2ljLCBhbmQgdmlkZW8gcHJvZHVjdGlvblx1MjAxNEFJIGNoYW5nZXMgd29ya2Zsb3dzIHJhcGlkbHksIHJld2FyZGluZyBodW1hbi1BSSBjby1jcmVhdGlvbi4nLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZXM6ICdHcmFwaGljIGRlc2lnbmVycywgd3JpdGVycywgZ2FtZSBhcnRpc3RzLCBhdWRpbyBlZGl0b3JzJyxcbiAgICAgIHNoYXJlOiAxNSxcbiAgICAgIHByZXNzdXJlOiAyOCxcbiAgICAgIHN0YWJpbGl0eTogNjQsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2NhcmUnLFxuICAgICAgbmFtZTogJ0h1bWFuIENhcmUgJiBIZWFsdGgnLFxuICAgICAgc2hvcnROYW1lOiAnSHVtYW4gQ2FyZScsXG4gICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY2FyZS5wbmcnLFxuICAgICAgY29sb3I6ICcjMjJjNTVlJyxcbiAgICAgIGdsb3dDb2xvcjogJyM4NmVmYWMnLFxuICAgICAgZGVzY3JpcHRpb246ICdUZWFjaGluZywgbnVyc2luZywgZWxkZXIgY2FyZSwgYW5kIGNvdW5zZWxpbmdcdTIwMTRkZWVwbHkgaHVtYW4gZW1wYXRoeSBqb2JzIHRoYXQgZ3JvdyBzdHJvbmdlciB3aXRoIHNtYXJ0IGludmVzdG1lbnQuJyxcbiAgICAgIHJlYWxXb3JsZEV4YW1wbGVzOiAnTnVyc2VzLCB0ZWFjaGVycywgcGh5c2ljYWwgdGhlcmFwaXN0cywgY29tbXVuaXR5IGNvdW5zZWxvcnMnLFxuICAgICAgc2hhcmU6IDIyLFxuICAgICAgcHJlc3N1cmU6IDEwLFxuICAgICAgc3RhYmlsaXR5OiA3MixcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY3JhZnQnLFxuICAgICAgbmFtZTogJ1NraWxsZWQgQ3JhZnQgJiBUcmFkZXMnLFxuICAgICAgc2hvcnROYW1lOiAnU2tpbGxlZCBDcmFmdCcsXG4gICAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY3JhZnQucG5nJyxcbiAgICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgICBnbG93Q29sb3I6ICcjZmRlNjhhJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQ2xlYW4tZW5lcmd5IHRlY2huaWNpYW5zLCBlbGVjdHJpY2lhbnMsIGNhcnBlbnRlcnMsIGFuZCBwcmVjaXNpb24gbWFrZXJzXHUyMDE0aGFuZHMtb24gcGh5c2ljYWwgc2tpbGxzIGluIGhpZ2ggZGVtYW5kLicsXG4gICAgICByZWFsV29ybGRFeGFtcGxlczogJ1NvbGFyIGluc3RhbGxlcnMsIGVsZWN0cmljaWFucywgcm9ib3RpY3MgcmVwYWlyLCBzdXN0YWluYWJsZSBidWlsZGVycycsXG4gICAgICBzaGFyZTogMjMsXG4gICAgICBwcmVzc3VyZTogMTUsXG4gICAgICBzdGFiaWxpdHk6IDcwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0ZWNoJyxcbiAgICAgIG5hbWU6ICdBSSAmIFRlY2ggSW5mcmFzdHJ1Y3R1cmUnLFxuICAgICAgc2hvcnROYW1lOiAnQUkgJiBUZWNoJyxcbiAgICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl90ZWNoLnBuZycsXG4gICAgICBjb2xvcjogJyMxNGI4YTYnLFxuICAgICAgZ2xvd0NvbG9yOiAnIzVlZWFkNCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ0RhdGEgY2VudGVycywgQUkgc2FmZXR5IGF1ZGl0b3JzLCBjeWJlcnNlY3VyaXR5LCBhbmQgc29mdHdhcmUgYnVpbGRlcnNcdTIwMTRkcml2ZXMgdGhlIG5hdGlvbmFsIFByb2R1Y3Rpdml0eSBEaXZpZGVuZC4nLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZXM6ICdBSSBzYWZldHkgdGVzdGVycywgbmV0d29yayBlbmdpbmVlcnMsIGRhdGEgc3Rld2FyZHMsIGNsb3VkIG9wcycsXG4gICAgICBzaGFyZTogMTQsXG4gICAgICBwcmVzc3VyZTogMTIsXG4gICAgICBzdGFiaWxpdHk6IDc2LFxuICAgIH0sXG4gIF07XG5cbiAgcmV0dXJuIHNwZWNzLm1hcCgocykgPT4gKHtcbiAgICBpZDogcy5pZCxcbiAgICBuYW1lOiBzLm5hbWUsXG4gICAgc2hvcnROYW1lOiBzLnNob3J0TmFtZSxcbiAgICBpY29uUGF0aDogcy5pY29uUGF0aCxcbiAgICBjb2xvcjogcy5jb2xvcixcbiAgICBnbG93Q29sb3I6IHMuZ2xvd0NvbG9yLFxuICAgIGRlc2NyaXB0aW9uOiBzLmRlc2NyaXB0aW9uLFxuICAgIHJlYWxXb3JsZEV4YW1wbGVzOiBzLnJlYWxXb3JsZEV4YW1wbGVzLFxuICAgIHdvcmtmb3JjZVNoYXJlOiBzLnNoYXJlLFxuICAgIGF1dG9tYXRpb25QcmVzc3VyZTogcy5wcmVzc3VyZSxcbiAgICBzdGFiaWxpdHk6IHMuc3RhYmlsaXR5LFxuICAgIHB1bHNlRW5lcmd5OiBzLnN0YWJpbGl0eSA+PSA2NiA/IDAuMzUgOiAwLjAsXG4gICAgaGlzdG9yeTogQXJyYXkuZnJvbSh7IGxlbmd0aDogSElTVE9SWV9MRU5HVEggfSwgKCkgPT4gKHtcbiAgICAgIHNoYXJlOiBzLnNoYXJlLFxuICAgICAgc3RhYmlsaXR5OiBzLnN0YWJpbGl0eSxcbiAgICB9KSksXG4gIH0pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxNaWxlc3RvbmVzKCk6IENlcnRpZmljYXRpb25NaWxlc3RvbmVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdjZXJ0X2xhYnMnLFxuICAgICAgdGllcjogMSxcbiAgICAgIHRpdGxlOiAnQ29tbXVuaXR5IFRlY2ggTGFicycsXG4gICAgICByZXF1aXJlZFBvaW50czogNzAsXG4gICAgICB1bmxvY2tlZDogZmFsc2UsXG4gICAgICBib251c1N1bW1hcnk6ICcrMjUlIFJlc2tpbGxpbmcgU3BlZWQnLFxuICAgICAgZXhwbGFuYXRpb246ICdMb2NhbCBsaWJyYXJpZXMgYW5kIGhpZ2ggc2Nob29scyBub3cgb2ZmZXIgaGFuZHMtb24gQUkgY28tcGlsb3QgYW5kIGNsZWFuLWVuZXJneSB3b3Jrc2hvcHMgZm9yIGV2ZXJ5IHJlc2lkZW50LicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2NlcnRfcGFzc3BvcnQnLFxuICAgICAgdGllcjogMixcbiAgICAgIHRpdGxlOiAnUG9ydGFibGUgQ3JlZGVudGlhbCBQYXNzcG9ydCcsXG4gICAgICByZXF1aXJlZFBvaW50czogMTU1LFxuICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgYm9udXNTdW1tYXJ5OiAnKzI1JSBEaXNydXB0aW9uIFNoaWVsZCAmIEZhc3RlciBUcmFuc2l0aW9ucycsXG4gICAgICBleHBsYW5hdGlvbjogJ1ZlcmlmaWVkIGRpZ2l0YWwgc2tpbGwgYmFkZ2VzIGxldCB3b3JrZXJzIHByb3ZlIHdoYXQgdGhleSBrbm93IGFjcm9zcyBhbnkgZW1wbG95ZXIgd2l0aG91dCBzdGFydGluZyBvdmVyIGZyb20gc2NyYXRjaC4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjZXJ0X2dyaWQnLFxuICAgICAgdGllcjogMyxcbiAgICAgIHRpdGxlOiAnTGlmZWxvbmcgTGVhcm5pbmcgR3JpZCcsXG4gICAgICByZXF1aXJlZFBvaW50czogMjQ1LFxuICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgYm9udXNTdW1tYXJ5OiAnKzQwJSBCcm9hZCBMaXZpbmcgU3RhbmRhcmRzIE1vbWVudHVtJyxcbiAgICAgIGV4cGxhbmF0aW9uOiAnQ29udGludW91cyBtaWNyby1jcmVkZW50aWFscyBrZWVwIHRoZSB3aG9sZSB3b3JrZm9yY2UgYWhlYWQgb2YgbmV3IEFJIHdhdmVzIHNvIHByb2R1Y3Rpdml0eSBsaWZ0cyBldmVyeSBjb21tdW5pdHkuJyxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjaGVkdWxlZERpc3J1cHRpb24ge1xuICBpZDogc3RyaW5nO1xuICBxdWFydGVyOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHNlY3RvcklkOiBTZWN0b3JTdGF0ZVsnaWQnXTtcbiAgc2V2ZXJpdHk6IG51bWJlcjtcbiAgZHVyYXRpb25RdWFydGVyczogbnVtYmVyO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBwbGFpblRpcDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgU0NIRURVTEVEX0RJU1JVUFRJT05TOiBTY2hlZHVsZWREaXNydXB0aW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ3N1cmdlX2FkbWluX3EzJyxcbiAgICBxdWFydGVyOiAzLFxuICAgIHRpdGxlOiAnQWRtaW5pc3RyYXRpdmUgVGVjaCBTdXJnZScsXG4gICAgc2VjdG9ySWQ6ICdjbGVyaWNhbCcsXG4gICAgc2V2ZXJpdHk6IDM0LFxuICAgIGR1cmF0aW9uUXVhcnRlcnM6IDIsXG4gICAgZGVzY3JpcHRpb246ICdBdXRvbm9tb3VzIHNjaGVkdWxpbmcgJiBhY2NvdW50aW5nIGFnZW50cyBhcmUgcm9sbGluZyBvdXQgYWNyb3NzIG9mZmljZXMgdHdpY2UgYXMgZmFzdCBhcyBleHBlY3RlZC4nLFxuICAgIHBsYWluVGlwOiAnRGVwbG95IGFuIEVtZXJnZW5jeSBSZXNraWxsaW5nIEdyYW50IG9yIHJhaXNlIFJlc2tpbGxpbmcgQWNhZGVtaWVzICsgU2tpbGwgQ3JlZGl0cyB0byBjdXNoaW9uIGNsZXJpY2FsIHdvcmtlcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VyZ2VfY3JlYXRpdmVfcTYnLFxuICAgIHF1YXJ0ZXI6IDYsXG4gICAgdGl0bGU6ICdDb2duaXRpdmUgQXV0b21hdGlvbiBXYXZlJyxcbiAgICBzZWN0b3JJZDogJ2NyZWF0aXZlJyxcbiAgICBzZXZlcml0eTogMzIsXG4gICAgZHVyYXRpb25RdWFydGVyczogMixcbiAgICBkZXNjcmlwdGlvbjogJ0dlbmVyYXRpdmUgZGVzaWduICYgbWVkaWEgcGlwZWxpbmVzIGFyZSByZXNoYXBpbmcgc3R1ZGlvIGpvYnMgb3Zlcm5pZ2h0LCBzdHJlc3NpbmcgZnJlZWxhbmNlcnMgYW5kIGp1bmlvciBjcmVhdG9ycy4nLFxuICAgIHBsYWluVGlwOiAnVW5pdmVyc2FsIFNraWxsIENyZWRpdHMgaGVscCBmcmVlbGFuY2VycyBrZWVwIGhlYWx0aGNhcmUgYW5kIHRyYWluaW5nIHN0aXBlbmRzIHdoaWxlIHNoaWZ0aW5nIHRvIGh1bWFuLWxlZCBjcmVhdGl2ZSByb2xlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXJnZV9sb2dpc3RpY3NfcTknLFxuICAgIHF1YXJ0ZXI6IDksXG4gICAgdGl0bGU6ICdBdXRvbm9tb3VzIE9wZXJhdGlvbnMgTGVhcCcsXG4gICAgc2VjdG9ySWQ6ICdjbGVyaWNhbCcsXG4gICAgc2V2ZXJpdHk6IDM2LFxuICAgIGR1cmF0aW9uUXVhcnRlcnM6IDIsXG4gICAgZGVzY3JpcHRpb246ICdBSSBzdXBwbHktY2hhaW4gY29vcmRpbmF0b3JzIGFyZSBhdXRvbWF0aW5nIHJvdXRpbmUgbG9naXN0aWNzIGFuZCBiYWNrLW9mZmljZSBqb2JzIG5hdGlvbndpZGUuJyxcbiAgICBwbGFpblRpcDogJ0NvbWJpbmUgQ2FyZSAmIENyYWZ0IEdyb3d0aCB3aXRoIGFuIEVtZXJnZW5jeSBHcmFudCB0byBtb3ZlIGRpc3BsYWNlZCB3b3JrZXJzIHNtb290aGx5IGludG8gdGhyaXZpbmcgc2VjdG9ycy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAndHV0X3dlbGNvbWUnLFxuICAgIGtpY2tlcjogJ1N0ZXAgMSBvZiA1IFx1MjAyMiBXZWxjb21lLCBGdXR1cmUtb2YtV29yayBFY29ub21pc3QhJyxcbiAgICB0aXRsZTogJ0d1aWRlIFNvY2lldHkgVGhyb3VnaCB0aGUgQUkgVHJhbnNpdGlvbicsXG4gICAgYm9keTogJ0hpISBJXHUyMDE5bSBNYXlhLCB5b3VyIGNpdmljIGVjb25vbWljcyBhZHZpc29yLiBQYXN0IGluZHVzdHJpYWwgcmV2b2x1dGlvbnMgYXV0b21hdGVkIG11c2NsZSBwb3dlclx1MjAxNG5vdyBBSSBhdXRvbWF0ZXMgb2ZmaWNlIGFuZCBjcmVhdGl2ZSB0YXNrcyB0b28uIFlvdXIgbWlzc2lvbiBvdmVyIDEyIFF1YXJ0ZXJzICgzIFllYXJzKSBpcyB0byBrZWVwIEJyb2FkIExpdmluZyBTdGFuZGFyZHMgcmlzaW5nIGZvciBldmVyeW9uZSEnLFxuICAgIGNhbGxvdXQ6ICdHb2FsOiBGaW5pc2ggUXVhcnRlciAxMiB3aXRoIGhpZ2ggTGl2aW5nIFN0YW5kYXJkcywgc3Ryb25nIFdvcmtmb3JjZSBSZWFkaW5lc3MsIGFuZCBsb3cgSW5lcXVhbGl0eS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfcmliYm9ucycsXG4gICAga2lja2VyOiAnU3RlcCAyIG9mIDUgXHUyMDIyIFJlYWRpbmcgdGhlIEpvYi1TZWN0b3IgUmliYm9ucycsXG4gICAgdGl0bGU6ICdXYXRjaCB0aGUgRml2ZSBTaGlmdGluZyBXb3JrZm9yY2UgUmliYm9ucycsXG4gICAgYm9keTogJ1RoZSBmbG93aW5nIHJpYmJvbnMgaW4gdGhlIGNlbnRlciBzaG93IHdoZXJlIHBlb3BsZSB3b3JrLiBXaGVuIGEgc2VjdG9yIGlzIHRocml2aW5nIGFuZCBzdGFibGUsIGl0cyByaWJib24gZ2xvd3MgZW1lcmFsZCBncmVlbiBhbmQgcmlwcGxlcyB1cHdhcmQhIFdoZW4gcmFwaWQgQUkgYXV0b21hdGlvbiBzdHJlc3NlcyBhIHNlY3RvciwgaXQgcHVsc2VzIGFtYmVyIG9yIGNvcmFsLXJlZC4nLFxuICAgIGNhbGxvdXQ6ICdUaXA6IENsaWNrIG9yIHRhcCBhbnkgc2VjdG9yIGJhZGdlIG9uIHRoZSByaWdodCBzaWRlIG9mIHRoZSBjYW52YXMgdG8gaW5zcGVjdCBpdHMgam9icyBhbmQgc3RhYmlsaXR5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF9tZXRyaWNzJyxcbiAgICBraWNrZXI6ICdTdGVwIDMgb2YgNSBcdTIwMjIgWW91ciBOYXRpb25hbCBEYXNoYm9hcmQnLFxuICAgIHRpdGxlOiAnVHJhY2sgRm91ciBWaXRhbCBDaXZpYyBHYXVnZXMnLFxuICAgIGJvZHk6ICdBdCB0aGUgdG9wLCB3YXRjaCBCcm9hZCBMaXZpbmcgU3RhbmRhcmRzICh5b3VyICMxIHNjb3JlKSwgRGl2aWRlbmQgQnVkZ2V0IChmdW5kcyBjcmVhdGVkIGJ5IEFJIHByb2R1Y3Rpdml0eSksIFdvcmtmb3JjZSBSZWFkaW5lc3MgKGhvdyBwcmVwYXJlZCB3b3JrZXJzIGFyZSksIGFuZCBJbmVxdWFsaXR5IEluZGV4IChrZWVwIHRoaXMgbG93IHNvIGdhaW5zIGFyZSBzaGFyZWQgYnJvYWRseSEpLicsXG4gICAgY2FsbG91dDogJ0hvdmVyIG9yIHRhcCBhbnkgdG9wIG1ldHJpYyBjYXJkIGFueXRpbWUgZm9yIGEgcXVpY2sgcGxhaW4tbGFuZ3VhZ2UgcmVtaW5kZXIuJyxcbiAgICBzcG90bGlnaHRTZWxlY3RvcjogJy5odWQtbWV0cmljcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF9zbGlkZXJzJyxcbiAgICBraWNrZXI6ICdTdGVwIDQgb2YgNSBcdTIwMjIgUG9saWN5IFNsaWRlcnMgJiBNaWxlc3RvbmVzJyxcbiAgICB0aXRsZTogJ0JhbGFuY2UgRm91ciBOYXRpb25hbCBQb2xpY2llcycsXG4gICAgYm9keTogJ1VzZSB0aGUgYm90dG9tIHNsaWRlcnMgdG8gc3RlZXIgdGhlIGVjb25vbXk6IERpdmlkZW5kIFNoYXJpbmcgcmFpc2VzIHB1YmxpYyBidWRnZXQgZnJvbSBBSSBnYWlucywgUmVza2lsbGluZyBBY2FkZW1pZXMgdW5sb2NrcyAzIFNraWxsIENlcnRpZmljYXRpb24gTWlsZXN0b25lcywgVW5pdmVyc2FsIFNraWxsIENyZWRpdHMgcHJvdGVjdCB3b3JrZXJzIGJldHdlZW4gam9icywgYW5kIENhcmUgJiBDcmFmdCBHcm93dGggZXhwYW5kcyBodW1hbi1jZW50ZXJlZCBjYXJlZXJzLicsXG4gICAgY2FsbG91dDogJ1dhdGNoIHlvdXIgbmV0IGJ1ZGdldCAoKyBvciAtIHBlciBxdWFydGVyKSBzbyB5b3UgZG9uXHUyMDE5dCBydW4gb3V0IG9mIGZ1bmRzIScsXG4gICAgc3BvdGxpZ2h0U2VsZWN0b3I6ICcucG9saWN5LWdyaWQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfZ3JhbnQnLFxuICAgIGtpY2tlcjogJ1N0ZXAgNSBvZiA1IFx1MjAyMiBIYW5kbGluZyBBSSBTdXJnZXMgJiBHbG9zc2FyeScsXG4gICAgdGl0bGU6ICdEZXBsb3kgRW1lcmdlbmN5IEdyYW50cyAmIEV4cGxvcmUgVGVybXMnLFxuICAgIGJvZHk6ICdXaGVuIGEgc3VkZGVuIFwiQWRtaW5pc3RyYXRpdmUgVGVjaCBTdXJnZVwiIGhpdHMsIHByZXNzIEVtZXJnZW5jeSBSZXNraWxsaW5nIEdyYW50IHRvIGN1c2hpb24gdGhlIHNob2NrIGFuZCBhY2NlbGVyYXRlIHJldHJhaW5pbmchIFlvdSBjYW4gYWxzbyBvcGVuIHRoZSBFY29uIEdsb3NzYXJ5ICg/KSBhbnl0aW1lIHRvIGxlYXJuIHJlYWwtd29ybGQgdGVybXMuJyxcbiAgICBjYWxsb3V0OiAnUmVhZHk/IExldFx1MjAxOXMgbGF1bmNoIFF1YXJ0ZXIgMSBhbmQgYnVpbGQgYW4gaW5jbHVzaXZlIGZ1dHVyZSBvZiB3b3JrIScsXG4gICAgc3BvdGxpZ2h0U2VsZWN0b3I6ICcuZ3JhbnQtZG9jaycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9ESUFMT0dTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RGlhbG9nPiA9IHtcbiAgZmlyc3Rfc3VyZ2U6IHtcbiAgICBpZDogJ2ZpcnN0X3N1cmdlJyxcbiAgICBraWNrZXI6ICdOZXcgRWNvbm9taWMgRXZlbnQgXHUyMDIyIERpc3J1cHRpb24gV2F2ZScsXG4gICAgdGl0bGU6ICdXaGF0IElzIGFuIEFkbWluaXN0cmF0aXZlIFRlY2ggU3VyZ2U/JyxcbiAgICBib2R5OiAnVW5saWtlIGEgZmFjdG9yeSBtYWNoaW5lIHRoYXQgcmVwbGFjZXMgbGlmdGluZywgbW9kZXJuIEFJIHNvZnR3YXJlIGNhbiBzcHJlYWQgYWNyb3NzIHRob3VzYW5kcyBvZiBvZmZpY2VzIGluIHdlZWtzLiBUaGF0IGNyZWF0ZXMgYSBzdWRkZW4gZHJvcCBpbiBzdGFiaWxpdHkgZm9yIENsZXJpY2FsICYgQ29nbml0aXZlIGpvYnNcdTIwMTRzaG93biBieSB0aGUgYW1iZXItcmVkIHB1bHNlIG9uIHRoZSByaWJib24uJyxcbiAgICBjYWxsb3V0OiAnVHJ5IGNsaWNraW5nIFwiRW1lcmdlbmN5IFJlc2tpbGxpbmcgR3JhbnRcIiBvbiB0aGUgYm90dG9tIHJpZ2h0IG9yIGJvb3N0aW5nIFJlc2tpbGxpbmcgQWNhZGVtaWVzIHRvIGhlbHAgd29ya2VycyBtb3ZlIGludG8gZ3Jvd2luZyBzZWN0b3JzIScsXG4gIH0sXG4gIHBvcnRhYmxlX2JlbmVmaXRzOiB7XG4gICAgaWQ6ICdwb3J0YWJsZV9iZW5lZml0cycsXG4gICAga2lja2VyOiAnTmV3IFBvbGljeSBTeXN0ZW0gXHUyMDIyIFNhZmV0eSBOZXQnLFxuICAgIHRpdGxlOiAnVW5pdmVyc2FsIFNraWxsIENyZWRpdHMgKFBvcnRhYmxlIEJlbmVmaXRzKScsXG4gICAgYm9keTogJ05vcm1hbGx5LCBiZW5lZml0cyBsaWtlIGhlYWx0aCBpbnN1cmFuY2UsIHJldGlyZW1lbnQgc2F2aW5ncywgYW5kIHRyYWluaW5nIHN0aXBlbmRzIGFyZSB0aWVkIHRvIG9uZSBlbXBsb3llci4gUG9ydGFibGUgQmVuZWZpdHMgdHJhdmVsIFdJVEggdGhlIHdvcmtlciBmcm9tIGpvYiB0byBqb2JcdTIwMTRzbyBjaGFuZ2luZyBjYXJlZXJzIG9yIGZyZWVsYW5jaW5nIGRvZXNuXHUyMDE5dCBtZWFuIGxvc2luZyBzZWN1cml0eS4nLFxuICAgIGNhbGxvdXQ6ICdSZWFsLVdvcmxkIExpbms6IFBvcnRhYmxlIGJlbmVmaXRzIGhlbHAgZmFtaWxpZXMgc3RheSBmaW5hbmNpYWxseSBzdGFibGUgd2hpbGUgYWR1bHRzIGxlYXJuIG5ldyBza2lsbHMgYmV0d2VlbiBjYXJlZXJzLicsXG4gIH0sXG4gIGZpcnN0X21pbGVzdG9uZToge1xuICAgIGlkOiAnZmlyc3RfbWlsZXN0b25lJyxcbiAgICBraWNrZXI6ICdNaWxlc3RvbmUgVW5sb2NrZWQgXHUyMDIyIFNraWxsIENlcnRpZmljYXRpb24nLFxuICAgIHRpdGxlOiAnU2tpbGwgQ2VydGlmaWNhdGlvbiBNaWxlc3RvbmUgUmVhY2hlZCEnLFxuICAgIGJvZHk6ICdZb3VyIHN0ZWFkeSBpbnZlc3RtZW50IGluIFJlc2tpbGxpbmcgQWNhZGVtaWVzIHBhaWQgb2ZmISBOYXRpb25hbCBjZXJ0aWZpY2F0aW9uIG1pbGVzdG9uZXMgbWFrZSBpdCBtdWNoIGZhc3RlciBmb3IgZW1wbG95ZXJzIHRvIHRydXN0IGEgd29ya2VyXHUyMDE5cyBuZXdseSBsZWFybmVkIHNraWxsc1x1MjAxNHBlcm1hbmVudGx5IHNwZWVkaW5nIHVwIHRyYW5zaXRpb25zIGFjcm9zcyB0aGUgd2hvbGUgZWNvbm9teS4nLFxuICAgIGNhbGxvdXQ6ICdLZWVwIGZ1bmRpbmcgUmVza2lsbGluZyBBY2FkZW1pZXMgdG8gdW5sb2NrIGFsbCAzIENlcnRpZmljYXRpb24gVGllcnMhJyxcbiAgfSxcbiAgaW5lcXVhbGl0eV93YXJuaW5nOiB7XG4gICAgaWQ6ICdpbmVxdWFsaXR5X3dhcm5pbmcnLFxuICAgIGtpY2tlcjogJ0NpdmljIEFsZXJ0IFx1MjAyMiBDb25jZW50cmF0aW9uIFJpc2snLFxuICAgIHRpdGxlOiAnV2h5IEluZXF1YWxpdHkgTWF0dGVycyBmb3IgRXZlcnlvbmUnLFxuICAgIGJvZHk6ICdXaGVuIEFJIGJvb3N0cyBwcm9kdWN0aXZpdHkgYnV0IGFsbCB0aGUgcHJvZml0cyBzdGF5IGluIGEgdGlueSBjb3JuZXIgb2YgdGhlIGVjb25vbXksIEluZXF1YWxpdHkgcmlzZXMgYW5kIEJyb2FkIExpdmluZyBTdGFuZGFyZHMgc3RhbGxcdTIwMTRldmVuIGlmIHRvdGFsIG91dHB1dCBsb29rcyBoaWdoIScsXG4gICAgY2FsbG91dDogJ1RyeSByYWlzaW5nIERpdmlkZW5kIFNoYXJpbmcgYW5kIFVuaXZlcnNhbCBTa2lsbCBDcmVkaXRzIHNvIHRoZSBBSSBQcm9kdWN0aXZpdHkgRGl2aWRlbmQgbGlmdHMgZXZlcnkgaG91c2Vob2xkLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdnX2RpdmlkZW5kJyxcbiAgICB0ZXJtOiAnUHJvZHVjdGl2aXR5IERpdmlkZW5kJyxcbiAgICBkZWZpbml0aW9uOiAnRXh0cmEgd2VhbHRoIGFuZCB0aW1lIGNyZWF0ZWQgd2hlbiBBSSBhbmQgbmV3IHRlY2hub2xvZ3kgaGVscCBwZW9wbGUgcHJvZHVjZSBtb3JlIHZhbHVlIHdpdGggbGVzcyBlZmZvcnQuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOiAnRXhhbXBsZTogSWYgQUkgY3V0cyBwYXBlcndvcmsgdGltZSBpbiBoYWxmLCBzb2NpZXR5IGNhbiBzaGFyZSBwYXJ0IG9mIHRob3NlIHNhdmluZ3MgdG8gZnVuZCBzY2hvb2xzIGFuZCB0cmFpbmluZy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnX3Jlc2tpbGxpbmcnLFxuICAgIHRlcm06ICdSZXNraWxsaW5nJyxcbiAgICBkZWZpbml0aW9uOiAnTGVhcm5pbmcgYnJhbmQtbmV3IHNraWxscyB0byBtb3ZlIGZyb20gYSBzaHJpbmtpbmcgam9iIGZpZWxkIGludG8gYSBncm93aW5nIGNhcmVlciBwYXRoLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ0V4YW1wbGU6IEEgZGF0YS1lbnRyeSBjbGVyayB0cmFpbmluZyBhdCBhIGNvbW11bml0eSB0ZWNoIGxhYiB0byBiZWNvbWUgYSBoZWFsdGhjYXJlIGRhdGEgY29vcmRpbmF0b3Igb3Igc29sYXIgdGVjaG5pY2lhbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnX3BvcnRhYmxlJyxcbiAgICB0ZXJtOiAnUG9ydGFibGUgQmVuZWZpdHMgKFVuaXZlcnNhbCBTa2lsbCBDcmVkaXRzKScsXG4gICAgZGVmaW5pdGlvbjogJ0JlbmVmaXRzIGxpa2UgaGVhbHRoIGNvdmVyYWdlLCBwYWlkIGxlYXZlLCBhbmQgbGVhcm5pbmcgc3RpcGVuZHMgdGhhdCBiZWxvbmcgdG8gdGhlIHdvcmtlciBpbnN0ZWFkIG9mIGEgc2luZ2xlIGNvbXBhbnkuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOiAnRXhhbXBsZTogQSBmcmVlbGFuY2UgZGVzaWduZXIga2VlcGluZyB0aGVpciBoZWFsdGhjYXJlIGFuZCB0dWl0aW9uIGNyZWRpdHMgd2hpbGUgc3dpdGNoaW5nIGJldHdlZW4gc3R1ZGlvcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnX2xpdmluZ19zdGFuZGFyZHMnLFxuICAgIHRlcm06ICdCcm9hZCBMaXZpbmcgU3RhbmRhcmRzJyxcbiAgICBkZWZpbml0aW9uOiAnSG93IHdlbGwgZXZlcnlkYXkgZmFtaWxpZXMgY2FuIGFmZm9yZCBob3VzaW5nLCBoZWFsdGhjYXJlLCBlZHVjYXRpb24sIGFuZCBtZWFuaW5nZnVsIHdvcmtcdTIwMTRub3QganVzdCBob3cgcmljaCB0aGUgdG9wIDElIGFyZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdFeGFtcGxlOiBSaXNpbmcgd2FnZXMgYW5kIHN0YWJsZSBuZWlnaGJvcmhvb2RzIGFjcm9zcyB0b3ducywgbm90IGp1c3QgaW4gb25lIHRlY2ggaHViLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dfaW5lcXVhbGl0eScsXG4gICAgdGVybTogJ0luZXF1YWxpdHkgSW5kZXgnLFxuICAgIGRlZmluaXRpb246ICdBIG1lYXN1cmUgb2YgaG93IHVuZXZlbmx5IGluY29tZSBhbmQgb3Bwb3J0dW5pdHkgYXJlIHNwcmVhZCBhY3Jvc3Mgc29jaWV0eS4gTG93ZXIgbWVhbnMgZ2FpbnMgYXJlIHNoYXJlZCBtb3JlIGZhaXJseS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdFeGFtcGxlOiBTaGFyaW5nIHByb2R1Y3Rpdml0eSBnYWlucyB0aHJvdWdoIHRyYWluaW5nIGFuZCBwb3J0YWJsZSBiZW5lZml0cyBrZWVwcyB0aGUgSW5lcXVhbGl0eSBJbmRleCBsb3cuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ19jb2duaXRpdmUnLFxuICAgIHRlcm06ICdDb2duaXRpdmUgJiBDbGVyaWNhbCBBdXRvbWF0aW9uJyxcbiAgICBkZWZpbml0aW9uOiAnU29mdHdhcmUgYW5kIEFJIHN5c3RlbXMgdGhhdCBjYW4gc3VtbWFyaXplIGRvY3VtZW50cywgc2NoZWR1bGUgbWVldGluZ3MsIG9yIGNoZWNrIHNwcmVhZHNoZWV0c1x1MjAxNHRhc2tzIG9uY2UgZG9uZSBvbmx5IGJ5IGh1bWFucy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdFeGFtcGxlOiBBSSBhc3Npc3RhbnRzIGRyYWZ0aW5nIHJvdXRpbmUgaW52b2ljZXMgb3IgYW5zd2VyaW5nIGJhc2ljIGN1c3RvbWVyLXNlcnZpY2UgdGlja2V0cy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnX2h1bWFuX2NhcmUnLFxuICAgIHRlcm06ICdIdW1hbi1DZW50ZXJlZCBQcm9mZXNzaW9ucycsXG4gICAgZGVmaW5pdGlvbjogJ0NhcmVlcnMgYnVpbHQgb24gZW1wYXRoeSwgdHJ1c3QsIG1lbnRvcmluZywgYW5kIHBoeXNpY2FsIGNhcmVcdTIwMTRhcmVhcyB3aGVyZSBodW1hbiBjb25uZWN0aW9uIG1hdHRlcnMgbW9zdC4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdFeGFtcGxlOiBUZWFjaGVycywgbnVyc2VzLCBlbGRlci1jYXJlIHNwZWNpYWxpc3RzLCB0aGVyYXBpc3RzLCBhbmQgY29tbXVuaXR5IGNvYWNoZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ19jcmFmdCcsXG4gICAgdGVybTogJ1NraWxsZWQgQ3JhZnQgJiBUcmFkZXMnLFxuICAgIGRlZmluaXRpb246ICdIYW5kcy1vbiB0ZWNobmljYWwgd29yayBpbiB0aGUgcGh5c2ljYWwgd29ybGQgdGhhdCBhZGFwdHMgdG8gdW5pcXVlIHNwYWNlcyBhbmQgcmVhbC13b3JsZCBwcm9ibGVtIHNvbHZpbmcuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOiAnRXhhbXBsZTogQ2xlYW4tZW5lcmd5IGVsZWN0cmljaWFucywgcHJlY2lzaW9uIGNhcnBlbnRlcnMsIEhWQUMgc3BlY2lhbGlzdHMsIGFuZCByb2JvdGljcyBtYWludGVuYW5jZSB0ZWNocy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnX2NlcnRpZmljYXRpb24nLFxuICAgIHRlcm06ICdTa2lsbCBDZXJ0aWZpY2F0aW9uIE1pbGVzdG9uZScsXG4gICAgZGVmaW5pdGlvbjogJ0EgdHJ1c3RlZCwgYml0ZS1zaXplZCBjcmVkZW50aWFsIHRoYXQgcHJvdmVzIHNvbWVvbmUgbWFzdGVyZWQgYSBwcmFjdGljYWwgc2tpbGxcdTIwMTRmYXN0ZXIgYW5kIG1vcmUgYWZmb3JkYWJsZSB0aGFuIGEgNC15ZWFyIGRlZ3JlZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdFeGFtcGxlOiBBIDEyLXdlZWsgY2VydGlmaWVkIGFwcHJlbnRpY2VzaGlwIGluIGJhdHRlcnkgZ3JpZCByZXBhaXIgb3IgY2xpbmljYWwgcGF0aWVudCBuYXZpZ2F0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dfZ3JhbnQnLFxuICAgIHRlcm06ICdFbWVyZ2VuY3kgUmVza2lsbGluZyBHcmFudCcsXG4gICAgZGVmaW5pdGlvbjogJ1JhcGlkIHB1YmxpYyBmdW5kaW5nIGRlcGxveWVkIGR1cmluZyBhIHN1ZGRlbiB0ZWNoIHdhdmUgdG8gY292ZXIgbGl2aW5nIGV4cGVuc2VzIGFuZCBmYXN0LXRyYWNrIHRyYWluaW5nIGZvciBhZmZlY3RlZCB3b3JrZXJzLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ0V4YW1wbGU6IEEgcmVnaW9uYWwgdHJhbnNpdGlvbiBmdW5kIGhlbHBpbmcgb2ZmaWNlIHdvcmtlcnMgcmV0cmFpbiBpbW1lZGlhdGVseSBhZnRlciBhIG1ham9yIHNvZnR3YXJlIHJvbGxvdXQuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENPTkNFUFRfRElBTE9HUyxcbiAgY3JlYXRlSW5pdGlhbE1pbGVzdG9uZXMsXG4gIGNyZWF0ZUluaXRpYWxTZWN0b3JzLFxuICBISVNUT1JZX0xFTkdUSCxcbiAgU0NIRURVTEVEX0RJU1JVUFRJT05TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgUG9saWN5U2V0dGluZ3MsXG4gIFNlY3RvcklkLFxuICBTaW11bGF0aW9uU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUVVBUlRFUl9EVVJBVElPTl9TRUMgPSA3LjU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgY2hhbmdlOiAoKSA9PiB2b2lkO1xuICBxdWFydGVyOiAocXVhcnRlcjogbnVtYmVyKSA9PiB2b2lkO1xuICBtaWxlc3RvbmU6ICh0aXRsZTogc3RyaW5nKSA9PiB2b2lkO1xuICBkaXNydXB0aW9uOiAodGl0bGU6IHN0cmluZykgPT4gdm9pZDtcbiAgZ3JhbnQ6ICgpID0+IHZvaWQ7XG4gIGdhbWVvdmVyOiAoZ3JhZGU6IFNpbXVsYXRpb25TdGF0ZVsnb3V0Y29tZUdyYWRlJ10pID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbG86IG51bWJlciwgaGk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChsbywgTWF0aC5taW4oaGksIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIEVjb25vbXlTaW0gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzdGF0ZTogU2ltdWxhdGlvblN0YXRlO1xuICBwcml2YXRlIGhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG5cbiAgY29uc3RydWN0b3IoaGlnaFNjb3JlID0gMCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuYnVpbGRJbml0aWFsU3RhdGUoaGlnaFNjb3JlLCAndGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRJbml0aWFsU3RhdGUoXG4gICAgaGlnaFNjb3JlOiBudW1iZXIsXG4gICAgc2NyZWVuOiBTaW11bGF0aW9uU3RhdGVbJ3NjcmVlbiddLFxuICApOiBTaW11bGF0aW9uU3RhdGUge1xuICAgIGNvbnN0IHBvbGljaWVzOiBQb2xpY3lTZXR0aW5ncyA9IHtcbiAgICAgIGRpdmlkZW5kVGF4OiA0NSxcbiAgICAgIHJlc2tpbGxpbmdGdW5kaW5nOiA1MCxcbiAgICAgIHNraWxsQ3JlZGl0czogNDAsXG4gICAgICBjYXJlQ3JhZnRJbmNlbnRpdmVzOiA0NSxcbiAgICB9O1xuXG4gICAgY29uc3Qgc3Q6IFNpbXVsYXRpb25TdGF0ZSA9IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHF1YXJ0ZXI6IDEsXG4gICAgICBtYXhRdWFydGVyczogMTIsXG4gICAgICBxdWFydGVyUHJvZ3Jlc3M6IDAsXG4gICAgICBlbGFwc2VkU2Vjb25kczogMCxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBzcGVlZDogMSxcbiAgICAgIGxpdmluZ1N0YW5kYXJkczogNjIsXG4gICAgICBsaXZpbmdTdGFuZGFyZHNEZWx0YTogMCxcbiAgICAgIHByb2R1Y3Rpdml0eURpdmlkZW5kOiA3MixcbiAgICAgIG5ldEJ1ZGdldFBlclF1YXJ0ZXI6IDQsXG4gICAgICB3b3JrZm9yY2VSZWFkaW5lc3M6IDUwLFxuICAgICAgaW5lcXVhbGl0eUluZGV4OiA0MixcbiAgICAgIGNlcnRpZmljYXRpb25Qb2ludHM6IDE4LFxuICAgICAgc2VjdG9yczogY3JlYXRlSW5pdGlhbFNlY3RvcnMoKSxcbiAgICAgIHBvbGljaWVzLFxuICAgICAgbWlsZXN0b25lczogY3JlYXRlSW5pdGlhbE1pbGVzdG9uZXMoKSxcbiAgICAgIGFjdGl2ZUV2ZW50OiBudWxsLFxuICAgICAgZXZlbnRzSGFuZGxlZDogMCxcbiAgICAgIGdyYW50c1VzZWQ6IDAsXG4gICAgICBlbWVyZ2VuY3lHcmFudENvb2xkb3duOiAwLFxuICAgICAgZW1lcmdlbmN5R3JhbnRDb3N0OiAyNCxcbiAgICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICAgIGFjdGl2ZUNvbmNlcHQ6IG51bGwsXG4gICAgICBzZWVuQ29uY2VwdHM6IFtdLFxuICAgICAgc2VsZWN0ZWRTZWN0b3JJZDogbnVsbCxcbiAgICAgIGdsb3NzYXJ5T3BlbjogZmFsc2UsXG4gICAgICBzY29yZTogNjIwLFxuICAgICAgaGlnaFNjb3JlLFxuICAgICAgb3V0Y29tZUdyYWRlOiAnQicsXG4gICAgICBvdXRjb21lSGVhZGxpbmU6ICcnLFxuICAgICAgb3V0Y29tZVN1bW1hcnk6ICcnLFxuICAgICAgb3V0Y29tZVRpcDogJycsXG4gICAgICBsYXN0R3JhbnRUaW1lOiAtMTAsXG4gICAgICBsYXN0TWlsZXN0b25lVGltZTogLTEwLFxuICAgIH07XG5cbiAgICB0aGlzLnJlY29tcHV0ZUJ1ZGdldFJhdGUoc3QpO1xuICAgIHJldHVybiBzdDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2SGlnaCA9IHRoaXMuc3RhdGUuaGlnaFNjb3JlO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmJ1aWxkSW5pdGlhbFN0YXRlKHByZXZIaWdoLCAncGxheWluZycpO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gc2tpcFR1dG9yaWFsID8gLTEgOiAwO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gIXNraXBUdXRvcmlhbDtcbiAgICB0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwIDwgMCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCArIDEgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHQpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgJiYgIXRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUdsb3NzYXJ5KGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBmb3JjZSA/PyAhdGhpcy5zdGF0ZS5nbG9zc2FyeU9wZW47XG4gICAgdGhpcy5zdGF0ZS5nbG9zc2FyeU9wZW4gPSBuZXh0O1xuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgJiYgIXRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTZWN0b3IoaWQ6IFNlY3RvcklkIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRTZWN0b3JJZCA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRTZWN0b3JJZCA9PT0gaWQgPyBudWxsIDogaWQ7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA+PSAwIHx8IHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdCB8fCB0aGlzLnN0YXRlLmdsb3NzYXJ5T3Blbikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9ICF0aGlzLnN0YXRlLnBhdXNlZDtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHBhdXNlZDtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNwZWVkKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc3BlZWQgPSB0aGlzLnN0YXRlLnNwZWVkID09PSAxID8gMiA6IDE7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQb2xpY3koa2V5OiBrZXlvZiBQb2xpY3lTZXR0aW5ncywgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLnJvdW5kKGNsYW1wKHZhbHVlLCAwLCAxMDApKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5wb2xpY2llc1trZXldID09PSBjbGFtcGVkKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5wb2xpY2llc1trZXldID0gY2xhbXBlZDtcbiAgICB0aGlzLnJlY29tcHV0ZUJ1ZGdldFJhdGUodGhpcy5zdGF0ZSk7XG5cbiAgICAvLyBTaG93IGVkdWNhdGlvbmFsIHBvcC11cCBvbiBmaXJzdCBtZWFuaW5nZnVsIGFkanVzdG1lbnQgb2YgVW5pdmVyc2FsIFNraWxsIENyZWRpdHNcbiAgICBpZiAoXG4gICAgICBrZXkgPT09ICdza2lsbENyZWRpdHMnICYmXG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDAgJiZcbiAgICAgIE1hdGguYWJzKGNsYW1wZWQgLSA0MCkgPj0gMTVcbiAgICApIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwb3J0YWJsZV9iZW5lZml0cycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIGNhbkRlcGxveUVtZXJnZW5jeUdyYW50KCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHJldHVybiAoXG4gICAgICBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICBzLmVtZXJnZW5jeUdyYW50Q29vbGRvd24gPD0gMCAmJlxuICAgICAgcy5wcm9kdWN0aXZpdHlEaXZpZGVuZCA+PSBzLmVtZXJnZW5jeUdyYW50Q29zdFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckVtZXJnZW5jeUdyYW50KCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jYW5EZXBsb3lFbWVyZ2VuY3lHcmFudCgpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgcy5wcm9kdWN0aXZpdHlEaXZpZGVuZCA9IE1hdGgubWF4KDAsIHMucHJvZHVjdGl2aXR5RGl2aWRlbmQgLSBzLmVtZXJnZW5jeUdyYW50Q29zdCk7XG4gICAgcy5lbWVyZ2VuY3lHcmFudENvb2xkb3duID0gMTtcbiAgICBzLmdyYW50c1VzZWQgKz0gMTtcbiAgICBzLmxhc3RHcmFudFRpbWUgPSBzLmVsYXBzZWRTZWNvbmRzO1xuICAgIHMuY2VydGlmaWNhdGlvblBvaW50cyA9IE1hdGgubWluKDMwMCwgcy5jZXJ0aWZpY2F0aW9uUG9pbnRzICsgMjQpO1xuICAgIHMud29ya2ZvcmNlUmVhZGluZXNzID0gY2xhbXAocy53b3JrZm9yY2VSZWFkaW5lc3MgKyA2LjUsIDAsIDEwMCk7XG5cbiAgICBpZiAocy5hY3RpdmVFdmVudCAmJiAhcy5hY3RpdmVFdmVudC5ncmFudE1pdGlnYXRlZCkge1xuICAgICAgcy5hY3RpdmVFdmVudC5ncmFudE1pdGlnYXRlZCA9IHRydWU7XG4gICAgICBzLmFjdGl2ZUV2ZW50LnNldmVyaXR5ICo9IDAuMzU7XG4gICAgICBzLmV2ZW50c0hhbmRsZWQgKz0gMTtcbiAgICB9XG5cbiAgICAvLyBJbW1lZGlhdGUgdmlzaWJsZSBlbWVyYWxkIHN0YWJpbGl0eSBzdXJnZSBhY3Jvc3Mgc3RyZXNzZWQgc2VjdG9yc1xuICAgIGZvciAoY29uc3Qgc2VjIG9mIHMuc2VjdG9ycykge1xuICAgICAgaWYgKHNlYy5zdGFiaWxpdHkgPCA3MCB8fCAocy5hY3RpdmVFdmVudCAmJiBzLmFjdGl2ZUV2ZW50LnNlY3RvcklkID09PSBzZWMuaWQpKSB7XG4gICAgICAgIHNlYy5zdGFiaWxpdHkgPSBjbGFtcChzZWMuc3RhYmlsaXR5ICsgMTQsIDAsIDEwMCk7XG4gICAgICAgIHNlYy5wdWxzZUVuZXJneSA9IDEuMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlYy5zdGFiaWxpdHkgPSBjbGFtcChzZWMuc3RhYmlsaXR5ICsgNCwgMCwgMTAwKTtcbiAgICAgICAgc2VjLnB1bHNlRW5lcmd5ID0gTWF0aC5tYXgoc2VjLnB1bHNlRW5lcmd5LCAwLjU1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIHRoaXMuZW1pdCgnZ3JhbnQnKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRVbmxvY2tlZE1pbGVzdG9uZUNvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc3RhdGUubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQnVkZ2V0UmF0ZShzOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB0ZWNoU2hhcmUgPSBzLnNlY3RvcnMuZmluZCgoeCkgPT4geC5pZCA9PT0gJ3RlY2gnKT8ud29ya2ZvcmNlU2hhcmUgPz8gMTQ7XG4gICAgY29uc3QgYWlNYXR1cml0eSA9IDEgKyAocy5xdWFydGVyIC0gMSkgKiAwLjA4NTtcbiAgICAvLyBTbGlnaHQgZGFtcGVuaW5nIG9ubHkgaWYgdGF4IGlzIHB1c2hlZCBleHRyZW1lICg+NzIlKVxuICAgIGNvbnN0IHRheERyYWcgPSBzLnBvbGljaWVzLmRpdmlkZW5kVGF4ID4gNzIgPyAxIC0gKHMucG9saWNpZXMuZGl2aWRlbmRUYXggLSA3MikgKiAwLjAwNyA6IDE7XG4gICAgY29uc3QgZ3Jvc3NEaXZpZGVuZCA9ICgxNiArIHRlY2hTaGFyZSAqIDEuMTUpICogYWlNYXR1cml0eSAqICgwLjI4ICsgKHMucG9saWNpZXMuZGl2aWRlbmRUYXggLyAxMDApICogMS4wOCkgKiB0YXhEcmFnO1xuXG4gICAgY29uc3Qgc3BlbmRpbmcgPVxuICAgICAgcy5wb2xpY2llcy5yZXNraWxsaW5nRnVuZGluZyAqIDAuMTcgK1xuICAgICAgcy5wb2xpY2llcy5za2lsbENyZWRpdHMgKiAwLjE2ICtcbiAgICAgIHMucG9saWNpZXMuY2FyZUNyYWZ0SW5jZW50aXZlcyAqIDAuMTU7XG5cbiAgICBzLm5ldEJ1ZGdldFBlclF1YXJ0ZXIgPSBNYXRoLnJvdW5kKChncm9zc0RpdmlkZW5kIC0gc3BlbmRpbmcpICogMTApIC8gMTA7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGRpYWxvZyA9IENPTkNFUFRfRElBTE9HU1tpZF07XG4gICAgaWYgKCFkaWFsb2cpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICAvLyBPbmx5IGludGVycnVwdCB3aXRoIGEgbW9kYWwgaWYgbm8gb3RoZXIgZGlhbG9nIGlzIG9wZW5cbiAgICBpZiAoIXRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdCAmJiB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdCA9IGRpYWxvZztcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTWlsZXN0b25lcygpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBsZXQgbmV3bHlVbmxvY2tlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgbSBvZiBzLm1pbGVzdG9uZXMpIHtcbiAgICAgIGlmICghbS51bmxvY2tlZCAmJiBzLmNlcnRpZmljYXRpb25Qb2ludHMgPj0gbS5yZXF1aXJlZFBvaW50cykge1xuICAgICAgICBtLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgbmV3bHlVbmxvY2tlZCA9IHRydWU7XG4gICAgICAgIHMubGFzdE1pbGVzdG9uZVRpbWUgPSBzLmVsYXBzZWRTZWNvbmRzO1xuICAgICAgICB0aGlzLmVtaXQoJ21pbGVzdG9uZScsIG0udGl0bGUpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAobmV3bHlVbmxvY2tlZCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2ZpcnN0X21pbGVzdG9uZScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKHJhd0R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IGNsYW1wKHJhd0R0LCAwLCAwLjI1KTtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcblxuICAgIC8vIEdlbnRsZSBsaXZpbmcgYW5pbWF0aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgcy5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcy5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzLmVsYXBzZWRTZWNvbmRzICs9IGR0O1xuXG4gICAgaWYgKHMucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBzaW1EdCA9IGR0ICogcy5zcGVlZDtcbiAgICBjb25zdCBxRnJhYyA9IHNpbUR0IC8gUVVBUlRFUl9EVVJBVElPTl9TRUM7XG5cbiAgICB0aGlzLmFwcGx5Q29udGludW91c0Vjb25vbWljcyhxRnJhYyk7XG5cbiAgICBzLnF1YXJ0ZXJQcm9ncmVzcyArPSBxRnJhYztcbiAgICB0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSArPSBxRnJhYztcblxuICAgIC8vIFB1c2ggc21vb3RoIHJpYmJvbiBoaXN0b3J5IHR3aWNlIHBlciBxdWFydGVyXG4gICAgaWYgKHRoaXMuaGlzdG9yeVNhbXBsZUFjY3VtID49IDAuNDUpIHtcbiAgICAgIHRoaXMuaGlzdG9yeVNhbXBsZUFjY3VtIC09IDAuNDU7XG4gICAgICB0aGlzLnJlY29yZFJpYmJvbkhpc3RvcnkoKTtcbiAgICB9XG5cbiAgICB3aGlsZSAocy5xdWFydGVyUHJvZ3Jlc3MgPj0gMSAmJiBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzLnF1YXJ0ZXJQcm9ncmVzcyAtPSAxO1xuICAgICAgdGhpcy5hZHZhbmNlUXVhcnRlcigpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBhZHZhbmNlbWVudCBmb3Igd2luZG93LmdhbWUuc2ltKHNlY29uZHMpICovXG4gIHB1YmxpYyBzaW1TZWNvbmRzKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHdhc1BhdXNlZCA9IHRoaXMuc3RhdGUucGF1c2VkO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgY29uc3Qgc3RlcFNpemUgPSAwLjE7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLm1pbihzdGVwU2l6ZSwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcChkKTtcbiAgICAgIHJlbWFpbmluZyAtPSBkO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHdhc1BhdXNlZDtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNvbnRpbnVvdXNFY29ub21pY3MocUZyYWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGNvbnN0IHAgPSBzLnBvbGljaWVzO1xuICAgIHRoaXMucmVjb21wdXRlQnVkZ2V0UmF0ZShzKTtcblxuICAgIC8vIEJ1ZGdldCBhY2N1bXVsYXRpb25cbiAgICBzLnByb2R1Y3Rpdml0eURpdmlkZW5kID0gY2xhbXAoXG4gICAgICBzLnByb2R1Y3Rpdml0eURpdmlkZW5kICsgcy5uZXRCdWRnZXRQZXJRdWFydGVyICogcUZyYWMsXG4gICAgICAwLFxuICAgICAgMjIwLFxuICAgICk7XG5cbiAgICAvLyBJZiB0cmVhc3VyeSBpcyBkZXBsZXRlZCwgcHJvZ3JhbXMgb3BlcmF0ZSBhdCByZWR1Y2VkIGVmZmljaWVuY3lcbiAgICBjb25zdCBmdW5kaW5nRWZmaWNpZW5jeSA9IHMucHJvZHVjdGl2aXR5RGl2aWRlbmQgPD0gMSAmJiBzLm5ldEJ1ZGdldFBlclF1YXJ0ZXIgPCAwID8gMC40OCA6IDEuMDtcblxuICAgIGNvbnN0IG1pbGVzdG9uZUNvdW50ID0gdGhpcy5nZXRVbmxvY2tlZE1pbGVzdG9uZUNvdW50KCk7XG4gICAgY29uc3QgcmVza2lsbEJvbnVzID0gMSArIChtaWxlc3RvbmVDb3VudCA+PSAxID8gMC4yNSA6IDApICsgKG1pbGVzdG9uZUNvdW50ID49IDIgPyAwLjIgOiAwKTtcbiAgICBjb25zdCBkaXNydXB0aW9uU2hpZWxkID0gbWlsZXN0b25lQ291bnQgPj0gMiA/IDAuNzUgOiAxLjA7XG4gICAgY29uc3QgbGlmZWxvbmdCb251cyA9IG1pbGVzdG9uZUNvdW50ID49IDMgPyAxLjMyIDogMS4wO1xuXG4gICAgLy8gQWNjdW11bGF0ZSBTa2lsbCBDZXJ0aWZpY2F0aW9uIFBvaW50cyBmcm9tIFJlc2tpbGxpbmcgQWNhZGVtaWVzXG4gICAgY29uc3QgY2VydEdhaW4gPSAocC5yZXNraWxsaW5nRnVuZGluZyAqIDAuNDQgKiBmdW5kaW5nRWZmaWNpZW5jeSArIDIpICogcUZyYWM7XG4gICAgcy5jZXJ0aWZpY2F0aW9uUG9pbnRzID0gY2xhbXAocy5jZXJ0aWZpY2F0aW9uUG9pbnRzICsgY2VydEdhaW4sIDAsIDMwMCk7XG4gICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcblxuICAgIC8vIFVwZGF0ZSBzZWN0b3IgYXV0b21hdGlvbiBwcmVzc3VyZSwgc3RhYmlsaXR5LCBhbmQgd29ya2ZvcmNlIHNoYXJlIHNoaWZ0c1xuICAgIGNvbnN0IGFjdGl2ZUV2dCA9IHMuYWN0aXZlRXZlbnQ7XG4gICAgY29uc3QgcmVza2lsbFBvd2VyID0gKHAucmVza2lsbGluZ0Z1bmRpbmcgLyAxMDApICogZnVuZGluZ0VmZmljaWVuY3kgKiByZXNraWxsQm9udXM7XG4gICAgY29uc3QgcG9ydGFibGVCdWZmZXIgPSAocC5za2lsbENyZWRpdHMgLyAxMDApICogZnVuZGluZ0VmZmljaWVuY3k7XG4gICAgY29uc3QgY2FyZUNyYWZ0Qm9vc3QgPSAocC5jYXJlQ3JhZnRJbmNlbnRpdmVzIC8gMTAwKSAqIGZ1bmRpbmdFZmZpY2llbmN5O1xuXG4gICAgbGV0IGRpc3BsYWNlZFBvb2wgPSAwO1xuXG4gICAgZm9yIChjb25zdCBzZWMgb2Ygcy5zZWN0b3JzKSB7XG4gICAgICBjb25zdCBpc0V2ZW50VGFyZ2V0ID0gYWN0aXZlRXZ0ICE9PSBudWxsICYmIGFjdGl2ZUV2dC5zZWN0b3JJZCA9PT0gc2VjLmlkO1xuICAgICAgY29uc3QgZXZlbnRTaG9jayA9IGlzRXZlbnRUYXJnZXQgPyBhY3RpdmVFdnQuc2V2ZXJpdHkgKiBkaXNydXB0aW9uU2hpZWxkIDogMDtcblxuICAgICAgLy8gQXV0b21hdGlvbiBwcmVzc3VyZSBuYXR1cmFsbHkgcmlzZXMgb3ZlciB0aW1lIGluIGNvZ25pdGl2ZSAmIGNyZWF0aXZlIGZpZWxkc1xuICAgICAgbGV0IHRhcmdldFByZXNzdXJlID0gMTI7XG4gICAgICBpZiAoc2VjLmlkID09PSAnY2xlcmljYWwnKSB7XG4gICAgICAgIHRhcmdldFByZXNzdXJlID0gMzQgKyBzLnF1YXJ0ZXIgKiAzLjYgKyBldmVudFNob2NrO1xuICAgICAgfSBlbHNlIGlmIChzZWMuaWQgPT09ICdjcmVhdGl2ZScpIHtcbiAgICAgICAgdGFyZ2V0UHJlc3N1cmUgPSAyNiArIHMucXVhcnRlciAqIDIuOCArIGV2ZW50U2hvY2s7XG4gICAgICB9IGVsc2UgaWYgKHNlYy5pZCA9PT0gJ2NyYWZ0Jykge1xuICAgICAgICB0YXJnZXRQcmVzc3VyZSA9IDE0ICsgcy5xdWFydGVyICogMS4xICsgZXZlbnRTaG9jayAqIDAuNjtcbiAgICAgIH0gZWxzZSBpZiAoc2VjLmlkID09PSAnY2FyZScpIHtcbiAgICAgICAgdGFyZ2V0UHJlc3N1cmUgPSA5ICsgcy5xdWFydGVyICogMC41O1xuICAgICAgfSBlbHNlIGlmIChzZWMuaWQgPT09ICd0ZWNoJykge1xuICAgICAgICB0YXJnZXRQcmVzc3VyZSA9IDExICsgcy5xdWFydGVyICogMC44O1xuICAgICAgfVxuXG4gICAgICBzZWMuYXV0b21hdGlvblByZXNzdXJlICs9IChjbGFtcCh0YXJnZXRQcmVzc3VyZSwgNSwgOTgpIC0gc2VjLmF1dG9tYXRpb25QcmVzc3VyZSkgKiBNYXRoLm1pbigxLCBxRnJhYyAqIDIuMik7XG5cbiAgICAgIC8vIENvbXB1dGUgdGFyZ2V0IHN0YWJpbGl0eSBmb3IgZWFjaCBzZWN0b3JcbiAgICAgIGxldCB0YXJnZXRTdGFiaWxpdHkgPSA2NTtcbiAgICAgIGlmIChzZWMuaWQgPT09ICdjbGVyaWNhbCcgfHwgc2VjLmlkID09PSAnY3JlYXRpdmUnKSB7XG4gICAgICAgIGNvbnN0IHByZXNzdXJlRHJhZyA9IHNlYy5hdXRvbWF0aW9uUHJlc3N1cmUgKiAwLjU2O1xuICAgICAgICBjb25zdCBwb2xpY3lTdXBwb3J0ID0gcmVza2lsbFBvd2VyICogMjYgKyBwb3J0YWJsZUJ1ZmZlciAqIDI4ICsgKHAuZGl2aWRlbmRUYXggLyAxMDApICogODtcbiAgICAgICAgdGFyZ2V0U3RhYmlsaXR5ID0gNzQgLSBwcmVzc3VyZURyYWcgKyBwb2xpY3lTdXBwb3J0O1xuICAgICAgfSBlbHNlIGlmIChzZWMuaWQgPT09ICdjYXJlJyB8fCBzZWMuaWQgPT09ICdjcmFmdCcpIHtcbiAgICAgICAgdGFyZ2V0U3RhYmlsaXR5ID0gNTggKyBjYXJlQ3JhZnRCb29zdCAqIDM0ICsgcG9ydGFibGVCdWZmZXIgKiAxNCAtIHNlYy5hdXRvbWF0aW9uUHJlc3N1cmUgKiAwLjE2O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQUkgJiBUZWNoIEluZnJhc3RydWN0dXJlXG4gICAgICAgIGNvbnN0IHRheFBlbmFsdHkgPSBwLmRpdmlkZW5kVGF4ID4gNzAgPyAocC5kaXZpZGVuZFRheCAtIDcwKSAqIDAuNDUgOiAwO1xuICAgICAgICB0YXJnZXRTdGFiaWxpdHkgPSA3MiArIHJlc2tpbGxQb3dlciAqIDE2IC0gdGF4UGVuYWx0eTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJldlN0YWJpbGl0eSA9IHNlYy5zdGFiaWxpdHk7XG4gICAgICBzZWMuc3RhYmlsaXR5ID0gY2xhbXAoXG4gICAgICAgIHNlYy5zdGFiaWxpdHkgKyAoY2xhbXAodGFyZ2V0U3RhYmlsaXR5LCAxNSwgOTgpIC0gc2VjLnN0YWJpbGl0eSkgKiBNYXRoLm1pbigxLCBxRnJhYyAqIDEuOSksXG4gICAgICAgIDEyLFxuICAgICAgICA5OSxcbiAgICAgICk7XG5cbiAgICAgIC8vIFB1bHNlIGVuZXJneSBkcml2ZXMgdGhlIGdsb3dpbmcgZ3JlZW4gdXB3YXJkIHJpcHBsZSB2cyBhbWJlci9yZWQgd2FybmluZyBwdWxzZSFcbiAgICAgIGNvbnN0IHN0YWJUcmVuZCA9IChzZWMuc3RhYmlsaXR5IC0gcHJldlN0YWJpbGl0eSkgLyBNYXRoLm1heCgwLjAwMSwgcUZyYWMpO1xuICAgICAgbGV0IGRlc2lyZWRQdWxzZSA9IDA7XG4gICAgICBpZiAoaXNFdmVudFRhcmdldCAmJiAhYWN0aXZlRXZ0LmdyYW50TWl0aWdhdGVkKSB7XG4gICAgICAgIGRlc2lyZWRQdWxzZSA9IC0wLjk1O1xuICAgICAgfSBlbHNlIGlmIChzZWMuc3RhYmlsaXR5IDwgNDgpIHtcbiAgICAgICAgZGVzaXJlZFB1bHNlID0gLWNsYW1wKCg0OCAtIHNlYy5zdGFiaWxpdHkpIC8gMjYsIDAuMjUsIDAuOSk7XG4gICAgICB9IGVsc2UgaWYgKHNlYy5zdGFiaWxpdHkgPj0gNjYgfHwgc3RhYlRyZW5kID4gMS44KSB7XG4gICAgICAgIGRlc2lyZWRQdWxzZSA9IGNsYW1wKChzZWMuc3RhYmlsaXR5IC0gNTgpIC8gMzQgKyBNYXRoLm1heCgwLCBzdGFiVHJlbmQgKiAwLjA0KSwgMC4yNSwgMS4wKTtcbiAgICAgIH1cbiAgICAgIHNlYy5wdWxzZUVuZXJneSArPSAoZGVzaXJlZFB1bHNlIC0gc2VjLnB1bHNlRW5lcmd5KSAqIE1hdGgubWluKDEsIHFGcmFjICogMy41KTtcblxuICAgICAgLy8gV29ya2ZvcmNlIGZsb3cgb3V0IG9mIGF1dG9tYXRpbmcgc2VjdG9yc1xuICAgICAgaWYgKHNlYy5pZCA9PT0gJ2NsZXJpY2FsJyB8fCBzZWMuaWQgPT09ICdjcmVhdGl2ZScpIHtcbiAgICAgICAgY29uc3Qgb3V0ZmxvdyA9IE1hdGgubWF4KDAsIChzZWMuYXV0b21hdGlvblByZXNzdXJlIC0gMjIpICogMC4wNDUpICogcUZyYWM7XG4gICAgICAgIGNvbnN0IGFjdHVhbE91dCA9IE1hdGgubWluKHNlYy53b3JrZm9yY2VTaGFyZSAtIDcsIG91dGZsb3cpO1xuICAgICAgICBpZiAoYWN0dWFsT3V0ID4gMCkge1xuICAgICAgICAgIHNlYy53b3JrZm9yY2VTaGFyZSAtPSBhY3R1YWxPdXQ7XG4gICAgICAgICAgZGlzcGxhY2VkUG9vbCArPSBhY3R1YWxPdXQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZWFsbG9jYXRlIGRpc3BsYWNlZCB3b3JrZXJzIGludG8gQ2FyZSwgQ3JhZnQsIGFuZCBBSS9UZWNoIGJhc2VkIG9uIHBsYXllciBwb2xpY2llcyFcbiAgICBpZiAoZGlzcGxhY2VkUG9vbCA+IDApIHtcbiAgICAgIGNvbnN0IGNhcmVXZWlnaHQgPSAwLjM0ICsgY2FyZUNyYWZ0Qm9vc3QgKiAwLjU1O1xuICAgICAgY29uc3QgY3JhZnRXZWlnaHQgPSAwLjM0ICsgY2FyZUNyYWZ0Qm9vc3QgKiAwLjU7XG4gICAgICBjb25zdCB0ZWNoV2VpZ2h0ID0gMC4yNCArIHJlc2tpbGxQb3dlciAqIDAuNDU7XG4gICAgICBjb25zdCB0b3RhbFcgPSBjYXJlV2VpZ2h0ICsgY3JhZnRXZWlnaHQgKyB0ZWNoV2VpZ2h0O1xuXG4gICAgICBjb25zdCBjYXJlID0gcy5zZWN0b3JzLmZpbmQoKHgpID0+IHguaWQgPT09ICdjYXJlJykhO1xuICAgICAgY29uc3QgY3JhZnQgPSBzLnNlY3RvcnMuZmluZCgoeCkgPT4geC5pZCA9PT0gJ2NyYWZ0JykhO1xuICAgICAgY29uc3QgdGVjaCA9IHMuc2VjdG9ycy5maW5kKCh4KSA9PiB4LmlkID09PSAndGVjaCcpITtcblxuICAgICAgY2FyZS53b3JrZm9yY2VTaGFyZSArPSBkaXNwbGFjZWRQb29sICogKGNhcmVXZWlnaHQgLyB0b3RhbFcpO1xuICAgICAgY3JhZnQud29ya2ZvcmNlU2hhcmUgKz0gZGlzcGxhY2VkUG9vbCAqIChjcmFmdFdlaWdodCAvIHRvdGFsVyk7XG4gICAgICB0ZWNoLndvcmtmb3JjZVNoYXJlICs9IGRpc3BsYWNlZFBvb2wgKiAodGVjaFdlaWdodCAvIHRvdGFsVyk7XG4gICAgfVxuXG4gICAgLy8gTm9ybWFsaXplIHNoYXJlcyB0byBleGFjdCAxMDBcbiAgICBjb25zdCBzdW1TaGFyZXMgPSBzLnNlY3RvcnMucmVkdWNlKChhY2MsIHgpID0+IGFjYyArIHgud29ya2ZvcmNlU2hhcmUsIDApO1xuICAgIGlmIChzdW1TaGFyZXMgPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IHNlYyBvZiBzLnNlY3RvcnMpIHtcbiAgICAgICAgc2VjLndvcmtmb3JjZVNoYXJlID0gKHNlYy53b3JrZm9yY2VTaGFyZSAvIHN1bVNoYXJlcykgKiAxMDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTmF0aW9uYWwgTWV0cmljc1xuICAgIGNvbnN0IHdlaWdodGVkU3RhYmlsaXR5ID0gcy5zZWN0b3JzLnJlZHVjZShcbiAgICAgIChhY2MsIHNlYykgPT4gYWNjICsgc2VjLnN0YWJpbGl0eSAqIChzZWMud29ya2ZvcmNlU2hhcmUgLyAxMDApLFxuICAgICAgMCxcbiAgICApO1xuXG4gICAgY29uc3QgdGFyZ2V0UmVhZGluZXNzID0gY2xhbXAoXG4gICAgICAzNCArIHAucmVza2lsbGluZ0Z1bmRpbmcgKiAwLjQyICogZnVuZGluZ0VmZmljaWVuY3kgKyBtaWxlc3RvbmVDb3VudCAqIDEwICsgKHAuc2tpbGxDcmVkaXRzICogMC4xNCAqIGZ1bmRpbmdFZmZpY2llbmN5KSxcbiAgICAgIDE1LFxuICAgICAgOTksXG4gICAgKTtcbiAgICBzLndvcmtmb3JjZVJlYWRpbmVzcyArPSAodGFyZ2V0UmVhZGluZXNzIC0gcy53b3JrZm9yY2VSZWFkaW5lc3MpICogTWF0aC5taW4oMSwgcUZyYWMgKiAxLjQpO1xuXG4gICAgLy8gSW5lcXVhbGl0eSByaXNlcyB3aXRoIEFJIGFkb3B0aW9uIHVubGVzcyBiYWxhbmNlZCBieSBEaXZpZGVuZCBTaGFyaW5nLCBQb3J0YWJsZSBCZW5lZml0cywgYW5kIENhcmUvQ3JhZnQgZ3Jvd3RoXG4gICAgY29uc3QgYWlDb25jZW50cmF0aW9uUHJlc3N1cmUgPSA0MiArIHMucXVhcnRlciAqIDIuNyArIChhY3RpdmVFdnQgJiYgIWFjdGl2ZUV2dC5ncmFudE1pdGlnYXRlZCA/IDggOiAwKTtcbiAgICBjb25zdCBlcXVhbGl6ZXIgPVxuICAgICAgKHAuZGl2aWRlbmRUYXggKiAwLjMyICsgcC5za2lsbENyZWRpdHMgKiAwLjM0ICsgcC5jYXJlQ3JhZnRJbmNlbnRpdmVzICogMC4yKSAqIGZ1bmRpbmdFZmZpY2llbmN5ICtcbiAgICAgIG1pbGVzdG9uZUNvdW50ICogMy41O1xuICAgIGNvbnN0IHRhcmdldEluZXF1YWxpdHkgPSBjbGFtcChhaUNvbmNlbnRyYXRpb25QcmVzc3VyZSAtIGVxdWFsaXplciArIDE0LCAxMiwgOTIpO1xuICAgIHMuaW5lcXVhbGl0eUluZGV4ICs9ICh0YXJnZXRJbmVxdWFsaXR5IC0gcy5pbmVxdWFsaXR5SW5kZXgpICogTWF0aC5taW4oMSwgcUZyYWMgKiAxLjMpO1xuXG4gICAgLy8gQnJvYWQgTGl2aW5nIFN0YW5kYXJkcyA9IHdlaWdodGVkIHNlY3RvciBzdGFiaWxpdHkgKyByZWFkaW5lc3MgKyBzaGFyZWQgZXF1aXR5XG4gICAgY29uc3QgZXF1aXR5Qm9udXMgPSAoNTAgLSBzLmluZXF1YWxpdHlJbmRleCkgKiAwLjQyO1xuICAgIGNvbnN0IHRhcmdldExpdmluZyA9IGNsYW1wKFxuICAgICAgKHdlaWdodGVkU3RhYmlsaXR5ICogMC42MiArIHMud29ya2ZvcmNlUmVhZGluZXNzICogMC4zICsgZXF1aXR5Qm9udXMgKyA4KSAqIChsaWZlbG9uZ0JvbnVzID4gMSA/IDEuMDcgOiAxLjApLFxuICAgICAgMTAsXG4gICAgICA5OSxcbiAgICApO1xuICAgIGNvbnN0IHByZXZMaXZpbmcgPSBzLmxpdmluZ1N0YW5kYXJkcztcbiAgICBzLmxpdmluZ1N0YW5kYXJkcyArPSAodGFyZ2V0TGl2aW5nIC0gcy5saXZpbmdTdGFuZGFyZHMpICogTWF0aC5taW4oMSwgcUZyYWMgKiAxLjQ1KTtcbiAgICBzLmxpdmluZ1N0YW5kYXJkc0RlbHRhID0gKHMubGl2aW5nU3RhbmRhcmRzIC0gcHJldkxpdmluZykgLyBNYXRoLm1heCgwLjAxLCBxRnJhYyk7XG5cbiAgICAvLyBTY29yZSB0cmFja3MgaW5jbHVzaXZlIHByb2dyZXNzXG4gICAgcy5zY29yZSA9IE1hdGgucm91bmQoXG4gICAgICBzLmxpdmluZ1N0YW5kYXJkcyAqIDEwICtcbiAgICAgICAgcy53b3JrZm9yY2VSZWFkaW5lc3MgKiA0ICtcbiAgICAgICAgKDEwMCAtIHMuaW5lcXVhbGl0eUluZGV4KSAqIDQgK1xuICAgICAgICBtaWxlc3RvbmVDb3VudCAqIDEyMCArXG4gICAgICAgIHMuZXZlbnRzSGFuZGxlZCAqIDgwLFxuICAgICk7XG4gICAgaWYgKHMuc2NvcmUgPiBzLmhpZ2hTY29yZSkge1xuICAgICAgcy5oaWdoU2NvcmUgPSBzLnNjb3JlO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgZWR1Y2F0aW9uYWwgaW5lcXVhbGl0eSBhbGVydCBpZiBpbmVxdWFsaXR5IGNsaW1icyBoaWdoXG4gICAgaWYgKHMuaW5lcXVhbGl0eUluZGV4ID49IDU4ICYmIHMucXVhcnRlciA+PSAyKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnaW5lcXVhbGl0eV93YXJuaW5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRSaWJib25IaXN0b3J5KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2VjIG9mIHRoaXMuc3RhdGUuc2VjdG9ycykge1xuICAgICAgc2VjLmhpc3RvcnkucHVzaCh7XG4gICAgICAgIHNoYXJlOiBzZWMud29ya2ZvcmNlU2hhcmUsXG4gICAgICAgIHN0YWJpbGl0eTogc2VjLnN0YWJpbGl0eSxcbiAgICAgIH0pO1xuICAgICAgaWYgKHNlYy5oaXN0b3J5Lmxlbmd0aCA+IEhJU1RPUllfTEVOR1RIKSB7XG4gICAgICAgIHNlYy5oaXN0b3J5LnNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUXVhcnRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcblxuICAgIC8vIFRpY2sgYWN0aXZlIGV2ZW50XG4gICAgaWYgKHMuYWN0aXZlRXZlbnQpIHtcbiAgICAgIHMuYWN0aXZlRXZlbnQucmVtYWluaW5nUXVhcnRlcnMgLT0gMTtcbiAgICAgIGlmIChzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1F1YXJ0ZXJzIDw9IDApIHtcbiAgICAgICAgcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHMuZW1lcmdlbmN5R3JhbnRDb29sZG93biA+IDApIHtcbiAgICAgIHMuZW1lcmdlbmN5R3JhbnRDb29sZG93biAtPSAxO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGVhcmx5IGNyaXNpcyBvciB0ZXJtIGNvbXBsZXRpb25cbiAgICBpZiAocy5saXZpbmdTdGFuZGFyZHMgPCAyMCkge1xuICAgICAgdGhpcy5maW5pc2hUZXJtKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzLnF1YXJ0ZXIgPj0gcy5tYXhRdWFydGVycykge1xuICAgICAgdGhpcy5maW5pc2hUZXJtKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzLnF1YXJ0ZXIgKz0gMTtcbiAgICB0aGlzLmVtaXQoJ3F1YXJ0ZXInLCBzLnF1YXJ0ZXIpO1xuXG4gICAgLy8gQ2hlY2sgc2NoZWR1bGVkIEFJIGRpc3J1cHRpb24gd2F2ZXNcbiAgICBjb25zdCBzY2hlZCA9IFNDSEVEVUxFRF9ESVNSVVBUSU9OUy5maW5kKChkKSA9PiBkLnF1YXJ0ZXIgPT09IHMucXVhcnRlcik7XG4gICAgaWYgKHNjaGVkKSB7XG4gICAgICBzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICBpZDogc2NoZWQuaWQsXG4gICAgICAgIHF1YXJ0ZXJUcmlnZ2VyZWQ6IHNjaGVkLnF1YXJ0ZXIsXG4gICAgICAgIHRpdGxlOiBzY2hlZC50aXRsZSxcbiAgICAgICAgc2VjdG9ySWQ6IHNjaGVkLnNlY3RvcklkLFxuICAgICAgICBzZXZlcml0eTogc2NoZWQuc2V2ZXJpdHksXG4gICAgICAgIHJlbWFpbmluZ1F1YXJ0ZXJzOiBzY2hlZC5kdXJhdGlvblF1YXJ0ZXJzLFxuICAgICAgICB0b3RhbFF1YXJ0ZXJzOiBzY2hlZC5kdXJhdGlvblF1YXJ0ZXJzLFxuICAgICAgICBkZXNjcmlwdGlvbjogc2NoZWQuZGVzY3JpcHRpb24sXG4gICAgICAgIHBsYWluVGlwOiBzY2hlZC5wbGFpblRpcCxcbiAgICAgICAgZ3JhbnRNaXRpZ2F0ZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZW1pdCgnZGlzcnVwdGlvbicsIHNjaGVkLnRpdGxlKTtcblxuICAgICAgaWYgKHNjaGVkLnF1YXJ0ZXIgPT09IDMpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2ZpcnN0X3N1cmdlJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzLnF1YXJ0ZXIgPT09IDIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwb3J0YWJsZV9iZW5lZml0cycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVGVybShlYXJseUNyaXNpczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzLnBhdXNlZCA9IHRydWU7XG4gICAgcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICBzLnR1dG9yaWFsU3RlcCA9IC0xO1xuXG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLmdldFVubG9ja2VkTWlsZXN0b25lQ291bnQoKTtcbiAgICBjb25zdCBjb21wb3NpdGUgPVxuICAgICAgcy5saXZpbmdTdGFuZGFyZHMgKiAwLjU1ICtcbiAgICAgIHMud29ya2ZvcmNlUmVhZGluZXNzICogMC4yNSArXG4gICAgICAoMTAwIC0gcy5pbmVxdWFsaXR5SW5kZXgpICogMC4yICtcbiAgICAgIHVubG9ja2VkICogMztcblxuICAgIGlmIChlYXJseUNyaXNpcyB8fCBjb21wb3NpdGUgPCA0NSkge1xuICAgICAgcy5vdXRjb21lR3JhZGUgPSAnRCc7XG4gICAgICBzLm91dGNvbWVIZWFkbGluZSA9ICdVbmV2ZW4gVHJhbnNpdGlvbiBcdTIwMTQgQ29tbXVuaXRpZXMgTGVmdCBCZWhpbmQnO1xuICAgICAgcy5vdXRjb21lU3VtbWFyeSA9XG4gICAgICAgICdSYXBpZCBBSSBhZG9wdGlvbiBvdXRwYWNlZCByZXNraWxsaW5nIGFuZCBzYWZldHkgbmV0cywgY2F1c2luZyBsaXZpbmcgc3RhbmRhcmRzIHRvIGRpcCBzaGFycGx5Lic7XG4gICAgICBzLm91dGNvbWVUaXAgPVxuICAgICAgICAnTmV4dCBSdW46IFJhaXNlIFJlc2tpbGxpbmcgQWNhZGVtaWVzIGVhcmx5IHRvIHVubG9jayBDZXJ0aWZpY2F0aW9uIE1pbGVzdG9uZXMgYW5kIHNhdmUgYnVkZ2V0IGZvciBFbWVyZ2VuY3kgR3JhbnRzIGR1cmluZyBBSSBzdXJnZXMuJztcbiAgICB9IGVsc2UgaWYgKGNvbXBvc2l0ZSA8IDYwKSB7XG4gICAgICBzLm91dGNvbWVHcmFkZSA9ICdDJztcbiAgICAgIHMub3V0Y29tZUhlYWRsaW5lID0gJ0J1bXB5IEFkYXB0YXRpb24gXHUyMDE0IE1peGVkIFJlc3VsdHMnO1xuICAgICAgcy5vdXRjb21lU3VtbWFyeSA9XG4gICAgICAgICdUaGUgZWNvbm9teSB3ZWF0aGVyZWQgbWFqb3IgYXV0b21hdGlvbiB3YXZlcywgdGhvdWdoIGluZXF1YWxpdHkgYW5kIHRyYW5zaXRpb24gc3RyZXNzIGhlbGQgYmFjayBicm9hZCBwcm9zcGVyaXR5Lic7XG4gICAgICBzLm91dGNvbWVUaXAgPVxuICAgICAgICAnTmV4dCBSdW46IFBhaXIgVW5pdmVyc2FsIFNraWxsIENyZWRpdHMgKHBvcnRhYmxlIGJlbmVmaXRzKSB3aXRoIENhcmUgJiBDcmFmdCBHcm93dGggc28gZGlzcGxhY2VkIHdvcmtlcnMgbGFuZCBpbiB0aHJpdmluZyBqb2JzLic7XG4gICAgfSBlbHNlIGlmIChjb21wb3NpdGUgPCA3Mykge1xuICAgICAgcy5vdXRjb21lR3JhZGUgPSAnQic7XG4gICAgICBzLm91dGNvbWVIZWFkbGluZSA9ICdSZXNpbGllbnQgV29ya2ZvcmNlIFx1MjAxNCBTdGVhZHkgUHJvZ3Jlc3MnO1xuICAgICAgcy5vdXRjb21lU3VtbWFyeSA9XG4gICAgICAgICdTbWFydCBpbnZlc3RtZW50cyBpbiByZXNraWxsaW5nIGFuZCBodW1hbi1jZW50ZXJlZCBqb2JzIGtlcHQgbW9zdCBob3VzZWhvbGRzIHN0YWJsZSB0aHJvdWdoIHRocmVlIHllYXJzIG9mIEFJIGNoYW5nZS4nO1xuICAgICAgcy5vdXRjb21lVGlwID1cbiAgICAgICAgJ05leHQgUnVuOiBVbmxvY2sgYWxsIDMgU2tpbGwgQ2VydGlmaWNhdGlvbiBNaWxlc3RvbmVzIHRvIHB1c2ggQnJvYWQgTGl2aW5nIFN0YW5kYXJkcyBhYm92ZSA4MCEnO1xuICAgIH0gZWxzZSBpZiAoY29tcG9zaXRlIDwgODQpIHtcbiAgICAgIHMub3V0Y29tZUdyYWRlID0gJ0EnO1xuICAgICAgcy5vdXRjb21lSGVhZGxpbmUgPSAnSW5jbHVzaXZlIFByb3NwZXJpdHkgXHUyMDE0IFNoYXJlZCBBSSBEaXZpZGVuZCEnO1xuICAgICAgcy5vdXRjb21lU3VtbWFyeSA9XG4gICAgICAgICdXb3JrZXJzIHRyYW5zaXRpb25lZCBzbW9vdGhseSBmcm9tIGF1dG9tYXRlZCBjbGVyaWNhbCB0YXNrcyBpbnRvIHRocml2aW5nIGNhcmUsIGNyYWZ0LCBhbmQgdGVjaCByb2xlcyB3aGlsZSBpbmVxdWFsaXR5IHN0YXllZCBsb3cuJztcbiAgICAgIHMub3V0Y29tZVRpcCA9XG4gICAgICAgICdSZWFsLVdvcmxkIFRha2Vhd2F5OiBUZWNobm9sb2d5IGJvb3N0cyBsaXZpbmcgc3RhbmRhcmRzIGJyb2FkbHkgd2hlbiBzb2NpZXRpZXMgcGFpciBpbm5vdmF0aW9uIHdpdGggbGlmZWxvbmcgbGVhcm5pbmcgYW5kIHBvcnRhYmxlIGJlbmVmaXRzLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHMub3V0Y29tZUdyYWRlID0gJ1MnO1xuICAgICAgcy5vdXRjb21lSGVhZGxpbmUgPSAnV29ya2ZvcmNlIEhvcml6b24gVmlzaW9uYXJ5ISc7XG4gICAgICBzLm91dGNvbWVTdW1tYXJ5ID1cbiAgICAgICAgJ0FuIGV4ZW1wbGFyeSBuYXRpb25hbCB0cmFuc2l0aW9uISBCcm9hZCBMaXZpbmcgU3RhbmRhcmRzIHNvYXJlZCwgZXZlcnkgQ2VydGlmaWNhdGlvbiBNaWxlc3RvbmUgdW5sb2NrZWQsIGFuZCBBSSBzdXJnZXMgYmVjYW1lIG9wcG9ydHVuaXRpZXMuJztcbiAgICAgIHMub3V0Y29tZVRpcCA9XG4gICAgICAgICdZb3UgYmFsYW5jZWQgcHJvZHVjdGl2aXR5LCByZXNraWxsaW5nLCBwb3J0YWJsZSBiZW5lZml0cywgYW5kIGh1bWFuLWNlbnRlcmVkIHdvcmsgbGlrZSBhIG1hc3RlciBjaXZpYyBlY29ub21pc3QhJztcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2dhbWVvdmVyJywgcy5vdXRjb21lR3JhZGUpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9FTlRSSUVTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBFY29ub215U2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgUG9saWN5U2V0dGluZ3MsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgRGFzaGJvYXJkVUkge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNpbTogRWNvbm9teVNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIGxhc3RTY3JlZW46IHN0cmluZyA9ICcnO1xuICBwcml2YXRlIGxhc3RNb2RhbEtleTogc3RyaW5nID0gJyc7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZzIGZvciBmYXN0IGxpdmUgdXBkYXRlcyB3aXRob3V0IHRocmFzaGluZyBzbGlkZXJzXG4gIHByaXZhdGUgZWxRdWFydGVyTGFiZWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFF1YXJ0ZXJTdWIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFF1YXJ0ZXJQcm9ncmVzcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUGF1c2UhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blNwZWVkITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFZhbExpdmluZyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQmFyTGl2aW5nITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEZWx0YUxpdmluZyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FyZExpdmluZyE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxWYWxCdWRnZXQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJhckJ1ZGdldCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRGVsdGFCdWRnZXQhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVmFsUmVhZHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJhclJlYWR5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEZWx0YVJlYWR5ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFZhbEluZXEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJhckluZXEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERlbHRhSW5lcSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FyZEluZXEhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsRXZlbnRCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNlY3RvclBvcG92ZXIhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsQnRuR3JhbnQhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdyYW50TWV0YSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2VydFBpcHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsSG9zdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVIb3N0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRUb3AhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZE1pZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkQm90dG9tITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJJbnB1dHM6IFBhcnRpYWw8UmVjb3JkPGtleW9mIFBvbGljeVNldHRpbmdzLCBIVE1MSW5wdXRFbGVtZW50Pj4gPSB7fTtcbiAgcHJpdmF0ZSBzbGlkZXJWYWxFbHM6IFBhcnRpYWw8UmVjb3JkPGtleW9mIFBvbGljeVNldHRpbmdzLCBIVE1MRWxlbWVudD4+ID0ge307XG5cbiAgY29uc3RydWN0b3Iocm9vdDogSFRNTEVsZW1lbnQsIHNpbTogRWNvbm9teVNpbSwgYXVkaW86IEF1ZGlvQ29udHJvbGxlcikge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYnVpbGRTaGVsbCgpO1xuICAgIHRoaXMuc3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNoZWxsKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLXRvcCBoaWRkZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1jbHVzdGVyIGh1ZC10aW1lIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInF1YXJ0ZXItYmFkZ2VcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicXVhcnRlci1sYWJlbFwiIGRhdGEtcmVmPVwicXVhcnRlckxhYmVsXCI+WTEgUTE8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInF1YXJ0ZXItc3ViXCIgZGF0YS1yZWY9XCJxdWFydGVyU3ViXCI+UXVhcnRlciAxIC8gMTI8L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVhcnRlci1wcm9ncmVzcy10cmFja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVhcnRlci1wcm9ncmVzcy1maWxsXCIgZGF0YS1yZWY9XCJxdWFydGVyUHJvZ3Jlc3NcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwicGF1c2VcIiB0aXRsZT1cIlBsYXkgLyBQYXVzZSAoU3BhY2UpXCI+XHUyM0Y4PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgZGF0YS1hY3Rpb249XCJzcGVlZFwiIHRpdGxlPVwiVG9nZ2xlIFNwZWVkICgxeCAvIDJ4KVwiPjF4PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtbWV0cmljc1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZCBwcmltYXJ5IGludGVyYWN0aXZlXCIgZGF0YS1yZWY9XCJjYXJkTGl2aW5nXCIgZGF0YS1nbG9zc2FyeT1cImdfbGl2aW5nX3N0YW5kYXJkc1wiIHRpdGxlPVwiQnJvYWQgTGl2aW5nIFN0YW5kYXJkczogUHJpbWFyeSBnb2FsISBDbGljayB0byBsZWFybiBtb3JlLlwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbmFtZVwiPkxpdmluZyBTdGFuZGFyZHM8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLXZhbHVlXCIgc3R5bGU9XCJjb2xvcjogdmFyKC0tZW1lcmFsZClcIiBkYXRhLXJlZj1cInZhbExpdmluZ1wiPjYyPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJhclwiPjxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyLWZpbGxcIiBzdHlsZT1cImJhY2tncm91bmQ6IHZhcigtLWVtZXJhbGQpXCIgZGF0YS1yZWY9XCJiYXJMaXZpbmdcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtZGVsdGFcIiBkYXRhLXJlZj1cImRlbHRhTGl2aW5nXCI+UHJpbWFyeSBHb2FsPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQgaW50ZXJhY3RpdmVcIiBkYXRhLWdsb3NzYXJ5PVwiZ19kaXZpZGVuZFwiIHRpdGxlPVwiUHJvZHVjdGl2aXR5IERpdmlkZW5kIEJ1ZGdldCBnZW5lcmF0ZWQgYnkgQUkgYWRvcHRpb24uIENsaWNrIHRvIGxlYXJuIG1vcmUuXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1uYW1lXCI+RGl2aWRlbmQgQnVkZ2V0PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy12YWx1ZVwiIHN0eWxlPVwiY29sb3I6IHZhcigtLWFtYmVyKVwiIGRhdGEtcmVmPVwidmFsQnVkZ2V0XCI+NzI8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyXCI+PGRpdiBjbGFzcz1cIm1ldHJpYy1iYXItZmlsbFwiIHN0eWxlPVwiYmFja2dyb3VuZDogdmFyKC0tYW1iZXIpXCIgZGF0YS1yZWY9XCJiYXJCdWRnZXRcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtZGVsdGFcIiBkYXRhLXJlZj1cImRlbHRhQnVkZ2V0XCI+KzQuMCAvIFE8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZCBpbnRlcmFjdGl2ZVwiIGRhdGEtZ2xvc3Nhcnk9XCJnX3Jlc2tpbGxpbmdcIiB0aXRsZT1cIldvcmtmb3JjZSBSZWFkaW5lc3M6IEhvdyBwcmVwYXJlZCB3b3JrZXJzIGFyZSBmb3IgQUkgc2hpZnRzLiBDbGljayB0byBsZWFybiBtb3JlLlwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbmFtZVwiPldvcmtmb3JjZSBSZWFkeTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtdmFsdWVcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1jeWFuKVwiIGRhdGEtcmVmPVwidmFsUmVhZHlcIj41MCU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYmFyXCI+PGRpdiBjbGFzcz1cIm1ldHJpYy1iYXItZmlsbFwiIHN0eWxlPVwiYmFja2dyb3VuZDogdmFyKC0tY3lhbilcIiBkYXRhLXJlZj1cImJhclJlYWR5XCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWRlbHRhXCIgZGF0YS1yZWY9XCJkZWx0YVJlYWR5XCI+MC8zIENlcnRzPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQgaW50ZXJhY3RpdmVcIiBkYXRhLXJlZj1cImNhcmRJbmVxXCIgZGF0YS1nbG9zc2FyeT1cImdfaW5lcXVhbGl0eVwiIHRpdGxlPVwiSW5lcXVhbGl0eSBJbmRleDogTG93ZXIgaXMgYmV0dGVyISBLZWVwcyBBSSBnYWlucyBzaGFyZWQgYnJvYWRseS5cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLW5hbWVcIj5JbmVxdWFsaXR5IEluZGV4PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy12YWx1ZVwiIHN0eWxlPVwiY29sb3I6IHZhcigtLXZpb2xldClcIiBkYXRhLXJlZj1cInZhbEluZXFcIj40Mjwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1iYXJcIj48ZGl2IGNsYXNzPVwibWV0cmljLWJhci1maWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiB2YXIoLS12aW9sZXQpXCIgZGF0YS1yZWY9XCJiYXJJbmVxXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWRlbHRhXCIgZGF0YS1yZWY9XCJkZWx0YUluZXFcIj5Mb3dlciBpcyBmYWlyZXI8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1jbHVzdGVyIGh1ZC1hY3Rpb25zIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgZGF0YS1hY3Rpb249XCJnbG9zc2FyeVwiIHRpdGxlPVwiT3BlbiBFY29uIEdsb3NzYXJ5IChHKVwiPj8gR2xvc3Nhcnk8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiB0aXRsZT1cIlRvZ2dsZSBTb3VuZCAoTSlcIj5cdUQ4M0RcdUREMEE8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cInJlc3RhcnRcIiB0aXRsZT1cIlJlc3RhcnQgU2ltdWxhdGlvblwiPlx1MjFCQjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuXG4gICAgICA8bWFpbiBjbGFzcz1cImh1ZC1taWQgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJldmVudC1iYW5uZXIgaW50ZXJhY3RpdmUgaGlkZGVuXCIgZGF0YS1yZWY9XCJldmVudEJhbm5lclwiPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdG9yLXBvcG92ZXIgaW50ZXJhY3RpdmUgaGlkZGVuXCIgZGF0YS1yZWY9XCJzZWN0b3JQb3BvdmVyXCI+PC9kaXY+XG4gICAgICA8L21haW4+XG5cbiAgICAgIDxmb290ZXIgY2xhc3M9XCJodWQtYm90dG9tIGludGVyYWN0aXZlIGhpZGRlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWNvbnRyb2xcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktdG9wXCI+XG4gICAgICAgICAgICAgIDxsYWJlbCBjbGFzcz1cInBvbGljeS1sYWJlbFwiIGZvcj1cInNsLWRpdmlkZW5kVGF4XCI+RGl2aWRlbmQgU2hhcmluZzwvbGFiZWw+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9saWN5LXZhbFwiIGRhdGEtdmFsPVwiZGl2aWRlbmRUYXhcIj40NSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsLWRpdmlkZW5kVGF4XCIgY2xhc3M9XCJwb2xpY3ktc2xpZGVyXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjEwMFwiIHN0ZXA9XCIxXCIgZGF0YS1wb2xpY3k9XCJkaXZpZGVuZFRheFwiIC8+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LXN1YlwiPjxzcGFuPkZ1bmRzIGJ1ZGdldCAmIGVxdWl0eTwvc3Bhbj48c3Bhbj5BSSBUYXg8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWNvbnRyb2xcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktdG9wXCI+XG4gICAgICAgICAgICAgIDxsYWJlbCBjbGFzcz1cInBvbGljeS1sYWJlbFwiIGZvcj1cInNsLXJlc2tpbGxpbmdGdW5kaW5nXCI+UmVza2lsbGluZyBBY2FkZW1pZXM8L2xhYmVsPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBvbGljeS12YWxcIiBkYXRhLXZhbD1cInJlc2tpbGxpbmdGdW5kaW5nXCI+NTAlPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1yZXNraWxsaW5nRnVuZGluZ1wiIGNsYXNzPVwicG9saWN5LXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiBzdGVwPVwiMVwiIGRhdGEtcG9saWN5PVwicmVza2lsbGluZ0Z1bmRpbmdcIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNlcnQtcGlwc1wiIGRhdGEtcmVmPVwiY2VydFBpcHNcIiB0aXRsZT1cIlNraWxsIENlcnRpZmljYXRpb24gTWlsZXN0b25lcyAoVGllciAxXHUyMDEzMylcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktY29udHJvbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS10b3BcIj5cbiAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzPVwicG9saWN5LWxhYmVsXCIgZm9yPVwic2wtc2tpbGxDcmVkaXRzXCI+VW5pdmVyc2FsIFNraWxsIENyZWRpdHM8L2xhYmVsPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBvbGljeS12YWxcIiBkYXRhLXZhbD1cInNraWxsQ3JlZGl0c1wiPjQwJTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGlucHV0IGlkPVwic2wtc2tpbGxDcmVkaXRzXCIgY2xhc3M9XCJwb2xpY3ktc2xpZGVyXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjEwMFwiIHN0ZXA9XCIxXCIgZGF0YS1wb2xpY3k9XCJza2lsbENyZWRpdHNcIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1zdWJcIj48c3Bhbj5Qb3J0YWJsZSBiZW5lZml0czwvc3Bhbj48c3Bhbj5TYWZldHkgTmV0PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1jb250cm9sXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LXRvcFwiPlxuICAgICAgICAgICAgICA8bGFiZWwgY2xhc3M9XCJwb2xpY3ktbGFiZWxcIiBmb3I9XCJzbC1jYXJlQ3JhZnRJbmNlbnRpdmVzXCI+Q2FyZSAmIENyYWZ0IEdyb3d0aDwvbGFiZWw+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9saWN5LXZhbFwiIGRhdGEtdmFsPVwiY2FyZUNyYWZ0SW5jZW50aXZlc1wiPjQ1JTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGlucHV0IGlkPVwic2wtY2FyZUNyYWZ0SW5jZW50aXZlc1wiIGNsYXNzPVwicG9saWN5LXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiBzdGVwPVwiMVwiIGRhdGEtcG9saWN5PVwiY2FyZUNyYWZ0SW5jZW50aXZlc1wiIC8+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LXN1YlwiPjxzcGFuPkh1bWFuLWNlbnRlcmVkIGpvYnM8L3NwYW4+PHNwYW4+Sm9iIENyZWF0aW9uPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhbnQtZG9ja1wiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ3JhbnRcIiBkYXRhLWFjdGlvbj1cImdyYW50XCIgZGF0YS1yZWY9XCJidG5HcmFudFwiPkVtZXJnZW5jeSBHcmFudDwvYnV0dG9uPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFudC1tZXRhXCIgZGF0YS1yZWY9XCJncmFudE1ldGFcIj5Db3N0OiAyNCBCdWRnZXQgXHUyMDIyIFJlYWR5PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9mb290ZXI+XG5cbiAgICAgIDxkaXYgZGF0YS1yZWY9XCJ0aXRsZUhvc3RcIj48L2Rpdj5cbiAgICAgIDxkaXYgZGF0YS1yZWY9XCJtb2RhbEhvc3RcIj48L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gQmluZCByZWZzXG4gICAgY29uc3QgcSA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KHNlbDogc3RyaW5nKSA9PiB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcihzZWwpIGFzIFQ7XG4gICAgdGhpcy5lbEh1ZFRvcCA9IHEoJy5odWQtdG9wJyk7XG4gICAgdGhpcy5lbEh1ZE1pZCA9IHEoJy5odWQtbWlkJyk7XG4gICAgdGhpcy5lbEh1ZEJvdHRvbSA9IHEoJy5odWQtYm90dG9tJyk7XG4gICAgdGhpcy5lbFRpdGxlSG9zdCA9IHEoJ1tkYXRhLXJlZj1cInRpdGxlSG9zdFwiXScpO1xuICAgIHRoaXMuZWxNb2RhbEhvc3QgPSBxKCdbZGF0YS1yZWY9XCJtb2RhbEhvc3RcIl0nKTtcblxuICAgIHRoaXMuZWxRdWFydGVyTGFiZWwgPSBxKCdbZGF0YS1yZWY9XCJxdWFydGVyTGFiZWxcIl0nKTtcbiAgICB0aGlzLmVsUXVhcnRlclN1YiA9IHEoJ1tkYXRhLXJlZj1cInF1YXJ0ZXJTdWJcIl0nKTtcbiAgICB0aGlzLmVsUXVhcnRlclByb2dyZXNzID0gcSgnW2RhdGEtcmVmPVwicXVhcnRlclByb2dyZXNzXCJdJyk7XG4gICAgdGhpcy5lbEJ0blBhdXNlID0gcSgnW2RhdGEtYWN0aW9uPVwicGF1c2VcIl0nKTtcbiAgICB0aGlzLmVsQnRuU3BlZWQgPSBxKCdbZGF0YS1hY3Rpb249XCJzcGVlZFwiXScpO1xuICAgIHRoaXMuZWxCdG5NdXRlID0gcSgnW2RhdGEtYWN0aW9uPVwibXV0ZVwiXScpO1xuXG4gICAgdGhpcy5lbFZhbExpdmluZyA9IHEoJ1tkYXRhLXJlZj1cInZhbExpdmluZ1wiXScpO1xuICAgIHRoaXMuZWxCYXJMaXZpbmcgPSBxKCdbZGF0YS1yZWY9XCJiYXJMaXZpbmdcIl0nKTtcbiAgICB0aGlzLmVsRGVsdGFMaXZpbmcgPSBxKCdbZGF0YS1yZWY9XCJkZWx0YUxpdmluZ1wiXScpO1xuICAgIHRoaXMuZWxDYXJkTGl2aW5nID0gcSgnW2RhdGEtcmVmPVwiY2FyZExpdmluZ1wiXScpO1xuXG4gICAgdGhpcy5lbFZhbEJ1ZGdldCA9IHEoJ1tkYXRhLXJlZj1cInZhbEJ1ZGdldFwiXScpO1xuICAgIHRoaXMuZWxCYXJCdWRnZXQgPSBxKCdbZGF0YS1yZWY9XCJiYXJCdWRnZXRcIl0nKTtcbiAgICB0aGlzLmVsRGVsdGFCdWRnZXQgPSBxKCdbZGF0YS1yZWY9XCJkZWx0YUJ1ZGdldFwiXScpO1xuXG4gICAgdGhpcy5lbFZhbFJlYWR5ID0gcSgnW2RhdGEtcmVmPVwidmFsUmVhZHlcIl0nKTtcbiAgICB0aGlzLmVsQmFyUmVhZHkgPSBxKCdbZGF0YS1yZWY9XCJiYXJSZWFkeVwiXScpO1xuICAgIHRoaXMuZWxEZWx0YVJlYWR5ID0gcSgnW2RhdGEtcmVmPVwiZGVsdGFSZWFkeVwiXScpO1xuXG4gICAgdGhpcy5lbFZhbEluZXEgPSBxKCdbZGF0YS1yZWY9XCJ2YWxJbmVxXCJdJyk7XG4gICAgdGhpcy5lbEJhckluZXEgPSBxKCdbZGF0YS1yZWY9XCJiYXJJbmVxXCJdJyk7XG4gICAgdGhpcy5lbERlbHRhSW5lcSA9IHEoJ1tkYXRhLXJlZj1cImRlbHRhSW5lcVwiXScpO1xuICAgIHRoaXMuZWxDYXJkSW5lcSA9IHEoJ1tkYXRhLXJlZj1cImNhcmRJbmVxXCJdJyk7XG5cbiAgICB0aGlzLmVsRXZlbnRCYW5uZXIgPSBxKCdbZGF0YS1yZWY9XCJldmVudEJhbm5lclwiXScpO1xuICAgIHRoaXMuZWxTZWN0b3JQb3BvdmVyID0gcSgnW2RhdGEtcmVmPVwic2VjdG9yUG9wb3ZlclwiXScpO1xuICAgIHRoaXMuZWxCdG5HcmFudCA9IHEoJ1tkYXRhLXJlZj1cImJ0bkdyYW50XCJdJyk7XG4gICAgdGhpcy5lbEdyYW50TWV0YSA9IHEoJ1tkYXRhLXJlZj1cImdyYW50TWV0YVwiXScpO1xuICAgIHRoaXMuZWxDZXJ0UGlwcyA9IHEoJ1tkYXRhLXJlZj1cImNlcnRQaXBzXCJdJyk7XG5cbiAgICAvLyBCaW5kIHNsaWRlcnNcbiAgICBjb25zdCBwb2xpY3lLZXlzOiBBcnJheTxrZXlvZiBQb2xpY3lTZXR0aW5ncz4gPSBbXG4gICAgICAnZGl2aWRlbmRUYXgnLFxuICAgICAgJ3Jlc2tpbGxpbmdGdW5kaW5nJyxcbiAgICAgICdza2lsbENyZWRpdHMnLFxuICAgICAgJ2NhcmVDcmFmdEluY2VudGl2ZXMnLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBrZXkgb2YgcG9saWN5S2V5cykge1xuICAgICAgY29uc3QgaW5wdXQgPSBxPEhUTUxJbnB1dEVsZW1lbnQ+KGBbZGF0YS1wb2xpY3k9XCIke2tleX1cIl1gKTtcbiAgICAgIGNvbnN0IHZhbEVsID0gcTxIVE1MRWxlbWVudD4oYFtkYXRhLXZhbD1cIiR7a2V5fVwiXWApO1xuICAgICAgdGhpcy5zbGlkZXJJbnB1dHNba2V5XSA9IGlucHV0O1xuICAgICAgdGhpcy5zbGlkZXJWYWxFbHNba2V5XSA9IHZhbEVsO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgICAgICB0aGlzLnNpbS5zZXRQb2xpY3koa2V5LCBOdW1iZXIoaW5wdXQudmFsdWUpKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJpbmQgYnV0dG9uIGNsaWNrc1xuICAgIHRoaXMuZWxCdG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVTcGVlZCgpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlSWNvbigpO1xuICAgIH0pO1xuICAgIHEoJ1tkYXRhLWFjdGlvbj1cImdsb3NzYXJ5XCJdJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBxKCdbZGF0YS1hY3Rpb249XCJyZXN0YXJ0XCJdJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5HcmFudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJFbWVyZ2VuY3lHcmFudCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2tpbmcgYW55IHRvcCBtZXRyaWMgY2FyZCBvcGVucyB0aGUgRWNvbiBHbG9zc2FyeSBmb3IgYXBwcm9hY2hhYmxlIEstMTIgbGVhcm5pbmdcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWdsb3NzYXJ5XScpLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkodHJ1ZSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5NdXRlLmlubmVySFRNTCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpXG4gICAgICA/IGA8c3ZnIHdpZHRoPVwiMTZcIiBoZWlnaHQ9XCIxNlwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIi8+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCIvPjwvc3ZnPmBcbiAgICAgIDogYDxzdmcgd2lkdGg9XCIxNlwiIGhlaWdodD1cIjE2XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCIvPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCIvPjwvc3ZnPmA7XG4gIH1cblxuICBwdWJsaWMgc3luYygpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG5cbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIGNvbnN0IHNob3dIdWQgPSBzLnNjcmVlbiAhPT0gJ3RpdGxlJztcbiAgICB0aGlzLmVsSHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmVsSHVkTWlkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmVsSHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcblxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKHRoaXMubGFzdFNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnJlbmRlclRpdGxlT3ZlcmxheShzKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMubGFzdFNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5lbFRpdGxlSG9zdC5pbm5lckhUTUwgPSAnJztcbiAgICB9XG4gICAgdGhpcy5sYXN0U2NyZWVuID0gcy5zY3JlZW47XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSBIVUQgdmFsdWVzXG4gICAgY29uc3QgeWVhciA9IE1hdGguZmxvb3IoKHMucXVhcnRlciAtIDEpIC8gNCkgKyAxO1xuICAgIGNvbnN0IHFJblllYXIgPSAoKHMucXVhcnRlciAtIDEpICUgNCkgKyAxO1xuICAgIHRoaXMuZWxRdWFydGVyTGFiZWwudGV4dENvbnRlbnQgPSBgWSR7eWVhcn0gUSR7cUluWWVhcn1gO1xuICAgIHRoaXMuZWxRdWFydGVyU3ViLnRleHRDb250ZW50ID0gYFF1YXJ0ZXIgJHtzLnF1YXJ0ZXJ9IC8gJHtzLm1heFF1YXJ0ZXJzfWA7XG4gICAgdGhpcy5lbFF1YXJ0ZXJQcm9ncmVzcy5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocy5xdWFydGVyUHJvZ3Jlc3MgKiAxMDApfSVgO1xuXG4gICAgdGhpcy5lbEJ0blBhdXNlLnRleHRDb250ZW50ID0gcy5wYXVzZWQgPyAnXHUyNUI2JyA6ICdcdTIzRjgnO1xuICAgIHRoaXMuZWxCdG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzLnBhdXNlZCk7XG4gICAgdGhpcy5lbEJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7cy5zcGVlZH14YDtcbiAgICB0aGlzLmVsQnRuU3BlZWQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcy5zcGVlZCA9PT0gMik7XG4gICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcblxuICAgIC8vIExpdmluZyBTdGFuZGFyZHNcbiAgICBjb25zdCBsaXZpbmcgPSBNYXRoLnJvdW5kKHMubGl2aW5nU3RhbmRhcmRzKTtcbiAgICB0aGlzLmVsVmFsTGl2aW5nLnRleHRDb250ZW50ID0gYCR7bGl2aW5nfWA7XG4gICAgdGhpcy5lbEJhckxpdmluZy5zdHlsZS53aWR0aCA9IGAke2xpdmluZ30lYDtcbiAgICBjb25zdCBsRGVsdGEgPSBzLmxpdmluZ1N0YW5kYXJkc0RlbHRhO1xuICAgIHRoaXMuZWxEZWx0YUxpdmluZy50ZXh0Q29udGVudCA9XG4gICAgICBsRGVsdGEgPiAwLjM1ID8gYFx1MjVCMiBSaXNpbmcgKCske2xEZWx0YS50b0ZpeGVkKDEpfS9RKWAgOiBsRGVsdGEgPCAtMC4zNSA/IGBcdTI1QkMgRmFsbGluZyAoJHtsRGVsdGEudG9GaXhlZCgxKX0vUSlgIDogJ1x1MjAyMiBTdGVhZHknO1xuICAgIHRoaXMuZWxEZWx0YUxpdmluZy5zdHlsZS5jb2xvciA9IGxEZWx0YSA+IDAuMzUgPyAnIzRhZGU4MCcgOiBsRGVsdGEgPCAtMC4zNSA/ICcjZmI3MTg1JyA6ICcjOTRhM2I4JztcbiAgICB0aGlzLmVsQ2FyZExpdmluZy5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgbGl2aW5nIDwgNDIpO1xuXG4gICAgLy8gQnVkZ2V0XG4gICAgY29uc3QgYnVkID0gTWF0aC5yb3VuZChzLnByb2R1Y3Rpdml0eURpdmlkZW5kKTtcbiAgICB0aGlzLmVsVmFsQnVkZ2V0LnRleHRDb250ZW50ID0gYCR7YnVkfWA7XG4gICAgdGhpcy5lbEJhckJ1ZGdldC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKGJ1ZCAvIDE1MCkgKiAxMDApfSVgO1xuICAgIGNvbnN0IHNpZ24gPSBzLm5ldEJ1ZGdldFBlclF1YXJ0ZXIgPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMuZWxEZWx0YUJ1ZGdldC50ZXh0Q29udGVudCA9IGAke3NpZ259JHtzLm5ldEJ1ZGdldFBlclF1YXJ0ZXIudG9GaXhlZCgxKX0gLyBRYDtcbiAgICB0aGlzLmVsRGVsdGFCdWRnZXQuc3R5bGUuY29sb3IgPSBzLm5ldEJ1ZGdldFBlclF1YXJ0ZXIgPj0gMCA/ICcjZmNkMzRkJyA6ICcjZmI3MTg1JztcblxuICAgIC8vIFJlYWRpbmVzc1xuICAgIGNvbnN0IHJlYWR5ID0gTWF0aC5yb3VuZChzLndvcmtmb3JjZVJlYWRpbmVzcyk7XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IHMubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLmxlbmd0aDtcbiAgICB0aGlzLmVsVmFsUmVhZHkudGV4dENvbnRlbnQgPSBgJHtyZWFkeX0lYDtcbiAgICB0aGlzLmVsQmFyUmVhZHkuc3R5bGUud2lkdGggPSBgJHtyZWFkeX0lYDtcbiAgICB0aGlzLmVsRGVsdGFSZWFkeS50ZXh0Q29udGVudCA9IGAke3VubG9ja2VkQ291bnR9LzMgQ2VydCBNaWxlc3RvbmVzYDtcblxuICAgIC8vIEluZXF1YWxpdHlcbiAgICBjb25zdCBpbmVxID0gTWF0aC5yb3VuZChzLmluZXF1YWxpdHlJbmRleCk7XG4gICAgdGhpcy5lbFZhbEluZXEudGV4dENvbnRlbnQgPSBgJHtpbmVxfWA7XG4gICAgdGhpcy5lbEJhckluZXEuc3R5bGUud2lkdGggPSBgJHtpbmVxfSVgO1xuICAgIHRoaXMuZWxCYXJJbmVxLnN0eWxlLmJhY2tncm91bmQgPSBpbmVxID4gNTYgPyAndmFyKC0tY29yYWwpJyA6IGluZXEgPCAzNiA/ICd2YXIoLS1lbWVyYWxkKScgOiAndmFyKC0tdmlvbGV0KSc7XG4gICAgdGhpcy5lbFZhbEluZXEuc3R5bGUuY29sb3IgPSBpbmVxID4gNTYgPyAndmFyKC0tY29yYWwpJyA6IGluZXEgPCAzNiA/ICd2YXIoLS1lbWVyYWxkKScgOiAndmFyKC0tdmlvbGV0KSc7XG4gICAgdGhpcy5lbERlbHRhSW5lcS50ZXh0Q29udGVudCA9IGluZXEgPiA1NiA/ICdIaWdoIGNvbmNlbnRyYXRpb24hJyA6IGluZXEgPCAzNiA/ICdCcm9hZGx5IHNoYXJlZCEnIDogJ0JhbGFuY2VkJztcbiAgICB0aGlzLmVsQ2FyZEluZXEuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIGluZXEgPiA1Nik7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgKE9iamVjdC5rZXlzKHMucG9saWNpZXMpIGFzIEFycmF5PGtleW9mIFBvbGljeVNldHRpbmdzPikuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgY29uc3QgaW5wID0gdGhpcy5zbGlkZXJJbnB1dHNba107XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLnNsaWRlclZhbEVsc1trXTtcbiAgICAgIGlmIChpbnAgJiYgTnVtYmVyKGlucC52YWx1ZSkgIT09IHMucG9saWNpZXNba10pIHtcbiAgICAgICAgaW5wLnZhbHVlID0gU3RyaW5nKHMucG9saWNpZXNba10pO1xuICAgICAgfVxuICAgICAgaWYgKHZhbCkge1xuICAgICAgICB2YWwudGV4dENvbnRlbnQgPSBgJHtzLnBvbGljaWVzW2tdfSVgO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2VydGlmaWNhdGlvbiBNaWxlc3RvbmUgUGlwc1xuICAgIGxldCBwcmV2UmVxID0gMDtcbiAgICB0aGlzLmVsQ2VydFBpcHMuaW5uZXJIVE1MID0gcy5taWxlc3RvbmVzXG4gICAgICAubWFwKChtKSA9PiB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBtLnJlcXVpcmVkUG9pbnRzIC0gcHJldlJlcTtcbiAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoKHMuY2VydGlmaWNhdGlvblBvaW50cyAtIHByZXZSZXEpIC8gc3BhbikgKiAxMDApKTtcbiAgICAgICAgcHJldlJlcSA9IG0ucmVxdWlyZWRQb2ludHM7XG4gICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImNlcnQtcGlwICR7bS51bmxvY2tlZCA/ICd1bmxvY2tlZCcgOiAnJ31cIiB0aXRsZT1cIlRpZXIgJHttLnRpZXJ9OiAke20udGl0bGV9ICgke20uYm9udXNTdW1tYXJ5fSlcIj48ZGl2IGNsYXNzPVwiY2VydC1waXAtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JVwiPjwvZGl2PjwvZGl2PmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgLy8gRW1lcmdlbmN5IEdyYW50IGJ1dHRvblxuICAgIGNvbnN0IGNhbkdyYW50ID0gdGhpcy5zaW0uY2FuRGVwbG95RW1lcmdlbmN5R3JhbnQoKTtcbiAgICB0aGlzLmVsQnRuR3JhbnQuZGlzYWJsZWQgPSAhY2FuR3JhbnQ7XG4gICAgdGhpcy5lbEJ0bkdyYW50LmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIGNhbkdyYW50ICYmIHMuYWN0aXZlRXZlbnQgIT09IG51bGwgJiYgIXMuYWN0aXZlRXZlbnQuZ3JhbnRNaXRpZ2F0ZWQpO1xuICAgIGlmIChzLmVtZXJnZW5jeUdyYW50Q29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmVsR3JhbnRNZXRhLnRleHRDb250ZW50ID0gYFJlY2hhcmdpbmcgKCR7cy5lbWVyZ2VuY3lHcmFudENvb2xkb3dufVEpYDtcbiAgICB9IGVsc2UgaWYgKHMucHJvZHVjdGl2aXR5RGl2aWRlbmQgPCBzLmVtZXJnZW5jeUdyYW50Q29zdCkge1xuICAgICAgdGhpcy5lbEdyYW50TWV0YS50ZXh0Q29udGVudCA9IGBOZWVkICR7cy5lbWVyZ2VuY3lHcmFudENvc3R9IEJ1ZGdldGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxHcmFudE1ldGEudGV4dENvbnRlbnQgPSBgQ29zdDogJHtzLmVtZXJnZW5jeUdyYW50Q29zdH0gQnVkZ2V0IFx1MjAyMiBSZWFkeWA7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIERpc3J1cHRpb24gQmFubmVyXG4gICAgaWYgKHMuYWN0aXZlRXZlbnQgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgZXYgPSBzLmFjdGl2ZUV2ZW50O1xuICAgICAgdGhpcy5lbEV2ZW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbEV2ZW50QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ21pdGlnYXRlZCcsIGV2LmdyYW50TWl0aWdhdGVkKTtcbiAgICAgIHRoaXMuZWxFdmVudEJhbm5lci5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZXZlbnQtdGFnXCI+JHtldi5ncmFudE1pdGlnYXRlZCA/ICdHUkFOVCBBQ1RJVkUnIDogJ0FJIFNVUkdFIEFMRVJUJ30gXHUyMDIyICR7ZXYucmVtYWluaW5nUXVhcnRlcnN9UTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2ZW50LXRleHRcIj5cbiAgICAgICAgICA8c3Ryb25nPiR7ZXYudGl0bGV9Ojwvc3Ryb25nPiAke2V2LmRlc2NyaXB0aW9ufVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxFdmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBTZWxlY3RlZCBTZWN0b3IgUG9wb3ZlclxuICAgIGlmIChzLnNlbGVjdGVkU2VjdG9ySWQgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3Qgc2VjID0gcy5zZWN0b3JzLmZpbmQoKHgpID0+IHguaWQgPT09IHMuc2VsZWN0ZWRTZWN0b3JJZCk7XG4gICAgICBpZiAoc2VjKSB7XG4gICAgICAgIHRoaXMuZWxTZWN0b3JQb3BvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmVsU2VjdG9yUG9wb3Zlci5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci1wb3BvdmVyLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VjdG9yLXBvcG92ZXItdGl0bGVcIiBzdHlsZT1cImNvbG9yOiR7c2VjLmdsb3dDb2xvcn1cIj4ke3NlYy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzZWN0b3ItcG9wb3Zlci1jbG9zZVwiIGRhdGEtY2xvc2Utc2VjdG9yPVwiMVwiIGFyaWEtbGFiZWw9XCJDbG9zZVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXY+JHtzZWMuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4OyBjb2xvcjojZmRlNjhhOyBmb250LXNpemU6MTEuNXB4O1wiPjxzdHJvbmc+Um9sZXM6PC9zdHJvbmc+ICR7c2VjLnJlYWxXb3JsZEV4YW1wbGVzfTwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDsgZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsgZm9udC1mYW1pbHk6dmFyKC0tZm9udC1kaXNwbGF5KTsgZm9udC1zaXplOjEycHg7XCI+XG4gICAgICAgICAgICA8c3Bhbj5BSSBQcmVzc3VyZTogJHtNYXRoLnJvdW5kKHNlYy5hdXRvbWF0aW9uUHJlc3N1cmUpfSU8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5TdGFiaWxpdHk6ICR7TWF0aC5yb3VuZChzZWMuc3RhYmlsaXR5KX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGNvbnN0IGNsb3NlQnRuID0gdGhpcy5lbFNlY3RvclBvcG92ZXIucXVlcnlTZWxlY3RvcignW2RhdGEtY2xvc2Utc2VjdG9yXScpO1xuICAgICAgICBjbG9zZUJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RTZWN0b3IobnVsbCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU2VjdG9yUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBNb2RhbHMgKEdsb3NzYXJ5ID4gUmVwb3J0IENhcmQgPiBDb25jZXB0IFBvcC11cCA+IFR1dG9yaWFsIFdpemFyZClcbiAgICB0aGlzLnN5bmNNb2RhbHMocyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlT3ZlcmxheShzOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmVsVGl0bGVIb3N0LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPkNpdmljLUVjb25vbXkgRnV0dXJlIG9mIFdvcmsgU2ltdWxhdG9yPC9kaXY+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPldPUktGT1JDRSBIT1JJWk9OPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLWRlc2NcIj5cbiAgICAgICAgICAgIEFJIGlzIHRyYW5zZm9ybWluZyBjb2duaXRpdmUgYW5kIGNyZWF0aXZlIHdvcmsgZmFzdGVyIHRoYW4gYW55IHBhc3QgcmV2b2x1dGlvbi5cbiAgICAgICAgICAgIFN0ZWVyIG5hdGlvbmFsIHBvbGljaWVzIG92ZXIgMTIgUXVhcnRlcnMgc28gcHJvZHVjdGl2aXR5IGxpZnRzIGV2ZXJ5b25lXHUyMDE0bm90IGp1c3QgYSBmZXcuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj48c3Ryb25nPlJlc2tpbGwgJiBDZXJ0aWZ5PC9zdHJvbmc+VW5sb2NrIDMgc2tpbGwgdGllcnM8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItY2hpcFwiPjxzdHJvbmc+UG9ydGFibGUgQmVuZWZpdHM8L3N0cm9uZz5Vbml2ZXJzYWwgU2tpbGwgQ3JlZGl0czwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwXCI+PHN0cm9uZz5IdW1hbi1DZW50ZXJlZDwvc3Ryb25nPkdyb3cgY2FyZSAmIGNyYWZ0IGpvYnM8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS10aXRsZS1zdGFydD1cInR1dG9yaWFsXCI+U3RhcnQgR3VpZGVkIFRvdXI8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgZGF0YS10aXRsZS1zdGFydD1cInF1aWNrXCI+UXVpY2sgUGxheTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7cy5oaWdoU2NvcmUgPiA2MjAgPyBgPGRpdiBjbGFzcz1cImJlc3Qtc2NvcmUtcGlsbFwiPkJlc3QgQ2l2aWMgU2NvcmU6ICR7cy5oaWdoU2NvcmV9PC9kaXY+YCA6ICcnfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmVsVGl0bGVIb3N0LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXRpdGxlLXN0YXJ0PVwidHV0b3JpYWxcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxUaXRsZUhvc3QucXVlcnlTZWxlY3RvcignW2RhdGEtdGl0bGUtc3RhcnQ9XCJxdWlja1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU3BvdGxpZ2h0cygpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbCgnLnR1dG9yaWFsLXNwb3RsaWdodCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1zcG90bGlnaHQnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFscyhzOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBsZXQgbW9kYWxLZXkgPSAnbm9uZSc7XG4gICAgaWYgKHMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBtb2RhbEtleSA9ICdnYW1lb3Zlcic7XG4gICAgfSBlbHNlIGlmIChzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgbW9kYWxLZXkgPSAnZ2xvc3NhcnknO1xuICAgIH0gZWxzZSBpZiAocy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICBtb2RhbEtleSA9IGBjb25jZXB0OiR7cy5hY3RpdmVDb25jZXB0LmlkfWA7XG4gICAgfSBlbHNlIGlmIChzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHMudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgIG1vZGFsS2V5ID0gYHR1dG9yaWFsOiR7cy50dXRvcmlhbFN0ZXB9YDtcbiAgICB9XG5cbiAgICBpZiAobW9kYWxLZXkgPT09IHRoaXMubGFzdE1vZGFsS2V5KSByZXR1cm47XG4gICAgdGhpcy5sYXN0TW9kYWxLZXkgPSBtb2RhbEtleTtcbiAgICB0aGlzLmNsZWFyU3BvdGxpZ2h0cygpO1xuXG4gICAgaWYgKG1vZGFsS2V5ID09PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuZWxNb2RhbEhvc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG1vZGFsS2V5ID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHMubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLmxlbmd0aDtcbiAgICAgIHRoaXMuZWxNb2RhbEhvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsb2cta2lja2VyXCI+RW5kLW9mLVRlcm0gQ2l2aWMgUmVwb3J0IENhcmQ8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtZ3JhZGUtcm93XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJncmFkZS1iYWRnZVwiPiR7cy5vdXRjb21lR3JhZGV9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGgyIGNsYXNzPVwiZGlhbG9nLXRpdGxlXCI+JHtzLm91dGNvbWVIZWFkbGluZX08L2gyPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwiZGlhbG9nLWJvZHlcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MFwiPiR7cy5vdXRjb21lU3VtbWFyeX08L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRzXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPkJyb2FkIExpdmluZyBTdGFuZGFyZHM8c3Ryb25nPiR7TWF0aC5yb3VuZChzLmxpdmluZ1N0YW5kYXJkcyl9IC8gMTAwPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPldvcmtmb3JjZSBSZWFkaW5lc3M8c3Ryb25nPiR7TWF0aC5yb3VuZChzLndvcmtmb3JjZVJlYWRpbmVzcyl9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5JbmVxdWFsaXR5IEluZGV4PHN0cm9uZz4ke01hdGgucm91bmQocy5pbmVxdWFsaXR5SW5kZXgpfSAoTG93ZXIgaXMgYmV0dGVyKTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5DaXZpYyBTY29yZSAvIEJlc3Q8c3Ryb25nPiR7cy5zY29yZX0gLyAke3MuaGlnaFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWNhbGxvdXRcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5NaWxlc3RvbmVzIFVubG9ja2VkICgke3VubG9ja2VkfS8zKSBcdTIwMjIgUmVhbC1Xb3JsZCBMZXNzb246PC9zdHJvbmc+ICR7cy5vdXRjb21lVGlwfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWZvb3RlclwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtbW9kYWwtYWN0aW9uPVwiZ2xvc3NhcnlcIj5SZXZpZXcgRWNvbiBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLW1vZGFsLWFjdGlvbj1cInBsYXktYWdhaW5cIj5SdW4gTmV3IFRlcm08L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsTW9kYWxIb3N0LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLW1vZGFsLWFjdGlvbj1cInBsYXktYWdhaW5cIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbE1vZGFsSG9zdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1tb2RhbC1hY3Rpb249XCJnbG9zc2FyeVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAobW9kYWxLZXkgPT09ICdnbG9zc2FyeScpIHtcbiAgICAgIHRoaXMuZWxNb2RhbEhvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWNhcmQgZ2xvc3NhcnktY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1raWNrZXJcIj5LXHUyMDEzMTIgUGxhaW4tTGFuZ3VhZ2UgUmVmZXJlbmNlPC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJkaWFsb2ctdGl0bGVcIj5GdXR1cmUgb2YgV29yayBcdTIwMTQgRWNvbiBHbG9zc2FyeTwvaDI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPlxuICAgICAgICAgICAgICAke0dMT1NTQVJZX0VOVFJJRVMubWFwKFxuICAgICAgICAgICAgICAgIChnKSA9PiBgXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtnLnRlcm19PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLmRlZmluaXRpb259PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZXhcIj4ke2cucmVhbFdvcmxkRXhhbXBsZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgYCxcbiAgICAgICAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6dmFyKC0tdGV4dC1tdXRlZClcIj5TaW11bGF0aW9uIGlzIHBhdXNlZCB3aGlsZSByZWFkaW5nLjwvc3Bhbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1tb2RhbC1hY3Rpb249XCJjbG9zZS1nbG9zc2FyeVwiPkJhY2sgdG8gRGFzaGJvYXJkPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5lbE1vZGFsSG9zdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1tb2RhbC1hY3Rpb249XCJjbG9zZS1nbG9zc2FyeVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlR2xvc3NhcnkoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG1vZGFsS2V5LnN0YXJ0c1dpdGgoJ2NvbmNlcHQ6JykgJiYgcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICBjb25zdCBjID0gcy5hY3RpdmVDb25jZXB0O1xuICAgICAgdGhpcy5lbE1vZGFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsb2ctY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1tZW50b3Itcm93XCI+XG4gICAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJtZW50b3ItYXZhdGFyXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYWR2aXNvcl9wb3J0cmFpdC5wbmdcIiBhbHQ9XCJNZW50b3IgTWF5YVwiIC8+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1raWNrZXJcIj4ke2Mua2lja2VyfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxoMiBjbGFzcz1cImRpYWxvZy10aXRsZVwiPiR7Yy50aXRsZX08L2gyPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwiZGlhbG9nLWJvZHlcIj4ke2MuYm9keX08L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWNhbGxvdXRcIj4ke2MuY2FsbG91dH08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsb2ctZm9vdGVyXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgZGF0YS1tb2RhbC1hY3Rpb249XCJnbG9zc2FyeVwiPk9wZW4gR2xvc3Nhcnk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1tb2RhbC1hY3Rpb249XCJkaXNtaXNzLWNvbmNlcHRcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5lbE1vZGFsSG9zdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1tb2RhbC1hY3Rpb249XCJkaXNtaXNzLWNvbmNlcHRcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxNb2RhbEhvc3QucXVlcnlTZWxlY3RvcignW2RhdGEtbW9kYWwtYWN0aW9uPVwiZ2xvc3NhcnlcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZUdsb3NzYXJ5KHRydWUpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG1vZGFsS2V5LnN0YXJ0c1dpdGgoJ3R1dG9yaWFsOicpKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbcy50dXRvcmlhbFN0ZXBdO1xuICAgICAgaWYgKCFzdGVwKSByZXR1cm47XG4gICAgICBpZiAoc3RlcC5zcG90bGlnaHRTZWxlY3Rvcikge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcihzdGVwLnNwb3RsaWdodFNlbGVjdG9yKTtcbiAgICAgICAgdGFyZ2V0Py5jbGFzc0xpc3QuYWRkKCd0dXRvcmlhbC1zcG90bGlnaHQnKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGlzTGFzdCA9IHMudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgICAgdGhpcy5lbE1vZGFsSG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcCB0dXRvcmlhbC1tb2RlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLW1lbnRvci1yb3dcIj5cbiAgICAgICAgICAgICAgPGltZyBjbGFzcz1cIm1lbnRvci1hdmF0YXJcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9hZHZpc29yX3BvcnRyYWl0LnBuZ1wiIGFsdD1cIk1lbnRvciBNYXlhXCIgLz5cbiAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbG9nLWtpY2tlclwiPiR7c3RlcC5raWNrZXJ9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGgyIGNsYXNzPVwiZGlhbG9nLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvaDI+XG4gICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJkaWFsb2ctYm9keVwiPiR7c3RlcC5ib2R5fTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsb2ctY2FsbG91dFwiPiR7c3RlcC5jYWxsb3V0fTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWxvZy1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPlxuICAgICAgICAgICAgICAgICR7VFVUT1JJQUxfU1RFUFMubWFwKChfLCBpZHgpID0+IGA8c3BhbiBjbGFzcz1cInN0ZXAtZG90ICR7aWR4ID09PSBzLnR1dG9yaWFsU3RlcCA/ICdhY3RpdmUnIDogJyd9XCI+PC9zcGFuPmApLmpvaW4oJycpfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjhweDtcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtbW9kYWwtYWN0aW9uPVwic2tpcC10dXRcIj5Ta2lwIFRvdXI8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLW1vZGFsLWFjdGlvbj1cIm5leHQtdHV0XCI+JHtpc0xhc3QgPyAnU3RhcnQgUXVhcnRlciAxIScgOiAnTmV4dCBcdTIxOTInfTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsTW9kYWxIb3N0LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLW1vZGFsLWFjdGlvbj1cIm5leHQtdHV0XCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVsTW9kYWxIb3N0LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLW1vZGFsLWFjdGlvbj1cInNraXAtdHV0XCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRGFzaGJvYXJkQ2FudmFzIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBFY29ub215U2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgUG9saWN5U2V0dGluZ3MsIFNlY3RvcklkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBEYXNoYm9hcmRVSSB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgZmlyc3QgY2FudmFzIGRyYXdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZ3JhY2VmdWxseSBpZiBmb250IGxvYWRpbmcgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMgfHwgIXVpUm9vdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZ2FtZS1jYW52YXMgb3IgI3VpLXJvb3QgZWxlbWVudHMnKTtcbiAgfVxuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBoaWdoIHNjb3JlIGNsZWFubHkgdmlhIFBpbGxvd2ZvcnQgcGxhdGZvcm0gc3RvcmFnZVxuICBjb25zdCBzYXZlZEhpZ2ggPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPignaGlnaF9zY29yZScsIDApO1xuICBjb25zdCB2YWxpZEhpZ2ggPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRIaWdoKSA/IHNhdmVkSGlnaCA6IDA7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEVjb25vbXlTaW0odmFsaWRIaWdoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IERhc2hib2FyZENhbnZhcyhjYW52YXMsIChzZWN0b3JJZCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgc2ltLnNlbGVjdFNlY3RvcihzZWN0b3JJZCk7XG4gIH0pO1xuXG4gIC8vIFByZWxvYWQgaW1hZ2VzICYgYXVkaW8gY29uY3VycmVudGx5XG4gIGNvbnN0IGljb25NYXAgPSBzaW0uc3RhdGUuc2VjdG9ycy5yZWR1Y2UoKGFjYywgcykgPT4ge1xuICAgIGFjY1tzLmlkXSA9IHMuaWNvblBhdGg7XG4gICAgcmV0dXJuIGFjYztcbiAgfSwge30gYXMgUmVjb3JkPFNlY3RvcklkLCBzdHJpbmc+KTtcblxuICB2b2lkIFByb21pc2UuYWxsKFtyZW5kZXJlci5wcmVsb2FkSW1hZ2VzKGljb25NYXApLCBhdWRpby5wcmVsb2FkKCldKTtcblxuICBjb25zdCB1aSA9IG5ldyBEYXNoYm9hcmRVSSh1aVJvb3QsIHNpbSwgYXVkaW8pO1xuXG4gIC8vIENvbm5lY3Qgc2ltdWxhdGlvbiBldmVudHMgdG8gYXVkaW8gJiBVSSB1cGRhdGVzXG4gIHNpbS5vbignY2hhbmdlJywgKCkgPT4gdWkuc3luYygpKTtcbiAgc2ltLm9uKCdxdWFydGVyJywgKCkgPT4gYXVkaW8ucGxheVF1YXJ0ZXIoKSk7XG4gIHNpbS5vbignbWlsZXN0b25lJywgKCkgPT4gYXVkaW8ucGxheU1pbGVzdG9uZSgpKTtcbiAgc2ltLm9uKCdkaXNydXB0aW9uJywgKCkgPT4gYXVkaW8ucGxheUFsZXJ0KCkpO1xuICBzaW0ub24oJ2dyYW50JywgKCkgPT4gYXVkaW8ucGxheUdyYW50KCkpO1xuICBzaW0ub24oJ2dhbWVvdmVyJywgKCkgPT4ge1xuICAgIGF1ZGlvLnBsYXlWaWN0b3J5KCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2hpZ2hfc2NvcmUnLCBzaW0uc3RhdGUuaGlnaFNjb3JlKTtcbiAgfSk7XG5cbiAgLy8gQXV0by1zYXZlIGhpZ2ggc2NvcmUgb24gdGFiIGNsb3NlIC8gcGVyaW9kaWMgaW50ZXJ2YWxzXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgaGlnaF9zY29yZTogc2ltLnN0YXRlLmhpZ2hTY29yZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcblxuICAvLyBGaXJzdC1nZXN0dXJlIGF1ZGlvIHVubG9ja1xuICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyAmJiBzaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgICBpZiAoc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSBzaW0udG9nZ2xlR2xvc3NhcnkoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZScgfHwgZS5rZXkgPT09ICdFJykge1xuICAgICAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykgc2ltLnRyaWdnZXJFbWVyZ2VuY3lHcmFudCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnICYmIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgc2ltLnN0YXRlLnNwZWVkID0gMTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicgJiYgc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzaW0uc3RhdGUuc3BlZWQgPSAyO1xuICAgICAgdWkuc3luYygpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzID0gc2ltLnN0YXRlO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHMubGl2aW5nU3RhbmRhcmRzKSksXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHF1YXJ0ZXI6IHMucXVhcnRlcixcbiAgICAgICAgICBsaXZpbmdTdGFuZGFyZHM6IE1hdGgucm91bmQocy5saXZpbmdTdGFuZGFyZHMgKiAxMCkgLyAxMCxcbiAgICAgICAgICBwcm9kdWN0aXZpdHlEaXZpZGVuZDogTWF0aC5yb3VuZChzLnByb2R1Y3Rpdml0eURpdmlkZW5kICogMTApIC8gMTAsXG4gICAgICAgICAgd29ya2ZvcmNlUmVhZGluZXNzOiBNYXRoLnJvdW5kKHMud29ya2ZvcmNlUmVhZGluZXNzICogMTApIC8gMTAsXG4gICAgICAgICAgaW5lcXVhbGl0eUluZGV4OiBNYXRoLnJvdW5kKHMuaW5lcXVhbGl0eUluZGV4ICogMTApIC8gMTAsXG4gICAgICAgICAgcGF1c2VkOiBzLnBhdXNlZCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzaW0uc2ltU2Vjb25kcyhzZWNvbmRzKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0uc3RhdGUsIDAuMDE2KTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnQoc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgIHNpbS5zdGFydE5ld0dhbWUoc2tpcFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnROZXdHYW1lKHRydWUpO1xuICAgIH0sXG4gICAgc2V0UG9saWN5KGtleToga2V5b2YgUG9saWN5U2V0dGluZ3MsIHZhbHVlOiBudW1iZXIpIHtcbiAgICAgIHNpbS5zZXRQb2xpY3koa2V5LCB2YWx1ZSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRW1lcmdlbmN5R3JhbnQoKSB7XG4gICAgICByZXR1cm4gc2ltLnRyaWdnZXJFbWVyZ2VuY3lHcmFudCgpO1xuICAgIH0sXG4gIH07XG4gIHdpbmRvdy5nYW1lID0gZ2FtZUhhbmRsZTtcblxuICAvLyBNYWluIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IG5vdztcbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbS5zdGF0ZSwgZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFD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
