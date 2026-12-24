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

  // ../tmp/pf-build-phaser-shim-mCmxhm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mCmxhm/phaser-global-shim.cjs"(exports, module) {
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
  var LabAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "cellular_harvest_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm_lab: "assets/audio/bgm_lab.mp3",
        click: "assets/audio/sfx_click.wav",
        pump: "assets/audio/sfx_pump.wav",
        sparger: "assets/audio/sfx_sparger.wav",
        algae: "assets/audio/sfx_algae.wav",
        scaffold: "assets/audio/sfx_scaffold.wav",
        hepa: "assets/audio/sfx_hepa.wav",
        alert: "assets/audio/sfx_alert.wav",
        harvest: "assets/audio/sfx_harvest.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm_lab", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      this.audio.playSfx(key, { volume: 0.65, rate, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/education.ts
  var TANK_CONFIGS = [
    {
      id: 0,
      name: "Bay 1 \xB7 50L Pilot",
      volumeLiters: 50,
      tier: "pilot",
      unlockCost: 0,
      baseYieldKg: 4,
      brothRefillCost: 110,
      basePayout: 680,
      description: "Compact starter stainless-steel bioreactor for perfecting your muscle cell recipe.",
      normX: 0.3,
      normY: 0.36
    },
    {
      id: 1,
      name: "Bay 2 \xB7 150L Scale-Up",
      volumeLiters: 150,
      tier: "pilot",
      unlockCost: 1500,
      baseYieldKg: 11,
      brothRefillCost: 160,
      basePayout: 1350,
      description: "Mid-size scale-up bioreactor that triples biomass output and drops cost per kg.",
      normX: 0.62,
      normY: 0.36
    },
    {
      id: 2,
      name: "Bay 3 \xB7 500L Commercial",
      volumeLiters: 500,
      tier: "industrial",
      unlockCost: 3400,
      baseYieldKg: 28,
      brothRefillCost: 220,
      basePayout: 2650,
      description: "Commercial stainless vat with high-volume agitators for major economy-of-scale savings.",
      normX: 0.3,
      normY: 0.72
    },
    {
      id: 3,
      name: "Bay 4 \xB7 1000L Mega-Vat",
      volumeLiters: 1e3,
      tier: "industrial",
      unlockCost: 6200,
      baseYieldKg: 55,
      brothRefillCost: 280,
      basePayout: 4400,
      description: "Flagship supermarket-scale bioreactor capable of driving cultured meat to $12/kg price parity!",
      normX: 0.62,
      normY: 0.72
    }
  ];
  var CONCEPTS = {
    welcome_bioreactor: {
      id: "welcome_bioreactor",
      tag: "Cellular Agriculture 101",
      title: "Welcome to Cellular Harvest Lab!",
      plainExplanation: "Instead of raising a whole cow for years just to eat its muscle, a bioreactor gives real animal muscle cells a warm, sterile home with food and oxygen so they multiply naturally in days.",
      realWorldConnection: "Stainless-steel bioreactors (called cultivators) work a lot like giant gleaming brewery tanks\u2014except they grow protein-rich muscle and fat cells using far less land and water."
    },
    nutrient_broth: {
      id: "nutrient_broth",
      tag: "Cell Nutrition",
      title: "Nutrient Broth & Growth Factors",
      plainExplanation: 'Nutrient broth is the liquid "smoothie" of amino acids, sugars, vitamins, and special signaling proteins called Growth Factors that tell muscle cells when to divide. Higher growth-factor settings speed up growth, but cost more!',
      realWorldConnection: "In real cultured-meat startups, growth factors were once the most expensive ingredient. Engineers use precision fermentation and smart dosing (Eco/Balanced modes) to cut broth costs by over 90%."
    },
    oxygen_perfusion: {
      id: "oxygen_perfusion",
      tag: "Respiration & Perfusion",
      title: "Oxygen Perfusion & Algae Co-Culture",
      plainExplanation: "Growing muscle cells breathe oxygen just like you do! A Micro-Sparger blasts emergency tiny oxygen bubbles into the tank, while a Photosynthetic Algae Co-Culture uses light and living green algae to supply steady, low-cost oxygen automatically.",
      realWorldConnection: "Real bioprocess engineers are testing symbiotic algae photobioreactors alongside animal cells: the muscle cells exhale CO\u2082, and the algae turn that CO\u2082 right back into fresh oxygen!"
    },
    scaffolding: {
      id: "scaffolding",
      tag: "Tissue Engineering",
      title: "Plant-Based Textured Scaffolding",
      plainExplanation: "Without a frame to hold onto, muscle cells grow into a loose liquid. Edible plant-based scaffolds\u2014like porous Soy-Protein Matrices or aligned Electrospun Cellulose Meshes\u2014give cells tiny climbing trellises so they form real, chewy meat texture.",
      realWorldConnection: "Food scientists spin plant fibers (similar to cotton candy machines at a microscopic scale!) so muscle fibers line up in parallel bundles, creating realistic burger patties and whole-cut steaks."
    },
    hepa_sterility: {
      id: "hepa_sterility",
      tag: "Cleanroom Biosecurity",
      title: "HEPA Air Curtains & Sterility",
      plainExplanation: "Because animal cells grow slowly compared to wild bacteria, even a few airborne microbes can spoil a tank. Firing the HEPA Air Curtain sweeps ultra-filtered sterile air across the lab to block contaminants before they reach your bioreactors.",
      realWorldConnection: "Real cellular-agriculture cleanrooms use hospital-grade HEPA filters and positive air pressure so cultured meat stays 100% safe without needing routine antibiotics."
    },
    price_parity: {
      id: "price_parity",
      tag: "Food Economics",
      title: "Economies of Scale & Price Parity",
      plainExplanation: "Price Parity means making cultured meat cost about the same as regular grocery-store meat ($12/kg). Unlocking larger bioreactors, connecting algae oxygen, and mastering scaffolding dramatically lowers your cost per kilogram!",
      realWorldConnection: "The very first lab-grown burger in 2013 cost over $300,000! By scaling up to large food-grade bioreactors and recycling nutrients, engineers are racing to bring cultured meat to everyday supermarket prices."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "select_tank",
      title: "1. Inspect Pilot Bioreactor",
      body: "Tap Bay 1 (the gleaming stainless tank on the lab floor) to check its live nutrient and oxygen gauges."
    },
    {
      id: "refill_broth",
      title: "2. Feed the Muscle Cells",
      body: 'Click "Refill Broth" in the right panel to top up amino acids and growth factors so cells multiply quickly.'
    },
    {
      id: "boost_oxygen",
      title: "3. Boost Dissolved Oxygen",
      body: 'Click "Micro-Sparger" (or install "Algae Co-Culture") so your cells have plenty of oxygen to breathe.'
    },
    {
      id: "add_scaffold",
      title: "4. Add Plant-Based Scaffolding",
      body: 'Click "Soy Matrix" so cells attach to a plant-protein frame and grow into real textured meat.'
    },
    {
      id: "first_harvest",
      title: "5. Harvest Your First Batch!",
      body: 'Watch Cell Biomass reach 100%, then click "Harvest Cultured Meat" to earn funds and drop your Cost/kg!'
    }
  ];

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    sim;
    floorTile;
    pipeGfx;
    hepaWaveGfx;
    algaeStation;
    scaffoldStation;
    hepaStation;
    stationLabels = [];
    tankVisuals = [];
    microbeVisuals = /* @__PURE__ */ new Map();
    flowDots = [];
    bubbles = [];
    bubbleGfx;
    hepaWaveProgress = -1;
    labRect = { x: 0, y: 0, w: 800, h: 600 };
    onReadyCallback;
    constructor() {
      super({ key: "LabScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.onReadyCallback = data.onReady;
      this.tankVisuals = [];
      this.microbeVisuals.clear();
      this.stationLabels = [];
      this.flowDots = [];
      this.bubbles = [];
      this.hepaWaveProgress = -1;
    }
    preload() {
      this.load.image("lab_floor", "assets/backgrounds/lab_floor.png");
      this.load.image("tank_pilot", "assets/sprites/tank_pilot.png");
      this.load.image("tank_industrial", "assets/sprites/tank_industrial.png");
      this.load.image("algae_module", "assets/sprites/algae_module.png");
      this.load.image("scaffold_station", "assets/sprites/scaffold_station.png");
      this.load.image("hepa_unit", "assets/sprites/hepa_unit.png");
      this.load.image("microbe_threat", "assets/sprites/microbe_threat.png");
    }
    create() {
      const { width, height } = this.scale;
      this.floorTile = this.add.tileSprite(0, 0, width, height, "lab_floor").setOrigin(0, 0);
      this.floorTile.setTint(14478325);
      this.pipeGfx = this.add.graphics();
      this.bubbleGfx = this.add.graphics().setDepth(12);
      this.hepaWaveGfx = this.add.graphics().setDepth(30);
      this.algaeStation = this.add.image(0, 0, "algae_module").setInteractive({ useHandCursor: true }).setDepth(6);
      this.algaeStation.on("pointerdown", () => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        const t = this.sim.tanks[this.sim.selectedTankId];
        if (t && t.unlocked && !t.algaeConnected) {
          this.sim.installAlgae(t.id);
        } else {
          this.sim.fireMicroSparger(this.sim.selectedTankId);
        }
      });
      this.scaffoldStation = this.add.image(0, 0, "scaffold_station").setInteractive({ useHandCursor: true }).setDepth(6);
      this.scaffoldStation.on("pointerdown", () => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        const t = this.sim.tanks[this.sim.selectedTankId];
        if (t && t.unlocked) {
          if (t.scaffold === "none") this.sim.applyScaffold(t.id, "soy");
          else if (t.scaffold === "soy") this.sim.applyScaffold(t.id, "cellulose");
        }
      });
      this.hepaStation = this.add.image(0, 0, "hepa_unit").setInteractive({ useHandCursor: true }).setDepth(6);
      this.hepaStation.on("pointerdown", () => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        this.sim.triggerHepaCurtain();
      });
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#eaf7ff",
        backgroundColor: "#0b1826cc",
        padding: { x: 6, y: 2 }
      };
      this.stationLabels = [
        this.add.text(0, 0, "ALGAE O\u2082 UNIT", labelStyle).setOrigin(0.5, 0).setDepth(8),
        this.add.text(0, 0, "SCAFFOLD BENCH", labelStyle).setOrigin(0.5, 0).setDepth(8),
        this.add.text(0, 0, "HEPA AIR CURTAIN", labelStyle).setOrigin(0.5, 0).setDepth(8)
      ];
      for (const cfg of TANK_CONFIGS) {
        const container = this.add.container(0, 0).setDepth(10);
        const ringGfx = this.add.graphics();
        const texKey = cfg.tier === "industrial" ? "tank_industrial" : "tank_pilot";
        const sprite = this.add.image(0, 0, texKey).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", () => {
          if (this.sim.screen !== "playing" || this.sim.paused) return;
          const tank = this.sim.tanks[cfg.id];
          if (tank.unlocked && tank.biomass >= 99.5 && this.sim.selectedTankId === cfg.id) {
            this.sim.harvestTank(cfg.id);
          } else {
            this.sim.selectTank(cfg.id);
          }
        });
        const labelBg = this.add.rectangle(0, 0, 128, 36, 661028, 0.88).setStrokeStyle(1, 3727600, 0.55);
        const labelText = this.add.text(0, -8, `BAY ${cfg.id + 1} \xB7 ${cfg.volumeLiters}L`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5);
        const statusText = this.add.text(0, 8, "0% Biomass", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#2de2a0"
        }).setOrigin(0.5);
        const lockBadge = this.add.text(0, 0, `LOCKED
$${cfg.unlockCost}`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#eaf7ff",
          align: "center",
          backgroundColor: "#0c1b2ae0",
          padding: { x: 10, y: 6 }
        }).setOrigin(0.5);
        container.add([ringGfx, sprite, labelBg, labelText, statusText, lockBadge]);
        this.tankVisuals.push({
          id: cfg.id,
          container,
          sprite,
          ringGfx,
          labelBg,
          labelText,
          statusText,
          lockBadge,
          bubbleTimer: Math.random() * 0.4
        });
        for (let d = 0; d < 3; d++) {
          this.flowDots.push({ t: d / 3, speed: 0.35, tankId: cfg.id, kind: "algae" });
          this.flowDots.push({ t: (d + 0.5) / 3, speed: 0.28, tankId: cfg.id, kind: "scaffold" });
        }
      }
      const onHepaWave = () => {
        this.hepaWaveProgress = 0;
      };
      const onFloatingText = (tankId, text, color) => {
        this.spawnFloatingText(tankId, text, color);
      };
      this.sim.on("hepaWave", onHepaWave);
      this.sim.on("floatingText", onFloatingText);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.sim.off("hepaWave", onHepaWave);
        this.sim.off("floatingText", onFloatingText);
        this.scale.off("resize", onResize);
      });
      this.layoutScene(width, height);
      this.onReadyCallback?.();
    }
    layoutScene(w, h) {
      this.floorTile.setSize(w, h);
      this.floorTile.setTileScale(0.38, 0.38);
      const rightReserve = w > 900 ? 330 : 262;
      const topReserve = h < 460 ? 48 : 68;
      const leftPad = 14;
      const bottomPad = h < 460 ? 104 : 158;
      this.labRect = {
        x: leftPad,
        y: topReserve,
        w: Math.max(240, w - rightReserve - leftPad),
        h: Math.max(160, h - topReserve - bottomPad)
      };
      const unitScale = Math.max(0.18, Math.min(0.32, Math.min(this.labRect.w / 1080, this.labRect.h / 540)));
      const eqX = this.labRect.x + this.labRect.w * 0.11;
      const eqY1 = this.labRect.y + this.labRect.h * 0.16;
      const eqY2 = this.labRect.y + this.labRect.h * 0.49;
      const eqY3 = this.labRect.y + this.labRect.h * 0.82;
      this.algaeStation.setPosition(eqX, eqY1).setScale(unitScale * 0.9);
      this.scaffoldStation.setPosition(eqX, eqY2).setScale(unitScale * 0.9);
      this.hepaStation.setPosition(eqX, eqY3).setScale(unitScale * 0.9);
      const labelOffset = 128 * unitScale * 0.9 + 3;
      this.stationLabels[0].setPosition(eqX, eqY1 + labelOffset);
      this.stationLabels[1].setPosition(eqX, eqY2 + labelOffset);
      this.stationLabels[2].setPosition(eqX, eqY3 + labelOffset);
      const tankBaseScale = Math.max(0.16, Math.min(0.3, Math.min(this.labRect.w / 1220, this.labRect.h / 640)));
      for (const tv of this.tankVisuals) {
        const cfg = TANK_CONFIGS[tv.id];
        const tx = this.labRect.x + this.labRect.w * (0.22 + cfg.normX * 0.78);
        const rowNormY = cfg.id < 2 ? 0.24 : 0.75;
        const ty = this.labRect.y + this.labRect.h * rowNormY;
        tv.container.setPosition(tx, ty);
        const scale = cfg.tier === "industrial" ? tankBaseScale * 1.04 : tankBaseScale * 0.94;
        tv.sprite.setScale(scale);
        const badgeY = Math.round(176 * scale) + 18;
        tv.labelBg.setPosition(0, badgeY);
        tv.labelText.setPosition(0, badgeY - 8);
        tv.statusText.setPosition(0, badgeY + 8);
      }
    }
    getTankScreenPos(tankId) {
      const tv = this.tankVisuals[tankId];
      return tv ? { x: tv.container.x, y: tv.container.y } : { x: this.labRect.x + 200, y: this.labRect.y + 200 };
    }
    spawnFloatingText(tankId, text, color) {
      const pos = this.getTankScreenPos(tankId);
      const label = this.add.text(pos.x, pos.y - 38, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color,
        stroke: "#06121d",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(28);
      this.tweens.add({
        targets: label,
        y: pos.y - 92,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.sim.step(dt);
      this.drawPipelinesAndFlow(dt);
      this.updateTankVisuals(dt);
      this.updateMicrobeVisuals(dt);
      this.updateBubbles(dt);
      this.updateHepaWave(dt);
    }
    drawPipelinesAndFlow(dt) {
      const g = this.pipeGfx;
      g.clear();
      const algaePos = { x: this.algaeStation.x, y: this.algaeStation.y };
      const scafPos = { x: this.scaffoldStation.x, y: this.scaffoldStation.y };
      for (const tv of this.tankVisuals) {
        const tank = this.sim.tanks[tv.id];
        const tx = tv.container.x;
        const ty = tv.container.y;
        g.lineStyle(5, tank.algaeConnected ? 1465938 : 3886688, tank.unlocked ? 0.85 : 0.3);
        g.beginPath();
        g.moveTo(algaePos.x + 24, algaePos.y);
        g.lineTo(tx, algaePos.y);
        g.lineTo(tx, ty);
        g.strokePath();
        if (tank.unlocked && tank.algaeConnected) {
          g.lineStyle(2, 3007136, 0.9);
          g.beginPath();
          g.moveTo(algaePos.x + 24, algaePos.y);
          g.lineTo(tx, algaePos.y);
          g.lineTo(tx, ty);
          g.strokePath();
        }
        if (tank.unlocked && tank.scaffold !== "none") {
          g.lineStyle(2, tank.scaffold === "cellulose" ? 8250623 : 16103746, 0.75);
          g.beginPath();
          g.moveTo(scafPos.x + 24, scafPos.y);
          g.lineTo(tx - 18, scafPos.y);
          g.lineTo(tx - 18, ty);
          g.strokePath();
        }
      }
      for (const dot of this.flowDots) {
        const tank = this.sim.tanks[dot.tankId];
        if (!tank || !tank.unlocked) continue;
        if (dot.kind === "algae" && !tank.algaeConnected) continue;
        if (dot.kind === "scaffold" && tank.scaffold === "none") continue;
        dot.t = (dot.t + dot.speed * dt) % 1;
        const start = dot.kind === "algae" ? algaePos : scafPos;
        const end = this.getTankScreenPos(dot.tankId);
        const midX = dot.kind === "algae" ? end.x : end.x - 18;
        const midY = start.y;
        let px = start.x;
        let py = start.y;
        if (dot.t < 0.5) {
          const u = dot.t * 2;
          px = import_phaser.default.Math.Linear(start.x + 24, midX, u);
          py = midY;
        } else {
          const u = (dot.t - 0.5) * 2;
          px = midX;
          py = import_phaser.default.Math.Linear(midY, end.y, u);
        }
        const color = dot.kind === "algae" ? 6092735 : tank.scaffold === "cellulose" ? 10742271 : 16764774;
        g.fillStyle(color, 0.95);
        g.fillCircle(px, py, 3.6);
      }
    }
    updateTankVisuals(dt) {
      const tNow = this.time.now * 4e-3;
      for (const tv of this.tankVisuals) {
        const tank = this.sim.tanks[tv.id];
        const isSelected = this.sim.selectedTankId === tv.id;
        const r = 175 * tv.sprite.scaleX;
        tv.ringGfx.clear();
        if (!tank.unlocked) {
          tv.sprite.setAlpha(0.36);
          tv.lockBadge.setVisible(true);
          tv.statusText.setText("Locked Bay").setColor("#94b0c7");
          if (isSelected) {
            tv.ringGfx.lineStyle(3, 3727600, 0.7);
            tv.ringGfx.strokeCircle(0, 0, r + 10);
          }
          continue;
        }
        tv.sprite.setAlpha(1);
        tv.lockBadge.setVisible(false);
        const ready = tank.biomass >= 99.5;
        if (ready) {
          const pulse = 1 + Math.sin(tNow * 2.2) * 0.03;
          tv.ringGfx.lineStyle(5, 16770142, 0.95);
          tv.ringGfx.strokeCircle(0, 0, (r + 12) * pulse);
          tv.statusText.setText("HARVEST READY!").setColor("#ffe45e");
        } else {
          tv.ringGfx.lineStyle(6, 727078, 0.85);
          tv.ringGfx.strokeCircle(0, 0, r + 10);
          const endAngle = -Math.PI / 2 + Math.PI * 2 * tank.biomass / 100;
          tv.ringGfx.lineStyle(5, tank.contaminated ? 16735351 : 3007136, 0.95);
          tv.ringGfx.beginPath();
          tv.ringGfx.arc(0, 0, r + 10, -Math.PI / 2, endAngle, false);
          tv.ringGfx.strokePath();
          const o2Angle = -Math.PI / 2 + Math.PI * 2 * tank.oxygen / 100;
          tv.ringGfx.lineStyle(3, tank.oxygen < 25 ? 16096303 : 3727600, 0.85);
          tv.ringGfx.beginPath();
          tv.ringGfx.arc(0, 0, r + 2, -Math.PI / 2, o2Angle, false);
          tv.ringGfx.strokePath();
          tv.statusText.setText(`${Math.floor(tank.biomass)}% | O2 ${Math.floor(tank.oxygen)}%`).setColor(tank.contaminated ? "#ff5c77" : tank.broth < 25 || tank.oxygen < 25 ? "#f5b942" : "#2de2a0");
        }
        if (isSelected) {
          tv.ringGfx.lineStyle(2.5, 16777215, 0.9);
          tv.ringGfx.strokeCircle(0, 0, r + 17);
        }
        tv.bubbleTimer -= dt;
        if (tv.bubbleTimer <= 0 && !this.sim.paused) {
          const fast = tank.spargerFlash > 0 || tank.algaeConnected;
          tv.bubbleTimer = fast ? 0.14 : 0.34;
          const spread = r * 0.42;
          this.bubbles.push({
            x: tv.container.x + (Math.random() - 0.5) * spread,
            y: tv.container.y + (Math.random() - 0.5) * spread,
            r: fast ? 2.5 + Math.random() * 3.5 : 2 + Math.random() * 2.5,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.5,
            color: tank.spargerFlash > 0 ? 10745855 : tank.algaeConnected ? 6092735 : 3727600
          });
        }
      }
    }
    updateMicrobeVisuals(dt) {
      const activeIds = /* @__PURE__ */ new Set();
      for (const m of this.sim.microbes) {
        activeIds.add(m.id);
        const px = this.labRect.x + this.labRect.w * (0.2 + m.x * 0.82);
        const py = this.labRect.y + this.labRect.h * (0.04 + m.y * 0.92);
        let mv = this.microbeVisuals.get(m.id);
        if (!mv) {
          const halo = this.add.circle(px, py, 26, 16735351, 0.28).setDepth(18);
          const sprite = this.add.image(px, py, "microbe_threat").setScale(0.22).setDepth(19).setInteractive({ useHandCursor: true });
          sprite.on("pointerdown", () => {
            if (this.sim.screen !== "playing" || this.sim.paused) return;
            this.sim.tapMicrobe(m.id);
          });
          mv = { id: m.id, sprite, halo };
          this.microbeVisuals.set(m.id, mv);
        }
        mv.sprite.setPosition(px, py);
        mv.sprite.rotation += dt * 1.4;
        mv.halo.setPosition(px, py);
        const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.18;
        mv.halo.setScale(pulse);
      }
      for (const [id, mv] of this.microbeVisuals.entries()) {
        if (!activeIds.has(id)) {
          mv.sprite.destroy();
          mv.halo.destroy();
          this.microbeVisuals.delete(id);
        }
      }
    }
    updateBubbles(dt) {
      const g = this.bubbleGfx;
      g.clear();
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dt;
        b.y -= 14 * dt;
        if (b.life >= b.maxLife) {
          this.bubbles.splice(i, 1);
          continue;
        }
        const alpha = (1 - b.life / b.maxLife) * 0.78;
        g.lineStyle(1.4, b.color, alpha);
        g.strokeCircle(b.x, b.y, b.r);
      }
    }
    updateHepaWave(dt) {
      const g = this.hepaWaveGfx;
      g.clear();
      if (this.hepaWaveProgress < 0) return;
      this.hepaWaveProgress += dt * 1.65;
      if (this.hepaWaveProgress >= 1) {
        this.hepaWaveProgress = -1;
        return;
      }
      const sweepX = this.labRect.x + this.labRect.w * this.hepaWaveProgress;
      const alpha = Math.sin(this.hepaWaveProgress * Math.PI) * 0.55;
      g.fillStyle(8250623, alpha * 0.45);
      g.fillRect(sweepX - 38, this.labRect.y, 76, this.labRect.h);
      g.lineStyle(4, 14285823, alpha);
      g.lineBetween(sweepX, this.labRect.y, sweepX, this.labRect.y + this.labRect.h);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim.ts
  var AUTO_FEED_COST = 520;
  var ALGAE_COST = 460;
  var SPARGER_COST = 95;
  var SOY_COST = 150;
  var CELLULOSE_COST = 300;
  var STERILIZE_COST = 160;
  var HEPA_COST = 60;
  var PARITY_TARGET = 12;
  function createInitialTanks() {
    return TANK_CONFIGS.map((cfg, idx) => ({
      id: cfg.id,
      unlocked: idx === 0,
      biomass: idx === 0 ? 18 : 0,
      broth: idx === 0 ? 52 : 70,
      oxygen: idx === 0 ? 48 : 70,
      sterility: 100,
      growthFactor: "balanced",
      autoFeed: false,
      algaeConnected: false,
      scaffold: "none",
      batchHarvestedCount: 0,
      spargerFlash: 0,
      contaminated: false
    }));
  }
  var LabSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    funds = 1200;
    totalYieldKg = 0;
    batchesHarvested = 0;
    microbesBlocked = 0;
    costPerKg = 120;
    parityReached = false;
    endlessMode = false;
    selectedTankId = 0;
    tanks = createInitialTanks();
    microbes = [];
    tutorialIndex = 0;
    tutorialDone = false;
    seenConcepts = /* @__PURE__ */ new Set();
    nextMicrobeId = 1;
    microbeSpawnTimer = 14;
    scaffoldMasteryBonus = 0;
    elapsedSeconds = 0;
    constructor() {
      super();
      this.recomputeCostPerKg();
    }
    resetNewRun() {
      this.funds = 1200;
      this.totalYieldKg = 0;
      this.batchesHarvested = 0;
      this.microbesBlocked = 0;
      this.costPerKg = 120;
      this.parityReached = false;
      this.endlessMode = false;
      this.selectedTankId = 0;
      this.tanks = createInitialTanks();
      this.microbes = [];
      this.tutorialIndex = 0;
      this.tutorialDone = false;
      this.seenConcepts.clear();
      this.microbeSpawnTimer = 15;
      this.scaffoldMasteryBonus = 0;
      this.elapsedSeconds = 0;
      this.recomputeCostPerKg();
      this.emit("stateChanged");
    }
    hydrate(save) {
      this.funds = Number.isFinite(save.funds) ? Math.max(0, save.funds) : 1200;
      this.totalYieldKg = Number.isFinite(save.totalYieldKg) ? Math.max(0, save.totalYieldKg) : 0;
      this.batchesHarvested = Number.isFinite(save.batchesHarvested) ? Math.max(0, save.batchesHarvested) : 0;
      this.microbesBlocked = Number.isFinite(save.microbesBlocked) ? Math.max(0, save.microbesBlocked) : 0;
      this.tutorialIndex = Number.isFinite(save.tutorialIndex) ? Math.max(0, Math.min(TUTORIAL_STEPS.length, save.tutorialIndex)) : 0;
      this.tutorialDone = Boolean(save.tutorialDone);
      this.parityReached = Boolean(save.parityReached);
      this.endlessMode = this.parityReached;
      this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);
      const defaults = createInitialTanks();
      if (Array.isArray(save.tanks) && save.tanks.length === defaults.length) {
        this.tanks = defaults.map((def, i) => {
          const raw = save.tanks[i];
          return {
            ...def,
            unlocked: i === 0 ? true : Boolean(raw.unlocked),
            biomass: Number.isFinite(raw.biomass) ? Math.max(0, Math.min(100, raw.biomass)) : def.biomass,
            broth: Number.isFinite(raw.broth) ? Math.max(0, Math.min(100, raw.broth)) : def.broth,
            oxygen: Number.isFinite(raw.oxygen) ? Math.max(0, Math.min(100, raw.oxygen)) : def.oxygen,
            sterility: Number.isFinite(raw.sterility) ? Math.max(0, Math.min(100, raw.sterility)) : def.sterility,
            growthFactor: raw.growthFactor === "eco" || raw.growthFactor === "turbo" ? raw.growthFactor : "balanced",
            autoFeed: Boolean(raw.autoFeed),
            algaeConnected: Boolean(raw.algaeConnected),
            scaffold: raw.scaffold === "soy" || raw.scaffold === "cellulose" ? raw.scaffold : "none",
            batchHarvestedCount: Number.isFinite(raw.batchHarvestedCount) ? raw.batchHarvestedCount : 0,
            spargerFlash: 0,
            contaminated: Boolean(raw.contaminated)
          };
        });
      } else {
        this.tanks = defaults;
      }
      this.scaffoldMasteryBonus = Math.min(12, this.batchesHarvested * 2);
      this.microbes = [];
      this.recomputeCostPerKg();
      this.emit("stateChanged");
    }
    toSaveData() {
      return {
        schemaVersion: 1,
        funds: Math.round(this.funds),
        totalYieldKg: Math.round(this.totalYieldKg * 10) / 10,
        batchesHarvested: this.batchesHarvested,
        microbesBlocked: this.microbesBlocked,
        costPerKg: Math.round(this.costPerKg * 100) / 100,
        tutorialIndex: this.tutorialIndex,
        tutorialDone: this.tutorialDone,
        seenConcepts: Array.from(this.seenConcepts),
        parityReached: this.parityReached,
        tanks: this.tanks.map((t) => ({ ...t }))
      };
    }
    getAvgSterility() {
      const active = this.tanks.filter((t) => t.unlocked);
      if (active.length === 0) return 100;
      const sum = active.reduce((acc, t) => acc + t.sterility, 0);
      return Math.round(sum / active.length);
    }
    getEstimatedHarvest(tankId) {
      const cfg = TANK_CONFIGS[tankId];
      const tank = this.tanks[tankId];
      const scaffoldYieldMult = tank.scaffold === "cellulose" ? 1.75 : tank.scaffold === "soy" ? 1.35 : 0.72;
      const sterilityMult = 0.5 + 0.5 * (tank.sterility / 100);
      const yieldKg = Math.round(cfg.baseYieldKg * scaffoldYieldMult * sterilityMult * 10) / 10;
      const gfCostFactor = tank.growthFactor === "turbo" ? 0.92 : tank.growthFactor === "eco" ? 1.08 : 1;
      const payout = Math.round(cfg.basePayout * scaffoldYieldMult * sterilityMult * gfCostFactor);
      return { yieldKg, payout };
    }
    selectTank(tankId) {
      if (tankId < 0 || tankId >= this.tanks.length) return;
      this.selectedTankId = tankId;
      this.emit("sfx", "click");
      if (!this.tutorialDone && this.tutorialIndex === 0 && tankId === 0) {
        this.advanceTutorial();
      }
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.tutorialDone = true;
      this.tutorialIndex = TUTORIAL_STEPS.length;
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    advanceTutorial() {
      this.tutorialIndex += 1;
      if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
        this.tutorialDone = true;
      }
    }
    triggerConceptOnce(id) {
      if (this.seenConcepts.has(id)) return;
      const def = CONCEPTS[id];
      if (!def) return;
      this.seenConcepts.add(id);
      this.paused = true;
      this.emit("concept", def);
    }
    refillBroth(tankId) {
      const tank = this.tanks[tankId];
      const cfg = TANK_CONFIGS[tankId];
      if (!tank || !tank.unlocked || tank.broth >= 99) return false;
      const cost = cfg.brothRefillCost;
      if (this.funds < cost) return false;
      this.funds -= cost;
      tank.broth = 100;
      this.emit("sfx", "pump");
      this.emit("floatingText", tankId, "+Broth 100%", "#38e0f0");
      if (!this.tutorialDone && this.tutorialIndex <= 1) {
        this.tutorialIndex = 2;
      }
      this.triggerConceptOnce("nutrient_broth");
      this.emit("stateChanged");
      return true;
    }
    setGrowthFactor(tankId, mode) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked) return;
      tank.growthFactor = mode;
      this.recomputeCostPerKg();
      this.emit("sfx", "click");
      this.triggerConceptOnce("nutrient_broth");
      this.emit("stateChanged");
    }
    installAutoFeed(tankId) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked || tank.autoFeed || this.funds < AUTO_FEED_COST) return false;
      this.funds -= AUTO_FEED_COST;
      tank.autoFeed = true;
      this.recomputeCostPerKg();
      this.emit("sfx", "pump");
      this.emit("floatingText", tankId, "Auto-Feed Installed!", "#2de2a0");
      this.emit("saveNeeded");
      this.emit("stateChanged");
      return true;
    }
    fireMicroSparger(tankId) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked || tank.oxygen >= 99 || this.funds < SPARGER_COST) return false;
      this.funds -= SPARGER_COST;
      tank.oxygen = Math.min(100, tank.oxygen + 42);
      tank.spargerFlash = 1.2;
      this.emit("sfx", "sparger");
      this.emit("floatingText", tankId, "+42% O\u2082 Sparger!", "#7ef5c6");
      if (!this.tutorialDone && this.tutorialIndex === 2) {
        this.advanceTutorial();
      }
      this.triggerConceptOnce("oxygen_perfusion");
      this.emit("stateChanged");
      return true;
    }
    installAlgae(tankId) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked || tank.algaeConnected || this.funds < ALGAE_COST) return false;
      this.funds -= ALGAE_COST;
      tank.algaeConnected = true;
      tank.oxygen = Math.min(100, tank.oxygen + 25);
      this.recomputeCostPerKg();
      this.emit("sfx", "algae");
      this.emit("floatingText", tankId, "Algae O\u2082 Linked!", "#2de2a0");
      if (!this.tutorialDone && this.tutorialIndex === 2) {
        this.advanceTutorial();
      }
      this.triggerConceptOnce("oxygen_perfusion");
      this.emit("saveNeeded");
      this.emit("stateChanged");
      return true;
    }
    applyScaffold(tankId, type) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked) return false;
      if (tank.scaffold === type) return false;
      const cost = type === "cellulose" ? CELLULOSE_COST : SOY_COST;
      if (this.funds < cost) return false;
      this.funds -= cost;
      tank.scaffold = type;
      this.recomputeCostPerKg();
      this.emit("sfx", "scaffold");
      this.emit(
        "floatingText",
        tankId,
        type === "cellulose" ? "Cellulose Mesh!" : "Soy Matrix!",
        "#f5b942"
      );
      if (!this.tutorialDone && this.tutorialIndex === 3) {
        this.advanceTutorial();
      }
      this.triggerConceptOnce("scaffolding");
      this.emit("stateChanged");
      return true;
    }
    sterilizeTank(tankId) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked || tank.sterility >= 99) return false;
      const actualCost = this.funds >= STERILIZE_COST ? STERILIZE_COST : 0;
      this.funds -= actualCost;
      tank.sterility = 100;
      tank.contaminated = false;
      this.emit("sfx", "hepa");
      this.emit("floatingText", tankId, "Sterilized 100%!", "#7de4ff");
      this.emit("stateChanged");
      return true;
    }
    triggerHepaCurtain() {
      const actualCost = this.funds >= HEPA_COST ? HEPA_COST : 0;
      this.funds -= actualCost;
      const cleared = this.microbes.length;
      this.microbes = [];
      this.microbesBlocked += cleared;
      for (const tank of this.tanks) {
        if (tank.unlocked) {
          tank.sterility = Math.min(100, tank.sterility + 15);
          if (tank.sterility >= 90) tank.contaminated = false;
        }
      }
      this.emit("sfx", "hepa");
      this.emit("hepaWave");
      if (cleared > 0) {
        const bonus = cleared * 45;
        this.funds += bonus;
        this.emit("floatingText", this.selectedTankId, `HEPA Cleared! +$${bonus}`, "#7de4ff");
      } else {
        this.emit("floatingText", this.selectedTankId, "HEPA Curtain Active!", "#7de4ff");
      }
      this.emit("stateChanged");
      return true;
    }
    tapMicrobe(microbeId) {
      const idx = this.microbes.findIndex((m2) => m2.id === microbeId);
      if (idx === -1) return false;
      const m = this.microbes[idx];
      this.microbes.splice(idx, 1);
      this.microbesBlocked += 1;
      this.funds += 40;
      this.emit("sfx", "hepa");
      this.emit("floatingText", m.targetTankId, "Microbe Blocked! +$40", "#7de4ff");
      this.emit("stateChanged");
      return true;
    }
    unlockTank(tankId) {
      const tank = this.tanks[tankId];
      const cfg = TANK_CONFIGS[tankId];
      if (!tank || tank.unlocked || !cfg) return false;
      if (this.funds < cfg.unlockCost) return false;
      this.funds -= cfg.unlockCost;
      tank.unlocked = true;
      tank.biomass = 10;
      tank.broth = 80;
      tank.oxygen = 75;
      tank.sterility = 100;
      this.selectedTankId = tankId;
      this.recomputeCostPerKg();
      this.emit("sfx", "harvest");
      this.emit("floatingText", tankId, `${cfg.volumeLiters}L Tank Online!`, "#2de2a0");
      this.triggerConceptOnce("price_parity");
      this.emit("saveNeeded");
      this.emit("stateChanged");
      this.checkVictory();
      return true;
    }
    harvestTank(tankId) {
      const tank = this.tanks[tankId];
      if (!tank || !tank.unlocked || tank.biomass < 99.5) return false;
      const { yieldKg, payout } = this.getEstimatedHarvest(tankId);
      this.funds += payout;
      this.totalYieldKg = Math.round((this.totalYieldKg + yieldKg) * 10) / 10;
      this.batchesHarvested += 1;
      tank.batchHarvestedCount += 1;
      if (tank.scaffold === "cellulose") {
        this.scaffoldMasteryBonus = Math.min(14, this.scaffoldMasteryBonus + 3.5);
      } else if (tank.scaffold === "soy") {
        this.scaffoldMasteryBonus = Math.min(14, this.scaffoldMasteryBonus + 2);
      }
      tank.biomass = 0;
      tank.scaffold = "none";
      tank.broth = Math.max(25, tank.broth - 15);
      tank.oxygen = Math.max(30, tank.oxygen - 10);
      this.recomputeCostPerKg();
      this.emit("sfx", "harvest");
      this.emit("floatingText", tankId, `+$${payout} (${yieldKg} kg)`, "#2de2a0");
      if (!this.tutorialDone && this.tutorialIndex === 4) {
        this.advanceTutorial();
      }
      this.triggerConceptOnce("price_parity");
      this.emit("saveNeeded");
      this.emit("stateChanged");
      this.checkVictory();
      return true;
    }
    spawnMicrobe(force = false) {
      const unlocked = this.tanks.filter((t) => t.unlocked);
      if (unlocked.length === 0) return;
      if (!force && this.microbes.length >= 3) return;
      const target = unlocked[Math.floor(Math.random() * unlocked.length)];
      const cfg = TANK_CONFIGS[target.id];
      const fromTop = Math.random() > 0.5;
      const sx = fromTop ? 0.15 + Math.random() * 0.6 : 0.04;
      const sy = fromTop ? 0.06 : 0.2 + Math.random() * 0.65;
      const dx = cfg.normX - sx;
      const dy = cfg.normY - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 0.036;
      this.microbes.push({
        id: this.nextMicrobeId++,
        targetTankId: target.id,
        x: sx,
        y: sy,
        vx: dx / dist * speed,
        vy: dy / dist * speed,
        hp: 1,
        radius: 0.045
      });
      this.emit("sfx", "alert");
      if (!force) {
        this.triggerConceptOnce("hepa_sterility");
      }
      this.emit("stateChanged");
    }
    recomputeCostPerKg() {
      const unlockedTanks = this.tanks.filter((t) => t.unlocked);
      const totalVolume = unlockedTanks.reduce((acc, t) => acc + TANK_CONFIGS[t.id].volumeLiters, 0);
      const scaleReduction = Math.min(52, Math.log2(Math.max(1, totalVolume / 50)) * 10.2);
      const batchReduction = Math.min(34, this.batchesHarvested * 4.4);
      const algaeCount = unlockedTanks.filter((t) => t.algaeConnected).length;
      const algaeReduction = Math.min(20, algaeCount * 6.5);
      const autoCount = unlockedTanks.filter((t) => t.autoFeed).length;
      const autoReduction = Math.min(10, autoCount * 3.2);
      const ecoBonus = unlockedTanks.some((t) => t.growthFactor === "eco") ? 5 : unlockedTanks.every((t) => t.growthFactor !== "turbo") ? 2 : 0;
      const raw = 120 - scaleReduction - batchReduction - algaeReduction - autoReduction - this.scaffoldMasteryBonus - ecoBonus;
      this.costPerKg = Math.max(8.5, Math.min(120, Math.round(raw * 100) / 100));
    }
    checkVictory() {
      if (!this.parityReached && this.costPerKg <= PARITY_TARGET) {
        this.parityReached = true;
        this.screen = "gameover";
        this.paused = true;
        this.emit("sfx", "harvest");
        this.emit("parityVictory");
        this.emit("stateChanged");
      }
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.elapsedSeconds += clampedDt;
      let changed = false;
      for (const tank of this.tanks) {
        if (!tank.unlocked) continue;
        if (tank.spargerFlash > 0) {
          tank.spargerFlash = Math.max(0, tank.spargerFlash - clampedDt);
        }
        if (tank.biomass < 100) {
          const gfMult = tank.growthFactor === "turbo" ? 1.45 : tank.growthFactor === "eco" ? 0.68 : 1;
          const brothDrain = (tank.growthFactor === "turbo" ? 3.5 : tank.growthFactor === "eco" ? 1.25 : 2.15) * clampedDt;
          const o2Drain = (tank.growthFactor === "turbo" ? 3.1 : tank.growthFactor === "eco" ? 1.7 : 2.25) * clampedDt;
          tank.broth = Math.max(0, tank.broth - brothDrain);
          if (tank.algaeConnected) {
            tank.oxygen = Math.min(100, Math.max(0, tank.oxygen + (3.2 - o2Drain)));
          } else {
            tank.oxygen = Math.max(0, tank.oxygen - o2Drain);
          }
          if (tank.autoFeed && tank.broth < 45) {
            const autoCost = Math.round(TANK_CONFIGS[tank.id].brothRefillCost * 0.75);
            if (this.funds >= autoCost) {
              this.funds -= autoCost;
              tank.broth = 100;
              this.emit("sfx", "pump");
              this.emit("floatingText", tank.id, `Auto-Feed -$${autoCost}`, "#38e0f0");
            }
          }
          const brothFactor = tank.broth > 2 ? 0.25 + 0.75 * (tank.broth / 100) : 0.05;
          const o2Factor = tank.oxygen > 2 ? 0.22 + 0.78 * (tank.oxygen / 100) : 0.05;
          const sterilFactor = 0.25 + 0.75 * (tank.sterility / 100);
          const scafFactor = tank.scaffold === "cellulose" ? 1.22 : tank.scaffold === "soy" ? 1.12 : 1;
          const growthPerSec = 6.2 * gfMult * brothFactor * o2Factor * sterilFactor * scafFactor;
          const prevBio = tank.biomass;
          tank.biomass = Math.min(100, tank.biomass + growthPerSec * clampedDt);
          if (prevBio < 100 && tank.biomass >= 100) {
            this.emit("sfx", "algae");
            this.emit("floatingText", tank.id, "Batch Ready!", "#ffe45e");
          }
          changed = true;
        }
      }
      if (this.tutorialDone || this.tutorialIndex >= 4) {
        this.microbeSpawnTimer -= clampedDt;
        if (this.microbeSpawnTimer <= 0) {
          this.microbeSpawnTimer = 15 + Math.random() * 9;
          this.spawnMicrobe(false);
          changed = true;
        }
      }
      for (let i = this.microbes.length - 1; i >= 0; i--) {
        const m = this.microbes[i];
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        const cfg = TANK_CONFIGS[m.targetTankId];
        const dist = Math.hypot(cfg.normX - m.x, cfg.normY - m.y);
        if (dist < 0.055) {
          const tank = this.tanks[m.targetTankId];
          if (tank && tank.unlocked) {
            tank.sterility = Math.max(25, tank.sterility - 24);
            tank.contaminated = true;
            this.emit("sfx", "alert");
            this.emit("floatingText", tank.id, "Contamination! -24%", "#ff5c77");
          }
          this.microbes.splice(i, 1);
          changed = true;
        }
      }
      const canHarvest = this.tanks.some((t) => t.unlocked && t.biomass >= 99.5);
      if (!canHarvest && this.funds < 110 && this.tanks.every((t) => !t.unlocked || t.broth < 5)) {
        this.funds += 300;
        this.emit("floatingText", 0, "STEM Lab Grant +$300", "#2de2a0");
        changed = true;
      }
      if (changed) {
        this.emit("stateChanged");
      }
    }
  };

  // src/ui.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }
  var LabUI = class {
    sim;
    audio;
    onNewRun;
    onContinueSaved;
    titleOverlay = byId("title-overlay");
    btnStart = byId("btn-start");
    btnContinue = byId("btn-continue");
    uiRoot = byId("ui-root");
    // Top HUD
    hudFunds = byId("hud-funds");
    hudCost = byId("hud-cost");
    hudParityFill = byId("hud-parity-fill");
    hudYield = byId("hud-yield");
    hudSterility = byId("hud-sterility");
    btnHepaGlobal = byId("btn-hepa-global");
    btnGuide = byId("btn-guide");
    btnMute = byId("btn-mute");
    // Left stack
    alertBanner = byId("alert-banner");
    btnAlertHepa = byId("btn-alert-hepa");
    tutorialBanner = byId("tutorial-banner");
    tutStepLabel = byId("tut-step-label");
    tutTitle = byId("tut-title");
    tutBody = byId("tut-body");
    btnTutSkip = byId("btn-tut-skip");
    tankTabs = byId("tank-tabs");
    // Right Inspector
    inspName = byId("insp-name");
    inspStatus = byId("insp-status");
    inspYieldEst = byId("insp-yield-est");
    inspActiveBody = byId("insp-active-body");
    inspLockedBody = byId("insp-locked-body");
    inspLockedDesc = byId("insp-locked-desc");
    btnUnlockTank = byId("btn-unlock-tank");
    costUnlockTank = byId("cost-unlock-tank");
    valBiomass = byId("val-biomass");
    barBiomass = byId("bar-biomass");
    valBroth = byId("val-broth");
    barBroth = byId("bar-broth");
    valOxygen = byId("val-oxygen");
    barOxygen = byId("bar-oxygen");
    valSterility = byId("val-sterility");
    barSterility = byId("bar-sterility");
    btnHarvest = byId("btn-harvest");
    harvestSub = byId("harvest-sub");
    btnRefillBroth = byId("btn-refill-broth");
    costBroth = byId("cost-broth");
    btnAutoFeed = byId("btn-auto-feed");
    costAutofeed = byId("cost-autofeed");
    gfRateLabel = byId("gf-rate-label");
    gfEco = byId("gf-eco");
    gfBalanced = byId("gf-balanced");
    gfTurbo = byId("gf-turbo");
    o2ModeLabel = byId("o2-mode-label");
    btnSparger = byId("btn-sparger");
    btnAlgae = byId("btn-algae");
    costAlgae = byId("cost-algae");
    scafLabel = byId("scaf-label");
    btnScafSoy = byId("btn-scaf-soy");
    btnScafCellulose = byId("btn-scaf-cellulose");
    btnSterilize = byId("btn-sterilize");
    // Modals
    conceptModal = byId("concept-modal");
    conceptTag = byId("concept-tag");
    conceptTitle = byId("concept-title");
    conceptPlain = byId("concept-plain");
    conceptReal = byId("concept-real");
    btnConceptOk = byId("btn-concept-ok");
    guideModal = byId("guide-modal");
    guideList = byId("guide-list");
    btnGuideClose = byId("btn-guide-close");
    endModal = byId("end-modal");
    endDesc = byId("end-desc");
    endCost = byId("end-cost");
    endYield = byId("end-yield");
    endBatches = byId("end-batches");
    endMicrobes = byId("end-microbes");
    btnEndContinue = byId("btn-end-continue");
    btnEndRestart = byId("btn-end-restart");
    conceptQueue = [];
    activeConcept = null;
    constructor(sim, audio, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.onNewRun = callbacks.onNewRun;
      this.onContinueSaved = callbacks.onContinueSaved;
      this.bindEvents();
      this.renderGuideGlossary();
    }
    setReady(hasSavedRun) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = hasSavedRun ? "New Lab Run" : "Start Lab";
      this.btnContinue.classList.toggle("hidden", !hasSavedRun);
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.render();
    }
    enqueueConcept(def) {
      if (this.activeConcept?.id === def.id) return;
      if (this.activeConcept) {
        this.conceptQueue.push(def);
        return;
      }
      this.showConcept(def);
    }
    showConcept(def) {
      this.activeConcept = def;
      this.sim.paused = true;
      this.conceptTag.textContent = def.tag;
      this.conceptTitle.textContent = def.title;
      this.conceptPlain.textContent = def.plainExplanation;
      this.conceptReal.textContent = def.realWorldConnection;
      this.conceptModal.classList.remove("hidden");
    }
    showVictoryModal() {
      this.endDesc.textContent = "Amazing engineering! By scaling stainless-steel bioreactors, connecting photosynthetic algae oxygen, and mastering plant-based scaffolding, you brought cultured meat down to everyday supermarket price parity!";
      this.endCost.textContent = `$${this.sim.costPerKg.toFixed(2)}`;
      this.endYield.textContent = `${this.sim.totalYieldKg.toFixed(1)} kg`;
      this.endBatches.textContent = String(this.sim.batchesHarvested);
      this.endMicrobes.textContent = String(this.sim.microbesBlocked);
      this.endModal.classList.remove("hidden");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.onNewRun();
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.onContinueSaved();
      });
      this.btnHepaGlobal.addEventListener("click", () => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        this.sim.triggerHepaCurtain();
      });
      this.btnAlertHepa.addEventListener("click", () => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        this.sim.triggerHepaCurtain();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.paused = true;
        this.guideModal.classList.remove("hidden");
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.audio.play("click");
        this.guideModal.classList.add("hidden");
        if (!this.activeConcept && this.sim.screen === "playing") {
          this.sim.paused = false;
        }
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.play("click");
        this.conceptModal.classList.add("hidden");
        this.activeConcept = null;
        const next = this.conceptQueue.shift();
        if (next) {
          this.showConcept(next);
        } else if (this.sim.screen === "playing") {
          this.sim.paused = false;
        }
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      this.btnHarvest.addEventListener("click", () => {
        this.sim.harvestTank(this.sim.selectedTankId);
      });
      this.btnRefillBroth.addEventListener("click", () => {
        this.sim.refillBroth(this.sim.selectedTankId);
      });
      this.btnAutoFeed.addEventListener("click", () => {
        this.sim.installAutoFeed(this.sim.selectedTankId);
      });
      this.gfEco.addEventListener("click", () => this.sim.setGrowthFactor(this.sim.selectedTankId, "eco"));
      this.gfBalanced.addEventListener("click", () => this.sim.setGrowthFactor(this.sim.selectedTankId, "balanced"));
      this.gfTurbo.addEventListener("click", () => this.sim.setGrowthFactor(this.sim.selectedTankId, "turbo"));
      this.btnSparger.addEventListener("click", () => {
        this.sim.fireMicroSparger(this.sim.selectedTankId);
      });
      this.btnAlgae.addEventListener("click", () => {
        this.sim.installAlgae(this.sim.selectedTankId);
      });
      this.btnScafSoy.addEventListener("click", () => {
        this.sim.applyScaffold(this.sim.selectedTankId, "soy");
      });
      this.btnScafCellulose.addEventListener("click", () => {
        this.sim.applyScaffold(this.sim.selectedTankId, "cellulose");
      });
      this.btnSterilize.addEventListener("click", () => {
        this.sim.sterilizeTank(this.sim.selectedTankId);
      });
      this.btnUnlockTank.addEventListener("click", () => {
        this.sim.unlockTank(this.sim.selectedTankId);
      });
      this.btnEndContinue.addEventListener("click", () => {
        this.audio.play("click");
        this.endModal.classList.add("hidden");
        this.sim.endlessMode = true;
        this.sim.screen = "playing";
        this.sim.paused = false;
        this.render();
      });
      this.btnEndRestart.addEventListener("click", () => {
        this.audio.play("click");
        this.endModal.classList.add("hidden");
        this.onNewRun();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing" || this.sim.paused) return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.triggerHepaCurtain();
        } else if (e.key >= "1" && e.key <= "4") {
          this.sim.selectTank(Number(e.key) - 1);
        }
      });
    }
    renderGuideGlossary() {
      this.guideList.innerHTML = "";
      for (const def of Object.values(CONCEPTS)) {
        const item = document.createElement("div");
        item.className = "guide-item";
        item.innerHTML = `<h3>${def.title}</h3><p>${def.plainExplanation}</p>`;
        this.guideList.appendChild(item);
      }
    }
    render() {
      this.hudFunds.textContent = `$${Math.floor(this.sim.funds).toLocaleString()}`;
      this.hudCost.textContent = `$${this.sim.costPerKg.toFixed(2)}`;
      const pct = Math.max(0, Math.min(100, (120 - this.sim.costPerKg) / (120 - PARITY_TARGET) * 100));
      this.hudParityFill.style.width = `${pct.toFixed(1)}%`;
      this.hudYield.textContent = `${this.sim.totalYieldKg.toFixed(1)} kg`;
      const avgSter = this.sim.getAvgSterility();
      this.hudSterility.textContent = `${avgSter}%`;
      this.hudSterility.className = `hud-value ${avgSter < 75 ? "coral" : avgSter < 92 ? "amber" : "cyan"}`;
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: OFF" : "Sound: ON";
      const hasMicrobes = this.sim.microbes.length > 0;
      this.alertBanner.classList.toggle("hidden", !hasMicrobes);
      this.btnHepaGlobal.classList.toggle("danger", hasMicrobes);
      this.btnHepaGlobal.textContent = hasMicrobes ? `HEPA! ($${HEPA_COST})` : `HEPA ($${HEPA_COST})`;
      if (!this.sim.tutorialDone && this.sim.tutorialIndex < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.sim.tutorialIndex];
        this.tutStepLabel.textContent = `Tutorial \xB7 Step ${this.sim.tutorialIndex + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      this.tankTabs.innerHTML = "";
      for (const cfg2 of TANK_CONFIGS) {
        const tank2 = this.sim.tanks[cfg2.id];
        const btn = document.createElement("button");
        btn.className = `tank-tab ${this.sim.selectedTankId === cfg2.id ? "selected" : ""} ${tank2.unlocked ? "" : "locked"}`;
        const dotClass = !tank2.unlocked ? "locked" : tank2.biomass >= 99.5 ? "ready" : tank2.contaminated || tank2.broth < 25 || tank2.oxygen < 25 ? "warn" : "";
        btn.innerHTML = `<span class="tab-dot ${dotClass}"></span>Bay ${cfg2.id + 1} (${cfg2.volumeLiters}L)`;
        btn.addEventListener("click", () => this.sim.selectTank(cfg2.id));
        this.tankTabs.appendChild(btn);
      }
      const cfg = TANK_CONFIGS[this.sim.selectedTankId];
      const tank = this.sim.tanks[this.sim.selectedTankId];
      this.inspName.textContent = cfg.name;
      if (!tank.unlocked) {
        this.inspStatus.textContent = "Locked Bioreactor Bay";
        this.inspYieldEst.textContent = `${cfg.baseYieldKg} kg/batch`;
        this.inspActiveBody.classList.add("hidden");
        this.inspLockedBody.classList.remove("hidden");
        this.inspLockedDesc.textContent = cfg.description;
        this.costUnlockTank.textContent = `$${cfg.unlockCost.toLocaleString()}`;
        this.btnUnlockTank.disabled = this.sim.funds < cfg.unlockCost;
        return;
      }
      this.inspActiveBody.classList.remove("hidden");
      this.inspLockedBody.classList.add("hidden");
      const est = this.sim.getEstimatedHarvest(tank.id);
      this.inspYieldEst.textContent = `+${est.yieldKg} kg`;
      const ready = tank.biomass >= 99.5;
      this.inspStatus.textContent = ready ? "Ready to Harvest!" : tank.contaminated ? "Contamination Alert!" : "Culturing Muscle Cells";
      this.inspStatus.style.color = ready ? "#ffe45e" : tank.contaminated ? "#ff5c77" : "#38e0f0";
      this.valBiomass.textContent = `${Math.floor(tank.biomass)}%`;
      this.barBiomass.style.width = `${tank.biomass.toFixed(1)}%`;
      this.valBroth.textContent = `${Math.floor(tank.broth)}%`;
      this.barBroth.style.width = `${tank.broth.toFixed(1)}%`;
      this.barBroth.className = `gauge-fill ${tank.broth < 25 ? "fill-warn" : "fill-broth"}`;
      this.valOxygen.textContent = `${Math.floor(tank.oxygen)}%`;
      this.barOxygen.style.width = `${tank.oxygen.toFixed(1)}%`;
      this.barOxygen.className = `gauge-fill ${tank.oxygen < 25 ? "fill-warn" : "fill-oxygen"}`;
      this.valSterility.textContent = `${Math.floor(tank.sterility)}%`;
      this.barSterility.style.width = `${tank.sterility.toFixed(1)}%`;
      this.barSterility.className = `gauge-fill ${tank.sterility < 75 ? "fill-warn" : "fill-sterility"}`;
      this.btnHarvest.classList.toggle("hidden", !ready);
      this.harvestSub.textContent = `+$${est.payout.toLocaleString()} \xB7 ${est.yieldKg} kg`;
      this.costBroth.textContent = `$${cfg.brothRefillCost}`;
      this.btnRefillBroth.disabled = tank.broth >= 99 || this.sim.funds < cfg.brothRefillCost;
      this.btnAutoFeed.classList.toggle("active", tank.autoFeed);
      this.btnAutoFeed.disabled = tank.autoFeed || this.sim.funds < AUTO_FEED_COST;
      this.costAutofeed.textContent = tank.autoFeed ? "ACTIVE" : `$${AUTO_FEED_COST}`;
      this.gfRateLabel.textContent = tank.growthFactor === "turbo" ? "1.5\xD7 Fast" : tank.growthFactor === "eco" ? "0.6\xD7 Eco" : "1.0\xD7 Balanced";
      this.gfEco.classList.toggle("active", tank.growthFactor === "eco");
      this.gfBalanced.classList.toggle("active", tank.growthFactor === "balanced");
      this.gfTurbo.classList.toggle("active", tank.growthFactor === "turbo");
      this.o2ModeLabel.textContent = tank.algaeConnected ? "Algae Co-Culture" : "Manual Sparger";
      this.btnSparger.disabled = tank.oxygen >= 99 || this.sim.funds < SPARGER_COST;
      this.btnAlgae.classList.toggle("active", tank.algaeConnected);
      this.btnAlgae.disabled = tank.algaeConnected || this.sim.funds < ALGAE_COST;
      this.costAlgae.textContent = tank.algaeConnected ? "LINKED" : `$${ALGAE_COST}`;
      this.scafLabel.textContent = tank.scaffold === "cellulose" ? "Cellulose Mesh" : tank.scaffold === "soy" ? "Soy Matrix" : "None (Soup)";
      this.btnScafSoy.classList.toggle("active", tank.scaffold === "soy");
      this.btnScafSoy.disabled = tank.scaffold === "soy" || this.sim.funds < SOY_COST;
      this.btnScafCellulose.classList.toggle("active", tank.scaffold === "cellulose");
      this.btnScafCellulose.disabled = tank.scaffold === "cellulose" || this.sim.funds < CELLULOSE_COST;
      this.btnSterilize.classList.toggle("hidden", tank.sterility >= 95);
      this.btnSterilize.disabled = tank.sterility >= 99;
      this.btnSterilize.querySelector(".btn-cost").textContent = this.sim.funds >= STERILIZE_COST ? `$${STERILIZE_COST} (Restore 100%)` : "Emergency Free";
    }
  };

  // src/main.ts
  var SAVE_KEY = "cellular_harvest_save_v1";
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
    const sim = new LabSimulation();
    const audio = new LabAudio();
    void audio.preload();
    const saved = await loadState(SAVE_KEY, null);
    const hasSaved = Boolean(saved && typeof saved === "object" && saved.batchesHarvested > 0);
    const ui = new LabUI(sim, audio, {
      onNewRun: () => {
        void deleteState(SAVE_KEY);
        sim.resetNewRun();
        sim.screen = "playing";
        sim.paused = false;
        ui.showGameplay();
      },
      onContinueSaved: () => {
        if (saved) {
          sim.hydrate(saved);
        }
        sim.screen = "playing";
        sim.paused = false;
        ui.showGameplay();
      }
    });
    sim.on("stateChanged", () => ui.render());
    sim.on("sfx", (key) => audio.play(key));
    sim.on("concept", (def) => ui.enqueueConcept(def));
    sim.on("parityVictory", () => ui.showVictoryModal());
    sim.on("saveNeeded", () => {
      void saveState(SAVE_KEY, sim.toSaveData());
    });
    registerAutoSave(() => sim.screen === "playing" ? sim.toSaveData() : void 0, {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0d1822",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [LabScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      game.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    });
    game.scene.start("LabScene", {
      sim,
      onReady: () => {
        ui.setReady(hasSaved);
      }
    });
    window.game = {
      get state() {
        return {
          screen: sim.screen,
          score: Math.round((120 - sim.costPerKg) * 10 + sim.batchesHarvested * 100),
          lives: Math.max(1, Math.round(sim.getAvgSterility() / 33)),
          funds: Math.round(sim.funds),
          costPerKg: sim.costPerKg,
          totalYieldKg: sim.totalYieldKg,
          batchesHarvested: sim.batchesHarvested,
          sterilityAvg: sim.getAvgSterility(),
          selectedTankId: sim.selectedTankId,
          activeMicrobes: sim.microbes.length,
          parityReached: sim.parityReached,
          player: { x: sim.selectedTankId, y: 0 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.render();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      triggerHarvestForTest() {
        sim.tanks[0].biomass = 100;
        sim.harvestTank(0);
      },
      spawnMicrobeForTest() {
        sim.spawnMicrobe(true);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW1DbXhobS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSwgZGVsZXRlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYlNpbXVsYXRpb24gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBGYWNpbGl0eVNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NlbGx1bGFyX2hhcnZlc3Rfc2F2ZV92MSc7XG5cbi8qKlxuICogUHJldmVudCBXZWJHTDEgbWlwbWFwIFVWIHNlYW1zIG9uIFRpbGVTcHJpdGUgd2hlbiBMSU5FQVJfTUlQTUFQX0xJTkVBUiBpcyBhY3RpdmUuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyB0byBsb2FkIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IExhYlNpbXVsYXRpb24oKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8RmFjaWxpdHlTYXZlRGF0YSB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgY29uc3QgaGFzU2F2ZWQgPSBCb29sZWFuKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcgJiYgc2F2ZWQuYmF0Y2hlc0hhcnZlc3RlZCA+IDApO1xuXG4gIGNvbnN0IHVpID0gbmV3IExhYlVJKHNpbSwgYXVkaW8sIHtcbiAgICBvbk5ld1J1bjogKCkgPT4ge1xuICAgICAgdm9pZCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgICBzaW0ucmVzZXROZXdSdW4oKTtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zaG93R2FtZXBsYXkoKTtcbiAgICB9LFxuICAgIG9uQ29udGludWVTYXZlZDogKCkgPT4ge1xuICAgICAgaWYgKHNhdmVkKSB7XG4gICAgICAgIHNpbS5oeWRyYXRlKHNhdmVkKTtcbiAgICAgIH1cbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zaG93R2FtZXBsYXkoKTtcbiAgICB9LFxuICB9KTtcblxuICAvLyBXaXJlIHNpbXVsYXRpb24gZXZlbnRzIHRvIGF1ZGlvLCBVSSwgYW5kIHBlcnNpc3RlbmNlXG4gIHNpbS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4gdWkucmVuZGVyKCkpO1xuICBzaW0ub24oJ3NmeCcsIChrZXkpID0+IGF1ZGlvLnBsYXkoa2V5KSk7XG4gIHNpbS5vbignY29uY2VwdCcsIChkZWYpID0+IHVpLmVucXVldWVDb25jZXB0KGRlZikpO1xuICBzaW0ub24oJ3Bhcml0eVZpY3RvcnknLCAoKSA9PiB1aS5zaG93VmljdG9yeU1vZGFsKCkpO1xuICBzaW0ub24oJ3NhdmVOZWVkZWQnLCAoKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNpbS50b1NhdmVEYXRhKCkpO1xuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IChzaW0uc2NyZWVuID09PSAncGxheWluZycgPyBzaW0udG9TYXZlRGF0YSgpIDogdW5kZWZpbmVkKSwge1xuICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIGtleTogU0FWRV9LRVksXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGQxODIyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW0xhYlNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIFN0YXJ0IHNjZW5lIHdpdGggc2ltdWxhdGlvbiBoYW5kbGUgYW5kIHVubG9jayBTdGFydCBDVEEgb25jZSBzY2VuZSBjcmVhdGUoKSBmaW5pc2hlc1xuICBnYW1lLnNjZW5lLnN0YXJ0KCdMYWJTY2VuZScsIHtcbiAgICBzaW0sXG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgdWkuc2V0UmVhZHkoaGFzU2F2ZWQpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgICAgICBzY29yZTogTWF0aC5yb3VuZCgoMTIwIC0gc2ltLmNvc3RQZXJLZykgKiAxMCArIHNpbS5iYXRjaGVzSGFydmVzdGVkICogMTAwKSxcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2ltLmdldEF2Z1N0ZXJpbGl0eSgpIC8gMzMpKSxcbiAgICAgICAgZnVuZHM6IE1hdGgucm91bmQoc2ltLmZ1bmRzKSxcbiAgICAgICAgY29zdFBlcktnOiBzaW0uY29zdFBlcktnLFxuICAgICAgICB0b3RhbFlpZWxkS2c6IHNpbS50b3RhbFlpZWxkS2csXG4gICAgICAgIGJhdGNoZXNIYXJ2ZXN0ZWQ6IHNpbS5iYXRjaGVzSGFydmVzdGVkLFxuICAgICAgICBzdGVyaWxpdHlBdmc6IHNpbS5nZXRBdmdTdGVyaWxpdHkoKSxcbiAgICAgICAgc2VsZWN0ZWRUYW5rSWQ6IHNpbS5zZWxlY3RlZFRhbmtJZCxcbiAgICAgICAgYWN0aXZlTWljcm9iZXM6IHNpbS5taWNyb2Jlcy5sZW5ndGgsXG4gICAgICAgIHBhcml0eVJlYWNoZWQ6IHNpbS5wYXJpdHlSZWFjaGVkLFxuICAgICAgICBwbGF5ZXI6IHsgeDogc2ltLnNlbGVjdGVkVGFua0lkLCB5OiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHVpLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHRyaWdnZXJIYXJ2ZXN0Rm9yVGVzdCgpIHtcbiAgICAgIHNpbS50YW5rc1swXS5iaW9tYXNzID0gMTAwO1xuICAgICAgc2ltLmhhcnZlc3RUYW5rKDApO1xuICAgIH0sXG4gICAgc3Bhd25NaWNyb2JlRm9yVGVzdCgpIHtcbiAgICAgIHNpbS5zcGF3bk1pY3JvYmUodHJ1ZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdwdW1wJ1xuICB8ICdzcGFyZ2VyJ1xuICB8ICdhbGdhZSdcbiAgfCAnc2NhZmZvbGQnXG4gIHwgJ2hlcGEnXG4gIHwgJ2FsZXJ0J1xuICB8ICdoYXJ2ZXN0JztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjZWxsdWxhcl9oYXJ2ZXN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtX2xhYjogJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHB1bXA6ICdhc3NldHMvYXVkaW8vc2Z4X3B1bXAud2F2JyxcbiAgICAgIHNwYXJnZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NwYXJnZXIud2F2JyxcbiAgICAgIGFsZ2FlOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGdhZS53YXYnLFxuICAgICAgc2NhZmZvbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYWZmb2xkLndhdicsXG4gICAgICBoZXBhOiAnYXNzZXRzL2F1ZGlvL3NmeF9oZXBhLndhdicsXG4gICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxlcnQud2F2JyxcbiAgICAgIGhhcnZlc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2hhcnZlc3Qud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbV9sYWInLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lOiAwLjY1LCByYXRlLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFRBTktfQ09ORklHUyB9IGZyb20gJy4uL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IExhYlNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0nO1xuXG5pbnRlcmZhY2UgVGFua1Zpc3VhbCB7XG4gIGlkOiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdHVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxvY2tCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJ1YmJsZVRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNaWNyb2JlVmlzdWFsIHtcbiAgaWQ6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGhhbG86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogTGFiU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBwaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlcGFXYXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYWxnYWVTdGF0aW9uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjYWZmb2xkU3RhdGlvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoZXBhU3RhdGlvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGF0aW9uTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSB0YW5rVmlzdWFsczogVGFua1Zpc3VhbFtdID0gW107XG4gIHByaXZhdGUgbWljcm9iZVZpc3VhbHM6IE1hcDxudW1iZXIsIE1pY3JvYmVWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGZsb3dEb3RzOiB7IHQ6IG51bWJlcjsgc3BlZWQ6IG51bWJlcjsgdGFua0lkOiBudW1iZXI7IGtpbmQ6ICdhbGdhZScgfCAnc2NhZmZvbGQnIH1bXSA9IFtdO1xuICBwcml2YXRlIGJ1YmJsZXM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgbGlmZTogbnVtYmVyOyBtYXhMaWZlOiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgaGVwYVdhdmVQcm9ncmVzcyA9IC0xO1xuICBwcml2YXRlIGxhYlJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDgwMCwgaDogNjAwIH07XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyBzaW06IExhYlNpbXVsYXRpb247IG9uUmVhZHk/OiAoKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gZGF0YS5vblJlYWR5O1xuICAgIHRoaXMudGFua1Zpc3VhbHMgPSBbXTtcbiAgICB0aGlzLm1pY3JvYmVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5zdGF0aW9uTGFiZWxzID0gW107XG4gICAgdGhpcy5mbG93RG90cyA9IFtdO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMuaGVwYVdhdmVQcm9ncmVzcyA9IC0xO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9mbG9vcicsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFua19waWxvdCcsICdhc3NldHMvc3ByaXRlcy90YW5rX3BpbG90LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFua19pbmR1c3RyaWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3RhbmtfaW5kdXN0cmlhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FsZ2FlX21vZHVsZScsICdhc3NldHMvc3ByaXRlcy9hbGdhZV9tb2R1bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY2FmZm9sZF9zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL3NjYWZmb2xkX3N0YXRpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZXBhX3VuaXQnLCAnYXNzZXRzL3Nwcml0ZXMvaGVwYV91bml0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9iZV90aHJlYXQnLCAnYXNzZXRzL3Nwcml0ZXMvbWljcm9iZV90aHJlYXQucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gU2VhbWxlc3MgZ2xlYW1pbmcgY2xlYW5yb29tIGZsb29yXG4gICAgdGhpcy5mbG9vclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdsYWJfZmxvb3InKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5mbG9vclRpbGUuc2V0VGludCgweGRjZWJmNSk7XG5cbiAgICAvLyBQaXBlbGluZXMgJiBnbG93aW5nIGZsb3cgZ3JhcGhpY3NcbiAgICB0aGlzLnBpcGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYnViYmxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5oZXBhV2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gU3VwcG9ydCBMYWIgRXF1aXBtZW50IFN0YXRpb25zIChMZWZ0IC8gVG9wIHBlcmltZXRlcilcbiAgICB0aGlzLmFsZ2FlU3RhdGlvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2FsZ2FlX21vZHVsZScpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5hbGdhZVN0YXRpb24ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRhbmtzW3RoaXMuc2ltLnNlbGVjdGVkVGFua0lkXTtcbiAgICAgIGlmICh0ICYmIHQudW5sb2NrZWQgJiYgIXQuYWxnYWVDb25uZWN0ZWQpIHtcbiAgICAgICAgdGhpcy5zaW0uaW5zdGFsbEFsZ2FlKHQuaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaW0uZmlyZU1pY3JvU3Bhcmdlcih0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWZmb2xkU3RhdGlvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NjYWZmb2xkX3N0YXRpb24nKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc2NhZmZvbGRTdGF0aW9uLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50YW5rc1t0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZF07XG4gICAgICBpZiAodCAmJiB0LnVubG9ja2VkKSB7XG4gICAgICAgIGlmICh0LnNjYWZmb2xkID09PSAnbm9uZScpIHRoaXMuc2ltLmFwcGx5U2NhZmZvbGQodC5pZCwgJ3NveScpO1xuICAgICAgICBlbHNlIGlmICh0LnNjYWZmb2xkID09PSAnc295JykgdGhpcy5zaW0uYXBwbHlTY2FmZm9sZCh0LmlkLCAnY2VsbHVsb3NlJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmhlcGFTdGF0aW9uID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnaGVwYV91bml0JylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmhlcGFTdGF0aW9uLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJIZXBhQ3VydGFpbigpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2VhZjdmZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxODI2Y2MnLFxuICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgfTtcblxuICAgIHRoaXMuc3RhdGlvbkxhYmVscyA9IFtcbiAgICAgIHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FMR0FFIE9cdTIwODIgVU5JVCcsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDgpLFxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NBRkZPTEQgQkVOQ0gnLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg4KSxcbiAgICAgIHRoaXMuYWRkLnRleHQoMCwgMCwgJ0hFUEEgQUlSIENVUlRBSU4nLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg4KSxcbiAgICBdO1xuXG4gICAgLy8gQ3JlYXRlIDQgaW50ZXJhY3RpdmUgYmlvcmVhY3RvciBiYXkgc3RhdGlvbnNcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBUQU5LX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCByaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHRleEtleSA9IGNmZy50aWVyID09PSAnaW5kdXN0cmlhbCcgPyAndGFua19pbmR1c3RyaWFsJyA6ICd0YW5rX3BpbG90JztcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleEtleSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHRhbmsgPSB0aGlzLnNpbS50YW5rc1tjZmcuaWRdO1xuICAgICAgICBpZiAodGFuay51bmxvY2tlZCAmJiB0YW5rLmJpb21hc3MgPj0gOTkuNSAmJiB0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCA9PT0gY2ZnLmlkKSB7XG4gICAgICAgICAgdGhpcy5zaW0uaGFydmVzdFRhbmsoY2ZnLmlkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RUYW5rKGNmZy5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyOCwgMzYsIDB4MGExNjI0LCAwLjg4KS5zZXRTdHJva2VTdHlsZSgxLCAweDM4ZTBmMCwgMC41NSk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtOCwgYEJBWSAke2NmZy5pZCArIDF9IFx1MDBCNyAke2NmZy52b2x1bWVMaXRlcnN9TGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgOCwgJzAlIEJpb21hc3MnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzJkZTJhMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgbG9ja0JhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYExPQ0tFRFxcbiQke2NmZy51bmxvY2tDb3N0fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZWFmN2ZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBjMWIyYWUwJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA2IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZ0dmeCwgc3ByaXRlLCBsYWJlbEJnLCBsYWJlbFRleHQsIHN0YXR1c1RleHQsIGxvY2tCYWRnZV0pO1xuICAgICAgdGhpcy50YW5rVmlzdWFscy5wdXNoKHtcbiAgICAgICAgaWQ6IGNmZy5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJpbmdHZngsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgc3RhdHVzVGV4dCxcbiAgICAgICAgbG9ja0JhZGdlLFxuICAgICAgICBidWJibGVUaW1lcjogTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTZWVkIGdsb3dpbmcgcGlwZWxpbmUgZG90c1xuICAgICAgZm9yIChsZXQgZCA9IDA7IGQgPCAzOyBkKyspIHtcbiAgICAgICAgdGhpcy5mbG93RG90cy5wdXNoKHsgdDogZCAvIDMsIHNwZWVkOiAwLjM1LCB0YW5rSWQ6IGNmZy5pZCwga2luZDogJ2FsZ2FlJyB9KTtcbiAgICAgICAgdGhpcy5mbG93RG90cy5wdXNoKHsgdDogKGQgKyAwLjUpIC8gMywgc3BlZWQ6IDAuMjgsIHRhbmtJZDogY2ZnLmlkLCBraW5kOiAnc2NhZmZvbGQnIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnNjcmliZSB0byBzaW11bGF0aW9uIHZpc3VhbCBldmVudHNcbiAgICBjb25zdCBvbkhlcGFXYXZlID0gKCk6IHZvaWQgPT4ge1xuICAgICAgdGhpcy5oZXBhV2F2ZVByb2dyZXNzID0gMDtcbiAgICB9O1xuICAgIGNvbnN0IG9uRmxvYXRpbmdUZXh0ID0gKHRhbmtJZDogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkID0+IHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGFua0lkLCB0ZXh0LCBjb2xvcik7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLm9uKCdoZXBhV2F2ZScsIG9uSGVwYVdhdmUpO1xuICAgIHRoaXMuc2ltLm9uKCdmbG9hdGluZ1RleHQnLCBvbkZsb2F0aW5nVGV4dCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ub2ZmKCdoZXBhV2F2ZScsIG9uSGVwYVdhdmUpO1xuICAgICAgdGhpcy5zaW0ub2ZmKCdmbG9hdGluZ1RleHQnLCBvbkZsb2F0aW5nVGV4dCk7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaz8uKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5mbG9vclRpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRUaWxlU2NhbGUoMC4zOCwgMC4zOCk7XG5cbiAgICAvLyBSZXNlcnZlIHJpZ2h0IHNpZGUgZm9yIEluc3BlY3RvciBQYW5lbCwgdG9wIGZvciBIVUQgYmFyLCBhbmQgYm90dG9tIGZvciB0YWJzL3R1dG9yaWFsXG4gICAgY29uc3QgcmlnaHRSZXNlcnZlID0gdyA+IDkwMCA/IDMzMCA6IDI2MjtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaCA8IDQ2MCA/IDQ4IDogNjg7XG4gICAgY29uc3QgbGVmdFBhZCA9IDE0O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGggPCA0NjAgPyAxMDQgOiAxNTg7XG5cbiAgICB0aGlzLmxhYlJlY3QgPSB7XG4gICAgICB4OiBsZWZ0UGFkLFxuICAgICAgeTogdG9wUmVzZXJ2ZSxcbiAgICAgIHc6IE1hdGgubWF4KDI0MCwgdyAtIHJpZ2h0UmVzZXJ2ZSAtIGxlZnRQYWQpLFxuICAgICAgaDogTWF0aC5tYXgoMTYwLCBoIC0gdG9wUmVzZXJ2ZSAtIGJvdHRvbVBhZCksXG4gICAgfTtcblxuICAgIGNvbnN0IHVuaXRTY2FsZSA9IE1hdGgubWF4KDAuMTgsIE1hdGgubWluKDAuMzIsIE1hdGgubWluKHRoaXMubGFiUmVjdC53IC8gMTA4MCwgdGhpcy5sYWJSZWN0LmggLyA1NDApKSk7XG5cbiAgICAvLyBQb3NpdGlvbiBwZXJpcGhlcmFsIGVxdWlwbWVudCBhbG9uZyB0aGUgbGVmdCBzaWRlIG9mIHRoZSBjbGVhbnJvb20gKGNsZWFyIG9mIGJvdHRvbSBiYW5uZXIpXG4gICAgY29uc3QgZXFYID0gdGhpcy5sYWJSZWN0LnggKyB0aGlzLmxhYlJlY3QudyAqIDAuMTE7XG4gICAgY29uc3QgZXFZMSA9IHRoaXMubGFiUmVjdC55ICsgdGhpcy5sYWJSZWN0LmggKiAwLjE2O1xuICAgIGNvbnN0IGVxWTIgPSB0aGlzLmxhYlJlY3QueSArIHRoaXMubGFiUmVjdC5oICogMC40OTtcbiAgICBjb25zdCBlcVkzID0gdGhpcy5sYWJSZWN0LnkgKyB0aGlzLmxhYlJlY3QuaCAqIDAuODI7XG5cbiAgICB0aGlzLmFsZ2FlU3RhdGlvbi5zZXRQb3NpdGlvbihlcVgsIGVxWTEpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDAuOTApO1xuICAgIHRoaXMuc2NhZmZvbGRTdGF0aW9uLnNldFBvc2l0aW9uKGVxWCwgZXFZMikuc2V0U2NhbGUodW5pdFNjYWxlICogMC45MCk7XG4gICAgdGhpcy5oZXBhU3RhdGlvbi5zZXRQb3NpdGlvbihlcVgsIGVxWTMpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDAuOTApO1xuXG4gICAgY29uc3QgbGFiZWxPZmZzZXQgPSAxMjggKiB1bml0U2NhbGUgKiAwLjkwICsgMztcbiAgICB0aGlzLnN0YXRpb25MYWJlbHNbMF0uc2V0UG9zaXRpb24oZXFYLCBlcVkxICsgbGFiZWxPZmZzZXQpO1xuICAgIHRoaXMuc3RhdGlvbkxhYmVsc1sxXS5zZXRQb3NpdGlvbihlcVgsIGVxWTIgKyBsYWJlbE9mZnNldCk7XG4gICAgdGhpcy5zdGF0aW9uTGFiZWxzWzJdLnNldFBvc2l0aW9uKGVxWCwgZXFZMyArIGxhYmVsT2Zmc2V0KTtcblxuICAgIC8vIFBvc2l0aW9uIHRoZSA0IGJpb3JlYWN0b3JzIGNsZWFubHkgaW4gYSAyeDIgZ3JpZCBpbiB0aGUgbWFpbiBmbG9vciBhcmVhXG4gICAgY29uc3QgdGFua0Jhc2VTY2FsZSA9IE1hdGgubWF4KDAuMTYsIE1hdGgubWluKDAuMzAsIE1hdGgubWluKHRoaXMubGFiUmVjdC53IC8gMTIyMCwgdGhpcy5sYWJSZWN0LmggLyA2NDApKSk7XG5cbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGFua1Zpc3VhbHMpIHtcbiAgICAgIGNvbnN0IGNmZyA9IFRBTktfQ09ORklHU1t0di5pZF07XG4gICAgICBjb25zdCB0eCA9IHRoaXMubGFiUmVjdC54ICsgdGhpcy5sYWJSZWN0LncgKiAoMC4yMiArIGNmZy5ub3JtWCAqIDAuNzgpO1xuICAgICAgY29uc3Qgcm93Tm9ybVkgPSBjZmcuaWQgPCAyID8gMC4yNCA6IDAuNzU7XG4gICAgICBjb25zdCB0eSA9IHRoaXMubGFiUmVjdC55ICsgdGhpcy5sYWJSZWN0LmggKiByb3dOb3JtWTtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRQb3NpdGlvbih0eCwgdHkpO1xuXG4gICAgICBjb25zdCBzY2FsZSA9IGNmZy50aWVyID09PSAnaW5kdXN0cmlhbCcgPyB0YW5rQmFzZVNjYWxlICogMS4wNCA6IHRhbmtCYXNlU2NhbGUgKiAwLjk0O1xuICAgICAgdHYuc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcblxuICAgICAgY29uc3QgYmFkZ2VZID0gTWF0aC5yb3VuZCgxNzYgKiBzY2FsZSkgKyAxODtcbiAgICAgIHR2LmxhYmVsQmcuc2V0UG9zaXRpb24oMCwgYmFkZ2VZKTtcbiAgICAgIHR2LmxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCBiYWRnZVkgLSA4KTtcbiAgICAgIHR2LnN0YXR1c1RleHQuc2V0UG9zaXRpb24oMCwgYmFkZ2VZICsgOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRUYW5rU2NyZWVuUG9zKHRhbmtJZDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB0diA9IHRoaXMudGFua1Zpc3VhbHNbdGFua0lkXTtcbiAgICByZXR1cm4gdHYgPyB7IHg6IHR2LmNvbnRhaW5lci54LCB5OiB0di5jb250YWluZXIueSB9IDogeyB4OiB0aGlzLmxhYlJlY3QueCArIDIwMCwgeTogdGhpcy5sYWJSZWN0LnkgKyAyMDAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQodGFua0lkOiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0VGFua1NjcmVlblBvcyh0YW5rSWQpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBvcy54LCBwb3MueSAtIDM4LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTIxZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyOCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiBwb3MueSAtIDkyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTE1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBmbG9vciBzaGltbWVyXG4gICAgdGhpcy5kcmF3UGlwZWxpbmVzQW5kRmxvdyhkdCk7XG4gICAgdGhpcy51cGRhdGVUYW5rVmlzdWFscyhkdCk7XG4gICAgdGhpcy51cGRhdGVNaWNyb2JlVmlzdWFscyhkdCk7XG4gICAgdGhpcy51cGRhdGVCdWJibGVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUhlcGFXYXZlKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BpcGVsaW5lc0FuZEZsb3coZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnBpcGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYWxnYWVQb3MgPSB7IHg6IHRoaXMuYWxnYWVTdGF0aW9uLngsIHk6IHRoaXMuYWxnYWVTdGF0aW9uLnkgfTtcbiAgICBjb25zdCBzY2FmUG9zID0geyB4OiB0aGlzLnNjYWZmb2xkU3RhdGlvbi54LCB5OiB0aGlzLnNjYWZmb2xkU3RhdGlvbi55IH07XG5cbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGFua1Zpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHRhbmsgPSB0aGlzLnNpbS50YW5rc1t0di5pZF07XG4gICAgICBjb25zdCB0eCA9IHR2LmNvbnRhaW5lci54O1xuICAgICAgY29uc3QgdHkgPSB0di5jb250YWluZXIueTtcblxuICAgICAgLy8gQmFzZSBzdGFpbmxlc3MgcGlwZSBmcm9tIEFsZ2FlIE8yIFVuaXQgdG8gdGFua1xuICAgICAgZy5saW5lU3R5bGUoNSwgdGFuay5hbGdhZUNvbm5lY3RlZCA/IDB4MTY1ZTUyIDogMHgzYjRlNjAsIHRhbmsudW5sb2NrZWQgPyAwLjg1IDogMC4zKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhhbGdhZVBvcy54ICsgMjQsIGFsZ2FlUG9zLnkpO1xuICAgICAgZy5saW5lVG8odHgsIGFsZ2FlUG9zLnkpO1xuICAgICAgZy5saW5lVG8odHgsIHR5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBJbm5lciBnbG93aW5nIGxpbmUgaWYgQWxnYWUgQ28tQ3VsdHVyZSBjb25uZWN0ZWRcbiAgICAgIGlmICh0YW5rLnVubG9ja2VkICYmIHRhbmsuYWxnYWVDb25uZWN0ZWQpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHgyZGUyYTAsIDAuOSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGFsZ2FlUG9zLnggKyAyNCwgYWxnYWVQb3MueSk7XG4gICAgICAgIGcubGluZVRvKHR4LCBhbGdhZVBvcy55KTtcbiAgICAgICAgZy5saW5lVG8odHgsIHR5KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjYWZmb2xkIGRlbGl2ZXJ5IHJhaWxcbiAgICAgIGlmICh0YW5rLnVubG9ja2VkICYmIHRhbmsuc2NhZmZvbGQgIT09ICdub25lJykge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCB0YW5rLnNjYWZmb2xkID09PSAnY2VsbHVsb3NlJyA/IDB4N2RlNGZmIDogMHhmNWI5NDIsIDAuNzUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzY2FmUG9zLnggKyAyNCwgc2NhZlBvcy55KTtcbiAgICAgICAgZy5saW5lVG8odHggLSAxOCwgc2NhZlBvcy55KTtcbiAgICAgICAgZy5saW5lVG8odHggLSAxOCwgdHkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBnbG93aW5nIG51dHJpZW50L08yIGZsb3cgcHVsc2VzIGFsb25nIGNvbm5lY3RlZCBwaXBlc1xuICAgIGZvciAoY29uc3QgZG90IG9mIHRoaXMuZmxvd0RvdHMpIHtcbiAgICAgIGNvbnN0IHRhbmsgPSB0aGlzLnNpbS50YW5rc1tkb3QudGFua0lkXTtcbiAgICAgIGlmICghdGFuayB8fCAhdGFuay51bmxvY2tlZCkgY29udGludWU7XG4gICAgICBpZiAoZG90LmtpbmQgPT09ICdhbGdhZScgJiYgIXRhbmsuYWxnYWVDb25uZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKGRvdC5raW5kID09PSAnc2NhZmZvbGQnICYmIHRhbmsuc2NhZmZvbGQgPT09ICdub25lJykgY29udGludWU7XG5cbiAgICAgIGRvdC50ID0gKGRvdC50ICsgZG90LnNwZWVkICogZHQpICUgMTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gZG90LmtpbmQgPT09ICdhbGdhZScgPyBhbGdhZVBvcyA6IHNjYWZQb3M7XG4gICAgICBjb25zdCBlbmQgPSB0aGlzLmdldFRhbmtTY3JlZW5Qb3MoZG90LnRhbmtJZCk7XG4gICAgICBjb25zdCBtaWRYID0gZG90LmtpbmQgPT09ICdhbGdhZScgPyBlbmQueCA6IGVuZC54IC0gMTg7XG4gICAgICBjb25zdCBtaWRZID0gc3RhcnQueTtcblxuICAgICAgbGV0IHB4ID0gc3RhcnQueDtcbiAgICAgIGxldCBweSA9IHN0YXJ0Lnk7XG4gICAgICBpZiAoZG90LnQgPCAwLjUpIHtcbiAgICAgICAgY29uc3QgdSA9IGRvdC50ICogMjtcbiAgICAgICAgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnQueCArIDI0LCBtaWRYLCB1KTtcbiAgICAgICAgcHkgPSBtaWRZO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgdSA9IChkb3QudCAtIDAuNSkgKiAyO1xuICAgICAgICBweCA9IG1pZFg7XG4gICAgICAgIHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKG1pZFksIGVuZC55LCB1KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY29sb3IgPSBkb3Qua2luZCA9PT0gJ2FsZ2FlJyA/IDB4NWNmN2JmIDogdGFuay5zY2FmZm9sZCA9PT0gJ2NlbGx1bG9zZScgPyAweGEzZTlmZiA6IDB4ZmZjZjY2O1xuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIDAuOTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgMy42KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRhbmtWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0Tm93ID0gdGhpcy50aW1lLm5vdyAqIDAuMDA0O1xuXG4gICAgZm9yIChjb25zdCB0diBvZiB0aGlzLnRhbmtWaXN1YWxzKSB7XG4gICAgICBjb25zdCB0YW5rID0gdGhpcy5zaW0udGFua3NbdHYuaWRdO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkVGFua0lkID09PSB0di5pZDtcbiAgICAgIGNvbnN0IHIgPSAxNzUgKiB0di5zcHJpdGUuc2NhbGVYO1xuXG4gICAgICB0di5yaW5nR2Z4LmNsZWFyKCk7XG5cbiAgICAgIGlmICghdGFuay51bmxvY2tlZCkge1xuICAgICAgICB0di5zcHJpdGUuc2V0QWxwaGEoMC4zNik7XG4gICAgICAgIHR2LmxvY2tCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0di5zdGF0dXNUZXh0LnNldFRleHQoJ0xvY2tlZCBCYXknKS5zZXRDb2xvcignIzk0YjBjNycpO1xuICAgICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICAgIHR2LnJpbmdHZngubGluZVN0eWxlKDMsIDB4MzhlMGYwLCAwLjcpO1xuICAgICAgICAgIHR2LnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHIgKyAxMCk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHR2LnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgIHR2LmxvY2tCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gR2VudGxlIGFnaXRhdGlvbiBzcGluIG9uIHRoZSB2aWV3cG9ydCBmZWVsIHZpYSBzdWJ0bGUgYnJlYXRoaW5nIHB1bHNlXG4gICAgICBjb25zdCByZWFkeSA9IHRhbmsuYmlvbWFzcyA+PSA5OS41O1xuICAgICAgaWYgKHJlYWR5KSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHROb3cgKiAyLjIpICogMC4wMztcbiAgICAgICAgdHYucmluZ0dmeC5saW5lU3R5bGUoNSwgMHhmZmU0NWUsIDAuOTUpO1xuICAgICAgICB0di5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCAociArIDEyKSAqIHB1bHNlKTtcbiAgICAgICAgdHYuc3RhdHVzVGV4dC5zZXRUZXh0KCdIQVJWRVNUIFJFQURZIScpLnNldENvbG9yKCcjZmZlNDVlJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPdXRlciBCaW9tYXNzIFByb2dyZXNzIEFyY1xuICAgICAgICB0di5yaW5nR2Z4LmxpbmVTdHlsZSg2LCAweDBiMTgyNiwgMC44NSk7XG4gICAgICAgIHR2LnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHIgKyAxMCk7XG5cbiAgICAgICAgY29uc3QgZW5kQW5nbGUgPSAtTWF0aC5QSSAvIDIgKyAoTWF0aC5QSSAqIDIgKiB0YW5rLmJpb21hc3MpIC8gMTAwO1xuICAgICAgICB0di5yaW5nR2Z4LmxpbmVTdHlsZSg1LCB0YW5rLmNvbnRhbWluYXRlZCA/IDB4ZmY1Yzc3IDogMHgyZGUyYTAsIDAuOTUpO1xuICAgICAgICB0di5yaW5nR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0di5yaW5nR2Z4LmFyYygwLCAwLCByICsgMTAsIC1NYXRoLlBJIC8gMiwgZW5kQW5nbGUsIGZhbHNlKTtcbiAgICAgICAgdHYucmluZ0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gSW5uZXIgQnJvdGggJiBPeHlnZW4gbWluaSBzaWRlLWFyY3NcbiAgICAgICAgY29uc3QgbzJBbmdsZSA9IC1NYXRoLlBJIC8gMiArIChNYXRoLlBJICogMiAqIHRhbmsub3h5Z2VuKSAvIDEwMDtcbiAgICAgICAgdHYucmluZ0dmeC5saW5lU3R5bGUoMywgdGFuay5veHlnZW4gPCAyNSA/IDB4ZjU5YzJmIDogMHgzOGUwZjAsIDAuODUpO1xuICAgICAgICB0di5yaW5nR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0di5yaW5nR2Z4LmFyYygwLCAwLCByICsgMiwgLU1hdGguUEkgLyAyLCBvMkFuZ2xlLCBmYWxzZSk7XG4gICAgICAgIHR2LnJpbmdHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIHR2LnN0YXR1c1RleHRcbiAgICAgICAgICAuc2V0VGV4dChgJHtNYXRoLmZsb29yKHRhbmsuYmlvbWFzcyl9JSB8IE8yICR7TWF0aC5mbG9vcih0YW5rLm94eWdlbil9JWApXG4gICAgICAgICAgLnNldENvbG9yKHRhbmsuY29udGFtaW5hdGVkID8gJyNmZjVjNzcnIDogdGFuay5icm90aCA8IDI1IHx8IHRhbmsub3h5Z2VuIDwgMjUgPyAnI2Y1Yjk0MicgOiAnIzJkZTJhMCcpO1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICB0di5yaW5nR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgICB0di5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCByICsgMTcpO1xuICAgICAgfVxuXG4gICAgICAvLyBCdWJibGluZyBveHlnZW4gcGVyZnVzaW9uIHBhcnRpY2xlcyBpbnNpZGUgdmlld3BvcnRcbiAgICAgIHR2LmJ1YmJsZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHR2LmJ1YmJsZVRpbWVyIDw9IDAgJiYgIXRoaXMuc2ltLnBhdXNlZCkge1xuICAgICAgICBjb25zdCBmYXN0ID0gdGFuay5zcGFyZ2VyRmxhc2ggPiAwIHx8IHRhbmsuYWxnYWVDb25uZWN0ZWQ7XG4gICAgICAgIHR2LmJ1YmJsZVRpbWVyID0gZmFzdCA/IDAuMTQgOiAwLjM0O1xuICAgICAgICBjb25zdCBzcHJlYWQgPSByICogMC40MjtcbiAgICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICAgIHg6IHR2LmNvbnRhaW5lci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc3ByZWFkLFxuICAgICAgICAgIHk6IHR2LmNvbnRhaW5lci55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc3ByZWFkLFxuICAgICAgICAgIHI6IGZhc3QgPyAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41IDogMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICAgIGNvbG9yOiB0YW5rLnNwYXJnZXJGbGFzaCA+IDAgPyAweGEzZjdmZiA6IHRhbmsuYWxnYWVDb25uZWN0ZWQgPyAweDVjZjdiZiA6IDB4MzhlMGYwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1pY3JvYmVWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLnNpbS5taWNyb2Jlcykge1xuICAgICAgYWN0aXZlSWRzLmFkZChtLmlkKTtcbiAgICAgIGNvbnN0IHB4ID0gdGhpcy5sYWJSZWN0LnggKyB0aGlzLmxhYlJlY3QudyAqICgwLjIwICsgbS54ICogMC44Mik7XG4gICAgICBjb25zdCBweSA9IHRoaXMubGFiUmVjdC55ICsgdGhpcy5sYWJSZWN0LmggKiAoMC4wNCArIG0ueSAqIDAuOTIpO1xuXG4gICAgICBsZXQgbXYgPSB0aGlzLm1pY3JvYmVWaXN1YWxzLmdldChtLmlkKTtcbiAgICAgIGlmICghbXYpIHtcbiAgICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkLmNpcmNsZShweCwgcHksIDI2LCAweGZmNWM3NywgMC4yOCkuc2V0RGVwdGgoMTgpO1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZShweCwgcHksICdtaWNyb2JlX3RocmVhdCcpXG4gICAgICAgICAgLnNldFNjYWxlKDAuMjIpXG4gICAgICAgICAgLnNldERlcHRoKDE5KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5zaW0udGFwTWljcm9iZShtLmlkKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgbXYgPSB7IGlkOiBtLmlkLCBzcHJpdGUsIGhhbG8gfTtcbiAgICAgICAgdGhpcy5taWNyb2JlVmlzdWFscy5zZXQobS5pZCwgbXYpO1xuICAgICAgfVxuXG4gICAgICBtdi5zcHJpdGUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIG12LnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDEuNDtcbiAgICAgIG12LmhhbG8uc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxKSAqIDAuMTg7XG4gICAgICBtdi5oYWxvLnNldFNjYWxlKHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyBDbGVhbnVwIHJlbW92ZWQgbWljcm9iZXNcbiAgICBmb3IgKGNvbnN0IFtpZCwgbXZdIG9mIHRoaXMubWljcm9iZVZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIG12LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIG12LmhhbG8uZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm1pY3JvYmVWaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCdWJibGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5idWJibGVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1YmJsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1YmJsZXNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBiLnkgLT0gMTQgKiBkdDtcbiAgICAgIGlmIChiLmxpZmUgPj0gYi5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuYnViYmxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIGIubGlmZSAvIGIubWF4TGlmZSkgKiAwLjc4O1xuICAgICAgZy5saW5lU3R5bGUoMS40LCBiLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhlcGFXYXZlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5oZXBhV2F2ZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuaGVwYVdhdmVQcm9ncmVzcyA8IDApIHJldHVybjtcblxuICAgIHRoaXMuaGVwYVdhdmVQcm9ncmVzcyArPSBkdCAqIDEuNjU7XG4gICAgaWYgKHRoaXMuaGVwYVdhdmVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICB0aGlzLmhlcGFXYXZlUHJvZ3Jlc3MgPSAtMTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzd2VlcFggPSB0aGlzLmxhYlJlY3QueCArIHRoaXMubGFiUmVjdC53ICogdGhpcy5oZXBhV2F2ZVByb2dyZXNzO1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4odGhpcy5oZXBhV2F2ZVByb2dyZXNzICogTWF0aC5QSSkgKiAwLjU1O1xuICAgIGcuZmlsbFN0eWxlKDB4N2RlNGZmLCBhbHBoYSAqIDAuNDUpO1xuICAgIGcuZmlsbFJlY3Qoc3dlZXBYIC0gMzgsIHRoaXMubGFiUmVjdC55LCA3NiwgdGhpcy5sYWJSZWN0LmgpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4ZDlmYmZmLCBhbHBoYSk7XG4gICAgZy5saW5lQmV0d2Vlbihzd2VlcFgsIHRoaXMubGFiUmVjdC55LCBzd2VlcFgsIHRoaXMubGFiUmVjdC55ICsgdGhpcy5sYWJSZWN0LmgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0RGVmaW5pdGlvbiwgVGFua0NvbmZpZywgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUQU5LX0NPTkZJR1M6IFRhbmtDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIG5hbWU6ICdCYXkgMSBcdTAwQjcgNTBMIFBpbG90JyxcbiAgICB2b2x1bWVMaXRlcnM6IDUwLFxuICAgIHRpZXI6ICdwaWxvdCcsXG4gICAgdW5sb2NrQ29zdDogMCxcbiAgICBiYXNlWWllbGRLZzogNC4wLFxuICAgIGJyb3RoUmVmaWxsQ29zdDogMTEwLFxuICAgIGJhc2VQYXlvdXQ6IDY4MCxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBhY3Qgc3RhcnRlciBzdGFpbmxlc3Mtc3RlZWwgYmlvcmVhY3RvciBmb3IgcGVyZmVjdGluZyB5b3VyIG11c2NsZSBjZWxsIHJlY2lwZS4nLFxuICAgIG5vcm1YOiAwLjMwLFxuICAgIG5vcm1ZOiAwLjM2LFxuICB9LFxuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0JheSAyIFx1MDBCNyAxNTBMIFNjYWxlLVVwJyxcbiAgICB2b2x1bWVMaXRlcnM6IDE1MCxcbiAgICB0aWVyOiAncGlsb3QnLFxuICAgIHVubG9ja0Nvc3Q6IDE1MDAsXG4gICAgYmFzZVlpZWxkS2c6IDExLjAsXG4gICAgYnJvdGhSZWZpbGxDb3N0OiAxNjAsXG4gICAgYmFzZVBheW91dDogMTM1MCxcbiAgICBkZXNjcmlwdGlvbjogJ01pZC1zaXplIHNjYWxlLXVwIGJpb3JlYWN0b3IgdGhhdCB0cmlwbGVzIGJpb21hc3Mgb3V0cHV0IGFuZCBkcm9wcyBjb3N0IHBlciBrZy4nLFxuICAgIG5vcm1YOiAwLjYyLFxuICAgIG5vcm1ZOiAwLjM2LFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ0JheSAzIFx1MDBCNyA1MDBMIENvbW1lcmNpYWwnLFxuICAgIHZvbHVtZUxpdGVyczogNTAwLFxuICAgIHRpZXI6ICdpbmR1c3RyaWFsJyxcbiAgICB1bmxvY2tDb3N0OiAzNDAwLFxuICAgIGJhc2VZaWVsZEtnOiAyOC4wLFxuICAgIGJyb3RoUmVmaWxsQ29zdDogMjIwLFxuICAgIGJhc2VQYXlvdXQ6IDI2NTAsXG4gICAgZGVzY3JpcHRpb246ICdDb21tZXJjaWFsIHN0YWlubGVzcyB2YXQgd2l0aCBoaWdoLXZvbHVtZSBhZ2l0YXRvcnMgZm9yIG1ham9yIGVjb25vbXktb2Ytc2NhbGUgc2F2aW5ncy4nLFxuICAgIG5vcm1YOiAwLjMwLFxuICAgIG5vcm1ZOiAwLjcyLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0JheSA0IFx1MDBCNyAxMDAwTCBNZWdhLVZhdCcsXG4gICAgdm9sdW1lTGl0ZXJzOiAxMDAwLFxuICAgIHRpZXI6ICdpbmR1c3RyaWFsJyxcbiAgICB1bmxvY2tDb3N0OiA2MjAwLFxuICAgIGJhc2VZaWVsZEtnOiA1NS4wLFxuICAgIGJyb3RoUmVmaWxsQ29zdDogMjgwLFxuICAgIGJhc2VQYXlvdXQ6IDQ0MDAsXG4gICAgZGVzY3JpcHRpb246ICdGbGFnc2hpcCBzdXBlcm1hcmtldC1zY2FsZSBiaW9yZWFjdG9yIGNhcGFibGUgb2YgZHJpdmluZyBjdWx0dXJlZCBtZWF0IHRvICQxMi9rZyBwcmljZSBwYXJpdHkhJyxcbiAgICBub3JtWDogMC42MixcbiAgICBub3JtWTogMC43MixcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdERlZmluaXRpb24+ID0ge1xuICB3ZWxjb21lX2Jpb3JlYWN0b3I6IHtcbiAgICBpZDogJ3dlbGNvbWVfYmlvcmVhY3RvcicsXG4gICAgdGFnOiAnQ2VsbHVsYXIgQWdyaWN1bHR1cmUgMTAxJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gQ2VsbHVsYXIgSGFydmVzdCBMYWIhJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0luc3RlYWQgb2YgcmFpc2luZyBhIHdob2xlIGNvdyBmb3IgeWVhcnMganVzdCB0byBlYXQgaXRzIG11c2NsZSwgYSBiaW9yZWFjdG9yIGdpdmVzIHJlYWwgYW5pbWFsIG11c2NsZSBjZWxscyBhIHdhcm0sIHN0ZXJpbGUgaG9tZSB3aXRoIGZvb2QgYW5kIG94eWdlbiBzbyB0aGV5IG11bHRpcGx5IG5hdHVyYWxseSBpbiBkYXlzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTdGFpbmxlc3Mtc3RlZWwgYmlvcmVhY3RvcnMgKGNhbGxlZCBjdWx0aXZhdG9ycykgd29yayBhIGxvdCBsaWtlIGdpYW50IGdsZWFtaW5nIGJyZXdlcnkgdGFua3NcdTIwMTRleGNlcHQgdGhleSBncm93IHByb3RlaW4tcmljaCBtdXNjbGUgYW5kIGZhdCBjZWxscyB1c2luZyBmYXIgbGVzcyBsYW5kIGFuZCB3YXRlci4nLFxuICB9LFxuICBudXRyaWVudF9icm90aDoge1xuICAgIGlkOiAnbnV0cmllbnRfYnJvdGgnLFxuICAgIHRhZzogJ0NlbGwgTnV0cml0aW9uJyxcbiAgICB0aXRsZTogJ051dHJpZW50IEJyb3RoICYgR3Jvd3RoIEZhY3RvcnMnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnTnV0cmllbnQgYnJvdGggaXMgdGhlIGxpcXVpZCBcInNtb290aGllXCIgb2YgYW1pbm8gYWNpZHMsIHN1Z2Fycywgdml0YW1pbnMsIGFuZCBzcGVjaWFsIHNpZ25hbGluZyBwcm90ZWlucyBjYWxsZWQgR3Jvd3RoIEZhY3RvcnMgdGhhdCB0ZWxsIG11c2NsZSBjZWxscyB3aGVuIHRvIGRpdmlkZS4gSGlnaGVyIGdyb3d0aC1mYWN0b3Igc2V0dGluZ3Mgc3BlZWQgdXAgZ3Jvd3RoLCBidXQgY29zdCBtb3JlIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdJbiByZWFsIGN1bHR1cmVkLW1lYXQgc3RhcnR1cHMsIGdyb3d0aCBmYWN0b3JzIHdlcmUgb25jZSB0aGUgbW9zdCBleHBlbnNpdmUgaW5ncmVkaWVudC4gRW5naW5lZXJzIHVzZSBwcmVjaXNpb24gZmVybWVudGF0aW9uIGFuZCBzbWFydCBkb3NpbmcgKEVjby9CYWxhbmNlZCBtb2RlcykgdG8gY3V0IGJyb3RoIGNvc3RzIGJ5IG92ZXIgOTAlLicsXG4gIH0sXG4gIG94eWdlbl9wZXJmdXNpb246IHtcbiAgICBpZDogJ294eWdlbl9wZXJmdXNpb24nLFxuICAgIHRhZzogJ1Jlc3BpcmF0aW9uICYgUGVyZnVzaW9uJyxcbiAgICB0aXRsZTogJ094eWdlbiBQZXJmdXNpb24gJiBBbGdhZSBDby1DdWx0dXJlJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0dyb3dpbmcgbXVzY2xlIGNlbGxzIGJyZWF0aGUgb3h5Z2VuIGp1c3QgbGlrZSB5b3UgZG8hIEEgTWljcm8tU3BhcmdlciBibGFzdHMgZW1lcmdlbmN5IHRpbnkgb3h5Z2VuIGJ1YmJsZXMgaW50byB0aGUgdGFuaywgd2hpbGUgYSBQaG90b3N5bnRoZXRpYyBBbGdhZSBDby1DdWx0dXJlIHVzZXMgbGlnaHQgYW5kIGxpdmluZyBncmVlbiBhbGdhZSB0byBzdXBwbHkgc3RlYWR5LCBsb3ctY29zdCBveHlnZW4gYXV0b21hdGljYWxseS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBiaW9wcm9jZXNzIGVuZ2luZWVycyBhcmUgdGVzdGluZyBzeW1iaW90aWMgYWxnYWUgcGhvdG9iaW9yZWFjdG9ycyBhbG9uZ3NpZGUgYW5pbWFsIGNlbGxzOiB0aGUgbXVzY2xlIGNlbGxzIGV4aGFsZSBDT1x1MjA4MiwgYW5kIHRoZSBhbGdhZSB0dXJuIHRoYXQgQ09cdTIwODIgcmlnaHQgYmFjayBpbnRvIGZyZXNoIG94eWdlbiEnLFxuICB9LFxuICBzY2FmZm9sZGluZzoge1xuICAgIGlkOiAnc2NhZmZvbGRpbmcnLFxuICAgIHRhZzogJ1Rpc3N1ZSBFbmdpbmVlcmluZycsXG4gICAgdGl0bGU6ICdQbGFudC1CYXNlZCBUZXh0dXJlZCBTY2FmZm9sZGluZycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaXRob3V0IGEgZnJhbWUgdG8gaG9sZCBvbnRvLCBtdXNjbGUgY2VsbHMgZ3JvdyBpbnRvIGEgbG9vc2UgbGlxdWlkLiBFZGlibGUgcGxhbnQtYmFzZWQgc2NhZmZvbGRzXHUyMDE0bGlrZSBwb3JvdXMgU295LVByb3RlaW4gTWF0cmljZXMgb3IgYWxpZ25lZCBFbGVjdHJvc3B1biBDZWxsdWxvc2UgTWVzaGVzXHUyMDE0Z2l2ZSBjZWxscyB0aW55IGNsaW1iaW5nIHRyZWxsaXNlcyBzbyB0aGV5IGZvcm0gcmVhbCwgY2hld3kgbWVhdCB0ZXh0dXJlLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdGb29kIHNjaWVudGlzdHMgc3BpbiBwbGFudCBmaWJlcnMgKHNpbWlsYXIgdG8gY290dG9uIGNhbmR5IG1hY2hpbmVzIGF0IGEgbWljcm9zY29waWMgc2NhbGUhKSBzbyBtdXNjbGUgZmliZXJzIGxpbmUgdXAgaW4gcGFyYWxsZWwgYnVuZGxlcywgY3JlYXRpbmcgcmVhbGlzdGljIGJ1cmdlciBwYXR0aWVzIGFuZCB3aG9sZS1jdXQgc3RlYWtzLicsXG4gIH0sXG4gIGhlcGFfc3RlcmlsaXR5OiB7XG4gICAgaWQ6ICdoZXBhX3N0ZXJpbGl0eScsXG4gICAgdGFnOiAnQ2xlYW5yb29tIEJpb3NlY3VyaXR5JyxcbiAgICB0aXRsZTogJ0hFUEEgQWlyIEN1cnRhaW5zICYgU3RlcmlsaXR5JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0JlY2F1c2UgYW5pbWFsIGNlbGxzIGdyb3cgc2xvd2x5IGNvbXBhcmVkIHRvIHdpbGQgYmFjdGVyaWEsIGV2ZW4gYSBmZXcgYWlyYm9ybmUgbWljcm9iZXMgY2FuIHNwb2lsIGEgdGFuay4gRmlyaW5nIHRoZSBIRVBBIEFpciBDdXJ0YWluIHN3ZWVwcyB1bHRyYS1maWx0ZXJlZCBzdGVyaWxlIGFpciBhY3Jvc3MgdGhlIGxhYiB0byBibG9jayBjb250YW1pbmFudHMgYmVmb3JlIHRoZXkgcmVhY2ggeW91ciBiaW9yZWFjdG9ycy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBjZWxsdWxhci1hZ3JpY3VsdHVyZSBjbGVhbnJvb21zIHVzZSBob3NwaXRhbC1ncmFkZSBIRVBBIGZpbHRlcnMgYW5kIHBvc2l0aXZlIGFpciBwcmVzc3VyZSBzbyBjdWx0dXJlZCBtZWF0IHN0YXlzIDEwMCUgc2FmZSB3aXRob3V0IG5lZWRpbmcgcm91dGluZSBhbnRpYmlvdGljcy4nLFxuICB9LFxuICBwcmljZV9wYXJpdHk6IHtcbiAgICBpZDogJ3ByaWNlX3Bhcml0eScsXG4gICAgdGFnOiAnRm9vZCBFY29ub21pY3MnLFxuICAgIHRpdGxlOiAnRWNvbm9taWVzIG9mIFNjYWxlICYgUHJpY2UgUGFyaXR5JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1ByaWNlIFBhcml0eSBtZWFucyBtYWtpbmcgY3VsdHVyZWQgbWVhdCBjb3N0IGFib3V0IHRoZSBzYW1lIGFzIHJlZ3VsYXIgZ3JvY2VyeS1zdG9yZSBtZWF0ICgkMTIva2cpLiBVbmxvY2tpbmcgbGFyZ2VyIGJpb3JlYWN0b3JzLCBjb25uZWN0aW5nIGFsZ2FlIG94eWdlbiwgYW5kIG1hc3RlcmluZyBzY2FmZm9sZGluZyBkcmFtYXRpY2FsbHkgbG93ZXJzIHlvdXIgY29zdCBwZXIga2lsb2dyYW0hJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1RoZSB2ZXJ5IGZpcnN0IGxhYi1ncm93biBidXJnZXIgaW4gMjAxMyBjb3N0IG92ZXIgJDMwMCwwMDAhIEJ5IHNjYWxpbmcgdXAgdG8gbGFyZ2UgZm9vZC1ncmFkZSBiaW9yZWFjdG9ycyBhbmQgcmVjeWNsaW5nIG51dHJpZW50cywgZW5naW5lZXJzIGFyZSByYWNpbmcgdG8gYnJpbmcgY3VsdHVyZWQgbWVhdCB0byBldmVyeWRheSBzdXBlcm1hcmtldCBwcmljZXMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3NlbGVjdF90YW5rJyxcbiAgICB0aXRsZTogJzEuIEluc3BlY3QgUGlsb3QgQmlvcmVhY3RvcicsXG4gICAgYm9keTogJ1RhcCBCYXkgMSAodGhlIGdsZWFtaW5nIHN0YWlubGVzcyB0YW5rIG9uIHRoZSBsYWIgZmxvb3IpIHRvIGNoZWNrIGl0cyBsaXZlIG51dHJpZW50IGFuZCBveHlnZW4gZ2F1Z2VzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlZmlsbF9icm90aCcsXG4gICAgdGl0bGU6ICcyLiBGZWVkIHRoZSBNdXNjbGUgQ2VsbHMnLFxuICAgIGJvZHk6ICdDbGljayBcIlJlZmlsbCBCcm90aFwiIGluIHRoZSByaWdodCBwYW5lbCB0byB0b3AgdXAgYW1pbm8gYWNpZHMgYW5kIGdyb3d0aCBmYWN0b3JzIHNvIGNlbGxzIG11bHRpcGx5IHF1aWNrbHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYm9vc3Rfb3h5Z2VuJyxcbiAgICB0aXRsZTogJzMuIEJvb3N0IERpc3NvbHZlZCBPeHlnZW4nLFxuICAgIGJvZHk6ICdDbGljayBcIk1pY3JvLVNwYXJnZXJcIiAob3IgaW5zdGFsbCBcIkFsZ2FlIENvLUN1bHR1cmVcIikgc28geW91ciBjZWxscyBoYXZlIHBsZW50eSBvZiBveHlnZW4gdG8gYnJlYXRoZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZGRfc2NhZmZvbGQnLFxuICAgIHRpdGxlOiAnNC4gQWRkIFBsYW50LUJhc2VkIFNjYWZmb2xkaW5nJyxcbiAgICBib2R5OiAnQ2xpY2sgXCJTb3kgTWF0cml4XCIgc28gY2VsbHMgYXR0YWNoIHRvIGEgcGxhbnQtcHJvdGVpbiBmcmFtZSBhbmQgZ3JvdyBpbnRvIHJlYWwgdGV4dHVyZWQgbWVhdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaXJzdF9oYXJ2ZXN0JyxcbiAgICB0aXRsZTogJzUuIEhhcnZlc3QgWW91ciBGaXJzdCBCYXRjaCEnLFxuICAgIGJvZHk6ICdXYXRjaCBDZWxsIEJpb21hc3MgcmVhY2ggMTAwJSwgdGhlbiBjbGljayBcIkhhcnZlc3QgQ3VsdHVyZWQgTWVhdFwiIHRvIGVhcm4gZnVuZHMgYW5kIGRyb3AgeW91ciBDb3N0L2tnIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT05DRVBUUywgVEFOS19DT05GSUdTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdERlZmluaXRpb24sXG4gIEZhY2lsaXR5U2F2ZURhdGEsXG4gIEdyb3d0aEZhY3Rvck1vZGUsXG4gIE1pY3JvYmVFbnRpdHksXG4gIFNjYWZmb2xkVHlwZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRhbmtTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBzZng6IChrZXk6ICdjbGljaycgfCAncHVtcCcgfCAnc3BhcmdlcicgfCAnYWxnYWUnIHwgJ3NjYWZmb2xkJyB8ICdoZXBhJyB8ICdhbGVydCcgfCAnaGFydmVzdCcpID0+IHZvaWQ7XG4gIGNvbmNlcHQ6IChkZWY6IENvbmNlcHREZWZpbml0aW9uKSA9PiB2b2lkO1xuICBoZXBhV2F2ZTogKCkgPT4gdm9pZDtcbiAgZmxvYXRpbmdUZXh0OiAodGFua0lkOiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZykgPT4gdm9pZDtcbiAgcGFyaXR5VmljdG9yeTogKCkgPT4gdm9pZDtcbiAgc2F2ZU5lZWRlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IEFVVE9fRkVFRF9DT1NUID0gNTIwO1xuZXhwb3J0IGNvbnN0IEFMR0FFX0NPU1QgPSA0NjA7XG5leHBvcnQgY29uc3QgU1BBUkdFUl9DT1NUID0gOTU7XG5leHBvcnQgY29uc3QgU09ZX0NPU1QgPSAxNTA7XG5leHBvcnQgY29uc3QgQ0VMTFVMT1NFX0NPU1QgPSAzMDA7XG5leHBvcnQgY29uc3QgU1RFUklMSVpFX0NPU1QgPSAxNjA7XG5leHBvcnQgY29uc3QgSEVQQV9DT1NUID0gNjA7XG5leHBvcnQgY29uc3QgUEFSSVRZX1RBUkdFVCA9IDEyLjA7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsVGFua3MoKTogVGFua1N0YXRlW10ge1xuICByZXR1cm4gVEFOS19DT05GSUdTLm1hcCgoY2ZnLCBpZHgpID0+ICh7XG4gICAgaWQ6IGNmZy5pZCxcbiAgICB1bmxvY2tlZDogaWR4ID09PSAwLFxuICAgIGJpb21hc3M6IGlkeCA9PT0gMCA/IDE4IDogMCxcbiAgICBicm90aDogaWR4ID09PSAwID8gNTIgOiA3MCxcbiAgICBveHlnZW46IGlkeCA9PT0gMCA/IDQ4IDogNzAsXG4gICAgc3RlcmlsaXR5OiAxMDAsXG4gICAgZ3Jvd3RoRmFjdG9yOiAnYmFsYW5jZWQnLFxuICAgIGF1dG9GZWVkOiBmYWxzZSxcbiAgICBhbGdhZUNvbm5lY3RlZDogZmFsc2UsXG4gICAgc2NhZmZvbGQ6ICdub25lJyxcbiAgICBiYXRjaEhhcnZlc3RlZENvdW50OiAwLFxuICAgIHNwYXJnZXJGbGFzaDogMCxcbiAgICBjb250YW1pbmF0ZWQ6IGZhbHNlLFxuICB9KSk7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcGF1c2VkID0gZmFsc2U7XG5cbiAgZnVuZHMgPSAxMjAwO1xuICB0b3RhbFlpZWxkS2cgPSAwO1xuICBiYXRjaGVzSGFydmVzdGVkID0gMDtcbiAgbWljcm9iZXNCbG9ja2VkID0gMDtcbiAgY29zdFBlcktnID0gMTIwLjA7XG4gIHBhcml0eVJlYWNoZWQgPSBmYWxzZTtcbiAgZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICBzZWxlY3RlZFRhbmtJZCA9IDA7XG4gIHRhbmtzOiBUYW5rU3RhdGVbXSA9IGNyZWF0ZUluaXRpYWxUYW5rcygpO1xuICBtaWNyb2JlczogTWljcm9iZUVudGl0eVtdID0gW107XG5cbiAgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuICBzZWVuQ29uY2VwdHM6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuXG4gIHByaXZhdGUgbmV4dE1pY3JvYmVJZCA9IDE7XG4gIHByaXZhdGUgbWljcm9iZVNwYXduVGltZXIgPSAxNDtcbiAgcHJpdmF0ZSBzY2FmZm9sZE1hc3RlcnlCb251cyA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFNlY29uZHMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVDb3N0UGVyS2coKTtcbiAgfVxuXG4gIHJlc2V0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuZnVuZHMgPSAxMjAwO1xuICAgIHRoaXMudG90YWxZaWVsZEtnID0gMDtcbiAgICB0aGlzLmJhdGNoZXNIYXJ2ZXN0ZWQgPSAwO1xuICAgIHRoaXMubWljcm9iZXNCbG9ja2VkID0gMDtcbiAgICB0aGlzLmNvc3RQZXJLZyA9IDEyMC4wO1xuICAgIHRoaXMucGFyaXR5UmVhY2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkVGFua0lkID0gMDtcbiAgICB0aGlzLnRhbmtzID0gY3JlYXRlSW5pdGlhbFRhbmtzKCk7XG4gICAgdGhpcy5taWNyb2JlcyA9IFtdO1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSBmYWxzZTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMubWljcm9iZVNwYXduVGltZXIgPSAxNTtcbiAgICB0aGlzLnNjYWZmb2xkTWFzdGVyeUJvbnVzID0gMDtcbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzID0gMDtcbiAgICB0aGlzLnJlY29tcHV0ZUNvc3RQZXJLZygpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBoeWRyYXRlKHNhdmU6IEZhY2lsaXR5U2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmZ1bmRzID0gTnVtYmVyLmlzRmluaXRlKHNhdmUuZnVuZHMpID8gTWF0aC5tYXgoMCwgc2F2ZS5mdW5kcykgOiAxMjAwO1xuICAgIHRoaXMudG90YWxZaWVsZEtnID0gTnVtYmVyLmlzRmluaXRlKHNhdmUudG90YWxZaWVsZEtnKSA/IE1hdGgubWF4KDAsIHNhdmUudG90YWxZaWVsZEtnKSA6IDA7XG4gICAgdGhpcy5iYXRjaGVzSGFydmVzdGVkID0gTnVtYmVyLmlzRmluaXRlKHNhdmUuYmF0Y2hlc0hhcnZlc3RlZCkgPyBNYXRoLm1heCgwLCBzYXZlLmJhdGNoZXNIYXJ2ZXN0ZWQpIDogMDtcbiAgICB0aGlzLm1pY3JvYmVzQmxvY2tlZCA9IE51bWJlci5pc0Zpbml0ZShzYXZlLm1pY3JvYmVzQmxvY2tlZCkgPyBNYXRoLm1heCgwLCBzYXZlLm1pY3JvYmVzQmxvY2tlZCkgOiAwO1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IE51bWJlci5pc0Zpbml0ZShzYXZlLnR1dG9yaWFsSW5kZXgpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oVFVUT1JJQUxfU1RFUFMubGVuZ3RoLCBzYXZlLnR1dG9yaWFsSW5kZXgpKSA6IDA7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSBCb29sZWFuKHNhdmUudHV0b3JpYWxEb25lKTtcbiAgICB0aGlzLnBhcml0eVJlYWNoZWQgPSBCb29sZWFuKHNhdmUucGFyaXR5UmVhY2hlZCk7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRoaXMucGFyaXR5UmVhY2hlZDtcbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IG5ldyBTZXQoQXJyYXkuaXNBcnJheShzYXZlLnNlZW5Db25jZXB0cykgPyBzYXZlLnNlZW5Db25jZXB0cyA6IFtdKTtcblxuICAgIGNvbnN0IGRlZmF1bHRzID0gY3JlYXRlSW5pdGlhbFRhbmtzKCk7XG4gICAgaWYgKEFycmF5LmlzQXJyYXkoc2F2ZS50YW5rcykgJiYgc2F2ZS50YW5rcy5sZW5ndGggPT09IGRlZmF1bHRzLmxlbmd0aCkge1xuICAgICAgdGhpcy50YW5rcyA9IGRlZmF1bHRzLm1hcCgoZGVmLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHJhdyA9IHNhdmUudGFua3NbaV07XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgLi4uZGVmLFxuICAgICAgICAgIHVubG9ja2VkOiBpID09PSAwID8gdHJ1ZSA6IEJvb2xlYW4ocmF3LnVubG9ja2VkKSxcbiAgICAgICAgICBiaW9tYXNzOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJpb21hc3MpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByYXcuYmlvbWFzcykpIDogZGVmLmJpb21hc3MsXG4gICAgICAgICAgYnJvdGg6IE51bWJlci5pc0Zpbml0ZShyYXcuYnJvdGgpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByYXcuYnJvdGgpKSA6IGRlZi5icm90aCxcbiAgICAgICAgICBveHlnZW46IE51bWJlci5pc0Zpbml0ZShyYXcub3h5Z2VuKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcmF3Lm94eWdlbikpIDogZGVmLm94eWdlbixcbiAgICAgICAgICBzdGVyaWxpdHk6IE51bWJlci5pc0Zpbml0ZShyYXcuc3RlcmlsaXR5KSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcmF3LnN0ZXJpbGl0eSkpIDogZGVmLnN0ZXJpbGl0eSxcbiAgICAgICAgICBncm93dGhGYWN0b3I6IHJhdy5ncm93dGhGYWN0b3IgPT09ICdlY28nIHx8IHJhdy5ncm93dGhGYWN0b3IgPT09ICd0dXJibycgPyByYXcuZ3Jvd3RoRmFjdG9yIDogJ2JhbGFuY2VkJyxcbiAgICAgICAgICBhdXRvRmVlZDogQm9vbGVhbihyYXcuYXV0b0ZlZWQpLFxuICAgICAgICAgIGFsZ2FlQ29ubmVjdGVkOiBCb29sZWFuKHJhdy5hbGdhZUNvbm5lY3RlZCksXG4gICAgICAgICAgc2NhZmZvbGQ6IHJhdy5zY2FmZm9sZCA9PT0gJ3NveScgfHwgcmF3LnNjYWZmb2xkID09PSAnY2VsbHVsb3NlJyA/IHJhdy5zY2FmZm9sZCA6ICdub25lJyxcbiAgICAgICAgICBiYXRjaEhhcnZlc3RlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LmJhdGNoSGFydmVzdGVkQ291bnQpID8gcmF3LmJhdGNoSGFydmVzdGVkQ291bnQgOiAwLFxuICAgICAgICAgIHNwYXJnZXJGbGFzaDogMCxcbiAgICAgICAgICBjb250YW1pbmF0ZWQ6IEJvb2xlYW4ocmF3LmNvbnRhbWluYXRlZCksXG4gICAgICAgIH07XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50YW5rcyA9IGRlZmF1bHRzO1xuICAgIH1cblxuICAgIHRoaXMuc2NhZmZvbGRNYXN0ZXJ5Qm9udXMgPSBNYXRoLm1pbigxMiwgdGhpcy5iYXRjaGVzSGFydmVzdGVkICogMik7XG4gICAgdGhpcy5taWNyb2JlcyA9IFtdO1xuICAgIHRoaXMucmVjb21wdXRlQ29zdFBlcktnKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHRvU2F2ZURhdGEoKTogRmFjaWxpdHlTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBmdW5kczogTWF0aC5yb3VuZCh0aGlzLmZ1bmRzKSxcbiAgICAgIHRvdGFsWWllbGRLZzogTWF0aC5yb3VuZCh0aGlzLnRvdGFsWWllbGRLZyAqIDEwKSAvIDEwLFxuICAgICAgYmF0Y2hlc0hhcnZlc3RlZDogdGhpcy5iYXRjaGVzSGFydmVzdGVkLFxuICAgICAgbWljcm9iZXNCbG9ja2VkOiB0aGlzLm1pY3JvYmVzQmxvY2tlZCxcbiAgICAgIGNvc3RQZXJLZzogTWF0aC5yb3VuZCh0aGlzLmNvc3RQZXJLZyAqIDEwMCkgLyAxMDAsXG4gICAgICB0dXRvcmlhbEluZGV4OiB0aGlzLnR1dG9yaWFsSW5kZXgsXG4gICAgICB0dXRvcmlhbERvbmU6IHRoaXMudHV0b3JpYWxEb25lLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKSxcbiAgICAgIHBhcml0eVJlYWNoZWQ6IHRoaXMucGFyaXR5UmVhY2hlZCxcbiAgICAgIHRhbmtzOiB0aGlzLnRhbmtzLm1hcCgodCkgPT4gKHsgLi4udCB9KSksXG4gICAgfTtcbiAgfVxuXG4gIGdldEF2Z1N0ZXJpbGl0eSgpOiBudW1iZXIge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMudGFua3MuZmlsdGVyKCh0KSA9PiB0LnVubG9ja2VkKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMCkgcmV0dXJuIDEwMDtcbiAgICBjb25zdCBzdW0gPSBhY3RpdmUucmVkdWNlKChhY2MsIHQpID0+IGFjYyArIHQuc3RlcmlsaXR5LCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChzdW0gLyBhY3RpdmUubGVuZ3RoKTtcbiAgfVxuXG4gIGdldEVzdGltYXRlZEhhcnZlc3QodGFua0lkOiBudW1iZXIpOiB7IHlpZWxkS2c6IG51bWJlcjsgcGF5b3V0OiBudW1iZXIgfSB7XG4gICAgY29uc3QgY2ZnID0gVEFOS19DT05GSUdTW3RhbmtJZF07XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0lkXTtcbiAgICBjb25zdCBzY2FmZm9sZFlpZWxkTXVsdCA9IHRhbmsuc2NhZmZvbGQgPT09ICdjZWxsdWxvc2UnID8gMS43NSA6IHRhbmsuc2NhZmZvbGQgPT09ICdzb3knID8gMS4zNSA6IDAuNzI7XG4gICAgY29uc3Qgc3RlcmlsaXR5TXVsdCA9IDAuNSArIDAuNSAqICh0YW5rLnN0ZXJpbGl0eSAvIDEwMCk7XG4gICAgY29uc3QgeWllbGRLZyA9IE1hdGgucm91bmQoY2ZnLmJhc2VZaWVsZEtnICogc2NhZmZvbGRZaWVsZE11bHQgKiBzdGVyaWxpdHlNdWx0ICogMTApIC8gMTA7XG4gICAgY29uc3QgZ2ZDb3N0RmFjdG9yID0gdGFuay5ncm93dGhGYWN0b3IgPT09ICd0dXJibycgPyAwLjkyIDogdGFuay5ncm93dGhGYWN0b3IgPT09ICdlY28nID8gMS4wOCA6IDEuMDtcbiAgICBjb25zdCBwYXlvdXQgPSBNYXRoLnJvdW5kKGNmZy5iYXNlUGF5b3V0ICogc2NhZmZvbGRZaWVsZE11bHQgKiBzdGVyaWxpdHlNdWx0ICogZ2ZDb3N0RmFjdG9yKTtcbiAgICByZXR1cm4geyB5aWVsZEtnLCBwYXlvdXQgfTtcbiAgfVxuXG4gIHNlbGVjdFRhbmsodGFua0lkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGFua0lkIDwgMCB8fCB0YW5rSWQgPj0gdGhpcy50YW5rcy5sZW5ndGgpIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkVGFua0lkID0gdGFua0lkO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsRG9uZSAmJiB0aGlzLnR1dG9yaWFsSW5kZXggPT09IDAgJiYgdGFua0lkID09PSAwKSB7XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSBUVVRPUklBTF9TVEVQUy5sZW5ndGg7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICBjb25zdCBkZWYgPSBDT05DRVBUU1tpZF07XG4gICAgaWYgKCFkZWYpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCBkZWYpO1xuICB9XG5cbiAgcmVmaWxsQnJvdGgodGFua0lkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0YW5rID0gdGhpcy50YW5rc1t0YW5rSWRdO1xuICAgIGNvbnN0IGNmZyA9IFRBTktfQ09ORklHU1t0YW5rSWRdO1xuICAgIGlmICghdGFuayB8fCAhdGFuay51bmxvY2tlZCB8fCB0YW5rLmJyb3RoID49IDk5KSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGNmZy5icm90aFJlZmlsbENvc3Q7XG4gICAgaWYgKHRoaXMuZnVuZHMgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmZ1bmRzIC09IGNvc3Q7XG4gICAgdGFuay5icm90aCA9IDEwMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwdW1wJyk7XG4gICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCB0YW5rSWQsICcrQnJvdGggMTAwJScsICcjMzhlMGYwJyk7XG5cbiAgICBpZiAoIXRoaXMudHV0b3JpYWxEb25lICYmIHRoaXMudHV0b3JpYWxJbmRleCA8PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAyO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnbnV0cmllbnRfYnJvdGgnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc2V0R3Jvd3RoRmFjdG9yKHRhbmtJZDogbnVtYmVyLCBtb2RlOiBHcm93dGhGYWN0b3JNb2RlKTogdm9pZCB7XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0lkXTtcbiAgICBpZiAoIXRhbmsgfHwgIXRhbmsudW5sb2NrZWQpIHJldHVybjtcbiAgICB0YW5rLmdyb3d0aEZhY3RvciA9IG1vZGU7XG4gICAgdGhpcy5yZWNvbXB1dGVDb3N0UGVyS2coKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdudXRyaWVudF9icm90aCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBpbnN0YWxsQXV0b0ZlZWQodGFua0lkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0YW5rID0gdGhpcy50YW5rc1t0YW5rSWRdO1xuICAgIGlmICghdGFuayB8fCAhdGFuay51bmxvY2tlZCB8fCB0YW5rLmF1dG9GZWVkIHx8IHRoaXMuZnVuZHMgPCBBVVRPX0ZFRURfQ09TVCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZnVuZHMgLT0gQVVUT19GRUVEX0NPU1Q7XG4gICAgdGFuay5hdXRvRmVlZCA9IHRydWU7XG4gICAgdGhpcy5yZWNvbXB1dGVDb3N0UGVyS2coKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwdW1wJyk7XG4gICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCB0YW5rSWQsICdBdXRvLUZlZWQgSW5zdGFsbGVkIScsICcjMmRlMmEwJyk7XG4gICAgdGhpcy5lbWl0KCdzYXZlTmVlZGVkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGZpcmVNaWNyb1NwYXJnZXIodGFua0lkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0YW5rID0gdGhpcy50YW5rc1t0YW5rSWRdO1xuICAgIGlmICghdGFuayB8fCAhdGFuay51bmxvY2tlZCB8fCB0YW5rLm94eWdlbiA+PSA5OSB8fCB0aGlzLmZ1bmRzIDwgU1BBUkdFUl9DT1NUKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5mdW5kcyAtPSBTUEFSR0VSX0NPU1Q7XG4gICAgdGFuay5veHlnZW4gPSBNYXRoLm1pbigxMDAsIHRhbmsub3h5Z2VuICsgNDIpO1xuICAgIHRhbmsuc3BhcmdlckZsYXNoID0gMS4yO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NwYXJnZXInKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIHRhbmtJZCwgJys0MiUgT1x1MjA4MiBTcGFyZ2VyIScsICcjN2VmNWM2Jyk7XG5cbiAgICBpZiAoIXRoaXMudHV0b3JpYWxEb25lICYmIHRoaXMudHV0b3JpYWxJbmRleCA9PT0gMikge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ294eWdlbl9wZXJmdXNpb24nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgaW5zdGFsbEFsZ2FlKHRhbmtJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0lkXTtcbiAgICBpZiAoIXRhbmsgfHwgIXRhbmsudW5sb2NrZWQgfHwgdGFuay5hbGdhZUNvbm5lY3RlZCB8fCB0aGlzLmZ1bmRzIDwgQUxHQUVfQ09TVCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZnVuZHMgLT0gQUxHQUVfQ09TVDtcbiAgICB0YW5rLmFsZ2FlQ29ubmVjdGVkID0gdHJ1ZTtcbiAgICB0YW5rLm94eWdlbiA9IE1hdGgubWluKDEwMCwgdGFuay5veHlnZW4gKyAyNSk7XG4gICAgdGhpcy5yZWNvbXB1dGVDb3N0UGVyS2coKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGdhZScpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgdGFua0lkLCAnQWxnYWUgT1x1MjA4MiBMaW5rZWQhJywgJyMyZGUyYTAnKTtcblxuICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUgJiYgdGhpcy50dXRvcmlhbEluZGV4ID09PSAyKSB7XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnb3h5Z2VuX3BlcmZ1c2lvbicpO1xuICAgIHRoaXMuZW1pdCgnc2F2ZU5lZWRlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBhcHBseVNjYWZmb2xkKHRhbmtJZDogbnVtYmVyLCB0eXBlOiBFeGNsdWRlPFNjYWZmb2xkVHlwZSwgJ25vbmUnPik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHRhbmsgPSB0aGlzLnRhbmtzW3RhbmtJZF07XG4gICAgaWYgKCF0YW5rIHx8ICF0YW5rLnVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRhbmsuc2NhZmZvbGQgPT09IHR5cGUpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gdHlwZSA9PT0gJ2NlbGx1bG9zZScgPyBDRUxMVUxPU0VfQ09TVCA6IFNPWV9DT1NUO1xuICAgIGlmICh0aGlzLmZ1bmRzIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5mdW5kcyAtPSBjb3N0O1xuICAgIHRhbmsuc2NhZmZvbGQgPSB0eXBlO1xuICAgIHRoaXMucmVjb21wdXRlQ29zdFBlcktnKCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2NhZmZvbGQnKTtcbiAgICB0aGlzLmVtaXQoXG4gICAgICAnZmxvYXRpbmdUZXh0JyxcbiAgICAgIHRhbmtJZCxcbiAgICAgIHR5cGUgPT09ICdjZWxsdWxvc2UnID8gJ0NlbGx1bG9zZSBNZXNoIScgOiAnU295IE1hdHJpeCEnLFxuICAgICAgJyNmNWI5NDInLFxuICAgICk7XG5cbiAgICBpZiAoIXRoaXMudHV0b3JpYWxEb25lICYmIHRoaXMudHV0b3JpYWxJbmRleCA9PT0gMykge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3NjYWZmb2xkaW5nJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHN0ZXJpbGl6ZVRhbmsodGFua0lkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCB0YW5rID0gdGhpcy50YW5rc1t0YW5rSWRdO1xuICAgIGlmICghdGFuayB8fCAhdGFuay51bmxvY2tlZCB8fCB0YW5rLnN0ZXJpbGl0eSA+PSA5OSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGFjdHVhbENvc3QgPSB0aGlzLmZ1bmRzID49IFNURVJJTElaRV9DT1NUID8gU1RFUklMSVpFX0NPU1QgOiAwO1xuICAgIHRoaXMuZnVuZHMgLT0gYWN0dWFsQ29zdDtcbiAgICB0YW5rLnN0ZXJpbGl0eSA9IDEwMDtcbiAgICB0YW5rLmNvbnRhbWluYXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2hlcGEnKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIHRhbmtJZCwgJ1N0ZXJpbGl6ZWQgMTAwJSEnLCAnIzdkZTRmZicpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICB0cmlnZ2VySGVwYUN1cnRhaW4oKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYWN0dWFsQ29zdCA9IHRoaXMuZnVuZHMgPj0gSEVQQV9DT1NUID8gSEVQQV9DT1NUIDogMDtcbiAgICB0aGlzLmZ1bmRzIC09IGFjdHVhbENvc3Q7XG4gICAgY29uc3QgY2xlYXJlZCA9IHRoaXMubWljcm9iZXMubGVuZ3RoO1xuICAgIHRoaXMubWljcm9iZXMgPSBbXTtcbiAgICB0aGlzLm1pY3JvYmVzQmxvY2tlZCArPSBjbGVhcmVkO1xuICAgIGZvciAoY29uc3QgdGFuayBvZiB0aGlzLnRhbmtzKSB7XG4gICAgICBpZiAodGFuay51bmxvY2tlZCkge1xuICAgICAgICB0YW5rLnN0ZXJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGFuay5zdGVyaWxpdHkgKyAxNSk7XG4gICAgICAgIGlmICh0YW5rLnN0ZXJpbGl0eSA+PSA5MCkgdGFuay5jb250YW1pbmF0ZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnaGVwYScpO1xuICAgIHRoaXMuZW1pdCgnaGVwYVdhdmUnKTtcbiAgICBpZiAoY2xlYXJlZCA+IDApIHtcbiAgICAgIGNvbnN0IGJvbnVzID0gY2xlYXJlZCAqIDQ1O1xuICAgICAgdGhpcy5mdW5kcyArPSBib251cztcbiAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgdGhpcy5zZWxlY3RlZFRhbmtJZCwgYEhFUEEgQ2xlYXJlZCEgKyQke2JvbnVzfWAsICcjN2RlNGZmJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgdGhpcy5zZWxlY3RlZFRhbmtJZCwgJ0hFUEEgQ3VydGFpbiBBY3RpdmUhJywgJyM3ZGU0ZmYnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHRhcE1pY3JvYmUobWljcm9iZUlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLm1pY3JvYmVzLmZpbmRJbmRleCgobSkgPT4gbS5pZCA9PT0gbWljcm9iZUlkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG0gPSB0aGlzLm1pY3JvYmVzW2lkeF07XG4gICAgdGhpcy5taWNyb2Jlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLm1pY3JvYmVzQmxvY2tlZCArPSAxO1xuICAgIHRoaXMuZnVuZHMgKz0gNDA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnaGVwYScpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgbS50YXJnZXRUYW5rSWQsICdNaWNyb2JlIEJsb2NrZWQhICskNDAnLCAnIzdkZTRmZicpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICB1bmxvY2tUYW5rKHRhbmtJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0lkXTtcbiAgICBjb25zdCBjZmcgPSBUQU5LX0NPTkZJR1NbdGFua0lkXTtcbiAgICBpZiAoIXRhbmsgfHwgdGFuay51bmxvY2tlZCB8fCAhY2ZnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuZnVuZHMgPCBjZmcudW5sb2NrQ29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZnVuZHMgLT0gY2ZnLnVubG9ja0Nvc3Q7XG4gICAgdGFuay51bmxvY2tlZCA9IHRydWU7XG4gICAgdGFuay5iaW9tYXNzID0gMTA7XG4gICAgdGFuay5icm90aCA9IDgwO1xuICAgIHRhbmsub3h5Z2VuID0gNzU7XG4gICAgdGFuay5zdGVyaWxpdHkgPSAxMDA7XG4gICAgdGhpcy5zZWxlY3RlZFRhbmtJZCA9IHRhbmtJZDtcbiAgICB0aGlzLnJlY29tcHV0ZUNvc3RQZXJLZygpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2hhcnZlc3QnKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIHRhbmtJZCwgYCR7Y2ZnLnZvbHVtZUxpdGVyc31MIFRhbmsgT25saW5lIWAsICcjMmRlMmEwJyk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3ByaWNlX3Bhcml0eScpO1xuICAgIHRoaXMuZW1pdCgnc2F2ZU5lZWRlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgdGhpcy5jaGVja1ZpY3RvcnkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGhhcnZlc3RUYW5rKHRhbmtJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0lkXTtcbiAgICBpZiAoIXRhbmsgfHwgIXRhbmsudW5sb2NrZWQgfHwgdGFuay5iaW9tYXNzIDwgOTkuNSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgeyB5aWVsZEtnLCBwYXlvdXQgfSA9IHRoaXMuZ2V0RXN0aW1hdGVkSGFydmVzdCh0YW5rSWQpO1xuICAgIHRoaXMuZnVuZHMgKz0gcGF5b3V0O1xuICAgIHRoaXMudG90YWxZaWVsZEtnID0gTWF0aC5yb3VuZCgodGhpcy50b3RhbFlpZWxkS2cgKyB5aWVsZEtnKSAqIDEwKSAvIDEwO1xuICAgIHRoaXMuYmF0Y2hlc0hhcnZlc3RlZCArPSAxO1xuICAgIHRhbmsuYmF0Y2hIYXJ2ZXN0ZWRDb3VudCArPSAxO1xuXG4gICAgaWYgKHRhbmsuc2NhZmZvbGQgPT09ICdjZWxsdWxvc2UnKSB7XG4gICAgICB0aGlzLnNjYWZmb2xkTWFzdGVyeUJvbnVzID0gTWF0aC5taW4oMTQsIHRoaXMuc2NhZmZvbGRNYXN0ZXJ5Qm9udXMgKyAzLjUpO1xuICAgIH0gZWxzZSBpZiAodGFuay5zY2FmZm9sZCA9PT0gJ3NveScpIHtcbiAgICAgIHRoaXMuc2NhZmZvbGRNYXN0ZXJ5Qm9udXMgPSBNYXRoLm1pbigxNCwgdGhpcy5zY2FmZm9sZE1hc3RlcnlCb251cyArIDIuMCk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgdGFuayBmb3IgbmV4dCBiYXRjaFxuICAgIHRhbmsuYmlvbWFzcyA9IDA7XG4gICAgdGFuay5zY2FmZm9sZCA9ICdub25lJztcbiAgICB0YW5rLmJyb3RoID0gTWF0aC5tYXgoMjUsIHRhbmsuYnJvdGggLSAxNSk7XG4gICAgdGFuay5veHlnZW4gPSBNYXRoLm1heCgzMCwgdGFuay5veHlnZW4gLSAxMCk7XG5cbiAgICB0aGlzLnJlY29tcHV0ZUNvc3RQZXJLZygpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2hhcnZlc3QnKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIHRhbmtJZCwgYCskJHtwYXlvdXR9ICgke3lpZWxkS2d9IGtnKWAsICcjMmRlMmEwJyk7XG5cbiAgICBpZiAoIXRoaXMudHV0b3JpYWxEb25lICYmIHRoaXMudHV0b3JpYWxJbmRleCA9PT0gNCkge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3ByaWNlX3Bhcml0eScpO1xuICAgIHRoaXMuZW1pdCgnc2F2ZU5lZWRlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgdGhpcy5jaGVja1ZpY3RvcnkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNwYXduTWljcm9iZShmb3JjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnRhbmtzLmZpbHRlcigodCkgPT4gdC51bmxvY2tlZCk7XG4gICAgaWYgKHVubG9ja2VkLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5taWNyb2Jlcy5sZW5ndGggPj0gMykgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldCA9IHVubG9ja2VkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHVubG9ja2VkLmxlbmd0aCldO1xuICAgIGNvbnN0IGNmZyA9IFRBTktfQ09ORklHU1t0YXJnZXQuaWRdO1xuXG4gICAgLy8gU3Bhd24gZnJvbSBsZWZ0IG9yIHRvcCBlZGdlIG9mIGNsZWFucm9vbVxuICAgIGNvbnN0IGZyb21Ub3AgPSBNYXRoLnJhbmRvbSgpID4gMC41O1xuICAgIGNvbnN0IHN4ID0gZnJvbVRvcCA/IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC42IDogMC4wNDtcbiAgICBjb25zdCBzeSA9IGZyb21Ub3AgPyAwLjA2IDogMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNjU7XG4gICAgY29uc3QgZHggPSBjZmcubm9ybVggLSBzeDtcbiAgICBjb25zdCBkeSA9IGNmZy5ub3JtWSAtIHN5O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICBjb25zdCBzcGVlZCA9IDAuMDM2OyAvLyBub3JtYWxpemVkIHVuaXRzIHBlciBzZWNvbmQgKH4xMi0xNnMgdG8gcmVhY2ggdGFuaylcblxuICAgIHRoaXMubWljcm9iZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0TWljcm9iZUlkKyssXG4gICAgICB0YXJnZXRUYW5rSWQ6IHRhcmdldC5pZCxcbiAgICAgIHg6IHN4LFxuICAgICAgeTogc3ksXG4gICAgICB2eDogKGR4IC8gZGlzdCkgKiBzcGVlZCxcbiAgICAgIHZ5OiAoZHkgLyBkaXN0KSAqIHNwZWVkLFxuICAgICAgaHA6IDEsXG4gICAgICByYWRpdXM6IDAuMDQ1LFxuICAgIH0pO1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICBpZiAoIWZvcmNlKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnaGVwYV9zdGVyaWxpdHknKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHJlY29tcHV0ZUNvc3RQZXJLZygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZFRhbmtzID0gdGhpcy50YW5rcy5maWx0ZXIoKHQpID0+IHQudW5sb2NrZWQpO1xuICAgIGNvbnN0IHRvdGFsVm9sdW1lID0gdW5sb2NrZWRUYW5rcy5yZWR1Y2UoKGFjYywgdCkgPT4gYWNjICsgVEFOS19DT05GSUdTW3QuaWRdLnZvbHVtZUxpdGVycywgMCk7XG5cbiAgICAvLyBFY29ub215IG9mIHNjYWxlOiA1MEwgLT4gMCwgMjAwTCAtPiB+MTYsIDcwMEwgLT4gfjM0LCAxNzAwTCAtPiB+NTBcbiAgICBjb25zdCBzY2FsZVJlZHVjdGlvbiA9IE1hdGgubWluKDUyLCBNYXRoLmxvZzIoTWF0aC5tYXgoMSwgdG90YWxWb2x1bWUgLyA1MCkpICogMTAuMik7XG5cbiAgICAvLyBCYXRjaCBsZWFybmluZyBjdXJ2ZVxuICAgIGNvbnN0IGJhdGNoUmVkdWN0aW9uID0gTWF0aC5taW4oMzQsIHRoaXMuYmF0Y2hlc0hhcnZlc3RlZCAqIDQuNCk7XG5cbiAgICAvLyBBbGdhZSBPMiBzYXZpbmdzXG4gICAgY29uc3QgYWxnYWVDb3VudCA9IHVubG9ja2VkVGFua3MuZmlsdGVyKCh0KSA9PiB0LmFsZ2FlQ29ubmVjdGVkKS5sZW5ndGg7XG4gICAgY29uc3QgYWxnYWVSZWR1Y3Rpb24gPSBNYXRoLm1pbigyMCwgYWxnYWVDb3VudCAqIDYuNSk7XG5cbiAgICAvLyBBdXRvLWZlZWQgZG9zaW5nIGVmZmljaWVuY3lcbiAgICBjb25zdCBhdXRvQ291bnQgPSB1bmxvY2tlZFRhbmtzLmZpbHRlcigodCkgPT4gdC5hdXRvRmVlZCkubGVuZ3RoO1xuICAgIGNvbnN0IGF1dG9SZWR1Y3Rpb24gPSBNYXRoLm1pbigxMCwgYXV0b0NvdW50ICogMy4yKTtcblxuICAgIC8vIEVjbyAvIEJhbGFuY2VkIGdyb3d0aCBmYWN0b3IgY29zdCBvcHRpbWl6YXRpb25cbiAgICBjb25zdCBlY29Cb251cyA9IHVubG9ja2VkVGFua3Muc29tZSgodCkgPT4gdC5ncm93dGhGYWN0b3IgPT09ICdlY28nKVxuICAgICAgPyA1LjBcbiAgICAgIDogdW5sb2NrZWRUYW5rcy5ldmVyeSgodCkgPT4gdC5ncm93dGhGYWN0b3IgIT09ICd0dXJibycpXG4gICAgICAgID8gMi4wXG4gICAgICAgIDogMDtcblxuICAgIGNvbnN0IHJhdyA9XG4gICAgICAxMjAuMCAtXG4gICAgICBzY2FsZVJlZHVjdGlvbiAtXG4gICAgICBiYXRjaFJlZHVjdGlvbiAtXG4gICAgICBhbGdhZVJlZHVjdGlvbiAtXG4gICAgICBhdXRvUmVkdWN0aW9uIC1cbiAgICAgIHRoaXMuc2NhZmZvbGRNYXN0ZXJ5Qm9udXMgLVxuICAgICAgZWNvQm9udXM7XG5cbiAgICB0aGlzLmNvc3RQZXJLZyA9IE1hdGgubWF4KDguNSwgTWF0aC5taW4oMTIwLjAsIE1hdGgucm91bmQocmF3ICogMTAwKSAvIDEwMCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1ZpY3RvcnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnBhcml0eVJlYWNoZWQgJiYgdGhpcy5jb3N0UGVyS2cgPD0gUEFSSVRZX1RBUkdFVCkge1xuICAgICAgdGhpcy5wYXJpdHlSZWFjaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2hhcnZlc3QnKTtcbiAgICAgIHRoaXMuZW1pdCgncGFyaXR5VmljdG9yeScpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzICs9IGNsYW1wZWREdDtcblxuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIGJpb3JlYWN0b3IgdGFua3NcbiAgICBmb3IgKGNvbnN0IHRhbmsgb2YgdGhpcy50YW5rcykge1xuICAgICAgaWYgKCF0YW5rLnVubG9ja2VkKSBjb250aW51ZTtcbiAgICAgIGlmICh0YW5rLnNwYXJnZXJGbGFzaCA+IDApIHtcbiAgICAgICAgdGFuay5zcGFyZ2VyRmxhc2ggPSBNYXRoLm1heCgwLCB0YW5rLnNwYXJnZXJGbGFzaCAtIGNsYW1wZWREdCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0YW5rLmJpb21hc3MgPCAxMDApIHtcbiAgICAgICAgY29uc3QgZ2ZNdWx0ID1cbiAgICAgICAgICB0YW5rLmdyb3d0aEZhY3RvciA9PT0gJ3R1cmJvJyA/IDEuNDUgOiB0YW5rLmdyb3d0aEZhY3RvciA9PT0gJ2VjbycgPyAwLjY4IDogMS4wO1xuICAgICAgICBjb25zdCBicm90aERyYWluID1cbiAgICAgICAgICAodGFuay5ncm93dGhGYWN0b3IgPT09ICd0dXJibycgPyAzLjUgOiB0YW5rLmdyb3d0aEZhY3RvciA9PT0gJ2VjbycgPyAxLjI1IDogMi4xNSkgKlxuICAgICAgICAgIGNsYW1wZWREdDtcbiAgICAgICAgY29uc3QgbzJEcmFpbiA9XG4gICAgICAgICAgKHRhbmsuZ3Jvd3RoRmFjdG9yID09PSAndHVyYm8nID8gMy4xIDogdGFuay5ncm93dGhGYWN0b3IgPT09ICdlY28nID8gMS43IDogMi4yNSkgKlxuICAgICAgICAgIGNsYW1wZWREdDtcblxuICAgICAgICB0YW5rLmJyb3RoID0gTWF0aC5tYXgoMCwgdGFuay5icm90aCAtIGJyb3RoRHJhaW4pO1xuICAgICAgICBpZiAodGFuay5hbGdhZUNvbm5lY3RlZCkge1xuICAgICAgICAgIC8vIFBob3Rvc3ludGhldGljIGFsZ2FlIHJlcGxlbmlzaCBPMiBzdGVhZGlseVxuICAgICAgICAgIHRhbmsub3h5Z2VuID0gTWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCB0YW5rLm94eWdlbiArICgzLjIgLSBvMkRyYWluKSkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRhbmsub3h5Z2VuID0gTWF0aC5tYXgoMCwgdGFuay5veHlnZW4gLSBvMkRyYWluKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEF1dG8tZmVlZCBwdW1wIHRyaWdnZXJzIGJlbG93IDQ1JSBicm90aCBhdCBhIDI1JSBlZmZpY2llbmN5IGRpc2NvdW50XG4gICAgICAgIGlmICh0YW5rLmF1dG9GZWVkICYmIHRhbmsuYnJvdGggPCA0NSkge1xuICAgICAgICAgIGNvbnN0IGF1dG9Db3N0ID0gTWF0aC5yb3VuZChUQU5LX0NPTkZJR1NbdGFuay5pZF0uYnJvdGhSZWZpbGxDb3N0ICogMC43NSk7XG4gICAgICAgICAgaWYgKHRoaXMuZnVuZHMgPj0gYXV0b0Nvc3QpIHtcbiAgICAgICAgICAgIHRoaXMuZnVuZHMgLT0gYXV0b0Nvc3Q7XG4gICAgICAgICAgICB0YW5rLmJyb3RoID0gMTAwO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAncHVtcCcpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCB0YW5rLmlkLCBgQXV0by1GZWVkIC0kJHthdXRvQ29zdH1gLCAnIzM4ZTBmMCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGJyb3RoRmFjdG9yID0gdGFuay5icm90aCA+IDIgPyAwLjI1ICsgMC43NSAqICh0YW5rLmJyb3RoIC8gMTAwKSA6IDAuMDU7XG4gICAgICAgIGNvbnN0IG8yRmFjdG9yID0gdGFuay5veHlnZW4gPiAyID8gMC4yMiArIDAuNzggKiAodGFuay5veHlnZW4gLyAxMDApIDogMC4wNTtcbiAgICAgICAgY29uc3Qgc3RlcmlsRmFjdG9yID0gMC4yNSArIDAuNzUgKiAodGFuay5zdGVyaWxpdHkgLyAxMDApO1xuICAgICAgICBjb25zdCBzY2FmRmFjdG9yID1cbiAgICAgICAgICB0YW5rLnNjYWZmb2xkID09PSAnY2VsbHVsb3NlJyA/IDEuMjIgOiB0YW5rLnNjYWZmb2xkID09PSAnc295JyA/IDEuMTIgOiAxLjA7XG5cbiAgICAgICAgY29uc3QgZ3Jvd3RoUGVyU2VjID0gNi4yICogZ2ZNdWx0ICogYnJvdGhGYWN0b3IgKiBvMkZhY3RvciAqIHN0ZXJpbEZhY3RvciAqIHNjYWZGYWN0b3I7XG4gICAgICAgIGNvbnN0IHByZXZCaW8gPSB0YW5rLmJpb21hc3M7XG4gICAgICAgIHRhbmsuYmlvbWFzcyA9IE1hdGgubWluKDEwMCwgdGFuay5iaW9tYXNzICsgZ3Jvd3RoUGVyU2VjICogY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKHByZXZCaW8gPCAxMDAgJiYgdGFuay5iaW9tYXNzID49IDEwMCkge1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZ2FlJyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCB0YW5rLmlkLCAnQmF0Y2ggUmVhZHkhJywgJyNmZmU0NWUnKTtcbiAgICAgICAgfVxuICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNaWNyb2JlIHNwYXduaW5nIGFmdGVyIHR1dG9yaWFsIGZpbmlzaGVzIChvciBzdGVwID49IDQpXG4gICAgaWYgKHRoaXMudHV0b3JpYWxEb25lIHx8IHRoaXMudHV0b3JpYWxJbmRleCA+PSA0KSB7XG4gICAgICB0aGlzLm1pY3JvYmVTcGF3blRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLm1pY3JvYmVTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5taWNyb2JlU3Bhd25UaW1lciA9IDE1ICsgTWF0aC5yYW5kb20oKSAqIDk7XG4gICAgICAgIHRoaXMuc3Bhd25NaWNyb2JlKGZhbHNlKTtcbiAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGRyaWZ0aW5nIGFpcmJvcm5lIG1pY3JvYmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWljcm9iZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1pY3JvYmVzW2ldO1xuICAgICAgbS54ICs9IG0udnggKiBjbGFtcGVkRHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGNmZyA9IFRBTktfQ09ORklHU1ttLnRhcmdldFRhbmtJZF07XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjZmcubm9ybVggLSBtLngsIGNmZy5ub3JtWSAtIG0ueSk7XG4gICAgICBpZiAoZGlzdCA8IDAuMDU1KSB7XG4gICAgICAgIGNvbnN0IHRhbmsgPSB0aGlzLnRhbmtzW20udGFyZ2V0VGFua0lkXTtcbiAgICAgICAgaWYgKHRhbmsgJiYgdGFuay51bmxvY2tlZCkge1xuICAgICAgICAgIHRhbmsuc3RlcmlsaXR5ID0gTWF0aC5tYXgoMjUsIHRhbmsuc3RlcmlsaXR5IC0gMjQpO1xuICAgICAgICAgIHRhbmsuY29udGFtaW5hdGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgdGFuay5pZCwgJ0NvbnRhbWluYXRpb24hIC0yNCUnLCAnI2ZmNWM3NycpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubWljcm9iZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgZW1lcmdlbmN5IGdyYW50IGlmIHBsYXllciBydW5zIGNvbXBsZXRlbHkgZHJ5IGFuZCBoYXMgbm8gaGFydmVzdGFibGUgdGFua1xuICAgIGNvbnN0IGNhbkhhcnZlc3QgPSB0aGlzLnRhbmtzLnNvbWUoKHQpID0+IHQudW5sb2NrZWQgJiYgdC5iaW9tYXNzID49IDk5LjUpO1xuICAgIGlmICghY2FuSGFydmVzdCAmJiB0aGlzLmZ1bmRzIDwgMTEwICYmIHRoaXMudGFua3MuZXZlcnkoKHQpID0+ICF0LnVubG9ja2VkIHx8IHQuYnJvdGggPCA1KSkge1xuICAgICAgdGhpcy5mdW5kcyArPSAzMDA7XG4gICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIDAsICdTVEVNIExhYiBHcmFudCArJDMwMCcsICcjMmRlMmEwJyk7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgVEFOS19DT05GSUdTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIEFMR0FFX0NPU1QsXG4gIEFVVE9fRkVFRF9DT1NULFxuICBDRUxMVUxPU0VfQ09TVCxcbiAgSEVQQV9DT1NULFxuICBQQVJJVFlfVEFSR0VULFxuICBTT1lfQ09TVCxcbiAgU1BBUkdFUl9DT1NULFxuICBTVEVSSUxJWkVfQ09TVCxcbiAgdHlwZSBMYWJTaW11bGF0aW9uLFxufSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHREZWZpbml0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJ5SWQ8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbCBhcyBUO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIHJlYWRvbmx5IHNpbTogTGFiU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogTGFiQXVkaW87XG4gIHByaXZhdGUgcmVhZG9ubHkgb25OZXdSdW46ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgb25Db250aW51ZVNhdmVkOiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Db250aW51ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29udGludWUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB1aVJvb3QgPSBieUlkPEhUTUxEaXZFbGVtZW50PigndWktcm9vdCcpO1xuXG4gIC8vIFRvcCBIVURcbiAgcHJpdmF0ZSByZWFkb25seSBodWRGdW5kcyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtZnVuZHMnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRDb3N0ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtY29zdCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFBhcml0eUZpbGwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXBhcml0eS1maWxsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkWWllbGQgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXlpZWxkJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU3RlcmlsaXR5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1zdGVyaWxpdHknKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5IZXBhR2xvYmFsID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1oZXBhLWdsb2JhbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkd1aWRlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1ndWlkZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICAvLyBMZWZ0IHN0YWNrXG4gIHByaXZhdGUgcmVhZG9ubHkgYWxlcnRCYW5uZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYWxlcnQtYmFubmVyJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQWxlcnRIZXBhID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hbGVydC1oZXBhJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxCYW5uZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PigndHV0b3JpYWwtYmFubmVyJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0U3RlcExhYmVsID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd0dXQtc3RlcC1sYWJlbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dFRpdGxlID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCd0dXQtdGl0bGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRCb2R5ID0gYnlJZDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ3R1dC1ib2R5Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVHV0U2tpcCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdHV0LXNraXAnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0YW5rVGFicyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0YW5rLXRhYnMnKTtcblxuICAvLyBSaWdodCBJbnNwZWN0b3JcbiAgcHJpdmF0ZSByZWFkb25seSBpbnNwTmFtZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PignaW5zcC1uYW1lJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgaW5zcFN0YXR1cyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdpbnNwLXN0YXR1cycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGluc3BZaWVsZEVzdCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaW5zcC15aWVsZC1lc3QnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBpbnNwQWN0aXZlQm9keSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdpbnNwLWFjdGl2ZS1ib2R5Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgaW5zcExvY2tlZEJvZHkgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaW5zcC1sb2NrZWQtYm9keScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGluc3BMb2NrZWREZXNjID0gYnlJZDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ2luc3AtbG9ja2VkLWRlc2MnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5VbmxvY2tUYW5rID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi11bmxvY2stdGFuaycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvc3RVbmxvY2tUYW5rID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdjb3N0LXVubG9jay10YW5rJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB2YWxCaW9tYXNzID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtYmlvbWFzcycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhckJpb21hc3MgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLWJpb21hc3MnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxCcm90aCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWJyb3RoJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyQnJvdGggPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLWJyb3RoJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsT3h5Z2VuID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtb3h5Z2VuJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyT3h5Z2VuID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1veHlnZW4nKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxTdGVyaWxpdHkgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1zdGVyaWxpdHknKTtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJTdGVyaWxpdHkgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLXN0ZXJpbGl0eScpO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuSGFydmVzdCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taGFydmVzdCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGhhcnZlc3RTdWIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2hhcnZlc3Qtc3ViJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVmaWxsQnJvdGggPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlZmlsbC1icm90aCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvc3RCcm90aCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignY29zdC1icm90aCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkF1dG9GZWVkID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hdXRvLWZlZWQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjb3N0QXV0b2ZlZWQgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2Nvc3QtYXV0b2ZlZWQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBnZlJhdGVMYWJlbCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignZ2YtcmF0ZS1sYWJlbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGdmRWNvID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2dmLWVjbycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGdmQmFsYW5jZWQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignZ2YtYmFsYW5jZWQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBnZlR1cmJvID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2dmLXR1cmJvJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBvMk1vZGVMYWJlbCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignbzItbW9kZS1sYWJlbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blNwYXJnZXIgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNwYXJnZXInKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5BbGdhZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tYWxnYWUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjb3N0QWxnYWUgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2Nvc3QtYWxnYWUnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHNjYWZMYWJlbCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc2NhZi1sYWJlbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blNjYWZTb3kgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNjYWYtc295Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU2NhZkNlbGx1bG9zZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc2NhZi1jZWxsdWxvc2UnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGVyaWxpemUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0ZXJpbGl6ZScpO1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRNb2RhbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdjb25jZXB0LW1vZGFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFRhZyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdjb25jZXB0LXRhZycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRUaXRsZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PignY29uY2VwdC10aXRsZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRQbGFpbiA9IGJ5SWQ8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdjb25jZXB0LXBsYWluJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFJlYWwgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignY29uY2VwdC1yZWFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQ29uY2VwdE9rID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jb25jZXB0LW9rJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBndWlkZU1vZGFsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2d1aWRlLW1vZGFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVMaXN0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2d1aWRlLWxpc3QnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5HdWlkZUNsb3NlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1ndWlkZS1jbG9zZScpO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZW5kLW1vZGFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kRGVzYyA9IGJ5SWQ8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdlbmQtZGVzYycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGVuZENvc3QgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2VuZC1jb3N0Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kWWllbGQgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2VuZC15aWVsZCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGVuZEJhdGNoZXMgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2VuZC1iYXRjaGVzJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kTWljcm9iZXMgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2VuZC1taWNyb2JlcycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkVuZENvbnRpbnVlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1lbmQtY29udGludWUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5FbmRSZXN0YXJ0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1lbmQtcmVzdGFydCcpO1xuXG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0RGVmaW5pdGlvbltdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogQ29uY2VwdERlZmluaXRpb24gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW06IExhYlNpbXVsYXRpb24sXG4gICAgYXVkaW86IExhYkF1ZGlvLFxuICAgIGNhbGxiYWNrczogeyBvbk5ld1J1bjogKCkgPT4gdm9pZDsgb25Db250aW51ZVNhdmVkOiAoKSA9PiB2b2lkIH0sXG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uTmV3UnVuID0gY2FsbGJhY2tzLm9uTmV3UnVuO1xuICAgIHRoaXMub25Db250aW51ZVNhdmVkID0gY2FsbGJhY2tzLm9uQ29udGludWVTYXZlZDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyR3VpZGVHbG9zc2FyeSgpO1xuICB9XG5cbiAgc2V0UmVhZHkoaGFzU2F2ZWRSdW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9IGhhc1NhdmVkUnVuID8gJ05ldyBMYWIgUnVuJyA6ICdTdGFydCBMYWInO1xuICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc1NhdmVkUnVuKTtcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBlbnF1ZXVlQ29uY2VwdChkZWY6IENvbmNlcHREZWZpbml0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdD8uaWQgPT09IGRlZi5pZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goZGVmKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zaG93Q29uY2VwdChkZWYpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdChkZWY6IENvbmNlcHREZWZpbml0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gZGVmO1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gZGVmLnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRlZi50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRQbGFpbi50ZXh0Q29udGVudCA9IGRlZi5wbGFpbkV4cGxhbmF0aW9uO1xuICAgIHRoaXMuY29uY2VwdFJlYWwudGV4dENvbnRlbnQgPSBkZWYucmVhbFdvcmxkQ29ubmVjdGlvbjtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dWaWN0b3J5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5lbmREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICdBbWF6aW5nIGVuZ2luZWVyaW5nISBCeSBzY2FsaW5nIHN0YWlubGVzcy1zdGVlbCBiaW9yZWFjdG9ycywgY29ubmVjdGluZyBwaG90b3N5bnRoZXRpYyBhbGdhZSBveHlnZW4sIGFuZCBtYXN0ZXJpbmcgcGxhbnQtYmFzZWQgc2NhZmZvbGRpbmcsIHlvdSBicm91Z2h0IGN1bHR1cmVkIG1lYXQgZG93biB0byBldmVyeWRheSBzdXBlcm1hcmtldCBwcmljZSBwYXJpdHkhJztcbiAgICB0aGlzLmVuZENvc3QudGV4dENvbnRlbnQgPSBgJCR7dGhpcy5zaW0uY29zdFBlcktnLnRvRml4ZWQoMil9YDtcbiAgICB0aGlzLmVuZFlpZWxkLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0udG90YWxZaWVsZEtnLnRvRml4ZWQoMSl9IGtnYDtcbiAgICB0aGlzLmVuZEJhdGNoZXMudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uYmF0Y2hlc0hhcnZlc3RlZCk7XG4gICAgdGhpcy5lbmRNaWNyb2Jlcy50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5taWNyb2Jlc0Jsb2NrZWQpO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub25OZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9uQ29udGludWVTYXZlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZXBhR2xvYmFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlckhlcGFDdXJ0YWluKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFsZXJ0SGVwYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJIZXBhQ3VydGFpbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0ICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICAgIGlmIChuZXh0KSB7XG4gICAgICAgIHRoaXMuc2hvd0NvbmNlcHQobmV4dCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUYW5rIENvbnRyb2xzXG4gICAgdGhpcy5idG5IYXJ2ZXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uaGFydmVzdFRhbmsodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZWZpbGxCcm90aC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnJlZmlsbEJyb3RoKHRoaXMuc2ltLnNlbGVjdGVkVGFua0lkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQXV0b0ZlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5pbnN0YWxsQXV0b0ZlZWQodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nZkVjby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNldEdyb3d0aEZhY3Rvcih0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCwgJ2VjbycpKTtcbiAgICB0aGlzLmdmQmFsYW5jZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRHcm93dGhGYWN0b3IodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQsICdiYWxhbmNlZCcpKTtcbiAgICB0aGlzLmdmVHVyYm8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRHcm93dGhGYWN0b3IodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQsICd0dXJibycpKTtcblxuICAgIHRoaXMuYnRuU3Bhcmdlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmZpcmVNaWNyb1NwYXJnZXIodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5BbGdhZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmluc3RhbGxBbGdhZSh0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNjYWZTb3kuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5hcHBseVNjYWZmb2xkKHRoaXMuc2ltLnNlbGVjdGVkVGFua0lkLCAnc295Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNjYWZDZWxsdWxvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5hcHBseVNjYWZmb2xkKHRoaXMuc2ltLnNlbGVjdGVkVGFua0lkLCAnY2VsbHVsb3NlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0ZXJpbGl6ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnN0ZXJpbGl6ZVRhbmsodGhpcy5zaW0uc2VsZWN0ZWRUYW5rSWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VbmxvY2tUYW5rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0udW5sb2NrVGFuayh0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVuZENvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLmVuZGxlc3NNb2RlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRW5kUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9uTmV3UnVuKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHM6IFNwYWNlID0gSEVQQSBBaXIgQ3VydGFpbiwgMS00ID0gU2VsZWN0IFRhbmtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zaW0udHJpZ2dlckhlcGFDdXJ0YWluKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNCcpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0VGFuayhOdW1iZXIoZS5rZXkpIC0gMSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckd1aWRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2d1aWRlLWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgPGgzPiR7ZGVmLnRpdGxlfTwvaDM+PHA+JHtkZWYucGxhaW5FeHBsYW5hdGlvbn08L3A+YDtcbiAgICAgIHRoaXMuZ3VpZGVMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICAvLyBUb3AgVGVsZW1ldHJ5XG4gICAgdGhpcy5odWRGdW5kcy50ZXh0Q29udGVudCA9IGAkJHtNYXRoLmZsb29yKHRoaXMuc2ltLmZ1bmRzKS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5odWRDb3N0LnRleHRDb250ZW50ID0gYCQke3RoaXMuc2ltLmNvc3RQZXJLZy50b0ZpeGVkKDIpfWA7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoKDEyMCAtIHRoaXMuc2ltLmNvc3RQZXJLZykgLyAoMTIwIC0gUEFSSVRZX1RBUkdFVCkpICogMTAwKSk7XG4gICAgdGhpcy5odWRQYXJpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5odWRZaWVsZC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnRvdGFsWWllbGRLZy50b0ZpeGVkKDEpfSBrZ2A7XG5cbiAgICBjb25zdCBhdmdTdGVyID0gdGhpcy5zaW0uZ2V0QXZnU3RlcmlsaXR5KCk7XG4gICAgdGhpcy5odWRTdGVyaWxpdHkudGV4dENvbnRlbnQgPSBgJHthdmdTdGVyfSVgO1xuICAgIHRoaXMuaHVkU3RlcmlsaXR5LmNsYXNzTmFtZSA9IGBodWQtdmFsdWUgJHthdmdTdGVyIDwgNzUgPyAnY29yYWwnIDogYXZnU3RlciA8IDkyID8gJ2FtYmVyJyA6ICdjeWFuJ31gO1xuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcblxuICAgIC8vIENvbnRhbWluYXRpb24gQWxlcnQgQmFubmVyXG4gICAgY29uc3QgaGFzTWljcm9iZXMgPSB0aGlzLnNpbS5taWNyb2Jlcy5sZW5ndGggPiAwO1xuICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc01pY3JvYmVzKTtcbiAgICB0aGlzLmJ0bkhlcGFHbG9iYWwuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgaGFzTWljcm9iZXMpO1xuICAgIHRoaXMuYnRuSGVwYUdsb2JhbC50ZXh0Q29udGVudCA9IGhhc01pY3JvYmVzID8gYEhFUEEhICgkJHtIRVBBX0NPU1R9KWAgOiBgSEVQQSAoJCR7SEVQQV9DT1NUfSlgO1xuXG4gICAgLy8gVHV0b3JpYWwgQmFubmVyXG4gICAgaWYgKCF0aGlzLnNpbS50dXRvcmlhbERvbmUgJiYgdGhpcy5zaW0udHV0b3JpYWxJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc2ltLnR1dG9yaWFsSW5kZXhdO1xuICAgICAgdGhpcy50dXRTdGVwTGFiZWwudGV4dENvbnRlbnQgPSBgVHV0b3JpYWwgXHUwMEI3IFN0ZXAgJHt0aGlzLnNpbS50dXRvcmlhbEluZGV4ICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBUYW5rIFNlbGVjdG9yIFRhYnNcbiAgICB0aGlzLnRhbmtUYWJzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIFRBTktfQ09ORklHUykge1xuICAgICAgY29uc3QgdGFuayA9IHRoaXMuc2ltLnRhbmtzW2NmZy5pZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgdGFuay10YWIgJHt0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZCA9PT0gY2ZnLmlkID8gJ3NlbGVjdGVkJyA6ICcnfSAke3RhbmsudW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBjb25zdCBkb3RDbGFzcyA9ICF0YW5rLnVubG9ja2VkXG4gICAgICAgID8gJ2xvY2tlZCdcbiAgICAgICAgOiB0YW5rLmJpb21hc3MgPj0gOTkuNVxuICAgICAgICAgID8gJ3JlYWR5J1xuICAgICAgICAgIDogdGFuay5jb250YW1pbmF0ZWQgfHwgdGFuay5icm90aCA8IDI1IHx8IHRhbmsub3h5Z2VuIDwgMjVcbiAgICAgICAgICAgID8gJ3dhcm4nXG4gICAgICAgICAgICA6ICcnO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInRhYi1kb3QgJHtkb3RDbGFzc31cIj48L3NwYW4+QmF5ICR7Y2ZnLmlkICsgMX0gKCR7Y2ZnLnZvbHVtZUxpdGVyc31MKWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZWxlY3RUYW5rKGNmZy5pZCkpO1xuICAgICAgdGhpcy50YW5rVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IEluc3BlY3RvciBQYW5lbFxuICAgIGNvbnN0IGNmZyA9IFRBTktfQ09ORklHU1t0aGlzLnNpbS5zZWxlY3RlZFRhbmtJZF07XG4gICAgY29uc3QgdGFuayA9IHRoaXMuc2ltLnRhbmtzW3RoaXMuc2ltLnNlbGVjdGVkVGFua0lkXTtcbiAgICB0aGlzLmluc3BOYW1lLnRleHRDb250ZW50ID0gY2ZnLm5hbWU7XG5cbiAgICBpZiAoIXRhbmsudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy50ZXh0Q29udGVudCA9ICdMb2NrZWQgQmlvcmVhY3RvciBCYXknO1xuICAgICAgdGhpcy5pbnNwWWllbGRFc3QudGV4dENvbnRlbnQgPSBgJHtjZmcuYmFzZVlpZWxkS2d9IGtnL2JhdGNoYDtcbiAgICAgIHRoaXMuaW5zcEFjdGl2ZUJvZHkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmluc3BMb2NrZWRCb2R5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5pbnNwTG9ja2VkRGVzYy50ZXh0Q29udGVudCA9IGNmZy5kZXNjcmlwdGlvbjtcbiAgICAgIHRoaXMuY29zdFVubG9ja1RhbmsudGV4dENvbnRlbnQgPSBgJCR7Y2ZnLnVubG9ja0Nvc3QudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgICAgdGhpcy5idG5VbmxvY2tUYW5rLmRpc2FibGVkID0gdGhpcy5zaW0uZnVuZHMgPCBjZmcudW5sb2NrQ29zdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmluc3BBY3RpdmVCb2R5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5zcExvY2tlZEJvZHkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBlc3QgPSB0aGlzLnNpbS5nZXRFc3RpbWF0ZWRIYXJ2ZXN0KHRhbmsuaWQpO1xuICAgIHRoaXMuaW5zcFlpZWxkRXN0LnRleHRDb250ZW50ID0gYCske2VzdC55aWVsZEtnfSBrZ2A7XG4gICAgY29uc3QgcmVhZHkgPSB0YW5rLmJpb21hc3MgPj0gOTkuNTtcbiAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSByZWFkeVxuICAgICAgPyAnUmVhZHkgdG8gSGFydmVzdCEnXG4gICAgICA6IHRhbmsuY29udGFtaW5hdGVkXG4gICAgICAgID8gJ0NvbnRhbWluYXRpb24gQWxlcnQhJ1xuICAgICAgICA6ICdDdWx0dXJpbmcgTXVzY2xlIENlbGxzJztcbiAgICB0aGlzLmluc3BTdGF0dXMuc3R5bGUuY29sb3IgPSByZWFkeSA/ICcjZmZlNDVlJyA6IHRhbmsuY29udGFtaW5hdGVkID8gJyNmZjVjNzcnIDogJyMzOGUwZjAnO1xuXG4gICAgLy8gR2F1Z2VzXG4gICAgdGhpcy52YWxCaW9tYXNzLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcih0YW5rLmJpb21hc3MpfSVgO1xuICAgIHRoaXMuYmFyQmlvbWFzcy5zdHlsZS53aWR0aCA9IGAke3RhbmsuYmlvbWFzcy50b0ZpeGVkKDEpfSVgO1xuXG4gICAgdGhpcy52YWxCcm90aC50ZXh0Q29udGVudCA9IGAke01hdGguZmxvb3IodGFuay5icm90aCl9JWA7XG4gICAgdGhpcy5iYXJCcm90aC5zdHlsZS53aWR0aCA9IGAke3RhbmsuYnJvdGgudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmJhckJyb3RoLmNsYXNzTmFtZSA9IGBnYXVnZS1maWxsICR7dGFuay5icm90aCA8IDI1ID8gJ2ZpbGwtd2FybicgOiAnZmlsbC1icm90aCd9YDtcblxuICAgIHRoaXMudmFsT3h5Z2VuLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcih0YW5rLm94eWdlbil9JWA7XG4gICAgdGhpcy5iYXJPeHlnZW4uc3R5bGUud2lkdGggPSBgJHt0YW5rLm94eWdlbi50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMuYmFyT3h5Z2VuLmNsYXNzTmFtZSA9IGBnYXVnZS1maWxsICR7dGFuay5veHlnZW4gPCAyNSA/ICdmaWxsLXdhcm4nIDogJ2ZpbGwtb3h5Z2VuJ31gO1xuXG4gICAgdGhpcy52YWxTdGVyaWxpdHkudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHRhbmsuc3RlcmlsaXR5KX0lYDtcbiAgICB0aGlzLmJhclN0ZXJpbGl0eS5zdHlsZS53aWR0aCA9IGAke3Rhbmsuc3RlcmlsaXR5LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5iYXJTdGVyaWxpdHkuY2xhc3NOYW1lID0gYGdhdWdlLWZpbGwgJHt0YW5rLnN0ZXJpbGl0eSA8IDc1ID8gJ2ZpbGwtd2FybicgOiAnZmlsbC1zdGVyaWxpdHknfWA7XG5cbiAgICAvLyBIYXJ2ZXN0IEJ1dHRvblxuICAgIHRoaXMuYnRuSGFydmVzdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcmVhZHkpO1xuICAgIHRoaXMuaGFydmVzdFN1Yi50ZXh0Q29udGVudCA9IGArJCR7ZXN0LnBheW91dC50b0xvY2FsZVN0cmluZygpfSBcdTAwQjcgJHtlc3QueWllbGRLZ30ga2dgO1xuXG4gICAgLy8gQnJvdGggJiBHcm93dGggRmFjdG9yc1xuICAgIHRoaXMuY29zdEJyb3RoLnRleHRDb250ZW50ID0gYCQke2NmZy5icm90aFJlZmlsbENvc3R9YDtcbiAgICB0aGlzLmJ0blJlZmlsbEJyb3RoLmRpc2FibGVkID0gdGFuay5icm90aCA+PSA5OSB8fCB0aGlzLnNpbS5mdW5kcyA8IGNmZy5icm90aFJlZmlsbENvc3Q7XG5cbiAgICB0aGlzLmJ0bkF1dG9GZWVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhbmsuYXV0b0ZlZWQpO1xuICAgIHRoaXMuYnRuQXV0b0ZlZWQuZGlzYWJsZWQgPSB0YW5rLmF1dG9GZWVkIHx8IHRoaXMuc2ltLmZ1bmRzIDwgQVVUT19GRUVEX0NPU1Q7XG4gICAgdGhpcy5jb3N0QXV0b2ZlZWQudGV4dENvbnRlbnQgPSB0YW5rLmF1dG9GZWVkID8gJ0FDVElWRScgOiBgJCR7QVVUT19GRUVEX0NPU1R9YDtcblxuICAgIHRoaXMuZ2ZSYXRlTGFiZWwudGV4dENvbnRlbnQgPVxuICAgICAgdGFuay5ncm93dGhGYWN0b3IgPT09ICd0dXJibycgPyAnMS41XHUwMEQ3IEZhc3QnIDogdGFuay5ncm93dGhGYWN0b3IgPT09ICdlY28nID8gJzAuNlx1MDBENyBFY28nIDogJzEuMFx1MDBENyBCYWxhbmNlZCc7XG4gICAgdGhpcy5nZkVjby5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YW5rLmdyb3d0aEZhY3RvciA9PT0gJ2VjbycpO1xuICAgIHRoaXMuZ2ZCYWxhbmNlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YW5rLmdyb3d0aEZhY3RvciA9PT0gJ2JhbGFuY2VkJyk7XG4gICAgdGhpcy5nZlR1cmJvLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRhbmsuZ3Jvd3RoRmFjdG9yID09PSAndHVyYm8nKTtcblxuICAgIC8vIE94eWdlbiBQZXJmdXNpb25cbiAgICB0aGlzLm8yTW9kZUxhYmVsLnRleHRDb250ZW50ID0gdGFuay5hbGdhZUNvbm5lY3RlZCA/ICdBbGdhZSBDby1DdWx0dXJlJyA6ICdNYW51YWwgU3Bhcmdlcic7XG4gICAgdGhpcy5idG5TcGFyZ2VyLmRpc2FibGVkID0gdGFuay5veHlnZW4gPj0gOTkgfHwgdGhpcy5zaW0uZnVuZHMgPCBTUEFSR0VSX0NPU1Q7XG4gICAgdGhpcy5idG5BbGdhZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YW5rLmFsZ2FlQ29ubmVjdGVkKTtcbiAgICB0aGlzLmJ0bkFsZ2FlLmRpc2FibGVkID0gdGFuay5hbGdhZUNvbm5lY3RlZCB8fCB0aGlzLnNpbS5mdW5kcyA8IEFMR0FFX0NPU1Q7XG4gICAgdGhpcy5jb3N0QWxnYWUudGV4dENvbnRlbnQgPSB0YW5rLmFsZ2FlQ29ubmVjdGVkID8gJ0xJTktFRCcgOiBgJCR7QUxHQUVfQ09TVH1gO1xuXG4gICAgLy8gU2NhZmZvbGRpbmdcbiAgICB0aGlzLnNjYWZMYWJlbC50ZXh0Q29udGVudCA9XG4gICAgICB0YW5rLnNjYWZmb2xkID09PSAnY2VsbHVsb3NlJ1xuICAgICAgICA/ICdDZWxsdWxvc2UgTWVzaCdcbiAgICAgICAgOiB0YW5rLnNjYWZmb2xkID09PSAnc295J1xuICAgICAgICAgID8gJ1NveSBNYXRyaXgnXG4gICAgICAgICAgOiAnTm9uZSAoU291cCknO1xuICAgIHRoaXMuYnRuU2NhZlNveS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YW5rLnNjYWZmb2xkID09PSAnc295Jyk7XG4gICAgdGhpcy5idG5TY2FmU295LmRpc2FibGVkID0gdGFuay5zY2FmZm9sZCA9PT0gJ3NveScgfHwgdGhpcy5zaW0uZnVuZHMgPCBTT1lfQ09TVDtcbiAgICB0aGlzLmJ0blNjYWZDZWxsdWxvc2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGFuay5zY2FmZm9sZCA9PT0gJ2NlbGx1bG9zZScpO1xuICAgIHRoaXMuYnRuU2NhZkNlbGx1bG9zZS5kaXNhYmxlZCA9IHRhbmsuc2NhZmZvbGQgPT09ICdjZWxsdWxvc2UnIHx8IHRoaXMuc2ltLmZ1bmRzIDwgQ0VMTFVMT1NFX0NPU1Q7XG5cbiAgICAvLyBTdGVyaWxpemF0aW9uIGJ1dHRvbiBpZiBzdGVyaWxpdHkgZGlwcGVkXG4gICAgdGhpcy5idG5TdGVyaWxpemUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGFuay5zdGVyaWxpdHkgPj0gOTUpO1xuICAgIHRoaXMuYnRuU3RlcmlsaXplLmRpc2FibGVkID0gdGFuay5zdGVyaWxpdHkgPj0gOTk7XG4gICAgdGhpcy5idG5TdGVyaWxpemUucXVlcnlTZWxlY3RvcignLmJ0bi1jb3N0JykhLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuc2ltLmZ1bmRzID49IFNURVJJTElaRV9DT1NUID8gYCQke1NURVJJTElaRV9DT1NUfSAoUmVzdG9yZSAxMDAlKWAgOiAnRW1lcmdlbmN5IEZyZWUnO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUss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
