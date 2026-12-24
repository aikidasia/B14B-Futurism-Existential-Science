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

  // ../tmp/pf-build-phaser-shim-AbOi6c/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-AbOi6c/phaser-global-shim.cjs"(exports, module) {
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

  // src/education.ts
  var TOOL_CONFIG = {
    tram_station: {
      name: "Tram Station",
      cost: 55,
      emoji: "\u{1F689}",
      hint: "Tram Station (55 CP): Creates a 15-Minute Walkshed (3-tile radius) & anchors electric trams."
    },
    tram_track: {
      name: "Tram Line",
      cost: 25,
      emoji: "\u{1F68B}",
      hint: "Tram Line (25 CP): Replaces car roads or empty lots with clean grassy electric rail tracks."
    },
    mixed_use: {
      name: "Mixed-Use",
      cost: 45,
      emoji: "\u{1F3E2}",
      hint: "Mixed-Use Housing (45 CP): Upgrades sprawl houses into leafy apartments + shops. Best near Trams & Parks!"
    },
    bike_lane: {
      name: "Bike Lane",
      cost: 20,
      emoji: "\u{1F6B2}",
      hint: "Bike Lane (20 CP): Upgrades car roads into safe green bikeways. Boosts health & clears traffic jams!"
    },
    pocket_park: {
      name: "Pocket Park",
      cost: 30,
      emoji: "\u{1F333}",
      hint: "Pocket Park (30 CP): Adds shade trees & benches. Cools nearby blocks and boosts livability!"
    },
    demolish: {
      name: "Clear",
      cost: 5,
      emoji: "\u{1F9F9}",
      hint: "Clear (5 CP): Clears a tile back to open grass (refunds 50% on player-built structures)."
    }
  };
  var DISTRICT_GOALS = {
    maxCarbon: 3.8,
    minLivability: 78,
    minWalkshed: 70,
    minPopulation: 340
  };
  var TUTORIAL_STEPS = [
    {
      id: 0,
      badge: "Step 1 / 4",
      text: "Look at our district: wide car roads and spread-out houses push carbon to <strong>11+ tons/person</strong>! Let\u2019s transform it into a leafy 15-minute city.",
      autoAdvanceOnNext: true
    },
    {
      id: 1,
      badge: "Step 2 / 4",
      text: "Tap the <strong>glowing road tile</strong> to build your first <strong>Tram Station</strong>. Stations create a 15-minute walkshed so families can skip car trips.",
      targetTile: { gx: 4, gy: 2 },
      requiredTool: "tram_station"
    },
    {
      id: 2,
      badge: "Step 3 / 4",
      text: "Great! Now tap the <strong>glowing sprawl house</strong> next to the station to upgrade it into <strong>Mixed-Use Housing</strong> with rooftop gardens and cafes.",
      targetTile: { gx: 3, gy: 1 },
      requiredTool: "mixed_use"
    },
    {
      id: 3,
      badge: "Step 4 / 4",
      text: "Finish the block! Place a <strong>Pocket Park</strong> on the glowing tile (or convert a road to a <strong>Bike Lane</strong>) to add cooling shade and boost health.",
      targetTile: { gx: 5, gy: 1 },
      requiredTool: ["pocket_park", "bike_lane"]
    }
  ];
  var CONCEPT_CARDS = {
    walkshed: {
      id: "walkshed",
      tag: "Transit Concept",
      title: "15-Minute Walkshed",
      body: 'A "walkshed" is the area around a transit station or neighborhood hub that you can comfortably reach on foot or by bike in 15 minutes. Toggle the Map Overlay anytime to see your glowing green walksheds!',
      realWorld: "Cities like Paris, Barcelona, and Portland use 15-minute neighborhood planning so daily needs\u2014school, groceries, parks, and rail\u2014are close enough that families don\u2019t need a car for every errand."
    },
    density: {
      id: "density",
      tag: "Housing & Climate",
      title: "Transit-Oriented Density",
      body: "It sounds surprising, but compact 3-to-4 story mixed-use buildings produce FAR less carbon per person than spread-out suburbs! Shared walls save heating energy, and living near trams cuts driving.",
      realWorld: "Ground-floor shops and cafes bring neighbors together on foot, sparking local businesses, street safety, and higher community creativity."
    },
    shade: {
      id: "shade",
      tag: "Urban Ecology",
      title: "Urban Shade & Pocket Parks",
      body: 'Asphalt roads absorb sunlight and trap heat\u2014called the "Urban Heat Island" effect. Leafy pocket parks and street trees cool nearby blocks, clean the air, and make walking joyful.',
      realWorld: "Even a tiny corner park with shade trees and benches can cool a city block by several degrees and boost neighborhood physical and mental health."
    },
    bikelane: {
      id: "bikelane",
      tag: "Active Mobility",
      title: "Protected Bike Network",
      body: "Replacing excess car lanes with protected green bikeways makes short trips safe for kids, students, and seniors. One bike lane can move way more people per hour than a car lane\u2014with zero exhaust!",
      realWorld: "When cities build connected, separated bike lanes\u2014like in Copenhagen or Utrecht\u2014nearly half of all daily commutes shift to bicycles."
    },
    gridlock: {
      id: "gridlock",
      tag: "Traffic Event",
      title: "Traffic Gridlock Surge!",
      body: "Morning rush hour just hit a car-heavy corridor! Idling cars spike carbon emissions and lower air quality. Convert 2 jammed road tiles into Bike Lanes or Tram Lines (or place a Tram Station nearby) to clear the jam fast!",
      realWorld: 'Widening car roads usually invites more cars ("induced demand"). Real cities break gridlock by giving commuters faster, cleaner alternatives like light rail and bikeways.'
    }
  };
  var MILESTONES = [
    {
      id: "transit_spine",
      title: "Electric Transit Spine",
      reward: 110,
      description: "Build 2+ Tram Stations & 5+ Tram Lines"
    },
    {
      id: "leafy_blocks",
      title: "Cool & Active Streets",
      reward: 110,
      description: "Build 3+ Pocket Parks & 4+ Bike Lanes"
    },
    {
      id: "compact_community",
      title: "Thriving Compact District",
      reward: 130,
      description: "Reach 280+ Population under 6.5t CO\u2082/person"
    }
  ];

  // src/scenes/MetroScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  var GRID_SIZE = 9;
  var CitySimulation = class {
    tiles = [];
    metrics;
    gridlock;
    seenConcepts = /* @__PURE__ */ new Set();
    unlockedMilestones = /* @__PURE__ */ new Set();
    victoryAchieved = false;
    elapsedTime = 0;
    incomeTimer = 0;
    gridlockCooldown = 26;
    nextVariant = 0;
    constructor() {
      this.metrics = {
        carbonPerCapita: 11.8,
        livability: 34,
        health: 34,
        creativity: 34,
        population: 120,
        walkshedPct: 14,
        civicPoints: 260,
        incomePerCycle: 18,
        tramCount: 0,
        sprawlCount: 0,
        roadCount: 0,
        gridlockCount: 0
      };
      this.gridlock = {
        active: false,
        tiles: [],
        totalTiles: 0,
        clearedCount: 0,
        requiredClears: 2,
        elapsed: 0
      };
      this.reset();
    }
    reset() {
      this.tiles = [];
      this.seenConcepts.clear();
      this.unlockedMilestones.clear();
      this.victoryAchieved = false;
      this.elapsedTime = 0;
      this.incomeTimer = 0;
      this.gridlockCooldown = 24;
      this.nextVariant = 0;
      this.gridlock = {
        active: false,
        tiles: [],
        totalTiles: 0,
        clearedCount: 0,
        requiredClears: 2,
        elapsed: 0
      };
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        const row = [];
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          let type = "sprawl";
          if (gx === 4 && gy === 4) {
            type = "civic_hub";
          } else if (gy === 2 || gy === 6 || gx === 2 || gx === 6) {
            type = "road";
          } else if (gx === 4 && gy === 3 || gx === 4 && gy === 5 || gx === 3 && gy === 4 || gx === 5 && gy === 4) {
            type = gx === 4 && gy === 5 ? "empty" : "sprawl";
          } else if (gx === 0 && gy === 0 || gx === 8 && gy === 8 || gx === 0 && gy === 8) {
            type = "empty";
          }
          row.push({
            gx,
            gy,
            type,
            variant: (gx + gy) % 2,
            inWalkshed: false,
            nearPark: false,
            nearBike: false,
            carbonHeat: 0.7,
            gridlocked: false,
            placedAt: 0
          });
        }
        this.tiles.push(row);
      }
      this.metrics.civicPoints = 260;
      this.recomputeMetrics();
    }
    getTile(gx, gy) {
      if (gx < 0 || gy < 0 || gx >= GRID_SIZE || gy >= GRID_SIZE) return null;
      return this.tiles[gy][gx];
    }
    canApplyTool(gx, gy, tool) {
      const tile = this.getTile(gx, gy);
      if (!tile) return { ok: false, reason: "Outside city district." };
      if (tile.type === "civic_hub") {
        return { ok: false, reason: "The Civic Library Hub is a protected landmark!" };
      }
      const cost = TOOL_CONFIG[tool].cost;
      if (this.metrics.civicPoints < cost) {
        return { ok: false, reason: `Need ${cost} Civic Points (earned automatically every 5s!).` };
      }
      if (tool === "demolish") {
        if (tile.type === "empty") return { ok: false, reason: "Tile is already open grass." };
        return { ok: true };
      }
      if (tile.type === tool) {
        return { ok: false, reason: `Already a ${TOOL_CONFIG[tool].name}!` };
      }
      return { ok: true };
    }
    applyTool(gx, gy, tool) {
      const check = this.canApplyTool(gx, gy, tool);
      if (!check.ok) {
        return {
          ok: false,
          reason: check.reason,
          cost: 0,
          carbonDelta: 0,
          livabilityDelta: 0,
          popDelta: 0,
          clearedGridlock: false,
          newMilestones: [],
          victoryTriggered: false
        };
      }
      const tile = this.tiles[gy][gx];
      const prevType = tile.type;
      const prevCarbon = this.metrics.carbonPerCapita;
      const prevLivability = this.metrics.livability;
      const prevPop = this.metrics.population;
      const cost = TOOL_CONFIG[tool].cost;
      this.metrics.civicPoints -= cost;
      if (tool === "demolish") {
        if (prevType === "tram_station" || prevType === "tram_track" || prevType === "mixed_use" || prevType === "bike_lane" || prevType === "pocket_park") {
          this.metrics.civicPoints += Math.round(TOOL_CONFIG[prevType].cost * 0.5);
        }
        tile.type = "empty";
      } else {
        tile.type = tool;
        if (tool === "mixed_use") {
          tile.variant = this.nextVariant % 2;
          this.nextVariant++;
        }
      }
      tile.placedAt = this.elapsedTime;
      let clearedGridlock = false;
      if (this.gridlock.active) {
        const wasJammed = tile.gridlocked;
        if (wasJammed && (tool === "bike_lane" || tool === "tram_track" || tool === "tram_station" || tool === "pocket_park")) {
          tile.gridlocked = false;
          this.gridlock.clearedCount++;
        } else if (tool === "tram_station") {
          const nearJam = this.gridlock.tiles.some(
            (jt) => Math.abs(jt.gx - gx) + Math.abs(jt.gy - gy) <= 2
          );
          if (nearJam) {
            this.gridlock.clearedCount = this.gridlock.requiredClears;
          }
        }
        if (this.gridlock.clearedCount >= this.gridlock.requiredClears) {
          this.resolveGridlock();
          clearedGridlock = true;
          this.metrics.civicPoints += 80;
        }
      }
      this.recomputeMetrics();
      let newConcept;
      if (tool === "tram_station" && !this.seenConcepts.has("walkshed")) {
        newConcept = "walkshed";
        this.seenConcepts.add("walkshed");
      } else if (tool === "mixed_use" && !this.seenConcepts.has("density")) {
        newConcept = "density";
        this.seenConcepts.add("density");
      } else if (tool === "pocket_park" && !this.seenConcepts.has("shade")) {
        newConcept = "shade";
        this.seenConcepts.add("shade");
      } else if (tool === "bike_lane" && !this.seenConcepts.has("bikelane")) {
        newConcept = "bikelane";
        this.seenConcepts.add("bikelane");
      }
      const newMilestones = this.checkMilestones();
      let victoryTriggered = false;
      if (!this.victoryAchieved && this.metrics.carbonPerCapita <= DISTRICT_GOALS.maxCarbon && this.metrics.livability >= DISTRICT_GOALS.minLivability && this.metrics.walkshedPct >= DISTRICT_GOALS.minWalkshed && this.metrics.population >= DISTRICT_GOALS.minPopulation) {
        this.victoryAchieved = true;
        victoryTriggered = true;
      }
      return {
        ok: true,
        cost,
        carbonDelta: Number((this.metrics.carbonPerCapita - prevCarbon).toFixed(2)),
        livabilityDelta: Math.round(this.metrics.livability - prevLivability),
        popDelta: Math.round(this.metrics.population - prevPop),
        clearedGridlock,
        newConcept,
        newMilestones,
        victoryTriggered
      };
    }
    step(dt, allowGridlock) {
      this.elapsedTime += dt;
      let incomeEarned = 0;
      let gridlockStarted = false;
      let newConcept;
      this.incomeTimer += dt;
      if (this.incomeTimer >= 5) {
        this.incomeTimer -= 5;
        incomeEarned = this.metrics.incomePerCycle;
        this.metrics.civicPoints += incomeEarned;
      }
      if (allowGridlock) {
        if (this.gridlock.active) {
          this.gridlock.elapsed += dt;
          const remaining = this.gridlock.tiles.filter((pt) => {
            const t = this.getTile(pt.gx, pt.gy);
            return t && t.type === "road" && t.gridlocked;
          });
          if (remaining.length === 0) {
            this.resolveGridlock();
          }
        } else {
          this.gridlockCooldown -= dt;
          if (this.gridlockCooldown <= 0) {
            if (this.metrics.roadCount >= 8) {
              gridlockStarted = this.triggerGridlock();
              if (gridlockStarted && !this.seenConcepts.has("gridlock")) {
                this.seenConcepts.add("gridlock");
                newConcept = "gridlock";
              }
            }
            this.gridlockCooldown = 34;
          }
        }
      }
      return { incomeEarned, gridlockStarted, newConcept };
    }
    triggerGridlock() {
      const roadTiles = [];
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          if (this.tiles[gy][gx].type === "road") {
            roadTiles.push(this.tiles[gy][gx]);
          }
        }
      }
      if (roadTiles.length < 3) return false;
      const preferred = roadTiles.filter((t) => !t.inWalkshed);
      const seed = preferred.length > 0 ? preferred[Math.floor(Math.random() * preferred.length)] : roadTiles[0];
      const cluster = [seed];
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      for (let i = 0; i < cluster.length && cluster.length < 4; i++) {
        const cur = cluster[i];
        for (const [dx, dy] of dirs) {
          const nb = this.getTile(cur.gx + dx, cur.gy + dy);
          if (nb && nb.type === "road" && !cluster.includes(nb)) {
            cluster.push(nb);
            if (cluster.length >= 4) break;
          }
        }
      }
      for (const t of cluster) {
        t.gridlocked = true;
      }
      this.gridlock = {
        active: true,
        tiles: cluster.map((t) => ({ gx: t.gx, gy: t.gy })),
        totalTiles: cluster.length,
        clearedCount: 0,
        requiredClears: Math.min(2, cluster.length),
        elapsed: 0
      };
      this.recomputeMetrics();
      return true;
    }
    resolveGridlock() {
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          this.tiles[gy][gx].gridlocked = false;
        }
      }
      this.gridlock.active = false;
      this.gridlock.tiles = [];
      this.gridlockCooldown = 36;
      this.recomputeMetrics();
    }
    recomputeMetrics() {
      const stations = [];
      const parks = [];
      const bikes = [];
      const hubs = [];
      let tramTrackCount = 0;
      let sprawlCount = 0;
      let mixedCount = 0;
      let roadCount = 0;
      let gridlockCount = 0;
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const t = this.tiles[gy][gx];
          t.inWalkshed = false;
          t.nearPark = false;
          t.nearBike = false;
          if (t.type === "tram_station") stations.push(t);
          else if (t.type === "pocket_park") parks.push(t);
          else if (t.type === "bike_lane") bikes.push(t);
          else if (t.type === "civic_hub") hubs.push(t);
          else if (t.type === "tram_track") tramTrackCount++;
          else if (t.type === "sprawl") sprawlCount++;
          else if (t.type === "mixed_use") mixedCount++;
          else if (t.type === "road") roadCount++;
          if (t.gridlocked) gridlockCount++;
        }
      }
      let residentialTiles = 0;
      let residentialInWalkshed = 0;
      let totalPop = 20;
      let totalCarbon = 60;
      let healthPts = 32;
      let creativityPts = 34;
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const t = this.tiles[gy][gx];
          const nearStation = stations.some((s) => Math.abs(s.gx - gx) + Math.abs(s.gy - gy) <= 3);
          const nearHub = hubs.some((h) => Math.abs(h.gx - gx) + Math.abs(h.gy - gy) <= 1);
          t.inWalkshed = nearStation || nearHub;
          t.nearPark = parks.some((p) => Math.abs(p.gx - gx) + Math.abs(p.gy - gy) <= 2);
          t.nearBike = bikes.some((b) => Math.abs(b.gx - gx) + Math.abs(b.gy - gy) <= 2);
          if (t.type === "sprawl") {
            residentialTiles++;
            if (t.inWalkshed) residentialInWalkshed++;
            const pop = 4;
            totalPop += pop;
            let perPerson = 12.2;
            if (t.inWalkshed) perPerson -= 3;
            if (t.nearBike) perPerson -= 1.2;
            totalCarbon += pop * perPerson;
            t.carbonHeat = Math.min(1, perPerson / 12.5);
          } else if (t.type === "mixed_use") {
            residentialTiles++;
            if (t.inWalkshed) residentialInWalkshed++;
            const pop = t.inWalkshed ? 38 : 26;
            totalPop += pop;
            let perPerson = 4.2;
            if (t.inWalkshed) perPerson -= 1.7;
            if (t.nearBike) perPerson -= 0.7;
            if (t.nearPark) perPerson -= 0.4;
            perPerson = Math.max(1.1, perPerson);
            totalCarbon += pop * perPerson;
            creativityPts += t.inWalkshed ? 4.2 : 2.5;
            healthPts += t.nearPark ? 2.4 : 0.8;
            t.carbonHeat = Math.min(1, perPerson / 12.5);
          } else if (t.type === "road") {
            totalCarbon += t.gridlocked ? 34 : 11;
            healthPts -= t.gridlocked ? 1.8 : 0.35;
            t.carbonHeat = t.gridlocked ? 1 : 0.72;
          } else if (t.type === "bike_lane") {
            healthPts += 3.2;
            creativityPts += 1.2;
            t.carbonHeat = 0.08;
          } else if (t.type === "pocket_park") {
            healthPts += 5.5;
            creativityPts += 2.2;
            totalCarbon -= 14;
            t.carbonHeat = 0.02;
          } else if (t.type === "tram_station") {
            creativityPts += 4.5;
            healthPts += 2.5;
            t.carbonHeat = 0.06;
          } else if (t.type === "tram_track") {
            healthPts += 0.9;
            creativityPts += 0.6;
            t.carbonHeat = 0.08;
          } else {
            t.carbonHeat = 0.12;
          }
        }
      }
      const transitNetworkFactor = Math.min(0.32, stations.length * 0.06 + tramTrackCount * 0.015);
      totalCarbon = Math.max(totalPop * 1.1, totalCarbon * (1 - transitNetworkFactor));
      const carbonPerCapita = Number(Math.max(1.2, totalCarbon / Math.max(1, totalPop)).toFixed(1));
      const walkshedPct = residentialTiles > 0 ? Math.round(residentialInWalkshed / residentialTiles * 100) : 0;
      healthPts += walkshedPct * 0.14;
      creativityPts += walkshedPct * 0.16;
      if (gridlockCount > 0) {
        healthPts -= 6;
      }
      const health = Math.round(Math.max(12, Math.min(100, healthPts)));
      const creativity = Math.round(Math.max(12, Math.min(100, creativityPts)));
      const livability = Math.round((health + creativity) * 0.5);
      const incomePerCycle = Math.round(16 + mixedCount * 3 + stations.length * 4 + Math.floor(livability / 15));
      this.metrics = {
        carbonPerCapita,
        livability,
        health,
        creativity,
        population: totalPop,
        walkshedPct,
        civicPoints: this.metrics.civicPoints,
        incomePerCycle,
        tramCount: stations.length + tramTrackCount,
        sprawlCount,
        roadCount,
        gridlockCount
      };
    }
    checkMilestones() {
      const earned = [];
      let stations = 0;
      let tracks = 0;
      let parks = 0;
      let bikes = 0;
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const type = this.tiles[gy][gx].type;
          if (type === "tram_station") stations++;
          else if (type === "tram_track") tracks++;
          else if (type === "pocket_park") parks++;
          else if (type === "bike_lane") bikes++;
        }
      }
      for (const m of MILESTONES) {
        if (this.unlockedMilestones.has(m.id)) continue;
        let ok = false;
        if (m.id === "transit_spine" && stations >= 2 && tracks >= 5) ok = true;
        if (m.id === "leafy_blocks" && parks >= 3 && bikes >= 4) ok = true;
        if (m.id === "compact_community" && this.metrics.population >= 280 && this.metrics.carbonPerCapita <= 6.5) {
          ok = true;
        }
        if (ok) {
          this.unlockedMilestones.add(m.id);
          this.metrics.civicPoints += m.reward;
          earned.push(m);
        }
      }
      return earned;
    }
    getTransitTiles() {
      const out = [];
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const t = this.tiles[gy][gx];
          if (t.type === "tram_track" || t.type === "tram_station") out.push(t);
        }
      }
      return out;
    }
    getTilesOfType(type) {
      const out = [];
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          if (this.tiles[gy][gx].type === type) out.push(this.tiles[gy][gx]);
        }
      }
      return out;
    }
  };

  // src/scenes/MetroScene.ts
  var ISO_W = 128;
  var ISO_H = 64;
  var MetroScene = class extends import_phaser.default.Scene {
    sim;
    selectedTool = "tram_station";
    overlayMode = "off";
    tutorialStep = 0;
    // 0..3 active, -1 done
    gameplayActive = false;
    paused = false;
    callbacks;
    slabGraphics;
    groundGraphics;
    overlayGraphics;
    agentGraphics;
    hoverGraphics;
    buildingSprites = /* @__PURE__ */ new Map();
    agents = [];
    hoveredTile = null;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    pointerMoved = false;
    keys;
    pulseTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "MetroScene" });
    }
    configure(sim, callbacks) {
      this.sim = sim;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("sprawl_house", "assets/sprites/sprawl_house.png");
      this.load.image("mixed_use_1", "assets/sprites/mixed_use_1.png");
      this.load.image("mixed_use_2", "assets/sprites/mixed_use_2.png");
      this.load.image("tram_station", "assets/sprites/tram_station.png");
      this.load.image("pocket_park", "assets/sprites/pocket_park.png");
      this.load.image("civic_hub", "assets/sprites/civic_hub.png");
      this.load.image("tram_car", "assets/sprites/tram_car.png");
    }
    create() {
      this.buildingSprites.clear();
      this.agents = [];
      this.hoveredTile = null;
      this.isDragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.pointerMoved = false;
      this.paused = false;
      this.pulseTime = 0;
      this.slabGraphics = this.add.graphics().setDepth(-20);
      this.groundGraphics = this.add.graphics().setDepth(0);
      this.overlayGraphics = this.add.graphics().setDepth(5);
      this.agentGraphics = this.add.graphics().setDepth(45);
      this.hoverGraphics = this.add.graphics().setDepth(500);
      this.drawIslandSlab();
      this.rebuildAllVisuals();
      this.syncAgents();
      this.fitCameraToCity();
      this.setupInput();
      this.resizeHandler = () => this.fitCameraToCity();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.callbacks?.onReady();
    }
    isoToWorld(gx, gy) {
      return {
        x: (gx - gy) * (ISO_W / 2),
        y: (gx + gy) * (ISO_H / 2)
      };
    }
    worldToIso(wx, wy) {
      const halfW = ISO_W / 2;
      const halfH = ISO_H / 2;
      const gx = Math.floor((wx / halfW + wy / halfH) / 2);
      const gy = Math.floor((wy / halfH - wx / halfW) / 2);
      return { gx, gy };
    }
    fitCameraToCity() {
      const cam = this.cameras.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const cityW = GRID_SIZE * ISO_W + 140;
      const cityH = GRID_SIZE * ISO_H + 220;
      const zoomX = w / cityW;
      const zoomY = (h - 140) / cityH;
      const targetZoom = import_phaser.default.Math.Clamp(Math.min(zoomX, zoomY), 0.42, 1.15);
      cam.setZoom(targetZoom);
      const center = this.isoToWorld((GRID_SIZE - 1) / 2, (GRID_SIZE - 1) / 2);
      cam.centerOn(center.x, center.y + 8);
    }
    focusTile(gx, gy) {
      const cam = this.cameras.main;
      if (!cam) return;
      const pos = this.isoToWorld(gx, gy);
      cam.pan(pos.x, pos.y, 420, "Sine.easeInOut");
    }
    setupInput() {
      if (this.input.keyboard) {
        this.keys = {
          w: this.input.keyboard.addKey("W"),
          a: this.input.keyboard.addKey("A"),
          s: this.input.keyboard.addKey("S"),
          d: this.input.keyboard.addKey("D"),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (!this.gameplayActive || this.paused) return;
        this.isDragging = true;
        this.pointerMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.gameplayActive || this.paused) return;
        if (this.isDragging && pointer.isDown) {
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          if (Math.hypot(dx, dy) > 10) {
            this.pointerMoved = true;
            const z = this.cameras.main.zoom;
            this.cameras.main.scrollX = this.camStartX - dx / z;
            this.cameras.main.scrollY = this.camStartY - dy / z;
          }
        }
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const { gx, gy } = this.worldToIso(wp.x, wp.y);
        const tile = this.sim.getTile(gx, gy);
        if (tile) {
          this.hoveredTile = { gx, gy };
          this.callbacks?.onTileHover(tile);
        } else {
          this.hoveredTile = null;
          this.callbacks?.onTileHover(null);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.gameplayActive || this.paused) {
          this.isDragging = false;
          return;
        }
        const wasDrag = this.pointerMoved;
        this.isDragging = false;
        if (wasDrag) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const { gx, gy } = this.worldToIso(wp.x, wp.y);
        this.handleTileTap(gx, gy);
      });
      this.input.on("wheel", (_p, _objs, _dx, dy) => {
        if (!this.gameplayActive || this.paused) return;
        const cam = this.cameras.main;
        const nextZoom = import_phaser.default.Math.Clamp(cam.zoom - dy * 8e-4, 0.45, 1.55);
        cam.setZoom(nextZoom);
      });
    }
    handleTileTap(gx, gy, overrideTool) {
      const tool = overrideTool ?? this.selectedTool;
      const result = this.sim.applyTool(gx, gy, tool);
      if (result.ok) {
        this.rebuildGroundAndOverlays();
        this.updateBuildingSprite(gx, gy, true);
        this.syncAgents();
        this.spawnFloatingFeedback(gx, gy, result);
      }
      this.callbacks?.onAction(gx, gy, tool, result);
      return result;
    }
    rebuildAllVisuals() {
      for (const sp of this.buildingSprites.values()) {
        sp.destroy();
      }
      this.buildingSprites.clear();
      this.rebuildGroundAndOverlays();
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          this.updateBuildingSprite(gx, gy, false);
        }
      }
      this.syncAgents();
    }
    drawIslandSlab() {
      const g = this.slabGraphics;
      g.clear();
      const top = this.isoToWorld(0, 0);
      const right = this.isoToWorld(GRID_SIZE, 0);
      const bottom = this.isoToWorld(GRID_SIZE, GRID_SIZE);
      const left = this.isoToWorld(0, GRID_SIZE);
      const depth = 26;
      g.fillStyle(1262154, 0.16);
      g.beginPath();
      g.moveTo(top.x, top.y + depth + 16);
      g.lineTo(right.x + 12, right.y + depth + 16);
      g.lineTo(bottom.x, bottom.y + depth + 24);
      g.lineTo(left.x - 12, left.y + depth + 16);
      g.closePath();
      g.fillPath();
      g.fillStyle(12956313, 1);
      g.beginPath();
      g.moveTo(left.x, left.y);
      g.lineTo(bottom.x, bottom.y);
      g.lineTo(bottom.x, bottom.y + depth);
      g.lineTo(left.x, left.y + depth);
      g.closePath();
      g.fillPath();
      g.fillStyle(11047544, 1);
      g.beginPath();
      g.moveTo(bottom.x, bottom.y);
      g.lineTo(right.x, right.y);
      g.lineTo(right.x, right.y + depth);
      g.lineTo(bottom.x, bottom.y + depth);
      g.closePath();
      g.fillPath();
      g.fillStyle(9357694, 1);
      g.beginPath();
      g.moveTo(top.x, top.y);
      g.lineTo(right.x, right.y);
      g.lineTo(bottom.x, bottom.y);
      g.lineTo(left.x, left.y);
      g.closePath();
      g.fillPath();
    }
    rebuildGroundAndOverlays() {
      const g = this.groundGraphics;
      g.clear();
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const tile = this.sim.tiles[gy][gx];
          this.drawGroundTile(g, tile);
        }
      }
      this.drawOverlayLayer();
    }
    drawDiamond(g, cx, cy, fillColor, fillAlpha, strokeColor, strokeAlpha = 0.25, inset = 0) {
      const hw = ISO_W / 2 - inset;
      const hh = ISO_H / 2 - inset * 0.5;
      g.fillStyle(fillColor, fillAlpha);
      g.beginPath();
      g.moveTo(cx, cy - hh);
      g.lineTo(cx + hw, cy);
      g.lineTo(cx, cy + hh);
      g.lineTo(cx - hw, cy);
      g.closePath();
      g.fillPath();
      if (strokeColor !== void 0) {
        g.lineStyle(1.5, strokeColor, strokeAlpha);
        g.strokePath();
      }
    }
    drawGroundTile(g, tile) {
      const { x, y } = this.isoToWorld(tile.gx + 0.5, tile.gy + 0.5);
      if (tile.type === "road") {
        const asphalt = tile.gridlocked ? 7030599 : 6055021;
        this.drawDiamond(g, x, y, asphalt, 1, 4541781, 0.55);
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        g.lineStyle(2.5, tile.gridlocked ? 16742246 : 16044894, 0.85);
        for (const [dx, dy] of dirs) {
          const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
          if (nb && (nb.type === "road" || nb.type === "bike_lane")) {
            const edgeX = x + (dx - dy) * (ISO_W / 4);
            const edgeY = y + (dx + dy) * (ISO_H / 4);
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(edgeX, edgeY);
            g.strokePath();
          }
        }
        return;
      }
      if (tile.type === "bike_lane") {
        this.drawDiamond(g, x, y, 14673109, 1, 10399899, 0.4);
        this.drawDiamond(g, x, y, 2140276, 1, 1474648, 0.6, 8);
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        g.lineStyle(2.5, 15269877, 0.9);
        for (const [dx, dy] of dirs) {
          const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
          if (nb && (nb.type === "bike_lane" || nb.type === "road" || nb.type === "tram_station")) {
            const edgeX = x + (dx - dy) * (ISO_W / 4);
            const edgeY = y + (dx + dy) * (ISO_H / 4);
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(edgeX, edgeY);
            g.strokePath();
          }
        }
        return;
      }
      if (tile.type === "tram_track") {
        this.drawDiamond(g, x, y, 9031294, 1, 6465626, 0.45);
        this.drawDiamond(g, x, y, 12114344, 0.7, void 0, 0, 10);
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        let hasConn = false;
        for (const [dx, dy] of dirs) {
          const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
          if (nb && (nb.type === "tram_track" || nb.type === "tram_station")) {
            hasConn = true;
            this.drawRailSegment(g, x, y, dx, dy);
          }
        }
        if (!hasConn) {
          this.drawRailSegment(g, x, y, 1, 0);
          this.drawRailSegment(g, x, y, -1, 0);
        }
        return;
      }
      if (tile.type === "tram_station" || tile.type === "civic_hub" || tile.type === "mixed_use") {
        const plaza = tile.inWalkshed ? 15660002 : 14999760;
        this.drawDiamond(g, x, y, plaza, 1, 12433828, 0.5);
        return;
      }
      if (tile.type === "pocket_park") {
        this.drawDiamond(g, x, y, 8112495, 1, 5940816, 0.45);
        return;
      }
      const grass = (tile.gx + tile.gy) % 2 === 0 ? 10278019 : 9686139;
      this.drawDiamond(g, x, y, grass, 1, 7843938, 0.32);
    }
    drawRailSegment(g, cx, cy, dx, dy) {
      const edgeX = cx + (dx - dy) * (ISO_W / 4);
      const edgeY = cy + (dx + dy) * (ISO_H / 4);
      const px = -(edgeY - cy) * 0.22;
      const py = (edgeX - cx) * 0.22;
      g.lineStyle(3.5, 3894904, 0.85);
      g.beginPath();
      g.moveTo(cx + px, cy + py);
      g.lineTo(edgeX + px, edgeY + py);
      g.moveTo(cx - px, cy - py);
      g.lineTo(edgeX - px, edgeY - py);
      g.strokePath();
      g.lineStyle(1.5, 14218738, 0.9);
      g.beginPath();
      g.moveTo(cx + px, cy + py);
      g.lineTo(edgeX + px, edgeY + py);
      g.moveTo(cx - px, cy - py);
      g.lineTo(edgeX - px, edgeY - py);
      g.strokePath();
    }
    drawOverlayLayer() {
      const g = this.overlayGraphics;
      g.clear();
      if (this.overlayMode === "off") return;
      for (let gy = 0; gy < GRID_SIZE; gy++) {
        for (let gx = 0; gx < GRID_SIZE; gx++) {
          const tile = this.sim.tiles[gy][gx];
          const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
          if (this.overlayMode === "walkshed") {
            if (tile.inWalkshed) {
              this.drawDiamond(g, x, y, 1496722, 0.34, 960114, 0.75, 2);
            } else {
              this.drawDiamond(g, x, y, 2504768, 0.14, void 0, 0, 2);
            }
          } else if (this.overlayMode === "carbon") {
            const h = tile.carbonHeat;
            const color = h > 0.65 ? 15224125 : h > 0.32 ? 15903035 : 2081916;
            this.drawDiamond(g, x, y, color, 0.42, color, 0.75, 2);
          }
        }
      }
    }
    updateBuildingSprite(gx, gy, animatePop) {
      const key = `${gx},${gy}`;
      const existing = this.buildingSprites.get(key);
      if (existing) {
        existing.destroy();
        this.buildingSprites.delete(key);
      }
      const tile = this.sim.tiles[gy][gx];
      let texKey = null;
      let scale = 0.52;
      let yOffset = 18;
      if (tile.type === "sprawl") {
        texKey = "sprawl_house";
        scale = 0.48;
        yOffset = 28;
      } else if (tile.type === "mixed_use") {
        texKey = tile.variant === 0 ? "mixed_use_1" : "mixed_use_2";
        scale = 0.5;
        yOffset = 22;
      } else if (tile.type === "tram_station") {
        texKey = "tram_station";
        scale = 0.48;
        yOffset = 26;
      } else if (tile.type === "pocket_park") {
        texKey = "pocket_park";
        scale = 0.49;
        yOffset = 28;
      } else if (tile.type === "civic_hub") {
        texKey = "civic_hub";
        scale = 0.54;
        yOffset = 28;
      }
      if (!texKey) return;
      const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
      const sprite = this.add.image(x, y + yOffset, texKey);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(scale);
      sprite.setDepth(10 + (gx + gy) * 10 + gx * 0.01);
      if (animatePop) {
        sprite.setScale(scale * 0.65);
        this.tweens.add({
          targets: sprite,
          scaleX: scale,
          scaleY: scale,
          duration: 240,
          ease: "Back.easeOut"
        });
      }
      this.buildingSprites.set(key, sprite);
    }
    syncAgents() {
      for (const ag of this.agents) {
        if (ag.sprite) ag.sprite.destroy();
      }
      this.agents = [];
      const transitTiles = this.sim.getTransitTiles();
      if (transitTiles.length >= 2) {
        const desiredTrams = Math.min(4, Math.max(1, Math.floor(transitTiles.length / 3)));
        for (let i = 0; i < desiredTrams; i++) {
          const start = transitTiles[i * 3 % transitTiles.length];
          const next = this.pickNeighbor(start.gx, start.gy, ["tram_track", "tram_station"]) ?? start;
          const pos = this.isoToWorld(start.gx + 0.5, start.gy + 0.5);
          const sp = this.add.image(pos.x, pos.y + 8, "tram_car");
          sp.setOrigin(0.5, 0.85);
          sp.setScale(0.28);
          sp.setDepth(25 + (start.gx + start.gy) * 10);
          this.agents.push({
            kind: "tram",
            gx: start.gx,
            gy: start.gy,
            targetGx: next.gx,
            targetGy: next.gy,
            progress: 0,
            speed: 0.75,
            color: 1023372,
            pauseTimer: 0,
            sprite: sp
          });
        }
      }
      const bikeTiles = this.sim.getTilesOfType("bike_lane");
      const desiredBikes = Math.min(10, bikeTiles.length * 2);
      const bikeColors = [2081178, 15903035, 15231050, 3900150];
      for (let i = 0; i < desiredBikes; i++) {
        const start = bikeTiles[i % bikeTiles.length];
        const next = this.pickNeighbor(start.gx, start.gy, ["bike_lane", "road"]) ?? start;
        this.agents.push({
          kind: "bike",
          gx: start.gx,
          gy: start.gy,
          targetGx: next.gx,
          targetGy: next.gy,
          progress: i * 0.37 % 1,
          speed: 0.62,
          color: bikeColors[i % bikeColors.length],
          pauseTimer: 0
        });
      }
      const roadTiles = this.sim.getTilesOfType("road");
      const desiredCars = Math.min(14, Math.floor(roadTiles.length * 0.5));
      const carColors = [14238531, 14711391, 6056819, 15912079, 4553629];
      for (let i = 0; i < desiredCars; i++) {
        const start = roadTiles[i * 2 % roadTiles.length];
        const next = this.pickNeighbor(start.gx, start.gy, ["road"]) ?? start;
        this.agents.push({
          kind: "car",
          gx: start.gx,
          gy: start.gy,
          targetGx: next.gx,
          targetGy: next.gy,
          progress: i * 0.29 % 1,
          speed: 0.42,
          color: carColors[i % carColors.length],
          pauseTimer: 0
        });
      }
    }
    pickNeighbor(gx, gy, allowed, avoidGx = -1, avoidGy = -1) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      const candidates = [];
      for (const [dx, dy] of dirs) {
        const nb = this.sim.getTile(gx + dx, gy + dy);
        if (nb && allowed.includes(nb.type)) {
          candidates.push(nb);
        }
      }
      if (candidates.length === 0) return null;
      const forward = candidates.filter((c) => !(c.gx === avoidGx && c.gy === avoidGy));
      const pool = forward.length > 0 ? forward : candidates;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    spawnFloatingFeedback(gx, gy, result) {
      const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
      const lines = [];
      if (result.clearedGridlock) {
        lines.push("JAM CLEARED! +80 CP");
      }
      if (result.carbonDelta < -0.05) {
        lines.push(`${result.carbonDelta.toFixed(1)}t CO\u2082`);
      }
      if (result.livabilityDelta > 0) {
        lines.push(`+${result.livabilityDelta} Livability`);
      }
      if (result.popDelta > 0) {
        lines.push(`+${result.popDelta} Pop`);
      }
      if (lines.length === 0) {
        lines.push("Updated!");
      }
      const txt = this.add.text(x, y - 34, lines.join("  "), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ecfff7",
        stroke: "#0b5d4c",
        strokeThickness: 5
      });
      txt.setOrigin(0.5, 0.5);
      txt.setDepth(600);
      this.tweens.add({
        targets: txt,
        y: y - 92,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    stepSimulation(dt) {
      this.pulseTime += dt;
      if (this.gameplayActive && !this.paused) {
        const allowGridlock = this.tutorialStep < 0;
        const tick = this.sim.step(dt, allowGridlock);
        if (tick.incomeEarned > 0 || tick.gridlockStarted || tick.newConcept) {
          if (tick.gridlockStarted) {
            this.rebuildGroundAndOverlays();
          }
          this.callbacks?.onSimTick(tick);
        }
      }
      this.updateAgents(dt);
      this.drawDynamicHighlights();
    }
    updateAgents(dt) {
      const g = this.agentGraphics;
      g.clear();
      for (const ag of this.agents) {
        const curTile = this.sim.getTile(ag.gx, ag.gy);
        const isStuck = ag.kind === "car" && curTile?.gridlocked;
        if (ag.pauseTimer > 0) {
          ag.pauseTimer -= dt;
        } else if (!isStuck) {
          ag.progress += ag.speed * dt;
          if (ag.progress >= 1) {
            ag.progress -= 1;
            const prevGx = ag.gx;
            const prevGy = ag.gy;
            ag.gx = ag.targetGx;
            ag.gy = ag.targetGy;
            const allowed = ag.kind === "tram" ? ["tram_track", "tram_station"] : ag.kind === "bike" ? ["bike_lane", "road"] : ["road"];
            const next = this.pickNeighbor(ag.gx, ag.gy, allowed, prevGx, prevGy);
            if (next) {
              ag.targetGx = next.gx;
              ag.targetGy = next.gy;
            }
            if (ag.kind === "tram" && this.sim.getTile(ag.gx, ag.gy)?.type === "tram_station") {
              ag.pauseTimer = 0.7;
            }
          }
        }
        const fx = import_phaser.default.Math.Linear(ag.gx, ag.targetGx, ag.progress) + 0.5;
        const fy = import_phaser.default.Math.Linear(ag.gy, ag.targetGy, ag.progress) + 0.5;
        const pos = this.isoToWorld(fx, fy);
        if (ag.kind === "tram" && ag.sprite) {
          ag.sprite.setPosition(pos.x, pos.y + 8);
          ag.sprite.setDepth(20 + (fx + fy) * 10);
          const dxScreen = ag.targetGx - ag.gx - (ag.targetGy - ag.gy);
          if (dxScreen !== 0) {
            ag.sprite.setFlipX(dxScreen < 0);
          }
        } else if (ag.kind === "car") {
          const wobble = isStuck ? Math.sin(this.pulseTime * 16 + ag.gx) * 1.2 : 0;
          g.fillStyle(1977136, 0.35);
          g.fillEllipse(pos.x, pos.y + 3, 18, 9);
          g.fillStyle(ag.color, 1);
          g.fillRoundedRect(pos.x - 8, pos.y - 6 + wobble, 16, 9, 3);
          g.fillStyle(14677759, 0.9);
          g.fillRoundedRect(pos.x - 4, pos.y - 5 + wobble, 8, 4, 2);
          if (isStuck) {
            g.fillStyle(16726832, 0.9);
            g.fillCircle(pos.x - 7, pos.y - 1, 2.5);
            const puffY = pos.y - 12 - (this.pulseTime * 18 + ag.gx * 5) % 14;
            g.fillStyle(7238519, 0.55);
            g.fillCircle(pos.x + 6, puffY, 3.5);
          }
        } else if (ag.kind === "bike") {
          g.fillStyle(1460792, 0.35);
          g.fillEllipse(pos.x, pos.y + 2, 10, 5);
          g.lineStyle(2, 1979709, 1);
          g.beginPath();
          g.moveTo(pos.x - 4, pos.y);
          g.lineTo(pos.x + 4, pos.y);
          g.strokePath();
          g.fillStyle(ag.color, 1);
          g.fillCircle(pos.x, pos.y - 6, 3.2);
        }
      }
    }
    drawDynamicHighlights() {
      const g = this.hoverGraphics;
      g.clear();
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5.5);
      if (this.sim.gridlock.active) {
        for (const jt of this.sim.gridlock.tiles) {
          const tile = this.sim.getTile(jt.gx, jt.gy);
          if (!tile || !tile.gridlocked) continue;
          const { x, y } = this.isoToWorld(jt.gx + 0.5, jt.gy + 0.5);
          this.drawDiamond(g, x, y, 16726832, 0.14 + pulse * 0.18, 16734798, 0.9, 3);
        }
      }
      if (this.gameplayActive && this.tutorialStep >= 0 && this.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.tutorialStep];
        if (step.targetTile) {
          const { x, y } = this.isoToWorld(step.targetTile.gx + 0.5, step.targetTile.gy + 0.5);
          this.drawDiamond(g, x, y, 2551986, 0.22 + pulse * 0.22, 16777215, 0.95, 2);
          const arrowY = y - 54 - pulse * 10;
          g.fillStyle(1296789, 1);
          g.lineStyle(2.5, 16777215, 1);
          g.beginPath();
          g.moveTo(x, arrowY + 18);
          g.lineTo(x - 11, arrowY);
          g.lineTo(x + 11, arrowY);
          g.closePath();
          g.fillPath();
          g.strokePath();
        }
      }
      if (this.gameplayActive && !this.paused && this.hoveredTile) {
        const { gx, gy } = this.hoveredTile;
        const check = this.sim.canApplyTool(gx, gy, this.selectedTool);
        const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
        const col = check.ok ? 2024356 : 16739159;
        this.drawDiamond(g, x, y, col, 0.22, col, 0.95, 1);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (this.gameplayActive && !this.paused && this.keys) {
        const panSpeed = 380 / this.cameras.main.zoom;
        if (this.keys.a.isDown || this.keys.left.isDown) this.cameras.main.scrollX -= panSpeed * dt;
        if (this.keys.d.isDown || this.keys.right.isDown) this.cameras.main.scrollX += panSpeed * dt;
        if (this.keys.w.isDown || this.keys.up.isDown) this.cameras.main.scrollY -= panSpeed * dt;
        if (this.keys.s.isDown || this.keys.down.isDown) this.cameras.main.scrollY += panSpeed * dt;
      }
      this.stepSimulation(dt);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui.ts
  var HudController = class extends eventemitter3_default {
    topHud;
    bottomBar;
    titleScreen;
    btnStart;
    titleControlsHint;
    pillCarbon;
    valCarbon;
    valLivability;
    valWalkshed;
    valPop;
    valBudget;
    valIncome;
    btnOverlay;
    btnGuide;
    btnMute;
    tutorialBanner;
    tutBadge;
    tutText;
    btnTutNext;
    btnTutSkip;
    gridlockBanner;
    gridlockText;
    btnFocusJam;
    tileHint;
    toolButtons;
    conceptModal;
    conceptTag;
    conceptTitle;
    conceptBody;
    conceptRealWorld;
    btnConceptOk;
    guideModal;
    guideList;
    btnGuideClose;
    victoryModal;
    victorySummary;
    btnKeepPlaying;
    btnRestartCity;
    ecoShimmer;
    milestoneToast;
    toastTitle;
    toastBody;
    shimmerTimer = null;
    toastTimer = null;
    conceptQueue = [];
    activeConcept = null;
    constructor() {
      super();
      this.topHud = document.getElementById("top-hud");
      this.bottomBar = document.getElementById("bottom-bar");
      this.titleScreen = document.getElementById("title-screen");
      this.btnStart = document.getElementById("btn-start");
      this.titleControlsHint = document.getElementById("title-controls-hint");
      this.pillCarbon = document.getElementById("pill-carbon");
      this.valCarbon = document.getElementById("val-carbon");
      this.valLivability = document.getElementById("val-livability");
      this.valWalkshed = document.getElementById("val-walkshed");
      this.valPop = document.getElementById("val-pop");
      this.valBudget = document.getElementById("val-budget");
      this.valIncome = document.getElementById("val-income");
      this.btnOverlay = document.getElementById("btn-overlay");
      this.btnGuide = document.getElementById("btn-guide");
      this.btnMute = document.getElementById("btn-mute");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutBadge = document.getElementById("tut-step-badge");
      this.tutText = document.getElementById("tut-text");
      this.btnTutNext = document.getElementById("btn-tut-next");
      this.btnTutSkip = document.getElementById("btn-tut-skip");
      this.gridlockBanner = document.getElementById("gridlock-banner");
      this.gridlockText = document.getElementById("gridlock-text");
      this.btnFocusJam = document.getElementById("btn-focus-jam");
      this.tileHint = document.getElementById("tile-hint");
      this.toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptTag = document.getElementById("concept-tag");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptBody = document.getElementById("concept-body");
      this.conceptRealWorld = document.getElementById("concept-realworld");
      this.btnConceptOk = document.getElementById("btn-concept-ok");
      this.guideModal = document.getElementById("guide-modal");
      this.guideList = document.getElementById("guide-list");
      this.btnGuideClose = document.getElementById("btn-guide-close");
      this.victoryModal = document.getElementById("victory-modal");
      this.victorySummary = document.getElementById("victory-summary");
      this.btnKeepPlaying = document.getElementById("btn-keep-playing");
      this.btnRestartCity = document.getElementById("btn-restart-city");
      this.ecoShimmer = document.getElementById("eco-shimmer");
      this.milestoneToast = document.getElementById("milestone-toast");
      this.toastTitle = document.getElementById("toast-title");
      this.toastBody = document.getElementById("toast-body");
      this.populateFieldGuide();
      this.updateDeviceHints();
      this.bindEvents();
    }
    updateDeviceHints() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlsHint.textContent = "Tap tiles to build \xB7 Drag to pan \xB7 Tap Overlay to see walksheds";
      } else {
        this.titleControlsHint.textContent = "Click tiles to build \xB7 Drag or WASD to pan \xB7 Scroll to zoom \xB7 Keys 1-6 for tools";
      }
    }
    populateFieldGuide() {
      this.guideList.innerHTML = "";
      const order = ["walkshed", "density", "shade", "bikelane", "gridlock"];
      for (const id of order) {
        const c = CONCEPT_CARDS[id];
        const div = document.createElement("div");
        div.className = "guide-item";
        div.innerHTML = `<h4>${c.title}</h4><p>${c.body}</p>`;
        this.guideList.appendChild(div);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.emit("start");
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          if (tool) this.emit("toolSelect", tool);
        });
      }
      this.btnOverlay.addEventListener("click", () => this.emit("overlayCycle"));
      this.btnMute.addEventListener("click", () => this.emit("muteToggle"));
      this.btnGuide.addEventListener("click", () => {
        this.guideModal.classList.remove("hidden");
        this.emit("modalState", true);
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.guideModal.classList.add("hidden");
        this.emit("modalState", this.isAnyModalOpen());
      });
      this.btnTutNext.addEventListener("click", () => this.emit("tutorialNext"));
      this.btnTutSkip.addEventListener("click", () => this.emit("tutorialSkip"));
      this.btnFocusJam.addEventListener("click", () => this.emit("focusGridlock"));
      this.btnConceptOk.addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
        this.activeConcept = null;
        if (this.conceptQueue.length > 0) {
          const next = this.conceptQueue.shift();
          this.openConceptNow(next);
        } else {
          this.emit("modalState", this.isAnyModalOpen());
        }
      });
      this.btnKeepPlaying.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.emit("modalState", this.isAnyModalOpen());
      });
      this.btnRestartCity.addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.emit("modalState", false);
        this.emit("restart");
      });
    }
    isAnyModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden") || !this.victoryModal.classList.contains("hidden");
    }
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Redesigning";
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.bottomBar.classList.remove("hidden");
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.topHud.classList.add("hidden");
      this.bottomBar.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.gridlockBanner.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
    }
    updateMetrics(metrics) {
      this.valCarbon.textContent = `${metrics.carbonPerCapita.toFixed(1)}t`;
      this.valLivability.textContent = `${metrics.livability}`;
      this.valWalkshed.textContent = `${metrics.walkshedPct}%`;
      this.valPop.textContent = `Pop ${metrics.population}`;
      this.valBudget.textContent = `${metrics.civicPoints}`;
      this.valIncome.textContent = `+${metrics.incomePerCycle}/5s`;
      this.pillCarbon.classList.remove("carbon-good", "carbon-bad");
      if (metrics.carbonPerCapita <= DISTRICT_GOALS.maxCarbon) {
        this.pillCarbon.classList.add("carbon-good");
      } else if (metrics.carbonPerCapita >= 8) {
        this.pillCarbon.classList.add("carbon-bad");
      }
      for (const btn of this.toolButtons) {
        const tool = btn.dataset.tool;
        const cost = TOOL_CONFIG[tool].cost;
        btn.classList.toggle("disabled", metrics.civicPoints < cost);
      }
    }
    setSelectedTool(tool) {
      for (const btn of this.toolButtons) {
        btn.classList.toggle("selected", btn.dataset.tool === tool);
      }
      this.tileHint.textContent = TOOL_CONFIG[tool].hint;
    }
    setTemporaryHint(message) {
      this.tileHint.textContent = message;
    }
    setOverlayMode(mode) {
      if (mode === "off") {
        this.btnOverlay.textContent = "Overlay: Off";
        this.btnOverlay.classList.remove("active");
      } else if (mode === "walkshed") {
        this.btnOverlay.textContent = "Walkshed: On";
        this.btnOverlay.classList.add("active");
      } else {
        this.btnOverlay.textContent = "Carbon Map";
        this.btnOverlay.classList.add("active");
      }
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    updateTutorial(stepIndex) {
      if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutorialBanner.classList.remove("hidden");
      this.tutBadge.textContent = step.badge;
      this.tutText.innerHTML = step.text;
      this.btnTutNext.classList.toggle("hidden", !step.autoAdvanceOnNext);
    }
    updateGridlock(gridlock) {
      if (!gridlock.active) {
        this.gridlockBanner.classList.add("hidden");
        return;
      }
      this.gridlockBanner.classList.remove("hidden");
      const left = Math.max(1, gridlock.requiredClears - gridlock.clearedCount);
      this.gridlockText.innerHTML = `<strong>Morning Gridlock!</strong> Upgrade <strong>${left}</strong> jammed road${left > 1 ? "s" : ""} to Bike Lanes or Tram Lines!`;
    }
    showConcept(id) {
      if (this.activeConcept === id) return;
      if (this.activeConcept !== null) {
        if (!this.conceptQueue.includes(id)) this.conceptQueue.push(id);
        return;
      }
      this.openConceptNow(id);
    }
    openConceptNow(id) {
      const card = CONCEPT_CARDS[id];
      this.activeConcept = id;
      this.conceptTag.textContent = card.tag;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealWorld.textContent = card.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.emit("modalState", true);
    }
    showVictory(metrics) {
      this.victorySummary.innerHTML = `You transformed a car-choked suburb into a thriving 15-Minute Metro! Per-capita emissions dropped to <strong>${metrics.carbonPerCapita.toFixed(1)}t CO\u2082/person</strong>, Livability soared to <strong>${metrics.livability}/100</strong>, and <strong>${metrics.walkshedPct}%</strong> of residents (${metrics.population} people) live inside a 15-minute walkshed!`;
      this.victoryModal.classList.remove("hidden");
      this.emit("modalState", true);
    }
    triggerEcoShimmer() {
      this.ecoShimmer.classList.add("active");
      if (this.shimmerTimer !== null) window.clearTimeout(this.shimmerTimer);
      this.shimmerTimer = window.setTimeout(() => {
        this.ecoShimmer.classList.remove("active");
        this.shimmerTimer = null;
      }, 520);
    }
    showMilestoneToast(m) {
      this.toastTitle.textContent = `\u{1F3C6} ${m.title}`;
      this.toastBody.textContent = `${m.description} (+${m.reward} CP)`;
      this.milestoneToast.classList.add("show");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.milestoneToast.classList.remove("show");
        this.toastTimer = null;
      }, 3600);
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    bestCarbon: 12,
    bestLivability: 34,
    districtsCertified: 0
  };
  async function bootstrap() {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]);
    } catch {
    }
    const sim = new CitySimulation();
    const hud = new HudController();
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: "metro15_muted"
    });
    let records = await loadState("metro15_records", DEFAULT_RECORDS);
    if (!records || typeof records !== "object") {
      records = { ...DEFAULT_RECORDS };
    }
    let screen = "title";
    let audioLoaded = false;
    const ensureAudioReady = async () => {
      audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        await audio.load({
          bgm: "assets/audio/bgm_metro.mp3",
          place: "assets/audio/sfx_place.wav",
          chime: "assets/audio/sfx_chime.wav",
          tram: "assets/audio/sfx_tram.wav",
          demolish: "assets/audio/sfx_demolish.wav",
          alert: "assets/audio/sfx_alert.wav",
          fanfare: "assets/audio/sfx_fanfare.wav",
          ui: "assets/audio/sfx_ui.wav"
        });
      }
      if (!audio.isMuted()) {
        audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 400 });
      }
    };
    hud.setMuted(audio.isMuted());
    const scene = new MetroScene();
    const syncWindowState = () => {
      if (!window.game) return;
      const score = Math.max(
        0,
        Math.round((12 - sim.metrics.carbonPerCapita) * 100 + sim.metrics.livability * 10)
      );
      window.game.state = {
        screen,
        score,
        lives: 3,
        carbonPerCapita: sim.metrics.carbonPerCapita,
        livability: sim.metrics.livability,
        walkshedPct: sim.metrics.walkshedPct,
        population: sim.metrics.population,
        civicPoints: sim.metrics.civicPoints,
        tutorialStep: scene.tutorialStep,
        gridlockActive: sim.gridlock.active,
        selectedTool: scene.selectedTool,
        overlayMode: scene.overlayMode,
        victoryAchieved: sim.victoryAchieved,
        player: { x: 4, y: 4 }
      };
    };
    const advanceTutorialIfMatched = (gx, gy, tool) => {
      if (scene.tutorialStep < 0 || scene.tutorialStep >= TUTORIAL_STEPS.length) return;
      const step = TUTORIAL_STEPS[scene.tutorialStep];
      if (step.autoAdvanceOnNext) return;
      const toolMatches = Array.isArray(step.requiredTool) ? step.requiredTool.includes(tool) : step.requiredTool === tool;
      const tileMatches = !step.targetTile || step.targetTile.gx === gx && step.targetTile.gy === gy || toolMatches;
      if (toolMatches && tileMatches) {
        scene.tutorialStep++;
        if (scene.tutorialStep >= TUTORIAL_STEPS.length) {
          scene.tutorialStep = -1;
          sim.metrics.civicPoints += 100;
          hud.updateTutorial(-1);
          hud.triggerEcoShimmer();
          audio.playSfx("fanfare");
          hud.showMilestoneToast({
            id: "tut_done",
            title: "Urbanist Ready!",
            reward: 100,
            description: "Tutorial complete! Transform the district!"
          });
        } else {
          const nextStep = TUTORIAL_STEPS[scene.tutorialStep];
          hud.updateTutorial(scene.tutorialStep);
          if (nextStep.requiredTool) {
            const nextTool = Array.isArray(nextStep.requiredTool) ? nextStep.requiredTool[0] : nextStep.requiredTool;
            scene.selectedTool = nextTool;
            hud.setSelectedTool(nextTool);
          }
        }
      }
    };
    const handleAction = (gx, gy, tool, result) => {
      if (!result.ok) {
        if (result.reason) hud.setTemporaryHint(result.reason);
        audio.playSfx("ui", { rate: 0.72 });
        return;
      }
      if (tool === "demolish") {
        audio.playSfx("demolish");
      } else if (tool === "tram_station" || tool === "tram_track") {
        audio.playSfx("tram");
      } else {
        audio.playSfx("place");
      }
      if (result.carbonDelta <= -0.15 || result.clearedGridlock) {
        hud.triggerEcoShimmer();
        audio.playSfx("chime");
      }
      if (result.newMilestones.length > 0) {
        audio.playSfx("fanfare");
        hud.showMilestoneToast(result.newMilestones[0]);
      }
      advanceTutorialIfMatched(gx, gy, tool);
      if (result.newConcept) {
        hud.showConcept(result.newConcept);
      }
      if (result.victoryTriggered) {
        audio.playSfx("fanfare");
        hud.triggerEcoShimmer();
        hud.showVictory(sim.metrics);
        records.districtsCertified++;
        records.bestCarbon = Math.min(records.bestCarbon, sim.metrics.carbonPerCapita);
        records.bestLivability = Math.max(records.bestLivability, sim.metrics.livability);
        void saveState("metro15_records", records);
      }
      hud.updateMetrics(sim.metrics);
      hud.updateGridlock(sim.gridlock);
      syncWindowState();
    };
    scene.configure(sim, {
      onReady: () => {
        hud.setReady();
        hud.updateMetrics(sim.metrics);
        hud.setSelectedTool(scene.selectedTool);
        hud.setOverlayMode(scene.overlayMode);
        syncWindowState();
      },
      onAction: handleAction,
      onSimTick: (tick) => {
        if (tick.gridlockStarted) {
          audio.playSfx("alert");
          hud.updateGridlock(sim.gridlock);
        }
        if (tick.newConcept) {
          hud.showConcept(tick.newConcept);
        }
        hud.updateMetrics(sim.metrics);
        syncWindowState();
      },
      onTileHover: () => {
      }
    });
    const startGameplay = () => {
      void ensureAudioReady();
      screen = "playing";
      scene.gameplayActive = true;
      scene.paused = false;
      scene.tutorialStep = 0;
      hud.showGameplay();
      hud.updateMetrics(sim.metrics);
      hud.updateTutorial(0);
      hud.updateGridlock(sim.gridlock);
      audio.playSfx("chime");
      syncWindowState();
    };
    const restartDistrict = () => {
      sim.reset();
      scene.selectedTool = "tram_station";
      scene.overlayMode = "off";
      scene.tutorialStep = -1;
      scene.gameplayActive = true;
      scene.paused = false;
      scene.rebuildAllVisuals();
      scene.fitCameraToCity();
      hud.setSelectedTool(scene.selectedTool);
      hud.setOverlayMode(scene.overlayMode);
      hud.updateTutorial(-1);
      hud.updateMetrics(sim.metrics);
      hud.updateGridlock(sim.gridlock);
      audio.playSfx("ui");
      syncWindowState();
    };
    hud.on("start", startGameplay);
    hud.on("restart", restartDistrict);
    hud.on("toolSelect", (tool) => {
      void ensureAudioReady();
      scene.selectedTool = tool;
      hud.setSelectedTool(tool);
      audio.playSfx("ui");
      syncWindowState();
    });
    hud.on("overlayCycle", () => {
      void ensureAudioReady();
      const order = ["off", "walkshed", "carbon"];
      const idx = order.indexOf(scene.overlayMode);
      scene.overlayMode = order[(idx + 1) % order.length];
      hud.setOverlayMode(scene.overlayMode);
      scene.drawOverlayLayer();
      audio.playSfx("ui");
      syncWindowState();
    });
    hud.on("muteToggle", () => {
      audio.unlock();
      const muted = audio.toggleMute();
      hud.setMuted(muted);
      if (!muted && audioLoaded) {
        audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 200 });
      }
    });
    hud.on("tutorialNext", () => {
      void ensureAudioReady();
      audio.playSfx("ui");
      scene.tutorialStep = 1;
      scene.selectedTool = "tram_station";
      hud.setSelectedTool("tram_station");
      hud.updateTutorial(1);
      const target = TUTORIAL_STEPS[1].targetTile;
      if (target) scene.focusTile(target.gx, target.gy);
      syncWindowState();
    });
    hud.on("tutorialSkip", () => {
      void ensureAudioReady();
      audio.playSfx("ui");
      scene.tutorialStep = -1;
      hud.updateTutorial(-1);
      syncWindowState();
    });
    hud.on("focusGridlock", () => {
      if (sim.gridlock.active && sim.gridlock.tiles.length > 0) {
        const jt = sim.gridlock.tiles[0];
        scene.focusTile(jt.gx, jt.gy);
        audio.playSfx("ui");
      }
    });
    hud.on("modalState", (open) => {
      scene.paused = open;
      syncWindowState();
    });
    window.addEventListener("keydown", (e) => {
      if (screen !== "playing" || hud.isAnyModalOpen()) return;
      const toolKeys = {
        "1": "tram_station",
        "2": "tram_track",
        "3": "mixed_use",
        "4": "bike_lane",
        "5": "pocket_park",
        "6": "demolish"
      };
      if (toolKeys[e.key]) {
        scene.selectedTool = toolKeys[e.key];
        hud.setSelectedTool(scene.selectedTool);
        audio.playSfx("ui");
        syncWindowState();
      } else if (e.key === "o" || e.key === "O") {
        hud.emit("overlayCycle");
      } else if (e.key === "m" || e.key === "M") {
        hud.emit("muteToggle");
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      transparent: true,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    registerAutoSave(
      () => ({
        metro15_records: {
          bestCarbon: Math.min(records.bestCarbon, sim.metrics.carbonPerCapita),
          bestLivability: Math.max(records.bestLivability, sim.metrics.livability),
          districtsCertified: records.districtsCertified
        }
      }),
      { intervalMs: 15e3 }
    );
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        carbonPerCapita: sim.metrics.carbonPerCapita,
        livability: sim.metrics.livability,
        walkshedPct: sim.metrics.walkshedPct,
        population: sim.metrics.population,
        civicPoints: sim.metrics.civicPoints,
        tutorialStep: 0,
        gridlockActive: false,
        selectedTool: "tram_station",
        overlayMode: "off",
        victoryAchieved: false,
        player: { x: 4, y: 4 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        hud.updateMetrics(sim.metrics);
        hud.updateGridlock(sim.gridlock);
        syncWindowState();
      },
      pause() {
        scene.paused = true;
      },
      resume() {
        scene.paused = false;
      },
      placeTile(gx, gy, tool) {
        return scene.handleTileTap(gx, gy, tool);
      },
      startGame: startGameplay,
      restartGame: restartDistrict
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFiT2k2Yy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc2NlbmVzL01ldHJvU2NlbmUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBNZXRyb1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWV0cm9TY2VuZSc7XG5pbXBvcnQgeyBDaXR5U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEFjdGlvblJlc3VsdCwgQ29uY2VwdElkLCBPdmVybGF5TW9kZSwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBiZXN0Q2FyYm9uOiBudW1iZXI7XG4gIGJlc3RMaXZhYmlsaXR5OiBudW1iZXI7XG4gIGRpc3RyaWN0c0NlcnRpZmllZDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgYmVzdENhcmJvbjogMTIuMCxcbiAgYmVzdExpdmFiaWxpdHk6IDM0LFxuICBkaXN0cmljdHNDZXJ0aWZpZWQ6IDAsXG59O1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBPRkwgZm9udHMgc28gY2FudmFzIGZsb2F0aW5nIHRleHQgdXNlcyBMaWxpdGFPbmVcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA2MDApKV0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBwcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udFxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IENpdHlTaW11bGF0aW9uKCk7XG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdtZXRybzE1X211dGVkJyxcbiAgfSk7XG5cbiAgbGV0IHJlY29yZHMgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRSZWNvcmRzPignbWV0cm8xNV9yZWNvcmRzJywgREVGQVVMVF9SRUNPUkRTKTtcbiAgaWYgKCFyZWNvcmRzIHx8IHR5cGVvZiByZWNvcmRzICE9PSAnb2JqZWN0Jykge1xuICAgIHJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICB9XG5cbiAgbGV0IHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBsZXQgYXVkaW9Mb2FkZWQgPSBmYWxzZTtcblxuICBjb25zdCBlbnN1cmVBdWRpb1JlYWR5ID0gYXN5bmMgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghYXVkaW9Mb2FkZWQpIHtcbiAgICAgIGF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX21ldHJvLm1wMycsXG4gICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgICAgICAgdHJhbTogJ2Fzc2V0cy9hdWRpby9zZnhfdHJhbS53YXYnLFxuICAgICAgICBkZW1vbGlzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZGVtb2xpc2gud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgICAgICAgdWk6ICdhc3NldHMvYXVkaW8vc2Z4X3VpLndhdicsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCFhdWRpby5pc011dGVkKCkpIHtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH07XG5cbiAgaHVkLnNldE11dGVkKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgTWV0cm9TY2VuZSgpO1xuXG4gIGNvbnN0IHN5bmNXaW5kb3dTdGF0ZSA9ICgpID0+IHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLnJvdW5kKCgxMiAtIHNpbS5tZXRyaWNzLmNhcmJvblBlckNhcGl0YSkgKiAxMDAgKyBzaW0ubWV0cmljcy5saXZhYmlsaXR5ICogMTApXG4gICAgKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBjYXJib25QZXJDYXBpdGE6IHNpbS5tZXRyaWNzLmNhcmJvblBlckNhcGl0YSxcbiAgICAgIGxpdmFiaWxpdHk6IHNpbS5tZXRyaWNzLmxpdmFiaWxpdHksXG4gICAgICB3YWxrc2hlZFBjdDogc2ltLm1ldHJpY3Mud2Fsa3NoZWRQY3QsXG4gICAgICBwb3B1bGF0aW9uOiBzaW0ubWV0cmljcy5wb3B1bGF0aW9uLFxuICAgICAgY2l2aWNQb2ludHM6IHNpbS5tZXRyaWNzLmNpdmljUG9pbnRzLFxuICAgICAgdHV0b3JpYWxTdGVwOiBzY2VuZS50dXRvcmlhbFN0ZXAsXG4gICAgICBncmlkbG9ja0FjdGl2ZTogc2ltLmdyaWRsb2NrLmFjdGl2ZSxcbiAgICAgIHNlbGVjdGVkVG9vbDogc2NlbmUuc2VsZWN0ZWRUb29sLFxuICAgICAgb3ZlcmxheU1vZGU6IHNjZW5lLm92ZXJsYXlNb2RlLFxuICAgICAgdmljdG9yeUFjaGlldmVkOiBzaW0udmljdG9yeUFjaGlldmVkLFxuICAgICAgcGxheWVyOiB7IHg6IDQsIHk6IDQgfSxcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IGFkdmFuY2VUdXRvcmlhbElmTWF0Y2hlZCA9IChneDogbnVtYmVyLCBneTogbnVtYmVyLCB0b29sOiBUb29sSWQpID0+IHtcbiAgICBpZiAoc2NlbmUudHV0b3JpYWxTdGVwIDwgMCB8fCBzY2VuZS50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSByZXR1cm47XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NjZW5lLnR1dG9yaWFsU3RlcF07XG4gICAgaWYgKHN0ZXAuYXV0b0FkdmFuY2VPbk5leHQpIHJldHVybjtcblxuICAgIGNvbnN0IHRvb2xNYXRjaGVzID0gQXJyYXkuaXNBcnJheShzdGVwLnJlcXVpcmVkVG9vbClcbiAgICAgID8gc3RlcC5yZXF1aXJlZFRvb2wuaW5jbHVkZXModG9vbClcbiAgICAgIDogc3RlcC5yZXF1aXJlZFRvb2wgPT09IHRvb2w7XG5cbiAgICBjb25zdCB0aWxlTWF0Y2hlcyA9XG4gICAgICAhc3RlcC50YXJnZXRUaWxlIHx8XG4gICAgICAoc3RlcC50YXJnZXRUaWxlLmd4ID09PSBneCAmJiBzdGVwLnRhcmdldFRpbGUuZ3kgPT09IGd5KSB8fFxuICAgICAgdG9vbE1hdGNoZXM7XG5cbiAgICBpZiAodG9vbE1hdGNoZXMgJiYgdGlsZU1hdGNoZXMpIHtcbiAgICAgIHNjZW5lLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgaWYgKHNjZW5lLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgICAgc2NlbmUudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICAgIHNpbS5tZXRyaWNzLmNpdmljUG9pbnRzICs9IDEwMDtcbiAgICAgICAgaHVkLnVwZGF0ZVR1dG9yaWFsKC0xKTtcbiAgICAgICAgaHVkLnRyaWdnZXJFY29TaGltbWVyKCk7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnKTtcbiAgICAgICAgaHVkLnNob3dNaWxlc3RvbmVUb2FzdCh7XG4gICAgICAgICAgaWQ6ICd0dXRfZG9uZScsXG4gICAgICAgICAgdGl0bGU6ICdVcmJhbmlzdCBSZWFkeSEnLFxuICAgICAgICAgIHJld2FyZDogMTAwLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOiAnVHV0b3JpYWwgY29tcGxldGUhIFRyYW5zZm9ybSB0aGUgZGlzdHJpY3QhJyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBuZXh0U3RlcCA9IFRVVE9SSUFMX1NURVBTW3NjZW5lLnR1dG9yaWFsU3RlcF07XG4gICAgICAgIGh1ZC51cGRhdGVUdXRvcmlhbChzY2VuZS50dXRvcmlhbFN0ZXApO1xuICAgICAgICBpZiAobmV4dFN0ZXAucmVxdWlyZWRUb29sKSB7XG4gICAgICAgICAgY29uc3QgbmV4dFRvb2wgPSBBcnJheS5pc0FycmF5KG5leHRTdGVwLnJlcXVpcmVkVG9vbClcbiAgICAgICAgICAgID8gbmV4dFN0ZXAucmVxdWlyZWRUb29sWzBdXG4gICAgICAgICAgICA6IG5leHRTdGVwLnJlcXVpcmVkVG9vbDtcbiAgICAgICAgICBzY2VuZS5zZWxlY3RlZFRvb2wgPSBuZXh0VG9vbDtcbiAgICAgICAgICBodWQuc2V0U2VsZWN0ZWRUb29sKG5leHRUb29sKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBjb25zdCBoYW5kbGVBY3Rpb24gPSAoZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgdG9vbDogVG9vbElkLCByZXN1bHQ6IEFjdGlvblJlc3VsdCkgPT4ge1xuICAgIGlmICghcmVzdWx0Lm9rKSB7XG4gICAgICBpZiAocmVzdWx0LnJlYXNvbikgaHVkLnNldFRlbXBvcmFyeUhpbnQocmVzdWx0LnJlYXNvbik7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd1aScsIHsgcmF0ZTogMC43MiB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQbGF5IGNyaXNwIGNvbnRleHQtYXBwcm9wcmlhdGUgU0ZYXG4gICAgaWYgKHRvb2wgPT09ICdkZW1vbGlzaCcpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2RlbW9saXNoJyk7XG4gICAgfSBlbHNlIGlmICh0b29sID09PSAndHJhbV9zdGF0aW9uJyB8fCB0b29sID09PSAndHJhbV90cmFjaycpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3RyYW0nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheVNmeCgncGxhY2UnKTtcbiAgICB9XG5cbiAgICAvLyBHcmVlbiBmbGFzaCBzY3JlZW4tZWRnZSBzaGltbWVyICsgY2hlZXJmdWwgY2hpbWUgd2hlbmV2ZXIgcGVyLWNhcGl0YSBjYXJib24gZHJvcHMhXG4gICAgaWYgKHJlc3VsdC5jYXJib25EZWx0YSA8PSAtMC4xNSB8fCByZXN1bHQuY2xlYXJlZEdyaWRsb2NrKSB7XG4gICAgICBodWQudHJpZ2dlckVjb1NoaW1tZXIoKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgfVxuXG4gICAgaWYgKHJlc3VsdC5uZXdNaWxlc3RvbmVzLmxlbmd0aCA+IDApIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnKTtcbiAgICAgIGh1ZC5zaG93TWlsZXN0b25lVG9hc3QocmVzdWx0Lm5ld01pbGVzdG9uZXNbMF0pO1xuICAgIH1cblxuICAgIGFkdmFuY2VUdXRvcmlhbElmTWF0Y2hlZChneCwgZ3ksIHRvb2wpO1xuXG4gICAgaWYgKHJlc3VsdC5uZXdDb25jZXB0KSB7XG4gICAgICBodWQuc2hvd0NvbmNlcHQocmVzdWx0Lm5ld0NvbmNlcHQpO1xuICAgIH1cblxuICAgIGlmIChyZXN1bHQudmljdG9yeVRyaWdnZXJlZCkge1xuICAgICAgYXVkaW8ucGxheVNmeCgnZmFuZmFyZScpO1xuICAgICAgaHVkLnRyaWdnZXJFY29TaGltbWVyKCk7XG4gICAgICBodWQuc2hvd1ZpY3Rvcnkoc2ltLm1ldHJpY3MpO1xuICAgICAgcmVjb3Jkcy5kaXN0cmljdHNDZXJ0aWZpZWQrKztcbiAgICAgIHJlY29yZHMuYmVzdENhcmJvbiA9IE1hdGgubWluKHJlY29yZHMuYmVzdENhcmJvbiwgc2ltLm1ldHJpY3MuY2FyYm9uUGVyQ2FwaXRhKTtcbiAgICAgIHJlY29yZHMuYmVzdExpdmFiaWxpdHkgPSBNYXRoLm1heChyZWNvcmRzLmJlc3RMaXZhYmlsaXR5LCBzaW0ubWV0cmljcy5saXZhYmlsaXR5KTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdtZXRybzE1X3JlY29yZHMnLCByZWNvcmRzKTtcbiAgICB9XG5cbiAgICBodWQudXBkYXRlTWV0cmljcyhzaW0ubWV0cmljcyk7XG4gICAgaHVkLnVwZGF0ZUdyaWRsb2NrKHNpbS5ncmlkbG9jayk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgc2NlbmUuY29uZmlndXJlKHNpbSwge1xuICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgIGh1ZC5zZXRSZWFkeSgpO1xuICAgICAgaHVkLnVwZGF0ZU1ldHJpY3Moc2ltLm1ldHJpY3MpO1xuICAgICAgaHVkLnNldFNlbGVjdGVkVG9vbChzY2VuZS5zZWxlY3RlZFRvb2wpO1xuICAgICAgaHVkLnNldE92ZXJsYXlNb2RlKHNjZW5lLm92ZXJsYXlNb2RlKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25BY3Rpb246IGhhbmRsZUFjdGlvbixcbiAgICBvblNpbVRpY2s6ICh0aWNrKSA9PiB7XG4gICAgICBpZiAodGljay5ncmlkbG9ja1N0YXJ0ZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgICAgaHVkLnVwZGF0ZUdyaWRsb2NrKHNpbS5ncmlkbG9jayk7XG4gICAgICB9XG4gICAgICBpZiAodGljay5uZXdDb25jZXB0KSB7XG4gICAgICAgIGh1ZC5zaG93Q29uY2VwdCh0aWNrLm5ld0NvbmNlcHQgYXMgQ29uY2VwdElkKTtcbiAgICAgIH1cbiAgICAgIGh1ZC51cGRhdGVNZXRyaWNzKHNpbS5tZXRyaWNzKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25UaWxlSG92ZXI6ICgpID0+IHtcbiAgICAgIC8vIEhvdmVyIGZlZWRiYWNrIGlzIHJlbmRlcmVkIGNyaXNwbHkgaW4gY2FudmFzXG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3Qgc3RhcnRHYW1lcGxheSA9ICgpID0+IHtcbiAgICB2b2lkIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgc2NlbmUuZ2FtZXBsYXlBY3RpdmUgPSB0cnVlO1xuICAgIHNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgIHNjZW5lLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgaHVkLnNob3dHYW1lcGxheSgpO1xuICAgIGh1ZC51cGRhdGVNZXRyaWNzKHNpbS5tZXRyaWNzKTtcbiAgICBodWQudXBkYXRlVHV0b3JpYWwoMCk7XG4gICAgaHVkLnVwZGF0ZUdyaWRsb2NrKHNpbS5ncmlkbG9jayk7XG4gICAgYXVkaW8ucGxheVNmeCgnY2hpbWUnKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBjb25zdCByZXN0YXJ0RGlzdHJpY3QgPSAoKSA9PiB7XG4gICAgc2ltLnJlc2V0KCk7XG4gICAgc2NlbmUuc2VsZWN0ZWRUb29sID0gJ3RyYW1fc3RhdGlvbic7XG4gICAgc2NlbmUub3ZlcmxheU1vZGUgPSAnb2ZmJztcbiAgICBzY2VuZS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICBzY2VuZS5nYW1lcGxheUFjdGl2ZSA9IHRydWU7XG4gICAgc2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgc2NlbmUucmVidWlsZEFsbFZpc3VhbHMoKTtcbiAgICBzY2VuZS5maXRDYW1lcmFUb0NpdHkoKTtcbiAgICBodWQuc2V0U2VsZWN0ZWRUb29sKHNjZW5lLnNlbGVjdGVkVG9vbCk7XG4gICAgaHVkLnNldE92ZXJsYXlNb2RlKHNjZW5lLm92ZXJsYXlNb2RlKTtcbiAgICBodWQudXBkYXRlVHV0b3JpYWwoLTEpO1xuICAgIGh1ZC51cGRhdGVNZXRyaWNzKHNpbS5tZXRyaWNzKTtcbiAgICBodWQudXBkYXRlR3JpZGxvY2soc2ltLmdyaWRsb2NrKTtcbiAgICBhdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9O1xuXG4gIGh1ZC5vbignc3RhcnQnLCBzdGFydEdhbWVwbGF5KTtcbiAgaHVkLm9uKCdyZXN0YXJ0JywgcmVzdGFydERpc3RyaWN0KTtcblxuICBodWQub24oJ3Rvb2xTZWxlY3QnLCAodG9vbDogVG9vbElkKSA9PiB7XG4gICAgdm9pZCBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgc2NlbmUuc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICBodWQuc2V0U2VsZWN0ZWRUb29sKHRvb2wpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIGh1ZC5vbignb3ZlcmxheUN5Y2xlJywgKCkgPT4ge1xuICAgIHZvaWQgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgIGNvbnN0IG9yZGVyOiBPdmVybGF5TW9kZVtdID0gWydvZmYnLCAnd2Fsa3NoZWQnLCAnY2FyYm9uJ107XG4gICAgY29uc3QgaWR4ID0gb3JkZXIuaW5kZXhPZihzY2VuZS5vdmVybGF5TW9kZSk7XG4gICAgc2NlbmUub3ZlcmxheU1vZGUgPSBvcmRlclsoaWR4ICsgMSkgJSBvcmRlci5sZW5ndGhdO1xuICAgIGh1ZC5zZXRPdmVybGF5TW9kZShzY2VuZS5vdmVybGF5TW9kZSk7XG4gICAgc2NlbmUuZHJhd092ZXJsYXlMYXllcigpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIGh1ZC5vbignbXV0ZVRvZ2dsZScsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBodWQuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIGlmICghbXV0ZWQgJiYgYXVkaW9Mb2FkZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDIwMCB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGh1ZC5vbigndHV0b3JpYWxOZXh0JywgKCkgPT4ge1xuICAgIHZvaWQgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgc2NlbmUudHV0b3JpYWxTdGVwID0gMTtcbiAgICBzY2VuZS5zZWxlY3RlZFRvb2wgPSAndHJhbV9zdGF0aW9uJztcbiAgICBodWQuc2V0U2VsZWN0ZWRUb29sKCd0cmFtX3N0YXRpb24nKTtcbiAgICBodWQudXBkYXRlVHV0b3JpYWwoMSk7XG4gICAgY29uc3QgdGFyZ2V0ID0gVFVUT1JJQUxfU1RFUFNbMV0udGFyZ2V0VGlsZTtcbiAgICBpZiAodGFyZ2V0KSBzY2VuZS5mb2N1c1RpbGUodGFyZ2V0Lmd4LCB0YXJnZXQuZ3kpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9KTtcblxuICBodWQub24oJ3R1dG9yaWFsU2tpcCcsICgpID0+IHtcbiAgICB2b2lkIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICBhdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgIHNjZW5lLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIGh1ZC51cGRhdGVUdXRvcmlhbCgtMSk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIGh1ZC5vbignZm9jdXNHcmlkbG9jaycsICgpID0+IHtcbiAgICBpZiAoc2ltLmdyaWRsb2NrLmFjdGl2ZSAmJiBzaW0uZ3JpZGxvY2sudGlsZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QganQgPSBzaW0uZ3JpZGxvY2sudGlsZXNbMF07XG4gICAgICBzY2VuZS5mb2N1c1RpbGUoanQuZ3gsIGp0Lmd5KTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgfVxuICB9KTtcblxuICBodWQub24oJ21vZGFsU3RhdGUnLCAob3BlbjogYm9vbGVhbikgPT4ge1xuICAgIHNjZW5lLnBhdXNlZCA9IG9wZW47XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS02IHRvb2xzLCBPIG92ZXJsYXksIE0gbXV0ZSlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBodWQuaXNBbnlNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgIGNvbnN0IHRvb2xLZXlzOiBSZWNvcmQ8c3RyaW5nLCBUb29sSWQ+ID0ge1xuICAgICAgJzEnOiAndHJhbV9zdGF0aW9uJyxcbiAgICAgICcyJzogJ3RyYW1fdHJhY2snLFxuICAgICAgJzMnOiAnbWl4ZWRfdXNlJyxcbiAgICAgICc0JzogJ2Jpa2VfbGFuZScsXG4gICAgICAnNSc6ICdwb2NrZXRfcGFyaycsXG4gICAgICAnNic6ICdkZW1vbGlzaCcsXG4gICAgfTtcbiAgICBpZiAodG9vbEtleXNbZS5rZXldKSB7XG4gICAgICBzY2VuZS5zZWxlY3RlZFRvb2wgPSB0b29sS2V5c1tlLmtleV07XG4gICAgICBodWQuc2V0U2VsZWN0ZWRUb29sKHNjZW5lLnNlbGVjdGVkVG9vbCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ28nIHx8IGUua2V5ID09PSAnTycpIHtcbiAgICAgIGh1ZC5lbWl0KCdvdmVybGF5Q3ljbGUnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgaHVkLmVtaXQoJ211dGVUb2dnbGUnKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHtcbiAgICAgIG1ldHJvMTVfcmVjb3Jkczoge1xuICAgICAgICBiZXN0Q2FyYm9uOiBNYXRoLm1pbihyZWNvcmRzLmJlc3RDYXJib24sIHNpbS5tZXRyaWNzLmNhcmJvblBlckNhcGl0YSksXG4gICAgICAgIGJlc3RMaXZhYmlsaXR5OiBNYXRoLm1heChyZWNvcmRzLmJlc3RMaXZhYmlsaXR5LCBzaW0ubWV0cmljcy5saXZhYmlsaXR5KSxcbiAgICAgICAgZGlzdHJpY3RzQ2VydGlmaWVkOiByZWNvcmRzLmRpc3RyaWN0c0NlcnRpZmllZCxcbiAgICAgIH0sXG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxNTAwMCB9XG4gICk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGNhcmJvblBlckNhcGl0YTogc2ltLm1ldHJpY3MuY2FyYm9uUGVyQ2FwaXRhLFxuICAgICAgbGl2YWJpbGl0eTogc2ltLm1ldHJpY3MubGl2YWJpbGl0eSxcbiAgICAgIHdhbGtzaGVkUGN0OiBzaW0ubWV0cmljcy53YWxrc2hlZFBjdCxcbiAgICAgIHBvcHVsYXRpb246IHNpbS5tZXRyaWNzLnBvcHVsYXRpb24sXG4gICAgICBjaXZpY1BvaW50czogc2ltLm1ldHJpY3MuY2l2aWNQb2ludHMsXG4gICAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgICBncmlkbG9ja0FjdGl2ZTogZmFsc2UsXG4gICAgICBzZWxlY3RlZFRvb2w6ICd0cmFtX3N0YXRpb24nLFxuICAgICAgb3ZlcmxheU1vZGU6ICdvZmYnLFxuICAgICAgdmljdG9yeUFjaGlldmVkOiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiA0LCB5OiA0IH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICBodWQudXBkYXRlTWV0cmljcyhzaW0ubWV0cmljcyk7XG4gICAgICBodWQudXBkYXRlR3JpZGxvY2soc2ltLmdyaWRsb2NrKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBwbGFjZVRpbGUoZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgdG9vbD86IFRvb2xJZCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmhhbmRsZVRpbGVUYXAoZ3gsIGd5LCB0b29sKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZTogc3RhcnRHYW1lcGxheSxcbiAgICByZXN0YXJ0R2FtZTogcmVzdGFydERpc3RyaWN0LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkLCBDb25jZXB0SWQsIE1pbGVzdG9uZURlZiwgVG9vbElkLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRPT0xfQ09ORklHOiBSZWNvcmQ8XG4gIFRvb2xJZCxcbiAgeyBuYW1lOiBzdHJpbmc7IGNvc3Q6IG51bWJlcjsgaGludDogc3RyaW5nOyBlbW9qaTogc3RyaW5nIH1cbj4gPSB7XG4gIHRyYW1fc3RhdGlvbjoge1xuICAgIG5hbWU6ICdUcmFtIFN0YXRpb24nLFxuICAgIGNvc3Q6IDU1LFxuICAgIGVtb2ppOiAnXHVEODNEXHVERTg5JyxcbiAgICBoaW50OiAnVHJhbSBTdGF0aW9uICg1NSBDUCk6IENyZWF0ZXMgYSAxNS1NaW51dGUgV2Fsa3NoZWQgKDMtdGlsZSByYWRpdXMpICYgYW5jaG9ycyBlbGVjdHJpYyB0cmFtcy4nLFxuICB9LFxuICB0cmFtX3RyYWNrOiB7XG4gICAgbmFtZTogJ1RyYW0gTGluZScsXG4gICAgY29zdDogMjUsXG4gICAgZW1vamk6ICdcdUQ4M0RcdURFOEInLFxuICAgIGhpbnQ6ICdUcmFtIExpbmUgKDI1IENQKTogUmVwbGFjZXMgY2FyIHJvYWRzIG9yIGVtcHR5IGxvdHMgd2l0aCBjbGVhbiBncmFzc3kgZWxlY3RyaWMgcmFpbCB0cmFja3MuJyxcbiAgfSxcbiAgbWl4ZWRfdXNlOiB7XG4gICAgbmFtZTogJ01peGVkLVVzZScsXG4gICAgY29zdDogNDUsXG4gICAgZW1vamk6ICdcdUQ4M0NcdURGRTInLFxuICAgIGhpbnQ6ICdNaXhlZC1Vc2UgSG91c2luZyAoNDUgQ1ApOiBVcGdyYWRlcyBzcHJhd2wgaG91c2VzIGludG8gbGVhZnkgYXBhcnRtZW50cyArIHNob3BzLiBCZXN0IG5lYXIgVHJhbXMgJiBQYXJrcyEnLFxuICB9LFxuICBiaWtlX2xhbmU6IHtcbiAgICBuYW1lOiAnQmlrZSBMYW5lJyxcbiAgICBjb3N0OiAyMCxcbiAgICBlbW9qaTogJ1x1RDgzRFx1REVCMicsXG4gICAgaGludDogJ0Jpa2UgTGFuZSAoMjAgQ1ApOiBVcGdyYWRlcyBjYXIgcm9hZHMgaW50byBzYWZlIGdyZWVuIGJpa2V3YXlzLiBCb29zdHMgaGVhbHRoICYgY2xlYXJzIHRyYWZmaWMgamFtcyEnLFxuICB9LFxuICBwb2NrZXRfcGFyazoge1xuICAgIG5hbWU6ICdQb2NrZXQgUGFyaycsXG4gICAgY29zdDogMzAsXG4gICAgZW1vamk6ICdcdUQ4M0NcdURGMzMnLFxuICAgIGhpbnQ6ICdQb2NrZXQgUGFyayAoMzAgQ1ApOiBBZGRzIHNoYWRlIHRyZWVzICYgYmVuY2hlcy4gQ29vbHMgbmVhcmJ5IGJsb2NrcyBhbmQgYm9vc3RzIGxpdmFiaWxpdHkhJyxcbiAgfSxcbiAgZGVtb2xpc2g6IHtcbiAgICBuYW1lOiAnQ2xlYXInLFxuICAgIGNvc3Q6IDUsXG4gICAgZW1vamk6ICdcdUQ4M0VcdURERjknLFxuICAgIGhpbnQ6ICdDbGVhciAoNSBDUCk6IENsZWFycyBhIHRpbGUgYmFjayB0byBvcGVuIGdyYXNzIChyZWZ1bmRzIDUwJSBvbiBwbGF5ZXItYnVpbHQgc3RydWN0dXJlcykuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBESVNUUklDVF9HT0FMUyA9IHtcbiAgbWF4Q2FyYm9uOiAzLjgsXG4gIG1pbkxpdmFiaWxpdHk6IDc4LFxuICBtaW5XYWxrc2hlZDogNzAsXG4gIG1pblBvcHVsYXRpb246IDM0MCxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICBiYWRnZTogJ1N0ZXAgMSAvIDQnLFxuICAgIHRleHQ6ICdMb29rIGF0IG91ciBkaXN0cmljdDogd2lkZSBjYXIgcm9hZHMgYW5kIHNwcmVhZC1vdXQgaG91c2VzIHB1c2ggY2FyYm9uIHRvIDxzdHJvbmc+MTErIHRvbnMvcGVyc29uPC9zdHJvbmc+ISBMZXRcdTIwMTlzIHRyYW5zZm9ybSBpdCBpbnRvIGEgbGVhZnkgMTUtbWludXRlIGNpdHkuJyxcbiAgICBhdXRvQWR2YW5jZU9uTmV4dDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIGJhZGdlOiAnU3RlcCAyIC8gNCcsXG4gICAgdGV4dDogJ1RhcCB0aGUgPHN0cm9uZz5nbG93aW5nIHJvYWQgdGlsZTwvc3Ryb25nPiB0byBidWlsZCB5b3VyIGZpcnN0IDxzdHJvbmc+VHJhbSBTdGF0aW9uPC9zdHJvbmc+LiBTdGF0aW9ucyBjcmVhdGUgYSAxNS1taW51dGUgd2Fsa3NoZWQgc28gZmFtaWxpZXMgY2FuIHNraXAgY2FyIHRyaXBzLicsXG4gICAgdGFyZ2V0VGlsZTogeyBneDogNCwgZ3k6IDIgfSxcbiAgICByZXF1aXJlZFRvb2w6ICd0cmFtX3N0YXRpb24nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgYmFkZ2U6ICdTdGVwIDMgLyA0JyxcbiAgICB0ZXh0OiAnR3JlYXQhIE5vdyB0YXAgdGhlIDxzdHJvbmc+Z2xvd2luZyBzcHJhd2wgaG91c2U8L3N0cm9uZz4gbmV4dCB0byB0aGUgc3RhdGlvbiB0byB1cGdyYWRlIGl0IGludG8gPHN0cm9uZz5NaXhlZC1Vc2UgSG91c2luZzwvc3Ryb25nPiB3aXRoIHJvb2Z0b3AgZ2FyZGVucyBhbmQgY2FmZXMuJyxcbiAgICB0YXJnZXRUaWxlOiB7IGd4OiAzLCBneTogMSB9LFxuICAgIHJlcXVpcmVkVG9vbDogJ21peGVkX3VzZScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBiYWRnZTogJ1N0ZXAgNCAvIDQnLFxuICAgIHRleHQ6ICdGaW5pc2ggdGhlIGJsb2NrISBQbGFjZSBhIDxzdHJvbmc+UG9ja2V0IFBhcms8L3N0cm9uZz4gb24gdGhlIGdsb3dpbmcgdGlsZSAob3IgY29udmVydCBhIHJvYWQgdG8gYSA8c3Ryb25nPkJpa2UgTGFuZTwvc3Ryb25nPikgdG8gYWRkIGNvb2xpbmcgc2hhZGUgYW5kIGJvb3N0IGhlYWx0aC4nLFxuICAgIHRhcmdldFRpbGU6IHsgZ3g6IDUsIGd5OiAxIH0sXG4gICAgcmVxdWlyZWRUb29sOiBbJ3BvY2tldF9wYXJrJywgJ2Jpa2VfbGFuZSddLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgd2Fsa3NoZWQ6IHtcbiAgICBpZDogJ3dhbGtzaGVkJyxcbiAgICB0YWc6ICdUcmFuc2l0IENvbmNlcHQnLFxuICAgIHRpdGxlOiAnMTUtTWludXRlIFdhbGtzaGVkJyxcbiAgICBib2R5OiAnQSBcIndhbGtzaGVkXCIgaXMgdGhlIGFyZWEgYXJvdW5kIGEgdHJhbnNpdCBzdGF0aW9uIG9yIG5laWdoYm9yaG9vZCBodWIgdGhhdCB5b3UgY2FuIGNvbWZvcnRhYmx5IHJlYWNoIG9uIGZvb3Qgb3IgYnkgYmlrZSBpbiAxNSBtaW51dGVzLiBUb2dnbGUgdGhlIE1hcCBPdmVybGF5IGFueXRpbWUgdG8gc2VlIHlvdXIgZ2xvd2luZyBncmVlbiB3YWxrc2hlZHMhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQ2l0aWVzIGxpa2UgUGFyaXMsIEJhcmNlbG9uYSwgYW5kIFBvcnRsYW5kIHVzZSAxNS1taW51dGUgbmVpZ2hib3Job29kIHBsYW5uaW5nIHNvIGRhaWx5IG5lZWRzXHUyMDE0c2Nob29sLCBncm9jZXJpZXMsIHBhcmtzLCBhbmQgcmFpbFx1MjAxNGFyZSBjbG9zZSBlbm91Z2ggdGhhdCBmYW1pbGllcyBkb25cdTIwMTl0IG5lZWQgYSBjYXIgZm9yIGV2ZXJ5IGVycmFuZC4nLFxuICB9LFxuICBkZW5zaXR5OiB7XG4gICAgaWQ6ICdkZW5zaXR5JyxcbiAgICB0YWc6ICdIb3VzaW5nICYgQ2xpbWF0ZScsXG4gICAgdGl0bGU6ICdUcmFuc2l0LU9yaWVudGVkIERlbnNpdHknLFxuICAgIGJvZHk6ICdJdCBzb3VuZHMgc3VycHJpc2luZywgYnV0IGNvbXBhY3QgMy10by00IHN0b3J5IG1peGVkLXVzZSBidWlsZGluZ3MgcHJvZHVjZSBGQVIgbGVzcyBjYXJib24gcGVyIHBlcnNvbiB0aGFuIHNwcmVhZC1vdXQgc3VidXJicyEgU2hhcmVkIHdhbGxzIHNhdmUgaGVhdGluZyBlbmVyZ3ksIGFuZCBsaXZpbmcgbmVhciB0cmFtcyBjdXRzIGRyaXZpbmcuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnR3JvdW5kLWZsb29yIHNob3BzIGFuZCBjYWZlcyBicmluZyBuZWlnaGJvcnMgdG9nZXRoZXIgb24gZm9vdCwgc3BhcmtpbmcgbG9jYWwgYnVzaW5lc3Nlcywgc3RyZWV0IHNhZmV0eSwgYW5kIGhpZ2hlciBjb21tdW5pdHkgY3JlYXRpdml0eS4nLFxuICB9LFxuICBzaGFkZToge1xuICAgIGlkOiAnc2hhZGUnLFxuICAgIHRhZzogJ1VyYmFuIEVjb2xvZ3knLFxuICAgIHRpdGxlOiAnVXJiYW4gU2hhZGUgJiBQb2NrZXQgUGFya3MnLFxuICAgIGJvZHk6ICdBc3BoYWx0IHJvYWRzIGFic29yYiBzdW5saWdodCBhbmQgdHJhcCBoZWF0XHUyMDE0Y2FsbGVkIHRoZSBcIlVyYmFuIEhlYXQgSXNsYW5kXCIgZWZmZWN0LiBMZWFmeSBwb2NrZXQgcGFya3MgYW5kIHN0cmVldCB0cmVlcyBjb29sIG5lYXJieSBibG9ja3MsIGNsZWFuIHRoZSBhaXIsIGFuZCBtYWtlIHdhbGtpbmcgam95ZnVsLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0V2ZW4gYSB0aW55IGNvcm5lciBwYXJrIHdpdGggc2hhZGUgdHJlZXMgYW5kIGJlbmNoZXMgY2FuIGNvb2wgYSBjaXR5IGJsb2NrIGJ5IHNldmVyYWwgZGVncmVlcyBhbmQgYm9vc3QgbmVpZ2hib3Job29kIHBoeXNpY2FsIGFuZCBtZW50YWwgaGVhbHRoLicsXG4gIH0sXG4gIGJpa2VsYW5lOiB7XG4gICAgaWQ6ICdiaWtlbGFuZScsXG4gICAgdGFnOiAnQWN0aXZlIE1vYmlsaXR5JyxcbiAgICB0aXRsZTogJ1Byb3RlY3RlZCBCaWtlIE5ldHdvcmsnLFxuICAgIGJvZHk6ICdSZXBsYWNpbmcgZXhjZXNzIGNhciBsYW5lcyB3aXRoIHByb3RlY3RlZCBncmVlbiBiaWtld2F5cyBtYWtlcyBzaG9ydCB0cmlwcyBzYWZlIGZvciBraWRzLCBzdHVkZW50cywgYW5kIHNlbmlvcnMuIE9uZSBiaWtlIGxhbmUgY2FuIG1vdmUgd2F5IG1vcmUgcGVvcGxlIHBlciBob3VyIHRoYW4gYSBjYXIgbGFuZVx1MjAxNHdpdGggemVybyBleGhhdXN0IScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1doZW4gY2l0aWVzIGJ1aWxkIGNvbm5lY3RlZCwgc2VwYXJhdGVkIGJpa2UgbGFuZXNcdTIwMTRsaWtlIGluIENvcGVuaGFnZW4gb3IgVXRyZWNodFx1MjAxNG5lYXJseSBoYWxmIG9mIGFsbCBkYWlseSBjb21tdXRlcyBzaGlmdCB0byBiaWN5Y2xlcy4nLFxuICB9LFxuICBncmlkbG9jazoge1xuICAgIGlkOiAnZ3JpZGxvY2snLFxuICAgIHRhZzogJ1RyYWZmaWMgRXZlbnQnLFxuICAgIHRpdGxlOiAnVHJhZmZpYyBHcmlkbG9jayBTdXJnZSEnLFxuICAgIGJvZHk6ICdNb3JuaW5nIHJ1c2ggaG91ciBqdXN0IGhpdCBhIGNhci1oZWF2eSBjb3JyaWRvciEgSWRsaW5nIGNhcnMgc3Bpa2UgY2FyYm9uIGVtaXNzaW9ucyBhbmQgbG93ZXIgYWlyIHF1YWxpdHkuIENvbnZlcnQgMiBqYW1tZWQgcm9hZCB0aWxlcyBpbnRvIEJpa2UgTGFuZXMgb3IgVHJhbSBMaW5lcyAob3IgcGxhY2UgYSBUcmFtIFN0YXRpb24gbmVhcmJ5KSB0byBjbGVhciB0aGUgamFtIGZhc3QhJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnV2lkZW5pbmcgY2FyIHJvYWRzIHVzdWFsbHkgaW52aXRlcyBtb3JlIGNhcnMgKFwiaW5kdWNlZCBkZW1hbmRcIikuIFJlYWwgY2l0aWVzIGJyZWFrIGdyaWRsb2NrIGJ5IGdpdmluZyBjb21tdXRlcnMgZmFzdGVyLCBjbGVhbmVyIGFsdGVybmF0aXZlcyBsaWtlIGxpZ2h0IHJhaWwgYW5kIGJpa2V3YXlzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUlMRVNUT05FUzogTWlsZXN0b25lRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3RyYW5zaXRfc3BpbmUnLFxuICAgIHRpdGxlOiAnRWxlY3RyaWMgVHJhbnNpdCBTcGluZScsXG4gICAgcmV3YXJkOiAxMTAsXG4gICAgZGVzY3JpcHRpb246ICdCdWlsZCAyKyBUcmFtIFN0YXRpb25zICYgNSsgVHJhbSBMaW5lcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xlYWZ5X2Jsb2NrcycsXG4gICAgdGl0bGU6ICdDb29sICYgQWN0aXZlIFN0cmVldHMnLFxuICAgIHJld2FyZDogMTEwLFxuICAgIGRlc2NyaXB0aW9uOiAnQnVpbGQgMysgUG9ja2V0IFBhcmtzICYgNCsgQmlrZSBMYW5lcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbXBhY3RfY29tbXVuaXR5JyxcbiAgICB0aXRsZTogJ1Rocml2aW5nIENvbXBhY3QgRGlzdHJpY3QnLFxuICAgIHJld2FyZDogMTMwLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVhY2ggMjgwKyBQb3B1bGF0aW9uIHVuZGVyIDYuNXQgQ09cdTIwODIvcGVyc29uJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgQ2l0eVNpbXVsYXRpb24sIEdSSURfU0laRSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBBY3Rpb25SZXN1bHQsIE92ZXJsYXlNb2RlLCBUaWxlRGF0YSwgVG9vbElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSVNPX1cgPSAxMjg7XG5leHBvcnQgY29uc3QgSVNPX0ggPSA2NDtcblxuaW50ZXJmYWNlIE1vdmluZ0FnZW50IHtcbiAga2luZDogJ3RyYW0nIHwgJ2NhcicgfCAnYmlrZSc7XG4gIGd4OiBudW1iZXI7XG4gIGd5OiBudW1iZXI7XG4gIHRhcmdldEd4OiBudW1iZXI7XG4gIHRhcmdldEd5OiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHBhdXNlVGltZXI6IG51bWJlcjtcbiAgc3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1ldHJvU2NlbmVDYWxsYmFja3Mge1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xuICBvbkFjdGlvbjogKGd4OiBudW1iZXIsIGd5OiBudW1iZXIsIHRvb2w6IFRvb2xJZCwgcmVzdWx0OiBBY3Rpb25SZXN1bHQpID0+IHZvaWQ7XG4gIG9uU2ltVGljazogKGluZm86IHsgaW5jb21lRWFybmVkOiBudW1iZXI7IGdyaWRsb2NrU3RhcnRlZDogYm9vbGVhbjsgbmV3Q29uY2VwdD86IHN0cmluZyB9KSA9PiB2b2lkO1xuICBvblRpbGVIb3ZlcjogKHRpbGU6IFRpbGVEYXRhIHwgbnVsbCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE1ldHJvU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogQ2l0eVNpbXVsYXRpb247XG4gIHB1YmxpYyBzZWxlY3RlZFRvb2w6IFRvb2xJZCA9ICd0cmFtX3N0YXRpb24nO1xuICBwdWJsaWMgb3ZlcmxheU1vZGU6IE92ZXJsYXlNb2RlID0gJ29mZic7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwLi4zIGFjdGl2ZSwgLTEgZG9uZVxuICBwdWJsaWMgZ2FtZXBsYXlBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzITogTWV0cm9TY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIHNsYWJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncm91bmRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWdlbnRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3ZlckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYnVpbGRpbmdTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBhZ2VudHM6IE1vdmluZ0FnZW50W10gPSBbXTtcblxuICBwcml2YXRlIGhvdmVyZWRUaWxlOiB7IGd4OiBudW1iZXI7IGd5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgcG9pbnRlck1vdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBrZXlzPzoge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuXG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ01ldHJvU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShzaW06IENpdHlTaW11bGF0aW9uLCBjYWxsYmFja3M6IE1ldHJvU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByYXdsX2hvdXNlJywgJ2Fzc2V0cy9zcHJpdGVzL3NwcmF3bF9ob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21peGVkX3VzZV8xJywgJ2Fzc2V0cy9zcHJpdGVzL21peGVkX3VzZV8xLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWl4ZWRfdXNlXzInLCAnYXNzZXRzL3Nwcml0ZXMvbWl4ZWRfdXNlXzIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmFtX3N0YXRpb24nLCAnYXNzZXRzL3Nwcml0ZXMvdHJhbV9zdGF0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG9ja2V0X3BhcmsnLCAnYXNzZXRzL3Nwcml0ZXMvcG9ja2V0X3BhcmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXZpY19odWInLCAnYXNzZXRzL3Nwcml0ZXMvY2l2aWNfaHViLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJhbV9jYXInLCAnYXNzZXRzL3Nwcml0ZXMvdHJhbV9jYXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYnVpbGRpbmdTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5hZ2VudHMgPSBbXTtcbiAgICB0aGlzLmhvdmVyZWRUaWxlID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydFggPSAwO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFggPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRZID0gMDtcbiAgICB0aGlzLnBvaW50ZXJNb3ZlZCA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wdWxzZVRpbWUgPSAwO1xuXG4gICAgLy8gTGF5ZXIgb3JkZXI6IGlzb21ldHJpYyBlYXJ0aCBzbGFiIC0+IGdyb3VuZCB0aWxlcy9yb2Fkcy9yYWlscyAtPiBvdmVybGF5IC0+IGJ1aWxkaW5ncyAmIHRyYW1zIChkZXB0aCBzb3J0ZWQpIC0+IGhvdmVyXG4gICAgdGhpcy5zbGFiR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKC0yMCk7XG4gICAgdGhpcy5ncm91bmRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYWdlbnRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDUpO1xuICAgIHRoaXMuaG92ZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNTAwKTtcblxuICAgIHRoaXMuZHJhd0lzbGFuZFNsYWIoKTtcbiAgICB0aGlzLnJlYnVpbGRBbGxWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jQWdlbnRzKCk7XG4gICAgdGhpcy5maXRDYW1lcmFUb0NpdHkoKTtcblxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5maXRDYW1lcmFUb0NpdHkoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwdWJsaWMgaXNvVG9Xb3JsZChneDogbnVtYmVyLCBneTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKGd4IC0gZ3kpICogKElTT19XIC8gMiksXG4gICAgICB5OiAoZ3ggKyBneSkgKiAoSVNPX0ggLyAyKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHdvcmxkVG9Jc28od3g6IG51bWJlciwgd3k6IG51bWJlcik6IHsgZ3g6IG51bWJlcjsgZ3k6IG51bWJlciB9IHtcbiAgICBjb25zdCBoYWxmVyA9IElTT19XIC8gMjtcbiAgICBjb25zdCBoYWxmSCA9IElTT19IIC8gMjtcbiAgICBjb25zdCBneCA9IE1hdGguZmxvb3IoKHd4IC8gaGFsZlcgKyB3eSAvIGhhbGZIKSAvIDIpO1xuICAgIGNvbnN0IGd5ID0gTWF0aC5mbG9vcigod3kgLyBoYWxmSCAtIHd4IC8gaGFsZlcpIC8gMik7XG4gICAgcmV0dXJuIHsgZ3gsIGd5IH07XG4gIH1cblxuICBwdWJsaWMgZml0Q2FtZXJhVG9DaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDaXR5IHNwYW5zIHggaW4gWy1HUklEX1NJWkUqSVNPX1cvMiwgK0dSSURfU0laRSpJU09fVy8yXSBhbmQgeSBpbiBbMCwgR1JJRF9TSVpFKklTT19IXVxuICAgIGNvbnN0IGNpdHlXID0gR1JJRF9TSVpFICogSVNPX1cgKyAxNDA7XG4gICAgY29uc3QgY2l0eUggPSBHUklEX1NJWkUgKiBJU09fSCArIDIyMDtcblxuICAgIGNvbnN0IHpvb21YID0gdyAvIGNpdHlXO1xuICAgIGNvbnN0IHpvb21ZID0gKGggLSAxNDApIC8gY2l0eUg7XG4gICAgY29uc3QgdGFyZ2V0Wm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHpvb21YLCB6b29tWSksIDAuNDIsIDEuMTUpO1xuXG4gICAgY2FtLnNldFpvb20odGFyZ2V0Wm9vbSk7XG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5pc29Ub1dvcmxkKChHUklEX1NJWkUgLSAxKSAvIDIsIChHUklEX1NJWkUgLSAxKSAvIDIpO1xuICAgIGNhbS5jZW50ZXJPbihjZW50ZXIueCwgY2VudGVyLnkgKyA4KTtcbiAgfVxuXG4gIHB1YmxpYyBmb2N1c1RpbGUoZ3g6IG51bWJlciwgZ3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3QgcG9zID0gdGhpcy5pc29Ub1dvcmxkKGd4LCBneSk7XG4gICAgY2FtLnBhbihwb3MueCwgcG9zLnksIDQyMCwgJ1NpbmUuZWFzZUluT3V0Jyk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoJ1cnKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoJ0EnKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoJ1MnKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoJ0QnKSxcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5nYW1lcGxheUFjdGl2ZSB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlck1vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmNhbVN0YXJ0WCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFg7XG4gICAgICB0aGlzLmNhbVN0YXJ0WSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmdhbWVwbGF5QWN0aXZlIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcgJiYgcG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRZO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gMTApIHtcbiAgICAgICAgICB0aGlzLnBvaW50ZXJNb3ZlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgeiA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRYIC0gZHggLyB6O1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0WSAtIGR5IC8gejtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3QgeyBneCwgZ3kgfSA9IHRoaXMud29ybGRUb0lzbyh3cC54LCB3cC55KTtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLnNpbS5nZXRUaWxlKGd4LCBneSk7XG4gICAgICBpZiAodGlsZSkge1xuICAgICAgICB0aGlzLmhvdmVyZWRUaWxlID0geyBneCwgZ3kgfTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVGlsZUhvdmVyKHRpbGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkVGlsZSA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblRpbGVIb3ZlcihudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmdhbWVwbGF5QWN0aXZlIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5wb2ludGVyTW92ZWQ7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIGlmICh3YXNEcmFnKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCB7IGd4LCBneSB9ID0gdGhpcy53b3JsZFRvSXNvKHdwLngsIHdwLnkpO1xuICAgICAgdGhpcy5oYW5kbGVUaWxlVGFwKGd4LCBneSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCd3aGVlbCcsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9vYmpzOiB1bmtub3duW10sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZ2FtZXBsYXlBY3RpdmUgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgY29uc3QgbmV4dFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChjYW0uem9vbSAtIGR5ICogMC4wMDA4LCAwLjQ1LCAxLjU1KTtcbiAgICAgIGNhbS5zZXRab29tKG5leHRab29tKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVUaWxlVGFwKGd4OiBudW1iZXIsIGd5OiBudW1iZXIsIG92ZXJyaWRlVG9vbD86IFRvb2xJZCk6IEFjdGlvblJlc3VsdCB7XG4gICAgY29uc3QgdG9vbCA9IG92ZXJyaWRlVG9vbCA/PyB0aGlzLnNlbGVjdGVkVG9vbDtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLnNpbS5hcHBseVRvb2woZ3gsIGd5LCB0b29sKTtcblxuICAgIGlmIChyZXN1bHQub2spIHtcbiAgICAgIHRoaXMucmVidWlsZEdyb3VuZEFuZE92ZXJsYXlzKCk7XG4gICAgICB0aGlzLnVwZGF0ZUJ1aWxkaW5nU3ByaXRlKGd4LCBneSwgdHJ1ZSk7XG4gICAgICB0aGlzLnN5bmNBZ2VudHMoKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0ZlZWRiYWNrKGd4LCBneSwgcmVzdWx0KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25BY3Rpb24oZ3gsIGd5LCB0b29sLCByZXN1bHQpO1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgcmVidWlsZEFsbFZpc3VhbHMoKTogdm9pZCB7XG4gICAgLy8gQ2xlYXIgZXhpc3RpbmcgYnVpbGRpbmcgc3ByaXRlc1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5idWlsZGluZ1Nwcml0ZXMudmFsdWVzKCkpIHtcbiAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5idWlsZGluZ1Nwcml0ZXMuY2xlYXIoKTtcblxuICAgIHRoaXMucmVidWlsZEdyb3VuZEFuZE92ZXJsYXlzKCk7XG5cbiAgICBmb3IgKGxldCBneSA9IDA7IGd5IDwgR1JJRF9TSVpFOyBneSsrKSB7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgR1JJRF9TSVpFOyBneCsrKSB7XG4gICAgICAgIHRoaXMudXBkYXRlQnVpbGRpbmdTcHJpdGUoZ3gsIGd5LCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY0FnZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SXNsYW5kU2xhYigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zbGFiR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdG9wID0gdGhpcy5pc29Ub1dvcmxkKDAsIDApO1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5pc29Ub1dvcmxkKEdSSURfU0laRSwgMCk7XG4gICAgY29uc3QgYm90dG9tID0gdGhpcy5pc29Ub1dvcmxkKEdSSURfU0laRSwgR1JJRF9TSVpFKTtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5pc29Ub1dvcmxkKDAsIEdSSURfU0laRSk7XG4gICAgY29uc3QgZGVwdGggPSAyNjtcblxuICAgIC8vIFNvZnQgZHJvcCBzaGFkb3cgYmVuZWF0aCB0aGUgZmxvYXRpbmcgaXNvbWV0cmljIGlzbGFuZFxuICAgIGcuZmlsbFN0eWxlKDB4MTM0MjRhLCAwLjE2KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHRvcC54LCB0b3AueSArIGRlcHRoICsgMTYpO1xuICAgIGcubGluZVRvKHJpZ2h0LnggKyAxMiwgcmlnaHQueSArIGRlcHRoICsgMTYpO1xuICAgIGcubGluZVRvKGJvdHRvbS54LCBib3R0b20ueSArIGRlcHRoICsgMjQpO1xuICAgIGcubGluZVRvKGxlZnQueCAtIDEyLCBsZWZ0LnkgKyBkZXB0aCArIDE2KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIExlZnQgY3V0YXdheSBmYWNlICh3YXJtIHNhbmRzdG9uZSlcbiAgICBnLmZpbGxTdHlsZSgweGM1YjI5OSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0LngsIGxlZnQueSk7XG4gICAgZy5saW5lVG8oYm90dG9tLngsIGJvdHRvbS55KTtcbiAgICBnLmxpbmVUbyhib3R0b20ueCwgYm90dG9tLnkgKyBkZXB0aCk7XG4gICAgZy5saW5lVG8obGVmdC54LCBsZWZ0LnkgKyBkZXB0aCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSaWdodCBjdXRhd2F5IGZhY2UgKHNsaWdodGx5IGRlZXBlciBzaGFkZWQgdGVycmFjb3R0YS1zdG9uZSlcbiAgICBnLmZpbGxTdHlsZSgweGE4OTI3OCwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhib3R0b20ueCwgYm90dG9tLnkpO1xuICAgIGcubGluZVRvKHJpZ2h0LngsIHJpZ2h0LnkpO1xuICAgIGcubGluZVRvKHJpZ2h0LngsIHJpZ2h0LnkgKyBkZXB0aCk7XG4gICAgZy5saW5lVG8oYm90dG9tLngsIGJvdHRvbS55ICsgZGVwdGgpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gVG9wIHR1cmYgYm9yZGVyXG4gICAgZy5maWxsU3R5bGUoMHg4ZWM5N2UsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odG9wLngsIHRvcC55KTtcbiAgICBnLmxpbmVUbyhyaWdodC54LCByaWdodC55KTtcbiAgICBnLmxpbmVUbyhib3R0b20ueCwgYm90dG9tLnkpO1xuICAgIGcubGluZVRvKGxlZnQueCwgbGVmdC55KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHB1YmxpYyByZWJ1aWxkR3JvdW5kQW5kT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3JvdW5kR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgZ3kgPSAwOyBneSA8IEdSSURfU0laRTsgZ3krKykge1xuICAgICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8IEdSSURfU0laRTsgZ3grKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0udGlsZXNbZ3ldW2d4XTtcbiAgICAgICAgdGhpcy5kcmF3R3JvdW5kVGlsZShnLCB0aWxlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdPdmVybGF5TGF5ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RpYW1vbmQoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBmaWxsQWxwaGE6IG51bWJlcixcbiAgICBzdHJva2VDb2xvcj86IG51bWJlcixcbiAgICBzdHJva2VBbHBoYSA9IDAuMjUsXG4gICAgaW5zZXQgPSAwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGh3ID0gSVNPX1cgLyAyIC0gaW5zZXQ7XG4gICAgY29uc3QgaGggPSBJU09fSCAvIDIgLSBpbnNldCAqIDAuNTtcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIGZpbGxBbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCwgY3kgLSBoaCk7XG4gICAgZy5saW5lVG8oY3ggKyBodywgY3kpO1xuICAgIGcubGluZVRvKGN4LCBjeSArIGhoKTtcbiAgICBnLmxpbmVUbyhjeCAtIGh3LCBjeSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICBpZiAoc3Ryb2tlQ29sb3IgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZy5saW5lU3R5bGUoMS41LCBzdHJva2VDb2xvciwgc3Ryb2tlQWxwaGEpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JvdW5kVGlsZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHRpbGU6IFRpbGVEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmlzb1RvV29ybGQodGlsZS5neCArIDAuNSwgdGlsZS5neSArIDAuNSk7XG5cbiAgICBpZiAodGlsZS50eXBlID09PSAncm9hZCcpIHtcbiAgICAgIC8vIFdpZGUgYXNwaGFsdCBjYXIgcm9hZFxuICAgICAgY29uc3QgYXNwaGFsdCA9IHRpbGUuZ3JpZGxvY2tlZCA/IDB4NmI0NzQ3IDogMHg1YzY0NmQ7XG4gICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIGFzcGhhbHQsIDEsIDB4NDU0ZDU1LCAwLjU1KTtcblxuICAgICAgLy8gRHJhdyBsYW5lIG1hcmtpbmdzIGNvbm5lY3RpbmcgdG8gbmVpZ2hib3Igcm9hZHNcbiAgICAgIGNvbnN0IGRpcnM6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgICBbMSwgMF0sXG4gICAgICAgIFstMSwgMF0sXG4gICAgICAgIFswLCAxXSxcbiAgICAgICAgWzAsIC0xXSxcbiAgICAgIF07XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHRpbGUuZ3JpZGxvY2tlZCA/IDB4ZmY3NzY2IDogMHhmNGQzNWUsIDAuODUpO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgIGNvbnN0IG5iID0gdGhpcy5zaW0uZ2V0VGlsZSh0aWxlLmd4ICsgZHgsIHRpbGUuZ3kgKyBkeSk7XG4gICAgICAgIGlmIChuYiAmJiAobmIudHlwZSA9PT0gJ3JvYWQnIHx8IG5iLnR5cGUgPT09ICdiaWtlX2xhbmUnKSkge1xuICAgICAgICAgIGNvbnN0IGVkZ2VYID0geCArIChkeCAtIGR5KSAqIChJU09fVyAvIDQpO1xuICAgICAgICAgIGNvbnN0IGVkZ2VZID0geSArIChkeCArIGR5KSAqIChJU09fSCAvIDQpO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICAgICAgZy5saW5lVG8oZWRnZVgsIGVkZ2VZKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aWxlLnR5cGUgPT09ICdiaWtlX2xhbmUnKSB7XG4gICAgICAvLyBDcmlzcCBwcm90ZWN0ZWQgZW1lcmFsZCBiaWtld2F5IHdpdGggd2FybSBzYW5kc3RvbmUgc2lkZXdhbGsgZWRnZVxuICAgICAgdGhpcy5kcmF3RGlhbW9uZChnLCB4LCB5LCAweGRmZTRkNSwgMSwgMHg5ZWIwOWIsIDAuNCk7XG4gICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIDB4MjBhODc0LCAxLCAweDE2ODA1OCwgMC42LCA4KTtcblxuICAgICAgY29uc3QgZGlyczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICAgIFsxLCAwXSxcbiAgICAgICAgWy0xLCAwXSxcbiAgICAgICAgWzAsIDFdLFxuICAgICAgICBbMCwgLTFdLFxuICAgICAgXTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhlOGZmZjUsIDAuOSk7XG4gICAgICBmb3IgKGNvbnN0IFtkeCwgZHldIG9mIGRpcnMpIHtcbiAgICAgICAgY29uc3QgbmIgPSB0aGlzLnNpbS5nZXRUaWxlKHRpbGUuZ3ggKyBkeCwgdGlsZS5neSArIGR5KTtcbiAgICAgICAgaWYgKG5iICYmIChuYi50eXBlID09PSAnYmlrZV9sYW5lJyB8fCBuYi50eXBlID09PSAncm9hZCcgfHwgbmIudHlwZSA9PT0gJ3RyYW1fc3RhdGlvbicpKSB7XG4gICAgICAgICAgY29uc3QgZWRnZVggPSB4ICsgKGR4IC0gZHkpICogKElTT19XIC8gNCk7XG4gICAgICAgICAgY29uc3QgZWRnZVkgPSB5ICsgKGR4ICsgZHkpICogKElTT19IIC8gNCk7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBnLm1vdmVUbyh4LCB5KTtcbiAgICAgICAgICBnLmxpbmVUbyhlZGdlWCwgZWRnZVkpO1xuICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRpbGUudHlwZSA9PT0gJ3RyYW1fdHJhY2snKSB7XG4gICAgICAvLyBTbGVlayBncmFzc3kgZWNvLXJhaWwgY29ycmlkb3JcbiAgICAgIHRoaXMuZHJhd0RpYW1vbmQoZywgeCwgeSwgMHg4OWNlN2UsIDEsIDB4NjJhODVhLCAwLjQ1KTtcbiAgICAgIHRoaXMuZHJhd0RpYW1vbmQoZywgeCwgeSwgMHhiOGQ5YTgsIDAuNywgdW5kZWZpbmVkLCAwLCAxMCk7XG5cbiAgICAgIGNvbnN0IGRpcnM6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgICBbMSwgMF0sXG4gICAgICAgIFstMSwgMF0sXG4gICAgICAgIFswLCAxXSxcbiAgICAgICAgWzAsIC0xXSxcbiAgICAgIF07XG4gICAgICBsZXQgaGFzQ29ubiA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgIGNvbnN0IG5iID0gdGhpcy5zaW0uZ2V0VGlsZSh0aWxlLmd4ICsgZHgsIHRpbGUuZ3kgKyBkeSk7XG4gICAgICAgIGlmIChuYiAmJiAobmIudHlwZSA9PT0gJ3RyYW1fdHJhY2snIHx8IG5iLnR5cGUgPT09ICd0cmFtX3N0YXRpb24nKSkge1xuICAgICAgICAgIGhhc0Nvbm4gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuZHJhd1JhaWxTZWdtZW50KGcsIHgsIHksIGR4LCBkeSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaGFzQ29ubikge1xuICAgICAgICAvLyBEZWZhdWx0IFNXLU5FIHJhaWxzIHNvIHN0YW5kYWxvbmUgdHJhY2sgcmVhZHMgY2xlYXJseVxuICAgICAgICB0aGlzLmRyYXdSYWlsU2VnbWVudChnLCB4LCB5LCAxLCAwKTtcbiAgICAgICAgdGhpcy5kcmF3UmFpbFNlZ21lbnQoZywgeCwgeSwgLTEsIDApO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aWxlLnR5cGUgPT09ICd0cmFtX3N0YXRpb24nIHx8IHRpbGUudHlwZSA9PT0gJ2NpdmljX2h1YicgfHwgdGlsZS50eXBlID09PSAnbWl4ZWRfdXNlJykge1xuICAgICAgLy8gQ2xlYW4gd2FybSBzdG9uZSBwbGF6YSBiYXNlXG4gICAgICBjb25zdCBwbGF6YSA9IHRpbGUuaW5XYWxrc2hlZCA/IDB4ZWVmM2UyIDogMHhlNGUwZDA7XG4gICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIHBsYXphLCAxLCAweGJkYjlhNCwgMC41KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGlsZS50eXBlID09PSAncG9ja2V0X3BhcmsnKSB7XG4gICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIDB4N2JjOTZmLCAxLCAweDVhYTY1MCwgMC40NSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRW1wdHkgb3Igc3ByYXdsIGdyYXNzIHBsb3RcbiAgICBjb25zdCBncmFzcyA9ICh0aWxlLmd4ICsgdGlsZS5neSkgJSAyID09PSAwID8gMHg5Y2Q0ODMgOiAweDkzY2M3YjtcbiAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIGdyYXNzLCAxLCAweDc3YjA2MiwgMC4zMik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWlsU2VnbWVudChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGR4OiBudW1iZXIsXG4gICAgZHk6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBlZGdlWCA9IGN4ICsgKGR4IC0gZHkpICogKElTT19XIC8gNCk7XG4gICAgY29uc3QgZWRnZVkgPSBjeSArIChkeCArIGR5KSAqIChJU09fSCAvIDQpO1xuICAgIC8vIFBlcnBlbmRpY3VsYXIgb2Zmc2V0IGZvciB0d2luIHJhaWxzXG4gICAgY29uc3QgcHggPSAtKGVkZ2VZIC0gY3kpICogMC4yMjtcbiAgICBjb25zdCBweSA9IChlZGdlWCAtIGN4KSAqIDAuMjI7XG5cbiAgICBnLmxpbmVTdHlsZSgzLjUsIDB4M2I2ZTc4LCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGN4ICsgcHgsIGN5ICsgcHkpO1xuICAgIGcubGluZVRvKGVkZ2VYICsgcHgsIGVkZ2VZICsgcHkpO1xuICAgIGcubW92ZVRvKGN4IC0gcHgsIGN5IC0gcHkpO1xuICAgIGcubGluZVRvKGVkZ2VYIC0gcHgsIGVkZ2VZIC0gcHkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5saW5lU3R5bGUoMS41LCAweGQ4ZjVmMiwgMC45KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGN4ICsgcHgsIGN5ICsgcHkpO1xuICAgIGcubGluZVRvKGVkZ2VYICsgcHgsIGVkZ2VZICsgcHkpO1xuICAgIGcubW92ZVRvKGN4IC0gcHgsIGN5IC0gcHkpO1xuICAgIGcubGluZVRvKGVkZ2VYIC0gcHgsIGVkZ2VZIC0gcHkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHVibGljIGRyYXdPdmVybGF5TGF5ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMub3ZlcmxheUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLm92ZXJsYXlNb2RlID09PSAnb2ZmJykgcmV0dXJuO1xuXG4gICAgZm9yIChsZXQgZ3kgPSAwOyBneSA8IEdSSURfU0laRTsgZ3krKykge1xuICAgICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8IEdSSURfU0laRTsgZ3grKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0udGlsZXNbZ3ldW2d4XTtcbiAgICAgICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmlzb1RvV29ybGQoZ3ggKyAwLjUsIGd5ICsgMC41KTtcblxuICAgICAgICBpZiAodGhpcy5vdmVybGF5TW9kZSA9PT0gJ3dhbGtzaGVkJykge1xuICAgICAgICAgIGlmICh0aWxlLmluV2Fsa3NoZWQpIHtcbiAgICAgICAgICAgIHRoaXMuZHJhd0RpYW1vbmQoZywgeCwgeSwgMHgxNmQ2OTIsIDAuMzQsIDB4MGVhNjcyLCAwLjc1LCAyKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5kcmF3RGlhbW9uZChnLCB4LCB5LCAweDI2Mzg0MCwgMC4xNCwgdW5kZWZpbmVkLCAwLCAyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5vdmVybGF5TW9kZSA9PT0gJ2NhcmJvbicpIHtcbiAgICAgICAgICBjb25zdCBoID0gdGlsZS5jYXJib25IZWF0O1xuICAgICAgICAgIGNvbnN0IGNvbG9yID0gaCA+IDAuNjUgPyAweGU4NGQzZCA6IGggPiAwLjMyID8gMHhmMmE5M2IgOiAweDFmYzQ3YztcbiAgICAgICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIGNvbG9yLCAwLjQyLCBjb2xvciwgMC43NSwgMik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJ1aWxkaW5nU3ByaXRlKGd4OiBudW1iZXIsIGd5OiBudW1iZXIsIGFuaW1hdGVQb3A6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBgJHtneH0sJHtneX1gO1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5idWlsZGluZ1Nwcml0ZXMuZ2V0KGtleSk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBleGlzdGluZy5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJ1aWxkaW5nU3ByaXRlcy5kZWxldGUoa2V5KTtcbiAgICB9XG5cbiAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0udGlsZXNbZ3ldW2d4XTtcbiAgICBsZXQgdGV4S2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgc2NhbGUgPSAwLjUyO1xuICAgIGxldCB5T2Zmc2V0ID0gMTg7XG5cbiAgICBpZiAodGlsZS50eXBlID09PSAnc3ByYXdsJykge1xuICAgICAgdGV4S2V5ID0gJ3NwcmF3bF9ob3VzZSc7XG4gICAgICBzY2FsZSA9IDAuNDg7XG4gICAgICB5T2Zmc2V0ID0gMjg7XG4gICAgfSBlbHNlIGlmICh0aWxlLnR5cGUgPT09ICdtaXhlZF91c2UnKSB7XG4gICAgICB0ZXhLZXkgPSB0aWxlLnZhcmlhbnQgPT09IDAgPyAnbWl4ZWRfdXNlXzEnIDogJ21peGVkX3VzZV8yJztcbiAgICAgIHNjYWxlID0gMC41MDtcbiAgICAgIHlPZmZzZXQgPSAyMjtcbiAgICB9IGVsc2UgaWYgKHRpbGUudHlwZSA9PT0gJ3RyYW1fc3RhdGlvbicpIHtcbiAgICAgIHRleEtleSA9ICd0cmFtX3N0YXRpb24nO1xuICAgICAgc2NhbGUgPSAwLjQ4O1xuICAgICAgeU9mZnNldCA9IDI2O1xuICAgIH0gZWxzZSBpZiAodGlsZS50eXBlID09PSAncG9ja2V0X3BhcmsnKSB7XG4gICAgICB0ZXhLZXkgPSAncG9ja2V0X3BhcmsnO1xuICAgICAgc2NhbGUgPSAwLjQ5O1xuICAgICAgeU9mZnNldCA9IDI4O1xuICAgIH0gZWxzZSBpZiAodGlsZS50eXBlID09PSAnY2l2aWNfaHViJykge1xuICAgICAgdGV4S2V5ID0gJ2NpdmljX2h1Yic7XG4gICAgICBzY2FsZSA9IDAuNTQ7XG4gICAgICB5T2Zmc2V0ID0gMjg7XG4gICAgfVxuXG4gICAgaWYgKCF0ZXhLZXkpIHJldHVybjtcblxuICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5pc29Ub1dvcmxkKGd4ICsgMC41LCBneSArIDAuNSk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSArIHlPZmZzZXQsIHRleEtleSk7XG4gICAgc3ByaXRlLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAvLyBTdHJpY3QgaXNvbWV0cmljIHBhaW50ZXIncyBkZXB0aCBvcmRlclxuICAgIHNwcml0ZS5zZXREZXB0aCgxMCArIChneCArIGd5KSAqIDEwICsgKGd4ICogMC4wMSkpO1xuXG4gICAgaWYgKGFuaW1hdGVQb3ApIHtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZShzY2FsZSAqIDAuNjUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3ByaXRlLFxuICAgICAgICBzY2FsZVg6IHNjYWxlLFxuICAgICAgICBzY2FsZVk6IHNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnVpbGRpbmdTcHJpdGVzLnNldChrZXksIHNwcml0ZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNBZ2VudHMoKTogdm9pZCB7XG4gICAgLy8gRGVzdHJveSBvbGQgdHJhbSBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBhZyBvZiB0aGlzLmFnZW50cykge1xuICAgICAgaWYgKGFnLnNwcml0ZSkgYWcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5hZ2VudHMgPSBbXTtcblxuICAgIC8vIDEuIFNwYXduIGVsZWN0cmljIHRyYW1zIG9uIGNvbm5lY3RlZCB0cmFtIGNvcnJpZG9yc1xuICAgIGNvbnN0IHRyYW5zaXRUaWxlcyA9IHRoaXMuc2ltLmdldFRyYW5zaXRUaWxlcygpO1xuICAgIGlmICh0cmFuc2l0VGlsZXMubGVuZ3RoID49IDIpIHtcbiAgICAgIGNvbnN0IGRlc2lyZWRUcmFtcyA9IE1hdGgubWluKDQsIE1hdGgubWF4KDEsIE1hdGguZmxvb3IodHJhbnNpdFRpbGVzLmxlbmd0aCAvIDMpKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRlc2lyZWRUcmFtczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0ID0gdHJhbnNpdFRpbGVzWyhpICogMykgJSB0cmFuc2l0VGlsZXMubGVuZ3RoXTtcbiAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMucGlja05laWdoYm9yKHN0YXJ0Lmd4LCBzdGFydC5neSwgWyd0cmFtX3RyYWNrJywgJ3RyYW1fc3RhdGlvbiddKSA/PyBzdGFydDtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5pc29Ub1dvcmxkKHN0YXJ0Lmd4ICsgMC41LCBzdGFydC5neSArIDAuNSk7XG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UocG9zLngsIHBvcy55ICsgOCwgJ3RyYW1fY2FyJyk7XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDAuODUpO1xuICAgICAgICBzcC5zZXRTY2FsZSgwLjI4KTtcbiAgICAgICAgc3Auc2V0RGVwdGgoMjUgKyAoc3RhcnQuZ3ggKyBzdGFydC5neSkgKiAxMCk7XG4gICAgICAgIHRoaXMuYWdlbnRzLnB1c2goe1xuICAgICAgICAgIGtpbmQ6ICd0cmFtJyxcbiAgICAgICAgICBneDogc3RhcnQuZ3gsXG4gICAgICAgICAgZ3k6IHN0YXJ0Lmd5LFxuICAgICAgICAgIHRhcmdldEd4OiBuZXh0Lmd4LFxuICAgICAgICAgIHRhcmdldEd5OiBuZXh0Lmd5LFxuICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgIHNwZWVkOiAwLjc1LFxuICAgICAgICAgIGNvbG9yOiAweDBmOWQ4YyxcbiAgICAgICAgICBwYXVzZVRpbWVyOiAwLFxuICAgICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFNwYXduIHRpbnkgY3ljbGlzdHMgb24gYmlrZSBsYW5lc1xuICAgIGNvbnN0IGJpa2VUaWxlcyA9IHRoaXMuc2ltLmdldFRpbGVzT2ZUeXBlKCdiaWtlX2xhbmUnKTtcbiAgICBjb25zdCBkZXNpcmVkQmlrZXMgPSBNYXRoLm1pbigxMCwgYmlrZVRpbGVzLmxlbmd0aCAqIDIpO1xuICAgIGNvbnN0IGJpa2VDb2xvcnMgPSBbMHgxZmMxOWEsIDB4ZjJhOTNiLCAweGU4Njg0YSwgMHgzYjgyZjZdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGVzaXJlZEJpa2VzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gYmlrZVRpbGVzW2kgJSBiaWtlVGlsZXMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnBpY2tOZWlnaGJvcihzdGFydC5neCwgc3RhcnQuZ3ksIFsnYmlrZV9sYW5lJywgJ3JvYWQnXSkgPz8gc3RhcnQ7XG4gICAgICB0aGlzLmFnZW50cy5wdXNoKHtcbiAgICAgICAga2luZDogJ2Jpa2UnLFxuICAgICAgICBneDogc3RhcnQuZ3gsXG4gICAgICAgIGd5OiBzdGFydC5neSxcbiAgICAgICAgdGFyZ2V0R3g6IG5leHQuZ3gsXG4gICAgICAgIHRhcmdldEd5OiBuZXh0Lmd5LFxuICAgICAgICBwcm9ncmVzczogKGkgKiAwLjM3KSAlIDEsXG4gICAgICAgIHNwZWVkOiAwLjYyLFxuICAgICAgICBjb2xvcjogYmlrZUNvbG9yc1tpICUgYmlrZUNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBwYXVzZVRpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gU3Bhd24gY2FycyBvbiByZW1haW5pbmcgY2FyIHJvYWRzIChmZXdlciBjYXJzIGFzIHJvYWRzIHNocmluayEpXG4gICAgY29uc3Qgcm9hZFRpbGVzID0gdGhpcy5zaW0uZ2V0VGlsZXNPZlR5cGUoJ3JvYWQnKTtcbiAgICBjb25zdCBkZXNpcmVkQ2FycyA9IE1hdGgubWluKDE0LCBNYXRoLmZsb29yKHJvYWRUaWxlcy5sZW5ndGggKiAwLjUpKTtcbiAgICBjb25zdCBjYXJDb2xvcnMgPSBbMHhkOTQzNDMsIDB4ZTA3YTVmLCAweDVjNmI3MywgMHhmMmNjOGYsIDB4NDU3YjlkXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRlc2lyZWRDYXJzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gcm9hZFRpbGVzWyhpICogMikgJSByb2FkVGlsZXMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnBpY2tOZWlnaGJvcihzdGFydC5neCwgc3RhcnQuZ3ksIFsncm9hZCddKSA/PyBzdGFydDtcbiAgICAgIHRoaXMuYWdlbnRzLnB1c2goe1xuICAgICAgICBraW5kOiAnY2FyJyxcbiAgICAgICAgZ3g6IHN0YXJ0Lmd4LFxuICAgICAgICBneTogc3RhcnQuZ3ksXG4gICAgICAgIHRhcmdldEd4OiBuZXh0Lmd4LFxuICAgICAgICB0YXJnZXRHeTogbmV4dC5neSxcbiAgICAgICAgcHJvZ3Jlc3M6IChpICogMC4yOSkgJSAxLFxuICAgICAgICBzcGVlZDogMC40MixcbiAgICAgICAgY29sb3I6IGNhckNvbG9yc1tpICUgY2FyQ29sb3JzLmxlbmd0aF0sXG4gICAgICAgIHBhdXNlVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tOZWlnaGJvcihcbiAgICBneDogbnVtYmVyLFxuICAgIGd5OiBudW1iZXIsXG4gICAgYWxsb3dlZDogc3RyaW5nW10sXG4gICAgYXZvaWRHeCA9IC0xLFxuICAgIGF2b2lkR3kgPSAtMVxuICApOiBUaWxlRGF0YSB8IG51bGwge1xuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBbMSwgMF0sXG4gICAgICBbLTEsIDBdLFxuICAgICAgWzAsIDFdLFxuICAgICAgWzAsIC0xXSxcbiAgICBdO1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IFtkeCwgZHldIG9mIGRpcnMpIHtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5zaW0uZ2V0VGlsZShneCArIGR4LCBneSArIGR5KTtcbiAgICAgIGlmIChuYiAmJiBhbGxvd2VkLmluY2x1ZGVzKG5iLnR5cGUpKSB7XG4gICAgICAgIGNhbmRpZGF0ZXMucHVzaChuYik7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgZm9yd2FyZCA9IGNhbmRpZGF0ZXMuZmlsdGVyKChjKSA9PiAhKGMuZ3ggPT09IGF2b2lkR3ggJiYgYy5neSA9PT0gYXZvaWRHeSkpO1xuICAgIGNvbnN0IHBvb2wgPSBmb3J3YXJkLmxlbmd0aCA+IDAgPyBmb3J3YXJkIDogY2FuZGlkYXRlcztcbiAgICByZXR1cm4gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nRmVlZGJhY2soZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgcmVzdWx0OiBBY3Rpb25SZXN1bHQpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuaXNvVG9Xb3JsZChneCArIDAuNSwgZ3kgKyAwLjUpO1xuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgaWYgKHJlc3VsdC5jbGVhcmVkR3JpZGxvY2spIHtcbiAgICAgIGxpbmVzLnB1c2goJ0pBTSBDTEVBUkVEISArODAgQ1AnKTtcbiAgICB9XG4gICAgaWYgKHJlc3VsdC5jYXJib25EZWx0YSA8IC0wLjA1KSB7XG4gICAgICBsaW5lcy5wdXNoKGAke3Jlc3VsdC5jYXJib25EZWx0YS50b0ZpeGVkKDEpfXQgQ09cdTIwODJgKTtcbiAgICB9XG4gICAgaWYgKHJlc3VsdC5saXZhYmlsaXR5RGVsdGEgPiAwKSB7XG4gICAgICBsaW5lcy5wdXNoKGArJHtyZXN1bHQubGl2YWJpbGl0eURlbHRhfSBMaXZhYmlsaXR5YCk7XG4gICAgfVxuICAgIGlmIChyZXN1bHQucG9wRGVsdGEgPiAwKSB7XG4gICAgICBsaW5lcy5wdXNoKGArJHtyZXN1bHQucG9wRGVsdGF9IFBvcGApO1xuICAgIH1cbiAgICBpZiAobGluZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICBsaW5lcy5wdXNoKCdVcGRhdGVkIScpO1xuICAgIH1cblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkLnRleHQoeCwgeSAtIDM0LCBsaW5lcy5qb2luKCcgICcpLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNlY2ZmZjcnLFxuICAgICAgc3Ryb2tlOiAnIzBiNWQ0YycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSk7XG4gICAgdHh0LnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdHh0LnNldERlcHRoKDYwMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDkyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTQ1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgLy8gU3RlcCBjaXR5IHNpbXVsYXRpb24gd2hlbiBhY3RpdmVseSBwbGF5aW5nIChub3QgcGF1c2VkIG9uIHRpdGxlIG9yIG1vZGFsKVxuICAgIGlmICh0aGlzLmdhbWVwbGF5QWN0aXZlICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgY29uc3QgYWxsb3dHcmlkbG9jayA9IHRoaXMudHV0b3JpYWxTdGVwIDwgMDtcbiAgICAgIGNvbnN0IHRpY2sgPSB0aGlzLnNpbS5zdGVwKGR0LCBhbGxvd0dyaWRsb2NrKTtcbiAgICAgIGlmICh0aWNrLmluY29tZUVhcm5lZCA+IDAgfHwgdGljay5ncmlkbG9ja1N0YXJ0ZWQgfHwgdGljay5uZXdDb25jZXB0KSB7XG4gICAgICAgIGlmICh0aWNrLmdyaWRsb2NrU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMucmVidWlsZEdyb3VuZEFuZE92ZXJsYXlzKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2ltVGljayh0aWNrKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW5pbWF0ZWQgdHJhbXMsIGN5Y2xpc3RzLCBhbmQgY2FycyAoYWxpdmUgZXZlbiBvbiB0aXRsZSBzY3JlZW4hKVxuICAgIHRoaXMudXBkYXRlQWdlbnRzKGR0KTtcbiAgICB0aGlzLmRyYXdEeW5hbWljSGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBZ2VudHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFnZW50R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBhZyBvZiB0aGlzLmFnZW50cykge1xuICAgICAgY29uc3QgY3VyVGlsZSA9IHRoaXMuc2ltLmdldFRpbGUoYWcuZ3gsIGFnLmd5KTtcbiAgICAgIGNvbnN0IGlzU3R1Y2sgPSBhZy5raW5kID09PSAnY2FyJyAmJiBjdXJUaWxlPy5ncmlkbG9ja2VkO1xuXG4gICAgICBpZiAoYWcucGF1c2VUaW1lciA+IDApIHtcbiAgICAgICAgYWcucGF1c2VUaW1lciAtPSBkdDtcbiAgICAgIH0gZWxzZSBpZiAoIWlzU3R1Y2spIHtcbiAgICAgICAgYWcucHJvZ3Jlc3MgKz0gYWcuc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKGFnLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBhZy5wcm9ncmVzcyAtPSAxO1xuICAgICAgICAgIGNvbnN0IHByZXZHeCA9IGFnLmd4O1xuICAgICAgICAgIGNvbnN0IHByZXZHeSA9IGFnLmd5O1xuICAgICAgICAgIGFnLmd4ID0gYWcudGFyZ2V0R3g7XG4gICAgICAgICAgYWcuZ3kgPSBhZy50YXJnZXRHeTtcblxuICAgICAgICAgIGNvbnN0IGFsbG93ZWQgPVxuICAgICAgICAgICAgYWcua2luZCA9PT0gJ3RyYW0nXG4gICAgICAgICAgICAgID8gWyd0cmFtX3RyYWNrJywgJ3RyYW1fc3RhdGlvbiddXG4gICAgICAgICAgICAgIDogYWcua2luZCA9PT0gJ2Jpa2UnXG4gICAgICAgICAgICAgID8gWydiaWtlX2xhbmUnLCAncm9hZCddXG4gICAgICAgICAgICAgIDogWydyb2FkJ107XG4gICAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMucGlja05laWdoYm9yKGFnLmd4LCBhZy5neSwgYWxsb3dlZCwgcHJldkd4LCBwcmV2R3kpO1xuICAgICAgICAgIGlmIChuZXh0KSB7XG4gICAgICAgICAgICBhZy50YXJnZXRHeCA9IG5leHQuZ3g7XG4gICAgICAgICAgICBhZy50YXJnZXRHeSA9IG5leHQuZ3k7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChhZy5raW5kID09PSAndHJhbScgJiYgdGhpcy5zaW0uZ2V0VGlsZShhZy5neCwgYWcuZ3kpPy50eXBlID09PSAndHJhbV9zdGF0aW9uJykge1xuICAgICAgICAgICAgYWcucGF1c2VUaW1lciA9IDAuNztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgZnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoYWcuZ3gsIGFnLnRhcmdldEd4LCBhZy5wcm9ncmVzcykgKyAwLjU7XG4gICAgICBjb25zdCBmeSA9IFBoYXNlci5NYXRoLkxpbmVhcihhZy5neSwgYWcudGFyZ2V0R3ksIGFnLnByb2dyZXNzKSArIDAuNTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuaXNvVG9Xb3JsZChmeCwgZnkpO1xuXG4gICAgICBpZiAoYWcua2luZCA9PT0gJ3RyYW0nICYmIGFnLnNwcml0ZSkge1xuICAgICAgICBhZy5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgOCk7XG4gICAgICAgIGFnLnNwcml0ZS5zZXREZXB0aCgyMCArIChmeCArIGZ5KSAqIDEwKTtcbiAgICAgICAgLy8gRmxpcCB0cmFtIGhvcml6b250YWxseSB3aGVuIHRyYXZlbGluZyBzb3V0aC13ZXN0IG9yIG5vcnRoLXdlc3RcbiAgICAgICAgY29uc3QgZHhTY3JlZW4gPSBhZy50YXJnZXRHeCAtIGFnLmd4IC0gKGFnLnRhcmdldEd5IC0gYWcuZ3kpO1xuICAgICAgICBpZiAoZHhTY3JlZW4gIT09IDApIHtcbiAgICAgICAgICBhZy5zcHJpdGUuc2V0RmxpcFgoZHhTY3JlZW4gPCAwKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhZy5raW5kID09PSAnY2FyJykge1xuICAgICAgICAvLyBTdHlsaXplZCBpc29tZXRyaWMgY29tcGFjdCBjYXJcbiAgICAgICAgY29uc3Qgd29iYmxlID0gaXNTdHVjayA/IE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogMTYgKyBhZy5neCkgKiAxLjIgOiAwO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDFlMmIzMCwgMC4zNSk7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UocG9zLngsIHBvcy55ICsgMywgMTgsIDkpO1xuICAgICAgICBnLmZpbGxTdHlsZShhZy5jb2xvciwgMSk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBvcy54IC0gOCwgcG9zLnkgLSA2ICsgd29iYmxlLCAxNiwgOSwgMyk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZGZmNmZmLCAwLjkpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChwb3MueCAtIDQsIHBvcy55IC0gNSArIHdvYmJsZSwgOCwgNCwgMik7XG5cbiAgICAgICAgaWYgKGlzU3R1Y2spIHtcbiAgICAgICAgICAvLyBSZWQgYnJha2UgbGlnaHQgKyBleGhhdXN0IHB1ZmZcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmM2IzMCwgMC45KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocG9zLnggLSA3LCBwb3MueSAtIDEsIDIuNSk7XG4gICAgICAgICAgY29uc3QgcHVmZlkgPSBwb3MueSAtIDEyIC0gKCh0aGlzLnB1bHNlVGltZSAqIDE4ICsgYWcuZ3ggKiA1KSAlIDE0KTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDZlNzM3NywgMC41NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54ICsgNiwgcHVmZlksIDMuNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYWcua2luZCA9PT0gJ2Jpa2UnKSB7XG4gICAgICAgIC8vIFRpbnkgY3ljbGlzdCB3aXRoIGNvbG9yZnVsIGhlbG1ldFxuICAgICAgICBnLmZpbGxTdHlsZSgweDE2NGEzOCwgMC4zNSk7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UocG9zLngsIHBvcy55ICsgMiwgMTAsIDUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDFlMzUzZCwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHBvcy54IC0gNCwgcG9zLnkpO1xuICAgICAgICBnLmxpbmVUbyhwb3MueCArIDQsIHBvcy55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKGFnLmNvbG9yLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSAtIDYsIDMuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY0hpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaG92ZXJHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNS41KTtcblxuICAgIC8vIDEuIEdyaWRsb2NrIHB1bHNpbmcgcmVkIGFsZXJ0cyBvbiBqYW1tZWQgcm9hZCB0aWxlc1xuICAgIGlmICh0aGlzLnNpbS5ncmlkbG9jay5hY3RpdmUpIHtcbiAgICAgIGZvciAoY29uc3QganQgb2YgdGhpcy5zaW0uZ3JpZGxvY2sudGlsZXMpIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2ltLmdldFRpbGUoanQuZ3gsIGp0Lmd5KTtcbiAgICAgICAgaWYgKCF0aWxlIHx8ICF0aWxlLmdyaWRsb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuaXNvVG9Xb3JsZChqdC5neCArIDAuNSwganQuZ3kgKyAwLjUpO1xuICAgICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIDB4ZmYzYjMwLCAwLjE0ICsgcHVsc2UgKiAwLjE4LCAweGZmNWE0ZSwgMC45LCAzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBUdXRvcmlhbCB0YXJnZXQgdGlsZSBiZWFjb25cbiAgICBpZiAodGhpcy5nYW1lcGxheUFjdGl2ZSAmJiB0aGlzLnR1dG9yaWFsU3RlcCA+PSAwICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgICAgaWYgKHN0ZXAudGFyZ2V0VGlsZSkge1xuICAgICAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuaXNvVG9Xb3JsZChzdGVwLnRhcmdldFRpbGUuZ3ggKyAwLjUsIHN0ZXAudGFyZ2V0VGlsZS5neSArIDAuNSk7XG4gICAgICAgIHRoaXMuZHJhd0RpYW1vbmQoZywgeCwgeSwgMHgyNmYwYjIsIDAuMjIgKyBwdWxzZSAqIDAuMjIsIDB4ZmZmZmZmLCAwLjk1LCAyKTtcblxuICAgICAgICAvLyBCb3VuY2luZyBwb2ludGVyIGFycm93IGFib3ZlIHRhcmdldCB0aWxlXG4gICAgICAgIGNvbnN0IGFycm93WSA9IHkgLSA1NCAtIHB1bHNlICogMTA7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MTNjOTk1LCAxKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZmZmZiwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHgsIGFycm93WSArIDE4KTtcbiAgICAgICAgZy5saW5lVG8oeCAtIDExLCBhcnJvd1kpO1xuICAgICAgICBnLmxpbmVUbyh4ICsgMTEsIGFycm93WSk7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gSG92ZXJlZCB0aWxlIHNlbGVjdGlvbiBjdXJzb3JcbiAgICBpZiAodGhpcy5nYW1lcGxheUFjdGl2ZSAmJiAhdGhpcy5wYXVzZWQgJiYgdGhpcy5ob3ZlcmVkVGlsZSkge1xuICAgICAgY29uc3QgeyBneCwgZ3kgfSA9IHRoaXMuaG92ZXJlZFRpbGU7XG4gICAgICBjb25zdCBjaGVjayA9IHRoaXMuc2ltLmNhbkFwcGx5VG9vbChneCwgZ3ksIHRoaXMuc2VsZWN0ZWRUb29sKTtcbiAgICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5pc29Ub1dvcmxkKGd4ICsgMC41LCBneSArIDAuNSk7XG4gICAgICBjb25zdCBjb2wgPSBjaGVjay5vayA/IDB4MWVlM2E0IDogMHhmZjZiNTc7XG4gICAgICB0aGlzLmRyYXdEaWFtb25kKGcsIHgsIHksIGNvbCwgMC4yMiwgY29sLCAwLjk1LCAxKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcblxuICAgIC8vIEtleWJvYXJkIGNhbWVyYSBwYW5uaW5nXG4gICAgaWYgKHRoaXMuZ2FtZXBsYXlBY3RpdmUgJiYgIXRoaXMucGF1c2VkICYmIHRoaXMua2V5cykge1xuICAgICAgY29uc3QgcGFuU3BlZWQgPSAzODAgLyB0aGlzLmNhbWVyYXMubWFpbi56b29tO1xuICAgICAgaWYgKHRoaXMua2V5cy5hLmlzRG93biB8fCB0aGlzLmtleXMubGVmdC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggLT0gcGFuU3BlZWQgKiBkdDtcbiAgICAgIGlmICh0aGlzLmtleXMuZC5pc0Rvd24gfHwgdGhpcy5rZXlzLnJpZ2h0LmlzRG93bikgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCArPSBwYW5TcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMua2V5cy53LmlzRG93biB8fCB0aGlzLmtleXMudXAuaXNEb3duKSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZIC09IHBhblNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5rZXlzLnMuaXNEb3duIHx8IHRoaXMua2V5cy5kb3duLmlzRG93bikgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSArPSBwYW5TcGVlZCAqIGR0O1xuICAgIH1cblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRElTVFJJQ1RfR09BTFMsIE1JTEVTVE9ORVMsIFRPT0xfQ09ORklHIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBBY3Rpb25SZXN1bHQsXG4gIENpdHlNZXRyaWNzLFxuICBDb25jZXB0SWQsXG4gIEdyaWRsb2NrRXZlbnQsXG4gIE1pbGVzdG9uZURlZixcbiAgVGlsZURhdGEsXG4gIFRpbGVUeXBlLFxuICBUb29sSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9TSVpFID0gOTtcblxuZXhwb3J0IGNsYXNzIENpdHlTaW11bGF0aW9uIHtcbiAgcHVibGljIHRpbGVzOiBUaWxlRGF0YVtdW10gPSBbXTtcbiAgcHVibGljIG1ldHJpY3M6IENpdHlNZXRyaWNzO1xuICBwdWJsaWMgZ3JpZGxvY2s6IEdyaWRsb2NrRXZlbnQ7XG4gIHB1YmxpYyBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHVibGljIHVubG9ja2VkTWlsZXN0b25lcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwdWJsaWMgdmljdG9yeUFjaGlldmVkID0gZmFsc2U7XG4gIHB1YmxpYyBlbGFwc2VkVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBpbmNvbWVUaW1lciA9IDA7XG4gIHByaXZhdGUgZ3JpZGxvY2tDb29sZG93biA9IDI2O1xuICBwcml2YXRlIG5leHRWYXJpYW50ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBjYXJib25QZXJDYXBpdGE6IDExLjgsXG4gICAgICBsaXZhYmlsaXR5OiAzNCxcbiAgICAgIGhlYWx0aDogMzQsXG4gICAgICBjcmVhdGl2aXR5OiAzNCxcbiAgICAgIHBvcHVsYXRpb246IDEyMCxcbiAgICAgIHdhbGtzaGVkUGN0OiAxNCxcbiAgICAgIGNpdmljUG9pbnRzOiAyNjAsXG4gICAgICBpbmNvbWVQZXJDeWNsZTogMTgsXG4gICAgICB0cmFtQ291bnQ6IDAsXG4gICAgICBzcHJhd2xDb3VudDogMCxcbiAgICAgIHJvYWRDb3VudDogMCxcbiAgICAgIGdyaWRsb2NrQ291bnQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLmdyaWRsb2NrID0ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIHRpbGVzOiBbXSxcbiAgICAgIHRvdGFsVGlsZXM6IDAsXG4gICAgICBjbGVhcmVkQ291bnQ6IDAsXG4gICAgICByZXF1aXJlZENsZWFyczogMixcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLnJlc2V0KCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoKTogdm9pZCB7XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy51bmxvY2tlZE1pbGVzdG9uZXMuY2xlYXIoKTtcbiAgICB0aGlzLnZpY3RvcnlBY2hpZXZlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuICAgIHRoaXMuaW5jb21lVGltZXIgPSAwO1xuICAgIHRoaXMuZ3JpZGxvY2tDb29sZG93biA9IDI0O1xuICAgIHRoaXMubmV4dFZhcmlhbnQgPSAwO1xuICAgIHRoaXMuZ3JpZGxvY2sgPSB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgdGlsZXM6IFtdLFxuICAgICAgdG90YWxUaWxlczogMCxcbiAgICAgIGNsZWFyZWRDb3VudDogMCxcbiAgICAgIHJlcXVpcmVkQ2xlYXJzOiAyLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICB9O1xuXG4gICAgLy8gQnVpbGQgaW5pdGlhbCA5eDkgY29uZ2VzdGVkIGNhci1kZXBlbmRlbnQgc3VidXJiYW4gc3ByYXdsIGdyaWRcbiAgICBmb3IgKGxldCBneSA9IDA7IGd5IDwgR1JJRF9TSVpFOyBneSsrKSB7XG4gICAgICBjb25zdCByb3c6IFRpbGVEYXRhW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGd4ID0gMDsgZ3ggPCBHUklEX1NJWkU7IGd4KyspIHtcbiAgICAgICAgbGV0IHR5cGU6IFRpbGVUeXBlID0gJ3NwcmF3bCc7XG5cbiAgICAgICAgaWYgKGd4ID09PSA0ICYmIGd5ID09PSA0KSB7XG4gICAgICAgICAgdHlwZSA9ICdjaXZpY19odWInO1xuICAgICAgICB9IGVsc2UgaWYgKGd5ID09PSAyIHx8IGd5ID09PSA2IHx8IGd4ID09PSAyIHx8IGd4ID09PSA2KSB7XG4gICAgICAgICAgLy8gV2lkZSBjYXItZGVwZW5kZW50IGFydGVyaWFsIHJvYWQgZ3JpZFxuICAgICAgICAgIHR5cGUgPSAncm9hZCc7XG4gICAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgICAgKGd4ID09PSA0ICYmIGd5ID09PSAzKSB8fFxuICAgICAgICAgIChneCA9PT0gNCAmJiBneSA9PT0gNSkgfHxcbiAgICAgICAgICAoZ3ggPT09IDMgJiYgZ3kgPT09IDQpIHx8XG4gICAgICAgICAgKGd4ID09PSA1ICYmIGd5ID09PSA0KVxuICAgICAgICApIHtcbiAgICAgICAgICAvLyBTbWFsbCBpbm5lciBkcml2ZXdheXMvbG90cyBhcm91bmQgdGhlIGNpdmljIGh1YlxuICAgICAgICAgIHR5cGUgPSBneCA9PT0gNCAmJiBneSA9PT0gNSA/ICdlbXB0eScgOiAnc3ByYXdsJztcbiAgICAgICAgfSBlbHNlIGlmICgoZ3ggPT09IDAgJiYgZ3kgPT09IDApIHx8IChneCA9PT0gOCAmJiBneSA9PT0gOCkgfHwgKGd4ID09PSAwICYmIGd5ID09PSA4KSkge1xuICAgICAgICAgIHR5cGUgPSAnZW1wdHknO1xuICAgICAgICB9XG5cbiAgICAgICAgcm93LnB1c2goe1xuICAgICAgICAgIGd4LFxuICAgICAgICAgIGd5LFxuICAgICAgICAgIHR5cGUsXG4gICAgICAgICAgdmFyaWFudDogKGd4ICsgZ3kpICUgMixcbiAgICAgICAgICBpbldhbGtzaGVkOiBmYWxzZSxcbiAgICAgICAgICBuZWFyUGFyazogZmFsc2UsXG4gICAgICAgICAgbmVhckJpa2U6IGZhbHNlLFxuICAgICAgICAgIGNhcmJvbkhlYXQ6IDAuNyxcbiAgICAgICAgICBncmlkbG9ja2VkOiBmYWxzZSxcbiAgICAgICAgICBwbGFjZWRBdDogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRpbGVzLnB1c2gocm93KTtcbiAgICB9XG5cbiAgICB0aGlzLm1ldHJpY3MuY2l2aWNQb2ludHMgPSAyNjA7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlsZShneDogbnVtYmVyLCBneTogbnVtYmVyKTogVGlsZURhdGEgfCBudWxsIHtcbiAgICBpZiAoZ3ggPCAwIHx8IGd5IDwgMCB8fCBneCA+PSBHUklEX1NJWkUgfHwgZ3kgPj0gR1JJRF9TSVpFKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy50aWxlc1tneV1bZ3hdO1xuICB9XG5cbiAgcHVibGljIGNhbkFwcGx5VG9vbChneDogbnVtYmVyLCBneTogbnVtYmVyLCB0b29sOiBUb29sSWQpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShneCwgZ3kpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdPdXRzaWRlIGNpdHkgZGlzdHJpY3QuJyB9O1xuICAgIGlmICh0aWxlLnR5cGUgPT09ICdjaXZpY19odWInKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1RoZSBDaXZpYyBMaWJyYXJ5IEh1YiBpcyBhIHByb3RlY3RlZCBsYW5kbWFyayEnIH07XG4gICAgfVxuXG4gICAgY29uc3QgY29zdCA9IFRPT0xfQ09ORklHW3Rvb2xdLmNvc3Q7XG4gICAgaWYgKHRoaXMubWV0cmljcy5jaXZpY1BvaW50cyA8IGNvc3QpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgTmVlZCAke2Nvc3R9IENpdmljIFBvaW50cyAoZWFybmVkIGF1dG9tYXRpY2FsbHkgZXZlcnkgNXMhKS5gIH07XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdkZW1vbGlzaCcpIHtcbiAgICAgIGlmICh0aWxlLnR5cGUgPT09ICdlbXB0eScpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVGlsZSBpcyBhbHJlYWR5IG9wZW4gZ3Jhc3MuJyB9O1xuICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICB9XG5cbiAgICBpZiAodGlsZS50eXBlID09PSB0b29sKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogYEFscmVhZHkgYSAke1RPT0xfQ09ORklHW3Rvb2xdLm5hbWV9IWAgfTtcbiAgICB9XG5cbiAgICAvLyBGcmllbmRseSBkaXJlY3QtdXBncmFkZSBydWxlcyBzbyBLLTEyIHBsYXllcnMgZG9uJ3QgaGF2ZSB0byBkZW1vbGlzaCBmaXJzdDpcbiAgICAvLyAtIFRyYW0gU3RhdGlvbiAmIFRyYW0gTGluZSBjYW4gZ28gb24gcm9hZCwgZW1wdHksIGJpa2VfbGFuZSwgc3ByYXdsLCBvciB0cmFtX3RyYWNrXG4gICAgLy8gLSBCaWtlIExhbmUgY2FuIGdvIG9uIHJvYWQsIGVtcHR5LCBvciBzcHJhd2xcbiAgICAvLyAtIE1peGVkLVVzZSAmIFBvY2tldCBQYXJrIGNhbiBnbyBvbiBzcHJhd2wsIGVtcHR5LCBvciByb2FkXG4gICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVRvb2woZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgdG9vbDogVG9vbElkKTogQWN0aW9uUmVzdWx0IHtcbiAgICBjb25zdCBjaGVjayA9IHRoaXMuY2FuQXBwbHlUb29sKGd4LCBneSwgdG9vbCk7XG4gICAgaWYgKCFjaGVjay5vaykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICByZWFzb246IGNoZWNrLnJlYXNvbixcbiAgICAgICAgY29zdDogMCxcbiAgICAgICAgY2FyYm9uRGVsdGE6IDAsXG4gICAgICAgIGxpdmFiaWxpdHlEZWx0YTogMCxcbiAgICAgICAgcG9wRGVsdGE6IDAsXG4gICAgICAgIGNsZWFyZWRHcmlkbG9jazogZmFsc2UsXG4gICAgICAgIG5ld01pbGVzdG9uZXM6IFtdLFxuICAgICAgICB2aWN0b3J5VHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXNbZ3ldW2d4XTtcbiAgICBjb25zdCBwcmV2VHlwZSA9IHRpbGUudHlwZTtcbiAgICBjb25zdCBwcmV2Q2FyYm9uID0gdGhpcy5tZXRyaWNzLmNhcmJvblBlckNhcGl0YTtcbiAgICBjb25zdCBwcmV2TGl2YWJpbGl0eSA9IHRoaXMubWV0cmljcy5saXZhYmlsaXR5O1xuICAgIGNvbnN0IHByZXZQb3AgPSB0aGlzLm1ldHJpY3MucG9wdWxhdGlvbjtcblxuICAgIGNvbnN0IGNvc3QgPSBUT09MX0NPTkZJR1t0b29sXS5jb3N0O1xuICAgIHRoaXMubWV0cmljcy5jaXZpY1BvaW50cyAtPSBjb3N0O1xuXG4gICAgLy8gNTAlIHJlZnVuZCB3aGVuIGNsZWFyaW5nIGEgcGxheWVyLWJ1aWx0IGdyZWVuIHN0cnVjdHVyZVxuICAgIGlmICh0b29sID09PSAnZGVtb2xpc2gnKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHByZXZUeXBlID09PSAndHJhbV9zdGF0aW9uJyB8fFxuICAgICAgICBwcmV2VHlwZSA9PT0gJ3RyYW1fdHJhY2snIHx8XG4gICAgICAgIHByZXZUeXBlID09PSAnbWl4ZWRfdXNlJyB8fFxuICAgICAgICBwcmV2VHlwZSA9PT0gJ2Jpa2VfbGFuZScgfHxcbiAgICAgICAgcHJldlR5cGUgPT09ICdwb2NrZXRfcGFyaydcbiAgICAgICkge1xuICAgICAgICB0aGlzLm1ldHJpY3MuY2l2aWNQb2ludHMgKz0gTWF0aC5yb3VuZChUT09MX0NPTkZJR1twcmV2VHlwZV0uY29zdCAqIDAuNSk7XG4gICAgICB9XG4gICAgICB0aWxlLnR5cGUgPSAnZW1wdHknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aWxlLnR5cGUgPSB0b29sO1xuICAgICAgaWYgKHRvb2wgPT09ICdtaXhlZF91c2UnKSB7XG4gICAgICAgIHRpbGUudmFyaWFudCA9IHRoaXMubmV4dFZhcmlhbnQgJSAyO1xuICAgICAgICB0aGlzLm5leHRWYXJpYW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHRpbGUucGxhY2VkQXQgPSB0aGlzLmVsYXBzZWRUaW1lO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhpcyBhY3Rpb24gY2xlYXJzIGFuIGFjdGl2ZSBUcmFmZmljIEdyaWRsb2NrXG4gICAgbGV0IGNsZWFyZWRHcmlkbG9jayA9IGZhbHNlO1xuICAgIGlmICh0aGlzLmdyaWRsb2NrLmFjdGl2ZSkge1xuICAgICAgY29uc3Qgd2FzSmFtbWVkID0gdGlsZS5ncmlkbG9ja2VkO1xuICAgICAgaWYgKFxuICAgICAgICB3YXNKYW1tZWQgJiZcbiAgICAgICAgKHRvb2wgPT09ICdiaWtlX2xhbmUnIHx8XG4gICAgICAgICAgdG9vbCA9PT0gJ3RyYW1fdHJhY2snIHx8XG4gICAgICAgICAgdG9vbCA9PT0gJ3RyYW1fc3RhdGlvbicgfHxcbiAgICAgICAgICB0b29sID09PSAncG9ja2V0X3BhcmsnKVxuICAgICAgKSB7XG4gICAgICAgIHRpbGUuZ3JpZGxvY2tlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmdyaWRsb2NrLmNsZWFyZWRDb3VudCsrO1xuICAgICAgfSBlbHNlIGlmICh0b29sID09PSAndHJhbV9zdGF0aW9uJykge1xuICAgICAgICAvLyBBIG5lYXJieSBUcmFtIFN0YXRpb24gd2l0aGluIDIgdGlsZXMgaW1tZWRpYXRlbHkgcmVsaWV2ZXMgdGhlIGNvcnJpZG9yIVxuICAgICAgICBjb25zdCBuZWFySmFtID0gdGhpcy5ncmlkbG9jay50aWxlcy5zb21lKFxuICAgICAgICAgIChqdCkgPT4gTWF0aC5hYnMoanQuZ3ggLSBneCkgKyBNYXRoLmFicyhqdC5neSAtIGd5KSA8PSAyXG4gICAgICAgICk7XG4gICAgICAgIGlmIChuZWFySmFtKSB7XG4gICAgICAgICAgdGhpcy5ncmlkbG9jay5jbGVhcmVkQ291bnQgPSB0aGlzLmdyaWRsb2NrLnJlcXVpcmVkQ2xlYXJzO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmdyaWRsb2NrLmNsZWFyZWRDb3VudCA+PSB0aGlzLmdyaWRsb2NrLnJlcXVpcmVkQ2xlYXJzKSB7XG4gICAgICAgIHRoaXMucmVzb2x2ZUdyaWRsb2NrKCk7XG4gICAgICAgIGNsZWFyZWRHcmlkbG9jayA9IHRydWU7XG4gICAgICAgIHRoaXMubWV0cmljcy5jaXZpY1BvaW50cyArPSA4MDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIC8vIENoZWNrIGZpcnN0LXRpbWUgZWR1Y2F0aW9uYWwgY29uY2VwdHNcbiAgICBsZXQgbmV3Q29uY2VwdDogQ29uY2VwdElkIHwgdW5kZWZpbmVkO1xuICAgIGlmICh0b29sID09PSAndHJhbV9zdGF0aW9uJyAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCd3YWxrc2hlZCcpKSB7XG4gICAgICBuZXdDb25jZXB0ID0gJ3dhbGtzaGVkJztcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCgnd2Fsa3NoZWQnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdtaXhlZF91c2UnICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2RlbnNpdHknKSkge1xuICAgICAgbmV3Q29uY2VwdCA9ICdkZW5zaXR5JztcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCgnZGVuc2l0eScpO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3BvY2tldF9wYXJrJyAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdzaGFkZScpKSB7XG4gICAgICBuZXdDb25jZXB0ID0gJ3NoYWRlJztcbiAgICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZCgnc2hhZGUnKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdiaWtlX2xhbmUnICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2Jpa2VsYW5lJykpIHtcbiAgICAgIG5ld0NvbmNlcHQgPSAnYmlrZWxhbmUnO1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKCdiaWtlbGFuZScpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIG1pbGVzdG9uZXNcbiAgICBjb25zdCBuZXdNaWxlc3RvbmVzID0gdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcblxuICAgIC8vIENoZWNrIHZpY3RvcnkgY29uZGl0aW9uXG4gICAgbGV0IHZpY3RvcnlUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICBpZiAoXG4gICAgICAhdGhpcy52aWN0b3J5QWNoaWV2ZWQgJiZcbiAgICAgIHRoaXMubWV0cmljcy5jYXJib25QZXJDYXBpdGEgPD0gRElTVFJJQ1RfR09BTFMubWF4Q2FyYm9uICYmXG4gICAgICB0aGlzLm1ldHJpY3MubGl2YWJpbGl0eSA+PSBESVNUUklDVF9HT0FMUy5taW5MaXZhYmlsaXR5ICYmXG4gICAgICB0aGlzLm1ldHJpY3Mud2Fsa3NoZWRQY3QgPj0gRElTVFJJQ1RfR09BTFMubWluV2Fsa3NoZWQgJiZcbiAgICAgIHRoaXMubWV0cmljcy5wb3B1bGF0aW9uID49IERJU1RSSUNUX0dPQUxTLm1pblBvcHVsYXRpb25cbiAgICApIHtcbiAgICAgIHRoaXMudmljdG9yeUFjaGlldmVkID0gdHJ1ZTtcbiAgICAgIHZpY3RvcnlUcmlnZ2VyZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBvazogdHJ1ZSxcbiAgICAgIGNvc3QsXG4gICAgICBjYXJib25EZWx0YTogTnVtYmVyKCh0aGlzLm1ldHJpY3MuY2FyYm9uUGVyQ2FwaXRhIC0gcHJldkNhcmJvbikudG9GaXhlZCgyKSksXG4gICAgICBsaXZhYmlsaXR5RGVsdGE6IE1hdGgucm91bmQodGhpcy5tZXRyaWNzLmxpdmFiaWxpdHkgLSBwcmV2TGl2YWJpbGl0eSksXG4gICAgICBwb3BEZWx0YTogTWF0aC5yb3VuZCh0aGlzLm1ldHJpY3MucG9wdWxhdGlvbiAtIHByZXZQb3ApLFxuICAgICAgY2xlYXJlZEdyaWRsb2NrLFxuICAgICAgbmV3Q29uY2VwdCxcbiAgICAgIG5ld01pbGVzdG9uZXMsXG4gICAgICB2aWN0b3J5VHJpZ2dlcmVkLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RlcChcbiAgICBkdDogbnVtYmVyLFxuICAgIGFsbG93R3JpZGxvY2s6IGJvb2xlYW5cbiAgKTogeyBpbmNvbWVFYXJuZWQ6IG51bWJlcjsgZ3JpZGxvY2tTdGFydGVkOiBib29sZWFuOyBuZXdDb25jZXB0PzogQ29uY2VwdElkIH0ge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG4gICAgbGV0IGluY29tZUVhcm5lZCA9IDA7XG4gICAgbGV0IGdyaWRsb2NrU3RhcnRlZCA9IGZhbHNlO1xuICAgIGxldCBuZXdDb25jZXB0OiBDb25jZXB0SWQgfCB1bmRlZmluZWQ7XG5cbiAgICAvLyBDaXZpYyBQb2ludHMgaW5jb21lIGV2ZXJ5IDUgc2Vjb25kc1xuICAgIHRoaXMuaW5jb21lVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuaW5jb21lVGltZXIgPj0gNS4wKSB7XG4gICAgICB0aGlzLmluY29tZVRpbWVyIC09IDUuMDtcbiAgICAgIGluY29tZUVhcm5lZCA9IHRoaXMubWV0cmljcy5pbmNvbWVQZXJDeWNsZTtcbiAgICAgIHRoaXMubWV0cmljcy5jaXZpY1BvaW50cyArPSBpbmNvbWVFYXJuZWQ7XG4gICAgfVxuXG4gICAgLy8gVHJhZmZpYyBHcmlkbG9jayBzdXJnZSB0aW1lciAob25seSBhZnRlciB0dXRvcmlhbCAmIHdoZW4gY29uZ2VzdGVkIHJvYWRzIGV4aXN0KVxuICAgIGlmIChhbGxvd0dyaWRsb2NrKSB7XG4gICAgICBpZiAodGhpcy5ncmlkbG9jay5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5ncmlkbG9jay5lbGFwc2VkICs9IGR0O1xuICAgICAgICAvLyBBdXRvLWNsZWFyIGlmIHNvbWVob3cgYWxsIGphbW1lZCByb2FkIHRpbGVzIHdlcmUgZGVtb2xpc2hlZFxuICAgICAgICBjb25zdCByZW1haW5pbmcgPSB0aGlzLmdyaWRsb2NrLnRpbGVzLmZpbHRlcigocHQpID0+IHtcbiAgICAgICAgICBjb25zdCB0ID0gdGhpcy5nZXRUaWxlKHB0Lmd4LCBwdC5neSk7XG4gICAgICAgICAgcmV0dXJuIHQgJiYgdC50eXBlID09PSAncm9hZCcgJiYgdC5ncmlkbG9ja2VkO1xuICAgICAgICB9KTtcbiAgICAgICAgaWYgKHJlbWFpbmluZy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICB0aGlzLnJlc29sdmVHcmlkbG9jaygpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmdyaWRsb2NrQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmdyaWRsb2NrQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIGlmICh0aGlzLm1ldHJpY3Mucm9hZENvdW50ID49IDgpIHtcbiAgICAgICAgICAgIGdyaWRsb2NrU3RhcnRlZCA9IHRoaXMudHJpZ2dlckdyaWRsb2NrKCk7XG4gICAgICAgICAgICBpZiAoZ3JpZGxvY2tTdGFydGVkICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2dyaWRsb2NrJykpIHtcbiAgICAgICAgICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKCdncmlkbG9jaycpO1xuICAgICAgICAgICAgICBuZXdDb25jZXB0ID0gJ2dyaWRsb2NrJztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5ncmlkbG9ja0Nvb2xkb3duID0gMzQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4geyBpbmNvbWVFYXJuZWQsIGdyaWRsb2NrU3RhcnRlZCwgbmV3Q29uY2VwdCB9O1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHcmlkbG9jaygpOiBib29sZWFuIHtcbiAgICAvLyBGaW5kIGEgY29ycmlkb3Igb2YgMy00IGNvbm5lY3RlZCByb2FkIHRpbGVzXG4gICAgY29uc3Qgcm9hZFRpbGVzOiBUaWxlRGF0YVtdID0gW107XG4gICAgZm9yIChsZXQgZ3kgPSAwOyBneSA8IEdSSURfU0laRTsgZ3krKykge1xuICAgICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8IEdSSURfU0laRTsgZ3grKykge1xuICAgICAgICBpZiAodGhpcy50aWxlc1tneV1bZ3hdLnR5cGUgPT09ICdyb2FkJykge1xuICAgICAgICAgIHJvYWRUaWxlcy5wdXNoKHRoaXMudGlsZXNbZ3ldW2d4XSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHJvYWRUaWxlcy5sZW5ndGggPCAzKSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBQcmVmZXIgcm9hZHMgTk9UIGluIGEgdHJhbSBzdGF0aW9uIHdhbGtzaGVkXG4gICAgY29uc3QgcHJlZmVycmVkID0gcm9hZFRpbGVzLmZpbHRlcigodCkgPT4gIXQuaW5XYWxrc2hlZCk7XG4gICAgY29uc3Qgc2VlZCA9IHByZWZlcnJlZC5sZW5ndGggPiAwID8gcHJlZmVycmVkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHByZWZlcnJlZC5sZW5ndGgpXSA6IHJvYWRUaWxlc1swXTtcblxuICAgIGNvbnN0IGNsdXN0ZXI6IFRpbGVEYXRhW10gPSBbc2VlZF07XG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNsdXN0ZXIubGVuZ3RoICYmIGNsdXN0ZXIubGVuZ3RoIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBjdXIgPSBjbHVzdGVyW2ldO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgIGNvbnN0IG5iID0gdGhpcy5nZXRUaWxlKGN1ci5neCArIGR4LCBjdXIuZ3kgKyBkeSk7XG4gICAgICAgIGlmIChuYiAmJiBuYi50eXBlID09PSAncm9hZCcgJiYgIWNsdXN0ZXIuaW5jbHVkZXMobmIpKSB7XG4gICAgICAgICAgY2x1c3Rlci5wdXNoKG5iKTtcbiAgICAgICAgICBpZiAoY2x1c3Rlci5sZW5ndGggPj0gNCkgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHQgb2YgY2x1c3Rlcikge1xuICAgICAgdC5ncmlkbG9ja2VkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLmdyaWRsb2NrID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgdGlsZXM6IGNsdXN0ZXIubWFwKCh0KSA9PiAoeyBneDogdC5neCwgZ3k6IHQuZ3kgfSkpLFxuICAgICAgdG90YWxUaWxlczogY2x1c3Rlci5sZW5ndGgsXG4gICAgICBjbGVhcmVkQ291bnQ6IDAsXG4gICAgICByZXF1aXJlZENsZWFyczogTWF0aC5taW4oMiwgY2x1c3Rlci5sZW5ndGgpLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVHcmlkbG9jaygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBneSA9IDA7IGd5IDwgR1JJRF9TSVpFOyBneSsrKSB7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgR1JJRF9TSVpFOyBneCsrKSB7XG4gICAgICAgIHRoaXMudGlsZXNbZ3ldW2d4XS5ncmlkbG9ja2VkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZ3JpZGxvY2suYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ncmlkbG9jay50aWxlcyA9IFtdO1xuICAgIHRoaXMuZ3JpZGxvY2tDb29sZG93biA9IDM2O1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZU1ldHJpY3MoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdGlvbnM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBjb25zdCBwYXJrczogVGlsZURhdGFbXSA9IFtdO1xuICAgIGNvbnN0IGJpa2VzOiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3QgaHViczogVGlsZURhdGFbXSA9IFtdO1xuXG4gICAgbGV0IHRyYW1UcmFja0NvdW50ID0gMDtcbiAgICBsZXQgc3ByYXdsQ291bnQgPSAwO1xuICAgIGxldCBtaXhlZENvdW50ID0gMDtcbiAgICBsZXQgcm9hZENvdW50ID0gMDtcbiAgICBsZXQgZ3JpZGxvY2tDb3VudCA9IDA7XG5cbiAgICBmb3IgKGxldCBneSA9IDA7IGd5IDwgR1JJRF9TSVpFOyBneSsrKSB7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgR1JJRF9TSVpFOyBneCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRpbGVzW2d5XVtneF07XG4gICAgICAgIHQuaW5XYWxrc2hlZCA9IGZhbHNlO1xuICAgICAgICB0Lm5lYXJQYXJrID0gZmFsc2U7XG4gICAgICAgIHQubmVhckJpa2UgPSBmYWxzZTtcbiAgICAgICAgaWYgKHQudHlwZSA9PT0gJ3RyYW1fc3RhdGlvbicpIHN0YXRpb25zLnB1c2godCk7XG4gICAgICAgIGVsc2UgaWYgKHQudHlwZSA9PT0gJ3BvY2tldF9wYXJrJykgcGFya3MucHVzaCh0KTtcbiAgICAgICAgZWxzZSBpZiAodC50eXBlID09PSAnYmlrZV9sYW5lJykgYmlrZXMucHVzaCh0KTtcbiAgICAgICAgZWxzZSBpZiAodC50eXBlID09PSAnY2l2aWNfaHViJykgaHVicy5wdXNoKHQpO1xuICAgICAgICBlbHNlIGlmICh0LnR5cGUgPT09ICd0cmFtX3RyYWNrJykgdHJhbVRyYWNrQ291bnQrKztcbiAgICAgICAgZWxzZSBpZiAodC50eXBlID09PSAnc3ByYXdsJykgc3ByYXdsQ291bnQrKztcbiAgICAgICAgZWxzZSBpZiAodC50eXBlID09PSAnbWl4ZWRfdXNlJykgbWl4ZWRDb3VudCsrO1xuICAgICAgICBlbHNlIGlmICh0LnR5cGUgPT09ICdyb2FkJykgcm9hZENvdW50Kys7XG5cbiAgICAgICAgaWYgKHQuZ3JpZGxvY2tlZCkgZ3JpZGxvY2tDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbXB1dGUgMTUtTWludXRlIFdhbGtzaGVkIChyYWRpdXMgMyBhcm91bmQgVHJhbSBTdGF0aW9ucywgcmFkaXVzIDEgYXJvdW5kIENpdmljIEh1YilcbiAgICBsZXQgcmVzaWRlbnRpYWxUaWxlcyA9IDA7XG4gICAgbGV0IHJlc2lkZW50aWFsSW5XYWxrc2hlZCA9IDA7XG4gICAgbGV0IHRvdGFsUG9wID0gMjA7IC8vIENpdmljIEh1YiBiYXNlIHN0YWZmL3Zpc2l0b3JzXG4gICAgbGV0IHRvdGFsQ2FyYm9uID0gNjA7IC8vIEJhc2UgbXVuaWNpcGFsIGZvb3RwcmludFxuICAgIGxldCBoZWFsdGhQdHMgPSAzMjtcbiAgICBsZXQgY3JlYXRpdml0eVB0cyA9IDM0O1xuXG4gICAgZm9yIChsZXQgZ3kgPSAwOyBneSA8IEdSSURfU0laRTsgZ3krKykge1xuICAgICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8IEdSSURfU0laRTsgZ3grKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy50aWxlc1tneV1bZ3hdO1xuXG4gICAgICAgIGNvbnN0IG5lYXJTdGF0aW9uID0gc3RhdGlvbnMuc29tZSgocykgPT4gTWF0aC5hYnMocy5neCAtIGd4KSArIE1hdGguYWJzKHMuZ3kgLSBneSkgPD0gMyk7XG4gICAgICAgIGNvbnN0IG5lYXJIdWIgPSBodWJzLnNvbWUoKGgpID0+IE1hdGguYWJzKGguZ3ggLSBneCkgKyBNYXRoLmFicyhoLmd5IC0gZ3kpIDw9IDEpO1xuICAgICAgICB0LmluV2Fsa3NoZWQgPSBuZWFyU3RhdGlvbiB8fCBuZWFySHViO1xuICAgICAgICB0Lm5lYXJQYXJrID0gcGFya3Muc29tZSgocCkgPT4gTWF0aC5hYnMocC5neCAtIGd4KSArIE1hdGguYWJzKHAuZ3kgLSBneSkgPD0gMik7XG4gICAgICAgIHQubmVhckJpa2UgPSBiaWtlcy5zb21lKChiKSA9PiBNYXRoLmFicyhiLmd4IC0gZ3gpICsgTWF0aC5hYnMoYi5neSAtIGd5KSA8PSAyKTtcblxuICAgICAgICBpZiAodC50eXBlID09PSAnc3ByYXdsJykge1xuICAgICAgICAgIHJlc2lkZW50aWFsVGlsZXMrKztcbiAgICAgICAgICBpZiAodC5pbldhbGtzaGVkKSByZXNpZGVudGlhbEluV2Fsa3NoZWQrKztcbiAgICAgICAgICBjb25zdCBwb3AgPSA0O1xuICAgICAgICAgIHRvdGFsUG9wICs9IHBvcDtcbiAgICAgICAgICAvLyBDYXItZGVwZW5kZW50IHNwcmF3bCBlbWl0cyB2ZXJ5IGhpZ2ggY2FyYm9uIHBlciBwZXJzb25cbiAgICAgICAgICBsZXQgcGVyUGVyc29uID0gMTIuMjtcbiAgICAgICAgICBpZiAodC5pbldhbGtzaGVkKSBwZXJQZXJzb24gLT0gMy4wO1xuICAgICAgICAgIGlmICh0Lm5lYXJCaWtlKSBwZXJQZXJzb24gLT0gMS4yO1xuICAgICAgICAgIHRvdGFsQ2FyYm9uICs9IHBvcCAqIHBlclBlcnNvbjtcbiAgICAgICAgICB0LmNhcmJvbkhlYXQgPSBNYXRoLm1pbigxLCBwZXJQZXJzb24gLyAxMi41KTtcbiAgICAgICAgfSBlbHNlIGlmICh0LnR5cGUgPT09ICdtaXhlZF91c2UnKSB7XG4gICAgICAgICAgcmVzaWRlbnRpYWxUaWxlcysrO1xuICAgICAgICAgIGlmICh0LmluV2Fsa3NoZWQpIHJlc2lkZW50aWFsSW5XYWxrc2hlZCsrO1xuICAgICAgICAgIGNvbnN0IHBvcCA9IHQuaW5XYWxrc2hlZCA/IDM4IDogMjY7XG4gICAgICAgICAgdG90YWxQb3AgKz0gcG9wO1xuICAgICAgICAgIC8vIENvbXBhY3QgbWl4ZWQtdXNlIGRyYW1hdGljYWxseSBsb3dlcnMgcGVyLWNhcGl0YSBlbWlzc2lvbnMhXG4gICAgICAgICAgbGV0IHBlclBlcnNvbiA9IDQuMjtcbiAgICAgICAgICBpZiAodC5pbldhbGtzaGVkKSBwZXJQZXJzb24gLT0gMS43O1xuICAgICAgICAgIGlmICh0Lm5lYXJCaWtlKSBwZXJQZXJzb24gLT0gMC43O1xuICAgICAgICAgIGlmICh0Lm5lYXJQYXJrKSBwZXJQZXJzb24gLT0gMC40O1xuICAgICAgICAgIHBlclBlcnNvbiA9IE1hdGgubWF4KDEuMSwgcGVyUGVyc29uKTtcbiAgICAgICAgICB0b3RhbENhcmJvbiArPSBwb3AgKiBwZXJQZXJzb247XG5cbiAgICAgICAgICBjcmVhdGl2aXR5UHRzICs9IHQuaW5XYWxrc2hlZCA/IDQuMiA6IDIuNTtcbiAgICAgICAgICBoZWFsdGhQdHMgKz0gdC5uZWFyUGFyayA/IDIuNCA6IDAuODtcbiAgICAgICAgICB0LmNhcmJvbkhlYXQgPSBNYXRoLm1pbigxLCBwZXJQZXJzb24gLyAxMi41KTtcbiAgICAgICAgfSBlbHNlIGlmICh0LnR5cGUgPT09ICdyb2FkJykge1xuICAgICAgICAgIHRvdGFsQ2FyYm9uICs9IHQuZ3JpZGxvY2tlZCA/IDM0IDogMTE7XG4gICAgICAgICAgaGVhbHRoUHRzIC09IHQuZ3JpZGxvY2tlZCA/IDEuOCA6IDAuMzU7XG4gICAgICAgICAgdC5jYXJib25IZWF0ID0gdC5ncmlkbG9ja2VkID8gMS4wIDogMC43MjtcbiAgICAgICAgfSBlbHNlIGlmICh0LnR5cGUgPT09ICdiaWtlX2xhbmUnKSB7XG4gICAgICAgICAgaGVhbHRoUHRzICs9IDMuMjtcbiAgICAgICAgICBjcmVhdGl2aXR5UHRzICs9IDEuMjtcbiAgICAgICAgICB0LmNhcmJvbkhlYXQgPSAwLjA4O1xuICAgICAgICB9IGVsc2UgaWYgKHQudHlwZSA9PT0gJ3BvY2tldF9wYXJrJykge1xuICAgICAgICAgIGhlYWx0aFB0cyArPSA1LjU7XG4gICAgICAgICAgY3JlYXRpdml0eVB0cyArPSAyLjI7XG4gICAgICAgICAgdG90YWxDYXJib24gLT0gMTQ7IC8vIFNoYWRlICYgdXJiYW4gdHJlZSBzZXF1ZXN0cmF0aW9uXG4gICAgICAgICAgdC5jYXJib25IZWF0ID0gMC4wMjtcbiAgICAgICAgfSBlbHNlIGlmICh0LnR5cGUgPT09ICd0cmFtX3N0YXRpb24nKSB7XG4gICAgICAgICAgY3JlYXRpdml0eVB0cyArPSA0LjU7XG4gICAgICAgICAgaGVhbHRoUHRzICs9IDIuNTtcbiAgICAgICAgICB0LmNhcmJvbkhlYXQgPSAwLjA2O1xuICAgICAgICB9IGVsc2UgaWYgKHQudHlwZSA9PT0gJ3RyYW1fdHJhY2snKSB7XG4gICAgICAgICAgaGVhbHRoUHRzICs9IDAuOTtcbiAgICAgICAgICBjcmVhdGl2aXR5UHRzICs9IDAuNjtcbiAgICAgICAgICB0LmNhcmJvbkhlYXQgPSAwLjA4O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHQuY2FyYm9uSGVhdCA9IDAuMTI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb25uZWN0ZWQgdHJhbSBib251czogaGF2aW5nIHN0YXRpb25zICsgdHJhY2tzIHJlZHVjZXMgY2l0eXdpZGUgY2FyIGNvbW11dGluZ1xuICAgIGNvbnN0IHRyYW5zaXROZXR3b3JrRmFjdG9yID0gTWF0aC5taW4oMC4zMiwgc3RhdGlvbnMubGVuZ3RoICogMC4wNiArIHRyYW1UcmFja0NvdW50ICogMC4wMTUpO1xuICAgIHRvdGFsQ2FyYm9uID0gTWF0aC5tYXgodG90YWxQb3AgKiAxLjEsIHRvdGFsQ2FyYm9uICogKDEgLSB0cmFuc2l0TmV0d29ya0ZhY3RvcikpO1xuXG4gICAgY29uc3QgY2FyYm9uUGVyQ2FwaXRhID0gTnVtYmVyKE1hdGgubWF4KDEuMiwgdG90YWxDYXJib24gLyBNYXRoLm1heCgxLCB0b3RhbFBvcCkpLnRvRml4ZWQoMSkpO1xuICAgIGNvbnN0IHdhbGtzaGVkUGN0ID1cbiAgICAgIHJlc2lkZW50aWFsVGlsZXMgPiAwID8gTWF0aC5yb3VuZCgocmVzaWRlbnRpYWxJbldhbGtzaGVkIC8gcmVzaWRlbnRpYWxUaWxlcykgKiAxMDApIDogMDtcblxuICAgIC8vIEJvbnVzIGNyZWF0aXZpdHkgJiBoZWFsdGggZnJvbSB3YWxrc2hlZCBjb3ZlcmFnZVxuICAgIGhlYWx0aFB0cyArPSB3YWxrc2hlZFBjdCAqIDAuMTQ7XG4gICAgY3JlYXRpdml0eVB0cyArPSB3YWxrc2hlZFBjdCAqIDAuMTY7XG4gICAgaWYgKGdyaWRsb2NrQ291bnQgPiAwKSB7XG4gICAgICBoZWFsdGhQdHMgLT0gNjtcbiAgICB9XG5cbiAgICBjb25zdCBoZWFsdGggPSBNYXRoLnJvdW5kKE1hdGgubWF4KDEyLCBNYXRoLm1pbigxMDAsIGhlYWx0aFB0cykpKTtcbiAgICBjb25zdCBjcmVhdGl2aXR5ID0gTWF0aC5yb3VuZChNYXRoLm1heCgxMiwgTWF0aC5taW4oMTAwLCBjcmVhdGl2aXR5UHRzKSkpO1xuICAgIGNvbnN0IGxpdmFiaWxpdHkgPSBNYXRoLnJvdW5kKChoZWFsdGggKyBjcmVhdGl2aXR5KSAqIDAuNSk7XG5cbiAgICAvLyBDaXZpYyBpbmNvbWUgc2NhbGVzIGdlbnRseSB3aXRoIHBvcHVsYXRpb24gYW5kIGxpdmFiaWxpdHkgc28gcGxheWVycyBuZXZlciBnZXQgc3R1Y2tcbiAgICBjb25zdCBpbmNvbWVQZXJDeWNsZSA9IE1hdGgucm91bmQoMTYgKyBtaXhlZENvdW50ICogMyArIHN0YXRpb25zLmxlbmd0aCAqIDQgKyBNYXRoLmZsb29yKGxpdmFiaWxpdHkgLyAxNSkpO1xuXG4gICAgdGhpcy5tZXRyaWNzID0ge1xuICAgICAgY2FyYm9uUGVyQ2FwaXRhLFxuICAgICAgbGl2YWJpbGl0eSxcbiAgICAgIGhlYWx0aCxcbiAgICAgIGNyZWF0aXZpdHksXG4gICAgICBwb3B1bGF0aW9uOiB0b3RhbFBvcCxcbiAgICAgIHdhbGtzaGVkUGN0LFxuICAgICAgY2l2aWNQb2ludHM6IHRoaXMubWV0cmljcy5jaXZpY1BvaW50cyxcbiAgICAgIGluY29tZVBlckN5Y2xlLFxuICAgICAgdHJhbUNvdW50OiBzdGF0aW9ucy5sZW5ndGggKyB0cmFtVHJhY2tDb3VudCxcbiAgICAgIHNwcmF3bENvdW50LFxuICAgICAgcm9hZENvdW50LFxuICAgICAgZ3JpZGxvY2tDb3VudCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pbGVzdG9uZXMoKTogTWlsZXN0b25lRGVmW10ge1xuICAgIGNvbnN0IGVhcm5lZDogTWlsZXN0b25lRGVmW10gPSBbXTtcbiAgICBsZXQgc3RhdGlvbnMgPSAwO1xuICAgIGxldCB0cmFja3MgPSAwO1xuICAgIGxldCBwYXJrcyA9IDA7XG4gICAgbGV0IGJpa2VzID0gMDtcblxuICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCBHUklEX1NJWkU7IGd5KyspIHtcbiAgICAgIGZvciAobGV0IGd4ID0gMDsgZ3ggPCBHUklEX1NJWkU7IGd4KyspIHtcbiAgICAgICAgY29uc3QgdHlwZSA9IHRoaXMudGlsZXNbZ3ldW2d4XS50eXBlO1xuICAgICAgICBpZiAodHlwZSA9PT0gJ3RyYW1fc3RhdGlvbicpIHN0YXRpb25zKys7XG4gICAgICAgIGVsc2UgaWYgKHR5cGUgPT09ICd0cmFtX3RyYWNrJykgdHJhY2tzKys7XG4gICAgICAgIGVsc2UgaWYgKHR5cGUgPT09ICdwb2NrZXRfcGFyaycpIHBhcmtzKys7XG4gICAgICAgIGVsc2UgaWYgKHR5cGUgPT09ICdiaWtlX2xhbmUnKSBiaWtlcysrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgbSBvZiBNSUxFU1RPTkVTKSB7XG4gICAgICBpZiAodGhpcy51bmxvY2tlZE1pbGVzdG9uZXMuaGFzKG0uaWQpKSBjb250aW51ZTtcbiAgICAgIGxldCBvayA9IGZhbHNlO1xuICAgICAgaWYgKG0uaWQgPT09ICd0cmFuc2l0X3NwaW5lJyAmJiBzdGF0aW9ucyA+PSAyICYmIHRyYWNrcyA+PSA1KSBvayA9IHRydWU7XG4gICAgICBpZiAobS5pZCA9PT0gJ2xlYWZ5X2Jsb2NrcycgJiYgcGFya3MgPj0gMyAmJiBiaWtlcyA+PSA0KSBvayA9IHRydWU7XG4gICAgICBpZiAobS5pZCA9PT0gJ2NvbXBhY3RfY29tbXVuaXR5JyAmJiB0aGlzLm1ldHJpY3MucG9wdWxhdGlvbiA+PSAyODAgJiYgdGhpcy5tZXRyaWNzLmNhcmJvblBlckNhcGl0YSA8PSA2LjUpIHtcbiAgICAgICAgb2sgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKG9rKSB7XG4gICAgICAgIHRoaXMudW5sb2NrZWRNaWxlc3RvbmVzLmFkZChtLmlkKTtcbiAgICAgICAgdGhpcy5tZXRyaWNzLmNpdmljUG9pbnRzICs9IG0ucmV3YXJkO1xuICAgICAgICBlYXJuZWQucHVzaChtKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gZWFybmVkO1xuICB9XG5cbiAgcHVibGljIGdldFRyYW5zaXRUaWxlcygpOiBUaWxlRGF0YVtdIHtcbiAgICBjb25zdCBvdXQ6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBmb3IgKGxldCBneSA9IDA7IGd5IDwgR1JJRF9TSVpFOyBneSsrKSB7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgR1JJRF9TSVpFOyBneCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRpbGVzW2d5XVtneF07XG4gICAgICAgIGlmICh0LnR5cGUgPT09ICd0cmFtX3RyYWNrJyB8fCB0LnR5cGUgPT09ICd0cmFtX3N0YXRpb24nKSBvdXQucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUaWxlc09mVHlwZSh0eXBlOiBUaWxlVHlwZSk6IFRpbGVEYXRhW10ge1xuICAgIGNvbnN0IG91dDogVGlsZURhdGFbXSA9IFtdO1xuICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCBHUklEX1NJWkU7IGd5KyspIHtcbiAgICAgIGZvciAobGV0IGd4ID0gMDsgZ3ggPCBHUklEX1NJWkU7IGd4KyspIHtcbiAgICAgICAgaWYgKHRoaXMudGlsZXNbZ3ldW2d4XS50eXBlID09PSB0eXBlKSBvdXQucHVzaCh0aGlzLnRpbGVzW2d5XVtneF0pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IENPTkNFUFRfQ0FSRFMsIERJU1RSSUNUX0dPQUxTLCBUT09MX0NPTkZJRywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENpdHlNZXRyaWNzLCBDb25jZXB0SWQsIEdyaWRsb2NrRXZlbnQsIE1pbGVzdG9uZURlZiwgT3ZlcmxheU1vZGUsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEV2ZW50cyB7XG4gIHN0YXJ0OiAoKSA9PiB2b2lkO1xuICByZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICB0b29sU2VsZWN0OiAodG9vbDogVG9vbElkKSA9PiB2b2lkO1xuICBvdmVybGF5Q3ljbGU6ICgpID0+IHZvaWQ7XG4gIG11dGVUb2dnbGU6ICgpID0+IHZvaWQ7XG4gIHR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgdHV0b3JpYWxTa2lwOiAoKSA9PiB2b2lkO1xuICBmb2N1c0dyaWRsb2NrOiAoKSA9PiB2b2lkO1xuICBtb2RhbFN0YXRlOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8SHVkRXZlbnRzPiB7XG4gIHByaXZhdGUgdG9wSHVkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBib3R0b21CYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc0hpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGlsbENhcmJvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQ2FyYm9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxMaXZhYmlsaXR5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxXYWxrc2hlZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsUG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxCdWRnZXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEluY29tZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5PdmVybGF5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFNraXA6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3JpZGxvY2tCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdyaWRsb2NrVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRm9jdXNKYW06IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGlsZUhpbnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvb2xCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbFdvcmxkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2s6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3VpZGVMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZUNsb3NlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZpY3RvcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bktlZXBQbGF5aW5nOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0Q2l0eTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlY29TaGltbWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVUb2FzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCb2R5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNoaW1tZXJUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG5cbiAgICB0aGlzLnRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICAgIHRoaXMuYm90dG9tQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1iYXInKSE7XG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKSE7XG5cbiAgICB0aGlzLnBpbGxDYXJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlsbC1jYXJib24nKSE7XG4gICAgdGhpcy52YWxDYXJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWNhcmJvbicpITtcbiAgICB0aGlzLnZhbExpdmFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWxpdmFiaWxpdHknKSE7XG4gICAgdGhpcy52YWxXYWxrc2hlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2Fsa3NoZWQnKSE7XG4gICAgdGhpcy52YWxQb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXBvcCcpITtcbiAgICB0aGlzLnZhbEJ1ZGdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYnVkZ2V0JykhO1xuICAgIHRoaXMudmFsSW5jb21lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1pbmNvbWUnKSE7XG5cbiAgICB0aGlzLmJ0bk92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW92ZXJsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gICAgdGhpcy50dXRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgICB0aGlzLnR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gICAgdGhpcy5idG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZ3JpZGxvY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JpZGxvY2stYmFubmVyJykhO1xuICAgIHRoaXMuZ3JpZGxvY2tUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyaWRsb2NrLXRleHQnKSE7XG4gICAgdGhpcy5idG5Gb2N1c0phbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9jdXMtamFtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRpbGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbGUtaGludCcpITtcbiAgICB0aGlzLnRvb2xCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykpO1xuXG4gICAgdGhpcy5jb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgICB0aGlzLmNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgICB0aGlzLmNvbmNlcHRSZWFsV29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKSE7XG4gICAgdGhpcy5idG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZ3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgICB0aGlzLmd1aWRlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1saXN0JykhO1xuICAgIHRoaXMuYnRuR3VpZGVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gICAgdGhpcy52aWN0b3J5U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN1bW1hcnknKSE7XG4gICAgdGhpcy5idG5LZWVwUGxheWluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4ta2VlcC1wbGF5aW5nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXN0YXJ0Q2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1jaXR5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmVjb1NoaW1tZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWNvLXNoaW1tZXInKSE7XG4gICAgdGhpcy5taWxlc3RvbmVUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaWxlc3RvbmUtdG9hc3QnKSE7XG4gICAgdGhpcy50b2FzdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LXRpdGxlJykhO1xuICAgIHRoaXMudG9hc3RCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJvZHknKSE7XG5cbiAgICB0aGlzLnBvcHVsYXRlRmllbGRHdWlkZSgpO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlSGludHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlSGludHMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ1RhcCB0aWxlcyB0byBidWlsZCBcdTAwQjcgRHJhZyB0byBwYW4gXHUwMEI3IFRhcCBPdmVybGF5IHRvIHNlZSB3YWxrc2hlZHMnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ0NsaWNrIHRpbGVzIHRvIGJ1aWxkIFx1MDBCNyBEcmFnIG9yIFdBU0QgdG8gcGFuIFx1MDBCNyBTY3JvbGwgdG8gem9vbSBcdTAwQjcgS2V5cyAxLTYgZm9yIHRvb2xzJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBvcmRlcjogQ29uY2VwdElkW10gPSBbJ3dhbGtzaGVkJywgJ2RlbnNpdHknLCAnc2hhZGUnLCAnYmlrZWxhbmUnLCAnZ3JpZGxvY2snXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIG9yZGVyKSB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVF9DQVJEU1tpZF07XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnZ3VpZGUtaXRlbSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxoND4ke2MudGl0bGV9PC9oND48cD4ke2MuYm9keX08L3A+YDtcbiAgICAgIHRoaXMuZ3VpZGVMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5lbWl0KCdzdGFydCcpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0b29sID0gYnRuLmRhdGFzZXQudG9vbCBhcyBUb29sSWQ7XG4gICAgICAgIGlmICh0b29sKSB0aGlzLmVtaXQoJ3Rvb2xTZWxlY3QnLCB0b29sKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnb3ZlcmxheUN5Y2xlJykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnbXV0ZVRvZ2dsZScpKTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGUnLCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW1pdCgnbW9kYWxTdGF0ZScsIHRoaXMuaXNBbnlNb2RhbE9wZW4oKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3R1dG9yaWFsTmV4dCcpKTtcbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3R1dG9yaWFsU2tpcCcpKTtcbiAgICB0aGlzLmJ0bkZvY3VzSmFtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdmb2N1c0dyaWRsb2NrJykpO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICBpZiAodGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSE7XG4gICAgICAgIHRoaXMub3BlbkNvbmNlcHROb3cobmV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGUnLCB0aGlzLmlzQW55TW9kYWxPcGVuKCkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5LZWVwUGxheWluZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbWl0KCdtb2RhbFN0YXRlJywgdGhpcy5pc0FueU1vZGFsT3BlbigpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydENpdHkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW1pdCgnbW9kYWxTdGF0ZScsIGZhbHNlKTtcbiAgICAgIHRoaXMuZW1pdCgncmVzdGFydCcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGlzQW55TW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICAhdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU3RhcnQgUmVkZXNpZ25pbmcnO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5ncmlkbG9ja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNZXRyaWNzKG1ldHJpY3M6IENpdHlNZXRyaWNzKTogdm9pZCB7XG4gICAgdGhpcy52YWxDYXJib24udGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLmNhcmJvblBlckNhcGl0YS50b0ZpeGVkKDEpfXRgO1xuICAgIHRoaXMudmFsTGl2YWJpbGl0eS50ZXh0Q29udGVudCA9IGAke21ldHJpY3MubGl2YWJpbGl0eX1gO1xuICAgIHRoaXMudmFsV2Fsa3NoZWQudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLndhbGtzaGVkUGN0fSVgO1xuICAgIHRoaXMudmFsUG9wLnRleHRDb250ZW50ID0gYFBvcCAke21ldHJpY3MucG9wdWxhdGlvbn1gO1xuICAgIHRoaXMudmFsQnVkZ2V0LnRleHRDb250ZW50ID0gYCR7bWV0cmljcy5jaXZpY1BvaW50c31gO1xuICAgIHRoaXMudmFsSW5jb21lLnRleHRDb250ZW50ID0gYCske21ldHJpY3MuaW5jb21lUGVyQ3ljbGV9LzVzYDtcblxuICAgIHRoaXMucGlsbENhcmJvbi5jbGFzc0xpc3QucmVtb3ZlKCdjYXJib24tZ29vZCcsICdjYXJib24tYmFkJyk7XG4gICAgaWYgKG1ldHJpY3MuY2FyYm9uUGVyQ2FwaXRhIDw9IERJU1RSSUNUX0dPQUxTLm1heENhcmJvbikge1xuICAgICAgdGhpcy5waWxsQ2FyYm9uLmNsYXNzTGlzdC5hZGQoJ2NhcmJvbi1nb29kJyk7XG4gICAgfSBlbHNlIGlmIChtZXRyaWNzLmNhcmJvblBlckNhcGl0YSA+PSA4LjApIHtcbiAgICAgIHRoaXMucGlsbENhcmJvbi5jbGFzc0xpc3QuYWRkKCdjYXJib24tYmFkJyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgY29uc3QgdG9vbCA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbElkO1xuICAgICAgY29uc3QgY29zdCA9IFRPT0xfQ09ORklHW3Rvb2xdLmNvc3Q7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBtZXRyaWNzLmNpdmljUG9pbnRzIDwgY29zdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNlbGVjdGVkVG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC50b29sID09PSB0b29sKTtcbiAgICB9XG4gICAgdGhpcy50aWxlSGludC50ZXh0Q29udGVudCA9IFRPT0xfQ09ORklHW3Rvb2xdLmhpbnQ7XG4gIH1cblxuICBwdWJsaWMgc2V0VGVtcG9yYXJ5SGludChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVIaW50LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRPdmVybGF5TW9kZShtb2RlOiBPdmVybGF5TW9kZSk6IHZvaWQge1xuICAgIGlmIChtb2RlID09PSAnb2ZmJykge1xuICAgICAgdGhpcy5idG5PdmVybGF5LnRleHRDb250ZW50ID0gJ092ZXJsYXk6IE9mZic7XG4gICAgICB0aGlzLmJ0bk92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnd2Fsa3NoZWQnKSB7XG4gICAgICB0aGlzLmJ0bk92ZXJsYXkudGV4dENvbnRlbnQgPSAnV2Fsa3NoZWQ6IE9uJztcbiAgICAgIHRoaXMuYnRuT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5PdmVybGF5LnRleHRDb250ZW50ID0gJ0NhcmJvbiBNYXAnO1xuICAgICAgdGhpcy5idG5PdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc3RlcEluZGV4IDwgMCB8fCBzdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSBzdGVwLmJhZGdlO1xuICAgIHRoaXMudHV0VGV4dC5pbm5lckhUTUwgPSBzdGVwLnRleHQ7XG4gICAgdGhpcy5idG5UdXROZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGVwLmF1dG9BZHZhbmNlT25OZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVHcmlkbG9jayhncmlkbG9jazogR3JpZGxvY2tFdmVudCk6IHZvaWQge1xuICAgIGlmICghZ3JpZGxvY2suYWN0aXZlKSB7XG4gICAgICB0aGlzLmdyaWRsb2NrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmdyaWRsb2NrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IGxlZnQgPSBNYXRoLm1heCgxLCBncmlkbG9jay5yZXF1aXJlZENsZWFycyAtIGdyaWRsb2NrLmNsZWFyZWRDb3VudCk7XG4gICAgdGhpcy5ncmlkbG9ja1RleHQuaW5uZXJIVE1MID0gYDxzdHJvbmc+TW9ybmluZyBHcmlkbG9jayE8L3N0cm9uZz4gVXBncmFkZSA8c3Ryb25nPiR7bGVmdH08L3N0cm9uZz4gamFtbWVkIHJvYWQke2xlZnQgPiAxID8gJ3MnIDogJyd9IHRvIEJpa2UgTGFuZXMgb3IgVHJhbSBMaW5lcyFgO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0ID09PSBpZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IG51bGwpIHtcbiAgICAgIGlmICghdGhpcy5jb25jZXB0UXVldWUuaW5jbHVkZXMoaWQpKSB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5vcGVuQ29uY2VwdE5vdyhpZCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0Tm93KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tpZF07XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gaWQ7XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gY2FyZC50YWc7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gICAgdGhpcy5jb25jZXB0UmVhbFdvcmxkLnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGQ7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbWl0KCdtb2RhbFN0YXRlJywgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1ZpY3RvcnkobWV0cmljczogQ2l0eU1ldHJpY3MpOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlTdW1tYXJ5LmlubmVySFRNTCA9IGBZb3UgdHJhbnNmb3JtZWQgYSBjYXItY2hva2VkIHN1YnVyYiBpbnRvIGEgdGhyaXZpbmcgMTUtTWludXRlIE1ldHJvISBQZXItY2FwaXRhIGVtaXNzaW9ucyBkcm9wcGVkIHRvIDxzdHJvbmc+JHttZXRyaWNzLmNhcmJvblBlckNhcGl0YS50b0ZpeGVkKDEpfXQgQ09cdTIwODIvcGVyc29uPC9zdHJvbmc+LCBMaXZhYmlsaXR5IHNvYXJlZCB0byA8c3Ryb25nPiR7bWV0cmljcy5saXZhYmlsaXR5fS8xMDA8L3N0cm9uZz4sIGFuZCA8c3Ryb25nPiR7bWV0cmljcy53YWxrc2hlZFBjdH0lPC9zdHJvbmc+IG9mIHJlc2lkZW50cyAoJHttZXRyaWNzLnBvcHVsYXRpb259IHBlb3BsZSkgbGl2ZSBpbnNpZGUgYSAxNS1taW51dGUgd2Fsa3NoZWQhYDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGUnLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRWNvU2hpbW1lcigpOiB2b2lkIHtcbiAgICB0aGlzLmVjb1NoaW1tZXIuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgaWYgKHRoaXMuc2hpbW1lclRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuc2hpbW1lclRpbWVyKTtcbiAgICB0aGlzLnNoaW1tZXJUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZWNvU2hpbW1lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuc2hpbW1lclRpbWVyID0gbnVsbDtcbiAgICB9LCA1MjApO1xuICB9XG5cbiAgcHVibGljIHNob3dNaWxlc3RvbmVUb2FzdChtOiBNaWxlc3RvbmVEZWYpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VGl0bGUudGV4dENvbnRlbnQgPSBgXHVEODNDXHVERkM2ICR7bS50aXRsZX1gO1xuICAgIHRoaXMudG9hc3RCb2R5LnRleHRDb250ZW50ID0gYCR7bS5kZXNjcmlwdGlvbn0gKCske20ucmV3YXJkfSBDUClgO1xuICAgIHRoaXMubWlsZXN0b25lVG9hc3QuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLm1pbGVzdG9uZVRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMzYwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FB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Q3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLEVBQUU7QUFBQSxRQUN6QjtBQUNBLFlBQUksY0FBYyxJQUFJLE9BQU87QUFDN0IsWUFBSSxlQUFlLElBQUksUUFBUTtBQUMvQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sU0FBUztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxTQUFTO0FBQUEsTUFDakI7QUFBQSxNQUNBLFVBQVUsSUFBWSxJQUFZLE1BQWU7QUFDL0MsZUFBTyxNQUFNLGNBQWMsSUFBSSxJQUFJLElBQUk7QUFBQSxNQUN6QztBQUFBLE1BQ0EsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
