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

  // ../tmp/pf-build-phaser-shim-xS7RhS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xS7RhS/phaser-global-shim.cjs"(exports, module) {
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
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "soot_statecraft_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/bgm_diplomacy.mp3",
          ui_click: "assets/audio/ui_click.wav",
          radar_ping: "assets/audio/radar_ping.wav",
          telemetry_beep: "assets/audio/telemetry_beep.wav",
          treaty_chime: "assets/audio/treaty_chime.wav",
          alert_chime: "assets/audio/alert_chime.wav",
          slider_tick: "assets/audio/slider_tick.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 1200 });
      }
    }
    playClick() {
      this.manager.playSfx("ui_click", { volume: 0.55, minGapMs: 40 });
    }
    playRadarPing() {
      this.manager.playSfx("radar_ping", { volume: 0.6, minGapMs: 120 });
    }
    playTelemetryBeep() {
      this.manager.playSfx("telemetry_beep", { volume: 0.65, minGapMs: 90 });
    }
    playTreatyChime() {
      this.manager.playSfx("treaty_chime", { volume: 0.85, minGapMs: 250 });
    }
    playAlertChime() {
      this.manager.playSfx("alert_chime", { volume: 0.55, minGapMs: 200 });
    }
    playSliderTick() {
      this.manager.playSfx("slider_tick", { volume: 0.3, minGapMs: 70 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var REGIONS = [
    {
      id: "northern",
      name: "Northern Bloc",
      shortName: "NORTHERN BLOC",
      u: 0.4,
      v: 0.21,
      grainSharePct: 32,
      role: "High-latitude early-warning radar array & major wheat producer"
    },
    {
      id: "eastern",
      name: "Eastern Coalition",
      shortName: "EASTERN COALITION",
      u: 0.86,
      v: 0.39,
      grainSharePct: 28,
      role: "Coastal diplomatic hub & orbital telemetry center"
    },
    {
      id: "equatorial",
      name: "Equatorial Belt",
      shortName: "EQUATORIAL BELT",
      u: 0.47,
      v: 0.54,
      grainSharePct: 18,
      role: "Trade straits & monsoon-dependent rice agriculture"
    },
    {
      id: "southern",
      name: "Southern Breadbasket",
      shortName: "SOUTHERN BREADBASKET",
      u: 0.48,
      v: 0.86,
      grainSharePct: 22,
      role: "Far from any conflict zone, yet deeply affected by stratospheric soot"
    }
  ];
  var TREATIES = [
    {
      id: "hotline_accord",
      name: "Direct Hotline & Launch-Notice Accord",
      description: "Establishes 24/7 crisis communication lines and mandatory missile-test notifications.",
      maxTension: 55,
      minTrust: 35,
      sootRiskReductionTg: 15,
      tensionBonus: 14,
      scoreBonus: 120
    },
    {
      id: "dealert_pact",
      name: "Tactical De-Alerting & Stand-Down Pact",
      description: "Removes hair-trigger launch readiness, widening human verification time from minutes to hours.",
      maxTension: 45,
      minTrust: 55,
      sootRiskReductionTg: 20,
      tensionBonus: 16,
      scoreBonus: 160
    },
    {
      id: "global_verification",
      name: "Global Arms-Reduction & Verification Treaty",
      description: "Deep verified reductions in active arsenals with shared orbital monitoring for lasting peace.",
      maxTension: 35,
      minTrust: 75,
      sootRiskReductionTg: 20,
      tensionBonus: 20,
      scoreBonus: 220
    }
  ];
  var CONCEPT_EXPLANATIONS = {
    stratospheric_soot: {
      id: "stratospheric_soot",
      kicker: "ATMOSPHERIC SCIENCE",
      title: "Stratospheric Soot Injection",
      body: "When massive urban fires burn simultaneously, rising heat lifts millions of tons of dark black-carbon soot above the rain clouds into the stratosphere (10\u201350 km up). Because there is no rain in the stratosphere to wash particles down, soot spreads worldwide and lingers for 5 to 10 years.",
      takeaway: "Key Idea: Soot trapped above the clouds cools the whole planet, not just one region."
    },
    sunlight_blocking: {
      id: "sunlight_blocking",
      kicker: "CLIMATE PHYSICS",
      title: "Sunlight Blocking & Cooling",
      body: "Dark soot particles absorb incoming sunlight high in the atmosphere before it can warm Earth\u2019s surface. Blocking even 15%\u201330% of sunlight drops global temperatures by several degrees\u2014bringing frost during summer months.",
      takeaway: "Key Idea: Less sunlight reaching the ground means shorter, colder growing seasons."
    },
    crop_yield: {
      id: "crop_yield",
      kicker: "GLOBAL FOOD SECURITY",
      title: "Global Crop-Yield Sensitivity",
      body: "Staple crops like wheat, corn, rice, and soybeans need steady warmth and sunlight to ripen. Even regions thousands of miles from any conflict\u2014like the Southern Breadbasket\u2014would face steep harvest drops if stratospheric soot darkened the sky.",
      takeaway: "Key Idea: Protecting the atmosphere protects food supplies for every country on Earth."
    },
    diplomatic_hotline: {
      id: "diplomatic_hotline",
      kicker: "CRISIS DIPLOMACY",
      title: "Diplomatic Hotlines & Verification",
      body: 'Early-warning radars and satellites can misread sunlight reflections, weather balloons, or routine rocket launches as attacks\u2014called "false positives." Direct leader-to-leader hotlines let analysts verify signals calmly before anyone makes an irreversible mistake.',
      takeaway: "Key Idea: Fast, honest communication turns scary alarms into safe stand-downs."
    },
    arms_treaty: {
      id: "arms_treaty",
      kicker: "INTERNATIONAL LAW",
      title: "Arms-Reduction Treaties",
      body: "Treaties are formal written agreements between nations to lower alerts, share launch schedules, and reduce stockpiles. Each ratified treaty lowers tension, increases mutual trust, and shrinks the worst-case soot risk.",
      takeaway: "Key Idea: Verified agreements replace guesswork with predictable rules."
    },
    telemetry_gap: {
      id: "telemetry_gap",
      kicker: "SENSOR ENGINEERING",
      title: "Satellite Telemetry Data Gaps",
      body: "Solar storms, orbital blind spots, or relay glitches can briefly interrupt satellite feeds. During a data gap, decision-makers might assume the worst unless analysts manually cross-check ground and orbital sensors to restore clear readings.",
      takeaway: "Key Idea: Always cross-check backup sensors before acting on missing data."
    }
  };
  var GLOSSARY = [
    {
      term: "Stratosphere",
      definition: "The calm upper layer of Earth\u2019s atmosphere above weather clouds (about 10\u201350 km high). Because it has no rain, tiny particles that reach it stay aloft for years."
    },
    {
      term: "Black-Carbon Soot",
      definition: "Microscopic dark smoke particles created by intense fires. They strongly absorb sunlight, warming the upper air while chilling Earth\u2019s surface below."
    },
    {
      term: "Teragram (Tg)",
      definition: "A scientific unit equal to 1 million metric tons. Atmospheric scientists measure large smoke plumes in teragrams (e.g., 15 Tg = 15 million tons of soot)."
    },
    {
      term: "Sunlight Blocking",
      definition: "When a high-altitude soot layer absorbs and scatters sunlight before it reaches the ground, reducing solar energy for plants and oceans."
    },
    {
      term: "Crop-Yield Sensitivity",
      definition: "How strongly farm harvests drop when temperatures fall, frost arrives early, or sunlight weakens during the growing season."
    },
    {
      term: "Deterrence",
      definition: "Policies and communication safeguards designed to prevent conflict from ever starting by ensuring stability, clear rules, and mutual restraint."
    },
    {
      term: "False Positive",
      definition: "A false alarm\u2014when a radar or sensor mistakenly reports a threat that is actually harmless, such as sunlight glinting off high clouds or a weather rocket."
    },
    {
      term: "Diplomatic Hotline",
      definition: "A dedicated, always-open communication link connecting national leaders and crisis centers so misunderstandings can be resolved in minutes."
    },
    {
      term: "Arms-Reduction Treaty",
      definition: "A verified international agreement to reduce weapons, share safety data, and lower the risk of accidental escalation."
    },
    {
      term: "Satellite Telemetry",
      definition: "Live measurement data beamed down from orbiting satellites to help scientists and analysts verify weather, launches, and atmospheric conditions."
    }
  ];
  var CRISIS_EVENTS = [
    {
      id: "evt_solar_glint",
      tag: "FALSE ALARM CHECK",
      title: "High-Altitude Cloud Reflection",
      description: "Northern Bloc infrared satellites flagged an unusual bright plume over the Arctic horizon. Cross-check radar data before tension climbs.",
      regionId: "northern",
      isFalsePositive: true,
      tensionDelta: 12,
      timeLimitSec: 32,
      conceptId: "diplomatic_hotline"
    },
    {
      id: "evt_telemetry_blackout_1",
      tag: "TELEMETRY GAP",
      title: "Solar Flare Disrupts Orbital Relay",
      description: "A coronal mass ejection has scrambled three orbital relay nodes. Manually verify the blinking sensor rings on the map to restore accurate tracking.",
      regionId: "eastern",
      isFalsePositive: false,
      tensionDelta: 14,
      timeLimitSec: 38,
      triggerTelemetryGap: true,
      conceptId: "telemetry_gap"
    },
    {
      id: "evt_weather_rocket",
      tag: "RADAR ANOMALY",
      title: "Unannounced Atmospheric Research Rocket",
      description: "An atmospheric science probe launched near the Eastern Coalition coast resembles a steep ballistic arc on legacy radar screens.",
      regionId: "eastern",
      isFalsePositive: true,
      tensionDelta: 15,
      timeLimitSec: 30
    },
    {
      id: "evt_strait_standoff",
      tag: "DIPLOMATIC FLASHPOINT",
      title: "Naval Patrol Miscommunication",
      description: "Radio static in the Equatorial Belt caused two escort fleets to misread each other\u2019s course. Open a direct channel and de-escalate posture.",
      regionId: "equatorial",
      isFalsePositive: false,
      tensionDelta: 16,
      timeLimitSec: 34,
      conceptId: "crop_yield"
    },
    {
      id: "evt_telemetry_blackout_2",
      tag: "TELEMETRY GAP",
      title: "Polar Satellite Handover Desync",
      description: "Ground stations lost synchronization across the Southern and Equatorial monitoring bands. Verify the sensor nodes to prevent blind panic.",
      regionId: "southern",
      isFalsePositive: false,
      tensionDelta: 15,
      timeLimitSec: 36,
      triggerTelemetryGap: true
    },
    {
      id: "evt_training_tape",
      tag: "FALSE ALARM CHECK",
      title: "Simulated Drill Loaded on Live Console",
      description: "A routine training simulation accidentally broadcast onto an active Northern Bloc alert screen. Verify immediately via the hotline!",
      regionId: "northern",
      isFalsePositive: true,
      tensionDelta: 18,
      timeLimitSec: 28
    },
    {
      id: "evt_summit_window",
      tag: "SUMMIT OPPORTUNITY",
      title: "Global Food-Security & Arms Summit",
      description: "Agricultural ministers from the Southern Breadbasket have convened envoys from all blocs. Lower tension and build trust to ratify a treaty.",
      regionId: "southern",
      isFalsePositive: false,
      tensionDelta: 6,
      timeLimitSec: 40,
      conceptId: "arms_treaty"
    },
    {
      id: "evt_telemetry_blackout_3",
      tag: "TELEMETRY GAP",
      title: "Orbital Debris Sensor Interference",
      description: "Micro-debris triggered false tracking echoes across three orbital relays. Calibrate all three sensor nodes on the map to clear the feed.",
      regionId: "equatorial",
      isFalsePositive: false,
      tensionDelta: 16,
      timeLimitSec: 34,
      triggerTelemetryGap: true
    },
    {
      id: "evt_radar_ducting",
      tag: "FALSE ALARM CHECK",
      title: "Tropospheric Radar Ducting Mirage",
      description: "A temperature inversion bounced commercial airliner signals onto long-range defense radar. Verify the signal and reassure partners.",
      regionId: "eastern",
      isFalsePositive: true,
      tensionDelta: 15,
      timeLimitSec: 28
    },
    {
      id: "evt_final_accord",
      tag: "FINAL VERIFICATION",
      title: "Permanent Global Deterrence Review",
      description: "All four blocs are reviewing long-term atmospheric safety protocols. Maintain calm posture and finalize treaties to secure the decade.",
      regionId: "northern",
      isFalsePositive: false,
      tensionDelta: 8,
      timeLimitSec: 38
    }
  ];

  // src/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    gameState;
    worldMap;
    sootTint;
    sootClouds = [];
    regionVisuals = [];
    telemetryVisuals = [];
    satellites = [];
    hotlineGfx;
    hotlineBeams = [];
    // Diplomatic Treaty Stamp overlay objects
    stampGroup;
    stampSeal;
    stampRing;
    stampTitle;
    stampSub;
    mapRect = { x: 0, y: 0, w: 1280, h: 720 };
    elapsed = 0;
    visualSoot = 0;
    onResizeBound;
    constructor() {
      super({ key: "MapScene" });
    }
    setGameState(state) {
      this.gameState = state;
    }
    preload() {
      this.load.image("world_map", "assets/backgrounds/world_map.png");
      this.load.image("treaty_seal", "assets/sprites/treaty_seal.png");
      this.load.image("satellite", "assets/sprites/satellite.png");
      this.load.image("radar_node", "assets/sprites/radar_node.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#0b1420");
      this.elapsed = 0;
      this.regionVisuals = [];
      this.telemetryVisuals = [];
      this.sootClouds = [];
      this.satellites = [];
      this.hotlineBeams = [];
      this.worldMap = this.add.image(0, 0, "world_map").setOrigin(0.5, 0.5).setDepth(1);
      this.sootTint = this.add.rectangle(0, 0, 100, 100, 593172, 0).setDepth(3);
      const cloudSeeds = [
        { u: 0.25, v: 0.22, rx: 0.26, ry: 0.14, speed: 0.014, phase: 0.2 },
        { u: 0.62, v: 0.3, rx: 0.3, ry: 0.16, speed: 0.011, phase: 1.4 },
        { u: 0.44, v: 0.52, rx: 0.34, ry: 0.18, speed: 0.016, phase: 2.5 },
        { u: 0.8, v: 0.62, rx: 0.28, ry: 0.15, speed: 0.012, phase: 3.7 },
        { u: 0.35, v: 0.78, rx: 0.32, ry: 0.16, speed: 0.013, phase: 4.9 },
        { u: 0.7, v: 0.84, rx: 0.26, ry: 0.14, speed: 0.01, phase: 5.5 }
      ];
      for (const seed of cloudSeeds) {
        const ellipse = this.add.ellipse(0, 0, 200, 100, 1448998, 0).setDepth(4);
        this.sootClouds.push({ ...seed, ellipse });
      }
      this.hotlineGfx = this.add.graphics().setDepth(6);
      for (const reg of REGIONS) {
        const pulseRing = this.add.circle(0, 0, 24, 3718648, 0.14).setStrokeStyle(2, 3718648, 0.8).setDepth(7);
        const sprite = this.add.image(0, 0, "radar_node").setDisplaySize(38, 38).setDepth(8);
        const labelBg = this.add.rectangle(0, 0, 130, 20, 726564, 0.85).setStrokeStyle(1, 4946070, 0.5).setDepth(9);
        const labelText = this.add.text(0, 0, reg.shortName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#e6f0f8",
          letterSpacing: 1
        }).setOrigin(0.5, 0.5).setDepth(10);
        this.regionVisuals.push({
          id: reg.id,
          u: reg.u,
          v: reg.v,
          sprite,
          pulseRing,
          labelBg,
          labelText
        });
      }
      for (let i = 0; i < 2; i++) {
        const sat = this.add.image(0, 0, "satellite").setDisplaySize(40, 20).setDepth(11).setAlpha(0.92);
        this.satellites.push({
          sprite: sat,
          phase: i * Math.PI,
          speed: 0.085 + i * 0.025,
          amp: 0.22 + i * 0.06
        });
      }
      this.stampGroup = this.add.container(0, 0).setDepth(25).setVisible(false).setAlpha(0);
      this.stampRing = this.add.circle(0, 0, 108, 1400419, 0.18).setStrokeStyle(4, 15055196, 0.9);
      this.stampSeal = this.add.image(0, 0, "treaty_seal").setDisplaySize(176, 176);
      const bannerBg = this.add.rectangle(0, 118, 310, 48, 859949, 0.94).setStrokeStyle(2, 15055196, 0.9);
      this.stampTitle = this.add.text(0, 108, "TREATY RATIFIED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#e5b95c"
      }).setOrigin(0.5, 0.5);
      this.stampSub = this.add.text(0, 128, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#ccfbf1"
      }).setOrigin(0.5, 0.5);
      this.stampGroup.add([this.stampRing, this.stampSeal, bannerBg, this.stampTitle, this.stampSub]);
      this.bindStateEvents();
      this.layoutMap(this.scale.width, this.scale.height);
      this.onResizeBound = () => {
        this.layoutMap(this.scale.width, this.scale.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.unbindStateEvents();
      });
    }
    onChanged = () => {
      this.syncTelemetryNodes();
    };
    onHotlinePulse = (from, to) => {
      this.hotlineBeams.push({ from, to, life: 2.4, maxLife: 2.4 });
    };
    onRadarPing = (regionId, isAlert) => {
      const rv = this.regionVisuals.find((r) => r.id === regionId);
      if (!rv) return;
      const color = isAlert ? 16096779 : 3003583;
      const wave = this.add.circle(rv.sprite.x, rv.sprite.y, 18, color, 0).setStrokeStyle(3, color, 0.95).setDepth(12);
      this.tweens.add({
        targets: wave,
        scale: 3.4,
        alpha: 0,
        duration: 1100,
        ease: "Cubic.Out",
        onComplete: () => wave.destroy()
      });
    };
    onTreatySigned = (treaty) => {
      this.playTreatyStamp(treaty);
    };
    bindStateEvents() {
      if (!this.gameState) return;
      this.gameState.on("changed", this.onChanged);
      this.gameState.on("hotlinePulse", this.onHotlinePulse);
      this.gameState.on("radarPing", this.onRadarPing);
      this.gameState.on("treatySigned", this.onTreatySigned);
    }
    unbindStateEvents() {
      if (!this.gameState) return;
      this.gameState.off("changed", this.onChanged);
      this.gameState.off("hotlinePulse", this.onHotlinePulse);
      this.gameState.off("radarPing", this.onRadarPing);
      this.gameState.off("treatySigned", this.onTreatySigned);
    }
    playTreatyStamp(treaty) {
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.5;
      this.stampGroup.setPosition(cx, cy);
      this.stampSub.setText(treaty.name);
      this.stampGroup.setVisible(true).setAlpha(1).setScale(2.1).setAngle(-12);
      this.stampRing.setScale(0.8).setAlpha(0.95);
      this.tweens.killTweensOf([this.stampGroup, this.stampRing]);
      this.tweens.add({
        targets: this.stampGroup,
        scale: 1,
        angle: 0,
        duration: 280,
        ease: "Back.Out"
      });
      this.tweens.add({
        targets: this.stampRing,
        scale: 1.75,
        alpha: 0,
        duration: 1100,
        ease: "Cubic.Out"
      });
      this.tweens.add({
        targets: this.stampGroup,
        alpha: 0,
        delay: 1900,
        duration: 500,
        ease: "Sine.InOut",
        onComplete: () => {
          this.stampGroup.setVisible(false);
        }
      });
    }
    syncTelemetryNodes() {
      if (!this.gameState) return;
      if (!this.gameState.telemetryGapActive) {
        if (this.telemetryVisuals.length > 0) {
          for (const tv of this.telemetryVisuals) {
            tv.ring.destroy();
            tv.core.destroy();
            tv.label.destroy();
            tv.hitZone.destroy();
          }
          this.telemetryVisuals = [];
        }
        return;
      }
      if (this.telemetryVisuals.length === 0) {
        for (const node of this.gameState.telemetryNodes) {
          const ring = this.add.circle(0, 0, 28, 16096779, 0.16).setStrokeStyle(3, 16096779, 0.95).setDepth(15);
          const core = this.add.circle(0, 0, 9, 16498468, 1).setDepth(16);
          const label = this.add.text(0, 0, "VERIFY", {
            fontFamily: '"Space Mono", monospace',
            fontSize: "10px",
            fontStyle: "bold",
            color: "#fef3c7",
            backgroundColor: "#78350f",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5, 0.5).setDepth(17);
          const hitZone = this.add.zone(0, 0, 64, 64).setDepth(18).setInteractive({ useHandCursor: true });
          const nodeId = node.id;
          hitZone.on("pointerdown", () => {
            this.gameState.calibrateTelemetryNode(nodeId);
          });
          this.telemetryVisuals.push({
            id: node.id,
            u: node.u,
            v: node.v,
            ring,
            core,
            label,
            hitZone
          });
        }
        this.positionTelemetryNodes();
      }
      for (const tv of this.telemetryVisuals) {
        const data = this.gameState.telemetryNodes.find((n) => n.id === tv.id);
        if (data?.verified) {
          tv.ring.setFillStyle(3003583, 0.15).setStrokeStyle(2, 3003583, 0.9);
          tv.core.setFillStyle(3003583, 1);
          tv.label.setText("OK").setStyle({ backgroundColor: "#115e59", color: "#ccfbf1" });
          tv.hitZone.disableInteractive();
        }
      }
    }
    uvToScreen(u, v) {
      return {
        x: this.mapRect.x + u * this.mapRect.w,
        y: this.mapRect.y + v * this.mapRect.h
      };
    }
    layoutMap(viewW, viewH) {
      const texW = 2048;
      const texH = 1024;
      const aspect = texW / texH;
      const isWide = viewW >= 960 && viewH >= 500;
      const availW = isWide ? Math.max(460, viewW - 580) : viewW * 0.98;
      const availH = viewH - 96;
      let drawW = availW;
      let drawH = drawW / aspect;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * aspect;
      }
      const cx = viewW * 0.5;
      const cy = viewH * 0.54;
      this.mapRect = {
        x: cx - drawW * 0.5,
        y: cy - drawH * 0.5,
        w: drawW,
        h: drawH
      };
      this.worldMap.setPosition(cx, cy).setDisplaySize(drawW, drawH);
      this.sootTint.setPosition(viewW * 0.5, viewH * 0.5).setSize(viewW, viewH);
      for (const rv of this.regionVisuals) {
        const pos = this.uvToScreen(rv.u, rv.v);
        rv.sprite.setPosition(pos.x, pos.y);
        rv.pulseRing.setPosition(pos.x, pos.y);
        const labelW = rv.labelText.width + 14;
        const clampedX = import_phaser.default.Math.Clamp(pos.x, labelW * 0.5 + 8, viewW - labelW * 0.5 - 8);
        rv.labelBg.setPosition(clampedX, pos.y + 27);
        rv.labelText.setPosition(clampedX, pos.y + 27);
        rv.labelBg.setSize(labelW, 18);
      }
      this.positionTelemetryNodes();
      this.stampGroup.setPosition(viewW * 0.5, viewH * 0.5);
    }
    positionTelemetryNodes() {
      for (const tv of this.telemetryVisuals) {
        const pos = this.uvToScreen(tv.u, tv.v);
        tv.ring.setPosition(pos.x, pos.y);
        tv.core.setPosition(pos.x, pos.y);
        tv.label.setPosition(pos.x, pos.y + 30);
        tv.hitZone.setPosition(pos.x, pos.y);
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.elapsed += dt;
      if (this.gameState) {
        this.gameState.step(dt);
        const targetSoot = this.gameState.modeledSootTg;
        this.visualSoot += (targetSoot - this.visualSoot) * Math.min(1, dt * 4.5);
      }
      const sootNorm = Math.min(1, this.visualSoot / 150);
      this.sootTint.setFillStyle(395535, sootNorm * 0.62);
      for (const cloud of this.sootClouds) {
        cloud.u = (cloud.u + cloud.speed * dt) % 1.2;
        const wrappedU = cloud.u - 0.1;
        const pos = this.uvToScreen(
          wrappedU,
          cloud.v + Math.sin(this.elapsed * 0.4 + cloud.phase) * 0.02
        );
        const scaleGrow = 0.6 + sootNorm * 0.9;
        cloud.ellipse.setPosition(pos.x, pos.y).setSize(this.mapRect.w * cloud.rx * scaleGrow, this.mapRect.h * cloud.ry * scaleGrow).setFillStyle(1053983, sootNorm * 0.58);
      }
      const activeRegion = this.gameState?.activeEvent?.regionId;
      const isAlertUnresolved = Boolean(
        this.gameState && this.gameState.screen === "playing" && !this.gameState.eventResolved
      );
      for (const rv of this.regionVisuals) {
        const isFocused = activeRegion === rv.id && isAlertUnresolved;
        const pulse = 1 + Math.sin(this.elapsed * (isFocused ? 5.2 : 2.1)) * (isFocused ? 0.25 : 0.09);
        rv.pulseRing.setScale(pulse);
        if (isFocused) {
          rv.pulseRing.setStrokeStyle(2.5, 16096779, 0.95).setFillStyle(16096779, 0.22);
        } else if (this.gameState && this.gameState.tension >= 70) {
          rv.pulseRing.setStrokeStyle(2, 15680580, 0.85).setFillStyle(15680580, 0.14);
        } else {
          rv.pulseRing.setStrokeStyle(2, 3718648, 0.75).setFillStyle(3718648, 0.12);
        }
        rv.sprite.setAngle(this.elapsed * 8);
      }
      for (const sat of this.satellites) {
        const prog = (this.elapsed * sat.speed + sat.phase / (Math.PI * 2)) % 1;
        const u = prog;
        const v = 0.48 + Math.sin(prog * Math.PI * 2 + sat.phase) * sat.amp;
        const pos = this.uvToScreen(u, v);
        sat.sprite.setPosition(pos.x, pos.y);
        const slope = Math.cos(prog * Math.PI * 2 + sat.phase) * sat.amp * 1.4;
        sat.sprite.setRotation(Math.atan2(slope, 1));
      }
      if (this.telemetryVisuals.length > 0 && this.gameState?.telemetryGapActive) {
        for (const tv of this.telemetryVisuals) {
          const data = this.gameState.telemetryNodes.find((n) => n.id === tv.id);
          if (data && !data.verified) {
            const s = 1 + Math.sin(this.elapsed * 7 + tv.id) * 0.16;
            tv.ring.setScale(s);
            tv.core.setAlpha(0.55 + Math.abs(Math.sin(this.elapsed * 9 + tv.id)) * 0.45);
          }
        }
      }
      this.hotlineGfx.clear();
      for (let i = this.hotlineBeams.length - 1; i >= 0; i--) {
        const beam = this.hotlineBeams[i];
        beam.life -= dt;
        if (beam.life <= 0) {
          this.hotlineBeams.splice(i, 1);
          continue;
        }
        const rA = this.regionVisuals.find((r) => r.id === beam.from);
        const rB = this.regionVisuals.find((r) => r.id === beam.to);
        if (!rA || !rB) continue;
        const alpha = Math.min(1, beam.life / 0.6);
        const midX = (rA.sprite.x + rB.sprite.x) * 0.5;
        const midY = Math.min(rA.sprite.y, rB.sprite.y) - 55;
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(rA.sprite.x, rA.sprite.y),
          new import_phaser.default.Math.Vector2(midX, midY),
          new import_phaser.default.Math.Vector2(rB.sprite.x, rB.sprite.y)
        );
        this.hotlineGfx.lineStyle(3, 3003583, alpha * 0.85);
        curve.draw(this.hotlineGfx, 24);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/model.ts
  function computeAtmosphere(rawSootTg) {
    const sootTg = Math.max(0, Math.min(150, Math.round(rawSootTg)));
    const sunlightReductionPct = Math.round(
      (1 - Math.exp(-88e-4 * sootTg)) * 96
    );
    const tempDropC = Number(
      ((1 - Math.exp(-0.0115 * sootTg)) * 11.2).toFixed(1)
    );
    const cropLoss = Math.min(
      92,
      Math.round((1 - Math.exp(-0.0155 * sootTg)) * 95)
    );
    const cropYieldPct = Math.max(8, 100 - cropLoss);
    let severityLabel = "Normal Climate";
    let severityColor = "#2dd4bf";
    if (sootTg >= 80) {
      severityLabel = "Severe Nuclear Winter";
      severityColor = "#ef4444";
    } else if (sootTg >= 30) {
      severityLabel = "Global Food Crisis";
      severityColor = "#f97316";
    } else if (sootTg >= 8) {
      severityLabel = "Regional Harvest Shock";
      severityColor = "#f59e0b";
    } else if (sootTg > 0) {
      severityLabel = "Minor Aerosol Haze";
      severityColor = "#38bdf8";
    }
    const timeline = [];
    for (let year = 1; year <= 10; year++) {
      const decay = Math.exp(-(year - 1) / 4.6);
      const ySoot = sootTg * decay;
      const ySun = Math.round((1 - Math.exp(-88e-4 * ySoot)) * 96);
      const yLoss = Math.min(92, Math.round((1 - Math.exp(-0.0155 * ySoot)) * 95));
      timeline.push({
        year,
        sootTg: Number(ySoot.toFixed(1)),
        sunlightLossPct: ySun,
        cropYieldPct: Math.max(8, 100 - yLoss)
      });
    }
    return {
      sootTg,
      sunlightReductionPct,
      tempDropC,
      cropYieldPct,
      severityLabel,
      severityColor,
      timeline
    };
  }

  // src/state.ts
  var GameState = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    // Core simulation state
    score = 100;
    lives = 3;
    // Deterrence Safeguards remaining
    cycle = 0;
    // 0 = guided tutorial, 1..10 = crisis timeline cycles
    maxCycles = CRISIS_EVENTS.length;
    tension = 28;
    // 0..100
    trust = 35;
    // 0..100
    decisionWindowMin = 14;
    // widens with de-escalation & treaties
    // Atmospheric model state
    modeledSootTg = 0;
    scenarioRiskSootTg = 55;
    atmosphere = computeAtmosphere(0);
    // Tutorial state: 1..4 during guided walkthrough, 0 when complete
    tutorialStep = 0;
    tutorialComplete = false;
    // Active crisis event
    activeEvent = null;
    eventResolved = false;
    eventTimerSec = 0;
    channelUsedThisCycle = false;
    deescalateUsedThisCycle = false;
    // Telemetry gap mini-challenge
    telemetryNodes = [];
    telemetryGapActive = false;
    // Treaties
    signedTreatyIds = [];
    // Concepts already explained (auto-popup once per concept)
    seenConcepts = /* @__PURE__ */ new Set();
    conceptQueue = [];
    activeConcept = null;
    // Outcome summary
    gameOverWon = true;
    gameOverHeadline = "";
    gameOverSummary = "";
    constructor() {
      super();
      this.atmosphere = computeAtmosphere(this.modeledSootTg);
    }
    startNewGame() {
      this.screen = "playing";
      this.paused = false;
      this.score = 100;
      this.lives = 3;
      this.cycle = 0;
      this.tension = 36;
      this.trust = 38;
      this.decisionWindowMin = 12;
      this.modeledSootTg = 0;
      this.scenarioRiskSootTg = 55;
      this.atmosphere = computeAtmosphere(0);
      this.signedTreatyIds = [];
      this.telemetryNodes = [];
      this.telemetryGapActive = false;
      this.channelUsedThisCycle = false;
      this.deescalateUsedThisCycle = false;
      this.seenConcepts.clear();
      this.conceptQueue = [];
      this.activeConcept = null;
      this.tutorialComplete = false;
      this.tutorialStep = 1;
      this.activeEvent = {
        id: "tut_false_alarm",
        tag: "GUIDED WALKTHROUGH",
        title: "Unverified Radar Echo \u2014 Northern Corridor",
        description: "An early-warning radar in the Northern Bloc detected a sudden high-altitude reflection. First, explore the Atmospheric Model to see what is at stake.",
        regionId: "northern",
        isFalsePositive: true,
        tensionDelta: 0,
        timeLimitSec: 0
      };
      this.eventResolved = false;
      this.eventTimerSec = 0;
      this.emit("sfx", "radar");
      this.emit("radarPing", "northern", true);
      this.emit("changed");
    }
    skipTutorial() {
      if (this.tutorialComplete) return;
      this.tutorialComplete = true;
      this.tutorialStep = 0;
      this.tension = 32;
      this.trust = 40;
      this.modeledSootTg = 15;
      this.atmosphere = computeAtmosphere(15);
      this.startCycle(1);
    }
    setModeledSoot(tg) {
      const clamped = Math.max(0, Math.min(150, Math.round(tg)));
      if (clamped === this.modeledSootTg) return;
      this.modeledSootTg = clamped;
      this.atmosphere = computeAtmosphere(clamped);
      this.emit("sfx", "tick");
      if (clamped >= 10 && !this.seenConcepts.has("stratospheric_soot")) {
        this.queueConcept("stratospheric_soot");
      } else if (clamped >= 45 && !this.seenConcepts.has("sunlight_blocking")) {
        this.queueConcept("sunlight_blocking");
      }
      if (this.tutorialStep === 1 && clamped >= 15) {
        this.tutorialStep = 2;
        this.tension = 48;
        this.activeEvent = {
          id: "tut_false_alarm",
          tag: "FALSE ALARM DRILL",
          title: "Northern Radar Alert \u2014 Verify Before Escalating!",
          description: 'Sensors show a bright flash over the Northern Bloc. It could be sunlight reflecting off high clouds. Click "Verify Radar Alert" on the Diplomatic Hotline to check!',
          regionId: "northern",
          isFalsePositive: true,
          tensionDelta: 0,
          timeLimitSec: 0
        };
        this.emit("sfx", "alert");
        this.emit("radarPing", "northern", true);
      }
      this.emit("changed");
    }
    verifyRadarAlert() {
      if (this.screen !== "playing" || !this.activeEvent || this.eventResolved) return;
      this.emit("sfx", "radar");
      this.emit("radarPing", this.activeEvent.regionId, false);
      this.emit("hotlinePulse", this.activeEvent.regionId, "eastern");
      if (this.tutorialStep === 2) {
        this.eventResolved = true;
        this.tension = Math.max(15, this.tension - 16);
        this.trust = Math.min(100, this.trust + 12);
        this.score += 50;
        this.tutorialStep = 3;
        this.activeEvent = {
          id: "tut_direct_channel",
          tag: "FALSE POSITIVE CONFIRMED",
          title: "Harmless Sun-Glint Confirmed",
          description: 'Cross-checking independent satellites confirmed it was sunlight reflecting off high-altitude ice clouds! Now click "Open Direct Channel" to reassure the Eastern Coalition.',
          regionId: "eastern",
          isFalsePositive: false,
          tensionDelta: 0,
          timeLimitSec: 0
        };
        this.queueConcept("diplomatic_hotline");
        this.emit("changed");
        return;
      }
      if (this.activeEvent.isFalsePositive) {
        this.eventResolved = true;
        this.tension = Math.max(5, this.tension - 14);
        this.trust = Math.min(100, this.trust + 10);
        this.score += 75;
        this.activeEvent = {
          ...this.activeEvent,
          tag: "VERIFIED SAFE",
          description: "Cross-check complete: confirmed false positive! Calm verification prevented accidental escalation."
        };
      } else {
        this.tension = Math.max(5, this.tension - 5);
        this.trust = Math.min(100, this.trust + 4);
        this.score += 20;
      }
      this.emit("changed");
    }
    openDirectChannel() {
      if (this.screen !== "playing") return;
      this.emit("sfx", "click");
      this.emit("hotlinePulse", "northern", "eastern");
      this.emit("hotlinePulse", "equatorial", "southern");
      if (this.tutorialStep === 3) {
        this.tension = Math.max(15, this.tension - 10);
        this.trust = Math.min(100, this.trust + 10);
        this.score += 40;
        this.tutorialStep = 4;
        this.activeEvent = {
          id: "tut_treaty",
          tag: "TREATY READY",
          title: "Sign the Direct Hotline Accord",
          description: 'With tension calm and trust rising, both blocs are ready to sign a permanent crisis hotline treaty. Click "Negotiate & Sign Treaty" below!',
          regionId: "southern",
          isFalsePositive: false,
          tensionDelta: 0,
          timeLimitSec: 0
        };
        this.emit("changed");
        return;
      }
      if (this.channelUsedThisCycle) return;
      this.channelUsedThisCycle = true;
      this.tension = Math.max(5, this.tension - 11);
      this.trust = Math.min(100, this.trust + 9);
      this.score += 35;
      if (this.activeEvent && !this.activeEvent.isFalsePositive && !this.telemetryGapActive) {
        this.eventResolved = true;
      }
      this.emit("changed");
    }
    deescalatePosture() {
      if (this.screen !== "playing" || this.deescalateUsedThisCycle) return;
      this.deescalateUsedThisCycle = true;
      this.emit("sfx", "click");
      this.tension = Math.max(5, this.tension - 12);
      this.trust = Math.min(100, this.trust + 7);
      this.decisionWindowMin = Math.min(120, this.decisionWindowMin + 8);
      this.score += 35;
      this.emit("hotlinePulse", "northern", "southern");
      this.emit("changed");
    }
    getNextTreaty() {
      return TREATIES.find((t) => !this.signedTreatyIds.includes(t.id)) ?? null;
    }
    canNegotiateTreaty() {
      const next = this.getNextTreaty();
      if (!next) return false;
      if (this.telemetryGapActive) return false;
      if (this.tutorialStep === 4) return true;
      if (this.tutorialStep > 0 && this.tutorialStep < 4) return false;
      return this.tension <= next.maxTension && this.trust >= next.minTrust;
    }
    negotiateTreaty() {
      const next = this.getNextTreaty();
      if (!next || !this.canNegotiateTreaty()) return false;
      this.signedTreatyIds.push(next.id);
      this.tension = Math.max(5, this.tension - next.tensionBonus);
      this.trust = Math.min(100, this.trust + 12);
      this.scenarioRiskSootTg = Math.max(5, this.scenarioRiskSootTg - next.sootRiskReductionTg);
      this.decisionWindowMin = Math.min(180, this.decisionWindowMin + 15);
      this.score += next.scoreBonus;
      this.emit("sfx", "treaty");
      this.emit("treatySigned", next);
      this.emit("hotlinePulse", "northern", "eastern");
      this.emit("hotlinePulse", "equatorial", "southern");
      if (this.tutorialStep === 4) {
        this.tutorialStep = 0;
        this.tutorialComplete = true;
        this.modeledSootTg = 0;
        this.atmosphere = computeAtmosphere(0);
        this.startCycle(1);
        setTimeout(() => {
          if (this.screen === "playing") {
            this.queueConcept("arms_treaty");
            this.emit("changed");
          }
        }, 2200);
        return true;
      }
      this.emit("changed");
      return true;
    }
    triggerTelemetryGap() {
      this.telemetryGapActive = true;
      this.telemetryNodes = [
        { id: 1, u: 0.36, v: 0.28, verified: false },
        { id: 2, u: 0.64, v: 0.45, verified: false },
        { id: 3, u: 0.5, v: 0.74, verified: false }
      ];
      this.emit("sfx", "alert");
      this.queueConcept("telemetry_gap");
      this.emit("changed");
    }
    calibrateTelemetryNode(nodeId) {
      if (!this.telemetryGapActive) return false;
      const node = this.telemetryNodes.find((n) => n.id === nodeId && !n.verified);
      if (!node) return false;
      node.verified = true;
      const allDone = this.telemetryNodes.every((n) => n.verified);
      this.emit("sfx", "telemetry");
      this.emit("telemetryCalibrated", nodeId, allDone);
      if (allDone) {
        this.telemetryGapActive = false;
        this.eventResolved = true;
        this.tension = Math.max(5, this.tension - 12);
        this.trust = Math.min(100, this.trust + 10);
        this.score += 90;
        if (this.activeEvent) {
          this.activeEvent = {
            ...this.activeEvent,
            tag: "TELEMETRY RESTORED",
            description: "All 3 orbital sensor relays cross-checked and calibrated! Accurate atmospheric & radar telemetry is back online."
          };
        }
      }
      this.emit("changed");
      return true;
    }
    calibrateNextUnverifiedNode() {
      const next = this.telemetryNodes.find((n) => !n.verified);
      if (!next) return false;
      return this.calibrateTelemetryNode(next.id);
    }
    startCycle(cycleNum) {
      if (cycleNum > this.maxCycles) {
        this.finishGame(true);
        return;
      }
      this.cycle = cycleNum;
      this.channelUsedThisCycle = false;
      this.deescalateUsedThisCycle = false;
      this.telemetryGapActive = false;
      this.telemetryNodes = [];
      const evt = CRISIS_EVENTS[cycleNum - 1];
      this.activeEvent = { ...evt };
      this.eventResolved = false;
      this.eventTimerSec = evt.timeLimitSec;
      const treatyShield = this.signedTreatyIds.length * 3;
      const delta = Math.max(3, evt.tensionDelta - treatyShield);
      this.tension = Math.min(100, this.tension + delta);
      if (evt.triggerTelemetryGap) {
        this.triggerTelemetryGap();
      } else {
        this.emit("sfx", "radar");
        this.emit("radarPing", evt.regionId, true);
      }
      if (evt.conceptId) {
        this.queueConcept(evt.conceptId);
      }
      this.checkTensionBounds();
      this.emit("changed");
    }
    advanceCycle() {
      if (this.screen !== "playing") return;
      if (this.tutorialStep > 0) {
        this.skipTutorial();
        return;
      }
      if (!this.eventResolved || this.telemetryGapActive) {
        this.tension = Math.min(100, this.tension + 10);
        this.trust = Math.max(5, this.trust - 6);
      } else {
        this.score += 40;
      }
      if (this.checkTensionBounds()) return;
      this.startCycle(this.cycle + 1);
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused || this.activeConcept) return;
      if (this.tutorialStep > 0) return;
      if (this.activeEvent && !this.eventResolved && this.eventTimerSec > 0) {
        this.eventTimerSec = Math.max(0, this.eventTimerSec - dt);
        const creepRate = this.telemetryGapActive ? 0.55 : 0.25;
        this.tension = Math.min(100, this.tension + creepRate * dt);
        if (this.eventTimerSec <= 0) {
          this.lives = Math.max(0, this.lives - 1);
          this.tension = Math.min(100, this.tension + 14);
          this.eventResolved = true;
          this.telemetryGapActive = false;
          this.emit("sfx", "alert");
          if (this.activeEvent) {
            this.activeEvent = {
              ...this.activeEvent,
              tag: "WINDOW MISSED",
              description: "Verification window lapsed\u2014diplomatic safeguards absorbed the spike, but tension climbed. Use hotlines to restore calm."
            };
          }
        }
        if (this.checkTensionBounds()) return;
        this.emit("changed");
      }
    }
    checkTensionBounds() {
      if (this.tension >= 100 || this.lives <= 0) {
        this.finishGame(false);
        return true;
      }
      return false;
    }
    finishGame(won) {
      this.screen = "gameover";
      this.gameOverWon = won;
      if (won) {
        const treatyCount = this.signedTreatyIds.length;
        const harvestSafe = computeAtmosphere(0).cropYieldPct;
        this.score += treatyCount * 100 + Math.round((100 - this.tension) * 2);
        this.gameOverHeadline = treatyCount >= 3 ? "Global Deterrence & Harvest Security Achieved" : "Crisis Decade Navigated Safely";
        this.gameOverSummary = `You guided all four blocs through ${this.maxCycles} critical incidents with ${treatyCount}/3 arms-reduction treaties ratified, keeping stratospheric soot at 0 Tg and protecting ${harvestSafe}% of global grain harvests.`;
      } else {
        this.modeledSootTg = Math.max(25, this.scenarioRiskSootTg);
        this.atmosphere = computeAtmosphere(this.modeledSootTg);
        this.gameOverHeadline = "Deterrence Breakdown \u2014 Atmospheric Crisis";
        this.gameOverSummary = `Unverified alerts and rising tension pushed escalation past the threshold. The modeled ${this.modeledSootTg} Tg stratospheric soot plume would cut global sunlight by ${this.atmosphere.sunlightReductionPct}% and drop grain harvests to ${this.atmosphere.cropYieldPct}%. Run a new simulation to test stronger verification and treaties.`;
      }
      this.emit("changed");
    }
    queueConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      if (!this.activeConcept) {
        this.activeConcept = CONCEPT_EXPLANATIONS[id];
        this.emit("concept", this.activeConcept);
      } else {
        this.conceptQueue.push(id);
      }
    }
    forceShowConcept(id) {
      this.activeConcept = CONCEPT_EXPLANATIONS[id];
      this.emit("concept", this.activeConcept);
      this.emit("changed");
    }
    dismissConcept() {
      const nextId = this.conceptQueue.shift();
      if (nextId) {
        this.activeConcept = CONCEPT_EXPLANATIONS[nextId];
        this.emit("concept", this.activeConcept);
      } else {
        this.activeConcept = null;
      }
      this.emit("changed");
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        player: { x: REGIONS[0].u, y: REGIONS[0].v },
        cycle: this.cycle,
        maxCycles: this.maxCycles,
        tension: Math.round(this.tension),
        trust: Math.round(this.trust),
        modeledSootTg: this.modeledSootTg,
        scenarioRiskSootTg: this.scenarioRiskSootTg,
        treatiesSigned: this.signedTreatyIds.length,
        tutorialStep: this.tutorialStep,
        telemetryGapActive: this.telemetryGapActive,
        paused: this.paused
      };
    }
  };

  // src/ui.ts
  var TUTORIAL_COPY = {
    1: {
      badge: "GUIDE 1/4",
      title: "Explore the Atmospheric Soot Model",
      body: 'Urban firestorms lift black-carbon soot into the stratosphere, where there is no rain to wash it out. Drag the "Stratospheric Soot" slider to at least 15 Tg to see how sunlight and global grain harvests react.',
      hint: "Action: Drag the Stratospheric Soot slider to 15 Tg or higher."
    },
    2: {
      badge: "GUIDE 2/4",
      title: "False-Alarm Radar Walkthrough",
      body: 'A bright infrared flash just appeared over the Northern Bloc! Early-warning radars can mistake cloud reflections for attacks ("false positives"). Never escalate blindly\u2014verify first.',
      hint: 'Action: Click "Verify Radar Alert" in the Diplomacy panel.'
    },
    3: {
      badge: "GUIDE 3/4",
      title: "De-Escalate via Direct Hotline",
      body: "Great catch! Independent satellites confirmed it was harmless sunlight on high clouds. Now use the Direct Channel to share your findings and calm tensions.",
      hint: 'Action: Click "Open Direct Channel" in the Diplomacy panel.'
    },
    4: {
      badge: "GUIDE 4/4",
      title: "Ratify Your First Deterrence Treaty",
      body: "Calm communication built mutual trust. Now lock in permanent safeguards by signing the Direct Hotline & Launch-Notice Accord.",
      hint: 'Action: Click "Negotiate & Sign Treaty" to seal the agreement.'
    }
  };
  var UIController = class {
    state;
    audio;
    mobileTab = "map";
    // Cached DOM references
    topBar = document.getElementById("top-bar");
    bannerSlot = document.getElementById("banner-slot");
    workspace = document.getElementById("hud-workspace");
    mobileTabs = document.getElementById("mobile-tabs");
    titleOverlay = document.getElementById("title-overlay");
    conceptModal = document.getElementById("concept-modal");
    glossaryModal = document.getElementById("glossary-modal");
    gameoverOverlay = document.getElementById("gameover-overlay");
    statusDot = document.getElementById("status-dot");
    phaseLabel = document.getElementById("phase-label");
    hudTension = document.getElementById("hud-tension");
    hudHarvest = document.getElementById("hud-harvest");
    hudScore = document.getElementById("hud-score");
    hudTreaties = document.getElementById("hud-treaties");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepBadge = document.getElementById("tutorial-step-badge");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialBody = document.getElementById("tutorial-body");
    tutorialHint = document.getElementById("tutorial-hint");
    telemetryAlert = document.getElementById("telemetry-alert");
    telemetryProgress = document.getElementById("telemetry-progress");
    sootSlider = document.getElementById("soot-slider");
    sootValue = document.getElementById("soot-value");
    valSunlight = document.getElementById("val-sunlight");
    valCooling = document.getElementById("val-cooling");
    barCrop = document.getElementById("bar-crop");
    valCrop = document.getElementById("val-crop");
    valSeverity = document.getElementById("val-severity");
    valRiskSoot = document.getElementById("val-risk-soot");
    projectionChart = document.getElementById("projection-chart");
    turnBadge = document.getElementById("turn-badge");
    valTensionLabel = document.getElementById("val-tension-label");
    barTension = document.getElementById("bar-tension");
    valTrust = document.getElementById("val-trust");
    valWindow = document.getElementById("val-window");
    eventTag = document.getElementById("event-tag");
    eventTimer = document.getElementById("event-timer");
    eventTitle = document.getElementById("event-title");
    eventDesc = document.getElementById("event-desc");
    btnVerifyRadar = document.getElementById("btn-verify-radar");
    btnDirectChannel = document.getElementById("btn-direct-channel");
    btnDeescalate = document.getElementById("btn-deescalate");
    btnNegotiateTreaty = document.getElementById("btn-negotiate-treaty");
    btnNextCycle = document.getElementById("btn-next-cycle");
    btnMute = document.getElementById("btn-mute");
    treatyName = document.getElementById("treaty-name");
    treatyReq = document.getElementById("treaty-req");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTakeaway = document.getElementById("concept-takeaway");
    gameoverKicker = document.getElementById("gameover-kicker");
    gameoverTitle = document.getElementById("gameover-title");
    gameoverSummary = document.getElementById("gameover-summary");
    gameoverStats = document.getElementById("gameover-stats");
    constructor(state, audio) {
      this.state = state;
      this.audio = audio;
      this.populateGlossary();
      this.bindEvents();
      this.render();
    }
    populateGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = GLOSSARY.map(
        (item) => `
      <div class="glossary-item">
        <h4>${item.term}</h4>
        <p>${item.definition}</p>
      </div>`
      ).join("");
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.state.startNewGame();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.state.startNewGame();
      });
      document.getElementById("btn-skip-tutorial").addEventListener("click", () => {
        this.audio.playClick();
        this.state.skipTutorial();
      });
      this.sootSlider.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.state.setModeledSoot(Number(this.sootSlider.value));
      });
      document.getElementById("btn-explain-soot").addEventListener("click", () => {
        this.audio.playClick();
        this.state.forceShowConcept("stratospheric_soot");
      });
      this.btnVerifyRadar.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.verifyRadarAlert();
      });
      this.btnDirectChannel.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.openDirectChannel();
      });
      this.btnDeescalate.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.deescalatePosture();
      });
      this.btnNegotiateTreaty.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.negotiateTreaty();
      });
      this.btnNextCycle.addEventListener("click", () => {
        this.audio.playClick();
        this.state.advanceCycle();
      });
      document.getElementById("btn-quick-calibrate").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.calibrateNextUnverifiedNode();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.playClick();
        this.glossaryModal.classList.remove("hidden");
        this.state.paused = true;
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.audio.playClick();
        this.glossaryModal.classList.add("hidden");
        this.state.paused = false;
      });
      document.getElementById("btn-concept-close").addEventListener("click", () => {
        this.audio.playClick();
        this.state.dismissConcept();
      });
      document.getElementById("btn-concept-glossary").addEventListener("click", () => {
        this.audio.playClick();
        this.state.dismissConcept();
        this.glossaryModal.classList.remove("hidden");
        this.state.paused = true;
      });
      this.mobileTabs.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.playClick();
          const tab = btn.dataset.tab;
          this.setMobileTab(tab);
        });
      });
      this.state.on("changed", () => this.render());
      this.state.on("concept", (exp) => this.showConceptModal(exp));
      this.state.on("sfx", (name) => {
        if (name === "click") this.audio.playClick();
        else if (name === "radar") this.audio.playRadarPing();
        else if (name === "telemetry") this.audio.playTelemetryBeep();
        else if (name === "treaty") this.audio.playTreatyChime();
        else if (name === "alert") this.audio.playAlertChime();
        else if (name === "tick") this.audio.playSliderTick();
      });
    }
    setMobileTab(tab) {
      this.mobileTab = tab;
      this.workspace.dataset.mobileTab = tab;
      this.mobileTabs.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === tab);
      });
    }
    showConceptModal(exp) {
      this.conceptKicker.textContent = exp.kicker;
      this.conceptTitle.textContent = exp.title;
      this.conceptBody.textContent = exp.body;
      this.conceptTakeaway.textContent = exp.takeaway;
      this.conceptModal.classList.remove("hidden");
    }
    render() {
      const s = this.state;
      const isPlaying = s.screen === "playing";
      const isTitle = s.screen === "title";
      const isOver = s.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.bannerSlot.classList.toggle("hidden", !isPlaying);
      this.workspace.classList.toggle("hidden", isTitle);
      this.mobileTabs.classList.toggle("hidden", !isPlaying);
      this.gameoverOverlay.classList.toggle("hidden", !isOver);
      if (!s.activeConcept) {
        this.conceptModal.classList.add("hidden");
      }
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
      const tensionRounded = Math.round(s.tension);
      this.hudTension.textContent = `${tensionRounded}%`;
      this.hudHarvest.textContent = `${s.atmosphere.cropYieldPct}%`;
      this.hudScore.textContent = String(s.score);
      this.hudTreaties.textContent = `${s.signedTreatyIds.length}/3`;
      this.phaseLabel.textContent = s.tutorialStep > 0 ? `GUIDED WALKTHROUGH ${s.tutorialStep}/4` : `CYCLE ${s.cycle}/${s.maxCycles}`;
      const dotColor = tensionRounded >= 70 ? "#ef4444" : tensionRounded >= 45 ? "#f59e0b" : "#2dd4bf";
      this.statusDot.style.background = dotColor;
      this.statusDot.style.boxShadow = `0 0 8px ${dotColor}`;
      if (isPlaying && s.tutorialStep > 0 && TUTORIAL_COPY[s.tutorialStep]) {
        const copy = TUTORIAL_COPY[s.tutorialStep];
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialStepBadge.textContent = copy.badge;
        this.tutorialTitle.textContent = copy.title;
        this.tutorialBody.textContent = copy.body;
        this.tutorialHint.textContent = copy.hint;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      if (isPlaying && s.telemetryGapActive) {
        const verified = s.telemetryNodes.filter((n) => n.verified).length;
        this.telemetryAlert.classList.remove("hidden");
        this.telemetryProgress.textContent = `${verified}/${s.telemetryNodes.length} VERIFIED`;
      } else {
        this.telemetryAlert.classList.add("hidden");
      }
      this.sootSlider.value = String(s.modeledSootTg);
      this.sootValue.textContent = `${s.modeledSootTg} Tg`;
      this.valSunlight.textContent = `-${s.atmosphere.sunlightReductionPct}%`;
      this.valCooling.textContent = `-${s.atmosphere.tempDropC.toFixed(1)}\xB0C`;
      this.valCrop.textContent = `${s.atmosphere.cropYieldPct}%`;
      this.valSeverity.textContent = s.atmosphere.severityLabel;
      this.valSeverity.style.color = s.atmosphere.severityColor;
      this.barCrop.style.width = `${s.atmosphere.cropYieldPct}%`;
      this.barCrop.style.background = s.atmosphere.severityColor;
      this.valRiskSoot.textContent = `${s.scenarioRiskSootTg} Tg`;
      this.renderProjectionChart();
      this.turnBadge.textContent = s.tutorialStep > 0 ? "TUTORIAL" : `CYCLE ${s.cycle}/${s.maxCycles}`;
      const tensionWord = tensionRounded >= 75 ? "CRITICAL" : tensionRounded >= 50 ? "HIGH" : tensionRounded >= 30 ? "ELEVATED" : "CALM";
      this.valTensionLabel.textContent = `${tensionRounded}% \u2014 ${tensionWord}`;
      this.barTension.style.width = `${tensionRounded}%`;
      this.valTrust.textContent = `${Math.round(s.trust)}%`;
      this.valWindow.textContent = `${s.decisionWindowMin} min`;
      if (s.activeEvent) {
        this.eventTag.textContent = s.activeEvent.tag;
        this.eventTitle.textContent = s.activeEvent.title;
        this.eventDesc.textContent = s.activeEvent.description;
        this.eventTimer.textContent = s.eventTimerSec > 0 && !s.eventResolved ? `${Math.ceil(s.eventTimerSec)}s` : s.eventResolved ? "RESOLVED" : "DRILL";
      }
      this.btnVerifyRadar.disabled = !isPlaying || s.eventResolved || s.tutorialStep === 1 || s.tutorialStep === 3 || s.tutorialStep === 4;
      this.btnVerifyRadar.classList.toggle("highlight-pulse", s.tutorialStep === 2);
      this.btnDirectChannel.disabled = !isPlaying || s.tutorialStep > 0 && s.tutorialStep !== 3 || s.tutorialStep === 0 && s.channelUsedThisCycle;
      this.btnDirectChannel.classList.toggle("highlight-pulse", s.tutorialStep === 3);
      this.btnDeescalate.disabled = !isPlaying || s.tutorialStep > 0 || s.deescalateUsedThisCycle;
      const nextTreaty = s.getNextTreaty();
      if (nextTreaty) {
        this.treatyName.textContent = nextTreaty.name;
        this.treatyReq.textContent = s.tutorialStep === 4 ? "Ready to ratify! Click below to apply diplomatic seal." : `Needs Tension \u2264 ${nextTreaty.maxTension}%, Trust \u2265 ${nextTreaty.minTrust}% & Clear Telemetry`;
        this.btnNegotiateTreaty.disabled = !s.canNegotiateTreaty();
        this.btnNegotiateTreaty.textContent = "Negotiate & Sign Treaty";
        this.btnNegotiateTreaty.classList.toggle("highlight-pulse", s.tutorialStep === 4);
      } else {
        this.treatyName.textContent = "All 3 Global Treaties Ratified";
        this.treatyReq.textContent = "Maximum verification & deterrence safeguards active.";
        this.btnNegotiateTreaty.disabled = true;
        this.btnNegotiateTreaty.textContent = "All Treaties Active";
        this.btnNegotiateTreaty.classList.remove("highlight-pulse");
      }
      this.btnNextCycle.disabled = !isPlaying || s.tutorialStep > 0;
      this.btnNextCycle.textContent = s.cycle >= s.maxCycles ? "Complete Assessment \u2192" : "Advance Timeline \u2192";
      if (isOver) {
        this.gameoverKicker.textContent = s.gameOverWon ? "SIMULATION COMPLETE \u2014 DETERRENCE HELD" : "SIMULATION ENDED \u2014 ESCALATION THRESHOLD";
        this.gameoverTitle.textContent = s.gameOverHeadline;
        this.gameoverSummary.textContent = s.gameOverSummary;
        this.gameoverStats.innerHTML = `
        <div class="summary-stat-box"><span>STABILITY SCORE</span><strong>${s.score}</strong></div>
        <div class="summary-stat-box"><span>TREATIES RATIFIED</span><strong>${s.signedTreatyIds.length} / 3</strong></div>
        <div class="summary-stat-box"><span>FINAL TENSION</span><strong>${tensionRounded}%</strong></div>
        <div class="summary-stat-box"><span>HARVEST FORECAST</span><strong>${s.atmosphere.cropYieldPct}%</strong></div>
      `;
      }
    }
    renderProjectionChart() {
      const timeline = this.state.atmosphere.timeline;
      const W = 280;
      const H = 105;
      const padL = 24;
      const padR = 8;
      const padT = 10;
      const padB = 20;
      const innerW = W - padL - padR;
      const innerH = H - padT - padB;
      const xFor = (idx) => padL + idx / (timeline.length - 1) * innerW;
      const yPct = (pct) => padT + innerH - pct / 100 * innerH;
      const sootPts = timeline.map((pt, i) => {
        const sootPct = Math.min(100, pt.sootTg / 150 * 100);
        return `${xFor(i).toFixed(1)},${yPct(sootPct).toFixed(1)}`;
      });
      const sootArea = `${padL},${padT + innerH} ${sootPts.join(" ")} ${xFor(timeline.length - 1).toFixed(1)},${padT + innerH}`;
      const cropPts = timeline.map((pt, i) => `${xFor(i).toFixed(1)},${yPct(pt.cropYieldPct).toFixed(1)}`).join(" ");
      this.projectionChart.innerHTML = `
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(148,184,210,0.16)" stroke-dasharray="3,3" />
      <line x1="${padL}" y1="${padT + innerH * 0.5}" x2="${W - padR}" y2="${padT + innerH * 0.5}" stroke="rgba(148,184,210,0.16)" stroke-dasharray="3,3" />
      <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="rgba(148,184,210,0.35)" />
      <polygon points="${sootArea}" fill="rgba(148,163,184,0.32)" />
      <polyline points="${sootPts.join(" ")}" fill="none" stroke="#94a3b8" stroke-width="1.8" />
      <polyline points="${cropPts}" fill="none" stroke="${this.state.atmosphere.severityColor}" stroke-width="2.4" />
      <text x="2" y="${padT + 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">100%</text>
      <text x="8" y="${padT + innerH * 0.5 + 3}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">50%</text>
      <text x="${padL}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 1</text>
      <text x="${xFor(4) - 10}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 5</text>
      <text x="${W - 30}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 10</text>
    `;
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
    void audio.preload();
    const gameState = new GameState();
    const mapScene = new MapScene();
    mapScene.setGameState(gameState);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1420",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
    new UIController(gameState, audio);
    const handle = {
      get state() {
        return gameState.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gameState.step(dt);
        }
      },
      pause() {
        gameState.paused = true;
      },
      resume() {
        gameState.paused = false;
      },
      startGame() {
        gameState.startNewGame();
      },
      setSoot(tg) {
        gameState.setModeledSoot(tg);
      },
      verifyRadar() {
        gameState.verifyRadarAlert();
      },
      openChannel() {
        gameState.openDirectChannel();
      },
      deescalate() {
        gameState.deescalatePosture();
      },
      negotiateTreaty() {
        gameState.negotiateTreaty();
      },
      calibrateNextNode() {
        gameState.calibrateNextUnverifiedNode();
      },
      advanceCycle() {
        gameState.advanceCycle();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhTN1JoUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9NYXBTY2VuZS50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9tb2RlbC50cyIsICIuLi9zcmMvc3RhdGUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1hcFNjZW5lIH0gZnJvbSAnLi9NYXBTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGUgfSBmcm9tICcuL3N0YXRlJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQ29udGludWUgd2l0aCBmYWxsYmFjayBmb250cyBpZiBmb250IGxvYWRpbmcgZmFpbHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgZ2FtZVN0YXRlID0gbmV3IEdhbWVTdGF0ZSgpO1xuICBjb25zdCBtYXBTY2VuZSA9IG5ldyBNYXBTY2VuZSgpO1xuICBtYXBTY2VuZS5zZXRHYW1lU3RhdGUoZ2FtZVN0YXRlKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxNDIwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWFwU2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3Mgc2FmZWd1YXJkXG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIG5ldyBVSUNvbnRyb2xsZXIoZ2FtZVN0YXRlLCBhdWRpbyk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lU3RhdGUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWVTdGF0ZS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lU3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBnYW1lU3RhdGUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBzZXRTb290KHRnOiBudW1iZXIpIHtcbiAgICAgIGdhbWVTdGF0ZS5zZXRNb2RlbGVkU29vdCh0Zyk7XG4gICAgfSxcbiAgICB2ZXJpZnlSYWRhcigpIHtcbiAgICAgIGdhbWVTdGF0ZS52ZXJpZnlSYWRhckFsZXJ0KCk7XG4gICAgfSxcbiAgICBvcGVuQ2hhbm5lbCgpIHtcbiAgICAgIGdhbWVTdGF0ZS5vcGVuRGlyZWN0Q2hhbm5lbCgpO1xuICAgIH0sXG4gICAgZGVlc2NhbGF0ZSgpIHtcbiAgICAgIGdhbWVTdGF0ZS5kZWVzY2FsYXRlUG9zdHVyZSgpO1xuICAgIH0sXG4gICAgbmVnb3RpYXRlVHJlYXR5KCkge1xuICAgICAgZ2FtZVN0YXRlLm5lZ290aWF0ZVRyZWF0eSgpO1xuICAgIH0sXG4gICAgY2FsaWJyYXRlTmV4dE5vZGUoKSB7XG4gICAgICBnYW1lU3RhdGUuY2FsaWJyYXRlTmV4dFVudmVyaWZpZWROb2RlKCk7XG4gICAgfSxcbiAgICBhZHZhbmNlQ3ljbGUoKSB7XG4gICAgICBnYW1lU3RhdGUuYWR2YW5jZUN5Y2xlKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzb290X3N0YXRlY3JhZnRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2RpcGxvbWFjeS5tcDMnLFxuICAgICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgICByYWRhcl9waW5nOiAnYXNzZXRzL2F1ZGlvL3JhZGFyX3Bpbmcud2F2JyxcbiAgICAgICAgdGVsZW1ldHJ5X2JlZXA6ICdhc3NldHMvYXVkaW8vdGVsZW1ldHJ5X2JlZXAud2F2JyxcbiAgICAgICAgdHJlYXR5X2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3RyZWF0eV9jaGltZS53YXYnLFxuICAgICAgICBhbGVydF9jaGltZTogJ2Fzc2V0cy9hdWRpby9hbGVydF9jaGltZS53YXYnLFxuICAgICAgICBzbGlkZXJfdGljazogJ2Fzc2V0cy9hdWRpby9zbGlkZXJfdGljay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mgb3Igb2ZmbGluZSBjb250ZXh0c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjU1LCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJhZGFyUGluZygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncmFkYXJfcGluZycsIHsgdm9sdW1lOiAwLjYsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRlbGVtZXRyeUJlZXAoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3RlbGVtZXRyeV9iZWVwJywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiA5MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHJlYXR5Q2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3RyZWF0eV9jaGltZScsIHsgdm9sdW1lOiAwLjg1LCBtaW5HYXBNczogMjUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlBbGVydENoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdhbGVydF9jaGltZScsIHsgdm9sdW1lOiAwLjU1LCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZXJUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzbGlkZXJfdGljaycsIHsgdm9sdW1lOiAwLjMsIG1pbkdhcE1zOiA3MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJFR0lPTlMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGUgfSBmcm9tICcuL3N0YXRlJztcbmltcG9ydCB0eXBlIHsgUmVnaW9uSWQsIFRyZWF0eURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTWFwVHJhbnNmb3JtIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmVnaW9uVmlzdWFsIHtcbiAgaWQ6IFJlZ2lvbklkO1xuICB1OiBudW1iZXI7XG4gIHY6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHB1bHNlUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFRlbGVtZXRyeVZpc3VhbCB7XG4gIGlkOiBudW1iZXI7XG4gIHU6IG51bWJlcjtcbiAgdjogbnVtYmVyO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBjb3JlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgU29vdENsb3VkIHtcbiAgdTogbnVtYmVyO1xuICB2OiBudW1iZXI7XG4gIHJ4OiBudW1iZXI7XG4gIHJ5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGVsbGlwc2U6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xufVxuXG5pbnRlcmZhY2UgSG90bGluZUJlYW0ge1xuICBmcm9tOiBSZWdpb25JZDtcbiAgdG86IFJlZ2lvbklkO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBnYW1lU3RhdGUhOiBHYW1lU3RhdGU7XG4gIHByaXZhdGUgd29ybGRNYXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc29vdFRpbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNvb3RDbG91ZHM6IFNvb3RDbG91ZFtdID0gW107XG4gIHByaXZhdGUgcmVnaW9uVmlzdWFsczogUmVnaW9uVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlWaXN1YWxzOiBUZWxlbWV0cnlWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHNhdGVsbGl0ZXM6IEFycmF5PHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IHBoYXNlOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IGFtcDogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgaG90bGluZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3RsaW5lQmVhbXM6IEhvdGxpbmVCZWFtW10gPSBbXTtcblxuICAvLyBEaXBsb21hdGljIFRyZWF0eSBTdGFtcCBvdmVybGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBzdGFtcEdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcFNlYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBzdGFtcFRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhbXBTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG1hcFJlY3Q6IE1hcFRyYW5zZm9ybSA9IHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNzIwIH07XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgdmlzdWFsU29vdCA9IDA7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNYXBTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0R2FtZVN0YXRlKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVTdGF0ZSA9IHN0YXRlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3JsZF9tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmxkX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyZWF0eV9zZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3RyZWF0eV9zZWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2F0ZWxsaXRlJywgJ2Fzc2V0cy9zcHJpdGVzL3NhdGVsbGl0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhZGFyX25vZGUnLCAnYXNzZXRzL3Nwcml0ZXMvcmFkYXJfbm9kZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMGIxNDIwJyk7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnJlZ2lvblZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnRlbGVtZXRyeVZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnNvb3RDbG91ZHMgPSBbXTtcbiAgICB0aGlzLnNhdGVsbGl0ZXMgPSBbXTtcbiAgICB0aGlzLmhvdGxpbmVCZWFtcyA9IFtdO1xuXG4gICAgLy8gMS4gV29ybGQgTWFwIEJhY2tncm91bmRcbiAgICB0aGlzLndvcmxkTWFwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmxkX21hcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBTdHJhdG9zcGhlcmljIFNvb3QgLyBBZXJvc29sIFBsdW1lIE92ZXJsYXkgKGRyaWZ0aW5nIGRhcmsgYXRtb3NwaGVyaWMgYmFuZHMpXG4gICAgdGhpcy5zb290VGludCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwOTBkMTQsIDApLnNldERlcHRoKDMpO1xuICAgIGNvbnN0IGNsb3VkU2VlZHMgPSBbXG4gICAgICB7IHU6IDAuMjUsIHY6IDAuMjIsIHJ4OiAwLjI2LCByeTogMC4xNCwgc3BlZWQ6IDAuMDE0LCBwaGFzZTogMC4yIH0sXG4gICAgICB7IHU6IDAuNjIsIHY6IDAuMzAsIHJ4OiAwLjMwLCByeTogMC4xNiwgc3BlZWQ6IDAuMDExLCBwaGFzZTogMS40IH0sXG4gICAgICB7IHU6IDAuNDQsIHY6IDAuNTIsIHJ4OiAwLjM0LCByeTogMC4xOCwgc3BlZWQ6IDAuMDE2LCBwaGFzZTogMi41IH0sXG4gICAgICB7IHU6IDAuODAsIHY6IDAuNjIsIHJ4OiAwLjI4LCByeTogMC4xNSwgc3BlZWQ6IDAuMDEyLCBwaGFzZTogMy43IH0sXG4gICAgICB7IHU6IDAuMzUsIHY6IDAuNzgsIHJ4OiAwLjMyLCByeTogMC4xNiwgc3BlZWQ6IDAuMDEzLCBwaGFzZTogNC45IH0sXG4gICAgICB7IHU6IDAuNzAsIHY6IDAuODQsIHJ4OiAwLjI2LCByeTogMC4xNCwgc3BlZWQ6IDAuMDEwLCBwaGFzZTogNS41IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHNlZWQgb2YgY2xvdWRTZWVkcykge1xuICAgICAgY29uc3QgZWxsaXBzZSA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMCwgMjAwLCAxMDAsIDB4MTYxYzI2LCAwKS5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMuc29vdENsb3Vkcy5wdXNoKHsgLi4uc2VlZCwgZWxsaXBzZSB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBEaXBsb21hdGljIEhvdGxpbmUgQXJjIEdyYXBoaWNzXG4gICAgdGhpcy5ob3RsaW5lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIDQuIFJlZ2lvbmFsIE5vZGVzIChOb3J0aGVybiBCbG9jLCBFYXN0ZXJuIENvYWxpdGlvbiwgRXF1YXRvcmlhbCBCZWx0LCBTb3V0aGVybiBCcmVhZGJhc2tldClcbiAgICBmb3IgKGNvbnN0IHJlZyBvZiBSRUdJT05TKSB7XG4gICAgICBjb25zdCBwdWxzZVJpbmcgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDAsIDAsIDI0LCAweDM4YmRmOCwgMC4xNClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjgpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAncmFkYXJfbm9kZScpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSgzOCwgMzgpXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDEzMCwgMjAsIDB4MGIxNjI0LCAwLjg1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHg0Yjc4OTYsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDkpO1xuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgcmVnLnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2U2ZjBmOCcsXG4gICAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgICAgdGhpcy5yZWdpb25WaXN1YWxzLnB1c2goe1xuICAgICAgICBpZDogcmVnLmlkLFxuICAgICAgICB1OiByZWcudSxcbiAgICAgICAgdjogcmVnLnYsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcHVsc2VSaW5nLFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA1LiBPcmJpdGluZyBUZWxlbWV0cnkgU2F0ZWxsaXRlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBzYXQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3NhdGVsbGl0ZScpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSg0MCwgMjApXG4gICAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgICAgLnNldEFscGhhKDAuOTIpO1xuICAgICAgdGhpcy5zYXRlbGxpdGVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNhdCxcbiAgICAgICAgcGhhc2U6IGkgKiBNYXRoLlBJLFxuICAgICAgICBzcGVlZDogMC4wODUgKyBpICogMC4wMjUsXG4gICAgICAgIGFtcDogMC4yMiArIGkgKiAwLjA2LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNi4gRm9ybWFsIERpcGxvbWF0aWMgVHJlYXR5IFN0YW1wIEFuaW1hdGlvbiBDb250YWluZXJcbiAgICB0aGlzLnN0YW1wR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjUpLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDApO1xuICAgIHRoaXMuc3RhbXBSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMTA4LCAweDE1NWU2MywgMC4xOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg0LCAweGU1Yjk1YywgMC45KTtcbiAgICB0aGlzLnN0YW1wU2VhbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cmVhdHlfc2VhbCcpLnNldERpc3BsYXlTaXplKDE3NiwgMTc2KTtcbiAgICBjb25zdCBiYW5uZXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDExOCwgMzEwLCA0OCwgMHgwZDFmMmQsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlNWI5NWMsIDAuOSk7XG4gICAgdGhpcy5zdGFtcFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwOCwgJ1RSRUFUWSBSQVRJRklFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTViOTVjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YW1wU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEyOCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNjY2ZiZjEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc3RhbXBHcm91cC5hZGQoW3RoaXMuc3RhbXBSaW5nLCB0aGlzLnN0YW1wU2VhbCwgYmFubmVyQmcsIHRoaXMuc3RhbXBUaXRsZSwgdGhpcy5zdGFtcFN1Yl0pO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIEdhbWVTdGF0ZSBldmVudHNcbiAgICB0aGlzLmJpbmRTdGF0ZUV2ZW50cygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dE1hcCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRNYXAodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudW5iaW5kU3RhdGVFdmVudHMoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25DaGFuZ2VkID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuc3luY1RlbGVtZXRyeU5vZGVzKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvbkhvdGxpbmVQdWxzZSA9IChmcm9tOiBSZWdpb25JZCwgdG86IFJlZ2lvbklkKTogdm9pZCA9PiB7XG4gICAgdGhpcy5ob3RsaW5lQmVhbXMucHVzaCh7IGZyb20sIHRvLCBsaWZlOiAyLjQsIG1heExpZmU6IDIuNCB9KTtcbiAgfTtcblxuICBwcml2YXRlIG9uUmFkYXJQaW5nID0gKHJlZ2lvbklkOiBSZWdpb25JZCwgaXNBbGVydDogYm9vbGVhbik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHJ2ID0gdGhpcy5yZWdpb25WaXN1YWxzLmZpbmQoKHIpID0+IHIuaWQgPT09IHJlZ2lvbklkKTtcbiAgICBpZiAoIXJ2KSByZXR1cm47XG4gICAgY29uc3QgY29sb3IgPSBpc0FsZXJ0ID8gMHhmNTllMGIgOiAweDJkZDRiZjtcbiAgICBjb25zdCB3YXZlID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUocnYuc3ByaXRlLngsIHJ2LnNwcml0ZS55LCAxOCwgY29sb3IsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgY29sb3IsIDAuOTUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB3YXZlLFxuICAgICAgc2NhbGU6IDMuNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDExMDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHdhdmUuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9O1xuXG4gIHByaXZhdGUgb25UcmVhdHlTaWduZWQgPSAodHJlYXR5OiBUcmVhdHlEZWYpOiB2b2lkID0+IHtcbiAgICB0aGlzLnBsYXlUcmVhdHlTdGFtcCh0cmVhdHkpO1xuICB9O1xuXG4gIHByaXZhdGUgYmluZFN0YXRlRXZlbnRzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5nYW1lU3RhdGUpIHJldHVybjtcbiAgICB0aGlzLmdhbWVTdGF0ZS5vbignY2hhbmdlZCcsIHRoaXMub25DaGFuZ2VkKTtcbiAgICB0aGlzLmdhbWVTdGF0ZS5vbignaG90bGluZVB1bHNlJywgdGhpcy5vbkhvdGxpbmVQdWxzZSk7XG4gICAgdGhpcy5nYW1lU3RhdGUub24oJ3JhZGFyUGluZycsIHRoaXMub25SYWRhclBpbmcpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLm9uKCd0cmVhdHlTaWduZWQnLCB0aGlzLm9uVHJlYXR5U2lnbmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5iaW5kU3RhdGVFdmVudHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmdhbWVTdGF0ZSkgcmV0dXJuO1xuICAgIHRoaXMuZ2FtZVN0YXRlLm9mZignY2hhbmdlZCcsIHRoaXMub25DaGFuZ2VkKTtcbiAgICB0aGlzLmdhbWVTdGF0ZS5vZmYoJ2hvdGxpbmVQdWxzZScsIHRoaXMub25Ib3RsaW5lUHVsc2UpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLm9mZigncmFkYXJQaW5nJywgdGhpcy5vblJhZGFyUGluZyk7XG4gICAgdGhpcy5nYW1lU3RhdGUub2ZmKCd0cmVhdHlTaWduZWQnLCB0aGlzLm9uVHJlYXR5U2lnbmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVRyZWF0eVN0YW1wKHRyZWF0eTogVHJlYXR5RGVmKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjU7XG4gICAgdGhpcy5zdGFtcEdyb3VwLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgdGhpcy5zdGFtcFN1Yi5zZXRUZXh0KHRyZWF0eS5uYW1lKTtcbiAgICB0aGlzLnN0YW1wR3JvdXAuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKS5zZXRTY2FsZSgyLjEpLnNldEFuZ2xlKC0xMik7XG4gICAgdGhpcy5zdGFtcFJpbmcuc2V0U2NhbGUoMC44KS5zZXRBbHBoYSgwLjk1KTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZihbdGhpcy5zdGFtcEdyb3VwLCB0aGlzLnN0YW1wUmluZ10pO1xuXG4gICAgLy8gSW1wYWN0IHNsYW0gb250byB0aGUgbWFwXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBHcm91cCxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgYW5nbGU6IDAsXG4gICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIEV4cGFuZGluZyBjYWxtIGNvbmZpcm1hdGlvbiByaW5nXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBSaW5nLFxuICAgICAgc2NhbGU6IDEuNzUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMTAwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBIb2xkIGJyaWVmbHkgdGhlbiBmYWRlIGdyYWNlZnVsbHlcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zdGFtcEdyb3VwLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogMTkwMCxcbiAgICAgIGR1cmF0aW9uOiA1MDAsXG4gICAgICBlYXNlOiAnU2luZS5Jbk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhbXBHcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUZWxlbWV0cnlOb2RlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZ2FtZVN0YXRlKSByZXR1cm47XG5cbiAgICAvLyBDbGVhciBvbGQgdmlzdWFscyBpZiB0ZWxlbWV0cnkgZ2FwIGVuZGVkXG4gICAgaWYgKCF0aGlzLmdhbWVTdGF0ZS50ZWxlbWV0cnlHYXBBY3RpdmUpIHtcbiAgICAgIGlmICh0aGlzLnRlbGVtZXRyeVZpc3VhbHMubGVuZ3RoID4gMCkge1xuICAgICAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGVsZW1ldHJ5VmlzdWFscykge1xuICAgICAgICAgIHR2LnJpbmcuZGVzdHJveSgpO1xuICAgICAgICAgIHR2LmNvcmUuZGVzdHJveSgpO1xuICAgICAgICAgIHR2LmxhYmVsLmRlc3Ryb3koKTtcbiAgICAgICAgICB0di5oaXRab25lLmRlc3Ryb3koKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnRlbGVtZXRyeVZpc3VhbHMgPSBbXTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgdmlzdWFscyBpZiBuZWVkZWRcbiAgICBpZiAodGhpcy50ZWxlbWV0cnlWaXN1YWxzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuZ2FtZVN0YXRlLnRlbGVtZXRyeU5vZGVzKSB7XG4gICAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUoMCwgMCwgMjgsIDB4ZjU5ZTBiLCAwLjE2KVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGY1OWUwYiwgMC45NSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTUpO1xuICAgICAgICBjb25zdCBjb3JlID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDksIDB4ZmJiZjI0LCAxKS5zZXREZXB0aCgxNik7XG4gICAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCAnVkVSSUZZJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmVmM2M3JyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM3ODM1MGYnLFxuICAgICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAgICAgLy8gR2VuZXJvdXMgNTZ4NTYgdG91Y2ggdGFyZ2V0IGZvciBwaG9uZSAmIGRlc2t0b3BcbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUoMCwgMCwgNjQsIDY0KVxuICAgICAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICAgIGNvbnN0IG5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZ2FtZVN0YXRlLmNhbGlicmF0ZVRlbGVtZXRyeU5vZGUobm9kZUlkKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdGhpcy50ZWxlbWV0cnlWaXN1YWxzLnB1c2goe1xuICAgICAgICAgIGlkOiBub2RlLmlkLFxuICAgICAgICAgIHU6IG5vZGUudSxcbiAgICAgICAgICB2OiBub2RlLnYsXG4gICAgICAgICAgcmluZyxcbiAgICAgICAgICBjb3JlLFxuICAgICAgICAgIGxhYmVsLFxuICAgICAgICAgIGhpdFpvbmUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5wb3NpdGlvblRlbGVtZXRyeU5vZGVzKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHZlcmlmaWVkIHN0eWxpbmdcbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGVsZW1ldHJ5VmlzdWFscykge1xuICAgICAgY29uc3QgZGF0YSA9IHRoaXMuZ2FtZVN0YXRlLnRlbGVtZXRyeU5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IHR2LmlkKTtcbiAgICAgIGlmIChkYXRhPy52ZXJpZmllZCkge1xuICAgICAgICB0di5yaW5nLnNldEZpbGxTdHlsZSgweDJkZDRiZiwgMC4xNSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyZGQ0YmYsIDAuOSk7XG4gICAgICAgIHR2LmNvcmUuc2V0RmlsbFN0eWxlKDB4MmRkNGJmLCAxKTtcbiAgICAgICAgdHYubGFiZWwuc2V0VGV4dCgnT0snKS5zZXRTdHlsZSh7IGJhY2tncm91bmRDb2xvcjogJyMxMTVlNTknLCBjb2xvcjogJyNjY2ZiZjEnIH0pO1xuICAgICAgICB0di5oaXRab25lLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXZUb1NjcmVlbih1OiBudW1iZXIsIHY6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWFwUmVjdC54ICsgdSAqIHRoaXMubWFwUmVjdC53LFxuICAgICAgeTogdGhpcy5tYXBSZWN0LnkgKyB2ICogdGhpcy5tYXBSZWN0LmgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TWFwKHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBhc3BlY3QgPSB0ZXhXIC8gdGV4SDtcblxuICAgIC8vIE9uIGRlc2t0b3AsIGZpdCBtYXAgaW5zaWRlIHRoZSBvcGVuIGNlbnRlciB6b25lIGJldHdlZW4gbGVmdC9yaWdodCBwYW5lbHMgc28gYWxsIDQgYmxvY3MgYXJlIHVub2JzdHJ1Y3RlZFxuICAgIGNvbnN0IGlzV2lkZSA9IHZpZXdXID49IDk2MCAmJiB2aWV3SCA+PSA1MDA7XG4gICAgY29uc3QgYXZhaWxXID0gaXNXaWRlID8gTWF0aC5tYXgoNDYwLCB2aWV3VyAtIDU4MCkgOiB2aWV3VyAqIDAuOTg7XG4gICAgY29uc3QgYXZhaWxIID0gdmlld0ggLSA5NjtcblxuICAgIGxldCBkcmF3VyA9IGF2YWlsVztcbiAgICBsZXQgZHJhd0ggPSBkcmF3VyAvIGFzcGVjdDtcbiAgICBpZiAoZHJhd0ggPiBhdmFpbEgpIHtcbiAgICAgIGRyYXdIID0gYXZhaWxIO1xuICAgICAgZHJhd1cgPSBkcmF3SCAqIGFzcGVjdDtcbiAgICB9XG5cbiAgICBjb25zdCBjeCA9IHZpZXdXICogMC41O1xuICAgIGNvbnN0IGN5ID0gdmlld0ggKiAwLjU0O1xuXG4gICAgdGhpcy5tYXBSZWN0ID0ge1xuICAgICAgeDogY3ggLSBkcmF3VyAqIDAuNSxcbiAgICAgIHk6IGN5IC0gZHJhd0ggKiAwLjUsXG4gICAgICB3OiBkcmF3VyxcbiAgICAgIGg6IGRyYXdILFxuICAgIH07XG5cbiAgICB0aGlzLndvcmxkTWFwLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0RGlzcGxheVNpemUoZHJhd1csIGRyYXdIKTtcbiAgICB0aGlzLnNvb3RUaW50LnNldFBvc2l0aW9uKHZpZXdXICogMC41LCB2aWV3SCAqIDAuNSkuc2V0U2l6ZSh2aWV3Vywgdmlld0gpO1xuXG4gICAgLy8gUG9zaXRpb24gcmVnaW9uc1xuICAgIGZvciAoY29uc3QgcnYgb2YgdGhpcy5yZWdpb25WaXN1YWxzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnV2VG9TY3JlZW4ocnYudSwgcnYudik7XG4gICAgICBydi5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHJ2LnB1bHNlUmluZy5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgY29uc3QgbGFiZWxXID0gcnYubGFiZWxUZXh0LndpZHRoICsgMTQ7XG4gICAgICBjb25zdCBjbGFtcGVkWCA9IFBoYXNlci5NYXRoLkNsYW1wKHBvcy54LCBsYWJlbFcgKiAwLjUgKyA4LCB2aWV3VyAtIGxhYmVsVyAqIDAuNSAtIDgpO1xuICAgICAgcnYubGFiZWxCZy5zZXRQb3NpdGlvbihjbGFtcGVkWCwgcG9zLnkgKyAyNyk7XG4gICAgICBydi5sYWJlbFRleHQuc2V0UG9zaXRpb24oY2xhbXBlZFgsIHBvcy55ICsgMjcpO1xuICAgICAgcnYubGFiZWxCZy5zZXRTaXplKGxhYmVsVywgMTgpO1xuICAgIH1cblxuICAgIHRoaXMucG9zaXRpb25UZWxlbWV0cnlOb2RlcygpO1xuICAgIHRoaXMuc3RhbXBHcm91cC5zZXRQb3NpdGlvbih2aWV3VyAqIDAuNSwgdmlld0ggKiAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvblRlbGVtZXRyeU5vZGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdHYgb2YgdGhpcy50ZWxlbWV0cnlWaXN1YWxzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnV2VG9TY3JlZW4odHYudSwgdHYudik7XG4gICAgICB0di5yaW5nLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB0di5jb3JlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB0di5sYWJlbC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgKyAzMCk7XG4gICAgICB0di5oaXRab25lLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5nYW1lU3RhdGUpIHtcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLnN0ZXAoZHQpO1xuXG4gICAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSB2aXN1YWwgc3RyYXRvc3BoZXJpYyBzb290IGRlbnNpdHlcbiAgICAgIGNvbnN0IHRhcmdldFNvb3QgPSB0aGlzLmdhbWVTdGF0ZS5tb2RlbGVkU29vdFRnO1xuICAgICAgdGhpcy52aXN1YWxTb290ICs9ICh0YXJnZXRTb290IC0gdGhpcy52aXN1YWxTb290KSAqIE1hdGgubWluKDEsIGR0ICogNC41KTtcbiAgICB9XG5cbiAgICAvLyAxLiBVcGRhdGUgU3RyYXRvc3BoZXJpYyBTb290IFBsdW1lIE92ZXJsYXlcbiAgICBjb25zdCBzb290Tm9ybSA9IE1hdGgubWluKDEsIHRoaXMudmlzdWFsU29vdCAvIDE1MCk7XG4gICAgdGhpcy5zb290VGludC5zZXRGaWxsU3R5bGUoMHgwNjA5MGYsIHNvb3ROb3JtICogMC42Mik7XG5cbiAgICBmb3IgKGNvbnN0IGNsb3VkIG9mIHRoaXMuc29vdENsb3Vkcykge1xuICAgICAgY2xvdWQudSA9IChjbG91ZC51ICsgY2xvdWQuc3BlZWQgKiBkdCkgJSAxLjI7XG4gICAgICBjb25zdCB3cmFwcGVkVSA9IGNsb3VkLnUgLSAwLjE7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnV2VG9TY3JlZW4oXG4gICAgICAgIHdyYXBwZWRVLFxuICAgICAgICBjbG91ZC52ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC40ICsgY2xvdWQucGhhc2UpICogMC4wMlxuICAgICAgKTtcbiAgICAgIGNvbnN0IHNjYWxlR3JvdyA9IDAuNiArIHNvb3ROb3JtICogMC45O1xuICAgICAgY2xvdWQuZWxsaXBzZVxuICAgICAgICAuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KVxuICAgICAgICAuc2V0U2l6ZSh0aGlzLm1hcFJlY3QudyAqIGNsb3VkLnJ4ICogc2NhbGVHcm93LCB0aGlzLm1hcFJlY3QuaCAqIGNsb3VkLnJ5ICogc2NhbGVHcm93KVxuICAgICAgICAuc2V0RmlsbFN0eWxlKDB4MTAxNTFmLCBzb290Tm9ybSAqIDAuNTgpO1xuICAgIH1cblxuICAgIC8vIDIuIFB1bHNlIFJlZ2lvbmFsIFJhZGFyIE5vZGVzIGJhc2VkIG9uIGFjdGl2ZSBhbGVydCAmIHRlbnNpb25cbiAgICBjb25zdCBhY3RpdmVSZWdpb24gPSB0aGlzLmdhbWVTdGF0ZT8uYWN0aXZlRXZlbnQ/LnJlZ2lvbklkO1xuICAgIGNvbnN0IGlzQWxlcnRVbnJlc29sdmVkID0gQm9vbGVhbihcbiAgICAgIHRoaXMuZ2FtZVN0YXRlICYmIHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmdhbWVTdGF0ZS5ldmVudFJlc29sdmVkXG4gICAgKTtcblxuICAgIGZvciAoY29uc3QgcnYgb2YgdGhpcy5yZWdpb25WaXN1YWxzKSB7XG4gICAgICBjb25zdCBpc0ZvY3VzZWQgPSBhY3RpdmVSZWdpb24gPT09IHJ2LmlkICYmIGlzQWxlcnRVbnJlc29sdmVkO1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogKGlzRm9jdXNlZCA/IDUuMiA6IDIuMSkpICogKGlzRm9jdXNlZCA/IDAuMjUgOiAwLjA5KTtcbiAgICAgIHJ2LnB1bHNlUmluZy5zZXRTY2FsZShwdWxzZSk7XG5cbiAgICAgIGlmIChpc0ZvY3VzZWQpIHtcbiAgICAgICAgcnYucHVsc2VSaW5nLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmNTllMGIsIDAuOTUpLnNldEZpbGxTdHlsZSgweGY1OWUwYiwgMC4yMik7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZ2FtZVN0YXRlICYmIHRoaXMuZ2FtZVN0YXRlLnRlbnNpb24gPj0gNzApIHtcbiAgICAgICAgcnYucHVsc2VSaW5nLnNldFN0cm9rZVN0eWxlKDIsIDB4ZWY0NDQ0LCAwLjg1KS5zZXRGaWxsU3R5bGUoMHhlZjQ0NDQsIDAuMTQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcnYucHVsc2VSaW5nLnNldFN0cm9rZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjc1KS5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDAuMTIpO1xuICAgICAgfVxuICAgICAgcnYuc3ByaXRlLnNldEFuZ2xlKHRoaXMuZWxhcHNlZCAqIDgpO1xuICAgIH1cblxuICAgIC8vIDMuIE9yYml0IFRlbGVtZXRyeSBTYXRlbGxpdGVzXG4gICAgZm9yIChjb25zdCBzYXQgb2YgdGhpcy5zYXRlbGxpdGVzKSB7XG4gICAgICBjb25zdCBwcm9nID0gKHRoaXMuZWxhcHNlZCAqIHNhdC5zcGVlZCArIHNhdC5waGFzZSAvIChNYXRoLlBJICogMikpICUgMTtcbiAgICAgIGNvbnN0IHUgPSBwcm9nO1xuICAgICAgY29uc3QgdiA9IDAuNDggKyBNYXRoLnNpbihwcm9nICogTWF0aC5QSSAqIDIgKyBzYXQucGhhc2UpICogc2F0LmFtcDtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMudXZUb1NjcmVlbih1LCB2KTtcbiAgICAgIHNhdC5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIGNvbnN0IHNsb3BlID0gTWF0aC5jb3MocHJvZyAqIE1hdGguUEkgKiAyICsgc2F0LnBoYXNlKSAqIHNhdC5hbXAgKiAxLjQ7XG4gICAgICBzYXQuc3ByaXRlLnNldFJvdGF0aW9uKE1hdGguYXRhbjIoc2xvcGUsIDEpKTtcbiAgICB9XG5cbiAgICAvLyA0LiBGbGlja2VyIFVudmVyaWZpZWQgVGVsZW1ldHJ5IEdhcCBOb2Rlc1xuICAgIGlmICh0aGlzLnRlbGVtZXRyeVZpc3VhbHMubGVuZ3RoID4gMCAmJiB0aGlzLmdhbWVTdGF0ZT8udGVsZW1ldHJ5R2FwQWN0aXZlKSB7XG4gICAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGVsZW1ldHJ5VmlzdWFscykge1xuICAgICAgICBjb25zdCBkYXRhID0gdGhpcy5nYW1lU3RhdGUudGVsZW1ldHJ5Tm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gdHYuaWQpO1xuICAgICAgICBpZiAoZGF0YSAmJiAhZGF0YS52ZXJpZmllZCkge1xuICAgICAgICAgIGNvbnN0IHMgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNyArIHR2LmlkKSAqIDAuMTY7XG4gICAgICAgICAgdHYucmluZy5zZXRTY2FsZShzKTtcbiAgICAgICAgICB0di5jb3JlLnNldEFscGhhKDAuNTUgKyBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA5ICsgdHYuaWQpKSAqIDAuNDUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUmVuZGVyIERpcGxvbWF0aWMgSG90bGluZSBBcmNzXG4gICAgdGhpcy5ob3RsaW5lR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaG90bGluZUJlYW1zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiZWFtID0gdGhpcy5ob3RsaW5lQmVhbXNbaV07XG4gICAgICBiZWFtLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYmVhbS5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5ob3RsaW5lQmVhbXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJBID0gdGhpcy5yZWdpb25WaXN1YWxzLmZpbmQoKHIpID0+IHIuaWQgPT09IGJlYW0uZnJvbSk7XG4gICAgICBjb25zdCByQiA9IHRoaXMucmVnaW9uVmlzdWFscy5maW5kKChyKSA9PiByLmlkID09PSBiZWFtLnRvKTtcbiAgICAgIGlmICghckEgfHwgIXJCKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCBiZWFtLmxpZmUgLyAwLjYpO1xuICAgICAgY29uc3QgbWlkWCA9IChyQS5zcHJpdGUueCArIHJCLnNwcml0ZS54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFkgPSBNYXRoLm1pbihyQS5zcHJpdGUueSwgckIuc3ByaXRlLnkpIC0gNTU7XG4gICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIockEuc3ByaXRlLngsIHJBLnNwcml0ZS55KSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIobWlkWCwgbWlkWSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHJCLnNwcml0ZS54LCByQi5zcHJpdGUueSlcbiAgICAgICk7XG4gICAgICB0aGlzLmhvdGxpbmVHZngubGluZVN0eWxlKDMsIDB4MmRkNGJmLCBhbHBoYSAqIDAuODUpO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLmhvdGxpbmVHZngsIDI0KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRFeHBsYW5hdGlvbixcbiAgQ29uY2VwdElkLFxuICBDcmlzaXNFdmVudERlZixcbiAgR2xvc3NhcnlFbnRyeSxcbiAgUmVnaW9uRGVmLFxuICBUcmVhdHlEZWYsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkVHSU9OUzogUmVnaW9uRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ25vcnRoZXJuJyxcbiAgICBuYW1lOiAnTm9ydGhlcm4gQmxvYycsXG4gICAgc2hvcnROYW1lOiAnTk9SVEhFUk4gQkxPQycsXG4gICAgdTogMC40MCxcbiAgICB2OiAwLjIxLFxuICAgIGdyYWluU2hhcmVQY3Q6IDMyLFxuICAgIHJvbGU6ICdIaWdoLWxhdGl0dWRlIGVhcmx5LXdhcm5pbmcgcmFkYXIgYXJyYXkgJiBtYWpvciB3aGVhdCBwcm9kdWNlcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Vhc3Rlcm4nLFxuICAgIG5hbWU6ICdFYXN0ZXJuIENvYWxpdGlvbicsXG4gICAgc2hvcnROYW1lOiAnRUFTVEVSTiBDT0FMSVRJT04nLFxuICAgIHU6IDAuODYsXG4gICAgdjogMC4zOSxcbiAgICBncmFpblNoYXJlUGN0OiAyOCxcbiAgICByb2xlOiAnQ29hc3RhbCBkaXBsb21hdGljIGh1YiAmIG9yYml0YWwgdGVsZW1ldHJ5IGNlbnRlcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VxdWF0b3JpYWwnLFxuICAgIG5hbWU6ICdFcXVhdG9yaWFsIEJlbHQnLFxuICAgIHNob3J0TmFtZTogJ0VRVUFUT1JJQUwgQkVMVCcsXG4gICAgdTogMC40NyxcbiAgICB2OiAwLjU0LFxuICAgIGdyYWluU2hhcmVQY3Q6IDE4LFxuICAgIHJvbGU6ICdUcmFkZSBzdHJhaXRzICYgbW9uc29vbi1kZXBlbmRlbnQgcmljZSBhZ3JpY3VsdHVyZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvdXRoZXJuJyxcbiAgICBuYW1lOiAnU291dGhlcm4gQnJlYWRiYXNrZXQnLFxuICAgIHNob3J0TmFtZTogJ1NPVVRIRVJOIEJSRUFEQkFTS0VUJyxcbiAgICB1OiAwLjQ4LFxuICAgIHY6IDAuODYsXG4gICAgZ3JhaW5TaGFyZVBjdDogMjIsXG4gICAgcm9sZTogJ0ZhciBmcm9tIGFueSBjb25mbGljdCB6b25lLCB5ZXQgZGVlcGx5IGFmZmVjdGVkIGJ5IHN0cmF0b3NwaGVyaWMgc29vdCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFJFQVRJRVM6IFRyZWF0eURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdob3RsaW5lX2FjY29yZCcsXG4gICAgbmFtZTogJ0RpcmVjdCBIb3RsaW5lICYgTGF1bmNoLU5vdGljZSBBY2NvcmQnLFxuICAgIGRlc2NyaXB0aW9uOiAnRXN0YWJsaXNoZXMgMjQvNyBjcmlzaXMgY29tbXVuaWNhdGlvbiBsaW5lcyBhbmQgbWFuZGF0b3J5IG1pc3NpbGUtdGVzdCBub3RpZmljYXRpb25zLicsXG4gICAgbWF4VGVuc2lvbjogNTUsXG4gICAgbWluVHJ1c3Q6IDM1LFxuICAgIHNvb3RSaXNrUmVkdWN0aW9uVGc6IDE1LFxuICAgIHRlbnNpb25Cb251czogMTQsXG4gICAgc2NvcmVCb251czogMTIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWFsZXJ0X3BhY3QnLFxuICAgIG5hbWU6ICdUYWN0aWNhbCBEZS1BbGVydGluZyAmIFN0YW5kLURvd24gUGFjdCcsXG4gICAgZGVzY3JpcHRpb246ICdSZW1vdmVzIGhhaXItdHJpZ2dlciBsYXVuY2ggcmVhZGluZXNzLCB3aWRlbmluZyBodW1hbiB2ZXJpZmljYXRpb24gdGltZSBmcm9tIG1pbnV0ZXMgdG8gaG91cnMuJyxcbiAgICBtYXhUZW5zaW9uOiA0NSxcbiAgICBtaW5UcnVzdDogNTUsXG4gICAgc29vdFJpc2tSZWR1Y3Rpb25UZzogMjAsXG4gICAgdGVuc2lvbkJvbnVzOiAxNixcbiAgICBzY29yZUJvbnVzOiAxNjAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsb2JhbF92ZXJpZmljYXRpb24nLFxuICAgIG5hbWU6ICdHbG9iYWwgQXJtcy1SZWR1Y3Rpb24gJiBWZXJpZmljYXRpb24gVHJlYXR5JyxcbiAgICBkZXNjcmlwdGlvbjogJ0RlZXAgdmVyaWZpZWQgcmVkdWN0aW9ucyBpbiBhY3RpdmUgYXJzZW5hbHMgd2l0aCBzaGFyZWQgb3JiaXRhbCBtb25pdG9yaW5nIGZvciBsYXN0aW5nIHBlYWNlLicsXG4gICAgbWF4VGVuc2lvbjogMzUsXG4gICAgbWluVHJ1c3Q6IDc1LFxuICAgIHNvb3RSaXNrUmVkdWN0aW9uVGc6IDIwLFxuICAgIHRlbnNpb25Cb251czogMjAsXG4gICAgc2NvcmVCb251czogMjIwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfRVhQTEFOQVRJT05TOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RXhwbGFuYXRpb24+ID0ge1xuICBzdHJhdG9zcGhlcmljX3Nvb3Q6IHtcbiAgICBpZDogJ3N0cmF0b3NwaGVyaWNfc29vdCcsXG4gICAga2lja2VyOiAnQVRNT1NQSEVSSUMgU0NJRU5DRScsXG4gICAgdGl0bGU6ICdTdHJhdG9zcGhlcmljIFNvb3QgSW5qZWN0aW9uJyxcbiAgICBib2R5OiAnV2hlbiBtYXNzaXZlIHVyYmFuIGZpcmVzIGJ1cm4gc2ltdWx0YW5lb3VzbHksIHJpc2luZyBoZWF0IGxpZnRzIG1pbGxpb25zIG9mIHRvbnMgb2YgZGFyayBibGFjay1jYXJib24gc29vdCBhYm92ZSB0aGUgcmFpbiBjbG91ZHMgaW50byB0aGUgc3RyYXRvc3BoZXJlICgxMFx1MjAxMzUwIGttIHVwKS4gQmVjYXVzZSB0aGVyZSBpcyBubyByYWluIGluIHRoZSBzdHJhdG9zcGhlcmUgdG8gd2FzaCBwYXJ0aWNsZXMgZG93biwgc29vdCBzcHJlYWRzIHdvcmxkd2lkZSBhbmQgbGluZ2VycyBmb3IgNSB0byAxMCB5ZWFycy4nLFxuICAgIHRha2Vhd2F5OiAnS2V5IElkZWE6IFNvb3QgdHJhcHBlZCBhYm92ZSB0aGUgY2xvdWRzIGNvb2xzIHRoZSB3aG9sZSBwbGFuZXQsIG5vdCBqdXN0IG9uZSByZWdpb24uJyxcbiAgfSxcbiAgc3VubGlnaHRfYmxvY2tpbmc6IHtcbiAgICBpZDogJ3N1bmxpZ2h0X2Jsb2NraW5nJyxcbiAgICBraWNrZXI6ICdDTElNQVRFIFBIWVNJQ1MnLFxuICAgIHRpdGxlOiAnU3VubGlnaHQgQmxvY2tpbmcgJiBDb29saW5nJyxcbiAgICBib2R5OiAnRGFyayBzb290IHBhcnRpY2xlcyBhYnNvcmIgaW5jb21pbmcgc3VubGlnaHQgaGlnaCBpbiB0aGUgYXRtb3NwaGVyZSBiZWZvcmUgaXQgY2FuIHdhcm0gRWFydGhcdTIwMTlzIHN1cmZhY2UuIEJsb2NraW5nIGV2ZW4gMTUlXHUyMDEzMzAlIG9mIHN1bmxpZ2h0IGRyb3BzIGdsb2JhbCB0ZW1wZXJhdHVyZXMgYnkgc2V2ZXJhbCBkZWdyZWVzXHUyMDE0YnJpbmdpbmcgZnJvc3QgZHVyaW5nIHN1bW1lciBtb250aHMuJyxcbiAgICB0YWtlYXdheTogJ0tleSBJZGVhOiBMZXNzIHN1bmxpZ2h0IHJlYWNoaW5nIHRoZSBncm91bmQgbWVhbnMgc2hvcnRlciwgY29sZGVyIGdyb3dpbmcgc2Vhc29ucy4nLFxuICB9LFxuICBjcm9wX3lpZWxkOiB7XG4gICAgaWQ6ICdjcm9wX3lpZWxkJyxcbiAgICBraWNrZXI6ICdHTE9CQUwgRk9PRCBTRUNVUklUWScsXG4gICAgdGl0bGU6ICdHbG9iYWwgQ3JvcC1ZaWVsZCBTZW5zaXRpdml0eScsXG4gICAgYm9keTogJ1N0YXBsZSBjcm9wcyBsaWtlIHdoZWF0LCBjb3JuLCByaWNlLCBhbmQgc295YmVhbnMgbmVlZCBzdGVhZHkgd2FybXRoIGFuZCBzdW5saWdodCB0byByaXBlbi4gRXZlbiByZWdpb25zIHRob3VzYW5kcyBvZiBtaWxlcyBmcm9tIGFueSBjb25mbGljdFx1MjAxNGxpa2UgdGhlIFNvdXRoZXJuIEJyZWFkYmFza2V0XHUyMDE0d291bGQgZmFjZSBzdGVlcCBoYXJ2ZXN0IGRyb3BzIGlmIHN0cmF0b3NwaGVyaWMgc29vdCBkYXJrZW5lZCB0aGUgc2t5LicsXG4gICAgdGFrZWF3YXk6ICdLZXkgSWRlYTogUHJvdGVjdGluZyB0aGUgYXRtb3NwaGVyZSBwcm90ZWN0cyBmb29kIHN1cHBsaWVzIGZvciBldmVyeSBjb3VudHJ5IG9uIEVhcnRoLicsXG4gIH0sXG4gIGRpcGxvbWF0aWNfaG90bGluZToge1xuICAgIGlkOiAnZGlwbG9tYXRpY19ob3RsaW5lJyxcbiAgICBraWNrZXI6ICdDUklTSVMgRElQTE9NQUNZJyxcbiAgICB0aXRsZTogJ0RpcGxvbWF0aWMgSG90bGluZXMgJiBWZXJpZmljYXRpb24nLFxuICAgIGJvZHk6ICdFYXJseS13YXJuaW5nIHJhZGFycyBhbmQgc2F0ZWxsaXRlcyBjYW4gbWlzcmVhZCBzdW5saWdodCByZWZsZWN0aW9ucywgd2VhdGhlciBiYWxsb29ucywgb3Igcm91dGluZSByb2NrZXQgbGF1bmNoZXMgYXMgYXR0YWNrc1x1MjAxNGNhbGxlZCBcImZhbHNlIHBvc2l0aXZlcy5cIiBEaXJlY3QgbGVhZGVyLXRvLWxlYWRlciBob3RsaW5lcyBsZXQgYW5hbHlzdHMgdmVyaWZ5IHNpZ25hbHMgY2FsbWx5IGJlZm9yZSBhbnlvbmUgbWFrZXMgYW4gaXJyZXZlcnNpYmxlIG1pc3Rha2UuJyxcbiAgICB0YWtlYXdheTogJ0tleSBJZGVhOiBGYXN0LCBob25lc3QgY29tbXVuaWNhdGlvbiB0dXJucyBzY2FyeSBhbGFybXMgaW50byBzYWZlIHN0YW5kLWRvd25zLicsXG4gIH0sXG4gIGFybXNfdHJlYXR5OiB7XG4gICAgaWQ6ICdhcm1zX3RyZWF0eScsXG4gICAga2lja2VyOiAnSU5URVJOQVRJT05BTCBMQVcnLFxuICAgIHRpdGxlOiAnQXJtcy1SZWR1Y3Rpb24gVHJlYXRpZXMnLFxuICAgIGJvZHk6ICdUcmVhdGllcyBhcmUgZm9ybWFsIHdyaXR0ZW4gYWdyZWVtZW50cyBiZXR3ZWVuIG5hdGlvbnMgdG8gbG93ZXIgYWxlcnRzLCBzaGFyZSBsYXVuY2ggc2NoZWR1bGVzLCBhbmQgcmVkdWNlIHN0b2NrcGlsZXMuIEVhY2ggcmF0aWZpZWQgdHJlYXR5IGxvd2VycyB0ZW5zaW9uLCBpbmNyZWFzZXMgbXV0dWFsIHRydXN0LCBhbmQgc2hyaW5rcyB0aGUgd29yc3QtY2FzZSBzb290IHJpc2suJyxcbiAgICB0YWtlYXdheTogJ0tleSBJZGVhOiBWZXJpZmllZCBhZ3JlZW1lbnRzIHJlcGxhY2UgZ3Vlc3N3b3JrIHdpdGggcHJlZGljdGFibGUgcnVsZXMuJyxcbiAgfSxcbiAgdGVsZW1ldHJ5X2dhcDoge1xuICAgIGlkOiAndGVsZW1ldHJ5X2dhcCcsXG4gICAga2lja2VyOiAnU0VOU09SIEVOR0lORUVSSU5HJyxcbiAgICB0aXRsZTogJ1NhdGVsbGl0ZSBUZWxlbWV0cnkgRGF0YSBHYXBzJyxcbiAgICBib2R5OiAnU29sYXIgc3Rvcm1zLCBvcmJpdGFsIGJsaW5kIHNwb3RzLCBvciByZWxheSBnbGl0Y2hlcyBjYW4gYnJpZWZseSBpbnRlcnJ1cHQgc2F0ZWxsaXRlIGZlZWRzLiBEdXJpbmcgYSBkYXRhIGdhcCwgZGVjaXNpb24tbWFrZXJzIG1pZ2h0IGFzc3VtZSB0aGUgd29yc3QgdW5sZXNzIGFuYWx5c3RzIG1hbnVhbGx5IGNyb3NzLWNoZWNrIGdyb3VuZCBhbmQgb3JiaXRhbCBzZW5zb3JzIHRvIHJlc3RvcmUgY2xlYXIgcmVhZGluZ3MuJyxcbiAgICB0YWtlYXdheTogJ0tleSBJZGVhOiBBbHdheXMgY3Jvc3MtY2hlY2sgYmFja3VwIHNlbnNvcnMgYmVmb3JlIGFjdGluZyBvbiBtaXNzaW5nIGRhdGEuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ1N0cmF0b3NwaGVyZScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBjYWxtIHVwcGVyIGxheWVyIG9mIEVhcnRoXHUyMDE5cyBhdG1vc3BoZXJlIGFib3ZlIHdlYXRoZXIgY2xvdWRzIChhYm91dCAxMFx1MjAxMzUwIGttIGhpZ2gpLiBCZWNhdXNlIGl0IGhhcyBubyByYWluLCB0aW55IHBhcnRpY2xlcyB0aGF0IHJlYWNoIGl0IHN0YXkgYWxvZnQgZm9yIHllYXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQmxhY2stQ2FyYm9uIFNvb3QnLFxuICAgIGRlZmluaXRpb246ICdNaWNyb3Njb3BpYyBkYXJrIHNtb2tlIHBhcnRpY2xlcyBjcmVhdGVkIGJ5IGludGVuc2UgZmlyZXMuIFRoZXkgc3Ryb25nbHkgYWJzb3JiIHN1bmxpZ2h0LCB3YXJtaW5nIHRoZSB1cHBlciBhaXIgd2hpbGUgY2hpbGxpbmcgRWFydGhcdTIwMTlzIHN1cmZhY2UgYmVsb3cuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUZXJhZ3JhbSAoVGcpJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzY2llbnRpZmljIHVuaXQgZXF1YWwgdG8gMSBtaWxsaW9uIG1ldHJpYyB0b25zLiBBdG1vc3BoZXJpYyBzY2llbnRpc3RzIG1lYXN1cmUgbGFyZ2Ugc21va2UgcGx1bWVzIGluIHRlcmFncmFtcyAoZS5nLiwgMTUgVGcgPSAxNSBtaWxsaW9uIHRvbnMgb2Ygc29vdCkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTdW5saWdodCBCbG9ja2luZycsXG4gICAgZGVmaW5pdGlvbjogJ1doZW4gYSBoaWdoLWFsdGl0dWRlIHNvb3QgbGF5ZXIgYWJzb3JicyBhbmQgc2NhdHRlcnMgc3VubGlnaHQgYmVmb3JlIGl0IHJlYWNoZXMgdGhlIGdyb3VuZCwgcmVkdWNpbmcgc29sYXIgZW5lcmd5IGZvciBwbGFudHMgYW5kIG9jZWFucy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Nyb3AtWWllbGQgU2Vuc2l0aXZpdHknLFxuICAgIGRlZmluaXRpb246ICdIb3cgc3Ryb25nbHkgZmFybSBoYXJ2ZXN0cyBkcm9wIHdoZW4gdGVtcGVyYXR1cmVzIGZhbGwsIGZyb3N0IGFycml2ZXMgZWFybHksIG9yIHN1bmxpZ2h0IHdlYWtlbnMgZHVyaW5nIHRoZSBncm93aW5nIHNlYXNvbi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0RldGVycmVuY2UnLFxuICAgIGRlZmluaXRpb246ICdQb2xpY2llcyBhbmQgY29tbXVuaWNhdGlvbiBzYWZlZ3VhcmRzIGRlc2lnbmVkIHRvIHByZXZlbnQgY29uZmxpY3QgZnJvbSBldmVyIHN0YXJ0aW5nIGJ5IGVuc3VyaW5nIHN0YWJpbGl0eSwgY2xlYXIgcnVsZXMsIGFuZCBtdXR1YWwgcmVzdHJhaW50LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRmFsc2UgUG9zaXRpdmUnLFxuICAgIGRlZmluaXRpb246ICdBIGZhbHNlIGFsYXJtXHUyMDE0d2hlbiBhIHJhZGFyIG9yIHNlbnNvciBtaXN0YWtlbmx5IHJlcG9ydHMgYSB0aHJlYXQgdGhhdCBpcyBhY3R1YWxseSBoYXJtbGVzcywgc3VjaCBhcyBzdW5saWdodCBnbGludGluZyBvZmYgaGlnaCBjbG91ZHMgb3IgYSB3ZWF0aGVyIHJvY2tldC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0RpcGxvbWF0aWMgSG90bGluZScsXG4gICAgZGVmaW5pdGlvbjogJ0EgZGVkaWNhdGVkLCBhbHdheXMtb3BlbiBjb21tdW5pY2F0aW9uIGxpbmsgY29ubmVjdGluZyBuYXRpb25hbCBsZWFkZXJzIGFuZCBjcmlzaXMgY2VudGVycyBzbyBtaXN1bmRlcnN0YW5kaW5ncyBjYW4gYmUgcmVzb2x2ZWQgaW4gbWludXRlcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FybXMtUmVkdWN0aW9uIFRyZWF0eScsXG4gICAgZGVmaW5pdGlvbjogJ0EgdmVyaWZpZWQgaW50ZXJuYXRpb25hbCBhZ3JlZW1lbnQgdG8gcmVkdWNlIHdlYXBvbnMsIHNoYXJlIHNhZmV0eSBkYXRhLCBhbmQgbG93ZXIgdGhlIHJpc2sgb2YgYWNjaWRlbnRhbCBlc2NhbGF0aW9uLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2F0ZWxsaXRlIFRlbGVtZXRyeScsXG4gICAgZGVmaW5pdGlvbjogJ0xpdmUgbWVhc3VyZW1lbnQgZGF0YSBiZWFtZWQgZG93biBmcm9tIG9yYml0aW5nIHNhdGVsbGl0ZXMgdG8gaGVscCBzY2llbnRpc3RzIGFuZCBhbmFseXN0cyB2ZXJpZnkgd2VhdGhlciwgbGF1bmNoZXMsIGFuZCBhdG1vc3BoZXJpYyBjb25kaXRpb25zLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ1JJU0lTX0VWRU5UUzogQ3Jpc2lzRXZlbnREZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZXZ0X3NvbGFyX2dsaW50JyxcbiAgICB0YWc6ICdGQUxTRSBBTEFSTSBDSEVDSycsXG4gICAgdGl0bGU6ICdIaWdoLUFsdGl0dWRlIENsb3VkIFJlZmxlY3Rpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnTm9ydGhlcm4gQmxvYyBpbmZyYXJlZCBzYXRlbGxpdGVzIGZsYWdnZWQgYW4gdW51c3VhbCBicmlnaHQgcGx1bWUgb3ZlciB0aGUgQXJjdGljIGhvcml6b24uIENyb3NzLWNoZWNrIHJhZGFyIGRhdGEgYmVmb3JlIHRlbnNpb24gY2xpbWJzLicsXG4gICAgcmVnaW9uSWQ6ICdub3J0aGVybicsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiB0cnVlLFxuICAgIHRlbnNpb25EZWx0YTogMTIsXG4gICAgdGltZUxpbWl0U2VjOiAzMixcbiAgICBjb25jZXB0SWQ6ICdkaXBsb21hdGljX2hvdGxpbmUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfdGVsZW1ldHJ5X2JsYWNrb3V0XzEnLFxuICAgIHRhZzogJ1RFTEVNRVRSWSBHQVAnLFxuICAgIHRpdGxlOiAnU29sYXIgRmxhcmUgRGlzcnVwdHMgT3JiaXRhbCBSZWxheScsXG4gICAgZGVzY3JpcHRpb246ICdBIGNvcm9uYWwgbWFzcyBlamVjdGlvbiBoYXMgc2NyYW1ibGVkIHRocmVlIG9yYml0YWwgcmVsYXkgbm9kZXMuIE1hbnVhbGx5IHZlcmlmeSB0aGUgYmxpbmtpbmcgc2Vuc29yIHJpbmdzIG9uIHRoZSBtYXAgdG8gcmVzdG9yZSBhY2N1cmF0ZSB0cmFja2luZy4nLFxuICAgIHJlZ2lvbklkOiAnZWFzdGVybicsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICB0ZW5zaW9uRGVsdGE6IDE0LFxuICAgIHRpbWVMaW1pdFNlYzogMzgsXG4gICAgdHJpZ2dlclRlbGVtZXRyeUdhcDogdHJ1ZSxcbiAgICBjb25jZXB0SWQ6ICd0ZWxlbWV0cnlfZ2FwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXZ0X3dlYXRoZXJfcm9ja2V0JyxcbiAgICB0YWc6ICdSQURBUiBBTk9NQUxZJyxcbiAgICB0aXRsZTogJ1VuYW5ub3VuY2VkIEF0bW9zcGhlcmljIFJlc2VhcmNoIFJvY2tldCcsXG4gICAgZGVzY3JpcHRpb246ICdBbiBhdG1vc3BoZXJpYyBzY2llbmNlIHByb2JlIGxhdW5jaGVkIG5lYXIgdGhlIEVhc3Rlcm4gQ29hbGl0aW9uIGNvYXN0IHJlc2VtYmxlcyBhIHN0ZWVwIGJhbGxpc3RpYyBhcmMgb24gbGVnYWN5IHJhZGFyIHNjcmVlbnMuJyxcbiAgICByZWdpb25JZDogJ2Vhc3Rlcm4nLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICB0ZW5zaW9uRGVsdGE6IDE1LFxuICAgIHRpbWVMaW1pdFNlYzogMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V2dF9zdHJhaXRfc3RhbmRvZmYnLFxuICAgIHRhZzogJ0RJUExPTUFUSUMgRkxBU0hQT0lOVCcsXG4gICAgdGl0bGU6ICdOYXZhbCBQYXRyb2wgTWlzY29tbXVuaWNhdGlvbicsXG4gICAgZGVzY3JpcHRpb246ICdSYWRpbyBzdGF0aWMgaW4gdGhlIEVxdWF0b3JpYWwgQmVsdCBjYXVzZWQgdHdvIGVzY29ydCBmbGVldHMgdG8gbWlzcmVhZCBlYWNoIG90aGVyXHUyMDE5cyBjb3Vyc2UuIE9wZW4gYSBkaXJlY3QgY2hhbm5lbCBhbmQgZGUtZXNjYWxhdGUgcG9zdHVyZS4nLFxuICAgIHJlZ2lvbklkOiAnZXF1YXRvcmlhbCcsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICB0ZW5zaW9uRGVsdGE6IDE2LFxuICAgIHRpbWVMaW1pdFNlYzogMzQsXG4gICAgY29uY2VwdElkOiAnY3JvcF95aWVsZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V2dF90ZWxlbWV0cnlfYmxhY2tvdXRfMicsXG4gICAgdGFnOiAnVEVMRU1FVFJZIEdBUCcsXG4gICAgdGl0bGU6ICdQb2xhciBTYXRlbGxpdGUgSGFuZG92ZXIgRGVzeW5jJyxcbiAgICBkZXNjcmlwdGlvbjogJ0dyb3VuZCBzdGF0aW9ucyBsb3N0IHN5bmNocm9uaXphdGlvbiBhY3Jvc3MgdGhlIFNvdXRoZXJuIGFuZCBFcXVhdG9yaWFsIG1vbml0b3JpbmcgYmFuZHMuIFZlcmlmeSB0aGUgc2Vuc29yIG5vZGVzIHRvIHByZXZlbnQgYmxpbmQgcGFuaWMuJyxcbiAgICByZWdpb25JZDogJ3NvdXRoZXJuJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHRlbnNpb25EZWx0YTogMTUsXG4gICAgdGltZUxpbWl0U2VjOiAzNixcbiAgICB0cmlnZ2VyVGVsZW1ldHJ5R2FwOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfdHJhaW5pbmdfdGFwZScsXG4gICAgdGFnOiAnRkFMU0UgQUxBUk0gQ0hFQ0snLFxuICAgIHRpdGxlOiAnU2ltdWxhdGVkIERyaWxsIExvYWRlZCBvbiBMaXZlIENvbnNvbGUnLFxuICAgIGRlc2NyaXB0aW9uOiAnQSByb3V0aW5lIHRyYWluaW5nIHNpbXVsYXRpb24gYWNjaWRlbnRhbGx5IGJyb2FkY2FzdCBvbnRvIGFuIGFjdGl2ZSBOb3J0aGVybiBCbG9jIGFsZXJ0IHNjcmVlbi4gVmVyaWZ5IGltbWVkaWF0ZWx5IHZpYSB0aGUgaG90bGluZSEnLFxuICAgIHJlZ2lvbklkOiAnbm9ydGhlcm4nLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICB0ZW5zaW9uRGVsdGE6IDE4LFxuICAgIHRpbWVMaW1pdFNlYzogMjgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V2dF9zdW1taXRfd2luZG93JyxcbiAgICB0YWc6ICdTVU1NSVQgT1BQT1JUVU5JVFknLFxuICAgIHRpdGxlOiAnR2xvYmFsIEZvb2QtU2VjdXJpdHkgJiBBcm1zIFN1bW1pdCcsXG4gICAgZGVzY3JpcHRpb246ICdBZ3JpY3VsdHVyYWwgbWluaXN0ZXJzIGZyb20gdGhlIFNvdXRoZXJuIEJyZWFkYmFza2V0IGhhdmUgY29udmVuZWQgZW52b3lzIGZyb20gYWxsIGJsb2NzLiBMb3dlciB0ZW5zaW9uIGFuZCBidWlsZCB0cnVzdCB0byByYXRpZnkgYSB0cmVhdHkuJyxcbiAgICByZWdpb25JZDogJ3NvdXRoZXJuJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHRlbnNpb25EZWx0YTogNixcbiAgICB0aW1lTGltaXRTZWM6IDQwLFxuICAgIGNvbmNlcHRJZDogJ2FybXNfdHJlYXR5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXZ0X3RlbGVtZXRyeV9ibGFja291dF8zJyxcbiAgICB0YWc6ICdURUxFTUVUUlkgR0FQJyxcbiAgICB0aXRsZTogJ09yYml0YWwgRGVicmlzIFNlbnNvciBJbnRlcmZlcmVuY2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnTWljcm8tZGVicmlzIHRyaWdnZXJlZCBmYWxzZSB0cmFja2luZyBlY2hvZXMgYWNyb3NzIHRocmVlIG9yYml0YWwgcmVsYXlzLiBDYWxpYnJhdGUgYWxsIHRocmVlIHNlbnNvciBub2RlcyBvbiB0aGUgbWFwIHRvIGNsZWFyIHRoZSBmZWVkLicsXG4gICAgcmVnaW9uSWQ6ICdlcXVhdG9yaWFsJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHRlbnNpb25EZWx0YTogMTYsXG4gICAgdGltZUxpbWl0U2VjOiAzNCxcbiAgICB0cmlnZ2VyVGVsZW1ldHJ5R2FwOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldnRfcmFkYXJfZHVjdGluZycsXG4gICAgdGFnOiAnRkFMU0UgQUxBUk0gQ0hFQ0snLFxuICAgIHRpdGxlOiAnVHJvcG9zcGhlcmljIFJhZGFyIER1Y3RpbmcgTWlyYWdlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0EgdGVtcGVyYXR1cmUgaW52ZXJzaW9uIGJvdW5jZWQgY29tbWVyY2lhbCBhaXJsaW5lciBzaWduYWxzIG9udG8gbG9uZy1yYW5nZSBkZWZlbnNlIHJhZGFyLiBWZXJpZnkgdGhlIHNpZ25hbCBhbmQgcmVhc3N1cmUgcGFydG5lcnMuJyxcbiAgICByZWdpb25JZDogJ2Vhc3Rlcm4nLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICB0ZW5zaW9uRGVsdGE6IDE1LFxuICAgIHRpbWVMaW1pdFNlYzogMjgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V2dF9maW5hbF9hY2NvcmQnLFxuICAgIHRhZzogJ0ZJTkFMIFZFUklGSUNBVElPTicsXG4gICAgdGl0bGU6ICdQZXJtYW5lbnQgR2xvYmFsIERldGVycmVuY2UgUmV2aWV3JyxcbiAgICBkZXNjcmlwdGlvbjogJ0FsbCBmb3VyIGJsb2NzIGFyZSByZXZpZXdpbmcgbG9uZy10ZXJtIGF0bW9zcGhlcmljIHNhZmV0eSBwcm90b2NvbHMuIE1haW50YWluIGNhbG0gcG9zdHVyZSBhbmQgZmluYWxpemUgdHJlYXRpZXMgdG8gc2VjdXJlIHRoZSBkZWNhZGUuJyxcbiAgICByZWdpb25JZDogJ25vcnRoZXJuJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHRlbnNpb25EZWx0YTogOCxcbiAgICB0aW1lTGltaXRTZWM6IDM4LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IEF0bW9zcGhlcmVSZXBvcnQsIFllYXJQcm9qZWN0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8qKlxuICogQ29tcHV0ZXMgc3RyYXRvc3BoZXJpYyBibGFjay1jYXJib24gc29vdCBhdG1vc3BoZXJpYyAmIGNyb3AteWllbGQgaW1wYWN0cy5cbiAqIEdyb3VuZGVkIGluIHB1Ymxpc2hlZCBjbGltYXRlLW1vZGVsIHJlbGF0aW9uc2hpcHM6XG4gKiAtIEJsYWNrIGNhcmJvbiBpbiB0aGUgc3RyYXRvc3BoZXJlIGFic29yYnMgc3VubGlnaHQgYW5kIGhlYXRzIHRoZSB1cHBlciBhaXIsXG4gKiAgIHN0YWJpbGl6aW5nIHRoZSBwbHVtZSBzbyByYWluIGNhbm5vdCB3YXNoIGl0IG91dCBmb3IgfjUtMTAgeWVhcnMuXG4gKiAtIEV2ZW4gNS0xNSBUZyAocmVnaW9uYWwgZXhjaGFuZ2UpIGN1dHMgc3VubGlnaHQgOC0yMiUgYW5kIHNoYXJwbHkgcmVkdWNlc1xuICogICBtaWQtbGF0aXR1ZGUgZ3JhaW4gaGFydmVzdHM7IDE1MCBUZyBjYXVzZXMgc2V2ZXJlIG11bHRpLXllYXIgY3JvcCBjb2xsYXBzZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVBdG1vc3BoZXJlKHJhd1Nvb3RUZzogbnVtYmVyKTogQXRtb3NwaGVyZVJlcG9ydCB7XG4gIGNvbnN0IHNvb3RUZyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDE1MCwgTWF0aC5yb3VuZChyYXdTb290VGcpKSk7XG5cbiAgLy8gT3B0aWNhbCBkZXB0aCBzYXR1cmF0ZXMgbm9ubGluZWFybHkgKEJlZXItTGFtYmVydCBhdHRlbnVhdGlvbilcbiAgY29uc3Qgc3VubGlnaHRSZWR1Y3Rpb25QY3QgPSBNYXRoLnJvdW5kKFxuICAgICgxIC0gTWF0aC5leHAoLTAuMDA4OCAqIHNvb3RUZykpICogOTZcbiAgKTtcblxuICAvLyBHbG9iYWwgbWVhbiBzdXJmYWNlIGNvb2xpbmcgKFx1MDBCMEMpXG4gIGNvbnN0IHRlbXBEcm9wQyA9IE51bWJlcihcbiAgICAoKDEgLSBNYXRoLmV4cCgtMC4wMTE1ICogc29vdFRnKSkgKiAxMS4yKS50b0ZpeGVkKDEpXG4gICk7XG5cbiAgLy8gR2xvYmFsIHN0YXBsZSBncmFpbiBoYXJ2ZXN0ICglIG9mIGJhc2VsaW5lKSBcdTIwMTQgc2Vuc2l0aXZlIHRvIGNvb2xpbmcgKyBsb3cgbGlnaHRcbiAgY29uc3QgY3JvcExvc3MgPSBNYXRoLm1pbihcbiAgICA5MixcbiAgICBNYXRoLnJvdW5kKCgxIC0gTWF0aC5leHAoLTAuMDE1NSAqIHNvb3RUZykpICogOTUpXG4gICk7XG4gIGNvbnN0IGNyb3BZaWVsZFBjdCA9IE1hdGgubWF4KDgsIDEwMCAtIGNyb3BMb3NzKTtcblxuICBsZXQgc2V2ZXJpdHlMYWJlbCA9ICdOb3JtYWwgQ2xpbWF0ZSc7XG4gIGxldCBzZXZlcml0eUNvbG9yID0gJyMyZGQ0YmYnO1xuICBpZiAoc29vdFRnID49IDgwKSB7XG4gICAgc2V2ZXJpdHlMYWJlbCA9ICdTZXZlcmUgTnVjbGVhciBXaW50ZXInO1xuICAgIHNldmVyaXR5Q29sb3IgPSAnI2VmNDQ0NCc7XG4gIH0gZWxzZSBpZiAoc29vdFRnID49IDMwKSB7XG4gICAgc2V2ZXJpdHlMYWJlbCA9ICdHbG9iYWwgRm9vZCBDcmlzaXMnO1xuICAgIHNldmVyaXR5Q29sb3IgPSAnI2Y5NzMxNic7XG4gIH0gZWxzZSBpZiAoc29vdFRnID49IDgpIHtcbiAgICBzZXZlcml0eUxhYmVsID0gJ1JlZ2lvbmFsIEhhcnZlc3QgU2hvY2snO1xuICAgIHNldmVyaXR5Q29sb3IgPSAnI2Y1OWUwYic7XG4gIH0gZWxzZSBpZiAoc29vdFRnID4gMCkge1xuICAgIHNldmVyaXR5TGFiZWwgPSAnTWlub3IgQWVyb3NvbCBIYXplJztcbiAgICBzZXZlcml0eUNvbG9yID0gJyMzOGJkZjgnO1xuICB9XG5cbiAgLy8gMTAteWVhciBzdHJhdG9zcGhlcmljIHBlcnNpc3RlbmNlIHByb2plY3Rpb24gKGUtZm9sZGluZyB+NC42IHllYXJzKVxuICBjb25zdCB0aW1lbGluZTogWWVhclByb2plY3Rpb25bXSA9IFtdO1xuICBmb3IgKGxldCB5ZWFyID0gMTsgeWVhciA8PSAxMDsgeWVhcisrKSB7XG4gICAgY29uc3QgZGVjYXkgPSBNYXRoLmV4cCgtKHllYXIgLSAxKSAvIDQuNik7XG4gICAgY29uc3QgeVNvb3QgPSBzb290VGcgKiBkZWNheTtcbiAgICBjb25zdCB5U3VuID0gTWF0aC5yb3VuZCgoMSAtIE1hdGguZXhwKC0wLjAwODggKiB5U29vdCkpICogOTYpO1xuICAgIGNvbnN0IHlMb3NzID0gTWF0aC5taW4oOTIsIE1hdGgucm91bmQoKDEgLSBNYXRoLmV4cCgtMC4wMTU1ICogeVNvb3QpKSAqIDk1KSk7XG4gICAgdGltZWxpbmUucHVzaCh7XG4gICAgICB5ZWFyLFxuICAgICAgc29vdFRnOiBOdW1iZXIoeVNvb3QudG9GaXhlZCgxKSksXG4gICAgICBzdW5saWdodExvc3NQY3Q6IHlTdW4sXG4gICAgICBjcm9wWWllbGRQY3Q6IE1hdGgubWF4KDgsIDEwMCAtIHlMb3NzKSxcbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc29vdFRnLFxuICAgIHN1bmxpZ2h0UmVkdWN0aW9uUGN0LFxuICAgIHRlbXBEcm9wQyxcbiAgICBjcm9wWWllbGRQY3QsXG4gICAgc2V2ZXJpdHlMYWJlbCxcbiAgICBzZXZlcml0eUNvbG9yLFxuICAgIHRpbWVsaW5lLFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDT05DRVBUX0VYUExBTkFUSU9OUyxcbiAgQ1JJU0lTX0VWRU5UUyxcbiAgUkVHSU9OUyxcbiAgVFJFQVRJRVMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBjb21wdXRlQXRtb3NwaGVyZSB9IGZyb20gJy4vbW9kZWwnO1xuaW1wb3J0IHR5cGUge1xuICBBdG1vc3BoZXJlUmVwb3J0LFxuICBDb25jZXB0RXhwbGFuYXRpb24sXG4gIENvbmNlcHRJZCxcbiAgQ3Jpc2lzRXZlbnREZWYsXG4gIEdhbWVTbmFwc2hvdCxcbiAgUmVnaW9uSWQsXG4gIFNjcmVlbk1vZGUsXG4gIFRlbGVtZXRyeU5vZGUsXG4gIFRyZWF0eURlZixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUV2ZW50cyB7XG4gIGNoYW5nZWQ6ICgpID0+IHZvaWQ7XG4gIGNvbmNlcHQ6IChleHBsYW5hdGlvbjogQ29uY2VwdEV4cGxhbmF0aW9uKSA9PiB2b2lkO1xuICB0cmVhdHlTaWduZWQ6ICh0cmVhdHk6IFRyZWF0eURlZikgPT4gdm9pZDtcbiAgaG90bGluZVB1bHNlOiAoZnJvbTogUmVnaW9uSWQsIHRvOiBSZWdpb25JZCkgPT4gdm9pZDtcbiAgcmFkYXJQaW5nOiAocmVnaW9uSWQ6IFJlZ2lvbklkLCBpc0FsZXJ0OiBib29sZWFuKSA9PiB2b2lkO1xuICB0ZWxlbWV0cnlDYWxpYnJhdGVkOiAobm9kZUlkOiBudW1iZXIsIGFsbERvbmU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNmeDogKG5hbWU6ICdjbGljaycgfCAncmFkYXInIHwgJ3RlbGVtZXRyeScgfCAndHJlYXR5JyB8ICdhbGVydCcgfCAndGljaycpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU3RhdGUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIENvcmUgc2ltdWxhdGlvbiBzdGF0ZVxuICBwdWJsaWMgc2NvcmUgPSAxMDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7IC8vIERldGVycmVuY2UgU2FmZWd1YXJkcyByZW1haW5pbmdcbiAgcHVibGljIGN5Y2xlID0gMDsgLy8gMCA9IGd1aWRlZCB0dXRvcmlhbCwgMS4uMTAgPSBjcmlzaXMgdGltZWxpbmUgY3ljbGVzXG4gIHB1YmxpYyByZWFkb25seSBtYXhDeWNsZXMgPSBDUklTSVNfRVZFTlRTLmxlbmd0aDtcblxuICBwdWJsaWMgdGVuc2lvbiA9IDI4OyAvLyAwLi4xMDBcbiAgcHVibGljIHRydXN0ID0gMzU7IC8vIDAuLjEwMFxuICBwdWJsaWMgZGVjaXNpb25XaW5kb3dNaW4gPSAxNDsgLy8gd2lkZW5zIHdpdGggZGUtZXNjYWxhdGlvbiAmIHRyZWF0aWVzXG5cbiAgLy8gQXRtb3NwaGVyaWMgbW9kZWwgc3RhdGVcbiAgcHVibGljIG1vZGVsZWRTb290VGcgPSAwO1xuICBwdWJsaWMgc2NlbmFyaW9SaXNrU29vdFRnID0gNTU7XG4gIHB1YmxpYyBhdG1vc3BoZXJlOiBBdG1vc3BoZXJlUmVwb3J0ID0gY29tcHV0ZUF0bW9zcGhlcmUoMCk7XG5cbiAgLy8gVHV0b3JpYWwgc3RhdGU6IDEuLjQgZHVyaW5nIGd1aWRlZCB3YWxrdGhyb3VnaCwgMCB3aGVuIGNvbXBsZXRlXG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxDb21wbGV0ZSA9IGZhbHNlO1xuXG4gIC8vIEFjdGl2ZSBjcmlzaXMgZXZlbnRcbiAgcHVibGljIGFjdGl2ZUV2ZW50OiBDcmlzaXNFdmVudERlZiB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZXZlbnRSZXNvbHZlZCA9IGZhbHNlO1xuICBwdWJsaWMgZXZlbnRUaW1lclNlYyA9IDA7XG4gIHB1YmxpYyBjaGFubmVsVXNlZFRoaXNDeWNsZSA9IGZhbHNlO1xuICBwdWJsaWMgZGVlc2NhbGF0ZVVzZWRUaGlzQ3ljbGUgPSBmYWxzZTtcblxuICAvLyBUZWxlbWV0cnkgZ2FwIG1pbmktY2hhbGxlbmdlXG4gIHB1YmxpYyB0ZWxlbWV0cnlOb2RlczogVGVsZW1ldHJ5Tm9kZVtdID0gW107XG4gIHB1YmxpYyB0ZWxlbWV0cnlHYXBBY3RpdmUgPSBmYWxzZTtcblxuICAvLyBUcmVhdGllc1xuICBwdWJsaWMgc2lnbmVkVHJlYXR5SWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIC8vIENvbmNlcHRzIGFscmVhZHkgZXhwbGFpbmVkIChhdXRvLXBvcHVwIG9uY2UgcGVyIGNvbmNlcHQpXG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdEV4cGxhbmF0aW9uIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gT3V0Y29tZSBzdW1tYXJ5XG4gIHB1YmxpYyBnYW1lT3ZlcldvbiA9IHRydWU7XG4gIHB1YmxpYyBnYW1lT3ZlckhlYWRsaW5lID0gJyc7XG4gIHB1YmxpYyBnYW1lT3ZlclN1bW1hcnkgPSAnJztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuYXRtb3NwaGVyZSA9IGNvbXB1dGVBdG1vc3BoZXJlKHRoaXMubW9kZWxlZFNvb3RUZyk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDEwMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmN5Y2xlID0gMDtcbiAgICB0aGlzLnRlbnNpb24gPSAzNjtcbiAgICB0aGlzLnRydXN0ID0gMzg7XG4gICAgdGhpcy5kZWNpc2lvbldpbmRvd01pbiA9IDEyO1xuICAgIHRoaXMubW9kZWxlZFNvb3RUZyA9IDA7XG4gICAgdGhpcy5zY2VuYXJpb1Jpc2tTb290VGcgPSA1NTtcbiAgICB0aGlzLmF0bW9zcGhlcmUgPSBjb21wdXRlQXRtb3NwaGVyZSgwKTtcbiAgICB0aGlzLnNpZ25lZFRyZWF0eUlkcyA9IFtdO1xuICAgIHRoaXMudGVsZW1ldHJ5Tm9kZXMgPSBbXTtcbiAgICB0aGlzLnRlbGVtZXRyeUdhcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY2hhbm5lbFVzZWRUaGlzQ3ljbGUgPSBmYWxzZTtcbiAgICB0aGlzLmRlZXNjYWxhdGVVc2VkVGhpc0N5Y2xlID0gZmFsc2U7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG5cbiAgICAvLyBCZWdpbiBndWlkZWQgZmFsc2UtYWxhcm0gd2Fsa3Rocm91Z2ggKFR1dG9yaWFsIFN0ZXBzIDEuLjQpXG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSB7XG4gICAgICBpZDogJ3R1dF9mYWxzZV9hbGFybScsXG4gICAgICB0YWc6ICdHVUlERUQgV0FMS1RIUk9VR0gnLFxuICAgICAgdGl0bGU6ICdVbnZlcmlmaWVkIFJhZGFyIEVjaG8gXHUyMDE0IE5vcnRoZXJuIENvcnJpZG9yJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQW4gZWFybHktd2FybmluZyByYWRhciBpbiB0aGUgTm9ydGhlcm4gQmxvYyBkZXRlY3RlZCBhIHN1ZGRlbiBoaWdoLWFsdGl0dWRlIHJlZmxlY3Rpb24uIEZpcnN0LCBleHBsb3JlIHRoZSBBdG1vc3BoZXJpYyBNb2RlbCB0byBzZWUgd2hhdCBpcyBhdCBzdGFrZS4nLFxuICAgICAgcmVnaW9uSWQ6ICdub3J0aGVybicsXG4gICAgICBpc0ZhbHNlUG9zaXRpdmU6IHRydWUsXG4gICAgICB0ZW5zaW9uRGVsdGE6IDAsXG4gICAgICB0aW1lTGltaXRTZWM6IDAsXG4gICAgfTtcbiAgICB0aGlzLmV2ZW50UmVzb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmV2ZW50VGltZXJTZWMgPSAwO1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAncmFkYXInKTtcbiAgICB0aGlzLmVtaXQoJ3JhZGFyUGluZycsICdub3J0aGVybicsIHRydWUpO1xuICAgIHRoaXMuZW1pdCgnY2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbENvbXBsZXRlKSByZXR1cm47XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50ZW5zaW9uID0gMzI7XG4gICAgdGhpcy50cnVzdCA9IDQwO1xuICAgIHRoaXMubW9kZWxlZFNvb3RUZyA9IDE1O1xuICAgIHRoaXMuYXRtb3NwaGVyZSA9IGNvbXB1dGVBdG1vc3BoZXJlKDE1KTtcbiAgICB0aGlzLnN0YXJ0Q3ljbGUoMSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZWxlZFNvb3QodGc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxNTAsIE1hdGgucm91bmQodGcpKSk7XG4gICAgaWYgKGNsYW1wZWQgPT09IHRoaXMubW9kZWxlZFNvb3RUZykgcmV0dXJuO1xuICAgIHRoaXMubW9kZWxlZFNvb3RUZyA9IGNsYW1wZWQ7XG4gICAgdGhpcy5hdG1vc3BoZXJlID0gY29tcHV0ZUF0bW9zcGhlcmUoY2xhbXBlZCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndGljaycpO1xuXG4gICAgLy8gVHJpZ2dlciBlZHVjYXRpb25hbCBjb25jZXB0cyB3aGVuIGZpcnN0IGV4cGxvcmluZyBoaWdoIHNvb3RcbiAgICBpZiAoY2xhbXBlZCA+PSAxMCAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdzdHJhdG9zcGhlcmljX3Nvb3QnKSkge1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3N0cmF0b3NwaGVyaWNfc29vdCcpO1xuICAgIH0gZWxzZSBpZiAoY2xhbXBlZCA+PSA0NSAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdzdW5saWdodF9ibG9ja2luZycpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnc3VubGlnaHRfYmxvY2tpbmcnKTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIFR1dG9yaWFsIFN0ZXAgMSAtPiBTdGVwIDIgb25jZSBwbGF5ZXIgZHJhZ3Mgc2xpZGVyID49IDE1IFRnXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGNsYW1wZWQgPj0gMTUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMudGVuc2lvbiA9IDQ4O1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgaWQ6ICd0dXRfZmFsc2VfYWxhcm0nLFxuICAgICAgICB0YWc6ICdGQUxTRSBBTEFSTSBEUklMTCcsXG4gICAgICAgIHRpdGxlOiAnTm9ydGhlcm4gUmFkYXIgQWxlcnQgXHUyMDE0IFZlcmlmeSBCZWZvcmUgRXNjYWxhdGluZyEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnU2Vuc29ycyBzaG93IGEgYnJpZ2h0IGZsYXNoIG92ZXIgdGhlIE5vcnRoZXJuIEJsb2MuIEl0IGNvdWxkIGJlIHN1bmxpZ2h0IHJlZmxlY3Rpbmcgb2ZmIGhpZ2ggY2xvdWRzLiBDbGljayBcIlZlcmlmeSBSYWRhciBBbGVydFwiIG9uIHRoZSBEaXBsb21hdGljIEhvdGxpbmUgdG8gY2hlY2shJyxcbiAgICAgICAgcmVnaW9uSWQ6ICdub3J0aGVybicsXG4gICAgICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICAgICAgdGVuc2lvbkRlbHRhOiAwLFxuICAgICAgICB0aW1lTGltaXRTZWM6IDAsXG4gICAgICB9O1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIHRoaXMuZW1pdCgncmFkYXJQaW5nJywgJ25vcnRoZXJuJywgdHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgdmVyaWZ5UmFkYXJBbGVydCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVFdmVudCB8fCB0aGlzLmV2ZW50UmVzb2x2ZWQpIHJldHVybjtcblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JhZGFyJyk7XG4gICAgdGhpcy5lbWl0KCdyYWRhclBpbmcnLCB0aGlzLmFjdGl2ZUV2ZW50LnJlZ2lvbklkLCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0KCdob3RsaW5lUHVsc2UnLCB0aGlzLmFjdGl2ZUV2ZW50LnJlZ2lvbklkLCAnZWFzdGVybicpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLmV2ZW50UmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5tYXgoMTUsIHRoaXMudGVuc2lvbiAtIDE2KTtcbiAgICAgIHRoaXMudHJ1c3QgPSBNYXRoLm1pbigxMDAsIHRoaXMudHJ1c3QgKyAxMik7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgaWQ6ICd0dXRfZGlyZWN0X2NoYW5uZWwnLFxuICAgICAgICB0YWc6ICdGQUxTRSBQT1NJVElWRSBDT05GSVJNRUQnLFxuICAgICAgICB0aXRsZTogJ0hhcm1sZXNzIFN1bi1HbGludCBDb25maXJtZWQnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnQ3Jvc3MtY2hlY2tpbmcgaW5kZXBlbmRlbnQgc2F0ZWxsaXRlcyBjb25maXJtZWQgaXQgd2FzIHN1bmxpZ2h0IHJlZmxlY3Rpbmcgb2ZmIGhpZ2gtYWx0aXR1ZGUgaWNlIGNsb3VkcyEgTm93IGNsaWNrIFwiT3BlbiBEaXJlY3QgQ2hhbm5lbFwiIHRvIHJlYXNzdXJlIHRoZSBFYXN0ZXJuIENvYWxpdGlvbi4nLFxuICAgICAgICByZWdpb25JZDogJ2Vhc3Rlcm4nLFxuICAgICAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgICAgICB0ZW5zaW9uRGVsdGE6IDAsXG4gICAgICAgIHRpbWVMaW1pdFNlYzogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnZGlwbG9tYXRpY19ob3RsaW5lJyk7XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVFdmVudC5pc0ZhbHNlUG9zaXRpdmUpIHtcbiAgICAgIHRoaXMuZXZlbnRSZXNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLnRlbnNpb24gPSBNYXRoLm1heCg1LCB0aGlzLnRlbnNpb24gLSAxNCk7XG4gICAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgMTApO1xuICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSB7XG4gICAgICAgIC4uLnRoaXMuYWN0aXZlRXZlbnQsXG4gICAgICAgIHRhZzogJ1ZFUklGSUVEIFNBRkUnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnQ3Jvc3MtY2hlY2sgY29tcGxldGU6IGNvbmZpcm1lZCBmYWxzZSBwb3NpdGl2ZSEgQ2FsbSB2ZXJpZmljYXRpb24gcHJldmVudGVkIGFjY2lkZW50YWwgZXNjYWxhdGlvbi4nLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVXNlZnVsIGNyb3NzLWNoZWNrIGV2ZW4gb24gbm9uLWZhbHNlLWFsYXJtIGV2ZW50c1xuICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5tYXgoNSwgdGhpcy50ZW5zaW9uIC0gNSk7XG4gICAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgNCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuRGlyZWN0Q2hhbm5lbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ2hvdGxpbmVQdWxzZScsICdub3J0aGVybicsICdlYXN0ZXJuJyk7XG4gICAgdGhpcy5lbWl0KCdob3RsaW5lUHVsc2UnLCAnZXF1YXRvcmlhbCcsICdzb3V0aGVybicpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICB0aGlzLnRlbnNpb24gPSBNYXRoLm1heCgxNSwgdGhpcy50ZW5zaW9uIC0gMTApO1xuICAgICAgdGhpcy50cnVzdCA9IE1hdGgubWluKDEwMCwgdGhpcy50cnVzdCArIDEwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNDA7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICBpZDogJ3R1dF90cmVhdHknLFxuICAgICAgICB0YWc6ICdUUkVBVFkgUkVBRFknLFxuICAgICAgICB0aXRsZTogJ1NpZ24gdGhlIERpcmVjdCBIb3RsaW5lIEFjY29yZCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdXaXRoIHRlbnNpb24gY2FsbSBhbmQgdHJ1c3QgcmlzaW5nLCBib3RoIGJsb2NzIGFyZSByZWFkeSB0byBzaWduIGEgcGVybWFuZW50IGNyaXNpcyBob3RsaW5lIHRyZWF0eS4gQ2xpY2sgXCJOZWdvdGlhdGUgJiBTaWduIFRyZWF0eVwiIGJlbG93IScsXG4gICAgICAgIHJlZ2lvbklkOiAnc291dGhlcm4nLFxuICAgICAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgICAgICB0ZW5zaW9uRGVsdGE6IDAsXG4gICAgICAgIHRpbWVMaW1pdFNlYzogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jaGFubmVsVXNlZFRoaXNDeWNsZSkgcmV0dXJuO1xuICAgIHRoaXMuY2hhbm5lbFVzZWRUaGlzQ3ljbGUgPSB0cnVlO1xuICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWF4KDUsIHRoaXMudGVuc2lvbiAtIDExKTtcbiAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgOSk7XG4gICAgdGhpcy5zY29yZSArPSAzNTtcblxuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50ICYmICF0aGlzLmFjdGl2ZUV2ZW50LmlzRmFsc2VQb3NpdGl2ZSAmJiAhdGhpcy50ZWxlbWV0cnlHYXBBY3RpdmUpIHtcbiAgICAgIHRoaXMuZXZlbnRSZXNvbHZlZCA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnY2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGRlZXNjYWxhdGVQb3N0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZGVlc2NhbGF0ZVVzZWRUaGlzQ3ljbGUpIHJldHVybjtcbiAgICB0aGlzLmRlZXNjYWxhdGVVc2VkVGhpc0N5Y2xlID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWF4KDUsIHRoaXMudGVuc2lvbiAtIDEyKTtcbiAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgNyk7XG4gICAgdGhpcy5kZWNpc2lvbldpbmRvd01pbiA9IE1hdGgubWluKDEyMCwgdGhpcy5kZWNpc2lvbldpbmRvd01pbiArIDgpO1xuICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgdGhpcy5lbWl0KCdob3RsaW5lUHVsc2UnLCAnbm9ydGhlcm4nLCAnc291dGhlcm4nKTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROZXh0VHJlYXR5KCk6IFRyZWF0eURlZiB8IG51bGwge1xuICAgIHJldHVybiBUUkVBVElFUy5maW5kKCh0KSA9PiAhdGhpcy5zaWduZWRUcmVhdHlJZHMuaW5jbHVkZXModC5pZCkpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgY2FuTmVnb3RpYXRlVHJlYXR5KCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmdldE5leHRUcmVhdHkoKTtcbiAgICBpZiAoIW5leHQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy50ZWxlbWV0cnlHYXBBY3RpdmUpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHJldHVybiB0cnVlO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+IDAgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPCA0KSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMudGVuc2lvbiA8PSBuZXh0Lm1heFRlbnNpb24gJiYgdGhpcy50cnVzdCA+PSBuZXh0Lm1pblRydXN0O1xuICB9XG5cbiAgcHVibGljIG5lZ290aWF0ZVRyZWF0eSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5nZXROZXh0VHJlYXR5KCk7XG4gICAgaWYgKCFuZXh0IHx8ICF0aGlzLmNhbk5lZ290aWF0ZVRyZWF0eSgpKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnNpZ25lZFRyZWF0eUlkcy5wdXNoKG5leHQuaWQpO1xuICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWF4KDUsIHRoaXMudGVuc2lvbiAtIG5leHQudGVuc2lvbkJvbnVzKTtcbiAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgMTIpO1xuICAgIHRoaXMuc2NlbmFyaW9SaXNrU29vdFRnID0gTWF0aC5tYXgoNSwgdGhpcy5zY2VuYXJpb1Jpc2tTb290VGcgLSBuZXh0LnNvb3RSaXNrUmVkdWN0aW9uVGcpO1xuICAgIHRoaXMuZGVjaXNpb25XaW5kb3dNaW4gPSBNYXRoLm1pbigxODAsIHRoaXMuZGVjaXNpb25XaW5kb3dNaW4gKyAxNSk7XG4gICAgdGhpcy5zY29yZSArPSBuZXh0LnNjb3JlQm9udXM7XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd0cmVhdHknKTtcbiAgICB0aGlzLmVtaXQoJ3RyZWF0eVNpZ25lZCcsIG5leHQpO1xuICAgIHRoaXMuZW1pdCgnaG90bGluZVB1bHNlJywgJ25vcnRoZXJuJywgJ2Vhc3Rlcm4nKTtcbiAgICB0aGlzLmVtaXQoJ2hvdGxpbmVQdWxzZScsICdlcXVhdG9yaWFsJywgJ3NvdXRoZXJuJyk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZSA9IHRydWU7XG4gICAgICB0aGlzLm1vZGVsZWRTb290VGcgPSAwO1xuICAgICAgdGhpcy5hdG1vc3BoZXJlID0gY29tcHV0ZUF0bW9zcGhlcmUoMCk7XG4gICAgICB0aGlzLnN0YXJ0Q3ljbGUoMSk7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnYXJtc190cmVhdHknKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgICAgICAgfVxuICAgICAgfSwgMjIwMCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVGVsZW1ldHJ5R2FwKCk6IHZvaWQge1xuICAgIHRoaXMudGVsZW1ldHJ5R2FwQWN0aXZlID0gdHJ1ZTtcbiAgICAvLyBQbGFjZSAzIGludGVyYWN0aXZlIHNlbnNvciBub2RlcyBvdmVyIGRpc3RpbmN0IG9jZWFuL2NvbnRpbmVudGFsIHJlbGF5IHBvaW50c1xuICAgIHRoaXMudGVsZW1ldHJ5Tm9kZXMgPSBbXG4gICAgICB7IGlkOiAxLCB1OiAwLjM2LCB2OiAwLjI4LCB2ZXJpZmllZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6IDIsIHU6IDAuNjQsIHY6IDAuNDUsIHZlcmlmaWVkOiBmYWxzZSB9LFxuICAgICAgeyBpZDogMywgdTogMC41MCwgdjogMC43NCwgdmVyaWZpZWQ6IGZhbHNlIH0sXG4gICAgXTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgIHRoaXMucXVldWVDb25jZXB0KCd0ZWxlbWV0cnlfZ2FwJyk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgY2FsaWJyYXRlVGVsZW1ldHJ5Tm9kZShub2RlSWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy50ZWxlbWV0cnlHYXBBY3RpdmUpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBub2RlID0gdGhpcy50ZWxlbWV0cnlOb2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBub2RlSWQgJiYgIW4udmVyaWZpZWQpO1xuICAgIGlmICghbm9kZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgbm9kZS52ZXJpZmllZCA9IHRydWU7XG4gICAgY29uc3QgYWxsRG9uZSA9IHRoaXMudGVsZW1ldHJ5Tm9kZXMuZXZlcnkoKG4pID0+IG4udmVyaWZpZWQpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3RlbGVtZXRyeScpO1xuICAgIHRoaXMuZW1pdCgndGVsZW1ldHJ5Q2FsaWJyYXRlZCcsIG5vZGVJZCwgYWxsRG9uZSk7XG5cbiAgICBpZiAoYWxsRG9uZSkge1xuICAgICAgdGhpcy50ZWxlbWV0cnlHYXBBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZXZlbnRSZXNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLnRlbnNpb24gPSBNYXRoLm1heCg1LCB0aGlzLnRlbnNpb24gLSAxMik7XG4gICAgICB0aGlzLnRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRydXN0ICsgMTApO1xuICAgICAgdGhpcy5zY29yZSArPSA5MDtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSB7XG4gICAgICAgICAgLi4udGhpcy5hY3RpdmVFdmVudCxcbiAgICAgICAgICB0YWc6ICdURUxFTUVUUlkgUkVTVE9SRUQnLFxuICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgJ0FsbCAzIG9yYml0YWwgc2Vuc29yIHJlbGF5cyBjcm9zcy1jaGVja2VkIGFuZCBjYWxpYnJhdGVkISBBY2N1cmF0ZSBhdG1vc3BoZXJpYyAmIHJhZGFyIHRlbGVtZXRyeSBpcyBiYWNrIG9ubGluZS4nLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjYWxpYnJhdGVOZXh0VW52ZXJpZmllZE5vZGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMudGVsZW1ldHJ5Tm9kZXMuZmluZCgobikgPT4gIW4udmVyaWZpZWQpO1xuICAgIGlmICghbmV4dCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLmNhbGlicmF0ZVRlbGVtZXRyeU5vZGUobmV4dC5pZCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDeWNsZShjeWNsZU51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGN5Y2xlTnVtID4gdGhpcy5tYXhDeWNsZXMpIHtcbiAgICAgIHRoaXMuZmluaXNoR2FtZSh0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmN5Y2xlID0gY3ljbGVOdW07XG4gICAgdGhpcy5jaGFubmVsVXNlZFRoaXNDeWNsZSA9IGZhbHNlO1xuICAgIHRoaXMuZGVlc2NhbGF0ZVVzZWRUaGlzQ3ljbGUgPSBmYWxzZTtcbiAgICB0aGlzLnRlbGVtZXRyeUdhcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudGVsZW1ldHJ5Tm9kZXMgPSBbXTtcblxuICAgIGNvbnN0IGV2dCA9IENSSVNJU19FVkVOVFNbY3ljbGVOdW0gLSAxXTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0geyAuLi5ldnQgfTtcbiAgICB0aGlzLmV2ZW50UmVzb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmV2ZW50VGltZXJTZWMgPSBldnQudGltZUxpbWl0U2VjO1xuXG4gICAgLy8gRXNjYWxhdGlvbiBpbXBhY3Qgc2NhbGVkIGRvd24gaWYgdHJlYXRpZXMgYXJlIHNpZ25lZFxuICAgIGNvbnN0IHRyZWF0eVNoaWVsZCA9IHRoaXMuc2lnbmVkVHJlYXR5SWRzLmxlbmd0aCAqIDM7XG4gICAgY29uc3QgZGVsdGEgPSBNYXRoLm1heCgzLCBldnQudGVuc2lvbkRlbHRhIC0gdHJlYXR5U2hpZWxkKTtcbiAgICB0aGlzLnRlbnNpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMudGVuc2lvbiArIGRlbHRhKTtcblxuICAgIGlmIChldnQudHJpZ2dlclRlbGVtZXRyeUdhcCkge1xuICAgICAgdGhpcy50cmlnZ2VyVGVsZW1ldHJ5R2FwKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JhZGFyJyk7XG4gICAgICB0aGlzLmVtaXQoJ3JhZGFyUGluZycsIGV2dC5yZWdpb25JZCwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgaWYgKGV2dC5jb25jZXB0SWQpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0KGV2dC5jb25jZXB0SWQpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tUZW5zaW9uQm91bmRzKCk7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZUN5Y2xlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID4gMCkge1xuICAgICAgdGhpcy5za2lwVHV0b3JpYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBjdXJyZW50IGV2ZW50IHdhcyB1bnJlc29sdmVkLCB0ZW5zaW9uIHJpc2VzIHNsaWdodGx5XG4gICAgaWYgKCF0aGlzLmV2ZW50UmVzb2x2ZWQgfHwgdGhpcy50ZWxlbWV0cnlHYXBBY3RpdmUpIHtcbiAgICAgIHRoaXMudGVuc2lvbiA9IE1hdGgubWluKDEwMCwgdGhpcy50ZW5zaW9uICsgMTApO1xuICAgICAgdGhpcy50cnVzdCA9IE1hdGgubWF4KDUsIHRoaXMudHJ1c3QgLSA2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY29yZSArPSA0MDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jaGVja1RlbnNpb25Cb3VuZHMoKSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRDeWNsZSh0aGlzLmN5Y2xlICsgMSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5hY3RpdmVDb25jZXB0KSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID4gMCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgJiYgIXRoaXMuZXZlbnRSZXNvbHZlZCAmJiB0aGlzLmV2ZW50VGltZXJTZWMgPiAwKSB7XG4gICAgICB0aGlzLmV2ZW50VGltZXJTZWMgPSBNYXRoLm1heCgwLCB0aGlzLmV2ZW50VGltZXJTZWMgLSBkdCk7XG5cbiAgICAgIC8vIFNsb3cgdGVuc2lvbiBjcmVlcCBkdXJpbmcgdW5yZXNvbHZlZCB0ZWxlbWV0cnkgZ2FwIG9yIHJhZGFyIGFsZXJ0XG4gICAgICBjb25zdCBjcmVlcFJhdGUgPSB0aGlzLnRlbGVtZXRyeUdhcEFjdGl2ZSA/IDAuNTUgOiAwLjI1O1xuICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnRlbnNpb24gKyBjcmVlcFJhdGUgKiBkdCk7XG5cbiAgICAgIGlmICh0aGlzLmV2ZW50VGltZXJTZWMgPD0gMCkge1xuICAgICAgICAvLyBUaW1lciBleHBpcmVkOiBkZXRlcnJlbmNlIHNhZmVndWFyZCBhYnNvcmJzIGFuIGVzY2FsYXRpb24gc3Bpa2VcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgICAgdGhpcy50ZW5zaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnRlbnNpb24gKyAxNCk7XG4gICAgICAgIHRoaXMuZXZlbnRSZXNvbHZlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudGVsZW1ldHJ5R2FwQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgICAgIC4uLnRoaXMuYWN0aXZlRXZlbnQsXG4gICAgICAgICAgICB0YWc6ICdXSU5ET1cgTUlTU0VEJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnVmVyaWZpY2F0aW9uIHdpbmRvdyBsYXBzZWRcdTIwMTRkaXBsb21hdGljIHNhZmVndWFyZHMgYWJzb3JiZWQgdGhlIHNwaWtlLCBidXQgdGVuc2lvbiBjbGltYmVkLiBVc2UgaG90bGluZXMgdG8gcmVzdG9yZSBjYWxtLicsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5jaGVja1RlbnNpb25Cb3VuZHMoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5lbWl0KCdjaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1RlbnNpb25Cb3VuZHMoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudGVuc2lvbiA+PSAxMDAgfHwgdGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaEdhbWUoZmFsc2UpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoR2FtZSh3b246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5nYW1lT3ZlcldvbiA9IHdvbjtcblxuICAgIGlmICh3b24pIHtcbiAgICAgIGNvbnN0IHRyZWF0eUNvdW50ID0gdGhpcy5zaWduZWRUcmVhdHlJZHMubGVuZ3RoO1xuICAgICAgY29uc3QgaGFydmVzdFNhZmUgPSBjb21wdXRlQXRtb3NwaGVyZSgwKS5jcm9wWWllbGRQY3Q7XG4gICAgICB0aGlzLnNjb3JlICs9IHRyZWF0eUNvdW50ICogMTAwICsgTWF0aC5yb3VuZCgoMTAwIC0gdGhpcy50ZW5zaW9uKSAqIDIpO1xuICAgICAgdGhpcy5nYW1lT3ZlckhlYWRsaW5lID1cbiAgICAgICAgdHJlYXR5Q291bnQgPj0gM1xuICAgICAgICAgID8gJ0dsb2JhbCBEZXRlcnJlbmNlICYgSGFydmVzdCBTZWN1cml0eSBBY2hpZXZlZCdcbiAgICAgICAgICA6ICdDcmlzaXMgRGVjYWRlIE5hdmlnYXRlZCBTYWZlbHknO1xuICAgICAgdGhpcy5nYW1lT3ZlclN1bW1hcnkgPSBgWW91IGd1aWRlZCBhbGwgZm91ciBibG9jcyB0aHJvdWdoICR7dGhpcy5tYXhDeWNsZXN9IGNyaXRpY2FsIGluY2lkZW50cyB3aXRoICR7dHJlYXR5Q291bnR9LzMgYXJtcy1yZWR1Y3Rpb24gdHJlYXRpZXMgcmF0aWZpZWQsIGtlZXBpbmcgc3RyYXRvc3BoZXJpYyBzb290IGF0IDAgVGcgYW5kIHByb3RlY3RpbmcgJHtoYXJ2ZXN0U2FmZX0lIG9mIGdsb2JhbCBncmFpbiBoYXJ2ZXN0cy5gO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTaG93IHRoZSBhdG1vc3BoZXJpYyBjb25zZXF1ZW5jZXMgaW4gdGhlIG1vZGVsIHNvIHN0dWRlbnRzIGNvbm5lY3QgZmFpbHVyZSB0byBjbGltYXRlIGltcGFjdFxuICAgICAgdGhpcy5tb2RlbGVkU29vdFRnID0gTWF0aC5tYXgoMjUsIHRoaXMuc2NlbmFyaW9SaXNrU29vdFRnKTtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZSA9IGNvbXB1dGVBdG1vc3BoZXJlKHRoaXMubW9kZWxlZFNvb3RUZyk7XG4gICAgICB0aGlzLmdhbWVPdmVySGVhZGxpbmUgPSAnRGV0ZXJyZW5jZSBCcmVha2Rvd24gXHUyMDE0IEF0bW9zcGhlcmljIENyaXNpcyc7XG4gICAgICB0aGlzLmdhbWVPdmVyU3VtbWFyeSA9IGBVbnZlcmlmaWVkIGFsZXJ0cyBhbmQgcmlzaW5nIHRlbnNpb24gcHVzaGVkIGVzY2FsYXRpb24gcGFzdCB0aGUgdGhyZXNob2xkLiBUaGUgbW9kZWxlZCAke3RoaXMubW9kZWxlZFNvb3RUZ30gVGcgc3RyYXRvc3BoZXJpYyBzb290IHBsdW1lIHdvdWxkIGN1dCBnbG9iYWwgc3VubGlnaHQgYnkgJHt0aGlzLmF0bW9zcGhlcmUuc3VubGlnaHRSZWR1Y3Rpb25QY3R9JSBhbmQgZHJvcCBncmFpbiBoYXJ2ZXN0cyB0byAke3RoaXMuYXRtb3NwaGVyZS5jcm9wWWllbGRQY3R9JS4gUnVuIGEgbmV3IHNpbXVsYXRpb24gdG8gdGVzdCBzdHJvbmdlciB2ZXJpZmljYXRpb24gYW5kIHRyZWF0aWVzLmA7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdjaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgcXVldWVDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IENPTkNFUFRfRVhQTEFOQVRJT05TW2lkXTtcbiAgICAgIHRoaXMuZW1pdCgnY29uY2VwdCcsIHRoaXMuYWN0aXZlQ29uY2VwdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goaWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmb3JjZVNob3dDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBDT05DRVBUX0VYUExBTkFUSU9OU1tpZF07XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0JywgdGhpcy5hY3RpdmVDb25jZXB0KTtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmIChuZXh0SWQpIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IENPTkNFUFRfRVhQTEFOQVRJT05TW25leHRJZF07XG4gICAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCB0aGlzLmFjdGl2ZUNvbmNlcHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2NoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHBsYXllcjogeyB4OiBSRUdJT05TWzBdLnUsIHk6IFJFR0lPTlNbMF0udiB9LFxuICAgICAgY3ljbGU6IHRoaXMuY3ljbGUsXG4gICAgICBtYXhDeWNsZXM6IHRoaXMubWF4Q3ljbGVzLFxuICAgICAgdGVuc2lvbjogTWF0aC5yb3VuZCh0aGlzLnRlbnNpb24pLFxuICAgICAgdHJ1c3Q6IE1hdGgucm91bmQodGhpcy50cnVzdCksXG4gICAgICBtb2RlbGVkU29vdFRnOiB0aGlzLm1vZGVsZWRTb290VGcsXG4gICAgICBzY2VuYXJpb1Jpc2tTb290VGc6IHRoaXMuc2NlbmFyaW9SaXNrU29vdFRnLFxuICAgICAgdHJlYXRpZXNTaWduZWQ6IHRoaXMuc2lnbmVkVHJlYXR5SWRzLmxlbmd0aCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICB0ZWxlbWV0cnlHYXBBY3RpdmU6IHRoaXMudGVsZW1ldHJ5R2FwQWN0aXZlLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUlkgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlIH0gZnJvbSAnLi9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRFeHBsYW5hdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBUVVRPUklBTF9DT1BZOiBSZWNvcmQ8XG4gIG51bWJlcixcbiAgeyBiYWRnZTogc3RyaW5nOyB0aXRsZTogc3RyaW5nOyBib2R5OiBzdHJpbmc7IGhpbnQ6IHN0cmluZyB9XG4+ID0ge1xuICAxOiB7XG4gICAgYmFkZ2U6ICdHVUlERSAxLzQnLFxuICAgIHRpdGxlOiAnRXhwbG9yZSB0aGUgQXRtb3NwaGVyaWMgU29vdCBNb2RlbCcsXG4gICAgYm9keTogJ1VyYmFuIGZpcmVzdG9ybXMgbGlmdCBibGFjay1jYXJib24gc29vdCBpbnRvIHRoZSBzdHJhdG9zcGhlcmUsIHdoZXJlIHRoZXJlIGlzIG5vIHJhaW4gdG8gd2FzaCBpdCBvdXQuIERyYWcgdGhlIFwiU3RyYXRvc3BoZXJpYyBTb290XCIgc2xpZGVyIHRvIGF0IGxlYXN0IDE1IFRnIHRvIHNlZSBob3cgc3VubGlnaHQgYW5kIGdsb2JhbCBncmFpbiBoYXJ2ZXN0cyByZWFjdC4nLFxuICAgIGhpbnQ6ICdBY3Rpb246IERyYWcgdGhlIFN0cmF0b3NwaGVyaWMgU29vdCBzbGlkZXIgdG8gMTUgVGcgb3IgaGlnaGVyLicsXG4gIH0sXG4gIDI6IHtcbiAgICBiYWRnZTogJ0dVSURFIDIvNCcsXG4gICAgdGl0bGU6ICdGYWxzZS1BbGFybSBSYWRhciBXYWxrdGhyb3VnaCcsXG4gICAgYm9keTogJ0EgYnJpZ2h0IGluZnJhcmVkIGZsYXNoIGp1c3QgYXBwZWFyZWQgb3ZlciB0aGUgTm9ydGhlcm4gQmxvYyEgRWFybHktd2FybmluZyByYWRhcnMgY2FuIG1pc3Rha2UgY2xvdWQgcmVmbGVjdGlvbnMgZm9yIGF0dGFja3MgKFwiZmFsc2UgcG9zaXRpdmVzXCIpLiBOZXZlciBlc2NhbGF0ZSBibGluZGx5XHUyMDE0dmVyaWZ5IGZpcnN0LicsXG4gICAgaGludDogJ0FjdGlvbjogQ2xpY2sgXCJWZXJpZnkgUmFkYXIgQWxlcnRcIiBpbiB0aGUgRGlwbG9tYWN5IHBhbmVsLicsXG4gIH0sXG4gIDM6IHtcbiAgICBiYWRnZTogJ0dVSURFIDMvNCcsXG4gICAgdGl0bGU6ICdEZS1Fc2NhbGF0ZSB2aWEgRGlyZWN0IEhvdGxpbmUnLFxuICAgIGJvZHk6ICdHcmVhdCBjYXRjaCEgSW5kZXBlbmRlbnQgc2F0ZWxsaXRlcyBjb25maXJtZWQgaXQgd2FzIGhhcm1sZXNzIHN1bmxpZ2h0IG9uIGhpZ2ggY2xvdWRzLiBOb3cgdXNlIHRoZSBEaXJlY3QgQ2hhbm5lbCB0byBzaGFyZSB5b3VyIGZpbmRpbmdzIGFuZCBjYWxtIHRlbnNpb25zLicsXG4gICAgaGludDogJ0FjdGlvbjogQ2xpY2sgXCJPcGVuIERpcmVjdCBDaGFubmVsXCIgaW4gdGhlIERpcGxvbWFjeSBwYW5lbC4nLFxuICB9LFxuICA0OiB7XG4gICAgYmFkZ2U6ICdHVUlERSA0LzQnLFxuICAgIHRpdGxlOiAnUmF0aWZ5IFlvdXIgRmlyc3QgRGV0ZXJyZW5jZSBUcmVhdHknLFxuICAgIGJvZHk6ICdDYWxtIGNvbW11bmljYXRpb24gYnVpbHQgbXV0dWFsIHRydXN0LiBOb3cgbG9jayBpbiBwZXJtYW5lbnQgc2FmZWd1YXJkcyBieSBzaWduaW5nIHRoZSBEaXJlY3QgSG90bGluZSAmIExhdW5jaC1Ob3RpY2UgQWNjb3JkLicsXG4gICAgaGludDogJ0FjdGlvbjogQ2xpY2sgXCJOZWdvdGlhdGUgJiBTaWduIFRyZWF0eVwiIHRvIHNlYWwgdGhlIGFncmVlbWVudC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIG1vYmlsZVRhYjogJ21hcCcgfCAnY2xpbWF0ZScgfCAnZGlwbG9tYWN5JyA9ICdtYXAnO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIGJhbm5lclNsb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLXNsb3QnKSE7XG4gIHByaXZhdGUgd29ya3NwYWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3Jrc3BhY2UnKSE7XG4gIHByaXZhdGUgbW9iaWxlVGFicyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2JpbGUtdGFicycpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgc3RhdHVzRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1kb3QnKSE7XG4gIHByaXZhdGUgcGhhc2VMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBodWRUZW5zaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW5zaW9uJykhO1xuICBwcml2YXRlIGh1ZEhhcnZlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhhcnZlc3QnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFRyZWF0aWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10cmVhdGllcycpITtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJvZHknKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSB0ZWxlbWV0cnlBbGVydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbWV0cnktYWxlcnQnKSE7XG4gIHByaXZhdGUgdGVsZW1ldHJ5UHJvZ3Jlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZW1ldHJ5LXByb2dyZXNzJykhO1xuXG4gIHByaXZhdGUgc29vdFNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzb290LXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc29vdFZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nvb3QtdmFsdWUnKSE7XG4gIHByaXZhdGUgdmFsU3VubGlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN1bmxpZ2h0JykhO1xuICBwcml2YXRlIHZhbENvb2xpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWNvb2xpbmcnKSE7XG4gIHByaXZhdGUgYmFyQ3JvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItY3JvcCcpITtcbiAgcHJpdmF0ZSB2YWxDcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jcm9wJykhO1xuICBwcml2YXRlIHZhbFNldmVyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zZXZlcml0eScpITtcbiAgcHJpdmF0ZSB2YWxSaXNrU29vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmlzay1zb290JykhO1xuICBwcml2YXRlIHByb2plY3Rpb25DaGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9qZWN0aW9uLWNoYXJ0JykhO1xuXG4gIHByaXZhdGUgdHVybkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1cm4tYmFkZ2UnKSE7XG4gIHByaXZhdGUgdmFsVGVuc2lvbkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10ZW5zaW9uLWxhYmVsJykhO1xuICBwcml2YXRlIGJhclRlbnNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXRlbnNpb24nKSE7XG4gIHByaXZhdGUgdmFsVHJ1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRydXN0JykhO1xuICBwcml2YXRlIHZhbFdpbmRvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2luZG93JykhO1xuXG4gIHByaXZhdGUgZXZlbnRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGFnJykhO1xuICBwcml2YXRlIGV2ZW50VGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGltZXInKSE7XG4gIHByaXZhdGUgZXZlbnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC10aXRsZScpITtcbiAgcHJpdmF0ZSBldmVudERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtZGVzYycpITtcblxuICBwcml2YXRlIGJ0blZlcmlmeVJhZGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12ZXJpZnktcmFkYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EaXJlY3RDaGFubmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXJlY3QtY2hhbm5lbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRlZXNjYWxhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlZXNjYWxhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZWdvdGlhdGVUcmVhdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5lZ290aWF0ZS10cmVhdHknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0Q3ljbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtY3ljbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0cmVhdHlOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1uYW1lJykhO1xuICBwcml2YXRlIHRyZWF0eVJlcSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmVhdHktcmVxJykhO1xuXG4gIHByaXZhdGUgY29uY2VwdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFrZWF3YXknKSE7XG5cbiAgcHJpdmF0ZSBnYW1lb3ZlcktpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1raWNrZXInKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXRsZScpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXN0YXRzJykhO1xuXG4gIGNvbnN0cnVjdG9yKHN0YXRlOiBHYW1lU3RhdGUsIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXIpIHtcbiAgICB0aGlzLnN0YXRlID0gc3RhdGU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gICAgbGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWS5tYXAoXG4gICAgICAoaXRlbSkgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGg0PiR7aXRlbS50ZXJtfTwvaDQ+XG4gICAgICAgIDxwPiR7aXRlbS5kZWZpbml0aW9ufTwvcD5cbiAgICAgIDwvZGl2PmBcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhdGUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGF0ZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXRvcmlhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXRlLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zb290U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5zZXRNb2RlbGVkU29vdChOdW1iZXIodGhpcy5zb290U2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWV4cGxhaW4tc29vdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXRlLmZvcmNlU2hvd0NvbmNlcHQoJ3N0cmF0b3NwaGVyaWNfc29vdCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WZXJpZnlSYWRhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhdGUudmVyaWZ5UmFkYXJBbGVydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXJlY3RDaGFubmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5vcGVuRGlyZWN0Q2hhbm5lbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EZWVzY2FsYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5kZWVzY2FsYXRlUG9zdHVyZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZWdvdGlhdGVUcmVhdHkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXRlLm5lZ290aWF0ZVRyZWF0eSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0Q3ljbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGF0ZS5hZHZhbmNlQ3ljbGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcXVpY2stY2FsaWJyYXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5jYWxpYnJhdGVOZXh0VW52ZXJpZmllZE5vZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgbW9kYWwgY29udHJvbHNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgbW9kYWwgY29udHJvbHNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGF0ZS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhdGUuZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB0YWIgc3dpdGNoZXJcbiAgICB0aGlzLm1vYmlsZVRhYnMucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50YWItYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IHRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyAnbWFwJyB8ICdjbGltYXRlJyB8ICdkaXBsb21hY3knO1xuICAgICAgICB0aGlzLnNldE1vYmlsZVRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGF0ZSBsaXN0ZW5lcnNcbiAgICB0aGlzLnN0YXRlLm9uKCdjaGFuZ2VkJywgKCkgPT4gdGhpcy5yZW5kZXIoKSk7XG4gICAgdGhpcy5zdGF0ZS5vbignY29uY2VwdCcsIChleHApID0+IHRoaXMuc2hvd0NvbmNlcHRNb2RhbChleHApKTtcbiAgICB0aGlzLnN0YXRlLm9uKCdzZngnLCAobmFtZSkgPT4ge1xuICAgICAgaWYgKG5hbWUgPT09ICdjbGljaycpIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBlbHNlIGlmIChuYW1lID09PSAncmFkYXInKSB0aGlzLmF1ZGlvLnBsYXlSYWRhclBpbmcoKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUgPT09ICd0ZWxlbWV0cnknKSB0aGlzLmF1ZGlvLnBsYXlUZWxlbWV0cnlCZWVwKCk7XG4gICAgICBlbHNlIGlmIChuYW1lID09PSAndHJlYXR5JykgdGhpcy5hdWRpby5wbGF5VHJlYXR5Q2hpbWUoKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUgPT09ICdhbGVydCcpIHRoaXMuYXVkaW8ucGxheUFsZXJ0Q2hpbWUoKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUgPT09ICd0aWNrJykgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljaygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRNb2JpbGVUYWIodGFiOiAnbWFwJyB8ICdjbGltYXRlJyB8ICdkaXBsb21hY3knKTogdm9pZCB7XG4gICAgdGhpcy5tb2JpbGVUYWIgPSB0YWI7XG4gICAgdGhpcy53b3Jrc3BhY2UuZGF0YXNldC5tb2JpbGVUYWIgPSB0YWI7XG4gICAgdGhpcy5tb2JpbGVUYWJzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGFiLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYi5kYXRhc2V0LnRhYiA9PT0gdGFiKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRNb2RhbChleHA6IENvbmNlcHRFeHBsYW5hdGlvbik6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IGV4cC5raWNrZXI7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBleHAudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGV4cC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFRha2Vhd2F5LnRleHRDb250ZW50ID0gZXhwLnRha2Vhd2F5O1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc092ZXIgPSBzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmJhbm5lclNsb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy53b3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5tb2JpbGVUYWJzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc092ZXIpO1xuXG4gICAgaWYgKCFzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIE11dGUgbGFiZWwgc3luY1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG5cbiAgICAvLyBUb3AgbWV0cmljc1xuICAgIGNvbnN0IHRlbnNpb25Sb3VuZGVkID0gTWF0aC5yb3VuZChzLnRlbnNpb24pO1xuICAgIHRoaXMuaHVkVGVuc2lvbi50ZXh0Q29udGVudCA9IGAke3RlbnNpb25Sb3VuZGVkfSVgO1xuICAgIHRoaXMuaHVkSGFydmVzdC50ZXh0Q29udGVudCA9IGAke3MuYXRtb3NwaGVyZS5jcm9wWWllbGRQY3R9JWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFRyZWF0aWVzLnRleHRDb250ZW50ID0gYCR7cy5zaWduZWRUcmVhdHlJZHMubGVuZ3RofS8zYDtcbiAgICB0aGlzLnBoYXNlTGFiZWwudGV4dENvbnRlbnQgPVxuICAgICAgcy50dXRvcmlhbFN0ZXAgPiAwID8gYEdVSURFRCBXQUxLVEhST1VHSCAke3MudHV0b3JpYWxTdGVwfS80YCA6IGBDWUNMRSAke3MuY3ljbGV9LyR7cy5tYXhDeWNsZXN9YDtcblxuICAgIGNvbnN0IGRvdENvbG9yID1cbiAgICAgIHRlbnNpb25Sb3VuZGVkID49IDcwID8gJyNlZjQ0NDQnIDogdGVuc2lvblJvdW5kZWQgPj0gNDUgPyAnI2Y1OWUwYicgOiAnIzJkZDRiZic7XG4gICAgdGhpcy5zdGF0dXNEb3Quc3R5bGUuYmFja2dyb3VuZCA9IGRvdENvbG9yO1xuICAgIHRoaXMuc3RhdHVzRG90LnN0eWxlLmJveFNoYWRvdyA9IGAwIDAgOHB4ICR7ZG90Q29sb3J9YDtcblxuICAgIC8vIEd1aWRlZCBUdXRvcmlhbCBCYW5uZXJcbiAgICBpZiAoaXNQbGF5aW5nICYmIHMudHV0b3JpYWxTdGVwID4gMCAmJiBUVVRPUklBTF9DT1BZW3MudHV0b3JpYWxTdGVwXSkge1xuICAgICAgY29uc3QgY29weSA9IFRVVE9SSUFMX0NPUFlbcy50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBjb3B5LmJhZGdlO1xuICAgICAgdGhpcy50dXRvcmlhbFRpdGxlLnRleHRDb250ZW50ID0gY29weS50aXRsZTtcbiAgICAgIHRoaXMudHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gY29weS5ib2R5O1xuICAgICAgdGhpcy50dXRvcmlhbEhpbnQudGV4dENvbnRlbnQgPSBjb3B5LmhpbnQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVGVsZW1ldHJ5IEdhcCBCYW5uZXJcbiAgICBpZiAoaXNQbGF5aW5nICYmIHMudGVsZW1ldHJ5R2FwQWN0aXZlKSB7XG4gICAgICBjb25zdCB2ZXJpZmllZCA9IHMudGVsZW1ldHJ5Tm9kZXMuZmlsdGVyKChuKSA9PiBuLnZlcmlmaWVkKS5sZW5ndGg7XG4gICAgICB0aGlzLnRlbGVtZXRyeUFsZXJ0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke3ZlcmlmaWVkfS8ke3MudGVsZW1ldHJ5Tm9kZXMubGVuZ3RofSBWRVJJRklFRGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5QWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gQXRtb3NwaGVyaWMgTW9kZWwgUGFuZWxcbiAgICB0aGlzLnNvb3RTbGlkZXIudmFsdWUgPSBTdHJpbmcocy5tb2RlbGVkU29vdFRnKTtcbiAgICB0aGlzLnNvb3RWYWx1ZS50ZXh0Q29udGVudCA9IGAke3MubW9kZWxlZFNvb3RUZ30gVGdgO1xuICAgIHRoaXMudmFsU3VubGlnaHQudGV4dENvbnRlbnQgPSBgLSR7cy5hdG1vc3BoZXJlLnN1bmxpZ2h0UmVkdWN0aW9uUGN0fSVgO1xuICAgIHRoaXMudmFsQ29vbGluZy50ZXh0Q29udGVudCA9IGAtJHtzLmF0bW9zcGhlcmUudGVtcERyb3BDLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgdGhpcy52YWxDcm9wLnRleHRDb250ZW50ID0gYCR7cy5hdG1vc3BoZXJlLmNyb3BZaWVsZFBjdH0lYDtcbiAgICB0aGlzLnZhbFNldmVyaXR5LnRleHRDb250ZW50ID0gcy5hdG1vc3BoZXJlLnNldmVyaXR5TGFiZWw7XG4gICAgdGhpcy52YWxTZXZlcml0eS5zdHlsZS5jb2xvciA9IHMuYXRtb3NwaGVyZS5zZXZlcml0eUNvbG9yO1xuICAgIHRoaXMuYmFyQ3JvcC5zdHlsZS53aWR0aCA9IGAke3MuYXRtb3NwaGVyZS5jcm9wWWllbGRQY3R9JWA7XG4gICAgdGhpcy5iYXJDcm9wLnN0eWxlLmJhY2tncm91bmQgPSBzLmF0bW9zcGhlcmUuc2V2ZXJpdHlDb2xvcjtcbiAgICB0aGlzLnZhbFJpc2tTb290LnRleHRDb250ZW50ID0gYCR7cy5zY2VuYXJpb1Jpc2tTb290VGd9IFRnYDtcbiAgICB0aGlzLnJlbmRlclByb2plY3Rpb25DaGFydCgpO1xuXG4gICAgLy8gRGlwbG9tYXRpYyBQYW5lbFxuICAgIHRoaXMudHVybkJhZGdlLnRleHRDb250ZW50ID1cbiAgICAgIHMudHV0b3JpYWxTdGVwID4gMCA/ICdUVVRPUklBTCcgOiBgQ1lDTEUgJHtzLmN5Y2xlfS8ke3MubWF4Q3ljbGVzfWA7XG4gICAgY29uc3QgdGVuc2lvbldvcmQgPVxuICAgICAgdGVuc2lvblJvdW5kZWQgPj0gNzVcbiAgICAgICAgPyAnQ1JJVElDQUwnXG4gICAgICAgIDogdGVuc2lvblJvdW5kZWQgPj0gNTBcbiAgICAgICAgICA/ICdISUdIJ1xuICAgICAgICAgIDogdGVuc2lvblJvdW5kZWQgPj0gMzBcbiAgICAgICAgICAgID8gJ0VMRVZBVEVEJ1xuICAgICAgICAgICAgOiAnQ0FMTSc7XG4gICAgdGhpcy52YWxUZW5zaW9uTGFiZWwudGV4dENvbnRlbnQgPSBgJHt0ZW5zaW9uUm91bmRlZH0lIFx1MjAxNCAke3RlbnNpb25Xb3JkfWA7XG4gICAgdGhpcy5iYXJUZW5zaW9uLnN0eWxlLndpZHRoID0gYCR7dGVuc2lvblJvdW5kZWR9JWA7XG4gICAgdGhpcy52YWxUcnVzdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocy50cnVzdCl9JWA7XG4gICAgdGhpcy52YWxXaW5kb3cudGV4dENvbnRlbnQgPSBgJHtzLmRlY2lzaW9uV2luZG93TWlufSBtaW5gO1xuXG4gICAgaWYgKHMuYWN0aXZlRXZlbnQpIHtcbiAgICAgIHRoaXMuZXZlbnRUYWcudGV4dENvbnRlbnQgPSBzLmFjdGl2ZUV2ZW50LnRhZztcbiAgICAgIHRoaXMuZXZlbnRUaXRsZS50ZXh0Q29udGVudCA9IHMuYWN0aXZlRXZlbnQudGl0bGU7XG4gICAgICB0aGlzLmV2ZW50RGVzYy50ZXh0Q29udGVudCA9IHMuYWN0aXZlRXZlbnQuZGVzY3JpcHRpb247XG4gICAgICB0aGlzLmV2ZW50VGltZXIudGV4dENvbnRlbnQgPVxuICAgICAgICBzLmV2ZW50VGltZXJTZWMgPiAwICYmICFzLmV2ZW50UmVzb2x2ZWRcbiAgICAgICAgICA/IGAke01hdGguY2VpbChzLmV2ZW50VGltZXJTZWMpfXNgXG4gICAgICAgICAgOiBzLmV2ZW50UmVzb2x2ZWRcbiAgICAgICAgICAgID8gJ1JFU09MVkVEJ1xuICAgICAgICAgICAgOiAnRFJJTEwnO1xuICAgIH1cblxuICAgIC8vIEFjdGlvbiBidXR0b24gc3RhdGVzICYgdHV0b3JpYWwgaGlnaGxpZ2h0c1xuICAgIHRoaXMuYnRuVmVyaWZ5UmFkYXIuZGlzYWJsZWQgPSAhaXNQbGF5aW5nIHx8IHMuZXZlbnRSZXNvbHZlZCB8fCBzLnR1dG9yaWFsU3RlcCA9PT0gMSB8fCBzLnR1dG9yaWFsU3RlcCA9PT0gMyB8fCBzLnR1dG9yaWFsU3RlcCA9PT0gNDtcbiAgICB0aGlzLmJ0blZlcmlmeVJhZGFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodC1wdWxzZScsIHMudHV0b3JpYWxTdGVwID09PSAyKTtcblxuICAgIHRoaXMuYnRuRGlyZWN0Q2hhbm5lbC5kaXNhYmxlZCA9XG4gICAgICAhaXNQbGF5aW5nIHx8XG4gICAgICAocy50dXRvcmlhbFN0ZXAgPiAwICYmIHMudHV0b3JpYWxTdGVwICE9PSAzKSB8fFxuICAgICAgKHMudHV0b3JpYWxTdGVwID09PSAwICYmIHMuY2hhbm5lbFVzZWRUaGlzQ3ljbGUpO1xuICAgIHRoaXMuYnRuRGlyZWN0Q2hhbm5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQtcHVsc2UnLCBzLnR1dG9yaWFsU3RlcCA9PT0gMyk7XG5cbiAgICB0aGlzLmJ0bkRlZXNjYWxhdGUuZGlzYWJsZWQgPVxuICAgICAgIWlzUGxheWluZyB8fCBzLnR1dG9yaWFsU3RlcCA+IDAgfHwgcy5kZWVzY2FsYXRlVXNlZFRoaXNDeWNsZTtcblxuICAgIC8vIFRyZWF0eSBDYXJkXG4gICAgY29uc3QgbmV4dFRyZWF0eSA9IHMuZ2V0TmV4dFRyZWF0eSgpO1xuICAgIGlmIChuZXh0VHJlYXR5KSB7XG4gICAgICB0aGlzLnRyZWF0eU5hbWUudGV4dENvbnRlbnQgPSBuZXh0VHJlYXR5Lm5hbWU7XG4gICAgICB0aGlzLnRyZWF0eVJlcS50ZXh0Q29udGVudCA9XG4gICAgICAgIHMudHV0b3JpYWxTdGVwID09PSA0XG4gICAgICAgICAgPyAnUmVhZHkgdG8gcmF0aWZ5ISBDbGljayBiZWxvdyB0byBhcHBseSBkaXBsb21hdGljIHNlYWwuJ1xuICAgICAgICAgIDogYE5lZWRzIFRlbnNpb24gXHUyMjY0ICR7bmV4dFRyZWF0eS5tYXhUZW5zaW9ufSUsIFRydXN0IFx1MjI2NSAke25leHRUcmVhdHkubWluVHJ1c3R9JSAmIENsZWFyIFRlbGVtZXRyeWA7XG4gICAgICB0aGlzLmJ0bk5lZ290aWF0ZVRyZWF0eS5kaXNhYmxlZCA9ICFzLmNhbk5lZ290aWF0ZVRyZWF0eSgpO1xuICAgICAgdGhpcy5idG5OZWdvdGlhdGVUcmVhdHkudGV4dENvbnRlbnQgPSAnTmVnb3RpYXRlICYgU2lnbiBUcmVhdHknO1xuICAgICAgdGhpcy5idG5OZWdvdGlhdGVUcmVhdHkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0LXB1bHNlJywgcy50dXRvcmlhbFN0ZXAgPT09IDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyZWF0eU5hbWUudGV4dENvbnRlbnQgPSAnQWxsIDMgR2xvYmFsIFRyZWF0aWVzIFJhdGlmaWVkJztcbiAgICAgIHRoaXMudHJlYXR5UmVxLnRleHRDb250ZW50ID0gJ01heGltdW0gdmVyaWZpY2F0aW9uICYgZGV0ZXJyZW5jZSBzYWZlZ3VhcmRzIGFjdGl2ZS4nO1xuICAgICAgdGhpcy5idG5OZWdvdGlhdGVUcmVhdHkuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5OZWdvdGlhdGVUcmVhdHkudGV4dENvbnRlbnQgPSAnQWxsIFRyZWF0aWVzIEFjdGl2ZSc7XG4gICAgICB0aGlzLmJ0bk5lZ290aWF0ZVRyZWF0eS5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bk5leHRDeWNsZS5kaXNhYmxlZCA9ICFpc1BsYXlpbmcgfHwgcy50dXRvcmlhbFN0ZXAgPiAwO1xuICAgIHRoaXMuYnRuTmV4dEN5Y2xlLnRleHRDb250ZW50ID1cbiAgICAgIHMuY3ljbGUgPj0gcy5tYXhDeWNsZXMgPyAnQ29tcGxldGUgQXNzZXNzbWVudCBcdTIxOTInIDogJ0FkdmFuY2UgVGltZWxpbmUgXHUyMTkyJztcblxuICAgIC8vIEdhbWUgT3ZlciBTdW1tYXJ5XG4gICAgaWYgKGlzT3Zlcikge1xuICAgICAgdGhpcy5nYW1lb3ZlcktpY2tlci50ZXh0Q29udGVudCA9IHMuZ2FtZU92ZXJXb25cbiAgICAgICAgPyAnU0lNVUxBVElPTiBDT01QTEVURSBcdTIwMTQgREVURVJSRU5DRSBIRUxEJ1xuICAgICAgICA6ICdTSU1VTEFUSU9OIEVOREVEIFx1MjAxNCBFU0NBTEFUSU9OIFRIUkVTSE9MRCc7XG4gICAgICB0aGlzLmdhbWVvdmVyVGl0bGUudGV4dENvbnRlbnQgPSBzLmdhbWVPdmVySGVhZGxpbmU7XG4gICAgICB0aGlzLmdhbWVvdmVyU3VtbWFyeS50ZXh0Q29udGVudCA9IHMuZ2FtZU92ZXJTdW1tYXJ5O1xuICAgICAgdGhpcy5nYW1lb3ZlclN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1ib3hcIj48c3Bhbj5TVEFCSUxJVFkgU0NPUkU8L3NwYW4+PHN0cm9uZz4ke3Muc2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+PHNwYW4+VFJFQVRJRVMgUkFUSUZJRUQ8L3NwYW4+PHN0cm9uZz4ke3Muc2lnbmVkVHJlYXR5SWRzLmxlbmd0aH0gLyAzPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+PHNwYW4+RklOQUwgVEVOU0lPTjwvc3Bhbj48c3Ryb25nPiR7dGVuc2lvblJvdW5kZWR9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPjxzcGFuPkhBUlZFU1QgRk9SRUNBU1Q8L3NwYW4+PHN0cm9uZz4ke3MuYXRtb3NwaGVyZS5jcm9wWWllbGRQY3R9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclByb2plY3Rpb25DaGFydCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aW1lbGluZSA9IHRoaXMuc3RhdGUuYXRtb3NwaGVyZS50aW1lbGluZTtcbiAgICBjb25zdCBXID0gMjgwO1xuICAgIGNvbnN0IEggPSAxMDU7XG4gICAgY29uc3QgcGFkTCA9IDI0O1xuICAgIGNvbnN0IHBhZFIgPSA4O1xuICAgIGNvbnN0IHBhZFQgPSAxMDtcbiAgICBjb25zdCBwYWRCID0gMjA7XG4gICAgY29uc3QgaW5uZXJXID0gVyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IGlubmVySCA9IEggLSBwYWRUIC0gcGFkQjtcblxuICAgIGNvbnN0IHhGb3IgPSAoaWR4OiBudW1iZXIpID0+IHBhZEwgKyAoaWR4IC8gKHRpbWVsaW5lLmxlbmd0aCAtIDEpKSAqIGlubmVyVztcbiAgICBjb25zdCB5UGN0ID0gKHBjdDogbnVtYmVyKSA9PiBwYWRUICsgaW5uZXJIIC0gKHBjdCAvIDEwMCkgKiBpbm5lckg7XG5cbiAgICAvLyBCdWlsZCBzb290IGFyZWEgJiBjcm9wIHlpZWxkIHBvbHlsaW5lXG4gICAgY29uc3Qgc29vdFB0cyA9IHRpbWVsaW5lLm1hcCgocHQsIGkpID0+IHtcbiAgICAgIGNvbnN0IHNvb3RQY3QgPSBNYXRoLm1pbigxMDAsIChwdC5zb290VGcgLyAxNTApICogMTAwKTtcbiAgICAgIHJldHVybiBgJHt4Rm9yKGkpLnRvRml4ZWQoMSl9LCR7eVBjdChzb290UGN0KS50b0ZpeGVkKDEpfWA7XG4gICAgfSk7XG4gICAgY29uc3Qgc29vdEFyZWEgPSBgJHtwYWRMfSwke3BhZFQgKyBpbm5lckh9ICR7c29vdFB0cy5qb2luKCcgJyl9ICR7eEZvcih0aW1lbGluZS5sZW5ndGggLSAxKS50b0ZpeGVkKDEpfSwke3BhZFQgKyBpbm5lckh9YDtcblxuICAgIGNvbnN0IGNyb3BQdHMgPSB0aW1lbGluZVxuICAgICAgLm1hcCgocHQsIGkpID0+IGAke3hGb3IoaSkudG9GaXhlZCgxKX0sJHt5UGN0KHB0LmNyb3BZaWVsZFBjdCkudG9GaXhlZCgxKX1gKVxuICAgICAgLmpvaW4oJyAnKTtcblxuICAgIHRoaXMucHJvamVjdGlvbkNoYXJ0LmlubmVySFRNTCA9IGBcbiAgICAgIDxsaW5lIHgxPVwiJHtwYWRMfVwiIHkxPVwiJHtwYWRUfVwiIHgyPVwiJHtXIC0gcGFkUn1cIiB5Mj1cIiR7cGFkVH1cIiBzdHJva2U9XCJyZ2JhKDE0OCwxODQsMjEwLDAuMTYpXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMsM1wiIC8+XG4gICAgICA8bGluZSB4MT1cIiR7cGFkTH1cIiB5MT1cIiR7cGFkVCArIGlubmVySCAqIDAuNX1cIiB4Mj1cIiR7VyAtIHBhZFJ9XCIgeTI9XCIke3BhZFQgKyBpbm5lckggKiAwLjV9XCIgc3Ryb2tlPVwicmdiYSgxNDgsMTg0LDIxMCwwLjE2KVwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzLDNcIiAvPlxuICAgICAgPGxpbmUgeDE9XCIke3BhZEx9XCIgeTE9XCIke3BhZFQgKyBpbm5lckh9XCIgeDI9XCIke1cgLSBwYWRSfVwiIHkyPVwiJHtwYWRUICsgaW5uZXJIfVwiIHN0cm9rZT1cInJnYmEoMTQ4LDE4NCwyMTAsMC4zNSlcIiAvPlxuICAgICAgPHBvbHlnb24gcG9pbnRzPVwiJHtzb290QXJlYX1cIiBmaWxsPVwicmdiYSgxNDgsMTYzLDE4NCwwLjMyKVwiIC8+XG4gICAgICA8cG9seWxpbmUgcG9pbnRzPVwiJHtzb290UHRzLmpvaW4oJyAnKX1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM5NGEzYjhcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiAvPlxuICAgICAgPHBvbHlsaW5lIHBvaW50cz1cIiR7Y3JvcFB0c31cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7dGhpcy5zdGF0ZS5hdG1vc3BoZXJlLnNldmVyaXR5Q29sb3J9XCIgc3Ryb2tlLXdpZHRoPVwiMi40XCIgLz5cbiAgICAgIDx0ZXh0IHg9XCIyXCIgeT1cIiR7cGFkVCArIDR9XCIgZmlsbD1cIiM5YmIzYzhcIiBmb250LXNpemU9XCI4LjVcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm8sIG1vbm9zcGFjZVwiPjEwMCU8L3RleHQ+XG4gICAgICA8dGV4dCB4PVwiOFwiIHk9XCIke3BhZFQgKyBpbm5lckggKiAwLjUgKyAzfVwiIGZpbGw9XCIjOWJiM2M4XCIgZm9udC1zaXplPVwiOC41XCIgZm9udC1mYW1pbHk9XCJTcGFjZSBNb25vLCBtb25vc3BhY2VcIj41MCU8L3RleHQ+XG4gICAgICA8dGV4dCB4PVwiJHtwYWRMfVwiIHk9XCIke0ggLSA0fVwiIGZpbGw9XCIjOWJiM2M4XCIgZm9udC1zaXplPVwiOC41XCIgZm9udC1mYW1pbHk9XCJTcGFjZSBNb25vLCBtb25vc3BhY2VcIj5ZciAxPC90ZXh0PlxuICAgICAgPHRleHQgeD1cIiR7eEZvcig0KSAtIDEwfVwiIHk9XCIke0ggLSA0fVwiIGZpbGw9XCIjOWJiM2M4XCIgZm9udC1zaXplPVwiOC41XCIgZm9udC1mYW1pbHk9XCJTcGFjZSBNb25vLCBtb25vc3BhY2VcIj5ZciA1PC90ZXh0PlxuICAgICAgPHRleHQgeD1cIiR7VyAtIDMwfVwiIHk9XCIke0ggLSA0fVwiIGZpbGw9XCIjOWJiM2M4XCIgZm9udC1zaXplPVwiOC41XCIgZm9udC1mYW1pbHk9XCJTcGFjZSBNb25vLCBtb25vc3BhY2VcIj5ZciAxMDwvdGV4dD5cbiAgICBgO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtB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QUM5QixvQkFBVSxLQUFLLEVBQUU7QUFBQSxRQUNuQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixrQkFBVSxTQUFTO0FBQUEsTUFDckI7QUFBQSxNQUNBLFNBQVM7QUFDUCxrQkFBVSxTQUFTO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixrQkFBVSxhQUFhO0FBQUEsTUFDekI7QUFBQSxNQUNBLFFBQVEsSUFBWTtBQUNsQixrQkFBVSxlQUFlLEVBQUU7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsY0FBYztBQUNaLGtCQUFVLGlCQUFpQjtBQUFBLE1BQzdCO0FBQUEsTUFDQSxjQUFjO0FBQ1osa0JBQVUsa0JBQWtCO0FBQUEsTUFDOUI7QUFBQSxNQUNBLGFBQWE7QUFDWCxrQkFBVSxrQkFBa0I7QUFBQSxNQUM5QjtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLGtCQUFVLGdCQUFnQjtBQUFBLE1BQzVCO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsa0JBQVUsNEJBQTRCO0FBQUEsTUFDeEM7QUFBQSxNQUNBLGVBQWU7QUFDYixrQkFBVSxhQUFhO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
