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

// src/main.ts
import * as THREE3 from "three";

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
var GameAudio = class {
  mgr;
  loaded = false;
  bgmStarted = false;
  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: "dba_audio_muted",
      defaultSfxMinGapMs: 55
    });
  }
  async preload() {
    if (this.loaded) return;
    await this.mgr.load({
      bgm: "assets/audio/bgm_underground.mp3",
      ui_click: "assets/audio/ui_click.wav",
      place_glass: "assets/audio/place_glass.wav",
      place_copper: "assets/audio/place_copper.wav",
      place_bentonite: "assets/audio/place_bentonite.wav",
      place_granite: "assets/audio/place_granite.wav",
      seismic_rumble: "assets/audio/seismic_rumble.wav",
      water_flow: "assets/audio/water_flow.wav",
      certify_chime: "assets/audio/certify_chime.wav",
      fail_crack: "assets/audio/fail_crack.wav"
    });
    this.loaded = true;
  }
  unlockAndStartBgm() {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, fadeMs: 900 });
    }
  }
  play(key, opts) {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, fadeMs: 900 });
    }
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      jitter: opts?.jitter ?? 0.04
    });
  }
  toggleMute() {
    const muted = this.mgr.toggleMute();
    return muted;
  }
  isMuted() {
    return this.mgr.isMuted();
  }
};

// src/data.ts
var BARRIER_SPECS = [
  {
    id: "glass",
    order: 1,
    name: "Glass Matrix",
    shortName: "1. Glass",
    swatch: "#34d399",
    conceptId: "vitrification",
    standardCost: 1,
    reinforcedCost: 2,
    standardLabel: "Borosilicate",
    reinforcedLabel: "Hi-Density Glass",
    summary: "Locks radioactive isotopes inside solid, waterproof volcanic-grade glass."
  },
  {
    id: "copper",
    order: 2,
    name: "Copper Cask",
    shortName: "2. Copper",
    swatch: "#e58e52",
    conceptId: "copper_cask",
    standardCost: 1,
    reinforcedCost: 2,
    standardLabel: "5 cm Wall",
    reinforcedLabel: "8 cm Thick Wall",
    summary: "Oxygen-free copper canister with cast-iron core resists underground corrosion."
  },
  {
    id: "bentonite",
    order: 3,
    name: "Bentonite Clay",
    shortName: "3. Bentonite",
    swatch: "#d9a45b",
    conceptId: "bentonite_clay",
    standardCost: 1,
    reinforcedCost: 2,
    standardLabel: "Std Buffer",
    reinforcedLabel: "Hi-Swell Buffer",
    summary: "Swelling clay cushion absorbs earthquake shockwaves and blocks groundwater."
  },
  {
    id: "granite",
    order: 4,
    name: "Granite Seal",
    shortName: "4. Granite",
    swatch: "#94a3b8",
    conceptId: "granite_bedrock",
    standardCost: 1,
    reinforcedCost: 2,
    standardLabel: "Rock Backfill",
    reinforcedLabel: "Bulkhead Lock",
    summary: "Seals the deposition shaft back into billion-year-old stable granite bedrock."
  }
];
var SCENARIOS = [
  {
    id: "site_standard",
    index: 0,
    code: "SITE 01",
    name: "Stable Crystalline Granite",
    depthLabel: "DEPTH 450M \xB7 NORDIC SHIELD",
    budget: 4,
    allowReinforced: false,
    seismicPeakMPa: 34,
    tectonicLimitMPa: 50,
    groundwaterFlow: 0.35,
    sulfideCorrosion: 0.3,
    briefing: "Install all 4 multi-barrier layers in sequence, then run your first 100,000-year geological integrity test.",
    engineeringTip: "Standard multi-barrier layers work together: Glass locks isotopes, Copper stops water, Bentonite cushions quakes, and Granite isolates the vault."
  },
  {
    id: "site_seismic",
    index: 1,
    code: "SITE 02",
    name: "High-Seismic Fault Zone",
    depthLabel: "DEPTH 520M \xB7 ACTIVE FAULT MARGIN",
    budget: 5,
    allowReinforced: true,
    seismicPeakMPa: 86,
    tectonicLimitMPa: 50,
    groundwaterFlow: 0.42,
    sulfideCorrosion: 0.35,
    briefing: "Future ice-age glacial rebound triggers 86 MPa shear waves! Upgrade the right shock-absorbing barrier within your 5-point budget.",
    engineeringTip: "Bentonite clay acts like a hydraulic shock absorber. Upgrading to Hi-Swell Bentonite dampens tectonic shear waves before they crack the copper cask!"
  },
  {
    id: "site_groundwater",
    index: 2,
    code: "SITE 03",
    name: "High-Groundwater Fracture Zone",
    depthLabel: "DEPTH 480M \xB7 SALINE FRACTURE",
    budget: 6,
    allowReinforced: true,
    seismicPeakMPa: 54,
    tectonicLimitMPa: 50,
    groundwaterFlow: 0.92,
    sulfideCorrosion: 0.88,
    briefing: "Pressurized mineral-rich groundwater seeps through rock fractures. Allocate your 6-point budget to prevent corrosion and water intrusion.",
    engineeringTip: "Reinforce both the Copper Cask (8 cm wall) and Bentonite Clay Buffer (Hi-Swell) to block pressurized brine and stop sulfide corrosion for 100,000 years."
  }
];
var CONCEPTS = {
  vitrification: {
    id: "vitrification",
    title: "Vitrification (Glass Matrix)",
    eyebrow: "Barrier 1 \xB7 Solid Waste Form",
    body: "Instead of storing liquid waste, engineers melt radioactive isotopes with silica sand at 1,100\xB0C and pour them into solid borosilicate glass logs\u2014similar to tough Pyrex kitchen glass. The waste becomes part of the glass itself so it cannot spill or blow away.",
    fact: "Real-World Scale: All high-level nuclear waste ever produced by an entire country\u2019s power plants fits inside a single football field stacked just a few meters high!"
  },
  copper_cask: {
    id: "copper_cask",
    title: "Oxygen-Free Copper Canister",
    eyebrow: "Barrier 2 \xB7 Corrosion Shield",
    body: "Deep underground, there is almost no oxygen dissolved in the rock water. Pure copper does not rust without oxygen\u2014native copper deposits have survived untouched in granite bedrock for over a billion years.",
    fact: "Inside the 5 cm copper shell sits a heavy cast-iron insert that holds the vitrified canisters and withstands the crushing weight of future ice sheets."
  },
  bentonite_clay: {
    id: "bentonite_clay",
    title: "Bentonite Swelling Clay",
    eyebrow: "Barrier 3 \xB7 Shock Absorber & Seal",
    body: "Bentonite is a special volcanic clay. When groundwater touches it, the clay absorbs water and swells tightly against the granite rock, sealing cracks completely. Because it stays soft and plastic like dense putty, it also absorbs earthquake shockwaves!",
    fact: "Real repositories like Finland\u2019s Onkalo pack compressed bentonite ring blocks right around every copper canister to cushion rock shear."
  },
  granite_bedrock: {
    id: "granite_bedrock",
    title: "Billion-Year Granite Bedrock",
    eyebrow: "Barrier 4 \xB7 Geological Isolation",
    body: "Crystalline granite shield rock 450 meters underground has stayed geologically stable for nearly 2 billion years. Sealing the deposition tunnel with crushed granite and concrete locks the vault far below drinking water, weather, and surface life.",
    fact: "Even if all human markers disappeared over millennia, half a kilometer of solid rock keeps the repository passively safe with zero electricity or maintenance."
  },
  half_life: {
    id: "half_life",
    title: "Radioactive Half-Life",
    eyebrow: "Nuclear Physics \xB7 Decay Clock",
    body: "A half-life is the time it takes for half of a radioactive isotope to naturally transform into a stable, harmless atom. Fast-decaying isotopes are the hottest and brightest at first\u2014and vanish within a few centuries!",
    fact: "After 10 half-lives, 99.9% of an isotope has decayed. By Year 300, nearly all Cesium-137 and Strontium-90 are gone!"
  }
};
var ISOTOPE_STAGES = [
  {
    year: 0,
    label: "Year 0",
    shortLivedPct: 100,
    longLivedPct: 100,
    hazardRatioText: "1,000x Natural Ore",
    hazardBarPct: 100,
    detail: "Freshly vitrified waste is thermally warm and intensely radioactive, dominated by short-lived fission products (Cesium-137 & Strontium-90). Multi-barrier shielding keeps surface dose at zero."
  },
  {
    year: 30,
    label: "Year 30",
    shortLivedPct: 50,
    longLivedPct: 99,
    hazardRatioText: "520x Natural Ore",
    hazardBarPct: 76,
    detail: "One half-life of Cesium-137 & Strontium-90 has passed! Heat and radiation from short-lived isotopes have already dropped by half."
  },
  {
    year: 300,
    label: "Year 300",
    shortLivedPct: 0.1,
    longLivedPct: 94,
    hazardRatioText: "45x Natural Ore",
    hazardBarPct: 44,
    detail: "Ten half-lives later, 99.9% of short-lived Cesium-137 and Strontium-90 are completely gone\u2014turned into stable barium and zirconium! Thermal heat drops dramatically."
  },
  {
    year: 1e4,
    label: "10,000 Yrs",
    shortLivedPct: 0,
    longLivedPct: 75,
    hazardRatioText: "6x Natural Ore",
    hazardBarPct: 22,
    detail: "Ice ages come and go on the surface, while 450m down in granite, bentonite clay absorbs glacial seismic shifts and the copper canister remains intact."
  },
  {
    year: 1e5,
    label: "100,000 Yrs",
    shortLivedPct: 0,
    longLivedPct: 6,
    hazardRatioText: "1x Natural Ore",
    hazardBarPct: 5,
    detail: "Mission Complete! Even long-lived Plutonium-239 has decayed through multiple half-lives. The vault is now no more radioactive than the natural uranium ore originally mined from the Earth."
  }
];
var TUTORIAL_STEPS = [
  {
    barrier: "glass",
    text: 'Step 1: Tap "1. Glass" below (or press 1) to lower the vitrified borosilicate Glass Matrix into the granite shaft.'
  },
  {
    barrier: "copper",
    text: 'Step 2: Great! Now install "2. Copper" (key 2) to seal the glass core inside an oxygen-free corrosion-proof Copper Cask.'
  },
  {
    barrier: "bentonite",
    text: 'Step 3: Next, pack "3. Bentonite" (key 3) around the cask. This swelling clay blocks groundwater and cushions earthquakes!'
  },
  {
    barrier: "granite",
    text: 'Step 4: Seal the shaft with "4. Granite" (key 4) to lock the vault inside billion-year-old bedrock.'
  },
  {
    barrier: null,
    text: 'All 4 barriers are in place! Press "Run 100,000-Yr Test" to simulate groundwater intrusion and seismic waves.'
  }
];

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/simulation.ts
var SIM_DURATION_SEC = 10;
var SEISMIC_EVENTS_T = [0.28, 0.56, 0.8];
var VaultSimulation = class _VaultSimulation {
  scenario;
  barriers = /* @__PURE__ */ new Map();
  running = false;
  paused = false;
  simTime = 0;
  elapsedYears = 0;
  integrity = 100;
  peakStress = 0;
  triggeredSeismic = /* @__PURE__ */ new Set();
  triggeredWater = false;
  finishedResult = null;
  start(scenario, barriers) {
    this.scenario = scenario;
    this.barriers = new Map(barriers);
    this.running = true;
    this.paused = false;
    this.simTime = 0;
    this.elapsedYears = 0;
    this.integrity = 100;
    this.peakStress = 0;
    this.triggeredSeismic.clear();
    this.triggeredWater = false;
    this.finishedResult = null;
  }
  stop() {
    this.running = false;
    this.paused = false;
  }
  setPaused(p) {
    this.paused = p;
  }
  isRunning() {
    return this.running;
  }
  isPaused() {
    return this.paused;
  }
  getElapsedYears() {
    return this.elapsedYears;
  }
  getIntegrity() {
    return this.integrity;
  }
  /** Logarithmic mapping from t in [0,1] to years in [0, 100_000]. */
  static progressToYears(t) {
    const clamped = Math.max(0, Math.min(1, t));
    if (clamped <= 0) return 0;
    const raw = (Math.pow(10, 5 * clamped) - 1) / (1e5 - 1);
    return Math.round(raw * 1e5);
  }
  /** Normalized visual radiation percentage (100% at year 0 -> ~1% at year 100,000). */
  static radiationAtYear(years) {
    if (years <= 0) return 100;
    const shortLived = 72 * Math.pow(0.5, years / 30);
    const longLived = 28 * Math.pow(0.5, years / 24100);
    return Math.max(0.8, Math.min(100, shortLived + longLived));
  }
  step(dt) {
    if (!this.running || this.finishedResult) {
      return {
        elapsedYears: this.elapsedYears,
        progress: Math.min(1, this.simTime / SIM_DURATION_SEC),
        radiationPct: _VaultSimulation.radiationAtYear(this.elapsedYears),
        barrierIntegrity: this.integrity,
        tectonicStressMPa: 0,
        groundwaterActive: false,
        seismicPulse: 0,
        phaseLabel: "STANDBY",
        phaseDesc: "Ready to run 100,000-year geological simulation.",
        justTriggeredSeismic: false,
        justTriggeredWater: false,
        finished: Boolean(this.finishedResult),
        result: this.finishedResult
      };
    }
    if (!this.paused) {
      this.simTime = Math.min(SIM_DURATION_SEC, this.simTime + dt);
    }
    const t = this.simTime / SIM_DURATION_SEC;
    this.elapsedYears = _VaultSimulation.progressToYears(t);
    const radiationPct = _VaultSimulation.radiationAtYear(this.elapsedYears);
    const hasGlass = this.barriers.has("glass");
    const copperGrade = this.barriers.get("copper") ?? null;
    const bentoniteGrade = this.barriers.get("bentonite") ?? null;
    const graniteGrade = this.barriers.get("granite") ?? null;
    if (!hasGlass && t >= 0.05) {
      return this.fail(
        "missing_glass",
        "No Vitrified Glass Matrix Loaded",
        "The deposition shaft has no vitrified waste form inside! Install the Glass Matrix first so radioactive isotopes are locked into solid borosilicate glass.",
        radiationPct,
        0
      );
    }
    const groundwaterActive = t >= 0.16;
    let justTriggeredWater = false;
    if (groundwaterActive && !this.triggeredWater) {
      this.triggeredWater = true;
      justTriggeredWater = true;
    }
    let seismicPulse = 0;
    let justTriggeredSeismic = false;
    for (let i = 0; i < SEISMIC_EVENTS_T.length; i++) {
      const evT = SEISMIC_EVENTS_T[i];
      const dist = Math.abs(t - evT);
      if (dist < 0.085) {
        const wave = Math.cos(dist / 0.085 * (Math.PI * 0.5));
        seismicPulse = Math.max(seismicPulse, wave * wave);
      }
      if (t >= evT - 0.03 && !this.triggeredSeismic.has(i)) {
        this.triggeredSeismic.add(i);
        justTriggeredSeismic = true;
      }
    }
    const shockPassThrough = bentoniteGrade === "reinforced" ? 0.24 : bentoniteGrade === "standard" ? 0.48 : 1;
    const baseStress = this.scenario.seismicPeakMPa * (0.12 + 0.88 * seismicPulse);
    const effectiveStress = Math.round(baseStress * shockPassThrough);
    this.peakStress = Math.max(this.peakStress, effectiveStress);
    if (!graniteGrade && t >= 0.36) {
      this.integrity = Math.max(20, this.integrity - 55);
      return this.fail(
        "seal",
        "Upper Tunnel Seal Unplugged",
        "Without the Granite Backfill & Seal cap, groundwater flooded straight down the open deposition shaft from the tunnel above.",
        radiationPct,
        effectiveStress
      );
    }
    if (seismicPulse > 0.72 && effectiveStress > this.scenario.tectonicLimitMPa) {
      this.integrity = Math.max(12, this.integrity - 68);
      const reason = !bentoniteGrade ? "Copper Cask Fractured by Seismic Shear!" : "Standard Bentonite Overwhelmed by Fault Shear!";
      const detail = !bentoniteGrade ? `At ${this.elapsedYears.toLocaleString()} years, a ${this.scenario.seismicPeakMPa} MPa earthquake hit the rigid copper cask directly (${effectiveStress} MPa > ${this.scenario.tectonicLimitMPa} MPa limit). Add a Bentonite Clay Buffer to cushion the rock movement!` : `This active fault zone reached ${this.scenario.seismicPeakMPa} MPa! Standard bentonite let ${effectiveStress} MPa through. Upgrade to Hi-Swell Bentonite Clay to absorb the shear wave.`;
      return this.fail("seismic", reason, detail, radiationPct, effectiveStress);
    }
    if (groundwaterActive && !this.paused) {
      let corrosionRate = 0;
      if (!copperGrade) {
        corrosionRate = 34 * this.scenario.groundwaterFlow;
      } else {
        const waterBlock = bentoniteGrade === "reinforced" ? 0.12 : bentoniteGrade === "standard" ? 0.42 : 1;
        const copperRes = copperGrade === "reinforced" ? 0.18 : 0.65;
        const effectiveCorrosion = this.scenario.sulfideCorrosion * waterBlock * copperRes;
        if (effectiveCorrosion > 0.16) {
          corrosionRate = (effectiveCorrosion - 0.1) * 62;
        } else {
          corrosionRate = effectiveCorrosion * 6.5;
        }
      }
      this.integrity = Math.max(0, this.integrity - corrosionRate * dt);
      if (this.integrity < 45) {
        const reason = !copperGrade ? "Groundwater Breached Exposed Glass Matrix!" : "Pressurized Brine Corroded the Copper Cask!";
        const detail = !copperGrade ? `Without an Oxygen-Free Copper Cask, deep groundwater reached the glass core at ${this.elapsedYears.toLocaleString()} years. Always encapsulate vitrified glass inside copper!` : `In this high-groundwater fracture zone, mineral-rich brine penetrated past your barriers at ${this.elapsedYears.toLocaleString()} years. Upgrade to an 8 cm Thick-Wall Copper Cask and Hi-Swell Bentonite Clay!`;
        return this.fail("corrosion", reason, detail, radiationPct, effectiveStress);
      }
    }
    let phaseLabel = "THERMAL & SHORT-LIVED DECAY";
    let phaseDesc = "Cesium-137 & Strontium-90 heat peaks, then rapidly decays by 99.9% over 300 years.";
    if (t >= 0.72) {
      phaseLabel = "100,000-YEAR LONG-TERM STABILITY";
      phaseDesc = "Long-lived actinides decay toward natural uranium ore levels inside stable granite.";
    } else if (seismicPulse > 0.25) {
      phaseLabel = "TECTONIC SEISMIC SHOCKWAVE";
      phaseDesc = bentoniteGrade ? "Bentonite clay buffer flexes like a shock absorber, dampening shear stress!" : "WARNING: Seismic shear wave striking rigid canister directly!";
    } else if (t >= 0.16) {
      phaseLabel = "GROUNDWATER INTRUSION TEST";
      phaseDesc = bentoniteGrade ? "Bentonite clay swells on contact with groundwater, sealing granite micro-fractures." : "Groundwater seeping directly into the deposition shaft!";
    }
    if (t >= 1) {
      this.running = false;
      this.finishedResult = {
        certified: true,
        failedAtYear: null,
        failureReason: null,
        failureCause: null,
        finalIntegrity: Math.round(this.integrity),
        peakStressMPa: this.peakStress,
        finalRadiationPct: Number(radiationPct.toFixed(1))
      };
      return {
        elapsedYears: 1e5,
        progress: 1,
        radiationPct,
        barrierIntegrity: Math.round(this.integrity),
        tectonicStressMPa: effectiveStress,
        groundwaterActive: true,
        seismicPulse: 0,
        phaseLabel: "CERTIFIED \xB7 100,000 YEARS",
        phaseDesc: "All barriers held! Radiation has decayed to natural granite ore background levels.",
        justTriggeredSeismic,
        justTriggeredWater,
        finished: true,
        result: this.finishedResult
      };
    }
    return {
      elapsedYears: this.elapsedYears,
      progress: t,
      radiationPct,
      barrierIntegrity: Math.round(this.integrity),
      tectonicStressMPa: effectiveStress,
      groundwaterActive,
      seismicPulse,
      phaseLabel,
      phaseDesc,
      justTriggeredSeismic,
      justTriggeredWater,
      finished: false,
      result: null
    };
  }
  fail(cause, reason, detail, radiationPct, stress) {
    this.running = false;
    this.finishedResult = {
      certified: false,
      failedAtYear: this.elapsedYears,
      failureReason: `${reason} \u2014 ${detail}`,
      failureCause: cause,
      finalIntegrity: Math.round(this.integrity),
      peakStressMPa: this.peakStress,
      finalRadiationPct: Number(radiationPct.toFixed(1))
    };
    return {
      elapsedYears: this.elapsedYears,
      progress: Math.min(1, this.simTime / SIM_DURATION_SEC),
      radiationPct,
      barrierIntegrity: Math.round(this.integrity),
      tectonicStressMPa: stress,
      groundwaterActive: this.triggeredWater,
      seismicPulse: cause === "seismic" ? 1 : 0,
      phaseLabel: "BARRIER BREACH DETECTED",
      phaseDesc: reason,
      justTriggeredSeismic: false,
      justTriggeredWater: false,
      finished: true,
      result: this.finishedResult
    };
  }
};

// ../home/sandbox/node_modules/eventemitter3/index.mjs
var import_index = __toESM(require_eventemitter3(), 1);
var eventemitter3_default = import_index.default;

// src/ui.ts
var GameUI = class extends eventemitter3_default {
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  uiRoot = document.getElementById("ui-root");
  hudSiteDepth = document.getElementById("hud-site-depth");
  hudSiteName = document.getElementById("hud-site-name");
  siteTabsEl = document.getElementById("site-tabs");
  valYears = document.getElementById("val-years");
  barYears = document.getElementById("bar-years");
  valRad = document.getElementById("val-rad");
  barRad = document.getElementById("bar-rad");
  valIntegrity = document.getElementById("val-integrity");
  barIntegrity = document.getElementById("bar-integrity");
  valStress = document.getElementById("val-stress");
  barStress = document.getElementById("bar-stress");
  btnCamera = document.getElementById("btn-camera");
  btnIsotopes = document.getElementById("btn-isotopes");
  btnGlossary = document.getElementById("btn-glossary");
  btnMute = document.getElementById("btn-mute");
  mentorBar = document.getElementById("mentor-bar");
  mentorText = document.getElementById("mentor-text");
  btnMentorHide = document.getElementById("btn-mentor-hide");
  engineeringDock = document.getElementById("engineering-dock");
  barrierGrid = document.getElementById("barrier-grid");
  valBudget = document.getElementById("val-budget");
  btnClearVault = document.getElementById("btn-clear-vault");
  btnRunSim = document.getElementById("btn-run-sim");
  simControls = document.getElementById("sim-controls");
  simPhaseLabel = document.getElementById("sim-phase-label");
  simPhaseDesc = document.getElementById("sim-phase-desc");
  btnSimPause = document.getElementById("btn-sim-pause");
  btnSimStop = document.getElementById("btn-sim-stop");
  conceptModal = document.getElementById("concept-modal");
  conceptEyebrow = document.getElementById("concept-eyebrow");
  conceptTitle = document.getElementById("concept-title");
  conceptBody = document.getElementById("concept-body");
  conceptFact = document.getElementById("concept-fact");
  btnConceptOk = document.getElementById("btn-concept-ok");
  isotopeModal = document.getElementById("isotope-modal");
  isoSteps = document.getElementById("iso-steps");
  isoShortVal = document.getElementById("iso-short-val");
  isoShortBar = document.getElementById("iso-short-bar");
  isoLongVal = document.getElementById("iso-long-val");
  isoLongBar = document.getElementById("iso-long-bar");
  isoTotalVal = document.getElementById("iso-total-val");
  isoTotalBar = document.getElementById("iso-total-bar");
  isoDetail = document.getElementById("iso-detail");
  btnIsoClose = document.getElementById("btn-iso-close");
  glossaryModal = document.getElementById("glossary-modal");
  glossaryList = document.getElementById("glossary-list");
  btnGlossaryClose = document.getElementById("btn-glossary-close");
  resultModal = document.getElementById("result-modal");
  resultEyebrow = document.getElementById("result-eyebrow");
  resultTitle = document.getElementById("result-title");
  resultBody = document.getElementById("result-body");
  resultDiagnostic = document.getElementById("result-diagnostic");
  btnResultIsotopes = document.getElementById("btn-result-isotopes");
  btnResultRevise = document.getElementById("btn-result-revise");
  btnResultNext = document.getElementById("btn-result-next");
  mentorDismissed = false;
  activeIsoIdx = 0;
  constructor() {
    super();
    this.buildStaticModals();
    this.bindEvents();
  }
  buildStaticModals() {
    this.isoSteps.innerHTML = "";
    ISOTOPE_STAGES.forEach((stage, idx) => {
      const btn = document.createElement("button");
      btn.className = "timeline-step-btn";
      btn.textContent = stage.label;
      btn.addEventListener("click", () => {
        this.emit("uiClick");
        this.selectIsotopeStage(idx);
      });
      this.isoSteps.appendChild(btn);
    });
    this.selectIsotopeStage(0);
    this.glossaryList.innerHTML = "";
    for (const concept of Object.values(CONCEPTS)) {
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `<h4>${concept.title}</h4><p>${concept.body}</p>`;
      this.glossaryList.appendChild(div);
    }
  }
  bindEvents() {
    this.btnStart.addEventListener("click", () => {
      if (this.btnStart.disabled) return;
      this.emit("start");
    });
    this.btnCamera.addEventListener("click", () => {
      this.emit("uiClick");
      this.emit("cycleCamera");
    });
    this.btnIsotopes.addEventListener("click", () => {
      this.emit("uiClick");
      this.openIsotopeModal();
    });
    this.btnGlossary.addEventListener("click", () => {
      this.emit("uiClick");
      this.glossaryModal.classList.remove("hidden");
    });
    this.btnMute.addEventListener("click", () => {
      this.emit("toggleMute");
    });
    this.btnMentorHide.addEventListener("click", () => {
      this.emit("uiClick");
      this.mentorDismissed = true;
      this.mentorBar.classList.add("hidden");
    });
    this.btnClearVault.addEventListener("click", () => {
      this.emit("uiClick");
      this.emit("resetVault");
    });
    this.btnRunSim.addEventListener("click", () => {
      this.emit("uiClick");
      this.emit("runSim");
    });
    this.btnSimPause.addEventListener("click", () => {
      this.emit("uiClick");
      this.emit("toggleSimPause");
    });
    this.btnSimStop.addEventListener("click", () => {
      this.emit("uiClick");
      this.emit("stopSim");
    });
    this.btnConceptOk.addEventListener("click", () => {
      this.emit("uiClick");
      this.conceptModal.classList.add("hidden");
    });
    this.btnIsoClose.addEventListener("click", () => {
      this.emit("uiClick");
      this.isotopeModal.classList.add("hidden");
    });
    this.btnGlossaryClose.addEventListener("click", () => {
      this.emit("uiClick");
      this.glossaryModal.classList.add("hidden");
    });
    this.btnResultIsotopes.addEventListener("click", () => {
      this.emit("uiClick");
      this.resultModal.classList.add("hidden");
      this.openIsotopeModal(4);
    });
    this.btnResultRevise.addEventListener("click", () => {
      this.emit("uiClick");
      this.resultModal.classList.add("hidden");
      this.emit("stopSim");
    });
    this.btnResultNext.addEventListener("click", () => {
      this.emit("uiClick");
      this.resultModal.classList.add("hidden");
      this.emit("nextSite");
    });
  }
  setReady() {
    this.btnStart.disabled = false;
    this.btnStart.dataset.gate = "ready";
    this.btnStart.textContent = "Enter Repository";
  }
  showGameplay() {
    this.titleOverlay.classList.add("hidden");
    this.uiRoot.classList.remove("hidden");
  }
  setMuteLabel(muted) {
    this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
    this.btnMute.classList.toggle("active", !muted);
  }
  setCameraLabel(preset) {
    const labels = {
      cutaway: "View: Cutaway",
      tunnel: "View: Tunnel FP",
      closeup: "View: Close-Up"
    };
    this.btnCamera.textContent = labels[preset];
  }
  setMentorMessage(text, forceShow = false) {
    if (forceShow) this.mentorDismissed = false;
    this.mentorText.textContent = text;
    if (!this.mentorDismissed) {
      this.mentorBar.classList.remove("hidden");
    }
  }
  renderScenarioHeader(scenario, certifiedSites) {
    this.hudSiteDepth.textContent = scenario.depthLabel;
    this.hudSiteName.textContent = `${scenario.code}: ${scenario.name}`;
    this.siteTabsEl.innerHTML = "";
    SCENARIOS.forEach((sc, idx) => {
      const btn = document.createElement("button");
      btn.className = "site-tab";
      if (idx === scenario.index) btn.classList.add("active");
      if (certifiedSites.includes(sc.id)) btn.classList.add("certified");
      btn.textContent = sc.code;
      btn.addEventListener("click", () => {
        this.emit("uiClick");
        this.emit("selectSite", idx);
      });
      this.siteTabsEl.appendChild(btn);
    });
  }
  renderBarrierDock(scenario, installed, selectedBarrier, usedBudget) {
    this.valBudget.textContent = `${usedBudget} / ${scenario.budget} pts`;
    this.valBudget.style.color = usedBudget > scenario.budget ? "#f87171" : "#fbbf24";
    this.barrierGrid.innerHTML = "";
    for (const spec of BARRIER_SPECS) {
      const grade = installed.get(spec.id);
      const isInstalled = Boolean(grade);
      const card = document.createElement("div");
      card.className = "barrier-card";
      if (isInstalled) card.classList.add("installed");
      if (selectedBarrier === spec.id) card.classList.add("selected");
      const statusText = isInstalled ? grade === "reinforced" ? `\u2713 ${spec.reinforcedLabel}` : `\u2713 ${spec.standardLabel}` : `Tap to install (${spec.standardCost}pt)`;
      card.innerHTML = `
        <div class="barrier-top">
          <span class="barrier-swatch" style="background:${spec.swatch}"></span>
          <span class="barrier-title">${spec.shortName}</span>
        </div>
        <div class="barrier-status">${statusText}</div>
      `;
      card.addEventListener("click", () => {
        this.emit("selectBarrier", spec.id);
      });
      if (scenario.allowReinforced && isInstalled) {
        const gradeRow = document.createElement("div");
        gradeRow.className = "grade-row";
        const stdBtn = document.createElement("button");
        stdBtn.className = `grade-pill ${grade === "standard" ? "active" : ""}`;
        stdBtn.textContent = `Std (${spec.standardCost})`;
        stdBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.emit("uiClick");
          this.emit("setGrade", spec.id, "standard");
        });
        const reinfBtn = document.createElement("button");
        reinfBtn.className = `grade-pill ${grade === "reinforced" ? "active" : ""}`;
        reinfBtn.textContent = `Pro (${spec.reinforcedCost})`;
        reinfBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.emit("uiClick");
          this.emit("setGrade", spec.id, "reinforced");
        });
        gradeRow.appendChild(stdBtn);
        gradeRow.appendChild(reinfBtn);
        card.appendChild(gradeRow);
      }
      this.barrierGrid.appendChild(card);
    }
    this.btnRunSim.disabled = installed.size === 0 || usedBudget > scenario.budget;
  }
  setSimulationMode(active, paused = false) {
    this.engineeringDock.classList.toggle("hidden", active);
    this.simControls.classList.toggle("hidden", !active);
    this.btnSimPause.textContent = paused ? "Resume" : "Pause";
    if (active) {
      this.mentorBar.classList.add("hidden");
    } else if (!this.mentorDismissed) {
      this.mentorBar.classList.remove("hidden");
    }
  }
  updateTelemetry(params) {
    this.valYears.textContent = `${params.elapsedYears.toLocaleString()} yrs`;
    this.barYears.style.width = `${Math.round(params.progress * 100)}%`;
    this.valRad.textContent = `${params.radiationPct.toFixed(params.radiationPct < 10 ? 1 : 0)}%`;
    this.barRad.style.width = `${Math.min(100, Math.max(2, params.radiationPct))}%`;
    this.barRad.style.background = params.radiationPct > 40 ? "#fbbf24" : params.radiationPct > 10 ? "#38bdf8" : "#34d399";
    this.valIntegrity.textContent = `${Math.round(params.barrierIntegrity)}%`;
    this.barIntegrity.style.width = `${Math.max(0, Math.min(100, params.barrierIntegrity))}%`;
    this.barIntegrity.style.background = params.barrierIntegrity >= 70 ? "#34d399" : params.barrierIntegrity >= 45 ? "#fbbf24" : "#f87171";
    this.valStress.textContent = `${params.tectonicStressMPa} MPa`;
    const stressPct = Math.min(100, params.tectonicStressMPa / Math.max(1, params.stressLimitMPa) * 100);
    this.barStress.style.width = `${stressPct}%`;
    this.barStress.style.background = params.tectonicStressMPa > params.stressLimitMPa ? "#f87171" : params.tectonicStressMPa > params.stressLimitMPa * 0.72 ? "#fbbf24" : "#38bdf8";
    if (params.phaseLabel) this.simPhaseLabel.textContent = params.phaseLabel;
    if (params.phaseDesc) this.simPhaseDesc.textContent = params.phaseDesc;
  }
  showConceptCard(concept) {
    this.conceptEyebrow.textContent = concept.eyebrow;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptFact.textContent = concept.fact;
    this.conceptModal.classList.remove("hidden");
  }
  openIsotopeModal(stageIdx) {
    if (typeof stageIdx === "number") {
      this.selectIsotopeStage(stageIdx);
    }
    this.isotopeModal.classList.remove("hidden");
  }
  selectIsotopeStage(idx) {
    this.activeIsoIdx = Math.max(0, Math.min(ISOTOPE_STAGES.length - 1, idx));
    const stage = ISOTOPE_STAGES[this.activeIsoIdx];
    const buttons = this.isoSteps.querySelectorAll(".timeline-step-btn");
    buttons.forEach((b, i) => b.classList.toggle("active", i === this.activeIsoIdx));
    this.isoShortVal.textContent = `${stage.shortLivedPct}%`;
    this.isoShortBar.style.width = `${Math.max(stage.shortLivedPct, stage.shortLivedPct > 0 ? 1 : 0)}%`;
    this.isoLongVal.textContent = `${stage.longLivedPct}%`;
    this.isoLongBar.style.width = `${stage.longLivedPct}%`;
    this.isoTotalVal.textContent = stage.hazardRatioText;
    this.isoTotalBar.style.width = `${stage.hazardBarPct}%`;
    this.isoDetail.textContent = stage.detail;
  }
  showResultModal(result, scenario, hasNextSite) {
    if (result.certified) {
      this.resultEyebrow.textContent = `${scenario.code} \xB7 CERTIFIED`;
      this.resultEyebrow.style.color = "#34d399";
      this.resultTitle.textContent = "100,000-Year Vault Certified!";
      this.resultBody.textContent = `Outstanding engineering! Your multi-barrier vault in ${scenario.name} withstood 100,000 years of groundwater pressure and seismic waves with ${result.finalIntegrity}% barrier integrity. Radiation decayed to natural uranium ore levels (${result.finalRadiationPct}%).`;
      this.resultDiagnostic.textContent = `Peak Stress on Copper Cask: ${result.peakStressMPa} MPa (Limit: ${scenario.tectonicLimitMPa} MPa) \xB7 ${scenario.engineeringTip}`;
      this.btnResultNext.classList.toggle("hidden", !hasNextSite);
      this.btnResultNext.textContent = hasNextSite ? "Next Geological Site" : "All Sites Certified!";
    } else {
      this.resultEyebrow.textContent = `BREACH AT YEAR ${(result.failedAtYear ?? 0).toLocaleString()}`;
      this.resultEyebrow.style.color = "#f87171";
      this.resultTitle.textContent = "Containment Test Failed";
      this.resultBody.textContent = result.failureReason ?? "A barrier failed during the 100,000-year geological stress test.";
      this.resultDiagnostic.textContent = `Engineering Hint: ${scenario.engineeringTip}`;
      this.btnResultNext.classList.add("hidden");
    }
    this.resultModal.classList.remove("hidden");
  }
};

// src/vaultScene.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
var VaultScene = class {
  renderer;
  scene;
  camera;
  controls;
  canvas;
  loader = new GLTFLoader();
  raycaster = new THREE2.Raycaster();
  pointer = new THREE2.Vector2();
  bedrockGroup = new THREE2.Group();
  barriers = /* @__PURE__ */ new Map();
  shaftHitMesh;
  highlightRing;
  seismicRing;
  breachRing;
  waterParticles;
  waterBasePositions;
  dustParticles;
  dustVelocities;
  dustLife = 0;
  glassGlowMaterials = [];
  copperMaterials = [];
  bentoniteMaterials = [];
  currentPreset = "cutaway";
  cameraTargetPos = new THREE2.Vector3(0.4, 5.2, 11.4);
  cameraTargetLook = new THREE2.Vector3(0, 3.6, -0.5);
  transitioningCamera = false;
  titleOrbit = true;
  time = 0;
  shakeIntensity = 0;
  waterFlowStrength = 0;
  seismicWaveStrength = 0;
  radiationLevel = 1;
  breached = false;
  keysHeld = /* @__PURE__ */ new Set();
  onShaftClickCallback = null;
  pointerDownPos = { x: 0, y: 0 };
  constructor(canvas2) {
    this.canvas = canvas2;
    this.renderer = new THREE2.WebGLRenderer({ canvas: canvas2, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color(792098);
    this.scene.fog = new THREE2.FogExp2(792098, 0.022);
    const pmrem = new THREE2.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE2.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 100);
    this.camera.position.copy(this.cameraTargetPos);
    this.controls = new OrbitControls(this.camera, canvas2);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.copy(this.cameraTargetLook);
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.minAzimuthAngle = -Math.PI * 0.48;
    this.controls.maxAzimuthAngle = Math.PI * 0.48;
    this.setupLights();
    this.setupBackdropStrata();
    this.setupInteractiveHelpers();
    this.setupParticles();
    this.bindInput();
    this.resize();
  }
  setupLights() {
    const hemi = new THREE2.HemisphereLight(13625599, 3885144, 1.55);
    this.scene.add(hemi);
    const keyDir = new THREE2.DirectionalLight(16774370, 2.4);
    keyDir.position.set(7.5, 13, 10);
    keyDir.castShadow = true;
    keyDir.shadow.mapSize.set(1024, 1024);
    keyDir.shadow.camera.left = -9;
    keyDir.shadow.camera.right = 9;
    keyDir.shadow.camera.top = 10;
    keyDir.shadow.camera.bottom = -4;
    keyDir.shadow.camera.near = 1;
    keyDir.shadow.camera.far = 32;
    keyDir.shadow.bias = -5e-4;
    this.scene.add(keyDir);
    const rim = new THREE2.DirectionalLight(7001343, 1.05);
    rim.position.set(-8, 5, 4);
    this.scene.add(rim);
    const tunnelLight = new THREE2.PointLight(16768944, 14, 16, 1.6);
    tunnelLight.position.set(0, 7.1, 0.2);
    this.scene.add(tunnelLight);
    const shaftLight = new THREE2.PointLight(10217727, 7, 10, 1.5);
    shaftLight.position.set(0, 2.8, 1.9);
    this.scene.add(shaftLight);
  }
  setupBackdropStrata() {
    const floorGeo = new THREE2.PlaneGeometry(46, 46);
    const floorMat = new THREE2.MeshStandardMaterial({
      color: 1253424,
      roughness: 0.92,
      metalness: 0.08
    });
    const floor = new THREE2.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE2.GridHelper(32, 32, 2771558, 1583934);
    grid.position.y = 0;
    this.scene.add(grid);
  }
  setupInteractiveHelpers() {
    const hitGeo = new THREE2.CylinderGeometry(1.42, 1.42, 4.7, 20);
    const hitMat = new THREE2.MeshBasicMaterial({ visible: false });
    this.shaftHitMesh = new THREE2.Mesh(hitGeo, hitMat);
    this.shaftHitMesh.position.set(0, 2.9, 0);
    this.scene.add(this.shaftHitMesh);
    const ringGeo = new THREE2.RingGeometry(1.26, 1.44, 36, 1, 0, Math.PI * 2);
    const ringMat = new THREE2.MeshBasicMaterial({
      color: 3462041,
      side: THREE2.DoubleSide,
      transparent: true,
      opacity: 0.65
    });
    this.highlightRing = new THREE2.Mesh(ringGeo, ringMat);
    this.highlightRing.rotation.x = -Math.PI / 2;
    this.highlightRing.position.set(0, 5.23, 0);
    this.scene.add(this.highlightRing);
    const seisGeo = new THREE2.TorusGeometry(1.6, 0.09, 12, 48);
    const seisMat = new THREE2.MeshBasicMaterial({
      color: 16498468,
      transparent: true,
      opacity: 0
    });
    this.seismicRing = new THREE2.Mesh(seisGeo, seisMat);
    this.seismicRing.rotation.x = Math.PI / 2;
    this.seismicRing.position.set(0, 2.7, 0);
    this.scene.add(this.seismicRing);
    const breachGeo = new THREE2.TorusGeometry(0.86, 0.06, 10, 36);
    const breachMat = new THREE2.MeshBasicMaterial({
      color: 16281969,
      transparent: true,
      opacity: 0
    });
    this.breachRing = new THREE2.Mesh(breachGeo, breachMat);
    this.breachRing.rotation.x = Math.PI / 2;
    this.breachRing.position.set(0, 2.5, 0);
    this.scene.add(this.breachRing);
  }
  setupParticles() {
    const count = 160;
    const positions = new Float32Array(count * 3);
    this.waterBasePositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (1.45 + Math.random() * 3.8);
      const y = 0.8 + Math.random() * 4.2;
      const z = -0.3 + Math.random() * 0.9;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      this.waterBasePositions[i * 3] = x;
      this.waterBasePositions[i * 3 + 1] = y;
      this.waterBasePositions[i * 3 + 2] = z;
    }
    const geo = new THREE2.BufferGeometry();
    geo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
    const mat = new THREE2.PointsMaterial({
      color: 3718648,
      size: 0.14,
      transparent: true,
      opacity: 0,
      blending: THREE2.AdditiveBlending,
      depthWrite: false
    });
    this.waterParticles = new THREE2.Points(geo, mat);
    this.scene.add(this.waterParticles);
    const dCount = 48;
    const dPos = new Float32Array(dCount * 3);
    this.dustVelocities = new Float32Array(dCount * 3);
    const dGeo = new THREE2.BufferGeometry();
    dGeo.setAttribute("position", new THREE2.BufferAttribute(dPos, 3));
    const dMat = new THREE2.PointsMaterial({
      color: 16639626,
      size: 0.12,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.dustParticles = new THREE2.Points(dGeo, dMat);
    this.scene.add(this.dustParticles);
  }
  async loadAssets() {
    const [bedrock, glass, copper, bentonite, granite] = await Promise.all([
      this.loader.loadAsync("assets/models/bedrock_vault.glb"),
      this.loader.loadAsync("assets/models/glass_matrix.glb"),
      this.loader.loadAsync("assets/models/copper_cask.glb"),
      this.loader.loadAsync("assets/models/bentonite_buffer.glb"),
      this.loader.loadAsync("assets/models/granite_cap.glb")
    ]);
    this.prepModel(bedrock.scene, true, true);
    this.bedrockGroup.add(bedrock.scene);
    this.scene.add(this.bedrockGroup);
    this.registerBarrier("glass", glass.scene, 1.06);
    this.registerBarrier("copper", copper.scene, 0.94);
    this.registerBarrier("bentonite", bentonite.scene, 0.62);
    this.registerBarrier("granite", granite.scene, 4.74);
    this.barriers.get("glass")?.group.traverse((obj) => {
      if (obj instanceof THREE2.Mesh && obj.material instanceof THREE2.MeshStandardMaterial) {
        if (obj.material.name.includes("Glass")) {
          this.glassGlowMaterials.push(obj.material);
        }
      }
    });
    this.barriers.get("copper")?.group.traverse((obj) => {
      if (obj instanceof THREE2.Mesh && obj.material instanceof THREE2.MeshStandardMaterial) {
        if (obj.material.name.includes("Copper")) {
          this.copperMaterials.push(obj.material);
        }
      }
    });
    this.barriers.get("bentonite")?.group.traverse((obj) => {
      if (obj instanceof THREE2.Mesh && obj.material instanceof THREE2.MeshStandardMaterial) {
        this.bentoniteMaterials.push(obj.material);
      }
    });
  }
  prepModel(root, castShadow, receiveShadow) {
    root.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
  }
  registerBarrier(id, root, targetY) {
    this.prepModel(root, true, true);
    const group = new THREE2.Group();
    group.add(root);
    group.visible = false;
    group.position.set(0, targetY + 4, 0);
    this.scene.add(group);
    const materials = [];
    group.traverse((obj) => {
      if (obj instanceof THREE2.Mesh && obj.material instanceof THREE2.MeshStandardMaterial) {
        materials.push(obj.material);
      }
    });
    this.barriers.set(id, {
      group,
      targetY,
      startY: targetY + 4.2,
      animT: 1,
      installed: false,
      grade: "standard",
      materials
    });
  }
  setOnShaftClick(cb) {
    this.onShaftClickCallback = cb;
  }
  setTitleMode(isTitle) {
    this.titleOrbit = isTitle;
    if (!isTitle) {
      this.setCameraPreset("cutaway");
    }
  }
  setCameraPreset(preset) {
    this.currentPreset = preset;
    this.transitioningCamera = true;
    if (preset === "cutaway") {
      this.cameraTargetPos.set(0.4, 5.2, 12.2);
      this.cameraTargetLook.set(0, 3.85, -0.4);
    } else if (preset === "tunnel") {
      this.cameraTargetPos.set(-4, 6.55, 0.9);
      this.cameraTargetLook.set(0.4, 5.5, -0.9);
    } else {
      this.cameraTargetPos.set(1.6, 3.1, 5.6);
      this.cameraTargetLook.set(0, 2.7, -0.2);
    }
  }
  getCameraPreset() {
    return this.currentPreset;
  }
  installBarrier(id, grade, animate = true) {
    const slot = this.barriers.get(id);
    if (!slot) return;
    slot.installed = true;
    slot.grade = grade;
    slot.group.visible = true;
    const reinforcementScale = grade === "reinforced" ? 1.03 : 1;
    slot.group.scale.set(reinforcementScale, 1, reinforcementScale);
    if (animate) {
      slot.animT = 0;
      slot.group.position.y = slot.startY;
      this.triggerPlacementBurst(slot.targetY + 0.6);
    } else {
      slot.animT = 1;
      slot.group.position.y = slot.targetY;
    }
  }
  removeBarrier(id) {
    const slot = this.barriers.get(id);
    if (!slot) return;
    slot.installed = false;
    slot.group.visible = false;
  }
  clearAllBarriers() {
    for (const id of this.barriers.keys()) {
      this.removeBarrier(id);
    }
    this.resetSimulationVisuals();
  }
  resetSimulationVisuals() {
    this.waterFlowStrength = 0;
    this.seismicWaveStrength = 0;
    this.shakeIntensity = 0;
    this.radiationLevel = 1;
    this.breached = false;
    this.breachRing.material.opacity = 0;
    this.seismicRing.material.opacity = 0;
    this.waterParticles.material.opacity = 0;
    this.bedrockGroup.position.set(0, 0, 0);
    for (const m of this.copperMaterials) {
      m.emissive.setHex(0);
      m.emissiveIntensity = 0;
    }
    for (const m of this.bentoniteMaterials) {
      m.emissive.setHex(0);
      m.emissiveIntensity = 0;
    }
    this.updateGlassRadiationGlow(1);
  }
  applySimulationVisuals(params) {
    this.radiationLevel = Math.max(0.02, params.radiationPct / 100);
    this.waterFlowStrength = params.groundwaterActive ? 1 : 0;
    this.seismicWaveStrength = params.seismicPulse;
    this.breached = params.breached;
    this.shakeIntensity = params.seismicPulse * (params.hasBentonite ? 0.08 : 0.16);
    this.updateGlassRadiationGlow(this.radiationLevel);
    const bentSlot = this.barriers.get("bentonite");
    if (bentSlot && bentSlot.installed) {
      const swell = 1 + (params.groundwaterActive ? 0.025 : 0) + params.seismicPulse * 0.03;
      const baseScale = bentSlot.grade === "reinforced" ? 1.03 : 1;
      bentSlot.group.scale.set(baseScale * swell, 1, baseScale * swell);
      for (const m of this.bentoniteMaterials) {
        if (params.seismicPulse > 0.1) {
          m.emissive.setHex(3462041);
          m.emissiveIntensity = params.seismicPulse * 0.55;
        } else if (params.groundwaterActive) {
          m.emissive.setHex(1990776);
          m.emissiveIntensity = 0.22;
        } else {
          m.emissive.setHex(0);
          m.emissiveIntensity = 0;
        }
      }
    }
    for (const m of this.copperMaterials) {
      if (params.breached) {
        m.emissive.setHex(15680580);
        m.emissiveIntensity = 0.85;
      } else {
        m.emissive.setHex(0);
        m.emissiveIntensity = 0;
      }
    }
  }
  updateGlassRadiationGlow(level01) {
    for (const m of this.glassGlowMaterials) {
      m.emissive.setRGB(0.15 + 0.25 * level01, 0.85 * level01 + 0.08, 0.62 * level01 + 0.08);
      m.emissiveIntensity = 0.12 + 1.25 * level01;
    }
  }
  triggerPlacementBurst(y) {
    this.dustLife = 0.7;
    const posAttr = this.dustParticles.geometry.getAttribute("position");
    for (let i = 0; i < posAttr.count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.4 + Math.random() * 0.9;
      posAttr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r * 0.5);
      this.dustVelocities[i * 3] = Math.cos(a) * (0.6 + Math.random() * 1.1);
      this.dustVelocities[i * 3 + 1] = 0.8 + Math.random() * 1.6;
      this.dustVelocities[i * 3 + 2] = Math.sin(a) * (0.4 + Math.random() * 0.8);
    }
    posAttr.needsUpdate = true;
  }
  bindInput() {
    window.addEventListener("keydown", (e) => {
      this.keysHeld.add(e.code);
    });
    window.addEventListener("keyup", (e) => {
      this.keysHeld.delete(e.code);
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.transitioningCamera = false;
    });
    this.canvas.addEventListener("pointerup", (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8 || this.titleOrbit) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObject(this.shaftHitMesh, false);
      if (hits.length > 0 && this.onShaftClickCallback) {
        this.onShaftClickCallback();
      }
    });
  }
  update(dt) {
    this.time += dt;
    for (const slot of this.barriers.values()) {
      if (slot.installed && slot.animT < 1) {
        slot.animT = Math.min(1, slot.animT + dt * 2.2);
        const ease = 1 - Math.pow(1 - slot.animT, 3);
        slot.group.position.y = THREE2.MathUtils.lerp(slot.startY, slot.targetY, ease);
      }
    }
    const allInstalled = this.barriers.get("glass")?.installed && this.barriers.get("copper")?.installed && this.barriers.get("bentonite")?.installed && this.barriers.get("granite")?.installed;
    const ringMat = this.highlightRing.material;
    ringMat.opacity = this.titleOrbit || allInstalled ? 0 : 0.35 + 0.3 * Math.sin(this.time * 4);
    const seisMat = this.seismicRing.material;
    if (this.seismicWaveStrength > 0.02) {
      seisMat.opacity = this.seismicWaveStrength * 0.85;
      const s = 1 + (1 - this.seismicWaveStrength) * 2.4;
      this.seismicRing.scale.set(s, s, 1);
      this.bedrockGroup.position.x = Math.sin(this.time * 48) * this.shakeIntensity;
      this.bedrockGroup.position.y = Math.cos(this.time * 39) * this.shakeIntensity * 0.5;
    } else {
      seisMat.opacity = 0;
      this.bedrockGroup.position.set(0, 0, 0);
    }
    const breachMat = this.breachRing.material;
    if (this.breached) {
      breachMat.opacity = 0.55 + 0.4 * Math.sin(this.time * 8);
    } else {
      breachMat.opacity = 0;
    }
    const wMat = this.waterParticles.material;
    if (this.waterFlowStrength > 0.01) {
      wMat.opacity = 0.78;
      const posAttr = this.waterParticles.geometry.getAttribute("position");
      const hasBentonite = Boolean(this.barriers.get("bentonite")?.installed);
      const stopRadius = hasBentonite ? 1.38 : 0.45;
      for (let i = 0; i < posAttr.count; i++) {
        let x = posAttr.getX(i);
        const side = Math.sign(this.waterBasePositions[i * 3]);
        x -= side * dt * 1.45;
        if (Math.abs(x) < stopRadius) {
          x = side * (2.6 + Math.random() * 2.5);
        }
        const y = this.waterBasePositions[i * 3 + 1] + Math.sin(this.time * 3 + i) * 0.08;
        posAttr.setXYZ(i, x, y, this.waterBasePositions[i * 3 + 2]);
      }
      posAttr.needsUpdate = true;
    } else {
      wMat.opacity = 0;
    }
    const dMat = this.dustParticles.material;
    if (this.dustLife > 0) {
      this.dustLife = Math.max(0, this.dustLife - dt);
      dMat.opacity = this.dustLife / 0.7;
      const posAttr = this.dustParticles.geometry.getAttribute("position");
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(
          i,
          posAttr.getX(i) + this.dustVelocities[i * 3] * dt,
          posAttr.getY(i) + this.dustVelocities[i * 3 + 1] * dt,
          posAttr.getZ(i) + this.dustVelocities[i * 3 + 2] * dt
        );
      }
      posAttr.needsUpdate = true;
    } else {
      dMat.opacity = 0;
    }
    if (this.titleOrbit) {
      const angle = Math.sin(this.time * 0.25) * 0.42;
      this.camera.position.set(Math.sin(angle) * 11.4, 5.2, Math.cos(angle) * 11.4);
      this.controls.target.set(0, 3.8, -0.5);
    } else if (this.transitioningCamera) {
      const alpha = Math.min(1, dt * 5);
      this.camera.position.lerp(this.cameraTargetPos, alpha);
      this.controls.target.lerp(this.cameraTargetLook, alpha);
      if (this.camera.position.distanceTo(this.cameraTargetPos) < 0.05) {
        this.transitioningCamera = false;
      }
    } else {
      this.applyKeyboardAndGamepadCamera(dt);
    }
    this.controls.update();
  }
  applyKeyboardAndGamepadCamera(dt) {
    let moveX = 0;
    let moveY = 0;
    if (this.keysHeld.has("KeyA") || this.keysHeld.has("ArrowLeft")) moveX -= 1;
    if (this.keysHeld.has("KeyD") || this.keysHeld.has("ArrowRight")) moveX += 1;
    if (this.keysHeld.has("KeyW") || this.keysHeld.has("ArrowUp")) moveY += 1;
    if (this.keysHeld.has("KeyS") || this.keysHeld.has("ArrowDown")) moveY -= 1;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      if (Math.abs(gp.axes[0] ?? 0) > 0.2) moveX += gp.axes[0];
      if (Math.abs(gp.axes[1] ?? 0) > 0.2) moveY -= gp.axes[1];
    }
    if (moveX !== 0 || moveY !== 0) {
      const speed = 3.2 * dt;
      this.controls.target.x = THREE2.MathUtils.clamp(this.controls.target.x + moveX * speed, -3.5, 3.5);
      this.controls.target.y = THREE2.MathUtils.clamp(this.controls.target.y + moveY * speed, 1.5, 6.8);
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
};

// src/main.ts
var DEFAULT_SAVE = {
  schemaVersion: 1,
  certifiedSites: [],
  seenConcepts: [],
  currentSiteIndex: 0,
  score: 0
};
var BARRIER_SFX = {
  glass: "place_glass",
  copper: "place_copper",
  bentonite: "place_bentonite",
  granite: "place_granite"
};
var CAMERA_CYCLE = ["cutaway", "tunnel", "closeup"];
var DeepBedrockArchitectApp = class {
  scene;
  ui;
  audio;
  sim = new VaultSimulation();
  timer = new THREE3.Timer();
  screen = "title";
  save = { ...DEFAULT_SAVE };
  siteIndex = 0;
  installed = /* @__PURE__ */ new Map();
  selectedBarrier = "glass";
  paused = false;
  contextLost = false;
  lastElapsedYears = 0;
  lastRadiationPct = 100;
  lastIntegrity = 100;
  lastStressMPa = 0;
  constructor(canvas2) {
    this.scene = new VaultScene(canvas2);
    this.ui = new GameUI();
    this.audio = new GameAudio();
    this.bindUIEvents();
    this.bindKeyboardShortcuts();
    this.registerWindowHandle();
    window.addEventListener("resize", () => this.scene.resize());
    canvas2.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    canvas2.addEventListener("webglcontextrestored", () => {
      this.contextLost = false;
      this.scene.resize();
    });
  }
  async boot() {
    await document.fonts.ready;
    const [rawSave] = await Promise.all([
      loadState("dba_progress_v1", DEFAULT_SAVE),
      this.scene.loadAssets(),
      this.audio.preload()
    ]);
    this.save = {
      ...DEFAULT_SAVE,
      ...rawSave,
      certifiedSites: Array.isArray(rawSave?.certifiedSites) ? rawSave.certifiedSites : [],
      seenConcepts: Array.isArray(rawSave?.seenConcepts) ? rawSave.seenConcepts : [],
      currentSiteIndex: Number.isFinite(rawSave?.currentSiteIndex) ? Math.max(0, Math.min(SCENARIOS.length - 1, rawSave.currentSiteIndex)) : 0,
      score: Number.isFinite(rawSave?.score) ? rawSave.score : 0
    };
    this.scene.installBarrier("glass", "standard", false);
    this.scene.installBarrier("copper", "standard", false);
    this.scene.installBarrier("bentonite", "standard", false);
    await warmupShaders({
      renderer: this.scene.renderer,
      scene: this.scene.scene,
      camera: this.scene.camera
    });
    this.ui.setMuteLabel(this.audio.isMuted());
    this.ui.setReady();
    registerAutoSave(() => ({ dba_progress_v1: this.save }), { intervalMs: 12e3 });
    requestAnimationFrame(this.loop);
  }
  bindUIEvents() {
    this.ui.on("start", () => {
      this.audio.unlockAndStartBgm();
      this.audio.play("ui_click");
      this.screen = "playing";
      this.ui.showGameplay();
      this.scene.setTitleMode(false);
      this.loadSite(this.save.currentSiteIndex);
    });
    this.ui.on("uiClick", () => this.audio.play("ui_click"));
    this.ui.on("toggleMute", () => {
      const muted = this.audio.toggleMute();
      this.ui.setMuteLabel(muted);
    });
    this.ui.on("cycleCamera", () => {
      const cur = this.scene.getCameraPreset();
      const next = CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(cur) + 1) % CAMERA_CYCLE.length];
      this.scene.setCameraPreset(next);
      this.ui.setCameraLabel(next);
    });
    this.ui.on("selectSite", (idx) => {
      this.loadSite(idx);
    });
    this.ui.on("selectBarrier", (id) => {
      this.selectedBarrier = id;
      this.installOrToggleBarrier(id);
    });
    this.ui.on("setGrade", (id, grade) => {
      if (!this.installed.has(id)) return;
      this.installed.set(id, grade);
      this.scene.installBarrier(id, grade, false);
      this.audio.play(BARRIER_SFX[id]);
      this.refreshDock();
    });
    this.ui.on("resetVault", () => {
      this.resetCurrentVault();
    });
    this.ui.on("runSim", () => {
      this.startSimulation();
    });
    this.ui.on("toggleSimPause", () => {
      if (!this.sim.isRunning()) return;
      const next = !this.sim.isPaused();
      this.sim.setPaused(next);
      this.ui.setSimulationMode(true, next);
    });
    this.ui.on("stopSim", () => {
      this.sim.stop();
      this.scene.resetSimulationVisuals();
      this.ui.setSimulationMode(false);
      this.resetTelemetryReadout();
      this.updateMentorPrompt();
    });
    this.ui.on("nextSite", () => {
      const nextIdx = Math.min(SCENARIOS.length - 1, this.siteIndex + 1);
      this.loadSite(nextIdx);
    });
    this.scene.setOnShaftClick(() => {
      if (this.screen !== "playing" || this.sim.isRunning()) return;
      const nextMissing = BARRIER_SPECS.find((b) => !this.installed.has(b.id));
      if (nextMissing) {
        this.installOrToggleBarrier(nextMissing.id);
      }
    });
  }
  bindKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "playing" || this.sim.isRunning()) return;
      if (e.key === "1") this.installOrToggleBarrier("glass");
      else if (e.key === "2") this.installOrToggleBarrier("copper");
      else if (e.key === "3") this.installOrToggleBarrier("bentonite");
      else if (e.key === "4") this.installOrToggleBarrier("granite");
      else if (e.key === "c" || e.key === "C") {
        this.ui.emit("cycleCamera");
      } else if (e.key === "Enter" && this.installed.size > 0) {
        this.startSimulation();
      }
    });
  }
  getCurrentScenario() {
    return SCENARIOS[this.siteIndex];
  }
  getUsedBudget() {
    let total = 0;
    for (const [id, grade] of this.installed.entries()) {
      const spec = BARRIER_SPECS.find((b) => b.id === id);
      if (spec) {
        total += grade === "reinforced" ? spec.reinforcedCost : spec.standardCost;
      }
    }
    return total;
  }
  loadSite(index) {
    this.siteIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    this.save.currentSiteIndex = this.siteIndex;
    this.sim.stop();
    this.ui.setSimulationMode(false);
    this.resetCurrentVault();
    this.ui.renderScenarioHeader(this.getCurrentScenario(), this.save.certifiedSites);
    this.updateMentorPrompt(true);
  }
  resetCurrentVault() {
    this.installed.clear();
    this.selectedBarrier = "glass";
    this.scene.clearAllBarriers();
    this.resetTelemetryReadout();
    this.refreshDock();
    this.updateMentorPrompt();
  }
  resetTelemetryReadout() {
    this.lastElapsedYears = 0;
    this.lastRadiationPct = 100;
    this.lastIntegrity = 100;
    this.lastStressMPa = 0;
    this.ui.updateTelemetry({
      elapsedYears: 0,
      progress: 0,
      radiationPct: 100,
      barrierIntegrity: 100,
      tectonicStressMPa: 0,
      stressLimitMPa: this.getCurrentScenario().tectonicLimitMPa
    });
  }
  installOrToggleBarrier(id, forcedGrade) {
    if (this.sim.isRunning()) return;
    const spec = BARRIER_SPECS.find((b) => b.id === id);
    if (!spec) return;
    if (this.installed.has(id) && !forcedGrade) {
      this.installed.delete(id);
      this.scene.removeBarrier(id);
      this.audio.play("ui_click");
    } else {
      const grade = forcedGrade ?? "standard";
      this.installed.set(id, grade);
      this.scene.installBarrier(id, grade, true);
      this.audio.play(BARRIER_SFX[id]);
      this.maybeTriggerConcept(spec.conceptId);
    }
    this.refreshDock();
    this.updateMentorPrompt();
  }
  maybeTriggerConcept(conceptId) {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const concept = CONCEPTS[conceptId];
    if (!concept) return;
    this.save.seenConcepts.push(conceptId);
    this.ui.showConceptCard(concept);
    void saveState("dba_progress_v1", this.save);
  }
  refreshDock() {
    this.ui.renderBarrierDock(
      this.getCurrentScenario(),
      this.installed,
      this.selectedBarrier,
      this.getUsedBudget()
    );
  }
  updateMentorPrompt(forceShow = false) {
    const scenario = this.getCurrentScenario();
    if (this.siteIndex === 0) {
      for (const step of TUTORIAL_STEPS) {
        if (step.barrier && !this.installed.has(step.barrier)) {
          this.ui.setMentorMessage(step.text, forceShow);
          return;
        }
      }
      this.ui.setMentorMessage(TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].text, forceShow);
    } else {
      this.ui.setMentorMessage(`${scenario.briefing}`, forceShow);
    }
  }
  startSimulation() {
    if (this.installed.size === 0) return;
    const scenario = this.getCurrentScenario();
    if (this.getUsedBudget() > scenario.budget) return;
    this.scene.resetSimulationVisuals();
    this.sim.start(scenario, this.installed);
    this.ui.setSimulationMode(true, false);
    this.maybeTriggerConcept("half_life");
  }
  stepSimulation(dt) {
    if (!this.sim.isRunning()) return;
    const scenario = this.getCurrentScenario();
    const out = this.sim.step(dt);
    this.lastElapsedYears = out.elapsedYears;
    this.lastRadiationPct = out.radiationPct;
    this.lastIntegrity = out.barrierIntegrity;
    this.lastStressMPa = out.tectonicStressMPa;
    if (out.justTriggeredWater) this.audio.play("water_flow", { volume: 0.65 });
    if (out.justTriggeredSeismic) this.audio.play("seismic_rumble", { volume: 0.78 });
    this.scene.applySimulationVisuals({
      radiationPct: out.radiationPct,
      groundwaterActive: out.groundwaterActive,
      seismicPulse: out.seismicPulse,
      hasBentonite: this.installed.has("bentonite"),
      breached: Boolean(out.result && !out.result.certified)
    });
    this.ui.updateTelemetry({
      elapsedYears: out.elapsedYears,
      progress: out.progress,
      radiationPct: out.radiationPct,
      barrierIntegrity: out.barrierIntegrity,
      tectonicStressMPa: out.tectonicStressMPa,
      stressLimitMPa: scenario.tectonicLimitMPa,
      phaseLabel: out.phaseLabel,
      phaseDesc: out.phaseDesc
    });
    if (out.finished && out.result) {
      this.ui.setSimulationMode(false);
      if (out.result.certified) {
        this.audio.play("certify_chime");
        if (!this.save.certifiedSites.includes(scenario.id)) {
          this.save.certifiedSites.push(scenario.id);
          this.save.score += 1e3 + out.result.finalIntegrity * 5;
          void saveState("dba_progress_v1", this.save);
        }
        this.ui.renderScenarioHeader(scenario, this.save.certifiedSites);
      } else {
        this.audio.play("fail_crack");
      }
      const hasNext = this.siteIndex < SCENARIOS.length - 1;
      this.ui.showResultModal(out.result, scenario, hasNext);
    }
  }
  loop = (time) => {
    requestAnimationFrame(this.loop);
    if (this.contextLost) return;
    this.timer.update(time);
    const dt = Math.min(0.05, this.timer.getDelta());
    if (!this.paused) {
      this.stepSimulation(dt);
      this.scene.update(dt);
    }
    this.syncWindowState();
    this.scene.render();
  };
  syncWindowState() {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.score;
    window.game.state.siteIndex = this.siteIndex;
    window.game.state.siteName = this.getCurrentScenario().name;
    window.game.state.simRunning = this.sim.isRunning();
    window.game.state.elapsedYears = this.lastElapsedYears;
    window.game.state.barrierIntegrity = this.lastIntegrity;
    window.game.state.radiationPct = Number(this.lastRadiationPct.toFixed(1));
    window.game.state.tectonicStressMPa = this.lastStressMPa;
    window.game.state.installedBarriers = Array.from(this.installed.keys());
    window.game.state.certifiedSites = [...this.save.certifiedSites];
    window.game.state.player = {
      x: Number(this.scene.camera.position.x.toFixed(2)),
      y: Number(this.scene.camera.position.y.toFixed(2)),
      z: Number(this.scene.camera.position.z.toFixed(2))
    };
  }
  registerWindowHandle() {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 3,
        siteIndex: 0,
        siteName: SCENARIOS[0].name,
        simRunning: false,
        elapsedYears: 0,
        barrierIntegrity: 100,
        radiationPct: 100,
        tectonicStressMPa: 0,
        installedBarriers: [],
        certifiedSites: [],
        player: { x: 0, y: 5, z: 11 }
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
          this.scene.update(stepDt);
        }
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      installBarrier: (id, grade) => {
        this.installOrToggleBarrier(id, grade ?? "standard");
        this.syncWindowState();
      },
      startSimulation: () => {
        this.startSimulation();
        this.syncWindowState();
      },
      selectSite: (index) => {
        this.loadSite(index);
        this.syncWindowState();
      },
      setCameraPreset: (preset) => {
        this.scene.setCameraPreset(preset);
        this.ui.setCameraLabel(preset);
      }
    };
  }
};
var canvas = document.getElementById("game-canvas");
var app = new DeepBedrockArchitectApp(canvas);
void app.boot();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NoYWRlcldhcm11cC50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvdmF1bHRTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8sIHR5cGUgU2Z4S2V5IH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBCQVJSSUVSX1NQRUNTLCBDT05DRVBUUywgU0NFTkFSSU9TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyB3YXJtdXBTaGFkZXJzIH0gZnJvbSAnLi9zaGFkZXJXYXJtdXAnO1xuaW1wb3J0IHsgVmF1bHRTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgQmFycmllckdyYWRlLCBCYXJyaWVySWQsIENhbWVyYVByZXNldCwgR2FtZVNjcmVlbiwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgVmF1bHRTY2VuZSB9IGZyb20gJy4vdmF1bHRTY2VuZSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNlcnRpZmllZFNpdGVzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgY3VycmVudFNpdGVJbmRleDogMCxcbiAgc2NvcmU6IDAsXG59O1xuXG5jb25zdCBCQVJSSUVSX1NGWDogUmVjb3JkPEJhcnJpZXJJZCwgU2Z4S2V5PiA9IHtcbiAgZ2xhc3M6ICdwbGFjZV9nbGFzcycsXG4gIGNvcHBlcjogJ3BsYWNlX2NvcHBlcicsXG4gIGJlbnRvbml0ZTogJ3BsYWNlX2JlbnRvbml0ZScsXG4gIGdyYW5pdGU6ICdwbGFjZV9ncmFuaXRlJyxcbn07XG5cbmNvbnN0IENBTUVSQV9DWUNMRTogQ2FtZXJhUHJlc2V0W10gPSBbJ2N1dGF3YXknLCAndHVubmVsJywgJ2Nsb3NldXAnXTtcblxuY2xhc3MgRGVlcEJlZHJvY2tBcmNoaXRlY3RBcHAge1xuICBwcml2YXRlIHJlYWRvbmx5IHNjZW5lOiBWYXVsdFNjZW5lO1xuICBwcml2YXRlIHJlYWRvbmx5IHVpOiBHYW1lVUk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSByZWFkb25seSBzaW0gPSBuZXcgVmF1bHRTaW11bGF0aW9uKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIHNpdGVJbmRleCA9IDA7XG4gIHByaXZhdGUgaW5zdGFsbGVkID0gbmV3IE1hcDxCYXJyaWVySWQsIEJhcnJpZXJHcmFkZT4oKTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEJhcnJpZXI6IEJhcnJpZXJJZCB8IG51bGwgPSAnZ2xhc3MnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNvbnRleHRMb3N0ID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBsYXN0RWxhcHNlZFllYXJzID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFkaWF0aW9uUGN0ID0gMTAwO1xuICBwcml2YXRlIGxhc3RJbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgbGFzdFN0cmVzc01QYSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgVmF1bHRTY2VuZShjYW52YXMpO1xuICAgIHRoaXMudWkgPSBuZXcgR2FtZVVJKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcblxuICAgIHRoaXMuYmluZFVJRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmRTaG9ydGN1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5zY2VuZS5yZXNpemUoKSk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5jb250ZXh0TG9zdCA9IHRydWU7XG4gICAgfSk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250ZXh0TG9zdCA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2VuZS5yZXNpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgY29uc3QgW3Jhd1NhdmVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZFN0YXRlPFNhdmVEYXRhPignZGJhX3Byb2dyZXNzX3YxJywgREVGQVVMVF9TQVZFKSxcbiAgICAgIHRoaXMuc2NlbmUubG9hZEFzc2V0cygpLFxuICAgICAgdGhpcy5hdWRpby5wcmVsb2FkKCksXG4gICAgXSk7XG5cbiAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi5yYXdTYXZlLFxuICAgICAgY2VydGlmaWVkU2l0ZXM6IEFycmF5LmlzQXJyYXkocmF3U2F2ZT8uY2VydGlmaWVkU2l0ZXMpID8gcmF3U2F2ZS5jZXJ0aWZpZWRTaXRlcyA6IFtdLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhd1NhdmU/LnNlZW5Db25jZXB0cykgPyByYXdTYXZlLnNlZW5Db25jZXB0cyA6IFtdLFxuICAgICAgY3VycmVudFNpdGVJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LmN1cnJlbnRTaXRlSW5kZXgpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oU0NFTkFSSU9TLmxlbmd0aCAtIDEsIHJhd1NhdmUuY3VycmVudFNpdGVJbmRleCkpXG4gICAgICAgIDogMCxcbiAgICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uc2NvcmUpID8gcmF3U2F2ZS5zY29yZSA6IDAsXG4gICAgfTtcblxuICAgIC8vIFNob3cgYSBwcmV2aWV3IG11bHRpLWJhcnJpZXIgc3RhY2sgYmVoaW5kIHRoZSBsaXZlIHRpdGxlIHNjcmVlbiFcbiAgICB0aGlzLnNjZW5lLmluc3RhbGxCYXJyaWVyKCdnbGFzcycsICdzdGFuZGFyZCcsIGZhbHNlKTtcbiAgICB0aGlzLnNjZW5lLmluc3RhbGxCYXJyaWVyKCdjb3BwZXInLCAnc3RhbmRhcmQnLCBmYWxzZSk7XG4gICAgdGhpcy5zY2VuZS5pbnN0YWxsQmFycmllcignYmVudG9uaXRlJywgJ3N0YW5kYXJkJywgZmFsc2UpO1xuXG4gICAgLy8gV2FybSB1cCBXZWJHTDIgc2hhZGVycyBiZWhpbmQgdGhlIFN0YXJ0IGJ1dHRvbiBnYXRlXG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5zY2VuZS5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLnNjZW5lLmNhbWVyYSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGRiYV9wcm9ncmVzc192MTogdGhpcy5zYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnVpLm9uKCdzdGFydCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0VGl0bGVNb2RlKGZhbHNlKTtcbiAgICAgIHRoaXMubG9hZFNpdGUodGhpcy5zYXZlLmN1cnJlbnRTaXRlSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbigndWlDbGljaycsICgpID0+IHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKSk7XG5cbiAgICB0aGlzLnVpLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ2N5Y2xlQ2FtZXJhJywgKCkgPT4ge1xuICAgICAgY29uc3QgY3VyID0gdGhpcy5zY2VuZS5nZXRDYW1lcmFQcmVzZXQoKTtcbiAgICAgIGNvbnN0IG5leHQgPSBDQU1FUkFfQ1lDTEVbKENBTUVSQV9DWUNMRS5pbmRleE9mKGN1cikgKyAxKSAlIENBTUVSQV9DWUNMRS5sZW5ndGhdO1xuICAgICAgdGhpcy5zY2VuZS5zZXRDYW1lcmFQcmVzZXQobmV4dCk7XG4gICAgICB0aGlzLnVpLnNldENhbWVyYUxhYmVsKG5leHQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignc2VsZWN0U2l0ZScsIChpZHgpID0+IHtcbiAgICAgIHRoaXMubG9hZFNpdGUoaWR4KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3NlbGVjdEJhcnJpZXInLCAoaWQpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRCYXJyaWVyID0gaWQ7XG4gICAgICB0aGlzLmluc3RhbGxPclRvZ2dsZUJhcnJpZXIoaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignc2V0R3JhZGUnLCAoaWQsIGdyYWRlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaW5zdGFsbGVkLmhhcyhpZCkpIHJldHVybjtcbiAgICAgIHRoaXMuaW5zdGFsbGVkLnNldChpZCwgZ3JhZGUpO1xuICAgICAgdGhpcy5zY2VuZS5pbnN0YWxsQmFycmllcihpZCwgZ3JhZGUsIGZhbHNlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheShCQVJSSUVSX1NGWFtpZF0pO1xuICAgICAgdGhpcy5yZWZyZXNoRG9jaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbigncmVzZXRWYXVsdCcsICgpID0+IHtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50VmF1bHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3J1blNpbScsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaW11bGF0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCd0b2dnbGVTaW1QYXVzZScsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0uaXNSdW5uaW5nKCkpIHJldHVybjtcbiAgICAgIGNvbnN0IG5leHQgPSAhdGhpcy5zaW0uaXNQYXVzZWQoKTtcbiAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChuZXh0KTtcbiAgICAgIHRoaXMudWkuc2V0U2ltdWxhdGlvbk1vZGUodHJ1ZSwgbmV4dCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdzdG9wU2ltJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc3RvcCgpO1xuICAgICAgdGhpcy5zY2VuZS5yZXNldFNpbXVsYXRpb25WaXN1YWxzKCk7XG4gICAgICB0aGlzLnVpLnNldFNpbXVsYXRpb25Nb2RlKGZhbHNlKTtcbiAgICAgIHRoaXMucmVzZXRUZWxlbWV0cnlSZWFkb3V0KCk7XG4gICAgICB0aGlzLnVwZGF0ZU1lbnRvclByb21wdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignbmV4dFNpdGUnLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gTWF0aC5taW4oU0NFTkFSSU9TLmxlbmd0aCAtIDEsIHRoaXMuc2l0ZUluZGV4ICsgMSk7XG4gICAgICB0aGlzLmxvYWRTaXRlKG5leHRJZHgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2tpbmcgZGlyZWN0bHkgb24gdGhlIDNEIHNoYWZ0IGluc3RhbGxzIHRoZSBuZXh0IG1pc3NpbmcgYmFycmllciBpbiBzZXF1ZW5jZVxuICAgIHRoaXMuc2NlbmUuc2V0T25TaGFmdENsaWNrKCgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLmlzUnVubmluZygpKSByZXR1cm47XG4gICAgICBjb25zdCBuZXh0TWlzc2luZyA9IEJBUlJJRVJfU1BFQ1MuZmluZCgoYikgPT4gIXRoaXMuaW5zdGFsbGVkLmhhcyhiLmlkKSk7XG4gICAgICBpZiAobmV4dE1pc3NpbmcpIHtcbiAgICAgICAgdGhpcy5pbnN0YWxsT3JUb2dnbGVCYXJyaWVyKG5leHRNaXNzaW5nLmlkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkU2hvcnRjdXRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLmlzUnVubmluZygpKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5pbnN0YWxsT3JUb2dnbGVCYXJyaWVyKCdnbGFzcycpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5pbnN0YWxsT3JUb2dnbGVCYXJyaWVyKCdjb3BwZXInKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuaW5zdGFsbE9yVG9nZ2xlQmFycmllcignYmVudG9uaXRlJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB0aGlzLmluc3RhbGxPclRvZ2dsZUJhcnJpZXIoJ2dyYW5pdGUnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnYycgfHwgZS5rZXkgPT09ICdDJykge1xuICAgICAgICB0aGlzLnVpLmVtaXQoJ2N5Y2xlQ2FtZXJhJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInICYmIHRoaXMuaW5zdGFsbGVkLnNpemUgPiAwKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaW11bGF0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRTY2VuYXJpbygpIHtcbiAgICByZXR1cm4gU0NFTkFSSU9TW3RoaXMuc2l0ZUluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VXNlZEJ1ZGdldCgpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBbaWQsIGdyYWRlXSBvZiB0aGlzLmluc3RhbGxlZC5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBCQVJSSUVSX1NQRUNTLmZpbmQoKGIpID0+IGIuaWQgPT09IGlkKTtcbiAgICAgIGlmIChzcGVjKSB7XG4gICAgICAgIHRvdGFsICs9IGdyYWRlID09PSAncmVpbmZvcmNlZCcgPyBzcGVjLnJlaW5mb3JjZWRDb3N0IDogc3BlYy5zdGFuZGFyZENvc3Q7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0b3RhbDtcbiAgfVxuXG4gIGxvYWRTaXRlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpdGVJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNDRU5BUklPUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2F2ZS5jdXJyZW50U2l0ZUluZGV4ID0gdGhpcy5zaXRlSW5kZXg7XG4gICAgdGhpcy5zaW0uc3RvcCgpO1xuICAgIHRoaXMudWkuc2V0U2ltdWxhdGlvbk1vZGUoZmFsc2UpO1xuICAgIHRoaXMucmVzZXRDdXJyZW50VmF1bHQoKTtcbiAgICB0aGlzLnVpLnJlbmRlclNjZW5hcmlvSGVhZGVyKHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCksIHRoaXMuc2F2ZS5jZXJ0aWZpZWRTaXRlcyk7XG4gICAgdGhpcy51cGRhdGVNZW50b3JQcm9tcHQodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q3VycmVudFZhdWx0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5zdGFsbGVkLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZEJhcnJpZXIgPSAnZ2xhc3MnO1xuICAgIHRoaXMuc2NlbmUuY2xlYXJBbGxCYXJyaWVycygpO1xuICAgIHRoaXMucmVzZXRUZWxlbWV0cnlSZWFkb3V0KCk7XG4gICAgdGhpcy5yZWZyZXNoRG9jaygpO1xuICAgIHRoaXMudXBkYXRlTWVudG9yUHJvbXB0KCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0VGVsZW1ldHJ5UmVhZG91dCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RFbGFwc2VkWWVhcnMgPSAwO1xuICAgIHRoaXMubGFzdFJhZGlhdGlvblBjdCA9IDEwMDtcbiAgICB0aGlzLmxhc3RJbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5sYXN0U3RyZXNzTVBhID0gMDtcbiAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeSh7XG4gICAgICBlbGFwc2VkWWVhcnM6IDAsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHJhZGlhdGlvblBjdDogMTAwLFxuICAgICAgYmFycmllckludGVncml0eTogMTAwLFxuICAgICAgdGVjdG9uaWNTdHJlc3NNUGE6IDAsXG4gICAgICBzdHJlc3NMaW1pdE1QYTogdGhpcy5nZXRDdXJyZW50U2NlbmFyaW8oKS50ZWN0b25pY0xpbWl0TVBhLFxuICAgIH0pO1xuICB9XG5cbiAgaW5zdGFsbE9yVG9nZ2xlQmFycmllcihpZDogQmFycmllcklkLCBmb3JjZWRHcmFkZT86IEJhcnJpZXJHcmFkZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5pc1J1bm5pbmcoKSkgcmV0dXJuO1xuICAgIGNvbnN0IHNwZWMgPSBCQVJSSUVSX1NQRUNTLmZpbmQoKGIpID0+IGIuaWQgPT09IGlkKTtcbiAgICBpZiAoIXNwZWMpIHJldHVybjtcblxuICAgIGlmICh0aGlzLmluc3RhbGxlZC5oYXMoaWQpICYmICFmb3JjZWRHcmFkZSkge1xuICAgICAgLy8gQWxsb3cgdG9nZ2xpbmcgb2ZmIGEgYmFycmllciBzbyBzdHVkZW50cyBjYW4gZXhwZXJpbWVudCAoZS5nLiwgc2tpcCBiZW50b25pdGUgdG8gc2VlIHNlaXNtaWMgZmFpbHVyZSEpXG4gICAgICB0aGlzLmluc3RhbGxlZC5kZWxldGUoaWQpO1xuICAgICAgdGhpcy5zY2VuZS5yZW1vdmVCYXJyaWVyKGlkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZGU6IEJhcnJpZXJHcmFkZSA9IGZvcmNlZEdyYWRlID8/ICdzdGFuZGFyZCc7XG4gICAgICB0aGlzLmluc3RhbGxlZC5zZXQoaWQsIGdyYWRlKTtcbiAgICAgIHRoaXMuc2NlbmUuaW5zdGFsbEJhcnJpZXIoaWQsIGdyYWRlLCB0cnVlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheShCQVJSSUVSX1NGWFtpZF0pO1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KHNwZWMuY29uY2VwdElkKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hEb2NrKCk7XG4gICAgdGhpcy51cGRhdGVNZW50b3JQcm9tcHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBjb25jZXB0ID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWNvbmNlcHQpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICB0aGlzLnVpLnNob3dDb25jZXB0Q2FyZChjb25jZXB0KTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnZGJhX3Byb2dyZXNzX3YxJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaERvY2soKTogdm9pZCB7XG4gICAgdGhpcy51aS5yZW5kZXJCYXJyaWVyRG9jayhcbiAgICAgIHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCksXG4gICAgICB0aGlzLmluc3RhbGxlZCxcbiAgICAgIHRoaXMuc2VsZWN0ZWRCYXJyaWVyLFxuICAgICAgdGhpcy5nZXRVc2VkQnVkZ2V0KClcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNZW50b3JQcm9tcHQoZm9yY2VTaG93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCk7XG4gICAgaWYgKHRoaXMuc2l0ZUluZGV4ID09PSAwKSB7XG4gICAgICBmb3IgKGNvbnN0IHN0ZXAgb2YgVFVUT1JJQUxfU1RFUFMpIHtcbiAgICAgICAgaWYgKHN0ZXAuYmFycmllciAmJiAhdGhpcy5pbnN0YWxsZWQuaGFzKHN0ZXAuYmFycmllciBhcyBCYXJyaWVySWQpKSB7XG4gICAgICAgICAgdGhpcy51aS5zZXRNZW50b3JNZXNzYWdlKHN0ZXAudGV4dCwgZm9yY2VTaG93KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMudWkuc2V0TWVudG9yTWVzc2FnZShUVVRPUklBTF9TVEVQU1tUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxXS50ZXh0LCBmb3JjZVNob3cpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpLnNldE1lbnRvck1lc3NhZ2UoYCR7c2NlbmFyaW8uYnJpZWZpbmd9YCwgZm9yY2VTaG93KTtcbiAgICB9XG4gIH1cblxuICBzdGFydFNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5zdGFsbGVkLnNpemUgPT09IDApIHJldHVybjtcbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuZ2V0Q3VycmVudFNjZW5hcmlvKCk7XG4gICAgaWYgKHRoaXMuZ2V0VXNlZEJ1ZGdldCgpID4gc2NlbmFyaW8uYnVkZ2V0KSByZXR1cm47XG5cbiAgICB0aGlzLnNjZW5lLnJlc2V0U2ltdWxhdGlvblZpc3VhbHMoKTtcbiAgICB0aGlzLnNpbS5zdGFydChzY2VuYXJpbywgdGhpcy5pbnN0YWxsZWQpO1xuICAgIHRoaXMudWkuc2V0U2ltdWxhdGlvbk1vZGUodHJ1ZSwgZmFsc2UpO1xuICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnaGFsZl9saWZlJyk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltLmlzUnVubmluZygpKSByZXR1cm47XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLmdldEN1cnJlbnRTY2VuYXJpbygpO1xuICAgIGNvbnN0IG91dCA9IHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgdGhpcy5sYXN0RWxhcHNlZFllYXJzID0gb3V0LmVsYXBzZWRZZWFycztcbiAgICB0aGlzLmxhc3RSYWRpYXRpb25QY3QgPSBvdXQucmFkaWF0aW9uUGN0O1xuICAgIHRoaXMubGFzdEludGVncml0eSA9IG91dC5iYXJyaWVySW50ZWdyaXR5O1xuICAgIHRoaXMubGFzdFN0cmVzc01QYSA9IG91dC50ZWN0b25pY1N0cmVzc01QYTtcblxuICAgIGlmIChvdXQuanVzdFRyaWdnZXJlZFdhdGVyKSB0aGlzLmF1ZGlvLnBsYXkoJ3dhdGVyX2Zsb3cnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICBpZiAob3V0Lmp1c3RUcmlnZ2VyZWRTZWlzbWljKSB0aGlzLmF1ZGlvLnBsYXkoJ3NlaXNtaWNfcnVtYmxlJywgeyB2b2x1bWU6IDAuNzggfSk7XG5cbiAgICB0aGlzLnNjZW5lLmFwcGx5U2ltdWxhdGlvblZpc3VhbHMoe1xuICAgICAgcmFkaWF0aW9uUGN0OiBvdXQucmFkaWF0aW9uUGN0LFxuICAgICAgZ3JvdW5kd2F0ZXJBY3RpdmU6IG91dC5ncm91bmR3YXRlckFjdGl2ZSxcbiAgICAgIHNlaXNtaWNQdWxzZTogb3V0LnNlaXNtaWNQdWxzZSxcbiAgICAgIGhhc0JlbnRvbml0ZTogdGhpcy5pbnN0YWxsZWQuaGFzKCdiZW50b25pdGUnKSxcbiAgICAgIGJyZWFjaGVkOiBCb29sZWFuKG91dC5yZXN1bHQgJiYgIW91dC5yZXN1bHQuY2VydGlmaWVkKSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkudXBkYXRlVGVsZW1ldHJ5KHtcbiAgICAgIGVsYXBzZWRZZWFyczogb3V0LmVsYXBzZWRZZWFycyxcbiAgICAgIHByb2dyZXNzOiBvdXQucHJvZ3Jlc3MsXG4gICAgICByYWRpYXRpb25QY3Q6IG91dC5yYWRpYXRpb25QY3QsXG4gICAgICBiYXJyaWVySW50ZWdyaXR5OiBvdXQuYmFycmllckludGVncml0eSxcbiAgICAgIHRlY3RvbmljU3RyZXNzTVBhOiBvdXQudGVjdG9uaWNTdHJlc3NNUGEsXG4gICAgICBzdHJlc3NMaW1pdE1QYTogc2NlbmFyaW8udGVjdG9uaWNMaW1pdE1QYSxcbiAgICAgIHBoYXNlTGFiZWw6IG91dC5waGFzZUxhYmVsLFxuICAgICAgcGhhc2VEZXNjOiBvdXQucGhhc2VEZXNjLFxuICAgIH0pO1xuXG4gICAgaWYgKG91dC5maW5pc2hlZCAmJiBvdXQucmVzdWx0KSB7XG4gICAgICB0aGlzLnVpLnNldFNpbXVsYXRpb25Nb2RlKGZhbHNlKTtcbiAgICAgIGlmIChvdXQucmVzdWx0LmNlcnRpZmllZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NlcnRpZnlfY2hpbWUnKTtcbiAgICAgICAgaWYgKCF0aGlzLnNhdmUuY2VydGlmaWVkU2l0ZXMuaW5jbHVkZXMoc2NlbmFyaW8uaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmNlcnRpZmllZFNpdGVzLnB1c2goc2NlbmFyaW8uaWQpO1xuICAgICAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSAxMDAwICsgb3V0LnJlc3VsdC5maW5hbEludGVncml0eSAqIDU7XG4gICAgICAgICAgdm9pZCBzYXZlU3RhdGUoJ2RiYV9wcm9ncmVzc192MScsIHRoaXMuc2F2ZSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51aS5yZW5kZXJTY2VuYXJpb0hlYWRlcihzY2VuYXJpbywgdGhpcy5zYXZlLmNlcnRpZmllZFNpdGVzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmFpbF9jcmFjaycpO1xuICAgICAgfVxuICAgICAgY29uc3QgaGFzTmV4dCA9IHRoaXMuc2l0ZUluZGV4IDwgU0NFTkFSSU9TLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLnVpLnNob3dSZXN1bHRNb2RhbChvdXQucmVzdWx0LCBzY2VuYXJpbywgaGFzTmV4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWU6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICAgIGlmICh0aGlzLmNvbnRleHRMb3N0KSByZXR1cm47XG5cbiAgICB0aGlzLnRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIHRoaXMudGltZXIuZ2V0RGVsdGEoKSk7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMuc2NlbmUudXBkYXRlKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHRoaXMuc2NlbmUucmVuZGVyKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNpdGVJbmRleCA9IHRoaXMuc2l0ZUluZGV4O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNpdGVOYW1lID0gdGhpcy5nZXRDdXJyZW50U2NlbmFyaW8oKS5uYW1lO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNpbVJ1bm5pbmcgPSB0aGlzLnNpbS5pc1J1bm5pbmcoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5lbGFwc2VkWWVhcnMgPSB0aGlzLmxhc3RFbGFwc2VkWWVhcnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYmFycmllckludGVncml0eSA9IHRoaXMubGFzdEludGVncml0eTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5yYWRpYXRpb25QY3QgPSBOdW1iZXIodGhpcy5sYXN0UmFkaWF0aW9uUGN0LnRvRml4ZWQoMSkpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRlY3RvbmljU3RyZXNzTVBhID0gdGhpcy5sYXN0U3RyZXNzTVBhO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmluc3RhbGxlZEJhcnJpZXJzID0gQXJyYXkuZnJvbSh0aGlzLmluc3RhbGxlZC5rZXlzKCkpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNlcnRpZmllZFNpdGVzID0gWy4uLnRoaXMuc2F2ZS5jZXJ0aWZpZWRTaXRlc107XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgeDogTnVtYmVyKHRoaXMuc2NlbmUuY2FtZXJhLnBvc2l0aW9uLngudG9GaXhlZCgyKSksXG4gICAgICB5OiBOdW1iZXIodGhpcy5zY2VuZS5jYW1lcmEucG9zaXRpb24ueS50b0ZpeGVkKDIpKSxcbiAgICAgIHo6IE51bWJlcih0aGlzLnNjZW5lLmNhbWVyYS5wb3NpdGlvbi56LnRvRml4ZWQoMikpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBzaXRlSW5kZXg6IDAsXG4gICAgICAgIHNpdGVOYW1lOiBTQ0VOQVJJT1NbMF0ubmFtZSxcbiAgICAgICAgc2ltUnVubmluZzogZmFsc2UsXG4gICAgICAgIGVsYXBzZWRZZWFyczogMCxcbiAgICAgICAgYmFycmllckludGVncml0eTogMTAwLFxuICAgICAgICByYWRpYXRpb25QY3Q6IDEwMCxcbiAgICAgICAgdGVjdG9uaWNTdHJlc3NNUGE6IDAsXG4gICAgICAgIGluc3RhbGxlZEJhcnJpZXJzOiBbXSxcbiAgICAgICAgY2VydGlmaWVkU2l0ZXM6IFtdLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogNSwgejogMTEgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnVwZGF0ZShzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIGluc3RhbGxCYXJyaWVyOiAoaWQsIGdyYWRlKSA9PiB7XG4gICAgICAgIHRoaXMuaW5zdGFsbE9yVG9nZ2xlQmFycmllcihpZCwgZ3JhZGUgPz8gJ3N0YW5kYXJkJyk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRTaW11bGF0aW9uOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRTaW11bGF0aW9uKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0U2l0ZTogKGluZGV4KSA9PiB7XG4gICAgICAgIHRoaXMubG9hZFNpdGUoaW5kZXgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHNldENhbWVyYVByZXNldDogKHByZXNldCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnNldENhbWVyYVByZXNldChwcmVzZXQpO1xuICAgICAgICB0aGlzLnVpLnNldENhbWVyYUxhYmVsKHByZXNldCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBhcHAgPSBuZXcgRGVlcEJlZHJvY2tBcmNoaXRlY3RBcHAoY2FudmFzKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICdwbGFjZV9nbGFzcydcbiAgfCAncGxhY2VfY29wcGVyJ1xuICB8ICdwbGFjZV9iZW50b25pdGUnXG4gIHwgJ3BsYWNlX2dyYW5pdGUnXG4gIHwgJ3NlaXNtaWNfcnVtYmxlJ1xuICB8ICd3YXRlcl9mbG93J1xuICB8ICdjZXJ0aWZ5X2NoaW1lJ1xuICB8ICdmYWlsX2NyYWNrJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjc4LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkYmFfYXVkaW9fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3VuZGVyZ3JvdW5kLm1wMycsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgcGxhY2VfZ2xhc3M6ICdhc3NldHMvYXVkaW8vcGxhY2VfZ2xhc3Mud2F2JyxcbiAgICAgIHBsYWNlX2NvcHBlcjogJ2Fzc2V0cy9hdWRpby9wbGFjZV9jb3BwZXIud2F2JyxcbiAgICAgIHBsYWNlX2JlbnRvbml0ZTogJ2Fzc2V0cy9hdWRpby9wbGFjZV9iZW50b25pdGUud2F2JyxcbiAgICAgIHBsYWNlX2dyYW5pdGU6ICdhc3NldHMvYXVkaW8vcGxhY2VfZ3Jhbml0ZS53YXYnLFxuICAgICAgc2Vpc21pY19ydW1ibGU6ICdhc3NldHMvYXVkaW8vc2Vpc21pY19ydW1ibGUud2F2JyxcbiAgICAgIHdhdGVyX2Zsb3c6ICdhc3NldHMvYXVkaW8vd2F0ZXJfZmxvdy53YXYnLFxuICAgICAgY2VydGlmeV9jaGltZTogJ2Fzc2V0cy9hdWRpby9jZXJ0aWZ5X2NoaW1lLndhdicsXG4gICAgICBmYWlsX2NyYWNrOiAnYXNzZXRzL2F1ZGlvL2ZhaWxfY3JhY2sud2F2JyxcbiAgICB9KTtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuODUsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJhcnJpZXJTcGVjLCBDb25jZXB0SW5mbywgSXNvdG9wZVN0YWdlLCBTY2VuYXJpb0NvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFSUklFUl9TUEVDUzogQmFycmllclNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnZ2xhc3MnLFxuICAgIG9yZGVyOiAxLFxuICAgIG5hbWU6ICdHbGFzcyBNYXRyaXgnLFxuICAgIHNob3J0TmFtZTogJzEuIEdsYXNzJyxcbiAgICBzd2F0Y2g6ICcjMzRkMzk5JyxcbiAgICBjb25jZXB0SWQ6ICd2aXRyaWZpY2F0aW9uJyxcbiAgICBzdGFuZGFyZENvc3Q6IDEsXG4gICAgcmVpbmZvcmNlZENvc3Q6IDIsXG4gICAgc3RhbmRhcmRMYWJlbDogJ0Jvcm9zaWxpY2F0ZScsXG4gICAgcmVpbmZvcmNlZExhYmVsOiAnSGktRGVuc2l0eSBHbGFzcycsXG4gICAgc3VtbWFyeTogJ0xvY2tzIHJhZGlvYWN0aXZlIGlzb3RvcGVzIGluc2lkZSBzb2xpZCwgd2F0ZXJwcm9vZiB2b2xjYW5pYy1ncmFkZSBnbGFzcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3BwZXInLFxuICAgIG9yZGVyOiAyLFxuICAgIG5hbWU6ICdDb3BwZXIgQ2FzaycsXG4gICAgc2hvcnROYW1lOiAnMi4gQ29wcGVyJyxcbiAgICBzd2F0Y2g6ICcjZTU4ZTUyJyxcbiAgICBjb25jZXB0SWQ6ICdjb3BwZXJfY2FzaycsXG4gICAgc3RhbmRhcmRDb3N0OiAxLFxuICAgIHJlaW5mb3JjZWRDb3N0OiAyLFxuICAgIHN0YW5kYXJkTGFiZWw6ICc1IGNtIFdhbGwnLFxuICAgIHJlaW5mb3JjZWRMYWJlbDogJzggY20gVGhpY2sgV2FsbCcsXG4gICAgc3VtbWFyeTogJ094eWdlbi1mcmVlIGNvcHBlciBjYW5pc3RlciB3aXRoIGNhc3QtaXJvbiBjb3JlIHJlc2lzdHMgdW5kZXJncm91bmQgY29ycm9zaW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JlbnRvbml0ZScsXG4gICAgb3JkZXI6IDMsXG4gICAgbmFtZTogJ0JlbnRvbml0ZSBDbGF5JyxcbiAgICBzaG9ydE5hbWU6ICczLiBCZW50b25pdGUnLFxuICAgIHN3YXRjaDogJyNkOWE0NWInLFxuICAgIGNvbmNlcHRJZDogJ2JlbnRvbml0ZV9jbGF5JyxcbiAgICBzdGFuZGFyZENvc3Q6IDEsXG4gICAgcmVpbmZvcmNlZENvc3Q6IDIsXG4gICAgc3RhbmRhcmRMYWJlbDogJ1N0ZCBCdWZmZXInLFxuICAgIHJlaW5mb3JjZWRMYWJlbDogJ0hpLVN3ZWxsIEJ1ZmZlcicsXG4gICAgc3VtbWFyeTogJ1N3ZWxsaW5nIGNsYXkgY3VzaGlvbiBhYnNvcmJzIGVhcnRocXVha2Ugc2hvY2t3YXZlcyBhbmQgYmxvY2tzIGdyb3VuZHdhdGVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYW5pdGUnLFxuICAgIG9yZGVyOiA0LFxuICAgIG5hbWU6ICdHcmFuaXRlIFNlYWwnLFxuICAgIHNob3J0TmFtZTogJzQuIEdyYW5pdGUnLFxuICAgIHN3YXRjaDogJyM5NGEzYjgnLFxuICAgIGNvbmNlcHRJZDogJ2dyYW5pdGVfYmVkcm9jaycsXG4gICAgc3RhbmRhcmRDb3N0OiAxLFxuICAgIHJlaW5mb3JjZWRDb3N0OiAyLFxuICAgIHN0YW5kYXJkTGFiZWw6ICdSb2NrIEJhY2tmaWxsJyxcbiAgICByZWluZm9yY2VkTGFiZWw6ICdCdWxraGVhZCBMb2NrJyxcbiAgICBzdW1tYXJ5OiAnU2VhbHMgdGhlIGRlcG9zaXRpb24gc2hhZnQgYmFjayBpbnRvIGJpbGxpb24teWVhci1vbGQgc3RhYmxlIGdyYW5pdGUgYmVkcm9jay4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNDRU5BUklPUzogU2NlbmFyaW9Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnc2l0ZV9zdGFuZGFyZCcsXG4gICAgaW5kZXg6IDAsXG4gICAgY29kZTogJ1NJVEUgMDEnLFxuICAgIG5hbWU6ICdTdGFibGUgQ3J5c3RhbGxpbmUgR3Jhbml0ZScsXG4gICAgZGVwdGhMYWJlbDogJ0RFUFRIIDQ1ME0gXHUwMEI3IE5PUkRJQyBTSElFTEQnLFxuICAgIGJ1ZGdldDogNCxcbiAgICBhbGxvd1JlaW5mb3JjZWQ6IGZhbHNlLFxuICAgIHNlaXNtaWNQZWFrTVBhOiAzNCxcbiAgICB0ZWN0b25pY0xpbWl0TVBhOiA1MCxcbiAgICBncm91bmR3YXRlckZsb3c6IDAuMzUsXG4gICAgc3VsZmlkZUNvcnJvc2lvbjogMC4zMCxcbiAgICBicmllZmluZzogJ0luc3RhbGwgYWxsIDQgbXVsdGktYmFycmllciBsYXllcnMgaW4gc2VxdWVuY2UsIHRoZW4gcnVuIHlvdXIgZmlyc3QgMTAwLDAwMC15ZWFyIGdlb2xvZ2ljYWwgaW50ZWdyaXR5IHRlc3QuJyxcbiAgICBlbmdpbmVlcmluZ1RpcDogJ1N0YW5kYXJkIG11bHRpLWJhcnJpZXIgbGF5ZXJzIHdvcmsgdG9nZXRoZXI6IEdsYXNzIGxvY2tzIGlzb3RvcGVzLCBDb3BwZXIgc3RvcHMgd2F0ZXIsIEJlbnRvbml0ZSBjdXNoaW9ucyBxdWFrZXMsIGFuZCBHcmFuaXRlIGlzb2xhdGVzIHRoZSB2YXVsdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaXRlX3NlaXNtaWMnLFxuICAgIGluZGV4OiAxLFxuICAgIGNvZGU6ICdTSVRFIDAyJyxcbiAgICBuYW1lOiAnSGlnaC1TZWlzbWljIEZhdWx0IFpvbmUnLFxuICAgIGRlcHRoTGFiZWw6ICdERVBUSCA1MjBNIFx1MDBCNyBBQ1RJVkUgRkFVTFQgTUFSR0lOJyxcbiAgICBidWRnZXQ6IDUsXG4gICAgYWxsb3dSZWluZm9yY2VkOiB0cnVlLFxuICAgIHNlaXNtaWNQZWFrTVBhOiA4NixcbiAgICB0ZWN0b25pY0xpbWl0TVBhOiA1MCxcbiAgICBncm91bmR3YXRlckZsb3c6IDAuNDIsXG4gICAgc3VsZmlkZUNvcnJvc2lvbjogMC4zNSxcbiAgICBicmllZmluZzogJ0Z1dHVyZSBpY2UtYWdlIGdsYWNpYWwgcmVib3VuZCB0cmlnZ2VycyA4NiBNUGEgc2hlYXIgd2F2ZXMhIFVwZ3JhZGUgdGhlIHJpZ2h0IHNob2NrLWFic29yYmluZyBiYXJyaWVyIHdpdGhpbiB5b3VyIDUtcG9pbnQgYnVkZ2V0LicsXG4gICAgZW5naW5lZXJpbmdUaXA6ICdCZW50b25pdGUgY2xheSBhY3RzIGxpa2UgYSBoeWRyYXVsaWMgc2hvY2sgYWJzb3JiZXIuIFVwZ3JhZGluZyB0byBIaS1Td2VsbCBCZW50b25pdGUgZGFtcGVucyB0ZWN0b25pYyBzaGVhciB3YXZlcyBiZWZvcmUgdGhleSBjcmFjayB0aGUgY29wcGVyIGNhc2shJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2l0ZV9ncm91bmR3YXRlcicsXG4gICAgaW5kZXg6IDIsXG4gICAgY29kZTogJ1NJVEUgMDMnLFxuICAgIG5hbWU6ICdIaWdoLUdyb3VuZHdhdGVyIEZyYWN0dXJlIFpvbmUnLFxuICAgIGRlcHRoTGFiZWw6ICdERVBUSCA0ODBNIFx1MDBCNyBTQUxJTkUgRlJBQ1RVUkUnLFxuICAgIGJ1ZGdldDogNixcbiAgICBhbGxvd1JlaW5mb3JjZWQ6IHRydWUsXG4gICAgc2Vpc21pY1BlYWtNUGE6IDU0LFxuICAgIHRlY3RvbmljTGltaXRNUGE6IDUwLFxuICAgIGdyb3VuZHdhdGVyRmxvdzogMC45MixcbiAgICBzdWxmaWRlQ29ycm9zaW9uOiAwLjg4LFxuICAgIGJyaWVmaW5nOiAnUHJlc3N1cml6ZWQgbWluZXJhbC1yaWNoIGdyb3VuZHdhdGVyIHNlZXBzIHRocm91Z2ggcm9jayBmcmFjdHVyZXMuIEFsbG9jYXRlIHlvdXIgNi1wb2ludCBidWRnZXQgdG8gcHJldmVudCBjb3Jyb3Npb24gYW5kIHdhdGVyIGludHJ1c2lvbi4nLFxuICAgIGVuZ2luZWVyaW5nVGlwOiAnUmVpbmZvcmNlIGJvdGggdGhlIENvcHBlciBDYXNrICg4IGNtIHdhbGwpIGFuZCBCZW50b25pdGUgQ2xheSBCdWZmZXIgKEhpLVN3ZWxsKSB0byBibG9jayBwcmVzc3VyaXplZCBicmluZSBhbmQgc3RvcCBzdWxmaWRlIGNvcnJvc2lvbiBmb3IgMTAwLDAwMCB5ZWFycy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0SW5mbz4gPSB7XG4gIHZpdHJpZmljYXRpb246IHtcbiAgICBpZDogJ3ZpdHJpZmljYXRpb24nLFxuICAgIHRpdGxlOiAnVml0cmlmaWNhdGlvbiAoR2xhc3MgTWF0cml4KScsXG4gICAgZXllYnJvdzogJ0JhcnJpZXIgMSBcdTAwQjcgU29saWQgV2FzdGUgRm9ybScsXG4gICAgYm9keTogJ0luc3RlYWQgb2Ygc3RvcmluZyBsaXF1aWQgd2FzdGUsIGVuZ2luZWVycyBtZWx0IHJhZGlvYWN0aXZlIGlzb3RvcGVzIHdpdGggc2lsaWNhIHNhbmQgYXQgMSwxMDBcdTAwQjBDIGFuZCBwb3VyIHRoZW0gaW50byBzb2xpZCBib3Jvc2lsaWNhdGUgZ2xhc3MgbG9nc1x1MjAxNHNpbWlsYXIgdG8gdG91Z2ggUHlyZXgga2l0Y2hlbiBnbGFzcy4gVGhlIHdhc3RlIGJlY29tZXMgcGFydCBvZiB0aGUgZ2xhc3MgaXRzZWxmIHNvIGl0IGNhbm5vdCBzcGlsbCBvciBibG93IGF3YXkuJyxcbiAgICBmYWN0OiAnUmVhbC1Xb3JsZCBTY2FsZTogQWxsIGhpZ2gtbGV2ZWwgbnVjbGVhciB3YXN0ZSBldmVyIHByb2R1Y2VkIGJ5IGFuIGVudGlyZSBjb3VudHJ5XHUyMDE5cyBwb3dlciBwbGFudHMgZml0cyBpbnNpZGUgYSBzaW5nbGUgZm9vdGJhbGwgZmllbGQgc3RhY2tlZCBqdXN0IGEgZmV3IG1ldGVycyBoaWdoIScsXG4gIH0sXG4gIGNvcHBlcl9jYXNrOiB7XG4gICAgaWQ6ICdjb3BwZXJfY2FzaycsXG4gICAgdGl0bGU6ICdPeHlnZW4tRnJlZSBDb3BwZXIgQ2FuaXN0ZXInLFxuICAgIGV5ZWJyb3c6ICdCYXJyaWVyIDIgXHUwMEI3IENvcnJvc2lvbiBTaGllbGQnLFxuICAgIGJvZHk6ICdEZWVwIHVuZGVyZ3JvdW5kLCB0aGVyZSBpcyBhbG1vc3Qgbm8gb3h5Z2VuIGRpc3NvbHZlZCBpbiB0aGUgcm9jayB3YXRlci4gUHVyZSBjb3BwZXIgZG9lcyBub3QgcnVzdCB3aXRob3V0IG94eWdlblx1MjAxNG5hdGl2ZSBjb3BwZXIgZGVwb3NpdHMgaGF2ZSBzdXJ2aXZlZCB1bnRvdWNoZWQgaW4gZ3Jhbml0ZSBiZWRyb2NrIGZvciBvdmVyIGEgYmlsbGlvbiB5ZWFycy4nLFxuICAgIGZhY3Q6ICdJbnNpZGUgdGhlIDUgY20gY29wcGVyIHNoZWxsIHNpdHMgYSBoZWF2eSBjYXN0LWlyb24gaW5zZXJ0IHRoYXQgaG9sZHMgdGhlIHZpdHJpZmllZCBjYW5pc3RlcnMgYW5kIHdpdGhzdGFuZHMgdGhlIGNydXNoaW5nIHdlaWdodCBvZiBmdXR1cmUgaWNlIHNoZWV0cy4nLFxuICB9LFxuICBiZW50b25pdGVfY2xheToge1xuICAgIGlkOiAnYmVudG9uaXRlX2NsYXknLFxuICAgIHRpdGxlOiAnQmVudG9uaXRlIFN3ZWxsaW5nIENsYXknLFxuICAgIGV5ZWJyb3c6ICdCYXJyaWVyIDMgXHUwMEI3IFNob2NrIEFic29yYmVyICYgU2VhbCcsXG4gICAgYm9keTogJ0JlbnRvbml0ZSBpcyBhIHNwZWNpYWwgdm9sY2FuaWMgY2xheS4gV2hlbiBncm91bmR3YXRlciB0b3VjaGVzIGl0LCB0aGUgY2xheSBhYnNvcmJzIHdhdGVyIGFuZCBzd2VsbHMgdGlnaHRseSBhZ2FpbnN0IHRoZSBncmFuaXRlIHJvY2ssIHNlYWxpbmcgY3JhY2tzIGNvbXBsZXRlbHkuIEJlY2F1c2UgaXQgc3RheXMgc29mdCBhbmQgcGxhc3RpYyBsaWtlIGRlbnNlIHB1dHR5LCBpdCBhbHNvIGFic29yYnMgZWFydGhxdWFrZSBzaG9ja3dhdmVzIScsXG4gICAgZmFjdDogJ1JlYWwgcmVwb3NpdG9yaWVzIGxpa2UgRmlubGFuZFx1MjAxOXMgT25rYWxvIHBhY2sgY29tcHJlc3NlZCBiZW50b25pdGUgcmluZyBibG9ja3MgcmlnaHQgYXJvdW5kIGV2ZXJ5IGNvcHBlciBjYW5pc3RlciB0byBjdXNoaW9uIHJvY2sgc2hlYXIuJyxcbiAgfSxcbiAgZ3Jhbml0ZV9iZWRyb2NrOiB7XG4gICAgaWQ6ICdncmFuaXRlX2JlZHJvY2snLFxuICAgIHRpdGxlOiAnQmlsbGlvbi1ZZWFyIEdyYW5pdGUgQmVkcm9jaycsXG4gICAgZXllYnJvdzogJ0JhcnJpZXIgNCBcdTAwQjcgR2VvbG9naWNhbCBJc29sYXRpb24nLFxuICAgIGJvZHk6ICdDcnlzdGFsbGluZSBncmFuaXRlIHNoaWVsZCByb2NrIDQ1MCBtZXRlcnMgdW5kZXJncm91bmQgaGFzIHN0YXllZCBnZW9sb2dpY2FsbHkgc3RhYmxlIGZvciBuZWFybHkgMiBiaWxsaW9uIHllYXJzLiBTZWFsaW5nIHRoZSBkZXBvc2l0aW9uIHR1bm5lbCB3aXRoIGNydXNoZWQgZ3Jhbml0ZSBhbmQgY29uY3JldGUgbG9ja3MgdGhlIHZhdWx0IGZhciBiZWxvdyBkcmlua2luZyB3YXRlciwgd2VhdGhlciwgYW5kIHN1cmZhY2UgbGlmZS4nLFxuICAgIGZhY3Q6ICdFdmVuIGlmIGFsbCBodW1hbiBtYXJrZXJzIGRpc2FwcGVhcmVkIG92ZXIgbWlsbGVubmlhLCBoYWxmIGEga2lsb21ldGVyIG9mIHNvbGlkIHJvY2sga2VlcHMgdGhlIHJlcG9zaXRvcnkgcGFzc2l2ZWx5IHNhZmUgd2l0aCB6ZXJvIGVsZWN0cmljaXR5IG9yIG1haW50ZW5hbmNlLicsXG4gIH0sXG4gIGhhbGZfbGlmZToge1xuICAgIGlkOiAnaGFsZl9saWZlJyxcbiAgICB0aXRsZTogJ1JhZGlvYWN0aXZlIEhhbGYtTGlmZScsXG4gICAgZXllYnJvdzogJ051Y2xlYXIgUGh5c2ljcyBcdTAwQjcgRGVjYXkgQ2xvY2snLFxuICAgIGJvZHk6ICdBIGhhbGYtbGlmZSBpcyB0aGUgdGltZSBpdCB0YWtlcyBmb3IgaGFsZiBvZiBhIHJhZGlvYWN0aXZlIGlzb3RvcGUgdG8gbmF0dXJhbGx5IHRyYW5zZm9ybSBpbnRvIGEgc3RhYmxlLCBoYXJtbGVzcyBhdG9tLiBGYXN0LWRlY2F5aW5nIGlzb3RvcGVzIGFyZSB0aGUgaG90dGVzdCBhbmQgYnJpZ2h0ZXN0IGF0IGZpcnN0XHUyMDE0YW5kIHZhbmlzaCB3aXRoaW4gYSBmZXcgY2VudHVyaWVzIScsXG4gICAgZmFjdDogJ0FmdGVyIDEwIGhhbGYtbGl2ZXMsIDk5LjklIG9mIGFuIGlzb3RvcGUgaGFzIGRlY2F5ZWQuIEJ5IFllYXIgMzAwLCBuZWFybHkgYWxsIENlc2l1bS0xMzcgYW5kIFN0cm9udGl1bS05MCBhcmUgZ29uZSEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IElTT1RPUEVfU1RBR0VTOiBJc290b3BlU3RhZ2VbXSA9IFtcbiAge1xuICAgIHllYXI6IDAsXG4gICAgbGFiZWw6ICdZZWFyIDAnLFxuICAgIHNob3J0TGl2ZWRQY3Q6IDEwMCxcbiAgICBsb25nTGl2ZWRQY3Q6IDEwMCxcbiAgICBoYXphcmRSYXRpb1RleHQ6ICcxLDAwMHggTmF0dXJhbCBPcmUnLFxuICAgIGhhemFyZEJhclBjdDogMTAwLFxuICAgIGRldGFpbDogJ0ZyZXNobHkgdml0cmlmaWVkIHdhc3RlIGlzIHRoZXJtYWxseSB3YXJtIGFuZCBpbnRlbnNlbHkgcmFkaW9hY3RpdmUsIGRvbWluYXRlZCBieSBzaG9ydC1saXZlZCBmaXNzaW9uIHByb2R1Y3RzIChDZXNpdW0tMTM3ICYgU3Ryb250aXVtLTkwKS4gTXVsdGktYmFycmllciBzaGllbGRpbmcga2VlcHMgc3VyZmFjZSBkb3NlIGF0IHplcm8uJyxcbiAgfSxcbiAge1xuICAgIHllYXI6IDMwLFxuICAgIGxhYmVsOiAnWWVhciAzMCcsXG4gICAgc2hvcnRMaXZlZFBjdDogNTAsXG4gICAgbG9uZ0xpdmVkUGN0OiA5OSxcbiAgICBoYXphcmRSYXRpb1RleHQ6ICc1MjB4IE5hdHVyYWwgT3JlJyxcbiAgICBoYXphcmRCYXJQY3Q6IDc2LFxuICAgIGRldGFpbDogJ09uZSBoYWxmLWxpZmUgb2YgQ2VzaXVtLTEzNyAmIFN0cm9udGl1bS05MCBoYXMgcGFzc2VkISBIZWF0IGFuZCByYWRpYXRpb24gZnJvbSBzaG9ydC1saXZlZCBpc290b3BlcyBoYXZlIGFscmVhZHkgZHJvcHBlZCBieSBoYWxmLicsXG4gIH0sXG4gIHtcbiAgICB5ZWFyOiAzMDAsXG4gICAgbGFiZWw6ICdZZWFyIDMwMCcsXG4gICAgc2hvcnRMaXZlZFBjdDogMC4xLFxuICAgIGxvbmdMaXZlZFBjdDogOTQsXG4gICAgaGF6YXJkUmF0aW9UZXh0OiAnNDV4IE5hdHVyYWwgT3JlJyxcbiAgICBoYXphcmRCYXJQY3Q6IDQ0LFxuICAgIGRldGFpbDogJ1RlbiBoYWxmLWxpdmVzIGxhdGVyLCA5OS45JSBvZiBzaG9ydC1saXZlZCBDZXNpdW0tMTM3IGFuZCBTdHJvbnRpdW0tOTAgYXJlIGNvbXBsZXRlbHkgZ29uZVx1MjAxNHR1cm5lZCBpbnRvIHN0YWJsZSBiYXJpdW0gYW5kIHppcmNvbml1bSEgVGhlcm1hbCBoZWF0IGRyb3BzIGRyYW1hdGljYWxseS4nLFxuICB9LFxuICB7XG4gICAgeWVhcjogMTAwMDAsXG4gICAgbGFiZWw6ICcxMCwwMDAgWXJzJyxcbiAgICBzaG9ydExpdmVkUGN0OiAwLFxuICAgIGxvbmdMaXZlZFBjdDogNzUsXG4gICAgaGF6YXJkUmF0aW9UZXh0OiAnNnggTmF0dXJhbCBPcmUnLFxuICAgIGhhemFyZEJhclBjdDogMjIsXG4gICAgZGV0YWlsOiAnSWNlIGFnZXMgY29tZSBhbmQgZ28gb24gdGhlIHN1cmZhY2UsIHdoaWxlIDQ1MG0gZG93biBpbiBncmFuaXRlLCBiZW50b25pdGUgY2xheSBhYnNvcmJzIGdsYWNpYWwgc2Vpc21pYyBzaGlmdHMgYW5kIHRoZSBjb3BwZXIgY2FuaXN0ZXIgcmVtYWlucyBpbnRhY3QuJyxcbiAgfSxcbiAge1xuICAgIHllYXI6IDEwMDAwMCxcbiAgICBsYWJlbDogJzEwMCwwMDAgWXJzJyxcbiAgICBzaG9ydExpdmVkUGN0OiAwLFxuICAgIGxvbmdMaXZlZFBjdDogNixcbiAgICBoYXphcmRSYXRpb1RleHQ6ICcxeCBOYXR1cmFsIE9yZScsXG4gICAgaGF6YXJkQmFyUGN0OiA1LFxuICAgIGRldGFpbDogJ01pc3Npb24gQ29tcGxldGUhIEV2ZW4gbG9uZy1saXZlZCBQbHV0b25pdW0tMjM5IGhhcyBkZWNheWVkIHRocm91Z2ggbXVsdGlwbGUgaGFsZi1saXZlcy4gVGhlIHZhdWx0IGlzIG5vdyBubyBtb3JlIHJhZGlvYWN0aXZlIHRoYW4gdGhlIG5hdHVyYWwgdXJhbml1bSBvcmUgb3JpZ2luYWxseSBtaW5lZCBmcm9tIHRoZSBFYXJ0aC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBBcnJheTx7IGJhcnJpZXI6IHN0cmluZyB8IG51bGw7IHRleHQ6IHN0cmluZyB9PiA9IFtcbiAge1xuICAgIGJhcnJpZXI6ICdnbGFzcycsXG4gICAgdGV4dDogJ1N0ZXAgMTogVGFwIFwiMS4gR2xhc3NcIiBiZWxvdyAob3IgcHJlc3MgMSkgdG8gbG93ZXIgdGhlIHZpdHJpZmllZCBib3Jvc2lsaWNhdGUgR2xhc3MgTWF0cml4IGludG8gdGhlIGdyYW5pdGUgc2hhZnQuJyxcbiAgfSxcbiAge1xuICAgIGJhcnJpZXI6ICdjb3BwZXInLFxuICAgIHRleHQ6ICdTdGVwIDI6IEdyZWF0ISBOb3cgaW5zdGFsbCBcIjIuIENvcHBlclwiIChrZXkgMikgdG8gc2VhbCB0aGUgZ2xhc3MgY29yZSBpbnNpZGUgYW4gb3h5Z2VuLWZyZWUgY29ycm9zaW9uLXByb29mIENvcHBlciBDYXNrLicsXG4gIH0sXG4gIHtcbiAgICBiYXJyaWVyOiAnYmVudG9uaXRlJyxcbiAgICB0ZXh0OiAnU3RlcCAzOiBOZXh0LCBwYWNrIFwiMy4gQmVudG9uaXRlXCIgKGtleSAzKSBhcm91bmQgdGhlIGNhc2suIFRoaXMgc3dlbGxpbmcgY2xheSBibG9ja3MgZ3JvdW5kd2F0ZXIgYW5kIGN1c2hpb25zIGVhcnRocXVha2VzIScsXG4gIH0sXG4gIHtcbiAgICBiYXJyaWVyOiAnZ3Jhbml0ZScsXG4gICAgdGV4dDogJ1N0ZXAgNDogU2VhbCB0aGUgc2hhZnQgd2l0aCBcIjQuIEdyYW5pdGVcIiAoa2V5IDQpIHRvIGxvY2sgdGhlIHZhdWx0IGluc2lkZSBiaWxsaW9uLXllYXItb2xkIGJlZHJvY2suJyxcbiAgfSxcbiAge1xuICAgIGJhcnJpZXI6IG51bGwsXG4gICAgdGV4dDogJ0FsbCA0IGJhcnJpZXJzIGFyZSBpbiBwbGFjZSEgUHJlc3MgXCJSdW4gMTAwLDAwMC1ZciBUZXN0XCIgdG8gc2ltdWxhdGUgZ3JvdW5kd2F0ZXIgaW50cnVzaW9uIGFuZCBzZWlzbWljIHdhdmVzLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgRWZmZWN0Q29tcG9zZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvRWZmZWN0Q29tcG9zZXIuanMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdhcm11cE9wdGlvbnMge1xuICByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBjYW1lcmE6IFRIUkVFLkNhbWVyYTtcbiAgY29tcG9zZXI/OiBFZmZlY3RDb21wb3NlcjtcbiAgZGVmZXJyZWRPYmplY3RzPzogVEhSRUUuT2JqZWN0M0RbXTtcbiAgdGV4dHVyZXM/OiBUSFJFRS5UZXh0dXJlW107XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB3YXJtdXBTaGFkZXJzKHtcbiAgcmVuZGVyZXIsXG4gIHNjZW5lLFxuICBjYW1lcmEsXG4gIGNvbXBvc2VyLFxuICBkZWZlcnJlZE9iamVjdHMgPSBbXSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICBjb25zdCBzdGFnaW5nR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgc3RhZ2luZ0dyb3VwLm5hbWUgPSAnX1NoYWRlcldhcm11cFN0YWdpbmcnO1xuICBmb3IgKGNvbnN0IG9iaiBvZiBkZWZlcnJlZE9iamVjdHMpIHtcbiAgICBpZiAoIW9iai5wYXJlbnQpIHN0YWdpbmdHcm91cC5hZGQob2JqKTtcbiAgfVxuICBpZiAoc3RhZ2luZ0dyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHNjZW5lLmFkZChzdGFnaW5nR3JvdXApO1xuXG4gIGNvbnN0IHByZXZUYXJnZXQgPSByZW5kZXJlci5nZXRSZW5kZXJUYXJnZXQoKTtcbiAgY29uc3QgdXNlc09mZnNjcmVlblBhc3MgPVxuICAgIGNvbXBvc2VyICE9PSB1bmRlZmluZWQgJiZcbiAgICBjb21wb3Nlci5wYXNzZXMuZmlsdGVyKChwYXNzKSA9PiBwYXNzLmVuYWJsZWQpLmxlbmd0aCA+IDE7XG5cbiAgdHJ5IHtcbiAgICBzY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIHtcbiAgICAgICAgaWYgKG9iai52aXNpYmxlICYmICFsaXZlVmlzaWJsZUxpZ2h0cy5oYXMob2JqKSkge1xuICAgICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgICBvYmosXG4gICAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG9iai52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkNhbWVyYSkgcmV0dXJuO1xuICAgICAgaWYgKCFvYmoudmlzaWJsZSB8fCBvYmouZnJ1c3R1bUN1bGxlZCkge1xuICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgIG9iaixcbiAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgfSk7XG4gICAgICAgIG9iai52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgb2JqLmZydXN0dW1DdWxsZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgdGV4IG9mIHRleHR1cmVzKSByZW5kZXJlci5pbml0VGV4dHVyZSh0ZXgpO1xuXG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzICYmIGNvbXBvc2VyKSB7XG4gICAgICByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQoY29tcG9zZXIucmVhZEJ1ZmZlcik7XG4gICAgfVxuICAgIGF3YWl0IHJlbmRlcmVyLmNvbXBpbGVBc3luYyhzY2VuZSwgY2FtZXJhKTtcbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MpIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChwcmV2VGFyZ2V0KTtcblxuICAgIGlmIChjb21wb3NlcikgY29tcG9zZXIucmVuZGVyKCk7XG4gICAgZWxzZSByZW5kZXJlci5yZW5kZXIoc2NlbmUsIGNhbWVyYSk7XG5cbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgICBpZiAoc3RhZ2luZ0dyb3VwLnBhcmVudCkge1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBbLi4uc3RhZ2luZ0dyb3VwLmNoaWxkcmVuXSkgc3RhZ2luZ0dyb3VwLnJlbW92ZShjaGlsZCk7XG4gICAgICBzY2VuZS5yZW1vdmUoc3RhZ2luZ0dyb3VwKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJhcnJpZXJHcmFkZSwgQmFycmllcklkLCBTY2VuYXJpb0NvbmZpZywgU2ltdWxhdGlvblJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbVRpY2tPdXRwdXQge1xuICBlbGFwc2VkWWVhcnM6IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMVxuICByYWRpYXRpb25QY3Q6IG51bWJlcjsgLy8gMTAwIC0+IH4wLjhcbiAgYmFycmllckludGVncml0eTogbnVtYmVyOyAvLyAwLi4xMDBcbiAgdGVjdG9uaWNTdHJlc3NNUGE6IG51bWJlcjsgLy8gZWZmZWN0aXZlIHN0cmVzcyBvbiBjb3BwZXIgY2Fza1xuICBncm91bmR3YXRlckFjdGl2ZTogYm9vbGVhbjtcbiAgc2Vpc21pY1B1bHNlOiBudW1iZXI7IC8vIDAuLjEgY3VycmVudCB3YXZlIGludGVuc2l0eVxuICBwaGFzZUxhYmVsOiBzdHJpbmc7XG4gIHBoYXNlRGVzYzogc3RyaW5nO1xuICBqdXN0VHJpZ2dlcmVkU2Vpc21pYzogYm9vbGVhbjtcbiAganVzdFRyaWdnZXJlZFdhdGVyOiBib29sZWFuO1xuICBmaW5pc2hlZDogYm9vbGVhbjtcbiAgcmVzdWx0OiBTaW11bGF0aW9uUmVzdWx0IHwgbnVsbDtcbn1cblxuY29uc3QgU0lNX0RVUkFUSU9OX1NFQyA9IDEwLjA7XG5jb25zdCBTRUlTTUlDX0VWRU5UU19UID0gWzAuMjgsIDAuNTYsIDAuODBdO1xuXG5leHBvcnQgY2xhc3MgVmF1bHRTaW11bGF0aW9uIHtcbiAgcHJpdmF0ZSBzY2VuYXJpbyE6IFNjZW5hcmlvQ29uZmlnO1xuICBwcml2YXRlIGJhcnJpZXJzID0gbmV3IE1hcDxCYXJyaWVySWQsIEJhcnJpZXJHcmFkZT4oKTtcbiAgcHJpdmF0ZSBydW5uaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFllYXJzID0gMDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgcGVha1N0cmVzcyA9IDA7XG4gIHByaXZhdGUgdHJpZ2dlcmVkU2Vpc21pYyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIHRyaWdnZXJlZFdhdGVyID0gZmFsc2U7XG4gIHByaXZhdGUgZmluaXNoZWRSZXN1bHQ6IFNpbXVsYXRpb25SZXN1bHQgfCBudWxsID0gbnVsbDtcblxuICBzdGFydChzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsIGJhcnJpZXJzOiBNYXA8QmFycmllcklkLCBCYXJyaWVyR3JhZGU+KTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpbyA9IHNjZW5hcmlvO1xuICAgIHRoaXMuYmFycmllcnMgPSBuZXcgTWFwKGJhcnJpZXJzKTtcbiAgICB0aGlzLnJ1bm5pbmcgPSB0cnVlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmVsYXBzZWRZZWFycyA9IDA7XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5wZWFrU3RyZXNzID0gMDtcbiAgICB0aGlzLnRyaWdnZXJlZFNlaXNtaWMuY2xlYXIoKTtcbiAgICB0aGlzLnRyaWdnZXJlZFdhdGVyID0gZmFsc2U7XG4gICAgdGhpcy5maW5pc2hlZFJlc3VsdCA9IG51bGw7XG4gIH1cblxuICBzdG9wKCk6IHZvaWQge1xuICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIGlzUnVubmluZygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5ydW5uaW5nO1xuICB9XG5cbiAgaXNQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkO1xuICB9XG5cbiAgZ2V0RWxhcHNlZFllYXJzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZWxhcHNlZFllYXJzO1xuICB9XG5cbiAgZ2V0SW50ZWdyaXR5KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZWdyaXR5O1xuICB9XG5cbiAgLyoqIExvZ2FyaXRobWljIG1hcHBpbmcgZnJvbSB0IGluIFswLDFdIHRvIHllYXJzIGluIFswLCAxMDBfMDAwXS4gKi9cbiAgc3RhdGljIHByb2dyZXNzVG9ZZWFycyh0OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gICAgaWYgKGNsYW1wZWQgPD0gMCkgcmV0dXJuIDA7XG4gICAgLy8gMTBeKDUgKiB0KSAtIDEgc2NhbGVkIHNvIHQ9MSAtPiAxMDAsMDAwXG4gICAgY29uc3QgcmF3ID0gKE1hdGgucG93KDEwLCA1ICogY2xhbXBlZCkgLSAxKSAvICgxMDAwMDAgLSAxKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChyYXcgKiAxMDAwMDApO1xuICB9XG5cbiAgLyoqIE5vcm1hbGl6ZWQgdmlzdWFsIHJhZGlhdGlvbiBwZXJjZW50YWdlICgxMDAlIGF0IHllYXIgMCAtPiB+MSUgYXQgeWVhciAxMDAsMDAwKS4gKi9cbiAgc3RhdGljIHJhZGlhdGlvbkF0WWVhcih5ZWFyczogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBpZiAoeWVhcnMgPD0gMCkgcmV0dXJuIDEwMDtcbiAgICAvLyBUd28tY29tcG9uZW50IGRlY2F5OiA3MiUgc2hvcnQtbGl2ZWQgKDMwLXlyIGhhbGYtbGlmZSkgKyAyOCUgbG9uZy1saXZlZCAoMjQsMTAwLXlyIGhhbGYtbGlmZSlcbiAgICBjb25zdCBzaG9ydExpdmVkID0gNzIgKiBNYXRoLnBvdygwLjUsIHllYXJzIC8gMzApO1xuICAgIGNvbnN0IGxvbmdMaXZlZCA9IDI4ICogTWF0aC5wb3coMC41LCB5ZWFycyAvIDI0MTAwKTtcbiAgICByZXR1cm4gTWF0aC5tYXgoMC44LCBNYXRoLm1pbigxMDAsIHNob3J0TGl2ZWQgKyBsb25nTGl2ZWQpKTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IFNpbVRpY2tPdXRwdXQge1xuICAgIGlmICghdGhpcy5ydW5uaW5nIHx8IHRoaXMuZmluaXNoZWRSZXN1bHQpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGVsYXBzZWRZZWFyczogdGhpcy5lbGFwc2VkWWVhcnMsXG4gICAgICAgIHByb2dyZXNzOiBNYXRoLm1pbigxLCB0aGlzLnNpbVRpbWUgLyBTSU1fRFVSQVRJT05fU0VDKSxcbiAgICAgICAgcmFkaWF0aW9uUGN0OiBWYXVsdFNpbXVsYXRpb24ucmFkaWF0aW9uQXRZZWFyKHRoaXMuZWxhcHNlZFllYXJzKSxcbiAgICAgICAgYmFycmllckludGVncml0eTogdGhpcy5pbnRlZ3JpdHksXG4gICAgICAgIHRlY3RvbmljU3RyZXNzTVBhOiAwLFxuICAgICAgICBncm91bmR3YXRlckFjdGl2ZTogZmFsc2UsXG4gICAgICAgIHNlaXNtaWNQdWxzZTogMCxcbiAgICAgICAgcGhhc2VMYWJlbDogJ1NUQU5EQlknLFxuICAgICAgICBwaGFzZURlc2M6ICdSZWFkeSB0byBydW4gMTAwLDAwMC15ZWFyIGdlb2xvZ2ljYWwgc2ltdWxhdGlvbi4nLFxuICAgICAgICBqdXN0VHJpZ2dlcmVkU2Vpc21pYzogZmFsc2UsXG4gICAgICAgIGp1c3RUcmlnZ2VyZWRXYXRlcjogZmFsc2UsXG4gICAgICAgIGZpbmlzaGVkOiBCb29sZWFuKHRoaXMuZmluaXNoZWRSZXN1bHQpLFxuICAgICAgICByZXN1bHQ6IHRoaXMuZmluaXNoZWRSZXN1bHQsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2ltVGltZSA9IE1hdGgubWluKFNJTV9EVVJBVElPTl9TRUMsIHRoaXMuc2ltVGltZSArIGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCB0ID0gdGhpcy5zaW1UaW1lIC8gU0lNX0RVUkFUSU9OX1NFQztcbiAgICB0aGlzLmVsYXBzZWRZZWFycyA9IFZhdWx0U2ltdWxhdGlvbi5wcm9ncmVzc1RvWWVhcnModCk7XG4gICAgY29uc3QgcmFkaWF0aW9uUGN0ID0gVmF1bHRTaW11bGF0aW9uLnJhZGlhdGlvbkF0WWVhcih0aGlzLmVsYXBzZWRZZWFycyk7XG5cbiAgICBjb25zdCBoYXNHbGFzcyA9IHRoaXMuYmFycmllcnMuaGFzKCdnbGFzcycpO1xuICAgIGNvbnN0IGNvcHBlckdyYWRlID0gdGhpcy5iYXJyaWVycy5nZXQoJ2NvcHBlcicpID8/IG51bGw7XG4gICAgY29uc3QgYmVudG9uaXRlR3JhZGUgPSB0aGlzLmJhcnJpZXJzLmdldCgnYmVudG9uaXRlJykgPz8gbnVsbDtcbiAgICBjb25zdCBncmFuaXRlR3JhZGUgPSB0aGlzLmJhcnJpZXJzLmdldCgnZ3Jhbml0ZScpID8/IG51bGw7XG5cbiAgICAvLyBJbW1lZGlhdGUgY2hlY2s6IG5vIHZpdHJpZmllZCBnbGFzcyB3YXN0ZSBsb2FkZWRcbiAgICBpZiAoIWhhc0dsYXNzICYmIHQgPj0gMC4wNSkge1xuICAgICAgcmV0dXJuIHRoaXMuZmFpbChcbiAgICAgICAgJ21pc3NpbmdfZ2xhc3MnLFxuICAgICAgICAnTm8gVml0cmlmaWVkIEdsYXNzIE1hdHJpeCBMb2FkZWQnLFxuICAgICAgICAnVGhlIGRlcG9zaXRpb24gc2hhZnQgaGFzIG5vIHZpdHJpZmllZCB3YXN0ZSBmb3JtIGluc2lkZSEgSW5zdGFsbCB0aGUgR2xhc3MgTWF0cml4IGZpcnN0IHNvIHJhZGlvYWN0aXZlIGlzb3RvcGVzIGFyZSBsb2NrZWQgaW50byBzb2xpZCBib3Jvc2lsaWNhdGUgZ2xhc3MuJyxcbiAgICAgICAgcmFkaWF0aW9uUGN0LFxuICAgICAgICAwXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEdyb3VuZHdhdGVyIGludHJ1c2lvbiBzdGFydHMgYWZ0ZXIgWWVhciAxMDAgKHQgPj0gMC4xNilcbiAgICBjb25zdCBncm91bmR3YXRlckFjdGl2ZSA9IHQgPj0gMC4xNjtcbiAgICBsZXQganVzdFRyaWdnZXJlZFdhdGVyID0gZmFsc2U7XG4gICAgaWYgKGdyb3VuZHdhdGVyQWN0aXZlICYmICF0aGlzLnRyaWdnZXJlZFdhdGVyKSB7XG4gICAgICB0aGlzLnRyaWdnZXJlZFdhdGVyID0gdHJ1ZTtcbiAgICAgIGp1c3RUcmlnZ2VyZWRXYXRlciA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBzZWlzbWljIHNob2Nrd2F2ZSBwdWxzZSBlbnZlbG9wZVxuICAgIGxldCBzZWlzbWljUHVsc2UgPSAwO1xuICAgIGxldCBqdXN0VHJpZ2dlcmVkU2Vpc21pYyA9IGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU0VJU01JQ19FVkVOVFNfVC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZXZUID0gU0VJU01JQ19FVkVOVFNfVFtpXTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh0IC0gZXZUKTtcbiAgICAgIGlmIChkaXN0IDwgMC4wODUpIHtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguY29zKChkaXN0IC8gMC4wODUpICogKE1hdGguUEkgKiAwLjUpKTtcbiAgICAgICAgc2Vpc21pY1B1bHNlID0gTWF0aC5tYXgoc2Vpc21pY1B1bHNlLCB3YXZlICogd2F2ZSk7XG4gICAgICB9XG4gICAgICBpZiAodCA+PSBldlQgLSAwLjAzICYmICF0aGlzLnRyaWdnZXJlZFNlaXNtaWMuaGFzKGkpKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlcmVkU2Vpc21pYy5hZGQoaSk7XG4gICAgICAgIGp1c3RUcmlnZ2VyZWRTZWlzbWljID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCZW50b25pdGUgY2xheSBzaG9jay1hYnNvcnB0aW9uIGZhY3RvciFcbiAgICAvLyBObyBiZW50b25pdGUgLT4gMTAwJSB0ZWN0b25pYyBzaGVhciBoaXRzIGNvcHBlciBjYXNrXG4gICAgLy8gU3RhbmRhcmQgYmVudG9uaXRlIC0+IGFic29yYnMgNTIlIG9mIHRlY3RvbmljIHNoZWFyXG4gICAgLy8gUmVpbmZvcmNlZCAoSGktU3dlbGwpIGJlbnRvbml0ZSAtPiBhYnNvcmJzIDc2JSBvZiB0ZWN0b25pYyBzaGVhclxuICAgIGNvbnN0IHNob2NrUGFzc1Rocm91Z2ggPVxuICAgICAgYmVudG9uaXRlR3JhZGUgPT09ICdyZWluZm9yY2VkJyA/IDAuMjQgOiBiZW50b25pdGVHcmFkZSA9PT0gJ3N0YW5kYXJkJyA/IDAuNDggOiAxLjA7XG5cbiAgICBjb25zdCBiYXNlU3RyZXNzID0gdGhpcy5zY2VuYXJpby5zZWlzbWljUGVha01QYSAqICgwLjEyICsgMC44OCAqIHNlaXNtaWNQdWxzZSk7XG4gICAgY29uc3QgZWZmZWN0aXZlU3RyZXNzID0gTWF0aC5yb3VuZChiYXNlU3RyZXNzICogc2hvY2tQYXNzVGhyb3VnaCk7XG4gICAgdGhpcy5wZWFrU3RyZXNzID0gTWF0aC5tYXgodGhpcy5wZWFrU3RyZXNzLCBlZmZlY3RpdmVTdHJlc3MpO1xuXG4gICAgLy8gQ2hlY2sgZmFpbHVyZSBjb25kaXRpb25zIHJlYWxpc3RpY2FsbHkgYWxvbmcgdGhlIDEwMCwwMDAteWVhciB0aW1lbGluZVxuICAgIC8vIDEuIEdyYW5pdGUgU2VhbCBtaXNzaW5nIC0+IHVwcGVyIHR1bm5lbCBzZWFsIGJyZWFjaCBhcm91bmQgWWVhciA1MDAgKHQgfiAwLjM2KVxuICAgIGlmICghZ3Jhbml0ZUdyYWRlICYmIHQgPj0gMC4zNikge1xuICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgyMCwgdGhpcy5pbnRlZ3JpdHkgLSA1NSk7XG4gICAgICByZXR1cm4gdGhpcy5mYWlsKFxuICAgICAgICAnc2VhbCcsXG4gICAgICAgICdVcHBlciBUdW5uZWwgU2VhbCBVbnBsdWdnZWQnLFxuICAgICAgICAnV2l0aG91dCB0aGUgR3Jhbml0ZSBCYWNrZmlsbCAmIFNlYWwgY2FwLCBncm91bmR3YXRlciBmbG9vZGVkIHN0cmFpZ2h0IGRvd24gdGhlIG9wZW4gZGVwb3NpdGlvbiBzaGFmdCBmcm9tIHRoZSB0dW5uZWwgYWJvdmUuJyxcbiAgICAgICAgcmFkaWF0aW9uUGN0LFxuICAgICAgICBlZmZlY3RpdmVTdHJlc3NcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMi4gU2Vpc21pYyBzaGVhciB0ZXN0IGZhaWx1cmUgd2hlbiBzaG9ja3dhdmUgcGVha3MgYW5kIGV4Y2VlZHMgdGVjdG9uaWMgbGltaXRcbiAgICBpZiAoc2Vpc21pY1B1bHNlID4gMC43MiAmJiBlZmZlY3RpdmVTdHJlc3MgPiB0aGlzLnNjZW5hcmlvLnRlY3RvbmljTGltaXRNUGEpIHtcbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMTIsIHRoaXMuaW50ZWdyaXR5IC0gNjgpO1xuICAgICAgY29uc3QgcmVhc29uID0gIWJlbnRvbml0ZUdyYWRlXG4gICAgICAgID8gJ0NvcHBlciBDYXNrIEZyYWN0dXJlZCBieSBTZWlzbWljIFNoZWFyISdcbiAgICAgICAgOiAnU3RhbmRhcmQgQmVudG9uaXRlIE92ZXJ3aGVsbWVkIGJ5IEZhdWx0IFNoZWFyISc7XG4gICAgICBjb25zdCBkZXRhaWwgPSAhYmVudG9uaXRlR3JhZGVcbiAgICAgICAgPyBgQXQgJHt0aGlzLmVsYXBzZWRZZWFycy50b0xvY2FsZVN0cmluZygpfSB5ZWFycywgYSAke3RoaXMuc2NlbmFyaW8uc2Vpc21pY1BlYWtNUGF9IE1QYSBlYXJ0aHF1YWtlIGhpdCB0aGUgcmlnaWQgY29wcGVyIGNhc2sgZGlyZWN0bHkgKCR7ZWZmZWN0aXZlU3RyZXNzfSBNUGEgPiAke3RoaXMuc2NlbmFyaW8udGVjdG9uaWNMaW1pdE1QYX0gTVBhIGxpbWl0KS4gQWRkIGEgQmVudG9uaXRlIENsYXkgQnVmZmVyIHRvIGN1c2hpb24gdGhlIHJvY2sgbW92ZW1lbnQhYFxuICAgICAgICA6IGBUaGlzIGFjdGl2ZSBmYXVsdCB6b25lIHJlYWNoZWQgJHt0aGlzLnNjZW5hcmlvLnNlaXNtaWNQZWFrTVBhfSBNUGEhIFN0YW5kYXJkIGJlbnRvbml0ZSBsZXQgJHtlZmZlY3RpdmVTdHJlc3N9IE1QYSB0aHJvdWdoLiBVcGdyYWRlIHRvIEhpLVN3ZWxsIEJlbnRvbml0ZSBDbGF5IHRvIGFic29yYiB0aGUgc2hlYXIgd2F2ZS5gO1xuICAgICAgcmV0dXJuIHRoaXMuZmFpbCgnc2Vpc21pYycsIHJlYXNvbiwgZGV0YWlsLCByYWRpYXRpb25QY3QsIGVmZmVjdGl2ZVN0cmVzcyk7XG4gICAgfVxuXG4gICAgLy8gMy4gR3JvdW5kd2F0ZXIgJiBzdWxmaWRlIGNvcnJvc2lvbiB0ZXN0XG4gICAgaWYgKGdyb3VuZHdhdGVyQWN0aXZlICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgbGV0IGNvcnJvc2lvblJhdGUgPSAwO1xuICAgICAgaWYgKCFjb3BwZXJHcmFkZSkge1xuICAgICAgICBjb3Jyb3Npb25SYXRlID0gMzQgKiB0aGlzLnNjZW5hcmlvLmdyb3VuZHdhdGVyRmxvdztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEJlbnRvbml0ZSBkcmFtYXRpY2FsbHkgc2xvd3Mgd2F0ZXIgY29udGFjdDsgY29wcGVyIHRoaWNrbmVzcyByZXNpc3RzIHN1bGZpZGUgY29ycm9zaW9uXG4gICAgICAgIGNvbnN0IHdhdGVyQmxvY2sgPVxuICAgICAgICAgIGJlbnRvbml0ZUdyYWRlID09PSAncmVpbmZvcmNlZCcgPyAwLjEyIDogYmVudG9uaXRlR3JhZGUgPT09ICdzdGFuZGFyZCcgPyAwLjQyIDogMS4wO1xuICAgICAgICBjb25zdCBjb3BwZXJSZXMgPSBjb3BwZXJHcmFkZSA9PT0gJ3JlaW5mb3JjZWQnID8gMC4xOCA6IDAuNjU7XG4gICAgICAgIGNvbnN0IGVmZmVjdGl2ZUNvcnJvc2lvbiA9IHRoaXMuc2NlbmFyaW8uc3VsZmlkZUNvcnJvc2lvbiAqIHdhdGVyQmxvY2sgKiBjb3BwZXJSZXM7XG4gICAgICAgIC8vIE9uIFNpdGUgMDMgKHN1bGZpZGVDb3Jyb3Npb24gMC44OCksIHN0YW5kYXJkIGNvcHBlciArIHN0YW5kYXJkIGJlbnRvbml0ZSA9IDAuODggKiAwLjQyICogMC42NSA9IDAuMjQgLT4gYnJlYWNoZXMhXG4gICAgICAgIC8vIFJlaW5mb3JjZWQgY29wcGVyICsgcmVpbmZvcmNlZCBiZW50b25pdGUgPSAwLjg4ICogMC4xMiAqIDAuMTggPSAwLjAxOSAtPiBzYWZlIVxuICAgICAgICBpZiAoZWZmZWN0aXZlQ29ycm9zaW9uID4gMC4xNikge1xuICAgICAgICAgIGNvcnJvc2lvblJhdGUgPSAoZWZmZWN0aXZlQ29ycm9zaW9uIC0gMC4xMCkgKiA2MjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBHZW50bGUgbWlub3Igd2VhciB0aGF0IHN0YXlzIHdlbGwgYWJvdmUgODglIGludGVncml0eVxuICAgICAgICAgIGNvcnJvc2lvblJhdGUgPSBlZmZlY3RpdmVDb3Jyb3Npb24gKiA2LjU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlZ3JpdHkgLSBjb3Jyb3Npb25SYXRlICogZHQpO1xuXG4gICAgICBpZiAodGhpcy5pbnRlZ3JpdHkgPCA0NSkge1xuICAgICAgICBjb25zdCByZWFzb24gPSAhY29wcGVyR3JhZGVcbiAgICAgICAgICA/ICdHcm91bmR3YXRlciBCcmVhY2hlZCBFeHBvc2VkIEdsYXNzIE1hdHJpeCEnXG4gICAgICAgICAgOiAnUHJlc3N1cml6ZWQgQnJpbmUgQ29ycm9kZWQgdGhlIENvcHBlciBDYXNrISc7XG4gICAgICAgIGNvbnN0IGRldGFpbCA9ICFjb3BwZXJHcmFkZVxuICAgICAgICAgID8gYFdpdGhvdXQgYW4gT3h5Z2VuLUZyZWUgQ29wcGVyIENhc2ssIGRlZXAgZ3JvdW5kd2F0ZXIgcmVhY2hlZCB0aGUgZ2xhc3MgY29yZSBhdCAke3RoaXMuZWxhcHNlZFllYXJzLnRvTG9jYWxlU3RyaW5nKCl9IHllYXJzLiBBbHdheXMgZW5jYXBzdWxhdGUgdml0cmlmaWVkIGdsYXNzIGluc2lkZSBjb3BwZXIhYFxuICAgICAgICAgIDogYEluIHRoaXMgaGlnaC1ncm91bmR3YXRlciBmcmFjdHVyZSB6b25lLCBtaW5lcmFsLXJpY2ggYnJpbmUgcGVuZXRyYXRlZCBwYXN0IHlvdXIgYmFycmllcnMgYXQgJHt0aGlzLmVsYXBzZWRZZWFycy50b0xvY2FsZVN0cmluZygpfSB5ZWFycy4gVXBncmFkZSB0byBhbiA4IGNtIFRoaWNrLVdhbGwgQ29wcGVyIENhc2sgYW5kIEhpLVN3ZWxsIEJlbnRvbml0ZSBDbGF5IWA7XG4gICAgICAgIHJldHVybiB0aGlzLmZhaWwoJ2NvcnJvc2lvbicsIHJlYXNvbiwgZGV0YWlsLCByYWRpYXRpb25QY3QsIGVmZmVjdGl2ZVN0cmVzcyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIGh1bWFuLWZyaWVuZGx5IHNpbXVsYXRpb24gcGhhc2UgZGVzY3JpcHRpb25cbiAgICBsZXQgcGhhc2VMYWJlbCA9ICdUSEVSTUFMICYgU0hPUlQtTElWRUQgREVDQVknO1xuICAgIGxldCBwaGFzZURlc2MgPSAnQ2VzaXVtLTEzNyAmIFN0cm9udGl1bS05MCBoZWF0IHBlYWtzLCB0aGVuIHJhcGlkbHkgZGVjYXlzIGJ5IDk5LjklIG92ZXIgMzAwIHllYXJzLic7XG4gICAgaWYgKHQgPj0gMC43Mikge1xuICAgICAgcGhhc2VMYWJlbCA9ICcxMDAsMDAwLVlFQVIgTE9ORy1URVJNIFNUQUJJTElUWSc7XG4gICAgICBwaGFzZURlc2MgPSAnTG9uZy1saXZlZCBhY3RpbmlkZXMgZGVjYXkgdG93YXJkIG5hdHVyYWwgdXJhbml1bSBvcmUgbGV2ZWxzIGluc2lkZSBzdGFibGUgZ3Jhbml0ZS4nO1xuICAgIH0gZWxzZSBpZiAoc2Vpc21pY1B1bHNlID4gMC4yNSkge1xuICAgICAgcGhhc2VMYWJlbCA9ICdURUNUT05JQyBTRUlTTUlDIFNIT0NLV0FWRSc7XG4gICAgICBwaGFzZURlc2MgPSBiZW50b25pdGVHcmFkZVxuICAgICAgICA/ICdCZW50b25pdGUgY2xheSBidWZmZXIgZmxleGVzIGxpa2UgYSBzaG9jayBhYnNvcmJlciwgZGFtcGVuaW5nIHNoZWFyIHN0cmVzcyEnXG4gICAgICAgIDogJ1dBUk5JTkc6IFNlaXNtaWMgc2hlYXIgd2F2ZSBzdHJpa2luZyByaWdpZCBjYW5pc3RlciBkaXJlY3RseSEnO1xuICAgIH0gZWxzZSBpZiAodCA+PSAwLjE2KSB7XG4gICAgICBwaGFzZUxhYmVsID0gJ0dST1VORFdBVEVSIElOVFJVU0lPTiBURVNUJztcbiAgICAgIHBoYXNlRGVzYyA9IGJlbnRvbml0ZUdyYWRlXG4gICAgICAgID8gJ0JlbnRvbml0ZSBjbGF5IHN3ZWxscyBvbiBjb250YWN0IHdpdGggZ3JvdW5kd2F0ZXIsIHNlYWxpbmcgZ3Jhbml0ZSBtaWNyby1mcmFjdHVyZXMuJ1xuICAgICAgICA6ICdHcm91bmR3YXRlciBzZWVwaW5nIGRpcmVjdGx5IGludG8gdGhlIGRlcG9zaXRpb24gc2hhZnQhJztcbiAgICB9XG5cbiAgICAvLyBTdWNjZXNzIGF0IDEwMCwwMDAgeWVhcnMhXG4gICAgaWYgKHQgPj0gMSkge1xuICAgICAgdGhpcy5ydW5uaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmZpbmlzaGVkUmVzdWx0ID0ge1xuICAgICAgICBjZXJ0aWZpZWQ6IHRydWUsXG4gICAgICAgIGZhaWxlZEF0WWVhcjogbnVsbCxcbiAgICAgICAgZmFpbHVyZVJlYXNvbjogbnVsbCxcbiAgICAgICAgZmFpbHVyZUNhdXNlOiBudWxsLFxuICAgICAgICBmaW5hbEludGVncml0eTogTWF0aC5yb3VuZCh0aGlzLmludGVncml0eSksXG4gICAgICAgIHBlYWtTdHJlc3NNUGE6IHRoaXMucGVha1N0cmVzcyxcbiAgICAgICAgZmluYWxSYWRpYXRpb25QY3Q6IE51bWJlcihyYWRpYXRpb25QY3QudG9GaXhlZCgxKSksXG4gICAgICB9O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZWxhcHNlZFllYXJzOiAxMDAwMDAsXG4gICAgICAgIHByb2dyZXNzOiAxLFxuICAgICAgICByYWRpYXRpb25QY3QsXG4gICAgICAgIGJhcnJpZXJJbnRlZ3JpdHk6IE1hdGgucm91bmQodGhpcy5pbnRlZ3JpdHkpLFxuICAgICAgICB0ZWN0b25pY1N0cmVzc01QYTogZWZmZWN0aXZlU3RyZXNzLFxuICAgICAgICBncm91bmR3YXRlckFjdGl2ZTogdHJ1ZSxcbiAgICAgICAgc2Vpc21pY1B1bHNlOiAwLFxuICAgICAgICBwaGFzZUxhYmVsOiAnQ0VSVElGSUVEIFx1MDBCNyAxMDAsMDAwIFlFQVJTJyxcbiAgICAgICAgcGhhc2VEZXNjOiAnQWxsIGJhcnJpZXJzIGhlbGQhIFJhZGlhdGlvbiBoYXMgZGVjYXllZCB0byBuYXR1cmFsIGdyYW5pdGUgb3JlIGJhY2tncm91bmQgbGV2ZWxzLicsXG4gICAgICAgIGp1c3RUcmlnZ2VyZWRTZWlzbWljLFxuICAgICAgICBqdXN0VHJpZ2dlcmVkV2F0ZXIsXG4gICAgICAgIGZpbmlzaGVkOiB0cnVlLFxuICAgICAgICByZXN1bHQ6IHRoaXMuZmluaXNoZWRSZXN1bHQsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBlbGFwc2VkWWVhcnM6IHRoaXMuZWxhcHNlZFllYXJzLFxuICAgICAgcHJvZ3Jlc3M6IHQsXG4gICAgICByYWRpYXRpb25QY3QsXG4gICAgICBiYXJyaWVySW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5KSxcbiAgICAgIHRlY3RvbmljU3RyZXNzTVBhOiBlZmZlY3RpdmVTdHJlc3MsXG4gICAgICBncm91bmR3YXRlckFjdGl2ZSxcbiAgICAgIHNlaXNtaWNQdWxzZSxcbiAgICAgIHBoYXNlTGFiZWwsXG4gICAgICBwaGFzZURlc2MsXG4gICAgICBqdXN0VHJpZ2dlcmVkU2Vpc21pYyxcbiAgICAgIGp1c3RUcmlnZ2VyZWRXYXRlcixcbiAgICAgIGZpbmlzaGVkOiBmYWxzZSxcbiAgICAgIHJlc3VsdDogbnVsbCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmYWlsKFxuICAgIGNhdXNlOiAnbWlzc2luZ19nbGFzcycgfCAnY29ycm9zaW9uJyB8ICdzZWlzbWljJyB8ICdzZWFsJyxcbiAgICByZWFzb246IHN0cmluZyxcbiAgICBkZXRhaWw6IHN0cmluZyxcbiAgICByYWRpYXRpb25QY3Q6IG51bWJlcixcbiAgICBzdHJlc3M6IG51bWJlclxuICApOiBTaW1UaWNrT3V0cHV0IHtcbiAgICB0aGlzLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZpbmlzaGVkUmVzdWx0ID0ge1xuICAgICAgY2VydGlmaWVkOiBmYWxzZSxcbiAgICAgIGZhaWxlZEF0WWVhcjogdGhpcy5lbGFwc2VkWWVhcnMsXG4gICAgICBmYWlsdXJlUmVhc29uOiBgJHtyZWFzb259IFx1MjAxNCAke2RldGFpbH1gLFxuICAgICAgZmFpbHVyZUNhdXNlOiBjYXVzZSxcbiAgICAgIGZpbmFsSW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5KSxcbiAgICAgIHBlYWtTdHJlc3NNUGE6IHRoaXMucGVha1N0cmVzcyxcbiAgICAgIGZpbmFsUmFkaWF0aW9uUGN0OiBOdW1iZXIocmFkaWF0aW9uUGN0LnRvRml4ZWQoMSkpLFxuICAgIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIGVsYXBzZWRZZWFyczogdGhpcy5lbGFwc2VkWWVhcnMsXG4gICAgICBwcm9ncmVzczogTWF0aC5taW4oMSwgdGhpcy5zaW1UaW1lIC8gU0lNX0RVUkFUSU9OX1NFQyksXG4gICAgICByYWRpYXRpb25QY3QsXG4gICAgICBiYXJyaWVySW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5KSxcbiAgICAgIHRlY3RvbmljU3RyZXNzTVBhOiBzdHJlc3MsXG4gICAgICBncm91bmR3YXRlckFjdGl2ZTogdGhpcy50cmlnZ2VyZWRXYXRlcixcbiAgICAgIHNlaXNtaWNQdWxzZTogY2F1c2UgPT09ICdzZWlzbWljJyA/IDEgOiAwLFxuICAgICAgcGhhc2VMYWJlbDogJ0JBUlJJRVIgQlJFQUNIIERFVEVDVEVEJyxcbiAgICAgIHBoYXNlRGVzYzogcmVhc29uLFxuICAgICAganVzdFRyaWdnZXJlZFNlaXNtaWM6IGZhbHNlLFxuICAgICAganVzdFRyaWdnZXJlZFdhdGVyOiBmYWxzZSxcbiAgICAgIGZpbmlzaGVkOiB0cnVlLFxuICAgICAgcmVzdWx0OiB0aGlzLmZpbmlzaGVkUmVzdWx0LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQkFSUklFUl9TUEVDUywgQ09OQ0VQVFMsIElTT1RPUEVfU1RBR0VTLCBTQ0VOQVJJT1MgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBCYXJyaWVyR3JhZGUsIEJhcnJpZXJJZCwgQ2FtZXJhUHJlc2V0LCBDb25jZXB0SW5mbywgU2NlbmFyaW9Db25maWcsIFNpbXVsYXRpb25SZXN1bHQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUV2ZW50cyB7XG4gIHN0YXJ0OiAoKSA9PiB2b2lkO1xuICBzZWxlY3RTaXRlOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgc2VsZWN0QmFycmllcjogKGlkOiBCYXJyaWVySWQpID0+IHZvaWQ7XG4gIHNldEdyYWRlOiAoaWQ6IEJhcnJpZXJJZCwgZ3JhZGU6IEJhcnJpZXJHcmFkZSkgPT4gdm9pZDtcbiAgcmVzZXRWYXVsdDogKCkgPT4gdm9pZDtcbiAgcnVuU2ltOiAoKSA9PiB2b2lkO1xuICB0b2dnbGVTaW1QYXVzZTogKCkgPT4gdm9pZDtcbiAgc3RvcFNpbTogKCkgPT4gdm9pZDtcbiAgY3ljbGVDYW1lcmE6ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG5leHRTaXRlOiAoKSA9PiB2b2lkO1xuICB1aUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFVJRXZlbnRzPiB7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBodWRTaXRlRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNpdGUtZGVwdGgnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU2l0ZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNpdGUtbmFtZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzaXRlVGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpdGUtdGFicycpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IHZhbFllYXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC15ZWFycycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJZZWFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXIteWVhcnMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsUmFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yYWQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyUmFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yYWQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsSW50ZWdyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1pbnRlZ3JpdHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFySW50ZWdyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1pbnRlZ3JpdHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsU3RyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zdHJlc3MnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyU3RyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1zdHJlc3MnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBidG5DYW1lcmEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbWVyYScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bklzb3RvcGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pc290b3BlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IG1lbnRvckJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW50b3ItYmFyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG1lbnRvclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWVudG9yLXRleHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTWVudG9ySGlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudG9yLWhpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGVuZ2luZWVyaW5nRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmdpbmVlcmluZy1kb2NrJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhcnJpZXJHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhcnJpZXItZ3JpZCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJ1ZGdldCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5DbGVhclZhdWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhci12YXVsdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blJ1blNpbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcnVuLXNpbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc2ltQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWNvbnRyb2xzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHNpbVBoYXNlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLXBoYXNlLWxhYmVsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHNpbVBoYXNlRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW0tcGhhc2UtZGVzYycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TaW1QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2ltLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU2ltU3RvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2ltLXN0b3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdEZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1mYWN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgaXNvdG9wZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzb3RvcGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaXNvU3RlcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaXNvLXN0ZXBzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGlzb1Nob3J0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzby1zaG9ydC12YWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaXNvU2hvcnRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaXNvLXNob3J0LWJhcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBpc29Mb25nVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzby1sb25nLXZhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBpc29Mb25nQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzby1sb25nLWJhcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBpc29Ub3RhbFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpc28tdG90YWwtdmFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGlzb1RvdGFsQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzby10b3RhbC1iYXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaXNvRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzby1kZXRhaWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuSXNvQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWlzby1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgcmVzdWx0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHJlc3VsdEV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWV5ZWJyb3cnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHJlc3VsdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWJvZHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcmVzdWx0RGlhZ25vc3RpYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtZGlhZ25vc3RpYycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5SZXN1bHRJc290b3BlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LWlzb3RvcGVzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVzdWx0UmV2aXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtcmV2aXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVzdWx0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1lbnRvckRpc21pc3NlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZUlzb0lkeCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmJ1aWxkU3RhdGljTW9kYWxzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGljTW9kYWxzKCk6IHZvaWQge1xuICAgIC8vIEJ1aWxkIElzb3RvcGUgVGltZWxpbmUgYnV0dG9uc1xuICAgIHRoaXMuaXNvU3RlcHMuaW5uZXJIVE1MID0gJyc7XG4gICAgSVNPVE9QRV9TVEFHRVMuZm9yRWFjaCgoc3RhZ2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RpbWVsaW5lLXN0ZXAtYnRuJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHN0YWdlLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgICAgdGhpcy5zZWxlY3RJc290b3BlU3RhZ2UoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5pc29TdGVwcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICAgIHRoaXMuc2VsZWN0SXNvdG9wZVN0YWdlKDApO1xuXG4gICAgLy8gQnVpbGQgR2xvc3NhcnkgbGlzdFxuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY29uY2VwdCBvZiBPYmplY3QudmFsdWVzKENPTkNFUFRTKSkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtjb25jZXB0LnRpdGxlfTwvaDQ+PHA+JHtjb25jZXB0LmJvZHl9PC9wPmA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuZW1pdCgnc3RhcnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2FtZXJhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ2N5Y2xlQ2FtZXJhJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bklzb3RvcGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5Jc290b3BlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndG9nZ2xlTXV0ZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NZW50b3JIaWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLm1lbnRvckRpc21pc3NlZCA9IHRydWU7XG4gICAgICB0aGlzLm1lbnRvckJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xlYXJWYXVsdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdyZXNldFZhdWx0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJ1blNpbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdydW5TaW0nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2ltUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgndG9nZ2xlU2ltUGF1c2UnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2ltU3RvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdzdG9wU2ltJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bklzb0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmlzb3RvcGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN1bHRJc290b3Blcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3Blbklzb3RvcGVNb2RhbCg0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdWx0UmV2aXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbWl0KCdzdG9wU2ltJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVtaXQoJ25leHRTaXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC5kYXRhc2V0LmdhdGUgPSAncmVhZHknO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnRW50ZXIgUmVwb3NpdG9yeSc7XG4gIH1cblxuICBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhbXV0ZWQpO1xuICB9XG5cbiAgc2V0Q2FtZXJhTGFiZWwocHJlc2V0OiBDYW1lcmFQcmVzZXQpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbHM6IFJlY29yZDxDYW1lcmFQcmVzZXQsIHN0cmluZz4gPSB7XG4gICAgICBjdXRhd2F5OiAnVmlldzogQ3V0YXdheScsXG4gICAgICB0dW5uZWw6ICdWaWV3OiBUdW5uZWwgRlAnLFxuICAgICAgY2xvc2V1cDogJ1ZpZXc6IENsb3NlLVVwJyxcbiAgICB9O1xuICAgIHRoaXMuYnRuQ2FtZXJhLnRleHRDb250ZW50ID0gbGFiZWxzW3ByZXNldF07XG4gIH1cblxuICBzZXRNZW50b3JNZXNzYWdlKHRleHQ6IHN0cmluZywgZm9yY2VTaG93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoZm9yY2VTaG93KSB0aGlzLm1lbnRvckRpc21pc3NlZCA9IGZhbHNlO1xuICAgIHRoaXMubWVudG9yVGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgaWYgKCF0aGlzLm1lbnRvckRpc21pc3NlZCkge1xuICAgICAgdGhpcy5tZW50b3JCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyU2NlbmFyaW9IZWFkZXIoc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLCBjZXJ0aWZpZWRTaXRlczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNpdGVEZXB0aC50ZXh0Q29udGVudCA9IHNjZW5hcmlvLmRlcHRoTGFiZWw7XG4gICAgdGhpcy5odWRTaXRlTmFtZS50ZXh0Q29udGVudCA9IGAke3NjZW5hcmlvLmNvZGV9OiAke3NjZW5hcmlvLm5hbWV9YDtcblxuICAgIHRoaXMuc2l0ZVRhYnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBTQ0VOQVJJT1MuZm9yRWFjaCgoc2MsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3NpdGUtdGFiJztcbiAgICAgIGlmIChpZHggPT09IHNjZW5hcmlvLmluZGV4KSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoY2VydGlmaWVkU2l0ZXMuaW5jbHVkZXMoc2MuaWQpKSBidG4uY2xhc3NMaXN0LmFkZCgnY2VydGlmaWVkJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBzYy5jb2RlO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWxlY3RTaXRlJywgaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zaXRlVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICByZW5kZXJCYXJyaWVyRG9jayhcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWcsXG4gICAgaW5zdGFsbGVkOiBNYXA8QmFycmllcklkLCBCYXJyaWVyR3JhZGU+LFxuICAgIHNlbGVjdGVkQmFycmllcjogQmFycmllcklkIHwgbnVsbCxcbiAgICB1c2VkQnVkZ2V0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy52YWxCdWRnZXQudGV4dENvbnRlbnQgPSBgJHt1c2VkQnVkZ2V0fSAvICR7c2NlbmFyaW8uYnVkZ2V0fSBwdHNgO1xuICAgIHRoaXMudmFsQnVkZ2V0LnN0eWxlLmNvbG9yID0gdXNlZEJ1ZGdldCA+IHNjZW5hcmlvLmJ1ZGdldCA/ICcjZjg3MTcxJyA6ICcjZmJiZjI0JztcblxuICAgIHRoaXMuYmFycmllckdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzcGVjIG9mIEJBUlJJRVJfU1BFQ1MpIHtcbiAgICAgIGNvbnN0IGdyYWRlID0gaW5zdGFsbGVkLmdldChzcGVjLmlkKTtcbiAgICAgIGNvbnN0IGlzSW5zdGFsbGVkID0gQm9vbGVhbihncmFkZSk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdiYXJyaWVyLWNhcmQnO1xuICAgICAgaWYgKGlzSW5zdGFsbGVkKSBjYXJkLmNsYXNzTGlzdC5hZGQoJ2luc3RhbGxlZCcpO1xuICAgICAgaWYgKHNlbGVjdGVkQmFycmllciA9PT0gc3BlYy5pZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gaXNJbnN0YWxsZWRcbiAgICAgICAgPyBncmFkZSA9PT0gJ3JlaW5mb3JjZWQnXG4gICAgICAgICAgPyBgXHUyNzEzICR7c3BlYy5yZWluZm9yY2VkTGFiZWx9YFxuICAgICAgICAgIDogYFx1MjcxMyAke3NwZWMuc3RhbmRhcmRMYWJlbH1gXG4gICAgICAgIDogYFRhcCB0byBpbnN0YWxsICgke3NwZWMuc3RhbmRhcmRDb3N0fXB0KWA7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFycmllci10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhcnJpZXItc3dhdGNoXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7c3BlYy5zd2F0Y2h9XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFycmllci10aXRsZVwiPiR7c3BlYy5zaG9ydE5hbWV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJhcnJpZXItc3RhdHVzXCI+JHtzdGF0dXNUZXh0fTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWxlY3RCYXJyaWVyJywgc3BlYy5pZCk7XG4gICAgICB9KTtcblxuICAgICAgaWYgKHNjZW5hcmlvLmFsbG93UmVpbmZvcmNlZCAmJiBpc0luc3RhbGxlZCkge1xuICAgICAgICBjb25zdCBncmFkZVJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBncmFkZVJvdy5jbGFzc05hbWUgPSAnZ3JhZGUtcm93JztcblxuICAgICAgICBjb25zdCBzdGRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgc3RkQnRuLmNsYXNzTmFtZSA9IGBncmFkZS1waWxsICR7Z3JhZGUgPT09ICdzdGFuZGFyZCcgPyAnYWN0aXZlJyA6ICcnfWA7XG4gICAgICAgIHN0ZEJ0bi50ZXh0Q29udGVudCA9IGBTdGQgKCR7c3BlYy5zdGFuZGFyZENvc3R9KWA7XG4gICAgICAgIHN0ZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NldEdyYWRlJywgc3BlYy5pZCwgJ3N0YW5kYXJkJyk7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IHJlaW5mQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHJlaW5mQnRuLmNsYXNzTmFtZSA9IGBncmFkZS1waWxsICR7Z3JhZGUgPT09ICdyZWluZm9yY2VkJyA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgcmVpbmZCdG4udGV4dENvbnRlbnQgPSBgUHJvICgke3NwZWMucmVpbmZvcmNlZENvc3R9KWA7XG4gICAgICAgIHJlaW5mQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgIHRoaXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2V0R3JhZGUnLCBzcGVjLmlkLCAncmVpbmZvcmNlZCcpO1xuICAgICAgICB9KTtcblxuICAgICAgICBncmFkZVJvdy5hcHBlbmRDaGlsZChzdGRCdG4pO1xuICAgICAgICBncmFkZVJvdy5hcHBlbmRDaGlsZChyZWluZkJ0bik7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoZ3JhZGVSb3cpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmJhcnJpZXJHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuYnRuUnVuU2ltLmRpc2FibGVkID0gaW5zdGFsbGVkLnNpemUgPT09IDAgfHwgdXNlZEJ1ZGdldCA+IHNjZW5hcmlvLmJ1ZGdldDtcbiAgfVxuXG4gIHNldFNpbXVsYXRpb25Nb2RlKGFjdGl2ZTogYm9vbGVhbiwgcGF1c2VkID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmVuZ2luZWVyaW5nRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBhY3RpdmUpO1xuICAgIHRoaXMuc2ltQ29udHJvbHMuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWFjdGl2ZSk7XG4gICAgdGhpcy5idG5TaW1QYXVzZS50ZXh0Q29udGVudCA9IHBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLm1lbnRvckJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLm1lbnRvckRpc21pc3NlZCkge1xuICAgICAgdGhpcy5tZW50b3JCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlVGVsZW1ldHJ5KHBhcmFtczoge1xuICAgIGVsYXBzZWRZZWFyczogbnVtYmVyO1xuICAgIHByb2dyZXNzOiBudW1iZXI7XG4gICAgcmFkaWF0aW9uUGN0OiBudW1iZXI7XG4gICAgYmFycmllckludGVncml0eTogbnVtYmVyO1xuICAgIHRlY3RvbmljU3RyZXNzTVBhOiBudW1iZXI7XG4gICAgc3RyZXNzTGltaXRNUGE6IG51bWJlcjtcbiAgICBwaGFzZUxhYmVsPzogc3RyaW5nO1xuICAgIHBoYXNlRGVzYz86IHN0cmluZztcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMudmFsWWVhcnMudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuZWxhcHNlZFllYXJzLnRvTG9jYWxlU3RyaW5nKCl9IHlyc2A7XG4gICAgdGhpcy5iYXJZZWFycy5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocGFyYW1zLnByb2dyZXNzICogMTAwKX0lYDtcblxuICAgIHRoaXMudmFsUmFkLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLnJhZGlhdGlvblBjdC50b0ZpeGVkKHBhcmFtcy5yYWRpYXRpb25QY3QgPCAxMCA/IDEgOiAwKX0lYDtcbiAgICB0aGlzLmJhclJhZC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5tYXgoMiwgcGFyYW1zLnJhZGlhdGlvblBjdCkpfSVgO1xuICAgIHRoaXMuYmFyUmFkLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgcGFyYW1zLnJhZGlhdGlvblBjdCA+IDQwID8gJyNmYmJmMjQnIDogcGFyYW1zLnJhZGlhdGlvblBjdCA+IDEwID8gJyMzOGJkZjgnIDogJyMzNGQzOTknO1xuXG4gICAgdGhpcy52YWxJbnRlZ3JpdHkudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHBhcmFtcy5iYXJyaWVySW50ZWdyaXR5KX0lYDtcbiAgICB0aGlzLmJhckludGVncml0eS5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGFyYW1zLmJhcnJpZXJJbnRlZ3JpdHkpKX0lYDtcbiAgICB0aGlzLmJhckludGVncml0eS5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHBhcmFtcy5iYXJyaWVySW50ZWdyaXR5ID49IDcwID8gJyMzNGQzOTknIDogcGFyYW1zLmJhcnJpZXJJbnRlZ3JpdHkgPj0gNDUgPyAnI2ZiYmYyNCcgOiAnI2Y4NzE3MSc7XG5cbiAgICB0aGlzLnZhbFN0cmVzcy50ZXh0Q29udGVudCA9IGAke3BhcmFtcy50ZWN0b25pY1N0cmVzc01QYX0gTVBhYDtcbiAgICBjb25zdCBzdHJlc3NQY3QgPSBNYXRoLm1pbigxMDAsIChwYXJhbXMudGVjdG9uaWNTdHJlc3NNUGEgLyBNYXRoLm1heCgxLCBwYXJhbXMuc3RyZXNzTGltaXRNUGEpKSAqIDEwMCk7XG4gICAgdGhpcy5iYXJTdHJlc3Muc3R5bGUud2lkdGggPSBgJHtzdHJlc3NQY3R9JWA7XG4gICAgdGhpcy5iYXJTdHJlc3Muc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBwYXJhbXMudGVjdG9uaWNTdHJlc3NNUGEgPiBwYXJhbXMuc3RyZXNzTGltaXRNUGFcbiAgICAgICAgPyAnI2Y4NzE3MSdcbiAgICAgICAgOiBwYXJhbXMudGVjdG9uaWNTdHJlc3NNUGEgPiBwYXJhbXMuc3RyZXNzTGltaXRNUGEgKiAwLjcyXG4gICAgICAgICAgPyAnI2ZiYmYyNCdcbiAgICAgICAgICA6ICcjMzhiZGY4JztcblxuICAgIGlmIChwYXJhbXMucGhhc2VMYWJlbCkgdGhpcy5zaW1QaGFzZUxhYmVsLnRleHRDb250ZW50ID0gcGFyYW1zLnBoYXNlTGFiZWw7XG4gICAgaWYgKHBhcmFtcy5waGFzZURlc2MpIHRoaXMuc2ltUGhhc2VEZXNjLnRleHRDb250ZW50ID0gcGFyYW1zLnBoYXNlRGVzYztcbiAgfVxuXG4gIHNob3dDb25jZXB0Q2FyZChjb25jZXB0OiBDb25jZXB0SW5mbyk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdEV5ZWJyb3cudGV4dENvbnRlbnQgPSBjb25jZXB0LmV5ZWJyb3c7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjb25jZXB0LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjb25jZXB0LmJvZHk7XG4gICAgdGhpcy5jb25jZXB0RmFjdC50ZXh0Q29udGVudCA9IGNvbmNlcHQuZmFjdDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIG9wZW5Jc290b3BlTW9kYWwoc3RhZ2VJZHg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHN0YWdlSWR4ID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5zZWxlY3RJc290b3BlU3RhZ2Uoc3RhZ2VJZHgpO1xuICAgIH1cbiAgICB0aGlzLmlzb3RvcGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0SXNvdG9wZVN0YWdlKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVJc29JZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihJU09UT1BFX1NUQUdFUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICBjb25zdCBzdGFnZSA9IElTT1RPUEVfU1RBR0VTW3RoaXMuYWN0aXZlSXNvSWR4XTtcbiAgICBjb25zdCBidXR0b25zID0gdGhpcy5pc29TdGVwcy5xdWVyeVNlbGVjdG9yQWxsKCcudGltZWxpbmUtc3RlcC1idG4nKTtcbiAgICBidXR0b25zLmZvckVhY2goKGIsIGkpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaSA9PT0gdGhpcy5hY3RpdmVJc29JZHgpKTtcblxuICAgIHRoaXMuaXNvU2hvcnRWYWwudGV4dENvbnRlbnQgPSBgJHtzdGFnZS5zaG9ydExpdmVkUGN0fSVgO1xuICAgIHRoaXMuaXNvU2hvcnRCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heChzdGFnZS5zaG9ydExpdmVkUGN0LCBzdGFnZS5zaG9ydExpdmVkUGN0ID4gMCA/IDEgOiAwKX0lYDtcbiAgICB0aGlzLmlzb0xvbmdWYWwudGV4dENvbnRlbnQgPSBgJHtzdGFnZS5sb25nTGl2ZWRQY3R9JWA7XG4gICAgdGhpcy5pc29Mb25nQmFyLnN0eWxlLndpZHRoID0gYCR7c3RhZ2UubG9uZ0xpdmVkUGN0fSVgO1xuICAgIHRoaXMuaXNvVG90YWxWYWwudGV4dENvbnRlbnQgPSBzdGFnZS5oYXphcmRSYXRpb1RleHQ7XG4gICAgdGhpcy5pc29Ub3RhbEJhci5zdHlsZS53aWR0aCA9IGAke3N0YWdlLmhhemFyZEJhclBjdH0lYDtcbiAgICB0aGlzLmlzb0RldGFpbC50ZXh0Q29udGVudCA9IHN0YWdlLmRldGFpbDtcbiAgfVxuXG4gIHNob3dSZXN1bHRNb2RhbChyZXN1bHQ6IFNpbXVsYXRpb25SZXN1bHQsIHNjZW5hcmlvOiBTY2VuYXJpb0NvbmZpZywgaGFzTmV4dFNpdGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAocmVzdWx0LmNlcnRpZmllZCkge1xuICAgICAgdGhpcy5yZXN1bHRFeWVicm93LnRleHRDb250ZW50ID0gYCR7c2NlbmFyaW8uY29kZX0gXHUwMEI3IENFUlRJRklFRGA7XG4gICAgICB0aGlzLnJlc3VsdEV5ZWJyb3cuc3R5bGUuY29sb3IgPSAnIzM0ZDM5OSc7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gJzEwMCwwMDAtWWVhciBWYXVsdCBDZXJ0aWZpZWQhJztcbiAgICAgIHRoaXMucmVzdWx0Qm9keS50ZXh0Q29udGVudCA9IGBPdXRzdGFuZGluZyBlbmdpbmVlcmluZyEgWW91ciBtdWx0aS1iYXJyaWVyIHZhdWx0IGluICR7c2NlbmFyaW8ubmFtZX0gd2l0aHN0b29kIDEwMCwwMDAgeWVhcnMgb2YgZ3JvdW5kd2F0ZXIgcHJlc3N1cmUgYW5kIHNlaXNtaWMgd2F2ZXMgd2l0aCAke3Jlc3VsdC5maW5hbEludGVncml0eX0lIGJhcnJpZXIgaW50ZWdyaXR5LiBSYWRpYXRpb24gZGVjYXllZCB0byBuYXR1cmFsIHVyYW5pdW0gb3JlIGxldmVscyAoJHtyZXN1bHQuZmluYWxSYWRpYXRpb25QY3R9JSkuYDtcbiAgICAgIHRoaXMucmVzdWx0RGlhZ25vc3RpYy50ZXh0Q29udGVudCA9IGBQZWFrIFN0cmVzcyBvbiBDb3BwZXIgQ2FzazogJHtyZXN1bHQucGVha1N0cmVzc01QYX0gTVBhIChMaW1pdDogJHtzY2VuYXJpby50ZWN0b25pY0xpbWl0TVBhfSBNUGEpIFx1MDBCNyAke3NjZW5hcmlvLmVuZ2luZWVyaW5nVGlwfWA7XG4gICAgICB0aGlzLmJ0blJlc3VsdE5leHQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc05leHRTaXRlKTtcbiAgICAgIHRoaXMuYnRuUmVzdWx0TmV4dC50ZXh0Q29udGVudCA9IGhhc05leHRTaXRlID8gJ05leHQgR2VvbG9naWNhbCBTaXRlJyA6ICdBbGwgU2l0ZXMgQ2VydGlmaWVkISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVzdWx0RXllYnJvdy50ZXh0Q29udGVudCA9IGBCUkVBQ0ggQVQgWUVBUiAkeyhyZXN1bHQuZmFpbGVkQXRZZWFyID8/IDApLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICAgIHRoaXMucmVzdWx0RXllYnJvdy5zdHlsZS5jb2xvciA9ICcjZjg3MTcxJztcbiAgICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSAnQ29udGFpbm1lbnQgVGVzdCBGYWlsZWQnO1xuICAgICAgdGhpcy5yZXN1bHRCb2R5LnRleHRDb250ZW50ID0gcmVzdWx0LmZhaWx1cmVSZWFzb24gPz8gJ0EgYmFycmllciBmYWlsZWQgZHVyaW5nIHRoZSAxMDAsMDAwLXllYXIgZ2VvbG9naWNhbCBzdHJlc3MgdGVzdC4nO1xuICAgICAgdGhpcy5yZXN1bHREaWFnbm9zdGljLnRleHRDb250ZW50ID0gYEVuZ2luZWVyaW5nIEhpbnQ6ICR7c2NlbmFyaW8uZW5naW5lZXJpbmdUaXB9YDtcbiAgICAgIHRoaXMuYnRuUmVzdWx0TmV4dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBSb29tRW52aXJvbm1lbnQgfSBmcm9tICd0aHJlZS9hZGRvbnMvZW52aXJvbm1lbnRzL1Jvb21FbnZpcm9ubWVudC5qcyc7XG5pbXBvcnQgdHlwZSB7IEJhcnJpZXJHcmFkZSwgQmFycmllcklkLCBDYW1lcmFQcmVzZXQgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIEJhcnJpZXJNZXNoU2xvdCB7XG4gIGdyb3VwOiBUSFJFRS5Hcm91cDtcbiAgdGFyZ2V0WTogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgYW5pbVQ6IG51bWJlcjtcbiAgaW5zdGFsbGVkOiBib29sZWFuO1xuICBncmFkZTogQmFycmllckdyYWRlO1xuICBtYXRlcmlhbHM6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsW107XG59XG5cbmV4cG9ydCBjbGFzcyBWYXVsdFNjZW5lIHtcbiAgcmVhZG9ubHkgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHJlYWRvbmx5IHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcmVhZG9ubHkgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcmVhZG9ubHkgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHJlYWRvbmx5IHBvaW50ZXIgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuXG4gIHByaXZhdGUgYmVkcm9ja0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgYmFycmllcnMgPSBuZXcgTWFwPEJhcnJpZXJJZCwgQmFycmllck1lc2hTbG90PigpO1xuICBwcml2YXRlIHNoYWZ0SGl0TWVzaCE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgaGlnaGxpZ2h0UmluZyE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgc2Vpc21pY1JpbmchOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGJyZWFjaFJpbmchOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIHdhdGVyUGFydGljbGVzITogVEhSRUUuUG9pbnRzO1xuICBwcml2YXRlIHdhdGVyQmFzZVBvc2l0aW9ucyE6IEZsb2F0MzJBcnJheTtcbiAgcHJpdmF0ZSBkdXN0UGFydGljbGVzITogVEhSRUUuUG9pbnRzO1xuICBwcml2YXRlIGR1c3RWZWxvY2l0aWVzITogRmxvYXQzMkFycmF5O1xuICBwcml2YXRlIGR1c3RMaWZlID0gMDtcblxuICBwcml2YXRlIGdsYXNzR2xvd01hdGVyaWFsczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWxbXSA9IFtdO1xuICBwcml2YXRlIGNvcHBlck1hdGVyaWFsczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWxbXSA9IFtdO1xuICBwcml2YXRlIGJlbnRvbml0ZU1hdGVyaWFsczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWxbXSA9IFtdO1xuXG4gIHByaXZhdGUgY3VycmVudFByZXNldDogQ2FtZXJhUHJlc2V0ID0gJ2N1dGF3YXknO1xuICBwcml2YXRlIGNhbWVyYVRhcmdldFBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDAuNCwgNS4yLCAxMS40KTtcbiAgcHJpdmF0ZSBjYW1lcmFUYXJnZXRMb29rID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMy42LCAtMC41KTtcbiAgcHJpdmF0ZSB0cmFuc2l0aW9uaW5nQ2FtZXJhID0gZmFsc2U7XG4gIHByaXZhdGUgdGl0bGVPcmJpdCA9IHRydWU7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHdhdGVyRmxvd1N0cmVuZ3RoID0gMDtcbiAgcHJpdmF0ZSBzZWlzbWljV2F2ZVN0cmVuZ3RoID0gMDtcbiAgcHJpdmF0ZSByYWRpYXRpb25MZXZlbCA9IDEuMDtcbiAgcHJpdmF0ZSBicmVhY2hlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUga2V5c0hlbGQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBvblNoYWZ0Q2xpY2tDYWxsYmFjazogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlckRvd25Qb3MgPSB7IHg6IDAsIHk6IDAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjE1O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFRIUkVFLlNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKDB4MGMxNjIyKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKDB4MGMxNjIyLCAwLjAyMik7XG5cbiAgICBjb25zdCBwbXJlbSA9IG5ldyBUSFJFRS5QTVJFTUdlbmVyYXRvcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50ID0gcG1yZW0uZnJvbVNjZW5lKG5ldyBSb29tRW52aXJvbm1lbnQoKSwgMC4wNCkudGV4dHVyZTtcbiAgICBwbXJlbS5kaXNwb3NlKCk7XG5cbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0NCwgdyAvIE1hdGgubWF4KDEsIGgpLCAwLjEsIDEwMCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weSh0aGlzLmNhbWVyYVRhcmdldFBvcyk7XG5cbiAgICB0aGlzLmNvbnRyb2xzID0gbmV3IE9yYml0Q29udHJvbHModGhpcy5jYW1lcmEsIGNhbnZhcyk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA3O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmNvcHkodGhpcy5jYW1lcmFUYXJnZXRMb29rKTtcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gNC4yO1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAxNy41O1xuICAgIHRoaXMuY29udHJvbHMubWluUG9sYXJBbmdsZSA9IDAuMzU7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gTWF0aC5QSSAqIDAuNjI7XG4gICAgdGhpcy5jb250cm9scy5taW5BemltdXRoQW5nbGUgPSAtTWF0aC5QSSAqIDAuNDg7XG4gICAgdGhpcy5jb250cm9scy5tYXhBemltdXRoQW5nbGUgPSBNYXRoLlBJICogMC40ODtcblxuICAgIHRoaXMuc2V0dXBMaWdodHMoKTtcbiAgICB0aGlzLnNldHVwQmFja2Ryb3BTdHJhdGEoKTtcbiAgICB0aGlzLnNldHVwSW50ZXJhY3RpdmVIZWxwZXJzKCk7XG4gICAgdGhpcy5zZXR1cFBhcnRpY2xlcygpO1xuICAgIHRoaXMuYmluZElucHV0KCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBMaWdodHMoKTogdm9pZCB7XG4gICAgLy8gSGlnaCBjYXZlcm4gZmlsbCBzbyBkZWVwIGJlZHJvY2sgY3V0YXdheSBpcyBjcmlzcCBhbmQgYnJpZ2h0bHkgcmVhZGFibGVcbiAgICBjb25zdCBoZW1pID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgweGNmZThmZiwgMHgzYjQ4NTgsIDEuNTUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGhlbWkpO1xuXG4gICAgY29uc3Qga2V5RGlyID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmY0ZTIsIDIuNCk7XG4gICAga2V5RGlyLnBvc2l0aW9uLnNldCg3LjUsIDEzLCAxMCk7XG4gICAga2V5RGlyLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGtleURpci5zaGFkb3cubWFwU2l6ZS5zZXQoMTAyNCwgMTAyNCk7XG4gICAga2V5RGlyLnNoYWRvdy5jYW1lcmEubGVmdCA9IC05O1xuICAgIGtleURpci5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gOTtcbiAgICBrZXlEaXIuc2hhZG93LmNhbWVyYS50b3AgPSAxMDtcbiAgICBrZXlEaXIuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtNDtcbiAgICBrZXlEaXIuc2hhZG93LmNhbWVyYS5uZWFyID0gMTtcbiAgICBrZXlEaXIuc2hhZG93LmNhbWVyYS5mYXIgPSAzMjtcbiAgICBrZXlEaXIuc2hhZG93LmJpYXMgPSAtMC4wMDA1O1xuICAgIHRoaXMuc2NlbmUuYWRkKGtleURpcik7XG5cbiAgICAvLyBTdWJ0bGUgY29vbCBnZW9sb2dpY2FsIHJpbSBsaWdodCBmcm9tIHRoZSBsZWZ0IGN1dGF3YXkgc2lkZVxuICAgIGNvbnN0IHJpbSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4NmFkNGZmLCAxLjA1KTtcbiAgICByaW0ucG9zaXRpb24uc2V0KC04LCA1LCA0KTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW0pO1xuXG4gICAgLy8gV2FybSB1bmRlcmdyb3VuZCB3b3JrLWxhbXAgUG9pbnRMaWdodCBpbnNpZGUgZGVwb3NpdGlvbiB0dW5uZWwgKGtlcHQgYWx3YXlzIHZpc2libGUhKVxuICAgIGNvbnN0IHR1bm5lbExpZ2h0ID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoMHhmZmRmYjAsIDE0LCAxNiwgMS42KTtcbiAgICB0dW5uZWxMaWdodC5wb3NpdGlvbi5zZXQoMCwgNy4xLCAwLjIpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHR1bm5lbExpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBzaGFmdCBpbnRlcmlvciBmaWxsIGxpZ2h0IHNvIHZpdHJpZmllZCBnbGFzcyAmIGNvcHBlciBzaGVlbiBwb3BcbiAgICBjb25zdCBzaGFmdExpZ2h0ID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoMHg5YmU4ZmYsIDcsIDEwLCAxLjUpO1xuICAgIHNoYWZ0TGlnaHQucG9zaXRpb24uc2V0KDAsIDIuOCwgMS45KTtcbiAgICB0aGlzLnNjZW5lLmFkZChzaGFmdExpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBCYWNrZHJvcFN0cmF0YSgpOiB2b2lkIHtcbiAgICAvLyBEZWVwIGdyYW5pdGUgbGFib3JhdG9yeSBmbG9vciBwbGludGggYmVuZWF0aCB0aGUgY3V0YXdheSBibG9ja1xuICAgIGNvbnN0IGZsb29yR2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoNDYsIDQ2KTtcbiAgICBjb25zdCBmbG9vck1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgxMzIwMzAsXG4gICAgICByb3VnaG5lc3M6IDAuOTIsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgfSk7XG4gICAgY29uc3QgZmxvb3IgPSBuZXcgVEhSRUUuTWVzaChmbG9vckdlbywgZmxvb3JNYXQpO1xuICAgIGZsb29yLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgZmxvb3IucG9zaXRpb24ueSA9IC0wLjAyO1xuICAgIGZsb29yLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGZsb29yKTtcblxuICAgIC8vIFN1YnRsZSB0ZWNobmljYWwgZWxldmF0aW9uIGdyaWQgb24gZmxvb3JcbiAgICBjb25zdCBncmlkID0gbmV3IFRIUkVFLkdyaWRIZWxwZXIoMzIsIDMyLCAweDJhNGE2NiwgMHgxODJiM2UpO1xuICAgIGdyaWQucG9zaXRpb24ueSA9IDAuMDtcbiAgICB0aGlzLnNjZW5lLmFkZChncmlkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnRlcmFjdGl2ZUhlbHBlcnMoKTogdm9pZCB7XG4gICAgLy8gSW52aXNpYmxlIHJheWNhc3QgY3lsaW5kZXIgaW5zaWRlIHRoZSBkZXBvc2l0aW9uIHNoYWZ0IGZvciBjbGljay90YXAtdG8taW5zdGFsbFxuICAgIGNvbnN0IGhpdEdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDEuNDIsIDEuNDIsIDQuNywgMjApO1xuICAgIGNvbnN0IGhpdE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IHZpc2libGU6IGZhbHNlIH0pO1xuICAgIHRoaXMuc2hhZnRIaXRNZXNoID0gbmV3IFRIUkVFLk1lc2goaGl0R2VvLCBoaXRNYXQpO1xuICAgIHRoaXMuc2hhZnRIaXRNZXNoLnBvc2l0aW9uLnNldCgwLCAyLjksIDApO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuc2hhZnRIaXRNZXNoKTtcblxuICAgIC8vIEdsb3dpbmcgcGxhY2VtZW50IHJpbmcgYXQgdG9wIG9mIHNoYWZ0XG4gICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMS4yNiwgMS40NCwgMzYsIDEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjb25zdCByaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuNjUsXG4gICAgfSk7XG4gICAgdGhpcy5oaWdobGlnaHRSaW5nID0gbmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCk7XG4gICAgdGhpcy5oaWdobGlnaHRSaW5nLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5oaWdobGlnaHRSaW5nLnBvc2l0aW9uLnNldCgwLCA1LjIzLCAwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmhpZ2hsaWdodFJpbmcpO1xuXG4gICAgLy8gU2Vpc21pYyBzaG9ja3dhdmUgZXhwYW5kaW5nIHRvcnVzIHJpbmdcbiAgICBjb25zdCBzZWlzR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMS42LCAwLjA5LCAxMiwgNDgpO1xuICAgIGNvbnN0IHNlaXNNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZmJiZjI0LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgfSk7XG4gICAgdGhpcy5zZWlzbWljUmluZyA9IG5ldyBUSFJFRS5NZXNoKHNlaXNHZW8sIHNlaXNNYXQpO1xuICAgIHRoaXMuc2Vpc21pY1Jpbmcucm90YXRpb24ueCA9IE1hdGguUEkgLyAyO1xuICAgIHRoaXMuc2Vpc21pY1JpbmcucG9zaXRpb24uc2V0KDAsIDIuNywgMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5zZWlzbWljUmluZyk7XG5cbiAgICAvLyBCcmVhY2ggYWxlcnQgcmluZyBhcm91bmQgY2Fza1xuICAgIGNvbnN0IGJyZWFjaEdlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuODYsIDAuMDYsIDEwLCAzNik7XG4gICAgY29uc3QgYnJlYWNoTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGY4NzE3MSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4wLFxuICAgIH0pO1xuICAgIHRoaXMuYnJlYWNoUmluZyA9IG5ldyBUSFJFRS5NZXNoKGJyZWFjaEdlbywgYnJlYWNoTWF0KTtcbiAgICB0aGlzLmJyZWFjaFJpbmcucm90YXRpb24ueCA9IE1hdGguUEkgLyAyO1xuICAgIHRoaXMuYnJlYWNoUmluZy5wb3NpdGlvbi5zZXQoMCwgMi41LCAwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJyZWFjaFJpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICAvLyBHcm91bmR3YXRlciBzZWVwYWdlIGN5YW4gcGFydGljbGVzIGFwcHJvYWNoaW5nIGZyb20gbGVmdCAmIHJpZ2h0IGdyYW5pdGUgZnJhY3R1cmVzXG4gICAgY29uc3QgY291bnQgPSAxNjA7XG4gICAgY29uc3QgcG9zaXRpb25zID0gbmV3IEZsb2F0MzJBcnJheShjb3VudCAqIDMpO1xuICAgIHRoaXMud2F0ZXJCYXNlUG9zaXRpb25zID0gbmV3IEZsb2F0MzJBcnJheShjb3VudCAqIDMpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc2lkZSA9IGkgJSAyID09PSAwID8gLTEgOiAxO1xuICAgICAgY29uc3QgeCA9IHNpZGUgKiAoMS40NSArIE1hdGgucmFuZG9tKCkgKiAzLjgpO1xuICAgICAgY29uc3QgeSA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiA0LjI7XG4gICAgICBjb25zdCB6ID0gLTAuMyArIE1hdGgucmFuZG9tKCkgKiAwLjk7XG4gICAgICBwb3NpdGlvbnNbaSAqIDNdID0geDtcbiAgICAgIHBvc2l0aW9uc1tpICogMyArIDFdID0geTtcbiAgICAgIHBvc2l0aW9uc1tpICogMyArIDJdID0gejtcbiAgICAgIHRoaXMud2F0ZXJCYXNlUG9zaXRpb25zW2kgKiAzXSA9IHg7XG4gICAgICB0aGlzLndhdGVyQmFzZVBvc2l0aW9uc1tpICogMyArIDFdID0geTtcbiAgICAgIHRoaXMud2F0ZXJCYXNlUG9zaXRpb25zW2kgKiAzICsgMl0gPSB6O1xuICAgIH1cbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKTtcbiAgICBnZW8uc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUocG9zaXRpb25zLCAzKSk7XG4gICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLlBvaW50c01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgIHNpemU6IDAuMTQsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMCxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy53YXRlclBhcnRpY2xlcyA9IG5ldyBUSFJFRS5Qb2ludHMoZ2VvLCBtYXQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMud2F0ZXJQYXJ0aWNsZXMpO1xuXG4gICAgLy8gUGxhY2VtZW50IGR1c3QgLyBzcGFyayBidXJzdCBwYXJ0aWNsZXNcbiAgICBjb25zdCBkQ291bnQgPSA0ODtcbiAgICBjb25zdCBkUG9zID0gbmV3IEZsb2F0MzJBcnJheShkQ291bnQgKiAzKTtcbiAgICB0aGlzLmR1c3RWZWxvY2l0aWVzID0gbmV3IEZsb2F0MzJBcnJheShkQ291bnQgKiAzKTtcbiAgICBjb25zdCBkR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZEdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShkUG9zLCAzKSk7XG4gICAgY29uc3QgZE1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhmZGU2OGEsXG4gICAgICBzaXplOiAwLjEyLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBuZXcgVEhSRUUuUG9pbnRzKGRHZW8sIGRNYXQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZHVzdFBhcnRpY2xlcyk7XG4gIH1cblxuICBhc3luYyBsb2FkQXNzZXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IFtiZWRyb2NrLCBnbGFzcywgY29wcGVyLCBiZW50b25pdGUsIGdyYW5pdGVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgdGhpcy5sb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2JlZHJvY2tfdmF1bHQuZ2xiJyksXG4gICAgICB0aGlzLmxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZ2xhc3NfbWF0cml4LmdsYicpLFxuICAgICAgdGhpcy5sb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2NvcHBlcl9jYXNrLmdsYicpLFxuICAgICAgdGhpcy5sb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2JlbnRvbml0ZV9idWZmZXIuZ2xiJyksXG4gICAgICB0aGlzLmxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZ3Jhbml0ZV9jYXAuZ2xiJyksXG4gICAgXSk7XG5cbiAgICB0aGlzLnByZXBNb2RlbChiZWRyb2NrLnNjZW5lLCB0cnVlLCB0cnVlKTtcbiAgICB0aGlzLmJlZHJvY2tHcm91cC5hZGQoYmVkcm9jay5zY2VuZSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5iZWRyb2NrR3JvdXApO1xuXG4gICAgLy8gUmVnaXN0ZXIgdGhlIDQgcGxhY2VhYmxlIG11bHRpLWJhcnJpZXIgbGF5ZXJzIGFsaWduZWQgaW5zaWRlIHRoZSBkZXBvc2l0aW9uIHNoYWZ0IChmbG9vciB5ID0gMC42MilcbiAgICB0aGlzLnJlZ2lzdGVyQmFycmllcignZ2xhc3MnLCBnbGFzcy5zY2VuZSwgMS4wNik7XG4gICAgdGhpcy5yZWdpc3RlckJhcnJpZXIoJ2NvcHBlcicsIGNvcHBlci5zY2VuZSwgMC45NCk7XG4gICAgdGhpcy5yZWdpc3RlckJhcnJpZXIoJ2JlbnRvbml0ZScsIGJlbnRvbml0ZS5zY2VuZSwgMC42Mik7XG4gICAgdGhpcy5yZWdpc3RlckJhcnJpZXIoJ2dyYW5pdGUnLCBncmFuaXRlLnNjZW5lLCA0Ljc0KTtcblxuICAgIC8vIENvbGxlY3Qga2V5IG1hdGVyaWFscyBmb3IgZHluYW1pYyB2aXN1YWwgZmVlZGJhY2sgKHJhZGlhdGlvbiBkZWNheSwgc3dlbGxpbmcsIGJyZWFjaCBnbG93KVxuICAgIHRoaXMuYmFycmllcnMuZ2V0KCdnbGFzcycpPy5ncm91cC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTWVzaCAmJiBvYmoubWF0ZXJpYWwgaW5zdGFuY2VvZiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCkge1xuICAgICAgICBpZiAob2JqLm1hdGVyaWFsLm5hbWUuaW5jbHVkZXMoJ0dsYXNzJykpIHtcbiAgICAgICAgICB0aGlzLmdsYXNzR2xvd01hdGVyaWFscy5wdXNoKG9iai5tYXRlcmlhbCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJhcnJpZXJzLmdldCgnY29wcGVyJyk/Lmdyb3VwLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoICYmIG9iai5tYXRlcmlhbCBpbnN0YW5jZW9mIFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKSB7XG4gICAgICAgIGlmIChvYmoubWF0ZXJpYWwubmFtZS5pbmNsdWRlcygnQ29wcGVyJykpIHtcbiAgICAgICAgICB0aGlzLmNvcHBlck1hdGVyaWFscy5wdXNoKG9iai5tYXRlcmlhbCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmJhcnJpZXJzLmdldCgnYmVudG9uaXRlJyk/Lmdyb3VwLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoICYmIG9iai5tYXRlcmlhbCBpbnN0YW5jZW9mIFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKSB7XG4gICAgICAgIHRoaXMuYmVudG9uaXRlTWF0ZXJpYWxzLnB1c2gob2JqLm1hdGVyaWFsKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlcE1vZGVsKHJvb3Q6IFRIUkVFLk9iamVjdDNELCBjYXN0U2hhZG93OiBib29sZWFuLCByZWNlaXZlU2hhZG93OiBib29sZWFuKTogdm9pZCB7XG4gICAgcm9vdC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICBvYmouY2FzdFNoYWRvdyA9IGNhc3RTaGFkb3c7XG4gICAgICAgIG9iai5yZWNlaXZlU2hhZG93ID0gcmVjZWl2ZVNoYWRvdztcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJCYXJyaWVyKGlkOiBCYXJyaWVySWQsIHJvb3Q6IFRIUkVFLk9iamVjdDNELCB0YXJnZXRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnByZXBNb2RlbChyb290LCB0cnVlLCB0cnVlKTtcbiAgICBjb25zdCBncm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGdyb3VwLmFkZChyb290KTtcbiAgICBncm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgZ3JvdXAucG9zaXRpb24uc2V0KDAsIHRhcmdldFkgKyA0LjAsIDApO1xuICAgIHRoaXMuc2NlbmUuYWRkKGdyb3VwKTtcblxuICAgIGNvbnN0IG1hdGVyaWFsczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWxbXSA9IFtdO1xuICAgIGdyb3VwLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoICYmIG9iai5tYXRlcmlhbCBpbnN0YW5jZW9mIFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKSB7XG4gICAgICAgIG1hdGVyaWFscy5wdXNoKG9iai5tYXRlcmlhbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJhcnJpZXJzLnNldChpZCwge1xuICAgICAgZ3JvdXAsXG4gICAgICB0YXJnZXRZLFxuICAgICAgc3RhcnRZOiB0YXJnZXRZICsgNC4yLFxuICAgICAgYW5pbVQ6IDEsXG4gICAgICBpbnN0YWxsZWQ6IGZhbHNlLFxuICAgICAgZ3JhZGU6ICdzdGFuZGFyZCcsXG4gICAgICBtYXRlcmlhbHMsXG4gICAgfSk7XG4gIH1cblxuICBzZXRPblNoYWZ0Q2xpY2soY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uU2hhZnRDbGlja0NhbGxiYWNrID0gY2I7XG4gIH1cblxuICBzZXRUaXRsZU1vZGUoaXNUaXRsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPcmJpdCA9IGlzVGl0bGU7XG4gICAgaWYgKCFpc1RpdGxlKSB7XG4gICAgICB0aGlzLnNldENhbWVyYVByZXNldCgnY3V0YXdheScpO1xuICAgIH1cbiAgfVxuXG4gIHNldENhbWVyYVByZXNldChwcmVzZXQ6IENhbWVyYVByZXNldCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFByZXNldCA9IHByZXNldDtcbiAgICB0aGlzLnRyYW5zaXRpb25pbmdDYW1lcmEgPSB0cnVlO1xuICAgIGlmIChwcmVzZXQgPT09ICdjdXRhd2F5Jykge1xuICAgICAgdGhpcy5jYW1lcmFUYXJnZXRQb3Muc2V0KDAuNCwgNS4yLCAxMi4yKTtcbiAgICAgIHRoaXMuY2FtZXJhVGFyZ2V0TG9vay5zZXQoMCwgMy44NSwgLTAuNCk7XG4gICAgfSBlbHNlIGlmIChwcmVzZXQgPT09ICd0dW5uZWwnKSB7XG4gICAgICAvLyBGaXJzdC1wZXJzb24gZ2VvbG9naWNhbCBlbmdpbmVlciBwZXJzcGVjdGl2ZSBpbnNpZGUgdGhlIHVuZGVyZ3JvdW5kIGRlcG9zaXRpb24gdHVubmVsXG4gICAgICB0aGlzLmNhbWVyYVRhcmdldFBvcy5zZXQoLTQuMCwgNi41NSwgMC45KTtcbiAgICAgIHRoaXMuY2FtZXJhVGFyZ2V0TG9vay5zZXQoMC40LCA1LjUsIC0wLjkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDbG9zZS11cCBjdXRhd2F5IGluc3BlY3Rpb24gb2YgdGhlIGNvcHBlciBjYXNrICYgYmVudG9uaXRlIGNsYXkgYnVmZmVyXG4gICAgICB0aGlzLmNhbWVyYVRhcmdldFBvcy5zZXQoMS42LCAzLjEsIDUuNik7XG4gICAgICB0aGlzLmNhbWVyYVRhcmdldExvb2suc2V0KDAsIDIuNywgLTAuMik7XG4gICAgfVxuICB9XG5cbiAgZ2V0Q2FtZXJhUHJlc2V0KCk6IENhbWVyYVByZXNldCB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudFByZXNldDtcbiAgfVxuXG4gIGluc3RhbGxCYXJyaWVyKGlkOiBCYXJyaWVySWQsIGdyYWRlOiBCYXJyaWVyR3JhZGUsIGFuaW1hdGUgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYmFycmllcnMuZ2V0KGlkKTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcbiAgICBzbG90Lmluc3RhbGxlZCA9IHRydWU7XG4gICAgc2xvdC5ncmFkZSA9IGdyYWRlO1xuICAgIHNsb3QuZ3JvdXAudmlzaWJsZSA9IHRydWU7XG5cbiAgICAvLyBTbGlnaHQgdmlzdWFsIHJlaW5mb3JjZW1lbnQgc2NhbGUvc2hlZW4gY3VlIGZvciByZWluZm9yY2VkIGdyYWRlXG4gICAgY29uc3QgcmVpbmZvcmNlbWVudFNjYWxlID0gZ3JhZGUgPT09ICdyZWluZm9yY2VkJyA/IDEuMDMgOiAxLjA7XG4gICAgc2xvdC5ncm91cC5zY2FsZS5zZXQocmVpbmZvcmNlbWVudFNjYWxlLCAxLjAsIHJlaW5mb3JjZW1lbnRTY2FsZSk7XG5cbiAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgc2xvdC5hbmltVCA9IDA7XG4gICAgICBzbG90Lmdyb3VwLnBvc2l0aW9uLnkgPSBzbG90LnN0YXJ0WTtcbiAgICAgIHRoaXMudHJpZ2dlclBsYWNlbWVudEJ1cnN0KHNsb3QudGFyZ2V0WSArIDAuNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNsb3QuYW5pbVQgPSAxO1xuICAgICAgc2xvdC5ncm91cC5wb3NpdGlvbi55ID0gc2xvdC50YXJnZXRZO1xuICAgIH1cbiAgfVxuXG4gIHJlbW92ZUJhcnJpZXIoaWQ6IEJhcnJpZXJJZCk6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmJhcnJpZXJzLmdldChpZCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG4gICAgc2xvdC5pbnN0YWxsZWQgPSBmYWxzZTtcbiAgICBzbG90Lmdyb3VwLnZpc2libGUgPSBmYWxzZTtcbiAgfVxuXG4gIGNsZWFyQWxsQmFycmllcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiB0aGlzLmJhcnJpZXJzLmtleXMoKSkge1xuICAgICAgdGhpcy5yZW1vdmVCYXJyaWVyKGlkKTtcbiAgICB9XG4gICAgdGhpcy5yZXNldFNpbXVsYXRpb25WaXN1YWxzKCk7XG4gIH1cblxuICByZXNldFNpbXVsYXRpb25WaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMud2F0ZXJGbG93U3RyZW5ndGggPSAwO1xuICAgIHRoaXMuc2Vpc21pY1dhdmVTdHJlbmd0aCA9IDA7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5yYWRpYXRpb25MZXZlbCA9IDEuMDtcbiAgICB0aGlzLmJyZWFjaGVkID0gZmFsc2U7XG4gICAgKHRoaXMuYnJlYWNoUmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IDA7XG4gICAgKHRoaXMuc2Vpc21pY1JpbmcubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAwO1xuICAgICh0aGlzLndhdGVyUGFydGljbGVzLm1hdGVyaWFsIGFzIFRIUkVFLlBvaW50c01hdGVyaWFsKS5vcGFjaXR5ID0gMDtcbiAgICB0aGlzLmJlZHJvY2tHcm91cC5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuY29wcGVyTWF0ZXJpYWxzKSB7XG4gICAgICBtLmVtaXNzaXZlLnNldEhleCgweDAwMDAwMCk7XG4gICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gMDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuYmVudG9uaXRlTWF0ZXJpYWxzKSB7XG4gICAgICBtLmVtaXNzaXZlLnNldEhleCgweDAwMDAwMCk7XG4gICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gMDtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVHbGFzc1JhZGlhdGlvbkdsb3coMS4wKTtcbiAgfVxuXG4gIGFwcGx5U2ltdWxhdGlvblZpc3VhbHMocGFyYW1zOiB7XG4gICAgcmFkaWF0aW9uUGN0OiBudW1iZXI7XG4gICAgZ3JvdW5kd2F0ZXJBY3RpdmU6IGJvb2xlYW47XG4gICAgc2Vpc21pY1B1bHNlOiBudW1iZXI7XG4gICAgaGFzQmVudG9uaXRlOiBib29sZWFuO1xuICAgIGJyZWFjaGVkOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5yYWRpYXRpb25MZXZlbCA9IE1hdGgubWF4KDAuMDIsIHBhcmFtcy5yYWRpYXRpb25QY3QgLyAxMDApO1xuICAgIHRoaXMud2F0ZXJGbG93U3RyZW5ndGggPSBwYXJhbXMuZ3JvdW5kd2F0ZXJBY3RpdmUgPyAxLjAgOiAwLjA7XG4gICAgdGhpcy5zZWlzbWljV2F2ZVN0cmVuZ3RoID0gcGFyYW1zLnNlaXNtaWNQdWxzZTtcbiAgICB0aGlzLmJyZWFjaGVkID0gcGFyYW1zLmJyZWFjaGVkO1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBwYXJhbXMuc2Vpc21pY1B1bHNlICogKHBhcmFtcy5oYXNCZW50b25pdGUgPyAwLjA4IDogMC4xNik7XG5cbiAgICB0aGlzLnVwZGF0ZUdsYXNzUmFkaWF0aW9uR2xvdyh0aGlzLnJhZGlhdGlvbkxldmVsKTtcblxuICAgIC8vIEJlbnRvbml0ZSBzd2VsbHMgc2xpZ2h0bHkgJiBnbG93cyBzb2Z0IGFtYmVyLWdyZWVuIHdoZW4gYWJzb3JiaW5nIHNlaXNtaWMgc2hvY2t3YXZlcyBvciB3YXRlclxuICAgIGNvbnN0IGJlbnRTbG90ID0gdGhpcy5iYXJyaWVycy5nZXQoJ2JlbnRvbml0ZScpO1xuICAgIGlmIChiZW50U2xvdCAmJiBiZW50U2xvdC5pbnN0YWxsZWQpIHtcbiAgICAgIGNvbnN0IHN3ZWxsID0gMS4wICsgKHBhcmFtcy5ncm91bmR3YXRlckFjdGl2ZSA/IDAuMDI1IDogMCkgKyBwYXJhbXMuc2Vpc21pY1B1bHNlICogMC4wMztcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IGJlbnRTbG90LmdyYWRlID09PSAncmVpbmZvcmNlZCcgPyAxLjAzIDogMS4wO1xuICAgICAgYmVudFNsb3QuZ3JvdXAuc2NhbGUuc2V0KGJhc2VTY2FsZSAqIHN3ZWxsLCAxLjAsIGJhc2VTY2FsZSAqIHN3ZWxsKTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmJlbnRvbml0ZU1hdGVyaWFscykge1xuICAgICAgICBpZiAocGFyYW1zLnNlaXNtaWNQdWxzZSA+IDAuMSkge1xuICAgICAgICAgIG0uZW1pc3NpdmUuc2V0SGV4KDB4MzRkMzk5KTtcbiAgICAgICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gcGFyYW1zLnNlaXNtaWNQdWxzZSAqIDAuNTU7XG4gICAgICAgIH0gZWxzZSBpZiAocGFyYW1zLmdyb3VuZHdhdGVyQWN0aXZlKSB7XG4gICAgICAgICAgbS5lbWlzc2l2ZS5zZXRIZXgoMHgxZTYwNzgpO1xuICAgICAgICAgIG0uZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjIyO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG0uZW1pc3NpdmUuc2V0SGV4KDB4MDAwMDAwKTtcbiAgICAgICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvcHBlciBicmVhY2ggcmVkIHdhcm5pbmcgZ2xvd1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmNvcHBlck1hdGVyaWFscykge1xuICAgICAgaWYgKHBhcmFtcy5icmVhY2hlZCkge1xuICAgICAgICBtLmVtaXNzaXZlLnNldEhleCgweGVmNDQ0NCk7XG4gICAgICAgIG0uZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjg1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbS5lbWlzc2l2ZS5zZXRIZXgoMHgwMDAwMDApO1xuICAgICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gMDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUdsYXNzUmFkaWF0aW9uR2xvdyhsZXZlbDAxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5nbGFzc0dsb3dNYXRlcmlhbHMpIHtcbiAgICAgIG0uZW1pc3NpdmUuc2V0UkdCKDAuMTUgKyAwLjI1ICogbGV2ZWwwMSwgMC44NSAqIGxldmVsMDEgKyAwLjA4LCAwLjYyICogbGV2ZWwwMSArIDAuMDgpO1xuICAgICAgbS5lbWlzc2l2ZUludGVuc2l0eSA9IDAuMTIgKyAxLjI1ICogbGV2ZWwwMTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJQbGFjZW1lbnRCdXJzdCh5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3RMaWZlID0gMC43O1xuICAgIGNvbnN0IHBvc0F0dHIgPSB0aGlzLmR1c3RQYXJ0aWNsZXMuZ2VvbWV0cnkuZ2V0QXR0cmlidXRlKCdwb3NpdGlvbicpIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvc0F0dHIuY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHIgPSAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC45O1xuICAgICAgcG9zQXR0ci5zZXRYWVooaSwgTWF0aC5jb3MoYSkgKiByLCB5LCBNYXRoLnNpbihhKSAqIHIgKiAwLjUpO1xuICAgICAgdGhpcy5kdXN0VmVsb2NpdGllc1tpICogM10gPSBNYXRoLmNvcyhhKSAqICgwLjYgKyBNYXRoLnJhbmRvbSgpICogMS4xKTtcbiAgICAgIHRoaXMuZHVzdFZlbG9jaXRpZXNbaSAqIDMgKyAxXSA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjY7XG4gICAgICB0aGlzLmR1c3RWZWxvY2l0aWVzW2kgKiAzICsgMl0gPSBNYXRoLnNpbihhKSAqICgwLjQgKyBNYXRoLnJhbmRvbSgpICogMC44KTtcbiAgICB9XG4gICAgcG9zQXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmtleXNIZWxkLmFkZChlLmNvZGUpO1xuICAgIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAgICB0aGlzLmtleXNIZWxkLmRlbGV0ZShlLmNvZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHsgeDogZS5jbGllbnRYLCB5OiBlLmNsaWVudFkgfTtcbiAgICAgIHRoaXMudHJhbnNpdGlvbmluZ0NhbWVyYSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5wb2ludGVyRG93blBvcy54O1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLnBvaW50ZXJEb3duUG9zLnk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gOCB8fCB0aGlzLnRpdGxlT3JiaXQpIHJldHVybjtcblxuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5wb2ludGVyLnggPSAoKGUuY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgICAgdGhpcy5wb2ludGVyLnkgPSAtKChlLmNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiAyICsgMTtcbiAgICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyLCB0aGlzLmNhbWVyYSk7XG4gICAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMuc2hhZnRIaXRNZXNoLCBmYWxzZSk7XG4gICAgICBpZiAoaGl0cy5sZW5ndGggPiAwICYmIHRoaXMub25TaGFmdENsaWNrQ2FsbGJhY2spIHtcbiAgICAgICAgdGhpcy5vblNoYWZ0Q2xpY2tDYWxsYmFjaygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICAvLyAxLiBBbmltYXRlIGxvd2VyaW5nIGJhcnJpZXJzXG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuYmFycmllcnMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChzbG90Lmluc3RhbGxlZCAmJiBzbG90LmFuaW1UIDwgMSkge1xuICAgICAgICBzbG90LmFuaW1UID0gTWF0aC5taW4oMSwgc2xvdC5hbmltVCArIGR0ICogMi4yKTtcbiAgICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gc2xvdC5hbmltVCwgMyk7XG4gICAgICAgIHNsb3QuZ3JvdXAucG9zaXRpb24ueSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKHNsb3Quc3RhcnRZLCBzbG90LnRhcmdldFksIGVhc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFB1bHNlIGhpZ2hsaWdodCByaW5nIHdoZW4gdmF1bHQgaXMgaW5jb21wbGV0ZVxuICAgIGNvbnN0IGFsbEluc3RhbGxlZCA9XG4gICAgICB0aGlzLmJhcnJpZXJzLmdldCgnZ2xhc3MnKT8uaW5zdGFsbGVkICYmXG4gICAgICB0aGlzLmJhcnJpZXJzLmdldCgnY29wcGVyJyk/Lmluc3RhbGxlZCAmJlxuICAgICAgdGhpcy5iYXJyaWVycy5nZXQoJ2JlbnRvbml0ZScpPy5pbnN0YWxsZWQgJiZcbiAgICAgIHRoaXMuYmFycmllcnMuZ2V0KCdncmFuaXRlJyk/Lmluc3RhbGxlZDtcbiAgICBjb25zdCByaW5nTWF0ID0gdGhpcy5oaWdobGlnaHRSaW5nLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICAgIHJpbmdNYXQub3BhY2l0eSA9IHRoaXMudGl0bGVPcmJpdCB8fCBhbGxJbnN0YWxsZWQgPyAwLjAgOiAwLjM1ICsgMC4zICogTWF0aC5zaW4odGhpcy50aW1lICogNC4wKTtcblxuICAgIC8vIDMuIFNlaXNtaWMgd2F2ZSB2aXN1YWwgKyBiZWRyb2NrIG1pY3JvLXNoYWtlXG4gICAgY29uc3Qgc2Vpc01hdCA9IHRoaXMuc2Vpc21pY1JpbmcubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gICAgaWYgKHRoaXMuc2Vpc21pY1dhdmVTdHJlbmd0aCA+IDAuMDIpIHtcbiAgICAgIHNlaXNNYXQub3BhY2l0eSA9IHRoaXMuc2Vpc21pY1dhdmVTdHJlbmd0aCAqIDAuODU7XG4gICAgICBjb25zdCBzID0gMS4wICsgKDEuMCAtIHRoaXMuc2Vpc21pY1dhdmVTdHJlbmd0aCkgKiAyLjQ7XG4gICAgICB0aGlzLnNlaXNtaWNSaW5nLnNjYWxlLnNldChzLCBzLCAxKTtcbiAgICAgIHRoaXMuYmVkcm9ja0dyb3VwLnBvc2l0aW9uLnggPSBNYXRoLnNpbih0aGlzLnRpbWUgKiA0OCkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgdGhpcy5iZWRyb2NrR3JvdXAucG9zaXRpb24ueSA9IE1hdGguY29zKHRoaXMudGltZSAqIDM5KSAqIHRoaXMuc2hha2VJbnRlbnNpdHkgKiAwLjU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNlaXNNYXQub3BhY2l0eSA9IDA7XG4gICAgICB0aGlzLmJlZHJvY2tHcm91cC5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgfVxuXG4gICAgLy8gNC4gQnJlYWNoIGFsZXJ0IHJpbmcgcHVsc2VcbiAgICBjb25zdCBicmVhY2hNYXQgPSB0aGlzLmJyZWFjaFJpbmcubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gICAgaWYgKHRoaXMuYnJlYWNoZWQpIHtcbiAgICAgIGJyZWFjaE1hdC5vcGFjaXR5ID0gMC41NSArIDAuNCAqIE1hdGguc2luKHRoaXMudGltZSAqIDgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBicmVhY2hNYXQub3BhY2l0eSA9IDA7XG4gICAgfVxuXG4gICAgLy8gNS4gR3JvdW5kd2F0ZXIgc2VlcGFnZSBwYXJ0aWNsZXNcbiAgICBjb25zdCB3TWF0ID0gdGhpcy53YXRlclBhcnRpY2xlcy5tYXRlcmlhbCBhcyBUSFJFRS5Qb2ludHNNYXRlcmlhbDtcbiAgICBpZiAodGhpcy53YXRlckZsb3dTdHJlbmd0aCA+IDAuMDEpIHtcbiAgICAgIHdNYXQub3BhY2l0eSA9IDAuNzg7XG4gICAgICBjb25zdCBwb3NBdHRyID0gdGhpcy53YXRlclBhcnRpY2xlcy5nZW9tZXRyeS5nZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgICAgY29uc3QgaGFzQmVudG9uaXRlID0gQm9vbGVhbih0aGlzLmJhcnJpZXJzLmdldCgnYmVudG9uaXRlJyk/Lmluc3RhbGxlZCk7XG4gICAgICBjb25zdCBzdG9wUmFkaXVzID0gaGFzQmVudG9uaXRlID8gMS4zOCA6IDAuNDU7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvc0F0dHIuY291bnQ7IGkrKykge1xuICAgICAgICBsZXQgeCA9IHBvc0F0dHIuZ2V0WChpKTtcbiAgICAgICAgY29uc3Qgc2lkZSA9IE1hdGguc2lnbih0aGlzLndhdGVyQmFzZVBvc2l0aW9uc1tpICogM10pO1xuICAgICAgICB4IC09IHNpZGUgKiBkdCAqIDEuNDU7XG4gICAgICAgIGlmIChNYXRoLmFicyh4KSA8IHN0b3BSYWRpdXMpIHtcbiAgICAgICAgICB4ID0gc2lkZSAqICgyLjYgKyBNYXRoLnJhbmRvbSgpICogMi41KTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCB5ID0gdGhpcy53YXRlckJhc2VQb3NpdGlvbnNbaSAqIDMgKyAxXSArIE1hdGguc2luKHRoaXMudGltZSAqIDMgKyBpKSAqIDAuMDg7XG4gICAgICAgIHBvc0F0dHIuc2V0WFlaKGksIHgsIHksIHRoaXMud2F0ZXJCYXNlUG9zaXRpb25zW2kgKiAzICsgMl0pO1xuICAgICAgfVxuICAgICAgcG9zQXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdNYXQub3BhY2l0eSA9IDA7XG4gICAgfVxuXG4gICAgLy8gNi4gUGxhY2VtZW50IGR1c3QgcGFydGljbGVzXG4gICAgY29uc3QgZE1hdCA9IHRoaXMuZHVzdFBhcnRpY2xlcy5tYXRlcmlhbCBhcyBUSFJFRS5Qb2ludHNNYXRlcmlhbDtcbiAgICBpZiAodGhpcy5kdXN0TGlmZSA+IDApIHtcbiAgICAgIHRoaXMuZHVzdExpZmUgPSBNYXRoLm1heCgwLCB0aGlzLmR1c3RMaWZlIC0gZHQpO1xuICAgICAgZE1hdC5vcGFjaXR5ID0gdGhpcy5kdXN0TGlmZSAvIDAuNztcbiAgICAgIGNvbnN0IHBvc0F0dHIgPSB0aGlzLmR1c3RQYXJ0aWNsZXMuZ2VvbWV0cnkuZ2V0QXR0cmlidXRlKCdwb3NpdGlvbicpIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9zQXR0ci5jb3VudDsgaSsrKSB7XG4gICAgICAgIHBvc0F0dHIuc2V0WFlaKFxuICAgICAgICAgIGksXG4gICAgICAgICAgcG9zQXR0ci5nZXRYKGkpICsgdGhpcy5kdXN0VmVsb2NpdGllc1tpICogM10gKiBkdCxcbiAgICAgICAgICBwb3NBdHRyLmdldFkoaSkgKyB0aGlzLmR1c3RWZWxvY2l0aWVzW2kgKiAzICsgMV0gKiBkdCxcbiAgICAgICAgICBwb3NBdHRyLmdldFooaSkgKyB0aGlzLmR1c3RWZWxvY2l0aWVzW2kgKiAzICsgMl0gKiBkdFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgcG9zQXR0ci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRNYXQub3BhY2l0eSA9IDA7XG4gICAgfVxuXG4gICAgLy8gNy4gQ2FtZXJhIG1vdGlvbiAoZ2VudGxlIHRpdGxlIG9yYml0LCBwcmVzZXQgbGVycCwgb3IgV0FTRC9nYW1lcGFkIGluc3BlY3Rpb24pXG4gICAgaWYgKHRoaXMudGl0bGVPcmJpdCkge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjI1KSAqIDAuNDI7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoTWF0aC5zaW4oYW5nbGUpICogMTEuNCwgNS4yLCBNYXRoLmNvcyhhbmdsZSkgKiAxMS40KTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLCAzLjgsIC0wLjUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50cmFuc2l0aW9uaW5nQ2FtZXJhKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGR0ICogNS4wKTtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmxlcnAodGhpcy5jYW1lcmFUYXJnZXRQb3MsIGFscGhhKTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmxlcnAodGhpcy5jYW1lcmFUYXJnZXRMb29rLCBhbHBoYSk7XG4gICAgICBpZiAodGhpcy5jYW1lcmEucG9zaXRpb24uZGlzdGFuY2VUbyh0aGlzLmNhbWVyYVRhcmdldFBvcykgPCAwLjA1KSB7XG4gICAgICAgIHRoaXMudHJhbnNpdGlvbmluZ0NhbWVyYSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFwcGx5S2V5Ym9hcmRBbmRHYW1lcGFkQ2FtZXJhKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUtleWJvYXJkQW5kR2FtZXBhZENhbWVyYShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBsZXQgbW92ZVkgPSAwO1xuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnS2V5QScpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd0xlZnQnKSkgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dSaWdodCcpKSBtb3ZlWCArPSAxO1xuICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnS2V5VycpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdBcnJvd1VwJykpIG1vdmVZICs9IDE7XG4gICAgaWYgKHRoaXMua2V5c0hlbGQuaGFzKCdLZXlTJykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0Fycm93RG93bicpKSBtb3ZlWSAtPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0IChsZWZ0IHN0aWNrIHBhbnMvb3JiaXRzIGNhbWVyYSlcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IGdwIG9mIHBhZHMpIHtcbiAgICAgIGlmICghZ3ApIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguYWJzKGdwLmF4ZXNbMF0gPz8gMCkgPiAwLjIpIG1vdmVYICs9IGdwLmF4ZXNbMF07XG4gICAgICBpZiAoTWF0aC5hYnMoZ3AuYXhlc1sxXSA/PyAwKSA+IDAuMikgbW92ZVkgLT0gZ3AuYXhlc1sxXTtcbiAgICB9XG5cbiAgICBpZiAobW92ZVggIT09IDAgfHwgbW92ZVkgIT09IDApIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gMy4yICogZHQ7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC54ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKHRoaXMuY29udHJvbHMudGFyZ2V0LnggKyBtb3ZlWCAqIHNwZWVkLCAtMy41LCAzLjUpO1xuICAgICAgdGhpcy5jb250cm9scy50YXJnZXQueSA9IFRIUkVFLk1hdGhVdGlscy5jbGFtcCh0aGlzLmNvbnRyb2xzLnRhcmdldC55ICsgbW92ZVkgKiBzcGVlZCwgMS41LCA2LjgpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IHcgLyBoO1xuICAgIHRoaXMuY2FtZXJhLnVwZGF0ZVByb2plY3Rpb25NYXRyaXgoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QWUsTUFBTTtBQUMxQixlQUFLLE1BQU0sT0FBTyxNQUFNO0FBQUEsUUFDMUI7QUFDQSxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxPQUFPLE1BQU07QUFDWCxhQUFLLFNBQVM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUSxNQUFNO0FBQ1osYUFBSyxTQUFTO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGdCQUFnQixDQUFDLElBQUksVUFBVTtBQUM3QixhQUFLLHVCQUF1QixJQUFJLFNBQVMsVUFBVTtBQUNuRCxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxpQkFBaUIsTUFBTTtBQUNyQixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxZQUFZLENBQUMsVUFBVTtBQUNyQixhQUFLLFNBQVMsS0FBSztBQUNuQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxpQkFBaUIsQ0FBQyxXQUFXO0FBQzNCLGFBQUssTUFBTSxnQkFBZ0IsTUFBTTtBQUNqQyxhQUFLLEdBQUcsZUFBZSxNQUFNO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGO0FBRUEsSUFBTSxTQUFTLFNBQVMsZUFBZSxhQUFhO0FBQ3BELElBQU0sTUFBTSxJQUFJLHdCQUF3QixNQUFNO0FBQzlDLEtBQUssSUFBSSxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiVEhSRUUiLCAiRXZlbnRFbWl0dGVyIiwgIlRIUkVFIiwgImNhbnZhcyIsICJjYW52YXMiXQp9Cg==
