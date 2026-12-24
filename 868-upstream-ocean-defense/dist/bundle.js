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

  // src/config.ts
  var LOGICAL_WIDTH = 1280;
  var LOGICAL_HEIGHT = 720;
  var MAX_QUARTERS = 8;
  var QUARTER_DURATION_SEC = 18;
  var STARTING_BUDGET = 360;
  var BASE_QUARTER_INCOME = 140;
  var INITIAL_OCEAN_PLASTIC_PCT = 12;
  var SEASON_NAMES = [
    "Spring",
    "Summer",
    "Autumn",
    "Winter",
    "Spring",
    "Summer",
    "Autumn",
    "Winter"
  ];
  var STORM_QUARTERS = /* @__PURE__ */ new Set([3, 6]);
  var TOOLS = {
    interceptor: {
      id: "interceptor",
      name: "Solar Interceptor",
      shortName: "Interceptor",
      slotType: "river_mouth",
      cost: 120,
      upgradeCost: 100,
      upkeep: 12,
      roiLabel: "Very High ROI",
      roiTier: "high",
      spritePath: "assets/sprites/interceptor.png",
      accentColor: "#2dd4bf",
      summary: "River-mouth barge catches 82% of macro-plastic before it reaches the ocean."
    },
    municipal: {
      id: "municipal",
      name: "Municipal Waste Hub",
      shortName: "Waste Hub",
      slotType: "urban",
      cost: 150,
      upgradeCost: 120,
      upkeep: 15,
      roiLabel: "High ROI",
      roiTier: "high",
      spritePath: "assets/sprites/municipal.png",
      accentColor: "#4ade80",
      summary: "Inland city recycling cuts plastic entering that river by 45% at the source."
    },
    packaging: {
      id: "packaging",
      name: "Packaging Redesign",
      shortName: "Redesign",
      slotType: "innovation",
      cost: 220,
      upgradeCost: 180,
      upkeep: 5,
      roiLabel: "Best Long-Term",
      roiTier: "high",
      spritePath: "assets/sprites/packaging.png",
      accentColor: "#38bdf8",
      summary: "Refill & paper swaps permanently cut plastic across ALL 4 rivers by 20%."
    },
    ocean_boom: {
      id: "ocean_boom",
      name: "Open-Ocean Boom",
      shortName: "Ocean Boom",
      slotType: "ocean",
      cost: 260,
      upgradeCost: 200,
      upkeep: 45,
      roiLabel: "Low ROI \u2022 Costly",
      roiTier: "low",
      spritePath: "assets/sprites/ocean_boom.png",
      accentColor: "#fb7185",
      summary: "Expensive sea vessel catches ~25% of scattered micro-plastics in open water."
    }
  };
  var TOOL_ORDER = ["interceptor", "municipal", "packaging", "ocean_boom"];
  function createInitialGrants() {
    return [
      {
        id: "grant_1",
        targetTons: 70,
        bonus: 160,
        title: "Clean Harbor Starter Grant",
        claimed: false
      },
      {
        id: "grant_2",
        targetTons: 190,
        bonus: 200,
        title: "Regional Watershed Resilience Grant",
        claimed: false
      },
      {
        id: "grant_3",
        targetTons: 350,
        bonus: 250,
        title: "Blue Coast Innovation Award",
        claimed: false
      }
    ];
  }
  var EDU_POPUPS = {
    interceptor_first: {
      id: "interceptor_first",
      badge: "River-Mouth Defense",
      title: "Solar River Interceptors",
      body: "Nice work! Your Solar Interceptor sits right at the river mouth, using floating guide booms and a solar-powered conveyor belt to scoop up bottles and bags while they are still bunched together in one narrow channel.",
      glossaryTerm: "Macro-Plastic",
      glossaryDef: "Large, visible plastic trash (like bottles, wrappers, and bags) that has not yet broken down into tiny pieces. It is much easier to catch in rivers than in the open ocean.",
      realWorld: "Real-world river interceptors run on 100% solar power and can extract up to 50,000 kg of trash per day in busy urban rivers."
    },
    municipal_first: {
      id: "municipal_first",
      badge: "Source Control",
      title: "Municipal Waste Collection",
      body: "By funding curbside bins and sorting stations inside the city, you stopped plastic from ever washing into the river in the first place\u2014and you took pressure off your river-mouth interceptors during storms!",
      glossaryTerm: "Watershed",
      glossaryDef: "All the land area where rainwater, drains, and streams flow downhill into the same river and out to the sea.",
      realWorld: "Cities that expand reliable trash pickup and storm-drain screens cut river litter by 40% to 70% before it ever touches water."
    },
    packaging_first: {
      id: "packaging_first",
      badge: "Upstream Innovation",
      title: "Packaging Redesign & Circular Economy",
      body: "Instead of chasing trash after it is thrown away, Packaging Redesign replaces single-use plastics with refillable or compostable materials\u2014permanently lowering plastic flow across EVERY river on the map with tiny upkeep!",
      glossaryTerm: "Upstream Solution",
      glossaryDef: "Fixing a problem at its root cause (how products are made and packaged) rather than only cleaning up the mess afterward.",
      realWorld: "Refill stations, reusable glass/metal containers, and compostable fiber wraps are the highest long-term ROI tool in climate and ocean policy."
    },
    ocean_boom_first: {
      id: "ocean_boom_first",
      badge: "ROI Reality Check",
      title: "Why Open-Ocean Booms Have Low ROI",
      body: "Notice how expensive the Open-Ocean Boom is to buy and operate ($45 every quarter!), yet it only catches a small fraction of passing micro-plastics. Once plastic leaves a river, waves and currents scatter it across thousands of miles of sea.",
      glossaryTerm: "ROI (Return on Investment) & Micro-Plastics",
      glossaryDef: "ROI measures how many tons of plastic you prevent for every $1,000 spent. Micro-plastics are tiny confetti-like fragments (< 5 mm) created when sunlight and waves break up larger plastic.",
      realWorld: 'Marine scientists call this "turning off the tap before mopping the floor": stopping plastic at ~1,000 urban rivers prevents far more pollution per dollar than sweeping the open ocean.'
    },
    storm_surge: {
      id: "storm_surge",
      badge: "Weather Alert",
      title: "Seasonal Storm Surge Incoming!",
      body: "Heavy monsoon rain is sweeping through the watershed! Fast runoff washes stored street litter into rivers, more than doubling debris flow. Watch your river mouths\u2014upgrading an Interceptor (click it again with the Interceptor tool) boosts its storm capacity!",
      glossaryTerm: "Stormwater Runoff",
      glossaryDef: "Rainwater that flows quickly over streets and roofs instead of soaking into soil, carrying loose litter straight into storm drains and rivers.",
      realWorld: "Over 60% of a river's yearly plastic discharge can happen during just a few major flood weeks each year."
    },
    grant_bonus: {
      id: "grant_bonus",
      badge: "Milestone Funding",
      title: "Municipal Grant Bonus Unlocked!",
      body: "Your high-impact cleanup results impressed local mayors and coastal foundations! They awarded extra conservation funds so you can expand upstream recycling and packaging redesign.",
      glossaryTerm: "Conservation Grant",
      glossaryDef: "Bonus funding given by cities or environmental agencies when a project proves measurable, cost-effective results.",
      realWorld: "In real coastal management, tracking tons prevented per dollar helps communities win state and international grants to scale up river defenses."
    },
    field_guide: {
      id: "field_guide",
      badge: "Strategist Field Guide",
      title: "How to Win Upstream Ocean Defense",
      body: "Goal: Complete 8 Quarters while keeping Ocean Plastic below 100% (under 35% earns 3 Stars!). Click or drag tools onto glowing slots. Click an already-built slot with the same tool to UPGRADE it to Level 2 for stronger storm defense!",
      glossaryTerm: "Smart Budget Mix",
      glossaryDef: "1) Place Solar Interceptors at river mouths first for fast ROI. 2) Add Municipal Waste Hubs at busy cities. 3) Invest in Packaging Redesign for permanent watershed-wide cuts. 4) Use Ocean Booms sparingly!",
      realWorld: "Real ocean conservation combines all four layers\u2014prioritizing upstream prevention so the ocean stays healthy for marine life."
    }
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestTonsPrevented: 0,
    bestRoi: 0,
    campaignsWon: 0,
    tutorialCompleted: false
  };

  // src/mapData.ts
  var COASTLINE_POINTS = [
    { x: 0, y: 0 },
    { x: 760, y: 0 },
    { x: 790, y: 70 },
    { x: 825, y: 145 },
    { x: 780, y: 215 },
    { x: 830, y: 295 },
    { x: 810, y: 375 },
    { x: 765, y: 440 },
    { x: 805, y: 515 },
    { x: 770, y: 600 },
    { x: 730, y: 720 },
    { x: 0, y: 720 }
  ];
  var HIGHLAND_POLYGON = [
    { x: 0, y: 0 },
    { x: 430, y: 0 },
    { x: 465, y: 120 },
    { x: 390, y: 260 },
    { x: 440, y: 410 },
    { x: 360, y: 570 },
    { x: 395, y: 720 },
    { x: 0, y: 720 }
  ];
  var FOOTHILL_POLYGON = [
    { x: 0, y: 0 },
    { x: 220, y: 0 },
    { x: 255, y: 165 },
    { x: 185, y: 330 },
    { x: 235, y: 520 },
    { x: 190, y: 720 },
    { x: 0, y: 720 }
  ];
  var RIVERS = [
    {
      id: "harbor",
      name: "Harbor River",
      cityName: "Northport City",
      baseRate: 0.72,
      width: 24,
      mouthSlotId: "mouth_harbor",
      urbanSlotId: "urban_harbor",
      points: [
        { x: 95, y: 132 },
        { x: 225, y: 148 },
        { x: 360, y: 118 },
        { x: 515, y: 148 },
        { x: 660, y: 134 },
        { x: 798, y: 152 },
        { x: 855, y: 158 }
      ]
    },
    {
      id: "metro",
      name: "Metro River",
      cityName: "Metro Heights",
      baseRate: 1.05,
      width: 30,
      mouthSlotId: "mouth_metro",
      urbanSlotId: "urban_metro",
      points: [
        { x: 110, y: 288 },
        { x: 260, y: 265 },
        { x: 415, y: 305 },
        { x: 565, y: 282 },
        { x: 695, y: 302 },
        { x: 818, y: 298 },
        { x: 878, y: 302 }
      ]
    },
    {
      id: "delta",
      name: "Delta Creek",
      cityName: "Greenvale Town",
      baseRate: 0.65,
      width: 22,
      mouthSlotId: "mouth_delta",
      urbanSlotId: "urban_delta",
      points: [
        { x: 125, y: 446 },
        { x: 265, y: 468 },
        { x: 410, y: 428 },
        { x: 560, y: 458 },
        { x: 685, y: 438 },
        { x: 775, y: 442 },
        { x: 842, y: 446 }
      ]
    },
    {
      id: "bayou",
      name: "Bayou River",
      cityName: "Suncoast City",
      baseRate: 0.85,
      width: 26,
      mouthSlotId: "mouth_bayou",
      urbanSlotId: "urban_bayou",
      points: [
        { x: 145, y: 586 },
        { x: 290, y: 562 },
        { x: 445, y: 595 },
        { x: 590, y: 568 },
        { x: 705, y: 584 },
        { x: 778, y: 588 },
        { x: 842, y: 592 }
      ]
    }
  ];
  function createInitialSlots() {
    return [
      // 4 River-Mouth Solar Interceptor Slots
      {
        id: "mouth_harbor",
        type: "river_mouth",
        label: "Harbor Mouth",
        x: 792,
        y: 152,
        riverId: "harbor",
        angle: 0.08,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "mouth_metro",
        type: "river_mouth",
        label: "Metro Estuary",
        x: 814,
        y: 298,
        riverId: "metro",
        angle: 0.02,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "mouth_delta",
        type: "river_mouth",
        label: "Delta Mouth",
        x: 770,
        y: 442,
        riverId: "delta",
        angle: 0.05,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "mouth_bayou",
        type: "river_mouth",
        label: "Bayou Mouth",
        x: 772,
        y: 588,
        riverId: "bayou",
        angle: 0.04,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      // 4 Inland Urban Municipal Waste Collection Slots
      {
        id: "urban_harbor",
        type: "urban",
        label: "Northport City",
        x: 215,
        y: 145,
        riverId: "harbor",
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "urban_metro",
        type: "urban",
        label: "Metro Heights",
        x: 245,
        y: 274,
        riverId: "metro",
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "urban_delta",
        type: "urban",
        label: "Greenvale Town",
        x: 255,
        y: 462,
        riverId: "delta",
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "urban_bayou",
        type: "urban",
        label: "Suncoast City",
        x: 280,
        y: 568,
        riverId: "bayou",
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      // 3 Packaging Redesign Innovation Hub Slots (Watershed-wide impact)
      {
        id: "innov_north",
        type: "innovation",
        label: "North Design Lab",
        x: 495,
        y: 215,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "innov_central",
        type: "innovation",
        label: "Central Refill Hub",
        x: 470,
        y: 372,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      {
        id: "innov_south",
        type: "innovation",
        label: "South Eco-Packaging",
        x: 505,
        y: 502,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0
      },
      // 3 Open-Ocean Boom Patrol Zones
      {
        id: "ocean_north",
        type: "ocean",
        label: "North Gyre Zone",
        x: 1030,
        y: 205,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 0.4
      },
      {
        id: "ocean_mid",
        type: "ocean",
        label: "Central Current",
        x: 1075,
        y: 368,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 2.1
      },
      {
        id: "ocean_south",
        type: "ocean",
        label: "South Drift Zone",
        x: 1020,
        y: 525,
        builtTool: null,
        level: 0,
        caughtTons: 0,
        wheelAngle: 0,
        pulseTimer: 0,
        patrolPhase: 4
      }
    ];
  }
  function sampleRiverPoint(river, t) {
    const pts = river.points;
    const clamped = Math.max(0, Math.min(1, t));
    const segCount = pts.length - 1;
    const scaled = clamped * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const a = pts[idx];
    const b = pts[idx + 1];
    return {
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
      angle: Math.atan2(b.y - a.y, b.x - a.x)
    };
  }

  // src/renderer.ts
  var WatershedRenderer = class {
    canvas;
    ctx;
    sprites = {};
    transform = { scale: 1, offsetX: 0, offsetY: 0, viewW: 1280, viewH: 720 };
    hoveredSlotId = null;
    dragTool = null;
    dragPointerLogical = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.preloadSprites();
      this.resize();
    }
    preloadSprites() {
      Object.keys(TOOLS).forEach((id) => {
        const img = new Image();
        img.src = TOOLS[id].spritePath;
        this.sprites[id] = img;
      });
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isPortrait = h > w * 1.05;
      const padTop = isPortrait ? 105 : 68;
      const padBottom = isPortrait ? 148 : 96;
      const availW = w;
      const availH = Math.max(180, h - padTop - padBottom);
      const scaleX = availW / LOGICAL_WIDTH;
      const scaleY = availH / LOGICAL_HEIGHT;
      const scale = Math.min(scaleX, scaleY);
      const offsetX = (w - LOGICAL_WIDTH * scale) * 0.5;
      const offsetY = padTop + (availH - LOGICAL_HEIGHT * scale) * 0.5;
      this.transform = { scale, offsetX, offsetY, viewW: w, viewH: h };
    }
    screenToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = (clientX - rect.left - this.transform.offsetX) / this.transform.scale;
      const y = (clientY - rect.top - this.transform.offsetY) / this.transform.scale;
      return { x, y };
    }
    findSlotAt(logical, sim, extraRadius = 0) {
      let best = null;
      let bestDist = 44 + extraRadius;
      for (const s of sim.slots) {
        const dx = s.x - logical.x;
        const dy = s.y - logical.y;
        const dist = Math.hypot(dx, dy);
        if (dist < bestDist) {
          bestDist = dist;
          best = s;
        }
      }
      return best;
    }
    render(sim) {
      const ctx = this.ctx;
      const { viewW, viewH, scale, offsetX, offsetY } = this.transform;
      const oceanGrad = ctx.createLinearGradient(0, 0, viewW, viewH);
      oceanGrad.addColorStop(0, "#0a3a5c");
      oceanGrad.addColorStop(0.55, "#072a46");
      oceanGrad.addColorStop(1, "#041c32");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      this.drawOcean(ctx, sim);
      this.drawWatershedLand(ctx, sim);
      this.drawRivers(ctx, sim);
      this.drawRipples(ctx, sim);
      this.drawSlots(ctx, sim);
      this.drawDebris(ctx, sim);
      this.drawMapLabels(ctx, sim);
      if (sim.stormIntensity > 0.01) {
        this.drawStormWeather(ctx, sim);
      }
      this.drawFloatingTexts(ctx, sim);
      if (this.dragTool && this.dragPointerLogical) {
        this.drawDragGhost(ctx, this.dragTool, this.dragPointerLogical);
      }
      ctx.restore();
    }
    tracePolygon(ctx, pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
    }
    drawOcean(ctx, sim) {
      const t = sim.simTime;
      ctx.save();
      const gyreX = 1135;
      const gyreY = 365;
      if (sim.oceanPlasticPct > 20) {
        const alpha = Math.min(0.32, (sim.oceanPlasticPct - 20) / 80 * 0.32);
        const pollGrad = ctx.createRadialGradient(gyreX, gyreY, 30, gyreX, gyreY, 320);
        pollGrad.addColorStop(0, `rgba(251, 113, 133, ${alpha})`);
        pollGrad.addColorStop(1, "rgba(251, 113, 133, 0)");
        ctx.fillStyle = pollGrad;
        ctx.fillRect(740, 0, 540, LOGICAL_HEIGHT);
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 2;
      ctx.setLineDash([16, 18]);
      ctx.lineDashOffset = -t * 18;
      for (let r = 90; r <= 270; r += 60) {
        ctx.beginPath();
        ctx.ellipse(gyreX, gyreY, r * 0.85, r * 1.12, 0.12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.15)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const wx = 860 + (i * 97 + t * 14) % 390;
        const wy = 65 + i * 55 % 600;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 12, wy - 4, wx + 24, wy);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawWatershedLand(ctx, sim) {
      const bleedLand = [
        { x: -600, y: -400 },
        { x: 760, y: -400 },
        ...COASTLINE_POINTS.slice(1, COASTLINE_POINTS.length - 1),
        { x: 730, y: LOGICAL_HEIGHT + 400 },
        { x: -600, y: LOGICAL_HEIGHT + 400 }
      ];
      const shoreLine = COASTLINE_POINTS.slice(1, COASTLINE_POINTS.length - 1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(shoreLine[0].x, -400);
      for (const p of shoreLine) ctx.lineTo(p.x, p.y);
      ctx.lineTo(shoreLine[shoreLine.length - 1].x, LOGICAL_HEIGHT + 400);
      ctx.lineWidth = 34;
      ctx.strokeStyle = "rgba(45, 212, 191, 0.24)";
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.lineWidth = 11;
      ctx.strokeStyle = "#e7d7a9";
      ctx.stroke();
      this.tracePolygon(ctx, bleedLand);
      const landGrad = ctx.createLinearGradient(0, 0, 820, 0);
      landGrad.addColorStop(0, "#1f4d3f");
      landGrad.addColorStop(0.55, "#2b674f");
      landGrad.addColorStop(1, "#3b7e5c");
      ctx.fillStyle = landGrad;
      ctx.fill();
      ctx.clip();
      this.tracePolygon(ctx, HIGHLAND_POLYGON);
      ctx.fillStyle = "rgba(26, 66, 52, 0.52)";
      ctx.fill();
      ctx.strokeStyle = "rgba(134, 239, 172, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      this.tracePolygon(ctx, FOOTHILL_POLYGON);
      ctx.fillStyle = "rgba(19, 52, 42, 0.56)";
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
      ctx.lineWidth = 1;
      for (let x = 80; x < 840; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, LOGICAL_HEIGHT);
        ctx.stroke();
      }
      for (let y = 80; y < LOGICAL_HEIGHT; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(840, y);
        ctx.stroke();
      }
      for (const s of sim.slots) {
        if (s.type !== "urban") continue;
        ctx.fillStyle = "rgba(15, 36, 48, 0.38)";
        ctx.beginPath();
        ctx.arc(s.x, s.y, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(203, 213, 225, 0.25)";
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + 0.3;
          const bx = s.x + Math.cos(a) * 28 - 5;
          const by = s.y + Math.sin(a) * 24 - 4;
          ctx.fillRect(bx, by, 10, 8);
        }
      }
      ctx.restore();
    }
    drawRivers(ctx, sim) {
      const t = sim.simTime;
      const flowMult = sim.stormActive ? 2.4 : 1;
      for (const river of RIVERS) {
        const pts = river.points;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = "rgba(9, 34, 46, 0.65)";
        ctx.lineWidth = river.width + 8;
        ctx.stroke();
        const waterColor = sim.stormActive ? "#0ea5e9" : "#1fa3c9";
        ctx.strokeStyle = waterColor;
        ctx.lineWidth = river.width;
        ctx.stroke();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
        ctx.lineWidth = river.width * 0.42;
        ctx.stroke();
        ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 20]);
        ctx.lineDashOffset = -t * 48 * flowMult;
        ctx.stroke();
        ctx.setLineDash([]);
        const mid = sampleRiverPoint(river, 0.52);
        ctx.font = '700 12px "ChakraPetch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(6, 25, 38, 0.72)";
        const labelW = ctx.measureText(river.name).width + 12;
        ctx.beginPath();
        ctx.roundRect(mid.x - labelW / 2, mid.y - river.width * 0.5 - 22, labelW, 18, 6);
        ctx.fill();
        ctx.fillStyle = "#d8f3ff";
        ctx.fillText(river.name, mid.x, mid.y - river.width * 0.5 - 9);
        ctx.restore();
      }
    }
    drawRipples(ctx, sim) {
      for (const rp of sim.ripples) {
        const alpha = Math.max(0, 1 - rp.life / rp.maxLife);
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = alpha * 0.75;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawSlots(ctx, sim) {
      const activeTool = this.dragTool ?? sim.selectedTool;
      const pulse = 0.5 + 0.5 * Math.sin(sim.simTime * 5.2);
      for (const slot of sim.slots) {
        const isHovered = this.hoveredSlotId === slot.id;
        const matchesTool = activeTool ? TOOLS[activeTool].slotType === slot.type : false;
        const canAct = activeTool ? sim.canPlaceAtSlot(slot, activeTool) : null;
        const isTutorialTarget = sim.tutorialStep === 1 && slot.type === "river_mouth" && !slot.builtTool || sim.tutorialStep === 2 && slot.type === "urban" && !slot.builtTool;
        let drawX = slot.x;
        let drawY = slot.y;
        if (slot.builtTool === "ocean_boom") {
          drawX += Math.sin(slot.patrolPhase) * 32;
          drawY += Math.cos(slot.patrolPhase * 0.7) * 38;
        }
        ctx.save();
        if (matchesTool || isTutorialTarget || isHovered) {
          const ringColor = isTutorialTarget ? "#fbbf24" : canAct?.ok ? TOOLS[activeTool].accentColor : "#94a3b8";
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, 28 + (isTutorialTarget || isHovered ? pulse * 6 : 0), 0, Math.PI * 2);
          ctx.fillStyle = isHovered && canAct?.ok ? "rgba(45, 212, 191, 0.26)" : "rgba(15, 42, 66, 0.35)";
          ctx.fill();
          ctx.lineWidth = isHovered || isTutorialTarget ? 3.5 : 2;
          ctx.strokeStyle = ringColor;
          ctx.setLineDash([7, 5]);
          ctx.lineDashOffset = -sim.simTime * 22;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (!slot.builtTool) {
          const zoneColors = {
            river_mouth: "#2dd4bf",
            urban: "#4ade80",
            innovation: "#38bdf8",
            ocean: "#fb7185"
          };
          const zc = zoneColors[slot.type];
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, 17, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(8, 28, 44, 0.78)";
          ctx.fill();
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = zc;
          ctx.stroke();
          ctx.strokeStyle = zc;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(slot.x - 6, slot.y);
          ctx.lineTo(slot.x + 6, slot.y);
          ctx.moveTo(slot.x, slot.y - 6);
          ctx.lineTo(slot.x, slot.y + 6);
          ctx.stroke();
          ctx.font = '700 11px "VarelaRound", sans-serif';
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(6, 22, 36, 0.78)";
          const tw = ctx.measureText(slot.label).width + 10;
          ctx.beginPath();
          ctx.roundRect(slot.x - tw / 2, slot.y + 20, tw, 16, 5);
          ctx.fill();
          ctx.fillStyle = "#e0f2fe";
          ctx.fillText(slot.label, slot.x, slot.y + 32);
        } else {
          const cfg = TOOLS[slot.builtTool];
          const img = this.sprites[slot.builtTool];
          if (slot.builtTool === "municipal") {
            ctx.beginPath();
            ctx.arc(drawX, drawY, 44 + pulse * 4, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(74, 222, 128, 0.38)";
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (slot.builtTool === "ocean_boom") {
            const rad = slot.level >= 2 ? 46 : 36;
            ctx.beginPath();
            ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(251, 113, 133, 0.12)";
            ctx.fill();
            ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
          if (slot.builtTool === "interceptor") {
            ctx.save();
            ctx.translate(drawX, drawY);
            ctx.rotate(slot.angle ?? 0);
            for (const wy of [-22, 22]) {
              ctx.save();
              ctx.translate(-4, wy);
              ctx.rotate(slot.wheelAngle);
              ctx.strokeStyle = "#fbbf24";
              ctx.lineWidth = 2.5;
              for (let k = 0; k < 4; k++) {
                const a = k * Math.PI / 2;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * -6, Math.sin(a) * -6);
                ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6);
                ctx.stroke();
              }
              ctx.restore();
            }
            ctx.restore();
          }
          ctx.save();
          ctx.translate(drawX, drawY);
          const popScale = 1 + slot.pulseTimer * 0.22;
          ctx.scale(popScale, popScale);
          if (slot.builtTool === "interceptor") {
            ctx.rotate((slot.angle ?? 0) + Math.PI);
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, -36, -18, 72, 36);
            }
          } else if (slot.builtTool === "ocean_boom") {
            ctx.rotate(Math.sin(slot.patrolPhase) * 0.25);
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, -28, -28, 56, 56);
            }
          } else {
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, -26, -26, 52, 52);
            }
          }
          ctx.restore();
          ctx.fillStyle = slot.level >= 2 ? "#fbbf24" : cfg.accentColor;
          ctx.beginPath();
          ctx.roundRect(drawX + 14, drawY - 26, 26, 15, 5);
          ctx.fill();
          ctx.font = '700 10px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = "#041c2c";
          ctx.fillText(`L${slot.level}`, drawX + 27, drawY - 15);
        }
        if (isHovered && canAct && canAct.ok) {
          const tag = canAct.isUpgrade ? `Upgrade $${canAct.cost}` : `Build $${canAct.cost}`;
          ctx.font = '700 12px "SpaceMono", monospace';
          ctx.textAlign = "center";
          const tw = ctx.measureText(tag).width + 14;
          ctx.fillStyle = "rgba(6, 28, 42, 0.94)";
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(slot.x - tw / 2, slot.y - 46, tw, 22, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#4ade80";
          ctx.fillText(tag, slot.x, slot.y - 31);
        }
        ctx.restore();
      }
    }
    drawDebris(ctx, sim) {
      for (const p of sim.debris) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.kind === "macro") {
          ctx.strokeStyle = "rgba(6, 20, 34, 0.75)";
          ctx.lineWidth = 1.2;
          if (p.shape === "bottle") {
            ctx.beginPath();
            ctx.roundRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7, 2);
            ctx.fill();
            ctx.stroke();
          } else if (p.shape === "bag") {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.45, p.size, p.size * 0.9);
            ctx.strokeRect(-p.size * 0.5, -p.size * 0.45, p.size, p.size * 0.9);
          }
        } else {
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawMapLabels(ctx, sim) {
      ctx.save();
      ctx.font = '700 13px "ChakraPetch", sans-serif';
      ctx.letterSpacing = "1px";
      const drawZoneTitle = (x, y, text, sub, color) => {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(6, 24, 38, 0.68)";
        const w = Math.max(ctx.measureText(text).width, ctx.measureText(sub).width) + 20;
        ctx.beginPath();
        ctx.roundRect(x - w / 2, y - 14, w, 34, 8);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        ctx.font = '400 11px "VarelaRound", sans-serif';
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(sub, x, y + 14);
        ctx.font = '700 13px "ChakraPetch", sans-serif';
      };
      drawZoneTitle(240, 52, "INLAND WATERSHED", "Municipal Waste & Redesign", "#4ade80");
      drawZoneTitle(790, 52, "RIVER MOUTHS", "High-ROI Macro Interception", "#2dd4bf");
      drawZoneTitle(
        1080,
        52,
        "OPEN OCEAN GYRE",
        sim.oceanPlasticPct >= 50 ? "High Micro-Plastic Dispersion!" : "Scattered Micro-Plastics",
        "#fb7185"
      );
      ctx.restore();
    }
    drawStormWeather(ctx, sim) {
      const a = sim.stormIntensity;
      ctx.save();
      ctx.fillStyle = `rgba(10, 24, 44, ${0.28 * a})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * a})`;
      ctx.lineWidth = 1.6;
      const t = sim.simTime * 520;
      for (let i = 0; i < 48; i++) {
        const rx = (i * 73 + t * 0.45) % (LOGICAL_WIDTH + 100) - 50;
        const ry = (i * 97 + t) % (LOGICAL_HEIGHT + 100) - 50;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 26);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawFloatingTexts(ctx, sim) {
      ctx.save();
      ctx.font = '700 14px "SpaceMono", monospace';
      ctx.textAlign = "center";
      for (const ft of sim.floatingTexts) {
        const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(4, 18, 30, 0.85)";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();
    }
    drawDragGhost(ctx, tool, pos) {
      const img = this.sprites[tool];
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(10, 34, 54, 0.6)";
      ctx.fill();
      ctx.strokeStyle = TOOLS[tool].accentColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      if (img && img.complete && img.naturalWidth > 0) {
        if (tool === "interceptor") {
          ctx.drawImage(img, pos.x - 32, pos.y - 16, 64, 32);
        } else {
          ctx.drawImage(img, pos.x - 24, pos.y - 24, 48, 48);
        }
      }
      ctx.restore();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var MACRO_COLORS = ["#fb7185", "#fbbf24", "#f8fafc", "#38bdf8", "#fb923c"];
  var MACRO_SHAPES = ["bottle", "bag", "wrapper"];
  var WatershedSimulation = class extends eventemitter3_default {
    screen = "title";
    budget = STARTING_BUDGET;
    totalSpent = 0;
    upstreamSpent = 0;
    oceanSpent = 0;
    tonsPrevented = 0;
    tonsEscaped = 0;
    oceanPlasticPct = INITIAL_OCEAN_PLASTIC_PCT;
    quarter = 1;
    quarterTimer = QUARTER_DURATION_SEC;
    simTime = 0;
    speedMultiplier = 1;
    paused = false;
    modalPaused = false;
    stormWarning = false;
    stormActive = false;
    stormIntensity = 0;
    // 0..1 smooth visual ramp
    tutorialStep = 0;
    // 0 = off, 1 = place interceptor, 2 = place municipal, 3 = ready tip
    selectedTool = null;
    slots = createInitialSlots();
    debris = [];
    floatingTexts = [];
    ripples = [];
    grants = createInitialGrants();
    shownPopups = /* @__PURE__ */ new Set();
    spawnAccum = {};
    nextDebrisId = 1;
    rngState = 1337;
    collectSfxCooldown = 0;
    constructor() {
      super();
      this.seedAmbientDebris();
    }
    rand() {
      this.rngState = this.rngState * 48271 % 2147483647;
      return (this.rngState - 1) / 2147483646;
    }
    seedAmbientDebris() {
      this.debris = [];
      for (const river of RIVERS) {
        this.spawnAccum[river.id] = 0;
        for (let i = 0; i < 4; i++) {
          const t = 0.1 + i * 0.22;
          const pos = sampleRiverPoint(river, t);
          this.debris.push({
            id: this.nextDebrisId++,
            kind: "macro",
            riverId: river.id,
            t,
            x: pos.x,
            y: pos.y + (this.rand() - 0.5) * 10,
            vx: 0,
            vy: 0,
            size: 5 + this.rand() * 3,
            color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
            shape: MACRO_SHAPES[Math.floor(this.rand() * MACRO_SHAPES.length)],
            rotation: this.rand() * Math.PI * 2,
            vRot: (this.rand() - 0.5) * 2.2,
            tons: 1.6,
            age: 0,
            caught: false
          });
        }
      }
      for (let i = 0; i < 22; i++) {
        this.debris.push({
          id: this.nextDebrisId++,
          kind: "micro",
          riverId: "ocean",
          t: 1,
          x: 880 + this.rand() * 370,
          y: 85 + this.rand() * 550,
          vx: 5 + this.rand() * 9,
          vy: (this.rand() - 0.5) * 10,
          size: 1.9 + this.rand() * 1.4,
          color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
          shape: "speck",
          rotation: 0,
          vRot: 0,
          tons: 0.35,
          age: this.rand() * 15,
          caught: false
        });
      }
    }
    startCampaign(showTutorial = true) {
      this.screen = "playing";
      this.budget = STARTING_BUDGET;
      this.totalSpent = 0;
      this.upstreamSpent = 0;
      this.oceanSpent = 0;
      this.tonsPrevented = 0;
      this.tonsEscaped = 0;
      this.oceanPlasticPct = INITIAL_OCEAN_PLASTIC_PCT;
      this.quarter = 1;
      this.quarterTimer = QUARTER_DURATION_SEC;
      this.speedMultiplier = 1;
      this.paused = false;
      this.modalPaused = false;
      this.stormWarning = false;
      this.stormActive = false;
      this.stormIntensity = 0;
      this.slots = createInitialSlots();
      this.grants = createInitialGrants();
      this.floatingTexts = [];
      this.ripples = [];
      this.shownPopups.clear();
      this.rngState = 1337;
      this.seedAmbientDebris();
      this.tutorialStep = showTutorial ? 1 : 0;
      this.selectedTool = showTutorial ? "interceptor" : null;
      this.emit("stateChanged");
    }
    selectTool(tool) {
      if (this.screen !== "playing") return;
      this.selectedTool = this.selectedTool === tool ? null : tool;
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.tutorialStep = 0;
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    advanceTutorialFinal() {
      if (this.tutorialStep === 3) {
        this.tutorialStep = 0;
        this.emit("sfx", "click");
        this.emit("stateChanged");
      }
    }
    getUpkeepPerQuarter() {
      let total = 0;
      for (const s of this.slots) {
        if (s.builtTool) {
          const cfg = TOOLS[s.builtTool];
          total += cfg.upkeep * (s.level === 2 ? 1.5 : 1);
        }
      }
      return Math.round(total);
    }
    getRoiTonsPer1k() {
      if (this.totalSpent <= 0) return 0;
      return this.tonsPrevented / this.totalSpent * 1e3;
    }
    getNextGrant() {
      return this.grants.find((g) => !g.claimed) ?? null;
    }
    getPackagingReductionFactor() {
      let levelSum = 0;
      for (const s of this.slots) {
        if (s.builtTool === "packaging") {
          levelSum += s.level;
        }
      }
      return Math.max(0.38, 1 - levelSum * 0.18);
    }
    getRiverReductionFactor(riverId) {
      const urban = this.slots.find((s) => s.type === "urban" && s.riverId === riverId);
      let factor = this.getPackagingReductionFactor();
      if (urban && urban.builtTool === "municipal") {
        factor *= urban.level >= 2 ? 0.3 : 0.55;
      }
      return factor;
    }
    canPlaceAtSlot(slot, tool) {
      const cfg = TOOLS[tool];
      if (slot.type !== cfg.slotType) {
        return { ok: false, cost: cfg.cost, isUpgrade: false, reason: "Wrong zone" };
      }
      if (slot.builtTool === null) {
        if (this.budget < cfg.cost) {
          return { ok: false, cost: cfg.cost, isUpgrade: false, reason: "Need more budget" };
        }
        return { ok: true, cost: cfg.cost, isUpgrade: false };
      }
      if (slot.builtTool === tool && slot.level < 2) {
        if (this.budget < cfg.upgradeCost) {
          return { ok: false, cost: cfg.upgradeCost, isUpgrade: true, reason: "Need more budget" };
        }
        return { ok: true, cost: cfg.upgradeCost, isUpgrade: true };
      }
      return { ok: false, cost: 0, isUpgrade: false, reason: "Max level" };
    }
    placeAtSlot(slotId, explicitTool) {
      if (this.screen !== "playing") return false;
      const slot = this.slots.find((s) => s.id === slotId);
      if (!slot) return false;
      const tool = explicitTool ?? this.selectedTool;
      if (!tool) {
        const matching = Object.keys(TOOLS).find((id) => TOOLS[id].slotType === slot.type) ?? null;
        if (matching) {
          this.selectedTool = matching;
          this.emit("sfx", "click");
          this.emit("stateChanged");
        }
        return false;
      }
      const check = this.canPlaceAtSlot(slot, tool);
      if (!check.ok) {
        this.emit("sfx", "error");
        this.addFloatingText(slot.x, slot.y - 24, check.reason ?? "Cannot place", "#fb7185");
        return false;
      }
      const cfg = TOOLS[tool];
      this.budget -= check.cost;
      this.totalSpent += check.cost;
      if (tool === "ocean_boom") {
        this.oceanSpent += check.cost;
      } else {
        this.upstreamSpent += check.cost;
      }
      slot.builtTool = tool;
      slot.level = check.isUpgrade ? 2 : 1;
      slot.pulseTimer = 1;
      this.emit("sfx", "place");
      this.addFloatingText(
        slot.x,
        slot.y - 26,
        check.isUpgrade ? `Upgraded Lv2! -$${check.cost}` : `${cfg.shortName} -$${check.cost}`,
        cfg.accentColor
      );
      this.ripples.push({
        x: slot.x,
        y: slot.y,
        radius: 12,
        maxRadius: tool === "packaging" ? 240 : 75,
        color: cfg.accentColor,
        life: 0,
        maxLife: tool === "packaging" ? 1.1 : 0.65
      });
      if (this.tutorialStep === 1 && tool === "interceptor") {
        this.tutorialStep = 2;
        this.selectedTool = "municipal";
        this.triggerEduPopup("interceptor_first");
      } else if (this.tutorialStep === 2 && tool === "municipal") {
        this.tutorialStep = 3;
        this.triggerEduPopup("municipal_first");
      } else {
        if (tool === "interceptor") this.triggerEduPopup("interceptor_first");
        if (tool === "municipal") this.triggerEduPopup("municipal_first");
        if (tool === "packaging") this.triggerEduPopup("packaging_first");
        if (tool === "ocean_boom") this.triggerEduPopup("ocean_boom_first");
      }
      this.emit("stateChanged");
      return true;
    }
    triggerEduPopup(key, force = false) {
      const popup = EDU_POPUPS[key];
      if (!popup) return;
      if (!force && this.shownPopups.has(key)) return;
      this.shownPopups.add(key);
      this.modalPaused = true;
      this.emit("eduPopup", popup);
      this.emit("stateChanged");
    }
    dismissEduPopup() {
      if (this.modalPaused) {
        this.modalPaused = false;
        this.emit("sfx", "click");
        this.emit("stateChanged");
      }
    }
    addFloatingText(x, y, text, color) {
      this.floatingTexts.push({ x, y, text, color, life: 0, maxLife: 1.45 });
    }
    update(rawDt) {
      const clampedDt = Math.min(rawDt, 0.05);
      this.simTime += clampedDt;
      if (this.screen === "title") {
        this.updateDebris(clampedDt * 0.65, false);
        return;
      }
      if (this.screen !== "playing" || this.paused || this.modalPaused) {
        return;
      }
      const dt = clampedDt * this.speedMultiplier;
      if (this.collectSfxCooldown > 0) this.collectSfxCooldown -= clampedDt;
      this.quarterTimer -= dt;
      const isStormQuarter = STORM_QUARTERS.has(this.quarter);
      const nextIsStorm = STORM_QUARTERS.has(this.quarter + 1);
      if (!this.stormWarning && nextIsStorm && this.quarterTimer <= 5.2) {
        this.stormWarning = true;
        this.emit("sfx", "storm");
        this.triggerEduPopup("storm_surge");
      }
      this.stormActive = isStormQuarter && this.quarterTimer > 2.5;
      if (this.stormActive) {
        this.stormWarning = false;
        this.stormIntensity = Math.min(1, this.stormIntensity + dt * 1.4);
      } else {
        this.stormIntensity = Math.max(0, this.stormIntensity - dt * 1.1);
      }
      this.spawnRiverDebris(dt);
      this.updateDebris(dt, true);
      this.updateSlots(dt);
      this.updateEffects(dt);
      this.checkGrants();
      if (this.quarterTimer <= 0) {
        this.completeQuarter();
      }
      if (this.oceanPlasticPct >= 100) {
        this.oceanPlasticPct = 100;
        this.finishCampaign(false);
      }
    }
    completeQuarter() {
      const upkeep = this.getUpkeepPerQuarter();
      const netIncome = BASE_QUARTER_INCOME - upkeep;
      this.budget = Math.max(0, this.budget + netIncome);
      if (upkeep > 0) {
        this.totalSpent += upkeep;
        for (const s of this.slots) {
          if (!s.builtTool) continue;
          const cost = TOOLS[s.builtTool].upkeep * (s.level === 2 ? 1.5 : 1);
          if (s.builtTool === "ocean_boom") this.oceanSpent += cost;
          else this.upstreamSpent += cost;
        }
      }
      if (this.quarter >= MAX_QUARTERS) {
        this.finishCampaign(true);
        return;
      }
      this.quarter += 1;
      this.quarterTimer = QUARTER_DURATION_SEC;
      if (STORM_QUARTERS.has(this.quarter)) {
        this.stormActive = true;
        this.stormWarning = false;
        this.emit("sfx", "storm");
      }
      this.addFloatingText(
        640,
        120,
        `Quarter ${this.quarter}: +$${BASE_QUARTER_INCOME} funding (-$${upkeep} upkeep)`,
        "#4ade80"
      );
      this.emit("stateChanged");
    }
    checkGrants() {
      for (const grant of this.grants) {
        if (!grant.claimed && this.tonsPrevented >= grant.targetTons) {
          grant.claimed = true;
          this.budget += grant.bonus;
          this.emit("sfx", "grant");
          this.emit("grantBanner", `\u{1F3C6} ${grant.title} Unlocked! +$${grant.bonus} Funding`);
          this.addFloatingText(640, 220, `GRANT BONUS +$${grant.bonus}!`, "#4ade80");
          this.triggerEduPopup("grant_bonus");
          this.emit("stateChanged");
        }
      }
    }
    finishCampaign(won) {
      this.screen = "gameover";
      this.stormActive = false;
      this.stormWarning = false;
      let stars = 1;
      if (won) {
        if (this.oceanPlasticPct <= 35 && this.tonsPrevented >= 260) stars = 3;
        else if (this.oceanPlasticPct <= 60) stars = 2;
        this.emit("sfx", "victory");
      } else {
        stars = 0;
        this.emit("sfx", "error");
      }
      this.emit("campaignEnd", won, stars);
      this.emit("stateChanged");
    }
    spawnRiverDebris(dt) {
      const stormMult = this.stormActive ? 2.25 : 1;
      for (const river of RIVERS) {
        const reduction = this.getRiverReductionFactor(river.id);
        const rawRate = river.baseRate * stormMult;
        const effectiveRate = rawRate * reduction;
        const preventedRate = rawRate - effectiveRate;
        if (preventedRate > 0) {
          this.tonsPrevented += preventedRate * 1.6 * dt;
        }
        this.spawnAccum[river.id] = (this.spawnAccum[river.id] ?? 0) + effectiveRate * dt;
        while (this.spawnAccum[river.id] >= 1) {
          this.spawnAccum[river.id] -= 1;
          const startPos = sampleRiverPoint(river, 0.04);
          this.debris.push({
            id: this.nextDebrisId++,
            kind: "macro",
            riverId: river.id,
            t: 0.04,
            x: startPos.x,
            y: startPos.y + (this.rand() - 0.5) * (river.width * 0.45),
            vx: 0,
            vy: 0,
            size: 5 + this.rand() * 3.2,
            color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
            shape: MACRO_SHAPES[Math.floor(this.rand() * MACRO_SHAPES.length)],
            rotation: this.rand() * Math.PI * 2,
            vRot: (this.rand() - 0.5) * 2.5,
            tons: 1.6,
            age: 0,
            caught: false
          });
        }
      }
    }
    updateDebris(dt, gameplayActive) {
      const flowSpeed = this.stormActive ? 0.21 : 0.115;
      const spawnedMicros = [];
      for (const p of this.debris) {
        if (p.caught) continue;
        p.age += dt;
        p.rotation += p.vRot * dt;
        if (p.kind === "macro") {
          const river = RIVERS.find((r) => r.id === p.riverId);
          if (!river) {
            p.caught = true;
            continue;
          }
          const prevT = p.t;
          p.t += flowSpeed * dt;
          const pos = sampleRiverPoint(river, Math.min(1, p.t));
          const wobble = Math.sin(p.age * 4 + p.id) * (river.width * 0.16);
          p.x = pos.x;
          p.y = pos.y + wobble;
          if (gameplayActive && prevT < 0.84 && p.t >= 0.84) {
            const mouthSlot = this.slots.find((s) => s.id === river.mouthSlotId);
            if (mouthSlot && mouthSlot.builtTool === "interceptor") {
              const baseCatch = mouthSlot.level >= 2 ? 0.95 : 0.82;
              const stormPenalty = this.stormActive ? mouthSlot.level >= 2 ? 0.05 : 0.22 : 0;
              const catchProb = baseCatch - stormPenalty;
              if (this.rand() < catchProb) {
                p.caught = true;
                mouthSlot.caughtTons += p.tons;
                this.tonsPrevented += p.tons;
                if (this.collectSfxCooldown <= 0) {
                  this.emit("sfx", "collect");
                  this.collectSfxCooldown = 0.22;
                }
                if (this.rand() < 0.28) {
                  this.addFloatingText(mouthSlot.x, mouthSlot.y - 24, `+${p.tons.toFixed(1)}t`, "#2dd4bf");
                }
                continue;
              }
            }
          }
          if (p.t >= 1) {
            p.caught = true;
            if (gameplayActive) {
              this.tonsEscaped += p.tons;
              this.oceanPlasticPct = Math.min(100, this.oceanPlasticPct + p.tons * 0.48);
            }
            const shardCount = 4;
            for (let i = 0; i < shardCount; i++) {
              const angle = (this.rand() - 0.5) * 1.4;
              const speed = 12 + this.rand() * 18;
              spawnedMicros.push({
                id: this.nextDebrisId++,
                kind: "micro",
                riverId: "ocean",
                t: 1,
                x: p.x + (this.rand() - 0.5) * 14,
                y: p.y + (this.rand() - 0.5) * 18,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 1.8 + this.rand() * 1.3,
                color: p.color,
                shape: "speck",
                rotation: 0,
                vRot: 0,
                tons: p.tons / shardCount,
                age: 0,
                caught: false
              });
            }
          }
        } else {
          const swirlY = Math.sin(p.age * 0.7 + p.x * 0.015) * 8;
          p.x += p.vx * dt;
          p.y += (p.vy + swirlY) * dt;
          if (gameplayActive) {
            for (const slot of this.slots) {
              if (slot.builtTool !== "ocean_boom") continue;
              const bx = slot.x + Math.sin(slot.patrolPhase) * 32;
              const by = slot.y + Math.cos(slot.patrolPhase * 0.7) * 38;
              const dx = p.x - bx;
              const dy = p.y - by;
              const radius = slot.level >= 2 ? 46 : 36;
              if (dx * dx + dy * dy < radius * radius) {
                const catchChance = slot.level >= 2 ? 0.38 : 0.24;
                if (this.rand() < catchChance) {
                  p.caught = true;
                  slot.caughtTons += p.tons;
                  this.tonsPrevented += p.tons;
                  this.oceanPlasticPct = Math.max(0, this.oceanPlasticPct - p.tons * 0.28);
                  break;
                }
              }
            }
          }
          if (p.x > 1300 || p.y < 20 || p.y > 700 || p.age > 28) {
            p.caught = true;
          }
        }
      }
      if (spawnedMicros.length > 0) {
        this.debris.push(...spawnedMicros);
      }
      if (this.debris.length > 260) {
        this.debris = this.debris.filter((d) => !d.caught).slice(-220);
      } else {
        this.debris = this.debris.filter((d) => !d.caught);
      }
    }
    updateSlots(dt) {
      const wheelRate = this.stormActive ? 6.5 : 3.2;
      for (const s of this.slots) {
        if (s.builtTool === "interceptor") {
          s.wheelAngle += wheelRate * dt;
        } else if (s.builtTool === "ocean_boom") {
          s.patrolPhase += dt * 0.75;
        }
        if (s.pulseTimer > 0) {
          s.pulseTimer = Math.max(0, s.pulseTimer - dt * 1.8);
        }
      }
    }
    updateEffects(dt) {
      for (const ft of this.floatingTexts) {
        ft.life += dt;
        ft.y -= 26 * dt;
      }
      this.floatingTexts = this.floatingTexts.filter((ft) => ft.life < ft.maxLife);
      for (const rp of this.ripples) {
        rp.life += dt;
        const p = rp.life / rp.maxLife;
        rp.radius = 12 + (rp.maxRadius - 12) * (1 - Math.pow(1 - p, 3));
      }
      this.ripples = this.ripples.filter((rp) => rp.life < rp.maxLife);
    }
    getSeasonLabel() {
      const season = SEASON_NAMES[(this.quarter - 1) % SEASON_NAMES.length];
      return `Q${this.quarter} / ${MAX_QUARTERS} \u2022 ${season}`;
    }
    getSnapshot() {
      const deployedCount = this.slots.filter((s) => s.builtTool !== null).length;
      return {
        screen: this.screen,
        score: Math.round(this.tonsPrevented),
        lives: Math.max(0, Math.round(100 - this.oceanPlasticPct)),
        budget: Math.round(this.budget),
        tonsPrevented: Number(this.tonsPrevented.toFixed(1)),
        tonsEscaped: Number(this.tonsEscaped.toFixed(1)),
        roiTonsPer1k: Number(this.getRoiTonsPer1k().toFixed(1)),
        oceanPlasticPct: Math.round(this.oceanPlasticPct),
        quarter: this.quarter,
        maxQuarters: MAX_QUARTERS,
        stormActive: this.stormActive,
        stormWarning: this.stormWarning,
        tutorialStep: this.tutorialStep,
        paused: this.paused || this.modalPaused,
        deployedCount,
        player: {
          selectedTool: this.selectedTool,
          upstreamSpent: Math.round(this.upstreamSpent),
          oceanSpent: Math.round(this.oceanSpent)
        }
      };
    }
  };

  // src/ui.ts
  var GameUiController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.hudHintText.textContent = this.isTouch ? "\u2022 Tap or drag a tool onto glowing slots" : "\u2022 Click or drag a tool onto glowing map slots (Keys 1-4)";
      this.buildToolDock();
      this.bindEvents();
    }
    callbacks;
    topHud = document.getElementById("top-hud");
    bottomArea = document.getElementById("bottom-area");
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best-record");
    toolDock = document.getElementById("tool-dock");
    hudBudget = document.getElementById("hud-budget");
    hudTons = document.getElementById("hud-tons");
    hudRoi = document.getElementById("hud-roi");
    hudOceanFill = document.getElementById("hud-ocean-fill");
    hudOceanPct = document.getElementById("hud-ocean-pct");
    hudQuarter = document.getElementById("hud-quarter");
    hudTimer = document.getElementById("hud-timer");
    hudGrantTarget = document.getElementById("hud-grant-target");
    hudUpkeep = document.getElementById("hud-upkeep");
    hudHintText = document.getElementById("hud-hint-text");
    btnSpeed = document.getElementById("btn-speed");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialText = document.getElementById("tutorial-text");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    stormBanner = document.getElementById("storm-banner");
    stormText = document.getElementById("storm-text");
    grantBanner = document.getElementById("grant-banner");
    grantText = document.getElementById("grant-text");
    eduModal = document.getElementById("edu-modal");
    eduBadge = document.getElementById("edu-badge");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduGlossary = document.getElementById("edu-glossary");
    eduRealWorld = document.getElementById("edu-realworld");
    btnEduClose = document.getElementById("btn-edu-close");
    endModal = document.getElementById("end-modal");
    endBadge = document.getElementById("end-badge");
    endTitle = document.getElementById("end-title");
    endSub = document.getElementById("end-sub");
    endMetrics = document.getElementById("end-metrics");
    endTakeaway = document.getElementById("end-takeaway");
    toolButtons = /* @__PURE__ */ new Map();
    grantBannerTimeout = null;
    isTouch = false;
    buildToolDock() {
      this.toolDock.innerHTML = "";
      for (const id of TOOL_ORDER) {
        const cfg = TOOLS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-card";
        btn.dataset.tool = id;
        btn.title = cfg.summary;
        btn.innerHTML = `
        <img class="tool-icon" src="${cfg.spritePath}" alt="${cfg.name}" draggable="false" />
        <div class="tool-meta">
          <span class="tool-name">${cfg.name}</span>
          <span class="tool-cost">$${cfg.cost} <small style="color:#9ec5db;">($${cfg.upkeep}/Q)</small></span>
          <span class="tool-roi ${cfg.roiTier === "low" ? "low" : "high"}">${cfg.roiLabel}</span>
        </div>
      `;
        let startX = 0;
        let startY = 0;
        let dragging = false;
        btn.addEventListener("pointerdown", (e) => {
          startX = e.clientX;
          startY = e.clientY;
          dragging = false;
          const onMove = (me) => {
            if (!dragging && Math.hypot(me.clientX - startX, me.clientY - startY) > 10) {
              dragging = true;
              this.callbacks.onDragStart(id, me.clientX, me.clientY);
            }
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            if (!dragging) {
              this.callbacks.onSelectTool(id);
            }
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onUp);
        });
        this.toolDock.appendChild(btn);
        this.toolButtons.set(id, btn);
      }
    }
    bindEvents() {
      document.getElementById("btn-start").addEventListener("click", () => this.callbacks.onStart());
      document.getElementById("btn-restart").addEventListener("click", () => this.callbacks.onRestart());
      this.btnSpeed.addEventListener("click", () => this.callbacks.onToggleSpeed());
      this.btnPause.addEventListener("click", () => this.callbacks.onTogglePause());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteVisual(muted);
      });
      this.btnGuide.addEventListener("click", () => this.callbacks.onOpenGuide());
      this.btnEduClose.addEventListener("click", () => {
        this.hideEduPopup();
        this.callbacks.onCloseEdu();
      });
      this.btnTutSkip.addEventListener("click", () => this.callbacks.onSkipTutorial());
      this.btnTutNext.addEventListener("click", () => this.callbacks.onFinishTutorial());
    }
    setMuteVisual(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
      this.btnMute.classList.toggle("active", !muted);
    }
    showBestRecord(record) {
      if (record.bestTonsPrevented > 0) {
        this.titleBest.textContent = `Personal Best: ${record.bestTonsPrevented.toFixed(0)} tons prevented \u2022 Peak ROI: ${record.bestRoi.toFixed(1)} t/$1k`;
      } else {
        this.titleBest.textContent = "Interactive tutorial included \u2022 Saves your conservation record";
      }
    }
    sync(sim) {
      const playing = sim.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", sim.screen !== "title");
      this.topHud.style.display = playing ? "flex" : "none";
      this.bottomArea.style.display = playing ? "flex" : "none";
      if (!playing) {
        this.tutorialBanner.style.display = "none";
        this.stormBanner.style.display = "none";
        return;
      }
      this.hudBudget.textContent = `$${Math.round(sim.budget)}`;
      this.hudTons.textContent = `${sim.tonsPrevented.toFixed(1)} t`;
      this.hudRoi.textContent = `${sim.getRoiTonsPer1k().toFixed(1)} t/$1k`;
      const pct = Math.round(sim.oceanPlasticPct);
      this.hudOceanPct.textContent = `${pct}%`;
      this.hudOceanPct.classList.toggle("ocean-warn", pct >= 60);
      this.hudOceanFill.style.width = `${Math.min(100, pct)}%`;
      this.hudQuarter.textContent = sim.getSeasonLabel();
      this.hudTimer.textContent = `${Math.ceil(Math.max(0, sim.quarterTimer))}s left`;
      this.btnSpeed.textContent = `${sim.speedMultiplier}\xD7`;
      this.btnSpeed.classList.toggle("active", sim.speedMultiplier > 1);
      this.btnPause.textContent = sim.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", sim.paused);
      const nextGrant = sim.getNextGrant();
      this.hudGrantTarget.textContent = nextGrant ? `${nextGrant.targetTons} t (+$${nextGrant.bonus})` : "All Grants Earned!";
      this.hudUpkeep.textContent = `$${sim.getUpkeepPerQuarter()}/Q`;
      for (const id of TOOL_ORDER) {
        const btn = this.toolButtons.get(id);
        const cfg = TOOLS[id];
        btn.classList.toggle("selected", sim.selectedTool === id);
        btn.classList.toggle("cant-afford", sim.budget < cfg.cost);
        const pulse = sim.tutorialStep === 1 && id === "interceptor" || sim.tutorialStep === 2 && id === "municipal";
        btn.classList.toggle("tutorial-pulse", pulse);
      }
      if (sim.tutorialStep === 1) {
        this.tutorialBanner.style.display = "flex";
        this.btnTutNext.style.display = "none";
        this.tutorialText.innerHTML = "<strong>Step 1 / 3:</strong> Place a <strong>Solar Interceptor</strong> on any glowing <strong>River Mouth</strong> to catch macro-plastics before they reach the ocean!";
      } else if (sim.tutorialStep === 2) {
        this.tutorialBanner.style.display = "flex";
        this.btnTutNext.style.display = "none";
        this.tutorialText.innerHTML = "<strong>Step 2 / 3:</strong> Now place a <strong>Municipal Waste Hub</strong> at an inland city to stop plastic entering the river at its source!";
      } else if (sim.tutorialStep === 3) {
        this.tutorialBanner.style.display = "flex";
        this.btnTutNext.style.display = "inline-flex";
        this.tutorialText.innerHTML = "<strong>Step 3 / 3:</strong> Great strategy! Watch for <strong>Storm Surges</strong> (click a built unit again to upgrade to Lv2) and unlock <strong>Municipal Grants</strong>!";
      } else {
        this.tutorialBanner.style.display = "none";
      }
      if (sim.stormActive) {
        this.stormBanner.style.display = "flex";
        this.stormText.textContent = "\u26A1 STORM SURGE ACTIVE! River plastic flow doubled \u2014 upgrade River Interceptors if needed!";
      } else if (sim.stormWarning) {
        this.stormBanner.style.display = "flex";
        this.stormText.textContent = "\u{1F327}\uFE0F Storm Surge Approaching! Heavy rain will double river debris next quarter.";
      } else {
        this.stormBanner.style.display = "none";
      }
    }
    showGrantBanner(text) {
      this.grantText.textContent = text;
      this.grantBanner.style.display = "flex";
      if (this.grantBannerTimeout) window.clearTimeout(this.grantBannerTimeout);
      this.grantBannerTimeout = window.setTimeout(() => {
        this.grantBanner.style.display = "none";
      }, 4500);
    }
    showEduPopup(popup) {
      this.eduBadge.textContent = popup.badge;
      this.eduTitle.textContent = popup.title;
      this.eduBody.textContent = popup.body;
      this.eduGlossary.innerHTML = `<strong>Plain-Language Term \u2014 ${popup.glossaryTerm}:</strong> ${popup.glossaryDef}`;
      this.eduRealWorld.innerHTML = `<strong>Real-World Connection:</strong> ${popup.realWorld}`;
      this.eduModal.classList.remove("hidden");
    }
    hideEduPopup() {
      this.eduModal.classList.add("hidden");
    }
    showEndModal(sim, won, stars) {
      this.endModal.classList.remove("hidden");
      this.endBadge.textContent = won ? `Campaign Complete \u2022 ${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}` : "Ocean Gyre Overwhelmed";
      this.endTitle.textContent = won ? "Watershed Protected!" : "Ocean Plastic Reached 100%";
      this.endSub.textContent = won ? "You guided the coastal watershed through 8 quarters and storm surges, preventing massive plastic pollution from scattering into the Pacific Gyre." : "Too much plastic escaped past the river mouths and broke into micro-plastics at sea. Try investing earlier in River Interceptors and Packaging Redesign!";
      const roi = sim.getRoiTonsPer1k();
      const upstreamShare = sim.totalSpent > 0 ? Math.round(sim.upstreamSpent / sim.totalSpent * 100) : 100;
      this.endMetrics.innerHTML = `
      <div class="summary-item"><div class="k">Total Plastic Prevented</div><div class="v" style="color:#2dd4bf;">${sim.tonsPrevented.toFixed(1)} t</div></div>
      <div class="summary-item"><div class="k">Cleanup ROI</div><div class="v" style="color:#fbbf24;">${roi.toFixed(1)} t/$1k</div></div>
      <div class="summary-item"><div class="k">Final Ocean Plastic</div><div class="v" style="color:${sim.oceanPlasticPct < 45 ? "#4ade80" : "#fb7185"};">${Math.round(sim.oceanPlasticPct)}%</div></div>
      <div class="summary-item"><div class="k">Upstream Budget Share</div><div class="v" style="color:#38bdf8;">${upstreamShare}%</div></div>
    `;
      this.endTakeaway.innerHTML = upstreamShare >= 75 ? "<strong>Key Takeaway:</strong> Awesome upstream strategy! By focusing your budget on river mouths, city waste collection, and packaging redesign, you achieved a strong Return on Investment (ROI) instead of chasing scattered micro-plastics at sea." : "<strong>Key Takeaway:</strong> You spent a large share on open-ocean booms. Next run, try stopping plastic at the river mouths and redesigning packaging upstream first to boost your tons prevented per dollar!";
    }
    hideEndModal() {
      this.endModal.classList.add("hidden");
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    } catch {
    }
    const canvas = document.getElementById("game-canvas");
    const sim = new WatershedSimulation();
    const renderer = new WatershedRenderer(canvas);
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: "upstream_ocean_mute"
    });
    let audioLoaded = false;
    let audioUnlocked = false;
    const ensureAudioStarted = async () => {
      if (!audioUnlocked) {
        audioUnlocked = true;
        try {
          await audio.unlock();
        } catch {
        }
      }
      if (!audioLoaded) {
        audioLoaded = true;
        try {
          await audio.load({
            bgm: "assets/audio/bgm_watershed.mp3",
            place: "assets/audio/sfx_place.wav",
            collect: "assets/audio/sfx_collect.wav",
            click: "assets/audio/sfx_click.wav",
            error: "assets/audio/sfx_error.wav",
            storm: "assets/audio/sfx_storm.wav",
            grant: "assets/audio/sfx_grant.wav",
            victory: "assets/audio/sfx_victory.wav"
          });
          audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        } catch {
        }
      }
    };
    let saveRecord = { ...DEFAULT_SAVE };
    try {
      const loaded = await loadState("watershed_record", DEFAULT_SAVE);
      saveRecord = {
        ...DEFAULT_SAVE,
        ...loaded,
        bestTonsPrevented: Number.isFinite(loaded?.bestTonsPrevented) ? loaded.bestTonsPrevented : 0,
        bestRoi: Number.isFinite(loaded?.bestRoi) ? loaded.bestRoi : 0,
        campaignsWon: Number.isFinite(loaded?.campaignsWon) ? loaded.campaignsWon : 0,
        tutorialCompleted: Boolean(loaded?.tutorialCompleted)
      };
    } catch {
      saveRecord = { ...DEFAULT_SAVE };
    }
    const ui = new GameUiController({
      onStart: () => {
        void ensureAudioStarted();
        ui.hideEndModal();
        sim.startCampaign(true);
      },
      onRestart: () => {
        void ensureAudioStarted();
        ui.hideEndModal();
        sim.startCampaign(false);
      },
      onSelectTool: (tool) => {
        void ensureAudioStarted();
        sim.selectTool(tool);
      },
      onDragStart: (tool, clientX, clientY) => {
        void ensureAudioStarted();
        sim.selectedTool = tool;
        renderer.dragTool = tool;
        renderer.dragPointerLogical = renderer.screenToLogical(clientX, clientY);
        ui.sync(sim);
      },
      onToggleSpeed: () => {
        void ensureAudioStarted();
        sim.speedMultiplier = sim.speedMultiplier === 1 ? 2 : 1;
        audio.playSfx("click");
        ui.sync(sim);
      },
      onTogglePause: () => {
        void ensureAudioStarted();
        sim.paused = !sim.paused;
        audio.playSfx("click");
        ui.sync(sim);
      },
      onToggleMute: () => {
        void ensureAudioStarted();
        audio.toggleMute();
        return audio.isMuted();
      },
      onOpenGuide: () => {
        void ensureAudioStarted();
        sim.triggerEduPopup("field_guide", true);
      },
      onCloseEdu: () => {
        sim.dismissEduPopup();
      },
      onSkipTutorial: () => {
        sim.skipTutorial();
      },
      onFinishTutorial: () => {
        sim.advanceTutorialFinal();
        saveRecord.tutorialCompleted = true;
        void saveState("watershed_record", saveRecord);
      }
    });
    ui.setMuteVisual(audio.isMuted());
    ui.showBestRecord(saveRecord);
    sim.on("stateChanged", () => ui.sync(sim));
    sim.on("sfx", (name) => {
      if (audioLoaded) audio.playSfx(name);
    });
    sim.on("eduPopup", (popup) => ui.showEduPopup(popup));
    sim.on("grantBanner", (text) => ui.showGrantBanner(text));
    sim.on("campaignEnd", (won, stars) => {
      const roi = sim.getRoiTonsPer1k();
      saveRecord.bestTonsPrevented = Math.max(saveRecord.bestTonsPrevented, sim.tonsPrevented);
      saveRecord.bestRoi = Math.max(saveRecord.bestRoi, roi);
      if (won) saveRecord.campaignsWon += 1;
      void saveState("watershed_record", saveRecord);
      ui.showBestRecord(saveRecord);
      ui.showEndModal(sim, won, stars);
    });
    registerAutoSave(
      () => ({
        watershed_record: {
          ...saveRecord,
          bestTonsPrevented: Math.max(saveRecord.bestTonsPrevented, sim.tonsPrevented),
          bestRoi: Math.max(saveRecord.bestRoi, sim.getRoiTonsPer1k())
        }
      }),
      { intervalMs: 12e3 }
    );
    const updateHover = (clientX, clientY) => {
      const logical = renderer.screenToLogical(clientX, clientY);
      const slot = renderer.findSlotAt(logical, sim, renderer.dragTool ? 12 : 0);
      renderer.hoveredSlotId = slot ? slot.id : null;
      if (renderer.dragTool) {
        renderer.dragPointerLogical = logical;
      }
    };
    window.addEventListener("pointermove", (e) => {
      if (sim.screen !== "playing") return;
      updateHover(e.clientX, e.clientY);
    });
    window.addEventListener("pointerup", (e) => {
      if (!renderer.dragTool) return;
      const tool = renderer.dragTool;
      const logical = renderer.screenToLogical(e.clientX, e.clientY);
      const slot = renderer.findSlotAt(logical, sim, 18);
      renderer.dragTool = null;
      renderer.dragPointerLogical = null;
      if (slot) {
        sim.placeAtSlot(slot.id, tool);
      }
      ui.sync(sim);
    });
    canvas.addEventListener("pointerdown", (e) => {
      void ensureAudioStarted();
      if (sim.screen !== "playing" || sim.modalPaused) return;
      const logical = renderer.screenToLogical(e.clientX, e.clientY);
      const slot = renderer.findSlotAt(logical, sim, 10);
      if (slot) {
        sim.placeAtSlot(slot.id);
      } else {
        renderer.hoveredSlotId = null;
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") {
        const idx = Number(e.key) - 1;
        const tool = TOOL_ORDER[idx];
        if (tool) sim.selectTool(tool);
      } else if (e.key === " ") {
        e.preventDefault();
        if (sim.modalPaused) {
          ui.hideEduPopup();
          sim.dismissEduPopup();
        } else {
          sim.paused = !sim.paused;
          ui.sync(sim);
        }
      } else if (e.key === "Escape") {
        if (sim.modalPaused) {
          ui.hideEduPopup();
          sim.dismissEduPopup();
        } else {
          sim.selectedTool = null;
          ui.sync(sim);
        }
      }
    });
    window.addEventListener("resize", () => renderer.resize());
    let lastTs = performance.now();
    let hudAccum = 0;
    const tick = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      sim.update(dt);
      renderer.render(sim);
      hudAccum += dt;
      if (hudAccum >= 0.15) {
        hudAccum = 0;
        if (sim.screen === "playing") ui.sync(sim);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.update(stepDt);
        }
        renderer.render(sim);
        ui.sync(sim);
      },
      pause() {
        sim.paused = true;
        ui.sync(sim);
      },
      resume() {
        sim.paused = false;
        ui.sync(sim);
      },
      startGame() {
        ui.hideEndModal();
        sim.startCampaign(true);
        renderer.render(sim);
        ui.sync(sim);
      },
      selectTool(tool) {
        sim.selectTool(tool);
        renderer.render(sim);
      },
      placeAtSlot(slotId, tool) {
        const ok = sim.placeAtSlot(slotId, tool);
        renderer.render(sim);
        ui.sync(sim);
        return ok;
      },
      dismissModal() {
        ui.hideEduPopup();
        sim.dismissEduPopup();
        renderer.render(sim);
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9tYXBEYXRhLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBFZHVQb3B1cCwgR3JhbnRNaWxlc3RvbmUsIFNhdmVSZWNvcmQsIFRvb2xDb25maWcsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTE9HSUNBTF9XSURUSCA9IDEyODA7XG5leHBvcnQgY29uc3QgTE9HSUNBTF9IRUlHSFQgPSA3MjA7XG5cbmV4cG9ydCBjb25zdCBNQVhfUVVBUlRFUlMgPSA4O1xuZXhwb3J0IGNvbnN0IFFVQVJURVJfRFVSQVRJT05fU0VDID0gMTg7XG5leHBvcnQgY29uc3QgU1RBUlRJTkdfQlVER0VUID0gMzYwO1xuZXhwb3J0IGNvbnN0IEJBU0VfUVVBUlRFUl9JTkNPTUUgPSAxNDA7XG5leHBvcnQgY29uc3QgSU5JVElBTF9PQ0VBTl9QTEFTVElDX1BDVCA9IDEyO1xuZXhwb3J0IGNvbnN0IFZJQ1RPUllfVE9OU19HT0FMID0gNTIwO1xuXG5leHBvcnQgY29uc3QgU0VBU09OX05BTUVTID0gW1xuICAnU3ByaW5nJywgJ1N1bW1lcicsICdBdXR1bW4nLCAnV2ludGVyJyxcbiAgJ1NwcmluZycsICdTdW1tZXInLCAnQXV0dW1uJywgJ1dpbnRlcicsXG5dO1xuXG4vLyBTdG9ybSBzdXJnZXMgaGl0IGluIFF1YXJ0ZXIgMyBhbmQgUXVhcnRlciA2XG5leHBvcnQgY29uc3QgU1RPUk1fUVVBUlRFUlMgPSBuZXcgU2V0KFszLCA2XSk7XG5cbmV4cG9ydCBjb25zdCBUT09MUzogUmVjb3JkPFRvb2xJZCwgVG9vbENvbmZpZz4gPSB7XG4gIGludGVyY2VwdG9yOiB7XG4gICAgaWQ6ICdpbnRlcmNlcHRvcicsXG4gICAgbmFtZTogJ1NvbGFyIEludGVyY2VwdG9yJyxcbiAgICBzaG9ydE5hbWU6ICdJbnRlcmNlcHRvcicsXG4gICAgc2xvdFR5cGU6ICdyaXZlcl9tb3V0aCcsXG4gICAgY29zdDogMTIwLFxuICAgIHVwZ3JhZGVDb3N0OiAxMDAsXG4gICAgdXBrZWVwOiAxMixcbiAgICByb2lMYWJlbDogJ1ZlcnkgSGlnaCBST0knLFxuICAgIHJvaVRpZXI6ICdoaWdoJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaW50ZXJjZXB0b3IucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyMyZGQ0YmYnLFxuICAgIHN1bW1hcnk6ICdSaXZlci1tb3V0aCBiYXJnZSBjYXRjaGVzIDgyJSBvZiBtYWNyby1wbGFzdGljIGJlZm9yZSBpdCByZWFjaGVzIHRoZSBvY2Vhbi4nLFxuICB9LFxuICBtdW5pY2lwYWw6IHtcbiAgICBpZDogJ211bmljaXBhbCcsXG4gICAgbmFtZTogJ011bmljaXBhbCBXYXN0ZSBIdWInLFxuICAgIHNob3J0TmFtZTogJ1dhc3RlIEh1YicsXG4gICAgc2xvdFR5cGU6ICd1cmJhbicsXG4gICAgY29zdDogMTUwLFxuICAgIHVwZ3JhZGVDb3N0OiAxMjAsXG4gICAgdXBrZWVwOiAxNSxcbiAgICByb2lMYWJlbDogJ0hpZ2ggUk9JJyxcbiAgICByb2lUaWVyOiAnaGlnaCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL211bmljaXBhbC5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnIzRhZGU4MCcsXG4gICAgc3VtbWFyeTogJ0lubGFuZCBjaXR5IHJlY3ljbGluZyBjdXRzIHBsYXN0aWMgZW50ZXJpbmcgdGhhdCByaXZlciBieSA0NSUgYXQgdGhlIHNvdXJjZS4nLFxuICB9LFxuICBwYWNrYWdpbmc6IHtcbiAgICBpZDogJ3BhY2thZ2luZycsXG4gICAgbmFtZTogJ1BhY2thZ2luZyBSZWRlc2lnbicsXG4gICAgc2hvcnROYW1lOiAnUmVkZXNpZ24nLFxuICAgIHNsb3RUeXBlOiAnaW5ub3ZhdGlvbicsXG4gICAgY29zdDogMjIwLFxuICAgIHVwZ3JhZGVDb3N0OiAxODAsXG4gICAgdXBrZWVwOiA1LFxuICAgIHJvaUxhYmVsOiAnQmVzdCBMb25nLVRlcm0nLFxuICAgIHJvaVRpZXI6ICdoaWdoJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGFja2FnaW5nLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjMzhiZGY4JyxcbiAgICBzdW1tYXJ5OiAnUmVmaWxsICYgcGFwZXIgc3dhcHMgcGVybWFuZW50bHkgY3V0IHBsYXN0aWMgYWNyb3NzIEFMTCA0IHJpdmVycyBieSAyMCUuJyxcbiAgfSxcbiAgb2NlYW5fYm9vbToge1xuICAgIGlkOiAnb2NlYW5fYm9vbScsXG4gICAgbmFtZTogJ09wZW4tT2NlYW4gQm9vbScsXG4gICAgc2hvcnROYW1lOiAnT2NlYW4gQm9vbScsXG4gICAgc2xvdFR5cGU6ICdvY2VhbicsXG4gICAgY29zdDogMjYwLFxuICAgIHVwZ3JhZGVDb3N0OiAyMDAsXG4gICAgdXBrZWVwOiA0NSxcbiAgICByb2lMYWJlbDogJ0xvdyBST0kgXHUyMDIyIENvc3RseScsXG4gICAgcm9pVGllcjogJ2xvdycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL29jZWFuX2Jvb20ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmYjcxODUnLFxuICAgIHN1bW1hcnk6ICdFeHBlbnNpdmUgc2VhIHZlc3NlbCBjYXRjaGVzIH4yNSUgb2Ygc2NhdHRlcmVkIG1pY3JvLXBsYXN0aWNzIGluIG9wZW4gd2F0ZXIuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUT09MX09SREVSOiBUb29sSWRbXSA9IFsnaW50ZXJjZXB0b3InLCAnbXVuaWNpcGFsJywgJ3BhY2thZ2luZycsICdvY2Vhbl9ib29tJ107XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsR3JhbnRzKCk6IEdyYW50TWlsZXN0b25lW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAnZ3JhbnRfMScsXG4gICAgICB0YXJnZXRUb25zOiA3MCxcbiAgICAgIGJvbnVzOiAxNjAsXG4gICAgICB0aXRsZTogJ0NsZWFuIEhhcmJvciBTdGFydGVyIEdyYW50JyxcbiAgICAgIGNsYWltZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdncmFudF8yJyxcbiAgICAgIHRhcmdldFRvbnM6IDE5MCxcbiAgICAgIGJvbnVzOiAyMDAsXG4gICAgICB0aXRsZTogJ1JlZ2lvbmFsIFdhdGVyc2hlZCBSZXNpbGllbmNlIEdyYW50JyxcbiAgICAgIGNsYWltZWQ6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdncmFudF8zJyxcbiAgICAgIHRhcmdldFRvbnM6IDM1MCxcbiAgICAgIGJvbnVzOiAyNTAsXG4gICAgICB0aXRsZTogJ0JsdWUgQ29hc3QgSW5ub3ZhdGlvbiBBd2FyZCcsXG4gICAgICBjbGFpbWVkOiBmYWxzZSxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgY29uc3QgRURVX1BPUFVQUzogUmVjb3JkPHN0cmluZywgRWR1UG9wdXA+ID0ge1xuICBpbnRlcmNlcHRvcl9maXJzdDoge1xuICAgIGlkOiAnaW50ZXJjZXB0b3JfZmlyc3QnLFxuICAgIGJhZGdlOiAnUml2ZXItTW91dGggRGVmZW5zZScsXG4gICAgdGl0bGU6ICdTb2xhciBSaXZlciBJbnRlcmNlcHRvcnMnLFxuICAgIGJvZHk6ICdOaWNlIHdvcmshIFlvdXIgU29sYXIgSW50ZXJjZXB0b3Igc2l0cyByaWdodCBhdCB0aGUgcml2ZXIgbW91dGgsIHVzaW5nIGZsb2F0aW5nIGd1aWRlIGJvb21zIGFuZCBhIHNvbGFyLXBvd2VyZWQgY29udmV5b3IgYmVsdCB0byBzY29vcCB1cCBib3R0bGVzIGFuZCBiYWdzIHdoaWxlIHRoZXkgYXJlIHN0aWxsIGJ1bmNoZWQgdG9nZXRoZXIgaW4gb25lIG5hcnJvdyBjaGFubmVsLicsXG4gICAgZ2xvc3NhcnlUZXJtOiAnTWFjcm8tUGxhc3RpYycsXG4gICAgZ2xvc3NhcnlEZWY6ICdMYXJnZSwgdmlzaWJsZSBwbGFzdGljIHRyYXNoIChsaWtlIGJvdHRsZXMsIHdyYXBwZXJzLCBhbmQgYmFncykgdGhhdCBoYXMgbm90IHlldCBicm9rZW4gZG93biBpbnRvIHRpbnkgcGllY2VzLiBJdCBpcyBtdWNoIGVhc2llciB0byBjYXRjaCBpbiByaXZlcnMgdGhhbiBpbiB0aGUgb3BlbiBvY2Vhbi4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtd29ybGQgcml2ZXIgaW50ZXJjZXB0b3JzIHJ1biBvbiAxMDAlIHNvbGFyIHBvd2VyIGFuZCBjYW4gZXh0cmFjdCB1cCB0byA1MCwwMDAga2cgb2YgdHJhc2ggcGVyIGRheSBpbiBidXN5IHVyYmFuIHJpdmVycy4nLFxuICB9LFxuICBtdW5pY2lwYWxfZmlyc3Q6IHtcbiAgICBpZDogJ211bmljaXBhbF9maXJzdCcsXG4gICAgYmFkZ2U6ICdTb3VyY2UgQ29udHJvbCcsXG4gICAgdGl0bGU6ICdNdW5pY2lwYWwgV2FzdGUgQ29sbGVjdGlvbicsXG4gICAgYm9keTogJ0J5IGZ1bmRpbmcgY3VyYnNpZGUgYmlucyBhbmQgc29ydGluZyBzdGF0aW9ucyBpbnNpZGUgdGhlIGNpdHksIHlvdSBzdG9wcGVkIHBsYXN0aWMgZnJvbSBldmVyIHdhc2hpbmcgaW50byB0aGUgcml2ZXIgaW4gdGhlIGZpcnN0IHBsYWNlXHUyMDE0YW5kIHlvdSB0b29rIHByZXNzdXJlIG9mZiB5b3VyIHJpdmVyLW1vdXRoIGludGVyY2VwdG9ycyBkdXJpbmcgc3Rvcm1zIScsXG4gICAgZ2xvc3NhcnlUZXJtOiAnV2F0ZXJzaGVkJyxcbiAgICBnbG9zc2FyeURlZjogJ0FsbCB0aGUgbGFuZCBhcmVhIHdoZXJlIHJhaW53YXRlciwgZHJhaW5zLCBhbmQgc3RyZWFtcyBmbG93IGRvd25oaWxsIGludG8gdGhlIHNhbWUgcml2ZXIgYW5kIG91dCB0byB0aGUgc2VhLicsXG4gICAgcmVhbFdvcmxkOiAnQ2l0aWVzIHRoYXQgZXhwYW5kIHJlbGlhYmxlIHRyYXNoIHBpY2t1cCBhbmQgc3Rvcm0tZHJhaW4gc2NyZWVucyBjdXQgcml2ZXIgbGl0dGVyIGJ5IDQwJSB0byA3MCUgYmVmb3JlIGl0IGV2ZXIgdG91Y2hlcyB3YXRlci4nLFxuICB9LFxuICBwYWNrYWdpbmdfZmlyc3Q6IHtcbiAgICBpZDogJ3BhY2thZ2luZ19maXJzdCcsXG4gICAgYmFkZ2U6ICdVcHN0cmVhbSBJbm5vdmF0aW9uJyxcbiAgICB0aXRsZTogJ1BhY2thZ2luZyBSZWRlc2lnbiAmIENpcmN1bGFyIEVjb25vbXknLFxuICAgIGJvZHk6ICdJbnN0ZWFkIG9mIGNoYXNpbmcgdHJhc2ggYWZ0ZXIgaXQgaXMgdGhyb3duIGF3YXksIFBhY2thZ2luZyBSZWRlc2lnbiByZXBsYWNlcyBzaW5nbGUtdXNlIHBsYXN0aWNzIHdpdGggcmVmaWxsYWJsZSBvciBjb21wb3N0YWJsZSBtYXRlcmlhbHNcdTIwMTRwZXJtYW5lbnRseSBsb3dlcmluZyBwbGFzdGljIGZsb3cgYWNyb3NzIEVWRVJZIHJpdmVyIG9uIHRoZSBtYXAgd2l0aCB0aW55IHVwa2VlcCEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ1Vwc3RyZWFtIFNvbHV0aW9uJyxcbiAgICBnbG9zc2FyeURlZjogJ0ZpeGluZyBhIHByb2JsZW0gYXQgaXRzIHJvb3QgY2F1c2UgKGhvdyBwcm9kdWN0cyBhcmUgbWFkZSBhbmQgcGFja2FnZWQpIHJhdGhlciB0aGFuIG9ubHkgY2xlYW5pbmcgdXAgdGhlIG1lc3MgYWZ0ZXJ3YXJkLicsXG4gICAgcmVhbFdvcmxkOiAnUmVmaWxsIHN0YXRpb25zLCByZXVzYWJsZSBnbGFzcy9tZXRhbCBjb250YWluZXJzLCBhbmQgY29tcG9zdGFibGUgZmliZXIgd3JhcHMgYXJlIHRoZSBoaWdoZXN0IGxvbmctdGVybSBST0kgdG9vbCBpbiBjbGltYXRlIGFuZCBvY2VhbiBwb2xpY3kuJyxcbiAgfSxcbiAgb2NlYW5fYm9vbV9maXJzdDoge1xuICAgIGlkOiAnb2NlYW5fYm9vbV9maXJzdCcsXG4gICAgYmFkZ2U6ICdST0kgUmVhbGl0eSBDaGVjaycsXG4gICAgdGl0bGU6ICdXaHkgT3Blbi1PY2VhbiBCb29tcyBIYXZlIExvdyBST0knLFxuICAgIGJvZHk6ICdOb3RpY2UgaG93IGV4cGVuc2l2ZSB0aGUgT3Blbi1PY2VhbiBCb29tIGlzIHRvIGJ1eSBhbmQgb3BlcmF0ZSAoJDQ1IGV2ZXJ5IHF1YXJ0ZXIhKSwgeWV0IGl0IG9ubHkgY2F0Y2hlcyBhIHNtYWxsIGZyYWN0aW9uIG9mIHBhc3NpbmcgbWljcm8tcGxhc3RpY3MuIE9uY2UgcGxhc3RpYyBsZWF2ZXMgYSByaXZlciwgd2F2ZXMgYW5kIGN1cnJlbnRzIHNjYXR0ZXIgaXQgYWNyb3NzIHRob3VzYW5kcyBvZiBtaWxlcyBvZiBzZWEuJyxcbiAgICBnbG9zc2FyeVRlcm06ICdST0kgKFJldHVybiBvbiBJbnZlc3RtZW50KSAmIE1pY3JvLVBsYXN0aWNzJyxcbiAgICBnbG9zc2FyeURlZjogJ1JPSSBtZWFzdXJlcyBob3cgbWFueSB0b25zIG9mIHBsYXN0aWMgeW91IHByZXZlbnQgZm9yIGV2ZXJ5ICQxLDAwMCBzcGVudC4gTWljcm8tcGxhc3RpY3MgYXJlIHRpbnkgY29uZmV0dGktbGlrZSBmcmFnbWVudHMgKDwgNSBtbSkgY3JlYXRlZCB3aGVuIHN1bmxpZ2h0IGFuZCB3YXZlcyBicmVhayB1cCBsYXJnZXIgcGxhc3RpYy4nLFxuICAgIHJlYWxXb3JsZDogJ01hcmluZSBzY2llbnRpc3RzIGNhbGwgdGhpcyBcInR1cm5pbmcgb2ZmIHRoZSB0YXAgYmVmb3JlIG1vcHBpbmcgdGhlIGZsb29yXCI6IHN0b3BwaW5nIHBsYXN0aWMgYXQgfjEsMDAwIHVyYmFuIHJpdmVycyBwcmV2ZW50cyBmYXIgbW9yZSBwb2xsdXRpb24gcGVyIGRvbGxhciB0aGFuIHN3ZWVwaW5nIHRoZSBvcGVuIG9jZWFuLicsXG4gIH0sXG4gIHN0b3JtX3N1cmdlOiB7XG4gICAgaWQ6ICdzdG9ybV9zdXJnZScsXG4gICAgYmFkZ2U6ICdXZWF0aGVyIEFsZXJ0JyxcbiAgICB0aXRsZTogJ1NlYXNvbmFsIFN0b3JtIFN1cmdlIEluY29taW5nIScsXG4gICAgYm9keTogJ0hlYXZ5IG1vbnNvb24gcmFpbiBpcyBzd2VlcGluZyB0aHJvdWdoIHRoZSB3YXRlcnNoZWQhIEZhc3QgcnVub2ZmIHdhc2hlcyBzdG9yZWQgc3RyZWV0IGxpdHRlciBpbnRvIHJpdmVycywgbW9yZSB0aGFuIGRvdWJsaW5nIGRlYnJpcyBmbG93LiBXYXRjaCB5b3VyIHJpdmVyIG1vdXRoc1x1MjAxNHVwZ3JhZGluZyBhbiBJbnRlcmNlcHRvciAoY2xpY2sgaXQgYWdhaW4gd2l0aCB0aGUgSW50ZXJjZXB0b3IgdG9vbCkgYm9vc3RzIGl0cyBzdG9ybSBjYXBhY2l0eSEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ1N0b3Jtd2F0ZXIgUnVub2ZmJyxcbiAgICBnbG9zc2FyeURlZjogJ1JhaW53YXRlciB0aGF0IGZsb3dzIHF1aWNrbHkgb3ZlciBzdHJlZXRzIGFuZCByb29mcyBpbnN0ZWFkIG9mIHNvYWtpbmcgaW50byBzb2lsLCBjYXJyeWluZyBsb29zZSBsaXR0ZXIgc3RyYWlnaHQgaW50byBzdG9ybSBkcmFpbnMgYW5kIHJpdmVycy4nLFxuICAgIHJlYWxXb3JsZDogJ092ZXIgNjAlIG9mIGEgcml2ZXJcXCdzIHllYXJseSBwbGFzdGljIGRpc2NoYXJnZSBjYW4gaGFwcGVuIGR1cmluZyBqdXN0IGEgZmV3IG1ham9yIGZsb29kIHdlZWtzIGVhY2ggeWVhci4nLFxuICB9LFxuICBncmFudF9ib251czoge1xuICAgIGlkOiAnZ3JhbnRfYm9udXMnLFxuICAgIGJhZGdlOiAnTWlsZXN0b25lIEZ1bmRpbmcnLFxuICAgIHRpdGxlOiAnTXVuaWNpcGFsIEdyYW50IEJvbnVzIFVubG9ja2VkIScsXG4gICAgYm9keTogJ1lvdXIgaGlnaC1pbXBhY3QgY2xlYW51cCByZXN1bHRzIGltcHJlc3NlZCBsb2NhbCBtYXlvcnMgYW5kIGNvYXN0YWwgZm91bmRhdGlvbnMhIFRoZXkgYXdhcmRlZCBleHRyYSBjb25zZXJ2YXRpb24gZnVuZHMgc28geW91IGNhbiBleHBhbmQgdXBzdHJlYW0gcmVjeWNsaW5nIGFuZCBwYWNrYWdpbmcgcmVkZXNpZ24uJyxcbiAgICBnbG9zc2FyeVRlcm06ICdDb25zZXJ2YXRpb24gR3JhbnQnLFxuICAgIGdsb3NzYXJ5RGVmOiAnQm9udXMgZnVuZGluZyBnaXZlbiBieSBjaXRpZXMgb3IgZW52aXJvbm1lbnRhbCBhZ2VuY2llcyB3aGVuIGEgcHJvamVjdCBwcm92ZXMgbWVhc3VyYWJsZSwgY29zdC1lZmZlY3RpdmUgcmVzdWx0cy4nLFxuICAgIHJlYWxXb3JsZDogJ0luIHJlYWwgY29hc3RhbCBtYW5hZ2VtZW50LCB0cmFja2luZyB0b25zIHByZXZlbnRlZCBwZXIgZG9sbGFyIGhlbHBzIGNvbW11bml0aWVzIHdpbiBzdGF0ZSBhbmQgaW50ZXJuYXRpb25hbCBncmFudHMgdG8gc2NhbGUgdXAgcml2ZXIgZGVmZW5zZXMuJyxcbiAgfSxcbiAgZmllbGRfZ3VpZGU6IHtcbiAgICBpZDogJ2ZpZWxkX2d1aWRlJyxcbiAgICBiYWRnZTogJ1N0cmF0ZWdpc3QgRmllbGQgR3VpZGUnLFxuICAgIHRpdGxlOiAnSG93IHRvIFdpbiBVcHN0cmVhbSBPY2VhbiBEZWZlbnNlJyxcbiAgICBib2R5OiAnR29hbDogQ29tcGxldGUgOCBRdWFydGVycyB3aGlsZSBrZWVwaW5nIE9jZWFuIFBsYXN0aWMgYmVsb3cgMTAwJSAodW5kZXIgMzUlIGVhcm5zIDMgU3RhcnMhKS4gQ2xpY2sgb3IgZHJhZyB0b29scyBvbnRvIGdsb3dpbmcgc2xvdHMuIENsaWNrIGFuIGFscmVhZHktYnVpbHQgc2xvdCB3aXRoIHRoZSBzYW1lIHRvb2wgdG8gVVBHUkFERSBpdCB0byBMZXZlbCAyIGZvciBzdHJvbmdlciBzdG9ybSBkZWZlbnNlIScsXG4gICAgZ2xvc3NhcnlUZXJtOiAnU21hcnQgQnVkZ2V0IE1peCcsXG4gICAgZ2xvc3NhcnlEZWY6ICcxKSBQbGFjZSBTb2xhciBJbnRlcmNlcHRvcnMgYXQgcml2ZXIgbW91dGhzIGZpcnN0IGZvciBmYXN0IFJPSS4gMikgQWRkIE11bmljaXBhbCBXYXN0ZSBIdWJzIGF0IGJ1c3kgY2l0aWVzLiAzKSBJbnZlc3QgaW4gUGFja2FnaW5nIFJlZGVzaWduIGZvciBwZXJtYW5lbnQgd2F0ZXJzaGVkLXdpZGUgY3V0cy4gNCkgVXNlIE9jZWFuIEJvb21zIHNwYXJpbmdseSEnLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwgb2NlYW4gY29uc2VydmF0aW9uIGNvbWJpbmVzIGFsbCBmb3VyIGxheWVyc1x1MjAxNHByaW9yaXRpemluZyB1cHN0cmVhbSBwcmV2ZW50aW9uIHNvIHRoZSBvY2VhbiBzdGF5cyBoZWFsdGh5IGZvciBtYXJpbmUgbGlmZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVJlY29yZCA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFRvbnNQcmV2ZW50ZWQ6IDAsXG4gIGJlc3RSb2k6IDAsXG4gIGNhbXBhaWduc1dvbjogMCxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcbiIsICJpbXBvcnQgeyBQbGFjZW1lbnRTbG90LCBSaXZlckRlZiwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG4vLyBDb2FzdGxpbmUgcG9seWdvbiBwb2ludHMgKGxlZnQgc2lkZSA9IGxhbmQsIHJpZ2h0IHNpZGUgPSBvY2VhbikgaW4gMTI4MHg3MjAgbG9naWNhbCBzcGFjZVxuZXhwb3J0IGNvbnN0IENPQVNUTElORV9QT0lOVFM6IFZlYzJbXSA9IFtcbiAgeyB4OiAwLCB5OiAwIH0sXG4gIHsgeDogNzYwLCB5OiAwIH0sXG4gIHsgeDogNzkwLCB5OiA3MCB9LFxuICB7IHg6IDgyNSwgeTogMTQ1IH0sXG4gIHsgeDogNzgwLCB5OiAyMTUgfSxcbiAgeyB4OiA4MzAsIHk6IDI5NSB9LFxuICB7IHg6IDgxMCwgeTogMzc1IH0sXG4gIHsgeDogNzY1LCB5OiA0NDAgfSxcbiAgeyB4OiA4MDUsIHk6IDUxNSB9LFxuICB7IHg6IDc3MCwgeTogNjAwIH0sXG4gIHsgeDogNzMwLCB5OiA3MjAgfSxcbiAgeyB4OiAwLCB5OiA3MjAgfSxcbl07XG5cbi8vIERlY29yYXRpdmUgdG9wb2dyYXBoaWMgZWxldmF0aW9uIGJhbmRzIG9uIGxhbmRcbmV4cG9ydCBjb25zdCBISUdITEFORF9QT0xZR09OOiBWZWMyW10gPSBbXG4gIHsgeDogMCwgeTogMCB9LFxuICB7IHg6IDQzMCwgeTogMCB9LFxuICB7IHg6IDQ2NSwgeTogMTIwIH0sXG4gIHsgeDogMzkwLCB5OiAyNjAgfSxcbiAgeyB4OiA0NDAsIHk6IDQxMCB9LFxuICB7IHg6IDM2MCwgeTogNTcwIH0sXG4gIHsgeDogMzk1LCB5OiA3MjAgfSxcbiAgeyB4OiAwLCB5OiA3MjAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBGT09USElMTF9QT0xZR09OOiBWZWMyW10gPSBbXG4gIHsgeDogMCwgeTogMCB9LFxuICB7IHg6IDIyMCwgeTogMCB9LFxuICB7IHg6IDI1NSwgeTogMTY1IH0sXG4gIHsgeDogMTg1LCB5OiAzMzAgfSxcbiAgeyB4OiAyMzUsIHk6IDUyMCB9LFxuICB7IHg6IDE5MCwgeTogNzIwIH0sXG4gIHsgeDogMCwgeTogNzIwIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUklWRVJTOiBSaXZlckRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdoYXJib3InLFxuICAgIG5hbWU6ICdIYXJib3IgUml2ZXInLFxuICAgIGNpdHlOYW1lOiAnTm9ydGhwb3J0IENpdHknLFxuICAgIGJhc2VSYXRlOiAwLjcyLFxuICAgIHdpZHRoOiAyNCxcbiAgICBtb3V0aFNsb3RJZDogJ21vdXRoX2hhcmJvcicsXG4gICAgdXJiYW5TbG90SWQ6ICd1cmJhbl9oYXJib3InLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiA5NSwgeTogMTMyIH0sXG4gICAgICB7IHg6IDIyNSwgeTogMTQ4IH0sXG4gICAgICB7IHg6IDM2MCwgeTogMTE4IH0sXG4gICAgICB7IHg6IDUxNSwgeTogMTQ4IH0sXG4gICAgICB7IHg6IDY2MCwgeTogMTM0IH0sXG4gICAgICB7IHg6IDc5OCwgeTogMTUyIH0sXG4gICAgICB7IHg6IDg1NSwgeTogMTU4IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWV0cm8nLFxuICAgIG5hbWU6ICdNZXRybyBSaXZlcicsXG4gICAgY2l0eU5hbWU6ICdNZXRybyBIZWlnaHRzJyxcbiAgICBiYXNlUmF0ZTogMS4wNSxcbiAgICB3aWR0aDogMzAsXG4gICAgbW91dGhTbG90SWQ6ICdtb3V0aF9tZXRybycsXG4gICAgdXJiYW5TbG90SWQ6ICd1cmJhbl9tZXRybycsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDExMCwgeTogMjg4IH0sXG4gICAgICB7IHg6IDI2MCwgeTogMjY1IH0sXG4gICAgICB7IHg6IDQxNSwgeTogMzA1IH0sXG4gICAgICB7IHg6IDU2NSwgeTogMjgyIH0sXG4gICAgICB7IHg6IDY5NSwgeTogMzAyIH0sXG4gICAgICB7IHg6IDgxOCwgeTogMjk4IH0sXG4gICAgICB7IHg6IDg3OCwgeTogMzAyIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVsdGEnLFxuICAgIG5hbWU6ICdEZWx0YSBDcmVlaycsXG4gICAgY2l0eU5hbWU6ICdHcmVlbnZhbGUgVG93bicsXG4gICAgYmFzZVJhdGU6IDAuNjUsXG4gICAgd2lkdGg6IDIyLFxuICAgIG1vdXRoU2xvdElkOiAnbW91dGhfZGVsdGEnLFxuICAgIHVyYmFuU2xvdElkOiAndXJiYW5fZGVsdGEnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAxMjUsIHk6IDQ0NiB9LFxuICAgICAgeyB4OiAyNjUsIHk6IDQ2OCB9LFxuICAgICAgeyB4OiA0MTAsIHk6IDQyOCB9LFxuICAgICAgeyB4OiA1NjAsIHk6IDQ1OCB9LFxuICAgICAgeyB4OiA2ODUsIHk6IDQzOCB9LFxuICAgICAgeyB4OiA3NzUsIHk6IDQ0MiB9LFxuICAgICAgeyB4OiA4NDIsIHk6IDQ0NiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JheW91JyxcbiAgICBuYW1lOiAnQmF5b3UgUml2ZXInLFxuICAgIGNpdHlOYW1lOiAnU3VuY29hc3QgQ2l0eScsXG4gICAgYmFzZVJhdGU6IDAuODUsXG4gICAgd2lkdGg6IDI2LFxuICAgIG1vdXRoU2xvdElkOiAnbW91dGhfYmF5b3UnLFxuICAgIHVyYmFuU2xvdElkOiAndXJiYW5fYmF5b3UnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAxNDUsIHk6IDU4NiB9LFxuICAgICAgeyB4OiAyOTAsIHk6IDU2MiB9LFxuICAgICAgeyB4OiA0NDUsIHk6IDU5NSB9LFxuICAgICAgeyB4OiA1OTAsIHk6IDU2OCB9LFxuICAgICAgeyB4OiA3MDUsIHk6IDU4NCB9LFxuICAgICAgeyB4OiA3NzgsIHk6IDU4OCB9LFxuICAgICAgeyB4OiA4NDIsIHk6IDU5MiB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFNsb3RzKCk6IFBsYWNlbWVudFNsb3RbXSB7XG4gIHJldHVybiBbXG4gICAgLy8gNCBSaXZlci1Nb3V0aCBTb2xhciBJbnRlcmNlcHRvciBTbG90c1xuICAgIHtcbiAgICAgIGlkOiAnbW91dGhfaGFyYm9yJyxcbiAgICAgIHR5cGU6ICdyaXZlcl9tb3V0aCcsXG4gICAgICBsYWJlbDogJ0hhcmJvciBNb3V0aCcsXG4gICAgICB4OiA3OTIsXG4gICAgICB5OiAxNTIsXG4gICAgICByaXZlcklkOiAnaGFyYm9yJyxcbiAgICAgIGFuZ2xlOiAwLjA4LFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnbW91dGhfbWV0cm8nLFxuICAgICAgdHlwZTogJ3JpdmVyX21vdXRoJyxcbiAgICAgIGxhYmVsOiAnTWV0cm8gRXN0dWFyeScsXG4gICAgICB4OiA4MTQsXG4gICAgICB5OiAyOTgsXG4gICAgICByaXZlcklkOiAnbWV0cm8nLFxuICAgICAgYW5nbGU6IDAuMDIsXG4gICAgICBidWlsdFRvb2w6IG51bGwsXG4gICAgICBsZXZlbDogMCxcbiAgICAgIGNhdWdodFRvbnM6IDAsXG4gICAgICB3aGVlbEFuZ2xlOiAwLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIHBhdHJvbFBoYXNlOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdtb3V0aF9kZWx0YScsXG4gICAgICB0eXBlOiAncml2ZXJfbW91dGgnLFxuICAgICAgbGFiZWw6ICdEZWx0YSBNb3V0aCcsXG4gICAgICB4OiA3NzAsXG4gICAgICB5OiA0NDIsXG4gICAgICByaXZlcklkOiAnZGVsdGEnLFxuICAgICAgYW5nbGU6IDAuMDUsXG4gICAgICBidWlsdFRvb2w6IG51bGwsXG4gICAgICBsZXZlbDogMCxcbiAgICAgIGNhdWdodFRvbnM6IDAsXG4gICAgICB3aGVlbEFuZ2xlOiAwLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIHBhdHJvbFBoYXNlOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdtb3V0aF9iYXlvdScsXG4gICAgICB0eXBlOiAncml2ZXJfbW91dGgnLFxuICAgICAgbGFiZWw6ICdCYXlvdSBNb3V0aCcsXG4gICAgICB4OiA3NzIsXG4gICAgICB5OiA1ODgsXG4gICAgICByaXZlcklkOiAnYmF5b3UnLFxuICAgICAgYW5nbGU6IDAuMDQsXG4gICAgICBidWlsdFRvb2w6IG51bGwsXG4gICAgICBsZXZlbDogMCxcbiAgICAgIGNhdWdodFRvbnM6IDAsXG4gICAgICB3aGVlbEFuZ2xlOiAwLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIHBhdHJvbFBoYXNlOiAwLFxuICAgIH0sXG5cbiAgICAvLyA0IElubGFuZCBVcmJhbiBNdW5pY2lwYWwgV2FzdGUgQ29sbGVjdGlvbiBTbG90c1xuICAgIHtcbiAgICAgIGlkOiAndXJiYW5faGFyYm9yJyxcbiAgICAgIHR5cGU6ICd1cmJhbicsXG4gICAgICBsYWJlbDogJ05vcnRocG9ydCBDaXR5JyxcbiAgICAgIHg6IDIxNSxcbiAgICAgIHk6IDE0NSxcbiAgICAgIHJpdmVySWQ6ICdoYXJib3InLFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAndXJiYW5fbWV0cm8nLFxuICAgICAgdHlwZTogJ3VyYmFuJyxcbiAgICAgIGxhYmVsOiAnTWV0cm8gSGVpZ2h0cycsXG4gICAgICB4OiAyNDUsXG4gICAgICB5OiAyNzQsXG4gICAgICByaXZlcklkOiAnbWV0cm8nLFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAndXJiYW5fZGVsdGEnLFxuICAgICAgdHlwZTogJ3VyYmFuJyxcbiAgICAgIGxhYmVsOiAnR3JlZW52YWxlIFRvd24nLFxuICAgICAgeDogMjU1LFxuICAgICAgeTogNDYyLFxuICAgICAgcml2ZXJJZDogJ2RlbHRhJyxcbiAgICAgIGJ1aWx0VG9vbDogbnVsbCxcbiAgICAgIGxldmVsOiAwLFxuICAgICAgY2F1Z2h0VG9uczogMCxcbiAgICAgIHdoZWVsQW5nbGU6IDAsXG4gICAgICBwdWxzZVRpbWVyOiAwLFxuICAgICAgcGF0cm9sUGhhc2U6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3VyYmFuX2JheW91JyxcbiAgICAgIHR5cGU6ICd1cmJhbicsXG4gICAgICBsYWJlbDogJ1N1bmNvYXN0IENpdHknLFxuICAgICAgeDogMjgwLFxuICAgICAgeTogNTY4LFxuICAgICAgcml2ZXJJZDogJ2JheW91JyxcbiAgICAgIGJ1aWx0VG9vbDogbnVsbCxcbiAgICAgIGxldmVsOiAwLFxuICAgICAgY2F1Z2h0VG9uczogMCxcbiAgICAgIHdoZWVsQW5nbGU6IDAsXG4gICAgICBwdWxzZVRpbWVyOiAwLFxuICAgICAgcGF0cm9sUGhhc2U6IDAsXG4gICAgfSxcblxuICAgIC8vIDMgUGFja2FnaW5nIFJlZGVzaWduIElubm92YXRpb24gSHViIFNsb3RzIChXYXRlcnNoZWQtd2lkZSBpbXBhY3QpXG4gICAge1xuICAgICAgaWQ6ICdpbm5vdl9ub3J0aCcsXG4gICAgICB0eXBlOiAnaW5ub3ZhdGlvbicsXG4gICAgICBsYWJlbDogJ05vcnRoIERlc2lnbiBMYWInLFxuICAgICAgeDogNDk1LFxuICAgICAgeTogMjE1LFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnaW5ub3ZfY2VudHJhbCcsXG4gICAgICB0eXBlOiAnaW5ub3ZhdGlvbicsXG4gICAgICBsYWJlbDogJ0NlbnRyYWwgUmVmaWxsIEh1YicsXG4gICAgICB4OiA0NzAsXG4gICAgICB5OiAzNzIsXG4gICAgICBidWlsdFRvb2w6IG51bGwsXG4gICAgICBsZXZlbDogMCxcbiAgICAgIGNhdWdodFRvbnM6IDAsXG4gICAgICB3aGVlbEFuZ2xlOiAwLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIHBhdHJvbFBoYXNlOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdpbm5vdl9zb3V0aCcsXG4gICAgICB0eXBlOiAnaW5ub3ZhdGlvbicsXG4gICAgICBsYWJlbDogJ1NvdXRoIEVjby1QYWNrYWdpbmcnLFxuICAgICAgeDogNTA1LFxuICAgICAgeTogNTAyLFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMCxcbiAgICB9LFxuXG4gICAgLy8gMyBPcGVuLU9jZWFuIEJvb20gUGF0cm9sIFpvbmVzXG4gICAge1xuICAgICAgaWQ6ICdvY2Vhbl9ub3J0aCcsXG4gICAgICB0eXBlOiAnb2NlYW4nLFxuICAgICAgbGFiZWw6ICdOb3J0aCBHeXJlIFpvbmUnLFxuICAgICAgeDogMTAzMCxcbiAgICAgIHk6IDIwNSxcbiAgICAgIGJ1aWx0VG9vbDogbnVsbCxcbiAgICAgIGxldmVsOiAwLFxuICAgICAgY2F1Z2h0VG9uczogMCxcbiAgICAgIHdoZWVsQW5nbGU6IDAsXG4gICAgICBwdWxzZVRpbWVyOiAwLFxuICAgICAgcGF0cm9sUGhhc2U6IDAuNCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnb2NlYW5fbWlkJyxcbiAgICAgIHR5cGU6ICdvY2VhbicsXG4gICAgICBsYWJlbDogJ0NlbnRyYWwgQ3VycmVudCcsXG4gICAgICB4OiAxMDc1LFxuICAgICAgeTogMzY4LFxuICAgICAgYnVpbHRUb29sOiBudWxsLFxuICAgICAgbGV2ZWw6IDAsXG4gICAgICBjYXVnaHRUb25zOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICBwYXRyb2xQaGFzZTogMi4xLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdvY2Vhbl9zb3V0aCcsXG4gICAgICB0eXBlOiAnb2NlYW4nLFxuICAgICAgbGFiZWw6ICdTb3V0aCBEcmlmdCBab25lJyxcbiAgICAgIHg6IDEwMjAsXG4gICAgICB5OiA1MjUsXG4gICAgICBidWlsdFRvb2w6IG51bGwsXG4gICAgICBsZXZlbDogMCxcbiAgICAgIGNhdWdodFRvbnM6IDAsXG4gICAgICB3aGVlbEFuZ2xlOiAwLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIHBhdHJvbFBoYXNlOiA0LjAsXG4gICAgfSxcbiAgXTtcbn1cblxuLy8gU2FtcGxlIGEgcG9pbnQgYW5kIHRhbmdlbnQgYWxvbmcgYSByaXZlcidzIHBvbHlsaW5lIGF0IG5vcm1hbGl6ZWQgdCBpbiBbMCwgMV1cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVSaXZlclBvaW50KHJpdmVyOiBSaXZlckRlZiwgdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYW5nbGU6IG51bWJlciB9IHtcbiAgY29uc3QgcHRzID0gcml2ZXIucG9pbnRzO1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICBjb25zdCBzZWdDb3VudCA9IHB0cy5sZW5ndGggLSAxO1xuICBjb25zdCBzY2FsZWQgPSBjbGFtcGVkICogc2VnQ291bnQ7XG4gIGNvbnN0IGlkeCA9IE1hdGgubWluKHNlZ0NvdW50IC0gMSwgTWF0aC5mbG9vcihzY2FsZWQpKTtcbiAgY29uc3QgbG9jYWxUID0gc2NhbGVkIC0gaWR4O1xuICBjb25zdCBhID0gcHRzW2lkeF07XG4gIGNvbnN0IGIgPSBwdHNbaWR4ICsgMV07XG4gIHJldHVybiB7XG4gICAgeDogYS54ICsgKGIueCAtIGEueCkgKiBsb2NhbFQsXG4gICAgeTogYS55ICsgKGIueSAtIGEueSkgKiBsb2NhbFQsXG4gICAgYW5nbGU6IE1hdGguYXRhbjIoYi55IC0gYS55LCBiLnggLSBhLngpLFxuICB9O1xufVxuIiwgImltcG9ydCB7IExPR0lDQUxfSEVJR0hULCBMT0dJQ0FMX1dJRFRILCBUT09MUyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IENPQVNUTElORV9QT0lOVFMsIEZPT1RISUxMX1BPTFlHT04sIEhJR0hMQU5EX1BPTFlHT04sIFJJVkVSUywgc2FtcGxlUml2ZXJQb2ludCB9IGZyb20gJy4vbWFwRGF0YSc7XG5pbXBvcnQgeyBXYXRlcnNoZWRTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFBsYWNlbWVudFNsb3QsIFRvb2xJZCwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENhbWVyYVRyYW5zZm9ybSB7XG4gIHNjYWxlOiBudW1iZXI7XG4gIG9mZnNldFg6IG51bWJlcjtcbiAgb2Zmc2V0WTogbnVtYmVyO1xuICB2aWV3VzogbnVtYmVyO1xuICB2aWV3SDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgV2F0ZXJzaGVkUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgc3ByaXRlczogUGFydGlhbDxSZWNvcmQ8VG9vbElkLCBIVE1MSW1hZ2VFbGVtZW50Pj4gPSB7fTtcbiAgcHJpdmF0ZSB0cmFuc2Zvcm06IENhbWVyYVRyYW5zZm9ybSA9IHsgc2NhbGU6IDEsIG9mZnNldFg6IDAsIG9mZnNldFk6IDAsIHZpZXdXOiAxMjgwLCB2aWV3SDogNzIwIH07XG5cbiAgaG92ZXJlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGRyYWdUb29sOiBUb29sSWQgfCBudWxsID0gbnVsbDtcbiAgZHJhZ1BvaW50ZXJMb2dpY2FsOiBWZWMyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5wcmVsb2FkU3ByaXRlcygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTcHJpdGVzKCk6IHZvaWQge1xuICAgIChPYmplY3Qua2V5cyhUT09MUykgYXMgVG9vbElkW10pLmZvckVhY2goKGlkKSA9PiB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5zcmMgPSBUT09MU1tpZF0uc3ByaXRlUGF0aDtcbiAgICAgIHRoaXMuc3ByaXRlc1tpZF0gPSBpbWc7XG4gICAgfSk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt3fXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHtofXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gUmVzZXJ2ZSBnZW50bGUgc2FmZSB2ZXJ0aWNhbCByb29tIGZvciB0b3AgSFVEIGFuZCBib3R0b20gZG9jayB3aGlsZSBmaWxsaW5nIHRoZSB2aWV3cG9ydCBjbGVhbmx5XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCBwYWRUb3AgPSBpc1BvcnRyYWl0ID8gMTA1IDogNjg7XG4gICAgY29uc3QgcGFkQm90dG9tID0gaXNQb3J0cmFpdCA/IDE0OCA6IDk2O1xuICAgIGNvbnN0IGF2YWlsVyA9IHc7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIGNvbnN0IHNjYWxlWCA9IGF2YWlsVyAvIExPR0lDQUxfV0lEVEg7XG4gICAgY29uc3Qgc2NhbGVZID0gYXZhaWxIIC8gTE9HSUNBTF9IRUlHSFQ7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbihzY2FsZVgsIHNjYWxlWSk7XG4gICAgY29uc3Qgb2Zmc2V0WCA9ICh3IC0gTE9HSUNBTF9XSURUSCAqIHNjYWxlKSAqIDAuNTtcbiAgICBjb25zdCBvZmZzZXRZID0gcGFkVG9wICsgKGF2YWlsSCAtIExPR0lDQUxfSEVJR0hUICogc2NhbGUpICogMC41O1xuXG4gICAgdGhpcy50cmFuc2Zvcm0gPSB7IHNjYWxlLCBvZmZzZXRYLCBvZmZzZXRZLCB2aWV3Vzogdywgdmlld0g6IGggfTtcbiAgfVxuXG4gIHNjcmVlblRvTG9naWNhbChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IFZlYzIge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gKGNsaWVudFggLSByZWN0LmxlZnQgLSB0aGlzLnRyYW5zZm9ybS5vZmZzZXRYKSAvIHRoaXMudHJhbnNmb3JtLnNjYWxlO1xuICAgIGNvbnN0IHkgPSAoY2xpZW50WSAtIHJlY3QudG9wIC0gdGhpcy50cmFuc2Zvcm0ub2Zmc2V0WSkgLyB0aGlzLnRyYW5zZm9ybS5zY2FsZTtcbiAgICByZXR1cm4geyB4LCB5IH07XG4gIH1cblxuICBmaW5kU2xvdEF0KGxvZ2ljYWw6IFZlYzIsIHNpbTogV2F0ZXJzaGVkU2ltdWxhdGlvbiwgZXh0cmFSYWRpdXMgPSAwKTogUGxhY2VtZW50U2xvdCB8IG51bGwge1xuICAgIGxldCBiZXN0OiBQbGFjZW1lbnRTbG90IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gNDQgKyBleHRyYVJhZGl1cztcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc2ltLnNsb3RzKSB7XG4gICAgICBjb25zdCBkeCA9IHMueCAtIGxvZ2ljYWwueDtcbiAgICAgIGNvbnN0IGR5ID0gcy55IC0gbG9naWNhbC55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgICBiZXN0ID0gcztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICByZW5kZXIoc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyB2aWV3Vywgdmlld0gsIHNjYWxlLCBvZmZzZXRYLCBvZmZzZXRZIH0gPSB0aGlzLnRyYW5zZm9ybTtcblxuICAgIC8vIDEuIEZ1bGwtdmlld3BvcnQgZGVlcCBvY2VhbiBiYWNrZHJvcCBzbyBsZXR0ZXJib3hpbmcgbmV2ZXIgbG9va3MgbGlrZSBibGFjayBiYXJzXG4gICAgY29uc3Qgb2NlYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHZpZXdXLCB2aWV3SCk7XG4gICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhM2E1YycpO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNzJhNDYnKTtcbiAgICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQxYzMyJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG9jZWFuR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdmlld1csIHZpZXdIKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShvZmZzZXRYLCBvZmZzZXRZKTtcbiAgICBjdHguc2NhbGUoc2NhbGUsIHNjYWxlKTtcblxuICAgIC8vIDIuIE9jZWFuIGJhdGh5bWV0cnkgY29udG91cnMgJiBjdXJyZW50c1xuICAgIHRoaXMuZHJhd09jZWFuKGN0eCwgc2ltKTtcblxuICAgIC8vIDMuIENvYXN0YWwgbGFuZG1hc3MgJiB0b3BvZ3JhcGhpYyB3YXRlcnNoZWQgbGF5ZXJzXG4gICAgdGhpcy5kcmF3V2F0ZXJzaGVkTGFuZChjdHgsIHNpbSk7XG5cbiAgICAvLyA0LiBSaXZlcnMgd2l0aCBhbmltYXRlZCBjdXJyZW50IGNoZXZyb25zXG4gICAgdGhpcy5kcmF3Uml2ZXJzKGN0eCwgc2ltKTtcblxuICAgIC8vIDUuIEV4cGFuZGluZyByaXBwbGUgZWZmZWN0cyAoZS5nLiwgUGFja2FnaW5nIFJlZGVzaWduIGVjby13YXZlKVxuICAgIHRoaXMuZHJhd1JpcHBsZXMoY3R4LCBzaW0pO1xuXG4gICAgLy8gNi4gUGxhY2VtZW50IHNsb3RzICYgYnVpbHQgc3RydWN0dXJlc1xuICAgIHRoaXMuZHJhd1Nsb3RzKGN0eCwgc2ltKTtcblxuICAgIC8vIDcuIE1hY3JvLXBsYXN0aWMgJiBkaXNwZXJzZWQgbWljcm8tcGxhc3RpYyBkZWJyaXMgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3RGVicmlzKGN0eCwgc2ltKTtcblxuICAgIC8vIDguIE1hcCByZWdpb24gbGFiZWxzIChcIklOTEFORCBXQVRFUlNIRURcIiwgXCJSSVZFUiBNT1VUSFNcIiwgXCJPUEVOIE9DRUFOIEdZUkVcIilcbiAgICB0aGlzLmRyYXdNYXBMYWJlbHMoY3R4LCBzaW0pO1xuXG4gICAgLy8gOS4gU3Rvcm0gc3VyZ2UgcmFpbiAmIGRhcmtlbmluZyBhdG1vc3BoZXJlXG4gICAgaWYgKHNpbS5zdG9ybUludGVuc2l0eSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZHJhd1N0b3JtV2VhdGhlcihjdHgsIHNpbSk7XG4gICAgfVxuXG4gICAgLy8gMTAuIEZsb2F0aW5nIGZlZWRiYWNrIG51bWJlcnMgKFwiKzEuNnRcIiwgXCJHUkFOVCBCT05VUyArJDE2MFwiKVxuICAgIHRoaXMuZHJhd0Zsb2F0aW5nVGV4dHMoY3R4LCBzaW0pO1xuXG4gICAgLy8gMTEuIERyYWctYW5kLWRyb3AgZ2hvc3QgcHJldmlld1xuICAgIGlmICh0aGlzLmRyYWdUb29sICYmIHRoaXMuZHJhZ1BvaW50ZXJMb2dpY2FsKSB7XG4gICAgICB0aGlzLmRyYXdEcmFnR2hvc3QoY3R4LCB0aGlzLmRyYWdUb29sLCB0aGlzLmRyYWdQb2ludGVyTG9naWNhbCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJhY2VQb2x5Z29uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwdHM6IFZlYzJbXSk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T2NlYW4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogV2F0ZXJzaGVkU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIC8vIEJhdGh5bWV0cnkgZGVwdGggcmluZ3MgYWxvbmcgdGhlIGVhc3Rlcm4gb2NlYW5cbiAgICBjb25zdCB0ID0gc2ltLnNpbVRpbWU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBneXJlWCA9IDExMzU7XG4gICAgY29uc3QgZ3lyZVkgPSAzNjU7XG5cbiAgICAvLyBTdWJ0bGUgb2NlYW4gcG9sbHV0aW9uIHRpbnQgd2hlbiBvY2VhbiBwbGFzdGljIHJpc2VzXG4gICAgaWYgKHNpbS5vY2VhblBsYXN0aWNQY3QgPiAyMCkge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigwLjMyLCAoKHNpbS5vY2VhblBsYXN0aWNQY3QgLSAyMCkgLyA4MCkgKiAwLjMyKTtcbiAgICAgIGNvbnN0IHBvbGxHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGd5cmVYLCBneXJlWSwgMzAsIGd5cmVYLCBneXJlWSwgMzIwKTtcbiAgICAgIHBvbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTEsIDExMywgMTMzLCAke2FscGhhfSlgKTtcbiAgICAgIHBvbGxHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDExMywgMTMzLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBvbGxHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDc0MCwgMCwgNTQwLCBMT0dJQ0FMX0hFSUdIVCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHN3aXJsaW5nIFBhY2lmaWMgR3lyZSBjdXJyZW50IHJpbmdzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFsxNiwgMThdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdCAqIDE4O1xuICAgIGZvciAobGV0IHIgPSA5MDsgciA8PSAyNzA7IHIgKz0gNjApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGd5cmVYLCBneXJlWSwgciAqIDAuODUsIHIgKiAxLjEyLCAwLjEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBHZW50bGUgd2F2ZSBzaGltbWVyIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4xNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3Qgd3ggPSA4NjAgKyAoKGkgKiA5NyArIHQgKiAxNCkgJSAzOTApO1xuICAgICAgY29uc3Qgd3kgPSA2NSArIChpICogNTUpICUgNjAwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh3eCwgd3kpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8od3ggKyAxMiwgd3kgLSA0LCB3eCArIDI0LCB3eSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXRlcnNoZWRMYW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IFdhdGVyc2hlZFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICAvLyBGdWxsLWJsZWVkIGxhbmQgcG9seWdvbiBleHRlbmRpbmcgc2VhbWxlc3NseSBvZmYgdGhlIHdlc3Rlcm4sIHRvcCwgYW5kIGJvdHRvbSB2aWV3cG9ydCBlZGdlc1xuICAgIGNvbnN0IGJsZWVkTGFuZDogVmVjMltdID0gW1xuICAgICAgeyB4OiAtNjAwLCB5OiAtNDAwIH0sXG4gICAgICB7IHg6IDc2MCwgeTogLTQwMCB9LFxuICAgICAgLi4uQ09BU1RMSU5FX1BPSU5UUy5zbGljZSgxLCBDT0FTVExJTkVfUE9JTlRTLmxlbmd0aCAtIDEpLFxuICAgICAgeyB4OiA3MzAsIHk6IExPR0lDQUxfSEVJR0hUICsgNDAwIH0sXG4gICAgICB7IHg6IC02MDAsIHk6IExPR0lDQUxfSEVJR0hUICsgNDAwIH0sXG4gICAgXTtcbiAgICBjb25zdCBzaG9yZUxpbmUgPSBDT0FTVExJTkVfUE9JTlRTLnNsaWNlKDEsIENPQVNUTElORV9QT0lOVFMubGVuZ3RoIC0gMSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFNoYWxsb3cgdHVycXVvaXNlIGNvYXN0YWwgc2hlbGYgZ2xvdyBhbG9uZyB0aGUgc2hvcmVsaW5lIG9ubHlcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzaG9yZUxpbmVbMF0ueCwgLTQwMCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHNob3JlTGluZSkgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgY3R4LmxpbmVUbyhzaG9yZUxpbmVbc2hvcmVMaW5lLmxlbmd0aCAtIDFdLngsIExPR0lDQUxfSEVJR0hUICsgNDAwKTtcbiAgICBjdHgubGluZVdpZHRoID0gMzQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDUsIDIxMiwgMTkxLCAwLjI0KSc7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTYW5keSBiZWFjaCBzaG9yZWxpbmUgcmltIGFsb25nIGVhc3Rlcm4gY29hc3Qgb25seVxuICAgIGN0eC5saW5lV2lkdGggPSAxMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U3ZDdhOSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQmFzZSBjb2FzdGFsIHBsYWluIChsdXNoIGNvYXN0YWwgZ3JlZW4pXG4gICAgdGhpcy50cmFjZVBvbHlnb24oY3R4LCBibGVlZExhbmQpO1xuICAgIGNvbnN0IGxhbmRHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDgyMCwgMCk7XG4gICAgbGFuZEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMWY0ZDNmJyk7XG4gICAgbGFuZEdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMmI2NzRmJyk7XG4gICAgbGFuZEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjM2I3ZTVjJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxhbmRHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDbGlwIHRvIGxhbmQgZm9yIHRvcG9ncmFwaGljIGNvbnRvdXIgdGVycmFjZXMgJiBzdWJ0bGUgd2F0ZXJzaGVkIGdyaWRcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gTWlkLWVsZXZhdGlvbiB0ZXJyYWNlXG4gICAgdGhpcy50cmFjZVBvbHlnb24oY3R4LCBISUdITEFORF9QT0xZR09OKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjYsIDY2LCA1MiwgMC41MiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTM0LCAyMzksIDE3MiwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRm9vdGhpbGwgZWxldmF0aW9uIHRlcnJhY2VcbiAgICB0aGlzLnRyYWNlUG9seWdvbihjdHgsIEZPT1RISUxMX1BPTFlHT04pO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOSwgNTIsIDQyLCAwLjU2KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcmlzcCB2ZWN0b3IgY2FydG9ncmFwaHkgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgeCA9IDgwOyB4IDwgODQwOyB4ICs9IDgwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBMT0dJQ0FMX0hFSUdIVCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSA4MDsgeSA8IExPR0lDQUxfSEVJR0hUOyB5ICs9IDgwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyg4NDAsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBjaXR5IGRpc3RyaWN0IGZvb3RwcmludHMgYXJvdW5kIGVhY2ggdXJiYW4gaHViXG4gICAgZm9yIChjb25zdCBzIG9mIHNpbS5zbG90cykge1xuICAgICAgaWYgKHMudHlwZSAhPT0gJ3VyYmFuJykgY29udGludWU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDM2LCA0OCwgMC4zOCknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLngsIHMueSwgNDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBUaW55IHN0eWxpemVkIGNpdHkgYmxvY2tzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAzLCAyMTMsIDIyNSwgMC4yNSknO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gNikgKiBNYXRoLlBJICogMiArIDAuMztcbiAgICAgICAgY29uc3QgYnggPSBzLnggKyBNYXRoLmNvcyhhKSAqIDI4IC0gNTtcbiAgICAgICAgY29uc3QgYnkgPSBzLnkgKyBNYXRoLnNpbihhKSAqIDI0IC0gNDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KGJ4LCBieSwgMTAsIDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaXZlcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogV2F0ZXJzaGVkU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBzaW0uc2ltVGltZTtcbiAgICBjb25zdCBmbG93TXVsdCA9IHNpbS5zdG9ybUFjdGl2ZSA/IDIuNCA6IDEuMDtcblxuICAgIGZvciAoY29uc3Qgcml2ZXIgb2YgUklWRVJTKSB7XG4gICAgICBjb25zdCBwdHMgPSByaXZlci5wb2ludHM7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcblxuICAgICAgLy8gUml2ZXJiYW5rIHNoYWRvd1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDksIDM0LCA0NiwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHJpdmVyLndpZHRoICsgODtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTWFpbiByaXZlciB3YXRlciBjaGFubmVsXG4gICAgICBjb25zdCB3YXRlckNvbG9yID0gc2ltLnN0b3JtQWN0aXZlID8gJyMwZWE1ZTknIDogJyMxZmEzYzknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gd2F0ZXJDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSByaXZlci53aWR0aDtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQnJpZ2h0IGNlbnRlciBmbG93IGhpZ2hsaWdodFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHJpdmVyLndpZHRoICogMC40MjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgY3VycmVudCBkYXNoZXMgZmxvd2luZyBXZXN0IC0+IEVhc3RcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNCwgMjQyLCAyNTQsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzEyLCAyMF0pO1xuICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXQgKiA0OCAqIGZsb3dNdWx0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gUml2ZXIgbmFtZSBsYWJlbCBuZWF0bHkgcGxhY2VkIG1pZC1yaXZlclxuICAgICAgY29uc3QgbWlkID0gc2FtcGxlUml2ZXJQb2ludChyaXZlciwgMC41Mik7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDI1LCAzOCwgMC43MiknO1xuICAgICAgY29uc3QgbGFiZWxXID0gY3R4Lm1lYXN1cmVUZXh0KHJpdmVyLm5hbWUpLndpZHRoICsgMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KG1pZC54IC0gbGFiZWxXIC8gMiwgbWlkLnkgLSByaXZlci53aWR0aCAqIDAuNSAtIDIyLCBsYWJlbFcsIDE4LCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkOGYzZmYnO1xuICAgICAgY3R4LmZpbGxUZXh0KHJpdmVyLm5hbWUsIG1pZC54LCBtaWQueSAtIHJpdmVyLndpZHRoICogMC41IC0gOSk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmlwcGxlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBycCBvZiBzaW0ucmlwcGxlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcnAubGlmZSAvIHJwLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocnAueCwgcnAueSwgcnAucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBycC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC43NTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nsb3RzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IFdhdGVyc2hlZFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVUb29sID0gdGhpcy5kcmFnVG9vbCA/PyBzaW0uc2VsZWN0ZWRUb29sO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4oc2ltLnNpbVRpbWUgKiA1LjIpO1xuXG4gICAgZm9yIChjb25zdCBzbG90IG9mIHNpbS5zbG90cykge1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkU2xvdElkID09PSBzbG90LmlkO1xuICAgICAgY29uc3QgbWF0Y2hlc1Rvb2wgPSBhY3RpdmVUb29sID8gVE9PTFNbYWN0aXZlVG9vbF0uc2xvdFR5cGUgPT09IHNsb3QudHlwZSA6IGZhbHNlO1xuICAgICAgY29uc3QgY2FuQWN0ID0gYWN0aXZlVG9vbCA/IHNpbS5jYW5QbGFjZUF0U2xvdChzbG90LCBhY3RpdmVUb29sKSA6IG51bGw7XG4gICAgICBjb25zdCBpc1R1dG9yaWFsVGFyZ2V0ID1cbiAgICAgICAgKHNpbS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgc2xvdC50eXBlID09PSAncml2ZXJfbW91dGgnICYmICFzbG90LmJ1aWx0VG9vbCkgfHxcbiAgICAgICAgKHNpbS50dXRvcmlhbFN0ZXAgPT09IDIgJiYgc2xvdC50eXBlID09PSAndXJiYW4nICYmICFzbG90LmJ1aWx0VG9vbCk7XG5cbiAgICAgIC8vIENvbXB1dGUgZHJhdyBwb3NpdGlvbiAob2NlYW4gYm9vbSBnZW50bHkgcGF0cm9scyBhcm91bmQgaXRzIHpvbmUpXG4gICAgICBsZXQgZHJhd1ggPSBzbG90Lng7XG4gICAgICBsZXQgZHJhd1kgPSBzbG90Lnk7XG4gICAgICBpZiAoc2xvdC5idWlsdFRvb2wgPT09ICdvY2Vhbl9ib29tJykge1xuICAgICAgICBkcmF3WCArPSBNYXRoLnNpbihzbG90LnBhdHJvbFBoYXNlKSAqIDMyO1xuICAgICAgICBkcmF3WSArPSBNYXRoLmNvcyhzbG90LnBhdHJvbFBoYXNlICogMC43KSAqIDM4O1xuICAgICAgfVxuXG4gICAgICBjdHguc2F2ZSgpO1xuXG4gICAgICAvLyBab25lIGhpZ2hsaWdodCByaW5nIHdoZW4gbWF0Y2hpbmcgdG9vbCBzZWxlY3RlZCBvciB0dXRvcmlhbCBndWlkZXMgaGVyZVxuICAgICAgaWYgKG1hdGNoZXNUb29sIHx8IGlzVHV0b3JpYWxUYXJnZXQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGlzVHV0b3JpYWxUYXJnZXRcbiAgICAgICAgICA/ICcjZmJiZjI0J1xuICAgICAgICAgIDogY2FuQWN0Py5va1xuICAgICAgICAgICAgPyBUT09MU1thY3RpdmVUb29sIV0uYWNjZW50Q29sb3JcbiAgICAgICAgICAgIDogJyM5NGEzYjgnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc2xvdC54LCBzbG90LnksIDI4ICsgKGlzVHV0b3JpYWxUYXJnZXQgfHwgaXNIb3ZlcmVkID8gcHVsc2UgKiA2IDogMCksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCAmJiBjYW5BY3Q/Lm9rID8gJ3JnYmEoNDUsIDIxMiwgMTkxLCAwLjI2KScgOiAncmdiYSgxNSwgNDIsIDY2LCAwLjM1KSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgfHwgaXNUdXRvcmlhbFRhcmdldCA/IDMuNSA6IDI7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpbmdDb2xvcjtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC1zaW0uc2ltVGltZSAqIDIyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghc2xvdC5idWlsdFRvb2wpIHtcbiAgICAgICAgLy8gRW1wdHkgc2xvdCBub2RlIG1hcmtlclxuICAgICAgICBjb25zdCB6b25lQ29sb3JzOiBSZWNvcmQ8UGxhY2VtZW50U2xvdFsndHlwZSddLCBzdHJpbmc+ID0ge1xuICAgICAgICAgIHJpdmVyX21vdXRoOiAnIzJkZDRiZicsXG4gICAgICAgICAgdXJiYW46ICcjNGFkZTgwJyxcbiAgICAgICAgICBpbm5vdmF0aW9uOiAnIzM4YmRmOCcsXG4gICAgICAgICAgb2NlYW46ICcjZmI3MTg1JyxcbiAgICAgICAgfTtcbiAgICAgICAgY29uc3QgemMgPSB6b25lQ29sb3JzW3Nsb3QudHlwZV07XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzbG90LngsIHNsb3QueSwgMTcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDI4LCA0NCwgMC43OCknO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB6YztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIFBsdXMgaWNvbiBpbnNpZGUgZW1wdHkgbm9kZVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB6YztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNsb3QueCAtIDYsIHNsb3QueSk7XG4gICAgICAgIGN0eC5saW5lVG8oc2xvdC54ICsgNiwgc2xvdC55KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzbG90LngsIHNsb3QueSAtIDYpO1xuICAgICAgICBjdHgubGluZVRvKHNsb3QueCwgc2xvdC55ICsgNik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBDb25jaXNlIHNsb3QgbGFiZWwgdW5kZXJuZWF0aFxuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAyMiwgMzYsIDAuNzgpJztcbiAgICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQoc2xvdC5sYWJlbCkud2lkdGggKyAxMDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgucm91bmRSZWN0KHNsb3QueCAtIHR3IC8gMiwgc2xvdC55ICsgMjAsIHR3LCAxNiwgNSk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChzbG90LmxhYmVsLCBzbG90LngsIHNsb3QueSArIDMyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEJ1aWx0IHN0cnVjdHVyZSByZW5kZXJpbmdcbiAgICAgICAgY29uc3QgY2ZnID0gVE9PTFNbc2xvdC5idWlsdFRvb2xdO1xuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLnNwcml0ZXNbc2xvdC5idWlsdFRvb2xdO1xuXG4gICAgICAgIC8vIFNlcnZpY2UgcmFkaXVzIGdsb3cgZm9yIE11bmljaXBhbCAmIE9jZWFuIEJvb21cbiAgICAgICAgaWYgKHNsb3QuYnVpbHRUb29sID09PSAnbXVuaWNpcGFsJykge1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKGRyYXdYLCBkcmF3WSwgNDQgKyBwdWxzZSAqIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3NCwgMjIyLCAxMjgsIDAuMzgpJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xvdC5idWlsdFRvb2wgPT09ICdvY2Vhbl9ib29tJykge1xuICAgICAgICAgIGNvbnN0IHJhZCA9IHNsb3QubGV2ZWwgPj0gMiA/IDQ2IDogMzY7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoZHJhd1gsIGRyYXdZLCByYWQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC4xMiknO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjQ1KSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBBbmltYXRlZCB3YXRlcndoZWVsICYgY29udmV5b3IgZ2xvdyBmb3IgU29sYXIgSW50ZXJjZXB0b3JcbiAgICAgICAgaWYgKHNsb3QuYnVpbHRUb29sID09PSAnaW50ZXJjZXB0b3InKSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHgudHJhbnNsYXRlKGRyYXdYLCBkcmF3WSk7XG4gICAgICAgICAgY3R4LnJvdGF0ZShzbG90LmFuZ2xlID8/IDApO1xuICAgICAgICAgIC8vIFNwaW5uaW5nIGNvbGxlY3RvciB3aGVlbHMgb24gdG9wL2JvdHRvbSBmbGFua3NcbiAgICAgICAgICBmb3IgKGNvbnN0IHd5IG9mIFstMjIsIDIyXSkge1xuICAgICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICAgIGN0eC50cmFuc2xhdGUoLTQsIHd5KTtcbiAgICAgICAgICAgIGN0eC5yb3RhdGUoc2xvdC53aGVlbEFuZ2xlKTtcbiAgICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykge1xuICAgICAgICAgICAgICBjb25zdCBhID0gKGsgKiBNYXRoLlBJKSAvIDI7XG4gICAgICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhhKSAqIC02LCBNYXRoLnNpbihhKSAqIC02KTtcbiAgICAgICAgICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIDYsIE1hdGguc2luKGEpICogNik7XG4gICAgICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBEcmF3IHJhc3RlciBzcHJpdGVcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShkcmF3WCwgZHJhd1kpO1xuICAgICAgICBjb25zdCBwb3BTY2FsZSA9IDEgKyBzbG90LnB1bHNlVGltZXIgKiAwLjIyO1xuICAgICAgICBjdHguc2NhbGUocG9wU2NhbGUsIHBvcFNjYWxlKTtcbiAgICAgICAgaWYgKHNsb3QuYnVpbHRUb29sID09PSAnaW50ZXJjZXB0b3InKSB7XG4gICAgICAgICAgY3R4LnJvdGF0ZSgoc2xvdC5hbmdsZSA/PyAwKSArIE1hdGguUEkpO1xuICAgICAgICAgIGlmIChpbWcgJiYgaW1nLmNvbXBsZXRlICYmIGltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAgICAgICBjdHguZHJhd0ltYWdlKGltZywgLTM2LCAtMTgsIDcyLCAzNik7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHNsb3QuYnVpbHRUb29sID09PSAnb2NlYW5fYm9vbScpIHtcbiAgICAgICAgICBjdHgucm90YXRlKE1hdGguc2luKHNsb3QucGF0cm9sUGhhc2UpICogMC4yNSk7XG4gICAgICAgICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtMjgsIC0yOCwgNTYsIDU2KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtMjYsIC0yNiwgNTIsIDUyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgICAvLyBMZXZlbCBiYWRnZSAoTHYxIC8gTHYyKVxuICAgICAgICBjdHguZmlsbFN0eWxlID0gc2xvdC5sZXZlbCA+PSAyID8gJyNmYmJmMjQnIDogY2ZnLmFjY2VudENvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoZHJhd1ggKyAxNCwgZHJhd1kgLSAyNiwgMjYsIDE1LCA1KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwNDFjMmMnO1xuICAgICAgICBjdHguZmlsbFRleHQoYEwke3Nsb3QubGV2ZWx9YCwgZHJhd1ggKyAyNywgZHJhd1kgLSAxNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEhvdmVyIHByaWNlIHRhZyBmb3IgdmFsaWQgYnVpbGQgLyB1cGdyYWRlXG4gICAgICBpZiAoaXNIb3ZlcmVkICYmIGNhbkFjdCAmJiBjYW5BY3Qub2spIHtcbiAgICAgICAgY29uc3QgdGFnID0gY2FuQWN0LmlzVXBncmFkZSA/IGBVcGdyYWRlICQke2NhbkFjdC5jb3N0fWAgOiBgQnVpbGQgJCR7Y2FuQWN0LmNvc3R9YDtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoICsgMTQ7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAyOCwgNDIsIDAuOTQpJztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyZGQ0YmYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3Qoc2xvdC54IC0gdHcgLyAyLCBzbG90LnkgLSA0NiwgdHcsIDIyLCA2KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM0YWRlODAnO1xuICAgICAgICBjdHguZmlsbFRleHQodGFnLCBzbG90LngsIHNsb3QueSAtIDMxKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWJyaXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogV2F0ZXJzaGVkU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0uZGVicmlzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICdtYWNybycpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNiwgMjAsIDM0LCAwLjc1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICAgIGlmIChwLnNoYXBlID09PSAnYm90dGxlJykge1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgucm91bmRSZWN0KC1wLnNpemUgKiAwLjcsIC1wLnNpemUgKiAwLjM1LCBwLnNpemUgKiAxLjQsIHAuc2l6ZSAqIDAuNywgMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAocC5zaGFwZSA9PT0gJ2JhZycpIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYygwLCAwLCBwLnNpemUgKiAwLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LmZpbGxSZWN0KC1wLnNpemUgKiAwLjUsIC1wLnNpemUgKiAwLjQ1LCBwLnNpemUsIHAuc2l6ZSAqIDAuOSk7XG4gICAgICAgICAgY3R4LnN0cm9rZVJlY3QoLXAuc2l6ZSAqIDAuNSwgLXAuc2l6ZSAqIDAuNDUsIHAuc2l6ZSwgcC5zaXplICogMC45KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRGlzcGVyc2VkIG1pY3JvLXBsYXN0aWMgY29uZmV0dGkgc3BlY2sgaW4gb3BlbiBvY2VhblxuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hcExhYmVscyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5sZXR0ZXJTcGFjaW5nID0gJzFweCc7XG5cbiAgICBjb25zdCBkcmF3Wm9uZVRpdGxlID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIHN1Yjogc3RyaW5nLCBjb2xvcjogc3RyaW5nKSA9PiB7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMjQsIDM4LCAwLjY4KSc7XG4gICAgICBjb25zdCB3ID0gTWF0aC5tYXgoY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoLCBjdHgubWVhc3VyZVRleHQoc3ViKS53aWR0aCkgKyAyMDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoeCAtIHcgLyAyLCB5IC0gMTQsIHcsIDM0LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSk7XG4gICAgICBjdHguZm9udCA9ICc0MDAgMTFweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICAgIGN0eC5maWxsVGV4dChzdWIsIHgsIHkgKyAxNCk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIH07XG5cbiAgICBkcmF3Wm9uZVRpdGxlKDI0MCwgNTIsICdJTkxBTkQgV0FURVJTSEVEJywgJ011bmljaXBhbCBXYXN0ZSAmIFJlZGVzaWduJywgJyM0YWRlODAnKTtcbiAgICBkcmF3Wm9uZVRpdGxlKDc5MCwgNTIsICdSSVZFUiBNT1VUSFMnLCAnSGlnaC1ST0kgTWFjcm8gSW50ZXJjZXB0aW9uJywgJyMyZGQ0YmYnKTtcbiAgICBkcmF3Wm9uZVRpdGxlKFxuICAgICAgMTA4MCxcbiAgICAgIDUyLFxuICAgICAgJ09QRU4gT0NFQU4gR1lSRScsXG4gICAgICBzaW0ub2NlYW5QbGFzdGljUGN0ID49IDUwID8gJ0hpZ2ggTWljcm8tUGxhc3RpYyBEaXNwZXJzaW9uIScgOiAnU2NhdHRlcmVkIE1pY3JvLVBsYXN0aWNzJyxcbiAgICAgICcjZmI3MTg1J1xuICAgICk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0b3JtV2VhdGhlcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHNpbS5zdG9ybUludGVuc2l0eTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFN0b3JtIGNsb3VkIGdsb29tIG92ZXJsYXlcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTAsIDI0LCA0NCwgJHswLjI4ICogYX0pYDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgTE9HSUNBTF9XSURUSCwgTE9HSUNBTF9IRUlHSFQpO1xuXG4gICAgLy8gU2xhbnRlZCByYWluIHN0cmVha3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODYsIDIzMCwgMjUzLCAkezAuNDIgKiBhfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY29uc3QgdCA9IHNpbS5zaW1UaW1lICogNTIwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDg7IGkrKykge1xuICAgICAgY29uc3QgcnggPSAoKGkgKiA3MyArIHQgKiAwLjQ1KSAlIChMT0dJQ0FMX1dJRFRIICsgMTAwKSkgLSA1MDtcbiAgICAgIGNvbnN0IHJ5ID0gKChpICogOTcgKyB0KSAlIChMT0dJQ0FMX0hFSUdIVCArIDEwMCkpIC0gNTA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHJ4LCByeSk7XG4gICAgICBjdHgubGluZVRvKHJ4IC0gMTQsIHJ5ICsgMjYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmxvYXRpbmdUZXh0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTRweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IGZ0IG9mIHNpbS5mbG9hdGluZ1RleHRzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBmdC5saWZlIC8gZnQubWF4TGlmZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCAxOCwgMzAsIDAuODUpJztcbiAgICAgIGN0eC5maWxsVGV4dChmdC50ZXh0LCBmdC54ICsgMSwgZnQueSArIDEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZ0LmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGZ0LnRleHQsIGZ0LngsIGZ0LnkpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ0dob3N0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0b29sOiBUb29sSWQsIHBvczogVmVjMik6IHZvaWQge1xuICAgIGNvbnN0IGltZyA9IHRoaXMuc3ByaXRlc1t0b29sXTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCAzMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgMzQsIDU0LCAwLjYpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IFRPT0xTW3Rvb2xdLmFjY2VudENvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGlmIChpbWcgJiYgaW1nLmNvbXBsZXRlICYmIGltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBpZiAodG9vbCA9PT0gJ2ludGVyY2VwdG9yJykge1xuICAgICAgICBjdHguZHJhd0ltYWdlKGltZywgcG9zLnggLSAzMiwgcG9zLnkgLSAxNiwgNjQsIDMyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBwb3MueCAtIDI0LCBwb3MueSAtIDI0LCA0OCwgNDgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEJBU0VfUVVBUlRFUl9JTkNPTUUsXG4gIGNyZWF0ZUluaXRpYWxHcmFudHMsXG4gIEVEVV9QT1BVUFMsXG4gIElOSVRJQUxfT0NFQU5fUExBU1RJQ19QQ1QsXG4gIE1BWF9RVUFSVEVSUyxcbiAgUVVBUlRFUl9EVVJBVElPTl9TRUMsXG4gIFNFQVNPTl9OQU1FUyxcbiAgU1RBUlRJTkdfQlVER0VULFxuICBTVE9STV9RVUFSVEVSUyxcbiAgVE9PTFMsXG4gIFZJQ1RPUllfVE9OU19HT0FMLFxufSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBjcmVhdGVJbml0aWFsU2xvdHMsIFJJVkVSUywgc2FtcGxlUml2ZXJQb2ludCB9IGZyb20gJy4vbWFwRGF0YSc7XG5pbXBvcnQge1xuICBEZWJyaXNQYXJ0aWNsZSxcbiAgRWR1UG9wdXAsXG4gIEZsb2F0aW5nVGV4dCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEdyYW50TWlsZXN0b25lLFxuICBQbGFjZW1lbnRTbG90LFxuICBSaXBwbGVFZmZlY3QsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBzZng6IChuYW1lOiAncGxhY2UnIHwgJ2NvbGxlY3QnIHwgJ2NsaWNrJyB8ICdlcnJvcicgfCAnc3Rvcm0nIHwgJ2dyYW50JyB8ICd2aWN0b3J5JykgPT4gdm9pZDtcbiAgZWR1UG9wdXA6IChwb3B1cDogRWR1UG9wdXApID0+IHZvaWQ7XG4gIGdyYW50QmFubmVyOiAodGV4dDogc3RyaW5nKSA9PiB2b2lkO1xuICBjYW1wYWlnbkVuZDogKHdvbjogYm9vbGVhbiwgc3RhcnM6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuY29uc3QgTUFDUk9fQ09MT1JTID0gWycjZmI3MTg1JywgJyNmYmJmMjQnLCAnI2Y4ZmFmYycsICcjMzhiZGY4JywgJyNmYjkyM2MnXTtcbmNvbnN0IE1BQ1JPX1NIQVBFUzogQXJyYXk8J2JvdHRsZScgfCAnYmFnJyB8ICd3cmFwcGVyJz4gPSBbJ2JvdHRsZScsICdiYWcnLCAnd3JhcHBlciddO1xuXG5leHBvcnQgY2xhc3MgV2F0ZXJzaGVkU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgYnVkZ2V0ID0gU1RBUlRJTkdfQlVER0VUO1xuICB0b3RhbFNwZW50ID0gMDtcbiAgdXBzdHJlYW1TcGVudCA9IDA7XG4gIG9jZWFuU3BlbnQgPSAwO1xuICB0b25zUHJldmVudGVkID0gMDtcbiAgdG9uc0VzY2FwZWQgPSAwO1xuICBvY2VhblBsYXN0aWNQY3QgPSBJTklUSUFMX09DRUFOX1BMQVNUSUNfUENUO1xuICBxdWFydGVyID0gMTtcbiAgcXVhcnRlclRpbWVyID0gUVVBUlRFUl9EVVJBVElPTl9TRUM7XG4gIHNpbVRpbWUgPSAwO1xuICBzcGVlZE11bHRpcGxpZXIgPSAxO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgbW9kYWxQYXVzZWQgPSBmYWxzZTtcblxuICBzdG9ybVdhcm5pbmcgPSBmYWxzZTtcbiAgc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgc3Rvcm1JbnRlbnNpdHkgPSAwOyAvLyAwLi4xIHNtb290aCB2aXN1YWwgcmFtcFxuXG4gIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAgPSBvZmYsIDEgPSBwbGFjZSBpbnRlcmNlcHRvciwgMiA9IHBsYWNlIG11bmljaXBhbCwgMyA9IHJlYWR5IHRpcFxuICBzZWxlY3RlZFRvb2w6IFRvb2xJZCB8IG51bGwgPSBudWxsO1xuXG4gIHNsb3RzOiBQbGFjZW1lbnRTbG90W10gPSBjcmVhdGVJbml0aWFsU2xvdHMoKTtcbiAgZGVicmlzOiBEZWJyaXNQYXJ0aWNsZVtdID0gW107XG4gIGZsb2F0aW5nVGV4dHM6IEZsb2F0aW5nVGV4dFtdID0gW107XG4gIHJpcHBsZXM6IFJpcHBsZUVmZmVjdFtdID0gW107XG4gIGdyYW50czogR3JhbnRNaWxlc3RvbmVbXSA9IGNyZWF0ZUluaXRpYWxHcmFudHMoKTtcblxuICBwcml2YXRlIHNob3duUG9wdXBzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc3Bhd25BY2N1bTogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBwcml2YXRlIG5leHREZWJyaXNJZCA9IDE7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3O1xuICBwcml2YXRlIGNvbGxlY3RTZnhDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNlZWRBbWJpZW50RGVicmlzKCk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIExlaG1lciBQUk5HIGZvciByZXByb2R1Y2libGUgc2ltdWxhdGlvblxuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDQ4MjcxKSAlIDIxNDc0ODM2NDc7XG4gICAgcmV0dXJuICh0aGlzLnJuZ1N0YXRlIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkQW1iaWVudERlYnJpcygpOiB2b2lkIHtcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIGZvciAoY29uc3Qgcml2ZXIgb2YgUklWRVJTKSB7XG4gICAgICB0aGlzLnNwYXduQWNjdW1bcml2ZXIuaWRdID0gMDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSAwLjEgKyBpICogMC4yMjtcbiAgICAgICAgY29uc3QgcG9zID0gc2FtcGxlUml2ZXJQb2ludChyaXZlciwgdCk7XG4gICAgICAgIHRoaXMuZGVicmlzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHREZWJyaXNJZCsrLFxuICAgICAgICAgIGtpbmQ6ICdtYWNybycsXG4gICAgICAgICAgcml2ZXJJZDogcml2ZXIuaWQsXG4gICAgICAgICAgdCxcbiAgICAgICAgICB4OiBwb3MueCxcbiAgICAgICAgICB5OiBwb3MueSArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICB2eDogMCxcbiAgICAgICAgICB2eTogMCxcbiAgICAgICAgICBzaXplOiA1ICsgdGhpcy5yYW5kKCkgKiAzLFxuICAgICAgICAgIGNvbG9yOiBNQUNST19DT0xPUlNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIE1BQ1JPX0NPTE9SUy5sZW5ndGgpXSxcbiAgICAgICAgICBzaGFwZTogTUFDUk9fU0hBUEVTW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBNQUNST19TSEFQRVMubGVuZ3RoKV0sXG4gICAgICAgICAgcm90YXRpb246IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgdlJvdDogKHRoaXMucmFuZCgpIC0gMC41KSAqIDIuMixcbiAgICAgICAgICB0b25zOiAxLjYsXG4gICAgICAgICAgYWdlOiAwLFxuICAgICAgICAgIGNhdWdodDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBTZWVkIGEgZmV3IGRpc3BlcnNlZCBtaWNyby1wbGFzdGljcyBpbiB0aGUgb3BlbiBvY2VhbiBzbyB0aGUgY29udHJhc3QgaXMgdmlzaWJsZSByaWdodCBhd2F5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMjsgaSsrKSB7XG4gICAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dERlYnJpc0lkKyssXG4gICAgICAgIGtpbmQ6ICdtaWNybycsXG4gICAgICAgIHJpdmVySWQ6ICdvY2VhbicsXG4gICAgICAgIHQ6IDEsXG4gICAgICAgIHg6IDg4MCArIHRoaXMucmFuZCgpICogMzcwLFxuICAgICAgICB5OiA4NSArIHRoaXMucmFuZCgpICogNTUwLFxuICAgICAgICB2eDogNSArIHRoaXMucmFuZCgpICogOSxcbiAgICAgICAgdnk6ICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgc2l6ZTogMS45ICsgdGhpcy5yYW5kKCkgKiAxLjQsXG4gICAgICAgIGNvbG9yOiBNQUNST19DT0xPUlNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIE1BQ1JPX0NPTE9SUy5sZW5ndGgpXSxcbiAgICAgICAgc2hhcGU6ICdzcGVjaycsXG4gICAgICAgIHJvdGF0aW9uOiAwLFxuICAgICAgICB2Um90OiAwLFxuICAgICAgICB0b25zOiAwLjM1LFxuICAgICAgICBhZ2U6IHRoaXMucmFuZCgpICogMTUsXG4gICAgICAgIGNhdWdodDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzdGFydENhbXBhaWduKHNob3dUdXRvcmlhbCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmJ1ZGdldCA9IFNUQVJUSU5HX0JVREdFVDtcbiAgICB0aGlzLnRvdGFsU3BlbnQgPSAwO1xuICAgIHRoaXMudXBzdHJlYW1TcGVudCA9IDA7XG4gICAgdGhpcy5vY2VhblNwZW50ID0gMDtcbiAgICB0aGlzLnRvbnNQcmV2ZW50ZWQgPSAwO1xuICAgIHRoaXMudG9uc0VzY2FwZWQgPSAwO1xuICAgIHRoaXMub2NlYW5QbGFzdGljUGN0ID0gSU5JVElBTF9PQ0VBTl9QTEFTVElDX1BDVDtcbiAgICB0aGlzLnF1YXJ0ZXIgPSAxO1xuICAgIHRoaXMucXVhcnRlclRpbWVyID0gUVVBUlRFUl9EVVJBVElPTl9TRUM7XG4gICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1XYXJuaW5nID0gZmFsc2U7XG4gICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1JbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc2xvdHMgPSBjcmVhdGVJbml0aWFsU2xvdHMoKTtcbiAgICB0aGlzLmdyYW50cyA9IGNyZWF0ZUluaXRpYWxHcmFudHMoKTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLnNob3duUG9wdXBzLmNsZWFyKCk7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc7XG4gICAgdGhpcy5zZWVkQW1iaWVudERlYnJpcygpO1xuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBzaG93VHV0b3JpYWwgPyAxIDogMDtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9IHNob3dUdXRvcmlhbCA/ICdpbnRlcmNlcHRvcicgOiBudWxsO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdGhpcy5zZWxlY3RlZFRvb2wgPT09IHRvb2wgPyBudWxsIDogdG9vbDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIGFkdmFuY2VUdXRvcmlhbEZpbmFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgZ2V0VXBrZWVwUGVyUXVhcnRlcigpOiBudW1iZXIge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzLmJ1aWx0VG9vbCkge1xuICAgICAgICBjb25zdCBjZmcgPSBUT09MU1tzLmJ1aWx0VG9vbF07XG4gICAgICAgIHRvdGFsICs9IGNmZy51cGtlZXAgKiAocy5sZXZlbCA9PT0gMiA/IDEuNSA6IDEpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gTWF0aC5yb3VuZCh0b3RhbCk7XG4gIH1cblxuICBnZXRSb2lUb25zUGVyMWsoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy50b3RhbFNwZW50IDw9IDApIHJldHVybiAwO1xuICAgIHJldHVybiAodGhpcy50b25zUHJldmVudGVkIC8gdGhpcy50b3RhbFNwZW50KSAqIDEwMDA7XG4gIH1cblxuICBnZXROZXh0R3JhbnQoKTogR3JhbnRNaWxlc3RvbmUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5ncmFudHMuZmluZCgoZykgPT4gIWcuY2xhaW1lZCkgPz8gbnVsbDtcbiAgfVxuXG4gIGdldFBhY2thZ2luZ1JlZHVjdGlvbkZhY3RvcigpOiBudW1iZXIge1xuICAgIGxldCBsZXZlbFN1bSA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzLmJ1aWx0VG9vbCA9PT0gJ3BhY2thZ2luZycpIHtcbiAgICAgICAgbGV2ZWxTdW0gKz0gcy5sZXZlbDtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gRWFjaCBsZXZlbCByZWR1Y2VzIHdhdGVyc2hlZC13aWRlIHBsYXN0aWMgZ2VuZXJhdGlvbiBieSB+MTglIChjYXBwZWQgYXQgNjIlIHRvdGFsIHJlZHVjdGlvbilcbiAgICByZXR1cm4gTWF0aC5tYXgoMC4zOCwgMSAtIGxldmVsU3VtICogMC4xOCk7XG4gIH1cblxuICBnZXRSaXZlclJlZHVjdGlvbkZhY3RvcihyaXZlcklkOiBzdHJpbmcpOiBudW1iZXIge1xuICAgIGNvbnN0IHVyYmFuID0gdGhpcy5zbG90cy5maW5kKChzKSA9PiBzLnR5cGUgPT09ICd1cmJhbicgJiYgcy5yaXZlcklkID09PSByaXZlcklkKTtcbiAgICBsZXQgZmFjdG9yID0gdGhpcy5nZXRQYWNrYWdpbmdSZWR1Y3Rpb25GYWN0b3IoKTtcbiAgICBpZiAodXJiYW4gJiYgdXJiYW4uYnVpbHRUb29sID09PSAnbXVuaWNpcGFsJykge1xuICAgICAgZmFjdG9yICo9IHVyYmFuLmxldmVsID49IDIgPyAwLjMwIDogMC41NTtcbiAgICB9XG4gICAgcmV0dXJuIGZhY3RvcjtcbiAgfVxuXG4gIGNhblBsYWNlQXRTbG90KHNsb3Q6IFBsYWNlbWVudFNsb3QsIHRvb2w6IFRvb2xJZCk6IHsgb2s6IGJvb2xlYW47IGNvc3Q6IG51bWJlcjsgaXNVcGdyYWRlOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gICAgY29uc3QgY2ZnID0gVE9PTFNbdG9vbF07XG4gICAgaWYgKHNsb3QudHlwZSAhPT0gY2ZnLnNsb3RUeXBlKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIGNvc3Q6IGNmZy5jb3N0LCBpc1VwZ3JhZGU6IGZhbHNlLCByZWFzb246ICdXcm9uZyB6b25lJyB9O1xuICAgIH1cbiAgICBpZiAoc2xvdC5idWlsdFRvb2wgPT09IG51bGwpIHtcbiAgICAgIGlmICh0aGlzLmJ1ZGdldCA8IGNmZy5jb3N0KSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgY29zdDogY2ZnLmNvc3QsIGlzVXBncmFkZTogZmFsc2UsIHJlYXNvbjogJ05lZWQgbW9yZSBidWRnZXQnIH07XG4gICAgICB9XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSwgY29zdDogY2ZnLmNvc3QsIGlzVXBncmFkZTogZmFsc2UgfTtcbiAgICB9XG4gICAgaWYgKHNsb3QuYnVpbHRUb29sID09PSB0b29sICYmIHNsb3QubGV2ZWwgPCAyKSB7XG4gICAgICBpZiAodGhpcy5idWRnZXQgPCBjZmcudXBncmFkZUNvc3QpIHtcbiAgICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCBjb3N0OiBjZmcudXBncmFkZUNvc3QsIGlzVXBncmFkZTogdHJ1ZSwgcmVhc29uOiAnTmVlZCBtb3JlIGJ1ZGdldCcgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IG9rOiB0cnVlLCBjb3N0OiBjZmcudXBncmFkZUNvc3QsIGlzVXBncmFkZTogdHJ1ZSB9O1xuICAgIH1cbiAgICByZXR1cm4geyBvazogZmFsc2UsIGNvc3Q6IDAsIGlzVXBncmFkZTogZmFsc2UsIHJlYXNvbjogJ01heCBsZXZlbCcgfTtcbiAgfVxuXG4gIHBsYWNlQXRTbG90KHNsb3RJZDogc3RyaW5nLCBleHBsaWNpdFRvb2w/OiBUb29sSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCB0b29sID0gZXhwbGljaXRUb29sID8/IHRoaXMuc2VsZWN0ZWRUb29sO1xuICAgIGlmICghdG9vbCkge1xuICAgICAgLy8gQXV0by1zZWxlY3QgdGhlIG1hdGNoaW5nIHRvb2wgZm9yIHRoaXMgc2xvdCBzbyBwbGF5ZXJzIGNhbiB0YXAgZGlyZWN0bHlcbiAgICAgIGNvbnN0IG1hdGNoaW5nID0gKE9iamVjdC5rZXlzKFRPT0xTKSBhcyBUb29sSWRbXSkuZmluZCgoaWQpID0+IFRPT0xTW2lkXS5zbG90VHlwZSA9PT0gc2xvdC50eXBlKSA/PyBudWxsO1xuICAgICAgaWYgKG1hdGNoaW5nKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gbWF0Y2hpbmc7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhblBsYWNlQXRTbG90KHNsb3QsIHRvb2wpO1xuICAgIGlmICghY2hlY2sub2spIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dChzbG90LngsIHNsb3QueSAtIDI0LCBjaGVjay5yZWFzb24gPz8gJ0Nhbm5vdCBwbGFjZScsICcjZmI3MTg1Jyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgY2ZnID0gVE9PTFNbdG9vbF07XG4gICAgdGhpcy5idWRnZXQgLT0gY2hlY2suY29zdDtcbiAgICB0aGlzLnRvdGFsU3BlbnQgKz0gY2hlY2suY29zdDtcbiAgICBpZiAodG9vbCA9PT0gJ29jZWFuX2Jvb20nKSB7XG4gICAgICB0aGlzLm9jZWFuU3BlbnQgKz0gY2hlY2suY29zdDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51cHN0cmVhbVNwZW50ICs9IGNoZWNrLmNvc3Q7XG4gICAgfVxuXG4gICAgc2xvdC5idWlsdFRvb2wgPSB0b29sO1xuICAgIHNsb3QubGV2ZWwgPSBjaGVjay5pc1VwZ3JhZGUgPyAyIDogMTtcbiAgICBzbG90LnB1bHNlVGltZXIgPSAxLjA7XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwbGFjZScpO1xuICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KFxuICAgICAgc2xvdC54LFxuICAgICAgc2xvdC55IC0gMjYsXG4gICAgICBjaGVjay5pc1VwZ3JhZGUgPyBgVXBncmFkZWQgTHYyISAtJCR7Y2hlY2suY29zdH1gIDogYCR7Y2ZnLnNob3J0TmFtZX0gLSQke2NoZWNrLmNvc3R9YCxcbiAgICAgIGNmZy5hY2NlbnRDb2xvclxuICAgICk7XG5cbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICB4OiBzbG90LngsXG4gICAgICB5OiBzbG90LnksXG4gICAgICByYWRpdXM6IDEyLFxuICAgICAgbWF4UmFkaXVzOiB0b29sID09PSAncGFja2FnaW5nJyA/IDI0MCA6IDc1LFxuICAgICAgY29sb3I6IGNmZy5hY2NlbnRDb2xvcixcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiB0b29sID09PSAncGFja2FnaW5nJyA/IDEuMSA6IDAuNjUsXG4gICAgfSk7XG5cbiAgICAvLyBBZHZhbmNlIGludGVyYWN0aXZlIHR1dG9yaWFsIHN0ZXBzXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHRvb2wgPT09ICdpbnRlcmNlcHRvcicpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ211bmljaXBhbCc7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnaW50ZXJjZXB0b3JfZmlyc3QnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmIHRvb2wgPT09ICdtdW5pY2lwYWwnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnbXVuaWNpcGFsX2ZpcnN0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEF1dG8tdHJpZ2dlciBlZHVjYXRpb25hbCBwb3AtdXBzIG9uIGZpcnN0IGRlcGxveW1lbnQgb2YgZWFjaCBzeXN0ZW1cbiAgICAgIGlmICh0b29sID09PSAnaW50ZXJjZXB0b3InKSB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnaW50ZXJjZXB0b3JfZmlyc3QnKTtcbiAgICAgIGlmICh0b29sID09PSAnbXVuaWNpcGFsJykgdGhpcy50cmlnZ2VyRWR1UG9wdXAoJ211bmljaXBhbF9maXJzdCcpO1xuICAgICAgaWYgKHRvb2wgPT09ICdwYWNrYWdpbmcnKSB0aGlzLnRyaWdnZXJFZHVQb3B1cCgncGFja2FnaW5nX2ZpcnN0Jyk7XG4gICAgICBpZiAodG9vbCA9PT0gJ29jZWFuX2Jvb20nKSB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnb2NlYW5fYm9vbV9maXJzdCcpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICB0cmlnZ2VyRWR1UG9wdXAoa2V5OiBzdHJpbmcsIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBwb3B1cCA9IEVEVV9QT1BVUFNba2V5XTtcbiAgICBpZiAoIXBvcHVwKSByZXR1cm47XG4gICAgaWYgKCFmb3JjZSAmJiB0aGlzLnNob3duUG9wdXBzLmhhcyhrZXkpKSByZXR1cm47XG4gICAgdGhpcy5zaG93blBvcHVwcy5hZGQoa2V5KTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2VkdVBvcHVwJywgcG9wdXApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBkaXNtaXNzRWR1UG9wdXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxQYXVzZWQpIHtcbiAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IHgsIHksIHRleHQsIGNvbG9yLCBsaWZlOiAwLCBtYXhMaWZlOiAxLjQ1IH0pO1xuICB9XG5cbiAgdXBkYXRlKHJhd0R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihyYXdEdCwgMC4wNSk7XG4gICAgdGhpcy5zaW1UaW1lICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gQW5pbWF0ZSBhbWJpZW50IHdhdGVyICYgZGVicmlzIGdlbnRseSBvbiB0aGUgbGl2ZSB0aXRsZSBtYXBcbiAgICAgIHRoaXMudXBkYXRlRGVicmlzKGNsYW1wZWREdCAqIDAuNjUsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLm1vZGFsUGF1c2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZHQgPSBjbGFtcGVkRHQgKiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcbiAgICBpZiAodGhpcy5jb2xsZWN0U2Z4Q29vbGRvd24gPiAwKSB0aGlzLmNvbGxlY3RTZnhDb29sZG93biAtPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBRdWFydGVyIHRpbWVyICYgc3Rvcm0gc3VyZ2UgbG9naWNcbiAgICB0aGlzLnF1YXJ0ZXJUaW1lciAtPSBkdDtcbiAgICBjb25zdCBpc1N0b3JtUXVhcnRlciA9IFNUT1JNX1FVQVJURVJTLmhhcyh0aGlzLnF1YXJ0ZXIpO1xuICAgIGNvbnN0IG5leHRJc1N0b3JtID0gU1RPUk1fUVVBUlRFUlMuaGFzKHRoaXMucXVhcnRlciArIDEpO1xuXG4gICAgLy8gV2FybmluZyA1IHNlY29uZHMgYmVmb3JlIHN0b3JtIHF1YXJ0ZXIgc3RhcnRzXG4gICAgaWYgKCF0aGlzLnN0b3JtV2FybmluZyAmJiBuZXh0SXNTdG9ybSAmJiB0aGlzLnF1YXJ0ZXJUaW1lciA8PSA1LjIpIHtcbiAgICAgIHRoaXMuc3Rvcm1XYXJuaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N0b3JtJyk7XG4gICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnc3Rvcm1fc3VyZ2UnKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0b3JtQWN0aXZlID0gaXNTdG9ybVF1YXJ0ZXIgJiYgdGhpcy5xdWFydGVyVGltZXIgPiAyLjU7XG4gICAgaWYgKHRoaXMuc3Rvcm1BY3RpdmUpIHtcbiAgICAgIHRoaXMuc3Rvcm1XYXJuaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLnN0b3JtSW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgdGhpcy5zdG9ybUludGVuc2l0eSArIGR0ICogMS40KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdG9ybUludGVuc2l0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3Rvcm1JbnRlbnNpdHkgLSBkdCAqIDEuMSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gJiB1cGRhdGUgZGVicmlzXG4gICAgdGhpcy5zcGF3blJpdmVyRGVicmlzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZURlYnJpcyhkdCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVTbG90cyhkdCk7XG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcbiAgICB0aGlzLmNoZWNrR3JhbnRzKCk7XG5cbiAgICAvLyBRdWFydGVyIHJvbGxvdmVyXG4gICAgaWYgKHRoaXMucXVhcnRlclRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuY29tcGxldGVRdWFydGVyKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbG9zcyBjb25kaXRpb25cbiAgICBpZiAodGhpcy5vY2VhblBsYXN0aWNQY3QgPj0gMTAwKSB7XG4gICAgICB0aGlzLm9jZWFuUGxhc3RpY1BjdCA9IDEwMDtcbiAgICAgIHRoaXMuZmluaXNoQ2FtcGFpZ24oZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVRdWFydGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHVwa2VlcCA9IHRoaXMuZ2V0VXBrZWVwUGVyUXVhcnRlcigpO1xuICAgIGNvbnN0IG5ldEluY29tZSA9IEJBU0VfUVVBUlRFUl9JTkNPTUUgLSB1cGtlZXA7XG4gICAgdGhpcy5idWRnZXQgPSBNYXRoLm1heCgwLCB0aGlzLmJ1ZGdldCArIG5ldEluY29tZSk7XG4gICAgaWYgKHVwa2VlcCA+IDApIHtcbiAgICAgIHRoaXMudG90YWxTcGVudCArPSB1cGtlZXA7XG4gICAgICAvLyBBcHByb3hpbWF0ZSBzcGxpdCBvZiB1cGtlZXAgaW50byBvY2VhbiB2cyB1cHN0cmVhbSBzcGVuZFxuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgICAgaWYgKCFzLmJ1aWx0VG9vbCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGNvc3QgPSBUT09MU1tzLmJ1aWx0VG9vbF0udXBrZWVwICogKHMubGV2ZWwgPT09IDIgPyAxLjUgOiAxKTtcbiAgICAgICAgaWYgKHMuYnVpbHRUb29sID09PSAnb2NlYW5fYm9vbScpIHRoaXMub2NlYW5TcGVudCArPSBjb3N0O1xuICAgICAgICBlbHNlIHRoaXMudXBzdHJlYW1TcGVudCArPSBjb3N0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnF1YXJ0ZXIgPj0gTUFYX1FVQVJURVJTKSB7XG4gICAgICB0aGlzLmZpbmlzaENhbXBhaWduKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucXVhcnRlciArPSAxO1xuICAgIHRoaXMucXVhcnRlclRpbWVyID0gUVVBUlRFUl9EVVJBVElPTl9TRUM7XG4gICAgaWYgKFNUT1JNX1FVQVJURVJTLmhhcyh0aGlzLnF1YXJ0ZXIpKSB7XG4gICAgICB0aGlzLnN0b3JtQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3Rvcm1XYXJuaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdG9ybScpO1xuICAgIH1cbiAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dChcbiAgICAgIDY0MCxcbiAgICAgIDEyMCxcbiAgICAgIGBRdWFydGVyICR7dGhpcy5xdWFydGVyfTogKyQke0JBU0VfUVVBUlRFUl9JTkNPTUV9IGZ1bmRpbmcgKC0kJHt1cGtlZXB9IHVwa2VlcClgLFxuICAgICAgJyM0YWRlODAnXG4gICAgKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0dyYW50cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGdyYW50IG9mIHRoaXMuZ3JhbnRzKSB7XG4gICAgICBpZiAoIWdyYW50LmNsYWltZWQgJiYgdGhpcy50b25zUHJldmVudGVkID49IGdyYW50LnRhcmdldFRvbnMpIHtcbiAgICAgICAgZ3JhbnQuY2xhaW1lZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYnVkZ2V0ICs9IGdyYW50LmJvbnVzO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdncmFudCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ2dyYW50QmFubmVyJywgYFx1RDgzQ1x1REZDNiAke2dyYW50LnRpdGxlfSBVbmxvY2tlZCEgKyQke2dyYW50LmJvbnVzfSBGdW5kaW5nYCk7XG4gICAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KDY0MCwgMjIwLCBgR1JBTlQgQk9OVVMgKyQke2dyYW50LmJvbnVzfSFgLCAnIzRhZGU4MCcpO1xuICAgICAgICB0aGlzLnRyaWdnZXJFZHVQb3B1cCgnZ3JhbnRfYm9udXMnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaENhbXBhaWduKHdvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdG9ybVdhcm5pbmcgPSBmYWxzZTtcbiAgICBsZXQgc3RhcnMgPSAxO1xuICAgIGlmICh3b24pIHtcbiAgICAgIGlmICh0aGlzLm9jZWFuUGxhc3RpY1BjdCA8PSAzNSAmJiB0aGlzLnRvbnNQcmV2ZW50ZWQgPj0gMjYwKSBzdGFycyA9IDM7XG4gICAgICBlbHNlIGlmICh0aGlzLm9jZWFuUGxhc3RpY1BjdCA8PSA2MCkgc3RhcnMgPSAyO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndmljdG9yeScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFycyA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdlcnJvcicpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NhbXBhaWduRW5kJywgd29uLCBzdGFycyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaXZlckRlYnJpcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3Rvcm1NdWx0ID0gdGhpcy5zdG9ybUFjdGl2ZSA/IDIuMjUgOiAxLjA7XG4gICAgZm9yIChjb25zdCByaXZlciBvZiBSSVZFUlMpIHtcbiAgICAgIGNvbnN0IHJlZHVjdGlvbiA9IHRoaXMuZ2V0Uml2ZXJSZWR1Y3Rpb25GYWN0b3Iocml2ZXIuaWQpO1xuICAgICAgY29uc3QgcmF3UmF0ZSA9IHJpdmVyLmJhc2VSYXRlICogc3Rvcm1NdWx0O1xuICAgICAgY29uc3QgZWZmZWN0aXZlUmF0ZSA9IHJhd1JhdGUgKiByZWR1Y3Rpb247XG5cbiAgICAgIC8vIENyZWRpdCB1cHN0cmVhbSBwcmV2ZW50ZWQgdG9ucyBjb250aW51b3VzbHkgZnJvbSBtdW5pY2lwYWwgKyBwYWNrYWdpbmcgc291cmNlIHJlZHVjdGlvbiFcbiAgICAgIGNvbnN0IHByZXZlbnRlZFJhdGUgPSByYXdSYXRlIC0gZWZmZWN0aXZlUmF0ZTtcbiAgICAgIGlmIChwcmV2ZW50ZWRSYXRlID4gMCkge1xuICAgICAgICB0aGlzLnRvbnNQcmV2ZW50ZWQgKz0gcHJldmVudGVkUmF0ZSAqIDEuNiAqIGR0O1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNwYXduQWNjdW1bcml2ZXIuaWRdID0gKHRoaXMuc3Bhd25BY2N1bVtyaXZlci5pZF0gPz8gMCkgKyBlZmZlY3RpdmVSYXRlICogZHQ7XG4gICAgICB3aGlsZSAodGhpcy5zcGF3bkFjY3VtW3JpdmVyLmlkXSA+PSAxKSB7XG4gICAgICAgIHRoaXMuc3Bhd25BY2N1bVtyaXZlci5pZF0gLT0gMTtcbiAgICAgICAgY29uc3Qgc3RhcnRQb3MgPSBzYW1wbGVSaXZlclBvaW50KHJpdmVyLCAwLjA0KTtcbiAgICAgICAgdGhpcy5kZWJyaXMucHVzaCh7XG4gICAgICAgICAgaWQ6IHRoaXMubmV4dERlYnJpc0lkKyssXG4gICAgICAgICAga2luZDogJ21hY3JvJyxcbiAgICAgICAgICByaXZlcklkOiByaXZlci5pZCxcbiAgICAgICAgICB0OiAwLjA0LFxuICAgICAgICAgIHg6IHN0YXJ0UG9zLngsXG4gICAgICAgICAgeTogc3RhcnRQb3MueSArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAocml2ZXIud2lkdGggKiAwLjQ1KSxcbiAgICAgICAgICB2eDogMCxcbiAgICAgICAgICB2eTogMCxcbiAgICAgICAgICBzaXplOiA1ICsgdGhpcy5yYW5kKCkgKiAzLjIsXG4gICAgICAgICAgY29sb3I6IE1BQ1JPX0NPTE9SU1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogTUFDUk9fQ09MT1JTLmxlbmd0aCldLFxuICAgICAgICAgIHNoYXBlOiBNQUNST19TSEFQRVNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIE1BQ1JPX1NIQVBFUy5sZW5ndGgpXSxcbiAgICAgICAgICByb3RhdGlvbjogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgICB2Um90OiAodGhpcy5yYW5kKCkgLSAwLjUpICogMi41LFxuICAgICAgICAgIHRvbnM6IDEuNixcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgY2F1Z2h0OiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZWJyaXMoZHQ6IG51bWJlciwgZ2FtZXBsYXlBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBmbG93U3BlZWQgPSB0aGlzLnN0b3JtQWN0aXZlID8gMC4yMSA6IDAuMTE1O1xuICAgIGNvbnN0IHNwYXduZWRNaWNyb3M6IERlYnJpc1BhcnRpY2xlW10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmRlYnJpcykge1xuICAgICAgaWYgKHAuY2F1Z2h0KSBjb250aW51ZTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC5yb3RhdGlvbiArPSBwLnZSb3QgKiBkdDtcblxuICAgICAgaWYgKHAua2luZCA9PT0gJ21hY3JvJykge1xuICAgICAgICBjb25zdCByaXZlciA9IFJJVkVSUy5maW5kKChyKSA9PiByLmlkID09PSBwLnJpdmVySWQpO1xuICAgICAgICBpZiAoIXJpdmVyKSB7XG4gICAgICAgICAgcC5jYXVnaHQgPSB0cnVlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHByZXZUID0gcC50O1xuICAgICAgICBwLnQgKz0gZmxvd1NwZWVkICogZHQ7XG4gICAgICAgIGNvbnN0IHBvcyA9IHNhbXBsZVJpdmVyUG9pbnQocml2ZXIsIE1hdGgubWluKDEsIHAudCkpO1xuICAgICAgICBjb25zdCB3b2JibGUgPSBNYXRoLnNpbihwLmFnZSAqIDQgKyBwLmlkKSAqIChyaXZlci53aWR0aCAqIDAuMTYpO1xuICAgICAgICBwLnggPSBwb3MueDtcbiAgICAgICAgcC55ID0gcG9zLnkgKyB3b2JibGU7XG5cbiAgICAgICAgLy8gQ2hlY2sgcml2ZXItbW91dGggc29sYXIgaW50ZXJjZXB0b3IgY2FwdHVyZSBuZWFyIHQgfiAwLjg0XG4gICAgICAgIGlmIChnYW1lcGxheUFjdGl2ZSAmJiBwcmV2VCA8IDAuODQgJiYgcC50ID49IDAuODQpIHtcbiAgICAgICAgICBjb25zdCBtb3V0aFNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHJpdmVyLm1vdXRoU2xvdElkKTtcbiAgICAgICAgICBpZiAobW91dGhTbG90ICYmIG1vdXRoU2xvdC5idWlsdFRvb2wgPT09ICdpbnRlcmNlcHRvcicpIHtcbiAgICAgICAgICAgIGNvbnN0IGJhc2VDYXRjaCA9IG1vdXRoU2xvdC5sZXZlbCA+PSAyID8gMC45NSA6IDAuODI7XG4gICAgICAgICAgICBjb25zdCBzdG9ybVBlbmFsdHkgPSB0aGlzLnN0b3JtQWN0aXZlID8gKG1vdXRoU2xvdC5sZXZlbCA+PSAyID8gMC4wNSA6IDAuMjIpIDogMDtcbiAgICAgICAgICAgIGNvbnN0IGNhdGNoUHJvYiA9IGJhc2VDYXRjaCAtIHN0b3JtUGVuYWx0eTtcbiAgICAgICAgICAgIGlmICh0aGlzLnJhbmQoKSA8IGNhdGNoUHJvYikge1xuICAgICAgICAgICAgICBwLmNhdWdodCA9IHRydWU7XG4gICAgICAgICAgICAgIG1vdXRoU2xvdC5jYXVnaHRUb25zICs9IHAudG9ucztcbiAgICAgICAgICAgICAgdGhpcy50b25zUHJldmVudGVkICs9IHAudG9ucztcbiAgICAgICAgICAgICAgaWYgKHRoaXMuY29sbGVjdFNmeENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2xsZWN0Jyk7XG4gICAgICAgICAgICAgICAgdGhpcy5jb2xsZWN0U2Z4Q29vbGRvd24gPSAwLjIyO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGlmICh0aGlzLnJhbmQoKSA8IDAuMjgpIHtcbiAgICAgICAgICAgICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dChtb3V0aFNsb3QueCwgbW91dGhTbG90LnkgLSAyNCwgYCske3AudG9ucy50b0ZpeGVkKDEpfXRgLCAnIzJkZDRiZicpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVzY2FwZWQgcGFzdCByaXZlciBtb3V0aCBpbnRvIG9wZW4gb2NlYW4gLT4gZnJhY3R1cmVzIGludG8gZGlzcGVyc2VkIG1pY3JvLXBsYXN0aWMgY29uZmV0dGkhXG4gICAgICAgIGlmIChwLnQgPj0gMS4wKSB7XG4gICAgICAgICAgcC5jYXVnaHQgPSB0cnVlO1xuICAgICAgICAgIGlmIChnYW1lcGxheUFjdGl2ZSkge1xuICAgICAgICAgICAgdGhpcy50b25zRXNjYXBlZCArPSBwLnRvbnM7XG4gICAgICAgICAgICB0aGlzLm9jZWFuUGxhc3RpY1BjdCA9IE1hdGgubWluKDEwMCwgdGhpcy5vY2VhblBsYXN0aWNQY3QgKyBwLnRvbnMgKiAwLjQ4KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3Qgc2hhcmRDb3VudCA9IDQ7XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaGFyZENvdW50OyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGFuZ2xlID0gKHRoaXMucmFuZCgpIC0gMC41KSAqIDEuNDtcbiAgICAgICAgICAgIGNvbnN0IHNwZWVkID0gMTIgKyB0aGlzLnJhbmQoKSAqIDE4O1xuICAgICAgICAgICAgc3Bhd25lZE1pY3Jvcy5wdXNoKHtcbiAgICAgICAgICAgICAgaWQ6IHRoaXMubmV4dERlYnJpc0lkKyssXG4gICAgICAgICAgICAgIGtpbmQ6ICdtaWNybycsXG4gICAgICAgICAgICAgIHJpdmVySWQ6ICdvY2VhbicsXG4gICAgICAgICAgICAgIHQ6IDEsXG4gICAgICAgICAgICAgIHg6IHAueCArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICAgICAgeTogcC55ICsgKHRoaXMucmFuZCgpIC0gMC41KSAqIDE4LFxuICAgICAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgICAgICAgc2l6ZTogMS44ICsgdGhpcy5yYW5kKCkgKiAxLjMsXG4gICAgICAgICAgICAgIGNvbG9yOiBwLmNvbG9yLFxuICAgICAgICAgICAgICBzaGFwZTogJ3NwZWNrJyxcbiAgICAgICAgICAgICAgcm90YXRpb246IDAsXG4gICAgICAgICAgICAgIHZSb3Q6IDAsXG4gICAgICAgICAgICAgIHRvbnM6IHAudG9ucyAvIHNoYXJkQ291bnQsXG4gICAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgICAgY2F1Z2h0OiBmYWxzZSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRGlzcGVyc2VkIG1pY3JvLXBsYXN0aWMgZHJpZnRpbmcgaW4gb3BlbiBvY2VhbiBjdXJyZW50cyB0b3dhcmQgdGhlIFBhY2lmaWMgR3lyZVxuICAgICAgICBjb25zdCBzd2lybFkgPSBNYXRoLnNpbihwLmFnZSAqIDAuNyArIHAueCAqIDAuMDE1KSAqIDg7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSAocC52eSArIHN3aXJsWSkgKiBkdDtcblxuICAgICAgICAvLyBDaGVjayBPcGVuLU9jZWFuIEJvb21zIChpbnRlbnRpb25hbGx5IG1vZGVzdCBzd2VlcCByYWRpdXMgJiBsb3cgY2F0Y2ggcmF0ZSAtPiBsb3cgUk9JISlcbiAgICAgICAgaWYgKGdhbWVwbGF5QWN0aXZlKSB7XG4gICAgICAgICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgICAgICAgIGlmIChzbG90LmJ1aWx0VG9vbCAhPT0gJ29jZWFuX2Jvb20nKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IGJ4ID0gc2xvdC54ICsgTWF0aC5zaW4oc2xvdC5wYXRyb2xQaGFzZSkgKiAzMjtcbiAgICAgICAgICAgIGNvbnN0IGJ5ID0gc2xvdC55ICsgTWF0aC5jb3Moc2xvdC5wYXRyb2xQaGFzZSAqIDAuNykgKiAzODtcbiAgICAgICAgICAgIGNvbnN0IGR4ID0gcC54IC0gYng7XG4gICAgICAgICAgICBjb25zdCBkeSA9IHAueSAtIGJ5O1xuICAgICAgICAgICAgY29uc3QgcmFkaXVzID0gc2xvdC5sZXZlbCA+PSAyID8gNDYgOiAzNjtcbiAgICAgICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8IHJhZGl1cyAqIHJhZGl1cykge1xuICAgICAgICAgICAgICBjb25zdCBjYXRjaENoYW5jZSA9IHNsb3QubGV2ZWwgPj0gMiA/IDAuMzggOiAwLjI0O1xuICAgICAgICAgICAgICBpZiAodGhpcy5yYW5kKCkgPCBjYXRjaENoYW5jZSkge1xuICAgICAgICAgICAgICAgIHAuY2F1Z2h0ID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzbG90LmNhdWdodFRvbnMgKz0gcC50b25zO1xuICAgICAgICAgICAgICAgIHRoaXMudG9uc1ByZXZlbnRlZCArPSBwLnRvbnM7XG4gICAgICAgICAgICAgICAgdGhpcy5vY2VhblBsYXN0aWNQY3QgPSBNYXRoLm1heCgwLCB0aGlzLm9jZWFuUGxhc3RpY1BjdCAtIHAudG9ucyAqIDAuMjgpO1xuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIGlmIGRyaWZ0ZWQgb2ZmLXNjcmVlbiBvciBhZ2VkIG91dFxuICAgICAgICBpZiAocC54ID4gMTMwMCB8fCBwLnkgPCAyMCB8fCBwLnkgPiA3MDAgfHwgcC5hZ2UgPiAyOCkge1xuICAgICAgICAgIHAuY2F1Z2h0ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzcGF3bmVkTWljcm9zLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZGVicmlzLnB1c2goLi4uc3Bhd25lZE1pY3Jvcyk7XG4gICAgfVxuXG4gICAgLy8gQ2FwIHBhcnRpY2xlIGNvdW50IGZvciBzbW9vdGggNjBmcHMgb24gbW9iaWxlIGRldmljZXNcbiAgICBpZiAodGhpcy5kZWJyaXMubGVuZ3RoID4gMjYwKSB7XG4gICAgICB0aGlzLmRlYnJpcyA9IHRoaXMuZGVicmlzLmZpbHRlcigoZCkgPT4gIWQuY2F1Z2h0KS5zbGljZSgtMjIwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZWJyaXMgPSB0aGlzLmRlYnJpcy5maWx0ZXIoKGQpID0+ICFkLmNhdWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTbG90cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd2hlZWxSYXRlID0gdGhpcy5zdG9ybUFjdGl2ZSA/IDYuNSA6IDMuMjtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKHMuYnVpbHRUb29sID09PSAnaW50ZXJjZXB0b3InKSB7XG4gICAgICAgIHMud2hlZWxBbmdsZSArPSB3aGVlbFJhdGUgKiBkdDtcbiAgICAgIH0gZWxzZSBpZiAocy5idWlsdFRvb2wgPT09ICdvY2Vhbl9ib29tJykge1xuICAgICAgICBzLnBhdHJvbFBoYXNlICs9IGR0ICogMC43NTtcbiAgICAgIH1cbiAgICAgIGlmIChzLnB1bHNlVGltZXIgPiAwKSB7XG4gICAgICAgIHMucHVsc2VUaW1lciA9IE1hdGgubWF4KDAsIHMucHVsc2VUaW1lciAtIGR0ICogMS44KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZnQgb2YgdGhpcy5mbG9hdGluZ1RleHRzKSB7XG4gICAgICBmdC5saWZlICs9IGR0O1xuICAgICAgZnQueSAtPSAyNiAqIGR0O1xuICAgIH1cbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSB0aGlzLmZsb2F0aW5nVGV4dHMuZmlsdGVyKChmdCkgPT4gZnQubGlmZSA8IGZ0Lm1heExpZmUpO1xuXG4gICAgZm9yIChjb25zdCBycCBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIHJwLmxpZmUgKz0gZHQ7XG4gICAgICBjb25zdCBwID0gcnAubGlmZSAvIHJwLm1heExpZmU7XG4gICAgICBycC5yYWRpdXMgPSAxMiArIChycC5tYXhSYWRpdXMgLSAxMikgKiAoMSAtIE1hdGgucG93KDEgLSBwLCAzKSk7XG4gICAgfVxuICAgIHRoaXMucmlwcGxlcyA9IHRoaXMucmlwcGxlcy5maWx0ZXIoKHJwKSA9PiBycC5saWZlIDwgcnAubWF4TGlmZSk7XG4gIH1cblxuICBnZXRTZWFzb25MYWJlbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNlYXNvbiA9IFNFQVNPTl9OQU1FU1sodGhpcy5xdWFydGVyIC0gMSkgJSBTRUFTT05fTkFNRVMubGVuZ3RoXTtcbiAgICByZXR1cm4gYFEke3RoaXMucXVhcnRlcn0gLyAke01BWF9RVUFSVEVSU30gXHUyMDIyICR7c2Vhc29ufWA7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgZGVwbG95ZWRDb3VudCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLmJ1aWx0VG9vbCAhPT0gbnVsbCkubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy50b25zUHJldmVudGVkKSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKDEwMCAtIHRoaXMub2NlYW5QbGFzdGljUGN0KSksXG4gICAgICBidWRnZXQ6IE1hdGgucm91bmQodGhpcy5idWRnZXQpLFxuICAgICAgdG9uc1ByZXZlbnRlZDogTnVtYmVyKHRoaXMudG9uc1ByZXZlbnRlZC50b0ZpeGVkKDEpKSxcbiAgICAgIHRvbnNFc2NhcGVkOiBOdW1iZXIodGhpcy50b25zRXNjYXBlZC50b0ZpeGVkKDEpKSxcbiAgICAgIHJvaVRvbnNQZXIxazogTnVtYmVyKHRoaXMuZ2V0Um9pVG9uc1BlcjFrKCkudG9GaXhlZCgxKSksXG4gICAgICBvY2VhblBsYXN0aWNQY3Q6IE1hdGgucm91bmQodGhpcy5vY2VhblBsYXN0aWNQY3QpLFxuICAgICAgcXVhcnRlcjogdGhpcy5xdWFydGVyLFxuICAgICAgbWF4UXVhcnRlcnM6IE1BWF9RVUFSVEVSUyxcbiAgICAgIHN0b3JtQWN0aXZlOiB0aGlzLnN0b3JtQWN0aXZlLFxuICAgICAgc3Rvcm1XYXJuaW5nOiB0aGlzLnN0b3JtV2FybmluZyxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkIHx8IHRoaXMubW9kYWxQYXVzZWQsXG4gICAgICBkZXBsb3llZENvdW50LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkVG9vbDogdGhpcy5zZWxlY3RlZFRvb2wsXG4gICAgICAgIHVwc3RyZWFtU3BlbnQ6IE1hdGgucm91bmQodGhpcy51cHN0cmVhbVNwZW50KSxcbiAgICAgICAgb2NlYW5TcGVudDogTWF0aC5yb3VuZCh0aGlzLm9jZWFuU3BlbnQpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmV4cG9ydCB7IFZJQ1RPUllfVE9OU19HT0FMIH07XG4iLCAiaW1wb3J0IHsgVE9PTF9PUkRFUiwgVE9PTFMgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBXYXRlcnNoZWRTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEVkdVBvcHVwLCBTYXZlUmVjb3JkLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbElkKSA9PiB2b2lkO1xuICBvbkRyYWdTdGFydDogKHRvb2w6IFRvb2xJZCwgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU3BlZWQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25PcGVuR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VFZHU6ICgpID0+IHZvaWQ7XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbkZpbmlzaFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVpQ29udHJvbGxlciB7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgYm90dG9tQXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tYXJlYScpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1yZWNvcmQnKSE7XG4gIHByaXZhdGUgdG9vbERvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1kb2NrJykhO1xuXG4gIHByaXZhdGUgaHVkQnVkZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1idWRnZXQnKSE7XG4gIHByaXZhdGUgaHVkVG9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9ucycpITtcbiAgcHJpdmF0ZSBodWRSb2kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvaScpITtcbiAgcHJpdmF0ZSBodWRPY2VhbkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9jZWFuLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkT2NlYW5QY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9jZWFuLXBjdCcpITtcbiAgcHJpdmF0ZSBodWRRdWFydGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1xdWFydGVyJykhO1xuICBwcml2YXRlIGh1ZFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpITtcbiAgcHJpdmF0ZSBodWRHcmFudFRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZ3JhbnQtdGFyZ2V0JykhO1xuICBwcml2YXRlIGh1ZFVwa2VlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdXBrZWVwJykhO1xuICBwcml2YXRlIGh1ZEhpbnRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oaW50LXRleHQnKSE7XG5cbiAgcHJpdmF0ZSBidG5TcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQnKSE7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykhO1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykhO1xuICBwcml2YXRlIHN0b3JtQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0b3JtLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBzdG9ybVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rvcm0tdGV4dCcpITtcbiAgcHJpdmF0ZSBncmFudEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgZ3JhbnRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYW50LXRleHQnKSE7XG5cbiAgcHJpdmF0ZSBlZHVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtbW9kYWwnKSE7XG4gIHByaXZhdGUgZWR1QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWJhZGdlJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBlZHVSZWFsV29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5FZHVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LWNsb3NlJykhO1xuXG4gIHByaXZhdGUgZW5kTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLW1vZGFsJykhO1xuICBwcml2YXRlIGVuZEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iYWRnZScpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdWInKSE7XG4gIHByaXZhdGUgZW5kTWV0cmljcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbWV0cmljcycpITtcbiAgcHJpdmF0ZSBlbmRUYWtlYXdheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGFrZWF3YXknKSE7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9ucyA9IG5ldyBNYXA8VG9vbElkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBncmFudEJhbm5lclRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzVG91Y2ggPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogVWlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5odWRIaW50VGV4dC50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaFxuICAgICAgPyAnXHUyMDIyIFRhcCBvciBkcmFnIGEgdG9vbCBvbnRvIGdsb3dpbmcgc2xvdHMnXG4gICAgICA6ICdcdTIwMjIgQ2xpY2sgb3IgZHJhZyBhIHRvb2wgb250byBnbG93aW5nIG1hcCBzbG90cyAoS2V5cyAxLTQpJztcblxuICAgIHRoaXMuYnVpbGRUb29sRG9jaygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvb2xEb2NrKCk6IHZvaWQge1xuICAgIHRoaXMudG9vbERvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBUT09MX09SREVSKSB7XG4gICAgICBjb25zdCBjZmcgPSBUT09MU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Rvb2wtY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC50b29sID0gaWQ7XG4gICAgICBidG4udGl0bGUgPSBjZmcuc3VtbWFyeTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgY2xhc3M9XCJ0b29sLWljb25cIiBzcmM9XCIke2NmZy5zcHJpdGVQYXRofVwiIGFsdD1cIiR7Y2ZnLm5hbWV9XCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLW5hbWVcIj4ke2NmZy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wtY29zdFwiPiQke2NmZy5jb3N0fSA8c21hbGwgc3R5bGU9XCJjb2xvcjojOWVjNWRiO1wiPigkJHtjZmcudXBrZWVwfS9RKTwvc21hbGw+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1yb2kgJHtjZmcucm9pVGllciA9PT0gJ2xvdycgPyAnbG93JyA6ICdoaWdoJ31cIj4ke2NmZy5yb2lMYWJlbH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgLy8gU3VwcG9ydCBib3RoIGNsaWNrLXRvLXNlbGVjdCBBTkQgY2xpY2stYW5kLWRyYWcgb250byBtYXBcbiAgICAgIGxldCBzdGFydFggPSAwO1xuICAgICAgbGV0IHN0YXJ0WSA9IDA7XG4gICAgICBsZXQgZHJhZ2dpbmcgPSBmYWxzZTtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgc3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgICBzdGFydFkgPSBlLmNsaWVudFk7XG4gICAgICAgIGRyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IG9uTW92ZSA9IChtZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICAgICAgaWYgKCFkcmFnZ2luZyAmJiBNYXRoLmh5cG90KG1lLmNsaWVudFggLSBzdGFydFgsIG1lLmNsaWVudFkgLSBzdGFydFkpID4gMTApIHtcbiAgICAgICAgICAgIGRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRHJhZ1N0YXJ0KGlkLCBtZS5jbGllbnRYLCBtZS5jbGllbnRZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICAgIGNvbnN0IG9uVXAgPSAoKSA9PiB7XG4gICAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgb25VcCk7XG4gICAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBvblVwKTtcbiAgICAgICAgICBpZiAoIWRyYWdnaW5nKSB7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRvb2woaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIG9uVXApO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudG9vbERvY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMuc2V0KGlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlU3BlZWQoKSk7XG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZVZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uT3Blbkd1aWRlKCkpO1xuICAgIHRoaXMuYnRuRWR1Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVFZHVQb3B1cCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbG9zZUVkdSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2tpcFR1dG9yaWFsKCkpO1xuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uRmluaXNoVHV0b3JpYWwoKSk7XG4gIH1cblxuICBzZXRNdXRlVmlzdWFsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIW11dGVkKTtcbiAgfVxuXG4gIHNob3dCZXN0UmVjb3JkKHJlY29yZDogU2F2ZVJlY29yZCk6IHZvaWQge1xuICAgIGlmIChyZWNvcmQuYmVzdFRvbnNQcmV2ZW50ZWQgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBQZXJzb25hbCBCZXN0OiAke3JlY29yZC5iZXN0VG9uc1ByZXZlbnRlZC50b0ZpeGVkKDApfSB0b25zIHByZXZlbnRlZCBcdTIwMjIgUGVhayBST0k6ICR7cmVjb3JkLmJlc3RSb2kudG9GaXhlZCgxKX0gdC8kMWtgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9ICdJbnRlcmFjdGl2ZSB0dXRvcmlhbCBpbmNsdWRlZCBcdTIwMjIgU2F2ZXMgeW91ciBjb25zZXJ2YXRpb24gcmVjb3JkJztcbiAgICB9XG4gIH1cblxuICBzeW5jKHNpbTogV2F0ZXJzaGVkU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHBsYXlpbmcgPSBzaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy50b3BIdWQuc3R5bGUuZGlzcGxheSA9IHBsYXlpbmcgPyAnZmxleCcgOiAnbm9uZSc7XG4gICAgdGhpcy5ib3R0b21BcmVhLnN0eWxlLmRpc3BsYXkgPSBwbGF5aW5nID8gJ2ZsZXgnIDogJ25vbmUnO1xuXG4gICAgaWYgKCFwbGF5aW5nKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLnN0b3JtQmFubmVyLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5odWRCdWRnZXQudGV4dENvbnRlbnQgPSBgJCR7TWF0aC5yb3VuZChzaW0uYnVkZ2V0KX1gO1xuICAgIHRoaXMuaHVkVG9ucy50ZXh0Q29udGVudCA9IGAke3NpbS50b25zUHJldmVudGVkLnRvRml4ZWQoMSl9IHRgO1xuICAgIHRoaXMuaHVkUm9pLnRleHRDb250ZW50ID0gYCR7c2ltLmdldFJvaVRvbnNQZXIxaygpLnRvRml4ZWQoMSl9IHQvJDFrYDtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoc2ltLm9jZWFuUGxhc3RpY1BjdCk7XG4gICAgdGhpcy5odWRPY2VhblBjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmh1ZE9jZWFuUGN0LmNsYXNzTGlzdC50b2dnbGUoJ29jZWFuLXdhcm4nLCBwY3QgPj0gNjApO1xuICAgIHRoaXMuaHVkT2NlYW5GaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBwY3QpfSVgO1xuXG4gICAgdGhpcy5odWRRdWFydGVyLnRleHRDb250ZW50ID0gc2ltLmdldFNlYXNvbkxhYmVsKCk7XG4gICAgdGhpcy5odWRUaW1lci50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChNYXRoLm1heCgwLCBzaW0ucXVhcnRlclRpbWVyKSl9cyBsZWZ0YDtcblxuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzaW0uc3BlZWRNdWx0aXBsaWVyfVx1MDBEN2A7XG4gICAgdGhpcy5idG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzaW0uc3BlZWRNdWx0aXBsaWVyID4gMSk7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHNpbS5wYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzaW0ucGF1c2VkKTtcblxuICAgIGNvbnN0IG5leHRHcmFudCA9IHNpbS5nZXROZXh0R3JhbnQoKTtcbiAgICB0aGlzLmh1ZEdyYW50VGFyZ2V0LnRleHRDb250ZW50ID0gbmV4dEdyYW50XG4gICAgICA/IGAke25leHRHcmFudC50YXJnZXRUb25zfSB0ICgrJCR7bmV4dEdyYW50LmJvbnVzfSlgXG4gICAgICA6ICdBbGwgR3JhbnRzIEVhcm5lZCEnO1xuICAgIHRoaXMuaHVkVXBrZWVwLnRleHRDb250ZW50ID0gYCQke3NpbS5nZXRVcGtlZXBQZXJRdWFydGVyKCl9L1FgO1xuXG4gICAgLy8gU3luYyB0b29sIGNhcmRzXG4gICAgZm9yIChjb25zdCBpZCBvZiBUT09MX09SREVSKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnRvb2xCdXR0b25zLmdldChpZCkhO1xuICAgICAgY29uc3QgY2ZnID0gVE9PTFNbaWRdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc2ltLnNlbGVjdGVkVG9vbCA9PT0gaWQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2NhbnQtYWZmb3JkJywgc2ltLmJ1ZGdldCA8IGNmZy5jb3N0KTtcbiAgICAgIGNvbnN0IHB1bHNlID1cbiAgICAgICAgKHNpbS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgaWQgPT09ICdpbnRlcmNlcHRvcicpIHx8XG4gICAgICAgIChzaW0udHV0b3JpYWxTdGVwID09PSAyICYmIGlkID09PSAnbXVuaWNpcGFsJyk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBwdWxzZSk7XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgaWYgKHNpbS50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuYnRuVHV0TmV4dC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+U3RlcCAxIC8gMzo8L3N0cm9uZz4gUGxhY2UgYSA8c3Ryb25nPlNvbGFyIEludGVyY2VwdG9yPC9zdHJvbmc+IG9uIGFueSBnbG93aW5nIDxzdHJvbmc+Uml2ZXIgTW91dGg8L3N0cm9uZz4gdG8gY2F0Y2ggbWFjcm8tcGxhc3RpY3MgYmVmb3JlIHRoZXkgcmVhY2ggdGhlIG9jZWFuISc7XG4gICAgfSBlbHNlIGlmIChzaW0udHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLmJ0blR1dE5leHQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlN0ZXAgMiAvIDM6PC9zdHJvbmc+IE5vdyBwbGFjZSBhIDxzdHJvbmc+TXVuaWNpcGFsIFdhc3RlIEh1Yjwvc3Ryb25nPiBhdCBhbiBpbmxhbmQgY2l0eSB0byBzdG9wIHBsYXN0aWMgZW50ZXJpbmcgdGhlIHJpdmVyIGF0IGl0cyBzb3VyY2UhJztcbiAgICB9IGVsc2UgaWYgKHNpbS50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuYnRuVHV0TmV4dC5zdHlsZS5kaXNwbGF5ID0gJ2lubGluZS1mbGV4JztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlN0ZXAgMyAvIDM6PC9zdHJvbmc+IEdyZWF0IHN0cmF0ZWd5ISBXYXRjaCBmb3IgPHN0cm9uZz5TdG9ybSBTdXJnZXM8L3N0cm9uZz4gKGNsaWNrIGEgYnVpbHQgdW5pdCBhZ2FpbiB0byB1cGdyYWRlIHRvIEx2MikgYW5kIHVubG9jayA8c3Ryb25nPk11bmljaXBhbCBHcmFudHM8L3N0cm9uZz4hJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIH1cblxuICAgIC8vIFN0b3JtIGJhbm5lclxuICAgIGlmIChzaW0uc3Rvcm1BY3RpdmUpIHtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuc3Rvcm1UZXh0LnRleHRDb250ZW50ID0gJ1x1MjZBMSBTVE9STSBTVVJHRSBBQ1RJVkUhIFJpdmVyIHBsYXN0aWMgZmxvdyBkb3VibGVkIFx1MjAxNCB1cGdyYWRlIFJpdmVyIEludGVyY2VwdG9ycyBpZiBuZWVkZWQhJztcbiAgICB9IGVsc2UgaWYgKHNpbS5zdG9ybVdhcm5pbmcpIHtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuc3Rvcm1UZXh0LnRleHRDb250ZW50ID0gJ1x1RDgzQ1x1REYyN1x1RkUwRiBTdG9ybSBTdXJnZSBBcHByb2FjaGluZyEgSGVhdnkgcmFpbiB3aWxsIGRvdWJsZSByaXZlciBkZWJyaXMgbmV4dCBxdWFydGVyLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9XG4gIH1cblxuICBzaG93R3JhbnRCYW5uZXIodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5ncmFudFRleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZ3JhbnRCYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICBpZiAodGhpcy5ncmFudEJhbm5lclRpbWVvdXQpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5ncmFudEJhbm5lclRpbWVvdXQpO1xuICAgIHRoaXMuZ3JhbnRCYW5uZXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5ncmFudEJhbm5lci5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIH0sIDQ1MDApO1xuICB9XG5cbiAgc2hvd0VkdVBvcHVwKHBvcHVwOiBFZHVQb3B1cCk6IHZvaWQge1xuICAgIHRoaXMuZWR1QmFkZ2UudGV4dENvbnRlbnQgPSBwb3B1cC5iYWRnZTtcbiAgICB0aGlzLmVkdVRpdGxlLnRleHRDb250ZW50ID0gcG9wdXAudGl0bGU7XG4gICAgdGhpcy5lZHVCb2R5LnRleHRDb250ZW50ID0gcG9wdXAuYm9keTtcbiAgICB0aGlzLmVkdUdsb3NzYXJ5LmlubmVySFRNTCA9IGA8c3Ryb25nPlBsYWluLUxhbmd1YWdlIFRlcm0gXHUyMDE0ICR7cG9wdXAuZ2xvc3NhcnlUZXJtfTo8L3N0cm9uZz4gJHtwb3B1cC5nbG9zc2FyeURlZn1gO1xuICAgIHRoaXMuZWR1UmVhbFdvcmxkLmlubmVySFRNTCA9IGA8c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtwb3B1cC5yZWFsV29ybGR9YDtcbiAgICB0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGlkZUVkdVBvcHVwKCk6IHZvaWQge1xuICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93RW5kTW9kYWwoc2ltOiBXYXRlcnNoZWRTaW11bGF0aW9uLCB3b246IGJvb2xlYW4sIHN0YXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kQmFkZ2UudGV4dENvbnRlbnQgPSB3b24gPyBgQ2FtcGFpZ24gQ29tcGxldGUgXHUyMDIyICR7J1x1MjYwNScucmVwZWF0KHN0YXJzKX0keydcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpfWAgOiAnT2NlYW4gR3lyZSBPdmVyd2hlbG1lZCc7XG4gICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHdvbiA/ICdXYXRlcnNoZWQgUHJvdGVjdGVkIScgOiAnT2NlYW4gUGxhc3RpYyBSZWFjaGVkIDEwMCUnO1xuICAgIHRoaXMuZW5kU3ViLnRleHRDb250ZW50ID0gd29uXG4gICAgICA/ICdZb3UgZ3VpZGVkIHRoZSBjb2FzdGFsIHdhdGVyc2hlZCB0aHJvdWdoIDggcXVhcnRlcnMgYW5kIHN0b3JtIHN1cmdlcywgcHJldmVudGluZyBtYXNzaXZlIHBsYXN0aWMgcG9sbHV0aW9uIGZyb20gc2NhdHRlcmluZyBpbnRvIHRoZSBQYWNpZmljIEd5cmUuJ1xuICAgICAgOiAnVG9vIG11Y2ggcGxhc3RpYyBlc2NhcGVkIHBhc3QgdGhlIHJpdmVyIG1vdXRocyBhbmQgYnJva2UgaW50byBtaWNyby1wbGFzdGljcyBhdCBzZWEuIFRyeSBpbnZlc3RpbmcgZWFybGllciBpbiBSaXZlciBJbnRlcmNlcHRvcnMgYW5kIFBhY2thZ2luZyBSZWRlc2lnbiEnO1xuXG4gICAgY29uc3Qgcm9pID0gc2ltLmdldFJvaVRvbnNQZXIxaygpO1xuICAgIGNvbnN0IHVwc3RyZWFtU2hhcmUgPVxuICAgICAgc2ltLnRvdGFsU3BlbnQgPiAwID8gTWF0aC5yb3VuZCgoc2ltLnVwc3RyZWFtU3BlbnQgLyBzaW0udG90YWxTcGVudCkgKiAxMDApIDogMTAwO1xuXG4gICAgdGhpcy5lbmRNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWl0ZW1cIj48ZGl2IGNsYXNzPVwia1wiPlRvdGFsIFBsYXN0aWMgUHJldmVudGVkPC9kaXY+PGRpdiBjbGFzcz1cInZcIiBzdHlsZT1cImNvbG9yOiMyZGQ0YmY7XCI+JHtzaW0udG9uc1ByZXZlbnRlZC50b0ZpeGVkKDEpfSB0PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1pdGVtXCI+PGRpdiBjbGFzcz1cImtcIj5DbGVhbnVwIFJPSTwvZGl2PjxkaXYgY2xhc3M9XCJ2XCIgc3R5bGU9XCJjb2xvcjojZmJiZjI0O1wiPiR7cm9pLnRvRml4ZWQoMSl9IHQvJDFrPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1pdGVtXCI+PGRpdiBjbGFzcz1cImtcIj5GaW5hbCBPY2VhbiBQbGFzdGljPC9kaXY+PGRpdiBjbGFzcz1cInZcIiBzdHlsZT1cImNvbG9yOiR7c2ltLm9jZWFuUGxhc3RpY1BjdCA8IDQ1ID8gJyM0YWRlODAnIDogJyNmYjcxODUnfTtcIj4ke01hdGgucm91bmQoc2ltLm9jZWFuUGxhc3RpY1BjdCl9JTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktaXRlbVwiPjxkaXYgY2xhc3M9XCJrXCI+VXBzdHJlYW0gQnVkZ2V0IFNoYXJlPC9kaXY+PGRpdiBjbGFzcz1cInZcIiBzdHlsZT1cImNvbG9yOiMzOGJkZjg7XCI+JHt1cHN0cmVhbVNoYXJlfSU8L2Rpdj48L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5lbmRUYWtlYXdheS5pbm5lckhUTUwgPVxuICAgICAgdXBzdHJlYW1TaGFyZSA+PSA3NVxuICAgICAgICA/ICc8c3Ryb25nPktleSBUYWtlYXdheTo8L3N0cm9uZz4gQXdlc29tZSB1cHN0cmVhbSBzdHJhdGVneSEgQnkgZm9jdXNpbmcgeW91ciBidWRnZXQgb24gcml2ZXIgbW91dGhzLCBjaXR5IHdhc3RlIGNvbGxlY3Rpb24sIGFuZCBwYWNrYWdpbmcgcmVkZXNpZ24sIHlvdSBhY2hpZXZlZCBhIHN0cm9uZyBSZXR1cm4gb24gSW52ZXN0bWVudCAoUk9JKSBpbnN0ZWFkIG9mIGNoYXNpbmcgc2NhdHRlcmVkIG1pY3JvLXBsYXN0aWNzIGF0IHNlYS4nXG4gICAgICAgIDogJzxzdHJvbmc+S2V5IFRha2Vhd2F5Ojwvc3Ryb25nPiBZb3Ugc3BlbnQgYSBsYXJnZSBzaGFyZSBvbiBvcGVuLW9jZWFuIGJvb21zLiBOZXh0IHJ1biwgdHJ5IHN0b3BwaW5nIHBsYXN0aWMgYXQgdGhlIHJpdmVyIG1vdXRocyBhbmQgcmVkZXNpZ25pbmcgcGFja2FnaW5nIHVwc3RyZWFtIGZpcnN0IHRvIGJvb3N0IHlvdXIgdG9ucyBwcmV2ZW50ZWQgcGVyIGRvbGxhciEnO1xuICB9XG5cbiAgaGlkZUVuZE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgVE9PTF9PUkRFUiB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IFdhdGVyc2hlZFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBXYXRlcnNoZWRTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIFNhdmVSZWNvcmQsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVpQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIENhbnZhcyBsYWJlbHMgcmVuZGVyIGNsZWFubHlcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKV0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgZm9udCByZWFkaW5lc3MgaXNzdWVzXG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3Qgc2ltID0gbmV3IFdhdGVyc2hlZFNpbXVsYXRpb24oKTtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgV2F0ZXJzaGVkUmVuZGVyZXIoY2FudmFzKTtcblxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAndXBzdHJlYW1fb2NlYW5fbXV0ZScsXG4gIH0pO1xuXG4gIGxldCBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBsZXQgYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0IGVuc3VyZUF1ZGlvU3RhcnRlZCA9IGFzeW5jICgpID0+IHtcbiAgICBpZiAoIWF1ZGlvVW5sb2NrZWQpIHtcbiAgICAgIGF1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW8udW5sb2NrKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSGVhZGxlc3MgYnJvd3NlcnMgbWF5IGJsb2NrIGF1ZGlvIHVubG9ja1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIWF1ZGlvTG9hZGVkKSB7XG4gICAgICBhdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3dhdGVyc2hlZC5tcDMnLFxuICAgICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgICAgIGNvbGxlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbGxlY3Qud2F2JyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICAgICAgICBzdG9ybTogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm0ud2F2JyxcbiAgICAgICAgICBncmFudDogJ2Fzc2V0cy9hdWRpby9zZnhfZ3JhbnQud2F2JyxcbiAgICAgICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgICAgIH0pO1xuICAgICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQ29udGludWUgc2lsZW50bHkgaWYgYXVkaW8gZGVjb2RpbmcgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgbGV0IHNhdmVSZWNvcmQ6IFNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVSZWNvcmQ+Pignd2F0ZXJzaGVkX3JlY29yZCcsIERFRkFVTFRfU0FWRSk7XG4gICAgc2F2ZVJlY29yZCA9IHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIC4uLmxvYWRlZCxcbiAgICAgIGJlc3RUb25zUHJldmVudGVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0VG9uc1ByZXZlbnRlZCkgPyBsb2FkZWQhLmJlc3RUb25zUHJldmVudGVkISA6IDAsXG4gICAgICBiZXN0Um9pOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0Um9pKSA/IGxvYWRlZCEuYmVzdFJvaSEgOiAwLFxuICAgICAgY2FtcGFpZ25zV29uOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5jYW1wYWlnbnNXb24pID8gbG9hZGVkIS5jYW1wYWlnbnNXb24hIDogMCxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKGxvYWRlZD8udHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG5cbiAgY29uc3QgdWkgPSBuZXcgR2FtZVVpQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIHVpLmhpZGVFbmRNb2RhbCgpO1xuICAgICAgc2ltLnN0YXJ0Q2FtcGFpZ24odHJ1ZSk7XG4gICAgfSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICB1aS5oaWRlRW5kTW9kYWwoKTtcbiAgICAgIHNpbS5zdGFydENhbXBhaWduKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uU2VsZWN0VG9vbDogKHRvb2wpID0+IHtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBzaW0uc2VsZWN0VG9vbCh0b29sKTtcbiAgICB9LFxuICAgIG9uRHJhZ1N0YXJ0OiAodG9vbCwgY2xpZW50WCwgY2xpZW50WSkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIHNpbS5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgICAgcmVuZGVyZXIuZHJhZ1Rvb2wgPSB0b29sO1xuICAgICAgcmVuZGVyZXIuZHJhZ1BvaW50ZXJMb2dpY2FsID0gcmVuZGVyZXIuc2NyZWVuVG9Mb2dpY2FsKGNsaWVudFgsIGNsaWVudFkpO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgb25Ub2dnbGVTcGVlZDogKCkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIHNpbS5zcGVlZE11bHRpcGxpZXIgPSBzaW0uc3BlZWRNdWx0aXBsaWVyID09PSAxID8gMiA6IDE7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIHNpbS5wYXVzZWQgPSAhc2ltLnBhdXNlZDtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB1aS5zeW5jKHNpbSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xuICAgIH0sXG4gICAgb25PcGVuR3VpZGU6ICgpID0+IHtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBzaW0udHJpZ2dlckVkdVBvcHVwKCdmaWVsZF9ndWlkZScsIHRydWUpO1xuICAgIH0sXG4gICAgb25DbG9zZUVkdTogKCkgPT4ge1xuICAgICAgc2ltLmRpc21pc3NFZHVQb3B1cCgpO1xuICAgIH0sXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIHNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9LFxuICAgIG9uRmluaXNoVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIHNpbS5hZHZhbmNlVHV0b3JpYWxGaW5hbCgpO1xuICAgICAgc2F2ZVJlY29yZC50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnd2F0ZXJzaGVkX3JlY29yZCcsIHNhdmVSZWNvcmQpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpLnNldE11dGVWaXN1YWwoYXVkaW8uaXNNdXRlZCgpKTtcbiAgdWkuc2hvd0Jlc3RSZWNvcmQoc2F2ZVJlY29yZCk7XG5cbiAgLy8gV2lyZSBzaW11bGF0aW9uIGV2ZW50c1xuICBzaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHVpLnN5bmMoc2ltKSk7XG4gIHNpbS5vbignc2Z4JywgKG5hbWUpID0+IHtcbiAgICBpZiAoYXVkaW9Mb2FkZWQpIGF1ZGlvLnBsYXlTZngobmFtZSk7XG4gIH0pO1xuICBzaW0ub24oJ2VkdVBvcHVwJywgKHBvcHVwKSA9PiB1aS5zaG93RWR1UG9wdXAocG9wdXApKTtcbiAgc2ltLm9uKCdncmFudEJhbm5lcicsICh0ZXh0KSA9PiB1aS5zaG93R3JhbnRCYW5uZXIodGV4dCkpO1xuICBzaW0ub24oJ2NhbXBhaWduRW5kJywgKHdvbiwgc3RhcnMpID0+IHtcbiAgICBjb25zdCByb2kgPSBzaW0uZ2V0Um9pVG9uc1BlcjFrKCk7XG4gICAgc2F2ZVJlY29yZC5iZXN0VG9uc1ByZXZlbnRlZCA9IE1hdGgubWF4KHNhdmVSZWNvcmQuYmVzdFRvbnNQcmV2ZW50ZWQsIHNpbS50b25zUHJldmVudGVkKTtcbiAgICBzYXZlUmVjb3JkLmJlc3RSb2kgPSBNYXRoLm1heChzYXZlUmVjb3JkLmJlc3RSb2ksIHJvaSk7XG4gICAgaWYgKHdvbikgc2F2ZVJlY29yZC5jYW1wYWlnbnNXb24gKz0gMTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnd2F0ZXJzaGVkX3JlY29yZCcsIHNhdmVSZWNvcmQpO1xuICAgIHVpLnNob3dCZXN0UmVjb3JkKHNhdmVSZWNvcmQpO1xuICAgIHVpLnNob3dFbmRNb2RhbChzaW0sIHdvbiwgc3RhcnMpO1xuICB9KTtcblxuICAvLyBQZXJpb2RpYyAmIHRhYi1jbG9zZSBhdXRvc2F2ZSBvZiBsaWZldGltZSByZWNvcmRcbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgd2F0ZXJzaGVkX3JlY29yZDoge1xuICAgICAgICAuLi5zYXZlUmVjb3JkLFxuICAgICAgICBiZXN0VG9uc1ByZXZlbnRlZDogTWF0aC5tYXgoc2F2ZVJlY29yZC5iZXN0VG9uc1ByZXZlbnRlZCwgc2ltLnRvbnNQcmV2ZW50ZWQpLFxuICAgICAgICBiZXN0Um9pOiBNYXRoLm1heChzYXZlUmVjb3JkLmJlc3RSb2ksIHNpbS5nZXRSb2lUb25zUGVyMWsoKSksXG4gICAgICB9LFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xuXG4gIC8vIENhbnZhcyBwb2ludGVyIGludGVyYWN0aW9ucyAoaG92ZXIsIGNsaWNrLXRvLXBsYWNlLCBhbmQgZHJhZy1hbmQtZHJvcCBmaW5pc2gpXG4gIGNvbnN0IHVwZGF0ZUhvdmVyID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgbG9naWNhbCA9IHJlbmRlcmVyLnNjcmVlblRvTG9naWNhbChjbGllbnRYLCBjbGllbnRZKTtcbiAgICBjb25zdCBzbG90ID0gcmVuZGVyZXIuZmluZFNsb3RBdChsb2dpY2FsLCBzaW0sIHJlbmRlcmVyLmRyYWdUb29sID8gMTIgOiAwKTtcbiAgICByZW5kZXJlci5ob3ZlcmVkU2xvdElkID0gc2xvdCA/IHNsb3QuaWQgOiBudWxsO1xuICAgIGlmIChyZW5kZXJlci5kcmFnVG9vbCkge1xuICAgICAgcmVuZGVyZXIuZHJhZ1BvaW50ZXJMb2dpY2FsID0gbG9naWNhbDtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdXBkYXRlSG92ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICBpZiAoIXJlbmRlcmVyLmRyYWdUb29sKSByZXR1cm47XG4gICAgY29uc3QgdG9vbCA9IHJlbmRlcmVyLmRyYWdUb29sO1xuICAgIGNvbnN0IGxvZ2ljYWwgPSByZW5kZXJlci5zY3JlZW5Ub0xvZ2ljYWwoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGNvbnN0IHNsb3QgPSByZW5kZXJlci5maW5kU2xvdEF0KGxvZ2ljYWwsIHNpbSwgMTgpO1xuICAgIHJlbmRlcmVyLmRyYWdUb29sID0gbnVsbDtcbiAgICByZW5kZXJlci5kcmFnUG9pbnRlckxvZ2ljYWwgPSBudWxsO1xuICAgIGlmIChzbG90KSB7XG4gICAgICBzaW0ucGxhY2VBdFNsb3Qoc2xvdC5pZCwgdG9vbCk7XG4gICAgfVxuICAgIHVpLnN5bmMoc2ltKTtcbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgc2ltLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgbG9naWNhbCA9IHJlbmRlcmVyLnNjcmVlblRvTG9naWNhbChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgY29uc3Qgc2xvdCA9IHJlbmRlcmVyLmZpbmRTbG90QXQobG9naWNhbCwgc2ltLCAxMCk7XG4gICAgaWYgKHNsb3QpIHtcbiAgICAgIHNpbS5wbGFjZUF0U2xvdChzbG90LmlkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmVuZGVyZXIuaG92ZXJlZFNsb3RJZCA9IG51bGw7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChlLmtleSA9PT0gJzEnIHx8IGUua2V5ID09PSAnMicgfHwgZS5rZXkgPT09ICczJyB8fCBlLmtleSA9PT0gJzQnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgIGNvbnN0IHRvb2w6IFRvb2xJZCB8IHVuZGVmaW5lZCA9IFRPT0xfT1JERVJbaWR4XTtcbiAgICAgIGlmICh0b29sKSBzaW0uc2VsZWN0VG9vbCh0b29sKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzaW0ubW9kYWxQYXVzZWQpIHtcbiAgICAgICAgdWkuaGlkZUVkdVBvcHVwKCk7XG4gICAgICAgIHNpbS5kaXNtaXNzRWR1UG9wdXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNpbS5wYXVzZWQgPSAhc2ltLnBhdXNlZDtcbiAgICAgICAgdWkuc3luYyhzaW0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAoc2ltLm1vZGFsUGF1c2VkKSB7XG4gICAgICAgIHVpLmhpZGVFZHVQb3B1cCgpO1xuICAgICAgICBzaW0uZGlzbWlzc0VkdVBvcHVwKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzaW0uc2VsZWN0ZWRUb29sID0gbnVsbDtcbiAgICAgICAgdWkuc3luYyhzaW0pO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gUmVzcG9uc2l2ZSB2aWV3cG9ydCByZXNpemVcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAvLyBNYWluIHJlcXVlc3RBbmltYXRpb25GcmFtZSBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgbGV0IGh1ZEFjY3VtID0gMDtcblxuICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgc2ltLnVwZGF0ZShkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG5cbiAgICBodWRBY2N1bSArPSBkdDtcbiAgICBpZiAoaHVkQWNjdW0gPj0gMC4xNSkge1xuICAgICAgaHVkQWNjdW0gPSAwO1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdWkuc3luYyhzaW0pO1xuICAgIH1cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnVwZGF0ZShzdGVwRHQpO1xuICAgICAgfVxuICAgICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgICB1aS5zeW5jKHNpbSk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgdWkuaGlkZUVuZE1vZGFsKCk7XG4gICAgICBzaW0uc3RhcnRDYW1wYWlnbih0cnVlKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgc2VsZWN0VG9vbCh0b29sOiBUb29sSWQgfCBudWxsKSB7XG4gICAgICBzaW0uc2VsZWN0VG9vbCh0b29sKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgIH0sXG4gICAgcGxhY2VBdFNsb3Qoc2xvdElkOiBzdHJpbmcsIHRvb2w/OiBUb29sSWQpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLnBsYWNlQXRTbG90KHNsb3RJZCwgdG9vbCk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIGRpc21pc3NNb2RhbCgpIHtcbiAgICAgIHVpLmhpZGVFZHVQb3B1cCgpO1xuICAgICAgc2ltLmRpc21pc3NFZHVQb3B1cCgpO1xuICAgICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgfSxcbiAgfTtcbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNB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QUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEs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
